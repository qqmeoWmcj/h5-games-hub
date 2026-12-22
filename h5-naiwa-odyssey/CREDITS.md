# Credits, Open-Source Licenses & IP Separation Notice

## 1. 角色参考底稿与二创致谢
- **NaiLoong 开源参考数据集（MIT License）**：
  - 来源仓库：[github.com/lin-alg/NaiLoong](https://github.com/lin-alg/NaiLoong)
  - 用途说明：仓内 `data/naiwa/naiwa.png`、`data/naidan/naidan.png`、`assets/pet/naifrog-sheet-compressed.webp` 仅存放于 `art-refs/raw/` 作为 3D 三视图造型与配色研究参考，**未直接打包或分发至 `public/` 游戏运行时目录**。
- **naiwa.meme 社区开源二创文化（MIT License）**：
  - 本项目在《星之奶比：阳光奶酪湾》中致敬了社区经典二创文化梗，包括：《野生蛙奶》盒装饮品彩蛋、红色带刺「失去荔枝」头套、绅士高礼帽彩蛋，以及奶科新成员「奶豚（扁圆麻薯 + 天灵盖 1KB 加载环）」「奶狗」「奶鸡」。
  - 社区原始图片资源未直接挪用打包进游戏包体，游戏内全部新增 3D 资产均基于三视图由 Blender 原创建模导出为 `.glb`。

## 2. IP 原创区隔声明
- 本作所有原创「奶科生物」角色（奶蛙、奶鼠、奶蛋、奶康、奶豚、奶狗、奶鸡）均维持专属视觉规范：暖明黄软胶哑光质感、宽眼距翠绿虹膜 `#1BC173` 配纯黑瞳孔、**绝对零眼白**、水平小嘴缝，且**无任何龙角、龙耳或长尾巴**，与正版商业动漫 IP「奶龙」保持清晰明确的外观区隔。

## 3. 音乐与真实拟音音效（Audio Credits）
- **背景音乐（BGM，CC0 1.0 Universal）**：
  - `public/audio/bgm/sunny_bay.mp3`：源自 [zuujis-cc0/opengameart-music-5](https://github.com/zuujis-cc0/opengameart-music-5) (`happy-town/happytown_0.mp3`)，经 FFmpeg 循环裁剪与响度归一化（`-16 LUFS`）。
  - `public/audio/bgm/boss_jiahao.mp3`：源自 [zuujis-cc0/opengameart-music-9](https://github.com/zuujis-cc0/opengameart-music-9) (`urban-boss-battle/urban_boss_battle_bpm135.mp3`)，经 FFmpeg 循环裁剪与响度归一化（`-16 LUFS`）。
  - （注：项目内置 `scripts/gen_lyria_bgm.sh` 预留 `gemini-api music` 一键替换入口；因当前 API 凭证处于 Free Tier `lyria-3.5` 配额为 0，正式打包采用以上经核验的 CC0 1.0 真器乐曲目。）
- **真实拟音音效（SFX，CC0 1.0 Universal）**：
  - 源自 [zuujis-cc0/opengameart-sound-effect](https://github.com/zuujis-cc0/opengameart-sound-effect)（`150-combat-sound-effects`、`boings`、`a-slide-pop-sound`、`boost-or-launch-or-thruster-sound-effect`）
  - 源自 [zuujis-cc0/opengameart-sound-effect-3](https://github.com/zuujis-cc0/opengameart-sound-effect-3)（`dog-o-sfx`、`chiptune-sfx-pack`、`hurt-sound-effects`）
  - 源自 [zuujis-cc0/opengameart-sound-effect-4](https://github.com/zuujis-cc0/opengameart-sound-effect-4)（`pond-pals-sfx-pack`、`pop-sounds-0`）
  - 源自 [zuujis-cc0/opengameart-sound-effect-6](https://github.com/zuujis-cc0/opengameart-sound-effect-6)（`various-sound-effects-0`、`victory-6`）
  - 源自 [zuujis-cc0/opengameart-sound-effect-9](https://github.com/zuujis-cc0/opengameart-sound-effect-9)（`100-cc0-sfx-2`）
  - 以上 20 个真实采样均经本机 FFmpeg 去静音、裁剪及 `-14 LUFS` 归一化处理。
- **角色原声配音（Voice）**：
  - 奶蛙原声（4 段）：项目自有原创配音（`naiwa_belly_laugh.mp3`、`naiwa_laugh_short.mp3`、`gaga_dilaxia.mp3`、`kachousen.mp3`）。
  - 关底 Boss「雷霆嘉豪王」中文台词（5 段：`jiahao_intro/card/milk/galaxy/defeat.mp3`）：由本机已授权的 `gemini-api tts`（`gemini-3.8-flash-tts`）生成并经 FFmpeg 标准化输出。
