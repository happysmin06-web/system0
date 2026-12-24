# 오르다 유리 시계(H1): 아이콘 · 처음 화면 그림. 고리는 안에 든 것의 색을 비춘다(아래 왼쪽 민트 = 르와 산, 위 흰빛 = 다와 분침, 오른쪽 금빛 = 초침)
import numpy as np, cv2
from PIL import Image
H1=[(180,'#33C6E0'),(140,'#7FE9F0'),(100,'#F4FFFD'),(70,'#FFF4D6'),(28,'#FFCF6B'),(-5,'#FFE2A0'),(-40,'#7DF2CF'),(-90,'#D8FFF2'),(-150,'#3FDDBE'),(-180,'#33C6E0')]
def hexc(h): return np.array([int(h[i:i+2],16) for i in (1,3,5)],dtype=np.float32)/255
def sm(e0,e1,x):
    t=np.clip((x-e0)/(e1-e0),0,1);return t*t*(3-2*t)
def palette(th,P=H1):
    angs=np.array([a for a,_ in P],dtype=np.float32)[::-1];cols=np.array([hexc(c) for _,c in P],dtype=np.float32)[::-1]
    out=np.zeros(th.shape+(3,),np.float32)
    for k in range(3): out[...,k]=np.interp(th,angs,cols[:,k])
    return out
def layers(N,Rg=0.76,RW=0.055,band=0.32,disp=0.003,glyph=None,gscale=0.9,glow=0.28):
    y,x=np.mgrid[0:N,0:N].astype(np.float32);u=(x+.5)/N*2-1;v=(y+.5)/N*2-1
    r=np.hypot(u,v);th=np.degrees(np.arctan2(-v,u));pal=palette(th)
    ins=sm(Rg+0.003,Rg-0.003,r)
    L=0.42+0.58*np.maximum(np.exp(-((th-95)/38)**2),np.exp(-((th+90)/28)**2))
    L=L+0.25*np.exp(-((th-180)/25)**2)+0.25*np.exp(-((th+180)/25)**2)
    light=np.zeros((N,N,3),np.float32)
    for k,dr in enumerate((disp,0.0,-disp)):
        d=(Rg+dr)-r
        F=np.where(d>=0,np.exp(-np.clip(d,0,9)/RW),np.exp(np.clip(d,-9,0)/0.006))
        light[...,k]+=F*L*pal[...,k]*0.95
    bd=np.exp(-((Rg-r-0.07)/0.045)**2)*(r<Rg)
    light+=bd[...,None]*pal*band*(0.6+0.4*L[...,None])
    ring=np.exp(-((r-(Rg-0.088))/0.0075)**2)*(0.35+0.65*L)
    light+=ring[...,None]*pal*0.42
    H1_=np.exp(-((th-102)/20)**2)*np.exp(-((r-(Rg-0.032))/0.020)**2)
    H2_=np.exp(-((th+86)/11)**2)*np.exp(-((r-(Rg-0.024))/0.016)**2)
    H3_=np.exp(-((th-47)/5)**2)*np.exp(-((r-(Rg-0.012))/0.009)**2)
    light+=(H1_*0.85+H2_*1.25+H3_*0.7)[...,None]
    halo=np.where(r>Rg,np.exp(-(r-Rg)/0.03),0)*0.22
    light+=halo[...,None]*pal*L[...,None]
    g=None
    if glyph is not None:
        g=np.array(Image.open(glyph).convert('RGBA').resize((N,N),Image.LANCZOS),np.float32)/255
        if gscale!=1.0:
            M=cv2.getRotationMatrix2D((N/2,N/2),0,gscale);g=cv2.warpAffine(g,M,(N,N),flags=cv2.INTER_LINEAR)
        gl=cv2.GaussianBlur(g[...,3],(0,0),N*0.012)
        light+=gl[...,None]*glow*np.array([0.85,0.9,1.0],np.float32)
    return dict(r=r,u=u,v=v,ins=ins,light=light,g=g)
def tile(N,bg0='#332C70',bg1='#181433'):
    y,x=np.mgrid[0:N,0:N].astype(np.float32);u=(x+.5)/N*2-1;v=(y+.5)/N*2-1;r=np.hypot(u,v)
    t=np.clip((u*0.35+v*0.65+1)/2,0,1)[...,None];img=hexc(bg0)*(1-t)+hexc(bg1)*t
    return img*(1-0.18*np.clip(r-0.6,0,1)[...,None])
def opaque(N,Rg=0.76,glyph=None,gscale=0.9,tint=(0.10,0.09,0.20),**kw):
    Ly=layers(N,Rg=Rg,glyph=glyph,gscale=gscale,**kw);img=tile(N)
    ins=Ly['ins'][...,None];r=Ly['r'][...,None]
    inner=img*0.80+np.array(tint,np.float32)*0.35;inner=inner*(0.90+0.10*np.clip(r/Rg,0,1))
    img=img*(1-ins)+inner*ins+Ly['light']
    if Ly['g'] is not None:
        a=Ly['g'][...,3:4];img=img*(1-a)+Ly['g'][...,:3]*a
    return np.clip(img,0,1)
def rgba(N,Rg=0.76,glyph=None,gscale=0.9,tint=(0.10,0.09,0.20),**kw):
    Ly=layers(N,Rg=Rg,glyph=glyph,gscale=gscale,**kw)
    a_i=Ly['ins']*0.22;P=(np.array(tint,np.float32)*1.6)[None,None,:]*a_i[...,None];A=a_i.copy()
    Lt=Ly['light'];aL=np.clip(Lt.max(axis=2),0,1);PL=np.minimum(Lt,aL[...,None])
    P=PL+P*(1-aL[...,None]);A=aL+A*(1-aL)
    if Ly['g'] is not None:
        ag=Ly['g'][...,3];P=Ly['g'][...,:3]*ag[...,None]+P*(1-ag[...,None]);A=ag+A*(1-ag)
    C=np.where(A[...,None]>1e-4,P/np.maximum(A[...,None],1e-4),0)
    return np.clip(np.dstack([C,A]),0,1)
def save(arr,path,S):
    im=Image.fromarray((arr*255+0.5).astype(np.uint8));im=im.resize((S,S),Image.LANCZOS);im.save(path,**({'quality':88,'method':6} if path.endswith('.webp') else {}));return im
