import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import type { Guardian } from '../entities/Guardian';
import type { Player } from '../entities/Player';
import type {
  RuntimeCrate,
  RuntimePlatform,
  RuntimeSpectralPlatform,
} from '../physics/PlayerController';
import { tryLoadCustomTexture } from './ArtAssetLoader';

export interface RuntimePlate {
  id: string;
  x: number;
  y: number;
  w: number;
  targetGateId: string;
  pressed: boolean;
}

export interface RuntimeSwitch {
  id: string;
  x: number;
  y: number;
  targetGateId?: string;
  label: string;
  activated: boolean;
}

export interface RuntimeSentinel {
  id: string;
  x: number;
  y: number;
  minX: number;
  maxX: number;
  speed: number;
  dir: 1 | -1;
  stunTimer: number;
  destroyed: boolean;
}

export interface ElectricArcVfx {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  life: number;
  maxLife: number;
  color: number;
  seed: number;
  width: number;
}

export interface PulseWaveVfx {
  x: number;
  y: number;
  r: number;
  maxR: number;
  life: number;
  color: number;
}

export interface SparkVfx {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: number;
}

/**
 * Renderiza todos os objetos interativos com sprites pintados reais (drone, crate, switch, barricade)
 * + efeitos elétricos, cones de busca, mira lenta e ondas do Pulso!
 */
export class EffectsRenderer {
  public readonly container = new Container();
  private worldItemsGfx = new Graphics();
  private spriteLayer = new Container();
  private vfxGfx = new Graphics();

  private droneTex: Texture | null = null;
  private crateTex: Texture | null = null;
  private switchTex: Texture | null = null;
  private barricadeTex: Texture | null = null;

  private spriteMap = new Map<string, Sprite>();

  constructor() {
    this.vfxGfx.blendMode = 'add';
    this.container.addChild(this.worldItemsGfx, this.spriteLayer, this.vfxGfx);
  }

  async load(): Promise<void> {
    const [drone, crate, sw, barricade] = await Promise.all([
      tryLoadCustomTexture('/assets/art/act1/processed/drone.png'),
      tryLoadCustomTexture('/assets/art/act1/processed/crate.png'),
      tryLoadCustomTexture('/assets/art/act1/processed/switch.png'),
      tryLoadCustomTexture('/assets/art/act1/processed/barricade.png'),
    ]);
    this.droneTex = drone;
    this.crateTex = crate;
    this.switchTex = sw;
    this.barricadeTex = barricade;
  }

  clearSprites(): void {
    this.spriteLayer.removeChildren();
    this.spriteMap.clear();
  }

  private getOrCreateSprite(key: string, tex: Texture): Sprite {
    let sp = this.spriteMap.get(key);
    if (!sp) {
      sp = new Sprite(tex);
      sp.anchor.set(0.5, 0.5);
      this.spriteLayer.addChild(sp);
      this.spriteMap.set(key, sp);
    }
    return sp;
  }

