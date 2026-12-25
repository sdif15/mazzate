import { pronta } from './sim.js';
// La regia: scena, telecamera, luci, effetti. Prende lo stato della simulazione e lo mette in scena.
import * as T from '../lib/three.module.min.js';
import { Figura, ARTO, COLORE } from './figura.js';
import { Effetti, C } from './effetti.js';
import { Pubblico } from './pubblico.js';
import { inPosa } from './gente.js';
import { arena, ARENE } from './arene.js';
import { FuriaRegia, Velo } from './furie.js';
import { PERSONAGGI, PER } from './personaggi.js';
import { MOSSE } from './mosse.js';
import { TAGLIO, Pezzi, matPezzi, matChina, matTela, tela as disegno, riduci } from './pezzi.js';
const { sin, cos, tan, atan2, PI, min, max, abs, random, hypot } = Math, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, li = t => t * t * (3 - 2 * t);
const VERSI = { leggero: ['TOC!', 'PAF!', 'CIAF!'], medio: ['TUM!', 'PAM!', 'STOCK!'], forte: ['SBAM!', 'BUM!', 'SDENG!', 'KRAK!'] }, SUOI = { claudio: ['67!', 'SEI!', 'SETTE!'], pepe: ['MOGGATO!', 'VAI CLAV!'] }; // chi ha il suo tormentone

