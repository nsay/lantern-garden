import RealityKit
import UIKit

typealias Point3 = SIMD3<Float>

extension UIColor {
    convenience init(rgb: Int, alpha: CGFloat = 1) {
        self.init(
            red: CGFloat(rgb >> 16) / 255, green: CGFloat(rgb >> 8 & 255) / 255,
            blue: CGFloat(rgb & 255) / 255, alpha: alpha)
    }
}

struct Surface {
    var points = [Point3]()
    var uv = [SIMD2<Float>]()
    var triangles = [UInt32]()

    mutating func quad(_ a: UInt32, _ b: UInt32, _ c: UInt32, _ d: UInt32) {
        triangles += [a, b, c, a, c, d]
    }

    @MainActor func mesh() throws -> MeshResource {
        var descriptor = MeshDescriptor()
        descriptor.positions = .init(points)
        descriptor.textureCoordinates = .init(uv)
        descriptor.primitives = .triangles(triangles)
        return try .generate(from: [descriptor])
    }

    @MainActor func model(_ image: CGImage) throws -> ModelEntity {
        let texture = try TextureResource(image: image, options: .init(semantic: .color))
        var material = UnlitMaterial(applyPostProcessToneMap: false)
        material.color = .init(texture: .init(texture))
        return ModelEntity(mesh: try mesh(), materials: [material])
    }
}

// Profiles run bottom to top. Each ring shares vertices with both neighboring strips.
struct Shape {
    var vertices = [(point: Point3, normal: Point3)]()
    var indices = [UInt32]()

    init(_ profile: [SIMD2<Float>], sides: Int) {
        for (i, p) in profile.enumerated() {
            let tangent = profile[min(i + 1, profile.count - 1)] - profile[max(0, i - 1)]
            for j in 0..<sides {
                let a = Float(j) * 2 * .pi / Float(sides)
                let radial = Point3(sin(a), 0, cos(a))
                vertices.append((radial * p.x + [0, p.y, 0], radial * tangent.y - [0, tangent.x, 0]))
                if i == 0 { continue }
                let b = UInt32((i - 1) * sides + j)
                let c = UInt32((i - 1) * sides + (j + 1) % sides)
                let stride = UInt32(sides)
                if profile[i - 1].x > 0 { indices += [b, c, b + stride] }
                if p.x > 0 { indices += [c, c + stride, b + stride] }
            }
        }
    }

    static let oval: Shape = {
        var shape = Shape(
            (0...10).map { i in
                let a = Float(i) * .pi / 10
                return [i == 10 ? 0 : sin(a), -cos(a)]
            }, sides: 14)
        for i in shape.vertices.indices { shape.vertices[i].normal = shape.vertices[i].point }
        return shape
    }()
    static let pine = Shape(
        [
            [0, -0.5], [0.66, -0.45], [0.95, -0.36], [1, -0.25], [0.76, -0.07],
            [0.47, 0.17], [0.28, 0.43], [0.12, 0.58], [0, 0.62],
        ], sides: 13)
    static let disk = Shape([[1, 0], [0, 0]], sides: 48)
    static let stem = Shape([[1, -0.5], [0.72, 0.5]], sides: 9)
    static let cap = Shape([[1, -0.5], [0.72, 0.5], [0.72, 0.5], [0, 0.5]], sides: 9)
    static let box = Shape()
    private init() {
        for axis in 0..<3 {
            for sign: Float in [-1, 1] {
                var n = Point3.zero
                var u = Point3.zero
                n[axis] = sign
                u[(axis + 1) % 3] = 1
                let v = cross(n, u)
                let start = UInt32(vertices.count)
                for corner in [n - u - v, n + u - v, n + u + v, n - u + v] { vertices.append((corner * 0.5, n)) }
                indices += [0, 1, 2, 0, 2, 3].map { start + $0 }
            }
        }
    }
}

