# 3D 渲染、游戏生态、UI 动效与跨领域书签精读手册 (`other_and_3d`)

> **数据来源**：`classified_bookmarks.json` 中 `other_and_3d` 分类全部 **37 条**书签（第 3863–5315 行），辅以 `sources_index.json`、`expanded_tweets.json` 与 `sources/*.md` 缓存源码精读；并补充索引至杂项关联条目（`fuck_baidunetdisk`、`办公室 Skill 从夯到拉`）。
> **阅读原则**：所有仓库地址、命令、代码片段与参数均核自本地 JSON 与缓存源码；原推文截断或未抓出外链的条目已如实标注原推链接。

---

## 一、3D 资产生成与轻量化渲染工具链

### 1.1 `wrong-nebula/forma`：1.7MB 纯 Rust 无头 3D 建模引擎（替代重型 Blender `bpy`）
- **仓库地址**：https://github.com/wrong-nebula/forma （9.7k⭐，原推文：[@s21walker](https://x.com/s21walker/status/2128250689319244235)）
- **解决痛点**：传统 AI 写 Blender `bpy` 脚本需加载约 953MB 客户端，且依赖脆弱的顶点索引编号；`forma` 用纯 Rust 重写无头 B-rep/多面体建模引擎（原生 ~1.7MB / WASM ~0.8MB，推文称相比 Blender 体积缩小 800x、速度 77x、内存轻 100x、省 Token 最高 15.5x），无需 GPU 即可在 5–17ms 内生成**严格水密（watertight）**三维实体并 ~2.8ms 导出多视角 Studio 渲染图。
- **即插即用 MCP 与 CLI 配置**：
  ```json
  {
    "mcpServers": {
      "forma": {
        "command": "npx",
        "args": ["-y", "-p", "forma-3d", "forma-3d-mcp"]
      }
    }
  }
  ```
  ```bash
  forma spec                          # 打印仅 ~485 tokens 的核心语法参考
  forma spec --topic deform           # 按需加载 deform | curves | uv | remesh | scene
  forma lint --json script.forma      # 确定性几何规范与接触图检查
  forma eval --strict --critique --scene --out scene.glb --render preview.png script.forma
  ```
- **4 个高省流 MCP 工具**：`eval`（`strict: true` 遇非流形 `NM>0` 或不水密 `WT!=ok` 自动回滚，单回合同时出图+导出 `.glb`）、`inspect`（只读查不变量与 `clearance(a,b)` 间隙）、`tx`（`checkpoint`/`rollback`/`undo`/`reset`）、`export`（支持 `.glb`、`.step`、`.3mf`、`.stl`、`.obj`、`.svg`、`.png` 与本地 `.blend`）。
- **`Forma-Pipe` 核心语法与避坑要点**：
  1. **多零件导出必加 `--scene` / `scene: true`**：否则仅导出最后一个修改的零件；临时布尔切割体用 `_tmp = ...` 前缀避免污染导出场景。
  2. **使用语义边/面选择器**：用 `bevel(vertical, 0.2, segs=3)`、`extrude(top, d)` 等语义选择器（`vertical`、`top_rim`、`bottom_rim`、`outer_rim`、`sharp`、`all`），**禁止手猜整数边索引**。
  3. **GLB 材质与颜色**：`mat()` 输入为 sRGB（0..1），导出 `.glb` 时自动转线性 RGB；支持 `alpha=0.25`（BLEND 透明）、`transmission=0.85, ior=1.33`（`KHR_materials_transmission` 折射玻璃/水）、`emissive=(1.0, 0.78, 0.45), emissive_strength=2.0`。
  ```forma
  # 单回合参数化带倒角中空外壳（水密可直导 GLB）
  enclosure = box(3.0, 2.0, 1.0, z0=0)
    | bevel(vertical, 0.2, segs=3)
    | shell(0.15, open_top=true)
    | mat("anodized_teal", color=(0.18, 0.56, 0.60), metallic=0.7, roughness=0.35)
  ```

### 1.2 `microsoft/TRELLIS.2`：40 亿参数开源图生 3D（O-Voxel + 全 PBR 贴图）
- **仓库地址**：https://github.com/microsoft/TRELLIS.2 （13.4k⭐，MIT，原推文：[@double_burger_2](https://x.com/double_burger_2/status/2128762823241277481)）
- **技术亮点**：基于微软无场稀疏体素结构 **O-Voxel**，突破传统等值面限制，直接生成开放曲面（衣物、树叶）、非流形几何与内部封闭结构，输出包含 **Base Color、Roughness、Metallic、Opacity** 完整 PBR 通道的 3D 资产。H100 实测生成耗时：`512³` ~3s、`1024³` ~17s、`1536³` ~60s。
- **硬件门槛与环境配置**：仅在 **Linux + ≥24GB 显存 NVIDIA GPU**（已验证 A100/H100）测试通过；依赖 PyTorch 2.6.0 + CUDA 12.4。
  ```sh
  git clone -b main https://github.com/microsoft/TRELLIS.2.git --recursive
  cd TRELLIS.2
  . ./setup.sh --new-env --basic --flash-attn --nvdiffrast --nvdiffrec --cumesh --o-voxel --flexgemm
  # 若显卡不支持 flash-attn（如 V100），改用 xformers 并设置 ATTN_BACKEND=xformers
  ```
- **直接导出游戏级 GLB 代码模板**：
  ```python
  import os
  os.environ['OPENCV_IO_ENABLE_OPENEXR'] = '1'
  os.environ["PYTORCH_CUDA_ALLOC_CONF"] = "expandable_segments:True"
  from PIL import Image
  from trellis2.pipelines import Trellis2ImageTo3DPipeline
  import o_voxel

  pipeline = Trellis2ImageTo3DPipeline.from_pretrained("microsoft/TRELLIS.2-4B")
  pipeline.cuda()
  mesh = pipeline.run(Image.open("assets/example_image/T.png"))[0]
  mesh.simplify(16777216)  # nvdiffrast 上限

  glb = o_voxel.postprocess.to_glb(
      vertices=mesh.vertices, faces=mesh.faces, attr_volume=mesh.attrs,
      coords=mesh.coords, attr_layout=mesh.layout, voxel_size=mesh.voxel_size,
      aabb=[[-0.5, -0.5, -0.5], [0.5, 0.5, 0.5]],
      decimation_target=1000000, texture_size=4096, remesh=True, remesh_band=1
  )
  glb.export("sample.glb", extension_webp=True)
  ```
