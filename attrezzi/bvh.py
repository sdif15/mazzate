import numpy as np, sys
def eul(ax,a):
    c,s=np.cos(a),np.sin(a); o=np.zeros(a.shape+(3,3)); i=np.ones_like(a); z=np.zeros_like(a)
    if ax=='X': r=[[i,z,z],[z,c,-s],[z,s,c]]
    elif ax=='Y': r=[[c,z,s],[z,i,z],[-s,z,c]]
    else: r=[[c,-s,z],[s,c,z],[z,z,i]]
    for p in range(3):
        for q in range(3): o[...,p,q]=r[p][q]
    return o
def leggi(f,passo=2):
    T=open(f).read().split('MOTION'); tok=T[0].split(); names=[];par=[];off=[];ch=[];st=[];i=0;cur=-1;fine=False
    while i<len(tok):
        t=tok[i]
        if t in('ROOT','JOINT'): names.append(tok[i+1]);par.append(st[-1] if st else -1);off.append(None);ch.append([]);nuovo=len(names)-1;i+=2;continue
        if t=='End': names.append(names[st[-1]]+'_fine');par.append(st[-1]);off.append(None);ch.append([]);nuovo=len(names)-1;i+=2;continue
        if t=='{': st.append(nuovo)
        elif t=='}': st.pop()
        elif t=='OFFSET': off[st[-1]]=[float(x) for x in tok[i+1:i+4]];i+=4;continue
        elif t=='CHANNELS': n=int(tok[i+1]);ch[st[-1]]=tok[i+2:i+2+n];i+=2+n;continue
        i+=1
    L=T[1].strip().split('\n'); Q=[l for l in L[2:] if l.strip()]; Q=[Q[0]]+Q[1+passo::passo]; D=np.array([[float(x) for x in l.split()] for l in Q]); n=len(D); k=0; P=np.zeros((n,len(names),3)); R=np.zeros((n,len(names),3,3))
    for j,nm in enumerate(names):
        loc=np.tile(np.eye(3),(n,1,1)); t=np.tile(np.array(off[j]),(n,1))
        for c in ch[j]:
            v=D[:,k];k+=1
            if c.endswith('position'): t[:,'XYZ'.index(c[0])]=v
            else: loc=loc@eul(c[0],np.radians(v))
        p=par[j]
        if p<0: P[:,j]=t;R[:,j]=loc
        else: P[:,j]=P[:,p]+np.einsum('nij,nj->ni',R[:,p],t);R[:,j]=R[:,p]@loc
    return names,par,P,R
if __name__=='__main__':
    n,p,P,R=leggi(sys.argv[1]); print(list(zip(n,p))); print(P.shape, P[0,:4])
