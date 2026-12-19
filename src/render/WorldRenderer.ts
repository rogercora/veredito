import { Container, Graphics, Sprite, TilingSprite } from 'pixi.js';
import type { LevelDefinition, PropDef } from '../levels/LevelSchema';
import type { ActPalette } from '../levels/palettes';
import { tryLoadCustomTexture } from './ArtAssetLoader';

const PROP_TEXTURE_URLS: Record<PropDef['kind'], string> = {
  car: '/assets/art/act1/processed/prop_car.png',
  lampPost: '/assets/art/act1/processed/prop_lamp.png',
  sign: '/assets/art/act1/processed/prop_sign.png',
  rubble: '/assets/art/act1/processed/prop_rubble1.png',
  bush: '/assets/art/act1/processed/prop_grass1.png',
  treeDead: '/assets/art/act1/processed/prop_tree.png',
  ruinArch: '/assets/art/act1/processed/prop_rubble2.png',
  billboard: '/assets/art/act1/processed/prop_sign.png',
};

const GRASS_VARIANTS = [
  '/assets/art/act1/processed/prop_grass1.png',
  '/assets/art/act1/processed/prop_grass2.png',
  '/assets/art/act1/processed/prop_grass3.png',
];

/**
 * Renderiza o plano jogável com o Art Kit Pintado:
 * - Solo com `ground.png` repetido sem emenda (`TilingSprite`) mostrando asfalto rachado, poças e terra
 * - Props pintados reais (carros enferrujados, árvores mortas, postes, placas, entulho, capim)
 * - Ecos do passado, Fragmentos de Ressonância e Portal de saída luminoso
 */
export class WorldRenderer {
  public readonly container = new Container();
  private propsLayer = new Container();
  private groundLayer = new Container();
  private dynamicLayer = new Graphics();

  private shardPositions: Array<{ id: string; x: number; y: number; collected: boolean }> = [];
  private memoryPositions: Array<{ id: string; x: number; y: number; found: boolean }> = [];
  private exitPos = { x: 0, y: 0 };
  private palette!: ActPalette;

  async build(level: LevelDefinition, palette: ActPalette): Promise<void> {
    this.palette = palette;
    this.container.removeChildren();
    this.propsLayer.removeChildren();
    this.groundLayer.removeChildren();
    this.dynamicLayer.clear();

    this.shardPositions = level.shards.map((s) => ({ ...s, collected: false }));
    this.memoryPositions = level.memories.map((m) => ({ id: m.id, x: m.x, y: m.y, found: false }));
    this.exitPos = { x: level.exit.x, y: level.exit.y };

    // Pré-carrega texturas pintadas do chão e props
    const groundTex = await tryLoadCustomTexture('/assets/art/act1/processed/ground.png');
    const grassTexs = await Promise.all(GRASS_VARIANTS.map((u) => tryLoadCustomTexture(u)));

    // 1. Props Pintados Reais
    for (let i = 0; i < level.props.length; i++) {
      const prop = level.props[i];
      const url = prop.customTexture ?? PROP_TEXTURE_URLS[prop.kind];
      const tex =
        prop.kind === 'bush'
          ? (grassTexs[i % grassTexs.length] ?? (await tryLoadCustomTexture(url)))
          : await tryLoadCustomTexture(url);

      if (tex) {
        const sp = new Sprite(tex);
        sp.anchor.set(0.5, 1);
        sp.x = prop.x;
        sp.y = prop.y + 8;

        const targetH = this.getPropTargetHeight(prop.kind) * (prop.scale ?? 1);
        const s = targetH / Math.max(1, tex.height);
        sp.scale.set(prop.flip ? -s : s, s);
        sp.tint = 0x8c9da8;
        sp.alpha = 0.86;
        this.propsLayer.addChild(sp);
      }
    }

    // 2. Terreno & Plataformas
    const fallbackGfx = new Graphics();
    for (const p of level.platforms) {
      if (p.kind === 'ground' && groundTex) {
        // Solo pintado sem emenda com TilingSprite!
        const tileScale = 0.62;
        const tile = new TilingSprite({
          texture: groundTex,
          width: p.w,
          height: Math.max(p.h, groundTex.height * tileScale),
        });
        tile.x = p.x;
        tile.y = p.y - 24; // Alinha a superfície pisável do asfalto com o collider p.y!
        tile.tileScale.set(tileScale, tileScale);
        tile.tint = 0xc4d0d8;
        this.groundLayer.addChild(tile);
      } else if (p.kind === 'beam') {
        fallbackGfx.roundRect(p.x, p.y, p.w, p.h, 3);
        fallbackGfx.fill({ color: 0x25303a });
        fallbackGfx.rect(p.x, p.y, p.w, 6);
        fallbackGfx.fill({ color: 0x455868 });
        fallbackGfx.stroke({ color: 0x0d1319, width: 2 });
      } else {
        // Paredes de wall-jump, ledges e blocos de concreto
        fallbackGfx.roundRect(p.x, p.y, p.w, p.h, 3);
        fallbackGfx.fill({ color: 0x1d2731 });
        fallbackGfx.rect(p.x + 2, p.y, p.w - 4, 5);
        fallbackGfx.fill({ color: 0x4f6475 });
        fallbackGfx.moveTo(p.x + 2, p.y + 1);
        fallbackGfx.lineTo(p.x + p.w - 2, p.y + 1);
        fallbackGfx.stroke({ color: palette.rimColor, width: 1.5, alpha: 0.4 });
      }
    }
    this.groundLayer.addChild(fallbackGfx);

    this.container.addChild(this.propsLayer, this.groundLayer, this.dynamicLayer);
  }

