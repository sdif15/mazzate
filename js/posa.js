// Dalla posa alle ossa. Una posa è un elenco di 45 numeri (bacino, busto, testa, mani, piedi…);
// mani e piedi si danno come punti da raggiungere, e le braccia e le gambe si piegano da sole.
import { O, OSSA } from './corpo.js';
const D = Math.PI / 180, { sin, cos, sqrt, max, min, hypot } = Math;

/* campo: [inizio, quanti, valore di partenza] */
export const CAMPI = { b: [0, 3], g: [3, 3], r: [6, 3], t: [9, 3], h: [12, 3], ml: [15, 3], mr: [18, 3], el: [21, 3], er: [24, 3], fl: [27, 3], fr: [30, 3], kl: [33, 3], kr: [36, 3], pl: [39, 2], pr: [41, 2], gl: [43, 1], gr: [44, 1], ol: [45, 1], or: [46, 1] };
export const NP = 47;
const BASE = new Float64Array(NP); { const s = (k, v) => v.forEach((x, i) => { BASE[CAMPI[k][0] + i] = x; }); s('ml', [.1, -.98, 0]); s('mr', [-.1, -.98, 0]); s('el', [.35, -1, -.5]); s('er', [-.35, -1, -.5]); s('fl', [.11, 0, 0]); s('fr', [-.11, 0, 0]); s('kl', [.12, 0, 1]); s('kr', [-.12, 0, 1]); s('gl', [20]); s('gr', [20]); }
/** Unisce una posa parziale {b:[..],ml:[..]} a una di partenza. */
export function posa(p, base = BASE) { const o = Float64Array.from(base); for (const k in p) { const c = CAMPI[k]; if (!c) throw new Error('campo sconosciuto ' + k); const v = p[k]; if (typeof v === 'number') o[c[0]] = v; else for (let i = 0; i < v.length; i++) o[c[0] + i] = v[i]; } return o; }
export function mescola(a, b, t, o = new Float64Array(NP)) { for (let i = 0; i < NP; i++) o[i] = a[i] + (b[i] - a[i]) * t; return o; }
/** Specchia la posa: destra e sinistra si scambiano. */
export function specchia(p, o = new Float64Array(NP)) {
  const c = (a, b, n, seg) => { for (let i = 0; i < n; i++) { o[a + i] = p[b + i] * seg[i]; } }, X = [-1, 1, 1], R = [1, -1, -1];
  c(0, 0, 3, X); for (const k of [3, 6, 9, 12]) c(k, k, 3, R); for (const [a, b] of [[15, 18], [21, 24], [27, 30], [33, 36]]) { c(a, b, 3, X); c(b, a, 3, X); } c(39, 41, 2, [1, -1]); c(41, 39, 2, [1, -1]); o[43] = p[44]; o[44] = p[43]; o[45] = p[46]; o[46] = p[45]; return o;
}

