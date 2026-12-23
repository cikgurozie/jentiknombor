/* music.mjs — lagu pagi di sekolah: ukulele, rekoder, gloken. Asli, dibuat dari matematik. */
export const SR = 32000, BPM = 104, BARS = 16, EIGHTH = 60 / BPM / 2, LOOP = BARS * 8 * EIGHTH;
const N = Math.round(LOOP * SR), TAU = Math.PI * 2;
const SKIP = 0.18; /* how late the in-between beats come (part of an eighth): the skipping step */
const LOUD = 0.122; /* overall loudness (rms before the soft limiter) */
let seed = 23; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const L = new Float32Array(N), R = new Float32Array(N), wetL = new Float32Array(N), wetR = new Float32Array(N);
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hz = (n) => { const m = /^([A-G])(#?)(\d)$/.exec(n); return 440 * 2 ** ((NOTE[m[1]] + (m[2] ? 1 : 0) + (+m[3] - 4) * 12 - 9) / 12); };
/* mixes one sound in; everything wraps round the loop */
function put(buf, at, gain, pan = 0, wet = 0.25) { let i = Math.round(at * SR); const l = gain * Math.cos((pan + 1) * Math.PI / 4), r = gain * Math.sin((pan + 1) * Math.PI / 4); for (let k = 0; k < buf.length; k++, i++) { const j = ((i % N) + N) % N; L[j] += buf[k] * l; R[j] += buf[k] * r; wetL[j] += buf[k] * l * wet; wetR[j] += buf[k] * r * wet; } }

function tube(f, dur = 0.4) { /* bamboo tube stamped on the ground */
  const n = dur * SR | 0, o = new Float32Array(n); let ph = 0, p2 = 0, lp = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; ph += TAU * f * (1 + 0.12 * Math.exp(-t * 60)) / SR; p2 += TAU * f * 2.76 / SR; lp += 0.12 * ((rnd() * 2 - 1) - lp);
    o[i] = (Math.sin(ph) * Math.exp(-t * 10) + 0.28 * Math.sin(p2) * Math.exp(-t * 26) + lp * 1.3 * Math.exp(-t * 70)) * Math.min(1, t * 400) * Math.min(1, (n - i) / 600); }
  return o;
}
function pluck(f, dur = 1.1, bright = 0.4) { /* tube zither: a damped string on bamboo */
  const n = dur * SR | 0, o = new Float32Array(n), per = SR / f, D = Math.floor(per - 0.5), fr = per - 0.5 - D, line = new Float32Array(D + 1); let lp = 0, prev = 0;
  for (let i = 0; i <= D; i++) { lp += bright * ((rnd() * 2 - 1) - lp); line[i] = lp; }
  const mean = line.reduce((a, b) => a + b) / line.length; for (let i = 0; i <= D; i++) line[i] -= mean;
  const damp = Math.pow(0.001, 1 / (f * dur * 0.8)); let w = 0;
  for (let i = 0; i < n; i++) { const a = line[w], b = line[(w + 1) % (D + 1)], y = a * fr + b * (1 - fr); const v = damp * 0.5 * (y + prev); prev = y; const t = i / SR; o[i] = (a + 0.35 * Math.sin(TAU * f * t) * Math.exp(-t * 6)) * Math.min(1, t * 700) * Math.min(1, (n - i) / 800); line[w] = v; w = (w + 1) % (D + 1); }
  return o;
}
function xylo(f, dur = 0.6) { /* bamboo slat tapped with a soft beater */
  const n = dur * SR | 0, o = new Float32Array(n); let lp = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; lp += 0.15 * ((rnd() * 2 - 1) - lp);
    o[i] = (Math.sin(TAU * f * t) * Math.exp(-t * 8.5) + 0.16 * Math.sin(TAU * f * 2.71 * t) * Math.exp(-t * 32) + lp * 0.5 * Math.exp(-t * 110)) * Math.min(1, t * 350) * Math.min(1, (n - i) / 600); }
  return o;
}
function drum(f) { /* small hand drum, played with the fingers */
  const n = 0.28 * SR | 0, o = new Float32Array(n); let ph = 0, lp = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; ph += TAU * f * (1 + 0.5 * Math.exp(-t * 45)) / SR; lp += 0.08 * ((rnd() * 2 - 1) - lp);
    o[i] = (Math.sin(ph) * Math.exp(-t * 17) + lp * 0.9 * Math.exp(-t * 60)) * Math.min(1, t * 300) * Math.min(1, (n - i) / 500); }
  return o;
}
function flute(f, dur, from = 0) {
  const n = (dur + 0.15) * SR | 0, o = new Float32Array(n); let ph = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, env = Math.min(1, t / 0.05) * (t > dur ? Math.max(0, 1 - (t - dur) / 0.15) : 1), vib = 1 + 0.005 * Math.sin(TAU * 5 * t) * Math.min(1, Math.max(0, t - 0.25) * 4);
    const glide = from ? f + (from - f) * Math.exp(-t * 60) : f * (1 - 0.015 * Math.exp(-t * 35)); ph += TAU * glide * vib / SR;
    /* breath: noise tuned round the note */
    const w = TAU * f * 2 / SR, q = 0.985; const x = (rnd() * 2 - 1) * 0.02, y = x + 2 * q * Math.cos(w) * b1 - q * q * b2; b2 = b1; b1 = y;
    o[i] = env * ((Math.sin(ph) + 0.16 * Math.sin(2 * ph) + 0.05 * Math.sin(3 * ph)) * (0.9 + 0.1 * Math.sin(TAU * 5 * t)) + y * (0.25 + 0.6 * Math.exp(-t * 18))); }
  return o;
}
function rattle(g = 1) { const n = 0.09 * SR | 0, o = new Float32Array(n); let p = 0, a = 0; for (let i = 0; i < n; i++) { const x = rnd() * 2 - 1, t = i / SR; a += 0.55 * ((x - p) - a); p = x; o[i] = a * 0.6 * g * Math.min(1, t * 90) * Math.exp(-t * 48); } return o; }

