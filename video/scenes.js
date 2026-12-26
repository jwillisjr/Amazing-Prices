// Amazing Prices montage. Pure function of time: draw(t) paints the frame at t seconds.
const W = 1080, H = 1920, B = 32 / 60; // one beat = 0.533s (112.5 BPM)
const cv = document.getElementById('c'), g = cv.getContext('2d', { willReadFrequently: true });
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const b1 = mk(W / 4, H / 4), b2 = mk(W / 4, H / 4);
const { sin, cos, PI, abs, min, max, floor, pow, hypot, exp, sqrt } = Math, TAU = PI * 2;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const out = x => 1 - pow(1 - clamp(x), 4), io = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const back = x => { x = clamp(x) - 1; return 1 + 2.4 * x * x * x + 1.4 * x * x; };
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const h2 = (x, y) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5453; return s - floor(s); };
const noise = (x, y) => { const a = floor(x), b = floor(y), u = io(x - a), v = io(y - b); return lerp(lerp(h2(a, b), h2(a + 1, b), u), lerp(h2(a, b + 1), h2(a + 1, b + 1), u), v); };
const col = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k) | 0);
const WHITE = [240, 243, 246], GREY = [130, 138, 146];
const cache = {}, once = (k, f) => cache[k] || (cache[k] = f());

function txt(s, x, y, size, c, o = {}) {
  g.font = `${o.w || 500} ${size}px ${o.f || '"JetBrains Mono"'}`; g.textAlign = o.a || 'left';
  g.textBaseline = o.b || 'alphabetic'; g.fillStyle = c; g.fillText(s, x, y);
}
function line(pts, c, w = 1) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }
function glow(x, y, r, c, a = 1) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col(c, a)); q.addColorStop(.35, col(c, a * .3)); q.addColorStop(1, col(c, 0)); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
function cam(cx, cy, dist, f, rx, ry) {
  const cX = cos(rx), sX = sin(rx), cY = cos(ry), sY = sin(ry);
  return (x, y, z) => { const x1 = x * cY + z * sY, z1 = z * cY - x * sY, y1 = y * cX - z1 * sX, z2 = y * sX + z1 * cX + dist; const k = f / max(z2, 1); return [cx + x1 * k, cy + y1 * k, k, z2]; };
}
function tag(s, x, y, c, solid, size = 20) {
  g.font = `700 ${size}px "JetBrains Mono"`; const w = g.measureText(s).width + 24, h = size + 18;
  g.fillStyle = solid ? col(c) : 'rgba(5,6,8,.86)'; g.fillRect(x, y, w, h);
  g.strokeStyle = col(c, .8); g.lineWidth = 1.5; g.strokeRect(x, y, w, h);
  txt(s, x + 12, y + size + 6, size, solid ? '#08090b' : col(c), { w: 700 }); return w;
}
function bloom(a = .75) {
  const p = b1.getContext('2d'), q = b2.getContext('2d');
  p.globalCompositeOperation = 'copy'; p.drawImage(cv, 0, 0, W / 4, H / 4);
  q.globalCompositeOperation = 'copy'; q.filter = 'blur(5px)'; q.drawImage(b1, 0, 0);
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.drawImage(b2, 0, 0, W, H);
  q.filter = 'blur(20px)'; q.drawImage(b1, 0, 0); g.globalAlpha = a * .8; g.drawImage(b2, 0, 0, W, H); g.restore();
}

