// Dal fisico e dagli abiti alla figura 3D: scheletro, corpo, vestiti, capelli, mani, scarpe.
import { Forma, scolpisci, smin, smax, mix, clamp, passo } from './forma.js';
import { formaTesta, capelli, occhiali, Ciocche } from './testa.js';

export const OSSA = ['bacino', 'vita', 'petto', 'collo', 'testa', 'clavL', 'braL', 'avaL', 'manL', 'clavR', 'braR', 'avaR', 'manR', 'cosL', 'stiL', 'pieL', 'cosR', 'stiR', 'pieR', 'cap1', 'cap2', 'cap3', 'palL', 'palR'];
export const O = Object.fromEntries(OSSA.map((n, i) => [n, i]));
const ANG = 42 * Math.PI / 180, ca = Math.cos(ANG), sa = Math.sin(ANG);
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const tono = (c, k) => c.map(v => clamp(Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k), 0, 255));
const caso = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

const TESTA = 1.52; // teste un po' grandi, da cartone
/** Le misure dello scheletro a riposo (braccia aperte in basso, gambe appena divaricate). */
export function scheletro(P) {
  const c = P.corpo, f = P.s === 'f', s = c.h / 1.75, anca = .905 * s * c.gambe, T = (c.h - anca) / .845, Y = y => anca + (y - .905) * T;
  const shX = (f ? .156 : .180) * s * c.spalle, hx = (f ? .083 : .080) * s * (.5 + .5 * c.fianchi) * (1 + Math.max(0, c.peso - .5) * .22), up = .272 * s, fo = .245 * s, gin = .485 * s * c.gambe, cav = .082 * s;
  const J = { s, T, Y, up, fo, shX, hx, anca, gin, cav, cos: anca - gin, sti: gin - cav, hs: TESTA * Math.pow(s, .3), dir: { L: [ca, -sa, 0], R: [-ca, -sa, 0] } };
  J.bacino = [0, Y(.945), 0]; J.vita = [0, Y(1.05), -.008]; J.petto = [0, Y(1.20), -.012]; J.collo = [0, Y(1.475), -.022]; J.testa = [0, Y(1.565), -.004]; J.C = [0, Y(1.532) + .0985 * J.hs, .016];
  for (const [k, q] of [['L', 1], ['R', -1]]) {
    J['clav' + k] = [q * .03 * s, Y(1.425), -.01]; J['bra' + k] = [q * shX, Y(1.415), -.012]; J['ava' + k] = add(J['bra' + k], J.dir[k], up); J['man' + k] = J['pal' + k] = add(J['ava' + k], J.dir[k], fo);
    J['cos' + k] = [q * hx, anca, 0]; J['sti' + k] = [q * (hx + .010), gin, .004]; J['pie' + k] = [q * (hx + .016), cav, -.012];
  }
  const L = P.lung || .3; J.cap1 = add(J.C, [0, -.02, -.09]); J.cap2 = add(J.cap1, [0, -.13, -.015]); J.cap3 = add(J.cap2, [0, -.13, 0]); J.lung = L;
  return J;
}

/** Le forme del corpo: tronco, braccia, gambe. */
function forme(P, J, liscio = 0) {
  const c = P.corpo, f = P.s === 'f', s = J.s, Y = J.Y, m = c.muscoli, pp = c.peso, p = pp <= .5 ? pp : .5 + (pp - .5) * 1.5, sp = s * c.spalle, fi = s * c.fianchi, K = .045 + liscio * .04;
  const t = new Forma(K);
  if (f) {
    t.ell([0, Y(1.29), 0], [(.119 + .034 * p) * sp, .172 * s, (.086 + .042 * p) * s])
      .ell([0, Y(1.10), .002], [(.084 + .072 * p) * s, .152 * s, (.070 + .064 * p) * s])
      .ell([0, Y(.955), -.004], [(.133 + .044 * p) * fi, .112 * s, (.090 + .050 * p) * s])
      .cap([-.100 * sp, Y(1.410), -.012], [.100 * sp, Y(1.410), -.012], .045 * s, .045 * s, .055);
    for (const q of [1, -1]) t.ell([q * .063 * sp, Y(1.295), .062 * s], [(.056 + .018 * p) * s, (.058 + .018 * p) * s, (.050 + .020 * p) * s], .035)
      .ell([q * .068 * fi, Y(.925), -.052 * s], [.080 * s, .088 * s, .070 * s], .05);
  } else {
    t.ell([0, Y(1.30), -.002], [(.134 + .020 * m + .032 * p) * sp, .182 * s, (.093 + .014 * m + .038 * p) * s])
      .ell([0, Y(1.10), .002], [(.108 + .012 * m + .060 * p) * s, .160 * s, (.077 + .062 * p) * s])
      .ell([0, Y(.955), -.002], [(.122 + .044 * p) * fi, .106 * s, (.090 + .042 * p) * s])
      .cap([-.122 * sp, Y(1.413), -.014], [.122 * sp, Y(1.413), -.014], (.048 + .012 * m) * s, (.048 + .012 * m) * s, .055);
    if (p > .45) t.ell([0, Y(1.06), .035 * s], [.11 * s, .11 * s, (.06 + .09 * (p - .45)) * s], .06);
    for (const q of [1, -1]) t.ell([q * .073 * sp, Y(1.345), (.070 + .006 * m) * s], [.078 * s, .056 * s, (.026 + .024 * m) * s], .03 + liscio * .04)
      .ell([q * .115 * sp, Y(1.27), -.045 * s], [(.045 + .025 * m) * s, .11 * s, .045 * s], .05)
      .ell([q * .064 * fi, Y(.925), -.048 * s], [.076 * s, .085 * s, .066 * s], .05);
  }
  for (const q of [1, -1]) t.cap([q * .02, Y(1.51), -.024], [q * .115 * sp, Y(1.435), -.016], (f ? .036 : .046) * s, (f ? .034 : .040 + .012 * m) * s, .05);
  t.cap([0, Y(1.44), -.02], [0, Y(1.60), .0], (f ? .041 : .0455 + .010 * m + .006 * p) * s, (f ? .038 : .0425 + .008 * m + .006 * p) * s, .04);
  const gonfio = 1 + (f ? .10 : .20) * m + .26 * p, R = {};
  for (const k of ['L', 'R']) {
    const q = k === 'L' ? 1 : -1, d = J.dir[k], A = J['bra' + k], E = J['ava' + k], W = J['man' + k], g = f ? .82 * gonfio : gonfio;
    const b = new Forma(.03);
    b.cap(add(A, [q * -.012, 0, 0]), add(A, d, .06 * s), .052 * s * g, .050 * s * g).cap(add(A, d, .05 * s), E, .043 * s * g, .034 * s * g)
      .ell(add(A, [d[0] * .13 * s, d[1] * .13 * s, .012 * s]), [.042 * s * g, .060 * s, .036 * s * g], .025, 0, q * (Math.PI / 2 - ANG))
      .cap(E, W, .034 * s * g, .0245 * s * (f ? .92 : 1), .02).cap(add(E, d, .035 * s), add(E, d, .10 * s), .037 * s * g, .032 * s * g, .025);
    const G = J['cos' + k], S = J['sti' + k], F = J['pie' + k], h = (f ? 1.0 : 1.0) * (1 + .14 * m + .24 * p), l = new Forma(.04);
    l.cap(add(G, [q * .004, .02, -.004]), add(S, [0, .03, 0]), (f ? .073 : .069) * s * h, .0455 * s * (1 + .14 * p))
      .ell(add(G, [q * .01, -.15 * s, .018 * s]), [.058 * s * h, .13 * s, .050 * s * h], .04)
      .cap(add(S, [0, .03, .002]), S, .0455 * s, .043 * s).cap(S, F, .0405 * s, .0285 * s).ell(add(S, [q * .004, -.115 * s, -.026 * s]), [.042 * s * h, .095 * s, .040 * s * h], .035);
    const cav0 = J.anca - .062 * s, lv = l.d.bind(l); l.d = (x, y, z) => { const e = lv(x, y, z); return y < cav0 ? Math.max(e, .0195 - q * x) : e; }; // le gambe non si toccano sotto il cavallo
    R['b' + k] = b; R['g' + k] = l;
  }
  return { t, ...R };
}

