// Sfida online. Ci si trova con un codice di 4 lettere, poi i due telefoni si parlano direttamente.
// - dal sito: server MQTT pubblici per trovarsi, poi collegamento diretto (WebRTC); se non riesce si continua passando dal server
// - dentro Claude: la capacità `room` della pagina
// Durante lo scontro ogni telefono simula da sé e riavvolge di qualche fotogramma quando arrivano i comandi dell'altro.
import { avanza, copia, impronta } from './sim.js';
const SERVER = window.MZT_SERVER || ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'], LET = 'BCDFGHLMNPRSTVZ', enc = new TextEncoder(), dec = new TextDecoder();
const uid = () => Math.random().toString(36).slice(2, 10);
export const codice = () => Array.from({ length: 4 }, () => LET[Math.floor(Math.random() * LET.length)]).join(''), LETTERE = LET;

/* cliente MQTT 3.1.1 minimo */
function mqtt(url, topic, onMsg, onState) {
  let ws, vivo = 0, morto = false, prove = 0, ok = false, rit = 0; const str = s => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; }, pack = (h, body) => { const L = []; let n = body.length; do { let b = n % 128; n = Math.floor(n / 128); if (n) b |= 128; L.push(b); } while (n); return new Uint8Array([h, ...L, ...body]); };
  const apri = () => { if (morto) return; let buf = new Uint8Array(0); try { ws = new WebSocket(url, 'mqtt'); } catch (e) { return; } ws.binaryType = 'arraybuffer'; const me = ws; ws.onopen = () => me.send(pack(0x10, [...str('MQTT'), 4, 2, 0, 30, ...str('mzt_' + uid() + uid().slice(0, 5))]));
    ws.onmessage = e => { const a = new Uint8Array(e.data), n = new Uint8Array(buf.length + a.length); n.set(buf); n.set(a, buf.length); buf = n; for (;;) { if (buf.length < 2) return; let len = 0, mul = 1, i = 1, b; do { if (i >= buf.length) return; b = buf[i++]; len += (b & 127) * mul; mul *= 128; } while (b & 128 && i < 5); if (buf.length < i + len) return; const tipo = buf[0] >> 4, corpo = buf.slice(i, i + len); buf = buf.slice(i + len); if (tipo === 2 && corpo[1] === 0) me.send(pack(0x82, [0, 1, ...str(topic), 0])); if (tipo === 9) { ok = true; prove = 0; clearInterval(vivo); vivo = setInterval(() => me.readyState === 1 && me.send(new Uint8Array([0xC0, 0])), 20000); onState(); } if (tipo === 3) { const tl = corpo[0] << 8 | corpo[1]; try { onMsg(JSON.parse(dec.decode(corpo.slice(2 + tl)))); } catch (x) { /* messaggio rovinato */ } } } };
    ws.onclose = () => { if (ws !== me) return; ok = false; clearInterval(vivo); onState(); if (!morto && prove++ < 8) rit = setTimeout(apri, Math.min(8000, 600 * 2 ** prove)); }; ws.onerror = () => {}; };
  apri(); return { get ok() { return ok; }, manda: s => { if (ok && ws.readyState === 1) ws.send(pack(0x30, [...str(topic), ...enc.encode(s)])); }, chiudi: () => { morto = true; clearTimeout(rit); clearInterval(vivo); try { ws.close(); } catch (e) { /* già chiuso */ } } };
}

