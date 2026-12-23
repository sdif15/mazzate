// Tornei tra amici: calendario, classifica e tabellone. Solo conti, niente rete e niente schermo.
// T = { v, tipo: 'girone' | 'elim', ritorno, vinti, fase: 'attesa' | 'gioco' | 'fine', capo, G: [{ id, nome, pg, ab }], M: [{ i, r, a, b, vin, s: [x, y], w }] }
// a, b e vin sono posizioni in G; -1 = non ancora noto; w = 1 deciso a tavolino
export const MAX = 16;
const mescola = (a, caso) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(caso() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** Tutti contro tutti: metodo del cerchio, così in ogni giornata ognuno gioca al massimo una volta. */
export function girone(n, ritorno = false) {
  const q = [...Array(n).keys()]; if (n % 2) q.push(-1); const k = q.length, M = []; let r = 0;
  for (let g = 0; g < k - 1; g++, r++) { for (let j = 0; j < k / 2; j++) { let a = q[j], b = q[k - 1 - j]; if (a < 0 || b < 0) continue; if ((g + j) % 2) [a, b] = [b, a]; M.push({ i: M.length, r, a, b, vin: -1, s: null, w: 0 }); } q.splice(1, 0, q.pop()); }
  if (ritorno) for (const m of M.slice()) M.push({ i: M.length, r: m.r + r, a: m.b, b: m.a, vin: -1, s: null, w: 0 }); return M;
}
/** Eliminazione diretta. Chi avanza senza giocare (numero dispari) entra al turno dopo. Il vincente di i va in `d`, nel posto `p`. */
export function tabellone(n) {
  let L = 1; while (L < n) L *= 2; const ordine = k => k === 1 ? [0] : ordine(k / 2).flatMap(x => [x, k - 1 - x]), posti = ordine(L).map(x => x < n ? x : -2), M = []; let turno = posti, r = 0, primi = []; // -2: posto vuoto
  while (turno.length > 1) { const dopo = [], fila = []; for (let j = 0; j < turno.length; j += 2) { const m = { i: M.length, r, a: r ? -1 : turno[j], b: r ? -1 : turno[j + 1], vin: -1, s: null, w: 0, d: -1, p: 0 }; M.push(m); fila.push(m); dopo.push(m); } if (r) primi.forEach((m, j) => { m.d = fila[j >> 1].i; m.p = j & 1; }); primi = fila; turno = dopo; r++; }
  for (const m of M) if (m.r === 0) { if (m.b === -2 && m.a >= 0) avanza(M, m, m.a, 1); else if (m.a === -2 && m.b >= 0) avanza(M, m, m.b, 1); } return M;
}
function avanza(M, m, chi, w = 0) { m.vin = chi; m.w = w; if (m.d >= 0) M[m.d][m.p ? 'b' : 'a'] = chi; }

export function comincia(T, caso = Math.random) { T.G = mescola(T.G, caso); T.M = T.tipo === 'elim' ? tabellone(T.G.length) : girone(T.G.length, T.ritorno); T.fase = 'gioco'; return T; }
export const finita = m => m.vin !== -1 || m.w === 2; // w = 2: annullata
const vera = m => m.a !== -2 && m.b !== -2;
/** Incontri che si possono giocare adesso: tutti e due i giocatori noti e senza altri incontri arretrati. */
export function pronti(T) { const occ = new Set(), o = []; if (T.fase !== 'gioco') return o; for (const m of T.M) { if (finita(m) || !vera(m)) continue; const { a, b } = m; if (a >= 0 && b >= 0 && !occ.has(a) && !occ.has(b)) o.push(m); if (a >= 0) occ.add(a); if (b >= 0) occ.add(b); } return o; }
/** Segna un risultato. vin: posizione del vincitore, s: round vinti da a e da b. Restituisce true se cambia qualcosa. */
export function segna(T, i, vin, s = null, w = 0) {
  const m = T.M[i]; if (!m || finita(m) || T.fase !== 'gioco') return false; if (vin === -1) { if (w !== 2 || T.tipo === 'elim') return false; m.w = 2; } else { if (vin !== m.a && vin !== m.b) return false; m.s = s || (vin === m.a ? [T.vinti, 0] : [0, T.vinti]); avanza(T.M, m, vin, w); }
  if (T.M.every(x => finita(x) || !vera(x))) { if (!spareggio(T)) T.fase = 'fine'; } return true;
}
/* girone finito con due o più primi alla pari in tutto: si giocano il titolo fra loro */
function spareggio(T) {
  if (T.tipo !== 'girone' || T.M.some(m => m.sp)) return false; const R = classifica(T), u = R[0], pari = R.filter(x => x.pt === u.pt && x.rf === u.rf && x.rs === u.rs); if (pari.length < 2 || pari.length === 2 && diretti(T, pari[0], pari[1])) return false; if (!u.g) return false;
  const da = T.M.length, r0 = turni(T), pos = x => x < 0 ? x : pari[x].k; for (const m of tabellone(pari.length)) T.M.push({ ...m, i: m.i + da, r: m.r + r0, a: pos(m.a), b: pos(m.b), vin: pos(m.vin), d: m.d < 0 ? -1 : m.d + da, sp: 1 }); return true;
}
const diretti = (T, x, y) => T.M.reduce((t, m) => t + (!m.sp && (m.a === x.k && m.b === y.k || m.a === y.k && m.b === x.k) ? (m.vin === x.k ? 1 : m.vin === y.k ? -1 : 0) : 0), 0);
/** Classifica del girone: 3 punti a vittoria; a pari punti differenza round, scontri diretti, round vinti. */
export function classifica(T) {
  const R = T.G.map((g, k) => ({ k, g: 0, v: 0, p: 0, rf: 0, rs: 0, pt: 0 })); for (const m of T.M) { if (m.vin < 0 || !m.s || m.sp) continue; const A = R[m.a], B = R[m.b]; A.g++; B.g++; A.rf += m.s[0]; A.rs += m.s[1]; B.rf += m.s[1]; B.rs += m.s[0]; const W = R[m.vin], L = m.vin === m.a ? B : A; W.v++; W.pt += 3; L.p++; }
  return R.sort((x, y) => y.pt - x.pt || (y.rf - y.rs) - (x.rf - x.rs) || diretti(T, y, x) || y.rf - x.rf || x.k - y.k);
}
export const turni = T => Math.max(0, ...T.M.map(m => m.r)) + 1;
export function nomeTurno(T, r) { if (T.tipo !== 'elim') return T.M.some(m => m.r === r && m.sp) ? 'Spareggio' : 'Giornata ' + (r + 1); const m = turni(T) - r; return m === 1 ? 'Finale' : m === 2 ? 'Semifinali' : m === 3 ? 'Quarti' : m === 4 ? 'Ottavi' : 'Turno ' + (r + 1); }
export function campione(T) { if (T.fase !== 'fine') return -1; const u = T.M[T.M.length - 1]; return T.tipo === 'elim' || u && u.sp ? u.vin : classifica(T)[0].k; }
/** Controlla un torneo arrivato dalla rete: se qualcosa non torna, null. */
export function valido(T) {
  if (!T || typeof T !== 'object' || !Number.isInteger(T.v) || !['girone', 'elim'].includes(T.tipo) || !['attesa', 'gioco', 'fine'].includes(T.fase) || !Array.isArray(T.G) || T.G.length > MAX || !Array.isArray(T.M) || T.M.length > 260) return null; const n = T.G.length, idx = x => Number.isInteger(x) && x >= -2 && x < n;
  if (T.M.some((m, i) => !m || m.i !== i || !idx(m.a) || !idx(m.b) || !idx(m.vin) || m.s && (!Array.isArray(m.s) || m.s.length !== 2 || m.s.some(x => !Number.isInteger(x) || x < 0 || x > 9)))) return null;
  return { v: T.v, tipo: T.tipo, ritorno: !!T.ritorno, vinti: Math.min(3, Math.max(1, T.vinti | 0)), fase: T.fase, capo: String(T.capo || '').slice(0, 12), n: T.n | 0, G: T.G.map(g => ({ id: String(g.id).slice(0, 12), nome: String(g.nome || 'Amico').slice(0, 14), pg: String(g.pg || '').slice(0, 14), ab: g.ab ? 1 : 0 })), M: T.M.map((m, i) => ({ i, r: m.r | 0, a: m.a, b: m.b, vin: m.vin, s: m.s || null, w: m.w | 0, ...(m.sp ? { sp: 1 } : {}), ...(T.tipo === 'elim' || m.sp ? { d: Number.isInteger(m.d) && m.d < T.M.length ? m.d : -1, p: m.p ? 1 : 0 } : {}) })) };
}
