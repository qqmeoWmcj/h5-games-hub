# 奶蛙版卡比飞车（Naiwa Air Riders）独立支线玩法立项蓝图

> **文件夹定位**：本目录（`06_gameplay_refs/02_air_riders_racing/`）为独立保留的 **3D 竞速 / 单键充能飞车支线玩法**，与主线探索冒险（`01_forgotten_land_adventure/`）并行隔离，可随时独立立项开工。  
> **UI 视觉圣经**：同目录 [`kirby_air_riders_ui_analysis.md`](./kirby_air_riders_ui_analysis.md)（已实测拆解 Game UI Database 原版 30 张 1920×1080 截图及全部 `DESIGN.md` Token 草案）。

---

## 一、为什么《Air Riders》机制天生适合 H5 / 微信小游戏？

1. **零门槛“自动推进 + 单键蓄力释放”核心循环**：
   - 载具自动向前滑行，玩家无需一直按死“油门键”；唯一核心动作就是 **“按住刹车蓄力（同时急转弯漂移）→ 松手爆冲（Boost）”** 与跃上跳台后的俯冲滑翔控制（原版教学 `#06`~`#09`）。
   - 映射到手机竖/横屏极其干净：**左手单指拖拽转向 + 右手拇指点击大面积圆润按压区**，一只手也能玩，完美契合休闲小游戏 30~60 秒一局的爽感节奏。
2. **三套模式可按轻重梯度分阶段落地**：
   - **低复杂度 MVP 首选 `Top Ride`（俯视微缩桌游赛道）**：固定高空斜俯视角、超紧凑 1 屏半封闭环道、单局 45 秒、Draw Call 与粒子开销最低，极易跑满 60 FPS。
   - **中复杂度经典 `Air Ride`（追尾 3D 冲刺滑翔）**：低视角追尾跟拍、跳台起飞滑翔与水面贴水白沫反馈。
   - **高耐玩拓展 `City Trial`（限时箱庭发育 + 决赛）**：60~90 秒微缩城镇捡属性强化块（对应 `#21` 暂停 9 色成长条）+ 时间一到进入单挑赛场决胜（对应 `#19 STADIUM` 转场与 `#23 TIME UP`）。

---

## 二、分阶段玩法规划与 MVP 切片设计

| 开发阶段 | 对标原版模式 | 奶蛙版本场景与核心体验 | 镜头与操控方案 | 单局时长 |
| :--- | :--- | :--- | :--- | :--- |
| **Phase 1（优先 MVP）** | **Top Ride**（`#12 #14 #18 #22`） | **荷塘微缩桌面赛道**：4 只玩具质感小青蛙踩着不同造型浮水载具在“茶杯花园 / 木桌积木 / 矿物山洞”微缩沙盘里抢道漂移、吃加速星与水泡攻击 | 固定俯视微倾镜头（FOV `28°~32°`），左手虚拟摇杆或滑屏转向 + 右单键“按住过弯蓄能 / 松手加速” | **40~50 秒**（3~4 圈） |
| **Phase 2（立体滑翔）** | **Air Ride**（`#08 #09 #10 #13 #17 #20`） | **彩虹溪流大跳台赛道**：保留高速贴地火花与橙色弹跳坡，空中向前后倾推杆控制俯冲落地增压与高空捷径 | 低仰角弹性追尾相机，速度飙升时微拉 `FOV` + 屏幕边缘速度线 + 右下物理微倾速度表（复刻 `#09`） | **60~90 秒**（2~3 圈） |
| **Phase 3（轻度发育+乱斗）** | **City Trial**（`#19 #21 #23`） | **阳光微缩池塘小镇**：限时自由乱逛撞箱子捡“极速 / 蓄力 / 滑翔 / 冲撞”等彩色属性方块，时间归零即进入“最远跳台飞跃”或“擂台相扑”决胜 | 自由转向追尾视角；中途暂停直接透明悬浮当前成长格与悬赏任务气泡（复刻 `#21`） | **90 秒发育 + 20 秒决战** |

---

## 三、奶蛙世界观载具、属性与美术映射

### 3.1 载具与手办质感设定（5 款起步）
将卡比系列的各色星形滑板转为“奶蛙玩具池塘机械/自然道具”，表面统一采用柔和渐变/低粗糙度玩具烤漆质感：
1. **奶蛙荷叶星（Leaf Star）**：均衡基础型，拐弯稳、漂移充能快；
2. **气泡快艇（Bubble Jet）**：极速最高、直线爆发强，但漂移半径大；
3. **蒲公英滑翔伞（Dandelion Wing）**：升力与空中滑翔距离极远（对应 `#12 Winged Star`），适合多跳台捷径赛道；
4. **发条竹蜻蜓 / 莲蓬铁蛙（Heavy Tank）**：起步慢但碰撞把对手撞飞掉金币，耐久高；
5. **雨滴滑水板（Dew Skim）**：水面不减速甚至自带加速轨迹与岸边浪花粒子。

