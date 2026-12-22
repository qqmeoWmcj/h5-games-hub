# AI 游戏开发：提示词工程与 3D 资产全链路实战宝典

> **定位**：融合本次通过 `cua-driver` 在 X 实时新捕获的 **8 条高赞一手前沿实践**（[`x_cua_live_notes.json`](./x_cua_live_notes.json)）与仓库既有的 **75 条 X 书签 + 107 份开源源码解析**（[`STUDY_INDEX.md`](../05_x_bookmarks_study/STUDY_INDEX.md)、[`x_bookmarks_deep_insights.md`](./x_bookmarks_deep_insights.md)），直接服务于“**提示词怎么写 → 游戏制作怎么下指令 → 游戏资产怎么找/存/用**”三大实战痛点。

---

## 第一章：提示词怎么写（从“盲盒抽卡”升级到“确定性工程”）

从本轮新抓 `@VaneAILab`（126 件动效定稿心法）、`@Saboo_Shubham_`（642★ 缓存量化）、`@de1lymoon`（683★ 模型激活）与既往 `uw-mode` / `@0xCodila` 得出一条颠覆共识：**好 Prompt 不是“写得更礼貌更长”，而是把隐性专业审美与工程边界写成可验证的硬约束。**

### 1.1 五大核心底层法则
1. **静态前置 + 永不中途改写 System Prompt（降本 20 倍）**：
   - 据 `@Saboo_Shubham_` 实测，Agent 每轮带 50,000 tokens 上下文时，在 Gemini 4 Neon 上不命中缓存每轮约 **$0.15**，命中缓存仅 **$0.0075**。将角色规则、`DESIGN.md`、工具说明书与游戏规范全部放进**开头完全静态的前缀区域**，对话中途严禁往开头插入时间、状态变量或动态改写规则。
2. **「参考 + 规则黑名单 + 末句防反水锁」三件套（`@VaneAILab` 今日刚发心法）**：
   - AI 没有参照物时就会退回最俗套的“默认平均值”（UI 就是紫蓝渐变+毛玻璃；3D 就是默认高光灰球或 2D 粗黑线）。
   - 下单必须包含：**① 明确风格参照物 / `AI 复刻包`（定稿参数 + 约束）** + **② 黑名单禁令（禁止什么）** + **③ 末尾防自发加戏锁**（例如：`Only implement what is specified above. Do NOT add extra neon glows, generic gradients, text overlays, or unrequested cards.`）。
3. **「触发式规则（Trigger → Action）」取代空洞说教（`uw-mode`）**：
   - 写“代码要优雅、注意性能”毫无作用；必须改写成 **`[触发条件] -> 必须做什么 / 禁止做什么`**。例如：`[同一前提连修 2 次失败] -> 强制熔断停手，写出隐含假设并重查根因`；`[一次提 >= 3 个功能] -> 必须先砍出“本次不做”清单`。
4. **用「行业术语」拉齐上限，删掉防御性废话（`@chasen_liao` + `01_prompts_playbook`）**：
   - 用 **分级顿帧（2帧/6帧 Hitstop）、土狼时间（Coyote Time）、输入预存（Input Buffering）、Seeded RNG、Depth-fade 白沫、粗糙度对比** 代替“手感更爽、画面更高级”；同时显式声明“直接给结论与修改方案，禁止输出免责声明和防御性客套”。
5. **生成与验收彻底物理隔离（`@GeekCatX` + `@0xCodila`）**：
   - **永远不要让生成器自己打分**（防 Goodhart 自我欺骗）。必须由无历史上下文的 **Blind Critic** 对着真实渲染截图或自动化脚本输出评分（`< 8.5` 打回重写），并硬编码 `max_iterations` 防死循环。

### 1.2 万能五段式 Prompt 骨架（日常通用）
```text
[1. 角色与静态背景] 你是 <具体专家身份，如 Three.js 图形与玩法工程师>，遵循 <静态规则文件>。
[2. 本次清晰目标与参考锚点] 目标：<一句话可验证产出>；风格/结构严格对齐参考：<附参考图/参考源码路径/DESIGN.md>。
[3. 行业术语与硬约束] 必须使用：<具体技术词汇/参数区间/坐标尺度>；严禁使用：<明确黑名单，如手搓裸几何、墙钟随机、2D描边、无依据臆测>。
[4. 验收门槛与防反水锁] 完成标准：<具体命令/截图维度及及格分>；未跑通的测试必须明确标「未验证」。Do NOT add unrequested features, extra gradients, or decorative text.
```

