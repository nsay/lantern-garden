import RealityKit
import SwiftUI

struct GameView: View {
    @Environment(\.scenePhase) private var phase
    @State private var world = GardenWorld()

    @State private var failed = false

    var body: some View {
        GeometryReader { viewport in
            RealityView { content in
                content.camera = .virtual
                do {
                    let root = try world.makeRoot(in: &content)
                    content.add(root)
                } catch {
                    print("Meadow rendering failed: \(error)")
                    failed = true
                }
            } update: { _ in
                world.frame(size: viewport.size)
            }
            .overlay { GardenTouch(world: world) }
            .onChange(of: phase, initial: true) { _, phase in world.active = phase == .active }
            .onDisappear { world.active = false }
            .overlay {
                if failed { Text("Lantern Meadow couldn’t load.").foregroundStyle(.white) }
            }
            .background(Color(red: 41 / 255, green: 59 / 255, blue: 70 / 255))
        }
        .ignoresSafeArea()
        .overlay { StoryOverlay(world: world) }
        .statusBarHidden()
    }
}
