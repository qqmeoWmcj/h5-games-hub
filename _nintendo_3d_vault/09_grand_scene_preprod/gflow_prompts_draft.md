# Google Flow (`nano2`) 宏伟游戏场景双图提示词草稿与风格反推对照

> **目标模型**：`nano2`（Google Flow `NARWHAL` / Nano Banana 2.1，单次参考图上限 10 张）  
> **认证档案**：`jackma6666`（可用额度 `1050` credits；本阶段仅作草稿沉淀，**未触发任何生图消耗**）  
> **画面比例与默认出图数**：`16:9`，每张默认 `count: 1`（微调确认时可按需改为 `2` 抽卡比选）  
> **工具链实测说明**：已核实 `gflow` 内置 `reverse-engineer` / `creative-director` 提示词工具需额外配置 `GFLOW_CLI_LLM_API_KEY`，因此本草稿直接采用 **「8 张实看环境图 + 原版奶蛙三视图反推定锚《风格说明》 + 你的 `prompt-optimizer` 侧边栏微调 + `gflow_generate_image (nano2)` 多图参考」** 三者联动方案，无需额外付费 LLM API Key。

---

## 一、图片类型反推摘要表（6 维定锚，全部对应 `REF-01`~`REF-08` 与 `CHAR-NAIWA`）

| 反推维度 | 定锚规格与参数区间 | 回溯依据 |
| :--- | :--- | :--- |
| **渲染类型** | 风格化 3D 半写实 PBR（**65% 物理 PBR 实体表面 + 35% 任天堂明快体块造型**），纯 3D 光影立体过渡，零 2D 粗黑描边 | `REF-01` / `REF-04` / `REF-05` / `REF-07` / `REF-08` |
| **材质占比与 PBR 区间** | 风化石材/旧混凝土 `35%–45%`（`roughness 0.78–0.92`，近水湿石 `0.25–0.45`）；草地/绒苔/垂藤 `30%–40%`（`roughness 0.88–0.96`，苔藓仅聚于凹陷砖缝并与岩土呈羽化混合）；水体/瀑布/局部晶柱 `10%–20%`（IOR `1.33–1.45` + 菲涅尔高光）；低饱和锈蚀金属与少量高饱和引导件 `5%–10%` | `REF-04` / `REF-05` / `REF-06` / `REF-07` / `REF-08` |
| **布光配比** | `40°–55°` 高斜侧晴天暖日光主光 `65%` + 冷天青/青灰绿天空漫射补光 `28%–30%`（暗部保持暖紫褐或冷青灰绿，绝不死黑失细节）+ 自然日光边缘轮廓 `<= 10%` | `REF-01` / `REF-02` / `REF-04` / `REF-05` / `REF-06` |
| **建模语言** | 倒角硬表面破损遗迹（缺角石砖、半倾断柱、杜绝 CG 刀锋直角与全新塑料感）+ 分层切面岩石崖壁与圆润丘坡 + 远/中/近三档细节密度梯度 | `REF-01` / `REF-03` / `REF-04` / `REF-06` / `REF-07` |
| **配色与精度** | `60%` 明快天青蓝天空水雾与暖灰褐石材 / `30%` 翠绿至橄榄黄绿植被 / `10%` 瀑布白沫、透明冰蓝晶体与少量明黄功能引导点缀；PC/Mac `2K–4K` 核心 PBR 质感标杆 | `REF-01` / `REF-03` / `REF-04` / `REF-06` |
| **主角红线（`CHAR-NAIWA`）** | 无颈连体保龄球/大梨形身材（嘴以上占总高约 `1/5`）；亮柠檬黄→暖金橙黄渐变 + 奶油米白圆肚皮 + 手脚末端深灰褐渐变 + 背部纯黄光滑无尾无斑；头顶平滑圆拱无凸眼包；高饱和翠绿实心圆环 + 纯黑正圆瞳孔（零眼白、零高光、无黑外描边、无眼皮）；极短一字阴影嘴缝、无腮红无鼻孔；4 指圆钝手套手 + 贴地扁平宽大三趾脚掌；哑光微缎面软胶质感；**绝对全裸光头零配饰（无帽、无荷叶帽、无背包、无围巾、无衣服、无背环）** | [`naiwa_ref_sheet.png`](../../h5-naiwa-odyssey/art-refs/raw/naiwa_ref_sheet.png) / [`naiwa_ref_2.png`](../../h5-naiwa-odyssey/art-refs/raw/naiwa_ref_2.png) / [`nailoong_naiwa.png`](../../h5-naiwa-odyssey/art-refs/raw/nailoong_naiwa.png) |

