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
const stage = (p) => Math.min(2.3, Math.max(0.5625, ratio(p))); // how tall a post may stand
const light = (id) => { const c = /^rgb\((\d+) (\d+) (\d+)\)$/.exec(index.get(id).p.color ?? ""); return c ? +c[1] + +c[2] + +c[3] : 300; };
const brightest = (list) => list.slice(0, 24).reduce((a, b) => (light(b) > light(a) ? b : a));
const spread = (list, n) => (list.length <= n ? list : Array.from({ length: n }, (_, i) => list[Math.floor((i * list.length) / n)]));
const caption = (p, set) => p.t || set.title || "";
const open = () => Store.sets().filter((s) => !s.hidden);

// A person's picture is the cover of their latest work.
function face(el, id) {
  const theirs = Store.sets().filter((s) => s.by === id && !s.hidden), p = (theirs.find((s) => s.kind !== "daily") ?? theirs[0])?.photos[0];
  el.style.backgroundImage = p ? `url("${small(p)}")` : "";
  el.textContent = p ? "" : (Store.person(id).name ?? "").slice(0, 1);
}
const faceHTML = (id) => `<b class="face" data-face="${esc(id)}"></b>`;
const faces = (root) => root.querySelectorAll("[data-face]").forEach((el) => face(el, el.dataset.face));
const thumb = (id, act, i, extra = "") => { const { p, set } = index.get(id); return `<button type="button" data-act="${act}" data-i="${i}" data-id="${esc(id)}" aria-label="${esc(caption(p, set) || "照片")}" ${extra}><img src="${small(p)}" alt="" loading="lazy" decoding="async"></button>`; };
const grid = (list, act) => `<div class="grid">${list.map((id, i) => thumb(id, act, i)).join("")}</div>`;
const heart = (id) => `<button type="button" class="ic like" data-act="like" data-id="${esc(id)}" aria-pressed="${S.saved.has(id)}" aria-label="收藏">${icon("heart")}</button>`;

// ---------- home ----------
const lists = {}; // what each page last drew, for the full-screen views to walk through
let feedOf = "new";

