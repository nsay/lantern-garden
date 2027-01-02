import RealityKit
import SwiftUI
import UIKit

@MainActor
enum GardenWorld {
    static let offset: SIMD3<Float> = [2.15, 11.8, 13.8]
    static let cameraName = "GardenCamera"

    static func makeRoot(in content: inout RealityViewCameraContent) throws -> Entity {
        let root = Entity()

        let meadow = Meadow()
        try meadow.build(in: root)
        let effects = MeadowEffects()
        try meadow.makeSparks(in: effects)
        try effects.addRipples(at: meadow.pond)
        root.addChild(effects)
        effects.updates = content.subscribe(to: SceneEvents.Update.self) { [weak effects] event in
            guard !UIAccessibility.isReduceMotionEnabled else { return }
            effects?.step(Float(event.deltaTime))
        }

        let camera = Entity()
        camera.name = cameraName
        camera.components.set(OrthographicCameraComponent())
        root.addChild(camera)
        return root
    }

    static func frame(_ camera: Entity, focus: SIMD3<Float>, size: CGSize) {
        guard size.width > 0, size.height > 0 else { return }
        // Match the outdoor frustum and fixed viewing direction in src/main.js.
        var lens = OrthographicCameraComponent()
        lens.near = 0.1
        lens.far = 120
        lens.scaleDirection = .vertical
        lens.scale = max(3.45, 4.38 * Float(size.height / size.width))
        camera.components.set(lens)
        camera.look(at: focus, from: focus + offset, relativeTo: nil)
    }
}
