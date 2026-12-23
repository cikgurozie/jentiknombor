/* room.js — bilik darjah */
import * as THREE from 'three';
import { G, Builder, toon, toonVC, canvasTex, rng, mid } from './art.js';
import { hibiscus, capCanvas } from './pictures.js';

export const DESK = { y: 0.7, w: 1.85, d: 1.22 }, UNIT = 0.17; /* satu unit atas meja = 0.17 */
const W0 = -4.6, W1 = 5.0, ZB = -5.2, ZF = 7, H = 3.5;
const wood = (w, h, [a, b2, c], n = 16) => canvasTex(w, h, (x) => { const R = rng(11); x.fillStyle = a; x.fillRect(0, 0, w, h); for (let i = 0; i < n * 5; i++) { const y = R() * h, l = w * (0.2 + R() * 0.6), X = R() * w - l / 3, t = 3 + R() * h / n / 1.4; x.fillStyle = R() < 0.5 ? b2 : c; x.globalAlpha = 0.16 + R() * 0.2; x.beginPath(); x.moveTo(X, y); x.quadraticCurveTo(X + l / 2, y - t, X + l, y); x.quadraticCurveTo(X + l / 2, y + t * 0.6, X, y); x.fill(); } x.globalAlpha = 0.3; x.strokeStyle = c; x.lineWidth = 2; for (let i = 0; i < n; i++) { const y = R() * h; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(w * 0.3, y + (R() - 0.5) * 40, w * 0.7, y + (R() - 0.5) * 40, w, y); x.stroke(); } x.globalAlpha = 1; });
const pic = (w, h, tw, th, draw, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: canvasTex(tw, th, draw), transparent: true })); m.position.set(x, y, z); m.rotation.y = ry; return m; };

/* bendera Malaysia: 14 jalur, kanton biru setinggi 8 jalur, bulan sabit dan bintang 14 bucu */
function flag(x, w, h) {
  for (let i = 0; i < 14; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#d3202f'; x.fillRect(0, i * h / 14, w, h / 14 + 1); } x.fillStyle = '#16287a'; x.fillRect(0, 0, w / 2, h * 8 / 14); const cy = h * 4 / 14, r = h * 0.205; x.fillStyle = '#ffcc00'; x.beginPath(); x.arc(w * 0.205, cy, r, 0, 7); x.fill(); x.fillStyle = '#16287a'; x.beginPath(); x.arc(w * 0.237, cy, r * 0.87, 0, 7); x.fill();
  x.fillStyle = '#ffcc00'; x.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * 6.28318 - Math.PI / 2, q = i % 2 ? r * 0.42 : r * 0.78; x.lineTo(w * 0.32 + Math.cos(a) * q, cy + Math.sin(a) * q); } x.fill(); x.strokeStyle = '#3a2413'; x.lineWidth = 6; x.strokeRect(0, 0, w, h);
}
function deskGeo(b, x, z, ry, top) {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(1, 1, 1)), a = (g, c, p) => b.add(g, c, { p, m }), L = 0x7d4a30;
  if (top) a(G.rbox(1.05, 0.045, 0.66, 0.015), 0xd98a52, [0, 0.68, 0]); a(G.box(0.95, 0.03, 0.55), L, [0, 0.5, 0]); a(G.box(0.95, 0.16, 0.03), L, [0, 0.58, -0.27]); for (const s of [-1, 1]) { a(G.box(0.03, 0.16, 0.55), L, [s * 0.46, 0.58, 0]); for (const t of [-1, 1]) a(G.box(0.055, 0.67, 0.055), L, [s * 0.45, 0.335, t * 0.26]); a(G.box(0.04, 0.05, 0.5), L, [s * 0.45, 0.13, 0]); }
}
function chairGeo(b, x, z, ry) { const m = new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(1, 1, 1)), a = (g, p, c = 0xc96f42) => b.add(g, c, { p, m }); a(G.rbox(0.42, 0.035, 0.4, 0.012), [0, 0.4, 0], 0xdd8550); for (const s of [-1, 1]) { a(G.box(0.04, 0.4, 0.04), [s * 0.18, 0.2, 0.17]); a(G.box(0.04, 0.8, 0.04), [s * 0.18, 0.4, -0.18]); } for (const y of [0.56, 0.74]) a(G.box(0.36, 0.08, 0.028), [0, y, -0.18], 0xdd8550); }

