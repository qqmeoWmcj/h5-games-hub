# 《星之奶比：阳光奶酪湾》6 维度工程化场景与 UI 提示词包（SCENE_UI_PROMPTS）

> **方法论来源**：将“去形容词、给图形学/物理/CSS 硬参数”的 6 段式提示词公式，直接映射到本仓库 `h5-naiwa-odyssey/` 的真实源码结构，并拆成 **3 个可独立验收的投喂阶段**，避免 Antigravity 一次大改翻车或狂烧额度。

---

## 一、本项目 6 维度工程化参数映射（零形容词）

| 维度 | 本项目现状（已核查源码） | 升级目标（直接给 Antigravity 的图形学硬参数） |
| :--- | :--- | :--- |
| **1. 管线与性能红线** | `Engine.ts` 用了 `ACESFilmicToneMapping` + 曝光 `0.94`（把糖果色压灰）；已有 `InstancedMesh` 草花 | 改为 `THREE.NeutralToneMapping` + `SRGBColorSpace` + `exposure: 1.08` + `PCFSoftShadowMap`；保留 60Hz 固定步长与主循环零对象分配；`drawCalls` 控制在轻量预算内 |
| **2. 镜头与空间层次** | `CameraDirector.ts` 已有指数阻尼与前瞻跟随；`Engine.ts` 相机 `FOV 46°` 略广 | 相机收紧至低畸变 **`FOV 38°–40°`**、俯角 `36°–42°`；前景（画布上下 10% `backdrop-filter: blur(2.5px)` 移轴微缩遮罩）+ 中景（圆角岛台与角色）+ 远景（`#A8E4FF` 空气雾融合远海礁岛与积云） |
| **3. 数学/物理模型** | `SunnyBayLevel.ts` 岛台是 90° 直角 `BoxGeometry`；`EnvironmentShaders.ts` 水面有 `floor` 马赛克量化 | 岛台改用 `RoundedBoxGeometry`（圆角半径 `0.35–0.50`）消除方块感；水面去掉 `floor` 像素切块，改用双层滚动波纹法线 + 岛屿 SDF 海岸白沫 + 玩家踏草高斯压弯 |
| **4. 光学参数** | `Engine.ts` 半球光 `#FFF8E6 / #3E7A56`（强度 `0.62`，偏暗脏） | 45° 斜射暖阳平行光 `#FFF8E7`（强度 `1.30`）+ 糖果半球光 `#8CD6FF / #7AC765`（强度 `0.90`）+ `environmentIntensity: 0.5`；暗部禁纯黑（偏蓝紫 `#2E3B6E`）；角色/道具叠暖白 Fresnel 边缘光 + 高度联动贴地圆影 |
| **5. 状态与动态节奏** | 已有 5 区切换、入水涟漪、14 朵云；缺少区域光影微变与水底焦散 | 水面新增视角 Fresnel 天空反射与水底柔和流动焦散（caustics）；5 个区域切换时平滑插值微调雾色与环境光（营地暖晴 → 水池清透青 → Boss 剧场银河紫微光） |
| **6. 交互接管与 UI 质感** | `DESIGN.md` 已定软胶规范，需落实到实机 HUD 与微反馈 | 保留 `CameraDirector.ts` 指数阻尼与 `trauma^2` 震屏；HUD 全面落实“充气软胶”光学参数（暖可可棕 `#4A2B16` 8 方向浮雕描边 + 顶部白色高光胶囊 + 底部实体压痕投影 + 弹性弹簧回弹 + 延迟扣血条 + 右上角彻底去框悬浮计数） |

> **关键纠偏**：参考案例里写 `ACESFilmicToneMapping` 适合写实/黄昏场景；但本项目是高明度糖果自然风（亮草 `#5ED356`、奶酪黄 `#FFE24A`、主角粉 `#FF8FB8`），`ACESFilmic` 会把高饱和亮色压灰，因此本项目统一锁定 **`THREE.NeutralToneMapping`**。

---

## 二、直接复制给 Antigravity 的 3 阶段分批提示词

> **使用铁律**：每次**只发 1 个阶段**；关闭全自动连续跑；每个阶段跑完必须执行 `npm run build` 并截 **1 张 1280×720 实机图** 给你审核，你确认“通过”再发下一阶段。

### 阶段 1：重塑光照、色调映射与三层风格化水体光学（最出效果，优先发这条）

```text
请先只读 `_art_ref/STYLE_SPEC.md` 和 `_art_ref/SCENE_UI_PROMPTS.md`，不要联网搜索或读外部网页。
本轮是【阶段 1：光照与水体光学升级】，严禁修改玩法逻辑、物理碰撞、Boss 逻辑和 UI，只修改 `h5-naiwa-odyssey/src/core/Engine.ts` 和 `h5-naiwa-odyssey/src/vfx/EnvironmentShaders.ts`：

1. 【管线与布光】（Engine.ts）
   - 将渲染器从 `ACESFilmicToneMapping` 改为 `THREE.NeutralToneMapping`，`toneMappingExposure = 1.08`，`outputColorSpace = THREE.SRGBColorSpace`，`scene.environmentIntensity = 0.50`。
   - 将相机 FOV 从 `46` 收紧至 `39`（降低广角透视畸变，增强微缩箱庭感）。
   - 将主平行光调为暖白 `#FFF8E7`（强度 `1.30`），半球光改为天空 `#8CD6FF` / 地面 `#7AC765`（强度 `0.90`），彻底消除背光面发灰发黑。
   - 远景雾改用与地平线 `#8CE0FF` 自然衔接的 `#A8E4FF` 线性/轻指数雾，保证中景锐利、远景礁岛有清透空气感。

