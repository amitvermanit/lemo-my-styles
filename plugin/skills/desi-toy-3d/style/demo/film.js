// MOMO vs NAYU — The Teddy Rescue. 66 shots on the reference's own cut points, cut to its soundtrack.
import * as THREE from 'three';
import { makePost } from '/core/three/post.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { clamp, lerp, hash, mulberry } from '/core/lib.js';
import { ROOT, M, COL, mesh, grp, sph, cyl, box } from './kit.js';
import { makeMomo, makeNayu, makeTeddy, makeUnicorn, makeTrike, makeVillager, makeOx, pose, walkPose, runPose, reachArm, reachLeg } from './chars.js';
import { buildWorld, W as WD } from './world.js';

const Q = new URLSearchParams(location.search);
const WW = 1920, HH = 1080;
export const DUR = 105.72;
const T = [0, 1.25, 3.708, 5.25, 7.167, 7.875, 9.25, 10, 11.375, 14.083, 15.708, 18, 20.042, 22.083, 22.625, 24.792, 26.75, 27.583, 28.708, 29.625, 30.417, 30.958, 32.5, 34.458, 35.917, 37.542, 38.917, 40.458, 42.792, 44.208, 45.583, 47.5, 48.833, 50.292, 51.667, 53.25, 54.75, 55.542, 57.042, 58.417, 59.375, 60.625, 61.75, 62.375, 62.75, 63.167, 63.75, 66, 67.542, 69.375, 71.083, 73.25, 74.208, 80.125, 80.958, 82.083, 83.625, 85.083, 87.667, 90.083, 92.375, 93.75, 96.5, 97.583, 100.25, 102.667, 105.72];

let renderer, scene, cam, post, sun, hemi, ui;
let momo, nayu, teddy, uni, trike, ox, cart, V = {}, twig, lota, lolly, dust = [], splashP = [], rings = [];
const ss = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ───────── build
function build() {
  scene = new THREE.Scene(); ROOT.scene = scene; scene.fog = new THREE.Fog(0xf3e2c6, 30, 170);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(450, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uSun: { value: V3(1, .1, 0) } },
    vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
    fragmentShader: `varying vec3 vP; uniform vec3 uSun; void main(){ float h = clamp(vP.y, 0., 1.); vec3 top = vec3(.2,.47,.86), hor = vec3(.99,.88,.72);
      vec3 c = mix(hor, top, pow(h, .5)); float s = max(dot(normalize(vP), normalize(uSun)), 0.); c += vec3(1.,.75,.45) * pow(s, 24.) * .55 + vec3(1.,.95,.8) * pow(s, 400.) * 1.5; gl_FragColor = vec4(c, 1.); }` }));
  sky.renderOrder = -1; scene.add(sky); V.sky = sky;
  hemi = new THREE.HemisphereLight(0xcfe4ff, 0xa98a5c, 1.15); scene.add(hemi);
  sun = new THREE.DirectionalLight(0xffdcae, 3.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 80 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
  scene.add(sun); scene.add(sun.target);
  V.rim = new THREE.DirectionalLight(0xffd9a8, 1.0); V.rim.position.set(10, 6, -10); scene.add(V.rim);
  V.lamp = new THREE.PointLight(0xffd8a0, 0, 9, 1.6); scene.add(V.lamp);
  buildWorld(scene);
  momo = makeMomo(); nayu = makeNayu(); teddy = makeTeddy(); uni = makeUnicorn(); trike = makeTrike();
  twig = grp(); mesh(cyl(.008, .01, .2, 6), M(0x8a6a40), 0, 0, 0, twig).rotation.z = Math.PI / 2;
  lota = grp(); const lg = new THREE.LatheGeometry([[0, 0], [.07, .005], [.1, .06], [.085, .13], [.05, .16], [.06, .19], [.055, .2]].map(([x, y]) => new THREE.Vector2(x, y)), 24); mesh(lg, M(COL.steel, { r: .22, m: .85 }), 0, 0, 0, lota);
  lolly = grp(); mesh(cyl(.006, .006, .2, 6), M(0xffffff), 0, .1, 0, lolly); mesh(sph(.05), M(0xff3355, { r: .3 }), 0, .22, 0, lolly);
  // villagers
  V.chaiwala = makeVillager({ top: 0xf2efe6, low: 0xf2efe6, dhoti: true, hair: 0x222222, mus: 0x222222 });
  V.barber = makeVillager({ top: 0xf0ece2, low: 0xe8e2d4, dhoti: true, hair: 0xdedede, beard: 0xe8e8e8, skin: 0xb9805a });
  V.client = makeVillager({ top: 0xf6f3ea, low: 0xf6f3ea, dhoti: true, hair: 0xcfcfcf, foam: true, skin: 0xc08a62 });
  V.pumpman = makeVillager({ top: 0xe9e2d0, low: 0xe9e2d0, dhoti: true, turban: 0xf6f0e0, mus: 0x333333 });
  V.woman1 = makeVillager({ top: 0xd8402e, low: 0xd8402e, sari: 0xe0552e, veil: 0xe0552e, chest: .9 });
  V.woman2 = makeVillager({ top: 0xf0a020, low: 0xf0a020, sari: 0xf2b13a, veil: 0xc8402e, chest: .9 });
  V.driver = makeVillager({ top: 0xf2efe6, low: 0xf2efe6, dhoti: true, turban: 0xf0f0f0, beard: 0xdddddd });
  ox = makeOx(); ox.visible = false;
  cart = grp(); cart.visible = false; mesh(box(1.6, .12, 1.2), M(0x8a5a36, { r: .8 }), 0, .7, 0, cart); for (const k of [-1, 1]) { const w = mesh(new THREE.TorusGeometry(.5, .05, 8, 24), M(0x5a3a22), 0, .5, k * .68, cart); for (let i = 0; i < 4; i++) mesh(box(.95, .03, .03), M(0x5a3a22), 0, .5, k * .68, cart).rotation.z = i * Math.PI / 4; }
  mesh(box(1.5, .6, 1.1), M(0xd9b45a, { r: 1 }), 0, 1.05, 0, cart); tube2(cart);
  for (let i = 0; i < 26; i++) { const d = mesh(sph(.12, 14, 10), new THREE.MeshStandardMaterial({ color: 0xeed9b5, roughness: 1, transparent: true, opacity: .5, depthWrite: false }), 0, 0, 0, null, false); d.visible = false; dust.push(d); }
  for (let i = 0; i < 110; i++) { const d = mesh(sph(.05, 10, 8), new THREE.MeshStandardMaterial({ color: 0xeaf6f6, roughness: .2, transparent: true, opacity: .8, depthWrite: false }), 0, 0, 0, null, false); d.visible = false; splashP.push(d); }
  for (let i = 0; i < 6; i++) { const r = mesh(new THREE.RingGeometry(.9, 1, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .4, depthWrite: false, side: THREE.DoubleSide }), 0, 0, 0, null, false); r.rotation.x = -Math.PI / 2; r.visible = false; rings.push(r); }
}
function tube2(g) { const m = mesh(cyl(.03, .03, 1.4, 8), M(0x5a3a22), 1.4, .75, 0, g); m.rotation.z = Math.PI / 2 - .1; }

