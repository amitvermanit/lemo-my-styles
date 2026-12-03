// Pastel Lab Explainer – reusable engine. Every frame is a pure function of t.
// A film imports this kit, builds Scenes, then calls start({dur, captions, ...}).
export const Q = new URLSearchParams(location.search);
export const W = 1920, H = 1080;
export const LANG = Q.get('lang') || 'en';
const stage = document.getElementById('stage');
document.body.dataset.lang = LANG;

/* ---------- maths ---------- */
export const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sg = (t, a, b) => cl((t - a) / (b - a));
export const eo = x => 1 - Math.pow(1 - cl(x), 3);
export const eio = x => (x = cl(x), x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const bk = (x, s = 1.7) => { x = cl(x); const c = s + 1; return 1 + c * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
export const lerp = (a, b, x) => a + (b - a) * x;
export function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
export function mk(tag, cls, parent, html, css) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (css) Object.assign(e.style, css); parent.appendChild(e); return e; }
const PHR = rng(99);

/* ---------- sound events ---------- */
export const EVS = [];
export const sfx = (t, type, g = 1, p = 0) => EVS.push({ t: +t.toFixed(3), type, g, p });

/* ---------- palette ---------- */
export const C = { violet: '#6c5ce7', ink: '#2d3436', deep: '#3b2fb8', teal: '#00a383', mint: '#d9fff3', butter: '#fdcb6e', cream: '#fff3c4', coral: '#ff7675', lilac: '#f1efff', mute: '#636e72', sky: '#0984e3' };

/* ---------- background ---------- */
const bg = mk('div', null, stage, null, { position: 'absolute', inset: '0' });
const blobs = [['#a29bfe', .3, .25, 700], ['#55efc4', .8, .7, 650], ['#ffeaa7', .15, .85, 600], ['#fab1a0', .85, .15, 520]].map(([c, x, y, s]) => ({ e: mk('div', 'blob', bg, null, { width: s + 'px', height: s + 'px', background: c }), x, y, s }));
let syms = [];
export function setSymbols(list) { // topic-themed, subtle
  const r = rng(7), cols = ['#6c5ce7', '#00b894', '#e17055', '#0984e3'];
  syms = list.map((s, i) => ({ e: mk('div', 'sym', bg, s, { fontSize: (30 + r() * 34) + 'px', color: cols[i % 4] }), x: r() * W, y: r() * H, sp: 8 + r() * 16, ph: r() * 6.28, rs: (r() - .5) * 16 }));
}
function renderBg(t) {
  blobs.forEach((b, i) => { const x = b.x * W + Math.sin(t * .2 + i * 2) * 110 - b.s / 2, y = b.y * H + Math.cos(t * .17 + i) * 80 - b.s / 2; b.e.style.transform = `translate(${x}px,${y}px)`; });
  syms.forEach(s => { const y = ((s.y - t * s.sp) % (H + 200) + H + 200) % (H + 200) - 100, x = s.x + Math.sin(t * .5 + s.ph) * 24; s.e.style.transform = `translate(${x}px,${y}px) rotate(${t * s.rs + s.ph * 20}deg)`; });
}

/* ---------- layers ---------- */
const sceneLayer = mk('div', null, stage, null, { position: 'absolute', inset: '0' });
export const deviceLayer = mk('div', null, stage, null, { position: 'absolute', inset: '0' });
const frontLayer = mk('div', null, stage, null, { position: 'absolute', inset: '0' });
const presLayer = mk('div', null, stage, null, { position: 'absolute', inset: '0' });
const mascotLayer = mk('div', null, stage, null, { position: 'absolute', inset: '0' });
const confLayer = mk('div', null, stage, null, { position: 'absolute', inset: '0' });
const cap = mk('div', null, stage, ''); cap.id = 'cap';
const wipeLayer = mk('div', null, stage, null, { position: 'absolute', inset: '0' });

/* ---------- images ---------- */
export const allImgs = [];
export function img(src, parent, css) { const i = mk('img', null, parent, null, css); i.src = src; allImgs.push(i); return i; }

/* ---------- devices: phone (430×880 CSS screen) and laptop (1280×800 CSS screen) ---------- */
export const DEV = { phone: { sw: 430, sh: 880, k: .9, pad: 14, r: 62, ri: 48 }, laptop: { sw: 1280, sh: 800, k: .72, pad: 18, r: 26, ri: 10 } };
export function Device(kind, plan) {
  const d = DEV[kind], SW = d.sw * d.k, SH = d.sh * d.k, PW = SW + 2 * d.pad, PH = SH + 2 * d.pad;
  const root = mk('div', 'device ' + kind, deviceLayer, null, { width: PW + 'px', height: PH + 'px', borderRadius: d.r + 'px', display: 'none' });
  if (kind === 'laptop') mk('div', 'base', root, null, { width: PW * 1.18 + 'px', left: -PW * .09 + 'px', top: PH - 4 + 'px' });
  const scr = mk('div', 'scr', root, null, { left: d.pad + 'px', top: d.pad + 'px', width: SW + 'px', height: SH + 'px', borderRadius: d.ri + 'px' });
  if (kind === 'phone') mk('div', 'notch', root);
  const ov = mk('div', 'ov', scr, null, { width: d.sw + 'px', height: d.sh + 'px', transform: `scale(${d.k})` });
  const pages = {};
  // a key shows a screenshot (src) or a drawn mock screen (node: function(container) → builds DOM at CSS size)
  plan.keys.forEach(k => { const id = k.src || k.id; if (pages[id]) return;
    if (k.src) pages[id] = img(k.src, scr, { width: SW + 'px' });
    else { const box = mk('div', 'mock', scr, null, { width: d.sw + 'px', height: (k.h || d.sh) + 'px', transform: `scale(${d.k})`, transformOrigin: '0 0' }); k.node(box); pages[id] = box; }
    pages[id].style.position = 'absolute'; pages[id].style.display = 'none'; });
  const taps = [0, 1].map(() => ({ dot: mk('div', 'tap', ov), ring: mk('div', 'ring', ov) }));
  const hls = [0, 1, 2].map(() => mk('div', 'hl', ov));
  const D = { kind, d, SW, SH, PW, PH, root, plan, pose: null, scroll: 0 };
  D.toStage = (u, v) => { const p = D.pose; const dx = (-PW / 2 + d.pad + u * d.k) * p.s, dy = (-PH / 2 + d.pad + v * d.k) * p.s, r = p.r * Math.PI / 180; return [p.x + dx * Math.cos(r) - dy * Math.sin(r), p.y + dx * Math.sin(r) + dy * Math.cos(r)]; };
  const ksc = (k, t) => k.sy2 == null ? (k.sy || 0) : lerp(k.sy || 0, k.sy2, eio(sg(t, k.a, k.b)));
  D.render = t => {
    const p = plan.pose(t); D.pose = p;
    root.style.display = p.o <= 0 ? 'none' : 'block'; root.style.opacity = cl(p.o ?? 1);
    root.style.transform = `translate(${p.x - PW / 2}px,${p.y - PH / 2}px) rotate(${p.r}deg) scale(${p.s})`;
    const ks = plan.keys; let i = 0; for (let j = 0; j < ks.length; j++) if (ks[j].t <= t) i = j;
    const cur = ks[i], prev = i ? ks[i - 1] : null, q = cur.tr === 'none' || !prev ? 1 : sg(t, cur.t, cur.t + (cur.d || .38));
    for (const k in pages) pages[k].style.display = 'none';
    const place = (k, x, y, o) => { const e = pages[k.src || k.id]; e.style.display = 'block'; e.style.opacity = o; e.style.zIndex = k === cur ? 2 : 1;
      const base = k.src ? '' : ` scale(${d.k})`; e.style.transform = `translate(${x}px,${y - ksc(k, t) * d.k}px)${base}`; };
    if (prev && q < 1 && (prev.src || prev.id) !== (cur.src || cur.id)) { const e = eo(q);
      if (cur.tr === 'slide') { place(prev, -e * SW * .35, 0, 1); place(cur, (1 - e) * SW, 0, 1); }
      else if (cur.tr === 'up') { place(prev, 0, -e * SH * .5, 1); place(cur, 0, (1 - e) * SH, 1); }
      else { place(prev, 0, 0, 1); place(cur, 0, 0, e); } }
    else place(cur, 0, 0, 1);
    D.scroll = ksc(cur, t);
    if (cur.fn) cur.fn(t, pages[cur.src || cur.id]);
    const tp = (plan.taps || []).filter(a => t > a.t - .55 && t < a.t + .6);
    taps.forEach((o, j) => { const a = tp[j]; if (!a) { o.dot.style.display = o.ring.style.display = 'none'; return; }
      const pre = sg(t, a.t - .55, a.t - .15), press = t < a.t ? 1 - .25 * sg(t, a.t - .12, a.t) : .75 + .25 * sg(t, a.t, a.t + .15), out = 1 - sg(t, a.t + .3, a.t + .55), y = a.y - (a.fixed ? 0 : D.scroll);
      o.dot.style.display = 'block'; o.dot.style.opacity = pre * out; o.dot.style.transform = `translate(${a.x}px,${y}px) scale(${press * (.6 + .4 * eo(pre))})`;
      const rr = sg(t, a.t, a.t + .55), R = 20 + rr * 70; o.ring.style.display = t >= a.t ? 'block' : 'none';
      Object.assign(o.ring.style, { width: 2 * R + 'px', height: 2 * R + 'px', opacity: 1 - rr, transform: `translate(${a.x - R}px,${y - R}px)` }); });
    const hs = (plan.hls || []).filter(h => t > h.t0 && t < h.t1 + .3);
    hls.forEach((el, j) => { const h = hs[j]; if (!h) { el.style.display = 'none'; return; }
      let box = h.box; if (h.sel) { const pg = pages[cur.src || cur.id], el = pg.querySelector(h.sel); let x = 0, y = 0, n = el; while (n && n !== pg) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } box = [x, y, el.offsetWidth, el.offsetHeight]; }
      const [x, y, w, hh] = box, inn = bk(sg(t, h.t0, h.t0 + .4)), out = 1 - sg(t, h.t1, h.t1 + .3), pulse = 1 + .02 * Math.sin((t - h.t0) * 8);
      el.style.display = 'block'; el.style.opacity = out * cl(inn); el.style.borderColor = h.c || C.coral;
      Object.assign(el.style, { left: x - 4 + 'px', top: y - 4 - (h.fixed ? 0 : D.scroll) + 'px', width: w + 8 + 'px', height: hh + 8 + 'px', transform: `scale(${(.6 + .4 * inn) * pulse})` }); });
  };
  (plan.taps || []).forEach(a => sfx(a.t, 'tap', .6));
  return D;
}

