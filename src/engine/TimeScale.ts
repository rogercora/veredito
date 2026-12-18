export class TimeScale {
  private scale = 1;
  private targetScale = 1;
  private hitstopTimer = 0;

  triggerHitstop(durationSeconds: number): void {
    this.hitstopTimer = Math.max(this.hitstopTimer, durationSeconds);
  }

  setTargetScale(scale: number): void {
    this.targetScale = Math.max(0.05, Math.min(2, scale));
  }

  update(rawDt: number): number {
    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - rawDt);
      return 0;
    }
    const blend = 1 - Math.exp(-rawDt * 12);
    this.scale += (this.targetScale - this.scale) * blend;
    return rawDt * this.scale;
  }

  get current(): number {
    return this.hitstopTimer > 0 ? 0 : this.scale;
  }
}

