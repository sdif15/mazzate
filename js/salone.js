// Il torneo online, senza schermo: chi è iscritto, chi c'è, i risultati. Non esiste "il telefono che tiene i conti":
// ogni iscrizione e ogni risultato è un fatto scritto che resta sui server e che tutti i telefoni si ripassano; ognuno ricostruisce da solo lo stesso torneo.
import { stilePulito } from './accessori.js';
import * as Tor from './torneo.js';
import { canale, Archivio, uid, nascosta } from './rete.js';
const ora = () => Date.now(), CHIAVE = /^(T|[gx]\/[a-z0-9]{1,12}|r\/\d{1,3}\/\d{1,3})$/, DURA = 10 * 36e5;
export const ASSENZA = 90000; // dopo quanto, a chi manca, si dà partita persa
/* fra due risultati dello stesso incontro: quello giocato batte quello a tavolino, poi vale chi ha creato l'incontro, poi il primo scritto. Così tutti scelgono lo stesso */
const meglio = (k, x, o) => { if (k[0] !== 'r') return 0; const a = x.v, b = o.v; if (!a || !b) return a ? 1 : b ? -1 : 0; if (a.t !== b.t) return 0; const c = (a.w ? 1 : 0) - (b.w ? 1 : 0) || (a.l | 0) - (b.l | 0) || x.q - o.q || (String(x.b) < String(o.b) ? -1 : String(x.b) > String(o.b) ? 1 : 0); return c < 0 ? 1 : -1; };
const pulito = (g, id) => ({ id: String(id ?? g.id).slice(0, 12), nome: String(g.nome || 'Amico').slice(0, 14), pg: String(g.pg || 'sdif').slice(0, 14), ab: stilePulito(g.ab), ...(g.bot ? { bot: 1 } : {}) });