/* ---------- presenter (keyed green-screen frames) ---------- */
// appearances: [{t0, t1, mode:'cut'|'bubble', x, y, h, clip}]  clip = seconds into the keyed clip at t0
export const PRESENTER = [];
let pres = null;
export function Presenter(dir, frames, appearances) {
  const cut = mk('div', 'pres cut', presLayer); const ci = mk('img', null, cut);
  const bub = mk('div', 'pres bubble', presLayer); const bi = mk('img', null, bub);
  pres = { dir, frames, apps: appearances, cut, ci, bub, bi, last: '' };
  appearances.forEach(a => { PRESENTER.push([a.t0, a.t1]); sfx(a.t0, a.mode === 'cut' ? 'whoosh' : 'pop', .5); });
}
async function renderPresenter(t) {
  if (!pres) return;
  const a = pres.apps.find(a => t >= a.t0 - .05 && t < a.t1 + .45);
  pres.cut.style.display = pres.bub.style.display = 'none';
  if (!a) return;
  const n = Math.min(pres.frames, Math.max(1, Math.floor(((t - a.t0) + (a.clip || 0)) * 30) + 1));
  const src = `${pres.dir}/f${String(n).padStart(4, '0')}.png`;
  const inn = eo(sg(t, a.t0, a.t0 + .45)), out = eio(sg(t, a.t1, a.t1 + .4));
  if (a.mode === 'cut') {
    const h = a.h || 860, e = pres.cut; e.style.display = 'block'; e.style.height = h + 'px';
    e.style.transform = `translate(${a.x - h * .4}px,${H - h + (1 - inn) * 260 + out * 300}px)`; e.style.opacity = inn * (1 - out);
    if (pres.ci.getAttribute('src') !== src) { pres.ci.src = src; await pres.ci.decode().catch(() => {}); }
  } else {
    const s = a.h || 300, e = pres.bub; e.style.display = 'block'; Object.assign(e.style, { width: s + 'px', height: s + 'px' });
    e.style.transform = `translate(${a.x - s / 2}px,${a.y - s / 2}px) scale(${bk(sg(t, a.t0, a.t0 + .45)) * (1 - out)})`;
    if (pres.bi.getAttribute('src') !== src) { pres.bi.src = src; await pres.bi.decode().catch(() => {}); }
  }
}

