# 红旗市场 · 工程对照

宽街对比页 保留原版入口。模型及玩法未回写。车道中心距从 2 到 2.55，相邻同侧店面间距从 5 到 10，左右交错，镜头稍后移。顶栏按实体门店位置显示方向与距离，不代表对应菜已刷新。当前仍是循环样段。

- [Three.js 赛道求解](https://github.com/DanielLin0516/SUBWAY-SURFERS/blob/master/src/sim/track.ts) 检查路段可走路径，偏好较少换道。建议常规补给引路，稀有共享菜引发争抢。
- [镜头与场景](https://github.com/DanielLin0516/SUBWAY-SURFERS/blob/master/src/view/world.ts) 分别调整机位和注视点。[实例渲染](https://github.com/DanielLin0516/SUBWAY-SURFERS/blob/master/src/view/pools.ts) 可用于重复物件。
- [Unity 官方管理器](https://github.com/Unity-Technologies/EndlessRunnerSampleGame/blob/master/Assets/Scripts/Tracks/TrackManager.cs) 与 [路段数据](https://github.com/Unity-Technologies/EndlessRunnerSampleGame/blob/master/Assets/Scripts/Tracks/TrackSegment.cs) 可参考分段组织和种子复现。仅阅读源码。
- 待修复：Supplies/build.mjs 中 ac 是 32，rod 是 33，几何分支相反。满包时食物保持可见，离开角色向镜头放大。建议保留逻辑实体，仅淡出本地已越过画面的物资。
B 版第二轮调整：车道中心距 2.38，常速 7.5 米/秒，步频同步提升，外卖车预警距离 15 米。A 版保持原参数。
