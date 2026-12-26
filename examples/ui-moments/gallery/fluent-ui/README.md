# Fluent UI React 交互示例

UI Moments 为 Microsoft Fluent UI React 编写了 51 个互动示例，其中 36 个精选，15 个归入「其他」。示例覆盖表单、导航、反馈与数据展示。组件版本固定为 `@fluentui/react-components@9.75.2`，构建依赖由锁文件固定。

按[项目 README](../../README.md#本地运行) 构建站点后，在图鉴首页用浏览器查找英文示例名。在本目录运行 `npm run dev` 可迭代组件。开发入口可使用 `?sample=drawer` 选择示例。

其中两个示例保留上游的 `@fluentui/react-components/unstable` 接口，供研究旧版行为。Microsoft 已弃用 [Alert](https://github.com/microsoft/fluentui/blob/4846275a92419b2dd0440a432df755dcdcd427c3/packages/react-components/deprecated/react-alert/README.md) 和 [Virtualizer](https://github.com/microsoft/fluentui/blob/4846275a92419b2dd0440a432df755dcdcd427c3/packages/react-components/deprecated/react-virtualizer/README.md)。新项目可用 Toast 或 MessageBar 展示消息，并评估 [Fluent UI Contrib 的虚拟列表](https://github.com/microsoft/fluentui-contrib/tree/main/packages/react-virtualizer)。

## 示例清单

- **控件** Drawer、Teaching Popover、Toast、Accordion、Tri-state Checkbox、Searchable Combobox、Multi-select Dropdown、View Menu、Confirmation Dialog、Preview Switch、Zoom Slider、Spin Button、Project Tabs、Star Rating、File Tree、Swatch Carousel、Progress Bar
- **表单** Form Field、Text Input、Textarea、Info Label、Radio Group、Search Box、Native Select、Color Picker、Swatch Picker、Tag Picker
- **导航与数据** Avatar Group、Breadcrumb、Split Button、Link、Selectable List、Navigation Rail、Overflow Menu、Sortable Data Grid、Formatting Toolbar、Virtualized List
- **反馈** Action Button、Compound Button、Toggle Button、Selectable Card、Info Button、Message Bar、Alert、Interactive Popover、Skeleton Loading State、Spinner Loading State、Dismissible Tags、Interaction Tag、Tooltip、Inline Drawer

[Microsoft 源码](https://github.com/microsoft/fluentui) · [组件包许可](vendor/LICENSE) · [上游许可](vendor/UPSTREAM-LICENSE)
