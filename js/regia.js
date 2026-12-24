import { pronta } from './sim.js';
// La regia: scena, telecamera, luci, effetti. Prende lo stato della simulazione e lo mette in scena.
import * as T from '../lib/three.module.min.js';
import { Figura, ARTO, COLORE } from './figura.js';
import { Effetti, C } from './effetti.js';
import { Pubblico } from './pubblico.js';
import { arena, ARENE } from './arene.js';
import { FuriaRegia } from './furie.js';
import { PERSONAGGI, PER } from './personaggi.js';
import { MOSSE } from './mosse.js';
import { TAGLIO, Pezzi } from './pezzi.js';
const { sin, cos, tan, atan2, PI, min, max, abs, random, hypot } = Math, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, li = t => t * t * (3 - 2 * t);
const VERSI = { leggero: ['TOC!', 'PAF!', 'CIAF!'], medio: ['TUM!', 'PAM!', 'STOCK!'], forte: ['SBAM!', 'BUM!', 'SDENG!', 'KRAK!'] };

export class Regia {
  constructor(tela, opz) {
    this.opz = opz; this.r = new T.WebGLRenderer({ canvas: tela, antialias: true, stencil: true, powerPreference: 'high-performance' }); this.r.outputColorSpace = T.LinearSRGBColorSpace; this.r.setClearColor('#1a1018'); this.r.info.autoReset = true;
    this.scena = new T.Scene(); this.cam = new T.PerspectiveCamera(36, 1, .08, 140); this.fx = new Effetti(this.scena); this.fig = [null, null]; this.pubb = null; this.ar = null; this.fur = null; this.t = 0; this.ang = 0; this.cp = [0, 1.3, 4]; this.cl = [0, 1.1, 0]; this.cf = 36; this.trema = 0; this.visti = new Map(); this.evq = []; this.suona = () => {}; this.lampo = () => {}; this.ecc = .3; this.scos = 0; this.scala = 1; this.lenti = 0; this.prop = {}; this.ridimensiona();
  }
  ridimensiona() { const c = this.r.domElement, w = c.clientWidth || innerWidth, h = c.clientHeight || innerHeight; this.w = w; this.h = h; const pieno = min(window.devicePixelRatio || 1, [1.5, 2, 3][this.opz.grafica] ?? 2), dpr = max(min(pieno, 1.2), pieno * this.scala); this.r.setPixelRatio(dpr); this.r.setSize(w, h, false); if (abs(Math.log(this.cam.aspect * h / w)) > .3) this.taglia = true; this.cam.aspect = w / h; if (this.alza) { const [k, y] = h > w ? [1, .10] : [1.3, -.05]; this.cam.setViewOffset(w, h, (1 - k) / 2 * w, y * h, w * k, h * k); } else if (this.cam.view) this.cam.clearViewOffset(); this.cam.updateProjectionMatrix(); }
  /** monta arena e lottatori; dati: [costruisci(), costruisci()] */
  monta(idArena, dati) {
    this.smonta(); this.ar = arena(idArena); this.scena.add(this.ar.gruppo); dati.forEach((d, i) => { const f = this.fig[i] = new Figura(d, i === 1); f.colore = COLORE[f.id]; this.scena.add(f.gruppo); f.prepara(this.r); }); this.pubb = new Pubblico(this.scena); this.taglia = true; this.ang = 0; this.fx.pulisci(); this.visti.clear(); this.evq.length = 0;
    this.coda = PERSONAGGI.map(p => p.id).filter(id => !dati.some(d => d.P.id === id)).sort(() => random() - .5).slice(0, [5, 9, 12][this.opz.grafica] ?? 9).map((id, i) => [id, this.ar.pub[i]]).filter(x => x[1]); return this;
  }
  /* il pubblico arriva uno alla volta per non bloccare il telefono */
  unSpettatore() { const x = this.coda && this.coda.shift(); if (x) this.pubb.aggiungi(x[0], x[1], [.042, .036, .030][this.opz.grafica] ?? .036); return !!x; }
  smonta() { if (this.fur) { this.fur.fine(); this.fur = null; } this.fig.forEach(f => f && f.smonta()); this.fig = [null, null]; if (this.pubb) this.pubb.smonta(); this.pubb = null; if (this.ar) { this.scena.remove(this.ar.gruppo); this.ar.smonta(); this.ar = null; } for (const k in this.prop) { this.prop[k].removeFromParent(); delete this.prop[k]; } this.coda = []; }

