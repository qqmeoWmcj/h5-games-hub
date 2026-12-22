# X 书签插件与工具深度评测及实操手册（`plugins_tools` 专题）

> **调研范围与数据溯源**：本手册基于本地 `_nintendo_3d_vault/05_x_bookmarks_study/classified_bookmarks.json` 中全部 **35 条 `plugins_tools` 书签**，结合对 `sources_index.json` 及 **55+ 份 `sources/*.md` 一手仓库文档/规范文本** 的深度精读整理而成。所有仓库地址、命令参数、评测数字与授权限制均严格对应本地存档原文；对于原推文未附带外部链接或仅在推文正文中一笔带过的条目，文中均如实注明并附上原推链接。

---

## 一、插件与工具全局对比总表

> **推荐度说明**：`★★★★★` 强烈建议优先装入主力工作流；`★★★★☆` 垂直领域刚需利器；`★★★☆☆` 特定场景或商业备选；`⚠️` 存在明显授权、硬件或额度限制，需按需慎用。

### 1.1 Google 官方与前端设计审美 Skills / MCP

| 名称 | 真实 GitHub / 官网链接 | 分类 | 核心解决痛点 | 适用宿主 | 推荐度 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **gemini-frontend-design** | https://github.com/google-gemini/demolab/tree/main/skills/gemini-frontend-design | 前端审美 Skill | 压制 AI 网页“塑料味”（禁用米黄/霓虹套路、eyebrow 标签、50/50 割裂首屏）；盲测胜出常见第三方技能 75% | Antigravity, Gemini CLI, Claude Code, Cursor, Codex | ★★★★★ |
| **DESIGN.md & Atmospheric Glass** | https://github.com/google-labs-code/design.md | 设计规范格式 | 用 YAML Token + Markdown 理由固化品牌视觉系统，支持 `lint`（含 WCAG 对比度）与 `diff` 防回归 | 通用 Coding Agents | ★★★★★ |
| **stitch-skills** | https://github.com/google-labs-code/stitch-skills | 设计工作流套件 | 将 Google Stitch 拆为 16 个 Skill（3 个插件包），支持源码/URL 反抽 `DESIGN.md`、提示词增强与代码转设计稿 | Antigravity, Claude Code, Codex, Cursor, OpenCode（需接 Stitch MCP） | ★★★★☆ |
| **modern-web-guidance** | https://github.com/GoogleChrome/modern-web-guidance | 现代 Web 规范 | 覆盖 277 项现代浏览器 API（View Transitions、滚动驱动动画、Anchor Positioning 等），避免 AI 写过时 JS | 通用 Coding Agents（Node 22+） | ★★★★★ |
| **chrome-devtools-mcp (`a11y-debugging`)** | https://github.com/ChromeDevTools/chrome-devtools-mcp/tree/main/skills/a11y-debugging | 浏览器调试/无障碍 | 通过实时 Chrome DevTools 检查无障碍树、Lighthouse、48×48 点击热区、对比度与键盘焦点陷阱 | Antigravity, Claude, Cursor, Copilot | ★★★★★ |
| **Hallmark (v2)** | https://github.com/Nutlope/hallmark | Anti-Slop 审美 | 50 套材质主题 + 755 张 CC 实景图，Floor/Reflex/Finish 三级门禁与 `sloplint` 真机浏览器审计 | Claude Code, Codex, Cursor, OpenCode | ★★★★★ |
| **UI/UX Pro Max (v2.0)** | https://github.com/nextlevelbuilder/ui-ux-pro-max-skill | 设计系统生成器 | 5 路并行 BM25 检索，194 条行业规则/配色、80 种风格、74 组字体、覆盖 Three.js 等 22 个栈 | 多平台 Agent（支持 CLI） | ★★★★☆ |
| **Taste Skill (v2.5.1)** | https://github.com/Leonxlnx/taste-skill | 审美与浏览器门禁 | 11 套 Hero 布局 + 行业分类引擎 + 4 上下文 WebGL 限流 + 多视口 Headless Chrome 一致性门禁 | Claude Code, Codex, 通用 `SKILL.md` 宿主 | ★★★★★ |
| **use-ui-libraries** | https://github.com/cruzedevelopment/use-ui-libraries | 组件库复用约束 | 强制 Agent 优先复用 shadcn/ui、Magic UI、Aceternity、21st.dev、AI SDK Elements 等，禁止重复手搓基础 UI | 通用 Agent（配合审美 Skill 最佳） | ★★★★★ |
| **Emil Kowalski's Skills** | https://github.com/emilkowalski/skills | 动效与 UI 工程 | 20 个动效/交互技能，含纠正过度动画、`mobile-native` 手机端修补及 `learn-taste` 反写 `DESIGN.md` | Claude Code, 通用 `SKILL.md` 宿主 | ★★★★★ |
| **Jakub's Skills** | https://github.com/jakubkrehel/skills | 界面打磨与重构 | 16 个 UI/排版/光学对齐/无障碍/状态机测试技能（含 `break` 极端测试与 `explain-interface`） | 通用 `SKILL.md` 宿主 | ★★★★☆ |
| **Apple Design Skill** | https://github.com/dickwu/apple-design-skill | 跨端 HIG 审查 | 123 份 Apple HIG 文档 + Liquid Glass 指南 + Flutter/RN/Tauri/Electron 词汇映射与 5 维审查 | Claude Code, Cursor, Codex | ★★★★☆ |
| **Android Design Skill** | *本地存档仅原推提及*（[原推](https://x.com/CY160909/status/2121984994235076645)） | 移动规范审查 | 原推文介绍按安卓习惯审查 UI，但抓取源中未附带独立仓库链接 | — | — |
| **ThinkUI** | https://thinkui.xyz/ | 付费 UI 参考 MCP | 托管 MCP 提供 1,565 真实截图与 3,802 个组件参考（$7.99/月或 $152 买断，含 12 次免费试用） | Claude Code/Desktop, Cursor, VS Code, Windsurf, Zed | ★★★☆☆ |
| **Uizze** | https://uizze.com/ | UI 参考与审美 | 主打向 Agent 展示真实 App 参考、字体与图标；本地抓取仅为展示主页，无公开 MCP/CLI 配置文档 | Claude Code, Codex, Cursor, Gemini 等 | ★★★☆☆ |
| **Scroll World** | https://github.com/oso95/scroll-world | 3D 滚动运镜页 | 调用 Monid (Seedance 2.0) 或 Higgsfield 生成首尾帧无缝衔接视频并封装为跨栈滚动擦洗引擎（6 场景约 $27） | Claude Code, Codex, 通用 Agent | ★★★☆☆ |
| **Frontend Slides** | https://github.com/zarazhangrui/frontend-slides | HTML 演示文稿 | 零依赖单 HTML 动效 PPT，强制锁定 1920×1080 舞台防移动端断点破坏，支持 PPTX 转换 | 通用 `SKILL.md` 宿主 | ★★★★☆ |
| **Diagram Design** | https://github.com/cathrynlavery/diagram-design | 出版级 HTML/SVG 图 | 54 种专业图表，单 HTML+SVG 文件无 Mermaid 塑料味，支持从官网抽取品牌配色字体 | Cursor, Claude Code, Codex, Gemini CLI 等 | ★★★★☆ |
| **Archify** | https://github.com/tt-a1i/archify | 交互式架构与问答页 | 10 种架构图 + 4 种风格的单页 Explainer（先给结论再联动图表），支持源码溯源与 PR 演练视频 | Cursor, Claude Code, Codex, OpenCode | ★★★★☆ |
| **AI Website Cloner** | https://github.com/JCodesMore/ai-website-cloner-template | 网页一键复刻模板 | 输入 URL 将任意网站重构为干净的 Next.js 项目 | Claude Code (推荐), Codex, Cursor, OpenCode | ★★★☆☆ |
| **React/动效开源底座 15 件套** | `motiondivision/motion` / `magicuidesign/magicui` / `ibelick/motion-primitives` / `DavidHDev/react-bits` / `animate-ui/animate-ui` / `shadcn-ui/ui` / `radix-ui/primitives` / `origin-space/originui` / `emilkowalski/vaul` / `emilkowalski/sonner` / `dip/cmdk` / `formkit/auto-animate` / `greensock/GSAP` | 组件与动效代码库 | `@kaijucode` 推荐喂给 Gemini 4 Neon 的前端与动效高质量参考仓库集合（含 `gemini-cli` 与 `cookbook`） | React / Web 全栈项目 | ★★★★★ |

### 1.2 AI 游戏开发、3D 引擎 MCP / Skills 与资产生成

| 名称 | 真实 GitHub / 官网链接 | 分类 | 核心解决痛点 | 适用宿主 | 推荐度 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **awesome-gamedev-agent-skills** | https://github.com/gamedev-skills/awesome-gamedev-agent-skills | 跨引擎游戏技能库 | 79 个经真机验证的游戏 Skill + 自动 `router`（盲测命中率 98.7%），覆盖 12 大引擎 | Antigravity, Claude Code, Codex, Cursor, Gemini CLI 等 | ★★★★★ |
| **threejs-game-skills** | https://github.com/majidmanzarpour/threejs-game-skills | Three.js 专属套件 | 10 套技能由 `threejs-game-director` 调度，内置 Vite+TS 脚手架、AAA VFX/图形指南与 Playwright 验收模板 | Antigravity, Codex, Claude Code | ★★★★★ |
| **DSH Game Studio** | https://github.com/ZSeven-W/dsh-game-studio | 轻量游戏/小游戏工坊 | 16 个 MCP 工具，2D/3D Voxel 模板 + 设备模拟器 + **<4MB 微信小游戏导出/上传**与 TapTap H5 适配 | DSH, Antigravity, Codex, Claude | ★★★★★ |
| **Claude Code Game Studios** | https://github.com/Donchitos/Claude-Code-Game-Studios | 完整工作室流模板 | 49 岗位 Agent + 75 流程 Skill + 18 Hook，`modes.rigor` 分级管控立项、原型试玩、转 Vite+TS 与砍需求 | Claude Code | ★★★★☆ |
| **Godogen** | https://github.com/htdt/godogen | 精简游戏基石技能 | `engine-guide`（避坑+无头录屏）+ `asset-gen`（支持本地 GPU 免费资产与付费 API），去掉冗余重规划层 | Claude Code, Codex, Antigravity | ★★★★☆ |
| **OhMyGame** | https://github.com/WhiteTowerAI/ohmygame | 一人游戏工作室桌面端 | Apache-2.0 桌面端（Mac ARM64 / Win x64），单画布统管策划/图/视频/3D/音频/试玩与联机房间发布 | 独立 App（支持 Claude/Codex/OpenCode MCP 互连） | ★★★★☆ |
| **MCP for Blender** | https://github.com/ahujasid/mcp-for-blender | Blender 主流 MCP | 社区生态最广的 Blender MCP（原 `blender-mcp`），`uvx mcp-for-blender setup` 一键配齐多宿主 | Antigravity, Claude, Codex, Cursor, VS Code | ★★★★★ |
| **Blender MCP Bridge** | https://github.com/seehiong/blender-mcp-bridge | 3D 打印与多色桥接 | 98 个 HTTP Streamable 工具，内建 `print-kb` 3D 打印规范检验、轮廓锁定贴图烘焙与 `.3mf` 导出 | Claude Code/Desktop, n8n, MCP 客户端 | ★★★★☆ |
| **Blender-MCP-Assembly-Skill** | https://github.com/ProfRino/Blender-MCP-Assembly-Skill | Blender 防炸模约束 | 修复 `size=1` 半尺寸误差、圆柱欧拉角乱转、悬空缝隙与 Subsurf 收缩 4 大 AI 建模常见 Bug | 配合 Blender MCP 的 Agent | ★★★★★ |
| **EL4CTEO/blender-skills** | https://github.com/EL4CTEO/blender-skills | Blender 5.2+ 管线 | 28 个经过 Blender 5.2/5.3 实测的建模/绑定/烘焙/导出技能，无 MCP 也可后台运行 Blender | Claude Code, Codex, Gemini CLI, Cursor | ★★★★☆ |
| **arjun988/blender-skills** | https://github.com/arjun988/blender-skills | 美术风格扩展包 | 94 个专精 Skill（含恐怖/像素/PSX/HD-2D 风格包）+ `blender-director`，原生绑定 BlenderMCP | Claude Code, Cursor, Kiro, Codex | ★★★★☆ |
| **Forma** | https://github.com/wrong-nebula/forma | Rust 轻量无头 3D | ~1.7MB 原生 / ~0.8MB WASM，5–17ms 布尔建模，4 个 MCP 工具仅占 900 tokens，`strict: true` 自动回滚 | 通用 MCP 客户端 / CLI | ★★★★★ |
| **TRELLIS.2** | https://github.com/microsoft/TRELLIS.2 | 开源图生 3D 模型 | 微软 MIT 40 亿参数 O-Voxel 模型，直接输出带粗糙度/金属度/透明度的 PBR GLB（需 Linux + ≥24GB GPU） | Python 本地部署 / Web Demo | ⚠️★★★★☆ |
| **img2threejs** | https://github.com/img2threejs/img2threejs | 图生程序化 Three.js | 从参考图纯代码重建 Three.js 物体/角色，强状态机（`.img2threejs/state.json`）+ 去光照投影贴图 | Claude Code, Codex, Hermes, OpenCode | ★★★★☆ |
| **Anatomy** | https://github.com/wheresryan22/anatomy | 等距 3D 技术图解 | “物体即解释”的精密等距 SVG + 透视对齐 WebGL 着色器 + 几何交错防穿透审计（`kit/audit.mjs`） | Claude Code, Antigravity, Codex, OpenCode | ★★★★☆ |
| **pixelfx** | https://github.com/patch-gg/pixelfx | 像素特效与打击感 | 244 种零依赖代码像素 VFX + 12 套含前摇/顿帧/震屏的 `createAct` 动作，支持导 Aseprite 序列帧 | Web 游戏 / Godot / Unity + Claude Skill | ★★★★★ |
| **Unity MCP** | https://github.com/CoplayDev/unity-mcp | Unity 编辑器 MCP | MIT 开源，48 个核心工具驱动 Unity 2021.3~6.x 场景/C#/测试/构建，含 Roslyn 校验 | Antigravity, Claude, Codex, Cursor, Gemini CLI | ★★★★☆ |
| **Godot AI** | https://github.com/hi-godot/godot-ai | Godot 编辑器 MCP | Godot 4.7+ 实时桥接（46 工具 / 120+ 操作），GDScript 解析校验与热重载，带双向轮换凭据校验 | Antigravity, Claude, Codex, Cursor, Gemini CLI | ★★★★☆ |
| **Unreal Engine Skills** | https://github.com/EpicGames/unreal-engine-skills-for-claude-code-plugin | Epic 官方 UE 插件 | 30+ 官方 Toolset（蓝图/Niagara/Sequencer/GAS/测试），默认 ToolSearch 省上下文（注意 Python 执行安全） | Claude Code | ⚠️★★★★☆ |
| **Universal Modder** | https://github.com/rehan-remade/universal-modder | PC 游戏 Mod 开发 | 自动识别已装 PC 游戏引擎并开发/测试 Mod，附社区 AI 共享逆向知识库与 fal/ComfyUI 管线 | Claude Code, Codex, Gemini CLI, Cursor | ★★★★☆ |
| **Kenney Assets** | https://kenney.nl/assets | 免费游戏素材库 | 数万件 CC0 商用级 2D/3D/UI/音频素材，免登录下载，快速搭建统一风格原型 | 任意游戏项目 | ★★★★★ |
| **SpriteCook** | *本地存档仅原推提及*（[原推](https://x.com/sonic0828/status/2127785637260705892)） | 2D 美术生成 MCP | 原推文介绍通过 MCP 接入 Claude Code 为 Godot 生成 2D 美术，推文未附项目 URL | — | — |
| **基础引擎与物理底座** | `godotengine/godot` / `mrdoob/three.js` / `phaserjs/phaser` / `dimforge/rapier` | 核心运行时 | Godot（纯文本工程对 AI 最友好）、Three.js（Web 3D 主力）、Phaser（2D 命中率高）、Rapier（Rust 物理） | 全平台 / Web 游戏 | ★★★★★ |

### 1.3 Antigravity 效率增强、知识库与多模态 / 视频工具

| 名称 | 真实 GitHub / 官网链接 | 分类 | 核心解决痛点 | 适用宿主 | 推荐度 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **antigravity-codex-theme** | https://github.com/nkjDSLcvanv/antigravity-codex-theme | Antigravity 增强 | 不改安装包实现 2,000+ 汉化、Codex 昼夜主题、4 态会话/5h-7d 额度与缓存监控、SSH 遥测与数据分析面板 | Antigravity Desktop (`2.30.x–2.38.0+`) | ★★★★★ |
| **Antigravity CLI Issue #1890** | https://github.com/google-antigravity/antigravity-cli/issues/1890 | 额度消耗预警 | 揭露 `agy >= 1.5.17` 自定义 Agent 4 倍扣额机制及迁移回默认 Agent + `AGENTS.md`/`skills` 方案 | Antigravity CLI | ⚠️必读 |
| **uw-mode** | https://github.com/longhaiqwe/uw-mode | 通用协作元规则 | 将 12 条知识工作原则改写为 4 阶段触发动作（做减法、多方案对比、同错两次熔断、逆向证伪） | 通用 Coding Agents | ★★★★★ |
| **kepano-obsidian** | https://github.com/kepano/kepano-obsidian | 知识库 / 第二大脑 | Obsidian CEO 公开的自底向上个人 Vault 模板，适合作为人类与 Agent 长期复用的个人知识底座 | Obsidian + 任意 Agent | ★★★★☆ |
| **FreeToken-Bots (`min-skill`)** | https://github.com/limin112/min-skill/tree/main/skills/FreeToken-Bots | 免费模型雷达与路由 | 纯 Python 标准库每日扫描 OpenRouter/OpenCode Zen 免费模型，严格校验 0 费用防扣费，提供本地路由与任务委托 | OpenCode, Codex, Pi, Muse 等 | ★★★★☆ |
| **Playwright (`@playwright/cli` & MCP)** | https://github.com/microsoft/playwright | 自动试玩与浏览器验收 | 提供超省 Token 的 Coding Agent 专用 `@playwright/cli`（带可视控制台）与 `@playwright/mcp` | 通用 Agent（Node.js） | ★★★★★ |
| **VoiceStudio** | https://github.com/debpalash/VoiceStudio | 本地 AI 配音工作室 | 开源本地 ElevenLabs 替代（646 语言、克隆/设计/配音/转录，支持 MPS/Vulkan/MCP；注意默认权重非商用） | 独立桌面端 + MCP / API | ⚠️★★★★☆ |
| **ACE-Step 1.5** | https://github.com/ACE-Music/ACE-Step-1.5 | 本地 AI 音乐生成 | <4GB 显存本地跑 2B 模型（含 Mac MLX），10s–10min 音乐与 LoRA 训练，提供 Gradio 与 REST API | 本地 GPU / Apple Silicon | ★★★★★ |
| **OmniAiLab AI Director (v2.4.0)** | https://github.com/tomatoparkdao/omniailab-ai-director | 影视级 AI 导演系统 | 20 位导演推理（含反例）+ 5 维机位/33 套布光 + P0→P6 全流程 + 生成/代码渲染双通道 | 通用 Agent + OmniAiLab 画布 | ★★★★☆ |
| **OpenMotion** | https://github.com/nexu-io/openmotion | 全栈代码视频工作台 | 开源替代 Claude Motion/CapCut，提出 `Motion.md` 格式、桌面端 `OpenDesign` 与 OAuth Cloud MCP | Claude Code, Codex, Antigravity 等 22 宿主 | ★★★★☆ |
| **HyperFrames** | https://github.com/heygen-com/hyperframes | HTML 转 MP4 引擎 | Apache-2.0 确定性视频渲染器，含 `frame.md`、450 积木、`/reverse-any-video` 与 AWS Lambda 渲染 | 通用 Coding Agents + Studio App | ★★★★☆ |
| **huashu-motion** | https://github.com/alchaincyf/huashu-motion | 产品片与自动作曲 | Agent 先写 ABC 乐谱本机采样奏乐卡点，并在浏览器中点击画面直接指哪改哪 | Claude Code, Codex, Muse 等 | ★★★★☆ |
| **reanimate** | https://github.com/NiazMorshed2007/reanimate | 网页动效逐帧复刻 | 用 Playwright 录制参考网页（含 Canvas/WebGL GPU Trace）并在 2–5 轮内逐帧像素对齐重建 | Claude Code（Bun + Mac/Linux） | ★★★★☆ |
| **motion-design-skill** | https://github.com/LottieFiles/motion-design-skill | 动效设计原则库 | 迪士尼 12 原则 UI 化、时长/缓动查表、状态反馈配方，可接 Creator MCP 导出 Lottie/MP4 | 40+ Agent 宿主 | ★★★★☆ |
| **make-the-film** | https://github.com/JamesDimachkie/make-the-film | 零框架代码拍片 | 仅 57 行 `SKILL.md` 指导 Agent 用 Python/OpenGL/GLSL 自己写渲染器与同步音频 | 通用 Coding Agents + GPU/FFmpeg | ★★★★☆ |
| **vibe-motion/skills** | https://github.com/vibe-motion/skills | 单点动效配方集 | 3D 透视错觉、Logo 矢量化动效、K 线、聚光灯、鱼眼屏摄等即插即用视频技能 | Claude Code, Codex 等 | ★★★★☆ |
| **ManimGX** | https://github.com/academa-labs/manimgx | GPU 数学/3D 动画 | Rust + wgpu 编写并兼容 Manim CE API，M4 Pro 实测比 ManimCE 快 90.6× | Python / npm | ★★★★☆ |
| **gemini-skills & gemini-api-cli** | https://github.com/google-gemini/gemini-skills / https://github.com/google-gemini/gemini-api-cli | Gemini 官方 SDK/CLI | 官方 Interactions/Live/Omni 视频技能与无状态 Go 二进制（一键调用图像/TTS/Lyria 音乐/托管 Agent） | Antigravity, Claude, Codex 等 | ★★★★★ |
| **Google Flow** | https://flow.google.com/ | 创意视频图像工坊 | Google 创意生成 Web 平台，推文中常与 Gemini Omni API 配合做人物一致性 MV | Web | ★★★☆☆ |
| **fuck_baidunetdisk** | https://github.com/Futureppo/fuck_baidunetdisk | 网盘下载提速 | Go 编写的客户端提速工具（PolyForm Noncommercial 许可；**需本地装 CA 证书与代理劫持，有封号与安全风险**） | Windows / macOS / Linux | ⚠️谨慎 |

---

## 二、Google 官方 & 前端设计审美 Skills 矩阵

 AI 写前端的最大通病并非“不会写 CSS”，而是**缺少审美判断、没有持久化设计约束、热衷发明不存在的卡片装饰与老旧代码**。本批工具分为三大阵营协同作战：

### 2.1 Google 官方设计生态（Antigravity + Gemini 4 Neon 核心底座）

1. **`gemini-frontend-design`**（[google-gemini/demolab](https://github.com/google-gemini/demolab/tree/main/skills/gemini-frontend-design)）
   - **官方实测表现**：README 明确给出针对 Gemini 4 的盲测结果——相比不加载 Skill 受欢迎度提升 **67%**，对上常见第三方前端设计技能时 **75%** 的情况更受评审青睐。
   - **硬核工程约束（可直接内化为团队规范）**：
     - **破除模型惯性色板**：明令禁止一提“匠心/暖色”就套用暖米黄+陶土红，或深灰+霓虹紫发光，引导模型转向色块撞色、深烘培/森林墨黑、建筑冷石银等主题色系。
     - **字体“2+3”铁律**：全站最多 **2 套字体**；除非是代码/终端工具，严禁引入第 3 套等宽字体来显示价格/倒计时（改用 `font-variant-numeric: tabular-nums`）。正文层级严格锁定 **最多 3 个字号**（仅当用户明确要求密集后台表格时放宽至 4 级；首屏 `<h1>` 与导航栏商标词标不计入），且首屏严禁出现 `< 13px` (`0.8125rem`) 的极小文本。
     - **首屏形态匹配**：新闻、博客、仪表盘、文档、工具和极简简历**严禁前置 100vh 营销 Hero Banner**，必须直出内容；而品牌/产品页则**严禁使用“左文右图 50/50 + 底部 3~4 列 KPI 数据条”的 AI 模板**，推荐使用居中巨型标题+宽交互台、全出血画布、前景遮罩层叠（`z-index` 穿插）或角对角海报排版。
     - **清零“AI 味装饰物”**：禁止在 `<h1>`/`<h2>` 上方悬挂 `.eyebrow`/`.kicker` 小字、禁止非交互式的圆角胶囊徽章/分类 Tag、禁止无真实序列含义的 `01/02` 或 `[ 01 / 04 ]` 编号前缀、禁止在生成文案中夹杂破折号（em-dash）与空洞形容词（*seamless, elevate, reimagined*）。
     - **动效与交付检查**：严禁 `transition: all`，必须显式命名属性与缓动曲线（140–240ms，`cubic-bezier(0.22, 1, 0.36, 1)`），并在开发服务器上实拍桌面首屏、滚动下屏及 `390x844` 移动端视口自检。

2. **`DESIGN.md` 规范 & `Atmospheric Glass`**（[google-labs-code/design.md](https://github.com/google-labs-code/design.md)）
   - **定位**：给 Coding Agent 使用的**持久化设计系统契约文件**（当前版本 `alpha`）。将“机器可读的 YAML Design Tokens”（支持文件顶部 Front Matter 或各章节内嵌 `yaml` 代码块，支持 `{colors.primary}` 引用语法与 `oklch()` 色彩）与“人类/Agent 可读的设计意图散文”合二为一。
   - **10 段标准章节序**：`Overview` → `Colors` → `Typography` → `Layout` → `Elevation & Depth` → `Shapes` → `Motion & Micro-interaction` → `Voice & Content Strategy` → `Components` → `Do's and Don'ts`。
   - **自动化校验 CLI**：
     ```bash
     # 校验 Token 引用完整性与 WCAG 对比度（输出结构化 JSON 给 Agent 修复）
     npx @google/design.md lint DESIGN.md
     # 对比两版设计系统，检测 Token 增删改及潜在回归
     npx @google/design.md diff DESIGN.md DESIGN-v2.md
     ```
   - **开箱即用示例**：仓库内置 `examples/atmospheric-glass/DESIGN.md`（深邃夜空蓝 `#0b1326` 基底 + 多层级 `surface-container` + `rgba(255,255,255,0.1/0.2)` 玻璃态卡片规范），可直接拷贝到新项目根目录。

3. **`stitch-skills`**（[google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills)）
   - **定位**：将 Google Stitch（[stitch.withgoogle.com](https://stitch.withgoogle.com)）的画图、审校与代码转换能力拆分为 **16 个标准 Skill**，打包成 3 个可独立开关的插件包：`stitch-design`、`stitch-build`、`stitch-utilities`。
   - **核心技能亮点**：
     - `stitch::extract-design-md`：支持**源码模式**（不依赖项目能否编译，直接扫 `package.json`、`tailwind.config`、CSS-in-JS 提取）和**线上 URL 模式**（通过本地无头 Puppeteer 渲染任意参考网站并反抽出 `DESIGN.md`）。
     - `enhance-prompt`：在调用生成前，按「平台/页面类型/结构/视觉风格/色彩/组件名」6 项体检提示词，将“上面弄个菜单”翻译为标准 UI 术语并自动注入项目根目录的 `DESIGN.md`。
   - **⚠️ 前置必坑**：该套件依赖 **Stitch MCP**（`https://stitch.googleapis.com/mcp`），必须在 `~/.gemini/config/mcp_config.json` 中填入 `X-Goog-Api-Key`；部分高阶技能存在链式依赖（如 `stitch::code-to-design` 会串联 `extract-static-html` + `extract-design-md` + `upload-to-stitch`），按需单装时切勿漏掉依赖项。

4. **`modern-web-guidance` & `a11y-debugging`**
   - **Modern Web Guidance**（[GoogleChrome/modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance)）：由 Chrome、Edge、Firefox 与 MDN 团队联合维护，将 **277 项现代 Web 能力**（144 项 CSS 布局/视图过渡/滚动驱动动画、`oklch`、`subgrid`、`@starting-style` 等 + 38 项 HTML/Popover + 95 项 JS API）压缩为高 Token 效率的按需检索 CLI：
     ```bash
     npx modern-web-guidance@latest install
     npx modern-web-guidance@latest search "animate a dialog modal backdrop"
     npx modern-web-guidance@latest legacy-scan .   # 扫描代码库中的陈旧写法
     ```
   - **`a11y-debugging`**（[ChromeDevTools/chrome-devtools-mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp/tree/main/skills/a11y-debugging)）：利用 `take_snapshot` 读取真实**无障碍树（Accessibility Tree）**而非单纯看 DOM（精准区分 `opacity: 0` 与 `display: none` 对读屏器的差异），运行 `lighthouse_audit` 后指导 Agent 用单行 Node 脚本过滤 `report.json` 中的失败项（避免整份报告塞爆上下文），并执行 Tab 键盘焦点陷阱与 `48×48px` 触控热区实测。

---

### 2.2 开源去 AI 味（Anti-Slop）顶流三剑客 + 复用底座

| 维度 | Hallmark (v2) | UI/UX Pro Max (v2.0) | Taste Skill (v2.5.1) | use-ui-libraries |
| :--- | :--- | :--- | :--- | :--- |
| **仓库地址** | `Nutlope/hallmark` | `nextlevelbuilder/ui-ux-pro-max-skill` | `Leonxlnx/taste-skill` | `cruzedevelopment/use-ui-libraries` |
| **核心理念** | **材质驱动 + 严苛门禁**：拒绝空框与假内容，基于真实任务与材质文件生页 | **规则推理引擎**：根据行业类型自动匹配经过校验的设计系统方案 | **行业分流 + 脚本洗牌 + 浏览器死磕**：按业务类型严格控制动效与 WebGL 配额 | **禁止造轮子**：有成熟组件库绝不手写按钮/弹窗/聊天框 |
| **资产/规则库规模** | 50 套材质主题（每套 ≤8KB）+ 755 张 CC 开源真实摄影 | 194 条行业规则/色板、80 风格（51 活跃）、74 字体组合、22 技术栈 | 11 套 Hero 构图、独立 `palettes.json`/`type.json`、本地 SVG 与常识库 | 覆盖 shadcn/ui、MUI、Chakra、Magic UI、21st.dev、AI SDK Elements 等 |
| **浏览器验收机制** | `sloplint.mjs --render` 测 8 个宽度 + 新鲜上下文子代理终审 | 交付前 8 项检查清单（含对比度、reduced-motion、多断点） | `consistency.mjs` 测 5 宽度 + `gate.mjs` 最多 3 轮硬门禁拦截 | 无独立渲染脚本，负责把关底层代码原语 |
| **特色命令/能力** | `/hallmark redesign`（保留链接事件防丢失）、`/hallmark audit`、`custom` 模式 | 内置 BM25 搜索引擎 + 支持 Three.js / Flutter / SwiftUI 栈建议 | `node scripts/start.mjs deal --page software`（限非科技类禁 WebGL） | 强制检测 `package.json`，遵循现有库不混装第二套 |
| **注意与限制** | 需 Node 18+ 及 `puppeteer-core`+Chrome；不用 Unsplash/Pexels 防版权纠纷 | 开源 Basic 版不含品牌 Logo/PPT/AI 生图（属付费 Premium `uupm.cc`） | 需 Node 22+ 与 Chrome/Chromium；旧技能已迁移至 `taste-skill-classics` | 必须与视觉审美类 Skill 并用，否则样式易显素净 |

> **工程最佳实践组合**：用 **`gemini-frontend-design`** 或 **`Taste Skill`**（或 `DESIGN.md`）管视觉方向与防呆排版，同时挂载 **`use-ui-libraries`** 让 Agent 乖乖调用 `npx shadcn@latest add` / `npx ai-elements@latest add` / `21st.dev` 组件原语再覆写主题变量，最后用 **`Hallmark sloplint`** 或 **`chrome-devtools-mcp`** 过浏览器截图与无障碍门禁。

---

### 2.3 跨端规范、商业参考 MCP 与垂类设计效率工具

1. **付费真实参考 MCP vs 开源参考**：
   - **ThinkUI**（[thinkui.xyz](https://thinkui.xyz/)）：托管型 MCP 服务（`https://thinkui.xyz/mcp` + `Bearer <KEY>`），官方实测统计包含 **1,565 张真机截图、277 个产品、3,802 个现成 HTML/CSS 组件、1,698 个无 JS 依赖动态 SVG 图标、1,114 条设计参考**。支持 Claude Code/Cursor/VS Code/Windsurf/Zed，且不上传用户本地代码。**避坑**：费用为 $7.99/月 或 $152 买断（提供 3 天免费试用或 12 次免费调用）；其中组件与图标为 MIT 可商用，但 **1,565 张截图中仅 428 张为宽松授权可商用，其余均标记为 `do not ship`（仅供学习参考）**。
   - **Uizze**（[uizze.com](https://uizze.com/)）：同样定位为向 Coding Agent 提供真实 App 参考、字体与图标以消除 AI 味，支持 Claude Code、ChatGPT、Cursor、Gemini 等；但在本地抓取的网页原文中仅有展示对比案例，未公开详细 CLI/MCP 安装配置参数。

2. **移动端平台规范：Apple Design Skill vs Android Design Skill**：
   - **Apple Design Skill**（[dickwu/apple-design-skill](https://github.com/dickwu/apple-design-skill)）：内置从苹果官网拉取的 **123 份最新 HIG Markdown 文档**（追踪至 2026 年 10 月更新，含 `liquid-glass.md` 与 1980–2014 历史设计遗产溯源），并将苹果术语翻译成 **Flutter、React Native、Tauri 与 Electron** 等价组件与代码审计规则（`code-audit.md` 专查手绘 Apple Pay 按钮或破坏 iPhone Duo 适配的代码）。审查强制按 **无障碍 → 平台惯例 → 视觉层级与工艺 → 组件 → 愉悦感** 5 个透镜顺序执行，且要求“先读文件再引用章节，禁止凭记忆评审”。
   - **Android Design Skill**：本地书签中仅在 `@CY160909` 的推文（[x.com/CY160909/status/2121984994235076645](https://x.com/CY160909/status/2121984994235076645)）正文提及，由于推文截断且 `sources_index.json` 中未收录对应仓库地址，此处不做无据猜测。

3. **动效、幻灯片与架构图专项 Skills**：
   - **Emil Kowalski's Skills**（[emilkowalski/skills](https://github.com/emilkowalski/skills)）：前 Vercel/Linear 设计工程师出品的 20 项精密技能。除了核心 `emil-design-eng`、`animate`、`choreograph`（多元素编排）、`remove-animations`（精准砍掉键盘快捷键和重复列表上的多余动画）和 `mobile-native`（修复手机端粘滞 hover、`100vh` 裁剪、输入框自动放大与安全区），最实用的是 **`learn-taste`**——在会话结束时自动收集你手动修改过的所有样式与设计纠偏，**提炼成带原因的规则直接写入 `DESIGN.md`**。
   - **Jakub's Skills**（[jakubkrehel/skills](https://github.com/jakubkrehel/skills)）：16 个针对细节的技能，包含光学校正（`better-ui`）、分支/PR 回归审查（`interface-review`）、极端数据压测组件（`break`）、多状态沙盒开关（`state-machine`）及逆向剖析线上网页效果（`explain-interface`）。
   - **Scroll World**（[oso95/scroll-world](https://github.com/oso95/scroll-world)）：构建类似苹果产品页的“滚动穿行飞跃式 3D 世界落地页”。工作流分为**采访定分镜 → 生成等距场景图与衔接转场视频 → 注入纯 JS 跨框架滚动引擎 `scrub-engine.js`**。依赖 Monid CLI（默认 Seedance 2.0，6 场景 1080p 视频链约 **$27**）或 Higgsfield CLI（`kling3_0`/GPT Image 2），且原生支持单独生成 **9:16 竖屏移动版视频链**而非粗暴裁切横屏。
   - **Frontend Slides**（[zarazhangrui/frontend-slides](https://github.com/zarazhangrui/frontend-slides)）：零依赖单 HTML 演示文稿，**强锁定 1920×1080 舞台等比缩放**，严禁用 `display: none` 切换幻灯片（改用 `visibility + opacity + pointer-events` 避免与内部 `.slide-content { display: flex }` 冲突），支持 PPTX 转换与高低密度排版模式。
   - **Diagram Design**（[cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design)）& **Archify**（[tt-a1i/archify](https://github.com/tt-a1i/archify)）：前者专攻 **54 种无阴影出版级 HTML+SVG 图表**（终结 Mermaid 廉价感），支持从你的官网一键提取配色字体；后者专攻 **10 种交互式架构图与 Explainer 一页式图文解答页**（支持源代码 commit 锚点引用与 1080p 演练视频导出）。
   - **AI Website Cloner**（[JCodesMore/ai-website-cloner-template](https://github.com/JCodesMore/ai-website-cloner-template)）：独立 Next.js 工程模板，通过 `/clone-website <URL>` 一键复刻目标站点（作者注明配合 Claude Code + Opus 5.5 效果最佳）。
   - **Kaiju 的 15 个高星开源 UI/动效底座**（来自 `@kaijucode` 推荐）：`google-gemini/gemini-cli`、`google-gemini/cookbook`、`motiondivision/motion`、`magicuidesign/magicui`、`ibelick/motion-primitives`、`DavidHDev/react-bits`、`animate-ui/animate-ui`、`shadcn-ui/ui`、`radix-ui/primitives`、`origin-space/originui`、`emilkowalski/vaul`（抽屉组件）、`emilkowalski/sonner`（Toast 组件）、`dip/cmdk`（命令面板）、`formkit/auto-animate`（零配置列表过渡）、`greensock/GSAP`（含全部插件 100% 免费）。

---

## 三、AI 游戏开发与 3D 引擎 MCP / Skills 全家桶

当前 AI 做游戏的瓶颈已从“写不出逻辑”演变为**流程失控、引擎 API 版本幻觉、3D 建模坐标炸裂、资产风格割裂以及缺乏真机/无头试玩验证**。本批工具正好补齐这 4 块短板：

### 3.1 游戏开发编排框架与工作台对比

| 工具名 | 定位与体量 | 核心引擎支持 | 资产与美术方案 | 自动试玩与发布闭环 |
| :--- | :--- | :--- | :--- | :--- |
| **awesome-gamedev-agent-skills** (`gamedev-skills`) | 79 个原子 Skill + 1 个智能 `router`（Apache-2.0） | **12 大引擎**：Godot 4.7.2, Unity 6.3, UE 5.8, Ebitengine, Phaser 4.2, PixiJS 8.23, three.js r187, Bevy, pygame-ce, LÖVE, Defold, Roblox | `create-game-assets` 锁视觉目标，批量规范化导入对应引擎 | 含各引擎 headless 测试、性能与 itch/Steam 发布 Skill；366 盲测路由率 **98.7%** |
| **threejs-game-skills** (`majidmanzarpour`) | 10 套垂直 Skill + 1 个总控 `threejs-game-director` | **Three.js 网页 3D 游戏专精**（内置 Vite + TS 脚手架与 VFX 起步包） | 支持纯程序化生成，或凭环境变量按需调用 Tripo (3D)、Gemini (2D/贴图)、ElevenLabs (音效/音乐) | 内置确定性种子 RNG、测试钩子、Playwright 冒烟/视觉回归/Bot 自动试玩脚本与 10 项视觉评分卡 |
| **DSH Game Studio** (`ZSeven-W`) | 16 个 MCP 工具 + 多宿主内置模拟器插件（MIT） | **2D `collector` 与 3D `voxel` (Three.js)** 轻量化小游戏 | 开局先用代码绘制角色与体素，`game_studio_generate_asset` 调用 OpenAI 或 Codex CLI 生成候选图并一键替换 | `game_studio_playtest` 驱动 headless Chrome；**一键导出离线单 HTML / `<4MB` 微信小游戏并 CLI 上传体验版** / GitHub Pages 发布 |
| **Claude Code Game Studios** (`Donchitos`) | 49 个工作室岗位 Agent + 75 个 Skill + 18 个 Bash Hook（MIT） | Web（Three.js/Phaser/PixiJS）、Godot 4、Unity、UE5 | `/prototype` 首版纯代码手绘禁 Emoji，可挂 `references/` 音画参考图 | `project.yaml` 设 `minimal`/`standard`/`full` 严谨度；Headless 浏览器自动跑按键测试并比对 `game-brief.md` 逐项验收 |
| **Godogen** (`htdt`) | 极简 2 个 Skill（`engine-guide` + `asset-gen`）（MIT） | Godot (GDScript/C#)、Bevy、Babylon.js、Three.js、HTML | 集成 `godogen_assets`（NVIDIA GPU 本地免费生成带骨骼人形 3D/音效/配音）+ GPT-Image-2.6 / Tripo 等 API | 提供引擎暗坑指南与无头截屏/录屏配方；作者在迭代中主动砍掉了繁重的规划子代理，把自由度还给新版强模型 |
| **OhMyGame** (`WhiteTowerAI`) | 独立开源桌面工作室 App（Mac ARM64 / Win x64，Apache-2.0） | 主打 Phaser / Three.js / R3F Web 游戏（含联机房间/存档/排行榜）；插件扩展 Godot/Unity/UE/Blender/微信/抖音 | **单画布统筹**策划案、生图、视频、3D 模型、动画、配音与 BGM | 右侧内置沙盒实时预览与 AI 自动试玩修 Bug，支持**一键发布网页联机版**；BYOK（40+ 提供商）或 MCP 双向挂载 Claude/Codex |

#### 深入拆解：H5 与微信小游戏实战利器
- **DSH Game Studio 微信小游戏链路实测亮点**（来自 `@FiniYang` 实操文章与仓库 README）：
  1. 解决微信小游戏原生沙箱 `WASubContext` 全局对象遮蔽、单 WebGL 上下文上限与 `4.00 MB` 主包红线；`game_studio_export_wechat` 自动注入 `GameGlobal` 反遮蔽、`weapp-adapter.js`、SVG 转 PNG 栅格化，并生成 `WECHAT_SUBMISSION_DRAFT.md` 提审草稿。
  2. 攻克 iOS 静音拨片无声痛点（启用 `obeyMuteSwitch: false` + WebAudio PCM），并提供 `game_studio_playtest(platform: "wechat" | "taptap")` 模拟右上角微信胶囊或 TapTap 灵动岛遮挡（`y=88..115pt`），配合 Antigravity 原生 MCP App 侧边栏（`ui://dsh-game-studio/simulator.html`）实时预览 FPS 与安全区。
- **threejs-game-skills 的凭证安全探针**：内置 `scripts/probe_asset_credentials.sh`，能在不打印任何明文 Key 的前提下探测 `TRIPO_API_KEY`、`GEMINI_API_KEY`、`ELEVENLABS_API_KEY` 是否就绪；若未配置付费 Key，总控导演会无缝降级为程序化几何体与本地/WebAudio 资源，绝不中断构建。

---

### 3.2 3D 建模、Blender MCP 生态与无头替代方案

AI 操作 Blender 最大的痛点是 **953MB 客户端重度依赖** 与 **`bpy` 坐标/欧拉角频繁翻车**。本批书签给出了非常完整的应对矩阵：

1. **Blender MCP 双雄对比**：
   - **`ahujasid/mcp-for-blender`**（原 `blender-mcp`，PyPI 已更名为 `mcp-for-blender`，GPLv3）：社区最普及的开源桥接。支持一行脚本安装或 `uvx mcp-for-blender setup`，自动识别 **Antigravity、Claude Desktop/Code、Codex、Cursor、VS Code、Windsurf、OpenCode** 等宿主并备份原有配置。**注意**：同时只能运行 **1 个** MCP Server 实例（勿同时开 Cursor 和 Claude Desktop 抢占端口）。
   - **`seehiong/blender-mcp-bridge`**：提供 **98 个 MCP 工具**，采用 **HTTP Streamable** 协议（`uvx blender-mcp-bridge serve` 监听 `http://127.0.0.1:8008/mcp/`，转发给 Blender 插件端口 `8888`）。独门绝技是面向 **3D 打印与多色造物**：内置离线毫秒级查询的 `print-kb` 工程规范库（悬垂/壁厚/公差，`check_design`）、2 步视口轮廓锁定生图对齐、K-Means 色板量化涂色（`auto_color_from_reference`）与 `1:1 mm` 实体尺寸 `.3mf` 导出。

2. **必装防炸模补丁：`ProfRino/Blender-MCP-Assembly-Skill`**
   - 任何让 Agent 调用 `mcp__blender__execute_blender_code` 建模的场景，强烈建议加载此 Skill，它直击 AI 写 Blender Python 代码最常犯的 3 个致命 Bug：
     1. **方块半尺寸误判**：`primitive_cube_add(size=1)` 的顶点在 `±0.5`，AI 常误把 `scale=0.4` 当作半径导致整体缩水一半；本 Skill 强制统一使用 **`size=2`**（顶点落在 `±1`，`scale` 直接等于半长）。
     2. **圆柱体欧拉角错位**：严禁先建垂直圆柱体再用 XYZ 欧拉角旋转去连两点；强制改用内置 `make_beam()` 函数通过 **`bmesh` 直接根据起止点坐标生成定向网格**。
     3. **循环内丢失 `active_object` 与隐形缝隙**：规定每次设置 `obj.scale` 后必须**紧跟** `bpy.ops.object.transform_apply(scale=True)`；先写连接图（Connection Map），再用 `verify_bounds` / `verify_overlap` 实测所有接触面至少保持 **5mm 重叠**，且遇到 `subsurf` 修饰器时强制向外多延伸 **10%–15%** 补偿内缩。

3. **Blender 专项 Skills 包**：
   - **`EL4CTEO/blender-skills`**（MIT）：**28 个**针对 **Blender 5.2 LTS / 5.3+** 验证的管线技能（硬表面、雕刻、重拓扑/UV、PBR 烘焙、Geometry Nodes、Rigify 绑定、ARKit 52 表情、动画重定向、游戏 LOD 优化与 Roblox/Unity/UE/Godot 导出），不依赖 MCP 也能跑无头 Blender。
   - **`arjun988/blender-skills`**（MIT）：**94 个**专精 Skill，由 `blender-director` 调度并强绑定 `ahujasid/mcp-for-blender`，最大特色是自带几十套细分美术风格包（如 PSX 恐怖、HD-2D、体素、体毛、漫画描边等）与参考图相机匹配闭环。

4. **颠覆性的轻量级无头 3D 替代：`wrong-nebula/forma`**
   - 如果你的目标只是机械零件、建筑结构、道具白模或 CAD 级水密（Watertight）资产，**完全不必启动 1GB 的 Blender**。
   - **Forma** 是纯 Rust 编写的无头 3D B-rep 建模引擎（原生二进制约 **1.7 MB** / npm WASM 版约 **0.8 MB**，`npx -y -p forma-3d forma-3d-mcp` 零安装启动）。
   - **极客优势**：
     - 4 个 MCP 工具（`eval`, `inspect`, `tx`, `export`）总计仅占 **900 个 Token**，单次求值耗时 **5–17 毫秒**，无需 GPU。
     - 采用紧凑的管道语法 `Forma-Pipe`（内置渐开线齿轮 `gear()`、水密螺旋螺纹 `thread()`、扫掠、壳体 `shell()`、倒角等原语），默认开启 `strict: true` 事务检查，一旦布尔运算产生非流形（`NM>0`）或破面（`WT!=ok`）自动回滚。
     - 单回合即可同时渲染 4 视图预览 `.png`、工程蓝图 `.svg` 并导出 `.glb` / `.step` / `.3mf` / `.stl` / `.obj` / `.blend`。

5. **图生 3D / 程序化 3D / 像素特效 / 免费商用素材**：
   - **`microsoft/TRELLIS.2`**：微软 MIT 开源 40 亿参数 **O-Voxel** 图生 3D 模型，一次性生成复杂拓扑（含开放表面/非流形/内部空腔）与完整 PBR 贴图（Base Color、Roughness、Metallic、Opacity）。H100 实测 `512³` 仅需 **~3 秒**、`1536³` 约 **~60 秒**。**硬件与导出红线**：官方仅测试 **Linux + NVIDIA GPU（≥24GB 显存，A100/H100）+ CUDA 12.4**；导出 `.glb` 默认处于 `OPAQUE` 模式，需在 3D 软件中手动连线 Alpha 通道才能启用透明。
   - **`img2threejs/img2threejs`**（Apache-2.0）：不依赖摄影测量或外部贴图包，**纯代码用 Three.js 重建参考图中的角色与物体**。内置强状态机 `.img2threejs/state.json`（由 `python3 forge/next.py` 强制推进，断绝模型跳过自检），支持去光照反照率投影烘焙（`delight_albedo.py` + `bake_projected_texture.py`）与可选 SAM2/MediaPipe/DepthAnythingV2 辅助。
   - **`wheresryan22/anatomy`**（MIT）：打造 Linear 官网级交互式等距 3D 技术原理图解（如发条锁、火箭发动机、光学水波槽），核心思路是“**用真实可交互机械装置解释抽象概念**”。支持纯 SVG 四色调着色 + 同相机透视对齐的 WebGL 着色器，并自带 `kit/audit.mjs`（光线投射检查深度穿插）与 `lines.mjs`（检查零悬空线段）。
   - **`patch-gg/pixelfx`**：**244 种零依赖纯 JS 像素风特效**（火焰、爆炸、刀光、冰霜、闪电、魔法、UI 拾取等 21 类），其中 61 种带角色动画与 12 套完整连招 `createAct`（含前摇、命中顿帧 `freeze` 与震屏 `shake`）。既可直接嵌入 Canvas/Phaser/PixiJS/Three.js 游戏，也可用 `node tools/render.mjs <id> --sheet` 导出通用透明 PNG 序列帧 + Aseprite JSON，并自带 Claude Code 精修 Skill。
   - **`Kenney.nl`（[kenney.nl/assets](https://kenney.nl/assets)）**：数万个 **CC0 协议全免费可商用**、免登录下载的 2D/3D/UI/音频游戏素材包，风格高度统一，非常适合在验证玩法原型期代替耗时生成。

---

### 3.3 三大主流游戏引擎 MCP 与二创工具

1. **Unity — `CoplayDev/unity-mcp` (v10.0.0)**（[github.com/CoplayDev/unity-mcp](https://github.com/CoplayDev/unity-mcp)）
   - **规格**：MIT 开源，支持 Unity **2021.3 LTS → 6.x**，依赖 Python 3.10+ (`uv`)，暴露 **48 个聚焦 MCP 工具**（含 Roslyn C# 脚本静态校验、多 Unity 实例路由、动画/VFX/UI/测试分组）。通过 Unity Package Manager 添加 Git URL `https://github.com/CoplayDev/unity-mcp.git?path=/MCPForUnity#main`，在编辑器菜单 `Window → MCP for Unity → Configure All Detected Clients` 一键对接各宿主。

2. **Godot — `hi-godot/godot-ai` (v4.x)**（[github.com/hi-godot/godot-ai](https://github.com/hi-godot/godot-ai)）
   - **规格**：需要 **Godot 4.7+** 与 `uv`，提供 **46 个工具与 120+ 项操作**，支持在 Godot 插件面板中一键配置包括 **Antigravity、Claude Code、Codex、Cursor、Gemini CLI** 在内的 26 种客户端。
   - **安全与能力边界**：采用签名更新与双向轮换鉴权（`godot-ai attach` stdio → 端口 8000 HTTP → 端口 9500 回环 WebSocket），禁止修改 `project.godot`/`override.cfg`/`.godot/`；**GDScript** 支持完整语法解析校验与热重载，但 **C# 目前仅支持纯文本读写与符号大纲搜索**（不自动编译 .NET 也不拦截 C# 编译错误）。

3. **Unreal Engine — `EpicGames/unreal-engine-skills-for-claude-code-plugin`**（[github.com/EpicGames/unreal-engine-skills-for-claude-code-plugin](https://github.com/EpicGames/unreal-engine-skills-for-claude-code-plugin)）
   - **规格**：Epic 官方为 Claude Code 开源的 MCP 插件，内置 `SessionStart` Hook（自动注入 UE C++/`UObject`/Slate 规范）与 **30+ 官方 Toolset**（覆盖蓝图连线、材质节点、Niagara、Control Rig、Sequencer、State Trees、UMG、GAS 与 C++ 自动化测试）。默认开启 **Tool Search**（仅暴露 `list_toolsets` / `describe_toolset` / `call_tool` 3 个元工具以保住 Prompt Cache），并支持可选 `unreal_mcp_proxy` 断线重连。
   - **⚠️ 高危安全警告**：官方 README 明确提示 `ProgrammaticToolset.execute_tool_script` 会在 UE 进程内执行任意 Python 代码并直接改写硬盘资产与 VCS 文件，**切勿在加载本插件时使用 `--dangerously-skip-permissions`**，且会话前务必提交或暂存 Git/Perforce 工作区。

4. **PC 游戏 Mod 与其他补充**：
   - **`rehan-remade/universal-modder`**（MIT）：指向本地已装 PC 游戏即可自动识别引擎（覆盖 Unity/UE/.NET-XNA/Godot/Source/GTA/Minecraft/Elden Ring 等数十款），读取源码/反编译并开发测试 Mod。极具创意的是内置了 **`knowledge/` AI 共享逆向知识库**（`um kb search` / `um kb pr`），让 Agent 把踩过的引擎坑写成经验贴传给下一个 Agent；资产生成支持 fal MCP、本地 ComfyUI、Sprixen 与 Voidless。
   - **`SpriteCook`**（`@sonic0828` [原推](https://x.com/sonic0828/status/2127785637260705892)）：推文提及作者结合 Claude + Godot + SpriteCook + ElevenLabs 6 小时产出 2D 游戏小镇，SpriteCook 负责通过 MCP 自主生成 2D 角色/道具/场景/UI，但本地存档推文未包含该项目链接。
   - **两份只含推文概览的大合集条目**：`@Tynric_carter` 的「39 个办公室 Skill 测评」（[原推](https://x.com/Tynric_carter/status/2122546747457335787)）与 `@yiyirats` 的「74 个游戏开发 Skill 介绍」（[原推](https://x.com/yiyirats/status/2126326428882829463)）在本地 JSON 中仅保留了推文正文，无外部仓库抓取源（按技能描述，`@yiyirats` 所指与 `awesome-gamedev-agent-skills` 高度相似）。

---

## 四、Antigravity 效率增强、知识库与多模态工具

### 4.1 Antigravity 桌面增强与 4 倍额度消费预警

1. **`antigravity-codex-theme`（Antigravity 全功能增强伴侣）**
   - **仓库**：https://github.com/nkjDSLcvanv/antigravity-codex-theme
   - **核心能力**：**不修改官方安装包**（通过独立运行时 `~/.gemini/antigravity/codex-theme` 与守护进程注入），适配 Antigravity `2.30.x – 2.38.0+`（需 Node.js `>= 22.13.0` 以使用内置 `node:sqlite`）。
   - **7 大可选模块（支持 `--only` 按需安装与热更新 `user/config.json`）**：
     - `theme`：Codex 纯白日间与炭黑夜间主题（支持 Swarm iframe 同步）；
     - `i18n`：2,000+ 条中文 UI 与 Electron 原生右键菜单汉化（保留英文模型名与项目/分支名）；
     - `metrics`：4 态会话状态指示器（`会话状态`）、L1/L2 可展开用量面板、5h/7d 模型额度实时监控、分屏多会话统计及可选只读 SSH 远程遥测；
     - `fixes`：修复设置弹窗路由死锁与恢复 `Cmd/Ctrl + -/=/0` 缩放快捷键；
     - `suggest`（默认关闭）：Claude Code 风格幽灵文字提示（`Tab`/`→` 补全）；
     - `activity`（默认关闭）：`⌥⌘U` 侧栏活动视图（5 态关注分组 + 只读 SQLite 预览）；
     - `analytics`（默认关闭）：设置内嵌多图表本地分析页（7×24 / 26 周热力图、速率曲线与逐请求日志）。
   - **安装与诊断实操命令**：
     ```bash
     # 稀疏克隆（跳过大体积预览图与测试）
     git clone --depth=1 --filter=blob:none --sparse https://github.com/nkjDSLcvanv/antigravity-codex-theme.git
     cd antigravity-codex-theme
     git sparse-checkout set core user

     # 仅装汉化与用量监控（或全量 node install.mjs install）
     node install.mjs install --only i18n,metrics,fixes

     # 诊断环境与实时注入状态
     node --disable-warning=ExperimentalWarning install.mjs doctor
     ```
   - **⚠️ 致命防自杀提醒**：Antigravity `2.33.0+` 默认关闭 `DevToolsActivePort`，需由本插件的 M2 冷启动中继附加 `--remote-debugging-port=0`。若 `doctor` 提示 `missing_opt_in_flag`，**严禁在 Antigravity 内部对话轮次中让 Agent 执行 `relaunch --force`**（会直接终止当前宿主窗口）；正确做法是回复结束后手动退出重开 Antigravity，或在外部独立终端（iTerm2/Warp）执行 `node ~/.gemini/antigravity/codex-theme/install.mjs relaunch`。

2. **🚨 高危避坑：Antigravity CLI Issue #1890（自定义 Agent 4 倍扣额）**
   - **出处**：https://github.com/google-antigravity/antigravity-cli/issues/1890 与 `@feishutoday` [原推](https://x.com/feishutoday/status/2126826114639348120)
   - **问题真相**：在 `agy` 版本 **`>= 1.5.17`** 中，只要会话由**自定义 Agent**发起（包括命令行 `--agent`、会话内 `/agents` 切换、`.agents/agents/*`、插件自定义 Agent 及其派生的子智能体），每次 Token 消耗均按 **4 倍额度**扣除（对比 `1.5.16`），且官方关闭 Issue 并定性为“有意为之”；仅使用**默认/内置 Agent** 且将规则写在 `AGENTS.md`、`GEMINI.md` 或 `skills` 中不触发 4 倍扣费（纯使用 Antigravity 桌面 App 默认 Agent 基本不受影响）。
   - **一键自查与迁移建议**：
     ```bash
     agy --version                          # 确认是否 >= 1.5.17
     agy -p /usage --output-format json     # 前后对比 Token 消耗差异
     ```
     **规避策略**：彻底停用 `agy --agent` 与 `.agents/agents/*`，将角色设定与约束迁移至项目根目录 `AGENTS.md`、`GEMINI.md` 或标准 `SKILL.md` 中，日常直接运行 `agy` 或 `agy acp`（不带 `--agent`）。

---

### 4.2 思维方法论、知识库与零成本模型路由

1. **`uw-mode`（Universal Wisdom Mode）**（[longhaiqwe/uw-mode](https://github.com/longhaiqwe/uw-mode)）
   - **核心价值**：将知识工作中的 12 条底层常识（源于 Flomo 联创 Light 专栏）重写为**“遇到什么情况 + 必须做什么 + 禁止做什么”**的 Agent 4 阶段硬规程，不适用于简单查询与单步明确微调，专治复杂任务返工：
     - **阶段一（开工前）**：需求模糊或高危不可逆时先停下来最多问 3 个问题；当用户一次性列 **≥3 个功能点**时，强制挑出 1–2 个最小主干，把其余非核心功能列进「建议移出首版」清单。
     - **阶段二（方案期）**：开放性问题必给 **2–3 个思路明显不同的候选解**；修改局部前先扫上下游影响；**连续两次基于同一思路/前提修复失败时强制熔断**，禁止继续打补丁，先排查根因。
     - **阶段三（交付前）**：禁止迎合，必须切换反方视角做一次**逆向证伪**（列 2–3 个最易出错的边界条件并实测），最后用大白话交接（标明“已验证”与“未验证”）。
     - **阶段四（收尾时）**：一次跑通不强行复盘；发生过返工则提炼 1–2 条可执行检查项写入 `AGENTS.md` / `GEMINI.md`。

2. **`kepano-obsidian`（Obsidian CEO 第二大脑底座）**（[kepano/kepano-obsidian](https://github.com/kepano/kepano-obsidian)）
   - Obsidian CEO Steph Ango 公开的个人 Vault 模板，主打**自底向上（Bottom-up）**的轻量化组织法（配套思路见 `stephango.com/vault`）。适合作为跨项目沉淀技术调研笔记、Prompt 片段与领域知识库的标准目录骨架，直接解压指向本地文件夹即可让 Obsidian 与本地 Coding Agent 共同读写 Markdown 记忆。

3. **`FreeToken-Bots`（`min-skill` 免费模型雷达与零费用路由）**（[limin112/min-skill](https://github.com/limin112/min-skill/tree/main/skills/FreeToken-Bots)）
   - **技术特点**：纯 Python `>=3.9` 标准库实现，零第三方依赖，每天自动扫描 **OpenRouter**（`:free` 模型）与 **OpenCode Zen**（`*-free`、`big-pickle`）官方公开接口并生成日报（`ftb scan` / `ftb report`）。
   - **核心安全设计（绝不花钱）**：路由服务端点（`ftb serve` 监听 `http://127.0.0.1:8787/v1`，模型填 `auto`）在每次请求与故障转移前都会二次核验官方目录价格是否严格等于 `0`，强制剥离 `plugins`/网页搜索并注入 `provider.max_price = 0`，超 24h 未更新目录则拒接；OpenRouter 仅用免费池内模型故障转移，OpenCode Zen 遵守官方客户端协议限制，仅通过 **`ftb delegate "<任务>" --dir <仓库>`** 整包委托给 OpenCode 执行（**不冒充客户端也不直接暴露 Zen 给其他模型接口**）。
   - **宿主兼容边界**：Codex CLI (`ftb run codex`)、Pi、OpenCode 原生支持路由；**Gemini CLI 与 Claude Code 路由器暂不直接支持**（协议不同，可改用 `ftb delegate`）。

---

### 4.3 多模态配音/作曲、浏览器验收与编程视频工作流

1. **本地音频与 AI 音乐工作流（游戏配音 + 循环 BGM 无账单方案）**：
   - **`VoiceStudio`**（[debpalash/VoiceStudio](https://github.com/debpalash/VoiceStudio)，AGPL-3.0）：开源本地 ElevenLabs 替代品，支持 **646 种语言**的音色克隆、文本设计音色、视频自动配音与口述转录；默认内置 k2-fsa/OmniVoice（支持 Apple Silicon MPS、Windows/Linux Vulkan GGUF 加速），提供本地 API 与 MCP 接口。**⚠️ 商用授权避坑**：虽然软件本体为 AGPL-3.0，但**默认的 OmniVoice 模型权重为 `CC-BY-NC`（非商用）**，若用于商业游戏交付，务必在 Model Manager 中切换为明确允许商用的模型权重！
   - **`ACE-Step 1.5`**（[ACE-Music/ACE-Step-1.5](https://github.com/ACE-Music/ACE-Step-1.5)）：开源音乐大模型（DiT + LM 混合规划器），**`<4GB` 显存即可本地运行 2B turbo 模型**（支持 macOS Apple Silicon MLX `./start_gradio_ui_macos.sh`、NVIDIA CUDA 与 AMD ROCm），可生成 10 秒～10 分钟高质量 BGM 与无缝循环音轨，支持伴奏提取、局部重绘与 8 首歌 1 小时极速 LoRA 微调（Gradio 端口 `7860`，REST API 端口 `8001`；注意 4B XL 版需 `≥12GB` 显存）。

2. **浏览器自动化与自动试玩验收：`Playwright` 双剑合璧**（[microsoft/playwright](https://github.com/microsoft/playwright)）
   - 除了传统的 `@playwright/test`（E2E 测试），微软专门为 Coding Agent 推出了 **`@playwright/cli`** 与 **`@playwright/mcp`**，官方特别对比了两者差异：
     - **`@playwright/cli`（极度推荐给 Coding Agent）**：`npm i -g @playwright/cli@latest` + `playwright-cli install --skills`。**比 MCP 更省 Token**——避免把庞大的工具 Schema 和完整无障碍树塞进模型上下文，支持 `open` / `type` / `press` / `screenshot` 与 **`playwright-cli show`** 实时多会话监视仪表板。
     - **`@playwright/mcp`**：通过结构化无障碍快照驱动浏览器（无需视觉模型也能操作 DOM），`claude mcp add playwright npx @playwright/mcp@latest`。

3. **编程驱动视频、动效复刻与导演全流程全家桶**：
   - **`OmniAiLab AI Director (v2.4.0)`**（[tomatoparkdao/omniailab-ai-director](https://github.com/tomatoparkdao/omniailab-ai-director)）：把影视导演决策机制编码成可执行 Skill——含 **20 位导演推理预设**（强制要求标注与相邻导演差异的「反例」）、五维机位坐标、33 套布光方案、15 领域电影艺术知识库与 `P0→P6` 全链路。最具工程价值的是其**“宣传片双通道预检”**：明确区分**生成通道**（真人实景/氛围，走 OmniAiLab 画布 MiniMax H3）与**代码渲染通道**（真实产品 UI/数据展示，附带 157 张动效镜头卡），防止用生成模型硬画文字界面导致高昂返工。
   - **`HyperFrames`**（[heygen-com/hyperframes](https://github.com/heygen-com/hyperframes)，Apache-2.0）vs **`OpenMotion`**（[nexu-io/openmotion](https://github.com/nexu-io/openmotion)，Apache-2.0）：
     - 两者均为“写 HTML/CSS/JS → 确定性逐帧渲染为 MP4”的开源 Agent 视频引擎，均提供桌面端与 Coding Agent 集成。
     - **HyperFrames**：提出 **`frame.md`**（将网页 `design.md` 翻译成镜头/视频尺度规范），自带约 **450 个可编辑积木块**（`hyperframes-registry`）、`/reverse-any-video`（1:1 逐帧重建参考视频）、`/remotion-to-hyperframes`（从 Remotion 迁移）与云端/AWS Lambda 渲染，CLI：`npx skills add heygen-com/hyperframes`。
     - **OpenMotion**：提出 **`Motion.md`** 格式（记录分镜顺序、节奏与转场），提供桌面端 `OpenDesign` 与托管 OAuth 2.1 Streamable HTTP Cloud MCP，可直接导入 **HyperFrames 项目 ZIP** 继续编辑时间轴。
   - **`huashu-motion`**（[alchaincyf/huashu-motion](https://github.com/alchaincyf/huashu-motion)，MIT）：国内开发者打造的商业级产品发布片 Skill（`npx skills add alchaincyf/huashu-motion`）。亮点在于**“先写 ABC 纯文本乐谱、本机用三角钢琴/弦乐/鼓组采样演奏并严格卡点”**（零外部付费音频 API），且生成后在浏览器打开实时编辑器——**按 `C` 点击画面直接批注修改位置**，实测配合 DeepSeek V4.1 Flash 做一条 22 秒片仅花费约 1.95 元。
   - **`reanimate`**（[NiazMorshed2007/reanimate](https://github.com/NiazMorshed2007/reanimate)，MIT）：动画逆向神器（需 Bun 1.1+，macOS/Linux）。用 Playwright 录制目标网页（甚至能追踪 Canvas/WebGL 着色器、Uniform 与 Three.js 场景），提炼出逐元素 `Spec` 后用你项目的技术栈（CSS/Framer Motion/GSAP/Three.js）重建，并在 **2–5 轮内逐帧像素级比对拉齐**（官方展示 Stripe/Vercel/Resend 案例像素误差可压到 0%–0.6%）。
   - **`make-the-film`**（[JamesDimachkie/make-the-film](https://github.com/JamesDimachkie/make-the-film)，Apache-2.0）：仅 **57 行 `SKILL.md`**，教你直接让 Agent 用 Python/NumPy/OpenGL/GLSL 从零手写渲染器并同步合成立体声，不依赖 Blender 或 Remotion（配合 `colab-gpu` 可租用 Colab GPU 跑复杂 Shader）。
   - **垂类动效与数学渲染**：`LottieFiles/motion-design-skill`（迪士尼 12 原则 UI 化 + Creator MCP 导出 Lottie/MP4）、`vibe-motion/skills`（透视错觉、Logo 矢量化 `pixel2motion`、Remotion K 线图、聚光灯等即插即用包）、`academa-labs/manimgx`（Rust + wgpu 编写并兼容 Manim CE API，Apple M4 Pro 实测比 ManimCE 快 **90.6×**）。
   - **Gemini 官方媒体基建与实用小工具**：`google-gemini/gemini-skills`（Interactions API、Live API 与 `gemini-omni-1.2-flash` 最长 40 秒连续视频生成扩展技能）、`google-gemini/gemini-api-cli`（Go 静态二进制 `gemini-api`，一行命令调 `generate`/`image`/`tts`/`music`/托管 Agent）、`flow.google.com`（Google 创意视频图像平台）；另有 `Futureppo/fuck_baidunetdisk`（网盘提速工具，采用非商业协议，因需安装本地 CA 证书与代理劫持且有封号风险，**日常工程环境不建议启用**）。

---

## 五、实操接入指南与优先安装 Top 8 推荐

### 5.1 Antigravity 与多宿主通用安装命令速查

> [!IMPORTANT]
> 所有以下安装命令均直接摘自各项目本地存档的 `README.md` / `SKILL.md`。如在 Antigravity 中使用，全局 Skills 落地目录为 `~/.gemini/config/skills`，项目级为 `.agents/skills`，全局 MCP 配置为 `~/.gemini/config/mcp_config.json`。

#### A. 一键安装 Skills（跨 Antigravity / Claude Code / Codex / Cursor）
```bash
# 1. Google 官方前端审美（强力压制 AI 塑料味）
npx skills add google-gemini/demolab --skill gemini-frontend-design -a antigravity -g

# 2. Google 现代 Web 最佳实践（277 项特性与遗留代码扫描）
npx modern-web-guidance@latest install

# 3. 开源 Anti-Slop 与组件复用双底座
npx skills add nutlope/hallmark -g
npx skills add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"
npx skills add cruzedevelopment/use-ui-libraries
npx skills add emilkowalski/skills

# 4. 游戏开发与 Three.js 专属套装
npx skills add majidmanzarpour/threejs-game-skills --skill '*' -a antigravity -g -y
npx skills add gamedev-skills/awesome-gamedev-agent-skills -a antigravity -g

# 5. 协作元规则与产品视频/动效
npx skills add longhaiqwe/uw-mode
npx skills add alchaincyf/huashu-motion
npx skills add heygen-com/hyperframes
```

#### B. Antigravity 原生插件 & MCP 核心配置（`~/.gemini/config/mcp_config.json`）

```bash
# 安装 Google DemoLab / Gemini Skills 原生插件
agy plugin install https://github.com/google-gemini/demolab
agy plugin install https://github.com/google-gemini/gemini-skills

# 安装 Stitch Skills（Antigravity 不支持 npx plugins，用 npx skills 或 clone + agy plugin install）
git clone https://github.com/google-labs-code/stitch-skills.git
agy plugin install ./stitch-skills/plugins/stitch-design
agy plugin install ./stitch-skills/plugins/stitch-build
agy plugin install ./stitch-skills/plugins/stitch-utilities

# 一键安装 Blender MCP（自动配置 Antigravity / Claude / Codex 等）
curl -LsSf https://www.mcp-for-blender.com/install.sh | sh
```

合并到 `~/.gemini/config/mcp_config.json` 的标准 MCP 配置参考（按需保留所需服务）：
```json
{
  "mcpServers": {
    "chrome-devtools": {
      "command": "npx",
      "args": ["-y", "chrome-devtools-mcp@latest", "--no-usage-statistics"]
    },
    "playwright": {
      "command": "npx",
      "args": ["@playwright/mcp@latest"]
    },
    "forma": {
      "command": "npx",
      "args": ["-y", "-p", "forma-3d", "forma-3d-mcp"]
    },
    "stitch": {
      "serverUrl": "https://stitch.googleapis.com/mcp",
      "headers": {
        "X-Goog-Api-Key": "YOUR_STITCH_API_KEY"
      }
    }
  }
}
```
> **提示**：如已安装 `DSH Game Studio`（`git clone https://github.com/ZSeven-W/dsh-game-studio.git && cd dsh-game-studio && npm install && npm run setup:agy`），它会自动为 Antigravity 注入 MCP App 侧栏模拟器和 16 个微信/TapTap H5 工具，无需手写 JSON。

---

### 5.2 优先安装 Top 8 推荐清单（按 ROI 与实战频率排序）

针对 **Antigravity + Gemini 4 Neon + H5/Three.js 游戏与高质感 Web 开发** 场景，建议按以下顺序优先落地这 8 个工具（避免一次全装撑爆上下文预算）：

1. **Top 1：`antigravity-codex-theme`（核心模块 `i18n,metrics,fixes`）**
   - **理由**：零侵入解决中文界面汉化、5h/7d 模型额度监控、Prompt Cache 命中率实时透视及路由死锁修复，日常开发体感提升最直接。
2. **Top 2：`google-gemini/demolab`（`gemini-frontend-design`）+ `google-labs-code/design.md`**
   - **理由**：官方针对 Gemini 4 调校的前端审美天花板（盲测胜率 75%）+ 持久化 Token 契约，配合 `npx @google/design.md lint` 彻底根治“紫粉渐变、50/50 割裂首屏、装饰标签泛滥”的 AI 塑料味。
3. **Top 3：`majidmanzarpour/threejs-game-skills`（含 `threejs-game-director`）**
   - **理由**：H5 3D 游戏开发刚需中的刚需。从玩法手感、AAA 级图形/DepthTexture 软粒子特效、UI 安全区到 Playwright 自动化冒烟测试全流程覆盖，无需付费 API Key 即可跑通完整程序化 3D 游戏闭环。
4. **Top 4：`ZSeven-W/dsh-game-studio`**
   - **理由**：面向国内小游戏商业变现的独门武器。Antigravity 侧边栏直接内嵌 TapTap / 微信真机比例模拟器，自带 `<4.00 MB` 微信小游戏压包导出、iPhone 静音键 WebAudio 兼容修复及 CLI 一键传体验版。
5. **Top 5：`cruzedevelopment/use-ui-libraries` + `emilkowalski/skills`**
   - **理由**：一个强迫 Agent 复用 shadcn/ui / Magic UI / 21st.dev 等成熟组件不乱造轮子，一个负责把动效曲线、移动端防卡顿（`mobile-native`）和用户修改习惯沉淀进 `DESIGN.md`（`learn-taste`），组合拳立竿见影。
6. **Top 6：`ChromeDevTools/chrome-devtools-mcp` 或 `@playwright/cli@latest`**
   - **理由**：前端和 H5 游戏绝对不能只靠“我觉得写对了”交差。`@playwright/cli` 以极低 Token 成本跑通按键模拟与截图验收，`chrome-devtools-mcp` 负责无障碍树、Lighthouse 与性能诊断。
7. **Top 7：`wrong-nebula/forma`（轻量级 3D 白模/道具）或 `ahujasid/mcp-for-blender` + `Blender-MCP-Assembly-Skill`**
   - **理由**：日常需要快速生成低多边形零件、建筑结构、齿轮或 `.glb` 资产时，仅 0.8MB WASM、毫秒级求值且防破面的 `forma` 是最轻量的选择；需要进 Blender 做深度绑骨、雕刻与贴图烘焙时，务必同时挂载 `Assembly-Skill` 防坐标爆炸。
8. **Top 8：`patch-gg/pixelfx` + `ACE-Music/ACE-Step-1.5`（或 `Kenney.nl`）**
   - **理由**：补齐游戏中最容易粗糙的“打击感 VFX 与循环配乐”。`pixelfx` 提供 244 种可导出 Aseprite 帧图的像素特效与 `createAct` 顿帧/震屏节奏；`ACE-Step 1.5`（<4GB 显存/Mac MLX）免费生成无限次游戏 BGM，原型期直接用 `Kenney.nl` CC0 素材省下大量时间。

---

### 5.3 实操避坑红黑榜（血泪踩坑清单）

1. **🚫 严禁用 `agy --agent` 或 `.agents/agents/*` 跑日常重度任务（4 倍烧额陷阱）**
   - `agy >= 1.5.17` 会对所有自定义 Agent 及其派生子智能体按 **4 倍额度**扣费（Issue #1890）。请全部改用默认内置 Agent，并将提示词规则写入 `AGENTS.md`、`GEMINI.md` 或标准 `SKILL.md`。
2. **🚫 严禁在 Antigravity 对话中让 Agent 执行 `antigravity-codex-theme` 的 `relaunch --force`**
   - 会直接杀掉正在回复的 Antigravity 宿主窗口导致任务中断；需重启时请等待回复完成后手动重开 App，或在系统独立终端执行 `relaunch`。
3. **🚫 Stitch Skills 必须配置 Stitch MCP，且 `npx plugins` 不支持 Antigravity**
   - 仅安装 `stitch-skills` 而不配置 `~/.gemini/config/mcp_config.json` 中的 `stitch` 远端 MCP（含 `X-Goog-Api-Key`）将无法生图/传稿；在 Antigravity 中请改用 `npx skills add ... -a antigravity -g` 或 `git clone` 后 `agy plugin install`。
4. **🚫 Antigravity 项目级 `.agents/skills/` 切忌使用软链接（Symlink）**
   - `htdt/godogen` 官方明确指出：Antigravity 会跳过项目目录 `.agents/skills/` 内的软链接文件夹。项目级安装必须完整复制文件夹（仅全局目录 `~/.gemini/config/skills/` 可安全软链）。
5. **🚫 严防全量安装大型 Skill 包撑爆 Agent 上下文筛选预算**
   - 如 `awesome-gamedev-agent-skills`（79 个）或 `arjun988/blender-skills`（94 个），Claude Code 等宿主默认只分配约 1% 上下文窗口列举 Skill 描述，超限后会自动截断导致路由失效。**对策**：按实际用到的单个引擎安装子包（如仅装 `router` + `web-engines`），或按官方文档调高 `skillListingBudgetFraction`。
6. **🚫 Blender MCP 严禁多宿主并发抢端口，且务必搭配防炸模规则**
   - `mcp-for-blender` 同一时间只能挂在**一个**客户端（Cursor 与 Antigravity 勿同时连接）；建模代码不加载 `Blender-MCP-Assembly-Skill` 的 `size=2` 与 `bmesh` 规则，极易出现零件缩小一半、管线错位与悬浮缝隙。
7. **🚫 看清 3D / 音频 / 图库 / UI 参考的商用授权与硬件底线**
   - **`microsoft/TRELLIS.2`**：仅在 Linux + ≥24GB VRAM NVIDIA GPU 验证，且导出 GLB 默认为 `OPAQUE`（透明需手动连线），Mac 本地请改用 `forma` 或 Three.js 程序化生成。
   - **`VoiceStudio`**：程序本体 AGPL-3.0，但**默认 OmniVoice 语音权重为 `CC-BY-NC` 不可商用**。
   - **`ThinkUI`**：组件/SVG 为 MIT 可商用，但 **1,565 张截图中超 70% 为 `do not ship`（仅供学习参考）**，商用切勿直接照搬截图资产。
   - **`Hallmark`**：明确禁用 Unsplash/Pexels/Pixabay（其条款禁止 AI 工具自动抓图），已自带 755 张合规 Wikimedia Commons CC 照片。
8. **🚫 Unreal Engine MCP 严禁配合 `--dangerously-skip-permissions` 运行**
   - `EpicGames/unreal-engine-skills-for-claude-code-plugin` 的 `execute_tool_script` 可在编辑器内执行任意 Python 并直接修改硬盘/VCS 资产，跳过人工授权确认风险极高。
