import SwiftUI

struct TravelTabs: View {
    var body: some View {
        TabView {
            Tab("探索", systemImage: "safari") { Text("多洛米蒂") }
            Tab("地图", systemImage: "map") { Text("布莱埃斯湖") }
            Tab("收藏", systemImage: "heart") { Text("富士山") }
            // iOS 27 decides where to place the prominent tab for the current size.
            Tab("行程", systemImage: "briefcase", role: .prominent) {
                Text("冰岛南岸")
            }
        }
    }
}

#Preview { TravelTabs() }
