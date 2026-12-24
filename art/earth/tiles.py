# 지구 조각(45도 칸): 바닷가까지의 거리 s??.webp · 땅 색 c??.webp. 자료 폴더는 DATA, 넣을 곳은 OUT (기본: 저장소의 bg/e)
import json, numpy as np, cv2, os, time
from PIL import Image
DATA=os.environ.get("DATA","data");OUT=os.environ.get("OUT",os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))+"/bg/e");os.makedirs(OUT,exist_ok=True)
T=1024;P=T/45.;SS=4;MG=24   # 칸 하나 = 45도 · 1도 = 22.8점
def polys(fn,flt=None):
    R=[]
    for f in json.load(open(DATA+"/ne/geojson/"+fn))["features"]:
        if flt and not flt(f["properties"]):continue
        g=f["geometry"]
        for poly in ([g["coordinates"]] if g["type"]=="Polygon" else g["coordinates"]):
            rs=[np.asarray(r,float)[:,:2] for r in poly];a=rs[0];R.append((a[:,0].min(),a[:,1].min(),a[:,0].max(),a[:,1].max(),rs))
    return R
def ras(R,lo,la,ss=SS,mg=MG,T=T,P=P):
    """서쪽 경도 lo, 북쪽 위도 la에서 시작하는 칸(가장자리 mg점 덤)을 ss배로 칠한다"""
    n=(T+2*mg)*ss;m=np.zeros((n,n),np.uint8);x0=lo-mg/P;y0=la+mg/P;x1=lo+45+mg/P;y1=la-45-mg/P
    for a in R:
        if a[2]<x0 or a[0]>x1 or a[3]<y1 or a[1]>y0:continue
        cs=[np.round(np.c_[(r[:,0]-x0)*P*ss*16,(y0-r[:,1])*P*ss*16]).astype(np.int32) for r in a[4]]
        if len(cs)==1:cv2.fillPoly(m,cs,1,shift=4)
        else:
            q=np.zeros_like(m);cv2.fillPoly(q,cs,1,shift=4);m|=q
    return m
if __name__=="__main__":
    t=time.time();land=polys("ne_10m_land.geojson");lake=polys("ne_10m_lakes.geojson",lambda p:(p.get("scalerank") or 9)<=6);print("땅",len(land),"호수",len(lake))
    bm=Image.open(DATA+"/globe/example/img/earth-blue-marble.jpg").convert("RGB");tot=[0,0]
    for j in range(4):
        for i in range(8):
            lo=-180+45*i;la=90-45*j;m=ras(land,lo,la)
            if lo<=-180:m|=ras([(a[0]-360,a[1],a[2]-360,a[3],[r-[360,0] for r in a[4]]) for a in land if a[2]>179],lo,la)
            if lo>=135:m|=ras([(a[0]+360,a[1],a[2]+360,a[3],[r+[360,0] for r in a[4]]) for a in land if a[0]<-179],lo,la)
            w=ras(lake,lo,la);m[w>0]=0
            d=cv2.distanceTransform(m,cv2.DIST_L2,5)-cv2.distanceTransform(1-m,cv2.DIST_L2,5);d=cv2.resize(d/SS,(T+2*MG,T+2*MG),interpolation=cv2.INTER_AREA)[MG:-MG,MG:-MG]
            s=np.clip(127.5+d*127.5/8,0,255).round().astype(np.uint8)
            im=Image.fromarray(s);f=f"{OUT}/s{i}{j}.webp";im.convert("RGB").save(f,lossless=True,quality=100,method=6);tot[0]+=os.path.getsize(f)
            c=bm.crop((i*512,j*512,i*512+512,j*512+512));f=f"{OUT}/c{i}{j}.webp";c.save(f,quality=82,method=6);tot[1]+=os.path.getsize(f)
    print("바닷가 선",tot[0]//1024,"KB · 땅 색",tot[1]//1024,"KB",round(time.time()-t),"초");print({x:os.path.getsize(f"{OUT}/{x}")//1024 for x in ("s60.webp","s61.webp","s71.webp","c61.webp")})
