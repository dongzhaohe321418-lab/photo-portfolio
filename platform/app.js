const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const icon = (n) => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
const { S, local } = Store;
const seen = new Set(local.get("seen", []));
const calm = matchMedia("(prefers-reduced-motion: reduce)");

// ---------- photos ----------
let index = new Map(); // photo id -> { p, set }
const ratio = (p) => (p.w > 0 && p.h > 0 ? p.w / p.h : 1.5);
const small = (p) => (p.s ? `/_blob/${encodeURIComponent(p.s)}` : `p/${encodeURIComponent(p.id)}-360.webp`);
const large = (p) => (p.a ? `/_blob/${encodeURIComponent(p.a)}` : `p/${encodeURIComponent(p.id)}-${Number(p.big)}.webp`);
const name = (id) => Store.person(id).name || "没有名字";
const day = (d) => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(d ?? ""); return m ? `${+m[1] === new Date().getFullYear() ? "" : `${+m[1]} 年 `}${+m[2]} 月 ${+m[3]} 日` : ""; };
const stock = (set) => (set.medium === "film" ? set.film || "胶片" : "");
const has = (ids) => ids.filter((id) => index.has(id));
const key = (set) => `${set.by}/${set.id}`;
const ids = (sets) => sets.flatMap((s) => s.photos.map((p) => p.id));
const caption = (p, set) => p.t || set.title || "";
const open = () => Store.sets().filter((s) => !s.hidden);

// A person's picture is the first photo they posted.
function face(el, id) {
  const p = Store.sets().find((s) => s.by === id && !s.hidden)?.photos[0];
  el.style.backgroundImage = p ? `url("${small(p)}")` : "";
  el.textContent = p ? "" : (Store.person(id).name ?? "").slice(0, 1);
}
const faceHTML = (id) => `<b class="face" data-face="${esc(id)}"></b>`;
const faces = (root) => root.querySelectorAll("[data-face]").forEach((el) => face(el, el.dataset.face));
const thumb = (id, act, i, extra = "") => { const { p, set } = index.get(id); return `<button type="button" data-act="${act}" data-i="${i}" data-id="${esc(id)}" aria-label="${esc(caption(p, set) || "照片")}" ${extra}><img src="${small(p)}" alt="" loading="lazy" decoding="async"></button>`; };
const grid = (list, act) => `<div class="grid">${list.map((id, i) => thumb(id, act, i)).join("")}</div>`;
const heart = (id) => `<button type="button" class="like" data-act="like" data-id="${esc(id)}" aria-pressed="${S.saved.has(id)}" aria-label="收藏">${icon("heart")}</button>`;

// ---------- home ----------
const lists = {}; // what each page last drew, for the viewer to walk through
const asList = (set) => ({ key: key(set), set, ids: set.photos.map((p) => p.id) });

