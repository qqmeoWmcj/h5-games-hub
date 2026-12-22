# 《Kirby Air Riders》30 张 UI 截图深度视觉分析与任天堂风格 H5 复用指南

> **采集来源**：[Kirby Air Riders | Game UI Database (`id=2253`)](https://www.gameuidatabase.com/gameData.php?id=2253)（实测全站收录 **116 张**，覆盖 **10 大系统分组**、**45 个 UI 标签**）  
> **实测样本**：用户指定的全部 **30 张** 1920×1080 高分辨率原图（`#01`~`#30` 已逐张高清审阅，全部正常加载，未发生截取失败）  
> **适用目标**：面向 **Three.js / WebGL 任天堂风格 3D H5 小游戏 & 微信小游戏** 的视觉定调、`DESIGN.md` 规范编写、HUD 布局与前端去 AI 味落地

---

## 一、核心结论：任天堂 / 樱井政博系 UI 的 6 条视觉密码（去 AI 塑料味对照表）

《Kirby Air Riders》（Nintendo / SORA / HAL Laboratory, Inc.，2025）承袭了典型的“樱井政博系”高信息密度、高情绪反差与实体手账质感融合的设计哲学。相比常见的“AI 生成磨砂紫黑 Web 后台风”游戏界面，其核心拉差距的法则可浓缩为以下 6 条：

| # | 任天堂 / 樱井政博系设计法则 | 实测截图证据 | 常见 AI / Web 塑料感反模式 | H5 小游戏直接复刻做法 |
| :--- | :--- | :--- | :--- | :--- |
| **1** | **按界面情绪切换 3 套物理材质皮肤** | `#02 #04 #15 #16` 用暖木桌面+斜角拍立得+穿孔活页纸；`#10~#14 #17~#20 #22~#24` 切换 `-5°~-12°` 平行四边形与漫画速度刺；`#03 #05 #25~#30` 切回冷静冷灰/薄荷灰订单网与白棚 | 全游戏从主菜单到设置、商店、暂停清一色用相同的半透明黑底圆角玻璃卡片，毫无场景区分度 | **主菜单/规则页**用实体贴纸卡片+微投影；**关卡/选人/结算**给容器加轻微倾斜角与斜切丝带；**系统/背包/商店**回归平正格网保障比价与读数效率 |
| **2** | **双通道清晰聚焦态：列表用亮黄条、网格用红白双框** | **列表/按钮聚焦**恒用亮黄渐变 `#FFE62E→#F5C419` + 深黑/深褐左方头（`#03 #05 #15 #16 #21 #26`）；**网格/卡片聚焦**恒用正红/品红渐变粗外框 + 细白内框 + 放大压层（`#02 #11 #13 #14 #25 #27 #29 #30`） | 仅靠 `opacity: 0.7 -> 1.0` 或千篇一律的“紫色外发光”提示当前选中项，在移动端/强光下难以秒辨 | 固化“**条状列表=黑脊+亮黄凸起**，**多宫格图块=红白双框+微放大位移**”两条铁律，同时用三角箭头/文字反色实现非纯色依赖 |
| **3** | **角色与 3D 物体主动“破框”穿插二维容器** | `#02` 立体小卡比充当悬浮光标；`#10 #11` 角色武器与披风破出黑斜框；`#21` 暂停时 Rick 角色破出左栏左上角；`#28` 车库用地面 3D 发光全息铭牌 | 3D Canvas 被死死关在一个固定矩形裁切框里，UI 则像另一层互不相关的网页浮标 | 用透明 DOM 叠层 + 3D 锚点透视，在角色选择/暂停/胜利结算页刻意让 3D 模型轮廓越过 2D 面板边界（注意别挡主操作按钮） |
| **4** | **樱井系“看图秒懂”解耦术（图文对照替代长说明）** | `#04 #15 #16` 左拍立得实景图 + 右活页纸调参；`#06 #07` 16:9 实况小视频 + 顶部蓝灰标签 + 底栏单行字幕；`#30` 调色完全不用 RGB/Hex 输入框，仅用色片+三轴渐变滑块 | 在模态弹窗里堆 3 段 60 字小号灰色正文解释机制，或者用 `01/02/03` 编号装饰条和营销卡片 | 尽量用**实机缩略对比图 / 微动效示意图 + 一句话短指令**取代纯文字教程；数值调节优先给分段条和可视化图标 |
| **5** | **中路赛道绝对让位，四角贴边强对比守护可读性** | `#08 #09 #20 #22 #23` 中路与中下方彻底让给 3D 载具行驶路径；即使冲线爆出巨型 `FINISH` / `TIME UP`，仍避开角色脸部；`#20 #21 #24` 采用深色半透明底层+白字投影抗高饱和绿草花海 | 居中弹出巨大公告牌挡住玩家视野，或在明亮 3D 草地上直接放无投影细白字导致完全糊掉 | 游戏主视角正中 `60%` 区域保持零常驻遮挡；浮在 3D 画面上的白字必须配 `1px~2px` 深色投影或半透明深炭底托 |
| **6** | **模式色码锁定与高对比实体输入徽章** | `Air Ride` 偏珊瑚红粉、`Top Ride` 偏橙金、`Headwear/Garage` 顶标签青绿 `#2E6E65`、`Colors` 棕褐 `#7A461C`；`P1` 恒定鲜红、`CPU` 恒定靛蓝；按键统一为高对比黑白圆标与 `ZL`/`L`/`R` 圆角框 | 全界面主色调毫无系统约束，不同模式的入口看起来像不同人拼凑的，操作提示靠纯文本括号 | 立项前用 `DESIGN.md` 锁死**模式主色、玩家色码、功能头斜切色与交互提示图标规范**，保证玩家看色便知所处模式 |

---

## 二、页面元信息与 30 张截图全量索引表

### 2.1 页面基础元信息（实测来自 Game UI Database DOM & 画面角落标识）

| 字段 | 实测数据 | 补充细节 |
| :--- | :--- | :--- |
| **游戏名称** | **Kirby Air Riders** | 隶属 *Kirby series* |
| **版权 / 出品方** | `© Nintendo / SORA`、`© Nintendo / HAL Laboratory, Inc.` | 实测见于 `#01` 左下角（页头元数据栏未单列开发商字段） |
| **年份 / 平台** | **2025** / **Console & PC** | 页头标签：`Switch / WiiU`、`Gamepad`、`Widescreen` |
| **类型与画风标签** | **Racing** | 风格标签：`3D Stylized`、`Third Person`、`Cartoon`、`Art & Vector` |
| **全站收录规模** | **116 张截图** | 归属于 `Title and Settings`、`Modals and Text`、`Game States`、`Stats and Resources`、`Character Customization` 等 **10 个分组 / 45 个标签** |

### 2.2 全部 30 张样本截图全量映射表（`#01` ~ `#30`）

| 编号 | 文件名与原图直链 | 页面分组 / 官方标签 | 实测核心界面内容 | 最值得借鉴的 1 个设计点 |
| :---: | :--- | :--- | :--- | :--- |
| **#01** | [Kirby-Air-Riders11282025-024644-58201.jpg](https://www.gameuidatabase.com/uploads/Kirby-Air-Riders11282025-024644-58201.jpg) | Title and Settings / `Title Screen` | 2.35:1 宽银幕上下黑边 + 冷灰径向渐变底 + 居中斜体 `Kirby Air Riders` 与 `PRESS ANY BUTTON`、`Ver. 1.1.1` | 用菱形双尖极细分割线与宽银幕黑边建立克制电影感，版权/版本号压进黑边不扰主标 |
| **#02** | [Kirby-Air-Riders11282025-024651-53004.jpg](https://www.gameuidatabase.com/uploads/Kirby-Air-Riders11282025-024651-53004.jpg) | Title and Settings / `Mode & Screen Select` | 暖木桌面上散落 6 张模式实体纸卡（`Air Ride` / `Top Ride` / `City Trial` / `Road Trip` / `Lessons` / `Events`）+ 右上 3D 实时画框 + 右下 5 个彩色文件夹耳 | 3D 驾驶 Warp Star 的迷你卡比直接充当选中光标，右上实景画框配单句导语“边看边选” |
| **#03** | [Kirby-Air-Riders11282025-025219-26305.jpg](https://www.gameuidatabase.com/uploads/Kirby-Air-Riders11282025-025219-26305.jpg) | Title and Settings / `Settings: Options` | `Online` 联机设置页：左玩家驾照名片（`Global Win Power 0,013,116`）+ 右 5 行设置条 + 底部网络健康状态条 | `Class Display | On` 行亮黄斜纹选中态配两格档位短条与右橙三角箭头，切换暗示一目了然 |
| **#04** | [Kirby-Air-Riders11282025-025158-87178.jpg](https://www.gameuidatabase.com/uploads/Kirby-Air-Riders11282025-025158-87178.jpg) | Title and Settings / `Settings: UI & Accessibility` | `Display` 设置页：左倾斜拍立得实机 HUD 截图 + 右穿孔活页纸（`HUD` / `Brightness` 图卡 + 5 行显示开关） | 把复杂的 `HUD` / `Brightness` / `VS. Split Screen` 直接挂钩左侧可对比照片，降低理解成本 |
| **#05** | [Kirby-Air-Riders11282025-025205-47656.jpg](https://www.gameuidatabase.com/uploads/Kirby-Air-Riders11282025-025205-47656.jpg) | Title and Settings / `Settings: UI & Accessibility` | `Accessibility - Common`：左两大分栏（选中 `Controller`、未选 `Display Settings` 含 `HUD`/`Visual Effects`）+ 右白色 Switch 2 握把线稿图 | 选项条采用“黑色书脊方头 + 亮黄渐变主体”的强对比结构，右框矢量硬件示意图零负担 |
| **#06** | [Kirby-Air-Riders11282025-025503-40125.jpg](https://www.gameuidatabase.com/uploads/Kirby-Air-Riders11282025-025503-40125.jpg) | Modals and Text / `Guided Tutorial` | `5 Flying` 教学演示（约 20% 进度）：虚化赛道上铺 16:9 演示视频 + 底端红色播放条 + 纯白全宽单行字幕 | 底层实机 3D 场景高斯模糊压暗退居幕后，让画中画视频与纯白字幕条达到极致对比度 |
| **#07** | [Kirby-Air-Riders11282025-025505-95415.jpg](https://www.gameuidatabase.com/uploads/Kirby-Air-Riders11282025-025505-95415.jpg) | Modals and Text / `Guided Tutorial` | `5 Flying` 教学演示（约 42% 进度）：视频内浮现立体左摇杆+向上红箭头，字幕内嵌 `[L摇杆][上箭头]` 图标混排 | 将抽象按键说明变成视频内立体操作示教 + 字幕内图文混排图标，全年龄零门槛理解 |
| **#08** | [Kirby-Air-Riders11282025-025508-88178.jpg](https://www.gameuidatabase.com/uploads/Kirby-Air-Riders11282025-025508-88178.jpg) | Modals and Text / `Guided Tutorial` | `5 Flying` 实操发车前：全屏实机 3D 赛场，右上斜切渐隐双层横幅 `Take off from the jump ramp! / (A) Start`，右下卡通速度表 `0 km/h` | 右上角提示横幅左端采用渐变羽化融入蓝天，速度表外环探出半张小卡比脸强化玩具IP亲和力 |
| **#09** | [Kirby-Air-Riders11282025-025510-17893.jpg](https://www.gameuidatabase.com/uploads/Kirby-Air-Riders11282025-025510-17893.jpg) | Modals and Text / `Guided Tutorial` | `5 Flying` 实操飞行中：右上切为两行白透行动提示，右下速度表跳至 `55 km/h` 并随高速发生轻微顺时针倾斜 | 速度表随加速发生整体微倾的物理动态隐喻，且顶部单层高透条完全不遮下方俯冲路线 |
| **#10** | [Kirby-Air-Riders11282025-031406-87275.jpg](https://www.gameuidatabase.com/uploads/Kirby-Air-Riders11282025-031406-87275.jpg) | Game States / `Character Select` | `Air Ride` 选人聚焦态：左放大 `Kirby` 黑框+红粉箭头名牌、下方缩小 `Warp Star`；中站 3D 模型；右 10 项白条属性与 `(+) Ready` | 用“带尖刺黑色斜框+白边箭头名牌”和角色破框体现动作感，同时右侧 10 项轻量化白条直观比对属性 |
| **#11** | [Kirby-Air-Riders11282025-031409-26653.jpg](https://www.gameuidatabase.com/uploads/Kirby-Air-Riders11282025-031409-26653.jpg) | Game States / `Character Select` | 4×4 平行四边形选人网格（15 角色 + `?` 随机）+ 右侧选中 `Meta Knight` 大破框立绘与 `Night Wing` 双段说明框 | 选中格微幅偏转+粗白框+阴影如同“抽出卡片”，右立绘剑尖破出斜切黑框极具张力 |
| **#12** | [Kirby-Air-Riders11282025-032249-82714.jpg](https://www.gameuidatabase.com/uploads/Kirby-Air-Riders11282025-032249-82714.jpg) | Game States / `Character Select` | `Top Ride` 载具聚焦态：金黄主题背景，上方 `Chef Kawasaki` 退居深灰窄条，下方 `Winged Star` 放大为红粉箭头焦点，中央俯视 3D 展示 | 同一构图内清晰展示“焦点从人切到车”的强弱反转，且中心 3D 镜头自动切换为该模式专属的俯视视角 |
| **#13** | [Kirby-Air-Riders11282025-031401-29356.jpg](https://www.gameuidatabase.com/uploads/Kirby-Air-Riders11282025-031401-29356.jpg) | Game States / `Stage/Level Select` | `Air Ride` 赛道选择：左 3 行 13 块微倾赛道卡（红白粗框高亮 `Floria Fields`），中线粉绿棱镜光束斜劈向右侧全屏 3D 实景 | 中间没有死板竖线，而是用斜向放射彩色光斑与速度线将左侧纯净 UI 基底无缝劈入右侧 3D 风景 |
| **#14** | [Kirby-Air-Riders11282025-032247-35231.jpg](https://www.gameuidatabase.com/uploads/Kirby-Air-Riders11282025-032247-35231.jpg) | Game States / `Stage/Level Select` | `Top Ride` 赛道选择：金黄黑橙射线破开左侧 2 行 9 块赛道卡，高亮 `Cave`，右侧展示俯视矿洞 3D 实景与右上白色单线小地图 | 按模式色码将过渡射线换为矿洞感金黄/焦橙碎块，左上留极简白线闭环小地图辅助识别路线结构 |
| **#15** | [Kirby-Air-Riders11282025-031356-98219.jpg](https://www.gameuidatabase.com/uploads/Kirby-Air-Riders11282025-031356-98219.jpg) | Game States / `Custom Game Rules` | `Rules` 规则详情：左贴三角胶带的斜角分屏对比相纸；右金属框写字板内列 `▼ Assists and Enemies`，亮黄高亮 `Boost Assist: Weak` | 选中条右侧嵌 3 格分段指示点（亮红高亮中间档）+ 左右橙红调值箭头，比普通数字滑块更直觉 |
| **#16** | [Kirby-Air-Riders11282025-031355-38128.jpg](https://www.gameuidatabase.com/uploads/Kirby-Air-Riders11282025-031355-38128.jpg) | Game States / `Custom Game Rules` | `Rules` 规则首页：顶部大号金属夹写字板浮雕 `Kirby Air Riders`，首项亮黄聚焦 `Game Tempo` 分段开关（`Slow` / `Normal` 红块激活） | 拟物金属写字板夹+穿孔横线纸赋予菜单强烈手账感，分段开关中激活项用深红实体块强区分 |
| **#17** | [Kirby-Air-Riders11282025-031415-11174.jpg](https://www.gameuidatabase.com/uploads/Kirby-Air-Riders11282025-031415-11174.jpg) | Game States / `Pre-Game & Lobby` | `Air Ride` 赛前大厅：6 名 3D 车手沿斜线列阵（P1 红标带 4 点状态灯，CPU 靛蓝标 `Lv.3`），右下黄白棋盘格斜切 `TAKE OFF! (+)` | 弃用常规 3D 背景改用动感流光地台让 6 名角色如手办列阵，右下棋盘格斜切丝带直接引爆竞速发车感 |
| **#18** | [Kirby-Air-Riders11282025-032254-89086.jpg](https://www.gameuidatabase.com/uploads/Kirby-Air-Riders11282025-032254-89086.jpg) | Game States / `Pre-Game & Lobby` | `Top Ride` 赛前大厅：暖橙纯底配左缘垂直棋盘格，4 名俯视车手各带左侧 `[` 形定位括号，右下 `(+) Ready` | 用轻量 `[` 竖括号框替代厚重人物背景框，P1 红框加四向图标与 4 格灯，在俯视散布构图下不遮挡地面投影 |
| **#19** | [Kirby-Air-Riders11282025-033422-53771.jpg](https://www.gameuidatabase.com/uploads/Kirby-Air-Riders11282025-033422-53771.jpg) | Game States / `Stage Intro` | `City Trial` 转场过场：全屏深黑紫底上横贯一条极黑斜带与红尖刺速度线，中央极大压缩斜体红字 `"STADIUM"` + 右上耀斑 | 用最极简的“黑带+红锯齿+高压缩斜体大字+光学耀斑”在 0.5 秒转场帧里打满速度压迫与加载遮罩 |
| **#20** | [Kirby-Air-Riders11282025-031648-14262.jpg](https://www.gameuidatabase.com/uploads/Kirby-Air-Riders11282025-031648-14262.jpg) | Game States / `Level Complete` | `Air Ride` 冲线瞬间：中央倾斜巨字 `"FINISH"`（逐字母衬白方块+金黄硬影）伴全屏彩带，四角仍清晰保留小地图、`1:50.76`、`3/3`、`27 km/h` | 冲线大字向中上方微抬且逐字母嵌倾斜白块，既狂欢感十足，又刚好避开中下方 3D 冲线角色与四角 HUD |
| **#21** | [Kirby-Air-Riders11282025-033406-83299.jpg](https://www.gameuidatabase.com/uploads/Kirby-Air-Riders11282025-033406-83299.jpg) | Game States / `Pause` | `City Trial` 暂停页：左 30% 磨砂栏（亮黄 `(+) Resume` / 灰蓝 `Exit` / Rick 模型破框而出）；右 70% 冻结赛场悬浮 9 色分格属性条与清单气泡 | 暂停页把极富信息量的 9 项当前数值与清单任务直接用深色半透明玻璃气泡叠在冻结 3D 现场上，查阅即继续 |
| **#22** | [Kirby-Air-Riders11282025-032303-44289.jpg](https://www.gameuidatabase.com/uploads/Kirby-Air-Riders11282025-032303-44289.jpg) | Game States / `Level Complete` | `Top Ride` 冲线瞬间：高饱和粉莲风车俯视赛场，上三分之一处悬 `"FINISH"` 黑字白影，左上 4 人紧凑完赛/圈数列表 + 顶中 `0:48.44` | 左上紧凑型 4 人状态胶囊叠在鲜艳俯视场景上，已完赛用黑白格子旗替换 `4 / 4` 分数，图标比文字快三倍读懂 |
| **#23** | [Kirby-Air-Riders11282025-033416-24468.jpg](https://www.gameuidatabase.com/uploads/Kirby-Air-Riders11282025-033416-24468.jpg) | Game States / `Level Complete` | `City Trial` 时间结束：巨大半透明白机械秒表弧线与指针铺底，左上 `"TIME"` 与右下 `"UP"` 呈对角劈裂构图，中间留出 3D 主角 | 对角线双词拆分 + 透明巨型时钟表盘暗喻强制冻结时间，常规 HUD 自动降透明度退后，主角居正中无遮挡 |
| **#24** | [Kirby-Air-Riders11282025-033435-41478.jpg](https://www.gameuidatabase.com/uploads/Kirby-Air-Riders11282025-033435-41478.jpg) | Game States / `Results Screen` & `Post-Game Menu` | 第 2 名赛后结算：左银金属质感 `"2nd"` + 奖励 `[M] 1,288` / `[star] 2`；中 3D 领奖；右 `-5°` 微倾 6 人计时榜（P1 突向左并裹厚红框）；底 `(X)/(Y)/(A) Next` | 排行榜整体微斜 `-5°` 并把玩家本行向左突出+包裹厚红框，在 0.09 秒差距的纯数字列表里瞬间抓住目光 |
| **#25** | [Kirby-Air-Riders11282025-031915-7553.jpg](https://www.gameuidatabase.com/uploads/Kirby-Air-Riders11282025-031915-7553.jpg) | Stats and Resources / `Buying & Trading: Browsing` | 头饰商店 5 列陈列网格（`Blue Cap 540` ~ `Crown 6,400`），薄荷灰星星暗纹底，选中项转明黄底+黑价格条+红白双框，右下黑底余额 `12,873` | 选中商品卡“背景转黄 + 价格条反转深黑 + 红白双外框”三重合力高亮，非选中项乖乖用白底浅灰退居背景 |
| **#26** | [Kirby-Air-Riders11282025-025826-74178.jpg](https://www.gameuidatabase.com/uploads/Kirby-Air-Riders11282025-025826-74178.jpg) | Stats and Resources / `World Customization` | `Sci-fi: Small Size` 个人车库菜单：左 30% 精简 4 项（聚焦 `Machine Placement` 亮黄条）；右 70% 开放可漫游 3D 展厅与左下 3D 卡比 | 控制极少 4 个菜单项紧贴左侧边缘，70% 面积完整保留给 3D 展厅实景，体现“菜单是空间的附属工具” |
| **#27** | [Kirby-Air-Riders11282025-025832-10777.jpg](https://www.gameuidatabase.com/uploads/Kirby-Air-Riders11282025-025832-10777.jpg) | Stats and Resources / `World Customization` | `Buy Garage` 3 列大预览卡：对比 `Pop` 与 `Lab` 各 Small/Medium/Large 尺寸（含双货币 `[M]` 与 `★` 门槛、已拥有淡绿打勾条） | 三态卡片矩阵一目了然：已拥有用淡绿顶栏+对勾，未选中纯白，选中黄顶黑底+红白双框，双货币左右分列对齐 |
| **#28** | [Kirby-Air-Riders11282025-025836-12335.jpg](https://www.gameuidatabase.com/uploads/Kirby-Air-Riders11282025-025836-12335.jpg) | Stats and Resources / `World Customization` | `Lab` 车库 3D 漫游：98% 画面纯享 6 台载具圆形发光展台与地面空间全息铭牌，仅右下贴 `(X) Arrange Randomly` / `(+) Menu` | 彻底藏掉一切 2D 卡片，将载具信息转为地面发光青色全息牌（Diegetic UI），极适合做 3D 收藏室/大厅 |
| **#29** | [Kirby-Air-Riders11282025-025434-65346.jpg](https://www.gameuidatabase.com/uploads/Kirby-Air-Riders11282025-025434-65346.jpg) | Character Customization / `Character Creator/Editor` | 载具配色编辑器分色槽页：左窄冷灰栏纵列 3 块纯色方块（首个浅粉红白框选中）；右纯白产品摄影棚旋转展示 3D 载具 | 左侧完全去掉文字说明，用纯粹的大号所见即所得色块+右白棚柔光转盘，呈现工业级模型展示质感 |
| **#30** | [Kirby-Air-Riders11282025-025436-24389.jpg](https://www.gameuidatabase.com/uploads/Kirby-Air-Riders11282025-025436-24389.jpg) | Character Customization / `Character Creator/Editor` | 载具详细调色盘页：左半 2×7 预设色板 + `History` + HSB 三滑条 + `Materials` + 黑斜纹 `(+) OK`；右白棚载具实时重涂为正红 | 无任何 Hex/RGB 数字框，全凭 Hue/饱和/太阳亮度图形滑块 + `OK` 键内嵌实时颜色方片，零门槛完成精准自定义 |

---

## 三、分场景深度剖析（HUD 层次、材质切换与防遮挡策略）

按照 `threejs-game-ui-designer` 的界面职责树（**生存/状态 → 目标/进度 → 即时反馈 → 氛围装饰**），将 30 张实测截图归类为 7 个核心场景拆解：

### A. 标题开屏与桌面式主菜单（`#01`, `#02`）
- **视觉反差与入场定调**：`#01` 刻意使用极具电影感的 2.35:1 上下黑边（`#060812`）与冷静冷灰径向渐变（`#F2F4F8 → #CDD3DC`），中央以厚重斜体 Logo + 极细双尖菱形分割线 + `PRESS ANY BUTTON` 建立品牌秩序；一旦进入 `#02` 主菜单，画面瞬间切入温暖高饱和橡木工作台（`#F2CD94 ~ #E5B977`），视觉情绪从“肃静仪式感”切入“翻开玩具箱”。
- **桌面手账式非对称布局（`#02`）**：
  - 6 个核心模式以不同几何容器与轻微正负倾角摆放在木桌上：`Air Ride`（正红圆角卡）、`Top Ride`（亮橙圆角卡）、`City Trial`（翠绿圆角卡）内部嵌入同色系卡通矢量插画与点阵底线；`Road Trip` 采用左尖头切角吊牌（`#40536F`）；`Lessons` 采用方形洋红卡（`#EC2C97`）；`Events` 采用彩虹外圈圆形感叹号徽章。
  - 左上木块刻字 `MAIN MENU` 压出桌面倒影，左下是带 `ZL` 提示的实体小清单板，右下竖立 5 个彩色大圆角文件夹分页耳。
  - **最妙之处**：右上角直接支起一块木框 **3D 实机动态预览画板**（配单句引导 `"Race toward the finish line."`），并在框边趴了一只 3D 瓦豆鲁迪，而当前选中光标直接做成一只骑在 Warp Star 上的 **3D 迷你卡比**，用双层霓虹粉框（`#F03678`）围出焦点。

### B. 系统设置、无障碍与自定义规则笔记板（`#03`, `#04`, `#05`, `#15`, `#16`）
- **通用页面骨架**：所有设置/规则页统一采用 **左上角斜切纯色分类条**（`Online` / `Display` / `Accessibility` 为深靛紫 `#392C78`，`Rules` 为红棕 `#B82925`）+ **右上半透明禁用/可用 `(X) Reset`** + **底缘深棕黑文字提示条（`#332F2B`）**。
- **两套内部表达模式**：
  1. **活页写字板 + 拍立得对照模式（`#04`, `#15`, `#16`）**：用于直观影响玩法观感的“显示”与“游戏规则”设置。右侧用带装订圆孔与浅灰横线的米白活页纸（`#F9F6EE`）+ 顶部浮雕写字板金属夹（`#6E7379`）；左侧则是贴着半透明三角胶带、微倾斜的实机截图相纸（`#04` 直接展示局内 HUD 预览；`#15/#16` 直接用斜线分屏对比开启前后差别）。
  2. **冷灰秩序分栏模式（`#03`, `#05`）**：用于“联机诊断”与“无障碍/按键设置”。`#03` 左侧摆放高对比卡比大眼个性化驾照卡，右侧展示极清晰的通信环境（绿/蓝勾 + `Strong (Upload over 5,000 Kbps)`）；`#05` 左侧大圆角紫灰容器（`#C9CDE0`）列功能项，右侧配纯净白框 Joy-Con 2 手柄矢量正视图。
- **精细调参交互细节**：
  - 聚焦行一律变成亮黄渐变条（`#FFE62E→#F3C218`）配黑色/深褐左方头并向右侧弹出投影；
  - 二元/三元切换不用干瘪复选框，而是用底部分段短线（`#03` `On` 下两格、`#15` `Weak` 三格亮中红）或实体红块分段按钮（`#16` `Slow / Normal`）+ 左右橙红调值箭头，一眼看清档位跨度。

### C. 渐进式引导教学：视频示范 → 实操跟练（`#06`, `#07`, `#08`, `#09`）
- **两阶段零中断教学闭环**：
  - **第一阶段（播片示范 `#06`, `#07`）**：底层真实 3D 赛道与仪表盘不销毁，而是整体压暗并高斯虚化；正中铺开无边框直角 16:9 清晰教学视频，视频底缘嵌入约 `4px` 亮红进度条（`#DE3B27`），正下方紧贴全宽纯白字幕带（`#FFFFFF` 配近黑字体）。操作重点出现时（`#07`），视频左上空域浮现 3D 立体左摇杆 + 白描边洋红大箭头，同步在下白条文案中嵌入手柄微图标 `[L摇杆][橙色上箭头]`。
  - **第二阶段（无缝进入实操 `#08`, `#09`）**：视频撤掉、底层 3D 赛道瞬间变清晰。左上斜切灰蓝条保留 `5 Flying` 课题标识；右上角贴合上沿伸出左边缘羽化渐隐的白色半透明行动横幅（发车前下部附带深灰 `(A) Start` 黑透条 `#08`，开始飞行后收起底条只留轻薄双行白透条 `#09`）；右下角常驻卡通机械表盘（偏心黑粗描边外环+左探出半张小卡比头像），在 `55 km/h` 高速俯冲时整个表盘发生顺时针微斜动效。

### D. 选人、选载具与赛道斜切矩阵（`#10`, `#11`, `#12`, `#13`, `#14`）
- **模式色码与镜头联动**：`Air Ride` 背景是高饱和珊瑚粉红地面流线（`#10, #11`），镜头采用低角度立体透视；切换到 `Top Ride`（`#12`）时，不仅背景变成亮金橙色（`#FAD12C→#F2AA1B`），中央 3D 模型也直接同步切换为垂直俯视视角，与真实局内相机一致。
- **破框 + 双态聚焦逻辑**：
  - `#10` 与 `#12` 直观演示了“**上下卡片焦点切换**”：焦点在 Rider（`#10` `Kirby`）时，上方黑框扩张并爆出霓虹品红锯齿速度刺，名牌变成向右侧伸尖的红粉白边宽箭头；下方的 Machine（`Warp Star`）则退成窄黑框+深炭灰标签。焦点切到 Machine（`#12` `Winged Star`）时，上下状态完全对调。
  - `#11` 选人 4×4 平行四边形矩阵中，被选中的 `Meta Knight` 格不仅套上粗白外框+硬投影，还微微逆时针旋转并放大压住网格，仿佛从贴纸板里抽出；右侧说明框左侧用一条高饱和洋红竖线（`#DF1756`）锁住视线起点，右列 10 项指标直接用白灰透明条表现，避免数字密密麻麻堆砌。
- **破壁级赛道选择构图（`#13`, `#14`）**：
  - 左侧 2~3 行微倾赛道卡片与右侧全屏 3D 赛道风景之间**没有生硬分割线**，而是从赛道透视角度斜劈出粉色/嫩绿/亮白或金黄/焦橙的放射状速度光束与棱镜色块（`#13 #14`），既掩护左侧纯色底上的白色任务文字（`[ZL] ••• | Finish with...`），又让右半边风景彻底敞开；右上角附带极简白线单线小地图轮廓，一眼预判赛道弯道复杂度。

### E. 赛前大厅、过场转场与局内暂停（`#17`, `#18`, `#19`, `#21`）
- **赛前大厅自适应编排（`#17` vs `#18`）**：同样是 4~6 人大厅，`Air Ride`（`#17`）用透视斜线站队+头顶白底名牌+右下黄白棋盘格斜切丝带 `TAKE OFF! (+)` 烘托立体竞速气势；`Top Ride`（`#18`）则尊重俯视视角，改用轻量化左侧 `[` 括号框（P1 红框含四向图标与 4 点状态格、CPU 淡白框）在纯暖橙地台 2×2 错位站立，不与平面投影打架。
- **毫秒级冲击过场（`#19`）**：从 City Trial 进入 `STADIUM` 阶段时，用深黑紫暗角+一条横斜黑带+红色尖刺锯齿边缘+高压缩粗斜体 `"STADIUM"` 和右上白光晕，构建出“街机爆发感”。
- **可当“战况仪表板”使用的暂停页（`#21`）**：拒绝把暂停页做成黑屏孤岛！左侧 30% 磨砂灰白栏仅摆核心导航（`P1 Pause`、亮黄 `(+) Resume`、`Exit` 与 3 个底部方图标，左上角刻意让 3D Rick 模型破出边界）；右侧 70% 直接在冻结的 3D 街区上悬浮 **半透明深黑玻璃态 9 色属性成长条**（`rgba(0,0,0,0.48)`）和左下角尖角对话气泡成就清单，玩家按下暂停主要就是看这一局属性捡到几格、差哪个条件没达标——**把停顿需求变成直观战况面板**。

### F. 局内冲线、时间耗尽与赛后结算榜单（`#20`, `#22`, `#23`, `#24`）
- **绝不挡主角的巨型结算字排版**：
  - `#20`（`Air Ride` 冲线）：`"FINISH"` 采用倾斜巨型无衬线黑字配金黄偏置立体阴影（`#E8B74B`），每个字母背后各自垫一块白色斜长方格；全屏飘落彩带与四角星光，但整行字略向上抬且四角 HUD（左上带后车距 `7m`/`8m` 小地图、顶中 `1:50.76`、右上 `3/3`、右下 `27 km/h` 表盘）各归其位、零重叠。
  - `#22`（`Top Ride` 冲线）：同样让 `"FINISH"` 退居上三分之一处，完全避开下方终点格子线冲刺区；左上角 4 人列表用格子旗图标直接取代圈数 `4 / 4`，状态切换一眼可见。
  - `#23`（`City Trial` 时间到）：把 `"TIME"` 拆至左上、`"UP"` 拆至右下形成对角线张力，正中叠出半透明白机械大秒表刻度与指针，而居中的 3D Rick 与绿色护盾主体清清楚楚毫无遮挡。
- **极具层次的赛后排行榜（`#24`）**：
  - 左：亮银金属质感 `"2nd"`（配斜上标 `nd` 及红黑硬影）+ 尖刺红色横幅 `Player 1` + 当局奖金 `[M] 1,288` 与 `[star] 2`；中：3D 获奖模型站台；右：**全体逆时针微倾约 `-5°`** 的 6 人长条黑透榜单，第 2 行玩家自身不仅加粗鲜红实心外框（`#FF1A1A`），还整体向左凸出一截并在最左加挂红底白字 `P1` 牌，瞬间在 `00:22.31`、`00:23.42`、`00:23.52` 紧密时间戳里跳出来；右下提供完整的 `(X) Close / (Y) Watch Replay / (A) Next`（亮黄斜切终极主按钮）。

### G. 商店目录、3D 车库藏馆与载具涂装编辑器（`#25`~`#30`）
- **商店与车库的三态卡片语法（`#25`, `#27`）**：统一使用左上青绿斜切标签（`#2E6E65`）与右下深黑货币余额栏（`Your [M] 12,873` / `19,350`）。卡片矩阵分明：**普通未选** = 白标题带 + 浅灰底；**已拥有** = 顶部淡绿条（`#D5F2DA`）+ 绿色对勾（`#27`）；**当前聚焦** = 顶/底亮黄与深炭黑反色 + 外包鲜红渐变粗框与细白内边。`#25` 右上独立提供 `Sold-Out Status: On / Off` 筛选胶囊，满足高效浏览。
- **车库的渐进式去 UI 化（`#26`, `#28`）**：菜单状态（`#26`）仅用左 30% 4 项精简按钮；进入 `Lab` 藏馆漫游状态（`#28`）则把 2D 卡片降到近乎消失（仅留右下 2 个白色按键提示），将载体信息转化为 3D 展台地面的青色发光圆台与斜立全息铭牌（**Diegetic UI**）。
- **儿童与全年龄友好的白棚调色台（`#29`, `#30`）**：完全放弃网页前端常见的 `#Hex` / `RGB` 数字表单，右侧采用柔和纯白产品摄影棚打光展示可旋转缩放载具；左侧先用大块纯色色槽（`#29`）选部位，再切到 `2×7` 预设色板 + 历史时钟 + HSB 三轴直观图标滑块（色环/饱和/太阳明度）+ `Materials` 与内嵌实时色片的黑色斜纹 `(+) OK` 大按钮（`#30`），形成色彩反馈闭环。

---

## 四、可复用视觉设计规范草案（可直接迁入 `DESIGN.md`）

以下 Token 草案严格遵循 [`google-labs-code/design.md`](https://github.com/google-labs-code/design.md) 格式规范，可直接复制到新游戏项目根目录的 `DESIGN.md` 中，再按需补充项目标题并运行 `npx @google/design.md lint DESIGN.md` 校验：

```yaml
---
# Kirby Air Riders 风格《任天堂 3D H5 小游戏》设计 Token 草案
colors:
  surface:
    desk-wood-light: "#F2CD94"
    desk-wood-warm: "#E5B977"
    notebook-paper: "#F9F6EE"
    notebook-line: "#D9D2C5"
    panel-cool-gray: "#E5E8F1"
    panel-mint-shop: "#D8EAE3"
    studio-white-top: "#F4F5F7"
    studio-white-edge: "#E6E8ED"
    hud-glass-dark: "#15181EE0"
    hud-glass-soft: "#1E2228BF"
    bottom-bar-dark: "#332F2B"
  text:
    ink-primary: "#1A1C20"
    ink-brown: "#3A3028"
    ink-muted: "#787D8C"
    ink-inverse: "#FFFFFF"
  brand-modes:
    air-ride-red: "#EA2D2D"
    air-ride-pink: "#F03678"
    top-ride-amber: "#F59B00"
    top-ride-gold: "#FFE62E"
    city-trial-green: "#37AF5E"
    road-trip-navy: "#40536F"
    lessons-magenta: "#EC2C97"
  header-tabs:
    settings-indigo: "#392C78"
    rules-crimson: "#B82925"
    shop-teal: "#2E6E65"
    editor-umber: "#7A461C"
    tutorial-slate: "#394458"
  focus-and-selection:
    list-focus-start: "#FFE62E"
    list-focus-end: "#F5C419"
    list-focus-spine: "#0E0E10"
    grid-focus-red: "#E81C0C"
    grid-focus-pink: "#F42E96"
    grid-focus-inner: "#FFFFFF"
    adjust-arrow-orange: "#E64820"
  semantic:
    p1-red: "#D92B2B"
    cpu-indigo: "#3C4A8A"
    owned-mint-bg: "#D5F2DA"
    status-ok-blue: "#2B7FFF"
    boost-cyan: "#48C8FF"
    finish-shadow-gold: "#E8B74B"
    disabled-alpha: "#9AA2B180"
shapes:
  radius:
    paper-card: "12px"
    small-badge: "6px"
    pill-toggle: "9999px"
    sharp-race-row: "2px"
  skew:
    tab-slash: "-22deg"
    race-matrix: "-5deg"
    name-ribbon: "-10deg"
  border:
    outer-focus-thick: "4px"
    inner-focus-crisp: "2px"
    hud-outline-black: "2.5px"
typography:
  font-display: "'Fredoka', 'M PLUS Rounded 1c', system-ui, sans-serif"
  font-ui: "'Nunito', 'PingFang SC', 'Microsoft YaHei', sans-serif"
  size-hud-hero: "36px"
  size-card-title: "20px"
  size-body: "16px"
  size-hint: "14px"
motion:
  duration-pop: "180ms"
  duration-panel: "220ms"
  easing-nintendo-bounce: "cubic-bezier(0.22, 1.28, 0.36, 1)"
  easing-snap: "cubic-bezier(0.22, 1, 0.36, 1)"
---
```

### 4.1 形状、描边与材质选用纪律
1. **三态几何互斥，不要混为一谈**：
   - **桌面/手账态**（主菜单、规则与说明）：微圆角 `8px~12px`、暖纸面纹理、带胶带/金属夹与明显底部纸张硬影；
   - **竞速/挑战态**（选人、选关、结算与转场）：`0px~2px` 锐角 + `-5°~-10°` 整体微斜 + 外伸三角形锯齿或单尖箭头丝带；
   - **效率管理态**（商店、车库列表、调色器）：零倾斜直角/微圆角网格，保障多列信息快速扫视。
2. **描边双保险法则**：任意可触发视觉聚焦的卡片一律采用 **“亮彩外粗框 `4px` + 纯白细内衬 `2px`”**，即使背景恰巧同色（如红色卡比赛道底）也能被纯白内框强行隔断。
3. **文字抗背景污染规范**：压在 3D 场景或彩色插画上的白字，强制叠加 `text-shadow: 0 2px 0 rgba(11, 13, 32, 0.72), 0 3px 8px rgba(0,0,0,0.35)`（正文）或纯白/金黄偏置硬影（大标题）。

### 4.2 排版与数字防抖规范
- **双字体上限**（对齐 `gemini-frontend-design`）：展示/品牌数值采用圆润粗几何字体（英文推荐 `Fredoka`，中文可选 `ZCOOL KuaiLe` 或系统圆体），正文字体仅配 1 款高可读无衬线体（`Nunito` + 系统默认无衬线），**绝不为数字单独引入第 3 种等宽字体**。
- **必须开启 `font-variant-numeric: tabular-nums`**：用于竞速计时（`00:23.42`）、速度表（`55 km/h`）、剩余圈数（`3 / 3`）、千位金币余额（`12,873`）和榜单倒计时，严禁数字跳动导致宽度来回抽搐。
- **小数点与序数位视觉降级缩放**：效仿 `#20` 计时 `1:50.76`（`.76` 缩为约 `0.7em`）与 `#24` 名次 `2nd`（`nd` 设为斜体上标），瞬间放大主数字识别速度。

### 4.3 五态焦点与无障碍状态机（禁止只靠颜色区分）
| 交互状态 | 列表/功能条表现 | 网格/图块卡片表现 | 色盲与可访问性双保险信号 |
| :--- | :--- | :--- | :--- |
| **Focused（当前焦点）** | 黑/深褐左方头 + 亮黄渐变底（`#FFE62E→#F5C419`） + 右凸 `6px` + 橙红箭头 | 放大 `scale(1.06)` + `-2°` 微弹 + `4px` 红/粉粗外框 + `2px` 白内衬 + `z-index` 压邻格 | 位移放大 + 指示箭头 + 粗双边框，色盲也秒辨 |
| **Selected / Active（已生效/选定）** | 深红实体激活块（`#B92622`）配白字（如 `#16 Normal`）或底部橙/红分段亮灯 | 标头贴实心红角标与 `4` 格状态灯（`#17 P1`） | 实心高对比文字反色块 + 圆点/格数变化 |
| **Unfocused（普通待选）** | 冷静灰蓝底（`#526282`）配白字，右数值格平白 | 扁平浅灰/白底框，无外框与放大 | 平铺无凸起阴影 |
| **Owned / Done（已拥有/已完赛）** | 淡绿底标（`#D5F2DA`）或绿色圆形对勾图标（`#27`） | `#22` 左上列表直接替换为黑白格子旗图标 | 显式“对勾图标 / 旗帜图标”，不单靠绿底色 |
| **Disabled（当前不可用）** | 整体半透明灰化（约 `45%` 透明度），移除立体投影（如 `#03 #04 (X) Reset`） | 置灰去饱和并锁定点击/焦点进入 | 移除投影 + 低对比度 + `aria-disabled="true"` |

---

## 五、交互动效与 Juice 配方（可直接转译为 CSS / Web Animations API）

> 遵循 `gemini-frontend-design` 与 `Transitions.dev` 工程红线：**禁用 `transition: all`**，仅允许变换 `transform` 与 `opacity`（配合外层伪元素显隐）保持 60 FPS，并始终响应 `@media (prefers-reduced-motion: reduce)` 降级为瞬切/淡入。

1. **焦点弹跳弹出（对应 `#11 #13 #25` 选中卡片）**：
   - 属性：`transition: transform 180ms cubic-bezier(0.22, 1.28, 0.36, 1), opacity 140ms ease-out;`
   - 态值：默认 `transform: scale(1) rotate(0deg);`，聚焦态 `transform: scale(1.06) translateY(-3px) rotate(-1.5deg);`（红白双边框伪元素通过 `opacity: 0 -> 1` 瞬亮）。
2. **列表斜切光带与左脊推入（对应 `#03 #05 #15 #16`）**：
   - 聚焦条内部伪元素放置斜向透明亮带（`linear-gradient(120deg, transparent 40%, rgba(255,255,255,0.28) 50%, transparent 60%)`），切换焦点瞬间从左向右扫光 `220ms`，同时整行 `translateX(6px)` 弹入。
3. **局内速度计物理倾斜（对应 `#09` `55 km/h` 俯冲）**：
   - 不使用每帧重排 DOM！将速度计整体旋转角映射到单一 CSS 变量 `--hud-tilt`，仅在速度越过阈值/处于加速俯冲状态时，通过事件插值在 `-4deg ~ +6deg` 间阻尼倾斜（`transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1)`）。
4. **冲线/解锁大字冲击与纸屑（对应 `#20 #22 #24`）**：
   - 入场：`scale(1.45) skewX(-12deg) -> scale(1) skewX(-12deg)`（`200ms`，极短顿帧感）同时错开触发底部 `3px~6px` 偏置金黄立体文字阴影与轻量化 Canvas 2D 纸屑爆发。
5. **提示气泡弹入与图标微跳（对应 `#21` 暂停清单气泡）**：
   - 使用 `transform-origin: bottom left;`（贴着下方功能图标尖角弹出）配合 `scale(0.85) -> scale(1.03) -> scale(1)`（`200ms`）。

---

## 六、Three.js + H5 / 微信小游戏工程落地清单

结合项目内已有规范（`threejs-game-ui-designer`、`game-ui-ux`）与本库采集资产（`ui_packs_cc0.json`、`preprod_reference_sites.md`、`03_gemini_antigravity_guides.md`），列出落地必查清单：

### 6.1 Three.js DOM / CSS 覆盖层架构与坑点防护
1. **画布指针事件零误吞（`pointer-events` 穿透）**：
   - 全屏 HUD 根容器与过场包装层必须强制设置 `pointer-events: none;`；仅在实际可点按钮、滑动条、虚拟摇杆热区开启 `pointer-events: auto;`。否则空白 HUD 边角会吞掉 Three.js 主画布的拖拽旋转/点击操作（如 `#29 #30` 的 `[R] Rotate Model`）。
2. **严防 `<dialog>` + `backdrop-filter` 在 WebGL 之上闪烁**：
   - 如 `#21` 暂停栏或确认弹窗叠加在运行中的 Three.js Canvas 上时，避免直接在执行 `opacity`/`transform` 动画的原生 `<dialog>` 节点自身加 `backdrop-filter: blur(...)`；可将静态模糊层拆在独立底层背景 div，或者直接采用 `#21` 的高对比半透明暗炭玻璃实底（`rgba(21, 24, 30, 0.85)` + `1px` 细高光边），兼顾 Chromium 稳定性与移动端帧率。
3. **SVG `.hidden` 优先级陷阱**：
   - 不依赖弱优先级的 `.hidden { display: none; }` 切换图标，统一使用 `[hidden] { display: none !important; }` 或显式 `data-state` 属性。
4. **事件驱动 HUD 与界面状态栈（禁止 `rAF` 帧轮询 DOM）**：
   - 速度、圈数、Rank、金币仅在状态值变化（如速度整数跳变 `54 -> 55`）时派发事件更新视图（`game-ui-ux` 准则）；
   - 弹窗与二级菜单（主菜单 → 选人 → 规则 → 确认框）维护清晰 UI Screen Stack，栈顶独占输入焦点，暂停时确保 UI 动效使用非游戏缩放时间（unscaled time）。

### 6.2 移动端、触屏与微信小游戏真机避坑（关键适配调整）
> 实测截图均为 **1920×1080 主机横屏**，搬进移动端 H5 与 **微信小游戏** 时必须做以下 5 项适配：

1. **微信右上角原生胶囊避让（高危）**：
   - 原版在右上角放置了 `3 / 3` 圈数（`#20`）、`R Photo Mode`（`#21`）、`Sold-Out Status`（`#25`）、`(X) Reset`（`#03 #04 #15 #16`）与白线小地图（`#13 #14`）。在微信小游戏环境下，**右上角区域会被微信胶囊按钮死死遮挡**！
   - **落地修正**：动态读取 `wx.getMenuButtonBoundingClientRect()`（或 Web 端读取 `env(safe-area-inset-top/right)`），将圈数/重置/模式切换整体左移至**胶囊左侧安全区**，或把关键操作收纳到顶部居中/左下胶囊条。
2. **手柄键帽转为“触屏 + 桌面双模态控件”**：
   - 将原版 `(A)` / `(X)` / `(Y)` / `(+)` / `ZL` 黑白圆标在桌面端保留按键字母提示；在触屏设备检测下**直接放大为 `>= 44×44 CSS px` 的独立可点圆角气泡按钮**，热区间留出 `>= 8px~12px` 间隙防止误触。
   - 触控虚拟摇杆与加速充能大按键（替代 `#07 #09` 的倾斜摇杆提示）使用 Pointer Events，且必须成对绑定 `pointerup`、`pointercancel`、`lostpointercapture`、`window.blur` 与 `visibilitychange`，彻底防止切后台/通知栏下拉造成方向键或加速键“卡死”。
3. **单 WebGL 上下文与 `WASubContext` 边界（针对 `#02 #04 #15 #21` 多视窗画面）**：
   - 微信小游戏通常严格限制全局只能有 **1 个活跃 WebGL Context**！因此像 `#02`（木桌+右上实时画面框）、`#04/#15/#16`（左侧相纸对比预览）、`#25/#27`（商店 3D 商品网）中，**严禁为每个预览卡片再开副 WebGL Canvas**。正确做法是：商店/规则相纸卡片一律预先离线渲染为压缩 `.png`/`.webp` 静帧或雪碧图；仅主舞台/试衣间保留唯一主 WebGL 渲染区（必要时用 `renderer.setScissor` 单上下文分视口绘制）。
4. **包体积 `< 4.00 MB` 与声音策略**：
   - 参考本库沉淀的微信过审清单：UI 图标与底纹尽量切图合并纹理图集 / PNG 压缩，避免塞入巨型复杂 SVG；音频需设置 `obeyMuteSwitch: false` 并走 WebAudio PCM 管线确保 iOS 静音键下 UI 弹跳音效依旧清晰。
5. **最长文本与极端数字压力测试**：
   - 检查榜单昵称过长、金币突破 7 位数（参考 `#03` 的 `0,013,116`）、多语言文本长度膨胀 `+30%`（尤其左上角固定宽度斜切标签与右侧参数栏）时不换行破框、不遮邻列；所有正文字号在桌面不低于 `16px~18px`、手机端不低于 `13px~14px`。

### 6.3 与 `_nintendo_3d_vault` 已有资产的直接联动路线
- **键帽与 UI 基底控件（现成 CC0）**：直接复用 [`ui_packs_cc0.json`](./ui_packs_cc0.json) 中已索引的 Kenney 套件——特别是 **`Input Prompts`**（手柄/键鼠统一圆角黑白标，完美平替 Kirby 的 `(A)/(X)/(Y)/ZL` 体系）、**`Mobile Controls`**（触屏虚拟摇杆与大动作钮）、**`UI Pack - Adventure`**（圆润手账卡片与按钮底框）与 **`Board Game Icons`**（规则、等级、旗帜徽章）。
- **开源图标与矢量补齐**：需要更多规则/成就/道具轮廓图标时，调用 [`preprod_reference_sites.md`](./preprod_reference_sites.md) 收录的 **[Game-icons.net](https://game-icons.net/)**（4,180+）与 **[FreeGameUI](https://freegameui.net/)**（2,300+ CC0 圆润控件）。
- **字体与微交互标尺**：采用 [`preprod_reference_sites.md`](./preprod_reference_sites.md) 推荐的开源圆润字体 **`Fredoka` / `Nunito` / `M PLUS Rounded 1c` / `ZCOOL KuaiLe`**；交互弹出节奏参照 **[Transitions.dev](https://transitions.dev/)**。
- **研发工程门禁**：正式起盘新 3D 小游戏时，先将第 4 章 YAML Token 写入项目 `DESIGN.md` 并用 `npx @google/design.md lint` 检验对比度，搭配 X 书签精读整理的 **`gemini-frontend-design`** 防塑料感清单与 **`ZSeven-W/dsh-game-studio`** 的 `game_studio_playtest(platform: "wechat")` 胶囊安全区模拟器完成真机级预检（详见 [`03_gemini_antigravity_guides.md`](../05_x_bookmarks_study/03_gemini_antigravity_guides.md)）。