2. 【三层风格化透明水体】（EnvironmentShaders.ts）
   - 移除第 121 行的 `vec2 q = floor(p * 2.4) / 2.4;` 像素马赛克量化，消除水面塑料块感。
   - 保留现有 `islandDist(p)` 岛屿距离场与海岸白色涌浪泡沫，新增 3 层光学效果：
     a) 深度渐变：浅滩翡翠青 `#2CF2FF` → 中海晴蓝 `#24A8F5` → 远海深钴蓝 `#1366B8`；
     b) 水面波纹与碎银高光：用双层平滑滚动噪声/正弦波计算扰动法线，结合 `smoothstep` 阶梯阈值生成有机跳动的亮白日光碎银光斑，并叠加视角 Fresnel（平视远海更反射晴空 `#8CE0FF`，俯视近岸更透亮）；
     c) 浅滩流动焦散（caustics）：在 `distCoast < 6.0` 的浅水区叠加柔和流动的青白网格状水底焦散光斑。
   - 确保着色器严格 NaN-safe，渲染循环内零对象分配。

完成后仅运行 `npm run build` 验证编译，再启动 `npm run dev` 截取 1 张区 1 营地望向海面的 1280×720 实机截图给我审核，截完立刻终止 dev server 并停下等我确认。
```

---

### 阶段 2：消除“方块页游感”——圆角岛台、角色轮廓光、贴地圆影与移轴景深

```text
阶段 1 已通过，现在进入【阶段 2：模型去方块化、角色轮廓光与移轴微缩感】。
严禁修改玩法逻辑、Boss 和 HUD，只处理场景几何体、角色材质增强和画布顶层景深遮罩：

1. 【岛台去直角方块】（`h5-naiwa-odyssey/src/world/SunnyBayLevel.ts`）
   - 将 `addBlock` 中生成主岛台与平台的 `new THREE.BoxGeometry(w, h, d)` 替换为 `RoundedBoxGeometry`（来自 `three/examples/jsm/geometries/RoundedBoxGeometry.js`，segments=3，radius 设为 `Math.min(0.42, h * 0.35)`），让所有草地/沙滩/石台边缘呈现圆润玩具倒角，保持原有 `PlatformBox` 碰撞盒坐标完全不变。
   - 降低地面粗糙度死板感（草地 `0.76`、石台 `0.62`），避免暗面发死黑。

2. 【角色暖白 Fresnel 边缘光 + 高度联动贴地圆影】（`PlayerController.ts` / `AssetLoader.ts`）
   - 为主角与关键道具网格叠加柔和浅暖白 Fresnel 边缘提亮光（`#FFF6E5`，幂次 `3.0`，强度 `0.28`），在草地与海面前自然抠出立体轮廓，严禁纯黑描边。
   - 检查主角脚底贴地圆影（Blob Shadow）：确保颜色为偏蓝紫 `#2E3B6E`（严禁纯黑）、径向羽化，且随离地高度 `y` 线性缩小半径并降低透明度（`scale = clamp(1 - y * 0.12, 0.38, 1.0)`），让跳跃落点一目了然。

3. 【低开销织梦岛式移轴景深遮罩】（`index.html` / CSS）
   - 在 WebGL 画布最上层覆盖一层 `pointer-events: none` 的 DOM 遮罩，仅对视口顶部 `10%` 与底部 `10%` 施加渐进模糊（`backdrop-filter: blur(2.5px)` 配合 `mask-image: linear-gradient(...)`），在 `?lowperf=1` 模式下自动关闭以保帧率。

完成后运行 `npm run build`，截取 1 张主角站立与跳跃浮空的实机图给我审核，截完立刻关闭 dev server 并停下。
```

---

### 阶段 3：实机 HUD 软胶质感升级与“去 AI 味”微动效

```text
阶段 2 已通过，现在进入【阶段 3：实机画面 UI 充气软胶化与微动效】。
请严格对照 `h5-naiwa-odyssey/DESIGN.md` 执行，只修改 `h5-naiwa-odyssey/src/ui/MinimalHud.ts` 及其样式，不改动 3D 场景逻辑：

1. 【去框悬浮与充气软胶光学参数】
   - 所有 UI 描边统一为暖可可棕 `#4A2B16`（全面清除 `#000000` / `#231E16` 死黑边）；文字浮雕禁止 `-webkit-text-stroke`，改用 8 方向 `#4A2B16` `text-shadow` + 底部柔和投影。
   - 血条、能力徽章与按钮采用“充气糖果软胶”三层结构：主色垂直渐变（如 `#FFE24A → #FFB608 → #FF9800`）+ 顶部内嵌半透明白色高光胶囊（`rgba(255,255,255,0.55)`）+ 底部实体压痕硬阴影（`0 4px 0 #4A2B16`）。
   - 右上角金币、大金星槽位、奶家人槽位彻底去掉白底药丸背景框，直接以定制 SVG 图标 + 粗体等宽数字（`font-variant-numeric: tabular-nums`）投影悬浮。

2. 【状态驱动微动效（零闲置乱晃）】
   - 血量扣除时加入 350ms 延迟缓冲白色/明黄残影条，受击时状态簇触发短促弹性抖动；
   - 拾取金币/金星/切换能力时仅对对应数值与图标触发一次性弹簧缩放（`cubic-bezier(0.34, 1.56, 0.64, 1)`，时长 `260ms`）；静止状态下禁止任何按钮永久上下漂浮；
   - 区域标题以顶部游园丝带展示 `2.4s` 后自动收起，严禁出现任何系统原生 Emoji 或英文黑药丸眉标。
   - 保持 `MinimalHud.sync()` 脏检查差分更新，禁止每帧重绘 `innerHTML`。

完成后运行 `npm run build`，截取 1 张带完整 HUD 的实机画面图给我审核，截完立刻关闭 dev server。
```
