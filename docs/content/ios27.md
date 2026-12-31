# 用网页与 SwiftUI 对照学习 iOS 27 控件

在组件库搜索 `iOS 27` 或 `SwiftUI`。打开「源码」，React 页展示演示用法，文件列表第二项是网页控件实现。切到 SwiftUI 可直接复制或下载一个带 `#Preview` 的视图。将文件加入 Xcode 27 的 iOS 27 SwiftUI 应用目标即可查看系统渲染。示例使用本地状态，无需接入相册、健康或通知权限。

## 从交互读代码

| 试用动作 | 网页源码 | SwiftUI 对照 |
| --- | --- | --- |
| 切换至最右侧的「行程」，再按 Home 回到首项 | [TabBar](../../examples/ui-market/src/demos/ios27/tab-bar.tsx) 用同一个选中值更新地名和图标 | [TravelTabs](../../examples/ui-market/src/demos/ios27/TravelTabs.swift) 用 `Tab(role: .prominent)` 表明优先级，系统根据空间安排位置 |
| 先打开触感，再关闭和重开通知 | [Toggle](../../examples/ui-market/src/demos/ios27/switch.tsx) 分开保存两个布尔值 | [Notifications](../../examples/ui-market/src/demos/ios27/Notifications.swift) 用 `.disabled` 保留从属值 |
| 拖动到 0% 和 100%，看样片上的数字 | [Slider](../../examples/ui-market/src/demos/ios27/slider.tsx) 改变背景不透明度 | [GlassTint](../../examples/ui-market/src/demos/ios27/GlassTint.swift) 改变玻璃样片的蓝色浓度，系统外观设置保持不变 |
| 按住「周」左右滑动，松手选择，按 Esc 取消。也可点击或用方向键切换 | [glass-segmented](../../examples/ui-market/src/vendor/glassy-liquid/components/selector.ts) 处理镜片抬升、拉伸和回弹，[React 示例](../../examples/ui-market/src/demos/ios27/segments.tsx) 监听 `change` 更新图表 | [ActivityPeriods](../../examples/ui-market/src/demos/ios27/ActivityPeriods.swift) 用 `.pickerStyle(.tabs)` 表明切换内容视图 |
| 分别按喜欢和添加，留意图标与文字 | [Button](../../examples/ui-market/src/demos/ios27/buttons.tsx) 分别维护两种按下状态 | [PhotoActions](../../examples/ui-market/src/demos/ios27/PhotoActions.swift) 对照 `.glass` 和 `.glassProminent` |
| 试搜「京都」和 Kyoto，再取消 | [SearchBar](../../examples/ui-market/src/demos/ios27/search.tsx) 对中英文名做本地匹配 | [PlaceSearch](../../examples/ui-market/src/demos/ios27/PlaceSearch.swift) 由 `.searchable` 管理输入入口 |
| 选中「按名称」，重开后从标题下拉关闭 | [Sheet](../../examples/ui-market/src/demos/ios27/sheet.tsx) 保留上次选择 | [AlbumOrder](../../examples/ui-market/src/demos/ios27/AlbumOrder.swift) 用 `.presentationDetents` 交给系统管理高度和手势 |
| 对比取消、删除和撤销 | [Alert](../../examples/ui-market/src/demos/ios27/alert.tsx) 关闭后焦点回到原按钮 | [DraftAlert](../../examples/ui-market/src/demos/ios27/DraftAlert.swift) 用 `.cancel` 和 `.destructive` 区分操作 |

## 分段控件的开源实现

在组件库搜索 `glassy-liquid`，按住「周」，先慢慢向「年」移动，再快速滑回「日」。注意镜片越过文字、手指停住和松手时的变化。示例保留拖动前的步数，松手后才切换数据。开启「减少动态效果」后，选中背景直接跟随手指，不再放大或回弹。

在 288 像素宽的浅色轨道上用「日／周／年」试拖，下面是浏览器里观察到的区别。仅第一项随组件库分发。