/* matrici 3x3 per righe */
const eul = (p, y, r) => { const a = cos(y), b = sin(y), c = cos(p), d = sin(p), e = cos(r), f = sin(r); return [a * e + b * d * f, -a * f + b * d * e, b * c, c * f, c * e, -d, -b * e + a * d * f, b * f + a * d * e, a * c]; };
const mul = (A, B) => { const o = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]; return o; };
const app = (A, v) => [A[0] * v[0] + A[1] * v[1] + A[2] * v[2], A[3] * v[0] + A[4] * v[1] + A[5] * v[2], A[6] * v[0] + A[7] * v[1] + A[8] * v[2]];
const piu = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], meno = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], sc = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], un = a => { const n = hypot(a[0], a[1], a[2]) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
const orto = (e, d) => un(piu(e, d, -sc(e, d)));
/* rotazione che porta la coppia (d0,e0) sulla coppia (d,e) */
const base = (d0, e0, d, e) => { const n0 = cr(d0, e0), n = cr(d, e), o = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = d[i] * d0[j] + e[i] * e0[j] + n[i] * n0[j]; return o; };
const ruotaAttorno = (v, k, a) => { const c = cos(a), s = sin(a), x = cr(k, v), q = sc(k, v) * (1 - c); return [v[0] * c + x[0] * s + k[0] * q, v[1] * c + x[1] * s + k[1] * q, v[2] * c + x[2] * s + k[2] * q]; };
const mezzo = (A, B, t) => { // media di due rotazioni, buona per angoli piccoli
  const m = A.map((v, i) => v + (B[i] - v) * t), x = un([m[0], m[3], m[6]]); let y = orto([m[1], m[4], m[7]], x); const z = cr(x, y); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; };

export class Scheletro {
  constructor(J) {
    this.J = J; this.o = OSSA.map(() => [0, 0, 0]); this.R = OSSA.map(() => [1, 0, 0, 0, 1, 0, 0, 0, 1]); this.brac = J.up + J.fo; this.gam = J.cos + J.sti; this.catena = null; this.riposo = OSSA.map(n => J[n]);
    const L = {}; for (const k of ['L', 'R']) { const c = un(meno(J['sti' + k], J['cos' + k])), s = un(meno(J['pie' + k], J['sti' + k])); L[k] = { a: J.dir[k], ae: [0, 0, -1], c, ce: orto([0, 0, 1], c), s, se: orto([0, 0, 1], s), kc: J['cos' + k][0] * 0 }; } this.L = L;
  }
  /** Calcola origine e rotazione di ogni osso nello spazio della figura (piedi a terra = y 0, davanti = +z). */
  risolvi(p) {
    const { J, o, R, brac, gam, L } = this, s = J.s;
    const G = eul(p[3] * D, p[4] * D, p[5] * D), P = eul(p[6] * D, p[7] * D, p[8] * D);
    let B = [p[0] * gam, J.bacino[1] + p[1] * gam, p[2] * gam]; const fe = {};
    for (const [k, i, ip] of [['L', 27, 39], ['R', 30, 41]]) { const pit = p[ip] * D, lib = p[i + 1]; fe[k] = [p[i] * gam, lib * gam + J.cav + (pit > 0 ? sin(min(pit, 1.4)) * .125 * s : -sin(pit) * .02) - (lib < 0 ? 0 : 0), p[i + 2] * gam]; }
    // se le gambe non arrivano a terra il bacino scende
    for (let n = 0; n < 2; n++) for (const [k, i] of [['L', 27], ['R', 30]]) { if (p[i + 1] > .05) continue; const h = piu(B, app(P, meno(J['cos' + k], J.bacino))), d = meno(fe[k], h), ori = hypot(d[0], d[2]), M = gam * .997; if (hypot(d[1], ori) > M && ori < M) { const giu = sqrt(M * M - ori * ori); if (-d[1] > giu) B = [B[0], B[1] - (-d[1] - giu), B[2]]; } }
    this.B = B;
    const T1 = mul(P, eul(p[9] * D * .5, p[10] * D * .45, p[11] * D * .5)), T2 = mul(P, eul(p[9] * D, p[10] * D, p[11] * D)), H = eul(p[12] * D, p[13] * D, p[14] * D);
    const set = (b, pos, rot) => { o[O[b]] = pos; R[O[b]] = rot; };
    set('bacino', B, P); const V = piu(B, app(P, meno(J.vita, J.bacino))); set('vita', V, T1); const C = piu(V, app(T1, meno(J.petto, J.vita))); set('petto', C, T2);
    const K = piu(C, app(T2, meno(J.collo, J.petto))), RK = mezzo(T2, H, .45); set('collo', K, RK); const E = piu(K, app(RK, meno(J.testa, J.collo))); set('testa', E, H); const sta = piu(E, app(H, meno(J.C, J.testa))); this.C = sta;
    for (const [k, i, ie, ig, q] of [['L', 15, 21, 43, 1], ['R', 18, 24, 44, -1]]) {
      const cl = piu(C, app(T2, meno(J['clav' + k], J.petto))), v = [p[i], p[i + 1], p[i + 2]], n = hypot(...v) || 1, S0 = piu(C, app(T2, meno(J['bra' + k], J.petto)));
      const av = .034 * s * max(0, n - .45) / .55, S = [S0[0] + v[0] / n * av, S0[1] + (v[1] / n) * av + max(0, v[1]) * .03 * s, S0[2] + v[2] / n * av];
      set('clav' + k, cl, mul(base(un(app(T2, meno(J['bra' + k], J['clav' + k]))), orto(app(T2, [0, 0, 1]), un(app(T2, meno(J['bra' + k], J['clav' + k])))), un(meno(S, cl)), orto(app(T2, [0, 0, 1]), un(meno(S, cl)))), T2));
      const tar = piu(S, v, brac * min(1, .998 / n)), [el, d, e] = this.due(S, tar, J.up, J.fo, [p[ie], p[ie + 1], p[ie + 2]]);
      const N = cr(d, e), f = un(meno(this.fine, el)), ef = cr(N, f), roll = p[ig] * D * q, m = L[k];
      set('bra' + k, S, base(m.a, m.ae, d, e)); set('ava' + k, el, base(m.a, m.ae, f, ruotaAttorno(ef, f, -roll * .5))); const RM = base(m.a, m.ae, f, ruotaAttorno(ef, f, -roll)); set('man' + k, this.fine, RM); set('pal' + k, this.fine, RM);
    }
    for (const [k, i, ik, ip] of [['L', 27, 33, 39], ['R', 30, 36, 41]]) {
      const A = piu(B, app(P, meno(J['cos' + k], J.bacino))), [kn, d, e] = this.due(A, fe[k], J.cos, J.sti, app(eul(0, p[7] * D * .55, 0), [p[ik], p[ik + 1], p[ik + 2]])), m = L[k], N = cr(d, e), f = un(meno(this.fine, kn));
      set('cos' + k, A, base(m.c, m.ce, d, e)); set('sti' + k, kn, base(m.s, m.se, f, cr(N, f)));
      const su = p[i + 1] > .10 ? min(1, (p[i + 1] - .10) / .15) : 0, W = eul(p[ip] * D, p[ip + 1] * D, 0), RS = R[O['sti' + k]]; // piede a terra: piatto; in aria: segue la gamba
      set('pie' + k, this.fine, su ? mezzo(W, mul(RS, eul(p[ip] * D, p[ip + 1] * D * .2, 0)), su) : W);
    }
    // rotazione di tutto il corpo attorno al bacino
    if (p[3] || p[4] || p[5]) { for (let b = 0; b < OSSA.length; b++) { o[b] = piu(B, app(G, meno(o[b], B))); R[b] = mul(G, R[b]); } this.C = piu(B, app(G, meno(this.C, B))); }
    for (const c of ['cap1', 'cap2', 'cap3']) { const t = O.testa; o[O[c]] = piu(o[t], app(R[t], meno(J[c], J.testa))); R[O[c]] = R[t]; }
    this.p = p; return this;
  }
  /* piega in due: restituisce ginocchio/gomito, direzione del primo osso e verso della piega; `fine` è dove arriva davvero */
  due(A, Tt, a, b, polo) {
    const v = meno(Tt, A); let l = hypot(...v) || 1e-4; const d = [v[0] / l, v[1] / l, v[2] / l]; l = min(l, (a + b) * .9985); l = max(l, Math.abs(a - b) * 1.05 + .01); this.fine = piu(A, d, l);
    const ca = min(1, max(-1, (a * a + l * l - b * b) / (2 * a * l))), sa = sqrt(1 - ca * ca), e = orto(polo, d), el = [A[0] + d[0] * a * ca + e[0] * a * sa, A[1] + d[1] * a * ca + e[1] * a * sa, A[2] + d[2] * a * ca + e[2] * a * sa], d1 = un(meno(el, A)); return [el, d1, orto(e, d1)];
  }
  /** Scrive le matrici per la pelle. ol/or: 0 pugno, 1 mano aperta. */
  scrivi(ossa) {
    const { o, R, riposo } = this, p = this.p;
    for (let b = 0; b < OSSA.length; b++) { const m = ossa[b].elements, r = R[b], c = riposo[b], q = o[b]; let k = 1; if (b === O.manL) k = p[45] > .5 ? 0 : 1; else if (b === O.palL) k = p[45] > .5 ? 1 : 0; else if (b === O.manR) k = p[46] > .5 ? 0 : 1; else if (b === O.palR) k = p[46] > .5 ? 1 : 0;
      m[0] = r[0] * k; m[1] = r[3] * k; m[2] = r[6] * k; m[3] = 0; m[4] = r[1] * k; m[5] = r[4] * k; m[6] = r[7] * k; m[7] = 0; m[8] = r[2] * k; m[9] = r[5] * k; m[10] = r[8] * k; m[11] = 0;
      m[12] = q[0] - (r[0] * c[0] + r[1] * c[1] + r[2] * c[2]) * k; m[13] = q[1] - (r[3] * c[0] + r[4] * c[1] + r[5] * c[2]) * k; m[14] = q[2] - (r[6] * c[0] + r[7] * c[1] + r[8] * c[2]) * k; m[15] = 1; }
  }
}
export const vec = { piu, meno, sc, cr, un, app, mul, eul, hypot, orto, base };
