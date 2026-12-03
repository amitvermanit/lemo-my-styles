// Highlighter Explainer — demo film "Why India runs on one clock"
// Parts: kicker, headline, body (key-word highlight), bigNumber, card, bar, timeline,
// redCircle, stamp, wipe (yellow / navy), ticker, source. Everything is a pure function of t.
import { clamp, lerp, seg, eo, back, mulberry, hash, TAU } from '/core/lib.js';

const W = 1920, H = 1080;
const C = {
  paper: '#F2E9D8', card: '#FBF6EC', ink: '#16181D', hi: '#FFD21F', red: '#E23B2E',
  blue: '#2347D9', orange: '#F07A1A', teal: '#13917F', muted: '#8A8270', track: '#E4DAC6',
  navy: '#191D2C', navyCard: '#232838',
};
const cv = document.getElementById('out');
const ctx = cv.getContext('2d');
const F = (w, s) => `${w} ${s}px Poppins`;

// ---------- recording of on-screen text for readcheck ----------
let REC = null;
function rec(id, text, x0, y0, x1, y1, pass = false) {
  if (REC) REC.push({ id, text, x0: Math.round(x0), y0: Math.round(y0), x1: Math.round(x1), y1: Math.round(y1), ...(pass ? { pass: true } : {}) });
}

// ---------- paper grain (static, seeded) ----------
let GRAIN = null;
function makeGrain() {
  const g = document.createElement('canvas'); g.width = W; g.height = H;
  const gx = g.getContext('2d'); const im = gx.createImageData(W, H); const r = mulberry(7);
  for (let i = 0; i < W * H; i++) {
    const v = r() < .5 ? 0 : 255; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v;
    im.data[i * 4 + 3] = Math.floor(r() * 12);
  }
  gx.putImageData(im, 0, 0);
  const vg = gx.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * 1.05);
  vg.addColorStop(0, 'rgba(60,40,10,0)'); vg.addColorStop(1, 'rgba(60,40,10,0.10)');
  gx.fillStyle = vg; gx.fillRect(0, 0, W, H);
  GRAIN = g;
}

// ---------- primitives ----------
function text(s, x, y, { w = 500, size = 26, color = C.ink, align = 'left', base = 'alphabetic', track = 0 } = {}) {
  ctx.font = F(w, size); ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = base;
  if ('letterSpacing' in ctx) ctx.letterSpacing = track + 'px';
  ctx.fillText(s, x, y);
  const m = ctx.measureText(s).width;
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  return m;
}
function measure(s, w, size, track = 0) {
  ctx.font = F(w, size); if ('letterSpacing' in ctx) ctx.letterSpacing = track + 'px';
  const m = ctx.measureText(s).width; if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'; return m;
}
function outlinedRect(x, y, w, h, fill, sh = 8, lw = 3) {
  if (sh > 0) { ctx.fillStyle = C.ink; ctx.fillRect(x + sh, y + sh, w, h); }
  ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
  ctx.lineWidth = lw; ctx.strokeStyle = C.ink; ctx.strokeRect(x, y, w, h);
}

