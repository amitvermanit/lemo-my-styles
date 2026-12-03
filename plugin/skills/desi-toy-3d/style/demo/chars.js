// Characters: Momo (hero), Nayu (playful villain), Teddy, the toy unicorn, the tricycle, villagers, the bullock.
// Every person faces +x. A rig = groups for hips, torso, head, two arms (shoulder → elbow) and two legs (hip → knee).
import * as THREE from 'three';
import { M, COL, mesh, grp, sph, cap, cyl, box, tube, arc, onSphere, eye, batShape, ik2, texNoise } from './kit.js';

// ───────── the rig
export function makeRig(o) {
  const s = o.s ?? 1, L1 = .2 * s * (o.leg ?? 1), L2 = .21 * s * (o.leg ?? 1), U1 = .16 * s * (o.arm ?? 1), U2 = .17 * s * (o.arm ?? 1);
  const R = grp(0, 0, 0); R.visible = false;
  const hipY = L1 + L2 + .03 * s, hips = grp(0, hipY, 0, R);
  mesh(sph(.13 * s), M(o.pelvis, { r: .8 }), 0, 0, 0, hips).scale.set(1.1, .75, 1.15);
  const legs = [], arms = [];
  for (const k of [1, -1]) {
    const hp = grp(0, -.02 * s, k * .075 * s, hips); mesh(cap(.054 * s, L1 - .04 * s), M(o.thigh, { r: .7 }), 0, -L1 / 2, 0, hp);
    const kn = grp(0, -L1, 0, hp); mesh(cap(.048 * s, L2 - .05 * s), M(o.shin, { r: .65 }), 0, -L2 / 2, 0, kn);
    const ft = grp(0, -L2, 0, kn); mesh(sph(.058 * s), M(o.shoe, { r: .45 }), .035 * s, -.01 * s, 0, ft).scale.set(1.6, .75, 1.05);
    legs.push({ hp, kn, ft, k });
  }
  const torso = grp(0, 0, 0, hips);
  const tH = (o.torsoH ?? .2) * s; mesh(cap(.13 * s * (o.chest ?? 1), tH), M(o.shirt, { r: .72 }), 0, .1 * s + tH / 2, 0, torso);
  const shY = .14 * s + tH;
  for (const k of [1, -1]) {
    const sh = grp(0, shY, k * .155 * s * (o.chest ?? 1), torso); mesh(cap(.047 * s, U1 - .03 * s), M(o.sleeve, { r: .72 }), 0, -U1 / 2, 0, sh);
    const el = grp(0, -U1, 0, sh); mesh(cap(.041 * s, U2 - .05 * s), M(o.fore, { r: .6 }), 0, -U2 / 2, 0, el);
    const hd = grp(0, -U2, 0, el); mesh(sph(.047 * s), M(o.hand, { r: .55 }), 0, -.01 * s, 0, hd);
    arms.push({ sh, el, hd, k });
  }
  mesh(cyl(.055 * s, .06 * s, .08 * s), M(o.neck, { r: .6 }), 0, shY + .02 * s, 0, torso);
  const head = grp(0, shY + .03 * s + o.headR * .95, 0, torso);
  Object.assign(R, { hips, torso, head, legs, arms, L1, L2, U1, U2, hipY, shY, s });
  return R;
}
// pose: every field optional. legs: [hipZ, knee, hipX], arms: [shZ, elbow, shX]
export function pose(R, p = {}) {
  R.hips.rotation.set(0, p.hipYaw ?? 0, 0); R.hips.position.y = R.hipY + (p.bob ?? 0);
  R.torso.rotation.set(p.twist ?? 0, 0, -(p.lean ?? 0));
  R.head.rotation.set(p.tilt ?? 0, p.yaw ?? 0, p.nod ?? 0);
  R.legs.forEach((l, i) => { const v = (i ? p.legR : p.legL) || [0, 0, 0]; l.hp.rotation.set(v[2] ?? 0, 0, v[0]); l.kn.rotation.set(0, 0, v[1]); l.ft.rotation.set(0, 0, -(v[0] + v[1]) * .5); });
  R.arms.forEach((a, i) => { const v = (i ? p.armR : p.armL) || [0, 0, 0]; a.sh.rotation.set(v[2] ?? 0, 0, v[0]); a.el.rotation.set(0, 0, v[1]); });
}
export function walkPose(ph, amt = 1, extra = {}) {
  const s = Math.sin(ph), c = Math.cos(ph);
  return { legL: [.45 * s * amt, -Math.max(0, -c) * .7 * amt - .08, 0], legR: [-.45 * s * amt, -Math.max(0, c) * .7 * amt - .08, 0],
    armL: [-.45 * s * amt, .35, -.12], armR: [.45 * s * amt, .35, .12], bob: Math.abs(c) * .025 * amt, ...extra };
}
export function runPose(ph, extra = {}) {
  const s = Math.sin(ph), c = Math.cos(ph);
  return { legL: [.8 * s, -Math.max(0, -c) * 1.4 - .2, 0], legR: [-.8 * s, -Math.max(0, c) * 1.4 - .2, 0], armL: [-.9 * s, 1.3, -.15], armR: [.9 * s, 1.3, .15], bob: Math.abs(c) * .05, lean: .18, ...extra };
}
// IK: put a hand / a foot at a point in the rig's own frame (x forward, y up)
export function reachArm(R, i, tx, ty, lift = .12) {
  const a = R.arms[i], hy = R.hips.position.y, sy = hy + R.shY;
  const [t1, t2] = ik2(0, sy, tx, ty, R.U1, R.U2, -1); a.sh.rotation.set(-(a.k) * lift, 0, t1 + (R.torso.rotation.z || 0) * -1); a.el.rotation.set(0, 0, t2);
}
export function reachLeg(R, i, tx, ty, spread = 0) {
  const l = R.legs[i], hy = R.hips.position.y - .02 * R.s;
  const [t1, t2] = ik2(0, hy, tx, ty, R.L1, R.L2, 1); l.hp.rotation.set(-(l.k) * spread, 0, t1); l.kn.rotation.set(0, 0, t2); l.ft.rotation.set(0, 0, -(t1 + t2) * .7);
}

