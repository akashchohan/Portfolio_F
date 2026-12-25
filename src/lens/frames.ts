import { FILM, frameFile } from "./film";

/** With reduced motion only three pictures are shown: the first, this one, and the last. */
export const STILL_FRAME = 26;

// Loads the film in steps: first a few frames from all over it, then the ones between.
// Only some frames are unpacked at a time, so that phones do not run out of memory.
export class Frames {
  private files = new Map<number, Blob>();
  private textures = new Map<number, WebGLTexture>();
  private busy = new Set<number>();
  private waiting = new Map<number, ImageBitmap>();   // unpacked, not yet on the graphics card
  private spare: WebGLTexture[] = [];
  private wanted: number[] = [];
  private before = 0;
  private way = 1;
  private stopped = false;
  readonly list: number[] = [];
  private keep: Set<number>;

  constructor(
    private gl: WebGL2RenderingContext,
    readonly kind: "wide" | "tall",
    only: "all" | "ends",
    private changed: () => void,
    private room = 16,
  ) {
    const step = kind === "tall" ? FILM.tallStep : 1;
    for (let i = 0; i <= FILM.last; i += step) this.list.push(i);
    if (only === "ends") this.list = [0, STILL_FRAME, FILM.last];
    const order: number[] = [];
    for (const jump of [this.list.length - 1, 12, 6, 3, 1])
      for (let i = 0; i < this.list.length; i += Math.max(jump, 1)) if (!order.includes(this.list[i])) order.push(this.list[i]);
    this.keep = new Set(order.slice(0, 6));
    this.download(order);
  }

  private async download(order: number[]) {
    const queue = [...order];
    const first = queue.shift()!;
    await this.fetch(first);
    const worker = async () => { for (let n = queue.shift(); n !== undefined && !this.stopped; n = queue.shift()) await this.fetch(n); };
    await Promise.all(Array.from({ length: 5 }, worker));
  }

  private async fetch(n: number) {
    for (let attempt = 0; attempt < 2 && !this.stopped; attempt++) {
      try {
        const r = await fetch(frameFile(this.kind, n));
        if (!r.ok) throw new Error(String(r.status));
        this.files.set(n, await r.blob());
        if (this.keep.has(n) && !this.wanted.includes(n)) this.wanted.push(n);
        this.changed();
        return;
      } catch { /* a missing frame is skipped: its neighbour is shown */ }
    }
  }

  private async unpack(n: number) {
    this.busy.add(n);
    try {
      const picture = await createImageBitmap(this.files.get(n)!);
      if (this.stopped) picture.close(); else this.waiting.set(n, picture);
      this.changed();
    } catch { this.files.delete(n); } finally { this.busy.delete(n); }
  }

  /**
   * Called once for each drawn picture. Unpacking film is heavy work, so it is spread out:
   * two at a time, the nearest first, and only one is handed to the graphics card at once.
   * Says if there is more to do.
   */
  work(): boolean {
    const missing = this.wanted.filter((n) => this.files.has(n) && !this.textures.has(n));
    for (const n of missing) { if (this.busy.size + this.waiting.size >= 2) break; if (!this.busy.has(n) && !this.waiting.has(n)) this.unpack(n); }
    const next = missing.find((n) => this.waiting.has(n)) ?? this.waiting.keys().next().value;
    if (next === undefined) return false;
    const picture = this.waiting.get(next)!;
    this.waiting.delete(next);
    this.textures.set(next, upload(this.gl, picture, true, this.spare.pop()));
    picture.close();
    return true;
  }

  /**
   * The two frames around a moment of the film, or the nearest ones that are here.
   * `blend` is how softly one turns into the next: 0.5 while moving, almost 0 at rest,
   * so that a resting picture is always one sharp frame.
   */
  at(moment: number, blend: number): { a: WebGLTexture; b: WebGLTexture; mix: number; na: number; nb: number } | null {
    const even = this.list.length > 3, step = even ? this.list[1] - this.list[0] : 1;
    const i = Math.min(moment / step, this.list.length - 1), lo = this.list[Math.floor(i)], hi = this.list[Math.ceil(i)];
    if (moment !== this.before) { this.way = moment > this.before ? 1 : -1; this.before = moment; }
    if (!even || this.room >= this.list.length) this.wanted = [...this.list].sort((x, y) => Math.abs(x - moment) - Math.abs(y - moment));
    else this.wanted = [0, 1, 2, -1, 3, 4, 5, -2].map((k) => this.list[(this.way > 0 ? Math.floor(i) : Math.ceil(i)) + k * this.way]).filter((n) => n !== undefined).concat(Array.from(this.keep));
    this.forget(moment);
    const a = this.textures.get(lo), b = this.textures.get(hi);
    if (even && a && b) return { a, b, mix: smooth((i - Math.floor(i) - 0.5 + blend) / (2 * blend)), na: lo, nb: hi };
    let best = -1;
    for (const n of Array.from(this.textures.keys())) if (best < 0 || Math.abs(n - moment) < Math.abs(best - moment)) best = n;
    if (best < 0) return null;
    const t = this.textures.get(best)!;
    return { a: t, b: t, mix: 0, na: best, nb: best };
  }

  private forget(moment: number) {
    if (this.textures.size <= this.room) return;
    const far = Array.from(this.textures.keys()).filter((n) => !this.keep.has(n)).sort((x, y) => Math.abs(y - moment) - Math.abs(x - moment));
    while (this.textures.size > this.room && far.length) { const n = far.shift()!; this.spare.push(this.textures.get(n)!); this.textures.delete(n); }
  }

  stop() {
    this.stopped = true;
    this.waiting.forEach((p) => p.close()); this.waiting.clear();
    this.textures.forEach((t) => this.gl.deleteTexture(t)); this.textures.clear(); this.spare.forEach((t) => this.gl.deleteTexture(t));
  }
}

const smooth = (t: number) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };

export function upload(gl: WebGL2RenderingContext, picture: TexImageSource, small = false, again?: WebGLTexture): WebGLTexture {
  const t = again ?? gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, t);
  if (again) { gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, picture); if (small) gl.generateMipmap(gl.TEXTURE_2D); return t; }
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
  if (small) gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, small ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}

export async function load(gl: WebGL2RenderingContext, url: string): Promise<WebGLTexture> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(url);
  const picture = await createImageBitmap(await r.blob());
  const t = upload(gl, picture);
  picture.close();
  return t;
}
