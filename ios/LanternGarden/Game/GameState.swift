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

    mutating func begin(_ point: Ground) { anchor = point }

    mutating func track(_ point: Ground) {
        guard let origin = anchor else { return }
        let delta = point - origin
        let radius = length(delta)
        guard drag != nil || radius > 9 else { return }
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
        if drag != nil {
            cancel()
        } else if let destination = camera.ground(at: point) {
            walk(to: destination)
        }
    }

    mutating func cancel() {
        anchor = nil
        drag = nil
        route = []
        marker = nil
        speed = 0
        moving = false
    }

    mutating func walk(to destination: Ground) {
        let path = paths.route(from: position, to: destination)
        guard !path.isEmpty else { return }
        route = path[...]
        marker = destination
        markerAge = 0
    }

    private mutating func turn(_ direction: Ground, amount: Float) {
        let angle = atan2(direction.x, direction.y) - yaw
        yaw += atan2(sin(angle), cos(angle)) * min(1, amount)
    }

    mutating func step(_ elapsed: Float) {
        let dt = min(0.05, max(0, elapsed))
        time = (time + dt).truncatingRemainder(dividingBy: 4)
        if marker != nil {
            markerAge += dt
            if markerAge * 1.18 >= 0.9 { marker = nil }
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
        camera.follow(position, delta: dt)
    }
}