// ───────── Momo
export function makeMomo() {
  const R = makeRig({ s: 1, headR: .23, pelvis: COL.denim, thigh: COL.denim, shin: COL.skin, shoe: COL.red, shirt: COL.pink, sleeve: COL.pink, fore: COL.skin, hand: COL.skin, neck: COL.skin, leg: .95 });
  const h = R.head;
  mesh(sph(.23), M(COL.skin, { r: .55 }), 0, 0, 0, h);
  mesh(new THREE.SphereGeometry(.236, 40, 12, 0, Math.PI * 2, 1.22, .5), M(COL.navy, { r: .45, ds: true }), 0, 0, 0, h);   // homemade mask: a band round the eyes
  for (const k of [-1, 1]) { const e = mesh(new THREE.ConeGeometry(.065, .2, 20), M(COL.navy, { r: .45 }), 0, .3, k * .1, h); e.rotation.x = -k * .3; }
  const fib = 140; for (let i = 0; i < fib; i++) {
    const yy = 1 - (i + .5) / fib * 2, rr = Math.sqrt(1 - yy * yy), th = i * 2.39996, x = Math.cos(th) * rr, z = Math.sin(th) * rr;
    if (yy < -.1 || (x > .35 && yy < .55)) continue;
    const s = .055 + .02 * ((i * 7919 % 13) / 13); mesh(sph(s, 12, 10), M(COL.hair, { r: .85 }), x * .225, yy * .225 + .02, z * .225, h);
  }
  mesh(sph(.09, 16, 12), M(COL.hair, { r: .85 }), -.12, .24, 0, h);
  const sc = mesh(new THREE.TorusGeometry(.07, .022, 10, 24), M(COL.pink), -.09, .19, 0, h); sc.rotation.set(Math.PI / 2, 0, .6);
  h.eyes = [-1, 1].map(k => eye(h, .185, .03, k * .085, .047, [1, 0, k * .25]));
  for (const k of [-1, 1]) mesh(sph(.04), M(0xff8faa, { r: .7 }), .17, -.07, k * .12, h).scale.set(.5, .6, 1);
  mesh(sph(.025), M(COL.skin), .23, -.035, 0, h);
  h.mouth = {
    smile: arc(h, .232, -.22, .22, -.36, -.36, -.08, .01, 0x6a2a2a),
    grit: arc(h, .232, -.16, .16, -.42, -.42, .015, .012, 0x6a2a2a),
    O: (() => { const m = mesh(new THREE.TorusGeometry(.028, .011, 10, 24), M(0x6a2a2a), ...onSphere(.226, 0, -.42), h); m.rotation.y = Math.PI / 2; return m; })(),
  };
  // costume pieces (shown after the change in the hut)
  const cape = grp(-.02, R.shY + .02, 0, R.torso); R.cape = cape;
  mesh(new THREE.CylinderGeometry(.15, .36, .62, 24, 1, true, Math.PI, Math.PI), M(COL.navy, { r: .55, ds: true }), 0, -.31, 0, cape);
  mesh(new THREE.TorusGeometry(.12, .02, 8, 24, Math.PI), M(COL.navy, { r: .5 }), 0, 0, 0, cape).rotation.set(Math.PI / 2, 0, Math.PI / 2);
  const badge = grp(.128, .27, 0, R.torso); R.badge = badge; badge.rotation.y = Math.PI / 2;
  mesh(new THREE.CircleGeometry(.075, 32), M(COL.gold, { r: .5 }), 0, 0, 0, badge);
  mesh(new THREE.ShapeGeometry(batShape(.17)), M(COL.navy, { r: .5 }), 0, 0, .002, badge);
  R.costume = on => { cape.visible = on; badge.visible = on; };
  R.expr = e => { for (const k in h.mouth) h.mouth[k].visible = k === e; };
  R.expr('smile'); R.costume(true);
  return R;
}
// ───────── Nayu
export function makeNayu() {
  const R = makeRig({ s: 1.15, headR: .23 / 1.0, pelvis: COL.purple, thigh: COL.purple, shin: COL.purple, shoe: COL.green, shirt: COL.purple, sleeve: COL.purple, fore: COL.purple, hand: 0xffffff, neck: COL.paint, chest: 1.05, leg: 1.12 });
  const t = R.torso, sY = R.shY;
  mesh(box(.03, .24, .12), M(COL.green, { r: .6 }), .15, sY - .14, 0, t);
  for (const k of [-1, 1]) { const b = mesh(new THREE.ConeGeometry(.045, .09, 16), M(COL.orange, { r: .5 }), .16, sY - .02, k * .045, t); b.rotation.x = k * Math.PI / 2; }
  const h = R.head; h.scale.setScalar(1 / 1.0);
  mesh(sph(.23), M(COL.paint, { r: .5 }), 0, 0, 0, h);
  const hm = M(COL.hair, { r: .55, ds: true });
  mesh(new THREE.SphereGeometry(.262, 48, 32, 0, Math.PI * 2, 0, 2.05), hm, -.06, .035, 0, h).scale.set(.95, 1, 1.03);
  const hb = grp(-.03, .02, 0, h); hb.rotation.z = -.38;
  mesh(new THREE.TorusGeometry(.262, .03, 12, 48, Math.PI), M(COL.red, { r: .45 }), 0, 0, 0, hb).rotation.y = Math.PI / 2;
  for (const k of [-1, 1]) { const d = mesh(new THREE.OctahedronGeometry(.08), M(COL.blue, { r: .5 }), .198, .045, k * .1, h); d.scale.set(.3, 1.6, .85); d.rotation.y = k * .4; }
  h.eyes = [-1, 1].map(k => eye(h, .19, .045, k * .1, .05, [1, 0, k * .15]));
  h.brows = {
    up: [-1, 1].map(k => arc(h, .232, k * .3, k * .58, .43, .4, .03, .009, COL.hair)),
    mean: [-1, 1].map(k => arc(h, .232, k * .3, k * .58, .34, .44, 0, .01, COL.hair)),
    worry: [-1, 1].map(k => arc(h, .232, k * .3, k * .58, .48, .38, 0, .009, COL.hair)),
  };
  mesh(sph(.042), M(COL.red, { r: .3 }), .235, -.025, 0, h);
  h.mouth = {
    grin: arc(h, .233, -.42, .42, -.36, -.36, -.12, .022, COL.red),
    O: (() => { const g = grp(...onSphere(.222, 0, -.45), h); g.rotation.y = Math.PI / 2; mesh(new THREE.TorusGeometry(.045, .018, 10, 24), M(COL.red), 0, 0, 0, g); mesh(new THREE.CircleGeometry(.045, 20), M(0x3a0a12), 0, 0, -.004, g); return g; })(),
    sheep: arc(h, .233, -.2, .2, -.42, -.42, .03, .016, COL.red),
  };
  R.expr = (m, b = 'up') => { for (const k in h.mouth) h.mouth[k].visible = k === m; for (const k in h.brows) h.brows[k].forEach(x => x.visible = k === b); };
  R.expr('grin', 'mean');
  // wet look for the ending: paint smudges
  R.smudge = [-1, 1].map(k => { const d = mesh(sph(.05), M(COL.blue, { r: .3, op: .7 }), ...onSphere(.225, k * .42, -.08), h); d.scale.set(.4, 1.6, .6); d.visible = false; return d; });
  return R;
}
// ───────── Teddy
export function makeTeddy() {
  const g = grp(0, 0, 0); g.visible = false; const fur = M(COL.tan, { r: .95 }), cr = M(COL.cream, { r: .95 });
  mesh(sph(.1), fur, 0, .1, 0, g).scale.set(1, 1.1, .95);
  for (const k of [-1, 1]) { mesh(sph(.04), fur, .03, .02, k * .08, g); mesh(sph(.035), fur, .06, .15, k * .09, g); }
  const hd = grp(0, .26, 0, g); g.head = hd;
  mesh(sph(.085), fur, 0, 0, 0, hd);
  for (const k of [-1, 1]) { mesh(sph(.033), fur, -.01, .075, k * .06, hd); mesh(sph(.018), cr, .005, .075, k * .06, hd); }
  mesh(sph(.038), cr, .07, -.018, 0, hd);
  mesh(sph(.013), M(0x1a1010), .105, -.008, 0, hd);
  hd.eyes = [-1, 1].map(k => mesh(sph(.012), M(0x1a1010, { r: .2 }), .074, .022, k * .033, hd));
  for (const k of [-1, 1]) { const b = mesh(new THREE.ConeGeometry(.03, .05, 12), M(COL.red), .05, -.07, k * .03, hd); b.rotation.x = k * Math.PI / 2; }
  g.shock = on => hd.eyes.forEach(e => e.scale.setScalar(on ? 2.3 : 1));
  return g;
}
// ───────── the toy unicorn (on wheels; it comes alive)
export function makeUnicorn() {
  const g = grp(0, 0, 0); g.visible = false; const u = grp(0, 0, 0, g); g.u = u; const wh = M(COL.white, { r: .45 });
  g.wheels = [];
  for (const [x, z] of [[-.3, -.15], [-.3, .15], [.3, -.15], [.3, .15]]) {
    const wg = grp(x, .085, z, g); g.wheels.push(wg);
    mesh(cyl(.085, .085, .05), M(COL.tyre, { r: .8 }), 0, 0, 0, wg).rotation.x = Math.PI / 2;
    mesh(box(.12, .02, .056), M(COL.white), 0, 0, 0, wg);
    mesh(cyl(.05, .055, .3), wh, x, .3, z * .8, u);
    mesh(cyl(.058, .058, .04), M(COL.gold, { r: .35, m: .3 }), x, .16, z * .8, u);
  }
  const body = mesh(cap(.21, .42), wh, 0, .6, 0, u); body.rotation.z = Math.PI / 2;
  const neck = grp(.3, .78, 0, u); g.neck = neck;
  mesh(cap(.11, .3), wh, .04, .12, 0, neck).rotation.z = -.5;
  const hd = grp(.22, .32, 0, neck); g.head = hd;
  mesh(sph(.17), wh, 0, 0, 0, hd).scale.set(1.15, .95, .95);
  mesh(sph(.11), M(COL.rose, { r: .5 }), .15, -.07, 0, hd).scale.set(1, .9, 1.05);
  for (const k of [-1, 1]) mesh(sph(.014), M(0x9a4a6a), .25, -.06, k * .04, hd);
  hd.eyes = [-1, 1].map(k => eye(hd, .08, .05, k * .105, .045, [1, .05, k * .9]));
  hd.lids = [-1, 1].map(k => { const l = mesh(new THREE.SphereGeometry(.049, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), wh, .08, .05, k * .105, hd); l.rotation.z = -Math.PI / 2; l.visible = false; return l; });
  mesh(new THREE.ConeGeometry(.036, .27, 20), M(COL.gold, { r: .3, m: .35 }), .02, .23, 0, hd).rotation.z = -.3;
  for (const k of [-1, 1]) mesh(new THREE.ConeGeometry(.035, .09, 16), wh, -.08, .15, k * .08, hd).rotation.z = .15;
  [[.12, .46, .07], [.05, .37, .075], [0, .26, .075], [-.04, .15, .07], [-.08, .05, .06]].forEach(([x, y, r], i) => mesh(sph(r), M(i % 2 ? COL.mane2 : COL.mane, { r: .5 }), x - .05, y, 0, neck));
  [[-.45, .68, .07], [-.52, .58, .07], [-.55, .47, .06]].forEach(([x, y, r], i) => mesh(sph(r), M(i % 2 ? COL.mane2 : COL.mane, { r: .5 }), x, y, 0, u));
  mesh(sph(.16), M(COL.mane2, { r: .6 }), -.08, .79, 0, u).scale.set(1.3, .35, 1.25);
  // a bat badge on a chain (the hero's steed)
  const bd = grp(.45, .6, 0, u); g.badge = bd;
  mesh(new THREE.TorusGeometry(.13, .008, 6, 32, Math.PI), M(COL.steel, { r: .25, m: .9 }), -.02, .1, 0, bd).rotation.set(Math.PI / 2, 0, Math.PI / 2 + Math.PI);
  const bb = mesh(new THREE.ExtrudeGeometry(batShape(.36), { depth: .012, bevelEnabled: false }), M(COL.steel, { r: .25, m: .9 }), .015, -.03, 0, bd); bb.rotation.y = Math.PI / 2;
  g.seat = [-.1, .81];
  g.blink = k => hd.lids.forEach(l => { l.visible = k > .02; l.scale.y = 1; l.rotation.z = -Math.PI / 2 + (1 - k) * Math.PI * .5; });
  return g;
}
// ───────── the tricycle (with a basket)
export function makeTrike() {
  const g = grp(0, 0, 0); g.visible = false;
  const tyre = M(COL.tyre, { r: .85 }), pk = M(COL.trike, { r: .35, m: .25 }), chrome = M(0xdfe3ea, { r: .2, m: .9 });
  const fw = grp(.45, .22, 0, g); g.front = fw;
  mesh(new THREE.TorusGeometry(.2, .038, 14, 40), tyre, 0, 0, 0, fw);
  mesh(cyl(.165, .165, .03, 32), M(0xffffff, { r: .4 }), 0, 0, 0, fw).rotation.x = Math.PI / 2;
  for (let i = 0; i < 3; i++) { const sp = mesh(box(.32, .012, .034), pk, 0, 0, 0, fw); sp.rotation.z = i * Math.PI / 3; }
  const crank = grp(0, 0, 0, fw); g.crank = crank;
  for (const k of [-1, 1]) { mesh(box(.02, .1, .02), chrome, 0, -k * .05, k * .08, crank); mesh(box(.07, .02, .05), M(0x333333), 0, -k * .1, k * .1, crank); }
  g.back = [];
  for (const z of [-.23, .23]) { const bw = grp(-.32, .16, z, g); g.back.push(bw); mesh(new THREE.TorusGeometry(.13, .032, 12, 32), tyre, 0, 0, 0, bw); mesh(cyl(.1, .1, .025, 24), M(0xffffff, { r: .4 }), 0, 0, 0, bw).rotation.x = Math.PI / 2; mesh(box(.2, .012, .03), pk, 0, 0, 0, bw); }
  tube([-.32, .16, -.23], [-.32, .16, .23], .025, pk, g);
  tube([-.32, .18, 0], [.38, .55, 0], .035, pk, g);
  tube([.45, .22, 0], [.38, .66, 0], .03, pk, g);
  tube([.36, .68, -.2], [.36, .68, .2], .022, chrome, g);
  for (const k of [-1, 1]) mesh(cap(.03, .06), M(0xffffff), .36, .68, k * .22, g).rotation.x = Math.PI / 2;
  mesh(sph(.025), chrome, .36, .73, .12, g);   // the bell
  mesh(cyl(.035, .035, .02), chrome, .36, .755, .12, g);
  tube([.02, .3, 0], [.07, .5, 0], .03, pk, g);
  mesh(sph(.12), M(0x1e1e24, { r: .7 }), .07, .53, 0, g).scale.set(1.2, .35, 1);
  const bk = texNoise('#d9a55a', ['#a8742e', '#f0c27a'], 128, 900, 3);
  const basket = grp(.6, .6, 0, g); g.basket = basket;
  mesh(new THREE.CylinderGeometry(.17, .14, .17, 20, 1, true), M(0xffffff, { r: .9, map: bk, ds: true }), 0, 0, 0, basket).scale.set(.75, 1, 1);
  mesh(new THREE.CircleGeometry(.14, 20), M(0x9a6a30, { r: .9 }), 0, -.08, 0, basket).rotation.x = -Math.PI / 2;
  mesh(new THREE.TorusGeometry(.17, .012, 8, 32), M(0xb8823c, { r: .8 }), 0, .085, 0, basket).rotation.x = Math.PI / 2;
  g.seat = [.07, .56];
  return g;
}
// ───────── villagers (one rig, many costumes)
export function makeVillager(o) {
  const R = makeRig({ s: 1.6, headR: .21 * 1.6 * .62, pelvis: o.low, thigh: o.low, shin: o.dhoti ? o.low : COL.skin, shoe: o.shoe ?? 0x6b4a32, shirt: o.top, sleeve: o.top, fore: o.sleeveLong ? o.top : (o.skin ?? COL.skin),
    hand: o.skin ?? COL.skin, neck: o.skin ?? COL.skin, chest: o.chest ?? 1, torsoH: .22 });
  const h = R.head, r = .21;
  mesh(sph(r), M(o.skin ?? COL.skin, { r: .6 }), 0, 0, 0, h);
  if (o.hair) mesh(new THREE.SphereGeometry(r * 1.04, 32, 16, 0, Math.PI * 2, 0, 1.25), M(o.hair, { r: .8 }), -.02, .01, 0, h);
  if (o.turban) mesh(new THREE.TorusGeometry(r * .82, r * .32, 12, 28), M(o.turban, { r: .8 }), -.01, r * .55, 0, h).rotation.x = Math.PI / 2;
  if (o.veil) mesh(new THREE.SphereGeometry(r * 1.12, 32, 16, Math.PI + 1.1, Math.PI * 2 - 2.2, 0, 2.2), M(o.veil, { r: .8, ds: true }), -.02, .02, 0, h);
  for (const k of [-1, 1]) { mesh(sph(.022), M(0x1a1010, { r: .3 }), .19, .03, k * .065, h); }
  if (o.mus) { const m = arc(h, r + .003, -.2, .2, -.22, -.22, -.04, .018, o.mus); }
  if (o.beard) mesh(new THREE.SphereGeometry(r * 1.02, 32, 16, Math.PI * .55, Math.PI * .9, 1.75, 1.0), M(o.beard, { r: .9 }), 0, 0, 0, h).rotation.y = Math.PI;
  if (o.foam) mesh(new THREE.SphereGeometry(r * 1.05, 32, 16, Math.PI * .6, Math.PI * .8, 1.7, 1.0), M(0xffffff, { r: .9 }), 0, 0, 0, h).rotation.y = Math.PI;
  if (o.dhoti) mesh(new THREE.CylinderGeometry(.2, .26, .62, 20, 1, true), M(o.low, { r: .9, ds: true }), 0, -.3, 0, R.hips);
  if (o.sari) { mesh(new THREE.CylinderGeometry(.2, .32, .74, 20, 1, true), M(o.sari, { r: .8, ds: true }), 0, -.36, 0, R.hips); mesh(box(.04, .5, .26), M(o.sari, { r: .8 }), .1, .22, 0, R.torso).rotation.z = -.35; }
  return R;
}
export function makeOx() {
  const g = grp(0, 0, 0); const hide = M(0xe8e0d2, { r: .9 });
  mesh(cap(.32, .9), hide, 0, .95, 0, g).rotation.z = Math.PI / 2;
  for (const [x, z] of [[-.45, -.18], [-.45, .18], [.45, -.18], [.45, .18]]) mesh(cyl(.07, .06, .75), hide, x, .4, z, g);
  mesh(sph(.12), hide, .2, 1.35, 0, g).scale.set(1.4, .8, 1);   // hump
  const hd = grp(.85, 1.05, 0, g); mesh(cap(.15, .25), hide, 0, 0, 0, hd).rotation.z = -1.2; mesh(sph(.12), M(0x4a4038), .2, -.1, 0, hd);
  for (const k of [-1, 1]) { const ho = mesh(new THREE.ConeGeometry(.04, .3, 12), M(0x5a4a3a), -.05, .2, k * .12, hd); ho.rotation.x = -k * .5; }
  return g;
}
