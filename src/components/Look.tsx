"use client";

import { ReactNode, useRef } from "react";
import { useSpot } from "./useSpot";

type Picture = { src: string; small?: string; alt: string };

/** Two real pictures of the same thing. The lens shows the second one; scrolling opens it fully. */
export default function Look({ id, kind, outside, inside, tagOut, tagIn, home, children }: {
  id: string; kind: "heat" | "lab"; outside: Picture; inside: Picture; tagOut: string; tagIn: string; home: [number, number]; children: ReactNode;
}) {
  const section = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null), handle = useRef<HTMLButtonElement>(null);
  useSpot(section, handle, {
    home,
    move(x, y, scrolled) {
      const el = stage.current!, w = el.clientWidth, h = el.clientHeight;
      const open = Math.min(1, Math.max(0, (scrolled - 0.45) / 0.45)), ease = open * open * (3 - 2 * open);
      const own = Math.min(w * 0.3, h * 0.24, 230), all = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) + 4;
      el.style.setProperty("--x", `${x.toFixed(1)}px`); el.style.setProperty("--y", `${y.toFixed(1)}px`);
      el.style.setProperty("--r", `${(own + (all - own) * ease).toFixed(1)}px`);
      el.dataset.open = open > 0.12 ? "yes" : "no";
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
        <div className="look-in">{img(inside, "")}</div>
        <span className="look-ring" aria-hidden="true"><i>{tagIn}</i></span>
        <button ref={handle} type="button" className="look-handle" aria-label="Lens. Move it with the arrow keys." />
        <span className="look-tag" aria-hidden="true">{tagOut}</span>
        <div className="look-words">{children}</div>
      </div>
    </section>
  );
}
