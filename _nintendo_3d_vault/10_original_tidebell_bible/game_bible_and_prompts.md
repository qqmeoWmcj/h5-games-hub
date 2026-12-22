# 《奶蛙：潮铃圣屿 / Tidebell Sanctuary》完整原创美术圣经与 `nano2` 提示词集

> **创建时间**：2026-12-08 | **隔离目录**：`_nintendo_3d_vault/10_original_tidebell_bible/`  
> **版权防火墙**：严禁使用 `ref_01`~`ref_06` 任何第三方商业游戏截图，严禁复用旧项目 `ecd24147-e812-4a27-a6c0-4f5e71dd99cf` 或旧 `09_grand_scene_preprod/concepts/` 图片；仅允许白名单自有角色设定图、2 张 Poly Haven CC0 公共领域 PBR 贴图与自产 `S01` 链式锚定。

---

### 一、完整原创世界观：《奶蛙：潮铃圣屿 / Tidebell Sanctuary》
- **类型与目标引擎**：3D 箱庭动作冒险 / 探索解谜；Blender（建模导出 `.glb`）+ Godot 4 `Forward+`（PC/Mac `1080p/1440p 60fps` + 内置核显低画质档）。
- **故事背景**：碧蓝暖海上的古代海岸石灰岩环崖列岛。远古「调潮匠人」建造了依靠海潮落差、圆拱水闸、同心水纹石渠与巨型青铜潮铃驱动的生态水利圣殿。数百年沉寂后苔藓、垂藤与飞瀑接管了遗迹；深海涌出的**「盐壳淤泥（Silt-Crust）」**堵塞了古闸，导致**「陶石水偶」**失控巡逻、水位失衡。主角**奶蛙（Naiwa）**踏上圣屿，敲响潮铃、清理淤泥、疏通水闸、唤醒云顶圣塔。
- **核心玩法循环**：立体攀爬探索 → 敲响潮铃 / 弹肚砸地解开水位机关 → 清理盐壳淤泥与陶石敌人 → 恢复瀑布绿洲并打通捷径 → 收集「潮铃碎片」与「古陶印章」解锁皮肤与工具 → 挑战关底 Boss。
- **三大原创图形 DNA**（全游戏建筑/机关/敌人/武器/UI 共享，呼应奶蛙圆润梨形轮廓）：
  1. **倒水滴 / 圆卵石拱**（厚实倒角圆拱与半圆叠阶）；
  2. **同心水波与叶脉浅浮雕**（极简几何刻纹，严禁人脸/怪兽图腾雕刻）；
  3. **氧化铜绿 × 暖黄铜潮铃**（全岛唯一金属文化符号与交互焦点）。

### 二、统一渲染、布光、配色与 PBR 材质表
- **渲染风格**：65% 半写实 PBR 实体表面 + 35% 明快简化体块造型（纯 3D 体积光影，零 2D 黑描边）。
- **布光配比**：45°–50° 高斜侧暖白日光主光 `65%` + 冷天青天空半球漫射 `30%`（暗部强制呈冷板岩青或暖灰紫，绝不死黑）+ 自然日光边缘轮廓 `<= 10%`。
- **60/30/10 专属色板**：
  - 主色 60%：天青/钴蓝天空与海雾（`#4AAEE0`→`#B8E3F0`）+ 暖灰白海岸石灰岩（`#CBC3B3`）+ 浅琥珀砂岩（`#C9AE8A`）+ 潮湿深青灰玄武岩（`#4E5D63`）；
  - 辅色 30%：自然橄榄绿至翠绿苔草/垂藤（`#5B8C42`→`#7BA852`，禁荧光绿）+ 清澈碧青海水/浅溪（`#2C9EA2`）；
  - 点缀 10%：瀑布白沫（`#F2F8FA`）+ 氧化铜绿（`#4D9A8B`）+ 暖黄铜潮铃/风化黄布旗/绳木梯（`#E2B43B`）。
- **PBR 材质数值基准（Godot 4 ORM 通道）**：
  - `MAT-01` 风化海岸石灰岩砖：`Metallic 0.00`, `Roughness 0.80–0.92`, 倒角 `2–4cm`，带微坑与竖向雨渍；
  - `MAT-02` 湿润海岸玄武岩：`Metallic 0.00`, `Roughness 0.26–0.44`, 靠水暗化 `Albedo × 0.65`；
  - `MAT-03` 凹槽绒感苔藓与矮草：`Metallic 0.00`, `Roughness 0.88–0.96`, `SSS 0.25`，仅聚于背阴砖缝且与岩土羽化混合；
  - `MAT-04` 清澈碧青水体/跌水：`Metallic 0.00`, `Roughness 0.04–0.12`, `IOR 1.33` + 浅水焦散；
  - `MAT-05` 氧化铜绿/暖黄铜：`Metallic 0.72–0.88`, `Roughness 0.34–0.58`（凹缝铜绿 `Roughness 0.75, Met 0.15`）；
  - `MAT-06` 风化原木与粗麻布旗：`Metallic 0.00`, `Roughness 0.82–0.94`；
  - `MAT-07` 盐壳淤泥（敌对污染）：`#3E4859` 湿泥 `Roughness 0.20` + 粗白干盐晶 `0.85`；
  - `MAT-08` 奶蛙软胶肌肤：`Metallic 0.00`, `Roughness 0.58–0.68`, `SSS 0.15`（哑光微缎面，无湿滑反光）。

### 三、大地图 5 大分区（`480m × 480m`，高差 `0m ~ 115m`）
- **Z1 浅铃渔湾（0–15m）**：出生点、友方 NPC 村落、换装/工具工坊、木栈码头、教学小潮铃；
- **Z2 翠苔梯田（15–42m）**：S 形缓坡引路、古石水渠、水车磨坊、首次清理盐壳淤泥、绳木梯教学；
- **Z3 潮汐水神殿（42–70m）**：主玩区核心箱庭，多层石灰岩圆拱柱廊、十级宽阶、双侧水闸解谜、主广场；
- **Z4 雾钟裂谷（30–85m）**：深青灰玄武岩海蚀洞、双瀑回声廊、浮水莲台跳台、滑索穿谷、中级敌人；
- **Z5 云顶钟塔（85–115m）**：全岛最高地标，环形露天祭坛、三层巨型黄铜潮铃塔、Boss 战场地。