---

## 二、图 A｜宏伟远景全景（`shot_a_grand_vista` · `16:9` · 挂载 8/10 张参考图）

### 2.1 挂载参考图清单与各自提取职责（8/10 张）

1. `/Users/jackma/Jackma/H5小游戏合集/h5-naiwa-odyssey/art-refs/raw/naiwa_ref_sheet.png` — 主角正/侧/背三视图，锁定保龄球梨形比例、亮黄渐变、翠绿环黑瞳与绝对光头零穿戴。
2. `/Users/jackma/Jackma/H5小游戏合集/h5-naiwa-odyssey/art-refs/raw/naiwa_ref_2.png` — 主角 `3/4` 站姿补充，锁定连体无颈与四肢下垂动态。
3. `/Users/jackma/Jackma/H5小游戏合集/_nintendo_3d_vault/09_grand_scene_preprod/refs/ref_01_wide_cascade_fossil_ruins.jpg` — 提取瀑布悬崖巨构尺度对比、红棕层岩与高明度明快日光色域。
4. `/Users/jackma/Jackma/H5小游戏合集/_nintendo_3d_vault/09_grand_scene_preprod/refs/ref_02_wide_cliff_fog_scale.png` — 仅提取前景极小人物比例标尺与冷青灰空气透视雾衰减曲线（严格排除其 2D 描边与平涂色块）。
5. `/Users/jackma/Jackma/H5小游戏合集/_nintendo_3d_vault/09_grand_scene_preprod/refs/ref_03_wide_overgrown_ruin_panorama.png` — 提取四层植被（草坡/苔藓/垂藤）大规模侵占废墟的覆盖比例与 S 形路径引导线。
6. `/Users/jackma/Jackma/H5小游戏合集/_nintendo_3d_vault/09_grand_scene_preprod/refs/ref_05_mid_dome_colonnade_scale.jpg` — 提取中景巨型多层柱廊神殿与环形台阶体量反差及水池冷青光学感。
7. `/Users/jackma/Jackma/H5小游戏合集/_nintendo_3d_vault/09_grand_scene_preprod/refs/ref_07_close_mossy_brick_pbr.png` — 提取前景平台 `1:2` 工字砖磨损倒角与低洼砖缝绒感苔藓 PBR 表现。
8. `/Users/jackma/Jackma/H5小游戏合集/_nintendo_3d_vault/09_grand_scene_preprod/refs/ref_08_close_moss_rock_blend_pbr.png` — 提取前景边缘裸露岩土碎石与矮苔藓羽化过渡密度。

### 2.2 图 A 英文主 Prompt（可直接喂给 `nano2`）

