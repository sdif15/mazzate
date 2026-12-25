// Testa, capelli e occhiali in stile cartone. Unità in metri per una testa di scala 1, origine al centro della testa, viso verso +z.
// Forme piene e pulite: la testa è un uovo morbido, i capelli sono una massa unica con il bordo netto, più qualche ciocca grande.
import { Forma, smin, smax, mix, clamp, passo } from './forma.js';
import { TAGLIA } from './accessori.js';
const { abs, sin, cos, exp, hypot, atan2, sqrt, min, max, PI } = Math;
const caso = i => { const x = sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const norma = v => { const l = hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, croce = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], piu = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const spezzata = (t, v) => { if (v <= t[0][0]) return t[0][1]; for (let i = 1; i < t.length; i++) if (v < t[i][0]) { const [a, p] = t[i - 1], [b, q] = t[i], u = (v - a) / (b - a); return p + (q - p) * u * u * (3 - 2 * u); } return t[t.length - 1][1]; };

/** Dove stanno occhi, naso e bocca: le usano sia la scultura sia il disegno del viso. */
export function misure(P) {
  const v = P.viso, X = P.tratti || {}, f = P.s === 'f', L = .4 + .6 * v.l, lu = (v.lu ?? 1) - 1, oc = .35 + .65 * (v.oc ?? 1), O = X.occhio || {};
  return { L, ex: .0365 * L * (X.distanza || 1), ey: -.0050 + (X.occhiY || 0), ew: (f ? .0178 : .0162) * oc * (O.w || 1), eh: (f ? .0218 : .0192) * oc * (O.h || 1), Yn: -.0285 * (.5 + .5 * (X.nasoL || 1)), Yb: -.0570 - lu * .05 + (X.boccaY || 0), Ym: -.0980 - lu * .12 };
}

export function formaTesta(P) {
  const v = P.viso, X = P.tratti || {}, f = P.s === 'f', Q = misure(P), { L, Yn, Yb, Ym } = Q, G = (v.g ?? .4) - .4, m = v.m, n = v.n, me = X.mento || 1;
  const t0 = new Forma(.046), t = { d: (x, y, z) => t0.d(x, y - .0300 * passo(.052, -.030, z) * passo(-.004, -.080, y), z) }; // la mandibola sale verso l'orecchio
  t0.ell([0, .024, -.012], [.0890 * L, .0930, .0930]).ell([0, -.018, .010], [(f ? .0765 : .0780) * v.l * (.75 + .25 * m), .0600, .0690])
    .ell([0, Ym + .0310, .0300], [(f ? .0330 : .0420) * v.l * m * me, .0310, .0400], .054);
  for (const q of [1, -1]) { if (!f) t0.palla([q * .0420 * v.l * m, Ym + .0400, .0140], .0150, .045); if (G > 0) t0.ell([q * .042 * v.l, -.044, .032], [.024 + G * .040, .025 + G * .026, .028 + G * .020], .040); }
  const davanti = (x, y) => { let z = .17; for (let i = 0; i < 40; i++) { const d = t.d(x, y, z); if (d < 1e-4) break; z -= d * .95; if (z < -.1) break; } return z; };
  const zr = davanti(0, .004), zn = davanti(0, Yn), zo = davanti(Q.ex, Q.ey), na = new Forma(.012), pu = (X.punta || 1) * (.55 + .45 * n);
  na.cap([0, .004, zr - .0060], [0, Yn + .006, zn + .0010], .0060, .0078 * (.5 + .5 * n)).ell([0, Yn, zn + .0050 * (X.sporge || 1)], [.0112 * pu, .0092 * pu, .0098 * pu], .010);
  const scoperte = !(P.stile === 'lunghi' && !(P.taglio || {}).dietro), ax0 = .0880 * L;
  const orecchio = (ax, y, z) => { const a = ax - ax0 - .0050, b = y + .008, c = z + .010, A = a * .90 + c * .42, C = c * .90 - a * .42, k = hypot(A / .0090, b / .0235, C / .0165), e = (k - 1) * .0090, i = (hypot((A - .0085) / .0060, (b - .001) / .0140, (C - .001) / .0088) - 1) * .0060; return smax(e, -i, .005); };
  const d = (x, y, z) => { let D = t.d(x, y, z); if (z > .03 && D < .04) D = smin(D, na.d(x, y, z), .0085); if (scoperte && abs(x) > .06 && D < .05) D = smin(D, orecchio(abs(x), y, z), .005); return D; };
  return { d, cranio: t, davanti, zr, zn, zo, ...Q, ax0, scoperte };
}

/* ---------- ciocche: nastri a sezione ovale lungo una curva ---------- */
export class Ciocche {
  constructor(seme = 1) { this.pos = []; this.nor = []; this.uv = []; this.tg = []; this.ao = []; this.tn = []; this.idx = []; this.n = seme; }
  /** pts: punti della curva · w: mezza larghezza · h: mezzo spessore · o: { tip 0 a punta - 1 tagliata, seg, giro lati, ao, tn, nf normale verso l'esterno, tondo } */
  add(pts, w, h, o = {}) {
    const id = this.n++, n = pts.length, P = i => pts[i < 0 ? 0 : i >= n ? n - 1 : i]; let len = 0; for (let i = 1; i < n; i++) len += hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
    const S = this.leggero ? clamp(Math.ceil(len / .035), 4, 9) : o.seg || clamp(Math.ceil(len / .0115), 5, 30), R = this.leggero ? 4 : o.giro || 8, base = this.pos.length / 3, tip = o.tip ?? .12, rad = o.rad ?? .62, fu = o.tn ?? caso(id * 3.1), Q = [];
    for (let s = 0; s <= S; s++) { const u = s / S * (n - 1), i = Math.min(n - 2, Math.floor(u)), t = u - i, a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2); Q.push([0, 1, 2].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t))); }
    let l = 0; for (let s = 0; s <= S; s++) {
      const u = s / S, p = Q[s], T = norma(piu(Q[Math.min(S, s + 1)], Q[Math.max(0, s - 1)], -1)); if (s) l += hypot(...piu(p, Q[s - 1], -1));
      let N = o.nf ? o.nf(p, u) : p[1] > -.03 ? norma([p[0], p[1] - clamp(p[1], -.03, .045), p[2] + .014]) : norma([p[0], 0, p[2] + .024]); N = norma(piu(N, T, -punto(N, T))); const B = croce(T, N), pr = mix(rad, 1, passo(0, .22, u)) * (1 - (1 - tip) * passo(o.da ?? .55, 1, u)), W = w * pr, H = h * mix(.8, 1, passo(0, .2, u)) * (1 - .55 * passo(.7, 1, u));
      for (let r = 0; r < R; r++) { const a = r / R * 2 * PI, ca = cos(a), sa = sin(a); this.pos.push(p[0] + B[0] * ca * W + N[0] * sa * H, p[1] + B[1] * ca * W + N[1] * sa * H, p[2] + B[2] * ca * W + N[2] * sa * H);
        const nn = norma([0, 1, 2].map(k => B[k] * ca / W + N[k] * sa / H)), z = o.tondo ? nn : norma(sa > -.05 ? piu(nn, N, o.massa ?? .55) : nn); this.nor.push(...z); this.uv.push(id * 1.37 + ca * w / .0085, l * 10); this.tg.push(...T); this.ao.push((o.ao ?? 1) * (o.tondo ? 1 : mix(o.ab ?? .50, 1, passo(-.6, .5, sa)) * mix(o.ar ?? .72, 1, passo(0, .25, u)))); this.tn.push(fu, u); }
    }
    for (let s = 0; s < S; s++) for (let r = 0; r < R; r++) { const a = base + s * R + r, b = base + s * R + (r + 1) % R, c = a + R, d = b + R; this.idx.push(a, d, b, a, c, d); }
    for (const [s, g] of [[0, 1], [S, 0]]) { const c = this.pos.length / 3, o0 = base + s * R; let p = Q[s], T = norma(piu(Q[Math.min(S, s + 1)], Q[Math.max(0, s - 1)], -1)); if (g) T = T.map(v => -v); this.pos.push(...p); this.nor.push(...(o.tondo ? T : norma(piu(o.nf ? o.nf(p, s / S) : p[1] > -.03 ? [p[0], p[1] - clamp(p[1], -.03, .045), p[2] + .014] : [p[0], 0, p[2] + .024], T, .004)))); this.uv.push(id * 1.37, s ? l * 10 : 0); this.tg.push(...T); this.ao.push(o.tondo ? 1 : .82 * (o.ao ?? 1)); this.tn.push(fu, s / S); for (let r = 0; r < R; r++) { const a = o0 + r, b = o0 + (r + 1) % R; if (g) this.idx.push(c, a, b); else this.idx.push(c, b, a); } }
    return this;
  }
  /** anello chiuso a sezione tonda, per montature e orecchini */
  anello(pts, r, G = 7) { const n = pts.length, base = this.pos.length / 3; for (let i = 0; i < n; i++) { const p = pts[i], T = norma(piu(pts[(i + 1) % n], pts[(i + n - 1) % n], -1)); let N = norma(croce(T, [0, .02, 1])); const B = croce(T, N); for (let k = 0; k < G; k++) { const a = k / G * 2 * PI, c = cos(a), s = sin(a), R = r * (typeof pts.k === 'function' ? pts.k(i / n) : 1), v = [0, 1, 2].map(j => N[j] * c + B[j] * s); this.pos.push(...piu(p, v, R)); this.nor.push(...v); this.uv.push(.9995, .9995); this.tg.push(0, 0, 0); this.ao.push(1); this.tn.push(.5, .5); } }
    for (let i = 0; i < n; i++) for (let k = 0; k < G; k++) { const a = base + i * G + k, b = base + i * G + (k + 1) % G, c = base + (i + 1) % n * G + k, d = base + (i + 1) % n * G + (k + 1) % G; this.idx.push(a, b, d, a, d, c); } return this; }
}

