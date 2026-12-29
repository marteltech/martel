import sys,numpy as np; sys.path.insert(0,sys.argv[3])
from govde import *
A=f'{R}/Animations/all_animations_max_motextr_'
g=np.load(f'{O}/g_Sports_Male_02.npz'); REST=g['rest']; KP=g['kem']
def oku(f):
    s=ac(f'{A}{f}.max.fbx'); a=arm(s); act=a.animation_data.action.frame_range; Q=[];P=[]
    for i in range(int(act[0]),int(act[1])+1):
        s.frame_set(i); p=poz(a); Q.append([p[k][0]@REST[j].T for j,k in enumerate(KEM)]); P.append(p['Pelvis'][1])
    return np.array(Q),np.array(P)
def yer(Q,P): # eklem dünya yerleri (kare, kemik, 3)
    X=np.zeros((len(Q),len(KEM),3))
    for j,u in enumerate(UST): X[:,j]=P if u<0 else X[:,u]+np.einsum('nij,j->ni',Q[:,u],KP[j]-KP[u])
    return X
def dort(m):
    q=np.empty(4); t=np.trace(m)
    if t>0: s=math.sqrt(t+1)*2; q[:]=[(m[2,1]-m[1,2])/s,(m[0,2]-m[2,0])/s,(m[1,0]-m[0,1])/s,s/4]
    else:
        i=int(np.argmax(np.diag(m))); j,k=(i+1)%3,(i+2)%3; s=math.sqrt(1+m[i,i]-m[j,j]-m[k,k])*2; q[i]=s/4; q[j]=(m[j,i]+m[i,j])/s; q[k]=(m[k,i]+m[i,k])/s; q[3]=(m[k,j]-m[j,k])/s
    return q/np.linalg.norm(q)
def sik(Q): # kare kare işaret sürekliliği
    q=np.array([[dort(m) for m in r] for r in Q])
    for i in range(1,len(q)): q[i][np.sum(q[i]*q[i-1],1)<0]*=-1
    return q
def slerp(a,b,t): 
    d=np.sum(a*b,-1,keepdims=True); b=np.where(d<0,-b,b); r=a*(1-t)+b*t; return r/np.linalg.norm(r,axis=-1,keepdims=True)
out={}
TA=np.array([0,-KP[KEM.index('L Foot')][1]+.0,.0])
def ayak(X,Q,s): # ayak tabanının alçaklığı: topuk ve parmak ucu
    f=KEM.index(f'{s} Foot'); t=KEM.index(f'{s} Toe0'); h=X[:,f]+np.einsum('nij,j->ni',Q[:,f],np.array([0,-.10,-.06])); u=X[:,f]+np.einsum('nij,j->ni',Q[:,f],np.array([0,-.10,.13])); return h,u
for ad,f in (('yuru','xy/m_walk_neutral'),('yuru2','xy/m_walk_fast_01'),('hafif','xy/m_run_slow_01'),('kos','xy/m_run_neutral'),('depar','xy/m_run_fast_01')):
    Q,P=oku(f); n=len(Q)-1; yol=P[-1]-P[0]; X=yer(Q,P); sure=n/30; h,u=ayak(X,Q,'L'); h2,u2=ayak(X,Q,'R'); al=np.minimum(h[:,1],u[:,1]); al2=np.minimum(h2[:,1],u2[:,1])
    # basış: ayak alçalıp duran ilk an
    yb=al<al.min()+.025; c=[i for i in range(n) if yb[i] and not yb[i-1 if i else n-1]]; yb2=al2<al2.min()+.025; c2=[i for i in range(n) if yb2[i] and not yb2[i-1 if i else n-1]]
    print(ad,n,'kare hız',np.round(yol[2]/sure,2),'yan',np.round(yol[0],3),'taban',al.min().round(3),al2.min().round(3),'sol basış',c,'sağ',c2,'yerde %',yb[:n].mean().round(2),'uç farkı',np.abs(Q[0]-Q[-1]).max().round(3))
    q=sik(Q); fz=X[:n,KEM.index('L Foot'),2]-X[:n,KEM.index('R Foot'),2]; fz=fz-fz.mean(); c0=(-np.angle(np.sum(fz*np.exp(-2j*np.pi*np.arange(n)/n)))/2/np.pi*n)%n; print('faz',c0.round(1)); M=32; r=[];p=[]
    for m in range(M):
        x=(c0+m*n/M)%n; i=int(x); t=x-i; r.append(slerp(q[i],q[i+1],t)); pp=P[i]*(1-t)+P[i+1]*t; p.append([pp[0]-P[:n,0].mean(),pp[1]-min(al.min(),al2.min()),pp[2]-P[0,2]-yol[2]*x/n])
    p=np.array(p); p[:,2]-=p[:,2].mean(); out[ad+'_q']=np.array(r); out[ad+'_p']=p; out[ad+'_m']=np.array([yol[2]/sure,yol[2],sure,1])
