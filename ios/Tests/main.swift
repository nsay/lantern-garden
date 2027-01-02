import Foundation
import simd

let spawn = MeadowMap.spawn
let paths = MeadowPaths()
for blocked: Ground in [MeadowMap.pond, MeadowMap.bench, [-2.18, 2.68], [7, -5], [-7.51, 0],
                        [7.01, 0], [0, -8.01], [0, 8.01], [-1.1, -0.7]] {
    precondition(!MeadowMap.allows(blocked))
    precondition(paths.route(from: spawn, to: blocked).isEmpty)
}
for tree in MeadowMap.trees { precondition(!MeadowMap.allows(tree.center)) }
for bed in MeadowMap.beds { precondition(MeadowMap.allows(bed)) }
precondition(paths.route(from: spawn, to: [0, 0]) == [[0, 0]])
for (from, to) in [(Ground(-3.9, 2), Ground(-3.9, -3.2)), (Ground(3, 1.5), Ground(6, 1.5))] {
    let path = paths.route(from: from, to: to)
    precondition(path.count > 1 && path.last == to)
    var p = from
    for target in path {
        for i in 0...100 {
            precondition(MeadowMap.allows(p + (target - p) * (Float(i) / 100)))
        }
        p = target
    }
}
var p = Ground(6.99, 0)
MeadowMap.slide(&p, by: [0.2, 0.2])
precondition(p.x <= 7 && p.y > 0.19)
var game = GameState()
game.walk(to: [-3.9, -3.2])
game.step(10)
precondition(abs(distance(game.position, spawn) - 0.1875) < 0.0001)
for _ in 0..<300 {
    game.step(1 / 60)
    precondition(MeadowMap.allows(game.position))
}
precondition(game.position == [-3.9, -3.2] && !game.moving)
precondition(distance(game.camera.focus, [-3.9, 0.7, -3.85]) < 0.001)

for size: Ground in [[390, 844], [844, 390]] {
    var state = GameState()
    state.camera.viewport = size
    let center = size / 2
    let target = state.camera.ground(at: center)!
    precondition(distance(target, [-1.07754, 1.38136]) < 0.001)
    let right = state.camera.ground(at: center + [50, 0])! - target
    precondition(distance(normalize(right), MeadowCamera.right) < 0.0001)
    state.begin(center + [9, 0])
    state.end(center)
    precondition(state.marker == target)
    state.begin(center)
    state.track(center + [190, 0])
    state.step(0.05)
    precondition(state.marker == nil && state.position.x > spawn.x && state.position.y < spawn.y)
    state.track(center + [60, 0])
    state.step(0.05)
    precondition(state.position.x < spawn.x)
    state.end(center)
    let stopped = state.position
    state.step(0.05)
    precondition(state.position == stopped && !state.moving)
    state.begin(center)
    state.track(center + [0, 80])
    state.cancel()
    state.end(center)
    state.step(0.05)
    precondition(state.position == stopped && state.marker == nil)
}
var timing = GameState()
timing.begin(.zero)
timing.track([0, -62])
for _ in 0..<30 { timing.step(1 / 60) }
precondition(abs(timing.speed - 5.4) < 0.003)
precondition(abs(timing.yaw - atan2(-2.15, -13.8)) < 0.001)
timing.end([0, -62])
let idleStride = timing.stride
for _ in 0..<204 { timing.step(1 / 60) }
precondition(timing.time > 3.84 && timing.stride == idleStride)
for _ in 0..<12 { timing.step(1 / 60) }
precondition(timing.time < 0.11)
timing.walk(to: [2, 2])
timing.walk(to: MeadowMap.pond)
precondition(timing.marker == [2, 2])
timing.step(0.02)
precondition(timing.speed == 3.75)
timing.cancel()
let interrupted = timing.position
timing.step(1)
precondition(timing.position == interrupted && timing.marker == nil)
print("Meadow movement checks passed")

// Exercise the same projected taps and release events as GardenTouch.
let directory = FileManager.default.temporaryDirectory.appending(path: UUID().uuidString)
defer { try? FileManager.default.removeItem(at: directory) }
let url = directory.appending(path: "story.json")
let store = StoryStore(url: url)
precondition(!store.protectedFile && store.initial == LanternStory())

func checkpoint(_ story: LanternStory) throws {
    try store.write(story)
    let reopened = StoryStore(url: url)
    precondition(!reopened.protectedFile && reopened.initial == story)
}

