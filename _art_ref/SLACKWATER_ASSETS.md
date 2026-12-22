# 《Slackwater 透明水景风》已核验免费 CC0 3D 资产清单（SLACKWATER_ASSETS）

> **说明**：以下全部 3D 模型链接均已通过浏览器实时核验，**免登录**即可直接下载 `.glb` / `glTF`，授权均为 **CC0 1.0**（除 Goldfish 为 CC-BY 3.0 外），与 Slackwater 风格资产参考图及本项目现有角色风格 1-to-1 对齐。

---

## 一、Poly Pizza 单个 `.glb` 模型清单（免登录直下，最推荐给 Antigravity 逐个导入）

建议下载后统一放入 `h5-naiwa-odyssey/public/models/slackwater/`，并按下方建议文件名命名：

| 对应资产表要素 | 模型名称（作者） | 授权 | 特点 | 建议本地文件名 | 核验页面链接 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **木质小船** | Boat (Quaternius) | CC0 1.0 | 低模木质划艇，适配奶蛙坐乘 | `sw_boat.glb` | https://poly.pizza/m/5UEl54KsuC |
| **船头提灯** | Lantern (Kay Lousberg) | CC0 1.0 | 挂载于船头配合黄昏暖光 PointLight | `sw_lantern.glb` | https://poly.pizza/m/CtHBJ1ufeW |
| **栈道立灯** | Post Lantern (Kay Lousberg) | CC0 1.0 | 置于木栈道旁增强黄昏暖光层次 | `sw_post_lantern.glb` | https://poly.pizza/m/ZSQ65S4lEu |
| **荷叶与睡莲** | Lilypad (Quaternius) | CC0 1.0 | 绿荷叶自带粉色睡莲，适合 `InstancedMesh` | `sw_lilypad.glb` | https://poly.pizza/m/TI6ukUlsLh |
| **圆润河石（大）** | Rock (Quaternius) | CC0 1.0 | 圆润半淹没河石，便于着色干湿分界 | `sw_rock.glb` | https://poly.pizza/m/Z6M4GNkgWt |
| **圆润小河石组** | Rock Path Round Small (Quaternius) | CC0 1.0 | 浅滩与岸边铺陈 | `sw_rock_small.glb` | https://poly.pizza/m/QnRnpe7dd0 |
| **暖色小鱼（带动画）** | Fish (Quaternius) | CC0 1.0 | 暖橙色小鱼，**自带 `Swim` 游动骨骼动画** | `sw_fish.glb` | https://poly.pizza/m/BEcU9rjiAq |
| **金色小鱼（备选）** | Goldfish (Poly by Google) | CC-BY 3.0 | 暖金色小鱼（商用需署名） | `sw_goldfish.glb` | https://poly.pizza/m/3GPUntjwqCa |
| **深水巨型蝠鲼（带动画）** | Manta ray (Quaternius) | CC0 1.0 | 深水剪影巡游，**自带 `Swim` 游动动画** | `sw_manta_ray.glb` | https://poly.pizza/m/yzD8b7ZHZm |
| **小木栈道** | Dock (Quaternius) | CC0 1.0 | 岸边木栈道/小码头 | `sw_dock.glb` | https://poly.pizza/m/XViKoBh2UN |

---

## 二、整包免费资源包（补充自然植被、石块与水域建筑）

- **Stylized Nature MegaKit (Quaternius, CC0)**
  - Poly Pizza 直览（68 个 glTF，含 27 种岩石及植物花卉）：https://poly.pizza/bundle/Stylized-Nature-MegaKit-T34GZFA0fm
  - Quaternius 官网整包（116 个模型，含 glTF/Blend/OBJ/FBX）：https://quaternius.com/packs/stylizednaturemegakit.html
- **Ultimate Fantasy RTS (Quaternius, CC0)**（128 个 glTF 模型，含木船、码头与自然环境）：https://quaternius.com/packs/ultimatefantasyrts.html
- **Animated Cute Fish Pack (Quaternius, CC0)**（52 个可爱动画鱼与栈道，Blend/OBJ/FBX）：https://quaternius.com/packs/cutefish.html
- **Ships Pack (Quaternius, CC0)**（6 个船只模型，含小型木划艇）：https://quaternius.com/packs/ships.html

---

## 三、直接发给 Antigravity 的下载与装机指令（先预览后替换）

> 请读取 `_art_ref/SLACKWATER_ASSETS.md` 和 `_art_ref/SLACKWATER_PROMPTS.md`：
> 1. 帮我把 `SLACKWATER_ASSETS.md` 第一节里标注为 CC0 的 9 个 `.glb` 模型（木船、提灯、立灯、荷叶睡莲、大小河石、带 Swim 动画的暖色小鱼和蝠鲼、木栈道）下载到 `h5-naiwa-odyssey/public/models/slackwater/`，按表格中的建议文件名保存。
> 2. 下载完成后先做一个极简的 3D 资产网格预览页（渲染这 9 个 `.glb` 并标出文件名，顺便验证 `sw_fish.glb` 和 `sw_manta_ray.glb` 的 `Swim` 动画可正常播放），截 1 张预览图给我审核。
> 3. 我确认无误后，再按 `_art_ref/SLACKWATER_PROMPTS.md` 的阶段 1 开始接入场景。
