// Data layer. The page only talks to Store, so moving to another backend means
// rewriting this file and nothing else.
//   people/<uid>              { name, bio }
//   people/<uid>/sets/<id>    a public set of photos
//   people/<uid>/shows/<id>   an exhibition
//   data/users/<uid>/...      circled photos and private sets, readable only by that person
const Store = (() => {
  const S = {
    status: "loading", // loading | ready | offline
    me: null, owner: false, canWrite: null,
    people: new Map([[SEED.person.id, SEED.person]]),
    circled: new Set(),
  };
  const seedSets = SEED.sets.map((s) => ({ ...s, by: SEED.person.id }));
  const seedShows = SEED.shows.map((s) => ({ ...s, by: SEED.person.id }));
  const sets = new Map(), shows = new Map(), priv = new Map(), watching = new Set();
  let db, assets, user, onChange = () => {};
  let circledLoaded = false, circledTail = Promise.resolve();
  const early = new Map(); // circles made before the saved list arrived

  const local = {
    get(k, d) { try { return JSON.parse(localStorage.getItem("kpt." + k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem("kpt." + k, JSON.stringify(v)); } catch { /* private mode */ } },
  };
  S.circled = new Set(local.get("circled", []));

  let queued = false;
  const changed = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; onChange(); });
  };
  const list = (v) => (Array.isArray(v) ? v : []);
  const fail = (e) => { if (e?.code === "revoked" || e?.code === "not_granted") { S.status = "offline"; changed(); } };

  function watchPerson(id) {
    if (watching.has(id) || watching.size >= 28) return; // 64 listeners per page at most
    watching.add(id);
    const follow = (name, into) => db.collection(`people/${id}/${name}`).onSnapshot((snap) => {
      for (const [k, v] of into) if (v.by === id) into.delete(k);
      for (const d of snap.docs) into.set(`${id}/${d.id}`, { ...d.data(), id: d.id, by: id });
      changed();
    }, fail);
    follow("sets", sets);
    follow("shows", shows);
  }

  async function start(cb) {
    onChange = cb;
    const use = window.claude?.use;
    if (!use) { S.status = "offline"; return changed(); }
    const slow = setTimeout(() => { if (S.status === "loading") { S.status = "offline"; changed(); } }, 10000);
    [db, assets, user] = await Promise.all([use("db"), use("assets"), use("user")].map((p) => Promise.resolve(p).catch(() => null)));
    if (!db) { clearTimeout(slow); S.status = "offline"; return changed(); }
    S.me = (await user?.id?.()) ?? null;
    S.owner = (await user?.isOwner?.()) ?? false;
    S.canWrite = (await user?.can?.("data.write")) ?? null;
    if (S.me) watchPerson(S.me);
    db.collection("people").onSnapshot((snap) => {
      if (!snap.metadata.fromCache) { clearTimeout(slow); S.status = "ready"; }
      for (const d of snap.docs) { S.people.set(d.id, { ...d.data(), id: d.id }); watchPerson(d.id); }
      changed();
    }, (e) => { clearTimeout(slow); S.status = "offline"; fail(e); changed(); });
    if (S.me) {
      db.collection(`data/users/${S.me}`).onSnapshot((snap) => {
        priv.clear();
        for (const d of snap.docs) {
          if (d.id === "circled") S.circled = new Set(list(d.data().ids));
          else if (d.id.startsWith("set-")) priv.set(d.id, { ...d.data(), id: d.id.slice(4), by: S.me, hidden: true });
        }
        for (const [id, on] of early) on ? S.circled.add(id) : S.circled.delete(id);
        if (!snap.metadata.fromCache && !circledLoaded) {
          circledLoaded = true;
          if (early.size) saveCircled();
          early.clear();
        }
        changed();
      }, fail);
    }
  }

  const saveCircled = () => {
    circledTail = circledTail.then(() => db.doc(`data/users/${S.me}/circled`).set({ ids: [...S.circled] })).catch(() => {});
  };

  function circle(id) {
    const on = !S.circled.has(id);
    on ? S.circled.add(id) : S.circled.delete(id);
    if (db && S.me) circledLoaded ? saveCircled() : early.set(id, on);
    else local.set("circled", [...S.circled]);
    changed();
    return on;
  }

  const where = (set) => (set.hidden ? `data/users/${S.me}/set-${set.id}` : `people/${S.me}/sets/${set.id}`);
  const strip = ({ id, by, hidden, ...rest }) => JSON.parse(JSON.stringify(rest));
  const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => "abcdefghijkmnpqrstuvwxyz23456789"[b % 32]).join("");

  return {
    S, local, start, circle, newId,
    canPost: () => !!(db && assets && S.me && S.canWrite !== false),
    canHang: () => !!(db && S.me && S.canWrite !== false),
    mine: (x) => x.by === S.me || (S.owner && x.by === SEED.person.id),
    editable: (x) => x.by === S.me && !!S.me,
    sets: () => [...sets.values(), ...priv.values(), ...seedSets].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)),
    shows: () => [...shows.values(), ...seedShows],
    person: (id) => S.people.get(id) ?? {},
    upload: async (blob) => (await assets.upload(blob)).id,
    async saveSet(set, was) {
      await db.doc(where(set)).set(strip(set));
      if (was && !!was.hidden !== !!set.hidden) await db.doc(where(was)).delete();
    },
    async deleteSet(set) {
      await db.doc(where(set)).delete();
      for (const p of list(set.photos)) for (const a of [p.a, p.s]) if (a) await assets?.delete(a).catch(() => {});
    },
    saveShow: (show) => db.doc(`people/${S.me}/shows/${show.id}`).set(strip(show)),
    deleteShow: (show) => db.doc(`people/${S.me}/shows/${show.id}`).delete(),
    saveMe: (me) => db.doc(`people/${S.me}`).set(me),
  };
})();