function drawHome() {
  const all = open(), daily = all.filter((s) => s.kind === "daily");
  const work = all.filter((s) => s.kind !== "daily" && (feedOf === "new" || S.following.has(s.by)));
  daily.sort((a, b) => seen.has(key(a)) - seen.has(key(b)));
  lists.daily = daily; lists.feed = work;
  const at = new Map([...document.querySelectorAll("#home .slides")].map((el) => [el.dataset.key, el.scrollLeft]));
  const row = $("home").querySelector(".dailies")?.scrollLeft ?? 0;
  $("home").innerHTML = `<div class="dailies"><button type="button" data-act="post" data-kind="daily"><span class="ring add">${icon("add")}</span><span>发日常</span></button>${daily.map((s, n) => `
    <button type="button" data-act="daily" data-n="${n}" data-key="${esc(key(s))}"><span class="ring ${seen.has(key(s)) ? "" : "new"}"><img src="${small(s.photos[0])}" alt=""></span><span>${esc(s.title || name(s.by))}</span></button>`).join("")}</div>
    <div class="switch">${[["new", "最新"], ["follow", "关注"]].map(([k, t]) => `<button type="button" data-act="feedOf" data-v="${k}" aria-pressed="${feedOf === k}">${t}</button>`).join("")}</div>` +
    (work.length ? `<div class="feed">${work.map((s, n) => {
      const c = s.photos[0], many = s.photos.length > 1, kit = stock(s) || c.cam;
      return `<article class="card" data-n="${n}"><div class="deck"><div class="slides" data-key="${esc(key(s))}" style="--r:${stage(c)}">${s.photos.map((p, i) => `<button type="button" data-act="feed" data-n="${n}" data-i="${i}" data-id="${esc(p.id)}" aria-label="全屏看：${esc(caption(p, s) || `第 ${i + 1} 张`)}"><img src="${large(p)}" alt="${esc(caption(p, s))}" ${n + i > 1 ? 'loading="lazy"' : ""} decoding="async"></button>`).join("")}</div>
          ${many ? `<span class="nth">1/${s.photos.length}</span>` : ""}<svg class="pop"><use href="#i-heart"/></svg></div>
        <div class="under"><div><h2>${esc(s.title || c.t || "无题")}</h2><p><button type="button" data-act="person" data-id="${esc(s.by)}">${esc(name(s.by))}</button>${kit ? `，<button type="button" data-act="gear" data-k="${stock(s) ? "film" : "cam"}" data-v="${esc(kit)}">${esc(kit)}</button>` : ""}</p></div>${heart(c.id)}</div></article>`;
    }).join("")}</div>` : `<div class="empty"><p>${feedOf === "follow" ? "关注几位喜欢的作者，他们的作品会出现在这里。" : "这里还没有作品。"}</p></div>`);
  $("home").querySelector(".dailies").scrollLeft = row;
  for (const el of document.querySelectorAll("#home .slides")) { if (at.get(el.dataset.key)) { el.scrollLeft = at.get(el.dataset.key); slid(el); } el.addEventListener("scroll", () => slid(el), { passive: true }); }
  $("open-news").classList.toggle("dot", news().some((n) => n.at > local.get("newsAt", 0)));
}
// The heart and the count follow whichever photo is showing.
function slid(el) {
  const i = Math.round(el.scrollLeft / el.clientWidth), card = el.closest(".card"), set = lists.feed[card.dataset.n], p = set?.photos[i];
  if (!p || +(el.dataset.i ?? 0) === i) return;
  el.dataset.i = i;
  if (innerWidth < 800) el.style.setProperty("--r", stage(p)); // the post grows or shrinks to fit the photo
  card.querySelector(".nth").textContent = `${i + 1}/${set.photos.length}`;
  const like = card.querySelector(".like");
  like.dataset.id = p.id; like.setAttribute("aria-pressed", S.saved.has(p.id));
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
const backRow = (inner) => `<div class="sub"><button type="button" data-act="unlook" aria-label="返回">${icon("back")}</button>${inner}</div>`;
function stockRows(q = "") {
  const shot = new Map(gather("film")), known = new Set(FILMS.map((f) => f.name));
  const all = [...FILMS, ...[...shot.keys()].filter((n) => !known.has(n)).map((n) => ({ name: n }))].filter((f) => f.name.toLowerCase().includes(q));
  all.sort((a, b) => (shot.get(b.name)?.length ?? 0) - (shot.get(a.name)?.length ?? 0));
  return all.map((f) => { const pics = shot.get(f.name) ?? []; return `<button type="button" data-act="gear" data-k="film" data-v="${esc(f.name)}"><i style="${pics.length ? `background-image:url('${small(index.get(pics[0]).p)}')` : ""}">${pics.length ? "" : f.iso ?? ""}</i><span><strong>${esc(f.name)}</strong><small>${esc([f.type, pics.length ? `${pics.length} 张样片` : "等第一张样片"].filter(Boolean).join("，"))}</small></span></button>`; });
}
function drawFind() {
  const el = $("find");
  if (looking?.k === "stocks") { el.innerHTML = `${backRow(`<h2>全部胶卷</h2>`)}<div class="stocks">${stockRows().join("")}</div>`; return; }
  if (looking) {
    const list = gather(looking.k).find(([t]) => t === looking.v)?.[1] ?? [], f = looking.k === "film" && FILMS.find((x) => x.name === looking.v);
    lists.find = list;
    el.innerHTML = backRow(`<div><h2>${esc(looking.v)}</h2><p class="quiet">${GEAR[looking.k]}，${list.length} 张照片</p></div>`) +
      (f ? `<div class="facts"><span>ISO ${f.iso}</span><span>${f.type}</span><span>${f.process} 冲洗</span></div>` : "") +
      (list.length ? grid(list, "find") : `<div class="empty"><p>还没有人用它发过照片。你来发第一张样片？</p><button type="button" class="main" data-act="post" data-film="${esc(looking.v)}">发胶片</button></div>`);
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
    const films = stockRows(q), people = [...S.people.values()].filter((x) => x.name?.toLowerCase().includes(q));
    lists.find = list;
    out.innerHTML = (people.length ? `<div class="stocks">${people.map((x) => `<button type="button" data-act="person" data-id="${esc(x.id)}">${faceHTML(x.id)}<span><strong>${esc(x.name)}</strong><small>${esc(x.bio)}</small></span></button>`).join("")}</div>` : "") +
      (films.length ? `<div class="stocks">${films.join("")}</div>` : "") + (list.length ? grid(list, "find") : "") ||
      `<p class="empty">没有找到“${esc(words.trim())}”。换个词试试，比如胶卷型号或城市。</p>`;
    faces(out);
    return;
  }
  out.innerHTML = `<h2 class="shelf-h">胶卷 <button type="button" class="all" data-act="stocks">全部 ${FILMS.length} 种</button></h2><div class="stocks">${stockRows().slice(0, 4).join("")}</div>` + ["cam", "place", "lens"].map((k) => {
    const g = gather(k);
    return g.length ? `<h2 class="shelf-h">${GEAR[k]}</h2><div class="shelf">${g.map(([v, list]) => { const pic = brightest(list); return `<button type="button" data-act="gear" data-k="${k}" data-v="${esc(v)}"><img src="${small(index.get(pic).p)}" alt="" loading="lazy"><strong>${esc(v)}</strong><span>${list.length} 张</span></button>`; }).join("")}</div>` : "";
  }).join("");
}

// ---------- exhibitions ----------
const posters = (all) => `<div class="shows">${all.map((s) => `<div><button type="button" class="poster" data-act="enter" data-id="${esc(s.id)}"><img src="${large(index.get(s.ids[0]).p)}" alt="" loading="lazy"><p><strong>${esc(s.name)}</strong>${esc(name(s.by))}，${s.ids.length} 件作品</p></button>${Store.editable(s) ? `<button type="button" class="plain" data-act="curate" data-id="${esc(s.id)}">改布置</button>` : ""}</div>`).join("")}</div>`;
const showing = () => Store.shows().map((s) => ({ ...s, ids: has(s.ids ?? []) })).filter((s) => s.ids.length);
function drawShows() {
  $("shows").innerHTML = `<div class="bar"><h2>展览</h2><button type="button" class="plain" data-act="curate">办展</button></div>${posters(showing())}`;
}

// ---------- profiles ----------
const pages = { mine: "work", person: "work" };
let whose = null;
const count = (n, t) => `<div><dt>${t}</dt><dd>${n}</dd></div>`;
function profile(where, sets, shows, { id, who, stats, action, tabs, none }) {
  const all = { work: ids(sets.filter((s) => s.kind !== "daily")), daily: ids(sets.filter((s) => s.kind === "daily")), saved: has([...S.saved]).reverse() };
  const now = pages[where];
  lists[where] = all[now] ?? [];
  return `<div class="me"><div>${faceHTML(id ?? "")}<dl>${stats}</dl></div><h2>${esc(who?.name || "还没有名字")}</h2><p>${esc(who?.bio || "")}</p>${action}</div>
    <div class="pick-tab" style="grid-template-columns:repeat(${Object.keys(tabs).length},1fr)">${Object.entries(tabs).map(([k, t]) => `<button type="button" data-act="pageTab" data-w="${where}" data-v="${k}" aria-pressed="${now === k}">${t}</button>`).join("")}</div>` +
    (now === "shows" ? (shows.length ? posters(shows) : `<div class="empty"><p>${none.shows}</p></div>`) : all[now].length ? grid(all[now], where) : `<div class="empty"><p>${none[now]}</p></div>`);
}
function drawMine() {
  const sets = Store.sets().filter(Store.mine), shows = showing().filter(Store.mine), own = S.people.get(S.me);
  $("mine").innerHTML = profile("mine", sets, shows, {
    id: myFace(), who: own?.name ? own : S.owner ? SEED.person : own,
    stats: count(ids(sets).length, "照片") + count(shows.length, "展览") + count(S.following.size, "关注"),
    action: Store.canHang() ? `<button type="button" class="plain" data-act="me">编辑资料</button>` : S.status === "loading" ? "" : `<p class="quiet">现在只能看。登录并获得编辑权限后就能发布。</p>`,
    tabs: { work: "作品", daily: "日常", shows: "展览", saved: "收藏" },
    none: { work: "发一组作品，这里就是你的主页。", daily: "随手拍的发到日常，会一直留在这里。", shows: "挑几张照片，就能办一个展。", saved: "看到喜欢的点红心，就收进这里，只有你看得到。" },
  });
}
const followButton = (id) => (id === S.me || (S.owner && id === SEED.person.id) ? "" : `<button type="button" class="follow" data-act="follow" data-id="${esc(id)}" aria-pressed="${S.following.has(id)}">${S.following.has(id) ? "已关注" : "关注"}</button>`);
function drawPerson() {
  const sets = open().filter((s) => s.by === whose), shows = showing().filter((s) => s.by === whose);
  $("person").innerHTML = backRow("") + profile("person", sets, shows, {
    id: whose, who: Store.person(whose), stats: count(ids(sets).length, "照片") + count(shows.length, "展览") + count(sets.length, "组图"),
    action: followButton(whose), tabs: { work: "作品", daily: "日常", shows: "展览" },
    none: { work: "还没有发过作品。", daily: "还没有发过日常。", shows: "还没有办过展。" },
  });
}

const PAGES = { home: drawHome, find: drawFind, shows: drawShows, mine: drawMine, person: drawPerson };
let tab = "home", trail = [];
const myFace = () => (S.owner && !Store.sets().some((s) => s.by === S.me) ? SEED.person.id : S.me);
function draw() {
  index = new Map(Store.sets().flatMap((set) => (set.photos ?? []).map((p) => [p.id, { p, set }])));
  PAGES[tab]();
  faces($(tab));
  face($("tab-face"), myFace());
}
function go(t, y = 0) {
  tab = PAGES[t] ? t : "home";
  for (const k in PAGES) $(k).hidden = k !== tab;
  for (const b of document.querySelectorAll("[data-tab]")) b.dataset.tab === tab ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current");
  draw();
  scrollTo(0, y);
}
// Opening a person or a piece of gear remembers where you were.
function visit(t, change) { trail.push({ tab, looking, whose, y: scrollY }); change(); if (t === "find") $("find").innerHTML = ""; go(t); }
function goBack() { const b = trail.pop() ?? { tab: "home", looking: null, whose, y: 0 }; looking = b.looking; whose = b.whose; $("find").innerHTML = ""; go(b.tab, b.y); }

// ---------- overlays ----------
const back = [], layers = ["room", "photo", "story"];
function cover(el) { back.push(document.activeElement); $("app").inert = true; for (const l of layers) if ($(l) !== el) $(l).inert = true; el.hidden = false; el.inert = false; el.focus({ preventScroll: true }); document.body.style.overflow = "hidden"; }
function uncover(el) {
  el.hidden = true;
  const top = layers.map($).filter((l) => !l.hidden).pop();
  if (top) top.inert = false; else { $("app").inert = false; document.body.style.overflow = ""; }
  back.pop()?.focus?.({ preventScroll: true });
}
function closeAll() { if (!$("photo").hidden) shut(true); if (!$("story").hidden) endStory(true); if (inRoom) leave(); }

// A photo grows out of its thumbnail and shrinks back into it.
const ease = "cubic-bezier(0.2, 0.75, 0.2, 1)";
function fitted(p) { const W = innerWidth, H = innerHeight, w = Math.min(W, H * ratio(p)); return { left: (W - w) / 2, top: (H - w / ratio(p)) / 2, width: w, height: w / ratio(p) }; }
const px = (r, radius = 0) => ({ left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, borderRadius: `${radius}px` });
const inView = (r) => r && r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
function fly(src, a, b, ra, rb, done) {
  const img = Object.assign(new Image(), { src, className: "flyer", alt: "" });
  document.body.append(img);
  const run = img.animate([px(a, ra), px(b, rb)], { duration: 300, easing: ease, fill: "forwards" });
  run.onfinish = run.oncancel = () => { done(); requestAnimationFrame(() => img.remove()); };
}

// ---------- one photo ----------
const P = { ids: [], i: 0 }, ph = $("photo"), scroller = ph.querySelector(".p-scroll"), hero = ph.querySelector(".p-hero"), screens = ph.querySelector(".screens");
function view(list, i, from) {
  P.ids = has(list); P.i = i;
  if (!P.ids[i]) return;
  const { p } = index.get(P.ids[i]), r = from?.getBoundingClientRect();
  screens.innerHTML = P.ids.map((id, k) => `<div data-id="${esc(id)}"><img class="glow" src="${small(index.get(id).p)}" alt="" loading="lazy"><img class="fit" ${Math.abs(k - i) < 2 ? "" : 'loading="lazy"'} src="${large(index.get(id).p)}" alt="${esc(caption(index.get(id).p, index.get(id).set))}"></div>`).join("");
  const settle = () => { scroller.scrollTop = 0; screens.scrollLeft = i * screens.clientWidth; tell(true); };
  if (inView(r) && !calm.matches) {
    ph.style.visibility = "hidden"; cover(ph); settle();
    const veil = Object.assign(document.createElement("div"), { className: "veil" }); document.body.append(veil);
    veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, fill: "forwards" });
    fly(from.currentSrc || small(p), r, fitted(p), 0, 0, () => { ph.style.visibility = ""; veil.remove(); });
  } else { cover(ph); settle(); }
}
function tell(force) {
  const i = Math.max(0, Math.min(P.ids.length - 1, Math.round(screens.scrollLeft / (screens.clientWidth || 1))));
  if (!force && i === P.i) return;
  if (!force) P.i = i;
  const id = P.ids[P.i], { p, set } = index.get(id);
  $("p-t").textContent = caption(p, set) || "无题";
  $("p-s").textContent = [name(set.by), stock(set) || p.cam].filter(Boolean).join("，");
  $("p-n").textContent = P.ids.length > 1 ? `${P.i + 1}/${P.ids.length}` : ""; $("p-n").hidden = P.ids.length < 2;
  $("p-like").setAttribute("aria-pressed", S.saved.has(id));
  $("p-prev").hidden = P.i === 0; $("p-next").hidden = P.i === P.ids.length - 1;
  about(id);
}
let noteKey = "";
function about(id) {
  const { p, set } = index.get(id), kit = stock(set) ? "film" : p.cam ? "cam" : "place";
  const row = (k, t, link) => (!t ? "" : link ? `<button type="button" data-act="gear" data-k="${link}" data-v="${esc(t)}"><span>${k}</span><b>${esc(t)}</b>${icon("next")}</button>` : `<div><span>${k}</span><b>${esc(t)}</b></div>`);
  $("p-about").innerHTML = `<div class="by"><button type="button" data-act="person" data-id="${esc(set.by)}">${faceHTML(set.by)}<span>${esc(name(set.by))}</span></button>${followButton(set.by)}</div>
    <h2>${esc(caption(p, set) || "无题")}</h2><p class="quiet">${esc([p.t && set.title !== p.t ? set.title : "", day(set.date)].filter(Boolean).join("，"))}</p>
    <div class="spec">${row("胶卷", stock(set), set.film ? "film" : "")}${row("画幅", set.format)}${row("相机", p.cam, "cam")}${row("镜头", p.lens, "lens")}${row("曝光", p.exp)}${row("地点", set.place, "place")}</div>
    ${set.lab || set.push ? `<div class="spec">${row("冲扫", set.lab)}${row("迫冲", set.push)}</div>` : ""}
    ${Store.editable(set) ? `<div class="row"><button type="button" class="plain" data-act="edit-set">修改</button><button type="button" class="warn" data-act="drop-set">删除这一组</button></div>` : ""}`;
  const value = valueOf(kit, p, set), like = spread((gather(kit).find(([t]) => t === value)?.[1] ?? []).filter((x) => !set.photos.some((y) => y.id === x)), 9);
  lists.related = like;
  $("p-more-like").innerHTML = like.length ? `<h3>${{ film: "同一种胶卷", cam: "同一台相机", place: "同一个地方" }[kit]}</h3>${grid(like, "related")}` : "";
  noteKey = key(set); $("n-msg").textContent = ""; drawNotes(); faces($("p-about"));
}
function shut(now) {
  const id = P.ids[P.i], { p } = index.get(id) ?? {}, atTop = scroller.scrollTop < 40;
  const page = !$("room").hidden ? $("room") : $(tab), slot = [...page.querySelectorAll("[data-id]")].find((b) => b.dataset.id === id && b.querySelector("img"));
  slot?.closest(".slides")?.scrollTo({ left: slot.offsetLeft - slot.parentElement.offsetLeft, behavior: "instant" });
  const r = slot?.querySelector("img").getBoundingClientRect(), start = screens.children[P.i]?.getBoundingClientRect();
  const finish = () => { hero.style.transform = ""; ph.style.removeProperty("--dim"); screens.innerHTML = ""; if ($("room").hidden) draw(); };
  if (now === true || calm.matches || !p || !atTop || !inView(r)) { uncover(ph); return finish(); }
  const k = start.width / innerWidth, f = fitted(p);
  const a = { left: start.left + f.left * k, top: start.top + f.top * k, width: f.width * k, height: f.height * k };
  uncover(ph); finish();
  fly(large(p), a, r, 0, 0, () => {});
}
screens.addEventListener("scroll", () => tell(false), { passive: true });
const turn = (d) => screens.scrollTo({ left: (P.i + d) * screens.clientWidth, behavior: calm.matches ? "auto" : "smooth" });
$("p-prev").onclick = () => turn(-1); $("p-next").onclick = () => turn(1); $("p-close").onclick = () => shut();
$("p-down").onclick = () => scroller.scrollTo({ top: innerHeight * 0.72, behavior: calm.matches ? "auto" : "smooth" });
$("p-like").onclick = () => $("p-like").setAttribute("aria-pressed", Store.save(P.ids[P.i]));
{ // Pull down to put the photo back.
  let y0 = null, x0, dy = 0;
  hero.addEventListener("touchstart", (e) => { y0 = e.touches.length === 1 && scroller.scrollTop <= 0 ? e.touches[0].clientY : null; x0 = e.touches[0].clientX; dy = 0; }, { passive: true });
  hero.addEventListener("touchmove", (e) => {
    if (y0 === null) return;
    const y = e.touches[0].clientY - y0, x = e.touches[0].clientX - x0;
    if (!dy && (y < 8 || Math.abs(x) > y)) { if (Math.abs(x) > 8 || y < -8) y0 = null; return; }
    e.preventDefault(); dy = Math.max(1, y);
    hero.style.transform = `translate(${x * 0.6}px, ${dy}px) scale(${Math.max(0.6, 1 - dy / 1100)})`;
    ph.style.setProperty("--dim", Math.max(0, 1 - dy / 420)); ph.classList.add("pulled");
  }, { passive: false });
  const end = () => {
    if (!dy) return;
    ph.classList.remove("pulled");
    if (dy > 110) shut(); else { hero.animate([{ transform: hero.style.transform }, { transform: "none" }], { duration: 220, easing: ease }); hero.style.transform = ""; ph.style.removeProperty("--dim"); }
    dy = 0; y0 = null;
  };
  hero.addEventListener("touchend", end); hero.addEventListener("touchcancel", end);
}

