# 奶蛙版《探索发现》（Naiwa in the Forgotten Pond）主线 3D H5 立项蓝图

> **文件夹定位**：本目录（`06_gameplay_refs/01_forgotten_land_adventure/`）为主线 **3D 箱庭动作探索冒险** 策划与视觉研发总枢纽。  
> **基准参考研究**：同目录 [`kirby_forgotten_land_analysis.md`](./kirby_forgotten_land_analysis.md)（已实测拆解 38 张 16:9 高清图 + 11 段 `.mp4` 交互动效）。

---

## 一、奶蛙主线核心定位：把《探索发现》装进 2~3 分钟一关的 H5 箱庭

《探索发现》之所以是 **最适合改造成“奶蛙 3D H5 小游戏主线”** 的蓝本，在于它用最友好的立体箱庭结构解决了手机 3D 动作游戏三大痛点：
1. **半固定斜俯视角 = 零 3D 眩晕**：采用 `32°~38°` 抬高俯角弹性跟拍（`FOV 28°~34°`），玩家只需关心“往哪走、怎么跳、用啥帽饰解谜”，无需右手一直搓视角（仅关键拐角平滑 lerp 机位）。
2. **短局线形箱庭 + 明确支线目标 = 极适合碎片时间**：每关 2~3 分钟即可通关，并在过程中嵌入 **3~5 个清晰小使命**（对应原版 `JPG #15 #21` 的阶梯任务条，如“救出 3 只被困小青蛙”“踩亮 3 盏荷叶灯”“发现秘密屋”），鼓励单关重玩而不逼肝。
3. **小镇重建 + 手办扭蛋收藏 = 极强长留存闭环**：局外返回 **“奶蛙小镇”**（对应 `Waddle Dee Town`），消耗关卡露珠星币与稀有宝石解锁咖啡店、帽饰升级铺与扭蛋收集台（对应 `JPG #05 #20 #23 #25`，`MP4 #10 #11`）。

---

## 二、奶蛙版核心玩法拆解（垂直切片 Vertical Slice 设计）

### 2.1 主角“奶蛙”基础动作与双键极简操控
针对 PC 键盘与手机 H5/微信小游戏触控，将原版主机手柄浓缩为 **“左方向 + 右 2 大按键（跳/浮空 & 舌头/技能）”**：

| 交互输入 | 原版《探索发现》对照 | 奶蛙 H5 版动作语义 |
| :--- | :--- | :--- |
| **左半屏浮动摇杆 / `WASD`** | 3D 箱庭自由走位 | 奶蛙 Q 弹小跑与空中微调落点（配脚下圆形接触阴影准确看准落脚处） |
| **右下主钮 A（`Space`）** | 跳跃 + 多段浮空漂浮 | 短按跳跃（落地触发 Squash & Stretch 挤压弹跳）；空中长按充气鼓腮帮缓慢飘浮滑翔 |
| **右下主钮 B（`J` / 点击）** | 吸入 / 吐出星星 / 能力攻击 | **无帽饰**：伸出弹性粉红蛙舌将面前小怪/木箱拉入口中吞下或吐出星弹撞击机关；**有帽饰**：释放对应帽子技能 |
| **局部气泡按钮 `(吞入/互动)`** | `JPG #26 #34` 世界空间投影气泡 | 仅当奶蛙靠近宝箱、NPC 或大型“塞满嘴玩具”时，物体正上方弹出浮窗气泡，点击屏幕气泡或按互动键触发 |

### 2.2 奶蛙特色机制：“3 款高频帽子能力”+“2 款塞满嘴变形”
首版 Vertical Slice 不贪大求全，先做透最具趣味互动解谜感的核心组合：
- **3 款进化帽饰**（可在小镇工坊用星币+稀有石进化强化，对应 `JPG #18 #22`）：
  1. **荷叶剑士帽（对应 `Sword`）**：向前三连叶刃挥斩，砍断藤蔓路障（接露珠宝箱）；
  2. **泡泡喷射帽（对应 `Fire/Ranger` 机制变形）**：喷射高弹力七彩水泡，熄灭路上火焰陷阱、击打远处标靶开关；
  3. **睡莲重锤帽（对应 `Hammer`）**：蓄力重锤砸下机关木桩、震碎裂纹石墙开启隐藏捷径。
