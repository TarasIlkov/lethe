'use strict';
{
/* ============ дрібні помічники ============ */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const wait = ms => new Promise(r => setTimeout(r, ms));
const mmss = s => isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00';
const local = self.lethe?.view ? { get: (k, d) => d, set() { } } : { get(k, d) { try { return JSON.parse(localStorage.getItem('refs.' + k)) ?? d } catch { return d } }, set(k, v) { try { localStorage.setItem('refs.' + k, JSON.stringify(v)) } catch { } } };
const I = {
  panel: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  dir: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>', folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>', folderPlus: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM12 10.5v5M9.5 13h5"/>',
  board: '<rect x="3" y="4" width="8" height="10" rx="1.5"/><rect x="13" y="4" width="8" height="6" rx="1.5"/><rect x="13" y="12" width="8" height="8" rx="1.5"/><rect x="3" y="16" width="8" height="4" rx="1.5"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>', desktop: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M9 20h6M12 16v4"/>',
  wrench: '<path d="M14.5 6.5a4 4 0 0 1 5-1l-2.7 2.7 1 2 2 1 .9-.9a4.5 4.5 0 0 1-6 3.6L8 20.500a2.100 2.100 0 0 1-3.200-3L11.500 11a4.500 4.500 0 0 1 3-4.500z"/>',
  undo: '<path d="M8 5 4 9l4 4M4 9h10a5 5 0 0 1 0 10h-3"/>', redo: '<path d="m16 5 4 4-4 4M20 9H10a5 5 0 0 0 0 10h3"/>',
  cursor: '<path d="M6 3.500 18.500 11l-5.700 1.500L9.500 18z"/>', brush: '<path d="M20.500 3.500c-4 1.500-8.500 6-10.500 9l2.500 2.500c3-2 7-7 8-11.500zM9 13.500c-3 0-3.500 2.500-3.700 4-.1 1-.8 2-2.300 2.500 4 1 8 0 8.300-4"/>',
  eraser: '<path d="m4.500 14.500 9-9a2 2 0 0 1 2.800 0l3 3a2 2 0 0 1 0 2.800L12 19H8.500l-4-4a.4.4 0 0 1 0-.5zM9 10l5.500 5.500M12 19h8"/>', note: '<path d="M5 4h14v10l-5 6H5zM14 20v-6h5M8.500 9h7M8.500 12.500h3"/>',
  pin: '<path d="M9 4h6l-1 6 3 3H7l3-3zM12 13v7"/>', close: '<path d="m6 6 12 12M18 6 6 18"/>', save: '<path d="M12 4v11M7.500 10.500 12 15l4.500-4.500M5 20h14"/>', left: '<path d="m15 5-7 7 7 7"/>', right: '<path d="m9 5 7 7-7 7"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="3"/>', play: '<path d="M7 4.500v15l12.500-7.500z"/>', stepB: '<path d="M6 5v14M18 6l-8 6 8 6z"/>', stepF: '<path d="M18 5v14M6 6l8 6-8 6z"/>',
  sound: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', mute: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 10l4 4M20 10l-4 4"/>',
  more: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>', all: '<rect x="4" y="4" width="7" height="7" rx="1.500"/><rect x="13" y="4" width="7" height="7" rx="1.500"/><rect x="4" y="13" width="7" height="7" rx="1.500"/><rect x="13" y="13" width="7" height="7" rx="1.500"/>',
  cut: '<circle cx="6" cy="6.500" r="2.800"/><circle cx="6" cy="17.500" r="2.800"/><path d="M8.300 8.200 20 17M8.300 15.800 20 7"/>', paste: '<rect x="5" y="5" width="14" height="16" rx="2.500"/><path d="M9 5V3.500h6V5M12 10v6.500M9.500 14l2.500 2.500 2.500-2.500"/>',
  dup: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M14 11v6M11 14h6M16 8V6.500A2.500 2.500 0 0 0 13.500 4h-7A2.500 2.500 0 0 0 4 6.500v7A2.500 2.500 0 0 0 6.500 16H8"/>',
  al_left: '<path d="M4 6h16M4 10.500h10M4 15h16M4 19.500h10"/>', al_center: '<path d="M4 6h16M7 10.500h10M4 15h16M7 19.500h10"/>', al_right: '<path d="M4 6h16M10 10.500h10M4 15h16M10 19.500h10"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6.500A2.500 2.500 0 0 0 13.500 4h-7A2.500 2.500 0 0 0 4 6.500v7A2.500 2.500 0 0 0 6.500 16H8"/>',
  image: '<rect x="3" y="4.500" width="18" height="15" rx="2.500"/><circle cx="8.500" cy="10" r="1.500"/><path d="m4 17 5-4 3.500 3 3.500-4 5 5"/>', video: '<rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="M10 9v6l5-3z"/>', audio: '<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>', link: '<path d="M10 14a4 4 0 0 0 6 .5l3-3a4 4 0 0 0-5.700-5.700l-1.300 1.300M14 10a4 4 0 0 0-6-.5l-3 3a4 4 0 0 0 5.700 5.700l1.300-1.300"/>',
  flip: '<path d="M12 3v18M9 7 3 17h6zM15 7l6 10h-6z"/>', gray: '<circle cx="12" cy="12" r="8.500"/><path d="M12 3.500v17a8.500 8.500 0 0 0 0-17z" fill="currentColor"/>', up: '<path d="M12 19V6M6.500 11 12 5.500l5.500 5.500"/>', down: '<path d="M12 5v13M6.500 13l5.500 5.500 5.500-5.500"/>', move: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2.500h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 13h6M13 10.500l2.500 2.500-2.500 2.500"/>',
  min: '<path d="M5 18h14"/>', zip: '<path d="M5 3h14v18H5zM12 3v3M12 8v2M12 12v2M10.500 16h3v2.500h-3z"/>', full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', edit: '<path d="M4 20l1-4L16.500 4.500l3 3L8 19z"/>', caret: '<path d="m9 6 6 6-6 6"/>', check: '<path d="m5 12.500 4.500 4.500L19 7"/>', hand: '<path d="M8 12V6.500a1.500 1.500 0 0 1 3 0V11V5a1.500 1.500 0 0 1 3 0v6-4a1.500 1.500 0 0 1 3 0v7c0 4-2.500 6-5.500 6S7 18.500 5 14.500c-.8-1.700 1.500-2.500 3-.5z"/>'
};
const ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
$$('[data-i]').forEach(b => { b.insertAdjacentHTML('afterbegin', ic(b.dataset.i)); if (b.title) b.setAttribute('aria-label', b.title) });
let toastT;
const toast = (t, ms = 3500) => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), ms) };
let askDone;
function ask({ title, text = '', value = null, ok = 'Готово' }) {
  const m = $('#modal'), inp = $('#askText');
  m.querySelector('h2').textContent = title; m.querySelector('p').innerHTML = esc(text).replace(/https:\/\/[^\s<]+/g, u => `<a href="${u}" target="_blank" rel="noopener">${u.replace(/^https:\/\/([^/?]+).*/, '$1')}</a>`); m.querySelector('p').hidden = !text;
  inp.hidden = value === null; inp.value = value ?? ''; $('#askYes').textContent = ok; m.hidden = false;
  value === null ? $('#askYes').focus() : (inp.focus(), inp.select());
  return new Promise(r => askDone = v => { m.hidden = true; askDone = null; r(v) });
}
$('#modal form').onsubmit = e => { e.preventDefault(); askDone?.($('#askText').hidden ? true : $('#askText').value.trim()) };
$('#askNo').onclick = () => askDone?.(null);
$('#modal').onpointerdown = e => { if (e.target.id === 'modal') askDone?.(null) };
function pop(btn, html, on) {
  const p = $('#pop'); p.innerHTML = html; p.classList.toggle('m', !!btn.cur); p.hidden = false; p.scrollTop = 0;
  const r = btn.getBoundingClientRect(), w = p.offsetWidth, h = p.offsetHeight;
  p.style.left = clamp(r.left + r.width / 2 - w / 2, 8, innerWidth - w - 8) + 'px';
  p.style.top = (r.bottom + h + 14 > innerHeight ? Math.max(8, r.top - h - 8) : r.bottom + 8) + 'px';
  if (btn.cur) { p.style.left = (r.left + w + 10 > innerWidth ? Math.max(8, r.left - w - 2) : r.left + 2) + 'px'; p.style.top = (r.top + h + 10 > innerHeight ? Math.max(8, Math.min(r.top - 2, innerHeight - 8) - h) : r.top + 2) + 'px' } // меню правої кнопки: біля курсора
  p.onclick = e => { const b = e.target.closest('[data-a]'); if (b) { if (!b.dataset.keep) p.hidden = true; on(b.dataset.a, b) } };
  p.dataset.t = Date.now();
}
addEventListener('pointerdown', e => { if (!e.target.closest('#pop')) $('#pop').hidden = true }, true);
const mb = (a, i, t, c = '') => `<button data-a="${esc(a)}" class="${c}">${i ? ic(i) : ''}${esc(t)}</button>`;

/* DESK є лише в окремій програмі: там рефи лежать у папці на диску, а не в хмарі Claude */
const DESK = self.DESK || null;

/* ============ стан ============ */
const S = { nodes: new Map(), items: new Map(), ink: new Map(), view: { k: 'home', id: null }, board: null, tool: 'select', sel: new Set(), hold: new Set(), cam: { x: 0, y: 0, z: 1 }, kind: '', finger: local.get('finger', true), ro: false };
const brush = local.get('brush', { t: 'p', c: '#ff4d3d', size: 6, op: 1, esize: 40 });
let db = null, assets = null, downloads = null, ready = false;
const blobs = new Map();
const src = id => blobs.get(id) || DESK?.src?.(id) || (DESK?.base || '/') + '_blob/' + encodeURIComponent(id);

/* ============ хмара: черга записів ============ */
const Q = new Map(); let busy = 0, failed = false;
function write(path, op, data) {
  if (!db || S.ro) return;
  let e = Q.get(path); if (!e) Q.set(path, e = { next: null, on: false });
  e.next = op === 'update' && e.next && e.next.op !== 'delete' ? { op: e.next.op, data: { ...e.next.data, ...data } } : { op, data };
  pump();
}
function pump() {
  for (const [path, e] of Q) { if (busy >= 4) break; if (!e.on && e.next) run(path, e) }
  status();
}
async function run(path, e) {
  e.on = true; busy++; const job = e.next; e.next = null;
  for (let n = 0; ; n++) {
    try { const d = db.doc(path); await (job.op === 'delete' ? d.delete() : d[job.op](job.data)); failed = false; break }
    catch (x) {
      if (['unavailable', 'resource_exhausted', 'upstream_error'].includes(x?.code) && n < 5) { await wait(600 * 2 ** n + Math.random() * 400); continue }
      if (x?.code === 'invalid_argument' && job.op === 'update') break; // запис видалили з іншого пристрою
      failed = true; toast(x?.code === 'quota_exceeded' ? 'Сховище записів заповнене. Видали зайве й очисти кошик.' : DESK ? 'Не вдалося зберегти зміну: ' + (x?.message || '') : 'Не вдалося зберегти зміну в хмару. Перевір інтернет.'); break;
    }
  }
  busy--; e.on = false; if (!e.next) Q.delete(path);
  pump(); binds.forEach(b => b.rec());
}
const binds = new Set();
function bind(path, map, on, first) {
  if (!db) { first?.(); return () => { } }
  let docs = null, raw = new Map(), got = false;
  const b = {
    rec() {
      if (!docs) return; const seen = new Set();
      for (const d of docs) {
        seen.add(d.id); if (Q.has(path + '/' + d.id) || S.hold.has(d.id)) continue;
        const v = d.data(); if (raw.get(d.id) === v && map.has(d.id)) continue;
        raw.set(d.id, v); map.set(d.id, { ...v, id: d.id }); on(d.id);
      }
      for (const [id, v] of [...map]) if (!seen.has(id) && !v.tmp && !v.auto && !Q.has(path + '/' + id)) { map.delete(id); raw.delete(id); on(id) }
      if (!got) { got = true; first?.() }
    }
  };
  const t = setTimeout(() => toast('Хмара довго не відповідає. Дані з’являться, щойно буде зв’язок.', 6000), 10000);
  const off = db.collection(path).onSnapshot(s => { if (!s.metadata.fromCache) clearTimeout(t); if (s.metadata.fromCache && s.empty && !got) return; docs = s.docs; b.rec() }, () => { clearTimeout(t); toast('Зв’язок із хмарою втрачено. Перезавантаж сторінку.', 8000) });
  binds.add(b);
  return () => { clearTimeout(t); off(); binds.delete(b) };
}

/* ============ папки й дошки ============ */
const kids = p => [...S.nodes.values()].filter(n => (n.parent || null) === p && !n.trash).sort((a, b) => (a.kind === b.kind ? (a.ord || 0) - (b.ord || 0) : a.kind === 'folder' ? -1 : 1));
const open = new Set(local.get('open', []));
function drawTree() {
  const q = $('#find').value.trim().toLowerCase(); let h = '';
  const row = (n, d) => {
    const f = n.kind === 'folder', cur = S.view.id === n.id;
    h += `<div class="nd ${open.has(n.id) ? 'open' : ''} ${cur ? 'cur' : ''}" data-n="${esc(n.id)}" data-k="${f ? 'folder' : 'board'}" draggable="true" style="padding-left:${d * 16}px">${f ? `<button class="car" aria-label="Розгорнути">${ic('caret')}</button>` : '<i style="width:26px;flex:none"></i>'}${ic(f ? 'folder' : 'board')}<span>${esc(n.name)}</span>${S.ro ? '' : `<button class="more" aria-label="Дії">${ic('more')}</button>`}</div>`;
    if (f && open.has(n.id) && !q) kids(n.id).forEach(k => row(k, d + 1));
  };
  if (q) [...S.nodes.values()].filter(n => !n.trash && alive(n) && n.name.toLowerCase().includes(q)).forEach(n => row(n, 0)); else kids(null).forEach(n => row(n, 0));
  $('#tree').innerHTML = h || `<p class="mute" style="padding:0 10px">${q ? 'Нічого не знайдено' : 'Тут будуть твої папки й дошки'}</p>`;
}
const alive = n => { for (let g = 0; n && g < 50; g++) { if (n.trash) return false; if (!n.parent) return true; n = S.nodes.get(n.parent) } return false };
function addNode(kind, parent, name, id0) {
  if (parent && parent === S.board) pinCards();
  const n = { id: id0 || uid(), kind, name, parent: parent || null, ord: Date.now() }; S.nodes.set(n.id, n); const { id, ...d } = n; write('nodes/' + id, 'set', d);
  if (parent) { open.add(parent); local.set('open', [...open]) } nodesChanged(); return n;
}
const setNode = (id, f) => { Object.assign(S.nodes.get(id), f); write('nodes/' + id, 'update', f); nodesChanged() };
const isF = id => S.nodes.get(id)?.kind === 'folder', upper = () => S.nodes.get(S.view.id)?.parent || null; // папка відкривається як дошка, де лежать картки
const curFolder = () => S.view.k !== 'board' ? null : isF(S.view.id) ? S.view.id : upper();
async function create(kind, parent, at) {
  const name = await ask({ title: kind === 'folder' ? 'Нова папка' : 'Нова дошка', value: kind === 'folder' ? 'Нова папка' : 'Нова дошка', ok: 'Створити' }); if (!name) return;
  const n = addNode(kind, parent, name); if (at && S.board === parent && S.items.has(n.id)) patch(n.id, { x: at.x - CW / 2, y: at.y - CH / 2 }); if (kind === 'board') go('board', n.id);
}
/* рядок, за яким Claude знаходить дошку в папці Lethe */
async function copyPath(id) {
  const n = S.nodes.get(id); if (!DESK || !n) return; const web = `Google Drive › Lethe › data › items-${id}`, mk = async () => `${isF(id) ? 'Папка' : 'Дошка'} Lethe «${n.name}»: ${DESK.web ? web : await DESK.call('where', id)}`;
  try { if (DESK.web && window.ClipboardItem) await navigator.clipboard.write([new ClipboardItem({ 'text/plain': new Blob([`${isF(id) ? 'Папка' : 'Дошка'} Lethe «${n.name}»: ${web}`], { type: 'text/plain' }) })]); else await navigator.clipboard.writeText(await mk()); if (S.clip) S.clip.old = true; toast(`Шлях до «${n.name}» скопійовано. Встав його в чат.`, 2500) } catch (x) { console.error(x); toast('Не вдалося скопіювати. Спробуй ще раз.') }
}
/* посилання на дошку для всіх. Відкриває доступ вебверсія, бо вона вже ввійшла в Google Drive; програма лише кличе її */
const SITE = 'https://tarasilkov.github.io/lethe/'; let sharing = false;
const copyLink = u => navigator.clipboard.writeText(u).then(() => toast('Посилання скопійовано', 2000), () => ask({ title: 'Посилання на дошку', value: u, ok: 'Готово' }));
function shareMenu(btn, id) {
  const n = S.nodes.get(id); if (!n || n.kind !== 'board') return; if (!n.share?.u) return shareBoard(id);
  pop(btn, `<b class="h">Знімок від ${esc(new Date(n.share.at).toLocaleString('uk', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }))}</b>` + mb('c', 'copy', 'Скопіювати посилання') + mb('u', 'redo', 'Оновити те, що бачать люди') + '<hr>' + mb('x', 'close', 'Закрити доступ', 'red'), a => { if (a === 'c') copyLink(n.share.u); if (a === 'u') shareBoard(id); if (a === 'x') unshare(id) });
}
const viaSite = id => window.open(SITE + '#share-' + id, '_blank', 'noopener');
async function shareBoard(id) {
  const n = S.nodes.get(id); if (!n || sharing) return; const again = !!n.share?.u;
  if (!DESK.web) { if (await ask({ title: again ? 'Оновити посилання?' : 'Поділитися дошкою?', text: again ? 'Відкриється Lethe у браузері й оновить знімок. Посилання лишиться тим самим.' : 'Відкриється Lethe у браузері: там ти ввійшов у свій Google Drive. Посилання з’явиться і там, і тут.', ok: 'Відкрити' })) viaSite(id); return }
  if (!again && !await ask({ title: `Поділитися «${n.name}»?`, text: 'Дошку й усі її файли зможе відкрити кожен, хто має посилання, без входу. Змінити вони нічого не зможуть.', ok: 'Створити посилання' })) return;
  sharing = true; try {
    toast('Готую посилання…', 120000); const r = await DESK.call('share', id, (i, t) => toast(`Відкриваю файли: ${i} з ${t}`, 60000)); $('#toast').classList.remove('on');
    let key = [...S.nodes.values()].map(x => x.share?.u?.split('.html#')[1]?.replace(/^[^.]+\./, '')).find(Boolean) || local.get('viewKey', ''), bad = key ? await DESK.call('tryKey', r.f, key) : ' ';
    setNode(id, { share: { f: r.f, at: Date.now(), u: key ? r.view + '.' + key : '' } });
    while (bad) {
      key = await ask({ title: 'Потрібен ключ для перегляду', text: (bad.trim() ? `Google не прийняв ключ: ${bad.replace(/\.$/, '')}. ` : 'Це один раз. ') + 'Створи API key на сторінці https://console.cloud.google.com/apis/credentials?project=lethe-518520 і встав його сюди.', value: '', ok: 'Далі' }); if (!key) { await DESK.call('unshare', id); setNode(id, { share: null }); return toast('Посилання не створено') }
      toast('Перевіряю ключ…', 30000); bad = /^[\w.-]{20,200}$/.test(key) ? await DESK.call('tryKey', r.f, key) : 'це не схоже на API key'; $('#toast').classList.remove('on');
    }
    local.set('viewKey', key); const u = r.view + '.' + key; setNode(id, { share: { f: r.f, at: Date.now(), u } });
    if (await ask({ title: again ? 'Посилання оновлено' : 'Посилання готове', text: r.heavy ? `Для ${r.heavy} відео ще немає легкої версії, тож дошка вантажитиметься довше. Її робить Lethe на комп’ютері. Коли закінчить, онови посилання.` : r.lost ? `Ще не долетіли до Drive файли: ${r.lost}. Онови посилання трохи згодом, щоб вони з’явилися.` : 'Коли зміниш дошку, натисни «Оновити те, що бачать люди» в її меню.', value: u, ok: 'Скопіювати' })) copyLink(u);
  } catch (x) { console.error(x); toast('Не вдалося поділитися: ' + (x?.message || 'спробуй ще раз'), 8000) } finally { sharing = false }
}
async function unshare(id) {
  const n = S.nodes.get(id); if (!n?.share || sharing) return; if (!await ask({ title: 'Закрити доступ?', text: DESK.web ? 'Посилання перестане працювати в усіх. Сама дошка лишиться.' : 'Доступ закривається в браузері. Там у меню дошки вибери «Закрити доступ».', ok: DESK.web ? 'Закрити доступ' : 'Відкрити' })) return; if (!DESK.web) return viaSite(id);
  sharing = true; try { toast('Закриваю доступ…', 120000); await DESK.call('unshare', id); setNode(id, { share: null }); toast('Доступ закрито') } catch (x) { console.error(x); toast('Не вдалося закрити доступ: ' + (x?.message || 'спробуй ще раз'), 8000) } finally { sharing = false }
}
async function wantShare() { const id = DESK?.want?.(); if (!id) return; for (let i = 0; i < 80 && !S.nodes.has(id); i++) await wait(250); if (!S.nodes.has(id)) return toast('Ця дошка ще не долетіла до Google Drive. Спробуй за хвилину.', 7000); go('board', id); shareMenu($('#menu'), id) }
function nodeMenu(btn, id) {
  const n = S.nodes.get(id), f = n.kind === 'folder';
  pop(btn, (f ? mb('b', 'plus', 'Нова дошка тут') + mb('f', 'folderPlus', 'Нова папка тут') + '<hr>' : '') + mb('r', 'edit', 'Перейменувати') + mb('m', 'move', 'Перемістити в…') + (f ? '' : (DESK ? mb('p', 'copy', 'Скопіювати шлях до дошки') : '') + mb('c', 'dup', 'Зробити копію дошки…') + mb('s', 'save', 'Зберегти файлом у проєкт') + (DESK ? mb('l', 'link', n.share ? 'Посилання на дошку…' : 'Поділитися посиланням…') : '')) + '<hr>' + mb('d', 'trash', 'У кошик', 'red'), async a => {
    if (a === 'l') return shareMenu(btn, id); if (a === 'p') copyPath(id); if (a === 'c') boardCopy(id); if (a === 's') boardFile(id); if (a === 'b') create('board', id); if (a === 'f') create('folder', id);
    if (a === 'r') { const v = await ask({ title: 'Перейменувати', value: n.name }); if (v) setNode(id, { name: v }) }
    if (a === 'm') pickNode(btn, 'folder', id, p => setNode(id, { parent: p || null }));
    if (a === 'd') { if (S.board && S.items.get(id)?.type === 'node') return remove([id]); setNode(id, { trash: Date.now() }); if (S.view.id && !alive(S.nodes.get(S.view.id) || {})) go('home', null); toast('Перенесено в кошик') }
  });
}
const inside = (id, p) => { for (let g = 0; p && g < 50; g++) { if (p === id) return true; p = S.nodes.get(p)?.parent } return false };
function pickNode(btn, kind, skip, cb) {
  let h = `<b class="h">${kind === 'folder' ? 'Куди перемістити' : 'На яку дошку'}</b>` + (kind === 'folder' ? mb('', 'all', 'Головна') : '');
  const rec = (p, path) => kids(p).forEach(n => { if (n.id === skip && kind === 'folder') return; if (n.id !== skip && (n.kind === kind || kind === 'board')) h += mb(n.id, n.kind, path + n.name); if (n.kind === 'folder') rec(n.id, path + n.name + ' / ') });
  rec(null, ''); pop(btn, h, cb);
}
$('#tree').onclick = e => {
  const r = e.target.closest('.nd'); if (!r) return; const id = r.dataset.n;
  if (e.target.closest('.more')) return nodeMenu(e.target.closest('.more'), id);
  if (r.dataset.k === 'folder') { const c = e.target.closest('.car'); if (c || !open.has(id)) { open.has(id) ? open.delete(id) : open.add(id); local.set('open', [...open]) } if (!c) go('home', id); else drawTree() } else go('board', id);
};
let dragNode = null;
$('#tree').ondragstart = e => { dragNode = e.target.closest?.('.nd')?.dataset.n || null; e.dataTransfer.setData('text/plain', ''); e.dataTransfer.effectAllowed = 'move' };
addEventListener('dragend', () => { dragNode = null; $$('.drop').forEach(x => x.classList.remove('drop')) });
$('#tree').ondragover = e => { $$('.drop').forEach(x => x.classList.remove('drop')); const r = e.target.closest('.nd'); if (dragNode) e.preventDefault(); if (r && (!dragNode || r.dataset.k === 'folder')) r.classList.add('drop') };
function dropNode(e) {
  const r = e.target.closest?.('.nd'), id = dragNode; dragNode = null; if (!e.target.closest?.('#tree')) return;
  let p = null; if (r) p = r.dataset.k === 'folder' ? r.dataset.n : S.nodes.get(r.dataset.n).parent || null;
  if (inside(id, p)) return; setNode(id, { parent: p, ord: Date.now() });
}
$('#find').oninput = drawTree;
$('#newBoard').onclick = () => create('board', curFolder()); $('#newFolder').onclick = () => create('folder', curFolder());
const setNav = v => { document.body.classList.toggle('nonav', !v); if (innerWidth > 820) local.set('nav', v); requestAnimationFrame(resize) };
$('#navHide').onclick = () => setNav(false); $('#navShow').onclick = () => setNav(true);
$('#toGallery').onclick = () => go('home', S.view.k === 'board' ? upper() : null); $('#openTrash').onclick = () => go('trash');
$('main').addEventListener('pointerdown', () => { if (innerWidth <= 820 && !document.body.classList.contains('nonav')) setNav(false) });

