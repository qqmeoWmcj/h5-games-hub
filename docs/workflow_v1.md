# 《潮铃圣屿》全程可视化免费生产工作流蓝图（v1.1｜已批准执行版）

> 本文档为《奶蛙：潮铃圣屿 / Tidebell Sanctuary》后续可视化生产、资产审校与质量验收的唯一流程基准。

---

## 一、决策记录（Decision Log：Q1–Q7 + 补充微调）

| 编号 | 议题 | 最终结论 | 理由与约束 |
| :--- | :--- | :--- | :--- |
| **Q1** | 项目与交付形态 | 继续做 **《奶蛙：潮铃圣屿》Godot 4.7.2 (`Forward+`) 实时可玩 3D 场景**（`16:9` 桌面横屏） | 复用既有世界观、输入/状态骨架与可留用的原创概念图，避免推倒重来；重点把黑箱管线换成可视化管线。 |
| **Q2** | 预算与接入方式 | **纯免费渠道**（不接受付费订阅与额外付费 API） | 本机 `GEMINI_API_KEY` / `TRIPO_API_KEY` / `ELEVENLABS_API_KEY` 均未配置，且 Gemini/Lyria 官方 API 无免费层；采用 **外部官方免费网页手动创作 + 本地可视化/原生工具精修与闸门管理**，严禁自动化脚本硬刷 Flow 网页以防 WAF 403。 |
| **Q3** | 版权与商用定位 | **个人学习 / 作品集 / 非商用试玩 Demo** | 合法使用 Gemini 免费网页、Flow 既有积分与 Tripo Studio 免费月额度（默认公开且非商用）；仍在每个资产 `meta.json` 记录 `source` 与 `license`，若未来转型商用可一键筛选替换。 |
| **Q4** | 音频声源路线 | **Google 免费 Lyria（Gemini / Flow Music）生成 BGM 与氛围 + 手机实录 Foley（或 Freesound CC0 真实录音）** 进侧边栏插件二次调制 | 彻底排除代码波形电子合成音、旧 `h5-naiwa-odyssey` 电子音与“罐头原样拼贴”；补齐 Google 官方缺少独立干声短音效（SFX）生成器的缺口。 |
| **Q5** | 旧工程处置与起点 | **保留 `godot-tidebell-demo/` 代码骨架**：先执行强化版 **W1 止血** 亲眼实机看清现状打分，再逐件可视化替换资产 | 现有骨架已过 72/72 逻辑断言；先清雾、修鼠标捕获（首次点击吞掉防误攻）、修重置重载、撤掉穿帮水泥砖改程序化洁净底色、清 UI 瑕疵，再对当前 3D 画面客观打分。 |
| **Q6** | 可视化载体形态 | **不做独立网页工具，不做三端大看板**：<br>1. 音频：常驻 **Antigravity 侧边栏轻量 MCP App 插件**（竖向紧凑）；<br>2. 3D/贴图/地图：**Blender 5.3.0 + Godot 4.7.2 原生可见窗口**验收 | 零“每次手动启服务/切浏览器”负担；复用本机 Antigravity MCP App 机制；配合在 Plugins Manager 开启 `blender` 插件直连可见 Blender 窗口。 |
| **Q7** | 已有 12 张概念图处置 | **沿用并由用户亲眼逐张复审现有 12 张**：保留满意的、单独打回不满意的重画，再补 `WPN01` 武器图与喂 Tripo 的**单品纯色背景正视图** | 打破上一轮仅靠“子代理盲评”放行的黑箱；同时满足 Tripo 单张独立完整主体的硬输入要求。 |
| **补充 1** | 草稿与归档隔离 | **`godot-tidebell-demo/_staging/` 与 `godot-tidebell-demo/_archive/` 顶层必须放置 `.gdignore`** | 防止 Godot 扫描导入未批准草稿、音频源文件与历史归档贴图/模型产生冗余 `.import` 与阻塞警告。 |