### 四、HUD / UI 视觉语言规范（供第二阶段 Godot 4 使用）
- 圆角卵石徽章 + 氧化铜绿细边（`1.5px`）+ 半透明暖象牙纸感底板（`rgba(246, 242, 232, 0.84)`），探索态占屏 `<= 6%`；
- 左上：生命水滴 + 环形小潮铃蓄力槽；右上：潮铃碎片/古陶印章计数；右下：当前装备工具圆徽章 + 极简按键提示；数字用等宽 `tabular-nums`。

### 五、严格白名单参考图路径（严禁传 `ref_01`~`ref_06`）
- `REF_NAIWA_SHEET` = `/Users/jackma/Jackma/H5小游戏合集/h5-naiwa-odyssey/art-refs/raw/naiwa_ref_sheet.png`
- `REF_NAIWA_34` = `/Users/jackma/Jackma/H5小游戏合集/h5-naiwa-odyssey/art-refs/raw/naiwa_ref_2.png`
- `REF_NAIWA_CLOSE` = `/Users/jackma/Jackma/H5小游戏合集/h5-naiwa-odyssey/art-refs/raw/nailoong_naiwa.png`
- `REF_CC0_BRICK` = `/Users/jackma/Jackma/H5小游戏合集/_nintendo_3d_vault/09_grand_scene_preprod/refs/ref_07_close_mossy_brick_pbr.png`
- `REF_CC0_ROCK` = `/Users/jackma/Jackma/H5小游戏合集/_nintendo_3d_vault/09_grand_scene_preprod/refs/ref_08_close_moss_rock_blend_pbr.png`
- `SELF_S01` = 本次 P0 生成并通过盲评的 `S01` 本地路径（链式锚定世界观）

---

### 六、全部 13 张参考图完整 `nano2` 提示词（全 `16:9`）

#### [P0-1] `M01`｜全岛 45° 等距立体大地图总览（`--ref`: `REF_CC0_BRICK`, `REF_CC0_ROCK`）
```text
Original 16:9 isometric 45-degree 3D game overworld map concept illustration of an entire fictional coastal island sanctuary called Tidebell Sanctuary, floating surrounded by clear turquoise ocean and gentle white shoreline surf, stylized semi-realistic 3D PBR aesthetic (65% physically based limestone, basalt, moss, and water textures; 35% clean readable sculpted silhouette shapes), Blender Cycles and Godot 4 Forward+ daylight look, pure 3D shading with zero 2D black ink outlines.

CLEAR 5-ZONE INTERCONNECTED LAYOUT (approx 480m x 480m island scale, strong vertical elevation from sea level to 115m summit, connected by readable curved stone trails, water aqueducts, wooden bridges, and waterfalls):
1. Front-bottom (Zone 1 - Tidechime Cove, 0-15m): Sheltered pale sand bay with weathered timber docks, 3-4 cozy small round-domed limestone huts with mossy roofs, warm yellow cloth pennants, small glowing brass lanterns, and a tiny tutorial bronze bell arch.
2. Mid-left ascending (Zone 2 - Moss-Step Terraces, 15-42m): Wide sweeping S-curve stone-and-dirt paths climbing rounded olive-emerald grassy terraces, carved ancient limestone irrigation channels, a rotating wooden-and-brass waterwheel mill, and weathered rope-and-wood ladders marking elevation jumps.
3. Center hero plateau (Zone 3 - Sunken Gate Sanctuary, 42-70m): A grand ancient coastal limestone temple courtyard massively reclaimed by vines and moss, featuring ORIGINAL rounded teardrop-shaped beveled stone arches, wide semicircular staircases, smooth fluted pillars carved ONLY with subtle concentric water-ripple and leaf-vein geometric reliefs, twin verdigris-bronze sluice gates, and shallow turquoise reflection pools.
4. Mid-right dramatic chasm (Zone 4 - Mistbell Basalt Gorge, 30-85m): Darker wet blue-gray layered basalt sea cliffs split by roaring twin white waterfalls, soft localized mist plumes, mossy lily-pad stepping stones across a deep cove pool, and timber zipline towers spanning the gorge.
5. Back-center highest peak (Zone 5 - Crown Bell Spire, 85-115m): Towering circular open-air stone sanctuary spire crowned by a monumental hanging warm-brass and verdigris-bronze tidebell framed by three tall teardrop limestone arches, catching golden sunlight above light drifting sea clouds.

ORIGINAL SHAPE LANGUAGE & PALETTE: Strict 60/30/10 color balance—60% clear sky-cyan ocean haze, pale warm-gray coastal limestone, amber-sandstone, and dark slate basalt; 30% natural olive-green to emerald moss, grass, and vines (NOT neon fluorescent green); 10% white waterfall foam, verdigris bronze, and warm golden-yellow brass bells and cloth trail flags. Small subtle patches of dark slate-purple dried salt-crust silt clogging one canal side for environmental storytelling.

LIGHTING: Crisp 45-degree oblique warm sunlit daylight from upper-left (~65%), cool sky-blue ambient bounce fill (~30%) ensuring all cliff faces, ravines, and arches remain cleanly readable with zero crushed black shadows. Gradual cool cyan aerial perspective across the distant ocean horizon.

STRICT EXCLUSIONS: 100% original IP architecture—NO text labels, NO map UI pins, NO grid lines, NO borders, NO compass rose, NO watermarks. NO Mayan or Aztec face carvings, NO giant blue ice crystals, NO modern concrete ruins or industrial metal towers, NO chain-link fences, NO red-brown Grand Canyon rock palette, NO floating glowing orbs, NO levitating rocks, NO 2D black outlines, NO characters cluttering the overview.
```

