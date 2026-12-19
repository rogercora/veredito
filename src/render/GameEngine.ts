import { Application, Container } from 'pixi.js';
import { AudioEngine } from '../audio/AudioEngine';
import { CameraSystem } from '../engine/CameraSystem';
import { EventBus } from '../engine/EventBus';
import { GameLoop } from '../engine/GameLoop';
import { MoralitySystem, type DialogueChoiceDef } from '../engine/MoralitySystem';
import { TimeScale } from '../engine/TimeScale';
import { Guardian, type GuardianInterest } from '../entities/Guardian';
import { Player } from '../entities/Player';
import { InputManager } from '../input/InputManager';
import { LEVEL_1_1 } from '../levels/act1/level_1_1';
import type { DialogueTriggerDef, LevelDefinition } from '../levels/LevelSchema';
import { ACT_PALETTES } from '../levels/palettes';
import { mobileBridge } from '../mobile/MobileBridge';
import {
  PlayerController,
  type RuntimeCrate,
  type RuntimePlatform,
  type RuntimeSpectralPlatform,
} from '../physics/PlayerController';
import { AtmosphereAndLighting } from './AtmosphereAndLighting';
import { CharacterRenderer } from './CharacterRenderer';
import {
  EffectsRenderer,
  type ElectricArcVfx,
  type PulseWaveVfx,
  type RuntimePlate,
  type RuntimeSentinel,
  type RuntimeSwitch,
  type SparkVfx,
} from './EffectsRenderer';
import { GuardianRenderer } from './GuardianRenderer';
import { ParallaxRig } from './ParallaxRig';
import { WaterReflection } from './WaterReflection';
import { WorldRenderer } from './WorldRenderer';

const VIRTUAL_HEIGHT = 720;
const BOLT_RANGE = 420;

export class GameEngine {
  public readonly events = new EventBus();
  public readonly input = new InputManager();
  public readonly audio = new AudioEngine();
  public readonly morality = new MoralitySystem();

  private app: Application | null = null;
  private loop: GameLoop | null = null;
  private timeScale = new TimeScale();
  private camera = new CameraSystem();
  private controller = new PlayerController();

  private level: LevelDefinition = LEVEL_1_1;
  private player = new Player(LEVEL_1_1.spawn.x, LEVEL_1_1.spawn.y);
  private guardian = new Guardian(LEVEL_1_1.spawn.x + 65, LEVEL_1_1.spawn.y - 120);

  // Runtime world state
  private platforms: RuntimePlatform[] = [];
  private spectral: RuntimeSpectralPlatform[] = [];
  private crates: RuntimeCrate[] = [];
  private plates: RuntimePlate[] = [];
  private switches: RuntimeSwitch[] = [];
  private sentinels: RuntimeSentinel[] = [];
  private arcs: ElectricArcVfx[] = [];
  private waves: PulseWaveVfx[] = [];
  private sparks: SparkVfx[] = [];
  private aimPreview: { endX: number; endY: number; lockedTarget: boolean } | null = null;

  // Render layers
  private rootStage = new Container();
  private worldContainer = new Container();
  private parallax = new ParallaxRig();
  private worldRenderer = new WorldRenderer();
  private water = new WaterReflection();
  private effects = new EffectsRenderer();
  private charRenderer = new CharacterRenderer();
  private guardianRenderer = new GuardianRenderer();
  private atmosphere = new AtmosphereAndLighting();

  private time = 0;
  private viewW = 1280;
  private viewH = VIRTUAL_HEIGHT;
  private scaleFactor = 1;
  private destroyed = false;

  // Discovery & state
  private foundMemories = new Set<string>();
  private collectedShards = new Set<string>();
  private triggeredJournals = new Set<string>();
  private completedDialogues = new Set<string>();
  private activeDialogueTrigger: DialogueTriggerDef | null = null;
  private puddleVisionTriggered = false;
  private lastLetterbox = -1;
  private lastPromptKey = '';
  private paused = false;
  private mouseAiming = false;
  private heartbeatTimer = 0;
  private heartbeatPulse = 0;
  private lastAnchorEmit = { anchored: false, sepBucket: 0 };