/* ============ навігація та галерея ============ */
let unboard = [], untrash = null, trash = new Map();
function go(k, id = null) {
  if (k === 'home' && id) k = 'board'; if (k === 'board' && !S.nodes.has(id)) { k = 'home'; id = null }
  commitNote(); closeBoard(); untrash?.(); untrash = null;
  S.view = { k, id }; local.set('view', S.view); if (!DESK?.view) try { history.replaceState(null, '', k === 'board' ? '#b-' + id : location.pathname + location.search) } catch { } document.body.classList.toggle('board', k === 'board');
  $('#stage').hidden = k !== 'board'; $('#gallery').hidden = k === 'board';
  if (innerWidth <= 820 && k === 'board') document.body.classList.add('nonav');
  if (k === 'board') openBoard(id);
  if (k === 'trash') { trash = new Map(); untrash = bind('trash', trash, () => drawGallery()) }
  nodesChanged(); drawKinds();
}
function nodesChanged() {
  drawTree(); if (!$('#gallery').hidden) drawGallery(); cards();
  const n = S.nodes.get(S.view.id); $('#where').textContent = S.view.k === 'board' ? n?.name || '' : '';
  $('#toGallery').hidden = S.view.k === 'home'; $('#toGallery').textContent = S.view.k === 'board' && S.nodes.get(upper())?.name || 'Галерея';
}
function tile(n) {
  if (n.kind === 'folder') { const c = kids(n.id).length; return `<div class="tile" data-n="${esc(n.id)}"><div class="cov fold n1">${ic('folder')}</div><div>${esc(n.name)}</div><small>${c ? c + ' ' + plural(c, 'елемент', 'елементи', 'елементів') : 'порожня'}</small></div>` }
  const c = (n.cov || []).slice(0, 4);
  return `<div class="tile" data-n="${esc(n.id)}"><div class="cov n${c.length}">${c.map(a => `<img src="${esc(src(a))}" alt="" loading="lazy" draggable="false">`).join('') || ic('board')}</div><div>${esc(n.name)}</div><small>${n.n ? n.n + ' ' + plural(n.n, 'реф', 'рефи', 'рефів') : 'порожня'}</small></div>`;
}
const plural = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? b : c;
function drawGallery() {
  if (!ready) return; const g = $('#gallery');
  if (S.view.k === 'trash') {
    const L = [...[...S.nodes.values()].filter(n => n.trash).map(n => ({ id: n.id, at: n.trash, name: n.name, ic: n.kind, node: 1 })), ...[...trash.values()].map(t => ({ id: t.id, at: t.at, name: t.item?.name || t.item?.text || t.item?.url || 'Без назви', ic: t.item?.type, pv: t.item?.type === 'image' ? t.item.th || t.item.a : t.item?.po }))].sort((a, b) => b.at - a.at);
    g.innerHTML = `<div class="ghead"><h2>Кошик</h2>${L.length && !S.ro ? '<button class="go" id="purge">Очистити кошик</button>' : ''}</div>` + (L.map(x => `<div class="tr"><div class="pv">${x.pv ? `<img src="${esc(src(x.pv))}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:6px">` : ic(I[x.ic] ? x.ic : 'image')}</div><span>${esc(x.name)}</span>${S.ro ? '' : `<button data-back="${esc(x.id)}" data-node="${x.node || ''}">Повернути</button>`}</div>`).join('') || '<p class="mute">Кошик порожній. Видалене потрапляє сюди, і його можна повернути.</p>');
    return;
  }
  const L = kids(S.view.id), n = S.nodes.get(S.view.id);
  if (!L.length && !S.view.id) g.innerHTML = `<div class="empty"><img class="jar" src="leta-jar.svg" alt=""><b>Lethe</b><p class="tag">І канули вони в Лету</p><p>Створи дошку й накидай туди картинок, відео та музики. ${DESK ? 'Усе лежатиме в папці Lethe, а Google Drive перенесе її на твої інші комп’ютери.' : 'Усе збережеться в хмарі та з’явиться на кожному твоєму пристрої.'}</p>${S.ro ? '' : '<button class="go" id="gNew">Створити дошку</button><button class="txt" id="gPur">Перенести дошку з PureRef</button>'}</div>`;
  else g.innerHTML = `<h2>${esc(n?.name || 'Галерея')}</h2>` + (L.length ? `<div class="gr">${L.map(tile).join('')}</div>` : `<p class="mute">У цій папці ще порожньо.</p>${S.ro ? '' : '<button class="go" id="gNew">Створити дошку</button>'}`);
}
for (const q of ['#gallery', '#world']) $(q).addEventListener('error', e => e.target.tagName === 'IMG' && e.target.closest('.tile') && e.target.remove(), true);
$('#gallery').onclick = async e => {
  if (e.target.id === 'gNew') return create('board', S.view.id);
  if (e.target.id === 'gPur') return $('#fromPur').click(); if (e.target.id === 'purge') return purge(0);
  const b = e.target.closest('[data-back]');
  if (b) {
    const id = b.dataset.back;
    if (b.dataset.node) { const n = S.nodes.get(id), p = n.parent && S.nodes.get(n.parent); setNode(id, { trash: null, ...(p && !alive(p) ? { parent: null } : {}) }) }
    else { const t = trash.get(id); if (!t) return; const n = S.nodes.get(t.board); if (!n) return toast('Дошки, де це лежало, більше немає'); if (!alive(n)) return toast(`Спершу поверни дошку «${n.name}»`); trash.delete(id); write(`boards/${t.board}/items/${id}`, 'set', { ...t.item }); write('trash/' + id, 'delete') }
    drawGallery(); return toast('Повернуто');
  }
  const t = e.target.closest('[data-n]'); if (t) { const n = S.nodes.get(t.dataset.n); if (n.kind === 'folder') { open.add(n.id); go('home', n.id) } else go('board', n.id) }
};
const orig = it => it.o || it.a, files = it => [it?.a, it?.th, it?.po, it?.lo, it?.o].filter(Boolean); /* o: робочий файл .ai, а показуємо його картинку */ // a: оригінал, th: мала картинка, po: кадр відео, lo: легке відео для дошки
async function purge(old = 0) {
  if (!old && !await ask({ title: 'Очистити кошик?', text: 'Файли зникнуть назавжди на всіх пристроях.', ok: 'Видалити назавжди' })) return;
  if (!old) toast('Очищаю…', 20000); if (S.clip?.cut) S.clip = null; let bad = 0; const due = at => !old || at < old;
  const kill = async ids => { for (const id of ids) try { await assets?.delete(id) } catch { bad++ } };
  try {
    for (const t of [...trash.values()].filter(t => due(t.at))) { await kill(files(t.item)); trash.delete(t.id); write('trash/' + t.id, 'delete') }
    const dead = []; const rec = n => { dead.push(n); [...S.nodes.values()].filter(k => k.parent === n.id).forEach(rec) }; [...S.nodes.values()].filter(n => n.trash && due(n.trash)).forEach(rec);
    for (const n of new Set(dead)) {
      if (db) for (const c of ['items', 'ink']) { const s = await db.collection(`boards/${n.id}/${c}`).get(); for (const d of s.docs) { if (c === 'items') await kill(files(d.data())); write(`boards/${n.id}/${c}/${d.id}`, 'delete') } }
      if (n.parent && DESK?.has(`boards/${n.parent}/items/${n.id}`)) write(`boards/${n.parent}/items/${n.id}`, 'delete');
      if (n.share && DESK?.web) await DESK.call('unshare', n.id).catch(() => { }); S.nodes.delete(n.id); write('nodes/' + n.id, 'delete');
    }
    if (!old) toast(bad ? 'Кошик очищено, але частину файлів видалити не вдалося' : 'І канули вони в Лету. Цього разу назавжди', 4500);
  } catch { toast('Не вдалося очистити до кінця. Спробуй ще раз.') }
  nodesChanged(); usage();
}

/* ============ дошка ============ */
const stage = $('#stage'), world = $('#world'), els = new Map();
const pend = new Map(); // завантаження, що тривають: id → {board,it}
let U = [], R = [], chunk = null, loaded = false;
const ipath = id => `boards/${S.board}/items/${id}`;
const bare = it => { const { id, tmp, err, auto, ...d } = it; return d };
/* картки дощок у папці. Поки їх не рухали, місце рахується саме (auto) й нікуди не пишеться: так інший пристрій, що ще не дочитав диск, не зіб’є розкладку */
const CW = 240, CH = 232, off = new Map();
const isCard = id => S.items.get(id)?.type === 'node';
function cardIn(id) { const it = S.items.get(id), n = it?.type === 'node' && S.nodes.get(id); if (it?.type === 'node' && !(n && !n.trash && n.parent === S.board)) { S.items.delete(id); off.set(id, it) } }
function cards() {
  if (!S.board || !loaded || !isF(S.board)) return; if (op?.old) { clearTimeout(cards.t); cards.t = setTimeout(cards, 300); return }
  const gone = []; for (const [id, it] of [...S.items]) if (it.type === 'node') { cardIn(id); if (it.auto || !S.items.has(id)) { S.items.delete(id); gone.push(id) } }
  const L = kids(S.board).filter(n => !S.items.has(n.id)); let i = 0;
  for (const n of L) { const o = off.get(n.id); if (o && !o.auto) { S.items.set(n.id, o); off.delete(n.id) } }
  const taken = [...S.items.values()]; for (const n of L) if (!S.items.has(n.id)) {
    let x, y; do { x = i % 4 * (CW + 28); y = Math.floor(i / 4) * (CH + 28); i++ } while (taken.some(t => t.x < x + CW && t.x + t.w > x && t.y < y + CH && t.y + t.h > y));
    S.items.set(n.id, { id: n.id, type: 'node', x, y, w: CW, h: CH, z: 0, auto: 1 });
  }
  for (const id of new Set([...gone, ...kids(S.board).map(n => n.id)])) drawItem(id); inkSoon(); later();
}
function pinCards() { if (S.ro || !isF(S.board)) return; for (const it of S.items.values()) if (it.auto) { delete it.auto; write(ipath(it.id), 'set', bare(it)) } }
function moveCards(ids, to) {
  const L = ids.filter(i => isCard(i) && !inside(i, to)); if (!L.length) return toast('Папку не можна покласти саму в себе'); const from = S.board; pinCards();
  act(() => L.forEach(i => setNode(i, { parent: to || null })), () => L.forEach(i => setNode(i, { parent: from }))); S.sel.clear(); selUI(); toast(`Перенесено в «${S.nodes.get(to)?.name || 'Галерея'}»`);
}
let wentAt = 0; const enter = id => { if (Date.now() - wentAt < 350) return; wentAt = Date.now(); if (isF(id)) { open.add(id); local.set('open', [...open]) } go('board', id) };
function openBoard(id) {
  S.board = id; S.items = new Map(); S.ink = new Map(); S.sel.clear(); S.kind = ''; U = []; R = []; chunk = null; loaded = false; off.clear(); paths.clear();
  for (const p of pend.values()) if (p.board === id) S.items.set(p.it.id, p.it);
  world.textContent = ''; els.clear(); resize();
  const c = local.get('cam.' + id, null); if (c) S.cam = c; else S.cam = { x: 200, y: 200, z: 1 };
  for (const i of S.items.keys()) drawItem(i);
  unboard = [bind(`boards/${id}/items`, S.items, i => { cardIn(i); clearTimeout(cards.t); cards.t = setTimeout(cards, 30); drawItem(i); inkSoon(); later() }, () => { loaded = true; cards(); if (!c) fit(undefined, isF(id) ? 1 : 4); later(); cover() }), bind(`boards/${id}/ink`, S.ink, () => { strokesDirty = true; inkSoon() }, () => setTimeout(() => S.board === id && loaded && tidyInk(), 2500))];
  if (!db) loaded = true; view(); later(); setTool(S.tool);
}
function closeBoard() { if (!S.board) return; if (op) cancelOp(); coverNow(S.board); local.set('cam.' + S.board, S.cam); unboard.forEach(f => f()); unboard = []; S.board = null; S.hold.clear(); world.querySelectorAll('video').forEach(v => { v.pause(); v.removeAttribute('src') }) }
let laterT; const later = () => { clearTimeout(laterT); laterT = setTimeout(() => { if (S.board) { drawKinds(); hint(); selUI(); media() } }, 60) };
function hint() {
  const h = $('#hint'); h.hidden = !loaded || S.items.size > 0 || S.ink.size > 0;
  if (!h.hidden) h.innerHTML = isF(S.board) ? '<img class="jar" src="leta-jar.svg" alt=""><b>У цій папці ще порожньо</b><span>Створи дошку кнопкою «Дошка» ліворуч або перетягни сюди картинки, відео й музику.</span>' : '<img class="jar" src="leta-jar.svg" alt=""><b>Перетягни сюди референси</b><span>Картинки, GIF, відео й музику з комп’ютера, з Фото на iPad або прямо з браузера. Можна й просто вставити через Ctrl+V.</span>';
}
function drawKinds() {
  const k = $('#kinds'); if (S.view.k !== 'board') { k.innerHTML = ''; return }
  const c = {}; for (const i of S.items.values()) c[i.type] = (c[i.type] || 0) + 1;
  k.innerHTML = [['', 'all', isF(S.board) ? 'Усе в папці' : 'Усе на дошці', S.items.size], ['node', 'board', 'Дошки'], ['dir', 'folder', 'Папки'], ['image', 'image', 'Зображення'], ['video', 'video', 'Відео'], ['audio', 'audio', 'Музика'], ['link', 'link', 'Посилання'], ['note', 'note', 'Нотатки']].filter(x => !x[0] || c[x[0]]).map(([t, i, n, q]) => `<button data-t="${t}" class="${S.kind === t ? 'on' : ''}">${ic(i)}${n}<b>${q ?? c[t]}</b></button>`).join('');
}
$('#kinds').onclick = e => { const b = e.target.closest('button'); if (!b) return; S.kind = b.dataset.t; drawKinds(); for (const [id, el] of els) el.classList.toggle('dim', !!S.kind && S.items.get(id)?.type !== S.kind); if (S.kind) fit([...S.items.values()].filter(i => i.type === S.kind)) };

const host = u => { try { return new URL(u).hostname.replace(/^www\./, '') } catch { return '' } };
const hex = c => /^#[0-9a-f]{3,8}$/i.test(c);
const famOf = f => f ? `"${String(f).replace(/["\\;{}<>]/g, '').slice(0, 80)}",-apple-system,Inter,"Segoe UI",sans-serif` : '';
function noteLook(d, it) { const s = d.style; s.background = it.bg === 'none' ? 'transparent' : hex(it.bg) ? it.bg : '#ffd866'; s.color = hex(it.tc) ? it.tc : it.bg === 'none' ? '#ffffff' : '#1c1c1e'; s.fontSize = (+it.fs || 18) + 'px'; s.fontFamily = famOf(it.ff); s.fontWeight = it.b ? 700 : 400; s.fontStyle = it.i ? 'italic' : ''; s.textAlign = ['center', 'right'].includes(it.al) ? it.al : 'left' }
function drawItem(id) {
  const it = S.items.get(id); let el = els.get(id);
  if (!it) { el?.remove(); els.delete(id); if (S.sel.delete(id)) selUI(); return }
  const nd = it.type === 'node' && S.nodes.get(id), sig = nd ? tile(nd) : [it.type, it.a, it.th, it.po, it.lo, it.tmp, it.err, it.path, it.win, it.name, it.text, it.url, it.bg, it.fs, it.title, it.tc, it.ff, it.b, it.i, it.al].join('|');
  if (!el) { el = document.createElement('div'); el.dataset.id = id; els.set(id, el); world.append(el) }
  if (el._sig !== sig && !el.querySelector('textarea')) {
    el._sig = sig; el.textContent = '';
    if (nd) el.innerHTML = sig;
    else if (it.type === 'image') { if (it.a || it.loc) { const m = new Image(); m.draggable = false; m.alt = it.name || ''; m.decoding = 'async'; m.src = it.loc || src(it.th || it.a); m.onerror = () => { if (it.th && !m._f) { m._f = 1; m.src = src(it.a) } else if (DESK && !it.loc) { m.remove(); el.insertAdjacentHTML('beforeend', '<div class="wait">Ще синхронізується…</div>') } }; el.append(m) } }
    else if (it.type === 'video') { const v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'none'; v.onerror = () => { if (!DESK?.view && v.getAttribute('src') && !v._big && it.lo && it.a) { v._big = 1; v.removeAttribute('src'); later() } }; if (it.po) v.poster = src(it.po); el.append(v); el.insertAdjacentHTML('beforeend', `<span class="vm">${mmss(it.dur)}</span>`) }
    else if (it.type === 'audio') { const pk = it.pk || Array(48).fill(.35); el.innerHTML = `<div class="card"><div class="pl" data-act="play">${ic('play')}</div><div class="bd"><div class="nm">${esc(it.name)}</div><div class="wave" data-act="seek">${pk.map(p => `<i style="height:${clamp(+p * 100, 6, 100)}%"></i>`).join('')}</div><small>${mmss(it.dur)}</small></div></div>` }
    else if (it.type === 'dir' && it.win) dwShell(it, el);
    else if (it.type === 'dir') el.innerHTML = `<div class="dirc" title="${esc(it.path || '')}"><svg viewBox="0 0 64 52" aria-hidden="true"><path d="M3 11.500Q3 5 9.500 5H20q2.600 0 4.600 1.700l2.900 2.500Q29.300 10.700 31.700 10.700H54.500Q61 10.700 61 17.200V30H3z" fill="url(#dirB)"/><rect x="3" y="15.500" width="58" height="33" rx="6.500" fill="url(#dirF)"/><path d="M4 21.500Q4.300 16 9.500 16H54.500Q59.700 16 60 21.500" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".9"/></svg><b>${esc(it.name || 'Папка')}</b></div>`;
    else if (it.type === 'link') { const ok = /^https?:\/\//.test(it.url); el.innerHTML = `<div class="card lk"><div class="bd"><div class="nm">${esc(it.title || it.url)}</div><small>${esc(host(it.url))}</small></div>${ok ? `<a href="${esc(it.url)}" target="_blank" rel="noopener">Відкрити</a>` : ''}</div>` }
    else if (it.type === 'note') { const d = document.createElement('div'); d.className = 'note'; d.textContent = it.text || ''; noteLook(d, it); el.append(d) }
    if (it.err) { const d = document.createElement('div'); d.className = 'err'; d.innerHTML = '<div></div><u data-act="retry">Повторити</u>'; d.firstChild.textContent = it.err; el.append(d) }
  }
  el.className = `it ${it.flip ? 'flip' : ''} ${it.gray ? 'gray' : ''} ${it.tmp ? 'tmp' : ''} ${it.err ? 'bad' : ''} ${S.sel.has(id) ? 'sel' : ''} ${S.kind && it.type !== S.kind ? 'dim' : ''}`;
  place(it, el); if (it.type === 'dir' && it.win && el._sub !== (it.sub || []).join('/')) dwLoad(id);
  if (it.type === 'audio') audioMark(id);
}
function place(it, el = els.get(it.id)) { const s = el.style; s.transform = `translate(${it.x}px,${it.y}px)`; s.width = it.w + 'px'; s.height = it.h + 'px'; s.zIndex = Math.round(it.z || 0) % 2e9; if (it.type === 'audio' || it.type === 'link') s.fontSize = it.w / 18 + 'px'; if (it.type === 'node') s.fontSize = it.w / 16 + 'px'; if (it.type === 'dir') s.fontSize = (it.win ? it.fs || 14 : it.w / 11) + 'px' }
const topZ = () => Math.max(0, ...[...S.items.values()].map(i => i.z || 0)) + 1;

/* зміни + історія */
function act(redo, undo) { redo(); U.push({ redo, undo }); if (U.length > 200) U.shift(); R.length = 0; hist() }
const hist = () => { $('#undo').disabled = !U.length; $('#redo').disabled = !R.length };
function undo() { const a = U.pop(); if (a) { a.undo(); R.push(a) } hist(); selUI() }
function redo() { const a = R.pop(); if (a) { a.redo(); U.push(a) } hist(); selUI() }
$('#undo').onclick = undo; $('#redo').onclick = redo;
function patch(id, f) { const it = S.items.get(id); if (!it) return; pinCards(); Object.assign(it, f); if (!it.tmp) write(ipath(id), 'update', f); drawItem(id); if ('x' in f || 'w' in f) inkSoon(); later() }
function change(list) { // [[id,{нове}]]
  const old = list.map(([id, f]) => [id, Object.fromEntries(Object.keys(f).map(k => [k, S.items.get(id)?.[k] ?? null]))]);
  act(() => list.forEach(a => patch(...a)), () => old.forEach(a => patch(...a)));
}
const binned = new Set();
function put(it) { pinCards(); S.items.set(it.id, it); if (!it.tmp) { write(ipath(it.id), 'set', bare(it)); if (binned.delete(it.id)) write('trash/' + it.id, 'delete') } drawItem(it.id); inkSoon(); later(); cover() }
function drop(id) { const it = S.items.get(id); if (!it) return; if (playing.id === id) stopAudio(); S.items.delete(id); if (it.tmp) pend.delete(id); else { binned.add(id); write('trash/' + id, 'set', { board: S.board, at: Date.now(), item: bare(it) }); write(ipath(id), 'delete') } drawItem(id); inkSoon(); later(); cover() }
function remove(ids) {
  const A = ids.map(i => S.items.get(i)).filter(Boolean), L = A.filter(i => i.type !== 'node'), N = A.filter(i => i.type === 'node').map(i => i.id); if (!A.length) return; if (N.length) pinCards();
  act(() => { L.forEach(i => drop(i.id)); N.forEach(i => setNode(i, { trash: Date.now() })) }, () => { L.filter(i => !i.tmp).forEach(put); N.forEach(i => setNode(i, { trash: null })) }); S.sel.clear(); selUI(); if (N.length) toast(N.length > 1 ? 'Перенесено в кошик' : `«${S.nodes.get(N[0]).name}» у кошику`);
}
let covT; function cover(b = S.board) { clearTimeout(covT); covT = setTimeout(() => coverNow(b), 800) }
function coverNow(b) { clearTimeout(covT); { if (S.board !== b || !loaded || S.ro || isF(b)) return; const v = [...S.items.values()].filter(i => !i.tmp); const cov = v.map(i => i.type === 'image' ? i.th || i.a : i.type === 'video' ? i.po : 0).filter(Boolean).slice(0, 4), n = S.nodes.get(b); if (n && (n.n !== v.length || String(n.cov || '') !== String(cov))) setNode(b, { cov, n: v.length }) } }

/* камера */
let W = 0, H = 0, dpr = 1;
const ink = $('#ink'), live = $('#live'), cx = ink.getContext('2d'), lx = live.getContext('2d');
function resize() { if (stage.hidden) return; W = stage.clientWidth; H = stage.clientHeight; dpr = Math.min(2, devicePixelRatio || 1); inkM = Math.round(Math.min(360, Math.max(W, H) * .22)); for (const [c, m] of [[ink, inkM], [live, 0]]) { c.width = (W + 2 * m) * dpr; c.height = (H + 2 * m) * dpr; c.style.width = W + 2 * m + 'px'; c.style.height = H + 2 * m + 'px'; c.style.left = c.style.top = -m + 'px' } inkCam = null; if (S.board) view() }
const roStage = new ResizeObserver(resize); roStage.observe(stage);
const toW = (x, y) => ({ x: (x - S.cam.x) / S.cam.z, y: (y - S.cam.y) / S.cam.z });
let inkM = 0; // запас полотна малюнків за краями екрана
let viewT, camT, lastZ = 0, sharpT; const CHROMIUM = !!self.chrome || /Chrome\//.test(navigator.userAgent); if (CHROMIUM) world.style.willChange = 'transform'; // шар дошки рухає відеокарта, без перемальовування
function view() {
  const { x, y, z } = S.cam; world.style.transform = `translate(${x}px,${y}px) scale(${z})`; if (z !== lastZ) { lastZ = z; world.style.setProperty('--iz', 1 / z); $('#zoom').textContent = Math.round(z * 100) + '%'; if (CHROMIUM) { clearTimeout(sharpT); sharpT = setTimeout(() => { world.style.willChange = 'auto'; requestAnimationFrame(() => requestAnimationFrame(() => world.style.willChange = 'transform')) }, 220) } } // після зуму шар малюється заново, щоб був чіткий
  inkView(); selBox();
  clearTimeout(viewT); viewT = setTimeout(media, 140); clearTimeout(camT); const b = S.board; camT = setTimeout(() => b === S.board && b && local.set('cam.' + b, S.cam), 500);
}
function zoomAt(px, py, k) { const z = clamp(S.cam.z * k, .02, 30), r = z / S.cam.z; S.cam = { x: px - (px - S.cam.x) * r, y: py - (py - S.cam.y) * r, z }; view() }
function bounds(L) { let a = 1 / 0, b = 1 / 0, c = -1 / 0, d = -1 / 0; for (const i of L) { a = Math.min(a, i.x); b = Math.min(b, i.y); c = Math.max(c, i.x + i.w); d = Math.max(d, i.y + i.h) } return { x: a, y: b, w: c - a, h: d - b } }
function fit(L = [...S.items.values()], max = 4) { if (!W) return; if (!L.length) { S.cam = { x: W / 2, y: H / 2, z: 1 }; return view() } const b = bounds(L), z = clamp(Math.min((W - 90) / b.w, (H - 90) / b.h), .02, max); S.cam = { z, x: W / 2 - (b.x + b.w / 2) * z, y: H / 2 - (b.y + b.h / 2) * z }; view() }
$('#zoom').onclick = () => fit();
/* грають лише відео, які видно */
function media() {
  if (!S.board) return; const { x, y, z } = S.cam, V = [];
  for (const [id, el] of els) {
    const it = S.items.get(id); if (!it) continue; const sx = it.x * z + x, sy = it.y * z + y, sw = it.w * z, sh = it.h * z, vis = sx < W + 60 && sy < H + 60 && sx + sw > -60 && sy + sh > -60;
    if (it.type === 'image' && vis && it.th && !it.loc && sw * dpr > 950) { const m = el.querySelector('img'); if (m && !m._f) { m._f = 1; const big = new Image(); big.onload = () => { m.src = big.src }; big.src = src(it.a) } }
    if (it.type === 'video') { const v = el.querySelector('video'); if (v) V.push({ v, it, vis: vis && sw * dpr > 80, d: Math.hypot(sx + sw / 2 - W / 2, sy + sh / 2 - H / 2) }) }
  }
  const on = new Set(V.filter(o => o.vis).sort((a, b) => a.d - b.d).slice(0, 12)), paused = !$('#viewer').hidden || document.hidden;
  for (const o of V) {
    const u = o.it.loc || (o.it.a && src(!o.v._big && o.it.lo || o.it.a)); // на дошці грає легка версія, оригінал лише на весь екран
    if (on.has(o) && !paused && u) { if (!o.v.getAttribute('src')) o.v.src = u; if (o.v.paused) o.v.play().catch(() => { }) }
    else { if (!o.v.paused) o.v.pause(); if (!o.vis && o.v.getAttribute('src') && V.length > 12) { o.v.removeAttribute('src'); o.v.load() } }
  }
}
document.addEventListener('visibilitychange', media);

/* ============ малювання ============ */
const paths = new Map(); let strokes = [], strokesDirty = true, inkCam = null, inkRaf = 0, inkT;
const RAD = { p: p => .25 + .95 * p, l: () => 1, m: () => 1, e: p => .5 + .7 * p };
function seg(P, a, b) { // однаковий обхід, тож nonzero не лишає дірок
  P.moveTo(b.x + b.r, b.y); P.arc(b.x, b.y, b.r, 0, 6.2832, true);
  if (!a) return; const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy); if (l < 1e-6) return; const nx = -dy / l, ny = dx / l;
  P.moveTo(a.x + nx * a.r, a.y + ny * a.r); P.lineTo(b.x + nx * b.r, b.y + ny * b.r); P.lineTo(b.x - nx * b.r, b.y - ny * b.r); P.lineTo(a.x - nx * a.r, a.y - ny * a.r); P.closePath();
}
/* межі штриха */
function boxOf(s) {
  let c = paths.get(s.id); if (c) return c; const f = RAD[s.t] || RAD.l; let x0 = 1 / 0, y0 = 1 / 0, x1 = -1 / 0, y1 = -1 / 0, m = 0;
  for (let i = 0; i < s.p.length; i += 3) { const x = s.x + s.p[i] / s.q, y = s.y + s.p[i + 1] / s.q, r = s.w / 2 * f(s.p[i + 2] / 99); if (r > m) m = r; x0 = Math.min(x0, x - r); y0 = Math.min(y0, y - r); x1 = Math.max(x1, x + r); y1 = Math.max(y1, y + r) }
  paths.set(s.id, c = { x0, y0, x1, y1, m, lod: new Map() }); return c;
}
/* які точки лишити, щоб лінія відхилилась не більше ніж на tol */
function thinOut(X, Y, Q, n, tol) {
  const keep = new Uint8Array(n), st = [0, n - 1]; keep[0] = keep[n - 1] = 1;
  while (st.length) { const b = st.pop(), a = st.pop(); if (b - a < 2) continue; const dx = X[b] - X[a], dy = Y[b] - Y[a], l2 = dx * dx + dy * dy, dr = Q[b] - Q[a]; let w = 0, at = 0; for (let i = a + 1; i < b; i++) { const t = l2 ? clamp(((X[i] - X[a]) * dx + (Y[i] - Y[a]) * dy) / l2, 0, 1) : 0, e = Math.max(Math.hypot(X[i] - X[a] - t * dx, Y[i] - Y[a] - t * dy), Math.abs(Q[i] - Q[a] - t * dr)); if (e > w) { w = e; at = i } } if (w > tol) { keep[at] = 1; st.push(a, at, at, b) } }
  return keep;
}
/* форма штриха для потрібного масштабу: точки, яких на екрані не розрізнити, пропускаємо */
function shape(s, c, k) {
  const L = Math.ceil(Math.log2(k) * 2), old = c.lod.get(L); if (old) return old; const K = 2 ** (L / 2), tol = .22 / K, f = RAD[s.t] || RAD.l, n = s.p.length / 3, X = new Float64Array(n), Y = new Float64Array(n), Q = new Float64Array(n);
  for (let i = 0; i < n; i++) { X[i] = s.x + s.p[i * 3] / s.q; Y[i] = s.y + s.p[i * 3 + 1] / s.q; Q[i] = s.w / 2 * f(s.p[i * 3 + 2] / 99) }
  const keep = thinOut(X, Y, Q, n, tol);
  const P = new Path2D(); let a = null, sum = 0, len = 0, thin = c.m * K < .75, o;
  if (thin) { for (let i = 0; i < n; i++) if (keep[i]) { a ? P.lineTo(X[i], Y[i]) : P.moveTo(X[i], Y[i]); a = 1; sum += Q[i]; len++ } if (len === 1) P.lineTo(X[0] + 1e-3 / K, Y[0]); o = { P, w: 2 * sum / len } } // тонше за півтора пікселя: звичайна лінія
  else { for (let i = 0; i < n; i++) if (keep[i]) { const b = { x: X[i], y: Y[i], r: Q[i] }; seg(P, a, b); a = b } o = { P, w: 0 } }
  if (c.lod.size > 2) c.lod.delete(c.lod.keys().next().value); c.lod.set(L, o); return o;
}
function drawInk() {
  inkRaf = 0; clearTimeout(inkT); if (!S.board || !W) return;
  if (strokesDirty) { strokes = [...S.ink.values()].flatMap(c => c.s || []).sort((a, b) => a.n - b.n); strokesDirty = false }
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, ink.width, ink.height); ink.style.transform = ''; inkCam = { ...S.cam };
  const { x, y, z } = S.cam, M = inkM; cx.lineCap = cx.lineJoin = 'round';
  for (const s of strokes) {
    let k = 1, ox = 0, oy = 0; if (s.a) { const it = S.items.get(s.a); if (!it) continue; k = it.w / s.aw; ox = it.x - s.ax * k; oy = it.y - s.ay * k }
    const c = boxOf(s), zz = z * k, tx = x + ox * z + M, ty = y + oy * z + M;
    if (c.x1 * zz + tx < 0 || c.y1 * zz + ty < 0 || c.x0 * zz + tx > W + 2 * M || c.y0 * zz + ty > H + 2 * M) continue; const g = shape(s, c, zz * dpr), col = s.t === 'e' ? '#000' : s.c;
    cx.setTransform(zz * dpr, 0, 0, zz * dpr, tx * dpr, ty * dpr); cx.globalCompositeOperation = s.t === 'e' ? 'destination-out' : 'source-over'; cx.globalAlpha = s.o; if (g.w) { cx.lineWidth = g.w; cx.strokeStyle = col; cx.stroke(g.P) } else { cx.fillStyle = col; cx.fill(g.P) }
  }
  cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
}
/* повністю стерте гумкою прибираємо назовсім: його не видно, а малювати й зберігати дорого. Лише коли дошку щойно відкрито, щоб «Скасувати» працювало */
function tidyInk() {
  if (S.ro || !S.board || op || U.length || R.length || strokesDirty) return; const all = strokes, E = all.filter(s => s.t === 'e'); if (!E.length) return;
  const pts = (s, tol) => { const it = s.a && S.items.get(s.a); if (s.a && !it) return null; const k = s.a ? it.w / s.aw : 1, ox = s.a ? it.x - s.ax * k : 0, oy = s.a ? it.y - s.ay * k : 0, f = RAD[s.t] || RAD.l, n = s.p.length / 3, X = new Float64Array(n), Y = new Float64Array(n), Q = new Float64Array(n); for (let i = 0; i < n; i++) { X[i] = (s.x + s.p[i * 3] / s.q) * k + ox; Y[i] = (s.y + s.p[i * 3 + 1] / s.q) * k + oy; Q[i] = s.w / 2 * k * f(s.p[i * 3 + 2] / 99) } const t = s.w * k * tol, K = thinOut(X, Y, Q, n, t), o = []; for (let i = 0; i < n; i++) if (K[i]) o.push([X[i], Y[i], Q[i] + t]); return o };
  const EP = new Map(E.map(s => [s, pts(s, .01)])), over = (p, L) => { for (let i = 0; i < L.length; i++) { const b = L[i], a = L[i ? i - 1 : 0], dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, t = l ? clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l, 0, 1) : 0; if (Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy) + p[2] <= Math.min(a[2], b[2]) * .94) return true } return false };
  const gone = new Set(), t0 = performance.now(); let left = []; for (const s of all) {
    if (s.t === 'e') continue; const later = E.filter(e => e.n > s.n && EP.get(e)), P = later.length && performance.now() - t0 < 1500 ? pts(s, .1) : null; if (!P) { left.push(s); continue }
    const Z = []; P.forEach((p, i) => { if (i) { const q = P[i - 1], m = Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / (p[2] * 2)); for (let j = 1; j < m && j < 200; j++) Z.push([q[0] + (p[0] - q[0]) * j / m, q[1] + (p[1] - q[1]) * j / m, Math.max(p[2], q[2])]) } Z.push(p) }); // проміжні точки довгих відрізків
    if (Z.every(p => later.some(e => over(p, EP.get(e))))) gone.add(s.id); else left.push(s);
  }
  if (!gone.size && left.length) return; for (const e of E) if (!left.some(s => s.n < e.n)) gone.add(e.id); // гумка, під якою нічого не лишилось
  if (!gone.size) return; for (const c of [...S.ink.values()]) if (c.s.some(s => gone.has(s.id))) { c.s = c.s.filter(s => !gone.has(s.id)); c.size = null; if (!c.s.length) { S.ink.delete(c.id); if (chunk === c.id) chunk = null } saveChunk(c) } for (const i of gone) paths.delete(i);
}
const inkSoon = () => { if (!inkRaf) inkRaf = requestAnimationFrame(drawInk) };
/* під час руху зсуваємо вже намальоване, а перемальовуємо, коли рух скінчився або запас за краями вичерпано */
let inkAt = 0; function inkView() {
  if (!inkCam) return inkSoon(); const k = S.cam.z / inkCam.z, M = inkM, tx = S.cam.x - inkCam.x * k, ty = S.cam.y - inkCam.y * k; if (!strokes.length && !strokesDirty) { inkCam = { ...S.cam }; ink.style.transform = ''; return }
  ink.style.transform = `translate(${tx + M - M * k}px,${ty + M - M * k}px) scale(${k})`; clearTimeout(inkT); inkT = setTimeout(inkSoon, 130);
  const bare = tx - M * k > 0 || ty - M * k > 0 || tx + (W + M) * k < W || ty + (H + M) * k < H; if ((bare || k > 2.5) && performance.now() - inkAt > 180) { inkAt = performance.now(); inkSoon() }
}
const saveChunk = c => { const p = `boards/${S.board}/ink/${c.id}`; c.s.length ? write(p, 'set', { s: c.s }) : write(p, 'delete'); strokesDirty = true; inkSoon(); later() };
function addStroke(s) { let c = chunk && S.ink.get(chunk); if (!c || c.size > 60000 || !chunk) { chunk = uid(); c = { id: chunk, s: [], size: 0 }; S.ink.set(chunk, c) } c.s = [...c.s, s]; c.size = (c.size ?? JSON.stringify(c.s).length) + s.p.length * 4 + 160; saveChunk(c) }
function dropStroke(id) { for (const c of S.ink.values()) if (c.s.some(s => s.id === id)) { c.s = c.s.filter(s => s.id !== id); if (!c.s.length) S.ink.delete(c.id); saveChunk(c) } }
const size = () => S.tool === 'eraser' ? brush.esize : brush.size;
function startStroke(p) { if (inkCam && (inkCam.x !== S.cam.x || inkCam.y !== S.cam.y || inkCam.z !== S.cam.z)) { cancelAnimationFrame(inkRaf); drawInk() } op = { k: 'draw', id: p.id, pts: [], P: new Path2D(), f: S.tool === 'eraser' ? 'e' : brush.t, w: (brush.t === 'm' && S.tool !== 'eraser' ? 4 : 1) * size() / S.cam.z, pen: p.type === 'pen', sm: null }; addPt(p.x, p.y, p.pr) }
function addPt(px, py, pr) {
  const sm = op.sm, k = .55; if (!op.pen) pr = .5; if (sm) { px = sm.x + (px - sm.x) * k; py = sm.y + (py - sm.y) * k; pr = sm.pr + (pr - sm.pr) * .4; if (Math.hypot(px - sm.lx, py - sm.ly) < 1.1) { sm.x = px; sm.y = py; return } }
  const w = toW(px, py), b = { x: w.x, y: w.y, pr, r: op.w / 2 * RAD[op.f](pr) }, a = op.pts.at(-1); op.sm = { x: px, y: py, pr, lx: px, ly: py }; op.pts.push(b);
  if (op.f === 'e') { const P = new Path2D(); seg(P, a, b); tf(cx, inkM); cx.globalCompositeOperation = 'destination-out'; cx.globalAlpha = 1; cx.fillStyle = '#000'; cx.fill(P); cx.globalCompositeOperation = 'source-over' } else { seg(op.P, a, b); if (!op.raf) op.raf = requestAnimationFrame(liveDraw) }
}
const tf = (c, m = 0) => c.setTransform(S.cam.z * dpr, 0, 0, S.cam.z * dpr, (S.cam.x + m) * dpr, (S.cam.y + m) * dpr);
const alpha = () => S.tool === 'eraser' ? 1 : brush.op * (brush.t === 'm' ? .4 : 1);
const wipe = () => { lx.setTransform(1, 0, 0, 1, 0, 0); lx.clearRect(0, 0, live.width, live.height) };
function liveDraw() { if (op?.k !== 'draw') return; op.raf = 0; wipe(); tf(lx); lx.globalAlpha = alpha(); lx.fillStyle = brush.c; lx.fill(op.P) }
function endStroke() {
  const o = op; op = null; if (o.raf) cancelAnimationFrame(o.raf); const q = Math.max(1, S.cam.z * 4), f = o.pts[0], r = v => Math.round(v * 100) / 100;
  const s = { id: uid(), n: Date.now(), t: o.f, c: brush.c, w: r(o.w), o: r(alpha()), q: r(q), x: r(f.x), y: r(f.y), p: [] }; s.w = s.w || .01;
  for (const p of o.pts) s.p.push(Math.round((p.x - s.x) * s.q), Math.round((p.y - s.y) * s.q), Math.round(clamp(p.pr, 0, 1) * 99));
  const c = boxOf(s), mx = (c.x0 + c.x1) / 2, my = (c.y0 + c.y1) / 2, it = hit(f.x, f.y);
  if (it && !it.tmp && it.w && mx > it.x && my > it.y && mx < it.x + it.w && my < it.y + it.h) Object.assign(s, { a: it.id, ax: it.x, ay: it.y, aw: it.w }); // штрих їздить разом із рефом
  pinCards(); act(() => addStroke(s), () => dropStroke(s.id)); if (inkRaf) { cancelAnimationFrame(inkRaf) } drawInk(); wipe();
}
const hit = (x, y) => [...S.items.values()].filter(i => x >= i.x && y >= i.y && x <= i.x + i.w && y <= i.y + i.h).sort((a, b) => (b.z || 0) - (a.z || 0))[0];

