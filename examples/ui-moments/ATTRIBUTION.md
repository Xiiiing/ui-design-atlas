# 来源与适配 / Sources and adaptations

- [观默的 UI Moments](https://github.com/guanmo-ai/ui-moments/tree/a82d4693aa965034e676f0abf3bd4fcbdac8243c) 提供集成示例、目录、媒体和构建基础，采用 [MIT 许可](https://github.com/guanmo-ai/ui-moments/blob/a82d4693aa965034e676f0abf3bd4fcbdac8243c/LICENSE)。本项目保留适用的原始许可及[上游署名](https://github.com/guanmo-ai/ui-moments/blob/a82d4693aa965034e676f0abf3bd4fcbdac8243c/CREDITS.md)。
- Microsoft 的 [Fluent UI](https://github.com/microsoft/fluentui) 使用 `@fluentui/react-components@9.75.2` 和 `@fluentui/react-motion@9.16.5`。示例由 UI Moments 编写，保留发行包及上游许可。
- Meta 的 [Astryx 0.7.17](https://github.com/meta/astryx/tree/0b48882df9c0bf8e49c8f7306737b6972c8dcd15) 提供 Core、Neutral 主题与 CLI 模板。[图表、Lab 和 Vega](https://github.com/meta/astryx/tree/72f2d7caa92427a619a2ee2472d8606f0208ef06) 沿用上游锁定的实验版本。保留 Astryx 和 [StyleX](https://github.com/facebook/stylex) 的 MIT 许可。
- Atlas 将模板展开为可编辑的 TSX，拆出三个自定义控件，适配嵌入、深浅主题、窄屏、减少动态效果、离线媒体与下载入口。实验版构建会映射包导入、使用本地数据、处理图表文字和刷选坐标。适配代码采用 MIT 许可。

The examples, media and build adapters derive from Guanmo’s UI Moments. The Fluent UI components belong to Microsoft, and Astryx and StyleX to Meta. Atlas supplies local packaging, preview framing, materialized CLI templates, theme and motion integration and privacy adjustments for dictation. Preserve all accompanying notices when reusing the files.

The full project contains `CREDITS.md`, the original licenses, three dependency lockfiles and a `sources.lock.json` checksum list for unchanged source files. Builds generate notices for the actual dependencies. Download archives include the applicable notices in `THIRD_PARTY_NOTICES.md`.