/** Quanto ogni punto del corpo segue ciascun osso. */
function pesatore(J) {
  const s = J.s, S = [];
  const seg = (o, a, b, r) => S.push([O[o], a, [b[0] - a[0], b[1] - a[1], b[2] - a[2]], r]);
  seg('bacino', [-J.hx * .7, J.Y(.95), 0], [J.hx * .7, J.Y(.95), 0], .10 * s); seg('vita', [0, J.Y(1.06), 0], [0, J.Y(1.15), 0], .125 * s);
  seg('petto', [0, J.Y(1.24), 0], [0, J.Y(1.40), 0], .14 * s); seg('petto', [-.08 * s, J.Y(1.36), 0], [.08 * s, J.Y(1.36), 0], .10 * s);
  seg('collo', [0, J.Y(1.49), -.02], [0, J.Y(1.55), -.005], .045 * s); seg('testa', [0, J.Y(1.62), 0], [0, J.Y(1.70), 0], .08 * s);
  for (const k of ['L', 'R']) { const q = k === 'L' ? 1 : -1;
    seg('clav' + k, [q * .07 * s, J.Y(1.44), -.012], [q * (J.shX - .03 * s), J.Y(1.43), -.012], .045 * s); seg('bra' + k, add(J['bra' + k], J.dir[k], .02 * s), J['ava' + k], .045 * s); seg('ava' + k, J['ava' + k], J['man' + k], .034 * s);
    seg('cos' + k, add(J['cos' + k], [0, -.05 * s, 0]), J['sti' + k], .068 * s); seg('sti' + k, J['sti' + k], J['pie' + k], .044 * s); }
  const d = new Float32Array(S.length);
  return (x, y, z, morb = .02 * s) => {
    const ds = Math.hypot(Math.abs(x) - J.shX, y - J.braL[1], z - J.braL[2]) / (.085 * s); morb += .020 * s * Math.exp(-ds * ds); // la spalla piega morbida
    let m = 1e9; const w = {};
    for (let i = 0; i < S.length; i++) { const [, a, b, r] = S[i], X = x - a[0], Q = y - a[1], Z = z - a[2], h = clamp((X * b[0] + Q * b[1] + Z * b[2]) / (b[0] * b[0] + b[1] * b[1] + b[2] * b[2]), 0, 1); d[i] = Math.hypot(X - b[0] * h, Q - b[1] * h, Z - b[2] * h) - r; if (i >= 6) { const gm = (i - 6) % 5 > 2, e = gm && y < J.anca - .05 * s ? 0 : .012; if ((i - 6) % 10 < 5 ? x < -e : x > e) d[i] += gm && !e ? 2 : .2; } if (d[i] < m) m = d[i]; }
    for (let i = 0; i < S.length; i++) { const v = Math.exp(-(d[i] - m) / morb); if (v > .01) w[S[i][0]] = Math.max(w[S[i][0]] || 0, v); }
    return w;
  };
}

