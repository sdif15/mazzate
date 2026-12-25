// Le regole dello scontro. Tutto qui è deterministico: con gli stessi comandi dà sempre lo stesso risultato
// su ogni dispositivo (solo + - * / e radice quadrata), così la sfida online resta allineata.
import { MOSSE, elenco, TENUTA, quota, istante } from './mosse.js';

export const I = { AV: 1, IN: 2, GIU: 4, SU: 8, P1: 16, P2: 32, C1: 64, C2: 128, PR: 256, ST: 512, FU: 1024, NP: 8192, PY: 16384 }; // NP: parata normale, mai perfetta (la usa solo il computer) · PY: parry, a tempo
export const TUTTI = 32767; const BOTT = 16 | 32 | 64 | 128 | 256 | 512 | 1024 | 16384;
export const VITA = 170, MURO = 5.6, FPS = 60, CARICA = 1000, RABBIA = .30, PERFETTA = 7, PARRY = 9, PARRYF = 32; // parry: finestra buona per i colpi normali, e quanto resta scoperto chi sbaglia tempo
/* Il parry contro la mossa speciale. I numeri sono fotogrammi, sessanta al secondo. Quando l'altro si accende il tempo si ferma per ACCESA, poi parte il colpo.
   Il cerchio sullo schermo tocca il pulsante a TOCCA dal colpo e da lì in poi è verde: chi preme mentre è verde para sempre, e vale anche chi anticipa di un soffio (BUONO).
   Chi preme troppo presto non perde l'occasione, ma il pulsante si blocca per BLOCCO: chi lo tartassa non para mai. */
export const ACCESA = 36, TOCCA = 24, BUONO = 30, BLOCCO = 20;
/* Carica della Furia: cresce colpendo, incassando e parando. Chi è messo male la riempie più in fretta, così può ribaltare lo scontro. */
const carica = (p, n) => { p.ca = min(CARICA, p.ca + floor(p.hp <= VITA * RABBIA ? n * 1.5 : n)); };
export const pronta = p => p.ca >= CARICA && p.hp > 0;
const G = .0043, SCALA = [1, .75, .62, .52, .44, .38, .32, .28];
const { sqrt, min, max, abs, floor } = Math;

const nuovo = (id, abito, x) => ({ id, abito, x, z: 0, y: 0, vy: 0, kx: 0, kz: 0, fx: x < 0 ? 1 : -1, fz: 0, st: 'in', t: 0, mv: '', hit: 0, hk: '', stun: 0, hp: VITA, ca: 0, gi: 99, gg: 99, gk: 0, cj: 0, cn: 0, cd: 0, scr: 0, cro: 0, wal: 0, gh: 0, inp: 0, pre: 0, b: 0, bd: 0, ba: 99, um: 99, b2: 0, bd2: 0, b3: 0, bd3: 0, bq: 0, tF: 99, tB: 99, uT: 0, dT: 0, uR: 0, dR: 0, ws: 99, lato: 0, inv: 0, seg: '', arm: 0, dan: 0, aiuto: 0, ch: 0, win: 0, sol: 0, ins: 0, pren: '', lat: 0, rk: '', rn: 0, rt: -999, no: 0, arr: 0, py: 0, pl: 0 });

/** Nuovo incontro. o: { p:[{id,abito,aiuto}], vinti: round da vincere, tempo: secondi, allena } */
export function crea(o) {
  const S = { f: 0, fase: 'intro', ft: 0, hs: 0, sl: 0, tempo: (o.tempo || 60) * 60, tempo0: (o.tempo || 60) * 60, round: 1, vinti: o.vinti || 2, allena: o.allena ? 1 : 0, esito: 0, clash: 0, p: [nuovo(o.p[0].id, o.p[0].abito || 0, -1.15), nuovo(o.p[1].id, o.p[1].abito || 0, 1.15)], ev: [] };
  S.p[0].aiuto = o.p[0].aiuto ? 1 : 0; S.p[1].aiuto = o.p[1].aiuto ? 1 : 0; if (o.hp) S.p.forEach((p, i) => { if (o.hp[i]) p.hp = o.hp[i]; }); if (o.salta) { S.fase = 'via'; S.p.forEach(p => { p.st = 'f'; }); } return S;
}
export function copia(S) { return { ...S, p: [{ ...S.p[0] }, { ...S.p[1] }], ev: S.ev.slice() }; }
/** Impronta dello stato: serve ad accorgersi se due dispositivi si sono disallineati. */
export function impronta(S) { let h = S.f | 0; for (const p of S.p) for (const v of [p.x, p.z, p.y, p.hp, p.t, p.stun, p.ca]) h = (h * 31 + floor(v * 4096)) | 0; return h; }

const libero = p => p.st === 'f' || p.st === 'a' || p.st === 'i' || p.st === 'g';
const inAria = p => p.st === 'v';
const va = (p, st) => { p.st = st; p.t = 0; if (st !== 'm') { p.mv = ''; p.seg = ''; p.arm = 0; p.b2 = p.b3 = p.bq = 0; } };
const premuto = (p, k) => (p.inp & k) && !(p.pre & k);

