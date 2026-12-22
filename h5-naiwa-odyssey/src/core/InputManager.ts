import type { InputState } from '../types';

/**
 * Unified input layer:
 * - Keyboard + Mouse (Right-Drag 360° Free Orbit / Right-Click Parry) + Gamepad + Mobile Touch
 * - 100ms Input Buffer (0.10s) for responsive Sakurai / Celeste controls
 */
export class InputManager {
  private keys = new Set<string>();
  private jumpBuffer = 0;
  private actionBuffer = 0;
  private dashBuffer = 0;
  private poundBuffer = 0;
  private spitBuffer = 0;
  private laughBuffer = 0;
  private prevGamepadButtons = new Map<number, boolean>();

  public isTouchDevice = false;
  public touchMoveX = 0;
  public touchMoveZ = 0;
  private touchJumpHeld = false;
  private touchInhaleHeld = false;
  private mouseLeftHeld = false;
  private mouseRightHeld = false;
  private rightLastX = 0;
  private rightDragMoved = 0;
  private mouseOrbitAccum = 0;

  constructor(canvas: HTMLCanvasElement) {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.clearAll);

    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') {
        this.isTouchDevice = true;
        return;
      }
      if (e.button === 0) {
        this.mouseLeftHeld = true;
        this.actionBuffer = 0.10;
      } else if (e.button === 2) {
        this.mouseRightHeld = true;
        this.rightLastX = e.clientX;
        this.rightDragMoved = 0;
      }
    });
    window.addEventListener('pointermove', (e) => {
      if (this.mouseRightHeld) {
        const dx = e.clientX - this.rightLastX;
        this.rightLastX = e.clientX;
        this.rightDragMoved += Math.abs(dx);
        this.mouseOrbitAccum -= dx * 0.0048;
      }
    });
    window.addEventListener('pointerup', (e) => {
      if (e.button === 0) this.mouseLeftHeld = false;
      if (e.button === 2) {
        if (this.mouseRightHeld && this.rightDragMoved < 8) {
          this.dashBuffer = 0.11;
        }
        this.mouseRightHeld = false;
      }
    });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    const code = e.code;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
      e.preventDefault();
    }
    const fresh = !this.keys.has(code);
    this.keys.add(code);
    if (!fresh) return;

    if (code === 'Space') this.jumpBuffer = 0.10;
    if (code === 'KeyJ' || code === 'Enter') this.actionBuffer = 0.10;
    if (code === 'KeyK' || code === 'ShiftLeft' || code === 'ShiftRight') this.dashBuffer = 0.11;
    if (code === 'KeyC' || code === 'ControlLeft') this.poundBuffer = 0.11;
    if (code === 'KeyF' || code === 'KeyX') this.spitBuffer = 0.11;
    if (code === 'KeyZ' || code === 'KeyE') this.laughBuffer = 0.10;
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private clearAll = (): void => {
    this.keys.clear();
    this.mouseLeftHeld = false;
    this.mouseRightHeld = false;
    this.touchJumpHeld = false;
    this.touchInhaleHeld = false;
    this.touchMoveX = 0;
    this.touchMoveZ = 0;
    this.mouseOrbitAccum = 0;
  };

  public emitVirtualJump(): void {
    this.isTouchDevice = true;
    this.jumpBuffer = 0.12;
    this.touchJumpHeld = true;
  }

  public releaseVirtualJump(): void {
    this.touchJumpHeld = false;
  }

  public emitVirtualAction(held: boolean): void {
    this.isTouchDevice = true;
    if (held) {
      this.actionBuffer = 0.12;
      this.touchInhaleHeld = true;
    } else {
      this.touchInhaleHeld = false;
    }
  }

  public emitVirtualDash(): void {
    this.isTouchDevice = true;
    this.dashBuffer = 0.12;
  }

  public emitVirtualPound(): void {
    this.isTouchDevice = true;
    this.poundBuffer = 0.12;
  }

  public emitVirtualDrop(): void {
    this.isTouchDevice = true;
    this.spitBuffer = 0.12;
  }

  public sample(dt: number): InputState {
    let mx = this.touchMoveX;
    let mz = this.touchMoveZ;

    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) mx -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) mx += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) mz -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) mz += 1;

    let gpJumpHeld = false;
    let gpInhaleHeld = false;
    let camDelta = this.mouseOrbitAccum;
    this.mouseOrbitAccum = 0;

    if (this.keys.has('KeyQ')) camDelta -= 1.65 * dt;
    if (this.keys.has('KeyE')) camDelta += 1.65 * dt;

    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const gp = pads[0];
    if (gp) {
      if (Math.abs(gp.axes[0] ?? 0) > 0.18) mx += gp.axes[0];
      if (Math.abs(gp.axes[1] ?? 0) > 0.18) mz += gp.axes[1];
      if (Math.abs(gp.axes[2] ?? 0) > 0.25) camDelta += gp.axes[2] * 2.0 * dt;

      const pressedNow = (idx: number): boolean => {
        const cur = Boolean(gp.buttons[idx]?.pressed);
        const prev = this.prevGamepadButtons.get(idx) ?? false;
        this.prevGamepadButtons.set(idx, cur);
        return cur && !prev;
      };
      if (pressedNow(0)) this.jumpBuffer = 0.10;
      if (pressedNow(2) || pressedNow(3)) this.actionBuffer = 0.10;
      if (pressedNow(1) || pressedNow(5)) this.dashBuffer = 0.11;
      if (pressedNow(6) || pressedNow(7)) this.poundBuffer = 0.11;
      if (pressedNow(4)) this.spitBuffer = 0.11;
      gpJumpHeld = Boolean(gp.buttons[0]?.pressed);
      gpInhaleHeld = Boolean(gp.buttons[2]?.pressed || gp.buttons[3]?.pressed);
    }

    const len = Math.hypot(mx, mz);
    if (len > 1) {
      mx /= len;
      mz /= len;
    }

    const jumpHeld = this.keys.has('Space') || this.touchJumpHeld || gpJumpHeld;
    const inhaleHeld = this.keys.has('KeyJ') || this.mouseLeftHeld || this.touchInhaleHeld || gpInhaleHeld;

    const out: InputState = {
      moveX: mx,
      moveZ: mz,
      jumpPressed: this.jumpBuffer > 0,
      jumpHeld,
      inhaleHeld,
      actionPressed: this.actionBuffer > 0,
      spitOrDropPressed: this.spitBuffer > 0,
      dashPressed: this.dashBuffer > 0,
      poundPressed: this.poundBuffer > 0,
      laughPressed: this.laughBuffer > 0,
      camOrbitDelta: camDelta,
    };

    this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);
    this.actionBuffer = Math.max(0, this.actionBuffer - dt);
    this.dashBuffer = Math.max(0, this.dashBuffer - dt);
    this.poundBuffer = Math.max(0, this.poundBuffer - dt);
    this.spitBuffer = Math.max(0, this.spitBuffer - dt);
    this.laughBuffer = Math.max(0, this.laughBuffer - dt);

    return out;
  }

  public consumeJump(): void { this.jumpBuffer = 0; }
  public consumeAction(): void { this.actionBuffer = 0; }
  public consumeDash(): void { this.dashBuffer = 0; }
  public consumePound(): void { this.poundBuffer = 0; }
  public consumeSpit(): void { this.spitBuffer = 0; }
  public consumeLaugh(): void { this.laughBuffer = 0; }

  public dispose(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.clearAll);
  }
}