- **2 款“塞满嘴变形（Mouthful Mode）”解谜**（对应 `JPG #34 #35`）：
  1. **奶蛙塞满发条小汽车**：整只奶蛙撑成方正玩具车，触发底部居中简洁操作条 `加速冲刺 / 跳跃`，一口气撞飞木箱墙冲过断桥；
  2. **奶蛙塞满弹力果冻盒 / 自动售货机**：短距离高跳上高台或连续喷出果汁罐清理杂兵群。

---

## 三、3D 箱庭美术、光照材质与库内 CC0 资产组合

严格对齐原版 **“高饱和自然绿植 × 圆润现代废墟”** 配方，可直接从 `_nintendo_3d_vault/` 调度以下实测资产与源码参数：

### 3.1 灯光与氛围参数基准（直接源自种子库）
- **核心灯组模板**：复用 [`01_seed_and_shaders/seeds/sloemo01__diorama.md`](../../01_seed_and_shaders/seeds/sloemo01__diorama.md) 的 `lighting.js` 黄金配比：
  - 天空-地面半球补光：`HemisphereLight(0xd6ecf6, 0x6f6a60, 0.24)`（保持暖白暗部不发黑）；
  - 主太阳方向光：`DirectionalLight(0xfff8ee, 3.3)` 开启软阴影（`shadowMap` 配合小半径柔化，低性能模式降分辨率）；
  - 冷蓝侧补光：`DirectionalLight(0xa9cbe2, 0.46)` 拉出玩具模型柔和立体边缘。
- **水体与岸边白沫 + 摇曳草叶**：
  - 海岸浅滩与小镇喷泉水池复用 `sloemo01__diorama.md` 与 [`norio__three-stylized-water.md`](../../01_seed_and_shaders/discovered/norio__three-stylized-water.md) / [`thaslle__stylized-water.md`](../../01_seed_and_shaders/discovered/thaslle__stylized-water.md) 的顶点波浪+深度差白沫；
  - 植被随风摆动与四季色阶混色参考 [`SahilK-027__Elemental-Serenity.md`](../../01_seed_and_shaders/seeds/SahilK-027__Elemental-Serenity.md)（其 `?mode=debug` 参数调优设计亦可直接沿用）。
- **材质规范**：
  - 建筑/地面模型统一开启光滑法线 + 偏高明度低饱和金属感、粗糙度控制在偏玩具粘土/哑光塑料区间；
  - 角色与怪物全部配备脚下独立 **圆形/椭圆贴地接触阴影**，彻底解决 3D 平台跳跃“看不清自己落在哪一块砖上”的老大难问题。

### 3.2 可复用 CC0 3D 套件拼装清单（`_nintendo_3d_vault/02_3d_models_cc0/`）
- **现代城市废墟底座**：[`buildings_props.json`](../../02_3d_models_cc0/buildings_props.json) 中的 `Quaternius Downtowncitymegakit`、`Kenney City Kit (Suburban / Commercial / Industrial)`（马路、老建筑、路灯、公交站做去锐角柔光处理）；
- **自然植被覆盖**：[`nature_foliage.json`](../../02_3d_models_cc0/nature_foliage.json) 中的 `Kenney Mini-Forest`、`Quaternius Stylized Nature MegaKit`、`KayKit - Forest Pack`（球冠树木、草丛、花朵覆于楼宇边缘）；
- **箱庭关卡跳台机关**：[`terrain_blocks.json`](../../02_3d_models_cc0/terrain_blocks.json) 中的 `KayKit - Platformer Pack`、`Kenney Platformer Kit`、`KayKit : Block Bits`（弹簧板、移动平台、星形收集物）；
- **奶蛙小镇商店与广场**：[`buildings_props.json`](../../02_3d_models_cc0/buildings_props.json) 中的 `Kenney Mini-Shop`、`Kenney Fantasy Town Kit`（搭配 [`characters.json`](../../02_3d_models_cc0/characters.json) 中 NPC 小店员与排队角色做咖啡店小游戏）。

---

## 四、UI 视觉、动态显隐规则与 8 大核心 Juice 动效落地

直接继承 [`kirby_forgotten_land_analysis.md`](./kirby_forgotten_land_analysis.md) 第五、六章的 `DESIGN.md` Token 与 11 段视频动效规律：

