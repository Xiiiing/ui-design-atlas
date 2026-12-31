import SwiftUI

struct ActivityPeriods: View {
    @State private var period = 1
    private let steps = [6280, 46100, 2309000]
    private let series = [
        [24, 43, 30, 62, 89, 25, 41, 54, 39, 78, 31, 18],
        [74, 52, 85, 65, 96, 52, 37],
        [56, 75, 44, 65, 77, 36, 65, 53, 82, 94, 59, 72]
    ]

    var body: some View {
        VStack(spacing: 16) {
            Picker("时间范围", selection: $period) {
                Text("日").tag(0)
                Text("周").tag(1)
                Text("年").tag(2)
            }
            // The options switch views, so VoiceOver should announce them as tabs.
            .pickerStyle(.tabs)
            HStack {
                VStack(alignment: .leading) {
                    Text("步数").foregroundStyle(.orange)
                    Text(steps[period], format: .number).font(.title.bold())
                }
                Spacer()
                HStack(alignment: .bottom, spacing: 4) {
                    ForEach(series[period].indices, id: \.self) { index in
                        Capsule().fill(.orange)
                            .frame(width: 7, height: CGFloat(series[period][index]) / 2)
                    }
                }
                .accessibilityHidden(true)
            }
        }
        .padding()
    }
}

#Preview { ActivityPeriods() }
