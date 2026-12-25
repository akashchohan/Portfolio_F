import { FILM, frameFile, key } from "./film";
import { Frames, STILL_FRAME, load, upload } from "./frames";
import { FRAGMENT, VERTEX } from "./shaders";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ramp = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
const soft = (t: number) => t * t * (3 - 2 * t);

// The story of the scroll, from 0 (portrait) to 1 (inside the glasses).
const FILM_FROM = 0.03, FILM_TO = 0.5;     // the head turns and comes close
const SAY = [0.145, 0.205, 0.21, 0.27], SAY_OUT = [0.32, 0.37];   // the two big lines come and go
const DOCK_FROM = 0.33, DOCK_TO = 0.49;    // the lens flies into the glasses
const NEAR_FROM = 0.48, NEAR_TO = 0.59;    // the camera stops with the glass in the middle
const AIM_FROM = 0.555, AIM_TO = 0.725;    // the aim is written in the glass
const OPEN_FROM = 0.73, OPEN_TO = 0.84;    // the first project opens in the glass
const ZOOM_FROM = 0.8, ZOOM_TO = 0.97;     // the glass fills the screen
const STILL_WORDS = FILM_FROM + ((FILM_TO - FILM_FROM) * STILL_FRAME) / FILM.last, STILL_AIM = 0.66, STILL_CLOSE = 0.835;   // the other pictures for reduced motion

export type Parts = {
  section: HTMLElement; canvas: HTMLCanvasElement; words: HTMLElement[]; lines: HTMLElement[]; secret: string;
  handle: HTMLElement; label: HTMLElement; still: boolean;
  onReady: () => void; onFail: () => void;
};

