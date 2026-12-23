const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const { S, local } = Store;
const seen = new Set(local.get("seen", []));
const calm = matchMedia("(prefers-reduced-motion: reduce)");

// ---------- photos ----------
let index = new Map(); // photo id -> { p, set }
const ratio = (p) => (p.w > 0 && p.h > 0 ? p.w / p.h : 1.5);
const small = (p) => (p.s ? `/_blob/${encodeURIComponent(p.s)}` : `p/${encodeURIComponent(p.id)}-360.webp`);
const large = (p) => (p.a ? `/_blob/${encodeURIComponent(p.a)}` : `p/${encodeURIComponent(p.id)}-${Number(p.big)}.webp`);
const color = (p) => (/^rgb\([\d ]+\)$/.test(p.color ?? "") ? p.color : "#222");
const name = (id) => Store.person(id).name || "没有署名";
const day = (d) => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(d ?? ""); return m ? `${+m[1]} 年 ${+m[2]} 月 ${+m[3]} 日` : ""; };
const stock = (set) => (set.medium === "film" ? set.film || "胶片" : "");
const edgeText = (p, set) => stock(set) || p.cam || "";
const has = (ids) => ids.filter((id) => index.has(id));

// A strip of film. `at` marks the frame being shown.
function film(ids, { act, attr = "", at = -1 } = {}) {
  return ids.map((id, i) => {
    const { p, set } = index.get(id);
    return `<button type="button" class="fr${S.circled.has(id) ? " circled" : ""}" data-act="${act}" ${attr} data-i="${i}" ${i === at ? 'aria-current="true"' : ""} aria-label="第 ${i + 1} 张${p.t ? "，" + esc(p.t) : ""}">
      <b>${ratio(p) >= 1 ? esc(edgeText(p, set)) : ""}</b><span class="gate" style="aspect-ratio:${ratio(p)}"><img src="${small(p)}" alt="" loading="lazy" decoding="async"></span><b>${i + 1}</b></button>`;
  }).join("");
}
const flow = (ids, act) => ids.map((id, i) => {
  const { p } = index.get(id);
  return `<button type="button" data-act="${act}" data-i="${i}" data-id="${esc(id)}" style="--r:${ratio(p)}" aria-label="${esc(p.t || "照片")}"><img src="${small(p)}" alt="" loading="lazy"></button>`;
}).join("");

// ---------- pages ----------
const lists = {}; // what each page last drew, for the viewer to walk through
let medium = "all", gearBy = local.get("gearBy", "cam");

const asList = (set) => ({ key: `${set.by}/${set.id}`, title: set.title, by: set.by, sub: day(set.date), ids: set.photos.map((p) => p.id) });

function drawDaily() {
  const all = Store.sets().filter((s) => !s.hidden);
  const shown = all.filter((s) => medium === "all" || s.medium === medium);
  lists.daily = shown.map(asList);
  const tab = (v, t) => `<button type="button" data-act="medium" data-v="${v}" aria-pressed="${medium === v}">${t}</button>`;
  $("daily").innerHTML = `<div class="filter">${tab("all", "全部")}${tab("film", "胶片")}${tab("digital", "数码")}${tab("phone", "手机")}</div>` +
    (shown.length ? `<div class="list">${shown.map((s, n) => {
      const c = s.photos[0], key = `${s.by}/${s.id}`;
      return `<article class="set"><button type="button" class="set-cover" data-act="daily" data-n="${n}" data-i="0" aria-label="全屏看：${esc(s.title)}，${s.photos.length} 张">
        <img src="${large(c)}" width="${c.w}" height="${c.h}" alt="${esc(c.t || s.title)}" ${n > 1 ? 'loading="lazy"' : ""} style="background:${color(c)}"></button>
        <div class="set-head"><div><h2 class="${seen.has(key) ? "" : "unseen"}">${esc(s.title)}</h2><p>${esc(name(s.by))}${s.place ? "，" + esc(s.place) : ""}${stock(s) ? "，" + esc(stock(s)) : ""}</p></div><p class="date">${day(s.date)}</p></div>
        ${s.photos.length > 1 ? `<div class="film">${film(s.photos.map((p) => p.id), { act: "daily", attr: `data-n="${n}"` })}</div>` : ""}</article>`;
    }).join("")}</div>` : `<div class="empty"><p>${medium === "film" ? "还没有人发胶片。" : "这里还没有照片。"}</p><button type="button" class="main" data-act="post">发第一组</button></div>`);
}