// ───────── per-frame helpers
function resetAll() {
  for (const a of [momo, nayu, teddy, uni, trike, ox, cart, twig, lota, lolly, ...Object.values(V).filter(v => v && v.hips)]) { a.visible = false; }
  for (const d of [...dust, ...splashP, ...rings]) d.visible = false;
  for (const a of [momo, nayu, teddy, twig, lota, lolly]) scene.add(a);
  momo.costume(true); momo.cape.scale.set(1, 1, 1); momo.cape.rotation.set(0, 0, 0); momo.expr('smile'); nayu.expr('grin', 'mean'); nayu.smudge.forEach(s => s.visible = false); teddy.shock(false);
  uni.blink(0); uni.head.rotation.set(0, 0, 0); uni.neck.rotation.set(0, 0, 0); uni.u.position.y = 0; uni.u.rotation.set(0, 0, 0);
  teddy.rotation.set(0, 0, 0); teddy.head.rotation.set(0, 0, 0); WD.chai.visible = false; WD.water.visible = false; V.lamp.intensity = 0;
  WD.shafts.forEach(s => s.visible = true); scene.fog.near = 30; scene.fog.far = 170; hemi.intensity = 1.15; sun.intensity = 3.0;
}
function setCam(p, l, fov = 40, roll = 0) { cam.fov = fov; cam.updateProjectionMatrix(); cam.position.copy(p); cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.lookAt(l); cam.userData.look = l.clone(); }
function camMove(u, p0, p1, l0, l1, fov = 40, f1) { const e = ss(u); setCam(p0.clone().lerp(p1, e), l0.clone().lerp(l1, e), f1 ? lerp(fov, f1, e) : fov); }
function sunFrom(target, off = [-14, 11, 10]) { sun.position.set(target.x + off[0], target.y + off[1], target.z + off[2]); sun.target.position.copy(target); V.sky.material.uniforms.uSun.value.set(-off[0], off[1] * .25, -off[2]).normalize(); }
function stand(R, x, y, z, ry, p = {}) { scene.add(R); R.visible = true; R.position.set(x, y, z); R.rotation.set(0, ry, 0); pose(R, p); }
function hold(obj, R, i, off = [0, -.03, 0], rot = [0, 0, 0]) { R.arms[i].hd.add(obj); obj.visible = true; obj.position.set(...off); obj.rotation.set(...rot); }
// unicorn rolling along: distance travelled spins the wheels and bobs it
function uniAt(x, y, z, ry, dist = 0, gallop = 0) { scene.add(uni); uni.visible = true; uni.position.set(x, y, z); uni.rotation.set(0, ry, 0); uni.wheels.forEach(w => w.rotation.z = -dist / .085);
  uni.u.position.y = gallop * Math.abs(Math.sin(dist * 2.6)) * .07; uni.u.rotation.z = gallop * Math.sin(dist * 2.6) * .05; uni.neck.rotation.z = gallop * Math.sin(dist * 2.6 + 1) * .08; }
function rideMomo(arm = 'mane') {
  uni.u.add(momo); momo.visible = true; momo.position.set(-.1, .42, 0); momo.rotation.set(0, 0, 0);
  pose(momo, { legL: [1.3, -1.35, -.6], legR: [1.3, -1.35, .6], lean: .22 });
  if (arm === 'mane') { reachArm(momo, 0, .42, .62, .25); reachArm(momo, 1, .42, .62, .25); }
}
function trikeAt(x, y, z, ry, dist = 0, ride = true) {
  scene.add(trike); trike.visible = true; trike.position.set(x, y, z); trike.rotation.set(0, ry, 0);
  const a = -dist / .2; trike.front.rotation.z = a; trike.back.forEach(b => b.rotation.z = -dist / .13);
  if (!ride) return;
  trike.add(nayu); nayu.visible = true; nayu.position.set(.07, .03, 0); nayu.rotation.set(0, 0, 0);
  pose(nayu, { lean: .22 });
  for (const [i, k] of [[0, 1], [1, -1]]) { const px = .45 + k * .1 * Math.sin(a) - .07, py = .22 - k * .1 * Math.cos(a) - .03; reachLeg(nayu, i, px, py, .05); }
  reachArm(nayu, 0, .29, .66, .1); reachArm(nayu, 1, .29, .66, .1);
}
function teddyIn(where) {
  teddy.visible = true;
  if (where === 'basket') { trike.basket.add(teddy); teddy.position.set(0, -.07, 0); teddy.rotation.set(0, 0, 0); }
  else if (where === 'stool') { scene.add(teddy); teddy.position.set(40, .345, 2.15); teddy.rotation.set(0, -Math.PI / 2 + .3, 0); }
  else if (where === 'uni') { uni.u.add(teddy); teddy.position.set(-.06, .82, 0); teddy.rotation.set(0, 0, 0); }
}
function puffs(src, dist, off = .6, n = 8, base = 0, spread = .3) {
  for (let i = 0; i < n; i++) { const d = dust[base + i]; const age = ((dist * .55 + i / n) % 1); const p = src.localToWorld(V3(-off - age * 1.3, .07 + age * .3, ((i % 4) - 1.5) * spread * .4));
    d.visible = true; d.position.copy(p); d.scale.setScalar(.6 + age * 2.2); d.material.opacity = .5 * (1 - age); }
}
function splash(c, t0, t, big = 1, base = 0, n = 70) {
  const age = t - t0; if (age < 0) return; const r = mulberry(91 + base);
  for (let i = 0; i < n; i++) { const d = splashP[base + i]; const a = r() * 6.283, sp = (1.2 + r() * 2.2) * big, up = (2.5 + r() * 4) * big, life = .9 + r() * .6;
    if (age > life) { d.visible = false; continue; }
    d.visible = true; d.position.set(c.x + Math.cos(a) * sp * age, c.y + up * age - 4.9 * age * age, c.z + Math.sin(a) * sp * age); if (d.position.y < c.y - .05) d.visible = false;
    d.scale.setScalar((.7 + r() * 1.6) * big); d.material.opacity = .85 * (1 - age / life); }
  rings.forEach((g, i) => { const ra = age - i * .25; if (ra < 0 || ra > 2.5) return; g.visible = true; g.position.set(c.x, WD.waterY + .01, c.z); g.scale.setScalar((.3 + ra * 1.6) * big); g.material.opacity = .45 * (1 - ra / 2.5); });
}
function ripple(c, t, k = 1) { rings.forEach((g, i) => { const ra = (t * .8 + i / rings.length) % 1; g.visible = true; g.position.set(c.x, WD.waterY + .01, c.z); g.scale.setScalar(.2 + ra * .7 * k); g.material.opacity = .22 * (1 - ra); }); }
function twigIn(lt) { momo.head.add(twig); twig.visible = true; twig.position.set(.27, -.095, .05 + Math.sin(lt * 16) * .02); twig.rotation.set(0, .55, 0); reachArm(momo, 0, .3, .9 + Math.sin(lt * 16) * .01, .25); momo.expr('grit'); }
function inWater(R, x, z, ry, depth, p = {}) { stand(R, x, WD.waterY - depth, z, ry, p); }

