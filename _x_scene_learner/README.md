# X 游戏场景持续学习与配置中枢 (`_x_scene_learner`)

本目录已直接对接 `/Users/jackma/Jackma/H5小游戏合集`，用于把从 X（及补充拆解站）持续学到的「宏伟感游戏场景制作」资料、工作流与参数，安全沉淀为可复用的知识库与项目配置。

## 主对话随时调用方式

在制作游戏的主对话中，直接引用下面 3 个入口即可随时读取最新学习成果：

1. **最新精华速览**：`knowledge/ACTIVE_BRIEF.md`（每轮自动更新，浓缩最新入库要点、关键词与待裁决配置）
2. **完整结构化知识库**：`knowledge/INDEX.md`（人类可读，每条可点回 X 原帖）与 `knowledge/entries.json`
3. **游戏项目场景配置**：`project/scene-config.json`（按题材、引擎工作流、材质灯光、工具插件分区，已关联本仓库 `godot-tidebell-demo` 与 H5/Three.js 子项目）

## 四段独立可运行的流水线

每小时后台自动化默认执行「采集 → 过滤去重 → 入库 → 生成配置预览」，**不会**未经确认改写项目配置：

- **第 1 段 采集**：`python3 _x_scene_learner/pipeline/1_collect.py`
- **第 2 段 过滤去重**：`python3 _x_scene_learner/pipeline/2_filter.py --in <collected.json>`
- **第 3 段 结构化入库**：`python3 _x_scene_learner/pipeline/3_ingest.py --in <filtered.json>`
- **第 4 段 配置同步（三步安全闸门）**：
  - 生成预览（默认）：`python3 _x_scene_learner/pipeline/4_sync_config.py --mode preview --in <ingested.json>`
  - 确认写入（自动快照）：`python3 _x_scene_learner/pipeline/4_sync_config.py --mode apply --diff <diff.json> --confirm`
  - 一键回滚：`python3 _x_scene_learner/pipeline/4_sync_config.py --mode rollback --latest --confirm`
- **单轮全流程调度**：`python3 _x_scene_learner/pipeline/run_cycle.py`

## 手动投喂线索

如果想把刷到的好帖子直接交给下一小时的流水线学习，把链接逐行粘贴到 `inbox/manual_urls.txt` 即可。
