// La rete del gioco. Ci si trova con un codice di 4 lettere.
// - dal sito: server MQTT pubblici per trovarsi e come ponte, più il collegamento diretto (WebRTC) quando la rete lo permette
// - dentro Claude: la capacità `room` della pagina
// Durante lo scontro ogni telefono simula da sé e riavvolge di qualche fotogramma quando arrivano i comandi dell'altro.
import { avanza, copia, impronta, TUTTI } from './sim.js';
import { stilePulito } from './accessori.js';
// cambia quando cambiano le regole dello scontro: versioni diverse non si incontrano, altrimenti vedrebbero scontri diversi
export const REGOLE = '2.0';
const SERVER = window.MZT_SERVER || ['wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt', 'wss://broker.emqx.io:8084/mqtt'], LET = 'BCDFGHLMNPRSTVZ', enc = new TextEncoder(), dec = new TextDecoder();
export const uid = () => Math.random().toString(36).slice(2, 10).padEnd(8, '0');
/* Il telefono è in secondo piano? Nelle app sulla schermata Home di iPhone la pagina a volte resta segnata come nascosta anche mentre la si usa,
   e agli altri risulterebbe assente: se il disegno continua a essere chiamato vuol dire che è in vista. */
let battito = -1e9, andata = false; export const inVista = () => { battito = performance.now(); }, nascosta = () => typeof document !== 'undefined' && (document.hidden || andata) && performance.now() - battito > 1500;
if (typeof document !== 'undefined' && typeof addEventListener === 'function') { document.addEventListener('visibilitychange', () => { andata = false; if (document.hidden) battito = -1e9; }, true); addEventListener('pagehide', () => { andata = true; battito = -1e9; }, true); addEventListener('pageshow', () => { andata = false; }, true); }
const lettera = L => L[Math.floor(Math.random() * L.length)], ora = () => Date.now();
/** Codice di una stanza: quelli dei tornei cominciano per T, le sfide a due mai. */
export const codice = (torneo = false) => (torneo ? 'T' : lettera(LET.replace('T', ''))) + lettera(LET) + lettera(LET) + lettera(LET), LETTERE = LET;