#### [P0-2] `S01`｜新图 A：宏伟远景全景主视觉（`--ref`: `REF_NAIWA_SHEET`, `REF_NAIWA_34`, `REF_CC0_BRICK`, `REF_CC0_ROCK`）
```text
Wide 16:9 panoramic 3D game key art of an ORIGINAL ancient coastal limestone water-temple canyon, rendered in a stylized semi-realistic PBR pipeline (65% physically based 2K-4K surface textures, 35% clean readable sculpted shapes and bright sunlit clarity), PC/Mac Blender Cycles and Godot 4 Forward+ rendering quality, pure 3D volumetric lighting, ZERO 2D black ink outlines.

TINY HERO SCALE REFERENCE (use ONLY the attached Naiwa character turnaround and 3/4 pose references for exact identity): Standing on a sunlit mossy stone overlook terrace in the lower-left foreground is ONE tiny Naiwa explorer occupying STRICTLY 1/10 to 1/12 of the vertical frame height (small human-scale figure to maximize colossal architectural scale contrast!), seen in a rear-side 3/4 view looking across the vast coastal canyon with head turned slightly so one side eye is readable. Exact anatomy: neckless bowling-pin pear-shaped body (head above mouth ~1/5 of total height), protruding rounded belly, smooth tail-less pure yellow back; bright lemon-yellow skin fading smoothly downward to warm golden-orange, creamy off-white oval belly edge visible on the front-side, wrist and ankle tips fading to dark grayish-brown; tactile matte-satin soft-vinyl clay texture (no wet shine); smooth arched narrow head with ZERO protruding frog eye-bumps; flat solid vivid emerald-green ring eye with pure solid black round pupil (ZERO white sclera, ZERO highlight dot, no dark outline); flat wide 3-toed feet and 4-finger rounded mitten hands planted naturally with soft physical AO contact shadow and angled daylight shadow (NO glowing cyan ring under feet). Completely naked and bare-headed: NO hat, NO leaf cap, NO backpack, NO scarf, NO clothes.

4-LAYER ORIGINAL MONUMENTAL COMPOSITION (22mm wide-angle lens, generous open cobalt-to-cyan sky headroom with sculpted puffy white coastal clouds):
- Layer 1 (Foreground): Weathered 1:2 beveled pale warm-gray limestone paving bricks with worn chipped edges, velvety dark olive-green moss growing strictly inside recessed mortar joints, feathered dwarf moss and centimeter-scale pale gravel blending organically, low crumbling stone parapet, hanging ivy vines, gentle fern fronds, and a small weathered wooden wayfinder post tied with a faded warm-yellow cloth ribbon fluttering in sea breeze.
- Layer 2 (Mid-Foreground Leading Line): A sweeping sunlit S-curve flagstone-and-earth trail winding far below across terraced natural olive-emerald grassy cliffs (muted realistic greens, NOT neon fluorescent), linked by a weathered rope-and-wood ladder and an open shallow stone irrigation channel.
- Layer 3 (Midground Hero Landmarks — 100% ORIGINAL ARCHITECTURE): Towering stratified pale warm-gray coastal limestone cliffs rising out of darker wet blue-gray basalt sea bases, draped in cascading waterfalls and trailing vines. Built organically into the right-center cliff is a colossal multi-tiered ancient water sanctuary featuring wide semicircular beveled staircases, tall smooth pillars and rounded teardrop/pebble stone arches carved ONLY with minimalist concentric water-ripple and leaf-vein geometric reliefs, massive oxidized verdigris-bronze sluice gates, and a monumental warm-brass hanging tidebell suspended beneath the upper grand arch. Soft white localized waterfall mist rises from clear turquoise splash basins with wet darkened stone (roughness 0.28-0.42).
- Layer 4 (Far Background): Distant pale mist-softened stone aqueduct bridges with rounded arches, flat coastal limestone sea-stacks, and the towering Crown Bell Spire silhouette rising far above the left-center horizon, receding cleanly through exponential cool cyan-gray aerial perspective fog into bright sunlit ocean haze.

LIGHTING & COLOR: 45-degree oblique warm golden-white daylight key light (~65%) from upper-left carving deep readable architectural planes; cool sky-cyan ambient hemisphere fill (~30%) keeping ALL shadowed arch interiors, basalt ravines, and mortar seams cleanly readable in cool slate-teal or warm taupe-violet (NEVER crushed black); gentle natural sunlight rim highlight on waterfall mist and grass ridges only (<=10%). Strict 60/30/10 palette: 60% clear sky-cyan ocean haze, pale warm-gray limestone, amber-sandstone, and dark basalt; 30% rich natural olive-green to emerald moss, grass, and foliage; 10% bright white waterfall foam, verdigris bronze patina, and warm brass-gold bells and yellow cloth guide ribbons.

STRICT EXCLUSIONS: 100% original world—NO text, NO logos, NO HUD, NO coins, NO watermarks, NO other characters. NO Mayan/Aztec face carvings, NO giant sticking blue ice crystals, NO modern concrete industrial walls or steel ladders, NO red-brown desert canyon rock palette, NO green frog skin, NO protruding frog eyes, NO hat/backpack/scarf, NO floating glowing energy orbs, NO levitating rocks, NO cyberpunk neon, NO purple-magenta fog, NO full-screen sparkle particles, NO 2D black outlines, NO unweathered spotless plastic surfaces, NO crushed black shadows.
```

