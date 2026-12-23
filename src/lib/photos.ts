import type { Photo } from "react-photo-album";
import data from "@/generated/photos.json";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export interface Picture extends Photo {
  key: string;
  roll: string;
  rollName: string;
  frame: number;
  title: string;
  alt: string;
  place: string | null;
  cover: boolean;
  print: boolean;
  color: string;
  date: { year: number; month: number } | null;
  camera: string | null;
  exposure: string[];
  /** Position in `pictures`, which is also the slide number in the viewer. */
  index: number;
  srcSet: { src: string; width: number; height: number }[];
}

export interface Roll {
  id: string;
  name: string;
  period: string;
  pictures: Picture[];
}

const names = new Map(data.rolls.map((r) => [r.id, r.name]));

export const pictures: Picture[] = data.rolls
  .flatMap((r) => data.photos.filter((p) => p.roll === r.id))
  .map(({ id, srcSet, ...p }, index) => {
    const files = srcSet.map((s) => ({ ...s, src: base + s.src }));
    const rollName = names.get(p.roll)!;
    return {
      ...p,
      key: id,
      index,
      rollName,
      alt: `${p.title}，${p.place ?? rollName}`,
      srcSet: files,
      src: files[files.length - 1].src,
    };
  });

export function period(list: Picture[]): string {
  const months = list.flatMap((p) => (p.date ? [p.date.year * 12 + p.date.month - 1] : []));
  if (!months.length) return "";
  const show = (m: number) => `${Math.floor(m / 12)} 年 ${(m % 12) + 1} 月`;
  const [from, to] = [Math.min(...months), Math.max(...months)];
  if (from === to) return show(from);
  if (Math.floor(from / 12) === Math.floor(to / 12)) return `${show(from)}至 ${(to % 12) + 1} 月`;
  return `${show(from)}至 ${show(to)}`;
}

export const rolls: Roll[] = data.rolls.map((r) => {
  const list = pictures.filter((p) => p.roll === r.id);
  return { ...r, pictures: list, period: period(list) };
});

export const cover = pictures.find((p) => p.cover) ?? pictures[0];

export const cameras = [...pictures.reduce((m, p) => {
  if (p.camera) m.set(p.camera, (m.get(p.camera) ?? 0) + 1);
  return m;
}, new Map<string, number>())].sort((a, b) => b[1] - a[1]);

export const srcSetOf = (p: Picture) => p.srcSet.map((s) => `${s.src} ${s.width}w`).join(", ");