/** Quanti fotogrammi mancano al colpo della mossa speciale che sta arrivando addosso a "chi" (0 o 1), fermo immagine compreso. 0: non arriva niente. */
export const arriva = (S, chi) => { const q = S.p[1 - chi], m = q.st === 'm' ? MOSSE[q.mv] : null; return m && m.furia && !q.hit && q.t < m.s + m.a && S.fase === 'lotta' ? max(1, m.s - q.t + S.hs) : 0; };
/** Chi è in piedi può sempre provare il parry, anche a metà di un calcio o mentre incassa un pugno. In ginocchio, in aria e a terra no, e nemmeno chi ha già acceso la sua mossa speciale. */
const IN_PIEDI = new Set(['f', 'a', 'i', 'g', 'sa', 'co', 'si', 'sl', 'sw', 'sal', 'm', 'h', 'pa', 'pb', 'py', 'ri']);
export const puoParry = p => p.hp > 0 && IN_PIEDI.has(p.st) && !(p.st === 'm' && MOSSE[p.mv]?.furia);
/* py: 1 quando il parry è stato preso a tempo · pl: per quanto resta bloccato dopo averci provato troppo presto */
function tempismo(S, chi, inp) {
  const p = S.p[chi], n = arriva(S, chi); p.arr = n ? 1 : 0; if (!n) { p.py = p.pl = 0; return; } if (p.pl) p.pl--;
  if (!(inp & I.PY) || p.inp & I.PY || p.py || !puoParry(p)) return;
  if (n <= BUONO && !p.pl) { p.py = 1; S.ev.push(['parry', chi]); } else { p.pl = BLOCCO; S.ev.push(['presto', chi]); }
}

/* direzione + tasto → mossa */
function trova(p, tasto, dir) {
  const L = elenco(p.id), av = dir & I.AV, ind = dir & I.IN, gi = dir & I.GIU, su = dir & I.SU, prova = [];
  if (tasto === 'S') { if (gi) prova.push('gS'); if (av) prova.push('aS'); if (ind) prova.push('iS'); prova.push('S'); }
  else {
    if (p.st === 'co' || (p.st === 'sa' && p.t > 5) || (av && p.tF === 0 && p.lato === 9)) prova.push('s' + tasto);
    if (su && av) prova.push('ua' + tasto); if (su) prova.push('u' + tasto, 'ua' + tasto);
    if (gi && av) prova.push('ga' + tasto); if (gi && ind) prova.push('gi' + tasto); if (gi) prova.push('g' + tasto);
    if (!gi && !su && p.ws < 9) prova.push('r' + tasto);
    if (av) prova.push('a' + tasto); if (ind) prova.push('i' + tasto); prova.push(tasto);
  }
  for (const c of prova) if (L[c]) return L[c]; return '';
}
/* Chi ripete sempre lo stesso tasto diventa prevedibile: dal terzo colpo di fila parte in ritardo e fa meno male. [ritardo, danno] per volte di fila.
   Il pugno rapido ne ha uno in più, perché serve a cominciare le combo. Il colpo stella invece è prevedibile già alla seconda volta (gli ultimi tre valori),
   e una spallata ripetuta non resiste più ai colpi. Basta cambiare colpo, o aspettare un secondo e mezzo, e tutto torna come prima. In allenamento non vale. */
export const NOIA = [[0, 1], [0, 1], [2, .85], [4, .70], [6, .55], [4, .80], [7, .65], [10, .50]];
function avvia(p, id, S) {
  p.b2 = p.b3 = p.bq = 0; p.sol = p.ins = 0; p.st = 'm'; p.t = 0; p.mv = id; p.hit = 0; p.seg = ''; p.b = 0; p.ba = 99; p.gh = 0; const m = MOSSE[id], k = m.via && !m.furia ? m.via.slice(-1) : '', me = S.p.indexOf(p), coda = k === 'S' && m.via.includes('>');
  if (!coda) { // il seguito di una serie con la stella non è una ripetizione: tiene il danno di come è cominciata e non parte in ritardo
     p.rn = !S.allena && k && k === p.rk && S.f - p.rt < 90 + m.s + m.a + m.r ? min(k === '1' ? 5 : 4, p.rn + 1) : 0; p.no = k === 'S' ? (p.rn ? min(7, p.rn + 4) : 0) : max(0, k === '1' ? p.rn - 1 : p.rn); }
  p.rk = k; p.rt = S.f; p.arm = m.ar && p.no < 2 ? 1 : 0; p.t = coda ? 0 : -NOIA[p.no][0]; S.ev.push(['mossa', me, id]); if (p.no > 1 && !coda) S.ev.push(['noia', me, p.no]);
}

/* prova a usare il comando in memoria; true se parte qualcosa */
function agisci(p, S) {
  if (p.ba > 9 || !p.b) return false; const b = p.b, d = p.bd; let id = '';
  if (b & I.PY) { va(p, 'py'); p.b = 0; p.ba = 99; S.ev.push(['parry', S.p.indexOf(p)]); return true; }
  if (b & I.FU) { if (!pronta(p)) return false; id = 'furia_' + p.id; p.ca = 0; avvia(p, id, S); S.hs = ACCESA; S.ev.push(['accende', S.p.indexOf(p)]); return true; }
  else if (b & I.PR || (b & (I.P1 | I.C1)) === (I.P1 | I.C1) || (b & (I.P2 | I.C2)) === (I.P2 | I.C2)) id = d & I.AV || d & I.IN ? 'presa2' : 'presa1';
  else if (b & I.ST || (b & (I.P1 | I.P2)) === (I.P1 | I.P2)) id = trova(p, 'S', d);
  else if (b & I.P1) id = trova(p, '1', d); else if (b & I.P2) id = trova(p, '2', d); else if (b & I.C1) id = trova(p, '3', d); else if (b & I.C2) id = trova(p, '4', d);
  if (!id) return false; avvia(p, id, S); p.sol = b; return true;
}
/* Due tasti "insieme" con due dita non arrivano mai nello stesso istante: se il secondo segue di pochissimo il primo,
   il colpo appena partito diventa la mossa a due tasti (presa o colpo stella). Restituisce entro quanti fotogrammi vale. */
const insiemeA = b => (b & (I.P1 | I.C1)) === (I.P1 | I.C1) || (b & (I.P2 | I.C2)) === (I.P2 | I.C2) ? 6 : (b & (I.P1 | I.P2)) === (I.P1 | I.P2) ? 5 : 0; // fotogrammi: circa un decimo di secondo

