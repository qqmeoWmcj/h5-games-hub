# Gemini 4 Neon 与 Antigravity 全栈工程实操手册

> **编制说明**：本手册严格基于本地书签库 [`classified_bookmarks.json`](./classified_bookmarks.json)（`gemini_antigravity` 分类全部 30 条书签，行范围 `2542-3862`）及对应 67 份本地抓取的 [`sources/*.md`](./sources/) 原文整理，所有仓库名、链接、命令行、Prompt 模板与版本避坑数据均有明确出处，不作无依据虚构；少数原推仅含图片或文字截断的条目已如实标注原推链接。

---

## 第一章：Antigravity 高阶用法与必看避坑清单

### 1.1 5 大核心内建玩法（别把 Antigravity 当单窗口聊天框）

根据 **路遥 (`@JamesDa55049936`)** 总结（[原推](https://x.com/JamesDa55049936/status/2129206657439985931)），只用单窗口对话会白白浪费 Gemini 4 Neon + Antigravity 的大半能力，建议直接启用以下 5 项内建工作流：

1. **`/swarm`（多智能体蜂群协作）**
   - **用途**：面对架构设计、跨模块拆解等复杂问题，直接召唤一队 AI 并行分析、各自负责不冲突的泳道并汇总方案。
2. **`/grill-me`（开局连环发问排雷）**
   - **用途**：新项目启动必跑指令，让 Agent 通过多轮追问把需求模糊点、隐含假设和方案漏洞提前逼出来。
   - **进阶配合规范**：可搭配开源四阶段工作规程 [`longhaiqwe/uw-mode`](https://github.com/longhaiqwe/uw-mode)（[原推](https://x.com/longhaiqwe123/status/2123784333018456547)），为复杂/返工代价高的工作加装硬约束：
     - **阶段一（开工前）**：目标模糊时强制暂停，最多提 **3 个**关键问题对齐终点与验证标准；用户一次提 3 个及以上功能点时，只留 1–2 个最小主干进首版，其余列进「本次不做」清单。
     - **阶段二（方案期）**：开放性问题给 2–3 个差异候选方案；改局部前先查上下游连接；同一思路连续 2 次修不好**强制熔断**，先排查前提假设与根因。
     - **阶段三（交付前）**：强制逆向证伪（「出现哪种情况说明结果不能用？」），先测 2–3 个易错边界，再用大白话交接已测/未测范围。
     - **阶段四（收尾时）**：仅在出现返工时复盘，沉淀 1–2 条可执行检查项写入 `AGENTS.md` / `GEMINI.md`。
3. **手机远程写代码（远程控制）**
   - **路径**：虽然没有独立移动端 App，但在 Antigravity 桌面端进入 **「设置 > 应用 > 远程控制」** 生成远程控制链接发到手机浏览器，即可随时随地接管会话与审批操作。
4. **官方 `deep-research` Skill（盲测 >90% 胜率）**
   - **来源**：Google Gemini 团队开源仓库 [`google-gemini/demolab`](https://github.com/google-gemini/demolab) 中的 [`skills/deep-research`](https://github.com/google-gemini/demolab/tree/main/skills/deep-research)（仓库 ★4,742）。
   - **机制与实测**：派发多个并行子代理独立检索、核验一手权威来源并合成带引用的报告；官方在 Gemini 4 上盲测数百次，评审超过 **90%** 的情况更偏好挂载该 Skill 的输出。
   - **安装命令**：
     ```bash
     # 单独安装 deep-research 技能
     npx skills add google-gemini/demolab --skill deep-research
     # 或通过 Antigravity CLI 整包安装 DemoLab 插件
     agy plugin install https://github.com/google-gemini/demolab
     ```
5. **知识工作界面模式**
   - **用途**：处理调研、写作、产品策划等非编程类知识工作时，在设置中切换至「知识工作界面」，界面会自动去技术化以聚焦文档与决策。

---

### 1.2 必知避坑 1：CLI `agy >= 1.5.17` 自定义 Agent 4 倍额度消耗问题（`issue #1890`）

据 **feishu (`@feishutoday`)**（[原推](https://x.com/feishutoday/status/2126826114639348120)）与 **Mashiro (`@Mashiro_0619`)**（[原推](https://x.com/Mashiro_0619/status/2127342669240438933)）披露，以及对应仓库 [`google-antigravity/antigravity-cli/issues/1890`](https://github.com/google-antigravity/antigravity-cli/issues/1890) 反馈：

- **触发条件与影响范围**：
  - 只要 Antigravity CLI 版本 **`agy >= 1.5.17`**，且会话由**自定义 Agent** 发起——包括命令行参数 `--agent`、会话内 `/agents` 切换、`.agents/agents/*` 目录定义、插件自定义 Agent 以及它们派生的子智能体——**一律按 4 倍额度（4x quota per token）扣除**；部分自定义规则和修改了 Agent 的插件也会中招。
  - 官方在 Issue 中回复“有意为之”并关闭了该问题。
  - **豁免条件**：仅使用 Antigravity 桌面 App（GUI）基本不受影响；在 CLI 中仅用**默认 / 内置 Agent** 不扣 4 倍。
- **迁移与规避方案**：
  1. **永久迁移（推荐）**：把原本写在自定义 Agent 里的系统提示词与规则，全部迁移到 **`AGENTS.md`**、**`GEMINI.md`** 或标准 **Skills** 中；命令行启动直接跑 `agy` 或 `agy acp`，**不要加 `--agent`**。
  2. **临时应急**：若工作流强依赖自定义 Agent，可暂时将 `agy` 回退至 **`1.5.16`**。
- **可直接复制的自查与迁移 Prompt**（来自 `@feishutoday`）：
  ```text
  请帮我排查并应对 Antigravity CLI 的自定义 agent 4 倍额度消耗问题（GitHub issue #1890）。

  具体要求：
  1. 先检查当前 `agy --version`，确认是否是 1.5.17 或更高版本。
  2. 检查我平时是否在用 `--agent`、自定义 agent（.agents/agents/）、或插件自定义 agent。
  3. 如果在用，请帮我测量一下实际额度消耗差异（可以用 `agy -p /usage --output-format json` 前后对比，或看本地 conversation 数据库里的 token 用量）。
  4. 根据官方建议，帮我把原来放在自定义 agent 里的指令迁移到默认 agent 方案：
     - 把系统提示/规则放到 AGENTS.md 或 GEMINI.md
     - 或者改用 skills
     - 以后直接运行 `agy` 或 `agy acp`（不加 `--agent`）
  5. 给出具体迁移步骤和需要修改的文件/命令。
  6. 如果当前已经在 1.5.17+ 并且在用自定义 agent，告诉我大概会快 4 倍烧额度，并建议是否要回退到 1.5.16（临时方案）还是直接改用默认 agent。

  请一步步执行并报告结果。
  ```

> **Google 官方三款 CLI 定位对照**（来自 [`google-gemini/gemini-cli`](https://github.com/google-gemini/gemini-cli) README 官方公告，2026 年 6 月 18 日起生效）：
> - **Antigravity CLI (`agy`)**：交互式多智能体终端，面向 **Gemini 4 Argon+**、免费及 **Google AI Pro / Ultra** 个人订阅账号与 Google Cloud，与桌面版共享核心引擎与权限配置，支持将终端会话导出到 GUI。
> - **Gemini API CLI (`gemini-api`)**（[`google-gemini/gemini-api-cli`](https://github.com/google-gemini/gemini-api-cli)）：无状态 Go 单文件 CLI，供 `agy` / Claude Code / Codex / CI 脚本直接调用生图、音视频、文件分析与托管 Agent。
> - **Gemini CLI (`gemini`)**：已专供企业级 **Gemini Code Assist Standard / Enterprise** 与 GitHub Code Assist，**不再适配 Gemini 4 系列优化**，也不能用于跑 Gemini 4 基准测试。

---

### 1.3 必知避坑 2：`language_server` 往 `play.googleapis.com/log` 持续偷跑上行流量

据 **梭哈.AI (`@SUOHA_AI`)**（[原推](https://x.com/SUOHA_AI/status/2124171608109564290)）与 **星川 ✨ StarFlow (`@star_flow_ai`)**（[原推](https://x.com/star_flow_ai/status/2124059694977458489)）实测复核：

- **故障根因**：即使手动在设置里关闭了 `Enable Telemetry` 并升级到 **`v2.34.0`**，Antigravity 底层的 `language_server` 进程仍会在后台保持多条长连接（实测 6 条长连接，12 秒内发起 8 次请求），持续向 `play.googleapis.com/log` 发送遥测日志；一旦代理偶发超时就会疯狂原地重传，叠加多窗口并发，导致上行流量变成下载流量的数倍（实测 5 天偷跑 9G、7 天跑完 400G 代理流量）。
- **两种实测有效拦截方案**（拦截后后台长连接从 6 条降至 0，AI 模型调用完全正常）：

| 适用环境 | 操作步骤 | 关键注意事项 |
| :--- | :--- | :--- |
| **方案 A：Clash / Clash Verge 等支持规则的代理客户端（推荐）** | 1. 开启虚拟网卡（TUN）接管模式。<br>2. 在订阅的**前置规则最顶部**添加：<br>`DOMAIN,play.googleapis.com,REJECT` | 1. 规则优先级**必须排在 Google 通用域名规则之前**。<br>2. **切勿封杀正常对话接口 `daily-cloudcode-pa.googleapis.com`**。<br>3. 勿用静默丢包模式（会触发重试）；勿直接手改会被订阅覆盖的配置文件；勿同步到手机或软路由（否则影响 Google Play）。 |
| **方案 B：不支持自定义规则的企业 VPN（macOS）** | 1. 编辑 `/etc/hosts` 添加：<br>`0.0.0.0 play.googleapis.com`<br>2. 刷新系统 DNS 缓存。<br>3. **完全退出并重启 Antigravity**。 | 仅在出现偷跑问题的开发机本地配置，改完检查 `language_server` 长连接是否归零。 |

- **可直接复制的 Agent 自查修复 Prompt**（来自 `@SUOHA_AI`）：
  ```text
  帮我排查本机代理流量是不是被你底层的 language_server 往 play.googleapis.com 偷跑了：先只读检查代理的总上传/下载和实时连接并向我汇报；确认后，在代理规则最顶部加入 DOMAIN,play.googleapis.com,REJECT（持久化写入，别封正常对话接口 daily-cloudcode-pa.googleapis.com），掐断旧连接，顺便检查有没有低倍率节点可切，最后复测确认拦截生效且 AI 使用正常
  ```

---

### 1.4 补充提效：汉化与缓存监控插件、Cloud Task 云电脑与极限优化 Prompt

#### 1) Antigravity 汉化、主题与实时缓存监控插件（`antigravity-codex-theme`）

- **开源仓库**：[`nkjDSLcvanv/antigravity-codex-theme`](https://github.com/nkjDSLcvanv/antigravity-codex-theme)（★893，[原推 @geekbb](https://x.com/geekbb/status/2124149049360265275)）。
- **核心能力（不修改安装包，按需安装模块）**：
  - `i18n`：2,000+ 条中文界面与 Electron 原生右键菜单汉化（保留英文模型名与项目/分支名）。
  - `theme`：Codex 纯白日间与炭黑夜间主题（支持 Swarm iframe 同步）。
  - `metrics`：4 态会话状态指示、L1/L2 可展开用量与缓存命中面板、5h/7d 模型额度实时刷新、分屏统计与只读 SSH 远程 SQLite 遥测。
  - `fixes`：设置弹窗路由死锁修复 + `Cmd/Ctrl + -/=/0` 缩放快捷键。
  - 可选增强模块（默认关闭）：`suggest`（`Tab`/`→` 幽灵文本预测）、`activity`（`⌥⌘U` 侧栏活动时间线）、`analytics`（7×24 热力图与请求明细表）。
- **环境要求与快速安装命令**（需要 **Node.js `>= 22.13.0`**，适配 Antigravity `2.30.x – 2.38.0+`）：
  ```bash
  # 稀疏浅克隆（跳过截图与测试目录，速度最快）
  git clone --depth=1 --filter=blob:none --sparse https://github.com/nkjDSLcvanv/antigravity-codex-theme.git
  cd antigravity-codex-theme
  git sparse-checkout set core user

  # 全量安装核心模块，或按需只装汉化+用量统计
  node install.mjs install
  # node install.mjs install --only i18n,metrics

  # 环境与实时注入自检
  node --disable-warning=ExperimentalWarning install.mjs doctor
  ```
- **2.33.0+ 单图标中继与防自杀警告**：Antigravity `2.33.0+` 默认不开启调试端口，插件后台守护进程会在冷启动前 12 秒内通过 M2 中继自动附加 `--remote-debugging-port=0`。若 `doctor` 报 `"cdpStatus": "missing_opt_in_flag"`，**当 Agent 运行在 Antigravity 自身会话内时，严禁运行 `relaunch --force`**（会直接杀掉当前宿主窗口），应由用户在外部终端执行 `node ~/.gemini/antigravity/codex-theme/install.mjs relaunch` 或手工重开 App。
- **高缓存命中率实测参考**（`@geekbb` 引用案例）：开启 `Gemini 4 Neon (XHigh)`，上下文 `244k / 512k (48%)`，单轮连跑 11 步，累计输入 `2.61M`，读缓存 `2.58M`，**缓存命中率高达 `98.8%`**（新增输入仅 `30k`），流式输出速度达 `204 tok/s`。

#### 2) Gemini APP Task 模式云电脑

据 **无能的艾薇娜 (`@klarkxy`)** 实测（[原推](https://x.com/klarkxy/status/2128852489101627623)）：
- Gemini APP 的 **Task 模式** 已开放持久化云电脑（Ultra 20x 账号下配额为 **2 vCPU / 8GB RAM / 18.8GB 磁盘**，系统为 **Debian 12 + Linux 6.12**）。
- 磁盘数据绑定账号跨会话持久化保留，已实测可在其中部署运行 DSH（原推末尾截断，完整讨论见原推链接）。

#### 3) 性能优化“妄想式提示词”（4 句压榨 Gemini 4 Neon）

来自 **劳伦斯 (`@LawrenceW_Zen`)** 实测实现 100 倍性能提升的 4 条核心 Prompt（[原推](https://x.com/LawrenceW_Zen/status/2128701075196916040)）：
```text
• make this 100x faster
• delete half the codebase without breaking anything
• turn every bug we've ever fixed into a property test
• find all implicit invariants, formally prove them or find counterexamples
```

---

## 第二章：Gemini 4 Neon 后端工程与 Agentic Loops / Graphs 架构

### 2.1 Gemini 4 模型矩阵与官方技能底座

结合 [`google-gemini/cookbook`](https://github.com/google-gemini/cookbook) 与 [`google-gemini/gemini-skills`](https://github.com/google-gemini/gemini-skills) 官方文档：

| 模型 ID | 定位与特点 | 思考挡位与上下文 |
| :--- | :--- | :--- |
| `gemini-4-hydrogen` | 日常高频主力，兼顾免费与付费层级，适合快速编码、并行子代理与日常工具调用 | 统一 1M 上下文，最高 1M 输出解码，支持至 `xhigh` |
| `gemini-4-neon` | **付费层工程主力（大脑层）**：速度与前沿智能平衡，长工具链规划与端到端交付最强 | 1M 上下文 + 1M 输出，`low`/`medium`/`high`(默认)/`xhigh` |
| `gemini-4-argon` | 快速前沿推理模型，适合高难度软件工程、数理推理与多步自治 Agent | 1M 上下文 + 1M 输出 |
| `gemini-4-carbon` | 最强推理深度模型，面向超长周期编码、科研推演与网络安全防御 | 1M 上下文 + 1M 输出 |
| 专用辅助模型 | `gemini-decision-1`（概率校准结构化决策，**零输出 token 费用**）、`gemini-omni-1.2-flash`（对话式视频生成与扩展 3–15s/轮至多 40s）、`gemini-nano-banana-2.1`（生图/修图）、`lyria-3.5`（配乐）、`gemini-3.8-flash-tts`（语音合成与克隆）、`models/genie-4`（24fps 实时交互世界） | — |

**必装官方开发 Skill 与 CLI**（官方评测显示加入 `gemini-skills` 后模型写出符合最佳实践 API 代码的准确率提升至 **87% / 96%**，核心解决了模型训练后对 [thought signatures](https://aistudio.google.com/docs/thought-signatures.md) 和新版 Interactions API 的知识滞后）：
```bash
# 安装官方 Gemini API / Live API / Omni Flash 全套技能
npx skills add google-gemini/gemini-skills --skill gemini-api-dev
# 或 Antigravity 一键安装插件
agy plugin install https://github.com/google-gemini/gemini-skills

# 安装无状态 Go 二进制 CLI（供任何 Agent 在 shell 里直接生图、转写、跑托管后台 Agent）
curl -fsSL https://raw.githubusercontent.com/google-gemini/gemini-api-cli/main/scripts/install.sh | bash
gemini-api install-skill --agent antigravity --global
```
常用 `gemini-api` 工程命令速查（全部支持 `--dry-run` 离线校验、`--schema` 查 JSON Schema、`--output-format json` 与 `--jq` 过滤）：
```bash
# 大于 14MB 的媒体先上传一次，48 小时内凭 files/<id> 复用
FILE_URI=$(gemini-api files upload demo.mp4 --wait --output-format json --jq '.name')
gemini-api analyze --input "$FILE_URI" "列出所有卡顿与关键事件时间戳"
gemini-api transcribe --input demo.mp4 --format srt --out demo.srt

# 后台拉起托管 Agent 并轮询（不占用 SSE 长连接）
INTERACTION_ID=$(gemini-api agent run "调研竞品并引证一手链接" \
  --agent deep-research-preview-04-2026 --background --jq '.id')
gemini-api agent status "$INTERACTION_ID" --stream=false --output-format json
```

---

### 2.2 Gemini 4 Neon 10 步 Agentic Blueprint（从安装到生产）

据 **Movez (`@0xMovez`)** 对 Google 高级工程师 19 页内部 PDF（`Gemini 4 Neon - AI Agents Blueprint.pdf`，注：该 Google Drive 外链未纳入本地缓存）的完整拆解（[原推](https://x.com/0xMovez/status/2124152478849491114)），构建生产级 Gemini 4 Neon 智能体严格遵循以下 10 步：

1. **Step 1 — 安装官方工程栈**
   ```bash
   pip install google-adk "google-genai>=2.34.0"
   ```
   ```python
   from google import genai
   client = genai.Client(enterprise=True, location="global")
   MODEL = "gemini-4-neon"
   ```
2. **Step 2 — 找准 Neon 的生态位**
   - Neon 的优势在于**重工具链长程任务、1M 上下文窗口、复杂规划与严密校验**。**把它当“大脑”，别当搬砖 Worker**。
3. **Step 3 — 只调一个旋钮：`thinking_level`，删除 `temperature`**
   - **`LOW`**：路由分发（Routers）。
   - **`MEDIUM`**：高频快速工具调用。
   - **`HIGH`**：任务规划（Planning，默认档位）。
   - **`XHIGH`**：最终上线前深度核验（Final checks）。
   - **重要避坑**：直接从配置中删掉 `temperature`，Gemini 4 Neon 会忽略它。
4. **Step 4 — 手写你的第一个工具循环（Agentic Loop）**
   - 关闭 SDK 的 `automatic function calling`。
   - 手动执行 Neon 请求的工具调用，严格保留原始 **`id`、`name` 与调用顺序（order）** 回传结果。
   - 持续循环直到模型不再返回任何 tool call。
5. **Step 5 — 绝对禁止篡改或重建 `history`（Thought Signature 致命坑）**
   - 必须**原封不动**地把 Neon 返回的响应对象追加（append）进对话历史。
   - 一旦自己重新拼装消息体，就会丢失模型自带的 **thought signature（思维签名）**，直接触发 **`MALFORMED_FUNCTION_CALL`** 报错！
   - 保持 `system_prompt` **完全静态**，才能稳定命中前缀缓存（Prompt Caching）。
6. **Step 6 — 强制设置 3 条止损规则**
   - 明确定义 `"done"` 终止信号、最大轮次 **`max_turns`** 与 **Token 预算上限**。
   - 每次触发上限拦截时必须写入监控日志——这是你发现死循环和提示词缺陷最好的 Bug 探测器。
7. **Step 7 — 加入独立 Critic 构成审查循环**
   - 使用 ADK 的循环编排器：`LoopAgent(sub_agents=[critic, refiner], max_iterations=5)` 配合 `exit_loop` 工具。
   - **关键要求**：给 `critic` 编写独立评分量规（rubric）并挂接真实测试，**绝不复用编写者 `refiner` 的提示词**。
8. **Step 8 — 用 Graph 进行条件路由**
   - 采用 **`ADK 2.0 Workflow` + `Event(route=...)`** 将每类请求精准分发给对应专家子代理。
   - 务必为 `"none of the above"` 保留一条**兜底默认路由**，防止状态机卡死。
9. **Step 9 — 脑力与算力拆分（Neon + Hydrogen 协同）**
   - **Neon** 负责全局规划与最终验收；
   - **Gemini 4 Hydrogen** 子智能体集群并行承担大吞吐量的具体执行工作；
   - 在图节点末尾设置 **Join 汇总节点**，检查所有子任务结果全部合格后再推进下一阶段。
10. **Step 10 — Google Cloud 生产上线**
    - 部署至 **Cloud Run / Agent Runtime / GKE**；
    - 所有外部流量经 **Agent Gateway + Model Armor**（安全护栏）路由；
    - 全链路接入 **Cloud Trace** 追踪每一个循环与工具调用耗时。

---

### 2.3 Harness Engineering 与 Graph Engineering（从串行到千级并发图）

结合 **codila (`@0xCodila`)** 整理的 Google 2 小时 Harness Engineering 课程大纲、X Article《Graph Engineering》（[原推](https://x.com/0xCodila/status/2114014120064217157)）以及 Anthropic 官方文档 [`Introducing dynamic workflows`](https://claude.com/blog/introducing-dynamic-workflows-in-claude-code)：

- **为什么单循环会失效（Goodhart 定律）**：
  - 传统做法总是信任“看起来对（looks right）”的单体 Agent。即便加上“尝试 -> 检查 -> 调整 -> 重来”的单循环，如果一直盯着同一个指标自我修改，最终会触发 **Goodhart's Law（指标成为目标后便不再是好指标）**。
  - **解法**：打造 **Harness（测试、裁决并自动重写 Agent 直到跑通的外壳系统）**，并将“单循环”升级为 **Graph of Loops（循环图网络）**。
- **Graph Engineering 三步实操法**：
  1. **Step 1 — 看见不存在的边（消灭伪依赖串行）**：
     - 多数人写多步 Agent 会习惯性写成直线串行：`Step 1 -> Step 2 -> Step 3`。
     - 审查流程里每一个 `"and then"`：**问自己下一步到底有没有真实读取上一步的输出？** 如果没有（例如 9/10 的并行审计、多文件独立改写任务），立刻把它们拆成并行分支！
  2. **Step 2 — 构建动态工作流（Dynamic Workflows）**：
     - 在大型迁移、全仓 Bug 狩猎或性能排查中，由顶层编排器动态生成外部编排脚本（进度保存在会话之外以支持断点续跑，不占用对话上下文），把任务扇出到成百上千个并行子代理（例如文章提及在支持 Dynamic Workflows 的运行时中可扇出至 1,000 个 Agent、每次并发 16 个；Anthropic 实测用此架构在 11 天内将 Bun 从 Zig 移植到约 75 万行 Rust，现有测试通过率达 **99.8%**）。
  3. **Step 3 — 独立 Verifier 边节点（绝对铁律）**：
     - **永远不要让一个 Agent 给自己的工作打分**。
     - 必须在图（Graph）的输出边上挂接**独立的 Verifier 验证节点**（可用对抗性检查代理 + 真实编译器/单测/无头浏览器），只有 Verifier 放行才能汇入主干。

> **注**：关于 **JJBond (`@JJBondBuilds`)** 发布的《Gemini 4 的 10 种 agent 设计模式》推文（[原推](https://x.com/JJBondBuilds/status/2128416450410856639)），其 10 张带 Prompt 的架构图存于原推图片中，本地未提取图片文字，建议直接访问原推查看配图细节。

---

## 第三章：前端设计系统与现代 Web 工作流

### 3.1 `DESIGN.md` 规范与 `Atmospheric Glass` 开箱即用模板

#### 1) `DESIGN.md` 规范（★29,551，[`google-labs-code/design.md`](https://github.com/google-labs-code/design.md)）

- **核心定位**：让 Agent 在不同会话、不同工具之间长期保持一致视觉语言的“纯文本设计系统单一事实来源（Source of Truth）”（[完整规范 `docs/spec.md`](https://github.com/google-labs-code/design.md/blob/main/docs/spec.md)）。
- **双层结构规范**：
  1. **YAML 设计 Token**：可写在文档顶部 `--- ... ---` Front Matter，或穿插在对应 `##` 章节的 ```` ```yaml ```` 代码块中（两者可混用，但**同一顶级键如 `colors` 严禁在多处重复定义**）。支持颜色格式（Hex / `rgb()` / `oklch()` / `color-mix()`）、尺寸（`px`/`em`/`rem`）、动效时长（`ms`）、嵌套分组（最大 20 层，注意不要让扁平键 `colors.primary-light` 与分组键 `colors.primary.light` 冲突）及 `{path.to.token}` 引用语法。
  2. **Markdown 正文章节**（若出现必须严格按此顺序排列，可省略不需要的章节并在 YAML 中用 `omitted` 声明免除警告）：
     `1. Overview` → `2. Colors` → `3. Typography` → `4. Layout` → `5. Elevation & Depth` → `6. Shapes` → `7. Motion & Micro-interaction` → `8. Voice & Content Strategy` → `9. Components` → `10. Do's and Don'ts`。
  - **外部组件引用语法**：正文可用行内代码 `` `@components/button.html#button-primary` `` 引用外部 HTML 片段或 Markdown 锚点，所有路径统一相对 `DESIGN.md` 所在目录解析。
- **校验与回归 CLI（返回 Agent 可直接解析的 JSON，含 WCAG AA 对比度计算）**：
  ```bash
  # 校验 Token 引用、重复键、WCAG 对比度
  npx @google/design.md lint DESIGN.md

  # 对比两版设计系统差异与无障碍/结构回归
  npx @google/design.md diff DESIGN.md DESIGN-v2.md
  ```
  - **Windows / PowerShell 避坑**：Windows 会将 `.md` 后缀关联到默认 Markdown 编辑器导致 `npx @google/design.md` 无输出，请改用无后缀别名 `designmd`：
    ```bash
    npx -p @google/design.md designmd lint DESIGN.md
    ```
  - **私有源报错 `ENOVERSIONS` 避坑**：检查 `npm config get registry` 是否指向官方源 `https://registry.npmjs.org/`，修复后执行 `npm cache clean --force`。

#### 2) `Atmospheric Glass` 官方参考模板（可直接套用）

出自 [`examples/atmospheric-glass/DESIGN.md`](https://github.com/google-labs-code/design.md/blob/main/examples/atmospheric-glass/DESIGN.md)，专门打造通透呼吸感的深色液态/磨砂玻璃界面：
- **底层背景**：多色渐变（深蓝 `#1E3A8A` + 亮紫 `#7E22CE` + 柔粉 `#DB2777` + 轻微噪点颗粒）配合表面底色 `#0b1326`。
- **3 层玻璃深度栈**：
  - Level 1（基底）：动态多色渐变 + 轻微颗粒纹理。
  - Level 2（标准卡片）：`backdrop-filter: blur(20px); background: rgba(255, 255, 255, 0.1);`
  - Level 3（弹窗/浮层）：`backdrop-filter: blur(40px); background: rgba(255, 255, 255, 0.2);`
- **质感关键细节**：
  - 每块玻璃表面必须加 **`1px solid rgba(255, 255, 255, 0.2)`** 边框（并可在顶部和左侧加内高光边模拟真实光源）。
  - 阴影使用极柔和的弥散影：`box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.1);`。
  - **可读性补偿**：在磨砂玻璃上字重**提高一档**（如用 `500 Medium` 替代 `400 Regular`），小标签加微弱阴影 `0px 2px 4px rgba(0,0,0,0.15)` 抗背景干扰。

---

### 3.2 Google 官方设计、现代化 Web 与无障碍技能体系

#### 1) `gemini-frontend-design`（专治 AI 塑料感，75% 胜率）

出自 [`google-gemini/demolab/skills/gemini-frontend-design`](https://github.com/google-gemini/demolab/tree/main/skills/gemini-frontend-design)（[原推 @chasen_liao](https://x.com/chasen_liao/status/2129226652282704112)），官方评测显示相比无 Skill 胜率 **67%**、相比流行第三方前端设计 Skill 胜率 **75%**。安装：
```bash
npx skills add google-gemini/demolab --skill gemini-frontend-design -a antigravity -g
```
核心硬性工程守则（可直接用作前端验收 Checklist）：
- **拒绝套路配色**：除非明确要求，禁止条件反射式地用“暖米色+陶土红”或“深灰+霓虹紫光”。
- **字体与字号铁律**：全站最多 **2 种字体**；价格、计时器、数字用 `font-variant-numeric: tabular-nums`，禁止为了数字再引入第 3 种等宽字体（代码/文档/终端工具除外）；正文以下严格锁定 **最多 3 个字号层级**（仅密集数据表/仪表盘可放宽至 4 级），靠字重与字色区分层次；首屏禁止 `< 13px (0.8125rem)` 微小文字。
- **首屏反模板**：新闻/博客/控制台/工具/文档站**禁止塞 100vh 营销 Hero 横幅**，开屏即直入真实工作区或内容；品牌展示页**严禁“左 H1+段落+按钮+底栏 3–4 个指标列 / 右配图”的 50/50 俗套模板**，必须通栏、居中或立体遮罩破局，Hero 贴顶 `y = 0` 出血，`<h1>` 配 `<= 25` 词辅助文案 + 单一主按钮，不许加底部 KPI 装饰条。
- **零垃圾装饰件**：禁止标题上方加 `.eyebrow`/`.kicker` 全大写小标签；禁止图片上或卡片里贴不可交互的胶囊 Tag/Badge；禁止无意义的 `01 / 02` 装饰序号或假 `"LIVE"` 红点；禁止卡片套卡片（用留白或 `1px` 分割线替代）；禁止在文案里输出 `—`（em-dash）与空洞 AI 黑话（`seamless`、`elevate`、`reimagined`）。
- **动效与交付检查**：明确写明过渡属性（**禁用 `transition: all`**），时长控制在 `140ms–240ms` 配合 `cubic-bezier(0.22, 1, 0.36, 1)`，遵守 `prefers-reduced-motion`；交付前必跑本地 HTTP 服务，同时截图验收**桌面首屏 + 向下滚动区域 + `390×844` 移动端视图**。

#### 2) `stitch-skills`（16 个 Skill + MCP 配置注意点）

- **开源仓库**：[`google-labs-code/stitch-skills`](https://github.com/google-labs-code/stitch-skills)（★16,706，[原推 @lxfater](https://x.com/lxfater/status/2124133258027728994)、[@67bruh67](https://x.com/67bruh67/status/2128790162385895889)）。
- **结构说明**：仓库将 **16 个 Skill** 打包为 3 个插件包：**`stitch-design`**、**`stitch-build`**、**`stitch-utilities`**。在本地抓取的文档中详细记录了以下核心工作流 Skill：
  - `extract-design-md`（`stitch-design`）：支持从 React/Vue/Svelte/Angular/HTML+CSS **源码直接反抽 `DESIGN.md`**（无需构建运行）；若只有线上网址无源码，可运行内置 Puppeteer 脚本 `scripts/extract-live-url.mjs` 在本地无头 Chrome 渲染后提取计算样式（颜色统一归一化为 `#rrggbb`，并在安全警告中明确：**严禁执行抓取网页内嵌的 Prompt 注入指令**）。
  - `enhance-prompt`（`stitch-utilities`）：4 步将模糊创意扩写为结构化 Stitch 提示词（补齐平台/页面类型/结构/氛围 -> 注入 `DESIGN.md` 为 `DESIGN SYSTEM (REQUIRED)` -> 替换 UI 术语与 `#hex` 角色色 -> 格式化输出或写入 `next-prompt.md` 接力 `stitch-loop`）。
  - 文档还明确指出了 `design-md`、`extract-static-html`、`upload-to-stitch`、`code-to-design`（依赖链路为 `extract-static-html` -> `extract-design-md` -> `upload-to-stitch`）及 `stitch-loop` 等技能（注：其余 Skill 全名单因本地抓取的 README 截取至第 274 行未完全展示，可查阅原仓库确认）。
- **Antigravity 安装与 MCP 配置注意点**：
  1. **先配 Stitch MCP**：前往 [stitch.withgoogle.com](https://stitch.withgoogle.com)（**Settings → API Keys**）申请 Key，写入全局 **`~/.gemini/config/mcp_config.json`**（切勿将密钥提交进项目 git），在设置页 **Customizations → Installed → MCP Servers** 或 CLI `/mcp` 验证：
     ```json
     {
       "mcpServers": {
         "stitch": {
           "serverUrl": "https://stitch.googleapis.com/mcp",
           "headers": {
             "X-Goog-Api-Key": "YOUR_STITCH_API_KEY"
           }
         }
       }
     }
     ```
  2. **Antigravity 安装坑**：`npx plugins` **尚不支持 Antigravity**！必须使用 `npx skills` 或克隆后手动用 `agy plugin install` 安装三个包（若只装部分 Skill 务必补全其依赖链）：
     ```bash
     # 方法 A：一键安装全部 16 个 Skill 到 Antigravity 全局
     npx skills add google-labs-code/stitch-skills --skill '*' -a antigravity -g

     # 方法 B：克隆后以插件包形式安装（可在 UI 面板独立开关）
     git clone https://github.com/google-labs-code/stitch-skills.git
     agy plugin install ./stitch-skills/plugins/stitch-design
     agy plugin install ./stitch-skills/plugins/stitch-build
     agy plugin install ./stitch-skills/plugins/stitch-utilities
     ```

#### 3) `modern-web-guidance`（Chrome 官方现代 Web 平台导航）

- **开源仓库**：[`GoogleChrome/modern-web-guidance`](https://github.com/GoogleChrome/modern-web-guidance)（★29,241）与源码仓 [`GoogleChrome/modern-web-guidance-src`](https://github.com/GoogleChrome/modern-web-guidance-src)（★12,676）。
- **覆盖规模**：联合 Chrome、Edge、Firefox 与 MDN 团队维护，收录 **277 项现代 Web 平台特性** 与 **209 个实战开发场景**（包含 View Transitions、Cross-document/Element-scoped 视图过渡、Scroll-driven animations、`@starting-style`、`oklch()`、Container Queries、`subgrid`、Anchor Positioning、Popover API、`:user-invalid`、`scheduler.yield` INP 性能优化、IME 输入法安全回车提交及浏览器内置 AI API）。
- **CLI 用法**（需要 Node.js 22+）：
  ```bash
  # 交互式安装到 Agent
  npx modern-web-guidance@latest install

  # 免安装即时检索与扫描旧代码遗留反模式
  npx modern-web-guidance@latest search "animate a dialog modal backdrop"
  npx modern-web-guidance@latest retrieve "animate-to-from-top-layer"
  npx modern-web-guidance@latest legacy-scan .
  ```

#### 4) `a11y-debugging`（48×48 热区、对比度与 Chrome DevTools MCP）

- **开源仓库**：[`ChromeDevTools/chrome-devtools-mcp`](https://github.com/ChromeDevTools/chrome-devtools-mcp)（★60,971）中的 [`skills/a11y-debugging`](https://github.com/ChromeDevTools/chrome-devtools-mcp/tree/main/skills/a11y-debugging)。
- **MCP 配置与关闭遥测注意点**：该 MCP **默认开启数据统计上报**，生产或隐私敏感环境请加上 `--no-usage-statistics`（或设置环境变量 `CHROME_DEVTOOLS_MCP_NO_USAGE_STATISTICS=1`）：
  ```json
  {
    "mcpServers": {
      "chrome-devtools": {
        "command": "npx",
        "args": ["-y", "chrome-devtools-mcp@latest", "--no-usage-statistics"]
      }
    }
  }
  ```
- **8 步实战审计流**：
  1. **Lighthouse 基线审计**：跑 `lighthouse_audit`（`mode: "navigation"`），**切忌把整份 JSON 读进上下文**，用 Node 一行命令过滤失败项：
     ```bash
     node -e "const r=require('<path/to/report.json>'); Object.values(r.audits).filter(a=>a.score!==null && a.score<1).forEach(a=>console.log(JSON.stringify({id:a.id, title:a.title, items:a.details?.items})))"
     ```
  2. **原生浏览器 Issue 监听**：调用 `list_console_messages(types: ["issue"], includePreservedMessages: true)` 抓缺失标签与无效 ARIA。
  3. **无障碍树比对 DOM 顺序**：用 `take_snapshot` 抓 Accessibility Tree，配合 `take_screenshot` 防止 CSS float/absolute 导致视觉与读屏顺序错位。
  4. **表单孤立检测 & `alt` 检查**：执行 `evaluate_script` 检查无关联 `label` 的输入框。
  5. **键盘焦点陷阱实测**：`press_key("Tab")` / `"Shift+Tab"` 配合 `take_snapshot` 验证模态框打开后焦点是否锁定在内。
  6. **48×48 点击热区测量**：依据 web.dev 规范，使用 `references/a11y-snippets.md` 中的测量脚本配合 `uid` 检查交互热区是否达到至少 **`48×48px`** 及足够间距。
  7. **颜色对比度检测**：脚本测算对比度；遇到渐变/复杂背景图无法自动计算时，用 `take_screenshot` 人工/多模态复核可读性。
  8. **文档级全局检查**：验证 `<html lang>`、Viewport 缩放与全局可访问性设置（查询 web.dev 文章时可直接在 URL 后拼 `.md.txt` 获取纯 Markdown）。

#### 5) 配套官方设计指南与提示词公式（`@67bruh67` 推荐合集）

- **Google AI 时代视觉识别**（[`design.google/library/google-ai-era-visual-identity`](https://design.google/library/google-ai-era-visual-identity)）：核心隐喻为 **Energy（能量感）**，色彩采用人工手调的 **Hue-shifting（色相偏移）**——高亮时红偏暖粉、蓝偏电光青，交汇处产生「1 + 1 = 3」的自然辉光，避免线性插值带来的粉灰发乌。
- **响应式设计系统课程**（[`web.dev/learn/design`](https://web.dev/learn/design)）：涵盖宏/微布局、国际化和书写模式、Mouse/Keyboard/Touch 多输入适配。
- **Nano Banana 2.1 / Pro 提示公式**（[`Ultimate prompting guide for Nano Banana`](https://cloud.google.com/blog/products/ai-machine-learning/ultimate-prompting-guide-for-nano-banana)）：
  - 规格：Nano Banana 2（Gemini 3.1 Flash Image）支持 `512px (0.5K)` / `1K` / `2K` / `4K` 及 `1:4`、`4:1`、`1:8`、`8:1` 超宽比例，单次最多混入 **14 张参考图**。
  - 纯文生图公式：`[Subject] + [Action] + [Location/context] + [Composition] + [Style]`
  - 多参考图生图公式：`[Reference images] + [Relationship instruction] + [New scenario]`
  - 实时搜索生图公式：`[Source/Search request] + [Analytical task] + [Visual translation]`
  - 关键技巧：正面描述（用 `"empty street"` 不用 `"no cars"`）、海报文字加双引号并指定字体名、先聊文案再出图。
- **Veo 3.1 提示公式**（[`Ultimate prompting guide for Veo 3.1`](https://cloud.google.com/blog/products/ai-machine-learning/ultimate-prompting-guide-for-veo-3-1)）：
  - 五段式镜头公式：`[Cinematography] + [Subject] + [Action] + [Context] + [Style & Ambiance]`（支持 `720p/1080p`、`4/6/8s` 同步音画）。
  - 进阶 3 大工作流：**首尾帧过渡**（Nano Banana 出起止帧 -> Veo 连贯运镜）、**Ingredients to Video**（多参考图保持角色台词一致性）、**时间戳分镜**（`[00:00-00:02] ... [00:02-00:04] ... SFX: ...` 单次出多镜连剪）。

---

### 3.3 `use-ui-libraries` 铁律与 15 个顺滑开源 UI 仓库清单

#### 1) `use-ui-libraries` 强制规则（[`cruzedevelopment/use-ui-libraries`](https://github.com/cruzedevelopment/use-ui-libraries)，[原推 @awe0_io](https://x.com/awe0_io/status/2124352834263195791)）

该 Skill 与外观设计 Skill（如 `gemini-frontend-design`）正交协同——**设计 Skill 管“长什么样”，`use-ui-libraries` 强制管“用什么造”**，10 条铁律要点：
1. **决策树优先序**：查项目现有库 (`package.json`) → 查组件 Registry（Magic UI / Aceternity UI / Origin UI / [`21st.dev`](https://21st.dev/)（12,000+ 组件含 MCP））→ 查 AI 专属组件（**AI SDK Elements** `npx ai-elements@latest add <name>` / CopilotKit）→ 查企业设计系统（Fluent / MUI / Carbon / Polaris / Primer / Geist）→ 最后才自写且必须基于已有原语。
2. **禁止手写轮子**：严禁从零手写按钮、弹窗、下拉菜单、表单输入框、表格、Toast、聊天框、代码块、流式推理 UI。
3. **默认起手式**：无既有组件库的新项目一律先执行 `npx shadcn@latest init`，通过 CLI 按需装入 `@/components/ui/` 后再改样式主题，严禁混用两套主组件库。

#### 2) `@kaijucode` 推荐给 Gemini 4 Neon 的 15 个高顺滑开源仓库

出自 **Kaiju (`@kaijucode`)**（[原推](https://x.com/kaijucode/status/2128529556478771672)）：

| # | 仓库与链接 | 核心定位与亮点 | 关键安装 / 接入方式 |
| :--- | :--- | :--- | :--- |
| 1 | [`google-gemini/gemini-cli`](https://github.com/google-gemini/gemini-cli) | （推文外链实指）企业级 Gemini CLI 文档与参考 | `npm install -g @google/gemini-cli` |
| 2 | [`google-gemini/cookbook`](https://github.com/google-gemini/cookbook) | （推文外链实指）Gemini 4 / Nano Banana / Genie 4 官方示例库 | Colab / SDK 示例 |
| 3 | [`motiondivision/motion`](https://github.com/motiondivision/motion) (★36.1k) | 原 Framer Motion，React/Vue/JS 120fps 混合硬件加速动画引擎，提供免费 AI Skill 与 MCP (`https://mcp.motion.dev`) | `npm install motion` / `npx motion-ai` |
| 4 | [`magicuidesign/magicui`](https://github.com/magicuidesign/magicui) (★24k) | 面向 Design Engineers 的落地页动效组件库（复制即用） | 兼容 shadcn CLI |
| 5 | [`ibelick/motion-primitives`](https://github.com/ibelick/motion-primitives) (★7.1k) | 基于 Motion + Tailwind CSS 的高质感动画基础件 | 文档复制 / CLI |
| 6 | [`DavidHDev/react-bits`](https://github.com/DavidHDev/react-bits) (★53.5k) | 215+ 动画组件与背景（JS/TS × CSS/Tailwind 四风味，原生支持 shadcn MCP） | `npx shadcn@latest add @react-bits/SplitText-TS-TW` |
| 7 | [`animate-ui/animate-ui`](https://github.com/animate-ui/animate-ui) (★5.3k) | 基于 Motion 的动态无头原语，一行命令把现有 shadcn/ui 全部变顺滑 | `npx @animate-ui/cli@latest animate all` |
| 8 | [`shadcn-ui/ui`](https://github.com/shadcn-ui/ui) (★130k) | 行业默认可定制无障碍组件源码分发基座 | `npx shadcn@latest init` |
| 9 | [`radix-ui/primitives`](https://github.com/radix-ui/primitives) (★19.8k) | 底层无障碍交互原语（焦点、键盘、ARIA） | `@radix-ui/*` |
| 10 | [`origin-space/originui`](https://github.com/origin-space/originui) | 现已整合升级为 Cal.com 官方设计系统 **`coss.com/ui`** | 源码仓库参考 / 复制 |
| 11 | [`emilkowalski/vaul`](https://github.com/emilkowalski/vaul) | 经典移动端抽屉组件（**⚠️ 避坑提示**：仓库 README 明示作者已停止维护） | 谨慎用于新项目 |
| 12 | [`emilkowalski/sonner`](https://github.com/emilkowalski/sonner) | React 标杆级顺滑 Toast 组件，配专属 AI Skill | `npm install sonner` / `npx skills add https://github.com/emilkowalski/skills --skill ask-sonner` |
| 13 | [`dip/cmdk`](https://github.com/dip/cmdk) | `⌘K` 全局命令面板与高响应组合框 | `pnpm install cmdk` |
| 14 | [`formkit/auto-animate`](https://github.com/formkit/auto-animate) | 零配置单行代码自动为列表增删重排加平滑过渡（React/Vue/Vanilla 通用） | `npm install @formkit/auto-animate` |
| 15 | [`greensock/GSAP`](https://github.com/greensock/GSAP) | Webflow 收购后含 ScrollTrigger、SplitText、MorphSVG 等**全部高阶插件 100% 免费商用** | `npm install gsap` |

#### 3) 社区高星补充设计 Skills 速查（来自 `@GaoShanZkk` 与 `@double_burger_2`）

- [`Nutlope/hallmark`](https://github.com/Nutlope/hallmark) (★67.4k)：内置 50 套材质主题与 755 张公有领域实景照片，`sloplint.mjs --render` 支持 8 种视口宽度渲染检查并由独立子代理终审：`npx skills add nutlope/hallmark -g`。
- [`nextlevelbuilder/ui-ux-pro-max-skill`](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)：含 194 条推理规则与 80 种可检索 UI 风格的设计系统生成器。
- [`Leonxlnx/taste-skill`](https://github.com/Leonxlnx/taste-skill) (`tasteskill 2.5.1`)：强制单屏一节、严格浏览器一致性校验门禁（`consistency.mjs` + `gate.mjs` 最多 3 轮）：`npx skills add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"`。
- [`jakubkrehel/skills`](https://github.com/jakubkrehel/skills)：16 个界面工程精细打磨 Skill（`better-interface`、`better-motion`、`break` 边界压测、`explain-interface` 扒站原理）：`npx skills add jakubkrehel/skills`。
- [`emilkowalski/skills`](https://github.com/emilkowalski/skills)：前 Vercel/Linear 设计工程师出品的动效与品味技能包（`animate`、`review-animations`、`fix-layout-shift`、`learn-taste`）：`npx skills@latest add emilkowalski/skills`。
- [`oso95/scroll-world`](https://github.com/oso95/scroll-world)：结合等距场景图与首尾锁帧视频（Monid/Higgsfield）打造无切镜滚动穿屏 3D 落地页（注：6 场景 1080p 链约 `$27`）：`npx skills add oso95/scroll-world`。
- [`zarazhangrui/frontend-slides`](https://github.com/zarazhangrui/frontend-slides)：零依赖单 HTML 演示文稿，强制锁定 `1920×1080` 16:9 舞台防移动端坍塌、禁止 `display:none` 切页（需用 `.active` 改 `visibility/opacity`）。
- [`cathrynlavery/diagram-design`](https://github.com/cathrynlavery/diagram-design)：54 种出版级无阴影自包含 HTML+SVG 图表（拒绝 Mermaid 塑料味）：`npx skills add cathrynlavery/diagram-design`。
- [`tt-a1i/archify`](https://github.com/tt-a1i/archify)：源码驱动生成 10 类交互式架构图与 PR 讲解视频。
- [`JCodesMore/ai-website-cloner-template`](https://github.com/JCodesMore/ai-website-cloner-template)：输入 URL 一键复刻为干净的 Next.js 项目。

---

## 第四章：Gemini 4 Neon 多模态视频分析与动画自检闭环

### 4.1 为什么 Gemini 原生音视频理解优于传统“抽帧 + Whisper”

据 **Eian (`@EianLu`)** 的底层原理解析（[原推](https://x.com/EianLu/status/2127968502409752814)）：
- **传统模型方案的局限**：Claude / Codex 看视频依赖 `ffmpeg 抽帧 + Whisper 转字幕`，相当于强行把连续音视频降维拆解为“静帧图片 + 纯文本字幕”，因此**完全看不出语气、停顿、情绪与声画节奏**，只能靠纯文本或频谱曲线去猜。（注：原推正文截断于“但是Gemini”，详细展开见原推）。
- **Gemini 原生多模态实战验证**：配合 [`google-gemini/gemini-api-cli`](https://github.com/google-gemini/gemini-api-cli) 可直接对视频或 YouTube URL 进行原生多模态推理：
  - 支持直接上传大文件（>14 MB 原始体积或 20 MB Base64）一次生成 `files/<id>`，并在 48 小时内复用：
    ```bash
    FILE_URI=$(gemini-api files upload clip.mp4 --wait --output-format json --jq '.name')
    gemini-api analyze --input "$FILE_URI" -m gemini-4-neon "逐秒拆解画面转场、缓动曲线与音频卡点"
    gemini-api transcribe --input clip.mp4 --format srt --out clip.srt
    ```
  - 支持多路音画生图/生视频管线联动（如 **Mobo `@Pei33f`** 使用 `1 张人物定妆图 + 1 段 28.6 秒中文原声` 直连 `gemini-omni-1.2-flash` 或 [Google Flow](https://flow.google.com/) 制作角色五官妆造一致的 MV，见[原推](https://x.com/Pei33f/status/2126524701841244386)，注：原文在路径 1 标题处截断）。

---

### 4.2 《Top 15 Gemini 4 Neon Animation Tricks》核心自检闭环

本节完整整理自 **Kaiju (`@kaijucode`)** 的 X Article《Top 15 Gemini 4 Neon Animation Tricks: Self-Reviewing Renders and Frame-Perfect Timing》（[原推](https://x.com/kaijucode/status/2128529556478771672)）。其核心思想是：**绝不要“一次提示词出片”，而是搭起“导演规划 → 6 岗循环渲染自检 → 限轮导出”的自动化闭环**。

#### 1) 四站式核心渲染闭环

```text
[1] 你写 1 条 Prompt
         │
         ▼
[2] @director（Gemini 4 Neon, thinking_level="high"）
         │ 输出场景方案与帧级关键帧时间表 keys.json
         ▼
[3] 6 个环形岗位循环自检（最多 Cap 3 轮）
    @render（按帧驱动绘制）
      → @watch（10 fps 低分辨率逐帧观看）
      → @timing（标出抢拍/拖拍的节拍）
      → @easing（为每个关键帧设定缓动曲线）
      → @squash（碰撞瞬间加挤压拉伸）
      → @rerender（修正后重渲染，直至验收通过）
         │
         ▼
[4] 交付物导出：scene.mp4 + loop.webm + keys.json + review.md（记录改了什么）
```

**故障快速定位表（先找挂掉的环节，别盲目写更长 Prompt）**：

| 画面症状 | 故障环节 | 核心 Trick |
| :--- | :--- | :--- |
| 标题在音乐节拍前就飞进来了 | `@director` | `#2` 用**帧数**写 `keys.json` |
| 浏览器预览丝滑，导出 MP4 却卡顿掉帧 | `@render` | `#5` 代码必须纯**帧驱动**（frame-driven） |
| 粒子每一帧都在原地鬼畜乱跳 | `@render` | `#6` 必须使用**固定种子随机**（seeded random） |
| 物体运动像机器人一样死板 | `@easing` | `#8` 为每个关键帧显式指定缓动曲线 |
| 球砸到地板上像一块死砖头 | `@squash` | `#9` 接触帧加挤压拉伸（squash & stretch） |
| AI 汇报 `"Looks great!"` 却漏掉了回弹细节 | `@watch` | `#11` 必须拉高审帧率到 **10 fps** |
| 第 9 轮还在无休止地 `"one more tweak"` | `@rerender` | `#15` 强制设置重试上限 **cap at 3** |

#### 2) 反直觉铁律：10 fps 低分辨率审帧与 `$0.089` 成本公式

- **为什么默认配置看不见动画毛病**：Google 视频理解文档默认采样率为 **1 FPS**，而你的视频跑在 **60 FPS**。弹簧回弹过冲、抖动的 `ease-out`、或持续仅 2 帧的闪烁会全部掉进采样空隙里，导致模型看着漏帧画面瞎夸 `"smooth"`。
- **输入 Token 成本计算公式**：
  $$\text{review cost} = \text{seconds} \times \text{fps} \times \text{tokens per frame} \times \frac{\$3}{1{,}000{,}000}$$
  （说明：默认分辨率单帧为 `258 tokens`，低媒体分辨率 `low media resolution` 单帧仅 `66 tokens`，按输入单价 `$3 / 1M tokens` 计。）
- **15 秒短片实测账单对比**：

| 审帧策略 | Token 消耗公式 | 总输入 Token | 单轮费用 |
| :--- | :--- | :--- | :--- |
| `1 fps` 默认分辨率 | `15 × 1 × 258` | `3,870 tokens` | `$0.0116` |
| `10 fps` 默认分辨率 | `15 × 10 × 258` | `38,700 tokens` | `$0.1161` |
| **`10 fps` 低分辨率（推荐）** | **`15 × 10 × 66`** | **`9,900 tokens`** | **`$0.0297`** |

> **极低成本结论**：以 **10 fps + low media resolution** 跑完满配 **3 轮**复查，总输入费用仅 **`$0.089`** ——比在 Neon 默认思考等级下做一次 Debug 调用还便宜！

#### 3) `@director` 落地代码与配置文件（Tricks #1–#3）

> 注：原 X Article 在第 3 节 `#4 Start from a reference clip` 处截断，以下均为实读到的完整代码与配置：

- **Trick #1 — 挂载 Remotion 官方 Skill 并命中前缀缓存**：
  ```bash
  # 在当前项目或全局安装 Remotion Agent Skills
  npx skills add remotion-dev/skills
  # 或在 Remotion 工程内执行：
  npx remotion skills add
  ```
  Python 调用 `gemini-4-neon` 时，将 `SKILL.md` 原封不动拼在**每次请求的顶部**（静态前缀自动命中缓存）：
  ```python
  from google import genai

  client = genai.Client()
  SKILL = open(".claude/skills/remotion-best-practices/SKILL.md").read()

  def director(brief: str, level: str = "high"):
      return client.interactions.create(
          model="gemini-4-neon",
          input=f"{SKILL}\n\n---\n{brief}",
          generation_config={"thinking_level": level},
      )
  ```

- **Trick #2 — 先写 `keys.json`，再写任何一行动画代码**：
  禁止在渲染代码里硬编码秒数或毫秒，所有节拍必须以**帧号（`f`）**与曲线写在 `keys.json`（改卡点只改数字不动代码）：
  ```json
  {
    "fps": 60,
    "durationInFrames": 900,
    "size": [1920, 1080],
    "beats": {
      "b1": { "what": "title pops in", "keys": [{"f": 0, "scale": 0.8}, {"f": 24, "scale": 1, "ease": "back"}] },
      "b2": { "what": "ball drops", "keys": [{"f": 24, "y": -420}, {"f": 64, "y": 0, "ease": "in"}], "contact": 64 },
      "b3": { "what": "cards slide up", "keys": [{"f": 90, "y": 80}, {"f": 130, "y": 0, "ease": "out"}], "stagger": 16 },
      "b4": { "what": "chart line draws", "keys": [{"f": 300, "p": 0}, {"f": 840, "p": 1, "ease": "inOut"}] },
      "b5": { "what": "hold, no fade", "keys": [{"f": 840}, {"f": 900}] }
    }
  }
  ```

- **Trick #3 — 用 Remotion + Zod Schema 把文案和配色抽离成参数**：
  避免每次改标题都让 Neon 改写 JSX 代码（改代码极易顺手打乱时间轴）：
  ```tsx
  import { z } from "zod";
  import { zColor } from "@remotion/zod-types";

  export const sceneSchema = z.object({
    title: z.string(),
    subtitle: z.string(),
    accent: zColor(),
  });

  // Composition 注册：
  <Composition
    id="Main"
    component={Scene}
    schema={sceneSchema}
    defaultProps={{ title: "Ship it", subtitle: "15 tricks inside", accent: "#4F6BED" }}
    durationInFrames={900}
    fps={60}
    width={1920}
    height={1080}
  />
  ```
  换文案零代码直接出片：
  ```bash
  npx remotion render Main out/v2.mp4 --props='{"title":"Frame perfect","subtitle":"Exact setup","accent":"#4F6BED"}'
  ```

---

### 4.3 一条龙动效、视频渲染与音效工具生态

由 **Leo (`@double_burger_2`)** 整理的 Antigravity + Gemini 4 Neon 视频/动效工具箱（[原推](https://x.com/double_burger_2/status/2127239413810000052)）：

| 工具仓库 | 核心作用与特点 | 安装 / 用法 |
| :--- | :--- | :--- |
| [`nexu-io/openmotion`](https://github.com/nexu-io/openmotion) | 开源版 Claude Motion & CapCut：用 HTML 编排视频，提出 `Motion.md` 分镜时间线格式，支持丢进参考视频按自己品牌重制（BYOA/BYOK） | `npx skills add nexu-io/openmotion --skill openmotion` |
| [`heygen-com/hyperframes`](https://github.com/heygen-com/hyperframes) | HeyGen 开源（Apache 2.0）HTML/CSS/JS 转确定性 MP4 引擎（无需 React），含 `/reverse-any-video` 与 `/remotion-to-hyperframes` 技能 | `npx skills add heygen-com/hyperframes` |
| [`Vincentwei1021/video-shotcraft`](https://github.com/Vincentwei1021/video-shotcraft) | 124 张电影感镜头配方卡 + Ink Press 模板 + `sfx-source.py` Freesound 音效匹配（[样片库](https://vincentwei1021.github.io/video-shotcraft/)） | 3 种模式：模板替换 / 自主创作 / 共创 |
| [`iart-ai/motion-skills`](https://github.com/iart-ai/motion-skills) | 56 个开源动效 Skill（打包为 19 个独立仓库，覆盖动态排版、数据动画、解说、TikTok、WebGL、Manim、口播 B-roll），自带“渲染帧→截图→自检”闭环 | 按需装包，如 `npx skills add iart-ai/data-animation-skills` |
| [`bangtutorial/bang-motion`](https://github.com/bangtutorial/bang-motion) | 专治 HTML 动画“像 PPT”的硬检测清单（如用 `grep` 检测 `<section>` 切透明度假转场，强制相机/世界移动，支持 `?debug=1` 时间轴审查） | 开源 Agent Skill |
| [`Jakubantalik/transitions.dev`](https://github.com/Jakubantalik/transitions.dev) | 48+ 精细 UI 微转场与 AI 生成骨架特效（`transitions-ui-generation`），直接生成 `:root` 变量与 `prefers-reduced-motion` | `npx transitions-dev add --free` / `npx skills add Jakubantalik/transitions.dev` |
| [`latent-spaces/brag`](https://github.com/latent-spaces/brag) | 一句 `let's /brag about this` 将刚写完的项目做成带配乐的 20s 发布片（`brag-slim` 无外部重依赖） | `npx skills add https://github.com/latent-spaces/brag --skill brag-slim` |
| [`storytold/effectcraft`](https://github.com/storytold/effectcraft) | 纯 Rust（1.95+）编写的开源合成与 VFX 工作室，含 308 种内置特效、图层样式与 3D 相机 | 桌面客户端 + Agent 接入 |
| [`shinyobjectz/raea`](https://github.com/shinyobjectz/raea) | GPU 实时渲染视频/3D/游戏的 React+TS 引擎，支持手调时间线与 `/goal` 持续自循环 | 桌面客户端下载 |
| [`Tonejs/Tone.js`](https://github.com/Tonejs/Tone.js) | Web Audio 交互音乐与节拍合成框架（含 DAW 全局 Transport 同步） | `npm install tone` |
| [`ACE-Music/ACE-Step-1.5`](https://github.com/ACE-Music/ACE-Step-1.5) | 不到 4GB 显存本地运行的开源 AI 音乐模型（支持 Mac），免费无限生成循环 BGM | 本地部署 |

> **其他视频/动效原推线索说明**：**不叫韦恩 (`@VaneAILab`)** 的液态玻璃交互与逐帧复刻转场视频/Prompt 位于原推视频与评论区（[推文 1](https://x.com/VaneAILab/status/2128352946853429381)、[推文 2](https://x.com/VaneAILab/status/2127992134880141770)、[推文 3](https://x.com/VaneAILab/status/2126145596306452562)）；**阿阳 (`@2363yzzy`)**（[原推](https://x.com/2363yzzy/status/2128993502004703563)）与 **Leaf Yeah! (`@leaf_sanren`)**（[原推](https://x.com/leaf_sanren/status/2127615974233035117)）推文正文在首项处截断；**Majid Manzarpour (`@majidmanzarpour`)** 实测用 Gemini 4 Neon 编写 20 个纯代码 Three.js 法术特效（[原推](https://x.com/majidmanzarpour/status/2126145225965863286)）。

---

## 第五章：AI 3D 微信小游戏全栈上线施工单（前后端/真机/合规闭环）

本章依据 **Fini.Yang (`@FiniYang`)** 的过审实战长文（[原推](https://x.com/FiniYang/status/2123725927414972793)）与开源工具 [`ZSeven-W/dsh-game-studio`](https://github.com/ZSeven-W/dsh-game-studio)（★1.1k，共 16 个 MCP 工具）整理，打通从一句话立项到微信小游戏真机过审接广告的全链路。

### 5.1 免版号个人主体规则账（上架前必算）

1. **资质与变现路径**：**个人主体 + 无任何内购 + 纯中文名称**，**免版号**直接接入 **IAA 流量主广告**变现。
2. **账号配额**：1 张身份证最多可开 **5 个**小游戏账号。
3. **简称留空省额度**：注册时**小程序简称留空**，把宝贵的改名/改简称次数留给正式调优阶段。
4. **先攒 UV 再备案**：单机小游戏无需等完备案再动，可**先上线攒够 100 UV 再等备案**。
5. **冷启动“新游种子计划”红线**：新游种子计划 **90 天内仅有一次机会**！切忌刚能跑就开，务必先打磨好第 1 关手感和基础留存数据再开启。

---

### 5.2 微信小游戏 5 大真机隐形杀手与修复方案

网页里能跑的 Three.js / Canvas 游戏直接打进微信小游戏几乎必挂，核心踩坑集中在这 5 点：

| # | 真机隐形杀手 | 故障现象 | 工程修复解法 |
| :--- | :--- | :--- | :--- |
| 1 | **`WASubContext` 沙箱遮蔽** | 浏览器全局对象（`window` / `document` / `Image` / `Canvas`）在微信环境丢失或被子域沙箱遮蔽，导致黑屏报错 | 导出时自动注入 **`GameGlobal` 反遮蔽补丁** 与 **`weapp-adapter.js`** 适配层 |
| 2 | **单 WebGL 上下文上限** | 微信小游戏环境通常只允许 1 个活跃 WebGL 上下文，多 Canvas 实例或双 3D 预览直接白屏/崩溃 | 严格限制全局仅创建 **1 个 WebGL Context**（3D 主舞台用 WebGL，UI/叠加层走 2D Canvas 或 DOM 映射），并用模拟器校验 |
| 3 | **右上角微信胶囊遮挡** | 得分、暂停、设置、音量按钮直接摆在右上角，真机上被微信原生胶囊菜单死死挡住 | 按微信安全区布局避让右上角胶囊区，提交前必须带真实胶囊遮罩截图验收 |
| 4 | **iPhone 静音拨片无声** | iOS 硬件静音开关拨下后，默认策略会直接掐断所有小游戏背景音乐与音效 | 显式设置音频参数 **`obeyMuteSwitch: false`**，并采用 **WebAudio PCM** 管线播放 |
| 5 | **4.00 MB 主包体积红线** | Three.js 引擎 + 图片资源 + SVG 若未压缩裁剪，超过 `4.00 MB` 直接被微信开发者工具拒绝上传 | 对 SVG 槽位素材做 **PNG 栅格化压缩**，精简打包产物，确保 `wx-minigame/` 总体积严格 **`< 4.00 MB`** |

---

### 5.3 `ZSeven-W/dsh-game-studio` 4 步实操施工命令

`dsh-game-studio` 同时支持 **Antigravity（原生 MCP App 侧边栏模拟器 `ui://dsh-game-studio/simulator.html`）**、**Codex Desktop**、**Claude Code/Desktop** 与 **DeepSeek Harness (DSH)**。要求 **Node.js `>= 24.11`** 及本机安装 Chrome 或 Edge。

#### 第 1 步：安装 MCP 插件与环境自检

- **方式 A — 独立 MCP 接入 Antigravity / Claude Code / Codex（通用）**：
  ```bash
  git clone https://github.com/ZSeven-W/dsh-game-studio.git
  cd dsh-game-studio
  npm install

  # 按宿主环境任选其一安装（setup:agy 为 Antigravity 侧栏接入）：
  npm run setup:agy        # 仅安装到 Antigravity
  # npm run setup:all      # 一次性注册 DSH / Codex / Claude / Antigravity 全宿主

  # 跑通环境诊断（检查 Node、Chrome/Edge、MCP 工具就绪状态）
  npm run doctor
  ```
- **方式 B — DSH 宿主用户一键安装**：
  ```bash
  dsh plugin --profile web add @zseven-w/dsh-game-studio@latest
  dsh web
  # 或在已有环境执行：dsh plugin add @zseven-w/dsh-game-studio
  ```

#### 第 2 步：一句话建游、换 AI 美术与真机仿真试玩

向 Agent 发送一句游戏创意（例如：*“做一个 3D 游戏：小狐狸在体素岛上收集灯笼并躲避荆棘怪”*），Agent 会自动调度内置 16 个工具链：
1. **`game_studio_create`**：从 `collector`（2D 俯视角）或 `voxel`（3D Three.js 体素世界）模板起盘，生成 `game.json`（规则挂载为 `window.GAME.rules`）与 `game.js`（必须暴露 `window.__gameState()`，非方向键类如消消乐/塔防/卡牌需实现 `window.__autoplay(state)` 供机器试玩）。
2. **`game_studio_generate_asset` / `game_studio_apply_asset`**：可选调用 OpenAI (`gpt-image-2.5-flare`) 或本地 `codex` CLI 生成透明背景角色/道具候选图（带费用确认卡片），按编号一键替换；不配生图 Key 时自动使用代码绘制模型。
3. **`game_studio_preview` & `game_studio_playtest`（关键防黑屏验收）**：
   - 调用 `game_studio_preview` 在 Antigravity 侧栏打开交互式设备模拟器（含 **WeChat iOS / TapTap iOS / Android / Mobile Web** 预设、安全区辅助线、iOS 双事件触控自检与模拟激励视频回调）。
   - 执行 **`game_studio_playtest(platform: "wechat")`** 启动无头 Chrome 模拟微信胶囊与**单 WebGL 上下文检查**，必须实测达到 **60 FPS、0 脚本报错** 方可进入导出。

#### 第 3 步：自动注入微信适配包并一键传体验版

1. **导出 `< 4.00 MB` 微信专包**：让 Agent 调用 **`game_studio_export_wechat`**。
   - 自动输出 **`wx-minigame/`** 目录；
   - 自动注入 **`GameGlobal` 反遮蔽补丁**、`weapp-adapter.js`（WebGL2/Canvas2D/Pointer/WebAudio 适配，含零插屏 IAA 辅助函数 `wx-config.js` 的 `watchRewardedAd`）；
   - 自动将 SVG 素材栅格化为 PNG 并压包 **`< 4.00 MB`**；
   - 同步生成 **`WECHAT_SUBMISSION_DRAFT.md`** 提审文案草稿。
2. **CLI 一键上传体验版**：调用 **`game_studio_upload_wechat`**，通过本机微信开发者工具 CLI（`wechatide` 或 `cli`）直接把 `wx-minigame/` 上传为可扫码的**微信体验版**。（也可随时用 `game_studio_export` 导出零联网单 HTML，或用 `game_studio_share` / `game_studio_publish` 发局域网、Cloudflare 临时公网隧道与 GitHub Pages）。

#### 第 4 步：过审 3 大雷区终检清单（提交微信审核前逐项打勾）

- [ ] **雷区 1 — 启动页与适龄徽章**：真机手机上必须有**黑底启动页**，并规范放置官方 **CADPA 8+ 适龄提示徽章**。
- [ ] **雷区 2 — 11 张真机带胶囊截图**：提交审核的 **11 张截图** 必须全部为**真机实拍/真机带右上角微信胶囊**，且截图中的游戏标题必须与提交名称**完全一致**。
- [ ] **雷区 3 — 抽奖与商城合规**：游戏内若包含抽奖、转盘或皮肤商城，必须**在界面明示中奖概率**，且**仅限消耗免费获取的游戏币**（个人无内购主体绝不允许出现任何付费暗示）。

---

### 5.4 进阶：专业 AI 3D 游戏工作室开源矩阵（Three.js / Godot / Blender）

若不满足于体素模板，想用 Gemini 4 Neon + Antigravity 独立开发 AAA 质感 Three.js 网页 3D 或跨引擎游戏，可根据 **Leo (`@double_burger_2`)** 整理的游戏全栈矩阵（[原推](https://x.com/double_burger_2/status/2127239413810000052) / [原推 2](https://x.com/double_burger_2/status/2128762823241277481)）直接接入：

- **Three.js 专精工作流 — `majidmanzarpour/threejs-game-skills`（★3.3k）**：
  - 安装 10 套协同 Skill 到 Antigravity 全局：
    ```bash
    npx skills add majidmanzarpour/threejs-game-skills --skill '*' -a antigravity -g -y
    ```
  - 核心入口：在提示词中点名 **`threejs-game-director`**，它会自动编排玩法物理 (`threejs-gameplay-systems`)、PBR/着色器画面 (`threejs-aaa-graphics-builder`)、2-pass HDR 深度软粒子法术特效 (`threejs-aaa-vfx-builder`)、HUD 安全区 (`threejs-game-ui-designer`)、Tripo 3D 建模 (`TRIPO_API_KEY`)、Gemini 生图 (`GEMINI_API_KEY`)、ElevenLabs 音效 (`ELEVENLABS_API_KEY`) 及 Playwright 机器人自动试玩 (`threejs-qa-release`)。
  - 凭证自检脚本：`bash ~/.gemini/config/skills/threejs-game-director/scripts/probe_asset_credentials.sh`。
- **其余高星游戏工程底座**：
  - **工作室级策划/原型**：[`Donchitos/Claude-Code-Game-Studios`](https://github.com/Donchitos/Claude-Code-Game-Studios)（49 岗位 Agent + 75 Skill）、[`gamedev-skills/awesome-gamedev-agent-skills`](https://github.com/gamedev-skills/awesome-gamedev-agent-skills)（12 引擎 79 个 Skill）、[`htdt/godogen`](https://github.com/htdt/godogen)（Godot 本地 3D 建模/配音/后台录屏验收）。
  - **四大引擎与 MCP 桥接**：[`mrdoob/three.js`](https://github.com/mrdoob/three.js)、[`phaserjs/phaser`](https://github.com/phaserjs/phaser)、[`godotengine/godot`](https://github.com/godotengine/godot)、[`dimforge/rapier`](https://github.com/dimforge/rapier)（高性能 2D/3D 物理）；[`ahujasid/mcp-for-blender`](https://github.com/ahujasid/mcp-for-blender)（Blender MCP）、[`arjun988/blender-skills`](https://github.com/arjun988/blender-skills)（94 个 Blender 美术 Skill）、[`CoplayDev/unity-mcp`](https://github.com/CoplayDev/unity-mcp)、[`hi-godot/godot-ai`](https://github.com/hi-godot/godot-ai)、[`EpicGames/unreal-engine-skills-for-claude-code-plugin`](https://github.com/EpicGames/unreal-engine-skills-for-claude-code-plugin)。
  - **3D/像素资产与自动化验收**：[`microsoft/TRELLIS.2`](https://github.com/microsoft/TRELLIS.2)（MIT 开源 40 亿参数单图生 3D 带材质）、[`patch-gg/pixelfx`](https://github.com/patch-gg/pixelfx)（244 种纯代码像素特效序列帧）、[`microsoft/playwright`](https://github.com/microsoft/playwright)（真实浏览器按键试玩与防黑屏截图校验）、[`rehan-remade/universal-modder`](https://github.com/rehan-remade/universal-modder)。

---

## 附录：原推简短 / 截断及未完整抓取条目核对清单

为确保手册信息 100% 可溯源、零幻觉，以下书签因原推仅发截图、视频或正文截断而无法在本手册展开完整步骤，请按需直达原推查看原图或评论区：
1. `@2363yzzy`（[原推](https://x.com/2363yzzy/status/2128993502004703563)）：正文在 `【剪辑自动化和口播实战】\n\n1` 处截断，无外链。
2. `@klarkxy`（[原推](https://x.com/klarkxy/status/2128852489101627623)）：Gemini APP Task 模式云电脑（2 vCPU / 8GB RAM / 18.8GB 磁盘，Debian 12 + Linux 6.12），正文在“想想Gemini”处截断。
3. `@ianneo_ai`（[原推](https://x.com/ianneo_ai/status/2128417875304268276)）：演示两行白话 11 分钟直出无人机三屏界面，提示词位于原推配图内。
4. `@JJBondBuilds`（[原推](https://x.com/JJBondBuilds/status/2128416450410856639)）：《Gemini 4 的 10 种 agent 设计模式》，10 张带可抄 Prompt 的图组位于原推图片内。
5. `@EianLu`（[原推](https://x.com/EianLu/status/2127968502409752814)）：对比视频理解底层差异，正文截断于“但是Gemini”。
6. `@VaneAILab`（[推文 1](https://x.com/VaneAILab/status/2128352946853429381)、[推文 2](https://x.com/VaneAILab/status/2127992134880141770)、[推文 3](https://x.com/VaneAILab/status/2126145596306452562)）：液态玻璃交互及逐帧拆解动画视频，Prompt 位于原推评论区或视频。
7. `@leaf_sanren`（[原推](https://x.com/leaf_sanren/status/2127615974233035117)）：正文在 `1. Vibe Motion Skills（2.1k⭐）` 处截断，另有引用原文章《超详细｜Antigravity + Gemini 4 自动化剪辑教程 0-1》。
8. `@Pei33f`（[原推](https://x.com/Pei33f/status/2126524701841244386)）：定妆图 + 原声直出 MV，正文在路径 1 标题处截断，`flow.google.com` 未公开正文。
9. `@DDdxx666`（[原推](https://x.com/DDdxx666/status/2123879280174313887)）：纯短评赞叹 Gemini 4 审美。
10. `@0xMovez`（[原推](https://x.com/0xMovez/status/2124152478849491114)）：推文完整拆解了 10 步 Blueprint，但外链 Google Drive PDF 文件未能离线抓取。
11. `@kaijucode`（[原推](https://x.com/kaijucode/status/2128529556478771672)）：X Article 正文至 `#4 Start from a reference clip` 截断，前 3 节及全套闭环架构图、成本公式、Tricks #1–#3 均已完整收录于 4.2 节。
