// La gente a bordo ring: scolpita leggera e già messa in posa. È un conto lungo, quindi di solito lo fa il lavorante (operaio.js): qui niente schermo e niente three.js.
import { scolpisci } from './snello.js';
import { OSSA } from './corpo.js';
import { Scheletro } from './posa.js';
import { leggi } from './anim.js';
const POSE = [['esulta', .28, .42], ['balla', .2, .4], ['saluta', .5, .7], ['esulta', .55, .4], ['alza', .3, .6], ['parla', .2, .5]];

/** P: personaggio · q: finezza · k: che numero è (sceglie la posa) · posto: [x, z, quota], rivolto al centro. Due pose, tra cui il disegno oscilla */
export function inPosa(P, q, k, posto) {
  const R = scolpisci(P, 0, q), S = new Scheletro(R.J), [an, a, b] = POSE[k % POSE.length], ossa = u => { const L = OSSA.map(() => ({ elements: new Float64Array(16) })); S.risolvi(leggi('m', an, 'calma', u)).scrivi(L); return L.map(o => o.elements); }, A = ossa(a), B = ossa(b);
  const [x, z, y = 0] = posto, r = Math.atan2(-x, -z), c = Math.cos(r), s = Math.sin(r), nv = (R.corpo.pos.length + R.testa.pos.length) / 3, ni = R.corpo.idx.length + R.testa.idx.length, o = { p: new Float32Array(nv * 3), q: new Float32Array(nv * 3), n: new Float32Array(nv * 3), c: new Uint8Array(nv * 3), u: new Float32Array(nv * 2), i: new Uint16Array(ni), fz: [k * 1.7, .7 + (k * 37 % 10) / 14] }; let v = 0, f = 0; const m = new Float64Array(16);
  for (const M of [R.corpo, R.testa]) {
    const base = v, n = M.pos.length / 3; for (let i = 0; i < n; i++, v++) {
      const px = M.pos[i * 3], py = M.pos[i * 3 + 1], pz = M.pos[i * 3 + 2]; for (const [Os, dst] of [[A, o.p], [B, o.q]]) { m.fill(0); for (let w = 0; w < 4; w++) { const e = M.sw[i * 4 + w] / 255; if (e) { const t = Os[M.si[i * 4 + w]]; for (let h = 0; h < 16; h++) m[h] += t[h] * e; } } const X = m[0] * px + m[4] * py + m[8] * pz + m[12], Y = m[1] * px + m[5] * py + m[9] * pz + m[13], Z = m[2] * px + m[6] * py + m[10] * pz + m[14]; dst[v * 3] = X * c + Z * s + x; dst[v * 3 + 1] = Y + y; dst[v * 3 + 2] = -X * s + Z * c + z;
        if (dst === o.p) { const a = M.nor[i * 3], b = M.nor[i * 3 + 1], d = M.nor[i * 3 + 2], nx = m[0] * a + m[4] * b + m[8] * d, ny = m[1] * a + m[5] * b + m[9] * d, nz = m[2] * a + m[6] * b + m[10] * d, l = Math.hypot(nx, ny, nz) || 1; o.n[v * 3] = (nx * c + nz * s) / l; o.n[v * 3 + 1] = ny / l; o.n[v * 3 + 2] = (-nx * s + nz * c) / l; } }
      for (let j = 0; j < 3; j++) o.c[v * 3 + j] = M.col[i * 3 + j]; const viso = M === R.testa && M.uv[i * 2] < .999; o.u[v * 2] = viso ? M.uv[i * 2] : -1; o.u[v * 2 + 1] = viso ? M.uv[i * 2 + 1] : -1; }
    for (const e of M.idx) o.i[f++] = e + base; }
  return o;
}