// ---------- dashboard widgets ----------
const ITEMS = ['headphones', 'air_fryer', 'sneakers', 'desk_lamp', 'backpack', 'smart_tv', 'blender', 'keyboard', 'coffee_maker', 'office_chair', 'e_reader', 'robot_vac', 'water_bottle', 'jacket', 'monitor', 'drill_set'];
const CODE = ['for item in catalog.stream():', '    offers = scan(item, stores)', '    low = min(offers, key=price)', '    if low.price < item.target:', '        alert(item, low)', '', 'def score(offer):', '    drop = 1 - offer.now / offer.was', '    return drop * offer.trust', '', 'history = track(item, days=90)', 'trend = slope(history[-14:])', 'if trend < 0: wait(item)', 'else: buy(item, low.store)', '', 'match = barcode.lookup(sku)', 'assert match.same_product', 'best = rank(offers)[0]', 'publish(best)'];
const price = (i, s = 0) => (9 + h2(i, s) * 290).toFixed(2);
const KIND = {
  code(x, y, w, h, P, u, s) {
    const n = floor(h / 23), off = floor(s * 5 + u * 9); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    for (let i = 0; i < n; i++) { const l = CODE[(off + i) % CODE.length], last = i == n - 1; if (last) { g.fillStyle = col(P.a, .22); g.fillRect(x, y + i * 23, w, 23); }
      txt(last ? l.slice(0, floor((u * 40) % 34)) + '█' : l, x + 6, y + i * 23 + 17, 15, last ? col(P.a) : col(i % 4 == 2 ? P.b : GREY, .85)); } g.restore();
  },
  bars(x, y, w, h, P, u, s) { const n = floor(h / 24); for (let i = 0; i < n; i++) { const v = h2(i, s) * .8 + .2, k = v * out(u * 2.6 - i * .06); txt(ITEMS[(i + s) % 16].slice(0, 9), x, y + i * 24 + 16, 14, col(GREY)); g.fillStyle = col(P.a, .15); g.fillRect(x + 92, y + i * 24 + 5, w - 92, 11); g.fillStyle = col(i % 3 == 1 ? P.b : P.a); g.fillRect(x + 92, y + i * 24 + 5, (w - 92) * k, 11); } },
  wave(x, y, w, h, P, u, s) { for (let j = 0; j < 3; j++) { const p = []; for (let i = 0; i <= 60; i++) p.push([x + w * i / 60, y + h * (.25 + j * .25) + (noise(i * .22 + u * 9, s + j * 9) - .5) * h * .5]); line(p, col([P.a, P.b, WHITE][j], .9), 2); } },
  matrix(x, y, w, h, P, u, s) { const c = 17, nx = floor(w / c), ny = floor(h / c); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const v = h2(i + floor(u * 14 + h2(j, i) * 6), j + s); g.fillStyle = v > .84 ? col(P.a) : v > .72 ? col(P.b, .8) : col(GREY, .1 + v * .25); g.fillRect(x + i * c, y + j * c, c - 4, c - 4); } },
  table(x, y, w, h, P, u, s) { const n = floor(h / 24), hi = floor(u * 12) % n; for (let i = 0; i < n; i++) { const r = i + s * 3; if (i == hi) { g.fillStyle = col(P.a, .25); g.fillRect(x, y + i * 24, w, 23); } txt(ITEMS[r % 16].slice(0, 10), x + 4, y + i * 24 + 17, 15, col(i == hi ? WHITE : GREY)); txt(price(r, floor(u * 10 + h2(r, 1) * 9)), x + w - 4, y + i * 24 + 17, 15, col(i % 3 ? WHITE : P.a), { a: 'right' }); } },
  hist(x, y, w, h, P, u, s) { const n = floor(w / 9); for (let i = 0; i < n; i++) { const v = exp(-pow((i / n - .5) * 3.4, 2)) * .75 + noise(i * .6 + u * 5, s) * .28; g.fillStyle = col(i > n * .62 ? P.b : P.a, .85); g.fillRect(x + i * 9, y + h, 6, -h * v * out(u * 4)); } },
  candles(x, y, w, h, P, u, s) { const n = floor(w / 15); let v = .3; for (let i = 0; i < n; i++) { const o = noise(i * .3 + floor(u * 8) * .3, s) * .7 + .1, c = noise((i + 1) * .3 + floor(u * 8) * .3, s) * .7 + .1, C = col(c > o ? P.b : P.a); g.fillStyle = C; g.fillRect(x + i * 15 + 5, y + h * (min(o, c) - .06), 1.5, h * (abs(o - c) + .12)); g.fillRect(x + i * 15 + 1, y + h * min(o, c), 10, max(3, h * abs(o - c))); } },
  orbit(x, y, w, h, P, u, s) { const q = cam(x + w / 2, y + h / 2, 5, min(w, h) * 1.9, .5, u * 1.8 + s); g.lineWidth = 1; for (let i = 0; i < 9; i++) { const p = [], a = i / 9 * PI; for (let j = 0; j <= 40; j++) { const b = j / 40 * TAU; p.push(q(cos(b) * cos(a), sin(b), cos(b) * sin(a))); } line(p, col(i % 3 ? P.a : P.b, .55)); } for (let i = 0; i < 20; i++) { const a = h2(i, s) * TAU, z = h2(s, i) * 2 - 1, r = sqrt(1 - z * z), p = q(cos(a) * r, z, sin(a) * r); g.fillStyle = col(WHITE); g.fillRect(p[0] - 2, p[1] - 2, 4, 4); } },
  num(x, y, w, h, P, u, s) { txt('$' + price(floor(u * 24), s), x, y + 46, 42, col(P.a), { w: 700 }); const p = []; for (let i = 0; i <= 40; i++) p.push([x + w * i / 40, y + h * (.45 + i / 40 * .35) + noise(i * .4 + u * 6, s) * h * .22]); line(p, col(P.b), 2.5); },
  dots(x, y, w, h, P, u, s) { for (let i = 0; i < 260; i++) { const a = h2(i, s), b = h2(s, i); g.fillStyle = col(i % 7 ? P.a : P.b, .3 + b * .7); g.fillRect(x + a * w, y + h * (1 - pow(a, 1.6) * .8 - (b - .5) * .3 * (1 + .3 * sin(u * 8 + i))) - 10, 3, 3); } },
};
const TITLES = { code: 'price_scan.py', bars: 'DROP BY ITEM', wave: 'DEMAND STREAM', matrix: 'STORE GRID', table: 'LIVE OFFERS', hist: 'PRICE SPREAD', candles: '90-DAY MOVES', orbit: 'STORE INDEX', num: 'LOW NOW', dots: 'WAIT / BUY' };
function panel(x, y, w, h, kind, P, u, s, n) {
  g.fillStyle = P.panel || 'rgba(8,10,13,.88)'; g.fillRect(x, y, w, h); g.strokeStyle = col(P.a, .28); g.lineWidth = 1; g.strokeRect(x + .5, y + .5, w, h);
  txt(String(n).padStart(2, '0') + ' ' + TITLES[kind], x + 12, y + 25, 15, col(P.ink || WHITE), { w: 700 }); g.fillStyle = col(P.a); g.fillRect(x + w - 20, y + 14, 8, 8);
  KIND[kind](x + 12, y + 40, w - 24, h - 54, P, u, s);
}
function hud(title, sub, P, u, rows, s) {
  const ink = P.ink || WHITE; g.fillStyle = P.panel || 'rgba(6,7,9,.85)'; g.fillRect(0, 0, W, 214);
  txt(title, 36, 92, 44, col(ink), { w: 800 }); txt(sub, 36, 126, 19, col(P.a), { w: 500 });
  const st = [['ITEMS', (48210 + floor(u * 5200)).toLocaleString('en-US')], ['STORES', '312'], ['SCAN', (240 + floor(noise(u * 12, s) * 40)) + ' ms'], ['MATCH', (.9 + noise(u * 8, s + 3) * .09).toFixed(2)]];
  st.forEach(([a, b], i) => { const x = 36 + i * 258; g.fillStyle = col(P.a, .35); g.fillRect(x, 146, 234, 2); txt(a, x, 172, 14, col(P.sub || GREY)); txt(b, x, 200, 24, col(i == 3 ? P.a : ink), { w: 700 }); });
  txt('SIMULATED DATA', W - 36, 92, 14, col(P.sub || GREY), { a: 'right' });
  const y0 = 1300, ph = (H - y0 - 24) / rows.length; let n = 1;
  rows.forEach((r, j) => { const tot = r.reduce((a, b) => a + (b[1] || 1), 0); let x = 24; r.forEach(([k, w = 1]) => { const pw = (W - 48) * w / tot; panel(x, y0 + j * ph, pw - 10, ph - 10, k, P, u, s * 7 + n, n++); x += pw; }); });
}