function drawHome() {
  const all = open(), daily = all.filter((s) => s.kind === "daily"), work = all.filter((s) => s.kind !== "daily");
  daily.sort((a, b) => seen.has(key(a)) - seen.has(key(b)));
  lists.daily = daily.map(asList); lists.feed = work.map(asList);
  const at = new Map([...document.querySelectorAll("#home .slides")].map((el) => [el.dataset.key, el.scrollLeft]));
  $("home").innerHTML = `<div class="dailies"><button type="button" data-act="post" data-kind="daily"><span class="ring add">${icon("add")}</span><span>发日常</span></button>${daily.map((s, n) => `
    <button type="button" data-act="daily" data-n="${n}"><span class="ring ${seen.has(key(s)) ? "" : "new"}"><img src="${small(s.photos[0])}" alt=""></span><span>${esc(s.title || name(s.by))}</span></button>`).join("")}</div>` +
    work.map((s, n) => {
      const c = s.photos[0], many = s.photos.length > 1, notes = Store.notes(key(s)).length;
      const chips = [["film", stock(s)], ["cam", c.cam], ["lens", c.lens]].filter((x) => x[1]);
      return `<article class="card" data-n="${n}"><div class="who">${faceHTML(s.by)}<p><strong>${esc(name(s.by))}</strong><span>${esc([s.place, day(s.date)].filter(Boolean).join("，"))}</span></p></div>
        <div class="deck"><div class="slides" data-key="${esc(key(s))}" style="--r:${Math.min(2.3, Math.max(0.6667, ratio(c)))}">${s.photos.map((p, i) => `<button type="button" data-act="feed" data-n="${n}" data-i="${i}" aria-label="全屏看：${esc(caption(p, s) || `第 ${i + 1} 张`)}"><img src="${large(p)}" alt="${esc(caption(p, s))}" ${n + i > 1 ? 'loading="lazy"' : ""} decoding="async"></button>`).join("")}</div>
          ${many ? `<span class="nth">1/${s.photos.length}</span>` : ""}<svg class="pop"><use href="#i-heart"/></svg></div>
        <div class="acts">${heart(c.id)}<button type="button" data-act="notes" data-key="${esc(key(s))}" aria-label="留言">${icon("note")}</button>${many ? `<span class="dots">${s.photos.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</span>` : ""}<button type="button" class="last" data-act="info" data-id="${esc(c.id)}" aria-label="拍摄信息">${icon("info")}</button></div>
        ${s.title ? `<div class="text"><h2>${esc(s.title)}</h2></div>` : ""}
        ${chips.length ? `<div class="chips">${chips.map(([k, t]) => `<button type="button" data-act="gear" data-k="${k}" data-v="${esc(t)}">${esc(t)}</button>`).join("")}</div>` : ""}
        ${notes ? `<button type="button" class="more" data-act="notes" data-key="${esc(key(s))}">看全部 ${notes} 条留言</button>` : ""}</article>`;
    }).join("");
  for (const el of document.querySelectorAll("#home .slides")) { if (at.get(el.dataset.key)) el.scrollLeft = at.get(el.dataset.key); el.addEventListener("scroll", () => slid(el), { passive: true }); }
}
// The buttons under a post follow whichever photo is showing.
function slid(el) {
  const i = Math.round(el.scrollLeft / el.clientWidth), card = el.closest(".card"), l = lists.feed[card.dataset.n];
  if (!l?.ids[i] || +el.dataset.i === i) return;
  el.dataset.i = i;
  card.querySelector(".nth").textContent = `${i + 1}/${l.ids.length}`;
  card.querySelectorAll(".dots i").forEach((d, k) => d.classList.toggle("on", k === i));
  const like = card.querySelector(".like");
  like.dataset.id = card.querySelector('[data-act="info"]').dataset.id = l.ids[i];
  like.setAttribute("aria-pressed", S.saved.has(l.ids[i]));
}

// ---------- discover ----------
const GEAR = { film: "胶卷", cam: "相机", lens: "镜头", place: "地点" };
const valueOf = (k, p, set) => (k === "film" ? stock(set) : k === "place" ? set.place : p[k]);
let looking = null, words = "";
function gather(k) {
  const m = new Map();
  for (const [id, { p, set }] of index) if (!set.hidden) { const t = valueOf(k, p, set); if (t) m.set(t, [...(m.get(t) ?? []), id]); }
  return [...m].sort((a, b) => b[1].length - a[1].length);
}
function drawFind() {
  const el = $("find");
  if (looking) {
    const list = gather(looking.k).find(([t]) => t === looking.v)?.[1] ?? [];
    lists.find = [{ ids: list, title: looking.v }];
    el.innerHTML = `<div class="sub"><button type="button" data-act="unlook" aria-label="返回">${icon("back")}</button><div><h2>${esc(looking.v)}</h2><p class="quiet">${GEAR[looking.k]}，${list.length} 张照片</p></div></div>${grid(list, "find")}`;
    return;
  }
  if (!el.querySelector("#q")) {
    el.innerHTML = `<label class="search">${icon("find")}<input id="q" type="search" placeholder="搜胶卷、相机、镜头、地点、人" aria-label="搜索" autocomplete="off"></label><div id="q-out"></div>`;
    $("q").value = words;
    $("q").addEventListener("input", (e) => { words = e.target.value; results(); });
  }
  results();
}
function results() {
  const q = words.trim().toLowerCase(), out = $("q-out");
  if (q) {
    const list = [...index].filter(([, { p, set }]) => !set.hidden && [p.t, set.title, set.place, stock(set), set.format, p.cam, p.lens, name(set.by)].some((t) => t?.toLowerCase().includes(q))).map(([id]) => id);
    lists.find = [{ ids: list, title: words.trim() }];
    out.innerHTML = list.length ? grid(list, "find") : `<p class="empty">没有找到“${esc(words.trim())}”。换个词试试，比如胶卷型号或城市。</p>`;
    return;
  }
  out.innerHTML = Object.entries(GEAR).map(([k, t]) => {
    const g = gather(k);
    if (!g.length) return k === "film" ? `<h2 class="shelf-h">胶卷</h2><div class="hint"><p>还没有人发胶片。发的时候写上胶卷型号，同一种胶卷的照片就会聚在这里，方便挑下一卷。</p><button type="button" class="main" data-act="post" data-film="1">发胶片</button></div>` : "";
    return `<h2 class="shelf-h">${t}</h2><div class="shelf">${g.map(([v, list]) => `<button type="button" data-act="gear" data-k="${k}" data-v="${esc(v)}"><img src="${small(index.get(list[0]).p)}" alt="" loading="lazy"><strong>${esc(v)}</strong><span>${list.length} 张</span></button>`).join("")}</div>`;
  }).join("");
}

// ---------- exhibitions ----------
const posters = (all) => `<div class="shows">${all.map((s) => `<div><button type="button" class="poster" data-act="enter" data-id="${esc(s.id)}"><img src="${large(index.get(s.ids[0]).p)}" alt="" loading="lazy"><p><strong>${esc(s.name)}</strong>${esc(name(s.by))}，${s.ids.length} 件作品</p></button>${Store.editable(s) ? `<button type="button" class="plain" data-act="curate" data-id="${esc(s.id)}">改布置</button>` : ""}</div>`).join("")}</div>`;
const showing = () => Store.shows().map((s) => ({ ...s, ids: has(s.ids ?? []) })).filter((s) => s.ids.length);
function drawShows() {
  $("shows").innerHTML = `<div class="bar"><h2>展览</h2><button type="button" class="plain" data-act="curate">办展</button></div>${posters(showing())}`;
}

// ---------- profile ----------
let mineTab = "work";
function drawMine() {
  const sets = Store.sets().filter(Store.mine), shows = showing().filter(Store.mine), saved = has([...S.saved]).reverse();
  const own = S.people.get(S.me), me = own?.name ? own : S.owner ? SEED.person : own;
  const all = { work: ids(sets.filter((s) => s.kind !== "daily")), daily: ids(sets.filter((s) => s.kind === "daily")), saved };
  lists.mine = [{ ids: all[mineTab] ?? [] }];
  const none = { work: "发一组作品，这里就是你的主页。", daily: "随手拍的发到日常，会一直留在这里。", saved: "看到喜欢的点红心，就收进这里，只有你看得到。" };
  $("mine").innerHTML = `<div class="me"><div>${faceHTML(S.owner && !sets.some((s) => s.by === S.me) ? SEED.person.id : S.me ?? "")}<dl><div><dt>照片</dt><dd>${ids(sets).length}</dd></div><div><dt>展览</dt><dd>${shows.length}</dd></div><div><dt>收藏</dt><dd>${saved.length}</dd></div></dl></div>
    <h2>${esc(me?.name || "还没有名字")}</h2><p>${esc(me?.bio || "")}</p>
    ${Store.canHang() ? `<button type="button" class="plain" data-act="me">编辑资料</button>` : S.status === "loading" ? "" : `<p class="quiet">现在只能看。登录并获得编辑权限后就能发布。</p>`}</div>
    <div class="pick-tab">${Object.entries({ work: "作品", daily: "日常", shows: "展览", saved: "收藏" }).map(([k, t]) => `<button type="button" data-act="mineTab" data-v="${k}" aria-pressed="${mineTab === k}">${t}</button>`).join("")}</div>` +
    (mineTab === "shows" ? (shows.length ? posters(shows) : `<div class="empty"><p>挑几张照片，就能办一个展。</p><button type="button" class="main" data-act="curate">办展</button></div>`)
      : all[mineTab].length ? grid(all[mineTab], "mine") : `<div class="empty"><p>${none[mineTab]}</p>${mineTab === "saved" ? "" : `<button type="button" class="main" data-act="post" data-kind="${mineTab}">发布</button>`}</div>`);
}

const PAGES = { home: drawHome, find: drawFind, shows: drawShows, mine: drawMine };
let tab = "home";
function draw() {
  index = new Map(Store.sets().flatMap((set) => (set.photos ?? []).map((p) => [p.id, { p, set }])));
  PAGES[tab]();
  faces($(tab));
  face($("tab-face"), S.owner && !Store.sets().some((s) => s.by === S.me) ? SEED.person.id : S.me);
}
function go(t) {
  tab = PAGES[t] ? t : "home";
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

// ---------- full screen ----------
const V = { lists: [], n: 0, i: 0, auto: false };
const v = $("viewer"), vImg = $("v-img"), glow = v.querySelector(".glow");
const curId = () => V.lists[V.n].ids[V.i], cur = () => index.get(curId());

function look(all, n, i, auto = false) {
  V.lists = all.map((l) => ({ ...l, ids: has(l.ids) })); V.n = n; V.i = i; V.auto = auto; V.plays = auto;
  if (!V.lists[n]?.ids.length) return;
  if (!$("room").hidden) $("room").inert = true;
  cover(v); bars(); show();
}
function bars() {
  const l = V.lists[V.n];
  $("v-bars").hidden = l.ids.length > 40;
  $("v-bars").innerHTML = l.ids.map(() => "<i></i>").join("");
  if (V.plays && l.key && !seen.has(l.key)) { seen.add(l.key); local.set("seen", [...seen]); }
}
function show() {
  const { p, set } = cur(), auto = V.auto && !calm.matches;
  v.classList.toggle("auto", auto); v.classList.add("loading");
  vImg.onload = vImg.onerror = () => v.classList.remove("loading");
  vImg.src = large(p); vImg.alt = caption(p, set); glow.src = small(p);
  if (vImg.complete) v.classList.remove("loading");
  face($("v-face"), set.by);
  $("v-name").textContent = name(set.by);
  $("v-sub").textContent = [set.place, day(set.date)].filter(Boolean).join("，");
  $("v-title").textContent = caption(p, set);
  $("v-gear").textContent = [stock(set), p.cam, p.exp].filter(Boolean).join("　");
  $("v-play").hidden = !V.plays || calm.matches;
  $("v-play").innerHTML = icon(auto ? "pause" : "play"); $("v-play").setAttribute("aria-label", auto ? "暂停" : "播放");
  $("v-like").setAttribute("aria-pressed", S.saved.has(curId())); $("v-like").setAttribute("aria-label", "收藏");
  [...$("v-bars").children].forEach((b, k) => { b.className = k < V.i ? "done" : ""; if (k === V.i) { void b.offsetWidth; b.className = "now"; } });
  const next = V.lists[V.n].ids[V.i + 1] ?? V.lists[V.n + 1]?.ids[0];
  if (next) new Image().src = large(index.get(next).p);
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
  if (moved) bars();
  show();
}
function closeViewer() { v.classList.remove("held", "paused"); uncover(v); draw(); }

// Tap left or right to turn, hold to pause and clear the screen, swipe to turn or leave.
{
  const stage = v.querySelector(".stage");
  let from = null, hold;
  stage.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    from = { x: e.clientX, y: e.clientY };
    stage.setPointerCapture(e.pointerId);
    hold = setTimeout(() => { if (from) { from.held = true; v.classList.add("held"); } }, 240);
  });
  stage.addEventListener("pointerup", (e) => {
    clearTimeout(hold);
    if (!from) return;
    const dx = e.clientX - from.x, dy = e.clientY - from.y, { held } = from;
    from = null; v.classList.remove("held");
    if (Math.abs(dy) > 70 && Math.abs(dy) > Math.abs(dx)) return dy > 0 ? closeViewer() : info(curId());
    if (Math.abs(dx) > 45) return step(dx < 0 ? 1 : -1);
    if (!held) step(e.clientX < innerWidth * 0.33 ? -1 : 1);
  });
  stage.addEventListener("pointercancel", () => { clearTimeout(hold); from = null; v.classList.remove("held"); });
  stage.addEventListener("contextmenu", (e) => e.preventDefault());
}
$("v-bars").addEventListener("animationend", () => step(1));
$("v-prev").onclick = () => step(-1);
$("v-next").onclick = () => step(1);
$("v-close").onclick = closeViewer;
$("v-play").onclick = () => { V.auto = !V.auto; show(); };
$("v-like").onclick = () => $("v-like").setAttribute("aria-pressed", Store.save(curId()));
$("v-info").onclick = () => info(curId());
$("v-note").onclick = () => openNotes(key(cur().set));

