// Data layer. The page only talks to Store, so moving to another backend means
// rewriting this file and nothing else.
//   people/<uid>              { name, bio }
//   people/<uid>/sets/<id>    a public set of photos
//   people/<uid>/shows/<id>   an exhibition
//   people/<uid>/notes/<id>   a comment { on: "<uid>/<set>", text, at }
//   data/users/<uid>/...      saved photos and follows and private sets, readable only by that person
const Store = (() => {
  const S = {
    status: "loading", // loading | ready | offline
    me: null, owner: false, canWrite: null,
    people: new Map([[SEED.person.id, SEED.person]]),
    saved: new Set(), following: new Set(),
  };
  const seedSets = SEED.sets.map((s) => ({ ...s, by: SEED.person.id }));
  const seedShows = SEED.shows.map((s) => ({ ...s, by: SEED.person.id }));
  const sets = new Map(), shows = new Map(), notes = new Map(), priv = new Map(), watching = new Set();
  let db, assets, user, onChange = () => {};
  let savedLoaded = false, savedTail = Promise.resolve();
  const early = new Map(); // saves made before the saved list arrived

  const local = {
    get(k, d) { try { return JSON.parse(localStorage.getItem("kpt." + k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem("kpt." + k, JSON.stringify(v)); } catch { /* private mode */ } },
  };
  S.saved = new Set(local.get("saved", []));
  S.following = new Set(local.get("following", []));

  let queued = false;
  const changed = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; onChange(); });
  };
  const list = (v) => (Array.isArray(v) ? v : []);
  const fail = (e) => { if (e?.code === "revoked" || e?.code === "not_granted") { S.status = "offline"; changed(); } };

  function watchPerson(id) {
    if (watching.has(id) || watching.size >= 20) return; // 64 listeners per page at most
    watching.add(id);
    const follow = (name, into) => db.collection(`people/${id}/${name}`).onSnapshot((snap) => {
      for (const [k, v] of into) if (v.by === id) into.delete(k);
      for (const d of snap.docs) into.set(`${id}/${d.id}`, { ...d.data(), id: d.id, by: id });
      changed();
    }, fail);
    follow("sets", sets);
    follow("shows", shows);
    follow("notes", notes);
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
          if (d.id === "saved") S.saved = new Set(list(d.data().ids));
          else if (d.id === "following") S.following = new Set(list(d.data().ids));
          else if (d.id.startsWith("set-")) priv.set(d.id, { ...d.data(), id: d.id.slice(4), by: S.me, hidden: true });
        }
        for (const [id, on] of early) on ? S.saved.add(id) : S.saved.delete(id);
        if (!snap.metadata.fromCache && !savedLoaded) {
          savedLoaded = true;
          if (early.size) saveSaved();
          early.clear();
        }
        changed();
      }, fail);
    }
  }

  const saveSaved = () => {
    savedTail = savedTail.then(() => db.doc(`data/users/${S.me}/saved`).set({ ids: [...S.saved] })).catch(() => {});
  };

  function save(id) {
    const on = !S.saved.has(id);
    on ? S.saved.add(id) : S.saved.delete(id);
    if (db && S.me) savedLoaded ? saveSaved() : early.set(id, on);
    else local.set("saved", [...S.saved]);
    changed();
    return on;
  }

  function follow(id) {
    const on = !S.following.has(id);
    on ? S.following.add(id) : S.following.delete(id);
    if (db && S.me) savedTail = savedTail.then(() => db.doc(`data/users/${S.me}/following`).set({ ids: [...S.following] })).catch(() => {});
    else local.set("following", [...S.following]);
    changed();
    return on;
  }

  const when = (s) => s.at ?? Date.parse(s.date) ?? 0; // newest post first
  const where = (set) => (set.hidden ? `data/users/${S.me}/set-${set.id}` : `people/${S.me}/sets/${set.id}`);
  const strip = ({ id, by, hidden, ...rest }) => JSON.parse(JSON.stringify(rest));
  const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => "abcdefghijkmnpqrstuvwxyz23456789"[b % 32]).join("");

  return {
    S, local, start, save, follow, newId,
    canPost: () => !!(db && assets && S.me && S.canWrite !== false),
    canHang: () => !!(db && S.me && S.canWrite !== false),
    mine: (x) => x.by === S.me || (S.owner && x.by === SEED.person.id),
    editable: (x) => x.by === S.me && !!S.me,
    sets: () => [...sets.values(), ...priv.values(), ...seedSets].sort((a, b) => when(b) - when(a)),
    shows: () => [...shows.values(), ...seedShows],
    notes: (key) => [...notes.values()].filter((n) => n.on === key).sort((a, b) => a.at - b.at),
    allNotes: () => [...notes.values()].sort((a, b) => b.at - a.at),
    addNote: (on, text) => db.doc(`people/${S.me}/notes/${newId()}`).set({ on, text, at: Date.now() }),
    dropNote: (n) => db.doc(`people/${S.me}/notes/${n.id}`).delete(),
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
