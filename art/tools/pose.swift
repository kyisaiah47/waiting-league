// swift pose.swift DIR : face and neck joints of every numbered picture, from Apple's animal pose reader. One JSON line each.
import Vision;import AppKit
for i in 0..<96{let u=URL(fileURLWithPath:CommandLine.arguments[1]+"/\(i).png");guard let im=NSImage(contentsOf:u)?.cgImage(forProposedRect:nil,context:nil,hints:nil) else{continue}
let r=VNDetectAnimalBodyPoseRequest();try? VNImageRequestHandler(cgImage:im).perform([r]);var o:[String]=[]
if let p=r.results?.first,let j=try? p.recognizedPoints(.all){for (k,v) in j where v.confidence>0.2{o.append("\"\(k.rawValue.rawValue)\":[\(Int(v.location.x*380)),\(Int((1-v.location.y)*400))]")}}
print("{\"i\":\(i)"+(o.isEmpty ? "":",")+o.joined(separator:",")+"}")}