/* ============ вказівник: миша, пальці, Pencil ============ */
const ptr = new Map(); let op = null, space = false, lastTap = {}, mouse = null;
const xy = e => { const r = stage.getBoundingClientRect(); return { id: e.pointerId, x: e.clientX - r.left, y: e.clientY - r.top, type: e.pointerType, pr: e.pressure || .5 } };
function cancelOp() { const o = op; op = null; if (!o) return; if (o.k === 'draw') { if (o.raf) cancelAnimationFrame(o.raf); wipe(); inkSoon() } if (o.old) { o.old.forEach(([i, f]) => { const it = S.items.get(i); if (it) { Object.assign(it, f); place(it) } }); inkSoon() } S.hold.clear(); $('#dghost').hidden = true; o.box?.remove(); $$('.tgt').forEach(x => x.classList.remove('tgt')); $('#marq').hidden = true; $$('.drop').forEach(x => x.classList.remove('drop')) }
const snapOld = () => [...S.sel].map(i => S.items.get(i)).filter(Boolean).map(i => [i.id, { x: i.x, y: i.y, w: i.w, h: i.h }]);
stage.addEventListener('touchstart', e => { if (!e.target.closest('a,button,textarea,.ui')) e.preventDefault() }, { passive: false });
stage.oncontextmenu = e => e.preventDefault();
/* довгий дотик пальцем або Pencil: меню під пальцем; якщо після цього потягнути, меню зникає і реф пересувається */
let holdT; function hold(p, ex, ey) {
  clearTimeout(holdT); if (p.type === 'mouse' || S.ro || S.tool !== 'select' || !op || !(op.k === 'move' || op.k === 'marq' || op.k === 'pan' && op.tap)) return; const o = op; o.hx = p.x; o.hy = p.y;
  holdT = setTimeout(() => { const q = ptr.get(p.id); if (op !== o || o.mv || !q || Math.hypot(q.x - p.x, q.y - p.y) > 9) return; o.menu = true; $('#marq').hidden = true; if (o.k === 'move' && !S.sel.has(o.it)) S.sel = new Set([o.it]); else if (o.k !== 'move') S.sel.clear(); selUI(); $('#selbar').hidden = true; holdMenu(o.k === 'move' ? [...S.sel] : [], ex, ey, p) }, 480);
}
stage.onpointerdown = e => { down(e); if (op && op.id === e.pointerId) hold(ptr.get(e.pointerId), e.clientX, e.clientY); else clearTimeout(holdT) };
const down = e => {
  if (e.target.closest('.ui,textarea') || e.button !== 2 && e.target.closest('a')) return; commitNote();
  const p = xy(e); if (p.type === 'touch' && op?.k === 'draw' && op.pen) return; // долоня
  try { stage.setPointerCapture(e.pointerId) } catch { }
  if (p.type === 'pen' && S.finger && !local.get('fingerSet')) { S.finger = false; local.set('finger', false); local.set('fingerSet', 1) }
  ptr.set(p.id, p); { const d = e.target.closest('.dl'), n = d && DW.has(d.closest('.it').dataset.id) ? d.closest('.it').dataset.id : null; if (DWact !== n) { DWact = n; delete $('#selbar').dataset.k } }
  const T = [...ptr.values()].filter(q => q.type === 'touch');
  if (p.type === 'touch' && T.length >= 2) {
    if (op?.k === 'pinch') { op.n = T.length; if (T.length > 2) return }
    cancelOp(); const [a, b] = T; op = { k: 'pinch', n: T.length, t: Date.now(), a: a.id, b: b.id, d: Math.hypot(a.x - b.x, a.y - b.y) || 1, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, cam: { ...S.cam } }; return;
  }
  if (op) { if (p.type === 'pen') cancelOp(); else return }
  const ds = S.tool === 'brush' || S.tool === 'eraser', w = toW(p.x, p.y);
  if (e.button > 0 || space || (ds && p.type === 'touch' && !S.finger) || S.ro && !e.target.closest('.it')) { op = { k: 'pan', id: p.id, sx: p.x, sy: p.y, cam: { ...S.cam }, rb: e.button === 2, ctx: e.button === 2 ? e.target.closest('.it')?.dataset.id : null, de: e.button === 2 ? e.target.closest('.de')?.dataset.n : null, dl: e.button === 2 && !!e.target.closest('.dl') }; stage.classList.add('pan'); return }
  if (ds) return startStroke(p);
  if (S.tool === 'note') { op = { k: 'note', id: p.id }; return }
  const h = e.target.dataset.h; if (h) { const L = [...S.sel].map(i => S.items.get(i)), b = bounds(L); op = { k: 'size', id: p.id, h, b, old: snapOld() }; S.sel.forEach(i => S.hold.add(i)); return }
  const el = e.target.closest('.it'), de = el && e.target.closest('.de');
  if (de && !S.ro && !(p.type === 'touch')) { const id = el.dataset.id; if (!S.sel.has(id) || S.sel.size > 1) { S.sel = new Set([id]); selUI() } op = { k: 'file', id: p.id, it: id, n: de.dataset.n, sx: p.x, sy: p.y, add: e.ctrlKey || e.metaKey, shift: e.shiftKey }; if (!DW.get(id)?.sel.has(op.n)) dwPick(id, op.n, op.add, op.shift), op.new = 1; return }
  if (el && !S.ro && p.type !== 'touch' && DWact === el.dataset.id && !e.target.closest('[data-dw]')) { const id = DWact, l = el.querySelector('.dl'), s = DW.get(id), keep = e.shiftKey || e.ctrlKey || e.metaKey; if (!S.sel.has(id) || S.sel.size > 1) S.sel = new Set([id]); if (!keep) dwMark(id, []); selUI(); op = { k: 'dmarq', id: p.id, it: id, l, a: dwXY(l, e), keep: [...s.sel] }; return }
  if (el) { const id = el.dataset.id, was = S.sel.has(id), one = was && S.sel.size === 1, add = e.shiftKey || e.ctrlKey || e.metaKey; if (!was && !add) S.sel.clear(); if (add && was) S.sel.delete(id); else S.sel.add(id); selUI(); op = { k: 'move', id: p.id, it: id, was, one, add, act: e.target.closest('[data-act]'), dw: e.target.closest('[data-dw]'), ex: e.clientX, sx: p.x, sy: p.y, w, old: snapOld(), cy: e.clientY }; return }
  if (p.type === 'touch') op = { k: 'pan', id: p.id, sx: p.x, sy: p.y, cam: { ...S.cam }, tap: 1 }; else { if (!e.shiftKey) { S.sel.clear(); selUI() } op = { k: 'marq', id: p.id, w, keep: [...S.sel] } }
};
/* безмежне переміщення, як у Blender: система ховає справжній курсор і віддає лише рух, тож край екрана не заважає. Намальована рука виходить з іншого боку */
const far = { k: 1, x: 0, y: 0, s: 0, m: 0 }, ghost = () => { const g = $('#ghost'), w = (v, n) => (v % n + n) % n; g.hidden = false; g.style.transform = `translate(${w(far.x, W)}px,${w(far.y, H)}px)` };
function goFar(p) { if (!DESK || DESK.web || !stage.requestPointerLock) return; op.ask = 1; far.x = p.x; far.y = p.y; try { stage.requestPointerLock()?.catch?.(() => { }) } catch { } }
document.addEventListener('pointerlockchange', () => {
  if (document.pointerLockElement === stage) { if (op?.k === 'pan' && op.ask) { op.far = 1; ghost() } else document.exitPointerLock(); return }
  $('#ghost').hidden = true; if (op?.far) { ptr.delete(op.id); op = null; stage.classList.remove('pan') }
});
/* на екранах із масштабом 125–200% рух може рахуватися в інших одиницях, ніж курсор: звіряємо на звичайних рухах */
addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || document.pointerLockElement) { far.px = null; return } if (far.px != null) { far.s += Math.abs(e.screenX - far.px) + Math.abs(e.screenY - far.py); far.m += Math.abs(e.movementX) + Math.abs(e.movementY); if (far.m > 600) { const k = far.s / far.m; far.k = Math.abs(k - 1) < .12 ? 1 : clamp(k, .3, 3); far.s /= 2; far.m /= 2 } } far.px = e.screenX; far.py = e.screenY }, true);
stage.onpointermove = e => {
  const p = xy(e); if (p.type === 'mouse') mouse = p; if (!ptr.has(p.id)) return; ptr.set(p.id, p); if (!op) return; if (op.menu && op.id === p.id) { if (Math.hypot(p.x - op.hx, p.y - op.hy) < 14) return; op.menu = false; $('#pop').hidden = true }
  if (op.k === 'pinch') { const a = ptr.get(op.a), b = ptr.get(op.b); if (!a || !b) return; const d = Math.hypot(a.x - b.x, a.y - b.y) || 1, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; if (!op.mv && Math.abs(d - op.d) < 12 && Math.hypot(mx - op.mx, my - op.my) < 10) return; op.mv = 1; const z = clamp(op.cam.z * d / op.d, .02, 30), k = z / op.cam.z; S.cam = { z, x: mx - (op.mx - op.cam.x) * k, y: my - (op.my - op.cam.y) * k }; return view() }
  if (op.id !== p.id) return;
  if (op.k === 'file') return dwDrag(e, p); if (op.k === 'dmarq') return dwMarq(e);
  if (op.k === 'draw') { const L = e.getCoalescedEvents?.() || []; (L.length ? L : [e]).forEach(c => { const q = xy(c); addPt(q.x, q.y, q.pr) }); return }
  if (op.k === 'pan') { if (op.far) { const k = far.k; S.cam = { ...S.cam, x: S.cam.x + e.movementX * k, y: S.cam.y + e.movementY * k }; far.x += e.movementX * k; far.y += e.movementY * k; ghost(); return view() } if (!op.mv && Math.hypot(p.x - op.sx, p.y - op.sy) < 4) return; if (!op.mv && p.type === 'mouse') goFar(p); op.mv = 1; if (op.ask) { far.x = p.x; far.y = p.y } S.cam = { ...S.cam, x: op.cam.x + p.x - op.sx, y: op.cam.y + p.y - op.sy }; return view() }
  const w = toW(p.x, p.y);
  if (op.k === 'move' && DESK && !DESK.web && op.mv && p.type === 'mouse' && (e.clientX < 0 || e.clientY < 0 || e.clientX >= innerWidth || e.clientY >= innerHeight)) { const ids = op.old.map(o => S.items.get(o[0])).filter(i => i?.a).map(orig); if (ids.length) { cancelOp(); ptr.clear(); selUI(); DESK.drag(ids); return } }
  if (op.k === 'move') {
    if (!op.mv && Math.hypot(p.x - op.sx, p.y - op.sy) < (p.type === 'mouse' ? 4 : 9)) return; if (S.ro) { S.sel.clear(); selUI(); op = { k: 'pan', id: p.id, sx: op.sx, sy: op.sy, cam: { ...S.cam }, mv: 1 }; return } if (!op.mv) { op.mv = 1; S.sel.forEach(i => S.hold.add(i)); $('#selbar').hidden = true }
    for (const [i, o] of op.old) { const it = S.items.get(i); if (it) { it.x = o.x + w.x - op.w.x; it.y = o.y + w.y - op.w.y; place(it) } } selBox(); inkSoon();
    $$('.drop').forEach(x => x.classList.remove('drop')); overBoard(e, op.old.map(x => x[0]))?.classList.add('drop');
  }
  if (op.k === 'size') {
    const b = op.b, east = op.h[1] === 'e', south = op.h[0] === 's', fx = east ? b.x : b.x + b.w, fy = south ? b.y : b.y + b.h, one = op.old.length === 1 && S.items.get(op.old[0][0]);
    if (one?.type === 'note' || one?.win) { const f = one.win ? one.fs || 14 : 0, W2 = Math.max(60, f * 15, Math.abs(w.x - fx)), H2 = Math.max(40, f * 10, Math.abs(w.y - fy)); Object.assign(one, { w: W2, h: H2, x: east ? fx : fx - W2, y: south ? fy : fy - H2 }); place(one) }
    else { const k = Math.max(.02, Math.max((east ? w.x - fx : fx - w.x) / b.w, (south ? w.y - fy : fy - w.y) / b.h)); for (const [i, o] of op.old) { const it = S.items.get(i); if (!it) continue; Object.assign(it, { x: fx + (o.x - fx) * k, y: fy + (o.y - fy) * k, w: o.w * k, h: o.h * k }); if (it.type === 'note' || it.win) it._fs = 1; place(it) } }
    selBox(); inkSoon();
  }
  if (op.k === 'marq') { const a = op.w, x = Math.min(a.x, w.x), y = Math.min(a.y, w.y), x2 = Math.max(a.x, w.x), y2 = Math.max(a.y, w.y), m = $('#marq'), c = S.cam; m.hidden = false; Object.assign(m.style, { left: x * c.z + c.x + 'px', top: y * c.z + c.y + 'px', width: (x2 - x) * c.z + 'px', height: (y2 - y) * c.z + 'px' }); S.sel = new Set(op.keep); for (const i of S.items.values()) if (i.x < x2 && i.y < y2 && i.x + i.w > x && i.y + i.h > y && (!S.kind || i.type === S.kind)) S.sel.add(i.id); selUI() }
};
/* куди кинули: рефи на дошку чи папку в списку ліворуч, картки дощок у папку в списку або на картку папки */
const overBoard = (e, ids) => {
  const P = document.elementsFromPoint(e.clientX, e.clientY), n = P.find(x => x.closest?.('#nav'))?.closest('.nd'), C = ids.filter(isCard); if (C.length && C.length < ids.length) return null;
  if (!C.length) return n && n.dataset.n !== S.board ? n : null; if (P[0]?.closest?.('#nav') && !n) return null;
  const el = n || P.map(x => x.closest?.('.it')).find(x => x && !ids.includes(x.dataset.id)), id = el && (el.dataset.n || el.dataset.id); return id && id !== S.board && isF(id) && (n || isCard(id)) && !C.some(i => inside(i, id)) ? el : null;
};
stage.onpointerup = stage.onpointercancel = e => {
  if (document.pointerLockElement) document.exitPointerLock();
  const p = xy(e), had = ptr.delete(p.id); clearTimeout(holdT); if (!had || !op) return; const o = op; stage.classList.remove('pan'); if (o.menu && o.id === p.id) { op = null; S.hold.clear(); return }
  if (o.k === 'pinch') { if ([...ptr.values()].some(q => q.type === 'touch')) { if (p.id === o.a || p.id === o.b) o.a = -1; return } op = null; if (!o.mv && Date.now() - o.t < 350 && !S.ro) { if (o.n === 2) { undo(); toast('Скасовано', 900) } else { redo(); toast('Повернуто', 900) } } return }
  if (o.id !== p.id) return; if (e.type === 'pointercancel') return cancelOp();
  if (o.k === 'draw') return endStroke(); op = null; S.hold.clear();
  if (o.k === 'note') return newNote(p.x, p.y);
  if (o.k === 'file') return dwDrop(o, e, p); if (o.k === 'dmarq') { o.box?.remove(); return selUI() }
  if (o.k === 'marq') { $('#marq').hidden = true; return selUI() }
  if (o.rb && !o.mv && !S.ro) { const it = S.items.get(o.ctx); if (S.tool !== 'select') setTool('select'); if (!it) S.sel.clear(); else if (!S.sel.has(it.id)) S.sel = new Set([it.id]); selUI(); if (o.dl && DW.has(o.ctx)) return dwMenu(o.ctx, o.de, e.clientX, e.clientY); return ctxMenu([...S.sel], e.clientX, e.clientY, p) }
  if (o.k === 'pan') { if (o.tap && !o.mv) { S.sel.clear(); selUI() } return }
  if (o.k === 'move' && !o.mv) {
    const it = S.items.get(o.it); if (!it) return; if (!o.add && o.was) { S.sel = new Set([o.it]); selUI() }
    if (it.type === 'node' && !o.add) return enter(o.it); if (o.dw?.isConnected && !o.add) return dwAct(o.it, o.dw.dataset.dw, +o.dw.dataset.i); if (it.win) return; const a = o.act?.dataset.act; if (a === 'play') return toggleAudio(o.it); if (a === 'retry') return retry(o.it);
    if (a === 'seek') { const r = o.act.getBoundingClientRect(); return seekAudio(o.it, (o.ex - r.left) / r.width) }
    if ((S.ro || o.one && p.type !== 'mouse') && !o.add && (it.type === 'image' || it.type === 'video')) { lastTap = {}; return openViewer(o.it) } // пальцем: перший дотик вибирає, другий відкриває
    if (it.type === 'dir' && !o.add && (S.ro || o.one && p.type !== 'mouse')) return openDir(it);
    if (lastTap.id === o.it && Date.now() - lastTap.t < 380) { lastTap = {}; if (it.type === 'image' || it.type === 'video') openViewer(o.it); if (it.type === 'note' && !S.ro) editNote(o.it); if (it.type === 'audio') toggleAudio(o.it); if (it.type === 'dir') openDir(it) } else lastTap = { id: o.it, t: Date.now() }; return;
  }
  if (o.k === 'move') { const ids = o.old.map(x => x[0]), b = overBoard(e, ids); $$('.drop').forEach(x => x.classList.remove('drop')); if (b) { o.old.forEach(([i, f]) => Object.assign(S.items.get(i) || {}, f)); ids.forEach(i => S.items.has(i) && place(S.items.get(i))); const to = b.dataset.n || b.dataset.id; return ids.some(isCard) ? moveCards(ids, to) : moveTo(ids, to) } }
  if (o.k === 'move' || o.k === 'size') {
    const r = v => Math.round(v * 100) / 100, L = o.old.filter(([i]) => S.items.has(i)).map(([i, f]) => { const it = S.items.get(i), n = { x: r(it.x), y: r(it.y), w: r(it.w), h: r(it.h) }; if (it._fs) { delete it._fs; n.fs = r((it.fs || 18) * it.w / f.w) } Object.assign(it, f); return [i, n] }); change(L); selUI();
  }
};
let zoomT = 0;
stage.addEventListener('wheel', e => {
  if (e.target.closest('textarea')) return; e.preventDefault(); const p = xy(e), dy = e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY, dx = e.deltaMode === 1 ? e.deltaX * 30 : e.deltaX;
  /* над вікном папки колесо гортає файли; якщо щойно масштабували дошку, масштаб іде далі. Ctrl+колесо масштабує завжди */
  const dl = !e.ctrlKey && !e.metaKey && e.target.closest('.dl'); if (dl && Date.now() - zoomT > 450 && dl.scrollHeight > dl.clientHeight + 2 && parseFloat(getComputedStyle(dl).fontSize) * S.cam.z > 6) { dl.scrollTop += dy / S.cam.z; return } zoomT = Date.now();
  if (e.ctrlKey || e.metaKey) return zoomAt(p.x, p.y, Math.exp(-clamp(dy, -60, 60) * .01));
  if (!dx && Math.abs(dy) >= 60 && !e.shiftKey) return zoomAt(p.x, p.y, dy < 0 ? 1.18 : 1 / 1.18); S.cam = { ...S.cam, x: S.cam.x - (e.shiftKey ? dy : dx), y: S.cam.y - (e.shiftKey ? 0 : dy) }; view();
}, { passive: false });

