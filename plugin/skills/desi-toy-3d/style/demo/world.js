// The village: railway (z≈-30), tree-lined lane along +x (z≈0), Momo's hut, the poster wall, the shed, the interlude spots,
// the bank at x=240 with the pond below, and the hut interior set (around z=60).
import * as THREE from 'three';
import { M, COL, mesh, grp, sph, cap, cyl, box, texNoise, canvasTex } from './kit.js';
import { hash } from '/core/lib.js';

export const W = {};   // named anchors
const mud = (rep = [1, 1], seed = 7) => texNoise('#c98a55', ['#a86c3e', '#dba270', '#b97b48'], 256, 3000, seed, rep);
const thatch = (rep = [1, 1]) => texNoise('#d6b05a', ['#b08a3a', '#ecd27e', '#c49a44'], 128, 1800, 9, rep);

export function tree(x, z, s = 1, col = 0x5b9a3c, parent) {
  const g = grp(x, 0, z, parent);
  mesh(cyl(.13 * s, .22 * s, 2.6 * s, 10), M(0x7a5236, { r: .9 }), 0, 1.3 * s, 0, g);
  for (const [dx, dy, dz, r] of [[0, 3.1, 0, 1.1], [-.8, 2.7, .3, .8], [.85, 2.8, -.2, .85], [.1, 3.8, -.2, .8], [.4, 2.6, .7, .7]]) mesh(new THREE.IcosahedronGeometry(r * s, 2), M(col, { r: .85 }), dx * s, dy * s, dz * s, g);
  return g;
}
export function palm(x, y, z, s = 1, lean = .2) {
  const g = grp(x, y, z); g.rotation.y = hash(x * 3.1 + z) * 6;
  let px = 0, py = 0; for (let i = 0; i < 8; i++) { const a = lean * i / 8; mesh(cyl(.13 * s, .15 * s, .62 * s, 10), M(0x8a6a48, { r: .9 }), px, py + .31 * s, 0, g).rotation.z = -a; px += Math.sin(a) * .6 * s; py += Math.cos(a) * .6 * s; }
  for (let i = 0; i < 9; i++) { const lf = grp(px, py, 0, g); lf.rotation.set(0, i / 9 * 6.28, 0); const l = mesh(new THREE.ConeGeometry(.22 * s, 1.9 * s, 4), M(0x4f8a35, { r: .8 }), .9 * s, -.25 * s, 0, lf); l.rotation.z = -1.25; l.scale.z = .25; }
  return g;
}
function hut(x, z, ry = 0, w = 3.2, d = 2.6, h = 1.9, door = true, parent) {
  const g = grp(x, 0, z, parent); g.rotation.y = ry;
  mesh(box(w, h, d), M(0xffffff, { r: .95, map: mud([2, 1], 7 + Math.round(x)) }), 0, h / 2, 0, g);
  mesh(box(w + .05, .32, d + .05), M(0xa86c44, { r: .95 }), 0, .16, 0, g);
  const r = mesh(new THREE.CylinderGeometry(1, 1, w + .6, 3, 1), M(0xffffff, { r: 1, map: thatch([3, 1]) }), 0, h + .42, 0, g);
  r.rotation.z = Math.PI / 2; r.rotation.x = -Math.PI / 2; r.scale.set(.95, 1, d / 1.45);
  if (door) mesh(box(.8, 1.4, .06), M(0x4a2e1c, { r: .8 }), -w * .18, .7, d / 2 + .02, g);
  return g;
}
export function posterTex(kind = 'nayu') {
  return canvasTex(512, 648, (g) => {
    g.fillStyle = '#f6ecd2'; g.fillRect(0, 0, 512, 648); g.strokeStyle = '#3a2a20'; g.lineWidth = 8; g.strokeRect(14, 14, 484, 620);
    g.textAlign = 'center'; g.fillStyle = '#d6282f'; g.font = '110px "Lilita One"'; g.fillText('WANTED!', 256, 140);
    g.fillStyle = '#2b2440'; g.font = '62px "Lilita One"'; g.fillText('TEDDY THIEF', 256, 220);
    g.lineWidth = 6; g.strokeStyle = '#2b2440'; g.fillStyle = '#fbf5ee'; g.beginPath(); g.arc(256, 410, 120, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#2b2440'; g.beginPath(); g.arc(256, 400, 138, Math.PI * 1.02, Math.PI * 1.98); g.lineTo(392, 470); g.lineTo(395, 400); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(118, 400); g.lineTo(122, 470); g.lineTo(140, 400); g.fill();
    g.strokeStyle = '#d6282f'; g.lineWidth = 12; g.beginPath(); g.arc(256, 372, 136, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
    for (const k of [-1, 1]) { g.fillStyle = '#3f86ee'; g.beginPath(); g.moveTo(256 + k * 48, 372); g.lineTo(256 + k * 64, 412); g.lineTo(256 + k * 48, 452); g.lineTo(256 + k * 32, 412); g.fill(); g.fillStyle = '#2b2440'; g.beginPath(); g.arc(256 + k * 48, 412, 9, 0, 7); g.fill(); }
    g.fillStyle = '#d6282f'; g.beginPath(); g.arc(256, 450, 15, 0, 7); g.fill();
    g.strokeStyle = '#d6282f'; g.lineWidth = 11; g.beginPath(); g.arc(256, 458, 58, .25, Math.PI - .25); g.stroke();
    g.fillStyle = '#2b2440'; g.font = '34px "Lilita One"'; g.fillText('REWARD: 1 LOLLIPOP', 256, 602);
  });
}

export function buildWorld(scene) {
  // ground (ends at the bank, x = 240)
  const grass = texNoise('#86b94c', ['#6fa33c', '#9ccb5e', '#7aad44'], 256, 4000, 2, [160, 160]);
  const gp = mesh(new THREE.PlaneGeometry(800, 800), M(0xffffff, { r: 1, map: grass }), -160, 0, 0); gp.rotation.x = -Math.PI / 2;
  for (const [x, z, r, h, c] of [[-60, -230, 60, 16, 0x7fa86a], [40, -260, 70, 20, 0x88ad74], [140, -240, 60, 16, 0x7fa86a], [-160, -200, 55, 14, 0x88ad74], [60, 220, 70, 18, 0x88ad74], [520, -60, 80, 22, 0x7fa86a]]) mesh(sph(1, 24, 12), M(c, { r: 1 }), x, -2, z, null, false).scale.set(r, h, r * .6);
  // the lane
  const road = texNoise('#dcbc8c', ['#c9a574', '#ead2a6', '#bf9866'], 256, 3500, 4, [140, 1]);
  mesh(box(290, .02, 3), M(0xffffff, { r: 1, map: road }), 95, .01, 0);
  for (let x = -40; x < 238; x += 9) for (const z of [-3.8, 3.8]) { if (Math.abs(x - 14) < 5 && z < 0) continue; if (Math.abs(x + 8) < 6 && z < 0) continue; tree(x + hash(x + z) * 2, z + (hash(x * 2 + z) - .5), .9 + hash(x + 3 * z) * .3, hash(x - z) > .5 ? 0x5b9a3c : 0x6fae45); }
  // fields
  for (let k = 0; k < 14; k++) mesh(box(16, .05, 10), M(k % 3 ? 0x9bc84e : 0xf2d23a, { r: 1 }), -60 + k * 22, .02, -12 - (k % 2) * 6, null, false);
  for (let k = 0; k < 14; k++) mesh(box(16, .05, 10), M(k % 3 ? 0xa6cf58 : 0x8fbf44, { r: 1 }), -50 + k * 22, .02, 13 + (k % 2) * 5, null, false);
  // railway (z = -30), the opening
  const bal = texNoise('#9a8f86', ['#7d726a', '#b5aba2'], 128, 2000, 5, [200, 1]);
  mesh(box(500, .25, 2.2), M(0xffffff, { r: 1, map: bal }), 0, .12, -30);
  const sl = new THREE.InstancedMesh(box(.2, .07, 1.8), M(0x6b4a32, { r: .9 }), 700); let i = 0;
  for (let x = -250; x < 250 && i < 700; x += .72, i++) sl.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, .28, -30)); sl.count = i; sl.castShadow = sl.receiveShadow = true; scene.add(sl);
  for (const z of [-30.6, -29.4]) mesh(box(500, .07, .07), M(0xbfc4cc, { r: .3, m: .8 }), 0, .35, z);
  mesh(box(.9, 1.4, .7), M(0xe9e6df, { r: .8 }), -6, .7, -27.6); mesh(box(1, .1, .8), M(0x8a8a8a), -6, 1.45, -27.6);   // signal box
  for (let k = 0; k < 12; k++) mesh(box(14, .4, 6), M(0xf2d23a, { r: 1 }), -80 + k * 16, .2, -35 - (k % 2) * 2, null, false);
  for (let k = 0; k < 12; k++) mesh(box(14, .4, 5), M(0xf0cf35, { r: 1 }), -76 + k * 16, .2, -25.2, null, false);
  for (let x = -60; x < 80; x += 14) { mesh(cyl(.06, .08, 4.4, 10), M(0x6b4a32, { r: .9 }), x, 2.2, -32.5); mesh(box(.07, .08, 1.1), M(0x6b4a32), x, 4.1, -32.5); }
  for (let k = 0; k < 16; k++) tree(-90 + k * 13 + hash(k) * 4, -40 - hash(k + 5) * 6, 1 + hash(k + 8) * .3, k % 2 ? 0x5b9a3c : 0x6fae45);
  // Momo's hut (door toward the lane) and the poster wall
  W.momoHut = hut(-8, -6.2, 0, 3.6, 3, 2.1);
  const pw = hut(14, -6, 0, 6, 3, 2.2, false); W.posterWall = pw;
  const pt = posterTex();
  W.posters = [];
  for (const [px, py, r] of [[-1.6, 1.25, .05], [-.4, 1.3, -.04], [.8, 1.22, .03], [2, 1.32, -.02]]) { const p = mesh(new THREE.PlaneGeometry(.75, .95), new THREE.MeshStandardMaterial({ map: pt, roughness: .9 }), px, py, 1.52, pw); p.rotation.z = r; W.posters.push(p); }
  // houses dotted around
  for (let k = 0; k < 9; k++) hut(30 + k * 24 + hash(k) * 6, -9 - hash(k + 1) * 6, (hash(k + 2) - .5) * .4, 3.2, 2.6, 1.9);
  for (let k = 0; k < 7; k++) hut(20 + k * 30 + hash(k + 20) * 6, 11 + hash(k + 21) * 6, Math.PI + (hash(k + 22) - .5) * .4, 3, 2.4, 1.8);
  // Teddy's stool
  W.stool = grp(40, 0, 2.15); mesh(cyl(.17, .17, .05, 20), M(0x8a5a36, { r: .8 }), 0, .32, 0, W.stool); for (const a of [0, 2.1, 4.2]) mesh(cyl(.02, .025, .32, 8), M(0x6a4428), Math.cos(a) * .11, .16, Math.sin(a) * .11, W.stool);
  // the shed (the unicorn's stable) with light through the roof
  const sh = grp(-22, 0, 9); W.shed = sh;
  const wt = mud([2, 1], 31);
  mesh(box(6, 2.6, .2), M(0xffffff, { r: .95, map: wt }), 0, 1.3, 2.5, sh);
  for (const k of [-1, 1]) mesh(box(.2, 2.6, 5), M(0xffffff, { r: .95, map: wt }), k * 3, 1.3, 0, sh);
  for (let k = 0; k < 11; k++) { if (k === 5) continue; mesh(box(.5, .08, 5.4), M(0x8a6a40, { r: .9, map: thatch() }), -2.75 + k * .55, 2.66, 0, sh); }
  for (let y = 0; y < 7; y++) for (let k = 0; k < 9; k++) mesh(cyl(.17, .17, .07, 12), M(0x7a5a3a, { r: 1 }), -2.6 + k * .6 + (y % 2) * .3, .05 + y * .08, 2.2, sh).rotation.x = Math.PI / 2 * 0;   // stacked dung cakes
  for (let k = 0; k < 4; k++) { const st = mesh(new THREE.ConeGeometry(.6, 1.1, 10), M(0xd9b45a, { r: 1 }), -2.2 + k * .5, .5, 1.8 - (k % 2) * .4, sh); }
  const shaft = new THREE.MeshBasicMaterial({ color: 0xfff1c8, transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  W.shafts = [];
  for (const [x, z] of [[0, -.2], [.05, .9], [-.05, -1.2]]) { const s = mesh(new THREE.CylinderGeometry(.18, .55, 2.8, 16, 1, true), shaft, x + .6, 1.3, z, sh, false); s.rotation.z = .22; W.shafts.push(s); }
  const straw = texNoise('#d9b45a', ['#b8913e', '#ecd286'], 128, 1500, 12, [4, 4]);
  mesh(box(5.8, .03, 4.8), M(0xffffff, { r: 1, map: straw }), 0, .02, 0, sh, false);
  // interlude: tea stall, barber's tree, hand pump, charpai
  W.tea = grp(112, 0, -3.1);
  mesh(box(1.6, .08, .7), M(0x8a5a36, { r: .7 }), 0, .85, 0, W.tea); for (const [x, z] of [[-.7, -.3], [.7, -.3], [-.7, .3], [.7, .3]]) mesh(cyl(.03, .03, .85, 8), M(0x6a4428), x, .42, z, W.tea);
  for (let k = 0; k < 5; k++) { const j = mesh(cyl(.09, .09, .22, 16), M(0xf3e6c8, { r: .3, op: .75 }), -.6 + k * .14, 1.0, -.22, W.tea); }
  for (let k = 0; k < 4; k++) mesh(cyl(.035, .03, .1, 12), M(0xdde3ea, { r: .2, m: .6 }), .1 + k * .1, .94, .15, W.tea);
  W.kettle = grp(.25, 1.25, .05, W.tea); mesh(sph(.12, 20, 14), M(COL.steel, { r: .2, m: .8 }), 0, 0, 0, W.kettle).scale.set(1, .85, 1); mesh(cyl(.02, .03, .2, 8), M(COL.steel, { r: .2, m: .8 }), .14, .02, 0, W.kettle).rotation.z = -1;
  W.chai = mesh(cyl(.012, .012, .3, 8), M(0xc08a4a, { r: .2, op: .9 }), .27, 1.08, .05, W.tea, false);
  W.barber = grp(125, 0, 3.4); tree(1.2, .8, 1.25, 0x5b9a3c, W.barber);
  mesh(cyl(.18, .18, .4, 16), M(0x8a5a36), 0, .2, 0, W.barber);
  W.pump = grp(140, 0, -3.2);
  mesh(cyl(.06, .08, 1.1, 12), M(0x3d5a4a, { r: .5, m: .5 }), 0, .55, 0, W.pump); mesh(cyl(.035, .03, .35, 8), M(0x3d5a4a, { m: .5, r: .5 }), .15, .95, 0, W.pump).rotation.z = 1.3;
  W.pumpHandle = grp(-.05, 1.08, 0, W.pump); mesh(cyl(.025, .025, .7, 8), M(0x3d5a4a, { m: .5, r: .5 }), -.3, 0, 0, W.pumpHandle).rotation.z = 1.4;
  W.water = mesh(cyl(.02, .025, .78, 8), M(0xbfe3ff, { r: .1, op: .7 }), .29, .5, 0, W.pump, false);
  mesh(box(.8, .08, .8), M(0x9a948a, { r: .9 }), .2, .04, 0, W.pump);
  mesh(cyl(.12, .1, .25, 16), M(COL.steel, { r: .25, m: .7 }), .29, .13, 0, W.pump);
  const ch = grp(1.6, 0, -.2, W.pump); W.charpai = ch;
  mesh(box(1.8, .06, .9), M(0xe8d6b0, { r: 1, map: texNoise('#e8d6b0', ['#c8b088', '#f4e6c8'], 64, 400, 3, [4, 2]) }), 0, .45, 0, ch); for (const [x, z] of [[-.85, -.4], [.85, -.4], [-.85, .4], [.85, .4]]) mesh(cyl(.04, .04, .45, 8), M(0x6a4428), x, .22, z, ch);
  // the bank, the pond, the far shore
  const cliff = texNoise('#b98a5e', ['#9c6f48', '#cfa274', '#a87b52'], 256, 3500, 17, [30, 2]);
  mesh(box(1, 3.4, 200), M(0xffffff, { r: 1, map: cliff }), 240.5, -1.7, 0);
  for (let k = 0; k < 30; k++) mesh(new THREE.DodecahedronGeometry(.4 + hash(k) * .5, 0), M(0xa87b52, { r: 1 }), 241 + hash(k + 3) * .6, -2.3 + hash(k + 7) * .4, -12 + k * .9, null, false);
  const lowG = mesh(new THREE.PlaneGeometry(500, 400), M(0x7c6a4a, { r: 1 }), 490, -3.4, 0); lowG.rotation.x = -Math.PI / 2;
  W.waterY = -2.0;
  W.pond = mesh(new THREE.PlaneGeometry(64, 200, 1, 1), new THREE.MeshStandardMaterial({ color: 0x4f8a86, roughness: .08, metalness: .35, transparent: true, opacity: .92 }), 272, W.waterY, 0, null, false); W.pond.rotation.x = -Math.PI / 2; W.pond.receiveShadow = true;
  const ramp = mesh(new THREE.PlaneGeometry(10, 200), M(0x8a6a44, { r: 1, map: texNoise('#8a6a44', ['#6e5232', '#a2805a'], 128, 1200, 19, [4, 40]) }), 300, -2.0, 0); ramp.rotation.set(-Math.PI / 2, .16, 0);
  const far = mesh(new THREE.PlaneGeometry(300, 200), M(0xffffff, { r: 1, map: texNoise('#8fb455', ['#7aa044', '#a4c466'], 256, 3000, 21, [60, 40]) }), 455, -1.2, 0); far.rotation.x = -Math.PI / 2;
  mesh(box(150, .02, 2.2), M(0xffffff, { r: 1, map: texNoise('#cdb08a', ['#b8986e', '#e0c6a0'], 128, 1500, 23, [60, 1]) }), 380, -1.18, 6);
  for (let k = 0; k < 22; k++) palm(306 + hash(k) * 40, -1.2, -24 + k * 2.2 + hash(k + 1) * 2, .9 + hash(k + 2) * .4, .15 + hash(k + 3) * .3);
  for (let k = 0; k < 60; k++) { const x = 300 + hash(k + 50) * 5, z = 2 + hash(k + 51) * 10; mesh(new THREE.ConeGeometry(.04, .9 + hash(k + 52) * .7, 5), M(0x6f8f3a, { r: .9 }), x, -1.5, z, null, false); }
  for (let k = 0; k < 8; k++) tree(330 + k * 12, 9 + hash(k + 60) * 3, 1, 0x6fae45).position.y = -1.2;
  // hut interior set (z ≈ 60): a mud room, a doorway at +x, a shelf, a charpai, the cape folded on a box
  const IN = grp(0, 0, 60); W.inside = IN;
  const iw = mud([2, 1], 41);
  mesh(box(4.4, .05, 3.6), M(0xb08058, { r: 1 }), 0, 0, 0, IN, false);
  mesh(box(.2, 2.4, 3.6), M(0xffffff, { r: .95, map: iw }), -2.2, 1.2, 0, IN);
  for (const k of [-1, 1]) mesh(box(4.4, 2.4, .2), M(0xffffff, { r: .95, map: iw }), 0, 1.2, k * 1.8, IN);
  mesh(box(.2, 2.4, 1.3), M(0xffffff, { r: .95, map: iw }), 2.2, 1.2, -1.15, IN); mesh(box(.2, 2.4, 1.3), M(0xffffff, { r: .95, map: iw }), 2.2, 1.2, 1.15, IN); mesh(box(.2, .5, 1), M(0xffffff, { r: .95, map: iw }), 2.2, 2.15, 0, IN);
  for (let k = 0; k < 9; k++) mesh(cyl(.05, .05, 4.6, 8), M(0x6a4a2e, { r: .9 }), -2 + k * .5, 2.42, 0, IN).rotation.x = Math.PI / 2;
  mesh(box(4.6, .05, 3.8), M(0x8a6a40, { r: 1, map: thatch() }), 0, 2.5, 0, IN);
  mesh(box(.4, .05, 1.2), M(0x7a5236), -2.0, 1.3, .9, IN);
  for (let k = 0; k < 4; k++) mesh(cyl(.06, .05, .14, 12), M(COL.steel, { r: .3, m: .6 }), -2.0, 1.4, .5 + k * .25, IN);
  const ci = grp(-1, 0, -1.2, IN); mesh(box(1.8, .06, .8), M(0xe8d6b0, { r: 1 }), 0, .45, 0, ci); for (const [x, z] of [[-.85, -.35], [.85, -.35], [-.85, .35], [.85, .35]]) mesh(cyl(.04, .04, .45, 8), M(0x6a4428), x, .22, z, ci);
  W.trunk = grp(.4, 0, 1.4, IN); mesh(box(.7, .45, .45), M(0x5a7aa8, { r: .6 }), 0, .225, 0, W.trunk); mesh(box(.74, .05, .49), M(0xc9a040, { r: .4, m: .5 }), 0, .45, 0, W.trunk);
  W.folded = grp(.4, .48, 1.4, IN); mesh(box(.5, .06, .32), M(COL.navy, { r: .6 }), 0, 0, 0, W.folded); const fb = mesh(new THREE.CircleGeometry(.08, 24), M(COL.gold), 0, .032, 0, W.folded); fb.rotation.x = -Math.PI / 2;
  const outside = mesh(new THREE.PlaneGeometry(30, 12), new THREE.MeshBasicMaterial({ color: 0xfff0d8 }), 9, 3, 0, IN, false); outside.rotation.y = -Math.PI / 2;
  const og = mesh(new THREE.PlaneGeometry(12, 12), M(0xdcbc8c, { r: 1 }), 6, .01, 0, IN, false); og.rotation.x = -Math.PI / 2;
  return W;
}