  /* eventi della simulazione, ognuno una volta sola anche se l'online riavvolge */
  eventi(S, ev) { for (const e of ev) this.evq.push(e); }
  risolvi(S) {
    const ev = this.evq.splice(0); for (const e of ev) {
      const k = e[0] + (e[1] ?? '') + (e[0] === 'colpo' ? e[7] || '' : ''), u = this.visti.get(k); if (u !== undefined && abs(S.f - u) < 7 && e[0] !== 'tic') continue; this.visti.set(k, S.f); const F = this.fig, [t, a, b, c, d, f, g, h] = e;
      switch (t) {
        case 'colpo': { const v = F[a], at = F[f]; if (!v || !at) break; if (h && h.startsWith('furia_') && this.fur) { v.mc.uniforms.lampo.value.set(1, 1, 1, .35); this.lampi = 4; this.ecc = 1; break; } const P = this.punto(S, f, a, g, h), forza = b, q = S.p[a], dir = [S.p[f].fx, S.p[f].fz]; this.fx.colpo(P, forza, d ? '#ff4a3a' : at.colore, dir); v.mc.uniforms.lampo.value.set(1, 1, 1, forza === 'forte' ? .5 : .32); this.lampi = 4; this.trema = max(this.trema, { leggero: .010, medio: .022, forte: .055 }[forza]); if (forza !== 'leggero' && this.opz.scritte !== false && (forza === 'forte' || random() < .35)) { const L = VERSI[forza]; this.fx.parola(L[random() * L.length | 0], [P[0] + (random() - .5) * .3, P[1] + .45, P[2]], d ? '#ff5a3c' : '#ffc629', forza === 'forte' ? .95 : .6); } if (forza !== 'leggero') this.fx.sudore(P); this.suona(forza, h && MOSSE[h] ? /^(c|m)/.test('') : 0); this.ecc = max(this.ecc, forza === 'forte' ? .9 : .6); if (q.hp > 0 && forza === 'forte') this.suona('pubblico', .4); break; }
        case 'parata': { const P = this.punto(S, d, a, b === 'pb' ? .6 : 1.35); this.fx.parata(P); this.fx.parola('PARATA', [P[0], P[1] + .38, P[2]], '#8fd4ff', .5, 22); this.trema = max(this.trema, .006); this.suona('parata'); break; }
        case 'perfetta': { const P = F[a].mondo('petto', .35); this.fx.parata(P); this.fx.p(C.raggi, P, [0, 0, 0], 22, .3, 1.9, '#8ff0ff'); this.fx.p(C.anello, P, [0, 0, 0], 20, .2, 1.5, '#ffffff', { rot: 0 }); this.fx.parola(c ? 'PARRY!' : 'PERFETTA!', [P[0], P[1] + .55, P[2]], c ? '#5fe08a' : '#8ff0ff', c ? 1.6 : 1.15, c ? 60 : 44); if (c) { this.fx.p(C.raggi, P, [0, 0, 0], 34, .5, 3.4, '#5fe08a'); this.lampo(.4); } this.suona('contro'); this.trema = .04; this.ecc = max(this.ecc, .8); F[a].mc.uniforms.lampo.value.set(.6, .95, 1, .45); this.lampi = 5; break; }
        case 'accende': { const P = F[a].mondo('petto'); this.suona('furia'); this.fx.p(C.raggi, P, [0, 0, 0], 30, .5, 2.6, '#ff6a2a'); this.fx.p(C.anello, P, [0, 0, 0], 26, .3, 2.2, '#ffc629', { rot: 0 }); this.fx.polvere(F[a].pos, 12, 1.4); this.trema = .05; this.ecc = 1; break; }
        case 'parry': { const P = F[a].mondo('petto', .3); this.fx.p(C.scudo, P, [0, 0, 0], 16, .2, .7, '#5fe08a', { rot: 0 }); this.suona('vento'); break; }
        case 'corazza': { const P = F[a].mondo('petto', .1); this.fx.p(C.scudo, P, [0, 0, 0], 16, .3, .8, '#ffb03a', { rot: 0 }); this.suona('parata'); break; }
        case 'contro': { const P = F[a].mondo('petto', .2); this.fx.p(C.raggi, P, [0, 0, 0], 20, .3, 1.5, F[a].colore); this.fx.parola('LETTO!', [P[0], P[1] + .6, P[2]], F[a].colore, 1.1, 40); this.suona('contro'); this.trema = .04; break; }
        case 'mossa': { const m = MOSSE[b]; if (!m) break; if (!m.furia) this.suona(m.d >= 18 ? 'vento2' : 'vento'); break; }
        case 'lancio': this.suona('lancio'); break;
        case 'cade': this.fx.polvere(F[a].pos, b ? 12 : 7, b ? 1.3 : 1); this.trema = max(this.trema, .02); this.suona('caduta'); break;
        case 'muro': this.fx.polvere(F[a].pos, 10, 1.2); this.fx.p(C.raggi, F[a].mondo('petto'), [0, 0, 0], 16, .3, 1.6, '#ffffff'); this.trema = .07; this.scos = 1; this.suona('muro'); break;
        case 'scatto': case 'passo': this.fx.polvere(F[a].pos, 3, .7); this.suona('passo'); break; case 'salto': case 'rialza': case 'capriola': this.suona('vento'); break; case 'afferra': this.suona('presa'); break;
        case 'libera': { const P = F[a].mondo('petto', .1); this.fx.parata(P); this.fx.parola('LIBERO!', [P[0], P[1] + .5, P[2]], '#8fd4ff', .9); this.suona('parata'); break; }
        case 'ko': this.suona('ko'); this.ecc = 1.2; this.trema = .08; this.scos = 1; this.lampo(.7); this.suona('pubblico', 1); break; case 'tempo': this.suona('gong'); break; case 'vince': this.suona('pubblico', .8); this.ecc = 1; if (a < 3 && F[a - 1]) this.festa = 40; break; case 'attimo': this.suona('attimo'); break;
      }
    }
  }
  punto(S, a, d, alt, mv) { const A = this.fig[a], D = this.fig[d], m = MOSSE[mv]; let p; if (m && ARTO[m.an] && !m.px) p = A.mondo(A.ossoVero(ARTO[m.an]), .06); if (m && m.lv === 'p') return D.mondo('petto', .1); const q = [D.pos[0], D.pos[1] + (alt || 1.1), D.pos[2]]; if (!p) return [q[0] - S.p[a].fx * .18, q[1], q[2] - S.p[a].fz * .18]; return [p[0] * .5 + (q[0] - S.p[a].fx * .14) * .5, S.p[d].st === 'v' ? p[1] * .45 + D.mondo('petto', 0)[1] * .55 : p[1], p[2] * .5 + (q[2] - S.p[a].fz * .14) * .5]; }

