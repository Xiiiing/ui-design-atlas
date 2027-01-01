import SwiftUI

struct Notifications: View {
    @State private var enabled = true
    @State private var haptics = false

    var body: some View {
        NavigationStack {
            Form {
                Toggle(isOn: $enabled) { Label("允许通知", systemImage: "bell.fill") }
                Toggle(isOn: $haptics) { Label("触感反馈", systemImage: "waveform") }
                    .disabled(!enabled)
            }
            .navigationTitle("通知")
        }
    }
}

#Preview { Notifications() }
