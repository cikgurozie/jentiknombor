/* main.js — Jentik Nombor: tekan penutup yang betul, budak itu menjentiknya ke tempat kosong. */
import { keepFresh, version } from './update.js'; import { screenButton } from './screen.js';
import * as THREE from 'three';
import { clamp, lerp, canvasTex, toon } from './art.js';
import { buildRoom, BOARD, DESK, UNIT } from './room.js';
import { makePupil, makeHand } from './pupils.js';
import { makeCap, CAP, COLORS } from './caps.js';
import { makeParticles } from './effects.js';
import { makeSum, LEVELS } from './sums.js';
import { PRIZES, FACES, capImg } from './pictures.js';
import { ICON } from './icons.js';
import * as A from './audio.js';

const TEST = location.search === '?test', load = (k, d) => { if (TEST) return d; try { return JSON.parse(localStorage.getItem('jentik-' + k)) ?? d; } catch (e) { return d; } }, save = (k, v) => { if (TEST) return; try { localStorage.setItem('jentik-' + k, JSON.stringify(v)); } catch (e) { /* main tanpa simpan */ } };
/* pemain disimpan dalam peranti ini sahaja: { id, name, pic, hero, color, caps: { raya: 2 }, level, done } */
const okPlayer = (p) => p && typeof p.id === 'number' && FACES[p.pic], players = [].concat(load('players', [])).filter(okPlayer).map(p => ({ ...p, name: String(p.name).slice(0, 10), hero: p.hero === 'girl' ? 'girl' : 'boy', color: COLORS.includes(p.color) ? p.color : 'green', caps: Object.fromEntries(Object.entries(p.caps || {}).filter(([k, n]) => PRIZES[k] && n > 0)), level: clamp(p.level | 0, 0, 3), done: [].concat(p.done || []) }));
let who = players.find(p => p.id === load('last', 0)) || null, hero = who ? who.hero : 'boy', color = who ? who.color : 'green', musicOn = load('music', true) !== false; A.setMusic(musicOn);
const total = (p) => Object.values(p.caps).reduce((a, b) => a + b, 0), rim = (p) => '#' + CAP[p.color][1].toString(16).padStart(6, '0'), keep = () => save('players', players), safe = (t) => t.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const ranked = () => { const L = players.slice().sort((a, b) => total(b) - total(a)); return L.map(p => ({ p, rank: 1 + L.filter(q => total(q) > total(p)).length })); };
function drawBoard() { const all = ranked().filter(q => total(q.p) > 0), top = all.slice(0, 6), me = all.find(q => q.p === who); if (me && !top.includes(me)) top[5] = me; room.board.draw(top.map(({ p, rank }) => ({ rank, name: p.name, pic: p.pic, rim: rim(p), n: total(p), me: p === who }))); }

/* ---------- halaman ---------- */
const $ = (q, r = document) => r.querySelector(q), ui = $('#ui');
function el(tag, cls = '', html = '', parent = ui) { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; if (parent) parent.append(e); return e; }
function button(cls, icon, text, parent, fn, name = text) { const b = el('button', cls, (icon ? `<i>${ICON[icon]}</i>` : '') + (text ? `<span>${text}</span>` : ''), parent); b.setAttribute('aria-label', name); b.addEventListener('click', (e) => { A.start(); idle = 0; fn(e, b); }); return b; }
let layer = null, lookForNew = () => {}; function newLayer(cls) { if (layer) layer.remove(); layer = el('div', 'layer ' + cls); ui.prepend(layer); if (cls === 'title') { el('div', 'ver', 'v' + version, layer); lookForNew(); } return layer; }
const hand = el('div', 'hand', ICON.hand);

