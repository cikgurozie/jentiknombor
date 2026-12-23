/* pupils.js — budak lelaki dan budak perempuan, dan tangan yang menjentik */
import * as THREE from 'three';
import { G, Builder, softEdge, toonVC, toonVC2, rng, lerp } from './art.js';

export const SKIN = { boy: 0xe2a273, girl: 0xf0bd92 };
const NAVY = 0x2c4068, NAVY2 = 0x3a5282, SHIRT = 0xfdfcf8, SHADE = 0xd9dee6, HAIR = 0x2b2624, HAIR2 = 0x433b37, SHOE = 0x26242a;
const FW = 384, FH = 288;
function drawFace(x, girl, look, blink) {
  x.clearRect(0, 0, FW, FH); const cx = FW / 2, ey = 146, dx = 74, ew = 31, eh = 40, closed = blink || look === 'happy';
  for (const s of [-1, 1]) {
    const X = cx + s * dx; x.lineCap = x.lineJoin = 'round';
    const lift = look === 'wow' ? -9 : 0; x.strokeStyle = '#2f2521'; x.lineWidth = girl ? 5 : 8; x.beginPath(); x.moveTo(X - 25, ey - 58 + lift + (s < 0 ? 4 : -4)); x.quadraticCurveTo(X, ey - 72 + lift, X + 25, ey - 58 + lift + (s < 0 ? -4 : 4)); x.stroke();
    if (closed) { x.strokeStyle = '#2c1c14'; x.lineWidth = 8; x.beginPath(); if (look === 'happy') { x.moveTo(X - 25, ey + 12); x.quadraticCurveTo(X, ey - 24, X + 25, ey + 12); } else { x.moveTo(X - 25, ey + 4); x.quadraticCurveTo(X, ey + 18, X + 25, ey + 4); } x.stroke(); }
    else {
      x.fillStyle = '#fffdf8'; x.beginPath(); x.ellipse(X, ey, ew, eh, 0, 0, 7); x.fill();
      const g = x.createLinearGradient(0, ey - eh, 0, ey + eh); g.addColorStop(0, '#22140f'); g.addColorStop(0.55, '#4b2d20'); g.addColorStop(1, '#8d5638'); x.fillStyle = g; x.beginPath(); x.ellipse(X - s * 3, ey + 2, ew * 0.8, eh * 0.86, 0, 0, 7); x.fill();
      x.fillStyle = '#170d09'; x.beginPath(); x.ellipse(X - s * 3, ey, ew * 0.4, eh * 0.45, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(X - s * 3 - 8, ey - 14, 8.5, 10.5, 0, 0, 7); x.fill(); x.beginPath(); x.arc(X - s * 3 + 9, ey + 15, 4.5, 0, 7); x.fill();
      x.strokeStyle = '#2c1c14'; x.lineWidth = girl ? 9 : 7; x.beginPath(); x.moveTo(X - ew - 1, ey - 12); x.quadraticCurveTo(X, ey - eh - 13, X + ew + 1, ey - 12); x.stroke();
      if (girl) { x.lineWidth = 5; x.beginPath(); x.moveTo(X + s * ew, ey - 14); x.lineTo(X + s * (ew + 11), ey - 24); x.moveTo(X + s * (ew + 1), ey - 6); x.lineTo(X + s * (ew + 12), ey - 11); x.stroke(); }
    }
    x.fillStyle = `rgba(238,112,92,${girl ? 0.4 : 0.22})`; x.beginPath(); x.ellipse(cx + s * 106, ey + 55, 25, 14, 0, 0, 7); x.fill();
  }
  x.strokeStyle = 'rgba(120,64,38,.75)'; x.lineWidth = 5; x.beginPath(); x.moveTo(cx - 6, ey + 42); x.quadraticCurveTo(cx, ey + 48, cx + 6, ey + 42); x.stroke();
  const my = ey + 78, o = look === 'happy' ? 27 : 19;
  if (look === 'happy' || look === 'smile') { x.fillStyle = '#7c2a20'; x.beginPath(); x.moveTo(cx - 30, my - 9); x.quadraticCurveTo(cx, my - 1, cx + 30, my - 9); x.quadraticCurveTo(cx + 22, my + o, cx, my + o); x.quadraticCurveTo(cx - 22, my + o, cx - 30, my - 9); x.fill(); x.save(); x.clip(); x.fillStyle = '#fffaf2'; x.fillRect(cx - 30, my - 12, 60, 12); x.fillStyle = '#e2736a'; x.beginPath(); x.ellipse(cx, my + o, 16, 9, 0, 0, 7); x.fill(); x.restore(); x.strokeStyle = '#4b2318'; x.lineWidth = 4; x.stroke(); }
  else { x.strokeStyle = '#5b2c1d'; x.lineWidth = 6; x.beginPath(); x.moveTo(cx - 20, my - 4); x.quadraticCurveTo(cx, my + 12, cx + 20, my - 4); x.stroke(); }
}
const badge = (b, x, y, z, ry) => { b.add(G.slab([[-0.028, 0.034], [0.028, 0.034], [0.028, -0.012], [0, -0.038], [-0.028, -0.012]], 0.008), 0xd8453c, { p: [x, y, z], r: [0, ry, 0] }); b.add(G.box(0.036, 0.018, 0.008), 0xf6c945, { p: [x, y + 0.012, z + 0.004], r: [0, ry, 0] }); };

export function makePupil(girl) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); const skin = SKIN[girl ? 'girl' : 'boy'], b = new Builder(), D = 0.78;
  const tube = (r0, r1, y0, y1, seg = 14) => { const g = new THREE.CylinderGeometry(r1, r0, y1 - y0, seg, 1); g.translate(0, (y0 + y1) / 2, 0); return g; }, S = [1, 1, D];
  b.add(G.cyl(0.062, 0.075, 0.14, 12), skin, { p: [0, 0.87, 0] });
  if (girl) {
    b.add(tube(0.215, 0.19, 0.1, 0.42), NAVY, { s: S, top: NAVY2, flat: true });
    b.add(tube(0.245, 0.15, 0.33, 0.85), SHADE, { s: S, top: SHIRT, flat: true });
  } else {
    b.add(tube(0.178, 0.17, 0.37, 0.53), NAVY, { s: S, top: NAVY2 }); b.add(tube(0.18, 0.18, 0.51, 0.548), SHOE, { s: S }); b.add(G.box(0.055, 0.042, 0.02), 0xc9ced4, { p: [0, 0.529, 0.143] });
    b.add(tube(0.183, 0.155, 0.545, 0.82), SHADE, { s: S, top: SHIRT, flat: true }); b.add(G.ball(0.157, 14), SHIRT, { p: [0, 0.81, 0], s: [1.04, 0.42, 0.8] });
    for (const s of [-1, 1]) b.add(G.slab([[0, 0], [s * 0.085, 0.03], [s * 0.09, -0.025], [s * 0.04, -0.06]], 0.016), 0xffffff, { p: [0, 0.853, 0.118], r: [-0.35, 0, 0] });
    b.add(G.ball(0.026, 8), NAVY, { p: [0, 0.835, 0.135], s: [1, 0.9, 0.7] }); b.add(G.slab([[-0.018, 0], [0.018, 0], [0.036, -0.2], [0, -0.245], [-0.036, -0.2]], 0.018), NAVY, { p: [0, 0.825, 0.135], r: [-0.07, 0, 0], top: NAVY2 });
    badge(b, 0.09, 0.735, 0.128, 0.45);
  }
  body.add(b.build({ outline: 0.009, material: toonVC2 }));
  const legs = [-1, 1].map(s => { const l = new Builder(); if (girl) { l.add(G.cyl(0.045, 0.045, 0.2, 10), 0xffffff, { p: [0, -0.27, 0] }); } else l.add(G.cyl(0.088, 0.082, 0.36, 12), NAVY, { p: [0, -0.16, 0], top: NAVY2 }); l.add(G.ball(0.075, 12), SHOE, { p: [0, -0.35, 0.035], s: [0.88, 0.55, 1.45] }); const g = new THREE.Group(); g.add(l.build({ outline: 0.009 })); g.position.set(s * 0.088, 0.39, 0); body.add(g); return g; });
  const arms = [-1, 1].map(s => {
    const a = new Builder(); a.add(G.capsule(0.045, 0.24), skin, { p: [0, -0.15, 0] }); a.add(G.ball(0.054, 10), skin, { p: [0, -0.335, 0.004], s: [0.85, 1.05, 0.7] }); a.add(G.capsule(0.016, 0.03, 5), skin, { p: [-s * 0.04, -0.325, 0.03], r: [0.3, 0, -s * 0.7] }); for (let i = 0; i < 3; i++) a.add(G.capsule(0.0165, 0.035, 6), skin, { p: [(i - 1) * 0.027, -0.39, 0.004] });
    if (girl) a.add(G.cyl(0.055, 0.082, 0.31, 12), SHADE, { p: [0, -0.135, 0], top: SHIRT, flat: true }); else a.add(G.cyl(0.062, 0.088, 0.17, 12), SHADE, { p: [0, -0.065, 0], top: SHIRT, flat: true }); a.add(G.ball(0.063, 10), SHIRT, { p: [0, 0.01, 0] });
    const g = new THREE.Group(); g.add(a.build({ outline: 0.009, material: toonVC2 })); g.position.set(s * 0.16, 0.78, 0); g.rotation.order = 'YXZ'; body.add(g); return g;
  });

  const head = new THREE.Group(); head.position.y = 0.92; body.add(head); const HR = 0.335, HC = 0.29, h = new Builder();
  h.add(G.ball(HR, 26), skin, { p: [0, HC, 0], s: [1, 0.93, 0.94] }); h.add(G.ball(HR * 0.72, 18), skin, { p: [0, HC - 0.13, 0.045], s: [1.08, 0.78, 0.98] });
  if (!girl) for (const s of [-1, 1]) { h.add(G.ball(0.07, 12), skin, { p: [s * 0.332, HC - 0.03, -0.01], s: [0.5, 1, 0.8] }); h.add(G.ball(0.04, 8), 0xc07c50, { p: [s * 0.352, HC - 0.03, 0.012], s: [0.4, 1, 0.8] }); }
  head.add(h.build({ outline: 0.01 }));
  const cv = document.createElement('canvas'); cv.width = FW; cv.height = FH; const cx = cv.getContext('2d'), ft = new THREE.CanvasTexture(cv); ft.colorSpace = THREE.SRGBColorSpace; ft.anisotropy = 4;
  const face = new THREE.Mesh(new THREE.SphereGeometry(HR * 1.012, 24, 18, Math.PI / 2 - 0.92, 1.84, 0.98, 1.36), new THREE.MeshBasicMaterial({ map: ft, transparent: true, depthWrite: false })); face.position.set(0, HC, 0.012); face.scale.set(1, 0.95, 0.97); head.add(face);
  const R = rng(girl ? 35 : 21), t = new Builder();
  if (girl) {
    /* tudung: satu kelongsong dengan lubang muka, dan kain jatuh atas bahu */
    const N = 30, M = 13, pos = [], idx = [], F = (i) => { const a = i / N * 6.2832; return [Math.sin(a) * 0.255, HC - 0.045 + Math.cos(a) * 0.262, 0.2]; };
    for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const a = i / N * 6.2832, f = F(i % N), k = j / M, th = 0.92 + (Math.PI - 0.92) * k, rr = HR * 1.13, x = Math.sin(a) * Math.sin(th) * rr, y = Math.cos(a) * Math.sin(th) * rr, z = Math.cos(th) * rr, m = Math.min(1, k * 7); pos.push(lerp(f[0], x, m), lerp(f[1], y + HC + 0.01, m), lerp(f[2] + 0.03, z - 0.012, m)); }
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const p = j * (N + 1) + i, q = p + N + 1; idx.push(p, q, p + 1, q, q + 1, p + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); t.add(g, 0xe9ecf1, { top: 0xffffff });
    const c = new THREE.CylinderGeometry(0.17, 0.275, 0.3, 18, 2, true), p = c.attributes.position; for (let i = 0; i < p.count; i++) { const fr = p.getZ(i) / 0.275, low = p.getY(i) < 0 ? 1 : 0; p.setY(i, p.getY(i) - low * Math.max(0, fr) ** 3 * 0.1); } c.computeVertexNormals(); t.add(c, 0xdde2ea, { p: [0, -0.09, 0.012], s: [1, 1, 0.86], top: 0xffffff, flat: true });
    t.add(G.ball(0.2, 14), 0xf1f3f6, { p: [0, 0.03, 0.06], s: [1.02, 0.42, 0.92] }); badge(t, 0.105, -0.13, 0.205, 0.4);
  } else {
    const lock = (dir, len, wid, col, base = 0.96, droop = 0) => { const d = new THREE.Vector3(...dir).normalize(), p = d.clone().multiplyScalar(HR * base), q0 = d.clone(); q0.y -= droop; q0.normalize(); const m = new THREE.Matrix4().compose(new THREE.Vector3(p.x, p.y * 0.96 + HC, p.z * 0.96), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), q0), new THREE.Vector3(1, 1, 1)); t.add(new THREE.SphereGeometry(1, 6, 5), col, { s: [wid, len, wid * 0.7], m, flat: true }); }, shade = () => R() < 0.35 ? HAIR2 : HAIR;
    t.add(new THREE.SphereGeometry(HR * 1.07, 18, 12, 0, Math.PI * 2, 0, 1.55), HAIR, { p: [0, HC + 0.014, -0.02], r: [-0.34, 0, 0], s: [1.01, 0.99, 1], flat: true, top: HAIR2 });
    for (let i = 0; i < 18; i++) { const a = i * 2.4, y = 0.4 + (i / 18) * 0.55, r = Math.sqrt(1 - y * y); lock([Math.cos(a) * r, y, Math.sin(a) * r - 0.08], 0.17, 0.1, shade(), 0.95, 1.5 + y); }
    for (let k = 0; k < 2; k++) for (let i = 0; i < 12; i++) { const a = Math.PI + 0.25 + i / 11 * (Math.PI - 0.5); lock([Math.cos(a), 0.14 - k * 0.32, Math.sin(a)], 0.15, 0.085, shade(), 0.95, 2.4); }
    [[-0.72, 0.5, 0.62], [-0.46, 0.6, 0.8], [-0.18, 0.64, 0.88], [0.1, 0.66, 0.88], [0.38, 0.62, 0.8], [0.66, 0.5, 0.64]].forEach((d, i) => lock(d, 0.15 + (i % 2) * 0.02, 0.06, i % 2 ? HAIR : HAIR2, 1.01, 2.0));
    for (const s of [-1, 1]) lock([s * 0.95, 0.14, 0.32], 0.1, 0.045, HAIR, 1.0, 2.6);
    lock([0.12, 1, -0.1], 0.1, 0.035, HAIR, 1.12, -0.4); lock([0.3, 1, -0.15], 0.07, 0.03, HAIR2, 1.1, 0.2);
  }
  head.add(t.build({ outline: 0.01, material: toonVC2 }));
  root.traverse(o => { if (o.isMesh) o.castShadow = o !== face && !!o.userData.hull; }); head.traverse(o => { if (o.isMesh) o.receiveShadow = false; });

  const st = { look: 'smile', blink: false, next: 1 + R() * 2, pose: 'table', t0: 0, t: 0 }, paint = () => { drawFace(cx, girl, st.look, st.blink); ft.needsUpdate = true; }; paint();
  root.userData = { head, body, look(l) { if (st.look !== l) { st.look = l; paint(); } }, pose(p) { st.pose = p; st.t0 = st.t; },
    tick(t, dt) {
      st.t = t; const u = t - st.t0, ph = girl ? 1.3 : 0, br = Math.sin(t * 2.1 + ph), k = Math.min(1, dt * 11), side = girl ? -1 : 1; if (t > st.next) { st.blink = !st.blink; st.next = t + (st.blink ? 0.13 : 1.8 + Math.random() * 2.8); paint(); }
      let ax = [-1.18 + br * 0.02, -1.18 - br * 0.02], az = [-0.16, 0.16], by = 0, hx = 0.1 + br * 0.02, hz = Math.sin(t * 0.8 + ph) * 0.05, lean = 0.1;
      if (st.pose === 'cheer') { const j = Math.abs(Math.sin(u * 5.6 + ph)); by = j * 0.15; ax = [0, 0]; az = [-2.15 + 0.2 * Math.sin(t * 12), 2.15 - 0.2 * Math.sin(t * 12)]; lean = 0; hx = -0.05; }
      if (st.pose === 'wave') { ax[girl ? 0 : 1] = 0; az[girl ? 0 : 1] = -side * -1 * (2.35 + 0.3 * Math.sin(t * 9)); }
      arms.forEach((a, i) => { a.rotation.x += (ax[i] - a.rotation.x) * k; a.rotation.z += (az[i] - a.rotation.z) * k; }); head.rotation.x += (hx - head.rotation.x) * k; head.rotation.z += (hz - head.rotation.z) * k; body.rotation.x += (lean - body.rotation.x) * k; body.position.y += (by - body.position.y) * Math.min(1, k * 2); body.scale.y = 1 + br * 0.006;
    } };
  return softEdge(root, 1.3);
}