// Pictures hang at equal area, so a panorama does not shout over an upright.
function hangSize(p, W, H) {
  const r = ratio(p), area = Math.min((W * 0.84) ** 2 / 1.5, (H * 0.62) ** 2 * 0.667);
  const w = Math.min(Math.sqrt(area * r), W * 0.88);
  return { w: Math.round(w), h: Math.round(w / r) };
}

function drawShows() {
  const all = Store.shows().map((s) => ({ ...s, ids: has(s.ids ?? []) })).filter((s) => s.ids.length);
  lists.shows = all;
  $("shows").innerHTML = `<div class="intro"><button type="button" class="main" data-act="curate">布一个新展</button></div><div class="cards">${all.map((s) => `
    <article class="card"><button type="button" class="wall" data-wall="${esc(s.wall)}" data-act="enter" data-id="${esc(s.id)}" aria-label="走进展厅：${esc(s.name)}">${s.ids.slice(0, 7).map((id) => {
      const { p } = index.get(id), z = hangSize(p, 250, 250);
      return `<img class="hung" src="${small(p)}" width="${z.w}" height="${z.h}" alt="" loading="lazy">`;
    }).join("")}</button>
    <div class="meta"><div><h3>${esc(s.name)}</h3><p class="quiet">${esc(name(s.by))}，${s.ids.length} 件</p></div>${Store.editable(s) ? `<button type="button" data-act="curate" data-id="${esc(s.id)}">改布置</button>` : ""}</div></article>`).join("")}</div>`;
}

const GEAR = { film: "胶卷", cam: "相机", lens: "镜头", place: "地点" };
function drawGear() {
  const groups = new Map();
  for (const set of Store.sets()) if (!set.hidden || Store.mine(set)) for (const p of set.photos) {
    const k = gearBy === "film" ? stock(set) : gearBy === "place" ? set.place : p[gearBy];
    if (k) groups.set(k, [...(groups.get(k) ?? []), p.id]);
  }
  const all = [...groups].sort((a, b) => b[1].length - a[1].length);
  lists.gear = all.map(([title, ids]) => ({ key: "", title, sub: `${ids.length} 张`, ids }));
  $("gear").innerHTML = `<div class="filter">${Object.entries(GEAR).map(([k, t]) => `<button type="button" data-act="gearBy" data-v="${k}" aria-pressed="${gearBy === k}">${t}</button>`).join("")}</div>` +
    (all.length ? all.map(([t, ids], n) => `<section class="group"><h3>${esc(t)}<span class="quiet">${ids.length} 张</span></h3><div class="film">${film(ids, { act: "gear", attr: `data-n="${n}"` })}</div></section>`).join("")
      : `<div class="empty"><p>发胶片时写上胶卷型号，同一种胶卷的照片会在这里排成一条，方便比较。</p><button type="button" class="main" data-act="post" data-film="1">发一卷胶片</button></div>`);
}

function drawMine() {
  const sets = Store.sets().filter(Store.mine), open = sets.filter((s) => !s.hidden), kept = sets.filter((s) => s.hidden);
  const shows = Store.shows().filter(Store.mine), circled = has([...S.circled]).reverse();
  const me = S.people.get(S.me) ?? (S.owner ? SEED.person : null);
  const ids = (x) => x.flatMap((s) => s.photos.map((p) => p.id));
  lists.open = [{ title: "我的照片", ids: ids(open) }];
  lists.kept = [{ title: "私藏", ids: ids(kept) }];
  lists.circled = [{ title: "圈选", ids: circled }];
  const part = (title, note, body) => `<section class="part"><h3>${title} <span class="quiet">${note}</span></h3>${body}</section>`;
  $("mine").innerHTML = `<div class="intro"><div><h2 class="big">${esc(me?.name || "还没有署名")}</h2><p class="quiet">${esc(me?.bio || "")}</p></div>${Store.canHang() ? `<button type="button" class="plain" data-act="me">改名片</button>` : `<p class="quiet">${S.status === "loading" ? "正在连接……" : "现在只能看。登录并获得编辑权限后，就能发布和布展。"}</p>`}</div>` +
    part("圈选", `${circled.length} 张，只有你看得到`, circled.length ? `<div class="flow">${flow(circled, "circled")}</div>` : `<p class="quiet">看照片时点“圈”，它就会收在这里。</p>`) +
    part("展览", `${shows.length} 个`, shows.map((s) => `<div class="mini"><button type="button" data-act="enter" data-id="${esc(s.id)}">${esc(s.name)}</button>${Store.editable(s) ? `<button type="button" class="act" data-act="curate" data-id="${esc(s.id)}">改布置</button>` : ""}</div>`).join("") || `<p class="quiet">挑几张照片，就能布一个展。</p>`) +
    part("照片", `${ids(open).length} 张`, ids(open).length ? `<div class="flow">${flow(ids(open), "open")}</div>` : `<p class="quiet">还没有发过照片。</p>`) +
    (kept.length ? part("私藏", `${ids(kept).length} 张，没有公开`, `<div class="flow">${flow(ids(kept), "kept")}</div>`) : "");
}