/* Un tasto appena premuto. Dentro una serie chi preme in fretta non perde colpi: i tasti in più aspettano il loro turno (al massimo due). */
function premi(p, giu, inp) {
  if (p.arr) { giu &= ~I.PY; if (!giu) return; } // con la mossa speciale in arrivo il parry lo decide "tempismo"
  const insieme = p.um <= 3; p.um = 0; const d = inp & 15;
  if (p.st === 'm' && p.sol && !(giu & p.sol) && p.t <= insiemeA(p.sol | giu)) { p.b = p.sol | giu; p.bd = d; p.ba = 0; p.b2 = p.b3 = p.bq = 0; p.ins = 1; return; }
  if (p.st === 'm' && !(giu & (I.FU | I.PY)) && (p.b2 || p.seg || p.b && !insieme && (p.ba < 8 || p.bq))) { if (insieme && p.b2) { if (p.b3) p.b3 |= giu; else p.b2 |= giu; } else if (!p.b2) { p.b2 = giu; p.bd2 = d; } else if (!p.b3) { p.b3 = giu; p.bd3 = d; } return; }
  p.bq = 0; if (insieme) p.b |= giu; else p.b = giu; p.bd = d; p.ba = 0;
}
const chiave = (nx, b, d) => { const k = b & I.P1 ? '1' : b & I.P2 ? '2' : b & I.C1 ? '3' : b & I.C2 ? '4' : b & I.ST ? 'S' : ''; return nx && (d & I.GIU && nx['g' + k] || nx[k]) || ''; };
function comandi(p, inp) {
  p.pre = p.inp; p.inp = inp; const giu = (inp & BOTT) & ~(p.pre & BOTT); p.ba++;
  p.um++; if (giu) premi(p, giu, inp); else if (p.um <= 3 && !p.b2) p.bd |= inp & 15;
  // quando è stato premuto "indietro" (o "giù"): serve alla parata perfetta. Chi tamburella il tasto non la ottiene
  if ((inp & I.IN) && !(p.pre & I.IN)) { p.gk = p.gi > 16 ? 1 : 0; p.gi = 0; } else if (p.gi < 99) p.gi++; if ((inp & I.GIU) && !(p.pre & I.GIU)) { if (p.gg <= 16) p.gk = 0; else if (!(inp & I.IN)) p.gk = 1; p.gg = 0; } else if (p.gg < 99) p.gg++;
  if (inp & I.NP) p.gk = 0;
  if (p.tF < 99) p.tF++; if (p.tB < 99) p.tB++;
  p.uR = 0; p.dR = 0; if (inp & I.SU) p.uT++; else { if (p.uT > 0 && p.uT <= 10) p.uR = 1; p.uT = 0; } if (inp & I.GIU) p.dT++; else { if (p.dT > 0 && p.dT <= 7 && !(p.pre & 3)) p.dR = 1; p.dT = 0; }
}
/* Nel fermo immagine dei colpi e della mossa speciale ci si può già muovere: lo scatto o il passo di lato partono appena il tempo riprende */
function prenota(p, i, segno) {
  if (p.tF < 99) p.tF++; if (p.tB < 99) p.tB++; const su = b => (i & b) && !(p.inp & b);
  if (su(I.IN)) { if (p.tB < 16) { p.pren = 'si'; p.tB = 99; } else p.tB = 0; } if (su(I.AV)) { if (p.tF < 16) { p.pren = 'sa'; p.tF = 99; } else p.tF = 0; }
  if (i & I.SU) p.uT++; else { if (p.uT > 0 && p.uT <= 10) { p.pren = 'sl'; p.lat = segno; } p.uT = 0; } if (i & I.GIU) p.dT++; else { if (p.dT > 0 && p.dT <= 7 && !(p.inp & 3)) { p.pren = 'sl'; p.lat = -segno; } p.dT = 0; }
}
const muovi = (p, d, lat = 0) => { p.x += p.fx * d - p.fz * lat; p.z += p.fz * d + p.fx * lat; };
/* x avanti; "lato" positivo = verso il fondo della scena per chi sta a sinistra */