// ---------- parts ----------
function kicker(t, t0, label, id, dark = false) {
  const p = eo(seg(t, t0, t0 + .3)); if (p <= 0) return;
  const w = measure(label, 600, 20, 1) + 24;
  ctx.save(); ctx.globalAlpha = p; ctx.translate(-20 * (1 - p), 0);
  ctx.fillStyle = dark ? C.hi : C.ink; ctx.fillRect(64, 52, w, 34);
  text(label, 76, 76, { w: 600, size: 20, color: dark ? C.ink : C.hi, track: 1 });
  ctx.restore();
  if (p >= 1) rec(id, label, 64, 52, 64 + w, 86);
}
function headline(t, t0, s, id, { x = 64, y = 98, size = 56 } = {}) {
  const tw = measure(s, 800, size), bw = tw + 28, bh = size + 20;
  const p = eo(seg(t, t0, t0 + .3)); if (p <= 0) return;
  ctx.fillStyle = C.hi; ctx.fillRect(x, y, bw * p, bh);
  const q = seg(t, t0 + .06, t0 + .3);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, bw * p, bh); ctx.clip();
  ctx.globalAlpha = clamp(q * 3);
  text(s, x + 14, y + bh / 2 + size * .36, { w: 800, size, color: C.ink });
  ctx.restore();
  if (p >= 1) rec(id, s, x, y, x + bw, y + bh);
}
// body line with one highlighted key word: parts = ['before ', 'KEY', ' after']
function body(t, t0, parts, x, y, id, { size = 30, color = C.ink, keyColor = C.ink } = {}) {
  const p = eo(seg(t, t0, t0 + .3)); if (p <= 0) return;
  const [a, k, b] = parts; const wa = measure(a, 500, size), wk = measure(k, 600, size), wb = measure(b, 500, size);
  ctx.save(); ctx.globalAlpha = p; ctx.translate(0, 14 * (1 - p));
  const hp = eo(seg(t, t0 + .35, t0 + .65));
  ctx.fillStyle = C.hi; ctx.fillRect(x + wa - 6, y - size * .86, (wk + 12) * hp, size * 1.18);
  text(a, x, y, { w: 500, size, color });
  text(k, x + wa, y, { w: 600, size, color: hp > .5 ? keyColor : color });
  text(b, x + wa + wk, y, { w: 500, size, color });
  ctx.restore();
  if (p >= 1) rec(id, a + k + b, x, y - size, x + wa + wk + wb, y + size * .3);
}
function source(t, t0, s, id, dark = false) {
  const p = seg(t, t0, t0 + .3); if (p <= 0) return;
  ctx.save(); ctx.globalAlpha = p * .6;
  const w = text(s, 64, 984, { w: 500, size: 16, color: dark ? C.paper : C.ink });
  ctx.restore(); rec(id, s, 64, 968, 64 + w, 990, true);
}
function aside(t, t0, s, id, dark = false) {
  const p = seg(t, t0, t0 + .3); if (p <= 0) return;
  ctx.save(); ctx.globalAlpha = p;
  const w = text(s, 1856, 140, { w: 600, size: 16, color: dark ? '#9AA0B5' : C.muted, align: 'right', track: 1 });
  ctx.restore(); if (p >= 1) rec(id, s, 1856 - w, 124, 1856, 146);
}
function card(t, t0, x, y, w, h, col, head, lines, big, id, dark = false) {
  const s = seg(t, t0, t0 + .35); if (s <= 0) return;
  const p = back(s, 1.6), a = clamp(s * 3);
  const yy = y - 40 * (1 - p), sh = 8 * clamp(p);
  ctx.save(); ctx.globalAlpha = a;
  outlinedRect(x, yy, w, h, dark ? C.navyCard : C.card, sh);
  ctx.fillStyle = col; ctx.fillRect(x, yy, w, 52); ctx.lineWidth = 3; ctx.strokeStyle = C.ink;
  ctx.beginPath(); ctx.moveTo(x, yy + 52); ctx.lineTo(x + w, yy + 52); ctx.stroke(); ctx.strokeRect(x, yy, w, h);
  text(head, x + 20, yy + 35, { w: 600, size: 20, color: '#fff', track: 1 });
  lines.forEach((l, i) => text(l, x + 20, yy + 104 + i * 40, { w: 500, size: 28, color: dark ? C.paper : C.ink }));
  if (big) text(big, x + 20, yy + h - 40, { w: 800, size: 64, color: col });
  ctx.restore();
  if (s >= 1) rec(id, [head, ...lines, big || ''].join(' '), x, y, x + w, y + h);
}
// hand-drawn red loop around (cx,cy); seeded wobble, overshoots its start
function redCircle(t, t0, cx, cy, rx, ry, seed = 1) {
  const L = TAU * 1.08, circ = Math.PI * (rx + ry) * 1.08, dur = circ / 900;
  const p = seg(t, t0, t0 + dur); if (p <= 0) return;
  const n = 90, end = Math.max(2, Math.floor(n * p));
  ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let i = 0; i <= end; i++) {
    const u = i / n, a = -2.5 + u * L;
    const wob = 1 + (hash(seed * 13 + Math.floor(u * 7)) - .5) * .05 + u * .06;
    const x = cx + Math.cos(a) * rx * wob, y = cy + Math.sin(a) * ry * wob - u * 6;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.stroke(); ctx.restore();
}
function stamp(t, t0, x, y, s, rot = -7, id = 'stamp') {
  const p = seg(t, t0, t0 + .14); if (p <= 0) return;
  const sc = lerp(1.6, 1, eo(p)), shake = (t - t0 < .3 && p >= 1) ? Math.sin((t - t0) * 90) * 4 * (1 - (t - t0) / .3) : 0;
  const tw = measure(s, 800, 44, 2), w = tw + 48, h = 84;
  ctx.save(); ctx.translate(x + shake, y); ctx.rotate(rot * Math.PI / 180); ctx.scale(sc, sc);
  ctx.globalAlpha = clamp(p * 2);
  ctx.strokeStyle = C.red; ctx.lineWidth = 5; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.lineWidth = 2; ctx.strokeRect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16);
  text(s, 0, 16, { w: 800, size: 44, color: C.red, align: 'center', track: 2 });
  // ink dropout
  ctx.globalCompositeOperation = 'destination-out';
  const r = mulberry(31);
  for (let i = 0; i < 70; i++) { ctx.globalAlpha = .5; ctx.fillRect(-w / 2 + r() * w, -h / 2 + r() * h, 2 + r() * 5, 1 + r() * 3); }
  ctx.restore();
  if (p >= 1) rec(id, s, x - w / 2, y - h / 2, x + w / 2, y + h / 2);
}
function ticker(t, label, dark) {
  ctx.fillStyle = dark ? '#0E1019' : C.ink; ctx.fillRect(0, 1010, W, 70);
  ctx.fillStyle = C.red; ctx.fillRect(0, 1010, W * clamp(t / DUR), 6);
  const unit = `///  ${label}  ·  EXPLAINED   `;
  const uw = measure(unit, 600, 18, 1); let x = -((t * 60) % uw);
  ctx.font = F(600, 18);
  while (x < W) { text(unit, x, 1052, { w: 600, size: 18, color: C.hi, track: 1 }); x += uw; }
  rec('ticker', label, 0, 1016, W, 1080, true);
}
// yellow full-frame wipe: in (0..0.35), hold 0.08, out (0.43..0.78)
function wipe(t, t0) {
  const a = seg(t, t0, t0 + .35), b = seg(t, t0 + .43, t0 + .78);
  if (a <= 0 || b >= 1) return;
  const x0 = b > 0 ? W * eo(b) : 0, x1 = W * eo(a);
  ctx.fillStyle = C.hi; ctx.fillRect(x0, 0, x1 - x0, 1010);
  ctx.fillStyle = C.ink; if (b > 0) ctx.fillRect(x0 - 6, 0, 6, 1010); else ctx.fillRect(x1, 0, 6, 1010);
}
function navyWipe(t, t0) { // top to bottom, page underneath becomes navy
  const a = eo(seg(t, t0, t0 + .45)); if (a <= 0 || a >= 1) return;
  ctx.fillStyle = C.navy; ctx.fillRect(0, 0, W, 1010 * a);
  ctx.fillStyle = C.hi; ctx.fillRect(0, 1010 * a - 6, W, 6);
}

