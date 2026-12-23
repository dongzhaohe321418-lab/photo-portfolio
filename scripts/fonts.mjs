// Chinese fonts are several megabytes, so this fetches only the characters the
// site uses. It runs before every build; with no network it keeps the old files.
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";

const DIR = "src/fonts";
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";
const ascii = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join("");

const content = JSON.parse(await readFile("content/photos.json", "utf8"));
let text = await readFile("content/site.json", "utf8");
text += JSON.stringify(content);
for (const f of await readdir("src", { recursive: true })) {
  if (/\.tsx?$/.test(f)) text += await readFile(path.join("src", f), "utf8");
}
const uniq = (s) => [...new Set(s)].filter((c) => c >= " ").sort().join("");
const cjk = uniq(text.replace(/[\x00-\x7f]/g, "") + "，。、：（）年月张");

const FONTS = [
  { file: "serif.woff2", family: "Noto Serif SC:wght@400..700", chars: uniq(ascii + cjk) },
  { file: "pencil.woff2", family: "Zhi Mang Xing", chars: uniq(content.rolls.map((r) => r.name).join("")) },
  { file: "edge.woff2", family: "Barlow Semi Condensed:wght@600", chars: ascii },
];

await mkdir(DIR, { recursive: true });
const stampFile = path.join(DIR, "chars.json");
const stamp = existsSync(stampFile) ? JSON.parse(await readFile(stampFile, "utf8")) : {};

for (const { file, family, chars } of FONTS) {
  const out = path.join(DIR, file);
  if (stamp[file] === chars && existsSync(out)) continue;
  try {
    const q = new URLSearchParams({ family, text: chars, display: "swap" });
    const css = await fetch(`https://fonts.googleapis.com/css2?${q}`, { headers: { "User-Agent": UA } });
    const url = (await css.text()).match(/url\((https:[^)]+)\)/)?.[1];
    if (!css.ok || !url) throw new Error(`HTTP ${css.status}`);
    const buf = Buffer.from(await (await fetch(url)).arrayBuffer());
    if (buf.subarray(0, 4).toString() !== "wOF2") throw new Error("不是 woff2");
    await writeFile(out, buf);
    stamp[file] = chars;
    console.log(`字体：${file} ${Math.round(buf.length / 1024)} KB，${chars.length} 个字符`);
  } catch (e) {
    if (!existsSync(out)) throw new Error(`下载字体失败：${family}（${e.message}）`);
    console.warn(`字体：${file} 没能更新（${e.message}），沿用旧文件，新加的字会用系统字体显示`);
  }
}
await writeFile(stampFile, JSON.stringify(stamp, null, 1) + "\n");