  async mount(host: HTMLElement): Promise<void> {
    const app = new Application();
    const maxDpr = mobileBridge.isTouchDevice ? 1.75 : 2;
    await app.init({
      resizeTo: host,
      backgroundColor: ACT_PALETTES[1].skyTop,
      antialias: true,
      powerPreference: 'high-performance',
      resolution: Math.min(window.devicePixelRatio || 1, maxDpr),
      autoDensity: true,
    });

    if (this.destroyed) {
      app.destroy(true);
      return;
    }

    this.app = app;
    host.appendChild(app.canvas);
    app.canvas.style.display = 'block';
    app.canvas.style.width = '100%';
    app.canvas.style.height = '100%';
    app.canvas.style.touchAction = 'none';

    // Mouse no desktop (somente pointerType === 'mouse'): evita toques mobile acionarem mira/zoom fantasma!
    app.canvas.addEventListener('pointerdown', this.onCanvasPointerDown);
    window.addEventListener('pointermove', this.onCanvasPointerMove);
    window.addEventListener('pointerup', this.onCanvasPointerUp);
    window.addEventListener('pointercancel', this.onCanvasPointerUp);
    app.canvas.addEventListener('contextmenu', this.onCanvasContextMenu);
    window.addEventListener('pointerdown', this.unlockAudioOnce, { once: true });
    window.addEventListener('keydown', this.unlockAudioOnce, { once: true });

    this.worldContainer.addChild(
      this.worldRenderer.container,
      this.water.container,
      this.effects.container,
      this.charRenderer.container,
      this.guardianRenderer.container,
      this.atmosphere.worldParticles,
    );

    this.rootStage.addChild(
      this.parallax.container,
      this.worldContainer,
      this.atmosphere.foregroundFrame,
      this.atmosphere.screenOverlay,
    );

    app.stage.addChild(this.rootStage);

    this.handleResize();
    window.addEventListener('resize', this.handleResize);
    window.visualViewport?.addEventListener('resize', this.handleResize);

    await this.loadLevel(LEVEL_1_1);

    this.loop = new GameLoop(
      (dt) => this.fixedUpdate(dt),
      (_alpha, rawDt) => this.render(rawDt),
    );
    this.loop.start();
  }

  async loadLevel(level: LevelDefinition): Promise<void> {
    this.level = level;
    const pal = ACT_PALETTES[level.act];

    this.platforms = level.platforms.map((p) => ({ ...p, broken: false, open: false }));
    this.spectral = level.spectralPlatforms.map((s) => ({ ...s, timer: 0 }));
    this.crates = level.movables.map((c) => ({ ...c, vx: 0, vy: 0 }));
    this.plates = level.plates.map((p) => ({ ...p, pressed: false }));
    this.switches = level.switches.map((s) => ({ ...s, activated: false }));
    this.sentinels = level.sentinels.map((s) => ({ ...s, dir: 1, stunTimer: 0, destroyed: false }));
    this.arcs = [];
    this.waves = [];
    this.sparks = [];
    this.aimPreview = null;

    this.player.reset(level.spawn.x, level.spawn.y);
    this.guardian = new Guardian(level.spawn.x + 62, level.spawn.y - 125);
    this.foundMemories.clear();
    this.collectedShards.clear();
    this.triggeredJournals.clear();
    this.completedDialogues.clear();
    this.activeDialogueTrigger = null;
    this.puddleVisionTriggered = false;
    this.heartbeatTimer = 0;
    this.heartbeatPulse = 0;
    this.lastAnchorEmit = { anchored: false, sepBucket: 0 };
    this.events.emit('guardian:anchor', { anchored: false, separation: 0 });

    this.camera.setViewport(this.viewW, this.viewH);
    this.camera.snapTo(this.player.x, this.player.y, level.width, level.height);

    this.effects.clearSprites();
    await Promise.all([
      this.parallax.build(level, pal, this.viewW, this.viewH),
      this.worldRenderer.build(
        { ...level, platforms: level.platforms.filter((p) => !p.destructible && !p.gateId) },
        pal,
      ),
      this.charRenderer.load(),
      this.effects.load(),
      this.atmosphere.build(level.width, level.groundY, pal),
    ]);
    this.water.build(level.puddles, pal);

    this.events.emit('camera:banner', {
      actLabel: level.actLabel,
      title: level.actTitle,
      subtitle: level.sceneName,
    });
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
  }

  restartLevel(): void {
    this.morality.reset();
    this.events.emit('morality:update', {
      summary: this.morality.getPoeticSummary(),
      dominant: this.morality.getDominantAxis(),
    });
    void this.loadLevel(this.level);
  }

  resolveDialogueChoice(choice: DialogueChoiceDef): void {
    this.morality.recordChoice(choice);
    this.guardian.setMood(choice.guardianMood, 5.5);
    this.audio.playChime(choice.axis !== 'selfish' && choice.axis !== 'fear');
    mobileBridge.haptic('medium');
    this.events.emit('journal:entry', {
      id: `choice_${choice.id}`,
      title: choice.journalTitle,
      quote: choice.journalQuote,
      mood: choice.guardianMood === 'fear' ? 'recoil' : choice.guardianMood,
    });
    this.events.emit('morality:update', {
      summary: this.morality.getPoeticSummary(),
      dominant: this.morality.getDominantAxis(),
    });
    if (this.activeDialogueTrigger) {
      this.completedDialogues.add(this.activeDialogueTrigger.id);
    }
  }