/* ---------- guide character (any SVG with optional .armL .armR .eyes groups) ---------- */
let mascot = null;
export function Mascot(svg, w, h) {
  const e = mk('div', null, mascotLayer, svg, { position: 'absolute', left: 0, top: 0, width: w + 'px', height: h + 'px', transformOrigin: `${w / 2}px ${h}px` });
  const g = s => e.querySelector(s); const parts = { armL: g('.armL'), armR: g('.armR'), eyes: g('.eyes') };
  Object.values(parts).forEach(p => p && (p.style.transformBox = 'fill-box'));
  if (parts.armL) parts.armL.style.transformOrigin = '50% 10%'; if (parts.armR) parts.armR.style.transformOrigin = '50% 10%'; if (parts.eyes) parts.eyes.style.transformOrigin = '50% 50%';
  mascot = { e, w, h, parts, bubble: mk('div', 'bubble', mascotLayer) };
}
function renderMascot(t, plan) {
  if (!mascot) return; const m = mascot;
  if (!plan || t < plan.keys[0].t) { m.e.style.display = m.bubble.style.display = 'none'; return; }
  const ks = plan.keys; let i = 0; for (let j = 0; j < ks.length; j++) if (ks[j].t <= t) i = j;
  const k = ks[i], pk = i ? ks[i - 1] : null, hop = k.hop || .45; let x = k.x, y = k.y, s = k.s, sq = 1;
  const q = pk ? sg(t, k.t, k.t + hop) : 1;
  if (pk && q < 1) { const e = eio(q); x = lerp(pk.x, k.x, e); y = lerp(pk.y, k.y, e) - Math.sin(q * Math.PI) * (k.h ?? 120) * k.s; s = lerp(pk.s, k.s, e); sq = 1 + .1 * Math.sin(q * Math.PI); }
  else if (!pk) y = k.y + (1 - bk(sg(t, k.t, k.t + .5))) * 300;
  const land = pk ? t - (k.t + hop) : 9; if (land > 0 && land < .25) sq = 1 - .14 * Math.sin(land / .25 * Math.PI);
  const cheer = (plan.cheer || []).some(([a, b]) => t > a && t < b), wave = (plan.wave || []).some(([a, b]) => t > a && t < b), br = 1 + .015 * Math.sin(t * 4);
  const jump = cheer ? Math.abs(Math.sin(t * 9)) * 30 * s : 0;
  m.e.style.display = 'block';
  m.e.style.transform = `translate(${x - m.w / 2}px,${y - m.h - jump}px) scale(${s * (k.f ? -1 : 1) / Math.sqrt(sq) * (2 - br)},${s * sq * br})`;
  if (m.parts.armR) m.parts.armR.style.transform = wave || cheer ? `rotate(${-130 + Math.sin(t * 12) * 25}deg)` : 'none';
  if (m.parts.armL) m.parts.armL.style.transform = cheer ? `rotate(${130 - Math.sin(t * 12) * 25}deg)` : 'none';
  if (m.parts.eyes) m.parts.eyes.style.transform = `scaleY(${(t % 3.3) < .12 ? .1 : 1})`;
  const b = (plan.bubbles || []).find(b => t > b.t0 && t < b.t1 + .25);
  if (b) { m.bubble.style.display = 'block'; if (m.bubble.textContent !== b.text) m.bubble.textContent = b.text;
    const e = bk(sg(t, b.t0, b.t0 + .35)) * (1 - sg(t, b.t1, b.t1 + .25)), bw = m.bubble.offsetWidth, bh = m.bubble.offsetHeight;
    const bx = b.side === 'left' ? x - m.w * .35 * s - bw : x + m.w * .3 * s, by = y - m.h * s - bh + 10;
    m.bubble.style.transformOrigin = b.side === 'left' ? '100% 100%' : '0 100%'; m.bubble.style.transform = `translate(${bx}px,${by}px) scale(${e})`; m.bubble.style.opacity = cl(e * 3); }
  else m.bubble.style.display = 'none';
}

