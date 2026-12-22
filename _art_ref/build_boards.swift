import AppKit
import CoreGraphics
import Foundation

let baseDir = URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
let refDir = baseDir.appendingPathComponent("_art_ref")
let rawDir = refDir.appendingPathComponent("raw")

struct CellSpec { let label: String; let filename: String }

func makeBoard(cells: [CellSpec], outputFilename: String) {
    let width = 1920, height = 1080, cellW = 960, cellH = 540
    let ctx = CGContext(
        data: nil, width: width, height: height, bitsPerComponent: 8,
        bytesPerRow: width * 4, space: CGColorSpaceCreateDeviceRGB(),
        bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue
    )!
    ctx.setFillColor(CGColor(red: 0.12, green: 0.15, blue: 0.24, alpha: 1.0))
    ctx.fill(CGRect(x: 0, y: 0, width: width, height: height))

    let origins = [(0, cellH), (cellW, cellH), (0, 0), (cellW, 0)]
    for (idx, cell) in cells.prefix(4).enumerated() {
        let (ox, oy) = origins[idx]
        let cellRect = CGRect(x: ox, y: oy, width: cellW, height: cellH)
        let imgURL = rawDir.appendingPathComponent(cell.filename)

        if let nsImg = NSImage(contentsOf: imgURL),
           let cgImg = nsImg.cgImage(forProposedRect: nil, context: nil, hints: nil) {
            let iw = CGFloat(cgImg.width), ih = CGFloat(cgImg.height)
            let targetRatio = CGFloat(cellW) / CGFloat(cellH), imgRatio = iw / ih
            var cropRect = CGRect(x: 0, y: 0, width: iw, height: ih)
            if imgRatio > targetRatio {
                let newW = ih * targetRatio
                cropRect = CGRect(x: (iw - newW) / 2, y: 0, width: newW, height: ih)
            } else if imgRatio < targetRatio {
                let newH = iw / targetRatio
                cropRect = CGRect(x: 0, y: (ih - newH) / 2, width: iw, height: newH)
            }
            if let cropped = cgImg.cropping(to: cropRect) {
                ctx.interpolationQuality = .high
                ctx.draw(cropped, in: cellRect)
            }
        } else {
            ctx.setFillColor(CGColor(red: 0.18, green: 0.21, blue: 0.30, alpha: 1.0))
            ctx.fill(cellRect)
        }

        let badgeRect = CGRect(x: CGFloat(ox) + 18, y: CGFloat(oy + cellH) - 64, width: 76, height: 46)
        ctx.addPath(CGPath(roundedRect: badgeRect, cornerWidth: 8, cornerHeight: 8, transform: nil))
        ctx.setFillColor(CGColor(red: 0, green: 0, blue: 0, alpha: 0.85))
        ctx.fillPath()

        let nsCtx = NSGraphicsContext(cgContext: ctx, flipped: false)
        NSGraphicsContext.saveGraphicsState()
        NSGraphicsContext.current = nsCtx
        let attrs: [NSAttributedString.Key: Any] = [
            .font: NSFont.boldSystemFont(ofSize: 28),
            .foregroundColor: NSColor.white
        ]
        let sz = cell.label.size(withAttributes: attrs)
        cell.label.draw(at: NSPoint(x: badgeRect.midX - sz.width / 2, y: badgeRect.midY - sz.height / 2 + 1), withAttributes: attrs)
        NSGraphicsContext.restoreGraphicsState()
    }

    ctx.setFillColor(CGColor(red: 0.06, green: 0.08, blue: 0.14, alpha: 1.0))
    ctx.fill(CGRect(x: cellW - 2, y: 0, width: 4, height: height))
    ctx.fill(CGRect(x: 0, y: cellH - 2, width: width, height: 4))

    let rep = NSBitmapImageRep(cgImage: ctx.makeImage()!)
    let jpg = rep.representation(using: .jpeg, properties: [.compressionFactor: 0.90])!
    try! jpg.write(to: refDir.appendingPathComponent(outputFilename))
    print(String(format: "Generated %@ (1920x1080, %.1f KB)", outputFilename, Double(jpg.count) / 1024.0))
}

makeBoard(cells: [
    .init(label: "A1", filename: "A1_far_view.png"),
    .init(label: "A2", filename: "A2_ground_grass.png"),
    .init(label: "A3", filename: "A3_shadow_light.png"),
    .init(label: "A4", filename: "A4_depth_fog.png")
], outputFilename: "01_scene_board.jpg")

makeBoard(cells: [
    .init(label: "B1", filename: "B1_hero_scale.png"),
    .init(label: "B2", filename: "B2_drop_shadow.png"),
    .init(label: "B3", filename: "B3_star_vfx.png"),
    .init(label: "B4", filename: "B4_hud_ui.png")
], outputFilename: "02_detail_ui_board.jpg")