// ---------- timeline ----------
const T1 = 7.2, S2 = T1 + .39, T2 = 14.8, S3 = T2 + .39, T3 = 22.8, S4 = T3 + .45;
window.DUR = 30.0;
const DUR = window.DUR;

function page1(t) {
  kicker(t, .3, 'IST · INDIAN STANDARD TIME', 'k1');
  headline(t, .5, 'ONE COUNTRY, ONE CLOCK', 'h1');
  const a = eo(seg(t, 1.2, 1.5));
  if (a > 0) {
    ctx.save(); ctx.globalAlpha = a;
    text('TIME ZONE FOR ALL OF INDIA', 64, 330, { w: 600, size: 22, color: C.muted, track: 1 });
    text('1', 64, 500, { w: 800, size: 150, color: C.blue });
    ctx.restore();
    if (a >= 1) rec('n1', 'TIME ZONE FOR ALL OF INDIA 1', 64, 300, 600, 510);
  }
  const b = eo(seg(t, 2.0, 2.3));
  if (b > 0) {
    ctx.save(); ctx.globalAlpha = b; ctx.translate(0, 20 * (1 - b));
    text('AHEAD OF UTC', 900, 330, { w: 600, size: 22, color: C.muted, track: 1 });
    const w = text('+5:30', 900, 500, { w: 800, size: 150, color: C.orange });
    text('hours', 900 + w + 56, 500, { w: 600, size: 40, color: C.orange });
    ctx.restore();
    if (b >= 1) rec('n2', 'AHEAD OF UTC +5:30 hours', 900, 300, 1500, 510);
  }
  // circle the :30
  const wA = measure('+5', 800, 150), wB = measure(':30', 800, 150);
  redCircle(t, 3.0, 900 + wA + wB / 2 + 8, 452, wB / 2 + 12, 80, 3);
  body(t, 3.2, ["India's clock sits on a ", 'half hour', '.'], 64, 680, 'b1');
  source(t, 1.2, 'Source: Indian Standard Time — UTC+05:30, one zone for the whole country', 's1');
}