  private getPropTargetHeight(kind: PropDef['kind']): number {
    switch (kind) {
      case 'treeDead':
        return 260;
      case 'lampPost':
        return 235;
      case 'billboard':
      case 'sign':
        return 175;
      case 'car':
        return 112;
      case 'ruinArch':
      case 'rubble':
        return 76;
      case 'bush':
        return 62;
    }
  }

  markShardCollected(id: string): void {
    const s = this.shardPositions.find((x) => x.id === id);
    if (s) s.collected = true;
  }

  markMemoryFound(id: string): void {
    const m = this.memoryPositions.find((x) => x.id === id);
    if (m) m.found = true;
  }

  update(time: number): void {
    const g = this.dynamicLayer;
    g.clear();

    // Ecos do passado
    for (const m of this.memoryPositions) {
      const bob = Math.sin(time * 2.4 + m.x * 0.02) * 5;
      const alpha = m.found ? 0.25 : 0.9;
      g.circle(m.x, m.y - 28 + bob, 16);
      g.fill({ color: this.palette.warmAccent, alpha: alpha * 0.2 });
      g.circle(m.x, m.y - 28 + bob, 4.8);
      g.fill({ color: 0xfff5d6, alpha });
    }

    // Fragmentos de Ressonância
    for (const s of this.shardPositions) {
      if (s.collected) continue;
      const bob = Math.sin(time * 3.1 + s.x) * 6;
      const cy = s.y + bob;
      g.circle(s.x, cy, 24);
      g.fill({ color: this.palette.cyanAccent, alpha: 0.16 });
      g.poly([s.x, cy - 14, s.x + 8.5, cy, s.x, cy + 14, s.x - 8.5, cy]);
      g.fill({ color: 0xdaf9ff, alpha: 0.96 });
      g.stroke({ color: this.palette.cyanAccent, width: 1.5, alpha: 0.9 });
    }

    // Portal de saída
    const ex = this.exitPos.x;
    const ey = this.exitPos.y;
    const pulse = 0.55 + Math.sin(time * 2.0) * 0.2;
    g.rect(ex - 28, ey - 230, 56, 230);
    g.fill({ color: this.palette.warmAccent, alpha: 0.1 * pulse });
    g.rect(ex - 6, ey - 190, 12, 190);
    g.fill({ color: 0xfff3cc, alpha: 0.18 * pulse });
  }
}