const step = (e) => (e + (((e % 2) + 2) % 2 === 1 ? SKIP : 0)) * EIGHTH; /* eighth number in the whole tune, to seconds */
const T = (bar, e) => step(bar * 8 + e) + (rnd() - 0.5) * 0.007;

/* C major, 16 bars: ukulele, recorder, glockenspiel, soft bass. A school-morning tune. */
const roots = ['C', 'A', 'F', 'G', 'C', 'A', 'D', 'G', 'F', 'G', 'E', 'A', 'F', 'G', 'C', 'C'], bass = { C: 'C3', A: 'A2', F: 'F2', G: 'G2', D: 'D3', E: 'E3' };
const chord = { C: ['G4', 'C4', 'E4', 'C5'], A: ['G4', 'C4', 'E4', 'A4'], F: ['A4', 'C4', 'F4', 'A4'], G: ['G4', 'D4', 'G4', 'B4'], D: ['A4', 'D4', 'F4', 'A4'], E: ['G4', 'E4', 'G4', 'B4'] };
roots.forEach((r, b) => {
  put(tube(hz(bass[r])), T(b, 0), 0.3, -0.1, 0.12); put(tube(hz(bass[r]) * 1.5), T(b, 4), 0.2, 0.1, 0.12);
  [0, 2, 3, 5, 6].forEach((e, k) => chord[r].forEach((n, i) => put(pluck(hz(n), 0.7, 0.5), T(b, e) + (k % 2 ? 3 - i : i) * 0.012, (k ? 0.062 : 0.085), -0.3 + i * 0.05, 0.2)));
  for (const e of [2, 6]) put(rattle(0.8), T(b, e), 0.05, 0.4, 0.1); if (b % 4 === 3) put(drum(147), T(b, 7), 0.1, 0.2, 0.1);
});
const recorder = `E5 2 G5 2 E5 1 D5 1 C5 2 | A4 2 C5 2 E5 4 | F5 2 E5 1 D5 1 C5 2 A4 2 | D5 5 - 3 | E5 2 G5 2 E5 1 D5 1 C5 2 | A4 2 C5 2 E5 4 | F5 1 E5 1 D5 2 A4 2 C5 2 | D5 3 B4 1 G4 2 - 2 |
- 8 | - 8 | - 8 | - 8 | A4 2 C5 2 F5 2 E5 2 | D5 2 E5 1 D5 1 B4 2 G4 2 | C5 5 - 3 | - 8`;
const glock = `- 8 | - 8 | - 8 | - 4 G5 1 B5 1 D6 2 | - 8 | - 8 | - 8 | - 6 G5 1 B5 1 |
C6 2 A5 1 C6 1 F5 2 A5 2 | B5 2 G5 1 B5 1 D6 4 | B5 2 G5 1 B5 1 E5 2 G5 2 | C6 2 B5 1 A5 1 E5 4 | - 8 | - 8 | - 4 E5 1 G5 1 C6 2 | - 2 G5 1 E5 1 C5 4`;
function play(tune, sound) { const bars = tune.split('|'); if (bars.length !== BARS) throw new Error('tune is ' + bars.length + ' bars'); bars.forEach((bar, b) => { const tk = bar.trim().split(/\s+/); let at = 0; for (let i = 0; i < tk.length; i += 2) { const d = +tk[i + 1]; if (tk[i] !== '-') sound(hz(tk[i]), b * 8 + at, d); at += d; } if (at !== 8) throw new Error('bar ' + (b + 1) + ' is ' + at + ' eighths'); }); }
play(recorder, (f, e, d) => put(flute(f, (step(e + d) - step(e)) * 0.85), step(e) + 0.008, 0.12, 0.12, 0.5)); play(glock, (f, e) => put(xylo(f, 0.8), step(e), 0.17, 0.3, 0.45));

