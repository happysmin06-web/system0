# 여는 그림 19장: 앱을 ?splash 로 열어 선 그림과 시계를 찍고, 바탕은 셈해서 깐다. gen.py [앱 폴더] → 앱 폴더/splash/*.png (폴더 안의 옛 그림은 지운다)
import sys, subprocess, time, os
from devices import items, fname
from bgmath import bgg
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
PORT=8893;APP=sys.argv[1] if len(sys.argv)>1 else os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.makedirs(os.path.join(APP,'splash'),exist_ok=True)
for f in os.listdir(os.path.join(APP,'splash')): os.remove(os.path.join(APP,'splash',f))
srv=subprocess.Popen([sys.executable,"-m","http.server",str(PORT),"-d",APP],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.8)
HIDE="html.spl #splash{background:transparent!important}html,body{background:transparent!important}main,#bgx,#sbar,#nav{display:none!important}body::before{display:none!important}"
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'))
    for w,h,d,o in items():
        ctx=b.new_context(viewport={"width":w,"height":h},device_scale_factor=d,service_workers="block")
        pg=ctx.new_page();pg.goto(f"http://localhost:{PORT}/index.html?splash")
        pg.wait_for_function("(()=>{const i=document.querySelector('#splash img');return i&&i.complete&&i.naturalWidth>0})()")
        pg.add_style_tag(content=HIDE);pg.wait_for_timeout(120)
        fg=np.asarray(Image.open(__import__('io').BytesIO(pg.screenshot(omit_background=True))).convert('RGBA'),np.float64)/255
        H,W=fg.shape[:2];bg=bgg(W,H)
        out=bg*(1-fg[...,3:])+fg[...,:3]*fg[...,3:]
        Image.fromarray((np.clip(out,0,1)*255+.5).astype(np.uint8)).save(os.path.join(APP,fname(w,h,d,o)),optimize=True)
        ctx.close()
    b.close()
finally: srv.kill()
print('ok')
