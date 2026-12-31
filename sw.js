'use strict';
/* 1) інтерфейс Lethe працює й без мережі; 2) _blob/<файл> бере картинки й відео з кешу або з Google Drive */
const V = 'shell-0d6c362c51', SHELL = ['./', 'index.html', 'app.css', 'setup.css', 'web.css', 'app.js', 'pur.js', 'gdrive.js', 'shim.js', 'config.js', 'boardfile.js', 'leta-jar.svg', 'app-icon.png', 'manifest.webmanifest'], BASE = new URL('./', self.location).href;
const TYPE = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml', avif: 'image/avif', bmp: 'image/bmp', mp4: 'video/mp4', m4v: 'video/mp4', webm: 'video/webm', mov: 'video/mp4', mkv: 'video/webm', mp3: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/aac', wav: 'audio/wav', flac: 'audio/flac', ogg: 'audio/ogg', opus: 'audio/ogg', oga: 'audio/ogg', ai: 'application/postscript' };
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('shell-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
const kv = k => new Promise((ok, no) => { const r = indexedDB.open('lethe', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onerror = () => no(r.error); r.onsuccess = () => { const g = r.result.transaction('kv').objectStore('kv').get(k); g.onsuccess = () => { ok(g.result); r.result.close() }; g.onerror = () => no(g.error) } });
const rangeOf = (h, size) => { const m = /^bytes=(\d*)-(\d*)$/.exec(h || ''); if (!m || !m[1] && !m[2]) return null; let a, b = size - 1; if (m[1]) { a = +m[1]; if (m[2]) b = Math.min(b, +m[2]) } else a = Math.max(0, size - +m[2]); return [a, b] };
function reply(blob, type, range) {
  const h = { 'content-type': type, 'accept-ranges': 'bytes' }, r = rangeOf(range, blob.size); if (!r) return new Response(blob, { headers: { ...h, 'content-length': String(blob.size) } }); if (r[0] > r[1]) return new Response('', { status: 416, headers: { 'content-range': `bytes */${blob.size}` } });
  return new Response(blob.slice(r[0], r[1] + 1, type), { status: 206, headers: { ...h, 'content-length': String(r[1] - r[0] + 1), 'content-range': `bytes ${r[0]}-${r[1]}/${blob.size}` } });
}
const going = new Map();
async function whole(name, f, tok, type) { // один спільний запит на файл, скільки б елементів його не просили
  if (!going.has(name)) going.set(name, (async () => { const r = await fetch(`https://www.googleapis.com/drive/v3/files/${f.id}?alt=media`, { headers: { authorization: 'Bearer ' + tok } }); if (!r.ok) throw r.status; const b = new Blob([await r.arrayBuffer()], { type }); try { await (await caches.open('media')).put(BASE + '_blob/' + name, new Response(b, { headers: { 'content-type': type } })) } catch { } return b })().finally(() => going.delete(name))); return going.get(name);
}
async function media(e, name) {
  const type = TYPE[name.split('.').pop()], range = e.request.headers.get('range'); if (!type) return new Response('', { status: 404 }); const hit = await (await caches.open('media')).match(BASE + '_blob/' + name); if (hit) return reply(await hit.blob(), type, range);
  const f = (await kv('names'))?.get(name), a = await kv('auth'); if (!f?.id) return new Response('', { status: 404 }); if (!a?.token || a.exp < Date.now()) return new Response('', { status: 503 });
  try {
    if (!range || f.size < 6e6) return reply(await whole(name, f, a.token, type), type, range);
    if (f.size < 8e7) e.waitUntil(whole(name, f, a.token, type).catch(() => { })); // відео до 80 МБ зберігаємо, щоб далі грало без мережі
    const [s, z] = rangeOf(range, f.size), to = Math.min(z, s + 4e6 - 1), r = await fetch(`https://www.googleapis.com/drive/v3/files/${f.id}?alt=media`, { headers: { authorization: 'Bearer ' + a.token, range: `bytes=${s}-${to}` } }); if (!r.ok) throw r.status; const b = await r.arrayBuffer();
    return new Response(b, { status: 206, headers: { 'content-type': type, 'accept-ranges': 'bytes', 'content-length': String(b.byteLength), 'content-range': `bytes ${s}-${s + b.byteLength - 1}/${f.size}` } });
  } catch { return new Response('', { status: 504 }) }
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || !u.href.startsWith(BASE)) return; const p = u.href.slice(BASE.length).split(/[?#]/)[0];
  if (p.startsWith('_blob/')) { let n = ''; try { n = decodeURIComponent(p.slice(6)) } catch { } return e.respondWith(media(e, n)) }
  e.respondWith((async () => { const c = await caches.open(V), key = p || './'; try { const r = await fetch(e.request, { cache: 'no-cache' }); if (r.ok && !r.redirected) c.put(key, r.clone()); return r } catch { return await c.match(key) || Response.error() } })());
});
