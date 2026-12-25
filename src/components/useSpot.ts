"use client";

import { RefObject, useEffect } from "react";
import { holdByTouch } from "@/lens/touch";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

type Spot = {
  /** Where the lens waits, as a share of width and height. */
  home: [number, number];
  /** Called for each picture: position in pixels, and how far the section is scrolled (0 to 1). */
  move: (x: number, y: number, scrolled: number) => void;
  /** Is this point on the lens? Then a thumb can hold it. */
  on?: (dx: number, dy: number) => boolean;
};

/**
 * One spring for every lens on the page. It follows the pointer, the finger or the arrow keys,
 * and drifts a little by itself until somebody moves it. It sleeps while off the screen.
 */
export function useSpot(section: RefObject<HTMLElement>, handle: RefObject<HTMLElement>, { home, move, on }: Spot) {
  useEffect(() => {
    const el = section.current!, stage = el.firstElementChild as HTMLElement, hand = handle.current;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let x = stage.clientWidth * home[0], y = stage.clientHeight * home[1], tx = x, ty = y, vx = 0, vy = 0, own = true, id = 0, last = 0;

    const aim = (e: PointerEvent) => { if (e.pointerType === "touch") return; const b = stage.getBoundingClientRect(); own = false; tx = e.clientX - b.left; ty = e.clientY - b.top; };
    // The thumb holds the lens where it took it, with no spring in between.
    let gx = 0, gy = 0, w = stage.clientWidth, h = stage.clientHeight;
    const place = (a: number, c: number) => { const b = stage.getBoundingClientRect(); return [a - b.left, c - b.top]; };
    const free = holdByTouch(el, {
      on: (a, c) => { const [px, py] = place(a, c); return on ? on(px - x, py - y) : false; },
      start: (a, c) => { const [px, py] = place(a, c); gx = x - px; gy = y - py; own = false; },
      move: (a, c) => { const [px, py] = place(a, c); tx = x = clamp(px + gx, 0, w); ty = y = clamp(py + gy, 0, h); vx = vy = 0; },
      end: () => {},
      tap: (a, c) => { [tx, ty] = place(a, c); own = false; },
    });
    const size = new ResizeObserver(() => { w = stage.clientWidth; h = stage.clientHeight; });
    size.observe(stage);
    const keys = (e: KeyboardEvent) => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!d) return;
      e.preventDefault(); own = false;
      tx = clamp(tx + d[0] * stage.clientWidth * 0.05, 0, stage.clientWidth); ty = clamp(ty + d[1] * stage.clientHeight * 0.06, 0, stage.clientHeight);
    };
    const tick = (now: number) => {
      id = requestAnimationFrame(tick);
      const dt = clamp((now - last) / 1000, 0.001, 0.04); last = now;
      if (own) { const t = still.matches ? 0 : now / 1000; tx = w * (home[0] + Math.sin(t * 0.6) * 0.09); ty = h * (home[1] + Math.sin(t * 0.9 + 1) * 0.05); }
      if (still.matches) { x = tx; y = ty; } else {
        const k = own ? 30 : 200, c = own ? 12 : 23;
        for (let left = dt; left > 0; left -= 0.008) { const s = Math.min(left, 0.008); vx += (k * (tx - x) - c * vx) * s; x += vx * s; vy += (k * (ty - y) - c * vy) * s; y += vy * s; }
      }
      const r = el.getBoundingClientRect();
      move(x, y, clamp(-r.top / Math.max(r.height - h, 1)));
    };
    const watch = new IntersectionObserver(([e]) => { cancelAnimationFrame(id); if (e.isIntersecting) { last = performance.now(); id = requestAnimationFrame(tick); } }, { rootMargin: "40% 0px" });
    watch.observe(el);
    el.addEventListener("pointermove", aim); el.addEventListener("pointerdown", aim); hand?.addEventListener("keydown", keys);
    return () => { cancelAnimationFrame(id); watch.disconnect(); size.disconnect(); free(); el.removeEventListener("pointermove", aim); el.removeEventListener("pointerdown", aim); hand?.removeEventListener("keydown", keys); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