// ---------- photo details and comments ----------
let about = null;
function info(id) {
  about = id;
  const { p, set } = index.get(id);
  const rows = [["作者", name(set.by)], ["日期", day(set.date)], ["地点", set.place], ["胶卷", stock(set)], ["画幅", set.format], ["迫冲", set.push], ["冲扫", set.lab], ["相机", p.cam], ["镜头", p.lens], ["曝光", p.exp]];
  $("info").firstElementChild.innerHTML = `<h2>${esc(caption(p, set) || "拍摄信息")}</h2><dl>${rows.filter((r) => r[1]).map(([k, t]) => `<dt>${k}</dt><dd>${esc(t)}</dd>`).join("")}</dl><div class="row">
    ${[["film", stock(set), "同一种胶卷"], ["cam", p.cam, "同一台相机"], ["place", set.place, "同一个地方"]].filter((x) => x[1]).map(([k, t, l]) => `<button type="button" class="plain" data-act="gear" data-k="${k}" data-v="${esc(t)}">${l}</button>`).join("")}
    ${Store.editable(set) ? `<button type="button" class="plain" data-act="edit-set">修改</button><button type="button" class="warn" data-act="drop-set">删除这一组</button>` : ""}</div>`;
  v.classList.add("paused"); $("info").showModal();
}
let noteKey = "";
function openNotes(k) { noteKey = k; $("n-msg").textContent = ""; $("n-text").value = ""; drawNotes(); v.classList.add("paused"); $("notes").showModal(); }
function drawNotes() {
  const all = Store.notes(noteKey);
  $("n-list").innerHTML = all.length ? all.map((n) => `<div class="note">${faceHTML(n.by)}<p><strong>${esc(name(n.by))}</strong>${esc(n.text)}</p>${Store.editable(n) ? `<button type="button" data-act="drop-note" data-id="${esc(n.id)}">删除</button>` : ""}</div>`).join("") : `<p class="quiet">还没有留言，来说第一句。</p>`;
  faces($("n-list"));
}
$("notes").querySelector("form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = $("n-text").value.trim();
  if (!text) return;
  if (!Store.canHang()) { $("n-msg").textContent = readOnly(); return; }
  try { await named(); await Store.addNote(noteKey, text); $("n-text").value = ""; drawNotes(); } catch (err) { $("n-msg").textContent = why(err); }
});
for (const id of ["info", "notes"]) $(id).addEventListener("close", () => v.classList.remove("paused"));

