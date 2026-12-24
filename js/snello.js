// Snellisce i modelli prima di mandarli alla scheda grafica. La scultura riempie tutto di triangolini uguali, anche dove la superficie è liscia:
// qui si tolgono i vertici che non aggiungono niente alla forma, lasciando stare bordi dei colori, articolazioni e cuciture.
// Scarto medio dalla forma originale: due decimi di millimetro. Triangoli: meno della metà.
import { costruisci, O } from './corpo.js';
const { abs, sqrt, min, max, imul } = Math, PIANI = 16; // l'errore somma le distanze da tutti i piani attorno a un vertice

/** M: maglia di corpo.js. err(i): di quanto, in metri, la forma può scostarsi attorno al vertice i · colori: rispetta anche tinte e materiali */
export function snellisci(M, err, colori = true, giri = 14) {
  const nV = M.pos.length / 3, P = Float32Array.from(M.pos), Q = new Float64Array(nV * 10), E = new Float64Array(nV), blocca = new Uint8Array(nV), I = Uint32Array.from(M.idx), { si, sw, col, dat } = M; let nT = I.length / 3; for (let i = 0; i < nV; i++) { const e = err(i); E[i] = e * e * PIANI; }
  // quanto costa allontanarsi dai piani dei triangoli attorno (errore quadrico)
  for (let t = 0; t < nT * 3; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = sqrt(x * x + y * y + z * z); if (l < 1e-12) continue; x /= l; y /= l; z /= l; const d = -(x * P[a] + y * P[a + 1] + z * P[a + 2]); for (let j = 0; j < 3; j++) { const q = I[t + j] * 10; Q[q] += x * x; Q[q + 1] += x * y; Q[q + 2] += x * z; Q[q + 3] += x * d; Q[q + 4] += y * y; Q[q + 5] += y * z; Q[q + 6] += y * d; Q[q + 7] += z * z; Q[q + 8] += z * d; Q[q + 9] += d * d; } }
  // i bordi della maglia (cuciture della stoffa) non si toccano, altrimenti si aprirebbero fessure
  { let N = 1 << 16; while (N < nT * 4) N <<= 1; const A = new Uint32Array(N), B = new Uint32Array(N), C = new Uint8Array(N); for (let t = 0; t < nT; t++) for (let j = 0; j < 3; j++) { let a = I[t * 3 + j] + 1, b = I[t * 3 + (j + 1) % 3] + 1; if (a > b) { const x = a; a = b; b = x; } let h = (imul(a, 73856093) ^ imul(b, 19349663)) & (N - 1); while (C[h] && (A[h] !== a || B[h] !== b)) h = (h + 1) & (N - 1); A[h] = a; B[h] = b; C[h]++; } for (let h = 0; h < N; h++) if (C[h] && C[h] !== 2) { blocca[A[h] - 1] = 1; blocca[B[h] - 1] = 1; } }
  const costo = (v, u) => { // spostare v in u
    const a = v * 4, b = u * 4; let w = 0, c = 0; for (let i = 0; i < 4; i++) { const p = sw[a + i]; if (!p) continue; const o = si[a + i]; let r = 0; for (let j = 0; j < 4; j++) if (si[b + j] === o) r += sw[b + j]; w += p > r ? p - r : r - p; } if (w > 90) return 1e9; c = w * w * 2.9e-10;
    if (colori) { const h = abs(dat[a] - dat[b]); if (h > 40 || dat[a + 1] !== dat[b + 1] || abs(dat[a + 2] - dat[b + 2]) > 24 || abs(dat[a + 3] - dat[b + 3]) > 24) return 1e9; const d = abs(col[v * 3] - col[u * 3]) + abs(col[v * 3 + 1] - col[u * 3 + 1]) + abs(col[v * 3 + 2] - col[u * 3 + 2]); if (d > 36) return 1e9; c += d * d * 9e-10 + h * h * 7.8e-10; }
    const x = P[u * 3], y = P[u * 3 + 1], z = P[u * 3 + 2], q = v * 10, r = u * 10, e = (Q[q] + Q[r]) * x * x + 2 * (Q[q + 1] + Q[r + 1]) * x * y + 2 * (Q[q + 2] + Q[r + 2]) * x * z + 2 * (Q[q + 3] + Q[r + 3]) * x + (Q[q + 4] + Q[r + 4]) * y * y + 2 * (Q[q + 5] + Q[r + 5]) * y * z + 2 * (Q[q + 6] + Q[r + 6]) * y + (Q[q + 7] + Q[r + 7]) * z * z + 2 * (Q[q + 8] + Q[r + 8]) * z + Q[q + 9] + Q[r + 9]; return e > 0 ? c + e : c; };
  const da = new Uint32Array(nV + 1), pos = new Uint32Array(nV + 1), tocco = new Uint8Array(nV), segno = new Int32Array(nV).fill(-1), lista = new Uint32Array(nT * 3), morto = new Uint8Array(nT), vic = new Uint32Array(256), quali = new Uint32Array(8), quanto = new Float64Array(8);
  for (let g = 0; g < giri; g++) {
    da.fill(0); for (let i = 0; i < nT * 3; i++) da[I[i] + 1]++; for (let i = 0; i < nV; i++) da[i + 1] += da[i]; pos.set(da); for (let i = 0; i < nT * 3; i++) lista[pos[I[i]]++] = i / 3 | 0;
    tocco.fill(0); morto.fill(0); let tolti = 0; const k0 = min(1, (g + 1) / 6);
    for (let v = 0; v < nV; v++) {
      const d0 = da[v], d1 = da[v + 1]; if (blocca[v] || tocco[v] || d0 === d1 || d1 - d0 > 60) continue; segno[v] = v; let nv = 0, libero = true;
      for (let k = d0; k < d1 && libero; k++) { const t = lista[k] * 3; for (let j = 0; j < 3; j++) { const w = I[t + j]; if (segno[w] === v) continue; segno[w] = v; if (tocco[w]) { libero = false; break; } vic[nv++] = w; } } if (!libero) continue;
      // i quattro vicini più convenienti
      let np = 0; const tetto = E[v] * k0; for (let i = 0; i < nv; i++) { const w = vic[i], c = costo(v, w); if (c >= tetto || c >= E[w]) continue; let j = np < 4 ? np++ : 4; if (j === 4) { if (c >= quanto[3]) continue; j = 3; } while (j > 0 && quanto[j - 1] > c) { quanto[j] = quanto[j - 1]; quali[j] = quali[j - 1]; j--; } quanto[j] = c; quali[j] = w; }
      let u = -1; const px = P[v * 3], py = P[v * 3 + 1], pz = P[v * 3 + 2], lim2 = 6.25 * E[v] / PIANI;
      for (let i = 0; i < np && u < 0; i++) { const w = quali[i], wx = P[w * 3], wy = P[w * 3 + 1], wz = P[w * 3 + 2]; let ok = true, insieme = 0, vicino = 1e9; // nessun triangolo si deve rovesciare o schiacciare, e il punto tolto deve restare a filo dei nuovi
        for (let k = d0; k < d1; k++) { const t = lista[k] * 3; let a = I[t], b = I[t + 1], c = I[t + 2]; if (a === w || b === w || c === w) { insieme++; continue; } if (b === v) { const x = a; a = b; b = c; c = x; } else if (c === v) { const x = a; a = c; c = b; b = x; } // ora a è v
          const bx = P[b * 3], by = P[b * 3 + 1], bz = P[b * 3 + 2], cx = P[c * 3], cy = P[c * 3 + 1], cz = P[c * 3 + 2], ex = cx - bx, ey = cy - by, ez = cz - bz; let ux = px - bx, uy = py - by, uz = pz - bz; const mx = ey * uz - ez * uy, my = ez * ux - ex * uz, mz = ex * uy - ey * ux; ux = wx - bx; uy = wy - by; uz = wz - bz; const nx = ey * uz - ez * uy, ny = ez * ux - ex * uz, nz = ex * uy - ey * ux, l0 = mx * mx + my * my + mz * mz, l1 = nx * nx + ny * ny + nz * nz, s = mx * nx + my * ny + mz * nz, e2 = ex * ex + ey * ey + ez * ez, u2 = ux * ux + uy * uy + uz * uz;
          if (l1 < 1e-22 || s <= 0 || s * s < .64 * l0 * l1 || l1 < .0036 * max(e2, u2) ** 2) { ok = false; break; } const h = (px - bx) * nx + (py - by) * ny + (pz - bz) * nz, h2 = h * h / l1; if (h2 < vicino) vicino = h2; }
        if (ok && insieme === 2 && vicino <= lim2) u = w; }
      if (u < 0) continue; for (let j = 0; j < 10; j++) Q[u * 10 + j] += Q[v * 10 + j]; if (E[v] < E[u]) E[u] = E[v]; for (let k = d0; k < d1; k++) { const t = lista[k] * 3; if (I[t] === u || I[t + 1] === u || I[t + 2] === u) { morto[t / 3] = 1; continue; } if (I[t] === v) I[t] = u; else if (I[t + 1] === v) I[t + 1] = u; else I[t + 2] = u; } for (let i = 0; i < nv; i++) tocco[vic[i]] = 1; tocco[v] = 1; tolti++;
    }
    let n = 0; for (let t = 0; t < nT; t++) if (!morto[t]) { if (n !== t) { I[n * 3] = I[t * 3]; I[n * 3 + 1] = I[t * 3 + 1]; I[n * 3 + 2] = I[t * 3 + 2]; } n++; } nT = n; if (g > 4 && tolti < nV * .008) break;
  }
  // restano solo i vertici usati
  const nuovo = new Int32Array(nV).fill(-1); let n = 0; const idx = new Uint32Array(nT * 3); for (let i = 0; i < nT * 3; i++) { const v = I[i]; if (nuovo[v] < 0) nuovo[v] = n++; idx[i] = nuovo[v]; }
  const F = { idx }; for (const [k, d, C] of [['pos', 3, Float32Array], ['nor', 3, Float32Array], ['uv', 2, Float32Array], ['col', 3, Uint8Array], ['si', 4, Uint8Array], ['sw', 4, Uint8Array], ['dat', 4, Uint8Array], ['tg', 3, Int8Array]]) { const a = new C(n * d), b = M[k]; for (let v = 0; v < nV; v++) if (nuovo[v] >= 0) for (let j = 0; j < d; j++) a[nuovo[v] * d + j] = b[v * d + j]; F[k] = a; } return F;
}
/* salda i vertici che stanno nello stesso punto (le cuciture): per ombra e pubblico la stoffa disegnata non serve */
function salda(M) { const n = M.pos.length / 3, L = new Map(), a = new Uint32Array(n); for (let i = 0; i < n; i++) { const k = (Math.round(M.pos[i * 3] * 5e3) + 2e4) * 4e9 + (Math.round(M.pos[i * 3 + 1] * 5e3) + 2e4) * 5e4 + Math.round(M.pos[i * 3 + 2] * 5e3) + 2e4, v = L.get(k); if (v === undefined) { L.set(k, i); a[i] = i; } else a[i] = v; } const idx = []; for (let t = 0; t < M.idx.length; t += 3) { const x = a[M.idx[t]], y = a[M.idx[t + 1]], z = a[M.idx[t + 2]]; if (x !== y && y !== z && x !== z) idx.push(x, y, z); } return { ...M, idx }; }

/** Scolpisce e snellisce. Da .03 in su è gente del pubblico: lontana e piccola, basta molto meno. */
export function scolpisci(P, ab, q) {
  const r = costruisci(P, ab, q), M = r.corpo, capo = i => { let w = 0; for (let j = 0; j < 4; j++) { const b = M.si[i * 4 + j]; if (b === O.testa || b >= O.cap1 && b <= O.cap3 || b === O.manL || b === O.manR || b === O.palL || b === O.palR) w += M.sw[i * 4 + j]; } return w / 255; };
  if (q >= .03) { r.corpo = snellisci(salda(M), () => .0032); return r; }
  r.corpo = snellisci(M, i => .00080 - .00042 * capo(i)); r.ombra = snellisci(salda(r.corpo), () => .0045, false); return r;
}