/* ---------- confetti (milestones only) ---------- */
const bursts = [];
export function burst(t, x, y, n = 24, spread = 800, emo = ['✨', '⭐', '🎉', '💜']) {
  const r = rng(Math.round(t * 1000) + n), parts = [];
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (r() - .5) * 2.4, v = spread * (.45 + r() * .6); parts.push({ e: mk('div', 'conf', confLayer, emo[Math.floor(r() * emo.length)], { display: 'none', fontSize: (26 + r() * 30) + 'px' }), vx: Math.cos(a) * v, vy: Math.sin(a) * v, rot: (r() - .5) * 720 }); }
  bursts.push({ t, x, y, parts }); sfx(t, 'sparkle', .7);
}
function renderConf(t) { for (const b of bursts) { const d = t - b.t, on = d >= 0 && d < 2.4; for (const p of b.parts) { if (!on) { p.e.style.display = 'none'; continue; }
  p.e.style.display = 'block'; p.e.style.transform = `translate(${b.x + p.vx * d - 20}px,${b.y + p.vy * d + 1100 * d * d - 20}px) rotate(${p.rot * d}deg)`; p.e.style.opacity = 1 - sg(d, 1.7, 2.4); } } }

/* ---------- wipes ---------- */
const bands = ['#6c5ce7', '#00b894', '#fdcb6e'].map(c => mk('div', 'wipe', wipeLayer, null, { background: c, display: 'none' }));
let WIPES = [];
function renderWipe(t) {
  const b = WIPES.find(b => Math.abs(t - b) < .5);
  bands.forEach((e, i) => { if (b == null) { e.style.display = 'none'; return; }
    const base = lerp(-2600, W + 2600, eio(sg(t, b - .45 + i * .03, b + .45 + i * .03))); e.style.display = 'block'; e.style.transform = `translate(${base + (i - 1) * 640 - 450}px,0) rotate(18deg)`; });
}

