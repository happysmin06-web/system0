# 앱 아이콘과 처음 화면 그림: 먼저 glyph.py(글자를 크롬으로 그림), 그다음 make.py(유리 고리). 결과는 OUT 폴더(기본 /tmp/oreuda-icon)
import os
from glass2 import *
OUT=os.environ.get('OUT','/tmp/oreuda-icon')
# 아이콘(남보라 바탕): 2048로 그려 줄임
big=opaque(2048,glyph=OUT+'/g2k.png',gscale=0.9)
im=Image.fromarray((big*255+0.5).astype(np.uint8))
for n in (1024,512,192,180): im.resize((n,n),Image.LANCZOS).save(f'{OUT}/o-{n}.png')
# 안드로이드 둥근 가면용: 가운데 80% 안에(고리 0.76 × 0.8)
mk=opaque(2048,Rg=0.76*0.8,glyph=OUT+'/g2k.png',gscale=0.9*0.8,RW=0.055*0.8,band=0.32)
Image.fromarray((mk*255+0.5).astype(np.uint8)).resize((512,512),Image.LANCZOS).save(f'{OUT}/o-maskable-512.png')
# 가장 작은 탭 아이콘: 글자 없이 산 · 분침 · 초침, 테두리 굵게
sm_=opaque(1024,glyph=OUT+'/gsmall.png',gscale=0.9,RW=0.08,band=0.4)
Image.fromarray((sm_*255+0.5).astype(np.uint8)).resize((32,32),Image.LANCZOS).save(f'{OUT}/o-32.png')
# 처음 화면 그림: 투명 바탕(1080 = 360px × 3)
hero=rgba(2160,glyph=OUT+'/g2k.png',gscale=0.9)
save(hero,f'{OUT}/hero.webp',1080);save(hero,f'{OUT}/hero.png',1080)
print('ok',OUT)
