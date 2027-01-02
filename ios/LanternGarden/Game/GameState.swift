import Foundation
import simd

struct MeadowCamera {
    static let offset = SIMD3<Float>(2.15, 11.8, 13.8)
    static let down = normalize(Ground(offset.x, offset.z))
    static let right = Ground(down.y, -down.x)
    private(set) var focus = target(MeadowMap.spawn)
    var viewport = Ground.zero

    private static func target(_ p: Ground) -> SIMD3<Float> { [p.x, 0.7, p.y - 0.65] }

    mutating func follow(_ p: Ground, delta: Float) {
        focus += (Self.target(p) - focus) * (1 - exp(-5.5 * delta))
    }

    var halfHeight: Float { max(3.45, 4.38 * viewport.y / viewport.x) }

    func screen(_ p: Ground, height: Float) -> Ground {
        let offset = p - Ground(focus.x, focus.z)
        let depth = dot(offset, Self.down) * Self.offset.y
        let vertical = (height - focus.y) * length(Ground(Self.offset.x, Self.offset.z))
        return viewport * 0.5 + Ground(dot(offset, Self.right), (depth - vertical) / length(Self.offset))
            * (viewport.y / (2 * halfHeight))
    }

    func ground(at point: Ground) -> Ground? {
        guard viewport.x > 0, viewport.y > 0 else { return nil }
        let screen = (point - viewport * 0.5) * (2 * halfHeight / viewport.y)
        // Intersect parallel camera rays with y = 0, accounting for the elevated focus.
        let center = Ground(focus.x, focus.z) - Ground(Self.offset.x, Self.offset.z) * (focus.y / Self.offset.y)
        let depth = screen.y * length(Self.offset) / Self.offset.y
        return center + Self.right * screen.x + Self.down * depth
    }
}

struct GameState {
    private let paths = MeadowPaths()
    private var anchor: Ground?
    private var drag: Ground?
    private var route = ArraySlice<Ground>()
    private(set) var position = MeadowMap.spawn
    private(set) var yaw: Float = 0
    private(set) var speed: Float = 0
    private(set) var moving = false
    private(set) var stride: Float = 0
    private(set) var time: Float = 0
    private(set) var marker: Ground?
    private(set) var markerAge: Float = 0
    var camera = MeadowCamera()

    private(set) var story: LanternStory
    private(set) var dialogue = false
    private(set) var wateringAge: Float?
    private(set) var bloomAge: Float?
    private(set) var placing = false
    private(set) var preview: Ground?
    private(set) var invalidSpot = false
    private var arrival: StoryTarget?

    init(story: LanternStory = LanternStory()) { self.story = story }

    mutating func dismiss(accept: Bool) {
        guard dialogue else { return }
        dialogue = false
        if accept {
            if story.stage == .meet { story.stage = .seed }
            else {
                story.stage = .lantern
                placement(true)
            }
        }
    }

    mutating func placement(_ enabled: Bool) {
        guard story.stage == .lantern else { return }
        cancel()
        placing = enabled
        invalidSpot = false
    }

    private mutating func interact(_ target: StoryTarget) {
        guard story.targets.contains(target) else { return }
        cancel()
        turn(target.point - position, amount: 1)
        switch target {
        case .moth: dialogue = true
        case .seed: story.stage = .plant
        case .plot(let plot):
            story.plot = plot
            story.stage = .water
        case .flower: wateringAge = 0
        case .lantern: placement(true)
        }
    }

    private mutating func tap(_ point: Ground, ground: Ground) {
        var hit: StoryTarget?
        var nearest: Float = 32
        for target in story.targets {
            let d = distance(point, camera.screen(target.point, height: target.height / 2))
            if case .lantern = target {
                if d < 25 { placement(true); return }
            } else if d < nearest {
                nearest = d
                hit = target
            }
        }
        guard let hit else { walk(to: ground); return }
        if distance(position, hit.point) <= 1.1 { interact(hit); return }
        let offset: Ground = hit == .moth ? [-0.03, 0.68] : [0.22, 0.83]
        walk(to: hit.point + offset, then: hit)
    }

    mutating func begin(_ point: Ground) {
        guard !dialogue, wateringAge == nil else { return }
        anchor = point
        if placing { track(point) }
    }

    mutating func track(_ point: Ground) {
        guard let origin = anchor else { return }
        if placing {
            preview = camera.ground(at: point)
            invalidSpot = !(preview.map(LanternStory.canPlace) ?? false)
            return
        }
        let delta = point - origin
        let radius = length(delta)
        guard drag != nil || radius > 9 else { return }
        arrival = nil
        route = []
        marker = nil
        let displacement = radius > 62 ? delta * (62 / radius) : delta
        drag = displacement
        if radius > 62 { anchor = point - displacement }
    }

    mutating func end(_ point: Ground) {
        guard anchor != nil else { return }
        track(point)
        anchor = nil
        if placing {
            defer { preview = nil }
            guard let preview, !invalidSpot else { return }
            story.lantern = preview
            placing = false
            marker = preview
            markerAge = 0
        } else if drag != nil {
            cancel()
        } else if let destination = camera.ground(at: point) {
            tap(point, ground: destination)
        }
    }

    mutating func cancel() {
        anchor = nil
        preview = nil
        drag = nil
        arrival = nil
        route = []
        marker = nil
        speed = 0
        moving = false
    }

    mutating func walk(to destination: Ground, then target: StoryTarget? = nil) {
        let path = paths.route(from: position, to: destination)
        guard !path.isEmpty else { return }
        arrival = target
        route = path[...]
        marker = destination
        markerAge = 0
    }

    private mutating func turn(_ direction: Ground, amount: Float) {
        let angle = atan2(direction.x, direction.y) - yaw
        yaw += atan2(sin(angle), cos(angle)) * min(1, amount)
    }

    mutating func step(_ elapsed: Float, reduced: Bool = false) {
        let dt = min(0.05, max(0, elapsed))
        time = (time + dt).truncatingRemainder(dividingBy: 4)
        if marker != nil {
            markerAge += dt
            if markerAge * 1.18 >= 0.9 { marker = nil }
        }
        if let age = bloomAge { bloomAge = age < 0.59 ? age + dt : nil }
        if let age = wateringAge {
            wateringAge = age + dt
            if age + dt >= (reduced ? 0.38 : 0.86) {
                wateringAge = nil
                story.stage = .reward
                bloomAge = 0
            }
        }
        let previous = position
        if let drag, length(drag) > 8 {
            let desired = (length(drag) - 8) / 54 * 5.4
            speed += (desired - speed) * (1 - exp(-16 * dt))
            let direction = normalize(MeadowCamera.right * drag.x + MeadowCamera.down * drag.y)
            MeadowMap.slide(&position, by: direction * speed * dt)
            turn(direction, amount: dt * 16)
        } else if let next = route.first {
            speed = 3.75
            let direction = next - position
            let distance = length(direction)
            if distance > 0.001 { turn(direction, amount: dt * 15) }
            if distance <= speed * dt {
                position = next
                route.removeFirst()
            } else {
                position += direction * (speed * dt / distance)
            }
        } else {
            speed = 0
        }
        moving = position != previous
        if moving { stride = (stride + dt * (6 + speed * 2.6)).truncatingRemainder(dividingBy: 2 * .pi) }
        if route.isEmpty, let arrival { interact(arrival) }
        if story.stage == .seed && distance_squared(position, StoryTarget.seed.point) < 0.85 {
            story.stage = .plant
            arrival = nil
        }
        camera.follow(position, delta: dt)
    }
}
