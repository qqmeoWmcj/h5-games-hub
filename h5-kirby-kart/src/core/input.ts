export interface InputState {
  throttle: number; // 0..1
  brake: number; // 0..1
  steer: number; // -1 (右) .. +1 (左)
  driftHeld: boolean;
  driftJustPressed: boolean;
  trickJustPressed: boolean;
}

export class InputManager {
  private keys = new Set<string>();
  private prevDrift = false;
  private touchLeft = false;
  private touchRight = false;
  private touchDrift = false;
  private touchThrottle = false;
  private pointerSteer: number | null = null;
  private autoAccelerate = false;
  private onAnyInteract?: () => void;

  private boundKeyDown: (e: KeyboardEvent) => void;
  private boundKeyUp: (e: KeyboardEvent) => void;
  private boundBlur: () => void;

  constructor(onAnyInteract?: () => void) {
    this.onAnyInteract = onAnyInteract;
    this.boundKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      this.keys.add(e.code);
      this.onAnyInteract?.();
    };
    this.boundKeyUp = (e: KeyboardEvent) => {
      this.keys.delete(e.code);
    };
    this.boundBlur = () => {
      this.keys.clear();
      this.touchLeft = false;
      this.touchRight = false;
      this.touchDrift = false;
      this.touchThrottle = false;
      this.pointerSteer = null;
    };

    window.addEventListener('keydown', this.boundKeyDown, { passive: false });
    window.addEventListener('keyup', this.boundKeyUp);
    window.addEventListener('blur', this.boundBlur);
  }

  setAutoAccelerate(enabled: boolean): void {
    this.autoAccelerate = enabled;
  }

  setTouchButton(btn: 'left' | 'right' | 'drift' | 'gas', down: boolean): void {
    if (down) this.onAnyInteract?.();
    if (btn === 'left') this.touchLeft = down;
    if (btn === 'right') this.touchRight = down;
    if (btn === 'drift') this.touchDrift = down;
    if (btn === 'gas') this.touchThrottle = down;
  }

  setPointerSteer(steer: number | null): void {
    this.pointerSteer = steer;
  }

  /** 允许自动化脚本或测试钩子注入输入 */
  setVirtualKey(code: string, down: boolean): void {
    if (down) {
      this.keys.add(code);
    } else {
      this.keys.delete(code);
    }
  }

  poll(): InputState {
    const up = this.keys.has('KeyW') || this.keys.has('ArrowUp') || this.touchThrottle;
    const down = this.keys.has('KeyS') || this.keys.has('ArrowDown');
    const left = this.keys.has('KeyA') || this.keys.has('ArrowLeft') || this.touchLeft;
    const right = this.keys.has('KeyD') || this.keys.has('ArrowRight') || this.touchRight;
    const driftHeld =
      this.keys.has('Space') ||
      this.keys.has('ShiftLeft') ||
      this.keys.has('ShiftRight') ||
      this.touchDrift;

    let steer = 0;
    if (left) steer += 1;
    if (right) steer -= 1;
    if (steer === 0 && this.pointerSteer !== null) {
      steer = this.pointerSteer;
    }

    const driftJustPressed = driftHeld && !this.prevDrift;
    this.prevDrift = driftHeld;

    const throttle = up || (this.autoAccelerate && !down) ? 1 : 0;
    const brake = down ? 1 : 0;

    return {
      throttle,
      brake,
      steer,
      driftHeld,
      driftJustPressed,
      trickJustPressed: driftJustPressed,
    };
  }

  dispose(): void {
    window.removeEventListener('keydown', this.boundKeyDown);
    window.removeEventListener('keyup', this.boundKeyUp);
    window.removeEventListener('blur', this.boundBlur);
  }
}