| 项目 | 拖动时的表现 |
| --- | --- |
| [glassy-liquid](https://github.com/9und30/glassy-liquid/blob/2361eb1f03979703db988180028ccc6d5fc23fe5/src/components/selector.ts) | 按住后镜片高出轨道，随速度伸缩。文字单独放大，经过镜片边缘时仍清楚。 |
| [Liquid Glass for the Web](https://github.com/IshiakiZ/liquid-glass-web/tree/5c38cd6d74befdcdb9cad0033545bc34dc89d372) | 原生单选按钮配玻璃滑块。使用 iOS 27 预设时，镜片下的小字在本次预览里略显模糊。 |
| [GlassKit](https://github.com/JUNGHERZ/GlassKit/tree/bad6c458ac80516eb33eab69f3c2ba0aec3776b9) | 滑块会伸缩，默认浅色样式更接近不透明的白色按钮。 |
| [liquid-toggle](https://github.com/zeroqs/liquid-toggle/tree/0358abf682760d5ac6a0438f568a8690dfdc5e76) | WebGL 镜片扭曲轨道边线，默认静止状态也保留放大的镜片。 |

glassy-liquid 参考 iOS 26。可对照 [上游原件](../../examples/ui-market/upstream/glassy-liquid/selector.ts) 与 [图鉴适配](../../examples/ui-market/src/vendor/glassy-liquid/components/selector.ts)。镜片采用上游的[弹簧计算](../../examples/ui-market/src/vendor/glassy-liquid/core/spring.ts)与[光学模型](../../examples/ui-market/src/vendor/glassy-liquid/core/optics.ts)。图鉴按松手坐标结算快速滑动，处理取消、焦点、布局与减少动态效果。在此示例中，支持 SVG 背景滤镜的 Chromium 可以显示折射，其他引擎保留玻璃边缘、阴影与文字缩放。iOS 27 原生对照由 SwiftUI 绘制。

## 为什么这样复现

[Apple 在 WWDC26 的材质说明](https://developer.apple.com/videos/play/wwdc2026/102/?time=1363)强调玻璃下方内容的扩散、边缘对比和用户对着色的控制。网页用 [局部样式](../../examples/ui-market/src/demos/ios27/glass.css) 的背景模糊、内高光和阴影近似这些特征。系统控件的折射、弹性、触觉与辅助功能由 iOS 实现，浏览器效果会有差异。开关和滑块等既有控件延续到 iOS 27。可重点对照 [突出标签](https://developer.apple.com/documentation/swiftui/tabrole/prominent) 与 [PickerStyle.tabs](https://developer.apple.com/documentation/swiftui/pickerstyle/tabs) 的语义。

- [Apple 官方 Landmarks 示例](https://developer.apple.com/documentation/swiftui/landmarks-building-an-app-with-liquid-glass) 展示 iOS 27 应用如何使用系统玻璃。也可按[自定义玻璃视图指南](https://developer.apple.com/documentation/swiftui/applying-liquid-glass-to-custom-views)练习形状、着色与交互。
- 分段标签来自 [glassy-liquid](https://github.com/9und30/glassy-liquid)，其余七项取自 [Dcode Labs](https://github.com/seunghan91/ios27-design-system/tree/55fb967c00c27e416ea4fac51d510f4c6ccdf202/packages/react)，保留 [MIT 许可和改动说明](../../examples/ui-market/ATTRIBUTION.md#ios-27-design-system)。SwiftUI 示例由图鉴编写，调用公开 API，不包含 Apple 框架内部实现。
- 想看更完整的场景可读 [heyparsadev 的旅行应用](https://github.com/heyparsadev/liquid-glass-showcase/tree/4d7fe2b977ddf83f822f26b1f305a59ed3ee6bc3/Sources/Screens)。[Glass HQ](https://github.com/Glass-HQ/liquid-glass/tree/611e138bf58115d6ac7b9d7026aa0685ce7926f8/packages/liquid-glass) 展示了基于 WebGL2 的实时折射。两者均只作学习参考。