---

## 第二章：游戏制作专属提示词模板库（5 套直接复制即用）

### 模板 1 · 3D 场景与概念大图定调 Prompt（融入本次两次盲评避坑）
> 专门针对“地图偏小偏窄、水塔贴框、误出 2D 黑色描边、角色脚底发虚或出现假发光圈、招牌生成乱码文字”五大高频坑位设计：

```text
请设计/渲染一张 16:9 宽屏高俯角广角（等效 24-28mm，27°-30° 俯角）任天堂风 3D 游戏生态主视觉：
1. 构图与大尺度：画框顶部必须预留 28%-32% 辽阔天空与体积云呼吸空间，任何建筑/山巅/地标均不得触碰或裁切画框上沿；构建「前景起点平台 → 中景高差主玩区 → 中远景巨构核心地标 → 远景空气透视群山/海湾」四层纵深。
2. 材质与光照：严格采用 lineless 纯 3D 微缩模型 PBR 渲染（STRICTLY NO 2D black outlines, NO cel-shading），区分哑光植绒草地、陶瓷玩具质感与玻璃窗真实纵深反光；暖阳主光配冷青蓝/薰衣草紫彩色软阴影；水体呈浅滩薄荷青至深水宝石蓝渐变与手绘感白沫。
3. 主角比例尺与接地：主角位于前景石阶/栈道起点，占画面很小比例以衬托世界宏大，45°斜侧转身露出正面核心特征，脚底直接踩地并沿太阳方向投射清晰物理接触阴影（AO），禁止在脚底加发光魔法圆环。
4. 零文字零 UI 铁律：所有商店/建筑招牌仅使用无字立体几何浮雕徽章（如咖啡杯/风车/星星）；100% ZERO text, ZERO letters, ZERO numbers, ZERO UI/HUD, ZERO watermarks.
```

### 模板 2 · 核心玩法循环与 Game Feel（打击感/手感）施工 Prompt
```text
基于 <技术栈/脚手架> 实现 <核心玩法切片>，严禁使用“手感更爽”类模糊词，按以下硬指标施工：
1. 确定性与时间步长：核心逻辑跑在固定物理步长（如 60Hz fixedStep），严禁直接调用无种子 Math.random() 与裸 Date.now()，统一使用 seeded RNG（如 mulberry32）并暴露可控测试钩子。
2. 任天堂级操控宽容度：
   - 平台跳跃强制实装 Coyote Time（离台后 90-120ms 仍可起跳）与 Input Buffering（落地前 100-140ms 提前按跳落地瞬发）；
   - 脚下始终投射实时射线测高的椭圆贴地接触阴影，确保 3D 跳台落点零错觉。
3. 打击感与动画反馈（Juice）：
   - 命中/落地注入 Squash & Stretch 挤压拉伸；强命中触发 2-6 帧分级顿帧（Hitstop）与 Trauma 衰减相机震动；
   - UI 与移动虚拟摇杆必须绑定 pointerup / pointercancel / lostpointercapture / window.blur / visibilitychange 防止切后台粘连。
4. 先输出涉及修改文件清单与验证步骤待确认后再改码；改动后以生产构建 + 核心用例实跑输出 PASS/FAIL 证据。
```

### 模板 3 · 材质、Shader 与光影分层调优 Prompt
```text
请按「先造型对齐 → 再材质粗糙度对比 → 再冷暖灯光 → 最后轻量后处理」四阶段升级当前 Three.js 场景视觉，禁止直接全盘加 Bloom 糊掉画面：
1. 灯光配比基准：使用暖白主太阳光（0xfff8ee）开启可控分辨率软阴影 + 天空/地面半球补光（避免死黑）+ 冷青蓝逆向侧补光拉出模型立体轮廓边。
2. 材质层次：给不同材质拉开 roughness / metalness 差异，禁用“万物统一塑料感”；水体加入深度梯度着色与岸边接触白沫；草地/树叶加入柔和顶点色过渡与低频随风摆动。
3. 性能优化边界：所有植被/碎石/路灯/收集物改用 InstancedMesh 合批；支持 ?lowperf=1 自动降阴影分辨率并关闭次要粒子；严格维持单 WebGL Context，并在每次调整后提供 DrawCall 与三角面实测读数。
```

