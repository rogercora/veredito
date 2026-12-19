import type { Player } from './Player';

export type GuardianMood = 'curious' | 'warm' | 'recoil' | 'fear' | 'courage' | 'memory';

const MOOD_COLORS: Record<GuardianMood, [number, number, number]> = {
  curious: [126, 232, 250],
  warm: [152, 238, 215],
  courage: [246, 206, 108],
  recoil: [148, 162, 178],
  fear: [238, 128, 92],
  memory: [255, 232, 168],
};

export interface GuardianInterest {
  x: number;
  y: number;
  kind: 'memory' | 'puddle' | 'shard' | 'exit';
}

export interface GuardianTrailPoint {
  x: number;
  y: number;
  life: number;
}

/**
 * Companheiro Guardião fiel ao protótipo original:
 * - Flutua atrás do ombro do sobrevivente (avança em coragem/calor, recua em egoísmo)
 * - Física de mola amortecida suave + trilha etérea fluida + rotação orbital
 */
export class Guardian {
  public x: number;
  public y: number;
  public vx = 0;
  public vy = 0;
  public mood: GuardianMood = 'curious';
  public moodTimer = 0;
  public currentRGB: [number, number, number] = [126, 232, 250];
  public targetRGB: [number, number, number] = [126, 232, 250];
  public time = 0;
  public orbitAngle = 0;
  public pulseGlow = 0;
  public anchored = false;
  public anchorX = 0;
  public anchorY = 0;
  public separationFactor = 0;
  public activeInterest: GuardianInterest | null = null;
  public readonly trail: GuardianTrailPoint[] = [];

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }

  setMood(mood: GuardianMood, duration = 3.5): void {
    this.mood = mood;
    this.moodTimer = duration;
    this.targetRGB = MOOD_COLORS[mood] ?? MOOD_COLORS.curious;
  }

  triggerPulseEffect(): void {
    this.pulseGlow = 1;
    this.setMood('courage', 1.4);
  }

  anchorAt(x: number, y: number): void {
    this.anchored = true;
    this.anchorX = x;
    this.anchorY = y;
    this.setMood('warm', 1.8);
  }

  recall(): void {
    this.anchored = false;
    this.setMood('curious', 1.2);
  }

  update(dt: number, player: Player, interest: GuardianInterest | null): void {
    this.time += dt;
    this.pulseGlow = Math.max(0, this.pulseGlow - dt * 1.4);
    this.activeInterest = interest;

    if (this.moodTimer > 0) {
      this.moodTimer -= dt;
      if (this.moodTimer <= 0) {
        this.mood = 'curious';
        this.targetRGB = MOOD_COLORS.curious;
      }
    }

    let targetX: number;
    let targetY: number;

    if (this.anchored) {
      targetX = this.anchorX + Math.cos(this.time * 1.4) * 5;
      targetY = this.anchorY + Math.sin(this.time * 2.1) * 7;
      const dist = Math.hypot(player.x - this.x, player.y - this.y);
      const targetSep = Math.max(0, Math.min(1, (dist - 180) / 440));
      this.separationFactor += (targetSep - this.separationFactor) * (1 - Math.exp(-dt * 4.5));
    } else {
      // Posição alvo conforme estado emocional (idêntico ao protótipo original)
      let offsetX = -player.facing * 56;
      let offsetY = -74;
      if (this.mood === 'warm' || this.mood === 'courage') {
        offsetX = player.facing * 42;
        offsetY = -82;
      } else if (this.mood === 'recoil') {
        offsetX = -player.facing * 124;
        offsetY = -105;
      } else if (this.mood === 'fear') {
        offsetX = -player.facing * 36 + Math.sin(this.time * 14) * 5;
        offsetY = -68;
      }

      targetX = player.x + offsetX;
      targetY = player.y + offsetY + Math.sin(this.time * 1.9) * 11;

      if (interest && this.mood !== 'recoil') {
        targetX = interest.x + Math.cos(this.time * 2.5) * 12;
        targetY = interest.y - 32 + Math.sin(this.time * 2.5) * 10;
      }

      this.separationFactor += (0 - this.separationFactor) * (1 - Math.exp(-dt * 4.5));
    }

    // Física de mola amortecida suave do protótipo original
    const stiffness = this.mood === 'recoil' ? 3.2 : 5.2;
    const damping = 0.84;
    this.vx += (targetX - this.x) * stiffness * dt * 10;
    this.vy += (targetY - this.y) * stiffness * dt * 10;
    this.vx *= Math.pow(damping, dt * 60);
    this.vy *= Math.pow(damping, dt * 60);
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Suavização da cor RGB
    const cLerp = Math.min(1, dt * 3.5);
    for (let i = 0; i < 3; i++) {
      this.currentRGB[i] += (this.targetRGB[i] - this.currentRGB[i]) * cLerp;
    }

    this.orbitAngle += dt * (this.mood === 'fear' ? 2.6 : 0.9);

    // Trilha etérea fluida (20 pontos)
    this.trail.unshift({ x: this.x, y: this.y, life: 1 });
    if (this.trail.length > 20) this.trail.pop();
    for (const pt of this.trail) {
      pt.life -= dt * 1.6;
    }
  }

  get colorHex(): number {
    const r = Math.round(this.currentRGB[0]);
    const g = Math.round(this.currentRGB[1]);
    const b = Math.round(this.currentRGB[2]);
    return (r << 16) | (g << 8) | b;
  }
}
