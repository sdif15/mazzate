// Visi disegnati in stile cartone: forme piene, poche linee nette. Un disegno per ogni espressione, proiettato sul davanti della testa.
// Unità in metri della testa; la tela copre x ±0,10 e y ±0,125. I tratti di ciascuno stanno in personaggi.js (`viso` e `tratti`).
import { misure } from './testa.js';
const LW = 768, LH = 960, K = LW / .2;
const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const css = (c, a = 1) => `rgba(${c.map(v => Math.max(0, Math.min(255, Math.round(v)))).join(',')},${a})`;
const k = (c, f) => c.map(v => f < 0 ? v * (1 + f) : v + (255 - v) * f), mist = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), mix = (a, b, t) => a + (b - a) * t, passo = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const caso = i => { const x = Math.sin(i * 91.7 + 3.3) * 43758.5453; return x - Math.floor(x); };
const bez = (p, n = 26) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([0, 1].map(j => u * u * u * p[0][j] + 3 * u * u * t * p[1][j] + 3 * u * t * t * p[2][j] + t * t * t * p[3][j])); } return o; };
const INK = [38, 22, 36];

/* o: apertura occhi · c: palpebra abbassata all'interno (grinta) · s: sopracciglia [interno, esterno] · b: bocca · z: zigomi alzati */
export const ESPRESSIONI = {
  neutro: { o: 1, c: 0, s: [0, 0], b: 'lieve' }, calmo: { o: 1, c: 0, s: [0, 0], b: 'lieve' }, deciso: { o: .90, c: .34, s: [-.0080, .0020], b: 'stretta' }, urlo: { o: 1.02, c: .42, s: [-.0090, .0036], b: 'urlo' },
  dolore: { o: 0, c: 0, s: [-.0060, -.0020], b: 'denti', strizza: 1 }, sorriso: { o: 1, c: 0, s: [.0020, .0020], b: 'sorriso', z: .5 }, risata: { o: 0, c: 0, s: [.0050, .0036], b: 'risata', su: 1, z: 1 },
  ko: { o: 0, c: 0, s: [.0040, -.0020], b: 'aperta', croce: 1 }, stupore: { o: 1.14, c: -.1, s: [.0100, .0090], b: 'o' }, furbo: { o: .74, c: .06, s: [-.0024, .0056], b: 'ghigno', z: .3 }, battito: { o: 0, c: .2, s: [-.0050, .0010], b: 'stretta' }, occhiolino: { o: 1, c: 0, s: [.0020, .0040], b: 'sorriso', wink: 1, z: .4 },
};