1. **平时零遮挡的动态按需显隐 HUD**：
   - **常态探索**：屏幕不常驻血条与金币数值，只保留左下轻量半透明摇杆与右下 2 枚圆润互动主钮；
   - **触发战斗/受击/切帽**：左上角弹性滑入粉红胶囊血条+当前能力徽章（静止满血 4 秒后优雅淡出）；
   - **进入 Boss 房**：右下角亮出斜切 `3°` 紫色 Boss 血条并附带 **约 350ms 延迟收缩的橙色扣血残影条**（`JPG #29`、`MP4 #08`）。
2. **不可跳过的主打转场与正向仪式**：
   - **Star Iris 五角星遮罩转场**（`MP4 #05`）：进关、回小镇切场景时使用金色五角星缩放遮罩覆盖加载空白；
   - **对角扫光与双白星聚焦**（`MP4 #01 #04`）：所有菜单/弹窗选中胶囊变为珊瑚红（`#C94053`）配双白星与厚青底影（`#18474D`），点击确认触发 200ms 斜向白光扫掠；
   - **2D 水彩关名插卡 + 右下无扰 PiP 教学小窗**（`JPG #30 #31`、`MP4 #07`）：不弹全屏字卡打断，遇到新能力时仅右下浮现圆角演示小窗（或本地静态 GIF/精灵动画）。
3. **CC0 现成 UI 组件绑定**：
   - 键帽、移动虚拟按键、气泡框与任务图标直接接入 [`03_nintendo_ui_refs/ui_packs_cc0.json`](../../03_nintendo_ui_refs/ui_packs_cc0.json) 的 **`Kenney UI Pack - Adventure`**、**`Kenney Mobile Controls`**、**`Kenney Input Prompts`** 与 **`Kenney Board Game Icons`**，结合 [`preprod_reference_sites.md`](../../03_nintendo_ui_refs/preprod_reference_sites.md) 收录的 `Fredoka` / `Nunito` / `ZCOOL KuaiLe` 字体。

---

## 五、Three.js H5 & 微信小游戏工程红线清单

开发阶段务必将以下工程防御写入项目规范（详细配置见 [`03_gemini_antigravity_guides.md`](../../05_x_bookmarks_study/03_gemini_antigravity_guides.md)）：
1. **事件穿透与触控防粘连**：
   - HUD 覆层根节点设 `pointer-events: none;`，仅按钮/摇杆区设 `auto`；
   - 虚拟摇杆与“鼓腮滑翔/蓄力”长按钮必须同时监听 `pointerup`、`pointercancel`、`lostpointercapture`、`window.blur` 与 `visibilitychange`，严防微信切出或系统弹窗导致青蛙一直在原地跑或无限喷泡。
2. **单 WebGL 上下文严格复用**：
   - 原版 `#02 #11` 大地图小气泡实时预览、`#18` 进化雕像圆窗、`#23 #25` 手办鉴赏旋转台均不能新建第二个 WebGL Canvas！在 H5/微信小游戏下采用 **“商店/地图预渲染静图 + 手办查看器/开箱台暂时切换主场景镜头与舞台地板”** 方案，全局只维持 **1 个 WebGL Context**。
3. **微信右上角胶囊避让**：
   - 原版右上角的 `Collection (-)`（`#05`）、`X Stage List`（`#13`）、星币/稀有石计数（`#19 #26`）在微信小游戏环境下必须通过 `wx.getMenuButtonBoundingClientRect()` 动态计算顶部安全偏移，整体左移至胶囊左侧或并入左上状态条下方。
4. **首包 `< 4.00 MB` 与分包策略**：
   - 核心引擎 + 小镇基础建筑 + 首关草地资源严格压在 `4MB` 以内；后续主题大世界（商场、游乐园等）、手办图鉴模型走远程 CDN 按需分包加载（Star Iris 转场完美衔接加载动画），SVG 尽量转压缩图集，音频显式配置 `obeyMuteSwitch: false`。
5. **规避 `<dialog>` + `backdrop-filter` 动画闪屏**：
   - 暂停页与扭蛋背景虚化采用静态独立模糊底图或固定不透明度遮罩，不对做缩放动画的节点本身同时加 `backdrop-filter: blur(...)`。
