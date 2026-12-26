# 图鉴应用结构

`app.js` 负责创建控制器、持有共享状态、分发页面事件和触发顶层渲染。各控制器通过显式参数接收依赖，读取同一个 `appState`；它们在首次渲染前创建一次，不在页面切换时重建。

| 模块                      | 职责                                                                 |
| ------------------------- | -------------------------------------------------------------------- |
| `atlas/navigation.js`     | 解析路由，保存栏目浏览位置，恢复历史和主导航焦点，更新导航收缩状态。 |
| `atlas/resource-views.js` | 渲染导航、资源卡片、标签、来源、关联资源和说明页面。                 |
| `atlas/browse.js`         | 渲染列表与筛选控件，计算当前结果，更新筛选 URL 和条件标签。          |
| `atlas/viewer.js`         | 管理详情、演示画布、设备尺寸、主题同步和案例页面切换。               |
| `atlas/source-code.js`    | 加载资源或项目源码，缓存请求，并防止过时响应覆盖当前资源。           |
| `atlas/search.js`         | 渲染快捷搜索结果，处理搜索弹层内的键盘操作。                         |
| `atlas/clipboard.js`      | 复制、手动复制回退、下载与提示反馈。                                 |

`atlas/library-classification.js` 用 `componentKind` 将公开组件映射到一个具体类型，保留原始 `category` 和用途。新增或调整类型时同步维护中英文名称、图标和分类单测。组件库的 `kind` 参数参与现有筛选、计数和历史恢复。未选择的筛选维度可直接统计已匹配结果，已选择的维度需先排除自身条件再统计。

`atlas/component-workbench.js` 将直接操作限定在五个无外部副作用的原生示例。预览舞台距视口 100 像素时开始加载实际页面，保留原有主题和语言通信。展开只控制工具栏，收起后不移除预览。UI Moments 的集成层仅在 `inline` 与 `poster` 同时存在时透出展示背景，独立演示与下载包默认行为不变。自动播放的动效仍由 `atlas/component-motion.js` 管理。

DawnUI 使用固定版本的独立 HTML。每份 `registry/components/<id>.html` 原样保存到 `examples/ui-market/public/dawnui/<id>/index.html`，与 `sources.lock.json` 的 SHA-256 核对。更新时保留文件内的 Required Notice 和第三方声明，同步许可、目录、交付白名单及署名。先运行 `node scripts/build.mjs --capture-previews`，再用 `node scripts/capture-previews.mjs dawnui` 生成双主题封面。上游同步挂载到 `#slot`，有些示例使用开放的 Shadow DOM。试用和大画布检查挂载内容，不等待 Atlas 的就绪消息。下载按单件分发，通用项目源码与 ZIP 排除 DawnUI 的示例文件。

Galaxy 的原始片段位于 `examples/ui-market/public/galaxy/upstream/`。更新时先核对出处、许可和离线依赖，检查 HTML、SVG 和 CSS，更新来源锁及资源和交付清单，再运行 `node scripts/sync-galaxy.mjs` 生成静态页面。共享的 `preview.css` 和 `preview.js` 负责舞台尺寸、主题、语言和暂停。每个独立下载包只附对应的原稿、运行文件、许可和复用说明。检查脚本同时核对上游字节摘要和生成结果。

首页三行各八件作品，顺序由 `atlas/wall-items.js` 指定。静态图和悬停演示使用同一套 380 × 244 明暗画布。浅色使用 `assets/home/galaxy-light.webp`，深色使用 `assets/home/galaxy.webp`。CSS 只请求当前主题的一张图。鼠标停留后只加载一个临时 iframe，主题变化通过 `atlas:preview-config` 同步，离开或暂停时释放。触屏用原生横滑，减少动态效果时保留静态图。下方展台和作品墙独立处理可见性。

仅重拍作品墙时，先运行 `npm run build`，再运行 `node scripts/capture-previews.mjs --wall`。如果还要重拍整个 Galaxy 目录，使用 `npm run build -- --capture-previews` 和 `node scripts/capture-previews.mjs galaxy`。单件重拍不会刷新整张图。两种流程都要在重拍后重新构建再验证。