function passo(p, q, S) {
  p.t++; if (p.inv > 0) p.inv--; if (p.ws < 99) p.ws++; const i = p.inp, me = S.p.indexOf(p), segno = me === 0 ? -1 : 1, pr = p.pren; p.pren = '';
  // parry a tempo: si lascia quello che si stava facendo e si aspetta il colpo
  if (p.py && p.st !== 'py' && p.st !== 'sal' && p.st !== 'ri') { if (p.st === 'h') fineCombo(p); va(p, 'py'); p.b = 0; p.ba = 99; }
  switch (p.st) {
    case 'f': case 'a': case 'i': case 'g': {
      if (agisci(p, S)) return; const ta = premuto(p, I.AV), tb = premuto(p, I.IN);
      if (pr) { if (pr === 'sl') p.lato = p.lat; va(p, pr); S.ev.push([pr === 'sl' ? 'passo' : 'scatto', me]); return; }
      if (p.uR) { p.lato = segno; va(p, 'sl'); S.ev.push(['passo', me]); return; } if (p.dR) { p.lato = -segno; va(p, 'sl'); S.ev.push(['passo', me]); return; }
      if (ta) { if (p.tF < 16) { va(p, 'sa'); p.tF = 99; S.ev.push(['scatto', me]); return; } p.tF = 0; } if (tb) { if (p.tB < 16) { va(p, 'si'); p.tB = 99; S.ev.push(['scatto', me]); return; } p.tB = 0; }
      if (p.uT >= 12) { va(p, 'sal'); p.lato = i & I.AV ? 1 : i & I.IN ? -1 : 0; S.ev.push(['salto', me]); return; }
      let n = 'f'; if (i & I.GIU) n = 'g'; else if (i & I.AV && !(i & I.SU)) n = 'a'; else if (i & I.IN && !(i & I.SU)) n = 'i';
      if (p.st === 'g' && n !== 'g') p.ws = 0; if (n !== p.st) { p.st = n; p.t = 0; }
      if (n === 'a') muovi(p, .029 * min(1, (p.t + 2) / 6)); if (n === 'i') muovi(p, -.023 * min(1, (p.t + 2) / 6)); break; }
    case 'sa': muovi(p, p.t < 13 ? .070 : .02); if (p.t > 5 && agisci(p, S)) return; if (p.t >= 17) { if (i & I.AV) { va(p, 'co'); } else va(p, 'f'); } else if (p.t > 6 && (i & I.IN)) va(p, 'i'); break;
    case 'co': muovi(p, .075); if (agisci(p, S)) return; if (!(i & I.AV) || p.t > 90) va(p, 'f'); break;
    case 'si': muovi(p, p.t < 12 ? -.078 : -.012); if (p.t > 9 && agisci(p, S)) return; if (p.t >= 20) va(p, 'f'); break;
    case 'sl': muovi(p, .006, p.lato * (p.t < 11 ? .055 : .015)); if (p.t > 7 && agisci(p, S)) return; if (p.t > 8 && i & (p.lato === segno ? I.SU : I.GIU)) { const l = p.lato; va(p, 'sw'); p.lato = l; p.uT = p.dT = 0; return; } if (p.t >= 16) va(p, 'f'); break;
    case 'sw': muovi(p, .003, p.lato * .036); p.uT = p.dT = 0; if (agisci(p, S)) return; if (!(i & (p.lato === segno ? I.SU : I.GIU)) || i & I.IN) va(p, i & I.IN ? 'i' : 'f'); break; // tenendo premuto dopo lo scarto si gira attorno all'altro
    case 'sal': { p.y = p.t < 5 ? 0 : max(0, .098 * (p.t - 5) - G * .82 * (p.t - 5) * (p.t - 5) / 1); if (p.t > 4 && p.t < 28) muovi(p, p.lato * .045); if (p.t > 4 && p.t < 18 && p.ba < 4 && p.b & (I.C1 | I.C2 | I.P1 | I.P2)) { const id = trova(p, p.b & (I.C1 | I.C2) ? '4' : '2', I.SU | I.AV); if (id) { p.y = 0; avvia(p, id, S); return; } } if (p.t >= 34) { p.y = 0; va(p, 'f'); } break; }
    case 'm': {
      if (p.ins) { p.ins = 0; if (agisci(p, S)) return; }
      const m = MOSSE[p.mv]; if (!m) { va(p, 'f'); break; } const d = dist(p, q);
      if (p.t <= m.s) { const resto = d - m.c; if (resto > 0 && m.f) { const quota = min(resto, m.f) / max(1, m.s - p.t + 1); muovi(p, min(quota, m.f / m.s * 1.9)); } }
      if (m.vs && p.t > 3 && p.t < m.s) muovi(p, 0, m.vs * segno);
      // concatenazione
      if (m.nx && !p.seg && p.t >= m.s - 6 && p.t <= m.s + m.a + 14 && (p.ba < 8 || p.bq) && p.b) { const n = chiave(m.nx, p.b, p.bd); if (n) { p.seg = n; p.b = 0; p.ba = 99; p.bq = 0; } }
      if (p.seg && p.t >= m.s + m.a + (m.ca ?? 3)) { const b = p.b2, d = p.bd2, b3 = p.b3, d3 = p.bd3; avvia(p, p.seg, S); if (b && chiave(MOSSE[p.mv].nx, b, d)) { p.b = b; p.bd = d; p.ba = 0; p.bq = 1; p.b2 = b3; p.bd2 = d3; } return; }
      if (p.t >= m.s + m.a + m.r) { const bassa = m.gf; va(p, bassa && i & I.GIU ? 'g' : 'f'); if (libero(p) && p.ba < 9) agisci(p, S); } break; }
    case 'py': if (p.t >= PARRYF) { va(p, i & I.GIU ? 'g' : 'f'); agisci(p, S); } break;
    case 'pa': case 'pb': if (p.t >= p.stun) { va(p, i & I.GIU ? 'g' : 'f'); agisci(p, S); } break;
    case 'h': if (p.t >= p.stun) { va(p, i & I.GIU ? 'g' : 'f'); fineCombo(p); agisci(p, S); } break;
    case 'cr': if (p.t >= 74) { va(p, 'te'); p.t = 6; } break;
    case 'v': { p.vy -= G * (1 + .09 * p.cj); p.y += p.vy; if (p.y <= 0 && p.vy < 0) { p.y = 0; p.vy = 0; const pronto = p.hp > 0 && p.ba < 10 && p.b && p.cj < 9 && p.hk !== 'S'; if (pronto) { va(p, 'ri'); p.hk = 'C'; p.inv = 26; fineCombo(p); S.ev.push(['capriola', me]); } else { va(p, 'te'); S.ev.push(['cade', me, p.cj]); } p.b = 0; } break; }
    case 'mu': if (p.t >= 58) { va(p, 'te'); p.t = 5; S.ev.push(['cade', me, 1]); } break;
    case 'te': { if (p.hp <= 0) break; if (p.t === 12) fineCombo(p); if (p.t > 16) { const c = (i & 15) || (p.ba < 6 && p.b); if (c || p.t > 62) { let k = 'N'; if (p.ba < 6 && p.b & (I.C1 | I.C2)) k = 'K'; else if (i & I.SU) { k = 'L'; p.lato = segno; } else if (i & I.GIU) { k = 'L'; p.lato = -segno; } else if (i & I.IN) k = 'C'; p.st = 'ri'; p.t = 0; p.hk = k; p.inv = k === 'K' ? 8 : 20; p.hit = 0; p.b = 0; p.ba = 99; S.ev.push(['rialza', me]); } } break; }
    case 'ri': { const D = p.hk === 'K' ? 42 : p.hk === 'C' ? 32 : 28; if (p.hk === 'L') muovi(p, 0, p.lato * .042); if (p.hk === 'C' && p.t < 22) muovi(p, -.05); if (p.t >= D) { va(p, 'f'); p.ws = 99; agisci(p, S); } break; }
    case 'pr': case 'sp': case 'su': case 'ss': break; // gestiti in coppia
    case 'li': if (p.t < 12) muovi(p, -.045); if (p.t >= 26) va(p, 'f'); break;
  }
  if (p.kx || p.kz) { p.x += p.kx; p.z += p.kz; const a = p.st === 'v' ? .965 : .82; p.kx *= a; p.kz *= a; if (abs(p.kx) + abs(p.kz) < .0008) p.kx = p.kz = 0; }
}
const dist = (p, q) => { const a = q.x - p.x, b = q.z - p.z; return sqrt(a * a + b * b); };
const fineCombo = p => { p.cj = 0; p.cn = 0; p.cd = 0; p.scr = 0; p.cro = 0; p.wal = 0; p.gh = 0; };