#### [P0-3] `S02`｜新图 B：中景神殿主玩区与 PBR 标杆（`--ref`: `REF_NAIWA_SHEET`, `REF_NAIWA_34`, `REF_NAIWA_CLOSE`, `REF_CC0_BRICK`, `REF_CC0_ROCK`, `SELF_S01`）
```text
Wide 16:9 3D game playable-zone hero mid-shot set INSIDE the exact same original coastal limestone sanctuary world shown in the attached panoramic concept image (strictly matching its pale warm-gray limestone, wet dark blue-gray basalt, olive-emerald moss, verdigris bronze, and clear turquoise water palette), stylized semi-realistic PBR pipeline (65% physically based 2K-4K surface realism, 35% clean bold sculpted silhouettes), PC/Mac Godot 4 Forward+ and Blender Cycles benchmark, pure 3D shading with ZERO 2D black ink outlines.

HERO CHARACTER INSPECTION (use ONLY the 3 attached Naiwa character refs for exact identity): Standing slightly off-center right in the sunlit mid-foreground temple courtyard, occupying strictly 1/4 to 1/3 of the vertical frame height (NOT half the frame!), posed in a relaxed front-3/4 explorer stance facing slightly left toward the temple steps with one hand raised gently in curiosity. 100% faithful Naiwa anatomy: continuous neckless bowling-pin pear-shaped body with small narrow rounded head (head above mouth ~1/5 of total height), prominent round belly, smooth tail-less pure yellow back; bright lemon-yellow upper skin fading softly to warm golden-orange, large creamy off-white oval belly patch, wrists and ankles smoothly fading to dark grayish-brown; tactile matte-satin soft-vinyl clay finish (no wet glossy shine); smooth rounded arched head dome with ZERO protruding frog eye-bumps; two flat solid vivid emerald-green circular eyes with pure solid black round pupils (ZERO white sclera, ZERO catchlight dot, no dark outline, no eyelids); tiny straight shadow smile line; ZERO blush, ZERO nostrils, ZERO eyebrows; 4-finger rounded mitten hands (1 short thumb + 3 blunt fingers) and flat wide 3-toed feet resting naturally on beveled limestone bricks with soft grounded ambient-occlusion contact shadow and crisp angled shadow (NO glowing cyan ring under feet). Strictly naked and bare-headed: NO hat, NO leaf cap, NO backpack, NO scarf, NO clothes or collar.

100% ORIGINAL COHESIVE ARCHITECTURE & 2K-4K PBR MATERIAL BENCHMARK (35mm lens, game-playable third-person/hero angle):
- Foreground Framing & Ground: Framed loosely on far edges by weathered chipped rounded limestone pillars matching the panoramic scene. Razor-crisp 2K-4K PBR 1:2 interlocking weathered limestone paving bricks with worn beveled edges, subtle fossil pitting, and velvety dark olive-green moss growing strictly inside shaded recessed seams, blending via feathered dwarf moss and centimeter-scale pale gravel along courtyard edges. Two shallow rainwater puddles and wet stone slabs near a carved side water channel reflect bright blue sky (wet roughness 0.25-0.42 sharply contrasting dry matte stone roughness 0.80-0.92 and velvety moss 0.88-0.96).
- Center-Left Hero Temple Portal: A broad 10-step weathered semicircular-to-straight limestone staircase ascending to an ORIGINAL two-tier teardrop-arched sanctuary portal draped in overhanging ivy vines. Lintel and pilasters feature ONLY clean minimalist carved concentric water-ripple rings and symmetrical leaf-vein geometric reliefs (ZERO face sculptures!). Suspended beneath the upper arch is a weathered warm-brass and verdigris-patina ancient tidebell with hanging braided rope. Along the staircase edge, clear turquoise spring water cascades smoothly down a stepped stone aqueduct channel with crisp sunlit underwater caustics.
- Right Split-Level Traversal Wall (SAME ANCIENT LIMESTONE ERA — NO MODERN BUILDING!): A lower terraced ancient limestone retaining wall with carved water spouts and moss curtains, holding a weathered timber-and-rope climbable ladder, a stone lantern post topped with warm brass trim, and a tall wooden pole flying a worn warm-yellow cloth pennant marking the secondary upper gameplay route. Nearby sit two ancient carved clay amphora jars and a small patch of removable dark slate-purple dried salt-crust silt partially blocking a secondary drain grate.
- Background Depth: Through and behind the open rounded portal rises a sunlit cylindrical limestone sanctuary bell-tower with cascading waterfall mist against vivid cobalt-to-cyan sky with soft white cumulus clouds and cool cyan aerial haze.

LIGHTING & COLOR: 50-degree oblique warm golden-white daylight key light (~65%) from upper-left carving clear bevel highlights across every stair riser and concentric relief; cool sky-cyan ambient fill (~30%) preserving crisp brick joints and deep archway interiors in cool slate-teal / warm taupe-violet shadows (never crushed black); subtle natural subsurface translucency on sunlit ivy leaves. Strict 60/30/10 palette matching the panoramic key art.

STRICT EXCLUSIONS: 100% original cohesive ancient sanctuary—NO Mayan/Aztec face carvings, NO giant blue ice crystals, NO modern concrete industrial building, NO metal industrial yellow ladder, NO chain-link fence, NO starfish stickers, NO wall graffiti or symbols, NO plastic crates, NO cannons, NO text/HUD/logos/watermarks, NO other game characters, NO green frog skin, NO eye highlights or sclera, NO hat/clothes, NO floating orbs, NO neon lights, NO 2D black outlines, NO pristine plastic flat blocks, NO crushed black shadows.
```

#### [P0-4] `MAT01`｜8 格 PBR 材质球与无缝地表标杆（`--ref`: `REF_CC0_BRICK`, `REF_CC0_ROCK`）
```text
Clean studio-lit 16:9 3D PBR material calibration sheet displaying a crisp 2-row by 4-column grid (8 equal square tiles) of stylized semi-realistic 3D game material shader spheres sitting on matching flat beveled sample swatches, neutral soft sky-gray studio backdrop, consistent 45-degree warm daylight key light + cool sky ambient fill, 65% real micro-surface PBR realism + 35% clean readable sculptural readability, Blender Cycles look, zero 2D outlines, NO text or labels.

Top row (left to right):
1. Weathered pale warm-gray coastal limestone paving bricks (1:2 interlocking beveled blocks, subtle micro-pitting, matte roughness 0.85, dark olive moss tucked only in recessed mortar joints).
2. Wet dark blue-gray layered coastal basalt rock (glossy damp splash sheen roughness 0.30, crisp horizontal fracture strata, faint salt spray lines).
3. Organic feathered olive-emerald dwarf moss and short coastal grass blending seamlessly over pale centimeter-scale gravel soil (matte velvety roughness 0.92, natural non-neon green).
4. Crystal-clear turquoise shallow ocean and spring water cube/sphere with soft refracted sunlit white caustics, smooth wave ripples, white foam crest edge, IOR 1.33.

Bottom row (left to right):
5. Ancient hammered warm brass and heavily oxidized verdigris-patina bronze metal (matte chalky teal patina inside engraved concentric water-ripple grooves, worn semi-glossy golden metal on raised bevels).
6. Sun-bleached weathered driftwood timber planks bound with braided hemp rope and a swatch of worn warm-yellow woven canvas banner cloth (dry fibrous roughness 0.88).
7. Antagonist "Silt-Crust" corruption material: dark damp slate-indigo mud crusted with rough matte pale-gray sea-salt mineral clusters (sharp contrast between wet dark mud 0.22 and dry gritty salt 0.88).
8. Hero character soft-vinyl clay skin material: smooth warm lemon-yellow to golden-orange vertical gradient with subtle velvety micro-satin roughness 0.62 and gentle warm subsurface scatter (zero wet glossy slime).

STRICT EXCLUSIONS: NO text, NO numbers, NO UI frames, NO logos, NO neon glowing materials, NO purple sci-fi energy, NO 2D cel outlines.
```

