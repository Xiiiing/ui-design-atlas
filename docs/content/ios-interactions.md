# iOS 风格的常用交互

在组件库搜索 `iOS 交互` 或进入[十八个示例](https://www.royee.xyz/ui-design-atlas/#library?lang=zh-CN&collection=ios-interactions)。这些网页示例使用第三方开源实现。另有[三款分段控件与其他玻璃组件](react-glass.md)和[八组网页与 SwiftUI 对照](ios27.md)。

## 从操作看源码

| 试用入口 | 建议操作 | 使用的上游控件 |
| --- | --- | --- |
| [活动记录圆环](../../examples/ui-market/src/demos/react-glass/ios-rings.tsx) | 点按整张卡片切换日期。今天的锻炼达到 37 分钟，超过 30 分钟目标后继续绕第二圈。 | glasscn ActivityRings |
| [设备电量](../../examples/ui-market/src/demos/react-glass/ios-gauge.tsx) | 选择耳机，比较低于刻度线时的数值和弧线颜色。 | glasscn Gauge |
| [锁屏实时活动](../../examples/ui-market/src/demos/react-glass/ios-activity.tsx) | 点按咖啡订单切换接单、制作和取餐进度。 | bitoflab GlassLiveActivity |
| [控制中心](../../examples/ui-market/src/demos/react-glass/ios-quick.tsx) | 打开飞行模式，观察示例中蜂窝数据与 Wi-Fi 的不同变化。 | bitoflab GlassControlButton |
| [侧滑邮件](../../examples/ui-market/src/demos/react-glass/ios-swipe.tsx) | 左滑露出归档，滑到底直接归档，再撤销。右滑标记。键盘左右键打开操作，Esc 关闭。 | bitoflab GlassListRow |
| [滑动确认](../../examples/ui-market/src/demos/react-glass/ios-confirm.tsx) | 在半途松开，再滑到终点，比较两种结果。键盘可直接确认。 | bitoflab GlassSlideToConfirm |
| [相册标签栏](../../examples/ui-market/src/demos/react-glass/ios-dock.tsx) | 横向拖过三个相册，收起后点剩下的图标展开。 | OnlyMoein TabBar |
| [备忘录](../../examples/ui-market/src/demos/react-glass/ios-context.tsx) | 长按、右键或激活清单。置顶、收藏可分别取消。 | OnlyMoein ContextMenu |
| [变形排序菜单](../../examples/ui-market/src/demos/react-glass/ios-menu.tsx) | 按名称或大小排序，观察触发按钮与菜单边缘的过渡。 | FreeDesignMD GlassMenu |
| [排版工具栏](../../examples/ui-market/src/demos/react-glass/ios-toolbar.tsx) | 切换对齐方式后叠加粗体、斜体，用方向键跨组移动。 | FreeDesignMD GlassToolbar |
| [媒体控制条](../../examples/ui-market/src/demos/react-glass/ios-media.tsx) | 快进十秒、调整音量、拖到结尾后重新播放。只驱动本地静音时间轴。 | FreeDesignMD GlassMediaControls |
| [连接设置](../../examples/ui-market/src/demos/react-glass/ios-settings.tsx) | 先关 Wi-Fi，再切换飞行模式，检查行的可用状态和上次选择。 | Liquent List、ListItem、Switch |
| [文件夹](../../examples/ui-market/src/demos/react-glass/ios-disclosure.tsx) | 打开共享目录，原目录收起。再次点按收起全部。 | Liquent Disclosure |
| [获取进度](../../examples/ui-market/src/demos/react-glass/ios-download.tsx) | 点击进度环停止，重新获取并等到完成，打开本地内容。 | bitoflab GlassDownloadButton |
| [半星评分](../../examples/ui-market/src/demos/react-glass/ios-rating.tsx) | 手指在星星上左右滑动，用方向键微调。 | bitoflab GlassRating |
| [手写涂鸦](../../examples/ui-market/src/demos/react-glass/ios-ink.tsx) | 连画两笔再撤销，预览保留的笔画。图像只存在当前组件内。 | bitoflab GlassSignature |
| [分圈秒表](../../examples/ui-market/src/demos/react-glass/ios-stopwatch.tsx) | 启动后多次计次，停止，再复位。 | bitoflab GlassStopwatch |
| [倒计时](../../examples/ui-market/src/demos/react-glass/ios-countdown.tsx) | 开始 30 秒计时、暂停、继续或取消。自然结束后可重置。 | bitoflab GlassTimerRing |

## 复用与边界

- [glasscn 活动圆环](https://glasscn.app/docs/activity-rings)和[仪表盘](https://glasscn.app/docs/gauge)使用上游 SVG、绘图函数和动画关键帧。图鉴将组件导入指向本地辅助文件，复用已有的 `clsx` 和 `tailwind-merge`。保留 [TSX 原件](../../examples/ui-market/upstream/glasscn)和[适配版](../../examples/ui-market/src/vendor/glasscn)。
- FreeDesignMD 的[工具栏](https://freedesignmd.com/components/glass-toolbar)沿用原件。[菜单](https://freedesignmd.com/components/glass-menu)补上按钮的可访问名称，[媒体控制条](https://freedesignmd.com/components/glass-media-controls)增加中文辅助标签。可比较[原件](../../examples/ui-market/upstream/freedesignmd)与[运行版](../../examples/ui-market/src/vendor/freedesignmd)。
- 沿用 [OnlyMoein 0.18.2](https://www.npmjs.com/package/@onlymoein/liquidglass)、[Liquent 0.5.6](https://www.npmjs.com/package/liquent) 和 [bitoflab 0.5.0](https://www.npmjs.com/package/@bitoflab/liquid-glass-react)。组件独立加载，避免同名样式互相干扰。示例对已识别的横向拖动和长按释放做触摸适配。
- 详情页提供上游链接、集成源码和单项 ZIP。依赖安装方式见各包的 `ATLAS-REUSE.md`，复制示例布局时保留 `.demo-surface` 容器和资源标识。五个来源均采用 MIT 许可，见[署名](../../examples/ui-market/ATTRIBUTION.md)和[来源锁](../../examples/ui-market/sources.lock.json)。
- 时钟、订单、邮件、应用商店和连接状态都是示例数据。不会更改系统设置、发送请求、安装应用或上传笔迹。折射与触摸反馈会受浏览器和设备影响。
