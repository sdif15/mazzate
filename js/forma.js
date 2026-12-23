// Scultura: forme morbide descritte con distanze (SDF) e trasformate in superfici.
// Una Forma è un insieme di capsule ed ellissoidi fusi tra loro; `scolpisci` ne ricava la maglia di triangoli.

export const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
export const smax = (a, b, k) => -smin(-a, -b, k);
export const mix = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const passo = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export class Forma {
  constructor(k = .03) { this.k = k; this.p = []; }
  /** capsula conica da a a b, raggi r1 e r2 */
  cap(a, b, r1, r2 = r1, k = this.k) {
    const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2];
    this.p.push({ t: 0, x: a[0], y: a[1], z: a[2], bx, by, bz, l: 1 / (bx * bx + by * by + bz * bz || 1e-9), r1, r2, r3: 0, k, c: 1, s: 0, c2: 1, s2: 0 }); return this;
  }
  palla(c, r, k = this.k) { return this.cap(c, [c[0], c[1] + 1e-4, c[2]], r, r, k); }
  /** ellissoide; rx = inclinazione avanti/indietro, rz = inclinazione laterale */
  ell(c, r, k = this.k, rx = 0, rz = 0) {
    this.p.push({ t: 1, x: c[0], y: c[1], z: c[2], bx: 0, by: 0, bz: 0, l: 0, r1: r[0], r2: r[1], r3: r[2], k, c: Math.cos(rx), s: Math.sin(rx), c2: Math.cos(rz), s2: Math.sin(rz) }); return this;
  }
  d(x, y, z) {
    let D = 1e3; const P = this.p;
    for (let i = 0; i < P.length; i++) {
      const p = P[i]; let a = x - p.x, b = y - p.y, c = z - p.z, d;
      if (p.t === 0) { let h = (a * p.bx + b * p.by + c * p.bz) * p.l; h = h < 0 ? 0 : h > 1 ? 1 : h; a -= p.bx * h; b -= p.by * h; c -= p.bz * h; d = Math.sqrt(a * a + b * b + c * c) - (p.r1 + (p.r2 - p.r1) * h); }
      else {
        let t = b * p.c + c * p.s; c = c * p.c - b * p.s; b = t; t = a * p.c2 + b * p.s2; b = b * p.c2 - a * p.s2; a = t;
        const u = a / p.r1, v = b / p.r2, w = c / p.r3, k0 = Math.sqrt(u * u + v * v + w * w), u2 = u / p.r1, v2 = v / p.r2, w2 = w / p.r3, k1 = Math.sqrt(u2 * u2 + v2 * v2 + w2 * w2) || 1e-6;
        d = k0 < .05 ? -Math.min(p.r1, p.r2, p.r3) : k0 * (k0 - 1) / k1;
      }
      if (i === 0) D = d; else { const h = (p.k - Math.abs(D - d)) / p.k; D = Math.min(D, d) - (h > 0 ? h * h * p.k * .25 : 0); }
    }
    return D;
  }
}

