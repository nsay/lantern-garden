import RealityKit
import SwiftUI

struct GameView: View {
    @State private var game = GameState()

    var body: some View {
        GeometryReader { viewport in
            RealityView { content in
                content.camera = .virtual
                content.add(TestWorld.makeRoot())
            } update: { content in
                guard let camera = content.entities.first?.findEntity(named: TestWorld.cameraName) else {
                    return
                }
                TestWorld.frame(camera, focus: game.focus, size: viewport.size)
            }
            .background(Color(red: 41 / 255, green: 59 / 255, blue: 70 / 255))
        }
        .ignoresSafeArea()
    }
}
