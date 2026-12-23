import numpy as np,glob,sys,json
from bvh import leggi
def un(v): return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
A=[];B=[];LA=[];LB=[];spread=[]
usa=[f for f in sorted(glob.glob('*.bvh'))]
for f in usa:
    n,p,P,R=leggi(f,passo=8); I={k:i for i,k in enumerate(n)}
    if len(P)<20: continue
    rel=lambda k:np.einsum('nij,jk->nik',R[:,I[k]],R[0,I[k]].T); T=rel('Spine1'); H=rel('Hips')
    for k,q in(('Left',1),('Right',-1)):
        F=np.array([q,1,1.])
        for (a,b,c,base,X,Y,per) in ((k+'Arm',k+'ForeArm',k+'Hand',T,A,B,'b'),(k+'UpLeg',k+'Leg',k+'Foot',H,LA,LB,'g')):
            S,E,M=P[:,I[a]],P[:,I[b]],P[:,I[c]]; L=np.linalg.norm(E[0]-S[0])+np.linalg.norm(M[0]-E[0]); d=un(M-S); e=E-S; e=e-(e*d).sum(-1,keepdims=True)*d; w=np.linalg.norm(e,axis=1)/L
            Ra=rel(a); loc=np.einsum('nji,nj->ni',Ra,un(e)); g=w>.14
            if g.sum()<15: continue
            m=un((loc[g]*w[g,None]).sum(0)); ang=np.degrees(np.arccos(np.clip((loc[g]@m),-1,1))); spread.append((f,a,np.percentile(ang,90)))
            pole=np.einsum('nij,j->ni',Ra,m); pole=un(pole-(pole*d).sum(-1,keepdims=True)*d)
            Xd=np.einsum('nji,nj->ni',base,d)*F; Yp=np.einsum('nji,nj->ni',base,pole)*F; X.append(Xd[1:]); Y.append(Yp[1:])
print('coerenza cerniera (gradi, 90%):',np.round(np.percentile([s[2] for s in spread],[50,90,100]),1))
def feat(d): x,y,z=d.T; o=np.ones_like(x); return np.stack([o,x,y,z,x*x,y*y,x*y,x*z,y*z,x*x*x,y*y*y,z*z*z,x*x*y,x*x*z,y*y*x,y*y*z,x*y*z],1)
out={}
for nome,X,Y in(('gomito',A,B),('ginocchio',LA,LB)):
    X=np.concatenate(X);Y=np.concatenate(Y); 
    # pesi: ogni zona di direzioni conta uguale
    c=np.floor((X+1)*5).astype(int); key=c[:,0]*10000+c[:,1]*100+c[:,2]; u,inv,cnt=np.unique(key,return_inverse=True,return_counts=True); w=1/np.sqrt(cnt[inv])
    Fe=feat(X); W=np.eye(17)*.5; M=np.linalg.solve((Fe*w[:,None]).T@Fe+W,(Fe*w[:,None]).T@Y)
    def dev(M):
        N=feat(X)@M; N=un(N-(N*X).sum(-1,keepdims=True)*X); s=np.degrees(np.arctan2((np.cross(N,Y)*X).sum(-1),(N*Y).sum(-1))); return s
    s=dev(M); print(nome,len(X),'scarto (gradi) 0.5,5,50,95,99.5:',np.round(np.percentile(s,[.5,5,50,95,99.5]),0),' celle',len(u)); out[nome]=np.round(M.T,3).tolist()
json.dump(out,open('natura.json','w')); print(json.dumps(out))