// ───────── the shots: S[i](u, lt, t) with u in 0..1 over the shot and lt its local seconds
const S = [];
// 0–7: dawn on the railway, Momo brushing her teeth with a neem twig
S[0] = (u) => { camMove(u, V3(-30, .55, -30), V3(-28, .6, -30), V3(40, 1.6, -30), V3(40, 1.6, -30), 38); sunFrom(V3(-20, 0, -30), [60, 6, 2]); };
S[1] = (u, lt) => { const x = -1 + u * 1.4; stand(momo, x, .02, -28.6, -.25, walkPose(lt * 5.5, .8)); twigIn(lt);  hold(lota, momo, 1, [0, -.18, 0]);
  setCam(V3(4.4, .9, -25.9), V3(.6, .75, -28.6), 36); sunFrom(V3(0, 0, -29), [40, 7, -4]); momo.expr('smile'); };
S[2] = (u, lt) => { stand(momo, .6, .02, -28.6, -.9, { yaw: .1 }); twigIn(lt);  hold(lota, momo, 1, [0, -.18, 0]);
  camMove(u, V3(2.2, .95, -27.3), V3(2.0, .95, -27.5), V3(.6, .85, -28.6), V3(.6, .88, -28.6), 32); sunFrom(V3(0, 0, -29), [40, 7, -4]); };
S[3] = (u, lt) => { stand(momo, .6, .02, -28.6, -.9, { nod: -.05 }); twigIn(lt);  momo.expr('grit');
  const h = momo.head.getWorldPosition(V3()); camMove(u, h.clone().add(V3(.6, -.05, .55)), h.clone().add(V3(.5, -.05, .45)), h.clone().add(V3(0, -.05, 0)), h.clone().add(V3(0, -.05, 0)), 30); sunFrom(h, [40, 7, -4]); };
S[4] = (u, lt) => { stand(momo, .6, .02, -28.6, -.9, { armR: [.5, .6, .1] }); twigIn(lt); hold(lota, momo, 1, [0, -.18, 0]); const p = lota.getWorldPosition(V3()).add(V3(0, .1, 0));
  camMove(u, p.clone().add(V3(.35, .02, .3)), p.clone().add(V3(.3, .04, .26)), p, p, 30); sunFrom(p, [40, 6, -4]); };
// 5–7: the wall of WANTED posters
S[5] = (u, lt) => { const x = 12.2 + u * 1.2; stand(momo, x, 0, -3.7, 0, walkPose(lt * 5, .7, { yaw: -.6 })); hold(lota, momo, 1, [0, -.18, 0]);  twigIn(lt);
  setCam(V3(16.8, 1.1, -1.2), V3(13.4, 1.0, -4.2), 38); sunFrom(V3(14, 0, -4), [-14, 11, 10]); };
S[6] = (u, lt) => { stand(momo, 13.6, 0, -3.7, -.9, { yaw: -.5, nod: .05 }); twigIn(lt * .3);  momo.expr('grit');
  const h = momo.head.getWorldPosition(V3()); setCam(h.clone().add(V3(.45, .02, .7)), h.clone().add(V3(-.05, 0, -.1)), 30); sunFrom(h, [-14, 11, 10]); };
S[7] = (u) => { const p = WD.posters[1].getWorldPosition(V3()); camMove(u, p.clone().add(V3(.5, -.05, 1.05)), p.clone().add(V3(.35, -.05, .8)), p.clone().add(V3(-.05, 0, 0)), p, 34); sunFrom(p, [-14, 11, 10]); };
// 8–12: Nayu arrives on her tricycle, lures Teddy with a lollipop and takes him
S[8] = (u) => { const x = 27 + u * 11.5; trikeAt(x, 0, .9, 0, x); nayu.expr('grin', 'mean'); teddyIn('stool'); puffs(trike, x, .5, 6);
  setCam(V3(46.5, 1.0, -.6), V3(36, .8, 1.2), 36); sunFrom(V3(40, 0, 1), [-14, 11, 10]); };
S[9] = (u, lt) => { trikeAt(39.3, 0, 1.05, 0, 38.5); teddyIn('stool'); nayu.expr('grin', 'mean'); nayu.head.rotation.set(-.25, -.55, -.2);
  reachArm(nayu, 0, .5 + u * .05, .35, .9); hold(lolly, nayu, 0, [0, -.03, 0], [0, 0, -.5]);
  setCam(V3(41.6, .55, 3.4), V3(39.9, .55, 1.6), 34); sunFrom(V3(40, 0, 1.5), [-14, 11, 10]); };
S[10] = (u, lt) => { trikeAt(39.3, 0, 1.05, 0, 38.5); teddyIn('stool'); nayu.expr('grin', 'up'); nayu.head.rotation.set(-.2, -.75, -.25);
  reachArm(nayu, 0, .55, .38, .9); hold(lolly, nayu, 0, [0, -.03, 0], [0, 0, -.5]); teddy.head.rotation.y = -.3;
  camMove(u, V3(40.1, .62, 2.9), V3(40.05, .64, 2.85), V3(39.6, .95, 1.1), V3(39.6, .95, 1.1), 30); sunFrom(V3(40, 0, 1.5), [-14, 11, 10]); };
S[11] = (u) => { const x = 39.3 + ss(u) * 6; trikeAt(x, 0, 1.05, -.12 * (1 - u), x); teddyIn('basket'); nayu.expr('grin', 'mean'); puffs(trike, x, .5, 6);
  setCam(V3(36.5, 1.15, -1.1), V3(43, .8, 1), 38); sunFrom(V3(42, 0, 1), [-14, 11, 10]); };
S[12] = (u, lt) => { const x = 46 + lt * 2.6; trikeAt(x, 0, .9, 0, x); teddyIn('basket'); nayu.expr('grin', 'mean'); nayu.head.rotation.set(-.1, -.9, 0);
  const h = nayu.head.getWorldPosition(V3()); setCam(h.clone().add(V3(1.5, .05, .9)), h.clone().add(V3(0, -.12, 0)), 32); sunFrom(h, [-14, 11, 10]); };
// 13–14: Momo sees it go
S[13] = (u, lt) => { stand(momo, 20, 0, -.4, 0, { armL: [.3 - u * .3, .4, 0], armR: [.2, .3, 0] }); momo.expr('O'); hold(lota, momo, 1, [0, -.18 - u * .4, 0]);
  setCam(V3(22.2, .8, .8), V3(20, .85, -.4), 32); sunFrom(V3(20, 0, 0), [-14, 11, 10]); };
S[14] = (u, lt) => { const x = 52 + lt * 2.6; trikeAt(x, 0, .6, 0, x); teddyIn('basket'); stand(momo, 20, 0, -.4, 0, { armL: [1.2, .2, -.3] }); momo.expr('O');
  setCam(V3(18.6, 1.05, -1.1), V3(30, .8, .2), 34); sunFrom(V3(26, 0, 0), [-14, 11, 10]); };
// 15–21: inside the hut: the cape, the knot, the mission
S[15] = (u, lt) => { const x = 4.5 - u * 3.8; stand(momo, x, 0, 60, Math.PI, runPose(lt * 9)); momo.costume(false); momo.expr('grit');
  setCam(V3(-1.2, .7, 60.6), V3(2.2, .9, 60), 40); sunFrom(V3(0, 0, 60), [14, 6, 1]); V.lamp.position.set(0, 2, 60); V.lamp.intensity = 2; };
S[16] = (u) => { const p = WD.folded.getWorldPosition(V3()); camMove(u, p.clone().add(V3(.35, .45, -.2)), p.clone().add(V3(.3, .38, -.16)), p, p, 32); sunFrom(p, [14, 6, 1]); V.lamp.position.set(0, 2, 60); V.lamp.intensity = 2;
  stand(momo, .75 - u * .1, 0, 60.95, -Math.PI / 2 - .3, { armL: [.9 + u * .4, .2, 0] }); momo.costume(false); };
