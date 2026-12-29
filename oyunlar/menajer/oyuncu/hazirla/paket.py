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
BASK={'1':('01','m021'),'2':('02','m301'),'3':('03','m300'),'4':('04','m026')}
def geo(ad,g,lv,mat):
    F=g[f'T{lv}_{mat}']; F=F[g[f'P{lv}'][F][:,:,1].max(1)>1.5] if ad[:3]=='bas' else F; u,inv=np.unique(F,return_inverse=True); F=inv.reshape(F.shape); P=g[f'P{lv}'][u]; print(ad,lv,len(u),len(F),'y',P[:,1].min().round(2),P[:,1].max().round(2)); W=g[f'SW{lv}'][u]; w=np.round(W*255); w[:,0]+=255-w.sum(1); U=g[f'U{lv}'][u]
    bilgi['geo'].setdefault(ad,[]).append({'P':ekle(np.round(P*16000).astype('<i2')),'N':ekle(np.round(g[f'N{lv}'][u]*127).astype('i1')),'U':ekle(np.round(np.clip(U,0,1)*65535).astype('<u2')),'si':ekle(g[f'SI{lv}'][u].astype('u1')),'sw':ekle(w.astype('u1')),'F':ekle(F.astype('<u2'))})
for k,(n,m) in BASK.items():
    g=np.load(f'{O}/g{n}.npz'); T=A+f'{n}/Textures/{m}_'; mats=list(g['mat']); print(n,mats)
    for lv in range(3):
        if n=='02': geo('govde',g,lv,[i for i,q in enumerate(mats) if 'body' in q][0])
        geo('bas'+k,g,lv,[i for i,q in enumerate(mats) if 'head' in q][0])
        if n=='03': geo('sac3',g,lv,[i for i,q in enumerate(mats) if 'opac' in q][0])
    c=ac(T+'head_color.tga'); yaz(c,f'bas{k}_renk'); yaz(ac(T+'head_normal.tga',512),f'bas{k}_kivrim',86); q=c[int(.70*N):int(.74*N),int(.42*N):int(.58*N)].reshape(-1,3); bilgi['ten'][k]=np.median(q,0).tolist(); print('yüz teni',bilgi['ten'][k])
    if n=='03': im=Image.open(T+'opacity_color.tga'); print('saç',im.mode,im.size); im.convert('RGBA').resize((512,512),Image.LANCZOS).save(f'{C}/sac3.webp',quality=86,method=6)
g=np.load(f'{O}/g02.npz'); bilgi['kem']=g['kem'].round(4).tolist(); bilgi['ust']=g['ust'].tolist()
H=np.load(f'{O}/hareket.npz')
for a in sorted({k[:-2] for k in H.files}):
    if a.startswith('sut') and a not in ('sut11_01','sut10_06'): continue
    bilgi['har'][{'sut11_01':'sut','sut10_06':'pas'}.get(a,a)]={'n':len(H[a+'_q']),'q':ekle(np.round(H[a+'_q']*32767).astype('<i2')),'p':ekle(np.round(H[a+'_p']*10000).astype('<i2')),'m':H[a+'_m'].round(4).tolist()}
j=json.dumps(bilgi,separators=(',',':')).encode(); j+=b' '*(-len(j)%4); open(f'{C}/oyuncu.bin','wb').write(struct.pack('<I',len(j))+j+b''.join(parca))

for a,b,w,h in (('cim2','cim',1024,1024),('gok_kloofendal_48d_partly_cloudy','gok',4096,512)): Image.open(f'{C}/../varlik/{a}.webp').convert('RGB').resize((w,h),Image.LANCZOS).save(f'{C}/{b}.webp',quality=84,method=6)
