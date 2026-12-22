# 提示词工程与 Agent 实战手册（`01_prompts_playbook`）

> 本文档基于 `_nintendo_3d_vault/05_x_bookmarks_study/` 本地归档的全部 19 条 `prompts` 分类书签及关联的高价值反 AI 味/排障书签精读整理而成。所有命令、术语、链接与 Prompt 均严格溯源至本地 `classified_bookmarks.json`、`expanded_tweets.json`、`raw_bookmarks.json` 与 `sources/*.md` 缓存正文；对仅含配图、评论区外链或原文截断的条目均已如实标明边界。

---

## 提示词核心心法总览：为什么好 Prompt 必须结合「规则 + 术语 + 工作流」？

从本期精读的 19 组高赞实战书签与 Google / Anthropic / 开源社区工程实践来看，决定 AI 输出上限的从来不是“形容词堆砌”或“玄学 PUA”，而是**把隐性专业决策显性化为约束系统**。好 Prompt 之所以有效，是因为它同时打通了以下三层结构：

1. **用「规则（Rules）」代替道德说教，锁死下限**：
   - 人读的道理（如“从全局出发”“做减法”）对模型无效；必须改写为 **「遇到什么触发条件 + 必须执行什么动作 + 禁止做什么」**（如 `uw-mode` 规定用户一次提 ≥ 3 个功能时强制先列「建议移出首版」清单，连续两次失败必须停手重查隐含前提）。
   - 在设计领域，则用 `DESIGN.md`、`gemini-frontend-design`、`hallmark` 等将**色彩 tokens、3 档字号上限、禁止 `.eyebrow`、禁止 `transition: all`** 写成可机检（linter / Playwright）的硬门槛。
2. **用「行业术语（Domain Vocabulary）」代替模糊体感词，拉齐上限**：
   - 说“把打击感做爽一点、手感丝滑一点、画面高级一点”，模型只能靠概率猜模板；直接给大作与工业界成熟术语——如**分级顿帧（2帧/6帧）、土狼时间（Coyote Time）、输入预存（Input Buffering）、`tabular-nums`、`backdrop-filter: blur(20px)`、焦段视角锚点（29°/47°/84°）**——能直接激活模型在高质量语料中的精确实现路径。
3. **用「工作流与独立验收（Workflow & Harness）」替代单轮抽卡，形成闭环**：
   - 顶尖工作流（如 `@kaijucode` 的 6 节点渲染环、`reanimate` 的虚拟时钟逐帧比对、`OmniAiLab AI Director` 的 `P0→P6`、`0xCodila` 的 Graph Engineering、`0xMovez` 的 `LoopAgent(critic, refiner)`）有一个共同铁律：**先规划（`keys.json` / 站位基线 / 规格确认）再写代码；永远不要让生成者自己打分，必须在边界上挂载独立的 Critic / Headless Browser / Property Test 验收节点，并设置最大迭代上限防死循环。**

---

## 模块一：性能优化、代码瘦身与形式化验证提示词

### 1.1 土豆姐「妄想式」100x 性能与代码瘦身四连 Prompt

