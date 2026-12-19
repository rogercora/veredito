import { Container, Graphics, Sprite, Texture, TilingSprite } from 'pixi.js';
import type { LevelDefinition } from '../levels/LevelSchema';
import type { ActPalette } from '../levels/palettes';
import {
  createRadialGlowTexture,
  createVerticalGradientTexture,
  tryLoadCustomTexture,
} from './ArtAssetLoader';

function hexToCss(hex: number, alpha = 1): string {
  const r = (hex >> 16) & 255;
  const g = (hex >> 8) & 255;
  const b = hex & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function hash01(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function createSoftRayTexture(colorCss: string): Texture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const hGrad = ctx.createLinearGradient(0, 0, 128, 0);
  hGrad.addColorStop(0, 'rgba(255,255,255,0)');
  hGrad.addColorStop(0.5, colorCss);
  hGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, 0, 128, 512);

  ctx.globalCompositeOperation = 'destination-in';
  const vGrad = ctx.createLinearGradient(0, 0, 0, 512);
  vGrad.addColorStop(0, 'rgba(255,255,255,0.92)');
  vGrad.addColorStop(0.65, 'rgba(255,255,255,0.45)');
  vGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, 128, 512);
  return Texture.from(c);
}

/**
 * Parallax Cinematográfico com Arte Pintada Real (Art Kit Ato 1):
 * - Céu pintado panorâmico (`sky.jpg`) + relâmpagos distantes
 * - Camada distante de ruínas pintadas (tinte azulado + névoa atmosférica)
 * - God Rays volumétricos suaves atravessando as nuvens
 * - Camada principal de ruínas pintadas (`mid_ruins.png`)
 * - Neblina rasteira orgânica deslizando na base dos prédios
 */
export class ParallaxRig {
  public readonly container = new Container();

  private skySprite!: Sprite;
  private lightningGfx = new Graphics();
  private farRuinsTile: TilingSprite | null = null;
  private midRuinsTile: TilingSprite | null = null;
  private mistSprite!: Sprite;
  private depthVeilSprite!: Sprite;
  private godRaysContainer = new Container();
  private fogContainer = new Container();

  private raySprites: Array<{ sp: Sprite; phase: number; baseAlpha: number }> = [];
  private fogBands: Array<{ sprite: Sprite; baseX: number; speed: number; amp: number }> = [];

  async build(level: LevelDefinition, palette: ActPalette, viewW: number, viewH: number): Promise<void> {
    this.container.removeChildren();
    this.godRaysContainer.removeChildren();
    this.fogContainer.removeChildren();
    this.raySprites = [];
    this.fogBands = [];
    this.farRuinsTile = null;
    this.midRuinsTile = null;

    // 0. Céu Pintado Real (`sky.jpg`) com fallback gradiente
    const skyUrl = level.artOverrides?.sky ?? '/assets/art/act1/processed/sky.jpg';
    const customSky = await tryLoadCustomTexture(skyUrl);
    const skyTex =
      customSky ??
      createVerticalGradientTexture(4, 256, [
        [0, hexToCss(palette.skyTop)],
        [0.48, hexToCss(palette.skyMid)],
        [0.84, hexToCss(palette.skyHorizon)],
        [1, hexToCss(palette.farLayer)],
      ]);

    this.skySprite = new Sprite(skyTex);
    this.skySprite.width = viewW + 260;
    this.skySprite.height = viewH + 140;
    this.skySprite.x = -130;
    this.skySprite.y = -70;
    this.skySprite.tint = 0x7c90a0;
    this.container.addChild(this.skySprite);

    // Relâmpagos distantes ocasionais
    this.container.addChild(this.lightningGfx);

    // 1. Camada Distante de Ruínas Pintadas (parallax 0.11x, engolida pela névoa)
    const ruinsUrl = level.artOverrides?.midRuins ?? '/assets/art/act1/processed/mid_ruins.png';
    const ruinsTex = await tryLoadCustomTexture(ruinsUrl);

    if (ruinsTex) {
      const farTile = new TilingSprite({
        texture: ruinsTex,
        width: viewW + 400,
        height: 360,
      });
      farTile.x = -200;
      farTile.y = level.groundY - 375;
      farTile.tileScale.set(0.86, 0.86);
      farTile.tint = 0x425868;
      farTile.alpha = 0.44;
      this.farRuinsTile = farTile;
      this.container.addChild(farTile);
    }

    // Véu de neblina atmosférica entre o fundo distante e as ruínas médias
    const mistTex = createVerticalGradientTexture(4, 256, [
      [0, 'rgba(0,0,0,0)'],
      [0.6, hexToCss(palette.fogColor, 0.24)],
      [1, 'rgba(0,0,0,0)'],
    ]);
    this.mistSprite = new Sprite(mistTex);
    this.mistSprite.x = -200;
    this.mistSprite.y = viewH * 0.22;
    this.mistSprite.width = viewW + 400;
    this.mistSprite.height = viewH * 0.72;
    this.container.addChild(this.mistSprite);

    // 2. God Rays Volumétricos suaves
    const rayTex = createSoftRayTexture(hexToCss(palette.godRayColor, 0.88));
    for (let i = 0; i < 5; i++) {
      const sp = new Sprite(rayTex);
      sp.anchor.set(0.5, 0);
      sp.x = 260 + i * 480;
      sp.y = -110;
      sp.width = 180 + (i % 3) * 80;
      sp.height = viewH + 280;
      sp.rotation = 0.36;
      sp.blendMode = 'add';
      const baseAlpha = palette.godRayAlpha * 0.58 * (0.7 + (i % 3) * 0.2);
      sp.alpha = baseAlpha;
      this.godRaysContainer.addChild(sp);
      this.raySprites.push({ sp, phase: i * 1.4, baseAlpha });
    }
    this.container.addChild(this.godRaysContainer);

    // 3. Camada Principal de Ruínas Pintadas (`mid_ruins.png`, parallax 0.28x)
    if (ruinsTex) {
      const midTile = new TilingSprite({
        texture: ruinsTex,
        width: viewW + 400,
        height: 410,
      });
      midTile.x = -200;
      midTile.y = level.groundY - 365;
      midTile.tileScale.set(1.06, 1.06);
      midTile.tint = 0x7b8f9c;
      midTile.alpha = 0.78;
      this.midRuinsTile = midTile;
      this.container.addChild(midTile);
    }

    // Véu sutil de profundidade para separar fundo decorativo do plano jogável
    const veilTex = createVerticalGradientTexture(4, 256, [
      [0, 'rgba(9, 15, 22, 0.16)'],
      [0.55, 'rgba(11, 18, 27, 0.32)'],
      [1, 'rgba(9, 15, 22, 0.22)'],
    ]);
    this.depthVeilSprite = new Sprite(veilTex);
    this.depthVeilSprite.x = -200;
    this.depthVeilSprite.y = -70;
    this.depthVeilSprite.width = viewW + 400;
    this.depthVeilSprite.height = viewH + 140;
    this.container.addChild(this.depthVeilSprite);

    // 4. Neblina rasteira difusa animada na base das ruínas (parallax 0.55x)
    const fogTex = createRadialGlowTexture(256, [
      [0, hexToCss(palette.fogColor, 0.34)],
      [0.5, hexToCss(palette.fogColor, 0.14)],
      [1, 'rgba(0,0,0,0)'],
    ]);
    for (let i = 0; i < 10; i++) {
      const sp = new Sprite(fogTex);
      sp.anchor.set(0.5);
      sp.width = 620 + (i % 3) * 220;
      sp.height = 155 + (i % 2) * 55;
      const bx = i * 380;
      sp.x = bx;
      sp.y = level.groundY - 14 - (i % 3) * 18;
      this.fogContainer.addChild(sp);
      this.fogBands.push({ sprite: sp, baseX: bx, speed: 12 + (i % 4) * 5, amp: 28 + i * 4 });
    }
    this.container.addChild(this.fogContainer);
  }