```text
Wide 16:9 panoramic 3D game key art rendered in a stylized semi-realistic PBR pipeline (65% physically based surface realism, 35% Nintendo-inspired bold sculpted shapes and bright daylight clarity), PC/Mac high-resolution Blender Cycles and Godot 4 Forward+ look with pure 3D lighting and zero 2D ink outlines.

SUBJECT & SCALE REFERENCE (use ONLY the attached Naiwa character turnaround sheet and 3/4 pose ref for character identity; DO NOT include Mario, Link, Kirby, or any other game character): On a sunlit weathered mossy stone overlook terrace in the lower-left foreground stands a tiny Naiwa explorer (occupying roughly 1/10 of the frame height to establish monumental scale), posed in a rear-side 3/4 view looking across the vast canyon while slightly turning its head so its face profile is readable. Exact anatomy: neckless bowling-pin pear-shaped body (head above mouth is ~1/5 of total height) with a rounded protruding belly and smooth tail-less pure yellow back; bright lemon-yellow skin softly transitioning downward to warm golden-orange, large creamy off-white oval belly visible at the front-side, wrist and ankle tips fading to dark grayish-brown, matte satin soft-vinyl clay finish with zero wet slime shine; smooth arched narrow head with NO protruding frog eye-bumps; flat vivid emerald-green solid ring eye with pure solid black circular pupil (zero white sclera, zero specular highlight dot, no black outline); tiny straight shadow mouth line, no blush, no nostrils; 4-finger rounded mitten hands and flat wide 3-toed feet planted firmly with soft natural physical contact shadows (NO glowing cyan ring beneath feet). Completely naked and bare-headed: NO hat, NO lotus leaf cap, NO backpack, NO scarf, NO clothes or accessories.

4-LAYER MONUMENTAL COMPOSITION (24mm wide-angle lens, generous open cobalt-to-cyan sky headroom with sculpted white cumulus clouds):
- Layer 1 (Foreground): Weathered 1:2 beveled concrete/stone paving bricks with chipped edges, lush velvety dark-green moss nestled strictly inside recessed mortar seams, feathered dwarf moss blending organically over centimeter-scale pale gravel, broken low stone parapet, hanging ivy vines, and small translucent fern fronds.
- Layer 2 (Mid-Foreground Leading Line): A sweeping sunlit S-curve stone-and-dirt trail winding down from the overlook across terraced emerald-green grassy ledges, dotted with a restrained bright-yellow worn ladder or trail marker indicating vertical traversal.
- Layer 3 (Midground Hero Landmarks): An ancient sea-cliff temple canyon massively reclaimed by nature—towering reddish-brown layered sedimentary cliff strata draped in waterfalls and cascading vines, framing a colossal multi-tiered weathered stone temple colonnade with wide semicircular steps, carved relief archways, chipped columns, wet darkened stone near splash pools, soft localized white waterfall mist plumes, and restrained clear sky-blue translucent crystal formations near the waterfall basin.
- Layer 4 (Far Background): Distant flat-topped coastal mesas, ruined cliffside viaduct arches, and tall overgrown sea stacks receding through gradual exponential cool cyan-gray aerial perspective fog into bright distant ocean haze.

LIGHTING, MATERIAL & COLOR: 45-degree oblique warm golden-white daylight key light (~65%) casting crisp-yet-soft-edged shadows across temple steps and cliff faces; cool sky-cyan and blue-violet ambient hemisphere fill (~30%) keeping ALL shadowed crevices, colonnade interiors, and brickwork clearly readable in warm violet-brown or cool slate-teal (NEVER crushed black); subtle natural sunlight rim highlight on waterfall mist and grass ridges only (<=10%). Strict 60/30/10 palette: 60% clear sky-cyan water haze and warm weathered gray-brown/terracotta stone, 30% rich emerald to olive-yellow moss and grass, 10% bright white waterfall foam, pale ice-blue crystal accents, and tiny warm-yellow traversal props. Matte mineral roughness contrast (dry stone 0.80-0.92, moss 0.88-0.96, wet splash-zone stone 0.25-0.45, calm clear turquoise basin water IOR 1.33 with soft Fresnel reflection).

STRICT EXCLUSIONS: Extract ONLY scale, architecture, rock strata, moss coverage, fog decay, and PBR textures from the environment screenshots—NO Mario, Link, Kirby, coins, HUD, icons, UI overlays, watermarks, or text anywhere. NO green frog skin, NO protruding frog eyes, NO hat/leaf cap/backpack/scarf. NO generic AI floating glowing energy orb, NO levitating rubble, NO neon cyberpunk lights, NO oversaturated purple-magenta gradients, NO full-screen floating sparkle dust, NO heavy 2D black outlines, NO pristine unweathered plastic blocks, NO crushed dark shadows.
```

