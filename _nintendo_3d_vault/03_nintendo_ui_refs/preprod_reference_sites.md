# 做 3D 游戏立项前定调「3D 场景与游戏 UI」参考网站指南

> **整理时间**：2026-12-06 | **数据来源**：公网实网验活 + 用户 X 书签深度挖掘（`@LerSentAI`、`@huzaofeng`、`@theozguratillay`） | **结构化索引**：[`preprod_reference_sites.json`](./preprod_reference_sites.json)
>
> **状态说明**：`200 OK` = 本机代理下已实测直接可抓取/访问；`403 (WAF/浏览器访问)` = 存在 Cloudflare 等机器人盾，普通浏览器可正常打开但自动化 fetch 会被拦截。

---

## 一、游戏 UI & 日式/任天堂风 HUD 截图参考（最核心）

| 网站名称与直链 | 实测状态 | 核心定位与亮点 | 任天堂 3D / 手游推荐检索词 |
| :--- | :--- | :--- | :--- |
| [**Game UI Database**](https://www.gameuidatabase.com/) | `403 (WAF/浏览器访问)` | 行业级游戏 UI 圣经；含海量游戏实机截图、HUD/背包/菜单流转录制视频，支持按色调、透视、控件类型筛选 | `Nintendo`, `Zelda`, `Mario`, `Animal Crossing`, `HUD`, `Shop` |
| [**Interface In Game**](https://interfaceingame.com/) | `200 OK` | 游戏界面视频与高清截图库，适合逐帧参考菜单切换动效与弹出层设计 | `Mario`, `Zelda`, `Nintendo`, `Casual`, `HUD` |
| [**ゲームUIブログ (Game UI Blog)**](https://gameui.matme.info/blog/) | `200 OK` | **★来自你的 X 书签 (`@LerSentAI`)**：专攻日式手游 UI，按上线年份、风格、类型收录大量实机画面与布局拆解（注意必须带 `/blog/` 访问） | 日系站内按年/风格分类检索：`ポップ` / `カジュアル` / `任天堂` |
| [**ゲームUIネット (Game UI Net)**](https://game-ui.net/) | `200 OK` | 日式游戏 UI 理论、排版配色与认知心理学解析站 | 配合站内标签查阅 HUD / 按钮层次与弹窗规范 |
| [**qiaomu-ui-learn-dsh (乔帮主 13,561 UI 集合)**](https://github.com/joeseesun/qiaomu-ui-learn-dsh) | `200 OK` | **★来自你的 X 书签 (`@huzaofeng`)**：@vista8 原版 UI 学习资源的开源插件/集合，含 13,561 个跨领域 UI 设计、组件与图标参考供 AI 对照学习 | 直接克隆/阅读仓库 README 接入 Agent 学习审美 |
| [**Mobbin**](https://mobbin.com/) | `200 OK` | 全球最大真实 App UI/UX 流程库，适合对标手游新手引导、商店弹窗、抽卡结算、设置页交互规范 | `Onboarding`, `Paywall`, `Shop`, `Modal`, `Gamification` |

---

## 二、风格化 3D 场景 / 微缩景观 Diorama / Three.js 标杆展示

| 网站名称与直链 | 实测状态 | 核心定位与亮点 | 立项定调参考用法 |
| :--- | :--- | :--- | :--- |
| [**Sketchfab (Diorama 标签)**](https://sketchfab.com/tags/diorama) | `200 OK` | 可直接在浏览器里绕圈旋转、切换线框/材质/HDRI 观察微缩场景打光与低模布线结构 | 搜 `pastel diorama` / `low poly island` / `toy room` 定镜头仰角与体积比例 |
| [**Three.js Official Examples**](https://threejs.org/examples/) | `200 OK` | Three.js 官方能力标杆；移轴景深 Bokeh、Toon 材质、阴影、水面与后处理均有源码级对照 | 搜索 `toon`, `bokeh`, `water`, `shadow`, `instancing` |
| [**Three.js Resources**](https://threejsresources.com/) | `200 OK` | 精选真实生产环境 Three.js 作品与工具集锦，看别人如何在浏览器里跑出高帧率美术风格 | 参考场景封装、加载过渡与视角交互 |
| [**mesh3d.gallery**](https://mesh3d.gallery/) | `200 OK` | 专精 WebGL / Three.js 互动网页画廊，侧重干净打光与立体创意导向 | 观察网页 3D 场景与 DOM HUD 结合的层次感 |
| [**おやすみゲーム開発部 Tools**](https://oyasumi-gamedev.com/tools/) | `200 OK` | **★来自你的 X 书签 (`@songsong`)**：基于真实地图与高程数据快速搭 3D 街区与试镜头参考，适合做城镇/探索类关卡草稿 | 试摆相机视角、楼宇密度与箱庭遮挡关系 |
| [**Codrops (Tympanus)**](https://tympanus.net/codrops/) | `403 (WAF/浏览器访问)` | WebGL / Three.js 着色器与交互特效深度技术教程天花板（浏览器直开可看） | 搜 `Three.js` / `Shader` / `Stylized` |
| [**Awwwards (Three.js 专区)**](https://www.awwwards.com/websites/three-js/) | `403 (WAF/浏览器访问)` | 顶级商业互动 3D 网页合集（浏览器打开），适合汲取第一眼惊艳感与视效上限 | 参考开屏过场、品牌微缩世界设计 |
| [**ArtStation**](https://www.artstation.com/) | `403 (WAF/浏览器访问)` | 概念原画、手绘贴图与风格化 3D 环境立绘情绪板（Moodboard）核心源（浏览器直开） | 搜 `stylized diorama` / `nintendo 3d` / `handpainted` |

---

## 三、配色方案、HDRI 环境光、PBR 贴图与 Shader 实验场

| 网站名称与直链 | 实测状态 | 核心定位与亮点 | 任天堂 3D 调色与材质建议 |
| :--- | :--- | :--- | :--- |
| [**Lospec Palette List**](https://lospec.com/palette-list) | `200 OK` | 限制级像素/低模色板圣经；锁定 6–12 个统一色阶可瞬间治好 3D 场景配色杂乱 | 选明快粉彩（Pastel / Vibrant）色板统一顶点色与贴图调色板 |
| [**Color Hunt (Pastel 粉彩)**](https://colorhunt.co/palettes/pastel) | `200 OK` | 经过社区精选的高饱和清新/糖果/粉彩四色组合，直接定主色/辅色/点缀色/阴影色 | 取暖白底 + 高饱和点缀色（如任天堂红/浅天蓝/薄荷绿） |
| [**Coolors (Trending Palettes)**](https://coolors.co/palettes/trending) | `200 OK` | 快速锁定主色微调明度对比，生成可用于 `DESIGN.md` 的 Hex Token | 导出十六进制色值直接填进游戏配置文件与 `DESIGN.md` |
| [**Poly Haven HDRIs**](https://polyhaven.com/hdris) | `200 OK` | 全 CC0 开源高质量 HDRI 与基础纹理，用一张柔光天空 HDRI 即可代替多盏昂贵实时光 | 选晴天柔云/摄影棚柔和环境贴图配合 `scene.environmentIntensity: 0.2~0.4` |
| [**ambientCG**](https://ambientcg.com/) | `200 OK` | CC0 公共领域 PBR 贴图库；风格化场景可微叠细腻粗糙度/法线纹理增强玩具粘土或塑料触感 | 仅取柔和 `roughness` / `normal` 贴图微调表面高光，避免写实脏痕 |
| [**ShareTextures**](https://sharetextures.com/) | `200 OK` | **★来自你的 X 书签 (`@theozguratillay`)**：CC0 4K 无缝材质与装饰模型 | 地面、木质、织物底座贴图备选 |
| [**CGBookcase Textures**](https://www.cgbookcase.com/textures) | `200 OK` | **★来自你的 X 书签 (`@theozguratillay`)**：CC0 路面/石块/木纹 PBR 贴图 | 地面块、道路材质参考与贴图下载 |
| [**Shadertoy**](https://www.shadertoy.com/) | `403 (WAF/浏览器访问)` | 数学驱动 GLSL 着色器游乐场（浏览器直开）；风格化水面、岸边白沫、风吹草叶算法源头 | 搜 `stylized water` / `toon` / `grass` / `bokeh` 转译为 `ShaderMaterial` |

---

## 四、免费 CC0 3D 模型、UI 控件包与矢量图标（含 MCP 直连站）

| 网站名称与直链 | 实测状态 | 核心定位与亮点 | 备注与协议 |
| :--- | :--- | :--- | :--- |
| [**3DAssets.dev**](https://3dassets.dev/) | `200 OK` | **★来自你的 X 书签 (`@theozguratillay`)**：**超过 22,000 个 CC0 3D 资产（300+ 包）**，支持**直接作为 MCP Server 接入 AI Agent** 并检索导出 `.glb` 给 Three.js！ | **强烈推荐立项接入**，全 CC0 |
| [**Kenney Assets**](https://kenney.nl/assets) | `200 OK` | 独立游戏开发神站；数千款 2D/3D/UI/音频圆润可爱风格完全统一（已纳入本库采集） | CC0 1.0 |
| [**Quaternius**](https://quaternius.com/) | `200 OK` | 丰富低模角色、城市、自然、动物合集（已纳入本库采集） | CC0 1.0 |
| [**Poly Pizza**](https://poly.pizza/) | `200 OK` | 海量轻量低多边形 `.glb` 单品库（已纳入本库采集） | 区分 `CC0` 与 `CC-BY`（注意署名） |
| [**KayKit (itch.io)**](https://kaylousberg.itch.io/) | `200 OK` | 极高审美统一度的卡通手办风角色、地牢、平台跳跃、自然植被套件（已纳入本库采集） | 免费包为 CC0 1.0 |
| [**FreeGameUI**](https://freegameui.net/) | `200 OK` | 2,300+ CC0 游戏 UI 图标、按钮、血条与面板（SVG/PNG） | CC0，圆润风格充足 |
| [**Game-icons.net**](https://game-icons.net/) | `200 OK` | **4,180+ 免费矢量游戏图标**（SVG/PNG），极适合放进圆角按钮或气泡徽章内 | CC BY 3.0 / CC0（按单图标检查） |
| [**AssetHoard**](https://assethoard.com/free-game-assets) | `200 OK` | **★来自你的 X 书签 (`@theozguratillay`)**：跨站聚合搜索免费 2D/3D/UI 资产并支持按 CC0 / CC BY 一键过滤 | 聚合检索枢纽 |
| [**CraftPix Freebies**](https://craftpix.net/freebies/) | `200 OK` | **★来自你的 X 书签 (`@theozguratillay`)**：大量 2D 游戏界面包、图标与精灵免费区 | 留意单包授权协议 |
| [**itch.io Free UI Assets**](https://itch.io/game-assets/free/tag-user-interface) | `200 OK` | 独立作者上传的大量 Cozy / Casual / Rounded 免费游戏 UI 套件 | 搜 `cozy ui` / `rounded ui` |
| [**Amazon Berkeley Objects**](https://amazon-berkeley-objects.s3.amazonaws.com/index.html) | `200 OK` | **★来自你的 X 书签 (`@theozguratillay`)**：约 8,000 个日常家具与生活道具 `.glb` 数据集 | CC BY 4.0（需署名） |
| [**Fab (含 Quixel Megascans)**](https://www.fab.com/) | `200 OK` | **★来自你的 X 书签 (`@theozguratillay`)**：Epic 统一资产市场，用 Free 筛选可找免费环境与动画包 | 遵循平台/发布者授权条款 |
| [**awesome-cc0 (GitHub 清单)**](https://github.com/madjin/awesome-cc0) | `200 OK` | **★来自你的 X 书签 (`@theozguratillay`)**：全网纯 CC0 3D/2D/贴图/音效开源索引列表 | CC0 合集 |

---

## 五、圆润游戏字体、角色骨骼动作与 UI 微交互动效

| 网站名称与直链 | 实测状态 | 核心定位与亮点 | 任天堂 3D 推荐使用法 |
| :--- | :--- | :--- | :--- |
| [**Google Fonts**](https://fonts.google.com/) | `200 OK` | 免费商用开源字体库；可按圆润几何风格一键筛选，数字建议使用带 `tabular-nums` 等宽数字防 HUD 跳动 | 英文推荐：**Nunito**, **Fredoka**, **Quicksand**, **Varela Round**；中日文：**M PLUS Rounded 1c**, **ZCOOL KuaiLe** |
| [**Adobe Mixamo**](https://www.mixamo.com/) | `200 OK` | 免费自动绑骨 + 数百套待机、跑跳、翻滚、受击、胜利欢呼动作库 | 上传人形 `.glb/.fbx` 自动绑定导出动画 |
| [**LottieFiles**](https://lottiefiles.com/) | `200 OK` | 轻量 JSON 矢量微动画库（弹窗气泡、星星收集、加载转场） | 直接嵌入 H5 UI 层零锯齿 |
| [**Rive Marketplace**](https://rive.app/marketplace/) | `200 OK` | 状态机驱动的交互式矢量动画，适合做按压弹跳按钮与动态 HUD 仪表 | 用状态机控制按钮 Hover/Press/Success 状态 |
| [**Transitions.dev**](https://transitions.dev/) | `200 OK` | 专为 AI Coding Agent 优化的 43+ 界面微交互与弹窗转场动画库（已入收件箱） | 直接把转场规范喂给 Agent 做丝滑 HUD |

---

## 六、游戏 UI 交互音效与氛围 BGM

| 网站名称与直链 | 实测状态 | 核心定位与亮点 | 任天堂风格音效检索词 |
| :--- | :--- | :--- | :--- |
| [**Kenney Audio**](https://kenney.nl/assets/category:Audio) | `200 OK` | 纯 CC0 界面点击音、RPG 音效、休闲弹出音效包，体积小极适合 H5 / 微信小游戏 4MB 包体限制 | 直接下载 `Interface Sounds` / `UI Audio` |
| [**Freesound**](https://freesound.org/) | `200 OK` | 70 万+ 音效库；涵盖清脆木琴/气泡点击、跳跃、金币拾取、海浪风声 | 搜 `pop bubble`, `ui click soft`, `wooden tap`, `coin chime`（注意筛选 CC0） |
| [**OpenGameArt**](https://opengameart.org/) | `200 OK` | 社区共享 2D/3D/音效/轻快循环 BGM，标注清晰 CC0/CC-BY | 按 `CC0` + `Music` / `Sound Effects` 过滤 |
| [**Sonniss GDC Game Audio**](https://gdc.sonniss.com/) | `403 (WAF/浏览器访问)` | 历年 GDC 放出的超 200GB 专业游戏工业级免费音效合集（浏览器打开下载） | 适合找高质量 Foley 拟音与环境音 |
| [**Pixabay Sound Effects**](https://pixabay.com/sound-effects/) | `403 (WAF/浏览器访问)` | 免版税菜单音、环境音与过场音（浏览器直开试听下载） | 适合快速挑无水印短音效 |

---

## 七、做 3D 游戏立项前定调「3D 场景 & UI」的 4 步实操清单

建议每开一款新游戏前，用 **30~60 分钟**按以下顺序把美术/UI 基准彻底锁死，再让 AI 写代码：

1. **第 1 步｜定 3D 镜头与光影模型基准**
   - 在 [**Sketchfab Diorama**](https://sketchfab.com/tags/diorama) 与 [**Three.js Resources**](https://threejsresources.com/) 挑 **2 个**目标画风的微缩箱庭参考，结合本库 [`01_seed_and_shaders/`](../01_seed_and_shaders/index.json) 锁定：相机 FOV（如 `20°~35°` 移轴微缩感）、半球光/太阳光色温比、阴影软度及水体/草叶样式。
2. **第 2 步｜定限制色板与柔和环境光**
   - 在 [**Lospec**](https://lospec.com/palette-list) 或 [**Color Hunt Pastel**](https://colorhunt.co/palettes/pastel) 挑定一套 **5~8 色**限制色板；在 [**Poly Haven**](https://polyhaven.com/hdris) 选 1 张柔和日光/多云 HDRI 做全局环境光，确保所有模型导入后保持统一玩具/粘土光泽度，不混杂脏暗写实贴图。
3. **第 3 步｜定 HUD 布局、字体与弹跳动效基准**
   - 到 [**Game UI Database**](https://www.gameuidatabase.com/)、[**Interface In Game**](https://interfaceingame.com/)、[**ゲームUIブログ**](https://gameui.matme.info/blog/) 与 [**Mobbin**](https://mobbin.com/) 截取 **3~5 张**关键界面（主标题页、局内 HUD 四角布局、背包/商店卡片、胜利结算弹窗），明确圆角规范、字体（[**Google Fonts**](https://fonts.google.com/) `Fredoka` / `Nunito`）和按钮弹跳曲线（搭配 [**Transitions.dev**](https://transitions.dev/)）。
4. **第 4 步｜固化为视觉参考卡与 `DESIGN.md` 再开工**
   - 把挑好的 3~5 张定调截图丢进 `_nintendo_3d_vault/inbox_images/` 并跑一次 `node _nintendo_3d_vault/scripts/run.mjs --channel=inbox` 自动生成参数模板；同时用我们在 X 书签精读整理好的 Google **`DESIGN.md` + `gemini-frontend-design`**（见 [`03_gemini_antigravity_guides.md`](../05_x_bookmarks_study/03_gemini_antigravity_guides.md) 第三章）把视觉标准写进项目的 `DESIGN.md`，随后再开工！