  closeDialogue(): void {
    this.activeDialogueTrigger = null;
    this.setPaused(false);
    this.events.emit('dialogue:close', undefined);
  }

  toggleMute(): boolean {
    return this.audio.toggleMute();
  }

  destroy(): void {
    this.destroyed = true;
    this.loop?.stop();
    this.input.destroy();
    this.audio.destroy();
    window.removeEventListener('resize', this.handleResize);
    window.visualViewport?.removeEventListener('resize', this.handleResize);
    window.removeEventListener('pointermove', this.onCanvasPointerMove);
    window.removeEventListener('pointerup', this.onCanvasPointerUp);
    window.removeEventListener('pointercancel', this.onCanvasPointerUp);
    if (this.app) {
      this.app.canvas.removeEventListener('pointerdown', this.onCanvasPointerDown);
      this.app.canvas.removeEventListener('contextmenu', this.onCanvasContextMenu);
      this.app.destroy(true, { children: true });
      this.app = null;
    }
    this.events.clear();
  }

  private unlockAudioOnce = (): void => {
    this.audio.unlock();
  };

  private screenToWorld(clientX: number, clientY: number): { x: number; y: number } {
    if (!this.app) return { x: this.player.x, y: this.player.y };
    const rect = this.app.canvas.getBoundingClientRect();
    const vx = ((clientX - rect.left) / Math.max(1, rect.width)) * this.viewW;
    const vy = ((clientY - rect.top) / Math.max(1, rect.height)) * this.viewH;
    const wx = (vx - this.viewW * 0.5) / this.camera.zoom + this.camera.centerX;
    const wy = (vy - this.viewH * 0.5) / this.camera.zoom + this.camera.centerY;
    return { x: wx, y: wy };
  }

  private onCanvasPointerDown = (e: PointerEvent): void => {
    if (e.pointerType !== 'mouse' || this.paused) return;
    this.audio.unlock();
    if (e.button === 0) {
      this.mouseAiming = true;
      const w = this.screenToWorld(e.clientX, e.clientY);
      const hand = this.player.handPosition;
      const angle = Math.atan2(w.y - hand.y, w.x - hand.x);
      this.input.setBoltAim(true, angle);
    }
  };

  private onCanvasPointerMove = (e: PointerEvent): void => {
    if (e.pointerType !== 'mouse' || !this.mouseAiming) return;
    const w = this.screenToWorld(e.clientX, e.clientY);
    const hand = this.player.handPosition;
    const angle = Math.atan2(w.y - hand.y, w.x - hand.x);
    this.input.setBoltAim(true, angle);
  };

  private onCanvasPointerUp = (e: PointerEvent): void => {
    if (e.pointerType !== 'mouse' || !this.mouseAiming || e.button !== 0) return;
    this.mouseAiming = false;
    const w = this.screenToWorld(e.clientX, e.clientY);
    const hand = this.player.handPosition;
    const angle = Math.atan2(w.y - hand.y, w.x - hand.x);
    this.input.releaseBoltAim(angle);
  };

  private onCanvasContextMenu = (e: MouseEvent): void => {
    e.preventDefault();
    if (!this.paused) this.input.triggerTouchDash();
  };

  private handleResize = (): void => {
    if (!this.app) return;
    const screenW = this.app.screen.width;
    const screenH = this.app.screen.height;
    this.scaleFactor = screenH / VIRTUAL_HEIGHT;
    this.viewH = VIRTUAL_HEIGHT;
    this.viewW = screenW / this.scaleFactor;

    this.rootStage.scale.set(this.scaleFactor);
    this.camera.setViewport(this.viewW, this.viewH);
  };

