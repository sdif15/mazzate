// Il pubblico: gli amici che non combattono, in versione leggera, fusi in una maglia sola che esulta.
import * as T from '../lib/three.module.min.js';
import { costruisci } from './corpo.js';
import { PER } from './personaggi.js';
import { dipingiViso } from './viso.js';
import { Scheletro, mescola } from './posa.js';
import { leggi } from './anim.js';
import { LUCE, N } from './materiali.js';
import { TAGLIO } from './pezzi.js';
const POSE = [['esulta', .28, .42], ['balla', .2, .4], ['saluta', .5, .7], ['esulta', .55, .4], ['alza', .3, .6], ['parla', .2, .5]];
export class Pubblico {
  constructor(scena) { this.scena = scena; this.d = { p: [], q: [], n: [], c: [], u: [], f: [], i: [] }; this.tela = document.createElement('canvas'); this.tela.width = 1024; this.tela.height = 1280; this.k = 0; this.agita = { value: .5 }; this.t = { value: 0 }; }
  /** aggiunge uno spettatore: posizione [x,z,y] rivolto al centro */
  aggiungi(id, posto, q = .034, dati) {
    const P = PER[id], R = dati || costruisci(P, 0, q), S = new Scheletro(R.J), k = this.k++, D = this.d, [an, a, b] = POSE[k % POSE.length], ossa = () => Array.from({ length: N }, () => new T.Matrix4()), A = ossa(), B = ossa(); S.risolvi(leggi('m', an, 'calma', a)).scrivi(A); S.risolvi(leggi('m', an, 'calma', b)).scrivi(B);
    const g = this.tela.getContext('2d'), cx = (k % 4) * 256, cy = Math.floor(k / 4) * 320; g.drawImage(dipingiViso(P, ['sorriso', 'risata', 'urlo', 'sorriso'][k % 4]), cx + 2, cy + 2, 252, 316); const [x, z, y = 0] = posto, r = Math.atan2(-x, -z), c = Math.cos(r), s = Math.sin(r), v = new T.Vector3(), m = new T.Matrix4(), f = .7 + (k * 37 % 10) / 14;
    for (const M of [R.corpo, R.testa]) { const base = D.p.length / 3, n = M.pos.length / 3; for (let i = 0; i < n; i++) { for (const [O, dst] of [[A, D.p], [B, D.q]]) { m.elements.fill(0); for (let w = 0; w < 4; w++) { const e = M.sw[i * 4 + w] / 255; if (e) { const o = O[M.si[i * 4 + w]].elements; for (let h = 0; h < 16; h++) m.elements[h] += o[h] * e; } } v.set(M.pos[i * 3], M.pos[i * 3 + 1], M.pos[i * 3 + 2]).applyMatrix4(m); dst.push(v.x * c + v.z * s + x, v.y + y, -v.x * s + v.z * c + z); if (dst === D.p) { v.set(M.nor[i * 3], M.nor[i * 3 + 1], M.nor[i * 3 + 2]).transformDirection(m); D.n.push(v.x * c + v.z * s, v.y, -v.x * s + v.z * c); } }
        D.c.push(M.col[i * 3], M.col[i * 3 + 1], M.col[i * 3 + 2]); D.f.push(k * 1.7, f); if (M === R.testa && M.uv[i * 2] < .999) D.u.push((cx + 2 + M.uv[i * 2] * 252) / 1024, 1 - (cy + 2 + (1 - M.uv[i * 2 + 1]) * 316) / 1280); else D.u.push(-1, -1); } for (const e of M.idx) D.i.push(e + base); }
    this.fondi();
  }
  fondi() {
    const D = this.d, g = new T.BufferGeometry(), F = (a, n, C = Float32Array, norm = false) => new T.BufferAttribute(new C(a), n, norm); g.setAttribute('position', F(D.p, 3)); g.setAttribute('pos2', F(D.q, 3)); g.setAttribute('normal', F(D.n, 3)); g.setAttribute('tinta', F(D.c, 3, Uint8Array, true)); g.setAttribute('uv', F(D.u, 2)); g.setAttribute('fz', F(D.f, 2)); g.setIndex(F(D.i, 1, Uint32Array));
    if (!this.m) { this.tx = new T.CanvasTexture(this.tela); this.tx.premultiplyAlpha = true; this.m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { map: { value: this.tx }, t: this.t, ag: this.agita, uDir: LUCE.dir, uChiave: LUCE.chiave, uOmbra: LUCE.ombra, uBordo: LUCE.bordo, uTaglio: TAGLIO },
      vertexShader: `attribute vec3 pos2,tinta; attribute vec2 fz; uniform float t,ag; varying vec3 vC,vN,vP; varying vec2 vU; void main(){ float w=sin(t*(4.+ag*5.)*fz.y+fz.x)*.5+.5; vec3 p=mix(position,pos2,w); p.y+=abs(sin(t*(3.+ag*4.)*fz.y+fz.x))*.10*max(0.,ag-.25); vC=tinta; vN=normal; vU=uv; vP=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: `varying vec3 vC,vN,vP; varying vec2 vU; uniform sampler2D map; uniform vec3 uDir,uChiave,uOmbra,uBordo; uniform float uTaglio; void main(){ if(distance(cameraPosition.xz,vP.xz)<uTaglio) discard; vec3 n=normalize(vN),v=normalize(cameraPosition-vP); vec3 c=vC; if(vU.x>=0.){ vec4 q=texture2D(map,vU); c=c*(1.-q.a)+q.rgb; } float l=dot(n,uDir); c*=mix(uOmbra,uChiave,smoothstep(-.5,.85,l)); float f=1.-max(dot(n,v),0.); c=mix(c,c*.35,smoothstep(.70,.95,f)*.8); gl_FragColor=vec4(c*.92,1.); }` })); this.m.frustumCulled = false; this.scena.add(this.m); }
    else { this.m.geometry.dispose(); this.m.geometry = g; } this.tx.needsUpdate = true;
  }
  agg(t, e) { this.t.value = t; this.agita.value += (e - this.agita.value) * .06; }
  smonta() { if (this.m) { this.m.geometry.dispose(); this.m.material.dispose(); this.tx.dispose(); this.m.removeFromParent(); } }
}