for ad,f,a,b in (('bekle','static/m_idle_breathe_01',0,999),('sevinc1','static/m_cheer_01',0,150),('sevinc2','static/m_cheer_03',0,999),('sevinc3','static/m_cheer_04',0,999),('sevinc4','static/m_cheer_05',0,999)):
    Q,P=oku(f); Q,P=Q[a:b],P[a:b]; X=yer(Q,P); al=min(ayak(X,Q,s)[i][:,1].min() for s in 'LR' for i in (0,1)); P=P-[P[0,0],al,P[0,2]]; el=max(X[:,KEM.index(f'{s} Hand'),1].max() for s in 'LR'); print(ad,len(Q),'el en yüksek',el.round(2),'gezinti',np.abs(P[:,[0,2]]).max().round(2)); out[ad+'_q']=sik(Q); out[ad+'_p']=P; out[ad+'_m']=np.array([0,0,len(Q)/30,0])
# --- CMU futbol vuruşları
def bvh(f):
    L=open(f).read().split('\n'); ad=[];ust=[];of=[];st=[];i=0
    while not L[i].startswith('MOTION'):
        w=L[i].split()
        if w and w[0] in('ROOT','JOINT'): ad.append(w[1]);ust.append(st[-1] if st else -1);of.append(None);st.append(len(ad)-1)
        elif w and w[0]=='End': st.append(st[-1])
        elif w and w[0]=='OFFSET' and of[-1] is None: of[-1]=[float(x) for x in w[1:]]
        elif w and w[0]=='}': st.pop()
        i+=1
    d=np.array([[float(x) for x in l.split()] for l in L[i+3:] if l.strip()]); n=len(ad)
    e=np.radians(d[:,3:].reshape(len(d),n,3)); c,s=np.cos(e),np.sin(e); z,y,x=[np.zeros((len(d),n,3,3)) for _ in range(3)]
    for m,k,(a,b) in ((z,0,(0,1)),(y,1,(2,0)),(x,2,(1,2))): m[...,3-a-b,3-a-b]=1; m[...,a,a]=m[...,b,b]=c[...,k]; m[...,a,b]=-s[...,k]; m[...,b,a]=s[...,k]
    lo=z@y@x; W=np.zeros_like(lo); X=np.zeros((len(d),n,3))
    for j in range(n):
        if ust[j]<0: W[:,j]=lo[:,j]; X[:,j]=d[:,:3]
        else: W[:,j]=W[:,ust[j]]@lo[:,j]; X[:,j]=X[:,ust[j]]+np.einsum('nij,j->ni',W[:,ust[j]],np.array(of[j]))
    return ad,W,X*.0568 # ölçek: CMU birimi -> metre