/* ---------- 3D ---------- */
const canvas = $('#view'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
let dpr = Math.min(devicePixelRatio || 1, 2); const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(33, 1, 0.08, 60), room = buildRoom(scene), kids = { boy: makePupil(false), girl: makePupil(true) }, desk = new THREE.Group(), bits = makeParticles(desk);
desk.position.y = DESK.y + 0.002; desk.scale.setScalar(UNIT); scene.add(desk);
kids.boy.position.set(-1.16, 0, -0.12); kids.boy.rotation.y = 0.5; kids.girl.position.set(1.16, 0, -0.12); kids.girl.rotation.y = -0.5; for (const k of Object.values(kids)) scene.add(k);
/* tangan: budak lelaki sentiasa di kiri, budak perempuan di kanan, sama seperti di skrin utama.
   near = tangan yang menjentik (dekat dengan pemain), far = tangan satu lagi yang berehat */
const SIDE = { boy: -1, girl: 1 }, hands = {};
for (const k in SIDE) { const girl = k === 'girl', near = makeHand(girl), far = makeHand(girl, { flat: true }), pal = makeHand(girl, { flat: true }), S = 0.85; near.scale.set(girl ? -S : S, S, S); pal.scale.copy(near.scale); far.scale.set(girl ? S : -S, S, S); hands[k] = { near, far, pal, side: SIDE[k] }; desk.add(near, far, pal); hold(near, SIDE[k], SIDE[k] * 4.5, 0.9, SIDE[k] * 1.42); hold(pal, SIDE[k], SIDE[k] * 4.5, 0.9, SIDE[k] * 1.42); hold(far, SIDE[k], SIDE[k] * 4.7, -0.75, SIDE[k] * 1.62); }
/* letak tangan: hujung jari di (x, z), menghala ikut ry; lengan menuju ke badan budak itu */
function hold(h, side, x, z, ry) { h.position.set(x, 0, z); h.rotation.y = ry; h.userData.at = [x, z, ry]; const wx = x + Math.sin(ry) * 1.75, wz = z + Math.cos(ry) * 1.75, a = Math.atan2(side * 9.5 - wx, 2.4 + (z > 0 ? 0.6 : -3) - wz); let d = ((a - ry + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI; d = clamp(d, -1.05, 1.05); h.userData.bend(h.scale.x < 0 ? -d : d); }
const REST = (k) => [SIDE[k] * 4.5, 0.9, SIDE[k] * 1.42];
function reach(to, sec, curl, done, ease = 'io') { const h = hands[hero].near, side = SIDE[hero], from = h.userData.at.slice(), c0 = h.userData.c || 0; return tween(sec, k => { hold(h, side, lerp(from[0], to[0], k), lerp(from[1], to[1], k), lerp(from[2], to[2], k)); h.userData.c = lerp(c0, curl, k); h.userData.curl(h.userData.c); }, done, ease); }
/* penutup warna di skrin utama: tekan untuk memilih */
const flat = (r, tex, y) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); m.position.y = y; return m; };
const haloT = canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 22, 64, 64, 64); g.addColorStop(0, 'rgba(255,240,130,1)'); g.addColorStop(0.55, 'rgba(255,236,120,.75)'); g.addColorStop(1, 'rgba(255,236,120,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
const deco = new THREE.Group(), decoHalo = flat(1.75, haloT, 0.02); desk.add(deco); deco.add(decoHalo); const paints = COLORS.map((c, i) => { const k = makeCap(c); k.position.set((i % 3 - 1) * 2.75, 0, i < 3 ? -1.5 : 1.45); k.scale.setScalar(1.75); k.userData.c = c; deco.add(k); return k; });
function paintCap(c) { if (view !== 'title') return; A.start(); color = c; if (who) { who.color = c; keep(); const i = $('.chip img', layer); if (i) i.outerHTML = capImg(who.pic, rim(who)); } A.fx('land'); const k = paints.find(p => p.userData.c === c); tween(0.45, q => { k.position.y = Math.sin(q * Math.PI) * 1.6; k.rotation.y = q * Math.PI * 2; }, null, 'line'); }

/* ---------- masa: semua ikut jam permainan ---------- */
let now = 0, jobs = [], idle = 0, view = 'title', camNow = null, narrow = 0, game = null;
const after = (sec, fn) => { const j = { end: now + sec, fn }; jobs.push(j); return j; }, EASE = { io: t => t * t * (3 - 2 * t), out: t => 1 - (1 - t) ** 3, line: t => t, back: t => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2 }, tween = (sec, step, done, ease = 'io') => { const j = { start: now, end: now + sec, sec, step, fn: done, ease: EASE[ease] }; jobs.push(j); step(0); return j; };
function runJobs() { for (const j of jobs.slice()) { if (!jobs.includes(j)) continue; if (j.step) j.step(j.ease(clamp((now - j.start) / j.sec))); if (now >= j.end) { const k = jobs.indexOf(j); if (k >= 0) jobs.splice(k, 1); if (j.fn) j.fn(); } } }

/* ---------- kamera ---------- */
const VIEWS = {
  title: () => ({ t: [0, lerp(1.13, 1.12, narrow), 0], w: 3.2, h: lerp(2.45, 3.2, narrow), d: [0.02, lerp(0.2, 0.16, narrow), 1] }),
  play: () => ({ t: [0, DESK.y, LAY.z * UNIT], w: LAY.w * UNIT, h: LAY.h * UNIT, d: [0, 1, 0.42] }),
  board: () => ({ t: [BOARD[0], BOARD[1] + 0.02, BOARD[2]], w: 1.95, h: lerp(1.98, 2.4, narrow), d: [0, 0, 1] }),
  end: () => ({ t: [0, lerp(0.92, 0.95, narrow), 0], w: 3.35, h: lerp(2.35, 3.2, narrow), d: [0, 0.62, 1] }),
  cheer: () => ({ t: [0, lerp(1.12, 1.0, narrow), 0], w: 3.2, h: lerp(2.3, 3.2, narrow), d: [0, 0.16, 1] }),
};
function moveCam(dt, snap) {
  const v = VIEWS[view](), fov = lerp(31, 42, narrow), tan = Math.tan(fov * Math.PI / 360), g = { t: new THREE.Vector3(...v.t), d: new THREE.Vector3(...v.d).normalize(), dist: Math.max(v.h / 2 / tan, v.w / 2 / (tan * cam.aspect)) };
  if (!camNow || snap) camNow = { t: g.t, d: g.d, dist: g.dist }; const k = 1 - Math.exp(-dt * 4.2); camNow.t.lerp(g.t, k); camNow.d.lerp(g.d, k).normalize(); camNow.dist += (g.dist - camNow.dist) * k; cam.position.copy(camNow.t).addScaledVector(camNow.d, camNow.dist); cam.lookAt(camNow.t); if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
  room.main.scale.z = lerp(1, LAY.deep, clamp((camNow.d.y - 0.6) / 0.25)); /* telefon tegak: meja lebih panjang semasa main */
  room.up.visible = camNow.d.y < 0.3 && cam.position.y < 2.95; /* jangan sekali-kali biar siling menutup pandangan */
  const low = view !== 'play' ? camNow.d.y < 0.75 : camNow.d.y < 0.62, near = low ? 0.08 : camNow.dist * 0.55; /* dari atas: jangan lukis siling */ if (Math.abs(cam.near - near) > 0.001) { cam.near = near; cam.updateProjectionMatrix(); } for (const p of Object.values(kids)) p.visible = low; for (const k in hands) { hands[k].near.visible = !low && k === hero; hands[k].pal.visible = !low && k !== hero; hands[k].far.visible = !low; }
}
function resize() { renderer.setPixelRatio(dpr); renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; narrow = clamp((1.35 - cam.aspect) / 0.7); cam.updateProjectionMatrix(); moveCam(0, true); }

/* ---------- kertas soalan ---------- */
/* dua susunan: lebar untuk skrin melintang, rapat (jadi lebih besar) untuk telefon tegak */
const WIDE = { x: 3.35, ez: -1.7, cx: 2.3, cz: 1.45, w: 9.7, h: 6.6, big: 1.3, half: 4.65, hit: 1.6, bump: 1.2, row: 5, help: -0.22, gap: 0.56, mini: 0.47, z: 0.3, deep: 1 }, TALL = { x: 2.35, ez: -3.15, cx: 2.2, cz: 2.35, w: 6.95, h: 12.3, big: 1.72, half: 3.36, hit: 1.15, bump: 1, row: 3, help: -1.45, gap: 0.68, mini: 0.58, z: -0.95, deep: 1.32 };
let LAY = WIDE, X, EZ, CX, CZ; const fits = () => innerWidth / innerHeight < 0.85 ? TALL : WIDE; function layout() { LAY = fits(); X = [-LAY.x, 0, LAY.x]; EZ = LAY.ez; CX = [-LAY.cx, 0, LAY.cx]; CZ = LAY.cz; if (ready) papers(); } 
const sheet = new THREE.Group(); desk.add(sheet); sheet.visible = false;
function paper(l) {
  const w = l.half * 400, P = (u) => (u + l.half) * 200, at = [-l.x, 0, l.x];
  const m = new THREE.Mesh(new THREE.PlaneGeometry(l.half * 2, 1.75).rotateX(-Math.PI / 2), toon(0xffffff, { map: canvasTex(w, 350, (x) => {
    x.fillStyle = '#fffdf3'; x.fillRect(0, 0, w, 350); x.strokeStyle = '#c4d3e6'; x.lineWidth = 3; for (let y = 44; y < 350; y += 44) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); } x.strokeStyle = '#3a2413'; x.lineWidth = 8; x.strokeRect(4, 4, w - 8, 342);
    x.lineCap = 'round'; for (const u of at) { x.fillStyle = 'rgba(214,190,140,.35)'; x.strokeStyle = '#a98a55'; x.lineWidth = 6; x.setLineDash([18, 15]); x.beginPath(); x.arc(P(u), 175, 138, 0, 7); x.fill(); x.stroke(); } x.setLineDash([]); x.strokeStyle = '#2f3f66'; const k = l === TALL ? 36 : 56; x.lineWidth = l === TALL ? 22 : 27; const p = P(-l.x / 2), e = P(l.x / 2); x.beginPath(); x.moveTo(p - k, 175); x.lineTo(p + k, 175); x.moveTo(p, 175 - k); x.lineTo(p, 175 + k); x.moveTo(e - k, 152); x.lineTo(e + k, 152); x.moveTo(e - k, 198); x.lineTo(e + k, 198); x.stroke(); }) })); m.position.set(0, 0.03, l.ez); m.receiveShadow = true; return m;
}
const sheets = new Map(); function papers() { if (!sheets.has(LAY)) { const m = paper(LAY); sheets.set(LAY, m); sheet.add(m); } for (const [l, m] of sheets) m.visible = l === LAY; }
const ask = flat(0.62, null, 0.06), askT = () => canvasTex(256, 256, (x) => { x.font = '700 200px Readable'; x.textAlign = 'center'; x.lineJoin = 'round'; x.strokeStyle = '#3a2413'; x.lineWidth = 22; const m = x.measureText('?'), y = 128 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2; x.strokeText('?', 128, y); x.fillStyle = '#ffb52e'; x.fillText('?', 128, y); });
/* anak panah: menunjukkan ke mana penutup akan pergi */
const arrow = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.9).rotateX(-Math.PI / 2).translate(0, 0.05, -1.75), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: canvasTex(128, 304, (x) => { x.lineJoin = 'round'; x.beginPath(); x.moveTo(64, 10); x.lineTo(118, 92); x.lineTo(84, 92); x.lineTo(84, 292); x.lineTo(44, 292); x.lineTo(44, 92); x.lineTo(10, 92); x.closePath(); x.fillStyle = '#fffaf0'; x.fill(); x.strokeStyle = '#3a2413'; x.lineWidth = 9; x.stroke(); }) })); arrow.visible = false; desk.add(arrow);
let ready = false; function prepare() { if (!ready) { ready = true; ask.material.map = askT(); ask.material.needsUpdate = true; sheet.add(ask); } }

