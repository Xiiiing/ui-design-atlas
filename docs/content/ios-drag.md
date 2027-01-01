# iOS 风格的跟手玻璃

在组件库搜索 `跟手玻璃` 或打开[十一个示例](https://www.royee.xyz/ui-design-atlas/#library?lang=zh-CN&collection=ios-drag)。点「试用」后，按住当前选项，再缓慢移过相邻项。比较手指移动时的反馈和松手后的选中值。详细页提供集成代码、原作链接与单项 ZIP。

## 从手势看实现

| 图鉴入口 | 建议操作 | 使用的上游实现 |
| --- | --- | --- |
| [大气泡玻璃底部导航栏](../../examples/ui-market/src/demos/react-glass/drag-tabbar.tsx) | 按住「群山」停一下，来回滑过「森林」，松手切换风景。键盘用左右键移动焦点，再按回车切换。 | whjbest LiquidGlassTabBar |
| [运动镜片分段选择](../../examples/ui-market/src/demos/react-glass/drag-segments.tsx) | 按住「跑步」，缓慢拖到「骑行」。镜片先移过去，松手后距离从 6.48 km 变成 18.5 km。向左拖到「步行」会显示 3.12 km。 | Moerat GlassSegmented |
| [地图玻璃放大镜](../../examples/ui-market/src/demos/react-glass/drag-lens.tsx) | 沿蓝色路线拖动圆镜，观察站点和道路在边缘弯折。方向键每次移动 10 像素，同时按住 Shift 则移动 50 像素。 | Glassy UI GlassLens |
| [玻璃取色盘](../../examples/ui-market/src/demos/react-glass/drag-color.tsx) | 沿圆周改变色相，朝圆心降低饱和度。左右键改变色相，上下键调整饱和度。 | Moerat GlassColorPicker |
| [双气泡融合](../../examples/ui-market/src/demos/react-glass/drag-merge.tsx) | 拖动下方间距滑块。两个图标用来观察玻璃边缘分离与融合，不会打开相机或手电筒。 | Moerat GlassGroup、GlassSurface、GlassSlider |
| [日出日落双选](../../examples/ui-market/src/demos/react-glass/drag-sky.tsx) | 从「日落」拖向「日出」，再拖回来。重复点击已选项时保留当前时刻。 | Daze GlassSegment |
| [天气悬浮标签栏](../../examples/ui-market/src/demos/react-glass/drag-weather.tsx) | 从「今天」拖到「后天」。标签栏整体抬起，镜片同时覆盖图标和文字。也可按 Home 或 End。 | Daze GlassTabBar |
| [勿扰模式镜片开关](../../examples/ui-market/src/demos/react-glass/drag-switch.tsx) | 按住滑块横向拖动，再用空格键切回。该控件只修改示例中的通知状态。 | Daze GlassSwitch |
| [波幅玻璃滑杆](../../examples/ui-market/src/demos/react-glass/drag-wave.tsx) | 横向移动改变波高，拖到边缘后继续移动。实际数值限制在 0% 至 100%。没有音频。 | glassy-liquid GlassSliderElement |
| [分档字号滑块](../../examples/ui-market/src/demos/react-glass/drag-size.tsx) | 来回拖过九个刻度。用方向键微调，数值每次变化 2 点。 | Moerat GlassSlider |
| [双档玻璃底部面板](../../examples/ui-market/src/demos/react-glass/drag-sheet.tsx) | 打开列车时刻，上拉横条显示完整列表。从紧凑状态下拉关闭。也可用展开、收起、关闭按钮或 Esc。 | glassy-liquid GlassSheetElement |

## 底部导航栏的玻璃气泡

在[底栏试用页](https://www.royee.xyz/ui-design-atlas/#library?lang=zh-CN&demo=react-glass-drag-tabbar&collection=ios-drag)按住任意一项，约 95 毫秒后气泡升起。直接横滑也能触发。停在两项中间时，两个图标都随距离放大。松手时切换到最近的一项。取消触摸或窗口失焦时保留原页面。开启「减少动态效果」后，气泡直接跟随手指，松手即归位。

[whjbest 的原作](https://github.com/whjbest/liquid-glass-tabbar/tree/0fc7d74a034ad4f2a04a90cb72e39ec8872ec6dc/src)是面向 iOS 26 风格的 React 实现。图鉴针对 iOS 27 风格的跟手效果调整了[气泡尺寸和响应](../../examples/ui-market/src/vendor/whjbest/liquid-glass-tab-bar.tsx)与[折射范围](../../examples/ui-market/src/vendor/whjbest/optics.ts)。默认底栏高 62 像素，选中胶囊从 54 像素升到 106 像素。复用时给上下各留至少 22 像素，左右留出气泡越过首末项的空间。使用真实 DOM 显示图标和文字，支持 SVG 背景滤镜时让栏边缘随镜片弯曲，其他环境用 CSS 高光与放大效果。可以对照[未改动的原件](../../examples/ui-market/upstream/whjbest)和[调用系统标签栏的 SwiftUI 示例](../../examples/ui-market/src/demos/ios27/TravelTabs.swift)。

## 源码与适配

- [Moerat](https://moerat.dev/liquid-glass) 使用 [@moerat/liquid-glass 0.1.0](https://www.npmjs.com/package/@moerat/liquid-glass)。[发布版本的源码](https://github.com/unzoid/liquid-glass/tree/ed7466e67d78bd644e5c9b0712fb4f32a10683a1/packages/liquid-glass/src/react)包含分段、滑块、色盘和融合表面。支持 WebGL 2 的浏览器可在工作线程内渲染折射。引擎未绘制时，图鉴为分段、滑块、色盘补充 CSS 反馈，为双气泡补充 SVG 融合。选中、拖动与数值仍由上游组件管理。
- [Daze](https://glass.dazemx.com/) 使用 [@dazecoop/liquid-glass 0.1.3](https://www.npmjs.com/package/@dazecoop/liquid-glass)。[React 绑定](https://github.com/dazecoop/liquid-glass/blob/3ff980c08e434bc37f4fed63bdee015481220d1c/src/react.jsx)调用[镜片与弹簧控制代码](https://github.com/dazecoop/liquid-glass/blob/3ff980c08e434bc37f4fed63bdee015481220d1c/src/components.js)。图鉴调低天气栏的小字折射强度，补充方向键和重复点击处理。键盘直接更新受控状态，避免刚拖完时被上游的点击抑制逻辑拦截。
- [Glassy UI 放大镜](https://glassyui.com/components/glass-lens)采用[注册表原件](../../examples/ui-market/upstream/glassyui/glass-lens.tsx)和[运行版](../../examples/ui-market/src/vendor/glassyui)。只取镜片相关样式，直接读取浏览器的减少动态效果及降低透明度偏好。启用任一偏好时关闭边缘折射并保留内容放大。镜片内会重复渲染场景，复用时避免有副作用或重复 ID 的内容。
- [glassy-liquid](https://github.com/9und30/glassy-liquid/tree/2361eb1f03979703db988180028ccc6d5fc23fe5/src/components)沿用原有分段选择器的引擎。[滑杆](../../examples/ui-market/src/vendor/glassy-liquid/components/slider.ts)和[底部面板](../../examples/ui-market/src/vendor/glassy-liquid/components/sheet.ts)在指针取消时回到操作前的值或档位。面板关闭或卸载时清理拖动监听。React 19 通过属性方法设置只读的停靠高度列表。[原件可供比较](../../examples/ui-market/upstream/glassy-liquid)。

这五个项目均采用 MIT 许可。作者与版本见[署名](../../examples/ui-market/ATTRIBUTION.md)、[来源锁](../../examples/ui-market/sources.lock.json)与 [npm 锁文件](../../examples/ui-market/package-lock.json)。图鉴提供双语场景、示例数据、布局和兼容性适配。网页的折射与惯性取决于浏览器和设备。各示例独立运行，复制时请保留对应的资源标识、主题容器和依赖。

另见[八组 SwiftUI 对照](ios27.md)、[三款分段控件与其他玻璃控件](react-glass.md)和[十八个常用交互](ios-interactions.md)。
