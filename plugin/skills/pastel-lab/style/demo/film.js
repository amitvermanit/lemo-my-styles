import { Q, LANG, C, Scene, Diagram, Presenter, Mascot, setSymbols, start, mk, burst, Lens, Bars, sfx, eio, eo, sg, cl, lerp } from './kit.js';

const T = (en, hi) => LANG === 'hi' ? hi : en;
setSymbols(['{ }', '</>', '.edu', '0101', '://', '@', 'IP', '192.168', 'TCP', '.com', '⇄', 'DNS', '{ }', '01', 'UDP', '/', '.in', '#']);

// guide character for this topic: a data packet (an envelope with eyes)
const PACKET = `<svg viewBox="0 0 160 150" width="160" height="150" style="overflow:visible"><g stroke="#2d3436" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
 <ellipse cx="52" cy="142" rx="18" ry="8" fill="#fff"/><ellipse cx="108" cy="142" rx="18" ry="8" fill="#fff"/>
 <g class="armL"><path d="M14 80 Q-6 92 4 110" fill="none"/></g><g class="armR"><path d="M146 80 Q166 92 156 110" fill="none"/></g>
 <rect x="12" y="34" width="136" height="100" rx="18" fill="#fff7d6"/><path d="M14 40 L80 92 L146 40" fill="#ffe08a"/>
 <g class="eyes"><ellipse cx="60" cy="104" rx="7" ry="9" fill="#2d3436"/><ellipse cx="100" cy="104" rx="7" ry="9" fill="#2d3436"/></g>
 <path d="M70 118 Q80 126 90 118" fill="none" stroke-width="4"/><circle cx="80" cy="30" r="10" fill="#ff7675"/></g></svg>`;
Mascot(PACKET, 160, 150);

// a drawn mock phone screen (used when there is no real screenshot)
const settings = box => { box.innerHTML = `
 <div style="padding:58px 26px 0;font-family:Fredoka,'Baloo 2'">
  <div style="font-size:15px;color:#636e72">‹ ${T('Settings', 'सेटिंग्स')}</div>
  <div style="font-size:34px;font-weight:600;margin:6px 0 22px">${T('Network', 'नेटवर्क')}</div>
  ${[['📶', T('Wi-Fi', 'वाई-फ़ाई'), T('Campus-Net', 'कैंपस-नेट')], ['🌐', T('Private DNS', 'प्राइवेट DNS'), T('Automatic', 'स्वचालित')], ['🔒', T('VPN', 'VPN'), T('Off', 'बंद')], ['📡', T('Mobile data', 'मोबाइल डेटा'), T('On', 'चालू')]]
    .map(([i, a, b], k) => `<div style="display:flex;align-items:center;gap:16px;background:#fff;border-radius:22px;padding:18px 20px;margin:0 0 14px;border:3px solid #ece9fb" class="row${k}">
      <div style="font-size:30px">${i}</div><div style="flex:1;font-size:22px;font-weight:600">${a}<div style="font-size:16px;font-weight:500;color:#636e72">${b}</div></div>
      <div style="width:56px;height:32px;border-radius:20px;background:${k == 2 ? '#dfe6e9' : '#00b894'};position:relative"><div style="position:absolute;top:4px;${k == 2 ? 'left:4px' : 'right:4px'};width:24px;height:24px;border-radius:50%;background:#fff"></div></div></div>`).join('')}
  <div style="margin-top:20px;background:#fff3c4;border:3px dashed #f0c34a;border-radius:18px;padding:14px 18px;font-size:18px">💡 ${T('DNS server: 1.1.1.1', 'DNS सर्वर: 1.1.1.1')}</div>
 </div>`; };