/* ---------- skrin utama ---------- */
function clean() { jobs = []; aim = null; arrow.visible = false; paints.forEach(p => { p.position.y = 0; }); for (const k in hands) { const h = hands[k].near; hold(h, SIDE[k], ...REST(k)); h.userData.c = 0; h.userData.curl(0); } if (game) { game.all.forEach(o => o.parent && o.parent.remove(o)); game = null; } sheet.visible = false; hand.classList.remove('on'); pointer = null; }
function corners(L, home) { const l = el('div', 'corner l', '', L), r = el('div', 'corner r', '', L); if (home) button('btn small', 'home', '', l, () => { A.fx('tap'); title(); }, 'Kembali'); button('btn small', musicOn ? 'music' : 'nomusic', '', r, (e, b) => { musicOn = !musicOn; save('music', musicOn); A.setMusic(musicOn); $('i', b).innerHTML = ICON[musicOn ? 'music' : 'nomusic']; }, 'Muzik'); screenButton((tap) => button('btn small', 'full', '', r, tap, 'Skrin penuh'), { big: 'Skrin penuh', small: 'Skrin kecil' }); }
function title() {
  clean(); view = 'title'; deco.visible = true; drawBoard(); for (const k of Object.values(kids)) { k.userData.pose('table'); k.userData.look('smile'); }
  const L = newLayer('title'); corners(L); el('h1', 'logo', '<img src="logo.png" alt="Jentik Nombor" draggable="false">', L);
  if (who) button('chip', '', `${capImg(who.pic, rim(who))}<b>${safe(who.name)}</b>`, L, () => { A.fx('tap'); whoScreen(); }, 'Tukar pemain: ' + who.name);
  const side = el('div', 'side', '', L); button('btn tag', 'cup', 'Juara', side, () => { A.fx('tap'); boardScreen(); }, 'Papan juara'); if (who) button('btn tag', 'jar', 'Balang', side, () => { A.fx('tap'); jarScreen(); }, 'Balang saya');
  const m = el('div', 'menu', '', L), pick = (k, t) => { const b = button('who ' + k + (hero === k ? ' on' : ''), '', t, m, () => choose(k)); b.dataset.k = k; }; pick('boy', 'Lelaki'); const go = button('btn go', 'play', 'Main', m, () => { A.fx('tap'); who && seen ? modes() : players.length ? whoScreen(true) : create(true); }); pick('girl', 'Perempuan'); point(() => over(go), 4);
}
let seen = false; /* sudah pilih pemain sejak permainan dibuka */
function use(p) { who = p; seen = true; hero = p.hero; color = p.color; save('last', p.id); }
function choose(k) { if (view !== 'title') return; A.start(); hero = k; if (who) { who.hero = k; keep(); } A.fx('tap'); const o = k === 'boy' ? 'girl' : 'boy'; kids[k].userData.pose('wave'); kids[k].userData.look('happy'); kids[o].userData.pose('table'); kids[o].userData.look('smile'); document.querySelectorAll('.who').forEach(b => b.classList.toggle('on', b.dataset.k === k)); after(1.6, () => { if (hero === k) kids[k].userData.pose('table'); }); }
function panel(cls, head) { pointer = null; const L = newLayer('board ' + cls), l = el('div', 'corner l', '', L); button('btn small', 'back', '', l, () => { A.fx('tap'); title(); }, 'Kembali'); el('h2', '', head, L); return L; }
/* siapa main? */
function whoScreen(go = false, bin = false) {
  if (!players.length) return create(go); const L = panel('people', bin ? 'Buang siapa?' : 'Siapa main?'), box = el('div', 'grid scroll', '', L);
  if (!bin) button('card new', 'plus', 'Baru', box, () => { A.fx('tap'); create(go); }, 'Pemain baru');
  for (const p of players) button('card' + (p === who && !bin ? ' on' : '') + (bin ? ' bin' : ''), '', `${capImg(p.pic, rim(p))}<b>${safe(p.name)}</b>`, box, () => { A.fx('tap'); if (bin) return remove(p, go); use(p); go ? modes() : title(); }, p.name);
  const c = el('div', 'corner r', '', L); button('btn small' + (bin ? ' on' : ''), 'bin', '', c, () => { A.fx('tap'); whoScreen(go, !bin); }, 'Buang pemain');
}
function remove(p, go) { const L = panel('ask', `Buang ${safe(p.name)}?`); el('p', 'note', `${capImg(p.pic, rim(p))} ${total(p)} penutup akan hilang.`, L); const d = el('div', 'row', '', L); button('btn', 'back', 'Tidak', d, () => { A.fx('tap'); whoScreen(go); }).dataset.back = ''; button('btn red', 'bin', 'Buang', d, () => { A.fx('soft'); players.splice(players.indexOf(p), 1); if (who === p) { who = null; seen = false; save('last', 0); } keep(); players.length ? whoScreen(go) : title(); }); }
function create(go) {
  const L = panel('make', 'Nama saya'), used = new Set(players.map(p => p.pic)); let pic = Object.keys(FACES).find(k => !used.has(k)) || 'kucing'; const inp = document.createElement('input'); Object.assign(inp, { type: 'text', maxLength: 10, autocomplete: 'off', spellcheck: false, placeholder: FACES[pic][0] }); inp.setAttribute('aria-label', 'Nama'); L.append(inp);
  const box = el('div', 'grid faces', '', L); for (const k in FACES) { const b = button('card' + (k === pic ? ' on' : ''), '', capImg(k), box, () => { A.fx('tap'); pic = k; inp.placeholder = FACES[k][0]; box.querySelectorAll('.card').forEach(q => q.classList.toggle('on', q === b)); }, FACES[k][0]); }
  let made = false; const done = () => { if (made) return; made = true; inp.blur(); const p = { id: Date.now(), name: inp.value.trim().slice(0, 10) || FACES[pic][0], pic, hero, color, caps: {}, level: 0, done: [] }; players.push(p); use(p); keep(); A.fx('yes'); go ? modes() : title(); }; button('btn go', 'ok', 'Siap', L, done); inp.addEventListener('keydown', e => { if (e.key === 'Enter') { A.start(); done(); } });
}
/* pilih mode dan tahap */
const SHOW = ['2 + 1 = <u>?</u>', '4 + 3 = <u>?</u>', '4 + <u>?</u> = 7', '<u>?</u> + 8 = 15'];
function modes() {
  if (view !== 'title') { clean(); view = 'title'; deco.visible = true; } const L = panel('modes', 'Pilih'), a = el('div', 'five', `<h3>${capImg('raya', '#e9b63f').repeat(5)}<span>5 soalan</span></h3>`, L), g = el('div', 'levels', '', a), next = [0, 1, 2, 3].find(i => !who.done.includes(i)) ?? 3;
  SHOW.forEach((t, i) => button('level' + (who.done.includes(i) ? ' done' : '') + (i === next ? ' now' : ''), '', `<em>${i + 1}</em><span>${t}</span>`, g, () => { A.fx('tap'); play('five', i); }, 'Tahap ' + (i + 1)));
  button('endless', 'loop', 'Tanpa had', L, () => { A.fx('tap'); play('endless', who.level); }); const first = $('.now', L); point(() => over(first), 4);
}
/* balang: 12 gambar yang dikumpul */
function jarScreen() { const L = panel('jar', `Balang ${safe(who.name)}`), box = el('div', 'grid prizes', '', L); for (const k in PRIZES) { const n = who.caps[k] || 0; el('div', 'got' + (n ? '' : ' none'), `${capImg(n ? k : '', n ? '#e9b63f' : '#d8cdb4')}${n > 1 ? `<i>${n}</i>` : ''}<b>${n ? PRIZES[k][0] : '?'}</b>`, box); } }
/* kamera pergi ke papan kenyataan di depan kelas */
function boardScreen() { clean(); view = 'board'; deco.visible = true; drawBoard(); const L = newLayer('champ'), l = el('div', 'corner l', '', L); button('btn small', 'back', '', l, () => { A.fx('tap'); title(); }, 'Kembali'); pointer = null; }

