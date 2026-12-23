// A hand and an eye for lab/ref/native/mac/look.sh: `bounds PID`, `click X Y [TIMES]`, `drag X Y TO_X TO_Y`.
import AppKit
let a = CommandLine.arguments, n = { (i: Int) in Double(a[i])! }
func send(_ t: CGEventType, _ x: Double, _ y: Double, _ count: Int64 = 1) {
    let e = CGEvent(mouseEventSource: CGEventSource(stateID: .hidSystemState), mouseType: t, mouseCursorPosition: CGPoint(x: x, y: y), mouseButton: .left)!
    e.setIntegerValueField(.mouseEventClickState, value: count)
    e.post(tap: .cghidEventTap)
    usleep(40_000)
}
switch a[1] {
case "bounds":
    let all = CGWindowListCopyWindowInfo([.optionOnScreenOnly], kCGNullWindowID) as! [[String: Any]]
    for w in all where (w[kCGWindowOwnerPID as String] as? Int) == Int(a[2]) && (w[kCGWindowLayer as String] as? Int) == 0 {
        let b = w[kCGWindowBounds as String] as! [String: Double]
        print(Int(b["X"]!), Int(b["Y"]!), Int(b["Width"]!), Int(b["Height"]!)); exit(0)
    }
    print("none"); exit(1)
case "click":
    send(.mouseMoved, n(2), n(3)); usleep(150_000)
    for i in 1...Int64(a.count > 4 ? a[4] : "1")! { send(.leftMouseDown, n(2), n(3), i); send(.leftMouseUp, n(2), n(3), i) }
case "drag":
    send(.mouseMoved, n(2), n(3)); usleep(150_000); send(.leftMouseDown, n(2), n(3)); usleep(200_000)
    for i in 1...12 { let k = Double(i) / 12; send(.leftMouseDragged, n(2) + (n(4) - n(2)) * k, n(3) + (n(5) - n(3)) * k) }
    usleep(200_000); send(.leftMouseUp, n(4), n(5))
default: exit(2)
}
