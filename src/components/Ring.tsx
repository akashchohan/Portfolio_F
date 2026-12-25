"use client";

import { useRef } from "react";
import { useSpot } from "./useSpot";

/** The lens becomes the green ring of CautaLabs. */
export default function Ring() {
  const section = useRef<HTMLElement>(null), ring = useRef<HTMLSpanElement>(null), none = useRef<HTMLElement>(null);
  useSpot(section, none, {
    home: [0.72, 0.4],
    move(x, y) { ring.current!.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`; },
  });
  return (
    <section ref={section} id="cautalabs" className="ring">
      <div className="ring-stage">
        <span ref={ring} className="ring-o" aria-hidden="true" />
        <div className="ring-words">
          <p>My independent research lab</p>
          <h2>Evolution is slow. We’re not waiting.</h2>
          <a href="https://cautalabs.com">Visit cautalabs.com</a>
        </div>
      </div>
    </section>
  );
}