S[17] = (u, lt) => { stand(momo, .1, 0, 60.5, Math.PI, { armL: [2.6 - u * 1.4, .4, -.4], armR: [2.6 - u * 1.4, .4, .4] }); momo.costume(true); momo.badge.visible = false; momo.cape.scale.set(1, .3 + u * .7, 1); momo.cape.rotation.z = (1 - u) * -1.2;
  setCam(V3(-1.3, 1.05, 60.25), V3(.1, .8, 60.5), 36); sunFrom(V3(0, 0, 60), [14, 6, 1]); V.lamp.position.set(0, 2, 60); V.lamp.intensity = 2; };
S[18] = (u, lt) => { stand(momo, .1, 0, 60.5, -1.3, { armL: [2.3, 1.9, .15], armR: [2.3, 1.9, -.15], nod: .15 }); momo.expr('grit');
  const p = momo.torso.localToWorld(V3(.1, .34, 0)); setCam(p.clone().add(V3(.18, .05, .38)), p, 28); sunFrom(p, [14, 6, 1]); V.lamp.position.set(0, 2, 60); V.lamp.intensity = 2;
  momo.arms.forEach((a, i) => a.el.rotation.z = 1.9 + Math.sin(lt * 20 + i) * .15); };
S[19] = (u, lt) => { stand(momo, .1, 0, 60.5, -.6, { armL: [2.8, .3, -.2], armR: [.3, .6, .15], lean: -.05 }); momo.expr('grit'); momo.cape.rotation.z = -.25;
  camMove(u, V3(1.4, .65, 61.4), V3(1.35, .6, 61.3), V3(.1, .9, 60.5), V3(.1, .95, 60.5), 34); sunFrom(V3(0, 0, 60), [14, 6, 1]); V.lamp.position.set(0, 2, 60); V.lamp.intensity = 2; };
S[20] = (u, lt) => { stand(momo, .3 + u * .4, 0, 60.1, -u * 1.4, runPose(lt * 9)); momo.expr('grit'); momo.cape.rotation.z = -.9;
  setCam(V3(-.9, .35, 60.2), V3(1.5, 1.1, 60.05), 44); sunFrom(V3(0, 0, 60), [14, 6, 1]); };
S[21] = (u, lt) => { const z = -4.9 + ss(u) * 3.6; stand(momo, -8.65, 0, z, -Math.PI / 2 + .3, runPose(lt * 9.5)); momo.expr('grit'); momo.cape.rotation.z = -.8 - Math.sin(lt * 12) * .15;
  setCam(V3(-4.2, 1.2, 4.2), V3(-8.6, 1.0, -4.2), 38); sunFrom(V3(-8, 0, -4), [-14, 11, 10]); };
// 22–24: the toy unicorn wakes up in the shed
S[22] = (u) => { uniAt(-22, 0, 8.6, Math.PI / 2); uni.blink(1 - ss((u - .25) / .4)); const p = uni.head.localToWorld(V3(.08, .05, .105));
  camMove(u, p.clone().add(V3(.75, .02, .55)), p.clone().add(V3(.68, .02, .5)), p.clone().add(V3(.05, 0, 0)), p.clone().add(V3(.05, 0, 0)), 28); sunFrom(p, [5, 12, -3]); hemi.intensity = .5; };
S[23] = (u, lt) => { const z = 9.6 - ss(u) * 3.4; uniAt(-22, 0, z, Math.PI / 2, 9.6 - z, .5); puffs(uni, 9.6 - z, .55, 5);
  setCam(V3(-22.4, .55, 4.2), V3(-22, .8, 8.5), 40); sunFrom(V3(-22, 0, 8), [5, 12, -3]); hemi.intensity = .6; };
S[24] = (u, lt) => { uniAt(-21.2, 0, 4.4, 0); uni.head.rotation.y = .3; const k = ss((u - .2) / .55);
  if (k < .5) { stand(momo, -21.3, k * .8, 4.85 - k * .5, -Math.PI / 2 + .2, { legL: [.9, -1.4], legR: [-.2, -.3], armL: [2.3, .3], armR: [2.3, .3] }); }
  else { rideMomo(); momo.position.y = .42 + (1 - k) * .3; }
  momo.expr('grit'); setCam(V3(-18.5, 1.05, 6.4), V3(-21.2, .85, 4.4), 36); sunFrom(V3(-21, 0, 4), [-14, 11, 10]); };
// 25–30: the ride
S[25] = (u, lt) => { const x = -6 + lt * 5.2; uniAt(x, 0, -.2, 0, x, 1); rideMomo(); momo.expr('grit'); momo.cape.rotation.z = -1.1 - Math.sin(lt * 14) * .12; puffs(uni, x, .55, 10, 0, .5);
  setCam(V3(-9.5, 1.3, .9), V3(x + 4, 1.0, -.2), 40); sunFrom(V3(x, 0, 0), [14, 7, 6]); };
S[26] = (u, lt) => { const x = 20 + lt * 5.2; uniAt(x, 0, 0, 0, x, 1); rideMomo(); momo.expr('grit'); momo.cape.rotation.z = -1.1;
  const p = uni.head.getWorldPosition(V3()); setCam(V3(x + 2.4, .95, .7), p.clone().add(V3(0, -.25, 0)), 34); sunFrom(p, [-14, 11, 10]); };
S[27] = (u, lt) => { const x = 30 + lt * 5.2; uniAt(x, 0, 0, 0, x, 1); rideMomo(); momo.expr('grit'); const p = uni.head.getWorldPosition(V3());
  setCam(p.clone().add(V3(.55, .05, .75)), p.clone().add(V3(0, -.03, 0)), 30); sunFrom(p, [-14, 11, 10]); };
S[28] = (u, lt) => { const x = 45 + lt * 5.2; uniAt(x, 0, 0, 0, x, 1); rideMomo(); puffs(uni, x, .25, 12, 0, .8); setCam(V3(x - .2, .12, 1.2), V3(x, .18, 0), 40); sunFrom(V3(x, 0, 0), [-14, 11, 10]); };
S[29] = (u, lt) => { const x = 52 + lt * 5.2; uniAt(x, 0, 0, 0, x, 1); rideMomo(); momo.expr('grit'); momo.cape.rotation.z = -1.1 - Math.sin(lt * 14) * .12; puffs(uni, x, .55, 12, 0, .5);
  setCam(V3(x + 9, .9, -.4), V3(x, .85, 0), 30); sunFrom(V3(x, 0, 0), [14, 7, 6]); };
S[30] = (u, lt) => { const x = 60 + lt * 5.2; uniAt(x, 0, 0, 0, x, 1); rideMomo(); const p = uni.badge.getWorldPosition(V3());
  setCam(p.clone().add(V3(.36, .02, .3)), p, 28); sunFrom(p, [-14, 11, 10]); };
// 31–33: the village goes on
S[31] = (u, lt) => { const tp = WD.tea.position; stand(V.chaiwala, tp.x - .1, 0, tp.z - .75, -Math.PI / 2, { armL: [1.0 + u * .8, 1.2], armR: [.8, 1.0] }); WD.kettle.rotation.z = -.6 - u * .3; WD.kettle.position.y = 1.25 + u * .25; WD.chai.visible = true; WD.chai.scale.y = 1 + u * .8; WD.chai.position.y = 1.08 + u * .1;
  setCam(V3(tp.x + 1.3, 1.45, tp.z + 2.3), V3(tp.x - .1, 1.35, tp.z - .5), 34); sunFrom(tp, [-14, 11, 10]); };
