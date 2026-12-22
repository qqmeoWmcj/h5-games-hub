# AGENTS.md — H5 小游戏合集

> 全局协作、安全与 Swarm 规范已由 `~/.gemini/config/rules/` 统一注入，本文件仅定义本项目泳道与验收命令以节省上下文额度。

## 1. Swarm 泳道划分（仅 ≥2 条独立泳道时启用 `/swarm`）
- `@systems`: `src/systems/**`, `src/config/**`
- `@world`: `src/world/**`
- `@ui`: `src/ui/**`
- `@cyber-runner`: `h5-cyber-runner/**`
- *共享文件（`package.json`, `index.html`, `public/**`）禁止多 Worker 并发修改，由 Coordinator 指定单人处理。*

## 2. 验证命令与防卡顿规范（保留浏览器验收但降低负载）
- **日常逻辑/数值/小改**：仅运行 `npm run build` 验证编译，**不启动浏览器**。
- **里程碑/UI 视觉交差**：启动 `npm run dev` 后通过浏览器单次快检（只查控制台报错 + 1~2 张关键帧截图，不做长时间挂机/高频连拍）；验收完毕后**立即终止 dev server 进程**释放 CPU/GPU。
- **可选轻量测试模式**：可在游戏入口支持 `?lowperf=1` 或检测 `navigator.webdriver`，在自动化验收时降低粒子/阴影负载（不影响正常玩家游玩）。

## 3. 成本控制与按需隔离
- 修改 ≤2 个文件或单游戏小修直接单兵完成，不启动 `/swarm`；编辑可能重叠时使用独立 worktree（`workspace: "share"`）。
- **按项目单独读取**：一次只搜/读当前要做的那一个 H5 子游戏目录，不跨子游戏通读，不扫描 `_nintendo_3d_vault/`、`godot-tidebell-demo/` 或其他无关项目；做独立项目（如 Godot）时直接将该子目录作为独立工作区打开。
- **防分叉与防掉缓存**：临时小问题直接新开空白对话问，不从长对话引用/分叉；不在长对话中途切换模型档位。

## 4. X 游戏场景持续学习库（随时调用）
- 主对话如需调用最新学到的宏伟感场景工作流、灯光材质参数或查看待确认配置预览，直接读取 `_x_scene_learner/knowledge/ACTIVE_BRIEF.md` 与 `_x_scene_learner/project/scene-config.json`（确认写入或一键回滚由 `_x_scene_learner/pipeline/4_sync_config.py` 执行）。