  private fixedUpdate(fixedDt: number): void {
    if (this.paused) return;

    const input = this.input.poll();

    // 1. Mira Tátil / Mouse em Câmera Lenta (Bullet-Time!) + Limite de alcance quando Guardião está ancorado longe
    const distToGuardian = Math.hypot(this.player.x - this.guardian.x, this.player.y - this.guardian.y);
    const boltOutOfRange = this.guardian.anchored && distToGuardian > 520;
    const canAim = input.boltAiming && this.player.boltCooldown <= 0 && !boltOutOfRange;
    this.player.aimingBolt = canAim;
    this.timeScale.setTargetScale(canAim ? 0.28 : 1.0);
    this.audio.setSlowMoEffect(canAim);

    if (canAim) {
      const rawAngle = input.boltAimAngle ?? (this.player.facing > 0 ? 0 : Math.PI);
      this.player.aimAngle = rawAngle;
      if (Math.cos(rawAngle) > 0.15) this.player.facing = 1;
      else if (Math.cos(rawAngle) < -0.15) this.player.facing = -1;
      this.aimPreview = this.computeBoltTarget(rawAngle);
    } else {
      this.aimPreview = null;
    }

    // Disparo da Descarga Elétrica (ao soltar a mira lenta OU disparo rápido [X])
    if (input.boltReleaseFired || input.boltQuickFired) {
      if (boltOutOfRange) {
        this.audio.playAnchor(false);
        mobileBridge.haptic('light');
      } else {
        const fireAngle = input.boltReleaseFired
          ? (input.boltAimAngle ?? (this.player.facing > 0 ? 0 : Math.PI))
          : (this.player.facing > 0 ? 0 : Math.PI);
        this.fireElectricBolt(fireAngle);
      }
    }

    // Mecânica-Alma (T1.2): Ancorar / Separar o Guardião
    if (input.anchorPressed) {
      if (this.guardian.anchored) {
        this.guardian.recall();
        this.audio.playAnchor(false);
        mobileBridge.haptic('light');
      } else {
        // Se estiver perto de uma Placa de Pressão, encaixa o Guardião acima dela!
        let ax = this.guardian.x;
        let ay = this.guardian.y;
        for (const pl of this.plates) {
          const pcx = pl.x + pl.w * 0.5;
          if (
            Math.hypot(this.player.x - pcx, this.player.y - pl.y) < 135 ||
            Math.hypot(this.guardian.x - pcx, this.guardian.y - pl.y) < 135
          ) {
            ax = pcx;
            ay = pl.y - 46;
            break;
          }
        }
        this.guardian.anchorAt(ax, ay);
        this.audio.playAnchor(true);
        mobileBridge.haptic('medium');
        this.spawnSparks(ax, ay, 0x7ee8fa, 10);
      }
      this.lastAnchorEmit = { anchored: this.guardian.anchored, sepBucket: -1 };
    }

    this.audio.setSeparationEffect(this.guardian.separationFactor);
    this.heartbeatPulse = Math.max(0, this.heartbeatPulse - fixedDt * 3.8);
    if (this.guardian.anchored && this.guardian.separationFactor > 0.22) {
      this.heartbeatTimer -= fixedDt;
      if (this.heartbeatTimer <= 0) {
        this.heartbeatTimer = 1.28 - this.guardian.separationFactor * 0.6;
        this.heartbeatPulse = 0.5 + this.guardian.separationFactor * 0.5;
        this.audio.playHeartbeat(this.guardian.separationFactor);
        mobileBridge.haptic(this.guardian.separationFactor > 0.65 ? 'medium' : 'light');
      }
    } else {
      this.heartbeatTimer = 0.15;
    }

    const sepBucket = Math.round(this.guardian.separationFactor * 10);
    if (
      this.guardian.anchored !== this.lastAnchorEmit.anchored ||
      sepBucket !== this.lastAnchorEmit.sepBucket
    ) {
      this.lastAnchorEmit = { anchored: this.guardian.anchored, sepBucket };
      this.events.emit('guardian:anchor', {
        anchored: this.guardian.anchored,
        separation: this.guardian.separationFactor,
      });
    }

    const dt = this.timeScale.update(fixedDt);
    if (dt <= 0) return;

    this.time += dt;

    // 2. Física do Protagonista (com Wall-Jump, Dash, Caixas e Plataformas Espectrais)
    const stepEvents = this.controller.update(
      dt,
      this.player,
      input,
      this.platforms,
      this.spectral,
      this.crates,
      this.level.width,
    );

    if (stepEvents.jumped || stepEvents.wallJumped) {
      this.audio.playJump(stepEvents.wallJumped);
      mobileBridge.haptic('light');
      if (stepEvents.wallJumped) {
        this.spawnSparks(this.player.x, this.player.y - 30, 0x9beeff, 8);
      }
    }
    if (stepEvents.dashed) {
      this.audio.playDash();
      this.camera.addTrauma(0.18);
      mobileBridge.haptic('medium');
    }
    if (stepEvents.landed) {
      const puddle = this.getPlayerPuddle();
      this.audio.playStep(!!puddle);
      if (stepEvents.landImpact > 0.5) {
        this.camera.addTrauma(stepEvents.landImpact * 0.25);
        mobileBridge.haptic('light');
      }
      if (puddle) this.water.spawnRipple(this.player.x, puddle.y);
    }

    // Passos + poças + Poça Pré-Clarão
    const activePuddle = this.getPlayerPuddle();
    if (this.player.onGround && Math.abs(this.player.vx) > 30) {
      this.player.stepSoundTimer -= dt;
      if (this.player.stepSoundTimer <= 0) {
        this.player.stepSoundTimer = this.player.crouching ? 0.44 : 0.3;
        this.audio.playStep(!!activePuddle);
      }
    }
    if (activePuddle && this.player.onGround && Math.abs(this.player.vx) > 25) {
      this.player.stepRippleTimer -= dt;
      if (this.player.stepRippleTimer <= 0) {
        this.player.stepRippleTimer = 0.26;
        this.water.spawnRipple(this.player.x, activePuddle.y);
      }
      if (activePuddle.preFlashVision && !this.puddleVisionTriggered) {
        this.puddleVisionTriggered = true;
        this.water.visionFlash = 1;
        this.guardian.setMood('memory', 4.5);
        this.camera.addTrauma(0.2);
        this.audio.playChime(true);
        mobileBridge.haptic('medium');
      }
    }

    this.player.updateScarf(dt, this.level.windBase, this.time);

    // 3. Pulso de Ressonância [Q]
    if (input.pulsePressed) {
      this.triggerResonancePulse();
    }

    // 4. Atualiza Puzzles (Placas de pressão, Plataformas Espectrais, Sentinelas, VFX)
    this.updateWorldEntities(dt);

    // 5. Interações & Guardião
    const interest = this.evaluateWorldInteractions(input.interactPressed);
    this.guardian.update(dt, this.player, interest);

    // 6. Câmera Cinematográfica (usa fixedDt para ficar fluida mesmo em Bullet-Time!)
    this.camera.update(
      fixedDt,
      {
        x: this.player.x,
        y: this.player.y,
        vx: this.player.vx,
        vy: this.player.vy,
        facing: this.player.facing,
        aiming: this.player.aimingBolt,
      },
      this.level.width,
      this.level.height,
      this.level.cameraZones,
    );

    for (const z of this.level.cameraZones) {
      if (
        z.journalTrigger &&
        !this.triggeredJournals.has(z.journalTrigger.id) &&
        this.player.x >= z.x &&
        this.player.x <= z.x + z.w
      ) {
        this.triggeredJournals.add(z.journalTrigger.id);
        this.guardian.setMood(z.journalTrigger.mood, 4);
        this.events.emit('journal:entry', z.journalTrigger);
      }
    }

    if (Math.abs(this.camera.letterbox - this.lastLetterbox) > 0.01) {
      this.lastLetterbox = this.camera.letterbox;
      this.events.emit('camera:letterbox', { amount: this.camera.letterbox });
    }
  }

