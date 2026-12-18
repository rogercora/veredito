import type { CameraZone } from '../levels/LevelSchema';

export interface CameraTarget {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  aiming?: boolean;
}

/**
 * Câmera Cinematográfica Centrada (estilo Inside / Unravel / Ori):
 * - Guarda o ponto central (centerX, centerY) e aplica zoom em torno do centro da tela!
 * - Suporta Panning dramático (oneShot Look-At) para destacar eventos à frente na fase
 * - Zoom-in intimista em poças/ecos, zoom-out épico em vistas abertas, micro-zoom ao mirar o Raio
 * - Trauma shake + Letterbox suave
 */
export class CameraSystem {
  public centerX = 640;
  public centerY = 360;
  public zoom = 1;
  public shakeX = 0;
  public shakeY = 0;
  public letterbox = 0;

  private lookAheadX = 0;
  private lookAheadY = 0;
  private trauma = 0;
  private time = 0;

  private focusPoint: { x: number; y: number; zoom: number; timer: number; letterbox: number } | null = null;
  private triggeredOneShots = new Set<string>();

  public viewW = 1280;
  public viewH = 720;

  /** Coordenada top-left visível no mundo (para parallax e culling) */
  get x(): number {
    return this.centerX - (this.viewW * 0.5) / this.zoom;
  }

  get y(): number {
    return this.centerY - (this.viewH * 0.5) / this.zoom;
  }

  setViewport(viewW: number, viewH: number): void {
    this.viewW = viewW;
    this.viewH = viewH;
  }

  snapTo(targetX: number, targetY: number, worldWidth: number, worldHeight: number): void {
    this.zoom = 0.84; // Começa levemente afastado para dar sensação imediata de movimento cinematográfico
    this.letterbox = 0.7;
    this.centerX = this.clamp(targetX + 120, this.viewW * 0.5, Math.max(this.viewW * 0.5, worldWidth - this.viewW * 0.5));
    this.centerY = this.clamp(targetY - 90, this.viewH * 0.38, Math.max(this.viewH * 0.5, worldHeight - this.viewH * 0.5));
    this.lookAheadX = 0;
    this.lookAheadY = 0;
    this.focusPoint = null;
    this.triggeredOneShots.clear();
  }

  addTrauma(amount: number): void {
    this.trauma = Math.min(1, this.trauma + amount);
  }

  focusOn(x: number, y: number, duration: number, zoom = 0.82, letterbox = 0.85): void {
    this.focusPoint = { x, y, zoom, timer: duration, letterbox };
  }

  update(
    dt: number,
    target: CameraTarget,
    worldWidth: number,
    worldHeight: number,
    zones: CameraZone[] = [],
  ): void {
    this.time += dt;

    // 1. Avalia Camera Triggers da fase
    let activeZone: CameraZone | null = null;
    for (const z of zones) {
      if (target.x >= z.x && target.x <= z.x + z.w) {
        if (z.oneShot) {
          if (this.triggeredOneShots.has(z.id)) continue;
          this.triggeredOneShots.add(z.id);
          this.focusOn(
            z.lookAtX ?? target.x + 360,
            z.lookAtY ?? target.y - 95,
            z.holdDuration ?? 2.4,
            z.zoom ?? 0.8,
            z.letterbox ?? 0.9,
          );
          break;
        } else {
          activeZone = z;
          break;
        }
      }
    }

    // 2. Define centro desejado e zoom
    let desiredZoom = activeZone?.zoom ?? 1.02;
    let desiredLetterbox = activeZone?.letterbox ?? 0;

    if (target.aiming) {
      desiredZoom *= 1.12;
      desiredLetterbox = Math.max(desiredLetterbox, 0.45);
    }

    const targetLookX = target.facing * 125 + target.vx * 0.25;
    const targetLookY = Math.abs(target.vy) > 220 ? Math.sign(target.vy) * 45 : -28;
    this.lookAheadX += (targetLookX - this.lookAheadX) * (1 - Math.exp(-dt * 3.8));
    this.lookAheadY += (targetLookY - this.lookAheadY) * (1 - Math.exp(-dt * 3.2));

    let desiredCX = target.x + this.lookAheadX;
    let desiredCY = target.y - 84 + this.lookAheadY;

    if (activeZone) {
      const pull = activeZone.pullStrength ?? 0.55;
      if (activeZone.lookAtX !== undefined) desiredCX = desiredCX * (1 - pull) + activeZone.lookAtX * pull;
      if (activeZone.lookAtY !== undefined) desiredCY = desiredCY * (1 - pull) + activeZone.lookAtY * pull;
      if (activeZone.offsetY !== undefined) desiredCY += activeZone.offsetY;
    }

    // Pan cinematográfico temporário (sobrescreve suavemente para destacar um evento!)
    if (this.focusPoint) {
      this.focusPoint.timer -= dt;
      desiredCX = this.focusPoint.x;
      desiredCY = this.focusPoint.y;
      desiredZoom = this.focusPoint.zoom;
      desiredLetterbox = this.focusPoint.letterbox;
      if (this.focusPoint.timer <= 0) {
        this.focusPoint = null;
      }
    }

    // Interpolação cinematográfica suave (usa rawDt para funcionar bem mesmo em slow-motion!)
    const zoomLerp = 1 - Math.exp(-dt * 3.0);
    this.zoom += (desiredZoom - this.zoom) * zoomLerp;

    const lbLerp = 1 - Math.exp(-dt * 4.5);
    this.letterbox += (desiredLetterbox - this.letterbox) * lbLerp;

    const halfW = (this.viewW * 0.5) / this.zoom;
    const halfH = (this.viewH * 0.5) / this.zoom;

    desiredCX = this.clamp(desiredCX, halfW, Math.max(halfW, worldWidth - halfW));
    desiredCY = this.clamp(desiredCY, halfH - 120, Math.max(halfH, worldHeight - halfH));

    const posRate = this.focusPoint ? 3.2 : 5.4;
    const posLerp = 1 - Math.exp(-dt * posRate);
    this.centerX += (desiredCX - this.centerX) * posLerp;
    this.centerY += (desiredCY - this.centerY) * posLerp;

    // 3. Trauma-based shake
    if (this.trauma > 0) {
      this.trauma = Math.max(0, this.trauma - dt * 2.1);
      const mag = this.trauma * this.trauma * 15;
      this.shakeX = Math.sin(this.time * 61.3) * mag;
      this.shakeY = Math.cos(this.time * 47.7) * mag;
    } else {
      this.shakeX = 0;
      this.shakeY = 0;
    }
  }

  private clamp(v: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, v));
  }
}
