# Nintendo 3D 风格化资产总目录（CATALOG）

> 生成时间：2026-12-06T02:00:00.078Z | 收录资产总计：**123** 条 | 结构化元数据：[`metadata.json`](./metadata.json)

## 总览与各维度统计

### 按核心维度统计（光影 / 着色器 / 模型 / UI / 收件箱灵感）

| 维度 | 数量 | 占比 |
| --- | ---: | ---: |
| 光影 | 5 | 4.1% |
| 着色器 | 3 | 2.4% |
| 光影/着色器（复合参考） | 9 | 7.3% |
| 模型 | 83 | 67.5% |
| UI | 7 | 5.7% |
| 收件箱灵感 | 16 | 13.0% |
| **合计** | **123** | **100.0%** |

### 按采集来源统计

| 来源渠道 | 数量 |
| --- | ---: |
| kenney | 30 |
| quaternius | 25 |
| poly-pizza | 20 |
| kaykit | 15 |
| inbox:github.com | 13 |
| github-search | 12 |
| github-seed | 5 |
| inbox:threejs.org | 1 |
| inbox:oyasumi-gamedev.com | 1 |
| inbox:transitions.dev | 1 |

---

## 一、光影与着色器（Seed & Shaders）

| 标题（本地资产） | 来源链接 | 所属维度 | 核心视觉亮点 | 推荐复用方式 |
| --- | --- | --- | --- | --- |
| [artemnovitckii/claude-animation-skills](./01_seed_and_shaders/discovered/artemnovitckii__claude-animation-skills.md) | [github.com/artemnovitckii/claude-animation-...](https://github.com/artemnovitckii/claude-animation-skills) (★2030) | 光影/着色器 | 风格化水面/岸边白沫；移轴景深微缩感；暖调半球光/柔和或接触阴影 | 提取水面顶点波浪与深度差岸边白沫 Shader，替换场景水体材质 |
| [blendi-remade/dioramas](./01_seed_and_shaders/discovered/blendi-remade__dioramas.md) | [github.com/blendi-remade/dioramas](https://github.com/blendi-remade/dioramas) (★987) | 光影/着色器 | 风格化水面/岸边白沫；箱庭微缩景观构图；圆润游戏 UI / 弹跳反馈 | 提取水面顶点波浪与深度差岸边白沫 Shader，替换场景水体材质 |
| [sloemo01/diorama](./01_seed_and_shaders/seeds/sloemo01__diorama.md) | [github.com/sloemo01/diorama](https://github.com/sloemo01/diorama) (★806) | 光影/着色器 | 卡通色阶/Toon 着色；风格化水面/岸边白沫；箱庭微缩景观构图 | 提取水面顶点波浪与深度差岸边白沫 Shader，替换场景水体材质 |
| [ZyFou/ProceduralTerrains](./01_seed_and_shaders/seeds/ZyFou__ProceduralTerrains.md) | [github.com/ZyFou/ProceduralTerrains](https://github.com/ZyFou/ProceduralTerrains) (★760) | 光影/着色器 | 风格化水面/岸边白沫；箱庭微缩景观构图；暖调半球光/柔和或接触阴影 | 提取水面顶点波浪与深度差岸边白沫 Shader，替换场景水体材质 |
| [SahilK-027/Elemental-Serenity](./01_seed_and_shaders/seeds/SahilK-027__Elemental-Serenity.md) | [github.com/SahilK-027/Elemental-Serenity](https://github.com/SahilK-027/Elemental-Serenity) (★279) | 光影 | 箱庭微缩景观构图；圆润游戏 UI / 弹跳反馈 | 提取打光色温、阴影软度及核心渲染器参数作为场景模板复用 |
| [CarlesRojas/ha-diorama](./01_seed_and_shaders/discovered/CarlesRojas__ha-diorama.md) | [github.com/CarlesRojas/ha-diorama](https://github.com/CarlesRojas/ha-diorama) (★165) | 光影/着色器 | 风格化水面/岸边白沫；箱庭微缩景观构图；暖调半球光/柔和或接触阴影 | 提取水面顶点波浪与深度差岸边白沫 Shader，替换场景水体材质 |
| [AirsupHQ/factory-skill](./01_seed_and_shaders/discovered/AirsupHQ__factory-skill.md) | [github.com/AirsupHQ/factory-skill](https://github.com/AirsupHQ/factory-skill) (★126) | 光影 | 移轴景深微缩感；箱庭微缩景观构图；暖调半球光/柔和或接触阴影 | 抽取 EffectComposer / BokehPass 移轴参数与窄 FOV 相机配置营造微缩玩具景深 |
| [norio/three-stylized-water](./01_seed_and_shaders/discovered/norio__three-stylized-water.md) | [github.com/norio/three-stylized-water](https://github.com/norio/three-stylized-water) (★82) | 着色器 | 风格化水面/岸边白沫 | 提取水面顶点波浪与深度差岸边白沫 Shader，替换场景水体材质 |
| [thaslle/stylized-water](./01_seed_and_shaders/discovered/thaslle__stylized-water.md) | [github.com/thaslle/stylized-water](https://github.com/thaslle/stylized-water) (★77) | 着色器 | 风格化水面/岸边白沫 | 提取水面顶点波浪与深度差岸边白沫 Shader，替换场景水体材质 |
| [Gaurav2693/ai-office](./01_seed_and_shaders/discovered/Gaurav2693__ai-office.md) | [github.com/Gaurav2693/ai-office](https://github.com/Gaurav2693/ai-office) (★75) | 光影 | 箱庭微缩景观构图；圆润游戏 UI / 弹跳反馈；高饱和玩具/粘土光滑质感 | 提取打光色温、阴影软度及核心渲染器参数作为场景模板复用 |
| [danieljan-design/noxe-pixel-engine](./01_seed_and_shaders/discovered/danieljan-design__noxe-pixel-engine.md) | [github.com/danieljan-design/noxe-pixel-engine](https://github.com/danieljan-design/noxe-pixel-engine) (★73) | 光影/着色器 | 卡通色阶/Toon 着色；风格化水面/岸边白沫；箱庭微缩景观构图 | 提取水面顶点波浪与深度差岸边白沫 Shader，替换场景水体材质 |
| [StarKnightt/summer-cycle](./01_seed_and_shaders/discovered/StarKnightt__summer-cycle.md) | [github.com/StarKnightt/summer-cycle](https://github.com/StarKnightt/summer-cycle) (★73) | 着色器 | 卡通色阶/Toon 着色；风格化水面/岸边白沫 | 提取水面顶点波浪与深度差岸边白沫 Shader，替换场景水体材质 |
| [educlopez/diorama](./01_seed_and_shaders/seeds/educlopez__diorama.md) | [github.com/educlopez/diorama](https://github.com/educlopez/diorama) (★65) | 光影/着色器 | 风格化水面/岸边白沫；箱庭微缩景观构图；圆润游戏 UI / 弹跳反馈 | 提取水面顶点波浪与深度差岸边白沫 Shader，替换场景水体材质 |
| [earthwalker17/map-of-middle-earth](./01_seed_and_shaders/discovered/earthwalker17__map-of-middle-earth.md) | [github.com/earthwalker17/map-of-middle-earth](https://github.com/earthwalker17/map-of-middle-earth) (★63) | 光影/着色器 | 风格化水面/岸边白沫；箱庭微缩景观构图；暖调半球光/柔和或接触阴影 | 提取水面顶点波浪与深度差岸边白沫 Shader，替换场景水体材质 |
| [jasonsturges/three-low-poly](./01_seed_and_shaders/discovered/jasonsturges__three-low-poly.md) | [github.com/jasonsturges/three-low-poly](https://github.com/jasonsturges/three-low-poly) (★63) | 光影 | 暖调半球光/柔和或接触阴影 | 提取打光色温、阴影软度及核心渲染器参数作为场景模板复用 |
| [taruma/StageFlow](./01_seed_and_shaders/discovered/taruma__StageFlow.md) | [github.com/taruma/StageFlow](https://github.com/taruma/StageFlow) (★63) | 光影 | 箱庭微缩景观构图 | 提取打光色温、阴影软度及核心渲染器参数作为场景模板复用 |
| [chongdashu/threejs-forest-census](./01_seed_and_shaders/seeds/chongdashu__threejs-forest-census.md) | [github.com/chongdashu/threejs-forest-census](https://github.com/chongdashu/threejs-forest-census) (★35) | 光影/着色器 | 高饱和玩具/粘土光滑质感 | 参考 MeshToonMaterial 渐变贴图（GradientMap）或自定义 GLSL 光照阶梯与描边 Pass |

## 二、CC0 3D 模型资产（Characters / Nature / Props / Terrain）

| 标题（本地资产） | 来源链接 | 所属维度 | 核心视觉亮点 | 推荐复用方式 |
| --- | --- | --- | --- | --- |
| [3dcardkitfantasy](./02_3d_models_cc0/previews/quaternius__3dcardkitfantasy.jpg) | [quaternius.com/packs/3dcardkitfantasy.html](https://quaternius.com/packs/3dcardkitfantasy.html) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Animated Characters Protagonists](./02_3d_models_cc0/previews/kenney__animated-characters-protagonists.png) | [kenney.nl/assets/animated-characters-prota...](https://kenney.nl/assets/animated-characters-protagonists) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Bestiarydungeonmonsterskit](./02_3d_models_cc0/previews/quaternius__bestiarydungeonmonsterskit.jpg) | [quaternius.com/packs/bestiarydungeonmonsterskit...](https://quaternius.com/packs/bestiarydungeonmonsterskit.html) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Birch Trees](./02_3d_models_cc0/previews/poly-pizza__r7qmwzb7nk.webp) | [poly.pizza/m/R7qMWzb7nk](https://poly.pizza/m/R7qMWzb7nk) | 模型 | 高饱和玩具/粘土光滑质感 | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Blaster Kit](./02_3d_models_cc0/previews/kenney__blaster-kit.png) | [kenney.nl/assets/blaster-kit](https://kenney.nl/assets/blaster-kit) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Blocky Characters](./02_3d_models_cc0/previews/kenney__blocky-characters.png) | [kenney.nl/assets/blocky-characters](https://kenney.nl/assets/blocky-characters) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Car Kit](./02_3d_models_cc0/previews/kenney__car-kit.png) | [kenney.nl/assets/car-kit](https://kenney.nl/assets/car-kit) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Charactersfantasyraces](./02_3d_models_cc0/previews/quaternius__charactersfantasyraces.jpg) | [quaternius.com/packs/charactersfantasyraces.html](https://quaternius.com/packs/charactersfantasyraces.html) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [City Kit (Commercial)](./02_3d_models_cc0/previews/kenney__city-kit-commercial.png) | [kenney.nl/assets/city-kit-commercial](https://kenney.nl/assets/city-kit-commercial) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [City Kit (Industrial)](./02_3d_models_cc0/previews/kenney__city-kit-industrial.png) | [kenney.nl/assets/city-kit-industrial](https://kenney.nl/assets/city-kit-industrial) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [City Kit (Roads)](./02_3d_models_cc0/previews/kenney__city-kit-roads.png) | [kenney.nl/assets/city-kit-roads](https://kenney.nl/assets/city-kit-roads) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [City Kit (Suburban)](./02_3d_models_cc0/previews/kenney__city-kit-suburban.png) | [kenney.nl/assets/city-kit-suburban](https://kenney.nl/assets/city-kit-suburban) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Cube Pets](./02_3d_models_cc0/previews/kenney__cube-pets.png) | [kenney.nl/assets/cube-pets](https://kenney.nl/assets/cube-pets) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Cubeworldkit](./02_3d_models_cc0/previews/quaternius__cubeworldkit.jpg) | [quaternius.com/packs/cubeworldkit.html](https://quaternius.com/packs/cubeworldkit.html) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Dead Trees](./02_3d_models_cc0/nature_foliage.json) | [poly.pizza/m/F5I0Q7TwO5](https://poly.pizza/m/F5I0Q7TwO5) | 模型 | 高饱和玩具/粘土光滑质感 | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Downtowncitymegakit](./02_3d_models_cc0/previews/quaternius__downtowncitymegakit.jpg) | [quaternius.com/packs/downtowncitymegakit.html](https://quaternius.com/packs/downtowncitymegakit.html) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Factory Kit](./02_3d_models_cc0/previews/kenney__factory-kit.png) | [kenney.nl/assets/factory-kit](https://kenney.nl/assets/factory-kit) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Fantasy Town Kit](./02_3d_models_cc0/previews/kenney__fantasy-town-kit.png) | [kenney.nl/assets/fantasy-town-kit](https://kenney.nl/assets/fantasy-town-kit) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Fantasypropsmegakit](./02_3d_models_cc0/previews/quaternius__fantasypropsmegakit.jpg) | [quaternius.com/packs/fantasypropsmegakit.html](https://quaternius.com/packs/fantasypropsmegakit.html) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Graveyard Kit](./02_3d_models_cc0/previews/kenney__graveyard-kit.png) | [kenney.nl/assets/graveyard-kit](https://kenney.nl/assets/graveyard-kit) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [KayKit - Character Animations](./02_3d_models_cc0/previews/kaykit__kaykit-character-animations.png) | [kaylousberg.itch.io/kaykit-character-animations](https://kaylousberg.itch.io/kaykit-character-animations) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [KayKit - Character Pack : Adventurers](./02_3d_models_cc0/previews/kaykit__kaykit-adventurers.png) | [kaylousberg.itch.io/kaykit-adventurers](https://kaylousberg.itch.io/kaykit-adventurers) | 模型 | 美学关键词命中: stylized, low poly, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [KayKit - Character Pack : Skeletons](./02_3d_models_cc0/previews/kaykit__kaykit-skeletons.jpg) | [kaylousberg.itch.io/kaykit-skeletons](https://kaylousberg.itch.io/kaykit-skeletons) | 模型 | 美学关键词命中: stylized, low poly, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [KayKit - Dungeon Pack](./02_3d_models_cc0/previews/kaykit__kaykit-dungeon-pack.png) | [kaylousberg.itch.io/kaykit-dungeon-pack](https://kaylousberg.itch.io/kaykit-dungeon-pack) | 模型 | 美学关键词命中: stylized, low poly, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [KayKit - Forest Nature Pack](./02_3d_models_cc0/previews/kaykit__kaykit-forest.png) | [kaylousberg.itch.io/kaykit-forest](https://kaylousberg.itch.io/kaykit-forest) | 模型 | 风格化风吹草叶 | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [KayKit - Medieval Hexagon Pack](./02_3d_models_cc0/previews/kaykit__kaykit-medieval-hexagon.jpg) | [kaylousberg.itch.io/kaykit-medieval-hexagon](https://kaylousberg.itch.io/kaykit-medieval-hexagon) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [KayKit - Mixed Bag 1](./02_3d_models_cc0/previews/kaykit__mixed-bag-1.png) | [kaylousberg.itch.io/mixed-bag-1](https://kaylousberg.itch.io/mixed-bag-1) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [KayKit - Mixed Bag 2](./02_3d_models_cc0/previews/kaykit__mixed-bag-2.png) | [kaylousberg.itch.io/mixed-bag-2](https://kaylousberg.itch.io/mixed-bag-2) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [KayKit - Platformer Pack](./02_3d_models_cc0/previews/kaykit__kaykit-platformer.jpg) | [kaylousberg.itch.io/kaykit-platformer](https://kaylousberg.itch.io/kaykit-platformer) | 模型 | 美学关键词命中: low poly, platformer | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [KayKit : Block Bits](./02_3d_models_cc0/previews/kaykit__block-bits.jpg) | [kaylousberg.itch.io/block-bits](https://kaylousberg.itch.io/block-bits) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [KayKit : Board Game Bits](./02_3d_models_cc0/previews/kaykit__board-game-bits.png) | [kaylousberg.itch.io/board-game-bits](https://kaylousberg.itch.io/board-game-bits) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [KayKit : Fantasy Weapons Bits](./02_3d_models_cc0/previews/kaykit__fantasy-weapons-bits.png) | [kaylousberg.itch.io/fantasy-weapons-bits](https://kaylousberg.itch.io/fantasy-weapons-bits) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [KayKit : Holiday Bits](./02_3d_models_cc0/previews/kaykit__holiday-bits.png) | [kaylousberg.itch.io/holiday-bits](https://kaylousberg.itch.io/holiday-bits) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [KayKit : Resource Bits](./02_3d_models_cc0/previews/kaykit__resource-bits.jpg) | [kaylousberg.itch.io/resource-bits](https://kaylousberg.itch.io/resource-bits) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [KayKit : RPG Tools Bits](./02_3d_models_cc0/previews/kaykit__rpg-tools-bits.png) | [kaylousberg.itch.io/rpg-tools-bits](https://kaylousberg.itch.io/rpg-tools-bits) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Maple Trees](./02_3d_models_cc0/previews/poly-pizza__igftqd0pjo.webp) | [poly.pizza/m/iGFtQd0PJO](https://poly.pizza/m/iGFtQd0PJO) | 模型 | 高饱和玩具/粘土光滑质感 | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Medievalvillagemegakit](./02_3d_models_cc0/previews/quaternius__medievalvillagemegakit.jpg) | [quaternius.com/packs/medievalvillagemegakit.html](https://quaternius.com/packs/medievalvillagemegakit.html) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Mini Characters](./02_3d_models_cc0/characters.json) | [kenney.nl/assets/mini-characters](https://kenney.nl/assets/mini-characters) | 模型 | 高饱和玩具/粘土光滑质感 | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Mini Dungeon](./02_3d_models_cc0/previews/kenney__mini-dungeon.png) | [kenney.nl/assets/mini-dungeon](https://kenney.nl/assets/mini-dungeon) | 模型 | 高饱和玩具/粘土光滑质感 | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Mini Forest](./02_3d_models_cc0/previews/kenney__mini-forest.png) | [kenney.nl/assets/mini-forest](https://kenney.nl/assets/mini-forest) | 模型 | 高饱和玩具/粘土光滑质感 | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Mini Shop](./02_3d_models_cc0/previews/kenney__mini-shop.png) | [kenney.nl/assets/mini-shop](https://kenney.nl/assets/mini-shop) | 模型 | 高饱和玩具/粘土光滑质感 | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Mini Skate](./02_3d_models_cc0/previews/kenney__mini-skate.png) | [kenney.nl/assets/mini-skate](https://kenney.nl/assets/mini-skate) | 模型 | 高饱和玩具/粘土光滑质感 | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Minigolf Kit](./02_3d_models_cc0/previews/kenney__minigolf-kit.png) | [kenney.nl/assets/minigolf-kit](https://kenney.nl/assets/minigolf-kit) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Modular Cave Kit](./02_3d_models_cc0/previews/kenney__modular-cave-kit.png) | [kenney.nl/assets/modular-cave-kit](https://kenney.nl/assets/modular-cave-kit) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Modular Dungeon Kit](./02_3d_models_cc0/previews/kenney__modular-dungeon-kit.png) | [kenney.nl/assets/modular-dungeon-kit](https://kenney.nl/assets/modular-dungeon-kit) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Modular Space Kit](./02_3d_models_cc0/previews/kenney__modular-space-kit.png) | [kenney.nl/assets/modular-space-kit](https://kenney.nl/assets/modular-space-kit) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Modularcharacteroutfitsfantasy](./02_3d_models_cc0/previews/quaternius__modularcharacteroutfitsfantasy.jpg) | [quaternius.com/packs/modularcharacteroutfitsfan...](https://quaternius.com/packs/modularcharacteroutfitsfantasy.html) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Modularscifimegakit](./02_3d_models_cc0/previews/quaternius__modularscifimegakit.jpg) | [quaternius.com/packs/modularscifimegakit.html](https://quaternius.com/packs/modularscifimegakit.html) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Palm Trees](./02_3d_models_cc0/previews/poly-pizza__vyslw9dei6.webp) | [poly.pizza/m/VYslw9DEi6](https://poly.pizza/m/VYslw9DEi6) | 模型 | 高饱和玩具/粘土光滑质感 | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Pine](./02_3d_models_cc0/previews/poly-pizza__zt62gcekxz.webp) | [poly.pizza/m/Zt62gceKXZ](https://poly.pizza/m/Zt62gceKXZ) | 模型 | 高饱和玩具/粘土光滑质感 | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Pine](./02_3d_models_cc0/previews/poly-pizza__79gmllnweb.webp) | [poly.pizza/m/79gmlLnweB](https://poly.pizza/m/79gmlLnweB) | 模型 | 高饱和玩具/粘土光滑质感 | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Pine](./02_3d_models_cc0/previews/poly-pizza__699sfulcn2.webp) | [poly.pizza/m/699sFuLCN2](https://poly.pizza/m/699sFuLCN2) | 模型 | 高饱和玩具/粘土光滑质感 | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Pine Trees](./02_3d_models_cc0/previews/poly-pizza__oytdty0fr6.webp) | [poly.pizza/m/oYtDty0fR6](https://poly.pizza/m/oYtDty0fR6) | 模型 | 高饱和玩具/粘土光滑质感 | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Pine Trees](./02_3d_models_cc0/previews/poly-pizza__w8zaiyjk8c.webp) | [poly.pizza/m/w8ZaiYjK8C](https://poly.pizza/m/w8ZaiYjK8C) | 模型 | 高饱和玩具/粘土光滑质感 | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Pirate Kit](./02_3d_models_cc0/previews/kenney__pirate-kit.png) | [kenney.nl/assets/pirate-kit](https://kenney.nl/assets/pirate-kit) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Piratekit](./02_3d_models_cc0/previews/quaternius__piratekit.jpg) | [quaternius.com/packs/piratekit.html](https://quaternius.com/packs/piratekit.html) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Platformer Kit](./02_3d_models_cc0/previews/kenney__platformer-kit.png) | [kenney.nl/assets/platformer-kit](https://kenney.nl/assets/platformer-kit) | 模型 | 美学关键词命中: stylized, low-poly, platformer | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Scifiessentialskit](./02_3d_models_cc0/previews/quaternius__scifiessentialskit.jpg) | [quaternius.com/packs/scifiessentialskit.html](https://quaternius.com/packs/scifiessentialskit.html) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Scifimodularguns](./02_3d_models_cc0/buildings_props.json) | [quaternius.com/packs/scifimodularguns.html](https://quaternius.com/packs/scifimodularguns.html) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Stylizednaturemegakit](./02_3d_models_cc0/previews/quaternius__stylizednaturemegakit.jpg) | [quaternius.com/packs/stylizednaturemegakit.html](https://quaternius.com/packs/stylizednaturemegakit.html) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Sushirestaurantkit](./02_3d_models_cc0/previews/quaternius__sushirestaurantkit.jpg) | [quaternius.com/packs/sushirestaurantkit.html](https://quaternius.com/packs/sushirestaurantkit.html) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Toonshootergamekit](./02_3d_models_cc0/buildings_props.json) | [quaternius.com/packs/toonshootergamekit.html](https://quaternius.com/packs/toonshootergamekit.html) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Tree](./02_3d_models_cc0/previews/poly-pizza__6pwiq7hsrhr.webp) | [poly.pizza/m/6pwiq7hSrHr](https://poly.pizza/m/6pwiq7hSrHr) | 模型 | 高饱和玩具/粘土光滑质感 | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡（注意：该条目为 CC-BY 协议，复用前请核实并保留作者署名） |
| [Tree](./02_3d_models_cc0/previews/poly-pizza__qztx0ahhcy.webp) | [poly.pizza/m/qZtx0AHhcy](https://poly.pizza/m/qZtx0AHhcy) | 模型 | 高饱和玩具/粘土光滑质感 | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Tree](./02_3d_models_cc0/previews/poly-pizza__avoxahrpwe.webp) | [poly.pizza/m/aVOxaHRPWe](https://poly.pizza/m/aVOxaHRPWe) | 模型 | 高饱和玩具/粘土光滑质感 | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Tree](./02_3d_models_cc0/nature_foliage.json) | [poly.pizza/m/QVOop92WmG](https://poly.pizza/m/QVOop92WmG) | 模型 | 高饱和玩具/粘土光滑质感 | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Tree](./02_3d_models_cc0/previews/poly-pizza__t9kbsfydxz.webp) | [poly.pizza/m/t9KbsfYdXz](https://poly.pizza/m/t9KbsfYdXz) | 模型 | 高饱和玩具/粘土光滑质感 | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Tree](./02_3d_models_cc0/nature_foliage.json) | [poly.pizza/m/YWjGDJ9F7g](https://poly.pizza/m/YWjGDJ9F7g) | 模型 | 风格化风吹草叶；高饱和玩具/粘土光滑质感 | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Trees](./02_3d_models_cc0/previews/poly-pizza__juzojhhoyr.webp) | [poly.pizza/m/jUzojhHoYR](https://poly.pizza/m/jUzojhHoYR) | 模型 | 高饱和玩具/粘土光滑质感 | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Trees](./02_3d_models_cc0/previews/poly-pizza__etfgnvsifv.webp) | [poly.pizza/m/etFGNvsiFv](https://poly.pizza/m/etFGNvsiFv) | 模型 | 高饱和玩具/粘土光滑质感 | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Twisted Tree](./02_3d_models_cc0/nature_foliage.json) | [poly.pizza/m/8oraKn9m0x](https://poly.pizza/m/8oraKn9m0x) | 模型 | 高饱和玩具/粘土光滑质感 | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Twisted Tree](./02_3d_models_cc0/previews/poly-pizza__gvtsmmuzv7.webp) | [poly.pizza/m/GVTsMmuzv7](https://poly.pizza/m/GVTsMmuzv7) | 模型 | 高饱和玩具/粘土光滑质感 | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Twisted Tree](./02_3d_models_cc0/previews/poly-pizza__9awlx82xuf.webp) | [poly.pizza/m/9aWlx82xUf](https://poly.pizza/m/9aWlx82xUf) | 模型 | 高饱和玩具/粘土光滑质感 | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Ultimatefantasyrts](./02_3d_models_cc0/buildings_props.json) | [quaternius.com/packs/ultimatefantasyrts.html](https://quaternius.com/packs/ultimatefantasyrts.html) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Ultimatemodularcharacters](./02_3d_models_cc0/buildings_props.json) | [quaternius.com/packs/ultimatemodularcharacters....](https://quaternius.com/packs/ultimatemodularcharacters.html) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Ultimatemodularwomen](./02_3d_models_cc0/buildings_props.json) | [quaternius.com/packs/ultimatemodularwomen.html](https://quaternius.com/packs/ultimatemodularwomen.html) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Ultimatemonsters](./02_3d_models_cc0/buildings_props.json) | [quaternius.com/packs/ultimatemonsters.html](https://quaternius.com/packs/ultimatemonsters.html) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Ultimateplatformer](./02_3d_models_cc0/buildings_props.json) | [quaternius.com/packs/ultimateplatformer.html](https://quaternius.com/packs/ultimateplatformer.html) | 模型 | 美学关键词命中: low-poly, platformer | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Ultimatespacekit](./02_3d_models_cc0/buildings_props.json) | [quaternius.com/packs/ultimatespacekit.html](https://quaternius.com/packs/ultimatespacekit.html) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Ultimatestylizednature](./02_3d_models_cc0/buildings_props.json) | [quaternius.com/packs/ultimatestylizednature.html](https://quaternius.com/packs/ultimatestylizednature.html) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Universalanimationlibrary](./02_3d_models_cc0/previews/quaternius__universalanimationlibrary.jpg) | [quaternius.com/packs/universalanimationlibrary....](https://quaternius.com/packs/universalanimationlibrary.html) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Universalanimationlibrary2](./02_3d_models_cc0/previews/quaternius__universalanimationlibrary2.jpg) | [quaternius.com/packs/universalanimationlibrary2...](https://quaternius.com/packs/universalanimationlibrary2.html) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [Universalbasecharacters](./02_3d_models_cc0/previews/quaternius__universalbasecharacters.jpg) | [quaternius.com/packs/universalbasecharacters.html](https://quaternius.com/packs/universalbasecharacters.html) | 模型 | 美学关键词命中: stylized, low-poly | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |

## 三、任天堂风 UI 与 HUD 代码片段（UI Packs & HUD Snippets）

| 标题（本地资产） | 来源链接 | 所属维度 | 核心视觉亮点 | 推荐复用方式 |
| --- | --- | --- | --- | --- |
| [Board Game Icons](./03_nintendo_ui_refs/previews/kenney__board-game-icons.png) | [kenney.nl/assets/board-game-icons](https://kenney.nl/assets/board-game-icons) | UI | 美学关键词命中: hud, game ui | 复用圆角控件、图标图集与弹跳缩放缓动（scale 0.92→1.06→1.0）搭建轻快 HUD |
| [Crosshair Pack](./03_nintendo_ui_refs/previews/kenney__crosshair-pack.png) | [kenney.nl/assets/crosshair-pack](https://kenney.nl/assets/crosshair-pack) | UI | 美学关键词命中: hud, game ui | 复用圆角控件、图标图集与弹跳缩放缓动（scale 0.92→1.06→1.0）搭建轻快 HUD |
| [Input Prompts](./03_nintendo_ui_refs/previews/kenney__input-prompts.png) | [kenney.nl/assets/input-prompts](https://kenney.nl/assets/input-prompts) | UI | 美学关键词命中: hud, game ui | 复用圆角控件、图标图集与弹跳缩放缓动（scale 0.92→1.06→1.0）搭建轻快 HUD |
| [Mobile Controls](./03_nintendo_ui_refs/previews/kenney__mobile-controls.png) | [kenney.nl/assets/mobile-controls](https://kenney.nl/assets/mobile-controls) | UI | 美学关键词命中: hud, game ui | 复用圆角控件、图标图集与弹跳缩放缓动（scale 0.92→1.06→1.0）搭建轻快 HUD |
| [UI Pack - Adventure](./03_nintendo_ui_refs/previews/kenney__ui-pack-adventure.png) | [kenney.nl/assets/ui-pack-adventure](https://kenney.nl/assets/ui-pack-adventure) | UI | 圆润游戏 UI / 弹跳反馈 | 复用圆角控件、图标图集与弹跳缩放缓动（scale 0.92→1.06→1.0）搭建轻快 HUD |
| [UI Pack - Pixel Adventure](./03_nintendo_ui_refs/previews/kenney__ui-pack-pixel-adventure.png) | [kenney.nl/assets/ui-pack-pixel-adventure](https://kenney.nl/assets/ui-pack-pixel-adventure) | UI | 圆润游戏 UI / 弹跳反馈 | 复用圆角控件、图标图集与弹跳缩放缓动（scale 0.92→1.06→1.0）搭建轻快 HUD |
| [UI Pack - Sci-Fi](./03_nintendo_ui_refs/previews/kenney__ui-pack-sci-fi.png) | [kenney.nl/assets/ui-pack-sci-fi](https://kenney.nl/assets/ui-pack-sci-fi) | UI | 圆润游戏 UI / 弹跳反馈 | 复用圆角控件、图标图集与弹跳缩放缓动（scale 0.92→1.06→1.0）搭建轻快 HUD |

## 四、本地收件箱灵感与视觉拆解（Inbox Links & Image Reviews）

| 标题（本地资产） | 来源链接 | 所属维度 | 核心视觉亮点 | 推荐复用方式 |
| --- | --- | --- | --- | --- |
| [GitHub - DavidHDev/react-bits: The largest open-source library of animated, interactive, and customizable React & Next.js components for building standout web products and experiences. Built for humans and AI agents.](./04_inbox_processed/links_archive.md) | [github.com/DavidHDev/react-bits](https://github.com/DavidHDev/react-bits) | 收件箱灵感 | 215+React动画组件与Shader背景/5大创意资产工具；美学关键词命中: shader | 提取打光色温、阴影软度及核心渲染器参数作为场景模板复用 |
| [GitHub - dimforge/rapier: 2D and 3D physics engines focused on performance.](./04_inbox_processed/links_archive.md) | [github.com/dimforge/rapier](https://github.com/dimforge/rapier) | 收件箱灵感 | Rust高性能2D与3D游戏物理引擎/支持Web与Bevy；圆润低多边形风格化资产 | 提取打光色温、阴影软度及核心渲染器参数作为场景模板复用 |
| [GitHub - EL4CTEO/blender-skills: Professional Blender 5.3 workflows as Agent Skills for Claude Code, Codex, Gemini CLI, Copilot and Cursor: modeling, UVs, PBR, baking, rigging, animation, export and QA.](./04_inbox_processed/links_archive.md) | [github.com/EL4CTEO/blender-skills](https://github.com/EL4CTEO/blender-skills) | 收件箱灵感 | 28套Blender 5.3建模材质烘焙NPR与游戏优化Skill；圆润低多边形风格化资产 | 提取打光色温、阴影软度及核心渲染器参数作为场景模板复用 |
| [GitHub - emilkowalski/skills: Skills for Designers and Engineers.](./04_inbox_processed/links_archive.md) | [github.com/emilkowalski/skills](https://github.com/emilkowalski/skills) | 收件箱灵感 | Emil Kowalski 20套UI动效与缓动曲线审美Skill；圆润游戏 UI / 弹跳反馈 | 提取打光色温、阴影软度及核心渲染器参数作为场景模板复用 |
| [GitHub - gamedev-skills/awesome-gamedev-agent-skills: Make games with your AI coding agent: 79 game-dev skills and a router for Godot, Unity, Unreal, Roblox, three.js, Phaser and 6 more engines. Checked on the real engines.](./04_inbox_processed/links_archive.md) | [github.com/gamedev-skills/awesome-gamedev-a...](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) | 收件箱灵感 | 79个跨12引擎游戏开发Skill/含Three.js与着色器；圆润低多边形风格化资产 | 提取打光色温、阴影软度及核心渲染器参数作为场景模板复用 |
| [GitHub - img2threejs/img2threejs: Rebuild the object in a reference image as a code-only, procedural, quality-gated, animation-ready Three.js model. Token-efficient image-to-3D.](./04_inbox_processed/links_archive.md) | [github.com/img2threejs/img2threejs](https://github.com/img2threejs/img2threejs) | 收件箱灵感 | 参考图重建纯代码Three.js模型/多视角防穿模门控；圆润低多边形风格化资产 | 提取打光色温、阴影软度及核心渲染器参数作为场景模板复用 |
| [GitHub - majidmanzarpour/threejs-game-skills: Agent skills for building playable, polished Three.js browser games with gameplay, AAA-style graphics, UI, QA, and optional AI-generated 3D, image, and audio assets.](./04_inbox_processed/links_archive.md) | [github.com/majidmanzarpour/threejs-game-skills](https://github.com/majidmanzarpour/threejs-game-skills) | 收件箱灵感 | Three.js游戏全栈10套Skill/VFX起步包/Playwright验收；圆润游戏 UI / 弹跳反馈 | 提取打光色温、阴影软度及核心渲染器参数作为场景模板复用 |
| [GitHub - microsoft/TRELLIS.2: Native and Compact Structured Latents for 3D Generation](./04_inbox_processed/links_archive.md) | [github.com/microsoft/TRELLIS.2](https://github.com/microsoft/TRELLIS.2) | 收件箱灵感 | 微软4B开源图生3D模型/O-Voxel与全PBR材质GLB；圆润低多边形风格化资产 | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [GitHub - patch-gg/pixelfx: 244 pixel art effects, every one a small piece of code. Plus a Claude Code skill to make your own.](./04_inbox_processed/links_archive.md) | [github.com/patch-gg/pixelfx](https://github.com/patch-gg/pixelfx) | 收件箱灵感 | 244种纯代码像素特效/雪碧图序列与顿帧打击演出；圆润低多边形风格化资产 | 提取打光色温、阴影软度及核心渲染器参数作为场景模板复用 |
| [GitHub - ProfRino/Blender-MCP-Assembly-Skill: Blender Assembly is a geometry-building skill for creating reliable 3D models in Blender via MCP. It helps prevent common modelling errors by planning object connections, using correct primitive scaling, avoiding faulty cylinder rotations, verifying overlaps, and auditing final transforms.](./04_inbox_processed/links_archive.md) | [github.com/ProfRino/Blender-MCP-Assembly-Skill](https://github.com/ProfRino/Blender-MCP-Assembly-Skill) | 收件箱灵感 | Blender MCP防穿模防错位3D装配几何规范；圆润低多边形风格化资产 | 提取打光色温、阴影软度及核心渲染器参数作为场景模板复用 |
| [GitHub - wheresryan22/anatomy: An agent skill for creating detailed, interactive isometric illustrations of real-world machines and complex systems. Generates polished SVGs with optional WebGL shaders and 3D effects.](./04_inbox_processed/links_archive.md) | [github.com/wheresryan22/anatomy](https://github.com/wheresryan22/anatomy) | 收件箱灵感 | 等距3D交互SVG与WebGL着色器/几何防穿模审计；箱庭微缩景观构图 | 提取打光色温、阴影软度及核心渲染器参数作为场景模板复用 |
| [GitHub - wrong-nebula/forma: A 1.2 MB pure-Rust rewrite of headless Blender built for AI agents — 3D B-rep modeling engine, CLI, and MCP server](./04_inbox_processed/links_archive.md) | [github.com/wrong-nebula/forma](https://github.com/wrong-nebula/forma) | 收件箱灵感 | 1.7MB纯Rust无头3D B-rep建模引擎/GLB导出/MCP；圆润低多边形风格化资产 | 导入 `.glb` 后开启光滑法线与低粗糙度标准/卡通材质，配合圆形接触阴影直接拼装关卡 |
| [GitHub - ZSeven-W/dsh-game-studio: Describe a small game in one sentence, play it in the DeepSeek Harness sidebar, swap in AI art, and publish to GitHub Pages or Cloudflare in one click.](./04_inbox_processed/links_archive.md) | [github.com/ZSeven-W/dsh-game-studio](https://github.com/ZSeven-W/dsh-game-studio) | 收件箱灵感 | 2D与3D体素Three.js模板/自动试玩与微信小游戏<4MB导出；圆润低多边形风格化资产 | 提取打光色温、阴影软度及核心渲染器参数作为场景模板复用 |
| [three.js examples](./04_inbox_processed/links_archive.md) | [threejs.org/examples](https://threejs.org/examples/) | 收件箱灵感 | Three.js 官方示例库/移轴景深与卡通着色参考；圆润低多边形风格化资产 | 提取打光色温、阴影软度及核心渲染器参数作为场景模板复用 |
| [Transitions.dev: UI transitions for AI agents](./04_inbox_processed/links_archive.md) | [transitions.dev](https://transitions.dev/) | 收件箱灵感 | 48+即复制CSS交互过渡与AI UI生成动效库；圆润游戏 UI / 弹跳反馈 | 提取打光色温、阴影软度及核心渲染器参数作为场景模板复用 |
| [おやすみゲーム開発部 \| 誰でもゲーム、漫画、アニメーションを、楽しく作れるように。](./04_inbox_processed/links_archive.md) | [oyasumi-gamedev.com/tools](https://oyasumi-gamedev.com/tools/) | 收件箱灵感 | 基于真实地图与高程数据的3D街区与场景构图搭建；圆润低多边形风格化资产 | 提取打光色温、阴影软度及核心渲染器参数作为场景模板复用 |

---

## 如何将本素材库直接喂给 AI 开发任天堂风格 3D 小游戏

1. **先读索引再按需取码（省 Token 且精准）**：不要一次性让 AI 读取整个目录；先让 AI 阅读本 `CATALOG.md` 或 `metadata.json` 按 `dimension` / `category` 筛选 2~4 个目标条目，再根据表格中的本地路径定点读取代码或模型目录。
2. **复用光影与着色器底座**：从 `01_seed_and_shaders/` 提取暖调 `HemisphereLight`、`PCFSoftShadowMap`、圆形接触阴影、Toon 色阶渐变、岸边白沫水面、风吹草叶 `InstancedMesh` 与 `BokehPass` 移轴景深参数，直接固化为游戏的 `SceneLighting` 与 `PostProcessing` 模块。
3. **拼装 CC0 3D 模型与粘土材质**：直接加载 `02_3d_models_cc0/` 下的 `.glb` 模型，统一改写材质为低金属度高质感粘土风（`roughness: 0.55~0.75, metalness: 0.02~0.08`）或 `MeshToonMaterial`，并在角色/道具脚底挂载圆形接触阴影贴片。
4. **套用圆润 UI 与视觉拆解参数**：结合 `03_nintendo_ui_refs/` 的圆角 HUD 样式与弹跳缓动（`0.92 -> 1.06 -> 1.0`），并参考 `04_inbox_processed/image_reviews/` 内填写的配色 Hex 与焦距参数草稿完成最终美术统一。

### 推荐给 AI Coding Agent 的启动提示词示例

```text
请先读取 _nintendo_3d_vault/CATALOG.md 与 _nintendo_3d_vault/metadata.json，
从中挑选最匹配「箱庭微缩 + 暖调半球光 + 卡通水面/草地 + 圆润弹跳 UI」的本地参考文件，
再按文件路径精准读取对应 Shader 代码片段、CC0 模型与配色参数草稿，用于搭建我的 Three.js 小游戏场景。
```
