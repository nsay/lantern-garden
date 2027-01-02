import RealityKit
import SwiftUI

@MainActor
final class GardenWorld {
    static let offset = MeadowCamera.offset
    private let store = StoryStore()
    private lazy var lastAttempt = store.initial
    lazy var game = GameState(story: store.initial)
    let hud = StoryHUD()

    func sync(retry: Bool = false) {
        let story = game.story
        if store.protectedFile {
            if hud.warning == nil { hud.warning = .protectedFile }
        } else if story != lastAttempt || (retry && hud.warning == .write) {
            lastAttempt = story
            do {
                try store.write(story)
                hud.warning = nil
            } catch {
                hud.warning = .write
            }
        }
        let state = StoryHUD.State(game)
        if hud.state != state { hud.state = state }
    }

    var active = false {
        didSet {
            if !active { game.cancel() }
            sync(retry: true)
        }
    }
    private let camera = Entity()
    private let effects = MeadowEffects()
    private var updates: EventSubscription?

    func makeRoot(in content: inout RealityViewCameraContent) throws -> Entity {
        sync()
        let root = Entity()
        let meadow = Meadow()
        let moth = StoryTarget.moth.point
        meadow.shadow(moth.x, moth.y, 0.84, 0.55)
        try meadow.build(in: root)
        try meadow.makeSparks(in: effects)
        try effects.addRipples(at: meadow.pond)
        root.addChild(effects)
        let story = try StoryScene(in: root)
        story.update(game, dt: 0, reduced: true)
        let player = try Gardener()
        player.pose(game, reduced: true)
        root.addChild(player.root)
        let marker = try destinationRing()
        root.addChild(marker)
        root.addChild(camera)
        let groves = meadow.groves
        updates = content.subscribe(to: SceneEvents.Update.self) { [weak self] event in
            guard let self, active else { return }
            let reduced = UIAccessibility.isReduceMotionEnabled
            let dt = Float(event.deltaTime)
            game.step(dt, reduced: reduced)
            sync()
            player.pose(game, reduced: reduced)
            camera.position = game.camera.focus + Self.offset
            story.update(game, dt: dt, reduced: reduced)
            effects.step(reduced ? 0 : dt, flower: game.story.bloom)
            // Only the border groves shrink in garden.js. Keep their colliders fixed.
            for tree in groves {
                let dz = tree.position.z - game.position.y
                let dx = tree.position.x - game.position.x - dz * Self.offset.x / Self.offset.z
                let obscures = dz > -0.2 && dz < 5 && abs(dx) < 1.8
                let target: Float = obscures ? 0.23 : 1
                let change = target - tree.scale.x
                if change != 0 {
                    let blend: Float = reduced || abs(change) < 0.001 ? 1 : 1 - exp(-9 * min(dt, 0.05))
                    tree.scale = .init(repeating: tree.scale.x + change * blend)
                }
            }
            if let target = game.marker, !reduced {
                marker.isEnabled = true
                marker.position = [target.x, 0.14, target.y]
                marker.scale = .init(repeating: 1 + game.markerAge * 0.46)
                marker.components.set(OpacityComponent(opacity: 0.9 - game.markerAge * 1.18))
            } else {
                marker.isEnabled = false
            }
        }
        return root
    }

    func frame(size: CGSize) {
        guard size.width > 0, size.height > 0 else { return }
        let viewport = Ground(Float(size.width), Float(size.height))
        if game.camera.viewport != viewport { game.cancel() }
        game.camera.viewport = viewport
        var lens = OrthographicCameraComponent()
        lens.near = 0.1
        lens.far = 120
        lens.scaleDirection = .vertical
        lens.scale = game.camera.halfHeight
        camera.components.set(lens)
        let focus = game.camera.focus
        camera.look(at: focus, from: focus + Self.offset, relativeTo: nil)
    }

    private func destinationRing() throws -> ModelEntity {
        let shape = Shape([[0.228, 0], [0.19, 0]], sides: 32)
        var ring = Surface()
        ring.points = shape.vertices.map(\.point)
        ring.uv = Array(repeating: .zero, count: ring.points.count)
        ring.triangles = shape.indices
        var material = UnlitMaterial(color: UIColor(rgb: 0xffde9c), applyPostProcessToneMap: false)
        material.blending = .transparent(opacity: .init(floatLiteral: 1))
        let marker = ModelEntity(mesh: try ring.mesh(), materials: [material])
        marker.isEnabled = false
        return marker
    }
}
