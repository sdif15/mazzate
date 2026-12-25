// I progressi su un altro dispositivo, senza account: un codice breve da scrivere a mano, che vale finché la finestra è aperta,
// e uno lungo da copiare, che contiene tutto e vale sempre, anche senza internet.
import { canale } from './rete.js';
import { stilePulito } from './accessori.js';
import { CAPITOLI } from './storia.js';

/* Gli elenchi con cui si scrive il codice: si allungano solo in fondo, altrimenti i codici vecchi non si leggono più. */
export const CHI = ['giorgia', 'olga', 'luca', 'roxy', 'manu', 'sdif', 'gianni', 'ciro', 'matteo', 'mariarita', 'annarosa', 'marika', 'kekka', 'francy', 'martina', 'paolo', 'anna', 'raffaele', 'silvio', 'mimmo', 'becio', 'fofo', 'pepe', 'fell', 'claudio', 'robi', 'francesco'];
export const COSE = ['v:tuta', 'v:fluo', 'v:kimono', 'v:kimonoN', 'v:smoking', 'v:dieci', 'v:mare', 'v:natale', 'v:pelle', 'v:torero', 'v:cosmo', 'v:eroe', 'v:oro', 'testa:fascia', 'testa:natale', 'testa:berretto', 'testa:bandana', 'testa:gatto', 'testa:cuoco', 'testa:cuffie', 'testa:renna', 'testa:cilindro', 'testa:casco', 'testa:aureola', 'testa:corona', 'viso:sole', 'viso:cuore', 'viso:baffoni', 'viso:pagliaccio', 'viso:benda', 'viso:maschera', 'collo:papillon', 'collo:sciarpa', 'collo:catena', 'collo:fiori', 'collo:medaglia', 'schiena:mantello', 'schiena:zaino', 'schiena:ali', 'schiena:pipistrello', 'schiena:guscio', 'mani:guantoni', 'mani:guantoniB', 'mani:guantoniO', 'v:sei7', 'v:ologramma'];
export const LEZ = ['muovi', 'colpi', 'para', 'bassi', 'presa', 'libera', 'stella', 'furia', 'parry', 'perfetta'], POSTI_AR = ['piazza', 'cortile', 'casale', 'chiesa', 'montegrappa', 'palestra'];
const CAP = CAPITOLI.length, enc = new TextEncoder(), dec = new TextDecoder(), A62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

/* ---------- scrivere e leggere i dati, in meno spazio possibile ---------- */
class Penna {
  constructor() { this.b = []; }
  n(x) { x = Math.min(2 ** 48, Math.max(0, Math.floor(+x) || 0)); while (x > 127) { this.b.push(x % 128 + 128); x = Math.floor(x / 128); } this.b.push(x); return this; }
  mappa(L, si) { this.n(L.length); for (let i = 0; i < L.length; i += 8) { let v = 0; for (let j = 0; j < 8 && i + j < L.length; j++) if (si(L[i + j])) v |= 1 << j; this.b.push(v); } return this; }
  conti(L, o = {}) { this.mappa(L, k => +(o || {})[k] > 0); for (const k of L) if (+(o || {})[k] > 0) this.n(o[k]); return this; }
  s(t) { const u = enc.encode(String(t)); this.n(u.length); this.b.push(...u); return this; }
}
class Occhio {
  constructor(u) { this.u = u; this.i = 0; }
  byte() { if (this.i >= this.u.length) throw new Error('corto'); return this.u[this.i++]; }
  n() { let x = 0, m = 1, b; do { b = this.byte(); x += (b & 127) * m; m *= 128; } while (b & 128 && m < 2 ** 50); return x; }
  mappa(L) { const n = this.n(), o = {}; for (let i = 0; i < n; i += 8) { const v = this.byte(); for (let j = 0; j < 8 && i + j < n; j++) if (v >> j & 1 && L[i + j]) o[L[i + j]] = 1; else if (v >> j & 1) o['?' + (i + j)] = 1; } return o; }
  conti(L) { const o = this.mappa(L); for (const k in o) { const v = this.n(); if (k[0] === '?') delete o[k]; else o[k] = v; } return o; }
  s() { const n = this.n(), a = this.u.subarray(this.i, this.i + n); if (a.length < n) throw new Error('corto'); this.i += n; return dec.decode(a); }
}
const noti = o => Object.fromEntries(Object.entries(o).filter(([k]) => k[0] !== '?')), fino = (x, m) => Math.min(m, Math.max(0, x | 0));
const conto = (u, s = 0x811c9dc5) => { for (const x of u) { s ^= x; s = Math.imul(s, 0x01000193) >>> 0; } return s; };

