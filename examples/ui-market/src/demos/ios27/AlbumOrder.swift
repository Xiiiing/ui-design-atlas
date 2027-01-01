import SwiftUI

struct AlbumOrder: View {
    @State private var open = false
    @State private var order = "最新优先"

    var body: some View {
        VStack {
            Text("相册").font(.title.bold())
            Button(order, systemImage: "arrow.up.arrow.down") { open = true }
                .buttonStyle(.glass)
                .sheet(isPresented: $open) {
                    VStack(spacing: 16) {
                        Text("排序方式").font(.headline)
                        ForEach(["最新优先", "最早优先", "按名称"], id: \.self) { option in
                            Button {
                                order = option
                                open = false
                            } label: {
                                HStack {
                                    Text(option)
                                    Spacer()
                                    if option == order { Image(systemName: "checkmark") }
                                }
                                .frame(minHeight: 36)
                            }
                        }
                        Button("取消", role: .cancel) { open = false }
                    }
                    .padding()
                    .presentationDetents([.height(300), .large])
                    .presentationDragIndicator(.visible)
                }
        }
    }
}

#Preview { AlbumOrder() }
