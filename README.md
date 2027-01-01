<p align="center">
  <a href="https://www.royee.xyz/ui-design-atlas/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="logo-reverse.svg">
      <img src="logo.svg" alt="UI Design Atlas 折角标识" width="176" height="176">
    </picture>
  </a>
</p>

<h1 align="center">UI Design Atlas</h1>

<p align="center">找到喜欢的界面，体验交互，再读懂它的设计与代码。</p>

<p align="center">
  <strong>在线图鉴：</strong><a href="https://www.royee.xyz/ui-design-atlas/">www.royee.xyz/ui-design-atlas/</a>
</p>

<p align="center">
  <a href="https://www.royee.xyz/ui-design-atlas/">打开图鉴</a> · <a href="https://www.royee.xyz/ui-design-atlas/#library?lang=zh-CN">组件库</a> · <a href="https://www.royee.xyz/ui-design-atlas/#explore?lang=zh-CN">探索资源</a> · <a href="https://www.royee.xyz/ui-design-atlas/#cases?lang=zh-CN">完整案例</a>
</p>

---

## 关于这本图鉴

这是我整理界面设计与前端实践的个人空间。从一个按钮的反馈、一段动效，到页面区块和完整后台，把值得观察的设计放在一起，方便体验、比较和回看。

每份资源尽量同时呈现实际效果、设计解读、提示词和对应代码，让喜欢的界面有迹可循。设计指导库另外整理可复用的提示词、Skills、设计规范与检查清单，并可组合成自己的项目要求。

## 让 AI 读取图鉴

资源详情中的提示词可选精确复刻、项目集成、视觉风格、框架转换、设计优化或自由创作。展开项目约束可填写技术栈、场景、配色、尺寸和动效强度。输入仅用于当前资源的提示词，不写入地址。

