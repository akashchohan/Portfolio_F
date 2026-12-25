// Turns the original film frames into small, fast pictures for the site.
//   npm run frames
// To use a new film: replace media/portrait/original, then update the numbers
// in media/portrait/portrait.json (where the glasses are in which frame).
import { readFile, readdir, mkdir, rm, writeFile, stat } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

const from = "media/portrait/original", to = "public/portrait";
const film = JSON.parse(await readFile("media/portrait/portrait.json", "utf8"));
const [W, H] = film.size;
const files = (await readdir(from)).filter((f) => /\.(png|jpe?g)$/i.test(f)).sort();
if (files.length <= film.last) throw new Error(`Need ${film.last + 1} frames, found ${files.length}`);
const name = (n) => String(n).padStart(3, "0");

await rm(to, { recursive: true, force: true });
for (const d of ["wide", "tall", "matte", "matte-tall"]) await mkdir(join(to, d), { recursive: true });

const total = { wide: 0, tall: 0, matte: 0, "matte-tall": 0 };
const save = async (img, kind, n, options) => {
  const file = join(to, kind, `${name(n)}.webp`);
  await writeFile(file, await img.webp(options).toBuffer());
  const { size } = await stat(file);
  total[kind] += size;
};

await Promise.all(files.slice(0, film.last + 1).map(async (f, n) => {
  // The first and the closest picture are looked at for longest, so they get more detail.
  const quality = n === 0 || n === film.last ? 86 : 74;
  const cut = ([left, width]) => sharp(join(from, f)).resize(W, H, { fit: "cover" }).extract({ left, top: 0, width, height: film.height });
  await save(cut(film.wideCrop), "wide", n, { quality, effort: 6 });
  if (n % film.tallStep === 0)
    await save(cut(film.tallCrop), "tall", n, { quality: quality - 4, effort: 6 });
}));

// Cut-outs of the person. Only on a Mac; without them the name stands in front.
if (process.platform === "darwin") {
  const tmp = join(tmpdir(), "portrait-matte");
  await rm(tmp, { recursive: true, force: true });
  await mkdir(tmp, { recursive: true });
  execFileSync("swiftc", ["-O", "scripts/matte.swift", "-o", join(tmp, "matte")]);
  const some = files.slice(0, film.matteUntil + 1);
  execFileSync(join(tmp, "matte"), [tmp, ...some.map((f) => join(from, f))]);
  const cut = (f, [left, width]) => sharp(join(tmp, f)).extract({ left: left / 2, top: 0, width: width / 2, height: film.height / 2 }).greyscale();
  await Promise.all(some.map(async (f, n) => {
    await save(cut(f, film.wideCrop), "matte", n, { quality: 60 });
    if (n % film.tallStep === 0) await save(cut(f, film.tallCrop), "matte-tall", n, { quality: 60 });
  }));
}
for (const [k, v] of Object.entries(total)) console.log(k.padEnd(11), Math.round(v / 1024), "KB");
