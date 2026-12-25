// Gli avversari del computer. Guardano la scena con un piccolo ritardo e scelgono: parare, schivare, punire, fare combo.
import { I, VITA, pronta } from './sim.js';
import { MOSSE, LISTE, LOTTATORI } from './mosse.js';
const DIR = { '': 0, a: I.AV, i: I.IN, g: I.GIU, ga: I.GIU | I.AV, gi: I.GIU | I.IN, u: I.SU, ua: I.SU | I.AV }, TA = { 1: I.P1, 2: I.P2, 3: I.C1, 4: I.C2, S: I.ST };
/* livello:       ritardo, para, punisce, combo, attacca, rompe prese */
const LIV = [[26, .22, .10, .10, .022, .05], [20, .42, .30, .35, .036, .20], [15, .62, .55, .62, .052, .40], [11, .78, .78, .85, .070, .62], [8, .90, .92, 1, .088, .82]];
const caso = a => a[Math.floor(Math.random() * a.length)], r = Math.random;

export class Cervello {
  constructor(id, liv = 2) { this.id = id; this.L = LIV[Math.max(0, Math.min(4, liv))]; this.liv = liv; this.coda = []; this.mac = null; this.att = 0; this.guar = 0; this.dec = -1; this.mu = 0; const c = LISTE[id].map(m => MOSSE[m]).filter(m => !m.via.includes('>')); this.m = c; const f = q => c.filter(q).map(m => m.via);
    this.rapide = f(m => m.s <= 13 && !m.cm && !/^[sru]/.test(m.via)); this.medie = f(m => m.lv === 'm' && m.s <= 17 && !/^[sru]/.test(m.via) && m.bl > -13 && !m.px); this.basse = f(m => m.lv === 'b' && !/^[sr]/.test(m.via)); this.lanci = f(m => m.hk === 'l' && !/^[r]/.test(m.via)); this.lunghe = f(m => (m.f >= .7 || m.c > 1.2) && m.bl > -14 && !m.px); this.lontane = f(m => m.px); this.contro = f(m => m.cm); this.terra = f(m => m.te && !/^[sr]/.test(m.via)); }
  esegui(via) { // trasforma un comando in pressioni di tasti
    const [cmd] = via.split('>'), k = cmd.slice(-1), d = cmd.slice(0, -1); this.coda = []; const b = TA[k]; if (d === 's') this.coda.push([3, I.AV], [2, 0], [8, I.AV], [2, I.AV | b], [2, 0]); else if (d === 'r') this.coda.push([10, I.GIU], [2, 0], [2, b], [2, 0]); else this.coda.push([1, DIR[d]], [2, DIR[d] | b], [2, 0]);
    const id = this.id + '_' + cmd; let m = MOSSE[id], n = 0; this.mac = []; while (m && m.nx && n++ < 4 && (r() < .45 + this.L[3] * .5)) { const t = caso(Object.keys(m.nx)); this.mac.push([m.id, t]); m = MOSSE[m.nx[t]]; } }
  /** restituisce i tasti (relativi: avanti/indietro) per questo fotogramma */
  pensa(S, io) { const b = this.scelta(S, io); return b & I.IN && !(this.perf > 0) ? b | I.NP : b; }
  scelta(S, io) {
    const p = S.p[io], q = S.p[1 - io]; if (this.vf && !(q.st === 'm' && MOSSE[q.mv]?.furia)) this.vf = 0; const [rit, para0, pun0, combo, attacca, rompe] = this.L, ripete = q.rn > 0 ? q.rn : 0, para = ripete ? Math.min(.95, para0 + ripete * (.03 + .035 * this.liv)) : para0, pun = ripete ? Math.min(.95, pun0 + ripete * (.03 + .035 * this.liv)) : pun0, /* chi ripete la stessa mossa viene capito, e più il livello è alto prima succede */ dx = q.x - p.x, dz = q.z - p.z, d = Math.sqrt(dx * dx + dz * dz); if (S.fase !== 'lotta') { this.coda = []; return 0; }
    if (this.mac && this.mac.length) { const [id, t] = this.mac[0]; if (p.st === 'm' && p.mv === id) { const m = MOSSE[id]; if (p.t >= m.s - 2 && (p.hit || this.liv < 2 || r() < .2)) { this.mac.shift(); this.coda = [[2, (t.length > 1 ? I.GIU : 0) | TA[t.slice(-1)]], [2, 0]]; } } else if (p.st !== 'm' && !this.coda.length) this.mac = null; }
    if (this.coda.length) { const c = this.coda[0], b = c[1]; if (--c[0] <= 0) this.coda.shift(); return b; }
    if (p.st === 'sp') { if (p.t === 6) this.dec = r() < rompe ? 7 + Math.floor(r() * 9) : -1; if (p.t === this.dec) return I.P1; return 0; }
    if (p.st === 'te') { if (p.t > 18 && r() < .10) { const x = r(); return x < .25 ? I.SU : x < .45 ? I.GIU : x < .7 ? I.IN : x < .85 && this.liv > 1 ? I.C2 : I.AV; } return 0; }
    if (p.st === 'v') { if (p.y < .3 && p.vy < 0 && r() < .03 * this.liv) return I.P1; return 0; }
    const lib = ['f', 'a', 'i', 'g'].includes(p.st), carico = pronta(p);
    // con la barra piena la mossa speciale arriva davvero: più il livello è alto, meno aspetta il momento sbagliato
    if (carico) this.pieno = (this.pieno || 0) + 1; else this.pieno = 0;
    // attacco in arrivo
    if (q.st === 'm' && MOSSE[q.mv]?.furia) { // mossa speciale in arrivo: parry a tempo, si allontana, oppure la prende. La guardia qui non serve
      const m = MOSSE[q.mv]; if (!this.vf) { this.vf = 1; const x = r(), pp = [.05, .16, .32, .50, .68][this.liv]; this.par = x < pp ? 2 : x < pp + (1 - pp) * [.12, .28, .45, .60, .72][this.liv] ? 1 : 0; this.quando = m.s - 3 - Math.floor(r() * 5); this.via = 1 + Math.floor(r() * 9); }
      if (this.par === 2 && q.t >= this.quando && lib) { this.par = 3; return I.PY; } if (this.par === 1 && q.t < m.s + m.a + 2) { if (d > 1.55) return I.IN | I.NP; if (lib && q.t >= this.via) { this.par = 3; this.coda = d > .95 || r() < .5 ? [[2, I.IN | I.NP], [2, 0], [2, I.IN | I.NP], [14, 0]] : [[3, r() < .5 ? I.SU : I.GIU], [12, 0]]; } return 0; } if (this.par >= 2) return 0; }
    else if (q.st === 'm') { const m = MOSSE[q.mv]; if (m) { const nuovo = this.mu !== q.mv + (S.f - q.t); if (q.t >= rit * .55 && q.t < m.s + m.a && nuovo) { this.mu = q.mv + (S.f - q.t); this.guar = 0; const vicino = d < (m.px ? 6 : m.c + (m.f || 0) + .5); if (vicino) { const x = r(); if (m.lv === 'p') { if (x < para * .7) this.coda = [[14, I.GIU]]; } else if (x < para) { this.guar = m.lv === 'b' ? 2 : 1; this.perf = this.liv > 0 && r() < [0, .04, .08, .14, .22][this.liv] ? m.s - 3 - Math.floor(r() * 3) : -1; if (lib && !m.om && this.liv > 0 && r() < .16 + .04 * this.liv && m.s - q.t > 5) { this.coda = [[3, r() < .5 ? I.SU : I.GIU], [10, 0]]; this.guar = 0; } else if (lib && this.contro.length && m.lv !== 'b' && r() < .05 + .05 * this.liv && m.s - q.t > 4) { this.esegui(this.contro[0]); return this.scelta(S, io); } } } }
      if (this.guar && this.perf > q.t + 1 && (p.inp & I.IN) === 0) return 0; // aspetta l'ultimo istante per la parata perfetta
      if (this.guar && q.t < m.s + m.a + 2) return (this.guar === 2 ? I.GIU | I.IN : I.IN) | (this.perf > 0 ? 0 : I.NP);
      // punizione: l'altro è scoperto
      const resto = m.s + m.a + m.r - q.t; if (lib && q.t > m.s + m.a && resto > 9 && d < 1.7 && this.pu !== this.mu) { this.pu = this.mu; if (r() < pun) { if (carico && resto > 15 && r() < .75) { this.coda = [[2, I.FU], [2, 0]]; return 0; } if (resto > 15 && this.lanci.length && d < 1.25) this.esegui(caso(this.lanci)); else this.esegui(caso(resto > 13 ? this.medie : this.rapide)); return this.scelta(S, io); } } } } else if (q.st !== 'm') this.guar = 0;
    if ((p.st === 'pa' || p.st === 'pb')) { if (p.t > p.stun - 4 && r() < .22) return I.P1; return (p.st === 'pb' ? I.GIU | I.IN : I.IN) | I.NP; }
    if (!lib) return 0;
    // avversario in aria: combo
    if (q.st === 'v' && q.hp > 0) { if (r() > combo && this.vol !== q.cj + 100) { this.vol = q.cj + 100; this.coda = [[20, 0]]; return 0; } const c = q.cj, el = LOTTATORI[this.id].el, L = (c === 0 ? ['1', '2', 'ga1', '4'] : c < 2 ? ['1', 'ga1', '2'] : c === 2 && !q.scr ? ['i1', '4', 'S'] : ['S', 'aS', '2', '4', 'ga1']).filter(x => { const m = MOSSE[el[x]]; return m && !m.cm && !m.px; }), scelta = caso(L.length ? L : ['1']), mm = MOSSE[el[scelta]], n = mm.s + 2, yp = q.y + q.vy * n - .0022 * (1 + .09 * c) * n * n;
      if (d > mm.c + mm.f + .05) return I.AV; if (yp < .95 && yp > .12 && q.vy < .05) { this.esegui(scelta); return this.scelta(S, io); } return 0; }
    if (q.st === 'mu' && d < 1.6) { this.esegui(caso(this.medie)); return this.scelta(S, io); } if (q.st === 'cr') { if (d > 1.1) return I.AV; if (q.t > 14 && q.t < 56) { this.esegui(caso(this.lanci.length ? this.lanci : this.medie)); return this.scelta(S, io); } }
    if (q.st === 'te' || q.st === 'ri') { if (q.st === 'te' && q.t < 14 && d < 1.3 && this.terra.length && r() < .02 + .02 * this.liv) { this.esegui(caso(this.terra)); return this.scelta(S, io); } if (d < 1.3) return r() < .7 ? I.IN : 0; return d > 1.9 ? I.AV : 0; }
    // gioco neutro: decide ogni tanto
    if (this.att > 0) { this.att--; return this.mov; } const x = r(), ag = attacca * 9 + (q.hp < 40 ? .1 : 0);
    if (carico && d < 1.7 && q.st !== 'g' && r() < (.08 + .03 * this.liv) * (this.pieno > 180 ? 3 : 1) * (q.st === 'i' || q.st === 'pa' ? .4 : 1) * (d < .7 ? .5 : 1)) { this.coda = [[2, I.FU], [2, 0]]; return 0; }
    if (d > 2.5) { if (this.lontane.length && r() < .20) this.esegui(this.lontane[0]); else if (x < .5) this.coda = [[3, I.AV], [2, 0], [12, I.AV]]; else { this.mov = I.AV; this.att = 12 + r() * 20; } }
    else if (d > 1.45) { if (r() < ag) { const L = r() < .5 && this.lunghe.length ? this.lunghe : this.medie; this.esegui(caso(L)); } else if (x < .52) { this.mov = I.AV; this.att = 6 + r() * 12; } else if (x < .66) this.coda = [[3, I.IN], [2, 0], [3, I.IN], [14, 0]]; else if (x < .80) this.coda = [[3, r() < .5 ? I.SU : I.GIU], [12, 0]]; else { this.mov = r() < .5 ? I.IN : 0; this.att = 8 + r() * 14; } }
    else { if (r() < ag * 1.35) { const y = r(); if (y < .34) this.esegui(caso(this.rapide)); else if (y < .62) this.esegui(caso(this.medie)); else if (y < .76 && this.basse.length) this.esegui(caso(this.basse)); else if (y < .88) this.coda = [[2, I.PR | (r() < .5 ? I.AV : 0)], [2, 0]]; else this.esegui(caso(this.lanci.length ? this.lanci : this.medie)); } else if (x < .30) { this.mov = I.IN; this.att = 8 + r() * 12; } else if (x < .42) this.coda = [[3, r() < .5 ? I.SU : I.GIU], [12, 0]]; else if (x < .54) this.coda = [[3, I.IN], [2, 0], [3, I.IN], [14, 0]]; else if (x < .64) { this.mov = I.GIU | I.IN; this.att = 10 + r() * 10; } else { this.mov = 0; this.att = 5 + r() * (16 - this.liv * 2); } }
    return this.coda.length ? this.scelta(S, io) : this.mov || 0;
  }
}