const giro = (x, z) => atan2(abs(x), z + .012);
/* attaccatura: altezza per ogni angolo, 0 = fronte, 1.57 = orecchio, 3.14 = nuca */
const LINEE = {
  uomo: [[0, .0640], [.45, .0645], [.70, .0580], [.84, .0380], [.96, .0190], [1.06, .0000], [1.13, -.0050], [1.27, -.0050], [1.36, .0190], [1.80, .0200], [2.02, -.0300], [2.5, -.0560], [3.15, -.0600]],
  donna: [[0, .0660], [.30, .0600], [.58, .0420], [.80, .0140], [.96, -.0260], [1.06, -.0440], [1.2, -.0500], [3.15, -.0500]],
  dietro: [[0, .0640], [.45, .0600], [.75, .0480], [.98, .0310], [1.16, .0160], [1.34, .0170], [1.75, .0200], [1.96, -.0200], [2.15, -.0800], [3.15, -.0900]],
  tenda: [[0, .0760], [.09, .0740], [.20, .0660], [.34, .0520], [.48, .0360], [.62, .0180], [.76, -.0040], [.90, -.0280], [1.02, -.0460], [1.2, -.0520], [3.15, -.0520]],
  legati: [[0, .0650], [.45, .0600], [.75, .0480], [.98, .0310], [1.12, .0080], [1.26, .0060], [1.38, .0180], [1.78, .0190], [2.0, -.0280], [2.5, -.0560], [3.15, -.0600]],
};

