# Antigravity 专用素材与技术参考包（ANTIGRAVITY_MATERIALS）

> **用途**：本文件专门整理给 Antigravity 读取的**项目代码级视觉诊断**、**视频转低额度关键帧规范**、**免费可商用（CC0）3D/音效素材源**以及**Three.js 高颜值画面技术配方**，让 AI 直接改到痛点上，不再盲目返工烧额度。

---

## 1. 视频参考喂法规范（严禁直接喂原始 MP4）

- **不要让 Antigravity 直接读取原始 `.mp4/.mov` 视频**（多数编程代理不支持直接解析二进制视频，且会消耗巨量视觉 token）。
- **标准流程**：把参考实机视频（建议剪成 5~20 秒精华片段，如跳砸、水面特写、Boss 演出）放进 `_art_ref/videos/`，运行本机脚本：
  ```bash
  bash _art_ref/extract_video_frames.sh
  ```
- 脚本会用本机 `ffmpeg` 自动将每个视频均匀抽成 **1 张 `1920×1080` 的 3×3（9 帧）动作分解联系表 JPG**，带时间戳，保存到 `_art_ref/storyboards/`。
- **Antigravity 读取规则**：日常写代码只读 `_art_ref/STYLE_SPEC.md` 和本文件；需要对齐动作节奏、特效爆发或水面动态时，只读取 `_art_ref/storyboards/` 里对应的 1 张 3×3 联系表 JPG（每张约 150~300 KB，比直接读视频省 95% 额度）。

---

## 2. 本项目已有资产与代码级视觉病灶诊断（直击 `h5-naiwa-odyssey`）

### 已有资产盘点（严禁重复生成）
- **`h5-naiwa-odyssey/`（《星之奶比：阳光奶酪湾》）**：`public/models/` 已有 **32 个 `.glb` 模型**（7 个奶家主角、Boss `boss_jiahao.glb`、3 种小怪、3 顶帽子、18 个场景道具），`public/audio/` 已有 `bgm/`、`sfx/`、`voice/`，并已有 `DESIGN.md` 与 `GAME_PIPELINE.md`。
- **根目录 `src/world/`（《奶蛙异常区》）**：`archRenderer.js` 为 2D Canvas 暖纸手绘等距地图，仅 `hero3DRenderer.js` 用 Three.js 渲染 4 个主角 `.glb`。

### 导致 `h5-naiwa-odyssey` 画面发灰、像“早期页游”的 4 个精确代码病灶
1. **色调映射与曝光压灰了糖果色（`h5-naiwa-odyssey/src/core/Engine.ts` 第 68–70 行）**
   - 现状：`ACESFilmicToneMapping` + `toneMappingExposure = 0.94` + `environmentIntensity = 0.25`，把高明度糖果色整体压灰、压暗。
   - 改法：改为 `THREE.NeutralToneMapping`，曝光调至 `1.06–1.12`，`environmentIntensity` 提到 `0.45–0.55`。
2. **半球光偏暗且地面反弹色发脏（`h5-naiwa-odyssey/src/core/Engine.ts` 第 116 行）**
   - 现状：`new THREE.HemisphereLight('#FFF8E6', '#3E7A56', 0.62)`，强度偏低、地面反弹色偏暗脏绿，背光面显黑显脏。
   - 改法：按 `STYLE_SPEC.md` 改为 `new THREE.HemisphereLight('#8CD6FF', '#7AC765', 0.90)`，配合暖白主光 `#FFF8E7`（强度 `1.25–1.35`），彻底消除死黑暗部。
3. **水面强行做了马赛克量化、缺少菲涅尔反射与焦散（`h5-naiwa-odyssey/src/vfx/EnvironmentShaders.ts` 第 121–123 行）**
   - 现状：`vec2 q = floor(p * 2.4) / 2.4;` 把水面高光硬切成像素块，缺少柔和波纹法线、视角菲涅尔天空反射和水底亮青焦散纹，看起来像塑料片。
   - 改法：去掉 `floor` 像素量化，改用双层平滑正弦/Simplex 法线扰动 + 视角 Fresnel（远看偏晴空亮蓝 `#8CE0FF`，近看透出浅滩翡翠绿 `#2CF2FF`）+ 柔和流动焦散高光，保留现有的岛屿距离场海岸白沫。
4. **岛台主体仍是 90° 直角大盒子（`h5-naiwa-odyssey/src/world/SunnyBayLevel.ts` 第 60–68 行）**
   - 现状：5 大区域岛台全用 `new THREE.BoxGeometry(w, h, d)` + `roughness: 0.84` 堆砌，刀切直角暴露“方块页游感”。
   - 改法：给岛台顶面改用 `RoundedBoxGeometry`（`three/examples/jsm/geometries/RoundedBoxGeometry.js`，大圆角半径 `0.35–0.55`）或给边缘叠加圆润草皮悬檐与倒角石阶，并在画布最上层加一层 `pointer-events: none` 的上下 10%–12% 柔和移轴模糊遮罩（模拟《织梦岛》微缩玩具景深）。