export function dipingiViso(P, nome = 'calmo', tela) {
  const e = ESPRESSIONI[nome] || ESPRESSIONI.calmo, c = tela || document.createElement('canvas'); c.width = LW; c.height = LH;
  const g = c.getContext('2d'), f = P.s === 'f', X = P.tratti || {}, Q = misure(P), { ex, ey, ew, eh, Yn, Yb, Ym } = Q, pelle = rgb(P.pelle), ombra = mist(k(pelle, -.34), [140, 44, 44], .28), cap = rgb(P.capelli), scap = rgb(P.sopr_c || P.capelli), z = e.z || 0;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, LW, LH); g.setTransform(K, 0, 0, -K, LW / 2, LH / 2); g.lineCap = g.lineJoin = 'round';
  const pol = pts => { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); return p; }, riempi = (pts, col, a = 1) => { g.fillStyle = css(col, a); g.fill(pol(pts)); };
  const linea = (pts, col, w, a = 1) => { g.strokeStyle = css(col, a); g.lineWidth = w; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); };
  const ovale = (x, y, rx, ry, col, a = 1, rot = 0) => { g.fillStyle = css(col, a); g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); g.fill(); };
  const macchia = (x, y, rx, ry, col, a) => { g.save(); g.translate(x, y); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, css(col, a)); q.addColorStop(.55, css(col, a * .85)); q.addColorStop(1, css(col, 0)); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); };
  /* tratto che si assottiglia: larghezza w(t) lungo la curva */
  const pennello = (pts, w, col, a = 1) => { const A = [], B = []; pts.forEach((p, i) => { const q0 = pts[Math.max(0, i - 1)], q1 = pts[Math.min(pts.length - 1, i + 1)], dx = q1[0] - q0[0], dy = q1[1] - q0[1], l = Math.hypot(dx, dy) || 1, s = w(i / (pts.length - 1)) / 2; A.push([p[0] - dy / l * s, p[1] + dx / l * s]); B.unshift([p[0] + dy / l * s, p[1] - dx / l * s]); }); riempi([...A, ...B], col, a); for (const i of [0, pts.length - 1]) ovale(pts[i][0], pts[i][1], w(i ? 1 : 0) / 2, w(i ? 1 : 0) / 2, col, a); };

  /* ---------- guance, lentiggini, nei ---------- */
  for (const q of [1, -1]) macchia(q * (ex + .0125), ey - eh - .0125, .0165, .0110, P.guance ? rgb(P.guance) : [242, 92, 84], (f ? .36 : .20) * Math.min(1.2, X.rossore ?? 1));
  if (X.lentiggini) for (let i = 0; i < 16; i++) { const q = i % 2 ? 1 : -1; ovale(q * (.014 + caso(i) * .034), ey - eh - .004 - caso(i + 40) * .015, .0011, .0011, k(ombra, -.05), .55 * Math.min(1, X.lentiggini * 1.6)); }
  for (const [x, y, r = .0011] of X.nei || []) ovale(x, y, r * 1.5, r * 1.5, [84, 44, 34]);

  /* ---------- naso: solo l'ombra sotto la punta ---------- */
  const nw = .0078 * (.5 + .5 * P.viso.n) * (X.punta || 1); linea(bez([[-nw, Yn - .0052], [-nw * .5, Yn - .0112], [nw * .5, Yn - .0112], [nw, Yn - .0052]]), ombra, .0026, .80);

  /* ---------- occhi ---------- */
  const O = X.occhio || {}, iride = rgb(P.occhi);
  for (const q of [1, -1]) {
    const chiuso = e.wink && q === 1 ? 0 : e.o, ti = (O.t ?? 0) * 1.4, T = (x, y) => [q * (ex + x), ey + y + ti * x / ew], cig = O.ciglia || 1;
    if (e.croce) { const r = ew * .62; for (const s of [1, -1]) linea([T(-r, -r * s), T(r, r * s)], INK, .0046); continue; }
    if (chiuso < .12) {
      if (e.strizza) { linea([T(-ew * .95, eh * .42), T(ew * .55, 0), T(-ew * .95, -eh * .42)].map(([x, y]) => [q * (ex - (q * x - ex)), y]), INK, .0044); continue; }
      const su = e.su || e.wink ? 1 : -1, b = bez([[-ew * 1.0, -.0010 * su - .002], [-ew * .5, eh * .62 * su], [ew * .5, eh * .62 * su], [ew * 1.0, -.0010 * su - .002]]).map(p => T(...p)); pennello(b, t => mix(.0030, .0052, Math.sin(Math.PI * t)), INK); if (f) { linea([b[24], [b[24][0] + q * .0070, b[24][1] + .0030 * su]], INK, .0028); } continue; }
    const ap = Math.min(1, chiuso) * Math.min(1, (O.pal ?? 1)), H = eh * Math.max(1, chiuso), lid = x => H * (2 * ap - 1) - e.c * H * .95 * (1 - (x / ew + 1) / 2) + H * .10 * (1 - ap) * (1 - (x / ew) ** 2), top = x => Math.min(H * Math.sqrt(Math.max(0, 1 - (x / ew) ** 2)), lid(x)), bot = x => Math.max(-H * Math.sqrt(Math.max(0, 1 - (x / ew) ** 2)), -H * (1 - z * .34) + z * .0030 * (1 - (x / ew) ** 2));
    const N = 40, su = [], gi = []; for (let i = 0; i <= N; i++) { const x = -ew * Math.cos(Math.PI * i / N), a = top(x), b = Math.min(a, bot(x)); su.push(T(x, a)); gi.unshift(T(x, b)); }
    const occhio = pol([...su, ...gi]); g.save(); g.clip(occhio); g.fillStyle = css([255, 253, 250]); g.fillRect(q * ex - .04, ey - .04, .08, .08); macchia(q * ex, ey + H * Math.min(1, 2 * ap - .92), ew * 1.3, H * .52, [120, 104, 150], .34);
    const rx = ew * .690, ry = H * .735, ix = q * (ex - ew * .06), iy = ey - H * .02 - (1 - ap) * H * .22; ovale(ix, iy, rx, ry, k(iride, -.52)); ovale(ix, iy - ry * .05, rx * .86, ry * .86, iride); macchia(ix, iy - ry * .52, rx * .74, ry * .46, k(iride, .42), .85); ovale(ix, iy + ry * .04, rx * .52, ry * .54, [20, 12, 18]);
    ovale(ix + rx * .32, iy + ry * .42, rx * .315, ry * .265, [255, 255, 255]); ovale(ix - rx * .36, iy - ry * .44, rx * .15, ry * .13, [255, 255, 255], .92); g.restore();
    /* ciglia: linea piena sopra, con la virgola fuori per le ragazze */
    pennello(su.slice(2, N - 1), t => (f ? mix(.0030, .0062, passo(.0, .75, t)) : mix(.0026, .0044, Math.sin(Math.PI * Math.min(1, t * .9 + .05)))) * (f ? .55 + .45 * cig : 1), INK);
    if (f) { const a = su[N - 5], b = su[N - 9]; riempi([[a[0] - q * .0030, a[1] + .0040], [a[0] + q * .0096 * cig, a[1] + .0056 * cig], [a[0] + q * .0012, a[1] - .0024]], INK); riempi([[b[0] - q * .0030, b[1] + .0022], [b[0] + q * .0062 * cig, b[1] + .0072 * cig], [b[0] + q * .0018, b[1] - .0004]], INK); }
    linea(gi.slice(6, N - 5), mist(ombra, INK, .25), .0013, .55);
  }

  /* ---------- sopracciglia: una forma piena, più grossa all'interno ---------- */
  const S = X.sopra || {}, sp = (P.sopr || 1) * (f ? .0046 : .0068), sc = P.sopr_c ? scap : mist(cap, INK, .15), yb = ey + eh + (f ? .0098 : .0088) + (S.y || 0) * 1.5;
  for (const q of [1, -1]) { const [i0, o0] = e.s, x0 = ex - .0180 + ((S.d ?? .0118) - .0118), x1 = ex + .0215, y0 = yb + i0, y1 = yb - .0020 + (S.fine ?? 0) * 2 + o0, ar = .0062 + (S.arco ?? (f ? .0014 : 0)) * 1.7, ce = bez([[x0, y0], [mix(x0, x1, .30), mix(y0, y1, .25) + ar * .9], [mix(x0, x1, .68), mix(y0, y1, .60) + ar * 1.2], [x1, y1]], 28).map(p => [q * p[0], p[1]]); pennello(ce, t => sp * (t < .15 ? mix(.80, 1, t / .15) : mix(1, .46, passo(.35, 1, t))), sc); }

  /* ---------- baffi e pizzetto ---------- */
  const W = .0188 * (X.boccaL || 1), pelo = mist(cap, pelle, .06), baffi = (w, h, dy = 0) => { for (const q of [1, -1]) riempi([...bez([[q * .0012, Yb + .0122 + dy], [q * w * .35, Yb + .0150 + h + dy], [q * w * .80, Yb + .0100 + h * .4 + dy], [q * w, Yb + .0020 + dy]]), ...bez([[q * w, Yb + .0020 + dy], [q * w * .78, Yb + .0078 + dy], [q * w * .40, Yb + .0088 + dy], [q * .0012, Yb + .0094 + dy]])], pelo); };
  if (P.barba === 'pizzetto') { baffi(.0262, .0004, .0012); ovale(0, Ym + .0052, .0200, .0122, pelo); }
  if (P.barba === 'ombra') { const u = X.ombra ?? 1, sf = [...bez([[-.0720, Yb + .0320], [-.0600, Yb - .0050], [-.0480, Yb + .0140], [-.0270, Yb + .0150]], 14), ...bez([[-.0270, Yb + .0150], [-.0120, Yb + .0200], [.0120, Yb + .0200], [.0270, Yb + .0150]], 12), ...bez([[.0270, Yb + .0150], [.0480, Yb + .0140], [.0600, Yb - .0050], [.0720, Yb + .0320]], 14), [.0900, Ym - .03], [-.0900, Ym - .03]]; for (let n = 0; n < 7; n++) { const e = (n - 3) * .0017; riempi(sf.map(([x, y]) => [x * (1 + e * 3), y + e * (y > Ym - .02 ? 1 : 0)]), pelo, .040 * u); } macchia(0, Yb - .0030, W * 1.35, .0130, pelle, .60); }
  if (P.barba === 'sottile') { for (const q of [1, -1]) pennello(bez([[q * .0030, Yb + .0112], [q * .0110, Yb + .0135], [q * .0190, Yb + .0095], [q * .0245, Yb + .0010]]), t => mix(.0036, .0022, t), pelo, .92); ovale(0, Ym + .0075, .0105, .0098, pelo, .94); ovale(0, Yb - .0125, .0040, .0034, pelo, .7); }
  if (P.barba === 'baffi') { baffi(.0275, .0022); ovale(0, Ym + .0075, .0122, .0104, pelo, .94); }
  if (P.barba === 'piena') ovale(0, Yb - .0050, W * 1.18, .0108, pelle);

  /* ---------- bocca ---------- */
  const lab = f ? rgb(P.labbra) : null, L = f ? .5 + .5 * (P.viso.la ?? 1) : 1, bu = [112, 26, 40], ling = [236, 112, 116], bianco = [255, 254, 250], stretto = P.barba && P.barba !== 'ombra' ? .86 : 1;
  /* labbra chiuse: su = quanto salgono gli angoli, st = storta */
  const chiusa = (w, su, st = 0) => { const A = [-w, Yb + su - st], B = [w, Yb + su + st], m = bez([A, [-w * .5, Yb - su * .75 - st * .4], [w * .5, Yb - su * .75 + st * .4], B], 30);
    if (f) { const s = .0040 * L, i = .0056 * L, w2 = w * .86, cx = 0, My = x => { const t = (x / w + 1) / 2 * 30, j = Math.min(29, Math.max(0, Math.floor(t))); return mix(m[j][1], m[j + 1][1], t - j); }; const alto = [], basso = []; for (let n = 0; n <= 24; n++) { const u = n / 12 - 1, x = cx + u * w2, a = Math.abs(u); alto.push([x, My(x) + s * Math.sqrt(1 - a ** 2.4) * (1 - .34 * Math.exp(-((u / .16) ** 2)))]); basso.unshift([x, My(x) - i * Math.sqrt(1 - a ** 2.2)]); } riempi([...alto, ...basso], lab); ovale(.0008, Yb - su * .45 - i * .52, w * .26, i * .17, [255, 236, 232], .55); }
    pennello(m, t => mix(.0018, f ? .0026 : .0036, Math.sin(Math.PI * t)), INK); };
  /* bocca aperta: arco sopra quasi dritto, sotto rotondo */
  const aperta = o => { const w = W * o.w * stretto, y0 = Yb + (o.dy || 0), yS = y0 + (o.su || 0), h = o.h * stretto, su = bez([[-w, yS], [-w * .5, y0 - (o.arco ?? .0010)], [w * .5, y0 - (o.arco ?? .0010)], [w, yS]]), gi = bez([[w, yS], [w * (o.q ?? .92), y0 - h * 1.30], [-w * (o.q ?? .92), y0 - h * 1.30], [-w, yS]]), F = [...su, ...gi];
    if (f) { g.strokeStyle = css(lab); g.lineWidth = .0074 * L; g.stroke(pol(F)); } g.strokeStyle = css(INK); g.lineWidth = f ? .0030 : .0042; g.stroke(pol(F)); g.save(); g.clip(pol(F)); g.fillStyle = css(bu); g.fillRect(-.06, Yb - .07, .12, .12); if (o.lingua) ovale(0, y0 - h * 1.02, w * .62, h * .42, ling);
    if (o.denti) { riempi([[-w * 1.1, yS + .02], [w * 1.1, yS + .02], ...bez([[w * 1.1, yS - o.denti * .5], [w * .5, y0 - o.denti], [-w * .5, y0 - o.denti], [-w * 1.1, yS - o.denti * .5]])], bianco); } if (o.sotto) { ovale(0, y0 - h - o.sotto * .1, w * .8, o.sotto, bianco); } if (o.riga) { linea(bez([[-w, yS - h * .35], [-w * .5, y0 - h * .52], [w * .5, y0 - h * .52], [w, yS - h * .35]]), INK, .0016, .75); for (let i = -2; i <= 2; i++) linea([[i * w * .32, y0 + .01], [i * w * .32, y0 - h * 1.1]], INK, .0011, .45); } g.restore();
    if (o.angoli) for (const q of [1, -1]) linea([[q * (w - .0012), yS - .0022], [q * (w + .0018), yS + .0012], [q * (w + .0010), yS + .0034]], INK, .0022); };
  const sorridi = () => { switch (X.riso) { case 'chiuso': return chiusa(W * 1.12, .0048); case 'storto': return chiusa(W * 1.05, .0030, .0026); case 'grande': return aperta({ w: 1.16, su: .0060, h: .0190, denti: .0076, lingua: 1, angoli: 1 }); case 'smorfia': return aperta({ w: 1.34, su: .0030, h: .0150, denti: .0400, riga: 1, q: 1.0, angoli: 1 }); case 'bacio': return aperta({ w: .42, h: .0085, su: 0, arco: -.0045 }); } return aperta({ w: 1.14, su: .0056, h: .0128, denti: .0092, angoli: 1 }); };
  switch (e.b) {
    case 'lieve': chiusa(W * .92, (X.sorriso ?? 1) < 0 ? 0 : .0030); break;
    case 'stretta': chiusa(W * .78, -.0016); break;
    case 'sorriso': sorridi(); break;
    case 'risata': aperta({ w: 1.20, su: .0064, h: .0225, denti: .0076, lingua: 1, angoli: 1 }); break;
    case 'urlo': aperta({ w: 1.00, su: .0010, h: .0250, dy: .0040, denti: .0070, lingua: 1, arco: -.0040, q: 1.12 }); break;
    case 'denti': aperta({ w: 1.10, su: -.0040, h: .0118, dy: .0030, denti: .0400, riga: 1, arco: -.0030, q: 1.05 }); break;
    case 'aperta': aperta({ w: .62, su: -.0010, h: .0120, arco: -.0050, lingua: 1, q: 1.1 }); break;
    case 'o': aperta({ w: .48, su: -.0060, h: .0170, dy: .0030, arco: -.0100, lingua: 1, q: 1.25 }); break;
    case 'ghigno': chiusa(W * 1.02, .0022, .0032); break;
  }

  /* riflesso sulle lenti */
  if (P.occhiali) { const n = P.occhiali; for (const q of [1, -1]) { g.save(); const cx = q * (n.cx || ex), cy = ey + (n.cy ?? 0), a = (n.w || .0265) * .90, b = (n.h || .0230) * .90; g.beginPath(); g.ellipse(cx, cy, a, b, 0, 0, 7); g.clip(); g.fillStyle = 'rgba(255,255,255,.10)'; g.fillRect(cx - .04, cy - .04, .08, .08); g.fillStyle = 'rgba(255,255,255,.30)'; for (const [d, w] of [[-.30, .20], [.02, .08]]) { g.beginPath(); g.moveTo(cx + a * (d - .5), cy - b); g.lineTo(cx + a * (d + .5), cy + b); g.lineTo(cx + a * (d + .5 + w), cy + b); g.lineTo(cx + a * (d - .5 + w), cy - b); g.fill(); } g.restore(); } }
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(LW - 9, 0, 9, 9);
  return c;
}
