import { Container, Graphics } from 'pixi.js';
import type { Guardian } from '../entities/Guardian';
import type { Player } from '../entities/Player';
import type { ActPalette } from '../levels/palettes';
import type { PuddleDef } from '../levels/LevelSchema';

/**
 * Renderiza poças d'água cinematográficas com reflexo em tempo real do protagonista e Guardião,
 * ondulações de passos e o efeito especial "Vislumbre Pré-Clarão" (gancho de curiosidade da Fase 1-1).
 */
export class WaterReflection {
  public readonly container = new Container();
  private gfx = new Graphics();
  private puddles: PuddleDef[] = [];
  private palette!: ActPalette;
  private ripples: Array<{ x: number; y: number; r: number; life: number }> = [];

  public visionFlash = 0; // 0..1 quando o jogador pisa na poça da visão pré-Clarão

  constructor() {
    this.container.addChild(this.gfx);
  }

  build(puddles: PuddleDef[], palette: ActPalette): void {
    this.puddles = puddles;
    this.palette = palette;
    this.ripples = [];
    this.visionFlash = 0;
  }

  spawnRipple(x: number, y: number): void {
    this.ripples.push({ x, y, r: 4, life: 1 });
    if (this.ripples.length > 18) this.ripples.shift();
  }

  update(dt: number, time: number, player: Player, guardian: Guardian): void {
    const g = this.gfx;
    g.clear();

    // Decai o vislumbre pré-Clarão suavemente
    this.visionFlash = Math.max(0, this.visionFlash - dt * 0.65);

    for (const p of this.puddles) {
      const cx = p.x + p.w * 0.5;
      const cy = p.y + 4;

      // Base espelhada da poça (elipse suave estilo arte conceitual)
      const isVision = p.preFlashVision && this.visionFlash > 0.02;
      const baseColor = isVision ? 0x62b4e8 : this.palette.skyHorizon;
      const baseAlpha = isVision ? 0.45 + this.visionFlash * 0.4 : 0.36;

      g.ellipse(cx, cy, p.w * 0.5, 11);
      g.fill({ color: baseColor, alpha: baseAlpha });

      // Reflexo invertido do protagonista se estiver sobre a poça
      if (player.x > p.x - 18 && player.x < p.x + p.w + 18 && Math.abs(player.y - p.y) < 120) {
        const distFade = Math.max(0, 1 - Math.abs(player.y - p.y) / 120);
        const wobble = Math.sin(time * 5.5) * 2.5;
        g.ellipse(player.x + wobble, cy + 2, 11, 5.5);
        g.fill({ color: 0x091119, alpha: 0.52 * distFade });
        // Reflexo do cachecol terracota
        g.ellipse(player.x - player.facing * 6 + wobble, cy + 3, 8, 2.5);
        g.fill({ color: 0xd6684f, alpha: 0.36 * distFade });
      }

      // Reflexo luminoso do Guardião na água
      if (guardian.x > p.x - 60 && guardian.x < p.x + p.w + 60) {
        const shimmer = Math.sin(time * 4.2 + p.x) * 4;
        g.ellipse(guardian.x + shimmer, cy + 1, 26, 5.5);
        g.fill({ color: guardian.colorHex, alpha: 0.34 });
        g.ellipse(guardian.x + shimmer * 0.6, cy + 1, 10, 2.5);
        g.fill({ color: 0xffffff, alpha: 0.55 });
      }

      // Se for a poça do gancho de curiosidade, pisca nuvens douradas pré-Clarão
      if (isVision) {
        g.ellipse(cx - 28, cy + 1, 44, 4.5);
        g.fill({ color: 0xffe59e, alpha: this.visionFlash * 0.65 });
        g.ellipse(cx + 35, cy + 2, 34, 3.5);
        g.fill({ color: 0xffffff, alpha: this.visionFlash * 0.5 });
      }

      // Brilho de borda sutil
      g.ellipse(cx, cy, p.w * 0.5, 11);
      g.stroke({ color: this.palette.rimColor, width: 1, alpha: 0.28 });
    }

    // Ondulações concêntricas ao pisar na poça
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i];
      rp.r += dt * 42;
      rp.life -= dt * 1.15;
      if (rp.life <= 0) {
        this.ripples.splice(i, 1);
        continue;
      }
      g.ellipse(rp.x, rp.y + 3, rp.r, rp.r * 0.22);
      g.stroke({ color: this.palette.rimColor, width: 1.2, alpha: rp.life * 0.45 });
    }
  }
}