- **避坑提醒**：导出 `.glb` 默认使用 `OPAQUE` 模式，Alpha 通道虽保留在贴图中但默认未激活，需在引擎或建模软件中手动把贴图 Alpha 连到材质透明度端口。

### 1.3 `img2threejs/img2threejs`：参考图转纯代码程序化 Three.js 模型
- **仓库地址**：https://github.com/img2threejs/img2threejs （22.1k⭐，Apache-2.0，原推文：[@likka_ailive](https://x.com/likka_ailive/status/2128016465521680804)）
- **核心机制**：不走摄影测量也不下载外部资源包，而是将一张参考图重建为**纯 TypeScript 代码驱动**的 Three.js 模型。通过 `.img2threejs/state.json` 强制状态机（`forge/next.py`）杜绝模型偷懒一次生成：
  ```bash
  npx --yes img2threejs@latest install   # 自动软链到 hermes/claude/codex/opencode
  python3 forge/state.py init --state .img2threejs/state.json --reference <img> --profile <generic|character|animated-character> --spec object-sculpt-spec.json
  python3 forge/next.py --state .img2threejs/state.json object-sculpt-spec.json
  ```
- **关键工程防翻车流程**：
  1. **严禁手搓图案贴图**：对印花、涂装或角色面部，强制走“投影优先”（解算参考相机 `solve_camera_pose.py` → 去光照 `delight_albedo.py` → 烘焙进 UV `bake_projected_texture.py`）。
  2. **多视角转台门控（单视角必漏穿模）**：
     ```bash
     python3 forge/stage4_review/turntable_gate.py --capture 0=front.png --capture 90=right.png --capture 180=rear.png --capture 270=left.png --json
     node runtime/scripts/export_mesh_geometry.mjs --url <preview> --out meshes.json
     python3 forge/stage4_review/self_intersection.py meshes.json --json
     python3 forge/stage4_review/attachment_anchor.py object-sculpt-spec.json --measured measured.json --json
     ```
  3. **面数预算与减面**：在 spec 中配置 `performanceBudget.targetTriangles`（low `<=6k` / standard `<=60k`），或对单部件指定 `geometryDescriptor.decimate: {"targetRatio": 0.4}`（在蒙皮绑定前执行二次误差坍缩，注意已手工展开 UV 的部件会被拒绝）。

### 1.4 `wheresryan22/anatomy`：等距 3D 交互 SVG + WebGL 着色器（物理级机制插画）
- **仓库地址**：https://github.com/wheresryan22/anatomy （29.8k⭐，MIT，原推文：[@likka_ailive](https://x.com/likka_ailive/status/2128016465521680804)）
- **核心哲学**：**“物体即解释（The object is the explanation）”**——不用框图和箭头，而是造一台可交互物理机器（如千分表、街机投币口、Raptor 火箭发动机、波纹水槽、真 3D 旋转密码盘 `turning-dial`）。
- **分级规模与三层渲染**：
  - 规模分档：`Figure`（40–80 部件，单机理）、`Hero`（80–150 部件，2–4 小时）、`Epic`（>150 部件，≥6 小时需先确认）。
  - **SVG + WebGL 三层叠加**：背面 SVG（被遮挡物）→ 中间 WebGL `<canvas>`（`pointer-events: none`，写火/水/焦散/等离子光晕，使用世界坐标 `onFloor`/`onWallX`/`onWallY` 与 `rayOf` 与 SVG 透视严丝合缝对齐）→ 前面 SVG（遮挡物）。
  - **严苛质量门控**：所有管道/线缆需通过 `node build.mjs --audit`（`kit/audit.mjs` 光线投射验证静置、拆解与爆炸动画全程零穿模、零悬空）及 `node scripts/lines.mjs page.html`（确保 `line ends: 0`，即每条纹理线必须落在描边、端点圆点或轮廓上），还支持 `scripts/print.mjs` 直接导出 A4/Letter 技术图纸 PDF。

### 1.5 Blender 生态：Skills、MCP 桥接与防穿模装配铁律
| 项目 | 链接 | 核心能力与安装命令 |
| :--- | :--- | :--- |
| **`EL4CTEO/blender-skills`** | https://github.com/EL4CTEO/blender-skills | MIT，**28 个**测试验证过的 Blender **5.2 LTS / 5.3** 全流程 Skill（建模/UV/烘焙/绑定/Cloth/NPR/天气特效/资产质检）。安装：`npx @el4cteo/blender-skills --agent all` |
| **`arjun988/blender-skills`** | https://github.com/arjun988/blender-skills | 5.8k⭐，MIT，**94 个**专精游戏美术 Skill + `blender-director` 自动路由，内置低模/PSX 恐怖/体素/手绘/HD-2D/Unity/Unreal/Godot 导出管线。 |
| **`ahujasid/mcp-for-blender`** | https://github.com/ahujasid/mcp-for-blender | 36.9k⭐，原 `blender-mcp`（PyPI 已更名 `mcp-for-blender`），社区最主流 Blender MCP 桥接，整合 Poly Haven / Sketchfab / Poly Pizza / Tripo / Meshy / Hunyuan3D / World Labs。一键配置：`curl -LsSf https://www.mcp-for-blender.com/install.sh \| sh` 或 `uvx mcp-for-blender setup` |
| **`seehiong/blender-mcp-bridge`** | https://github.com/seehiong/blender-mcp-bridge | **98 个** MCP 工具（HTTP Streamable：`uvx blender-mcp-bridge serve`，监听 `http://127.0.0.1:8008/mcp/`），含 `check_design` 3D 打印规范库与 2 步视口轮廓锁定 K-Means 多色涂装 + 连续 UV 烘焙导出 `.3mf`。 |
| **`ProfRino/Blender-MCP-Assembly-Skill`** | https://github.com/ProfRino/Blender-MCP-Assembly-Skill | 专治 MCP 建模常见的“半尺寸错位、圆柱欧拉角歪斜、零件爆炸悬浮”三大 Bug 的几何规范 Skill。 |