function guarda(p, q) {
  const segue = libero(p) || p.st === 'sl' || p.st === 'sw' || p.st === 'sa' || p.st === 'si' || p.st === 'co' || p.st === 'pa' || p.st === 'pb' || p.st === 'py' || p.st === 'in' || p.st === 'ri' || p.st === 'te' && p.t > 14 || p.st === 'vi' || p.st === 'li';
  let k = segue ? 1 : 0; if (p.st === 'm') { const m = MOSSE[p.mv]; if (m) k = m.om ? (p.t <= m.s ? 1 : 0) : p.t <= m.s * .45 ? 1 : 0; } if (!k) return;
  const a = q.x - p.x, b = q.z - p.z, n = sqrt(a * a + b * b); if (n > .05) { p.fx = a / n; p.fz = b / n; }
}

/* spinta: chi colpisce manda indietro l'altro lungo la propria direzione */
const spingi = (d, a, m) => { d.kx = a.fx * m * .18; d.kz = a.fz * m * .18; };

function puoParare(d, lv) {
  if (d.molle && !(d.inp & I.IN)) return ''; // il manichino fermo dell'allenamento
  const giu = !!(d.inp & I.GIU); if (d.st === 'py') return d.t <= 15 ? (lv === 'b' ? 'pb' : 'pa') : '';
  if (d.st === 'pa' || d.st === 'pb') { const g = giu; return lv === 'b' ? (g || d.aiuto ? 'pb' : '') : lv === 'm' ? (g ? '' : 'pa') : g ? 'pb' : 'pa'; }
  if (d.st === 'ri') return d.hk === 'K' || !(d.inp & I.IN || d.aiuto) ? '' : lv === 'b' ? (giu || d.aiuto ? 'pb' : '') : lv === 'm' && giu ? '' : 'pa'; // chi si sta rialzando può già parare, tenendo indietro
  if (d.st === 'g') return lv === 'b' || lv === 's' ? 'pb' : '';
  if (d.st === 'f' || d.st === 'i') { if (d.st === 'f' && d.t < 6 && !(d.inp & I.IN)) return d.aiuto ? (lv === 'b' ? 'pb' : 'pa') : ''; return lv === 'b' ? (d.aiuto ? 'pb' : '') : 'pa'; }
  return '';
}