  update(
    time: number,
    player: Player,
    guardian: Guardian,
    platforms: RuntimePlatform[],
    spectral: RuntimeSpectralPlatform[],
    crates: RuntimeCrate[],
    plates: RuntimePlate[],
    switches: RuntimeSwitch[],
    sentinels: RuntimeSentinel[],
    arcs: ElectricArcVfx[],
    waves: PulseWaveVfx[],
    sparks: SparkVfx[],
    aimPreview: { endX: number; endY: number; lockedTarget: boolean } | null,
    dialogues?: Array<{ x: number; y: number; completed: boolean }>,
  ): void {
    const g = this.worldItemsGfx;
    g.clear();

    // 1. Barreiras Destrutíveis (sprite pintado) & Portões mecânicos
    for (const p of platforms) {
      if (p.destructible) {
        const key = `bar_${p.id ?? p.x}`;
        if (this.barricadeTex) {
          const sp = this.getOrCreateSprite(key, this.barricadeTex);
          sp.visible = !p.broken;
          if (!p.broken) {
            sp.x = p.x + p.w * 0.5;
            sp.y = p.y + p.h - 46;
            const s = 128 / Math.max(1, this.barricadeTex.height);
            sp.scale.set(s * 0.72, s);
          }
        } else if (!p.broken) {
          g.roundRect(p.x, p.y, p.w, p.h, 3);
          g.fill({ color: 0x26323d });
        }
      }
      if (p.gateId && !p.open) {
        g.roundRect(p.x, p.y, p.w, p.h, 2);
        g.fill({ color: 0x1a232e });
        g.stroke({ color: 0xf4c97a, width: 1.8, alpha: 0.65 });
        for (let gy = p.y + 14; gy < p.y + p.h - 10; gy += 22) {
          g.moveTo(p.x + 4, gy);
          g.lineTo(p.x + p.w - 4, gy);
          g.stroke({ color: 0x455a6e, width: 2.2 });
        }
      }
    }

    // 2. Caixas Empurráveis (sprite pintado!)
    for (const c of crates) {
      if (this.crateTex) {
        const sp = this.getOrCreateSprite(`crate_${c.id}`, this.crateTex);
        sp.x = c.x + c.w * 0.5;
        sp.y = c.y + c.h * 0.5 + 2;
        sp.width = c.w + 18;
        sp.height = c.h + 4;
      } else {
        g.roundRect(c.x, c.y, c.w, c.h, 4);
        g.fill({ color: 0x273544 });
      }
    }

    // 3. Placas de Pressão
    for (const pl of plates) {
      const h = pl.pressed ? 4 : 9;
      g.roundRect(pl.x, pl.y - h, pl.w, h, 2);
      g.fill({ color: pl.pressed ? 0x7ee8fa : 0xf4c97a, alpha: 0.9 });
    }

    // 4. Disjuntores Energizáveis (sprite pintado!)
    for (const sw of switches) {
      if (this.switchTex) {
        const sp = this.getOrCreateSprite(`sw_${sw.id}`, this.switchTex);
        sp.anchor.set(0.5, 1);
        sp.x = sw.x;
        sp.y = sw.y + 4;
        const s = 88 / Math.max(1, this.switchTex.height);
        sp.scale.set(s, s);
        sp.tint = sw.activated ? 0xffe9b0 : 0xdcebf2;
      }
      if (!sw.activated) {
        const pulse = 0.4 + Math.sin(time * 4.2) * 0.35;
        g.circle(sw.x, sw.y - 46, 18);
        g.stroke({ color: 0x7ee8fa, width: 1.5, alpha: pulse });
      } else {
        g.circle(sw.x, sw.y - 46, 22);
        g.fill({ color: 0xf6c453, alpha: 0.25 });
      }
    }

    // 5. Plataformas Espectrais
    for (const sp of spectral) {
      if (sp.timer > 0) {
        const a = Math.min(1, sp.timer / 1.2);
        g.roundRect(sp.x, sp.y, sp.w, sp.h, 4);
        g.fill({ color: 0x7ee8fa, alpha: 0.3 * a });
        g.stroke({ color: 0xd2f9ff, width: 2, alpha: 0.92 * a });
      } else {
        g.roundRect(sp.x, sp.y, sp.w, sp.h, 4);
        g.stroke({ color: 0x7ee8fa, width: 1, alpha: 0.18 });
      }
    }

    // 6. Drones Sentinelas (sprite pintado + cone de busca dinâmico!)
    for (const s of sentinels) {
      const bob = Math.sin(time * 3.4 + s.x * 0.02) * 6;
      const sy = s.y + bob;
      const stunned = s.stunTimer > 0;

      if (this.droneTex) {
        const sp = this.getOrCreateSprite(`drone_${s.id}`, this.droneTex);
        sp.visible = !s.destroyed;
        if (!s.destroyed) {
          sp.x = s.x;
          sp.y = sy;
          const sc = 62 / Math.max(1, this.droneTex.height);
          sp.scale.set(s.dir * sc, sc);
          sp.tint = stunned ? 0x7ee8fa : 0xffffff;
        }
      }

      if (!s.destroyed && !stunned) {
        g.poly([
          s.x + s.dir * 16, sy + 4,
          s.x + s.dir * 175, sy + 145,
          s.x + s.dir * 32, sy + 145,
        ]);
        g.fill({ color: 0xff5a45, alpha: 0.14 });
      }
    }

    // 7. Gatilhos de Diálogo / Transmissores (silhueta metálica + antena discreta)
    if (dialogues) {
      for (const d of dialogues) {
        g.roundRect(d.x - 12, d.y - 22, 24, 22, 3);
        g.fill({ color: 0x1b242f });
        g.stroke({ color: d.completed ? 0x4b5c6e : 0xf4c97a, width: 1.4, alpha: d.completed ? 0.5 : 0.85 });
        g.moveTo(d.x + 6, d.y - 22);
        g.lineTo(d.x + 10, d.y - 52);
        g.stroke({ color: 0x62758a, width: 1.6 });
        g.circle(d.x - 3, d.y - 11, 2.4);
        g.fill({ color: d.completed ? 0x4b5c6e : 0xf4c97a, alpha: d.completed ? 0.45 : 0.9 });
      }
    }

    // === VFX ADITIVOS ===
    const v = this.vfxGfx;
    v.clear();

    // Ondas de sinal âmbar dos diálogos ativos (ex.: Rádio na Neblina)
    if (dialogues) {
      for (const d of dialogues) {
        const tx = d.x + 10;
        const ty = d.y - 52;
        if (!d.completed) {
          const wave = (time * 0.85) % 1;
          v.circle(tx, ty, 3.2);
          v.fill({ color: 0xf6c453, alpha: 0.9 });
          v.circle(tx, ty, 5 + wave * 28);
          v.stroke({ color: 0xf4c97a, width: 1.6, alpha: (1 - wave) * 0.55 });
        } else {
          v.circle(tx, ty, 2.2);
          v.fill({ color: 0x6f8296, alpha: 0.35 });
        }
      }
    }

    if (player.aimingBolt && aimPreview) {
      const hand = player.handPosition;
      this.drawJaggedBolt(v, guardian.x, guardian.y, hand.x, hand.y, time * 18, 0x7ee8fa, 2.2, 0.85, 10);

      const dx = aimPreview.endX - hand.x;
      const dy = aimPreview.endY - hand.y;
      const dist = Math.hypot(dx, dy);
      const steps = Math.max(4, Math.floor(dist / 16));
      const aimColor = aimPreview.lockedTarget ? 0xffe082 : 0x7ee8fa;
      for (let i = 0; i < steps; i++) {
        const t = i / steps;
        v.circle(hand.x + dx * t, hand.y + dy * t, aimPreview.lockedTarget ? 2.4 : 1.7);
        v.fill({ color: aimColor, alpha: 0.72 * (1 - t * 0.35) });
      }

      const r = aimPreview.lockedTarget ? 18 + Math.sin(time * 24) * 3 : 12;
      v.circle(aimPreview.endX, aimPreview.endY, r);
      v.stroke({ color: aimColor, width: 2, alpha: 0.92 });
      v.circle(aimPreview.endX, aimPreview.endY, 4);
      v.fill({ color: 0xffffff, alpha: 0.95 });
    }

    for (const arc of arcs) {
      const a = Math.max(0, arc.life / arc.maxLife);
      this.drawJaggedBolt(v, arc.x1, arc.y1, arc.x2, arc.y2, arc.seed + time * 30, arc.color, arc.width * 2.4, a * 0.38, 16);
      this.drawJaggedBolt(v, arc.x1, arc.y1, arc.x2, arc.y2, arc.seed + time * 30, 0xffffff, arc.width, a * 0.95, 12);
    }

    for (const pw of waves) {
      v.circle(pw.x, pw.y, pw.r);
      v.stroke({ color: pw.color, width: 3.5 * pw.life, alpha: pw.life * 0.85 });
      v.circle(pw.x, pw.y, pw.r * 0.88);
      v.stroke({ color: 0xffffff, width: 1.5 * pw.life, alpha: pw.life * 0.45 });
    }

    for (const sp of sparks) {
      v.circle(sp.x, sp.y, 2.6 * sp.life);
      v.fill({ color: sp.color, alpha: sp.life });
    }
  }

  private drawJaggedBolt(
    g: Graphics,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    seed: number,
    color: number,
    width: number,
    alpha: number,
    jitter: number,
  ): void {
    const segs = 8;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;

    g.moveTo(x1, y1);
    for (let i = 1; i < segs; i++) {
      const t = i / segs;
      const offset = (Math.sin(seed * 7.3 + i * 19.1) * 0.65 + Math.cos(seed * 3.1 + i * 11.7) * 0.35) * jitter;
      g.lineTo(x1 + dx * t + nx * offset, y1 + dy * t + ny * offset);
    }
    g.lineTo(x2, y2);
    g.stroke({ color, width, alpha, cap: 'round', join: 'round' });
  }
}