// ---------- mark: sale seal ----------
function seal(x, y, r, rot, fill, ink, a = 1) {
  g.save(); g.translate(x, y); g.globalAlpha = a; g.save(); g.rotate(rot); g.beginPath();
  for (let i = 0; i < 32; i++) { const q = i % 2 ? r * .8 : r, b = i / 32 * TAU; g.lineTo(cos(b) * q, sin(b) * q); }
  g.closePath(); g.lineJoin = 'round'; g.fillStyle = fill; g.fill(); g.restore();
  txt('$', 0, r * .06, r * 1.15, ink, { w: 900, a: 'center', b: 'middle', f: 'Inter' }); g.restore();
}

// ---------- scenes ----------
const HUES = [[70, 220, 190], [90, 190, 255], [255, 200, 70], [255, 90, 150], [160, 120, 255]];
const S = [];

S.push({ n: 4, P: { a: [70, 220, 190], b: [255, 200, 70] }, bg: '#050708', draw(u, p, P) { // feed trunks
  const k = floor(u / B + 1e-6), kb = u - k * B, L = once('hair', () => { const r = rng(4); return Array.from({ length: 900 }, () => [r(), r(), r(), r(), r()]); });
  L.forEach((l, i) => { const x = l[0] * 1200 - 60, y = 230 + l[1] * 330; g.strokeStyle = col(GREY, .1 + l[2] * .2); g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (l[3] - .5) * 170 + sin(u * 2 + i) * 10, y + 40 + l[4] * 90); g.stroke(); });
  for (let i = 0; i < 26; i++) txt('$' + price(i, floor(u * 6 + i)), h2(i, 2) * 1000, 260 + h2(i, 3) * 290, 15, col(WHITE, .55));
  for (let j = 0; j < 4; j++) { const bx = 27 + j * 262, act = .35 + .65 * exp(-kb * 3) * ((j + k) % 2) + .25; g.fillStyle = 'rgba(10,14,17,.92)'; g.fillRect(bx, 780, 240, 470); g.fillStyle = col(HUES[(j + k) % 5], act); g.fillRect(bx, 780, 240, 34); txt(['electronics', 'kitchen', 'footwear', 'outdoors'][j], bx + 12, 804, 18, '#06090b', { w: 700 });
    KIND.table(bx + 10, 830, 220, 200, { a: HUES[(j + k) % 5], b: P.b }, u, j + 3); KIND[['hist', 'dots', 'wave', 'matrix'][j]](bx + 12, 1050, 216, 180, { a: HUES[(j + k) % 5], b: P.b }, u + .4, j); }
  g.globalCompositeOperation = 'lighter';
  for (let j = 0; j < 5; j++) { const tx = 16 + j * 262, c = HUES[(j + k) % 5], r = rng(j + 9); for (let i = 0; i < 130; i++) { const sx = tx + (r() - .5) * 560, e = tx + (r() - .5) * 34, ph = r(), a = .1 + r() * .3; g.strokeStyle = col(r() > .3 ? c : WHITE, a * (.6 + 1.2 * exp(-kb * 4))); g.lineWidth = 1.2; g.beginPath(); g.moveTo(sx, 560); g.bezierCurveTo(sx, 690, e, 690, e, 800); g.lineTo(e + sin(i) * 6, 1250); g.stroke();
      const q = (ph + u * .9) % 1; if (i % 3 == 0) { const m = min(1, q * 2), x = q < .5 ? lerp(sx, e, io(m)) : e, y = 560 + q * 690; g.fillStyle = col(WHITE, .9); g.fillRect(x - 1.5, y - 6, 3, 12); } } }
  g.globalCompositeOperation = 'source-over';
  this.mark = () => { const R = [90, 170, 270, 390], a = k ? R[k - 1] : 0, r = lerp(a, R[k], back(kb / .3)); seal(540, 850, r, u * .5, 'rgba(246,249,250,.92)', '#07090b'); };
}, rows: [[['code', 1.3], ['bars'], ['table'], ['num']], [['wave', 1.4], ['matrix', 1.2], ['hist']]], t: 'PRICE ENGINE', s: 'every offer in, one answer out' });

S.push({ n: 1, P: { a: [255, 190, 90], b: [255, 80, 130] }, bg: '#0a0807', draw(u, p, P) { // terrain + beams
  const q = cam(540, 900, 9.5, 1250, -.62, .15 - p * .25), hgt = (x, z) => { let v = 0; [[-2, .3, 1.5], [0, -.6, 1.2], [1.9, .5, 1.7], [-.6, 1.5, 1]].forEach(([a, b, h]) => v += h * exp(-(pow(x - a, 2) + pow(z - b, 2)) * 1.5)); return v + noise(x * 1.4 + 9, z * 1.4 + 9) * .5; };
  g.globalCompositeOperation = 'lighter';
  for (let j = 0; j <= 64; j++) { const pt = [], z = -2.6 + j / 64 * 5.2; for (let i = 0; i <= 90; i++) { const x = -3.4 + i / 90 * 6.8, h = hgt(x, z); pt.push(q(x, 1.6 - h * (.6 + .4 * out(p * 3)), z)); } const c = mix([120, 70, 255], [60, 220, 140], j / 64); g.lineWidth = 1.3; for (let i = 0; i < 90; i++) { const m = clamp((1.6 - (pt[i][1] - 780) / 260)), hh = hgt(-3.4 + i / 90 * 6.8, z); g.strokeStyle = col(mix(c, hh > 1.1 ? [255, 230, 180] : P.a, clamp(hh)), .25 + hh * .4); g.beginPath(); g.moveTo(pt[i][0], pt[i][1]); g.lineTo(pt[i + 1][0], pt[i + 1][1]); g.stroke(); } }
  const src = [[540, 290], [220, 400], [860, 380]], tgt = [[-2, .3], [0, -.6], [1.9, .5], [-.6, 1.5]].map(([x, z]) => q(x, 1.6 - hgt(x, z), z));
  src.forEach((s, a) => { tgt.forEach((t, b) => { for (let i = 0; i < 16; i++) { const o = (i - 8) * 1.8; g.strokeStyle = col(HUES[(a * 2 + b) % 5], .3); g.lineWidth = 1.8; g.beginPath(); g.moveTo(s[0], s[1]); g.bezierCurveTo(s[0] + o * 5, s[1] + 190, t[0] + o * 3, t[1] - 240, t[0] + o * .5, t[1]); g.stroke(); } }); glow(s[0], s[1], 80, WHITE, .9); });
  tgt.forEach((t, i) => glow(t[0], t[1], 110 + 40 * exp(-u * 6), [P.a, P.b, WHITE, HUES[0]][i], .9)); g.globalCompositeOperation = 'source-over';
  src.forEach((s, i) => { g.strokeStyle = col(WHITE); g.lineWidth = 3; g.strokeRect(s[0] - 22, s[1] - 22, 44, 44); tag(['STORE A', 'STORE B', 'STORE C'][i], s[0] + 34, s[1] - 20, WHITE); });
}, rows: [[['bars'], ['hist'], ['orbit'], ['num']], [['candles', 1.6], ['table']]], t: 'LANDSCAPE OF OFFERS', s: 'peaks are overpriced / valleys are deals' });

