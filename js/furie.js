// Il motore delle mosse speciali: distanze, voli, rimbalzi, inquadrature. Le scene stanno in scene.js, tempi e danni in mosse.js (uguali per tutti: stessa durata, stesso danno).
// Spazio locale: chi attacca parte dall'origine e guarda +z, l'avversario è davanti, la telecamera sta dal lato x negativo.
import * as T from '../lib/three.module.min.js';
import { Pezzi, matTela, tela } from './pezzi.js';
import { O } from './corpo.js';
import { F } from './scene.js';
import { Scheletro } from './posa.js';
import { leggi } from './anim.js';
import { MOSSE } from './mosse.js';
import { C } from './effetti.js';
const { sin, cos, PI, min, max, abs, random, sqrt, exp } = Math, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, li = t => t * t * (3 - 2 * t), tra = (t, a, b) => cl((t - a) / (b - a)), INK = '#1a1018', GR = .0045;
const mx = (a, b, t) => a + (b - a) * t;
const TOCCO = { testata: 'testa', spallata: 'braL', mazzata: 'manR', gomito: 'avaR', ginocchio: 'stiR', ginocchioVolo: 'stiR' };
const ARTI = { jab: 'manL', diretto: 'manR', gancio: 'manL', gancioD: 'manR', montante: 'manR', montanteS: 'manL', palmi: 'manR', girato: 'manR', martello: 'manR', corpo: 'manR', pugnoBasso: 'manL', ventaglio: 'manL', frontale: 'pieL', frontaleD: 'pieR', medio: 'pieR', alto: 'pieR', basso: 'pieR', stinco: 'pieL', spazzata: 'pieR', tallone: 'pieR', laterale: 'pieL', dietro: 'pieR', salto: 'pieR', capovolta: 'pieL', schiaccia: 'manR', scivolata: 'pieL', afferra: 'manR', ...TOCCO };

