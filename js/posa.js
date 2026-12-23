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
/* Un braccio o una gamba si muovono ad arco attorno alla spalla o all'anca, mai in linea retta attraverso il corpo:
   si interpolano direzione e lunghezza. Se le due direzioni sono opposte si passa davanti, come fa chiunque. */
function arco(o, i, ax, ay, az, bx, by, bz, t, cx = 0, cy = 0, cz = 0, fx = 0) {
  const la = hypot(ax, ay, az), lb = hypot(bx, by, bz), dritto = () => { o[i] = cx + ax + (bx - ax) * t; o[i + 1] = cy + ay + (by - ay) * t; o[i + 2] = cz + az + (bz - az) * t; }; if (la < .06 || lb < .06) return dritto();
  let c = (ax * bx + ay * by + az * bz) / (la * lb); if (c > .9998) return dritto();
  if (c < -.80) { let mx = ax / la + bx / lb + fx, my = ay / la + by / lb - .25, mz = az / la + bz / lb + .8; const n = hypot(mx, my, mz), L = (la + lb) / 2 / n; mx *= L; my *= L; mz *= L; return t < .5 ? arco(o, i, ax, ay, az, mx, my, mz, t * 2, cx, cy, cz, fx) : arco(o, i, mx, my, mz, bx, by, bz, t * 2 - 1, cx, cy, cz, fx); }
  const w = Math.acos(max(-1, min(1, c))), s = sin(w), p = sin((1 - t) * w) / s / la, q = sin(t * w) / s / lb, l = la + (lb - la) * t; o[i] = cx + (ax * p + bx * q) * l; o[i + 1] = cy + (ay * p + by * q) * l; o[i + 2] = cz + (az * p + bz * q) * l;
}
export function mescola(a, b, t, o = new Float64Array(NP)) {
  if (t <= 0) { if (o !== a) o.set(a); return o; } if (t >= 1 && t < 1.0001) { if (o !== b) o.set(b); return o; }
  const A = o === a ? Float64Array.from(a) : a, B = o === b ? Float64Array.from(b) : b; for (let i = 0; i < NP; i++) o[i] = A[i] + (B[i] - A[i]) * t; for (let i = 6; i < 15; i++) { const d = B[i] - A[i]; if (d > 180 || d < -180) o[i] = A[i] + (d - 360 * Math.round(d / 360)) * t; } /* sempre dalla parte più corta */ if (t > 1) return o;
  arco(o, 15, A[15], A[16], A[17], B[15], B[16], B[17], t, 0, 0, 0, .35); arco(o, 18, A[18], A[19], A[20], B[18], B[19], B[20], t, 0, 0, 0, -.35);
  for (const [i, f] of [[21, .5], [24, -.5], [33, 0], [36, 0]]) arco(o, i, A[i], A[i + 1], A[i + 2], B[i], B[i + 1], B[i + 2], t, 0, 0, 0, f);
  for (const [i, x] of [[27, .1], [30, -.1]]) { const su = max(A[i + 1], B[i + 1], -A[i + 1], -B[i + 1]), basso = min(0, A[i + 1], B[i + 1]) - (min(A[i + 1], B[i + 1]) < -.02 ? 9 : 0); if (su < .06) continue; const w = min(1, (su - .06) / .12), l0 = o[i], l1 = o[i + 1], l2 = o[i + 2], ha = .99 + A[1], hb = .99 + B[1];
    arco(o, i, A[i] - x - A[0], A[i + 1] - ha, A[i + 2] - A[2], B[i] - x - B[0], B[i + 1] - hb, B[i + 2] - B[2], t, x + A[0] + (B[0] - A[0]) * t, ha + (hb - ha) * t, A[2] + (B[2] - A[2]) * t, 0); o[i] = l0 + (o[i] - l0) * w; o[i + 1] = max(basso, l1 + (o[i + 1] - l1) * w); o[i + 2] = l2 + (o[i + 2] - l2) * w; }
  return o;
}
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
const tr = A => [A[0], A[3], A[6], A[1], A[4], A[7], A[2], A[5], A[8]];
/* rotazione come asse e angolo, e ritorno */
const asse = A => { const c = max(-1, min(1, (A[0] + A[4] + A[8] - 1) / 2)), a = Math.acos(c); if (a < 1e-5) return [[0, 1, 0], 0]; if (a > 3.10) { const x = sqrt(max(0, (A[0] + 1) / 2)), y = sqrt(max(0, (A[4] + 1) / 2)), z = sqrt(max(0, (A[8] + 1) / 2)); return [un(x > y && x > z ? [x, A[1] < 0 ? -y : y, A[2] < 0 ? -z : z] : y > z ? [A[1] < 0 ? -x : x, y, A[5] < 0 ? -z : z] : [A[2] < 0 ? -x : x, A[5] < 0 ? -y : y, z]), a]; } return [un([A[7] - A[5], A[2] - A[6], A[3] - A[1]]), a]; };
const giro = (k, a) => { const c = cos(a), s = sin(a), t = 1 - c, [x, y, z] = k; return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c]; };
/* via di mezzo fra due rotazioni, giusta anche quando sono lontane */
const mezzo = (A, B, t) => { const [k, a] = asse(mul(B, tr(A))); return a < 1e-5 ? B : mul(giro(k, a * t), A); };
/* angolo con segno da a a b attorno all'asse k (tutti unitari) */
const angolo = (a, b, k) => Math.atan2(sc(cr(a, b), k), sc(a, b));
const morso = (x, a, b) => x < a ? a : x > b ? b : x;
/* come morso, ma per un angolo che gira in tondo: oltre il limite torna piano verso il centro, così passando dal lato opposto non c'è nessun salto */
const cerchio = (x, a, b) => { x -= 360 * Math.round(x / 360); const c = (a + b) / 2, op = c + 180; let y = x; if (y < c - 180) y += 360; if (y > op) y -= 360; if (y >= a && y <= b) return y; const larg = min(70, op - b); if (y > b) { const k = (y - b), m = op - b; return k < m - larg ? b : b + (c - b) * (k - (m - larg)) / larg; } const k = a - y, m = a - (c - 180); return k < m - larg ? a : a + (c - a) * (k - (m - larg)) / larg; };
/* Dove stanno di solito gomito e ginocchio, visti da petto e bacino, per ogni direzione della mano o del piede:
   l'ho imparato da 100 mila posizioni di persone vere (attrezzi/natura.py). q = 1 a sinistra, -1 a destra */