const MODE = Q.get('mode') || 'demo';
if (MODE === 'frame') {
  Scene(0, 1, S => {
    S.kicker(T('COMPUTER NETWORKS · LESSON 4', 'कंप्यूटर नेटवर्क · पाठ 4'), 975, 110, 0);
    S.head(T('How DNS finds a website', 'DNS वेबसाइट कैसे ढूँढता है'), 975, 210, 0, 1e9, { size: 78 });
    Diagram(S, [{ id: 'b', x: 725, y: 500, icon: '💻', label: T('Browser', 'ब्राउज़र'), t: 0 }, { id: 'r', x: 975, y: 500, icon: '🗂️', label: T('Resolver', 'रिज़ॉल्वर'), t: 0 }, { id: 'n', x: 1225, y: 500, icon: '🏫', label: T('Name server', 'नेम सर्वर'), t: 0 }],
      [{ from: 'b', to: 'r', t: -1 }, { from: 'r', to: 'n', t: -1 }], { gap: 90 });
    S.pill(T('🔎 www.example.edu → 93.184.216.34', '🔎 www.example.edu → 93.184.216.34'), 975, 760, 0, 1e9, { size: 36, bg: C.cream });
    S.pill(T('From a name to an address in milliseconds', 'नाम से पते तक, मिलीसेकंड में'), 975, 860, 0, 1e9, { size: 34, bg: C.mint });
    S.device('phone', { pose: () => ({ x: 1650, y: 540, r: -4, s: .86, o: 1 }), keys: [{ t: 0, id: 'settings', node: settings }], hls: [{ t0: -1, t1: 9, sel: '.row1', c: C.violet }] });
    S.mascot = { keys: [{ t: -1, x: 850, y: 470, s: .62 }], bubbles: [{ t0: -1, t1: 9, text: T('Where to?', 'कहाँ जाना है?'), side: 'right' }] };
  });
  Presenter('presenter/keyed', 180, [{ t0: -1, t1: 99, mode: 'cut', x: 330, h: 840, clip: 2.4 }]);
  start({ dur: 1, fixedT: .5, itemT: 9, wipes: [], captions: [[0, 9, T('DNS turns a website name into an IP address', 'DNS वेबसाइट के नाम को IP पते में बदलता है')]] });
}

/* ================= DEMO FILM (25.5 s, music + foley, no voice) ================= */
// mock browser (laptop CSS screen 1280×800)
const chrome = (url, body) => `<div style="font-family:Fredoka,'Baloo 2';height:800px;background:#fbfaff">
  <div style="height:44px;background:#ece9fb;display:flex;align-items:center;gap:10px;padding:0 18px"><span style="width:14px;height:14px;border-radius:50%;background:#ff7675"></span><span style="width:14px;height:14px;border-radius:50%;background:#fdcb6e"></span><span style="width:14px;height:14px;border-radius:50%;background:#00b894"></span>
   <span style="margin-left:24px;background:#fff;border-radius:10px 10px 0 0;padding:10px 22px;font-size:16px;align-self:flex-end">${T('New tab', 'नया टैब')}</span></div>
  <div style="height:64px;display:flex;align-items:center;gap:14px;padding:0 22px;background:#fff;border-bottom:2px solid #ece9fb">
   <span style="font-size:22px;color:#b2bec3">‹ ›  ⟳</span><div style="flex:1;height:44px;border-radius:22px;background:#f1efff;display:flex;align-items:center;padding:0 20px;font-size:22px"><span>🔒&nbsp;</span><span class="url">${url}</span></div></div>
  <div class="loadbar" style="height:6px;width:0;background:#6c5ce7"></div>${body}</div>`;
