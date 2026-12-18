import type { Player } from '../entities/Player';
import type { InputState } from '../input/InputManager';
import type { PlatformDef } from '../levels/LevelSchema';
import { rectsOverlap } from './AABB';

export interface RuntimePlatform extends PlatformDef {
  broken?: boolean;
  open?: boolean;
}

export interface RuntimeCrate {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
}

export interface RuntimeSpectralPlatform {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  timer: number;
}

export interface PlayerStepEvents {
  landed: boolean;
  landImpact: number;
  jumped: boolean;
  wallJumped: boolean;
  dashed: boolean;
}

const GRAVITY = 1480;
const FALL_GRAVITY_MULT = 1.22;
const WALL_SLIDE_MAX_SPEED = 145;
const MAX_FALL_SPEED = 780;
const MAX_RUN_SPEED = 258;
const MAX_CROUCH_SPEED = 115;
const GROUND_ACCEL = 1780;
const GROUND_DECEL = 1960;
const AIR_ACCEL = 1180;
const AIR_DECEL = 660;
const JUMP_VELOCITY = -575;
const WALL_JUMP_VX = 340;
const WALL_JUMP_VY = -540;
const DASH_SPEED = 590;
const DASH_DURATION = 0.16;
const DASH_COOLDOWN = 0.72;
const COYOTE_DURATION = 0.13;
const JUMP_BUFFER_DURATION = 0.14;