#### [P1-1] `ARC01`｜原创建筑模块化套件与 5 大可玩机关（`--ref`: `SELF_S01`, `REF_CC0_BRICK`, `REF_CC0_ROCK`）
```text
Clean 16:9 3D game environment asset kit sheet arranged neatly with generous spacing on a bright neutral pale warm-gray studio background, stylized semi-realistic PBR rendering (65% detailed weathered textures, 35% clean bold modular blockout geometry ready for Blender and Godot 4), matching the exact pale warm-gray coastal limestone, olive-emerald moss, verdigris bronze, and warm timber world of the attached key art. Consistent 3/4 isometric presentation angle, warm oblique studio daylight with soft grounded contact shadows, ZERO 2D ink outlines, NO text or labels.

Top row — 6 MODULAR ARCHITECTURAL KIT PIECES (all featuring beveled edges, subtle moss in crevices, and minimalist concentric water-ripple + leaf-vein reliefs only):
1. Grand rounded teardrop limestone archway gate with chipped voussoir blocks and hanging ivy.
2. Curved semicircular 6-step beveled limestone staircase module.
3. Trio of smooth weathered limestone pillars (tall intact column, mid broken fluted stump, square base plinth with ripple carving).
4. Low ruined coastal parapet wall section with worn capstones and mossy cracks.
5. Carved U-shaped raised stone aqueduct water trough with damp interior algae stains.
6. Verdigris-bronze stone sluice gate frame with vertical sliding water shutter.

Bottom row — 5 INTERACTIVE GAMEPLAY MECHANISMS (clear warm-gold and verdigris visual affordances):
7. Resonance Tidebell Shrine: waist-to-tall carved teardrop stone arch hanging a hammered golden-bronze bell with strike clapper and frayed rope.
8. Weathered timber-and-rope climbable wall ladder paired with a wooden guide pole bearing a warm-yellow worn cloth pennant.
9. Ancient Buoyant Lily-Stone Pad: circular carved limestone-and-moss floating platform ringed with hollow copper float pods.
10. Elastic Reed-Drum Bounce Pad: low wide cylindrical carved stone rim stretched with taut golden-tan woven kelp-leather drumhead painted with simple concentric ripple rings.
11. Timber & Bronze Zipline Anchor Post with pulley hook and warm-yellow cloth ribbon tag.

STRICT EXCLUSIONS: 100% original ancient coastal masonry—NO text, NO arrows, NO blueprints lines, NO Mayan face carvings, NO blue ice crystals, NO modern concrete/steel/plastic props, NO chain-link fences, NO cyberpunk neon, NO 2D black outlines.
```

#### [P1-2] `CHR01`｜主角奶蛙 6 组核心动作与表情（`--ref`: `REF_NAIWA_SHEET`, `REF_NAIWA_34`, `REF_NAIWA_CLOSE`）
```text
Clean 16:9 3D game character action pose and animation keyframe reference sheet featuring the EXACT Naiwa character from the 3 attached reference sheets, arranged in a neat 2-row by 3-column grid (6 full-body poses) on a bright clean neutral light-gray studio background, soft oblique studio daylight with soft physical AO ground shadows directly under feet (NO glowing rings), stylized semi-realistic 3D PBR soft-vinyl clay shading, ZERO 2D black ink outlines, NO text or labels.

ABSOLUTE CHARACTER FIDELITY LOCK (MUST hold across all 6 poses): Continuous neckless bowling-pin pear-shaped body (head above mouth ~1/5 of total height), round protruding belly, smooth tail-less pure yellow back; bright lemon-yellow upper skin fading downward to warm golden-orange, large creamy off-white oval belly patch, wrists and ankles fading to dark grayish-brown; tactile matte-satin soft-vinyl clay texture (no wet slime gloss); smooth arched narrow head with ZERO protruding frog eye-bumps; flat solid vivid emerald-green round ring eyes with pure solid black round pupils (ZERO white sclera, ZERO highlight dots, no eyelids, no dark outline); tiny straight subtle shadow mouth line (may open slightly into small oval only in surprised/victory poses); ZERO blush, ZERO nostrils, ZERO eyebrows; 4-finger rounded mitten hands and flat wide 3-toed feet; STRICTLY NAKED AND BARE-HEADED (zero hat, zero leaf cap, zero backpack, zero scarf, zero clothes).

6 FULL-BODY GAMEPLAY POSES:
- Top-left: Relaxed Exploration Idle (front-3/4 stance, gentle weight shift, arms hanging loosely, calm slight smile line).
- Top-center: Energetic Sprint Run (side-3/4 view leaning forward, arms pumping back/forth, belly bouncing, one wide 3-toed foot lifted mid-stride).
- Top-right: High Apex Jump (joyful upward stretch, both 4-finger arms raised, stubby legs tucked upward slightly).
- Bottom-left: Belly-Bounce Ground Slam Anticipation (mid-air puffed round belly angled downward, arms flared wide for elastic squash-and-stretch readability).
- Bottom-center: Bell-Strike / Push Action (planted wide stance, right arm swinging forward enthusiastically toward an imaginary bell).
- Bottom-right: Happy Discovery / Victory Hop (front view slight hop, tiny open 'o' happy mouth shadow, both arms cheered up slightly).

STRICT EXCLUSIONS: NO text, NO frame borders, NO weapons or hats in this base sheet, NO eye highlights, NO white sclera, NO frog eye-bumps, NO green skin, NO tails, NO 2D black outlines.
```