// With parallel projection, a normal always sees the same sky and key lights.
// Store their shaded palettes as small spheres in one texture (matcap mapping).
@MainActor
final class Scenery {
    private var surface = Surface()
    private var tiles = [Int: Int]()
    private let view = normalize(GardenWorld.offset)
    private let right = normalize(cross(Point3(0, 1, 0), GardenWorld.offset))
    private var up: Point3 { cross(view, right) }
    private let columns: Int

    init(columns: Int = 10) { self.columns = columns }
    private let side = 48

    func add(
        _ shape: Shape, _ color: Int, _ center: Point3, _ size: Point3,
        yaw: Float = 0, tilt: Float = 0
    ) {
        let rotation = simd_quatf(angle: yaw, axis: [0, 1, 0]) * simd_quatf(angle: tilt, axis: [0, 0, 1])
        let tile = tiles[color] ?? tiles.count
        tiles[color] = tile
        let origin = SIMD2<Float>(Float(tile % columns) + 0.5, Float(tile / columns) + 0.5)
        let start = UInt32(surface.points.count)
        for (point, normal) in shape.vertices {
            surface.points.append(center + rotation.act(point * size))
            let n = normalize(rotation.act(normal / size))
            let coord = SIMD2<Float>(dot(n, right), -dot(n, up))
            let uv = (origin + coord * 0.45) / Float(columns)
            surface.uv.append([uv.x, 1 - uv.y])
        }
        surface.triangles.append(contentsOf: shape.indices.map { $0 + start })
    }

    func model() throws -> ModelEntity {
        precondition(tiles.count <= columns * columns)
        let width = columns * side
        var pixels = [UInt8](repeating: 255, count: width * width * 4)
        for (hex, tile) in tiles {
            let base = Twilight.linear(hex)
            for y in 0..<side {
                for x in 0..<side {
                    let xy = (SIMD2<Float>(Float(x), Float(y)) + 0.5 - Float(side) / 2) / (0.45 * Float(side))
                    let normal = normalize(right * xy.x - up * xy.y + view * sqrt(max(0, 1 - length_squared(xy))))
                    let color = Twilight.shade(base, normal)
                    let offset = ((tile / columns * side + y) * width + tile % columns * side + x) * 4
                    for k in 0..<3 { pixels[offset + k] = UInt8(color[k] * 255) }
                }
            }
        }
        let image = CGImage(
            width: width, height: width, bitsPerComponent: 8, bitsPerPixel: 32,
            bytesPerRow: width * 4, space: CGColorSpace(name: CGColorSpace.sRGB)!,
            bitmapInfo: .init(rawValue: CGImageAlphaInfo.noneSkipLast.rawValue),
            provider: CGDataProvider(data: Data(pixels) as CFData)!, decode: nil,
            shouldInterpolate: true, intent: .defaultIntent)!
        return try surface.model(image)
    }
}

enum Twilight {
    static func linear(_ hex: Int) -> Point3 {
        let rgb = Point3(Float(hex >> 16), Float(hex >> 8 & 255), Float(hex & 255)) / 255
        return pow((rgb + 0.055) / 1.055, .init(repeating: 2.4))
    }
    static let sky = linear(0xffecd2), ground = linear(0x647287)
    static let sun = linear(0xffd5a8) * 2, dusk = linear(0x91b6fb) * 1.35
    static let key = normalize(Point3(-5, 11, 5)), fill = normalize(Point3(4, 8, -8))

    static func shade(_ base: Point3, _ n: Point3) -> Point3 {
        let ambient = (ground + (sky - ground) * (0.5 + n.y * 0.5)) * 2.2
        let direct = sun * max(0, dot(n, key)) + dusk * max(0, dot(n, fill))
        let light = (ambient + direct) / Float.pi
        let rgb = (base * 0.96 + 0.009) * light
        return simd_clamp(
            pow(rgb, .init(repeating: 1 / 2.4)) * 1.055 - 0.055,
            .zero, .init(repeating: 1))
    }
}