/* ---------- vestiti ---------- */
function vestiti(P, A, J) {
  const s = J.s, Y = J.Y, F = forme(P, J, 1), T = A.top, B = A.sotto, f = P.s === 'f', out = {}, m = T.m;
  const sp0 = s * P.corpo.spalle, sp = .0092 + .012 * (T.largo || 0), lungo = T.k === 'camice' ? .72 : T.lungo ? .78 : T.peplo ? .84 : T.k === 'salopette' ? .95 : ['tee', 'sparta', 'maglietta10', 'basket', 'altavis', 'hawaii', 'infermiera', 'camicia', 'polo', 'sala'].includes(T.k) ? .90 : .925, orlo = Y(lungo === .925 ? (f ? 1.032 : 1.0) : lungo);
  const manica = m * J.up, dA = (x, y, z, k) => { const a = J['bra' + k], d = J.dir[k]; return (x - a[0]) * d[0] + (y - a[1]) * d[1]; };
  const collo = { pizzo: [.090, 1.51], canotta: [.112, 1.50], basket: [.105, 1.50], sparta: [.108, 1.50], couture: [.105, 1.50], goccia: [.080, 1.515], zip: [.076, 1.515], infermiera: [.088, 1.51] }[T.k] || [f ? .082 : .080, 1.514];
  const colloV = { vneck: .085, infermiera: .08, henley: .0, serafino: .06, camicia: T.cravatta ? .05 : T.aperta ? .11 : .07, polo: .07, blazer: .12, fascia: .12, camice: .08, hawaii: .10, sala: .05, giubbino: .12, torero: .12, gilet: .10, zip: .08, basket: .05, canotta: .05, fiori: .06 }[T.k] || 0;
  const senza = m === 0, giro = { canotta: .118, vneck: .135, zip: .145, sparta: .128, basket: .140, couture: .128 }[T.k] || .15;
  const pieno = ['tee', 'sparta', 'hawaii', 'maglietta10', 'altavis', 'basket', 'camicia', 'infermiera', 'camice'].includes(T.k);
  const dritto = ['tee', 'sparta', 'maglietta10', 'hawaii', 'infermiera', 'camicia', 'polo', 'sala', 'basket', 'altavis', 'blazer', 'camice', 'stella'].includes(T.k), pp = P.corpo.peso, mm = P.corpo.muscoli, xh = J.hx + (f ? .073 : .069) * s * (1 + .14 * mm + .24 * pp) + .004, zh = (.092 + .046 * pp) * s, xc = (f ? .119 + .034 * pp : .134 + .020 * mm + .032 * pp) * s * P.corpo.spalle, zc = (f ? .100 + .046 * pp : .096 + .014 * mm + .038 * pp) * s, vitaD = f ? .93 : .99;
  const cade = lungo < .92 && lungo > .85, fl = .45 + (T.largo || 0) * 1.1, axx = .138 * sp0, crespe = (x, y, z) => { const ax = Math.abs(x), a = Math.atan2(x, z); let k = passo(Y(1.24), Y(1.06), y) * (Math.sin(y * 57 + x * 11 + Math.sin(a * 3 + 1) * 1.4) * .0021 + Math.sin(y * 33 - x * 17 + 2 + z * 9) * .0019); const e = Math.hypot(ax - axx, y - Y(1.32)) / .085; k += .0030 * Math.exp(-e * e) * Math.sin((ax * .85 - y) * 66 + z * 12); return k * fl; };
  let intero = 0; const senzaTagli = g => (x, y, z) => { intero = 1; const d = g(x, y, z); intero = 0; return d; };
  out.top = (x, y, z) => {
    const sv = pieno ? passo(Y(1.14), orlo, y) * (B.k === 'short' ? .019 : .012) : 0; // il tessuto si allarga verso il fondo
    let d = F.t.d(x, y, z); if (cade && y < Y(1.0)) d = Math.min(d, F.t.d(x, Y(1.0), z)); if (cade && y < Y(1.10)) d = smin(d, passo(Y(1.02), Y(1.10), y) * .06 + Math.min(F.gL.d(x, Math.max(y, J.anca + .012), z), F.gR.d(x, Math.max(y, J.anca + .012), z)) - .004, .05); if (dritto && y < Y(1.30)) { const t = passo(orlo - .02, Y(1.27), y), st = 1 - (1 - vitaD) * Math.exp(-(((y - Y(1.10)) / .07) ** 2)), rx = mix(xh, xc, t) * st, rz = mix(zh, zc, t) * st, k = Math.sqrt((x / rx) ** 2 + ((z - .002) / rz) ** 2); d = smin(d, (k - 1) * Math.min(rx, rz) * (k > 1 ? 1.05 : 1) + passo(Y(1.20), Y(1.30), y) * .06, .035); } d -= sp + sv; if (lungo < .85 && y < Y(1.05)) { d = smin(d, Math.min(F.gL.d(x, y, z), F.gR.d(x, y, z)) - (T.peplo ? .016 : .010), .09); if (T.peplo) d -= passo(Y(1.04), orlo, y) * (.017 + .007 * Math.sin(Math.atan2(x, z) * 10)); }
    if (!senza) for (const k of ['L', 'R']) { const t = dA(x, y, z, k) / J.up; let th = sp * .75; if (T.k === 'raso') th += .026 * Math.sin(Math.PI * clamp(t / 1.85, 0, 1)); if (m < 1) th += .010 * passo(0, m, t) * (T.largo || 0) + .003; else th += .0035 * Math.sin(t * 21 + z * 40) * passo(.5, 1, t) * (T.largo > .1 ? 1 : 0); d = smin(d, Math.max(F['b' + k].d(x, y, z) - th, intero ? -1 : dA(x, y, z, k) - manica), .035); }
    else if (!intero) d = Math.max(d, y > Y(1.30) ? Math.abs(x) - giro * s * P.corpo.spalle - (Y(1.42) - y) * .30 : -1);
    d += crespe(x, y, z); if (intero) return d;
    if (T.lungo && B.k === 'gonna' && y < vita) d = smin(d, out.sotto(x, y, z) - .008, .02);
    d = Math.max(d, orlo + (['camicia', 'hawaii', 'sala'].includes(T.k) ? passo(.05, .15, Math.abs(x)) * .035 : 0) - y);
    const cx = x, cy = y - Y(collo[1]), cz = z - .012; d = smax(d, Math.max(collo[0] * s - Math.sqrt(cx * cx + cy * cy * 1.2 + cz * cz * .8), y - Y(f ? 1.508 : 1.518)), .005);
    if (colloV && z > 0) d = Math.max(d, -Math.max(Math.abs(x) - (y - Y(1.47) + colloV) * .54, Y(1.47) - colloV - y));
    return d;
  };
  const colletto = { polo: [.0150, .42], camicia: [.0165, .40], hawaii: [.0190, .46], sala: [.0140, .5], fascia: [.0165, .95, 1], blazer: [.0210, .97, 1], giubbino: [.0175, .5], altavis: [.0150, .5], torero: [.0170, .97, 1], camice: [.0170, .5], gilet: [.0165, .5] }[T.k];
  if (colletto) out.colletto = () => {
    const [w, fin, bavero] = colletto, V0 = T.k === 'torero' ? .13 : colloV, off = sp + .0065, R0 = collo[0] * s, n3 = p => { const h = .004, D = F.t, v = [D.d(p[0] + h, p[1], p[2]) - D.d(p[0] - h, p[1], p[2]), D.d(p[0], p[1] + h, p[2]) - D.d(p[0], p[1] - h, p[2]), D.d(p[0], p[1], p[2] + h) - D.d(p[0], p[1], p[2] - h)], l = Math.hypot(...v) || 1; return v.map(e => e / l); };
    const posa = (p, giro) => { for (let i = 0; i < 14; i++) { const n = n3(p), e = F.t.d(...p) - off; p = p.map((v, k) => v - n[k] * e); if (giro) { const cy = (p[1] - Y(collo[1])) * 1.095, cz = (p[2] - .012) * .894, hd = Math.sqrt(p[0] * p[0] + cy * cy + cz * cz) || 1, q = R0 / hd; p = [p[0] * q, Y(collo[1]) + (p[1] - Y(collo[1])) * q, .012 + (p[2] - .012) * q]; } } return p; };
    const lato = q => { const L = [], cima = Y(1.47), y0 = cima - V0; for (let i = 0; i <= 5; i++) { const y = mix(cima - V0 * fin, cima - V0 * .08, i / 5); L.push(posa([q * (Math.max(.006, (y - y0) * .54)), y, .11 * s])); } const a0 = Math.atan2(Math.abs(L[5][0]), L[5][2] - .012) + .22; for (let i = 0; i <= 7; i++) { const a = mix(a0, Math.PI, i / 7); L.push(posa([q * Math.sin(a) * R0, Y(collo[1]) - .02, .012 + Math.cos(a) * R0], 1)); } return L; };
    const giu = lato(1), E = [...giu, ...lato(-1).reverse().slice(1)], N = E.map(n3), pts = [], cx = new Ciocche(2);
    for (let i = 0; i < E.length; i++) { const t = E[Math.min(E.length - 1, i + 1)].map((v, k) => v - E[Math.max(0, i - 1)][k]), n = N[i]; let o = [t[1] * n[2] - t[2] * n[1], t[2] * n[0] - t[0] * n[2], t[0] * n[1] - t[1] * n[0]]; const l = Math.hypot(...o) || 1, fuori = E[i][0] * o[0] + (E[i][2] - .012) * o[2] - (E[i][1] > Y(1.44) ? o[1] * .05 : 0) >= 0 ? 1 : -1, dietro = passo(.02, -.05, E[i][2]); o = o.map(v => v / l * fuori); const W = w * (i < 6 || i > E.length - 7 ? 1 : mix(1, .82, dietro)); pts.push(E[i].map((v, k) => v + o[k] * W * .82 + n[k] * .0035 + (k === 1 ? dietro * .001 : 0))); N[i] = n.map((v, k) => v - o[k] * -.18); }
    cx.add(pts, w, .0030, { tip: bavero ? .35 : 1, da: bavero ? .86 : .99, rad: bavero ? .35 : 1, seg: 44, giro: 8, ab: .8, ar: 1, massa: .8, nf: (p, u) => { const x = u * (N.length - 1), i = Math.min(N.length - 2, Math.floor(x)), t = x - i; return N[i].map((v, k) => mix(v, N[i + 1][k], t)); } }); return cx;
  };
  if (['goccia', 'basket', 'sparta'].includes(T.k)) out.bordo = () => { const c = new Ciocche(6), R0 = collo[0] * s, off = sp + .001, L = []; for (let i = 0; i <= 26; i++) { const a = i / 26 * 6.2832; let p = [Math.sin(a) * R0, Y(collo[1]) - .03, .012 + Math.cos(a) * R0]; for (let n = 0; n < 14; n++) { const h = .004, D = F.t, g = [D.d(p[0] + h, p[1], p[2]) - D.d(p[0] - h, p[1], p[2]), D.d(p[0], p[1] + h, p[2]) - D.d(p[0], p[1] - h, p[2]), D.d(p[0], p[1], p[2] + h) - D.d(p[0], p[1], p[2] - h)], l = Math.hypot(...g) || 1, e = D.d(...p) - off; p = p.map((v, k) => v - g[k] / l * e); const cy = (p[1] - Y(collo[1])) * 1.095, cz = (p[2] - .012) * .894, q = R0 / (Math.sqrt(p[0] * p[0] + cy * cy + cz * cz) || 1); p = [p[0] * q, Y(collo[1]) + (p[1] - Y(collo[1])) * q, .012 + (p[2] - .012) * q]; } L.push(p); }
    const pt = { tondo: 1, tip: 1, rad: 1, giro: 6 }; c.add(L, .0042 * s, .0042 * s, { ...pt, seg: 40, nf: () => [0, 1, 0] }); const [x, y, z] = L[0]; if (T.k === 'goccia') for (const q of [1, -1]) { c.add([[x, y, z + .005], [x + q * .014, y + .010, z + .010], [x + q * .030, y + .006, z + .006], [x + q * .026, y - .006, z + .007], [x + q * .010, y - .003, z + .009], [x, y, z + .006]], .0046 * s, .0022 * s, { ...pt, seg: 14, nf: () => [0, .3, 1] }); c.add([[x, y, z + .006], [x + q * .010, y - .016, z + .010], [x + q * .017, y - .036, z + .014]], .0044 * s, .0020 * s, { ...pt, seg: 7, nf: () => [0, .3, 1] }); } return c; };
  const vita = Y(f ? 1.045 : 1.015), corto = B.k === 'short', gl = (corto ? .62 : 1.0) * J.cos, bl = B.largo || 0;
  const gamba = (x, y, z) => { let d = 1e3; for (const k of ['L', 'R']) { const S = J['sti' + k], q = k === 'L' ? 1 : -1; const fondo = passo(J.gin, J.cav, y); let th = .0065 + .015 * bl + .0024 * Math.sin((y + Math.abs(x) * .7) * 74 + z * 18) * Math.exp(-(((y - J.anca + .055 * s) / .06) ** 2)) + (corto ? .012 * passo(J.anca, J.anca - gl, y) + .006 : 0) + fondo * (.003 + .026 * bl) + (B.k === 'jeans' ? .003 : 0);
      if (!corto) th += .0032 * Math.sin(y * 70 + z * 30) * (passo(J.cav + .16 * s, J.cav + .04 * s, y) + passo(.08, 0, Math.abs(y - J.gin)) * .7); if (B.k === 'cargo') { const a = x - (S[0] + q * .062 * s), b = y - (J.gin + .13 * s), c = z; th += .010 * passo(.01, -.01, Math.max(Math.abs(b) - .05, Math.abs(c) - .045)) * (a > -.05 * q ? 1 : 0); }
      let e = F['g' + k].d(x, y, z) - th; if (y < J.anca - .062 * s) e = Math.max(e, .0085 - q * x); d = Math.min(d, e); } return d; };
  const calzoni = lun => (x, y, z) => Math.max(smin(F.t.d(x, y, z) - .0085 - bl * .006, gamba(x, y, z), .03), intero ? -1 : y - vita, intero ? -1 : lun - y);
  if (B.k === 'gonna') {
    const oy = J.anca - (B.ampia ? .30 : .20) * s, a0 = (.110 + .045 * P.corpo.peso) * s, ap = B.ampia ? .62 : .27;
    out.sotto = (x, y, z) => { const t = clamp((vita - y) / (vita - oy), 0, 1), r = a0 + (vita - oy) * ap * Math.pow(t, .75) + .006 * Math.sin(Math.atan2(x, z) * 12) * t, rz = r * .80; const k = Math.sqrt((x / r) ** 2 + ((z + .004) / rz) ** 2); return Math.max(smin((k - 1) * rz, Math.min(F.t.d(x, y, z), F.gL.d(x, Math.max(y, J.anca), z), F.gR.d(x, Math.max(y, J.anca), z)) - .014, .03), intero ? -1 : y - vita, intero ? -1 : oy + .012 * Math.cos(Math.min(1, k) * 3) - y); };
    const c = calzoni(J.anca - .10 * s); out.intimo = (x, y, z) => Math.max(c(x, y, z) + .002, y - vita + .02); out.gonnaY = oy;
  } else out.sotto = calzoni(corto ? J.anca - gl : J.cav - .012 * s);
  out.vita = vita; out.topL = senzaTagli(out.top); out.sottoL = senzaTagli(out.sotto);
  const infilata = lungo > .92; if (B.k !== 'gonna' && infilata) out.cinta = () => { const c = new Ciocche(8), L = [], NN = [], y = vita - .013, off = Math.max(.0105 + bl * .006, sp + .0035); for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.2832, dx = Math.sin(a), dz = Math.cos(a); let R = .35; for (let n = 0; n < 24; n++) R -= (F.t.d(dx * R, y, dz * R) - off) * .9; L.push([dx * R, y, dz * R]); NN.push([dx, 0, dz]); } c.add(L, .0125 * s, .0030, { tip: 1, rad: 1, seg: 56, giro: 8, ab: .85, ar: 1, massa: .6, nf: p => { const l = Math.hypot(p[0], p[2]) || 1; return [p[0] / l, 0, p[2] / l]; } }); return { c, z: L[0][2], y }; };
  if (A.grembiule) out.grembiule = (x, y, z) => { const e = smin(F.t.d(x, Math.max(y, Y(.98)), z), Math.min(F.gL.d(x, Math.max(y, J.anca), z), F.gR.d(x, Math.max(y, J.anca), z)), .05) - .021 - passo(J.anca, J.anca - .24 * s, y) * .014 - .003 * Math.sin(x * 60) * passo(vita, J.anca - .1, y); return Math.max(e - .003, y - vita - .012, J.anca - .25 * s - y, Math.abs(x) - .118 * s, .02 - z); };
  if (T.k === 'salopette') out.pettorina = (x, y, z) => { const e = F.t.d(x, y, z) - .012 - sp; const petto = Math.max(Math.abs(x) - .088 * s, y - Y(1.33), Y(1.0) - y, -z), bret = Math.max(Math.abs(Math.abs(x) - .072 * s) - .016, Y(1.28) - y), vit = y - Y(1.05); return Math.max(Math.abs(e - .003) - .0095, Math.min(petto, bret, Math.max(vit, Y(.94) - y))); };
  if (T.k === 'gilet') { out.gilet = (x, y, z) => Math.max(Math.abs(F.t.d(x, y, z) - .012 - sp) - .011, Y(.96) - y, y - Y(1.44), Math.abs(x) - .150 * s - (Y(1.42) - y) * .25, z > 0 ? .030 - Math.abs(x) + Math.max(0, y - Y(1.2)) * .35 : -1); }
  if (T.k === 'couture') out.volant = (x, y, z) => { const a = Math.atan2(x, z); return smax(Math.abs(F.t.d(x, y, z) - .020 - .010 * Math.sin(a * 14)) - .010, Math.abs(y - Y(1.385) - .008 * Math.sin(a * 7)) - .024, .008); };
  return { ...out, F, manica, orlo };
}
function scarpa(J, k, stivali) {
  const s = J.s, q = k === 'L' ? 1 : -1, A = J['pie' + k], x = A[0], f = new Forma(.026), g = new Forma(.03);
  f.cap([x, .046 * s, -.044 * s], [x + q * .003, .040 * s, .050 * s], .0345 * s, .0330 * s).ell([x + q * .005, .031 * s, .098 * s], [.0385 * s, .0290 * s, .0540 * s]).cap([x + q * .001, .058 * s, .010 * s], [x + q * .004, .040 * s, .070 * s], .0290 * s, .0270 * s).cap([x, .06 * s, -.026 * s], [x, (stivali ? .24 : .098) * s, -.018 * s], .0365 * s, (stivali ? .0560 : .0355) * s);
  g.cap([x, .012 * s, -.044 * s], [x + q * .003, .012 * s, .040 * s], .0365 * s, .0365 * s).ell([x + q * .005, .012 * s, .096 * s], [.0405 * s, .05 * s, .0585 * s]);
  const alt = (stivali ? .27 : .104) * s, su = (a, y, b) => Math.max(f.d(a, y, b), .014 * s - y, y - alt + (stivali ? 0 : passo(-.02, .03, b) * .010 * s));
  const suola = (a, y, b) => Math.max(g.d(a, .012 * s, b) - .0025, y - (.0235 + .004 * passo(.09, .15, b)) * s, -y + .0005);
  const lacci = () => { const c = new Ciocche(4); for (let i = 0; i < 4; i++) { const z = (.022 + i * .0135) * s, L = []; for (let j = 0; j <= 4; j++) { const X = x + q * .003 + (j - 2) * .0085 * s; let y = .13 * s; for (let n = 0; n < 20; n++) y -= f.d(X, y, z + (j - 2) * (i % 2 ? .0016 : -.0016)) * .9; L.push([X, y + .0014, z + (j - 2) * (i % 2 ? .0016 : -.0016)]); } c.add(L, .0030 * s, .0018 * s, { tip: 1, rad: 1, seg: 6, giro: 6, ab: .85, ar: 1, nf: () => [0, 1, .5] }); } return c; };
  return { su, suola, x, lacci: stivali ? null : lacci };
}