#### [P1-3] `NPC01`｜3 位原创岛屿友方 NPC（`--ref`: `REF_NAIWA_SHEET`, `SELF_S01`）
```text
Clean 16:9 3D game friendly NPC character lineup sheet displaying 3 ORIGINAL charming non-human island resident characters standing side-by-side (each shown in front-3/4 hero pose with a smaller silhouette-accurate back-view beside or behind them) on a bright clean pale warm-gray studio background, matching the tactile matte-satin 3D stylized PBR world and soft playful proportions of the attached yellow character and limestone sanctuary (NO 2D black ink outlines, NO text or labels).

1. Left — Elder Tide-Keeper (Wise Stone-Turtle Mason): Short stout friendly elderly coastal tortoise standing upright on chunky mossy feet; dome-shaped pale warm-gray limestone-textured shell with carved concentric ripple marks and tiny patches of velvety olive moss on top; warm cream-sage matte skin; wears ONLY a simple tattered woven ochre-yellow neck shawl and carries a small brass tuning fork hanging from a hemp cord; gentle squinting crescent eyes, warm calm smile.
2. Center — Shell-Pack Peddler (Cosmetic & Skin Shopkeeper): Cheerful plump rounded hermit-crab / sea-snail merchant creature with soft matte coral-terracotta and cream-beige vinyl-clay skin; carries an oversized spiral ivory-and-teal shell on its back fitted with tiny wooden shelves holding rolled colored cloth swatches, miniature straw hat charm, and tiny brass trinkets; simple glossy-black button eyes with friendly minimal design; 3-finger stubby warm hands welcoming the player.
3. Right — Dewdrop Pip (Tiny Floating Water-Sprout Guide Spirit): Cute small floating teardrop-shaped spirit (1/3 the height of the others) made of clear matte-translucent pale turquoise spring water wearing a single tiny carved circular verdigris-bronze bell cap at its very tip with a single budding olive-green leaf; two tiny simple solid dark dots for eyes; soft gentle contact shadow floating beneath it (no harsh neon bloom).

MATERIAL & LIGHTING: Soft 45-degree warm studio daylight + cool sky fill; harmonious matte ceramic, weathered limestone, woven hemp cloth, warm brass, and tactile soft-vinyl clay surfaces matching the exact 65% PBR / 35% stylized ratio.

STRICT EXCLUSIONS: 100% original silhouettes—NO Mario/Toad/Zelda Korok/Kirby/Animal Crossing clones, NO human anime characters, NO text labels, NO heavy 2D black ink outlines, NO glowing purple magic, NO harsh neon bloom, NO dark scary horror features.
```

#### [P1-4] `ENM01`｜4 种原创普通敌方怪物（`--ref`: `SELF_S01`, `REF_CC0_ROCK`）
```text
Clean 16:9 3D game enemy creature design sheet featuring 4 ORIGINAL stylized semi-realistic PBR adversaries arranged evenly side-by-side in dynamic 3/4 action stances on a bright clean pale neutral-gray studio background, designed for an upbeat colorful coastal temple adventure (mischievous and clearly readable threats, NOT bloody or grimdark horror). Matches the world of weathered limestone, wet basalt, oxidized verdigris bronze, and antagonist dark slate-indigo "Silt-Crust" sea-salt corruption. Pure 3D lighting, soft grounded AO shadows, ZERO 2D black ink outlines, NO text or labels.

1. Far-Left — Salt-Roller Beetle (Basic Patrol / Charger, small): Low rounded pebble-shaped marine pill-bug encrusted with rough pale sea-salt crystals over dark slate-indigo matte carapace; two tiny muted amber-orange glowing slit eyes (weak point: exposed soft terracotta belly when flipped by player slam).
2. Mid-Left — Cracked Amphora Construct (Melee Guardian, medium): Squat stocky ancient terracotta clay pot automaton with two stubby carved basalt legs and chunky stone paddle-arms; bound in tarnished verdigris-bronze bands; overflowing at the open top rim with bubbling dark slate-indigo silt mud (weak point: brass bell-plug lid wobbling on top of its head).
3. Mid-Right — Conch-Spout Turret (Stationary Ranged Enemy, medium): Heavy fluted spiral limestone-and-salt barnacle turret rooted in a clump of dark silt-crust on a small stone base; fires globules of dense mud/water from its wide trumpet mouth; ringed with weathered rusty-bronze valves.
4. Far-Right — Moss-Wing Glider (Aerial Swooper, small-medium): Bat-like / manta-like ancient carved slate-and-canvas glider kite spirit brought to life by silt-crust, featuring jagged olive-teal frayed woven cloth wings stretched over weathered bronze ribs, round ceramic core mask with simple geometric concentric swirl (no human face), and trailing salt-crust tail streamers.

SHARED VISUAL LANGUAGE: Dark slate-indigo silt mud (roughness 0.22), gritty pale salt crystals (0.88), weathered terracotta/basalt (0.84), tarnished bronze (0.50), and subtle warm amber-coral warning accents (#E86A3A) for instant player readability.

STRICT EXCLUSIONS: 100% original designs—NO Goomba/Koopa/Bokoblin/Octorok/Waddle Dee lookalikes, NO skulls/gore/blood, NO text labels, NO neon purple laser effects, NO 2D black outlines.
```

