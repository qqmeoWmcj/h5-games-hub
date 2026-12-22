# Antigravity 接入 Google Flow MCP 与生图/生视频实操指令（FLOW_MCP_SETUP_PROMPT）

> **设计原则**：拆成 **2 步单轮指令**，关闭 Antigravity 全自动连续跑；第 1 步只装插件并测通登录，第 2 步结合 `_art_ref/EPIC_CONCEPT_PROMPTS.md` 提示词库做“严格限额 1 张图”的最小验证，防止误操作刷爆 Google Flow 积分。

---

## 第 1 步指令：安装 Flow MCP 与 `/flow` 技能插件并测通登录（先不生图）

直接复制下面整段发给 Antigravity：

```text
请帮我在当前环境安装并配置开源的 Google Flow MCP（优先使用支持 Antigravity 插件的 `https://github.com/ByteLandTechnology/flow-mcp` 或 `MuntasirMalek/google_flow_on_antigravity`），严格按以下 4 步执行，完成后立刻停下等我确认：

1. 先查看所选仓库的 README 与 Antigravity 接入文档，检查本机依赖（Node.js / npx / Chrome 或 Brave），汇报准备采用的安装方式和需要修改的 MCP 配置文件路径，不要修改任何游戏项目源码。
2. 安装 Flow MCP 服务及对应的 Antigravity Skill / 提示词插件（如 `/flow`、`/flow-stop`、`/flow-restart`），完成 MCP 配置。
3. 启动独立的 Chrome/Brave CDP 调试窗口打开 Google Flow（`https://labs.google/fx/tools/flow`），停下来让我手动登录自己的 Google 账号（严禁索要或处理我的密码）。
4. 登录完成后，只做一次只读连通性检查（确认 MCP 工具列表可用且 Flow 页面已就绪），**本轮禁止触发任何生图或生视频任务**，汇报配置结果后立即停止。
```

---

## 第 2 步指令：结合 `_art_ref/EPIC_CONCEPT_PROMPTS.md` 提示词库做首次试跑生图（严格限额 1 张）

等第 1 步测通后，复制下面整段发给 Antigravity：

```text
Flow MCP 已连通，现在做第一次低消耗生图测试。请严格遵守以下规则：

1. 读取本地提示词库 `_art_ref/EPIC_CONCEPT_PROMPTS.md`，选用其中的【提示词 2：前景主角俯瞰大世界（16:9）】；如果 Flow MCP 自带提示词增强插件/Skill（如 `/flow` 或 prompt-tool），保持原提示词里的核心地标（奶蛙主角、透明翡翠青绿海湾、水下沉没遗迹、瀑布港镇、条纹奶酪灯塔、云端星芒神庙）和“无黑线描边、无文字 UI”约束不变，仅做适配 Google Flow Imagen 模型的轻量格式整理。
2. 调用 Flow MCP **仅生成 1 张** 16:9 场景参考图（严格限制数量 = 1，禁止批量并发生成，保护我的 Flow 积分）。
3. 将生成结果自动下载保存到 `_art_ref/concepts/flow_test_epic_bay.png`，并把图片直接展示给我审核。
4. **先不要生成视频**——等我看完这张图点头通过后，下一轮再把这张图作为首帧，用 Veo 测试生成 1 段 5 秒平滑航拍巡航视频保存到 `_art_ref/videos/`。
```
