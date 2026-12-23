# Prende i tratti scelti dalle registrazioni del CMU Graphics Lab (libere da usare) e li salva in un formato semplice.
# uso: python3 esporta.py cartella_bvh tratti.json uscita.json
import json,sys,numpy as np
from bvh import leggi
cart,tr,us=sys.argv[1:4]; T=json.load(open(tr)); memo={}; out={}
for nome,c in T.items():
    f=c['f']
    if f not in memo: memo[f]=leggi(f'{cart}/{f}.bvh')
    n,p,P,R=memo[f]; I={k:i for i,k in enumerate(n)}; J=lambda k:P[:,I[k]]
    rel=lambda k:np.einsum('nij,jk->nik',R[:,I[k]],R[0,I[k]].T)
    d=lambda a,b:np.linalg.norm(P[0,I[a]]-P[0,I[b]])
    gam=(d('LeftUpLeg','LeftLeg')+d('LeftLeg','LeftFoot')+d('RightUpLeg','RightLeg')+d('RightLeg','RightFoot'))/2
    br={k:d(k+'Arm',k+'ForeArm')+d(k+'ForeArm',k+'Hand') for k in('Left','Right')}
    if 'chiavi' in c: # [[fotogramma, tempo], …]: campiona a intervalli regolari di tempo
        Q=c['chiavi']; tt=np.linspace(Q[0][1],Q[-1][1],c.get('n',14)); xx=np.interp(tt,[q[1] for q in Q],[q[0] for q in Q]); fr=[int(round(x)) for x in xx]; a,b,h=min(fr),max(fr),fr[0]
    else: a,b,h=c['a'],c['b'],c['h']; fr=sorted(set(range(a,b+1,c.get('passo',2)))|{h,h-1,h+1}); tt=None
    # altezza della caviglia a piede piatto: il punto più basso raggiunto nel tratto
    lo=max(1,a-120); hi=min(len(P),b+120); cav={k:np.percentile(J(k+'Foot')[lo:hi,1],4) for k in('Left','Right')}
    if 'fronte' in c: q=rel('Hips')[c['fronte']]@np.array([0,0,1.])
    else: q=J(c['arto'])[h]-J('Hips')[h]
    ang=np.arctan2(q[0],q[2])+np.radians(c.get('giro',0)); C,S=np.cos(-ang),np.sin(-ang); M=np.array([[C,0,S],[0,1,0],[-S,0,C]])
    o={'gam':gam,'frames':[],'h':h,'a':a,'b':b}
    Pel,Tor,Tes,PL,PR=rel('Hips'),rel('Spine1'),rel('Head'),rel('LeftFoot'),rel('RightFoot')
    # verso della piega letto dalla rotazione dell'osso: vale anche quando l'arto è dritto
    poli={}
    for s,k in(('L','Left'),('R','Right')):
        for t,(x,y,z) in {'g':('UpLeg','Leg','Foot'),'b':('Arm','ForeArm','Hand')}.items():
            A0,E0,M0=J(k+x),J(k+y),J(k+z); dd=M0-A0; dd=dd/np.linalg.norm(dd,axis=1,keepdims=True); e0=E0-A0; e0=e0-(e0*dd).sum(1,keepdims=True)*dd; w0=np.linalg.norm(e0,axis=1); Ra=rel(k+x); loc=np.einsum('nji,nj->ni',Ra,e0); g0=w0>.25*np.linalg.norm(E0[0]-A0[0]); m0=loc[g0].sum(0) if g0.sum()>10 else np.array([0,0,1.]) if t=='g' else np.array([0,-.3,-1.]); m0=m0/np.linalg.norm(m0); poli[t+s]=np.einsum('nij,j->ni',Ra,m0)
    for ix,x in enumerate(fr):
        v=lambda w:[round(float(t),4) for t in (M@w)]; m=lambda A:[round(float(t),5) for t in (M@A).ravel()]
        o['frames'].append({'x':x,'t':float(tt[ix]) if tt is not None else None,'P':m(Pel[x]),'T':m(Tor[x]),'H':m(Tes[x]),'hip':[t/gam for t in v(J('Hips')[x])],
          **{('g'+s):{'c':[t/gam for t in v(J(k+'Foot')[x]-J(k+'UpLeg')[x])],'k':[t/gam for t in v(J(k+'Leg')[x]-J(k+'UpLeg')[x])],'alt':(J(k+'Foot')[x,1]-cav[k])/gam,'p':v(poli['g'+s][x]),'R':m((PL if s=='L' else PR)[x])} for s,k in(('L','Left'),('R','Right'))},
          **{('b'+s):{'m':[t/br[k] for t in v(J(k+'Hand')[x]-J(k+'Arm')[x])],'e':[t/br[k] for t in v(J(k+'ForeArm')[x]-J(k+'Arm')[x])],'p':v(poli['b'+s][x])} for s,k in(('L','Left'),('R','Right'))}})
    out[nome]=o
json.dump(out,open(us,'w'),allow_nan=False); print({k:len(v['frames']) for k,v in out.items()})