/** I capelli di P: { massa(x,y,z) distanza, c ciocche grandi, rasa(x,y,z) quanto è rasato }. corpoD: distanza dal corpo vestito, in unità della testa. */
export function capelli(P, Tt, corpoD, leggero = false) {
  const st = P.stile, o = P.taglio || {}, c = Object.assign(new Ciocche(P.id.length * 7 + P.id.charCodeAt(0)), { leggero }), L = (P.lung || .2) * .80 + .020, px = o.riga ?? 0, S = Tt.cranio, L0 = Tt.L, bassa = o.bassa || 0;
  const base = LINEE[st === 'lunghi' ? (o.tenda ? 'tenda' : o.dietro ? 'dietro' : 'donna') : st === 'raccolti' ? 'legati' : 'uomo'], yh = (x, z) => { const a = giro(o.tenda ? x - px * passo(-.02, .05, z) : x, z); return spezzata(base, a) - bassa * passo(1.0, .5, a); };
  const posa = (p, av, r) => { if (p[1] > -.115) return p; const s = av ? 1 : -1; let z = s * .32; for (let i = 0; i < 30; i++) { const d = corpoD(p[0], p[1], z); if (d < .002) break; z -= s * d * .9; if (z * s < -.12) return p; } const t = passo(-.115, -.165, p[1]), zz = z + s * r; return [p[0], p[1], mix(p[2], av ? max(p[2], zz) : min(p[2], zz), t)]; };
  const superf = (x, y, z, lift = 0) => { const d = norma([x, y - .015, z + .012]); let r = .2; for (let i = 0; i < 24; i++) { const e = S.d(d[0] * r, .015 + d[1] * r, -.012 + d[2] * r); if (abs(e) < 2e-4) break; r -= e * .9; } r += lift; return [d[0] * r, .015 + d[1] * r, -.012 + d[2] * r]; };
  const fronte = (x, z, da = 1.02, a = .80) => passo(da, a, giro(x, z));
  /* guscio attorno al cranio, tagliato lungo la linea */
  let intera = 0; const guscio = (th, linea, k = .007, fino = 1) => (x, y, z) => { const s = S.d(x, y, z); if (s > .05) return s - .024; const l = linea(x, z) - y; if (intera) return s - th(x, y, z) * (fino < 1 ? mix(fino, 1, passo(0, .040, -l)) : 1); return smax(smax(s - th(x, y, z) * (fino < 1 ? mix(fino, 1, passo(0, .040, -l)) : 1), l, k), -(s + .010), .002); };
  const palle = (L, k) => { const F = new Forma(k); for (const [p, r] of L) F.palla(p, r); return F; };
  let massa = null, spess = 1; const rasa = P.sfuma ? (x, y, z) => P.sfuma * passo(.058, .004, y) : null;

  /* ---------- lunghi ---------- */
  const lunghi = () => {
    const vol = o.vol ?? 1, solco = (x, y, z) => 1 - .62 * exp(-(((x - px) / .0042) ** 2)) * passo(.035, .060, y) * passo(-.085, -.055, z), gobba = (x, y) => .0045 * exp(-(((abs(x - px) - .030) / .020) ** 2)) * passo(.05, .09, y);
    massa = guscio((x, y, z) => (mix(.0135, .0165, passo(.0, .09, y)) * vol + gobba(x, y)) * solco(x, y, z), yh, .0060, o.dietro ? .22 : 1);
    const onda = o.onda || 0, fr = o.freq || 34, nastro = (p0, xs, av, w, h, u, fa) => { // scende dritto da p0 e si posa davanti o dietro le spalle
      const pts = [...p0], S0 = p0[p0.length - 1], le = L + (caso(u * 13) - .5) * (o.irr ?? .010), n = max(4, Math.ceil((le + S0[1]) / .030)); for (let k = 1; k <= n; k++) { const y = S0[1] - (le + S0[1]) * k / n, t = passo(-.07, -.17, y), W = onda * passo(-.02, -.16, y) * sin(-y * fr + fa); pts.push(posa([mix(S0[0], xs, t) + W * .010, y, S0[2] + W * .003], av, h + .003 + abs(W) * .001)); }
      c.add(pts, w, h, { tip: o.tip ?? .55, da: o.da ?? .74, rad: .72, giro: 10, massa: 1.4, ab: .92, ar: 1, tn: u }); };
    const x = .0865 * L0 + .003 * vol, av = o.avanti ?? 2;
    for (const q of [1, -1]) {
      if (!o.dietro) { nastro([[q * (x - .010), .030, .022], [q * (x - .003), -.020, .026], [q * (x + .000), -.062, .030]], q * (o.x0 ?? .078), av > 0, .0190 * vol, .0100, q > 0 ? .20 : .28, q > 0 ? .4 : 1.2); nastro([[q * (x - .008), .030, -.002], [q * (x - .001), -.026, .002], [q * (x + .002), -.070, .003]], q * (o.x1 ?? .098), av > 1, .0190 * vol, .0105, q > 0 ? .60 : .55, q > 0 ? 1.0 : 1.9); }
      nastro(o.dietro ? [[q * (x - .010), .006, -.044], [q * (x - .006), -.036, -.046], [q * (x - .008), -.076, -.048]] : [[q * (x - .012), .030, -.028], [q * (x - .006), -.030, -.031], [q * (x - .006), -.076, -.034]], q * .086, false, o.dietro ? .0210 : .0250, .0120, q > 0 ? .40 : .75, 2 + q);
    }
    for (let i = 0; i < 4; i++) { const u = (i - 1.5) / 1.5, X = u * .056; nastro([[X, -.010, -.090 + u * u * .012], [X * 1.04, -.060, -.094 + u * u * .012]], X * 1.05, false, .0250, .0110, .35 + (i % 2) * .22, i * .9); }
    c.add([[0, -.022, -.0700], [0, -.060, -.0745], [0, -.100, -.0765], [0, -.138, -.0790]], .0520 * L0, .0050, { tip: 1, rad: 1, giro: 8, seg: 5, massa: 1.4, ab: .8, ar: 1, tn: .4, nf: () => [0, 0, -1] }); for (const q of [1, -1]) c.add([[q * .066, -.022, -.036], [q * .067, -.060, -.044], [q * .068, -.100, -.049], [q * .068, -.138, -.054]].map(v => [v[0] * L0, v[1], v[2]]), .0310, .0050, { tip: 1, rad: 1, giro: 8, seg: 5, massa: 1.4, ab: .8, ar: 1, tn: .4, nf: () => [q * .8, 0, -.6] }); // uno strato sotto: tra una ciocca e l'altra non si deve vedere la nuca
    if (o.tenda) for (const q of [1, -1]) { nastro([[q * (x - .012), .010, .038], [q * (x - .008), -.034, .038], [q * (x - .006), -.072, .036]], q * .087, true, .0215 * vol, .0104, q > 0 ? .34 : .62, q > 0 ? 2.1 : .3); // frangia a tendina: dalla riga scende ai due lati della fronte e si apre sugli zigomi
      const D = (x, y, l) => [x, y, Tt.davanti(x, y) + l], tn = q > 0 ? .10 : 0, f = { rad: .40, giro: 9, seg: 26, massa: 1.0, ab: .74, ar: 1 };
      c.add([D(px + q * .003, .103, .0080), D(px + q * .017, .086, .0115), D(q * .0385, .054, .0125), D(q * .0555, .020, .0130), D(q * .0670, -.012, .0140), [q * .0800, -.038, .0520], [q * .0920, -.054, .0480]], .0125, .0066, { tip: .16, da: .48, tn: .58 + tn, ...f });
      c.add([D(px + q * .004, .108, .0100), D(px + q * .027, .090, .0150), D(q * .0520, .058, .0165), [q * .0725, .018, .0600], [q * .0830, -.022, .0480], [q * .0900, -.056, .0430], [q * .0990, -.078, .0420]], .0150, .0074, { tip: .18, da: .52, tn: .34 + tn, ...f });
      c.add([[px + q * .005, .1160, .0120], D(px + q * .038, .098, .0150), [q * .0700, .062, .0480], [q * .0880, .014, .0340], [q * .0940, -.034, .0300], [q * .0960, -.080, .0320], [q * .0980, -.112, .0340]], .0170, .0074, { tip: .24, da: .60, tn: .52 - tn, ...f });
    }
  };
  /* ricci: palline fuse seguendo una linea che scende ai lati e sulla nuca, più qualche ricciolo che scappa dal bordo */
  const riccioli = (linea, { n = 90, r = [.0135, .0185], su = .004, fr = [], bocc = 26, giroB = [.95, PI], k = .0055, lun = .016, w = .0062, solo = 0, nuca = 0, giroN = 1.45, rn = 1, suB = su + .006 } = {}) => {
    const B = []; if (!solo) for (let i = 0; i < n; i++) { const y = 1 - (i + .5) / n * 1.72, q = sqrt(max(0, 1 - y * y)), a = i * 2.39996 + .7, R = mix(r[0], r[1], caso(i * 3 + 1)), p = superf(cos(a) * q, .015 + y, -.012 + sin(a) * q, su + (caso(i * 5) - .5) * .003); if (p[1] - R * .62 < linea(p[0], p[2])) continue; B.push([p, R]); }
    if (nuca < -.066 && !solo) { const N = Math.ceil((-.052 - nuca) / .013); for (let j = 0; j <= N; j++) for (let i = 0; i < 9; i++) { const y = -.046 + (nuca + .046) * j / N, A = mix(giroN + j * .10, PI, abs(i - 4) < .1 ? 1 : 1 - abs(i - 4) / 4.0) * (i < 4 ? -1 : 1), q = (.086 - .006 * j / N) * (1 + (caso(i * 5 + j) - .5) * .10), e = y + (caso(i + j * 9) - .5) * .008; B.push([[sin(A) * q * L0, e, cos(A) * q - .006], mix(r[0], r[1], caso(i * 3 + j)) * rn * (1 - .15 * j / N)]); } }
    for (const [x, y, R] of fr) B.push([[x, y, Tt.davanti(x, y) - .001 + R * .12], R]); unisci(palle(B, k), .007);
    for (let i = 0; i < bocc; i++) { const u = (i + .5) / bocc, A = mix(giroB[0], giroB[1], u) * (i % 2 ? 1 : -1), dx = sin(A), dz = cos(A), y0 = linea(dx * .09, dz * .09) + .010 + caso(i * 7) * .012, p = superf(dx, y0 - .015 + .015 * abs(dz), dz, suB), v = i % 3 ? 1 : -1, R = .0046 + caso(i * 11) * .0026, pts = []; for (let j = 0; j <= 9; j++) { const t = j / 9 * 5.4 * v + i; pts.push([p[0] + dz * cos(t) * R + dx * sin(t) * R * .5, y0 - lun * (j / 9) * (.7 + caso(i) * .6), p[2] - dx * cos(t) * R + dz * sin(t) * R * .5]); } c.add(pts, w, w * .8, { tip: .35, da: .5, rad: .7, giro: 6, seg: 12, massa: .8, ab: .8, ar: 1, tn: .35 + caso(i * 3) * .3 }); }
  };
  const corti = (th, linea = yh, k) => { massa = guscio(th, linea, k); }, unisci = (F, k) => { const g = massa; massa = (x, y, z) => { const a = g(x, y, z), b = F.d(x, y, z); return smin(a, b, k); }; };
  const alto = (a, b, y0 = .020, y1 = .085) => (x, y) => mix(a, b, passo(y0, y1, y)), smerli = (x, n, h, fa = 0) => -h * abs(sin(x * n + fa));

  switch (st) {
    case 'lunghi': lunghi(); if (o.frangia) riccioli(() => .070, { solo: 1, fr: [...o.frangia, ...o.frangia.map(([x, y, r]) => [x * .96 + .004, y + .020, r * 1.05])], bocc: 0, k: .0095 }); if (o.mossi) { const B = []; for (let i = 0; i < 70; i++) { const y = 1 - (i + .5) / 70 * 1.15, q = sqrt(max(0, 1 - y * y)), a = i * 2.39996 + .7, p = superf(cos(a) * q, .015 + y, -.012 + sin(a) * q, .010); if (p[2] > .03 && p[1] < .058 || p[1] < -.01) continue; B.push([p, mix(.0165, .0235, caso(i * 3 + 1))]); } unisci(palle(B, .010), .012);
        for (let i = 0; i < 34; i++) { const q = i % 2 ? 1 : -1, a = .95 + caso(i * 3) * 2.1, lar = 1 + .10 * caso(i * 13), Rr = .0095 + caso(i * 5) * .0055, y0 = .020 - caso(i * 7) * .050, le = (L - .03 + y0) * (.62 + caso(i * 17) * .45), giri = 3 + caso(i * 19) * 1.6, pts = [], n = 16; for (let j = 0; j <= n; j++) { const u = j / n, t = u * giri * 6.2832 * (i % 3 ? 1 : -1) + i, y = y0 - le * u, sp = lar * (1 + .22 * passo(0, 1, u)), x = q * sin(a) * .097 * L0 * sp, z = (cos(a) * .094 - .004); pts.push(posa([x + cos(t) * Rr, y, z + sin(t) * Rr], cos(a) > .15, .012)); } c.add(pts, .0098, .0068, { tip: .3, da: .6, rad: .6, giro: 7, seg: 30, massa: 1, ab: .84, ar: 1, tn: .2 + caso(i) * .6 }); } } break;
    case 'ricci': { const lt = o.lati ?? 0, nu = o.nuca ?? -.060, fro = o.fronte ?? .064, T0 = [[0, fro], [.45, fro], [.70, fro - .006], [.86, .038], [1.0, lt + .016], [1.12, lt], [1.5, lt], [1.85, mix(lt, nu, .45)], [2.3, nu], [3.15, nu]], li = (x, z) => spezzata(T0, giro(x, z)); corti(alto(o.base ?? .0060, .0100, .010, .080), li, .005); riccioli(li, { nuca: nu, ...(o.ricci || {}) }); break; }
    case 'laterale': { corti(alto(.0045, .0135, .020, .075), (x, z) => { const a = giro(x, z); return min(yh(x, z), spezzata([[0, .066], [.8, .040], [1.06, .000], [1.3, .010], [1.75, .008], [2.0, -.040], [2.4, -.062], [3.15, -.066]], a)); }, .006); const F = new Forma(.016), v = o.verso ?? 1; // pettinati di lato: onde che partono dalla riga
      F.ell([v * -.006, .1010, .030], [.066, .0230, .050], .022, .05, v * .16).cap([v * .034, .0900, .062], [v * -.050, .0930, .058], .0120, .0170); unisci(F, .016);
      for (let i = 0; i < 9; i++) { const u = i / 8, x = v * mix(.052, -.056, u), al = sin(PI * mix(.25, .85, u)), z = Tt.davanti(x, .062); c.add([[x, .064 - .012 * u * u, z - .001], [x - v * .008, .086 + .014 * al, z + .004], [clamp(x - v * .020, -.072, .072), .104 + .021 * al, .046], [clamp(x - v * .034, -.074, .074), .108 + .016 * al, .004], [clamp(x - v * .050, -.066, .066), .094, -.052]], .0112, .0080, { tip: .3, da: .7, rad: .75, giro: 8, seg: 18, massa: 1.3, ab: .72, ar: 1, tn: .3 + (i % 3) * .2 }); }
      for (let i = 0; i < 6; i++) { const q = i % 2 ? 1 : -1, j = i >> 1, y = .062 - j * .016; c.add([superf(q * .80, y * 8, .42, .006), superf(q * 1.0, y * 7.4 - .06, -.2, .010), superf(q * .62, y * 5 - .20, -.95, .010), superf(q * .22, -.42 - j * .05, -1.0, .006)], .0100, .0052, { tip: .25, da: .6, rad: .5, giro: 7, seg: 18, massa: 1.3, ab: .78, ar: 1, tn: .35 + (i % 3) * .15 }); }
      break; }
    case 'spettinati': { // mossi e pieni sopra, con la frangia che cade in avanti e la nuca un po' lunga
      const T0 = [[0, .0600], [.45, .0590], [.70, .0500], [.86, .0300], [1.0, .0120], [1.10, .0000], [1.22, -.0050], [1.36, .0080], [1.75, .0060], [2.0, -.0360], [2.3, -.0600], [2.6, -.0680], [3.15, -.0720]], v = o.verso ?? 1;
      corti(alto(.0075, .0180, .005, .085), (x, z) => spezzata(T0, giro(x, z)), .006); const F = new Forma(.020); F.ell([v * .004, .1010, .020], [.072, .0290, .066], .022, .04, v * -.10).ell([v * -.026, .0980, .040], [.036, .0260, .036], .018); unisci(F, .018); const pieno = massa;
      const K = (i, a, b) => mix(a, b, caso(i)), D = (x, y, l) => [x, y, Tt.davanti(x, y) + l], sul = (x, y, z, l) => { const d = norma([x, y, z]); let r = .22; for (let n = 0; n < 30; n++) { const e = pieno(d[0] * r, .015 + d[1] * r, -.012 + d[2] * r); if (e < 3e-4) break; r -= e * .8; } r += l; return [d[0] * r, .015 + d[1] * r, -.012 + d[2] * r]; }; // un punto appoggiato sulla massa dei capelli
      const f = { rad: .5, giro: 8, massa: 1.0, ab: .62, ar: 1 };
      for (let i = 0; i < 15; i++) { const a = .75 + i / 15 * 4.78, g = (i % 2 ? 1 : -1) * .20, l = K(i * 3, .0035, .0085), S0 = (e, c, q) => sul(sin(a + c) * cos(e), sin(e), cos(a + c) * cos(e), q); // il volume: onde che partono dal vortice e si aprono tutto intorno
        c.add([S0(1.42, 0, l * .6), S0(1.12, g, l), S0(.80, g * .2, l * 1.1), S0(.48, g * 1.1, l), S0(.18, g * .3, l * .8), S0(-.04, g * .9, l * 1.3)], K(i * 7, .0135, .0175), .0084, { tip: .10, da: .42, seg: 26, tn: i % 4 === 0 ? .7 : .25 + caso(i * 5) * .2, ...f }); }
      for (let i = 0; i < 12; i++) { const u = i / 11, x = mix(-.060, .056, u), X = x / .078, s1 = i % 4 === 2 ? -.6 : 1, fine = K(i * 5 + 2, .020, .044) + .012 * abs(u - .5), l = K(i * 7, .0020, .0075), on = K(i * 11, -.10, .10); // la frangia: ciocche mosse di lunghezza diversa, che vengono avanti
        c.add([sul(v * X * .22, 1, -.10, l), sul(v * (X * .55 + on), 1, .46, l + .001), sul(v * (X * .88 - on * .7), .82, .86, l + .003), sul(v * (X * 1.05 + on * .5), .56, 1.0, l + .004), D(v * clamp(x + .010 * s1 - on * .03, -.068, .068), fine + .012, .0165), D(v * clamp(x + .022 * s1, -.071, .071), fine - .002, .0125), D(v * clamp(x + .034 * s1, -.072, .072), fine - .010, .0160)], K(i * 3, .0120, .0155), .0080, { tip: .08, da: .42, seg: 30, tn: i % 3 === 1 ? .8 : i % 3 === 2 ? .62 : .3, ...f }); }
      for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + .5, e = K(i * 3, .85, 1.25), g = (i % 2 ? 1 : -1) * .45, S1 = (c, k, q) => sul(sin(a + c) * cos(k), sin(k), cos(a + c) * cos(k), q); c.add([S1(0, e + .25, .001), S1(g * .5, e, .009), S1(g, e - .22, .016), S1(g * 1.6, e - .36, .0135)], K(i, .0070, .0100), .0060, { tip: .04, da: .3, seg: 14, tn: i % 3 ? .3 : .75, ...f }); } // qualche ciuffo che scappa
      for (const q of [1, -1]) for (let j = 0; j < 4; j++) { const z = [.036, .012, -.016, -.044][j], y1 = [-.004, .002, .000, -.026][j]; c.add([superf(q * .72, .62, z * 7, .0150), superf(q * .95, .26, z * 8, .0165), superf(q * 1.0, .03, z * 9 - .05, .0150), [q * (.0935 * L0 + .003 * (j % 2)), y1, z - .006], [q * (.0970 * L0), y1 - .014, z - .012]], .0135, .0066, { tip: .12, da: .45, seg: 18, tn: .25 + ((j + (q > 0 ? 1 : 0)) % 3) * .2, ...f }); }
      for (let i = 0; i < 9; i++) { const u = (i - 4) / 4, A = PI - u * 1.02, sx = sin(A), cz = cos(A), yF = -.078 - K(i * 3, 0, .014) + abs(u) * .012, o1 = .0050 + K(i, 0, .006); c.add([superf(sx, .22, cz, .012), superf(sx, -.22, cz, .0130), [sx * .0900 * L0, -.046, cz * .0900 - .010], [sx * .0880 * L0, -.066, cz * .0870 - .010], [sx * (.0890 + o1) * L0 + .004 * sin(i * 2), yF, cz * (.0880 + o1) - .012]], .0145, .0070, { tip: .10, da: .4, seg: 18, tn: .25 + (i % 3) * .18, ...f }); }
      break; }
    case 'raccolti': { // tirati indietro in una coda bassa, con due ciocche sul viso
      massa = guscio((x, y, z) => .0105 * (1 - .60 * exp(-(((x - px) / .0040) ** 2)) * passo(.035, .060, y) * passo(-.085, -.055, z)), yh, .0060, .25); const co = o.coda ?? .26, F = new Forma(.016); F.ell([0, -.008, -.112], [.024, .022, .020]); unisci(F, .012);
      for (let i = 0; i < 3; i++) { const u = i - 1, pts = [[u * .006, -.008, -.112], [u * .012, -.030, -.132]]; for (let k = 1; k <= 6; k++) { const y = -.030 - co * k / 6; pts.push(posa([u * .022 * passo(0, .5, k / 6) + sin(k * 1.0 + 1) * .005, y, -.134], false, .014)); } c.add(pts, .0190, .0120, { tip: .12, da: .45, rad: .6, giro: 10, massa: 1.4, ab: .92, ar: 1, tn: .3 + i * .2 }); }
      for (const q of [1, -1]) c.add([superf(q * .5, .66, .60, .006), superf(q * .78, .30, .56, .010), [q * (.0880 * L0 + .004), -.012, .034], [q * (.0880 * L0 + .003), -.056, .032], [q * (.0830 * L0), -.094, .036]], .0068, .0046, { tip: .06, da: .35, giro: 8, massa: 1, ab: .92, ar: 1, tn: .5 }); break; }
    case 'rasati': corti(() => .0032, yh, .003); break;
    case 'divisi': { corti((x, y, z) => alto(.0040, .0160, .024, .070)(x, y) * (1 - .45 * exp(-(((x - px) / .0050) ** 2)) * passo(-.02, .03, z)), yh, .006); const F = new Forma(.022); for (const q of [1, -1]) F.ell([px + q * .036, .1000, .038], [.040, .0200, .042], .022, -.10, q * -.22); unisci(F, .016); break; }
    case 'arruffati': { corti(alto(.0040, .0100, .030, .080), yh, .006); const B = []; for (let i = 0; i < 40; i++) { const y = 1 - (i + .5) / 40 * .86, r = sqrt(1 - y * y), a = i * 2.39996 + 1.1, p = superf(cos(a) * r, .015 + y, -.012 + sin(a) * r, .004), da = p[2] > .02; if (p[1] < (da ? .052 : .056)) continue; B.push([[p[0] + (caso(i) - .5) * .006, p[1], p[2]], mix(.0165, .0225, caso(i * 3 + 1))]); } for (const [x, y, r] of [[-.052, .056, .0165], [-.026, .058, .0170], [.002, .054, .0165], [.028, .059, .0170], [.053, .056, .0160]]) { const z = Tt.davanti(x, y); B.push([[x, y, z - .002], r]); } unisci(palle(B, .0060), .008); break; }
    case 'ricciAlti': { corti(alto(.0030, .0080, .044, .080), yh, .003); const B = []; for (let i = 0; i < 34; i++) { const y = 1 - (i + .5) / 34 * .66, r = sqrt(1 - y * y), a = i * 2.39996 + .3, p = superf(cos(a) * r, .015 + y, -.012 + sin(a) * r, .005); if (p[1] < .064) continue; B.push([[p[0] + (caso(i) - .5) * .006, p[1], p[2]], mix(.0150, .0200, caso(i * 3 + 1))]); } for (const [x, y, r] of [[-.048, .064, .0145], [-.024, .060, .0155], [.001, .062, .0150], [.025, .059, .0155], [.049, .064, .0145]]) { const z = Tt.davanti(x, y); B.push([[x, y, z - .002], r]); } unisci(palle(B, .0055), .007); break; }
    case 'frangia': corti(alto(.0085, .0230, .000, .080), (x, z) => { const a = yh(x, z), w = fronte(x, z), b = mix(.0230, .0600, passo(-.050, .052, x)) + smerli(x, 92, .0075, .9); return mix(a, min(a, b), w); }, .0080); { const F = new Forma(.02); F.ell([.004, .1030, .030], [.060, .0200, .056], .022, .05, .16); unisci(F, .020); } break;
    case 'ciuffo': corti(alto(.0085, .0225, .000, .080), (x, z) => { const a = yh(x, z), w = fronte(x, z), b = .0360 + .0050 * exp(-(((x - .004) / .010) ** 2)) + smerli(x, 104, .0070, .35); return mix(a, min(a, b), w); }, .0080); break;
    case 'pompadour': { corti(alto(.0055, .0130, .020, .075), yh, .006); const F = new Forma(.018); F.cap([.050, .0800, .046], [.014, .0980, .060], .0150, .0220).cap([.014, .0980, .060], [-.034, .1000, .058], .0220, .0250).cap([-.034, .1000, .058], [-.070, .0700, .044], .0250, .0150).ell([-.004, .1020, .008], [.068, .0190, .058], .026, .0, .08); unisci(F, .014); break; }
    case 'tendina': corti((x, y, z) => alto(.0080, .0190, .005, .080)(x, y) * (1 - .40 * exp(-(((x - px) / .0050) ** 2)) * passo(-.02, .03, z)), (x, z) => { const a = yh(x, z), w = fronte(x, z, 1.06, .86), u = abs(x - px), b = .0700 - .0440 * passo(.000, .046, u) + .0060 * passo(.046, .062, u); return mix(a, min(a, b), w); }, .0085); break;
  }
  if (P.cappello) { const g = massa, pc = TAGLIA[P.cappello] || .05; massa = (x, y, z) => smax(g(x, y, z), y - pc - z * .10, .006); } // sotto un cappello i capelli finiscono all'orlo
  /* barba piena: un guscio sottile sulla mascella, con il buco per la bocca */
  let barba = null; if (P.barba === 'piena') { const { Yb } = Tt, orlo = [[0, Yb + .0190], [.24, Yb + .0165], [.44, Yb + .0060], [.64, Yb + .0080], [.84, Yb + .0240], [1.0, Yb + .0440], [1.12, Yb + .0640], [1.30, Yb + .0640], [1.42, Yb + .0300], [1.62, Yb - .010], [3.2, Yb - .010]]; barba = (x, y, z) => { const s = S.d(x, y, z); return s > .04 ? s : smax(smax(s - .0042, y - spezzata(orlo, giro(x, z)), .004), -(s + .007), .002); }; }
  const liscia = (x, y, z) => { intera = 1; const d = massa(x, y, z); intera = 0; return d; }; // la stessa massa senza taglio: dà normali pulite fino all'orlo
  return { massa, liscia, barba, c, rasa, px, lungo: st === 'lunghi', spess };
}

