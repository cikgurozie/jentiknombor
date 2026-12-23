/* audio.js — muzik dari sounds.js (dibungkus sebagai teks), bunyi lain dibuat terus. Tiada fail audio dimuat turun. */
let ctx, master, music, sfx, musicBuf, quiet = false; const LOUD = 0.3;
const bytes = (b64) => { const s = atob(b64), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; };
export function start() {
  if (ctx) { if (ctx.state !== 'running') ctx.resume(); return; }
  ctx = new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; };
  master = gain(1, ctx.destination); music = gain(0.0001, master); sfx = gain(0.55, master); const S = window.JN_SOUNDS.music;
  ctx.decodeAudioData(bytes(S.d), (b) => { musicBuf = b; const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = S.start; s.loopEnd = S.start + S.len; s.connect(music); s.start(0, s.loopStart); if (!quiet) music.gain.setTargetAtTime(LOUD, ctx.currentTime, 1.2); }, () => {});
  document.addEventListener('visibilitychange', () => { document.hidden ? ctx.suspend() : ctx.resume(); });
}
/* not muzik hanya menutup muzik; bunyi penutup kekal */
export function setMusic(on) { quiet = !on; if (music) music.gain.setTargetAtTime(on ? LOUD : 0, ctx.currentTime, 0.08); }
function tone(f, at, len, vol, { type = 'sine', to = f } = {}) { const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(sfx); o.start(t); o.stop(t + len + 0.02); }
let nb; function noise(at, len, vol, f0, f1, q = 0.8) { if (!nb) { nb = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const t = ctx.currentTime + at, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = nb; s.loop = true; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f); f.connect(g); g.connect(sfx); s.start(t); s.stop(t + len); }
const tin = (at, v, f = 2350) => { tone(f, at, 0.16, v); tone(f * 1.53, at, 0.1, v * 0.5); tone(f * 2.31, at, 0.05, v * 0.3); noise(at, 0.03, v * 0.8, 4200, 2600); }, bell = (f, at, v = 0.28, len = 0.5) => { tone(f, at, len, v); tone(f * 2.76, at, len * 0.3, v * 0.22); };
const FX = {
  tap: () => bell(523, 0, 0.3, 0.2), flick: () => { noise(0, 0.05, 0.5, 1500, 700); tin(0.015, 0.22); }, slide: () => noise(0, 0.4, 0.13, 2400, 900, 1.4), land: () => { tin(0, 0.24, 1900); tin(0.07, 0.1, 2100); },
  soft: () => { bell(330, 0, 0.24, 0.25); bell(294, 0.16, 0.22, 0.35); }, yes: () => [523, 659, 784, 1047].forEach((f, i) => bell(f, i * 0.09)), prize: () => [784, 988, 1175, 1568].forEach((f, i) => bell(f, i * 0.07, 0.22)),
};
const ok = () => ctx && ctx.state === 'running';
export function fx(n) { if (ok()) FX[n](); }
export function count(i) { if (ok()) { tin(0, 0.09, 1500); bell(392 * 2 ** ([0, 2, 4, 7, 9][i % 5] / 12 + (i / 5 | 0)) * (i > 9 ? 0.5 : 1), 0, 0.2, 0.25); } }
export const debug = () => ({ state: ctx && ctx.state, music: musicBuf && musicBuf.duration });
