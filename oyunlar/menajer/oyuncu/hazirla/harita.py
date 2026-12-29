import numpy as np; from PIL import Image,ImageDraw
import sys
O=sys.argv[1]; T=sys.argv[2]; N=1024
def raster(g,mat,lv=0,N=N):
    U=g[f'U{lv}'];P=g[f'P{lv}'];F=g[f'T{lv}_{mat}'];W=g[f'SI{lv}'][:,0]; pos=np.full((N,N,3),np.nan); kem=np.full((N,N),-1)
    for t in F:
        a=U[t]*[1,-1]*N+[0,N]; x0,y0=np.floor(a.min(0)).astype(int)-1; x1,y1=np.ceil(a.max(0)).astype(int)+1
        X,Y=np.meshgrid(np.arange(max(x0,0),min(x1,N)),np.arange(max(y0,0),min(y1,N))); 
        if X.size==0: continue
        d=(a[1,1]-a[2,1])*(a[0,0]-a[2,0])+(a[2,0]-a[1,0])*(a[0,1]-a[2,1])
        if abs(d)<1e-9: continue
        l0=((a[1,1]-a[2,1])*(X+.5-a[2,0])+(a[2,0]-a[1,0])*(Y+.5-a[2,1]))/d; l1=((a[2,1]-a[0,1])*(X+.5-a[2,0])+(a[0,0]-a[2,0])*(Y+.5-a[2,1]))/d; l2=1-l0-l1; m=(l0>-.02)&(l1>-.02)&(l2>-.02)
        pos[Y[m],X[m]]=l0[m][:,None]*P[t[0]]+l1[m][:,None]*P[t[1]]+l2[m][:,None]*P[t[2]]; kem[Y[m],X[m]]=W[t[0]]
    return pos,kem
if __name__=='__main__':
    g=np.load(f'{O}/g_Sports_Male_02.npz'); pos,kem=raster(g,0); np.savez(f'{O}/ras02.npz',pos=pos,kem=kem)
    a=Image.open(T).convert('RGB').resize((N,N)); d=ImageDraw.Draw(a)
    for y in range(0,N,102): d.line([(0,y),(N,y)],fill=(0,255,0)); d.text((2,y),f'{y/N:.2f}',fill=(255,255,0)); d.line([(y,0),(y,N)],fill=(0,255,0))
    b=np.nan_to_num(pos); c=np.zeros((N,N,3),np.uint8); c[...,0]=np.clip(b[...,1]/1.8*255,0,255); c[...,1]=np.where(np.isnan(pos[...,0]),0,(kem+2)*10); c[...,2]=((b[...,1]*20).astype(int)%2)*120
    g2=Image.new('RGB',(2048,1024)); g2.paste(a,(0,0)); g2.paste(Image.fromarray(c),(1024,0)); g2.save(f'{O}/har.jpg')
    for nm,(x,y) in dict(serit=(.31,.15),ust=(.5,.1),sort=(.1,.1),orta=(.5,.6),kol=(.3,.45),serit2=(.31,.05),alt=(.5,.8),dizal=(.1,.25),tozluk=(.1,.4),tozalt=(.1,.55),bot=(.3,.95),tab=(.27,.78)).items(): print(nm,pos[int(y*N),int(x*N)].round(2),kem[int(y*N),int(x*N)])