function page2(t) {
  kicker(t, S2 + .1, 'THE PROBLEM', 'k2');
  headline(t, S2 + .25, 'THE COUNTRY IS WIDE', 'h2');
  const bx = 64, by = 360, bw = 1500, bh = 96, scale = bw / 32; // degrees of longitude
  const a = eo(seg(t, S2 + .7, S2 + 1.0));
  if (a > 0) { ctx.save(); ctx.globalAlpha = a; outlinedRect(bx, by, bw, bh, C.track, 8); ctx.restore(); }
  const segs = [[0, 15, '1 h', '15°'], [15, 29, '56 min', '14°']];
  segs.forEach(([d0, d1, lab, deg], k) => {
    const tk = S2 + 1.0 + k * .7, p = eo(seg(t, tk, tk + .45)); if (p <= 0) return;
    const x0 = bx + scale * d0, w = scale * (d1 - d0);
    ctx.fillStyle = k ? '#3D5FE6' : C.blue; ctx.fillRect(x0, by, w * p, bh);
    if (p >= 1) {
      ctx.fillStyle = C.paper; ctx.fillRect(x0 + w - 2, by, 3, bh);
      text(lab, x0 + w / 2, by + bh / 2 + 12, { w: 600, size: 32, color: '#fff', align: 'center' });
      text(deg, x0 + w / 2, by + bh + 46, { w: 600, size: 22, color: C.ink, align: 'center', track: 1 });
    }
  });
  if (a > 0) { ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.strokeRect(bx, by, bw, bh); }
  const ends = eo(seg(t, S2 + 2.2, S2 + 2.5));
  if (ends > 0) {
    ctx.save(); ctx.globalAlpha = ends;
    text('WEST · RANN OF KUTCH', bx, by - 24, { w: 600, size: 20, color: C.muted, track: 1 });
    text('EASTERN BORDER', bx + scale * 29, by - 24, { w: 600, size: 20, color: C.muted, align: 'right', track: 1 });
    ctx.restore();
    if (ends >= 1) { rec('e1', 'WEST · RANN OF KUTCH', bx, by - 46, bx + 300, by - 18); rec('e2', 'EASTERN BORDER', bx + scale * 29 - 220, by - 46, bx + scale * 29, by - 18); }
  }
  // threshold: two full hours (30°)
  const th = eo(seg(t, S2 + .9, S2 + 1.2));
  if (th > 0) {
    const x = bx + scale * 30;
    ctx.save(); ctx.globalAlpha = th; ctx.fillStyle = C.red; ctx.fillRect(x - 3, by - 40, 6, bh + 60);
    text('2 HOURS', x + 14, by - 18, { w: 800, size: 24, color: C.red, track: 1 });
    ctx.restore(); if (th >= 1) rec('th', '2 HOURS', x + 14, by - 42, x + 140, by - 10);
  }
  const r = eo(seg(t, S2 + 3.0, S2 + 3.3));
  if (r > 0) {
    ctx.save(); ctx.globalAlpha = r;
    text('29° of longitude =', 64, 640, { w: 600, size: 26, color: C.muted });
    const w = text('1 h 56 min', 64, 730, { w: 800, size: 84, color: C.blue });
    text('of sun time', 64 + w + 18, 730, { w: 600, size: 34, color: C.blue });
    ctx.restore(); if (r >= 1) rec('r2', '29° of longitude = 1 h 56 min of sun time', 64, 610, 900, 740);
  }
  body(t, S2 + 2.6, ['The sun rises almost ', 'two hours earlier', ' in the east.'], 64, 870, 'b2');
  source(t, S2 + 1.0, '15° of longitude = 1 hour of sun time · India spans over 29°', 's2');
}