/* ---------- tangan besar atas meja. Hujung jari telunjuk di (0,0,0), menghala ke -z ---------- */
export function makeHand(girl, { flat = false } = {}) {
  const skin = SKIN[girl ? 'girl' : 'boy'], root = new THREE.Group(), b = new Builder(), bone = (B, a, c, r, col = skin) => { const p = new THREE.Vector3(...a), q = new THREE.Vector3(...c), d = q.clone().sub(p), m = new THREE.Matrix4().compose(p.clone().add(q).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()), new THREE.Vector3(1, 1, 1)); B.add(G.capsule(r, d.length(), 14), col, { m }); };
  b.add(G.ball(1, 20), skin, { p: [0.28, 0.36, 1.62], s: [0.56, 0.27, 0.64] }); b.add(G.ball(0.34, 14), skin, { p: [0.32, 0.38, 2.05] });
  /* tengah, manis, kelingking */
  if (flat) { bone(b, [0.0, 0.34, 1.25], [-0.1, 0.16, 0.3], 0.145); bone(b, [0.26, 0.34, 1.15], [0.24, 0.16, 0.12], 0.15); bone(b, [0.5, 0.34, 1.2], [0.58, 0.16, 0.26], 0.145); bone(b, [0.7, 0.32, 1.38], [0.9, 0.15, 0.58], 0.125); bone(b, [-0.12, 0.3, 1.75], [-0.62, 0.16, 1.2], 0.16); }
  else { bone(b, [0.36, 0.4, 1.2], [0.55, 0.52, 0.42], 0.15); bone(b, [0.56, 0.4, 1.26], [0.9, 0.5, 0.56], 0.145); bone(b, [0.72, 0.38, 1.42], [1.16, 0.46, 0.92], 0.125); bone(b, [-0.12, 0.34, 1.8], [-0.42, 0.3, 1.22], 0.17); bone(b, [-0.42, 0.3, 1.22], [-0.2, 0.26, 0.74], 0.145); }
  /* lengan: berpusing di pergelangan, supaya datang dari tepi tempat budak itu berdiri */
  const arm = new THREE.Group(), ab = new Builder(), cuff = girl ? 0.5 : 3.3; bone(ab, [0, 0, 0.05], [0.02, 0.06, 3], 0.33); ab.add(new THREE.CylinderGeometry(0.52, 0.6, 8, 14), SHADE, { p: [0, 0.12, cuff + 4], r: [Math.PI / 2, 0, 0], top: SHIRT, flat: true }); ab.add(G.torus(0.5, 0.07, 18), 0xffffff, { p: [0, 0.12, cuff] });
  arm.position.set(0.32, 0.38, 2.05); arm.add(ab.build({ outline: 0.05, material: toonVC2 })); root.add(arm);
  root.add(b.build({ outline: 0.05, material: toonVC2 }));
  const base = new THREE.Group(), tip = new THREE.Group();
  if (!flat) { /* jari telunjuk: dua ruas yang boleh melenting */
    const f1 = new Builder(), f2 = new Builder(); f1.add(G.capsule(0.155, 0.56, 14), skin, { p: [0, 0, -0.28], r: [Math.PI / 2, 0, 0] }); f2.add(G.capsule(0.145, 0.46, 14), skin, { p: [0, 0, -0.24], r: [Math.PI / 2, 0, 0] }); f2.add(G.ball(0.09, 10), 0xffdcc4, { p: [0, 0.1, -0.44], s: [1, 0.5, 1.2] });
    base.position.set(0.05, 0.42, 1.24); tip.position.z = -0.56; base.add(f1.build({ outline: 0.05 }), tip); tip.add(f2.build({ outline: 0.05 })); root.add(base);
  }
  /* k: 0 = lurus, 1 = digulung sedia menjentik */
  root.userData = { bend(a) { arm.rotation.y = a; }, curl(k) { base.rotation.set(lerp(-0.12, 0.62, k), lerp(0.02, 0.35, k), 0); tip.rotation.set(lerp(-0.12, -2.25, k), 0, 0); } }; root.userData.curl(0); return softEdge(root, 0.8);
}
