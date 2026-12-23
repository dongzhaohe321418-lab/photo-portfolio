// Reads content/photos.json, writes resized WebP files to public/p and the
// data the page needs (size, exposure, colour) to src/generated/photos.json.
// The originals in content/photos are never published.
import { mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import exifr from "exifr";

const SRC = "content/photos";
const OUT = "public/p";
const WIDTHS = [360, 720, 1080, 1600];

const CAMERAS = {
  "NIKON Z 7_2": "Nikon Z 7II",
  "NIKON Z f": "Nikon Z f",
};

const { rolls, photos } = JSON.parse(await readFile("content/photos.json", "utf8"));
await mkdir(OUT, { recursive: true });
await mkdir("src/generated", { recursive: true });

const fresh = async (out, src) => {
  try {
    return (await stat(out)).mtimeMs >= (await stat(src)).mtimeMs;
  } catch {
    return false;
  }
};

const shutter = (s) => (s >= 0.4 ? `${Math.round(s * 10) / 10}s` : `1/${Math.round(1 / s)}s`);

const keep = new Set();
const items = [];
const counts = {};

for (const p of photos) {
  if (!rolls.some((r) => r.id === p.roll)) throw new Error(`${p.file}: 没有叫 ${p.roll} 的分组`);
  const file = path.join(SRC, p.file);
  const id = path.parse(p.file).name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const meta = await sharp(file).metadata();
  const turned = (meta.orientation ?? 1) >= 5;
  const width = turned ? meta.height : meta.width;
  const height = turned ? meta.width : meta.height;

  const srcSet = [];
  for (const w of new Set(WIDTHS.map((w) => Math.min(w, width)))) {
    const name = `${id}-${w}.webp`;
    keep.add(name);
    const out = path.join(OUT, name);
    if (!(await fresh(out, file))) {
      await sharp(file).rotate().resize({ width: w }).webp({ quality: w >= 1600 ? 84 : 80 }).toFile(out);
    }
    srcSet.push({ src: `/p/${name}`, width: w, height: Math.round((height * w) / width) });
  }

  const [r, g, b] = await sharp(file).resize(1, 1, { fit: "fill" }).removeAlpha().raw().toBuffer();
  const x =
    (await exifr.parse(file, {
      pick: ["Model", "FocalLength", "FNumber", "ExposureTime", "ISO", "DateTimeOriginal"],
      reviveValues: false,
    })) ?? {};
  const phone = !x.Model || /iphone/i.test(x.Model);
  const [year, month] = String(x.DateTimeOriginal ?? "").split(":");

  if (p.cover) {
    await sharp(file).rotate().resize(1200, 630).jpeg({ quality: 82 }).toFile("public/og.jpg");
  }

  items.push({
    id,
    roll: p.roll,
    // Frames run in the order they are listed; numbers restart with every roll.
    frame: (counts[p.roll] = (counts[p.roll] ?? 0) + 1),
    title: p.title,
    place: p.place ?? null,
    cover: !!p.cover,
    print: !!p.print,
    width,
    height,
    srcSet,
    color: `rgb(${r} ${g} ${b})`,
    date: year && month ? { year: Number(year), month: Number(month) } : null,
    camera: x.Model ? (CAMERAS[x.Model] ?? x.Model) : null,
    exposure: [
      !phone && x.FocalLength ? `${Math.round(x.FocalLength)}mm` : null,
      x.FNumber ? `f/${Math.round(x.FNumber * 10) / 10}` : null,
      x.ExposureTime ? shutter(x.ExposureTime) : null,
      x.ISO ? `ISO ${x.ISO}` : null,
    ].filter(Boolean),
  });
}

for (const f of await readdir(OUT)) if (!keep.has(f)) await rm(path.join(OUT, f));

await writeFile("src/generated/photos.json", JSON.stringify({ rolls, photos: items }, null, 1));
console.log(`照片：${items.length} 张，${keep.size} 个 WebP`);