const PAGES = { daily: drawDaily, shows: drawShows, gear: drawGear, mine: drawMine };
let tab = "daily";
function draw() {
  index = new Map(Store.sets().flatMap((set) => (set.photos ?? []).map((p) => [p.id, { p, set }])));
  PAGES[tab]();
}
function go(t) {
  tab = PAGES[t] ? t : "daily";
  for (const k in PAGES) $(k).hidden = k !== tab;
  for (const b of document.querySelectorAll("[data-tab]")) b.dataset.tab === tab ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current");
  draw();
  scrollTo(0, 0);
}

// ---------- overlays ----------
const back = [];
function cover(el) { back.push(document.activeElement); $("app").inert = true; el.hidden = false; el.focus({ preventScroll: true }); document.body.style.overflow = "hidden"; }
function uncover(el) {
  el.hidden = true;
  const other = !$("room").hidden || !$("viewer").hidden;
  $("app").inert = other; $("room").inert = false;
  if (!other) document.body.style.overflow = "";
  back.pop()?.focus?.({ preventScroll: true });
}

// ---------- viewer ----------
const V = { lists: [], n: 0, i: 0, auto: local.get("auto", true) };
const v = $("viewer"), vImg = v.querySelector("figure img"), fig = v.querySelector("figure");
const cur = () => index.get(V.lists[V.n].ids[V.i]);

function look(all, n, i) {
  V.lists = all.map((l) => ({ ...l, ids: has(l.ids) })); V.n = n; V.i = i;
  if (!V.lists[n]?.ids.length) return;
  if ($("room").hidden === false) $("room").inert = true;
  cover(v); strip(); show();
  if (!local.get("hinted", false)) { $("v-hint").hidden = false; local.set("hinted", true); setTimeout(() => { $("v-hint").hidden = true; }, 4200); }
}
function strip() {
  const l = V.lists[V.n];
  $("v-film").innerHTML = film(l.ids, { act: "jump" });
  if (l.key && !seen.has(l.key)) { seen.add(l.key); local.set("seen", [...seen]); }
}
function show() {
  const l = V.lists[V.n], { p, set } = cur(), id = l.ids[V.i];
  sheet(false);
  v.classList.toggle("auto", V.auto && !calm.matches);
  v.classList.add("loading");
  fig.style.setProperty("--r", ratio(p)); fig.style.setProperty("--c", color(p));
  vImg.onload = vImg.onerror = () => v.classList.remove("loading");
  vImg.src = large(p); vImg.alt = p.t || set.title;
  if (vImg.complete) v.classList.remove("loading");
  $("v-title").textContent = l.title;
  $("v-by").textContent = [l.by ? name(l.by) : name(set.by), l.sub || day(set.date)].filter(Boolean).join("，");
  $("v-info").firstElementChild.textContent = p.t || set.title;
  $("v-info").lastElementChild.textContent = [stock(set) || p.cam, p.exp].filter(Boolean).join("　") || "看拍摄信息";
  const autoOn = V.auto && !calm.matches;
  $("v-auto").innerHTML = autoOn ? '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12-7.5z"/></svg>';
  $("v-auto").setAttribute("aria-label", autoOn ? "停止自动翻页" : "自动翻页");
  $("v-auto").hidden = calm.matches;
  drawCircle(id, false);
  const strip = $("v-film");
  [...strip.children].forEach((b, k) => (k === V.i ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));
  const b = strip.children[V.i];
  strip.scrollTo({ left: b.offsetLeft - (strip.clientWidth - b.offsetWidth) / 2, behavior: calm.matches ? "auto" : "smooth" });
  const nextId = l.ids[V.i + 1] ?? V.lists[V.n + 1]?.ids[0];
  if (nextId) new Image().src = large(index.get(nextId).p);
}
function step(d) {
  let i = V.i + d, n = V.n;
  if (i < 0 || i >= V.lists[n].ids.length) {
    n += d;
    while (V.lists[n] && !V.lists[n].ids.length) n += d;
    if (!V.lists[n]) { if (d > 0) closeViewer(); return; }
    i = d > 0 ? 0 : V.lists[n].ids.length - 1;
  }
  const moved = n !== V.n;
  V.n = n; V.i = i;
  if (moved) strip();
  show();
}
function closeViewer() { sheet(false); v.classList.remove("held", "paused"); uncover(v); draw(); }

