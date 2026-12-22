# 《星之奶比：阳光奶酪湾》BUILD 工程与验收契约

## 1. 工程定位
- 独立目录：`h5-naiwa-odyssey/`（完全隔离于根目录旧版游戏，不改动根目录任意文件）。
- 技术栈：Vite 7 + TypeScript (strict) + Three.js `^0.187.0` + 原生 Web Audio API（无 Tone.js 电子合成）。

## 2. 模块与所有权边界（单文件目标 ≤ 450 行）
- `src/types.ts`：全局共享状态、关卡配置、能力枚举与调试接口。
- `src/core/Engine.ts`：WebGLRenderer、`HalfFloatType` MSAA `EffectComposer`、选择性 `UnrealBloomPass`（`threshold >= 1.05`）、可切换 `RenderPixelatedPass`、暖阳柔影灯光、Fixed Timestep + 分级 Hit-Stop。
- `src/core/CameraDirector.ts`：卡比式智能电影跟随斜角相机、景点/进场运镜、Trauma 震屏。
- `src/core/InputManager.ts`：键鼠、原生 Gamepad 手柄、移动端横屏双触控与 120ms 输入预存队列。
- `src/core/DevConsole.ts`：默认隐藏（`` ` `` 键或 `?debug=1` 呼出），一键传送 5 区/切换能力/0.25×慢放/像素滤镜/跳 Boss 阶段。
- `src/physics/PlatformerPhysics.ts`：3D 胶囊体平台物理、110ms 土狼时间、松键变速跳、二段跳、千斤坠与实时贴地 Drop Shadow。
- `src/vfx/PixelAtlasGen.ts` & `src/vfx/PixelVFXSystem.ts`：遵循 `threejs-aaa-vfx-builder` 的 5-Beat 时序、对象池零 GC、`NearestFilter` 锐利像素序列帧、NaN-Safe 自定义 GLSL Shader 与漫画拟声词贴片。
- `src/vfx/EnvironmentShaders.ts`：渐变晴空浮云 Shader + 浅蓝像素波光与涉水波纹水面 Shader。
- `src/entities/AssetLoader.ts`：GLB 异步加载与规范化（兼容旧版 `Face_Normal_*` / `Skin_*` / `vertexColors` 规则，以及 `hero_naitun` 1KB 旋转环、`boss_jiahao` 墨镜/油头/爆炸头子网格）。
- `src/entities/PlayerController.ts`：主角状态机、挤压拉伸、吸入吐星、3 套复制能力、塞满嘴贩卖机、彩蛋装扮与胜利 `BellyLaugh`。
- `src/entities/EnemyManager.ts`：3 类卡比风可复制小怪与被吸入物理。
- `src/entities/BossJiahao.ts`：3 阶段「雷霆嘉豪王」（P1 我要验牌、P2 野生狗奶无限续航、P3 你已急哭银河托举、战败墨镜炸飞变爆炸头）。
- `src/world/SunnyBayLevel.ts` & `src/world/InteractiveProps.ts`：5 大无缝阳光箱庭区、摇曳花草、碎木箱、弹簧菇、星形重压开关彩虹桥、可吸入贩卖机、星笼奶家人与 `naiwa.meme` 彩蛋收集品。
- `src/audio/NintendoAudio.ts`：纯原生 Web Audio 真乐队 BGM 双轨 Crossfade + CC0 拟音采样 + 升调金币音阶 + 重击前 BGM Ducking + 4 段奶蛙原声配音。
- `src/ui/MinimalHud.ts` & `src/ui/style.css`：实时 3D 标题界面与零页游感极简 HUD。

## 3. IP 造型与去 AI 味红线
- 奶科生物（奶蛙/奶鼠/奶蛋/奶康/奶豚/奶狗/奶鸡）统一保持：暖明黄 3D 哑光、宽眼距 `#1BC173` 翠绿虹膜 + 纯黑瞳孔、**绝对零眼白**、水平小嘴缝、**无龙角/无龙耳/无长尾**。
- 90%+ 屏幕面积始终保留给 3D 箱庭与像素特效，严禁页游商城/仓库/任务弹窗。
- 实机验收：`npm run typecheck && npm run build` 0 错误 + 真实浏览器无 Console/WebGL 报错走通 5 区探索与 Boss 击败流程。