/** Montatura e aste degli occhiali. */
export function occhiali(P, Tt) {
  const k = P.occhiali, c = new Ciocche(3), larg = k.w || .0265, alt = k.h || .0230, cx = k.cx || Tt.ex + .0005, cy = Tt.ey + (k.cy ?? 0), r = k.r || .0030, e = k.e || 3.4, za = Tt.davanti(cx, cy) + .0095, piano = x => za + .0050 - x * x * 3.2;
  for (const q of [1, -1]) { const pts = []; for (let i = 0; i < 44; i++) { const a = i / 44 * 2 * PI, ca = cos(a), sa = sin(a), R = Math.pow(Math.pow(abs(ca), e) + Math.pow(abs(sa), e), -1 / e); let x = ca * R * larg, y = sa * R * alt; const fu = x / larg; y += alt * (k.gatto || 0) * passo(.0, 1, fu) * passo(-.6, .8, sa); x *= 1 - (k.sotto ?? .08) * passo(.35, -1, sa); const X0 = cx + x; pts.push([q * X0, cy + y, piano(X0)]); } if (q < 0) pts.reverse(); pts.k = u => { const a = (q > 0 ? u : 1 - u) * 2 * PI; return 1 + (k.sopra ?? .2) * passo(-.1, .8, sin(a)); }; c.anello(pts, r, 9); }
  const xi = cx - larg * .93, xo = cx + larg * 1.0, yb = cy + alt * .34; c.add([[-xi, yb, piano(xi)], [-xi * .4, yb + .0022, piano(0) + .0010], [xi * .4, yb + .0022, piano(0) + .0010], [xi, yb, piano(xi)]], r * 1.05, r * 1.05, { tondo: 1, tip: 1, rad: 1, seg: 8, nf: () => [0, 0, 1] });
  const ox = Tt.ax0 + .0035; for (const q of [1, -1]) c.add([[q * xo, yb + .002, piano(xo)], [q * (xo + .0030), yb + .002, piano(xo) - .007], [q * mix(xo + .004, ox, .6), yb + .002, .034], [q * ox, yb + .002, .004], [q * (ox + .002), yb - .004, -.022]], r * 1.25, r * .9, { tondo: 1, tip: .8, rad: 1, seg: 10, nf: () => [q, 0, 0] });
  return c;
}
