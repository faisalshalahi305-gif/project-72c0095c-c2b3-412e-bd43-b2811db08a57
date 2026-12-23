/** Cumulative active time, independent of render and request durations. */
export class QuestionClock {
  private elapsed = new Map<string, number>();
  private active: string | undefined;
  private since = 0;
  start(id: string, savedSeconds: number, now: number) {
    this.pause(now);
    this.elapsed.set(id, Math.max(this.elapsed.get(id) ?? 0, savedSeconds * 1000));
    this.active = id;
    this.since = now;
  }
  pause(now: number) {
    if (this.active) this.elapsed.set(this.active, (this.elapsed.get(this.active) ?? 0) + Math.max(0, now - this.since));
    this.active = undefined;
  }
  seconds(id: string, now: number) {
    const ms = (this.elapsed.get(id) ?? 0) + (this.active === id ? Math.max(0, now - this.since) : 0);
    return Math.min(86400, Math.floor(ms / 1000));
  }
}
