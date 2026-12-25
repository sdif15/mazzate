// Comandi: tastiera, pad e schermo. Restituisce sinistra/destra; `relativi` li traduce in avanti/indietro.
import { I } from './sim.js';
export const R = { SX: 2048, DX: 4096 }; // sinistra e destra assolute
export const relativi = (b, lato) => (b & ~(R.SX | R.DX)) | (b & R.DX ? (lato ? I.IN : I.AV) : 0) | (b & R.SX ? (lato ? I.AV : I.IN) : 0);
const TASTI = { KeyA: R.SX, KeyD: R.DX, KeyW: I.SU, KeyS: I.GIU, ArrowLeft: R.SX, ArrowRight: R.DX, ArrowUp: I.SU, ArrowDown: I.GIU, KeyU: I.P1, KeyI: I.P2, KeyJ: I.C1, KeyK: I.C2, KeyO: I.PR, KeyL: I.ST, KeyP: I.FU, Space: I.FU, KeyH: I.PY };
// `lampi`: tasti toccati e già lasciati prima che il gioco li leggesse. Valgono comunque per un fotogramma, così un tocco veloce non si perde mai
const giu = new Set(), lampi = new Set(); addEventListener('keydown', e => { if (e.target.closest && e.target.closest('input')) return; if (!e.repeat) lampi.add(e.code); giu.add(e.code); if (/Arrow|Space/.test(e.code)) e.preventDefault(); }); addEventListener('keyup', e => giu.delete(e.code)); addEventListener('blur', () => { giu.clear(); lampi.clear(); });
export const tasto = c => giu.has(c);
const premuto = k => { const v = giu.has(k) || lampi.has(k); lampi.delete(k); return v; };
function tastiera() { let b = 0; for (const k in TASTI) if (premuto(k)) b |= TASTI[k]; return b; }
function pad() { const g = (navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : [])[0]; if (!g) return 0; let b = 0; const [x, y] = g.axes, P = n => g.buttons[n] && g.buttons[n].pressed; if (x < -.45 || P(14)) b |= R.SX; if (x > .45 || P(15)) b |= R.DX; if (y < -.5 || P(12)) b |= I.SU; if (y > .5 || P(13)) b |= I.GIU; if (P(2)) b |= I.P1; if (P(3)) b |= I.P2; if (P(0)) b |= I.C1; if (P(1)) b |= I.C2; if (P(4)) b |= I.PR; if (P(5)) b |= I.ST; if (P(7)) b |= I.FU; if (P(6)) b |= I.PY; return b; }
export const conPad = () => !!navigator.getGamepads && [...navigator.getGamepads()].some(Boolean);
export const padStart = () => { const g = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : []; return g.some(p => p.buttons[9] && p.buttons[9].pressed); };

