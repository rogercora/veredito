import { BlurFilter, Container, Graphics, Sprite, Texture } from 'pixi.js';
import type { Guardian } from '../entities/Guardian';
import type { Player } from '../entities/Player';
import type { ActPalette } from '../levels/palettes';
import { createRadialGlowTexture, tryLoadCustomTexture } from './ArtAssetLoader';
import type { ElectricArcVfx, PulseWaveVfx, RuntimeSwitch } from './EffectsRenderer';

interface Particle {
  sprite: Sprite;
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseAlpha: number;
  phase: number;
}

/**
 * Iluminação Dinâmica Real + Partículas Bokeh/Cinzas + Primeiro Plano Desfocado com Sprites Pintados!
 */
export class AtmosphereAndLighting {
  public readonly worldParticles = new Container();
  public readonly foregroundFrame = new Container();
  public readonly screenOverlay = new Container();

  private particles: Particle[] = [];
  private vignetteGfx = new Graphics();

  private lightCanvas: HTMLCanvasElement;
  private lightCtx: CanvasRenderingContext2D;
  private lightTexture: Texture;
  private lightSprite: Sprite;
  private ambientDarkness = 0.28;

  constructor() {
    this.lightCanvas = document.createElement('canvas');
    this.lightCanvas.width = 480;
    this.lightCanvas.height = 270;
    this.lightCtx = this.lightCanvas.getContext('2d')!;
    this.lightTexture = Texture.from(this.lightCanvas);
    this.lightSprite = new Sprite(this.lightTexture);

    const blur = new BlurFilter({ strength: 3.5, quality: 2 });
    this.foregroundFrame.filters = [blur];

    this.screenOverlay.addChild(this.lightSprite, this.vignetteGfx);
  }

