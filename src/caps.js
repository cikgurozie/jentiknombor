/* caps.js — penutup botol: bentuk, nombor dan gambar hadiah */
import * as THREE from 'three';
import { paintArt } from './pictures.js';
import { G, Builder, softEdge, canvasTex, toonVC, toon } from './art.js';

export const CAP = { olive: [0x8a8a52, 0xc9c88e], green: [0x12793c, 0x35b862], gold: [0xb98222, 0xf4cf5a], red: [0xa92f2a, 0xe85d4e], blue: [0x255f9c, 0x4f9fe0], orange: [0xb8561a, 0xf58b3a], purple: [0x5f3a91, 0x9a6fd0], pink: [0xb03f74, 0xf07fb0] };
export const COLORS = ['green', 'red', 'blue', 'orange', 'purple', 'pink'];
/* bentuk mahkota: 21 gigi seperti penutup botol betul. Jejari luar 0.56 */
function crown() {
  const N = 21 * 4, R = [[0.36, 0.19, 0], [0.435, 0.187, 0], [0.48, 0.15, 0.004], [0.505, 0.08, 0.018], [0.54, 0.0, 0.032]], pos = [0, 0.19, 0], idx = [];
  for (const [r, y, w] of R) for (let i = 0; i < N; i++) { const a = i / N * 6.28318, q = r + w * Math.cos(a * 21); pos.push(Math.sin(a) * q, y, Math.cos(a) * q); }
  for (let i = 0; i < N; i++) { idx.push(0, 1 + i, 1 + (i + 1) % N); for (let j = 0; j < R.length - 1; j++) { const a = 1 + j * N + i, b = 1 + j * N + (i + 1) % N, c = a + N, d = b + N; idx.push(a, c, b, b, c, d); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const base = {}, tex = {}, disc = new THREE.CircleGeometry(0.43, 40).rotateX(-Math.PI / 2);
function body(color, outline) { const k = color + outline; if (!base[k]) { const [a, c] = CAP[color], b = new Builder(); b.add(crown(), a, { top: c }); b.add(G.torus(0.425, 0.012, 40), 0xffffff, { p: [0, 0.188, 0], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.5] }); base[k] = b.build({ outline }); } return base[k].clone(); }
/* tulisan putih, garis gelap: jelas dari jauh */
export function face(key, draw) { if (!tex[key]) tex[key] = new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, draw), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); return tex[key]; }
const num = (n) => face('n' + n, (x) => { const s = String(n); x.font = `700 ${s.length > 1 ? 172 : 222}px Readable`; x.textAlign = 'center'; x.lineJoin = 'round'; const m = x.measureText(s), X = 128 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, y = 128 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2; x.strokeStyle = '#2b2a1c'; x.lineWidth = 24; x.strokeText(s, X, y); x.fillStyle = '#fffdf4'; x.fillText(s, X, y); });
export function makeCap(color, n = null, { outline = 0.02, art = null } = {}) {
  const g = new THREE.Group(), m = body(color, outline); g.add(m); const top = new THREE.Mesh(disc, toon(0xffffff)); top.position.y = 0.197; top.visible = false; g.add(top);
  g.userData = { n: null, set(v) { top.visible = v != null; if (v != null) top.material = num(v); } }; g.userData.n = n; if (document.fonts.check('700 40px Readable')) g.userData.set(n); if (art) { top.visible = true; top.material = face(art, (x) => paintArt(x, art)); } return softEdge(g);
}
export { crown };