export function impacca(m) {
  const p = new Penna(), S = m.storia || {}, st = i => fino((S.stelle || {})[i], 7), t = m.tabella, u = m.usi || {}; p.n(1).n(m.monete).mappa(COSE, c => (m.presi || {})[c]).n(S.fatti).n(CAP);
  for (let i = 0; i < CAP; i += 2) p.n(st(i) + 8 * st(i + 1)); p.n(m.statua ? 1 : 0).mappa(CHI, c => (m.combo || {})[c]).conti(CHI, m.coppe).conti(CHI, m.look).mappa(LEZ, l => (m.lezioni || {})[l]).n(m.scuola).n(m.vinti).n(m.giocati).n(m.record).s(String(m.nome || '').slice(0, 14)).n(Math.max(0, CHI.indexOf(m.ult))).n(u.stella).n(u.presa);
  const ok = t && t.io && Array.isArray(t.av) && t.av.length === 8 && Array.isArray(t.ar) && t.n > 0 && t.n < 8; p.n(ok ? t.n : 0); if (ok) { for (const a of [t.io, ...t.av]) p.n(Math.max(0, CHI.indexOf(a.id))).n(a.ab); for (let i = 0; i < 8; i++) p.n(Math.max(0, POSTI_AR.indexOf(t.ar[i]))); p.n(t.tent).n(t.dmin); }
  const h = conto(p.b); return Uint8Array.from([...p.b, h & 255, h >> 8 & 255, h >> 16 & 255]);
}
/** Legge e ripulisce: niente di quello che c'è in un codice viene preso per buono senza controllo. */
export function spacca(u) {
  if (!u || u.length < 12) throw new Error('corto'); const c = u.subarray(0, u.length - 3), h = conto(c); if (u[u.length - 3] !== (h & 255) || u[u.length - 2] !== (h >> 8 & 255) || u[u.length - 1] !== (h >> 16 & 255)) throw new Error('rovinato');
  const o = new Occhio(c); if (o.n() !== 1) throw new Error('nuovo'); const m = { monete: Math.min(999999, o.n()), presi: noti(o.mappa(COSE)) }, S = m.storia = { fatti: Math.min(CAP, o.n()), stelle: {} }, quanti = Math.min(200, o.n()); // la storia può allungarsi: il codice dice quanti capitoli contiene
  for (let i = 0; i < quanti; i += 2) { const v = o.n(); if (v & 7 && i < CAP) S.stelle[i] = v & 7; if (v >> 3 & 7 && i + 1 < CAP) S.stelle[i + 1] = v >> 3 & 7; } if (o.n()) m.statua = 1; m.combo = noti(o.mappa(CHI)); m.coppe = o.conti(CHI); for (const k in m.coppe) m.coppe[k] = Math.min(9999, m.coppe[k]); m.look = o.conti(CHI);
  for (const k in m.look) { const v = stilePulito(m.look[k]); if (v) m.look[k] = v; else delete m.look[k]; } m.lezioni = noti(o.mappa(LEZ)); m.scuola = fino(o.n(), 3); m.vinti = fino(o.n(), 1e6); m.giocati = fino(o.n(), 1e6); m.record = fino(o.n(), 1e5); m.nome = o.s().replace(/[<>&"]/g, '').slice(0, 14); m.ult = CHI[o.n()] || 'sdif'; m.ab = m.look[m.ult] || 0; m.usi = { stella: fino(o.n(), 1e6), presa: fino(o.n(), 1e6) };
  const n = o.n(); if (n > 0 && n < 8) { const g = () => ({ id: CHI[o.n()] || 'sdif', ab: stilePulito(o.n()) }), io = g(), av = Array.from({ length: 8 }, g), ar = Array.from({ length: 8 }, () => POSTI_AR[o.n()] || 'piazza'); m.tabella = { io, av, ar, n, tent: fino(o.n(), 99), dmin: fino(o.n(), 3) }; }
  m.tut = 1; return m;
}
/* solo lettere e cifre: si seleziona con un tocco e nelle chat non diventa corsivo o un collegamento */
const in62 = u => { let x = 0n, s = ''; for (const b of u) x = x * 256n + BigInt(b); while (x > 0n) { s = A62[Number(x % 62n)] + s; x /= 62n; } return s; };
const da62 = s => { let x = 0n; for (const c of s) { const i = A62.indexOf(c); if (i < 0) throw new Error('lettera'); x = x * 62n + BigInt(i); } const L = []; while (x > 0n) { L.unshift(Number(x % 256n)); x /= 256n; } return Uint8Array.from(L); };
export const lungo = m => 'MZT' + in62(impacca(m));
/* intorno può esserci altro testo, e una chat può averlo spezzato su più righe: si aggiunge un pezzo alla volta finché i conti tornano */
export function leggiLungo(t) { const s = String(t).trim(), i = s.search(/M\s*Z\s*T/); if (i < 0) throw new Error('altro'); const L = s.slice(i).split(/\s+/); let c = '', e = null; for (const p of L.slice(0, 40)) { c += /^[0-9A-Za-z]*/.exec(p)[0]; if (c.length < 15) continue; try { return spacca(da62(c.slice(3))); } catch (x) { if (x.message === 'nuovo' || !e) e = x; } } throw e || new Error('corto'); }

/* ---------- il codice breve: quattro sillabe ---------- */
const CON = 'BCDFGLMNPRSTVZ', VOC = 'AEIOU', BRUTTE = /CUL|CAG|FIC|FIG|PUT|CAC|TET|SEG|NEG|NAZ|MON|TOP|POMP/, sorte = L => L[Math.floor(Math.random() * L.length)];
export const breve = () => { for (;;) { let s = ''; for (let i = 0; i < 4; i++) s += sorte(CON) + sorte(VOC); if (!BRUTTE.test(s)) return s; } };
export const eBreve = t => { const s = String(t).toUpperCase().replace(/[^A-Z]/g, ''); return /^([BCDFGLMNPRSTVZ][AEIOU]){4}$/.test(s) ? s : ''; };
/* chi passa sul server vede solo un nome senza senso e dati mescolati con il codice */
const stanza = c => 'p' + (conto(enc.encode('dove ' + c)) >>> 0).toString(36) + (conto(enc.encode('anche ' + c), 77) >>> 0).toString(36);
const mescola = (u, c) => { let s = conto(enc.encode('chiave ' + c), 99) || 1; return u.map(b => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return b ^ (s & 255); }); };
export const chiudiDati = (m, c) => in62(Uint8Array.from([1, ...mescola(impacca(m), c)])), apriDati = (x, c) => spacca(mescola(da62(x).subarray(1), c));
const attendi = ms => new Promise(r => setTimeout(r, ms));

export function progressi(X) {
  const { $, mem, salva, avvisa, finestra, PER, esc } = X, PRIMA = 'mazzate-1-prima'; let aperto = null; const esci = () => { if (aperto) { aperto(); aperto = null; } };
  const titolo = t => `<div class="testa"><h2>${t}</h2><button class="ind" data-a="x" aria-label="Chiudi">${X.IC.x}</button></div>`, copia = async (t, campo) => { try { await navigator.clipboard.writeText(t); return true; } catch (e) { try { campo.focus(); campo.select(); return document.execCommand('copy'); } catch (e2) { return false; } } };

  /** questo dispositivo li dà */
  function dai(torna) {
    const cod = breve(), L = lungo(mem), dati = chiudiDati(mem, cod); let ch = null, vivo = true; const fine = () => { if (!vivo) return; vivo = false; clearInterval(orol); if (ch) { const c = ch; ch = null; c.ritieni('p', null); setTimeout(() => c.chiudi(), 500); } };
    X.apri(`${titolo('Porta i progressi altrove')}<p>Sull’altro dispositivo apri <b>Mazzate!</b>, vai in <b>Opzioni</b>, tocca <b>Inserisci codice</b> e scrivi:</p><div class="codp" aria-label="Codice breve">${cod.slice(0, 4)}<i></i>${cod.slice(4)}</div><p class="nota" id="pst" role="status">Collegamento…</p><h3 class="cap">Non ce l’hai vicino?</h3><p>Copia questo e mandatelo in una chat: vale sempre.</p><textarea class="codl" readonly rows="3" aria-label="Codice lungo">${L}</textarea><div class="fila"><button class="btn pic" data-a="co">Copia</button>${navigator.share ? '<button class="btn gi pic" data-a="sh">Condividi</button>' : ''}</div>`,
      { x: () => { esci(); torna ? torna() : X.chiudi(); }, co: async () => avvisa(await copia(L, $('.codl', finestra)) ? 'Copiato: incollalo dove vuoi' : 'Tienilo premuto e copialo'), sh: () => navigator.share({ text: L }).catch(() => {}) });
    const box = $('.codp', finestra), dire = (t, c = '') => { const e = $('#pst', finestra); if (e) { e.textContent = t; e.className = 'nota ' + c; } }; const campoL = $('.codl', finestra); campoL.onfocus = e => e.target.select(); campoL.style.height = campoL.scrollHeight + 10 + 'px'; aperto = fine; const orol = setInterval(() => { if (!box.isConnected) fine(); }, 700);
    canale(stanza(cod), { riceve: d => { if (!vivo || !ch || !d) return; if (d.k === 'dammi') ch.emetti({ k: 'ecco', x: dati }); else if (d.k === 'preso') { box.classList.add('fatto'); dire('Arrivati! L’altro dispositivo li ha caricati.', 'si'); X.suona('vittoria'); fine(); } }, vivo: () => { if (vivo && ch) ch.ritieni('p', dati); }, sempre: 1 })
      .then(c => { if (!vivo) { c.chiudi(); return; } ch = c; c.ritieni('p', dati); dire('Tieni aperta questa finestra finché non arriva.'); }).catch(() => { if (vivo) { box.classList.add('no'); dire('Senza internet il codice breve non va: usa quello lungo qui sotto.'); } });
  }

  /* chiede i dati a chi ha la finestra aperta con quel codice */
  async function chiedi(cod) {
    let trovato = null; const pesca = x => { if (typeof x === 'string' && !trovato) try { trovato = apriDati(x, cod); } catch (e) { /* roba di altri */ } }; const ch = await canale(stanza(cod), { riceve: d => { if (d && d.k === 'ecco') pesca(d.x); }, fatto: (k, x) => { if (k === 'p') pesca(x); }, sempre: 1 });
    for (let i = 0; i < 60 && !trovato; i++) { if (i % 6 === 0) ch.emetti({ k: 'dammi' }); await attendi(200); } if (!trovato) { ch.chiudi(); return null; } return { m: trovato, ch };
  }
  /** questo dispositivo li prende */
  function prendi(torna) {
    let occupato = false, viva = true, preso = null; const via = () => { viva = false; if (preso && preso.ch) preso.ch.chiudi(); }; aperto = via; const indietro = () => { esci(); torna ? torna() : X.chiudi(); };
    X.apri(`${titolo('Inserisci il codice')}<p>Scrivi quello breve, con l’altro dispositivo ancora aperto, oppure incolla quello lungo.</p><textarea class="codl" id="pcod" rows="3" placeholder="RIMO CETA" aria-label="Codice dei progressi" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false"></textarea><p class="nota" id="pst" role="status"></p><div class="fila"><button class="btn" data-a="ok">Carica</button></div>`, { x: indietro, ok: () => prova() }, 'stretta');
    const campo = $('#pcod', finestra), dire = (t, c = '') => { const e = $('#pst', finestra); if (e) { e.textContent = t; e.className = 'nota ' + c; } }; if (!X.touch) campo.focus(); campo.onkeydown = e => { if (e.key !== 'Escape') e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); prova(); } };
    const prova = async () => {
      if (occupato) return; const t = campo.value.trim(); if (!t) { dire('Scrivi prima il codice.', 'no'); return; } occupato = true; const no = q => { occupato = false; X.suona('errore'); dire(q, 'no'); };
      if (/MZT/.test(t.replace(/\s+/g, ''))) { try { confronta({ m: leggiLungo(t) }); } catch (e) { no(e.message === 'nuovo' ? 'Viene da una versione più nuova: aggiorna prima il gioco qui.' : 'Il codice è incompleto: ricopialo tutto.'); } return; }
      const cod = eBreve(t); if (!cod) { no(/^\s*[a-z]{4}\s*$/i.test(t) ? 'Questo sembra il codice di una stanza: si usa in Online.' : 'Non è un codice valido: quello breve ha otto lettere, quello lungo comincia per MZT.'); return; }
      dire('Lo cerco…'); let r = null; try { r = await chiedi(cod); } catch (e) { if (viva) no('Non riesco a collegarmi. Senza internet va bene il codice lungo.'); return; } if (!viva) { if (r) r.ch.chiudi(); return; } if (!r) { no('Non lo trovo. Sull’altro dispositivo la finestra con il codice deve restare aperta.'); return; } preso = r; confronta(r);
    };
    const confronta = r => {
      const N = r.m, st = m => Object.values(m.storia?.stelle || {}).reduce((a, s) => a + (s & 1) + (s >> 1 & 1) + (s >> 2 & 1), 0), S = m => m.storia?.fatti ? `${m.storia.fatti >= CAP ? 'finita' : 'capitolo ' + (m.storia.fatti + 1)}, ${st(m)} stelle` : 'da iniziare', som = o => Object.values(o || {}).reduce((a, b) => a + b, 0), R = [['Monete', m => m.monete | 0], ['Storia', S], ['Cose comprate', m => Object.keys(m.presi || {}).length], ['Tornei vinti', m => som(m.coppe)], ['Scontri vinti', m => m.vinti | 0]];
      X.apri(`${titolo('Sono questi?')}<table class="conf"><tr><th></th><th>Nel codice</th><th>Qui</th></tr>${R.map(([t, f]) => `<tr><td>${t}</td><td><b>${f(N)}</b></td><td>${f(mem)}</td></tr>`).join('')}</table><p>${N.nome ? `Sono di <b>${esc(N.nome)}</b>. ` : ''}Quelli di qui vengono sostituiti: se ci ripensi li ritrovi in Opzioni.</p><div class="col"><button class="btn" data-a="si">Prendi quelli del codice</button><button class="btn ca" data-a="no">Lascia stare</button></div>`,
        { x: indietro, no: indietro, si: () => { sostituisci(N, true); if (r.ch) { const c = r.ch; preso = null; for (const t of [0, 300, 900]) setTimeout(() => c.emetti({ k: 'preso' }), t); setTimeout(() => c.chiudi(), 1500); } esci(); X.chiudi(); X.suona('vittoria'); X.titolo(); avvisa('Fatto: i progressi sono qui', 3200); } }, 'stretta');
    };
  }
  /* opzioni e partite online in corso restano quelle di questo dispositivo */
  function sostituisci(n, ricorda) {
    try { if (ricorda) localStorage.setItem(PRIMA, JSON.stringify({ q: Date.now(), m: mem })); else localStorage.removeItem(PRIMA); } catch (e) { /* niente memoria */ }
    const resta = { opz: mem.opz, usi: mem.usi || {} }; for (const k of ['stanza', 'tor', 'tvinto', 'dettoFuria', 'dettoPara', 'dettoPresa', 'dettoStella', 'dettoSfonda']) if (mem[k] !== undefined) resta[k] = mem[k];
    for (const k of Object.keys(mem)) delete mem[k]; Object.assign(mem, { coppe: {}, presi: {}, look: {}, combo: {}, lezioni: {}, vinti: 0, giocati: 0, record: 0, nome: '', ult: 'sdif', ab: 0, dettoFuria: 0, monete: 0 }, n, resta); Object.assign(mem.usi, n.usi || {}); if (!PER[mem.ult]) mem.ult = 'sdif'; mem.tut = 1; salva();
  }
  const prima = () => { try { const o = JSON.parse(localStorage.getItem(PRIMA) || 'null'); return o && o.m && Date.now() - o.q < 14 * 864e5 ? o : null; } catch (e) { return null; } };
  function rimetti(torna) { const o = prima(); if (!o) return; X.apri(`<h2>Torno indietro?</h2><p>Rimetto i progressi che c’erano qui prima del codice: ${o.m.monete | 0} monete${o.m.storia?.fatti ? `, storia al capitolo ${Math.min(CAP, o.m.storia.fatti + 1)}` : ''}. Quelli di adesso si perdono.</p><div class="col"><button class="btn" data-a="si">Rimettili</button><button class="btn ca" data-a="no">Lascia stare</button></div>`, { no: torna, si: () => { sostituisci(o.m, false); X.chiudi(); X.titolo(); avvisa('Rimessi quelli di prima', 2800); } }, 'stretta'); }
  /* la riga nelle Opzioni */
  const riga = () => `<h3 class="cap">I tuoi progressi</h3><p class="nota">Si salvano da soli su questo dispositivo. Con un codice li porti su un altro.</p><div class="fila"><button class="btn pic" data-a="dai">Dammi il codice</button><button class="btn gi pic" data-a="prendi">Inserisci codice</button>${prima() ? '<button class="btn ca pic" data-a="rimetti">Rimetti quelli di prima</button>' : ''}</div>`;
  return { dai, prendi, rimetti, riga, sostituisci };
}
