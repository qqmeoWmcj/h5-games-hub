# 《奶蛙 3D H5 小游戏》双玩法线研发参考中心 (`06_gameplay_refs`)

> **建立时间**：2026-12-06 | **设计原则**：**主线探索发现（优先开发）** 与 **独立赛车支线（长线储备）** 分文件夹物理隔离、各持独立 `DESIGN.md` 视觉皮肤与玩法蓝图；底层共享同一套 **“奶蛙 3D 玩具粘土渲染管线、CC0 模型仓库与微信小游戏过审底座”**。

---

## 一、两大独立玩法目录导航

| 玩法方向 | 定位 | 核心目录与已沉淀文档 | 实测对标样本规模 | 一句话定位 |
| :--- | :---: | :--- | :--- | :--- |
| **1. 主线：奶蛙探索发现**<br>*Naiwa in the Forgotten Pond* | **当前优先主线** | [`01_forgotten_land_adventure/`](./01_forgotten_land_adventure/)<br>• [`kirby_forgotten_land_analysis.md`](./01_forgotten_land_adventure/kirby_forgotten_land_analysis.md)（深度解析 + `DESIGN.md` Token）<br>• [`naiwa_adventure_blueprint.md`](./01_forgotten_land_adventure/naiwa_adventure_blueprint.md)（Vertical Slice 蓝图） | **38 张 16:9 原图 + 11 段 `.mp4` 动态视频**（Game UI Database `id=1390`） | **半固定斜俯角 3D 微缩废墟箱庭动作探索**：跳+蛙舌吞吐+帽子能力解谜+小镇建造与扭蛋收藏 |
| **2. 支线：奶蛙飞车**<br>*Naiwa Air Riders* | **独立玩法支线** | [`02_air_riders_racing/`](./02_air_riders_racing/)<br>• [`kirby_air_riders_ui_analysis.md`](./02_air_riders_racing/kirby_air_riders_ui_analysis.md)（UI 圣经 + `DESIGN.md` Token）<br>• [`naiwa_air_riders_blueprint.md`](./02_air_riders_racing/naiwa_air_riders_blueprint.md)（3 阶段飞车蓝图） | **30 张 1920×1080 原图**（Game UI Database `id=2253`） | **自动前进 + 单键蓄力漂移喷射竞速**：可先做轻量化俯视 `Top Ride`，后续扩 3D `Air Ride` 与 `City Trial` |

---

## 二、主线 vs 支线关键架构对比（立项不串味指南）

| 对比项 | 主线：探索发现 (`01_forgotten_land_adventure`) | 支线：奶蛙飞车 (`02_air_riders_racing`) |
| :--- | :--- | :--- |
| **相机与空间感** | `32°~38°` 抬高半固定斜俯角弹性跟拍，防手机 3D 眩晕 | 阶段 1 `Top Ride` 为垂直/微倾俯视桌面；阶段 2 `Air Ride` 为动态低仰角追尾 |
| **操作模型** | 左虚拟摇杆移动 + 右 `跳/浮空` & `舌头/能力` 双键 + 局部气泡互动 | 自动前进，左转向 + **右单键长按蓄力漂移 / 松手爆冲** |
| **核心美学期** | 自然苔藓与圆润废墟城市（晴朗日光 + 柔和软影 + 小镇温暖烟火） | 暖木工作台主菜单 / 珊瑚红与橙金高饱和赛场舞台 / 纯白产品摄影棚涂装间 |
| **UI 几何基因** | 大圆角波点斜纹胶囊 + 手绘刷漆绿横幅 + 红框双白星聚焦 + 白色扫光 | 三态材质切换：桌面写字板 / `-5°~-10°` 锐角速度刺 / 列表亮黄条 + 网格红白双框 |
| **HUD 原则** | **平时隐去血条与币数**，仅在受击/战时/靠近可交互物时动态显隐 | 常驻右下物理微倾速度表、圈数、小地图与排名条，**中路 60% 赛道绝对让位** |
| **外部复用留存点** | 救伙伴重建小镇 + 帽子蓝图进化 + 咖啡店小游戏 + 79 款 3D 手办扭蛋收集 | 头饰商店装扮 + 个人 3D 车库藏馆 + 无数字三轴 HSB 载具涂装编辑器 |

---

## 三、双线可完全复用的底层技术与素材底座（不重复造轮子）

无论是先做主线《奶蛙探索发现》还是将来抽空孵化支线《奶蛙飞车》，以下资产均已在本库就绪并可共用：
1. **微缩箱庭灯光与风格化 Shader**：[`01_seed_and_shaders/index.json`](../01_seed_and_shaders/index.json) 中已沉淀 `sloemo01/diorama`（`HemisphereLight`+暖日光源配比+风格化水波白沫）、`SahilK-027/Elemental-Serenity`（草叶色阶与天气粒子）与 `chongdashu/threejs-forest-census`（卡通阶梯光影）。
2. **CC0 3D 模组与 UI 套件**：[`02_3d_models_cc0/`](../02_3d_models_cc0/nature_foliage.json) 与 [`03_nintendo_ui_refs/ui_packs_cc0.json`](../03_nintendo_ui_refs/ui_packs_cc0.json) 已分类整理好 Kenney、KayKit、Quaternius、Poly Pizza 模型及 `Kenney Input Prompts` / `Mobile Controls` / `UI Pack - Adventure`。
3. **跨平台工程底线（H5 & 微信小游戏）**：统一遵循 [`05_x_bookmarks_study/03_gemini_antigravity_guides.md`](../05_x_bookmarks_study/03_gemini_antigravity_guides.md) 总结的五大防坑：单 WebGL 上下文、右上角微信胶囊安全区、`WASubContext` 适配、`obeyMuteSwitch: false` 音频、`pointercancel`/`blur` 防粘连以及 `< 4.00 MB` 首包红线。

---

## 四、未来直接喂给 AI 开工的提示词引用方式

- **开工做主线《奶蛙探索发现》时**：
  > “请阅读 `_nintendo_3d_vault/06_gameplay_refs/01_forgotten_land_adventure/kirby_forgotten_land_analysis.md` 与 `naiwa_adventure_blueprint.md`，严格使用其中的 `DESIGN.md` YAML Token 草案、半固定斜俯视角与动态按需显隐 HUD 规范搭建首个可玩垂直切片。”
- **未来单开支线《奶蛙飞车》时**：
  > “请阅读 `_nintendo_3d_vault/06_gameplay_refs/02_air_riders_racing/kirby_air_riders_ui_analysis.md` 与 `naiwa_air_riders_blueprint.md`，优先按 Phase 1 `Top Ride` 微缩桌面俯视单键充能竞速 MVP 搭建原型。”