/** Superficie di f(x,y,z)=0 dentro il riquadro, con celle di lato c. Restituisce { pos, nor, idx }. */
export function scolpisci(f, lo, hi, c, liscia) { // liscia: la stessa forma senza tagli, da cui prendere le normali: gli orli restano puliti
  const nx = Math.ceil((hi[0] - lo[0]) / c) + 2, ny = Math.ceil((hi[1] - lo[1]) / c) + 2, nz = Math.ceil((hi[2] - lo[2]) / c) + 2;
  const g = new Float32Array(nx * ny * nz), B = 5, hd = c * B * .87 * 1.7 + c;
  const id = (i, j, k) => i + nx * (j + ny * k);
  for (let K = 0; K < nz; K += B) for (let J = 0; J < ny; J += B) for (let I = 0; I < nx; I += B) {
    const e = f(lo[0] + (I + B / 2) * c, lo[1] + (J + B / 2) * c, lo[2] + (K + B / 2) * c), far = Math.abs(e) > hd;
    for (let k = K; k < K + B && k < nz; k++) for (let j = J; j < J + B && j < ny; j++) for (let i = I; i < I + B && i < nx; i++)
      g[id(i, j, k)] = far ? e : f(lo[0] + i * c, lo[1] + j * c, lo[2] + k * c);
  }
  /* un punto e una normale per ogni spigolo attraversato: così orli e colletti vengono netti e le curve lisce */
  const vi = new Int32Array(nx * ny * nz).fill(-1), sp = new Int32Array(nx * ny * nz * 3).fill(-1), H = [], P = [], Nn = [], idx = [], e1 = c * .22, passi = [1, nx, nx * ny];
  const spigolo = (o, i, j, k, a) => { const key = o * 3 + a; let h = sp[key]; if (h >= 0) return h; const v0 = g[o], v1 = g[o + passi[a]]; let t = v0 / (v0 - v1); const p = [lo[0] + i * c, lo[1] + j * c, lo[2] + k * c]; const b0 = p[a]; p[a] = b0 + t * c; const fm = f(p[0], p[1], p[2]); t = (fm < 0) === (v0 < 0) ? t + (1 - t) * fm / ((fm - v1) || 1e-9) : t * v0 / ((v0 - fm) || 1e-9); p[a] = b0 + clamp(t, 0, 1) * c;
    const [x, y, z] = p, q1 = f(x + e1, y - e1, z - e1), q2 = f(x - e1, y - e1, z + e1), q3 = f(x - e1, y + e1, z - e1), q4 = f(x + e1, y + e1, z + e1); let gx = q1 - q2 - q3 + q4, gy = -q1 - q2 + q3 + q4, gz = -q1 + q2 - q3 + q4; const l = Math.sqrt(gx * gx + gy * gy + gz * gz) || 1; h = H.length; H.push(x, y, z, gx / l, gy / l, gz / l); sp[key] = h; return h; };
  const E = [[0, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 1, 1, 0], [0, 0, 0, 1], [1, 0, 0, 1], [0, 0, 1, 1], [1, 0, 1, 1], [0, 0, 0, 2], [1, 0, 0, 2], [0, 1, 0, 2], [1, 1, 0, 2]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const o = id(i, j, k), s0 = g[o] < 0; if ((g[o + 1] < 0) === s0 && (g[o + nx] < 0) === s0 && (g[o + nx + 1] < 0) === s0 && (g[o + passi[2]] < 0) === s0 && (g[o + passi[2] + 1] < 0) === s0 && (g[o + passi[2] + nx] < 0) === s0 && (g[o + passi[2] + nx + 1] < 0) === s0) continue;
    let mx = 0, my = 0, mz = 0, n = 0, nX = 0, nY = 0, nZ = 0; const L = [];
    for (const [a, b, d, ax] of E) { const q = o + a + b * nx + d * passi[2]; if ((g[q] < 0) === (g[q + passi[ax]] < 0)) continue; const h = spigolo(q, i + a, j + b, k + d, ax); L.push(h); mx += H[h]; my += H[h + 1]; mz += H[h + 2]; nX += H[h + 3]; nY += H[h + 4]; nZ += H[h + 5]; n++; }
    mx /= n; my /= n; mz /= n; let a = .12, b = 0, d = 0, e = .12, u = 0, w = .12, r0 = 0, r1 = 0, r2 = 0;
    for (const h of L) { const X = H[h + 3], Y = H[h + 4], Z = H[h + 5], q = X * (H[h] - mx) + Y * (H[h + 1] - my) + Z * (H[h + 2] - mz); a += X * X; b += X * Y; d += X * Z; e += Y * Y; u += Y * Z; w += Z * Z; r0 += X * q; r1 += Y * q; r2 += Z * q; }
    const D = a * (e * w - u * u) - b * (b * w - u * d) + d * (b * u - e * d) || 1e-9, lim = c * .75; mx += clamp((r0 * (e * w - u * u) - b * (r1 * w - u * r2) + d * (r1 * u - e * r2)) / D, -lim, lim); my += clamp((a * (r1 * w - u * r2) - r0 * (b * w - u * d) + d * (b * r2 - r1 * d)) / D, -lim, lim); mz += clamp((a * (e * r2 - r1 * u) - b * (b * r2 - r1 * d) + r0 * (b * u - e * d)) / D, -lim, lim);
    const l = Math.sqrt(nX * nX + nY * nY + nZ * nZ) || 1; vi[o] = P.length / 3; P.push(mx, my, mz); Nn.push(nX / l, nY / l, nZ / l);
  }
  const quad = (a, b, c2, d, flip) => { if (a < 0 || b < 0 || c2 < 0 || d < 0) return; const D = (m, n) => (P[m * 3] - P[n * 3]) ** 2 + (P[m * 3 + 1] - P[n * 3 + 1]) ** 2 + (P[m * 3 + 2] - P[n * 3 + 2]) ** 2;
    const t = D(a, c2) < D(b, d) ? [a, b, c2, a, c2, d] : [a, b, d, b, c2, d]; if (flip) t.reverse(); for (const v of t) idx.push(v); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = g[id(i, j, k)] < 0;
    if (s !== g[id(i + 1, j, k)] < 0) quad(vi[id(i, j - 1, k - 1)], vi[id(i, j, k - 1)], vi[id(i, j, k)], vi[id(i, j - 1, k)], !s);
    if (s !== g[id(i, j + 1, k)] < 0) quad(vi[id(i - 1, j, k - 1)], vi[id(i - 1, j, k)], vi[id(i, j, k)], vi[id(i, j, k - 1)], !s);
    if (s !== g[id(i, j, k + 1)] < 0) quad(vi[id(i - 1, j - 1, k)], vi[id(i, j - 1, k)], vi[id(i, j, k)], vi[id(i - 1, j, k)], !s);
  }
  if (liscia) for (let v = 0; v < P.length; v += 3) { const x = P[v], y = P[v + 1], z = P[v + 2], e = c * .5, q1 = liscia(x + e, y - e, z - e), q2 = liscia(x - e, y - e, z + e), q3 = liscia(x - e, y + e, z - e), q4 = liscia(x + e, y + e, z + e), gx = q1 - q2 - q3 + q4, gy = -q1 - q2 + q3 + q4, gz = -q1 + q2 - q3 + q4, l = Math.sqrt(gx * gx + gy * gy + gz * gz) || 1; Nn[v] = gx / l; Nn[v + 1] = gy / l; Nn[v + 2] = gz / l; }
  return { pos: new Float32Array(P), nor: new Float32Array(Nn), idx };
}
