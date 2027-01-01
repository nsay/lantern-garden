import RealityKit
import UIKit

@MainActor
enum TestWorld {
    static let cameraName = "GardenCamera"

    static func makeRoot() -> Entity {
        let root = Entity()
        let ground = ModelEntity(
            mesh: .generatePlane(width: 7, depth: 6),
            materials: [SimpleMaterial(color: UIColor(red: 0.48, green: 0.71, blue: 0.42, alpha: 1),
                                       roughness: 0.94, isMetallic: false)]
        )
        root.addChild(ground)

        let marker = ModelEntity(
            mesh: .generateBox(size: 1.2, cornerRadius: 0.14),
            materials: [SimpleMaterial(color: UIColor(red: 1, green: 0.69, blue: 0.32, alpha: 1),
                                       roughness: 0.8, isMetallic: false)]
        )
        marker.position.y = 0.6
        root.addChild(marker)

        let sun = DirectionalLight()
        sun.light.color = UIColor(red: 1, green: 0.9, blue: 0.78, alpha: 1)
        sun.light.intensity = 1800
        sun.look(at: .zero, from: [-4, 8, 5], relativeTo: nil)
        root.addChild(sun)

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
        camera.look(at: focus, from: focus + [2.15, 11.8, 13.8], relativeTo: nil)
    }
}