/* papan juara pada papan kenyataan di dinding depan kelas. rows: { rank, name, pic, rim, n, me } */
export const BOARD = [3.6, 1.76, ZB + 0.13]; let boardT = null;
const board = { mesh: null, draw(rows) {
  const c = boardT.image, x = c.getContext('2d'); x.clearRect(0, 0, 1180, 1000); x.textBaseline = 'middle'; x.lineJoin = 'round'; const rr = (X, Y, w, h, r, f, lw = 6) => { x.beginPath(); x.roundRect(X, Y, w, h, r); x.fillStyle = f; x.fill(); if (lw) { x.lineWidth = lw; x.strokeStyle = '#3a2413'; x.stroke(); } };
  rr(190, 28, 800, 132, 22, '#d8453c', 8); x.font = '700 88px Readable'; x.textAlign = 'center'; x.fillStyle = '#fffaf0'; mid(x, 'PAPAN JUARA', 590, 94); for (const X of [225, 955]) { x.fillStyle = '#ffd23c'; x.beginPath(); x.arc(X, 58, 13, 0, 7); x.fill(); }
  if (!rows.length) { rr(150, 330, 880, 320, 20, '#fffdf4'); x.fillStyle = '#3a2413'; x.font = '700 78px Readable'; mid(x, 'Belum ada nama.', 590, 438); mid(x, 'Jom main!', 590, 542); }
  rows.forEach((r, i) => { const Y = 190 + i * 133; rr(60, Y, 1060, 118, 18, r.me ? '#ffe98f' : ['#fffdf4', '#eaf5ff', '#fdebf0'][i % 3], r.me ? 9 : 5); const medal = ['#f6c12f', '#c5ced6', '#d99a5e'][r.rank - 1]; if (medal) { x.fillStyle = medal; x.beginPath(); x.arc(130, Y + 59, 46, 0, 7); x.fill(); x.lineWidth = 6; x.strokeStyle = '#3a2413'; x.stroke(); } x.fillStyle = '#3a2413'; x.textAlign = 'center'; x.font = `700 ${r.rank > 9 ? 56 : 68}px Readable`; mid(x, r.rank, 130, Y + 59); x.drawImage(capCanvas(r.pic, r.rim), 200, Y + 6, 106, 106); x.textAlign = 'left'; x.font = '700 72px Readable'; mid(x, r.name, 335, Y + 59, 480); x.textAlign = 'right'; mid(x, r.n, 985, Y + 59, 170); x.drawImage(capCanvas('', '#e9b63f'), 1005, Y + 17, 84, 84); });
  boardT.needsUpdate = true;
} };

