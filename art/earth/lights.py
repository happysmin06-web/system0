# 도시 불빛의 자리와 밝기 l??.bin (tiles.py 다음에)
import json, numpy as np, cv2, os, time
from PIL import Image
from tiles import polys, ras, OUT, DATA
T=1024;P=T/45.;rng=np.random.default_rng(7)
im=np.asarray(Image.open(DATA+"/globe/example/img/earth-night.jpg").convert("RGB"),np.float32);L=np.clip(im[...,0]-.35*im[...,2]-6,0,None)/75
L=cv2.resize(L,(8192,4096),interpolation=cv2.INTER_CUBIC).clip(0,1.2)
# 그린란드 · 남극 · 사막의 흰 바탕이 빛으로 읽히지 않게: 밝은 파랑 땅은 뺀다
b=cv2.resize(im[...,2],(8192,4096));L*=np.clip((150-b)/60,0,1) if False else 1
L[:int((90-72)/180*4096)]=0;L[int((90+56)/180*4096):]=0
urb=polys("ne_10m_urban_areas.geojson");land=polys("ne_10m_land.geojson");C=[f["properties"] for f in json.load(open(DATA+"/ne/geojson/ne_10m_populated_places_simple.geojson"))["features"]]
blur=lambda a,s:cv2.GaussianBlur(a,(0,0),s,borderType=cv2.BORDER_REPLICATE)
U=np.zeros((4096,8192),np.float32);A=np.zeros((4096,8192),np.uint8)
for j in range(4):
    for i in range(8):
        lo=-180+45*i;la=90-45*j;U[j*T:j*T+T,i*T:i*T+T]=cv2.resize(ras(urb,lo,la,4,0).astype(np.float32),(T,T),interpolation=cv2.INTER_AREA);A[j*T:j*T+T,i*T:i*T+T]=cv2.resize(ras(land,lo,la,2,0).astype(np.float32),(T,T),interpolation=cv2.INTER_AREA)>.5
Q=np.zeros_like(U)
for c in C:
    x=int((c["longitude"]+180)*P);y=int((90-c["latitude"])*P);pop=max(c["pop_max"],1000)
    if 0<=y<4096:Q[y,x%8192]+=(pop/1e6)**.55
Nb=blur(L,6)        # 둘레 25킬로미터에 실제로 켜져 있던 빛
w=np.clip(.05+Nb*9,0,1)
city=(blur(Q,1.6)*9+blur(Q,4)*20)
core=np.clip(blur(U,2.2),0,1)
D=U*(.30+.70*core)*(.25+.75*np.clip(city,0,1))*w*1.0+L*.55+np.clip(city,0,.9)*.35*w
# 도시 둘레의 읍내 · 길 · 마을: 사람이 사는 곳 가까이 옅게 흩어진다
H=blur(np.clip(U*w+L*.8+city*.2*w,0,1),11)*.6+blur(np.clip(U*w+L*.8,0,1),26)*.4
vil=np.clip(H*3.2,0,1)**.8*A
tot=0;num=0;cs=np.cos(np.radians(90-(np.arange(4096)+.5)/P))[:,None]
for j in range(4):
    for i in range(8):
        d=D[j*T:j*T+T,i*T:i*T+T];v=vil[j*T:j*T+T,i*T:i*T+T];k=cs[j*T:j*T+T]
        n1=rng.poisson(np.clip(d*1.55,0,2.6)*k);n2=rng.poisson(v*.135*k)
        ys,xs=np.nonzero(n1);r1=np.repeat(np.arange(len(ys)),n1[ys,xs]);b1=np.clip(d[ys,xs][r1]*rng.lognormal(-.35,.62,len(r1)),.04,1.6)
        y2,x2=np.nonzero(n2);r2=np.repeat(np.arange(len(y2)),n2[y2,x2]);b2=np.clip(.10*rng.lognormal(0,.75,len(r2))*(.5+v[y2,x2][r2]),.02,.7)
        X=np.r_[xs[r1]+rng.random(len(r1)),x2[r2]+rng.random(len(r2))]/T;Y=np.r_[ys[r1]+rng.random(len(r1)),y2[r2]+rng.random(len(r2))]/T;B=np.r_[b1,b2]
        o=np.argsort(np.floor(Y*64)*64+np.floor(X*64),kind="stable");X,Y,B=X[o],Y[o],B[o];n=len(X)
        buf=np.concatenate([(X*65535).round().astype('<u2').view(np.uint8),(Y*65535).round().astype('<u2').view(np.uint8),np.clip(np.sqrt(B/1.6)*255,1,255).round().astype(np.uint8)]).tobytes()
        f=f"{OUT}/l{i}{j}.bin";open(f,"wb").write(buf);tot+=len(buf);num+=n
print("불빛",num,"개",tot//1024,"KB",{x:os.path.getsize(f"{OUT}/{x}")//5 for x in ("l61.bin","l71.bin","l60.bin","l70.bin")})
# 눈으로 보기: 동아시아
def view(lo0,lo1,la0,la1,s=24):
    w_,h_=int((lo1-lo0)*s),int((la1-la0)*s);o=np.zeros((h_,w_),np.float32)
    for j in range(4):
        for i in range(8):
            d=np.frombuffer(open(f"{OUT}/l{i}{j}.bin","rb").read(),np.uint8);n=len(d)//5;X=d[:2*n].view('<u2')/65535*45-180+45*i;Y=90-45*j-d[2*n:4*n].view('<u2')/65535*45;B=(d[4*n:]/255.)**2*1.6
            k=(X>lo0)&(X<lo1)&(Y>la0)&(Y<la1);np.add.at(o,(((la1-Y[k])*s).astype(int).clip(0,h_-1),((X[k]-lo0)*s).astype(int).clip(0,w_-1)),B[k])
    o=np.clip(cv2.GaussianBlur(o,(0,0),.8)*2.2+cv2.GaussianBlur(o,(0,0),4)*.6,0,1)**.6;return np.stack([o*255,o*200,o*110],2).astype(np.uint8)
Image.fromarray(view(114,146,28,46)).save("/tmp/l.png")
