'use strict';
/* Читає сцени PureRef (.pur). Старий формат (1.x / Legacy): картинки, їхні місця й тексти.
   Новий формат 2.x не описаний публічно, тому з нього дістаємо самі картинки за сигнатурами.
   Структура 1.x відома завдяки github.com/FyorDev/PureRef-format (MIT). */
{
const PNG = [137, 80, 78, 71, 13, 10, 26, 10], is = (b, p, s) => s.every((v, i) => b[p + i] === v);
function pngEnd(b, v, p) {
  let q = p + 8;
  while (q + 12 <= b.length) { const n = v.getUint32(q), t = v.getUint32(q + 4); q += 12 + n; if (t === 0x49454e44) return q <= b.length ? q : 0 }
  return 0;
}
function jpgEnd(b, p) {
  let q = p + 2;
  while (q + 1 < b.length) {
    if (b[q] !== 255) return 0;
    const m = b[q + 1];
    if (m === 255) { q++; continue }
    if (m === 0xd9) return q + 2;
    if (m >= 0xd0 && m <= 0xd7 || m === 1) { q += 2; continue }
    q += 2 + (b[q + 2] << 8 | b[q + 3]);
    if (m === 0xda) while (q + 1 < b.length && !(b[q] === 255 && b[q + 1] && !(b[q + 1] >= 0xd0 && b[q + 1] <= 0xd7))) q++;
  }
  return 0;
}
function gifEnd(b, p) {
  const tab = f => f & 128 ? 3 << ((f & 7) + 1) : 0, subs = q => { while (b[q]) q += b[q] + 1; return q + 1 };
  let q = p + 13 + tab(b[p + 10]);
  while (q < b.length) {
    if (b[q] === 0x3b) return q + 1;
    if (b[q] === 0x21) q = subs(q + 2); else if (b[q] === 0x2c) q = subs(q + 11 + tab(b[q + 9])); else return 0;
  }
  return 0;
}
function carve(b, v) {
  const out = [], seen = new Set();
  for (let p = 0; p < b.length - 16; p++) {
    let e = 0, type = ''; const c = b[p];
    if (c === 137 && is(b, p, PNG)) { e = pngEnd(b, v, p); type = 'image/png' }
    else if (c === 255 && b[p + 1] === 0xd8 && b[p + 2] === 255) { e = jpgEnd(b, p); type = 'image/jpeg' }
    else if (c === 71 && is(b, p, [71, 73, 70, 56]) && b[p + 5] === 97) { e = gifEnd(b, p); type = 'image/gif' }
    else if (c === 82 && is(b, p, [82, 73, 70, 70]) && is(b, p + 8, [87, 69, 66, 80])) { e = p + 8 + v.getUint32(p + 4, true); type = 'image/webp' }
    if (e > p + 100 && e <= b.length) {
      let h = e - p; for (let i = p, s = Math.max(1, (e - p) >> 9); i < e; i += s) h = h * 31 + b[i] | 0;
      if (!seen.has(h)) { seen.add(h); out.push({ s: p, e, type }) }
      p = e - 1;
    }
  }
  return out;
}
function legacy(b, v) {
  let p = 224; const L = b.length, u32 = (o = p) => v.getUint32(o), u64 = o => Number(v.getBigUint64(o)), kind = () => p + 12 <= L ? u32(p + 8) : 0;
  const nextPng = q => { for (; (q = b.indexOf(137, q)) >= 0; q++) if (is(b, q, PNG)) return q; return -1 };
  const imgs = new Map(); let n = nextPng(p);
  while (n >= 0) { // 4 байти перед PNG — повтор уже збереженої картинки
    if (n - p >= 4) { imgs.set(p, { id: u32() }); p += 4 } else { const e = pngEnd(b, v, n); if (!e) throw 0; const o = { s: n, e, type: 'image/png' }; imgs.set(n, o); imgs.set(p, o); p = e; n = nextPng(p) }
    if (imgs.size > 1e5) throw 0;
  }
  while (kind() !== 34 && kind() !== 32) { imgs.set(p, { id: u32() }); p += 4; if (p + 12 > L) throw 0 }
  const f = () => { const x = v.getFloat64(p); p += 8; return x };
  const str = () => { const n = u32(); p += 4; if (n === 0xffffffff) return ''; if (n > L - p) throw 0; const t = new TextDecoder('utf-16be').decode(b.subarray(p, p + n)); p += n; return t };
  const mat = () => { const m = [0, 8, 24, 32].map(o => v.getFloat64(p + o)); p += 48; return m };
  const pics = [], texts = [];
  const text = par => {
    const end = u64(p); p += 12 + u32(p + 8);
    const t = str(), m = mat(); let x = f(), y = f();
    p += 8 + 4 + 8 + 1 + 2 + 6 + 2 + 1 + 2 + 6; const kids = u32(p + 2); if (end > L || end < p) throw 0; p = end;
    if (par) { const X = x, M = par.m; x = par.x + M[0] * X + M[2] * y; y = par.y + M[1] * X + M[3] * y }
    const o = { text: t, x, y, m, k: Math.hypot(m[0], m[1]) * (par?.k ?? 1) }; texts.push(o);
    for (let i = 0; i < kids; i++) text(o);
  };
  while (kind() === 34 || kind() === 32) {
    if (kind() === 32) { text(); continue }
    const end = u64(p); p += 12 + u32(p + 8);
    const brute = u32() === 0; if (brute) p += 4;
    const source = str(), name = brute ? '' : str(); p += 8;
    const m = mat(), x = f(), y = f(); p += 8;
    const id = u32(); p += 4; const z = f(); mat(); p += 24;
    const c = u32(); p += 4; if (c > 1e4) throw 0;
    let a = 1 / 0, q = 1 / 0, d = -1 / 0, e = -1 / 0;
    for (let i = 0; i < c; i++) { p += 4; const X = f(), Y = f(), P = m[0] * X + m[2] * Y + x, R = m[1] * X + m[3] * Y + y; a = Math.min(a, P); d = Math.max(d, P); q = Math.min(q, R); e = Math.max(e, R) }
    if (end > L || end < p || ![a, q, d, e].every(Number.isFinite)) throw 0;
    const kids = u32(p + 21); p = end;
    const o = { id, x, y, m, z, k: Math.hypot(m[0], m[1]), name, source, box: { x: a, y: q, w: d - a, h: e - q }, flip: m[0] < 0 && m[3] > 0 }; pics.push(o);
    for (let i = 0; i < kids; i++) text(o);
  }
  str();
  const ref = new Map(); for (let i = 0; i < pics.length && p + 20 <= L; i++, p += 20) ref.set(u32(), imgs.get(u64(p + 4)));
  const own = []; let lost = 0;
  for (const o of pics) {
    let r = ref.get(o.id); for (let g = 0; r && r.id !== undefined && g < 9; g++) r = r.id === 0xffffffff ? null : ref.get(r.id);
    if (r?.type) own.push({ ...o, ...r, id: o.id }); else lost++;
  }
  return { pics: own, texts, lost };
}
/* → {pics:[{file,box?,flip,z}], texts, lost, placed} */
self.readPur = async file => {
  const buf = await file.arrayBuffer(), b = new Uint8Array(buf), v = new DataView(buf), all = carve(b, v); let r = null;
  try { r = legacy(b, v); if (all.length && new Set(r.pics.map(p => p.s)).size < all.length * .9) r = null } catch { r = null }
  const placed = !!r; r ||= { pics: all, texts: [], lost: 0 };
  const base = file.name.replace(/\.pur$/i, '');
  r.pics = r.pics.map((o, i) => {
    const nm = (o.name || o.source || '').split(/[\\/]/).pop().replace(/\.\w{2,5}$/, '').trim() || `${base} ${i + 1}`;
    return { box: o.box, flip: o.flip, z: o.z, file: new File([file.slice(o.s, o.e, o.type)], `${nm}.${o.type.split('/')[1].replace('jpeg', 'jpg')}`, { type: o.type }) };
  });
  return { ...r, placed };
};
}