S.push({ n: 1, P: { a: [255, 80, 190], b: [170, 110, 255] }, bg: '#0b0309', draw(u, p, P) { // pinched field
  const q = cam(540, 750, 5.2, 1500 + p * 260, .32, u * 1.1); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 150; i++) { const a = i / 150 * TAU, pt = []; for (let j = 0; j <= 48; j++) { const v = j / 48 * 2 - 1, r = .28 + 1.5 * pow(abs(v), 1.25) * sqrt(max(0, 1.12 - v * v * .55)), tw = a + v * 1.5; pt.push(q(cos(tw) * r, v * .98 + sin(a * 5 + u * 5) * .03, sin(tw) * r)); } line(pt, col(mix(P.a, P.b, (sin(a * 3) + 1) / 2), pt[24][3] > 5.2 ? .16 : .42), 1.4); }
  for (let j = 0; j < 26; j++) { const v = j / 25 * 2 - 1, r = .28 + 1.5 * pow(abs(v), 1.25) * sqrt(max(0, 1.12 - v * v * .55)), pt = []; for (let i = 0; i <= 80; i++) { const a = i / 80 * TAU; pt.push(q(cos(a) * r, v * .98, sin(a) * r)); } line(pt, col(P.a, .2), 1.2); }
  glow(540, 750, 330, P.a, .75); glow(540, 750, 110, WHITE, .9); g.globalCompositeOperation = 'source-over'; tag('DEMAND / PEAK', 90, 330, P.a); tag('PRICE FLOOR  →  0.31', 610, 1120, P.b); line([[540, 750], [700, 1120]], col(WHITE, .7), 1.5);
}, rows: [[['code', 1.6], ['table']], [['hist'], ['candles', 1.5], ['matrix']]], t: 'DEMAND FIELD', s: 'where shoppers and sellers meet' });

S.push({ n: 1, P: { a: [235, 70, 70], b: [200, 200, 205] }, bg: '#121213', draw(u, p) { // torus of words
  const q = cam(540, 800, 5.4, lerp(1560, 1250, io(p)), -.62, 0), R = 1.5, r0 = .66, it = [];
  for (let j = 0; j < 34; j++) { const b = j / 34 * TAU, n = 34; for (let i = 0; i < n; i++) { const a = i / n * TAU + (j % 2 ? 1 : -1) * u * .35 + j * .7, id = j * 41 + i, X = (R + r0 * cos(b)) * cos(a), Z = (R + r0 * cos(b)) * sin(a), Y = r0 * sin(b), nx = cos(b) * cos(a), ny = sin(b), nz = cos(b) * sin(a); const o = q(X, Y, Z), o2 = q(X + nx * .05, Y + ny * .05, Z + nz * .05); const t1 = q(X - sin(a) * .02, Y, Z + cos(a) * .02), t2 = q(X - sin(b) * cos(a) * .02, Y + cos(b) * .02, Z - sin(b) * sin(a) * .02); const f = o2[3] < o[3]; it.push([o, t1, t2, id, f]); } }
  it.sort((a, b) => b[0][3] - a[0][3]); g.font = '700 20px "JetBrains Mono"'; g.textAlign = 'center'; g.textBaseline = 'middle';
  it.forEach(([o, t1, t2, id, f]) => { if (!f) return; const h = h2(id, 5), s = .0052 / .02; let ax = (t1[0] - o[0]) * s, ay = (t1[1] - o[1]) * s, bx = (t2[0] - o[0]) * s, by = (t2[1] - o[1]) * s; if (ax < 0) { ax = -ax; ay = -ay; } if (by < 0) { bx = -bx; by = -by; } const lit = clamp((6.4 - o[3]) / 2.4); g.setTransform(ax, ay, bx, by, o[0], o[1]); if (h > .955) { g.fillStyle = col([240, 240, 242], .25 + lit * .7); g.fillRect(-92, -13, 184, 26); g.fillStyle = '#111'; } else { g.fillStyle = col([46, 46, 49], .95); g.fillRect(-92, -14, 184, 27); g.fillStyle = h < .13 ? col([255, 90, 85], .4 + lit * .6) : col([232, 232, 236], .22 + lit * .78); } g.fillText(ITEMS[id % 16].slice(0, 9) + ' ' + price(id), 0, 0, 178); });
  g.setTransform(1, 0, 0, 1, 0, 0); tag('SAME ITEM / 312 TAGS', 720, 1190, WHITE, true);
}, rows: [[['wave'], ['matrix', 1.3], ['orbit']], [['orbit'], ['table', 1.3], ['hist']]], t: 'CATALOG RING', s: 'one loop, every listing' });