/* ---------- captions (key points, in the narration's language) ---------- */
let CAPS = [];
function renderCap(t) {
  const c = CAPS.find(c => t >= c[0] - .05 && t < c[1] + .1);
  if (!c) { cap.style.display = 'none'; return; }
  cap.style.display = 'block'; if (cap.textContent !== c[2]) cap.textContent = c[2];
  const e = eo(sg(t, c[0] - .05, c[0] + .2)); cap.style.opacity = e; cap.style.transform = `translateX(-50%) translateY(${(1 - e) * 20}px)`;
}

/* ---------- scenes and items ---------- */
export const scenes = [];
export function Scene(t0, t1, build) {
  const root = mk('div', null, sceneLayer, null, { position: 'absolute', inset: '0', display: 'none' });
  const front = mk('div', null, frontLayer, null, { position: 'absolute', inset: '0', display: 'none' });
  const S = { t0, t1, root, front, items: [], devices: [], mascot: null, fns: [] };
  S.add = (e, o) => { const it = Object.assign({ x: 0, y: 0, tin: t0, tout: 1e9, kind: 'pop', dur: .45, rot: 0, bob: 0, ph: PHR() * 6, snd: 'pop' }, o, { e }); e.style.position = 'absolute'; e.style.left = '0'; e.style.top = '0'; S.items.push(it); if (it.snd && it.tin > t0 + .05) sfx(it.tin, it.snd, it.sg ?? .45); return it; };
  const par = o => o.front ? front : root;
  S.pill = (html, x, y, tin, tout = 1e9, o = {}) => S.add(mk('div', 'pill', par(o), html, { fontSize: (o.size || 40) + 'px', background: o.bg || '#fff', color: o.color || C.ink, boxShadow: o.shadow }), Object.assign({ x, y, tin, tout }, o));
  S.text = (html, x, y, tin, tout = 1e9, o = {}) => S.add(mk('div', o.cls || null, par(o), html, Object.assign({ fontSize: (o.size || 36) + 'px', fontWeight: o.weight || 600, color: o.color || C.ink, whiteSpace: o.wrap ? 'normal' : 'nowrap', width: o.w ? o.w + 'px' : undefined, textAlign: o.align || 'center', lineHeight: 1.25 }, o.css || {})), Object.assign({ x, y, tin, tout }, o));
  S.head = (txt, x, y, tin, tout = 1e9, o = {}) => { const e = mk('div', 'head lil', par(o), txt.split(' ').map(w => `<span class="w">${w}</span>`).join(' '), { fontSize: (o.size || 92) + 'px', color: o.color || C.deep });
    return S.add(e, Object.assign({ x, y, tin, tout, kind: 'words', ws: [...e.querySelectorAll('.w')], snd: 'whoosh_s', sg: .3 }, o)); };
  S.kicker = (txt, x, y, tin, tout = 1e9, o = {}) => S.add(mk('div', 'kicker', root, txt, { background: o.bg || C.violet }), Object.assign({ x, y, tin, tout, kind: 'left' }, o));
  S.card = (html, x, y, w, tin, tout = 1e9, o = {}) => S.add(mk('div', 'card', par(o), html, { width: w + 'px', padding: o.pad || '24px 30px' }), Object.assign({ x, y, tin, tout, kind: 'up' }, o));
  S.emo = (em, x, y, size, tin, tout = 1e9, o = {}) => S.add(mk('div', null, par(o), em, { fontSize: size + 'px', lineHeight: 1 }), Object.assign({ x, y, tin, tout }, o));
  S.device = (kind, plan) => { const d = Device(kind, plan); S.devices.push(d); return d; };
  build(S); scenes.push(S); return S;
}
function renderItem(it, t) {
  const { e } = it;
  if (t < it.tin - .01 || t > it.tout + .35) { e.style.display = 'none'; return; }
  e.style.display = '';
  const p = sg(t, it.tin, it.tin + it.dur), out = sg(t, it.tout, it.tout + .3);
  let x = it.x, y = it.y + Math.sin(t * 2 + it.ph) * it.bob, s = 1, o = 1, r = it.rot;
  switch (it.kind) {
    case 'pop': s = bk(p); o = cl(p * 4); break;
    case 'up': y += (1 - eo(p)) * 70; o = p; break;
    case 'left': x -= (1 - eo(p)) * 300; o = p; break;
    case 'right': x += (1 - eo(p)) * 300; o = p; break;
    case 'drop': { const q = sg(t, it.tin, it.tin + .3); s = lerp(2.2, 1, eio(q)); o = cl(q * 3); if (q >= 1) s = 1 - .06 * Math.sin(sg(t, it.tin + .3, it.tin + .5) * Math.PI); break; }
    case 'fade': o = p; break;
    case 'words': it.ws.forEach((w, j) => { const q = sg(t, it.tin + j * .08, it.tin + j * .08 + .4); w.style.transform = `translateY(${(1 - eo(q)) * 40}px) scale(${bk(q)})`; w.style.opacity = cl(q * 4); }); break;
  }
  s *= 1 - eio(out) * .5; o *= 1 - out;
  if (it.fn) { const r2 = it.fn(t, it); if (r2) { x += r2.x || 0; y += r2.y || 0; s *= r2.s ?? 1; r += r2.r || 0; } }
  e.style.opacity = o; e.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${r}deg) scale(${s})`;
}

/* ---------- lens: zoom into a device screen ---------- */
export function Lens(S, dev, o) { // o: {t0,t1,cx,cy,zoom,x,y,r, src?}
  const d = 2 * o.r, el = mk('div', 'lens', S.front, null, { width: d + 'px', height: d + 'px', overflow: 'hidden' });
  const line = mk('div', 'lline', S.front), dot = mk('div', 'ldot', S.front); S.front.appendChild(el);
  if (o.src) img(o.src, el, { position: 'absolute', width: dev.d.sw * o.zoom + 'px', left: (o.r - o.cx * o.zoom - 10) + 'px', top: (o.r - o.cy * o.zoom - 10) + 'px' });
  else if (o.node) { const b = mk('div', null, el, null, { position: 'absolute', width: dev.d.sw + 'px', height: dev.d.sh + 'px', willChange: 'transform', transformOrigin: '0 0', transform: `translate(${o.r - o.cx * o.zoom - 10}px,${o.r - o.cy * o.zoom - 10}px) scale(${o.zoom})` }); o.node(b); }
  sfx(o.t0, 'zoom', .5);
  S.fns.push(t => { const on = t > o.t0 - .01 && t < o.t1 + .3 && dev.pose; [el, line, dot].forEach(x => x.style.display = on ? 'block' : 'none'); if (!on) return;
    const e = bk(sg(t, o.t0, o.t0 + .45)) * (1 - eio(sg(t, o.t1, o.t1 + .3))); el.style.transform = `translate(${o.x - o.r}px,${o.y - o.r}px) scale(${e})`;
    const [px, py] = dev.toStage(o.cx, o.cy - dev.scroll), dx = o.x - px, dy = o.y - py;
    line.style.width = Math.hypot(dx, dy) * cl(e) + 'px'; line.style.transform = `translate(${px}px,${py - 3}px) rotate(${Math.atan2(dy, dx)}rad)`; dot.style.transform = `translate(${px - 15}px,${py - 15}px) scale(${cl(e)})`; });
}

/* ---------- diagram: nodes + arrows that draw on cue ---------- */
// nodes: [{id, x, y, icon, label, t}] ; links: [{from, to, t, d:.6, curve, color, dashed}]
export function Diagram(S, nodes, links, o = {}) {
  const svgNS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('width', W); svg.setAttribute('height', H); svg.style.position = 'absolute'; S.root.appendChild(svg);
  const defs = document.createElementNS(svgNS, 'defs'); defs.innerHTML = `<marker id="ah${scenes.length}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${o.color || C.violet}"/></marker>`; svg.appendChild(defs);
  const N = Object.fromEntries(nodes.map(n => [n.id, n]));
  const paths = links.map(l => { const a = N[l.from], b = N[l.to], p = document.createElementNS(svgNS, 'path'); const off = l.curve || 0, gap = o.gap || 95;
    const ang = Math.atan2(b.y - a.y, b.x - a.x), x1 = a.x + Math.cos(ang) * gap, y1 = a.y + Math.sin(ang) * gap, x2 = b.x - Math.cos(ang) * gap, y2 = b.y - Math.sin(ang) * gap;
    const mx = (x1 + x2) / 2 - Math.sin(ang) * off, my = (y1 + y2) / 2 + Math.cos(ang) * off;
    p.setAttribute('d', `M${x1},${y1} Q${mx},${my} ${x2},${y2}`); p.setAttribute('fill', 'none'); p.setAttribute('stroke', l.color || o.color || C.violet); p.setAttribute('stroke-width', 9); p.setAttribute('stroke-linecap', 'round');
    p.setAttribute('marker-end', `url(#ah${scenes.length})`); svg.appendChild(p); const L = p.getTotalLength(); if (l.dashed) p.setAttribute('stroke-dasharray', '2 22'); else p.setAttribute('stroke-dasharray', L);
    sfx(l.t, 'whoosh_s', .3); return { p, L, l }; });
  nodes.forEach(n => { const e = mk('div', 'dnode', S.root, `<div class="ic">${n.icon}</div><div class="lb">${n.label}</div>`); S.add(e, { x: n.x, y: n.y, tin: n.t, kind: 'pop', snd: 'pop', sg: .45 }); n.el = e; });
  S.fns.push(t => paths.forEach(({ p, L, l }) => { const q = eio(sg(t, l.t, l.t + (l.d || .6))); p.style.opacity = q > 0 ? 1 : 0; if (!l.dashed) p.setAttribute('stroke-dashoffset', L * (1 - q)); else p.style.opacity = q; }));
  return { pointAt: (i, q) => { const { p, L } = paths[i]; const pt = p.getPointAtLength(L * cl(q)); return [pt.x, pt.y]; }, nodes: N };
}