---

## 二、防黑箱 4 条死规矩（永久生效）

1. **禁止静默覆盖正式资产**：任何新建或重做的 3D 模型、贴图、音频**一律先写入 `_staging/<类别>/<资产ID>/vXX/`**，绝不直接覆写 `godot-tidebell-demo/assets/` 或 `scenes/` 里的现役文件；`_staging/` 与 `_archive/` 必须保留 `.gdignore`。
2. **必须亲眼看过再晋升**：自动评分（子代理盲评）与 headless 脚本**仅作排错参考，禁止作为交付/放行依据**。每个 3D/贴图资产进入游戏前，必须提供 **4 视角渲染预览图（正/侧/背/3/4）** 或在 **可见 Blender/Godot 窗口** 中由用户明确回复「通过 / approve」。
3. **单步可重跑、旧版可秒回退**：每次晋升正式目录前，原现役版本自动归档至 `_archive/<类别>/<资产ID>/vXX/`，并更新对应 `meta.json`。不满意随时切回上一版本。
4. **渲染与引擎改动必过 GPU 实拍**：凡改动着色器、灯光、雾效、相机或场景拼装，验收**必须**在真实 GPU 窗口下确认（至少看清画面主体、亮度对比与暗部细节），禁止再拿 `--headless --audio-driver Dummy` 当唯一验收结论。

---

## 三、端到端可视化工作流总览

```mermaid
flowchart LR
    S0["W1 现有工程止血\n清雾/点击锁鼠吞攻/重置重载\n1280x720/洁净程序化底色/UI清理"] --> S1["S1 2D 概念与单品图\nGemini / Flow 免费网页"]
    S1 --> G1{"人工 Gate 1\n亲眼锁定原画"}
    G1 -- "打回重画" --> S1
    G1 -- "通过" --> S2["S2A 英雄单品 3D 起稿\nTripo Studio 免费网页"]
    G1 -- "通过" --> S2B["S2B 地形/建筑白模\nBlender 可见窗口"]
    S2 --> G2{"人工 Gate 2\n转盘看体型/背面"}
    G2 -- "换图重抽" --> S2
    G2 -- "通过" --> S3["S3 精修与标准化\nBlender 可见窗口\n修模/UV/挂点/权重"]
    S2B --> S3
    S4["S4 真无缝 PBR 套图\nPoly Haven CC0\nAlbedo/Normal/ORM"] --> S5["S5 场景组装与宏伟感\nGodot 4.7.2 可见窗口\n先白模定尺再精装"]
    S3 --> G3{"人工 Gate 3\n4 视角预览 + 尺寸"}
    G3 -- "回退/微调" --> S3
    G3 -- "批准入库" --> S5
    A1["S6A 原始音频来源\nLyria 免费 BGM\n+ 实录/CC0 原声"] --> A2["S6B 侧边栏音频插件\nAntigravity MCP App\n裁切/Loop/变调/混响/LUFS"]
    A2 --> G4{"人工 Gate 4\n实时试听确认"}
    G4 -- "调滑块重听" --> A2
    G4 -- "ffmpeg 导出入库" --> S5
    S5 --> G5{"人工 Gate 5\nGodot 实机试玩验收\n画面+听感+手感"}
```

### 节点规格详表（输入 → 输出 → 参数 → 人工确认 → 回退）