S[32] = (u, lt) => { const b = WD.barber.position; stand(V.client, b.x, -.32, b.z, -Math.PI / 2, { legL: [1.5, -1.5], legR: [1.5, -1.5] }); stand(V.barber, b.x + .55, 0, b.z - .3, Math.PI * .85 - Math.PI / 2 * 0 + .5, { armL: [1.4, .9 + Math.sin(lt * 6) * .25], armR: [.6, .8] });
  setCam(V3(b.x + 1.0, 1.35, b.z + 2.6), V3(b.x + .25, 1.25, b.z), 34); sunFrom(b, [-14, 11, 10]); };
S[33] = (u, lt) => { const p = WD.pump.position; WD.pumpHandle.rotation.z = Math.sin(lt * 5) * .25; WD.water.visible = true; stand(V.pumpman, p.x + 1.6, -.25, p.z - .2, -Math.PI / 2 + .5, { legL: [1.5, -1.5], legR: [1.5, -1.5], armL: [.3, .5], armR: [.3, .5] });
  stand(V.woman1, p.x - .55, 0, p.z, 0, { armL: [1.4 + Math.sin(lt * 5) * .3, .3], armR: [1.4 + Math.sin(lt * 5) * .3, .3] });
  setCam(V3(p.x + .9, 1.0, p.z + 2.6), V3(p.x + .6, .8, p.z), 36); sunFrom(p, [-14, 11, 10]); };
// 34–41: the chase
S[34] = (u, lt) => { const x = 150 + lt * 4.2; trikeAt(x, 0, .3, 0, x); teddyIn('basket'); nayu.expr('grin', 'mean'); puffs(trike, x, .5, 8);
  const h = nayu.head.getWorldPosition(V3()); setCam(h.clone().add(V3(1.35, -.15, .95)), h.clone().add(V3(0, -.15, 0)), 32); sunFrom(h, [-14, 11, 10]); };
S[35] = (u, lt) => { const x = 158 + lt * 4.2; trikeAt(x, 0, .3, 0, x); teddyIn('basket'); stand(V.woman1, 163, 0, 2.6, -Math.PI / 2 - (u - .5) * 1.2); stand(V.woman2, 164, 0, 3.2, -Math.PI / 2 - (u - .5) * 1.0, { armL: [.2, 2.2, .3] });
  setCam(V3(166.2, 1.35, 6.0), V3(162.8, 1.2, 2.2), 36); sunFrom(V3(163, 0, 2), [-14, 11, 10]); };
S[36] = (u, lt) => { const x = 170 + lt * 4.2; trikeAt(x, 0, .3, 0, x); teddyIn('basket'); nayu.expr('grin', 'up'); nayu.head.rotation.set(0, -1.1, 0);
  const h = nayu.head.getWorldPosition(V3()); setCam(h.clone().add(V3(-.75, .05, 1.15)), h.clone().add(V3(0, -.08, 0)), 30); sunFrom(h, [-14, 11, 10]); };
S[37] = (u, lt) => { const x = 174 + lt * 4.2; trikeAt(x, 0, -.4, 0, x); teddyIn('basket'); const ux = x - 1.6 + ss(u) * 1.2; uniAt(ux, 0, .55, 0, ux, 1); rideMomo(); momo.expr('grit'); puffs(uni, ux, .55, 8, 0, .5); puffs(trike, x, .5, 6, 8);
  setCam(V3(x - .2, 1.0, 5.2), V3(x - .4, .8, 0), 38); sunFrom(V3(x, 0, 0), [-14, 11, 10]); };
S[38] = (u, lt) => { const x = 181 + lt * 4.2; trikeAt(x, 0, -.3, 0, x); teddyIn('basket'); uniAt(x - .45, 0, .45, 0, x, 1); rideMomo(); momo.expr('grit'); nayu.expr('O', 'worry');
  const h = nayu.head.getWorldPosition(V3()); setCam(h.clone().add(V3(1.6, -.05, .25)), h.clone().add(V3(-.2, -.05, .2)), 32); sunFrom(h, [-14, 11, 10]); };
S[39] = (u, lt) => { const x = 187 + lt * 4.2; trikeAt(x, 0, -.3, 0, x); teddyIn('basket'); uniAt(x - .35, 0, .4, 0, x, 1); rideMomo(); momo.expr('grit'); nayu.expr('O', 'worry'); nayu.head.rotation.y = -.6;
  reachArm(momo, 1, .75, .78, -.9); const h = nayu.head.getWorldPosition(V3()); setCam(h.clone().add(V3(1.0, .1, 1.7)), h.clone().add(V3(-.15, -.15, .2)), 32); sunFrom(h, [-14, 11, 10]); };
S[40] = (u, lt) => { const x = 192 + lt * 4.6; trikeAt(x, 0, 0, 0, x); teddyIn('basket'); nayu.expr('O', 'worry'); const p = trike.localToWorld(V3(.4, .98, .02));
  setCam(p, trike.localToWorld(V3(2.5, .1, 0)), 55); sunFrom(p, [-14, 11, 10]); };
S[41] = (u, lt) => { const x = 198 + lt * 4.6; trikeAt(x, 0, -.5, 0, x); teddyIn('basket'); puffs(trike, x, .5, 8);
  scene.add(ox); ox.visible = true; ox.position.set(204 - lt * 1.2, 0, .8); ox.rotation.y = Math.PI; cart.visible = true; cart.position.set(206.4 - lt * 1.2, 0, .8); cart.rotation.y = Math.PI;
  stand(V.driver, 206.4 - lt * 1.2, .78, .8, Math.PI, { legL: [1.5, -1.4], legR: [1.5, -1.4] });
  const ux = x - 3; uniAt(ux, 0, -.4, 0, ux, 1); rideMomo(); puffs(uni, ux, .55, 8, 8, .5);
  setCam(V3(x + 12, 1.3, 1.4), V3(x + 1, .8, 0), 32); sunFrom(V3(x, 0, 0), [14, 7, 6]); };
