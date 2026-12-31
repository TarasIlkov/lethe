'use strict';
/* Lethe для iPad та браузера: та сама папка Lethe, що й у програмі для Windows і Mac, але через Google Drive API.
   Формат той самий (див. store.js програми): кожен пристрій пише лише свої json, перемагає найновіший запис, null = видалено.
   Надає window.lethe з тими ж командами, що й програма, тому решта інтерфейсу спільна. */
{
const API = 'https://www.googleapis.com/drive/v3/', UP = 'https://www.googleapis.com/upload/drive/v3/files', AUTH = 'https://accounts.google.com/o/oauth2/v2/auth', TOKEN = 'https://oauth2.googleapis.com/token', SCOPE = 'https://www.googleapis.com/auth/drive', DIR = 'application/vnd.google-apps.folder';
const HOME = location.origin + location.pathname.replace(/index\.html$/, '');
const SHARD = /^(nodes|trash|(?:items|ink)-[a-z0-9]{6,40})$/, ID = /^[a-z0-9]{6,40}$/, FILE = /^[a-z0-9][a-z0-9_-]{0,90}\.[a-z0-9]{2,5}$/;
const TYPE = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml', avif: 'image/avif', bmp: 'image/bmp', mp4: 'video/mp4', m4v: 'video/mp4', webm: 'video/webm', mov: 'video/mp4', mkv: 'video/webm', mp3: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/aac', wav: 'audio/wav', flac: 'audio/flac', ogg: 'audio/ogg', opus: 'audio/ogg', oga: 'audio/ogg', ai: 'application/postscript' };
const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif', 'image/webp': 'webp', 'image/svg+xml': 'svg', 'image/avif': 'avif', 'image/bmp': 'bmp', 'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov', 'video/x-matroska': 'mkv', 'audio/mpeg': 'mp3', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/aac': 'aac', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/flac': 'flac', 'audio/x-flac': 'flac', 'audio/ogg': 'ogg' };
const MAP = { а: 'a', б: 'b', в: 'v', г: 'h', ґ: 'g', д: 'd', е: 'e', є: 'ie', ж: 'zh', з: 'z', и: 'y', і: 'i', ї: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ь: '', ю: 'iu', я: 'ia', ы: 'y', э: 'e', ё: 'e', ъ: '' };
const slug = n => [...String(n || '').toLowerCase().normalize('NFC')].map(c => MAP[c] ?? c).join('').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48).replace(/-+$/, '') || 'ref';
const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v), wait = ms => new Promise(r => setTimeout(r, ms)), rnd = n => [...crypto.getRandomValues(new Uint8Array(n))].map(x => x.toString(16).padStart(2, '0')).join('');
const shardOf = p => { const s = String(p).split('/'); if (s.length === 2 && (s[0] === 'nodes' || s[0] === 'trash') && ID.test(s[1])) return s[0]; if (s.length === 4 && s[0] === 'boards' && ID.test(s[1]) && (s[2] === 'items' || s[2] === 'ink') && ID.test(s[3])) return `${s[2]}-${s[1]}`; return null };
const ls = { get: k => { try { return localStorage.getItem('lethe.' + k) } catch { return null } }, set: (k, v) => { try { v === null ? localStorage.removeItem('lethe.' + k) : localStorage.setItem('lethe.' + k, v) } catch { } } };

/* ---------- локальна база: стан дощок, ключ входу, перелік файлів ---------- */
const idb = new Promise((ok, no) => { const r = indexedDB.open('lethe', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error) });
const kv = { get: async k => { const d = await idb; return new Promise((ok, no) => { const r = d.transaction('kv').objectStore('kv').get(k); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error) }) }, set: async (k, v) => { const d = await idb; return new Promise((ok, no) => { const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = ok; t.onerror = () => no(t.error) }) } };

