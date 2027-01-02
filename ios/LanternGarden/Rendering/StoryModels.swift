import RealityKit
import UIKit

extension Shape {
    @MainActor func solid(_ color: Int) throws -> ModelEntity {
        var surface = Surface()
        surface.points = vertices.map(\.point)
        surface.uv = Array(repeating: .zero, count: vertices.count)
        surface.triangles = indices
        let material = UnlitMaterial(color: UIColor(rgb: color), applyPostProcessToneMap: false)
        return ModelEntity(mesh: try surface.mesh(), materials: [material])
    }
}

@MainActor
enum StoryModels {
    static func moth() throws -> ModelEntity {
        let body = Scenery(columns: 3)
        body.add(.oval, 0xab7896, [0, -0.03, 0], [0.25, 0.31, 0.20])
        body.add(.oval, 0xedd0be, [0, 0.25, 0.12], [0.27, 0.26, 0.23])
        // The original wings ride the body's hover and roll with fixed local angles.
        for s: Float in [-1, 1] {
            body.add(.oval, 0xb999c6, [s * 0.47, 0.17, -0.13], [0.41, 0.23, 0.07], tilt: s * 0.56)
            body.add(.oval, 0xceacd1, [s * 0.41, -0.06, -0.11], [0.32, 0.20, 0.072], tilt: s * -0.37)
            body.add(.oval, 0xeec5bf, [s * 0.55, 0.23, -0.065], [0.10, 0.084, 0.023])
            body.add(.stem, 0x7a516b, [s * 0.13, 0.55, 0.033], [0.026, 0.24, 0.026], tilt: s * -0.42)
            body.add(.oval, 0xefbea6, [s * 0.18, 0.66, 0.033], [0.051, 0.056, 0.049])
            body.add(.oval, 0x443448, [s * 0.091, 0.25, 0.334], [0.024, 0.033, 0.013])
            body.add(.oval, 0xda909b, [s * 0.146, 0.17, 0.311], [0.043, 0.023, 0.016])
        }
        return try body.model()
    }

    static func badge() throws -> Entity {
        let badge = try Shape.disk.solid(0x332522)
        let fill = try Shape.disk.solid(0xffce8c)
        fill.scale = [0.867, 1, 0.867]
        fill.position.y = 0.01
        badge.addChild(fill)
        let line = try Shape.box.solid(0x332522)
        line.scale = [0.267, 0.01, 0.733]
        line.position = [0, 0.02, -0.2]
        badge.addChild(line)
        let dot = badge.clone(recursive: false)
        dot.scale = [0.133, 1, 0.133]
        dot.position = [0, 0.02, 0.433]
        badge.addChild(dot)
        badge.scale = .init(repeating: 0.305)
        badge.look(at: -GardenWorld.offset, from: .zero, relativeTo: nil)
        badge.orientation *= simd_quatf(angle: .pi / 2, axis: [1, 0, 0])
        return badge
    }

    static func shadow(_ width: Float, _ depth: Float) throws -> Entity {
        let shade = try Meadow.haloModel(size: 2, color: 0x18262f, opacity: [0.45, 0.26, 0])
        shade.orientation = simd_quatf(angle: -.pi / 2, axis: [1, 0, 0])
        shade.scale = [width, depth, 1]
        shade.position.y = 0.013
        return shade
    }

    static func seed() throws -> Entity {
        let seed = Scenery(columns: 2)
        seed.add(.oval, 0xe9ab70, [0, 0.28, 0], [0.208, 0.27, 0.165], tilt: -0.31)
        seed.add(.oval, 0xffd9a0, [-0.052, 0.36, 0.115], [0.076, 0.145, 0.064], tilt: -0.31)
        seed.add(.oval, 0x8cab76, [0.1, 0.54, 0], [0.125, 0.049, 0.07], tilt: 0.62)
        let model = try seed.model()
        model.addChild(try shadow(0.43, 0.33))
        return model
    }

    static func lantern() throws -> Entity {
        let frame = Scenery(columns: 2)
        let hex = Shape([[0, -0.5], [1.14, -0.5], [1, 0.5], [0, 0.5]], sides: 6)
        frame.add(hex, 0x77535d, [0, 0.13, 0], [0.29, 0.21, 0.29])
        for i in 0..<6 {
            let a = Float(i) * .pi / 3
            frame.add(.box, 0x986375, [sin(a) * 0.245, 0.37, cos(a) * 0.245], [0.038, 0.39, 0.038])
        }
        frame.add(.cap, 0x986375, [0, 0.57, 0], [0.34, 0.18, 0.34])
        frame.add(.arc(radius: 0.09, tube: 0.027, segments: 20, sweep: 2 * .pi),
                  0xca8a82, [0, 0.72, 0], [1, 1, 1])
        let lantern = try frame.model()
        let glass = try hex.solid(0xffcc86)
        glass.position.y = 0.37
        glass.scale = [0.23, 0.33, 0.23]
        lantern.addChild(glass)
        let glow = try Meadow.haloModel(size: 1.85, color: 0xffa24a, opacity: [0, 0.27, 0])
        glow.look(at: -GardenWorld.offset, from: .zero, relativeTo: nil)
        glow.position.y = 0.37
        lantern.addChild(glow)
        lantern.addChild(try shadow(0.57, 0.54))
        return lantern
    }

    static func stalk() throws -> Entity {
        let parts = Scenery(columns: 2)
        parts.add(.stem, 0x477c61, [0, 0.46, 0], [0.062, 0.92, 0.062])
        parts.add(.oval, 0x6eaa77, [-0.20, 0.29, 0], [0.25, 0.082, 0.12], tilt: -0.42)
        parts.add(.oval, 0x9db982, [0.17, 0.49, 0.03], [0.22, 0.08, 0.115], tilt: 0.49)
        return try parts.model()
    }

    static func bud() throws -> Entity {
        let parts = Scenery(columns: 2)
        parts.add(.oval, 0xe8a18a, [0, 0.94, 0], [0.20, 0.28, 0.19])
        parts.add(.oval, 0xffc8a7, [0, 1.097, 0.029], [0.128, 0.12, 0.124])
        return try parts.model()
    }

    static func bloom() throws -> Entity {
        let parts = Scenery(columns: 1)
        for i in 0..<8 {
            let a = Float(i) * .pi / 4
            parts.add(.oval, 0xffdfb0, [cos(a) * 0.27, 0.07, -sin(a) * 0.27], [0.28, 0.1, 0.13],
                      yaw: a, tilt: 0.3)
        }
        let bloom = try parts.model()
        let center = try Shape.oval.solid(0xffedb0)
        center.scale = [0.21, 0.105, 0.21]
        center.position.y = 0.11
        bloom.addChild(center)
        bloom.position.y = 1
        bloom.orientation = simd_quatf(angle: 0.28, axis: [1, 0, 0])
        return bloom
    }
}
