// Luci e contorni a china: ombreggiatura a fasce con controluce, contorno sulla sagoma, ombra a terra.
import * as T from '../lib/three.module.min.js';
import { OSSA } from './corpo.js';
export const N = OSSA.length;
T.ColorManagement.enabled = false;

/** Luce comune a tutta la scena: ogni arena la regola. */
export const LUCE = { dir: { value: new T.Vector3(.45, .8, .55).normalize() }, chiave: { value: new T.Color('#fff3df') }, ombra: { value: new T.Color('#8a7bb0') }, bordo: { value: new T.Color('#ffd9a0') }, bordoDir: { value: new T.Vector3(-.5, .4, -.8).normalize() }, nebbia: { value: new T.Color('#c9b8d8') }, nebbiaD: { value: new T.Vector2(14, 60) } };

const PELLE_V = `
attribute vec4 si; attribute vec4 sw; attribute vec3 tinta; attribute vec4 dat; attribute vec3 tg;
uniform mat4 ossa[${N}];
mat4 osso(){ return ossa[int(si.x+.5)]*sw.x + ossa[int(si.y+.5)]*sw.y + ossa[int(si.z+.5)]*sw.z + ossa[int(si.w+.5)]*sw.w; }`;

export function matCorpo(mappa) {
  return new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ossa: { value: Array.from({ length: N }, () => new T.Matrix4()) }, mappa: { value: mappa }, lampo: { value: new T.Vector4(1, 1, 1, 0) }, aura: { value: new T.Vector4(1, .4, .1, 0) }, uDir: LUCE.dir, uChiave: LUCE.chiave, uOmbra: LUCE.ombra, uBordo: LUCE.bordo, uBordoDir: LUCE.bordoDir },
    vertexShader: PELLE_V + `
varying vec3 vN, vP, vC, vT; varying vec4 vD; varying vec2 vU;
void main(){ mat4 M = modelMatrix*osso(); vec4 p = M*vec4(position,1.); vP=p.xyz; vN=mat3(M)*normal; vC=tinta; vD=dat; vU=uv; vT=mat3(M)*tg; gl_Position=projectionMatrix*viewMatrix*p; }`,
    fragmentShader: `
varying vec3 vN, vP, vC, vT; varying vec4 vD; varying vec2 vU;
uniform sampler2D mappa; uniform vec4 lampo, aura; uniform vec3 uDir,uChiave,uOmbra,uBordo,uBordoDir;
void main(){
  vec3 n=normalize(vN)*(gl_FrontFacing?1.:-1.), v=normalize(cameraPosition-vP); // una ciocca molto piegata può mostrare il rovescio: resta capello, non macchia nera
  float tipo=floor(vD.y*255./40.+.5), ao=vD.x;
  bool pelo=tipo>1.5&&tipo<2.5, pelle=tipo<.5; vec4 t=pelo?vec4(0.):texture2D(mappa,vU)*(1.-vD.w); vec3 c=vC*(1.-t.a)+t.rgb; float filo=0.;
  // luce avvolgente: il passaggio dalla luce all'ombra è sempre sfumato
  float dl=dot(n,uDir), lu=n.y*.5+.5; float d=smoothstep(-.22,.30,dl); d*=mix(.60,1.,ao);
  vec3 om=mix(uOmbra*.98,uOmbra*1.34,lu); if(pelle) om=mix(om,vec3(.94,.77,.71),.80); if(pelo) om=mix(om,vec3(.84,.78,.80),.80); if(!pelle&&!pelo) om=mix(om,vec3(.76,.72,.78),.62);
  vec3 r=c*mix(om,uChiave*1.02,d);
  r*=mix(.74,1.,ao); vec3 h=normalize(uDir+v); float s=max(dot(n,h),0.), f=1.-max(dot(n,v),0.);
  if(pelo){ float b=dot(normalize(vec3(n.x*1.25,n.y,n.z)),normalize(h+vec3(0.,.70,0.))); r+=(c*.50+vec3(.060,.052,.062))*smoothstep(.915,.955,b)*.50; r+=(c*.40+.02)*smoothstep(.40,.98,b)*.42; }
  else if(tipo>4.5){ r+=(c*.45+.16)*pow(s,26.)+c*.22*pow(s,7.); }
  else if(tipo>3.5){ r+=vec3(.95)*pow(s,60.)+vec3(.25)*pow(s,12.); }
  else if(tipo>2.5){ r+=vec3(.34)*pow(s,42.)+vec3(.06)*pow(s,9.); }
  else if(pelle){ r+=c*vec3(.16,.10,.08)*pow(f,3.)*.5*ao; }
  else { r+=c*(.10+.30*pow(f,2.5))*(.35+.65*d)*.55; }
  float rim=smoothstep(.45,1.,f)*smoothstep(-.25,.55,dot(n,uBordoDir)); r+=uBordo*rim*(.20+.34*c)*ao*ao;
  r=mix(r,aura.rgb,aura.a*smoothstep(.35,.95,f)); r=mix(r,lampo.rgb,lampo.a);
  gl_FragColor=vec4(r,1.); }` });
}
export function matContorno(ossa) {
  return new T.ShaderMaterial({ side: T.BackSide, uniforms: { ossa, spess: { value: 1 }, ink: { value: new T.Color('#1a1018') }, uRis: { value: new T.Vector2(1280, 720) } },
    vertexShader: PELLE_V + `
uniform float spess; uniform vec2 uRis; varying vec3 vC;
void main(){ mat4 M=modelMatrix*osso(); vec4 p=viewMatrix*M*vec4(position,1.); vec3 n=normalize(mat3(viewMatrix)*mat3(M)*(dot(tg,tg)>.2?tg:normal)); float d=-p.z; float w=clamp(d*.0019,.0022,.0100)*spess*(dat.z*255./200.)*(1.-smoothstep(.20,.55,dot(n,normalize(-p.xyz)))); /* il contorno sta dietro la sagoma: dove una ciocca è rovesciata non deve venire davanti */ p.xyz+=n*w; vC=tinta; gl_Position=projectionMatrix*p; gl_Position.z+=.00006*gl_Position.w; }`,
    fragmentShader: `varying vec3 vC; uniform vec3 ink; void main(){ gl_FragColor=vec4(mix(ink,vC*.30,.30),1.); }` });
}
export function matOmbra(ossa) {
  return new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ossa, uDir: LUCE.dir, col: { value: new T.Vector4(.10, .05, .16, .42) }, suolo: { value: .006 } }, stencilWrite: true, stencilFunc: T.EqualStencilFunc, stencilRef: 0, stencilZPass: T.IncrementStencilOp,
    vertexShader: PELLE_V + `
uniform vec3 uDir; uniform float suolo; varying float vH;
void main(){ vec4 p=modelMatrix*osso()*vec4(position,1.); vH=max(p.y,0.); p.xz-=uDir.xz/max(uDir.y,.45)*vH; p.y=suolo; gl_Position=projectionMatrix*viewMatrix*p; }`,
    fragmentShader: `uniform vec4 col; varying float vH; void main(){ gl_FragColor=vec4(col.rgb,col.a*mix(1.,.55,clamp(vH*.5,0.,1.))); }` });
}
export function geometria(M) {
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(M.pos), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(M.nor), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(M.uv), 2));
  g.setAttribute('tinta', new T.BufferAttribute(new Uint8Array(M.col), 3, true)); g.setAttribute('si', new T.BufferAttribute(new Uint8Array(M.si), 4)); g.setAttribute('sw', new T.BufferAttribute(new Uint8Array(M.sw), 4, true)); g.setAttribute('dat', new T.BufferAttribute(new Uint8Array(M.dat), 4, true)); g.setAttribute('tg', new T.BufferAttribute(new Int8Array(M.tg), 3, true)); g.setIndex(new T.BufferAttribute(new Uint32Array(M.idx), 1)); return g;
}
