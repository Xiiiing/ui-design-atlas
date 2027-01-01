import SwiftUI

struct GlassTint: View {
    // Only the example capsule changes. The system material remains user-controlled.
    @State private var tint = 42.0

    var body: some View {
        VStack(spacing: 28) {
            Label("着色 \(Int(tint))%", systemImage: "circle.lefthalf.filled")
                .padding()
                .glassEffect(.regular.tint(.blue.opacity(tint / 100)), in: .capsule)
            Slider(value: $tint, in: 0...100, step: 1) {
                Text("玻璃着色")
            } minimumValueLabel: {
                Text("通透")
            } maximumValueLabel: {
                Text("着色")
            }
            .accessibilityValue("\(Int(tint))%")
        }
        .padding()
    }
}

#Preview { GlassTint() }