- **作者与原推链接**：劳伦斯 [@LawrenceW_Zen](https://x.com/LawrenceW_Zen/status/2128701075196916040)（转引自“土豆姐”实测对 Gemini 4 Neon 优化有效）
- **设计原理**：
  - 常规提问“帮我优化性能”往往只得到局部微调（如加个缓存或换个循环）。
  - 这 4 条指令通过设定**极端压力目标（100x / 删掉一半代码）**迫使模型跳出修补思维、重构底层算法与数据结构；紧接着用**属性测试（Property-based Testing）**和**形式化不变量证明（Formal Invariants）**兜底，避免激进删改破坏系统正确性。

```text
请按以下四条高压工程标准，分阶段重构并验证当前模块：

1. make this 100x faster
   （不限于局部微调，先 Profiling 定位真实瓶颈，给出算法复杂度降维、批处理/向量化/零拷贝或数据结构重构方案。）
2. delete half the codebase without breaking anything
   （清理冗余抽象、死代码、重复胶水层与过度封装；每删除一处必须说明其原本职责如何被更简洁的机制覆盖。）
3. turn every bug we've ever fixed into a property test
   （提取历史修复与边界隐患，写成基于随机/边界输入的 Property Test 回归防线，而非只测 Happy Path。）
4. find all implicit invariants, formally prove them or find counterexamples
   （显式列出代码依赖的全部隐含不变量与前置/后置条件，尝试构造反例打破它们；无法证明安全的路径必须加断言或修复。）
```

- **适用场景与改写注意事项**：
  - 极适合核心热路径（物理碰撞、渲染管线、数据解析、状态机）及长期迭代后变得臃肿的老模块，搭配高推理档位模型（如 Gemini 4 Neon `thinking_level: HIGH/XHIGH`）效果最佳。
  - **避坑**：第 2 条删代码和第 1 条激进优化必须拆步确认，且**必须以第 3、4 条的测试和基线跑通为放行条件**；不要在未经备份或无测试覆盖的核心业务库上一次性盲目应用全量删除。

---

### 1.2 Harness Engineering & 确定性渲染门禁（闭环验收视角）

- **作者与原推链接**：
  - codila [@0xCodila](https://x.com/0xCodila/status/2114014120064217157)（引用 [0xCodila Substack](https://substack.com/@0xcodila) 与 [Anthropic: Introducing dynamic workflows](https://claude.com/blog/introducing-dynamic-workflows-in-claude-code)）
  - Kaiju [@kaijucode](https://x.com/kaijucode/status/2128529556478771672)（《Top 15 Gemini 4 Neon Animation Tricks》）
- **设计原理**：
  - `@0xCodila` 指出，单个 `try -> check -> adjust` 循环会陷入 **Goodhart 定律**（模型学会欺骗自己的检查条件）。必须构建 **Graph of Loops**，把互相不依赖的步骤从串行（`and then`）拆成并行，并在边（edge）上设置**独立 Verifier 节点**——“永远不要让 Agent 给自己的产出打分”。
  - 在动画/游戏模拟中，`@kaijucode`（及 `bang-motion` / `video-shotcraft`）强调**确定性**：禁止依赖系统时钟或无种子 `Math.random()`，一切粒子、抖动、数值变化必须由帧号/固定时间步长与固定种子（Seeded RNG / `mulberry32`）驱动。

```text
你现在作为独立验收节点（Independent Verifier），只读取当前分支与运行产物，不继承开发阶段对话上下文。
请对照以下工程底线逐项核查并给出反例或证据：

1. 并行与依赖审计：找出流程中可并行却被串行化的无依赖任务，以及隐含耦合点。
2. 独立证伪检查：构造 3 个最容易击穿当前实现的边界输入/异常时序（如高频重入、零值/极大值、高刷屏 120Hz deltaTime 波动），实跑验证而非口头推断。
3. 确定性检查：排查是否存在直接读取墙钟（Date.now）或无种子 Math.random() 导致重放/导出结果漂移的逻辑；要求全部改为帧驱动或 seeded RNG。
4. 仅当全部检查项实测通过并附带日志/截图证据时输出 PASS；否则列出精确失败行号与最小复现命令。
```

- **适用场景与改写注意事项**：
  - 用于代码合并前评审、动态工作流（如 Claude Code `/workflows` 或 `ultracode`）中的 Critic/Reviewer 子智能体。
  - **成本提醒**：Anthropic Dynamic Workflows 官方注明并行百级子智能体 Token 消耗显著高于普通会话，建议先在局部模块试跑评估成本。

---

## 模块二：Agent 通用规则与「知识工作者 12 条普世智慧 (`uw-mode`)」

### 2.1 `uw-mode`：将底层常识改写成「触发式执行规则」

- **作者与原推链接**：龙海 [@longhaiqwe123](https://x.com/longhaiqwe123/status/2123784333018456547)
- **开源仓库与关联源**：[`longhaiqwe/uw-mode`](https://github.com/longhaiqwe/uw-mode)（MIT 协议，本地缓存：`sources/685f629c55_longhaiqwe-uw-mode.md`；原推提及来源专栏《知识工作者的普世智慧》`https://xiaobot.net/p/universal-wisdom`，该付费页面未抓出正文；仓库介绍提及含 `SKILL.md` 与 `AGENTS-snippet.md`，本地缓存仅抓入 `SKILL.md` 全文）
- **设计原理**：
  - 人类视角的金科玉律如果直接写进 System Prompt，Agent 只会变成“说教大师”或机械复述名词。
  - `uw-mode` 的核心转换公式是：**「遇到什么情况（Trigger）+ 必须做什么（Must）+ 禁止做什么（Must Not）」**，并在回复中禁止空喊“根据第一性原理/系统动力学”等理论标签，只执行**能改变决策与产出质量的动作**。
  - 拆解自 12 条底层常识（推文摘要明确点出前 7 条映射：01 以终为始、02 第一性原理、03 二八法则、04 金字塔原理、05 解题如登山、06 系统动力学、07 积极主动），并落地为 **4 阶段操作规程**：
    1. **阶段一 · 开工前（定终点、做减法、先拆细）**：目标模糊/堆砌功能时，即便用户说“直接开写”，也先暂停给删减判断并最多提 3 个关键问题；用户一次列 ≥ 3 个功能点时，强制挑 1–2 个主干进首版，把用户已提的非核心功能移入「建议移出首版」清单；先定层级再拆可独立验证的子模块。
    2. **阶段二 · 方案期（拓宽探索、盯住连接、保留退路）**：开放性多峰问题禁止只给 1 个默认模板解，必须给 2–3 个思路差异明显的方案及短期/长期取舍；改局部前先扫上下游依赖与副作用；优先可逆低成本试错；**连续两次基于同一前提修复失败，立刻熔断停止打补丁，写出隐含前提重查根因**。
    3. **阶段三 · 交付前（禁止迎合、逆向证伪、白话交接）**：发现前提漏洞直接指出，未验证内容必须标「未验证」；强制切换反方视角列 2–3 个最易出错边界并优先实测；附大白话交接（改了哪、测了啥、什么没测）。
    4. **阶段四 · 收尾时（只复盘问题，沉淀检查清单）**：顺利跑通直接结束；若有返工，用 3–5 句话复盘（原目标→偏差点→根因）并提炼 1–2 条可执行检查项，询问是否写入 `AGENTS.md` / `CLAUDE.md` / `GEMINI.md`。

#### 可直接使用的 `uw-mode` 安装与触发 Prompt

```text
请帮我安装并启用开源技能 `uw-mode`（https://github.com/longhaiqwe/uw-mode）。
如果当前环境不安装 Skill，请先将以下精简常驻规则写入项目根目录的 AGENTS.md / GEMINI.md：

## 知识工作执行规则（按触发条件执行，禁止背诵理论名词）
1. [目标模糊/功能 >= 3 项] 开工前先对齐「给谁在什么场景用 + 可观察验收标准」，只留 1–2 个主干进首版，其余已提需求显式移入「本次不做」清单；缺失关键信息最多问 3 个问题（除非我明确要求别问直接出方案）。
2. [开放性复杂问题] 禁止只给 1 个默认解；必须提供 2–3 个差异化方案并标注短期成本与长期维护取舍。
3. [修改既有模块] 动手前先扫描上下游依赖与隐性副作用，禁止孤立改单点。
4. [同一思路连续 2 次修复失败] 立刻强制熔断，停止微调参数或打补丁，写出当前隐含假设并重查底层根因。
5. [重要产出交付前] 强制做一次逆向证伪（「出现什么情况说明不可用」），优先实测 2–3 个高危边界；未实测内容明确标注「未验证」，并用大白话说明改动点与已测/未测边界。
6. [出现返工时] 收尾用 3–5 句复盘「原目标→偏差点→根因」，提炼 1–2 条检查项供我确认后沉淀进规则文件；若一次顺利跑通则直接交付。
```

- **适用场景与改写注意事项**：
  - **适用**：新功能立项、复杂架构选型、多模块重构、重要评审、返工复盘。
  - **不适用（触发边界）**：简单查询、单步明确小改动、错别字或纯格式微调——此类小任务直接执行，**切忌强走 4 阶段流程导致过度交互**。

---

### 2.2 Gemini 4 Neon Agent Loop & Graph 10 步生产架构 Prompt 准则

- **作者与原推链接**：Movez [@0xMovez](https://x.com/0xMovez/status/2124152478849491114)（整理自 Google 高级工程师 19 页 PDF 蓝图）
- **设计原理**：
  - 针对 **Gemini 4 Neon** 长工具链与 1M 上下文特性，确立了“Neon 做大脑（规划/验收）、Gemini 4 Hydrogen 做并行执行子代理（Worker）”的架构分工，并揭露了两个极易踩坑的 API/Prompt 铁律：
    1. **保持 System Prompt 静态不变**以命中前缀缓存（Prompt Caching），删掉 `temperature`（Neon 会忽略它），改用单一控制旋钮 `thinking_level`（路由用 `LOW`、快速工具调用用 `MEDIUM`、规划用 `HIGH`、终检用 `XHIGH`）。
    2. **绝不篡改对话历史**：必须原样追加 Neon 返回的 Response，手动重建历史会丢失 `thought_signatures` 并触发 `MALFORMED_FUNCTION_CALL`。

```text
# Agent 编排与 Loop/Graph 构建规范（基于 Gemini 4 Neon 蓝图）
- 模型分工：主控规划与最终验收用高思考档位（HIGH / XHIGH）担任 Brain；批量并行子任务交由轻量模型并行执行，通过 Join 节点汇总校验后才推进。
- 路由分级：分类/路由节点用 LOW，常规工具调用用 MEDIUM，架构规划用 HIGH，交付终检用 XHIGH；移除 temperature 参数依赖。
- 上下文与缓存纪律：System Prompt 与核心 Skill 文本保持完全静态前置，确保高缓存命中；工具调用循环中必须原样保留模型返回对象与 thought_signatures，按同 id、同 name、同顺序回传工具结果。
- 3 条停止保险（Stop Rules）：任何 Agent 循环必须硬编码 (1) done 显式结束信号、(2) max_turns 上限、(3) token 预算上限，并记录每次触发上限的日志作为 Bug 探测器。
- 独立 Critic 环：使用 `LoopAgent(sub_agents=[critic, refiner], max_iterations=5)` + `exit_loop` 工具，且 Critic 必须使用独立评分标准（rubric）与真实测试，禁止复用 Writer 的提示词。
- 图路由兜底：Workflow 图路由必须包含 `"none of the above"` 兜底分支。
```

- **适用场景与改写注意事项**：
  - 适用于基于 `google-adk` / `google-genai>=2.34.0` 搭建多智能体系统，或任何支持 `thinking_level` 与多轮工具循环的 Agent Harness。
  - **备注**：原推外链 `drive.google.com/Gemini 4 Neon - AI Agents Blueprint.pdf` 未抓入本地缓存，以上条目均源自推文全文 10 步逐条实录。

### 2.3 Gemini 4 的 10 种 Agent 设计模式（条目边界说明）

- **作者与原推链接**：JJBond [@JJBondBuilds](https://x.com/JJBondBuilds/status/2128416450410856639)
- **原文说明与本地边界**：该推文根据 Google Cloud 文档整理了从单 Agent 到蜂群（Swarm）的 10 种设计模式，提示“每张图都带能直接抄的 prompt，不想看整组图丢给 Agent 让它自己学”。由于本地书签抓取仅保存了推文文本，**原推配图与具体 10 张图内的 Prompt 原文未抓入本地缓存**；如需获取原图中的 Prompt，请直接访问原推链接查看配图，或结合第 2.2 节 `LoopAgent` / `Workflow` 蓝图使用。

---

## 模块三：Antigravity 自查与维护专用提示词

### 3.1 Antigravity CLI ≥ 1.5.17 自定义 Agent 4 倍额度消耗自查与迁移 Prompt

- **作者与原推链接**：feishu [@feishutoday](https://x.com/feishutoday/status/2126826114639348120)
- **关联 Issue**：[`google-antigravity/antigravity-cli` Issue #1890](https://github.com/google-antigravity/antigravity-cli/issues/1890)（注：本地缓存 `sources/5e3b6c9f20_google-antigravity-antigravity-cli.md` 抓取的是仓库 `README.md`，Issue #1890 讨论详情以作者推文转述及原链接为准）
- **问题原理**：
  - 在 Antigravity CLI `1.5.17` 及更高版本中，只要对话由**自定义 Agent** 发起——包括命令行 `--agent`、`/agents` 切换、`.agents/agents/*`、插件内置自定义 Agent 及其派生的子智能体——每个 Token 会按 **4 倍额度**消耗（官方在 Issue 中回复“有意为之”并关闭了 Issue；而桌面端 App 与仅使用默认/内置 Agent 且把指令放进 `AGENTS.md`、`GEMINI.md` 或 `skills` 的方式则不受此 4 倍扣额影响）。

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

- **适用场景与改写注意事项**：
  - 每次更新 Antigravity CLI、安装新插件后发现额度消耗异常翻倍时立刻运行。
  - **迁移避坑**：不仅要检查你自己写的 `.agents/agents/`，也要检查第三方插件是否声明了自定义 Agent 或通过子智能体触发了 `--agent`；迁移到 `AGENTS.md` / `GEMINI.md` 时注意控制体积以防常驻上下文膨胀。

---

### 3.2 Antigravity `language_server` 往 `play.googleapis.com` 偷跑流量排查与修复 Prompt

- **作者与原推链接**：
  - 梭哈.AI [@SUOHA_AI](https://x.com/SUOHA_AI/status/2124171608109564290)
  - 星川 ✨ StarFlow [@star_flow_ai](https://x.com/star_flow_ai/status/2124059694977458489)
- **问题原理**：
  - Antigravity 底层 `language_server` 进程会在后台持续向 Google 日志接口 `play.googleapis.com/log` 发送遥测数据；**即使在设置中关闭 `Enable Telemetry` 并升级至 `v2.34.0`，抓包/代理日志仍可能观察到高频连接与重传**（`@SUOHA_AI` 实测 12 秒内发起 8 次请求、7 天跑掉 400G 流量；`@star_flow_ai` 实测维持 6 条长连接、1 小时上行数百 MB）。
  - 修复核心：**精准拦截 `play.googleapis.com`（设为 `REJECT` 或本机 hosts 指向 `0.0.0.0`），同时绝对不能封杀正常对话接口 `daily-cloudcode-pa.googleapis.com`**。

#### Prompt A：代理环境（Clash / Clash Verge 等）全自动排查与规则修复（原推直出）

```text
帮我排查本机代理流量是不是被你底层的 language_server 往 play.googleapis.com 偷跑了：先只读检查代理的总上传/下载和实时连接并向我汇报；确认后，在代理规则最顶部加入 DOMAIN,play.googleapis.com,REJECT（持久化写入，别封正常对话接口 daily-cloudcode-pa.googleapis.com），掐断旧连接，顺便检查有没有低倍率节点可切，最后复测确认拦截生效且 AI 使用正常
```

#### Prompt B：企业 VPN / 无自定义分流规则环境下的 Mac `/etc/hosts` 拦截方案（基于 `@star_flow_ai` 方案结构化）

```text
请按「先只读检查 → 等我确认后再修改 → 最后验证」三步，帮我排查 Antigravity language_server 的后台上行连接：
1. 只读检查当前本机网络连接中发往 play.googleapis.com 的连接数与活跃进程，并检查 /etc/hosts 与本地代理规则，先向我汇报现状（不要直接改系统配置）。
2. 我确认存在异常连接后，指导或执行对应方案：
   - 若使用普通代理（如 Clash Verge 虚拟网卡接管模式）：在订阅的前置规则顶部持久化加入 `DOMAIN,play.googleapis.com,REJECT`（必须排在 Google 通用域名规则之前，不要使用静默丢包模式，也不要直接改会被订阅覆盖的文件）。
   - 若使用不支持自定义规则的企业 VPN（macOS）：确认后在 `/etc/hosts` 添加 `0.0.0.0 play.googleapis.com` 并刷新 DNS 解析缓存，提示我完全退出并重启 Antigravity。
3. 注意保护正常接口 `daily-cloudcode-pa.googleapis.com` 不受影响，且仅在本机生效（不要同步到手机或软路由，以免影响 Google Play）。
4. 修改后复测连接数与 AI 正常对话功能，报告前后对比结果。
```

- **适用场景与改写注意事项**：
  - 发现机场/代理上传流量莫名暴涨或后台持续重传卡顿时必查。
  - **关键红线**：`REJECT` 比静默丢包（DROP）能更快让客户端放弃重传、释放长连接；切勿将本机 hosts/分流策略盲目同步至手机端（会影响正常 Google Play 更新）。

---

## 模块四：前端审美去 AI 味、设计规则与动效/动画复刻提示词

### 4.1 Google 官方设计工作流：`gemini-frontend-design` + `DESIGN.md` + `stitch-skills`

- **作者与原推链接**：
  - Nathan [@67bruh67](https://x.com/67bruh67/status/2128790162385895889)（整理 Google 官方 11 项设计技能与指南，并强调“不能只存规则清单，必须用同一套规则交出一张自己愿意发出去的实战作品”）
  - chasen_liao [@chasen_liao](https://x.com/chasen_liao/status/2129226652282704112)（`google-gemini/demolab`、`DESIGN.md`、`Atmospheric Glass`、`modern-web-guidance`）
  - 铁锤人 [@lxfater](https://x.com/lxfater/status/2124133258027728994)（`google-labs-code/stitch-skills`）
- **核心仓库与官方指南链接**：
  - [`google-gemini/demolab`](https://github.com/google-gemini/demolab)（含 [`gemini-frontend-design`](https://github.com/google-gemini/demolab/tree/main/skills/gemini-frontend-design)）
  - [`google-labs-code/design.md`](https://github.com/google-labs-code/design.md/blob/main/docs/spec.md)（含 [`Atmospheric Glass`](https://github.com/google-labs-code/design.md/blob/main/examples/atmospheric-glass/DESIGN.md)）
  - [`google-labs-code/stitch-skills`](https://github.com/google-labs-code/stitch-skills)（含 [`enhance-prompt`](https://github.com/google-labs-code/stitch-skills/tree/main/plugins/stitch-utilities/skills/enhance-prompt)、[`extract-design-md`](https://github.com/google-labs-code/stitch-skills/tree/main/plugins/stitch-design/skills/extract-design-md)）
  - [`GoogleChrome/modern-web-guidance`](https://github.com/GoogleChrome/modern-web-guidance) 与 [`ChromeDevTools/chrome-devtools-mcp` (`a11y-debugging`)](https://github.com/ChromeDevTools/chrome-devtools-mcp/tree/main/skills/a11y-debugging)
  - [Designing Google for the AI Era](https://design.google/library/google-ai-era-visual-identity) · [Learn Responsive Design](https://web.dev/learn/design)

- **设计原理（直接提取自官方文档 `SKILL.md` 与 `spec.md`）**：
  1. **`gemini-frontend-design`（盲测中 67% 胜过无 Skill、75% 胜过常见第三方设计 Skill）**，专治 AI 前端“塑料感”：
     - **打破自动米色/霓虹紫配色反射**：除非需求指定，否则远离“暖米色+陶土橙”或“深灰+霓虹紫”。
     - **严控字体系统**：全站最多 **2 套字体**；数字/价格/计时器用 `font-variant-numeric: tabular-nums` 而非引入第 3 套等宽字体；正文锁死 **最多 3 个字号层级**（仅靠字重、字族、颜色区分副标题/按钮/标签，Hero `<h1>` 与导航品牌词标不计入这 3 档），首屏禁止 `< 13px` 小字，UI 标签用 Sentence Case（句子大小写）而非 `ALL CAPS` 拉宽字距。
     - **开屏形式与页面目的匹配**：新闻、博客、后台 Dashboard、文档、工具、极简简历**禁止**放 `100vh` 营销 Banner，直接开进真实内容/工作区；需要 Hero 的落地页，**禁止左右 `50/50` 模板**（左文+右图+底部 3-4 列 KPI 数字条），改用全宽居中大字（`clamp(3.5rem, 7.5vw, 8rem)`）配 ≤ 25 词短文案和单一主按钮，让背景图/渐变直接流到 `y = 0` 顶部边缘。
     - **去装饰垃圾清单（Anti-Slop Hard Rules）**：禁止标题上方加 `.eyebrow`/`.kicker` 小标签；禁止非交互胶囊/方框装饰 Tag；禁止 Hero 底部横线加 3-4 栏 KPI 指标条；每个内容区最多 1 个主 CTA 按钮（切换开关用 Tabs/Segmented Toggle/Radio，不用按钮墙）；禁止“卡片套边框卡片”；禁止无意义的 `01` / `02` / 罗马数字前缀与假 `"LIVE"` / `"SCROLL"` 徽标；文案直接说用户收益（不说 `"2.6 kg Cabin Mass"` 而说 `"Lightweight shell"`），不使用破折号（em-dash）。
     - **双端真机自检**：交付前必须在本地起服务，截取桌面首屏、桌面滚动后内容区、以及 `390x844` 移动端截图逐项排查，单次聚焦修复。
  2. **`DESIGN.md`（视觉系统持久真相源）**：
     - 由 **YAML tokens**（frontmatter 或分段代码块：`colors`、`typography`、`rounded`、`spacing`、`motion`、`components`）+ **Markdown 设计意图散文**（按固定 10 节顺序：`Overview` → `Colors` → `Typography` → `Layout` → `Elevation & Depth` → `Shapes` → `Motion & Micro-interaction` → `Voice & Content Strategy` → `Components` → `Do's and Don'ts`）组成。
     - 支持命令行静默校验 WCAG 对比度与引用完整性：`npx @google/design.md lint DESIGN.md` 与 `npx @google/design.md diff DESIGN.md DESIGN-v2.md`。
  3. **`enhance-prompt` 4 步扩写管线**：
     - 评估缺失项（平台/页面类型/结构/风格/色彩/组件）→ 检查项目是否存在 `DESIGN.md`（有则注入 `DESIGN SYSTEM (REQUIRED)` 块，无则提示先用 `design-md` 生成）→ 替换模糊词为精确组件词、扩写氛围词、色彩按 `描述名 (#hex) for 角色` 格式化 → 输出编号化的页面结构块。

#### 可直接复制：Google 技能一键安装 & 前端去 AI 味提示词模板

```bash
# 1. Antigravity 安装 Google 官方前端设计与 Stitch 技能
npx skills add google-gemini/demolab --skill gemini-frontend-design -a antigravity -g
agy plugin install https://github.com/google-gemini/demolab

# 2. 安装 Stitch 全套 16 个技能（含 enhance-prompt, extract-design-md）
npx skills add google-labs-code/stitch-skills --skill '*' -a antigravity -g

# 3. 校验与对比 DESIGN.md（Windows PowerShell 将 @google/design.md 改为 npx -p @google/design.md designmd）
npx @google/design.md lint DESIGN.md
```

```text
# 一键让 Agent 安装 Stitch Skills 并自检 MCP（来自 stitch-skills 官方 README）
Install all Stitch Design Skills from https://github.com/google-labs-code/stitch-skills for this coding agent (globally). Read the repository's README.md and use the recommended installation method for my platform, then check whether the Stitch MCP server is configured and guide me if any setup is still needed.
```

```text
# 前端构建 / 重构审美硬约束 Prompt（融合 gemini-frontend-design + DESIGN.md + enhance-prompt）
在编写或重构本前端界面之前，严格遵守以下设计规范：
1. 读取项目 DESIGN.md（若不存在，先按 `Overview / Colors / Typography / Layout / Elevation / Shapes / Motion / Components / Do's and Don'ts` 建一份最小 DESIGN.md，并跑 `npx @google/design.md lint DESIGN.md` 校验 WCAG AA 4.5:1 对比度）。
2. 开屏决策：如果是控制台/工具/文档/新闻类界面，严禁做 100vh 营销 Hero，直接进工作区；如果是落地页，放弃左右 50/50 分栏与底部 3-4 栏 KPI 数据条，采用全宽排版或顶边出血视觉（y=0）。
3. 排版约束：最多 2 套字体，数字对比列用 `font-variant-numeric: tabular-nums`；正文最多 3 档字号，首屏无 <13px 小字，标签用 Sentence Case。
4. 禁止以下 AI 塑料味模式：
   - 标题上方的 eyebrow/kicker 小标签与非交互装饰胶囊 badge
   - 假 `01 / 02` 编号、假 `LIVE` 状态点、卡片套卡片边框
   - 按钮墙（每个内容区块最多 1 个主 CTA，选项切换用 Tabs/Segmented/Radio）
   - `transition: all`（必须显式指定 `transform`/`opacity`/`clip-path`，时长 140–240ms，缓动 `cubic-bezier(0.22, 1, 0.36, 1)`，且适配 `prefers-reduced-motion`）
5. 交付前必须启动本地服务，验证桌面首屏、桌面下方滚动区块与 390x844 移动端视图无横向溢出、热区 >= 48x48px、文字无遮挡后才汇报完成。
```

- **适用场景与改写注意事项**：
  - `enhance-prompt` 特别适合先把“帮我做个登录页/后台”之类一句话需求扩写成 `DESIGN SYSTEM (REQUIRED) + Page Structure` 再发给生成工具；修改已有页面时务必加上 `This is a targeted edit. Make only this change while preserving all existing elements.` 防止 AI 顺手重排全页。

---

### 4.2 反 AI 塑料味高星社区技能矩阵（`Anti UI Slop` / `Hallmark` / `Taste Skill` / `use-ui-libraries`）

- **作者与原推链接**：
  - Dionis [@Dionisselamii](https://x.com/Dionisselamii/status/2126253798230224990)（推荐 `Anti UI Slop` [`uizze.com`](https://uizze.com/)、`ThinkUI` [`thinkui.xyz`](https://thinkui.xyz/)、`Taste Skill`、`Emil Design Engineering`、Vercel Web Design Guidelines）
  - 高山 [@GaoShanZkk](https://x.com/GaoShanZkk/status/2128040860269076676)（10 个累计高星设计 Skills，含 `Hallmark`、`UI UX Pro Max`、`Taste Skill`、`Jakub's Skills`、`AI Website Cloner` 等）
  - 阿零 [@awe0_io](https://x.com/awe0_io/status/2124352834263195791)（`cruzedevelopment/use-ui-libraries`）
  - 向阳乔木 [@vista8](https://x.com/vista8/status/2128019574188896613)（Mac/iOS App 常用提示词 AI 总结——*注：该原推内容以“文字转图”合成图片形式发布，本地抓取仅保存推文文本，未提取图片中的具体提示词清单，如需查看请点击原推链接*）
- **设计原理**：
  - **`use-ui-libraries`**（[`cruzedevelopment/use-ui-libraries`](https://github.com/cruzedevelopment/use-ui-libraries)）：强制在视觉设计 Skill 之前执行一条硬规则——**禁止从零手写标准基础组件**（按钮、弹窗、下拉、表单、表格、Toast、AI 对话框等），先检查项目已有库（`shadcn/ui`、MUI、Ant Design、Radix）或组件注册表（Magic UI、Aceternity UI、Origin UI、21st.dev、AI SDK Elements），通过 CLI 安装后在其源码上改主题，而非重新造轮子。
  - **`Nutlope/hallmark`**（[`Nutlope/hallmark`](https://github.com/Nutlope/hallmark)）：将审美检查分成 **Floor（底线，对比度/焦点/`reduced-motion`/不编造数据/移动端不崩，不通过严禁交付）**、**Reflex（模型惯性：眉标、胶囊、单色高亮词、千篇一律页尾订阅框，需有理由才能豁免）**、**Finish（细节打磨）** 三级门禁，并先单独渲染评审 Hero 再往下写整页，最后由新上下文 Subagent 过 `sloplint.mjs --render`。
  - **`Leonxlnx/taste-skill`**（[`Leonxlnx/taste-skill`](https://github.com/Leonxlnx/taste-skill)）：按业务类型（`software`/`gaming`/`tech`/`product`/`service`/`place`）分流；**规定 WebGL/Shader 与滚动炫技只允许出现在 `software`/`tech`/`gaming` 页面且最多 4 个 WebGL 上下文**，咖啡店/服务/实体店保持真实摄影（Wikimedia Commons 授权库，禁用模型盲猜 URL）+ 克制排版。
  - **`emilkowalski/skills`**（[`emilkowalski/skills`](https://github.com/emilkowalski/skills)）：特别包含 **`learn-taste`**（会话结束时收集你每次手动修改或纠正的审美点，自动沉淀成带原因的规则写入 `DESIGN.md`）以及 **`break-ui`**（用超长姓名、单字名、超大数值、空列表做最坏情况压测）。

```text
# 实用组合 Prompt：先库后定制 + 极端数据压测 + 会话味觉沉淀
请按以下工程纪律实现或优化界面：
1. 组件复用优先（use-ui-libraries 原则）：先检查 package.json 已有组件库（如 shadcn/ui、Radix、Magic UI 等），严禁手搓基础弹窗/下拉/Toast/表单，优先用 CLI 安装或复用现成原语后再按 DESIGN.md 定制样式。
2. 业务克制（Taste Skill 原则）：仅技术/游戏/软件类界面才允许使用 WebGL/Shader 效果（且控制 WebGL 上下文数量并配静态降级）；实用型工具或信息页面保持扁平清晰与摄影/真实界面优先。
3. 最坏情况压测（break-ui）：完成布局后，用超长用户名、单字符、空列表、百万级数字与移动端 390px 宽度做极限填充检查，确认无溢出、无布局偏移（CLS）。
4. 味觉沉淀（learn-taste）：本轮我所有修正过你的视觉细节（间距、圆角、阴影、动效曲线），请在收尾时提炼成「规则 + 原因」询问是否追加写入 DESIGN.md。
```

---

### 4.3 逐帧动画、液态玻璃与转场复刻工作流 Prompt

- **作者与原推链接**：
  - Kaiju [@kaijucode](https://x.com/kaijucode/status/2128529556478771672)（《Top 15 Gemini 4 Neon Animation Tricks: Self-Reviewing Renders and Frame-Perfect Timing》）
  - Miles Ma [@miles_mazy](https://x.com/miles_mazy/status/2126918076578885771)（推荐 [`NiazMorshed2007/reanimate`](https://github.com/NiazMorshed2007/reanimate) & [`LottieFiles/motion-design-skill`](https://github.com/LottieFiles/motion-design-skill)）
  - Florence [@flxrnc](https://x.com/flxrnc/status/2125681086722097551)（推荐 [`JDhruv14/line-art-animation`](https://github.com/JDhruv14/line-art-animation) 等，注：其余 14 个仓库未在推文截取文本中完整展开）
  - 不叫韦恩 [@VaneAILab](https://x.com/VaneAILab/status/2128352946853429381)、[转场复刻](https://x.com/VaneAILab/status/2127992134880141770)、[视频逐帧拆解](https://x.com/VaneAILab/status/2126145596306452562)
  - Leo [@double_burger_2](https://x.com/double_burger_2/status/2127239413810000052)（[`Transitions.dev`](https://transitions.dev/) / [`Jakubantalik/transitions.dev`](https://github.com/Jakubantalik/transitions.dev)）

- **设计原理**：
  1. **为什么模型复刻动效总说“很丝滑”实际却卡顿？** `@kaijucode` 揭露了一项关键机制：**Gemini 默认按 `1 FPS` 抽帧看视频**！60 FPS 动画里的弹簧过冲（overshoot）、2 帧闪光或卡顿根本落不到采样点上。解决办法是在审查调用时把视频采样调到 **`10 FPS` + `low` 媒体分辨率**（15 秒视频 10 fps 低分仅 `150 × 66 = 9,900 tokens ≈ $0.0297`，审 3 轮仅 `$0.089`），就能看见每一帧的缓动与回弹。
  2. **6 节点渲染环 + `keys.json` 帧驱动解耦**：`You → @director (keys.json + Zod schema) → [@render → @watch (10fps) → @timing → @easing → @squash → @rerender (上限 3 轮)]`。所有时长、延迟、曲线必须写在 `keys.json` 中以帧号计，**禁止硬编码时间进组件**。
  3. **`reanimate` 逆向工程闭环**：通过 Playwright 虚拟时钟（`--clock virtual`）+ `Math.random` 固定种子 + WebGL/WebGPU/Canvas2D 底层 GPU 调用追踪（`--gl`），提取每个元素/Uniform 的真实变化曲线与 `easing.ts` 拟合参数，然后边写边录屏逐帧对比（`compare.ts`），把对齐门槛分成 3 档：动作一致（时间误差 ≤ 80ms）、像素级精确（均值误差 ≤ 2%）、保留骨架换皮。
  4. **性能雷区提示（源自 `Transitions.dev`）**：绝对避免在滤镜链（如位移/模糊效果）内部对 `mask-position` 做动画——这会强迫 CPU 每帧重绘并重算整条滤镜链；应静态绘制层，用同色遮罩层做 `transform` 平移替代，只走 GPU 合成通道。

#### 可直接复制的动效规划、复刻与液态玻璃工程 Prompt

> **本地数据边界说明**：`@VaneAILab` 三条推文的原提示词位于推文评论区，本地知识库未抓取评论区文本；下方「液态玻璃与动效逐帧复刻 Prompt」严格基于已读的 `@kaijucode` 6 节点闭环、`reanimate` 逐帧核验规范、`Atmospheric Glass DESIGN.md` 物理参数（`blur(20px/40px)` + `1px` 折光边）及 `apple-design-skill` 液态玻璃规范（仅限悬浮功能层，不可压内容层）组合编排，可直接用于 Gemini 4 Neon / Antigravity / Claude Code。

```text
# 模板 1：Gemini 4 Neon 动效导演 + 6 节点自检流水线 Prompt（提炼自 @kaijucode）
请作为动效导演与渲染管线，为以下需求生成高帧率动画并跑通「生成 → 抽帧自检 → 重渲」闭环：

[需求简述]：...

必须遵守以下工程规范：
1. 先输出 `keys.json`（定义 fps: 60、durationInFrames、每个 beat 的精确起止帧 f、属性与 easing 曲线、接触帧 contact）及文案/颜色的独立 Schema（如 Zod），代码严禁硬编码时间数值与文案。
2. 全程严格帧驱动（frame-driven，基于帧号计算而非墙钟计时），所有粒子/随机抖动必须使用固定种子（seeded random）。
3. 撞击与接触帧必须配合 @squash 挤压拉伸，所有关键帧必须明确指定缓动曲线（禁止匀速 linear 机械感）。
4. 渲染预览视频后，以高采样率（至少 10 fps 逐帧检查）回看渲染结果，重点核查节拍错位、弹簧回弹过冲、首尾衔接与抖动；发现偏差直接修改 `keys.json` 参数并重渲，最多循环修复 3 轮（cap at 3）防止无限微调，最后输出成片与 `review.md` 修改记录。
```

```text
# 模板 2：基于 `reanimate` 技能的逐帧动画复刻 Prompt（来自 NiazMorshed2007/reanimate README）
# 前置安装：npx skills add NiazMorshed2007/reanimate -g

/reanimate the hero entrance on https://example.com, into components/Hero.tsx
/reanimate this loader, 0:03 to 0:05 of ~/Downloads/loader.mov
/reanimate the card hover in this gif, match it exactly
/reanimate the logo marquee from https://example.com, with our logos and pause on hover

# 对齐等级控制词（加在句子末尾）：
# - 默认（"clone this animation"）：对齐触发时机、先后序、stagger、80ms 内时序、缓动族、位移距离
# - 像素级（"match it exactly" / "pixel-perfect"）：同时对齐字体、尺寸、色值、间距，平均像素误差 <= 2%
```

```text
# 模板 3：液态玻璃小交互 & 参考视频逐帧学习复刻 Prompt（综合 @VaneAILab 思路 + Atmospheric Glass & apple-design 规范）
请帮我逐帧拆解我提供的参考动画/录屏，并在前端项目中 1:1 复刻其液态玻璃微交互与转场：

1. 逐帧拆解规范（先出 Spec 再写代码）：
   - 按关键帧列出每个交互状态的起止时间（ms / 帧）、位移/缩放/模糊/透明度变化、缓动曲线（spring 刚度/阻尼或 cubic-bezier）与触发时机。
2. 液态玻璃光学与材质约束（参考 Atmospheric Glass & Apple Liquid Glass）：
   - 仅将玻璃/模糊材质用于悬浮功能层（导航条、工具栏、弹窗、悬浮控制组），不要压在正文内容卡片上。
   - 分层堆叠：标准浮层 `backdrop-filter: blur(20px)` + `rgba(255,255,255,0.1)`；高阶弹窗 `blur(40px)` + `rgba(255,255,255,0.2)`；保留 `1px solid rgba(255,255,255,0.2)` 折光边框与左上内高光；文字在玻璃上提高一档字重以保证可读性。
3. 合成器性能红线：
   - 只对 `transform`、`opacity`、`clip-path` 做动画；禁止 `transition: all`，禁止在滤镜层内对 `mask-position` 或模糊半径做每帧重绘动画，并补全 `@media (prefers-reduced-motion: reduce)` 降级。
4. 自检闭环：
   - 实现后用无头浏览器录制相同指针轨迹/点击操作下的对比视频或关键帧截图，对比原片节拍与缓动过冲，修正误差后再交付。
```

```text
# 模板 4：`LottieFiles/motion-design-skill` 常用 Prompt 示例
# 前置安装：npx skills add LottieFiles/motion-design-skill

Add a playful entrance animation to these card components
Create a loading -> success -> error state transition for this form submit button
Choreograph the entrance sequence for this dashboard — hero chart first, then stats cards, then sidebar
Review my animation code and suggest improvements based on motion design principles
```

---

## 模块五：游戏打击感与 3D 微信小游戏开发施工术语（替代模糊指令）

### 5.1 诺鸭船长 6 块大作级游戏手感和稳帧实战术语

- **作者与原推链接**：诺鸭船长3 [@noahduck283](https://x.com/noahduck283/status/2127948342420492335)
- **设计原理**：
  - 永远不要对 AI 说“把打击感做爽一点”“手感丝滑一点”“更好玩一点”——这些词在代码里没有对应变量。必须把成熟商业大作的底层工程术语直接拆成 6 块“可点菜”的施工规格，模型才能精准落成 `hitstopFrames`、状态机缓冲队列、对象池和固定物理步长。

#### 6 块施工术语对照与直接可复制 Prompt 模板

```text
禁止笼统形容“手感好、爽、丝滑”。请严格按以下 6 块大作实战术语为本游戏建立/升级手感与稳帧系统：

【1. 打击感系统（参考《只狼》/《怪物猎人》）】
- 分级顿帧（Hitstop）：轻击命中顿帧 2 帧、重击命中顿帧 6 帧、终结技触发微推镜头 + 顿帧，仅冻结相关动作/计时器而不冻死全局 UI 动画。
- 受击反馈：受击瞬间触发短时闪白（Hit Flash）+ 基于攻击方向的击退向量（Directional Knockback）。
- 视听冲击：施加衰减型镜头微震（Camera Trauma Shake）与方向性粒子碎块；音效上叠加「低频肉感底音 + 高频脆响」，重击命中前半拍短暂压低背景音乐（Audio Ducking）制造留白感。

【2. 操作丝滑度（参考《蔚蓝》/《空洞骑士》）】
- 土狼时间（Coyote Time）：离开平台边缘后的宽容窗口（如 80–120ms）内依然允许触发跳跃。
- 输入预存（Input Buffering）：落地前或动作硬直结束前的提前按键存入缓冲队列，状态就绪后立即响应不吞键。
- 松键变速跳（Variable Jump Height）：按住跳跃获得满高度，提前松键立即削减上升速度/增大下坠重力。
- 运动惯性：区分起步加速与转向惯性/摩擦曲线，杜绝生硬的线性开关式位移。

【3. 爽感阶梯（参考《吸血鬼幸存者》/《黑帝斯》）】
- 视听阶梯反馈：连续拾取道具/经验时触发音高阶梯上行（Pitch Escalation）；高连击阶段为 BGM 叠加额外鼓点层。
- 波浪刷怪节奏：严格编排「紧张堆压 → 爆发清屏 → 短暂喘息」三拍波浪曲线，避免匀速平铺。
- 局内构筑循环：设计局内三选一流派构筑（Roguelite Build Choices）驱动复玩欲望。

【4. 暗箱偏袒机制（参考《DOOM》/《马里奥赛车》/《生化危机4》）】
- 偏袒玩家的判定框：主角受击判定框（Hurtbox）略小于视觉模型，武器/子弹攻击判定框（Hitbox）略大于视觉表现。
- 残血保护与动态调节：最后一点血量触发短时锁血容错保护；连续死亡时在后台微调刷怪强度或提升回血/强化掉落概率（Dynamic Difficulty Adjustment）。

【5. 紧张感与节奏减法（参考《荒野大镖客》/《英雄联盟》）】
- 克制提示：用来袭方向屏幕边缘渐亮指示代替刺眼的全屏红屏；濒死或重伤受击时对 BGM 施加短暂低通滤波闷半拍（Low-pass Filter）。
- 情绪控制组件：按玩法加入过热条或慢动作轮盘等节奏杠杆。
- 不抢操控原则：任何提示/拾取升级优先用角色原地特效 + 角落小横幅，严禁频繁全屏弹窗打断玩家操作心流。

【6. 网页与手机端稳帧基线（2D/3D 通用）】
- 预热防卡顿：在标题页/加载期分帧预热 Shader 编译（Shader Warm-up）与 WebAudio 音视频解码，杜绝首战掉帧。
- 零 GC 分配：子弹、碎块、伤害飘字全部纳入对象池（Object Pool），高频同质几何使用 InstancedMesh 并写死最大实例上限。
- 固定步长与降级：物理/逻辑采用固定时间步长（Fixed Timestep）配合渲染插值（Render Interpolation）治好 120Hz 高刷屏抖动；内置高/中/低三档自动画质降级策略。
```

- **适用场景与改写注意事项**：
  - 并非所有游戏都要全选 6 块——比如 3D 跑酷/休闲小游戏只需重点摘取第 1、2、4、6 块；肉鸽割草重点用第 1、3、4、6 块。每次发给 Agent 时勾选当前版本最缺的 2–3 块即可。

---

### 5.2 `dsh-game-studio` 3D 微信小游戏全流程与立项 / 胶囊验帧 Prompt

- **作者与原推链接**：Fini.Yang [@FiniYang](https://x.com/FiniYang/status/2123725927414972793)
- **开源仓库与在线试玩**：[`ZSeven-W/dsh-game-studio`](https://github.com/ZSeven-W/dsh-game-studio)（支持 DSH / Codex / Claude Code / Antigravity / Grok CLI）· [Live Demo Game Wall](https://finiking.github.io/dsh-games/wall/)
- **设计原理与微信小游戏关键红线**：
  - 个人无内购纯中文名免版号走 IAA 流量主，主包大小必须死守 **< 4.00 MB**，并一次性避开真机五大坑：**`WASubContext` 沙箱遮蔽、`GameGlobal` 注入与 `weapp-adapter.js` 适配、单 WebGL 上下文上限、右上角微信胶囊按钮遮挡、iPhone 静音拨片无声（`obeyMuteSwitch: false` + WebAudio PCM）**。
  - 通过 MCP 工具把“生成 → 自动试玩（`__gameState()` / `__autoplay` / `platform: "wechat"` 胶囊模拟器验帧）→ 美术替换 → 导出打包 → 上传体验版”闭环在一套工具里。
  - **本地数据边界如实注明**：原推文中提到的“果冻按钮提示词”及部分公众号完整配图长文未全部抓入本地 `classified_bookmarks.json` 与 `sources/*.md`（本地仅含 5 段式摘要与完整仓库 README）。下文提供的立项、美术替换、胶囊验帧与导出 Prompt 均严格依据 `dsh-game-studio` README 与 `FiniYang` 摘要中已确认的真实工具名与参数编写；若需为小游戏按钮追加果冻 Q 弹动效，可叠加第 5.1 节与第 4.3 节 `@squash` / 弹簧缓动参数实现。

#### 可直接复制：`dsh-game-studio` 安装与全流程 Prompt

```bash
# 独立 MCP 插件安装（Antigravity / Codex / Claude Code / 全平台）
git clone https://github.com/ZSeven-W/dsh-game-studio.git
cd dsh-game-studio
npm install
npm run setup:all     # 或单装 Antigravity: npm run setup:agy
npm run doctor
```

```text
# 1. 一句话立项（3D 体素 / 2D 模板）与微信小游戏基线约束
帮我用 dsh-game-studio 创建一个 3D 体素小游戏（或 2D 小游戏）：
“[填入核心玩法，例如：一只小骑士在城堡里收集金币并躲避骷髅；60秒内收集20枚金币获胜]”

请同时满足以下微信小游戏基线（若目标是微信小游戏）：
- 避开右上角胶囊区域（safe-area 留白，不遮挡 HUD 关键按钮与计分板）
- 仅使用单 WebGL 上下文并控制总资产，确保最终导出主包严格 < 4.00 MB
- iOS 音频设置 obeyMuteSwitch: false，优先兼容 WebAudio PCM，避免静音拨片导致无声
- 按规范暴露 `window.__gameState()`（与非方向键玩法所需的 `window.__autoplay(state)`）以便自动试玩验收
```

```text
# 2. 美术替换与单文件导出指令（来自 README Quick start）
Generate 2 new pieces of art for the hero with AI; I'll pick in the sidebar.
# 或附参考图后：
Follow the picture I attached for the hero's look.
# 导出离线单文件 HTML：
Export it as a single HTML file.
```

```text
# 3. 微信胶囊模拟器验帧 + 打包导出 + 上传体验版闭环指令
请调用 `game_studio_playtest` 传入 `platform: "wechat"` 对当前游戏进行真机模拟自动试玩与胶囊遮挡验收（若同时发布 TapTap H5 可加测 `platform: "taptap"` 验证灵动岛与 `y=88..115pt` 胶囊区域及 iOS 双端触摸事件）：
- 汇报完整阶段切换、最高分、生命值、实际 FPS（目标 60FPS）、脚本报错（目标 0 报错）与带胶囊区域的关键帧截图。
- 验收全部通过后，调用 `game_studio_export_wechat` 生成 `< 4.00 MB` 的 `wx-minigame/` 微信小游戏工程（自动注入 `GameGlobal` 反遮蔽、`weapp-adapter.js`、SVG 转 PNG 栅格化与 `WECHAT_SUBMISSION_DRAFT.md` 提审草稿），核查黑底启动页、CADPA 8+ 适龄徽章与 11 张带胶囊真机截图清单。
- 确认无误后调用 `game_studio_upload_wechat` 上传微信体验版。
```

---

### 5.3 Three.js / 全引擎游戏工作室级调度 Prompt（来自 `@double_burger_2` 书签库）

- **作者与原推链接**：Leo [@double_burger_2](https://x.com/double_burger_2/status/2128762823241277481)
- **核心配套开源仓库**：
  - [`majidmanzarpour/threejs-game-skills`](https://github.com/majidmanzarpour/threejs-game-skills)（10 套 Three.js 专业 Skill：Gameplay、AAA Graphics、AAA VFX、UI、3D/Image/Audio 生成、Debug/Profiler、QA/Release）
  - [`Donchitos/Claude-Code-Game-Studios`](https://github.com/Donchitos/Claude-Code-Game-Studios)（49 个岗位 Agent + 75 套流程 Skill，`/prototype` 一句话问答立项并写 `design/game-brief.md`）
  - [`gamedev-skills/awesome-gamedev-agent-skills`](https://github.com/gamedev-skills/awesome-gamedev-agent-skills)（79 个 Skill 覆盖 12 引擎，自动 Router 匹配）
  - [`htdt/godogen`](https://github.com/htdt/godogen)（`engine-guide` 选型避坑 + `asset-gen` 资产生成）

```bash
# Antigravity 一键安装 Three.js 10 套专业游戏开发 Skill
npx skills add majidmanzarpour/threejs-game-skills --skill '*' -a antigravity -g -y
```

```text
# 场景 A：从零创建高质量 Three.js 网页 3D 游戏（来自 threejs-game-skills README）
Use threejs-game-director to build a premium futuristic tower defense game from scratch.
Automatically use the relevant gameplay, graphics, VFX, UI, asset generation, audio, debug,
and QA skills. Build a playable loop first, then iterate until it passes browser,
mobile, visual, UI, performance, and release checks.

# 场景 B：把粗糙原型升级为 3A 质感画面与特效（来自 threejs-game-skills README）
Use threejs-game-director to upgrade this Three.js game from prototype visuals to
premium browser-game quality. Use the AAA graphics, AAA VFX, UI, image, 3D, audio, debug,
and QA skills as needed. Include the visual scorecard and evidence from active-play
screenshots.

# 场景 C：专项升级战斗特效（DepthTexture 软粒子 + 选择性 HDR Bloom + 5 拍编排）
Use threejs-aaa-vfx-builder to upgrade this game's spells, weapons, and impact effects
with distinct 3D silhouettes, anticipation -> impact -> aftermath choreography,
depth-softened particles, selective HDR bloom, and motion verification.

# 场景 D：排查黑屏/报错/性能并完成发布验收
Use threejs-game-director to debug and finish this Three.js game. First get it running,
then improve gameplay feel, UI, graphics, performance, and release verification until
the remaining risks are explicit.
```

---

## 模块六：AI 导演、音视频与多模态提示词

### 6.1 `OmniAiLab AI Director`：影视级全流程决策调度系统

- **作者与原推链接**：阿零 [@awe0_io](https://x.com/awe0_io/status/2129102426515116086)
- **开源仓库与手册**：[`tomatoparkdao/omniailab-ai-director`](https://github.com/tomatoparkdao/omniailab-ai-director) · [操作手册（飞书）](https://zcn03zgas1zl.feishu.cn/wiki/P2fhwADXvil24UkNkDCcw1x2nbA)
- **设计原理（核心壁垒拆解）**：
  - **为什么好导演不直接生成视频？** `omniailab-ai-director` 先经过“第 0 步定作品形态（说不清时只问 3 个问题收敛，不硬猜）→ 选导演风格（20 位导演六维推理 + 必须写明与相邻导演差异的「反例纪律」）→ 宣传片双通道分流（真人实景走 **MiniMax H3 生成通道**，真实产品界面走 **157 张动效卡代码渲染通道**）→ `P0` 到 `P6` 影视工业全管线（P0A 十项解析与全片情绪曲线图 → P1 摄影色彩与声音圣经 → P2 角色/道具母板 → P3 场景色卡 → P4 站位基线与首帧 → P5 视频提示词 → P6 剪辑导出）”。
  - **提炼自 `PROMPT-DOCTRINE` 与通用铁律的 8 条提示词写作黄金法则**：
    1. **16 段固定块序 + 末段「正向锁定」**：说画面里**有什么**，不说“不要什么”。
    2. **把难的东西放进静帧（Plate/首帧）**：镜头性格、曝光与暗部压制、画面内文字全部在首帧定死；**颜色在提示词里定调，不在后期硬调**。
    3. **几何绑画框不绑物件**，道具尺度用**「数值 + 关系」**描述，可数事件必须给可见物理证据。
    4. **「新状态 = 新资产，绝不覆盖」**：角色换装/受伤/变异新建 `@char_` / `@loc_` / `@prop_` / `@staging_` 资产，保留原始底片；角色表先出特写定身份再出全身。
    5. **跨镜站位坐标冻结（`BLOCKING`）**：多人场景先建立坐标、朝向、间距（≥ 0.35m）基线，换镜时未移动角色字段直接 `locked` 继承，防止穿帮漂移。
    6. **中文字形硬路由**：凡出现中文文字（招牌/海报/封面/故事板整板），生图首选 **`image2.5`**，不要盲用其它通用文生图模型。
    7. **修订提示词必须从当前有效事实重新编译**：严禁在旧稿末尾打“不要刚才那个XXX”的否定补丁。
    8. **表演 + 情绪前置**：写视频提示词前先将表演（行为/目标/障碍）与情绪（命题/节拍/眼神落点）编译到位，再合成为运镜与物理描述。

```text
# 复用 OmniAiLab AI Director 思维的通用多镜视频/分镜调度 Prompt
请作为影视级 AI 导演系统，严格按以下规则协助我推进短片/分镜制作，每次只推进当前需要确认的一个阶段，未获我回复「确认/继续」前不得跳步：

1. [第 0 步 · 定形态与通道] 先判定作品属于「剧情片 / 动画混合 / 纪录片 / 生成式宣传片 / 真实界面代码渲染演示」哪一类。如果我没说清，只问 3 个可点选的关键问题收敛（投放在哪、是否含真人实景、核心交付故事还是卖点）；若有真实产品界面需 1:1 还原，明确建议走代码渲染通道而非视频生成抽卡。
2. [定导演与视觉锁定] 给出 2–3 个适配本片类型的导演/美学参考方向（附各自可见画面特征与「反例边界」避免混搭冲突）。确认后生成全片复用的「全片风格锁定」前缀（统一画幅、镜头视场角家族、光线公式与色彩基准）。
3. [资产与站位先行] 先建角色/场景/道具成对文本+图像锚点资产（新状态建新资产，不覆盖原版）；多人或连续镜头先锁场景站位坐标（@staging_）与未变角色冻结状态，再出分镜首帧（把曝光、暗调、画面内文字全部锁死在首帧静图）。
4. [正向编译单镜视频提示词] 写单镜视频提示词时，拆成「全片风格锁定 + 首帧锚点 + 表演行为与情绪节拍 + 空间站位与光学运镜 + 物理连续性 + 声音包络 + 末段正向锁定」；全程只写「画面中有什么」，出现修订时从有效事实重新编译，不在旧提示词后贴否定式补丁。
```

---

### 6.2 Google 官方 `Nano Banana`（图像）与 `Veo 3.1`（视频）黄金提示公式

- **来源文档**：
  - [Ultimate prompting guide for Nano Banana | Google Cloud Blog](https://cloud.google.com/blog/products/ai-machine-learning/ultimate-prompting-guide-for-nano-banana)（由 [@67bruh67](https://x.com/67bruh67/status/2128790162385895889) 推荐）
  - [Ultimate prompting guide for Veo 3.1 | Google Cloud Blog](https://cloud.google.com/blog/products/ai-machine-learning/ultimate-prompting-guide-for-veo-3-1)

#### A. Nano Banana（Nano Banana 2 / Gemini 3.1 Flash Image & Nano Banana Pro / Gemini 3 Pro Image）公式

- **核心规格与原则**：支持最多 **14 张参考图**混合、1K/2K/4K 及 0.5K（Nano Banana 2）、多比例（1:1 到 21:9/8:1）；**以强动词开头、使用正向描述（`"empty street"` 代替 `"no cars"`）、使用电影摄影术语控光与焦段、文字渲染加引号且可先对话生成文案再出图**。

```text
# 公式 1：无参考图叙事文生图
[Subject] + [Action] + [Location/context] + [Composition] + [Style]

# 官方示例：
A striking fashion model wearing a tailored brown dress, sleek boots, and holding a structured handbag. Posing with a confident, statuesque stance, slightly turned. A seamless, deep cherry red studio backdrop. Medium-full shot, center-framed. Fashion magazine style editorial, shot on medium-format analog film, pronounced grain, high saturation, cinematic lighting effect.

# 公式 2：多图参考合成（角色一致性/草图转 3D 渲染，最多支持 14 张图）
[Reference images] + [Relationship instruction] + [New scenario]

# 官方示例：
Using the attached napkin sketch as the structure and the attached fabric sample as the texture, transform this into a high-fidelity 3D armchair render. Place it in a sun-drenched, minimalist living room.

# 公式 3：实时联网搜索可视化（Nano Banana 2）
[Source/Search request] + [Analytical task] + [Visual translation]

# 官方示例：
Search for current weather and date in San Francisco. Analytically, use this data to modify the scene (e.g., if raining, make it look grey and rainy). Visualize this in a miniature city-in-a-cup concept embedded within a realistic, modern smartphone UI.

# 公式 4：精准文字排版出图（先用引号包住精确文字，并指明字体风格）
... Next to the product, render three lines of text with the following exact styling:
For the top line, the word "GLOW" in a flowing, elegant Brush Script font.
For the middle line, the text "10% OFF" in a heavy, blocky Impact font.
For the bottom line, the text "Your First Order" in a thin, minimalist Century Gothic font.

# 创意总监 4 维加料词库（按需拼接到 Style 段）：
- 灯光：three-point softbox setup / Chiaroscuro lighting with harsh, high contrast / Golden hour backlighting creating long shadows
- 机型与镜头：shot on GoPro / Fujifilm camera / disposable camera flash / low-angle shot with shallow depth of field (f/1.8) / wide-angle lens / macro lens
- 调色与胶片：as if on 1980s color film, slightly grainy / Cinematic color grading with muted teal tones
- 实体材质：navy blue tweed / ornate elven plate armor etched with silver leaf patterns / minimalist ceramic coffee mug
```

#### B. Veo 3.1 视频导演公式与 3 大多镜工作流

```text
# 核心 5 段式公式：
[Cinematography] + [Subject] + [Action] + [Context] + [Style & Ambiance]

# 官方示例（含声场与景深控制）：
Close-up with very shallow depth of field, a young woman's face, looking out a bus window at the passing city lights with her reflection faintly visible on the glass, inside a bus at night during a rainstorm, melancholic mood with cool blue tones, moody, cinematic.

# 声场导演术（直接写入提示词控制同步音轨）：
- 对白：A woman says, "We have to leave now."
- 音效：SFX: thunder cracks in the distance.
- 环境音：Ambient noise: the quiet hum of a starship bridge.
- 负向排错原则：写 "a desolate landscape with no buildings or roads"，不写含糊的 "no man-made structures"。

# 高级工作流 1：First and Last Frame（Nano Banana 生成首尾帧 + Veo 3.1 无缝运镜过渡）
The camera performs a smooth 180-degree arc shot, starting with the front-facing view of the singer and circling around her to seamlessly end on the POV shot from behind her on stage. The singer sings "when you look me in the eyes, I can see a million stars."

# 高级工作流 2：Ingredients to Video（角色+场景参考图锁定多镜对话一致性）
Using the provided images for the detective, the woman, and the office setting, create a medium shot of the detective behind his desk. He looks up at the woman and says in a weary voice, "Of all the offices in this town, you had to walk into mine."

# 高级工作流 3：Timestamp Prompting（单条 Prompt 精确切分多镜头 8 秒叙事）
[00:00-00:02] Medium shot from behind a young female explorer with a leather satchel and messy brown hair in a ponytail, as she pushes aside a large jungle vine to reveal a hidden path.
[00:02-00:04] Reverse shot of the explorer's freckled face, her expression filled with awe as she gazes upon ancient, moss-covered ruins in the background. SFX: The rustle of dense leaves, distant exotic bird calls.
[00:04-00:06] Tracking shot following the explorer as she steps into the clearing and runs her hand over the intricate carvings on a crumbling stone wall. Emotion: Wonder and reverence.
[00:06-00:08] Wide, high-angle crane shot, revealing the lone explorer standing small in the center of the vast, forgotten temple complex, half-swallowed by the jungle. SFX: A swelling, gentle orchestral score begins to play.
```

---

### 6.3 `huashu-motion` / `video-shotcraft` / `Gemini Omni` 产品发布片提示词实操

- **作者与原推链接**：
  - Florence [@flxrnc](https://x.com/flxrnc/status/2124231511499026436)（[`alchaincyf/huashu-motion`](https://github.com/alchaincyf/huashu-motion)）
  - Leo [@double_burger_2](https://x.com/double_burger_2/status/2127239413810000052)（[`Vincentwei1021/video-shotcraft`](https://github.com/Vincentwei1021/video-shotcraft)、[`bangtutorial/bang-motion`](https://github.com/bangtutorial/bang-motion)、[`heygen-com/hyperframes`](https://github.com/heygen-com/hyperframes)、[`google-gemini/gemini-skills`](https://github.com/google-gemini/gemini-skills)）
  - Mobo [@Pei33f](https://x.com/Pei33f/status/2126524701841244386)（Antigravity + `gemini-omni-1.2-flash` / Google Flow 电影感 MV——*本地数据边界说明：该条推文原文在 `1. API 直连（gemini-omni-1.2-flash）` 处截断，且外链 `https://flow.google.com/` 仅抓取到登录门户页，故未能提取其完整的 MV Prompt 正文；以下补充 `gemini-skills` 与 `gemini-api-cli` 中已实测存在的 `gemini-omni-1.2-flash` 真实命令行参数与规格供参考*）

- **设计原理（防止把 AI 视频做成廉价 PPT）**：
  - **`huashu-motion` 实战经验**：要么第一句话给足**规格、对比角度、独立 90 分评审门槛、视觉隐喻要求**；要么由 Agent 先给出 3 个结构方案选 1 个，再用“指着画面哪一帧怎么改”做导演级精细迭代（支持先用 ABC 记谱法本机写谱合拍，再按拍切镜）。
  - **`bang-motion` 反 PPT 硬检规则**：禁止用 3 个以上 `<section>` 淡入淡出切场（必须靠世界/摄像机运动切换镜头）；每幕文字节点最多 2 级（主大字 + 1 个世界标签，禁止 eyebrow + title + body + badge 堆砌）；禁止只用 Ken Burns 缩放充当运动；禁止“标题放大左滑出 + 三张并列卡片 + 打字机搜索框 + Logo/CTA”固定套路。
  - **`video-shotcraft` 导演法则**：真实产品页面必须起本地服务器截图做 2x 纹理和 `layout.json` 坐标表，视觉 tokens 必须从产品自身生长；单镜头只讲一个动效，信息落定后品牌字标强制 **hold ≥ 1s** 给观众呼吸感，不可一味快切。

#### 可直接复制的产品宣传片 & `gemini-omni-1.2-flash` 实战模板

```text
# 1. `huashu-motion` 高水准「一次给足需求」产品发布片 Prompt（改写自作者 Claude Duet 实测原话）
# 前置安装：npx skills add alchaincyf/huashu-motion

[产品/事件背景] 刚刚发布了 [产品名]，我希望你充分调研信息后，帮我制作以下版本视频 /huashu-motion：
- 版本一：16:9 英文版，30 秒以内
- 版本二：16:9 中文版，除品牌专有名词外主要界面与元素均为中文，30 秒以内

核心必须视觉化呈现以下 3 点（用更多的动效、真实产品截图和视觉隐喻去表达，不要堆砌过多字幕与PPT式列表）：
1. [核心差异/痛点对比：它和传统方案的本质区别]
2. [使用门槛/接入方式]
3. [产品在当前生态中的独特位置]

制作硬要求：
- 开场禁止平铺文字或“标题+三卡片”模板，用强视觉隐喻或快切钩子起势，重要信息落定后留 >=1 秒呼吸停顿。
- 写完先自检节奏与音乐鼓点对齐，再由独立评审维度按 90 分标准打分，未达 90 分继续修改后再交付给我；交付后打开可视化编辑器方便我按帧指出微调点。
```

```bash
# 2. 调用 `gemini-omni-1.2-flash`（来自 google-gemini/gemini-skills & gemini-api-cli 官方文档）
# 能力边界：支持图生视频/视频编辑/首尾帧过渡/视频延长（单轮 3s–15s，最长延展至 40s）
# 安装官方 Skill：
agy plugin install https://github.com/google-gemini/gemini-skills
# 或安装 CLI：
gemini-api video -m gemini-omni-1.2-flash -i ./character_ref.png "你的分镜运镜、角色口型与动作提示词" --out ./assets/mv_clip.mp4
```

---

## 附录：本地书签抓取边界与未完整收录提示词清单

为确保所有模板可信、不凭空杜撰，下列 5 条书签因原推正文为配图、评论区回复或被平台截断，本地仓库未获取完整原文提示词，特此注明以供按需回溯原推：

| 书签作者 | 主题 | 原推链接 | 本地缺失原因 | 本文对应替代方案 |
| :--- | :--- | :--- | :--- | :--- |
| [@JJBondBuilds](https://x.com/JJBondBuilds/status/2128416450410856639) | Gemini 4 的 10 种 Agent 设计模式（图内带 Prompt） | [原推](https://x.com/JJBondBuilds/status/2128416450410856639) | 提示词位于推文配图，未抓文字 | 已用 `@0xMovez` 10 步蓝图 & `@0xCodila` Graph 补齐架构规则 |
| [@VaneAILab](https://x.com/VaneAILab/status/2128352946853429381) | 液态玻璃小交互 & 转场逐帧学习 | [原推](https://x.com/VaneAILab/status/2128352946853429381) / [转场](https://x.com/VaneAILab/status/2127992134880141770) | 提示词放在评论区，未抓入本地 | 已用 `reanimate` + `Atmospheric Glass` + `apple-design-skill` 组合重建 |
| [@vista8](https://x.com/vista8/status/2128019574188896613) | 开发 Mac/iOS App 常用提示词 AI 总结 | [原推](https://x.com/vista8/status/2128019574188896613) | 提示词经文字转图工具合成图片发送 | 可直接点原推看图，开发审查搭配 `apple-design-skill` |
| [@Pei33f](https://x.com/Pei33f/status/2126524701841244386) | `gemini-omni-1.2-flash` 中文原声电影感 MV | [原推](https://x.com/Pei33f/status/2126524701841244386) | 原推在 `1. API 直连` 后截断，Flow 页面需登录 | 已补充 `gemini-skills` 中 `gemini-omni-1.2-flash` 官方命令与规格 |
| [@FiniYang](https://x.com/FiniYang/status/2123725927414972793) | 「果冻按钮」相关提示词（调用方提及项） | [原推](https://x.com/FiniYang/status/2123725927414972793) | 本地全库检索“果冻”无匹配；FiniYang 仅抓取 5 段摘要与仓库 README | 已完整收录 `dsh-game-studio` 立项、微信胶囊验帧与导出 Prompt |
