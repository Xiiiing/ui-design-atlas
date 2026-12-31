import SwiftUI

struct PlaceSearch: View {
    @State private var query = ""
    private let cities = ["东京": "Tokyo", "京都": "Kyoto", "大阪": "Osaka"]

    private var matches: [String] {
        let text = query.trimmingCharacters(in: .whitespacesAndNewlines)
        return ["东京", "京都", "大阪"].filter {
            text.isEmpty || $0.contains(text) || cities[$0, default: ""].localizedCaseInsensitiveContains(text)
        }
    }

    var body: some View {
        NavigationStack {
            List(matches, id: \.self) { name in Label(name, systemImage: "mappin") }
                .overlay {
                    if matches.isEmpty { ContentUnavailableView.search(text: query) }
                }
                .navigationTitle("目的地")
                .searchable(text: $query, prompt: "搜索城市")
        }
    }
}

#Preview { PlaceSearch() }
