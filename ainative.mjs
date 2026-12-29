/* Читає рідні дані Illustrator усередині .ai, коли PDF-частина порожня: малюнок за межами монтажної області або файл збережено без PDF.
   Уміє контури, складені контури, обрізку, кольори, вбудовані растри й перегляд зв'язаних картинок. Живого тексту й градієнтів не малює. */
import { decompress } from './fzstd.mjs';
const enc = s => Uint8Array.from(s, c => c.charCodeAt(0)), txt = new TextDecoder('latin1');
function find(b, s, from = 0, to = b.length) { const p = enc(s), z = to - p.length; for (let i = b.indexOf(p[0], from); i >= 0 && i <= z; i = b.indexOf(p[0], i + 1)) { let k = 1; while (k < p.length && b[i + k] === p[k]) k++; if (k === p.length) return i } return -1 }
const inflate = async b => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
/* потоки AIPrivateData1..N підряд */
async function native(f) {
  const at = find(f, '/AIPrivateData1 '); if (at < 0) return null; const dict = txt.decode(f.subarray(at, at + 60000)).split('endobj')[0], ids = [...dict.matchAll(/\/AIPrivateData(\d+) (\d+) 0 R/g)].sort((a, b) => a[1] - b[1]).map(m => m[2]), out = []; let pos = 0;
  for (const id of ids) {
    let i = -1; for (const start of [pos, 0]) { let p = start; while ((i = find(f, id + ' 0 obj', p)) > 0 && f[i - 1] >= 48 && f[i - 1] <= 57) p = i + 1; if (i >= 0) break } if (i < 0) return null;
    const h = txt.decode(f.subarray(i, i + 400)), s = h.indexOf('stream'), n = +/\/Length (\d+)/.exec(h.slice(0, s))?.[1]; if (s < 0 || !n) return null; let d = i + s + 6; if (f[d] === 13) d++; if (f[d] === 10) d++; let b = f.subarray(d, d + n); if (/FlateDecode/.test(h.slice(0, s))) b = await inflate(b); out.push(b); pos = d + n;
  }
  const all = new Uint8Array(out.reduce((a, b) => a + b.length, 0)); let o = 0; for (const b of out) { all.set(b, o); o += b.length }
  const z = find(all, '%AI24_ZStandard_Data', 0, Math.min(all.length, 4e6)); if (z >= 0) return decompress(all.subarray(z + 20)); const c = find(all, '%AI12_CompressedData', 0, Math.min(all.length, 4e6)); return c >= 0 ? inflate(all.subarray(c + 20)) : all;
}
const px = v => Math.round(Math.max(0, Math.min(1, v)) * 255), rgb = (r, g, b) => `rgb(${px(r)},${px(g)},${px(b)})`, cmyk = (c, m, y, k) => rgb((1 - c) * (1 - k), (1 - m) * (1 - k), (1 - y) * (1 - k));
const none = () => [Infinity, Infinity, -Infinity, -Infinity], add = (b, x, y) => { if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y }, uni = (a, b) => { if (b[0] <= b[2]) { add(a, b[0], b[1]); add(a, b[2], b[3]) } };
function bitmap(d, w, h, comps, alpha, q) { // великий растр одразу зменшуємо: для дошки досить
  const k = Math.max(1, Math.ceil(Math.max(w, h) / 2400)), W = Math.max(1, Math.floor(w / k)), H = Math.max(1, Math.floor(h / k)), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), o = im.data, ap = q + w * h * comps; let j = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let R = 0, G = 0, B = 0, A = 0; for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) { const n = (y * k + v) * w + x * k + u, p = q + n * comps, a = alpha ? d[ap + n] : 255; let r, e, l; if (comps === 1) r = e = l = d[p]; else if (comps === 4) { const K = 255 - d[p + 3]; r = (255 - d[p]) * K / 255; e = (255 - d[p + 1]) * K / 255; l = (255 - d[p + 2]) * K / 255 } else { r = d[p]; e = d[p + 1]; l = d[p + 2] } R += r * a; G += e * a; B += l * a; A += a } if (A) { o[j] = R / A; o[j + 1] = G / A; o[j + 2] = B / A; o[j + 3] = A / (k * k) } j += 4 }
  g.putImageData(im, 0, 0); return c;
}
function parse(d) {
  let i = find(d, '%AI5_BeginLayer'); if (i < 0) return null; const N = d.length, root = { items: [], clip: null, bb: none() }, st = [root]; let fill = '#000', line = '#000', lw = 1, cap = 0, join = 0, mit = 10, dash = [], rule = 'nonzero', hid = 0, lay = [], path = null, bb = none(), cur = [0, 0], cp = null, clipNext = false, old = 0, raster = null, place = null, S = [], arr = null;
  const top = () => st[st.length - 1], clipTo = () => { for (let k = st.length - 1; k > 0; k--) if (st[k].q) return st[k]; return top() }, nl = p => { while (p < N && d[p] !== 10 && d[p] !== 13) p++; return p }, seen = () => !hid && !lay.includes(0), P = () => path ||= new Path2D();
  const commit = (f, s) => { if (!path) { clipNext = false; return } if (cp) { cp.p.addPath(path); uni(cp.bb, bb); if (f) cp.f = fill; if (s) cp.s = line; cp.clip ||= clipNext; cp.st = [lw, cap, join, mit, dash]; cp.rule = rule } else if (clipNext) { const t = clipTo(); (t.clip ||= []).push(path); t.cb ||= none(); uni(t.cb, bb); t.cr = rule } else if ((f || s) && seen()) { top().items.push({ p: path, f: f && fill, s: s && line, st: [lw, cap, join, mit, dash], rule, bb }) } path = null; bb = none(); clipNext = false };
  const pop = () => { if (st.length < 2) return; const g = st.pop(), b = none(); for (const x of g.items) uni(b, x.bb); if (g.clip && g.cb && b[0] <= b[2]) { b[0] = Math.max(b[0], g.cb[0]); b[1] = Math.max(b[1], g.cb[1]); b[2] = Math.min(b[2], g.cb[2]); b[3] = Math.min(b[3], g.cb[3]) } g.bb = b; if (g.items.length && b[0] <= b[2] && b[1] <= b[3]) top().items.push(g) };
  const O = {
    m: a => { P().moveTo(a[0], a[1]); add(bb, a[0], a[1]); cur = a }, l: a => { P().lineTo(a[0], a[1]); add(bb, a[0], a[1]); cur = a }, c: a => { P().bezierCurveTo(...a.slice(0, 6)); add(bb, a[0], a[1]); add(bb, a[2], a[3]); add(bb, a[4], a[5]); cur = [a[4], a[5]] }, v: a => O.c([cur[0], cur[1], ...a.slice(0, 4)]), y: a => O.c([a[0], a[1], a[2], a[3], a[2], a[3]]),
    n: () => { path?.closePath(); commit() }, N: () => commit(), f: () => { path?.closePath(); commit(1) }, F: () => commit(1), s: () => { path?.closePath(); commit(0, 1) }, S: () => commit(0, 1), b: () => { path?.closePath(); commit(1, 1) }, B: () => commit(1, 1), h: () => path?.closePath(), H() { }, W: () => { clipNext = true },
    g: a => { fill = rgb(a[0], a[0], a[0]) }, G: a => { line = rgb(a[0], a[0], a[0]) }, k: a => { fill = cmyk(...a) }, K: a => { line = cmyk(...a) }, Xa: a => { fill = rgb(...a.slice(-3)) }, XA: a => { line = rgb(...a.slice(-3)) },
    Xk: a => { fill = spot(a) }, XK: a => { line = spot(a) }, x: a => { fill = cmyk(...a) }, X: a => { line = cmyk(...a) }, Xx: a => { fill = spot(a) }, XX: a => { line = spot(a) },
    w: a => { lw = a[0] }, J: a => { cap = a[0] }, j: a => { join = a[0] }, M: a => { mit = a[0] }, d: () => { dash = arr || []; arr = null }, XR: a => { rule = a[0] ? 'evenodd' : 'nonzero' }, Xw: a => { hid = a[0] }, Lb: a => { lay.push(a[0]) }, LB: () => { lay.pop() },
    u: () => { st.push({ items: [] }) }, q: () => { st.push({ items: [], q: 1 }) }, U: () => pop(), Q: () => pop(), '*u': () => { cp ? cp.n++ : cp = { p: new Path2D(), bb: none(), n: 0 } },
    '*U': () => { if (!cp) return; if (cp.n) { cp.n--; return } const c = cp; cp = null; if (c.clip) { const t = clipTo(); (t.clip ||= []).push(c.p); t.cb ||= none(); uni(t.cb, c.bb); t.cr = c.rule } else if ((c.f || c.s) && seen()) top().items.push({ p: c.p, f: c.f, s: c.s, st: c.st, rule: c.rule, bb: c.bb }) },
  }; for (const k of 'lcvy') O[k.toUpperCase()] = O[k]; const spot = a => { const t = a[a.length - 2] ?? 0, [r, g, b] = a.slice(4, 7), w = v => v + (1 - v) * t; return a.length >= 9 ? rgb(w(r), w(g), w(b)) : cmyk(...a.slice(0, 4).map(v => v * (1 - t))) };
  const pic = (c, m, b) => { if (!seen() || !c) return; const [x0, y0, x1, y1] = b, B = none(); for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) add(B, m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]); top().items.push({ c, m, b, bb: B }) };
  while (i < N) {
    const e = nl(i); if (d[i] === 37) { const s = txt.decode(d.subarray(i, Math.min(e, i + 90)));
      if (s.startsWith('%AI5_BeginRaster')) { raster = {}; const z = Math.min(N, i + 6000), h = txt.decode(d.subarray(i, z)), M = [...h.matchAll(/\[ ?([-\d. e]+)\] ([-\d. ]+)[\r\n]/g)].map(x => [x[1].trim().split(/ +/).map(Number), x[2].trim().split(/ +/).map(Number)]).find(x => x[1].length > 8), bd = /%%BeginData: (\d+)[^\r\n]*\r?\n?XI\r?\n?/.exec(h);
        if (M && bd) { const [m, v] = M, w = v[4], hh = v[5], comps = v[7], alpha = v[8], q = i + bd.index + bd[0].length, len = w * hh * (comps + (alpha ? 1 : 0)); if (v[6] === 8 && [1, 3, 4].includes(comps) && q + w * hh * comps <= N && w * hh < 2e8) { pic(bitmap(d, w, hh, comps, alpha && q + len <= N, q), [m[0], m[1], m[2], m[3], m[4], m[5]], [0, 0, w, -hh]); const z = find(d, '%AI5_EndRaster', q + len); if (z > 0) { i = nl(z) + 1; continue } } } const z2 = find(d, '%AI5_EndRaster', i); if (z2 > 0) { i = nl(z2) + 1; continue } }
      else if (s.startsWith('%AI5_BeginPlace')) { const h = txt.decode(d.subarray(i, i + 1200)), M = /\[([-\d. e]+)\] ?([-\d. ]+)/.exec(h), z = find(d, '%AI5_EndPlace', i), pv = find(d, '%AI26_BeginPlacedObjectPreview', i, z > 0 ? z : N);
        if (M && pv > 0) { const p = nl(pv) + (d[nl(pv)] === 13 && d[nl(pv) + 1] === 10 ? 2 : 1), hd = /^(\d+) (\d+) (\d+) (\d+) \d+./s.exec(txt.decode(d.subarray(p, p + 60))); if (hd && hd[4] === '32') { const w = +hd[1], hh = +hd[2], sr = +hd[3], q = p + hd[0].length, c = document.createElement('canvas'); c.width = w; c.height = hh; const g = c.getContext('2d'), im = g.createImageData(w, hh); for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { const a = q + y * sr + x * 4, o = (y * w + x) * 4; im.data[o] = d[a + 1]; im.data[o + 1] = d[a + 2]; im.data[o + 2] = d[a + 3]; im.data[o + 3] = d[a] } g.putImageData(im, 0, 0); const b = M[2].trim().split(/ +/).map(Number); pic(c, M[1].trim().split(/ +/).map(Number), [b[0], b[3], b[2], b[1]]) } }
        if (z > 0) { i = nl(z) + 1; continue } }
      else if (s.startsWith('%AI17_Alternate_Content')) { const z = find(d, '%AI17_End_Versioned_Content', i); if (z > 0) { i = nl(z) + 1; continue } }
    } else if (e > i && e - i < 5000) { S = []; let inA = false; for (const t of txt.decode(d.subarray(i, e)).match(/\((?:\\.|[^\\)])*\)|\[|\]|[^\s\[\]()]+/g) || []) { if (t === '[') { inA = true; arr = []; continue } if (t === ']') { inA = false; continue } if (t[0] === '(') continue; const n = +t; if (!isNaN(n)) { (inA ? arr : S).push(n); continue } O[t]?.(S); S = [] } }
    i = e + 1;
  }
  while (st.length > 1) pop(); for (const x of root.items) uni(root.bb, x.bb); return root;
}
export async function drawNative(u8, max = 4096) {
  const d = await native(u8), R = d && parse(d); if (!R || !(R.bb[0] < R.bb[2] || R.bb[1] < R.bb[3])) return null;
  const [x0, y0, x1, y1] = R.bb, pad = Math.max(x1 - x0, y1 - y0) * .015 + 2, w = x1 - x0 + pad * 2, h = y1 - y0 + pad * 2, s = Math.min(8, max / Math.max(w, h)), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s)); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.setTransform(s, 0, 0, -s, (pad - x0) * s, (y1 + pad) * s); g.imageSmoothingQuality = 'high';
  const draw = L => { for (const o of L) {
    if (o.items) { g.save(); if (o.clip) { const p = new Path2D(); o.clip.forEach(q => p.addPath(q)); g.clip(p, o.cr || 'nonzero') } draw(o.items); g.restore() }
    else if (o.c) { const [a, b, x, y] = o.b, [m0, m1, m2, m3, m4, m5] = o.m; g.save(); g.transform(m0, m1, m2, m3, m4, m5); g.translate(a, b); g.scale((x - a) / o.c.width, (y - b) / o.c.height); g.drawImage(o.c, 0, 0); g.restore() }
    else { if (o.f) { g.fillStyle = o.f; g.fill(o.p, o.rule) } if (o.s) { const [lw, cap, join, mit, dash] = o.st; g.strokeStyle = o.s; g.lineWidth = Math.max(lw, .9 / s); g.lineCap = ['butt', 'round', 'square'][cap] || 'butt'; g.lineJoin = ['miter', 'round', 'bevel'][join] || 'miter'; g.miterLimit = Math.max(1, mit || 4); g.setLineDash(dash.length && dash.some(v => v > 0) ? dash : []); g.stroke(o.p) } } } };
  draw(R.items); return c;
}