S.push({ n: 2, bg: '#000', P: { a: [240, 240, 240], b: [150, 150, 150], panel: '#000' }, draw(u, p) { // seismic history, inverts on beat 2
  for (let i = 0; i < 260; i++) { const pt = [], s = i / 260; for (let j = 0; j <= 60; j++) { const y = 214 + j / 60 * 1080, k = j / 60, bend = pow(k, 3.2) * 560, x = 150 + bend + s * 520 * (1 - k * .45) + sin(k * 9 + u * 3 + s * 2) * 16; pt.push([x, y]); } const v = pow(abs(sin(s * 15 + noise(s * 7, 2) * 5)), 1.6); line(pt, `rgba(255,255,255,${.05 + v * .85})`, 1.7); }
  const D = once('grit', () => { const r = rng(8); return Array.from({ length: 5200 }, () => [r(), pow(r(), .6), r()]); });
  D.forEach(d => { const k = d[0], x = 150 + pow(k, 3.2) * 560 + sin(k * 9 + u * 3) * 16, z = 1 + d[2] * 6; g.fillStyle = `rgba(255,255,255,${.25 + d[2] * .7})`; g.beginPath(); g.arc(x * d[1] - 4 - (u * 14 * d[2]) % 12, 214 + k * 1080, z / 2, 0, TAU); g.fill(); });
  g.fillStyle = '#000'; g.fillRect(800, 214, 280, 1080); for (let j = 0; j < 44; j++) for (let i = 0; i < 9; i++) { const v = h2(i + floor(u * 10), j); if (v > .35) { g.fillStyle = `rgba(255,255,255,${v})`; g.fillRect(824 + i * 27, 240 + j * 23, v * 24, 8 + v * 8); } }
  [[520, 'WAS'], [830, 'NOW']].forEach(([y, s], i) => { line([[140, y], [800, y]], 'rgba(255,255,255,.8)', 1.5); tag(s + '  $' + ['129.00', '84.50'][i], 520, y - 19, WHITE, true, 24); });
}, rows: [[['code', 1.4], ['hist'], ['table']], [['candles', 1.4], ['dots'], ['bars']]], t: 'PRICE HISTORY', s: 'ninety days, one core sample', inv: 1 });

S.push({ n: 1, P: { a: [255, 170, 90], b: [255, 215, 90] }, bg: '#0d0704', draw(u, p, P) { // galaxy condenses into $
  const T = once('dollar', () => { const c = mk(300, 420), x = c.getContext('2d'); x.font = '900 400px Inter'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText('$', 150, 220); const d = x.getImageData(0, 0, 300, 420).data, r = rng(3), o = []; while (o.length < 11000) { const a = r() * 300 | 0, b = r() * 420 | 0; if (d[(b * 300 + a) * 4 + 3] > 128) { const th = r() * TAU, z = r() * 2 - 1, R = pow(r(), .5) * 2.6; o.push([(a - 150) / 150, (b - 215) / 150, (r() - .5) * .4, cos(th) * R * 1.2, z * R * .55 + sin(th * 2) * .5, sin(th) * R, r()]); } } return o; });
  const q = cam(540, 750, 5.4, 1750, .06, -.45 + u * 1.1); g.globalCompositeOperation = 'lighter'; glow(540, 750, 520, [190, 90, 40], .3);
  T.forEach((d, i) => { const k = io(p * 3.4 - d[6] * .7), o = q(lerp(d[3], d[0], k), lerp(d[4], d[1], k), lerp(d[5], d[2], k)); const blur = abs(o[3] - 5.4), s = 2 + blur * 3.2 * (d[6] > .85 ? 2 : .6); g.fillStyle = col(d[6] > .8 ? P.b : mix([200, 100, 70], P.a, k), clamp(.85 - blur * .3, .12, 1)); if (s > 5) { g.beginPath(); g.arc(o[0], o[1], s / 2, 0, TAU); g.fill(); } else g.fillRect(o[0], o[1], s, s); });
  [180, 250, 330].forEach((r, i) => { g.strokeStyle = col(P.b, .5 - i * .13); g.lineWidth = 1.5; g.beginPath(); g.arc(540, 750, r * (1 + .5 * out(p * 2)), 0, TAU); g.stroke(); }); g.globalCompositeOperation = 'source-over'; tag('SIGNAL / FOUND', 700, 330, P.b);
}, rows: [[['table'], ['bars', 1.2], ['orbit']], [['matrix', 1.6], ['hist'], ['num']]], t: 'SIGNAL IN THE NOISE', s: '11,000 points, one shape' });

S.push({ n: 1, P: { a: [255, 60, 140], b: [110, 220, 255] }, bg: '#06050f', draw(u, p, P) { // offer shelves, winning path
  const q = cam(540, 750, 5.4, 1500, .06, -.42 + p * .3), pick = [2, 3, 1, 4], step = floor(p * 5.2);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 7; r++) { const x = -2 + c * 1.12, y = -1.85 + r * .54, on = pick[c] == r && step > c, a = q(x, y, 0), b = q(x + .84, y, 0), d = q(x + .84, y + .42, 0), e = q(x, y + .42, 0); g.beginPath();[a, b, d, e].forEach((z, i) => i ? g.lineTo(z[0], z[1]) : g.moveTo(z[0], z[1])); g.closePath(); g.fillStyle = on ? col(P.a, .55) : 'rgba(22,22,44,.85)'; g.fill(); g.strokeStyle = on ? col(P.a) : col(P.b, .3); g.lineWidth = on ? 4 : 1.2; g.stroke(); g.setTransform((b[0] - a[0]) / 230, (b[1] - a[1]) / 230, 0, (e[1] - a[1]) / 115, a[0], a[1]); txt(ITEMS[(c * 7 + r) % 16], 12, 32, 21, col(WHITE), { w: 700 }); txt('$' + price(c * 7 + r), 12, 92, 30, on ? '#fff' : col(P.b, .75), { w: 700 }); g.setTransform(1, 0, 0, 1, 0, 0); }
  g.globalCompositeOperation = 'lighter'; for (let c = 0; c < 5; c++) for (let i = 0; i < 26; i++) { const pt = []; for (let j = 0; j <= 30; j++) { const y = -2.1 + j / 30 * 4.2; pt.push(q(-2.14 + c * 1.12 + (noise(j * .25 + u * 2, i + c * 40) - .5) * .32, y, .1)); } line(pt, col(c == step ? P.a : i % 3 ? [150, 170, 255] : WHITE, .22), 1.5); }
  const w = [[-2.14, .1]]; pick.forEach((r, c) => { w.push([-2 + c * 1.12, -1.64 + r * .54], [-1.16 + c * 1.12, -1.64 + r * .54]); }); const n = p * 1.15 * (w.length - 1), pt = []; w.forEach((v, i) => { if (i <= n) pt.push(q(v[0], v[1], -.05)); }); const i0 = min(w.length - 2, floor(n)), f = clamp(n - i0), e = q(lerp(w[i0][0], w[i0 + 1][0], f), lerp(w[i0][1], w[i0 + 1][1], f), -.05); pt.push(e); line(pt, col(P.a, .9), 7); line(pt, col(WHITE, .9), 2); glow(e[0], e[1], 120, P.a, 1); glow(e[0], e[1], 40, WHITE, 1); g.globalCompositeOperation = 'source-over';
}, rows: [[['bars'], ['wave', 1.2], ['matrix']], [['code', 1.5], ['num'], ['table']]], t: 'BEST PATH', s: 'compare / match / verify / pick' });