  update(cameraX: number, cameraY: number, time: number, viewW: number, viewH: number): void {
    this.skySprite.width = viewW + 320;
    this.skySprite.height = viewH + 180;
    this.skySprite.x = -160 - (cameraX * 0.025) % 120;

    this.mistSprite.width = viewW + 400;
    this.mistSprite.height = viewH * 0.72;
    this.depthVeilSprite.width = viewW + 400;
    this.depthVeilSprite.height = viewH + 140;

    // Relâmpagos distantes atrás das nuvens
    const lg = this.lightningGfx;
    lg.clear();
    const flash = Math.sin(time * 1.15) > 0.974 && Math.sin(time * 29) > 0.25;
    if (flash) {
      lg.rect(0, 0, viewW, viewH * 0.65);
      lg.fill({ color: 0xc8ebff, alpha: 0.08 });
      let lx = viewW * (0.28 + 0.44 * hash01(Math.floor(time * 2)));
      let ly = 0;
      lg.moveTo(lx, ly);
      for (let seg = 0; seg < 6; seg++) {
        ly += 44;
        lx += (hash01(seg * 9 + Math.floor(time * 5)) - 0.5) * 48;
        lg.lineTo(lx, ly);
      }
      lg.stroke({ color: 0xdcf5ff, width: 2, alpha: 0.72 });
    }

    if (this.farRuinsTile) {
      this.farRuinsTile.width = viewW + 400;
      this.farRuinsTile.tilePosition.x = -cameraX * 0.11 + 380;
      this.farRuinsTile.y = 575 - 385 - cameraY * 0.08;
    }

    if (this.midRuinsTile) {
      this.midRuinsTile.width = viewW + 400;
      this.midRuinsTile.tilePosition.x = -cameraX * 0.28;
      this.midRuinsTile.y = 575 - 375 - cameraY * 0.16;
    }

    this.godRaysContainer.x = -cameraX * 0.18;
    this.godRaysContainer.y = -cameraY * 0.08;
    for (const r of this.raySprites) {
      r.sp.alpha = r.baseAlpha * (0.72 + Math.sin(time * 0.55 + r.phase) * 0.28);
    }

    this.fogContainer.x = -cameraX * 0.55;
    this.fogContainer.y = -cameraY * 0.34;
    for (const f of this.fogBands) {
      f.sprite.x = f.baseX + Math.sin(time * 0.28 + f.speed) * f.amp;
    }
  }
}