/* ---------- satu soalan ---------- */
const big = () => LAY.big; /* telefon tegak: penutup lebih besar */
let round = null; function play(mode, level) { round = { mode, level, n: 0, won: [], used: [], streak: 0, slips: 0 }; start(); }
function start(same) {
  clean(); prepare(); layout(); view = 'play'; deco.visible = false; sheet.visible = true; const R = round, q = same && same.parts ? same : makeSum(R.level, R.used); if (q !== same) R.used = [...R.used, q.key].slice(-6); ask.position.set(X[q.blank], 0.06, EZ); ask.visible = true;
  const g = game = { parts: q.parts, blank: q.blank, answer: q.answer, choices: q.choices, key: q.key, phase: 'wait', all: [], mini: [], tries: q.tries || 0, helped: false }, L = newLayer('play'); corners(L, true); bar(L);
  g.given = q.parts.map((n, i) => { if (i === q.blank) return null; const c = makeCap('olive', n); c.position.set(X[i], 0.04, EZ); c.scale.setScalar(1.22); desk.add(c); g.all.push(c); return c; });
  g.caps = q.choices.map((n, i) => { const c = makeCap(color, n), h = flat(1.05, haloT, 0.02); c.position.set(CX[i], 0, CZ); c.scale.setScalar(0.01); c.userData.home = [CX[i], CZ]; c.userData.halo = h; h.position.set(CX[i], 0.02, CZ); h.visible = false; desk.add(c, h); g.all.push(c, h); after(0.55 + i * 0.13, () => { A.fx('land'); tween(0.35, k => c.scale.setScalar(Math.max(0.01, big() * k)), null, 'back'); }); return c; });
  /* petunjuk: jari bergerak dari setiap penutup ke arah tempat kosong, bergilir-gilir */
  after(1.35, () => { g.phase = 'ask'; }); point(() => { if (g.phase !== 'ask') return null; const k = (now / 1.5) % 3, i = Math.floor(k), f = clamp((k - i - 0.2) / 0.6), c = g.caps[i].position, m = EASE.io(f) * 0.5; return spot(lerp(c.x, X[g.blank], m), 0.2, lerp(c.z + 0.4, EZ, m)); }, 3.5);
}
/* di mana penutup akan jatuh kalau dijentik ke arah (dx, dz) */
function target(c, dx, dz) {
  const g = game, [sx, sz] = c.userData.home, d = Math.hypot(dx, dz); dx /= d; dz /= d; const t = dz < -0.12 ? (EZ - sz) / dz : 99, x = sx + dx * t;
  if (Math.abs(x - X[g.blank]) < LAY.hit) return { hit: true, x: X[g.blank], z: EZ, dx, dz }; if (Math.abs(x) < 5) { const b = g.given.findIndex((q, i) => q && Math.abs(x - X[i]) < LAY.bump); return { x, z: b >= 0 ? EZ + 1.15 : EZ, bump: g.given[b], dx, dz }; }
  const l = Math.min(dx ? (Math.sign(dx) * 4.7 - sx) / dx : 99, 5); return { x: sx + dx * l, z: Math.max(-3, sz + dz * l), dx, dz };
}
const behind = (c, dx, dz) => { const [x, z] = c.userData.home, side = SIDE[hero], ry = lerp(side * 1.3, Math.atan2(-dx, -dz), 0.5); return [x + Math.sin(ry) * 0.42 * big(), z + Math.cos(ry) * 0.42 * big(), ry]; };
/* jari menyentuh penutup: tangan datang bersedia. Lepas: jentik. Tekan sahaja juga boleh. */
let aim = null;
function hold1(i, p, id) { const g = game; if (!g || g.phase !== 'ask') return; g.phase = 'aim'; idle = 0; A.start(); A.fx('tap'); const c = g.caps[i], [x, z] = c.userData.home; aim = { c, p, id, v: null, ready: false }; aim.job = reach(behind(c, X[g.blank] - x, EZ - z), 0.24, 1, () => { if (aim) aim.ready = true; }); }
function drag(p) { if (!aim) return; let vx = p[0] - aim.p[0], vz = p[1] - aim.p[1]; if (vz > Math.abs(vx) * 0.4) { vx = -vx; vz = -vz; } /* tarik ke belakang, macam lastik */ const on = Math.hypot(vx, vz) > 0.45; aim.v = on ? [vx, vz] : null; arrow.visible = on; if (on) { const [x, z] = aim.c.userData.home; arrow.position.set(x, 0, z); arrow.rotation.y = Math.atan2(-vx, -vz); aim.t = target(aim.c, vx, vz); } }
function release() {
  if (!aim) return; const { c, v, ready, job } = aim, g = game, [sx, sz] = c.userData.home, q = v || [X[g.blank] - sx, EZ - sz], t = target(c, ...q); aim = null; arrow.visible = false; g.phase = 'busy'; if (!ready) jobs = jobs.filter(j => j !== job);
  const at = behind(c, t.dx, t.dz); reach(at, ready ? 0.1 : 0.22, 1, () => {
    A.fx('flick'); A.fx('slide'); const f = [at[0] - Math.sin(at[2]) * 0.2, at[1] - Math.cos(at[2]) * 0.2, at[2]]; reach(f, 0.07, 0, () => after(0.22, () => reach(REST(hero), 0.4, 0)), 'line');
    if (t.hit) tween(0.5, k => { c.position.set(lerp(sx, t.x, k), 0.04 * k + Math.sin(k * Math.PI) * 1.1, lerp(sz, t.z, k)); c.rotation.y = k * Math.PI * 4; c.scale.setScalar(lerp(big(), 1.22, k)); if (k > 0.6) ask.visible = false; }, () => { A.fx('land'); c.rotation.y = 0; c.userData.n === g.answer ? win(c) : miss(c); }, 'out');
    else stray(c, t);
  });
}
function bar(L) { const R = round, b = el('div', 'bar', '', L); if (R.mode === 'five') for (let i = 0; i < 5; i++) el('i', '', capImg(R.won[i] || '', R.won[i] ? '#e9b63f' : '#d8cdb4'), b); else { el('b', '', `Tahap ${R.level + 1}`, b); el('i', '', capImg(R.won[R.won.length - 1] || '', '#e9b63f'), b); el('b', 'n', R.won.length, b); } return b; }
function flick(i) { hold1(i, [0, 0]); release(); }
/* tersasar: bukan salah, penutup balik sahaja */
function stray(c, t) {
  const g = game, [sx, sz] = c.userData.home; g.strays = (g.strays || 0) + 1;
  tween(0.45, k => { c.position.set(lerp(sx, t.x, k), 0, lerp(sz, t.z, k)); c.rotation.y = k * Math.PI * 3; }, () => { if (t.bump) { A.fx('land'); tween(0.35, k => { t.bump.position.y = 0.04 + Math.sin(k * Math.PI) * 0.35; t.bump.rotation.y = Math.sin(k * Math.PI * 2) * 0.25; }, null, 'line'); }
    after(0.15, () => tween(0.4, k => { c.position.set(lerp(t.x, sx, k), 0, lerp(t.z, sz, k)); c.rotation.y = Math.PI * 3 * (1 - k); }, () => { c.rotation.y = 0; g.phase = 'ask'; idle = 0; if (!g.helped) tip('Jentik ke tanda ?'); })); }, 'out');
}
function tip(text) { const o = $('.tip', layer); if (o) o.remove(); el('div', 'tip', text, layer).setAttribute('role', 'status'); }
function miss(c) {
  const g = game, [hx, hz] = c.userData.home, x = c.position.x, z = c.position.z; g.tries++; after(0.3, () => { A.fx('soft'); tween(0.4, k => { c.position.x = x + Math.sin(k * 19) * 0.12 * (1 - k); }, () => tween(0.5, k => { c.position.set(lerp(x, hx, k), Math.sin(k * Math.PI) * 0.6, lerp(z, hz, k)); c.rotation.y = -k * Math.PI * 2; c.scale.setScalar(lerp(1.22, big(), k)); }, () => { c.rotation.y = 0; ask.visible = true; A.fx('land'); help(); }), 'line'); });
}
/* bantuan: penutup kecil keluar satu demi satu, dengan nombor kiraan */
let zt; const zeroT = () => zt || (zt = canvasTex(128, 128, (x) => { x.strokeStyle = '#7a4d22'; x.lineWidth = 7; x.setLineDash([15, 13]); x.beginPath(); x.arc(64, 64, 54, 0, 7); x.stroke(); }));
function help() {
  const g = game; g.mini.forEach(m => { desk.remove(m); }); g.all = g.all.filter(o => !g.mini.includes(o)); g.mini = []; const [a, b] = g.parts, list = []; [a, b].forEach((n, s) => { for (let i = 0; i < n; i++) { const row = Math.floor(i / LAY.row), inRow = Math.min(LAY.row, n - row * LAY.row); list.push({ s, x: X[s] + (i % LAY.row - (inRow - 1) / 2) * LAY.gap, z: LAY.help + row * LAY.gap, k: i + 1 }); } });
  const gap = Math.min(0.34, 4.4 / (list.length || 1)); g.helped = true; tip('Kira, dan cuba lagi');
  list.forEach((p, i) => after(0.2 + i * gap, () => { const mark = g.blank === 2 ? i + 1 : p.s === g.blank ? p.k : null, m = makeCap(p.s === g.blank ? 'gold' : p.s ? 'blue' : 'red', mark, { outline: 0.04 }); m.position.set(p.x, 0, p.z); desk.add(m); g.all.push(m); g.mini.push(m); A.count(i); tween(0.25, k => m.scale.setScalar(Math.max(0.01, LAY.mini * k)), null, 'back'); }));
  if (g.blank < 2 && !g.answer) { const o = flat(0.42, zeroT(), 0.03); o.position.set(X[g.blank], 0.03, LAY.help); desk.add(o); g.all.push(o); g.mini.push(o); }
  after(0.35 + list.length * gap, () => { g.phase = 'ask'; idle = 0; });
}
function win(c) {
  const g = game; g.phase = 'won'; A.fx('yes'); bits.stars(c.position.x, 0.5, c.position.z, 34); const row = [g.given[0], g.given[1], g.given[2]].map(q => q || c); row.forEach((q, i) => after(0.12 * i, () => tween(0.4, k => { q.position.y = 0.04 + Math.sin(k * Math.PI) * 0.5; }, null, 'line'))); if ($('.tip', layer)) $('.tip', layer).remove();
  /* hadiah: yang belum ada dahulu */
  const R = round, keys = Object.keys(PRIZES), fresh = keys.filter(k => !who.caps[k]), from = fresh.length ? fresh : keys.filter(k => k !== R.won[R.won.length - 1]), art = from[Math.floor(Math.random() * from.length)]; who.caps[art] = (who.caps[art] || 0) + 1; R.won.push(art); R.n++;
  if (R.mode === 'endless') { if (g.tries) { R.streak = 0; if (++R.slips >= 3 && R.level > 0) { R.level--; R.slips = 0; } } else { R.slips = 0; if (++R.streak >= 4 && R.level < 3) { R.level++; R.streak = 0; } } who.level = R.level; }
  const last = R.mode === 'five' && R.n >= 5; if (last && !who.done.includes(R.level)) who.done.push(R.level); keep();
  after(1.4, () => { view = 'cheer'; for (const k of Object.values(kids)) { k.userData.pose('cheer'); k.userData.look('happy'); } });
  after(2.1, () => { const p = makeCap('gold', null, { art, outline: 0.025 }), h = new THREE.Group(); p.rotation.x = 1.28; h.add(p); h.position.set(0, 2.55, 1.2); desk.add(h); g.all.push(h); g.prize = h; A.fx('prize'); tween(0.6, k => h.scale.setScalar(Math.max(0.01, 2.9 * k)), null, 'back'); bits.stars(0, 3, 1.4, 50); const old = $('.bar', layer), nb = bar(layer); old.replaceWith(nb); el('div', 'cheer', 'Syabas!', layer); });
  after(2.9, () => { const dock = el('div', 'dock', '', layer); let gone = false; const once = (fn) => () => { if (gone) return; gone = true; A.fx('tap'); fn(); }; if (R.mode === 'endless') button('btn', 'stop', 'Tamat', dock, once(finish)); const b = button('btn go', 'next', 'Seterusnya', dock, once(last ? finish : () => start())); point(() => over(b), 3); });
}
/* tamat: semua penutup yang dimenangi jatuh berderai atas meja */
function finish() {
  const R = round; clean(); view = 'end'; deco.visible = false; drawBoard(); for (const k of Object.values(kids)) { k.userData.pose('cheer'); k.userData.look('happy'); } moveCam(0, true); A.fx('yes');
  const g = game = { phase: 'end', caps: [], all: [], mini: [], given: [] }, show = R.won.slice(-15), rows = Math.ceil(show.length / 5); show.forEach((art, i) => { const row = Math.floor(i / 5), n = Math.min(5, show.length - row * 5), x = (i % 5 - (n - 1) / 2) * 2.05, z = 0.35 + (row - (rows - 1) / 2) * 2.05, c = makeCap('gold', null, { art }); c.visible = false; c.scale.setScalar(1.6); desk.add(c); g.all.push(c); after(0.3 + i * 0.16, () => { c.visible = true; const a = (i * 2.4) % 6.28; tween(0.55, k => { const b = Math.abs(Math.cos(k * k * 4.712)) * (1 - k); c.position.set(x + Math.cos(a) * (1 - k), b * 6, z); c.rotation.set((1 - k) * 5, 0, (1 - k) * 3); }, () => c.rotation.set(0, 0, 0), 'line'); after(0.3, () => A.fx('land')); }); });
  const L = newLayer('fin'); corners(L, true); el('div', 'cheer', 'Syabas!', L); el('div', 'sum', `${capImg('', '#e9b63f')}<b>+${R.won.length}</b><span>Jumlah ${total(who)}</span>`, L);
  after(0.9 + show.length * 0.16, () => { bits.stars(0, 2, 0, 50); const d = el('div', 'dock', '', L); let gone = false; const once = (fn) => () => { if (gone) return; gone = true; A.fx('tap'); fn(); }; button('btn round', 'cup', '', d, once(boardScreen), 'Papan juara'); button('btn round', 'again', '', d, once(() => play(R.mode, R.level)), 'Main lagi'); const b = button('btn go', 'next', 'Seterusnya', d, once(modes)); point(() => over(b), 3); });
}