export function buildRoom(scene) {
  const w = new THREE.Group(); scene.add(w); scene.background = new THREE.Color(0xdff0ea);
  w.add(new THREE.HemisphereLight(0xf6faff, 0xb5aea6, 1.85)); const sun = new THREE.DirectionalLight(0xfff4e2, 1.95); sun.position.set(-2.6, 5.2, 3.4); sun.target.position.set(0, 0.5, 0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -2.6, right: 2.6, top: 2.4, bottom: -2, near: 0.5, far: 12 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.012; w.add(sun, sun.target);
  const floorT = canvasTex(512, 512, (x) => { const R = rng(5); x.fillStyle = '#a8a59b'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 60; i++) { x.fillStyle = R() < 0.5 ? '#bab7ac' : '#96938a'; x.globalAlpha = 0.18; x.beginPath(); x.ellipse(R() * 512, R() * 512, 20 + R() * 80, 10 + R() * 40, R() * 3, 0, 7); x.fill(); } });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W1 - W0, ZF - ZB).rotateX(-Math.PI / 2), toon(0xffffff, { map: floorT })); floor.position.set((W0 + W1) / 2, 0, (ZF + ZB) / 2); floor.receiveShadow = true; w.add(floor);

  /* siling, rasuk, lampu dan kipas dalam satu kumpulan: disembunyikan bila kamera naik ke atas */
  const up = new THREE.Group(), u = new Builder(); w.add(up);
  const b = new Builder(), MINT = 0x9fd6cb, CREAM = 0xf2ead6, BR = 0x6d4634;
  /* dinding belakang, dinding kanan, siling dan rasuk */
  b.add(G.box(W1 - W0, 1.15, 0.1), CREAM, { p: [(W0 + W1) / 2, 0.575, ZB] }); b.add(G.box(W1 - W0, H - 1.15, 0.1), MINT, { p: [(W0 + W1) / 2, (H + 1.15) / 2, ZB] });
  b.add(G.box(0.1, 1.15, ZF - ZB), CREAM, { p: [W1, 0.575, (ZF + ZB) / 2] }); b.add(G.box(0.1, H - 1.15, ZF - ZB), MINT, { p: [W1, (H + 1.15) / 2, (ZF + ZB) / 2] });
  u.add(G.box(W1 - W0, 0.1, ZF - ZB), 0xf4f2ea, { p: [(W0 + W1) / 2, H + 0.05, (ZF + ZB) / 2] }); for (const z of [-2.1, 1.2]) u.add(G.box(W1 - W0, 0.32, 0.34), 0xf4f2ea, { p: [(W0 + W1) / 2, H - 0.16, z] }); b.add(G.box(W1 - W0, 0.05, 0.03), 0xd8d2be, { p: [(W0 + W1) / 2, 1.15, ZB + 0.06] });
  /* dinding kiri dengan tingkap nako */
  b.add(G.box(0.1, 0.95, ZF - ZB), CREAM, { p: [W0, 0.475, (ZF + ZB) / 2] }); b.add(G.box(0.1, 0.5, ZF - ZB), MINT, { p: [W0, H - 0.25, (ZF + ZB) / 2] });
  const win = [[-3.55, 2.5], [-0.45, 2.5], [2.6, 2.5]]; let zp = ZB; for (const [z, l] of [...win, [ZF, 0]]) { const e = z - l / 2; b.add(G.box(0.1, 2.05, e - zp), MINT, { p: [W0, 1.975, (e + zp) / 2] }); zp = z + l / 2; }
  for (const [z, l] of win) { for (const y of [0.95, 2.35, 3.0]) b.add(G.box(0.16, 0.07, l), BR, { p: [W0, y, z] }); for (let i = 0; i <= 3; i++) b.add(G.box(0.16, 2.08, 0.07), BR, { p: [W0, 1.975, z - l / 2 + i * l / 3] }); for (let i = 0; i < 9; i++) b.add(G.box(0.1, 0.012, l - 0.1), 0xe9f7f6, { p: [W0, 1.08 + i * 0.14, z], r: [0, 0, 0.7] }); for (let i = 1; i < 14; i++) b.add(G.box(0.012, 0.6, 0.012), 0x8a7a66, { p: [W0 + 0.03, 2.67, z - l / 2 + i * l / 14] }); for (let i = 1; i < 4; i++) b.add(G.box(0.012, 0.012, l), 0x8a7a66, { p: [W0 + 0.03, 2.38 + i * 0.155, z] }); }
  /* papan putih */
  b.add(G.box(3.7, 1.42, 0.06), 0xaab2b8, { p: [0.35, 1.72, ZB + 0.08] }); b.add(G.box(3.58, 1.3, 0.03), 0xfbfdfd, { p: [0.35, 1.72, ZB + 0.11] }); b.add(G.box(3.5, 0.035, 0.12), 0x9aa2a8, { p: [0.35, 1.0, ZB + 0.15] }); b.add(G.box(0.17, 0.03, 0.03), 0xd8453c, { p: [0.6, 1.03, ZB + 0.16] }); b.add(G.box(0.17, 0.03, 0.03), 0x2f4b86, { p: [0.9, 1.03, ZB + 0.16] });
  /* bingkai kosong, papan kenyataan */
  for (const x of [-1.15, 1.95]) { b.add(G.box(0.34, 0.44, 0.04), 0x6b4128, { p: [x, 2.78, ZB + 0.08] }); b.add(G.box(0.26, 0.36, 0.02), 0xf3d98c, { p: [x, 2.78, ZB + 0.105] }); }
  b.add(G.box(1.75, 1.5, 0.06), 0x8a5a38, { p: [3.6, 1.76, ZB + 0.08] }); b.add(G.box(1.63, 1.38, 0.03), 0xd3a870, { p: [3.6, 1.76, ZB + 0.11] });
  /* lampu panjang */
  for (const [x, z] of [[-2.1, -3.4], [2.5, -3.4], [-2.1, -0.4], [2.5, -0.4]]) { u.add(G.box(1.3, 0.05, 0.13), 0xd4d8da, { p: [x, H - 0.42, z] }); u.add(G.cyl(0.028, 0.028, 1.24, 8), 0xffffff, { p: [x, H - 0.47, z], r: [0, 0, Math.PI / 2] }); for (const s of [-1, 1]) u.add(G.cyl(0.008, 0.008, 0.4, 5), 0x8a9094, { p: [x + s * 0.45, H - 0.2, z] }); }
  const shell = b.build({ outline: 0, shadow: false }); const roof = u.build({ outline: 0, shadow: false }); w.add(shell); up.add(roof);

  /* meja dan kerusi lain, tersusun */
  /* meja dan kerusi lurus dan sebaris. Bersepah sikit pada barang sahaja: beg, buku, kertas renyuk */
  const d = new Builder(), DX = [-3.2, -1.45, 0.3, 2.05, 3.8]; for (const z of [-1.75, -3.25]) for (const x of DX) { deskGeo(d, x, z, 0, true); chairGeo(d, x, z + 0.55, Math.PI); } for (const x of [-3.2, 3.8]) { deskGeo(d, x, -0.25, 0, true); chairGeo(d, x, 0.3, Math.PI); }
  const bk = (x, z, ry, c, y = 0.715) => { d.add(G.box(0.3, 0.025, 0.21), c, { p: [x, y, z], r: [0, ry, 0] }); d.add(G.box(0.285, 0.018, 0.2), 0xfffdf4, { p: [x + 0.006, y - 0.001, z + 0.006], r: [0, ry, 0] }); };
  bk(-3.1, -0.2, 0.3, 0x5d9f7c); bk(2.0, -1.72, -0.35, 0xe2b84a); bk(2.04, -1.7, 0.2, 0x5b8fd0, 0.742); bk(-1.6, -3.2, 0.5, 0xd86a5a); bk(3.75, -1.7, 0.15, 0x7fb884);
  /* buku terbuka */ for (const q of [-1, 1]) d.add(G.box(0.17, 0.014, 0.23), 0xfffdf4, { p: [-1.62 + q * 0.085, 0.72, -1.72], r: [0, 0.2, q * 0.09] });
  const bag = (x, z, ry, c, c2) => { const m = new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.14, ry, 0)), new THREE.Vector3(1, 1, 1)); d.add(G.rbox(0.32, 0.4, 0.17, 0.055), c, { p: [0, 0.21, 0], m }); d.add(G.rbox(0.24, 0.17, 0.07, 0.025), c2, { p: [0, 0.14, 0.1], m }); d.add(G.torus(0.05, 0.012, 14, Math.PI), c2, { p: [0, 0.41, 0], m }); };
  bag(1.12, -1.55, -0.3, 0x3f78b8, 0xf0b840); bag(-0.45, -2.95, 0.4, 0xc9574b, 0x7c2f2c); bag(-2.45, -0.35, 0.5, 0x4f9a68, 0xf4d47a);
  for (const [x, z, r] of [[0.62, -0.95, 0.055], [-0.62, -1.15, 0.045], [2.35, -0.55, 0.05]]) d.add(G.rock(r, x * 9, 1), 0xfdfaf0, { p: [x, r * 0.8, z], flat: true });
  d.add(G.cyl(0.012, 0.012, 0.2, 6), 0xf0b03c, { p: [-0.25, 0.013, -0.85], r: [Math.PI / 2, 0, 0.9] }); const dm = d.build({ outline: 0.006 }); w.add(dm);
  /* bekas pensel dan botol air diletak di meja belakang */
  const pc = deskThings(); pc.scale.setScalar(0.15); pc.position.set(0.28, 0.703, -1.72); const bt = bottle(); bt.scale.setScalar(0.16); bt.position.set(-3.45, 0.703, -1.85); const bt2 = bottle(); bt2.scale.setScalar(0.15); bt2.position.set(0.66, 0.703, -1.9); w.add(pc, bt, bt2);

  /* meja utama */
  const main = new THREE.Group(); w.add(main); const t = new Builder(), L = 0x7d4a30, { w: dw, d: dd, y } = DESK; for (const s of [-1, 1]) { for (const q of [-1, 1]) t.add(G.box(0.08, y - 0.04, 0.08), L, { p: [s * (dw / 2 - 0.09), (y - 0.04) / 2, q * (dd / 2 - 0.09)] }); t.add(G.box(0.05, 0.06, dd - 0.2), L, { p: [s * (dw / 2 - 0.09), 0.14, 0] }); t.add(G.box(0.04, 0.17, dd - 0.16), 0x8d5638, { p: [s * (dw / 2 - 0.09), y - 0.13, 0] }); } t.add(G.box(dw - 0.18, 0.03, dd - 0.16), 0x8d5638, { p: [0, y - 0.22, 0] }); t.add(G.box(dw - 0.18, 0.17, 0.03), 0x8d5638, { p: [0, y - 0.13, -dd / 2 + 0.09] }); main.add(t.build({ outline: 0.007 }));
  const te = new Builder(); te.add(G.rbox(dw, 0.05, dd, 0.018), 0xb5803f, { p: [0, y - 0.026, 0] }); main.add(te.build({ outline: 0.007 })); const top = new THREE.Mesh(new THREE.PlaneGeometry(dw - 0.03, dd - 0.03).rotateX(-Math.PI / 2), toon(0xffffff, { map: wood(1024, 680, ['#cf9f5f', '#e0b577', '#b9854a']) })); top.position.y = y + 0.0015; top.receiveShadow = true; main.add(top);

  const paint = () => { /* selepas huruf Readable sedia */
  /* tulisan dan gambar di dinding */
  const say = (s, col, size, cw, ch) => (x) => { x.font = `700 ${size}px Readable`; x.textAlign = 'center'; x.fillStyle = col; mid(x, s, cw / 2, ch / 2); }, Z = ZB + 0.07;
  w.add(pic(2.5, 0.42, 1000, 168, say('Masa Itu Emas', '#c98a2b', 128, 1000, 168), 0.4, 2.75, Z), pic(0.95, 0.475, 512, 256, (x) => flag(x, 512, 256), 2.72, 2.85, Z)); w.add(pic(1.5, 0.32, 700, 150, say('Sayangilah', '#c23b33', 112, 700, 150), -0.62, 0.74, Z), pic(0.8, 0.32, 370, 150, say('Ilmu', '#c23b33', 112, 370, 150), 1.22, 0.74, Z));
  const fl = (x) => hibiscus(x, 128, 128, 106); w.add(pic(0.44, 0.44, 256, 256, fl, 0.35, 0.72, Z), pic(0.34, 0.34, 256, 256, fl, 0.72, 0.62, Z), pic(0.5, 0.5, 256, 256, fl, -2.0, 2.85, Z), pic(0.4, 0.4, 256, 256, fl, -2.35, 1.5, Z), pic(0.4, 0.4, 256, 256, fl, -3.9, 2.4, Z));
  const bc = document.createElement('canvas'); bc.width = 1180; bc.height = 1000; boardT = new THREE.CanvasTexture(bc); boardT.colorSpace = THREE.SRGBColorSpace; boardT.anisotropy = 8; const bm = new THREE.Mesh(new THREE.PlaneGeometry(1.63, 1.38), new THREE.MeshBasicMaterial({ map: boardT, transparent: true })); bm.position.set(...BOARD); w.add(bm); board.mesh = bm; const slip = pic(0.26, 0.34, 128, 168, (x) => { x.fillStyle = '#fffdf6'; x.fillRect(0, 0, 128, 168); x.strokeStyle = '#3a2413'; x.lineWidth = 3; x.strokeRect(1, 1, 126, 166); x.fillStyle = '#b9c2cc'; for (let i = 0; i < 6; i++) x.fillRect(16, 26 + i * 21, i % 3 ? 96 : 70, 6); }, 2.46, 1.35, ZB + 0.08); slip.rotation.z = -0.4; w.add(slip);
  };
  /* luar tingkap dan langsir */
  const out = pic(ZF - ZB, 2.6, 1400, 300, (x) => { const g = x.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, '#cdeaf4'); g.addColorStop(1, '#f4f7dc'); x.fillStyle = g; x.fillRect(0, 0, 1400, 300); const R = rng(8); for (let i = 0; i < 34; i++) { x.fillStyle = ['#a8cf80', '#8dbd6b', '#c2dd96'][i % 3]; x.beginPath(); x.arc(R() * 1400, 130 + R() * 90, 36 + R() * 46, 0, 7); x.fill(); } x.fillStyle = '#b9d68a'; x.fillRect(0, 235, 1400, 65); }, W0 - 0.5, 2, (ZF + ZB) / 2, Math.PI / 2); w.add(out);
  const cur = canvasTex(256, 128, (x) => { x.fillStyle = '#fbf1e2'; x.fillRect(0, 0, 256, 128); const R = rng(3); for (let i = 0; i < 26; i++) { const X = R() * 256, Y = R() * 118; x.fillStyle = i % 3 ? '#e99a94' : '#9dbf8c'; for (let k = 0; k < 4; k++) { x.beginPath(); x.arc(X + Math.cos(k * 1.57) * 5, Y + Math.sin(k * 1.57) * 5, 4.5, 0, 7); x.fill(); } } x.fillStyle = 'rgba(180,150,120,.25)'; for (let i = 0; i < 16; i++) x.fillRect(i * 16, 0, 5, 128); }, { repeat: [2, 1] });
  for (const [z, l] of win) { const g = new THREE.PlaneGeometry(l, 0.5, 40, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 22) * 0.025); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: cur, side: THREE.DoubleSide })); m.position.set(W0 + 0.13, 2.13, z); m.rotation.y = Math.PI / 2; w.add(m); }
  /* kipas siling */
  const f = new Builder(); f.add(G.cyl(0.1, 0.12, 0.12, 14), 0xf6f4ec); for (let i = 0; i < 3; i++) f.add(G.box(0.72, 0.015, 0.13), 0xf6f4ec, { p: [0.45, -0.02, 0], r: [0.12, 0, 0], m: new THREE.Matrix4().makeRotationY(i * 2.0944) }); const fan = f.build({ outline: 0.006, shadow: false }); fan.position.set(0.9, H - 0.55, -3.3); up.add(fan); const rod = new Builder(); rod.add(G.cyl(0.015, 0.015, 0.5, 6), 0xd8d4c8, { p: [0.9, H - 0.27, -3.3] }); up.add(rod.build({ outline: 0, shadow: false }));
  return { sun, walls: [shell, roof], up, main, paint, board, tick: (t) => { fan.rotation.y = t * 2.2; } };
}

