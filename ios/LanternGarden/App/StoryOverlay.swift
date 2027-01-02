import SwiftUI

@MainActor @Observable
final class StoryHUD {
    enum Warning { case protectedFile, write }
    enum State: Equatable {
        case exploring, dialogue(request: Bool), watering, place, placing(invalid: Bool)

        init(_ game: GameState) {
            if game.dialogue { self = .dialogue(request: game.story.stage == .meet) }
            else if game.wateringAge != nil { self = .watering }
            else if game.placing { self = .placing(invalid: game.invalidSpot) }
            else if game.story.stage == .lantern && game.story.lantern == nil { self = .place }
            else { self = .exploring }
        }
    }
    var state = State.exploring
    var warning: Warning?
}

private extension Color {
    static let cream = Color(uiColor: UIColor(rgb: 0xfff2d4))
    static let peach = Color(uiColor: UIColor(rgb: 0xffce8c))
    static let panel = Color(uiColor: UIColor(rgb: 0x203637))
    static let ink = Color(uiColor: UIColor(rgb: 0x332522))
}

struct StoryOverlay: View {
    let world: GardenWorld
    @Environment(\.verticalSizeClass) private var vertical
    private var compact: Bool { vertical == .compact }

    var body: some View {
        ZStack {
            switch world.hud.state {
            case .dialogue(let request):
                Color(uiColor: UIColor(rgb: 0x102336, alpha: 0.4)).ignoresSafeArea()
                    .onTapGesture {}
                ViewThatFits(in: .vertical) {
                    card(request).fixedSize(horizontal: false, vertical: true)
                    ScrollView { card(request) }
                }
                .frame(maxWidth: compact ? 520 : 355)
                .background(Color.panel, in: RoundedRectangle(cornerRadius: 26))
                .overlay(RoundedRectangle(cornerRadius: 26).stroke(Color.cream))
                .padding(12)
            case .watering:
                Image(systemName: "drop.fill").foregroundStyle(.cyan).accessibilityLabel("Watering")
                    .padding(12).background(Color.panel, in: Circle()).bottomHUD()
            case .place:
                control(Text("Place lantern")) { world.game.placement(true); world.sync() }
                    .frame(width: 160).bottomHUD()
            case .placing(let invalid):
                VStack {
                    if invalid {
                        Text("Pick an open spot on the grass.")
                            .padding(10).background(Color.panel, in: Capsule())
                            .contentShape(Rectangle()).onTapGesture {}
                    }
                    control(Text("Cancel")) { world.game.placement(false); world.sync() }.frame(width: 120)
                }.bottomHUD()
            case .exploring: EmptyView()
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .safeAreaInset(edge: .top) {
            if let warning = world.hud.warning {
                HStack {
                    Text(warning == .protectedFile
                         ? "Save unreadable or incompatible. Playing without saving. Original kept."
                         : "Couldn’t save progress.")
                    if warning == .write {
                        Button("Retry") { world.sync(retry: true) }.frame(minHeight: 44)
                    }
                }
                .font(.footnote.bold()).padding(10).background(Color.panel, in: RoundedRectangle(cornerRadius: 14))
                .padding(.horizontal)
                .contentShape(Rectangle()).onTapGesture {}
            }
        }
        .foregroundStyle(Color.cream)
        .multilineTextAlignment(.center)
    }

    private func card(_ request: Bool) -> some View {
        let layout = compact ? AnyLayout(HStackLayout(spacing: 10)) : AnyLayout(VStackLayout(spacing: 6))
        let seed = Text(Image(uiImage: MothPortrait.seed)) + Text(" seed")
        return VStack(spacing: compact ? 7 : 12) {
            layout {
                MothPortrait().frame(width: compact ? 40 : 76, height: compact ? 40 : 76)
                Text("Moth").font(.system(size: 26, weight: .semibold, design: .serif))
            }
            Text("♡♡♡").foregroundStyle(Color(uiColor: UIColor(rgb: 0xee979b)))
                .padding(.horizontal, 9).background(.black.opacity(0.25), in: Capsule())
                .accessibilityHidden(true)
            if request {
                HStack(spacing: 7) {
                    Text("!").foregroundStyle(Color.ink).frame(width: 22, height: 22).background(Color.peach, in: Circle())
                    Text("Moth’s lantern")
                }.font(.subheadline.bold()).foregroundStyle(Color.peach)
            }
            Group {
                if request {
                    Text("I keep bumping into my own doorstep. Could you find a ") + seed + Text(" and grow me a light?")
                } else {
                    Text("I can see my doorstep! Take this lantern. Where should it glow?")
                }
            }.lineSpacing(3).fixedSize(horizontal: false, vertical: true)
            layout {
                control(request ? Text("I’ll find a ") + seed : Text("Place my lantern")) {
                    world.game.dismiss(accept: true)
                    world.sync()
                }.accessibilityLabel(request ? "I’ll find a seed" : "Place my lantern")
                control(Text("Close"), secondary: true) {
                    world.game.dismiss(accept: false)
                    world.sync()
                }
            }
        }
        .padding(.horizontal, 20).padding(.vertical, compact ? 10 : 20)
    }

    private func control(_ title: Text, secondary: Bool = false, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            title.font(.subheadline.bold()).padding(7).frame(maxWidth: .infinity, minHeight: 46)
                .foregroundStyle(secondary ? Color.cream : Color.ink)
                .background(secondary ? Color(uiColor: UIColor(rgb: 0x28504a)) : Color.peach,
                            in: RoundedRectangle(cornerRadius: 16))
                .contentShape(Rectangle())
        }.buttonStyle(.plain)
    }
}

private extension View {
    func bottomHUD() -> some View { padding(.bottom, 12).frame(maxHeight: .infinity, alignment: .bottom) }
}