// 42–45: four quick faces
S[42] = (u) => { trikeAt(210, 0, 0, 0, 210); teddyIn('basket'); teddy.shock(true); const p = teddy.head.getWorldPosition(V3()); setCam(p.clone().add(V3(.42, .02, .12)), p, 28); sunFrom(p, [-14, 11, 10]); };
S[43] = (u, lt) => { uniAt(212 + lt * 5, 0, 0, 0, 212 + lt * 5, 1); rideMomo(); const p = uni.head.getWorldPosition(V3()); setCam(p.clone().add(V3(.2, .05, .7)), p, 30); sunFrom(p, [-14, 11, 10]); };
S[44] = (u, lt) => { uniAt(214, 0, 0, 0, 214, 1); rideMomo(); momo.expr('grit'); const h = momo.head.getWorldPosition(V3()); setCam(h.clone().add(V3(.75, -.02, .12)), h, 28); sunFrom(h, [-14, 11, 10]); };
S[45] = (u) => { trikeAt(216, 0, 0, 0, 216); teddyIn('basket'); nayu.expr('O', 'worry'); const h = nayu.head.getWorldPosition(V3()); setCam(h.clone().add(V3(.75, -.03, .1)), h, 28); sunFrom(h, [-14, 11, 10]); };
// 46–51: off the bank
const flight = t => { let x, y; if (t < 66) { const e = 1 - (1 - clamp((t - 63.75) / 2.25)) ** 2; x = 237 + e * 10; y = e * 2.4; } else if (t < 71.08) { const e = (t - 66) / 5.08; x = 247 + e * 7; y = 2.4 - e * .8; } else { const e = clamp((t - 71.08) / 2.17); x = 254 + e * 4; y = 1.6 - e * e * 3.7; } const k = clamp((t - 63.75) / 9.5); return { x, y: Math.max(y, WD.waterY - .1), k }; };
S[46] = (u, lt, t) => { const f = flight(t); trikeAt(f.x, f.y, 0, 0, f.x); trike.rotation.z = -f.k * .3; teddyIn('basket'); nayu.expr('O', 'worry');
  const ux = 234 + ss(u) * 4.5; uniAt(ux, 0, .4, 0, ux, 1); rideMomo(); camMove(u, V3(247, -.3, 9.5), V3(248, -.2, 9.2), V3(241, 1.0, 0), V3(245, 1.8, 0), 46); sunFrom(V3(250, 0, 0), [60, 5, -10]); };
S[47] = (u, lt, t) => { const f = flight(t); trikeAt(f.x, f.y, 0, 0, f.x); trike.rotation.z = -.4; scene.add(momo); momo.visible = true;
  const mx = 239.5 + u * 3, my = .9 + Math.sin(u * Math.PI) * .9; momo.position.set(mx, my, .1); momo.rotation.set(0, 0, -.3); pose(momo, { legL: [-.4, -.8], legR: [.5, -1.2], armL: [2.6, .2], armR: [1.4, .3] }); momo.cape.rotation.z = -1.4; momo.expr('grit');
  if (u > .55) { momo.arms[0].hd.add(teddy); teddy.visible = true; teddy.position.set(.05, -.15, 0); teddy.rotation.set(0, 0, 0); } else teddyIn('basket');
  setCam(V3(mx + .3, my + .2, 3.4), V3(mx + .6, my + .1, 0), 36); sunFrom(V3(mx, 0, 0), [60, 5, -10]); };
S[48] = (u, lt, t) => { uniAt(238.6, 0, .3, 0); uni.u.rotation.z = -.12 + Math.sin(lt * 8) * .05; rideMomo('none'); momo.expr('smile'); pose(momo, { legL: [1.3, -1.35, -.6], legR: [1.3, -1.35, .6], armL: [1.5, 1.6, -.3], armR: [1.5, 1.6, .3] });
  momo.arms[0].hd.add(teddy); teddy.visible = true; teddy.position.set(.12, -.05, -.12); teddy.rotation.set(0, -.5, 0);
  setCam(V3(240.2, 1.0, 1.7), V3(238.7, 1.05, .3), 34); sunFrom(V3(239, 0, 0), [60, 5, -10]); };
S[49] = (u, lt, t) => { const f = flight(t); trikeAt(f.x, f.y, 0, 0, f.x); trike.rotation.z = -.35; nayu.expr('O', 'worry'); const h = nayu.head.getWorldPosition(V3());
  setCam(h.clone().add(V3(.95, -.25, .3)), h.clone().add(V3(0, -.2, 0)), 34); sunFrom(h, [60, 5, -10]); };
S[50] = (u, lt, t) => { const f = flight(t); trikeAt(f.x, f.y, 0, 0, f.x); trike.rotation.z = -.5; nayu.visible = true; const p = trike.localToWorld(V3(.42, .98, .02));
  setCam(p, trike.localToWorld(V3(1.4, -1.3, 0)), 58); sunFrom(p, [60, 5, -10]); };
S[51] = (u, lt, t) => { const c = V3(258, WD.waterY, 0); if (lt < .12) { const f = flight(t); trikeAt(f.x, f.y, 0, 0, f.x); } splash(c, 73.32, t, 1.8);
  setCam(V3(254, -1.25, 5), V3(258, -1.0, 0), 40); sunFrom(c, [60, 5, -10]); };
// 52–59: in the pond
const PX = 258;
S[52] = (u, lt, t) => { trikeAt(PX + 1.2, WD.waterY - .3, -.8, .4, 0, false); trike.rotation.z = .5; const up = ss((lt - .6) / .8);
  inWater(nayu, PX, .2, -.6 + Math.sin(lt * 2) * .2, .55 + (1 - up) * .9, { armL: [2.4 + Math.sin(lt * 9) * .5, .4, -.4], armR: [2.4 + Math.cos(lt * 9) * .5, .4, .4] }); nayu.expr('O', 'worry'); nayu.smudge.forEach(s => s.visible = true);
  ripple(V3(PX, 0, .2), lt, 1.2); for (let i = 0; i < 4; i++) { if (lt > 1) splash(V3(PX + .2, WD.waterY, .2), 1 + i * 1.3 + 74.208, t, .35, 70 + i * 10, 10); }
  setCam(V3(PX + 3.2, WD.waterY + .7, 2.2), V3(PX, WD.waterY + .5, .2), 34); sunFrom(V3(PX, WD.waterY, 0), [60, 5, -10]); };
S[53] = (u, lt, t) => { const y = WD.waterY - .2 + Math.max(0, 1.6 - lt * 4); inWater(momo, PX - .8, -.6, .3, -(y - WD.waterY) + .0, { armL: [2.6, .3], armR: [2.6, .3] }); momo.position.y = y - .1; momo.cape.rotation.z = -1.5; momo.expr('grit');
  splash(V3(PX - .8, WD.waterY, -.6), 80.33, t, .9); setCam(V3(PX + .9, WD.waterY + .5, 1.5), V3(PX - .8, WD.waterY + .5, -.6), 36); sunFrom(V3(PX, WD.waterY, 0), [60, 5, -10]); };
S[54] = (u, lt, t) => { inWater(momo, PX - .7, -.3, -.45, .45, { armL: [.8, .4], armR: [1.2, .4] }); momo.expr('grit'); inWater(nayu, PX + .4, .2, Math.PI + .45, .5, { armL: [1.6 - u * 2.2, .2, -.3], armR: [.2, .3] }); nayu.expr('grin', 'mean'); nayu.smudge.forEach(s => s.visible = true);
  splash(V3(PX + .1, WD.waterY, .0), 81.2, t, .55, 0, 40); ripple(V3(PX, 0, 0), lt, 2);
  setCam(V3(PX - .2, WD.waterY + 1.2, 5.2), V3(PX - .1, WD.waterY + .5, 0), 36); sunFrom(V3(PX, WD.waterY, 0), [60, 5, -10]); };
S[55] = (u, lt, t) => { inWater(momo, PX - .7, -.3, -.45, .45, { armL: [.4 + u * 2.4, .3, -.3], armR: [.4, .4] }); momo.expr(u < .4 ? 'O' : 'grit'); splash(V3(PX - .3, WD.waterY, -.2), 82.5, t, .5, 40, 30);
  const h = momo.head.getWorldPosition(V3()); setCam(h.clone().add(V3(.85, -.05, .55)), h, 30); sunFrom(h, [60, 5, -10]); };