// The red pencil loop is drawn to the photo's own size, so its line stays even.
function drawCircle(id, fresh) {
  const on = S.circled.has(id), box = fig.querySelector(".mark");
  $("v-circle").setAttribute("aria-pressed", on);
  $("v-circle").lastElementChild.textContent = on ? "圈了" : "圈";
  $("v-film").children[V.i]?.classList.toggle("circled", on);
  if (!on) { box.innerHTML = ""; return; }
  const { width: w, height: h } = fig.getBoundingClientRect(), m = Math.min(w, h) * 0.055;
  const k = (x, y) => `${(m + x * (w - 2 * m)).toFixed(1)} ${(m + y * (h - 2 * m)).toFixed(1)}`;
  box.innerHTML = `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><path pathLength="1" ${fresh ? "" : 'style="animation:none"'} d="M${k(0.16, 0.035)}C${k(0.5, -0.02)} ${k(0.86, 0)} ${k(0.985, 0.06)}C${k(1.03, 0.4)} ${k(1, 0.8)} ${k(0.96, 0.97)}C${k(0.6, 1.02)} ${k(0.2, 1.01)} ${k(0.02, 0.96)}C${k(-0.03, 0.6)} ${k(-0.01, 0.22)} ${k(0.05, 0.02)}C${k(0.12, -0.02)} ${k(0.24, -0.01)} ${k(0.34, 0.03)}"/></svg>`;
}

function sheet(open) {
  const el = $("v-sheet");
  el.hidden = !open; v.classList.toggle("paused", open); $("v-info").setAttribute("aria-expanded", open);
  if (!open) return;
  const { p, set } = cur();
  const rows = [["作者", name(set.by)], ["日期", day(set.date)], ["地点", set.place], ["胶卷", stock(set)], ["画幅", set.format], ["迫冲", set.push], ["冲扫", set.lab], ["相机", p.cam], ["镜头", p.lens], ["曝光", p.exp]];
  el.innerHTML = `<h2>${esc(p.t || set.title)}</h2><dl>${rows.filter((r) => r[1]).map(([k, t]) => `<dt>${k}</dt><dd>${esc(t)}</dd>`).join("")}</dl>
    <div class="row">${p.cam ? `<button type="button" class="plain" data-act="same" data-v="cam">同一台相机</button>` : ""}${set.film ? `<button type="button" class="plain" data-act="same" data-v="film">同一种胶卷</button>` : ""}
    ${Store.editable(set) ? `<button type="button" class="plain" data-act="edit-set">修改</button><button type="button" class="plain" data-act="drop-set">删掉这组</button>` : ""}<button type="button" class="main" data-act="sheet-close">收起</button></div>`;
}

// Tap left or right to turn, hold to pause and clear the screen, swipe to turn or leave.
{
  const stage = v.querySelector(".stage");
  let from = null, hold;
  stage.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    if (!$("v-sheet").hidden) { sheet(false); return; }
    from = { x: e.clientX, y: e.clientY };
    stage.setPointerCapture(e.pointerId);
    hold = setTimeout(() => { if (from) { from.held = true; v.classList.add("held"); } }, 260);
  });
  stage.addEventListener("pointerup", (e) => {
    clearTimeout(hold);
    if (!from) return;
    const dx = e.clientX - from.x, dy = e.clientY - from.y, { held } = from;
    from = null; v.classList.remove("held");
    if (Math.abs(dy) > 70 && Math.abs(dy) > Math.abs(dx)) return dy > 0 ? closeViewer() : sheet(true);
    if (Math.abs(dx) > 45) return step(dx < 0 ? 1 : -1);
    if (!held) step(e.clientX < innerWidth * 0.33 ? -1 : 1);
  });
  stage.addEventListener("pointercancel", () => { clearTimeout(hold); from = null; v.classList.remove("held"); });
  stage.addEventListener("contextmenu", (e) => e.preventDefault());
}
$("v-film").addEventListener("animationend", (e) => { if (e.animationName === "run") step(1); });
$("v-prev").onclick = () => step(-1);
$("v-next").onclick = () => step(1);
$("v-close").onclick = closeViewer;
$("v-auto").onclick = () => { V.auto = !V.auto; local.set("auto", V.auto); show(); };
$("v-info").onclick = () => sheet($("v-sheet").hidden);
$("v-circle").onclick = () => { const id = V.lists[V.n].ids[V.i]; drawCircle(id, Store.circle(id)); };