首页联查和组件库复用同一份资源搜索索引。输入法组词期间暂停更新建议，确认后复用当前结果处理回车。只有名称唯一匹配的组件直达详情。全站控件监听器按批检查新增节点和子树，保留仍连接在页面中的控件，清理已移除的实例。

精选案例由 `atlas/home-scenes.js` 渲染一次，`atlas/home-carousel.js` 管理手势、当前界面和播放状态。旧移动端横向列表的返回标识在恢复浏览位置时映射到同一手机界面。宽屏作品按真实资源类型打开完整案例、页面或区块。只有案例链接携带页面参数。风格入口由 `atlas/style-art.js` 绘制，不需要额外封面请求。

组件排序、界面选择和提示词组合表单通过 `data-shell-control` 使用 `shell/primitives.tsx` 的 `MarketSelect`。表单读取原生字段的值，触发器负责弹层和键盘操作。排序监听器绑定到外层，结果列表更新时保留已经挂载的选择器。界面展台的上一个、下一个操作用 `setFieldValue` 同步选择器。

风格对照的有序资源 ID 维护在 `atlas/filter-model.js`。筛选与详情导航共用顺序，单测核对每个 ID 所属类型和公开状态。旧版模板的收藏键只保留在 `atlas/favorite-data.js` 的备份兼容逻辑里。

组件库默认按精选顺序展示。最近试用与常用排序只计当前标签页内主动打开的试用，记录留在内存，刷新清空。手动选择排序时取快照，避免打开控件后卡片立即换位。收藏优先使用现有收藏记录，输入查询时按搜索相关度展示。

共享状态通过对象引用传递，避免在创建控制器时缓存路由、语言或当前资源的旧值。栏目记忆和滚动保存计时器归导航控制器所有；源码请求缓存和请求序号归源码控制器所有；提示反馈计时器归剪贴板控制器所有。iframe 消息校验与浏览器事件注册保留在入口，事件顺序不因文件拆分而改变。

`catalog.js` 保持静态目录、查找索引与全局计数的职责，`live-cards.js` 管理卡片 iframe 的可见性和加载预算，`shell/` 保留控件和外观实现。结果分组数量仍基于当前筛选结果，不能用全局计数替代。

## 样式维护

开发时 `market.css` 按顺序导入各层样式。生产构建用 esbuild 将这些导入合为一次请求，字体和 SVG 保留相对于站点子路径的资源地址。构建脚本根据启动预算中的静态依赖生成 `modulepreload`，跳过入口和动态导入，生产浏览器测试核对每条预加载链接及实际请求次数。`observeCovers` 在距视口 240 像素内加载组件库首三张以外的封面。首页下方展廊和精选组件的垂直预加载距离缩短至 64 像素，横向保持 240 像素，切换主题时只更新已加载图片，后续图片取当时的主题。清理重复声明时，核对选择器、外层媒体条件、属性及 `!important`；保留浏览器兼容性回退，不能根据一次页面扫描删除动态状态选择器。更改样式后验证列表、筛选展开、体验、详情和代码面板，以及不同尺寸、语言和主题。

## 构建与验证

`scripts/build.mjs` 打包入口，并将 `atlas/` 源文件随静态产物复制。`scripts/check.mjs` 自动检查该目录中的 JavaScript 文件，不必为每个新模块单独维护文件清单。

生产摘要保留首批 24 个组件的双语说明。其余组件的说明按 ID 写入 `details/descriptions.json`，需要显示说明或全文搜索时统一读取，补全同一批对象和搜索索引。直接打开资源时仍按 ID 读取详情。开发环境和 Node 从完整目录读取说明。封面和示例项目的脚本独立于主站启动脚本。