/* ---------- екрани входу ---------- */
let box = null;
function screen(html) { if (!box) { box = document.createElement('div'); box.id = 'gate'; document.body.append(box) } box.innerHTML = `<section><img src="leta-jar.svg" alt="" width="150">${html}<p id="gerr" role="alert"></p></section>`; return box }
const unscreen = () => { box?.remove(); box = null }, gerr = t => { const e = document.querySelector('#gerr'); if (e) e.textContent = t };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

/* ---------- вхід у Google ---------- */
const cid = () => (self.LETHE_CLIENT_ID || ls.get('cid') || '').trim();
let auth = null; // { token, exp, refresh? }
const fresh = () => auth && auth.token && auth.exp - Date.now() > 60000;
async function keep(j) { auth = { token: j.access_token, exp: Date.now() + (+j.expires_in || 3600) * 1000, refresh: j.refresh_token || auth?.refresh || null }; await kv.set('auth', auth) }
async function login(silent) {
  const state = rnd(16), q = new URLSearchParams({ client_id: cid(), redirect_uri: HOME, scope: SCOPE, state, include_granted_scopes: 'false' }); const implicit = ls.get('flow') === 'token'; let ver = '';
  if (implicit) q.set('response_type', 'token'); else { ver = rnd(32); const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ver))); q.set('response_type', 'code'); q.set('access_type', 'offline'); q.set('code_challenge_method', 'S256'); q.set('code_challenge', btoa(String.fromCharCode(...h)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')) }
  q.set('prompt', silent ? 'none' : implicit ? 'select_account' : 'consent'); const mail = ls.get('mail'); if (mail) q.set('login_hint', mail);
  ls.set('state', JSON.stringify({ state, ver, silent: !!silent, at: Date.now() })); location.assign(AUTH + '?' + q);
}
async function backFromGoogle() {
  const p = new URLSearchParams(/(access_token|error)=/.test(location.hash) ? location.hash.slice(1) : location.search.slice(1)); if (!p.get('state')) return null;
  let s = null; try { s = JSON.parse(ls.get('state')) } catch { } ls.set('state', null); history.replaceState(null, '', HOME);
  if (!s || s.state !== p.get('state')) return { error: 'state' }; if (p.get('error')) return { error: p.get('error'), silent: s.silent };
  if (p.get('access_token')) { await keep({ access_token: p.get('access_token'), expires_in: p.get('expires_in') }); return { ok: true } }
  const r = await fetch(TOKEN, { method: 'POST', body: new URLSearchParams({ client_id: cid(), code: p.get('code'), code_verifier: s.ver, grant_type: 'authorization_code', redirect_uri: HOME }) }).catch(() => null), j = await r?.json().catch(() => null);
  if (r?.ok && j?.access_token) { await keep(j); return { ok: true } }
  ls.set('flow', 'token'); return { again: true }; // Google не дає сторінкам без сервера довгий сеанс: переходимо на вхід на годину
}
let renewing = null;
async function token() {
  if (fresh()) return auth.token; if (!navigator.onLine) throw { offline: true };
  if (auth?.refresh) { renewing ||= fetch(TOKEN, { method: 'POST', body: new URLSearchParams({ client_id: cid(), refresh_token: auth.refresh, grant_type: 'refresh_token' }) }).then(async r => { const j = await r.json().catch(() => ({})); if (r.ok) await keep(j); else if (r.status === 400 || r.status === 401) auth.refresh = null }, () => { throw { offline: true } }).finally(() => renewing = null); await renewing; if (fresh()) return auth.token }
  expired(); throw { auth: true };
}
let bar = null, mute = false; // mute: тихе поновлення не вдалося, далі лише за натисканням
function expired() { if (bar || box) return; bar = document.createElement('button'); bar.id = 'relog'; bar.textContent = 'Вхід у Google закінчився. Натисни, щоб продовжити'; bar.onclick = () => login(!mute); document.body.append(bar) }

/* ---------- запити до Drive ---------- */
async function call(url, o = {}, n = 0) {
  const t = await token(); let r; try { r = await fetch(url, { ...o, headers: { ...o.headers, authorization: 'Bearer ' + t } }) } catch { throw { offline: true } }
  if (r.ok) return r; const j = await r.clone().json().catch(() => null), why = j?.error?.errors?.[0]?.reason || '';
  if (r.status === 401 && n < 1) { auth.exp = 0; return call(url, o, n + 1) }
  if ((r.status === 429 || r.status >= 500 || /rateLimit/i.test(why)) && n < 5) { await wait(700 * 2 ** n + Math.random() * 500); return call(url, o, n + 1) }
  throw { status: r.status, message: why === 'storageQuotaExceeded' ? 'Google Drive заповнений' : j?.error?.message || 'Drive ' + r.status };
}
const list = async (q, fields = 'id,name,md5Checksum,size,parents,mimeType') => { const out = []; let t = ''; do { const j = await (await call(API + 'files?' + new URLSearchParams({ q: q + ' and trashed=false', fields: `nextPageToken,files(${fields})`, pageSize: '1000', orderBy: 'createdTime', ...(t ? { pageToken: t } : {}) }))).json(); out.push(...j.files); t = j.nextPageToken || '' } while (t); return out };
const mkdir = async (name, parent) => (await (await call(API + 'files?fields=id', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name, mimeType: DIR, parents: [parent] }) })).json()).id;
async function upload(name, parent, blob, type) {
  const r = await call(UP + '?uploadType=resumable&fields=id,name,size', { method: 'POST', headers: { 'content-type': 'application/json; charset=UTF-8', 'x-upload-content-type': type }, body: JSON.stringify({ name, parents: [parent], mimeType: type }) }), to = r.headers.get('location'); if (!to) throw { message: 'Drive не прийняв файл' };
  return (await call(to, { method: 'PUT', body: blob })).json();
}

