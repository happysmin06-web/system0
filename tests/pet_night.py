# pet_night.py 앱 포트 출력 시:분 장수 간격ms 칸수 [x y w h] : 밤에 앱을 새로 열어 진짜 시간으로 찍는다(여는 그림 없이)
import subprocess,sys,time,json,io,os
A=sys.argv[1:]; sys.argv=sys.argv[:1]
from playwright.sync_api import sync_playwright
from common import CHROME, sample
from ui7 import at
from PIL import Image
app,port,out=A[0],A[1],A[2]; HH=[int(x) for x in A[3].split(':')]; N=int(A[4]); DT=int(A[5]); C=int(A[6]); X,Y,W,H=[int(v) for v in A[7:11]] if len(A)>10 else (0,440,402,434)
Z=float(os.environ.get('Z','0.5')); EV=os.environ.get('EV',''); DAY=int(os.environ.get('DAY','24')); HELP=os.environ.get('HELP','{"hi":1,"sh":{"late":"2026-12-24"}}'); SA=os.environ.get('SA'); PRE=int(os.environ.get('PRE','300'))
srv=subprocess.Popen([sys.executable,"-m","http.server",port,"-d",app],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.6)
D=sample()
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME,args=["--use-angle=swiftshader","--enable-unsafe-swiftshader"]);cx=b.new_context(viewport={"width":402,"height":874},device_scale_factor=3,has_touch=True,is_mobile=True,timezone_id="Asia/Seoul",locale="ko-KR",service_workers="block");g=cx.new_page();er=[];g.on("pageerror",lambda e:er.append(str(e)))
    cx.new_cdp_session(g).send("Emulation.setSafeAreaInsetsOverride",{"insets":{"top":59,"topMax":59,"bottom":34,"bottomMax":34}})
    if SA: g.add_init_script("Object.defineProperty(navigator,'standalone',{get:()=>true})")
    g.clock.install(time=at(2026,12,DAY,HH[0],HH[1])); g.goto(f"http://localhost:{port}/index.html"); g.evaluate("([s,h])=>{localStorage.clear();localStorage.setItem('sys7',JSON.stringify(s));localStorage.setItem('sys7-browser-ok','1');localStorage.setItem('sys7-bg','space');localStorage.setItem('sys7-help',h)}",[D,HELP]); g.reload(); g.wait_for_timeout(PRE)
    if EV: g.evaluate("ev=>{(new Function(ev))();0}",EV)
    ims=[];log=[];t0=time.time()
    for i in range(N):
        t=time.time()-t0; ims.append(Image.open(io.BytesIO(g.screenshot(clip={"x":X,"y":Y,"width":W,"height":H}))).convert('RGB')); log.append('%.1f %s'%(t,g.evaluate("()=>PET.pose+'/'+(PET.pal||'고양이')+'/'+(PET.c?PET.c.k:'-')+'/'+(PET.srf||{}).id"))); d=DT/1000*(i+1)-(time.time()-t0)
        if d>0: g.wait_for_timeout(int(d*1000))
    w,h=[int(v*Z) for v in ims[0].size]; R=Image.new('RGB',(C*(w+4),((N+C-1)//C)*(h+4)),'#666')
    for i,m in enumerate(ims): R.paste(m.resize((w,h),Image.LANCZOS),((i%C)*(w+4),(i//C)*(h+4)))
    R.save(out); print(R.size,'오류',er[:3]); print('\n'.join(log)); b.close()
finally: srv.kill()
