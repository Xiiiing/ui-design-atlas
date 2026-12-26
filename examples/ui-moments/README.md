# UI Moments React 示例

本项目把 [UI Moments](https://guanmo-ai.github.io/ui-moments/) 的 271 个 React 集成示例整理为可独立运行的本地目录。示例界面保留上游英文，Atlas 提供中英文分类、解读和提示词。

| 分组 | 数量 | 版本 | 源码 |
| --- | ---: | --- | --- |
| Fluent UI React | 51 | 9.75.2 | [分组 JSX](gallery/fluent-ui/README.md) |
| Astryx | 165 | 0.7.17 | [162 个展示模板](gallery/astryx/templates/)和[三个交互示例](gallery/astryx/src/controls.jsx) |
| Astryx 图表和实验组件 | 26 + 29 | 0.7.17-canary.g72f2d7c | [Storybook 源文件](gallery/astryx/experimental/vendor/astryx/apps/storybook/stories/) |

## 本地运行

使用 Node.js 24.12 或更高版本。在解压后的完整项目目录运行以下命令。第一次安装需要访问 npm。

```sh
npm run setup
npm run dev
```

打开 [本地目录](http://127.0.0.1:4180/)，在浏览器中查找英文示例名或使用资源包里的直达地址。`npm run dev` 先构建，再启动本地静态服务。修改代码后重新构建，或停止服务后再次运行该命令。仅构建用 `npm run build`，仅启动已经构建的项目用 `npm run preview`。端口可用 `PORT` 环境变量指定。

- [Preview Switch](http://127.0.0.1:4180/gallery/fluent-ui/dist/index.html?embed=ui&sample=switch&theme=light) 支持鼠标和空格键切换。
- [Date Range Input](http://127.0.0.1:4180/gallery/astryx/dist/index.html?embed=ui&sample=date-range&theme=dark) 可在日历中选择起止日期。
- [2D Brush](http://127.0.0.1:4180/gallery/astryx/experimental/dist/index.html?embed=ui&sample=chart-brush-scatter&theme=light) 支持拖动框选。WebGL 示例需要浏览器提供相应能力。

## 定位和复用

完整项目 ZIP 中的 `atlas-catalog.json` 将 Atlas 资源 ID 映射到源文件、导出和预览 URL。仓库内对应的目录入口是 [src/catalog.mjs](src/catalog.mjs)。单项资源包中的 `ATLAS-REUSE.md` 标出入口和定位方式。单项包供摘取代码，三个演示环境及其构建脚本随完整项目提供。

预览数据和操作结果用于本地演示。示例链接不会带用户离开预览。语音输入需要主动点击麦克风和浏览器授权，可直接键入。识别服务由浏览器提供，可能联网。演示代码不记录转写或提交文本。

[Fluent UI](gallery/fluent-ui/README.md) 和 [Astryx](gallery/astryx/README.md) 分别提供组件清单、版本和构建细节。`npm run sync -- --check` 会离线核对模板的 SHA-256。仅上游维护者需要重新生成模板。如已另行安装 `@astryxdesign/cli@0.7.17`，可使用 `npm run sync -- --from /path/to/node_modules/@astryxdesign/cli` 更新模板和摘要，这会覆盖模板编辑。详见[来源与适配说明](ATTRIBUTION.md)。

## Run the examples

With Node.js 24.12 or newer, extract the full project and run `npm run setup` followed by `npm run dev`. Open the [local index](http://127.0.0.1:4180/) and find the English demo title. The resource-only archive contains a source excerpt and reuse notes. The full archive includes all three locked builds and an ID-to-source index. Dictation is optional and uses the browser’s recognition service, which may require network access.
