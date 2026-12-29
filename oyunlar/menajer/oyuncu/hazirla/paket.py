import numpy as np,json,struct,sys; from PIL import Image,ImageFilter
from scipy import ndimage as nd
O,R,C=sys.argv[1:4]; N=1024; A=R+'/Avatars/Professions/Sports_Male_'
def ac(p,n=N): return np.asarray(Image.open(p).convert('RGB').resize((n,n),Image.LANCZOS)).astype(float)
def yaz(a,ad,q=88,**k): Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(f'{C}/{ad}.webp',quality=q,method=6,**k)
# --- gövde haritaları
z=np.load(f'{O}/ras02.npz'); kem=z['kem']; bos=kem<0; ix=nd.distance_transform_edt(bos,return_distances=False,return_indices=True); kem=kem[tuple(ix)]
col=ac(A+'02/Textures/m301_body_color.tga'); nor=ac(A+'02/Textures/m301_body_normal.tga'); y,x=np.mgrid[0:N,0:N]/N; xs=np.minimum(x,1-x)
sort=((xs<.288)&(y<.2035))|((xs>=.288)&(xs<.322)&(y<.305)); tozluk=(xs<.262)&(y>=.312)&(y<.578); kolici=(xs>=.322)&(xs<.352)&(y<.302)
ayak=np.isin(kem,(12,13,20,21))&(y>.66); govde=((xs>=.334)&(y>=.07)&(y<.86))|((xs>=.262)&(xs<.42)&(y>=.302)&(y<.632))|kolici; govde&=~ayak&~sort&~tozluk; govde&=~((y>.632)&(xs<.32))
r,g,b=col.transpose(2,0,1); biye=govde&(r>120)&(g<95)&(b<80)&~((y>.605)&(y<.70)&(xs>.40)); biye=nd.binary_closing(nd.binary_opening(biye,iterations=1),iterations=3)&govde; biye=(biye&(xs<.285))|(govde&(((x-.5)/.043)**2+((y-.477)/.037)**2<1)); hem=sort&(y>.1935)&(xs<.288)
delik=govde&((x-.5)**2/.035**2+(y-.478)**2/.022**2<1)
# kumaş gölgesi: kırışık haritasından yükseklik (Poisson), yüksek geçiren süzgeç
gx=-(nor[...,0]/127.5-1); gy=(nor[...,1]/127.5-1); kum=govde|sort|tozluk; gx=np.where(kum,np.clip(gx,-.6,.6),0); gy=np.where(kum,np.clip(gy,-.6,.6),0); fx=np.fft.fftfreq(N)*2*np.pi; X,Y=np.meshgrid(fx,fx); D=X*X+Y*Y; D[0,0]=1
h=np.real(np.fft.ifft2((-1j*X*np.fft.fft2(gx)-1j*Y*np.fft.fft2(gy))/D)); h-=nd.gaussian_filter(h,22); sg=h[kum].std(); rs=np.random.default_rng(3); dok=((np.indices((N,N)).sum(0)%4<2)-.5)*5+rs.normal(0,2.2,(N,N))
gol=np.clip(205+np.clip(h/sg,-2.6,2.2)*17+gy*18+dok,110,252)
renk=col.copy(); 
for m in (govde,sort,tozluk): renk[m]=gol[m][:,None]
renk[delik]=60
# boş yerler en yakın dolu komşuyla doldurulur, küçültülünce kenar kararmaz
renk=np.where((bos&~kum&~ayak)[...,None],renk[tuple(ix)],renk)
# krampon renksizleştirilir, oyuncuya göre boyanır
lu=col@[.3,.59,.11]; renk[ayak]=np.clip(lu[ayak]*1.05,12,245)[:,None]
mas=np.zeros((N,N,3)); mas[govde,0]=255; mas[sort,1]=255; mas[tozluk,2]=255; mas[ayak]=[255,255,0]; mas[biye|hem]=[255,0,255]
yaz(renk,'govde_renk'); mas=nd.gaussian_filter(mas,(.9,.9,0)); yaz(mas,'govde_bolge',lossless=True); yaz(nor,'govde_kivrim',90); ten=np.median(col[(~kum)&(~ayak)&(~bos)],0); print('ten',ten)
bilgi={'ten':{'govde':ten.tolist()},'geo':{},'har':{}}; parca=[]; bas=0
def ekle(a):
    global bas
    a=np.ascontiguousarray(a); d=a.tobytes(); d+=b'\0'*(-len(d)%4); o=bas; parca.append(d); bas+=len(d); return [o,int(a.size),a.dtype.str[1:]]