const NATURA = { gomito: [[.011, -.024, .498, .314, .253, .478, .761, .033, -.166, -.217, -.195, .134, -.495, .057, -.288, .123, -.202], [-.276, -.364, -.064, -.33, -.198, .257, -.375, .334, .362, -.026, .045, -.224, .148, .023, .073, -.129, .019], [-.049, -.34, .504, -.081, .56, -.274, .174, -.066, .245, -.539, .035, .109, -.378, -.328, -.232, .138, -.319]],
  ginocchio: [[.272, -.633, .141, -.263, -.284, .208, -.152, -.109, -.429, .4, .353, -.077, -.759, .053, .399, -.238, -.388], [.143, -.267, .155, .68, -.36, -.1, -.426, .12, -.182, .291, -.099, .152, -.278, .411, .027, .117, -.058], [-.057, .439, -.807, .107, .43, .298, .352, -.294, .04, -.32, .054, .014, .08, .174, -.105, -.081, .037]] };
const naturale = (M, d, q) => { const x = d[0] * q, y = d[1], z = d[2], v = [1, x, y, z, x * x, y * y, x * y, x * z, y * z, x * x * x, y * y * y, z * z * z, x * x * y, x * x * z, y * y * x, y * y * z, x * y * z], o = [0, 0, 0]; for (let i = 0; i < 3; i++) { const r = M[i]; let t = 0; for (let j = 0; j < 17; j++) t += r[j] * v[j]; o[i] = t; } o[0] *= q; return o; };
/** Limiti delle articolazioni, in gradi. Li ho presi dalle registrazioni di atleti veri, con poco margine. */
export const LIMITI = { gomito: [-60, 60], coscia: [-44, 44], piedeGinocchio: 34, caviglia: [-34, 62], tallone: 36, collo: 68, busto: [[-34, 62], [-52, 52], [-34, 34]], polso: 95 };