### 2.3 图 A 中文逐段对照与可微调开关

- **第 1 段（管线定调）**：`65%` 半写实 PBR + `35%` 任天堂明快体块造型，纯 3D 体积光影，零 2D 黑线描边。
- **第 2 段（主角与尺度标尺）**：原版光头黄皮大肚奶蛙站在前景左下苔砖观景台，仅占画高约 `1/10` 撑起远景宏伟反差，呈背侧 `3/4` 微转头（背光滑纯黄、侧脸露翠绿环黑瞳与奶白肚皮），零帽零背包，脚底自然物理接触影无发光圈。
- **第 3 段（四层纵深与引导）**：`24mm` 广角四层构图——前景倒角砖缝苔藓与羽化碎石 → 中前景 S 形弯道与克制明黄爬梯引导 → 中景红棕层岩瀑布环抱巨型多层柱廊神殿与冰蓝晶簇 → 远景冷青灰空气雾化平顶海蚀山台地与海雾。
- **第 4 段（布光材质色彩）**：`45°` 暖日光主光 `65%` + 天空冷青紫漫射 `30%` 保住暗部可读性；严格 `60/30/10` 色比与干/湿/苔藓粗糙度反差。
- **第 5 段（排除黑名单）**：屏蔽 Mario/Link/Kirby/HUD/水印、禁用绿蛙眼包/帽子、禁用紫球浮石/霓虹/死黑阴影。
- **推荐微调开关**：
  - 奶蛙落点：`左下前景（默认）` / `右下前景`
  - 奶蛙占比：`画高 1/10（默认）` / `画高 1/12（更显宏大）`
  - 瀑布与冰蓝晶柱：保留双瀑布与水潭局部晶柱（默认） / 减少晶柱纯靠瀑布水潭
  - 出图数量：`count: 1（默认）` / `count: 2（抽卡比选）`

---

## 三、图 B｜中景神殿主玩区与 PBR 材质标杆（`shot_b_temple_plaza` · `16:9` · 挂载 8/10 张参考图）

### 3.1 挂载参考图清单与各自提取职责（8/10 张）

1. `/Users/jackma/Jackma/H5小游戏合集/h5-naiwa-odyssey/art-refs/raw/naiwa_ref_sheet.png` — 主角三视图，锁定保龄球梨形身材、无颈、4 指手套手与三趾扁平脚。
2. `/Users/jackma/Jackma/H5小游戏合集/h5-naiwa-odyssey/art-refs/raw/naiwa_ref_2.png` — 主角 `3/4` 正侧站姿比例对照。
3. `/Users/jackma/Jackma/H5小游戏合集/h5-naiwa-odyssey/art-refs/raw/nailoong_naiwa.png` — 主角近景面部（平滑窄头、翠绿实心圆环+纯黑正圆瞳、极短嘴缝、无高光无腮红）与 4 指手部特写基准。
4. `/Users/jackma/Jackma/H5小游戏合集/_nintendo_3d_vault/09_grand_scene_preprod/refs/ref_04_mid_stone_temple_gate.jpg` — 提取十级宽石阶台基、重块面浮雕神庙大门、左右半透明冰晶柱与暖石/冷天强冷暖布光。
5. `/Users/jackma/Jackma/H5小游戏合集/_nintendo_3d_vault/09_grand_scene_preprod/refs/ref_05_mid_dome_colonnade_scale.jpg` — 提取两侧风化断柱框景、环形石阶及浅水区焦散天光漫射。
6. `/Users/jackma/Jackma/H5小游戏合集/_nintendo_3d_vault/09_grand_scene_preprod/refs/ref_06_mid_weathered_facade_levels.png` — 提取双层遗迹墙面垂直水渍/锚栓孔/锈痕密度，以及明黄直梯与蓝白沿边的高可读动线引导。
7. `/Users/jackma/Jackma/H5小游戏合集/_nintendo_3d_vault/09_grand_scene_preprod/refs/ref_07_close_mossy_brick_pbr.png` — 提取主玩区地面 `2K–4K` `1:2` 工字石砖斜切倒角、风化凹坑与凹陷砖缝绒苔 PBR 标杆。
8. `/Users/jackma/Jackma/H5小游戏合集/_nintendo_3d_vault/09_grand_scene_preprod/refs/ref_08_close_moss_rock_blend_pbr.png` — 提取台地边缘厘米级碎石与黄绿矮苔藓羽化过渡标杆。

