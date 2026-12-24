// Mattoncini per arene e oggetti: tante forme semplici fuse in una sola maglia colorata, con lo stesso tratto a china dei personaggi.
import * as T from '../lib/three.module.min.js';
import { LUCE } from './materiali.js';
/** Taglio: ciò che sta tra la telecamera e i lottatori non si disegna. */
export const TAGLIO = { value: 0 };
/* quello che sta fra la telecamera e i lottatori si dissolve a puntini, invece di essere tagliato di netto */
export const CUT = 'if(uTaglio>0. && vP.y>.06){ float q=(distance(cameraPosition.xz,vP.xz)-uTaglio)/.55; if(q<1.&&q<fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))) discard; }';
const c3 = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };

export class Pezzi {
  constructor() { this.p = []; this.n = []; this.c = []; this.i = []; this.base = new T.Matrix4(); this.pila = []; }
  sposta(x, y, z, ry = 0, sc = 1, rx = 0, rz = 0) { this.pila.push(this.base.clone()); this.base.multiply(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new T.Vector3(sc, sc, sc))); return this; }
  torna() { this.base = this.pila.pop(); return this; }
  geo(g, x, y, z, col, o = {}) {
    const m = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')), new T.Vector3(...(o.s || [1, 1, 1]))).premultiply(this.base), N = new T.Matrix3().getNormalMatrix(m), a = g.attributes.position, b = g.attributes.normal, v = new T.Vector3(), k = this.p.length / 3, C = c3(col), em = Math.round((o.em || 0) * 255);
    for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m); this.p.push(v.x, v.y, v.z); v.fromBufferAttribute(b, i).applyMatrix3(N).normalize(); this.n.push(v.x, v.y, v.z); this.c.push(C[0], C[1], C[2], em); }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.i.push(g.index.getX(i) + k); else for (let i = 0; i < a.count; i++) this.i.push(i + k); g.dispose(); return this;
  }
  box(w, h, d, x, y, z, col, o) { return this.geo(new T.BoxGeometry(w, h, d), x, y, z, col, o); }
  cil(r1, r2, h, x, y, z, col, o = {}) { return this.geo(new T.CylinderGeometry(r1, r2, h, o.lati || 14, 1, !!o.vuoto), x, y, z, col, o); }
  sfe(r, x, y, z, col, o = {}) { return this.geo(new T.SphereGeometry(r, o.lati || 14, Math.ceil((o.lati || 14) * .7)), x, y, z, col, o); }
  sasso(r, x, y, z, col, o = {}) { return this.geo(new T.IcosahedronGeometry(r, o.det ?? 1), x, y, z, col, o); }
  toro(R, r, x, y, z, col, o = {}) { return this.geo(new T.TorusGeometry(R, r, 8, o.lati || 24, o.arco || Math.PI * 2), x, y, z, col, o); }
  sagoma(pts, sp, x, y, z, col, o = {}) { const s = new T.Shape(pts.map(p => new T.Vector2(p[0], p[1]))); return this.geo(new T.ExtrudeGeometry(s, { depth: sp, bevelEnabled: false, curveSegments: 8 }), x, y, z, col, o); }
  forma(shape, sp, x, y, z, col, o = {}) { return this.geo(new T.ExtrudeGeometry(shape, { depth: sp, bevelEnabled: !!o.smusso, bevelSize: o.smusso || 0, bevelThickness: o.smusso || 0, bevelSegments: 2, curveSegments: 12 }), x, y, z, col, o); }
  tubo(pts, r, col, o = {}) { return this.geo(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), o.n || 20, r, 6), 0, 0, 0, col, o); }
  geometria() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(this.n), 3)); g.setAttribute('tinta', new T.BufferAttribute(new Uint8Array(this.c), 4, true)); g.setIndex(this.i); return g; }
  /** o: china = spessore del contorno (0 = niente) */
  maglia(o = {}) { const g = this.geometria(), G = new T.Group(), m = new T.Mesh(g, matPezzi(o)); G.add(m); if (o.china) { const k = new T.Mesh(g, matChina(o.china, o.sempre)); G.add(k); } return G; }
}
const NEB = `vec3 nebbia(vec3 c,float d){ return mix(c,uNebbia,smoothstep(uNebD.x,uNebD.y,d)*.92); }`;
export function matPezzi(o = {}) {
  return new T.ShaderMaterial({ transparent: !!o.trasp, side: o.doppio ? T.DoubleSide : T.FrontSide, uniforms: { uDir: LUCE.dir, uChiave: LUCE.chiave, uOmbra: LUCE.ombra, uNebbia: LUCE.nebbia, uNebD: LUCE.nebbiaD, uBordo: LUCE.bordo, uBordoDir: LUCE.bordoDir, uTaglio: o.sempre ? { value: 0 } : TAGLIO, alfa: { value: o.alfa ?? 1 }, lampo: { value: new T.Vector4(1, 1, 1, 0) }, bordo: { value: o.bordo ?? 0 } },
    vertexShader: `attribute vec4 tinta; varying vec4 vC; varying vec3 vN, vP; void main(){ vC=tinta; vec4 p=modelMatrix*vec4(position,1.); vP=p.xyz; vN=mat3(modelMatrix)*normal; gl_Position=projectionMatrix*viewMatrix*p; }`,
    fragmentShader: `varying vec4 vC; varying vec3 vN, vP; uniform vec3 uDir,uChiave,uOmbra,uNebbia,uBordo,uBordoDir; uniform vec2 uNebD; uniform float alfa,bordo,uTaglio; uniform vec4 lampo; ${NEB}
void main(){ ${CUT} vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; float l=dot(n,uDir)*.5+.5; float b=smoothstep(.28,.74,l); vec3 c=vC.rgb*mix(uOmbra*(.88+.18*n.y),uChiave,b*.80+.20*l); c*=mix(.80,1.,smoothstep(0.,.7,vP.y)); vec3 v=normalize(cameraPosition-vP); c+=uBordo*bordo*smoothstep(.6,.85,1.-max(dot(n,v),0.))*smoothstep(-.1,.4,dot(n,uBordoDir)); c=mix(c,vC.rgb*1.08,vC.a); c=mix(nebbia(c,length(cameraPosition-vP)),c,vC.a*.7); gl_FragColor=vec4(mix(c,lampo.rgb,lampo.a),alfa); }` });
}
export function matChina(sp = 1, sempre = 0) { return new T.ShaderMaterial({ side: T.BackSide, uniforms: { sp: { value: sp }, uTaglio: sempre ? { value: 0 } : TAGLIO, uNebbia: LUCE.nebbia, uNebD: LUCE.nebbiaD }, vertexShader: `attribute vec4 tinta; uniform float sp; varying float vD; varying vec3 vC, vP; void main(){ vP=(modelMatrix*vec4(position,1.)).xyz; vec4 p=viewMatrix*modelMatrix*vec4(position,1.); vec3 n=normalize(mat3(viewMatrix)*mat3(modelMatrix)*normal); float d=-p.z; vD=d; vC=tinta.rgb; p.xyz+=n*clamp(d*.0014,.002,.02)*sp; gl_Position=projectionMatrix*p; }`, fragmentShader: `varying float vD; varying vec3 vC, vP; uniform vec3 uNebbia; uniform vec2 uNebD; uniform float uTaglio; void main(){ ${CUT} gl_FragColor=vec4(mix(mix(vec3(.10,.06,.09),vC*.3,.4),uNebbia,smoothstep(uNebD.x,uNebD.y,vD)*.92),1.); }` }); }
/** Superficie con un disegno sopra (facciate, pavimenti, cartelli). */
export function matTela(tex, o = {}) {
  tex.anisotropy = 8; if (o.ripeti) { tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(...o.ripeti); }
  return new T.ShaderMaterial({ transparent: !!o.trasp, side: o.doppio ? T.DoubleSide : T.FrontSide, depthWrite: !o.trasp, polygonOffset: !!o.sopra, polygonOffsetFactor: -(o.sopra || 0), polygonOffsetUnits: -(o.sopra || 0), uniforms: { map: { value: tex }, uTaglio: o.sempre ? { value: 0 } : TAGLIO, rip: { value: new T.Vector2(...(o.ripeti || [1, 1])) }, uDir: LUCE.dir, uChiave: LUCE.chiave, uOmbra: LUCE.ombra, uNebbia: LUCE.nebbia, uNebD: LUCE.nebbiaD, luce: { value: o.luce ?? 0 }, raggio: { value: o.raggio ?? 0 }, faro: { value: new T.Color(o.faro || '#ffffff') }, faroK: { value: o.faroK ?? 0 }, alfa: { value: o.alfa ?? 1 } },
    vertexShader: `varying vec2 vU; varying vec3 vN, vP; uniform vec2 rip; void main(){ vU=uv*rip; vec4 p=modelMatrix*vec4(position,1.); vP=p.xyz; vN=mat3(modelMatrix)*normal; gl_Position=projectionMatrix*viewMatrix*p; }`,
    fragmentShader: `varying vec2 vU; varying vec3 vN, vP; uniform sampler2D map; uniform vec3 uDir,uChiave,uOmbra,uNebbia,faro; uniform vec2 uNebD; uniform float luce,raggio,faroK,alfa,uTaglio; ${NEB}
void main(){ ${CUT} vec4 t=texture2D(map,vU); vec3 n=normalize(vN); float l=dot(n,uDir)*.5+.5; vec3 c=t.rgb*mix(mix(uOmbra,uChiave,smoothstep(.30,.70,l)*.8+.2*l),vec3(1.05),luce); float r=length(vP.xz); if(raggio>0.) c*=mix(1.,.55,smoothstep(raggio*.55,raggio*1.7,r)); c+=t.rgb*faro*faroK*(1.-smoothstep(0.,6.5,r)); gl_FragColor=vec4(nebbia(c,length(cameraPosition-vP)),t.a*alfa); }` });
}
/* con la grafica leggera le immagini grandi della scena sono la metà per lato: un quarto della memoria, e il telefono ha meno motivi per chiudere il 3D */
let RID = 1; export const riduci = k => { RID = k; };
export function tela(w, h, fn) { const c = document.createElement('canvas'), k = w * h > 2e5 ? RID : 1; c.width = Math.round(w * k); c.height = Math.round(h * k); const g = c.getContext('2d'); if (k !== 1) g.scale(k, k); g.lineCap = g.lineJoin = 'round'; fn(g, w, h); return new T.CanvasTexture(c); }
export const sfuma = (g, x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach(([t, c]) => q.addColorStop(t, c)); return q; };
