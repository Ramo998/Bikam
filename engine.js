/* Bikam on the iPhone: the same answers as the Mac app (car_checker_app_v7.py, car_price_v7.py, car_advice_v7.py and
   car_data_v7.py), worked out inside the phone. No screen code here. load() takes the data file, api() answers the pages. */
(function (root) {
'use strict';

const FB = 'Facebook Marketplace';
let SITES = ['QatarSale', 'Mzad', 'QMotor', 'QIC'], SOURCES = [...SITES, FB];             // the data file brings its own list
const STATUS = ['Watching', 'Contacted', 'Seen', 'Offer made', 'Bought', 'Passed'];
const HIGH = 0.085, MEDIUM = 0.15, NONE = 65535, own = (o, k) => o != null && Object.prototype.hasOwnProperty.call(o, k);
const CATS = ['make', 'class_', 'trim_', 'source', 'body', 'drive', 'gear', 'city'];
class Tell extends Error {}                 // a sentence for the person
let D = null;                               // the loaded data

/* ------------------------------------------------------------ numbers and words */
function pyRound(x) { const f = Math.floor(x), d = x - f; return d > 0.5 ? f + 1 : d < 0.5 ? f : f % 2 === 0 ? f : f + 1; }      // halves to the even number, like Python
const to = (v, step) => pyRound(v / step) * step;
const rnd = v => v >= 50000 ? to(v, 500) : to(v, 100);
const rndA = v => v >= 100000 ? to(v, 1000) : v >= 20000 ? to(v, 500) : to(v, 100);         // the adviser rounds a bit more
const km1000 = v => to(v, 1000);
const money = x => String(Math.trunc(x)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const pc = x => pyRound(x * 100) + '%';
const clip = (x, a, b) => x < a ? a : x > b ? b : x;
const sorted = a => Float64Array.from(a).sort();
function quantileSorted(s, q) { const h = (s.length - 1) * q, lo = Math.floor(h), a = s[lo], b = s[Math.min(lo + 1, s.length - 1)]; return a + (b - a) * (h - lo); }
const quantile = (a, q) => a.length ? quantileSorted(sorted(a), q) : NaN;
const median = a => { if (!a.length) return NaN; const s = sorted(a), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
function interp(x, xs, ys) {
  const n = xs.length;
  if (x <= xs[0]) return x === xs[0] ? ys[lastSame(xs, 0)] : ys[0];
  if (x >= xs[n - 1]) return ys[n - 1];
  let lo = 0, hi = n - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (xs[m] <= x) lo = m; else hi = m; }
  return (ys[lo + 1] - ys[lo]) / (xs[lo + 1] - xs[lo]) * (x - xs[lo]) + ys[lo];
}
function lastSame(xs, i) { while (i + 1 < xs.length && xs[i + 1] === xs[i]) i++; return i; }
const GRID = Array.from({ length: 201 }, (_, i) => i / 200);
const str = x => typeof x === 'string' ? x : '';
const cut = (s, n) => s.length <= n ? s : [...s].slice(0, n).join('');
const strip = s => s.replace(/^\s+|\s+$/g, '');
function number(v) { const t = strip(String(v ?? '').replace(/,/g, '')); return /^\d+(\.\d+)?$/.test(t) ? Math.trunc(Number(t)) : null; }
const cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const byCode = (a, b) => { const x = [...a], y = [...b]; for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x[i].codePointAt(0) - y[i].codePointAt(0); return x.length - y.length; };
const len = s => [...s].length;
const best = (list, key) => { let b, k; for (const x of list) { const v = key(x); if (b === undefined || v > k) { b = x; k = v; } } return b; };      // like Python's max: the first one wins

/* Python patterns: there \w and \b also know Arabic letters */
const rxCache = new Map(), WORD = '\\p{L}\\p{N}_';
function R(src, flags = '') {
  const id = flags + '/' + src;
  let r = rxCache.get(id);
  if (!r) {
    let out = '', inside = false;
    for (let i = 0; i < src.length; i++) {
      const c = src[i];
      if (c === '\\') {
        const n = src[++i];
        out += n === 'w' ? (inside ? WORD : `[${WORD}]`) : n === 'W' ? `[^${WORD}]` : n === 'b' ? `(?:(?<=[${WORD}])(?![${WORD}])|(?<![${WORD}])(?=[${WORD}]))`
          : /[ '",:;%#&~=<>!@`]/.test(n) || (n === '-' && !inside) ? n : '\\' + n;
      } else { if (c === '[' && !inside) inside = true; else if (c === ']') inside = false; out += c; }
    }
    r = new RegExp(out, flags + 'u');
    rxCache.set(id, r);
  }
  r.lastIndex = 0;
  return r;
}
const search = (p, t, f) => t.match(R(p, f)), sub = (p, by, t) => t.replace(R(p, 'g'), by);
const esc = s => s.replace(/[\\^$.*+?()[\]{}|/]/g, '\\$&');
const word = s => `(?<!\\w)${esc(s)}(?!\\w)`;

/* ------------------------------------------------------------ car names (car_catalog.py) */
const NC = { key: new Map(), tok: new Map(), models: new Map() };
const alnum = s => String(s || '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
function brandKey(s) { const k = alnum(s); return own(D.names.brand_alias, k) ? D.names.brand_alias[k] : k; }
function classKey(brand, s) {
  const id = brand + '\n' + s;
  let out = NC.key.get(id);
  if (out === undefined) {
    const k = alnum(s).replace(/(?<=.)(class|series)$/, ''), a = D.classAlias.get(brandKey(brand) + '\n' + k);
    out = a === undefined ? k : a;
    NC.key.set(id, out);
  }
  return out;
}
function tokens(s) {
  const text = String(s || '');
  let t = NC.tok.get(text);
  if (!t) { t = text.toLowerCase().match(/[\p{L}\p{Nl}\p{No}]+|\p{Nd}+/gu) || []; if (text.length < 60) NC.tok.set(text, t); }
  return t;
}
const startsWith = (a, p) => p.length <= a.length && p.every((x, i) => a[i] === x);
function modelTokens(brand, cls, model) {
  const t = tokens(model);
  for (const p of [tokens(cls), tokens(String(cls || '').replace(/[ -]?(class|series)$/i, ''))]) if (p.length && t.length > p.length && startsWith(t, p)) return t.slice(p.length);
  return t;
}
const modelKey = (brand, cls, model) => modelTokens(brand, cls, model).join('');
function catalogModels(brand, cls) {
  const id = brand + '\n' + cls;
  let out = NC.models.get(id);
  if (out) return out;
  out = [];
  find: for (const [b, classes] of D.names.catalog) if (brandKey(b) === brandKey(brand))
    for (const [c, ms] of classes) if (classKey(b, c) === classKey(brand, cls)) { out = ms.split(',').map(strip); break find; }
  NC.models.set(id, out);
  return out;
}
const isAscii = s => /^[\x00-\x7f]*$/.test(s);
function trimFromTitle(brand, cls, wanted, title) {
  let t = title.replace(/[٠-٩]/g, c => c.charCodeAt(0) - 0x660).replace(/[أإآ]/g, 'ا').toLowerCase();
  for (const [ar, en] of D.names.arabic) t = t.split(ar).join(` ${en} `);
  let have = tokens(t);
  if (isAscii(String(wanted))) have = have.filter(isAscii);
  const found = name => {
    const full = tokens(name), short = modelTokens(brand, cls, name);
    if (!short.length) return 0;
    const options = [full], digit = /^\p{N}+$/u.test(short[0]), code = digit && len(short[0]) >= 3;
    if (short.join('\n') !== full.join('\n') && (code || !digit)) options.push(short);
    for (const want of options) {
      if (len(want.join('')) < 2) continue;
      const n = want.length;
      for (let i = 0; i + n <= have.length; i++) if (want.every((x, j) => have[i + j] === x) && (i + n === have.length || !D.suffix.has(have[i + n]))) return n;
    }
    return 0;
  };
  if (!found(wanted)) return false;
  const want = modelTokens(brand, cls, wanted);
  for (const other of catalogModels(brand, cls)) { const o = modelTokens(brand, cls, other); if (o.length > want.length && startsWith(o, want) && found(other)) return false; }
  return true;
}
function matched(a, b) {                    // "did you mean": the same score as Python's difflib
  let total = 0; const queue = [[0, a.length, 0, b.length]];
  while (queue.length) {
    const [alo, ahi, blo, bhi] = queue.pop();
    let bi = alo, bj = blo, size = 0, row = new Map();
    for (let i = alo; i < ahi; i++) {
      const next = new Map();
      for (let j = blo; j < bhi; j++) if (a[i] === b[j]) { const k = (row.get(j - 1) || 0) + 1; next.set(j, k); if (k > size) { bi = i - k + 1; bj = j - k + 1; size = k; } }
      row = next;
    }
    if (size) { total += size; if (alo < bi && blo < bj) queue.push([alo, bi, blo, bj]); if (bi + size < ahi && bj + size < bhi) queue.push([bi + size, ahi, bj + size, bhi]); }
  }
  return total;
}
function closeMatches(w, list, n, least) {
  const out = [];
  for (const x of list) { const l = len(x) + len(w), score = l ? 2 * matched([...x], [...w]) / l : 1; if (score >= least) out.push([score, x]); }
  return out.sort((p, q) => q[0] - p[0] || byCode(q[1], p[1])).slice(0, n).map(s => s[1]);
}
/* Turns what was typed into brand, class and version. The tree is a list, because names like "3" must keep their place. */
function resolve(make, cls, model) {
  [make, cls, model] = [make, cls, model].map(x => strip(String(x || '')));
  const fail = (b, error, hints) => ({ b, c: null, m: null, error, hints }), ok = (b, c, m) => ({ b, c: c || null, m: m || null, error: null, hints: [] });
  const entry = D.brands.get(brandKey(make));
  if (!entry) {
    const close = closeMatches(brandKey(make), [...D.brands.keys()], 4, 0.75);
    return close.length || !make ? fail(null, `I don't know the brand '${make}'.`, close.map(c => D.brands.get(c)[0])) : ok(make, cls, model);
  }
  const [brand, list] = entry, typed = cls || model;
  if (!typed) return fail(brand, 'Please choose a class.', []);
  let found = cls ? new Map(list.map(c => [classKey(brand, c[0]), c[0]])).get(classKey(brand, cls)) : undefined;
  if (!found) {
    const hits = [], a = alnum(typed);
    for (const [c, ms] of list) for (const m of ms) if (a === alnum(m) || a === alnum(c) + modelKey(brand, c, m)) hits.push([c, m]);
    if (hits.length && new Set(hits.map(h => h[0])).size === 1) { found = hits[0][0]; if (!(cls && model)) model = hits[0][1]; }
    else {
      const t = tokens(typed);
      for (const [c] of list.slice().sort((p, q) => len(q[0]) - len(p[0]))) { const p = tokens(c); if (p.length && t.length > p.length && startsWith(t, p)) { found = c; if (!(cls && model)) model = typed; break; } }
    }
  }
  if (!found) {
    const close = closeMatches(alnum(typed), list.map(c => alnum(c[0])), 4, 0.8);
    return close.length ? fail(brand, `I can't find '${typed}' for ${brand}.`, list.map(c => c[0]).filter(c => close.includes(alnum(c)))) : ok(brand, typed, model);
  }
  if (model) model = new Map(list.find(c => c[0] === found)[1].map(m => [modelKey(brand, found, m), m])).get(modelKey(brand, found, model)) || model;
  return ok(brand, found, model);
}
function carName(make, model, trim) {
  [make, model, trim] = [make, model, trim].map(str);
  if (trim) { const m = alnum(model), t = alnum(trim); if (/-(class|series)$/i.test(model) || (m && t.startsWith(m))) model = ''; }
  return [make, model, trim].filter(Boolean).join(' ');
}

/* ------------------------------------------------------------ the data file */
async function unzip(buffer) {
  if (typeof DecompressionStream === 'undefined') throw new Tell('This iPhone is too old for the app. It needs iOS 16.4 or newer.');
  return new Response(new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
const KIND = { u1: Uint8Array, u2: Uint16Array, u4: Uint32Array, f4: Float32Array, f8: Float64Array };
async function load(file) {
  const wrong = new Tell('This is not a Bikam data file. Choose the file that ends with .cardata.');
  let raw, head;
  try { raw = await unzip(file); } catch (e) { throw e instanceof Tell ? e : wrong; }
  if (raw.byteLength < 12 || new TextDecoder().decode(new Uint8Array(raw, 0, 8)) !== 'BIKAM001') throw wrong;
  const size = new DataView(raw).getUint32(8, true), base = 12 + size;
  try { head = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 12, size))); } catch (e) { throw wrong; }
  if (head.format !== 1 && head.format !== 2) throw new Tell('This file was made by a newer Bikam. Update the iPhone app first.');
  const col = c => new KIND[c.type](raw, base + c.at, c.n), d = { ...head, a: {}, n: head.ads.id.n };
  for (const [k, v] of Object.entries(head.ads)) d.a[k] = v.code ? { words: v.words, code: col(v.code) } : k === 'deals' ? Object.fromEntries(Object.entries(v).map(([x, y]) => [x, col(y)])) : col(v);
  d.link = head.link.split('\n'); d.title = head.title.split('\n');
  for (const m of [...head.model.parts, head.model.sure]) {
    for (const k of ['first', 'kind', 'col', 'where', 'left', 'right', 'value', 'limits', 'sets']) m[k] = col(m[k]);
    m.cats = m.cats.map(c => new Map(c.map((v, i) => [v, i]).filter(x => x[0] !== null)));
  }
  d.maps = Object.fromEntries(Object.entries(head.model.maps).map(([k, l]) => [k, new Map(l.map((x, i) => [x, i]))]));
  d.classAlias = new Map(head.names.class_alias.map(([b, k, v]) => [b + '\n' + k, v])); d.suffix = new Set(head.names.suffix);
  d.modelFix = new Map(head.names.model_fix.map(([b, m, x]) => [b + '\n' + m, x]));
  d.byClass = new Map(); d.ckAt = new Map(d.a.ck.words.map((w, i) => [w, i])); d.tkAt = new Map(d.a.tk.words.map((w, i) => [w, i]));
  { const lists = d.a.ck.words.map(() => []), code = d.a.ck.code; for (let i = 0; i < d.n; i++) if (code[i] !== NONE) lists[code[i]].push(i); lists.forEach((l, i) => d.byClass.set(d.a.ck.words[i], Uint32Array.from(l))); }
  d.y = new Float64Array(d.n); d.lk = new Float64Array(d.n); d.mon = new Float64Array(d.n);
  for (let i = 0; i < d.n; i++) { d.y[i] = Math.log(d.a.price[i]); d.lk[i] = Math.log1p(d.a.km[i] / 1000); d.mon[i] = d.a.days[i] === NONE ? 0 : Math.min(48, d.a.days[i] / 30.4); }
  d.byId = null; d.A = readAdvice(d); d.start.usable = d.n;
  for (const m of Object.values(NC)) m.clear();
  D = d; SITES = head.sites; SOURCES = [...SITES, FB]; d.brands = new Map(head.names.tree.map(b => [brandKey(b[0]), b])); d.brandNames = new Set(head.names.tree.map(b => b[0]));
  return { now: d.now, n: d.n };
}
const text = (c, i) => { const k = D.a[c].code[i]; return k === NONE ? null : D.a[c].words[k]; };
const days = i => D.a.days[i] === NONE ? null : D.a.days[i];
const says = (i, f) => (D.a.facts[i] >> D.fact_names.indexOf(f)) & 1;
function url(i) { const u = D.link[i]; return /^https?:\/\//.test(u) || !u ? u : D.links[SITES[D.a.site[i]]] + encodeURI(u); }

/* the site and the ad number in the link: works with /en/ or /ar/ and with tracking codes */
function urlKey(u) {
  const m = strip(String(u || '')).match(/^[a-z][a-z\d+.-]*:\/\/([^/?#]*)([^?#]*)/i);
  if (!m || !m[1]) return null;
  // Qatar Living: /en/vehicles/cars/208401_hyundai_palisade_2022, elsewhere the number stands at the end
  const n = m[2].match(/qatarliving/i.test(m[1]) ? /\/(\d{3,})(?:_[^/]*)?\/?$/ : /(\d{3,})\/?$/);
  return n ? m[1].toLowerCase().replace(/www\./g, '') + ':' + n[1] : null;
}
function rowOf(u) {
  const k = urlKey(u);
  if (!k) return -1;
  if (!D.byId) { D.byId = new Map(); const host = SITES.map(x => urlKey(D.links[x] + '000').split(':')[0]); for (let i = 0; i < D.n; i++) { const u = D.link[i], n = /^https?:/.test(u) ? null : u.match(/(\d{3,})\/?$/); D.byId.set(n ? host[D.a.site[i]] + ':' + n[1] : urlKey(u), i); } }
  return D.byId.get(k) ?? -1;
}

/* ------------------------------------------------------------ the price of one car (car_price_v7.py) */
function run(m, x) {
  let sum = m.base;
  const { first, kind, col, where, left, right, value, limits, sets } = m, trees = first.length - 1;
  for (let t = 0; t < trees; t++) {
    const at = first[t]; let i = at;
    while (!(kind[i] & 1)) {
      const k = kind[i], c = col[i], v = x[c]; let go;
      if (v !== v) go = k & 4;
      else if (k & 2) { const b = 1 << (v & 31), s = where[i] * 8 + (v >> 5); go = sets[s] & b ? 1 : m.known[c][v >> 5] & b ? 0 : k & 4; }
      else go = v <= limits[where[i]];
      i = at + (go ? left[i] : right[i]);
    }
    sum += value[i];
  }
  return sum;
}
function runCar(m, get) {                   // get: column name -> number; a text column goes through the model's own list
  const x = new Float64Array(m.cols.length);
  m.cols.forEach((c, i) => { const v = get[c] ?? NaN; x[i] = i < m.cats.length ? (m.cats[i].get(v) ?? NaN) : v; });
  return run(m, x);
}
/* the closest known ads of the same class: their weighted middle price, how many, how far apart */
function neighbours(d) {
  const idx = D.byClass.get(d.ck), out = [NaN, NaN, NaN, NaN, NaN];
  if (!idx) return out;
  const n = idx.length, a = D.a, tk = d.tk ? D.tkAt.get(d.tk) ?? -1 : -1, site = SITES.indexOf(d.source), w = new Float64Array(n), f = new Float64Array(n), yy = new Float64Array(n);
  let s = 0, sy = 0;
  for (let j = 0; j < n; j++) {
    const i = idx[j], dy = d.year - a.year[i], q = (d.log_km - D.lk[i]) / 0.55;
    w[j] = Math.exp(-Math.abs(dy) / 0.8 - q * q - D.mon[i] / 18) * (a.site[i] === site ? 1 : 0.45);
    yy[j] = D.y[i] + 0.085 * dy;
    f[j] = w[j] * ((tk >= 0 && a.tk.code[i] === tk ? 1 : 0) + 0.06);
    s += f[j]; sy += f[j] * yy[j];
  }
  let m = s > 1e-6 ? sy / Math.max(s, 1e-12) : NaN, s2 = 0, sy2 = 0, s3 = 0, sy3 = 0, sd = 0;
  for (let j = 0; j < n; j++) { if (!(Math.abs(yy[j] - m) < 0.6)) f[j] = 0; s2 += f[j]; sy2 += f[j] * yy[j]; s3 += w[j]; sy3 += w[j] * yy[j]; sd += f[j] * (a.year[idx[j]] - d.year); }
  const low = Math.max(s2, 1e-12);
  if (s2 > 1e-6) m = sy2 / low;
  let v = 0;
  for (let j = 0; j < n; j++) if (f[j]) v += f[j] * (yy[j] - m) ** 2;
  return [m, Math.log1p(s2), s2 > 1e-6 ? Math.sqrt(Math.max(v / low, 0)) : NaN, s3 > 1e-6 ? sy3 / Math.max(s3, 1e-12) : NaN, s3 > 1e-6 ? sd / low : NaN];
}
function frame(p) {
  const mk = brandKey(p.make), ck = p.model ? `${mk}|${classKey(p.make, p.model)}` : '', tk = ck && p.trim ? `${ck}|${modelKey(p.make, p.model, p.trim)}` : '';
  const [Y, M] = D.now.split('-').map(Number), age = clip(Y + M / 12 - p.year, -1, 40), usual = c => (tk ? D.typical.tk[c][tk] : null) ?? D.typical.ck[c][ck] ?? null;
  return { mk, ck, tk, source: p.source, year: p.year, km: p.mileage, log_km: Math.log1p(p.mileage / 1000), age, km_year: p.mileage / Math.max(age, 0.7), months_ago: 0,
    body: usual('body'), drive: usual('drive'), cylinders: p.cylinders || usual('cylinders') || NaN, gear: p.gear || null, is_business: { Showroom: 1, Private: 0 }[p.seller_type] ?? NaN };
}
function predict(p) {
  const d = frame(p), nb = neighbours(d), M = D.model, g = { ...d, nb_price: nb[0], nb_weight: nb[1], nb_spread: nb[2], nb_all: nb[3], nb_year: nb[4], seller_ads: NaN };
  Object.assign(g, { make: d.mk, class_: d.ck || null, trim_: d.tk || null, city: null });
  for (const c of CATS) g[c] = D.maps[c].get(g[c]) ?? NaN;
  for (const f of M.flags) g[f] = f === 'warranty' ? NaN : 0;
  const start = nb[0] === nb[0] ? nb[0] : nb[3] === nb[3] ? nb[3] : M.middle;
  let sum = 0;
  for (const part of M.parts) sum += runCar(part, g) + (part.diff ? start : 0);
  const guess = sum / M.parts.length;
  Object.assign(g, { guess, gap: Math.abs(guess - nb[0]), gap_all: Math.abs(guess - nb[3]), has_trim: d.tk ? 1 : 0 });
  return { d, p: guess, size: clip(Math.exp(runCar(M.sure, g)), 0.03, 0.8) };
}
const level = size => size <= HIGH ? 'High' : size <= MEDIUM ? 'Medium' : 'Low';

/* ------------------------------------------------------------ checking a car (car_checker_app_v7.py) */
const VERDICTS = { steal: ['Unusually cheap', 'warn'], good: ['Good price', 'good'], fair: ['Fair price', 'fair'], high: ['A bit high', 'high'], over: ['Overpriced', 'over'], unsure: ['Hard to judge', 'unsure'] };
function judge(pct, ratio, lv) {
  if (lv === 'Low' && ratio > 0.7 && ratio < 1.4) return 'unsure';
  if (pct <= 0.04 && ratio < 0.80) return 'steal';
  if (pct <= 0.25 && ratio <= 0.95) return 'good';
  if (pct >= 0.90 && ratio >= 1.10) return 'over';
  if (pct >= 0.75 && ratio >= 1.05) return 'high';
  return 'fair';
}
function readCar(p) {
  const src = p.source || SOURCES[0], out = { source: src };
  if (!SOURCES.includes(src)) throw new Tell('Please choose where the ad is.');
  for (const [k, lo, hi] of [['year', 1990, new Date().getFullYear() + 1], ['mileage', 0, 1000000], ['price', 1000, 20000000]]) {
    const v = number(p[k]), f = k === 'year' ? String : money;
    if (v == null || v < lo || v > hi) throw new Tell(`Please enter the ${k} (${f(lo)} to ${f(hi)}).`);
    out[k] = v;
  }
  const r = resolve(p.make, p.model, p.trim), cyl = number(p.cylinders), known = D.start.condition;
  if (r.error) throw new Tell(r.error + (r.hints.length ? ` Did you mean ${r.hints.join(', ')}?` : ''));
  return Object.assign(out, { make: r.b, model: r.c, trim: r.m, gear: ['Manual', 'Automatic'].includes(p.gear) ? p.gear : null, cylinders: cyl && cyl >= 2 && cyl <= 16 ? cyl : null,
    url: cut(strip(str(p.url)), 500), notes: cut(str(p.notes), 1000), seller_type: ['Showroom', 'Private'].includes(p.seller_type) ? p.seller_type : null,
    condition: (Array.isArray(p.condition) ? p.condition : p.condition ? [p.condition] : []).filter(c => own(known, c)) });
}
function similar(d, year, km, skip) {       // the closest ads: same class, then the same version, year and mileage
  const idx = D.byClass.get(d.ck), a = D.a, list = [];
  if (!idx) return { list, close: 0, same: 0 };
  const tk = d.tk ? D.tkAt.get(d.tk) ?? -1 : -1, site = SITES.indexOf(d.source), lk = Math.log1p(km / 1000), [lo, hi] = km > 1000 ? [km * 0.6, km * 1.4 + 5000] : [0, 5000];
  let close = 0, same = 0;
  for (const i of idx) {
    const dy = Math.abs(a.year[i] - year);
    if (i === skip || dy > 2) continue;
    const s = tk >= 0 && a.tk.code[i] === tk, q = (D.lk[i] - lk) / 0.55;
    list.push({ i, same: s, near: a.days[i] === NONE ? -1 : Math.exp(-dy / 0.8 - q * q - a.days[i] / 550) * (a.site[i] === site ? 1 : 0.45) * (s ? 1 : d.tk ? 0.06 : 1) });
    if (dy <= 1 && a.km[i] >= lo && a.km[i] <= hi) { close++; if (s) same++; }
  }
  list.sort((p, q) => q.near - p.near);
  return { list, close, same };
}
function adJson(i, same = false) {
  const a = D.a, mzad = SITES[a.site[i]] === 'Mzad', u = url(i);
  return { uid: SITES[a.site[i]] + '-' + a.id[i], name: carName(text('make', i), text('model', i), text('trim', i)), trim: text('trim', i) || '', year: a.year[i], km: a.km[i], price: a.price[i], site: SITES[a.site[i]],
    sold: !!a.sold[i], days: days(i), url: u.startsWith('http') ? u : '', title: D.title[i], same: !!same, seller: a.seller[i] === 2 ? 'Showroom' : 'Private', facts: mzad ? D.fact_names.filter((f, k) => (a.facts[i] >> k) & 1) : [] };
}
function check(p, brief = false) {
  const car = readCar(p), { year, mileage: km, price: ask } = car, base = D.curve[car.source] ? car.source : 'Mzad', row = { ...car, source: base };
  const one = predict(row), d = one.d, name = carName(car.make, car.model, car.trim), effects = D.effect;
  if (!D.byClass.has(d.ck)) return { car, name, verdict: 'unsure', words: 'Not enough data', tone: 'unsure', fair: null, reason: 'There are no ads for this class in your data, so the app cannot say what it is worth.' };
  // Good news counts once, and only on Mzad and Facebook: on showroom sites good condition is already normal.
  const plus = car.condition.filter(c => (effects[c]?.pct || 0) > 0 && effects[c].clear && base === 'Mzad'), top = best(plus, c => effects[c].pct), applied = [], label = D.start.condition;
  let effect = 0;
  for (const c of car.condition) {
    const e = effects[c], on = e && e.clear && (e.pct < 0 || c === top);
    if (on) effect += Math.log1p(e.pct);
    applied.push({ key: c, label: label[c], pct: on ? e.pct : 0, n: e ? e.n : 0 });
  }
  effect = clip(effect, -0.3, 0.12);
  const sz = one.size, curve = D.curve[base] || Object.values(D.curve)[0], mid = interp(0.5, GRID, curve), fairL = one.p + effect + mid * sz;
  const q = x => Math.exp(fairL + (interp(x, GRID, curve) - mid) * sz), fair = Math.exp(fairL), ratio = ask / fair, pct = interp((Math.log(ask) - fairL) / sz + mid, curve, GRID);
  const at = car.url ? rowOf(car.url) : -1, s = similar(d, year, km, at), known = !car.trim || s.list.some(x => x.same);
  let lv = level(sz);
  if (s.close < 3 || !known) lv = 'Low'; else if (s.close < 8 && lv === 'High') lv = 'Medium';
  const v = judge(pct, ratio, lv), [words, tone] = VERDICTS[v];
  const out = { car, name, fair: rnd(fair), low: rnd(q(0.25)), high: rnd(q(0.75)), min: rnd(q(0.10)), max: rnd(q(0.90)), ratio, pct, verdict: v, words, tone, level: lv, typical_error: sz, close: s.close, close_same: s.same, asof: D.now };
  if (brief) return out;
  explain(out, car, s, known, sz);
  out.condition = applied;
  out.steps = priceSteps(car, row, one, applied, fair);
  out.sites = SITES.filter(x => D.curve[x]).map(x => ({ site: x, price: rnd(Math.exp((x === base ? one : predict({ ...row, source: x })).p + effect)), here: x === base }));
  out.plan = plan(ask, out, v);
  out.message = messages(car, out);
  const k = D.classes[d.ck] || {};
  out.loss = k.loss ?? null; out.future = k.loss ? [1, 2, 3].map(n => rnd(fair * (1 - k.loss) ** n)) : [];
  out.sells = k.sold_in != null ? { days: k.sold_in, n: k.sold_n } : null;
  out.flags = redFlags(car, out, at);
  out.twins = twins(car, d, at);
  out.comps = s.list.slice(0, 14).map(x => adJson(x.i, x.same));
  out.points = s.list.filter(x => Math.abs(D.a.year[x.i] - year) <= 1).slice(0, 140).map(x => adJson(x.i, x.same));
  out.trims = car.trim ? [] : trimsNearby(car, d);
  return out;
}
function trimsNearby(car, d) {
  const g = group(D.byClass.get(d.ck).filter(i => Math.abs(D.a.year[i] - car.year) <= 1), i => text('trim', i));
  return [...g].filter(x => x[1].length >= 4).sort((p, q) => q[1].length - p[1].length || byCode(p[0], q[0])).slice(0, 8).map(([t, l]) => ({ trim: t, n: l.length, mid: median(l.map(i => D.a.price[i])) })).sort((p, q) => p.mid - q.mid)
    .map(x => ({ trim: x.trim, n: x.n, price: rnd(x.mid) }));
}
function group(list, key) { const m = new Map(); for (const i of list) { const k = key(i); if (k == null || k === '') continue; const l = m.get(k); if (l) l.push(i); else m.set(k, [i]); } return m; }
function explain(out, car, s, known, sz) {
  const why = [`${s.close} ads are close to this car (same class, a year either way, similar mileage)` + (car.trim ? `, ${s.same} of them are clearly a ${car.trim}.` : '.'),
    `In testing on cars like this one, half of the estimates were within ${pc(sz)} of the real asking price.`], tips = [];
  if (!car.trim) { why.push('No version was chosen, so different versions are mixed in.'); tips.push('Choose the exact version. It is the best way to get a sharper answer.'); }
  else if (!known) { why.push(`No ad near this year says '${car.trim}', so the estimate comes from the class in general.`); tips.push(`Check that '${car.trim}' is the right version.`); }
  if (car.source === FB) why.push('There are no Facebook ads in the data. Mzad prices are used, because both are mostly private sellers.');
  else if (!D.curve[car.source]) why.push(`There are no ${car.source} ads in the data yet. Mzad prices are used until you press Quick update.`);
  if (s.close < 8) tips.push('There are few cars like this for sale. Look at the similar ads yourself before you decide.');
  Object.assign(out, { why, tips });
}
function priceSteps(car, row, one, applied, fair) {      // from an average car of this class and year to this car, one step at a time
  const a = [...D.byClass.get(one.d.ck)].filter(i => D.a.year[i] === car.year);
  if (a.length < 5) return [];
  const mid = median(a.map(i => D.a.km[i])), start = { ...row, trim: null, mileage: mid }, rows = [start], labels = [`Average ${car.year} ${carName(car.make, car.model, null)} with ${money(km1000(mid))} km`];
  if (car.trim) { rows.push({ ...start, trim: car.trim }); labels.push(`Version: ${car.trim}`); }
  rows.push(row); labels.push(`Mileage: ${money(car.mileage)} km`);
  let v = rows.map(r => Math.exp(r === row ? one.p : predict(r).p));
  const scale = fair / (v.at(-1) * Math.exp(applied.reduce((t, x) => t + Math.log1p(x.pct), 0)));
  v = v.map(x => x * scale);
  const out = v.map((x, i) => ({ label: labels[i], value: rnd(x), change: i ? rnd(x) - rnd(v[i - 1]) : null }));
  let cur = v.at(-1);
  for (const x of applied) if (x.pct) { const nxt = cur * (1 + x.pct); out.push({ label: x.label, value: rnd(nxt), change: rnd(nxt) - rnd(cur) }); cur = nxt; }
  out.at(-1).value = rnd(fair);
  return out;
}
function plan(ask, r, v) {
  const { fair, low, high } = r; let a, b, c, t;
  if (v === 'over' || v === 'high') { [a, b, c] = [Math.min(low, fair * 0.95), fair, (fair + high) / 2]; t = 'The ask is above similar cars. Start low, show the seller the similar ads, and be ready to leave.'; }
  else if (v === 'fair') { [a, b, c] = [Math.max(Math.min(ask * 0.93, fair * 0.95), ask * 0.88), Math.min(ask * 0.96, fair), Math.min(ask, high)]; t = 'The price is normal. A small discount is realistic.'; }
  else if (v === 'good') { [a, b, c] = [ask * 0.95, ask * 0.98, ask]; t = 'It is already below similar cars. Be quick, but have the car inspected first.'; }
  else if (v === 'steal') { [a, b, c] = [ask * 0.95, ask, ask]; t = 'Do not negotiate yet. First find out why it is so cheap: accident, engine, papers, instalments or a typing mistake.'; }
  else { [a, b, c] = [Math.min(ask, low) * 0.95, Math.min(ask, fair), Math.min(ask, high)]; t = 'The estimate is rough, so use the similar ads more than these numbers.'; }
  [a, b, c] = [a, b, c].map(x => Math.min(x, ask)); b = Math.max(a, b);
  return { open: rnd(a), target: rnd(b), walk: rnd(Math.max(b, c)), text: t };
}
function messages(car, r) {
  const name = `${car.year} ${r.name}`, offer = money(r.plan.open);
  return r.verdict === 'steal' ? { en: `Hello, is the ${name} still available? Why is the price low? Has it had any accident, repaint or engine work, and can I take it for a full inspection?`,
    ar: `السلام عليكم، هل ${name} ما زالت متوفرة؟ ما سبب انخفاض السعر؟ هل فيها حوادث أو صبغ أو تصليح مكينة، وهل يمكن فحصها فحصاً كاملاً؟` }
    : { en: `Hello, I am interested in your ${name}. Is it still available? If the inspection is good, would you accept ${offer} QAR?`,
      ar: `السلام عليكم، أنا مهتم بسيارتك ${name}. هل ما زالت متوفرة؟ إذا كان الفحص جيداً، هل يناسبك سعر ${offer} ريال؟` };
}
const SAID = { accident: 'an accident', needs_work: 'that it needs work', engine_bad: 'an engine or gearbox problem', instalment: 'instalments, so the price may be only a part', converted: 'that the body was converted to look newer', imported: 'that it was imported' };
function redFlags(car, r, at) {
  const out = [], age = Math.max(Number(r.asof.slice(0, 4)) - car.year, 0), per = car.mileage / Math.max(age, 1), a = D.a;
  if (r.verdict === 'steal') out.push(`Only ${Math.max(1, pyRound(r.pct * 100))} in 100 similar cars are this cheap. A price like this often hides a problem or a typing mistake.`);
  if (age >= 4 && per < 4000) out.push(`Only ${money(rnd(per))} km a year is very low. Check the service records and the odometer.`);
  else if (age >= 2 && per > 40000) out.push(`${money(rnd(per))} km a year is a lot. It may have been a company, taxi or rental car.`);
  if (at >= 0) {
    const hit = Object.keys(SAID).filter(f => says(at, f)).map(f => SAID[f]);
    if (SITES[a.site[at]] === 'Mzad' && hit.length) out.push(`The ad mentions ${hit.join(', ')}.`);
    if (a.year[at] !== car.year || (a.km[at] > 0 && Math.abs(a.km[at] - car.mileage) > 1000)) out.push(`The ad says ${a.year[at]} and ${money(a.km[at])} km. That is not what you typed.`);
    if (a.sold[at]) out.push('This ad was already marked as sold.');
    else if (days(at) >= 60) out.push(`The ad was ${days(at)} days old at the last scrape. That gives you room to negotiate.`);
  }
  return out;
}
function twins(car, d, at) {                // probably the same physical car in another ad
  const km = car.mileage, a = D.a, tk = D.tkAt.get(d.tk) ?? -1;
  if (km < 2000 || km % 5000 === 0) return [];           // a round number fits many different cars
  return [...D.byClass.get(d.ck)].filter(i => a.year[i] === car.year && a.km[i] === km && i !== at && a.price[i] >= car.price * 0.7 && a.price[i] <= car.price * 1.4 && (!d.tk || a.tk.code[i] === tk || a.tk.code[i] === NONE))
    .sort((p, q) => a.price[p] - a.price[q]).slice(0, 4).map(i => adJson(i));
}

/* ------------------------------------------------------------ reading a pasted ad (car_data_v7.py) */
function norm(s) {
  s = String(s || '').normalize('NFKC').replace(/[٠-٩]/g, c => c.charCodeAt(0) - 0x660).toLowerCase().replace(/[\u200e\u200f\u064b-\u065f\u0640]/g, '');
  s = s.replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
  return strip(s.replace(/[^\p{L}\p{N}_\s]/gu, ' ').replace(/\s+/g, ' '));
}
const cleanCache = new Map();
function clean(s) {
  s = String(s || '');
  let t = cleanCache.get(s);
  if (t === undefined) {
    t = norm(s.replace(/ی/g, 'ي').replace(/ک/g, 'ك').replace(/ڤ/g, 'ف').replace(/گ/g, 'ك').replace(/پ/g, 'ب')).replace(/(?<=(?![a-z])[\p{L}\p{Nl}\p{No}])(?=\p{Nd})|(?<=\p{Nd})(?=(?![a-z])[\p{L}\p{Nl}\p{No}])/gu, ' ');
    if (s.length < 60 && cleanCache.size < 20000) cleanCache.set(s, t);
  }
  return t;
}
function ruleClass(brand, t) {
  for (const [p, cls0, model0] of D.names.rules.find(r => r[0] === brand)?.[1] || []) {
    if (cls0 === '?') continue;
    const m = search(p, t);
    if (!m) continue;
    const g = k => m[k] || '', cls = cls0.replaceAll('{1}', g(1));
    let model = model0;
    if (model) {
      const nums = model.match(/\{n:([\d,]+)\}/);
      if (nums) { const near = t.slice(Math.max(m.index - 1, 0), m.index + m[0].length + 8), hit = nums[1].split(',').find(n => RegExp(`(?<!\\d)${n}(?!\\d)`).test(near)); model = hit ? model.replace(nums[0], hit) : null; }
      else { model = strip(model.replaceAll('{1}', g(1)).replaceAll('{2}', g(2))); if (model.split(/\s+/).at(-1) === cls.split('-')[0] && !model.includes(' ')) model = null; }
    }
    return [cls, model];
  }
  return [null, null];
}
function readFacts(s) {
  const F = D.names.facts, t = clean(s), has = k => !!search(F[k], t), left = sub(F.acc_no, ' ', t), need = sub(F.work_no, ' ', t), m = search(D.names.cyl, t), v = m && m.slice(1).find(Boolean);
  return { no_accident: has('acc_no'), accident: !!search(F.acc, left), orig_paint: has('paint_ok'), repaint: has('paint_part'), needs_work: !!search(F.work, need), warranty: has('warr') && !has('warr_no'), local_spec: has('local'), one_owner: has('one_owner'),
    cylinders: v ? D.names.cyl_words[v] || Number(v) : null, gear: has('manual') ? 'Manual' : has('auto') ? 'Automatic' : null };
}
const NUM = String.raw`(\d{1,3}(?:[ ,.]\d{3})+|\d+(?:\.\d+)?)`, TH = String.raw` ?(الف|الاف|آلاف|k\b|thousand|ك\b)?`;
function numOf(v, thousand) { const x = Number(v.replace(/[ ,.](?=\d{3}(?!\d))/g, '')); return x !== x ? null : Math.trunc(thousand && x < 2000 ? x * 1000 : x); }
const digits = s => String(s || '').replace(/[٠-٩]/g, c => c.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, c => c.charCodeAt(0) - 0x6f0).replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[٬،]/g, ',').toLowerCase().replace(/[\u200e\u200f\u064b-\u065f\u0640]/g, '');
function readNumbers(s) {
  const t = digits(s).replace(/(?<!\d)(?:\+?974[ -]?)?[3-7]\d{3}[ -]?\d{4}(?!\d)/g, ' '), out = {}, now = new Date().getFullYear();        // phone numbers out first
  let y = t.match(/(?:موديل|الموديل|مودل|model|year|سنه الصنع)[ :|-]*((?:19[89]|20[0-4])\d)(?!\d)/) || t.match(/(?<![\d,.])((?:19[89]|20[0-4])\d)(?![\d,.]\d|\d)/);
  if (y && Number(y[1]) <= now + 1) out.year = Number(y[1]);
  else if ((y = t.match(/(?:موديل|مودل|model)[ :]*(\d\d)(?!\d)/))) out.year = Number(y[1]) <= now % 100 + 1 ? 2000 + Number(y[1]) : 1900 + Number(y[1]);
  const kmWord = '(?:ماشيه?|ممشاه?ا?|ممشي|الممشي|ممشا|قاطعه?|العداد|عداد|المسافه المقطوعه|المسافه|mileage|odometer|driven)', unit = String.raw`(?:كم|كيلو ?متر|كيلو|كلم|kms?\b|kilomet\w*)`;
  for (const p of [kmWord + String.raw`[^\d\n]{0,14}` + NUM + TH, NUM + TH + ' ?' + unit]) {
    const m = search(p, t);
    if (!m) continue;
    let v = numOf(m[1], m[2]);
    if (v != null && v < 1000 && !m[2] && v > 9) v *= 1000;           // "150" means 150 thousand
    if (v != null && v <= 900000 && v !== out.year) { out.mileage = v; break; }
  }
  for (const p of [String.raw`(?:السعر|سعر|المطلوب|مطلوب|price|asking|بسعر)[^\d\n]{0,16}` + NUM + TH, NUM + TH + String.raw` ?(?:ريال|ر ?\. ?ق|qar|qr)\b`, String.raw`(?:(?<!\w)(?:qar|qr)|(?<!\w)ر ?\. ?ق\.?)[ :]*` + NUM + TH]) {
    const m = search(p, t);
    if (!m) continue;
    let v = numOf(m[1], m[2]);
    if (v != null && v < 1000 && !m[2]) v *= 1000;
    if (v && v >= 2000 && v <= 10000000) { out.price = v; break; }
  }
  return out;
}
const has = (t, p) => p !== '' && t.includes(p) && R(word(p)).test(t);
function modelInBrand(t, brand) {
  const M = D.names.matcher, found = [];
  for (const [p, m] of M.in_brand[brand] || []) if (has(t, p)) found.push([len(p), m]);
  for (const [p, b, m, kind] of M.index) if (kind === 'model' && b === brand && has(t, p)) found.push([len(p), m]);
  if (!found.length) return null;
  const clear = found.filter(f => !M.generic.some(g => g[0] === brand && g[1] === f[1]));
  return (clear.length ? clear : found).sort((p, q) => q[0] - p[0] || byCode(q[1], p[1]))[0][1];
}
function guess(title) {
  const M = D.names.matcher, t = norm(title), brands = new Map(), hits = new Map();
  for (const [p, b, , kind] of M.index) if (kind === 'brand' && has(t, p)) brands.set(b, Math.max(brands.get(b) || 0, len(p)));
  if (brands.size) { const b = best(brands.keys(), k => brands.get(k)); return [b, modelInBrand(t, b)]; }
  const hit = (p, b, m) => { if (has(t, p)) { const k = b + '\n' + m; hits.set(k, Math.max(hits.get(k) || 0, len(p))); } };
  for (const [p, b, m] of M.everywhere) hit(p, b, m);
  for (const [p, b, m, kind] of M.index) if (kind === 'model') hit(p, b, m);
  if (hits.size) {
    const most = Math.max(...hits.values()), top = [...hits.keys()].filter(k => hits.get(k) === most).map(k => k.split('\n'));
    if (new Set(top.map(k => k[0])).size === 1) return top[0];
    if (new Set([...hits.keys()].map(k => k.split('\n')[0])).size === 1) return best(hits.keys(), k => hits.get(k)).split('\n');
  }
  return [null, null];
}
function readName(s) {
  s = String(s);
  const flat = s.replace(/[_\-/]+/g, ' '), t = clean(flat), words = ` ${t} `, N = D.names;
  D.brandWords ||= [...N.tree.map(b => [clean(b[0]), b[0]]).sort((p, q) => len(q[0]) - len(p[0])), ['mercedes', 'Mercedes-Benz'], ['range rover', 'Land Rover'], ['chevy', 'Chevrolet'], ['vw', 'Volkswagen']];
  let brand = D.brandWords.find(([n, b]) => len(n) > 1 && words.includes(` ${n} `) && D.brandNames.has(b))?.[1] || null, how = null;
  if (!brand && N.matcher) {
    const [b, m] = guess(s), fixed = b && brandKey(N.brand_fix[b] ?? b);
    brand = b ? N.tree.find(x => brandKey(x[0]) === fixed)?.[0] || null : null;
    how = D.modelFix.has(b + '\n' + m) ? D.modelFix.get(b + '\n' + m) : m;
  }
  if (!brand) { const hits = N.rules.map(r => r[0]).filter(b => D.brandNames.has(b) && ruleClass(b, cut(t, 120))[0]); brand = hits.length === 1 ? hits[0] : null; }
  if (!brand) return [null, null, null];
  const classes = N.tree.find(b => b[0] === brand)[1], byKey = new Map(classes.map(([c]) => [classKey(brand, c), c]));
  let trim = null, cls = best(classes.map(c => c[0]).filter(c => len(clean(c)) > 1 && words.includes(` ${clean(c)} `)), c => len(clean(c))) || null;
  if (!cls) { const [c1, t1] = ruleClass(brand, t); if (c1) { cls = byKey.get(classKey(brand, c1)) || null; trim = t1; } }
  if (!cls) { let m = how || (N.matcher ? modelInBrand(t, brand) : null); if (D.modelFix.has(brand + '\n' + m)) m = D.modelFix.get(brand + '\n' + m); cls = m ? byKey.get(classKey(brand, m)) || null : null; }
  if (!cls) { const hit = []; for (const [c, ms] of classes) for (const m of ms) if (len(clean(m)) >= 3 && words.includes(` ${clean(m)} `)) hit.push([c, m]); if (hit.length) [cls, trim] = best(hit, x => len(clean(x[1]))); }
  if (!cls) return [brand, null, null];
  const models = classes.find(c => c[0] === cls)[1], near = cut(flat, 400), hits = models.filter(m => len(modelKey(brand, cls, m)) >= 2 && trimFromTitle(brand, cls, m, near));
  if (hits.length) trim = best(hits, m => len(modelKey(brand, cls, m)));
  else if (trim && !models.includes(trim)) trim = models.find(m => modelKey(brand, cls, m) === modelKey(brand, cls, trim)) || null;
  return [brand, cls, trim];
}
function pathOf(u) { try { u = decodeURIComponent(u); } catch (e) { /* keep it as it is */ } return u.replace(/^https?:\/\/[^/?#]*/i, '').replace(/[?#][^]*$/, '').replace(/;[^/]*$/, ''); }
const FB_TEXT = /marketplace|listed (?:[\p{L}\p{N}_]+ ){1,4}ago|driven [\d,.]+ ?k(?:ilo)?m|joined facebook|تم (?:الإدراج|الادراج)|تمت (?:القيادة|قيادة)|ماركت ?بليس/iu;      // words Facebook writes around an ad
function readAd(p) {
  const all = strip(str(p.text));
  if (!all) throw new Tell('Paste a link or the text of an ad first.');
  const link = all.match(/https?:\/\/\S+/), at = link ? rowOf(link[0]) : -1, conditions = Object.keys(D.start.condition), a = D.a;
  if (at >= 0) return { found: true, car: { source: SITES[a.site[at]], make: text('make', at) || '', model: text('model', at) || '', trim: text('trim', at) || '', year: a.year[at], mileage: a.km[at], price: a.price[at], url: url(at), gear: text('gear', at) || '',
    cylinders: a.cylinders[at] || null, seller_type: ['', 'Private', 'Showroom'][a.seller[at]], condition: SITES[a.site[at]] === 'Mzad' ? conditions.filter(c => says(at, c)) : [] } };
  const s = cut(all, 6000), low = s.toLowerCase(), car = { source: Object.entries(D.names.site_of).find(([k]) => low.includes(k))?.[1] };
  if (!car.source && FB_TEXT.test(s)) car.source = FB;
  const l = s.match(/https?:\/\/\S+/), body = s.replace(/https?:\/\/\S+/g, u => ` ${pathOf(u).replace(/[_\-/]+/g, ' ')} `);
  car.url = l ? l[0].replace(/[).,]+$/, '') : '';
  Object.assign(car, readNumbers(l && s.length - l[0].length < 8 ? body.replace(/(?:id )?\d{5,}\s*$/, '') : body));
  const [b, c, t] = readName(body), f = readFacts(body);
  Object.assign(car, { make: b, model: c, trim: t, gear: f.gear, cylinders: f.cylinders, condition: conditions.filter(x => f[x]) });
  if (l && car.source === FB && s.length - l[0].length < 40 && !b) return { found: false, link_only: true, car: { source: FB, url: car.url } };       // a Facebook link holds only a number
  return { found: false, car: Object.fromEntries(Object.entries(car).filter(([, v]) => v != null && v !== '')) };
}

/* ------------------------------------------------------------ good deals and prices */
function filterOf(q) {                      // the tests every ad must pass
  const t = [], a = D.a, code = (c, w) => a[c].words.indexOf(w);
  if (q.make) {
    const r = resolve(q.make, q.model || '', ''), b = r.b || q.make, mk = brandKey(b), of = a.make.words.map(w => brandKey(w) === mk);
    if (q.model) {
      const m = r.c || q.model, ck = D.ckAt.get(`${mk}|${classKey(r.b, m)}`) ?? -1;
      t.push(i => a.ck.code[i] === ck);
      if (q.trim) { const tk = D.tkAt.get(`${mk}|${classKey(r.b, m)}|${modelKey(r.b, m, q.trim)}`) ?? -1; t.push(i => a.tk.code[i] === tk); }
    } else t.push(i => of[a.make.code[i]]);
  }
  if (q.source) { const s = SITES.indexOf(q.source); t.push(i => a.site[i] === s); }
  const lim = (k, f) => { const v = number(q[k]); if (v != null) t.push(i => f(i, v)); };
  lim('max_price', (i, v) => a.price[i] <= v); lim('min_price', (i, v) => a.price[i] >= v); lim('min_year', (i, v) => a.year[i] >= v); lim('max_km', (i, v) => a.km[i] <= v);
  if (q.body) { const T = D.typical; t.push(i => (text('body', i) ?? T.tk.body[text('tk', i)] ?? T.ck.body[text('ck', i)]) === q.body); }
  return i => t.every(f => f(i));
}
function deals(q) {
  const a = D.a, T = a.deals, pass = filterOf(q), old = number(q.days) || 60, sure = q.sure || 'ok', most = sure === 'high' ? HIGH : sure === 'ok' ? MEDIUM : 9, risky = String(q.risky || '') === '1';
  let list = [], hidden = 0;
  for (let k = 0; k < T.row.length; k++) {
    const i = T.row[k];
    if (a.days[i] > old || T.size[k] > most || !pass(i)) continue;
    const off = 1 - a.price[i] / T.pred[k], bad = a.risk[i] || off > 0.4;
    if (bad) hidden++;
    if (!bad || risky) list.push({ i, off, pred: T.pred[k], size: T.size[k], z: T.z[k] });
  }
  const key = { saving: x => a.price[x.i] - x.pred, cheap: x => a.price[x.i], new: x => a.days[x.i] }[q.sort] || (x => x.z), seen = new Set();
  list = list.sort((p, r) => key(p) - key(r)).filter(x => { const k = [a.ck.code[x.i], a.year[x.i], a.km[x.i], a.price[x.i]].join(); return !seen.has(k) && seen.add(k); });
  return { total: list.length, hidden, asof: D.now, rows: list.slice(0, 60).map(x => ({ ...adJson(x.i), fair: rnd(x.pred), off: x.off, level: level(x.size), make: text('make', x.i), model: text('model', x.i) })) };
}
const priceOf = i => D.a.price[i], kmOf = i => D.a.km[i];
function market(q) {
  const a = D.a, pass = filterOf(q), all = [];
  for (let i = 0; i < D.n; i++) if (pass(i)) all.push(i);
  if (!(q.make && q.model)) {
    const g = group(all.filter(i => a.days[i] <= 365), i => text('ck', i));
    return { top: [...g].sort((p, r) => r[1].length - p[1].length || byCode(p[0], r[0])).slice(0, 40).map(([ck, l]) => ({ make: text('make', l[0]), model: text('model', l[0]), n: l.length, price: rnd(median(l.map(priceOf))), sold_in: D.classes[ck]?.sold_in ?? null, loss: D.classes[ck]?.loss ?? null })) };
  }
  const recent = all.filter(i => a.days[i] <= 365), k = D.classes[text('ck', all[0])] || {}, i0 = all[0];
  if (!recent.length) throw new Tell('No ads for this car in the last year.');
  const years = [...group(recent, i => a.year[i])].sort((p, r) => p[0] - r[0]).map(([y, l]) => { const s = sorted(l.map(priceOf)); return { year: y, n: l.length, mid: rnd(median(s)), lo: rnd(quantileSorted(s, .25)), hi: rnd(quantileSorted(s, .75)), km: km1000(median(l.map(kmOf))) }; });
  const trims = [...group(recent, i => text('trim', i))].filter(x => x[1].length >= 3).sort((p, r) => r[1].length - p[1].length || byCode(p[0], r[0])).slice(0, 15).map(([t, l]) => ({ trim: t, n: l.length, mid: rnd(median(l.map(priceOf))), year: Math.trunc(median(l.map(i => a.year[i]))) }));
  const sites = [...group(recent, i => SITES[a.site[i]])].sort((p, r) => cmp(p[0], r[0])).map(([s, l]) => ({ site: s, n: l.length, mid: rnd(median(l.map(priceOf))) }));
  return { name: carName(text('make', i0), text('model', i0), q.trim), n: recent.length, mid: rnd(median(recent.map(priceOf))), km: km1000(median(recent.map(kmOf))), loss: k.loss ?? null, sold_in: k.sold_in ?? null, sold_n: k.sold_n ?? null, err: k.err ?? null,
    years, trims, sites, trend: trend(all.filter(i => a.site[i] === 0 && a.days[i] <= 400)) };
}
/* the asking level by month with version, year and mileage kept equal. QatarSale only: it also keeps its sold ads. */
function trend(t) {
  if (t.length < 90) return [];
  const a = D.a, count = new Map(), at = new Map(), place = k => { if (!at.has(k)) at.set(k, at.size); return at.get(k); };
  for (const i of t) count.set(a.tk.code[i], (count.get(a.tk.code[i]) || 0) + 1);
  const rows = t.map(i => [place('y' + a.year[i]), place('t' + (count.get(a.tk.code[i]) >= 5 ? a.tk.code[i] : 'other'))]), n = at.size + 1, km = n - 1;
  const A = Array.from({ length: n }, () => new Float64Array(n + 1));       // least squares; columns that repeat another one are left at 0
  t.forEach((i, r) => { const x = [[rows[r][0], 1], [rows[r][1], 1], [km, a.km[i] / 1e5]]; for (const [p, v] of x) { for (const [c, w] of x) A[p][c] += v * w; A[p][n] += v * D.y[i]; } });
  const size = A.map((r, i) => r[i]), b = new Float64Array(n), done = [];
  for (let c = 0; c < n; c++) {
    if (A[c][c] <= 1e-9 * Math.max(size[c], 1e-12)) continue;
    done.push(c);
    for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c] / A[c][c]; if (f) for (let j = 0; j <= n; j++) A[r][j] -= f * A[c][j]; }
  }
  for (const c of done) b[c] = A[c][n] / A[c][c];
  const months = new Map(), last = Date.parse(D.now + 'T00:00:00Z');
  t.forEach((i, r) => { const e = D.y[i] - b[rows[r][0]] - b[rows[r][1]] - b[km] * a.km[i] / 1e5; if (Math.abs(e) >= 0.6) return; const m = new Date(last - a.days[i] * 864e5).toISOString().slice(0, 7); if (!months.has(m)) months.set(m, []); months.get(m).push(e); });
  const m = [...months].sort((p, r) => cmp(p[0], r[0])).filter(x => x[1].length >= 5).slice(-12).map(([k, l]) => [k, median(l), l.length]);
  if (m.length < 5) return [];
  const mean = m.reduce((s, x) => s + x[1], 0) / m.length;
  return m.map(([k, v, n]) => ({ month: k, index: 100 * Math.exp(v - mean), n }));
}

/* ------------------------------------------------------------ the adviser (car_advice_v7.py) */
const THOUSAND = String.raw`(?:k|الف|الاف|thousand|ك|m|mil|million|مليون)(?!\w)`, AMOUNT = String.raw`(\d{1,3}(?:[ ,.]\d{3})+(?!\d)|\d+(?:\.\d+)?)`;
const FILLER = String.raw`(?<!\w)(?:i|want|need|a|an|the|car|cars|for|with|my|budget|is|good|best|which|what|can|buy|find|me|show|under|below|around|about|max|price|prices|how|much|have|please|something|any|used|of|in|goes|hello|hi|im|am|looking|look|no|not|more|than|less|or less|would|like|give|tell|should|suggest|recommend|buying|driving|it|on|at|by|cheap|cheapest|nice|to|get|from|between|سياره|سيارات|ابي|ابغي|اريد|عندي|معي|ميزانيه|ميزانيتي|حدود|تحت|بكم|كم|سعر|افضل|احسن|زينه|موتر)(?!\w)`;
function readAdvice(d) {
  const A = d.advice, obj = r => ({ n: r[0], mid: r[1], lo: r[2], hi: r[3], km: r[4] });
  const years = new Map(Object.entries(A.years).map(([ck, l]) => [ck, l.map(r => ({ year: r[0], ...obj(r.slice(1)) }))]));
  const trims = new Map(Object.entries(A.trims).map(([ck, l]) => [ck, l.map(r => ({ tk: r[0], year: r[1], ...obj(r.slice(2)) }))]));
  return { ...A, years, trims, names: new Map(A.names.map(([k, b, m]) => [k, [b, m]])) };
}
function understand(s) {
  const A = D.A, out = { budget: null, min_budget: null, min_year: null, year: null, max_km: null, body: null, origin: null, want: null, cars: [], unknown: [] };
  let t = sub(String.raw`\bيا\b`, ' ', sub(String.raw`\b(qar|qr|riyals?|rials?|ريال قطري|ريال|ر\.ق)\b`, ' ', digits(s)));
  const take = (p, fn) => { const m = search(p, t); if (m && fn(m) !== false) { t = t.slice(0, m.index) + ' ; ' + t.slice(m.index + m[0].length); return true; } return false; };
  const amount = (v, k) => { const x = Number(v.replace(/[ ,.](?=\d{3}(?!\d))/g, '')); return k && /^(m|مليون)/.test(k) ? (x < 100 ? x * 1000000 : x) : k && x < 5000 ? x * 1000 : x; };
  take('(?:under|below|less than|max(?:imum)?|up to|اقل من|تحت)? ?' + AMOUNT + ' ?(' + THOUSAND + String.raw`)? ?(?:km|kms|kilomet\w*|كم|كيلو\w*)(?!\w)`, m => { const v = amount(m[1], m[2]); out.max_km = Math.trunc(v < 1000 ? v * 1000 : v); });
  take(String.raw`(from|since|after|newer than|min(?:imum)?|فوق|من)? ?(?:year |model |موديل |سنه )?(?<![\d,.])((?:19[89]|20[0-3])\d)(?![\d,.]*\d)( ?(?:\+|or newer|and newer|or later|and up|and above|وفوق|او احدث|وما فوق))?`, m => { out[m[1] || m[3] ? 'min_year' : 'year'] = Number(m[2]); });
  const span = m => {
    let a = amount(m[1], m[2]), b = amount(m[3], m[4]);
    if (b < 1000 || (a < 1000 && b >= 5000)) { a = a < 1000 ? a * 1000 : a; b = b < 1000 ? b * 1000 : b; }
    if (!(b >= 3000 && b <= 20000000) || a >= b) return false;
    out.min_budget = Math.trunc(a); out.budget = Math.trunc(b);
  };
  if (!take(AMOUNT + ' ?(' + THOUSAND + ')? ?(?:-|–|to|and|الي|لين|و) ?' + AMOUNT + ' ?(' + THOUSAND + ')?', span)) {
    const pay = m => { out.budget = Math.trunc(amount(m[1], m[2])); };
    take(AMOUNT + ' ?(' + THOUSAND + ')', pay) || take(String.raw`(?<![\w.])(\d{1,3}(?:[ ,.]\d{3})+|\d{4,8})()(?!\w)`, m => { const v = amount(m[1], null); return v >= 3000 && v <= 20000000 ? pay(m) : false; })
      || take(String.raw`(?:budget|have|under|below|max|around|about|ميزانيه|ميزانيتي|عندي|معي|حدود|تحت|for)[^\d]{0,8}(\d{2,3})()(?!\w)`, m => { out.budget = Number(m[1]) * 1000; });
    const t0 = t.replace(/^[ ;.]+|[ ;.]+$/g, '');
    if (out.budget == null && /^\d{2,3}$/.test(t0)) { out.budget = Number(t0) * 1000; t = ''; }          // just "60"
  }
  let c = ` ${clean(t)} `;
  for (const w of Object.keys(A.body_words).sort((p, q) => len(q) - len(p))) if (R(word(clean(w))).test(c)) { out.body = A.body_words[w]; c = sub(word(clean(w)), ' ', c); break; }
  for (const [k, p] of Object.entries(A.want_words)) if (R(p).test(c)) { out.want = k; c = sub(p, ' ', c); break; }
  for (const [w, o] of Object.entries(A.origin_words)) if (R(word(w)).test(c)) { out.origin = o; c = sub(word(w), ' ', c); }
  c = sub(FILLER, ' ', c);
  let last = null; const cars = [];
  for (let part of c.replace(/\s+/g, ' ').split(R(String.raw`(?<!\w)(?:or|and|vs|versus|او|ولا)(?!\w)|[;,/+&]`))) {
    part = strip(part);
    if (len(part) < 2) continue;
    let rest = part; const found = [];
    for (const [n, b] of D.names.tree.map(b => [clean(b[0]), b[0]]).sort((p, q) => len(q[0]) - len(p[0]))) if (len(n) > 1 && rest.includes(n) && R(word(n)).test(rest)) { found.push(b); rest = sub(word(n), ' ', rest); }       // several brands without "or"
    if (found.length > 1) { cars.push(...found.map(b => [b, null, null])); continue; }
    let [b, m, v] = readName(part);
    if (!b && last) { [b, m, v] = readName(`${last} ${part}`); if (!m) b = null; }         // "Lexus LX or GX"
    if (b) { cars.push([b, m, v]); last = b; }
    else if (search(String.raw`\w{3,}`, part)) out.unknown.push(cut(part, 40));
  }
  const seen = new Set();
  out.cars = cars.filter(x => { const k = x.join('\n'); return !seen.has(k) && seen.add(k); }).slice(0, 6);
  return out;
}
const sum = (l, f) => l.reduce((s, x) => s + f(x), 0), classOf = (b, m) => `${brandKey(b)}|${classKey(b, m)}`;
function askedVersion(ck, q) {              // the version named in the question, when there are enough ads for it
  for (const [b, m, v] of q.cars) if (m && v && classOf(b, m) === ck && D.A.trims.has(ck)) {
    const want = modelKey(b, m, v);
    for (const [tk, l] of group(D.A.trims.get(ck), r => r.tk)) { const n = D.A.trim_names[tk]; if (n && modelKey(b, m, n) === want && sum(l, r => r.n) >= 5) return tk; }
  }
  return null;
}
function matching(q) {
  const A = D.A; let keys = [...A.names.keys()];
  if (q.cars.length) { const want = q.cars.map(([b, m]) => [brandKey(b), m ? classOf(b, m) : null]); keys = keys.filter(k => want.some(([b, c]) => c ? k === c : k.split('|')[0] === b)); }
  if (q.origin) { const ok = new Set(A.origin[q.origin].map(brandKey)); keys = keys.filter(k => ok.has(k.split('|')[0])); }
  if (q.body) keys = keys.filter(k => A.body[k] === q.body);
  return keys;
}
function usableYears(ck, q, least = 5) {
  const tk = askedVersion(ck, q), near = q.budget ? 1 : 0;
  return (tk ? D.A.trims.get(ck).filter(r => r.tk === tk) : D.A.years.get(ck) || []).filter(r => r.n >= (tk ? 3 : least) && (!q.min_year || r.year >= q.min_year) && (!q.year || Math.abs(r.year - q.year) <= near) && (!q.max_km || r.km <= q.max_km));
}
const withVersion = (model, trim) => alnum(trim) === alnum(model) ? model : alnum(trim).includes(alnum(model)) ? trim : `${model} ${trim}`;
function options(q) {                       // the newest usual year of each class that the money buys, the best version and what it is worth later
  const A = D.A, B = q.budget, floor = q.min_budget || B * (q.cars.some(c => c[1]) ? 0.35 : 0.72), out = [];
  for (const ck of matching(q)) {
    const y = usableYears(ck, q), at = new Map(y.map(r => [r.year, r]));
    const ok = y.filter(r => { const older = at.get(r.year - 1); return r.mid <= B * 1.03 && !(older && r.mid < older.mid * 0.8); });       // a year cheaper than the year before it is a sign of odd ads
    if (!ok.length) continue;
    const r = ok.at(-1);
    if (r.mid < floor) continue;
    const from = Math.min(...ok.filter(v => v.mid >= Math.max(floor, r.mid * 0.75)).map(v => v.year)), k = D.classes[ck] || {}, [make, cls] = A.names.get(ck), tk = askedVersion(ck, q);
    let trim = null;
    if (!tk) { const c = best((A.trims.get(ck) || []).filter(x => x.year === r.year && x.n >= 4 && x.mid <= B * 1.03), x => x.mid); if (c) trim = { name: A.trim_names[c.tk] ?? null, price: rndA(c.mid), n: c.n }; }
    const loss = k.loss || null, left = loss ? r.mid * (1 - loss) ** 3 : 0;
    out.push({ ck, make, model: tk ? withVersion(cls, A.trim_names[tk]) : cls, cls, body: A.body[ck] || '', year: r.year, from, price: rndA(r.mid), lo: rndA(r.lo), hi: rndA(r.hi), km: km1000(r.km), n: r.n, ads: A.n[ck] || 0, trim, loss, sold_in: k.sold_in ?? null, err: k.err ?? null,
      later: loss ? rndA(left) : null, cost: loss ? rndA(r.mid - left) : null });
  }
  return out;
}
function score(rows, want) {                // 0 to 100, compared with the other options for the same money
  if (!rows.length) return;
  const part = (f, low, unknown = 0.3) => {
    const v = rows.map(f), known = v.filter(x => x != null);
    if (known.length < 2) return v.map(x => x == null ? unknown : 0.5);
    const a = quantile(known, .05), b = quantile(known, .95), d = b > a ? b - a : 1;
    return v.map(x => { if (x == null) return unknown; const p = clip((x - a) / d, 0, 1); return low ? 1 - p : p; });
  };
  const parts = [part(r => r.year, false), part(r => Math.sqrt(r.km), true), part(r => r.loss, true), part(r => r.sold_in, true), part(r => Math.log(r.ads), false)], w = D.A.weights[want];
  rows.forEach((r, i) => { let s = 0; for (let j = 0; j < 5; j++) s += w[j] * parts[j][i]; r.score = pyRound(s * 100); r.parts = parts.map(p => p[i]); });
  rows.sort((p, q) => q.score - p.score);
}
function reasons(r, usualLoss, usualSold) { // good points and one weak point, always with the number behind it
  const good = [], bad = [], age = D.A.newest - r.year, p = r.parts;
  if (age <= 2) good.push([p[0] + .2, `Nearly new: ${r.year} for this money`]);
  else if (p[0] >= .65) good.push([p[0], `Newer than most cars at this price (${r.year})`]);
  else if (p[0] <= .3 && age >= 5) bad.push([1 - p[0], `Old for this money: ${r.year}`]);
  if (p[1] >= .65) good.push([p[1], r.km >= 1000 ? `${r.km <= 60000 ? 'Low mileage' : 'Driven less than most at this price'}, usually about ${money(r.km)} km` : 'Usually sold unused, at 0 km']);
  else if (p[1] <= .3 && r.km >= 80000) bad.push([1 - p[1], `High mileage, usually about ${money(r.km)} km`]);
  if (r.loss == null) bad.push([.35, 'Not enough older ones for sale to say how it keeps its value']);
  else if (r.loss <= usualLoss * .85) good.push([p[2] + .1, `Keeps its value: loses about ${pc(r.loss)} a year`]);
  else if (r.loss >= usualLoss * 1.2) bad.push([1 - p[2] + .1, `Loses value fast: about ${pc(r.loss)} a year`]);
  if (r.sold_in != null) {
    if (r.sold_in <= usualSold * .8) good.push([p[3], `Easy to sell again: half of the sold ads went within ${r.sold_in} days`]);
    else if (r.sold_in >= usualSold * 1.4) bad.push([1 - p[3], `Slow to sell again: half took more than ${r.sold_in} days`]);
  }
  if (r.ads >= 400) good.push([.45, `Plenty to choose from (${money(r.ads)} ads in a year)`]);
  else if (r.ads < 40) bad.push([.6, `Rare here: only ${r.ads} ads in a year, so finding a good one takes time`]);
  const order = (a, b) => b[0] - a[0] || byCode(b[1], a[1]);
  r.good = good.sort(order).slice(0, 3).map(x => x[1]); if (!r.good.length) r.good = ['A normal choice at this price, with no single strong point'];
  r.bad = bad.sort(order).slice(0, 1).map(x => x[1]); delete r.parts;
}
const an = who => (/^([AEIO]|MG)/.test(who) ? 'an ' : 'a ') + who, nameOf = r => `${r.make} ${r.model}`;
const least = (l, f) => best(l, x => -f(x));
function adviseBudget(q, want) {
  const rows = options(q), c = Object.values(D.classes), or = (l, x) => l.length ? l : [x], loss = median(or(c.map(x => x.loss).filter(Boolean), .12)), sold = median(or(c.map(x => x.sold_in).filter(x => x != null), 35));
  score(rows, want); rows.forEach(r => reasons(r, loss, sold));
  const picks = [], per = {}, brands = new Set(rows.map(r => r.make)).size, say = [];
  for (const r of rows) {
    if ((brands > 3 && (per[r.make] || 0) >= 2) || (r.ads < 25 && rows.length > 8)) continue;          // a rare car is no safe advice
    per[r.make] = (per[r.make] || 0) + 1; picks.push(r);
    if (picks.length === 6) break;
  }
  if (rows.length) {
    const top = picks[0], solid = rows.filter(r => r.ads >= 40), keep = least(solid.filter(r => r.loss), r => r.loss);
    let newest = null;
    for (const r of solid.length ? solid : rows) if (!newest || r.year > newest.year || (r.year === newest.year && (r.km < newest.km || (r.km === newest.km && r.ads > newest.ads)))) newest = r;
    say.push(`For ${money(q.budget)} QAR my first choice is a ${top.year} ${nameOf(top)}${top.trim && alnum(top.trim.name) !== alnum(top.model) ? ' ' + top.trim.name : ''}. It usually asks about ${money((top.trim || top).price)} QAR.`);
    if (newest.ck !== top.ck && newest.year > top.year) say.push(`The newest one you can get is a ${newest.year} ${nameOf(newest)}, about ${money(newest.price)} QAR.`);
    if (keep && keep.ck !== top.ck) say.push(`The ${keep.year} ${nameOf(keep)} keeps its value best: about ${pc(keep.loss)} a year.`);
    const cost = rows.filter(r => r.cost);
    if (cost.length >= 5) { const a = least(cost, r => r.cost / r.price), b = best(cost, r => r.cost / r.price); say.push(`Choose with care: after 3 years ${an(nameOf(b))} would lose about ${money(b.cost)} QAR, ${an(nameOf(a))} only ${money(a.cost)}.`); }
  }
  return { rows, picks, text: say };
}
const LADDER = [20000, 30000, 50000, 75000, 100000, 150000, 200000, 300000, 500000, 1000000, 2000000];
function guide(q) {                         // no budget: what each class costs, by year
  const A = D.A, rows = [], say = [], ladder = [];
  for (const ck of matching(q)) {
    const y = usableYears(ck, q, 3), k = D.classes[ck] || {}, [make, cls] = A.names.get(ck);
    if (!y.length || (A.n[ck] || 0) < 5) continue;
    const tk = askedVersion(ck, q), mids = y.map(r => r.mid);
    rows.push({ ck, make, model: tk ? withVersion(cls, A.trim_names[tk]) : cls, cls, body: A.body[ck] || '', ads: tk ? sum(y, r => r.n) : A.n[ck], loss: k.loss ?? null, sold_in: k.sold_in ?? null, low: rndA(Math.min(...mids)), high: rndA(Math.max(...mids)), year_lo: y[0].year, year_hi: y.at(-1).year,
      years: Object.fromEntries(y.map(r => [r.year, { mid: rndA(r.mid), lo: rndA(r.lo), hi: rndA(r.hi), n: r.n, km: km1000(r.km) }])) });
  }
  rows.sort((p, r) => r.ads - p.ads);
  if (rows.length >= 2) for (const B of LADDER) { const o = options({ ...q, budget: B, min_budget: null }).filter(r => r.ads >= 15); score(o, 'best'); if (o.length) ladder.push({ budget: B, cars: o.slice(0, 4).map(r => ({ make: r.make, model: r.model, year: r.year, price: r.price })) }); }
  if (rows.length) {
    const from = A.newest - 5, recent5 = [], one = q.cars.length === 1, who = one ? q.cars[0][0] : 'these cars', many = who === 'these cars', big0 = rows.filter(r => r.ads >= 40), big = big0.length ? big0 : rows;
    for (const r of rows) for (const [y, v] of Object.entries(r.years)) if (y >= from) for (let i = 0; i < v.n; i++) recent5.push(v.mid);
    if (recent5.length >= 20) say.push(`${many ? 'For ' + who : an(who).startsWith('a ') ? 'A ' + who : 'An ' + who} of the last 5 years${many ? ', sellers' : ''} usually ${many ? 'ask' : 'asks'} ${money(rndA(quantile(recent5, .25)))} to ${money(rndA(quantile(recent5, .75)))} QAR.`);
    say.push(`This comes from ${money(sum(rows, r => r.ads))} ads of the last 12 months, ${rows.length} class${rows.length !== 1 ? 'es' : ''}.`);
    say.push(`Most common: ${rows.slice(0, 3).map(r => one ? r.model : nameOf(r)).join(', ')}.`);
    const low = least(big.flatMap(r => Object.entries(r.years).filter(([y]) => y >= from).map(([y, v]) => [r, v.mid, y])), x => x[1]);
    if (low) say.push(`The cheapest way into a car of the last 5 years is a ${low[2]} ${nameOf(low[0])}, about ${money(low[1])} QAR.`);
    const kept = big.filter(r => r.loss).sort((p, r) => p.loss - r.loss), fast = big.filter(r => r.sold_in != null).sort((p, r) => p.sold_in - r.sold_in);
    if (kept.length >= 2) say.push(`Keeps its value best: ${nameOf(kept[0])} (${pc(kept[0].loss)} a year). Loses it fastest: ${nameOf(kept.at(-1))} (${pc(kept.at(-1).loss)} a year).`);
    if (fast.length >= 2) say.push(`Easiest to sell again: ${nameOf(fast[0])}, half of the sold ads went within ${fast[0].sold_in} days.`);
  }
  return { rows, text: say, ladder };
}
function detail(q, ck) {                    // one class: years, versions, the biggest price step and what the budget buys
  const A = D.A, y = usableYears(ck, q, 3).slice().reverse();
  if (!y.length) return null;
  const [make, model] = A.names.get(ck), asked = askedVersion(ck, q), who = `${make} ${asked ? withVersion(model, A.trim_names[asked]) : model}`, k = D.classes[ck] || {}, B = q.budget, say = [], ys = new Set(y.map(r => r.year));
  const years = y.map(r => ({ year: r.year, mid: rndA(r.mid), lo: rndA(r.lo), hi: rndA(r.hi), km: km1000(r.km), n: r.n, ok: !!(B && r.mid <= B * 1.03) })), versions = [];
  for (const [tk, l] of group((A.trims.get(ck) || []).filter(r => ys.has(r.year)), r => r.tk)) {
    const g = l.filter(r => r.n >= 2), n = sum(g, r => r.n), b = B ? g.filter(r => r.mid <= B * 1.03 && r.n >= 3).at(-1) : null;
    if (n >= 6) versions.push({ trim: A.trim_names[tk] ?? null, n, years: Object.fromEntries(g.map(r => [r.year, { mid: rndA(r.mid), n: r.n }])), best: b ? { year: b.year, mid: rndA(b.mid), km: km1000(b.km) } : null });
  }
  versions.sort((p, r) => r.n - p.n); versions.splice(14);
  const low = least(years, r => r.mid), a = years[0], b = years.at(-1);
  if (B) {
    const t = years.find(r => r.ok && r.n >= 5);
    if (t) {
      say.push(`With ${money(B)} QAR you can usually get ${an(who)} from ${t.year} or older. A ${t.year} asks about ${money(t.mid)} QAR with ${money(t.km)} km.`);
      let v = null; for (const x of versions) if (x.best && (!v || x.best.year > v.best.year || (x.best.year === v.best.year && x.best.mid > v.best.mid))) v = x;
      if (v && !asked && v.best.year > t.year && v.n >= 15) say.push(`The newest version for your money is the ${v.trim}: ${v.best.year}, about ${money(v.best.mid)} QAR.`);
    } else say.push(`${money(B)} QAR is usually not enough for ${an(who)}${q.min_year || q.max_km || q.year ? ' with your other wishes' : ''}. The cheapest usual year is ${low.year}, about ${money(low.mid)} QAR.`);
  } else if (years.length === 1) say.push(`Half of the ${a.year} ${who} ads ask ${money(a.lo)} to ${money(a.hi)} QAR. The middle price is ${money(a.mid)} QAR, with about ${money(a.km)} km.`);
  else say.push(`The ${who} usually asks from ${money(low.mid)} QAR to ${money(Math.max(...years.map(r => r.mid)))} QAR, depending on the year (${b.year} to ${a.year}).`);
  const m = new Map(years.filter(r => r.n >= 8).map(r => [r.year, r])), steps = [];
  for (const [i, r] of m) { const o = m.get(i - 1); if (o && i >= A.newest - 12 && r.mid > o.mid) steps.push([1 - o.mid / r.mid, i]); }
  if (steps.length >= 3) {
    const [s, i] = steps.sort((p, r) => r[0] - p[0] || r[1] - p[1])[0];
    if (s >= .12) say.push(`Biggest price step: a ${i - 1} costs about ${money(m.get(i).mid - m.get(i - 1).mid)} QAR less than a ${i} (${pc(s)}). Often this is where the shape or engine changed, so ${i - 1} is the year to look at if you do not need the newer one.`);
  }
  if (k.loss) say.push(`It loses about ${pc(k.loss)} a year` + (k.sold_in != null ? `, and half of the sold ads went within ${k.sold_in} days.` : '.'));
  const known = years.find(r => r.n >= 8 && r.km >= 30000);
  if (k.km50 && known) say.push(`Mileage matters: 50,000 km more takes about ${money(rndA(known.mid * k.km50))} QAR off a ${known.year}.`);
  return { make, model, who, asked: asked ? A.trim_names[asked] : null, years, versions, text: say, ads: A.n[ck], loss: k.loss ?? null, sold_in: k.sold_in ?? null };
}
function budget(p) {
  const A = D.A, typed = cut(strip(String(p.text || '')), 300), q = understand(typed);
  for (const k of ['budget', 'min_year', 'max_km']) if (number(p[k])) q[k] = number(p[k]);
  if (p.body) q.body = p.body;
  if (p.make) { const r = resolve(p.make, p.model || '', ''); q.cars = [[r.b || p.make, p.model ? r.c : null, null]]; q.unknown = []; }
  const want = own(A.wants, p.want) ? p.want : q.want || 'best';
  if (q.budget && q.budget < 3000) throw new Tell('That budget is too low. Write it in QAR, for example 60,000 or 60k.');
  const said = [q.budget ? q.min_budget ? `${money(q.min_budget)} to ${money(q.budget)} QAR` : `Budget ${money(q.budget)} QAR` : null, ...q.cars.map(([b, m, v]) => [b, v ? withVersion(m, v) : m].filter(Boolean).join(' ')),
    q.origin && q.origin[0].toUpperCase() + q.origin.slice(1), q.body, q.min_year ? `${q.min_year} or newer` : null, q.year ? String(q.year) : null, q.max_km ? `Up to ${money(q.max_km)} km` : null, want !== 'best' ? A.wants[want] : null].filter(Boolean);
  const out = { said, unknown: q.unknown, want, budget: q.budget, newest: A.newest };
  if (!said.length) throw new Tell(typed ? 'I did not understand that. Try a budget (60k), a brand (Toyota), a car (Patrol 2020), or a mix: SUV under 80k.' : 'Write a budget, a brand or a car first.');
  if (q.cars.length === 1 && q.cars[0][1]) {
    const [b, m] = q.cars[0], ck = classOf(b, m);
    if (!A.names.has(ck)) throw new Tell(`There are not enough ads for the ${b} ${m} in the last 12 months.`);
    const d = detail(q, ck);
    if (!d) throw new Tell('There are not enough ads for that car with these limits. Try another year or a higher mileage.');
    return { ...out, mode: 'car', ...d };
  }
  if (q.budget) {
    const r = adviseBudget(q, want);
    if (!r.rows.length) { const low = Math.min(...guide({ ...q, budget: null }).rows.map(x => x.low)); throw new Tell('Nothing usual fits all of that.' + (low > q.budget && low < Infinity ? ` The cheapest usual price that fits is about ${money(low)} QAR.` : '') + ' Try a different budget or fewer limits.'); }
    return { ...out, mode: 'budget', ...r };
  }
  const g = guide(q);
  if (!g.rows.length) throw new Tell('There are not enough ads for that in the last 12 months. Try fewer limits.');
  return { ...out, mode: 'guide', ...g };
}

/* ------------------------------------------------------------ your saved cars. store: { list(), put(car), remove(id) } on the phone */
let store = null;
const stamp = () => { const d = new Date(), p = x => String(x).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`; };
async function listCars() {
  const rows = (await store.list()).sort((p, q) => cmp(q.created_at, p.created_at)).map(r => {
    r = { ...r, condition: r.condition || [], checklist: r.checklist || [] };
    try { const c = check(r, true); r.now = Object.fromEntries(['fair', 'low', 'high', 'min', 'max', 'verdict', 'words', 'tone', 'level', 'ratio', 'name'].map(k => [k, c[k] ?? null])); }
    catch (e) { if (!(e instanceof Tell)) throw e; r.now = { fair: null, words: 'Cannot check', tone: 'unsure', error: e.message, name: carName(r.make, r.model, r.trim) }; }
    const at = r.url ? rowOf(r.url) : -1;
    if (at >= 0) r.ad = { price: D.a.price[at], sold: !!D.a.sold[at] };           // the same ad in the newest data
    return r;
  });
  return { rows };
}
async function saveCar(p) {
  const c = readCar(p), r = check(p, true), now = stamp(), same = (await store.list()).find(x => ['source', 'make', 'model', 'trim', 'year', 'mileage', 'url'].every(k => (x[k] || '') === (c[k] || '')));
  const car = same ? { ...same, updated_at: now, price: c.price, notes: c.notes || same.notes, condition: c.condition, fair: r.fair, verdict: r.words }
    : { id: now + '-' + Math.random().toString(36).slice(2, 8), created_at: now, updated_at: now, source: c.source, make: c.make, model: c.model, trim: c.trim, year: c.year, mileage: c.mileage, price: c.price, url: c.url, notes: c.notes, status: 'Watching', condition: c.condition, checklist: [], offer: null, fair: r.fair, verdict: r.words };
  await store.put(car);
  return { id: car.id, updated: !!same };
}
async function editCar(p) {
  if (p.delete) { await store.remove(p.id); return { ok: true }; }
  const car = (await store.list()).find(x => x.id === p.id);
  if (!car) return { ok: false };
  if (STATUS.includes(p.status)) car.status = p.status;
  if ('notes' in p) car.notes = cut(str(p.notes), 1000);
  if ('checklist' in p) car.checklist = (p.checklist || []).map(x => cut(String(x), 80)).slice(0, 40);
  if ('offer' in p) car.offer = number(p.offer);
  car.updated_at = stamp();
  await store.put(car);
  return { ok: true };
}

function start() {
  const now = new Date(), made = new Date(D.now + 'T00:00:00'), tree = {};
  for (const [b, cs] of D.names.tree) { tree[b] = {}; for (const [c, ms] of cs) tree[b][c] = ms; }
  return { ...D.start, tree, asof: D.now, age: Math.max(0, Math.floor((now - made) / 864e5)), this_year: now.getFullYear() };
}
let turn = Promise.resolve();
const oneByOne = fn => p => { const r = turn.then(() => fn(p)); turn = r.catch(() => {}); return r; };      // two quick changes must not overwrite each other
const DOORS = { start, deals, budget, market, cars: listCars, check: p => check(p), read: readAd, save: oneByOne(saveCar), edit: oneByOne(editCar) };
/* the same questions the pages ask the Mac: "deals?days=30", or a name with an object */
async function api(name, body) {
  const [door, q] = name.split('?');
  try { return await DOORS[door](body || Object.fromEntries(new URLSearchParams(q || ''))); }
  catch (e) { if (e instanceof Tell) throw e; console.error(e); throw new Error('Something went wrong: ' + e.message); }
}
const out = { load, api, setStore: s => { store = s; }, info: () => D && { now: D.now, n: D.n, saved: D.saved }, Tell, test: { url: i => url(i), rowOf, n: () => D.n, readName, understand } };
if (typeof module !== 'undefined' && module.exports) module.exports = out; else root.Bikam = out;
})(typeof self !== 'undefined' ? self : globalThis);