const browser = box => { box.innerHTML = chrome('', `<div style="padding:120px 0;text-align:center;font-size:30px;color:#b2bec3">${T('Type a web address', 'वेब पता लिखें')}</div>`); };
const site = box => { box.innerHTML = chrome('www.example.edu', `
  <div style="margin:26px 40px;border-radius:26px;background:linear-gradient(135deg,#6c5ce7,#a29bfe);color:#fff;padding:40px 46px">
   <div style="font-size:20px;opacity:.85;letter-spacing:2px">EXAMPLE UNIVERSITY</div><div style="font-size:48px;font-weight:600;margin-top:8px">Department of Computer Science</div>
   <div style="font-size:22px;margin-top:10px;opacity:.9">Courses · Research · Admissions 2027</div></div>
  <div style="display:flex;gap:24px;margin:0 40px">${['📚 Courses', '🧪 Labs', '🎓 Admissions'].map(x => `<div style="flex:1;background:#fff;border-radius:22px;padding:30px;font-size:28px;font-weight:600;box-shadow:0 6px 0 #ece9fb">${x}</div>`).join('')}</div>
  <div class="status" style="position:absolute;left:40px;bottom:30px;background:#d9fff3;border-radius:16px;padding:12px 20px;font-size:22px;font-weight:600;color:#008a6e">✓ Connected to 93.184.216.34</div>`); };

