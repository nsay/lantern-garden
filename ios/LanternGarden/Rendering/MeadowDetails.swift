import RealityKit
import UIKit

extension Meadow {
    func makePond() {
        let water = MeadowMap.water
        let x = pond.x
        let z = pond.y
        scenery.add(.disk, 0x53695d, [x, 0.022, z], [2.85, 1, 2.12])
        scenery.add(.disk, 0x8d9d80, [x, 0.030, z], [2.69, 1, 1.98])
        scenery.add(.disk, 0x2d6b70, [x, 0.038, z], [water.x, 1, water.y])
        scenery.add(.disk, 0x3f8083, [x + 0.19, 0.044, z - 0.02], [water.x * 0.87, 1, water.y * 0.86])
        for i in 0..<23 where i % 5 != 3 {
            let a = Float(i) * 2 * .pi / 23
            let s = 0.14 + random() * 0.16
            scenery.add(
                .oval, i % 3 == 0 ? 0xa2a093 : 0x809188,
                [x + cos(a) * 2.66, s * 0.22, z + sin(a) * 1.93], [s * 1.2, s * 0.57, s], yaw: -a)
        }
        let pads: [Point3] = [
            [-0.98, 0.56, 0.32], [-1.33, 0.28, 0.24], [1.1, -0.78, 0.33], [0.67, -1.12, 0.21],
        ]
        for p in pads {
            scenery.add(.oval, 0x7aa066, [x + p.x, 0.059, z + p.y], [p.z, 0.033, p.z * 0.8])
        }
        for i in 0..<6 {
            let a = Float(i) * .pi / 3
            scenery.add(
                .oval, 0xf7a7ad, [x - 0.95 + cos(a) * 0.09, 0.117, z + 0.56 + sin(a) * 0.09],
                [0.125, 0.06, 0.063], yaw: -a)
        }
        scenery.add(.oval, 0xffcc94, [x - 0.95, 0.14, z + 0.56], [0.074, 0.042, 0.074])
    }

    func makeLandmarks(in root: Entity) throws {
        for p in beds {
            scenery.add(.disk, 0x597b62, [p.x, 0.008, p.y], [1.04, 1, 0.82])
            scenery.add(.oval, 0x80695c, [p.x, 0.021, p.y], [0.72, 0.10, 0.55])
            for i in 0..<9 {
                let a = Float(i) * 2 * .pi / 9
                scenery.add(
                    .oval, i % 2 == 0 ? 0x939b8b : 0xb1b39c,
                    [p.x + cos(a) * 0.81, 0.041, p.y + sin(a) * 0.64], [0.155, 0.072, 0.122], yaw: -a)
            }
        }
        let bench = MeadowMap.bench
        shadow(bench.x, bench.y, 1.09, 0.66)
        func plank(_ color: Int, _ local: Point3, _ size: Point3) {
            let center = Point3(bench.x, 0, bench.y) + simd_quatf(angle: -0.41, axis: [0, 1, 0]).act(local)
            scenery.add(.box, color, center, size, yaw: -0.41)
        }
        for x: Float in [-0.62, 0.62] {
            plank(0x6d5551, [x, 0.20, 0.10], [0.15, 0.4, 0.43])
            plank(0x6d5551, [x, 0.52, -0.22], [0.13, 1.03, 0.13])
        }
        for z: Float in [-0.13, 0.075, 0.28] { plank(0xb98a6d, [0, 0.43, z], [1.65, 0.107, 0.192]) }
        for y: Float in [0.72, 0.93] { plank(0xb98a6d, [0, y, -0.22], [1.65, 0.16, 0.095]) }

        let halo = try Self.haloModel(size: 1.44, color: 0xffdc89, opacity: [0, 0.18, 0])
        let glass = UnlitMaterial(color: UIColor(rgb: 0xffcd87), applyPostProcessToneMap: false)
        let cube = MeshResource.generateBox(size: 1)
        for p in MeadowMap.lamps {
            shadow(p.x, p.z, 0.42, 0.36)
            scenery.add(.box, 0x684d42, [p.x, p.y * 0.43, p.z], [0.14, p.y * 0.86, 0.14])
            scenery.add(.box, 0x855e4c, [p.x, p.y * 0.83, p.z], [0.38, 0.09, 0.38])
            scenery.add(.cap, 0x765145, [p.x, p.y * 1.2, p.z], [0.28, 0.22, 0.28], yaw: .pi / 4)
            let light = ModelEntity(mesh: cube, materials: [glass])
            light.position = p
            light.scale = [0.28, p.y * 0.32, 0.28]
            root.addChild(light)
            let glow = halo.clone(recursive: false)
            glow.look(at: p - GardenWorld.offset, from: p, relativeTo: nil)
            root.addChild(glow)
        }
    }