  /** un fotogramma. passi = fotogrammi di simulazione trascorsi (0 se in pausa) */
  mostra(S, passi = 1, dt = 1 / 60) {
    const [p, q] = S.p, F = this.fig; if (!F[0]) return; this.t += dt; if (this.lampi > 0) { this.lampi -= dt * 60; if (this.lampi <= 0) F.forEach(f => { if (!this.fur || this.fur.id !== 'kekka') f.mc.uniforms.lampo.value.w = 0; }); }
    // furia in corso
    const ia = p.st === 'su' ? 0 : q.st === 'su' ? 1 : -1; if (ia >= 0 && !this.fur) { const a = S.p[ia], d = S.p[1 - ia]; this.fur = new FuriaRegia(a.id, { figA: F[ia], figD: F[1 - ia], scena: this.scena, fx: this.fx, o: [a.x, a.z], f: [a.fx, a.fz], lato: ia === 0 ? 1 : -1, colore: F[ia].colore, suona: this.suona, scossa: v => { this.trema = max(this.trema, v); }, flash: this.lampo }); this.furT = 0; } if (this.fur && ia < 0) { this.fur.fine(); this.fur = null; this.taglia = true; }
    if (this.fur) { const a = S.p[ia], d = S.p[1 - ia], fu = this.fur; fu.asp = this.cam.aspect; fu.posto(a); fu.agg(a.t); const oa = fu.offA(a.t), od = fu.posD(d.t), W1 = fu.W(oa[0], 0, oa[2]), W2 = fu.W(od[0], 0, fu.r + od[2]); const A = { ...a, x: W1[0], z: W1[2] }; if (oa[3]) { const g = atan2(a.fx, a.fz) + oa[3]; A.fx = sin(g); A.fz = cos(g); F[ia].rot = g; } this.segui(F[ia], A, d, S, passi); const D = { ...d, x: W2[0], z: W2[2] }; if (od[3]) { const g = atan2(d.fx, d.fz) + od[3]; D.fx = sin(g); D.fz = cos(g); F[1 - ia].rot = g; } this.segui(F[1 - ia], D, a, S, passi); fu.dopo(a.t); }
    else { this.segui(F[0], p, q, S, passi); this.segui(F[1], q, p, S, passi); }
    this.risolvi(S);
    // scie e aure
    for (let i = 0; i < 2; i++) { const f = F[i], s = S.p[i]; let viva = false, a, b; if (f.ossaScia && !this.fur) { const n = f.ossoVero(f.ossaScia); a = f.mondo(n, .10); b = f.mondo(n.startsWith('man') ? 'ava' + n.slice(-1) : n.startsWith('pie') ? 'sti' + n.slice(-1) : n === 'testa' ? 'petto' : 'petto'); b = [b[0] * .6 + a[0] * .4, b[1] * .6 + a[1] * .4, b[2] * .6 + a[2] * .4]; viva = true; } if (passi > 0 || !viva) this.fx.scia(i, a, b, MOSSE[s.mv]?.st ? f.colore : '#ffffff', viva);
      const fu = pronta(s) && !this.fur, u = f.mc.uniforms.aura.value; if (s.st === 'm' && MOSSE[s.mv]?.furia) u.set(1, .35, .08, .95); else if (s.st === 'm' && MOSSE[s.mv]?.cm && s.t < 22) u.set(.5, .9, 1, .9); else if (s.st === 'py' && s.t <= 15) u.set(.4, 1, .6, .95); else if (s.arm && s.st === 'm') u.set(1, .7, .2, .8); else if (fu) { u.set(1, .30, .10, .42 + .22 * sin(this.t * 7)); if (random() < .22 * passi) this.fx.p(C.fumo, f.mondo('petto').map((v, k) => v + (random() - .5) * (k === 1 ? .9 : .4)), [0, .022, 0], 26, .16, .05, '#ff5a2a', { add: .95 }); } else if (!this.fur) u.w = 0;
      this.oggettoInMano(i, s, f); this.onda(i, s, f, S); }
    if (this.festa > 0) { this.festa -= passi; if (this.festa % 10 < 1 && S.esito < 3) { const f = F[S.esito - 1]; this.fx.coriandoli([f.pos[0], 2.6, f.pos[2]], 14); } }
    this.scos *= .94; this.ecc += ((S.fase === 'ko' || S.fase === 'fr' ? 1 : .35) - this.ecc) * .012; this.ar.agg(this.t, this.scos); this.pubb.agg(this.t, this.ecc); this.fx.agg(max(passi, S.hs > 0 ? .25 : passi)); this.telecamera(S, dt); this.r.render(this.scena, this.cam);
  }
  segui(f, a, b, S, passi) { const s = f.spec && a.st === 'in' ? { ...a, t: a.t - 114 } : a; f.segui(s, b, S, passi, this.fur, this.fig[f.spec ? 0 : 1]); }
  /* scopa, vassoio, borsa, libro durante le mosse firmate */
  oggettoInMano(i, s, f) {
    const m = s.st === 'm' && MOSSE[s.mv], n = m && m.prop, k = i + (n || ''); for (const q in this.prop) this.prop[q].visible = false; if (!n) return; let o = this.prop[k];
    if (!o) { const P = new Pezzi(); if (n === 'scopa') { P.cil(.018, .018, 1.4, 0, .35, 0, '#3f8fc4', { lati: 7 }); for (let j = 0; j < 12; j++) P.cil(.02, .03, .32, cos(j * .52) * .09, 1.15, sin(j * .52) * .09, j % 3 ? '#f1ede2' : '#cfe3ee', { lati: 5, rz: -cos(j * .52) * .4, rx: sin(j * .52) * .4 }); } if (n === 'vassoio') P.cil(.25, .25, .025, 0, .22, 0, '#d8dee8', { lati: 24, rx: PI / 2 }); if (n === 'borsa') P.box(.34, .26, .12, 0, .32, 0, '#ff6ab0').box(.35, .09, .13, 0, .41, 0, '#e0457b').toro(.11, .014, 0, .18, 0, '#ffd34d'); if (n === 'libro') P.box(.26, .34, .07, 0, .16, 0, '#2f6f9a').box(.24, .32, .05, .015, .16, .012, '#f6f0e0'); o = this.prop[k] = P.maglia({ china: 1, sempre: 1 }); this.scena.add(o); }
    const arto = ARTO[m.an] || 'manR', os = f.ossoVero(arto.startsWith('man') ? arto : 'manR'), a = f.mondo(os, .03), b = f.mondo(os, .25), d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); o.position.set(...a); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d); o.visible = true;
  }
  /* mosse a distanza: palla, voce, risata */
  onda(i, s, f, S) { const m = s.st === 'm' && MOSSE[s.mv]; if (!m || !m.px || s.t < m.s || s.hit) return; const d = 1.1 + (s.t - m.s) * m.px; if (s.t >= m.s + m.a) return; const y = f.id === 'ciro' ? 1.3 : 1.45, x = [s.x + s.fx * d, y, s.z + s.fz * d]; if (f.id === 'ciro' || f.id === 'matteo') { this.fx.p(C.luce, x, [0, 0, 0], 10, .26, .05, f.colore); this.fx.p(C.fumo, x, [0, 0, 0], 3, .14, .14, '#ffffff', { add: 0 }); } else if (f.id === 'gianni') { if (s.t % 4 === 0) this.fx.p(C.risata, x, [s.fx * .02, .004, s.fz * .02], 16, .16, .28, '#ffd23a', { add: 0, rot: (random() - .5) * .6 }); } else if (f.id === 'kekka') this.fx.p(C.scheggia, x, [s.fx * .05, 0, s.fz * .05], 8, .3, .1, '#c8ff6a', { rot: 0, st: 2 }); else if (s.t % 3 === 0) this.fx.p(C.anello, x, [s.fx * .03, 0, s.fz * .03], 14, .10, .42, f.colore, { rot: 0 }); }

  telecamera(S, dt) {
    const [p, q] = S.p, A = this.fig[0].pos, B = this.fig[1].pos, asp = this.cam.aspect, k = min(1, dt * 60); let P, L, f = 36, dur = false; const mid = [(A[0] + B[0]) / 2, 0, (A[2] + B[2]) / 2]; let dx = q.x - p.x, dz = q.z - p.z; const n = hypot(dx, dz) || 1; if (n > .25 && !['pr', 'sp'].includes(p.st) && !this.fur) { const a = atan2(dz, dx); let d = a - this.ang; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; this.ang += this.taglia ? d : d * min(1, .10 * k); } const ux = cos(this.ang), uz = sin(this.ang), lato = d => [-uz * d, ux * d];
    const base = () => { const D = hypot(B[0] - A[0], B[2] - A[2]), alto = max(A[1], B[1], ...this.fig.map(g => (g.mondo('testa')[1] - 1.72) * .8)), fv = 36 * PI / 180, meta = D / 2 + (asp < 1 ? .55 : .95), fh = 2 * Math.atan(tan(fv / 2) * asp), dist = max(3.45 + max(0, D - 1.9) * .55, meta / tan(fh / 2)) + alto * .7, s = lato(dist), y = asp < 1 ? 1.0 : .98; return [[mid[0] + s[0], 1.22 + alto * .25 + dist * .03, mid[2] + s[1]], [mid[0], y + alto * .45, mid[2]], 36]; };
    const primo = (i, d, lat, y0, y1, fov) => { const f0 = this.fig[i], s = S.p[i], h = f0.J.C[1], sg = i ? -1 : 1, Lx = s.fz * -sg * -1, Lz = s.fx * -sg; const cx = -uz, cz = ux; return [[f0.pos[0] + s.fx * d + cx * lat, h + y0, f0.pos[2] + s.fz * d + cz * lat], [f0.pos[0], h + y1, f0.pos[2]], fov]; };
    if (this.fur) { const c = this.fur.cam(S.p[p.st === 'su' ? 0 : 1].t); [P, L, f] = [c.p, c.l, c.f]; if (asp < 1.2) { const e = 1.2 / asp * .82; P = P.map((v, i) => L[i] + (v - L[i]) * max(1, e)); } dur = true; }
    else if (S.fase === 'intro') { const i = S.ft < 114 ? 0 : 1, u = li(cl((S.ft - i * 114) / 114)); [P, L, f] = primo(i, 1.5 - u * .35, .95 + u * .5, -.10 + u * .06, -.14 + u * .06, 30); dur = true; if (asp < 1) f += 10; }
    else if (S.fase === 'fr' && S.esito < 3 && S.p[S.esito - 1].st === 'vi') { const u = li(cl(S.ft / 150)); [P, L, f] = primo(S.esito - 1, 1.9 - u * .5, 1.5 - u * .6, -.35 + u * .1, -.35 + u * .15, 34); dur = S.ft < 3; if (asp < 1) f += 10; }
    else if (S.fase === 'ko') { [P, L, f] = base(); const u = li(cl(S.ft / 50)); const s = lato(1), d0 = [P[0] - mid[0], P[2] - mid[2]], a = u * .5; const c = cos(a), z = sin(a); P = [mid[0] + (d0[0] * c - d0[1] * z) * (1 - u * .12), P[1] - u * .40, mid[2] + (d0[0] * z + d0[1] * c) * (1 - u * .12)]; L = [L[0], L[1] - u * .22, L[2]]; }
    else { [P, L, f] = base(); if (p.st === 'pr' || q.st === 'pr') { P = P.map((v, i) => L[i] + (v - L[i]) * .84); } if (S.clash && S.sl > 0) { P = P.map((v, i) => L[i] + (v - L[i]) * .72); f = 32; } }
    const v = this.taglia || dur ? 1 : S.fase === 'fr' ? .12 * k : .14 * k; for (let i = 0; i < 3; i++) { this.cp[i] += (P[i] - this.cp[i]) * v; this.cl[i] += (L[i] - this.cl[i]) * v; } this.cf += (f - this.cf) * v; this.taglia = false;
    const s = this.trema * (this.opz.scosse === false ? 0 : 1); this.trema *= .86 ** k; this.cam.position.set(this.cp[0] + (random() - .5) * s, max(.12, this.cp[1] + (random() - .5) * s), this.cp[2] + (random() - .5) * s); this.cam.lookAt(this.cl[0], this.cl[1], this.cl[2]); if (abs(this.cam.fov - this.cf) > .01) { this.cam.fov = this.cf; this.cam.updateProjectionMatrix(); }
    const dc = hypot(this.cp[0] - this.cl[0], this.cp[2] - this.cl[2]); TAGLIO.value = this.fur ? 0 : max(0, dc - 1.05); if (this.fur) TAGLIO.value = max(0, dc - 1.6);
    this.fig.forEach(g => { if (g) g.ko.uniforms.spess.value = S.fase === 'intro' ? .8 : 1; });
  }
  /* se il telefono arranca, abbassa la risoluzione un po' alla volta */
  misura(ms) { // i singoli scatti non contano; la nitidezza cala poco alla volta e, se il telefono ce la fa, risale
    if (ms > 90) { this.lenti = 0; return; } this.media = (this.media || 16) * .95 + ms * .05; if (++this.lenti < 120) return; this.lenti = 0;
    if (this.media > 25 && this.scala > .5) { this.scala *= .86; this.cali = (this.cali || 0) + 1; this.calma = 0; this.ridimensiona(); } else if (this.media < 18.5 && this.scala < 1 && ++this.calma > 3 * (this.cali || 1)) { this.scala = min(1, this.scala * 1.08); this.calma = 0; this.ridimensiona(); }
  }
}
export { ARENE, PER };
