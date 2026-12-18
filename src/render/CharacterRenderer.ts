import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import type { Guardian } from '../entities/Guardian';
import type { Player } from '../entities/Player';
import { createRadialGlowTexture, tryLoadCustomTexture } from './ArtAssetLoader';

interface PlayerTextures {
  idle: Texture | null;
  walk: Texture[];
  run: Texture[];
  jump: Texture | null;
  crouch: Texture | null;
  cast: Texture | null;
}

/**
 * Protagonista Pintado com Animação Frame-a-Frame Real:
 * - Parado: `player_idle`
 * - Andando (velocidade baixa/média): ciclo de 6 frames (`player_walk_0..5`)
 * - Correndo (velocidade alta): ciclo de 6 frames (`player_run_0..5`)
 * - Pulando/Caindo: `player_jump`
 * - Agachado: `player_crouch`
 * - Mirando/Disparando Raio: `player_cast`
 */
export class CharacterRenderer {
  public readonly container = new Container();
  private afterimageGfx = new Graphics();
  private shadowGfx = new Graphics();
  private backGlow: Sprite;
  private lanternGlow: Sprite;
  private handGlow: Sprite;
  private charSprite: Sprite;

  private textures: PlayerTextures = {
    idle: null,
    walk: [],
    run: [],
    jump: null,
    crouch: null,
    cast: null,
  };

  private animClock = 0;

  constructor() {
    const glowTex = createRadialGlowTexture(128, [
      [0, 'rgba(255, 224, 150, 0.36)'],
      [0.45, 'rgba(126, 232, 250, 0.12)'],
      [1, 'rgba(0, 0, 0, 0)'],
    ]);
    this.backGlow = new Sprite(glowTex);
    this.backGlow.anchor.set(0.5);
    this.backGlow.blendMode = 'add';

    const lanTex = createRadialGlowTexture(96, [
      [0, 'rgba(255, 228, 145, 0.88)'],
      [0.38, 'rgba(255, 168, 72, 0.28)'],
      [1, 'rgba(0, 0, 0, 0)'],
    ]);
    this.lanternGlow = new Sprite(lanTex);
    this.lanternGlow.anchor.set(0.5);
    this.lanternGlow.blendMode = 'add';

    const handTex = createRadialGlowTexture(96, [
      [0, 'rgba(255, 255, 255, 0.95)'],
      [0.38, 'rgba(126, 232, 250, 0.72)'],
      [1, 'rgba(0, 0, 0, 0)'],
    ]);
    this.handGlow = new Sprite(handTex);
    this.handGlow.anchor.set(0.5);
    this.handGlow.blendMode = 'add';

    this.charSprite = new Sprite(Texture.EMPTY);
    this.charSprite.anchor.set(0.5, 1);

    this.container.addChild(
      this.shadowGfx,
      this.backGlow,
      this.afterimageGfx,
      this.charSprite,
      this.lanternGlow,
      this.handGlow,
    );
  }

  async load(): Promise<void> {
    const walkUrls = Array.from({ length: 6 }, (_, i) => `/assets/art/act1/processed/player_walk_${i}.png`);
    const runUrls = Array.from({ length: 6 }, (_, i) => `/assets/art/act1/processed/player_run_${i}.png`);

    const [idle, jump, crouch, cast, walkRaw, runRaw] = await Promise.all([
      tryLoadCustomTexture('/assets/art/act1/processed/player_idle.png'),
      tryLoadCustomTexture('/assets/art/act1/processed/player_jump.png'),
      tryLoadCustomTexture('/assets/art/act1/processed/player_crouch.png'),
      tryLoadCustomTexture('/assets/art/act1/processed/player_cast.png'),
      Promise.all(walkUrls.map((u) => tryLoadCustomTexture(u))),
      Promise.all(runUrls.map((u) => tryLoadCustomTexture(u))),
    ]);

    this.textures = {
      idle,
      walk: walkRaw.filter((t): t is Texture => t !== null),
      run: runRaw.filter((t): t is Texture => t !== null),
      jump,
      crouch,
      cast,
    };
    if (idle) this.charSprite.texture = idle;
  }

