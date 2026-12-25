type Hold = {
  /** Is this point on the lens? Then the lens is held, and the page does not scroll. */
  on: (x: number, y: number) => boolean;
  start: (x: number, y: number) => void;
  move: (x: number, y: number) => void;
  end: () => void;
  /** A short touch somewhere else. */
  tap: (x: number, y: number) => void;
};

/**
 * Holding a lens with the thumb. A touch on the lens keeps it until the finger is lifted.
 * A touch anywhere else scrolls the page as usual, and so does a quick flick up or down on the lens.
 */
export function holdByTouch(el: HTMLElement, hold: Hold): () => void {
  let id = -1, x0 = 0, y0 = 0, since = 0, state: "none" | "maybe" | "held" | "page" = "none";
  const mine = (e: TouchEvent) => Array.from(e.changedTouches).find((t) => t.identifier === id);
  const down = (e: TouchEvent) => {
    if (e.touches.length > 1) { if (state === "held") hold.end(); state = "none"; return; }
    const t = e.changedTouches[0];
    if ((e.target as Element).closest("a")) return;
    id = t.identifier; x0 = t.clientX; y0 = t.clientY; since = e.timeStamp;
    state = hold.on(x0, y0) ? "maybe" : "page";
  };
  const move = (e: TouchEvent) => {
    const t = mine(e);
    if (!t) return;
    if (state === "maybe") {
      const dx = Math.abs(t.clientX - x0), dy = Math.abs(t.clientY - y0);
      if (e.timeStamp - since < 90 && dy > 12 && dy > dx * 2) { state = "page"; return; }
      state = "held"; hold.start(x0, y0);
    }
    if (state !== "held") return;
    if (e.cancelable) e.preventDefault();
    hold.move(t.clientX, t.clientY);
  };
  const up = (e: TouchEvent) => {
    const t = mine(e);
    if (!t) return;
    if (state === "held") hold.end();
    else if (e.type === "touchend" && e.timeStamp - since < 350 && Math.hypot(t.clientX - x0, t.clientY - y0) < 10) hold.tap(t.clientX, t.clientY);
    state = "none"; id = -1;
  };
  el.addEventListener("touchstart", down, { passive: true });
  el.addEventListener("touchmove", move, { passive: false });
  el.addEventListener("touchend", up); el.addEventListener("touchcancel", up);
  return () => { el.removeEventListener("touchstart", down); el.removeEventListener("touchmove", move); el.removeEventListener("touchend", up); el.removeEventListener("touchcancel", up); };
}