#### [P1-5] `BOS01`｜关底 Boss「沉潮古钟巨像」（`--ref`: `SELF_S01`, `REF_NAIWA_SHEET`, `REF_CC0_BRICK`）
```text
Clean 16:9 3D game boss concept sheet presenting ONE monumental ORIGINAL ancient construct boss: "The Sunken Bell-Golem", displayed on a bright neutral pale sky-gray studio backdrop with one large dynamic front-3/4 hero render on the left (65% width) and two smaller orthographic turnaround views (side view and back view) stacked or paired on the right (35% width), plus a tiny scale reference of the yellow pear-shaped Naiwa standing near its foot (Naiwa is only ~1/8 of the Boss's height!). Stylized semi-realistic 3D PBR quality (65% weathered stone/bronze/salt-crust surface realism, 35% clean iconic readable silhouettes), Blender Cycles / Godot 4 Forward+ look, ZERO 2D black ink outlines, NO text or labels.

BOSS DESIGN — 100% ORIGINAL SHAPE LANGUAGE (matching Tidebell Sanctuary's teardrop arch, ripple carving, and tidebell motif):
- Torso: A colossal inverted cracked verdigris-patina and hammered warm-brass ancient tidebell forming the entire dome-shaped torso and broad shoulders, decorated with giant carved concentric water-ripple rings and hanging wet kelp vines.
- Head / Core (CLEAR WEAK POINT): Nestled inside the upper teardrop limestone collar notch is a round carved bronze resonator orb with a single warm amber-gold horizontal slit aperture; the back turnaround view reveals a large cracked dark slate-indigo salt-crust plug blocking the bell's rear resonance vent (primary attackable weak spot when stunned!).
- Limbs: Two massive articulated forearms built from stacked beveled coastal limestone column drums chained together with thick rusted bronze links, ending in broad flat 3-block stone slam-fists dripping with dark silt mud and shallow seawater; two heavy short pillar-like dark wet basalt legs supporting its weight solidly (grounded heavy AO contact shadow).
- Storytelling Corruption: One shoulder and lower bell rim are heavily encrusted with lumpy dark slate-indigo wet silt mud and gritty white sea-salt barnacle clusters showing it is an ancient benevolent guardian clogged and driven haywire.

LIGHTING: Strong 45-degree warm daylight key light + cool sky-cyan fill so all tarnished bronze crevices, moss clumps, and stacked stone joints stay crisply legible with zero crushed black.

STRICT EXCLUSIONS: 100% original silhouette—NO Zelda Talus/Guardian/Colgera, NO Shadow of the Colossus clones, NO human skull or demon face, NO robotic sci-fi glowing wires, NO purple neon, NO text labels, NO 2D black outlines.
```

#### [P2-1] `VFX01`｜主角 5 大核心技能 VFX 关键帧（`--ref`: `REF_NAIWA_SHEET`, `SELF_S01`）
```text
Clean 16:9 3D game combat and traversal VFX concept sheet arranged in a tidy 5-panel grid layout (3 panels top row, 2 wider panels bottom row) showcasing crisp, readable real-time Godot 4 Forward+ stylized water-and-sound effects performed by the EXACT naked bare-headed yellow pear-shaped Naiwa character (lemon-yellow to golden-orange, cream oval belly, emerald-green solid ring eyes with black pupils, zero highlights, dark gray-brown hands/feet, NO hat or clothes). Each panel uses a simple clean dimly-shaded slate-teal limestone floor swatch and open sky-blue background so bright water foam and warm golden soundwave shapes read cleanly. Pure 3D mesh-based VFX shaders (ribbons, shockwave rings, sculpted splash crests), ZERO messy sparkle dust, ZERO 2D black outlines, NO text or labels.

1. Top-left — Belly-Ripple Slam: Naiwa landing a squishy ground pound on beveled limestone bricks, radiating TWO clean concentric sculpted turquoise water rings rimmed with crisp white stylized foam crests and 4-5 tiny leaping pebble chips.
2. Top-center — Tidebell Sonic Pulse: Naiwa swinging a hand to emit expanding translucent warm golden-brass geometric soundwave arcs shaped like concentric thin ripple rings that shatter a small clump of dark salt-crust crystals.
3. Top-right — Bubble-Glide Dash: Naiwa sliding forward gracefully encased on its belly-front by a streamlined crescent wave of clear turquoise water with trailing sculpted white foam ribbons and 3 crisp refracting water droplets.
4. Bottom-left — Kelp-Vine / Water Tether Grapple: Naiwa mid-air firing a taut braided olive-green kelp/water energy rope ending in a golden water-droplet ring hooked onto a weathered brass grapple ring post across a small chasm.
5. Bottom-right — Tide-Echo Ultimate Burst: Naiwa standing centered with arms raised as a wide sculpted fountain pillar of sunlit turquoise seawater spirals upward around it with three crisp orbiting translucent brass-gold harmonic chime rings and localized gentle mist droplets at the base (restrained, clear focal silhouette, NOT blinding full-screen explosion).

STRICT EXCLUSIONS: NO generic purple/pink anime lightning, NO messy screen-filling glitter/star particles, NO comic words ("BOOM/POW"), NO text labels, NO HUD, NO 2D black outlines, NO giving Naiwa a hat/clothes.
```

#### [P2-2] `SKN01`｜主角 6 套可更换外观皮肤（`--ref`: `REF_NAIWA_SHEET`, `REF_NAIWA_34`, `REF_NAIWA_CLOSE`）
```text
Clean 16:9 3D game unlockable character skins showcase sheet arranged in a tidy 2-row by 3-column grid (6 full-body front-3/4 renders) featuring the EXACT yellow pear-shaped Naiwa body, height, silhouette proportions, cream oval belly patch visibility, flat solid emerald-green ring eyes with pure black pupils (zero white sclera, zero highlights), tiny straight mouth line, and dark gray-brown 4-finger hands / 3-toed feet from the attached references, wearing modular cosmetic attachments built for Godot 4 bone sockets (head_socket, neck_socket, back_socket). Bright neutral light-gray studio backdrop, soft 45-degree warm daylight + soft ground AO shadows, stylized semi-realistic PBR materials (woven cloth, hammered brass, ceramic, kelp fiber), ZERO 2D black ink outlines, NO text or labels.

CRITICAL RULE: All 6 outfits MUST remain 100% instantly recognizable as Naiwa (keep the pear body, narrow head dome shape, emerald ring eyes, and cream belly visible or echoed; NO full-face helmets!).

Top row (left to right):
1. Classic Original (Base Skin — Baseline): Completely naked bare-headed Naiwa (reference control, zero accessories, lemon-yellow to golden-orange soft-vinyl skin).
2. Tidechime Scout (Starter Unlock): Simple woven faded-yellow linen neck scarf pinned with a tiny bronze bell charm + a small rounded cork-and-hemp woven water-canteen satchel strapped neatly to the side.
3. Rain-Cove Fisherman: Tiny resting natural braided conical straw sun-hat (NOT a lotus leaf!) tilted slightly back so full face reads clearly + short cropped muted slate-blue oilcloth shoulder poncho leaving the round cream belly fully visible.

Bottom row (left to right):
4. Ancient Bell-Keeper (Temple Set): Small delicate semicircular open verdigris-bronze and warm-brass circlet resting behind the eyes + short ceremonial off-white linen waist sash patterned with subtle teal concentric water-ripple embroidery.
5. Coral-Reef Diver (Color & Material Variant): Skin softly re-tinted to sunny pastel peach-coral fading to warm apricot with soft ivory belly + cute miniature round brass-rimmed clear glass diving goggles pushed UP onto the forehead (never covering the emerald eyes!) + tiny bamboo snorkel tube strapped on the back.
6. Porcelain Sanctuary Relic (Prestige Variant): Tactile glazed crackle-celadon ivory-and-gold ceramic skin material variant (keeping subtle yellow-cream warm pear body sheen and exact green-ring black eyes) with tiny inlaid kintsugi warm-gold seam lines and two tiny sprouting olive moss tufts on the shoulder.

STRICT EXCLUSIONS: NO lotus-leaf frog hats, NO green frog skins, NO Mario caps, NO Link tunics, NO modern streetwear/hoodies/sneakers, NO full-face masks hiding the eyes, NO text labels, NO 2D black outlines, NO eye sparkle highlights.
```