/* velo: scurisce l'arena dietro ai due, con linee di velocità del colore di chi attacca. Si disegna dopo l'arena e prima dei lottatori */
export class Velo {
  constructor(colore) {
    this.u = { buio: { value: 0 }, linee: { value: 0 }, lampo: { value: 0 }, t: { value: 0 }, col: { value: new T.Color(colore) }, asp: { value: 1 }, cen: { value: new T.Vector2(0, 0) }, iri: { value: 0 } }; // iri: ogni linea ha il suo colore dell'arcobaleno
    this.m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: this.u, depthTest: false, depthWrite: false, transparent: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.SrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
      vertexShader: 'varying vec2 v; void main(){ v=position.xy; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: `precision highp float; varying vec2 v; uniform float buio,linee,lampo,t,asp,iri; uniform vec3 col; uniform vec2 cen;
        float h(float n){ return fract(sin(n*91.7)*4375.85); }
        vec3 tinta(float x){ return clamp(abs(fract(x+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.); }
        void main(){ vec2 q=(v-cen)*vec2(max(asp,1.),max(1./asp,1.)); float r=length(q), a=atan(q.y,q.x)*15.9155, i=floor(a), f=fract(a), s=floor(t*.4); float n=h(i+s*13.), w=smoothstep(0.,.35,f)*smoothstep(1.,.65,f); float l=step(.60,n)*w*smoothstep(.55+.5*h(i*3.+s),1.5,r);
          vec3 base=mix(vec3(.05,.03,.07),col,.20)*buio*(.55+.35*exp(-r*r*.9)); vec3 k=mix(col,tinta(h(i*7.+s)),iri); vec3 c=base+mix(k,vec3(1.),.35-.15*iri)*l*linee*.9; float al=1.-buio*.86; al*=1.-l*linee*.5; gl_FragColor=vec4(mix(c,mix(col,vec3(1.),.25),lampo),al*(1.-lampo)); }` }));
    this.m.frustumCulled = false; this.m.renderOrder = .5; }
}

const D_DEF = 210;
export class FuriaRegia {
  constructor(id, x) {
    Object.assign(this, x); this.id = id; const m = MOSSE['furia_' + id]; this.nome = m.n; this.D_ = m.furia.D || D_DEF; this.dn = m.furia.dn; this.r = m.furia.r; this.s = this.lato; this.FIN = this.dn[this.dn.length - 1][0];
    this.G = new T.Group(); this.G.position.set(this.o[0], 0, this.o[1]); this.G.rotation.y = Math.atan2(this.f[0], this.f[1]); this.scena.add(this.G); this.hA = this.figA.J.C[1]; this.hD = this.figD.J.C[1];
    this.fatti = new Set(); this.ev = {}; this.gesti = []; this.riprese = [[0, 'volto']]; this.forzeA = []; this.forzeD = []; this.agg_ = this.dopo_ = null; this.dettoFinale = null; this.ultima = ['m:fianchi', .2, .9, 'sorriso']; this.parole = {}; this.pietre = [];
    this.velo = new Velo(this.colore); this.scena.add(this.velo.m); this.crepa = this.carta(512, 512, g => crepe(g), 3, 3, { luce: 0 }); this.crepa.rotation.x = -PI / 2; this.onde = [0, 1].map(() => { const e = new T.Mesh(new T.RingGeometry(.80, 1, 56), new T.MeshBasicMaterial({ color: this.colore, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); e.rotation.x = -PI / 2; e.visible = false; this.G.add(e); return e; }); this.terra = null;
    this.B = this.dn.map(([t, d]) => ({ t, d })); try { (F[id] || F.sdif)(this); this.prepara(); this.dentro(); } catch (e) { this.fine(); throw e; } // non deve restare niente a metà nella scena
  }
  /* --------- copione --------- */
  mosse(L) { L.forEach((x, i) => { const [an, o = {}] = Array.isArray(x) ? x : [x]; Object.assign(this.B[i], { an: an === '-' ? '' : an, ...o }); }); }
  prepara() {
    const so = new Scheletro(this.figA.J), g = this.figA.g, n = this.D_ + 40, ul = this.B.length - 1; this.B.forEach((b, i) => { b.fin = i === ul; b.L = b.L || (b.fin ? 24 : 10); b.st = b.st ?? (b.fin ? 12 : 3); if (!b.an) return; so.risolvi(leggi('c', b.an, g, 1)); const v = so.o[O[ARTI[b.an]]], e = b.piu || 0; b.tz = v[2] + (ARTI[b.an].startsWith('man') ? .09 : ARTI[b.an].startsWith('pie') ? .07 : ARTI[b.an] === 'testa' ? .12 : ARTI[b.an].startsWith('ava') ? .05 : .10) + e; b.ty = v[1] + (ARTI[b.an] === 'testa' ? .10 : 0); });
    // chi subisce: spinte, voli, rimbalzi
    const TD = this.TD = []; let z = this.r, x = 0, y = 0, vy = 0, vz = 0, md = 'F', e0 = 0, k = 0, alto = false, rim = 0, giuF = 0, rot = 0, vr = 0, terra = false;
    for (let t = 0; t < n; t++) { const b = this.B.find(q => q.t === t), lento = t > this.FIN && !this.svelto ? mx(.34, 1, li(tra(t, this.FIN + 14, this.FIN + 34))) : 1;
      if (b) { k++; e0 = t; const re = b.re || (b.fin ? 'volo' : alto ? 'J' : b.an && b.ty < .55 ? 'B' : b.an && b.ty < this.hD - .28 ? 'M' : 'A'); giuF = 0; vr = b.vr || 0; if (!vr) rot = 0; terra = false;
        if (re === 'L' || re === 'X' || re === 'J') { vy = sqrt(2 * GR * max(.10, (b.su ?? (re === 'J' ? y + .16 : 1.1)) - y)); vz = b.sp ?? .010; md = re; alto = true; rim = 0; }
        else if (re === 'volo') { vy = b.vy ?? .080; vz = b.sp ?? .085; md = b.vite ? 'X' : 'K'; alto = true; rim = 0; }
        else if (re === 'schianto') { if (y > .35) { vy = -.34; vz = .012; md = 'J'; } else { vy = .058; vz = .012; md = 'J'; giuF = 1; } alto = true; rim = 0; }
        else { md = re; vz = (b.sp ?? .05 + b.d * .012) * .22; if (y > 0) y = 0; alto = false; } }
      const fo = this.forzeD.find(q => t >= q[0] && t < q[1]); let P = null;
      if (fo) { const r = fo[2](tra(t, fo[0], fo[1]), { x, y, z, t }, t); if (r.x !== undefined) x = r.x; if (r.y !== undefined) y = r.y; if (r.z !== undefined) z = r.z; if (r.rot !== undefined) rot = r.rot; if (r.vy !== undefined) vy = r.vy; if (r.vz !== undefined) vz = r.vz; if (r.md) { if (md !== r.md) e0 = t; md = r.md; } if (r.alto !== undefined) alto = r.alto; P = r.posa || null; }
      else if (alto) { const kk = b ? 0 : lento; y += vy * kk; vy -= GR * kk; z += vz * kk; vz *= .995; if (y <= 0 && vy < 0) { y = 0; if (!terra) { terra = true; if (k) this.cadute = [...(this.cadute || []), [t, z, -vy]]; } if (rim < 1 && -vy > .05) { rim++; vy = min(.085, -vy * .30); vz *= .5; md = 'R'; e0 = t; } else { alto = false; md = 'S'; e0 = t; vz = min(vz, .02); } } }
      else { z += vz * lento; vz *= .80; }
      if (vr) rot += vr * lento; const e = t - e0; let nome, u, giu = 0, nn = 3, viso = 'dolore';
      if (P) [nome, u, giu = 0, viso = 'dolore', nn = 4] = P;
      else switch (md) {
        case 'F': nome = 'barcolla'; u = .22 + .5 * tra(t, 0, this.B[0].t); viso = 'stupore'; nn = 5; break;
        case 'A': case 'M': case 'B': nome = md === 'A' ? 'colpitoA' : md === 'M' ? 'colpitoM' : 'colpitoB'; u = min(.62, .10 + e / 26); if (e > 24) { nome = 'barcolla'; u = min(.7, .25 + (e - 24) / 60); viso = 'stupore'; nn = 7; } else nn = 2; break;
        case 'L': case 'K': nome = 'vola'; u = md === 'K' ? min(1, .25 + e * (t > this.FIN ? .55 : 1) / 40) : cl((.104 - vy) / .22); giu = vy < .02 ? 1 - li(cl((y - .02) / .85)) : 0; if (md === 'K') giu = max(giu, li(cl(e / 30)) * (1 - li(cl((y - .02) / .85)))); nn = 3; break;
        case 'X': nome = 'avvita'; u = min(1, e / 34); giu = vy < .02 ? 1 - li(cl((y - .02) / .85)) : 0; break;
        case 'J': nome = 'colpitoV'; u = min(1, e / 26); giu = max(giuF * li(cl(e / 5)), 1 - li(cl((y - .02) / .85))) * (giuF ? 1 : li(cl(e / 8))); nn = 2; break;
        case 'R': nome = 'steso'; u = 0; giu = 0; nn = 3; break;
        case 'S': nome = 'steso'; u = min(1, e / 24); viso = 'ko'; nn = 3; break; }
      TD.push({ x, y, z, rot, nome, u, giu, viso, n: nn, k: md + k + nome }); }
    // chi attacca: va a prendersi la distanza giusta per ogni colpo
    const TA = this.TA = [], K = []; let zA = 0; this.B.forEach(b => { if (!b.an || b.fermo) return; const d = TD[max(0, b.t - 1)]; b.z = d.z - .13 - b.tz + (b.dz || 0); b.y = b.sa ? max(b.sa === 1 ? .12 : b.sa, d.y + .95 - b.ty) : 0; K.push(b); });
    for (let t = 0; t < n; t++) { let y2 = 0; const i = K.findIndex(b => b.t > t), a = i < 0 ? K[K.length - 1] : K[i - 1], b = i < 0 ? null : K[i]; if (b) { const t0 = max(a ? a.t + a.st : 0, b.t - b.L - (b.corsa || 3)), z0 = a ? a.z : 0; zA = mx(z0, b.z, li(tra(t, t0, b.t - 1))); } else zA = a ? a.z : 0; if (a && a.y) y2 = max(y2, a.y * (1 - li(tra(t, a.t + a.st, a.t + a.st + 16)))); if (b && b.y) y2 = max(y2, b.y * sin(tra(t, b.t - b.L * .7, b.t) * PI / 2)); let q = { x: 0, y: y2, z: zA }; const fo = this.forzeA.find(q => t >= q[0] && t < q[1]); if (fo) q = { ...q, ...fo[2](tra(t, fo[0], fo[1]), q, t) }; TA.push(q); }
  }
  /* se il volo finirebbe oltre il muro, tutta la scena arretra: lo stacco di camera all'inizio e alla fine non lo fa notare. */
  dentro() { const zM = max(...this.TD.map(d => d.z)) + .3, zm = min(0, ...this.TA.map(a => a.z)) - .3, [fx, fz] = this.f, L = 5.0; let k = 0; const fuori = q => { let e = 0; for (const z of [zM, zm]) { const x = this.o[0] + fx * (z - q), y = this.o[1] + fz * (z - q); e = max(e, abs(x) - L, abs(y) - L); } return e; }; let mig = fuori(0); for (let q = -3; q <= 6; q += .2) { const e = fuori(q); if (e < mig - .01) { mig = e; k = q; } } this.sh = mig < fuori(0) ? [-fx * k, -fz * k] : [0, 0]; }
  posto(a) { this.o = [a.x + this.sh[0], a.z + this.sh[1]]; this.G.position.set(this.o[0], 0, this.o[1]); }
  /* --------- pose --------- */
  posa(chi, t) {
    t = min(max(0, t | 0), this.D_); if (chi === 'D') { const d = this.TD[t]; return { tipo: 'm', nome: d.nome, u: d.u, viso: d.viso, k: d.k, y: d.y, n: d.n, giu: d.giu }; }
    const y = this.TA[t].y, ge = this.gesti.find(g => t >= g[0] && t < g[1]); if (ge) { const [t0, t1, an, u0, u1, viso, n = 5] = ge, [tipo, nome] = an.split(':'); return { tipo, nome, u: mx(u0, u1, tra(t, t0, t1)), viso: viso || 'deciso', k: 'g' + t0, y, n }; }
    const L = this.B.filter(b => b.an), i = L.findIndex(b => b.t > t), p = i < 0 ? L[L.length - 1] : L[i - 1], b = i < 0 ? null : L[i];
    if (b && t >= b.t - b.L) { const q = (t - b.t + b.L) / b.L; return { tipo: 'c', nome: b.an, u: b.fin ? (q < .74 ? li(q / .74) * .5 : .5 + (q - .74) / .26 * .5) : q, viso: q > .5 ? 'urlo' : b.viso || 'deciso', k: 'b' + b.t, y, n: b.fin ? 5 : 3 }; }
    if (p) { const e = t - p.t; if (!b && e > p.st + 13) { const [an, u0, u1, viso] = this.ultima, [tipo, nome] = an.split(':'); return { tipo, nome, u: mx(u0, u1, tra(t, p.t + p.st + 13, this.D_)), viso, k: 'ultima', y, n: 9 }; } return { tipo: 'c', nome: p.an, u: e < p.st ? 1 + .15 * e / p.st : min(3, 1.15 + (e - p.st) / (p.fin ? 14 : 9)), viso: e < p.st + 5 ? 'urlo' : 'deciso', k: 'b' + p.t, y, n: 3 }; }
    return { tipo: 'm', nome: 'furia', u: min(1, t / 40), viso: 'deciso', k: 'i', y, n: 6 };
  }
  offA(t) { const a = this.TA[min(max(0, t | 0), this.D_)]; return [a.x, a.y, a.z, a.rot || 0]; }
  posD(t) { const d = this.TD[min(max(0, t | 0), this.D_)]; return [d.x, d.y, d.z - this.r, d.rot]; }
  /* --------- oggetti --------- */
  ogg(fn, o = {}) { const p = new Pezzi(); fn(p); const m = p.maglia({ china: o.china ?? 1.2, sempre: 1, bordo: .2 }); m.visible = !!o.vis; m.traverse(q => { q.renderOrder = 3; }); this.G.add(m); return m; }
  carta(w, h, fn, sw, sh, o = {}) { const x = tela(w, h, fn), m = new T.Mesh(new T.PlaneGeometry(sw, sh), matTela(x, { trasp: 1, luce: 1, doppio: 1, sempre: 1, ...o })); (this.immagini ||= []).push(x); m.renderOrder = 6; m.visible = false; this.G.add(m); return m; }
  scritta(txt, alt, col = '#ffc629') { const w = 1024, h = 320; const m = this.carta(w, h, g => { g.font = "400 210px 'Alfa Slab One', Impact, serif"; const k = min(1, 940 / g.measureText(txt).width); g.translate(w / 2, h / 2); g.scale(k, k); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 46; g.strokeStyle = INK; g.strokeText(txt, 0, 0); g.fillStyle = col; g.fillText(txt, 0, 0); }, alt * 3.2, alt); m.rotation.y = -this.s * PI / 2; return m; }
  metti(m, x, y, z, ry) { m.position.set(x * this.s, y, z); if (ry !== undefined) m.rotation.y = ry * this.s; return m; }
  W(x, y, z) { const [fx, fz] = this.f; x *= this.s; return [this.o[0] + fx * z + fz * x, y, this.o[1] + fz * z - fx * x]; }
  cade(m, t, t0, t1, x, y1, z, y0 = 6) { m.visible = t >= t0; if (!m.visible) return; const u = tra(t, t0, t1); this.metti(m, x, mx(y0, y1, u * u) + (t > t1 ? max(0, sin((t - t1) * .35)) * .18 * max(0, 1 - (t - t1) / 18) : 0), z); }
  loc(v) { return this.G.worldToLocal(new T.Vector3(...v)); }
  /* oggetto impugnato: l'asse y dell'oggetto segue il braccio */
  impugna(m, osso, off = .03, giro = 0) { const o = this.figA.ossoVero(osso), a = this.loc(this.figA.mondo(o, off)), b = this.loc(this.figA.mondo(o, off + .25)), d = b.clone().sub(a).normalize(); m.position.copy(a); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d); if (giro) m.rotateY(giro); return m; }
  /* oggetto retto con due mani, sul prolungamento delle braccia */
  dueMani(m, off = .25, asse = 1, alza = 0) { const L = this.loc(this.figA.mondo('manL', .05)), R = this.loc(this.figA.mondo('manR', .05)), P = this.loc(this.figA.mondo('petto')); P.y += .22; const c = L.clone().add(R).multiplyScalar(.5), d = c.clone().sub(P).normalize(); d.x *= .2; d.normalize(); m.position.copy(c).addScaledVector(d, off); m.position.y += alza; m.quaternion.setFromUnitVectors(asse === 1 ? new T.Vector3(0, 1, 0) : new T.Vector3(0, 0, 1), d); return m; }
  D(t) { return this.TD[min(max(0, t | 0), this.D_)]; } A(t) { return this.TA[min(max(0, t | 0), this.D_)]; }
  /* gemelli di chi attacca: stessa maglia, stesse ossa, quindi si muovono insieme al millesimo. P: [[x, z]…] rispetto a lui */
  gemelli(P) { const f = this.figA; this.coro = P.map(([x, z]) => { const g = new T.Group(); for (const e of f.gruppo.children) { if (!e.isMesh) continue; const m = new T.Mesh(e.geometry, e.material); m.frustumCulled = false; m.renderOrder = e.renderOrder; g.add(m); } g.position.set(x * this.s, 0, z); g.visible = false; f.gruppo.add(g); return g; }); return this.coro; }
  /* da che punto guarda la telecamera, nel mondo */
  occhio(t) { const Q = this.riprese; let i = Q.length - 1; while (i && t < Q[i][0]) i--; return this.W(...this.vista(Q[i][1], t, t - Q[i][0], Q[i][2])[0]); }
  /* --------- telecamera: ogni inquadratura segue i due mentre si muovono --------- */
  vista(tipo, t, e, o = {}) {
    const a = this.A(t), d = this.D(t), te = this.teA || [a.x, this.hA + a.y, a.z], primo = tipo === 'volto' || tipo === 'occhi' || tipo === 'nuca', hA = primo ? te[1] : this.hA + a.y, giu = d.nome === 'steso' ? 1 : d.giu || 0, pD = max(.25, (.98 + d.y) * (1 - giu) + (.25 + d.y) * giu), hD = max(.3, mx(this.hD + d.y - (d.nome.startsWith('colpitoV') || d.nome === 'vola' || d.nome === 'avvita' ? .55 : 0), .25 + d.y, giu)), mz = (a.z + d.z) / 2, gap = abs(d.z - a.z), ax = primo ? te[0] : a.x, k = o.k || 1, sp = e * .0016;
    switch (tipo) {
      case 'volto': return [[ax - .52 - sp * 2, hA + .02, te[2] + 1.22 - sp * 4], [ax, hA - .04, te[2]], 28];
      case 'occhi': return [[ax - .24, hA + .02, te[2] + .86 - sp * 2], [ax, hA + .01, te[2]], 17];
      case 'lato': { const dy = max(0, pD - 1, a.y), q = max(2.35, gap * .95 + 1.55) * k + dy * .75; return [[-q + sp * 3, 1.18 + dy * .35, mz - .25 + sp * 6], [0, 1.04 + dy * .52, mz + .04], 37]; }
      case 'spalla': return [[-.62 * k, hA + .16, a.z - 1.05 * k + sp * 3], [.12, mx(1.2, this.teD || hD, .7), d.z], 40];
      case 'colpito': { const h = max(.45, this.teD || hD); return [[-.95 * k, h + .04, d.z - 1.25 * k + sp * 2], [0, h - .10, d.z], 32]; }
      case 'basso': return [[-1.35 * k, .28, a.z + gap * .15 - .55], [0, 1.25 + max(0, pD - 1) * .6, a.z + gap * .55], 44];
      case 'alto': return [[-2.0 * k, 3.5 * k + max(0, pD - 1) * .7, mz - 1.5], [0, .75 + max(0, pD - 1) * .7, mz + .15], 38];
      case 'segue': return [[-2.7 * k, pD * .55 + .55, d.z - 1.0 + sp * 4], [0, pD * .8 + .15, mx(a.z, d.z, .72)], 40];
      case 'fronte': return [[-1.5 * k, 1.15, d.z + 2.3 * k - sp * 5], [0, 1.1, mx(a.z, d.z, .5)], 40];
      case 'terra': return [[-2.0 * k, .42, d.z - 1.25], [0, max(.45, pD * .7), mx(a.z, d.z, .75)], 42];
      case 'largo': { const q = max(3.6, gap * .8 + 2.9) * k; return [[-q, 1.5 + max(0, pD - 1) * .3, mz - .7 + sp * 5], [0, 1.05 + max(0, pD - 1) * .5, mz], 39]; }
      case 'nuca': return [[ax - .42, hA + .02, te[2] - 1.05 + sp * 5], [ax, hA - .14, te[2]], 24];
      case 'fisso': return [o.p, o.l, o.f || 38]; }
    return [[-3.4, 1.3, mz], [0, 1.1, mz], 36];
  }
  cam(t) {
    const R = this.riprese; let i = 0; while (i < R.length - 1 && t >= R[i + 1][0]) i++; if (this.uR !== i) { this.uR = i; if (R[i][1] === 'volto' || R[i][1] === 'occhi') this.fx.zittisci(); } this.figD.gruppo.visible = R[i][1] !== 'volto' && R[i][1] !== 'occhi'; // nei primi piani chi subisce non copre il viso
    let [p, l, f] = this.vista(R[i][1], t, t - R[i][0], R[i][2]); for (const b of this.B) { const e = t - b.t; if (e >= 0 && e < 16) f *= 1 - (b.fin ? .16 : b.d >= 7 ? .09 : .05) * exp(-e / (b.fin ? 6 : 3)); } if (R[i][1] !== 'volto' && R[i][1] !== 'occhi') f = min(f, 46); return { p: this.W(...p), l: this.W(...l), f, alza: { volto: 0, occhi: 0, nuca: 0, basso: 0, segue: .5 }[R[i][1]] ?? 1 };
  }
  /* --------- ogni fotogramma --------- */
  colpito(b, i) { const a = this.A(b.t), p = b.an ? this.W(b.px || 0, max(.12, a.y + b.ty), a.z + b.tz) : this.W(0, max(.3, this.D(b.t).y + (b.py ?? 1.2)), this.D(b.t).z - .1), forte = b.fin || b.d >= 9; this.fx.colpo(p, forte ? 'forte' : 'medio', this.colore, this.f); if (b.dice) this.fx.parola(b.dice, [p[0], p[1] + (b.fin ? .55 : .38), p[2]], b.fin ? '#ff5a3c' : b.dc || '#ffc629', b.fin ? 1.15 : .72, b.fin ? 46 : 28); this.scossa(b.fin ? .17 : b.d >= 7 ? .06 : .035); this.suona(b.suono || (forte ? 'forte' : 'medio')); if (b.fin && b.re === 'schianto' && this.D(b.t - 1).y < .4) this.impatto(b.t, this.D(b.t).z, .2); if (b.fin) { this.suona('ko'); this.velo.lampo = 1; for (let k = 0; k < 14; k++) this.fx.p(C.scheggia, p, [(random() - .5) * .26, random() * .16, (random() - .5) * .26], 26, .10, .02, k % 2 ? '#ffffff' : this.colore, { g: .003, vr: .3 }); this.fx.p(C.raggi, p, [0, 0, 0], 22, .4, 3.2, this.colore); } }
  impatto(t, z, v) { const f = v > .11; this.fx.polvere(this.W(0, 0, z), f ? 18 : 8, f ? 1.9 : 1.1); this.suona(f ? 'muro' : 'caduta'); this.scossa(f ? .13 : .03); if (!f) return; this.terra = [t, z]; for (let k = 0; k < 12; k++) this.fx.p(C.scheggia, this.W((random() - .5) * .5, .05, z), [(random() - .5) * .10, .05 + random() * .07, (random() - .5) * .10], 40, .06 + random() * .05, .03, '#cbb9a6', { add: 0, g: .004, vr: .3 }); }
  agg(t) {
    for (const k in this.ev) if (t >= +k && !this.fatti.has(k)) { this.fatti.add(k); if (t < +k + 8) this.ev[k](); } this.B.forEach((b, i) => { const k = 'c' + i; if (t >= b.t && !this.fatti.has(k)) { this.fatti.add(k); this.colpito(b, i); } }); (this.cadute || []).forEach((q, i) => { const k = 't' + i; if (t >= q[0] && !this.fatti.has(k)) { this.fatti.add(k); this.impatto(q[0], q[1], q[2]); } });
    const V = this.velo, u = V.u, vic = this.B.reduce((m, b) => max(m, t >= b.t && t < b.t + 9 ? 1 - (t - b.t) / 9 : 0), 0), car = tra(t, this.FIN - 24, this.FIN - 4) * (t < this.FIN + 20 ? 1 : 0); u.t.value = t; u.buio.value = .92 * li(tra(t, 8, 30)) * (1 - li(tra(t, this.FIN + 18, this.D_ - 20))); u.linee.value = max(vic * .55, car * .9, t < 34 ? .35 * tra(t, 6, 20) : 0); V.lampo = max(0, (V.lampo || 0) - .22); u.lampo.value = V.lampo * .75; if (this.asp) u.asp.value = this.asp;
    if (this.terra) { const e = t - this.terra[0]; this.crepa.visible = e >= 0; this.crepa.position.set(0, .022, this.terra[1]); this.crepa.scale.setScalar(.5 + .5 * li(tra(e, 0, 5))); this.crepa.material.uniforms.alfa.value = 1 - tra(t, this.D_ - 16, this.D_ - 2); this.onde.forEach((o, i) => { const q = tra(e, i * 5, 22 + i * 7); o.visible = q > 0 && q < 1; o.position.set(0, .05, this.terra[1]); o.scale.setScalar(.3 + q * 3.4); o.material.opacity = .75 * (1 - q); }); }
    if (this.agg_) this.agg_(t);
  }
  dopo(t) { const p = this.loc(this.figA.mondo('testa', .13)), q = [p.x * this.s, p.y, p.z], v = this.teA, i = this.riprese.findIndex(r => r[0] === t); this.teA = v && i < 0 && t > 2 ? v.map((e, k) => e + (q[k] - e) * .35) : q; { const y = this.loc(this.figD.mondo('testa', .13)).y, w = this.teD; this.teD = w && i < 0 && t > 2 ? w + (y - w) * .25 : y; } if (this.dopo_) this.dopo_(t); }
  fine() { if (this.coro) { this.coro.forEach(g => g.removeFromParent()); this.coro = null; } this.figD.gruppo.visible = true; this.figD.mc.uniforms.lampo.value.w = 0; this.figD.mc.uniforms.aura.value.w = 0; for (const G of [this.G, this.velo.m]) { G.traverse(o => { if (o.userData.presta) return; if (o.geometry && o.geometry !== this.figA.geo && o.geometry !== this.figA.geoT) o.geometry.dispose(); if (o.material) o.material.dispose(); }); G.removeFromParent(); } for (const x of this.immagini || []) x.dispose(); }
}
function crepe(g) { g.clearRect(0, 0, 512, 512); g.translate(256, 256); g.lineCap = 'round'; g.lineJoin = 'round'; let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; const ramo = (x, y, a, l, w) => { if (l < 14 || w < .8) return; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { a += (r() - .5) * .9; x += cos(a) * l / 4; y += sin(a) * l / 4; g.lineTo(x, y); if (r() < .34) { g.stroke(); ramo(x, y, a + (r() < .5 ? 1 : -1) * (.5 + r() * .5), l * .5, w * .6); g.lineWidth = w; g.beginPath(); g.moveTo(x, y); } } g.lineWidth = w; g.stroke(); }; g.fillStyle = 'rgba(26,16,24,.85)'; g.beginPath(); for (let k = 0; k < 18; k++) { const a = k * PI / 9, q = 40 + r() * 34; g[k ? 'lineTo' : 'moveTo'](cos(a) * q, sin(a) * q); } g.fill(); g.strokeStyle = 'rgba(26,16,24,.92)'; for (let k = 0; k < 11; k++) { const w = 7 + r() * 5; g.lineWidth = w; ramo(0, 0, k * PI * 2 / 11 + r() * .4, 150 + r() * 80, w); } }
