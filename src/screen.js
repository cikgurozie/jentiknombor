/* screen.js: butang skrin penuh, dan butang Back telefon.
   screenButton((tap) => button, { big, small })  membuat butang skrin penuh; gambarnya bertukar sendiri. */
import { backButton, smallScreen } from './back.js';

const O = 'fill="none" stroke-linecap="round" stroke-linejoin="round"', arrows = (d) => `<path d="${d}" ${O} stroke="#3a2413" stroke-width="19"/><path d="${d}" ${O} stroke="#fffaf0" stroke-width="9"/>`;
const pic = (d) => `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="5" y="9" width="90" height="82" rx="15" fill="#4fa3c7" stroke="#3a2413" stroke-width="6"/>${arrows(d)}</svg>`;
const GROW = pic('M46 54 L24 75 M24 57 V75 H43 M54 46 L76 25 M57 25 H76 V43'), SHRINK = pic('M22 77 L43 57 M25 57 H43 V75 M78 23 L57 43 M57 25 V43 H75');
let full = !!document.fullscreenElement, can = !!document.fullscreenEnabled, made = [];
const flip = () => { document.fullscreenElement ? smallScreen() : document.documentElement.requestFullscreen().catch(() => {}); };
function paint() {
  made = made.filter(m => m.fresh || m.b.isConnected);
  for (const m of made) { const word = full ? m.small : m.big, i = m.b.querySelector('i'); if (i) i.innerHTML = full ? SHRINK : GROW; m.b.setAttribute('aria-label', word.replace(/<[^>]+>/g, ' ')); m.b.hidden = !can; m.b.style.display = can ? '' : 'none'; if (m.names) { let c = m.b.querySelector('.' + m.names); if (!c) { c = document.createElement('span'); c.className = m.names; m.b.append(c); } c.innerHTML = word; } }
}
export function screenButton(make, { big = 'Full screen', small = 'Small screen', names = '' } = {}) { if (!can) return null; const m = { b: make(flip), big, small, names, fresh: true }; made.push(m); paint(); setTimeout(() => { m.fresh = false; }, 1000); return m.b; }
document.addEventListener('fullscreenchange', () => { full = !!document.fullscreenElement; paint(); });

/* ---- butang Back telefon: ia menekan butang kembali pada halaman itu (atas kiri). Halaman yang ada jalan balik lain menanda butangnya dengan data-back. ---- */
const onTitle = () => !!document.querySelector('.layer.title');
function pageBack() { const b = [...document.querySelectorAll('.layer [data-back]'), ...document.querySelectorAll('.layer .corner.l button')].find(x => x.getClientRects().length && !x.disabled); if (b) b.click(); }
backButton({ back: () => { if (!onTitle()) pageBack(); }, first: onTitle });
