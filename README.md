# H5 小游戏合集

统一整合所有 H5 小游戏、美术参考与设计文档的私有总仓库。

## 项目目录

| 目录 | 说明 | 启动方式 |
| :--- | :--- | :--- |
| 根目录（`src/`, `public/`, `index.html`） | **奶蛙异常区 / 奶蛙搜打撤**（主游戏） | `npm install && npm run dev` |
| [`h5-cyber-runner/`](./h5-cyber-runner) | **CYBER RUNNER 2099**（赛博跑酷） | `cd h5-cyber-runner && npx serve . -l 5173` |
| [`h5-kirby-kart/`](./h5-kirby-kart) | **卡比赛车**（H5 赛车） | `cd h5-kirby-kart && npm install && npm run dev` |
| [`h5-naiwa-odyssey/`](./h5-naiwa-odyssey) | **奶蛙奥德赛** | `cd h5-naiwa-odyssey && npm install && npm run dev` |
| [`naiwa-dungeon-roguelike/`](./naiwa-dungeon-roguelike) | **奶蛙地牢肉鸽** | 查看目录内入口文件 |

## 资料与参考库

- `docs/`：设计文档、Boss 阶段笔记与工作流记录
- `art-previews/`：界面与道具美术预览小样
- `_art_ref/`：美术参考图与材质整理
- `_nintendo_3d_vault/`：3D 素材与参考库
- `_x_scene_learner/`：场景持续学习库与配置

## 仅保留在本地（未上传）

- `cookies.json`（敏感凭证，已在忽略规则中排除）
- `盒子姬/`（本地游戏素材参考，按要求留本地读取）
- `godot-tidebell-demo/`（1.8G 含引擎缓存与嵌套子仓库，暂留本地）

## 远程使用建议

在外出不用电脑时，可直接通过 **GitHub Codespaces**（云端电脑）或手机远程软件（向日葵 / ToDesk）连接家里电脑继续开发与预览。