/* ---------- mani ---------- */
function mano(J, k, aperta, guanto = 0) {
  const d = J.dir[k], W = J['man' + k], n = k === 'L' ? [sa, ca, 0] : [-sa, ca, 0], s = J.s * 1.24; // n = dorso, z = pollice
  const p = (a, t, b) => [W[0] + (d[0] * a + n[0] * b) * s, W[1] + (d[1] * a + n[1] * b) * s, W[2] + t * s];
  const h = new Forma(.012), g = guanto;
  h.cap(p(-.02, 0, 0), p(.015, 0, 0), .0225 * s + g, .023 * s + g);
  if (!aperta) {
    for (let i = 0; i < 4; i++) { const t = .029 - i * .0195, r = (.0115 - (i === 3 ? .0015 : 0)) * s + g; h.cap(p(.02, t * .8, .004), p(.066 - i * .002, t, .010), .013 * s + g, r, .010).cap(p(.066 - i * .002, t, .010), p(.080 - i * .003, t, -.014), r, r, .004).cap(p(.080 - i * .003, t, -.014), p(.050, t, -.032), r, r * .95, .004); }
    h.cap(p(.012, .022, -.010), p(.045, .040, -.022), .014 * s + g, .012 * s + g, .012).cap(p(.045, .040, -.022), p(.068, .012, -.038), .012 * s + g, .0105 * s + g, .004);
  } else {
    for (let i = 0; i < 4; i++) { const t = .029 - i * .0195, r = .0105 * s + g, L = .135 + [.004, .016, .010, -.012][i]; h.cap(p(.02, t * .8, 0), p(.072, t, .003), .013 * s + g, r, .012).cap(p(.072, t, .003), p(.105, t * 1.12, -.001), r, r * .95, .003).cap(p(.105, t * 1.12, -.001), p(L, t * 1.18, -.012), r * .95, r * .8, .003); }
    h.cap(p(.012, .022, -.006), p(.045, .050, -.012), .014 * s + g, .0115 * s + g, .012).cap(p(.045, .050, -.012), p(.074, .066, -.018), .0115 * s + g, .0095 * s + g, .004);
  }
  const c = p(.05, 0, 0); return { f: h, lo: [c[0] - .13, c[1] - .13, c[2] - .09], hi: [c[0] + .13, c[1] + .13, c[2] + .10] };
}

