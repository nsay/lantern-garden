import SwiftUI

// Draw the original index.html symbols in their own view boxes.
struct MothPortrait: View {
    var body: some View {
        Image(uiImage: Self.face).resizable().accessibilityHidden(true)
    }

    static let seed = UIGraphicsImageRenderer(size: CGSize(width: 20, height: 20)).image { image in
        let c = image.cgContext
        c.scaleBy(x: 20 / 64, y: 20 / 64)
        c.setLineWidth(3)
        c.move(to: CGPoint(x: 33, y: 36))
        c.addQuadCurve(to: CGPoint(x: 58, y: 5), control: CGPoint(x: 28, y: 4))
        c.addQuadCurve(to: CGPoint(x: 33, y: 36), control: CGPoint(x: 58, y: 32))
        c.addQuadCurve(to: CGPoint(x: 5, y: 12), control: CGPoint(x: 7, y: 35))
        c.addQuadCurve(to: CGPoint(x: 33, y: 36), control: CGPoint(x: 32, y: 9))
        c.setFillColor(UIColor(rgb: 0x9dd979).cgColor)
        c.setStrokeColor(UIColor(rgb: 0x356943).cgColor)
        c.drawPath(using: .fillStroke)
        c.addEllipse(in: CGRect(x: 13, y: 31, width: 38, height: 28))
        c.setStrokeColor(UIColor(rgb: 0x9a532f).cgColor)
        c.setFillColor(UIColor(rgb: 0xffd375).cgColor)
        c.drawPath(using: .fillStroke)
        c.setFillColor(UIColor(rgb: 0xfff9bb).cgColor)
        c.fillEllipse(in: CGRect(x: 19, y: 37, width: 12, height: 6))
    }.withRenderingMode(.alwaysOriginal).withBaselineOffset(fromBottom: 4)

    private static let face = UIGraphicsImageRenderer(size: CGSize(width: 80, height: 80)).image { image in
        let c = image.cgContext
        func paint(_ color: Int, stroke: Bool = true) {
            c.setFillColor(UIColor(rgb: color).cgColor)
            c.drawPath(using: stroke ? .fillStroke : .fill)
        }
        func oval(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat, _ color: Int, stroke: Bool = false) {
            c.addEllipse(in: CGRect(x: x - w, y: y - h, width: w * 2, height: h * 2))
            paint(color, stroke: stroke)
        }
        oval(40, 40, 40, 40, 0xfff0cb)
        c.setLineJoin(.round)
        c.setLineWidth(3)
        c.setStrokeColor(UIColor(rgb: 0x58384c).cgColor)
        c.move(to: .init(x: 40, y: 44))
        c.addCurve(to: .init(x: 13, y: 47), control1: .init(x: 3, y: -7), control2: .init(x: -6, y: 34))
        c.addCurve(to: .init(x: 40, y: 55), control1: .init(x: 0, y: 64), control2: .init(x: 24, y: 74))
        c.addCurve(to: .init(x: 67, y: 47), control1: .init(x: 56, y: 74), control2: .init(x: 80, y: 64))
        c.addCurve(to: .init(x: 40, y: 44), control1: .init(x: 86, y: 34), control2: .init(x: 77, y: -7))
        paint(0xce9eda)
        c.move(to: .init(x: 30, y: 46))
        c.addCurve(to: .init(x: 50, y: 46), control1: .init(x: 21, y: 81), control2: .init(x: 59, y: 81))
        paint(0xb87798)
        for side: CGFloat in [-1, 1] {
            c.move(to: .init(x: 40 + side * 30, y: 44))
            c.addQuadCurve(to: .init(x: 40 + side * 10, y: 52), control: .init(x: 40 + side * 20, y: 45))
            paint(0xf7bcce)
            c.move(to: .init(x: 40 + side * 5, y: 27))
            c.addLine(to: .init(x: 40 + side * 12, y: 11))
            c.strokePath()
            oval(40 + side * 12, 11, 4, 4, 0xffbc81, stroke: true)
            oval(40 + side * 27, 33, 4, 4, 0xffdcaa)
        }
        oval(40, 38, 21, 19, 0xffe2c6, stroke: true)
        for side: CGFloat in [-1, 1] {
            oval(40 + side * 12, 44, 4, 2.6, 0xee979b)
            oval(40 + side * 7, 38, 2.6, 3.6, 0x482b40)
        }
    }
}