export class Regia {
  constructor(tela, opz) {
    this.opz = opz; riduci(opz.grafica === 0 ? .5 : 1); this.r = new T.WebGLRenderer({ canvas: tela, antialias: true, stencil: true, powerPreference: 'high-performance' }); this.r.outputColorSpace = T.LinearSRGBColorSpace; this.r.setClearColor('#1a1018'); this.r.info.autoReset = true;
    this.scena = new T.Scene(); this.cam = new T.PerspectiveCamera(36, 1, .08, 140); this.fx = new Effetti(this.scena); this.fig = [null, null]; this.pubb = null; this.ar = null; this.fur = null; this.t = 0; this.ang = 0; this.cp = [0, 1.3, 4]; this.cl = [0, 1.1, 0]; this.cf = 36; this.trema = 0; this.visti = new Map(); this.evq = []; this.suona = () => {}; this.lampo = () => {}; this.guasto = (cosa, e) => console.warn(cosa, e); this.ecc = .3; this.scos = 0; this.scala = 1; this.lenti = 0; this.prop = {}; this.ridimensiona();
  }
  ridimensiona() { const c = this.r.domElement, w = c.clientWidth || innerWidth, h = c.clientHeight || innerHeight; this.w = w; this.h = h; const pieno = min(window.devicePixelRatio || 1, [1.5, 2, 3][this.opz.grafica] ?? 2), dpr = max(min(pieno, 1.2), pieno * this.scala); this.r.setPixelRatio(dpr); this.r.setSize(w, h, false); if (abs(Math.log(this.cam.aspect * h / w)) > .3) this.taglia = true; this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  /** monta arena e lottatori; dati: [costruisci(), costruisci()] */
  monta(idArena, dati) {
    this.smonta(); riduci(this.opz.grafica === 0 ? .5 : 1); this.ar = arena(idArena); this.scena.add(this.ar.gruppo); dati.forEach((d, i) => { const f = this.fig[i] = new Figura(d, i === 1); f.colore = COLORE[f.id]; this.scena.add(f.gruppo); f.prepara(this.r); }); this.pubb = new Pubblico(this.scena); this.taglia = true; this.ang = 0; this.fx.pulisci(); this.visti.clear(); this.evq.length = 0;
    this.coda = PERSONAGGI.map(p => p.id).filter(id => !dati.some(d => d.P.id === id)).sort(() => random() - .5).slice(0, [5, 9, 12][this.opz.grafica] ?? 9).map((id, i) => [id, this.ar.pub[i]]).filter(x => x[1]); this.scalda(); this.provino(); return this;
  }
  /* prova generale, mentre c'è ancora la schermata di attesa: le due mosse speciali si costruiscono e si buttano via, e si preparano i visi e le parole che useranno.
     Così quando arrivano davvero il telefono ha già fatto la parte lenta e non c'è nessuno scatto */
  provino() {
    this.fig.forEach((A, i) => { const s = i ? -1 : 1; try { const f = new FuriaRegia(A.id, { figA: A, figD: this.fig[1 - i], scena: this.scena, fx: this.fx, o: [0, 0], f: [s, 0], lato: s, colore: A.colore, suona() {}, scossa() {}, flash() {} }); f.fine();
      for (const n of new Set([...f.gesti.map(g => g[5]), f.ultima[3]])) if (n && !A.visi[n]) this.r.initTexture(A.viso(n)); for (const b of f.B) if (b.dice) this.r.initTexture(this.fx.scrivi(b.dice, b.fin ? '#ff5a3c' : b.dc || '#ffc629', 1)); } catch (e) { this.guasto('provino ' + A.id, e); } });
  }
  /* Un programma grafico buttato via va ricompilato la volta dopo, e su un telefono è uno scatto proprio mentre arriva il colpo. Quelli già fatti restano;
     per ogni materiale diverso se ne tiene anche uno vuoto da parte, perché la libreria riconosce i programmi finché qualcuno usa lo stesso codice. */
  tieni() {
    const L = this.r.info.programs; if (L === this.lista && L.length === this.quanti) return; if (L !== this.lista) { this.lista = L; this.codici = new Set(); }
    for (const p of L) if (!p.tenuto) { p.tenuto = true; p.usedTimes++; } const N = [];
    this.scena.traverse(o => { const m = o.material; if (m && m.isShaderMaterial && this.r.properties.has(m) && !this.codici.has(m.vertexShader + m.fragmentShader)) { this.codici.add(m.vertexShader + m.fragmentShader); N.push([o, m]); } });
    for (const [o, m] of N) { const u = m.uniforms; m.uniforms = {}; const k = m.clone(), c = o.clone(false); m.uniforms = u; c.material = k; this.r.compile(c, this.cam, this.scena); }
    this.quanti = L.length;
  }
  /* Il primo disegno di un materiale costa caro, perché il telefono lo deve preparare: scritte, scie e oggetti delle mosse speciali si provano qui, trasparenti, mentre c'è ancora la schermata di attesa. */
  scalda() {
    if (this.caldo === this.r.info.programs) return; this.caldo = this.r.info.programs; const g = new Pezzi().box(.01, .01, .01, 0, 0, 0, '#000000').geometria(), tx = disegno(4, 4, () => {}), G = new T.Group(), luce = { transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }; g.setAttribute('uv', new T.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    const M = [matChina(), new T.MeshBasicMaterial(luce), new T.MeshBasicMaterial({ ...luce, side: T.DoubleSide })]; for (const trasp of [0, 1]) for (const doppio of [0, 1]) M.push(matPezzi({ trasp, doppio, alfa: 0 }), matTela(tx, { trasp, doppio, alfa: 0 }));
    for (const m of M) G.add(new T.Mesh(g, m)); { const n = new T.InstancedMesh(g, new T.MeshBasicMaterial(luce), 1); n.setMatrixAt(0, new T.Matrix4()); G.add(n); } // lo scheletro luminoso di Francesco è fatto di tanti pezzi uguali
    G.add(new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, opacity: 0, depthTest: false, depthWrite: false })), new Velo('#ffffff').m); G.children.forEach(o => { o.frustumCulled = false; }); G.position.y = -30;
    this.scena.add(G); this.fx.prova(true); this.r.render(this.scena, this.cam); this.tieni(); this.fx.prova(false); this.scena.remove(G); G.children.forEach(o => { o.material.dispose(); if (o.isInstancedMesh) o.dispose(); }); g.dispose(); tx.dispose();
  }
  /* il pubblico arriva uno alla volta per non bloccare il telefono */
  unSpettatore() { const x = this.coda && this.coda.shift(); if (x) this.pubb.aggiungi(x[0], inPosa(PER[x[0]], [.042, .036, .030][this.opz.grafica] ?? .036, this.pubb.k, x[1])); return !!x; }
  smonta() { if (this.fur) { this.fur.fine(); this.fur = null; } this.fx.pulisci(); this.fig.forEach(f => f && f.smonta()); this.fig = [null, null]; if (this.pubb) this.pubb.smonta(); this.pubb = null; if (this.ar) { this.scena.remove(this.ar.gruppo); this.ar.smonta(); this.ar = null; } for (const k in this.prop) { this.prop[k].removeFromParent(); delete this.prop[k]; } this.coda = []; }

  /* eventi della simulazione, ognuno una volta sola anche se l'online riavvolge */
  eventi(S, ev) { for (const e of ev) this.evq.push(e); }
  risolvi(S) { for (const e of this.evq.splice(0)) try { this.effetto(S, e); } catch (x) { this.guasto('effetto ' + e[0], x); } }
  effetto(S, e) {
    {
      const k = e[0] + (e[1] ?? '') + (e[0] === 'colpo' ? e[7] || '' : ''), u = this.visti.get(k); if (u !== undefined && abs(S.f - u) < 7 && e[0] !== 'tic') return; this.visti.set(k, S.f); const F = this.fig, [t, a, b, c, d, f, g, h] = e;
      switch (t) {
        case 'colpo': { const v = F[a], at = F[f]; if (!v || !at) break; if (h && h.startsWith('furia_') && this.fur) { v.mc.uniforms.lampo.value.set(1, 1, 1, .35); this.lampi = 4; this.ecc = 1; break; } const P = this.punto(S, f, a, g, h), forza = b, q = S.p[a], dir = [S.p[f].fx, S.p[f].fz]; this.fx.colpo(P, forza, d ? '#ff4a3a' : at.colore, dir); v.mc.uniforms.lampo.value.set(1, 1, 1, forza === 'forte' ? .5 : .32); this.lampi = 4; this.trema = max(this.trema, { leggero: .010, medio: .022, forte: .055 }[forza]); if (forza !== 'leggero' && this.opz.scritte !== false && (forza === 'forte' || random() < .35)) { const L = SUOI[at.id] && random() < .45 ? SUOI[at.id] : VERSI[forza]; this.scritta(S, a, L[random() * L.length | 0], [P[0] + (random() - .5) * .3, P[1], P[2]], .45, d ? '#ff5a3c' : '#ffc629', forza === 'forte' ? .95 : .6); } if (forza !== 'leggero') this.fx.sudore(P); this.suona(forza, h && MOSSE[h] ? /^(c|m)/.test('') : 0); this.ecc = max(this.ecc, forza === 'forte' ? .9 : .6); if (q.hp > 0 && forza === 'forte') this.suona('pubblico', .4); break; }
        case 'parata': { const P = this.punto(S, d, a, b === 'pb' ? .6 : 1.35); this.fx.parata(P); this.scritta(S, a, 'PARATA', P, .38, '#8fd4ff', .5, 22); this.trema = max(this.trema, .006); this.suona('parata'); break; }
        case 'perfetta': { const P = F[a].mondo('petto', .35); this.fx.parata(P); this.fx.p(C.raggi, P, [0, 0, 0], 22, .3, 1.9, '#8ff0ff'); this.fx.p(C.anello, P, [0, 0, 0], 20, .2, 1.5, '#ffffff', { rot: 0 }); this.scritta(S, a, c ? 'PARRY!' : 'PERFETTA!', P, .55, c ? '#5fe08a' : '#8ff0ff', c ? 1.6 : 1.15, c ? 60 : 44); if (c) { this.fx.p(C.raggi, P, [0, 0, 0], 34, .5, 3.4, '#5fe08a'); this.lampo(.4); } this.suona('contro'); this.trema = .04; this.ecc = max(this.ecc, .8); F[a].mc.uniforms.lampo.value.set(.6, .95, 1, .45); this.lampi = 5; break; }
        case 'accende': { const P = F[a].mondo('petto'); this.suona('furia'); this.fx.p(C.raggi, P, [0, 0, 0], 30, .5, 2.6, '#ff6a2a'); this.fx.p(C.anello, P, [0, 0, 0], 26, .3, 2.2, '#ffc629', { rot: 0 }); this.fx.polvere(F[a].pos, 12, 1.4); this.trema = .05; this.ecc = 1; break; }
        case 'parry': { this.suona('vento'); const P = F[a].mondo('petto', .3); this.fx.p(C.scudo, P, [0, 0, 0], 16, .2, .7, '#5fe08a', { rot: 0 }); break; }
        case 'corazza': { const P = F[a].mondo('petto', .1); this.fx.p(C.scudo, P, [0, 0, 0], 16, .3, .8, '#ffb03a', { rot: 0 }); this.suona('parata'); break; }
        case 'contro': { const P = F[a].mondo('petto', .2); this.fx.p(C.raggi, P, [0, 0, 0], 20, .3, 1.5, F[a].colore); this.scritta(S, a, { francesco: 'PREVISTO!', robi: 'OSSERVATO!' }[F[a].id] || 'LETTO!', P, .6, F[a].colore, 1.1, 40); this.suona('contro'); this.trema = .04; break; }
        case 'mossa': { const m = MOSSE[b]; if (!m) break; if (!m.furia) this.suona(m.d >= 18 ? 'vento2' : 'vento'); break; }
        case 'lancio': this.suona('lancio'); break;
        case 'cade': this.fx.polvere(F[a].pos, b ? 12 : 7, b ? 1.3 : 1); this.trema = max(this.trema, .02); this.suona('caduta'); break;
        case 'muro': this.fx.polvere(F[a].pos, 10, 1.2); this.fx.p(C.raggi, F[a].mondo('petto'), [0, 0, 0], 16, .3, 1.6, '#ffffff'); this.trema = .07; this.scos = 1; this.suona('muro'); break;
        case 'scatto': case 'passo': this.fx.polvere(F[a].pos, 3, .7); this.suona('passo'); break; case 'salto': case 'rialza': case 'capriola': this.suona('vento'); break; case 'afferra': this.suona('presa'); break;
        case 'noia': { const P = F[a].mondo('testa', .3); this.scritta(S, a, 'PREVEDIBILE', P, .28, '#cfc6d8', .62, 30); break; }
        case 'sfonda': { const P = F[a].mondo('petto', .15); this.scritta(S, a, 'SFONDATA!', P, .5, '#ff5a3c', 1.0, 40); this.suona('muro'); break; }
        case 'libera': { const P = F[a].mondo('petto', .1); this.fx.parata(P); this.scritta(S, a, 'LIBERO!', P, .5, '#8fd4ff', .9); this.suona('parata'); break; }
        case 'ko': this.suona('ko'); this.ecc = 1.2; this.trema = .08; this.scos = 1; this.lampo(.7); this.suona('pubblico', 1); break; case 'tempo': this.suona('gong'); break; case 'vince': this.suona('pubblico', .8); this.ecc = 1; if (a < 3 && F[a - 1]) this.festa = 40; break; case 'attimo': this.suona('attimo'); break;
      }
    }
  }
  /* Una scritta grande su chi l'ha meritata: sopra la testa, e sempre tutta dentro lo schermo. A schermo largo lì sopra ci sono le barre: allora va alle sue spalle, dove c'è posto */
  scritta(S, i, txt, P, su, colore, s = 1, vita = 34) {
    const cam = this.cam, x = new T.Vector3(P[0], P[1] + su, P[2]), alta = cam.position.distanceTo(x) * tan(cam.fov * PI / 360), hx = s * .48 / (alta * cam.aspect), hy = s * .22 / alta, lim = 1 - 2 * min(.32, (cam.aspect > 1.2 ? 80 : 104) / this.h) - hy, v = x.clone().project(cam);
    if (v.y > lim) { if (cam.aspect > 1.2) { const q = S.p[i], d = .30 + s * .42; v.x = new T.Vector3(P[0] - q.fx * d, P[1], P[2] - q.fz * d).project(cam).x; } v.y = lim; } const m = max(0, .99 - hx * (s > 1 ? 1.5 : 1)); /* appena nasce è più grande */ v.x = max(-m, min(m, v.x)); v.unproject(cam); this.fx.parola(txt, [v.x, v.y, v.z], colore, s, vita);
  }
  punto(S, a, d, alt, mv) { const A = this.fig[a], D = this.fig[d], m = MOSSE[mv]; let p; if (m && ARTO[m.an] && !m.px) p = A.mondo(A.ossoVero(ARTO[m.an]), .06); if (m && m.lv === 'p') return D.mondo('petto', .1); const q = [D.pos[0], D.pos[1] + (alt || 1.1), D.pos[2]]; if (!p) return [q[0] - S.p[a].fx * .18, q[1], q[2] - S.p[a].fz * .18]; return [p[0] * .5 + (q[0] - S.p[a].fx * .14) * .5, S.p[d].st === 'v' ? p[1] * .45 + D.mondo('petto', 0)[1] * .55 : p[1], p[2] * .5 + (q[2] - S.p[a].fz * .14) * .5]; }

  /** Un fotogramma. passi: passi di gioco fatti (0 nel fermo immagine dei colpi) · alfa: a che punto si è tra il passo prima e l'ultimo (1 = ultimo)
      nuovo: falso quando non c'è stato nessun passo e si disegna solo una via di mezzo · corso: quanto tempo di gioco è passato */
  mostra(S, passi = 1, dt = 1 / 60, alfa = 1, nuovo = true, corso = 1) {
    const [p, q] = S.p, F = this.fig; if (!F[0]) return; this.t += dt; if (this.lampi > 0) { this.lampi -= dt * 60; if (this.lampi <= 0) F.forEach(f => { if (!this.fur || this.fur.id !== 'kekka') f.mc.uniforms.lampo.value.w = 0; }); }
    if (nuovo) this.passo(S, passi, dt); this.fx.agg(S.hs > 0 ? corso * .25 : corso); this.ar.agg(this.t, this.scos); this.pubb.agg(this.t, this.ecc); this.disegna(this.fur ? 1 : alfa);
  }
  /* le vie di mezzo: figure, oggetti in mano e telecamera a metà strada tra due passi. Servono agli schermi veloci e al rallentatore */
  disegna(alfa) {
    for (const f of this.fig) f.tra(alfa); for (const k in this.prop) { const o = this.prop[k], u = o.userData; if (o.visible && u.b) { o.position.lerpVectors(u.a.p, u.b.p, alfa); o.quaternion.slerpQuaternions(u.a.q, u.b.q, alfa); } }
    const m = (a, b) => a + (b - a) * alfa, A = this.camA || this.camB, B = this.camB, s = this.trema * (this.opz.scosse === false ? 0 : 1), z = () => (random() - .5) * s; this.cam.position.set(m(A[0], B[0]) + z(), max(.12, m(A[1], B[1]) + z()), m(A[2], B[2]) + z()); this.cam.lookAt(m(A[3], B[3]), m(A[4], B[4]), m(A[5], B[5])); const f = m(A[6], B[6]); if (abs(this.cam.fov - f) > .01) { this.cam.fov = f; this.cam.updateProjectionMatrix(); }
    this.r.render(this.scena, this.cam); this.tieni();
  }
  passo(S, passi, dt) {
    const [p, q] = S.p, F = this.fig; this.t0 = (this.t0 || 0) + 1;
    // furia in corso
    /* se la scena di una mossa speciale ha un guasto si fa senza: lo scontro non si deve fermare per questo */
    const ia = p.st === 'su' ? 0 : q.st === 'su' ? 1 : -1; if (ia < 0) this.senza = false; const guasta = e => { this.guasto('scena ' + S.p[ia].id, e); this.senza = true; const f = this.fur; this.fur = null; if (f) try { f.fine(); } catch (x) { /* resta quel che resta */ } };
    if (ia >= 0 && !this.fur && !this.senza) try { const a = S.p[ia], d = S.p[1 - ia]; this.fur = new FuriaRegia(a.id, { figA: F[ia], figD: F[1 - ia], scena: this.scena, fx: this.fx, o: [a.x, a.z], f: [a.fx, a.fz], lato: ia === 0 ? 1 : -1, colore: F[ia].colore, suona: this.suona, scossa: v => { this.trema = max(this.trema, v); }, flash: this.lampo }); this.furT = 0; } catch (e) { guasta(e); } if (this.fur && ia < 0) { this.fur.fine(); this.fur = null; this.taglia = true; }
    if (this.fur) try { const a = S.p[ia], d = S.p[1 - ia], fu = this.fur; fu.asp = this.cam.aspect; fu.posto(a); fu.agg(a.t); const oa = fu.offA(a.t), od = fu.posD(d.t), W1 = fu.W(oa[0], 0, oa[2]), W2 = fu.W(od[0], 0, fu.r + od[2]); const A = { ...a, x: W1[0], z: W1[2] }; if (oa[3]) { const g = atan2(a.fx, a.fz) + oa[3]; A.fx = sin(g); A.fz = cos(g); F[ia].rot = g; } this.segui(F[ia], A, d, S, passi); const D = { ...d, x: W2[0], z: W2[2] }; if (od[3]) { const g = atan2(d.fx, d.fz) + od[3]; D.fx = sin(g); D.fz = cos(g); F[1 - ia].rot = g; } this.segui(F[1 - ia], D, a, S, passi); fu.dopo(a.t); } catch (e) { guasta(e); }
    if (!this.fur) { this.segui(F[0], p, q, S, passi); this.segui(F[1], q, p, S, passi); }
    this.risolvi(S);
    /* mentre il tempo è fermo l'energia si raccoglie addosso a chi ha acceso la mossa speciale */
    if (S.hs > 0 && S.hs % 8 === 4) S.p.forEach((s, i) => { if (s.st !== 'm' || s.t || !MOSSE[s.mv]?.furia) return; const P = F[i].mondo('petto', .1); this.fx.p(C.anello, P, [0, 0, 0], 5, 1.7, .25, S.hs % 16 === 4 ? '#ffc629' : '#ff5a2a', { rot: 0, al: .8 }); });
    // scie e aure
    for (let i = 0; i < 2; i++) { const f = F[i], s = S.p[i]; let viva = false, a, b; if (f.ossaScia && !this.fur) { const n = f.ossoVero(f.ossaScia); a = f.mondo(n, .10); b = f.mondo(n.startsWith('man') ? 'ava' + n.slice(-1) : n.startsWith('pie') ? 'sti' + n.slice(-1) : n === 'testa' ? 'petto' : 'petto'); b = [b[0] * .6 + a[0] * .4, b[1] * .6 + a[1] * .4, b[2] * .6 + a[2] * .4]; viva = true; } if (passi > 0 || !viva) this.fx.scia(i, a, b, MOSSE[s.mv]?.st ? f.colore : '#ffffff', viva);
      const fu = pronta(s) && !this.fur, u = f.mc.uniforms.aura.value; if (s.st === 'm' && MOSSE[s.mv]?.furia) u.set(1, .35, .08, .95); else if (s.st === 'm' && MOSSE[s.mv]?.cm && s.t < 22) u.set(.5, .9, 1, .9); else if (s.st === 'py' && (s.py || s.t <= 15)) u.set(.4, 1, .6, .95); else if (s.arm && s.st === 'm') u.set(1, .7, .2, .8); else if (fu) { u.set(1, .30, .10, .42 + .22 * sin(this.t * 7)); if (random() < .22 * passi) this.fx.p(C.fumo, f.mondo('petto').map((v, k) => v + (random() - .5) * (k === 1 ? .9 : .4)), [0, .022, 0], 26, .16, .05, '#ff5a2a', { add: .95 }); } else if (!this.fur) u.w = 0;
      this.oggettoInMano(i, s, f); this.onda(i, s, f, S); if (f.J.fumo && passi > 0 && f.gruppo.visible) this.fumo(s, f); }
    if (this.festa > 0) { this.festa -= passi; if (this.festa % 10 < 1 && S.esito < 3) { const f = F[S.esito - 1]; this.fx.coriandoli([f.pos[0], 2.6, f.pos[2]], 14); } }
    this.scos *= .94; this.ecc += ((S.fase === 'ko' || S.fase === 'fr' ? 1 : .35) - this.ecc) * .012; this.telecamera(S, max(1, passi)); F.forEach(f => f.scatta());
  }
  segui(f, a, b, S, passi) { const s = f.spec && a.st === 'in' ? { ...a, t: a.t - 114 } : a; f.segui(s, b, S, passi, this.fur, this.fig[f.spec ? 0 : 1]); }
  /* scopa, vassoio, borsa, libro, guantone a molla durante le mosse firmate; e il telefono di Francesco, quando vince */
  oggettoInMano(i, s, f) {
    const m = s.st === 'm' && MOSSE[s.mv], n = m ? m.prop : s.st === 'vi' && f.id === 'francesco' && s.t > 16 && 'telefono', k = i + (n || ''); for (const q in this.prop) if (+q[0] === i) this.prop[q].visible = false; if (!n) return; let o = this.prop[k];
    if (!o) { const P = new Pezzi(); if (n === 'scopa') { P.cil(.018, .018, 1.4, 0, .35, 0, '#3f8fc4', { lati: 7 }); for (let j = 0; j < 12; j++) P.cil(.02, .03, .32, cos(j * .52) * .09, 1.15, sin(j * .52) * .09, j % 3 ? '#f1ede2' : '#cfe3ee', { lati: 5, rz: -cos(j * .52) * .4, rx: sin(j * .52) * .4 }); } if (n === 'vassoio') P.cil(.25, .25, .025, 0, .22, 0, '#d8dee8', { lati: 24, rx: PI / 2 }); if (n === 'borsa') P.box(.34, .26, .12, 0, .32, 0, '#ff6ab0').box(.35, .09, .13, 0, .41, 0, '#e0457b').toro(.11, .014, 0, .18, 0, '#ffd34d'); if (n === 'libro') P.box(.26, .34, .07, 0, .16, 0, '#2f6f9a').box(.24, .32, .05, .015, .16, .012, '#f6f0e0'); if (n === 'telefono') P.box(.088, .180, .014, 0, .055, 0, '#8d8a82').box(.036, .058, .006, -.020, .110, .009, '#6f6c66').cil(.012, .012, .008, -.020, .122, .012, '#17151b', { rx: PI / 2 }).cil(.012, .012, .008, -.020, .098, .012, '#17151b', { rx: PI / 2 });
      if (n === 'molla') { const G = new Pezzi(), L = []; for (let j = 0; j <= 84; j++) L.push([cos(j * .524) * .042, j / 84, sin(j * .524) * .042]); P.tubo(L, .0095, '#c9d2de', { n: 150 }); G.cil(.052, .060, .07, 0, .02, 0, '#f6f1e6').sfe(.098, 0, .125, 0, '#e0343c', { s: [1, 1.12, .95], lati: 18 }).sfe(.040, .072, .085, .045, '#e0343c', { s: [1, 1.5, 1], lati: 12 }); o = new T.Group(); o.add(P.maglia({ china: .5, sempre: 1 }), G.maglia({ china: 1, sempre: 1 })); } else o = P.maglia({ china: 1, sempre: 1 }); this.prop[k] = o; this.scena.add(o); }
    const prima = o.userData.ut ?? 1e9, ora = t => prima < t && s.t >= t; o.userData.ut = s.t; // ora(t): vero una volta sola, quando si passa quel fotogramma
    if (n === 'molla') { const u = s.t < m.s - 3 ? 0 : s.t < m.s ? (s.t - m.s + 3) / 3 : max(0, 1 - max(0, s.t - m.s - m.a) / 15), l = .02 + .66 * u + (s.t > m.s ? sin((s.t - m.s) * 1.1) * .05 * u : 0); o.children[0].scale.y = l; o.children[1].position.y = l; if (ora(m.s - 3)) this.suona('molla'); }
    if (n === 'telefono' && ora(72)) { this.suona('scatto'); this.lampo(.3); this.fx.p(C.raggi, f.mondo(f.ossoVero('manR'), .08), [0, 0, 0], 12, .1, .7, '#ffffff'); }
    const arto = ARTO[m.an] || 'manR', os = f.ossoVero(arto.startsWith('man') ? arto : 'manR'), a = f.mondo(os, .03), b = f.mondo(os, .25), d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
    // la scopa spazza davvero per terra, verso le gambe dell'altro; vassoio, borsa e libro mostrano la faccia a chi guarda
    if (n === 'scopa') { const u = cl((s.t - m.s + 9) / 16), la = (1 - 2 * li(u)) * .55 * (i ? -1 : 1), gi = li(cl((s.t - m.s + 14) / 8)) * (1 - li(cl((s.t - m.s - m.a - 6) / 10))), p = new T.Vector3(s.x + s.fx * .95 - s.fz * la - a[0], .10 - a[1], s.z + s.fz * .95 + s.fx * la - a[2]).normalize(); d.lerp(p, gi).normalize(); }
    if (n === 'telefono') d.lerp(new T.Vector3(0, 1, 0), .92).normalize();
    const z = this.cam.position.clone().sub(new T.Vector3(...a)); z.addScaledVector(d, -z.dot(d)).normalize(); const giro = new T.Matrix4().makeBasis(new T.Vector3().crossVectors(d, z), d, z); const u = o.userData, B = { p: new T.Vector3(...a), q: new T.Quaternion().setFromRotationMatrix(giro) }; u.a = u.t === this.t0 ? u.b : B; u.b = B; u.t = this.t0 + 1; o.position.copy(B.p); o.quaternion.copy(B.q); o.visible = true;
  }
  /* chi fuma: un filo sottile dalla punta della sigaretta (lo stick non ne fa) e, dopo il tiro, una nuvoletta dalla bocca */
  fumo(s, f) {
    const F = f.J.fumo, t = s.st === 'in' ? s.t - (f.spec ? 114 : 0) : s.st === 'vi' ? s.t : -1, z = () => random() - .5;
    if (F.testa && this.t0 % 5 === 0) this.fx.p(C.fumo, f.fuori('ogg' + f.lato, F['fine' + f.lato]), [z() * .003, .007 + random() * .003, z() * .003], 46, .010, .080, '#d9d4de', { add: 0, al: .36, fr: .985, vr: .01 });
    if (t > 62 && t < 86) this.fx.p(C.fumo, f.fuori('testa', F.bocca), [s.fx * .026 + z() * .008, .004 + z() * .006, s.fz * .026 + z() * .008], 46, .022, .20, F.testa ? '#dcd8e2' : '#f2f0f6', { add: 0, al: .30, fr: .955, vr: .02 });
  }
  /* mosse a distanza: palla, voce, risata */
  onda(i, s, f, S) { const m = s.st === 'm' && MOSSE[s.mv]; if (m && m.an === 'mulinello' && s.t < m.s + 8 && this.t0 % 3 === 0) { const a = f.mondo('manL'), b = f.mondo('manR'), t = min(1, s.t / m.s); this.fx.p(C.anello, [(a[0] + b[0]) / 2 + s.fx * .1, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 + s.fz * .1], [s.fx * .02, 0, s.fz * .02], 14, .10 + .10 * t, .24 + .32 * t, '#a9c4ff', { rot: 0, al: .8 }); } if (!m || !m.px || s.t < m.s || s.hit) return; const d = 1.1 + (s.t - m.s) * m.px; if (s.t >= m.s + m.a) return; const y = f.id === 'ciro' ? 1.3 : 1.45, x = [s.x + s.fx * d, y, s.z + s.fz * d]; if (f.id === 'ciro' || f.id === 'matteo') { this.fx.p(C.luce, x, [0, 0, 0], 10, .26, .05, f.colore); this.fx.p(C.fumo, x, [0, 0, 0], 3, .14, .14, '#ffffff', { add: 0 }); } else if (f.id === 'gianni') { if (s.t % 4 === 0) this.fx.p(C.risata, x, [s.fx * .02, .004, s.fz * .02], 16, .16, .28, '#ffd23a', { add: 0, rot: (random() - .5) * .6 }); } else if (f.id === 'robi') { this.fx.p(C.cuore, x, [0, 0, 0], 4, .19, .17, '#ff5fa2', { add: 0, rot: .16 * sin(s.t * .9) }); if (s.t % 3 === 0) this.fx.p(C.cuore, [x[0] - s.fx * .2, y + (random() - .5) * .16, x[2] - s.fz * .2], [0, .006, 0], 20, .07, .025, s.t % 2 ? '#c9a2ff' : '#ffd0e4', { add: 0, rot: (random() - .5) * .8 }); } else if (f.id === 'kekka') this.fx.p(C.scheggia, x, [s.fx * .05, 0, s.fz * .05], 8, .3, .1, '#c8ff6a', { rot: 0, st: 2 }); else if (s.t % 3 === 0) this.fx.p(C.anello, x, [s.fx * .03, 0, s.fz * .03], 14, .10, .42, f.colore, { rot: 0 }); }

  telecamera(S, k) { // k: passi trascorsi
    const [p, q] = S.p, A = this.fig[0].pos, B = this.fig[1].pos, asp = this.cam.aspect; let P, L, f = 36, dur = false; const mid = [(A[0] + B[0]) / 2, 0, (A[2] + B[2]) / 2]; let dx = q.x - p.x, dz = q.z - p.z; const n = hypot(dx, dz) || 1; if (n > .25 && !['pr', 'sp'].includes(p.st) && !this.fur) { const a = atan2(dz, dx); let d = a - this.ang; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; this.ang += this.taglia ? d : d * (1 - .90 ** k); } const ux = cos(this.ang), uz = sin(this.ang), lato = d => [-uz * d, ux * d];
    const base = () => { const D = hypot(B[0] - A[0], B[2] - A[2]), alto = max(A[1], B[1], ...this.fig.map(g => (g.mondo('testa')[1] - 1.72) * .8)), fv = 36 * PI / 180, meta = D / 2 + (asp < 1 ? .55 : .95), fh = 2 * Math.atan(tan(fv / 2) * asp), dist = max(3.45 + max(0, D - 1.9) * .55, meta / tan(fh / 2)) + alto * .7, s = lato(dist), y = asp < 1 ? 1.0 : .98; return [[mid[0] + s[0], 1.22 + alto * .25 + dist * .03, mid[2] + s[1]], [mid[0], y + alto * .45, mid[2]], 36]; };
    const primo = (i, d, lat, y0, y1, fov) => { const f0 = this.fig[i], s = S.p[i], h = f0.J.C[1], sg = i ? -1 : 1, Lx = s.fz * -sg * -1, Lz = s.fx * -sg; const cx = -uz, cz = ux; return [[f0.pos[0] + s.fx * d + cx * lat, h + y0, f0.pos[2] + s.fz * d + cz * lat], [f0.pos[0], h + y1, f0.pos[2]], fov]; };
    if (this.fur) { const c = this.fur.cam(S.p[p.st === 'su' ? 0 : 1].t); [P, L, f] = [c.p, c.l, c.f]; if (asp < 1.2) { const e = 1.2 / asp * .82; P = P.map((v, i) => L[i] + (v - L[i]) * max(1, e)); } else if (c.alza) { const k = c.alza * min(.085, 33 / this.h) * 2 * tan(f * PI / 360) * hypot(P[0] - L[0], P[1] - L[1], P[2] - L[2]); P = [P[0], P[1] + k, P[2]]; L = [L[0], L[1] + k, L[2]]; } /* a schermo largo le barre coprono la parte alta: la ripresa si alza di quel tanto, e le teste restano in vista */ dur = true; }
    else if (S.fase === 'intro') { const i = S.ft < 114 ? 0 : 1, u = li(cl((S.ft - i * 114) / 114)); const la = this.fig[i].entrata() === 'kata' ? .95 : 0; /* il kata si vede da più lontano */ [P, L, f] = primo(i, 1.5 - u * .35 + la, .95 + u * .5 + la * .9, -.10 + u * .06 - la * .25, -.14 + u * .06 - la * .42, 30); dur = true; if (asp < 1) f += 10; }
    else if (S.fase === 'fr' && S.esito < 3 && S.p[S.esito - 1].st === 'vi') { const u = li(cl(S.ft / 150)); [P, L, f] = primo(S.esito - 1, 1.9 - u * .5, 1.5 - u * .6, -.35 + u * .1, -.35 + u * .15, 34); dur = S.ft < 3; if (asp < 1) f += 10; }
    else if (S.fase === 'ko') { [P, L, f] = base(); const u = li(cl(S.ft / 50)); const s = lato(1), d0 = [P[0] - mid[0], P[2] - mid[2]], a = u * .5; const c = cos(a), z = sin(a); P = [mid[0] + (d0[0] * c - d0[1] * z) * (1 - u * .12), P[1] - u * .40, mid[2] + (d0[0] * z + d0[1] * c) * (1 - u * .12)]; L = [L[0], L[1] - u * .22, L[2]]; }
    else { [P, L, f] = base(); if (this.lezione && asp < 1) { P[1] += .21; L[1] += .21; } /* nel tutorial in verticale la spiegazione sta in alto: le teste scendono sotto */ if (p.st === 'pr' || q.st === 'pr') { P = P.map((v, i) => L[i] + (v - L[i]) * .84); } if (S.clash && S.sl > 0) { P = P.map((v, i) => L[i] + (v - L[i]) * .72); f = 32; } }
    const secco = this.taglia, v = secco || dur ? 1 : 1 - (S.fase === 'fr' ? .88 : .86) ** k; for (let i = 0; i < 3; i++) { this.cp[i] += (P[i] - this.cp[i]) * v; this.cl[i] += (L[i] - this.cl[i]) * v; } this.cf += (f - this.cf) * v; this.taglia = false;
    this.trema *= .86 ** k; const ora = [...this.cp, ...this.cl, this.cf], prima = this.camB; this.camA = secco || !prima || hypot(prima[0] - ora[0], prima[1] - ora[1], prima[2] - ora[2]) > .8 ? ora : prima; this.camB = ora;
    const dc = hypot(this.cp[0] - this.cl[0], this.cp[2] - this.cl[2]); TAGLIO.value = this.fur ? 0 : max(0, dc - .95); if (this.fur) TAGLIO.value = max(0, dc - 1.6);
    this.fig.forEach(g => { if (g) g.ko.uniforms.spess.value = S.fase === 'intro' ? .8 : 1; });
  }
  /* se il telefono arranca, abbassa la risoluzione un po' alla volta */
  misura(ms) { // i singoli scatti non contano; la nitidezza cala poco alla volta e, se il telefono ce la fa, risale
    if (ms > 90) { this.lenti = 0; return; } this.media = (this.media || 16) * .95 + ms * .05; if (++this.lenti < 120) return; this.lenti = 0;
    // se abbassarla non cambia niente (risparmio energetico: lo schermo è bloccato a 30) si rimette com'era e non si tocca più
    const p = this.prova; if (p) { if (this.media < p.media * .93) this.prova = null; else if (++p.n >= 2) { this.scala = p.scala; this.prova = null; this.fissa = true; this.ridimensiona(); } } if (this.fissa) return;
    if (this.media > 25 && this.scala > .5) { this.prova ||= { media: this.media, scala: this.scala, n: 0 }; this.scala *= .86; this.cali = (this.cali || 0) + 1; this.calma = 0; this.ridimensiona(); } else if (this.media < 18.5 && this.scala < 1 && ++this.calma > 3 * (this.cali || 1)) { this.scala = min(1, this.scala * 1.08); this.calma = 0; this.ridimensiona(); }
  }
}
export { ARENE, PER };