/* ---------- montaggio ---------- */
/* tipo: 0 pelle, 1 tessuto, 2 capelli, 3 cuoio/gomma, 4 metallo, 5 raso · zona: 0 nessuna, 1 sopra, 2 sotto */
class Maglia {
  constructor() { this.pos = []; this.nor = []; this.col = []; this.si = []; this.sw = []; this.dat = []; this.uv = []; this.tg = []; this.idx = []; }
  /* ciocche e montature: gia fatte di punti, qui si portano nel corpo */
  mettiC(c, o) { // o: C centro, hs scala, col(tono, lungo, x, y, z, ao), tipo, pesi, spess
    const b = this.pos.length / 3, n = c.pos.length / 3; for (let i = 0; i < n; i++) { const e = [c.pos[i * 3], c.pos[i * 3 + 1], c.pos[i * 3 + 2]], x = o.C[0] + e[0] * o.hs, y = o.C[1] + e[1] * o.hs, z = o.C[2] + e[2] * o.hs; this.pos.push(x, y, z); this.nor.push(c.nor[i * 3], c.nor[i * 3 + 1], c.nor[i * 3 + 2]); this.tg.push(0, 0, 0); if (o.liscio) this.uv.push(.9995, .9995); else this.uv.push(c.uv[i * 2], c.uv[i * 2 + 1]);
      this.col.push(...(typeof o.col === 'function' ? o.col(c.tn[i * 2], c.tn[i * 2 + 1], ...e) : o.col)); this.peso(o.pesi(x, y, z)); this.dat.push(Math.round(clamp(c.ao[i], 0, 1) * 255), o.tipo * 40, Math.round((o.spess ?? 1) * 200), 0); }
    for (const i of c.idx) this.idx.push(b + i); }
  peso(p) { const w = Object.entries(p).sort((a, q) => q[1] - a[1]).slice(0, 4), t = w.reduce((a, q) => a + q[1], 0), wi = w.map(q => Math.round(q[1] / t * 255)); wi[0] += 255 - wi.reduce((a, q) => a + q, 0); for (let q = 0; q < 4; q++) { this.si.push(w[q] ? +w[q][0] : 0); this.sw.push(w[q] ? wi[q] : 0); } }
  metti(m, o) { // o: col(x,y,z,i)->rgb, tipo, pesi(x,y,z)->{osso:peso}, ao(x,y,z,nx,ny,nz), uv(x,y,z,fronte), via(x,y,z)->bool, spess
    const n = m.pos.length / 3, mappa = new Map(), via = o.via ? new Uint8Array(n) : null;
    if (via) for (let i = 0; i < n; i++) via[i] = o.via(m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]) ? 1 : 0;
    const v = (i, lato) => { const K = o.uv ? i * 2 + lato : i; let j = mappa.get(K); if (j !== undefined) return j; j = this.pos.length / 3; mappa.set(K, j);
      const x = m.pos[i * 3], y = m.pos[i * 3 + 1], z = m.pos[i * 3 + 2], a = m.nor[i * 3], b = m.nor[i * 3 + 1], c = m.nor[i * 3 + 2];
      this.pos.push(x, y, z); this.nor.push(a, b, c); this.col.push(...(typeof o.col === 'function' ? o.col(x, y, z, a, b, c) : o.col));
      this.peso(o.pesi(x, y, z)); this.tg.push(...(o.tg ? o.tg(x, y, z, a, b, c).map(q => Math.round(q * 127)) : [0, 0, 0]));
      this.dat.push(Math.round(clamp(o.ao ? o.ao(x, y, z, a, b, c) : 1, 0, 1) * 255), o.tipo * 40, Math.round((typeof o.spess === 'function' ? o.spess(x, y, z) : o.spess ?? 1) * 200), o.velo ? Math.round(o.velo(x, y, z, a, b, c) * 255) : 0);
      if (o.uv) { const u = o.uv(x, y, z, lato); this.uv.push(u[0], u[1]); } else this.uv.push(.9995, .9995); return j; };
    for (let t = 0; t < m.idx.length; t += 3) { const a = m.idx[t], b = m.idx[t + 1], c = m.idx[t + 2]; if (via && via[a] && via[b] && via[c]) continue; const nz = m.nor[a * 3 + 2] + m.nor[b * 3 + 2] + m.nor[c * 3 + 2], l = nz >= 0 ? 1 : 0; this.idx.push(v(a, l), v(b, l), v(c, l)); }
  }
}