[UI Moments](content/ui-moments-intake.md) 原创控件和加载动效沿用 UI Market 静态交付。271 个集成示例通过 `codeProject` 指向 `examples/ui-moments`，共用上游来源，同时按 Fluent UI 或 Astryx 筛选。`scripts/ui-moments.mjs` 校验上游清单、入口、版本和许可，构建后从项目白名单生成资源包、完整项目和实际依赖的许可说明。

```sh
npm run verify
```

页面变化还需实际检查导航、焦点、历史恢复、主题、键盘和触屏流程；构建通过不能替代交互验证。

## 开发与可重复验证

首次运行需要 Node.js 24.12 或更新版本：

```sh
npm ci
npm run setup:examples
npx playwright install chromium
npm run dev
```

开发入口为 `http://127.0.0.1:4173/ui-design-atlas/`，可用 `PORT=4180 npm run dev` 改端口。一个进程管理主站和两个示例的 Vite 服务；示例使用自动分配的内部端口，经主站 HTTP/WebSocket 代理访问，保持 iframe 同源。端口占用时启动失败，不复用已有服务。退出时关闭所有服务和源码生成任务。

主站 CSS 热更新，命令式入口、HTML 和目录数据变化自动刷新页面，避免重复注册事件。UI Market 与 Shadcn Admin 使用 Fast Refresh，不能局部更新的边界会刷新。UI Moments 的三个独立构建在开发服务启动时生成，由主站通过同源子路径提供。修改该项目后可运行 `npm run build --prefix examples/ui-moments` 并刷新预览。

开发服务用生产构建的 `delivery` 模块按需生成源码清单、许可说明和完整项目 ZIP。开发时只在请求下载单项资源时压缩该包，源码和许可来自同一代清单。生产构建会预先生成全部 ZIP。修改后旧清单失效，同一代的生成请求会合并。只有完整生成的新清单可见，过期且不再读取的产物会回收。源码面板同步清除请求缓存，资源文件统一读取清单，避免引入 Vite 转换代码。

| 命令 | 用途 |
| --- | --- |
| `npm run dev` | 热更新开发环境，不依赖现有 `dist`。 |
| `npm run check` | 内容、出处、严格类型检查和单元测试。 |
| `npm test` | 先构建，再运行全部生产 Playwright 测试。支持 `npm test -- tests/search.spec.mjs`。 |
| `npm run test:built` | 明确复用已完成的构建，适合刚执行过构建的 CI 或本地流程。 |
| `npm run test:dev` | 在临时副本中修改源码，验证热更新、交付文件、错误恢复和服务退出。 |
| `npm run verify` | 检查 → 构建 → 全部生产测试 → 开发环境测试；CI 使用同一入口。 |
| `npm run preview` | 查看生产构建，不监听源码变化。 |

生产验收固定使用 4173 端口，禁止复用未知服务。运行验收前关闭占用该端口的开发服务，或者将开发服务设为其他端口。

`app.js` 和 `atlas/` 的 JavaScript 模块通过 `@ts-check` 与共享类型进行严格检查。DOM 查询区分必需元素和可选元素；事件处理先检查目标类型，共享状态明确表示没有选中资源的状态。类型检查不修改运行时文件格式。

## 收藏、输入和预览状态

收藏类型保存在 `#favorites?type=component` 等 URL 中，支持 `component`、`block`、`page`、`case` 和 `motion`；全部类型省略该参数。分类和关键词叠加在收藏范围内，类型计数也以收藏为范围。导入继续使用版本 1 备份格式，严格验证完整资源键，整份验证和持久化成功后才更新当前状态。

列表搜索普通输入延迟 150ms，提交和非文本筛选立即执行；中文组合输入结束后才更新。导航会提交或取消待处理任务。快捷搜索的组合输入回车和方向键不会打开结果或移动焦点。

列表按资源键保留连接中的卡片，只新增或移除变化的结果；保留卡片的链接仍同步当前筛选条件。保持相对位置的 iframe 不会重新加载。必须移动节点时优先使用浏览器的 `moveBefore`，不支持该接口的浏览器退回普通移动，因此移动的 iframe 可能重载。离开可见区域的预览仍按预算回收。
