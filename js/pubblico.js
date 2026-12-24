// Il pubblico: gli amici che non combattono, in versione leggera, che esultano attorno. Le maglie arrivano già pronte da gente.js, una persona alla volta.
import * as T from '../lib/three.module.min.js';
import { PER } from './personaggi.js';
import { dipingiViso } from './viso.js';
import { LUCE } from './materiali.js';
import { TAGLIO } from './pezzi.js';

const VERTICI = `attribute vec3 pos2,tinta; uniform vec2 fz; uniform float t,ag; varying vec3 vC,vN,vP; varying vec2 vU; void main(){ float w=sin(t*(4.+ag*5.)*fz.y+fz.x)*.5+.5; vec3 p=mix(position,pos2,w); p.y+=abs(sin(t*(3.+ag*4.)*fz.y+fz.x))*.10*max(0.,ag-.25); vC=tinta; vN=normal; vU=uv; vP=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
const PUNTI = `varying vec3 vC,vN,vP; varying vec2 vU; uniform sampler2D map; uniform vec3 uDir,uChiave,uOmbra,uBordo; uniform float uTaglio; void main(){ if(uTaglio>0.){ float q=(distance(cameraPosition.xz,vP.xz)-uTaglio)/.55; if(q<1.&&q<fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))) discard; } vec3 n=normalize(vN),v=normalize(cameraPosition-vP); vec3 c=vC; if(vU.x>=0.){ vec4 q=texture2D(map,vU); c=c*(1.-q.a)+q.rgb; } float l=dot(n,uDir); c*=mix(uOmbra,uChiave,smoothstep(-.5,.85,l)); float f=1.-max(dot(n,v),0.); c=mix(c,c*.35,smoothstep(.70,.95,f)*.8); gl_FragColor=vec4(c*.92,1.); }`;

export class Pubblico {
  constructor(scena) { this.scena = scena; this.gente = []; this.agita = { value: .5 }; this.t = { value: 0 }; }
  /** quanti sono arrivati: serve a dare a ognuno la sua posa */
  get k() { return this.gente.length; }
  /** D: quello che restituisce inPosa() */
  aggiungi(id, D) {
    const g = new T.BufferGeometry(), viso = document.createElement('canvas'); viso.width = 256; viso.height = 320; viso.getContext('2d').drawImage(dipingiViso(PER[id], ['sorriso', 'risata', 'urlo', 'sorriso'][this.k % 4]), 0, 0, 256, 320); const tx = new T.CanvasTexture(viso); tx.premultiplyAlpha = true;
    for (const [n, a, d, norma] of [['position', D.p, 3], ['pos2', D.q, 3], ['normal', D.n, 3], ['tinta', D.c, 3, true], ['uv', D.u, 2]]) g.setAttribute(n, new T.BufferAttribute(a, d, !!norma)); g.setIndex(new T.BufferAttribute(D.i, 1)); g.computeBoundingSphere(); g.boundingSphere.radius += .45;
    const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { map: { value: tx }, fz: { value: new T.Vector2(...D.fz) }, t: this.t, ag: this.agita, uDir: LUCE.dir, uChiave: LUCE.chiave, uOmbra: LUCE.ombra, uBordo: LUCE.bordo, uTaglio: TAGLIO }, vertexShader: VERTICI, fragmentShader: PUNTI })); m.matrixAutoUpdate = false; this.gente.push([m, tx]); this.scena.add(m);
  }
  agg(t, e) { this.t.value = t; this.agita.value += (e - this.agita.value) * .06; }
  smonta() { for (const [m, tx] of this.gente) { m.geometry.dispose(); m.material.dispose(); tx.dispose(); m.removeFromParent(); } this.gente = []; }
}
