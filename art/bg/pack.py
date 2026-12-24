# make.sh 가 뽑은 큰 그림(ppm)을 앱에 넣는 크기의 webp 로: pack.py [ppm 폴더] [넣을 폴더]
from PIL import Image
import os,sys
import numpy as np
def tone(im,k,c):
    a=np.arange(256)/255.;l=np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4);o=k*l/(1+c*l);t=np.where(o<=.0031308,o*12.92,1.055*o**(1/2.4)-.055);return im.convert('RGB').point([int(v*255+.5) for v in t]*3)
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
O=(sys.argv[1] if len(sys.argv)>1 else "/tmp/oreuda-bg")+"/";D=(sys.argv[2] if len(sys.argv)>2 else R+"/bg")+"/"
for n in ("space","aurora","dusk","cloud"):
    for k,sz in (("t",(1290,2796)),("w",(2400,2400))):
        f=O+f"{n}.{k}.ppm"
        if not os.path.exists(f) or os.path.getsize(f)<1000:continue
        try:im=Image.open(f);im.load()
        except Exception as e:print(n,k,"아직",e);continue
        im=im.resize(sz,Image.LANCZOS)
        if n=='aurora':im=tone(im,.74,.85)
        g=D+n+("-w" if k=="w" else "")+".webp";im.save(g,quality=90,method=6);print(g.split('/')[-1],os.path.getsize(g)//1024,"KB")
        if k=="t":
            t=im.resize((180,390),Image.LANCZOS).crop((0,84,180,390));t.save(D+n+"-s.webp",quality=86,method=6)