### 模板 4 · 游戏 UI 与动效去 AI 味 Prompt（融合 `Dinggao` × `ZacharyZhang` × `探索发现`）
```text
请按以下游戏 UI 设计契约重构 HUD 与弹窗交互（参考《星之卡比：探索发现》极简按需 HUD + Dinggao 规范）：
1. 常态零遮挡原则：探索态仅保留左下轻量化摇杆与右下 2 枚主按钮；血条/能力徽章在战斗或切帽触发时弹性滑入，满血静止 4 秒后自动淡出；HUD 根容器 pointer-events: none。
2. 禁止清单（严格执行）：禁止默认紫蓝渐变、禁止 AI 发光彩虹边、禁止硬切 display:none、禁止对正在做缩放动画的容器使用 backdrop-filter: blur。
3. 连续性动效参数：弹窗/状态切换采用 cubic-bezier(.32, .72, 0, 1)，旧内容位移前 25%-35% 淡出、新内容位移 45%-55% 后淡入防重影；Boss 血条扣血附带 350ms 延迟收缩的残影条；数字读数强制 tabular-nums。
4. 跨端防重叠：必须预留微信右上胶囊安全区，窄屏手机下右上角资源条自动折行至左上第二行；交付前输出实际渲染检查，不擅自加多余卡片与徽章。
```

### 模板 5 · 独立盲评与多视角防穿模门控 Prompt（不达标不准交差）
```text
你现在作为完全独立的 Visual Blind Critic（零开发对话历史），对照目标标准审查以下产物（截图/四视角转台图/运行指标）：
1. 逐项按 0-10 打分并列出至少 2 条真实可见的缺陷：
   - 空间构图与天空留白（>= 8.5）
   - 3D 质感、光影材质与接触阴影（>= 8.5）
   - 角色/重点元素比例与无穿模悬空（>= 8.0）
   - 纯净度：严查任何乱码文字、多余 UI 贴片、边缘误裁切（>= 9.0）
2. 执行工程级自检：核对 0°/90°/180°/270° 多角度是否有浮空构件、背面漏面或撞帧；统计活跃区 DrawCall 与包体体积是否越线。
3. 严禁虚伪放行：总均分 < 8.5 或任一红线不达标，必须判 NEED_POLISH 并输出精确到坐标/组件名的修改清单打回重做；达到门槛才输出 PASS。
```

---

## 第三章：游戏资产全链路 SOP（怎么找 → 怎么存 → 怎么在项目中运用）

结合本次通过 Cua 新抓到的 `uilianks/kiln`、`Hugging Face 3D 托管` 与此前沉淀的 24 站/MCP 清单，整理出可落地的标准化管线：

### 3.1 第一步：游戏资产怎么找（按需求场景精准选型）