/* ---------- bar chart ---------- */
export function Bars(S, x, y, w, rows, o = {}) { // rows: [{label, value, unit, t, color}]
  const max = o.max || Math.max(...rows.map(r => r.value)), rowH = o.rowH || 96;
  rows.forEach((r, i) => { const yy = y + i * rowH;
    const lab = S.text(r.label, x - 28, yy, r.t - .2, o.tout, { size: o.labelSize || 36, kind: 'fade', snd: null }); lab.fn = () => ({ x: -lab.e.offsetWidth / 2 });
    const bar = mk('div', 'bar', S.root, `<span class="v lil">0</span>`, { background: r.color || C.violet, height: rowH * .62 + 'px' });
    S.add(bar, { x: x, y: yy, tin: r.t, tout: o.tout ?? 1e9, kind: 'fade', snd: 'tick', sg: .3, fn: t => { const q = eo(sg(t, r.t, r.t + 1.0)), bw = Math.max(24, w * r.value / max * q);
      bar.style.width = bw + 'px'; const v = bar.querySelector('.v'), val = (r.value * q).toFixed(r.dec || 0) + (r.unit || ''); if (v.textContent !== val) v.textContent = val;
      const out = bw < 150; v.style.position = out ? 'absolute' : ''; v.style.left = out ? bw + 6 + 'px' : ''; v.style.color = out ? (r.color || C.violet) : ''; return { x: bw / 2 }; } }); });
}