// ---------- exhibition room ----------
const room = $("room"), walk = room.querySelector(".walk");
let inRoom = null;
// Pictures hang at equal area, so a panorama does not shout over an upright.
function hangSize(p) {
  const r = ratio(p), W = innerWidth, H = innerHeight, area = Math.min((W * 0.86) ** 2 / 1.5, (H * 0.68) ** 2 * 0.667);
  const w = Math.min(Math.sqrt(area * r), W * 0.9);
  return { w: Math.round(w), h: Math.round(w / r) };
}
function enter(id) {
  const s = showing().find((x) => x.id === id);
  if (!s) return false;
  inRoom = s; hang(); cover(room); walk.scrollLeft = 0;
  history.replaceState(null, "", `#show-${id}`);
  return true;
}
function hang() {
  const s = inRoom;
  walk.dataset.wall = s.wall;
  walk.innerHTML = `<div class="sign"><h2>${esc(s.name)}</h2><p>${esc(name(s.by))}<br>${s.ids.length} 件作品，向左滑动参观</p></div>` + s.ids.map((id, i) => {
    const { p, set } = index.get(id), z = hangSize(p);
    return `<div class="piece"><button type="button" data-act="piece" data-i="${i}" aria-label="全屏看：${esc(caption(p, set))}"><img src="${large(p)}" width="${z.w}" height="${z.h}" alt="${esc(caption(p, set))}" ${i > 2 ? 'loading="lazy"' : ""}></button>
      <p><strong>${esc(caption(p, set))}</strong>${esc([set.place, (set.date ?? "").slice(0, 4)].filter(Boolean).join("，"))}<br>${esc(stock(set) || p.cam || "")}</p></div>`;
  }).join("") + `<div class="end"><button type="button" class="plain" data-act="leave">离开展厅</button></div>`;
}
function leave() { inRoom = null; uncover(room); history.replaceState(null, "", `#${tab}`); }
$("r-close").onclick = leave;
walk.addEventListener("wheel", (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { walk.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
let resized;
addEventListener("resize", () => { clearTimeout(resized); resized = setTimeout(() => { if (inRoom) hang(); }, 150); });

// ---------- sheets ----------
const toast = (t) => { const el = $("toast"); el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { el.hidden = true; }, 3200); };
const readOnly = () => (S.status === "loading" ? "还在连接，稍等一下再试。" : "现在只能看。登录并获得编辑权限后才能发布。");
const why = (e) => (e?.code === "quota_exceeded" ? "空间满了，删掉一些照片再试。" : e?.code === "invalid_argument" || e?.code === "forbidden" ? "没有权限保存。请让作者把你设为可以编辑。" : `没有成功：${e?.message || "网络中断"}。再试一次。`);
const named = async (n) => { if (!S.people.get(S.me)?.name) await Store.saveMe({ name: n || (S.owner ? SEED.person.name : "没有名字"), bio: S.owner ? SEED.person.bio : "" }); };
for (const d of document.querySelectorAll("dialog")) d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-close]")) d.close(); });

const FILMS = ["Kodak Gold 200", "Kodak ColorPlus 200", "Kodak UltraMax 400", "Kodak Portra 160", "Kodak Portra 400", "Kodak Portra 800", "Kodak Ektar 100", "Kodak Ektachrome E100", "Kodak Tri-X 400", "Kodak T-Max 400", "Fujifilm 200", "Fujifilm 400", "Fujifilm Velvia 50", "Fujifilm Provia 100F", "Ilford HP5 Plus 400", "Ilford FP4 Plus 125", "Ilford Delta 3200", "CineStill 400D", "CineStill 800T", "乐凯 SHD 100"];
$("films").innerHTML = FILMS.map((f) => `<option value="${f}">`).join("");
const FIELDS = { title: "p-title", place: "p-place", date: "p-date", film: "p-film", format: "p-format", push: "p-push", lab: "p-lab" };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
let picked = [], editing = null, busy = false;
const radio = (n) => document.querySelector(`[name="${n}"]:checked`).value;
const setRadio = (n, x) => { document.querySelector(`[name="${n}"][value="${x}"]`).checked = true; };
const sync = () => { $("film-only").hidden = radio("medium") !== "film"; };

function openPost({ set = null, film = false, kind = "daily" } = {}) {
  if (!Store.canPost()) return toast(readOnly());
  editing = set; picked = [];
  const from = set ?? { date: today(), ...local.get("draft", {}), kind };
  for (const k in FIELDS) $(FIELDS[k]).value = from[k] ?? (k === "format" ? "135" : "");
  $("p-cam").value = set?.photos[0]?.cam ?? from.cam ?? ""; $("p-lens").value = set?.photos[0]?.lens ?? from.lens ?? "";
  setRadio("medium", film ? "film" : from.medium ?? "digital"); setRadio("kind", film ? "work" : from.kind === "daily" ? "daily" : "work"); sync();
  $("p-private").checked = !!set?.hidden;
  $("p-more").open = film || !!set;
  $("post-h").textContent = set ? "修改" : "发布"; $("p-send").textContent = set ? "保存" : "发布";
  const pick = document.querySelector(".pick"); pick.style.display = set ? "none" : ""; pick.classList.remove("has");
  $("p-files").value = ""; $("p-previews").innerHTML = ""; $("p-msg").textContent = "";
  $("name-only").hidden = !!S.people.get(S.me)?.name || S.owner; $("p-name").value = "";
  $("post").showModal();
}
$("post").addEventListener("input", () => {
  sync();
  if (!editing) local.set("draft", { ...Object.fromEntries(Object.entries(FIELDS).filter(([k]) => k !== "date").map(([k, id]) => [k, $(id).value])), medium: radio("medium") });
});
const script = (src) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
async function readExif(file) {
  try {
    if (!window.exifr) await script("vendor/exifr-lite.js");
    const x = (await window.exifr.parse(file, { reviveValues: false, gps: false })) ?? {};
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
  document.querySelector(".pick").classList.add("has");
  const first = picked.find((p) => p.cam), date = picked.find((p) => p.date)?.date;
  if (first) { $("p-cam").value = first.cam; $("p-lens").value = first.lens ?? ""; if (/iphone|pixel|galaxy|SM-/i.test(first.cam) && radio("medium") !== "film") setRadio("medium", "phone"); }
  if (date) $("p-date").value = date;
  sync();
  $("p-msg").textContent = `选了 ${picked.length} 张${e.target.files.length > 36 ? "，一次最多 36 张" : ""}${first ? `，已读到相机：${first.cam}` : ""}`;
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
  const msg = $("p-msg");
  if (!editing && !picked.length) { msg.textContent = "先选几张照片。"; return $("p-files").focus(); }
  busy = true; $("p-send").disabled = true;
  try {
    await named($("p-name").value.trim());
    const m = radio("medium"), kind = radio("kind"), id = editing?.id ?? Store.newId(), cam = $("p-cam").value.trim(), lens = $("p-lens").value.trim();
    const photos = editing?.photos.map((p) => ({ ...p })) ?? [];
    for (const [n, f] of picked.entries()) {
      msg.textContent = `正在上传 ${n + 1}/${picked.length}……`;
      const img = Object.assign(new Image(), { src: f.url }); await img.decode();
      const size = async (max, q) => { const c = await createImageBitmap(img); const out = await shrink(c, max, q); c.close?.(); return out; };
      const big = await size(2000, 0.86), little = await size(520, 0.8);
      photos.push({ id: `${S.me}.${id}.${n + 1}`, a: await Store.upload(big.blob), s: await Store.upload(little.blob), w: img.naturalWidth, h: img.naturalHeight, cam: f.cam, lens: f.lens, exp: m === "film" ? "" : f.exp });
    }
    // The form's camera wins where the file had none, or where the person changed it.
    const was = editing?.photos[0] ?? picked.find((p) => p.cam) ?? {};
    for (const p of photos) {
      if (m === "film" || !p.cam || cam !== (was.cam ?? "")) p.cam = cam;
      if (m === "film" || !p.lens || lens !== (was.lens ?? "")) p.lens = lens;
    }
    const film = m === "film" ? { film: $("p-film").value.trim(), format: $("p-format").value, push: $("p-push").value.trim(), lab: $("p-lab").value.trim() } : {};
    await Store.saveSet({ id, kind, title: $("p-title").value.trim(), date: $("p-date").value || today(), place: $("p-place").value.trim(), medium: m, ...film, photos, at: editing?.at ?? Date.now(), hidden: $("p-private").checked }, editing);
    local.set("draft", m === "film" ? { cam, lens, film: film.film, format: film.format, medium: m } : { medium: m });
    for (const p of picked) URL.revokeObjectURL(p.url);
    $("post").close();
    toast(editing ? "改好了" : $("p-private").checked ? "存好了，只有你看得到" : "发出去了");
    if ($("p-private").checked) { mineTab = kind; go("mine"); } else go("home");
  } catch (err) { msg.textContent = why(err); }
  busy = false; $("p-send").disabled = false;
});

let hanging = null;
function openCurate(id) {
  if (!Store.canHang()) return toast(readOnly());
  const s = Store.shows().find((x) => x.id === id && Store.editable(x)), own = ids(open().filter(Store.mine));
  hanging = { id: s?.id ?? Store.newId(), old: s, ids: s ? has(s.ids) : [] };
  $("c-h").textContent = s ? "改布置" : "办展"; $("c-name").value = s?.name ?? "";
  setRadio("wall", ["white", "grey", "dark"].includes(s?.wall) ? s.wall : "white");
  $("c-del").hidden = !s; $("c-del").textContent = "撤展"; delete $("c-del").dataset.sure;
  $("c-grid").innerHTML = own.map((x, i) => thumb(x, "hang", i)).join("");
  numbers(); $("curate").showModal();
}
function numbers() {
  $("c-msg").textContent = !$("c-grid").children.length ? "先发一组照片，才有东西可以挂。" : hanging.ids.length ? `选了 ${hanging.ids.length} 张，按点选的顺序展出` : "点选要展出的照片，第一张是封面";
  for (const b of $("c-grid").children) {
    const n = hanging.ids.indexOf(b.dataset.id);
    b.setAttribute("aria-pressed", n >= 0); b.querySelector(".n")?.remove();
    if (n >= 0) b.append(Object.assign(document.createElement("span"), { className: "n", textContent: n + 1 }));
  }
}
$("curate").querySelector("form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const nm = $("c-name").value.trim(), msg = $("c-msg");
  if (!nm) { msg.textContent = "给展览起个名字。"; return $("c-name").focus(); }
  if (!hanging.ids.length) { msg.textContent = "至少选一张照片。"; return; }
  $("c-send").disabled = true;
  try {
    await named();
    await Store.saveShow({ id: hanging.id, name: nm, wall: radio("wall"), ids: hanging.ids, at: Date.now() });
    $("curate").close(); go("shows"); toast("展览开了");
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
$("c-del").onclick = (e) => twice(e.currentTarget, "再点一次撤展，照片会保留", async () => { await Store.deleteShow(hanging.old); $("curate").close(); toast("已撤展"); });

function openMe() {
  const me = S.people.get(S.me) ?? (S.owner ? SEED.person : {});
  $("m-name").value = me.name ?? ""; $("m-bio").value = me.bio ?? ""; $("m-msg").textContent = "";
  $("me").showModal();
}
$("me").querySelector("form").addEventListener("submit", async (e) => {
  e.preventDefault();
  try { await Store.saveMe({ name: $("m-name").value.trim() || "没有名字", bio: $("m-bio").value.trim() }); $("me").close(); } catch (err) { $("m-msg").textContent = why(err); }
});

// ---------- wiring ----------
let tapped = null; // a feed photo waiting to see whether a second tap follows
function likeCard(card) {
  const b = card.querySelector(".like"), pop = card.querySelector(".pop");
  if (!S.saved.has(b.dataset.id)) Store.save(b.dataset.id);
  b.setAttribute("aria-pressed", "true");
  pop.classList.remove("on"); void pop.getBoundingClientRect(); pop.classList.add("on");
}
const ACTS = {
  daily: (b) => look(lists.daily, +b.dataset.n, 0, true),
  feed: (b, e) => {
    const n = +b.dataset.n, i = +b.dataset.i;
    if (!e.detail) return look([lists.feed[n]], 0, i); // keyboard
    if (tapped) { clearTimeout(tapped); tapped = null; return likeCard(b.closest(".card")); }
    tapped = setTimeout(() => { tapped = null; look([lists.feed[n]], 0, i); }, 230);
  },
  find: (b) => look(lists.find, 0, +b.dataset.i),
  mine: (b) => look(lists.mine, 0, +b.dataset.i),
  piece: (b) => look([{ ids: inRoom.ids }], 0, +b.dataset.i),
  like: (b) => b.setAttribute("aria-pressed", Store.save(b.dataset.id)),
  info: (b) => info(b.dataset.id),
  notes: (b) => openNotes(b.dataset.key),
  "drop-note": async (b) => { try { await Store.dropNote({ id: b.dataset.id }); drawNotes(); } catch (err) { $("n-msg").textContent = why(err); } },
  gear: (b) => { looking = { k: b.dataset.k, v: b.dataset.v }; $("info").close(); if (!v.hidden) closeViewer(); if (inRoom) leave(); go("find"); },
  unlook: () => { looking = null; $("find").innerHTML = ""; go("find"); },
  mineTab: (b) => { mineTab = b.dataset.v; draw(); },
  enter: (b) => enter(b.dataset.id),
  leave,
  post: (b) => openPost({ film: !!b.dataset.film, kind: b.dataset.kind }),
  curate: (b) => openCurate(b.dataset.id),
  me: openMe,
  hang: (b) => { const id = b.dataset.id, n = hanging.ids.indexOf(id); n >= 0 ? hanging.ids.splice(n, 1) : hanging.ids.push(id); numbers(); },
  "edit-set": () => { const { set } = index.get(about); $("info").close(); if (!v.hidden) closeViewer(); openPost({ set }); },
  "drop-set": (b) => twice(b, "再点一次删除", async () => { const { set } = index.get(about); $("info").close(); if (!v.hidden) closeViewer(); await Store.deleteSet(set); toast("删除了"); }),
};
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-tab]"), b = e.target.closest("[data-act]");
  if (t) { if (t.dataset.tab === "find" && looking) { looking = null; $("find").innerHTML = ""; } history.replaceState(null, "", `#${t.dataset.tab}`); go(t.dataset.tab); }
  else if (b) ACTS[b.dataset.act](b, e);
});
$("open-post").onclick = () => openPost();
document.addEventListener("keydown", (e) => {
  if (document.querySelector("dialog[open]")) return;
  if (!v.hidden) {
    if (e.key === "ArrowRight") step(1); else if (e.key === "ArrowLeft") step(-1); else if (e.key === "Escape") closeViewer();
    else if (e.key === " " && V.plays && !e.target.closest("button")) { e.preventDefault(); $("v-play").click(); }
  } else if (inRoom) {
    if (e.key === "Escape") leave();
    else if (e.key.startsWith("Arrow")) { e.preventDefault(); walk.scrollBy({ left: innerWidth * (/Left|Up/.test(e.key) ? -0.7 : 0.7), behavior: calm.matches ? "auto" : "smooth" }); }
  }
});
// An exhibition has its own address: #show-<id>
function route() {
  const h = location.hash.slice(1), m = /^show-([a-z0-9-]+)$/.exec(h);
  if (m) { if (inRoom?.id !== m[1]) { if (inRoom) leave(); go("shows"); route.want = enter(m[1]) ? null : m[1]; } }
  else { if (inRoom) leave(); go(h || "home"); }
}
addEventListener("hashchange", route);
draw(); route();
Store.start(() => { if ($("notes").open) drawNotes(); if (v.hidden) draw(); if (route.want && enter(route.want)) route.want = null; });