// ---------- exhibition room ----------
const room = $("room"), walk = room.querySelector(".walk");
let inRoom = null;
function enter(id) {
  const s = Store.shows().find((x) => x.id === id);
  if (!s) return false;
  inRoom = { ...s, ids: has(s.ids ?? []) };
  hang(); cover(room); walk.scrollLeft = 0;
  history.replaceState(null, "", `#show-${id}`);
  return true;
}
function hang() {
  const s = inRoom, by = Store.person(s.by);
  walk.className = "walk wall"; walk.dataset.wall = s.wall;
  walk.innerHTML = `<div class="sign"><h2>${esc(s.name)}</h2><p>${esc(by.name || "没有署名")}<br>${s.ids.length} 件作品，往右走</p></div>` + s.ids.map((id, i) => {
    const { p, set } = index.get(id), z = hangSize(p, innerWidth, innerHeight);
    return `<div class="piece"><button type="button" class="hung" data-act="piece" data-i="${i}" aria-label="细看：${esc(p.t || set.title)}"><img src="${large(p)}" width="${z.w}" height="${z.h}" alt="${esc(p.t || set.title)}" style="--c:${color(p)}" ${i > 2 ? 'loading="lazy"' : ""}></button>
      <p><strong>${esc(p.t || set.title)}</strong>${esc([set.place, (set.date ?? "").slice(0, 4)].filter(Boolean).join("，"))}<br>${esc(stock(set) || p.cam || "")}</p></div>`;
  }).join("") + `<div class="end"><button type="button" data-act="leave">离开展厅</button></div>`;
}
function leave() { inRoom = null; uncover(room); history.replaceState(null, "", `#${tab}`); }
$("r-close").onclick = leave;
walk.addEventListener("wheel", (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { walk.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
let resized;
addEventListener("resize", () => { clearTimeout(resized); resized = setTimeout(() => { if (inRoom) hang(); if (!v.hidden) drawCircle(V.lists[V.n].ids[V.i], false); }, 150); });

// ---------- sheets ----------
const toast = (t) => { const el = $("toast"); el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { el.hidden = true; }, 3600); };
const readOnly = () => toast(S.status === "loading" ? "还在连接，稍等一下再试" : "现在只能看。登录并获得编辑权限后才能发布");
const why = (e) => (e?.code === "quota_exceeded" ? "空间满了，删掉一些照片再试。" : e?.code === "invalid_argument" || e?.code === "forbidden" ? "没有权限保存。请让作者把你设为可以编辑。" : `没有成功：${e?.message || "网络中断"}。再试一次。`);
for (const d of document.querySelectorAll("dialog")) d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-close]")) d.close(); });

const FILMS = ["Kodak Gold 200", "Kodak ColorPlus 200", "Kodak UltraMax 400", "Kodak Portra 160", "Kodak Portra 400", "Kodak Portra 800", "Kodak Ektar 100", "Kodak Ektachrome E100", "Kodak Tri-X 400", "Kodak T-Max 400", "Fujifilm 200", "Fujifilm 400", "Fujifilm Velvia 50", "Fujifilm Provia 100F", "Ilford HP5 Plus 400", "Ilford FP4 Plus 125", "Ilford Delta 3200", "CineStill 400D", "CineStill 800T", "乐凯 SHD 100"];
$("films").innerHTML = FILMS.map((f) => `<option value="${f}">`).join("");
const FIELDS = { title: "p-title", place: "p-place", date: "p-date", film: "p-film", format: "p-format", push: "p-push", lab: "p-lab" };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
let picked = [], editing = null, busy = false;
const mediumOf = () => document.querySelector('[name="medium"]:checked').value;
const setMedium = (m) => { document.querySelector(`[name="medium"][value="${m}"]`).checked = true; $("film-only").hidden = m !== "film"; };

function openPost({ set = null, film: isFilm = false } = {}) {
  if (!Store.canPost()) return readOnly();
  editing = set; picked = [];
  const draft = set ?? { date: today(), ...local.get("draft", {}) };
  for (const k in FIELDS) $(FIELDS[k]).value = draft[k] ?? (k === "format" ? "135" : "");
  $("p-cam").value = set?.photos[0]?.cam ?? draft.cam ?? ""; $("p-lens").value = set?.photos[0]?.lens ?? draft.lens ?? "";
  setMedium(isFilm ? "film" : draft.medium ?? "digital");
  $("p-private").checked = !!set?.hidden;
  $("post-h").textContent = set ? "修改这一组" : "发一组照片";
  $("p-send").textContent = set ? "保存" : "发布";
  document.querySelector(".pick").style.display = set ? "none" : "";
  $("p-files").value = ""; $("p-previews").innerHTML = ""; $("p-msg").textContent = "";
  $("name-only").hidden = !!S.people.get(S.me)?.name; $("p-name").value = "";
  $("post").showModal();
}
$("post").addEventListener("input", () => {
  $("film-only").hidden = mediumOf() !== "film";
  if (!editing) local.set("draft", { ...Object.fromEntries(Object.entries(FIELDS).filter(([k]) => k !== "date").map(([k, id]) => [k, $(id).value])), medium: mediumOf() });
});

const script = (src) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
async function readExif(file) {
  try {
    if (!window.exifr) await script("https://cdn.jsdelivr.net/npm/exifr@7.1.3/dist/lite.umd.js");
    const x = (await window.exifr.parse(file, { pick: ["Model", "LensModel", "FocalLength", "FNumber", "ExposureTime", "ISO", "DateTimeOriginal"], reviveValues: false })) ?? {};
    const t = x.ExposureTime, d = /^(\d{4}):(\d\d):(\d\d)/.exec(x.DateTimeOriginal ?? "");
    return {
      cam: x.Model?.trim(), lens: x.LensModel?.trim(), date: d ? `${d[1]}-${d[2]}-${d[3]}` : null,
      exp: [x.FocalLength && `${Math.round(x.FocalLength)}mm`, x.FNumber && `f/${Math.round(x.FNumber * 10) / 10}`, t && (t >= 0.4 ? `${Math.round(t * 10) / 10}s` : `1/${Math.round(1 / t)}s`), x.ISO && `ISO ${x.ISO}`].filter(Boolean).join(" "),
    };
  } catch { return {}; }
}
$("p-files").addEventListener("change", async (e) => {
  const files = [...e.target.files].slice(0, 36);
  if (!files.length) return;
  $("p-msg").textContent = "正在读取照片……";
  picked = await Promise.all(files.map(async (file) => ({ file, url: URL.createObjectURL(file), ...(await readExif(file)) })));
  $("p-previews").replaceChildren(...picked.map((p) => Object.assign(new Image(), { src: p.url, alt: "" })));
  const first = picked.find((p) => p.cam);
  if (first) { $("p-cam").value = first.cam; $("p-lens").value = first.lens ?? ""; if (/iphone|pixel|galaxy|SM-/i.test(first.cam) && mediumOf() !== "film") setMedium("phone"); }
  const date = picked.find((p) => p.date)?.date;
  if (date) $("p-date").value = date;
  $("p-msg").textContent = `选了 ${picked.length} 张${e.target.files.length > 36 ? "，一组最多 36 张" : ""}${first ? "，相机信息已经填好" : ""}`;
});

// Redrawing on a canvas drops EXIF, GPS included.
async function shrink(bmp, max, q) {
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height)), c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise((ok) => c.toBlob(ok, "image/jpeg", q));
  return { blob, w: c.width, h: c.height, c };
}
$("post").querySelector("form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (busy) return;
  const msg = $("p-msg"), title = $("p-title").value.trim();
  if (!editing && !picked.length) { msg.textContent = "先选几张照片。"; return $("p-files").focus(); }
  if (!title) { msg.textContent = "给这一组起个标题。"; return $("p-title").focus(); }
  busy = true; $("p-send").disabled = true;
  try {
    if (!S.people.get(S.me)?.name) await Store.saveMe({ name: $("p-name").value.trim() || "没有署名", bio: "" });
    const m = mediumOf(), id = editing?.id ?? Store.newId(), cam = $("p-cam").value.trim(), lens = $("p-lens").value.trim();
    let photos = editing?.photos.map((p) => ({ ...p })) ?? [];
    for (const [n, f] of picked.entries()) {
      msg.textContent = `正在上传第 ${n + 1} 张，共 ${picked.length} 张……`;
      const img = Object.assign(new Image(), { src: f.url }); await img.decode();
      const bmp = { width: img.naturalWidth, height: img.naturalHeight };
      const draw = async (max, q) => { const c = await createImageBitmap(img); const out = await shrink(c, max, q); c.close?.(); return out; };
      const big = await draw(2000, 0.86), thumb = await draw(520, 0.8);
      const px = document.createElement("canvas"); px.width = px.height = 1;
      const g = px.getContext("2d"); g.drawImage(thumb.c, 0, 0, 1, 1);
      photos.push({ id: `${S.me}.${id}.${n + 1}`, a: await Store.upload(big.blob), s: await Store.upload(thumb.blob), w: bmp.width, h: bmp.height, color: `rgb(${[...g.getImageData(0, 0, 1, 1).data].slice(0, 3).join(" ")})`, cam: f.cam, lens: f.lens, exp: m === "film" ? "" : f.exp });
    }
    // The form's camera wins where the file had none, or where the person changed it.
    const was = editing?.photos[0] ?? picked.find((p) => p.cam) ?? {};
    for (const p of photos) {
      if (m === "film" || !p.cam || cam !== (was.cam ?? "")) p.cam = cam;
      if (m === "film" || !p.lens || lens !== (was.lens ?? "")) p.lens = lens;
    }
    const filmFields = m === "film" ? { film: $("p-film").value.trim(), format: $("p-format").value, push: $("p-push").value.trim(), lab: $("p-lab").value.trim() } : {};
    await Store.saveSet({ id, title, date: $("p-date").value || today(), place: $("p-place").value.trim(), medium: m, ...filmFields, photos, hidden: $("p-private").checked }, editing);
    local.set("draft", { cam: m === "film" ? cam : "", lens: m === "film" ? lens : "", film: filmFields.film, format: filmFields.format, medium: m });
    for (const p of picked) URL.revokeObjectURL(p.url);
    $("post").close();
    toast(editing ? "改好了" : $("p-private").checked ? "放进私藏了" : "发出去了");
    go($("p-private").checked ? "mine" : "daily");
  } catch (err) { msg.textContent = why(err); }
  busy = false; $("p-send").disabled = false;
});

