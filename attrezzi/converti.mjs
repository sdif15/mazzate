// Trasforma i tratti esportati in pose del gioco (js/clip.js).
import fs from 'fs';
import { Scheletro, posa, NP, vec, specchia } from '../js/posa.js';
import { scheletro } from '../js/corpo.js'; import { PER } from '../js/personaggi.js'; import { O as OS } from '../js/corpo.js'; import { leggi } from '../js/anim.js';
const G = JSON.parse(fs.readFileSync(process.argv[2])), CFG = JSON.parse(fs.readFileSync(new URL('./clip.json', import.meta.url))), D = Math.PI / 180, { hypot, min, max, atan2, asin, abs, sin, cos } = Math;
const J = scheletro(PER.sdif), sch = new Scheletro(J), { app, mul, tr, piu, meno, un, sc, cr, eul, orto, asse } = vec, gam = J.cos + J.sti, brac = J.up + J.fo;
const angoli = A => { const p = asin(max(-1, min(1, -A[5]))); return [p / D, atan2(A[2], A[8]) / D, atan2(A[3], A[4]) / D]; };
const giroGiu = d => { const n = hypot(d[2], d[0]); return n < 1e-5 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : vec.giro([-d[2] / n, 0, d[0] / n], atan2(n, -d[1])); };
const stat = {};
function clip(nome, c) {
  const g = G[c.da || nome], F = g.frames, n = F.length, P = F.map(() => new Float64Array(NP)); let prec = null;
  const hit = F.findIndex(f => f.x === g.h), hh = F[hit].hip;
  for (const [k, il, ip, ik] of [['L', 27, 39, 33], ['R', 30, 41, 36]]) {
    F.forEach((f, i) => { const r = angoli(f.P); P[i].set(app(tr(eul(0, r[1] * D * .55, 0)), orto(f['g' + k].p, un(f['g' + k].c))), ik); });
  }
  for (const [k, im, ie] of [['L', 15, 21], ['R', 18, 24]]) F.forEach((f, i) => { P[i].set(f['b' + k].m, im); P[i].set(orto(f['b' + k].p, un(f['b' + k].m)), ie); });
  F.forEach((f, i) => {
    const o = P[i], r = angoli(f.P), T = angoli(mul(tr(f.P), f.T)), H = angoli(f.H);
    if (prec) for (const [a, b] of [[r, prec.r], [T, prec.T], [H, prec.H]]) for (let x = 0; x < 3; x++) a[x] -= 360 * Math.round((a[x] - b[x]) / 360); prec = { r, T, H };
    o.set(r, 6); o.set(T, 9); o.set([H[0], H[1], H[2]], 12);
    const hipH = [f.hip[0] - hh[0], 0, f.hip[2] - hh[2]]; const hipA = {}; let by = 1e9; const lif = {};
    for (const k of ['L', 'R']) { hipA[k] = app(f.P, meno(J['cos' + k], J.bacino)); const L = f['g' + k], Rf = L.R, pit = max(-30, min(85, asin(max(-1, min(1, -app(Rf, [0, 0, 1])[1]))) / D)); const rialzo = (pit > 0 ? sin(min(pit * D, 1.4)) * .125 : -sin(pit * D) * .02) * J.s / gam; lif[k] = { pit, r: rialzo, l: max(0, L.alt - rialzo) }; if (lif[k].l < .035) lif[k].l = 0; }
    // altezza del bacino: il piede d'appoggio sta a terra
    for (const k of ['L', 'R']) { const y = J.cav + lif[k].l * gam + lif[k].r * gam - f['g' + k].c[1] * gam - hipA[k][1]; by = min(by, (y - J.bacino[1]) / gam); }
    o[1] = by; o[0] = hipH[0]; o[2] = hipH[2];
    for (const [k, il, ip] of [['L', 27, 39], ['R', 30, 41]]) {
      const c = f['g' + k].c, A = [hipA[k][0] / gam + o[0], 0, hipA[k][2] / gam + o[2]], y = J.bacino[1] + by * gam + hipA[k][1] + c[1] * gam; let l = (y - J.cav) / gam - lif[k].r; if (l < .03) l = 0; o[il] = A[0] + c[0]; o[il + 1] = l; o[il + 2] = A[2] + c[2];
      const d = app(f['g' + k].R, [0, 0, 1]), yw = atan2(d[0], d[2]) / D; o[ip] = lif[k].pit; o[ip + 1] = yw; // l'inclinazione in aria si sistema sotto
    }
  });
  // il piede in aria nel gioco segue la tibia: cerco l'inclinazione che somiglia di più a quella vera
  F.forEach((f, i) => { const o = P[i]; for (const [k, il, ip] of [['L', 27, 39], ['R', 30, 41]]) { if (o[il + 1] < .08) continue; let best = 9, bp = o[ip]; const q = Float64Array.from(o), l0 = o[il + 1]; for (let a = -34; a <= 62; a += 4) { q[ip] = a; const s = sch.risolvi(q), R = s.R[OS['pie' + k]], x = app(R, [0, 0, 1]), t = app(f['g' + k].R, [0, 0, 1]), e = 1 - sc(x, t) + abs(a) * .0004; if (e < best) { best = e; bp = a; } } const rial = a => (a > 0 ? sin(min(a * D, 1.4)) * .125 : -sin(a * D) * .02) * J.s / gam; o[il + 1] = max(0, l0 + rial(o[ip]) - rial(bp)); o[ip] = bp; } });
  // yaw dei piedi continuo
  for (const ip of [40, 42]) for (let i = 1; i < n; i++) P[i][ip] -= 360 * Math.round((P[i][ip] - P[i - 1][ip]) / 360);
  // varianti: calcio più basso, ginocchio che resta piegato, ritorno per la stessa strada
  if (c.abbassa) { const [k, q, ro] = c.abbassa, i0 = k === 'L' ? 27 : 30, x = k === 'L' ? .1 : -.1; for (const o of P) { o[8] *= ro; o[6] = o[6] * ro; o[11] *= ro; o[9] *= ro; o[14] *= ro; if (o[i0 + 1] < .02) continue; const h = .99 + o[1], vx = o[i0] - x - o[0], vy = o[i0 + 1] - h, vz = o[i0 + 2] - o[2], l = min(.985, hypot(vx, vy, vz)), y = o[i0 + 1] * q - h, or = hypot(vx, vz) || 1, no = Math.sqrt(max(0, l * l - y * y)); o[i0 + 1] *= q; o[i0] = x + o[0] + vx / or * no; o[i0 + 2] = o[2] + vz / or * no; } }
  if (c.ascia) { const H = P[hit], [x0a, y0a, z0a] = [H[30] + .1 - H[0], H[31] - .99 - H[1], H[32] - H[2]], a0 = atan2(y0a, z0a); for (let i = hit + 1; i < n; i++) { const u = min(1, (i - hit) / 9), a = a0 + (-1.15 - a0) * u * u; if (u < 1 || P[i][31] > .3) { P[i][30] = P[i][0] - .1 + x0a * (1 - u); P[i][31] = max(0, .99 + P[i][1] + sin(a) * .97); P[i][32] = P[i][2] + cos(a) * .97; P[i][41] = -20; } } }
  if (c.allunga) { const [k, im, l] = c.allunga; for (let i = 0; i < n; i++) { const w = Math.exp(-(((i - hit) / 3.5) ** 2)), v = [P[i][im], P[i][im + 1], P[i][im + 2]], q = hypot(...v), s = 1 + (l / q - 1) * w; for (let a = 0; a < 3; a++) P[i][im + a] *= s; } }
  if (c.tieniGamba) { const k = c.tieniGamba, i0 = k === 'L' ? 27 : 30, ik = k === 'L' ? 33 : 36, ip = k === 'L' ? 39 : 41, H = P[hit]; for (let i = hit + 1; i < n; i++) { for (let a = 0; a < 3; a++) { P[i][i0 + a] = H[i0 + a] - H[a] + P[i][a]; P[i][ik + a] = H[ik + a]; } P[i][ip] = H[ip]; } }
  // tempi: 0 partenza, 1 arrivo, 2 fine contatto, 3 fine
  const x0 = g.a, xh = g.h, xe = g.b, c2 = c.tieni ?? 3; if (c.ritorno) { for (let i = hit + 1, j = hit; i < n; i++) { j = max(0, hit - Math.round((i - hit) * .8)); P[i] = Float64Array.from(P[j]); } }
  let K = F.map((f, i) => ({ t: f.x <= xh ? (f.x - x0) / (xh - x0) : f.x <= xh + c2 ? 1 + (f.x - xh) / c2 : 2 + (f.x - xh - c2) / (xe - xh - c2), p: P[i] }));
  if (c.specchia) K = K.map(k => ({ t: k.t, p: specchia(k.p, new Float64Array(NP)) }));
  // il colpo deve arrivare alla stessa distanza di prima: sposto il corpo, non l'arto
  const osso = c.osso, vecchia = c.arriva ?? portata(c.come || nome, osso), ora = (() => { sch.risolvi(K[hit].p); return sch.o[OS[osso]][2] / gam; })(), qx = K[hit].p[0];
  const dz = vecchia - ora; stat[nome] = { portata: +vecchia.toFixed(2), dz: +dz.toFixed(2) };
  const b0 = K[0].p[2], b1 = K[n - 1].p[2]; // origine: segue il bacino all'inizio e alla fine, al colpo sta dove serve
  for (const k of K) { const t = k.t, u = t <= 1 ? t : t <= 2 ? 1 : 1 - (t - 2), s = u * u * (3 - 2 * u); const base = t <= 1 ? b0 : b1, zz = (1 - s) * (0 - base) + s * dz, xx = -(1 - s) * (t <= 1 ? K[0].p[0] : K[n - 1].p[0]) - s * qx; for (const i of [2, 29, 32]) k.p[i] += zz; for (const i of [0, 27, 30]) k.p[i] += xx; }
  return K;
}
/* Corpo che cade, rotola o si rialza: tutto il corpo ruota attorno al bacino (campo g) e il resto si scrive come se fosse dritto. */
function corpo(nome, c) {
  const F = G[c.da || nome].frames, n = F.length, P = F.map(() => new Float64Array(NP)); let prec = null, tp = null; const x0 = F[c.zero ?? n - 1].hip;
  const giri = F.map(f => { const u = app(f.P, [0, 1, 0]); let t = atan2(u[2], u[1]) / D; if (tp !== null) t -= 360 * Math.round((t - tp) / 360); return tp = t; }); if (c.offsetGiro) giri.forEach((_, i) => giri[i] += c.offsetGiro);
  const Gi = giri.map(t => tr(eul(t * D, 0, 0)));
  for (const [k, ik] of [['L', 33], ['R', 36]]) { F.forEach((f, i) => { const r = angoli(mul(Gi[i], f.P)); P[i].set(app(tr(eul(0, r[1] * D * .55, 0)), app(Gi[i], orto(f['g' + k].p, un(f['g' + k].c)))), ik); }); }
  for (const [k, im, ie] of [['L', 15, 21], ['R', 18, 24]]) F.forEach((f, i) => { P[i].set(app(Gi[i], f['b' + k].m), im); P[i].set(app(Gi[i], orto(f['b' + k].p, un(f['b' + k].m))), ie); });
  F.forEach((f, i) => { const o = P[i], Pl = mul(Gi[i], f.P), r = angoli(Pl), T = angoli(mul(tr(f.P), f.T)), H = angoli(mul(Gi[i], f.H)); if (prec) for (const [a, b] of [[r, prec.r], [T, prec.T], [H, prec.H]]) for (let x = 0; x < 3; x++) a[x] -= 360 * Math.round((a[x] - b[x]) / 360); prec = { r, T, H };
    o[3] = giri[i]; o.set(r, 6); o.set(T, 9); o.set(H, 12); o[0] = f.hip[0] - x0[0]; o[2] = f.hip[2] - x0[2]; o[1] = max(-.93, (f.hip[1] * gam - J.bacino[1]) / gam + (c.su || 0));
    for (const [k, il, ip] of [['L', 27, 39], ['R', 30, 41]]) { const A = app(Pl, meno(J['cos' + k], J.bacino)), cc = app(Gi[i], f['g' + k].c), y = J.bacino[1] + o[1] * gam + A[1] + cc[1] * gam; let b = 9, bp = 0; const sh = un(meno(cc, app(Gi[i], f['g' + k].k))), t = app(Gi[i], app(f['g' + k].R, [0, 0, 1])), g0 = abs(giri[i] - 360 * Math.round(giri[i] / 360)) < 30 && f['g' + k].alt < .1;
      if (g0) { bp = max(-30, min(80, asin(max(-1, min(1, -t[1]))) / D)); } else { const fr = un(piu([0, 0, 1], sh, -sh[2])); for (let a = -34; a <= 62; a += 4) { const q = piu([fr[0] * cos(a * D), fr[1] * cos(a * D), fr[2] * cos(a * D)], sh, sin(a * D)), e = 1 - sc(un(q), t) + abs(a) * .0005; if (e < b) { b = e; bp = a; } } }
      const al = (bp > 0 ? sin(min(bp * D, 1.4)) * .125 : -sin(bp * D) * .02) * J.s; o[il] = A[0] / gam + o[0] + cc[0]; o[il + 1] = (y - J.cav - al) / gam; if (g0 && o[il + 1] < .06) o[il + 1] = 0; o[il + 2] = A[2] / gam + o[2] + cc[2]; o[ip] = bp; const yw = atan2(t[0], t[2]) / D; o[ip + 1] = i ? yw - 360 * Math.round((yw - P[i - 1][ip + 1]) / 360) : yw; } });
  // il personaggio nel gioco si sposta già da solo: tolgo la strada fatta, lasciando il corpo dove serve all'inizio e alla fine
  if (c.via) { const z0 = P[0][2], z1 = P[n - 1][2], a = c.via[0], b = c.via[1]; P.forEach((o, i) => { const u = (F[i].t - F[0].t) / (F[n - 1].t - F[0].t), d = -(z0 + (z1 - z0) * u) + a + (b - a) * u; for (const j of [2, 29, 32]) o[j] += d; const x = -(P[0][0] + (P[n - 1][0] - P[0][0]) * u); if (i) for (const j of [0, 27, 30]) o[j] += x * .8; }); }
  if (c.calcia) for (let i = 0; i < n; i++) { const w = Math.exp(-(((F[i].t - 1.25) / .5) ** 2)), o = P[i], v = [o[30] + .1 - o[0], o[31] - .99 - o[1], o[32] - o[2]], q = hypot(...v), m = un([v[0] / q, v[1] / q + .55 * w, v[2] / q]), l = q + (.96 - q) * w; o[30] = o[0] - .1 + m[0] * l; o[31] = .99 + o[1] + m[1] * l; o[32] = o[2] + m[2] * l; }
  return F.map((f, i) => ({ t: f.t, p: P[i] }));
}
function portata(an, osso) { const p = leggi('C', an, 'boxe', 1, new Float64Array(NP)); sch.risolvi(p); return sch.o[OS[osso]][2] / gam; }
const out = {}; for (const k in CFG) { const K = CFG[k].corpo ? corpo(k, CFG[k]) : clip(k, CFG[k]); out[k] = K; }
// numeri piccoli: angoli a mezzo grado, il resto a millesimi
const ANG = new Set([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 39, 40, 41, 42]); const nom = Object.keys(out), righe = nom.map(k => { const K = out[k], a = new Int16Array(K.length * 44); K.forEach((q, i) => { a[i * 44] = Math.round(q.t * 5000); let j = 1; for (let c = 0; c < 43; c++) { a[i * 44 + j++] = Math.round(q.p[c] * (ANG.has(c) ? 40 : 5000)); } }); return `  ${k}: '${Buffer.from(a.buffer).toString('base64')}'`; });
fs.writeFileSync(new URL('../js/clip.js', import.meta.url), `// Colpi presi da persone vere: pose ricavate dal CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu),\n// creato con fondi NSF EIA-0196217 e libero da usare, nella versione BVH di B. Hahne. Si rigenera con attrezzi/converti.mjs.\nconst D = {\n${righe.join(',\n')}\n};\nconst leggi = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Int16Array(u.buffer); };\nconst A = new Set([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 39, 40, 41, 42]);\n/** nome → [{ t: fase 0…3, p: i primi 43 numeri della posa }] */\nexport const CLIP = Object.fromEntries(Object.entries(D).map(([k, s]) => { const v = leggi(s), r = []; for (let i = 0; i < v.length; i += 44) { const p = new Float64Array(43); for (let c = 0; c < 43; c++) p[c] = v[i + 1 + c] / (A.has(c) ? 40 : 5000); r.push({ t: v[i] / 5000, p }); } return [k, r]; }));\n`);
console.log(stat); console.log('KB', (fs.statSync(new URL('../js/clip.js', import.meta.url)).size / 1024).toFixed(0));
