/* Melukis logo (#wide) dan ikon (#icon): seekor kucing dan penutup botol. Lihat make.sh */
import * as THREE from 'three';
import { G, Builder, toonVC2 } from '../../src/art.js';
import { makeCap } from '../../src/caps.js';
const icon = location.hash === '#icon', W = icon ? 1024 : 1600, H = icon ? 1024 : 900, INK = '#3a2413';
const NS = document.body; NS.style.cssText = `margin:0;width:${W}px;height:${H}px;position:relative;overflow:hidden`;
const layer = (html) => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;inset:0'; d.innerHTML = html; NS.append(d); return d; };
const defs = `<defs>
 ${[['r', '#ff9d70', '#cf4a26'], ['o', '#ffc56b', '#f0702a'], ['y', '#fff08a', '#f7a823'], ['g', '#cdf07a', '#4f9f35'], ['t', '#9ff3e6', '#1b9aa8'], ['w', '#ffffff', '#ffe9b8'], ['lf', '#a9d957', '#3f8436'], ['wd', '#dba55f', '#a86a2e'], ['sky', '#ffe9a6', '#f98f4c'], ['pg', '#fffdf3', '#ffe8b9']].map(([i, a, b]) => `<linearGradient id="${i}" x2="0" y2="1"><stop offset=".12" stop-color="${a}"/><stop offset=".88" stop-color="${b}"/></linearGradient>`).join('')}</defs>`;