// ---------- comments and news ----------
function drawNotes() {
  const all = Store.notes(noteKey);
  $("n-list").innerHTML = all.length ? all.map((n) => `<div class="note">${faceHTML(n.by)}<p><strong>${esc(name(n.by))}</strong>${esc(n.text)}</p>${Store.editable(n) ? `<button type="button" data-act="drop-note" data-id="${esc(n.id)}">删除</button>` : ""}</div>`).join("") : `<p class="quiet">还没有留言，来说第一句。</p>`;
  faces($("n-list"));
}
$("n-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = $("n-text").value.trim();
  if (!text) return;
  if (!Store.canHang()) { $("n-msg").textContent = readOnly(); return; }
  try { await named(); await Store.addNote(noteKey, text); $("n-text").value = ""; $("n-msg").textContent = ""; drawNotes(); } catch (err) { $("n-msg").textContent = why(err); }
});
const news = () => { const mine = new Map(Store.sets().filter(Store.mine).map((s) => [key(s), s])); return Store.allNotes().filter((n) => n.by !== S.me && mine.has(n.on)).map((n) => ({ ...n, set: mine.get(n.on) })); };
$("open-news").onclick = () => {
  const all = news();
  $("w-list").innerHTML = all.length ? all.map((n) => `<button type="button" class="news" data-act="news" data-id="${esc(n.set.photos[0].id)}">${faceHTML(n.by)}<p><strong>${esc(name(n.by))}</strong> 留言：${esc(n.text)}</p><img src="${small(n.set.photos[0])}" alt=""></button>`).join("") : `<div class="empty"><p>有人给你的照片留言时，会出现在这里。</p></div>`;
  faces($("w-list")); local.set("newsAt", Date.now()); $("open-news").classList.remove("dot"); $("news").showModal();
};

