// Un lottatore in scena: maglia, visi, capelli che si muovono, e la posa giusta per ogni stato dello scontro.
import * as T from '../lib/three.module.min.js';
import { O } from './corpo.js';
import { matCorpo, matContorno, matOmbra, geometria, N } from './materiali.js';
import { dipingiViso } from './viso.js';
import { dipingiStoffa } from './stoffa.js';
import { Scheletro, mescola, specchia, NP, vec } from './posa.js';
import { leggi, fase, ferma, corsa, BASI, COLPI } from './anim.js';
import { MOSSE, LOTTATORI, quota } from './mosse.js';
import { ACCESA } from './sim.js';
const { sin, cos, min, max, abs, atan2, PI } = Math, clamp = (v, a, b) => v < a ? a : v > b ? b : v, liscio = t => t * t * (3 - 2 * t);

/* arto che colpisce, per la scia e per la mira */
export const ARTO = { jab: 'manL', diretto: 'manR', gancio: 'manL', gancioD: 'manR', montante: 'manR', montanteS: 'manL', gomito: 'avaR', palmi: 'manR', mulinello: 'manR', girato: 'manR', martello: 'manR', mazzata: 'manR', corpo: 'manR', pugnoBasso: 'manL', spallata: 'braL', testata: 'testa', ventaglio: 'manL', frontale: 'pieL', frontaleD: 'pieR', medio: 'pieR', alto: 'pieR', basso: 'pieR', stinco: 'pieL', spazzata: 'pieR', ginocchio: 'stiR', tallone: 'pieR', laterale: 'pieL', dietro: 'pieR', salto: 'pieR', ginocchioVolo: 'stiR', capovolta: 'pieR', schiaccia: 'manR', scivolata: 'pieL', afferra: 'manL', lancia: 'manR', cuoricino: 'manR', molla: 'manR', rialzaCalcio: 'pieL' };
const GEMELLO = n => n.endsWith('L') ? n.slice(0, -1) + 'R' : n.endsWith('R') ? n.slice(0, -1) + 'L' : n;
export const COLORE = { giorgia: '#c8d64a', olga: '#4f7fe0', luca: '#ff9a3a', roxy: '#e0405a', manu: '#ff4a2a', sdif: '#b57ae0', gianni: '#ffd23a', ciro: '#4ab0ff', matteo: '#ff8a3a', mariarita: '#5fd0e0', annarosa: '#ff7a9a', marika: '#4fe0c0', kekka: '#a8f03a', francy: '#ff6ab0', martina: '#ff5a7a', paolo: '#5fc06a', anna: '#ff3a3a', raffaele: '#ffb03a', silvio: '#4a7dff', mimmo: '#38c76a', becio: '#a9b4c8', fofo: '#ffc21f', pepe: '#b8485f', fell: '#a46bff', claudio: '#e8ecf4', robi: '#ffdf5a', francesco: '#ff7f2a' };

/* stati in cui il corpo vola, è a terra o corre: lì i piedi seguono la posa */
const SENZA_APPOGGIO = new Set(['v', 'te', 'ri', 'mu', 'cr', 'sal', 'co', 'su', 'ss', 'sp', 'in']);