### 3.2 图 B 英文主 Prompt（可直接喂给 `nano2`）

```text
Wide 16:9 3D game playable-zone hero mid-shot rendered in a stylized semi-realistic PBR pipeline (65% physically based 2K-4K surface realism, 35% Nintendo-inspired bold clean silhouettes and bright daylight palette), PC/Mac Godot 4 Forward+ and Blender Cycles quality benchmark, pure 3D shading with zero 2D black ink outlines.

HERO CHARACTER CLOSE-READABILITY (use ONLY the 3 attached Naiwa references for exact character identity; DO NOT include Mario, Kirby, Link, or partner trio creatures): Standing slightly off-center right in the sunlit mid-foreground temple plaza (occupying roughly 1/4 of frame height for clear character inspection), posed in a relaxed front-3/4 explorer stance facing toward the viewer-left and gesturing subtly toward the grand temple stairs. 100% faithful Naiwa anatomy: continuous neckless bowling-pin pear-shaped body with small narrow rounded head (head above mouth is ~1/5 of total height), prominent round belly, softly rounded tail-less pure yellow back; bright lemon-yellow upper skin seamlessly fading downward to warm golden-orange, large creamy off-white oval front belly patch, wrists and ankles smoothly fading to dark grayish-brown; tactile matte-satin soft-vinyl clay surface (no glossy wet skin). Smooth rounded arched head dome with ZERO protruding frog eye-bumps; two eyes set smoothly on the sides of the narrow head made of saturated emerald-green solid circles containing pure solid black round pupils (ZERO white sclera, ZERO catchlight sparkle dot, no dark outline, no eyelids); tiny straight subtle shadow smile line; ZERO blush, ZERO nostrils, ZERO eyebrows. Smooth hanging arms ending in 4-finger rounded mitten hands (1 short thumb + 3 blunt fingers) and flat wide 3-toed feet resting naturally on beveled stone bricks with soft grounded ambient-occlusion contact shadows (NO glowing blue/cyan ground ring). Strictly naked and bare-headed: NO hat, NO lotus leaf cap, NO backpack, NO scarf, NO clothes, NO neck collar, NO back ring.

ARCHITECTURE, GAMEPLAY LEVELS & 2K-4K PBR MATERIAL BENCHMARK (35mm lens, eye-to-low-angle hero framing):
- Foreground Framing & Ground: Framed loosely by a pair of chipped weathered fluted broken columns on the far edges. The plaza floor showcases razor-crisp 2K-4K PBR 1:2 interlocking weathered concrete-and-stone bricks with sculpted worn bevels, micro-pitting, and dark-green velvety moss growing strictly inside shaded recessed seams, transitioning organically via feathered yellow-green moss and centimeter-scale pale gravel along the terraced edge. Shallow rainwater puddles and damp stone steps near the side aqueduct reflect bright blue sky (wet roughness 0.25-0.45 contrasting sharply against dry matte stone roughness 0.80-0.92 and velvety moss 0.88-0.96).
- Midground Playable Temple Gate: A monumental 10-step broad carved stone staircase ascending to an ancient two-tier sandstone and weathered-concrete temple portal with heavy lintel relief carvings, vertical rain streaks, recessed anchor holes, rust stains, chipped corners, and overhanging ivy vines. Flanking the upper platform are translucent pale ice-blue natural crystal pillars and a crystal-clear turquoise spring pool cascading gently down a shallow stone channel with crisp sunlit water caustics. On the side retaining wall of the split-level ruins, a weathered high-saturation bright-yellow vertical metal ladder and subtle blue-white trimmed ledge mark a clear secondary climbable route, with oxidized dull metal guardrails (metalness 0.60-0.78, roughness 0.48-0.66).
- Background Depth: Behind the open arched gate rises a second sunlit cylindrical stone sanctuary tower partially draped in ferns and sunlit waterfall spray against a vivid cobalt-to-cyan sky with sunlit white clouds and soft distant cool-cyan aerial haze.

LIGHTING & COLOR BALANCE: Crisp 50-degree oblique warm sunlit key light (~65%) from the upper left carving strong readable light-vs-shadow planes across every beveled stair riser and relief carving; rich cool sky-blue and cyan-violet ambient bounce fill (~30%) preserving clear brick joints, mossy grooves, and deep archway structure in cool violet-brown / slate-teal shadows (never muddy or pure black); gentle natural subsurface translucency on sunlit ivy leaves and crystal edges. 60% clear sky-cyan and warm weathered gray-brown/sandstone masonry, 30% varied emerald and olive-green moss/vines, 10% white cascade foam, translucent ice-blue crystal, and crisp bright-yellow functional ladder accent.

STRICT EXCLUSIONS: Borrow ONLY architecture, weathering density, stairs, water caustics, and PBR material behavior from environment refs—NO Mario, Kirby, Link, HUD, text, logos, watermarks, or UI icons. NO green frog skin, NO frog eye-bumps, NO eye highlights or white sclera, NO hat/leaf/backpack/scarf, NO partner creature ears/crests/blue back rings. NO floating glowing orb, NO hovering rocks, NO cyberpunk neon, NO purple-magenta fantasy fog, NO drifting screen-wide sparkle particles, NO 2D black ink outlines, NO brand-new spotless flat plastic surfaces, NO crushed black shadows.
```