  private triggerResonancePulse(): void {
    this.guardian.triggerPulseEffect();
    this.audio.playPulse();
    this.camera.addTrauma(0.22);
    mobileBridge.haptic('medium');

    this.waves.push({
      x: this.guardian.x,
      y: this.guardian.y,
      r: 18,
      maxR: 480,
      life: 1,
      color: this.guardian.colorHex,
    });

    // Revela Plataformas Espectrais próximas
    for (const sp of this.spectral) {
      if (Math.hypot(sp.x + sp.w * 0.5 - this.guardian.x, sp.y - this.guardian.y) < 560) {
        sp.timer = 6.5;
      }
    }
    // Atordoa Drones Sentinelas próximos
    for (const s of this.sentinels) {
      if (!s.destroyed && Math.hypot(s.x - this.guardian.x, s.y - this.guardian.y) < 480) {
        s.stunTimer = 4.0;
        this.spawnSparks(s.x, s.y, 0x7ee8fa, 10);
      }
    }
  }

  private computeBoltTarget(angle: number): {
    endX: number;
    endY: number;
    lockedTarget: boolean;
    hitBarrier?: RuntimePlatform;
    hitSentinel?: RuntimeSentinel;
    hitSwitch?: RuntimeSwitch;
  } {
    const hand = this.player.handPosition;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);

    // Auto-assist suave para mobile: se mirar perto de um Drone, Disjuntor ou Barreira, trava no alvo!
    let bestDist = BOLT_RANGE;
    let lockedTarget = false;
    let endX = hand.x + dx * BOLT_RANGE;
    let endY = hand.y + dy * BOLT_RANGE;
    let hitBarrier: RuntimePlatform | undefined;
    let hitSentinel: RuntimeSentinel | undefined;
    let hitSwitch: RuntimeSwitch | undefined;