S[56] = (u, lt, t) => { inWater(momo, PX - .5 + u * .2, -.2, -.4, .45, { armL: [1.4, .2], armR: [1.2, .5] }); momo.expr('grit'); inWater(nayu, PX + .35, .05, Math.PI + .45 + Math.sin(lt * 7) * .2, .5, { armL: [1.8, .4], armR: [2.2 + Math.sin(lt * 9) * .5, .3] }); nayu.expr('O', 'worry'); nayu.smudge.forEach(s => s.visible = true);
  splash(V3(PX, WD.waterY, 0), 83.8, t, .45, 0, 40); ripple(V3(PX, 0, 0), lt, 2);
  setCam(V3(PX + .8, WD.waterY + 1.0, 4.4), V3(PX, WD.waterY + .5, 0), 34); sunFrom(V3(PX, WD.waterY, 0), [60, 5, -10]); };
S[57] = (u, lt, t) => { inWater(momo, PX - .25, -.15, -.5, .45, { armL: [1.5, .2], armR: [.3, .4] }); momo.expr('grit'); reachArm(momo, 0, .42, .72, -.3);
  inWater(nayu, PX + .3, .05, Math.PI + .6, .5, { armL: [.4, .5], armR: [.4, .5] }); nayu.expr('sheep', 'worry'); nayu.smudge.forEach(s => s.visible = true); ripple(V3(PX, 0, 0), lt, 1.5);
  const h = nayu.head.getWorldPosition(V3()); camMove(u, V3(PX + .4, WD.waterY + .95, 1.9), V3(PX + .35, WD.waterY + .95, 1.75), V3(PX, WD.waterY + .85, 0), V3(PX, WD.waterY + .85, 0), 32); sunFrom(h, [60, 5, -10]); };
S[58] = (u, lt, t) => { const x = PX + 1 + u * 3; inWater(momo, x + .6, .6, .1, .45 - u * .1, walkPose(lt * 4, .6, { armR: [.6, .2], armL: [-.6, .2] })); momo.expr('smile');
  inWater(nayu, x - .2, .5, .1, .5 - u * .1, walkPose(lt * 4 + 2, .5, { armL: [.9, .1] })); nayu.expr('sheep', 'worry'); nayu.smudge.forEach(s => s.visible = true);
  trikeAt(PX + 1.2, WD.waterY - .3, -.8, .4, 0, false); trike.rotation.z = .5; ripple(V3(x, 0, .5), lt, 1.6);
  setCam(V3(x - 4, WD.waterY + 1.4, 6), V3(x + .5, WD.waterY + .6, .5), 34); sunFrom(V3(x, WD.waterY, 0), [60, 5, -10]); };
S[59] = (u, lt, t) => { const k = ss(u); stand(nayu, 297.5 + k * 1.2, -2.25 + k * .2, .6, .1, { legL: [-1, -1.2], legR: [-.4, -1.4], armL: [1.4, .3], armR: [1.2, .3], lean: .9 - k * .3 }); nayu.expr('sheep', 'worry'); nayu.smudge.forEach(s => s.visible = true);
  stand(momo, 296.4 + k * 1.1, -2.42 + k * .2, .3, .1, walkPose(lt * 4, .5)); momo.expr('smile');
  setCam(V3(300.4, -1.55, 3.2), V3(298, -1.75, .5), 36); sunFrom(V3(298, -2, 0), [60, 5, -10]); };
// 60–65: home again
S[60] = (u, lt) => { uniAt(299.4, -2.0, 2.2, .2); uni.position.y = -1.95; uni.rotation.z = .16; teddyIn('uni'); teddy.head.rotation.y = .2; uni.head.rotation.z = Math.sin(lt * 3) * .05;
  const p = uni.badge.getWorldPosition(V3()); setCam(p.clone().add(V3(.9, .05, .9)), p.clone().add(V3(-.2, .1, 0)), 32); sunFrom(p, [60, 5, -10]); };
S[61] = (u, lt) => { const x = 302 + lt * .8; uniAt(x, -1.2, 5.4, 0, x, .4); teddyIn('uni'); setCam(V3(x + 5.5, -.3, 9.5), V3(x, -.7, 5.5), 34); sunFrom(V3(x, -1.2, 5), [60, 5, -10]); };
S[62] = (u, lt) => { const k = ss(u); stand(momo, 302.5 + k * .9, -1.2, 1.2, .2, walkPose(lt * 5, .7)); reachArm(momo, 1, -.25, .45); momo.expr('smile');
  stand(nayu, 301.9 + k * .9, -1.2, .8, .2, walkPose(lt * 5 + 2, .6, { lean: .2 })); nayu.expr('sheep', 'worry'); nayu.smudge.forEach(s => s.visible = true); reachArm(nayu, 0, .3, .5);
  uniAt(305, -1.2, 4.4, -.6); teddyIn('uni'); setCam(V3(306.2, -.4, -1.6), V3(302.6, -.65, 1.2), 36); sunFrom(V3(303, -1.2, 1), [60, 5, -10]); };
S[63] = (u, lt) => { stand(nayu, 304, -1.2, 1, -.6 - u * .3, { armL: [.3, .6], armR: [.3, .6] }); nayu.expr(u < .45 ? 'sheep' : 'grin', u < .45 ? 'worry' : 'mean'); nayu.smudge.forEach(s => s.visible = true); nayu.head.rotation.z = -.1;
  const h = nayu.head.getWorldPosition(V3()); setCam(h.clone().add(V3(1.0, -.15, 1.0)), h.clone().add(V3(.1, -.05, -.25)), 30); sunFrom(h, [60, 5, -10]); };
S[64] = (u, lt) => { const x = 60 + lt * 1.1; uniAt(x + .4, 0, .3, 0, x, .3); teddyIn('uni'); stand(momo, x + .1, 0, -.45, 0, walkPose(lt * 5, .7)); momo.expr('smile'); reachArm(momo, 1, .1, .45);
  stand(nayu, x - .5, 0, -.85, 0, walkPose(lt * 5 + 1.5, .6)); nayu.expr('grin', 'up'); nayu.smudge.forEach(s => s.visible = true);
  const p = uni.badge.getWorldPosition(V3()); setCam(V3(x + 2.2, .35, 1.2), V3(x, .55, -.2), 40); sunFrom(V3(x, 0, 0), [-14, 11, 10]); };
S[65] = (u, lt) => { const x = 66 + lt * 1.1; uniAt(x + .4, 0, .3, 0, x, .3); teddyIn('uni'); stand(momo, x + .1, 0, -.45, 0, walkPose(lt * 5, .7)); stand(nayu, x - .5, 0, -.85, 0, walkPose(lt * 5 + 1.5, .6)); nayu.smudge.forEach(s => s.visible = true);
  camMove(u, V3(57, 1.3, .2), V3(57.5, 1.6, .2), V3(75, 1.0, -.1), V3(76, 1.2, -.1), 36); sunFrom(V3(x, 0, 0), [30, 6, -6]); };