// ---------- dailies ----------
const T = { sets: [], n: 0, i: 0, auto: true }, st = $("story"), frame = st.querySelector(".frame"), ghost = st.querySelector(".ghost"), sImg = $("s-img");
const sNow = () => T.sets[T.n].photos[T.i];
const bubble = () => [...document.querySelectorAll("#home .dailies [data-key]")].find((b) => b.dataset.key === key(T.sets[T.n]))?.querySelector("img")?.getBoundingClientRect();
function playStory(sets, n, i = 0) {
  T.sets = sets; T.n = n; T.i = i; T.auto = true;
  cover(st); segments(); tellStory();
  const r = bubble();
  if (inView(r) && !calm.matches) frame.animate([{ clipPath: `circle(${r.width / 2}px at ${r.left + r.width / 2}px ${r.top + r.height / 2}px)` }, { clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${r.left + r.width / 2}px ${r.top + r.height / 2}px)` }], { duration: 380, easing: "cubic-bezier(0.4, 0, 0.2, 1)" });
}
function segments() {
  const s = T.sets[T.n];
  $("s-bars").innerHTML = s.photos.map(() => "<i></i>").join("");
  if (!seen.has(key(s))) { seen.add(key(s)); local.set("seen", [...seen]); }
}
function tellStory() {
  const set = T.sets[T.n], p = sNow(), auto = T.auto && !calm.matches;
  st.classList.toggle("auto", auto); st.classList.add("loading");
  sImg.onload = sImg.onerror = () => st.classList.remove("loading");
  sImg.src = large(p); sImg.alt = caption(p, set); frame.querySelector(".glow").src = small(p);
  if (sImg.complete) st.classList.remove("loading");
  face($("s-face"), set.by);
  $("s-name").textContent = name(set.by); $("s-sub").textContent = [set.place, day(set.date)].filter(Boolean).join("，");
  $("s-title").textContent = caption(p, set); $("s-gear").textContent = [stock(set), p.cam].filter(Boolean).join("，");
  $("s-play").hidden = calm.matches; $("s-play").innerHTML = icon(auto ? "pause" : "play"); $("s-play").setAttribute("aria-label", auto ? "暂停" : "播放");
  $("s-like").setAttribute("aria-pressed", S.saved.has(p.id));
  [...$("s-bars").children].forEach((b, k) => { b.className = k < T.i ? "done" : ""; if (k === T.i) { void b.offsetWidth; b.className = "now"; } });
  const next = set.photos[T.i + 1] ?? T.sets[T.n + 1]?.photos[0];
  if (next) new Image().src = large(next);
}
function step(d) {
  const i = T.i + d;
  if (i >= 0 && i < T.sets[T.n].photos.length) { T.i = i; return tellStory(); }
  if (!T.sets[T.n + d]) return d > 0 ? endStory() : tellStory();
  slide(d);
}
function peek(d) {
  const p = T.sets[T.n + d]?.photos[0];
  ghost.style.visibility = p ? "visible" : "hidden";
  if (p && ghost.dataset.id !== p.id) { ghost.dataset.id = p.id; ghost.children[0].src = small(p); ghost.children[1].src = large(p); }
  return !!p;
}
// Slide to the next person's set, from wherever the finger let go.
function slide(d, from = 0) {
  if (!peek(d)) return snap(from);
  const W = innerWidth, o = { duration: calm.matches ? 0 : 260, easing: ease };
  st.classList.add("paused");
  ghost.animate([{ transform: `translateX(${d * W + from}px)` }, { transform: "none" }], o);
  frame.animate([{ transform: `translateX(${from}px)` }, { transform: `translateX(${-d * W}px)` }], o).onfinish = () => {
    T.n += d; T.i = 0; frame.style.transform = ""; st.classList.remove("paused"); segments(); tellStory();
    requestAnimationFrame(() => { ghost.style.visibility = "hidden"; ghost.style.transform = ""; });
  };
}
function snap(from) { ghost.style.visibility = "hidden"; if (from) frame.animate([{ transform: `translateX(${from}px)` }, { transform: "none" }], { duration: 200, easing: ease }); frame.style.transform = ""; }
function endStory(now) {
  const was = frame.style.transform || "none", r = $("room").hidden && tab === "home" ? bubble() : null;
  const done = () => { frame.style.transform = ""; st.classList.remove("held", "paused"); ghost.style.visibility = "hidden"; uncover(st); if (now !== true) draw(); };
  st.classList.add("paused");
  if (now === true || calm.matches) return done();
  const to = inView(r) ? `translate(${r.left + r.width / 2 - innerWidth / 2}px, ${r.top + r.height / 2 - innerHeight / 2}px) scale(0.06)` : `translateY(${innerHeight}px)`;
  frame.animate([{ transform: was, opacity: 1 }, { transform: to, opacity: 0.2 }], { duration: 240, easing: "cubic-bezier(0.4, 0, 0.6, 1)" }).onfinish = done;
}
{ // Tap to turn, hold to pause, drag sideways for the next set, drag down to leave.
  let from = null, hold;
  st.addEventListener("pointerdown", (e) => {
    if (e.button || e.target.closest("button")) return;
    from = { x: e.clientX, y: e.clientY, axis: "" }; st.setPointerCapture(e.pointerId); st.classList.add("paused");
    hold = setTimeout(() => { if (from && !from.axis) { from.held = true; st.classList.add("held"); } }, 220);
  });
  st.addEventListener("pointermove", (e) => {
    if (!from) return;
    const dx = e.clientX - from.x, dy = e.clientY - from.y;
    if (!from.axis) { if (Math.hypot(dx, dy) < 10) return; clearTimeout(hold); from.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y"; }
    if (from.axis === "x") {
      const d = dx < 0 ? 1 : -1, there = peek(d), x = there ? dx : dx * 0.25;
      frame.style.transform = `translateX(${x}px)`; ghost.style.transform = `translateX(${d * innerWidth + x}px)`;
    } else if (dy > 0) frame.style.transform = `translateY(${dy}px) scale(${Math.max(0.7, 1 - dy / 1400)})`;
  });
  const up = (e) => {
    clearTimeout(hold);
    if (!from) return;
    const f = from, dx = e.clientX - f.x, dy = e.clientY - f.y;
    from = null; st.classList.remove("held", "paused");
    if (e.type === "pointercancel") return snap(f.axis === "x" ? dx : 0);
    if (f.axis === "x") { const d = dx < 0 ? 1 : -1; return Math.abs(dx) > 60 && T.sets[T.n + d] ? slide(d, dx) : snap(dx * (T.sets[T.n + d] ? 1 : 0.25)); }
    if (f.axis === "y") { if (dy > 100) return endStory(); if (dy < -60) { frame.style.transform = ""; return more(); } frame.animate([{ transform: frame.style.transform || "none" }, { transform: "none" }], { duration: 200, easing: ease }); frame.style.transform = ""; return; }
    if (!f.held) step(e.clientX < innerWidth * 0.33 ? -1 : 1);
  };
  st.addEventListener("pointerup", up); st.addEventListener("pointercancel", up);
  st.addEventListener("contextmenu", (e) => e.preventDefault());
}
// Details live on the photo page, opened on top and scrolled to its text.
function more() { const s = T.sets[T.n]; st.classList.add("paused"); view(s.photos.map((p) => p.id), T.i); requestAnimationFrame(() => scroller.scrollTo({ top: innerHeight * 0.72 })); }
$("s-bars").addEventListener("animationend", () => step(1));
$("s-prev").onclick = () => step(-1); $("s-next").onclick = () => step(1); $("s-close").onclick = () => endStory(); $("s-more").onclick = more;
$("s-play").onclick = () => { T.auto = !T.auto; tellStory(); };
$("s-like").onclick = () => $("s-like").setAttribute("aria-pressed", Store.save(sNow().id));
$("s-person").onclick = () => { const id = T.sets[T.n].by; endStory(true); visit("person", () => { whose = id; pages.person = "work"; }); };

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
    return `<div class="piece"><button type="button" data-act="piece" data-i="${i}" data-id="${esc(id)}" aria-label="全屏看：${esc(caption(p, set))}"><img src="${large(p)}" width="${z.w}" height="${z.h}" alt="${esc(caption(p, set))}" ${i > 2 ? 'loading="lazy"' : ""}></button>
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

const FIELDS = { title: "p-title", place: "p-place", date: "p-date", film: "p-film", format: "p-format", push: "p-push", lab: "p-lab" };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
let picked = [], editing = null, busy = false;
const radio = (n) => document.querySelector(`[name="${n}"]:checked`).value;
const setRadio = (n, x) => { document.querySelector(`[name="${n}"][value="${x}"]`).checked = true; };
const sync = () => { $("film-only").hidden = radio("medium") !== "film"; };

$("films").innerHTML = FILMS.map((f) => `<option value="${esc(f.name)}">`).join("");
function openPost({ set = null, film = null, kind = "daily" } = {}) {
  if (film === "") film = null;
  if (!Store.canPost()) return toast(readOnly());
  editing = set; picked = [];
  const from = set ?? { date: today(), ...local.get("draft", {}), kind };
  for (const k in FIELDS) $(FIELDS[k]).value = from[k] ?? (k === "format" ? "135" : "");
  $("p-cam").value = set?.photos[0]?.cam ?? from.cam ?? ""; $("p-lens").value = set?.photos[0]?.lens ?? from.lens ?? "";
  setRadio("medium", film ? "film" : from.medium ?? "digital"); setRadio("kind", film ? "work" : from.kind === "daily" ? "daily" : "work"); sync();
  if (film && film !== "1") $("p-film").value = film;
  $("p-private").checked = !!set?.hidden;
  $("p-more").open = !!(film || set);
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
    if ($("p-private").checked) { pages.mine = kind; go("mine"); } else go("home");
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
const pic = (b) => b.querySelector("img");
const ACTS = {
  daily: (b) => playStory(lists.daily, +b.dataset.n),
  feed: (b, e) => {
    const list = lists.feed[b.dataset.n].photos.map((p) => p.id), i = +b.dataset.i;
    if (!e.detail) return view(list, i, pic(b)); // keyboard
    if (tapped) { clearTimeout(tapped); tapped = null; return likeCard(b.closest(".card")); }
    tapped = setTimeout(() => { tapped = null; view(list, i, pic(b)); }, 220);
  },
  find: (b) => view(lists.find, +b.dataset.i, pic(b)),
  mine: (b) => view(lists.mine, +b.dataset.i, pic(b)),
  person: (b) => { if (b.closest(".grid")) return view(lists.person, +b.dataset.i, pic(b)); const { id } = b.dataset; closeAll(); visit("person", () => { whose = id; pages.person = "work"; }); },
  related: (b) => { const l = lists.related; view(l, +b.dataset.i); },
  piece: (b) => view(inRoom.ids, +b.dataset.i, pic(b)),
  news: (b) => { $("news").close(); view([b.dataset.id], 0); },
  like: (b) => b.setAttribute("aria-pressed", Store.save(b.dataset.id)),
  follow: (b) => { const on = Store.follow(b.dataset.id); b.setAttribute("aria-pressed", on); b.textContent = on ? "已关注" : "关注"; },
  feedOf: (b) => { feedOf = b.dataset.v; draw(); },
  "drop-note": async (b) => { try { await Store.dropNote({ id: b.dataset.id }); drawNotes(); } catch (err) { $("n-msg").textContent = why(err); } },
  gear: (b) => { const { k, v } = b.dataset; closeAll(); visit("find", () => { looking = { k, v }; }); },
  stocks: () => visit("find", () => { looking = { k: "stocks" }; }),
  unlook: goBack,
  pageTab: (b) => { pages[b.dataset.w] = b.dataset.v; draw(); },
  enter: (b) => enter(b.dataset.id),
  leave,
  post: (b) => openPost({ film: b.dataset.film ?? "", kind: b.dataset.kind }),
  curate: (b) => openCurate(b.dataset.id),
  me: openMe,
  hang: (b) => { const id = b.dataset.id, n = hanging.ids.indexOf(id); n >= 0 ? hanging.ids.splice(n, 1) : hanging.ids.push(id); numbers(); },
  "edit-set": () => { const { set } = index.get(P.ids[P.i]); closeAll(); openPost({ set }); },
  "drop-set": (b) => twice(b, "再点一次删除", async () => { const { set } = index.get(P.ids[P.i]); closeAll(); await Store.deleteSet(set); toast("删除了"); }),
};
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-tab]"), b = e.target.closest("[data-act]");
  if (t) { trail = []; looking = null; $("find").innerHTML = ""; history.replaceState(null, "", `#${t.dataset.tab}`); go(t.dataset.tab); }
  else if (b) ACTS[b.dataset.act](b, e);
});
$("open-post").onclick = () => openPost();
document.addEventListener("keydown", (e) => {
  if (document.querySelector("dialog[open]") || e.target.matches("input, textarea, select")) return;
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!ph.hidden) { if (d) { e.preventDefault(); turn(d); } else if (e.key === "Escape") shut(); }
  else if (!st.hidden) {
    if (d) step(d); else if (e.key === "Escape") endStory();
    else if (e.key === " " && !e.target.closest("button")) { e.preventDefault(); $("s-play").click(); }
  } else if (inRoom) {
    if (e.key === "Escape") leave();
    else if (e.key.startsWith("Arrow")) { e.preventDefault(); walk.scrollBy({ left: innerWidth * (/Left|Up/.test(e.key) ? -0.7 : 0.7), behavior: calm.matches ? "auto" : "smooth" }); }
  }
});
// An exhibition has its own address: #show-<id>
function route() {
  const h = location.hash.slice(1), m = /^show-([a-z0-9-]+)$/.exec(h);
  if (m) { if (inRoom?.id !== m[1]) { if (inRoom) leave(); go("shows"); route.want = enter(m[1]) ? null : m[1]; } }
  else { if (inRoom) leave(); go(h && h !== "person" ? h : "home"); }
}
addEventListener("hashchange", route);
draw(); route();
Store.start(() => { if (ph.hidden && st.hidden) draw(); else if (!ph.hidden) drawNotes(); if (route.want && enter(route.want)) route.want = null; });