---

## 3. 免费可商用（CC0）3D 模型与音效源

### 3D 场景与平台模型（glTF / GLB，糖果低模风）
1. **Quaternius — Ultimate Stylized Nature Pack**（60+ 个带贴图与法线的风格化树、草丛、花朵、岩石，CC0）
   - `https://quaternius.com/packs/ultimatestylizednature.html`
2. **Quaternius — Platformer Game Kit**（112 个 glTF 平台、云朵、宝箱、星星、金币、围栏与带动画敌人，CC0）
   - `https://quaternius.com/packs/ultimateplatformer.html`
3. **Quaternius — Modular Platformer Pack**（53 个模块化平台、阶梯、云朵、收集物，CC0）
   - `https://quaternius.com/packs/modularplatformer.html`
4. **Quaternius — 全站免费包索引**（含 *Cute Animated Monsters Pack*、*Medieval Village Pack*，CC0）
   - `https://quaternius.com/`
5. **Kenney — 3D Platformer Kit**（140+ 个 3D 平台跳跃模型，约 3 MB，CC0）
   - `https://kenney-assets.itch.io/platformer-kit`
6. **Poly Pizza — 免登录低模单件库**（10,700+ 个免费低模 glTF/FBX）
   - `https://poly.pizza/explore`

### 音效素材（CC0）
1. **Kenney Impact Sounds**（130 个打击、碰撞、踩踏音效，CC0）
   - `https://github.com/TMHSDigital/Free-Game-Dev-Assets/blob/main/catalog/audio/kenney-impact-sounds.md`
2. **Kenney Interface Sounds**（干净清脆的 UI 点击/弹窗音效，CC0）
   - `https://gamesounds.xyz/?dir=Kenney%27s%20Sound%20Pack/Interface%20Sounds`

---

## 4. Three.js 高颜值画面技术参考（水面、草地、天空、Shader）

1. **Three.js 官方反射水面 `Water` 插件**：`https://threejs.org/docs/pages/Water.html`
2. **Three.js Examples（草地/水面/天空/粒子可运行代码库）**：`https://threejsresources.com/examples`
3. **Threejs-Awesome-Graphics-Agent-Skills（GitHub）**：`https://github.com/scottstts/Threejs-Awesome-Graphics-Agent-Skills`
4. **Elysium 风格化 Three.js 3D 世界技术拆解**：`https://discourse.threejs.org/t/elysium-the-most-beautiful-stylized-world-on-the-web/55541`

---

## 5. 直接复制给 Antigravity 的 4 条单步指令（低额度、先审后改）

### 指令 A：一键补齐本地 8 张参考图并重拼参考板
> 在项目根目录运行 `bash _art_ref/download_and_build.sh`，汇报 `_art_ref/raw/` 实际下载成功的图片数量与缺失项，不要修改任何游戏代码。

### 指令 B：把你放入的视频转成省额度 3×3 动作分解板
> 运行 `bash _art_ref/extract_video_frames.sh`，列出 `_art_ref/storyboards/` 生成的联系表图片，只汇报结果不改代码。

### 指令 C：直击 4 个代码病灶，立刻拉升 `h5-naiwa-odyssey` 画面质感（最推荐先跑！）
> 只读 `_art_ref/STYLE_SPEC.md` 和 `_art_ref/ANTIGRAVITY_MATERIALS.md` 第 2 节，不要联网搜图。只改下面 4 处，不碰玩法和 Boss 逻辑：
> 1. `Engine.ts`：切到 `THREE.NeutralToneMapping`，曝光调到 `1.08`，`environmentIntensity` 调到 `0.5`，半球光改为 `HemisphereLight('#8CD6FF', '#7AC765', 0.90)`；
> 2. `EnvironmentShaders.ts`：去掉水面 `floor` 像素量化，改用双层平滑波纹法线 + 视角 Fresnel 天空反射 + 柔和流动焦散高光，保留海岸白沫；
> 3. `SunnyBayLevel.ts`：将岛台 `BoxGeometry` 替换为 `RoundedBoxGeometry`（圆角倒角）消除直角方块感；
> 4. 在画布顶层加一层 `pointer-events: none` 的上下 10% 柔和移轴模糊遮罩。
> 改完后运行 `npm run build` 验证，再做 1 次单帧截图对比并立刻关闭 dev server。

### 指令 D：下载免费 CC0 植被与音效包（先出预览图再装）
> 暂停改主逻辑，只读 `_art_ref/ANTIGRAVITY_MATERIALS.md` 第 3 节：从 Quaternius 或 Kenney 下载 5~8 个风格化低模树/草丛/岩石 `.glb` 到 `h5-naiwa-odyssey/public/models/env/`，以及 5~6 个 Kenney 音效到 `h5-naiwa-odyssey/public/audio/sfx/`；写极简预览页截 1 张图给我挑，我点头后再装进场景。