// ───────── words: comic bubbles (Hinglish), titles
const BUB = [
  { t0: 19.5, t1: 22.08, text: 'TEDDY AB MERA HAI!', who: () => nayu.head, at: [1180, 170] },
  { t0: 22.08, t1: 24.79, text: 'ARRE! MERA TEDDY!', fixed: [470, 190], tail: [250, 600] },
  { t0: 29.5, t1: 32.5, text: 'MISSION: TEDDY RESCUE!', fixed: [960, 150], tail: [800, 420], who: () => momo.head },
  { t0: 44.21, t1: 47.5, text: 'UNICORN, TURBO MODE!', fixed: [1350, 150], tail: [1500, 520] },
  { t0: 54.6, t1: 57.04, text: 'PAKAD KE DIKHAO!', fixed: [1350, 160], who: () => nayu.head },
  { t0: 57.04, t1: 59.8, text: 'TEDDY WAPAS KARO!', fixed: [520, 160], tail: [560, 480] },
  { t0: 69.4, t1: 73.2, text: 'AAAAAAAAH!', fixed: [1300, 170], who: () => nayu.head },
  { t0: 85.0, t1: 88.3, text: 'THEEK HAI... TEDDY TUMHARA!', fixed: [1220, 150], who: () => nayu.head },
  { t0: 97.25, t1: 100.25, text: 'NEXT TIME... MAIN HERO!', fixed: [1380, 140], who: () => nayu.head },
];
function scr(p) { const v = p.clone().project(cam); return [(v.x * .5 + .5) * WW, (.5 - v.y * .5) * HH, v.z]; }
function bubble(b, t) {
  const g = ui, size = 62, a = clamp((t - b.t0) / .12) * clamp((b.t1 - t) / .1); if (a <= 0) return null;
  g.font = `${size}px "Lilita One"`; const tw = g.measureText(b.text).width, w = tw + size * 1.5, h = size * 1.95;
  const [x, y] = b.fixed || b.at; let tx, ty;
  if (b.who) { const [hx, hy, hz] = scr(b.who().getWorldPosition(V3()).add(V3(0, .2, 0))); if (hz < 1 && hx > 0 && hx < WW && hy > 0 && hy < HH) { tx = hx; ty = hy - 40; } }
  if (tx === undefined) [tx, ty] = b.tail || [x - w * .1, y + 200];
  const sc = .85 + .15 * clamp((t - b.t0) / .12);
  g.save(); g.globalAlpha = Math.min(1, a * 1.2); g.translate(x, y); g.scale(sc, sc); g.translate(-x, -y);
  g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = '#231a2e'; g.fillStyle = '#ffffff';
  const ang = Math.atan2(ty - y, tx - x), bx = x + Math.cos(ang) * w * .3, by = y + Math.sin(ang) * h * .3, nx = -Math.sin(ang) * 32, ny = Math.cos(ang) * 32;
  g.beginPath(); g.ellipse(x, y, w / 2, h / 2, 0, 0, 7); g.moveTo(bx + nx, by + ny); g.lineTo(tx, ty); g.lineTo(bx - nx, by - ny); g.stroke(); g.fill();
  g.beginPath(); g.ellipse(x, y, w / 2 - 3.5, h / 2 - 3.5, 0, 0, 7); g.fill();
  g.fillStyle = '#e8323c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(b.text, x, y + 4); g.restore();
  return { id: b.text, text: b.text, x0: x - w / 2, y0: y - h / 2, x1: x + w / 2, y1: y + h / 2 };
}
function title(t) {
  const g = ui, out = [];
  const a = clamp((t - .02) / .3) * clamp((4.5 - t) / .35);
  if (a > 0) { g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const s = .82 + .1 * ss((t - .02) / .5); g.translate(1500, 290); g.scale(s, s);
    g.font = '128px "Lilita One"'; g.lineWidth = 16; g.strokeStyle = '#231a2e'; g.strokeText('BABY BATMAN', 0, -90); const gr = g.createLinearGradient(0, -150, 0, -30); gr.addColorStop(0, '#ff6fb5'); gr.addColorStop(1, '#8a4fe0'); g.fillStyle = gr; g.fillText('BABY BATMAN', 0, -90);
    g.save(); g.rotate(-.04); g.fillStyle = '#ffd23a'; g.lineWidth = 7; g.beginPath(); g.roundRect(-150, -8, 300, 96, 18); g.fill(); g.stroke(); g.fillStyle = '#231a2e'; g.font = '72px "Lilita One"'; g.fillText('PART 5', 0, 44); g.restore();
    g.fillStyle = '#7b4fc4'; g.lineWidth = 6; g.beginPath(); g.roundRect(-410, 118, 820, 76, 16); g.fill(); g.stroke(); g.fillStyle = '#ffffff'; g.font = '44px "Lilita One"'; g.fillText('MOMO vs NAYU · THE TEDDY RESCUE', 0, 159); g.restore();
    out.push({ id: 'title', text: 'BABY BATMAN PART 5 MOMO vs NAYU THE TEDDY RESCUE', x0: 1040, y0: 140, x1: 1860, y1: 500 }); }
  const e = clamp((t - 102.75) / .45);
  if (e > 0) { g.save(); g.globalAlpha = e; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.translate(960, 420); const s = .85 + .15 * ss((t - 102.75) / .45); g.scale(s, s);
    g.font = '160px "Lilita One"'; g.lineWidth = 16; g.strokeStyle = '#231a2e'; g.strokeText('THE END', 0, 0); g.fillStyle = '#ffd23a'; g.fillText('THE END', 0, 0);
    if (t > 103.05) { g.globalAlpha = e * clamp((t - 103.05) / .3); g.rotate(-.04); g.fillStyle = '#7b4fc4'; g.strokeStyle = '#231a2e'; g.lineWidth = 7; g.beginPath(); g.roundRect(-250, 85, 500, 96, 18); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.font = '62px "Lilita One"'; g.fillText('...OR IS IT?', 0, 136); }
    g.restore(); out.push({ id: 'end', text: 'THE END ...OR IS IT?', x0: 560, y0: 300, x1: 1360, y1: 620, pass: t < 103.05 }); }
  return out;
}
let lastTexts = [];
export function texts() { return lastTexts; }

// ───────── page
export async function init() {
  const cv = document.getElementById('gl');
  renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(WW, HH, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  try { await document.fonts.load('80px "Lilita One"'); } catch (e) { }
  ui = document.getElementById('ui').getContext('2d');
  cam = new THREE.PerspectiveCamera(40, 16 / 9, .05, 900);
  build();
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .45;
  post = makePost(renderer, scene, cam, WW, HH, { ssaa: 1 });
  post.bloom.strength = .2; post.bloom.threshold = .9; post.vig.uniforms.amt.value = .32; post.vig.uniforms.warm.value = .4; post.vig.uniforms.sat.value = 1.08;
}
export function frame(t) {
  t = Math.min(t, DUR - .001);
  let i = 0; while (i < T.length - 2 && t >= T[i + 1]) i++;
  const lt = t - T[i], u = lt / (T[i + 1] - T[i]);
  resetAll();
  momo.costume(t >= 27.4);
  (S[i] || S[0])(u, lt, t);
  scene.updateMatrixWorld(true);
  const look = cam.userData.look || V3(0, 0, 0), dist = cam.position.distanceTo(look);
  post.dof.focus = dist; post.dof.aper = 1.2 + clamp((40 - cam.fov) / 14) * 2.2; post.dof.maxCoc = cam.fov < 33 ? 12 : 7;
  sun.shadow.camera.updateProjectionMatrix();
  post.composer.render();
  ui.clearRect(0, 0, WW, HH); lastTexts = [];
  for (const b of BUB) { const r = bubble(b, t); if (r) lastTexts.push(r); }
  lastTexts.push(...title(t));
}
