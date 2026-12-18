import { RopeClothSim } from '../physics/RopeClothSim';

export interface Afterimage {
  x: number;
  y: number;
  life: number;
  facing: 1 | -1;
}

export class Player {
  public x: number;
  public y: number; // pés (base do personagem)
  public vx = 0;
  public vy = 0;

  public readonly width = 26;
  public readonly heightStand = 64;
  public readonly heightCrouch = 36;

  public facing: 1 | -1 = 1;
  public onGround = false;
  public crouching = false;
  public pushing = false;
  public wallDir: -1 | 0 | 1 = 0;

  // Game feel timers
  public coyoteTimer = 0;
  public jumpBuffer = 0;
  public dashTimer = 0;
  public dashCooldown = 0;
  public dashDir: 1 | -1 = 1;

  // Descarga Elétrica & Mira Lenta (Bullet-Time)
  public aimingBolt = false;
  public aimAngle = 0; // radianos
  public boltCastTimer = 0;
  public boltCooldown = 0;

  public landSquash = 0;
  public walkCycle = 0;
  public idleTime = 0;
  public stepSoundTimer = 0;
  public stepRippleTimer = 0;
  public afterimages: Afterimage[] = [];

  // Cachecol terracota com física Verlet
  public readonly scarf: RopeClothSim;

  constructor(spawnX: number, spawnY: number) {
    this.x = spawnX;
    this.y = spawnY;
    this.scarf = new RopeClothSim(7, 6.2, spawnX, spawnY - 46);
  }

  get currentHeight(): number {
    return this.crouching ? this.heightCrouch : this.heightStand;
  }

  get handPosition(): { x: number; y: number } {
    const shoulderY = this.y - (this.crouching ? 28 : 48);
    if (this.aimingBolt || this.boltCastTimer > 0) {
      return {
        x: this.x + Math.cos(this.aimAngle) * 20,
        y: shoulderY + Math.sin(this.aimAngle) * 20,
      };
    }
    return {
      x: this.x + this.facing * 15,
      y: shoulderY + 12,
    };
  }

  reset(x: number, y: number): void {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.onGround = false;
    this.crouching = false;
    this.pushing = false;
    this.wallDir = 0;
    this.coyoteTimer = 0;
    this.jumpBuffer = 0;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.aimingBolt = false;
    this.aimAngle = 0;
    this.boltCastTimer = 0;
    this.boltCooldown = 0;
    this.landSquash = 0;
    this.afterimages = [];
    this.scarf.reset(x, y - 46, 1);
  }

  updateScarf(dt: number, windX: number, time: number): void {
    const neckY = this.y - (this.crouching ? 26 : 47);
    const neckX = this.x - this.facing * 2;
    this.scarf.update(dt, neckX, neckY, windX - this.vx * 0.72, time, this.facing);
  }
}
