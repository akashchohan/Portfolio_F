"use client";

import { useEffect, useRef, useState } from "react";

const COUNT = 29, file = (n: number) => `/rig/${String(n).padStart(2, "0")}.webp`;

/** The real device, filmed on the desk. Pull it, or use the slider, to walk around it. */
export default function Rig() {
  const [n, setN] = useState(26), [ready, setReady] = useState(false), box = useRef<HTMLDivElement>(null), from = useRef<{ x: number; n: number } | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null), views = useRef<HTMLImageElement[]>([]);
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      watch.disconnect();
      Promise.all(Array.from({ length: COUNT }, (_, i) => { const p = new Image(); p.src = file(i); views.current[i] = p; return p.decode().catch(() => {}); })).then(() => setReady(true));
    }, { rootMargin: "60% 0px" });
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, []);
  // The views are painted, not loaded one after the other: so turning never flickers.
  useEffect(() => {
    const v = views.current[n];
    if (ready && v?.naturalWidth) canvas.current!.getContext("2d")!.drawImage(v, 0, 0, 470, 470);
  }, [n, ready]);
  const pull = (e: React.PointerEvent) => {
    if (!from.current || !ready) return;
    const step = box.current!.clientWidth / COUNT;
    setN(Math.min(COUNT - 1, Math.max(0, Math.round(from.current.n - (e.clientX - from.current.x) / step))));
  };
  return (
    <section id="food" className="rig">
      <div ref={box} className="rig-lens"
        onPointerDown={(e) => { from.current = { x: e.clientX, n }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={pull} onPointerUp={() => { from.current = null; }} onPointerCancel={() => { from.current = null; }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={file(26)} alt="The food sensing prototype: a green circuit board with a round dark filter in front of its cameras" width={470} height={470} loading="lazy" draggable={false} />
        <canvas ref={canvas} width={470} height={470} aria-hidden="true" data-view={n} />
      </div>
      <div className="rig-words">
        <h2>Food</h2>
        <p className="big">One device, five senses.</p>
        <ul>
          {[["Sight", "two cameras"], ["Colour", "AS7343"], ["Heat", "MLX90614"], ["Smell", "BME690"], ["Depth", "VL53L8CX"]].map(([a, b]) => <li key={a}><b>{a}</b> {b}</li>)}
        </ul>
        <label className="rig-turn">Turn it<input type="range" min={0} max={COUNT - 1} value={n} onChange={(e) => setN(+e.target.value)} /></label>
        <p className="quiet">Prototype. No trained model yet. <a href="https://github.com/akashchohan/cautalabs-food-model">GitHub</a></p>
      </div>
    </section>
  );
}
