import RealityKit

extension Meadow {
    private func tree(_ x: Float, _ z: Float, _ h: Float, _ colors: [Int], pine: Bool, batch: Scenery? = nil) {
        shadow(x + 0.29 * h, z + 0.28 * h, 1.17 * h, 0.85 * h)
        let origin: Point3 = batch == nil ? [x, 0, z] : .zero
        func part(_ shape: Shape, _ color: Int, _ p: Point3, _ s: Point3, tilt: Float = 0) {
            (batch ?? scenery).add(shape, color, origin + p * h, s * h, tilt: tilt)
        }
        part(.stem, 0x69534d, [0, 0.51, 0], [0.14, 1.07, 0.15], tilt: -0.07)
        if pine {
            for i in 0..<3 {
                let t = Float(i)
                part(.pine, colors[i], [0.05, 0.84 + 0.4 * t, 0], [0.83 - 0.19 * t, 0.81, 0.78 - 0.19 * t])
            }
        } else {
            part(.oval, colors[0], [-0.35, 1.28, 0.06], [0.65, 0.59, 0.61])
            part(.oval, colors[1], [0.32, 1.42, -0.04], [0.70, 0.69, 0.67])
            part(.oval, colors[2], [-0.14, 1.77, -0.10], [0.61, 0.56, 0.56])
            part(.oval, colors[2], [0.27, 1.28, 0.44], [0.42, 0.37, 0.37])
            for i in 0..<5 {
                let a = Float(i) * 1.41
                part(
                    .oval, 0xe4a481, [cos(a) * 0.63, 1.49 + 0.16 * sin(Float(i) * 1.7), sin(a) * 0.60],
                    [0.065, 0.072, 0.065])
            }
        }
    }

    func makePlantings() {
        func plant(_ index: Int, _ height: Float, _ colors: [Int], pine: Bool) {
            let p = MeadowMap.trees[index].center
            tree(p.x, p.y, height, colors, pine: pine)
        }
        plant(0, 1.06, [0x4f7772, 0x628c80, 0x8da68a], pine: true)
        plant(1, 1.48, [0x3f656b, 0x59817a, 0x7c9c85], pine: true)
        plant(2, 1.58, [0x68848a, 0x7b9697, 0xa0aca0], pine: false)
        plant(3, 1.10, [0x4b7273, 0x658d80, 0x8fa68b], pine: true)
        plant(4, 1.24, [0x6d8c79, 0x88a08b, 0xa3b398], pine: false)
        plant(5, 1.55, [0x817c94, 0xa092a0, 0xb9a3a4], pine: false)
        plant(6, 1.08, [0x4e7472, 0x64877a, 0x89a38b], pine: true)
        plant(7, 0.92, [0x5e8a84, 0x83a199, 0xa1b2a0], pine: false)
        plant(8, 0.89, [0x527f77, 0x75a093, 0x94af98], pine: false)
        for i in 0..<46 {
            let x = (random() * 2 - 1) * 8.1
            let z = (random() * 2 - 1) * 5.9
            let p = SIMD2<Float>(x, z)
            if length(p / [8.1, 6]) > 1 || abs(x) < 1 || length((p - pond) / [2.8, 2.12]) < 1
                || beds.contains(where: { distance(p, $0) < 1.25 })
            {
                continue
            }
            let a = random() * .pi
            for j: Float in [-1, 0, 1] {
                let center: Point3 = [x + j * 0.085 * cos(a), 0.08, z - j * 0.085 * sin(a)]
                scenery.add(
                    .oval, i % 2 == 0 ? 0x486f62 : 0x8eaa80, center,
                    [0.039, 0.15 - abs(j) * 0.031, 0.035], yaw: a, tilt: -j * 0.44)
            }
        }
        let clusters: [SIMD2<Float>] = [[-5.65, 2.55], [4.14, -2.89], [5.50, 2.73], [-3.64, -3.43]]
        for p in clusters {
            for i in 0..<3 {
                let s = 0.12 + Float(i) * 0.044
                let x = p.x + Float(i) * 0.21
                let z = p.y + sin(Float(i) * 2.2) * 0.17
                scenery.add(.oval, 0xe6ceb2, [x, s * 0.57, z], [0.25, 0.67, 0.25] * s)
                scenery.add(.oval, i == 1 ? 0xd89093 : 0xdbad83, [x, s * 1.13, z], [0.82, 0.48, 0.77] * s)
            }
        }
    }

    func makeBorder(in root: Entity) throws {
        // Skip creek bank samples before the grove heights in makeIsland.
        for _ in 0..<2 {
            for i in -23...23 where abs(i) > 2 && abs(i - 10) > 1 { _ = random() }
        }
        for p in MeadowMap.border {
            let forest = p.x < -7
            let height = (forest ? 1.65 : 1.28) + random() * 0.66
            if p.x < -9.1 { continue }
            let colors = forest ? [0x345e60, 0x477b71, 0x76a47f] : [0x976a84, 0xd38e96, 0xf6b1a2]
            let batch = Scenery(columns: 3)
            tree(p.x, p.y, height, colors, pine: p.x < 7, batch: batch)
            let crown = try batch.model()
            crown.position = [p.x, 0, p.y]
            root.addChild(crown)
            groves.append(crown)
            for j in 0..<4 {
                let a = Float(j) * 2
                scenery.add(.oval, 0x578564, [p.x + 0.67 * cos(a), 0.15, p.y + 0.77 * sin(a)], [0.4, 0.29, 0.4])
            }
        }
        for i in -18...15 where abs(i) > 10 {
            let x = Float(i) * 0.52
            let z = x < 0 ? sin(x * 0.72) * 1.67 : sin(x * 0.86) * 0.38
            scenery.add(.oval, i % 3 == 0 ? 0xd7c39d : 0xc6b38a, [x, 0.02, z], [0.34, 0.055, 0.52])
        }
        // Six hill trees and the second grass tile precede the flower scatter.
        for _ in 0..<(6 + 4800 * 3) { _ = random() }
        for i in 0..<220 {
            let x = random() * 42 - 21
            let z = random() * 22 - 11
            if abs(x) > 8 || abs(z) < 0.9 || (abs(x) < 6 && abs(z) < 4) { continue }
            for side: Float in [-1, 1] {
                scenery.add(.oval, 0x8db36a, [x + side * 0.09, 0.09, z], [0.055, 0.18, 0.06], tilt: -side * 0.66)
            }
            if i % 2 == 1 { continue }
            for j in 0..<5 {
                let a = Float(j) * .pi * 0.4
                scenery.add(
                    .oval, i % 4 == 0 ? 0xffefcf : 0xffbbad,
                    [x + 0.09 * cos(a), 0.25, z + 0.09 * sin(a)], [0.075, 0.055, 0.075])
            }
            scenery.add(.oval, 0xffc450, [x, 0.29, z], [0.073, 0.05, 0.073])
        }
    }
}