export function start({ section, canvas, words, lines, secret, handle, label, still, onReady, onFail }: Parts): () => void {
  const context = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
  if (!context) { onFail(); return () => {}; }
  const gl: WebGL2RenderingContext = context;

  const program = gl.createProgram()!;
  for (const [type, code] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(program, s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(s));
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { onFail(); return () => {}; }
  gl.useProgram(program);
  gl.bindVertexArray(gl.createVertexArray());
  const places = new Map<string, WebGLUniformLocation | null>();
  const u = (n: string) => { if (!places.has(n)) places.set(n, gl.getUniformLocation(program, n)); return places.get(n)!; };
  ["uA", "uB", "uMatteA", "uMatteB", "uText", "uHeat"].forEach((n, i) => gl.uniform1i(u(n), i));
  const bind = (unit: number, t: WebGLTexture) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); };
  gl.uniform2fv(u("uShape"), FILM.glassShape);

  const pixel = (() => { const c = document.createElement("canvas"); c.width = c.height = 1; return upload(gl, c); })();
  let text = pixel, heat = pixel, heatHere = false;
  let mattes = new Map<number, WebGLTexture>();

  let second = 0;
  let W = 1, H = 1, dpr = 1, tall = false, dirty = true, ended = false, ready = false;
  let frames: Frames | null = null;
  const redraw = () => { dirty = true; };

  /* ---------- Layout ---------- */
  function measure() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2, 2560 / Math.max(W, H));
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const nowTall = W < H;
    if (!frames || nowTall !== tall) {
      tall = nowTall;
      frames?.stop();
      frames = new Frames(gl, tall ? "tall" : "wide", still ? "ends" : "all", redraw, tall ? 12 : 18);
      mattes.forEach((t) => gl.deleteTexture(t)); mattes.clear();
      const mine = mattes = new Map(), kind = tall ? "matte-tall" : "matte";
      frames.list.filter((n) => n <= FILM.matteUntil).forEach((n) => load(gl, frameFile(kind, n)).then((t) => { mine.set(n, t); redraw(); }, () => {}));
    }
    write();
    dirty = true;
  }

  // The name is ordinary text in the page. It is drawn once more here, at the same place,
  // so that it can stand behind the head and be seen through the lens.
  function write() {
    const c = document.createElement("canvas"); c.width = canvas.width; c.height = canvas.height;
    const pen = c.getContext("2d")!, box = canvas.getBoundingClientRect();
    pen.scale(dpr, dpr); pen.fillStyle = "#000"; pen.fillRect(0, 0, W, H); pen.globalCompositeOperation = "lighter";
    // Red: the name. Green: the two big lines. Blue: the words that only the lens can see.
    second = lines[lines.length / 2].getBoundingClientRect().top - box.top - 4;
    const family = getComputedStyle(words[0]).fontFamily, em = clamp(W * 0.024, 19, 34);
    pen.font = `800 extra-condensed ${em}px ${family}`; pen.fillStyle = "#00f";
    const phrase = `${secret.toUpperCase()}   `, wide = pen.measureText(phrase).width;
    for (let y = em, row = 0; y < H + em; y += em * 1.22, row++) for (let x = -((row * 0.37) % 1) * wide; x < W; x += wide) pen.fillText(phrase, x, y);
    for (const el of [...words, ...lines]) {
      pen.fillStyle = words.includes(el) ? "#f00" : "#0f0";
      const word = el.textContent!.trim().toUpperCase(), css = getComputedStyle(el), r = el.getBoundingClientRect(), size = parseFloat(css.fontSize);
      pen.font = `${css.fontWeight} extra-condensed ${size}px ${css.fontFamily}`;
      const m = pen.measureText(word), up = m.fontBoundingBoxAscent, down = m.fontBoundingBoxDescent;
      pen.fillText(word, r.left - box.left, r.top - box.top + (r.height - up - down) / 2 + up);
    }
    if (text !== pixel) gl.deleteTexture(text);
    text = upload(gl, c);
  }

  // Which part of the film is on the screen, before the camera flies into the glasses.
  function window_(frame: number) {
    if (tall) {
      // On a phone the face is above the name first, then it takes the whole screen.
      const s = mix(W / 470, Math.max(W / 470, H / FILM.height), soft(ramp(frame, 4, 17)));
      return { s, x0: mix(640, 625, soft(ramp(frame, 5, 40))) - W / s / 2, y0: 0 };
    }
    const [left, width] = FILM.wideCrop, s = Math.max(W / width, H / FILM.height);
    return { s, x0: left + (width - W / s) / 2, y0: FILM.height - H / s };
  }

  /* ---------- The lens: pointer, finger, arrow keys, or by itself until somebody moves. ---------- */
  const L = { x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0, tx: 0, ty: 0, big: false, own: true, left: 0 };
  const size = () => clamp(Math.min(W * 0.27, H * 0.19), 74, 190);
  const aim = (e: PointerEvent) => {
    const b = canvas.getBoundingClientRect();
    if (e.clientY > b.bottom) return;
    L.tx = e.clientX - b.left; L.ty = e.clientY - b.top - (e.pointerType === "touch" ? size() * 0.5 : 0);
    L.own = false; L.left = 0; dirty = true;
  };
  const press = (e: PointerEvent) => { if ((e.target as Element).closest("a")) return; aim(e); L.big = true; };
  const release = () => { L.big = false; dirty = true; };
  const away = () => { release(); L.left = performance.now(); };
  const keys = (e: KeyboardEvent) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (step) {
      e.preventDefault();
      if (L.own) { L.tx = L.x; L.ty = L.y; }
      L.own = false; L.left = 0;
      L.tx = clamp(L.tx + step[0] * W * 0.05, 0, W); L.ty = clamp(L.ty + step[1] * H * 0.06, 0, H); dirty = true;
    } else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); L.big = !L.big; dirty = true; }
  };
  section.addEventListener("pointermove", aim); section.addEventListener("pointerdown", press);
  window.addEventListener("pointerup", release); section.addEventListener("pointercancel", away); section.addEventListener("pointerleave", away);
  handle.addEventListener("keydown", keys);

  function moveLens(now: number, dt: number) {
    if (!L.own && L.left && now - L.left > 4000) L.own = true;
    if (L.own) {
      const v = window_(0), t = still ? 0 : now / 1000;
      // Slowly over the face and past it, where the hidden words are.
      L.tx = tall ? W / 2 + Math.sin(t * 0.5) * W * 0.3 : (640 + Math.sin(t * 0.5) * 330 - v.x0) * v.s;
      L.ty = (330 + Math.sin(t * 0.83 + 0.6) * 55 - v.y0) * v.s;
    }
    const goal = size() * (L.big ? 1.75 : 1);
    if (still) { L.x = L.tx; L.y = L.ty; L.r = goal; return false; }
    const k = L.own ? 26 : 210, c = L.own ? 11 : 24;
    for (let left = dt; left > 0; left -= 0.008) {
      const h = Math.min(left, 0.008);
      L.vx += (k * (L.tx - L.x) - c * L.vx) * h; L.x += L.vx * h;
      L.vy += (k * (L.ty - L.y) - c * L.vy) * h; L.y += L.vy * h;
      L.vr += (170 * (goal - L.r) - 17 * L.vr) * h; L.r += L.vr * h;
    }
    return L.own || Math.hypot(L.tx - L.x, L.ty - L.y) > 0.1 || Math.abs(goal - L.r) > 0.1 || Math.hypot(L.vx, L.vy) > 1;
  }

  /* ---------- Drawing ---------- */
  let p = -1, aimed = 0, last = 0, begun = 0, opened = 0, seenOnScreen = true, slow = 0;
  const target = () => { const r = section.getBoundingClientRect(); return clamp(-r.top / Math.max(r.height - H, 1)); };

  function draw(now: number, opening: number) {
    const moment = FILM.last * ramp(p, FILM_FROM, FILM_TO);
    const f = frames!.at(moment, clamp(Math.abs(aimed - p) * 60, 0.02, 0.5));
    if (!f) return false;
    const shown = mix(f.na, f.nb, f.mix);
    const v = window_(shown);

    // The camera: hold on to the middle of the glass and pull it to the middle of the screen.
    const gx = key(FILM.glass, shown, 1), gy = key(FILM.glass, shown, 2), gr = key(FILM.glass, shown, 3);
    const whole = Math.log(Math.max(1, Math.hypot(W, H) / 2 / (gr * 0.86) / v.s));
    const near = clamp(Math.log(Math.max(1, (Math.min(W, H) * 0.44) / (gr * v.s))) / Math.max(whole, 0.001), 0, 0.8);
    const middle = soft(ramp(p, NEAR_FROM, NEAR_TO)), final = soft(ramp(p, ZOOM_FROM, ZOOM_TO));
    const zoom = mix(near * middle, 1, final), s = v.s * Math.exp(whole * zoom);
    const ax = mix((gx - v.x0) * v.s, W / 2, middle), ay = mix((gy - v.y0) * v.s, H / 2, middle);

    const dock = soft(ramp(p, DOCK_FROM, DOCK_TO));
    let x = mix(L.x, ax, dock), y = mix(L.y, ay, dock), r = mix(L.r, gr * s, dock);
    if (opening < 1) {
      // The first seconds: the lens opens over everything, then closes to its own size.
      const all = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) * 1.04;
      r = opening < 0.42 ? all * soft(opening / 0.42) : mix(all, r, 1 - Math.pow(1 - (opening - 0.42) / 0.58, 3));
    }
    const open = heatHere ? soft(ramp(p, OPEN_FROM, OPEN_TO)) : 0;

    bind(0, f.a); bind(1, f.b);
    const ma = mattes.get(f.na), mb = mattes.get(f.nb);
    bind(2, ma || pixel); bind(3, mb || ma || pixel); bind(4, text); bind(5, heat);
    gl.uniform1f(u("uMix"), f.mix);
    gl.uniform1f(u("uMatte"), ma ? 1 : 0); gl.uniform1f(u("uBehind"), tall ? 0 : 1);
    gl.uniform2f(u("uRes"), canvas.width, canvas.height);
    gl.uniform1f(u("uPx"), dpr); gl.uniform1f(u("uTime"), still ? 0 : now / 1000);
    gl.uniform3f(u("uCam"), gx, gy, s * dpr); gl.uniform2f(u("uAnchor"), ax * dpr, ay * dpr);
    const [left, width] = tall ? FILM.tallCrop : FILM.wideCrop;
    gl.uniform3f(u("uCrop"), left, width, FILM.height);
    // On a phone the picture runs out into the dark, for as long as it does not fill the screen.
    const fades = tall && H / v.s > FILM.height + 0.5;
    gl.uniform2f(u("uFade"), fades ? mix(490, FILM.height - 12, soft(ramp(shown, 4, 17))) : 9000, fades ? FILM.height - 4 : 9999);
    gl.uniform1f(u("uTextOn"), 1 - ramp(shown, 9, 13)); gl.uniform1f(u("uBand"), key(FILM.band, shown));
    const out = 1 - ramp(p, SAY_OUT[0], SAY_OUT[1]);
    gl.uniform3f(u("uSay"), Math.min(ramp(p, SAY[0], SAY[1]), out), Math.min(ramp(p, SAY[2], SAY[3]), out), second * dpr);
    gl.uniform1f(u("uSecret"), 1 - ramp(shown, 7, 12));
    gl.uniform4f(u("uLens"), x * dpr, y * dpr, Math.max(r, 0) * dpr, dock);
    gl.uniform1f(u("uGlow"), 1 - ramp(dock, 0.75, 1));
    gl.uniform3f(u("uIris"), (ax + (FILM.reflection[0] - gx) * s) * dpr, (ay + (FILM.reflection[1] - gy) * s) * dpr, open * gr * s * 2.7 * dpr);
    gl.uniform1f(u("uHeatSize"), mix(gr * s * 2.35, Math.max(W, H) * 1.03, final) * dpr);
    gl.uniform1f(u("uVeil"), Math.min(ramp(p, AIM_FROM - 0.03, AIM_FROM + 0.02), 1) * 0.8);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // What the page itself needs to know.
    const lx = clamp(x, 60, W - 60), ly = clamp(y + r + 10, 0, H - 34);
    label.style.transform = `translate(${lx}px, ${ly}px) translateX(-50%)`;
    handle.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`; handle.style.width = handle.style.height = `${Math.min(r * 2, W)}px`;
    section.dataset.part = opening < 1 ? "opening" : p < 0.045 ? "portrait" : open > 0.4 ? "inside" : p > AIM_TO ? "opens" : p > AIM_FROM ? "aim" : p < DOCK_FROM + 0.08 ? "turning" : "glasses";
    return true;
  }

  function tick(now: number) {
    if (ended) return;
    requestAnimationFrame(tick);
    if (!seenOnScreen || document.hidden) { last = now; return; }
    const gap = now - last, dt = clamp(gap / 1000, 0.001, 0.05); last = now;

    let goal = target();
    if (still) goal = goal < 0.2 ? 0 : goal < 0.45 ? STILL_WORDS : goal < 0.72 ? STILL_AIM : STILL_CLOSE;
    aimed = goal;
    const before = p;
    p = p < 0 || still ? goal : Math.abs(goal - p) < 0.0002 ? goal : mix(p, goal, 1 - Math.exp(-dt * 11));
    const moved = p !== before;
    const alive = moveLens(now, dt) && p < DOCK_TO;
    if (begun && p > 0.02) begun -= 50;   // somebody scrolls already: finish the opening quickly
    const opening = still || !begun ? (begun ? 1 : 0) : clamp((now - begun) / 2100);
    if (!moved && !alive && !dirty && opened >= 1) return;
    dirty = false;

    if (still && moved && before >= 0) canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250 });
    opened = opening;
    if (draw(now, opening) && !ready) {
      ready = true; begun = p > 0.02 ? now - 9999 : now; dirty = true; onReady();
      load(gl, "/heat/landsat-100m.webp").then((t) => { heat = t; heatHere = true; redraw(); }, () => {});
    }
    // A slow graphics card gets fewer pixels, not fewer pictures.
    if (ready && gap > 26 && gap < 200) slow++; else slow = Math.max(0, slow - 0.5);
    if (slow > 24 && dpr > 1) { slow = 0; dpr = Math.max(1, dpr * 0.75); canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); gl.viewport(0, 0, canvas.width, canvas.height); dirty = true; }
  }

  const watch = new IntersectionObserver((e) => { seenOnScreen = e[0].isIntersecting; dirty = true; });
  watch.observe(section);
  const sizes = new ResizeObserver(measure);
  const lost = (e: Event) => { e.preventDefault(); ended = true; onFail(); };
  canvas.addEventListener("webglcontextlost", lost);
  window.addEventListener("scroll", redraw, { passive: true });
  document.fonts.ready.then(() => {
    if (ended) return;
    measure();
    const v = window_(0); L.x = (640 - v.x0) * v.s; L.y = (300 - v.y0) * v.s; L.r = size();
    sizes.observe(canvas);
    requestAnimationFrame(tick);
  });

  return () => {
    ended = true; frames?.stop(); watch.disconnect(); sizes.disconnect();
    section.removeEventListener("pointermove", aim); section.removeEventListener("pointerdown", press);
    window.removeEventListener("pointerup", release); section.removeEventListener("pointercancel", away); section.removeEventListener("pointerleave", away);
    handle.removeEventListener("keydown", keys); window.removeEventListener("scroll", redraw);
    canvas.removeEventListener("webglcontextlost", lost);
  };
}
