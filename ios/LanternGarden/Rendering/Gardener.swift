import RealityKit

extension Shape {
    // Tube in the XY plane for the smile and the can handle.
    static func arc(radius: Float, tube: Float, segments: Int, sweep: Float) -> Shape {
        var shape = Shape([], sides: 6)
        for i in 0...segments {
            let angle = Float(i) * sweep / Float(segments)
            let radial = Point3(cos(angle), sin(angle), 0)
            for j in 0..<6 {
                let a = Float(j) * .pi / 3
                let normal = radial * cos(a) + Point3(0, 0, sin(a))
                shape.vertices.append((radial * radius + normal * tube, normal))
                if i == 0 { continue }
                let b = UInt32((i - 1) * 6 + j)
                let c = UInt32((i - 1) * 6 + (j + 1) % 6)
                shape.indices += [b, b + 6, c, c, b + 6, c + 6]
            }
        }
        return shape
    }
}

@MainActor
final class Gardener {
    let root = Entity()
    private let can = Entity()
    private let model = Entity()
    private let outfit = Entity()
    private var limbs: [(side: Float, foot: Entity, arm: Entity, eye: Entity)] = []

    init() throws {
        root.addChild(model)
        model.addChild(outfit)
        let shadow = try Meadow.haloModel(size: 2, color: 0x18262f, opacity: [0.52, 0.32, 0])
        shadow.orientation = simd_quatf(angle: -.pi / 2, axis: [1, 0, 0])
        shadow.scale = [0.68, 0.49, 1]
        shadow.position.y = 0.012
        root.addChild(shadow)
        try dress()
        try addCan()
    }

    private func dress() throws {
        let skin = 0xf6cd9e, hair = 0xa76856, sage = 0x63928a
        let body = Scenery(columns: 3)
        body.add(.oval, sage, [0, 0.43, 0], [0.3, 0.29, 0.235])
        body.add(.oval, 0x557967, [0, 0.45, -0.206], [0.2, 0.205, 0.125])
        body.add(.oval, skin, [0, 0.79, 0.027], [0.327, 0.303, 0.30])
        let smile = Shape.arc(radius: 0.042, tube: 0.009, segments: 16, sweep: 1.95)
        body.add(smile, 0x733838, [0, 0.728, 0.317], [1, 1, 1], tilt: -2.54)
        body.add(.oval, hair, [0, 0.981, -0.022], [0.38, 0.18, 0.36])
        body.add(.oval, hair, [0, 0.883, -0.137], [0.338, 0.236, 0.237])
        body.add(.oval, 0xd59066, [0, 1.07, -0.045], [0.32, 0.23, 0.29])
        body.add(.oval, 0x96a97e, [0.07, 1.31, -0.037], [0.16, 0.052, 0.065], tilt: 0.51)

        let leg = Scenery(columns: 2), sleeve = Scenery(columns: 2), iris = Scenery(columns: 2)
        leg.add(.oval, sage, [0, 0.264, 0], [0.134, 0.15, 0.15])
        leg.add(.oval, 0x785750, [0, 0.123, 0.045], [0.144, 0.127, 0.207])
        sleeve.add(.oval, sage, [0, -0.048, 0], [0.098, 0.104, 0.103])
        sleeve.add(.oval, skin, [0, -0.158, 0], [0.077, 0.092, 0.084])
        iris.add(.oval, 0x35252f, .zero, [0.038, 0.053, 0.023])
        iris.add(.oval, 0xfff6dc, [-0.009, 0.018, 0.021], [0.012, 0.013, 0.005])
        let boot = try leg.model(), arm = try sleeve.model(), eye = try iris.model()
        for side: Float in [-1, 1] {
            body.add(.oval, 0xe99080, [side * 0.174, 0.721, 0.268], [0.053, 0.029, 0.015])
            func attach(_ template: ModelEntity, at p: Point3) -> Entity {
                let part = template.clone(recursive: false)
                part.position = p
                outfit.addChild(part)
                return part
            }
            limbs.append((
                side, attach(boot, at: [side * 0.157, 0, 0]),
                attach(arm, at: [side * 0.259, 0.55, 0]),
                attach(eye, at: [side * 0.111, 0.79, 0.305])))
        }
        outfit.addChild(try body.model())
    }

    private func addCan() throws {
        let parts = Scenery(columns: 2)
        parts.add(.oval, 0x78b4b5, .zero, [0.18, 0.145, 0.15])
        let handle = Shape.arc(radius: 0.092, tube: 0.022, segments: 14, sweep: 2 * .pi)
        parts.add(handle, 0x527d83, [0, 0.044, -0.15], [1, 1, 1], yaw: .pi / 2)
        parts.add(.stem, 0x78b4b5, [0, 0.045, 0.20], [0.044, 0.22, 0.044], yaw: .pi / 2, tilt: .pi * 0.39)
        parts.add(.oval, 0xd1c6a2, [0, 0.087, 0.302], [0.075, 0.052, 0.041])
        can.addChild(try parts.model())
        can.name = "WateringCan"
        can.position = [0.11, 0.51, 0.33]
        can.isEnabled = false
        model.addChild(can)
    }

    func pose(_ state: GameState, reduced: Bool) {
        let watering = state.wateringAge != nil
        can.isEnabled = watering
        if let age = state.wateringAge {
            let t = reduced ? 1 : min(1, age / 0.22)
            can.orientation = simd_quatf(angle: t * t * (3 - 2 * t) * 0.55, axis: [1, 0, 0])
        }
        let walking = state.moving && !reduced
        let gait = walking ? sin(state.stride) : 0
        let pitch: Float = walking && state.speed > 4 ? 0.12 : 0
        root.position = [state.position.x, 0, state.position.y]
        model.position.y = abs(gait) * 0.048
        model.orientation = simd_quatf(angle: pitch, axis: [1, 0, 0])
            * simd_quatf(angle: state.yaw, axis: [0, 1, 0])
            * simd_quatf(angle: gait * 0.045, axis: [0, 0, 1])
        for (side, foot, arm, eye) in limbs {
            let step = side * gait
            foot.position = [side * 0.157, max(0, step) * 0.042, step * 0.092]
            arm.orientation = simd_quatf(angle: watering ? -1.15 : step * 0.57, axis: [1, 0, 0])
                * simd_quatf(angle: side * 0.38, axis: [0, 0, 1])
            eye.scale.y = !reduced && state.time > 3.84 ? 0.15 : 1
        }
    }
}