export class Figura {
  /** dati: risultato di costruisci(); specchiata: chi sta a destra, così il petto guarda sempre la telecamera */
  constructor(dati, specchiata = false, opz = {}) {
    const { P, A, J } = dati; this.P = P; this.A = A; this.J = J; this.id = P.id; this.spec = specchiata; this.g = LOTTATORI[P.id]?.stile || 'boxe'; this.gruppo = new T.Group(); this.sch = new Scheletro(J); this.lato = this.sch.tiene = specchiata ? 'L' : 'R';
    const tx = new T.CanvasTexture(dipingiStoffa(P, A)); tx.premultiplyAlpha = true; tx.anisotropy = 4; this.tx = [tx]; this.visi = {}; this.opz = opz;
    const mc = this.mc = matCorpo(tx), mt = this.mt = matCorpo(this.viso('deciso')); for (const k of ['ossa', 'lampo', 'aura']) mt.uniforms[k] = mc.uniforms[k]; this.ossa = mc.uniforms.ossa.value;
    this.geo = geometria(dati.corpo); this.geoT = geometria(dati.testa); this.geoO = dati.ombra ? geometria(dati.ombra) : this.geo; this.om = matOmbra(mc.uniforms.ossa); this.ko = matContorno(mc.uniforms.ossa);
    const met = (g, m, o) => { const e = new T.Mesh(g, m); e.frustumCulled = false; e.renderOrder = o; this.gruppo.add(e); return e; };
    this.ombra = met(this.geoO, this.om, 1); if (!opz.leggera) { met(this.geo, this.ko, 2); met(this.geoT, this.ko, 2); } met(this.geo, mc, 3); met(this.geoT, mt, 3);
    this.pose = Float64Array.from(BASI[this.g]); this.meta = new Float64Array(NP); this.da = new Float64Array(NP); this.tmp = new Float64Array(NP); this.bl = 1; this.blN = 1; this.chiave = ''; this.ph = 0; this.rot = 0; this.pos = [0, 0, 0]; this.batt = 2; this.exp = ''; this.prono = false; this.tempo = Math.random() * 9;
    this.lunghi = !['divisi', 'arruffati', 'ricciAlti', 'rasati', 'frangia', 'ciuffo', 'pompadour', 'tendina', 'ricci', 'laterale', 'spettinati'].includes(P.stile); this.cap = null; this.scossa = 0;
  }
  viso(n) { if (this.visi[n]) return this.visi[n]; const t = new T.CanvasTexture(dipingiViso(this.P, n)); t.premultiplyAlpha = true; t.anisotropy = 4; this.tx.push(t); return this.visi[n] = t; }
  /** disegna prima dello scontro le espressioni che serviranno: così nessuna fa scattare il gioco */
  prepara(r) { for (const n of ['deciso', 'battito', 'urlo', 'dolore', 'furbo', 'stupore', 'ko', 'calmo', 'sorriso']) { const t = this.viso(n); if (r && r.initTexture) r.initTexture(t); } if (r && r.initTexture) r.initTexture(this.tx[0]); }
  espressione(n) { if (n !== this.exp) { this.exp = n; this.mt.uniforms.mappa.value = this.viso(n); } }
  smonta() { this.geo.dispose(); this.geoT.dispose(); this.geoO.dispose(); this.tx.forEach(t => t.dispose()); [this.mc, this.mt, this.om, this.ko].forEach(m => m.dispose()); this.gruppo.removeFromParent(); }

  /** Imposta la posa con una dissolvenza dalla precedente. chiave: nome dell'animazione in corso */
  mostra(chiave, p, n = 6) {
    if (chiave !== this.chiave) { this.chiave = chiave; this.da.set(this.pose); for (const i of [3, 4, 5]) { const giri = Math.round((this.da[i] - p[i]) / 360) * 360; this.da[i] -= giri; } this.bl = 0; this.blN = n; }
    if (this.bl < 1) { this.bl = min(1, this.bl + 1 / this.blN); mescola(this.da, p, liscio(this.bl), this.pose); } else this.pose.set(p);
  }