export class Salone {
  /** su: { cambia(), msg(k, d, da), fuori() } */
  constructor(cod, io, su, o = {}) { this.cod = cod; this.io = { ...io }; this.su = su; this.id = o.id || uid(); this.nuovo = !!o.nuovo; this.P0 = o.P0; this.n = uid(); this.nato = ora(); this.pari = new Map(); this.gia = new Set(); this.occ = -1; this.pr = -1; this.ver = 0; this.verT = -1; this._T = null; this.manca = new Map(); this.chiuso = false; this.lib = new Map(); this.uF = 0; this.div = new Map(); this.daP = new Map();
    this.A = new Archivio(this.id, (k, x) => { if (this.ch) { this.ch.ritieni(k, x); if (!this.ch.server) this.emetti('_f', [[k, x]]); } }, () => { this.ver++; this.cambiato(); }, meglio); }
  emetti(k, d, a) { if (this.ch && !this.chiuso) this.ch.emetti({ i: uid(), f: this.id, n: this.n, k, d, ...(a ? { a } : {}) }); }
  manda(k, d, a) { this.emetti(k, d, a); }
  polso(fretta) { this.uP = ora(); const via = typeof document !== 'undefined' ? nascosta() : this.dorme; this.emetti('_p', { occ: this.occ, pr: this.pr, h: this.A.impronta, na: this.nato, ...(via ? { via: 1 } : {}), ...(fretta ? { ci: 1 } : {}) }); }
  set(p) { Object.assign(this, p); this.polso(); }
  async apri() {
    this.ch = await canale(this.cod, { riceve: m => this.riceve(m), fatto: (k, x) => { if (x && this.accetta(k, x)) this.A.riceve(k, x); }, vivo: () => this.polso(1) }, this.P0); this.polso(1);
    if (this.nuovo) { await new Promise(q => setTimeout(q, 700)); /* se il codice è rimasto scritto da un vecchio torneo, il nuovo lo scavalca */ this.A.metti('T', { t: uid(), nato: ora(), n: 0, tipo: 'elim', rit: false, vinti: 2, bot: 'pari', liv: 1, fase: 'attesa', capo: this.id }); }
    this.pronto = true; this.iscrivi(); let g = ora(); this.batt = setInterval(() => { const n = ora(); if (n - g > 5000) { this.pari.forEach(p => { p.visto = Math.max(p.visto, n - 4000); }); this.manca.clear(); this.polso(1); } g = n; this.cura(); }, 2000); this.timb = setInterval(() => this.polso(), 2600);
    this.bye = e => { this.dorme = 1; this.polso(); void e; }; this.vis = () => { this.dorme = 0; this.polso(1); }; if (typeof addEventListener === 'function') { addEventListener('pagehide', this.bye); addEventListener('pageshow', this.vis); } if (typeof document !== 'undefined') document.addEventListener('visibilitychange', this.vis); return this;
  }
  accetta(k, x) { if (!CHIAVE.test(k)) return false; const v = x.v; if (v === null) return true; if (typeof v !== 'object') return false; if (k === 'T') return Number.isFinite(v.nato) && ora() - v.nato < DURA && ['attesa', 'gioco'].includes(v.fase) && ['girone', 'elim'].includes(v.tipo) && (v.fase === 'attesa' || Array.isArray(v.G) && v.G.length >= 2 && v.G.length <= Tor.MAX); return typeof v.t === 'string'; }
  riceve(m) {
    if (this.chiuso || !m || typeof m !== 'object' || typeof m.f !== 'string' || m.f.length > 12 || typeof m.k !== 'string') return; if (m.f === this.id) { if (m.n !== this.n && m.k === '_p' && m.d && m.d.na < this.nato && !this.doppio) { this.doppio = 1; this.su.fuori('doppio'); } return; } if (m.i) { if (this.gia.has(m.i)) return; this.gia.add(m.i); if (this.gia.size > 2500) this.gia.delete(this.gia.values().next().value); } if (m.a && m.a !== this.id) return;
    let p = this.pari.get(m.f); if (!p) { if (this.pari.size > 40) return; p = { id: m.f, occ: -1, pr: -1, via: false, h: 0, visto: 0 }; this.pari.set(m.f, p); } const prima = this.qui(m.f), o1 = p.occ + '/' + p.pr; p.visto = ora();
    if (m.k === '_p') { const d = m.d || {}; p.occ = Number.isInteger(d.occ) ? d.occ : -1; p.pr = Number.isInteger(d.pr) ? d.pr : -1; p.via = !!d.via; p.h = d.h | 0; if (d.ci && ora() - (this.uP || 0) > 500) this.polso(); if (p.h !== this.A.impronta) { const c = (this.div.get(m.f) || 0) + 1; this.div.set(m.f, c); if ((c > 1 || d.ci && !this.ch.server) && ora() - this.uF > 4000) { this.uF = ora(); setTimeout(() => { if (!this.chiuso && ora() - (this.uFa || 0) > 900) this.tuttiIFatti(); }, Math.random() * 500); } } else this.div.delete(m.f); if (prima !== this.qui(m.f) || o1 !== p.occ + '/' + p.pr) this.cambiato(); return; }
    if (m.k === '_f' || m.k === '_F') { if (m.k === '_F') this.uFa = ora(); let c = false; if (Array.isArray(m.d)) for (const e of m.d.slice(0, 200)) if (Array.isArray(e) && e[1] && this.accetta(e[0], e[1])) c = this.A.riceve(e[0], e[1], true) || c; if (c) { this.ver++; this.cambiato(); } return; }
    if (m.k === '_x') { p.visto = 0; this.cambiato(); return; } if (!m.k.startsWith('_')) this.su.msg(m.k, m.d, m.f);
  }
  tuttiIFatti() { const L = this.A.tutto; for (let i = 0; i < L.length; i += 40) this.emetti('_F', L.slice(i, i + 40)); }
  cambiato() { if (this.chiuso) return; if (this.pronto) this.iscrivi(); if (!this.inCoda) { this.inCoda = true; Promise.resolve().then(() => { this.inCoda = false; if (!this.chiuso) this.su.cambia(); }); } }
  /* ---- chi c'è ---- */
  qui(id) { if (id === this.id) return true; const p = this.pari.get(id); return !!p && !p.via && ora() - p.visto < 9000; }
  occupato(id) { return id === this.id ? this.occ : this.qui(id) ? this.pari.get(id).occ : -1; }
  attende(id) { return id === this.id ? this.pr : this.qui(id) ? this.pari.get(id).pr : -1; }
  get base() { const b = this.A.val('T'); return b || null; }
  capo() { const b = this.base; if (!b) return null; if (this.qui(b.capo)) return b.capo; const T = this.T; for (const g of T.G) if (!g.bot && this.qui(g.id)) return g.id; return null; }
  get comando() { return this.capo() === this.id; }
  ritirato(id) { const b = this.base, x = this.A.val('x/' + id); return !!(b && x && x.t === b.t && x.n === b.n); }
  /* ---- iscrizione: ognuno scrive la propria ---- */
  iscrivi() { const b = this.base; if (!b || this.via) return; const k = 'g/' + this.id, v = this.A.val(k), x = this.A.val('x/' + this.id); if (x && x.t === b.t && x.k) { this.via = 1; this.su.fuori('tolto'); return; } if (x && x.t === b.t && x.n === b.n) this.A.metti('x/' + this.id, null); if (!v || v.t !== b.t || v.nome !== this.io.nome || v.pg !== this.io.pg || v.ab !== this.io.ab) this.A.metti(k, { t: b.t, nome: this.io.nome, pg: this.io.pg, ab: this.io.ab, o: v && v.t === b.t ? v.o : ora() }); }
  sono(io) { Object.assign(this.io, io); this.iscrivi(); }
  /* ---- il torneo ricostruito dai fatti ---- */
  get T() {
    if (this.verT === this.ver) return this._T; this.verT = this.ver; const b = this.base; if (!b) return this._T = null; const info = new Map(); for (const [k, x] of this.A.f) if (k.startsWith('g/') && x.v && x.v.t === b.t) info.set(k.slice(2), x.v); const f = { v: this.ver, tipo: b.tipo, ritorno: !!b.rit, vinti: Math.min(3, Math.max(1, b.vinti | 0)), bot: b.bot, liv: Math.min(4, Math.max(0, b.liv | 0)), capo: String(b.capo).slice(0, 12), n: b.n | 0, fase: 'attesa', G: [], M: [] };
    if (b.fase === 'attesa') { f.G = [...info].filter(([id]) => { const x = this.A.val('x/' + id); return !(x && x.t === b.t && x.k); }).sort((p, q) => p[1].o - q[1].o || (p[0] < q[0] ? -1 : 1)).slice(0, Tor.MAX).map(([id, g]) => pulito(g, id)); return this._T = f; }
    f.G = b.G.map(g => { const i = !g.bot && info.get(String(g.id)); return pulito(i ? { ...g, ...i } : g, g.id); }); f.fase = 'gioco'; f.M = f.tipo === 'elim' ? Tor.tabellone(f.G.length) : Tor.girone(f.G.length, f.ritorno); const R = []; const pre = 'r/' + f.n + '/'; for (const [k, x] of this.A.f) if (k.startsWith(pre) && x.v && x.v.t === b.t) R.push([+k.slice(pre.length), x.v]); R.sort((p, q) => p[0] - q[0]);
    for (let giro = 0, c = true; c && giro < 40; giro++) { c = false; for (const [i, r] of R) { const m = f.M[i]; if (!m || Tor.finita(m)) continue; const s = Array.isArray(r.s) && r.s.length === 2 && !r.w ? r.s.map(y => Math.min(3, Math.max(0, y | 0))) : null; if (Tor.segna(f, i, r.vin | 0, s, r.w | 0)) c = true; } } return this._T = f;
  }
  get posto() { const T = this.T; return T && T.fase !== 'attesa' ? T.G.findIndex(g => g.id === this.id) : -1; }
  /** il mio prossimo incontro non ancora giocato, se c'è */
  get mio() { const T = this.T, k = this.posto; return T && k >= 0 && T.fase === 'gioco' ? T.M.find(m => !Tor.finita(m) && (m.a === k || m.b === k) && m.a !== -2 && m.b !== -2) || null : null; }
  inCorso(m) { const T = this.T; return [m.a, m.b].some(k => k >= 0 && !T.G[k].bot && this.occupato(T.G[k].id) === m.i); }
  /* ---- comandi di chi organizza ---- */
  imposta(p) { const b = this.base; if (b && b.fase === 'attesa' && this.comando) this.A.metti('T', { ...b, ...p }); }
  togli(id) { const b = this.base; if (b && b.fase === 'attesa' && this.comando && id !== this.id) this.A.metti('x/' + id, { t: b.t, n: b.n, k: 1 }); }
  /** quanti bot servono con n persone */
  static quantiBot(n, tipo, bot) { if (bot === 'no' || n < 2) return 0; if (bot === 'pieno' && tipo === 'elim') { let L = 2; while (L < n) L *= 2; return Math.min(L, Tor.MAX) - n; } return n % 2 && n < Tor.MAX ? 1 : 0; }
  comincia(ids, caso = Math.random) {
    const b = this.base, T = this.T; if (!b || b.fase !== 'attesa' || !this.comando || T.G.length < 2) return false; const mesc = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(caso() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }; const G = mesc(T.G), nb = Salone.quantiBot(G.length, b.tipo, b.bot), lib = mesc(ids.filter(x => !G.some(g => g.pg === x))); for (let i = 0; i < nb; i++) G.push({ id: 'bot' + (i + 1), nome: nb > 1 ? 'Bot ' + (i + 1) : 'Bot', pg: lib[i] || ids[i], ab: 0, bot: 1 });
    this.A.metti('T', { ...b, fase: 'gioco', G }); return true;
  }
  ancora() { const b = this.base; if (!b || !this.comando) return; const { G, ...r } = b; void G; this.A.metti('T', { ...r, n: (b.n | 0) + 1, fase: 'attesa', capo: this.id }); }
  risultato(i, vin, s, w = 0, l = 0) { const b = this.base; if (b && b.fase === 'gioco') this.A.metti(`r/${b.n | 0}/${i}`, { t: b.t, vin, s, w, l }); }
  /** da quanto un incontro si potrebbe giocare e nessuno lo comincia (ms) */
  fermo(m) { const k = (this.base ? this.base.n | 0 : 0) + '/' + m.i; return this.daP.has(k) ? ora() - this.daP.get(k) : 0; }
  /** da quanto manca un giocatore (ms), 0 se c'è */
  assenza(id) { return this.manca.has(id) ? ora() - this.manca.get(id) : 0; }
  cura() {
    const T = this.T; if (!T) return; const v0 = [...this.pari.values()].map(p => this.qui(p.id)).join(); if (v0 !== this.v0) { this.v0 = v0; this.cambiato(); } for (const g of T.G) if (!g.bot) { if (this.qui(g.id)) this.manca.delete(g.id); else if (!this.manca.has(g.id)) this.manca.set(g.id, ora()); } { const P = T.fase === 'gioco' ? Tor.pronti(T).filter(m => !this.inCorso(m)).map(m => T.n + '/' + m.i) : []; for (const k of this.daP.keys()) if (!P.includes(k)) this.daP.delete(k); for (const k of P) if (!this.daP.has(k)) this.daP.set(k, ora()); } if (T.fase !== 'gioco' || !this.comando) return;
    for (const m of Tor.pronti(T)) { const g = [T.G[m.a], T.G[m.b]]; if (g[0].bot && g[1].bot) { const x = Math.random() < .5 ? 0 : 1, p = Math.floor(Math.random() * T.vinti); this.risultato(m.i, x ? m.b : m.a, x ? [p, T.vinti] : [T.vinti, p]); continue; } if (this.inCorso(m)) continue; const pazienza = g.some(q => q.bot) ? ASSENZA * 2 : ASSENZA /* contro un bot nessuno resta ad aspettare: c'è più tempo per tornare */, via = g.map(q => !q.bot && (this.ritirato(q.id) || this.assenza(q.id) > pazienza)), ok = g.map(q => q.bot || this.qui(q.id)); if (via[0] && via[1]) { if (T.tipo === 'elim') this.risultato(m.i, m.a, null, 1); else this.risultato(m.i, -1, null, 2); } else if (via[0] && ok[1]) this.risultato(m.i, m.b, null, 1); else if (via[1] && ok[0]) this.risultato(m.i, m.a, null, 1); }
  }
  /** esce. definitivo: lascia il torneo (altrimenti può rientrare al suo posto) */
  esci(definitivo) {
    if (this.chiuso) return; const b = this.base, T = this.T; if (b && this.ch) { const altri = T.G.some(g => !g.bot && g.id !== this.id && this.qui(g.id)); if (definitivo && b.fase === 'attesa') { if (b.capo === this.id && altri) this.A.metti('T', { ...b, capo: T.G.find(g => g.id !== this.id && this.qui(g.id)).id }); this.via = 1; this.A.metti('g/' + this.id, null); } else if (definitivo && T.fase === 'gioco' && this.posto >= 0) { this.via = 1; this.A.metti('x/' + this.id, { t: b.t, n: b.n, r: 1 }); } if (!altri && (T.fase === 'fine' || definitivo && b.fase === 'attesa' && T.G.every(g => g.id === this.id))) for (const k of this.A.f.keys()) this.ch.ritieni(k, null); }
    this.emetti('_x'); this.chiuso = true; clearInterval(this.batt); clearInterval(this.timb); if (typeof removeEventListener === 'function') { removeEventListener('pagehide', this.bye); removeEventListener('pageshow', this.vis); } if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', this.vis); const ch = this.ch; if (ch) setTimeout(() => ch.chiudi(), 500);
  }
}
