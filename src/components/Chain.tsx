"use client";

import { useEffect, useRef, useState } from "react";

const steps = [
  { word: "Laser", text: "An 808 nm laser lights the crystal.", src: "laser", alt: "A tiny laser diode lying in the palm of a hand" },
  { word: "Radio", text: "Radio waves turn its spins.", src: "radio", alt: "A hand holding the home-made radio source, a black box labelled Quantum Lab DDS 1" },
  { word: "Light", text: "A photodiode reads the glow.", src: "sensor", alt: "A photodiode on a post, with a violet spot of light on it" },
  { word: "Signal", text: "Red Pitaya records it. Lock-in detection lifts it out of the noise.", src: "numbers", alt: "The red Red Pitaya board with four cables and a blue light" },
  { word: "Bench", text: "Every part can be swapped.", src: "bench", alt: "The whole setup on an optical table, with green, red and blue lights" },
];

/** The architecture of the quantum sensor: scrolling or choosing a part follows the signal. */
export default function Chain() {
  const section = useRef<HTMLElement>(null), [at, setAt] = useState(0), [on, setOn] = useState(false);
  useEffect(() => {
    setOn(true);
    const look = () => {
      const r = section.current!.getBoundingClientRect(), p = -r.top / Math.max(r.height - innerHeight, 1);
      setAt(Math.min(steps.length - 1, Math.max(0, Math.floor(p * steps.length))));
    };
    look(); addEventListener("scroll", look, { passive: true }); addEventListener("resize", look);
    return () => { removeEventListener("scroll", look); removeEventListener("resize", look); };
  }, []);
  const go = (i: number) => {
    const el = section.current!, room = el.offsetHeight - innerHeight;
    scrollTo({ top: el.getBoundingClientRect().top + scrollY + (room * (i + 0.5)) / steps.length, behavior: "instant" });
  };
  return (
    <section ref={section} id="architecture" className="chain" data-on={on || undefined} aria-label="How the quantum sensor works">
      <div className="chain-stage">
        <ol>
          {steps.map((s, i) => (
            <li key={s.src} data-shown={i <= at || undefined} aria-hidden={on && i !== at ? true : undefined}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/lab/${s.src}-1800.webp`} srcSet={`/lab/${s.src}-900.webp 900w, /lab/${s.src}-1800.webp 1800w`} sizes="100vw" alt={s.alt} loading="lazy" decoding="async" />
              <div className="chain-words"><h2>{s.word}</h2><p>{s.text}</p></div>
            </li>
          ))}
        </ol>
        {on && (
          <nav className="chain-line" aria-label="Parts of the sensor" style={{ "--at": at / (steps.length - 1) } as React.CSSProperties}>
            {steps.map((s, i) => <button key={s.src} type="button" aria-current={i === at ? "step" : undefined} onClick={() => go(i)}>{s.word}</button>)}
          </nav>
        )}
      </div>
    </section>
  );
}
