"use client";

import { ReactNode, useRef } from "react";
import { useSpot } from "./useSpot";

type Picture = { src: string; small?: string; alt: string };

/** Two real pictures of the same thing. The lens shows the second one; scrolling opens it fully. */
export default function Look({ id, kind, outside, inside, tagOut, tagIn, home, children }: {
  id: string; kind: "heat" | "lab"; outside: Picture; inside: Picture; tagOut: string; tagIn: string; home: [number, number]; children: ReactNode;
}) {
  const section = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null), handle = useRef<HTMLButtonElement>(null);
  const glass = useRef<HTMLDivElement>(null), under = useRef<HTMLDivElement>(null), ring = useRef<HTMLSpanElement>(null), now = useRef(0), box = useRef({ w: 0, h: 0, own: 0 });
  useSpot(section, handle, {
    home,
    on: (dx, dy) => stage.current!.dataset.open !== "yes" && Math.hypot(dx, dy) < now.current * 1.15,
    // Only things are moved here that the graphics card can move by itself: nothing is painted again.
    move(x, y, scrolled) {
      const el = stage.current!, w = el.clientWidth, h = el.clientHeight, b = box.current;
      const open = Math.min(1, Math.max(0, (scrolled - 0.45) / 0.45)), ease = open * open * (3 - 2 * open);
      if (w !== b.w || h !== b.h) {
        const own = Math.round(Math.min(w * 0.3, h * 0.24, 230));
        box.current = { w, h, own };
        el.style.setProperty("--own", `${own}px`); el.style.setProperty("--w", `${w}px`); el.style.setProperty("--h", `${h}px`);
        el.dataset.live = "";
      }
      const own = box.current.own, all = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) + 4, r = own + (all - own) * ease, k = r / own;
      now.current = r;
      glass.current!.style.transform = `translate3d(${x - own}px, ${y - own}px, 0) scale(${k})`;
      under.current!.style.transform = `translate3d(${own - x / k}px, ${own - y / k}px, 0) scale(${1 / k})`;
      ring.current!.style.transform = `translate3d(${x - own}px, ${y - own}px, 0) scale(${k})`;
      handle.current!.style.transform = `translate3d(${x - 30}px, ${y - 30}px, 0)`;
      const state = open > 0.12 ? "yes" : "no";
      if (el.dataset.open !== state) el.dataset.open = state;
    },
  });
  const img = (p: Picture, className: string) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img className={className} src={p.src} srcSet={p.small && `${p.small} 900w, ${p.src} 1800w`} sizes="(max-aspect-ratio: 1/1) 180vh, 100vw" alt={p.alt} loading="lazy" decoding="async" draggable={false} />
  );
  return (
    <section ref={section} id={id} className={`look look-${kind}`}>
      <div ref={stage} className="look-stage">
        {img(outside, "look-out")}
        <div ref={glass} className="look-in"><div ref={under} className="look-under">{img(inside, "")}</div></div>
        <span ref={ring} className="look-ring" aria-hidden="true"><i>{tagIn}</i></span>
        <button ref={handle} type="button" className="look-handle" aria-label="Lens. Move it with the arrow keys." />
        <span className="look-tag" aria-hidden="true">{tagOut}</span>
        <div className="look-words">{children}</div>
      </div>
    </section>
  );
}
