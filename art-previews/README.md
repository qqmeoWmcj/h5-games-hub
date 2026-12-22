# 奶蛙异常区美术资产与 SVG 图版索引

本目录存放面向 **Figma 导入** 与浏览器预览的矢量分版图纸，所有关键元素均按语义 `<g id="...">` 分组并保留可编辑 `<text>` 图层，方便直接拖入 Figma 文件 [`dgLUDI7iwhm3njJKGNXVe7`](https://www.figma.com/design/dgLUDI7iwhm3njJKGNXVe7) 继续排版或二次编辑。

## 设计图纸清单

- [weapons-design-sheet.svg](./weapons-design-sheet.svg) (`1440×960`)：三把主力玩具武器三视图（`Weapon_BubblePistol` 泡泡啵啵枪、`Weapon_MegaSlap` 三连拍拍掌、`Weapon_GlitchBeam` 故障吸管炮）、5 件掉落补给图标（快乐水、薄荷糖、404 门禁卡、异质碎片、武器盲盒球）、白蓝紫金稀有度色阶标牌。
- [props-maoyue-sheet.svg](./props-maoyue-sheet.svg) (`1440×960`)：**茂悦·东荟城 / 油城十路1号** 原创恶搞微缩街区道具清单，包含夜市糖水波波推车掩体、广场花箱椰树掩体、透视错觉路锥 (`0.75m` 实高)、油城十路街灯、常规/高价/金库三档宝箱及商厦立面招牌（`茂悦·东荟 404`、`麦当蛙深夜档`、`大米蛙体验店`、`4F 蛙莱坞影城`）。
- [v2-hud/README.md](./v2-hud/README.md)：V2/V3 局内 HUD 与 Figma 图层导入规范及 `v3-pop-hud-showcase.svg` 波普高反差参考图版。

## 商业与版权边界

- 街区道路空间关系参考自 OpenStreetMap 开放地理数据 (`© OpenStreetMap`, ODbL)；商业品牌文字与视觉造型均已原创恶搞重构。
- `pocket-city` 技能为非商用参考用途；游戏本体仓库内 `src/systems/cameraRig.js`、`src/systems/weaponVisuals.js` 与 `public/assets/anomaly_props.glb` 均为本项目独立原创代码及 Blender 建模产物（相机曲线参考 MIT 开源实现 `perspective-illusion`）。
