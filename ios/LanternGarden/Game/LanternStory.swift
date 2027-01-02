import Foundation
import simd

enum Plot: String, Codable, CaseIterable {
    case pond, path
    var point: Ground { MeadowMap.beds[self == .pond ? 0 : 1] }
}

enum StoryTarget: Equatable {
    case moth, seed, plot(Plot), flower(Plot), lantern(Ground)

    var point: Ground {
        switch self {
        case .moth: [-2.70, 1.57]
        case .seed: [-0.59, -0.64]
        case .plot(let plot), .flower(let plot): plot.point
        case .lantern(let point): point
        }
    }

    var height: Float {
        switch self {
        case .moth: 1.55
        case .seed: 0.82
        case .plot: 0.45
        case .flower: 1.59
        case .lantern: 0.8
        }
    }
}

struct LanternStory: Codable, Equatable {
    enum Stage: String, Codable { case meet, seed, plant, water, reward, lantern }
    var stage = Stage.meet
    var plot: Plot?
    var lantern: Ground?

    var bloom: Ground? { stage == .reward || stage == .lantern ? plot?.point : nil }

    var valid: Bool {
        switch stage {
        case .meet, .seed, .plant: plot == nil && lantern == nil
        case .water, .reward: plot != nil && lantern == nil
        case .lantern: plot != nil && (lantern.map(Self.canPlace) ?? true)
        }
    }

    static func canPlace(_ point: Ground) -> Bool {
        // Meadow bounds already enforce the wider browser limits. Reserve Pip's spot.
        MeadowMap.allows(point) && distance(point, StoryTarget.moth.point) >= 0.65
            && distance(point, [2.65, 1.56]) >= 0.7
            && MeadowMap.beds.allSatisfy { distance(point, $0) >= 1.03 }
    }

    var highlight: StoryTarget? {
        switch stage {
        case .meet, .reward: .moth
        case .seed: .seed
        case .water: plot.map(StoryTarget.flower)
        case .plant, .lantern: nil
        }
    }

    var targets: [StoryTarget] {
        if let highlight { return [highlight] }
        if stage == .plant { return Plot.allCases.map(StoryTarget.plot) }
        if let lantern { return [.lantern(lantern)] }
        return []
    }
}

// Only a missing file starts a writable new garden. Never replace unknown data.
struct StoryStore {
    private struct Save: Codable {
        let version: Int
        let story: LanternStory
    }
    enum Failure: Error { case protectedFile, invalidStory }

    let url: URL
    let initial: LanternStory
    let protectedFile: Bool

    init(url: URL = URL.applicationSupportDirectory.appending(path: "lantern-story.json")) {
        self.url = url
        do {
            let data = try Data(contentsOf: url)
            let save = try JSONDecoder().decode(Save.self, from: data)
            guard save.version == 1, save.story.valid else { throw Failure.invalidStory }
            initial = save.story
            protectedFile = false
        } catch CocoaError.fileReadNoSuchFile {
            initial = LanternStory()
            protectedFile = false
        } catch {
            initial = LanternStory()
            protectedFile = true
        }
    }

    func write(_ story: LanternStory) throws {
        guard !protectedFile else { throw Failure.protectedFile }
        guard story.valid else { throw Failure.invalidStory }
        try FileManager.default.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
        try JSONEncoder().encode(Save(version: 1, story: story)).write(to: url, options: .atomic)
    }
}
