import film from "../../media/portrait/portrait.json";

// Where things are in the film. All numbers come from media/portrait/portrait.json.
export const FILM = film;

/** Looks up a value between key frames, e.g. [[0, 190], [1, 228], ...]. */
export function key(rows: number[][], frame: number, column = 1): number {
  if (frame <= rows[0][0]) return rows[0][column];
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1], b = rows[i];
    if (frame <= b[0]) return a[column] + ((b[column] - a[column]) * (frame - a[0])) / (b[0] - a[0]);
  }
  return rows[rows.length - 1][column];
}

const pad = (n: number) => String(n).padStart(3, "0");
export const frameFile = (kind: "wide" | "tall" | "matte" | "matte-tall", n: number) => `/portrait/${kind}/${pad(n)}.webp`;