  update(player: Player, guardian: Guardian, time: number): void {
    const x = player.x;
    const y = player.y;
    const f = player.facing;
    const absVx = Math.abs(player.vx);

    // 1. Sombra suave no chão
    this.shadowGfx.clear();
    if (player.onGround) {
      this.shadowGfx.ellipse(x, y + 2, 22, 5.5);
      this.shadowGfx.fill({ color: 0x020408, alpha: 0.56 });
    }

    // 2. Afterimages luminosos do Dash
    this.afterimageGfx.clear();
    for (const img of player.afterimages) {
      this.afterimageGfx.ellipse(img.x, img.y - 40, 15, 34);
      this.afterimageGfx.fill({ color: guardian.colorHex, alpha: img.life * 0.34 });
    }

    // 3. Máquina de estados de animação frame-a-frame
    const casting = player.aimingBolt || player.boltCastTimer > 0;
    const movingOnGround = player.onGround && absVx > 16;
    const running = movingOnGround && absVx > 165;

    let activeTex: Texture | null = this.textures.idle;
    let targetHeight = 88;
    let tilt = 0;

    if (casting && this.textures.cast) {
      activeTex = this.textures.cast;
      targetHeight = 88;
    } else if (player.crouching && this.textures.crouch) {
      activeTex = this.textures.crouch;
      targetHeight = 64;
    } else if (!player.onGround && this.textures.jump) {
      activeTex = this.textures.jump;
      targetHeight = 88;
      // Leve inclinação orgânica no ar (subindo vs caindo)
      tilt = Math.max(-0.08, Math.min(0.08, player.vy * 0.00014)) * f;
    } else if (running && this.textures.run.length > 0) {
      // Avança os 6 frames de corrida sincronizados com player.walkCycle
      const frameIdx = Math.floor(player.walkCycle * 1.45) % this.textures.run.length;
      activeTex = this.textures.run[frameIdx];
      targetHeight = 88;
    } else if (movingOnGround && this.textures.walk.length > 0) {
      // Avança os 6 frames de caminhada
      const frameIdx = Math.floor(player.walkCycle * 1.35) % this.textures.walk.length;
      activeTex = this.textures.walk[frameIdx];
      targetHeight = 88;
    } else {
      this.animClock = time;
    }

    if (activeTex) {
      if (this.charSprite.texture !== activeTex) {
        this.charSprite.texture = activeTex;
      }
      const baseScale = targetHeight / Math.max(1, activeTex.height);
      const squash = player.landSquash;
      const breath = !movingOnGround && player.onGround ? Math.sin(this.animClock * 2.2) * 0.014 : 0;

      this.charSprite.x = x;
      this.charSprite.y = y + 3;
      this.charSprite.rotation = tilt;
      this.charSprite.scale.set(
        f * baseScale * (1 + squash * 0.12),
        baseScale * (1 - squash * 0.1 + breath),
      );
    }

    // 4. Halo quente + brilho da lanterna
    this.backGlow.x = x;
    this.backGlow.y = y - 42;
    this.backGlow.scale.set(1.1);

    this.lanternGlow.x = x + f * 3;
    this.lanternGlow.y = y - (player.crouching ? 22 : 34);
    this.lanternGlow.scale.set(0.68 + Math.sin(time * 4.8) * 0.05);

    // 5. Brilho elétrico na mão ao canalizar
    if (casting) {
      const hand = player.handPosition;
      this.handGlow.visible = true;
      this.handGlow.x = hand.x;
      this.handGlow.y = hand.y;
      this.handGlow.scale.set(player.boltCastTimer > 0 ? 0.95 : 0.55 + Math.sin(time * 22) * 0.1);
    } else {
      this.handGlow.visible = false;
    }
  }
}
