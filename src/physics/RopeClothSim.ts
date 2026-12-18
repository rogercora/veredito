export interface ClothNode {
  x: number;
  y: number;
  oldX: number;
  oldY: number;
}

/**
 * Simulação Verlet leve (zero alocações por frame) para o cachecol terracota do protagonista
 * e elementos suspensos (fitas, cabos) reagindo ao vento e ao movimento.
 */
export class RopeClothSim {
  public readonly nodes: ClothNode[];
  private readonly segmentLen: number;

  constructor(count: number, segmentLen: number, startX: number, startY: number) {
    this.segmentLen = segmentLen;
    this.nodes = Array.from({ length: count }, (_, i) => ({
      x: startX - i * segmentLen,
      y: startY,
      oldX: startX - i * segmentLen,
      oldY: startY,
    }));
  }

  reset(x: number, y: number, facing: 1 | -1): void {
    for (let i = 0; i < this.nodes.length; i++) {
      const nx = x - facing * i * this.segmentLen;
      this.nodes[i].x = nx;
      this.nodes[i].y = y;
      this.nodes[i].oldX = nx;
      this.nodes[i].oldY = y;
    }
  }

  update(
    dt: number,
    anchorX: number,
    anchorY: number,
    windX: number,
    time: number,
    facing: 1 | -1,
  ): void {
    const damping = 0.89;
    const gravity = 340;
    const dtSq = dt * dt;

    // Pin first node to collar/neck
    const root = this.nodes[0];
    root.x = anchorX;
    root.y = anchorY;
    root.oldX = anchorX;
    root.oldY = anchorY;

    for (let i = 1; i < this.nodes.length; i++) {
      const n = this.nodes[i];
      const vx = (n.x - n.oldX) * damping;
      const vy = (n.y - n.oldY) * damping;
      n.oldX = n.x;
      n.oldY = n.y;

      // Subtle trailing breeze + organic flutter
      const flutter = Math.sin(time * 5.2 + i * 0.95) * 65;
      const trailWind = windX - facing * 135;
      n.x += vx + (trailWind + flutter * 0.45) * dtSq;
      n.y += vy + (gravity + flutter * 0.65) * dtSq;
    }

    // Distance constraints (3 iterations for silky stability)
    for (let iter = 0; iter < 3; iter++) {
      this.nodes[0].x = anchorX;
      this.nodes[0].y = anchorY;
      for (let i = 1; i < this.nodes.length; i++) {
        const prev = this.nodes[i - 1];
        const curr = this.nodes[i];
        const dx = curr.x - prev.x;
        const dy = curr.y - prev.y;
        const dist = Math.hypot(dx, dy) || 0.0001;
        const diff = (dist - this.segmentLen) / dist;
        if (i === 1) {
          curr.x -= dx * diff;
          curr.y -= dy * diff;
        } else {
          prev.x += dx * diff * 0.25;
          prev.y += dy * diff * 0.25;
          curr.x -= dx * diff * 0.75;
          curr.y -= dy * diff * 0.75;
        }
      }
    }
  }
}