/* ============ вибране ============ */
function selBox() { const L = [...S.sel].map(i => S.items.get(i)).filter(Boolean), b = $('#selbox'); b.hidden = !L.length || S.tool !== 'select' || S.ro; if (b.hidden) return; const r = bounds(L), c = S.cam; b.style.transform = `translate(${r.x * c.z + c.x}px,${r.y * c.z + c.y}px)`; b.style.width = r.w * c.z + 'px'; b.style.height = r.h * c.z + 'px' }
function selUI() {
  textBar();
  for (const [id, el] of els) el.classList.toggle('sel', S.sel.has(id)); selBox();
  const L = [...S.sel].map(i => S.items.get(i)).filter(Boolean), b = $('#selbar'); b.hidden = !L.length || S.ro || S.tool !== 'select' || op?.k === 'move' && op.mv; if (b.hidden) return;
  const one = L.length === 1 && L[0], vis = L.some(i => i.type === 'image' || i.type === 'video'), nodes = L.length && L.every(i => i.type === 'node'), FW = dwFiles()?.sel, k = [L.length, one?.type, vis, nodes, one?.win, FW ? 'F' + (FW.size === 1) : ''].join(); if (b.dataset.k === k) return; b.dataset.k = k;
  const B = (a, i, t) => `<button class="ib" data-b="${a}" title="${t}" aria-label="${t}">${ic(i)}</button>`;
  if (FW) { b.innerHTML = B('f-open', 'full', 'Відкрити') + B('f-put', 'image', 'Покласти на дошку') + B('f-copy', 'copy', 'Копіювати файли (Ctrl+C)') + B('f-cut', 'cut', 'Вирізати файли (Ctrl+X)') + B('f-zip', 'zip', 'Створити ZIP-архів') + (FW.size === 1 ? B('f-ren', 'edit', 'Перейменувати (F2)') : '') + B('f-del', 'trash', 'Файли в Кошик комп’ютера (Delete)'); return }
  b.innerHTML = (one?.type === 'dir' ? B('win', one.win ? 'min' : 'full', one.win ? 'Згорнути в ярлик' : 'Розгорнути на дошці') : '') + (one && (one.type === 'image' || one.type === 'video') ? B('view', 'full', 'Відкрити на весь екран') : '') + (one?.type === 'note' ? B('edit', 'edit', 'Редагувати') : '') + (vis ? B('flip', 'flip', 'Віддзеркалити') + B('gray', 'gray', 'Чорно-біле') : '') + (L.length > 1 ? B('pack', 'all', 'Розкласти рівно') : '') + (nodes ? '' : B('copy', 'copy', 'Копіювати (Ctrl+C)')) + (nodes && (!one || isF(one.id)) ? '' : B('dup', 'dup', 'Дублювати (Ctrl+D)')) + B('up', 'up', 'На передній план') + B('down', 'down', 'На задній план') + B('to', 'move', nodes ? 'Перемістити в…' : 'На іншу дошку') + (downloads && one?.a ? B('save', 'save', 'Зберегти файл') : '') + B('del', 'trash', 'Видалити');
}
$('#selbar').onclick = e => { const b = e.target.closest('[data-b]'); if (b) selAct(b.dataset.b, b) };
function selAct(a, b) {
  const ids = [...S.sel], L = ids.map(i => S.items.get(i)).filter(Boolean), m = L.filter(i => i.type === 'image' || i.type === 'video');
  if (a.startsWith('f-')) return dwDo(a.slice(2)); if (a === 'win') return dwToggle(ids[0]); if (a === 'view') openViewer(ids[0]); if (a === 'edit') editNote(ids[0]); if (a === 'del') remove(ids); if (a === 'copy') copyItems(L); if (a === 'dup') duplicate(ids); if (a === 'pack') pack(L); if (a === 'save') saveFile(L[0]);
  if (a === 'flip' || a === 'gray') change(m.map(i => [i.id, { [a]: !m[0][a] }]));
  if (a === 'up') { let z = topZ(); change(L.sort((x, y) => (x.z || 0) - (y.z || 0)).map(i => [i.id, { z: z++ }])) }
  if (a === 'down') { let z = Math.min(...[...S.items.values()].map(i => i.z || 0)) - L.length; change(L.map(i => [i.id, { z: z++ }])) }
  if (a === 'to') ids.some(isCard) ? pickNode(b, 'folder', S.board, t => moveCards(ids, t)) : pickNode(b, 'board', S.board, t => moveTo(ids, t));
}
function moveTo(ids, to) {
  const from = S.board, L = ids.map(i => S.items.get(i)).filter(i => i && !i.tmp); if (!L.length) return; const set = new Set(L.map(i => i.id)), sk = [...S.ink.values()].flatMap(c => c.s).filter(s => set.has(s.a)), ck = uid();
  for (const i of L) { write(`boards/${to}/items/${i.id}`, 'set', bare(i)); S.items.delete(i.id); write(`boards/${from}/items/${i.id}`, 'delete'); drawItem(i.id) }
  if (sk.length) { write(`boards/${to}/ink/${ck}`, 'set', { s: sk }); sk.forEach(s => dropStroke(s.id)) }
  U = []; R = []; hist(); S.sel.clear(); selUI(); later(); cover(); const n = S.nodes.get(to), add = L.map(i => i.type === 'image' ? i.th || i.a : i.po).filter(Boolean); if (!isF(to)) setNode(to, { n: (n.n || 0) + L.length, cov: [...(n.cov || []), ...add].slice(0, 4) }); toast(`Перенесено на «${n.name}»`);
}
function pack(L) {
  L = L.filter(i => !i.tmp); if (!L.length) return; const b = bounds(L), G = 14, md = i => i.type === 'image' || i.type === 'video', hs = L.filter(md).map(i => i.h).sort((a, c) => a - c), Ht = hs[hs.length >> 1] || 200;
  const Z = L.sort((p, q) => Math.abs(p.y - q.y) > Ht / 2 ? p.y - q.y : p.x - q.x).map(i => md(i) ? [i, i.w / i.h * Ht, Ht] : [i, i.w, i.h]), maxW = Math.max(...Z.map(z => z[1]), Math.sqrt(Z.reduce((s, z) => s + z[1] * z[2], 0)) * 1.35);
  let x = 0, y = 0, rh = 0; change(Z.map(([i, w, h]) => { if (x && x + w > maxW) { x = 0; y += rh + G; rh = 0 } const o = [i.id, { x: b.x + x, y: b.y + y, w, h }]; x += w + G; rh = Math.max(rh, h); return o })); fit(L);
}
async function saveFile(it) { if (DESK) return DESK.call('saveFile', it.name || 'ref', orig(it)).catch(() => toast('Не вдалося зберегти файл')); try { const r = await fetch(src(it.a)); if (!r.ok) throw 0; const bl = await r.blob(), ext = (it.ct || bl.type).split('/')[1].replace('jpeg', 'jpg').replace('svg+xml', 'svg'); await downloads.save({ filename: (it.name || 'ref').replace(/\.\w{2,5}$/, '') + '.' + ext, data: bl }) } catch (x) { if (x?.code !== 'declined') toast('Не вдалося зберегти файл') } }

/* ============ копіювання в буфер ============ */
const loadImg = u => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = u });
/* малюнок рефа: оригінал картинки або поточний кадр відео */
async function pixels(it) {
  if (it.type === 'image') { const i = await loadImg(it.loc || src(it.a)); return { m: i, w: i.naturalWidth || 1000, h: i.naturalHeight || Math.round(1000 * it.h / it.w) } }
  const big = !$('#viewer').hidden && V.L[V.i]?.id === it.id ? vid() : null, v = big || els.get(it.id)?.querySelector('video'); if (v && v.readyState >= 2 && v.videoWidth) return { m: v, w: v.videoWidth, h: v.videoHeight };
  if (!it.po) throw 0; const i = await loadImg(src(it.po)); return { m: i, w: i.naturalWidth, h: i.naturalHeight };
}
async function toPng(L) {
  const P = await Promise.all(L.map(pixels)), c = document.createElement('canvas'), g = c.getContext('2d'), b = L.length > 1 ? bounds(L) : null;
  let k = b ? Math.max(...L.map((it, i) => P[i].w / it.w)) : 1; const w0 = b ? b.w * k : P[0].w, h0 = b ? b.h * k : P[0].h, f = Math.min(1, 8192 / Math.max(w0, h0), Math.sqrt(4e7 / (w0 * h0))); k *= f; // більше не витримує iPad
  c.width = Math.max(1, Math.round(w0 * f)); c.height = Math.max(1, Math.round(h0 * f));
  L.map((it, i) => [it, P[i]]).sort((x, y) => (x[0].z || 0) - (y[0].z || 0)).forEach(([it, p]) => {
    const w = b ? it.w * k : c.width, h = b ? it.h * k : c.height; g.save(); g.translate(b ? (it.x - b.x) * k : 0, b ? (it.y - b.y) * k : 0); if (it.flip) { g.translate(w, 0); g.scale(-1, 1) } g.drawImage(p.m, 0, 0, w, h); g.restore();
    if (it.gray) { const x = b ? Math.round((it.x - b.x) * k) : 0, y = b ? Math.round((it.y - b.y) * k) : 0, D = g.getImageData(x, y, Math.max(1, Math.round(w)), Math.max(1, Math.round(h))), d = D.data; for (let i = 0; i < d.length; i += 4) d[i] = d[i + 1] = d[i + 2] = d[i] * .2126 + d[i + 1] * .7152 + d[i + 2] * .0722; g.putImageData(D, x, y) }
  });
  const o = await new Promise(r => c.toBlob(r, 'image/png')); if (!o) throw 0; return o;
}
async function copyItems(L) {
  L = L.filter(Boolean); if (!L.length) return; const pic = L.filter(i => (i.type === 'image' || i.type === 'video') && (i.a || i.loc));
  try {
    if (pic.length) {
      if (!navigator.clipboard?.write || !window.ClipboardItem) throw 0;
      // обіцянку передаємо одразу: Safari вимагає write() прямо в натисканні
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': toPng(pic) })]);
      toast(pic.length > 1 ? `Скопійовано ${pic.length} рефи одним зображенням`.replace('рефи', plural(pic.length, 'реф', 'рефи', 'рефів')) : pic[0].type === 'video' ? 'Скопійовано кадр відео' : 'Картинку скопійовано', 1800);
    } else {
      const t = L.map(i => i.type === 'note' ? i.text : i.type === 'link' ? i.url : i.type === 'dir' ? i.path : '').filter(Boolean).join('\n'); if (!t) return toast('Музику скопіювати не можна. Збережи її файлом.'); await navigator.clipboard.writeText(t); toast('Текст скопійовано', 1800);
    }
  } catch (x) { console.error(x); toast('Не вдалося скопіювати. Клацни по дошці й спробуй ще раз.', 5000) }
}

/* ============ нотатки ============ */
let ed = null, keepEd = false;
function newNote(px, py, text = '') { const w = toW(px, py), fs = 20, long = text.length > 200, it = { id: uid(), type: 'note', x: w.x, y: w.y, w: long ? 720 : 270, h: 165, fs, /* розмір не залежить від наближення */ bg: '#ffd866', ...local.get('noteStyle', {}), text, z: topZ() }; act(() => put(it), () => drop(it.id)); setTool('select'); S.sel = new Set([it.id]); selUI(); if (!text) return editNote(it.id); const d = els.get(it.id)?.querySelector('.note'); if (d && d.scrollHeight > d.clientHeight + 1) { it.h = d.scrollHeight; place(it); write(ipath(it.id), 'update', { h: it.h }); selUI() } }
function editNote(id) { commitNote(); const it = S.items.get(id), el = els.get(id); if (!it || !el) return; const t = document.createElement('textarea'); t.className = 'note'; t.id = 'noteText'; t.setAttribute('aria-label', 'Текст нотатки'); t.value = it.text || ''; noteLook(t, it); el.replaceChildren(t); S.hold.add(id); ed = { id, t, h0: it.h }; t.focus({ preventScroll: true }); t.setSelectionRange(0, t.value.length); selUI(); t.oninput = () => { clearTimeout(ed.save); const E = ed, bd = S.board; ed.save = setTimeout(() => { if (ed === E && S.board === bd && t.value.trim()) write(ipath(id), 'update', { text: t.value }) }, 700); if (t.scrollHeight > t.clientHeight) { it.h = t.scrollHeight; ed.h = it.h; place(it); selBox(); t.scrollTop = 0 } }; t.onblur = () => { if (keepEd || document.activeElement?.id === 'fontFind') return; commitNote() } }
/* браузер сам прокручує дошку до курсора в довгому тексті, і координати збиваються: повертаємо на місце */
document.addEventListener('scroll', e => { const t = e.target === document ? document.scrollingElement : e.target; if (t && (t.contains(stage) || t === world || t.classList?.contains('it')) && (t.scrollTop || t.scrollLeft)) { t.scrollTop = 0; t.scrollLeft = 0 } }, true);
function commitNote() { if (!ed) return; const { id, t, h, h0, save } = ed; clearTimeout(save); ed = null; S.hold.delete(id); const it = S.items.get(id), v = t.value; t.remove(); if (!it) return; els.get(id)._sig = ''; if (!v.trim()) { S.items.has(id) && drop(id); S.sel.delete(id); selUI(); return } if (v !== it.text || h) { if (h) it.h = h0; change([[id, { text: v, ...(h ? { h } : {}) }]]) } drawItem(id) }

/* вигляд тексту: діє на вибрані нотатки або на ту, що зараз редагується */
const noteSel = () => ed ? [S.items.get(ed.id)].filter(Boolean) : S.sel.size ? [...S.sel].map(i => S.items.get(i)).filter(Boolean) : [];
let styling = null;
function styleNotes(f, done = true) {
  const L = noteSel().filter(i => i.type === 'note'); if (!L.length) return;
  styling ||= new Map(L.map(i => [i.id, { bg: i.bg ?? null, tc: i.tc ?? null, ff: i.ff ?? null, fs: i.fs ?? 18, b: i.b ?? null, i: i.i ?? null, al: i.al ?? null, h: ed?.id === i.id ? ed.h0 : i.h }]));
  for (const it of L) { Object.assign(it, typeof f === 'function' ? f(it) : f); const d = els.get(it.id)?.querySelector('.note'); if (!d) continue; noteLook(d, it); if (d.scrollHeight > d.clientHeight + 1) { it.h = d.scrollHeight; if (ed?.id === it.id) ed.h = it.h; place(it) } }
  selBox(); textBar(); if (!done) return; const old = styling; styling = null;
  const list = [...old].filter(([id]) => S.items.has(id)).map(([id, o]) => { const it = S.items.get(id), n = {}; for (const k in o) if ((it[k] ?? null) !== o[k]) n[k] = it[k] ?? null; for (const k in n) it[k] = o[k]; return [id, n] }).filter(x => Object.keys(x[1]).length);
  if (!list.length) return; change(list); if (ed && old.has(ed.id)) { const it = S.items.get(ed.id); noteLook(ed.t, it); ed.h0 = it.h; ed.t.focus() }
  const { bg, tc, ff, b, i, al } = L[0]; local.set('noteStyle', JSON.parse(JSON.stringify({ bg, tc: tc ?? undefined, ff: ff ?? undefined, b: b ?? undefined, i: i ?? undefined, al: al ?? undefined })));
}
const FONTS = ['Arial', 'Arial Black', 'Comic Sans MS', 'Courier New', 'Georgia', 'Impact', 'Tahoma', 'Times New Roman', 'Trebuchet MS', 'Verdana'], SIZES = [12, 14, 18, 24, 32, 48, 64, 96, 144, 200];
function textBar() {
  const L = noteSel(), b = $('#txbar'), on = S.board && !S.ro && S.tool === 'select' && L.length && L.every(i => i.type === 'note') && !(op?.k === 'move' && op.mv); b.hidden = !on; if (!on) return; const it = L[0], q = k => b.querySelector(`[data-x=${k}]`);
  const fn = q('font'); fn.firstChild.textContent = it.ff || 'Звичайний'; fn.firstChild.style.fontFamily = famOf(it.ff); q('size').textContent = Math.round(it.fs || 18); q('bold').classList.toggle('on', !!it.b); q('ital').classList.toggle('on', !!it.i);
  const al = it.al || 'left', ab = q('align'); if (ab.dataset.al !== al) { ab.dataset.al = al; ab.innerHTML = ic('al_' + al) }
  q('color').querySelector('i').style.background = hex(it.tc) ? it.tc : it.bg === 'none' ? '#ffffff' : '#1c1c1e'; const g = q('back').querySelector('i'); g.className = it.bg === 'none' ? 'nil' : ''; g.style.background = it.bg === 'none' ? '' : hex(it.bg) ? it.bg : '#ffd866';
}
async function fontList(btn) {
  let all = FONTS; if (DESK && window.queryLocalFonts) try { all = [...new Set((await queryLocalFonts()).map(f => f.family))].sort((a, b) => a.localeCompare(b)) } catch { }
  const row = f => `<button data-a="${esc(f)}" class="fnt" style="font-family:${esc(famOf(f))}">${esc(f)}</button>`;
  pop(btn, (all.length > 12 ? '<input id="fontFind" type="search" placeholder="Знайти шрифт" autocomplete="off">' : '') + `<div id="fonts">${mb('', '', 'Звичайний')}${all.map(row).join('')}</div>`, f => styleNotes({ ff: f || null }));
  const i = $('#fontFind'); if (i) i.oninput = () => { const v = i.value.trim().toLowerCase(); $$('#fonts .fnt').forEach(x => x.hidden = !x.dataset.a.toLowerCase().includes(v)) };
}
/* − і + міняють розмір рівно на 1; якщо тримати, розмір біжить далі сам, а Ctrl+Z скасовує все за раз */
let stepT = 0, stepped = false; const step = a => n => ({ fs: clamp(Math.round(n.fs || 18) + (a === 'more' ? 1 : -1), 2, 4000) });
const stepEnd = () => { clearTimeout(stepT); if (!stepT) return; stepT = 0; if (stepped) { styleNotes({}); setTimeout(() => stepped = false, 50) } };
$('#txbar').addEventListener('pointerdown', e => {
  const a = e.target.closest('button')?.dataset.x; if (a !== 'less' && a !== 'more' || e.button) return; stepEnd(); stepped = false;
  const run = () => { if (!noteSel().length) return stepEnd(); stepped = true; styleNotes(step(a), false); stepT = setTimeout(run, 75) }; stepT = setTimeout(run, 400);
});
for (const k of ['pointerup', 'pointercancel', 'blur']) addEventListener(k, stepEnd, true); $('#txbar').oncontextmenu = e => e.preventDefault();
$('#txbar').onclick = e => {
  const b = e.target.closest('[data-x]'); if (!b) return; const a = b.dataset.x, it = noteSel()[0]; if (!it) return;
  if (a === 'font') fontList(b); if (a === 'bold') styleNotes({ b: !it.b }); if (a === 'ital') styleNotes({ i: !it.i }); if (a === 'align') styleNotes({ al: { left: 'center', center: 'right', right: 'left' }[it.al || 'left'] });
  if (a === 'less' || a === 'more') { if (stepped) stepped = false; else styleNotes(step(a)) }
  if (a === 'size') pop(b, `<div class="szs">${SIZES.map(z => mb(z, '', String(z), Math.round(it.fs || 18) === z ? 'on' : '')).join('')}</div>`, z => styleNotes({ fs: +z }));
  if (a === 'color') picker(b, it.tc || '#1c1c1e', (c, d) => styleNotes({ tc: c }, d)); if (a === 'back') picker(b, it.bg === 'none' ? '#ffffff' : it.bg, (c, d) => styleNotes({ bg: c }, d), 'Без підложки');
};
// панель тексту не забирає курсор у нотатки
for (const q of ['#txbar', '#pop']) { $(q).addEventListener('mousedown', e => { if (!e.target.matches('input')) e.preventDefault() }); $(q).addEventListener('pointerdown', () => { keepEd = true; setTimeout(() => keepEd = false, 0) }) }

/* ============ дублювання ============ */
async function copyFileOf(id, name) { if (DESK) return (await DESK.call('copy', id, name || 'ref')).id; const r = await fetch(src(id)); if (!r.ok) throw 0; const b = await r.blob(); return up(b, b.type.split(';')[0], name) }
let duping = false;
async function duplicate(ids) {
  if (ids.length === 1 && isCard(ids[0])) return isF(ids[0]) ? toast('Папку поки не можна скопіювати') : boardCopy(ids[0]); ids = ids.filter(i => !isCard(i));
  const L = ids.map(i => S.items.get(i)).filter(i => i && !i.tmp); if (!L.length || S.ro || duping) return; duping = true; const board = S.board, d = 28 / S.cam.z;
  try {
    if (L.some(i => i.a)) toast('Дублюю…', 60000); let z = topZ(); const made = [], ink = [];
    for (const o of L.sort((a, b) => (a.z || 0) - (b.z || 0))) { // файл копіюється: дубль житиме, навіть якщо оригінал видалити назавжди
      const n = { ...bare(o), id: uid(), x: o.x + d, y: o.y + d, z: z++, at: Date.now() }; for (const k of ['a', 'th', 'po', 'lo', 'o']) if (o[k]) n[k] = await copyFileOf(o[k], o.name); made.push(n);
      for (const s of strokes) if (s.a === o.id) ink.push({ ...s, id: uid(), a: n.id });
    }
    $('#toast').classList.remove('on'); if (S.board !== board) { for (const n of made) write(`boards/${board}/items/${n.id}`, 'set', bare(n)); return }
    act(() => { made.forEach(put); ink.forEach(addStroke) }, () => { ink.forEach(s => dropStroke(s.id)); made.forEach(n => drop(n.id)) }); setTool('select'); S.sel = new Set(made.map(n => n.id)); selUI(); usage();
  } catch (x) { console.error(x); toast('Не вдалося продублювати: ' + (x?.message || 'перевір, чи файл на місці'), 6000) } finally { duping = false }
}

/* ============ музика ============ */
const au = new Audio(), playing = { id: null, it: null };
const audioMark = id => { const el = els.get(id); if (!el) return; const on = playing.id === id, f = on && au.duration ? au.currentTime / au.duration : 0; const b = el.querySelector('.pl'); if (!b) return; const s = on && !au.paused ? 'pause' : 'play'; if (b._s !== s) { b._s = s; b.innerHTML = s === 'play' ? ic('play') : '<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>' } const w = el.querySelectorAll('.wave i'), n = Math.round(f * w.length); w.forEach((x, i) => x.classList.toggle('p', i < n)) };
function toggleAudio(id) { if (playing.id !== id) { const it = S.items.get(id); if (!it?.a && !it?.loc) return; const old = playing.id; playing.id = id; playing.it = it; au.src = it.loc || src(it.a); if (old) audioMark(old); au.play().catch(() => toast('Цей файл не вдалося відтворити')) } else au.paused ? au.play().catch(() => { }) : au.pause() }
function seekAudio(id, f) { if (playing.id !== id) return toggleAudio(id); if (au.duration) au.currentTime = clamp(f, 0, 1) * au.duration }
function stopAudio() { au.pause(); au.removeAttribute('src'); playing.id = playing.it = null; $('#player').hidden = true }
function playerUI() { const p = $('#player'); if (!playing.id) return; if (p.hidden || p.dataset.id !== playing.id) { p.dataset.id = playing.id; p.hidden = false; p.innerHTML = `<div class="t"><button class="ib" id="pT" aria-label="Пуск або пауза"></button><span>${esc(playing.it.name)}</span><button class="ib" id="pX" aria-label="Закрити програвач">${ic('close')}</button></div><input type="range" id="pS" min="0" max="1000" value="0" aria-label="Позиція">`; $('#pT').onclick = () => au.paused ? au.play() : au.pause(); $('#pX').onclick = () => { const i = playing.id; stopAudio(); audioMark(i) }; $('#pS').oninput = e => { if (au.duration) au.currentTime = e.target.value / 1000 * au.duration } } const s = au.paused ? 'play' : 'pause', b = $('#pT'); if (b.dataset.s !== s) { b.dataset.s = s; b.innerHTML = ic(s) } if (document.activeElement !== $('#pS') || !au.paused) $('#pS').value = au.duration ? au.currentTime / au.duration * 1000 : 0; audioMark(playing.id) }
['play', 'pause', 'timeupdate', 'ended'].forEach(k => au.addEventListener(k, playerUI));

/* ============ перегляд на весь екран ============ */
const slides = $('#slides'), V = { L: [], i: -1, muted: local.get('muted', false), rate: 1 };
function openViewer(id) {
  const it = S.items.get(id); V.L = [...S.items.values()].filter(i => i.type === it.type && (i.a || i.loc)).sort((a, b) => Math.abs(a.y - b.y) > Math.min(a.h, b.h) / 2 ? a.y - b.y : a.x - b.x); V.i = -1; const n = V.L.indexOf(it); if (n < 0) return; showList(n);
}
function showList(n) {
  const it = V.L[n]; $('#viewer').hidden = false; $('#vCtl').hidden = it.type !== 'video'; slides.innerHTML = V.L.map(() => '<div class="sl"></div>').join(''); slides.style.scrollBehavior = 'auto'; slides.scrollLeft = n * slides.clientWidth; show(n); media(); $('#vSave').hidden = !downloads || !!it.dw; $('#vClose').focus({ preventScroll: true });
}
const vid = () => slides.children[V.i]?.querySelector('video');
function show(n) {
  if (n === V.i || !V.L[n]) return; V.i = n;
  [...slides.children].forEach((d, i) => { const it = V.L[i], near = Math.abs(i - n) < 2; if (near && !d.firstChild) { const m = document.createElement(it.type === 'video' ? 'video' : 'img'); m.className = `${it.flip ? 'flip' : ''} ${it.gray ? 'gray' : ''}`; if (it.type === 'video') { m.loop = true; m.playsInline = true; m.setAttribute('playsinline', ''); m.preload = 'auto'; if (it.po) m.poster = src(it.po); m.ontimeupdate = m.onplay = m.onpause = m.onloadedmetadata = () => m === vid() && ctl() } m.src = it.loc || src(it.a); d.append(m) } if (!near && d.firstChild) { d.firstChild.removeAttribute('src'); d.firstChild.load?.(); d.textContent = '' } if (i !== n) d.querySelector('video')?.pause() });
  const it = V.L[n]; $('#vName').textContent = `${it.name || 'Без назви'} · ${n + 1} з ${V.L.length}`; $('#vPrev').hidden = !n; $('#vNext').hidden = n === V.L.length - 1;
  const v = vid(); if (v) { v.currentTime = 0; v.playbackRate = V.rate; v.muted = V.muted; if (!V.muted) au.pause(); v.play().catch(() => { v.muted = true; v.play().catch(() => { }); ctl() }); ctl() }
}
const vgo = d => { const n = clamp(V.i + d, 0, V.L.length - 1); slides.scrollTo({ left: n * slides.clientWidth, behavior: 'smooth' }) };
slides.onscroll = () => { if (!$('#viewer').hidden && slides.clientWidth) show(Math.round(slides.scrollLeft / slides.clientWidth)) };
addEventListener('resize', () => { if (!$('#viewer').hidden) slides.scrollLeft = V.i * slides.clientWidth });
let seeking = false;
function ctl() { const v = vid(); if (!v) return; const p = $('#vPlay'), s = v.paused ? 'play' : 'pause'; if (p.dataset.s !== s) { p.dataset.s = s; p.innerHTML = ic(s) } $('#vMute').innerHTML = ic(v.muted ? 'mute' : 'sound'); if (!seeking) $('#vSeek').value = v.duration ? v.currentTime / v.duration * 1000 : 0; $('#vTime').textContent = `${mmss(v.currentTime)} / ${mmss(v.duration)}`; $('#vRate').textContent = V.rate + '×' }
const vToggle = () => { const v = vid(); v && (v.paused ? v.play().catch(() => { }) : v.pause()) }, vStep = d => { const v = vid(); if (v) { v.pause(); v.currentTime = clamp(v.currentTime + d / 24, 0, v.duration || 0) } }, vMute = () => { const v = vid(); if (v) { v.muted = V.muted = !v.muted; local.set('muted', V.muted); if (!v.muted) au.pause(); ctl() } };
function closeViewer() { $('#viewer').hidden = true; vd = vp = null; vt.clear(); vRest(); viewer.classList.remove('bare'); slides.querySelectorAll('video').forEach(v => { v.pause(); v.removeAttribute('src'); v.load() }); slides.textContent = ''; media() }
$('#vClose').onclick = closeViewer; $('#vPrev').onclick = () => vgo(-1); $('#vNext').onclick = () => vgo(1); $('#vPlay').onclick = vToggle; $('#vB').onclick = () => vStep(-1); $('#vF').onclick = () => vStep(1); $('#vMute').onclick = vMute; $('#vSave').onclick = () => saveFile(V.L[V.i]); $('#vCopy').onclick = () => copyItems([V.L[V.i]]);
$('#vRate').onclick = () => { const r = [1, .5, .25, 2]; V.rate = r[(r.indexOf(V.rate) + 1) % 4]; const v = vid(); if (v) v.playbackRate = V.rate; ctl() };
$('#vSeek').oninput = e => { seeking = true; const v = vid(); if (v?.duration) v.currentTime = e.target.value / 1000 * v.duration }; $('#vSeek').onchange = () => { seeking = false };
/* жести: вбік гортає, вниз або щипком згортає кадр назад на дошку */
let vd = null, vp = null; const vt = new Map(), viewer = $('#viewer');
function vPose(x, y, k, dim) { slides.style.transform = `translate(${x}px,${y}px) scale(${k})`; viewer.style.setProperty('--dim', dim) }
function vRest() { slides.style.transform = slides.style.transition = ''; viewer.classList.remove('drag', 'ease'); viewer.style.removeProperty('--dim') }
function vBack() { viewer.classList.add('ease'); vPose(0, 0, 1, 1); const i = V.i; setTimeout(() => { if (!vd && !vp && V.i === i && !V.out) vRest() }, 260) }
function vFold(y) { // кадр летить на своє місце на дошці, а якщо його там не видно, то просто вниз
  if (V.out) return; V.out = true; const it = V.L[V.i], s = { w: slides.clientWidth, h: slides.clientHeight, x: slides.offsetLeft + slides.clientWidth / 2, y: slides.offsetTop + slides.clientHeight / 2 }, r = els.get(it.id)?.getBoundingClientRect(), b = stage.getBoundingClientRect(), seen = r && r.width && r.right > b.left && r.left < b.right && r.bottom > b.top && r.top < b.bottom;
  viewer.classList.add('drag', 'ease'); if (seen) vPose(r.left + r.width / 2 - s.x, r.top + r.height / 2 - s.y, r.width / Math.min(s.w, s.h * it.w / it.h), 0); else vPose(0, Math.max(y, 0) + s.h, .7, 0);
  setTimeout(() => { V.out = false; closeViewer() }, 240);
}
slides.onpointerdown = e => {
  if (V.out) return; const touch = e.pointerType !== 'mouse'; if (touch) { vt.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (vt.size === 2) { const [a, b] = [...vt.values()]; vp = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, k: 1, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; vd = null; viewer.classList.remove('ease'); return } if (vt.size > 2) return }
  vd = { id: e.pointerId, x: e.clientX, y: e.clientY, l: slides.scrollLeft, m: !touch, ly: e.clientY, t: e.timeStamp, v: 0 }; if (vd.m) { slides.setPointerCapture(e.pointerId); slides.style.scrollSnapType = 'none' }
};
slides.onpointermove = e => {
  if (vt.has(e.pointerId)) vt.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (vp) { if (vt.size < 2) return; const [a, b] = [...vt.values()]; vp.k = clamp(Math.hypot(a.x - b.x, a.y - b.y) / vp.d, .2, 1); viewer.classList.add('drag'); return vPose((a.x + b.x) / 2 - vp.x, (a.y + b.y) / 2 - vp.y, vp.k, clamp((vp.k - .4) / .6, 0, 1)) }
  if (!vd || vd.id !== e.pointerId) return; if (vd.m) { if (e.buttons) slides.scrollLeft = vd.l - (e.clientX - vd.x); return }
  const dx = e.clientX - vd.x, dy = e.clientY - vd.y; if (!vd.down) { if (dy < 10 || dy < Math.abs(dx) * 1.2) return; vd.down = true; viewer.classList.remove('ease'); viewer.classList.add('drag'); try { slides.setPointerCapture(e.pointerId) } catch { } }
  const dt = e.timeStamp - vd.t; if (dt > 0) { vd.v = vd.v * .4 + (e.clientY - vd.ly) / dt * .6; vd.ly = e.clientY; vd.t = e.timeStamp } const f = clamp(dy / slides.clientHeight, 0, 1); vPose(dx, Math.max(dy, dy / 4), 1 - f * .5, clamp(1 - f * 1.6, 0, 1));
};
addEventListener('touchmove', e => { if ((vd?.down || vp) && e.cancelable) e.preventDefault() }, { passive: false });
slides.onpointercancel = e => { vt.delete(e.pointerId); const mv = vd?.down || vp; vd = vp = null; slides.style.scrollSnapType = ''; if (mv && !V.out) vBack() };
slides.onpointerup = e => {
  vt.delete(e.pointerId); if (vp) { const k = vp.k; vp = null; return k < .8 ? vFold(0) : vBack() } if (!vd || vd.id !== e.pointerId) return; const d = vd, dx = e.clientX - d.x, dy = e.clientY - d.y, base = Math.round(d.l / slides.clientWidth); vd = null;
  if (d.down) return dy > 0 && d.v > -.2 && (dy > Math.min(140, slides.clientHeight * .18) || d.v > .55 && e.timeStamp - d.t < 90) ? vFold(dy) : vBack();
  if (Math.hypot(dx, dy) < 6) { slides.style.scrollSnapType = ''; if (d.m) return vToggle(); viewer.classList.toggle('bare'); return } /* мишею пауза, пальцем ховаємо панелі */ if (d.m) { const n = clamp(base + (Math.abs(dx) > 50 ? -Math.sign(dx) : 0), 0, V.L.length - 1); slides.scrollTo({ left: n * slides.clientWidth, behavior: 'smooth' }); setTimeout(() => slides.style.scrollSnapType = '', 450) }
};