/* open air between the houses: small stereo reverb, run twice so the loop has no seam */
function reverb(inp, combs, out) { const lines = combs.map(d => ({ b: new Float32Array(d), i: 0, lp: 0 })), ap = [347, 113].map(d => ({ b: new Float32Array(d), i: 0 }));
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < N; i++) { let s = 0; for (const c of lines) { const y = c.b[c.i]; c.lp += 0.4 * (y - c.lp); c.b[c.i] = inp[i] + c.lp * 0.72; c.i = (c.i + 1) % c.b.length; s += y; } s *= 0.25; for (const a of ap) { const y = a.b[a.i]; const v = s + y * 0.5; a.b[a.i] = v; s = y - v * 0.5; a.i = (a.i + 1) % a.b.length; } if (pass) out[i] += s * 0.65; } }
reverb(wetL, [1187, 1361, 1499, 1613], L); reverb(wetR, [1213, 1327, 1523, 1657], R);

/* breeze: very faint, slow soft noise, cross-faded so it wraps */
for (const ch of [L, R]) { const X = SR * 2, raw = new Float32Array(N + X); let a = 0, b = 0, c = 0; for (let i = 0; i < raw.length; i++) { const x = rnd() * 2 - 1; a += 0.05 * (x - a); b += 0.01 * (a - b); c += 0.1 * ((a - b) - c); raw[i] = c * (0.6 + 0.4 * Math.sin(TAU * i / SR * 0.11)); } for (let i = 0; i < N; i++) { const k = i < X ? i / X : 1; ch[i] += 0.05 * (raw[i] * Math.sqrt(k) + (i < X ? raw[N + i] * Math.sqrt(1 - k) : 0)); } }

export function render() {
  let pk = 0, sq = 0; for (let i = 0; i < N; i++) { pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])); sq += L[i] * L[i]; }
  const g = LOUD / Math.sqrt(sq / N), pre = Math.round(0.5 * SR), M = N + 2 * pre, out = [L, R].map(c => { const o = new Int16Array(M); for (let i = 0; i < M; i++) o[i] = Math.tanh(c[(i - pre + N) % N] * g) * 29000; return o; });
  return { sr: SR, chans: out, loopStart: 0.25, loop: N / SR, peak: pk, rms: Math.sqrt(sq / N) * g, bad: L.some(Number.isNaN) || R.some(Number.isNaN) };
}