if (MODE === 'demo') {
  const DUR = 25.5;
  // 1 · presenter opening
  Scene(0, 3.6, S => {
    S.kicker('COMPUTER NETWORKS · LESSON 4', 1180, 300, .3);
    S.head('How DNS finds', 1180, 430, .55, 1e9, { size: 104 });
    S.head('a website', 1180, 550, .9, 1e9, { size: 104, color: C.teal });
    S.pill('From a name to an address in milliseconds', 1180, 700, 1.6, 1e9, { size: 38, bg: C.mint });
  });
  // 2 · the lookup chain
  let dia;
  Scene(3.6, 11.0, S => {
    S.head('The lookup chain', 960, 130, 3.75, 1e9, { size: 84 });
    const xs = [260, 610, 960, 1310, 1660], ts = [4.0, 4.8, 5.6, 6.4, 7.2];
    const nodes = [['b', '💻', 'Browser'], ['r', '🗂️', 'Resolver'], ['root', '🌐', 'Root server'], ['tld', '🏷️', '.edu server'], ['n', '🏫', 'Name server']].map(([id, icon, label], i) => ({ id, x: xs[i], y: 470, icon, label, t: ts[i] }));
    dia = Diagram(S, nodes, [{ from: 'b', to: 'r', t: 4.55 }, { from: 'r', to: 'root', t: 5.35 }, { from: 'root', to: 'tld', t: 6.15 }, { from: 'tld', to: 'n', t: 6.95 },
      { from: 'n', to: 'b', t: 8.1, d: 1.0, curve: -330, color: C.teal, dashed: true }], { gap: 100 });
    const ip = S.pill('📨 93.184.216.34', 0, 0, 8.3, 10.9, { size: 36, bg: C.cream, kind: 'fade', snd: null });
    ip.fn = t => { const [x, y] = dia.pointAt(4, eio(sg(t, 8.3, 9.6))); return { x, y }; };
    sfx(9.6, 'ding', .7);
    S.pill('Answer: www.example.edu = 93.184.216.34', 960, 905, 9.7, 1e9, { size: 38, bg: C.mint });
    S.mascot = { keys: [{ t: 3.9, x: 260, y: 368, s: .7 }, ...xs.slice(1).map((x, i) => ({ t: ts[i + 1] + .1, x, y: 368, s: .7, h: 180, hop: .45 }))],
      bubbles: [{ t0: 4.1, t1: 5.0, text: 'Where to?', side: 'right' }, { t0: 7.8, t1: 8.9, text: 'Found it!', side: 'left' }], cheer: [[9.6, 10.8]] };
  });
  // 3 · type, resolve, load (drawn laptop screen) + presenter bubble
  Scene(11.0, 17.0, S => {
    S.kicker('IN THE BROWSER', 330, 250, 11.2);
    S.pill('1 · You type a name', 330, 380, 11.6, 1e9, { size: 38, kind: 'left' });
    S.pill('2 · DNS returns the IP', 330, 490, 12.9, 1e9, { size: 38, kind: 'left', bg: C.cream });
    S.pill('3 · The page loads', 330, 600, 13.6, 1e9, { size: 38, kind: 'left', bg: C.mint });
    const typed = 'www.example.edu';
    const lap = S.device('laptop', { pose: t => { const e = eo(sg(t, 11.0, 11.7)); return { x: lerp(2400, 1230, e), y: 500 + Math.sin(t * 1.2) * 8, r: -2 + Math.sin(t * .8) * 1, s: 1 + .12 * eio(sg(t, 13.8, 14.4)) * (1 - eio(sg(t, 15.9, 16.5))), o: 1 }; },
      keys: [{ t: 11.0, id: 'browser', node: browser, fn: (t, pg) => { const n = Math.floor(cl((t - 11.5) / 1.1) * typed.length); const u = pg.querySelector('.url'); const v = typed.slice(0, n) + (n < typed.length && (t * 2 % 1) < .5 ? '|' : ''); if (u.textContent !== v) u.textContent = v;
          pg.querySelector('.loadbar').style.width = 1280 * eo(sg(t, 12.9, 13.5)) + 'px'; } },
        { t: 13.5, id: 'site', node: site, tr: 'fade', d: .3 }],
      taps: [{ t: 12.8, x: 760, y: 130, fixed: true }],
      hls: [{ t0: 13.9, t1: 15.8, sel: '.status', c: C.teal }] });
    for (let k = 11.55; k < 12.6; k += .09) sfx(k, 'key', .35);
    Lens(S, lap, { t0: 14.0, t1: 15.2, node: site, cx: 300, cy: 715, zoom: 1.6, x: 520, y: 860, r: 140 });
  });
  // 4 · why caching matters (bars + phone settings)
  Scene(17.0, 22.0, S => {
    S.head('Why caching matters', 680, 170, 17.15, 1e9, { size: 84 });
    Bars(S, 470, 400, 700, [{ label: 'Cached', value: 2, unit: ' ms', t: 17.9, color: '#00b894' }, { label: 'Full lookup', value: 120, unit: ' ms', t: 18.7, color: '#ff7675' }], { rowH: 160 });
    S.pill('⚡ Cached answers come back ~60× faster', 680, 760, 19.9, 1e9, { size: 40, bg: C.cream });
    S.device('phone', { pose: t => { const e = eo(sg(t, 17.0, 17.7)); return { x: lerp(2300, 1610, e), y: 540 + Math.sin(t * 1.3) * 8, r: -3, s: .92, o: 1 }; },
      keys: [{ t: 17.0, id: 'settings', node: settings }], taps: [{ t: 20.4, x: 215, y: 280 }], hls: [{ t0: 20.6, t1: 21.8, sel: '.row1', c: C.violet }] });
  });
  // 5 · recap
  Scene(22.0, DUR, S => {
    S.head('Recap', 960, 170, 22.15, 1e9, { size: 100 });
    ['✅ DNS maps names to IP addresses', '✅ The resolver asks root → .edu → name server', '✅ Caching makes repeat visits fast'].forEach((s, i) => S.pill(s, 960, 360 + i * 115, 22.5 + i * .5, 1e9, { size: 42, kind: 'up' }));
    S.kicker('NEXT: HOW HTTPS KEEPS IT PRIVATE', 960, 780, 24.1, 1e9, { bg: C.teal });
    burst(24.1, 1640, 900, 22, 700);
    S.mascot = { keys: [{ t: 22.3, x: 1640, y: 960, s: .8 }], cheer: [[24.1, 25.4]] };
  });
  Presenter('presenter/keyed', 180, [{ t0: 0, t1: 3.4, mode: 'cut', x: 380, h: 860, clip: 0 }, { t0: 15.5, t1: 16.9, mode: 'bubble', x: 230, y: 880, h: 260, clip: 3.4 }]);
  start({ dur: DUR });
}