function page3(t) {
  kicker(t, S3 + .1, 'THE DEBATE', 'k3');
  headline(t, S3 + .25, 'WHY KEEP ONE CLOCK?', 'h3');
  aside(t, S3 + .6, 'WHAT EACH SIDE SAYS', 'a3');
  const y = 290, w = 552, h = 320, g = 48;
  card(t, S3 + .9, 64, y, w, h, C.blue, 'FOR ONE ZONE', ['One timetable for', 'the whole country.'], 'UTC+5:30', 'c1');
  card(t, S3 + 1.7, 64 + w + g, y, w, h, C.orange, 'AGAINST', ['Early sunrise, dark', 'evenings in the east.'], '2 h gap', 'c2');
  card(t, S3 + 2.5, 64 + 2 * (w + g), y, w, h, C.teal, 'PROPOSED · 2017', ['A separate Eastern', 'India Time.'], 'UTC+6:00', 'c3');
  stamp(t, S3 + 4.4, 64 + 2 * (w + g) + w / 2 + 30, y + h + 40, 'STILL ONE CLOCK', -7, 'st3');
  source(t, S3 + .9, 'Proposal: Eastern India Time, UTC+06:00 (2017) · not adopted', 's3');
}

function page4(t) {
  const dark = true;
  kicker(t, S4 + .1, 'HOW WE GOT HERE', 'k4', dark);
  headline(t, S4 + .25, 'HOW INDIA SET ITS CLOCK', 'h4');
  const xs = [200, 680, 1160, 1640], ly = 470;
  const la = eo(seg(t, S4 + .7, S4 + 1.1));
  ctx.fillStyle = '#3A4058'; ctx.fillRect(xs[0], ly - 3, (xs[3] - xs[0]) * la, 6);
  const done = eo(seg(t, S4 + 1.1, S4 + 2.6));
  ctx.fillStyle = C.hi; ctx.fillRect(xs[0], ly - 3, (xs[2] - xs[0]) * done, 6);
  const nodes = [
    ['1906', 'IST adopted', 'done'], ['1948', 'Calcutta Time ends', 'done'], ['1955', 'Bombay Time ends', 'done'], ['TODAY', 'still debated', 'q'],
  ];
  nodes.forEach(([yr, sub, kind], i) => {
    const s = seg(t, S4 + 1.0 + i * .55, S4 + 1.3 + i * .55); if (s <= 0) return;
    const p = back(s, 2), x = xs[i];
    ctx.save(); ctx.translate(x, ly); ctx.scale(p, p);
    ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU);
    ctx.fillStyle = kind === 'done' ? C.hi : C.navy; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = kind === 'q' ? C.paper : C.ink; ctx.stroke();
    ctx.lineWidth = 5; ctx.lineCap = 'round';
    if (kind === 'done') { ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(-12, 1); ctx.lineTo(-3, 11); ctx.lineTo(13, -9); ctx.stroke(); }
    if (kind === 'q') text('?', 0, 13, { w: 800, size: 36, color: C.paper, align: 'center' });
    ctx.restore();
    ctx.save(); ctx.globalAlpha = clamp(s * 2);
    text(yr, x, ly + 92, { w: 800, size: 40, color: kind === 'q' ? C.hi : C.paper, align: 'center' });
    text(sub, x, ly + 130, { w: 500, size: 22, color: '#AEB3C6', align: 'center' });
    ctx.restore();
    if (s >= 1) rec('n4' + i, yr + ' ' + sub, x - 120, ly - 30, x + 120, ly + 140);
  });
  headline(t, S4 + 3.4, 'ONE CLOCK, A TWO-HOUR SKY', 'h4b', { y: 740, size: 48 });
  source(t, S4 + 1.0, 'Source: Indian Standard Time — adopted 1 Jan 1906; Calcutta Time to 1948, Bombay Time to 1955', 's4', dark);
}