| 需求类型 | 优先推荐渠道 / 工具 | 获取方式与商用/技术特点 | 何时选用 / 避坑红线 |
| :--- | :--- | :--- | :--- |
| **3D 环境 / 建筑 / 角色套件（现成可用）** | **`3DAssets.dev` MCP** (`3dassets.dev`)、<br>**`Kenney`**、`KayKit`、`Quaternius` | **22,000+ CC0 资产**支持接入 MCP 让 AI 直接检索导 `.glb`；风格圆润统一、天生轻量化 | H5/小游戏原型及箱庭底座**首选**；禁止用来源不明高精影视模 |
| **写实地面 / 岩石 / 天空 HDRI** | **`Poly Haven`**、`ambientCG`、`CGBookcase`、**`Fab Megascans`** | 纯 CC0 贴图与 HDRI；2026-11-05 起 Megascans 在 Fab 恢复免费 | 只在需要质感参考或下采样至 `<=1024px` 贴图时取用；禁止直接拖 4K/8K 贴图进 Web |
| **代码/DSL 生成水密道具与动画 GLB** | **`wrong-nebula/forma`**（1.7MB Rust MCP）<br>**`uilianks/kiln`**（`kiln-3d-assets`，本次新获） | `forma` 5-17ms 算严格水密建筑/桥梁/载具 `.glb`；**`kiln` 可直接根据文字用 DSL 生成带自发光/骨骼/关键帧动画的 `.glb`** 并网页预览 | **彻底告别 JS 里手拼 Box/Sphere 积木**；导出后支持进 Blender 二改 |
| **参考图转 3D 资产 / 大模型生成** | **`img2threejs`**、`Blender MCP + Assembly Skill`、**`TRELLIS.2`**（需 ≥24GB GPU） | `img2threejs` 把概念图相机解算+去光照烘焙成纯代码 Three.js 网格 | 角色/地标用 `img2threejs` 投影烘焙；用 `Blender MCP` 必加 `Connection Map >=5mm` 防穿模 |
| **美术风格与 UI 参照库** | **`gameartstyle.loopyhop.com`**、`Game UI Database`、`gameui.matme.info`、`Kenney UI Pack` | 定世界观图谱 + 参考截图 + 现成 CC0 键帽与手机摇杆矢量图标 | 先存 3-5 张目标参考图定出 `DESIGN.md` 再开做 |
| **VFX 与游戏音频** | **`patch-gg/pixelfx`**、`threejs-aaa-vfx-builder`、**`Freesound`**、`Sonniss GDC`、`Pixabay Audio` | `pixelfx` 提供 244 种可改色板零依赖特效；`Sonniss` 含 200GB+ 免费商业可用音效（以及 `@BeyondTheBoxCN` 提示的 GitHub 特效聚合思路） | **检查许可差异**：CC0 免署名随便用；CC-BY（如部分 Sketchfab / Freesound）必须记录原作者进 `CREDITS` |

### 3.2 第二步：游戏资产怎么科学保存与管理

不要把下载的 `zip`、原图、`4K .png` 和最终工程 `.glb` 混在一个目录里！建议采用**双层隔离 + 清单索引**规范：

```text
project_assets_vault/                  # 可放本地独立资产仓或 Hugging Face 3D Dataset（团队共享画廊）
├── 00_raw_staging/                    # 【原始来料区：绝不直接进游戏构建包】
│   ├── cc0_packs/                     # 下载的原始 Kenney/Quaternius/Fab 压缩包与未减面源模型
│   ├── concept_arts/                  # 16:9 概念大图原件（按原生扩展名 .jpg/.png 保存，不乱改后缀）
│   └── raw_audio/                     # 无损 .wav 音效母带
├── 01_normalized_runtime/             # 【进游戏工程区：已减面、压缩、统一尺度的干净资产】
│   ├── models/*.glb                   # Draco / Meshopt 压缩，贴图内嵌 WebP <= 512~1024px
│   ├── textures/*.webp                # 仅保留漫反射/法线/ORM 合并通道
│   └── audio/*.mp3                    # 短 SFX 压缩单声道 96-128kbps
├── asset_manifest.json                # 资产索引：id、原网址、许可证(CC0/CC-BY)、三角面数、尺寸(m)、归属Chunk
└── LICENSES.md                        # 版权溯源与署名台账（上线过审必备）
```

> **团队协作提示（来自本次新获 `@calebfahlgren`）**：利用支持原生 3D 画廊的托管库（如 Hugging Face 公开/私有 Dataset 存放 `.glb/.ply/.splat`），无需每次手动启动引擎即可在浏览器直观巡检全库模型形态与材质是否正确。

### 3.3 第三步：游戏资产怎么高质量运用到项目中（5 步标准化管线）

1. **入库清洗与归一化（进项目前必须过这 4 关）**：
   - **比例尺对齐**：在 Blender/CLI 中统一冻结缩放为 **`1 Three.js unit = 1 meter`**，角色/树/房子底面中心对齐世界原点 **`(0, 0, 0)`**；
   - **材质与面数压缩**：同类道具合并材质球（减少 DrawCall），小道具 `< 2,000` 面、Hero 主角 `< 8,000–12,000` 面；通过 `gltfpack` / `gltf-transform` 开启 Meshopt 或 Draco 压缩与纹理缩小（移动端贴图单边不超过 `512–1024px`）；
   - **去光照（Delight）与多视角门控**：图生/扫描贴图先去光照阴影再由引擎统一打光；关键模型用 `0°/90°/180°/270°` 转台截图校验无破面/无漂浮。