| 节点 | 输入 | 免费工具 / 载体 | 输出产物（先落 `_staging/`） | 暴露给用户的可调参数 | 人工确认点（Hard Gate） | 失败回退方式 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **S1 · 2D 概念复审与单品图** | 现有 12 张概念图 + 圣经 6 项风格说明 + Prompt 卡片 | 浏览器手动打开 **Gemini App** / **Google Flow**（如已开放可优先用 **Nano Banana 3** 对象拆层得透明 PNG） | `concepts/<ID>_vXX.png`、`tripo_inputs/<ID>_single_vXX.png`（单品干净底、对称 T/A-pose） | 提示词正/负向词、画面比例、主体朝向、背景纯色、拆层对象 | **Gate 1**：逐张标记 12 张图「留用 / 重画」；确认每张喂 Tripo 的单品图无遮挡、无粘连道具、风格与六项基准一致 | 保留旧图 `vXX`，仅修改对应单张 Prompt 重抽，不影响其余已锁图 |
| **S2A · 英雄单品 3D 起稿** | Gate 1 通过的单品干净正视图（精用免费额度，优先 **4–6 个英雄资产**） | 浏览器手动打开 **Tripo Studio 免费版**（约 200–300 分/月，导出 `H2.5` `.glb`；**非商用**） | `_staging/models/<ID>/vXX/raw_tripo.glb` + 网页端预览截图 | 模型版本（免费多为 `H2.5`）、纹理开关/质量、是否跑免费 `rig-check` | **Gate 2**：在 Tripo 网页先 360° 旋转看背面、肢体是否粘连，**满意再花导出次数**下载 `.glb` | 不下载即零浪费导出次数；若导出后发现硬伤，重画单品正视图或转由 S2B Blender 制作 |
| **S2B · 地形与精确结构白模** | Z1–Z3 尺度、高差与碰撞锚点表 | **Blender 5.3.0 可见窗口**（配合已开启的 `blender` 插件实时协作） | `_staging/world/<area>/vXX/blockout.glb` + 4 视角图 | 岛屿宽深、坡度上限（`≤22°`）、阶梯级数与踏高、门洞净宽（`4.5m`）、镜头 3 层纵深参照 | **Gate 2B**：在白模阶段确认「宏伟感」是否成立：奶蛙占比、前景-中景-远景三层纵深、S 路引导线 | 回退 `.blend` 增量版本（`terrain_v01.blend` / `v02.blend`） |
| **S3 · Blender 精修与标准化** | `raw_tripo.glb` 或 `blockout.glb` | **Blender 5.3.0 可见窗口** + 4 视角渲染脚本 | `clean.blend`、`export.glb`、`preview_grid.png`（正/侧/背/3/4）+ `meta.json`（面数/尺寸/材质/授权） | 面数预算、UV 边距、世界原点（脚底居中 `y=0`）、朝向（`-Z` 前向）、4 挂点骨（`head/neck/back/hand_R_socket`）、权重与关键帧动作 | **Gate 3**：查看 `preview_grid.png` 或直接在 Blender 窗口转动检查并回复 `approve` 才晋升正式 `assets/` | 拒绝时留在 `_staging/vXX` 标 `rejected` 并写明原因，基于 `.blend` 出 `vXX+1` |
| **S4 · 真无缝 PBR 材质** | 圣经 `MAT01` 粗糙度/金属度/60-30-10 色板 | W1 先切干净程序化石砖/苔草法线微扰底色；S2 接入 **Poly Haven 免费 CC0** 正交无缝 1K/2K PBR 套图 | `_staging/materials/<mat_id>/vXX/`（`albedo` / `normal` / `orm` + 球/平面/远景平铺对比图） | UV 世界平铺缩放、三平面混合锐度、苔藓坡度阈值、明度校正、粗糙度重映射、法线强度 | **Gate 3B**：近景无透视畸变/假硬阴影，拉远 50m 无明显棋盘重复纹 | 切换材质 `.tres` 指向 `_archive/` 上一版本，不动模型几何 |
| **S5 · 场景组装与宏伟感细化** | 已 `approve` 的 `.glb`、无缝 PBR 材质与音频 | **Godot 4.7.2 可见编辑器窗口** | 更新 `tidebell_slice.tscn` 及子场景 | 太阳斜角/色温、天空半球补光（暗部不死黑）、指数海雾 `fog_density`（锁防重置）、水体流速/泡沫、植被 `MultiMesh` 密度 | **Gate 5（视觉）**：固定 4 机位实机截图 + 高/低画质对比 + 实机跑图 | 本地 `_archive/` 还原 `.tscn` 或仅回滚单个子资产文件 |
| **S6A · 原始音频采集** | 场景情绪表（晴湾暖调、神殿空灵、海浪瀑布持续底噪、钟鸣/脚步/清淤/UI 短音效） | BGM/氛围：**Gemini App / Google Flow Music**（免费 Lyria 导出）；短音效与环境原声：**手机实录 Foley** 或 **Freesound CC0 真实录音** | `godot-tidebell-demo/_staging/audio_raw/{bgm,ambience,sfx,ui}/<raw_file>` | 生成乐器/风格/BPM 提示词、录音距离与敲击材质 | 试听原始素材无明显刺耳失真或廉价电子味 | 直接替换 `_staging/audio_raw/` 源文件 |
| **S6B · 侧边栏音频微调与导出** | `_staging/audio_raw/` 原始音频（或面板内拖入） | **Antigravity 侧边栏轻量 MCP App 插件**（`.agents/plugins/tidebell-audio/`）+ 本机 `/opt/homebrew/bin/ffmpeg` | `godot-tidebell-demo/assets/audio/{bgm,ambience,sfx,ui}/<name>_vXX.ogg`（或 `.wav`）+ 同名参数记录 `.json` | ① 起止裁切点；② 无缝 Loop 与交叉淡化（`0–2.0s`）；③ 变调（`-12~+12` 半音）；④ 海崖混响（干湿比/衰减）；⑤ 目标响度（LUFS）与淡入/淡出；⑥ 格式 `.ogg`/`.wav` | **Gate 4**：在侧边栏实时循环试听衔接点无咔哒爆音、音色贴合海岸石殿气质后点击导出 | **永不覆盖**源文件与旧导出文件（强制递增 `_v01/_v02`）；保存 `.json` 配方可随时重载微调 |