function render(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const dark = t >= S4 || (t >= T3 && t < S4);
  ctx.fillStyle = t >= S4 ? C.navy : C.paper; ctx.fillRect(0, 0, W, H);
  // gentle push on page 3 while it argues
  ctx.save();
  if (t >= S3 && t < T3 + .5) { const z = 1 + .03 * seg(t, S3, T3); ctx.translate(W / 2, 540); ctx.scale(z, z); ctx.translate(-W / 2, -540); }
  if (t < T1 + .35) page1(t);
  else if (t < T2 + .35) page2(t);
  else if (t < S4) page3(t);
  ctx.restore();
  if (t >= T3 && t < S4) navyWipe(t, T3);
  if (t >= S4) page4(t);
  if (t < S4 && GRAIN) ctx.drawImage(GRAIN, 0, 0);
  if (t >= S4 && GRAIN) { ctx.save(); ctx.globalAlpha = .5; ctx.drawImage(GRAIN, 0, 0); ctx.restore(); }
  wipe(t, T1); wipe(t, T2);
  const label = t < T1 + .4 ? 'ONE CLOCK' : t < T2 + .4 ? 'THE PROBLEM' : t < S4 ? 'THE DEBATE' : "HOW WE GOT HERE";
  ticker(t, label, t >= S4);
}

window.render = render;
window.TEXTS = (t) => { REC = []; render(t); const r = REC; REC = null; return r; };

// sound events for the mixer
window.EV = [
  { t: .3, type: 'slide' }, { t: .5, type: 'wipeSmall' }, { t: .56, type: 'pop' },
  { t: 1.2, type: 'pop' }, { t: 2.0, type: 'pop' },
  { t: 3.0, type: 'squeak', dur: .8 }, { t: 3.55, type: 'wipeSmall' },
  { t: T1, type: 'whoosh' },
  { t: S2 + .1, type: 'slide' }, { t: S2 + .25, type: 'wipeSmall' }, { t: S2 + .7, type: 'paper' }, { t: S2 + .9, type: 'tick' },
  ...[0, 1].map(k => ({ t: S2 + 1.0 + k * .7, type: 'fill', k })), { t: S2 + 2.2, type: 'tick' },
  { t: S2 + 2.6, type: 'slide' }, { t: S2 + 2.95, type: 'wipeSmall' }, { t: S2 + 3.0, type: 'pop' },
  { t: T2, type: 'whoosh' },
  { t: S3 + .1, type: 'slide' }, { t: S3 + .25, type: 'wipeSmall' },
  { t: S3 + .9, type: 'paper' }, { t: S3 + 1.7, type: 'paper' }, { t: S3 + 2.5, type: 'paper' },
  { t: S3 + 3.8, type: 'silence', dur: .6 }, { t: S3 + 4.4, type: 'stamp' },
  { t: T3, type: 'whoosh' }, { t: T3, type: 'navy' },
  { t: S4 + .1, type: 'slide' }, { t: S4 + .25, type: 'wipeSmall' },
  ...[0, 1, 2, 3].map(i => ({ t: S4 + 1.0 + i * .55, type: 'node', i })),
  { t: S4 + 3.4, type: 'wipeSmall' }, { t: S4 + 3.46, type: 'pop' },
];

(async () => {
  await Promise.all([500, 600, 800].map(w => document.fonts.load(F(w, 40), 'Aa0')));
  await document.fonts.ready;
  makeGrain();
  render(0);
  window.READY = true;
})();
