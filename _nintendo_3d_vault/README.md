# 任天堂风格 3D H5 小游戏素材与技术资产库 (`_nintendo_3d_vault`)

本目录是完全独立隔离的本地自动化素材与渲染技术采集库（零第三方依赖，基于 Node.js 22 原生 ESM），专为“任天堂风格 3D H5 小游戏”收集：
- **微缩景观 / 玩具质感 / 卡通着色 / 风格化水面与草地 / 移轴景深** 代码片段；
- **Kenney / Quaternius / Poly Pizza / KayKit** 的 CC0 圆润低模 3D 资源与游戏 UI 清单；
- **个人灵感收件箱**（`inbox_links.txt` 与 `inbox_images/`）半自动解析与分析模板；
- 全局汇总表 [`CATALOG.md`](./CATALOG.md) 与 [`metadata.json`](./metadata.json)。

## 目录结构

- `config.json`：种子仓库、扩展搜索关键词、美学正负向过滤器、限速与容量保护参数
- `01_seed_and_shaders/`：从 GitHub 提取的光影、卡通材质、水面、草地与移轴景深源码片段
- `02_3d_models_cc0/`：按 `characters` / `nature_foliage` / `buildings_props` / `terrain_blocks` 分类的免费 3D 模型清单与缩略图
- `03_nintendo_ui_refs/`：CC0 卡通游戏 UI 包与 HUD / Juice 动效代码参考
- `04_inbox_processed/`：收件箱 URL 外链提取归档与截图视觉分析模板
- `state.json` / `run_log.txt`：断点续传状态库与详细运行日志

## 快速开始

### 1. 配置环境变量（可选，夜间全量前推荐）

```bash
cp _nintendo_3d_vault/.env.example _nintendo_3d_vault/.env
# 编辑 _nintendo_3d_vault/.env，填入 GITHUB_TOKEN（可将 GitHub API 限额升至 5000 次/小时）
```

> 说明：在 macOS 上未手动设置 `HTTP_PROXY` / `HTTPS_PROXY` 时，启动器会自动探测系统代理设置（可通过 `NO_AUTO_PROXY=1` 关闭）。

### 2. 干跑检查执行计划

```bash
node _nintendo_3d_vault/scripts/run.mjs --dry-run
```

### 3. `--test` 快速验收模式（先验后挂）

仅抓取 **2 个种子仓库 + 3 个扩展检索仓库 + 每源最多 3 条 CC0 抽样 + 收件箱**：

```bash
node _nintendo_3d_vault/scripts/run.mjs --test
```

完成后可直接检查 [`CATALOG.md`](./CATALOG.md) 与 `01_seed_and_shaders/seeds/` 中的代码片段质量。

### 4. 夜间无人值守全量挂机

确认 `.env` 中已填入 `GITHUB_TOKEN` 后启动后台运行（受 `maxTotalTargetsPerRun=120`、单文件 `15MB` 上限及请求间 `2~5s` 随机延迟保护）：

```bash
nohup node _nintendo_3d_vault/scripts/run.mjs > _nintendo_3d_vault/nohup.out 2>&1 &
```

实时查看运行日志：

```bash
tail -f _nintendo_3d_vault/run_log.txt
```

## 常用 CLI 参数

- `--test`：快速验收模式（低配额、短延迟）
- `--dry-run`：仅打印本次将执行的渠道与配置摘要，不发网络请求
- `--channel=all|seed|github|cc0|inbox|catalog`：仅运行指定渠道
- `--reset-failed`：清除 `state.json` 中的失败记录以便重试
- `--force`：忽略已完成的断点记录，强制重新抓取目标条目