const svg = (s) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="font-family:Baloo;font-weight:800;overflow:visible">${defs}${s}</svg>`;
let clip = 0; const glyph = (ch, x, y, size, r, fill) => { const t = (o) => `<text x="0" y="0" font-size="${size}" text-anchor="middle" ${o}>${ch}</text>`, k = size / 430, id = 'c' + clip++; return { back: `<g transform="translate(${x} ${y}) rotate(${r})"><g transform="translate(0 ${26 * k})">${t(`fill="${INK}" stroke="${INK}" stroke-width="${76 * k}" stroke-linejoin="round"`)}</g>${t(`fill="${INK}" stroke="${INK}" stroke-width="${76 * k}" stroke-linejoin="round"`)}</g>`, front: `<g transform="translate(${x} ${y}) rotate(${r})">${t(`fill="#fff6da" stroke="#fff6da" stroke-width="${46 * k}" stroke-linejoin="round"`)}${t(`fill="${INK}" stroke="${INK}" stroke-width="${16 * k}" stroke-linejoin="round"`)}${t(`fill="url(#${fill})"`)}<clipPath id="${id}">${t('')}</clipPath><g clip-path="url(#${id})"><ellipse cx="${-size * 0.06}" cy="${-size * 0.62}" rx="${size * 0.42}" ry="${size * 0.26}" fill="#fff" opacity=".36"/></g></g>` }; };
const word = (list, x, base, size, gap) => { const m = document.createElement('canvas').getContext('2d'); m.font = `800 ${size}px Baloo`; return list.map(([ch, fill, r, up]) => { const w = m.measureText(ch).width, g = glyph(ch, x + w / 2, base - up, size, r, fill); x += w + gap; return g; }); };
function three(draw, cam, at = [0, 0, 0]) {
  const c = document.createElement('canvas'); c.style.cssText = 'position:absolute;inset:0;filter:' + [[3, 0], [-3, 0], [0, 3], [0, -3]].map(([x, y]) => `drop-shadow(${x}px ${y}px 0 ${INK})`).join(' '); NS.append(c); const r = new THREE.WebGLRenderer({ canvas: c, alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(W, H);
  const s = new THREE.Scene(); s.add(new THREE.HemisphereLight(0xfff6e6, 0xb09a60, 1.9)); const d = new THREE.DirectionalLight(0xfff0d0, 2.6); d.position.set(-3, 7, 6); s.add(d); const k = new THREE.PerspectiveCamera(20, W / H, 0.1, 60); k.position.set(...cam); k.lookAt(...at); draw(s); r.render(s, k);
}
const add = (s, o, p, r, z) => { o.position.set(...p); o.rotation.set(...r); o.scale.setScalar(z); s.add(o); };
const F = 0xf6b05c, D = 0xc9702a, C = 0xfff4e2;
function cat() { const b = new Builder(), o = (c, p, s, r) => b.add(G.ball(1, 30), c, { p, s, r });
  o(F, [0, 0, 0], [1, 0.86, 0.86]); for (const s of [-1, 1]) { b.add(G.cone(0.4, 0.75, 20), F, { p: [s * 0.62, 0.78, -0.05], r: [0, 0, -s * 0.42], s: [1, 1, 0.55] }); b.add(G.cone(0.24, 0.48, 20), 0xf7bfb0, { p: [s * 0.62, 0.76, 0.11], r: [0, 0, -s * 0.42], s: [1, 1, 0.5] }); o(C, [s * 0.2, -0.27, 0.72], [0.27, 0.2, 0.2]); o(0x2a1810, [s * 0.4, 0.06, 0.74], [0.135, 0.18, 0.1]); o(0xffffff, [s * 0.4 - 0.04, 0.13, 0.835], [0.05, 0.06, 0.03]); o(0xf39a86, [s * 0.66, -0.2, 0.6], [0.13, 0.075, 0.08]); for (const y of [0, 1]) b.add(G.capsule(0.004, 0.4, 6), 0x3a2413, { p: [s * 0.98, -0.2 - y * 0.16, 0.5], r: [0, 0, s * (1.45 + y * 0.22)] }); }
  o(C, [0, -0.43, 0.6], [0.22, 0.14, 0.2]); o(0xe2736a, [0, -0.13, 0.9], [0.09, 0.065, 0.06]); for (const [x, l] of [[0, 0.32], [-0.22, 0.24], [0.22, 0.24]]) b.add(G.capsule(0.055, l, 10), D, { p: [x, 0.66, 0.56], r: [-0.85, 0, -x * 0.7] }); const m = b.build({ outline: 0.035, material: toonVC2 }); m.receiveShadow = false; return m; }
const paw = () => { const b = new Builder(); b.add(G.ball(0.3, 20), F, { s: [1, 0.85, 0.8] }); for (const x of [-0.15, 0, 0.15]) b.add(G.ball(0.12, 12), C, { p: [x, -0.14, 0.17] }); return b.build({ outline: 0.035 }); };
document.fonts.load('800 40px Baloo').then(() => {
  if (icon) three((s) => { add(s, cat(), [0, 0.68, 0], [0.05, 0, -0.05], 1.6); const c = makeCap('green', null, { outline: 0.03 }); add(s, c, [0, -1.28, 1.1], [1.12, 0, 0], 2.05); add(s, paw(), [-1.0, -0.42, 2.0], [0, 0, 0.25], 1.02); add(s, paw(), [1.0, -0.42, 2.0], [0, 0, -0.25], 1.02); }, [0, 0, 15]);
  else {
    const L = word([['J', 'y', -4, 0], ['e', 'o', 3, 4], ['n', 'r', -2, 8], ['t', 't', 2, 8], ['i', 'g', -3, 4], ['k', 'y', 4, 0]], 300, 500, 380, 2);
    three((s) => { add(s, cat(), [1.05, 1.78, 0], [0.06, -0.08, -0.07], 0.92); }, [0, 0, 18]); NS.lastChild.style.clipPath = 'inset(0 0 480px 0)';
    const front = layer(svg(L.map(l => l.back).join('') + L.map(l => l.front).join('')));
    /* penutup botol lebar yang membawa perkataan kedua */
    let d = ''; for (let i = 0; i < 27 * 8; i++) { const a = i / (27 * 8) * 6.28318, q = 1 + 0.03 * Math.cos(a * 27); d += `${i ? 'L' : 'M'}${(800 + Math.cos(a) * 520 * q).toFixed(1)} ${(700 + Math.sin(a) * 172 * q).toFixed(1)}`; } d += 'Z';
    layer(svg(`<linearGradient id="cp" x2="0" y2="1"><stop offset=".2" stop-color="#5bd985"/><stop offset="1" stop-color="#2aa556"/></linearGradient><path d="${d}" transform="translate(0 16)" fill="${INK}" stroke="${INK}" stroke-width="30" stroke-linejoin="round"/><path d="${d}" fill="#178145" stroke="${INK}" stroke-width="13" stroke-linejoin="round"/><ellipse cx="800" cy="682" rx="462" ry="136" fill="url(#cp)" stroke="${INK}" stroke-width="7"/><ellipse cx="800" cy="682" rx="438" ry="120" fill="none" stroke="#fffaf0" stroke-width="9"/>`)); NS.append(front);
    layer(svg([`fill="${INK}" stroke="${INK}" stroke-width="46" transform="translate(0 9)"`, `fill="url(#w)" stroke="${INK}" stroke-width="38" paint-order="stroke"`].map(o => `<text x="800" y="742" font-size="196" text-anchor="middle" letter-spacing="5" stroke-linejoin="round" ${o}>Nombor</text>`).join('')));
  }
});