/* ---------- сховище ---------- */
let device = ls.get('device'); if (!/^[a-z0-9]{8,40}$/.test(device || '')) { device = rnd(8); ls.set('device', device) }
const docs = new Map(), dirty = new Map(), shards = new Map(), seen = new Map(), own = new Map(), names = new Map(), lock = new Map(); let root = null, last = 0, lost = false, cursor = null, listeners = [], snapT;
const emit = (k, v) => listeners.forEach(f => f(k, v)), setLost = v => { if (lost !== v) { lost = v; emit('state', { lost }) } };
function merge(shard, d, dev) {
  const ch = []; for (const [p, e] of Object.entries(d)) { if (shardOf(p) !== shard || !Array.isArray(e) || !Number.isFinite(e[0]) || !(e[1] === null || isObj(e[1]))) continue; const c = docs.get(p); if (c && (c.t > e[0] || c.t === e[0] && c.dev >= dev)) continue; docs.set(p, { t: e[0], dev, d: e[1] }); last = Math.max(last, e[0]); ch.push([p, e[1]]) } return ch;
}
const snapshot = () => { clearTimeout(snapT); snapT = setTimeout(() => kv.set('docs:' + root.id, [...docs]).catch(() => { }), 400) };
const saveNames = () => kv.set('names', new Map([...names].map(([n, f]) => [n, f]))).catch(() => { });
async function scan() {
  const F = (await list(`'${root.data}' in parents and mimeType='${DIR}'`, 'id,name')).map(f => ({ id: f.id, name: f.name.replace(/ \(\d+\)$/, '') })).filter(f => SHARD.test(f.name)), byId = new Map(F.map(f => [f.id, f.name]));
  shards.clear(); for (const f of F) if (!shards.has(f.name)) shards.set(f.name, f.id); const J = []; for (let i = 0; i < F.length; i += 40) J.push(...await list(`(${F.slice(i, i + 40).map(f => `'${f.id}' in parents`).join(' or ')}) and mimeType!='${DIR}'`));
  const ch = [], work = J.filter(f => f.name.endsWith('.json') && byId.has(f.parents?.[0])); let i = 0;
  await Promise.all(Array.from({ length: 6 }, async () => { while (i < work.length) { const f = work[i++], s = byId.get(f.parents[0]), dev = f.name.replace(/[^a-z0-9].*$/i, '').toLowerCase(), mine = f.name === device + '.json'; if (mine && !own.has(s)) own.set(s, f.id); if (seen.get(f.id) === f.md5Checksum) continue; let j = null; try { j = await (await call(API + `files/${f.id}?alt=media`)).json() } catch (e) { if (e?.offline || e?.auth) throw e; continue } if (!isObj(j?.docs)) continue; seen.set(f.id, f.md5Checksum); if (mine) { for (const [p, e] of docs) if (e.dev === device && shardOf(p) === s && !(j.docs[p]?.[0] >= e.t)) dirty.set(s, { at: 0, first: 0 }) } ch.push(...merge(s, j.docs, dev || 'x')) } }));
  for (const [p, e] of docs) if (e.dev === device) { const s = shardOf(p); if (!own.has(s) && !dirty.has(s)) dirty.set(s, { at: 0, first: 0 }) } // своє ще не вивантажене або файл прибрали
  return ch;
}
async function scanFiles() {
  const L = (await list(`'${root.files}' in parents`, 'id,name,size')).filter(f => FILE.test(f.name)), now = new Map(L.map(f => [f.name, { id: f.id, size: +f.size || 0 }])), add = [...now.keys()].filter(n => !names.has(n)), gone = [...names.keys()].filter(n => !now.has(n) && !names.get(n).up);
  for (const n of gone) { names.delete(n); caches.open('media').then(c => c.delete(HOME + '_blob/' + n)).catch(() => { }) } for (const [n, f] of now) names.set(n, f); if (add.length || gone.length) { await saveNames(); emit('files', { add, gone }) }
}
let busy = false;
async function tick(full) {
  if (busy || !root || document.hidden && !full) return; busy = true;
  try {
    let need = !!full; if (!cursor) { cursor = (await (await call(API + 'changes/startPageToken')).json()).startPageToken; need = true }
    else { let t = cursor; while (t) { const j = await (await call(API + 'changes?' + new URLSearchParams({ pageToken: t, fields: 'nextPageToken,newStartPageToken,changes(removed,fileId,file(name,parents,trashed))', pageSize: '500', spaces: 'drive' }))).json(); const ours = new Set([root.data, root.files, ...shards.values()]); if (j.changes?.some(c => c.removed || c.file?.parents?.some(p => ours.has(p)))) need = true; if (j.newStartPageToken) cursor = j.newStartPageToken; t = j.nextPageToken || '' } }
    if (need) { const ch = await scan(); if (ch.length) { emit('docs', ch); snapshot() } await scanFiles() } setLost(false);
  } catch (e) { cursor = null; if (e?.offline || e?.auth) setLost(true); else { console.error(e); if (e?.status === 404 || e?.status === 403) emit('state', { error: e.message }) } }
  busy = false; flush();
}
let fl = false;
async function flush(force) {
  if (fl || !root || !dirty.size) return; fl = true;
  for (const [s, q] of [...dirty]) {
    if (!force && Date.now() < q.at && Date.now() - q.first < 15000) continue;
    try {
      const o = {}; for (const [p, e] of docs) if (e.dev === device && shardOf(p) === s) o[p] = [e.t, e.d]; const body = new Blob([JSON.stringify({ v: 1, docs: o })], { type: 'application/json' });
      if (!shards.has(s)) shards.set(s, await mkdir(s, root.data));
      if (own.has(s)) try { await call(`${UP}/${own.get(s)}?uploadType=media&fields=id`, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body }) } catch (e) { if (e?.status !== 404) throw e; own.delete(s) }
      if (!own.has(s)) own.set(s, (await upload(device + '.json', shards.get(s), body, 'application/json')).id); if (dirty.get(s) === q) dirty.delete(s); setLost(false);
    } catch (e) { if (e?.offline || e?.auth) { setLost(true); break } console.error(e); emit('state', { error: e?.message || 'невідома помилка' }); q.at = Date.now() + 20000; q.first = Date.now() }
  }
  fl = false; emit('saved', { left: dirty.size });
}
function write(p, op, data) {
  const s = shardOf(p); if (!s) throw Error('invalid_argument'); const c = docs.get(p); let d;
  if (op === 'delete') { if (!c || c.d === null) return; d = null } else if (!isObj(data)) throw Error('invalid_argument'); else if (op === 'set') d = data; else if (op === 'update') { if (!c || c.d === null) throw Error('invalid_argument'); d = { ...c.d, ...data } } else throw Error('invalid_argument');
  last = Math.max(Date.now(), last + 1); docs.set(p, { t: last, dev: device, d }); emit('docs', [[p, d]]); snapshot(); const now = Date.now(); dirty.set(s, { at: now + 2500, first: dirty.get(s)?.first || now });
}
/* файли */
const newName = (name, type) => { const ext = EXT[type] || String(name || '').split('.').pop().toLowerCase(); if (!TYPE[ext]) throw Error('unsupported_type'); return `${slug(String(name || '').replace(/\.\w{2,5}$/, ''))}-${Date.now().toString(36)}${rnd(2)}.${ext}` };
async function put(blob, o) {
  const id = newName(o.name, o.type), type = TYPE[id.split('.').pop()]; blob = blob instanceof Blob ? blob : new Blob([blob]); names.set(id, { up: true, size: blob.size });
  try { const f = await upload(id, root.files, blob, type); names.set(id, { id: f.id, size: blob.size }); await saveNames(); if (blob.size < 8e7) await (await caches.open('media')).put(HOME + '_blob/' + id, new Response(blob, { headers: { 'content-type': type } })).catch(() => { }) }
  catch (e) { names.delete(id); throw Error(e?.offline ? 'Немає інтернету' : e?.auth ? 'Увійди в Google ще раз' : e?.message || 'Drive') } return { id, sizeBytes: blob.size, contentType: type };
}
const bytes = async id => { const r = await fetch(HOME + '_blob/' + id); if (!r.ok) throw Error('Файл недоступний'); return r.blob() };
async function share(blob, name) { const f = new File([blob], name, { type: blob.type }); if (navigator.canShare?.({ files: [f] })) try { await navigator.share({ files: [f] }); return 'ok' } catch (e) { if (e.name === 'AbortError') return 'cancel' } const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); return 'ok' }
const clean = n => String(n || 'Дошка').replace(/[\\/:*?"<>|\x00-\x1f]/g, ' ').trim().slice(0, 80) || 'Дошка';

/* ---------- посилання на дошку: окремий знімок у Lethe/shared і доступ «усі, хто має посилання» лише до файлів цієї дошки ---------- */
const VIEW = f => `${HOME}view.html#${f}`, PUB = 'anyoneWithLink', boardOf = (b, c) => [...docs].filter(([p, e]) => e.d !== null && p.startsWith(`boards/${b}/${c}/`)).map(([p, e]) => [p.split('/')[3], e.d]), assetsOf = L => [...new Set(L.flatMap(([, d]) => [d.a, d.th, d.po, d.lo]).filter(Boolean))];
const grant = id => call(API + `files/${id}/permissions?fields=id`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"role":"reader","type":"anyone"}' }), revoke = id => call(API + `files/${id}/permissions/${PUB}`, { method: 'DELETE' }).catch(e => { if (e?.status !== 404) throw e });
const each = async (L, f, say) => { let i = 0, n = 0; await Promise.all(Array.from({ length: 4 }, async () => { while (i < L.length) { await f(L[i++]); say?.(++n, L.length) } })) }, readShare = async f => { if (!f) return null; try { return await (await call(API + `files/${f}?alt=media`)).json() } catch (e) { if (e?.status === 404) return null; throw e } };
const nice = e => Error(e?.offline ? 'немає інтернету' : e?.auth ? 'увійди в Google ще раз' : e?.message || 'Drive не відповів');
const kept = b => new Set([...docs].filter(([p, e]) => /^nodes\//.test(p) && e.d?.share && p !== 'nodes/' + b).flatMap(([p]) => assetsOf(boardOf(p.slice(6), 'items'))).map(n => names.get(n)?.id).filter(Boolean));
async function publish(b, say) {
  try {
    await tick(true); const n = docs.get('nodes/' + b)?.d; if (!n) throw Error('дошки ще немає в Drive'); const I = boardOf(b, 'items').filter(([, d]) => d.type !== 'node'), K = boardOf(b, 'ink'), files = {}; let lost = 0; for (const a of assetsOf(I)) { const id = names.get(a)?.id; if (id) files[a] = id; else lost++ }
    const f0 = n.share?.f || null, old = await readShare(f0), had = new Set(Object.values(old?.files || {})), now = new Set(Object.values(files)); await each([...now].filter(x => !had.has(x)), grant, say);
    const body = new Blob([JSON.stringify({ app: 'lethe', v: 1, view: b, name: n.name, at: Date.now(), files, docs: { items: Object.fromEntries(I.map(([i, { src, lo, o, path, ps, sub, ...d }]) => [i, lo && files[lo] ? { ...d, lo } : d])), ink: Object.fromEntries(K) } })], { type: 'application/json' }); let f = old ? f0 : null;
    if (f) await call(`${UP}/${f}?uploadType=media&fields=id`, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body }); else { const d = (await list(`'${root.id}' in parents and mimeType='${DIR}'`, 'id,name')).find(x => x.name === 'shared')?.id || await mkdir('shared', root.id); f = (await upload(b + '.json', d, body, 'application/json')).id; await grant(f) }
    const k = kept(b); await each([...had].filter(x => !now.has(x) && !k.has(x)), revoke); return { f, lost, heavy: I.filter(([, d]) => d.type === 'video' && d.a && !files[d.lo] && !d.nl).length, view: VIEW(f) };
  } catch (e) { console.error(e); throw nice(e) }
}
async function unpublish(b, say) {
  try { const f = docs.get('nodes/' + b)?.d?.share?.f; if (!f) return; const old = await readShare(f), k = kept(b); if (old) await call(API + 'files/' + f, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: '{"trashed":true}' }).catch(e => { if (e?.status !== 404) throw e }), await revoke(f); await each(Object.values(old?.files || {}).filter(x => !k.has(x)), revoke, say) } catch (e) { console.error(e); throw nice(e) }
}
/* чи відкриває ключ знімок без входу: так само, як це зробить глядач */
async function tryKey(f, key) { let j; for (let i = 0; i < 4; i++) { let r; try { r = await fetch(API + `files/${f}?fields=id&key=${encodeURIComponent(key)}`, { referrerPolicy: 'strict-origin-when-cross-origin', cache: 'no-store' }) } catch { return 'немає інтернету' } if (r.ok) return ''; j = await r.json().catch(() => null); if (r.status === 400) break; await wait(1500) } return j?.error?.message || 'Google не прийняв ключ' }

/* ---------- запуск ---------- */
async function pickRoot() {
  const C = await list(`name contains 'Lethe' and mimeType='${DIR}' and 'me' in owners`, 'id,name,parents'), opts = [];
  for (const f of C.filter(f => /^lethe/i.test(f.name))) { const k = await list(`'${f.id}' in parents and mimeType='${DIR}'`, 'id,name'), d = k.find(x => x.name === 'data'), m = k.find(x => x.name === 'files'); if (!d) continue; const n = (await list(`'${d.id}' in parents`, 'id,name')).filter(x => /^items-/.test(x.name)).length, c = m ? (await list(`'${m.id}' in parents`, 'id,name')).filter(x => FILE.test(x.name)).length : 0; opts.push({ id: f.id, name: f.name, data: d.id, files: m?.id || null, boards: n, count: c }) }
  opts.sort((a, b) => b.count - a.count || b.boards - a.boards); let r;
  if (opts.length === 1) r = opts[0]; else r = await new Promise(ok => { const b = screen(`<h1>${opts.length ? 'Яка папка твоя?' : 'Папки Lethe ще немає'}</h1><p>${opts.length ? 'Вибери ту саму, що й на комп’ютері.' : 'Я не знайшов її в цьому Google Drive. Перевір, чи це той самий акаунт, що на комп’ютері.'}</p><div id="list">${opts.map((o, i) => `<button data-i="${i}"><span>${esc(o.name)}<small>дошок ${o.boards}, файлів ${o.count}</small></span><b>Вибрати</b></button>`).join('')}</div>${opts.length ? '' : '<button class="txt" data-i="new">Створити нову</button>'}<button class="txt" data-i="acc">Інший акаунт</button>`); b.onclick = async e => { const i = e.target.closest('[data-i]')?.dataset.i; if (i === undefined) return; if (i === 'acc') { ls.set('mail', null); auth = null; await kv.set('auth', null); return login(false) } if (i === 'new') { const id = await mkdir('Lethe', 'root'); return ok({ id, name: 'Lethe', data: await mkdir('data', id), files: null }) } ok(opts[+i]) } });
  if (!r.files) r.files = await mkdir('files', r.id); const o = { id: r.id, name: r.name, data: r.data, files: r.files }; await kv.set('root', o); return o;
}
async function worker() {
  if (!('serviceWorker' in navigator)) throw Error('Потрібен Safari 16 або новіший');
  await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; if (!navigator.serviceWorker.controller) await Promise.race([new Promise(r => navigator.serviceWorker.addEventListener('controllerchange', r, { once: true })), wait(4000)]);
}
const ios = /iPad|iPhone/.test(navigator.userAgent) || /Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1, alone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
async function start() {
  const sh = /^#share-([a-z0-9]{6,40})$/.exec(location.hash)?.[1]; if (sh) { ls.set('share', JSON.stringify({ id: sh, at: Date.now() })); history.replaceState(null, '', HOME) } // програма на комп’ютері просить поділитися дошкою; вхід у Google міг би це загубити
  const back = await backFromGoogle().catch(e => ({ error: 'net' })); auth = back?.ok ? auth : await kv.get('auth'); mute = !!(back?.silent && back.error); await worker(); navigator.storage?.persist?.().catch(() => { });
  if (back?.again) { await login(false); return new Promise(() => { }) }
  if (!cid()) await new Promise(ok => { const b = screen('<h1>Під’єднати Google</h1><p>Встав Client ID, який дав Google Cloud. Він закінчується на apps.googleusercontent.com.</p><input id="gcid" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Client ID"><button class="go">Далі</button>'); b.querySelector('.go').onclick = () => { const v = b.querySelector('#gcid').value.trim(); if (!/^[\w-]+\.apps\.googleusercontent\.com$/.test(v)) return gerr('Це не схоже на Client ID'); ls.set('cid', v); ok() } });
  root = await kv.get('root'); if (root) { for (const [p, e] of await kv.get('docs:' + root.id) || []) { docs.set(p, e); last = Math.max(last, e.t) } for (const [n, f] of await kv.get('names') || []) if (f.id) names.set(n, f) }
  const haveLocal = root && docs.size;
  if (!fresh() && !auth?.refresh && navigator.onLine) {
    if (auth && !back?.error && ls.get('flow') === 'token') { await login(true); return new Promise(() => { }) } // тихе поновлення: сторінка мигне й повернеться
    if (!haveLocal || !back?.silent) await new Promise(() => { const b = screen(ios && !alone ? '<h1>Додай Lethe на головний екран</h1><p>Натисни «Поділитися» в Safari, вибери «На початковий екран» і відкрий Lethe з іконки. Входити в Google треба вже там.</p><button class="txt" id="here">Продовжити в Safari</button>' : `<h1>Увійди в Google</h1><p>Lethe відкриє папку з твого Google Drive. Вибери той самий акаунт, що на комп’ютері.</p><button class="go" id="here">Увійти в Google</button>`); b.querySelector('#here').onclick = () => login(false); if (back?.error && !back.silent) gerr(back.error === 'access_denied' ? 'Без дозволу Lethe не побачить твою папку. Спробуй ще раз.' : back.error === 'state' ? 'Вхід перервався. Спробуй ще раз.' : 'Google відмовив у вході: ' + back.error) });
  }
  if (!root) { screen('<h1>Шукаю твою папку…</h1>'); try { root = await pickRoot() } catch (e) { screen('<h1>Не вдалося відкрити Drive</h1><button class="go" id="re">Спробувати ще раз</button>'); gerr(e?.offline ? 'Немає інтернету' : e?.message || ''); document.querySelector('#re').onclick = () => location.reload(); return new Promise(() => { }) } }
  if (!ls.get('mail')) call(API + 'about?fields=user(emailAddress)').then(r => r.json()).then(j => ls.set('mail', j.user.emailAddress)).catch(() => { });
  if (!haveLocal) { screen('<h1>Завантажую дошки…</h1>'); await tick(true) } unscreen(); if (haveLocal) tick(true);
  setInterval(() => tick(), 8000); setInterval(() => flush(), 700); addEventListener('online', () => tick(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) flush(true); else { tick(true); if (!mute && !fresh() && !auth?.refresh && navigator.onLine) login(true) } });
  let act = Date.now(); for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => act = Date.now(), true); setInterval(() => { if (!mute && !auth?.refresh && auth && auth.exp - Date.now() < 300000 && Date.now() - act > 60000 && !dirty.size && navigator.onLine && !document.hidden) login(true) }, 15000);
}
const ready = start().catch(e => { console.error(e); screen('<h1>Lethe не запустилася</h1>'); gerr(e?.message || String(e)); return new Promise(() => { }) });
const H = {
  all: async () => { await ready; return { docs: [...docs].filter(([, e]) => e.d !== null).map(([p, e]) => [p, e.d]), open: null, pin: false } }, write, put, take: put, copy: async (id, n) => { const f = names.get(id); if (!f?.id) throw Error('Файл ще не докачався'); const to = newName((n || 'ref').replace(/\.\w{2,5}$/, ''), TYPE[id.split('.').pop()]); const r = await (await call(API + `files/${f.id}/copy?fields=id`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: to, parents: [root.files] }) })).json(); names.set(to, { id: r.id, size: f.size }); await saveNames(); return { id: to } },
  remove: async id => { const f = names.get(id); if (!f?.id) return { deleted: false }; await call(API + 'files/' + f.id, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: '{"trashed":true}' }); names.delete(id); await saveNames(); (await caches.open('media')).delete(HOME + '_blob/' + id); return { deleted: true } },
  usage: async () => { let free = null; try { const q = (await (await call(API + 'about?fields=storageQuota(limit,usage)')).json()).storageQuota; if (q?.limit) free = Math.max(0, q.limit - q.usage) } catch { } return { files: names.size, bytes: [...names.values()].reduce((s, f) => s + (f.size || 0), 0), free } },
  missing: ids => ids.filter(i => !names.has(i)), saveBoard: (n, id) => share(new Blob([JSON.stringify({ app: 'lethe', v: 1, board: id, name: n }, null, 1)], { type: 'application/octet-stream' }), clean(n) + '.lethe'), saveFile: async (n, id) => share(await bytes(id), clean(String(n).replace(/\.\w{2,5}$/, '')) + '.' + id.split('.').pop()), folder: () => { const a = document.createElement('a'); a.href = 'https://drive.google.com/drive/folders/' + root.id; a.target = '_blank'; a.rel = 'noopener'; a.click() }, grab: () => null, pin: () => false, share: publish, unshare: unpublish, tryKey
};
window.lethe = { web: true, base: HOME, want: () => { let w = null; try { w = JSON.parse(ls.get('share')) } catch { } ls.set('share', null); return w && Date.now() - w.at < 6e5 ? w.id : null }, call: async (k, ...a) => { if (!Object.hasOwn(H, k)) throw Error('EPERM'); return H[k](...a) }, on: f => { listeners.push(f) }, drag() { }, pathFor: f => f instanceof File ? f : '' };
}
