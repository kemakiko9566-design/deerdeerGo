# 设计依据与发布约束

| 调研依据 | 采用的决定 | 检查方式 |
|---|---|---|
| [Android 触控建议](https://developer.android.com/guide/topics/ui/accessibility/apps) 建议触控目标至少 48 dp | Web 先用 48 CSS px 热区，主技能 64。两种单位不能保证物理等大 | 小屏真机单手连续点按，确认误触 |
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/) 1.4.1、1.4.3、1.4.11、2.5.2、2.5.8 | 正文对比至少 4.5 比 1，关键图标至少 3 比 1，颜色配文字或形状，松手确认 | 对最亮沙地和最暗夜景截图测量，灰度复核 |
| [MDN 环境变量](https://developer.mozilla.org/en-US/docs/Web/CSS/env) | 读取四侧 safe-area-inset，回退 0，保留 12 px 内边距 | 实测刘海、底部手势、宿主遮挡、键盘弹出 |
| [兴趣卡安装指南](https://lf3-static.bytednsdoc.com/obj/eden-cn/nuptubqnuhbo/interest-card-cli-installation-guide.md?c=zhendi) 及本机 CLI 0.1.24 | 安装说明未确认总体积、GLB 格式白名单或单文件限额。抖音 20 MB、独立 100 MB 属项目约束 | T01 在目标工程验证素材转存、3D 加载、网络与内存，发布前 verify、precheck，取更严格约束 |
| [规则第 14 节](GDD.md) 与 角色预览 | 中央保留三道视野。普通一格、鸟鸟三格。角色差异优先靠外形 | 四人拥挤、满包、伪装和方向反转同时出现仍能读懂 |

采用项目既有美术与以下内部试值。以上资料不构成平台适配通过证明。
