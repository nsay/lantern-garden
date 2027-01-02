import RealityKit

@MainActor
final class StoryScene {
    private let moth, badge, seed, stalk, bud, bloom, glow, pool, lantern: Entity
    private let validRing, invalidRing: Entity
    private var plots = [Entity]()
    private var drops = [Entity]()
    private var glints = [Entity]()
    private var time: Double = 0
    private var lastGrowth: Float?
    private var showingDrops = false

    init(in root: Entity) throws {
        moth = try StoryModels.moth()
        badge = try StoryModels.badge()
        seed = try StoryModels.seed()
        stalk = try StoryModels.stalk()
        bud = try StoryModels.bud()
        bloom = try StoryModels.bloom()
        lantern = try StoryModels.lantern()
        glow = try Meadow.haloModel(size: 3.05, color: 0xffeb94, opacity: [0.52, 0.25, 0])
        pool = try Meadow.haloModel(size: 2.65, color: 0xffdc91, opacity: [0.91, 0.48, 0])
        let ring = Shape([[0.57, 0], [0.51, 0]], sides: 40)
        validRing = try ring.solid(0xffdf91)
        invalidRing = try ring.solid(0xff766a)
        glow.look(at: -GardenWorld.offset, from: .zero, relativeTo: nil)
        pool.orientation = simd_quatf(angle: -.pi / 2, axis: [1, 0, 0])
        let p = StoryTarget.seed.point
        seed.position = [p.x, 0, p.y]
        stalk.addChild(bud)
        stalk.addChild(bloom)
        for entity in [moth, badge, seed, stalk, glow, pool, lantern, validRing, invalidRing] {
            root.addChild(entity)
        }
        let plot = try Shape([[1, 0], [0.962, 0]], sides: 48).solid(0xf7d999)
        for p in MeadowMap.beds {
            let model = plot.clone(recursive: false)
            model.position = [p.x, 0.03, p.y]
            model.scale = [1.05, 1, 0.82]
            plots.append(model)
            root.addChild(model)
        }
        let drop = try Shape.oval.solid(0x9ce3e9)
        drop.scale = .init(repeating: 0.068)
        let glint = try Shape([[0, -0.075], [0.075, 0], [0, 0.075]], sides: 4).solid(0xffef9b)
        drops = (0..<12).map { _ in drop.clone(recursive: false) }
        glints = (0..<3).map { _ in glint.clone(recursive: false) }
        for model in drops + glints { root.addChild(model) }
    }

    func update(_ game: GameState, dt: Float, reduced: Bool) {
        if !reduced { time += Double(min(dt, 0.05)) }
        let t = reduced ? 0 : Float(time)
        let p = StoryTarget.moth.point
        let delta = game.position - p
        let near = length(delta) < 2.4
        moth.position = [p.x, 0.81 + sin(t * 2.4) * 0.075, p.y]
        let roll = sin(t * 1.8) * 0.04 + (near ? 0.13 * sin(t * 6) : 0)
        moth.orientation = simd_quatf(angle: near ? atan2(delta.x, delta.y) : 0, axis: [0, 1, 0])
            * simd_quatf(angle: roll, axis: [0, 0, 1])
        badge.isEnabled = game.story.stage == .meet && !game.dialogue
        badge.position = moth.position + [0, 1.15, 0]
        seed.isEnabled = game.story.stage == .seed
        for plot in plots { plot.isEnabled = game.story.stage == .plant }
        let focus: StoryTarget? = game.dialogue || game.wateringAge != nil ? nil : game.story.highlight
        for (i, glint) in glints.enumerated() {
            glint.isEnabled = focus != nil
            guard let focus else { continue }
            let angle = t * 1.7 + Float(i) * 2.1
            glint.position = [focus.point.x + 0.43 * cos(angle),
                              focus.height + 0.08 + 0.14 * sin(angle * 2), focus.point.y]
            glint.scale = [0.7, 1.3 + 0.5 * cos(angle), 0.7]
        }
        validRing.isEnabled = game.preview != nil && !game.invalidSpot
        invalidRing.isEnabled = game.preview != nil && game.invalidSpot
        if let preview = game.preview {
            let ring = game.invalidSpot ? invalidRing : validRing
            ring.position = [preview.x, 0.15, preview.y]
        }
        if let spot = game.preview ?? game.story.lantern {
            lantern.isEnabled = true
            lantern.position = [spot.x, 0, spot.y]
        } else {
            lantern.isEnabled = false
        }
        updateFlower(game, time: t, reduced: reduced)
    }

    private func updateFlower(_ game: GameState, time: Float, reduced: Bool) {
        stalk.isEnabled = game.story.plot != nil
        let open = game.story.bloom != nil
        glow.isEnabled = open
        pool.isEnabled = open
        guard let p = game.story.plot?.point else { return }
        if let age = game.wateringAge, !reduced {
            updateDrops(age: age, from: game.position, to: p)
            showingDrops = true
        } else if showingDrops {
            for drop in drops { drop.isEnabled = false }
            showingDrops = false
        }
        stalk.position = [p.x, 0.09, p.y]
        stalk.orientation = simd_quatf(angle: sin(time * 1.5) * 0.038, axis: [0, 0, 1])
        bud.isEnabled = !open
        bloom.isEnabled = open
        guard open else { return }
        let t = reduced ? 1 : min(1, (game.bloomAge ?? 0.59) / 0.59)
        let growth = t * t * (3 - 2 * t)
        guard lastGrowth != growth else { return }
        lastGrowth = growth
        bloom.scale = .init(repeating: max(0.015, growth))
        glow.position = [p.x, 1.14, p.y]
        pool.position = [p.x, 0.125, p.y]
        glow.components.set(OpacityComponent(opacity: growth * 0.66))
        pool.components.set(OpacityComponent(opacity: growth))
    }

    private func updateDrops(age: Float, from origin: Ground, to target: Ground) {
        for (i, drop) in drops.enumerated() {
            let t = (age - Float(i) * 0.035) / 0.4
            drop.isEnabled = t >= 0 && t < 1
            guard drop.isEnabled else { continue }
            let angle = Float(i) * 6.7
            let p = origin + (target - origin) * (0.26 + t * 0.74)
                + Ground(sin(angle), cos(angle)) * (t * 0.17)
            drop.position = [p.x, 0.84 - 0.67 * t + sin(t * .pi) * 0.46, p.y]
        }
    }
}