let hanging = null;
function openCurate(id) {
  if (!Store.canHang()) return readOnly();
  const s = Store.shows().find((x) => x.id === id && Store.editable(x));
  const own = Store.sets().filter((x) => Store.mine(x) && !x.hidden).flatMap((x) => x.photos.map((p) => p.id));
  hanging = { id: s?.id ?? Store.newId(), old: s, ids: s ? has(s.ids) : own.filter((x) => S.circled.has(x)), all: [...own].sort((a, b) => S.circled.has(b) - S.circled.has(a)) };
  $("c-h").textContent = s ? "改布置" : "布展";
  $("c-name").value = s?.name ?? ""; $("c-msg").textContent = "";
  document.querySelector(`[name="wall"][value="${s?.wall ?? "white"}"]`).checked = true;
  $("c-del").hidden = !s; $("c-del").textContent = "拆展"; delete $("c-del").dataset.sure;
  $("c-grid").innerHTML = hanging.all.length ? flow(hanging.all, "hang") : `<p class="quiet">先发一组照片，才有东西可以挂。</p>`;
  numbers(); $("curate").showModal();
}
function numbers() {
  $("c-count").textContent = hanging.ids.length ? `挂 ${hanging.ids.length} 件，按你点的顺序排。再点一次取下。` : "点照片挂上墙，点的顺序就是展出的顺序。圈过的排在前面。";
  for (const b of $("c-grid").querySelectorAll("button")) {
    const n = hanging.ids.indexOf(b.dataset.id);
    b.setAttribute("aria-pressed", n >= 0); b.querySelector("i")?.remove();
    if (n >= 0) b.append(Object.assign(document.createElement("i"), { textContent: n + 1 }));
  }
}
$("curate").querySelector("form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const nm = $("c-name").value.trim(), msg = $("c-msg");
  if (!nm) { msg.textContent = "给展览起个名字。"; return $("c-name").focus(); }
  if (!hanging.ids.length) { msg.textContent = "至少挂一张照片。"; return; }
  $("c-send").disabled = true;
  try {
    if (!S.people.get(S.me)?.name) await Store.saveMe({ name: S.owner ? SEED.person.name : "没有署名", bio: S.owner ? SEED.person.bio : "" });
    await Store.saveShow({ id: hanging.id, name: nm, wall: document.querySelector('[name="wall"]:checked').value, ids: hanging.ids, at: Date.now() });
    $("curate").close(); go("shows"); toast("挂好了，点开就能走进去");
  } catch (err) { msg.textContent = why(err); }
  $("c-send").disabled = false;
});
// Destructive buttons ask once more in place.
async function twice(b, ask, run) {
  if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = ask; return; }
  b.disabled = true;
  try { await run(); } catch (err) { toast(why(err)); }
  b.disabled = false;
}
$("c-del").onclick = (e) => twice(e.currentTarget, "再点一次拆掉", async () => { await Store.deleteShow(hanging.old); $("curate").close(); toast("拆掉了，照片还在"); });