2. **集中加载器与缓存复用（代码中不准写散乱硬编码 URL）**：
   - 封装唯一 `AssetRegistry` 按 `assetId` 读取 `asset_manifest.json`，预加载共用原型并 **`clone()` 或挂载 `InstancedMesh`**（例如 200 棵树/草/金币只发 **1 次 DrawCall**）。
3. **大地图分块与 3 级 LOD 绑定**：
   - 每个区块（Chunk）仅持有所属资产的 ID 引用列表；玩家靠近到 `3×3` 九宫格才异步实例化，远离后按延迟阈值销毁释放显存并 `dispose()` Geometry/Material；远景模型切换至 `LOD2` 低面剪影并由 `Fog` 柔和融合。
4. **可视资产与物理碰撞代理彻底分离**：
   - 永远不要把复杂美术渲染网格直接喂给物理碰撞！用独立隐形简化盒体/胶囊体/凸包（`Collision Proxy`）配合地形高度场负责阻挡与斜坡行走，彻底杜绝复杂大地图穿模、卡死和帧率暴跌。
5. **首包与生态分包（H5 / 微信小游戏上线硬门槛）**：
   - 基础框架 + 主角 + 小镇首关必须压进 **`< 4.00 MB` 主包**；主题大生态模型与高质量音频放入远程 CDN 分包，利用 `Star Iris` 五角星过场动画掩盖加载时间，全过程共享 **1 个 WebGL Context**（鉴赏/商店切换镜头而不新建画布）。

---

## 第四章：本次 `cua-driver` X 研学新增来源清单（与旧 75 条书签 0 重复）

| 序号 | 作者 / 账号 | 实时数据（抓取时） | 原帖直链 | 核心新增收获 |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **不叫韦恩 (`@VaneAILab`)** | `427 likes / 740 bookmarks` | [`2129450720747466978`](https://x.com/VaneAILab/status/2129450720747466978) | 《让 Gemini 4 Neon 做出设计师级 UI 动效》完整心法：先喂负面规范禁令 + `AI 复刻包` + 末句防反水锁 |
| **2** | **Chasen (`@chasen_liao`)** | `240 likes / 251 bookmarks` | [`2127562925087035758`](https://x.com/chasen_liao/status/2127562925087035758) | 用开源中文说明文写作规范彻底消除 LLM 冗余防御性免责与说教废话 |
| **3** | **MAIL (`@RealMarvelX`)** | `1,197 likes / 2,771 bookmarks` | [`2129124480827957477`](https://x.com/RealMarvelX/status/2129124480827957477) | Google 面向 Gemini / Antigravity / Claude Code 的 11 项设计系统/动效/无障碍全套工具链 |
| **4** | **Shubham Saboo (`@Saboo_Shubham_`)** | `642 likes / 436 bookmarks` | [`2129267062908555589`](https://x.com/Saboo_Shubham_/status/2129267062908555589) | Prompt Caching 实测账本：50k tokens 静态前置可将 Gemini 4 Neon 每轮费用从 `$0.15` 压到 **`$0.0075`（20×）** |
| **5** | **Alex (`@de1lymoon`)** | `683 likes / 1,207 bookmarks` | [`2126417946608361693`](https://x.com/de1lymoon/status/2126417946608361693) | 废除过时越狱/套话提示词，用「System Prompt + Skills/Memory/Tools/多模型评委」释放模型全能力 |
| **6** | **Shlcy (`@CY160909`)** | `168 likes / 248 bookmarks` | [`2125357292161843291`](https://x.com/CY160909/status/2125357292161843291) | 发现新神器 `uilianks/kiln`（`kiln-3d-assets`）：AI 用 DSL 代码直接做出带发光/骨骼/动画并导 `.glb` 的 3D 资产 |
| **7** | **Caleb (`@calebfahlgren`)** | `316 likes / 343 bookmarks` | [`2119841733504610438`](https://x.com/calebfahlgren/status/2119841733504610438) | Hugging Face 3D 资产托管与浏览器画廊预览实践（支持 `.glb/.ply/.stl/.splat` 与 350+ 数据集） |
| **8** | **黑箱之外 (`@BeyondTheBoxCN`)** | `31 likes / 39 bookmarks` | [`2129518957598064863`](https://x.com/BeyondTheBoxCN/status/2129518957598064863) | 2026-12-06 新发开源游戏技能特效替代高价商业包思路（累计 8,790★ GitHub VFX 精选，原文详情待非限流时可补看） |
