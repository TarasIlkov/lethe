'use strict';
/* Перегляд дошки за посиланням: view.html#<знімок у Drive>.<ключ>. Без входу й без права щось міняти.
   Файли віддає сам Google Drive: власник відкрив доступ за посиланням лише до файлів цієї дошки. */
{
const API = 'https://www.googleapis.com/drive/v3/files/', PIC = 'https://lh3.googleusercontent.com/d/', m = /^#([\w-]{10,})\.([\w.-]{10,200})$/.exec(location.hash), key = m?.[2] || '';
let map = {}; const url = id => map[id] ? `${API}${map[id]}?alt=media&key=${encodeURIComponent(key)}` : 'data:,', wait = ms => new Promise(r => setTimeout(r, ms)), ok = v => typeof v === 'string' && /^[\w-]{10,}$/.test(v);
function stop(t, p) { const b = document.createElement('div'); b.id = 'gate'; b.innerHTML = '<section><img src="leta-jar.svg" alt="" width="150"><h1></h1><p></p></section>'; b.querySelector('h1').textContent = t; b.querySelector('p').textContent = p; document.body.append(b); document.querySelector('#gallery').textContent = ''; return new Promise(() => { }) }
const boot = (async () => {
  if (!m) return stop('Посилання неповне', 'Скопіюй його ще раз повністю.');
  let r; for (let i = 0; i < 4; i++) { try { r = await fetch(`${API}${m[1]}?alt=media&key=${encodeURIComponent(key)}`, { cache: 'no-store' }) } catch { r = null } if (r && (r.ok || r.status === 404 || r.status === 400)) break; await wait(900 * 2 ** i) }
  if (!r) return stop('Немає зв’язку', 'Перевір інтернет і онови сторінку.'); if (r.status === 404) return stop('Дошку закрили', 'Власник закрив доступ або видалив її.'); if (!r.ok) return stop('Дошка не відкрилася', 'Спробуй ще раз трохи пізніше.');
  const j = await r.json().catch(() => null); if (j?.app !== 'lethe' || !/^[a-z0-9]{6,40}$/.test(j.view) || !j.docs) return stop('Це не дошка Lethe', 'Перевір посилання.');
  map = Object.fromEntries(Object.entries(j.files || {}).filter(e => ok(e[1]))); const D = [['nodes/' + j.view, { kind: 'board', name: String(j.name || 'Дошка'), parent: null, ord: 1 }]]; for (const c of ['items', 'ink']) for (const [id, d] of Object.entries(j.docs[c] || {})) if (/^[a-z0-9]{6,40}$/.test(id) && d && typeof d === 'object') D.push([`boards/${j.view}/${c}/${id}`, d]);
  document.title = `${j.name} · Lethe`; window.lethe.view = j.view; return { docs: D, open: null, pin: false };
})();
/* Drive інколи притримує часті запити: картинку беремо запасною дорогою, відео пробуємо ще раз */
addEventListener('error', e => { const t = e.target, id = /^https:\/\/www\.googleapis\.com\/drive\/v3\/files\/([\w-]+)/.exec(t?.src || '')?.[1]; if (!id) return; if (t.tagName === 'IMG') { e.stopImmediatePropagation(); t.src = `${PIC}${id}=w2400` } if (t.tagName === 'VIDEO' && (t._n = (t._n || 0) + 1) < 4) { const u = t.src; setTimeout(() => { if (t.isConnected && t.src === u) { t.src = u; t.play().catch(() => { }) } }, 2500 * t._n) } }, true);
addEventListener('hashchange', () => location.reload());
window.lethe = { web: true, view: true, base: './', src: url, call: async k => { if (k === 'all') return boot; if (k === 'usage') return { files: 0, bytes: 0, free: null }; if (k === 'missing') return []; throw Error('EPERM') }, on() { }, drag() { }, pathFor: () => '' };
}