/* ---------- posta: un solo collegamento per server, con quanti argomenti si vuole ---------- */
const testo = s => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
const pacco = (h, corpo) => { const L = []; let n = corpo.length; do { let b = n % 128; n = Math.floor(n / 128); if (n) b |= 128; L.push(b); } while (n); const u = new Uint8Array(1 + L.length + corpo.length); u[0] = h; u.set(L, 1); u.set(corpo, 1 + L.length); return u; };
class Filo {
  constructor(url, posta) { this.url = url; this.po = posta; this.ws = null; this.ok = false; this.rtt = 999; this.prove = 0; this.pid = 1; this.tp = 0; this.sentito = 0; this.apri(); }
  apri() {
    clearTimeout(this.rit); if (this.morto) return; let ws, buf = new Uint8Array(0); try { ws = new WebSocket(this.url, 'mqtt'); } catch (e) { this.riprova(); return; } const vecchio = this.ws; this.ws = ws; this.ok = false; this.nato = ora(); this.tp = 0; if (vecchio) try { vecchio.close(); } catch (e) { /* già chiuso */ } ws.binaryType = 'arraybuffer';
    ws.onopen = () => { if (this.ws === ws) ws.send(pacco(0x10, [...testo('MQTT'), 4, 2, 0, 40, ...testo('mzt_' + uid() + uid().slice(0, 5))])); };
    ws.onmessage = e => {
      if (this.ws !== ws) return; this.sentito = ora(); const a = new Uint8Array(e.data); if (buf.length) { const n = new Uint8Array(buf.length + a.length); n.set(buf); n.set(a, buf.length); buf = n; } else buf = a;
      for (;;) { if (buf.length < 2) return; let len = 0, mul = 1, i = 1, b; do { if (i >= buf.length) return; b = buf[i++]; len += (b & 127) * mul; mul *= 128; } while (b & 128 && i < 5); if (buf.length < i + len) return; const tipo = buf[0] >> 4, corpo = buf.subarray(i, i + len); buf = buf.slice(i + len); this.pacchetto(tipo, corpo); } };
    ws.onclose = () => { if (this.ws !== ws) return; this.ok = false; this.po.cambia(); this.riprova(); }; ws.onerror = () => {};
  }
  riprova() { clearTimeout(this.rit); if (!this.morto) this.rit = setTimeout(() => this.apri(), Math.min(6000, 400 * 1.8 ** this.prove++) + Math.random() * 200); }
  pacchetto(tipo, c) {
    if (tipo === 2) { if (c[1] !== 0) { this.ws.close(); return; } for (const t of this.po.temi.keys()) this.abbona(t); this.ping(); if (!this.po.temi.size) { this.ok = true; this.prove = 0; } }
    else if (tipo === 9) { const primo = !this.ok; this.ok = true; this.prove = 0; if (primo) this.po.cambia(true); }
    else if (tipo === 13) { if (this.tp) { const r = ora() - this.tp; this.rtt = this.rtt === 999 ? r : this.rtt * .6 + r * .4; this.tp = 0; } }
    else if (tipo === 3) { const tl = c[0] << 8 | c[1]; this.po.arriva(dec.decode(c.subarray(2, 2 + tl)), c.length > 2 + tl ? dec.decode(c.subarray(2 + tl)) : ''); }
  }
  invia(b) { if (this.ws && this.ws.readyState === 1) { try { this.ws.send(b); return true; } catch (e) { /* si riprova */ } } return false; }
  abbona(t) { this.pid = this.pid % 60000 + 1; this.invia(pacco(0x82, [this.pid >> 8, this.pid & 255, ...testo(t + '/#'), 0])); }
  disdici(t) { this.pid = this.pid % 60000 + 1; this.invia(pacco(0xA2, [this.pid >> 8, this.pid & 255, ...testo(t + '/#')])); }
  ping() { if (this.ws && this.ws.readyState === 1 && !this.tp) { this.tp = ora(); this.invia(new Uint8Array([0xC0, 0])); } }
  /* un collegamento morto (cambio di rete, schermo spento) spesso non lo dice: se non risponde al ping lo si rifà */
  cura(fretta) { if (this.morto) return; const n = ora(), s = this.ws ? this.ws.readyState : 3; if (s === 1 && this.tp && n - this.tp > (fretta ? 1500 : 4500) || s === 0 && n - this.nato > 8000 || s === 1 && !this.ok && n - this.nato > 9000) { this.prove = Math.min(this.prove, 2); this.ok = false; this.po.cambia(); this.apri(); } else if (s === 1) this.ping(); else if (s === 3 && fretta) { this.prove = 0; this.apri(); } }
  chiudi() { this.morto = true; clearTimeout(this.rit); this.ok = false; try { this.ws.close(); } catch (e) { /* già chiuso */ } }
}
export class Posta {
  constructor(server = SERVER) { this.temi = new Map(); this.fili = server.map(u => new Filo(u, this)); let g = ora(); this.t = setInterval(() => { const n = ora(), fermo = n - g > 5000; g = n; if (fermo) this.fili.forEach(f => { f.tp = f.tp && n; }); this.fili.forEach(f => f.cura(fermo)); }, 2200); this.sveglia = () => { if (typeof document === 'undefined' || !document.hidden) this.fili.forEach(f => { f.tp = 0; f.ping(); setTimeout(() => f.cura(true), 1600); if (f.ws.readyState > 1) { f.prove = 0; f.apri(); } }); }; if (typeof document !== 'undefined') document.addEventListener('visibilitychange', this.sveglia); if (typeof addEventListener === 'function') addEventListener('online', this.sveglia); }
  get ok() { return this.fili.some(f => f.ok); } get rtt() { return Math.min(...this.fili.map(f => f.ok ? f.rtt : 999)); }
  cambia(su) { for (const x of [...this.temi.values()]) x.stato(su); }
  arriva(argomento, s) { for (const [t, x] of this.temi) if (argomento.startsWith(t + '/')) { x.riceve(argomento.slice(t.length + 1), s); return; } }
  apri(t, riceve, stato) { this.temi.set(t, { riceve, stato }); this.fili.forEach(f => { if (f.ok || f.ws.readyState === 1 && f.sentito > f.nato) f.abbona(t); }); }
  lascia(t) { this.temi.delete(t); this.fili.forEach(f => f.disdici(t)); }
  /** quanti: su quanti server mandare, dal più veloce */
  manda(argomento, s, ritieni = false, quanti = 9) { const b = pacco(ritieni ? 0x31 : 0x30, [...testo(argomento), ...enc.encode(s)]); let n = 0; for (const f of this.fili.filter(f => f.ok).sort((a, b) => a.rtt - b.rtt)) { if (f.invia(b) && ++n >= quanti) break; } return n; }
  chiudi() { clearInterval(this.t); if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', this.sveglia); if (typeof removeEventListener === 'function') removeEventListener('online', this.sveglia); this.fili.forEach(f => f.chiudi()); }
}
let posta = null, chiudiP = 0; const usaPosta = () => { clearTimeout(chiudiP); return posta ||= new Posta(); }, rendiPosta = () => { clearTimeout(chiudiP); chiudiP = setTimeout(() => { if (posta && !posta.temi.size) { posta.chiudi(); posta = null; } }, 30000); };

/** Il canale su cui ci si parla. riceve(m): messaggi; fatto(chiave, x): cose che restano scritte anche se chi le ha dette non c'è più. */
export async function canale(nome, { riceve, fatto = () => {}, vivo = () => {}, sempre = 0 }, P0) { // sempre: vale anche tra versioni diverse del gioco
  if (!P0 && window.claude && window.claude.use) { const r = await Promise.race([window.claude.use('room'), new Promise(q => setTimeout(() => q(null), 9000))]); if (!r) throw new Error('claude'); const room = await r.join('mzt' + (sempre ? '' : REGOLE.replace('.', '')) + '-' + nome.toLowerCase()); room.on('m', m => { if (!m.sameTab) riceve(m.data); }); return { server: false, ok: true, rtt: 120, emetti: m => { room.emit('m', m).catch(() => {}); }, ritieni() {}, chiudi() { try { room.leave && room.leave(); } catch (e) { /* già fuori */ } } }; }
  const P = P0 || usaPosta(), t = 'mazzate-gioco/' + (sempre ? 'progressi' : REGOLE) + '/' + nome; let chiuso = false; P.apri(t, (k, s) => { if (chiuso) return; try { if (k === 'm') riceve(JSON.parse(s)); else if (k.startsWith('f/')) fatto(k.slice(2), s ? JSON.parse(s) : null); } catch (e) { /* messaggio rovinato */ } }, su => { if (!chiuso && su) vivo(); });
  const fine = ora() + 10000; while (!P.ok && ora() < fine) await new Promise(q => setTimeout(q, 80)); if (!P.ok) { P.lascia(t); if (!P0) rendiPosta(); throw new Error('rete'); }
  return { server: true, get ok() { return P.ok; }, get rtt() { return P.rtt; }, emetti: (m, quanti) => P.manda(t + '/m', JSON.stringify(m), false, quanti), ritieni: (k, x) => P.manda(t + '/f/' + k, x === null ? '' : JSON.stringify(x), true), chiudi() { if (chiuso) return; chiuso = true; P.lascia(t); if (!P0) rendiPosta(); } };
}

/* ---------- archivio: fatti che ogni telefono tiene e ripassa agli altri. A pari chiave vince il più recente ---------- */
export class Archivio {
  constructor(id, scrivi, cambia, meglio) { this.id = id; this.scrivi = scrivi; this.cambia = cambia; this.meglio = meglio || (() => 0); this.f = new Map(); this.q = 0; }
  val(k) { const x = this.f.get(k); return x ? x.v : undefined; }
  metti(k, v) { const x = { v, q: ++this.q, b: this.id }; this.f.set(k, x); this.scrivi(k, x); this.cambia(k); }
  riceve(k, x, zitto) { if (typeof k !== 'string' || k.length > 40 || !x || typeof x !== 'object' || !Number.isInteger(x.q) || x.q < 0 || x.q > 1e9 || this.f.size > 400 && !this.f.has(k)) return false; const o = this.f.get(k); this.q = Math.max(this.q, x.q); if (o) { const m = this.meglio(k, x, o); if (m < 0 || m === 0 && (x.q < o.q || x.q === o.q && String(x.b) <= String(o.b))) return false; } this.f.set(k, { v: x.v, q: x.q, b: String(x.b).slice(0, 12) }); if (!zitto) this.cambia(k); return true; }
  get impronta() { let h = 7; for (const k of [...this.f.keys()].sort()) { const x = this.f.get(k), s = k + x.q + x.b; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; } return h; }
  get tutto() { return [...this.f].map(([k, x]) => [k, x]); }
}

/** Stanza a due. su: { stato(t), pari(info|null), msg(k, d) }. o: { id, con, lato } se si sa già chi sono i due; { spett } per chi guarda e basta. */
export async function entra(cod, io, su, o = {}, P0) {
  const id = o.id || uid(), n = uid(), t0 = ora(); let ch = null, altro = null, pc = null, dc = null, visto = 0, vistoD = 0, chiuso = false, tentD = 0, ultD = 0; const gia = new Set(), aperto = () => dc && dc.readyState === 'open', diretto = () => aperto() && ora() - vistoD < 900;
  const nuovo = k => { if (gia.has(k)) return true; gia.add(k); if (gia.size > 900) gia.delete(gia.values().next().value); return false; };
  const grezzo = (k, d, a, quanti) => { if (ch) ch.emetti({ i: uid(), f: id, n, k, d, ...(a ? { a } : {}) }, quanti); };
  /* i comandi di gioco vanno per la via diretta se è viva, altrimenti anche dal ponte; tutto il resto per tutte e due */
  const manda = (k, d) => { const m = { i: uid(), f: id, n, k, d }; if (aperto()) try { dc.send(JSON.stringify(m)); if (k === 'i' && diretto()) return; } catch (e) { /* passa dal ponte */ } if (ch) ch.emetti(m, k === 'i' ? 2 : 9); };
  const ospite = () => o.lato !== undefined ? o.lato === 1 : !!altro && (altro.t < t0 || altro.t === t0 && altro.id < id); // chi arriva dopo è l'ospite
  const ferma = () => { if (pc) { const p = pc; pc = null; dc = null; try { p.close(); } catch (e) { /* già chiuso */ } } }; let cand = [], desc = false;
  const rtc = async inizia => { if (!ch || !ch.server || !window.RTCPeerConnection || o.spett) return; ferma(); cand = []; desc = false; const p = pc = new RTCPeerConnection({ iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] }); p.onicecandidate = e => e.candidate && pc === p && grezzo('_c', e.candidate.toJSON()); const usa = c => { dc = c; c.onopen = () => { vistoD = ora(); su.stato('diretto'); }; c.onmessage = e => { vistoD = visto = ora(); try { const m = JSON.parse(e.data); if (altro && m.f === altro.id && m.n === altro.n && !nuovo(m.i) && m.k !== '_v') su.msg(m.k, m.d); } catch (x) { /* scarta */ } }; }; p.ondatachannel = e => usa(e.channel); if (inizia) { usa(p.createDataChannel('m', { ordered: false, maxRetransmits: 1 })); const of = await p.createOffer(); await p.setLocalDescription(of); grezzo('_o', { s: of.sdp }); } };
  const via = () => { altro = null; ferma(); su.pari(null); };
  const riceve = async m => {
    if (chiuso || !m || typeof m !== 'object' || m.f === id && m.n === n || typeof m.f !== 'string' || m.f.length > 12 || m.i && nuovo(m.i)) return; if (o.con && m.f !== o.con) { if (o.lato !== undefined && ['gs', 'gx'].includes(m.k)) su.msg(m.k, m.d, m.f); return; } if (m.f === id) return; if (m.a && m.a !== id) return;
    if (o.spett) { if (!m.k.startsWith('_')) su.msg(m.k, m.d, m.f); return; }
    if (m.k === '_p') { const d = m.d || {}; if (altro && altro.id !== m.f && ora() - visto < 5000) { if (d.a !== id) grezzo('_pieno', 0, m.f); return; } const cambiato = altro && (altro.id !== m.f || altro.n !== m.n); if (cambiato) via(); const primo = !altro; altro = { id: m.f, n: m.n, t: +d.t || 0, nome: String(d.nome || 'Avversario').slice(0, 14), pg: String(d.pg || '').slice(0, 14), ab: stilePulito(d.ab), pronto: !!d.pronto, via: !!d.via }; visto = ora(); if (primo) { polso(); tentD = 0; if (!ospite()) { ultD = ora(); rtc(true).catch(() => {}); } } su.pari(altro); return; }
    if (m.k === '_pieno') { if (!altro) su.stato('piena'); return; } if (!altro || m.f !== altro.id || m.n !== altro.n) return; visto = ora(); if (m.k === '_x') { via(); return; }
    try { if (m.k === '_o') { await rtc(false); if (!pc) return; const p = pc; await p.setRemoteDescription({ type: 'offer', sdp: String(m.d.s) }); desc = true; const a = await p.createAnswer(); await p.setLocalDescription(a); grezzo('_a', { s: a.sdp }); for (const c of cand.splice(0)) p.addIceCandidate(c).catch(() => {}); } else if (m.k === '_a' && pc) { await pc.setRemoteDescription({ type: 'answer', sdp: String(m.d.s) }); desc = true; for (const c of cand.splice(0)) pc.addIceCandidate(c).catch(() => {}); } else if (m.k === '_c') { if (pc && desc) pc.addIceCandidate(m.d).catch(() => {}); else cand.push(m.d); } else if (!m.k.startsWith('_')) su.msg(m.k, m.d); } catch (e) { console.warn('rete', e); } };
  let stato = { ...io, t: t0 }; const polso = () => { if (!o.spett) grezzo('_p', { ...stato, a: altro && altro.id, ...(nascosta() ? { via: 1 } : {}) }); };
  ch = await canale(cod, { riceve, vivo: () => polso() }, P0); polso(); setTimeout(() => !chiuso && polso(), 500);
  let giro = ora(); const batt = setInterval(() => { const q = ora(); if (q - giro > 4000) visto = Math.max(visto, q - 3000); giro = q; /* ero io fermo, non l'altro */ polso(); if (aperto()) try { dc.send(JSON.stringify({ i: uid(), f: id, n, k: '_v' })); } catch (e) { /* si vedrà */ } if (altro && q - visto > (o.pazienza ? o.pazienza() : 14000)) { via(); return; } if (altro && !ospite() && !aperto() && tentD < 5 && q - ultD > 6000) { tentD++; ultD = q; rtc(true).catch(() => {}); } }, 1500);
  const bye = e => { if (e && e.persisted) polso(); else grezzo('_x'); }, visib = () => polso(); if (typeof addEventListener === 'function') addEventListener('pagehide', bye); if (typeof document !== 'undefined') document.addEventListener('visibilitychange', visib);
  return { id, cod, get ospite() { return ospite(); }, get altro() { return altro; }, get diretto() { return diretto(); }, get silenzio() { return ora() - visto; }, get rtt() { return ch.rtt; }, manda, a: (k, d, chi) => grezzo(k, d, chi), set(p) { Object.assign(stato, p); polso(); }, esci() { if (chiuso) return; if (!o.spett) grezzo('_x'); chiuso = true; clearInterval(batt); if (typeof removeEventListener === 'function') removeEventListener('pagehide', bye); if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', visib); setTimeout(() => { ch.chiudi(); ferma(); }, 400); } };
}

/** Scontro sincronizzato con riavvolgimento. lato: 0 o 1 (chi sono io); seme: numero dello scontro, uguale per tutti e due.
 *  Ogni messaggio dice fin dove ho ricevuto e porta tutti i comandi che l'altro non ha ancora confermato: nessun buco può restare. */
const INIZIO = 2, CERTI = new Set(['ko', 'tempo', 'vince', 'fine']);
export class Sincro {
  constructor(S, lato, st, seme = 0) { this.S = S; this.l = lato; this.st = st; this.seme = seme; this.mie = new Map(); this.sue = new Map(); this.usate = new Map(); this.foto = new Map(); this.impr = new Map(); for (let f = 0; f <= INIZIO; f++) { this.mie.set(f, 0); this.sue.set(f, 0); } this.um = this.ult = this.conf = INIZIO; this.rit = st.diretto ? 2 : 4; this.max = 20; this.suoF = 0; this.suoV = 0; this.mioV = 0; this.lag = 0; this.f0 = S.f; this.giri = 0; this.salta = 0; this.ferma = 0; this.uio = -1; this.uS = 0; this.fine = null; this.evs = new Map(); this.detti = new Map(); }
  get f() { return this.S.f - this.f0; }
  ricevi(k, d) {
    if (!d || typeof d !== 'object') return;
    if (k === 'i' && Array.isArray(d)) { const [seme, m, fr, ack, va, ...v] = d; if (seme !== this.seme || !Number.isInteger(m) || v.length > 140) return; if (fr >= this.suoF) { this.suoF = fr | 0; this.suoV = +va || 0; } if (Number.isInteger(ack) && ack > this.conf && ack <= this.um) this.conf = ack; let da = Infinity; for (let i = 0; i < v.length; i++) { const f = m - v.length + 1 + i; if (f < 0 || f > this.f + 200 || this.sue.has(f) || f <= this.ult) continue; this.sue.set(f, v[i] & TUTTI); if (f < this.f && this.usate.get(f) !== (v[i] & TUTTI)) da = Math.min(da, f); } while (this.sue.has(this.ult + 1)) this.ult++; if (da < Infinity) this.riavvolgi(da); }
    else if (k === 'h' && Array.isArray(d)) { const [seme, f, h] = d; if (seme !== this.seme) return; const m = this.impr.get(f); if (this.l !== 0) return; if (m === undefined) { this.suoH = [f, h]; return; } if (m !== h) this.riallinea(); }
    else if (k === 'S' && this.l === 1 && d.seme === this.seme && d.s && Array.isArray(d.s.p) && Number.isInteger(d.f)) this.rimetti(d.f, d.s);
    else if (k === 'fine' && d.seme === this.seme && Array.isArray(d.w)) this.fine = d.w;
  }
  /* i due scontri si sono scostati: chi ha creato la stanza manda lo stato dell'ultimo fotogramma sicuro */
  riallinea() { const n = ora(); if (n - this.uS < 700) return; const c = Math.min(this.ult + 1, this.f), s = c === this.f ? this.S : this.foto.get(c); if (!s) return; this.uS = n; const x = copia(s); x.ev = []; this.scarti = (this.scarti || 0) + 1; this.st.manda('S', { seme: this.seme, f: c, s: x }); }
  rimetti(c, s) { if (c < this.ult - 90 || c > this.um + 1) return; const fin = this.f, x = copia(s); for (const k in x) this.S[k] = x[k]; this.S.f = c + this.f0; for (const M of [this.foto, this.impr]) for (const k of [...M.keys()]) if (k >= c) M.delete(k); for (let f = c; f < fin; f++) { this.foto.set(f, copia(this.S)); this.passo(f); } }
  riavvolgi(da) { const fin = this.f, s = this.foto.get(da); if (!s) return; const c = copia(s); for (const k in c) this.S[k] = c[k]; for (let f = da; f < fin; f++) { this.foto.set(f, copia(this.S)); this.passo(f); } }
  suaDi(f) { if (this.sue.has(f)) return this.sue.get(f); return (this.sue.get(this.ult) || 0) & 15; } // finché non arriva, si immagina che tenga la direzione
  passo(f) { const a = this.mie.get(f) || 0, b = this.suaDi(f); this.usate.set(f, b); if (this.l === 0) avanza(this.S, a, b); else avanza(this.S, b, a); if (this.S.ev.length) this.evs.set(f, this.S.ev.slice()); else this.evs.delete(f); }
  /* Cosa mostrare e far sentire. Un comando dell'altro che arriva tardi fa rifare qualche fotogramma: quello che è successo lì va raccontato lo stesso,
     ma una volta sola. K.O. e fine del tempo si annunciano solo quando sono sicuri, cioè con i comandi veri di tutti e due. */
  racconta(f) {
    const L = []; for (const g of [...this.evs.keys()].sort((a, b) => a - b)) { if (g < f - 60) { this.evs.delete(g); continue; }
      for (const e of this.evs.get(g)) { const k = e[0], lunga = /^(furia|presa)/.test(e[7] || ''), c = k + '|' + (e[1] ?? '') + '|' + (k === 'colpo' ? (e[7] || '') + '|' + (lunga ? e[3] : '') : k === 'mossa' ? e[2] : ''); let D = this.detti.get(c); if (!D) this.detti.set(c, D = []); if (D.some(u => Math.abs(g - u) <= (lunga ? 3 : 8)) || CERTI.has(k) && g > this.ult) continue; D.push(g); if (D.length > 24) D.shift(); L.push(e); } }
    return L; }
  invia() { const v = []; for (let q = Math.max(this.conf + 1, this.um - 119); q <= this.um; q++) v.push(this.mie.get(q) || 0); this.st.manda('i', [this.seme, this.um, this.f, this.ult, Math.round(this.mioV * 10) / 10, ...v]); }
  /** prova ad avanzare di un fotogramma; restituisce gli eventi oppure null se deve aspettare l'altro */
  tick(io) {
    const f = this.f; io &= TUTTI; const pr = f - this.ult; this.lag += (Math.max(0, pr) - this.lag) * .02; if (f % 90 === 0) { if (this.lag > 7 && this.rit < 8) this.rit++; else if (this.lag < 2.5 && this.rit > 2) this.rit--; }
    const m = f + this.rit; let nuovo = io !== this.uio; this.uio = io; while (this.um < m) this.mie.set(++this.um, io); if (++this.giri % (this.st.diretto ? 1 : 3) === 0 || nuovo) this.invia();
    if (pr > this.max) { this.ferma++; return null; } this.ferma = 0; this.mioV += (f - this.suoF - this.mioV) * .1; if ((this.mioV - this.suoV) / 2 > 1.2 && ++this.salta % 7 === 0) return null; // chi è davvero in anticipo rallenta un filo
    this.foto.set(f, copia(this.S)); this.passo(f); const ev = this.racconta(f); const c = Math.min(this.ult + 1, this.f - 1), h = c - c % 60; if (h > 0 && !this.impr.has(h) && this.foto.has(h)) { const x = impronta(this.foto.get(h)); this.impr.set(h, x); this.st.manda('h', [this.seme, h, x]); if (this.suoH && this.suoH[0] === h && this.suoH[1] !== x && this.l === 0) this.riallinea(); }
    const lim = Math.min(this.ult, f, this.conf) - 100; for (const M of [this.foto, this.usate, this.mie, this.sue]) for (const k of M.keys()) { if (k < lim) M.delete(k); else break; } return ev;
  }
}

/** Racconta uno scontro a chi guarda: manda i comandi confermati a blocchi, e a chi arriva dopo anche lo stato di partenza. */
export class Cronaca {
  constructor(sync, dati, manda) { this.y = sync; this.dati = dati; this.manda = manda; this.f = -1; this.da = -1; this.v = []; this.prima = []; this.spett = new Map(); }
  chiede(chi, capo) { const nuovo = capo || !this.spett.has(chi); if (this.spett.size > 20) return; this.spett.set(chi, ora()); if (nuovo) this.stato(chi); }
  stato(chi) { const y = this.y, c = Math.min(y.ult, y.f), s = y.foto.get(c) || (c === y.f ? y.S : null); if (!s) { this.spett.delete(chi); return; } this.invia(); this.f = c; this.da = c; this.prima = []; const S = copia(s); S.ev = []; this.manda('g0', { ...this.dati, f: c, S }, chi); }
  tick() { const y = this.y; if (!this.spett.size) return; const n = ora(); this.spett.forEach((t, k) => { if (n - t > 15000) this.spett.delete(k); }); const fin = Math.min(y.ult, y.f - 1); while (this.f <= fin) { const a = y.mie.get(this.f), b = y.sue.get(this.f); if (a === undefined || b === undefined) { this.spett.clear(); return; } this.v.push((a & TUTTI) + (b & TUTTI) * 32768); this.f++; } if (this.v.length >= 24 || y.S.fase === 'fine') this.invia(); }
  invia() { if (!this.v.length) return; this.manda('g', { m: this.dati.m, f: this.da - this.prima.length, v: [...this.prima, ...this.v] }); this.prima = this.v; this.da = this.f; this.v = []; } // ogni blocco ripete il precedente: se un messaggio si perde non resta un buco
}
/** Per raccontare uno scontro giocato su un telefono solo (contro il bot): stessa forma di Sincro. */
export class Locale {
  constructor(S) { this.S = S; this.f0 = S.f; this.mie = new Map(); this.sue = new Map(); this.foto = new Map(); } get f() { return this.S.f - this.f0; } get ult() { return this.f; }
  segna(a, b) { const f = this.f; this.mie.set(f, a & TUTTI); this.sue.set(f, b & TUTTI); if (f % 10 === 0) for (const M of [this.mie, this.sue]) for (const k of M.keys()) { if (k < f - 120) M.delete(k); else break; } }
}
/** L'altra metà: chi guarda riceve i blocchi e li riproduce con un piccolo ritardo. */
export class Platea {
  constructor(d) { this.m = d.m; this.f = d.f; this.b = new Map(); this.pieno = false; this.vuoto = 0; }
  riceve(d) { if (!d || d.m !== this.m || !Array.isArray(d.v) || d.v.length > 200) return; d.v.forEach((x, i) => { const f = (d.f | 0) + i; if (f >= this.f) this.b.set(f, x | 0); }); }
  prossimo() { const x = this.b.get(this.f); if (!this.pieno) { let n = 0; while (this.b.has(this.f + n)) n++; if (n < 40 && this.vuoto++ < 240) return null; if (!n) return null; this.pieno = true; } if (x === undefined) { this.pieno = false; this.vuoto = 0; return null; } this.b.delete(this.f++); return [x & TUTTI, x >> 15 & TUTTI]; }
  get lontano() { return this.b.size > 110; } // troppo indietro: si accelera
}
