# 《星之卡比：探索发现》38 张高清图与 11 段视频深度剖析报告

> **采集来源**：[Kirby and the Forgotten Land | Game UI Database (`id=1390`)](https://www.gameuidatabase.com/gameData.php?id=1390)（页面 DOM 实测展示 **102 张卡片 / 92 个唯一素材**，涵盖 **8 大系统分组**、**43 种 UI Screen Type 标签**）  
> **实测样本**：用户提交的 **57 条原始链接**，经精确去重后为 **49 个唯一素材 = 38 张 16:9 静态高清图（`JPG #01`~`#38`）+ 11 段动态交互视频（`MP4 #01`~`#11`，其中 8 段被重复引用 2 次）**，全部已在浏览器内高清审阅与抽帧解码完毕  
> **核心用途**：作为 **奶蛙版 3D 动作探索小游戏（主线）** 的世界美术、镜头透视、动态 HUD 显隐、UI 视觉规范（`DESIGN.md`）与动效 Juice 工程标准

---

## 一、核心结论：《探索发现》vs《Air Riders》两套任天堂美学的本质差异

同样出自任天堂与 HAL 阵营，主线探索（《探索发现》）与竞速飞车（《Air Riders》）虽然共享“高饱和手办/粘土质感 + 强对比描边”基因，但服务不同玩法，其 **3D 镜头、场景结构与 UI 皮肤呈现系统级分化**：

| 对比维度 | 主线：《探索发现》（3D 箱庭动作探索） | 支线：《Air Riders》（单键竞速飞车） | 奶蛙 H5 立项启示 |
| :--- | :--- | :--- | :--- |
| **3D 空间与氛围** | **自然侵占废墟箱庭**：苔藓覆满混凝土高楼、购物中心、铁艺商店，配明亮日光与软阴影，整体温暖治愈（`#01 #03 #11 #26 #34`） | **纯净高张力舞台/赛道**：流光透视地板、炫光竞技场、产品白棚调色间或宽敞自然赛道（`#08 #10 #28 #29`） | **主线主攻“可漫游微缩废墟+绿植小镇”**；支线赛车用紧凑高对比循环跑道 |
| **默认镜头透视** | **30°~45° 抬高半固定斜俯角**跟拍箱庭动线（Boss 战/对话切低仰角），避免频繁转视角眩晕（`#11 #26 #28 #34`） | 追尾低仰角高速视角或 `Top Ride` 垂直俯视视角，速度计随俯冲倾斜（`#09 #12`） | 手机 H5 主线强烈推荐采用《探索发现》**半固定微斜俯角相机**，单指移动绝不迷失方向 |
| **UI 几何与容器气质** | **圆润亲和气泡与手绘刷漆**：大圆角药丸/胶囊（仅微斜 2°~4°）、内部斜纹+波点+星星暗纹、粗手绘刷漆横幅+紫黄三角旗（`#02 #04 #11 #13`） | **三态材质切换 + 尖刺斜切**：桌面手账（暖木+写字板）、竞速 `-5°~-10°` 锐角平行四边形与漫画速度刺（`#02 #10 #15 #24`） | 主线选**大圆角软萌胶囊 + 手绘感区域牌**；飞车保留**斜切锋利速度线**以区分产品气质 |
| **HUD 显隐策略** | **高度克制的动态按需显隐**：自由逛图时几乎零 HUD；受击/战斗才亮左上血条，靠近机关才于 3D 头顶挂 `(A)/(B)` 气泡（`#26 #30 #34`） | **常驻四角竞速仪表**：速度表、圈数、小地图、名次实时高亮占位（`#08 #20 #22`） | 竖屏/小屏 H5 主线务必学《探索发现》**平时隐掉血条币数**，把屏幕全让给 3D 场景与角色 |
| **核心高亮聚焦法则** | **红粉高亮 + 两侧双白星**：聚焦按钮转为猩红/洋红（`#C94053`）配两颗白色小星+扫光，网格采用粗红圆角框（`#01 #08 #09`、`MP4 #04 #10`） | **列表亮黄条 + 网格红白双框**：条状列表用亮黄黑脊（`#FFE62E`），卡片网格用红白双外框（`#03 #15 #25`） | 主线采用**珊瑚粉红焦点+双白星+白色扫光**，更契合可爱奶蛙探险调性 |

---

## 二、游戏元信息与全部 49 个唯一素材全量索引表

### 2.1 游戏基础信息（实测自页面 DOM）
- **游戏名称**：Kirby and the Forgotten Land（2022）
- **平台 / 类型**：Console & PC（Switch / WiiU） / **Platformer**
- **特征标签**：`Gamepad`、`Widescreen`、`3D Stylized`、`Third Person`、`Cartoon`、`Art & Vector`、`Flat-Textured`
- **全站结构**：8 大分组（`G1` Title and Settings、`G2` Modals and Text、`G3` Game States、`G4` Stats and Resources、`G5` Information & Extras、`G6` Meta-Game Features、`G7` HUD and Overlays、`G8` Uncategorised），共 43 个 Screen Type 标签。

### 2.2 38 张静态截图索引（`JPG #01` ~ `JPG #38`）

| 编号 | 原图链接 | DOM 分组与标签 | 实测核心界面 / 场景亮点 |
| :---: | :--- | :--- | :--- |
| **JPG #01** | [12222022-105810-97939.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land12222022-105810-97939.jpg) | `Title Screen` / `Mode & Screen Select` | 废墟高楼与小镇全景为底，左Logo，右 `File 1` + 3 枚微斜药丸（聚焦红底双白星 `Continue`） |
| **JPG #02** | [03302022-085807-54873.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land03302022-085807-54873.jpg) | `Difficulty` | `Select a Difficulty`：两枚斜纹网点正圆徽章（洋红 `Wild Mode` vs 青绿 `Spring-Breeze Mode`）带深青硬影 |
| **JPG #03** | [03302022-085808-74689.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land03302022-085808-74689.jpg) | `Dialogue & Speech` | 初遇艾菲灵：绿地废墟虚化背景，底端斜纹三角波点胶囊框带青边（呼应艾菲灵）与红名牌 |
| **JPG #04** | [03302022-085815-20152.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land03302022-085815-20152.jpg) | `Dialogue & Speech` | 武器店进化对话：背景 3 尊能力雕像，白+明黄描边长胶囊，关键词 `Chakram Cutter` 橙红高亮 |
| **JPG #05** | [03302022-085812-16401.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land03302022-085812-16401.jpg) | `Modal: Info & Tutorial` | 图鉴解锁提示：鸟瞰海湾草地微缩建筑，底置黄白边提示框，中悬红边圆气泡 `Downtown Grassland` |
| **JPG #06** | [03302022-085812-2339.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land03302022-085812-2339.jpg) | `Modal: Info & Tutorial` | 宝藏之路解锁：高空俯瞰海岸小岛裂开青绿发光星裂隙，底部绿灰斜向渐变大弹窗提示 |
| **JPG #07** | [12222022-105811-1158.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land12222022-105811-1158.jpg) | `Modal: Info & Tutorial` | 礼物码提示：举星标礼物袋近景，底置半透明几何纹胶囊，`FIRSTPASSWORD` 橙色大写突出 |
| **JPG #08** | [03302022-085807-90172.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land03302022-085807-90172.jpg) | `Modal: Option & Menu` | 联网确认弹窗：黄边超椭圆白卡顶嵌 3D 蓝地球与卡比徽标，下方立体带厚底边 `Use` 按钮 |
| **JPG #09** | [12222022-105811-27040.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land12222022-105811-27040.jpg) | `Modal: Option & Menu` | 快递屋对话选择：过肩木台暖日光斑，对话框内直接嵌套 `Cancel` / `Use` 立体胶囊选项 |
| **JPG #10** | [03302022-085814-35222.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land03302022-085814-35222.jpg) | `Character Intro` | Boss 登场特写：上下电影黑边+低仰角强逆光棕榈废墟广场，切角猩红粗体 3D 硬挤出字 `Gorimondo` |
| **JPG #11** | [03302022-085809-43131.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land03302022-085809-43131.jpg) | `Level Select: World Map` | 世界地图 `Natural Plains 0/46`：虚焦海湾废墟，尖尾红边圆气泡实时预演+绿刷漆横幅+三角彩旗 |
| **JPG #12** | [03302022-085813-13115.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land03302022-085813-13115.jpg) | `Level Select: World Map` | 世界地图 `24/46` 进至购物中心与紫链锁山门，展现进度视觉解锁变化与双右上图标 |
| **JPG #13** | [03302022-085813-25126.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land03302022-085813-25126.jpg) | `Stage/Level Select` | 4 大关卡 `2×2` 错位卡片网：普通绿框、选中卡切换为红笔刷横幅+红晕外框并放大 |
| **JPG #14** | [03302022-085813-79422.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land03302022-085813-79422.jpg) | `Stage/Level Select` | 宝藏之路列表：左绿边大星底框（含等宽目标时间），右斜排胶囊列表（选中变深蓝斜切条） |
| **JPG #15** | [03302022-085810-59811.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land03302022-085810-59811.jpg) | `Pre-Game & Lobby` | 出发前任务预览：巨型黄传送星前探头微笑，右斜倾叠放 5 枚隐藏任务白条与红底 `Start` |
| **JPG #16** | [03302022-085812-38791.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land03302022-085812-38791.jpg) | `Pre-Game & Lobby` | 宝藏之路发车页：左绿边大星底框+银白规则条，呈现未完成时间占位 `--:--.--` 与目标时限 |
| **JPG #17** | [03302022-085815-16666.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land03302022-085815-16666.jpg) | `Stage Intro` | `Waddle Dee Town` 2D 矢量插画徽章过场：暖黄底斜纹圆暗纹 + 正圆剪影 + 双折弧形丝带 |
| **JPG #18** | [03302022-085815-95932.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land03302022-085815-95932.jpg) | `Inventory: Inspect Item` | 进化查看：奶黄面板+顶槽指向尖尾，左圆窗示 3D 雕像、右虚线框示两项分格属性与说明 |
| **JPG #19** | [03302022-085815-66690.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land03302022-085815-66690.jpg) | `Buying & Trading: Browsing` | 武器店内实景浏览：极简角落 HUD + 3D 雕像/店员头顶悬浮高对比 `A` / `...` 气泡引导互动 |
| **JPG #20** | [12222022-105811-64515.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land12222022-105811-64515.jpg) | `Buying & Trading: Browsing` | 咖啡店买零食：居中黄边胶囊气泡配蛋糕插画 `Car-Mouth Cake 20` + 店内实体黑板红圈选中 |
| **JPG #21** | [03302022-085812-7229.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land03302022-085812-7229.jpg) | `Results Screen` / `Rewards` | `Stage Cleared!` 结算：左角色群腾空欢呼，右 5 枚阶梯斜纹胶囊任务条与 `NEW! BEST 186` |
| **JPG #22** | [03302022-085815-22152.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land03302022-085815-22152.jpg) | `Upgrade: Inspect & Confirm` | 设计图升级确认：`Volcano Fire Blueprint`，奶黄横幅左展示设计图 3D 模型、右列材料与金黄确认钮 |
| **JPG #23** | [03302022-085814-32213.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land03302022-085814-32213.jpg) | `3D Model Viewer` | 手办 3D 鉴赏：木纹台面 2 星蓝车模型，背景巨大虚化卡比注视，仅左下极简旋转/缩放提示 |
| **JPG #24** | [03302022-085811-4672.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land03302022-085811-4672.jpg) | `Crates & Boosters: Reveal` | 扭蛋开启瞬态：零文字纯净特写，半透明青黄扭蛋悬空爆开露出手办与说明书 |
| **JPG #25** | [03302022-085811-39567.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land03302022-085811-39567.jpg) | `Crates & Boosters: Prizes` | 扭蛋奖品揭晓：左上斜倾 `Vol. 1` 标，全宽奶黄对角金边斜纹横幅展示 3 星绿座废墟招牌手办 |
| **JPG #26** | [03302022-085812-40255.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land03302022-085812-40255.jpg) | `Player Vitals` | 管道废墟探索 HUD：左上 `Fire`+粉血条，右上币 `598`，宝箱顶悬灰透明 `(A) Open` 气泡带红尖角 |
| **JPG #27** | [03302022-085810-42008.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land03302022-085810-42008.jpg) | `Enemy Health & Damage` | 公园草坪中 Boss `Wild Edge`：自动隐去左/上常规 HUD，仅右下微斜亮紫 Boss 长条血槽 |
| **JPG #28** | [03302022-085814-25009.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land03302022-085814-25009.jpg) | `Enemy Health & Damage` | 商场高斜俯视地毯擂台 `Wild Frosty`：左上粉血条与右下紫 Boss 血条对角分布，中心极通透 |
| **JPG #29** | [03302022-085814-84265.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land03302022-085814-84265.jpg) | `Enemy Health & Damage` | 巨猩 Boss 低仰角特写：`Gorimondo` 紫血槽末尾显示约 6% **橙色掉血延迟缓冲段**，打击反馈极强 |
| **JPG #30** | [03302022-085808-76959.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land03302022-085808-76959.jpg) | `Notification: Tutorials & Hints` | 森林迷雾悬崖探索：常规血条隐藏，仅右下挂透明无粗框圆角画中画（PiP）演示 `(B) Inhale` |
| **JPG #31** | [03302022-085808-17831.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land03302022-085808-17831.jpg) | `Notification: Tutorials & Hints` | 城市废墟广场教学：右下 PiP 切换为举剑卡比跳斩与星粒示范，下方紧凑挂 `(B) Inhale` |
| **JPG #32** | [03302022-085814-94268.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land03302022-085814-94268.jpg) | `Notification: Unlocks & Achievements` | 废弃商场内支线进度弹窗：右下黄框奶白斜尾横幅提示 `Eat 4 Doughnuts (2/4)` |
| **JPG #33** | [03302022-085812-86342.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land03302022-085812-86342.jpg) | `Clock & Timer` | 宝藏之路限时战：顶中红白 `02:06.06` 等宽计时牌 + 下悬 5 枚菱形收集槽（亮橙已集 1 枚） |
| **JPG #34** | [03302022-085808-52355.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land03302022-085808-52355.jpg) | `Button Prompts (Contextual)` | 海岸草坡触发汽车塞满嘴：纯净画面仅在蓝色旧车顶悬灰透白边 `(B) Mouthful` 红尖尾气泡 |
| **JPG #35** | [03302022-085808-90983.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land03302022-085808-90983.jpg) | `Controls Reference` | 破败咖啡厅内驾车形态 `Car Mouth`：中下无底框纯白投影操作提示 `(A) Jump` / `(B) Turbo Dash` |
| **JPG #36** | [03302022-085809-77370.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land03302022-085809-77370.jpg) | `Button Prompts (Contextual)` | 空地传送星前：星上浮粉红 `NEW!` + `To World Map` 奶白胶囊；NPC 头上挂橙白 `... (A)` 气泡 |
| **JPG #37** | [12222022-105812-88422.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land12222022-105812-88422.jpg) | `Uncategorised`（无标签） | 咖啡店打工限时小游戏：顶满宽绿进度条+计时 `17`，左下虚线白框 `P1 1000`，中央绿边出餐剪影提示 |
| **JPG #38** | [12222022-105812-64792.jpg](https://www.gameuidatabase.com/uploads/Kirby-and-the-Forgotten-Land12222022-105812-64792.jpg) | `Uncategorised`（无标签） | 咖啡店打工后续帧：右上倒计时隐去、分数跳至 `1550`，点餐客头顶浮出实物番茄思考气泡 |

### 2.3 11 段动态交互视频索引（`MP4 #01` ~ `MP4 #11`，含重复归并标注）

| 编号 | 原视频链接 | 原始列表出现次数 | DOM 分组与标签 | 视频演示核心流程 |
| :---: | :--- | :---: | :--- | :--- |
| **MP4 #01** | [07172024-025811-23023.mp4](https://www.gameuidatabase.com/uploads/video/Kirby-and-the-Forgotten-Land07172024-025811-23023.mp4) | 2 次 | `Title Screen` / `Load/Save` / `Modal` | 蓝天粒子飞行 → 小镇俯瞰主标题淡入 → 右侧存档槽 → 模糊背景毛玻璃 `Play` 确认弹框 |
| **MP4 #02** | [07172024-025811-9739.mp4](https://www.gameuidatabase.com/uploads/video/Kirby-and-the-Forgotten-Land07172024-025811-9739.mp4) | 2 次 | `Pause` / `Difficulty` | 暂停页阶梯胶囊菜单 + 右上进展圆环 → 切换至全宽斜纹难度选择页与返回状态重焦 |
| **MP4 #03** | [07172024-025811-16858.mp4](https://www.gameuidatabase.com/uploads/video/Kirby-and-the-Forgotten-Land07172024-025811-16858.mp4) | 2 次 | `Dialogue & Speech` / `Button Prompts` | 草地艾菲灵 `...(A)` 气泡触发 → 镜头推近景深虚化 + 底部青边对话框展开与收起 |
| **MP4 #04** | [07172024-025811-15592.mp4](https://www.gameuidatabase.com/uploads/video/Kirby-and-the-Forgotten-Land07172024-025811-15592.mp4) | 2 次 | `Dialogue Choice` / `Button Prompts` | NPC 对话打字机展开 → 底端嵌出 `Cancel`/`Listen` 二选一 → 确认时触发斜向白光扫掠 |
| **MP4 #05** | [07172024-025811-8614.mp4](https://www.gameuidatabase.com/uploads/video/Kirby-and-the-Forgotten-Land07172024-025811-8614.mp4) | 2 次 | `World Map` / `Stage Intro` | 3D 大地图气泡悬停 → 标志性黄色五角星 Iris 缩放遮罩转场 → 星尘飞溅降落小镇 |
| **MP4 #06** | [07172024-025811-6119.mp4](https://www.gameuidatabase.com/uploads/video/Kirby-and-the-Forgotten-Land07172024-025811-6119.mp4) | 2 次 | `World Map` / `Pre-Game` / `Game State` | 游乐园大地图 → 紫粉星形空间裂缝与角色同框转场 → 宝藏之路顶置计时器与大字 `Ready` |
| **MP4 #07** | [07172024-025811-20225.mp4](https://www.gameuidatabase.com/uploads/video/Kirby-and-the-Forgotten-Land07172024-025811-20225.mp4) | 1 次 | `Stage Intro` | 小镇星台爆发粒子 → 橄榄绿水彩风 `Natural Plains` 主题插卡 → 3D 航拍地图降临 |
| **MP4 #08** | [07172024-025811-16276.mp4](https://www.gameuidatabase.com/uploads/video/Kirby-and-the-Forgotten-Land07172024-025811-16276.mp4) | 2 次 | `Player Vitals` / `Failure` / `Loading` | 限时残血锤击Boss → 纯黑聚光灯 `Failed...` 与 `Retry` → 品红底放射速度线旋转绿星加载 |
| **MP4 #09** | [07172024-025811-23101.mp4](https://www.gameuidatabase.com/uploads/video/Kirby-and-the-Forgotten-Land07172024-025811-23101.mp4) | 2 次 | `Level Complete` / `Results` / `Prizes` | 自动售货机金球冲线 → `Stage Cleared!` 欢呼与阶梯任务表 `+50` 币 → 光柱旋转扭蛋开奖 |
| **MP4 #10** | [07172024-025811-19708.mp4](https://www.gameuidatabase.com/uploads/video/Kirby-and-the-Forgotten-Land07172024-025811-19708.mp4) | 1 次 | `Collectables Menu` / `Viewer` | `Figure Collection (19/79)` 10×4 图鉴红框跳动聚焦 → 联动单品淡黄横幅 3D 端详查看器 |
| **MP4 #11** | [07172024-025811-16261.mp4](https://www.gameuidatabase.com/uploads/video/Kirby-and-the-Forgotten-Land07172024-025811-16261.mp4) | 1 次 | `Crates Purchase/Reveal/Prizes` | 城镇砖墙扭蛋机前 `(A)` 气泡交互 → 虚化背景铺星纹横幅，台座居中依次旋转揭晓奖品 |

---

## 三、3D 箱庭场景美术、光影材质、半固定镜头与玩法循环拆解

### 3.1 核心视觉配方：“自然植被侵占的微缩文明废墟”
从 `JPG #01, #03, #05, #11, #19, #26, #31, #34` 可清晰归纳其场景营造的四大支柱：
1. **现代遗迹去写实化（Toy-ified Ruins）**：水泥高楼、商场立面、老旧生锈汽车（`#34`）、自动扶梯与餐椅（`#32`）、咖啡黑白方格地砖（`#35`）、混凝土排水井（`#26`）全部采用倒角粗钝建模与平涂软高光，消除写实游戏的锐利脏破感；
2. **高饱和自然色大面积对冲冷灰建筑**：鲜绿苔藓与蓬松球冠树（`#52D04E`~`#5CA838`）包裹灰墙水泥，配上晴空蓝（`#2D7BE0`）、暖黄商店木柜（`#B57335`）和粉色主角（`#FF7396`），让废墟呈现“春天野餐般的生机”；
3. **高色温日光 + 柔和软影 + 浅景深移轴感**：远景高楼群与近处树篱之间施加温和景深虚化（`#03, #05, #11, #19`），角色与机关落地保留明确柔和投影，增强微缩沙盘的“可摸手办感”。

### 3.2 半固定视角与 3D 箱庭防迷路动线系统
为了让全年龄玩家在立体 3D 关卡里不用一直手动转镜头也能精准跳跃与找路，实测画面反复出现 4 种空间导引：
- **抬高斜俯角半固定相机（`30°~45°`）**：常态推图始终把前景通道与高台落点同时框进视野（`#26, #28, #30, #34`），仅 Boss 巨物登场或对峙切换超低仰角（`#10, #29`）营造压迫感。
- **材质明度差划分主路**：踩实泥路/木桥/地砖线条天然与周围厚绿草丛拉出明暗对比，远端再竖立 LED 方向牌（`#26` 右箭标）或发光星门引导视线终点（`#36`）。
- **大地图实景气泡（`#11 #12`）与空间裂缝强锚点（`#06`）**：俯瞰世界地图用点状虚线连接点位，用青绿发光五角星裂缝和紫色铁链大门作为下一阶段的宏观悬念标识。
- **局部空间气泡代替全屏指南针**：只有在距离 NPC、宝箱或汽车可吞入范围内时，物体正上方才弹出尖角指向目标的 `(A)`/`(B)` 小胶囊（`#19, #26, #34, #36`）。

### 3.3 《探索发现》三层玩法闭环（适合改造成 H5 长留存结构）
1. **单局 3D 箱庭关卡（探索 + 隐藏使命 + 能力解谜）**：每关除主线终点外均埋入 `Missions` 支线清单（`#15, #21`：如救出隐藏伙伴、点亮 4 盏灯、撕掉通缉令、吃 4 个甜甜圈 `#32`），刺激玩家反复扫图。
2. **多维度限时挑战与“塞满嘴”奇幻变形**：`Treasure Road`（`#14, #16, #33`）将单种能力剥离为 1~2 分钟纯机制极限计时关（配合菱形进度槽）；`Mouthful Mode`（`#34, #35`）则把路边大物件变成临时载具形态，解决传统平台跳跃后期套路单一的问题。
3. **城镇据点重建与手办扭蛋收集长线**：每关救出的人员累积推进小镇建筑解锁（`#05, #17, #20, #37`），解锁武器进化工坊（收集设计图 `Blueprint` + 星币 + 稀有石升级能力分支，见 `#18, #22`）、咖啡厅回复道具与打工小游戏（`#20, #37, #38`），以及扭蛋机与 79+ 手办图鉴陈列（`#23~#25`, `MP4 #10, #11`）。

---

## 四、分场景 UI 与 HUD 深度剖析

1. **标题与模式设置（`JPG #01, #02, #08`, `MP4 #01, #02`）**：
   - 主屏无任何杂乱信息框，右侧仅浮出微倾斜的灰绿斜纹胶囊（`#01`），选中态转为正红+左右各悬一枚小白星；
   - 难度与联网弹窗采用纯浅灰铺斜纹圆+五角星底层（`#02, #08`），所有弹窗和按钮底部统一拖出一块深青绿（`#1E444D`）厚重立体硬阴影，极度玩具贴纸化。
2. **大地图与关卡选择（`JPG #11~#16`, `MP4 #05~#07`）**：
   - 世界总图（`#11 #12`）将小地图缩进大地图本身，点击关卡直接在上空悬出一枚带尖尾的红色描边圆气泡实时播放关内实机画面；下方叠加野性粗犷的刷漆绿横幅（`#6E8A28`）配紫黄小三角彩旗；
   - 切换为关卡卡片阵（`#13`）后背景自动高斯虚化；`Treasure Road` 子列表（`#14 #16`）统一使用斜倾绿色描边巨星底盘+高对比等宽目标计时 `00:45.00`。
3. **对话与弹窗系统（`JPG #03~#09`, `MP4 #03, #04`）**：
   - 底部通栏大胶囊内部一律铺低透明度 **斜线 + 半调圆点** 底纹，外嵌双层实心描边：通用/城镇信息用 **白+金黄**（`#F2C82E`），艾菲灵相关用 **白+青绿**（`#42B8B8`），武器商店用 **白+暖黄**（`#F0CE32`）——靠边框微调暗示语境；
   - 选项确认可直接内嵌于对话底胶囊内部（`#09` `Cancel / Use`），免除连续弹两层窗口的割裂感。
4. **局内动态按需显隐 HUD（`JPG #26~#36`, `MP4 #08`）**：
   - **平时 0 干扰**：`#30, #31, #34` 连左上血条和右上星币都收起；
   - **战时与收集渐显**：`#26, #28, #29` 展示左上能力+粉红胶囊血条、右上微斜灰胶囊币/石计数（带投影等宽斜字）；Boss 战在右下角展开略向上斜的紫色长血槽，`#29` 可观察到**紫实血 + 约 6% 橙色掉血延迟缓冲段（Damage Lag Bar）**；
   - **嵌入式小窗与轻提示**：教学不打断玩家操作，只在右下角挂一张圆角 16:9 棋盘格动态小窗（`#30 #31`）；支线目标达成仅右下短促滑出奶白黄框胶囊（`#32` `Eat 4 Doughnuts (2/4)`）；临时变形操作提示（`#35`）直接脱去背景盒，用白字投影居中贴底。
5. **结算、商店、升级与收集图鉴（`JPG #18~#25, #37~#38`, `MP4 #09~#11`）**：
   - 结算清单（`#21`）用向右阶梯式缩进的 5 枚斜纹白胶囊条展现，首行或新达成高亮黄框配红标 `NEW! BEST 186`；
   - 进化对比与扭蛋陈列（`#18, #22, #25`, `MP4 #10, #11`）大面积运用温暖奶油黄（`#FFF3C4` / `#FFF7D6`）配深咖啡棕字（`#593818`），商品/能力图用绿色带星台座承载，直观建立“手办陈列柜”心智模型。

---

## 五、11 段 `.mp4` UI 动效与 Juice 配方表（直接指导 H5 实现）

| 动效技法 | 实测视频来源 | 关键帧节奏与表现 | Three.js + H5 前端复刻建议 |
| :--- | :--- | :--- | :--- |
| **1. 五角星 Iris 全屏遮罩转场** | `MP4 #05` | 大地图确认后，黄色五角星纹遮罩由外向内急缩套住卡比再瞬间撑开，衔接城镇降临并爆星粒 | 用 CSS `clip-path` / 全屏 SVG `path` scale `180% -> 0% -> 180%`（`320ms`）遮挡 Three.js 场景销毁与新场景首帧挂载 |
| **2. 聚焦双白星 + 斜向白色扫光** | `MP4 #01 #02 #04` | 按钮聚焦时横向放大且左右端各亮出小白五角星；按下确认键瞬间表面高速掠过一条倾斜白光带 | 为聚焦按钮挂载伪元素 `::after` 斜向透明白渐变条，点击触发 `translateX(-120% -> 220%)` (`200ms ease-out`) |
| **3. 景深虚化层级弹窗呼出** | `MP4 #01 #03 #11` | 进入存档确认、NPC 对话或扭蛋开箱时，底层 3D 城镇在约 200ms 内实时模糊退后，前景纯圆角胶囊弹性弹出 | 对主渲染容器之外的固定模糊层或后处理 `Bokeh/Blur` 降采样开关配合前景 `scale(0.92 -> 1.02 -> 1)` 阻尼弹入（避开原生 `<dialog>` 动画防 Chromium 闪烁） |
| **4. 空间气泡 → 推镜对话框无缝接力** | `MP4 #03` | 世界 3D 头顶 `(A)` 气泡按键后立刻隐去，相机平滑推近角色并锁定浅景深，同步底部弹出主题框 | Three.js `camera.position.lerp`（`280ms`）衔接 HUD 底部栏 `translateY(24px -> 0)`，完成对话瞬间同步反向复位 |
| **5. 空间裂缝过渡与透明大字 `Ready`** | `MP4 #06 #07` | 选关先出近景角色与紫星裂缝/水彩主题插卡（停留 ~1.5s），入场中央挂极低不透明度粗白描边 `Ready` + 星尘爆发 | 在异步加载关卡 `.glb` 期间用 2D 水彩主题标题卡缓冲，就绪瞬间用超大描边 `Ready` 渐隐+放行操作 |
| **6. 阶梯任务入场与 `+50` 上浮递增** | `MP4 #09` | 结算画面右侧 5 枚任务胶囊依次阶梯滑入，星币数量呈 `+50` 飘字并连续滚动累加 | CSS `animation-delay` 错峰 `50ms/行` 滑入（遵守 `reduced-motion`），数字用 `requestAnimationFrame` `400ms` 线性跳数配 `tabular-nums` |
| **7. Boss 血条橙色残影延迟消退** | `JPG #29`、`MP4 #08` | 重击后紫色当前血量瞬减，而减掉那段以亮橙色滞留约 `350ms` 后才平滑收缩追齐 | 血槽底垫双层 `div`：前景紫条 `120ms` 快收，背景橙条延迟 `280ms` 后以 `400ms` 慢缩 |
| **8. 失败纯黑聚光灯与品红轻加载** | `MP4 #08` | 倒地瞬间画面拉黑只留主角和居中水平线挟渐变 `Failed...`；点击 `Retry` 即刻切至亮品红旋转绿星配放射线 | 失败不打击情绪：快速出居中双白选项条（聚焦白底红框）；重开页切高明度主题色+旋转星掩盖重载 |

---

## 六、可迁移 `DESIGN.md` YAML Token 草案（主线探索发现专用皮肤）

本草案符合 [`google-labs-code/design.md`](https://github.com/google-labs-code/design.md) 单事实来源规范，未出现重复顶级键，可直接配合 `npx @google/design.md lint` 检查对比度：

```yaml
---
# 《奶蛙：探索发现》3D 箱庭动作冒险（主线）DESIGN.md Token 草案
colors:
  world-atmosphere:
    sky-daylight: "#2D7BE0"
    moss-grass-bright: "#5EC43B"
    moss-grass-deep: "#3D7A2A"
    ruin-concrete: "#5D6C6B"
    ruin-warm-stone: "#8E8573"
    town-wood-warm: "#B57335"
    rift-cyan-glow: "#62DFCC"
  surfaces:
    modal-cream-light: "#FFF7D6"
    modal-cream-panel: "#FDF2B8"
    modal-olive-mist: "#C8C9B6D9"
    hud-slate-capsule: "#4D4642D9"
    prompt-charcoal: "#636262D9"
    pattern-card-white: "#F9FAFA"
    boss-track-dark: "#18141E"
  borders-and-strokes:
    outline-white: "#FFFFFF"
    outline-amber-gold: "#F2C82E"
    outline-companion-teal: "#42B8B8"
    outline-danger-pink: "#D94456"
    shadow-deep-teal: "#18474D"
    banner-brush-green: "#6E8A28"
    banner-ribbon-brown: "#99481B"
  text:
    ink-on-cream: "#593818"
    ink-on-light: "#3D5961"
    ink-muted: "#4A4E54"
    ink-inverse: "#FFFFFF"
    highlight-keyword-orange: "#E35B2B"
  focus-and-status:
    focus-coral-red: "#C94053"
    focus-pink-star: "#FFFFFF"
    select-blue-deep: "#122794"
    player-hp-pink: "#EC5B83"
    boss-hp-purple: "#C93BE7"
    boss-lag-orange: "#F58B2B"
    star-coin-gold: "#F9C93A"
    confirm-gold-btn: "#F9C94A"
    disabled-gray: "#B8BEC299"
shapes:
  radius:
    full-pill: "9999px"
    modal-super-capsule: "28px"
    pip-tutorial: "14px"
    small-badge: "10px"
  skew:
    hud-corner-subtle: "-3deg"
    mission-stair-pill: "-4deg"
  border:
    outer-ring: "3.5px"
    inner-ring: "2px"
    shadow-offset-y: "4px"
typography:
  font-display: "'Fredoka', 'ZCOOL KuaiLe', system-ui, sans-serif"
  font-body: "'Nunito', 'PingFang SC', 'Microsoft YaHei', sans-serif"
  size-hero-banner: "34px"
  size-dialog-body: "18px"
  size-hud-counter: "20px"
  size-hint-chip: "14px"
motion:
  duration-pop: "180ms"
  duration-iris-wipe: "320ms"
  duration-camera-lerp: "280ms"
  easing-bouncy: "cubic-bezier(0.22, 1.32, 0.36, 1)"
  easing-smooth: "cubic-bezier(0.22, 1, 0.36, 1)"
---
```

### 6.1 实操设计铁律（防跑偏）
1. **斜纹 + 波点材质底纹**：所有主菜单胶囊、对话框与开奖横幅内部，用极轻透明的 CSS `repeating-linear-gradient(135deg, ...)` + 稀疏星星点缀（透明度 `<= 6%`）消除纯色面板的“网页塑料感”。
2. **主题边框色代替多余图标**：借用 `#03 #04 #06` 经验——系统教程弹窗镶金黄框、伙伴对话镶青绿框、商城/咖啡店镶暖黄框，靠 `3.5px` 边框色切换即可建立强语境辨识。
3. **动态显隐阈值纪律**：常规探索态默认隐去生命值条与星币数字；仅在进入危险区/战斗/拾取/血量变化时触发淡入，静止满血脱离战斗 `3~4` 秒后优雅收起。
4. **必须启用 `tabular-nums` 与粗描边**：所有计时（`02:06.06`）、星币（`1883`）、任务分数（`1/4`、`19/79`）严禁宽高抖动；所有贴在 3D 草地或天空上的白字均强制加青黑硬影 `text-shadow: 0 2px 0 #18474D`。