/* ---------- start ---------- */
export async function start(o) {
  WIPES = o.wipes || scenes.slice(1).map(s => s.t0);
  CAPS = o.captions || [];
  let EV = EVS.concat(WIPES.map(b => ({ t: b - .2, type: 'whoosh', g: .6, p: 0 })));
  PRESENTER.forEach(([a, b]) => EV.push({ t: a, type: 'presenter', g: 0, p: +(b - a).toFixed(3) }));
  EV.sort((a, b) => a.t - b.t); window.EV = EV; window.DUR = o.dur;
  const share = PRESENTER.reduce((s, [a, b]) => s + (b - a), 0) / o.dur; window.PRESENTER_SHARE = share;
  if (share > .2 && o.fixedT == null) console.warn(`presenter on screen ${(share * 100).toFixed(1)}% > 20%`);
  window.render = async T => {
    const t = o.fixedT ?? T;
    const S = scenes.find(s => t >= s.t0 && t < s.t1) || scenes[scenes.length - 1];
    for (const s of scenes) { const on = s === S; s.root.style.display = s.front.style.display = on ? 'block' : 'none'; s.devices.forEach(d => { if (!on) d.root.style.display = 'none'; }); }
    renderBg(t);
    S.devices.forEach(d => d.render(t));
    for (const it of S.items) renderItem(it, o.itemT ?? t);
    S.fns.forEach(f => f(t));
    renderMascot(t, S.mascot);
    renderConf(t); renderCap(t); renderWipe(t);
    await renderPresenter(t);
  };
  await document.fonts.ready;
  await Promise.all(allImgs.map(i => i.decode().catch(() => console.warn('img fail', i.src))));
  await window.render(0);
  window.READY = true;
}
