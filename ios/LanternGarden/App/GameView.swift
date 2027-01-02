import RealityKit
import SwiftUI

struct GameView: View {
    @State private var game = GameState()

    @State private var failed = false

    var body: some View {
        GeometryReader { viewport in
            RealityView { content in
                content.camera = .virtual
                do {
                    let root = try GardenWorld.makeRoot(in: &content)
                    content.add(root)
                } catch {
                    print("Meadow rendering failed: \(error)")
                    failed = true
                }
            } update: { content in
                guard let camera = content.entities.first?.findEntity(named: GardenWorld.cameraName) else {
                    return
                }
                GardenWorld.frame(camera, focus: game.focus, size: viewport.size)
            }
            .overlay {
                if failed { Text("Lantern Meadow couldn’t load.").foregroundStyle(.white) }
            }
            .background(Color(red: 41 / 255, green: 59 / 255, blue: 70 / 255))
        }
        .ignoresSafeArea()
        .statusBarHidden()
    }
}