/* ---------- schermo ---------- */
export const tocco = { b: 0, lampo: 0, ld: 0, attivo: false, dir: 0 }, DIRE = R.SX | R.DX | I.SU | I.GIU;
/* il tocco vale con la direzione che aveva la leva in quel momento, anche se nel frattempo è stata lasciata */
const dito = () => { if (tocco.stacca) { tocco.stacca = 0; return tocco.b & ~I.PY; } if (!tocco.lampo) return tocco.b; const b = (tocco.b & ~DIRE) | tocco.lampo | tocco.ld; tocco.lampo = 0; return b; }, segna = b => { tocco.lampo |= b; tocco.ld = tocco.dir; };
export function montaTocco(radice, opz) {
  const leva = radice.querySelector('.leva'), pomo = leva.querySelector('i'), zona = radice.querySelector('.zona'), bott = [...radice.querySelectorAll('[data-b]')]; const dita = new Map(); let lev = null;
  const dirDa = (x, y) => { const d = Math.hypot(x, y); if (d < 13) return 0; const a = Math.atan2(y, x) * 180 / Math.PI, s = 27; let b = 0; if (Math.abs(a) < 90 - s) b |= R.DX; if (Math.abs(a) > 90 + s) b |= R.SX; if (a > s && a < 180 - s) b |= I.GIU; if (a < -s && a > -180 + s) b |= I.SU; return b; };
  const muovi = e => { const dx = e.clientX - lev.x, dy = e.clientY - lev.y, d = Math.hypot(dx, dy), m = lev.r, k = d > m ? m / d : 1; if (d > m * 1.35) { lev.x += dx * (1 - m * 1.35 / d); lev.y += dy * (1 - m * 1.35 / d); } pomo.style.transform = `translate(${dx * k}px,${dy * k}px)`; tocco.dir = dirDa(dx, dy); agg(); };
  const bp = radice.querySelector('.bp'), rombo = radice.querySelector('.rombo');
  /* Due tasti vicini si premono insieme con due dita, oppure con un dito solo in mezzo ai due: pugno e calcio fanno la presa, i due pugni il colpo stella */
  const coppie = new Set([I.P1 | I.C1, I.P2 | I.C2, I.P1 | I.P2]);
  const sotto = (e, giu) => { if (bp && !bp.hidden) { if (giu) return 0; /* un dito già appoggiato non fa partire il parry da solo */ const r = rombo.getBoundingClientRect(); if (e.clientX > r.left - 50 && e.clientY > r.top - 40) return I.PY; } const v = []; for (const q of bott) { if (q.hidden) continue; const r = q.getBoundingClientRect(), k = r.width / 88; v.push([(Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) - r.width / 2) / k, +q.dataset.b]); } v.sort((a, b) => a[0] - b[0]); if (!v.length || v[0][0] > 28) return 0; const [a, b] = v, due = b && a[0] > -10 && b[0] < 27 && coppie.has(a[1] | b[1]) ? a[1] | b[1] : 0; return due && (!giu || giu.b === due || performance.now() - giu.t < 140) ? due : a[1]; };
  // un dito che scivola da un tasto all'altro passa in mezzo ma non li preme insieme, a meno che non sia appena sceso
  const agg = () => { let b = tocco.dir; for (const v of dita.values()) b |= v.b; tocco.b = b; for (const q of bott) q.classList.toggle('giu', !!(b & +q.dataset.b)); };
  radice.addEventListener('pointerdown', e => { if (e.target.closest('.fuori')) return; e.preventDefault(); tocco.attivo = true; const b = sotto(e); if (b) { if (b === I.PY && tocco.b & I.PY) { for (const q of dita.values()) if (q.b === I.PY) { q.b = 0; q.fermo = 1; } tocco.stacca = 1; } /* un altro dito era già lì: questo è un tocco nuovo */ dita.set(e.pointerId, { b, t: performance.now() }); segna(b); if (opz.vibra && navigator.vibrate) navigator.vibrate(8); } else if (!lev && e.clientX < innerWidth * .5) { const r = leva.getBoundingClientRect(), fissa = opz.leva === 'fissa'; lev = { id: e.pointerId, x: fissa ? r.left + r.width / 2 : e.clientX, y: fissa ? r.top + r.height / 2 : e.clientY, r: r.width * .36 }; if (!fissa) { leva.style.transform = `translate(${e.clientX - r.left - r.width / 2}px,${e.clientY - r.top - r.height / 2}px)`; } leva.classList.add('on'); muovi(e); } try { radice.setPointerCapture(e.pointerId); } catch (x) { /* dito già perso */ } agg(); }, { passive: false });
  radice.addEventListener('pointermove', e => { if (lev && e.pointerId === lev.id) muovi(e); else if (dita.has(e.pointerId)) { const q = dita.get(e.pointerId); if (q.b === I.PY || q.fermo) return; /* il dito del parry non diventa un pugno quando il pulsante sparisce */ const b = sotto(e, q); if (b && b !== q.b) { q.b = b; segna(b); agg(); } } });
  const su = e => { if (lev && e.pointerId === lev.id) { lev = null; tocco.dir = 0; pomo.style.transform = ''; leva.style.transform = ''; leva.classList.remove('on'); } dita.delete(e.pointerId); agg(); }; radice.addEventListener('pointerup', su); radice.addEventListener('pointercancel', su); radice.addEventListener('contextmenu', e => e.preventDefault());
  let verso = innerWidth > innerHeight; addEventListener('resize', () => { const v = innerWidth > innerHeight; if (v !== verso) { verso = v; radice.azzera(); } });
  radice.azzera = () => { dita.clear(); lev = null; tocco.dir = 0; tocco.b = 0; tocco.lampo = 0; lampi.clear(); pomo.style.transform = ''; leva.style.transform = ''; bott.forEach(q => q.classList.remove('giu')); };
}
/** i comandi di chi gioca su questo dispositivo: tastiera, pad e schermo insieme */
export const leggi = () => tastiera() | pad() | dito();
