export interface InputState {
  moveX: number; // -1 to 1
  crouch: boolean;
  jumpHeld: boolean;
  jumpPressed: boolean;
  dashPressed: boolean;
  interactPressed: boolean;
  pulsePressed: boolean;
  anchorPressed: boolean;
  // Mira tátil / mouse em câmera lenta para Descarga Elétrica
  boltAiming: boolean;
  boltAimAngle: number | null; // radianos (null = usa player.facing)
  boltReleaseFired: boolean;
  boltQuickFired: boolean;
}

export class InputManager {
  private keys = new Set<string>();
  private touchMoveX = 0;
  private touchCrouch = false;
  private touchJumpHeld = false;

  private pendingJump = false;
  private pendingDash = false;
  private pendingInteract = false;
  private pendingPulse = false;
  private pendingAnchor = false;

  // Estado de mira da Descarga Elétrica (Touch ou Mouse)
  private aimActive = false;
  private aimAngle: number | null = null;
  private pendingBoltRelease = false;
  private pendingBoltQuick = false;

  private prevGpJump = false;
  private prevGpDash = false;
  private prevGpInteract = false;
  private prevGpPulse = false;
  private prevGpBolt = false;
  private prevGpAnchor = false;

  public activeDevice: 'touch' | 'keyboard' | 'gamepad' = 'touch';

  constructor() {
    if (typeof window !== 'undefined') {
      const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      this.activeDevice = isTouch ? 'touch' : 'keyboard';
      window.addEventListener('keydown', this.onKeyDown);
      window.addEventListener('keyup', this.onKeyUp);
    }
  }

  destroy(): void {
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', this.onKeyDown);
      window.removeEventListener('keyup', this.onKeyUp);
    }
  }

  setTouchAxis(x: number, crouch: boolean): void {
    this.activeDevice = 'touch';
    this.touchMoveX = Math.max(-1, Math.min(1, x));
    this.touchCrouch = crouch;
  }

  setTouchJump(held: boolean): void {
    this.activeDevice = 'touch';
    if (held && !this.touchJumpHeld) this.pendingJump = true;
    this.touchJumpHeld = held;
  }

  triggerTouchDash(): void {
    this.activeDevice = 'touch';
    this.pendingDash = true;
  }

  triggerTouchInteract(): void {
    this.activeDevice = 'touch';
    this.pendingInteract = true;
  }

  triggerTouchPulse(): void {
    this.activeDevice = 'touch';
    this.pendingPulse = true;
  }

  triggerTouchAnchor(): void {
    this.activeDevice = 'touch';
    this.pendingAnchor = true;
  }

  /** Chamado ao segurar e arrastar o botão RAIO no touch ou o mouse no desktop */
  setBoltAim(active: boolean, angleRad: number | null): void {
    this.aimActive = active;
    if (angleRad !== null) {
      this.aimAngle = angleRad;
    }
  }

  releaseBoltAim(angleRad: number | null): void {
    this.aimActive = false;
    if (angleRad !== null) {
      this.aimAngle = angleRad;
    }
    this.pendingBoltRelease = true;
  }

  poll(): InputState {
    let kbX = 0;
    if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) kbX -= 1;
    if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) kbX += 1;
    const kbCrouch = this.keys.has('ArrowDown') || this.keys.has('KeyS');
    const kbJump = this.keys.has('Space') || this.keys.has('ArrowUp') || this.keys.has('KeyW');

    let gpX = 0;
    let gpCrouch = false;
    let gpJump = false;
    const pads = typeof navigator !== 'undefined' && navigator.getGamepads ? navigator.getGamepads() : [];
    for (let i = 0; i < pads.length; i++) {
      const gp = pads[i];
      if (!gp) continue;
      const ax = gp.axes[0] ?? 0;
      const ay = gp.axes[1] ?? 0;
      if (Math.abs(ax) > 0.22) {
        gpX = ax;
        this.activeDevice = 'gamepad';
      }
      if (gp.buttons[14]?.pressed) gpX = -1;
      if (gp.buttons[15]?.pressed) gpX = 1;
      if (ay > 0.52 || gp.buttons[13]?.pressed) gpCrouch = true;

      const jNow = !!(gp.buttons[0]?.pressed || gp.buttons[12]?.pressed);
      if (jNow && !this.prevGpJump) this.pendingJump = true;
      this.prevGpJump = jNow;
      gpJump = jNow;

      const iNow = !!gp.buttons[1]?.pressed;
      if (iNow && !this.prevGpInteract) this.pendingInteract = true;
      this.prevGpInteract = iNow;

      const dNow = !!(gp.buttons[2]?.pressed || gp.buttons[5]?.pressed);
      if (dNow && !this.prevGpDash) this.pendingDash = true;
      this.prevGpDash = dNow;

      const pNow = !!(gp.buttons[3]?.pressed || gp.buttons[4]?.pressed);
      if (pNow && !this.prevGpPulse) this.pendingPulse = true;
      this.prevGpPulse = pNow;

      const bNow = !!gp.buttons[7]?.pressed;
      if (bNow && !this.prevGpBolt) this.pendingBoltQuick = true;
      this.prevGpBolt = bNow;

      const aNow = !!gp.buttons[6]?.pressed;
      if (aNow && !this.prevGpAnchor) this.pendingAnchor = true;
      this.prevGpAnchor = aNow;
    }

    const moveX =
      Math.abs(this.touchMoveX) > 0.08
        ? this.touchMoveX
        : Math.abs(gpX) > 0.08
          ? gpX
          : kbX;

    const state: InputState = {
      moveX,
      crouch: this.touchCrouch || gpCrouch || kbCrouch,
      jumpHeld: this.touchJumpHeld || gpJump || kbJump,
      jumpPressed: this.pendingJump,
      dashPressed: this.pendingDash,
      interactPressed: this.pendingInteract,
      pulsePressed: this.pendingPulse,
      anchorPressed: this.pendingAnchor,
      boltAiming: this.aimActive,
      boltAimAngle: this.aimAngle,
      boltReleaseFired: this.pendingBoltRelease,
      boltQuickFired: this.pendingBoltQuick,
    };

    this.pendingJump = false;
    this.pendingDash = false;
    this.pendingInteract = false;
    this.pendingPulse = false;
    this.pendingAnchor = false;
    this.pendingBoltRelease = false;
    this.pendingBoltQuick = false;

    return state;
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
    }
    this.activeDevice = 'keyboard';
    const wasDown = this.keys.has(e.code);
    this.keys.add(e.code);
    if (!wasDown) {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        this.pendingJump = true;
      }
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyK') {
        this.pendingDash = true;
      }
      if (e.code === 'KeyE' || e.code === 'Enter') {
        this.pendingInteract = true;
      }
      if (e.code === 'KeyQ' || e.code === 'KeyF') {
        this.pendingPulse = true;
      }
      if (e.code === 'KeyX' || e.code === 'KeyC') {
        this.pendingBoltQuick = true;
      }
      if (e.code === 'KeyG') {
        this.pendingAnchor = true;
      }
    }
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };
}