  /** p, q: lottatori della simulazione · S: stato · fur: regia della furia in corso */
  segui(p, q, S, passi, fur, avv) {
    const g = this.g, o = this.meta, L = LOTTATORI[this.id], t = p.t; this.tempo += passi / 60; let k = p.st, n = 6, viso = 'deciso', y = p.y, giuPer = 0; const an = (tipo, nome, u, nn = 6) => { leggi(tipo, nome, g, u, o); k = tipo + nome; n = nn; };
    this.ossaScia = '';
    switch (p.st) {
      case 'f': if (S.fase === 'intro' || S.fase === 'fermo') { ferma(g, this.tempo, o); } else ferma(g, this.tempo, o); n = 9; if (this.prono) this.prono = false; break;
      case 'a': ferma(g, this.tempo, o); o[6] += 4; o[9] += 2; n = 8; break;
      case 'i': ferma(g, this.tempo, o); o[6] -= 3; o[9] -= 1; n = 8; if (q.st === 'm' && abs(q.x - p.x) + abs(q.z - p.z) < 2.4) an('m', 'parataA', 1, 5); break;
      case 'g': an('m', 'giu', .5, 5); o[1] += sin(this.tempo * 6) * .008; if (q.st === 'm' && p.inp & 2) { an('m', 'parataB', 1, 4); } break;
      case 'sa': an('m', 'scatto', t / 17, 3); break; case 'co': this.ph += .046 * passi; corsa(g, this.ph, o); n = 5; viso = 'urlo'; break; case 'si': an('m', 'scattoI', t / 20, 3); break;
      case 'sl': an('m', (p.lato > 0) !== this.spec ? 'latoR' : 'latoL', t / 16, 3); k += p.lato; break;
      case 'sal': an('m', 'salta', t / 34, 3); break;
      case 'm': { const m = MOSSE[p.mv]; if (!m) break; if (m.cm) { an('c', 'afferra', t < 4 ? t / 4 : t < m.cm[1] ? 1 : 2 + (t - m.cm[1]) / 16, 3); } else if (m.moto) { an('m', m.an, t < m.s ? .6 * t / m.s : .6 + .4 * min(1, (t - m.s) / (m.r + 6)), 4); } else if (m.furia && t < m.s * .5) { an('c', m.an, .5 * liscio(min(1, t ? 1 : (ACCESA - S.hs) / 20)), 4); if (S.hs > 0) { const z = sin(S.hs * 2.4) * .006 * min(1, (ACCESA - S.hs) / 14); o[0] += z; } } else an('c', m.an, fase(max(0, t), m.s, m.a, m.r), m.s < 13 ? 3 : 4); k += p.mv + (p.mv === this.uMv && t < this.uT ? '*' : ''); if (k.endsWith('*') && this.chiave === k) k += '*'; this.uMv = p.mv; this.uT = t;
        if (t > m.s - 5 && t < m.s + m.a + 3) { viso = 'urlo'; this.ossaScia = ARTO[m.an]; } if (!m.cm && !m.moto && avv) this.mira(o, m, t, avv); break; }
      case 'pa': an('m', 'parataA', t / max(12, p.stun), 2); break; case 'pb': an('m', 'parataB', t / max(12, p.stun), 2); break;
      case 'py': an('m', 'parataA', t < 5 ? .05 + t * .04 : p.py ? .25 : .25 + (t - 5) * .02, this.stato === 'm' ? 5 : 3); viso = 'urlo'; break;
      case 'h': an('m', { A: 'colpitoA', M: 'colpitoM', B: 'colpitoB', F: 'barcolla' }[p.hk] || 'colpitoA', t / max(p.stun, 18), 2); k += p.cn; viso = 'dolore'; break;
      case 'cr': an('m', 'crolla', t / 74, 3); viso = 'dolore'; this.prono = true; break;
      case 'v': viso = 'dolore'; this.prono = false; if (p.hk === 'S') an('m', 'avvita', min(1, t / 36), 3); else if (p.hk === 'J') { an('m', 'colpitoV', min(1, t / 26), 2); k += p.cj; } else if (p.hk === 'K') { an('m', 'vola', min(1, .25 + t / 40), 3); k += p.cj; } else an('m', 'vola', clamp((.104 - p.vy) / .22, 0, 1), 4); if (this.primaV !== 'v') this.daPiedi = true; else if (t < this.tV) this.daPiedi = false; this.tV = t; giuPer = p.vy < .02 || p.hk !== 'L' ? 1 - liscio(clamp((p.y - .02) / .85, 0, 1)) : 0; if (this.daPiedi && p.hk === 'K') giuPer *= liscio(clamp((t - 2) / 15, 0, 1)); break; // chi parte da in piedi non si affloscia di colpo
      case 'mu': an('m', 'muro', t / 58, 2); viso = 'dolore'; break;
      case 'te': if (this.prono) an('m', 'crolla', 1, 4); else an('m', 'steso', min(1, .40 + .60 * t / 24), 4); viso = p.hp <= 0 ? 'ko' : t < 14 ? 'dolore' : 'battito'; break;
      case 'ri': { const kk = p.hk; if (kk === 'K') { an('m', 'rialzaCalcio', t / 42, 4); this.ossaScia = t > 16 && t < 27 ? 'pieL' : ''; } else if (kk === 'C') an('m', 'capriolaT', t / 32, 4); else an('m', this.prono ? 'rialzaP' : 'rialza', t / 28, 5); if (t > 20) this.prono = false; break; }
      case 'pr': { const m = MOSSE[p.mv] || MOSSE.presa1; const u = quota(m, t); an('m', m.chi, u, 4); viso = u > .3 && u < .65 ? 'urlo' : 'deciso'; break; }
      case 'sp': { const m = MOSSE[p.mv] || MOSSE.presa1; const u = quota(m, t); an('m', m.sub, u, 4); viso = u > .5 ? 'dolore' : 'stupore'; this.prono = false; break; }
      case 'li': an('m', 'liberaA', t / 26, 3); break;
      case 'su': case 'ss': if (fur) { const r = fur.posa(p.st === 'su' ? 'A' : 'D', t); an(r.tipo, r.nome, r.u, r.n || 5); k += r.k || ''; viso = r.viso || (p.st === 'su' ? 'deciso' : 'dolore'); y = r.y || 0; if (r.giu) giuPer = r.giu; } else if (p.st === 'su') { an('m', 'furia', t % 50 / 50, 6); viso = 'urlo'; } else { an('m', 'barcolla', t % 40 / 40, 6); viso = 'dolore'; } this.prono = false; break;
      case 'vi': an('m', this.J.tiene ? 'tiro' : L.vince, min(1, t / 105), 10); viso = t > 24 ? (L.vince === 'braccia' || L.vince === 'punta' ? 'furbo' : L.vince === 'ops' ? 'stupore' : 'sorriso') : 'calmo'; break;
      case 'in': an('m', this.entrata(), min(1, max(0, t - 6) / 95), 10); viso = 'furbo'; break;
      default: ferma(g, this.tempo, o);
    }
    if (S.fase === 'fr' && p.st === 'f' && S.esito === 3) { an('m', 'delusione', min(1, S.ft / 60), 14); viso = 'calmo'; }
    let fin = o; if (this.spec) fin = specchia(o, this.tmp); if (['f', 'a', 'i', 'pa', 'co'].includes(p.st)) fin[13] += this.spec ? 14 : -14; // la testa si apre un po' verso chi guarda
    if (giuPer) { const y1 = fin[1] * (1 - giuPer) - .93 * giuPer + (1 - giuPer) * -.1, dy = y1 - fin[1]; fin[1] = y1; fin[28] += dy; fin[31] += dy; } // tutto il corpo scende insieme, gambe comprese
    this.primaV = p.st; this.sch.colpo = p.st === 'm' && k[0] === 'c'; this.mostra(k, fin, n);
    // battito di ciglia
    this.batt -= passi / 60; if (this.batt < 0) { if (viso === 'deciso' || viso === 'calmo') viso = 'battito'; if (this.batt < -.10) this.batt = 1.4 + Math.random() * 3; } this.espressione(viso);
    const tr = p.st === 'v' || p.st === 'mu' ? [p.fx, p.fz] : [p.fx, p.fz], ang = atan2(tr[0], tr[1]); let d = ang - this.rot; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; const salto = this.appena !== true; this.rot += salto || (p.st === 'f' && abs(d) > 2.6) ? d : d * min(1, .35 * passi); this.appena = true; if (p.st === 'f' && abs(d) > 2.6) this.bl = 1, this.pose.set(fin);
    this.stato = p.st; this.pos = [p.x, y, p.z]; if (S.hs > 0 && (p.st === 'h' || p.st === 'v' || p.st === 'cr' || p.st === 'ss' || p.st === 'mu')) { const a = (S.hs % 2 ? 1 : -1) * min(.035, .006 + S.hs * .003); this.pos[0] += p.fx * a; this.pos[2] += p.fz * a; }
    this.applica(passi);
  }
  entrata() { return { giorgia: 'ops', olga: 'fianchi', luca: 'saluta', roxy: 'sigaretta', manu: 'furia', sdif: 'punta', gianni: 'parla', ciro: 'esulta', matteo: 'braccia', mariarita: 'balla', annarosa: this.J.tiene ? 'tiro' : 'bacio', marika: 'fianchi', kekka: 'punta', francy: 'fianchi', martina: 'saluta', paolo: 'parla', anna: 'inchino', raffaele: 'balla', silvio: 'braccia', mimmo: 'braccia', becio: 'punta', fofo: 'kata', pepe: 'esulta', fell: 'inchino', claudio: 'fianchi', robi: 'passi', francesco: 'saluta' }[this.id] || 'braccia'; }
  /* corregge l'altezza del colpo sulla statura dell'avversario */
  mira(o, m, t, avv) {
    const w = t < m.s ? max(0, (t - m.s + 6) / 6) : t < m.s + m.a ? 1 : max(0, 1 - (t - m.s - m.a) / 8); if (w <= 0) return; const a = ARTO[m.an], s = this.J; if (!a || avv.pos[1] > .6) return; const yT = avv.pos[1] + avv.sch.o[O.testa][1] + .05, yP = avv.pos[1] + avv.sch.o[O.petto][1] + .1;
    if (a.startsWith('man') && ['jab', 'diretto', 'gancio', 'gancioD', 'girato', 'ventaglio'].includes(m.an)) { const i = a === 'manL' ? 16 : 19, mia = s.braL[1] - .06 + o[i] * (s.up + s.fo); o[i] += clamp((yT - mia) / (s.up + s.fo), -.45, .45) * w; }
    else if (a.startsWith('pie') && ['alto', 'medio', 'frontale', 'frontaleD', 'laterale', 'dietro'].includes(m.an)) { const i = a === 'pieL' ? 28 : 31, leg = s.cos + s.sti, mia = o[i] * leg + s.cav, dest = m.an === 'alto' ? yT : yP - .06; o[i] += clamp((dest - mia) / leg, -.30, .24) * w; }
  }
  /* Appoggio dei piedi. Un piede a terra resta inchiodato dov'è; quando il corpo si è spostato troppo si stacca,
     fa un passo ad arco e si rimette davanti, un piede alla volta. È solo aspetto: le regole dello scontro non cambiano. */
  passi(n) {
    const p = this.vis ||= new Float64Array(NP); p.set(this.pose); const gam = this.sch.gam, X = this.pos, c = cos(this.rot), s = sin(this.rot), st = this.stato, g0 = v => abs(v - 360 * Math.round(v / 360));
    const v = this.velo ||= [0, 0, X[0], X[2]], salto = Math.hypot(X[0] - v[2], X[2] - v[3]); if (n > 0) { const a = min(1, .35 * n); v[0] += ((X[0] - v[2]) / n - v[0]) * a; v[1] += ((X[2] - v[3]) / n - v[1]) * a; } v[2] = X[0]; v[3] = X[2]; if (salto > .5) v[0] = v[1] = 0;
    if (salto > .5 || SENZA_APPOGGIO.has(st) || X[1] > .03 || g0(p[3]) > 14 || g0(p[4]) > 14 || g0(p[5]) > 14) { this.app = null; return p; }
    const A = this.app ||= {}, vel = Math.hypot(v[0], v[1]), corre = vel > .042, avanti = v[0] * s + v[1] * c, altri = { L: 'R', R: 'L' }; let bob = 0;
    const D = {}; for (const [k, i, ip] of [['L', 27, 39], ['R', 30, 41]]) { const x = p[i] * gam, z = p[i + 2] * gam; D[k] = { i, ip, x: X[0] + x * c + z * s, z: X[2] - x * s + z * c, yaw: p[ip + 1] * PI / 180 + this.rot, terra: p[i + 1] < .03, z0: z }; }
    const err = k => { const f = A[k]; return f ? Math.hypot(D[k].x - f.x, D[k].z - f.z) : 0; }, ordine = err('L') + (avanti * D.L.z0 > 0 ? .06 : 0) >= err('R') + (avanti * D.R.z0 > 0 ? .06 : 0) ? ['L', 'R'] : ['R', 'L'];
    for (const k of ordine) {
      const d = D[k], o = A[altri[k]]; let f = A[k]; if (!d.terra) { if (f) f.aria = 1; else A[k] = { x: d.x, z: d.z, yaw: d.yaw, k: 0, aria: 1 }; continue; }
      if (!f || f.aria) { f = A[k] = { x: d.x, z: d.z, yaw: d.yaw, k: 0 }; }
      let gir = d.yaw - f.yaw; gir -= 2 * PI * Math.round(gir / (2 * PI)); const e = err(k), so = st === 'm' ? .09 : vel > .008 ? .10 : .07;
      if (!f.k && n > 0 && (e > so || abs(gir) > .55) && (!(o && o.k) || corre && o.k > .45 || e > .34)) { f.k = 1e-3; f.da = [f.x, f.z, f.yaw]; f.n = corre ? 7 : st === 'm' || st === 'h' ? 6 : vel > .015 ? 9 : 10; f.h = min(.10, .03 + e * .22); }
      if (f.k) { f.k = min(1, f.k + n / f.n); const resto = (1 - f.k) * f.n, u = liscio(f.k), ax = d.x + v[0] * (resto + f.n * .45), az = d.z + v[1] * (resto + f.n * .45); let gy = d.yaw - f.da[2]; gy -= 2 * PI * Math.round(gy / (2 * PI));
        f.x = f.da[0] + (ax - f.da[0]) * u; f.z = f.da[1] + (az - f.da[1]) * u; f.yaw = f.da[2] + gy * u; const al = sin(f.k * PI); p[d.i + 1] = max(p[d.i + 1], f.h * al / gam); p[d.ip] += 16 * al * (1 - f.k); bob = max(bob, al); if (f.k >= 1) f.k = 0; }
      const wx = f.x - X[0], wz = f.z - X[2]; p[d.i] = (wx * c - wz * s) / gam; p[d.i + 2] = (wx * s + wz * c) / gam; p[d.ip + 1] = (f.yaw - this.rot) * 180 / PI;
    }
    if (bob && vel > .008) { p[1] -= .012 + .012 * bob; } return p;
  }
  applica(passi = 1) { // la chioma e i passi avanzano col tempo di gioco
    const S = this.sch.risolvi(this.passi(passi), null, max(.34, min(3, passi))), G = this.gruppo; G.position.set(...this.pos); G.rotation.y = this.rot; if (this.lunghi) this.chioma(passi); S.scrivi(this.ossa); this.scossa *= .8;
  }
  /* Tra un passo di gioco e l'altro. scatta(): ricorda ossa e posizione dell'ultimo passo e di quello prima · tra(alfa): mette la figura a metà strada */
  scatta() {
    const n = this.ossa.length, nuova = () => ({ m: new Float32Array(n * 16), x: 0, y: 0, z: 0, r: 0 }), B = this.fA || nuova(), A = this.fB || nuova(), prima = !this.fB; for (let b = 0; b < n; b++) B.m.set(this.ossa[b].elements, b * 16); const g = this.gruppo.position; B.x = g.x; B.y = g.y; B.z = g.z; B.r = this.rot; this.fB = B; this.fA = A; this.mezzo = false;
    let d = B.r - A.r; d -= 2 * PI * Math.round(d / (2 * PI)); if (prima || Math.hypot(B.x - A.x, B.y - A.y, B.z - A.z) > .45 || abs(d) > .9) { A.m.set(B.m); A.x = B.x; A.y = B.y; A.z = B.z; A.r = B.r; } else A.r = B.r - d;
  }
  tra(alfa) {
    const A = this.fA, B = this.fB, G = this.gruppo; if (!B || alfa >= 1 && !this.mezzo) return; this.mezzo = alfa < 1; const a = min(1, alfa), c = 1 - a; for (let b = 0, k = 0; b < this.ossa.length; b++) { const e = this.ossa[b].elements; for (let j = 0; j < 16; j++, k++) e[j] = A.m[k] * c + B.m[k] * a; } G.position.set(A.x * c + B.x * a, A.y * c + B.y * a, A.z * c + B.z * a); G.rotation.y = A.r * c + B.r * a;
  }
  /* punto di un osso nel mondo */
  mondo(osso, avanti = 0) { const b = O[osso], q = this.sch.o[b], R = this.sch.R[b]; let v = q; if (avanti) { const d = osso.startsWith('man') ? this.J.dir[osso.slice(-1)] : osso.startsWith('pie') ? [0, -.2, 1] : [0, 1, 0], e = vec.app(R, d); v = [q[0] + e[0] * avanti, q[1] + e[1] * avanti, q[2] + e[2] * avanti]; } const c = cos(this.rot), s = sin(this.rot); return [this.pos[0] + v[0] * c + v[2] * s, this.pos[1] + v[1], this.pos[2] - v[0] * s + v[2] * c]; }
  /* punto della figura a riposo, portato nel mondo dall'osso che lo muove */
  fuori(osso, p) { const b = O[osso], q = vec.piu(this.sch.o[b], vec.app(this.sch.R[b], vec.meno(p, this.J[osso]))), c = cos(this.rot), s = sin(this.rot); return [this.pos[0] + q[0] * c + q[2] * s, this.pos[1] + q[1], this.pos[2] - q[0] * s + q[2] * c]; }
  ossoVero(n) { return this.spec ? GEMELLO(n) : n; }
  /* capelli lunghi: tre punti appesi che inseguono la testa, con peso, attrito e la schiena che li ferma */
  chioma(passi) {
    const S = this.sch, J = this.J, c = cos(this.rot), s = sin(this.rot), M = v => [this.pos[0] + v[0] * c + v[2] * s, this.pos[1] + v[1], this.pos[2] - v[0] * s + v[2] * c], inv = v => { const x = v[0] - this.pos[0], z = v[2] - this.pos[2]; return [x * c - z * s, v[1] - this.pos[1], x * s + z * c]; };
    const R = S.R[O.testa], p0 = S.o[O.cap1], l = [vec.meno(J.cap2, J.cap1), vec.meno(J.cap3, J.cap2), [0, -.13, 0]], ln = l.map(v => vec.hypot(...v)); const W0 = M(p0);
    if (!this.cap || Math.hypot(W0[0] - this.cap.w[0], W0[2] - this.cap.w[2]) > 1.2) { this.cap = { w: W0, p: [], v: [] }; let q = p0; for (let i = 0; i < 3; i++) { q = vec.piu(q, vec.app(R, l[i])); this.cap.p.push(M(q)); this.cap.v.push([0, 0, 0]); } }
    const C = this.cap; C.w = W0; const RP = S.R[O.petto], RC = S.R[O.collo];
    for (let n = 0; n < min(2, max(1, passi | 0)); n++) { let su = W0, loc = p0; for (let i = 0; i < 3; i++) { loc = vec.piu(loc, vec.app(R, l[i])); const rip = M(loc), p = C.p[i], v = C.v[i], rig = [.10, .055, .035][i]; for (let a = 0; a < 3; a++) { v[a] = v[a] * .86 + (rip[a] - p[a]) * rig + (a === 1 ? -.0022 : 0); p[a] += v[a]; } const d = [p[0] - su[0], p[1] - su[1], p[2] - su[2]], m = Math.hypot(...d) || 1; for (let a = 0; a < 3; a++) p[a] = su[a] + d[a] / m * ln[i];
        /* petto e collo la fermano, ma sempre dalla parte della schiena: così chinandosi non passa attraverso il corpo */
        for (const [o, B, r] of [[S.o[O.petto], RP, .175 * J.s], [S.o[O.collo], RC, .105 * J.s]]) { const L = inv(p), e = vec.app(vec.tr(B), vec.meno(L, o)); if (r > .15 * J.s) e[1] -= .10; const m2 = e[0] * e[0] + e[1] * e[1] * .30; if (m2 >= r * r) continue; const zm = -Math.sqrt(r * r - m2); if (e[2] <= zm) continue; const w = vec.piu(L, vec.app(B, [0, 0, 1]), zm - e[2]), q = M(w); p[0] = q[0]; p[1] = q[1]; p[2] = q[2]; } su = p; } }
    const pts = [p0, ...C.p.map(inv)]; { let q = p0, prec = vec.un(vec.app(R, l[0])); for (let i = 0; i < 3; i++) { let d = vec.un(vec.meno(pts[i + 1], pts[i])); const m = [.80, .62, .60][i], c = max(-1, min(1, vec.sc(prec, d))), a = Math.acos(c); if (a > m) { const x = vec.cr(prec, d), n = vec.hypot(...x); d = n > 1e-4 ? vec.un(vec.ruotaAttorno(prec, [x[0] / n, x[1] / n, x[2] / n], m)) : prec; } q = vec.piu(q, d, ln[i]); pts[i + 1] = q; prec = d; } }
    /* Ogni pezzo di chioma segue la sua direzione, ma le fette orizzontali girano solo a metà: ruotandole tutte le ciocche davanti si accartoccerebbero sotto il mento */
    for (let i = 0; i < 3; i++) { const b = O['cap' + (i + 1)], d = vec.un(vec.meno(pts[i + 1], pts[i])), d0 = vec.un(l[i]), dr = vec.app(R, d0), h = vec.un(vec.piu(dr, d)), e0 = vec.orto([0, 0, -1], d0), H = vec.base(d0, e0, h, vec.orto(vec.app(R, [0, 0, -1]), h)), M = new Array(9); for (let r = 0; r < 3; r++) { const y = H[r * 3] * d0[0] + H[r * 3 + 1] * d0[1] + H[r * 3 + 2] * d0[2]; for (let c = 0; c < 3; c++) M[r * 3 + c] = H[r * 3 + c] + (d[r] - y) * d0[c]; } S.o[b] = pts[i]; S.R[b] = M; }
  }
}