S.push({ n: 1, P: { a: [255, 55, 85], b: [235, 235, 240] }, bg: '#07060a', draw(u, p, P) { // store tree
  const q = cam(540, 760, 6, 1500, -.5, u * .7), root = [540, 320], hubs = [[250, 500], [540, 540], [830, 500]]; g.globalCompositeOperation = 'lighter'; hubs.forEach(h => { for (let i = 0; i < 10; i++) { g.strokeStyle = col(P.a, .4); g.lineWidth = 2; g.beginPath(); g.moveTo(root[0], root[1]); g.bezierCurveTo(root[0] + i, root[1] + 110, h[0] + (i - 5) * 5, h[1] - 120, h[0], h[1]); g.stroke(); } });
  for (let j = 1; j <= 8; j++) { const n = 9 + j * 7, r = j * .245; for (let i = 0; i < n; i++) { const a = i / n * TAU + j, o = q(cos(a) * r, .75 + sin(a * 3 + u * 6) * .04, sin(a) * r), id = j * 50 + i, H1 = hubs[o[0] < 420 ? 0 : o[0] > 660 ? 2 : 1], on = h2(id, floor(u * 7)) > .72; g.strokeStyle = col(P.a, on ? .6 : .13); g.lineWidth = on ? 2 : 1; g.beginPath(); g.moveTo(H1[0], H1[1]); g.lineTo(o[0], o[1]); g.stroke(); const s = 13 * o[2] / 250; g.fillStyle = on ? col(P.a) : col(P.b, .85); g.beginPath(); for (let k = 0; k < 6; k++) g.lineTo(o[0] + cos(k * PI / 3) * s, o[1] + sin(k * PI / 3) * s * .75); g.fill(); } }
  hubs.concat([root]).forEach(h => glow(h[0], h[1], 90, P.a, .8)); g.globalCompositeOperation = 'source-over'; tag('SCAN', 505, 290, P.a, true); ['PRICE', 'SHIPPING', 'TRUST'].forEach((s, i) => tag(s, hubs[i][0] - 55, hubs[i][1] - 20, P.b));
}, rows: [[['matrix', 1.6], ['bars'], ['num']], [['hist'], ['code', 1.4], ['orbit']]], t: 'STORE NETWORK', s: 'three checks on every shop' });

S.push({ n: 1, P: { a: [215, 222, 230], b: [110, 160, 200] }, bg: '#04060a', draw(u, p) { // point-cloud bar city
  const T = once('city', () => { const r = rng(12), o = []; for (let x = -5; x < 5; x++) for (let z = -5; z < 5; z++) { const h = .2 + pow(noise(x * .6 + 20, z * .6 + 8), 2.2) * 3.6 * exp(-(x * x + z * z) / 26) + r() * .35, d = []; for (let i = 0; i < 70 + h * 170; i++) d.push([r() * 5 | 0, r(), r() > .45 ? Math.round(r() * h * 10) / 10 / h : r(), r()]); o.push({ x: x * .56 + .28, z: z * .56 + .28, h, d }); } return o; });
  const ry = .5 + u * .65, q = cam(540, 860, 8, 1500 + p * 200, .42, ry), rise = .25 + .75 * out(p * 2.5), w = .21, Y = 1.1;
  T.map(t => [t, q(t.x, Y, t.z)[3]]).sort((a, b) => b[1] - a[1]).forEach(([t, dz]) => { const top = Y - t.h * rise, C = [[-w, -w], [w, -w], [w, w], [-w, w]].map(([a, b]) => [t.x + a, t.z + b]), al = clamp((11.5 - dz) / 4.5, .2, 1), tall = t.h > 1.5, c = tall ? [150, 210, 255] : WHITE;
    const quad = (v, f) => { g.beginPath(); v.forEach(z => g.lineTo(z[0], z[1])); g.closePath(); g.fillStyle = f; g.fill(); g.strokeStyle = col(c, al * .4); g.lineWidth = 1.2; g.stroke(); };
    const vis = []; for (let k = 0; k < 4; k++) { const A = C[k], D = C[(k + 1) % 4], v = [q(A[0], Y, A[1]), q(D[0], Y, D[1]), q(D[0], top, D[1]), q(A[0], top, A[1])]; const cr = (v[1][0] - v[0][0]) * (v[2][1] - v[0][1]) - (v[1][1] - v[0][1]) * (v[2][0] - v[0][0]); if (cr < 0) { vis[k] = 1; quad(v, 'rgb(7,11,17)'); } } quad(C.map(a => q(a[0], top, a[1])), 'rgb(18,26,36)');
    t.d.forEach(d => { let o; if (d[0] == 4) o = q(t.x + (d[1] - .5) * 2 * w, top, t.z + (d[3] - .5) * 2 * w); else { if (!vis[d[0]]) return; const A = C[d[0]], D = C[(d[0] + 1) % 4]; o = q(lerp(A[0], D[0], d[1]), Y - t.h * rise * d[2], lerp(A[1], D[1], d[1])); } g.fillStyle = col(c, al * (.35 + d[3] * .65)); const z = d[3] > .93 ? 4 : 2.3; g.fillRect(o[0], o[1], z, z); }); });
  g.globalCompositeOperation = 'source-over'; tag('TOWER = LIST PRICE', 60, 330, WHITE); tag('GROUND = DEAL', 750, 1200, [110, 180, 235]);
}, rows: [[['orbit'], ['code', 1.7], ['matrix']], [['dots'], ['wave', 1.4], ['hist']]], t: 'MARKET CITY', s: 'height is what they ask' });