function openMe() {
  const me = S.people.get(S.me) ?? (S.owner ? SEED.person : {});
  $("m-name").value = me.name ?? ""; $("m-bio").value = me.bio ?? ""; $("m-msg").textContent = "";
  $("me").showModal();
}
$("me").querySelector("form").addEventListener("submit", async (e) => {
  e.preventDefault();
  try { await Store.saveMe({ name: $("m-name").value.trim() || "没有署名", bio: $("m-bio").value.trim() }); $("me").close(); } catch (err) { $("m-msg").textContent = why(err); }
});

// ---------- wiring ----------
const ACTS = {
  medium: (b) => { medium = b.dataset.v; draw(); },
  gearBy: (b) => { gearBy = b.dataset.v; local.set("gearBy", gearBy); draw(); },
  daily: (b) => look(lists.daily, +b.dataset.n, +b.dataset.i),
  gear: (b) => look(lists.gear, +b.dataset.n, +b.dataset.i),
  open: (b) => look(lists.open, 0, +b.dataset.i),
  kept: (b) => look(lists.kept, 0, +b.dataset.i),
  circled: (b) => look(lists.circled, 0, +b.dataset.i),
  jump: (b) => { V.i = +b.dataset.i; show(); },
  enter: (b) => enter(b.dataset.id),
  piece: (b) => look([{ title: inRoom.name, by: inRoom.by, ids: inRoom.ids }], 0, +b.dataset.i),
  leave,
  post: (b) => openPost({ film: !!b.dataset.film }),
  curate: (b) => openCurate(b.dataset.id),
  me: openMe,
  hang: (b) => { const id = b.dataset.id, n = hanging.ids.indexOf(id); n >= 0 ? hanging.ids.splice(n, 1) : hanging.ids.push(id); numbers(); },
  same: (b) => { gearBy = b.dataset.v; const { p, set } = cur(), k = gearBy === "film" ? stock(set) : p.cam; closeViewer(); if (inRoom) leave(); go("gear"); [...document.querySelectorAll("#gear h3")].find((h) => h.firstChild.textContent === k)?.scrollIntoView({ block: "start" }); },
  "sheet-close": () => sheet(false),
  "edit-set": () => { const { set } = cur(); closeViewer(); openPost({ set }); },
  "drop-set": (b) => twice(b, "再点一次删掉", async () => { const { set } = cur(); closeViewer(); await Store.deleteSet(set); toast("删掉了"); }),
};
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-tab]"), b = e.target.closest("[data-act]");
  if (t) { history.replaceState(null, "", `#${t.dataset.tab}`); go(t.dataset.tab); } else if (b) ACTS[b.dataset.act](b);
});
$("open-post").onclick = () => openPost();
document.addEventListener("keydown", (e) => {
  if (document.querySelector("dialog[open]")) return;
  if (!v.hidden) {
    if (e.key === "ArrowRight") step(1); else if (e.key === "ArrowLeft") step(-1);
    else if (e.key === "Escape") $("v-sheet").hidden ? closeViewer() : sheet(false);
    else if (e.key === " " && !e.target.closest("button")) { e.preventDefault(); $("v-auto").click(); }
    else if (e.key === "c") $("v-circle").click();
  } else if (inRoom) {
    if (e.key === "Escape") leave();
    else if (e.key.startsWith("Arrow")) { e.preventDefault(); walk.scrollBy({ left: innerWidth * (/Left|Up/.test(e.key) ? -0.7 : 0.7), behavior: calm.matches ? "auto" : "smooth" }); }
  }
});
// An exhibition has its own address: #show-<id>
function route() {
  const h = location.hash.slice(1), m = /^show-([a-z0-9-]+)$/.exec(h);
  if (m) { if (inRoom?.id !== m[1]) { if (inRoom) leave(); go("shows"); route.want = enter(m[1]) ? null : m[1]; } }
  else { if (inRoom) leave(); go(h || "daily"); }
}
addEventListener("hashchange", route);
draw(); route();
Store.start(() => { if (v.hidden) draw(); if (route.want && enter(route.want)) route.want = null; });
