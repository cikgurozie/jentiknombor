/* sums.js — soalan tambah. A dan B 0 hingga 9; kosong = tempat kosong: 0 (A), 1 (B), 2 (C) */
export const LEVELS = [{ max: 5, any: false }, { max: 9, any: false }, { max: 9, any: true }, { max: 18, any: true }];
const pick = (n) => Math.floor(Math.random() * n);
export function makeSum(level, used = []) {
  const { max, any } = LEVELS[level], list = []; for (let a = 0; a <= 9; a++) for (let b = 0; b <= 9; b++) if (a + b <= max && a + b > 0 && (max < 18 || a + b > 5) && !used.includes(`${a}+${b}`)) list.push([a, b]);
  let [a, b] = list[pick(list.length)]; if (a * b === 0 && Math.random() < 0.6) [a, b] = list[pick(list.length)]; /* sifar keluar, tetapi tidak selalu */
  const parts = [a, b, a + b], blank = any ? pick(3) : 2, answer = parts[blank], top = blank === 2 ? max : 9, near = []; for (let d = 1; d <= 18; d++) for (const v of [answer - d, answer + d]) if (v >= 0 && v <= top) near.push(v);
  /* dua jawapan salah: nombor yang dekat, supaya murid mesti mengira */
  const wrong = []; while (wrong.length < 2) { const v = near.splice(pick(Math.min(4, near.length)), 1)[0]; if (!wrong.includes(v)) wrong.push(v); }
  const choices = [answer, ...wrong].map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]); return { parts, blank, answer, choices, key: `${a}+${b}` };
}