    // 1. Checa Disjuntores
    for (const sw of this.switches) {
      if (sw.activated) continue;
      const tx = sw.x;
      const ty = sw.y - 48;
      const dist = Math.hypot(tx - hand.x, ty - hand.y);
      if (dist < bestDist) {
        const dot = ((tx - hand.x) * dx + (ty - hand.y) * dy) / Math.max(1, dist);
        if (dot > 0.92) {
          bestDist = dist;
          endX = tx;
          endY = ty;
          lockedTarget = true;
          hitSwitch = sw;
        }
      }
    }

    // 2. Checa Drones Sentinelas
    for (const s of this.sentinels) {
      if (s.destroyed) continue;
      const dist = Math.hypot(s.x - hand.x, s.y - hand.y);
      if (dist < bestDist) {
        const dot = ((s.x - hand.x) * dx + (s.y - hand.y) * dy) / Math.max(1, dist);
        if (dot > 0.92) {
          bestDist = dist;
          endX = s.x;
          endY = s.y;
          lockedTarget = true;
          hitSentinel = s;
          hitSwitch = undefined;
        }
      }
    }

    // 3. Checa Barreiras destrutíveis e paredes sólidas por raymarch curto
    const steps = 28;
    for (let i = 1; i <= steps; i++) {
      const d = (i / steps) * bestDist;
      const px = hand.x + dx * d;
      const py = hand.y + dy * d;
      for (const p of this.platforms) {
        if (p.passable || (p.destructible && p.broken) || (p.gateId && p.open)) continue;
        if (px >= p.x && px <= p.x + p.w && py >= p.y && py <= p.y + p.h) {
          endX = px;
          endY = py;
          if (p.destructible) {
            lockedTarget = true;
            hitBarrier = p;
            hitSentinel = undefined;
            hitSwitch = undefined;
          }
          return { endX, endY, lockedTarget, hitBarrier, hitSentinel, hitSwitch };
        }
      }
    }