ES={'Pelvis':'Hips','Spine':'LowerBack','Spine1':'Spine','Spine2':'Spine1','Neck':'Neck','Head':'Head'}
for s,t in (('L','Left'),('R','Right')): ES|={f'{s} Clavicle':t+'Shoulder',f'{s} UpperArm':t+'Arm',f'{s} Forearm':t+'ForeArm',f'{s} Hand':t+'Hand',f'{s} Thigh':t+'UpLeg',f'{s} Calf':t+'Leg',f'{s} Foot':t+'Foot',f'{s} Toe0':t+'ToeBase'}
COC={'UpperArm':'Forearm','Forearm':'Hand','Thigh':'Calf','Calf':'Foot','Foot':'Toe0'}
def hiza(a,b): a,b=a/np.linalg.norm(a),b/np.linalg.norm(b); v=np.cross(a,b); c=a@b; K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); return np.eye(3)+K+K@K/(1+c)
for f in sys.argv[4:]:
    ad,W,X=bvh(f); ix=ad.index; T0=W[0]; boy=X[1:,ix('Head'),1].max(); v=[np.linalg.norm(np.diff(X[1:,ix(k)],axis=0),axis=1)*120 for k in ('LeftFoot','RightFoot')]; sg=int(v[1].max()>v[0].max()); vf=v[sg]; t=int(vf.argmax())+1; hp=X[:,ix('Hips')]; y=hp[min(t+10,len(X)-1)]-hp[max(t-40,1)]
    print(f[-9:],'boy',boy.round(2),'vuran',('sol','sağ')[sg],'ayak hızı',vf.max().round(1),'kare',t,'/',len(X),'yön',np.degrees(np.arctan2(y[0],y[2])).round(),'gelişte hız',(np.linalg.norm(y[[0,2]])*120/50).round(1))
    if not f.endswith(sys.argv[0] and '10_01.bvh') and f!=sys.argv[-1]: pass
    # ayağın vuruş anındaki yönü ileri kabul edilir
    fv=X[t+3,ix(('LeftFoot','RightFoot')[sg])]-X[t-3,ix(('LeftFoot','RightFoot')[sg])]; a=-np.arctan2(fv[0],fv[2]); Y=np.array([[math.cos(a),0,math.sin(a)],[0,1,0],[-math.sin(a),0,math.cos(a)]])
    kar=[k for k in range(t-108,t+97,4)]; kar=[min(max(k,1),len(X)-1) for k in kar]; Q=np.zeros((len(kar),len(KEM),3,3)); sc=KP[0][1]/ (X[0,ix('Hips'),1]-min(X[0,ix(k),1] for k in ('LeftToeBase','RightToeBase'))+.0) if 0 else 1
    for j,k in enumerate(KEM):
        e=ix(ES[k]); H=np.eye(3); s=k.split(' ')
        if len(s)==2 and s[1] in COC: c=f'{s[0]} {COC[s[1]]}'; H=hiza(KP[KEM.index(c)]-KP[j],X[0,ix(ES[c])]-X[0,e])
        elif len(s)==2 and s[1] in('Hand',): H=hiza(KP[j]-KP[KEM.index(s[0]+' Forearm')],X[0,e]-X[0,ix(ES[s[0]+' Forearm'])])
        elif len(s)==2 and s[1]=='Toe0': H=hiza(KP[j]-KP[KEM.index(s[0]+' Foot')],X[0,e]-X[0,ix(ES[s[0]+' Foot'])])
        for n,q in enumerate(kar): Q[n,j]=Y@W[q,e]@T0[e].T@H
    P=np.array([Y@X[q,ix('Hips')] for q in kar]); XX=yer(Q,P*0); alt=np.array([min(ayak(XX,Q,s)[i][n,1] for s in 'LR' for i in (0,1)) for n in range(len(kar))]); P2=np.stack([P[:,0]-P[27,0],-alt,P[:,2]-P[27,2]],1)
    nm='sut'+f[-9:-4]; out[nm+'_q']=sik(Q); out[nm+'_p']=P2; out[nm+'_m']=np.array([0,0,len(kar)/30,0]); print('  kalça y',P2[:,1].min().round(2),P2[:,1].max().round(2),'z',P2[0,2].round(2),P2[-1,2].round(2))
np.savez(f'{O}/hareket.npz',**out)
