# CYBER RUNNER 2099 (H5 Neon Arcade)

High-octane HTML5 Canvas & Web Audio API cyberpunk infinite runner, engineered with:
1. **[awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills)**:
   - `game-feel`: Decaying trauma camera shake ($shake = trauma^2$), 50ms hit-stop on impact/slash, squash & stretch easing on jump/landing, particle pooling.
   - `game-ui-ux`: Responsive 16:9 viewport scaling, high-contrast neon HUD, accessibility shake/flash toggles, touch controls for mobile.
   - `platformer`: Coyote time (120ms), jump buffering (100ms), double jump, slide, and invulnerable air-dash.
   - `audio-design`: Procedural Web Audio API sound generator (zero asset download lag, instant offline audio).
2. **[agy-fast](https://github.com/INK-Q/agy-fast)**:
   - Fast batch outline, multi-file inspection, and rapid zero-overhead syntax check via `run_checks`.

## 游戏操作 (Controls)

- **跳跃 (Jump / Double Jump)**: `[W]` / `[Space]` / `[↑]`
- **贴地滑铲 (Slide under lasers)**: `[S]` / `[↓]`
- **充能冲刺 (Dash & Destroy obstacles)**: `[Shift]` / `[J]` (消耗 35% 能量)
- **移动端 (Mobile H5)**: 自带全套虚拟按键触控操作