---

## 四、独立版本目录约定（均位于 `godot-tidebell-demo/` 内并带 `.gdignore`）

```text
godot-tidebell-demo/
├── _staging/                          # 【必含 .gdignore】所有未批准中间产物（Godot 完全跳过扫描）
│   ├── .gdignore
│   ├── tripo_inputs/                  # 喂给 Tripo 的单品干净正视图 + 对应 Prompt
│   ├── models/<asset_id>/v01/         # raw_tripo.glb, clean.blend, export.glb, preview_grid.png, meta.json
│   ├── materials/<mat_id>/v01/        # 正交无缝 PBR 套图 + 预览图 + meta.json
│   └── audio_raw/{bgm,ambience,sfx,ui}/  # 原始录音 / Lyria 下载文件（永不原地改写）
├── _archive/                          # 【必含 .gdignore】被替换下来的旧版现役资产（供一键回退）
│   └── .gdignore
├── tests/                             # 固化回归脚本（如 smoke_slice.gd）
└── assets/                            # 仅存放经人工 approve 的正式资产
    ├── models/
    ├── player/
    ├── materials/
    └── audio/{bgm,ambience,sfx,ui}/   # *_v01.ogg / *_v01.wav + *_v01.params.json
```

`meta.json` 最小字段：`id`、`version`、`category`、`source`（`tripo_free` / `blender_manual` / `polyhaven_cc0` / `google_lyria_free` / `foley_self` / `freesound_cc0`）、`license`（`non_commercial` / `cc0` / `self_owned`）、`status`（`draft` / `approved` / `rejected`）、`notes`。

---

## 五、Antigravity 侧边栏音频插件精简设计（`.agents/plugins/tidebell-audio/`）

复用 `doc-preview` 同款 MCP App 结构，**只保留 4 个核心文件**：