export class Scheletro {
  constructor(J) {
    this.J = J; this.o = OSSA.map(() => [0, 0, 0]); this.R = OSSA.map(() => [1, 0, 0, 0, 1, 0, 0, 0, 1]); this.brac = J.up + J.fo; this.gam = J.cos + J.sti; this.catena = null; this.riposo = OSSA.map(n => J[n]);
    const L = {}; for (const k of ['L', 'R']) { const c = un(meno(J['sti' + k], J['cos' + k])), s = un(meno(J['pie' + k], J['sti' + k])); L[k] = { a: J.dir[k], ae: [0, 0, -1], c, ce: orto([0, 0, 1], c), s, se: orto([0, 0, 1], s), kc: J['cos' + k][0] * 0 }; } this.L = L;
  }
  /** Calcola origine e rotazione di ogni osso nello spazio della figura (piedi a terra = y 0, davanti = +z).
      Ogni articolazione resta dentro i suoi limiti; `mis`, se c'è, raccoglie di quanto li avrebbe superati. */
  risolvi(p, mis = null, tempo = 0) {
    const { J, o, R, brac, gam, L } = this, s = J.s, LM = LIMITI, lim = (n, v, a, b) => { const w = morso(v, a, b); if (mis) mis[n] = max(mis[n] || 0, Math.abs(v - w)); return w; }, tondo = (n, v, a, b) => { const w = cerchio(v, a, b); if (mis) { v -= 360 * Math.round(v / 360); mis[n] = max(mis[n] || 0, Math.min(Math.abs(v - w), 360 - Math.abs(v - w))); } return w; };
    const gp = Math.abs(p[3] - 360 * Math.round(p[3] / 360)), gr = Math.abs(p[5] - 360 * Math.round(p[5] / 360)), aria = morso((max(gp, gr) - 18) / 22, 0, 1); // corpo sdraiato o a testa in giù: i piedi non poggiano
    // gomiti e ginocchia non possono girare all'improvviso: al massimo un tanto per fotogramma (solo quando si passa `tempo`)
    const frena = (k, a) => { const S = this.sw ||= {}, v = S[k]; if (tempo && v !== undefined) a = v + morso(a - v, -26 * tempo, 26 * tempo); S[k] = a; return a; };
    const G = eul(p[3] * D, p[4] * D, p[5] * D), P = eul(p[6] * D, p[7] * D, p[8] * D);
    let B = [p[0] * gam, J.bacino[1] + p[1] * gam, p[2] * gam]; const fe = {}, pit = { L: morso(p[39], -40, 88), R: morso(p[41], -40, 88) }, alt = x => (x > 0 ? sin(min(x * D, 1.4)) * .125 : -sin(x * D) * .02) * s;
    for (const [k, i] of [['L', 27], ['R', 30]]) fe[k] = [p[i] * gam, p[i + 1] * gam + J.cav + alt(pit[k]), p[i + 2] * gam];
    // se le gambe non arrivano a terra il bacino scende
    for (let n = 0; n < 2; n++) for (const [k, i] of [['L', 27], ['R', 30]]) { if (p[i + 1] > .05 || p[i + 1] < -.02 || aria > .5) continue; const h = piu(B, app(P, meno(J['cos' + k], J.bacino))), d = meno(fe[k], h), ori = hypot(d[0], d[2]), M = gam * .997; if (hypot(d[1], ori) > M && ori < M) { const giu = sqrt(M * M - ori * ori); if (-d[1] > giu) B = [B[0], B[1] - (-d[1] - giu), B[2]]; } }
    this.B = B;
    const [bp, by, br] = LM.busto, t0 = lim('busto', p[9], ...bp) * D, t1 = lim('busto', p[10], ...by) * D, t2 = lim('busto', p[11], ...br) * D;
    const T1 = mul(P, eul(t0 * .5, t1 * .45, t2 * .5)), T2 = mul(P, eul(t0, t1, t2)), T2t = tr(T2), Pt = tr(P); let H = eul(p[12] * D, p[13] * D, p[14] * D);
    { const [k, a] = asse(mul(H, T2t)), m = LM.collo * D; if (mis) mis.collo = max(mis.collo || 0, (a - m) / D); if (a > m) H = mul(giro(k, m), T2); }
    const set = (b, pos, rot) => { o[O[b]] = pos; R[O[b]] = rot; };
    set('bacino', B, P); const V = piu(B, app(P, meno(J.vita, J.bacino))); set('vita', V, T1); const C = piu(V, app(T1, meno(J.petto, J.vita))); set('petto', C, T2);
    const K = piu(C, app(T2, meno(J.collo, J.petto))), RK = mezzo(T2, H, .45); set('collo', K, RK); const E = piu(K, app(RK, meno(J.testa, J.collo))); set('testa', E, H); const sta = piu(E, app(H, meno(J.C, J.testa))); this.C = sta;
    for (const [k, i, ie, ig, q] of [['L', 15, 21, 43, 1], ['R', 18, 24, 44, -1]]) {
      const cl = piu(C, app(T2, meno(J['clav' + k], J.petto))), v = [p[i], p[i + 1], p[i + 2]], n = hypot(...v) || 1, S0 = piu(C, app(T2, meno(J['bra' + k], J.petto)));
      const av = .034 * s * max(0, n - .45) / .55, S = [S0[0] + v[0] / n * av, S0[1] + (v[1] / n) * av + max(0, v[1]) * .03 * s, S0[2] + v[2] / n * av];
      set('clav' + k, cl, mul(base(un(app(T2, meno(J['bra' + k], J['clav' + k]))), orto(app(T2, [0, 0, 1]), un(app(T2, meno(J['bra' + k], J['clav' + k])))), un(meno(S, cl)), orto(app(T2, [0, 0, 1]), un(meno(S, cl)))), T2));
      // il gomito gira attorno alla linea spalla-mano, ma solo quanto può farlo una spalla vera
      const dir = un(v), nat = orto(app(T2, naturale(NATURA.gomito, app(T2t, dir), q)), dir), vuole = orto([p[ie], p[ie + 1], p[ie + 2]], dir), fi = frena('b' + k, tondo('gomito', angolo(nat, vuole, dir) / D * q, ...LM.gomito)) * q * D, polo = ruotaAttorno(nat, dir, fi);
      let tar = piu(S, v, brac * min(1, .998 / n)); if (aria > 0) { const w = piu(B, app(G, meno(tar, B))); if (w[1] < .05) tar = piu(tar, app(tr(G), [0, 1, 0]), .05 - w[1]); }
      const [el, d, e] = this.due(S, tar, J.up, J.fo, polo);
      const N = cr(d, e), f = un(meno(this.fine, el)), ef = cr(N, f), roll = lim('polso', p[ig], -LM.polso, LM.polso) * D * q, m = L[k];
      set('bra' + k, S, base(m.a, m.ae, d, e)); set('ava' + k, el, base(m.a, m.ae, f, ruotaAttorno(ef, f, -roll * .5))); const RM = base(m.a, m.ae, f, ruotaAttorno(ef, f, -roll)); set('man' + k, this.fine, RM); set('pal' + k, this.fine, RM);
    }
    for (const [k, i, ik, ip, q] of [['L', 27, 33, 39, 1], ['R', 30, 36, 41, -1]]) {
      const A = piu(B, app(P, meno(J['cos' + k], J.bacino))), m = L[k], su = max(aria, p[i + 1] > .08 ? min(1, (p[i + 1] - .08) / .16) : 0); let yaw = p[ip + 1], polo = app(eul(0, p[7] * D * .55, 0), [p[ik], p[ik + 1], p[ik + 2]]), kn, d, e;
      // piede a terra: il ginocchio va dalla parte della punta
      if (su < 1) { const yk = Math.atan2(polo[0], polo[2]) / D; let dy = yk - yaw; dy -= 360 * Math.round(dy / 360); const w = tondo('ginocchio', dy, -LM.piedeGinocchio, LM.piedeGinocchio); const or = morso((hypot(polo[0], polo[2]) / (hypot(...polo) || 1) - .4) / .4, 0, 1); if (w !== dy) polo = app(eul(0, (w - dy) * D * (1 - su) * or, 0), polo); }
      const ax = un(meno(fe[k], A)), nat = orto(app(P, naturale(NATURA.ginocchio, app(Pt, ax), q)), ax); polo = ruotaAttorno(nat, ax, frena('g' + k, tondo('coscia', angolo(nat, orto(polo, ax), ax) / D * q, ...LM.coscia)) * q * D); [kn, d, e] = this.due(A, fe[k], J.cos, J.sti, polo);
      if (su < 1) { // caviglia: se la tibia pende troppo in avanti si alza il tallone, e la punta non si allontana dal ginocchio
        const fs = un(meno(this.fine, kn)), da = cr(cr(d, e), fs), yk = Math.atan2(da[0], da[2]) / D; let dy = yaw - yk; dy -= 360 * Math.round(dy / 360); { /* da: il davanti della tibia */ const w = cerchio(dy, -LM.piedeGinocchio - 6, LM.piedeGinocchio + 6), rit = (1 - su) * morso((hypot(da[0], da[2]) - .3) / .4, 0, 1); if (mis) mis.punta = max(mis.punta || 0, Math.abs(w - dy) * rit); yaw += (w - dy) * rit; }
        const t = meno(kn, this.fine), pende = Math.atan2(t[0] * sin(yaw * D) + t[2] * cos(yaw * D), max(.02, t[1])) / D, vuole = pende - LM.tallone; if (vuole > pit[k] && su < .3) { if (mis) mis.tallone = max(mis.tallone || 0, vuole - pit[k]); fe[k] = [fe[k][0], fe[k][1] + alt(min(80, vuole)) - alt(pit[k]), fe[k][2]]; pit[k] = min(80, vuole); [kn, d, e] = this.due(A, fe[k], J.cos, J.sti, polo); } }
      const N = cr(d, e), f = un(meno(this.fine, kn)); set('cos' + k, A, base(m.c, m.ce, d, e)); set('sti' + k, kn, base(m.s, m.se, f, cr(N, f)));
      const W = eul(pit[k] * D, yaw * D, 0), RS = R[O['sti' + k]], pa = su ? morso(p[ip], ...LM.caviglia) : 0; // piede a terra: piatto; in aria: segue la gamba
      set('pie' + k, this.fine, su ? mezzo(W, mul(RS, eul(pa * D, morso(p[ip + 1] * .2, -14, 14) * D, 0)), su) : W);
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
export const vec = { piu, meno, sc, cr, un, app, mul, eul, hypot, orto, base, tr, asse, giro, mezzo, ruotaAttorno };
