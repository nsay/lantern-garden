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