/* ---------- sentuhan ---------- */
const v3 = new THREE.Vector3(), spot = (x, y, z) => { v3.set(x, y, z); desk.localToWorld(v3).project(cam); return [(v3.x + 1) / 2 * innerWidth, (1 - v3.y) / 2 * innerHeight]; }, over = (e) => { if (!e.isConnected) return null; const r = e.getBoundingClientRect(); return [r.left + r.width * 0.6, r.top + r.height * 0.6]; };
let pointer = null, wait = 3; function point(fn, w) { pointer = fn; wait = w; idle = 0; }
const ray = new THREE.Raycaster(), m2 = new THREE.Vector2();
const table = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(DESK.y + 0.02)), aimRay = (e) => { m2.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(m2, cam); }, onTable = (e) => { aimRay(e); return ray.ray.intersectPlane(table, v3) ? [v3.x / UNIT, v3.z / UNIT] : null; };
const nearest = (list, e, size) => { const D = list.map(c => { const p = spot(c.position.x, 0.2, c.position.z), q = spot(c.position.x + size, 0.2, c.position.z); return Math.hypot(p[0] - e.clientX, (p[1] - e.clientY) * (view === 'title' ? 1.5 : 1)) / (q[0] - p[0]); }), i = D.indexOf(Math.min(...D)); return D[i] < 1 ? i : -1; };
canvas.addEventListener('pointerdown', (e) => {
  if (view === 'title') { if (!layer.classList.contains('title')) return; const c = nearest(paints, e, 1.35); if (c >= 0) return paintCap(paints[c].userData.c); aimRay(e); if (ray.intersectObject(room.board.mesh).length && !ray.intersectObjects(Object.values(kids), true).length) { A.start(); A.fx('tap'); return boardScreen(); } for (const k in kids) if (ray.intersectObject(kids[k], true).length) return choose(k); return; }
  if (view !== 'play' || !game || game.phase !== 'ask') return; const p = onTable(e), i = nearest(game.caps, e, 1.1); if (i >= 0 && p) { hold1(i, p, e.pointerId); try { canvas.setPointerCapture(e.pointerId); } catch (x) { /* penunjuk sudah tiada */ } }
});
canvas.addEventListener('pointermove', (e) => { if (aim && aim.id === e.pointerId) { const p = onTable(e); if (p) drag(p); } });
canvas.addEventListener('pointerup', (e) => { if (aim && aim.id === e.pointerId) { const p = onTable(e); if (p) drag(p); release(); } });
canvas.addEventListener('pointercancel', (e) => { if (aim && aim.id === e.pointerId) { jobs = jobs.filter(j => j !== aim.job); aim = null; arrow.visible = false; game.phase = 'ask'; reach(REST(hero), 0.3, 0); } });
addEventListener('contextmenu', e => e.preventDefault()); addEventListener('resize', resize);

