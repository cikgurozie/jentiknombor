/* effects.js — the 'tap here' ring and sparkles */
import * as THREE from 'three';

/* ---------- green ring that says "tap here" ---------- */
export function makeRing(color = 0x9dff7a) {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color, transparent: true, depthTest: false, fog: false });
  const r = [0, 1].map(() => { const q = new THREE.Mesh(new THREE.RingGeometry(0.86, 1.0, 40), m.clone()); q.rotation.x = -Math.PI / 2; q.renderOrder = 2; q.raycast = () => {}; g.add(q); return q; });
  g.visible = false;
  g.userData.tick = (t) => { if (g.visible) r.forEach((q, i) => { const k = (t * 0.75 + i * 0.5) % 1; q.scale.setScalar(0.75 + k * 0.65); q.material.opacity = 1 - k; }); };
  return g;
}

/* ---------- droplets and sparkles ---------- */
export function makeParticles(scene, max = 160) {
  const g = new THREE.IcosahedronGeometry(0.06, 0), m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ fog: false }), max), P = Array.from({ length: max }, () => ({ life: 0 })), o = new THREE.Object3D(), c = new THREE.Color();
  m.frustumCulled = false; m.raycast = () => {}; for (let i = 0; i < max; i++) { o.scale.setScalar(0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(0xffffff)); } scene.add(m);
  let n = 0;
  const emit = (x, y, z, count, colors, { up = 3, out = 1.6, life = 0.8, grav = 8, size = 1 } = {}) => { for (let i = 0; i < count; i++) { const p = P[n], a = Math.random() * 6.283, r = Math.random() * out; Object.assign(p, { x, y, z, vx: Math.cos(a) * r, vz: Math.sin(a) * r, vy: up * (0.45 + Math.random() * 0.7), life, max: life, grav, size: size * (0.6 + Math.random() * 0.8) }); m.setColorAt(n, c.set(colors[i % colors.length])); n = (n + 1) % max; } m.instanceColor.needsUpdate = true; };
  return {
    drops: (x, z, count = 22, s = 1) => emit(x, 0.1, z, count, [0xffffff, 0xcdf7f2, 0x9fe6e2], { up: 3 * s, out: 1.6 * s, size: 1.05 * s }),
    stars: (x, y, z, count = 34) => emit(x, y, z, count, [0xffd84a, 0xfff2b0, 0xff9a5a, 0x9fe26a, 0xffffff], { up: 3.4, out: 2.4, life: 1.15, grav: 4.5, size: 1.5 }),
    tick: (dt) => { P.forEach((p, i) => { if (p.life <= 0 && p.dead) return; p.life -= dt; if (p.life > 0) { p.dead = false; p.vy -= p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; o.position.set(p.x, p.y, p.z); o.rotation.set(p.life * 5, i, 0); o.scale.setScalar(p.size * Math.min(1, p.life / p.max * 1.8)); } else { p.dead = true; o.scale.setScalar(0); } o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; },
  };
}