### 3.3 图 B 中文逐段对照与可微调开关

- **第 1 段（管线与精度）**：PC/Mac `2K–4K` 高精中景主玩区标杆，无 2D 描边，突出真实砖缝倒角与风化质感。
- **第 2 段（主角近景可读性）**：原版光头奶蛙立于前景偏右石砖广场，占画高约 `1/4`（便于一眼检验五官、哑光黄渐变皮肤、奶油白椭圆肚皮、深灰褐手脚末端与零穿戴）。
- **第 3 段（主玩区分层与 PBR 标杆）**：两侧残破沟纹断柱框景；广场地面展示 `1:2` 工字风化石砖+凹槽绒苔+近水浅洼天光镜面反射（干湿粗糙度锐利对比）；十级宽石阶通往双层浮雕神庙大门（水渍/螺栓孔/锈痕风化）与冰蓝晶柱+浅水渠焦散；侧墙明黄爬梯提示立体探索路径；门后纵深升起二层圆柱圣殿塔与水雾。
- **第 4 段（布光与配色）**：左上 `50°` 斜侧暖光拉出石阶切面体积，冷青紫漫射填亮门洞与砖缝暗部，叶子与晶柱保留克制次表面透光。
- **第 5 段（排除黑名单）**：明确排除伙伴角色（奶克三人组背环/垂耳/鸡冠）、排除任天堂主角客串、排除 UI/水印、排除浮石/发光球/赛博霓虹。
- **推荐微调开关**：
  - 奶蛙占比与朝向：`画高 1/4 · 正 3/4 朝向左前方阶梯（默认）` / `画高 1/3（特写比例更高）` / `背 3/4（更偏向游戏追尾视角）`
  - 明黄攀爬梯与蓝白平台边：`保留作立体动线指引（默认）` / `去掉现代金属梯，改纯古代石阶与藤蔓`
  - 冰蓝晶柱：`保留左右点缀（默认）` / `弱化为纯水潭泉眼`
  - 出图数量：`count: 1（默认）` / `count: 2（抽卡比选）`
