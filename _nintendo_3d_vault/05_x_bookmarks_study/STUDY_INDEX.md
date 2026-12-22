# X 书签与技术资产夜间精读总导航 (`STUDY_INDEX`)

> **汇总时间**：2026-12-06 | **原始去重书签**：**66** 条（已全量触底抓取） | **深度展开长推/Article**：**20** 篇 | **本地缓存源码/文档**：**107** 份（[`sources_index.json`](./sources_index.json)）

---

## 一、四路团队分工精读手册一览

| 专题手册 | 负责分析角色 | 行数 | 覆盖主题 |
| :--- | :--- | ---: | :--- |
| [**01_prompts_playbook.md**](./01_prompts_playbook.md) | Prompt Playbook Analyst | 662 | 性能优化 100x 提示词、`uw-mode` 12 条普世智慧、Antigravity 自查、前端去 AI 味、游戏打击感 6 块施工术语、AI 导演 |
| [**02_plugins_and_tools.md**](./02_plugins_and_tools.md) | Plugins & MCP Analyst | 457 | Google 设计 Skills、`Hallmark`/`Taste Skill`/`use-ui-libraries`、79 游戏 Skills、Blender/Unity/Godot/UE MCP、`forma`/`TRELLIS.2`/`pixelfx`、安装命令与避坑 |
| [**03_gemini_antigravity_guides.md**](./03_gemini_antigravity_guides.md) | Gemini & Antigravity Fullstack Analyst | 720 | Antigravity 5 玩法 + 4 倍额度与流量偷跑排查、Gemini 4 Neon 10 步 Agentic Blueprint、Graph/Harness 工程、10fps 审帧闭环、微信 3D 小游戏 4 步过审上线 |
| [**04_other_and_3d_refs.md**](./04_other_and_3d_refs.md) | 3D Visual & Cross-Indexer | 306 | 轻量化 3D 管线、Three.js 微缩沙盘与特效物理、CC0/音频资源汇总；已去重同步 15 条公开 3D/UI 外链至 `../inbox_links.txt` 并并入 `../CATALOG.md` |

---

## 二、10 分钟速通必看 Top 10（按实战价值排序）

1. **Antigravity 两大必治避坑（先保额度与流量）**
   - `agy >= 1.5.17` 自定义 Agent 4 倍额度消耗迁移方案 + 自查 Prompt（见 [`03_gemini_antigravity_guides.md`](./03_gemini_antigravity_guides.md) 1.2 节）
   - `language_server` 持续向 `play.googleapis.com` 偷跑流量精准拦截（Clash 置顶 `DOMAIN,play.googleapis.com,REJECT` 或 `/etc/hosts`，注意放行 `daily-cloudcode-pa.googleapis.com`；见 [`03_gemini_antigravity_guides.md`](./03_gemini_antigravity_guides.md) 1.3 节）
2. **Google 官方设计系统与去 AI 塑料味套件**
   - `gemini-frontend-design`（盲测胜率 75%）+ `DESIGN.md` + `Atmospheric Glass` + `modern-web-guidance` + `a11y-debugging`（安装与对比见 [`02_plugins_and_tools.md`](./02_plugins_and_tools.md) & [`03_gemini_antigravity_guides.md`](./03_gemini_antigravity_guides.md) 第三章）
3. **Antigravity 5 大高阶内建用法 + `uw-mode` Agent 规则**
   - `/swarm`、`/grill-me`、手机远程控制、`deep-research`（>90% 胜率）、知识工作界面，配合 `longhaiqwe/uw-mode` 的 12 条普世智慧与 7 条底线（见 [`01_prompts_playbook.md`](./01_prompts_playbook.md) 第二章）
4. **游戏手感与 3D 小游戏施工术语表（别再说“更爽一点”）**
   - 只狼/怪猎分级顿帧、蔚蓝土狼时间/输入预存、吸血鬼幸存者情绪阶梯、DOOM/马车暗箱偏袒机制、标题页分帧预热+对象池（见 [`01_prompts_playbook.md`](./01_prompts_playbook.md) 第五章）
5. **任天堂风 3D 游戏开发与微信上架插件链**
   - `majidmanzarpour/threejs-game-skills`、`gamedev-skills/awesome-gamedev-agent-skills`（79 技能 + 自动 Router）、`ZSeven-W/dsh-game-studio`（<4MB 微信包与胶囊预审；见 [`02_plugins_and_tools.md`](./02_plugins_and_tools.md) & [`03_gemini_antigravity_guides.md`](./03_gemini_antigravity_guides.md) 第五章）
6. **Gemini 4 Neon 10 步 Agentic Blueprint & Graph Engineering**
   - `thinking_level` 四档配置、禁改 history 保 thought signature 防 `MALFORMED_FUNCTION_CALL`、Neon 规划+Hydrogen 并行+独立 Verifier 边节点（见 [`03_gemini_antigravity_guides.md`](./03_gemini_antigravity_guides.md) 第二章）
7. **Top 15 Gemini 4 Neon 动效自检循环**
   - 10 fps 低分辨率审帧（$0.089 / 3 轮）+ `keys.json` 帧驱动 + `@director/@render/@watch/@rerender` 闭环（见 [`03_gemini_antigravity_guides.md`](./03_gemini_antigravity_guides.md) 第四章）
8. **组件复用与反 AI Slop 门禁组合**
   - `use-ui-libraries`（先查 `shadcn/ui`/`Magic UI`/`21st.dev` 再手写）+ `Hallmark` / `Taste Skill` + `Emil Kowalski's Skills`（见 [`02_plugins_and_tools.md`](./02_plugins_and_tools.md) 第二章）
9. **轻量化 3D 建模与图生资产组合**
   - `wrong-nebula/forma`（1.7MB Rust MCP + 水密检查）+ `Blender-MCP-Assembly-Skill`（防穿模旋转错位）+ `img2threejs` + `pixelfx`（244 种代码像素 VFX；见 [`04_other_and_3d_refs.md`](./04_other_and_3d_refs.md)）
10. **妄想式 100x 性能优化与形式化验证提示词**
    - `make this 100x faster` / `delete half the codebase without breaking anything` / `turn every bug into a property test` / `find all implicit invariants`（见 [`01_prompts_playbook.md`](./01_prompts_playbook.md) 第一章）

---

## 三、原始档案与联动入口

- 原始触底书签（66 条）：[`raw_bookmarks.json`](./raw_bookmarks.json)
- 核心长文展开（20 篇）：[`expanded_tweets.json`](./expanded_tweets.json)
- 外部开源文档与网页缓存（107 份）：[`sources_index.json`](./sources_index.json) / [`sources/`](./sources/)
- 任天堂 3D 主素材库总目录（123 条，已同步纳入 15 条 X 书签精选 3D/UI 外链）：[`../CATALOG.md`](../CATALOG.md)
- 夜间无人值守汇总晨报：[`../MORNING_REPORT.md`](../MORNING_REPORT.md)
