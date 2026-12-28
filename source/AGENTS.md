# AGENTS.md · deerdeerGo

适用于仓库全树。先读 README.md 与 HANDOFF.md。使用中文沟通，保持移动端竖屏、低多边形和奶油底漫画 HUD。

## 修改边界

- 规则只写在 src/core/race.js。每秒 20 步，比赛 6000 步。保持同一种子和输入可复现。时间使用逻辑帧，禁止用渲染帧率或真实时间决定拾取和结算。
- src/view/local.js 将状态映射到画面。src/view/motion.js 控制骨骼与背景后处理。特效不得修改碰撞位置。保留减少动态选项和无后处理回退。
- src/ui 管理操作界面。正常局禁止修改资源，演示开关只用于开发者预览。所有 14 位角色必须能参加单机局。修改技能后覆盖玩家和 AI 双向命中测试。
- 不手改 dist。构建按顺序组合脚本，共享词法作用域，新增全局名先查冲突。scripts/street.cjs 会调整宽街机位及路段，改场景时同时回归两个入口。
- src/roles.json 的顺序是技能索引，修改顺序必须迁移所有索引。运行 GLB 使用 assets/cast、props、shops。店铺在构建时加 shop- 前缀，标识必须唯一。骨骼保留 Hips、Chest、Head、Arm±1、Forearm±1 等命名。
- 美术先查 references 下的原设与概念，再复刻，再在真机比例验证。新资产检查正侧背、运动穿模、UV 白边、文件大小和小屏可读性。不要提交密钥、设备授权码、私人照片、本机目录、node_modules、dist 或未获公开授权的材料。

## 验证与提交

1. 在 source 目录 npm ci、npm test。规则变化先补边界测试，覆盖耗费去重、满包、控制、同距、重开和终局。
2. npm run build 后双击 dist/street.html 检查离线版。npm run mobile 和 npm run test:ui 后通过 HTTP 在非根路径检查首页、角色、模型加载与控制台。
3. 检查 320×640 和 390×844。确认换道、跳跃、碰撞、吃菜、技能冷却、首尾名次、换角再跑。动作或渲染变更额外验证低速、高速、关闭动感和后台恢复。
4. 检查 git diff --check、git status 和暂存清单，变更写入 HANDOFF.md，明确实测与待测。不要把素材或浏览器冒烟测试当成平台验收。Pages 从 gh-pages 分支根目录发布，发布需有明确授权。
5. 独立版总量小于 100 MB，抖音精简版小于 20 MB。核算全部依赖和远端静态文件。Pages 是完整试玩，不能用其首屏下载量代替精简版体积。

当前使用分支部署。在 source 下运行 npm run mobile，单独发布 dist 静态文件到 gh-pages 分支，推送 main 只同步源文件。scripts/pages-workflow.example.yml 是备用配置。
