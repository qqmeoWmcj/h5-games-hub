import './styles/main.css';
import { KirbyKartGame } from './game/KirbyKartGame';

const gameCanvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const speedlineCanvas = document.getElementById('speedline-canvas') as HTMLCanvasElement;
const hudRoot = document.getElementById('hud-root') as HTMLElement;

const game = new KirbyKartGame(gameCanvas, speedlineCanvas, hudRoot);
game.init().catch((err) => {
  console.error('[KirbyKart] 初始化失败:', err);
});