- **`Blender-MCP-Assembly-Skill` 必抄 5 条防穿模/防散架铁律**：
  1. **先写 Connection Map 再敲代码**：列出每个连接副及目标最小重叠（`>= 0.005m / 5mm`）。
  2. **立方体必须用 `size=2`**：`primitive_cube_add(size=1)` 顶点在 `±0.5`，设 `scale=0.4` 半宽只有 `0.2`；改用 `size=2` 后 `scale=(sx, sy, sz)` 才直接等于半尺寸。
  3. **禁止用欧拉角旋转圆柱做斜撑/桌腿**：XYZ 旋转顺序极易指向错轴，凡连接 A 点到 B 点的斜梁/管道/支撑必须用 `bmesh` 显式构造顶点（内置 `make_beam(name, start, end)`）。
  4. **循环内设完 `scale` 立即 `transform_apply`**：防止 `bpy.context.active_object` 漂移导致缩放丢帧。
  5. **实测包围盒与 Subsurf 预延长**：用 `verify_bounds(name)` + `verify_overlap(a, b, axis='z', min_overlap=0.005)` 校验每个接口；若需施加 2 级 Subsurf，几何长度需先延长 **10%–15%**（如 `* 1.13`）以抵消细分向内收缩。

### 1.6 `JamesDimachkie/make-the-film` 与前沿程序化 3D 渲染
- **`JamesDimachkie/make-the-film`**（https://github.com/JamesDimachkie/make-the-film ，Apache-2.0，原推文：[@likka_ailive](https://x.com/likka_ailive/status/2128016465521680804)）：
  - **57 行极简 `SKILL.md`**：教 Agent 抛弃 Remotion/Blender 模板，直接用 Python + NumPy + OpenGL/GLSL/CUDA 手写水墨、16-bit 像素、3D 体素、黏土定格、体积毛发与光线步进峡谷，并在同一时钟合成双声道配乐。安装：`npx skills add JamesDimachkie/make-the-film`（无本地显卡可搭配作者同款 [colab-gpu](https://github.com/JamesDimachkie/colab-gpu) 租用 Colab GPU 渲染）。
  - 6 步工作流：`0.选有因果动态的主体 → 1.两句话定因果并几分钟出首帧 → 2.先验证风险最大画面(Proof your biggest doubt) → 3.带音效粗剪工作样片(Workprint) → 4.逐帧挑刺修根因 → 5.ffprobe/音画同步与响度实测交付`。
- **`academa-labs/manimgx`**（https://github.com/academa-labs/manimgx ，2.9k⭐，原推文：[@likka_ailive](https://x.com/likka_ailive/status/2128016465521680804) & [@double_burger_2](https://x.com/double_burger_2/status/2127239413810000052)）：
  - 兼容 Manim CE API，底层用 **Rust + wgpu** 驱动（M4 Pro 实测比 ManimCE 快 **90.6x**、比 Blender Workbench 快 18.7x），集成 Google Filament PBR 光照与 Typst 排版，可通过 `npm install manimgx`（Pyodide + WebGPU）直接嵌入浏览器渲染 3D 场景。安装：`pip install manimgx`。
- **`vibe-motion/skills`**（https://github.com/vibe-motion/skills ，2.1k⭐，原推文：[@likka_ailive](https://x.com/likka_ailive/status/2128016465521680804)）：
  - 单点动效+音效 Skill 集合，含 `perspective-illusion`（日式透视错觉 3D 推拉长镜）、`threejs-earth-render`（Three.js 3D 地球航线）、`3d-chladni-render`（音频驱动 3D 克拉尼粒子）、`disney-animation-rule-skill`（迪士尼 12 原则程序化动效）及独立鱼群模拟 `vibe-motion/threejs-boids`。安装：`npx skills add vibe-motion/skills`。
- **`oso95/scroll-world`**（https://github.com/oso95/scroll-world ，11.2k⭐，MIT，原推文：[@GaoShanZkk](https://x.com/GaoShanZkk/status/2128040860269076676)）：
  - 将落地页做成一镜到底的“飞跃等距微缩世界”（GPT Image 2 + Seedance 2.0 帧锁定首尾无缝转场 + 原生 JS `scrub-engine.js`，支持独立 9:16 手机竖屏链路）。注意需消耗 Monid/Higgsfield 付费视频生成额度。

---

## 二、Three.js 游戏与微缩景观 / 特效 / 物理生态

### 2.1 `majidmanzarpour/threejs-game-skills`：10 套全栈 Three.js 浏览器游戏 Skill
- **仓库地址**：https://github.com/majidmanzarpour/threejs-game-skills （3.3k⭐，作者 [@majidmanzarpour](https://x.com/majidmanzarpour/status/2126145225965863286)，原推文：[@double_burger_2](https://x.com/double_burger_2/status/2128762823241277481)）
- **安装命令（支持三端共享同一套 `SKILL.md`）**：
  ```bash
  npx skills add majidmanzarpour/threejs-game-skills --skill '*' -a antigravity -g -y
  npx skills add majidmanzarpour/threejs-game-skills --skill '*' -a codex -g -y
  npx skills add majidmanzarpour/threejs-game-skills --skill '*' -a claude-code -g -y
  # 凭证检测（只打印 SET|MISSING，不泄密）：
  bash ~/.gemini/config/skills/threejs-game-director/scripts/probe_asset_credentials.sh
  ```
- **10 套专家 Skill 分工**：
  1. `threejs-game-director`：总控入口，按阶段路由并维持跨轮次连续性笔记。
  2. `threejs-gameplay-systems`：内置 Vite + TS + Three.js 脚手架（`__THREE_GAME_TEST_HOOKS__` 确定性测试钩子 + seeded RNG + 冒烟/Bot 试玩模板）。
  3. `threejs-aaa-graphics-builder`：视觉评分卡校准锚点、PBR/surface shader 手册、预算控制。
  4. `threejs-aaa-vfx-builder`：自带 `assets/vfx-kit/` 严格 TS 特效起步包——5 拍时序编排、去圆形化 3D 几何拓扑、2-pass HDR `DepthTexture` 软粒子与接触边缘光、4 通道无缝噪声图集 & 2D 旋度流场图（Curl Flowmap）、防 NaN 着色器及光学 `ImpactPostPass`（对应作者另一条推文 [20 种纯代码 Three.js 法术特效](https://x.com/majidmanzarpour/status/2126145225965863286)）。
  5. `threejs-game-ui-designer` / `threejs-debug-profiler` / `threejs-qa-release`（含 `inspect-threejs-canvas.mjs` 检测画布非黑屏、色彩熵、边缘密度与渲染预算）。
  6. 可选付费外挂生成器：`threejs-3d-generator`（`TRIPO_API_KEY`）、`threejs-image-generator`（`GEMINI_API_KEY`）、`threejs-audio-generator`（`ELEVENLABS_API_KEY`）；缺 Key 时自动降级为纯程序化本地资产。
- **可直接复用的 Director 召唤 Prompt**：
  > `Use threejs-game-director to upgrade this Three.js game from prototype visuals to premium browser-game quality. Use the AAA graphics, AAA VFX, UI, image, 3D, audio, debug, and QA skills as needed. Include the visual scorecard and evidence from active-play screenshots.`

### 2.2 `patch-gg/pixelfx` & `Pixel Plays`：纯代码特效与无图微缩沙盘
- **`patch-gg/pixelfx`**（https://github.com/patch-gg/pixelfx ，10.7k⭐，原推文：[@double_burger_2](https://x.com/double_burger_2/status/2128762823241277481)）：
  - **244 种零依赖纯代码像素特效**（21 大类：moves、fire、explosions、water、ice、lightning、melee、impacts、arcane、shadow、ui、transitions 等），可实时替换调色板（`palette`）和镜像，直接嵌入 Canvas / Phaser / PixiJS / Three.js：
    ```js
    import { createFrame, clearFrame, createAct, composite } from "pixelfx";
    import * as slash from "pixelfx/fx/melee/sword-slash";
    // createAct 自带完整动作演出：蓄力(WIND_UP) → 斩击(CUT) → 命中顿帧(stop: 0.14s) → 镜头震动(act.shake)
    const act = createAct(slash, { x: 80, y: 140 });
    function tick(dt) {
      act.update(dt);
      clearFrame(frame);
      act.draw(frame);
      composite(frame, img.data, backgroundColor);
      const [sx, sy] = act.shake;
      ctx.putImageData(img, sx, sy);
    }
    ```
  - 也可一键导出 Aseprite 格式 JSON + 透明 PNG 雪碧图给 Godot/Unity：`node tools/render.mjs ice/frost-nova --sheet`。自带 Claude Code Skill（`/plugin marketplace add patch-gg/pixelfx`），支持 AI“草稿 → 渲染拼版图 → 视觉审查 → 精修”闭环。
- **Pixel Plays（纯代码 20KB 微缩像素景观）**：
  - **原推文**：[@aiiii498](https://x.com/aiiii498/status/2128321758390612121)（注：原推文未附带 GitHub 仓库 URL，仅有描述文本）。
  - **启发价值**：不贴一张外部图片，仅凭不到 20KB 原生 JS 纯代码手搓 5 座动态微缩沙盘（古石桥跳水溅水花、雷暴大雨前天台抢收吹飞床单、红土网球抢七、棕榈树滑板冲坡、草地滚球），风吹树叶与闪电阴影全实时渲染，证明极致轻量 H5 场景完全可走纯算法/程序化绘制路线。

### 2.3 `dimforge/rapier`：Rust/WASM 高性能 2D & 3D 物理引擎
- **仓库地址**：https://github.com/dimforge/rapier （6.2k⭐，Apache-2.0，原推文：[@double_burger_2](https://x.com/double_burger_2/status/2128762823241277481)）
- **核心优势**：提供 `rapier2d`、`rapier3d` 及双精度 `-f64` 版本，支持 JS/TS（WASM npm 包 `@dimforge/rapier3d` 等）、Rust、Bevy、Godot、Python、C/C++；默认开启 **SIMD 批处理约束求解**（单指令处理 4 个接触流形），在 Apple Silicon 等大小核 CPU 上支持 `PhysicsPipeline::set_dedicated_thread_pool(None)` 避免效率核拖慢全局物理步长。

### 2.4 跨引擎游戏开发 Skills 与工作室级 MCP 矩阵
- **`gamedev-skills/awesome-gamedev-agent-skills`**（https://github.com/gamedev-skills/awesome-gamedev-agent-skills ，13k⭐，Apache-2.0，原推文：[@double_burger_2](https://x.com/double_burger_2/status/2128762823241277481) & [@goan999999](https://x.com/goan999999/status/2124052344103207162)）：
  - **79 个专业 Skill + 自动路由 Router**，覆盖 **12 个引擎**且基于真实引擎版本编译实测（Godot 4.7.2、Unity 6.3 LTS、Unreal 5.8、Phaser 4.2.1、PixiJS 8.23、**Three.js r187**、Bevy 0.20、Ebitengine、pygame-ce、LÖVE、Defold、Roblox），盲测 366 条提示路由准确率 **98.7%**。安装：`npx skills add gamedev-skills/awesome-gamedev-agent-skills`。（另 [@yiyirats](https://x.com/yiyirats/status/2126326428882829463) 亦推荐过含 74 个游戏开发 Skill 的同类跨引擎库，未附外链）。
  - **安装省流避坑**：若同时安装大量 Skill，Claude Code 默认仅分配 **1% 上下文预算**列举 Skill 描述，超出会被截断导致 Router 漏匹配；建议仅装 `router` + 对应引擎组（或调大 `skillListingBudgetFraction` 至 `0.02`）。
- **`ZSeven-W/dsh-game-studio`**（https://github.com/ZSeven-W/dsh-game-studio ，1.1k⭐，MIT，原推文：[@FiniYang](https://x.com/FiniYang/status/2123725927414972793) & [@double_burger_2](https://x.com/double_burger_2/status/2128762823241277481)）：
  - 含 16 个 MCP 工具、2D 俯视 + **3D 体素（Three.js）**模板、TapTap/微信/移动网页设备模拟器（`game_studio_preview`）、基于 `window.__autoplay` 的无头试玩（`game_studio_playtest`）及单文件 HTML / **<4.00 MB 微信小游戏导出上传**。Demo：[游戏墙](https://finiking.github.io/dsh-games/wall/)。
  - **微信 3D 小游戏实战避坑清单（来自 @FiniYang 实操长文）**：
    1. 个人无内购纯中文名可免版号走 IAA 流量主；小程序简称留空省改名次数；冷启动“新游种子计划”90 天仅一次，第 1 关调顺后再开启。
    2. 工程必须处理 **WASubContext 沙箱遮蔽**（`GameGlobal` 反遮蔽与 `weapp-adapter.js`）、**单 WebGL 上下文上限**、**右上角微信胶囊遮挡**、**iPhone 静音拨片无声**（`obeyMuteSwitch: false` + WebAudio PCM）与 **4.00 MB 主包红线**。
    3. 过审三大雷区：真机黑底启动页 + 官方 **CADPA 8+ 徽章**；11 张带胶囊且名称一致真机截图；抽奖/商城明示概率且仅耗免费游戏币。
- **全流程游戏工作台与 MCP 桥接速查**：
  - `Donchitos/Claude-Code-Game-Studios`（https://github.com/Donchitos/Claude-Code-Game-Studios ，41.8k⭐，MIT）：49 个工作室岗位 Agent + 75 流程 Skill，`/prototype` 问答立项生成 `design/game-brief.md` 后直接出双机可玩网页原型与调参滑块面板。
  - `WhiteTowerAI/ohmygame`（https://github.com/WhiteTowerAI/ohmygame ，5.4k⭐，Apache-2.0，原推文：[@Jonnyhlkw](https://x.com/Jonnyhlkw/status/2128446658942013759)）：一人游戏工作室桌面端，支持 Phaser / Three.js / R3F，同一画布管理策划文档、2D/3D/音视频资产与一键发布房间联机/排行榜，内置微信与抖音小游戏插件。
  - `htdt/godogen`（https://github.com/htdt/godogen ，7.5k⭐，MIT）：`engine-guide` + `asset-gen` 双技能，`npx skills add htdt/godogen`（注意：Antigravity 会跳过 `.agents/skills/` 内的软链，需直接复制目录）。
  - 引擎 MCP & 试玩工具：`CoplayDev/unity-mcp`（https://github.com/CoplayDev/unity-mcp ）、`hi-godot/godot-ai`（https://github.com/hi-godot/godot-ai 46 工具）、`EpicGames/unreal-engine-skills-for-claude-code-plugin`（https://github.com/EpicGames/unreal-engine-skills-for-claude-code-plugin 30+ toolsets）、`microsoft/playwright`（https://github.com/microsoft/playwright ）、`rehan-remade/universal-modder`（https://github.com/rehan-remade/universal-modder PC 游戏二创，原推文 [@rehan_shei](https://x.com/rehan_shei/status/2126111565321756993) 亦谈及 AI 造游戏）。
  - 引擎基础库：`godotengine/godot`（https://github.com/godotengine/godot 纯文本场景对 AI 极友好）、`mrdoob/three.js`（https://github.com/mrdoob/three.js ）、`phaserjs/phaser`（https://github.com/phaserjs/phaser ）。

### 2.5 游戏内开发者控制台与大厂手感/稳帧“黑话词典”
- **游戏内开发者控制台技巧**（[@BeyondTheBoxCN](https://x.com/BeyondTheBoxCN/status/2125907432581026278)）：开发者 `@kurorosage` 制作《Sumi Washi》时先让 AI 编写**游戏内调试面板**（一键刷怪、一键清场、参数热调），极大缩短 AI 与人类反复跑图验证战斗的时间。（原推未附 GitHub 链接）
- **可直接投喂给 AI 的 6 块大厂手感 & 稳帧术语 Prompt 模板**（摘自 [@noahduck283](https://x.com/noahduck283/status/2127948342420492335) 实战总结）：
  ```text
  请按以下大厂级工程规范重构本游戏的战斗手感、容错机制与移动端稳帧：
  1. 打击感（只狼/怪猎）：实现分级顿帧 Hitstop（轻击 2 帧、重击 6 帧、终结技微推镜头）、受击闪白 + 方向击退、Trauma 镜头微震与粒子碎块；音效叠加低频肉感与高频脆响，重击前半拍压低背景乐（Ducking）留白。
  2. 操作丝滑（蔚蓝/空洞骑士）：加入土狼时间（Coyote Time）、输入预存（Input Buffering）、松键变速跳（Variable Jump Height）、起步加速与转向惯性。
  3. 爽感阶梯（吸血鬼幸存者/哈迪斯）：连续拾取音频音高阶梯上行、高连击鼓点加层、波浪式刷怪节奏（紧张堆压 → 清屏 → 喘息）、局内三选一流派构筑。
  4. 暗箱偏袒机制（DOOM/马车/生化4）：判定框偏向玩家（主角受击框小于视觉模型、武器攻击框大于视觉特效）、残血锁血保护与动态难度调节。
  5. 紧张感与节奏减法（大镖客/LOL）：来袭方向边缘渐亮代替全屏刺眼红屏、受击时 BGM 低通滤波闷半拍、绝不抢夺玩家操控权（提示仅用原地特效与角落小横幅）。
  6. 网页/手机端稳帧（2D/3D通用）：标题页分帧预热着色器编译（Shader Pre-compile）与音视频解码；子弹/碎块/飘字全部使用对象池（Object Pool）+ InstancedMesh 并写死实例上限；采用固定物理步长 + 渲染插值解决高刷屏抖动，并配置三档自动画质降级。
  ```
- **2D Agent 自动造美术工作流参考**：[@sonic0828](https://x.com/sonic0828/status/2127785637260705892) 记录使用 `Claude + Godot + SpriteCook (MCP 自主生成角色/道具/UI) + ElevenLabs` 仅 6 小时做出 2D 小镇（注：原推截断且未缓存 `SpriteCook` 仓库外链）。

---

## 三、免费游戏资产库、音效配乐与 UI 动效参考

### 3.1 免费游戏资产、3D 地图工具与 UI 灵感库
| 资源/线索 | 来源 / URL | 核心特点与适用场景 |
| :--- | :--- | :--- |
| **Kenney Game Assets** | https://kenney.nl/assets （[@songsong](https://x.com/songsong/status/2116384153432474030)） | **CC0 全免费可商用**、免登录一键下载、画风统一，覆盖数万个 2D/3D/Mini Characters/City Kit/UI/音频/纹理/天空盒套件，适合快速搭白模与可玩原型。 |
| **Oyasumi GameDev Tools** | https://oyasumi-gamedev.com/tools/ （[@songsong](https://x.com/songsong/status/2116384153432474030) 引用推文） | 根据**真实地图与高程数据搭建 3D 街区**，可快速搭城市场景、试镜头、导出漫画背景及教室/洋馆/地牢构图草稿。（注：URL 来自推文文本，未进 `sources/` 缓存） |
| **24 个免费游戏资源汇总** | 原推文：https://x.com/theozguratillay/status/2128398839203639784 | 号称收录百万级免费 3D 模型/角色/动画/贴图/音效/UI 站点，但原推正文在“into a single”处截断且无外链缓存，需回原推查看 Thread。 |
| **日式手游 UI 参考站** | 原推文：https://x.com/LerSentAI/status/2112442886042349895 | 分享可按“上线年月 / 风格 / 类型”检索海量日式手游完整游戏内截图的参考站，原推未附网站链接，待查阅原推评论区补全。 |

### 3.2 本地 AI 配乐与 Web Audio 交互音频引擎
- **`ACE-Music/ACE-Step-1.5`**：https://github.com/ACE-Music/ACE-Step-1.5 （15.4k⭐，原推文：[@double_burger_2](https://x.com/double_burger_2/status/2128762823241277481)）
  - **杀手级特性**：**不到 4GB 显存即可本地跑**（≤6GB 显存使用 `2B turbo` + INT8 量化 + CPU Offload，支持 **Mac Apple Silicon MLX**、CUDA、ROCm 与 CPU），生成 10 秒–10 分钟循环 BGM（A100 <2s、RTX 3090 <10s），支持 1000+ 乐器风格、BPM/调性精准控制、Cover 翻唱、局部 Repaint、Vocal2BGM 与仅用 8 首歌 1 小时微调 LoRA（12GB 显存）；另有 4B 参数 XL 高音质版与免费在线版 [acemusic.ai](https://acemusic.ai)。
  - **本地一键部署（Mac/Linux/Windows）**：
    ```bash
    git clone https://github.com/ACE-Step/ACE-Step-1.5.git
    cd ACE-Step-1.5 && uv sync
    uv run acestep        # 启动 Gradio WebUI (localhost:7860)，首次运行自动下载模型
    uv run acestep-api    # 启动 REST API (localhost:8001)
    # macOS Apple Silicon 也可直接运行 MLX 脚本：
    chmod +x start_gradio_ui_macos.sh && ./start_gradio_ui_macos.sh
    ```
- **`Tonejs/Tone.js`**：https://github.com/Tonejs/Tone.js （15k⭐，原推文：[@double_burger_2](https://x.com/double_burger_2/status/2127239413810000052)）
  - 浏览器 Web Audio DAW 级框架，提供 `Tone.getTransport()` 全局采样精确节拍器、`Tone.Loop`、`Tone.FMSynth` / `Tone.AMSynth` / `Tone.PolySynth` 与 `Tone.Sampler`（隔音采样自动移调补全全键盘）。
  - **浏览器音频必避坑**：浏览器在用户交互（`click` / `keydown`）前会静音一切声音，**必须**在用户手势回调中先 `await Tone.start()` 再调度音符；并且用 `Loop` 回调传入的 `time` 参数调度，绝不用 `Date.now()` 或无参调用。
  ```js
  import * as Tone from "tone";
  document.querySelector("button")?.addEventListener("click", async () => {
    await Tone.start();
    const synth = new Tone.PolySynth(Tone.Synth).toDestination();
    new Tone.Loop((time) => {
      synth.triggerAttackRelease(["C4", "E4", "G4"], "8n", time);
    }, "4n").start(0);
    Tone.getTransport().start();
  });
  ```

### 3.3 UI 动效审美、缓动曲线与 Google 官方反 AI 味体系
1. **Emil Kowalski 缓动审美与 `Transitions.dev`**：
   - **`emilkowalski/skills`**（https://github.com/emilkowalski/skills ，61.3k⭐，原推文：[@double_burger_2](https://x.com/double_burger_2/status/2127239413810000052)）：20 个 UI 动效工程 Skill（`npx skills@latest add emilkowalski/skills`）。核心规范：
     - **选对缓动曲线**：AI 最常犯的错误是用 `ease-in` 做入场动画——入场必须用 `ease-out`（快进慢停才显跟手），退场与状态切换另选。
     - **微交互质感**：用半透明阴影替代生硬实线边框；用 `remove-animations` 剔除键盘快捷键/高频操作的多余延迟动画；`gestures` 做 1:1 跟手拖曳与中途打断物理；`learn-taste` 在会话结束自动把人类改动写入 `DESIGN.md`。
   - **`Transitions.dev`**（https://transitions.dev/ ，仓库：https://github.com/Jakubantalik/transitions.dev ，6.6k⭐）：48+ 便携纯 CSS 微交互片段（带 `:root` token 与 `@media (prefers-reduced-motion: reduce)` 兜底），含 `transitions-ui-generation` 点阵线框流式生成动效。
     ```bash
     npx transitions-dev add --free               # 拉取全部免费 CSS 过渡片段
     npx skills add Jakubantalik/transitions.dev  # 安装 Agent Skill
     npx transitions-refine live --llm            # 往运行中页面注入实时调参时间轴面板
     ```
2. **液态玻璃小交互与逐帧逆向学习法**：
   - [@VaneAILab](https://x.com/VaneAILab/status/2128352946853429381)（另见 [2127992134880141770](https://x.com/VaneAILab/status/2127992134880141770)、[2126145596306452562](https://x.com/VaneAILab/status/2126145596306452562)）提出把喜欢的液态玻璃/流畅转场录屏丢给 Gemini Neon 逐帧拆解模仿（注：原推提示词在评论区未被抓取，可配合下方 `reanimate` 或 `Atmospheric Glass` 实现）。
   - **`NiazMorshed2007/reanimate`**（https://github.com/NiazMorshed2007/reanimate ，3.3k⭐，MIT，原推文：[@miles_mazy](https://x.com/miles_mazy/status/2126918076578885771)）：真正落地的逐帧动画逆向克隆 Skill（`npx skills add NiazMorshed2007/reanimate -g`）。用 Playwright + `--clock virtual` 虚拟时钟固定随机种子逐帧录屏，**支持 `--gl` 追踪 WebGL / WebGPU / Three.js / Pixi / Babylon 场景图、Shader 源码与 Uniform 变化曲线**，再反复录像比对直到像素误差 `< 2%`、时序误差 `< 80ms`。
3. **Google 官方反 AI 味前端设计套组**（原推文：[@chasen_liao](https://x.com/chasen_liao/status/2129226652282704112)、[@67bruh67](https://x.com/67bruh67/status/2128790162385895889)）：
   - **`gemini-frontend-design`**（https://github.com/google-gemini/demolab/tree/main/skills/gemini-frontend-design ）：安装 `npx skills add google-gemini/demolab --skill gemini-frontend-design -a antigravity -g`。内部评测相对常见第三方前端技能有 **75% 胜率**。硬性约束：**最多 2 种字体**（统计数字用 `tabular-nums` 不许再加第 3 种等宽字体）、**正文最多 3 个字号层级**、**禁止 50/50 双栏套模板 Hero**、**禁止标题上方加 `ALL CAPS` eyebrow 小标签/装饰徽章或 Hero 底部 3-4 列 KPI 条**、交互过渡保持 **140–240ms `cubic-bezier(0.22, 1, 0.36, 1)`**（严禁 `ease-in` 与 `transition: all`）。
   - **`google-labs-code/design.md`**（https://github.com/google-labs-code/design.md ，29.5k⭐）：用 YAML tokens + Markdown 理由固化设计系统，支持校验与回归对比：
     ```bash
     npx @google/design.md lint DESIGN.md
     npx @google/design.md diff DESIGN.md DESIGN-v2.md
     ```
     - **液态/毛玻璃参数范本（[Atmospheric Glass](https://github.com/google-labs-code/design.md/blob/main/examples/atmospheric-glass/DESIGN.md)）**：Level 2 标准卡片 `backdrop-filter: blur(20px); background: rgba(255,255,255,0.1)`；Level 3 浮层 `blur(40px); rgba(255,255,255,0.2)`；所有玻璃边缘加 `1px solid rgba(255,255,255,0.2)` 与柔光阴影 `0 8px 32px 0 rgba(0,0,0,0.1)`，文字字重需提一级（如 Medium）抵消背景模糊噪点。
   - 配套工具与文档：`GoogleChrome/modern-web-guidance`（https://github.com/GoogleChrome/modern-web-guidance ，277 项现代 Web API/CSS 指南，`npx modern-web-guidance@latest legacy-scan .`）、`google-labs-code/stitch-skills`（`extract-design-md` 从线上 URL 反抽 `DESIGN.md`、`enhance-prompt` 补全提示词）、`ChromeDevTools/chrome-devtools-mcp` 的 `a11y-debugging`（48×48 点击热区、WCAG 对比度、Tab 键盘陷阱检查）、Google 官方 [Nano Banana 图像提示公式](https://cloud.google.com/blog/products/ai-machine-learning/ultimate-prompting-guide-for-nano-banana)（`[Subject]+[Action]+[Location/context]+[Composition]+[Style]`）与 [Veo 3.1 视频提示公式](https://cloud.google.com/blog/products/ai-machine-learning/ultimate-prompting-guide-for-veo-3-1)（`[Cinematography]+[Subject]+[Action]+[Context]+[Style & Ambiance]`，支持首尾帧与时间戳分镜）。
4. **`kaijucode` Gemini 4 Neon 动效自审闭环 + 15 个 UI/动效开源库**：
   - **原推与长文**：[@kaijucode](https://x.com/kaijucode/status/2128529556478771672)《Top 15 Gemini 4 Neon Animation Tricks》
   - **反直觉核心踩坑**：Gemini 视频分析默认 **1 FPS 抽帧**，60fps 里的弹簧过冲、抖动 ease-out 或 2 帧闪白都会掉进采样间隙导致模型误判“很丝滑”！必须显式调到 **10 FPS + low resolution**（每帧仅 66 tokens，15 秒片跑 3 轮审片输入成本仅 **$0.0297 × 3 = $0.089**）。且先写帧级 `keys.json` 再写代码，用 Remotion + Zod Schema 把文案颜色与时间轴彻底解耦。
   - **配套 15 大 UI/动效库 + `react-bits`**：
     - **`DavidHDev/react-bits`**（https://github.com/DavidHDev/react-bits ，53.5k⭐）：215+ 免费 React 动画组件/Shader 背景（JS/TS × CSS/TW 四版本），支持 shadcn MCP registry (`"@react-bits": "https://reactbits.dev/r/{name}.json"`)，官网还附带 **Background Studio / Center Stage（3D 样机展示）/ Shape Magic（3D 玻璃霓虹图标）/ Texture Lab（160 种质感滤镜）/ Sound Lab（200 个 UI 音效直接命令安装）** 5 大免费工具。
     - 其余 14 个开源 UI/动画库：`google-gemini/gemini-cli`、`google-gemini/cookbook`、`motiondivision/motion`（36.1k⭐，`npx motion-ai`）、`magicuidesign/magicui`（24k⭐）、`ibelick/motion-primitives`（7.1k⭐）、`animate-ui/animate-ui`（5.2k⭐，`npx @animate-ui/cli@latest animate all`）、`shadcn-ui/ui`（130k⭐）、`radix-ui/primitives`（19.8k⭐）、`origin-space/originui`、`emilkowalski/vaul`、`emilkowalski/sonner`、`dip/cmdk`、`formkit/auto-animate`、`greensock/GSAP`。
5. **反 AI 味 UI 审美与编程视频渲染生态速览**：
   - **审美/UI 组件 Skills**（[@GaoShanZkk](https://x.com/GaoShanZkk/status/2128040860269076676) & [@awe0_io](https://x.com/awe0_io/status/2124352834263195791)）：`Nutlope/hallmark`（67k⭐，`sloplint.mjs --render` 8 宽度浏览器自检）、`nextlevelbuilder/ui-ux-pro-max-skill`（80 种 UI 风格 + 194 行业规则推理引擎，附带 3D 衍生项目 `3dviz-pro-max`）、`Leonxlnx/taste-skill`（仅在 tech/gaming/software 页启用 WebGL shader 且严控 4 个上下文上限）、`jakubkrehel/skills`（`better-motion`/`explain-interface`/`state-machine`）、`zarazhangrui/frontend-slides`、`cathrynlavery/diagram-design`、`tt-a1i/archify`、`JCodesMore/ai-website-cloner-template`、`cruzedevelopment/use-ui-libraries`（强制优先复用 `21st.dev`/shadcn 等现成库）。
   - **编程视频与动作设计工具链**（[@double_burger_2](https://x.com/double_burger_2/status/2127239413810000052) / [@miles_mazy](https://x.com/miles_mazy/status/2126918076578885771) / [@flxrnc](https://x.com/flxrnc/status/2125681086722097551)）：
     - `LottieFiles/motion-design-skill`（4.1k⭐，迪士尼 12 原则 UI 化 + Creator MCP）、`iart-ai/motion-skills`（56 skills / 19 packs 含 WebGL/JS 零资产动画）、`bangtutorial/bang-motion`（8 条机械 grep 检查防 AI 做出 PPT 感动画）、`storytold/effectcraft`（纯 Rust 开源 308 种特效 AE 替代品，支持 Lottie 双向与 MCP）、`heygen-com/hyperframes`（HTML 确定性渲染 MP4 + `frame.md` 视频设计系统规范）、`Vincentwei1021/video-shotcraft`（124 张镜头配方卡 + Freesound 音效工具）、`nexu-io/openmotion`（`Motion.md` 规范）、`alchaincyf/huashu-motion`（支持浏览器指着画面按 `C` 局部改+ABC 记谱法本机作曲，实测 DeepSeek V4.1 Flash 1017 仅花 **1.95 元** 做出 22 秒带配乐成片）、`JDhruv14/line-art-animation`（手绘墨水火柴人 SVG 行走与昼夜循环）、`shinyobjectz/raea`（React/TS 本地 GPU 渲染 3D/视频/游戏）、`latent-spaces/brag`、`google-gemini/gemini-skills`、`google-gemini/gemini-api-cli`。

---

## 四、其他非 3D 杂项书签速记

为确保全量书签无遗漏，将 `other_and_3d` 桶内非 3D/纯文本线索及检索到的关联杂项速记如下：

1. **`Futureppo/fuck_baidunetdisk`（百度网盘客户端加速工具，1.1k⭐）**
   - **出处**：归类于 `plugins_tools` 桶（第 1802 行），原推 [@Futureppo_](https://x.com/Futureppo_/status/2127918778084475210) ，仓库：https://github.com/Futureppo/fuck_baidunetdisk
   - **机制与安全红线**：Go 1.26+ 编写；Windows 修改客户端 `ProxySetting.ini` 并向客户端 `cacert.pem` 及系统根证书存储安装本地 CA；macOS/Linux 需 `sudo` 修改 `/etc/hosts` 并监听 80/443 端口且将客户端代理设为“No proxy”（其中 macOS/Linux 版作者声明仅交叉编译静态检查，尚未真机验证）。
   - **避坑警告**：**PolyForm Noncommercial 1.0.0 许可严禁商用**；存在违反服务条款封号、MITM 证书风险及诊断日志包含账号/签名参数等隐私风险；停用务必执行 `-uninstall`（macOS/Linux 需 `sudo ./fuck_baidunetdisk-* -uninstall`）恢复 hosts 与卸载本地 CA 证书。
2. **海外远程岗位线索**：[@Suu766](https://x.com/Suu766/status/2113132900099215420) 分享面向大学生的海外远程求职与接单网站汇总（原推正文截断且未缓存具体网站列表，需前往原推查看回复楼）。
3. **Office Skills 测评与开源办公平台**：
   - `办公室 Skill 从夯到拉`：[@Tynric_carter](https://x.com/Tynric_carter/status/2122546747457335787)（归类于 `plugins_tools` 桶第 2482 行），按 PPT、Word、Excel、PDF、会议、邮件 6 类主观测评 39 个 GitHub 办公 Skill，原推正文已截断且无缓存外链，建议直接阅读原推长文。
   - `univer`：[@so_ainsight](https://x.com/so_ainsight/status/2123977211099435427) GitHub 本周热门 AI 仓库推文第 2 条提及开源办公平台 `univer`（推文在第 2 条处截断）。
4. **DeepSeek V4.1 Flash 算力与速度实测**：
   - [@isoquant_labs](https://x.com/isoquant_labs/status/2118158942744526872)：DeepSeek V4.1 Flash 1017 在 Isoquant 平台上跑出 **600+ tok/s**（P50 首字延迟 0.24s / P95 1.16s），10 秒写完俄罗斯方块，速度比 Claude Opus 5.5 快 8.7x。结合 `alchaincyf/huashu-motion` 与 `dsh-game-studio` 实测（单句起游戏平均 14 分钟、22 秒动效片总花费 1.95 元且缓存命中率 99.4%），适合高性价比高频迭代任务。
5. **其余短文本 / 截断 / 无外链书签归档（均保留原推以备回溯）**：
   - [@everestchris6](https://x.com/everestchris6/status/2128132931738886162)：`"how to stop your agent from designing slop ui:"`（仅单行标题，无附件/外链）。
   - [@ZacharyZhang](https://x.com/ZacharyZhang/status/2127945353873768523)：转发桌面端、网页与 iOS 应用动画连续性优化教程（引用 `@Kubai087`《999 个小技巧》015，无直接外链）。
   - [@2363yzzy](https://x.com/2363yzzy/status/2128993502004703563)、[@leaf_sanren](https://x.com/leaf_sanren/status/2127615974233035117)、[@aura_uniiiii](https://x.com/aura_uniiiii/status/2126107363191234774)：Antigravity + Gemini 4 / Claude 一条龙剪辑与口播视频方案对比（Python vs Motion 等 4 种方案，均因原文较长在本地抓取时截断）。
   - [@leon7hao](https://x.com/leon7hao/status/2059191435753410630)：纯媒体推文，无正文与外链。
   - [@Sweet_xst](https://x.com/Sweet_xst/status/2008891807191663086)：生活向杂项收藏（`"青年大学习第十四章-潮🌬️教程"`，无技术外链）。
