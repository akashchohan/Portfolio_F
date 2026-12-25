// Cuts the person out of each picture with the segmentation built into macOS.
// Used by frames.mjs, so that the name can stand behind the head.

import Vision
import CoreImage
import AppKit
let a = CommandLine.arguments
let ctx = CIContext()
for f in a[2...] {
  let ci = CIImage(contentsOf: URL(fileURLWithPath: f))!
  let r = VNGeneratePersonSegmentationRequest(); r.qualityLevel = .accurate; r.outputPixelFormat = kCVPixelFormatType_OneComponent8
  try! VNImageRequestHandler(ciImage: ci).perform([r])
  let m = CIImage(cvPixelBuffer: r.results!.first!.pixelBuffer)
  let s = m.transformed(by: CGAffineTransform(scaleX: 640/m.extent.width, y: 360/m.extent.height))
  let out = URL(fileURLWithPath: a[1]).appendingPathComponent((f as NSString).lastPathComponent)
  try! ctx.writePNGRepresentation(of: s, to: out, format: .L8, colorSpace: CGColorSpace(name: CGColorSpace.linearGray)!)
}