### 3.2 原版 10 项属性简化为 H5“5 维直观白条”
原版 `#10 #12` 在选车页右侧展示 10 项细节参数；为了适配手机屏幕宽度不挤字，H5 版浓缩为 **5 条等宽胶囊刻度条**：
- **极速（Top Speed）**
- **爆冲（Boost / 蓄力释放爆发）**
- **过弯（Turn / 漂移灵活性）**
- **滑翔（Flight / 跳台滞空与滑行）**
- **冲撞（Power / 抗撞击与弹飞对手）**

---

## 四、UI 皮肤与动效复刻规范（直接引用本目录分析报告）

支线飞车完全照搬 [`kirby_air_riders_ui_analysis.md`](./kirby_air_riders_ui_analysis.md) 提炼的三层材质与双聚焦法则：
1. **大厅/规则/主菜单（木桌手账风）**：
   - 主菜单采用暖木桌面（`#F2CD94`）+ 斜摆纸卡 + 右上可预览赛道的木框照片墙（微信版用预渲染静图替代第二 WebGL Context）+ 一只骑着小荷叶星光标的 3D 奶蛙；
   - 局数、速度挡位、道具开关采用金属夹写字板（`#15 #16`）+ 左右对比小相纸，“一眼看懂规则”。
2. **选蛙/选车/选图/结算（竞速斜切风）**：
   - 容器统一切换 `-5°~-10°` 倾斜平行四边形与速度刺；
   - **列表亮黄条（`#FFE62E→#F5C419`） + 网格红白双边框（`#E81C0C` + `#FFFFFF`）**；
   - `P1` 恒定鲜红（`#D92B2B`）、`CPU` 恒定靛蓝（`#3C4A8A`），结算排行榜斜向排版并向左突出玩家自己的一行（复刻 `#24`）。
3. **局内 HUD 与冲线避让**：
   - 中路让出 **60%+** 视线通道；速度表固定右下并随俯冲加速产生 `-4°~+6°` 物理微倾（`#09`）；
   - 冲线 `"FINISH!"` 与 `"TIME UP!"` 采用斜抬与对角线拆分，确保最后冲线一瞬仍看清自己的奶蛙过线动作；
   - **微信右上角胶囊安全区**：原版右上角圈数 `3/3`（`#20`）与 `Reset` 按钮必须向胶囊左侧缩进，绝不贴死屏幕最右上角。

---

## 五、本库已有可直接复用的资产清单

- **水面 / 光影 / 微缩场景参考**：
  - [`01_seed_and_shaders/seeds/sloemo01__diorama.md`](../../01_seed_and_shaders/seeds/sloemo01__diorama.md) & [`norio__three-stylized-water.md`](../../01_seed_and_shaders/discovered/norio__three-stylized-water.md) & [`thaslle__stylized-water.md`](../../01_seed_and_shaders/discovered/thaslle__stylized-water.md)：风格化水波纹与岸边白沫 Shader；
  - [`01_seed_and_shaders/seeds/SahilK-027__Elemental-Serenity.md`](../../01_seed_and_shaders/seeds/SahilK-027__Elemental-Serenity.md)：柔和光线与轻量后处理调参模板。
- **CC0 3D 模组（赛道、坡道、花草与车辆参考）**：
  - [`02_3d_models_cc0/buildings_props.json`](../../02_3d_models_cc0/buildings_props.json) & [`terrain_blocks.json`](../../02_3d_models_cc0/terrain_blocks.json)：
    - `Kenney Car Kit` / `City Kit (Roads)` / `Minigolf Kit` / `Mini-Skate`（弧形弯道、跳坡、护栏参考）；
    - `KayKit - Platformer Pack` & `Kenney Platformer Kit`（色彩明快的积木拼装跳台）。
- **CC0 UI 与输入徽章**：
  - [`03_nintendo_ui_refs/ui_packs_cc0.json`](../../03_nintendo_ui_refs/ui_packs_cc0.json)：`Kenney Input Prompts`、`Kenney Mobile Controls`、`Kenney Board Game Icons`。
- **微信小游戏上线红线**：
  - 严格执行单 WebGL 上下文、`WASubContext` 适配、`< 4.00 MB` 主包与胶囊避让（完整方案见 [`03_gemini_antigravity_guides.md`](../../05_x_bookmarks_study/03_gemini_antigravity_guides.md) 第五章）。
