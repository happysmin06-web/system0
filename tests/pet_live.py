# pet_live.py 앱 포트 출력 "js" 간격ms 장수 칸수 x y w h [탭] [배경] : 진짜 시간으로 흐르는 화면을 찍는다
import subprocess,sys,time,json,io,os
A=sys.argv[1:]; sys.argv=sys.argv[:1]
from playwright.sync_api import sync_playwright
from common import CHROME, sample
from ui7 import at
from PIL import Image
app,port,out,EV=A[0],A[1],A[2],A[3]; DT=int(A[4]); N=int(A[5]); C=int(A[6]); X,Y,W,H=[int(v) for v in A[7:11]]; TAB=A[11] if len(A)>11 else 'rec'; BG=A[12] if len(A)>12 else 'space'
HH=[int(x) for x in os.environ.get('HM','16:50').split(':')]; DAY=int(os.environ.get('DAY','23')); Z=float(os.environ.get('Z','0.5')); PRE=int(os.environ.get('PRE','1700')); SF=float(os.environ.get('SF','3')); FIRST=os.environ.get('FIRST')
srv=subprocess.Popen([sys.executable,"-m","http.server",port,"-d",app],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.6)
D=sample()
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME,args=["--use-angle=swiftshader","--enable-unsafe-swiftshader"]);cx=b.new_context(viewport={"width":402,"height":874},device_scale_factor=SF,has_touch=True,is_mobile=True,timezone_id="Asia/Seoul",locale="ko-KR",service_workers="block");g=cx.new_page();er=[];g.on("pageerror",lambda e:er.append(str(e)))
    cx.new_cdp_session(g).send("Emulation.setSafeAreaInsetsOverride",{"insets":{"top":59,"topMax":59,"bottom":34,"bottomMax":34}})
    g.clock.set_fixed_time(at(2026,12,DAY,HH[0],HH[1])); g.goto(f"http://localhost:{port}/index.html"); g.evaluate("([s,b,d])=>{localStorage.clear();localStorage.setItem('sys7',JSON.stringify(s));localStorage.setItem('sys7-browser-ok','1');localStorage.setItem('sys7-bg',b);if(d)localStorage.setItem('sys7-pet',d);localStorage.setItem('sys7-help','{\"hi\":1,\"sh\":{}}')}",[D,BG,'' if FIRST else f'2026-12-{DAY}']); g.reload(); g.wait_for_timeout(PRE)
    if TAB!='-': g.evaluate("t=>{go(t);scrollTo(0,0);clearTimeout(HLT);helpTick=()=>{}}",TAB); g.wait_for_timeout(300)
    g.evaluate("ev=>{(new Function(ev))();0}",EV); ims=[];log=[];t0=time.time()
    for i in range(N):
        ims.append(Image.open(io.BytesIO(g.screenshot(clip={"x":X,"y":Y,"width":W,"height":H}))).convert('RGB')); log.append(g.evaluate("()=>PET.pose+'/'+(PET.rg||0).toFixed(2)+(PET.pal||'')+'/'+(PET.c?PET.c.k:'-')")); g.wait_for_timeout(DT)
    w,h=[int(v*Z) for v in ims[0].size]; R=Image.new('RGB',(C*(w+4),((N+C-1)//C)*(h+4)),'#666')
    for i,m in enumerate(ims): R.paste(m.resize((w,h),Image.LANCZOS),((i%C)*(w+4),(i//C)*(h+4)))
    R.save(out); print(R.size,'오류',er[:3],round(time.time()-t0,1),'초'); print(' '.join(log)[:1500]); b.close()
finally: srv.kill()