  async build(worldWidth: number, groundY: number, palette: ActPalette): Promise<void> {
    // Mantém escuridão equilibrada para valorizar a pintura rica do Art Kit!
    this.ambientDarkness = Math.min(0.28, palette.ambientDarkness);

    for (const p of this.particles) p.sprite.destroy();
    this.particles = [];
    this.foregroundFrame.removeChildren();

    const bokehTex = createRadialGlowTexture(48, [
      [0, 'rgba(255, 255, 255, 0.95)'],
      [0.35, 'rgba(255, 255, 255, 0.42)'],
      [0.75, 'rgba(255, 255, 255, 0.08)'],
      [1, 'rgba(255, 255, 255, 0)'],
    ]);

    for (let i = 0; i < 52; i++) {
      const isBokeh = i % 5 === 0;
      const sp = new Sprite(bokehTex);
      sp.anchor.set(0.5);
      sp.tint = isBokeh ? palette.warmAccent : palette.particleColor;
      sp.scale.set(isBokeh ? 0.42 + Math.random() * 0.5 : 0.09 + Math.random() * 0.13);
      if (isBokeh) sp.blendMode = 'add';

      const px = Math.random() * worldWidth;
      const py = 50 + Math.random() * (groundY - 30);
      sp.x = px;
      sp.y = py;
      this.worldParticles.addChild(sp);

      this.particles.push({
        sprite: sp,
        x: px,
        y: py,
        vx: -10 - Math.random() * 18,
        vy: isBokeh ? -4 + Math.random() * 8 : 9 + Math.random() * 15,
        baseAlpha: isBokeh ? 0.18 + Math.random() * 0.14 : 0.28 + Math.random() * 0.34,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Primeiro plano desfocado com os sprites pintados (viga, cabos, galho)!
    const [beamTex, cablesTex, branchTex] = await Promise.all([
      tryLoadCustomTexture('/assets/art/act1/processed/fg_beam.png'),
      tryLoadCustomTexture('/assets/art/act1/processed/fg_cables.png'),
      tryLoadCustomTexture('/assets/art/act1/processed/fg_branch.png'),
    ]);

    for (let i = 0; i < 9; i++) {
      const fx = 280 + i * 640;
      const mod = i % 3;
      if (mod === 0 && cablesTex) {
        const sp = new Sprite(cablesTex);
        sp.x = fx;
        sp.y = -20;
        sp.scale.set(0.95);
        sp.tint = 0x26323d;
        sp.alpha = 0.85;
        this.foregroundFrame.addChild(sp);
      } else if (mod === 1 && branchTex) {
        const sp = new Sprite(branchTex);
        sp.x = fx;
        sp.y = -15;
        sp.scale.set(0.85);
        sp.tint = 0x232d36;
        sp.alpha = 0.82;
        this.foregroundFrame.addChild(sp);
      } else if (beamTex) {
        const sp = new Sprite(beamTex);
        sp.x = fx;
        sp.y = groundY + 12;
        sp.scale.set(0.88);
        sp.tint = 0x202932;
        sp.alpha = 0.88;
        this.foregroundFrame.addChild(sp);
      }
    }
  }

  update(
    dt: number,
    time: number,
    camX: number,
    camY: number,
    zoom: number,
    viewW: number,
    viewH: number,
    worldWidth: number,
    groundY: number,
    player: Player,
    guardian: Guardian,
    switches: RuntimeSwitch[],
    arcs: ElectricArcVfx[],
    waves: PulseWaveVfx[],
  ): void {
    for (const p of this.particles) {
      p.x += (p.vx + Math.sin(time * 0.9 + p.phase) * 9) * dt;
      p.y += p.vy * dt;
      if (p.x < -40) p.x = worldWidth + 40;
      if (p.y > groundY + 20) p.y = 40;
      if (p.y < 20) p.y = groundY - 20;

      p.sprite.x = p.x;
      p.sprite.y = p.y;
      p.sprite.alpha = p.baseAlpha * (0.72 + Math.sin(time * 1.8 + p.phase) * 0.28);
    }

    this.foregroundFrame.x = -camX * 1.28;
    this.foregroundFrame.y = -camY * 1.08;

    // Lightmap dinâmico suave
    const lw = this.lightCanvas.width;
    const lh = this.lightCanvas.height;
    const lctx = this.lightCtx;
    const sx = (lw / viewW) * zoom;
    const sy = (lh / viewH) * zoom;

    lctx.globalCompositeOperation = 'source-over';
    lctx.clearRect(0, 0, lw, lh);
    const darkness = player.aimingBolt ? this.ambientDarkness + 0.2 : this.ambientDarkness;
    lctx.fillStyle = `rgba(3, 6, 12, ${darkness})`;
    lctx.fillRect(0, 0, lw, lh);

    lctx.globalCompositeOperation = 'destination-out';
    const cutLight = (wx: number, wy: number, radius: number, strength = 1) => {
      const lx = (wx - camX) * sx;
      const ly = (wy - camY) * sy;
      const lr = radius * sx;
      if (lx + lr < 0 || lx - lr > lw || ly + lr < 0 || ly - lr > lh) return;
      const g = lctx.createRadialGradient(lx, ly, lr * 0.08, lx, ly, lr);
      g.addColorStop(0, `rgba(0,0,0,${strength})`);
      g.addColorStop(0.55, `rgba(0,0,0,${strength * 0.48})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      lctx.fillStyle = g;
      lctx.beginPath();
      lctx.arc(lx, ly, lr, 0, Math.PI * 2);
      lctx.fill();
    };

    cutLight(guardian.x, guardian.y, 350, 0.96);
    cutLight(player.x, player.y - 36, 240, 0.94);

    for (const sw of switches) {
      if (sw.activated) cutLight(sw.x, sw.y - 48, 195, 0.92);
    }
    for (const pw of waves) {
      cutLight(pw.x, pw.y, pw.r + 75, pw.life * 0.88);
    }
    for (const arc of arcs) {
      const a = Math.max(0, arc.life / arc.maxLife);
      cutLight((arc.x1 + arc.x2) * 0.5, (arc.y1 + arc.y2) * 0.5, 195, a * 0.9);
      cutLight(arc.x2, arc.y2, 165, a * 0.95);
    }

    this.lightTexture.source.update();
    this.lightSprite.width = viewW;
    this.lightSprite.height = viewH;

    // Vinheta cinematográfica
    const vg = this.vignetteGfx;
    vg.clear();
    const border = Math.max(viewW, viewH) * 0.13;
    vg.rect(0, 0, viewW, border * 0.36);
    vg.fill({ color: 0x020408, alpha: 0.3 });
    vg.rect(0, viewH - border * 0.46, viewW, border * 0.46);
    vg.fill({ color: 0x020408, alpha: 0.42 });
  }
}