/** Stanza a due. su: { stato(t), pari(info|null), msg(k, d) } */
export async function entra(cod, io, su) {
  const id = uid(), t0 = Date.now(); let L = [], room = null, altro = null, pc = null, dc = null, diretto = false, visto = 0, chiuso = false; const gia = new Set();
  const grezzo = (k, d) => { const m = { i: uid(), f: id, k, d }; if (room) room.emit('m', m).catch(() => {}); else { const s = JSON.stringify(m); L.forEach(l => l.manda(s)); } };
  const manda = (k, d) => { if (diretto && dc && dc.readyState === 'open' && !k.startsWith('_')) { try { dc.send(JSON.stringify([k, d])); return; } catch (e) { diretto = false; } } grezzo(k, d); };
  const ospite = () => altro && (altro.t < t0 || (altro.t === t0 && altro.id < id)); // chi arriva dopo è l'ospite
  const rtc = async inizia => { if (room || pc || !window.RTCPeerConnection) return; pc = new RTCPeerConnection({ iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] }); pc.onicecandidate = e => e.candidate && grezzo('_c', e.candidate.toJSON()); const usa = c => { dc = c; c.onopen = () => { diretto = true; su.stato('diretto'); }; c.onclose = () => { diretto = false; }; c.onmessage = e => { try { const [k, d] = JSON.parse(e.data); visto = Date.now(); su.msg(k, d); } catch (x) { /* scarta */ } }; }; pc.ondatachannel = e => usa(e.channel); if (inizia) { usa(pc.createDataChannel('m', { ordered: false, maxRetransmits: 1 })); const o = await pc.createOffer(); await pc.setLocalDescription(o); grezzo('_o', { s: o.sdp }); } }; const cand = []; let desc = false;
  const riceve = async m => {
    if (!m || typeof m !== 'object' || m.f === id || typeof m.f !== 'string' || m.f.length > 12) return; if (m.i) { if (gia.has(m.i)) return; gia.add(m.i); if (gia.size > 900) gia.delete(gia.values().next().value); }
    if (m.k === '_p') { const d = m.d || {}; if (altro && altro.id !== m.f) { if (m.d && m.d.a !== id) grezzo('_pieno', { a: m.f }); return; } const nuovo = !altro; altro = { id: m.f, t: +d.t || 0, nome: String(d.nome || 'Avversario').slice(0, 14), pg: String(d.pg || '').slice(0, 14), ab: d.ab ? 1 : 0, pronto: !!d.pronto }; visto = Date.now(); if (nuovo) { polso(); if (!ospite()) rtc(true).catch(() => {}); } su.pari(altro); return; }
    if (m.k === '_pieno') { if (m.d && m.d.a === id && !altro) su.stato('piena'); return; } if (!altro || m.f !== altro.id) return; visto = Date.now();
    if (m.k === '_x') { altro = null; diretto = false; if (pc) { pc.close(); pc = null; dc = null; desc = false; } su.pari(null); return; }
    try { if (m.k === '_o') { if (pc) { pc.close(); pc = null; } desc = false; await rtc(false); if (!pc) return; await pc.setRemoteDescription({ type: 'offer', sdp: String(m.d.s) }); desc = true; const a = await pc.createAnswer(); await pc.setLocalDescription(a); grezzo('_a', { s: a.sdp }); for (const c of cand.splice(0)) pc.addIceCandidate(c).catch(() => {}); } else if (m.k === '_a' && pc) { await pc.setRemoteDescription({ type: 'answer', sdp: String(m.d.s) }); desc = true; for (const c of cand.splice(0)) pc.addIceCandidate(c).catch(() => {}); } else if (m.k === '_c') { if (pc && desc) pc.addIceCandidate(m.d).catch(() => {}); else cand.push(m.d); } else if (!m.k.startsWith('_')) su.msg(m.k, m.d); } catch (e) { console.warn('rete', e); } };
  let stato = { ...io, t: t0 }; const polso = () => grezzo('_p', { ...stato, a: altro && altro.id });
  if (window.claude && window.claude.use) { const r = await Promise.race([window.claude.use('room'), new Promise(q => setTimeout(() => q(null), 9000))]); if (!r) throw new Error('claude'); room = await r.join('mzt-' + cod.toLowerCase()); room.on('m', m => { if (!m.sameTab) riceve(m.data); }); }
  else { L = SERVER.map(u => mqtt(u, 'mazzate-gioco/2026/' + cod, riceve, () => polso())); const fine = Date.now() + 9000; while (!L.some(l => l.ok) && Date.now() < fine) await new Promise(q => setTimeout(q, 120)); if (!L.some(l => l.ok)) { L.forEach(l => l.chiudi()); throw new Error('rete'); } }
  polso(); setTimeout(polso, 500); let giro = Date.now(); const batt = setInterval(() => { const ora = Date.now(); if (ora - giro > 4000) visto = Math.max(visto, ora - 3000); giro = ora; /* ero io fermo, non l'altro */ polso(); if (altro && ora - visto > 14000) { altro = null; su.pari(null); } }, 1800); const bye = () => grezzo('_x'); addEventListener('pagehide', bye);
  return { id, cod, get ospite() { return ospite(); }, get altro() { return altro; }, get diretto() { return diretto; }, manda, set(p) { Object.assign(stato, p); polso(); }, esci() { if (chiuso) return; chiuso = true; grezzo('_x'); clearInterval(batt); removeEventListener('pagehide', bye); setTimeout(() => { L.forEach(l => l.chiudi()); if (pc) pc.close(); if (room && room.leave) try { room.leave(); } catch (e) { /* già fuori */ } }, 250); } };
}