/* barang atas meja di tepi: bekas pensel atas buku, pensel, botol air */
export function deskThings() {
  const g = new THREE.Group(), b = new Builder(); b.add(G.box(1.5, 0.07, 2.0), 0xfdfaf0, { p: [0, 0.04, 0.1], r: [0, -0.35, 0] }); for (let i = 0; i < 9; i++) b.add(G.box(1.44, 0.004, 0.018), 0xb9c7dc, { p: [0, 0.078, 0], m: new THREE.Matrix4().makeRotationY(-0.35).multiply(new THREE.Matrix4().makeTranslation(0, 0, -0.75 + i * 0.22)) });
  const m = new THREE.Matrix4().compose(new THREE.Vector3(0.1, 0.38, -0.1), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.75, 0)), new THREE.Vector3(1, 1, 1)), C = [0x56b8a8, 0xf0836a, 0xf4cf5e, 0x6ea3dc, 0xc87cc0, 0xf0836a, 0x56b8a8]; C.forEach((c, i) => b.add(G.cyl(0.33, 0.33, 0.27, 8), c, { p: [-0.81 + i * 0.27, 0, 0], r: [0.39, 0, Math.PI / 2], m, flat: true })); b.add(G.box(1.75, 0.03, 0.09), 0x3a3634, { p: [0, 0.32, 0], m }); b.add(G.box(0.14, 0.06, 0.12), 0xc8508c, { p: [0.92, 0.32, 0], m });
  const pm = new THREE.Matrix4().compose(new THREE.Vector3(-1.05, 0.09, 0.35), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.18, 0)), new THREE.Vector3(1, 1, 1)); b.add(G.cyl(0.07, 0.07, 1.2, 6), 0xf0b03c, { r: [Math.PI / 2, 0, 0], m: pm, flat: true }); b.add(G.cone(0.07, 0.2, 6), 0xf0d0a0, { p: [0, 0, 0.7], r: [Math.PI / 2, 0, 0], m: pm }); b.add(G.cyl(0.07, 0.07, 0.12, 8), 0xe5786e, { p: [0, 0, -0.66], r: [Math.PI / 2, 0, 0], m: pm });
  g.add(b.build({ outline: 0.035 })); return g;
}
export function bottle() { const b = new Builder(); b.add(G.lathe([[0, 0], [0.32, 0], [0.36, 0.08], [0.36, 0.9], [0.3, 1.05], [0.2, 1.18], [0.2, 1.24]], 10), 0x6fb4dc, { top: 0xbfe2f2, flat: true }); b.add(G.cyl(0.37, 0.37, 0.3, 10), 0x3d7fbe, { p: [0, 0.5, 0], flat: true }); b.add(G.cyl(0.2, 0.23, 0.26, 10), 0x2f6fb0, { p: [0, 1.32, 0], flat: true }); return b.build({ outline: 0.035 }); }
