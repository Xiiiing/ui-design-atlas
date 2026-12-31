# 从 React 组件库里挑选可以拖动的玻璃控件

在图鉴的组件库搜 `React 玻璃控件`，或打开[十二个交互示例](https://www.royee.xyz/ui-design-atlas/#library?lang=zh-CN&collection=react-glass)。前三项使用相同的日、周、年标签和步数数据。按住「周」不松手，慢慢滑向「年」，再松手。用左方向键回到「周」。

## 先看分段控件

| 想比较的手感 | 上游实现 | 实测表现 |
| --- | --- | --- |
| 放大明显的气泡 | [Liquent 的拖动和透镜逻辑](https://github.com/sshayanz/liquent/blob/8c5cb39d69db033fdb4ce10beea6fb865295abea/src/internal/segments.tsx) | 使用 lg 尺寸。选中块约 36 → 56 px，文字经过边缘时可见形变。 |
| 透明镜片 | [OnlyMoein 的 SegmentedControl](https://github.com/onlymoein/liquidglass/blob/c1c46ba0e4e0995100f9bbdf855277158ba992a6/src/segmented-control.tsx) | 选中块约 28 → 44 px，按下后白底淡去，可以透过镜片看到轨道。 |
| 幅度较小的吸附 | [bitoflab 的 GlassSegmented](https://github.com/bitoflab/liquid-glass/blob/882b2e861d129edddc7ff10aeac7ceb608b4f82a/packages/react/src/components/GlassSegmented.tsx) | 选中块约 32 → 36 px，按下另一项时先切换，拖动松手后选最近项。 |
| 与 SwiftUI 对照 | [原有的 glassy-liquid 示例](ios27.md) | 可拖过文字、快速甩动、按 Esc 取消。打开源码页切换 React 和 SwiftUI。 |

表中前三项是 Chromium、400 × 300 视口、浅色主题下测得的高度。按住中间项，向右移动约 0.45 个选项宽度，停约 250 毫秒测量。数值反映本页配置及测量时刻，尺寸可配置。Chromium、WebKit、Firefox 均试过拖动与方向键回切。不同引擎的折射、模糊和弹性有差别。这些数据来自网页模拟，未在 iPhone 上测量。

## 已收录的四个来源

| 获取方式 | 直接使用的控件 | 如何查看实现 |
| --- | --- | --- |
| [@onlymoein/liquidglass](https://www.npmjs.com/package/@onlymoein/liquidglass) 0.18.2 | 分段选择 | [React 入口](../../examples/ui-market/src/demos/react-glass/onlymoein.tsx)与[上游样式](https://github.com/onlymoein/liquidglass/blob/c1c46ba0e4e0995100f9bbdf855277158ba992a6/src/styles/segmented-control.css) |
| [Liquent](https://www.npmjs.com/package/liquent) 0.5.6 | 分段选择、天气分页圆点、购票步进器 | [组件站](https://liquent.cc.cd/)与[控件目录](https://github.com/sshayanz/liquent/tree/8c5cb39d69db033fdb4ce10beea6fb865295abea/src)。保留 [Glisse 署名](../../examples/ui-market/licenses/liquent-NOTICE)。 |
| [@bitoflab/liquid-glass-react](https://www.npmjs.com/package/@bitoflab/liquid-glass-react) 0.5.0 | 分段选择、双端价格滑块、两根纵向滑杆、曝光刻度尺、时长滚轮 | [React 控件](https://github.com/bitoflab/liquid-glass/tree/882b2e861d129edddc7ff10aeac7ceb608b4f82a/packages/react/src/components)和[核心渲染包](https://github.com/bitoflab/liquid-glass/tree/882b2e861d129edddc7ff10aeac7ceb608b4f82a/packages/core/src)。两个包采用同一份 MIT 许可。 |
| FreeDesignMD 的 [Tab Bar](https://freedesignmd.com/components/glass-tab-bar)、[Toggle](https://freedesignmd.com/components/glass-toggle)、[Slider](https://freedesignmd.com/components/glass-slider) | 旅行标签栏、声音与触感开关、亮度滑块 | [四份原始 TSX](../../examples/ui-market/src/vendor/freedesignmd)包括公用玻璃渲染工具。单项复用时保留同目录的 `liquid-glass.tsx`。 |

打开单项的「源码」查看调用方式和安装命令。npm 示例通过版本锁使用原包，单项 ZIP 携带图鉴的可编辑示例、样式、依赖说明和许可。FreeDesignMD 的 ZIP 还包含实际控件源码。上游提交与本地原件校验值见[来源锁](../../examples/ui-market/sources.lock.json)，作者及许可见[署名](../../examples/ui-market/ATTRIBUTION.md#react-glass-controls)。

需要单独安装时，按所选控件运行对应的一行。

```sh
npm install --save-exact @onlymoein/liquidglass@0.18.2
npm install --save-exact liquent@0.5.6
npm install --save-exact @bitoflab/liquid-glass-react@0.5.0
```

OnlyMoein 和 bitoflab 都有全局样式名 `.lg-segmented`。图鉴在各自的 iframe 内加载控件。在业务页共用时先隔离样式，或只选一套分段实现。需要保留图鉴示例的背景与尺寸时，将入口放在带有 `class="demo-surface"` 和对应 `data-resource="react-glass-liquent"` 等属性的容器中。双语示例读取 `lang=en`，主题沿用 `next-themes`。

## 更多开源库、注册表与组件站

下列候选供选型。前两项分段控件核过注册表和 MIT 源码，使用不同的 Radix 基础组件。另一个[常用交互合集](ios-interactions.md)已收录 glasscn 的活动圆环与仪表盘。社区站点上的单项各有出处，复用前需核对所选条目的许可及依赖。

| 入口 | 适合查看的内容 | 本次处理 |
| --- | --- | --- |
| [glasscn](https://glasscn.app/docs/segmented-control) · [注册表 JSON](https://glasscn.app/r/segmented-control.json) | [Radix ToggleGroup、拖动和瞬时动作](https://github.com/TimMikeladze/glasscn/blob/1e9fd4320a944e75819dbf2b6837f667affb6353/src/components/glass/segmented-control.tsx) | 适合已有 shadcn 项目。对比组已覆盖三种可拖动的单选行为。 |
| [Glassy UI](https://glassyui.com/components/glass-segmented-control) · [注册表 JSON](https://glassyui.com/r/glass-segmented-control.json) | [Radix RadioGroup 和可拖动的选择指示器](https://github.com/alexburlis/glassyui/blob/0bfd5deb0527bf5e7c5977a2ca15c2d4c2c162bd/registry/glassyui/glass-segmented-control.tsx) | 需要配套基础文件及主题样式，适合整套引入。 |
| [Glisse](https://github.com/0kzh/glisse) | iOS 26 风格的网页控件，Liquent 保留了它的版权声明。 | 用于追溯衍生项目。 |
| [Website Glass](https://websiteglass.com/docs) | 通过 shadcn 注册表分发的 React 玻璃控件。 | 查自定义主题、依赖和安装方式。 |
| [Motion UI](https://blacknest.dev/motion/c/liquid-glass/glass-switch) · [Liquid Glass](https://github.com/bilalgursen/liquid-glass) | 开关按压、切换和拖动效果。 | 可比对控件源码，注意不同站点的实现可能重叠。 |
| [21st.dev](https://21st.dev/community/components/s/liquid-glass) | 社区作者的 React 与 Tailwind 玻璃作品。 | 可按作者追到原始实现，未统一授权批量收录。 |
| [React Bits · Glass Surface](https://reactbits.dev/components/glass-surface) | 玻璃材质与承载内容的容器。 | 适合研究边缘效果，分段选择仍需交互逻辑。 |
| [Expo GlassEffect](https://docs.expo.dev/versions/latest/sdk/glass-effect/) · [Callstack Liquid Glass](https://github.com/callstack/liquid-glass) | 在 React Native 项目中调用 iOS 玻璃效果。 | 需要原生运行环境，本次网页示例未运行这些包。 |
| [上一轮四个浏览器实测项目](ios27.md#分段控件的开源实现) | glassy-liquid、Liquid Glass for the Web、GlassKit 和 liquid-toggle。 | 追溯第一版控件的选择与适配。 |

这里的 React 示例使用社区公开实现，Apple 的系统控件可通过[原生 API 示例](ios27.md)学习。各项目对 iOS 26 或 27 的标注仅说明设计参考。
