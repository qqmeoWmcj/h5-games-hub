# 《奶蛙异常区》V2 静态 HUD 矢量画稿（零费用 SVG 方案）

本目录产出对应共享计划 [2026-11-25-naiwa-v2-toolchain-and-slice.md](../../docs/superpowers/plans/2026-11-25-naiwa-v2-toolchain-and-slice.md) 的 **Task 1 / Task 2** 交付物，全部采用纯矢量原生 SVG 元素（零整屏位图嵌入、零动画曲线预设），严格沿用 Figma 现有变量集 `Naiwa / Palette` 与 `Noto Sans SC` + `Inter` 字体基线。

## 文件清单与规格

| 文件 | 设计尺寸 | 画幅 / 用途 | 对应状态 | 浏览器预览证据 |
|---|---|---|---|---|
| `svg-import-probe.svg` | `640 × 320` | SVG 导入 Figma 探针小样 | 含命名分组、按钮、圆图标与独立 `<text>` | `evidence/probe-preview.png` |
| `desktop-default.svg` | `1920 × 1080` | 桌面横屏 `16:9` | 普通箱 `2.2s` 黄色读条 + 低警戒 + 无来袭条 + 武器 1 | `evidence/desktop-default.png` |
| `desktop-alert.svg` | `1920 × 1080` | 桌面横屏 `16:9` | 高价值箱 `4.0s` 过 `1/3` 预警态（读条继续）+ 倒计时下方 `1.0s` 预警条 + 武器 3 | `evidence/desktop-alert.png` |
| `mobile-default.svg` | `2340 × 1080` | 手机横屏 `~19.5:9` | 标注左右 `126px` 与底部 `56px` 安全区 + 普通箱 `2.2s` 常态 | `evidence/mobile-default.png` |
| `mobile-alert.svg` | `2340 × 1080` | 手机横屏 `~19.5:9` | 标注手机安全区 + 高价值箱 `1/3` 预警态 + 边缘来袭提示 | `evidence/mobile-alert.png` |

## 统一图层分组规范（`<g id="...">`）

每张 HUD SVG 均按功能语义拆层，便于后续导入 Figma 逐层检查与调整：
- `world-stage`：明亮低矮 2.5D 白盒战场示意、低矮掩体、单激活青光撤离门、噪声圈与无眼白奶蛙轮廓；
- `safe-area-guides`：安全区参考线与「中央无遮挡战场视野 ≥ 75%」核对框；
- `loot-progress`：箱顶世界空间黄色进度条（高价值态含 `1/3` 触发刻度线）；
- `top-hud`：顶部紧凑三卡（`hud-health-card`、`hud-timer-card`、`hud-bag-card`、`hud-pause-btn`、`hud-radar-card`）；
- `alert-banner`（仅 `*-alert.svg`）：倒计时下方折叠式 `#FF3B7F` 来袭预警条；
- `left-stick`：左下安全区内虚拟摇杆；
- `weapon-switcher`：靠近右下开火区的 3 武器直切胶囊（不占底部中央）；
- `action-buttons`：同步黄色进度底纹的 `interact-button`、`dash-button`、`fire-button`。

## 角色与色板红线（沿用 `Naiwa / Palette`）

- 奶蛙黄 `#FFB608`、浅米肚皮 `#F3E2C6`、绿虹膜 `#1BC173`、纯黑瞳孔 `#000000`（**绝对零眼白、无颈无尾、梨形一体**）；
- 奶酪底 `#FFFAE8`、纸底 `#F2EBD9`、深焙描边 `#2B2118`、薄荷绿 `#2EE6A6`、警戒莓红 `#FF3B7F`、撤离青 `#00E5FF`、琥珀金 `#FFD166`、辅紫 `#8976D8`。

## Task 3 待办：手动导入 Figma 验证步骤（用户回来后执行）

> 当前 Figma MCP Starter 套餐额度已耗尽，本轮不调用 Figma MCP，也不绕过浏览器人机安全检查。请您在通过验证的 Figma 网页（文件 `dgLUDI7iwhm3njJKGNXVe7`）中完成以下核验：
> 1. 保留 `Page 1` 原稿不动，新建页面 **`V2 HUD Draft`**；
> 2. 先拖入 `svg-import-probe.svg`，展开图层面板核验分组是否保留，并**双击「开始搜刮 · 2.2s」验证其是否为可编辑 Figma Text 节点**（若导入后被转为 Vector Path，请按实际结果记录，切勿假定仍为 Text 节点）；
> 3. 再将四张 HUD SVG 拖入 `V2 HUD Draft`，按 Desktop / Mobile 与 Default / Alert 分区摆放并命名评审。
