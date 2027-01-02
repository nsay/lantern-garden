import simd

typealias Ground = SIMD2<Float> // x, z

enum MeadowMap {
    static let spawn = Ground(-0.95, 2.85)
    static let pond = Ground(-3.9, -0.7)
    static let water = Ground(2.55, 1.82)
    private static let bank = water + [0.28, 0.27]
    static let beds: [Ground] = [[-1.45, -2.68], [1.85, -1.1]]
    static let lamps: [SIMD3<Float>] = [[-2.18, 0.88, 2.68], [3.08, 0.92, -2.70]]
    static let bench = Ground(4.65, 1.5)
    static let border: [Ground] = [
        [-9.05, -7.5], [-11, -7.6], [-13.55, -6.65], [-15, -6], [-17, -4],
        [-19, -2], [-20, 1], [-18, 3], [-15, 4.8], [-13, 3.5], [-11, 6], [-9, 4], [-16.9, 0.7],
        [-6, -8], [-3, -9], [1, -8], [5, -8], [7, -5], [6, 7], [-3, 8], [-7, 7],
    ]
    static let trees: [(center: Ground, radius: Float)] = [
        ([-6, -3.35], 0.60), ([-4.7, -4.65], 0.72), ([-2.35, -4.8], 0.66),
        ([-0.1, -5.2], 0.60), ([2.3, -4.95], 0.62), ([4.85, -3.7], 0.76),
        ([6.6, -2.2], 0.58), ([-6.2, 2.15], 0.64), ([6.55, 2], 0.58),
    ]
    // areaAt's meadow width, temporarily bounded north and south at the border groves.
    static let west: Float = -7.5, east: Float = 7, north: Float = -8, south: Float = 8
    private static let obstacles: [(Ground, Float)] = trees + [(bench, 1)]
        + lamps.map { (Ground($0.x, $0.z), 0.36) }
        + border.filter { $0.x >= west - 0.62 && $0.y >= north - 0.62 }.map { ($0, 0.62) }

    static func allows(_ p: Ground) -> Bool {
        (west...east).contains(p.x) && (north...south).contains(p.y)
            && length_squared((p - pond) / bank) >= 1
            && !obstacles.contains { distance_squared(p, $0.0) < $0.1 * $0.1 }
    }

    // Both endpoints are legal. Test the closest point on the entire segment
    // so a shortcut cannot clip a curved bank between samples.
    static func clear(_ a: Ground, _ b: Ground) -> Bool {
        func misses(_ origin: Ground, _ delta: Ground, _ radius: Float) -> Bool {
            let d = length_squared(delta)
            let t = d > 0 ? min(1, max(0, -dot(origin, delta) / d)) : 0
            return length_squared(origin + delta * t) >= radius * radius
        }
        return misses((a - pond) / bank, (b - a) / bank, 1)
            && obstacles.allSatisfy { misses(a - $0.0, b - a, $0.1) }
    }

    static func slide(_ position: inout Ground, by delta: Ground) {
        let steps = Int(ceil(length(delta) / 0.08))
        guard steps > 0 else { return }
        let step = delta / Float(steps)
        for _ in 0..<steps {
            let next = position + step
            if allows(next) { position = next }
            else if allows([next.x, position.y]) { position.x = next.x }
            else if allows([position.x, next.y]) { position.y = next.y }
        }
    }
}

struct MeadowPaths {
    private var nodes = [Ground]()
    private var links = [[Int]]()

    init() {
        let spacing: Float = 0.4
        var grid = [SIMD2<Int>: Int]()
        let columns = Int(ceil(MeadowMap.west / spacing))...Int(floor(MeadowMap.east / spacing))
        let rows = Int(ceil(MeadowMap.north / spacing))...Int(floor(MeadowMap.south / spacing))
        for z in rows {
            for x in columns {
                let p = Ground(Float(x), Float(z)) * spacing
                guard MeadowMap.allows(p) else { continue }
                grid[[x, z]] = nodes.count
                nodes.append(p)
                links.append([])
            }
        }
        let directions: [SIMD2<Int>] = [
            [-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1],
        ]
        for (cell, i) in grid {
            for direction in directions {
                if let j = grid[cell &+ direction], MeadowMap.clear(nodes[i], nodes[j]) {
                    links[i].append(j)
                }
            }
        }
    }

    private func closest(_ p: Ground) -> Int? {
        var best: Int?
        var limit = Float.infinity
        for i in nodes.indices {
            let d = distance_squared(p, nodes[i])
            if d < limit && MeadowMap.clear(p, nodes[i]) {
                best = i
                limit = d
            }
        }
        return best
    }

    func route(from: Ground, to: Ground) -> [Ground] {
        guard MeadowMap.allows(from), MeadowMap.allows(to) else { return [] }
        if MeadowMap.clear(from, to) { return [to] }
        guard let start = closest(from), let end = closest(to) else { return [] }
        var parent = Array(repeating: -1, count: nodes.count)
        parent[start] = start
        var queue = [start]
        var head = 0
        while head < queue.count && parent[end] == -1 {
            for j in links[queue[head]] where parent[j] == -1 {
                parent[j] = queue[head]
                queue.append(j)
            }
            head += 1
        }
        guard parent[end] != -1 else { return [] }
        var path = [to, nodes[end]]
        var i = end
        while i != start {
            i = parent[i]
            path.append(nodes[i])
        }
        var result = [Ground]()
        var anchor = from
        while let point = path.popLast() {
            if let next = path.last, MeadowMap.clear(anchor, next) { continue }
            result.append(point)
            anchor = point
        }
        return result
    }
}
