import SwiftUI

struct DraftAlert: View {
    @State private var open = false
    @State private var deleted = false

    var body: some View {
        VStack {
            Text(deleted ? "草稿已删除" : "旅行笔记").font(.title.bold())
            Button(deleted ? "撤销" : "删除草稿") {
                if deleted { deleted = false } else { open = true }
            }
            .buttonStyle(.glass)
            .alert("删除草稿？", isPresented: $open) {
                Button("取消", role: .cancel) {}
                Button("删除", role: .destructive) { deleted = true }
            } message: {
                Text("将从旅行笔记中移除此草稿。")
            }
        }
    }
}

#Preview { DraftAlert() }
