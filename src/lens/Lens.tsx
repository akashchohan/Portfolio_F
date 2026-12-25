"use client";

import { useEffect, useRef, useState } from "react";
import { frameFile } from "./film";
import { start } from "./engine";

const SECRET = "Sensing what humans can’t";

/** Screens 1 and 2: the portrait with the lens, and the way into the glasses. */
export default function Lens() {
  const section = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLSpanElement>(null), second = useRef<HTMLSpanElement>(null);
  const lines = useRef<HTMLParagraphElement>(null);
  const handle = useRef<HTMLButtonElement>(null), label = useRef<HTMLParagraphElement>(null);
  const [on, setOn] = useState(false), [plain, setPlain] = useState(false);
  const [still, setStill] = useState<boolean | null>(null);

  useEffect(() => {
    const q = matchMedia("(prefers-reduced-motion: reduce)"), set = () => setStill(q.matches);
    set(); q.addEventListener("change", set);
    return () => q.removeEventListener("change", set);
  }, []);

  useEffect(() => {
    if (still === null) return;
    // A fresh canvas each time: a canvas can only be given one graphics context.
    const c = document.createElement("canvas");
    c.className = "lens-canvas"; c.setAttribute("aria-hidden", "true");
    stage.current!.prepend(c);
    const stop = start({
      section: section.current!, canvas: c, words: [first.current!, second.current!],
      lines: Array.from(lines.current!.querySelectorAll("span")).filter((e) => e.offsetParent !== null), secret: SECRET,
      handle: handle.current!, label: label.current!, still,
      onReady: () => setOn(true), onFail: () => { setOn(false); setPlain(true); },
    });
    return () => { stop(); c.remove(); setOn(false); };
  }, [still]);

  return (
    <section ref={section} className="lens" data-on={on || undefined} data-plain={plain || undefined} data-part="portrait" aria-label="Portrait">
      <div ref={stage} className="lens-stage">
        <picture>
          <source media="(max-aspect-ratio: 1/1)" srcSet={frameFile("tall", 0)} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="lens-poster" src={frameFile("wide", 0)} alt="Portrait of Akash Chohan, wearing round glasses, in blue and orange light" fetchPriority="high" />
        </picture>
        <h1 className="lens-name"><span ref={first}>Akash</span> <span ref={second}>Chohan</span></h1>
        <p ref={lines} className="lens-say">
          <b><span>Evolution</span> <span>is slow.</span></b> <b><span>I’m not</span> <span>waiting.</span></b>
        </p>
        <p className="lens-aim"><b>New</b> <b>senses</b> <b>for humans.</b></p>
        <p className="only-read">Seen through the lens: {SECRET}.</p>
        <p className="lens-line">I build sensors and AI for things people can’t sense.</p>
        <p className="lens-line lens-place">Edge AI Researcher, Surrey AI Imaging<br />Harwell Campus, England</p>
        <span className="lens-more" aria-hidden="true" />
        <button ref={handle} type="button" className="lens-handle" aria-label="Lens. Move it with the arrow keys. Press Enter to make it larger." />
        <p ref={label} className="lens-label">Illustration</p>
        <p className="lens-data">Real Landsat heat data · USGS</p>
      </div>
    </section>
  );
}