```text
.agents/plugins/tidebell-audio/
├── plugin.json                        # 插件元信息与显示名「潮铃音频工坊」
├── mcp_config.json                    # /usr/bin/python3 ${PLUGIN_ROOT}/bin/audio_workbench_server.py
├── bin/audio_workbench_server.py      # 打开面板、扫描 audio_raw、读取音频、保存配方、调 ffmpeg 非覆盖导出
└── assets/panel.html                  # 单列竖向紧凑 Webview（适配 Antigravity 窄侧边栏，零构建依赖）
```

- **竖向 4 段布局**：① 文件区（扫描 `audio_raw` + 拖入原声）；② 波形区（左右拖拽裁切 + 「试听 Loop 接缝」）；③ 5 组高频滑块（交叉淡化 / 淡入淡出 / 变调半音 / 海崖混响 / 目标响度 LUFS）；④ 导出区（分组 / 命名 / `.ogg` 或 `.wav` 非覆盖导出 `*_vXX` + `*_vXX.params.json`）。
- **技术待实测项**：MCP App iframe 沙箱若限制 Web Audio API 实时发声，降级为 Python 侧调 `ffmpeg` 渲染临时试听文件经 `<audio>` 或 `afplay` 试听（仍在同一侧边栏一键控制）。
- **Godot 音频总线**：W3 配套新增 `default_bus_layout.tres`（`Master / BGM / SFX / Ambience / UI` + Limiter）与 `AudioStreamPlayer3D`（消费 `world_pos`）。

---

## 六、分阶段执行路线

| 阶段 | 状态 | 目标与具体交付 | 人工闸门 |
| :--- | :---: | :--- | :--- |
| **W0 · 账号自检** | 🔄 用户进行中 | 浏览器验证 `gemini.google.com`、`flow.google.com`、`tripo3d.ai` 免费额度，并在 Plugins Manager 开启 `blender` 插件。 | 汇报可用入口与是否已开启 `blender`。 |
| **W1 · 旧工程强化止血** | 🚀 执行中 | ① `_staging/` 与 `_archive/` 建目录并放 `.gdignore`，将斜拍 `ref_07`/`ref_08` 归档至 `_archive/textures/v01/`；<br>② 修复 `quality_controller.gd` `fog_density` 重置消除全屏盲雾；<br>③ 修复鼠标捕获：改为首次左键点视口捕获并**吞掉该次点击防误攻**，失焦自动释放；<br>④ 修复「重置关卡状态」：保留画质预设并 `reload_current_scene()`；<br>⑤ `project.godot` 增加 `1280×720` 默认桌面窗口覆盖；<br>⑥ 撤掉 `ref_07`/`ref_08` 改为干净程序化无接缝石砖/苔草/玄武岩法线微扰着色器；<br>⑦ 修复暂停压暗 Toast 层级、提高右下角提示对比度、移除界面文案 `Z3` 开发代号，并固化 `tests/smoke_slice.gd`。 | 打开真实 Godot 窗口通知用户亲自试玩、看清现有 3D 底子后逐项打分（留 / 换）。 |
| **W2 · 概念图亲审与风格锁死** | ⏳ 待 W1 后 | 展示并逐张标记现有 12 张概念图留用/重画，补齐 `WPN01` 与首批 Tripo 单品干净正视图，锁定六项风格基准。 | 亲眼审过全部保留图与单品图并放行。 |
| **W3 · 侧边栏音频插件 + 音色样板** | ⏳ 待 W2 后 | 搭建 `.agents/plugins/tidebell-audio/` 侧边栏插件 + Godot 音频总线，实测播放与 `ffmpeg` 非覆盖导出，产出 Z1 BGM/海浪/潮铃/脚步样板。 | 在侧边栏亲手试听并批准导出音频入库。 |
| **W4 · 逐件 3D 与真无缝 PBR 迭代** | ⏳ 待 W3 后 | 先 Blender 白模定宏伟感，再接 Poly Haven CC0 2K 无缝套图与 Tripo 免费英雄单品，按 `_staging/vXX` + 4 视角预览图每次 1–2 件逐个批准替换。 | 固定 4 机位实机截图 + 实际体验验收通过。 |