/* ============ додавання файлів ============ */
const MAX = DESK ? Infinity : 32 * 1048576, EXT = { image: /\.(png|jpe?g|jfif|gif|webp|svg|avif|heic|heif|bmp|tiff?)$/i, video: /\.(mp4|m4v|mov|webm|mkv|avi)$/i, audio: /\.(mp3|m4a|aac|wav|flac|ogg|opus|oga|aiff?)$/i };
const kindOf = f => /^(image|video|audio)\//.exec(f.type)?.[1] || Object.keys(EXT).find(k => EXT[k].test(f.name)) || null;
const uploads = []; let upN = 0;
/* вільне місце найближче до середини екрана */
function freeSpot(w, h) {
  const c = toW(W / 2, H / 2), g = 14 * Math.min(3, .8 / S.cam.z), L = [...S.items.values()], ok = (x, y) => !L.some(i => i.x < x + w + g && i.x + i.w + g > x && i.y < y + h + g && i.y + i.h + g > y), sx = (w + g) / 2, sy = (h + g) / 2;
  for (let r = 0; r < 60; r++) for (let i = -r; i <= r; i++) for (const [a, b] of r ? [[i, -r], [i, r], [-r, i], [r, i]] : [[0, 0]]) { const x = c.x - w / 2 + a * sx, y = c.y - h / 2 + b * sy; if (ok(x, y)) return { x, y } } return { x: c.x - w / 2, y: c.y - h / 2 };
}
async function addFiles(list, px = W / 2, py = H / 2, from = '', spots = null) {
  if (!S.board || S.ro) return; const free = spots === 'free'; if (free) spots = null; if (list.some(isAi)) { const L = []; for (const f of list) if (!isAi(f)) L.push(f); else { toast(`Відкриваю «${f.name}»…`, 120000); try { L.push(await aiPic(f)); $('#toast').classList.remove('on') } catch (x) { console.error(x); toast(`Не вдалося відкрити «${f.name}»`, 6000) } } list = L; if (!list.length) return } const pdfs = list.filter(f => isPdf(f)); if (pdfs.length) { list = list.filter(f => !isPdf(f)); for (const f of pdfs) await importPdf(f, px, py, from); if (!list.length) return } const purs = list.filter(isPur); if (purs.length) { list = list.filter(f => !isPur(f)); await importPur(purs, isF(S.board) ? null : S.board); if (!list.length) return } const good = list.filter(kindOf); if (good.length < list.length) toast('Додаю лише картинки, відео, музику, PDF та .ai'); if (!good.length) return;
  if (db && !assets) return toast('У тебе немає прав додавати файли на цю дошку. Попроси доступ редактора.', 6000);
  const board = S.board, o = toW(px, py), k = Math.min(3, .8 / S.cam.z) || 1, cols = Math.ceil(Math.sqrt(good.length * 1.4)), HT = 340 * k; let x = o.x, y = o.y, rh = 0, n = 0; const made = [];
  for (const f of good) {
    const type = kindOf(f), url = URL.createObjectURL(f); const it = { id: uid(), type, name: f.name || 'Без назви', x, y, w: 0, h: 0, z: S.board === board ? topZ() : Date.now() % 1e6, at: Date.now(), tmp: true, loc: url }; if (from) it.src = from; if (from && DESK?.web && type === 'image' && isPin(from)) it.pv = 1; let poster = null;
    if (type === 'audio') { it.w = 340 * k; it.h = 104 * k }
    else { const m = await probe(type, url); const a = m ? m.w / m.h : 16 / 9; it.h = type === 'image' && m && m.h < 340 && good.length === 1 ? m.h * k : HT; it.w = it.h * a; if (m) { it.nw = m.w; it.nh = m.h; if (m.dur) it.dur = m.dur; poster = m.poster } else if (type === 'image') { it.err = 'Браузер не може відкрити цей формат'; it.loc = null } }
    if (good.length === 1) { it.x -= it.w / 2; it.y -= it.h / 2 } else { if (n && n % cols === 0) { x = o.x; y += rh + 14 * k; rh = 0; it.x = x; it.y = y } x += it.w + 14 * k; rh = Math.max(rh, it.h); n++ }
    if (free) Object.assign(it, freeSpot(it.w, it.h)); const sp = spots?.[good.indexOf(f)]; if (sp) { const a = it.w / it.h || 1; it.w = Math.min(sp.w, sp.h * a); it.h = it.w / a; it.x = sp.x + (sp.w - it.w) / 2; it.y = sp.y + (sp.h - it.h) / 2; it.z = sp.z; if (sp.flip) it.flip = true }
    pend.set(it.id, { board, it, f, poster }); made.push(it); if (S.board === board) { S.items.set(it.id, it); drawItem(it.id); later() }
    if (!it.err) { uploads.push(it.id); upPump() }
  }
  if (S.board === board && good.length > 1) fit(made);
}
/* ============ імпорт із PureRef ============ */
const isPdf = f => f.type === 'application/pdf' || /\.pdf$/i.test(f.name), isPur = f => /\.pur$/i.test(f.name), isAi = f => /\.ai$/i.test(f.name) || f.type === 'application/illustrator';
/* PDF: кожна сторінка стає окремою картинкою */
let pdfl; const pdfLib = () => pdfl ||= import(DESK ? './pdf.min.mjs' : 'https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/legacy/build/pdf.min.mjs').then(m => { m.GlobalWorkerOptions.workerSrc = DESK ? new URL('./pdf.worker.min.mjs', document.baseURI).href : 'https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/legacy/build/pdf.worker.min.mjs'; return m }).catch(e => { pdfl = null; throw e });
/* Illustrator: .ai усередині має PDF. Малюємо всі монтажні області однією картинкою, а сам файл кладемо поруч */
async function aiPic(f) {
  const u8 = new Uint8Array(await f.arrayBuffer()), head = new TextDecoder('latin1').decode(u8.subarray(0, 2048)), c = document.createElement('canvas'), g = c.getContext('2d'); let ok = false, drawn = false, doc;
  if (head.includes('%PDF-')) try {
    const L = await pdfLib(), base = DESK ? new URL('./', document.baseURI).href : 'https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/'; doc = await L.getDocument({ data: u8.slice(), standardFontDataUrl: DESK ? base : base + 'standard_fonts/', wasmUrl: DESK ? base : base + 'wasm/', isEvalSupported: false, enableXfa: false }).promise;
    const n = Math.min(doc.numPages, 36), P = []; for (let i = 1; i <= n; i++) P.push(await doc.getPage(i)); const tx = n === 1 ? (await P[0].getTextContent()).items.map(t => t.str).join(' ') : '';
    if (!/saved\s+without\s+PDF\s+Content/i.test(tx)) {
      const V = P.map(p => p.getViewport({ scale: 1 })), cols = Math.ceil(Math.sqrt(n)), cw = Math.max(...V.map(v => v.width)), ch = Math.max(...V.map(v => v.height)), gap = n > 1 ? Math.max(cw, ch) * .04 : 0, tw = cols * cw + (cols - 1) * gap, rows = Math.ceil(n / cols), th = rows * ch + (rows - 1) * gap, s = Math.min(8, (n > 1 ? 4096 : 2800) / Math.max(tw, th)); c.width = Math.max(1, Math.round(tw * s)); c.height = Math.max(1, Math.round(th * s));
      for (let i = 0; i < n; i++) { const v = P[i].getViewport({ scale: s }), t = document.createElement('canvas'); t.width = Math.max(1, Math.round(v.width)); t.height = Math.max(1, Math.round(v.height)); await P[i].render({ canvas: t, viewport: v, background: '#fff' }).promise; g.drawImage(t, Math.round(i % cols * (cw + gap) * s), Math.round(Math.floor(i / cols) * (ch + gap) * s)); t.width = t.height = 0; P[i].cleanup() } drawn = true; ok = new Uint32Array(g.getImageData(0, 0, c.width, c.height).data.buffer).some(v => v !== 0xffffffff && v !== 0);
    }
  } catch (x) { console.warn('ai', x) } finally { doc?.loadingTask?.destroy?.().catch?.(() => { }) }
  let nat = null; if (!ok) nat = await import('./ainative.mjs').then(m => m.drawNative(u8)).catch(x => { console.warn('ai native', x); return null });
  if (nat) { c.width = nat.width; c.height = nat.height; g.drawImage(nat, 0, 0); nat.width = 0; setTimeout(() => toast(drawn ? 'Малюнок у цьому файлі лежить поза монтажною областю, тож показую все, що є в документі.' : 'Файл збережено в Illustrator без PDF. Показую контури й картинки, текст може бути відсутній.', 7000), 600) }
  else if (!ok && !drawn) { // збережено без PDF: беремо маленький перегляд, який Illustrator кладе в опис файлу
    const m = /<xmpGImg:image>([\s\S]*?)<\/xmpGImg:image>/.exec(new TextDecoder('latin1').decode(u8.length > 3e7 ? u8.subarray(0, 3e7) : u8)), i = m && await loadImg('data:image/jpeg;base64,' + m[1].replace(/&#x?[0-9a-f]+;|\s/gi, '')).catch(() => null);
    if (i?.naturalWidth) { c.width = i.naturalWidth; c.height = i.naturalHeight; g.drawImage(i, 0, 0) } else { c.width = 900; c.height = 640; g.fillStyle = '#2b1a06'; g.fillRect(0, 0, 900, 640); g.fillStyle = '#ff9a00'; g.textAlign = 'center'; g.font = '700 220px system-ui,sans-serif'; g.fillText('Ai', 450, 350); g.font = '34px system-ui,sans-serif'; g.fillText(f.name.slice(0, 44), 450, 470) }
    setTimeout(() => toast('Файл збережено в Illustrator без PDF, тому видно лише малий перегляд. Сам .ai на місці.', 8000), 600);
  }
  const blob = t => new Promise(r => c.toBlob(r, t, .93)); let b = await blob('image/png'); if (b?.size > 5e6) { const w = await blob('image/webp'); if (w?.type === 'image/webp' && w.size < b.size) b = w } if (!b) throw Error('canvas'); const r = new File([b], f.name || 'ref.ai', { type: b.type }); r.ai = f; return r;
}
async function importPdf(f, px, py, from = '') {
  if (S.ro) return; const board = S.board, name = f.name.replace(/\.pdf$/i, '') || 'PDF', say = t => toast(t, 120000); let doc, pass = null; say(`Відкриваю «${name}»…`);
  try {
    const L = await pdfLib(), base = DESK ? new URL('./', document.baseURI).href : 'https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/';
    for (; ;) try { doc = await L.getDocument({ data: new Uint8Array(await f.arrayBuffer()), password: pass || undefined, standardFontDataUrl: DESK ? base : base + 'standard_fonts/', wasmUrl: DESK ? base : base + 'wasm/', isEvalSupported: false, enableXfa: false }).promise; break } catch (x) { if (x?.name !== 'PasswordException') throw x; $('#toast').classList.remove('on'); pass = await ask({ title: pass ? 'Пароль не підійшов' : 'PDF із паролем', text: `Введи пароль до «${name}».`, value: '', ok: 'Відкрити' }); if (!pass) return; say(`Відкриваю «${name}»…`) }
    const n = doc.numPages; if (n > 60) { $('#toast').classList.remove('on'); if (!await ask({ title: `У файлі ${n} ${plural(n, 'сторінка', 'сторінки', 'сторінок')}`, text: 'Усі вони ляжуть на дошку окремими картинками. Це може зайняти кілька хвилин.', ok: 'Додати всі' })) return }
    const out = []; for (let i = 1; i <= n; i++) {
      say(n > 1 ? `Розкладаю сторінки: ${i} з ${n}` : 'Розкладаю сторінку…'); const p = await doc.getPage(i), v = p.getViewport({ scale: 1 }), v2 = p.getViewport({ scale: Math.min(6, 2400 / Math.max(v.width, v.height)) }), c = document.createElement('canvas'); c.width = Math.round(v2.width); c.height = Math.round(v2.height);
      await p.render({ canvas: c, viewport: v2, background: '#fff' }).promise; const blob = t => new Promise(r => c.toBlob(r, t, .93)); let b = await blob('image/png'); if (!b || b.size > 2e6) { const j = await blob('image/jpeg'); if (j && (!b || j.size < b.size)) b = j } p.cleanup(); c.width = c.height = 0; if (!b) throw Error('canvas');
      out.push(new File([b], n > 1 ? `${name}, стор. ${i}` : name, { type: b.type }));
    }
    $('#toast').classList.remove('on'); if (board && S.board === board) await addFiles(out, px, py, from); else { const N = addNode('board', board ? isF(board) ? board : S.nodes.get(board)?.parent || null : curFolder(), name); go('board', N.id); for (let i = 0; i < 50 && !loaded; i++) await wait(100); await addFiles(out) } toast(`${n} ${plural(n, 'сторінка', 'сторінки', 'сторінок')} з «${name}»`, 4000);
  } catch (x) { console.error(x); toast(x?.name === 'InvalidPDFException' ? `«${name}» пошкоджений або це не PDF` : `Не вдалося відкрити «${name}»`, 7000) } finally { doc?.loadingTask?.destroy?.().catch?.(() => { }) }
}
async function importPur(list, board = null) {
  if (S.ro) return; if (db && !assets) return toast('У тебе немає прав додавати файли. Попроси доступ редактора.', 6000);
  const parent = curFolder();
  for (const f of list) {
    toast(`Читаю «${f.name}»…`, 60000); await wait(50); let r;
    try { r = await readPur(f) } catch (x) { console.error(x); toast(`Не вдалося прочитати «${f.name}»`, 7000); continue }
    if (!r.pics.length) { $('#toast').classList.remove('on'); await ask({ title: 'У файлі немає картинок', text: r.lost ? 'Ця сцена зберігає лише посилання на картинки, а не самі картинки. У PureRef вибери Save → Export → All images і перетягни отриману папку на дошку.' : 'Не зміг дістати картинки. У PureRef збережи сцену через Save as із типом Legacy PureRef scene і спробуй ще раз.', ok: 'Зрозуміло' }); continue }
    if (!board || S.board !== board) { const n = board && S.nodes.get(board) || addNode('board', parent, f.name.replace(/\.pur$/i, '')); go('board', n.id); for (let i = 0; i < 50 && !loaded; i++) await wait(100) }
    let spots = null;
    if (r.placed) {
      const b = bounds(r.pics.map(p => p.box)), have = S.items.size ? bounds([...S.items.values()]) : null, dx = (have ? have.x + have.w + 200 : 0) - b.x, dy = (have ? have.y : 0) - b.y, z0 = topZ(), ord = r.pics.map((p, i) => i).sort((i, j) => (r.pics[i].z || 0) - (r.pics[j].z || 0)), rank = []; ord.forEach((i, n) => rank[i] = n);
      spots = r.pics.map((p, i) => ({ ...p.box, x: p.box.x + dx, y: p.box.y + dy, flip: p.flip, z: z0 + rank[i] }));
      for (const t of r.texts) if (t.text.trim()) { const fs = clamp(16 * t.k, 4, 4000), L = t.text.split('\n'); put({ id: uid(), type: 'note', text: t.text, x: t.x + dx, y: t.y + dy, w: Math.min(34, Math.max(...L.map(l => l.length)) + 2) * fs * .6 + 28, h: L.reduce((s, l) => s + Math.ceil((l.length + 1) / 32), 0) * fs * 1.35 + 28, fs, bg: '#ffd866', z: z0 + r.pics.length }) }
    }
    toast(`${r.pics.length} ${plural(r.pics.length, 'картинка', 'картинки', 'картинок')} з «${f.name}»${r.lost ? `. Ще ${r.lost} були лише посиланнями, їх у файлі немає` : ''}`, 6000);
    await addFiles(r.pics.map(p => p.file), W / 2, H / 2, '', spots);
  }
}
$('#fromPur').onclick = () => { purTo = null; $('#purFile').click() };
let purTo = null; $('#purFile').onchange = e => { const ok = [...e.target.files].filter(isPur), to = purTo; purTo = null; e.target.value = ''; if (ok.length) importPur(ok, to); else toast('Потрібен файл .pur') };
function probe(type, url) {
  return new Promise(res => {
    const t = setTimeout(() => res(null), 12000), done = v => { clearTimeout(t); res(v) };
    if (type === 'image') { const i = new Image(); i.onload = () => done({ w: i.naturalWidth || 400, h: i.naturalHeight || 400 }); i.onerror = () => done(null); i.src = url; return }
    const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.onerror = () => done(null);
    v.onloadeddata = () => { if (!v.videoWidth) return done(null); v.onseeked = () => { const k = Math.min(1, 720 / Math.max(v.videoWidth, v.videoHeight)), c = document.createElement('canvas'); c.width = v.videoWidth * k; c.height = v.videoHeight * k; const r = { w: v.videoWidth, h: v.videoHeight, dur: v.duration }; try { c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); c.toBlob(b => { r.poster = b; done(r); v.removeAttribute('src'); v.load() }, 'image/jpeg', .8) } catch { done(r) } }; v.currentTime = Math.min(.1, (v.duration || 1) / 2) }; v.src = url; v.load();
  });
}
let mbun; const lib = () => mbun ||= import(DESK ? './mediabunny.min.mjs' : 'https://cdn.jsdelivr.net/npm/mediabunny@1.66.5/dist/bundles/mediabunny.min.mjs').catch(e => { mbun = null; throw e });
/* легка версія відео для дошки: до Full HD, без звуку, з малим бітрейтом. Оригінал лишається як є. null = оригінал і так легкий */
async function lighten(f) {
  const M = await lib(), input = new M.Input({ source: new M.BlobSource(f), formats: M.ALL_FORMATS }), vt = await input.getPrimaryVideoTrack(); if (!vt) return null;
  const dur = await input.computeDuration(), fps = clamp((await vt.computePacketStats(90)).averagePacketRate || 30, 1, 240), r = Math.min(fps, 30), W0 = vt.displayWidth, H0 = vt.displayHeight, k = Math.min(1, 1920 / Math.max(W0, H0), 1080 / Math.min(W0, H0)), w = Math.round(W0 * k / 2) * 2, h = Math.round(H0 * k / 2) * 2, br = Math.round(clamp(w * h * r * .042, 250000, dur > 40 ? 1500000 : 2700000));
  if (f.size * 8 / dur < br * 1.5) return null; const output = new M.Output({ format: new M.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new M.BufferTarget() });
  const c = await M.Conversion.init({ input, output, audio: { discard: true }, video: { codec: 'avc', bitrate: br, width: w, height: h, fit: 'fill', keyFrameInterval: 4, forceTranscode: true, ...(fps > 31 ? { frameRate: 30 } : {}) }, showWarnings: false }); if (!c.isValid) throw Error('codec'); await c.execute();
  const b = new Blob([output.target.buffer], { type: 'video/mp4' }); return b.size < f.size * .75 ? b : null;
}
/* черга: щойно додані відео одразу, а старі по одному у фоні робить програма на комп’ютері */
const lightQ = [], lightTry = new Map(); let lightBusy = false; const heavy = d => d?.type === 'video' && d.a && !d.lo && !d.nl;
async function lights() {
  if (lightBusy || !DESK || S.ro || S.lost || uploads.length + upN) return; let job = lightQ.shift(), left = 0;
  if (!job && !DESK.web) { const L = []; for (const [b, id, d] of DESK.items()) if (heavy(d) && alive(S.nodes.get(b))) { const t = lightTry.get(id); if (t?.n > 2) continue; left++; if (!(Date.now() - d.at < 90000) && !(t?.at > Date.now())) L.push([b, id]) } S.light = L.length ? left : 0; job = L.find(x => x[0] === S.board) || L[Math.floor(Math.random() * L.length)] }
  if (!job) { if (S.lightOn) { S.lightOn = 0; status() } return }
  lightBusy = true; S.lightOn = Math.max(1, S.light || 0, lightQ.length + 1); status(); const [b, id, f0] = job, p = `boards/${b}/items/${id}`, d = DESK.get(p), t = lightTry.get(id) || { n: 0 }; t.n++; t.at = Date.now() + 120000 * t.n; lightTry.set(id, t); let made = null;
  try {
    if (!heavy(d)) return; let f = f0; if (!f) { if ((await DESK.call('missing', [d.a])).length) { t.n--; return } const r = await fetch(src(d.a)); if (!r.ok) return; f = await r.blob() } if (f.size > 1.5e9) return void (t.n = 9);
    const v = await lighten(f); if (v) made = await up(v, 'video/mp4', d.name + ' mini'); const now = DESK.get(p); if (!heavy(now) || now.a !== d.a) return; const o = made ? { lo: made } : { nl: 1 };
    write(p, 'update', o); if (S.board === b && S.items.has(id)) { Object.assign(S.items.get(id), o); drawItem(id); later() } made = null;
  } catch (x) { console.error('lighten', x) } finally { if (made) DESK.call('remove', made).catch(() => { }); lightBusy = false; setTimeout(lights, 400) }
}
/* перепаковує в MP4: музику (сховище приймає лише картинки й відео), .mov, завеликі відео */
async function toMp4(f, type, tick) {
  const M = await lib(), input = new M.Input({ source: new M.BlobSource(f), formats: M.ALL_FORMATS }), output = new M.Output({ format: new M.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new M.BufferTarget() });
  const dur = await input.computeDuration(), at = await input.getPrimaryAudioTrack(), vt = type === 'video' ? await input.getPrimaryVideoTrack() : null; if (!at && !vt) throw { say: 'Не можу прочитати цей файл' };
  const enc = at && !['aac', 'mp3', 'opus', 'flac'].includes(at.codec) ? (await M.canEncodeAudio('aac') ? 'aac' : 'opus') : null, big = f.size > MAX * .96;
  const audio = big || enc ? { codec: enc || (await M.canEncodeAudio('aac') ? 'aac' : 'opus'), bitrate: type === 'audio' ? Math.min(192000, 28e6 * 8 / dur) : 128000 } : {}; let video = { discard: true };
  if (vt) { if (big) { const br = 27e6 * 8 / dur - 130000; if (br < 350000) throw { say: `Відео задовге для ліміту 32 МБ (${mmss(dur)}). Обріж його й спробуй ще раз.` }; const long = Math.max(vt.displayWidth, vt.displayHeight), k = Math.min(1, (br > 4e6 ? 1920 : br > 1.5e6 ? 1280 : 854) / long); video = { codec: 'avc', bitrate: Math.min(br, 8e6), width: Math.round(vt.displayWidth * k / 2) * 2, height: Math.round(vt.displayHeight * k / 2) * 2, fit: 'fill' } } else video = vt.codec === 'avc' ? {} : { codec: 'avc', bitrate: 6e6 } }
  const c = await M.Conversion.init({ input, output, video, audio, showWarnings: false }); if (!c.isValid || !output.target || vt && !c.utilizedTracks.includes(vt)) throw { say: 'Браузер не вміє перетворити цей формат. Збережи файл як MP4 або MP3.' };
  c.onProgress = tick; await c.execute(); return { blob: new Blob([output.target.buffer], { type: 'video/mp4' }), dur, w: vt?.displayWidth, h: vt?.displayHeight };
}
async function shrink(url, max, type, q = .85) { const i = new Image(); i.src = url; await i.decode(); const k = Math.min(1, max / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, i.naturalWidth * k); c.height = Math.max(1, i.naturalHeight * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return new Promise(r => c.toBlob(r, type, q)) }
const tuneLen = u => new Promise(r => { const a = new Audio(); a.onloadedmetadata = () => r(isFinite(a.duration) ? a.duration : 0); a.onerror = () => r(0); a.src = u });
async function peaks(f) { if (f.size > 25e6) return null; const A = window.OfflineAudioContext || window.webkitOfflineAudioContext, b = await new A(1, 1, 22050).decodeAudioData(await f.arrayBuffer()), d = b.getChannelData(0), N = 48, s = Math.floor(d.length / N), o = []; for (let i = 0; i < N; i++) { let m = 0; for (let j = 0; j < s; j += 40) m = Math.max(m, Math.abs(d[i * s + j])); o.push(m) } const t = Math.max(...o) || 1; return { pk: o.map(v => Math.round(v / t * 100) / 100), dur: b.duration } }
async function up(blob, type, name) { if (!assets) { const id = 'mem' + uid(); blobs.set(id, URL.createObjectURL(blob)); return id } for (let n = 0; ; n++) try { const r = await assets.upload(blob, DESK ? { type, name } : { type }); if (!DESK) blobs.set(r.id, URL.createObjectURL(blob)); return r.id } catch (x) { if (n || !['store_unavailable', 'rate_limited'].includes(x?.code)) throw x; await wait(x.code === 'rate_limited' ? 12000 : 1500) } }
let paused = false;
function upPump() { while (!paused && upN < 2 && uploads.length) { upN++; sendUp(uploads.shift()).finally(() => { upN--; upPump(); status(); if (!upN) usage() }) } status() }
async function sendUp(id) {
  const P = pend.get(id); if (!P) return; const { it, f } = P; const show = () => { if (S.board === P.board && S.items.has(id)) drawItem(id) };
  try {
    let blob = f, type = f.type === 'image/jpg' || f.type === 'image/pjpeg' ? 'image/jpeg' : f.type; const tick = p => { P.p = p; status() };
    if (it.type === 'image') {
      if (!type && /\.(jpe?g|jfif)$/i.test(f.name)) type = 'image/jpeg'; if (!type && /\.(png|gif|webp)$/i.test(f.name)) type = 'image/' + f.name.split('.').pop().toLowerCase(); if (!type && /\.svg$/i.test(f.name)) type = 'image/svg+xml';
      if (!(DESK ? /^image\/(png|jpeg|gif|webp|svg\+xml|avif|bmp)$/ : /^image\/(png|jpeg|gif|webp|svg\+xml)$/).test(type) || (blob.size > MAX && type !== 'image/gif')) { blob = await shrink(it.loc, 8000, 'image/jpeg', .92); type = 'image/jpeg' }
      if (!it.th && Math.max(it.nw, it.nh) > 1500 && !/gif|svg/.test(type)) { const t = await shrink(it.loc, 1000, 'image/webp').catch(() => null); if (t?.type === 'image/webp') it.th = await up(t, 'image/webp', it.name + ' mini'); else if (type === 'image/jpeg') it.th = await up(await shrink(it.loc, 1000, 'image/jpeg'), 'image/jpeg', it.name + ' mini') }
    }
    if (it.type === 'video' && (DESK ? !it.nw : !/^video\/(mp4|webm)$/.test(type) || blob.size > MAX)) { const r = await toMp4(f, 'video', tick); blob = r.blob; type = 'video/mp4'; if (!P.poster) { const u = URL.createObjectURL(blob), m = await probe('video', u); if (m) { P.poster = m.poster; it.nw = m.w; it.nh = m.h; it.dur = m.dur; it.w = it.h * m.w / m.h } it.loc = u } }
    if (it.type === 'audio') { const k = await peaks(f).catch(() => null); if (k) Object.assign(it, k); if (DESK && !it.dur) it.dur = await tuneLen(it.loc); if (!(DESK && it.dur)) { const r = await toMp4(f, 'audio', tick); blob = r.blob; type = 'video/mp4'; it.dur ||= r.dur } const nm = it.name.replace(/\.\w{2,5}$/, ''); it.name = nm }
    if (f.ai && !it.o) it.o = await up(f.ai, '', /\.ai$/i.test(f.ai.name) ? f.ai.name : f.ai.name + '.ai');
    if (blob.size > MAX) throw { say: 'Файл більший за 32 МБ' };
    if (P.poster && !it.po) it.po = await up(P.poster, 'image/jpeg', it.name + ' mini');
    it.a = await up(blob, type, f.name || it.name); it.ct = type || it.type + '/' + it.a.split('.').pop(); if (!pend.has(id)) return; // видалили під час завантаження
    if (it.type === 'video') lightQ.push([P.board, id, blob]);
    pend.delete(id); delete it.tmp; delete it.err; delete it.loc; write(`boards/${P.board}/items/${id}`, 'set', bare(it)); show();
    if (S.board === P.board) { U.push({ redo: () => put(it), undo: () => drop(id) }); hist(); later(); cover() }
  } catch (x) { if (x?.code === 'rate_limited') { uploads.unshift(id); paused = true; return } console.error(x); it.err = x?.say || ({ quota_or_state: 'Сховище заповнене. Видали зайве й очисти кошик.', too_large: 'Файл завеликий: ліміт 32 МБ', unsupported_type: x?.message }[x?.code]) || 'Не вдалося завантажити'; show() }
}
function retry(id) { const P = pend.get(id); if (!P) return; delete P.it.err; drawItem(id); uploads.push(id); upPump() }
$('#again').onclick = () => { paused = false; for (const [id, P] of pend) if (P.it.err) { delete P.it.err; if (S.board === P.board) drawItem(id); uploads.push(id) } upPump() };
const gb = b => b >= 1073741824 ? (b / 1073741824).toFixed(1).replace('.0', '').replace('.', ',') + ' ГБ' : Math.round(b / 1048576) + ' МБ';
async function usage() { try { const u = (await assets?.list())?.usage; if (u && DESK) S.use = gb(u.bytes) + (u.free ? ` · вільно ${gb(u.free)}` : ''); else if (u) S.use = `${(u.bytes / 1048576).toFixed(0)} МБ із ${u.maxBytes >= 1073741824 ? (u.maxBytes / 1073741824).toFixed(1).replace('.0', '') + ' ГБ' : (u.maxBytes / 1048576).toFixed(0) + ' МБ'}` } catch { } status() }
function status() { const n = uploads.length + upN, P = [...pend.values()].find(p => p.p > 0 && p.p < 1 && !p.it.err); const bad = [...pend.values()].filter(p => p.it.err).length, rb = $('#again'); rb.hidden = !(paused || !n && bad); rb.lastChild.textContent = paused ? 'Продовжити завантаження' : `Повторити невдалі: ${bad}`; $('#status').textContent = S.gone && !S.lost && !n ? `Немає файлів для рефів: ${S.gone}. Drive ще качає їх або їх прибрали з папки` : S.lost ? (DESK.web ? 'Немає зв’язку з Drive. Зміни збережуться самі' : 'Папки Lethe не видно. Запусти Google Drive, зміни збережуться самі') : paused ? `Хмара просить паузу. Залишилось: ${n}. Не закривай вікно.` : n ? `Завантажую: ${n}${P ? ` · готую ${Math.round(P.p * 100)}%` : ''}` : !db && ready ? 'Без хмари: зникне після закриття' : failed ? 'Є незбережені зміни' : Q.size ? 'Зберігаю…' : S.lightOn ? `Роблю легкі відео: ${S.lightOn}` : S.use ? `Збережено · ${S.use}` : ready ? (DESK ? 'Збережено' : 'Збережено в хмарі') : '' }
addEventListener('beforeunload', e => { if (uploads.length + upN || Q.size) e.preventDefault() });

/* ярлик папки з комп’ютера: файли лишаються на місці, на дошці лише шлях */
function addDirs(list, px = W / 2, py = H / 2) { const o = toW(px, py), k = 1 / S.cam.z, w = Math.min(660, W * .8) * k, h = Math.min(430, H * .7) * k, L = list.map((d, i) => ({ id: uid(), type: 'dir', win: 1, fs: 14 * k, sub: [], name: d.name, path: d.path, x: o.x - w / 2 + i % 3 * w * 1.04, y: o.y - h / 2 + Math.floor(i / 3) * h * 1.06, w, h, z: topZ() + i, at: Date.now() })); act(() => L.forEach(put), () => L.forEach(i => drop(i.id))); setTool('select'); S.sel = new Set(L.map(i => i.id)); selUI(); toast('Файли лишаються на комп’ютері, на дошці лише вікно папки', 3500) }
/* ============ вікно папки на дошці ============ */
const DW = new Map(), MACOS = /Mac/.test(navigator.platform), PICX = /\.(png|jpe?g|jfif|gif|webp|svg|avif|bmp)$/i, VIDX = /\.(mp4|m4v|mov|webm)$/i;
const dwUrl = (s, n, k = '_dir') => `${DESK.base}${k}/${s.t}/${[...s.sub, n].map(encodeURIComponent).join('/')}`, ext = n => (/\.([^.]{1,5})$/.exec(n) || [])[1] || '';
const HUE = { psd: '#31a8ff', ai: '#ff9a00', aep: '#9999ff', prproj: '#9999ff', pdf: '#ff5a4f', blend: '#f5792a', c4d: '#4f7dff', hip: '#ff6a2b', hiplc: '#ff6a2b', uproject: '#8a94a6', fbx: '#5ac8a8', obj: '#5ac8a8', abc: '#5ac8a8', usd: '#5ac8a8', mp3: '#ff5fa2', wav: '#ff5fa2', zip: '#c9a94a', rar: '#c9a94a', doc: '#4b8bf4', docx: '#4b8bf4', xls: '#3fb56f', xlsx: '#3fb56f' };
const DIRSVG = '<svg viewBox="0 0 64 52" aria-hidden="true"><path d="M3 11.500Q3 5 9.500 5H20q2.600 0 4.600 1.700l2.900 2.500Q29.300 10.700 31.700 10.700H54.500Q61 10.700 61 17.200V30H3z" fill="url(#dirB)"/><rect x="3" y="15.500" width="58" height="33" rx="6.500" fill="url(#dirF)"/><path d="M4 21.500Q4.300 16 9.500 16H54.500Q59.700 16 60 21.500" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".9"/></svg>';
const fileIc = n => { const x = ext(n), c = HUE[x.toLowerCase()] || '#8e8e98'; return `<svg viewBox="0 0 48 60" aria-hidden="true"><path d="M7 2h24l12 12v40a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4z" fill="#3a3a3f" stroke="#5a5a61"/><path d="M31 2l12 12H33a2 2 0 0 1-2-2z" fill="#5a5a61"/><rect x="3" y="33" width="40" height="15" fill="${c}"/><text x="23" y="44.500" text-anchor="middle" font-size="${x.length > 4 ? 9 : 11}" font-weight="700" fill="#111">${esc(x.toUpperCase() || '—')}</text></svg>` };
function dwShell(it, el) { el._sub = null; el.innerHTML = '<div class="dw"><div class="dh"></div><div class="dl"></div></div>'; dwHead(it, el) }
function dwHead(it, el) {
  const s = it.sub || [], P = [it.name || 'Папка', ...s], cut = P.length > 4 ? P.length - 3 : 0;
  el.querySelector('.dh').innerHTML = `<i class="db${s.length ? '' : ' no'}" data-dw="up" title="Назад">${ic('left')}</i><div class="dc">${P.map((n, i) => i && i < cut ? '' : `${i ? `<em>${i === cut && cut ? '… ' : ''}/</em>` : ''}<span${i < P.length - 1 ? ` data-dw="go" data-i="${i}"` : ' class="on"'} title="${esc(n)}">${esc(n)}</span>`).join('')}</div>${DESK && !DESK.web ? `<i class="db" data-dw="os" title="${MACOS ? 'Відкрити у Finder' : 'Відкрити у Провіднику'}">${ic('folder')}</i>` : ''}${S.ro ? '' : `<i class="db" data-dw="min" title="Згорнути в ярлик">${ic('min')}</i>`}`;
}
async function dwLoad(id, keep) {
  const it = S.items.get(id), el = els.get(id); if (!it?.win || !el) return; const sub = it.sub || [], key = sub.join('/'), n = el._n = (el._n || 0) + 1; el._sub = key; dwHead(it, el); const dl = () => el.querySelector('.dl');
  const say = (t, b = '') => { DW.delete(id); dl().innerHTML = `<div class="dm"><p>${esc(t)}</p>${b}</div>` };
  if (!DESK || DESK.web) return say(DESK?.view ? 'Ця папка лежить на комп’ютері власника дошки.' : 'Ця папка лежить на комп’ютері. Файли видно в Lethe там.');
  if (!keep) dl().innerHTML = ''; let r; try { r = await DESK.call('ls', [it.path, ...(it.ps || [])].filter(Boolean), sub) } catch (x) { console.error(x); r = undefined } if (el._n !== n || !el.isConnected) return;
  if (!r) return say(r === null ? 'Папки на цьому комп’ютері немає: її перенесли, перейменували або диск не підключено.' : 'Не вдалося прочитати папку.', '<u data-dw="find">Показати, де вона</u>');
  if (r.err === 'gone' && sub.length) { it.sub = sub.slice(0, -1); el._sub = null; return dwLoad(id) } if (r.err) return say('Немає доступу до цієї папки.');
  const old = DW.get(id), s = { t: r.t, base: r.base, sub, list: r.list, dev: r.dev, sel: new Set(keep && old ? [...old.sel].filter(x => r.list.some(f => f[0] === x)) : []), last: old?.last, v: (old?.v || 0) + 1 }, top = keep ? dl().scrollTop : 0; DW.set(id, s);
  dl().innerHTML = r.list.length ? r.list.map(([f, d]) => `<div class="de${s.sel.has(f) ? ' on' : ''}" data-n="${esc(f)}" title="${esc(f)}"><div class="dt">${d ? DIRSVG : `${fileIc(f)}<img src="${dwUrl(s, f, '_thumb')}${keep ? '?v=' + s.v : ''}" loading="lazy" decoding="async" draggable="false" alt="">`}${!d && VIDX.test(f) ? `<b class="dv">${ic('play')}</b>` : ''}</div><span>${esc(f)}</span></div>`).join('') + (r.more ? `<div class="dm"><p>і ще ${r.more}. Решту видно у ${MACOS ? 'Finder' : 'Провіднику'}.</p></div>` : '') : '<div class="dm"><p>Папка порожня</p></div>'; dl().scrollTop = top; if (keep) { const p = dwPend.get(id); if (p) { dwPend.delete(id); dwMark(id, p.filter(n => r.list.some(f => f[0] === n))) } selUI() } else if (DWact === id) selUI();
}
world.addEventListener('error', e => { if (e.target.closest?.('.dt')) e.target.remove() }, true); world.addEventListener('load', e => { const t = e.target.closest?.('.dt'); if (t) t.classList.add('ok') }, true);
addEventListener('lethe-dir', e => { for (const [id, s] of DW) if (S.items.has(id) && s.t === e.detail.t && s.sub.join('/') === e.detail.key) dwLoad(id, true) });
const dwGo = (id, sub) => { if (S.ro) { const it = S.items.get(id); it.sub = sub; drawItem(id) } else patch(id, { sub }) };
function dwAct(id, a, i) { const it = S.items.get(id), s = it.sub || []; if (a === 'up' && s.length) dwGo(id, s.slice(0, -1)); if (a === 'go') dwGo(id, s.slice(0, i)); if (a === 'min') dwToggle(id); if (a === 'os') { const w = DW.get(id); w ? DESK.call('openIn', w.t, w.sub).catch(() => { }) : openDir(it) } if (a === 'find') openDir(it, true) }
function dwToggle(id) { const it = S.items.get(id); if (!it) return; const k = it.win ? (it.fs || 14) / 14 : it.w / 170; change([[id, it.win ? { win: 0, w: 170 * k, h: 146 * k, ww: it.w, wh: it.h } : { win: 1, fs: 14 * k, w: it.ww || 660 * k, h: it.wh || 430 * k, z: topZ() }]]); selUI() }
const dwPend = new Map(); let DWact = null, dwClip = null; // DWact: вікно, у файлах якого зараз працюють
const dwFiles = () => { const s = DWact && S.sel.size === 1 && S.sel.has(DWact) && DW.get(DWact); return s && s.sel.size ? s : null }, dwAt = () => DWact && S.sel.size === 1 && S.sel.has(DWact) ? DW.get(DWact) : null;
const dwXY = (l, e) => { const r = l.getBoundingClientRect(), k = r.width / l.offsetWidth || 1; return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k + l.scrollTop } };
function dwMark(id, names) { const s = DW.get(id); if (!s) return; s.sel = new Set(names); els.get(id)?.querySelectorAll('.de').forEach(x => x.classList.toggle('on', s.sel.has(x.dataset.n))) }
function dwMarq(e) {
  const { l, a } = op, r = l.getBoundingClientRect(); if (e.clientY > r.bottom - 14) l.scrollTop += 14; if (e.clientY < r.top + 14) l.scrollTop -= 14; const b = dwXY(l, e); if (!op.mv && Math.hypot(b.x - a.x, b.y - a.y) < 4) return; op.mv = 1; const x = clamp(Math.min(a.x, b.x), 0, l.offsetWidth), y = Math.max(0, Math.min(a.y, b.y)), x2 = clamp(Math.max(a.x, b.x), 0, l.offsetWidth), y2 = Math.min(l.scrollHeight - 2, Math.max(a.y, b.y));
  if (!op.box) { op.box = document.createElement('div'); op.box.className = 'dmq'; l.append(op.box) } Object.assign(op.box.style, { left: x + 'px', top: y + 'px', width: x2 - x + 'px', height: Math.max(0, y2 - y) + 'px' });
  dwMark(op.it, [...op.keep, ...[...l.querySelectorAll('.de')].filter(c => c.offsetLeft < x2 && c.offsetLeft + c.offsetWidth > x && c.offsetTop < y2 && c.offsetTop + c.offsetHeight > y).map(c => c.dataset.n)]);
}
/* куди в вікні цілить вказівник: підпапка, шлях зверху або сама відкрита папка */
function dwSub(el, id) { const s = DW.get(id), c = el.closest('.de'), g = el.closest('[data-dw]'), n = c?.dataset.n; if (c && s.list.some(f => f[0] === n && f[1])) return [...s.sub, n]; if (g?.dataset.dw === 'go') return s.sub.slice(0, +g.dataset.i); if (g?.dataset.dw === 'up') return s.sub.slice(0, -1); return s.sub }
function dwAim(e, src) {
  const el = document.elementFromPoint(e.clientX, e.clientY), w = el?.closest('.dw'); if (!w) return null; const id = w.closest('.it').dataset.id, d = DW.get(id); if (!d) return { no: 1 }; const s = DW.get(src), c = el.closest('.de'), own = id === src && c && s.sel.has(c.dataset.n), sub = own ? d.sub : dwSub(el, id), copy = e.ctrlKey || e.altKey || e.metaKey ? true : e.shiftKey ? false : d.dev !== s.dev, same = d.t === s.t && sub.join('/') === s.sub.join('/');
  return same && !copy || own ? { no: 1 } : { t: d.t, sub, mode: copy ? 'copy' : 'move', id, name: sub[sub.length - 1] || S.items.get(id).name, hit: sub === d.sub ? w : c || el.closest('[data-dw]') || w };
}
const howMany = n => `${n} ${plural(n, 'елемент', 'елементи', 'елементів')}`;
/* виконує дію, оновлює всі вікна, кладе в історію Ctrl+Z */
async function dwRun(p, word, id, hush) {
  let r; try { r = await p } catch (x) { console.error(x); r = { n: 0, errs: [['', 'не вийшло']] } } if (id && r.names) dwPend.set(id, r.names); for (const k of DW.keys()) if (S.items.has(k)) dwLoad(k, true);
  if (r.op) { let op1 = r.op; const back = w => async () => { if (!op1) return toast('Це вже не можна повернути'); const o = op1; op1 = null; const q = await DESK.call('fsUndo', o).catch(() => ({ n: 0, errs: [['', 'не вийшло']] })); op1 = q.op || null; for (const k of DW.keys()) if (S.items.has(k)) dwLoad(k, true); toast(q.errs?.length ? dwErr(q) : w, 3000) }; U.push({ undo: back('Скасовано'), redo: back('Повернуто') }); if (U.length > 200) U.shift(); R.length = 0; hist() }
  $('#toast').classList.remove('on'); if (r.errs?.length) toast(dwErr(r), 7000); else if (r.n && !hush) toast(typeof word === 'function' ? word(r) : `${word}: ${howMany(r.n)}`, 2500); return r;
}
const dwErr = r => r.errs.slice(0, 3).map(([n, w]) => (n ? `«${n}»: ` : '') + w).join('. ').replace(/^./, c => c.toUpperCase()) + (r.errs.length > 3 ? ` і ще ${r.errs.length - 3}` : '');
addEventListener('lethe-job', e => toast(e.detail, 60000));
async function dwDo(a, id = DWact) {
  const s = DW.get(id), it = S.items.get(id); if (!s || !it || S.ro) return; const N = [...s.sel], P = N.map(n => [...s.sub, n]), what = N.length === 1 ? `«${N[0]}»` : howMany(N.length);
  if (a === 'all') return dwMark(id, s.list.map(f => f[0])), selUI(); if (a === 'paste') return dwPasteIn(id);
  if (a === 'new') { const n = await ask({ title: 'Нова папка', value: 'Нова папка', ok: 'Створити' }); return n ? dwRun(DESK.call('fsMkdir', s.t, s.sub, n), 'Папку створено', id, true) : 0 }
  if (!N.length) return; if (a === 'open') return dwOpen(id, N[0]); if (a === 'put') return dwPut(s, N, (it.x + it.w) * S.cam.z + S.cam.x + 180, (it.y + it.h / 2) * S.cam.z + S.cam.y);
  if (a === 'copy' || a === 'cut') { S.clip = null; const text = N.map(n => [s.base.replace(/[\\/]$/, ''), ...s.sub, n].join(/\\/.test(s.base) ? '\\' : '/')).join('\n'); dwClip = { t: s.t, sub: s.sub, base: s.base, list: s.list, names: N, cut: a === 'cut', text }; await navigator.clipboard.writeText(text).catch(() => { }); els.get(id)?.querySelectorAll('.de').forEach(x => x.classList.toggle('cut', a === 'cut' && s.sel.has(x.dataset.n))); return toast(`${a === 'cut' ? 'Вирізано' : 'Скопійовано'}: ${what}. Відкрий іншу папку й натисни Ctrl+V`, 3000) }
  if (a === 'dup') return dwRun(DESK.call('fsGo', s.t, P, s.t, s.sub, 'copy'), 'Скопійовано', id);
  if (a === 'zip') { const n = await ask({ title: 'Назва архіву', value: N.length === 1 ? N[0].replace(/\.[^.]{1,5}$/, '') : s.sub[s.sub.length - 1] || it.name || 'Архів', ok: 'Створити ZIP' }); return n ? dwRun(DESK.call('fsZip', s.t, s.sub, N, n), r => `Архів «${r.names[0]}» готовий`, id) : 0 }
  if (a === 'unzip') return dwRun(DESK.call('fsUnzip', s.t, s.sub, N[0]), r => `Розпаковано в «${r.names[0]}»`, id);
  if (a === 'ren') { const dir = s.list.find(f => f[0] === N[0])?.[1], x = dir ? '' : ext(N[0]), n = await ask({ title: 'Нова назва', value: x ? N[0].slice(0, -x.length - 1) : N[0], ok: 'Перейменувати' }); return n ? dwRun(DESK.call('fsRename', s.t, P[0], x && ext(n).toLowerCase() !== x.toLowerCase() ? n + '.' + x : n), '', id, true) : 0 }
  if (a === 'del') { if (!await ask({ title: `Видалити ${what} з комп’ютера?`, text: `${N.length === 1 ? 'Це справжній файл чи папка на диску. Піде' : 'Це справжні файли на диску. Підуть'} в Кошик комп’ютера, звідти можна повернути.`, ok: 'У Кошик' })) return; return dwRun(DESK.call('fsTrash', s.t, P), 'У Кошику') }
}
function dwPasteIn(id) { const s = DW.get(id), c = dwClip; if (!s) return; if (!c) return toast('Спершу скопіюй або виріж файли'); if (c.cut) dwClip = null; dwRun(DESK.call('fsGo', c.t, c.names.map(n => [...c.sub, n]), s.t, s.sub, c.cut ? 'move' : 'copy'), c.cut ? 'Переміщено' : 'Скопійовано', id) }
/* Ctrl+V: файли, скопійовані у вікні Lethe або у Провіднику */
function dwPaste(d, text) {
  const s = dwAt(), norm = t => t.replace(/\r/g, '').trim(), mine = dwClip && norm(text) === norm(dwClip.text), P = DESK && !DESK.web ? [...d.files].map(f => DESK.pathFor(f)).filter(Boolean) : [];
  if (s) { if (mine) { dwPasteIn(DWact); return true } if (P.length) { dwRun(DESK.call('fsIn', P, s.t, s.sub), 'Скопійовано', DWact); return true } return false } if (mine) { const p = mouse || { x: W / 2, y: H / 2 }; dwPut(dwClip, dwClip.names, p.x, p.y); return true } return false;
}
function dwKey(e, c, m) {
  const s = dwAt(); if (!s || e.altKey || e.repeat && c !== 'KeyA') return false; const go = a => { e.preventDefault(); dwDo(a); return true };
  if (m && !e.shiftKey) { if (c === 'KeyA') return go('all'); if (s.sel.size) { const a = { KeyC: 'copy', KeyX: 'cut', KeyD: 'dup' }[c]; if (a) return go(a) } return false } if (m || e.shiftKey) return false;
  if (c === 'Delete' || c === 'Backspace') { if (s.sel.size) return go('del'); toast('Щоб прибрати вікно з дошки, клікни по його верхній смузі й натисни Delete', 3500); return true } if (!s.sel.size) return false;
  if (c === 'F2' && s.sel.size === 1) return go('ren'); if (c === 'Enter') return go('open'); if (c === 'Escape') { dwMark(DWact, []); selUI(); return true } return false;
}
function dwPick(id, n, add, shift) { const s = DW.get(id); if (!s) return; setTimeout(selUI); const N = s.list.map(f => f[0]); if (shift && s.last) { const a = N.indexOf(s.last), b = N.indexOf(n); s.sel = new Set(N.slice(Math.min(a, b), Math.max(a, b) + 1)) } else if (add) { s.sel.has(n) ? s.sel.delete(n) : s.sel.add(n); s.last = n } else { s.sel = new Set([n]); s.last = n } els.get(id)?.querySelectorAll('.de').forEach(x => x.classList.toggle('on', s.sel.has(x.dataset.n))) }
function dwOpen(id, n) {
  const s = DW.get(id), f = s?.list.find(x => x[0] === n); if (!f) return; if (f[1]) return dwGo(id, [...s.sub, n]);
  const type = PICX.test(n) ? 'image' : VIDX.test(n) ? 'video' : ''; if (!type) return DESK.call('openIn', s.t, [...s.sub, n]).then(ok => { if (!ok) toast('Немає програми, яка відкриває цей файл') }, () => { });
  V.L = s.list.filter(x => !x[1] && (type === 'image' ? PICX : VIDX).test(x[0])).map(x => ({ id: 'dw-' + x[0], dw: 1, type, name: x[0], loc: dwUrl(s, x[0]) })); V.i = -1; showList(V.L.findIndex(x => x.name === n));
}
function dwDrag(e, p) {
  if (!op.mv && Math.hypot(p.x - op.sx, p.y - op.sy) < 5) return; const s = DW.get(op.it), g = $('#dghost'); if (!s) return; if (!op.mv) { op.mv = 1; $('#selbar').hidden = true; const src0 = [...els.get(op.it).querySelectorAll('.de')].find(x => x.dataset.n === op.n); g.innerHTML = (src0?.querySelector('.dt').innerHTML || '') + `<span></span>` }
  if (p.type === 'mouse' && (e.clientX < 0 || e.clientY < 0 || e.clientX >= innerWidth || e.clientY >= innerHeight)) { const L = [...s.sel].map(n => [...s.sub, n]); g.hidden = true; op = null; ptr.clear(); selUI(); return DESK.dragDir(s.t, L) }
  g.hidden = false; g.style.transform = `translate(${p.x + 10}px,${p.y + 10}px)`; $$('.tgt').forEach(x => x.classList.remove('tgt')); const t = dwAim(e, op.it); t?.hit?.classList.add('tgt');
  g.lastChild.textContent = (t ? t.no ? '' : `${t.mode === 'copy' ? 'Копіювати' : 'Перемістити'} в «${t.name}»` : 'На дошку') || (s.sel.size > 1 ? howMany(s.sel.size) : op.n);
}
async function dwDrop(o, e, p) {
  $('#dghost').hidden = true; if (o.mv) { delete $('#selbar').dataset.k; const hit = document.elementFromPoint(e.clientX, e.clientY); setTimeout(selUI); o.hit = hit } const s = DW.get(o.it); if (!s) return;
  if (!o.mv) { if (!o.new && !o.shift) dwPick(o.it, o.n, o.add); const k = o.it + '/' + o.n; if (!o.add && !o.shift && lastTap.id === k && Date.now() - lastTap.t < 420) { lastTap = {}; return dwOpen(o.it, o.n) } lastTap = { id: k, t: Date.now() }; return }
  $$('.tgt').forEach(x => x.classList.remove('tgt')); const t = o.hit; if (!t || !stage.contains(t) || t.closest('.ui')) return; const to = dwAim(e, o.it); if (to?.no) return;
  if (to) return dwRun(DESK.call('fsGo', s.t, [...s.sel].map(n => [...s.sub, n]), to.t, to.sub, to.mode), to.mode === 'copy' ? 'Скопійовано' : 'Переміщено'); dwPut(s, [...s.sel], p.x, p.y);
}
/* файл із вікна на дошку: тут він уже стає рефом і копіюється в Lethe; підпапка лягає окремим вікном */
async function dwPut(s, names, x, y) {
  const D = [], F = []; let bad = 0; for (const n of names) { const f = s.list.find(q => q[0] === n); if (!f) continue; if (f[1]) { D.push({ name: n, path: await DESK.call('dirPath', s.t, [...s.sub, n]) }); continue } if (!kindOf({ name: n, type: '' }) && !/\.(ai|pdf|pur)$/i.test(n)) { bad++; continue } if (F.length >= 100) continue; try { const b = await (await fetch(dwUrl(s, n))).blob(), g = new File([b], n, { type: /octet/.test(b.type) ? '' : b.type }); g._dir = [s.t, [...s.sub, n]]; F.push(g) } catch { bad++ } }
  if (D.length) addDirs(D, x, y); if (F.length) addFiles(F, x, y); else if (bad && !D.length) toast('Такі файли на дошку не кладуться. Подвійний клік відкриє файл у його програмі.', 4500);
}
function dwMenu(id, n, x, y) {
  const s = DW.get(id), f = n && s.list.find(q => q[0] === n); if (n && !s.sel.has(n)) dwPick(id, n); if (!n) dwMark(id, []); selUI(); const at = { cur: true, getBoundingClientRect: () => ({ left: x, right: x, top: y, bottom: y, width: 0, height: 0 }) }, k = s.sel.size, where = MACOS ? 'Finder' : 'Провіднику', paste = dwClip ? mb('paste', 'paste', `Вставити: ${howMany(dwClip.names.length)}`) : '';
  if (!f) return pop(at, paste + mb('new', 'folderPlus', 'Нова папка…') + mb('all', 'all', 'Вибрати все') + '<hr>' + mb('os', 'folder', `Відкрити у ${where}`) + mb('min', 'min', 'Згорнути в ярлик') + mb('off', 'close', 'Прибрати вікно з дошки'), a => { if (a === 'os') return dwAct(id, 'os'); if (a === 'min') return dwToggle(id); if (a === 'off') return remove([id]); dwDo(a, id) });
  pop(at, mb('open', 'full', 'Відкрити') + mb('put', 'image', k > 1 ? `Покласти на дошку: ${k}` : 'Покласти на дошку') + '<hr>' + mb('copy', 'copy', 'Копіювати') + mb('cut', 'cut', 'Вирізати') + paste + (k === 1 ? mb('ren', 'edit', 'Перейменувати…') : '') + '<hr>' + mb('zip', 'zip', 'Створити ZIP-архів…') + (k === 1 && !f[1] && /\.zip$/i.test(n) ? mb('unzip', 'folder', 'Розпакувати') : '') + mb('show', 'folder', `Показати у ${where}`) + '<hr>' + mb('del', 'trash', 'У Кошик комп’ютера…', 'red'), a => a === 'show' ? DESK.call('openIn', s.t, [...s.sub, n], true).catch(() => { }) : dwDo(a, id));
}
async function openDir(it, find) {
  if (!DESK || DESK.view) return; if (DESK.web) return toast('Ця папка лежить на комп’ютері. Відкрий її в Lethe там.'); const all = [it.path, ...(it.ps || [])].filter(Boolean);
  if (!find && await DESK.call('openDir', all).catch(() => false)) return; if (!find && !await ask({ title: `Папки «${it.name}» тут немає`, text: 'Її перенесли, перейменували або вона на іншому комп’ютері. Покажи, де вона зараз, і ярлик це запам’ятає.', ok: 'Вибрати папку' })) return;
  const p = await DESK.call('pickDir').catch(() => null); if (!p || !S.items.has(it.id)) return; patch(it.id, { ps: [...new Set([p, ...(it.ps || [])])].slice(0, 8) }); if (it.win) return dwLoad(it.id); DESK.call('openDir', [p]).catch(() => { });
}
function addLink(url, title, px = W / 2, py = H / 2) { const o = toW(px, py), k = Math.min(3, .8 / S.cam.z), it = { id: uid(), type: 'link', url, title: (title || '').slice(0, 200) || decodeURIComponent(url.replace(/^https?:\/\/(www\.)?/, '').split('?')[0]).slice(0, 120), x: o.x - 170 * k, y: o.y - 45 * k, w: 340 * k, h: 92 * k, z: topZ() }; act(() => put(it), () => drop(it.id)); toast(isPin(url) && DESK?.web ? 'Посилання на пін додано. Комп’ютер замінить його на відео чи картинку, щойно там буде відкрита Lethe.' : /instagram|pinterest|pin\.it|tiktok|youtu|vimeo|x\.com|twitter/.test(host(url)) ? `${host(url)} віддав лише посилання. Щоб ролик грав тут, збережи його файлом і кинь на дошку.` : 'Додано посилання', 7000) }
async function entries(items) { const out = [], walk = async e => { if (e.isFile) out.push(await new Promise((r, j) => e.file(r, j))); else if (e.isDirectory) { const rd = e.createReader(); for (let L; (L = await new Promise((r, j) => rd.readEntries(r, j))).length;) for (const x of L) await walk(x) } }; for (const e of items) await walk(e).catch(() => { }); return out }
const isPin = u => { const h = host(u); return h === 'pin.it' || /(^|\.)pinterest\.[a-z.]{2,8}$/.test(h) && /\/pin\//.test(u) };
const isUrl = s => /^https?:\/\/\S+$/i.test(s);
let dragN = 0; const hasExt = e => !dragNode && [...(e.dataTransfer?.types || [])].some(t => /Files|uri-list|text/.test(t));
addEventListener('dragenter', e => { if (hasExt(e)) { dragN++; $('#dropper').hidden = false; e.preventDefault() } });
addEventListener('dragleave', () => { if (--dragN <= 0) { dragN = 0; $('#dropper').hidden = true } });
addEventListener('dragover', e => { if (hasExt(e)) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy' } });
addEventListener('drop', async e => {
  if (e.target.matches?.('input,textarea')) return; e.preventDefault(); dragN = 0; $('#dropper').hidden = true; $$('.drop').forEach(x => x.classList.remove('drop')); if (dragNode) return dropNode(e);
  const dt = e.dataTransfer, desk = DESK && !DESK.web, dirF = desk ? [...dt.items].filter(i => i.kind === 'file' && i.webkitGetAsEntry?.()?.isDirectory).map(i => i.getAsFile()).filter(Boolean).map(f => ({ name: f.name, path: DESK.pathFor(f) })).filter(d => d.path) : [], dirs = desk && dirF.length ? [] : [...dt.items].map(i => i.kind === 'file' && i.webkitGetAsEntry?.()).filter(x => x?.isDirectory), plain = [...dt.files], html = dt.getData('text/html'), text = dt.getData('text/plain').trim(), uri = (dt.getData('text/uri-list') || (isUrl(text) ? text : '')).split('\n').find(l => isUrl(l.trim()))?.trim() || '';
  const nd = e.target.closest?.('.nd'); const okf = f => kindOf(f) || isPur(f) || isPdf(f) || isAi(f); let fs = plain.filter(okf); if (dirs.length) fs = [...fs, ...(await entries(dirs)).filter(okf)];
  if (!S.board && !nd && fs.length && fs.every(isPur)) return importPur(fs); if (!S.board && !nd && fs.length && fs.every(isPdf)) { for (const f of fs) { if (S.board) { go('home', S.nodes.get(S.board)?.parent || null); await wait(300) } await importPdf(f) } return }
  if (nd && nd.dataset.n !== S.board) { go('board', nd.dataset.n); await wait(400) } if (!S.board) return toast('Спершу відкрий дошку, а тоді кидай на неї файли');
  const r = stage.getBoundingClientRect(), ins = !nd, x = ins ? clamp(e.clientX - r.left, 0, W) : W / 2, y = ins ? clamp(e.clientY - r.top, 0, H) : H / 2;
  if (desk && !S.ro) { const w = e.target.closest?.('.dw')?.closest('.it').dataset.id, P = w && DW.has(w) ? [...plain.map(f => DESK.pathFor(f)), ...dirF.map(d => d.path)].filter(Boolean) : []; if (P.length) return void dwRun(DESK.call('fsIn', [...new Set(P)], DW.get(w).t, dwSub(e.target, w)), 'Скопійовано') }
  if (dirF.length) { if (S.ro) return; for (let i = 0; i < 40 && !loaded; i++) await wait(100); addDirs(dirF, x, y); if (!fs.length) return; return addFiles(fs, x, y) }
  take({ fs, any: plain.length, html, text, uri }, x, y);
});
function take({ fs, any, html, text, uri }, x, y) {
  if (S.ro) return; const doc = html ? new DOMParser().parseFromString(html, 'text/html') : null, img = doc?.querySelector('img');
  uri ||= /https?:\/\/(?:pin\.it|[a-z.]*pinterest\.[a-z.]+\/pin)\/\S+/i.exec(text || '')?.[0] || '';
  if (uri && isPin(uri) && DESK && !DESK.web && !take.raw) { toast('Дістаю з Pinterest…', 60000); DESK.call('pin', uri).catch(() => null).then(g => { $('#toast').classList.remove('on'); if (g?.data) return addFiles([new File([g.data], g.name, { type: g.type })], x, y, uri); take.raw = true; try { take({ fs, any, html, text, uri }, x, y) } finally { take.raw = false } }); return }
  if (fs.length) return addFiles(fs, x, y, uri); if (any && !uri) return toast('Додаю лише картинки, відео, музику, PDF та .ai');
  const m = /^data:(image\/[\w+.-]+);base64,(.+)$/s.exec(img?.getAttribute('src') || ''); if (m) return addFiles([new File([Uint8Array.from(atob(m[2]), c => c.charCodeAt(0))], (img.alt || 'image').slice(0, 60), { type: m[1] })], x, y, uri);
  if (DESK && uri) { const alt = img?.alt || '', L = [img?.src, uri].filter(u => u && isUrl(u)); toast('Дістаю картинку…', 20000); (async () => { for (const u of L) { const g = await DESK.call('grab', u).catch(() => null); if (g) { $('#toast').classList.remove('on'); return addFiles([new File([g.data], (alt || g.name).slice(0, 80), { type: g.type })], x, y, uri) } } addLink(uri, alt || doc?.querySelector('a')?.textContent.trim(), x, y) })(); return }
  if (uri) return addLink(uri, img?.alt || doc?.querySelector('a')?.textContent.trim(), x, y); if (text) newNote(x, y, text);
}
addEventListener('paste', e => { if (e.target.matches?.('input,textarea') || !S.board || !$('#viewer').hidden) return; e.preventDefault(); const d = e.clipboardData, text = d.getData('text/plain').trim(); if (dwPaste(d, text)) return; const p = mouse || { x: W / 2, y: H / 2 }; const own = S.clip, T = { fs: [...d.files].filter(f => kindOf(f) || isPdf(f) || isAi(f)), any: d.files.length, html: d.getData('text/html'), text, uri: isUrl(text) ? text : '' }; if (own?.sig && DESK && !DESK.web) DESK.call('sig').catch(() => null).then(s => s === own.sig ? pasteClip(p.x, p.y) : take(T, p.x, p.y)); else take(T, p.x, p.y) });
/* вибір файлів: kind звужує список, at кладе їх туди, де натиснули */
let fileAt = null; const ANY = $('#file').accept;
function pickFiles(kind = '', at = null) { const f = $('#file'); fileAt = at; f.accept = kind ? kind + '/*' + (kind === 'video' ? ',.mov,.mkv' : '') : ANY; f.click() }
$('#file').onchange = e => { const at = fileAt; fileAt = null; addFiles([...e.target.files], at?.x, at?.y); e.target.value = '' };

/* ============ інструменти ============ */
function setTool(t) { if (op) cancelOp(); if (ed) commitNote(); S.tool = t; $$('[data-tool]').forEach(b => b.classList.toggle('on', b.dataset.tool === t)); const d = t === 'brush' || t === 'eraser'; stage.classList.toggle('draw', d || t === 'note'); $('#sliders').hidden = !d; $('#sOp').hidden = $('#dot').hidden = t === 'eraser'; if (t !== 'select') S.sel.clear(); sliders(); if (S.board) selUI() }
$('#tools').addEventListener('click', e => { const b = e.target.closest('[data-tool]'); if (!b) return; if (b.dataset.tool === 'brush' && S.tool === 'brush') return brushes(b); setTool(b.dataset.tool) });
const TYPES = [['p', 'Олівець', 'Товщина від натиску'], ['l', 'Лінер', 'Рівна лінія'], ['m', 'Маркер', 'Широкий і прозорий']];
const brushes = b => pop(b, '<b class="h">Пензлі</b>' + TYPES.map(([t, n]) => mb(t, t === brush.t ? 'check' : 'brush', n, t === brush.t ? 'on' : '')).join(''), t => { brush.t = t; local.set('brush', brush) });
$('#dot').onclick = e => brushes(e.currentTarget);
const l2s = f => Math.round(10 ** (f * 2.3) * 10) / 10, s2l = s => Math.log10(s) / 2.3;
function sliders() { const set = (el, f) => { el.firstChild.style.bottom = `calc(8px + (100% - 16px)*${clamp(f, 0, 1)})`; el.setAttribute('aria-valuenow', Math.round(f * 100)) }; set($('#sSize'), s2l(size())); set($('#sOp'), brush.op); $('#color').style.background = brush.c }
function vslide(el, get, set) {
  const upd = f => { set(clamp(f, 0, 1)); sliders(); const b = $('#bubble'), d = size() * (brush.t === 'm' && S.tool !== 'eraser' ? 4 : 1); b.hidden = false; b.innerHTML = `<i style="width:${d}px;height:${d}px;background:${S.tool === 'eraser' ? '#eee' : brush.c};opacity:${alpha()}"></i><em>${el.id === 'sSize' ? size() + ' px' : Math.round(brush.op * 100) + '%'}</em>` };
  const mv = e => { const r = el.getBoundingClientRect(); upd(1 - (e.clientY - r.top - 8) / (r.height - 16)) }, end = () => { $('#bubble').hidden = true; local.set('brush', brush) };
  el.onpointerdown = e => { el.setPointerCapture(e.pointerId); mv(e) }; el.onpointermove = e => { if (el.hasPointerCapture(e.pointerId)) mv(e) }; el.onpointerup = el.onpointercancel = end; el.onkeydown = e => { const d = { ArrowUp: .03, ArrowDown: -.03 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); upd(get() + d); end() } };
}
const setSize = f => { const s = Math.max(1, l2s(f)); S.tool === 'eraser' ? brush.esize = s : brush.size = s };
vslide($('#sSize'), () => s2l(size()), setSize); vslide($('#sOp'), () => brush.op, f => brush.op = Math.max(.05, Math.round(f * 100) / 100));
/* колір */
const hsv2 = (h, s, v) => { const f = n => { const k = (n + h / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))).toString(16).padStart(2, '0') }; return '#' + f(5) + f(3) + f(1) };
const toHsv = c => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255), v = Math.max(r, g, b), d = v - Math.min(r, g, b); return [d ? 60 * ((v === r ? (g - b) / d + 6 : v === g ? (b - r) / d + 2 : (r - g) / d + 4) % 6) : 0, v ? d / v : 0, v] };
/* спільне вікно кольору: малює під кнопкою, set(колір, true) — коли вибір завершено */
function picker(btn, cur, set, clear) {
  let col = /^#[0-9a-f]{6}$/i.test(cur) ? cur : '#ffffff', [h, s, v] = toHsv(col); const rec = local.get('recent', []), base = ['#ffffff', '#1c1c1e', '#ff4d3d', '#ff9500', '#ffd866', '#30d158', '#2f8cff', '#bf5af2'];
  pop(btn, `<div style="padding:7px"><div class="sv"><i></i></div><div class="hue"><i></i></div><div class="sw">${[...base, ...rec].map(c => `<button data-a="${esc(c)}" data-keep="1" style="background:${esc(c)}" aria-label="${esc(c)}"></button>`).join('')}</div></div>${clear ? mb('none', 'close', clear) : ''}`, c => { if (c === 'none') return set('none', true); col = c;[h, s, v] = toHsv(c); draw(); set(col, true) });
  const sv = $('#pop .sv'), hu = $('#pop .hue');
  const draw = () => { sv.style.background = `linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,transparent),hsl(${h} 100% 50%)`; sv.firstChild.style.cssText = `left:${s * 100}%;top:${(1 - v) * 100}%;background:${col}`; hu.firstChild.style.cssText = `left:${h / 3.6}%;background:hsl(${h} 100% 50%)` };
  const grab = (el, f) => { const m = x => { const r = el.getBoundingClientRect(); f(clamp((x.clientX - r.left) / r.width, 0, 1), clamp((x.clientY - r.top) / r.height, 0, 1)); col = hsv2(h, s, v); draw(); set(col, false) }; el.onpointerdown = x => { x.preventDefault(); el.setPointerCapture(x.pointerId); m(x) }; el.onpointermove = x => el.hasPointerCapture(x.pointerId) && m(x); el.onpointerup = el.onpointercancel = () => { local.set('recent', [col, ...rec.filter(c => c !== col)].slice(0, 8)); set(col, true) } };
  grab(sv, (x, y) => { s = x; v = 1 - y }); grab(hu, x => h = Math.min(359.9, x * 360)); draw();
}
$('#color').onclick = e => picker(e.currentTarget, brush.c, c => { brush.c = c; $('#color').style.background = c; local.set('brush', brush); if (S.tool === 'select' || S.tool === 'note') setTool('brush') });
$('#add').onclick = e => pop(e.currentTarget, mb('file', 'image', 'Фото, відео, музика або PDF') + mb('pur', 'board', 'Сцена PureRef (.pur)') + (DESK?.web ? mb('paste', 'paste', 'Вставити скопійоване') : '') + mb('link', 'link', 'Посилання') + mb('note', 'note', 'Нотатка'), async a => { if (a === 'pur') { purTo = S.board; $('#purFile').click() } if (a === 'file') pickFiles(); if (a === 'paste') S.clip && !S.clip.old ? pasteClip() : pasteNow(); if (a === 'note') newNote(W / 2 - 120, H / 2 - 75); if (a === 'link') askLink() });
async function askLink(x = W / 2, y = H / 2) { const u = await ask({ title: 'Посилання', value: '', ok: 'Додати' }); if (u) take({ fs: [], uri: isUrl(u) ? u : 'https://' + u }, x, y) }
/* власний буфер: рефи цілком, разом із відео, музикою та малюнком на них */
function toClip(ids, cut) {
  if (ids.length && ids.every(isCard)) return toast(cut ? 'Щоб перенести дошку, перетягни її на папку' : 'Щоб скопіювати дошку, натисни Ctrl+D', 3500); ids = ids.filter(i => !isCard(i));
  const L = ids.map(i => S.items.get(i)).filter(i => i && !i.tmp); if (!L.length) return toast('Зачекай, поки реф завантажиться'); const set = new Set(L.map(i => i.id));
  dwClip = null; S.clip = { L: L.map(i => ({ ...bare(i), id: i.id })), ink: [...S.ink.values()].flatMap(c => c.s).filter(s => set.has(s.a)).map(s => ({ ...s })), board: S.board, cut, old: false }; const n = `${L.length} ${plural(L.length, 'реф', 'рефи', 'рефів')}`;
  const sys = L.some(i => i.type !== 'audio') ? copyItems(L) : Promise.resolve(); if (cut) remove([...set]); const clip = S.clip; sys.catch(() => { }).finally(async () => { if (DESK && !DESK.web) clip.sig = await DESK.call('sig').catch(() => null); toast(`${cut ? 'Вирізано' : 'Скопійовано'}: ${n}`, 1800) });
}
const stale = () => { if (S.clip) S.clip.old = true }; addEventListener('blur', stale); document.addEventListener('visibilitychange', () => document.hidden && stale()); // в іншій програмі могли скопіювати щось новіше
async function pasteClip(px = W / 2, py = H / 2) {
  const c = S.clip; if (!c || !S.board || S.ro || duping) return; const board = S.board, o = toW(px, py), b = bounds(c.L), dx = o.x - b.x - b.w / 2, dy = o.y - b.y - b.h / 2, moving = c.cut; duping = true;
  try {
    if (DESK) { const m = await DESK.call('missing', c.L.flatMap(files)); if (m.length) { S.clip = null; return toast('Цих файлів уже немає. Скопіюй ще раз.', 5000) } }
    let z = topZ(); const made = [], ids = new Map(); if (!moving && c.L.some(i => i.a)) toast('Вставляю…', 60000);
    for (const i of [...c.L].sort((x, y) => (x.z || 0) - (y.z || 0))) { const n = { ...i, x: i.x + dx, y: i.y + dy, z: z++, at: Date.now() }; if (!moving) { n.id = uid(); for (const k of ['a', 'th', 'po', 'lo', 'o']) if (i[k]) n[k] = await copyFileOf(i[k], i.name) } ids.set(i.id, n.id); made.push(n) }
    if (S.board !== board) { for (const n of made) { write(`boards/${board}/items/${n.id}`, 'set', bare(n)); if (moving) { binned.delete(n.id); write('trash/' + n.id, 'delete') } } c.cut = false; return }
    const ink = moving && c.board === board ? [] : c.ink.map(s => ({ ...s, id: uid(), a: ids.get(s.a) })); c.cut = false; $('#toast').classList.remove('on');
    act(() => { made.forEach(put); ink.forEach(addStroke) }, () => { ink.forEach(s => dropStroke(s.id)); made.forEach(n => drop(n.id)) }); S.sel = new Set(made.map(n => n.id)); selUI(); usage();
  } catch (x) { console.error(x); toast('Не вдалося вставити: ' + (x?.message || 'перевір зв’язок'), 6000) } finally { duping = false }
}
function holdMenu(ids, ex, ey, p) {
  if (ids.length && ids.every(isCard)) return cardMenu({ getBoundingClientRect: () => ({ left: ex, width: 0, top: ey - 22, bottom: ey + 22 }) }, ids);
  const c = S.clip, own = c && !c.old, n = c?.L.length, L = ids.map(i => S.items.get(i)).filter(Boolean), one = L.length === 1 ? L[0] : null;
  const h = (L.length ? mb('copy', 'copy', 'Копіювати') + mb('cut', 'cut', 'Вирізати') : '') + (own ? mb('own', 'paste', n > 1 ? `Вставити (${n})` : 'Вставити') : mb('sys', 'paste', 'Вставити') + (c ? mb('own', 'paste', `Вставити з Lethe (${n})`) : '')) + (L.length ? '<hr>' + (one?.type === 'note' ? mb('edit', 'edit', 'Редагувати') : '') + mb('dup', 'dup', 'Дублювати') + mb('del', 'trash', 'Видалити', 'red') : '');
  pop({ getBoundingClientRect: () => ({ left: ex, width: 0, top: ey - 22, bottom: ey + 22 }) }, h, a => { if (a === 'copy' || a === 'cut') toClip(ids, a === 'cut'); if (a === 'own') pasteClip(p.x, p.y); if (a === 'sys') pasteNow(p.x, p.y); if (a === 'edit') editNote(ids[0]); if (a === 'dup') duplicate(ids); if (a === 'del') remove(ids) });
}
const cardMenu = (at, ids) => ids.length === 1 ? nodeMenu(at, ids[0]) : pop(at, mb('pack', 'all', 'Розкласти рівно') + mb('to', 'move', 'Перемістити в…') + '<hr>' + mb('del', 'trash', 'У кошик', 'red'), a => selAct(a, at));
/* меню правої кнопки миші */
function ctxMenu(ids, ex, ey, p) {
  const L = ids.map(i => S.items.get(i)).filter(Boolean), one = L.length === 1 ? L[0] : null, m = L.filter(i => i.type === 'image' || i.type === 'video'), av = one && m.length, c = S.clip, own = c && !c.old, app = DESK && !DESK.web, sc = /Mac/.test(navigator.platform) ? '⌘' : 'Ctrl+', K = (a, i, t, k, cl) => mb(a, i, t, cl).replace('</button>', k ? `<kbd>${sc}${k}</kbd></button>` : '</button>');
  const paste = own || !c || app ? K('paste', 'paste', own && c.L.length > 1 ? `Вставити (${c.L.length})` : 'Вставити', 'V') : K('paste', 'paste', 'Вставити', 'V') + mb('own', 'paste', `Вставити з Lethe (${c.L.length})`);
  const h = L.length
    ? (one?.type === 'note' ? mb('edit', 'edit', 'Редагувати текст') : '') + (one?.type === 'link' ? mb('open', 'link', 'Відкрити посилання') : '') + (one?.type === 'dir' && app ? mb('dir', 'folder', MACOS ? 'Відкрити у Finder' : 'Відкрити у Провіднику') : '') + (one?.type === 'dir' ? mb('win', one.win ? 'min' : 'full', one.win ? 'Згорнути в ярлик' : 'Розгорнути на дошці') : '') + (av ? mb('view', 'full', 'Відкрити на весь екран') + (app && one.a ? mb('ext', 'edit', 'Редагувати в іншій програмі…') : '') : '') + (m.length ? mb('flip', 'flip', 'Віддзеркалити') + mb('gray', 'gray', m[0].gray ? 'Повернути колір' : 'Зробити чорно-білим') : '') + (L.length > 1 ? mb('pack', 'all', 'Розкласти рівно') : '')
      + (one?.type === 'audio' ? '' : '<hr>') + K('cut', 'cut', 'Вирізати', 'X') + K('copy', 'copy', 'Копіювати', 'C') + paste + K('dup', 'dup', 'Дублювати', 'D') + '<hr>' + mb('up', 'up', 'На передній план') + mb('down', 'down', 'На задній план') + mb('to', 'move', 'На іншу дошку…') + (downloads && one?.a ? mb('save', 'save', 'Зберегти файл…') : '') + '<hr>' + mb('del', 'trash', 'Видалити', 'red')
    : (isF(S.board) ? mb('nb', 'board', 'Нова дошка…') + mb('nf', 'folder', 'Нова папка…') + '<hr>' : '') + mb('img', 'image', 'Додати картинку…') + mb('vid', 'video', 'Додати відео…') + mb('any', 'plus', 'Додати інший файл…') + mb('note', 'note', 'Додати нотатку') + mb('link', 'link', 'Додати посилання…') + '<hr>' + paste + (S.items.size ? '<hr>' + K('all', 'board', 'Вибрати все', 'A') + mb('fit', 'full', isF(S.board) ? 'Показати всю папку' : 'Показати всю дошку') : '');
  const at = { cur: true, getBoundingClientRect: () => ({ left: ex, right: ex, top: ey, bottom: ey, width: 0, height: 0 }) }; if (L.length && L.every(i => i.type === 'node')) return cardMenu(at, ids);
  pop(at, h, a => {
    if (a === 'cut' || a === 'copy') return toClip(ids, a === 'cut'); if (a === 'own') return pasteClip(p.x, p.y); if (a === 'paste') { if (own) return pasteClip(p.x, p.y); if (!app) return pasteNow(p.x, p.y); mouse = p; document.activeElement?.blur?.(); return DESK.call('paste') }
    if (a === 'dir') return openDir(one); if (a === 'win') return dwToggle(one.id); if (a === 'nb' || a === 'nf') return create(a === 'nb' ? 'board' : 'folder', S.board, toW(p.x, p.y)); if (a === 'img') return pickFiles('image', p); if (a === 'vid') return pickFiles('video', p); if (a === 'any') return pickFiles('', p); if (a === 'note') return newNote(p.x, p.y); if (a === 'link') return askLink(p.x, p.y); if (a === 'open') return window.open(one.url, '_blank', 'noopener');
    if (a === 'all') { S.sel = new Set([...S.items.keys()]); return selUI() } if (a === 'fit') return fit([...S.items.values()]); if (a === 'ext') return editOut(one); selAct(a, at);
  });
}
/* правка в іншій програмі: вона відкриває копію, а кожне її збереження оновлює реф */
const outs = new Map();
async function editOut(it) {
  const key = uid(); outs.set(key, { b: S.board, id: it.id, old: null, made: [] }); toast('Вибери програму. Коли збережеш файл там, реф тут оновиться сам.', 6000);
  try { await DESK.call('edit', key, orig(it), it.name || 'ref') } catch (x) { console.error(x); outs.delete(key); toast('Не вдалося відкрити файл') }
}
addEventListener('lethe-edited', async e => {
  const { key, data, type } = e.detail, o = outs.get(key); if (!o) return; const path = `boards/${o.b}/items/${o.id}`, cur = DESK.get(path), kind = cur?.o ? 'image' : type.split('/')[0]; if (!cur || cur.type !== kind && !cur.o) return; const n = o.n = (o.n || 0) + 1, ai = cur.o ? new File([data], (cur.name || 'ref').replace(/\.ai$/i, '') + '.ai') : null, blob = ai ? await aiPic(ai).catch(() => null) : new Blob([data], { type }), made = []; if (!blob) return toast('Lethe не змогла прочитати змінений файл'); const url = URL.createObjectURL(blob);
  try {
    const m = await probe(kind, url); if (!m || !m.w) return toast('Lethe не змогла прочитати змінений файл'); const f = { nw: m.w, nh: m.h, ct: ai ? blob.type : type, th: null, po: null, lo: null, nl: null }; if (m.dur) f.dur = m.dur;
    if (kind === 'image' && Math.max(m.w, m.h) > 1500 && !/gif|svg/.test(type)) made.push(f.th = await up(await shrink(url, 1000, 'image/webp'), 'image/webp', cur.name + ' mini')); if (m.poster) made.push(f.po = await up(m.poster, 'image/jpeg', cur.name + ' mini')); made.push(f.a = await up(ai ? new Blob([blob], { type: blob.type }) : blob, ai ? blob.type : type, cur.name)); if (ai) made.push(f.o = await up(new Blob([ai]), '', ai.name));
    const now = DESK.get(path); if (!now || o.n !== n) return; f.h = now.w * m.h / m.w; const set = v => { write(path, 'update', v); if (S.board === o.b && S.items.has(o.id)) { Object.assign(S.items.get(o.id), v); drawItem(o.id); later(); selUI(); cover() } };
    if (!o.old) { o.old = Object.fromEntries(['a', 'th', 'po', 'lo', 'nl', 'o', 'nw', 'nh', 'ct', 'dur', 'h'].map(k => [k, now[k] ?? null])); if (S.board === o.b) { U.push({ redo: () => o.last && set(o.last), undo: () => set(o.old) }); R.length = 0; hist() } }
    set(f); o.last = f; for (const a of o.made) DESK.call('remove', a).catch(() => { }); o.made = made.splice(0); toast(`«${cur.name}» оновлено`, 2500);
  } catch (x) { console.error(x); toast('Не вдалося оновити реф') } finally { URL.revokeObjectURL(url); for (const a of made) DESK.call('remove', a).catch(() => { }) }
});
async function pasteNow(px = W / 2, py = H / 2) { // iPad без клавіатури
  let L; try { L = await navigator.clipboard.read() } catch { return toast('Немає доступу до скопійованого. Натисни «Вставити», коли iPad запитає.', 5000) }
  const fs = [], get = async t => { for (const i of L) if (i.types.includes(t)) return (await i.getType(t)).text(); return '' }; for (const i of L) { const t = i.types.find(t => /^(image|video)\//.test(t)); if (t) fs.push(new File([await i.getType(t)], 'Вставлене', { type: t })) }
  const text = (await get('text/plain')).trim(), html = await get('text/html'), uri = (await get('text/uri-list')).trim().split('\n')[0] || (isUrl(text) ? text : ''); if (!fs.length && !text && !uri && !html) return toast('Нічого не скопійовано'); take({ fs, html, text, uri }, px, py);
}
$('#menu').onclick = e => pop(e.currentTarget, mb('pack', 'all', 'Розкласти все рівно') + mb('fit', 'full', 'Показати все') + mb('vids', 'video', 'Гортати відео') + mb('finger', S.finger ? 'check' : 'hand', 'Малювати пальцем', S.finger ? 'on' : '') + '<hr>' + (DESK ? mb('path', 'copy', `Скопіювати шлях до ${isF(S.board) ? 'папки' : 'дошки'}`) : '') + (isF(S.board) ? '' : mb('dup', 'dup', `Нова копія дошки (${/Mac/.test(navigator.platform) ? '⌘⇧S' : 'Ctrl+Shift+S'})`) + mb('file', 'save', `Зберегти в проєкт (${/Mac/.test(navigator.platform) ? '⌘⇧C' : 'Ctrl+Shift+C'})`)) + (DESK && !isF(S.board) ? mb('link', 'link', S.nodes.get(S.board)?.share ? 'Посилання на дошку…' : 'Поділитися посиланням…') : '') + mb('ren', 'edit', isF(S.board) ? 'Перейменувати папку' : 'Перейменувати дошку') + mb('wipe', 'eraser', 'Стерти весь малюнок', 'red'), async a => {
  if (a === 'link') return shareMenu($('#menu'), S.board); if (a === 'path') copyPath(S.board); if (a === 'dup') boardCopy(S.board); if (a === 'file') boardFile(S.board); if (a === 'pack') pack([...S.items.values()]); if (a === 'fit') fit(); if (a === 'finger') { S.finger = !S.finger; local.set('finger', S.finger); local.set('fingerSet', 1) }
  if (a === 'vids') { const v = [...S.items.values()].find(i => i.type === 'video' && i.a); v ? openViewer(v.id) : toast('На цій дошці ще немає відео') }
  if (a === 'ren') { const n = S.nodes.get(S.board), v = await ask({ title: 'Перейменувати', value: n.name }); if (v) setNode(n.id, { name: v }) }
  if (a === 'wipe') { const all = [...S.ink.values()].map(c => ({ ...c })); if (all.length) act(() => { for (const c of [...S.ink.values()]) { S.ink.delete(c.id); saveChunk({ ...c, s: [] }) } chunk = null }, () => all.forEach(c => { const k = { ...c }; S.ink.set(c.id, k); saveChunk(k) })) }
});
const CYR = { й: 'Q', ц: 'W', у: 'E', к: 'R', е: 'T', н: 'Y', г: 'U', ш: 'I', щ: 'O', з: 'P', ф: 'A', і: 'S', ы: 'S', в: 'D', а: 'F', п: 'G', р: 'H', о: 'J', л: 'K', д: 'L', я: 'Z', ч: 'X', с: 'C', м: 'V', и: 'B', т: 'N', ь: 'M' };
const codeOf = e => { if (e.code && e.code !== 'Unidentified') return e.code; if (e.keyCode >= 65 && e.keyCode <= 90) return 'Key' + String.fromCharCode(e.keyCode); const k = (e.key || '').toLowerCase(); return CYR[k] ? 'Key' + CYR[k] : /^[a-z]$/.test(k) ? 'Key' + k.toUpperCase() : { ' ': 'Space', '[': 'BracketLeft', ']': 'BracketRight', х: 'BracketLeft', ї: 'BracketRight', ',': 'Comma', '.': 'Period' }[k] || e.key };
addEventListener('keydown', e => {
  if (!$('#modal').hidden) { if (e.key === 'Escape') askDone?.(null); return } const c = codeOf(e), m = e.ctrlKey || e.metaKey, file = m && e.shiftKey && !e.altKey && (c === 'KeyS' || c === 'KeyC') && S.board && !S.ro; if (file) commitNote(); if (!file && e.target.matches('input:not([type=range]),textarea')) { if (e.key === 'Escape') e.target.blur(); return }
  if (m && e.shiftKey && !e.altKey && c === 'KeyC' && S.board && !S.ro) { e.preventDefault(); if (!e.repeat && !filing) { filing = true; boardFile(S.board).finally(() => filing = false) } return }
  if (m && e.shiftKey && !e.altKey && c === 'KeyS' && S.board && !S.ro) { e.preventDefault(); if (!e.repeat) boardCopy(S.board); return }
  if ($('#viewer').hidden && S.board && !S.ro && dwKey(e, c, m)) return;
  if (m && c === 'KeyC' && !e.shiftKey && !e.altKey) { const L = $('#viewer').hidden ? [...S.sel].map(i => S.items.get(i)) : [V.L[V.i]]; if (S.board && L.length) { e.preventDefault(); if (e.repeat) return; $('#viewer').hidden && !S.ro ? toClip([...S.sel]) : copyItems(L) } else if (S.board && DESK && !S.ro && !String(getSelection())) { e.preventDefault(); if (!e.repeat) copyPath(S.board) } return }
  if (!$('#viewer').hidden) { const f = { Escape: closeViewer, ArrowLeft: () => vgo(-1), ArrowRight: () => vgo(1), Space: vToggle, Comma: () => vStep(-1), Period: () => vStep(1), KeyM: vMute }[c]; if (f) { e.preventDefault(); f() } return }
  if (!S.board) return; if (c === 'Space' && !e.target.closest('button')) { space = true; stage.classList.add('pan'); e.preventDefault(); return } if (c === 'KeyF' && !m) return fit(S.sel.size ? [...S.sel].map(i => S.items.get(i)) : undefined); if (S.ro) return;
  if (m) { if (c === 'KeyZ') { e.preventDefault(); e.shiftKey ? redo() : undo() } if (c === 'KeyY') { e.preventDefault(); redo() } if (c === 'KeyD') { e.preventDefault(); if (!e.repeat) duplicate([...S.sel]) } if (c === 'KeyX' && S.sel.size) { e.preventDefault(); if (!e.repeat) toClip([...S.sel], true) } if (c === 'KeyV' && !e.shiftKey && S.clip && !S.clip.old) { e.preventDefault(); const p = mouse || { x: W / 2, y: H / 2 }; if (!e.repeat) pasteClip(p.x, p.y) } if (c === 'KeyA') { e.preventDefault(); setTool('select'); S.sel = new Set(S.items.keys()); selUI() } return }
  if (c === 'Delete' || c === 'Backspace') remove([...S.sel]); if (c === 'Escape') { S.sel.clear(); setTool('select') } if (c === 'Enter' && S.sel.size === 1) { const i = S.items.get([...S.sel][0]); if (i.type === 'note') { e.preventDefault(); editNote(i.id) } else if (i.type === 'image' || i.type === 'video') openViewer(i.id); else if (i.type === 'node') enter(i.id); else if (i.type === 'dir') openDir(i) }
  const t = { KeyV: 'select', KeyB: 'brush', KeyE: 'eraser', KeyN: 'note' }[c]; if (t) setTool(t); if (c === 'BracketLeft' || c === 'BracketRight') { setSize(clamp(s2l(size()) + (c === 'BracketLeft' ? -.05 : .05), 0, 1)); sliders() }
});
addEventListener('keyup', e => { if (codeOf(e) === 'Space') { space = false; stage.classList.remove('pan') } });
addEventListener('claude:export', e => { if (S.board) e.detail.setRows('#world', [...S.items.values()].map(i => ({ Назва: i.name || i.title || i.text || '', Тип: i.type, Посилання: i.url || i.src || '' }))) });

/* ============ запуск ============ */
async function icon() { const b = await (await fetch('app-icon.png')).blob(); return new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = no; f.readAsDataURL(b) }) }
/* файл дошки */
let D = null, filing = false;
/* нова дошка з цієї: файл у папці на комп’ютері, дошка в Lethe, назва однакова */
let copying = false;
async function boardCopy(id) {
  const n = S.nodes.get(id); if (isF(id)) return toast('Це папка. Відкрий дошку, яку хочеш скопіювати.'); if (!n || copying) return; commitNote(); copying = true; const to = uid(), made = []; let name;
  try {
    if (DESK && !DESK.web) name = (await DESK.call('saveBoard', n.name + ' копія', to, true))?.name; else name = await ask({ title: 'Нова копія дошки', value: n.name + ' копія', ok: 'Створити' }); if (!name) return;
    const read = async c => (await db.collection(`boards/${id}/${c}`).get()).docs.map(d => [d.id, d.data()]), I = await read('items'), K = await read('ink'), map = new Map(), ids = new Map(I.map(([i]) => [i, uid()])), F = [...new Map(I.flatMap(([, d]) => files(d).map(f => [f, d.name]))).entries()]; let i = 0, done = 0;
    await Promise.all(Array.from({ length: 4 }, async () => { while (i < F.length) { const [f, nm] = F[i++]; const g = await copyFileOf(f, nm); map.set(f, g); made.push(g); if (F.length > 8) toast(`Копіюю файли: ${++done} з ${F.length}`, 60000) } }));
    addNode('board', n.parent, name, to); setNode(to, { n: I.length, cov: (n.cov || []).map(f => map.get(f)).filter(Boolean) });
    for (const [k, d] of I) { const x = { ...d, at: Date.now() }; for (const f of ['a', 'th', 'po', 'lo', 'o']) if (d[f]) x[f] = map.get(d[f]); write(`boards/${to}/items/${ids.get(k)}`, 'set', x) }
    for (const [, d] of K) write(`boards/${to}/ink/${uid()}`, 'set', { s: (d.s || []).map(s => ({ ...s, id: uid(), ...(s.a ? { a: ids.get(s.a) || s.a } : {}) })) });
    made.length = 0; if (S.board === id) local.set('cam.' + to, S.cam); else if (local.get('cam.' + id, null)) local.set('cam.' + to, local.get('cam.' + id, null)); go('board', to); toast(`Створено «${name}»`, 4000); usage();
  } catch (x) { console.error(x); toast('Не вдалося скопіювати дошку: ' + (x?.message || 'перевір зв’язок'), 7000); for (const f of made) assets?.delete(f).catch(() => { }) } finally { copying = false }
}
async function boardFile(id) {
  const n = S.nodes.get(id); if (!n) return; if (isF(id)) return toast('Це папка. Відкрий дошку, яку хочеш зберегти.');
  if (DESK) { try { const r = await DESK.call('saveBoard', n.name, id); if (r?.name && r.name !== n.name) setNode(id, { name: r.name }); if (r) toast(r.name ? `Готово. Подвійний клік по файлу відкриє «${r.name}»` : 'Готово', 5000) } catch (x) { toast('Не вдалося зберегти файл: ' + (x?.message || ''), 7000) } return }
  if (await BoardFile.can(D)) {
    try {
      if (await D.permissions.state('full-access') !== 'granted') {
        if (!await ask({ title: 'Потрібен дозвіл', text: 'Щоб створити файл у твоїй папці й відкривати дошки з нього, Lethe потрібен повний доступ до комп’ютера. Далі Claude сам спитає про це. Апка пише лише файл дошки, який ти зберіг, і свою службову папку .leta.', ok: 'Далі' })) return;
        const p = await D.permissions.request(['full-access']); if (p['full-access'] !== 'granted') return toast('Без дозволу файл не створити. Змінити рішення можна в дозволах програми.', 6000); watchFiles();
      }
      toast('Вибери папку проєкту у вікні збереження…', 8000); const r = await BoardFile.saveFile(D, n.name, id); $('#toast').classList.remove('on'); if (r === 'ok') toast(`Готово. Подвійний клік по файлу відкриє «${n.name}» у Lethe`, 6000);
    } catch (x) { console.error(x); toast(x.message === 'NOAPP' ? 'Не знайшов встановлену Lethe на цьому комп’ютері. Перевстанови програму й спробуй ще раз.' : 'Не вдалося створити файл: ' + String(x.message).slice(0, 140), 9000) }
    return;
  }
  if (!downloads) return toast('Тут не можна зберігати файли. Відкрий Lethe на комп’ютері.');
  if (!await ask({ title: 'Файл-посилання', text: 'Тут можна зберегти файл, який відкриє цю дошку в браузері. Щоб файл запускав саму програму, збережи його з Lethe, встановленої на Windows або Mac.', ok: 'Зберегти' })) return;
  try { await downloads.save(BoardFile.html(n.name, id)); toast('Збережено. Поклади файл у папку проєкту') } catch (x) { if (x?.code !== 'declined') toast('Не вдалося зберегти файл') }
}
function jump(id) { if (!$('#viewer').hidden) closeViewer(); const n = S.nodes.get(id); if (n && alive(n)) { if (S.board !== id) go('board', id) } else toast('Її вже немає або вона в кошику', 6000) }
let watching = false; function watchFiles() { if (watching) return; watching = true; $('#allow').hidden = true; local.set('files', 1); BoardFile.watch(D, id => { const t = setInterval(() => { if (ready) { clearInterval(t); jump(id) } }, 100) }) }
const hashId = () => { const m = /^#b-([a-z0-9]+)$/.exec(location.hash); return m ? m[1] : null };
addEventListener('hashchange', () => { const id = hashId(); if (ready && id && id !== S.board) jump(id) });
const ICON_V = 'jar-5'; // зміни, коли міняється app-icon.png
async function putIcon(d) {
  for (let n = 0; n < 4; n++) {
    try { const r = await d.app.dock.setIcon(await icon()); if (r?.written) { if (local.get('icon') !== ICON_V) { local.set('icon', ICON_V); setTimeout(() => toast('Іконку оновлено. Якщо на панелі завдань ще стара, відкріпи Lethe й закріпи знову.', 9000), 2500) } return } }
    catch (x) { console.warn('icon', x) }
    await wait(4000 * (n + 1));
  }
}
async function desk() {
  const d = await window.claude?.use('desktop').catch(() => null); if (!d) return;
  D = d; if (d.fs && await BoardFile.can(d)) { const st = await d.permissions.state('full-access').catch(() => ''); if (st === 'granted') watchFiles(); else if (st === 'prompt' && local.get('files')) { const b = $('#allow'); b.hidden = false; b.onclick = () => d.permissions.request(['full-access']).then(p => p['full-access'] === 'granted' && watchFiles()).catch(() => { }) } }
  if (d.window) { if (d.app) putIcon(d); const b = $('#pin'); const o = await d.window.getOptions().catch(() => null); if (!o) return; let on = !!o.applied?.alwaysOnTop; b.hidden = false; b.classList.toggle('on', on); b.onclick = () => d.window.setOptions({ ...o.options, alwaysOnTop: !on }).then(r => { on = !on; b.classList.toggle('on', on); if (r.applied === 'next_open') toast('Спрацює після перезапуску застосунку') }, () => toast('Система не дозволила тримати вікно поверх інших')) }
  else if (d.install) { const b = $('#install'), s = await d.install.state(); if (s === 'available') { b.hidden = false; b.onclick = () => d.install.request().then(r => { if (r === 'installed') b.hidden = true }).catch(() => { }) } else if (s === 'installed' && d.install.open) { b.hidden = false; b.lastChild.textContent = 'Відкрити як застосунок'; b.onclick = () => d.install.open().catch(() => { }) } }
}
async function gone() { if (!S.board) { S.gone = 0; return status() } const L = [...S.items.values()].filter(i => !i.tmp && i.a), m = new Set(await DESK.call('missing', L.map(i => i.a)).catch(() => [])); S.gone = L.filter(i => m.has(i.a)).length; status() }
function deskStart() {
  setInterval(gone, 4000);
  document.body.classList.add('desk'); $('#nav h1').title = 'Програма Lethe'; $('#nav h1').onclick = e => pop(e.currentTarget, mb('f', 'folder', 'Відкрити папку Lethe') + mb('s', 'move', 'Вибрати іншу папку…'), a => DESK.call(a === 'f' ? 'folder' : 'setup')); $('#openFolder').hidden = false; $('#openFolder').onclick = () => DESK.call('folder'); $('#zipIn').hidden = false; $('#zipIn').onclick = () => $('#zipFile').click();
  $('#zipFile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) importZip(f) };
  const when = f => { const t = setInterval(() => { if (ready) { clearInterval(t); f() } }, 80) };
  addEventListener('lethe-open', e => when(() => jump(e.detail))); DESK.opened.then(id => id && when(() => jump(id)));
  addEventListener('lethe-state', e => { if ('lost' in e.detail) S.lost = e.detail.lost; if (e.detail.error) toast('Не вдалося записати на диск: ' + e.detail.error, 8000); status() });
  setInterval(lights, 3000);
  // Drive докачав або прибрав файли: перемальовуємо лише рефи, яких це стосується
  addEventListener('lethe-files', e => { const h = new Set([...e.detail.add, ...e.detail.gone]); for (const [id, it] of S.items) if (files(it).some(a => h.has(a))) { const el = els.get(id); if (el) { el._sig = ''; drawItem(id) } } if (!$('#gallery').hidden) drawGallery(); later(); clearTimeout(deskStart.t); deskStart.t = setTimeout(usage, 1500) });
  if (!DESK.web) { $('#extIn').hidden = false; $('#extIn').onclick = async () => { if (await ask({ title: 'Права кнопка «Зберегти в Lethe»', text: 'Один раз додай розширення в Chrome. Відкрий сторінку chrome://extensions, увімкни справа вгорі «Режим розробника» й перетягни туди папку Lethe-Chrome, яку я зараз покажу.', ok: 'Показати папку' })) DESK.call('ext') }; when(() => { addEventListener('lethe-save', e => fromChrome(e.detail)); setInterval(pins, 5000) }) }
  if (!DESK.web) when(async () => { await wait(20000); const T = new Map(), off = bind('trash', T, () => { }); await wait(500); const old = Date.now() - 30 * 864e5; if (S.view.k !== 'trash' && ([...T.values()].some(t => t.at < old) || [...S.nodes.values()].some(n => n.trash && n.trash < old))) { trash = T; await purge(old) } off() });
}
async function fromChrome(m) {
  let r; try {
    if (!S.board) { const n = [...S.nodes.values()].find(n => n.kind === 'board' && n.name === 'Вхідні' && alive(n)) || addNode('board', null, 'Вхідні'); go('board', n.id) } for (let i = 0; i < 60 && !loaded; i++) await wait(100);
    const board = S.nodes.get(S.board)?.name || ''; if (m.data) { const f = new File([m.data], m.name || 'Без назви', { type: m.type }); if (!kindOf(f)) throw { say: 'Такий файл Lethe не вміє' }; await addFiles([f], W / 2, H / 2, m.src || '', 'free') } else { const k = Math.min(3, .8 / S.cam.z), p = freeSpot(340 * k, 92 * k); addLink(m.link, m.title, (p.x + 170 * k) * S.cam.z + S.cam.x, (p.y + 45 * k) * S.cam.z + S.cam.y) }
    r = { board, kind: (m.type || '').split('/')[0] };
  } catch (x) { console.error(x); r = { err: x?.say || 'Не вдалося зберегти' } } DESK.call('saved', m.n, r);
}
/* посилання на піни, кинуті з iPad: дістаємо сам файл і ставимо на місце посилання */
const pinTry = new Map(); let pinBusy = false;
async function pins() {
  if (pinBusy || S.lost) return; const want = d => d && (d.type === 'link' && !d.np && isPin(d.url) || d.type === 'image' && d.pv && isPin(d.src)); let job = null;
  for (const [b, id, d] of DESK.items()) { if (!want(d) || !alive(S.nodes.get(b))) continue; const t = pinTry.get(id) || { n: 0, at: Date.now() + Math.random() * 6000 }; pinTry.set(id, t); if (t.n < 6 && t.at <= Date.now()) { job = [b, id, d, t]; break } } if (!job) return;
  pinBusy = true; const [b, id, d, t] = job, path = `boards/${b}/items/${id}`, now = () => DESK.get(path); t.n++; t.at = Date.now() + 60000 * t.n; const made = [];
  try {
    const g = await DESK.call('pin', d.url || d.src); if (!g) return; const set = f => { if (!want(now())) return false; write(path, 'update', f); if (S.board === b && S.items.has(id)) { Object.assign(S.items.get(id), f); drawItem(id); later(); cover() } return true };
    if (g.none || d.type === 'image' && g.kind !== 'video') return void set(d.type === 'link' ? { np: 1 } : { pv: null });
    const f = new Blob([g.data], { type: g.type }), u = URL.createObjectURL(f), m = await probe(g.kind, u); URL.revokeObjectURL(u); if (!m) return; if (!want(now())) return;
    const name = (g.name || '').slice(0, 120) || 'Pinterest', n = { type: g.kind, name, src: d.url || d.src, nw: m.w, nh: m.h, ct: g.type, np: null, pv: null, th: null, url: null, title: null }; if (m.dur) n.dur = m.dur;
    if (m.poster) made.push(n.po = await up(m.poster, 'image/jpeg', name + ' mini')); made.push(n.a = await up(f, g.type, name));
    const c = now(); if (!c) return; n.h = d.type === 'link' ? c.w * m.h / m.w : c.h; n.w = d.type === 'link' ? c.w : c.h * m.w / m.h; if (set(n)) made.length = 0;
  } catch (x) { console.error(x) } finally { for (const a of made) DESK.call('remove', a).catch(() => { }); pinBusy = false }
}
/* ============ архів: перенесення з Lethe у Claude в окрему програму ============ */
const CRC = (() => { const t = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ c >>> 1 : c >>> 1; t[i] = c } return t })(), crc = u => { let c = ~0; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ c >>> 8; return ~c >>> 0 };
async function zip(add) { // без стискання: картинки й відео вже стиснені
  const parts = [], dir = []; let off = 0; await add(async (name, blob) => {
    const c = crc(new Uint8Array(await blob.arrayBuffer())), n = new TextEncoder().encode(name), h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(12, 0x21, true); h.setUint32(14, c, true); h.setUint32(18, blob.size, true); h.setUint32(22, blob.size, true); h.setUint16(26, n.length, true); parts.push(h.buffer, n, blob);
    const d = new DataView(new ArrayBuffer(46)); d.setUint32(0, 0x02014b50, true); d.setUint16(4, 20, true); d.setUint16(6, 20, true); d.setUint16(8, 0x800, true); d.setUint16(14, 0x21, true); d.setUint32(16, c, true); d.setUint32(20, blob.size, true); d.setUint32(24, blob.size, true); d.setUint16(28, n.length, true); d.setUint32(42, off, true); dir.push(d.buffer, n); off += 30 + n.length + blob.size });
  const D = new Blob(dir), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, dir.length / 2, true); e.setUint16(10, dir.length / 2, true); e.setUint32(12, D.size, true); e.setUint32(16, off, true); return new Blob([...parts, D, e.buffer], { type: 'application/zip' });
}
async function unzip(f) {
  const t = new DataView(await f.slice(Math.max(0, f.size - 65557)).arrayBuffer()); let i = t.byteLength - 22; while (i >= 0 && t.getUint32(i, true) !== 0x06054b50) i--; if (i < 0) throw { say: 'Це не архів Lethe' };
  const n = t.getUint16(i + 10, true), at = t.getUint32(i + 16, true), d = new DataView(await f.slice(at, at + t.getUint32(i + 12, true)).arrayBuffer()), out = new Map(); let p = 0;
  for (let k = 0; k < n; k++) { if (d.getUint32(p, true) !== 0x02014b50 || d.getUint16(p + 10, true)) throw { say: 'Архів пошкоджений' }; const size = d.getUint32(p + 24, true), nl = d.getUint16(p + 28, true), xl = d.getUint16(p + 30, true) + d.getUint16(p + 32, true), o = d.getUint32(p + 42, true), name = new TextDecoder().decode(new Uint8Array(d.buffer, p + 46, nl)); const h = new DataView(await f.slice(o, o + 30).arrayBuffer()), s = o + 30 + h.getUint16(26, true) + h.getUint16(28, true); out.set(name, f.slice(s, s + size)); p += 46 + nl + xl }
  return out;
}
async function exportAll() {
  if (!db || !downloads) return toast('Тут архів зберегти не вийде. Відкрий Lethe на комп’ютері.'); if (uploads.length + upN || Q.size) return toast('Дочекайся, поки все збережеться, і спробуй ще раз');
  if (!await ask({ title: 'Зібрати архів?', text: 'Усі дошки, рефи й малюнки складу в один файл. У програмі Lethe натисни «Перенести з архіву» й вибери його. Тут нічого не зміниться.', ok: 'Зібрати' })) return;
  try {
    const docs = {}, want = new Map(), take = it => { for (const k of ['a', 'th', 'po', 'lo', 'o']) if (it?.[k]) want.set(it[k], it.name || 'ref') }, get = async c => { for (const d of (await db.collection(c).get()).docs) { const v = d.data(); docs[`${c}/${d.id}`] = v; if (/items$/.test(c)) take(v); if (c === 'trash') take(v.item) } };
    toast('Збираю дошки…', 60000); await get('nodes'); await get('trash'); for (const n of S.nodes.values()) { await get(`boards/${n.id}/items`); await get(`boards/${n.id}/ink`) }
    let lost = 0, i = 0; const map = {}; const z = await zip(async add => {
      for (const [id, name] of want) { toast(`Збираю файли: ${++i} з ${want.size}`, 60000); let b = null; for (let k = 0; k < 3 && !b; k++) { try { const r = await fetch('/_blob/' + encodeURIComponent(id)); if (r.ok) b = await r.blob(); else if (r.status === 404) break } catch { } if (!b) await wait(800) } if (!b) { lost++; continue } const f = 'files/' + id; map[id] = { f, type: b.type.split(';')[0], name }; await add(f, b) }
      await add('lethe.json', new Blob([JSON.stringify({ app: 'lethe', v: 1, docs, files: map })])) });
    await downloads.save({ filename: 'Lethe-архів.zip', data: z }); toast(lost ? `Архів готовий, але ${lost} файлів дістати не вдалося` : `Архів готовий: ${want.size} файлів`, 8000);
  } catch (x) { console.error(x); toast(x?.code === 'declined' ? 'Збереження скасовано' : 'Не вдалося зібрати архів: ' + (x?.message || x?.code || ''), 7000) }
}
async function importZip(f) {
  try {
    const Z = await unzip(f), m = Z.get('lethe.json'); if (!m) throw { say: 'Це не архів Lethe' }; const J = JSON.parse(await m.text()); if (J.app !== 'lethe') throw { say: 'Це не архів Lethe' };
    const ids = new Map(), move = async it => { const o = { ...it }; for (const k of ['a', 'th', 'po', 'lo', 'o']) if (o[k]) { if (!ids.has(o[k])) { const q = J.files[o[k]], b = q && Z.get(q.f); ids.set(o[k], b ? await up(b, q.type, q.name + (k === 'a' ? '' : ' mini')) : null) } o[k] = ids.get(o[k]) } return o };
    const fixed = new Set(); let mended = 0;
    for (const [p, d] of Object.entries(J.docs)) { // запис уже є, а файл зник: повертаємо файл з архіву
      const cur = DESK.get(p), tr = /^trash/.test(p), o = tr ? cur?.item : cur, q = tr ? d?.item : d; if (!cur || !o || !q || !(/\/items\//.test(p) || tr)) continue; fixed.add(p);
      const lost = new Set(await DESK.call('missing', files(o))); if (!lost.size) continue; const only = {}; for (const k of ['a', 'th', 'po', 'lo', 'o']) if (lost.has(o[k]) && q[k]) only[k] = q[k]; const got = await move(only), ok = Object.fromEntries(Object.entries(got).filter(e => e[1])); if (!Object.keys(ok).length) continue;
      toast(`Повертаю файли: ${++mended}`, 60000); await db.doc(p).update(tr ? { item: { ...o, ...ok } } : ok) }
    const E = Object.entries(J.docs).filter(([p, d]) => d && typeof d === 'object' && !DESK.has(p) && !fixed.has(p)).sort((a, b) => /^nodes/.test(a[0]) - /^nodes/.test(b[0])); let i = 0, n = 0; // дошки останніми, коли їхні рефи вже на місці
    for (const [p, d] of E) { toast(`Переношу: ${++i} з ${E.length}`, 60000); let v = d; if (/\/items\//.test(p)) { v = await move(d); n++ } else if (/^trash/.test(p)) v = { ...d, item: await move(d.item || {}) }; else if (/^nodes/.test(p) && d.cov) v = { ...d, cov: d.cov.map(c => ids.get(c)).filter(Boolean) }; await db.doc(p).set(v) }
    toast(mended ? `Повернуто файлів для рефів: ${mended}${n ? `, додано нових: ${n}` : ''}` : E.length ? `Перенесено рефів: ${n}` : 'Усе з цього архіву вже є', 7000); usage(); go('home', null);
  } catch (x) { console.error(x); toast(x?.say || 'Не вдалося прочитати архів: ' + (x?.message || ''), 8000) }
}
$('#export').onclick = exportAll; if (DESK) $('#export').hidden = true;
async function start() {
  document.body.classList.toggle('nonav', innerWidth <= 820 || !local.get('nav', true)); hist(); sliders(); drawTree();
  const use = n => window.claude ? window.claude.use(n).catch(() => null) : Promise.resolve(null), slow = setTimeout(() => $('#gallery').innerHTML = '<div class="empty"><b>Хмара ще не відповідає</b><p>Перевір інтернет і чи ти ввійшов у Claude. Архів відкриється сам, щойно з’явиться зв’язок.</p></div>', 10000);
  let user;[db, assets, downloads, user] = await Promise.all(['db', 'assets', 'downloads', 'user'].map(use));
  if (user && await user.can('data.write') === false) { S.ro = true; document.body.classList.add('ro'); document.body.classList.toggle('view', !!DESK?.view) }
  const go1 = () => { clearTimeout(slow); if (ready) return; ready = true; const h = DESK?.view || hashId(), v = h && S.nodes.has(h) ? { k: 'board', id: h } : local.get('view', { k: 'home', id: null }); go(v.k, v.id && S.nodes.has(v.id) ? v.id : null); if (DESK?.view) return; usage(); wantShare() };
  if (DESK && !DESK.view) deskStart();
  bind('nodes', S.nodes, () => { if (ready) { clearTimeout(start.t); start.t = setTimeout(nodesChanged, 30) } }, go1); desk();
}
start();
}