/** Scontro sincronizzato con riavvolgimento. lato: 0 o 1 (chi sono io) */
export class Sincro {
  constructor(S, lato, st) { this.S = S; this.l = lato; this.st = st; this.mie = new Map(); this.sue = new Map(); this.usate = new Map(); this.foto = new Map(); this.ult = -1; this.rit = st.diretto ? 2 : 4; this.max = st.diretto ? 9 : 14; for (let f = 0; f <= this.rit; f++) { this.mie.set(f, 0); this.sue.set(f, 0); } this.ult = this.rit; this.suoF = 0; this.impr = new Map(); this.attesa = 0; this.f0 = S.f; this.pinga = 0; this.salta = 0; }
  get f() { return this.S.f - this.f0; }
  ricevi(k, d) {
    if (k === 'i' && Array.isArray(d)) { const [ult, fr, ...v] = d; if (!Number.isFinite(ult) || v.length > 40) return; this.suoF = Math.max(this.suoF, fr | 0); let da = Infinity; for (let i = 0; i < v.length; i++) { const f = ult - v.length + 1 + i; if (f < 0 || this.sue.has(f)) continue; this.sue.set(f, v[i] & 2047); if (f < this.f && this.usate.get(f) !== (v[i] & 2047)) da = Math.min(da, f); } while (this.sue.has(this.ult + 1)) this.ult++; if (da < Infinity) this.riavvolgi(da); }
    else if (k === 'h' && Array.isArray(d)) { const [f, h] = d; const m = this.impr.get(f); if (m !== undefined && m !== h && this.l === 0) { this.st.manda('S', { f: this.f, s: this.S }); } }
    else if (k === 'S' && this.l === 1 && d && d.s && d.s.p) { this.S = Object.assign(this.S, d.s); this.foto.clear(); this.usate.clear(); }
  }
  riavvolgi(da) { const fin = this.f, s = this.foto.get(da); if (!s) return; const c = copia(s); for (const k in c) this.S[k] = c[k]; for (let f = da; f < fin; f++) { this.foto.set(f, copia(this.S)); this.passo(f, true); } }
  suaDi(f) { if (this.sue.has(f)) return this.sue.get(f); let u = this.sue.get(this.ult) || 0; return u & 15; } // finché non arriva, si immagina che tenga la direzione
  passo(f) { const a = this.mie.get(f) || 0, b = this.suaDi(f); this.usate.set(f, b); if (this.l === 0) avanza(this.S, a, b); else avanza(this.S, b, a); }
  /** prova ad avanzare di un fotogramma; restituisce gli eventi oppure null se deve aspettare l'altro */
  tick(io) {
    const f = this.f; const m = f + this.rit; if (!this.mie.has(m)) this.mie.set(m, io & 2047); if (++this.pinga % (this.st.diretto ? 1 : 3) === 0) { const v = []; for (let q = Math.max(0, m - 15); q <= m; q++) v.push(this.mie.get(q) || 0); this.st.manda('i', [m, f, ...v]); }
    if (f - this.ult > this.max) { this.attesa++; return null; } this.attesa = 0; const van = f - this.suoF; if (van > 3 && ++this.salta % 6 === 0) return null; // chi è in anticipo rallenta un filo
    this.foto.set(f, copia(this.S)); this.passo(f); const ev = this.S.ev.slice(); const c = Math.min(this.ult, this.f) - 1; if (c > 0 && c % 90 === 0 && !this.impr.has(c) && this.foto.has(c)) { const h = impronta(this.foto.get(c)); this.impr.set(c, h); this.st.manda('h', [c, h]); }
    for (const M of [this.foto, this.usate, this.mie, this.sue]) for (const k of M.keys()) { if (k < Math.min(this.ult, f) - 40) M.delete(k); else break; } return ev;
  }
}