/* ---------- gelung utama ---------- */
let last = 0, slow = 0, frames = 0;
function step(dt) {
  now += dt; idle += dt; runJobs(); room.tick(now); for (const p of Object.values(kids)) p.userData.tick(now, dt); bits.tick(dt); moveCam(dt); const beat = 0.5 + 0.5 * Math.sin(now * 3.6);
  if (game) { for (const c of game.caps) { const h = c.userData.halo; if (!h) continue; h.visible = game.phase === 'ask'; h.material.opacity = 0.45 + 0.5 * beat; h.scale.setScalar(0.95 + 0.1 * beat); } if (ask.visible) ask.scale.setScalar(0.95 + 0.1 * beat); if (game.prize) game.prize.rotation.y = Math.sin(now * 1.6) * 0.45; { const u = hands[hero === 'boy' ? 'girl' : 'boy']; [u.pal, u.far].forEach((h, i) => { h.position.y = game && game.phase === 'won' ? Math.abs(Math.sin(now * 9 + i)) * 0.4 : 0; }); } if (aim && aim.t && aim.t.hit && arrow.visible) ask.scale.setScalar(1.3); }
  if (deco.visible) { const k = paints.find(p => p.userData.c === color); decoHalo.position.set(k.position.x, 0.02, k.position.z); decoHalo.material.opacity = 0.55 + 0.45 * beat; }
  /* telefon dipusing: susun semula soalan yang sama */ if (view === 'play' && game && game.phase === 'ask' && fits() !== LAY) start(game);
  const p = pointer && idle > wait ? pointer() : null; hand.classList.toggle('on', !!p); if (p) { const k = Math.abs(Math.sin(now * 3.4)); hand.style.transform = `translate(${p[0] - hand.offsetWidth * 0.4 + k * 6}px,${p[1] - 4 + k * 10}px) rotate(-14deg)`; }
}
function frame(ms) { requestAnimationFrame(frame); const raw = (ms - last) / 1000 || 0; last = ms; step(Math.min(raw, 0.05)); renderer.render(scene, cam); if (raw < 0.5 && ++frames > 60) { slow += raw > 0.03 ? 1 : 0; if (frames > 150) { if (slow > 45) { if (dpr > 0.8) { dpr = Math.max(0.75, dpr - 0.35); renderer.setPixelRatio(dpr); renderer.setSize(innerWidth, innerHeight, false); } else room.sun.castShadow = false; } frames = 60; slow = 0; } } }
document.fonts.load('700 40px Readable').catch(() => {}).then(() => { room.paint(); resize(); title(); step(0.016); renderer.render(scene, cam); requestAnimationFrame(TEST ? function draw() { requestAnimationFrame(draw); renderer.render(scene, cam); } : frame); const l = $('#load'); l.style.opacity = 0; setTimeout(() => l.remove(), 600); });
if (TEST) window.__ft = { THREE: { Raycaster: THREE.Raycaster, Vector3: THREE.Vector3 }, room: room.walls, step: (s) => { for (let t = 0; t < s; t += 0.03) step(0.03); renderer.render(scene, cam); }, get game() { return game; }, get view() { return view; }, set view(v) { view = v; }, A, flick, start, title, players, play, finish, modes, whoScreen, create, jarScreen, boardScreen, total, use, get who() { return who; }, get round() { return round; }, PRIZES, FACES, choose, paintCap, hold1, drag, release, target, get X() { return X; }, get EZ() { return EZ; }, get LAY() { return LAY; }, spot, scene, cam, kids, paints, get color() { return color; }, makeSum, moveCam };
lookForNew = keepFresh(() => !!layer && layer.classList.contains('title'));