/** Costruisce la figura. q = lato delle celle in metri (più piccolo = più dettaglio). */
export function costruisci(P, nAbito = 0, q = .0135) {
  const leggero = q > .025; // per il pubblico: stesse forme, molti meno triangoli
  const J = scheletro(P), s = J.s, A = P.abiti[nAbito] || P.abiti[0], F = forme(P, J), V = vestiti(P, A, J), pesi = pesatore(J), M = new Maglia(), MT = new Maglia();
  const pelle = rgb(P.pelle), hs = J.hs, C = J.C, f = P.s === 'f', stivali = A.sotto.stivali;
  const corpo = (x, y, z) => { let d = smin(F.t.d(x, y, z), Math.min(F.gL.d(x, y, z), F.gR.d(x, y, z)), .045); return smin(d, Math.min(F.bL.d(x, y, z), F.bR.d(x, y, z)), .035); };
  const S = { L: scarpa(J, 'L', stivali), R: scarpa(J, 'R', stivali) }, tuttoV = (x, y, z) => Math.min(V.top(x, y, z), V.intimo ? V.intimo(x, y, z) : V.sotto(x, y, z), S.L.su(x, y, z), S.R.su(x, y, z));
  const fuori = (x, y, z) => Math.min(tuttoV(x, y, z), corpo(x, y, z), V.intimo ? V.sotto(x, y, z) : 1e3);
  const ao = (x, y, z, a, b, c) => { let o = 0; for (const h of [.03, .075]) o += clamp((h - fuori(x + a * h, y + b * h, z + c * h)) / h, 0, 1); return 1 - o * .42; };
  const Xm = Math.max(J.avaL[0], J.manL[0]) + .06, lo = [-Xm, -.01, -.24], hi = [Xm, C[1] - .03, .24];
  const pesiV = (x, y, z) => { const w = pesi(x, y, z); if (w[O.collo] || w[O.testa]) { w[O.petto] = (w[O.petto] || 0) + (w[O.collo] || 0) + (w[O.testa] || 0); delete w[O.collo]; delete w[O.testa]; } return w; }; // gli abiti non seguono la testa
  const uvS = (x, y, z, fr) => { const u = clamp((x / J.shX + 2.3) / 4.6, 0, 1), v = clamp(((y - J.anca) / (J.braL[1] - J.anca) + .5) / 1.75, 0, 1); return [(fr ? 0 : .5) + (fr ? u : 1 - u) * .498 + .001, .5 + v * .498 + .001]; };
  const uvG = (x, y, z, fr) => { const u = clamp((x / J.shX + 1.6) / 3.2, 0, 1), v = clamp(y / J.anca / 1.2, 0, 1); return [(fr ? 0 : .5) + (fr ? u : 1 - u) * .498 + .001, v * .497 + .001]; };
  // pelle
  M.metti(scolpisci(corpo, lo, hi, q), { col: (x, y, z, a, b, c) => pelle, tipo: 0, pesi, ao, via: (x, y, z) => tuttoV(x, y, z) < -.0030 || (stivali && y < .235 * s) || (V.intimo && y > V.gonnaY + .035 && V.sotto(x, y, z) < -.012) || Math.hypot(x, y - C[1], z - C[2]) < .075 });
  // sotto e sopra
  const B = A.sotto, T = A.top, cB = rgb(B.c), cT = rgb(T.c), pg = (x, y, z) => { const w = pesi(x, y, z, .05); return w; };
  const hiG = [.32 * s, V.vita + .03, .30], loG = [-.36 * s, .02, -.30];
  if (V.intimo) { M.metti(scolpisci(V.intimo, [-.3, J.anca - .2, -.24], [.3, V.vita + .02, .24], q), { col: tono(rgb(B.c), -.35), tipo: 1, pesi, ao, via: (x, y, z) => y > V.gonnaY + .05 && V.sotto(x, y, z) < -.016 });
    const nB = B.k === 'gonna' && (T.k === 'goccia' || (T.k === 'vneck' && T.c === B.c)); // vestito intero
    M.metti(scolpisci(V.sotto, [-.5, V.gonnaY - .02, -.42], [.5, V.vita + .02, .42], q, V.sottoL), { col: cB, tipo: 1, uv: uvG, ao, pesi: (x, y, z) => { const t = passo(V.vita - .07, V.gonnaY + .06, y) * .86, w = { [O.bacino]: 1 - t }, a = passo(-.085, .085, x); w[O.cosL] = t * a; w[O.cosR] = t * (1 - a); return w; } }); }
  else M.metti(scolpisci(V.sotto, loG.map((v, i) => i === 0 ? -.36 : v), [.36, V.vita + .03, .30], q, V.sottoL), { col: cB, tipo: T.k === 'raso' ? 1 : 1, uv: uvG, pesi, ao });
  M.metti(scolpisci(V.top, [-Xm, V.orlo - .03, -.30], [Xm, J.Y(1.58), .30], q, V.topL), { col: (x, y, z) => (T.k === 'giubbino' && z > .02 && Math.abs(x) < .045 * s) || ((T.k === 'blazer' || T.k === 'torero') && z > .02 && Math.abs(x) < (y - J.Y(1.02)) * .20) ? rgb(T.c2) : ((T.k === 'fascia' || T.k === 'sala') && T.k === 'fascia' && z > .02 && y > J.Y(1.14) && Math.abs(x) < (y - J.Y(1.13)) * .24) ? [244, 241, 234] : cT, tipo: T.k === 'raso' || T.k === 'couture' ? 5 : 1, uv: uvS, pesi: pesiV, ao: (x, y, z, a, b, c) => Math.max(ao(x, y, z, a, b, c), .74) });
  const scollo = (g, l, h, col, tipo = 1, qq = q * .75, ps = pesi) => M.metti(scolpisci(g, l, h, qq), { col, tipo, pesi: ps, ao });
  if (V.colletto) M.mettiC(V.colletto(), { C: [0, 0, 0], hs: 1, liscio: 1, tipo: 1, pesi: pesiV, spess: .8, col: T.k === 'gilet' || T.k === 'fascia' ? (T.k === 'gilet' ? rgb(T.c2) : [244, 241, 234]) : T.k === 'altavis' ? rgb(T.c) : tono(cT, cT[0] + cT[1] + cT[2] < 200 ? .10 : -.03) });
  if (V.bordo) { const c = V.bordo(); M.mettiC(c, { C: [0, 0, 0], hs: 1, liscio: 1, tipo: T.k === 'goccia' ? 5 : 1, pesi: pesiV, spess: .5, col: rgb(T.c2) }); }
  if (V.cinta && B.k !== 'short') { const { c, y, z } = V.cinta(); M.mettiC(c, { C: [0, 0, 0], hs: 1, liscio: 1, tipo: 3, pesi, spess: .5, col: A.cintura || A.grembiule ? rgb(A.cintura || A.grembiule) : tono(cB, -.45) }); const f0 = new Ciocche(2), w = .0165 * s, h = .0125 * s, P0 = []; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832, ca = Math.cos(a), sa = Math.sin(a), R = Math.pow(Math.pow(Math.abs(ca), 5) + Math.pow(Math.abs(sa), 5), -.2); P0.push([ca * R * w, y + sa * R * h, z + .0045]); } f0.anello(P0, .0020 * s, 6); M.mettiC(f0, { C: [0, 0, 0], hs: 1, liscio: 1, tipo: 4, pesi, spess: .3, col: [206, 196, 172] }); }
  if (V.grembiule) scollo(V.grembiule, [-.28, J.anca - .30, -.24], [.28, V.vita + .03, .24], rgb(A.grembiule), 1, .0085);
  if (V.pettorina) scollo(V.pettorina, [-.26, J.Y(.93), -.24], [.26, J.Y(1.50), .24], cB, 1, .0085);
  if (V.gilet) scollo(V.gilet, [-.28, J.Y(.94), -.24], [.28, J.Y(1.48), .24], cT, 3, .0085);
  if (T.k === 'gilet') { const cx = .075 * s, cy = J.Y(1.285), st = (x, y) => { const a = Math.atan2(x - cx, y - cy), R = Math.hypot(x - cx, y - cy), k = Math.PI / 5, m = ((a % (2 * k)) + 2 * k) % (2 * k) - k; return R * Math.cos(k - Math.abs(m)) * 1.0 - .0125 * s - R * Math.sin(Math.abs(m)) * 0; }; scollo((x, y, z) => Math.max(st(x, y), Math.abs(F.t.d(x, y, z) - .0275) - .0028, -z), [cx - .035, cy - .035, .04], [cx + .035, cy + .035, .20], [240, 192, 74], 4, .0036); }
  if (V.volant) scollo(V.volant, [-.26, J.Y(1.33), -.24], [.26, J.Y(1.44), .24], rgb(T.c2), 5, .0075);
  // polsi, orologio, ginocchiere, guanti
  const anello = (k, a, b, r, l, col, tipo) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], n = Math.hypot(...d), u = d.map(v => v / n); scollo((x, y, z) => { const X = x - a[0], Yy = y - a[1], Z = z - a[2], t = X * u[0] + Yy * u[1] + Z * u[2], e = Math.sqrt(Math.max(0, X * X + Yy * Yy + Z * Z - t * t)); return smax(e - r, Math.abs(t) - l, .006); }, a.map(v => v - .09), a.map(v => v + .09), col, tipo, .008, () => ({ [O[k]]: 1 })); };
  if (A.polsi) for (const k of ['L', 'R']) if (k === 'L' || P.id !== 'paolo') anello('ava' + k, add(J['man' + k], J.dir[k], -.045 * s), J['man' + k], .034 * s, .024 * s, rgb(A.polsi), 1);
  if (A.orologio) { anello('avaL', add(J.manL, J.dir.L, -.028 * s), J.manL, .033 * s, .009 * s, rgb('#2a2a30'), 3); const w = add(add(J.manL, J.dir.L, -.028 * s), [sa, ca, 0], .030 * s); scollo((x, y, z) => Math.hypot(x - w[0], y - w[1], z - w[2]) - .0165, w.map(v => v - .03), w.map(v => v + .03), rgb(A.orologio), 4, .005, () => ({ [O.avaL]: 1 })); }
  if (A.ginocchiere) for (const k of ['L', 'R']) { const g = J['sti' + k]; scollo((x, y, z) => Math.max(F['g' + k].d(x, y, z) - .013 - .008 * passo(.02, .06, z), Math.abs(y - g[1]) - .06 * s), g.map(v => v - .13), g.map(v => v + .13), rgb(A.ginocchiere), 1); }
  const cM = A.guanti ? rgb(A.guanti) : pelle, tM = A.guanti ? 3 : 0;
  for (const k of ['L', 'R']) for (const ap of [0, 1]) { const h = mano(J, k, ap, A.guanti ? .003 : 0); M.metti(scolpisci((x, y, z) => h.f.d(x, y, z), h.lo, h.hi, leggero ? .012 : .0062), { col: cM, tipo: tM, spess: .7, pesi: () => ({ [O[(ap ? 'pal' : 'man') + k]]: 1 }) }); if (A.guanti && !ap) anello('ava' + k, add(J['man' + k], J.dir[k], -.022 * s), J['man' + k], .036 * s, .016 * s, tono(cM, -.2), 3); }
  // scarpe
  const cS = rgb(A.scarpe), chiara = cS[0] + cS[1] + cS[2] > 560, cSu = stivali || A.scarpe === '#1c1922' || A.scarpe === '#1f1b22' ? tono(cS, .12) : chiara ? tono(cS, -.14) : [244, 240, 232];
  for (const k of ['L', 'R']) { const c = S[k], x = c.x, ps = (a, y) => { const t = stivali ? passo(.09 * s, .16 * s, y) : passo(.085 * s, .13 * s, y) * .5; return { [O['pie' + k]]: 1 - t, [O['sti' + k]]: t }; };
    M.metti(scolpisci(c.su, [x - .08, 0, -.12], [x + .08, (stivali ? .29 : .14) * s, .19], .0095), { col: (a, y, b) => b > .085 * s && y < .060 * s && !stivali ? tono(cS, chiara ? -.05 : .10) : cS, tipo: 3, pesi: ps, ao });
    M.metti(scolpisci(c.suola, [x - .08, -.01, -.12], [x + .08, .040 * s, .19], .0095), { col: cSu, tipo: 3, pesi: ps });
    if (c.lacci && !leggero && ['jeans', 'cargo', 'short', 'pantaloni'].includes(A.sotto.k)) M.mettiC(c.lacci(), { C: [0, 0, 0], hs: 1, liscio: 1, tipo: 1, pesi: ps, spess: .4, col: chiara ? tono(cS, -.10) : [240, 236, 228] }); }
  // testa, capelli, barba
  const cH = rgb(P.capelli), cH2 = P.capelli2 ? rgb(P.capelli2) : null, loc = (x, y, z) => [(x - C[0]) / hs, (y - C[1]) / hs, (z - C[2]) / hs], Tt = formaTesta(P), nT = () => ({ [O.testa]: 1 });
  const corpoD = (x, y, z) => { const X = C[0] + x * hs, Y0 = C[1] + y * hs, Z = C[2] + z * hs, t = F.t.d(X, Y0, Z), cl = V.colletto ? .015 * passo(-.27, -.18, y) : 0; return (Math.abs(X) < (V.colletto ? .124 : .108) * s ? Math.min(V.top(X, Y0, Z), t, V.gilet ? V.gilet(X, Y0, Z) - .004 : 1) - cl : t - .014 - cl * 1.4) / hs; }; // le braccia si muovono: i capelli non ci si appoggiano
  const H = capelli(P, Tt, corpoD, leggero);
  const pH = (x, y, z) => { const b = J.cap1[1], t = passo(b - .06, b - .16, y); if (!t) return { [O.testa]: 1 }; if (z > C[2] + .02) return { [O.testa]: 1 - t * .92, [O.petto]: t * .84, [O.cap1]: t * .08 }; const u = passo(J.cap2[1] + .02, J.cap2[1] - .08, y), w = passo(J.cap3[1] + .02, J.cap3[1] - .08, y); return { [O.testa]: 1 - t, [O.cap1]: t * (1 - u), [O.cap2]: t * u * (1 - w), [O.cap3]: t * u * w }; };
  const colH = (tn, x, y, z) => { let b = cH; if (cH2) b = b.map((v, i) => mix(v, cH2[i], clamp(passo(-.02, -.26, y) * (P.punte ?? .55) + (tn > .5 ? 1 : 0) * (P.schiariture ?? 0), 0, 1))); else if (tn !== .5) b = tono(b, (tn - .5) * .05); if (P.radici) b = b.map((v, i) => mix(v, rgb(P.radici)[i], passo(.095, .135, y) * .55)); if (H.rasa) { const r = H.rasa(x, y, z); if (r) b = b.map((v, i) => mix(v, pelle[i], r)); } return b.map(v => Math.round(v)); };
  M.mettiC(H.c, { C, hs, col: (tn, u, x, y, z) => colH(tn, x, y, z), tipo: 2, pesi: pH, spess: .85 });
  M.metti(scolpisci((x, y, z) => { const e = loc(x, y, z); return H.massa(e[0], e[1], e[2]) * hs; }, [C[0] - .125 * hs, C[1] - .125 * hs, C[2] - .150 * hs], [C[0] + .125 * hs, C[1] + .160 * hs, C[2] + .130 * hs], leggero ? .017 : .0082, (x, y, z) => { const e = loc(x, y, z); return H.liscia(e[0], e[1], e[2]) * hs; }), { tipo: 2, spess: (x, y, z) => { const e = loc(x, y, z); return H.liscia(e[0], e[1], e[2]) < -.0012 ? .30 : 1; }, pesi: nT, tg: (x, y, z) => { const e = loc(x, y, z), h = .0018, m = H.massa, g = [m(e[0] + h, e[1], e[2]) - m(e[0] - h, e[1], e[2]), m(e[0], e[1] + h, e[2]) - m(e[0], e[1] - h, e[2]), m(e[0], e[1], e[2] + h) - m(e[0], e[1], e[2] - h)], l = Math.hypot(...g) || 1; return g.map(v => v / l); }, via: (x, y, z) => { const e = loc(x, y, z); return Tt.cranio.d(e[0], e[1], e[2]) < -.0050; }, col: (x, y, z) => { const e = loc(x, y, z); return colH(.5, e[0], e[1], e[2]); } });
  const uvT = (x, y, z, fr) => { const e = loc(x, y, z); return fr ? [clamp(.5 + e[0] / .2, 0, 1), clamp(.5 + e[1] / .25, 0, 1)] : [.9995, .9995]; }, dentroOr = (ax, y, z) => passo(1.15, .75, Math.hypot((y + .007) / .0150, (z + .008) / .0100)) * passo(Tt.ax0 + .002, Tt.ax0 + .006, ax);
  const velo = (x, y, z, a, b, c) => 1 - passo(.010, .030, loc(x, y, z)[2]) * passo(.06, .20, c);
  if (H.barba) MT.metti(scolpisci((x, y, z) => { const e = loc(x, y, z); return H.barba(e[0], e[1], e[2]) * hs; }, [C[0] - .110 * hs, C[1] - .125 * hs, C[2] - .080 * hs], [C[0] + .110 * hs, C[1] + .030 * hs, C[2] + .118 * hs], leggero ? .016 : .0076), { tipo: 1, uv: (x, y, z, fr) => uvT(x, y, z, fr), velo, pesi: nT, spess: .8, via: (x, y, z) => { const e = loc(x, y, z); return Tt.cranio.d(e[0], e[1], e[2]) < -.0040; }, col: tono(cH, .05) });
  if (P.orecchini) { const c = new Ciocche(9), X = Tt.ax0 + .0110; for (const q of [1, -1]) { if (P.orecchini === 'punto') c.add([[q * X, -.0300, -.006], [q * X, -.0340, -.006]], .0052, .0052, { tondo: 1, tip: 1, rad: 1, seg: 5, giro: 10, nf: () => [0, 0, 1] }); else { let y = -.036; for (let i = 0; i < 4; i++) { const r = .0056 + i * .0014; c.add([[q * (X + .001), y, -.004], [q * (X + .001), y - r * 1.9, -.004]], r, r * .8, { tondo: 1, tip: .55, da: .35, rad: .55, seg: 7, giro: 10, nf: () => [0, 0, 1] }); y -= r * 1.9; } } } M.mettiC(c, { C, hs, col: P.orecchini === 'punto' ? [255, 236, 190] : [226, 230, 240], tipo: 4, pesi: nT, spess: .7 }); }
  if (P.occhiali) M.mettiC(occhiali(P, Tt), { C, hs, col: [30, 24, 34], tipo: 3, pesi: nT, spess: .35 });
  if (P.occhialiTesta || A.occhialiTesta) { const c = new Ciocche(5); for (const q of [1, -1]) { const pts = []; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.2832, x = q * .038 + Math.cos(a) * .0300, b = Math.sin(a) * .0245; pts.push([x, .118 - x * x * 5 + b * .62, .078 + b * -.62 - x * x * 3]); } c.anello(pts, .0042, 8); } M.mettiC(c, { C, hs, col: [122, 66, 36], tipo: 4, pesi: nT, spess: .6 }); }
  MT.metti(scolpisci((x, y, z) => { const e = loc(x, y, z); return Tt.d(e[0], e[1], e[2]) * hs; }, [C[0] - .112 * hs, C[1] - .125 * hs, C[2] - .120 * hs], [C[0] + .112 * hs, C[1] + .130 * hs, C[2] + .118 * hs], leggero ? .016 : .0076), { tipo: 0, uv: uvT, velo, pesi: nT, spess: 1, via: (x, y, z) => H.massa(...loc(x, y, z)) < -.0040,
    col: (x, y, z) => { const e = loc(x, y, z), o = Tt.scoperte ? dentroOr(Math.abs(e[0]), e[1], e[2]) : 0; return pelle.map((v, i) => Math.round(mix(v, [196, 92, 78][i], o * .42))); }, ao: (x, y, z, a, b, c) => 1 - .30 * passo(-.25, -.85, b) });
  return { J, corpo: M, testa: MT, P, A };
}