function colpo(a, d, S) { // a attacca d nel fotogramma corrente
  let m, t = a.t; const ia = S.p.indexOf(a), id = 1 - ia;
  if (a.st === 'm') m = MOSSE[a.mv]; else if (a.st === 'ri' && a.hk === 'K') m = MOSSE.rialzo; else return;
  if (!m || a.hit || m.cm || t < m.s || t >= m.s + m.a) return;
  const dx = d.x - a.x, dz = d.z - a.z, av = dx * a.fx + dz * a.fz, la = abs(dx * a.fz - dz * a.fx);
  const raggio = m.px ? 1.1 + (t - m.s) * m.px : m.c + .16, larg = m.om ? 1.0 : m.la || .34;
  if (av < -.25 || av > raggio || la > larg) return; if (m.px && av < raggio - m.px * 2 - .35) return;
  if (d.inv > 0 || d.st === 'ko' || ['pr', 'sp', 'su', 'ss', 'li', 'vi', 'in'].includes(d.st)) return;
  if (d.hp <= 0 && S.fase !== 'lotta') return;
  const dm = d.st === 'm' ? MOSSE[d.mv] : null;
  if (d.st === 'te') { if (!m.te || d.gh || d.t < 2) return; a.hit = 1; d.gh = 1; danno(d, a, max(3, floor(m.d * .5)), S); d.t = min(d.t, 6); S.ev.push(['colpo', id, 'leggero', m.d * .5, 0, ia, .15]); S.hs = 4; return; }
  if (m.lv === 'p') { // presa
    if (!(libero(d) && d.st !== 'g' || d.st === 'm' && !dm.sa && d.t < dm.s || d.st === 'sl' || d.st === 'sw' || d.st === 'py') || d.y > 0) return; a.hit = 1; const D = m.D;
    a.st = 'pr'; a.t = 0; d.st = 'sp'; d.t = 0; d.mv = a.mv; d.b = 0; d.ba = 99; d.hit = 0; d.fx = -a.fx; d.fz = -a.fz; a.seg = ''; S.ev.push(['afferra', ia]); return; }
  if (d.st === 'v') { if (d.y > 1.45 || m.lv === 'b' && d.y > .5 && !m.te) return; }
  else {
    if (d.st === 'g' && m.lv === 'a') return; if (dm && dm.gi && m.lv === 'a' && d.t > 4) return; if (dm && dm.sa && m.lv === 'b' && d.t > dm.s * .4 && d.t < dm.s + dm.a + 6) return; if (d.st === 'sal' && d.t > 6 && d.t < 30 && m.lv === 'b') return; if (d.st === 'sal' && m.lv === 'a' && d.y > .4) return; if (d.st === 'ri' && d.hk !== 'N' && d.t < 20) return;
    if (dm && dm.cm && d.t >= dm.cm[0] && d.t <= dm.cm[1] && m.lv !== 'b' && !m.furia) { a.hit = 2; S.ev.push(['contro', id, ia]); S.hs = 14; a.st = 'cr'; a.cro = 1; a.t = 0; a.mv = ''; a.hk = 'M'; danno(a, d, dm.d, S); a.cn = 1; a.cd = dm.d; d.t = dm.cm[1] + 1; spingi(a, d, .15); return; }
    const tempo = m.furia && d.py, g = tempo ? 'pa' : m.lv === 'x' ? '' : puoParare(d, m.lv);
    // parata perfetta: la guardia si è alzata all'ultimo istante. Chi attacca resta scoperto e chi para si carica
    if (g && !m.px && (tempo || (d.st === 'py' ? !m.furia && d.t <= PARRY : d.gk && (g === 'pb' ? min(d.gg, d.gi) : d.gi) <= (m.furia ? 12 : PERFETTA)))) { a.hit = 2; a.st = 'h'; a.t = 0; a.mv = ''; a.seg = ''; a.arm = 0; a.hk = 'F'; a.stun = m.furia ? 54 : 36; a.b = 0; a.ba = 99; spingi(a, d, .20); a.cn = 0; if (tempo) fineCombo(d); va(d, g); d.y = 0; d.stun = 9; d.gk = 0; carica(d, m.furia ? 400 : 170); S.hs = m.furia ? 24 : 13; S.ev.push(['perfetta', id, ia, m.furia ? 1 : 0]); return; }
    // la mossa speciale passa attraverso la guardia: si evita con la distanza o con il parry a tempo
    if (g && m.furia) S.ev.push(['sfonda', id]);
    else if (g) { a.hit = 2; carica(d, 26 + m.d); carica(a, 10); const resto = m.s + m.a + m.r - t; d.st = g; d.t = 0; d.mv = ''; d.stun = max(9, resto + m.bl); spingi(d, a, m.pb ?? .28); S.hs = m.d > 18 ? 6 : 4; if (m.chip) d.hp = max(min(d.hp, 1), d.hp - max(1, floor(m.d * .12))); S.ev.push(['parata', id, g, m.d, ia]); return; }
    if (d.arm > 0 && dm && d.t < dm.s + dm.a && m.lv !== 'b' && !m.furia) { a.hit = 1; d.arm--; danno(d, a, floor(m.d * .6), S); S.hs = 8; S.ev.push(['corazza', id, ia]); if (d.hp > 0) return; }
  }
  // a segno
  a.hit = 1; const contro = dm && d.t < dm.s + dm.a ? 1 : 0, prima = d.st, n = d.cn; let kind = contro && m.ch ? m.ch : m.hk || 'n';
  if (m.furia && d.st !== 'v' && d.st !== 'mu') { d.cn++; const F = m.furia; a.st = 'su'; a.t = 0; d.st = 'ss'; d.t = 0; d.mv = a.mv; d.hit = 0; d.dan = 0; d.fx = -a.fx; d.fz = -a.fz; d.y = 0; S.hs = 10; S.ev.push(['furia', ia]); return; }
  let q = SCALA[min(SCALA.length - 1, d.st === 'v' || d.st === 'mu' || d.st === 'cr' ? max(1, n) : min(n, 2) * .5 | 0)]; let dd = m.d * q * (contro ? 1.2 : 1) * (a.hp <= VITA * RABBIA ? 1.1 : 1) * (a.st === 'm' ? NOIA[a.no][1] : 1); dd = max(1, floor(dd + .5));
  d.cn++; danno(d, a, dd, S); carica(a, dd * 5); carica(d, dd * 7); d.b = 0; d.ba = 99; d.seg = ''; d.arm = 0; d.ch = contro;
  const forte = m.d >= 18 || kind !== 'n', resto = m.s + m.a + m.r - t; S.hs = m.d >= 24 ? 12 : forte ? 9 : m.d >= 12 ? 7 : 5; if (contro) S.hs += 3;
  S.ev.push(['colpo', id, kind === 'n' ? (m.d >= 12 ? 'medio' : 'leggero') : 'forte', dd, contro, ia, m.lv === 'a' ? 1.5 : m.lv === 'b' ? .4 : 1.1, a.mv]);
  if (prima === 'v') { d.cj++; d.st = 'v'; d.t = 0; d.mv = ''; if (m.av && !d.scr) { d.scr = 1; d.hk = 'S'; d.vy = .066; spingi(d, a, .25); d.kx = a.fx * .030; d.kz = a.fz * .030; } else if (kind === 'v' || kind === 'k') { d.hk = 'K'; d.vy = .040; d.kx = a.fx * .060; d.kz = a.fz * .060; } else { d.hk = 'J'; d.vy = max(.034, .058 - d.cj * .003); d.kx = a.fx * (.016 + (m.pj || 0)); d.kz = a.fz * (.016 + (m.pj || 0)); } return; }
  if (prima === 'mu') { d.cj++; if (kind === 'l' || kind === 'k' || kind === 'v' || d.cj > 3) { d.st = 'te'; d.t = 0; S.ev.push(['cade', id, 2]); } else { d.st = 'mu'; d.t = max(12, d.t - 10); d.hk = 'M'; } d.mv = ''; return; }
  d.mv = ''; d.t = 0;
  if (d.hp <= 0) { if (kind === 'n' || kind === 's') kind = m.lv === 'b' ? 'k' : 'v'; }
  if (kind === 'c') { if (d.cro) kind = 'k'; d.cro = 1; } // si crolla in ginocchio una volta sola per combo: al secondo colpo si finisce a terra, e ci si può rialzare
  if (kind === 'l') { d.st = 'v'; d.hk = 'L'; d.vy = m.vl || .104; d.y = .02; d.cj = 0; d.kx = a.fx * .014; d.kz = a.fz * .014; S.ev.push(['lancio', id]); }
  else if (kind === 'v') { d.st = 'v'; d.hk = 'K'; d.vy = .058; d.y = .05; d.cj = 1; d.kx = a.fx * .080; d.kz = a.fz * .080; }
  else if (kind === 'k') { d.st = 'v'; d.hk = 'K'; d.vy = .040; d.y = .05; d.cj = 2; d.kx = a.fx * .022; d.kz = a.fz * .022; }
  else if (kind === 'c') { d.st = 'cr'; d.hk = 'M'; spingi(d, a, .12); }
  else { d.st = 'h'; d.hk = kind === 's' ? 'F' : m.lv === 'a' ? 'A' : m.lv === 'b' ? 'B' : 'M'; d.stun = max(10, resto + m.ht + (contro ? 7 : 0)); spingi(d, a, (m.pb ?? .28) * .9); }
}
function danno(d, a, n, S) { if (S.allena) { d.cd += n; d.dan = n; return; } d.hp = max(0, d.hp - n); d.cd += n; d.dan = n; }

