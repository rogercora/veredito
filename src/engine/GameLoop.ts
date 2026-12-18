export class GameLoop {
  private rafId: number | null = null;
  private lastTime = 0;
  private accumulator = 0;
  private readonly fixedDt = 1 / 60;
  private running = false;

  // FPS monitoring for mobile adaptive quality
  private fpsFrames = 0;
  private fpsAccum = 0;
  public currentFps = 60;

  constructor(
    private readonly onFixedUpdate: (dt: number) => void,
    private readonly onRender: (alpha: number, rawDt: number) => void,
    private readonly onFpsSample?: (fps: number) => void,
  ) {}

  start(): void {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this.accumulator = 0;
    this.rafId = requestAnimationFrame(this.tick);
  }

  stop(): void {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private tick = (now: number): void => {
    if (!this.running) return;
    const rawDt = Math.min(0.05, Math.max(0, (now - this.lastTime) / 1000));
    this.lastTime = now;

    this.fpsFrames++;
    this.fpsAccum += rawDt;
    if (this.fpsAccum >= 0.75) {
      this.currentFps = this.fpsFrames / this.fpsAccum;
      this.onFpsSample?.(this.currentFps);
      this.fpsFrames = 0;
      this.fpsAccum = 0;
    }

    this.accumulator += rawDt;
    let steps = 0;
    while (this.accumulator >= this.fixedDt && steps < 4) {
      this.onFixedUpdate(this.fixedDt);
      this.accumulator -= this.fixedDt;
      steps++;
    }

    const alpha = this.accumulator / this.fixedDt;
    this.onRender(alpha, rawDt);
    this.rafId = requestAnimationFrame(this.tick);
  };
}