    // A small, shared sprite mesh for the unlit meadow orbit in main.js.
    func makeSparks(in effects: MeadowEffects) throws {
        for _ in 0..<(54 * 2 + 24 * 2) { _ = random() }  // Creek currents and falling leaves.
        let sprite = try Self.haloModel(size: 1, color: 0xffed99, opacity: [1, 0.44, 0])
        for _ in 0..<24 {
            let a = random() * 2 * .pi
            let r = (0.35 + random() * 0.6) * 6.1
            let height = 0.24 + random() * 2.8
            let mote = sprite.clone(recursive: false)
            mote.look(at: -GardenWorld.offset, from: .zero, relativeTo: nil)
            mote.scale = .init(repeating: 0.09 + random() * 0.2)
            effects.addChild(mote)
            effects.sparks.append((mote, a, r, height))
        }
    }

    func makeButterflies() {
        for (i, x) in [Float(-4), 3, 7].enumerated() {
            let t = Float(i + 2) * 2 + 3
            let center = Point3(x + cos(t) * 0.77, 1.12 + 0.3 * sin(t * 2), sin(t) * 1.8)
            scenery.add(.oval, 0x603c58, center, [0.036, 0.035, 0.14], yaw: -t)
            for side: Float in [-1, 1] {
                let p = center + Point3(cos(t), 0, sin(t)) * side * 0.13
                scenery.add(
                    .oval, i == 1 ? 0xff986b : 0xbca2ff, p, [0.16, 0.025, 0.18], yaw: -t, tilt: side * 0.38)
            }
        }
    }

    static func haloModel(size: Float, color: Int, opacity: [CGFloat]) throws -> ModelEntity {
        let image = UIGraphicsImageRenderer(size: CGSize(width: 64, height: 64)).image { ctx in
            let colors = opacity.map { UIColor(rgb: color, alpha: $0).cgColor }
            let gradient = CGGradient(
                colorsSpace: CGColorSpace(name: CGColorSpace.sRGB)!,
                colors: colors as CFArray, locations: [0, 0.38, 1])!
            let center = CGPoint(x: 32, y: 32)
            ctx.cgContext.drawRadialGradient(
                gradient, startCenter: center, startRadius: 0,
                endCenter: center, endRadius: 32, options: [])
        }
        var glow = UnlitMaterial(applyPostProcessToneMap: false)
        glow.color = .init(
            texture: .init(try TextureResource(image: image.cgImage!, options: .init(semantic: .color))))
        glow.blending = .transparent(opacity: .init(floatLiteral: 1))
        return ModelEntity(mesh: .generatePlane(width: size, height: size), materials: [glow])
    }
}

@MainActor
final class MeadowEffects: Entity {
    fileprivate var sparks: [(model: ModelEntity, angle: Float, radius: Float, height: Float)] = []
    private var ripples: [ModelEntity] = []
    private var time: Double = 0

    required init() { super.init() }

    func addRipples(at pond: SIMD2<Float>) throws {
        let shape = Shape([[1, 0], [0.965, 0]], sides: 48)
        var ring = Surface()
        ring.points = shape.vertices.map(\.point)
        ring.uv = Array(repeating: .zero, count: ring.points.count)
        ring.triangles = shape.indices
        let mesh = try ring.mesh()
        var water = UnlitMaterial(color: UIColor(rgb: 0xadd5c8), applyPostProcessToneMap: false)
        water.blending = .transparent(opacity: .init(floatLiteral: 1))
        let centers: [SIMD2<Float>] = [[0.29, 0.40], [-0.45, -0.40], [1.52, 0.34]]
        for center in centers {
            let ripple = ModelEntity(mesh: mesh, materials: [water])
            ripple.position = [pond.x + center.x, 0.064, pond.y + center.y]
            ripples.append(ripple)
            addChild(ripple)
        }
        step(0)
    }

    private var initialized = false
    private var lastFlower: Ground?
    func step(_ delta: Float, flower: Ground? = nil) {
        if delta == 0 && lastFlower == flower && initialized { return }
        initialized = true
        lastFlower = flower
        time += Double(min(delta, 0.05))
        let t = Float(time.truncatingRemainder(dividingBy: 200 * .pi))
        for (i, spark) in sparks.enumerated() {
            let source = i < 12 ? flower : nil
            let lit = source != nil
            let center: Ground = source ?? [-0.6, -0.35]
            let radius = lit ? spark.radius * (0.9 / 6.1) : spark.radius
            let height = lit ? 0.48 + spark.height * 0.55 : spark.height
            let a = spark.angle + t * (lit ? 0.64 : 0.25)
            spark.model.position = [
                center.x + cos(a) * radius,
                height + sin(t * 1.6 + Float(i)) * 0.17,
                center.y + sin(a) * radius * 0.88,
            ]
            let alpha = (0.62 + sin(t * 2.3 + Float(i) * 2.8) * 0.36) * (lit ? 1 : 0.68)
            spark.model.components.set(OpacityComponent(opacity: alpha))
        }
        for (i, ripple) in ripples.enumerated() {
            let age = (Float((time * 0.35).truncatingRemainder(dividingBy: 1)) + Float(i) * 0.36)
                .truncatingRemainder(dividingBy: 1)
            let radius = 0.18 + age * 0.51
            ripple.scale = [radius, 1, radius * 0.75]
            ripple.components.set(OpacityComponent(opacity: sin(age * .pi) * 0.36))
        }
    }
}