/* prese e furie: i due personaggi si muovono insieme */
function coppia(S) {
  for (let i = 0; i < 2; i++) { const a = S.p[i], d = S.p[1 - i];
    if (a.st === 'pr') {
      const m = MOSSE[a.mv]; if (!m) { va(a, 'f'); va(d, 'f'); continue; }
      if (a.t < TENUTA && d.ba < 2 && d.b & (I.P1 | I.P2 | I.PR)) { S.ev.push(['libera', 1 - i]); va(a, 'li'); va(d, 'li'); d.b = 0; continue; }
      const u = quota(m, a.t); const r = .80; // posizione di chi subisce
      if (a.t === 1) { d.x = a.x + a.fx * r; d.z = a.z + a.fz * r; }
      if (m.gira && u > .18 && u <= .60) { const k = (u - .18) / .42, c = 1 - 2 * k, s = 2 * sqrt(max(0, k * (1 - k))); d.x = a.x + (a.fx * c - a.fz * s) * (r + .1 * k); d.z = a.z + (a.fz * c + a.fx * s) * (r + .1 * k); d.fx = -(a.fx * c - a.fz * s); d.fz = -(a.fz * c + a.fx * s); }
      for (const [q, dn] of m.dn) if (a.t === istante(m, q)) { d.cn++; danno(d, a, dn, S); carica(a, dn * 4); carica(d, dn * 7); S.ev.push(['colpo', 1 - i, dn > 14 ? 'forte' : 'medio', dn, 0, i, dn > 14 ? .2 : 1.1, a.mv]); S.hs = 6; }
      if (a.t >= m.D) { va(a, 'f'); va(d, 'te'); d.t = 8; d.hk = ''; if (m.gira) { const e = a.fx; a.fx = -e; a.fz = -a.fz; } }
    }
    if (a.st === 'su') {
      const F = MOSSE[a.mv].furia, r = F.r || 1.1; if (a.t === 1) { d.x = a.x + a.fx * r; d.z = a.z + a.fz * r; const mx = MURO - 1.2; for (const p of [a, d]) { const ox = max(-mx, min(mx, p.x)) - p.x, oz = max(-mx, min(mx, p.z)) - p.z; a.x += ox; d.x += ox; a.z += oz; d.z += oz; } }
      for (const [q, dn] of F.dn) if (a.t === q) { d.cn++; d.dan = dn; danno(d, a, dn, S); carica(d, dn * 4); S.ev.push(['colpo', 1 - i, dn > 14 ? 'forte' : 'medio', dn, 0, i, 1.1, a.mv]); S.hs = dn > 14 ? 10 : 4; }
      if (a.t >= F.D) { va(a, 'f'); d.st = 'te'; d.t = 4; d.mv = ''; d.hk = ''; d.x = a.x + a.fx * 1.7; d.z = a.z + a.fz * 1.7; S.ev.push(['finefuria', i]); }
    } }
}

function muri(S) {
  const [p, q] = S.p; const dx = q.x - p.x, dz = q.z - p.z, n = sqrt(dx * dx + dz * dz), R = p.st === 'te' || q.st === 'te' ? .42 : p.st === 'v' || q.st === 'v' ? .50 : .62;
  if (n < R && !['pr', 'sp', 'su', 'ss'].includes(p.st) && !(p.y > .7 || q.y > .7)) { const e = (R - n) / 2, ux = n > .001 ? dx / n : 1, uz = n > .001 ? dz / n : 0; p.x -= ux * e; p.z -= uz * e; q.x += ux * e; q.z += uz * e; }
  for (let i = 0; i < 2; i++) { const a = S.p[i], b = S.p[1 - i]; let urto = 0, ox = 0, oz = 0; if (a.x > MURO) { ox = MURO - a.x; urto = 1; } if (a.x < -MURO) { ox = -MURO - a.x; urto = 1; } if (a.z > MURO) { oz = MURO - a.z; urto = 1; } if (a.z < -MURO) { oz = -MURO - a.z; urto = 1; } if (!urto) continue; a.x += ox; a.z += oz;
    if (a.st === 'v' && a.hk === 'K' && !a.wal && a.y < 1.2) { a.wal = 1; a.st = 'mu'; a.t = 0; a.y = 0; a.vy = 0; a.kx = a.kz = 0; const k = abs(ox) > abs(oz); a.fx = k ? (ox > 0 ? 1 : -1) : 0; a.fz = k ? 0 : (oz > 0 ? 1 : -1); S.ev.push(['muro', i]); S.hs = 6; }
    else if (a.kx || a.kz) { if (['pa', 'pb', 'h'].includes(a.st) && b.st === 'm') { b.x += ox * .8; b.z += oz * .8; } if (ox) a.kx = 0; if (oz) a.kz = 0; } }
}

