# 交互拆解 · Motion Studies

在[组件库](https://www.royee.xyz/ui-design-atlas/#library?lang=zh-CN&library=motion-studies)筛选 Motion Studies，或打开[交互拆解合集](https://www.royee.xyz/ui-design-atlas/#explore?lang=zh-CN&collection=motion-studies)。也可用原帖账号检索。首批显示 12 项，点击「显示更多」查看其余三项。

## 从演示到组件

下表列出可观察到的交互。第一条和第八条使用同一段素材，按动作去重。帖子提及的工具、库和领取页只用于定位参考。示例代码由图鉴独立实现，时长和参数按示例场景选取。原帖时间只用于找到画面。

| 参考 | 图鉴组件 | 试用方法 |
| --- | --- | --- |
| [@UxDamini_](https://x.com/UxDamini_/status/2136863080235868256) | 展开式成员簿、快捷控制面板、点阵营收图、浮动排版工具栏 | 展开头像选人后收起。切换飞行模式，观察无线开关。改选月报并点选某一列。输入寄语并重置格式。 |
| [@sanzhijimo](https://x.com/sanzhijimo/status/2137004286836109424) | 双轴照片放映 | 取播放器约 5 秒处的封面与标题切换。连续换图，检查每张的收藏状态。演示无声。 |
| [@neropursue](https://x.com/neropursue/status/2136770507726872718) | 收拢式相册搜索 | 观察约 32 秒处的导航变形。按 / 输入「索道」，按回车选中，重新打开再按 Escape 返回。 |
| [@Tanghulu188](https://x.com/Tanghulu188/status/2137089245647114537) | 展开式影像控制器 | 点击方形封面，拖动波形，再收起。封面比例保持不变，动画停止。 |
| [@stopslopai](https://x.com/stopslopai/status/2137158565773091016) | 流光入场证 | 将确认扫光用于可撤销的本机保存。刷新后仍可移除，存储受限时可重试。 |
| [@halfxai](https://x.com/halfxai/status/2137719526162858209) | 颗粒强度旋钮、缓动曲线编辑器 | 调到 100% 后复制，继续调节。拖动或用方向键移动控制柄，查看 CSS 值并预览。 |
| [@POLMdeno](https://x.com/POLMdeno/status/2137499071677919475) | 弧面海报索引 | 拖动弧面进入另一张作品，切到平铺索引，方向键移动后按回车。 |
| [@lucass0x](https://x.com/lucass0x/status/2137330096063029525) | 色版出图进度、每周专注时长、分区容量环 | 制作样张，暂停后继续到 25 张并下载 PNG。选不同日期，切换不同容量分区。 |
| [@Dionisselamii](https://x.com/Dionisselamii/status/2137502629487956463) | 双视图商品卡 | 将商品页两种构图改成手动切换。选择含便携包的录音机，切换视图后核对套装、价格和清单状态。 |

## 离线使用

在「源码」中下载单项 ZIP，解压后按包内 `ATLAS-REUSE.md` 指向的位置打开 `index.html`。保留同级脚本、样式和对应图片的相对路径。默认显示中文，在地址后添加 `?lang=en&theme=dark` 可切换到英文深色模式。

图鉴的[实现](../../examples/ui-market/public/motion-studies/)沿用 [Atlas Compositions MIT 许可](../../examples/ui-market/licenses/atlas-compositions-LICENSE)。山景和录音机是生成的示例图。原帖链接写在各入口文件顶部，原视频、截图、受限资源及第三方 Skill 均未打包。

演示不连接业务服务。入场证和商品清单使用当前浏览器的本地存储，清除网站数据后会丢失。剪贴板不可用时可手动复制。快捷面板只改变示例状态。图表使用示例数值，批量进度以本地 Canvas 已绘制完成的张数为准。