S.push({ n: 1, P: { a: [70, 240, 90], b: [255, 85, 60] }, bg: '#020703', draw(u, p, P) { // barcode ring
  const cx = 330 - p * 60, cy = 755, rot = u * .55; g.save(); g.beginPath(); g.rect(0, 214, W, 1080); g.clip(); g.globalCompositeOperation = 'lighter'; const r = rng(31);
  for (let i = 0; i < 230; i++) { const a = r() * TAU + rot, b = r() * TAU + rot, R = 395; g.strokeStyle = col(r() > .85 ? WHITE : P.a, .2); g.lineWidth = 1.2; g.beginPath(); g.moveTo(cx + cos(a) * R, cy + sin(a) * R); g.quadraticCurveTo(cx, cy, cx + cos(b) * R, cy + sin(b) * R); g.stroke(); }
  for (let i = 0; i < 7; i++) { const a = h2(i, 1) * TAU + rot, b = a + 1 + h2(i, 2), c = [WHITE, P.a, P.b][i % 3], sw = clamp(p * 2.4 - i * .1); for (let k = 0; k < 14; k++) { g.strokeStyle = col(c, .35); g.lineWidth = 2; g.beginPath(); g.moveTo(cx + cos(a + k * .009) * 392, cy + sin(a + k * .009) * 392); const e = lerp(a, b, sw); g.quadraticCurveTo(cx + cos((a + e) / 2) * 150, cy + sin((a + e) / 2) * 150, cx + cos(e) * 392, cy + sin(e) * 392); g.stroke(); } }
  g.globalCompositeOperation = 'source-over'; g.save(); g.translate(cx, cy); g.rotate(rot); const N = 620; for (let i = 0; i < N; i++) { const v = h2(floor(i / 1.6), 77); if (v < .45) continue; g.save(); g.rotate(i / N * TAU); g.fillStyle = col(WHITE, .93); g.fillRect(405, -2, i % 62 < 4 ? 190 : 160, v > .8 ? 5 : 2.8); g.restore(); }
  for (let i = 0; i < 48; i++) { g.save(); g.rotate(i / 48 * TAU);  g.restore(); } for (let i = 0; i < 420; i++) { g.save(); g.rotate(i / 420 * TAU); const l = 25 + pow(noise(i * .09, 5 + u * 3), 2) * 420 * out(p * 3 + .3); g.fillStyle = col(l > 220 ? P.b : i % 5 ? P.a : WHITE, .75); g.fillRect(615, -1.3, l, 2.6); g.restore(); } g.restore();
  g.restore(); tag('SKU / MATCHED', 770, 330, P.a, true);
}, rows: [[['code'], ['matrix', 1.4], ['table']], [['bars'], ['wave'], ['candles', 1.3]]], t: 'BARCODE INDEX', s: 'same product, different sticker' });

S.push({ n: 1, P: { a: [120, 235, 130], b: [255, 120, 95] }, bg: '#050805', draw(u, p, P) { // nested orbit spheres
  g.save(); g.beginPath(); g.rect(0, 214, W, 1080); g.clip(); g.globalCompositeOperation = 'lighter'; [[540, 760, 1, 130], [170, 480, .42, 40], [930, 1010, .5, 46], [890, 450, .3, 30]].forEach(([x, y, s, n], b) => { const q = cam(x, y, 5, 2150 * s * (1 + p * .12), .3, u * (b % 2 ? -1.6 : 1) + b); for (let i = 0; i < n; i++) { const a = h2(i, b) * TAU, z = h2(b, i) * 2 - 1, k = sqrt(1 - z * z), N = [cos(a) * k, z, sin(a) * k], U = [-sin(a), 0, cos(a)], V = [N[1] * U[2] - 0, N[2] * U[0] - N[0] * U[2], -N[1] * U[0]], pt = []; for (let j = 0; j <= 56; j++) { const t = j / 56 * TAU, C = cos(t), Q = sin(t); pt.push(q(U[0] * C + V[0] * Q, V[1] * Q, U[2] * C + V[2] * Q)); } line(pt, col(i % 3 == 0 ? P.b : i % 7 == 0 ? WHITE : P.a, .34), 1.4); const m = q(U[0] * cos(u * 5 + i) + V[0] * sin(u * 5 + i), V[1] * sin(u * 5 + i), U[2] * cos(u * 5 + i) + V[2] * sin(u * 5 + i)); g.fillStyle = col(WHITE); g.fillRect(m[0] - 2, m[1] - 2, 4, 4); } });
  g.restore(); tag('RESTOCK', 100, 1180, P.b); tag('PRICE CHANGE', 700, 1190, P.a);
}, rows: [[['matrix'], ['orbit'], ['wave'], ['hist']], [['dots', 1.3], ['bars'], ['table']]], t: 'ALWAYS MOVING', s: 'prices in orbit' });

S.push({ n: 1, P: { a: [80, 245, 110], b: [255, 75, 60] }, bg: '#020603', draw(u, p, P) { // the drop
  const X = 90, Y = 280, w = 900, h = 940; for (let i = 0; i <= 8; i++) { line([[X, Y + h * i / 8], [X + w, Y + h * i / 8]], col(P.a, .13)); line([[X + w * i / 8, Y], [X + w * i / 8, Y + h]], col(P.a, .13)); }
  g.globalCompositeOperation = 'lighter'; const f = x => Y + 70 + (h - 170) * (1 - exp(-pow(x * 2.3, 2.1))), head = out(p * 1.7); for (let i = 0; i < 7000; i++) { const x = h2(i, 1); if (x > head) continue; const s = h2(i, 2) + h2(i, 3) + h2(i, 4) - 1.5, y = f(x) - abs(s) * 330 * (1 - x * .65) * (h2(i, 6) > .5 ? 1 : .4); g.fillStyle = col(mix(P.b, P.a, clamp(x * 1.8 - .25)), .35 + h2(i, 5) * .6); g.fillRect(X + x * w, y + sin(u * 9 + i) * 3, 3, 3); }
  const pt = []; for (let i = 0; i <= 80 * head; i++) pt.push([X + i / 80 * w, f(i / 80)]); const gr = g.createLinearGradient(X, 0, X + w, 0); gr.addColorStop(0, col(P.b)); gr.addColorStop(.6, col(P.a)); line(pt, gr, 8); const e = pt[pt.length - 1]; glow(e[0], e[1], 130, P.a, 1); g.globalCompositeOperation = 'source-over'; txt('$' + lerp(129, 49, 1 - exp(-pow(head * 2.3, 2.1))).toFixed(2), 985, 440, 112, col(head > .45 ? P.a : P.b), { w: 800, a: 'right' });
}, rows: [[['table', 1.2], ['matrix'], ['bars']], [['code', 1.5], ['candles', 1.2]]], t: 'THE DROP', s: 'red to green' });

