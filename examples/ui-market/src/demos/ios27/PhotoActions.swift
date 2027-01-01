import SwiftUI

struct PhotoActions: View {
    @State private var liked = false
    @State private var saved = false

    var body: some View {
        GlassEffectContainer(spacing: 8) {
            HStack(spacing: 12) {
                Button("喜欢", systemImage: liked ? "heart.fill" : "heart") {
                    liked.toggle()
                }
                .labelStyle(.iconOnly)
                .buttonStyle(.glass)
                .accessibilityValue(liked ? "已喜欢" : "未喜欢")
                Button(saved ? "已添加" : "添加到相册", systemImage: saved ? "checkmark" : "plus") {
                    saved.toggle()
                }
                .buttonStyle(.glassProminent)
                .tint(saved ? Color.green : Color.blue)
            }
            .controlSize(.large)
        }
    }
}

#Preview { PhotoActions() }
