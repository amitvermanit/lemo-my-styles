// Shared helpers: materials, primitives, textures, surface curves.
import * as THREE from 'three';
import { mulberry } from '/core/lib.js';

export const ROOT = { scene: null };
const mats = {};
export const M = (c, o = {}) => {
  const k = c + JSON.stringify(o, (key, v) => key === 'map' ? (v?.uuid) : v);
  return mats[k] ||= new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? .62, metalness: o.m ?? 0, side: o.ds ? THREE.DoubleSide : THREE.FrontSide,
    map: o.map || null, transparent: !!o.op, opacity: o.op ?? 1, emissive: o.em ?? 0x000000, emissiveIntensity: o.ei ?? 1, depthWrite: o.dw ?? true });
};
export const COL = { skin: 0xc98a62, skinN: 0xd39a72, paint: 0xfbf5ee, hair: 0x2a1c1c, navy: 0x23283f, pink: 0xff8fbc, denim: 0x5d80d6, red: 0xe23b3b,
  white: 0xfbf9ff, mane: 0xff6fb5, mane2: 0xb07cff, gold: 0xffc93a, rose: 0xffb3cf, tyre: 0x2c2b33, purple: 0x7b4fc4, green: 0x3fbf5a, orange: 0xff8a1f,
  blue: 0x3f86ee, trike: 0xff4f93, wicker: 0xd9a55a, tan: 0xc98f55, cream: 0xf6dcb0, steel: 0xc9ced6 };
export function mesh(geo, mat, x = 0, y = 0, z = 0, parent, shadow = true) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = shadow; (parent || ROOT.scene).add(m); return m;
}
export const grp = (x = 0, y = 0, z = 0, parent) => { const g = new THREE.Group(); g.position.set(x, y, z); (parent || ROOT.scene).add(g); return g; };
export const sph = (r, ws = 28, hs = 20) => new THREE.SphereGeometry(r, ws, hs);
export const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 8, 18);
export const cyl = (a, b, h, n = 24, open = false) => new THREE.CylinderGeometry(a, b, h, n, 1, open);
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export function tube(a, b, r, mat, parent) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
  const m = mesh(cap(r, Math.max(.001, L)), mat, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, parent);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return m;
}
// a curve lying on a sphere of radius R (face features). yaw0→yaw1 across, pitch p0→p1 plus a bulge in the middle
export function arc(parent, R, yaw0, yaw1, p0, p1, bulge, r, col, o = {}) {
  const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16, yaw = yaw0 + (yaw1 - yaw0) * u, w = 1 - (2 * u - 1) ** 2, pitch = p0 + (p1 - p0) * u + bulge * w;
    pts.push(new THREE.Vector3(Math.cos(pitch) * Math.cos(yaw) * R, Math.sin(pitch) * R, Math.cos(pitch) * Math.sin(yaw) * R)); }
  return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, r, 8), M(col, { r: .4 }), 0, 0, 0, parent);
}
export const onSphere = (R, yaw, pitch) => [Math.cos(pitch) * Math.cos(yaw) * R, Math.sin(pitch) * R, Math.cos(pitch) * Math.sin(yaw) * R];
export function eye(parent, x, y, z, r, look = [1, 0, 0]) {
  const g = grp(x, y, z, parent), d = new THREE.Vector3(...look).normalize();
  mesh(sph(r), M(0xffffff, { r: .25 }), 0, 0, 0, g);
  const iris = mesh(sph(r * .66), M(0x2b1a14, { r: .2 }), d.x * r * .5, d.y * r * .5, d.z * r * .5, g);
  mesh(sph(r * .2), M(0xffffff, { r: .1, em: 0xffffff, ei: .3 }), d.x * r * .95, r * .28, d.z * r * .95 + r * .12, g, false);
  mesh(sph(r * .1), M(0xffffff, { r: .1 }), d.x * r * .97, -r * .12, d.z * r * .97 - r * .1, g, false);
  g.iris = iris; return g;
}
export function texNoise(base, vary, n = 256, dots = 2600, seed = 1, rep = [1, 1]) {
  const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, n, n); const r = mulberry(seed);
  for (let i = 0; i < dots; i++) { g.fillStyle = vary[Math.floor(r() * vary.length)]; g.globalAlpha = .25 + r() * .35; g.beginPath(); g.ellipse(r() * n, r() * n, 1 + r() * 3, 1 + r() * 2, r() * 3, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(...rep); return t;
}
export function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
// a homemade bat badge (generic bat silhouette, not any brand's logo)
export function batShape(s = 1) {
  const sh = new THREE.Shape(), P = [[0, .18], [.06, .1], [.14, .16], [.34, .12], [.5, .2], [.44, .02], [.3, -.02], [.22, -.12], [.12, -.04], [0, -.16]];
  sh.moveTo(0, .18 * s); for (const [x, y] of P.slice(1)) sh.lineTo(x * s, y * s); for (const [x, y] of P.slice(1, -1).reverse()) sh.lineTo(-x * s, y * s); sh.closePath(); return sh;
}
// 2-bone IK in a plane: from joint (jx, jy) to target (tx, ty) with lengths a, b. knee=+1 bends forward (legs), -1 backward (arms)
export function ik2(jx, jy, tx, ty, a, b, knee = 1) {
  const dx = tx - jx, dy = ty - jy, d = Math.min(Math.hypot(dx, dy), a + b - 1e-4), base = Math.atan2(dx, -dy);
  const A = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d)))), Cn = Math.acos(Math.max(-1, Math.min(1, (a * a + b * b - d * d) / (2 * a * b))));
  return knee > 0 ? [base + A, -(Math.PI - Cn)] : [base - A, Math.PI - Cn];
}
