import RealityKit
import UIKit

@MainActor
final class Meadow {
    let scenery = Scenery()
    var groves = [ModelEntity]()
    private var seed: UInt32 = 42
    private var shadows = [(Float, Float, Float, Float)]()
    let beds = MeadowMap.beds
    let pond = MeadowMap.pond

    func random() -> Float {
        seed = seed &* 1_664_525 &+ 1_013_904_223
        return Float(Double(seed) / 4_294_967_296)
    }

    func shadow(_ x: Float, _ z: Float, _ w: Float, _ d: Float) {
        shadows.append((x, z, w, d))
    }

    func build(in root: Entity) throws {
        // Keep the random draws in garden.js order, including off-camera stones.
        let grass = grassTile()
        scenery.add(.disk, 0x477681, [0, -0.12, 0], [70, 1, 70])
        scenery.add(.disk, 0xada583, [0, -0.04, 0], [23.38, 1, 14.38])
        let cliff = Shape([[1.01, -0.1], [1, 0]], sides: 128)
        scenery.add(cliff, 0xb18a68, .zero, [23, 1, 14])
        for i in 0..<14 {
            let a = Float(i) * 0.39 + 0.4
            let r = 0.91 + random() * 0.05
            let size: Point3 = [0.28 + random() * 0.22, 0.14 + random() * 0.17, 0.21 + random() * 0.18]
            scenery.add(.oval, i % 2 == 0 ? 0x92948a : 0x6e7c73, [cos(a) * 23 * r, 0.04, sin(a) * 14 * r], size)
        }
        makePond()
        for i in 0..<11 {
            let t = Float(i)
            let x = -1.25 + t * 0.21 + sin(t * 0.65) * 0.24
            let size: Point3 = [0.40 + random() * 0.24, 0.047, 0.19 + random() * 0.11]
            scenery.add(
                .oval, i % 2 == 0 ? 0x9fa197 : 0xb4ac8d, [x, 0.022, 4.7 - t * 0.43],
                size, yaw: (random() - 0.5) * 1.15)
        }
        try makeLandmarks(in: root)
        makePlantings()
        try makeBorder(in: root)
        makeButterflies()
        root.addChild(try terrain(grass))
        root.addChild(try scenery.model())
    }

    private func grassTile() -> UIImage {
        let format = UIGraphicsImageRendererFormat()
        format.scale = 1
        return UIGraphicsImageRenderer(size: CGSize(width: 512, height: 512), format: format).image { ctx in
            let colors = [0x71896d, 0x627f64, 0x496f62].map { hex in
                let c = Twilight.shade(Twilight.linear(hex), [0, 1, 0])
                return UIColor(red: CGFloat(c.x), green: CGFloat(c.y), blue: CGFloat(c.z), alpha: 1).cgColor
            }
            let gradient = CGGradient(
                colorsSpace: CGColorSpace(name: CGColorSpace.sRGB)!,
                colors: colors as CFArray, locations: nil)!
            ctx.cgContext.drawLinearGradient(gradient, start: .zero, end: CGPoint(x: 512, y: 512), options: [])
            let speckles = [UIColor(rgb: 0x243f42, alpha: 0.114), UIColor(rgb: 0xcad094, alpha: 0.153)]
            for i in 0..<4800 {
                let s = CGFloat(1 + random() * 2)
                speckles[i % 2].setFill()
                ctx.cgContext.fill(
                    CGRect(x: CGFloat(random() * 512), y: CGFloat(random() * 512), width: s, height: s))
            }
        }
    }

    private func terrain(_ tile: UIImage) throws -> ModelEntity {
        let format = UIGraphicsImageRendererFormat()
        format.scale = 1
        let image = UIGraphicsImageRenderer(size: CGSize(width: 1536, height: 1024), format: format).image { ctx in
            let g = ctx.cgContext
            for row in 0..<2 {
                for col in 0..<3 {
                    g.saveGState()
                    g.translateBy(x: CGFloat(col * 512 + 256), y: CGFloat(row * 512 + 256))
                    g.scaleBy(x: col == 1 ? -1 : 1, y: row == 0 ? -1 : 1)
                    tile.draw(at: CGPoint(x: -256, y: -256))
                    g.restoreGState()
                }
            }
            let colors = [0.52, 0.32, 0].map { UIColor(rgb: 0x18262f, alpha: $0).cgColor }
            let shade = CGGradient(
                colorsSpace: CGColorSpace(name: CGColorSpace.sRGB)!,
                colors: colors as CFArray, locations: [0, 0.38, 1])!
            g.translateBy(x: 768, y: 512)
            g.scaleBy(x: 768 / 23, y: 512 / 14)
            for (x, z, w, d) in shadows {
                g.saveGState()
                g.translateBy(x: CGFloat(x), y: CGFloat(z))
                g.scaleBy(x: CGFloat(w), y: CGFloat(d))
                g.drawRadialGradient(
                    shade, startCenter: .zero, startRadius: 0, endCenter: .zero, endRadius: 1, options: [])
                g.restoreGState()
            }
        }
        var turf = Surface()
        turf.points.append(.zero)
        turf.uv.append([0.5, 0.5])
        for i in 0..<128 {
            let a = Float(i) * 2 * .pi / 128
            turf.points.append([sin(a) * 23, 0, cos(a) * 14])
            turf.uv.append([0.5 + sin(a) * 0.5, 0.5 - cos(a) * 0.5])
            turf.triangles += [0, UInt32(i + 1), UInt32((i + 1) % 128 + 1)]
        }
        return try turf.model(image.cgImage!)
    }
}
