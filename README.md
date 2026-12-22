<div align="center">

<img src="./public/share-cover.jpg" width="96" height="96" alt="H5 Games Hub" style="border-radius: 24px;" />

# H5 Games Hub

**风格化 3D / 2D 浏览器小游戏作品集**

*即开即玩 · 桌面与移动端双端适配 · 轻盈手感与统一美术语言*

<br />

![Three.js](https://img.shields.io/badge/Three.js-0.187-111111?style=flat-square&logo=threedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7.1-646CFF?style=flat-square&logo=vite&logoColor=white)
![HTML5](https://img.shields.io/badge/HTML5-Canvas-E34F26?style=flat-square&logo=html5&logoColor=white)
![Platform](https://img.shields.io/badge/Platform-Desktop%20%7C%20Mobile-10B981?style=flat-square)

<br />

[作品矩阵](#-作品矩阵) · [设计理念](#-设计理念) · [本地运行](#-本地运行) · [路线图](#-路线图)

</div>

---

## 🎮 作品矩阵

| 作品 | 类型 | 核心技术 | 当前状态 |
| :--- | :--- | :--- | :---: |
| **奶蛙异常区** | 3D 横屏斜俯视 · 搜刮撤离 | Three.js · Vite | `可玩原型` |
| **星之奶比：阳光奶酪湾** | 3D 平台冒险 · 箱庭探索 | Three.js · TypeScript | `开发中` |
| **星海浮岛大回环 · Kirby Star Kart** | 3D 浮岛竞速 · 漂移加速 | Three.js · TypeScript | `开发中` |
| **CYBER RUNNER 2099** | 2D 霓虹街机 · 无限跑酷 | HTML5 Canvas · Web Audio | `可玩原型` |
| **奶蛙地牢企划** | 世界观 · 角色设定 · 剧情剧本 | 设计企划 & 资产圣经 | `前期策划` |

> 各作品独立演进、共享统一的手感调优与视觉标准，后续将逐步接入统一启动大厅。

---

## ✨ 设计理念

- **开箱即玩**：基于现代浏览器渲染管线，无需安装客户端，手机横屏与电脑都能直接体验。
- **手感优先**：重视角色响应、震屏反馈、打击停顿与弹性动效，让每一次跳跃、漂移和搜刮都利落有层次。
- **双端操控**：桌面端提供流畅键盘操作，移动端针对触控摇杆、安全区域与横屏视野做了专项适配。
- **风格统一**：坚持明亮、讨喜、辨识度高的角色与场景审美，配合设计文档与美术预览持续迭代。

---

## 🚀 本地运行

<details>
<summary><b>展开查看各作品启动方式</b></summary>

<br />

**奶蛙异常区（主入口）**
```bash
npm install && npm run dev
```

**星之奶比：阳光奶酪湾**
```bash
cd h5-naiwa-odyssey && npm install && npm run dev
```

**星海浮岛大回环 · Kirby Star Kart**
```bash
cd h5-kirby-kart && npm install && npm run dev
```

**CYBER RUNNER 2099**
```bash
cd h5-cyber-runner && npx serve . -l 5173
```

</details>

---

## 🗺️ 路线图

- [x] 整合多款 H5 游戏与设计文档至统一仓库
- [x] 接入持续构建校验（CI）保障主游戏可稳定打包
- [ ] 搭建统一的游戏启动门户页，支持一键切换试玩
- [ ] 为每款作品补齐实机 GIF 演示与移动端性能基线
- [ ] 推进地牢肉鸽企划进入首个可玩垂直切片

---

<div align="center">

<sub>Crafted with curiosity & caffeine · Powered by WebGL & HTML5</sub>

</div>