将 [AI 入口](https://www.royee.xyz/ui-design-atlas/llms.txt) 和你的任务一起交给可访问网页的助手。先按用途阅读分类，再打开候选条目的接入说明与实际源码。也可直接读取 [机器目录](https://www.royee.xyz/ui-design-atlas/ai/catalog.json)。目录和文档内的相对链接以所在文件为基准。它们随静态构建生成，无需运行网页脚本。

在组件库、界面设计或收藏页点击「分享给 AI」，也可从组件试用栏或详情页点「AI」。未筛选的组件库默认分享整个图鉴。筛选结果包含所有匹配项，收藏范围只包含已公开的界面资源。选集链接用公开资源标识记录范围，接收方的收藏保持不变。分享前可展开清单核对条目、许可并下载单项源码包。

单项和整库链接可直接读取。选集页通过地址参数查询目录，长列表用四字符短标识，链接接近长度上限时会将短标识成对编码。如果助手无法访问网站或保留参数，改用「复制上下文」或导出的 Markdown。详情页导出当前资源时会带上填写的项目约束，发送前请检查内容。弹窗底部可下载图鉴自身的设计规范、明暗主题变量和 CSS。第三方示例可能使用各自的主题。

可以把以下任务和链接一起发给助手。

> 阅读图鉴，先检查我的项目。为 Vue 3 的批量导出选择一个等待动效，耗时未知。优先使用现成的 Vue 文件，沿用项目主题，支持减少动态效果。说明选型和许可，接入后检查完成、取消和失败时的状态。

## 浏览资源

首页五屏与导航都支持跟随系统、浅色和深色模式。右上角的显示模式按钮依次切换这三种设置。

首页搜索支持名称、作者和风格。输入完整且唯一的组件名（如「碎纸删除」）后按回车可直达详情，输入「开关」等关键词可浏览匹配的组件。用方向键选择匹配的组件、界面或提示词，按回车打开。也可以点击三行作品墙中的任意一件，直接试用。桌面悬停显示作者、收藏和源码入口，手机可横滑。下方可以浏览手机界面、宽屏案例、精选组件、五种风格和四个提示词模板。

[iOS 27 液态玻璃](https://www.royee.xyz/ui-design-atlas/#library?lang=zh-CN&library=ios27) 收录突出标签栏、通知开关、着色滑块、分段标签、玻璃按钮、搜索栏、排序面板和确认提醒。网页分段标签采用 glassy-liquid，其他七项采用 Dcode Labs 的 React 控件，两者均为 MIT 许可。打开「源码 → SwiftUI」可复制或下载对应的原生调用示例，在 Xcode 27 中预览。[逐项学习与复现范围](docs/content/ios27.md)。

[React · 玻璃控件](https://www.royee.xyz/ui-design-atlas/#library?lang=zh-CN&collection=react-glass) 收录四个 MIT 项目的十二个交互示例。在「分段选择」上按住「周」并左右拖动，比较 OnlyMoein、Liquent 和 bitoflab 的镜片大小与吸附手感。另有 FreeDesignMD 标签栏、开关和滑块等示例。详见[源码、安装方式与更多组件站](docs/content/react-glass.md)。

[iOS 风格 · 跟手玻璃](https://www.royee.xyz/ui-design-atlas/#library?lang=zh-CN&collection=ios-drag) 收录 11 个可拖动示例。打开[大气泡玻璃底部导航栏](https://www.royee.xyz/ui-design-atlas/#library?lang=zh-CN&demo=react-glass-drag-tabbar&collection=ios-drag)，按住「群山」，拖到「夜空」再松手。也可以在地图上移动放大镜，或调节间距让两个玻璃气泡融合。搜索 `跟手玻璃` 即可试用。详见[手势、源码与兼容性](docs/content/ios-drag.md)。

[iOS 风格 · 常用交互](https://www.royee.xyz/ui-design-atlas/#library?lang=zh-CN&collection=ios-interactions) 收录五套开源实现的 18 个示例。试试轻扫和长滑邮件、长按备忘录、折叠相册标签栏，或在涂鸦板上画两笔再撤销。可搜索 `iOS 交互`，详见[试用动作与源码入口](docs/content/ios-interactions.md)。

[DawnUI 精选](https://www.royee.xyz/ui-design-atlas/#library?lang=zh-CN&library=dawnui) 收录清晨方白晓的 12 个独立 HTML 示例，包含液态导航、撕票核销、折扇色卡、碎纸删除和流体玻璃卡片。搜索 `DawnUI` 或按组件库来源筛选，点击试用后可打开大画布、查看源码和下载独立 ZIP。原作保留自身语言和配色。**仅限非商业使用，商用须另获作者授权**，详见 [DawnUI 许可](examples/ui-market/licenses/dawnui-LICENSE)。

「Galaxy 精选」收录 27 位作者的 28 个 [Uiverse Galaxy](https://github.com/uiverse-io/galaxy) 作品。每个下载包都附有原稿、作者署名和 MIT 许可，解压后可直接打开其中的 index.html。组件库可按类型筛选，按收藏、最近试用或试用次数排序。试用时可直接复制提示词或将组件带入组合页。参见 [Atlas 界面设计规范](DESIGN.md) 和 [组件类型索引与加载实测](docs/ui/component-index/README.md)。

| 入口 | 收录范围 | 浏览方式 |
| --- | --- | --- |
| 组件库 | 可独立复用的控件和局部模块 | 在左侧按类型查找，窄屏可横滑切换类型。昼夜开关、霓虹按钮、花瓣开关、翻转硬币和波形进度可直接操作，点「展开」显示更多工具。其他组件点「试用」启动。点「源码」或代码图标直接读代码。点「显示更多」继续浏览。 |
| 界面设计 | 完整的单页布局及多页体验 | 在展台横向浏览大图，点中界面可聚焦、换屏或直达演示。搜索和筛选会更新展台。 |
| 提示词 | 可独立复制的文字任务模板 | 生成界面、优化界面、风格复用。 |

组件类型和用途可以组合筛选。例如先选「开关」，再打开「筛选」选「输入操作」，最后搜索「墨滴」。收起筛选后可以在列表上方单独移除用途或场景。地址中的 `kind=switches` 保存类型，清除单个条件可保留其余条件。直接搜索「开关」或 `switch` 也能定位同类控件。

组件按主要用途归类。纸飞机发送是输入操作，潮汐进度是状态反馈，流光边框是视觉效果。动效能力、来源、技术与风格可在「筛选」中组合查询。复制当前地址可分享筛选条件和选中的演示。

在「组件库」标题旁打开「风格对照」，可切换卡片、按钮、表单与输入、导航、数据概览、表格和反馈。每组从公开目录选取三至四件作品，支持筛选、试用和查看源码。进入详情后，上一个和下一个沿用当前对照顺序。

Morrow、Bloom、Orbit 和 Forma 四套模板及派生资源已移除。旧的详情地址会显示资源不存在。读取本地收藏和导入历史备份时会跳过这些条目，保留其他有效收藏。

在「组件库」或「界面设计」中选择「网页」「桌面端」或「移动端 / iOS」。组件会按使用场景筛选，并提供该场景的案例入口。在「界面设计」中，可以直接打开完整案例中的某一屏，再查看相关组件。实际代码栈通过「筛选 → 实现技术」选择，当前支持 React 和 HTML / CSS / JavaScript。链接中的 `platform=web`、`platform=desktop` 或 `platform=mobile` 保存所选场景。

[移动端案例 Pure AI Native](https://www.royee.xyz/ui-design-atlas/#designs?lang=zh-CN&platform=mobile) 来自 ScreenBench 的 MIT 开源示例，包含工作空间、Agent 对话、变更审核和订阅四屏。左右滑动、鼠标拖动或用箭头切换手机预览，点击任一屏即可体验。预览保留原示例的中文和浅色外观，使用 HTML / CSS / JavaScript 模拟 iPhone 布局。源码 ZIP 含全部屏幕、共用 `tokens.css` 与许可，可离线打开。对话、审核和订阅是本地演示。

「更多资料」收纳设计指导、使用指南、资源导航、来源与许可。组件自己的复用提示词在资源详情中。原有资源链接、收藏和搜索入口继续有效。

组件卡片支持同时试用多个演示。关闭按需启动的演示即可恢复预览图，直接操作的组件在收起工具时保留状态。界面展台的案例与屏幕可通过地址分享，返回时恢复当前画面。

## 专注预览

从组件演示的「打开大画布」或界面资源封面进入专注预览，可在当前结果中切换上一个或下一个资源。返回列表会恢复原来的搜索、筛选和位置。用「详情」和「代码」查看说明、提示词或源码，打开说明会保留当前预览尺寸和状态。

预览可切换桌面、平板或手机模拟尺寸。全屏的「控制」可展开设备、主题与参数，点击「退出全屏」或按 Escape 返回。浏览器不支持全屏 API 时使用页内全屏。

喜欢的资源可以收藏或分享，收藏支持导入与导出。图鉴提供中英文和明暗模式；支持主题切换的演示会跟随站点外观，固定配色的示例保留自己的风格。

## 收录与整理

这里汇集开源界面、源码可见的作品与本站组合示例，保留资源的作者、原始链接和来源说明。

| 来源                                                     | 图鉴中的内容                     |
| -------------------------------------------------------- | -------------------------------- |
| [Magic UI](https://github.com/magicuidesign/magicui)     | 动效与交互组件。                 |
| [Ant Design](https://github.com/ant-design/ant-design)   | 表格、表单、搜索与弹窗示例。     |
| [shadcn/ui](https://github.com/shadcn-ui/ui)             | 登录、注册、侧栏与仪表盘区块。   |
| [Shadcn Admin](https://github.com/satnaing/shadcn-admin) | 多页后台与共享组件。             |
| [UI Moments](https://github.com/guanmo-ai/ui-moments) · 观默 | [36 个原创控件](https://www.royee.xyz/ui-design-atlas/#explore?lang=zh-CN&collection=ui-moments-controls)、[18 个加载动效](https://www.royee.xyz/ui-design-atlas/#explore?lang=zh-CN&collection=ui-moments-loaders)及下列 271 个集成示例。 |
| [Fluent UI](https://github.com/microsoft/fluentui) · Microsoft | 数据表格、工具栏、对话框、通知及 [51 个 UI Moments 示例](https://www.royee.xyz/ui-design-atlas/#explore?lang=zh-CN&collection=ui-moments-fluent)。 |
| [Astryx](https://github.com/meta/astryx) · Meta | [165 个稳定版示例](https://www.royee.xyz/ui-design-atlas/#explore?lang=zh-CN&collection=ui-moments-astryx)及 [55 个实验版示例](https://www.royee.xyz/ui-design-atlas/#explore?lang=zh-CN&collection=ui-moments-experimental)，含 26 个图表。 |

在组件库筛选 [UI Moments](https://www.royee.xyz/ui-design-atlas/#library?lang=zh-CN&library=ui-moments) 可浏览全部 325 项，包括原站「其他」分组。可以[只看含动效的示例](https://www.royee.xyz/ui-design-atlas/#library?lang=zh-CN&library=ui-moments&motion=yes)，也可按[图标与头像](https://www.royee.xyz/ui-design-atlas/#library?lang=zh-CN&library=ui-moments&kind=icons)、[开关](https://www.royee.xyz/ui-design-atlas/#library?lang=zh-CN&library=ui-moments&kind=switches)等类型筛选。集成示例保留英文界面，图鉴提供中英文分类、设计解读、组件提示词和风格提示词。部分示例用于对照外观，菜单操作、表单提交等演示不连接业务服务。

[20 款 React 组件](https://www.royee.xyz/ui-design-atlas/#explore?lang=zh-CN&collection=react-essentials)按 [Isk真白的清单](https://x.com/iskunzhenbai/status/2136039430058332257)整理。可在组件库按库名查找、试用，复制组件或风格提示词。也可以[筛出含动效的条目](https://www.royee.xyz/ui-design-atlas/#explore?lang=zh-CN&collection=react-essentials&motion=yes)。

| 用途 | 使用的项目 |
| --- | --- |
| 通知与浮层 | [Sonner](https://github.com/emilkowalski/sonner)、[React Hot Toast](https://github.com/timolins/react-hot-toast)、[Floating UI](https://github.com/floating-ui/floating-ui)、[Vaul](https://github.com/emilkowalski/vaul) |
| 检索与表单 | [cmdk](https://github.com/dip/cmdk)、[input-otp](https://github.com/guilhermerodz/input-otp)、[React DayPicker](https://github.com/gpbl/react-day-picker)、[React Dropzone](https://github.com/react-dropzone/react-dropzone)、[React Hook Form](https://github.com/react-hook-form/react-hook-form)、[React Select](https://github.com/JedWatson/react-select) |
| 导航与布局 | [Radix Primitives](https://github.com/radix-ui/primitives)、[Headless UI](https://github.com/tailwindlabs/headlessui)、[React Resizable Panels](https://github.com/bvaughn/react-resizable-panels) |
| 轮播与拖拽 | [Embla Carousel](https://github.com/davidjerleke/embla-carousel)、[Swiper](https://github.com/nolimits4web/swiper)、[dnd kit](https://github.com/clauderic/dnd-kit) |
| 数字、表格与内容 | [NumberFlow](https://github.com/barvian/number-flow)、[TanStack Table](https://github.com/TanStack/table)、[Recharts](https://github.com/recharts/recharts)、[React Markdown](https://github.com/remarkjs/react-markdown) |

设计解读是本站的观察，提示词是本站的整理；它们与原作者的说明分别标注。演示中的表单和数据操作用于体验交互，不代表真实业务服务。

## 设计指导与提示词组合

打开 [设计指导](https://www.royee.xyz/ui-design-atlas/#guidance?lang=zh-CN)，按用途查找提示词、Skills、设计规范和检查清单；[资源导航](https://www.royee.xyz/ui-design-atlas/#tools?lang=zh-CN) 提供组件库、Skills 集合和学习资料入口。它们可以与界面一起收藏，并通过关联内容互相查阅。

本轮从 BoardUI、Bencho、Libraries.dev、Watermelon UI 和 beUI 免费仓库收录六个可交互组件：思考指示器、滑动确认、上下文用量表、粒子光球、变形频率选择器和展开式标签导航。可直接体验、阅读设计解读与提示词，并查看和下载源码。六家站点的设计评估、Pro 内容边界与选型理由见[收录记录](docs/content/ui-intake.md)。

[@0xclayo 的 UI 仓库清单](docs/content/clayo-ui-references.md)收录了 15 个项目。打开[组件库精选](https://www.royee.xyz/ui-design-atlas/#explore?lang=zh-CN&collection=clayo-ui-references)体验命令面板、通知、底部抽屉、图标、指标和主题，或在[资源导航](https://www.royee.xyz/ui-design-atlas/#tools?lang=zh-CN&q=0xclayo)查找上游仓库。

另有四个 [Effect Atlas 动效精选](docs/content/effect-atlas.md)：像素擦除按钮、十字线揭图、共享元素转场和滚动小地图。每个均提供可离线打开的静态演示和原作者许可。

[提示词组合器](https://www.royee.xyz/ui-design-atlas/#compose?lang=zh-CN) 将需求、规范、界面参考、任务和交付检查组合成可编辑文本，支持复制、Markdown 导出与本地草稿。普通对话提供整理后的任务要点，编程助手模式另外提供完整 Skill 文件。收录和内容核对不等于生成效果已验证。使用、兼容及维护方法见 [设计指导说明](docs/guidance/README.md)。

组合器按项目需求、方法与参考、交付要求分组，桌面双栏对照输入和输出，移动端纵向阅读。全站编辑式设计规范、前后截图和验收记录见 [改版说明](docs/ui/editorial-atlas/README.md)。

## 本地开发

使用 Node.js 24.12 或更新版本，执行 `npm ci`、`npm run setup:examples`，然后运行 `npm run dev`，打开 [本地图鉴](http://127.0.0.1:4173/ui-design-atlas/)。主站、UI Market 和 Shadcn Admin 支持自动更新。[UI Moments 集成项目](examples/ui-moments/README.md) 使用三个独立的锁文件，开发服务启动时一并构建。

首次完整验证前执行 `npx playwright install --with-deps chromium firefox webkit`，然后运行 `npm run verify`。具体命令、热更新边界及架构见 [开发说明](docs/architecture.md)。

## 来源与许可

开源资源保留各自的版权与许可，具体版本和原始出处可在资源详情中查看。更多说明见 [组件与区块来源](examples/ui-market/ATTRIBUTION.md)、[UI Moments 集成来源](examples/ui-moments/ATTRIBUTION.md)、[后台案例来源](examples/shadcn-admin/ATTRIBUTION.md)和 [图鉴界面参考](vendor/21st-market/ATTRIBUTION.md)。

图标使用 Lucide，遵循 ISC 许可；本地字体的许可说明随对应资源保留。

---

<p align="center">
  <a href="https://xiiiing.github.io/">个人主页</a> · <a href="https://xiiiing.github.io/wiki/">学习笔记</a> · <a href="https://www.royee.xyz/ui-design-atlas/">UI 图鉴</a>
</p>

### 目录与下载维护

介绍与提示词需按实际演示核对，当前资源只描述自身范围，风格提示词只迁移视觉规则。字段完整不代表语义正确；更新字段、尺寸、动画参数或交互时，同步核对中英文、占位操作及本地存储边界。参见[97 项文案核对记录](docs/content/resource-copy-audit.md)。

`content/resources.json` 是图鉴资源元数据的唯一来源，`sources.json`、`libraries.json` 和 `taxonomy.json` 定义来源、组件库及分面词汇。修改资源时保留 `id` 和 `type`（收藏使用 `type:id`）；用途、风格、技术及交互使用对应枚举数组。演示自身的数据仍由各示例维护。不要再手工生成或同步目录 JS、示例名称索引。

构建与开发服务共用目录校验和交付规则：主站只加载摘要，完整提示词和规则由 `details/` 按资源加载；示例名称索引、源码清单及 ZIP 从当前目录生成。无效枚举、重复标识、缺失引用会报错。派生文件只进入 `dist` 或开发临时目录。

静态项目可以下载 ZIP 并按包内说明预览。React 资源包用于集成，完整项目包按包内 README 安装和运行。所有包沿用原来源、署名和许可。交付文件仅来自指定项目文件和源码/静态资源目录；环境文件、日志、缓存、编辑器备份及越界符号链接不允许进入交付。

用途取自资源的 `categories`，视觉风格取自 `styleIds`，标签词汇统一定义在 `content/taxonomy.json`。链接分别通过 `category` 和 `visual` 保存这两组条件，多个值用逗号分隔，例如 `#components?category=forms&visual=editorial,technology`。卡片风格对照用 `#components?category=cards&compare=cards`。旧链接中的 `style` 仍按具体设计体系筛选，`source` 按来源性质筛选，`audience` 按使用场景筛选。来源项目用 `project`。搜索按相关性排序，默认「全部」按四类资源交错排序，其余没有关键词的普通列表按类型分组。

新增或删除交付源文件时同步更新 `content/delivery-files.json` 的项目文件白名单；普通内容修改不需要更新清单。清单缺失文件或越界路径会报错，未列出的本地源码文件也不会被打包。案例的 `pages` 只保留页面 ID 引用，名称与描述从对应页面条目解析，避免第二份元数据。

验收浏览器安装使用 `npx playwright install --with-deps chromium firefox webkit`。`npm run verify` 执行严格检查、单元测试、一次生产构建、Chromium 全量流程、Firefox/WebKit 核心流程和隔离开发热更新测试；`npm test` 先构建，只有明确复用已知构建时才使用 `npm run test:built`。验收服务器由 Playwright 启动，不复用已有服务器。浏览器报告及截图保存在 `playwright-report/`，尺寸与请求证据随测试报告附加；CI 保存为 `atlas-acceptance` 产物。

直接打开[组件库](https://www.royee.xyz/ui-design-atlas/#library?lang=zh-CN)时，浏览器接收页面内的目录摘要，同时下载主脚本和当前主题的前两张封面。任一封面到达后，如果列表仍在加载且屏幕能容纳首个交互演示，浏览器可以提前下载对应的预览页。列表和演示都不必等封面。搜索资料和首页展廊样式按需加载，增强菜单和选择器下载期间可直接使用原生控件。

构建按 Vite 静态依赖图计算脚本体积。主脚本 gzip 上限为 40,000 字节。主脚本与目录摘要合计未压缩时上限为 200,000 字节，gzip 上限为 65,000 字节，加上增强控件的 gzip 总上限为 170,000 字节。各入口的预加载清单和体积明细见 `dist/script-budget.json`。详见[启动流程](docs/architecture.md#页面启动与预览)和[早期加载对照记录](docs/ui/startup-performance.md)。

组件卡片使用构建时生成的无损 WebP。首两张封面优先加载，其余封面按可见范围请求。宽屏同时需要多张大图时，浏览器可以向同一站点的 CDN 请求一个合并文件。每收到一张完整图片就显示，传输中断时只补取剩余图片。原始 PNG 保留在原地址。体积清单见 `dist/cover-budget.json`，缓存策略、失败回退和实测方法见[组件封面分发](docs/ui/cover-delivery.md)。

### 详情预览适配

详情查看器默认完整留在当前窗口内。全部资源在自动模式中使用预览容器的实际宽高、100% 比例重新排版，组件保持正常字号；手动设备模拟按可用宽度等比适应。桌面关闭“适应画布”可按当前设备的原尺寸滚动查看。长演示内容、源码和说明在各自区域内滚动，外层页面无需下滑。高度不超过 480px 时收起站点导航，可用查看器左上角返回按钮回到资源列表。[适配规则与截图](docs/ui/viewport-fit/README.md)。

组件详情在宽屏合并标题与内容操作行，动效参数位于预览工具栏，说明栏减少重复标签与留白。详情说明覆盖在画布右侧，独立滚动；开关详情不改变演示尺寸或位置。窄屏说明覆盖预览，关闭后恢复操作。查看完整画布时可关闭说明或进入全屏。[稳定性对比与验证](docs/ui/stable-details/README.md)。[空间与清晰度对比](docs/ui/component-clarity/README.md)。

原生页面缩放与经典滚动条也纳入验证：自动预览用容器百分比保持小数尺寸，设备模拟按实际宽度适应，避免 110% 等倍率下反复触发滚动条。[缩放稳定性与验证](docs/ui/native-zoom/README.md)。

## 多版本源码

打开[多版本源码合集](https://www.royee.xyz/ui-design-atlas/#library?lang=zh-CN&collection=standalone)，在代码页选择演示源码、React TSX、Vue 3 单文件组件或原生 HTML。18 款 UI Moments 加载动效、Bencho 滑动确认、Galaxy 昼夜开关和 Magic UI 流光边框提供三个精简版本。原生文件可直接打开。React 使用自动 JSX 运行时，Vue 使用 SFC 编译器。直接复制或下载当前文件即可，保留文件中的署名与 MIT 许可。资源 ZIP 的 `standalone/` 目录也包含这些文件。

精简实现由 Atlas 适配，参数和演示差异在切换版本后显示。技术筛选仍按原演示的实现分类，其他资源保留已有源码。AI 目录的 `demoStack` 表示演示技术，`stack` 表示可用技术，`standalone` 列出资源包中的独立文件，`sources` 提供可直接读取的源码地址。也可从[多版本索引](https://www.royee.xyz/ui-design-atlas/ai/standalone.md)直接选择文件。