S.push({ n: 3, P: { a: [255, 185, 120], b: [255, 225, 160] }, bg: '#0b0603', draw(u, p, P) { // everything converges, then collapses
  const k = io(u / (B * 1.15)), c = io((u - B * 2.1) / (B * .85)), al = pow(1 - c, 1.5); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 300; i++) { const s = i / 299 * 2 - 1, y0 = 755 + s * 470 * (1 - c), sq = lerp(.95, .012, k), pt = []; for (let j = 0; j <= 50; j++) { const v = j / 50 * 2 - 1, w = pow(abs(v), 1.5), e = lerp(sq, 1, io(w) * .98); pt.push([540 + v * 540 * (1 - c), 755 + (y0 - 755) * e + sin(v * 7 + i + u * 5) * 7 * abs(v) * (1 - c)]); } line(pt, col(mix(P.a, WHITE, h2(i, 1) * .5), (.1 + h2(i, 2) * .3) * al), 1.4); const q = (h2(i, 3) + u * 1.1) % 1, d = pt[floor(q * 50)]; g.fillStyle = col(WHITE, .9 * al); g.fillRect(d[0] - 2, d[1] - 2, 4, 4); }
  glow(540, 755, 1 + 260 * k * (1 - c * .75), P.a, .9); glow(540, 755, 70 + 30 * k - 65 * c, WHITE, 1); g.globalCompositeOperation = 'source-over'; if (k > .7 && c < .4) tag('LOWEST PRICE / FOUND', 372, 930, P.b, true, 25);
}, rows: [[['table'], ['bars'], ['orbit']], [['matrix', 1.6], ['hist'], ['num']]], t: 'ONE ANSWER', s: 'every offer collapses to the low' });

S.push({ n: 6, end: 1, P: { a: [255, 200, 70], b: [70, 220, 190] }, bg: '#08090c', draw(u, p, P) { // logo card
  g.globalCompositeOperation = 'lighter'; const e = out(u / 1.1); for (let i = 0; i < 1500; i++) { const a = h2(i, 1) * TAU, v = pow(h2(i, 2), .6), r = v * 1150 * e + u * 14 * v, f = clamp(1.25 - u * .55 - h2(i, 3) * .3, .07); g.save(); g.translate(540 + cos(a) * r, 755 + sin(a) * r); g.rotate(a); g.fillStyle = col([WHITE, ...HUES][i % 6], f); g.fillRect(0, -1.5, 4 + 70 * v * exp(-u * 4), 3); g.restore(); } g.globalCompositeOperation = 'source-over';
  this.mark = () => { const s = back(u / .45); seal(540, 720, 215 * s + 10 * exp(-((u / B) % 1) * 5) * (u > B ? 1 : 0), u * .22, col(P.a), '#0b0c0f');
    ['AMAZING', 'PRICES'].forEach((w, j) => { g.font = '900 170px Inter'; g.letterSpacing = '-6px'; const L = [...w], ws = L.map(c => g.measureText(c).width), tot = ws.reduce((a, b) => a + b); let x = 540 - tot / 2; L.forEach((c, i) => { const k = out((u - .22 - j * .1 - i * .025) / .4); g.save(); g.beginPath(); g.rect(0, 985 + j * 158, W, 170); g.clip(); txt(c, x, 1130 + j * 158 + (1 - k) * 190, 170, col(WHITE), { w: 900, f: 'Inter' }); g.restore(); x += ws[i]; }); g.letterSpacing = '0px'; });
    const n = 96, k = out((u - .55) / .7); for (let i = 0; i < n; i++) { const v = h2(i, 77), a = clamp(k * 1.6 - abs(i / n - .5) * 1.2); g.fillStyle = v > .4 ? col(WHITE, .9) : 'transparent'; g.fillRect(200 + i * 680 / n, 1345, v > .75 ? 7 : 3.5, 74 * a); } };
}, rows: null });

let acc = 0; S.forEach(s => { s.t0 = acc; acc += s.n * B; }); window.DURATION = acc; window.CUTS = S.map(s => s.t0);
window.draw = t => {
  const i = max(0, S.findLastIndex(s => t >= s.t0 - 1e-6)), s = S[i], u = t - s.t0, p = u / (s.n * B);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.globalCompositeOperation = 'source-over'; g.fillStyle = s.bg; g.fillRect(0, 0, W, H);
  s.mark = null; g.save(); s.draw(u, p, s.P); g.restore(); bloom(s.inv ? .12 : s.end ? .5 : .6);
  if (s.rows) hud(s.t, s.s, s.P, u, s.rows, i); if (s.mark) s.mark();
  if (s.n == 3) { const c = io((u - B * 1.9) / (B * .7)); const m = g.getImageData(4, 1240, 1, 1).data; g.fillStyle = col(m, c); g.fillRect(0, 0, W, 214); g.fillRect(0, 1294, W, H); }
  if (s.inv && u >= B) { g.globalCompositeOperation = 'difference'; g.fillStyle = '#e9e9e9'; const r = 1500 * out((u - B) / .16); g.beginPath(); g.arc(540, 750, r, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; }
  const z = 1 + .035 * exp(-u * 13) * (i ? 1 : 0); if (z > 1.002) { const c = once('tmp', () => mk(W, H)), x = c.getContext('2d'); x.drawImage(cv, 0, 0); g.drawImage(c, W / 2 * (1 - z), H / 2 * (1 - z), W * z, H * z); }
  if (i == 0 && u < .35) { g.fillStyle = `rgba(0,0,0,${1 - u / .35})`; g.fillRect(0, 0, W, H); }
  if (s.end) { const f = .55 * exp(-u * 9); g.fillStyle = `rgba(255,240,215,${f})`; g.fillRect(0, 0, W, H); }
};