export class PlayerController {
  update(
    dt: number,
    player: Player,
    input: InputState,
    platforms: RuntimePlatform[],
    spectral: RuntimeSpectralPlatform[],
    crates: RuntimeCrate[],
    worldWidth: number,
  ): PlayerStepEvents {
    const events: PlayerStepEvents = {
      landed: false,
      landImpact: 0,
      jumped: false,
      wallJumped: false,
      dashed: false,
    };

    const wasOnGround = player.onGround;
    const prevVy = player.vy;
    player.pushing = false;

    // Atualiza cooldowns e afterimages
    player.dashCooldown = Math.max(0, player.dashCooldown - dt);
    player.boltCooldown = Math.max(0, player.boltCooldown - dt);
    player.boltCastTimer = Math.max(0, player.boltCastTimer - dt);
    for (let i = player.afterimages.length - 1; i >= 0; i--) {
      player.afterimages[i].life -= dt * 4.5;
      if (player.afterimages[i].life <= 0) player.afterimages.splice(i, 1);
    }

    const isSolid = (p: RuntimePlatform) =>
      !p.passable && !(p.destructible && p.broken) && !(p.gateId && p.open);

    // 1. Crouch & ceiling check
    if (input.crouch && player.dashTimer <= 0) {
      player.crouching = true;
    } else if (player.crouching) {
      const standRect = {
        x: player.x - player.width * 0.5,
        y: player.y - player.heightStand,
        w: player.width,
        h: player.heightStand - player.heightCrouch,
      };
      const blockedAbove = platforms.some((p) => isSolid(p) && rectsOverlap(standRect, p));
      if (!blockedAbove) player.crouching = false;
    }

    // 2. Dash
    if (input.dashPressed && player.dashCooldown <= 0 && !player.crouching) {
      player.dashDir = Math.abs(input.moveX) > 0.15 ? (input.moveX > 0 ? 1 : -1) : player.facing;
      player.facing = player.dashDir;
      player.dashTimer = DASH_DURATION;
      player.dashCooldown = DASH_COOLDOWN;
      player.vy = 0;
      events.dashed = true;
    }

    if (player.dashTimer > 0) {
      player.dashTimer -= dt;
      player.vx = player.dashDir * DASH_SPEED;
      player.vy = 0;
      if (Math.random() < 0.75) {
        player.afterimages.push({ x: player.x, y: player.y, life: 1, facing: player.facing });
      }
    } else {
      // 3. Movimento Horizontal com peso orgânico
      const targetSpeed = input.moveX * (player.crouching ? MAX_CROUCH_SPEED : MAX_RUN_SPEED);
      if (Math.abs(input.moveX) > 0.12) {
        if (!player.aimingBolt) player.facing = input.moveX > 0 ? 1 : -1;
        const accel = player.onGround ? GROUND_ACCEL : AIR_ACCEL;
        player.vx = this.approach(player.vx, targetSpeed, accel * dt);
      } else {
        const decel = player.onGround ? GROUND_DECEL : AIR_DECEL;
        player.vx = this.approach(player.vx, 0, decel * dt);
      }
    }

    // 4. Coyote Time & Jump Buffer + Wall Jump
    if (player.onGround) {
      player.coyoteTimer = COYOTE_DURATION;
    } else {
      player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
    }

    if (input.jumpPressed) {
      player.jumpBuffer = JUMP_BUFFER_DURATION;
    } else {
      player.jumpBuffer = Math.max(0, player.jumpBuffer - dt);
    }

    if (player.jumpBuffer > 0 && !player.crouching) {
      if (player.coyoteTimer > 0) {
        player.vy = JUMP_VELOCITY;
        player.onGround = false;
        player.coyoteTimer = 0;
        player.jumpBuffer = 0;
        player.landSquash = -0.35;
        events.jumped = true;
      } else if (player.wallDir !== 0) {
        // Wall-Jump responsivo!
        player.vx = -player.wallDir * WALL_JUMP_VX;
        player.vy = WALL_JUMP_VY;
        player.facing = (-player.wallDir) as 1 | -1;
        player.wallDir = 0;
        player.jumpBuffer = 0;
        player.landSquash = -0.3;
        events.wallJumped = true;
      }
    }

    // Variable jump height
    if (!input.jumpHeld && player.vy < -180 && player.dashTimer <= 0) {
      player.vy *= Math.pow(0.45, dt * 10);
    }

    // 5. Gravidade + Wall Slide
    if (player.dashTimer <= 0) {
      const grav = player.vy > 0 ? GRAVITY * FALL_GRAVITY_MULT : GRAVITY;
      player.vy = Math.min(MAX_FALL_SPEED, player.vy + grav * dt);
      if (player.wallDir !== 0 && player.vy > WALL_SLIDE_MAX_SPEED) {
        player.vy = WALL_SLIDE_MAX_SPEED;
      }
    }

    // 6. Integração Horizontal + Colisão com Paredes e Caixas Empurráveis
    const h = player.currentHeight;
    player.x += player.vx * dt;
    player.x = Math.max(player.width * 0.5 + 16, Math.min(worldWidth - player.width * 0.5 - 16, player.x));

    player.wallDir = 0;
    const horizRect = {
      x: player.x - player.width * 0.5,
      y: player.y - h + 4,
      w: player.width,
      h: h - 8,
    };

    for (const p of platforms) {
      if (!isSolid(p)) continue;
      if (rectsOverlap(horizRect, p)) {
        if (player.vx > 0) {
          player.x = p.x - player.width * 0.5;
          player.vx = 0;
          if (!player.onGround) player.wallDir = 1;
        } else if (player.vx < 0) {
          player.x = p.x + p.w + player.width * 0.5;
          player.vx = 0;
          if (!player.onGround) player.wallDir = -1;
        }
        horizRect.x = player.x - player.width * 0.5;
      }
    }

    // Empurrar caixas (movables)
    for (const c of crates) {
      if (rectsOverlap(horizRect, c)) {
        if (player.vx > 0) {
          c.vx = Math.min(130, player.vx * 0.65);
          player.x = c.x - player.width * 0.5;
          player.pushing = true;
        } else if (player.vx < 0) {
          c.vx = Math.max(-130, player.vx * 0.65);
          player.x = c.x + c.w + player.width * 0.5;
          player.pushing = true;
        }
        horizRect.x = player.x - player.width * 0.5;
      }
    }

    // 7. Integração Vertical + Colisão (plataformas + espectrais + topo de caixas)
    const prevY = player.y;
    player.y += player.vy * dt;
    player.onGround = false;

    const vertRect = {
      x: player.x - player.width * 0.5 + 2,
      y: player.y - h,
      w: player.width - 4,
      h,
    };

    for (const p of platforms) {
      if ((p.destructible && p.broken) || (p.gateId && p.open)) continue;
      if (!rectsOverlap(vertRect, p)) continue;

      if (p.passable) {
        if (player.vy >= 0 && prevY <= p.y + 10) {
          player.y = p.y;
          player.vy = 0;
          player.onGround = true;
        }
        continue;
      }

      if (player.vy >= 0 && prevY <= p.y + 16) {
        player.y = p.y;
        player.vy = 0;
        player.onGround = true;
      } else if (player.vy < 0 && prevY - h >= p.y + p.h - 14) {
        player.y = p.y + p.h + h;
        player.vy = 0;
      }
      vertRect.y = player.y - h;
    }

    // Plataformas espectrais ativas
    for (const sp of spectral) {
      if (sp.timer <= 0) continue;
      if (rectsOverlap(vertRect, sp) && player.vy >= 0 && prevY <= sp.y + 12) {
        player.y = sp.y;
        player.vy = 0;
        player.onGround = true;
        vertRect.y = player.y - h;
      }
    }

    // Pisar em cima de caixas
    for (const c of crates) {
      if (rectsOverlap(vertRect, c) && player.vy >= 0 && prevY <= c.y + 12) {
        player.y = c.y;
        player.vy = 0;
        player.onGround = true;
        vertRect.y = player.y - h;
      }
    }

    // Física das caixas (gravidade + atrito + colisão com chão/paredes)
    for (const c of crates) {
      c.vx *= Math.pow(0.001, dt);
      c.vy = Math.min(600, c.vy + GRAVITY * dt);
      c.x += c.vx * dt;
      for (const p of platforms) {
        if (!isSolid(p)) continue;
        if (rectsOverlap(c, p)) {
          if (c.vx > 0) c.x = p.x - c.w;
          else if (c.vx < 0) c.x = p.x + p.w;
          c.vx = 0;
        }
      }
      const prevCy = c.y + c.h;
      c.y += c.vy * dt;
      for (const p of platforms) {
        if (!isSolid(p)) continue;
        if (rectsOverlap(c, p) && c.vy >= 0 && prevCy <= p.y + 16) {
          c.y = p.y - c.h;
          c.vy = 0;
        }
      }
    }

    // 8. Landing & animação
    if (!wasOnGround && player.onGround) {
      const impact = Math.min(1, Math.max(0.2, prevVy / 650));
      player.landSquash = impact * 0.55;
      events.landed = true;
      events.landImpact = impact;
    }

    player.landSquash *= Math.pow(0.0008, dt);

    if (player.onGround && Math.abs(player.vx) > 12) {
      player.walkCycle += dt * (Math.abs(player.vx) / 34);
      player.idleTime = 0;
    } else {
      player.idleTime += dt;
    }

    return events;
  }

  private approach(val: number, target: number, delta: number): number {
    if (val < target) return Math.min(val + delta, target);
    if (val > target) return Math.max(val - delta, target);
    return target;
  }
}