/** Avanza di un fotogramma con i comandi dei due giocatori. Modifica e restituisce S. */
export function avanza(S, i0, i1) {
  S.f++; S.ev.length = 0; const [p, q] = S.p;
  if (S.sl > 0) S.sl--; tempismo(S, 0, i0); tempismo(S, 1, i1);
  if (S.hs > 0) { S.hs--; for (const [a, i] of [[p, i0], [q, i1]]) { const g = (i & BOTT) & ~(a.inp & BOTT); a.um++; if (g && S.fase === 'lotta') premi(a, g, i); if (S.fase === 'lotta') prenota(a, i, a === p ? -1 : 1); a.pre = a.inp; a.inp = i; } return S; }
  S.ft++; const gioca = S.fase === 'lotta'; comandi(p, gioca ? i0 : 0); comandi(q, gioca ? i1 : 0);
  if (S.fase === 'intro') { p.t++; q.t++; if (S.ft >= 230 || (S.ft > 20 && (((i0 | i1) & BOTT)))) { S.fase = 'via'; S.ft = 0; va(p, 'f'); va(q, 'f'); } guarda(p, q); guarda(q, p); return S; }
  if (S.fase === 'via') { if (S.ft === 1) S.ev.push(['round', S.round]); if (S.ft === 74) S.ev.push(['via']); if (S.ft >= 96 || S.allena) { S.fase = 'lotta'; S.ft = 0; } p.t++; q.t++; return S; }
  const ord = S.f & 1 ? [p, q] : [q, p]; for (const a of ord) passo(a, a === p ? q : p, S);
  coppia(S); guarda(p, q); guarda(q, p); muri(S);
  if (gioca) {
    const tp = p.t, a0 = p.hit, b0 = q.hit, ps = { ...p }, qs = { ...q }; colpo(p, q, S); if (qs.st === 'm' && !qs.hit && p.hit !== a0 && q.st !== 'm') { const m = MOSSE[qs.mv]; if (m && qs.t >= m.s && qs.t < m.s + m.a && !m.furia && m.lv !== 'p') { const salva = { ...q }; Object.assign(q, { st: qs.st, t: qs.t, mv: qs.mv, hit: 0 }); colpo(q, p, S); const h = q.hit; Object.assign(q, salva); if (h) q.hit = h; } } else colpo(q, p, S);
    if (!S.allena && p.st !== 'pr' && p.st !== 'su' && q.st !== 'pr' && q.st !== 'su') { S.tempo--; if (S.tempo % 60 === 0 && S.tempo <= 600 && S.tempo > 0) S.ev.push(['tic', S.tempo / 60]); }
    // attimo decisivo: tutti e due attaccano e uno solo dei colpi può chiudere il round
    if (!S.clash && !S.allena && p.st === 'm' && q.st === 'm') { const a = MOSSE[p.mv], b = MOSSE[q.mv]; if (a && b && p.t < a.s && q.t < b.s && dist(p, q) < 1.7 && (q.hp <= a.d * 1.2 || p.hp <= b.d * 1.2)) { S.clash = 1; S.sl = 26; S.ev.push(['attimo']); } }
    if (S.allena) { for (const a of S.p) { if (a.cn === 0 && libero(a)) { a.hp = VITA; } } if (S.allena === 2) S.p[0].ca = CARICA; }
    const ko = (p.hp <= 0 ? 2 : 0) | (q.hp <= 0 ? 1 : 0), occupati = p.st === 'pr' || p.st === 'su' || q.st === 'pr' || q.st === 'su';
    if ((ko && !occupati) || S.tempo <= 0 && !occupati) {
      let e = ko; if (!ko) { e = p.hp > q.hp ? 1 : q.hp > p.hp ? 2 : 3; } S.esito = e; if (e & 1) p.win++; if (e & 2) q.win++; S.fase = 'ko'; S.ft = 0; S.sl = ko ? 60 : 0; S.ev.push([ko ? 'ko' : 'tempo', e, (ko && (e === 1 ? p.hp : e === 2 ? q.hp : 0) >= VITA) ? 1 : 0]);
      for (const a of S.p) if (a.hp <= 0 && !['v', 'te', 'cr', 'mu'].includes(a.st)) { a.st = 'cr'; a.t = 0; } }
  } else if (S.fase === 'ko') {
    for (const a of S.p) if (a.hp > 0 && libero(a)) { a.st = 'f'; }
    if (S.ft >= 130) { S.fase = 'fr'; S.ft = 0; const e = S.esito; if (e === 1 && p.hp > 0) va(p, 'vi'); if (e === 2 && q.hp > 0) va(q, 'vi'); S.ev.push(['vince', e]); }
  } else if (S.fase === 'fr') {
    if (S.ft >= 170 || (S.ft > 60 && ((i0 | i1) & BOTT) && !(((p.pre | q.pre)) & BOTT))) {
      const fine = p.win >= S.vinti || q.win >= S.vinti; if (fine && p.win !== q.win) { S.fase = 'fine'; S.ft = 0; S.ev.push(['fine', p.win > q.win ? 1 : 2]); }
      else { S.round++; const w = [p.win, q.win]; S.p.forEach((a, i) => { const n = nuovo(a.id, a.abito, i ? 1.15 : -1.15); n.aiuto = a.aiuto; n.ca = a.ca; n.win = w[i]; n.st = 'f'; n.inp = a.inp; Object.assign(a, n); }); S.tempo = S.tempo0; S.fase = 'via'; S.ft = 0; S.clash = 0; S.ev.push(['nuovo']); } }
  }
  return S;
}
export { libero, inAria, dist };