# baş no: model, ten (yuzler.js TEN sırası 0 açık - 7 koyu), saç (0 siyah, 1 kahve, 2 kumral, 3 sarı, 4 kızıl), kellik, sakal, uzun saç
YUZ=[('Professions/Sports_Male_01',2,2,0,1,0),('Professions/Sports_Male_02',2,1,0,0,0),('Professions/Sports_Male_03',5,0,0,0,1),('Professions/Sports_Male_04',3,0,0,0,0),('Adults/Male_Adult_01',1,1,0,0,0),('Adults/Male_Adult_02',1,0,0,0,0),('Adults/Male_Adult_04',5,0,0,1,1),('Adults/Male_Adult_06',1,2,0,0,0),('Adults/Male_Adult_07',3,0,0,0,0),('Adults/Male_Adult_08',2,1,0,0,0),('Adults/Male_Adult_10',3,0,0,0,0),('Adults/Male_Adult_11',0,4,0,0,0),('Adults/Male_Adult_12',7,0,0,0,0),('Adults/Male_Adult_13',2,2,1,0,0),('Adults/Male_Adult_16',0,3,0,0,0),('Adults/Male_Adult_20',1,1,0,0,0),('Professions/Business_Male_02',1,0,0,0,0),('Professions/Business_Male_03',0,0,0,0,0),('Professions/Business_Male_04',2,1,1,0,0),('Professions/Business_Male_05',4,0,0,0,0),('Professions/Business_Male_06',2,0,0,0,0),('Professions/Medical_Male_01',2,1,0,1,0),('Professions/Police_Male_06',1,1,0,0,0),('Professions/Police_Male_07',1,0,0,1,0)]
def boyun(F,P,NO,U,SI,SW): # ince boyunlu başlarda yakanın içi boş görünmesin: gövdenin boyun kenarından içeri, boynun altına giren ten rengi halka
    yer=np.round(P,4); _,w=np.unique(yer,axis=0,return_inverse=True); w=w.ravel(); f=w[F]; e=np.sort(np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),1); q,c=np.unique(e,axis=0,return_counts=True); k=[int(np.where(w==i)[0][0]) for i in np.unique(q[c==1])]; k=np.array([i for i in k if abs(P[i,0])<.2 and P[i,1]>1.4])
    o=P[k].mean(0); k=k[np.argsort(np.arctan2(P[k,2]-o[2],P[k,0]-o[0]))]; n=len(k); ten=int(np.argmin(np.abs(P[:,0]-.42)+np.abs(NO[:,2]-1)*.1)); dis=P[k].copy(); dis[:,1]-=.006; ic=o+(P[k]-o)*[.45,1,.45]; ic[:,1]-=.008
    t=np.array([x for i in range(n) for x in ((i,n+i,(i+1)%n),((i+1)%n,n+i,n+(i+1)%n))])+len(P); V=np.concatenate([P,dis,ic]); 
    if np.cross(V[t[0,1]]-V[t[0,0]],V[t[0,2]]-V[t[0,0]])[1]<0: t=t[:,::-1]
    r=(P[k]-o)*[1,0,1]; r/=np.linalg.norm(r,axis=1)[:,None]; r=r*.95+[0,.3,0]; return np.concatenate([F,t]),V,np.concatenate([NO,r,r]),np.concatenate([U,np.repeat(U[[ten]],2*n,0)]),np.concatenate([SI,SI[k],SI[k]]),np.concatenate([SW,SW[k],SW[k]])
def geo(ad,g,lv,mat):
    F=g[f'T{lv}_{mat}']; F=F[g[f'P{lv}'][F][:,:,1].max(1)>1.5] if ad[:3]=='bas' else F; u,inv=np.unique(F,return_inverse=True); F=inv.reshape(F.shape); P,NO,U,SI,SW=(g[f'{x}{lv}'][u] for x in ('P','N','U','SI','SW')); F,P,NO,U,SI,SW=boyun(F,P,NO,U,SI,SW) if ad=='govde' else (F,P,NO,U,SI,SW); print(ad,lv,len(u),len(F),'y',P[:,1].min().round(2),P[:,1].max().round(2)); w=np.round(SW*255); w[:,0]+=255-w.sum(1)
    bilgi['geo'].setdefault(ad,[]).append({'P':ekle(np.round(P*16000).astype('<i2')),'N':ekle(np.round(NO*127).astype('i1')),'U':ekle(np.round(np.clip(U,0,1)*65535).astype('<u2')),'si':ekle(SI.astype('u1')),'sw':ekle(w.astype('u1')),'F':ekle(F.astype('<u2'))})
import glob; bilgi['yuz']={}
for k,(m,*oz) in enumerate(YUZ,1):
    g=np.load(f"{O}/g_{m.split('/')[1]}.npz"); mats=list(g['mat']); T=glob.glob(f'{R}/Avatars/{m}/Textures/*_head_color.tga')[0][:-14]; bul=lambda s:next((i for i,q in enumerate(mats) if s in q),None); sac=bul('opac'); bilgi['yuz'][k]=[*oz,int(sac is not None)]
    for lv in range(3):
        if k==2: geo('govde',g,lv,bul('body'))
        geo(f'bas{k}',g,lv,bul('head'))
        if sac is not None: geo(f'sac{k}',g,lv,sac)
    c=ac(T+'head_color.tga'); yaz(c,f'bas{k}_renk',84); yaz(ac(T+'head_normal.tga',512),f'bas{k}_kivrim',82); or_=lambda a,b: np.median(c[int(a*N):int(b*N),int(.42*N):int(.58*N)].reshape(-1,3),0); t=or_(.70,.74); bilgi['ten'][k]=(t if t.sum()>200 else or_(.55,.59)).tolist() # boyun dibi; doku orada bitiyorsa boynun ortası
    if sac is not None: Image.open(T+'opacity_color.tga').convert('RGBA').resize((512,512),Image.LANCZOS).save(f'{C}/sac{k}.webp',quality=84,method=6)
g=np.load(f'{O}/g_Sports_Male_02.npz'); bilgi['kem']=g['kem'].round(4).tolist(); bilgi['ust']=g['ust'].tolist()
H=np.load(f'{O}/hareket.npz')
for a in sorted({k[:-2] for k in H.files}):
    if a.startswith('sut') and a not in ('sut11_01','sut10_06') or a in ('sevinc1','sevinc2','yuru2'): continue # oyunda kullanılmayanlar
    bilgi['har'][{'sut11_01':'sut','sut10_06':'pas'}.get(a,a)]={'n':len(H[a+'_q']),'q':ekle(np.round(H[a+'_q']*32767).astype('<i2')),'p':ekle(np.round(H[a+'_p']*10000).astype('<i2')),'m':H[a+'_m'].round(4).tolist()}
import base64; bilgi['veri']=base64.b64encode(b''.join(parca)).decode(); open(f'{C}/oyuncu.json','w').write(json.dumps(bilgi,separators=(',',':')))

