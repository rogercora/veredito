import { Container, Graphics, Sprite } from 'pixi.js';
import type { Guardian } from '../entities/Guardian';
import type { Player } from '../entities/Player';
import { createRadialGlowTexture } from './ArtAssetLoader';

/**
 * Renderização do Guardião fiel ao protótipo original (public/veredito.html):
 * - Halo externo difuso proporcional (bloom aditivo)
 * - Trilha etérea fluida acompanhando o movimento
 * - 2 Anéis orbitais elípticos girando em sentidos opostos (identidade alienígena orgânica)
 * - Núcleo branco puro delicado (5.2px)
 * (Filamentos elétricos aparecem apenas ao mirar/disparar a Descarga Elétrica!)
 */
export class GuardianRenderer {
  public readonly container = new Container();
  private auraSprite: Sprite;
  private trailGfx = new Graphics();
  private ring1Container = new Container();
  private ring2Container = new Container();
  private ring1Gfx = new Graphics();
  private ring2Gfx = new Graphics();
  private anchorGfx = new Graphics();
  private coreGfx = new Graphics();

  constructor() {
    const auraTex = createRadialGlowTexture(256, [
      [0, 'rgba(255, 255, 255, 0.85)'],
      [0.18, 'rgba(255, 255, 255, 0.55)'],
      [0.55, 'rgba(255, 255, 255, 0.14)'],
      [1, 'rgba(255, 255, 255, 0)'],
    ]);

    this.auraSprite = new Sprite(auraTex);
    this.auraSprite.anchor.set(0.5);
    this.auraSprite.blendMode = 'add';

    this.trailGfx.blendMode = 'add';
    this.ring1Gfx.blendMode = 'add';
    this.ring2Gfx.blendMode = 'add';
    this.anchorGfx.blendMode = 'add';
    this.coreGfx.blendMode = 'add';

    this.ring1Container.addChild(this.ring1Gfx);
    this.ring2Container.addChild(this.ring2Gfx);

    this.container.addChild(
      this.auraSprite,
      this.trailGfx,
      this.ring1Container,
      this.ring2Container,
      this.anchorGfx,
      this.coreGfx,
    );
  }

  update(guardian: Guardian, player: Player, time: number): void {
    const gx = guardian.x;
    const gy = guardian.y;
    const pulse = 1 + Math.sin(time * (guardian.mood === 'fear' ? 9 : 3.2)) * 0.11 + guardian.pulseGlow * 0.25;
    const color = guardian.colorHex;

    // 1. Halo externo difuso (auraR = 96 * pulse, ou 58 em recoil)
    const auraR = (guardian.mood === 'recoil' ? 58 : 96) * pulse;
    this.auraSprite.x = gx;
    this.auraSprite.y = gy;
    this.auraSprite.width = auraR * 2;
    this.auraSprite.height = auraR * 2;
    this.auraSprite.tint = color;

    // 2. Trilha etérea fluida
    const tg = this.trailGfx;
    tg.clear();
    const len = guardian.trail.length;
    for (let i = 1; i < len; i++) {
      const p = guardian.trail[i];
      if (p.life <= 0) continue;
      const r = Math.max(1, (1 - i / len) * 8);
      tg.circle(p.x, p.y, r);
      tg.fill({ color, alpha: p.life * 0.25 });
    }

    // 3. Dois anéis orbitais elípticos girando em sentidos opostos
    this.ring1Container.x = gx;
    this.ring1Container.y = gy;
    this.ring1Container.rotation = guardian.orbitAngle + 0.4;
    this.ring1Gfx.clear();
    this.ring1Gfx.ellipse(0, 0, 22 * pulse, 9 * pulse);
    this.ring1Gfx.stroke({ color, width: 1.2, alpha: 0.48 });

    this.ring2Container.x = gx;
    this.ring2Container.y = gy;
    this.ring2Container.rotation = -guardian.orbitAngle * 0.8 - 0.5;
    this.ring2Gfx.clear();
    this.ring2Gfx.ellipse(0, 0, 18 * pulse, 7 * pulse);
    this.ring2Gfx.stroke({ color, width: 1.2, alpha: 0.44 });

    // 3b. Indicador sutil de âncora e fio direcional ao se separar do Guardião
    const ag = this.anchorGfx;
    ag.clear();
    if (guardian.anchored) {
      const aPulse = Math.sin(time * 3.5);
      ag.ellipse(gx, gy + 26, 26 + aPulse * 4, 7 + aPulse * 1.4);
      ag.stroke({ color, width: 1.4, alpha: 0.44 });
      ag.moveTo(gx, gy + 10);
      ag.lineTo(gx, gy + 26);
      ag.stroke({ color, width: 1.2, alpha: 0.3 });

      if (guardian.separationFactor > 0.25) {
        const px = player.x;
        const py = player.y - 42;
        const dx = gx - px;
        const dy = gy - py;
        const dist = Math.hypot(dx, dy) || 1;
        const len = Math.min(72, dist);
        const tx = px + (dx / dist) * len;
        const ty = py + (dy / dist) * len;
        const cueAlpha = 0.16 + guardian.separationFactor * 0.24;
        ag.moveTo(px + (dx / dist) * 18, py + (dy / dist) * 18);
        ag.lineTo(tx, ty);
        ag.stroke({ color, width: 1.2, alpha: cueAlpha });
        ag.circle(tx, ty, 2.4);
        ag.fill({ color, alpha: cueAlpha * 1.3 });
      }
    }

    // 4. Núcleo luminoso branco puro (5.2px * pulse)
    const cg = this.coreGfx;
    cg.clear();
    cg.circle(gx, gy, 5.2 * pulse);
    cg.fill({ color: 0xffffff, alpha: 1 });
  }
}
