# 《星之奶比：阳光奶酪湾》UI 设计规范（DESIGN.md）

> 本文档为 `h5-naiwa-odyssey` 的唯一 UI 视觉与交互契约，所有新增或修改界面元素必须严格遵守。

## 1. 美术风格锚点
- **核心融合方向**：*Kirby and the Forgotten Land*（卡比软胶拟人化左下状态簇）× *Super Mario Odyssey*（马力欧奥德赛右上角彻底去框浮雕收集计数）× *Chiikawa Pocket* 日式 Kawaii Pop 暖棕描边质感 × 漫画斜切撞色 Boss 张力。
- **核心材质哲学**：充气糖果软胶（暖可可棕粗描边 + 顶部白色高光胶囊 + 底部实体压痕投影），像游戏内 3D 奶科模型世界长出来的玩具面板，绝不出现网页 SaaS 卡片或后台表格感。

## 2. 色彩系统（Tokens）
- **通用描边（Ink / Border）**：`#4A2B16`（暖可可棕，全面替代死黑 `#231E16` 或 `#000000`）
- **奶酪主黄（Primary Cheese）**：`#FFE24A`（高光）→ `#FFB608`（本体）→ `#FF9800`（下沿）
- **奶油米白（Cream Surface）**：`#FFFAF0` / `#FFF5DC`
- **草莓红心（HP Berry）**：`#FF5376`（阴影 `#D82552`）
- **薄荷绿（Mint Ally / Active）**：`#2CD888`（阴影 `#139E60`）
- **碧海青蓝（Sky / Vending）**：`#35C6FF`（阴影 `#0D8ED9`）
- **爆竹暖橙（Fire）**：`#FF6B2B`（阴影 `#CC380A`）
- **银河雷电紫（Boss Jiahao）**：`#9B4DFF` × `#FF2D75` × `#FFE24A`

## 3. 排版字体
- **首选字体**：`'ZCOOL KuaiLe', 'Fredoka', 'PingFang SC', 'Hiragino Maru Gothic ProN', 'Microsoft YaHei Rounded', system-ui, sans-serif`
- **数字排版**：所有计分、倒计时与槽位数值开启 `font-variant-numeric: tabular-nums`，杜绝数值跳动引起的横向抖动。
- **浮雕描边禁止 `-webkit-text-stroke`**：一律采用 8 方向暖可可棕 `#4A2B16` `text-shadow` + 底部柔和投影，或 SVG `paint-order: stroke fill`，保持笔画外扩饱满清晰。

## 4. De-Slop 去 AI 味铁律
1. **零原生系统 Emoji**：所有界面图标（心形、金币、星槽、奶家人头像、音符、像素、能力、彩蛋、Boss 徽章）100% 使用 `src/ui/HudIcons.ts` 的统一定制 SVG。
2. **零英文黑药丸眉标**：标题页仅保留定制 SVG 立体艺术字徽标、单个纯中文主按钮「出发冒险」及角落轻巧 `?` 键位浮层触发钮。
3. **禁止白底药丸堆砌**：右上角金币、大金星槽位、奶家人槽位彻底去框直接投影悬浮；区域名字由顶部游园丝带展示 `2.4s` 后自动收起。
4. **禁止无意义持续动画**：静止按钮禁止永久上下漂浮；动画仅在真实状态变化或交互反馈时触发（弹性回弹 `cubic-bezier(0.34, 1.56, 0.64, 1)`）。
5. **禁止每帧重绘 `innerHTML`**：`MinimalHud.sync()` 必须做严格脏检查差分更新，避免打断 CSS 弹簧/延迟血条/印章砸落动画。
