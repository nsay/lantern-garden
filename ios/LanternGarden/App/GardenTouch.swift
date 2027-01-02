import SwiftUI

// Keep this surface below HUD controls. UIKit delivers cancellation separately
// from touch-up, including when an edge gesture takes over.
struct GardenTouch: UIViewRepresentable {
    let world: GardenWorld

    func makeUIView(context: Context) -> SurfaceView { SurfaceView() }
    func updateUIView(_ view: SurfaceView, context: Context) { view.world = world }

    final class SurfaceView: UIView {
        weak var world: GardenWorld?

        private func point(_ touches: Set<UITouch>) -> Ground? {
            guard let p = touches.first?.location(in: self) else { return nil }
            return [Float(p.x), Float(p.y)]
        }

        override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent?) {
            if let p = point(touches), world?.active == true { world?.game.begin(p) }
        }
        override func touchesMoved(_ touches: Set<UITouch>, with event: UIEvent?) {
            if let p = point(touches) { world?.game.track(p) }
        }
        override func touchesEnded(_ touches: Set<UITouch>, with event: UIEvent?) {
            if let p = point(touches) { world?.game.end(p); world?.sync() }
        }
        override func touchesCancelled(_ touches: Set<UITouch>, with event: UIEvent?) {
            world?.game.cancel()
        }
    }
}
