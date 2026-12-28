# deerdeerGo！

[手机开跑](https://kemakiko9566-design.github.io/deerdeerGo/) · [共建计划](https://github.com/kemakiko9566-design/deerdeerGo/blob/main/CONTRIBUTING.md) · [共建者 @Roylyl](https://github.com/Roylyl)

一场从红旗市场出发的竖屏跑酷。抢菜入包、吃饭升级、切入相邻车道撞开对手。每局五分钟，里程决定名次。

手机压缩版执行 npm run mobile。用静态站点托管 dist/，或随后运行 npm run build 导出离线 HTML。

## 试跑

本地使用 Node.js 22 或更高版本和 npm。进入仓库的 source 目录执行

```sh
npm ci
npm test
npm run build
```

打开 dist/street.html 即可离线玩。拖动模型旋转，轻点头像或左右箭头选人，指定一名 AI 或随机匹配。四人加载就绪后倒数三秒，开跑才计时。左右滑动换道，上滑跳跃。键盘用方向键。点左下角吃餐馆菜，右下角施放普通技能。饭团自动吃。点右上菜单可以关闭街景动感、提前结算或进入十四人演示。暂停时换对手只影响下一局，换角色请先返回大厅。看到黄色来车方向提示，可等它离开车道或上滑跳过。

## 界面回归

先在 source 目录执行 npm run mobile，再执行 npm run test:ui。脚本默认使用已安装的 Microsoft Edge，使用 Chrome 时将环境变量 BROWSER_CHANNEL 设为 chrome。可用 node scripts/verify-ui.cjs 加上试玩网址或离线 HTML 路径复查发布结果。

## 两种玩法

- 全部 14 位角色可选。每局随机匹配三名不同的本地 AI，右上角菜单可指定一名对手并重新开局。受击时出现短暂漫画爆点。虎扑可冲刺，鸟鸟消耗饱食挡拆，困困吹偏对手，钓鱼佬可拉回前方目标，企鹅反弹肩撞，美食家可拒食或差评，机器人磁吸，宝宝伪装并反转操作，飞行员集齐两根腊肉后升空，牌师轮换出牌。西贡切图、完整身份系统和真人联机尚未接入。
- 默认快速局为一名玩家和三名本地 AI。西装鹿肩撞、试味师试味、打印龟造低凳、摄影蛙定格。事故会造成倒地与距离损失。右侧为相对位置雷达。
- 开发者演示允许自由切换十四个角色、五张场景原型和能量档位。没有真人联机或账号服务。

## 仓库地图

| 位置 | 用途 |
| --- | --- |
| [比赛内核](src/core) | 固定步长、成长与饱食、技能、AI、拾取、排名及测试 |
| [场景和动作](src/view) | Three.js 场景、骨骼反馈、街景动感和本地对局 |
| [操作界面](src/ui) | 竖屏布局、角色仪表与交互 |
| [游戏资产](assets) | 角色、店铺、道具 GLB 及身份牌 SVG |
| [美术参考](references) | 角色三视图、皮肤、地图和界面概念、补充模型 |
| [资料索引](docs/index.md) | 设计文档、版本记录、资产与测试清单 |
| [交接](HANDOFF.md) | 进度、已知限制和上线检查 |
| [开发约定](AGENTS.md) | 修改、构建和验证要求 |

## GitHub Pages

运行 npm run pages 生成 dist。通过 HTTP 提供该目录，入口为 index.html。页面用相对地址加载 GLB，支持项目子路径。发布源为 gh-pages 分支根目录。参考图与源文件不打进网页。不要双击打开 Pages 构建，离线演示请重新运行 npm run build。

使用 Three.js，发布目录包含其许可证。游戏内店名为场景设计素材。公开可见不代表附带商标、人物形象、素材或代码的第三方再授权。

当前使用分支部署。在 source 下运行 npm run mobile，单独发布 dist 静态文件到 gh-pages 分支，推送 main 只同步源文件。scripts/pages-workflow.example.yml 是备用配置。
