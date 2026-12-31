'use strict';
/* Той самий інтерфейс, що в Lethe всередині Claude, але сховище — папка на диску */
{
const L = window.lethe, cols = new Map(), subs = new Set(), split = p => { const i = p.lastIndexOf('/'); return [p.slice(0, i), p.slice(i + 1)] };
const col = c => { let m = cols.get(c); if (!m) cols.set(c, m = new Map()); return m };
const put = (p, d) => { const [c, id] = split(p); if (d === null) col(c).delete(id); else col(c).set(id, Object.freeze(d)); return c };
const snap = c => { const docs = [...col(c)].sort((a, b) => a[0] < b[0] ? -1 : 1).map(([id, v]) => ({ id, exists: true, data: () => v })); return { docs, empty: !docs.length, size: docs.length, metadata: { fromCache: false } } };
const err = e => { const m = String(e?.message || e), c = ['invalid_argument', 'invalid_request', 'unsupported_type'].find(k => m.includes(k)); return { code: c || (/ENOSPC/.test(m) ? 'quota_or_state' : 'failed'), message: m } };
const call = async (...a) => { try { return await L.call(...a) } catch (e) { throw err(e) } };
let first; const boot = L.call('all').then(r => { first = r; r.docs.forEach(([p, d]) => put(p, d)); return r });
const early = []; let live = false; boot.then(() => { live = true; early.forEach(f => f()); early.length = 0 });
L.on((k, v) => { const f = () => { if (k === 'docs') { const ch = new Set(v.map(([p, d]) => put(p, d))); subs.forEach(s => ch.has(s.c) && s.f()) } if (k === 'files') dispatchEvent(new CustomEvent('lethe-files', { detail: v })); if (k === 'state') dispatchEvent(new CustomEvent('lethe-state', { detail: v })); if (k === 'saved') dispatchEvent(new CustomEvent('lethe-saved', { detail: v })); if (k === 'edited') dispatchEvent(new CustomEvent('lethe-edited', { detail: v })); if (k === 'job') dispatchEvent(new CustomEvent('lethe-job', { detail: v })); if (k === 'dir') dispatchEvent(new CustomEvent('lethe-dir', { detail: v })); if (k === 'save') dispatchEvent(new CustomEvent('lethe-save', { detail: v })); if (k === 'open') dispatchEvent(new CustomEvent('lethe-open', { detail: v })) }; live ? f() : early.push(f) });
const db = {
  doc: p => ({ set: d => call('write', p, 'set', d), update: d => call('write', p, 'update', d), delete: () => call('write', p, 'delete') }), has: p => { const [c, id] = split(p); return col(c).has(id) },
  collection: c => ({ get: async () => (await boot, snap(c)), onSnapshot(cb) { const s = { c, f: () => cb(snap(c)) }; boot.then(() => { subs.add(s); if (!s.off) s.f() }); return () => { s.off = true; subs.delete(s) } } })
};
const assets = {
  async upload(b, o = {}) { const type = o.type || b.type, name = o.name || b.name || '', src = b instanceof File ? L.pathFor(b) : ''; const r = b._dir ? await call('takeDir', ...b._dir, { type, name }) : src ? await call('take', src, { type, name }) : await call('put', new Uint8Array(await b.arrayBuffer()), { type, name }); return { ...r, url: (L.base || '/') + '_blob/' + r.id } },
  delete: id => call('remove', id), list: async () => { const u = await call('usage'); return { assets: [], usage: u } }
};
const desktop = { window: { getOptions: async () => { await boot; return { options: {}, applied: { alwaysOnTop: first.pin } } }, setOptions: async o => { await call('onTop', !!o.alwaysOnTop); return { applied: 'now' } } } };
const downloads = { save: async () => { throw { code: 'unavailable' } } };
window.claude = { use: async n => { await boot; return { db, assets, desktop: L.web ? null : desktop, downloads, user: { can: async () => !L.view } }[n] || null } };
window.DESK = { call, get view() { return L.view || null }, src: L.src, want: L.want, pathFor: L.pathFor, web: !!L.web, base: L.base || '/', drag: L.drag, dragDir: L.dragDir, has: db.has, get: p => { const [c, id] = split(p); return col(c).get(id) }, items: function* () { for (const [c, m] of cols) { const b = /^boards\/(.+)\/items$/.exec(c)?.[1]; if (b) for (const [id, d] of m) yield [b, id, d] } }, opened: boot.then(r => r.open) };
}