for plot in Plot.allCases {
    var state = GameState()
    let reduced = plot == .path
    state.camera.viewport = reduced ? [844, 390] : [390, 844]
    func tap(_ target: StoryTarget) {
        let p = state.camera.screen(target.point, height: target.height / 2)
        state.begin(p)
        state.end(p)
    }
    func settle() {
        for _ in 0..<220 { state.step(1 / 60, reduced: reduced) }
    }
    tap(.moth)
    precondition(!state.dialogue && state.marker != nil)
    state.begin(.zero)
    state.track([20, 0])
    state.end([20, 0])
    settle()
    precondition(!state.dialogue && state.position == spawn)
    tap(.moth)
    settle()
    precondition(state.dialogue && distance(state.position, [-2.73, 2.25]) < 0.001)
    let stopped = state.position
    state.begin(.zero)
    state.end(.zero)
    settle()
    precondition(state.position == stopped)
    state.dismiss(accept: false)
    precondition(state.story.stage == .meet)
    tap(.moth)
    precondition(state.dialogue)
    state.dismiss(accept: true)
    precondition(state.story.stage == .seed)
    try checkpoint(state.story)
    if reduced { state.walk(to: StoryTarget.seed.point) } else { tap(.seed) }
    settle()
    precondition(state.story.stage == .plant)
    try checkpoint(state.story)
    tap(.plot(plot))
    settle()
    precondition(state.story.stage == .water && state.story.plot == plot && state.story.bloom == nil)
    try checkpoint(state.story)
    tap(.flower(plot))
    for _ in 0..<7 { state.step(0.05, reduced: reduced) }
    precondition(state.wateringAge != nil)
    state.step(0.05, reduced: reduced)
    precondition((state.story.stage == .reward) == reduced)
    settle()
    precondition(state.story.stage == .reward && state.story.bloom == plot.point)
    try checkpoint(state.story)
    tap(.moth)
    settle()
    state.dismiss(accept: false)
    precondition(state.story.stage == .reward)
    tap(.moth)
    state.dismiss(accept: true)
    precondition(state.placing && state.story.stage == .lantern)
    try checkpoint(state.story)
    let bad = state.camera.screen(MeadowMap.pond, height: 0)
    state.begin(bad)
    state.end(bad)
    precondition(state.placing && state.invalidSpot && state.story.lantern == nil)
    state.placement(false)
    precondition(!state.placing && !state.invalidSpot)
    state.placement(true)
    let good = Ground(-1, 1.5)
    let choice = state.camera.screen(good, height: 0)
    state.begin(bad)
    state.track(choice)
    precondition(!state.invalidSpot && state.preview != nil && state.story.lantern == nil)
    state.end(choice)
    precondition(!state.placing && distance(state.story.lantern!, good) < 0.001)
    try checkpoint(state.story)
    let placed = state.story
    tap(.lantern(good))
    precondition(state.placing)
    state.begin(choice + [50, 0])
    state.placement(false)
    state.end(choice + [50, 0])
    precondition(state.story == placed)
    tap(.lantern(good))
    state.begin(choice + [50, 0])
    state.end(choice + [50, 0])
    precondition(state.story != placed)
    try checkpoint(state.story)
}
for spot in MeadowMap.beds + [StoryTarget.moth.point, [2.65, 1.56], MeadowMap.bench, MeadowMap.pond,
                               [0, .infinity], [.nan, 0], [8, 0], [0, 9]] {
    precondition(!LanternStory.canPlace(spot))
}
for raw in ["{", #"{"version":2,"story":{"stage":"meet"}}"#,
            #"{"version":1,"story":{"stage":"water"}}"#,
            #"{"version":1,"story":{"stage":"seed","plot":"pond"}}"#,
            #"{"version":1,"story":{"stage":"reward","plot":"lost"}}"#,
            #"{"version":1,"story":{"stage":"lantern","plot":"pond","lantern":[-3.9,-0.7]}}"#] {
    let bytes = Data(raw.utf8)
    try bytes.write(to: url)
    let blocked = StoryStore(url: url)
    precondition(blocked.protectedFile && blocked.initial == LanternStory())
    do { try blocked.write(LanternStory()); preconditionFailure() }
    catch StoryStore.Failure.protectedFile {}
    let original = try Data(contentsOf: url)
    precondition(original == bytes)
}
let unavailable = directory.appending(path: "unavailable")
let failing = StoryStore(url: unavailable.appending(path: "story.json"))
try Data().write(to: unavailable)
do { try failing.write(LanternStory()); preconditionFailure() }
catch { precondition(!failing.protectedFile) }
print("Moth story, placement and save checks passed")