#### [P2-3] `WPN01`｜6 件原创可更换手部武器与工具（`--ref`: `SELF_S01`, `REF_CC0_BRICK`）
```text
Clean 16:9 3D game weapon and exploration tool design sheet displaying 6 ORIGINAL whimsical-yet-grounded ancient coastal tools laid out neatly in a 2-row by 3-column grid (isolated floating 3/4 view per item with consistent handle scale sized for a chubby 4-finger mitten hand grip) on a bright neutral pale warm-gray studio background. Stylized semi-realistic 3D PBR rendering (65% real hammered bronze, driftwood grain, nacre shell, matte ceramic, braided hemp; 35% chunky readable hero-silhouette proportions), soft oblique studio daylight with subtle ground drop shadows, ZERO 2D black ink outlines, NO text or labels.

1. Top-left — Brass Bell-Mallet (Starter Balanced Hammer): Chunky turned driftwood handle wrapped in faded yellow hemp cord, topped with a smooth rounded barrel-shaped warm-brass and leather-padded chime striker carved with concentric ripple rings.
2. Top-center — Bamboo Tide-Flute Staff (Sonic / Range Rod): Slightly curved sun-bleached coastal bamboo staff capped with a miniature slotted verdigris-bronze whistling bell orb and a fluttering tiny warm-yellow cloth tassel.
3. Top-right — Nacre-Shell Buckler Disc (Shield / Boomerang): Smooth round pearlescent ivory-and-turquoise giant sea-shell disc reinforced with a riveted bronze rim bearing leaf-vein engravings.
4. Bottom-left — Reed-Claw Grapple Reel (Traversal Tool): Compact carved limestone-and-brass spool grip coiled with braided olive-green kelp rope ending in a blunted three-prong rounded bronze anchor claw shaped like a tiny flower bud.
5. Bottom-center — Basalt Salt-Breaker Maul (Heavy Tier-2 Weapon): Heavy beveled octagonal chunk of wet dark blue-gray basalt studded with clean pale-white geometric sea-salt crystals, cinched by thick tarnished bronze straps onto a stout rope-bound oak haft.
6. Bottom-right — Twin Coral Chime-Clubs (Fast Dual Percussion): A matched pair of short bulbous polished terracotta-and-brass rattle drumsticks with hollow ringed heads containing smooth rattling pebbles.

STRICT EXCLUSIONS: 100% original playful coastal adventure aesthetic—NO realistic modern guns, NO bloody medieval swords/axes, NO sci-fi neon lightsabers, NO Zelda Master Sword lookalikes, NO text labels, NO stats UI, NO 2D black outlines.
```

#### [P2-4] `S03`｜次级生态氛围对比双联图（`--ref`: `SELF_S01`, `REF_NAIWA_SHEET`, `REF_CC0_BRICK`, `REF_CC0_ROCK`）
```text
Clean 16:9 split-screen 2-panel side-by-side 3D game environment atmosphere comparison concept art (divided down the exact center by a thin clean solid white vertical 4px hairline) set inside the EXACT same original Tidebell Sanctuary world as the attached panoramic key art, stylized semi-realistic PBR pipeline (65% physical surface realism, 35% clean bold sculpted forms), Godot 4 Forward+ quality, ZERO 2D black ink outlines, NO text or labels.

- LEFT PANEL — Zone 1: Tidechime Cove Starter Village (Morning High-Key Warmth): Peaceful sunlit pale sand harbor with clear shallow sparkling turquoise water over visible sandy ripples and submerged pebbles; weathered driftwood wooden pier with tied hemp mooring ropes and a small round-bellied wooden skiff; two cozy small domed pale-limestone cottages draped in climbing vines, warm yellow cloth pennant banners fluttering between timber poles, small brass lanterns, and a tiny distant bare-headed yellow pear-shaped Naiwa (1/10 panel height, no hat/clothes) standing on the dock facing the sea.
- RIGHT PANEL — Zone 4: Mistbell Basalt Gorge (Cool Misty Midday Contrast): Dramatic cool-lit coastal canyon carved from wet dark blue-gray layered basalt cliffs (glossy splash-zone roughness 0.30); soaring teardrop-shaped ancient limestone viaduct bridge high above; twin white waterfalls plunging into a deep emerald-teal pool veiled in soft volumetric daylight mist shafts pouring through the rocky canopy; glowing warm-amber ancient brass hanging guide lanterns mounted on wet stone niches lighting safe stepping lily-pads; a tiny distant bare-headed yellow pear-shaped Naiwa (1/10 panel height) standing on a mossy stone ledge gazing into the misty gorge. All shadowed rock crevices remain cleanly readable in cool slate-teal (NEVER crushed black).

STRICT EXCLUSIONS: 100% original cohesive world—NO text, NO UI, NO watermarks, NO modern buildings, NO Mayan face carvings, NO giant blue ice crystals, NO neon purple lights, NO 2D black outlines, NO crushed black shadows.
```
