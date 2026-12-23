/* build.mjs — `npm run build`. Muzik dibungkus dalam sounds.js. Tambah `-- --audio` bila muzik berubah. */
import esbuild from 'esbuild'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import lame from '@breezystack/lamejs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), at = (...p) => path.join(root, ...p);
function mp3(chans, sr, kbps) { const enc = new lame.Mp3Encoder(chans.length, sr, kbps), out = []; for (let i = 0; i < chans[0].length; i += 1152) { const b = enc.encodeBuffer(...chans.map(c => c.subarray(i, i + 1152))); if (b.length) out.push(Buffer.from(b)); } const e = enc.flush(); if (e.length) out.push(Buffer.from(e)); return Buffer.concat(out); }
if (process.argv.includes('--audio') || !fs.existsSync(at('sounds.js'))) { const m = (await import('./music.mjs')).render(); if (m.bad) throw new Error('music has NaN'); fs.writeFileSync(at('sounds.js'), 'window.JN_SOUNDS=' + JSON.stringify({ music: { d: mp3(m.chans, m.sr, 96).toString('base64'), start: m.loopStart, len: m.loop } }) + ';'); console.log('music', m.loop.toFixed(1) + ' s', 'rms', m.rms.toFixed(3)); }
/* semua tulisan guna Readable, huruf yang dibungkus sekali (dibuat daripada Azim) */
const font = (w) => fs.readFileSync(at('tools/fonts', `Readable-${w}.ttf`)).toString('base64');
fs.writeFileSync(at('style.css'), [[400, 'Regular'], [700, 'Bold']].map(([n, w]) => `@font-face{font-family:Readable;font-weight:${n};src:url(data:font/ttf;base64,${font(w)}) format("truetype")}`).join('\n') + '\n' + fs.readFileSync(at('src/style.css'), 'utf8'));
const VERSION = /-v(\d+)'/.exec(fs.readFileSync(at('sw.js'), 'utf8'))[1]; /* one number for both: change it in sw.js, then build */
await esbuild.build({ entryPoints: [at('src/main.js')], define: { VERSION }, bundle: true, minify: true, format: 'iife', target: 'es2020', outfile: at('game.js'), legalComments: 'none' });
console.log('version', VERSION, 'game.js', (fs.statSync(at('game.js')).size / 1024 | 0) + ' KB');