    return { endX, endY, lockedTarget, hitBarrier, hitSentinel, hitSwitch };
  }

  private fireElectricBolt(angle: number): void {
    if (this.player.boltCooldown > 0) return;
    this.player.boltCooldown = 0.75;
    this.player.boltCastTimer = 0.34;
    this.player.aimAngle = angle;
    if (Math.cos(angle) > 0.15) this.player.facing = 1;
    else if (Math.cos(angle) < -0.15) this.player.facing = -1;

    const hand = this.player.handPosition;
    const res = this.computeBoltTarget(angle);

    this.audio.playLightning();
    this.guardian.setMood('courage', 1.6);
    this.camera.addTrauma(0.45);
    this.timeScale.triggerHitstop(0.055);
    mobileBridge.haptic('heavy');

    // Filamentos Guardião -> Mão + Raio principal + Ramificação
    this.arcs.push({
      x1: this.guardian.x,
      y1: this.guardian.y,
      x2: hand.x,
      y2: hand.y,
      life: 0.32,
      maxLife: 0.32,
      color: 0xffe6a3,
      seed: Math.random() * 100,
      width: 2.2,
    });
    this.arcs.push({
      x1: hand.x,
      y1: hand.y,
      x2: res.endX,
      y2: res.endY,
      life: 0.34,
      maxLife: 0.34,
      color: 0x7ee8fa,
      seed: Math.random() * 100,
      width: 3.0,
    });
    this.arcs.push({
      x1: (hand.x + res.endX) * 0.5,
      y1: (hand.y + res.endY) * 0.5,
      x2: res.endX + (Math.random() - 0.5) * 44,
      y2: res.endY + (Math.random() - 0.5) * 44,
      life: 0.24,
      maxLife: 0.24,
      color: 0xffe6a3,
      seed: Math.random() * 100,
      width: 1.6,
    });
    this.spawnSparks(res.endX, res.endY, 0x7ee8fa, 14);

    // Consequências no mundo
    if (res.hitBarrier && !res.hitBarrier.broken) {
      res.hitBarrier.broken = true;
      this.spawnSparks(res.endX, res.endY, 0xffe6a3, 20);
      this.events.emit('journal:entry', {
        id: `break_${res.hitBarrier.id}`,
        title: 'Barreira Rompida',
        quote: 'Canalizou a luz do Guardião para abrir caminho entre os escombros.',
        mood: 'courage',
      });
    }
    if (res.hitSentinel && !res.hitSentinel.destroyed) {
      res.hitSentinel.destroyed = true;
      this.spawnSparks(res.hitSentinel.x, res.hitSentinel.y, 0xff8a65, 22);
      this.audio.playChime(false);
    }
    if (res.hitSwitch && !res.hitSwitch.activated) {
      res.hitSwitch.activated = true;
      this.audio.playChime(true);
      this.spawnSparks(res.hitSwitch.x, res.hitSwitch.y - 48, 0xffe6a3, 18);
      if (res.hitSwitch.targetGateId) {
        const gate = this.platforms.find((p) => p.gateId === res.hitSwitch!.targetGateId);
        if (gate) gate.open = true;
      }
      this.events.emit('journal:entry', {
        id: `sw_${res.hitSwitch.id}`,
        title: 'Circuito Desperto',
        quote: 'Um disjuntor morto há anos voltou a pulsar com energia estranha.',
        mood: 'warm',
      });
    }

    // Raio também carrega Plataformas Espectrais próximas da linha de tiro!
    for (const sp of this.spectral) {
      const cx = sp.x + sp.w * 0.5;
      if (Math.hypot(cx - res.endX, sp.y - res.endY) < 160) {
        sp.timer = 7.0;
      }
    }
  }

  private updateWorldEntities(dt: number): void {
    // Placas de pressão (ativadas por caixa ou jogador)
    for (const pl of this.plates) {
      const playerOn =
        Math.abs(this.player.y - pl.y) < 14 &&
        this.player.x > pl.x - 10 &&
        this.player.x < pl.x + pl.w + 10;
      const crateOn = this.crates.some(
        (c) => Math.abs(c.y + c.h - pl.y) < 14 && c.x + c.w > pl.x && c.x < pl.x + pl.w,
      );
      const guardianOn =
        this.guardian.anchored &&
        Math.abs(this.guardian.x - (pl.x + pl.w * 0.5)) < pl.w * 0.72 &&
        Math.abs(this.guardian.y - pl.y) < 120;
      const wasPressed = pl.pressed;
      pl.pressed = playerOn || crateOn || guardianOn;
      if (pl.pressed && !wasPressed) {
        this.audio.playChime(true);
        mobileBridge.haptic('medium');
      }
      const gate = this.platforms.find((p) => p.gateId === pl.targetGateId);
      if (gate) gate.open = pl.pressed;
    }

    // Plataformas espectrais
    for (const sp of this.spectral) {
      if (sp.timer > 0) sp.timer = Math.max(0, sp.timer - dt);
    }

    // Drones Sentinelas
    for (const s of this.sentinels) {
      if (s.destroyed) continue;
      if (s.stunTimer > 0) {
        s.stunTimer = Math.max(0, s.stunTimer - dt);
        continue;
      }
      s.x += s.dir * s.speed * dt;
      if (s.x >= s.maxX) {
        s.x = s.maxX;
        s.dir = -1;
      } else if (s.x <= s.minX) {
        s.x = s.minX;
        s.dir = 1;
      }
    }

    // VFX timers
    for (let i = this.arcs.length - 1; i >= 0; i--) {
      this.arcs[i].life -= dt;
      if (this.arcs[i].life <= 0) this.arcs.splice(i, 1);
    }
    for (let i = this.waves.length - 1; i >= 0; i--) {
      const w = this.waves[i];
      w.r += dt * 520;
      w.life = Math.max(0, 1 - w.r / w.maxR);
      if (w.life <= 0) this.waves.splice(i, 1);
    }
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 480 * dt;
      sp.life -= dt * 2.2;
      if (sp.life <= 0) this.sparks.splice(i, 1);
    }
  }

  private spawnSparks(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 210;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 60,
        life: 0.6 + Math.random() * 0.4,
        color,
      });
    }
  }

  private evaluateWorldInteractions(interactPressed: boolean): GuardianInterest | null {
    let interest: GuardianInterest | null = null;
    let prompt: { label: string; actionKey: string; worldX: number; worldY: number } | null = null;

    for (const s of this.level.shards) {
      if (this.collectedShards.has(s.id)) continue;
      const dist = Math.hypot(this.player.x - s.x, this.player.y - 32 - s.y);
      if (dist < 190 && !interest) interest = { x: s.x, y: s.y, kind: 'shard' };
      if (dist < 38) {
        this.collectedShards.add(s.id);
        this.worldRenderer.markShardCollected(s.id);
        this.guardian.setMood('warm', 3);
        this.audio.playChime(true);
        this.camera.addTrauma(0.22);
        mobileBridge.haptic('heavy');
        this.events.emit('shard:collected', {
          id: s.id,
          total: this.collectedShards.size,
          max: this.level.shards.length,
        });
      }
    }

    for (const m of this.level.memories) {
      const dist = Math.hypot(this.player.x - m.x, this.player.y - m.y);
      if (dist < 170 && !this.foundMemories.has(m.id)) {
        interest = { x: m.x, y: m.y, kind: 'memory' };
      }
      if (dist < 64) {
        prompt = {
          label: this.foundMemories.has(m.id) ? 'Rever Eco' : 'Observar',
          actionKey: 'E',
          worldX: m.x,
          worldY: m.y - 78,
        };
        if (interactPressed) {
          const isNew = !this.foundMemories.has(m.id);
          this.foundMemories.add(m.id);
          this.worldRenderer.markMemoryFound(m.id);
          this.guardian.setMood('memory', 4);
          this.audio.playChime(true);
          mobileBridge.haptic('medium');
          this.events.emit('memory:discovered', { id: m.id, title: m.title, text: m.text });
          if (isNew) {
            this.events.emit('journal:entry', {
              id: `mem_${m.id}`,
              title: m.title,
              quote: m.journalQuote,
              mood: 'memory',
            });
          }
        }
      }
    }

    for (const d of this.level.dialogues ?? []) {
      if (this.completedDialogues.has(d.id)) continue;
      const dist = Math.hypot(this.player.x - d.x, this.player.y - d.y);
      if (dist < 180 && !interest) {
        interest = { x: d.x, y: d.y - 24, kind: 'memory' };
      }
      if (dist < (d.radius ?? 78)) {
        prompt = {
          label: d.promptLabel,
          actionKey: 'E',
          worldX: d.x,
          worldY: d.y - 78,
        };
        if (interactPressed) {
          this.activeDialogueTrigger = d;
          this.setPaused(true);
          this.audio.playChime(true);
          mobileBridge.haptic('light');
          this.events.emit('dialogue:open', { triggerId: d.id, scene: d.scene });
        }
      }
    }

    const puddle = this.getPlayerPuddle();
    if (puddle?.preFlashVision && !interest) {
      interest = { x: puddle.x + puddle.w * 0.5, y: puddle.y, kind: 'puddle' };
    }

    const exitDist = Math.hypot(this.player.x - this.level.exit.x, this.player.y - this.level.exit.y);
    if (exitDist < 85) {
      prompt = {
        label: this.level.exit.label,
        actionKey: 'E',
        worldX: this.level.exit.x,
        worldY: this.level.exit.y - 95,
      };
      if (interactPressed) {
        mobileBridge.haptic('heavy');
        this.events.emit('level:complete', { levelId: this.level.id });
      }
    }

    const promptKey = prompt ? `${prompt.label}:${Math.round(prompt.worldX)}` : '';
    if (promptKey !== this.lastPromptKey) {
      this.lastPromptKey = promptKey;
      this.events.emit('prompt:update', prompt);
    }

    return interest;
  }

  private getPlayerPuddle() {
    for (const p of this.level.puddles) {
      if (
        this.player.x >= p.x &&
        this.player.x <= p.x + p.w &&
        Math.abs(this.player.y - p.y) < 12
      ) {
        return p;
      }
    }
    return null;
  }

  private render(rawDt: number): void {
    const zoom = this.camera.zoom;
    const cx = this.camera.centerX + this.camera.shakeX;
    const cy = this.camera.centerY + this.camera.shakeY;
    const camX = cx - (this.viewW * 0.5) / zoom;
    const camY = cy - (this.viewH * 0.5) / zoom;

    // Câmera cinematográfica REAL centrada no meio da viewport!
    this.worldContainer.scale.set(zoom);
    this.worldContainer.x = this.viewW * 0.5 - cx * zoom;
    this.worldContainer.y = this.viewH * 0.5 - cy * zoom;

    this.parallax.update(camX, camY, this.time, this.viewW, this.viewH);
    this.worldRenderer.update(this.time);
    this.water.update(rawDt, this.time, this.player, this.guardian);
    this.effects.update(
      this.time,
      this.player,
      this.guardian,
      this.platforms,
      this.spectral,
      this.crates,
      this.plates,
      this.switches,
      this.sentinels,
      this.arcs,
      this.waves,
      this.sparks,
      this.aimPreview,
      (this.level.dialogues ?? []).map((d) => ({
        x: d.x,
        y: d.y,
        completed: this.completedDialogues.has(d.id),
      })),
    );
    this.charRenderer.update(this.player, this.guardian, this.time);
    this.guardianRenderer.update(this.guardian, this.player, this.time);
    this.atmosphere.update(
      rawDt,
      this.time,
      camX,
      camY,
      zoom,
      this.viewW,
      this.viewH,
      this.level.width,
      this.level.groundY,
      this.player,
      this.guardian,
      this.switches,
      this.arcs,
      this.waves,
      this.heartbeatPulse,
    );
  }
}
