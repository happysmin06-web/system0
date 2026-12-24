# 북쪽 하늘에 쓸 자료를 뽑는다: 은하수 밝기(mw.u16)와 별(stars.txt). 자료 폴더는 DATA (받는 곳은 art/README.md)
import json, math, os, numpy as np, cv2
DATA=os.environ.get('DATA','data')
N=3200; S=N/2/2.0   # 픽셀/라디안(입체 투영, 북극에서 90도까지 = 반지름 2)
def proj(ra,dec):   # 도 → 그림 좌표: 적경은 위에서 시계 방향
    th=np.radians(90-np.asarray(dec,float));r=2*np.tan(th/2)*S;a=np.radians(np.asarray(ra,float));return N/2+r*np.sin(a),N/2-r*np.cos(a)
# 은하수 밝기: 실제 등광도 다섯 겹(하늘에서 잰 경계)
M=1600;k=M/N;acc=np.zeros((M,M),np.float32)
for f in json.load(open(DATA+"/celestial/data/mw.json"))["features"]:
    lay=np.zeros((M,M),np.uint8)
    for poly in f["geometry"]["coordinates"]:
        for ring in poly:
            a=np.array(ring)
            if (a[:,1]<-60).all():continue
            x,y=proj(a[:,0],np.clip(a[:,1],-80,90));q=np.zeros((M,M),np.uint8);cv2.fillPoly(q,[np.c_[x*k,y*k].clip(-30000,30000).astype(np.int32)],1,lineType=cv2.LINE_8);lay^=q
    acc+=lay
print("겹 최대",acc.max(),"평균",acc.mean())
b=cv2.GaussianBlur(acc,(0,0),9)*.55+cv2.GaussianBlur(acc,(0,0),24)*.45
(b/5*65535).clip(0,65535).astype('<u2').tofile("mw.u16");cv2.imwrite("mw.png",(b/5*255).clip(0,255).astype(np.uint8))
# 별
def hms(s):h,m,x=s.replace('h','').replace('m','').replace('s','').split();return (float(h)+float(m)/60+float(x)/3600)*15
def dms(s):
    g=-1 if s[0] in '-−' else 1;d,m,x=s[1:].replace('°','').replace('′','').replace('″','').split();return g*(float(d)+float(m)/60+float(x)/3600)
R=[]
for s in json.load(open(DATA+"/bsc/bsc5-short.json")):
    if not s.get("RA") or not s.get("V"):continue
    ra,de,v=hms(s["RA"]),dms(s["Dec"]),float(s["V"]);T=float(s.get("K") or 7000)
    if de<-1:continue
    x,y=proj(ra,de);R.append((x,y,v,T,ra,de,s.get("N") or ""))
R.sort(key=lambda r:r[2]);open("stars.txt","w").write("\n".join(f"{r[0]:.3f} {r[1]:.3f} {r[2]:.2f} {r[3]:.0f}" for r in R));print("별",len(R));print([(r[6],r[2],round(r[4],1),round(r[5],1)) for r in R[:14]])
