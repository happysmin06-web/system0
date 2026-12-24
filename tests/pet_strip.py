# pet_strip.py 앱 포트 출력 "시작 js" "매 장면 js(T)" 준비초 간격 장수 [칸수] [배경] [탭] [x0] [너비] [높이]
import subprocess,sys,time,json,io,os
A=sys.argv[1:]; sys.argv=sys.argv[:1]
from playwright.sync_api import sync_playwright
from common import CHROME, sample
from ui7 import at
from PIL import Image
app,port,out,EV,TK=A[0],A[1],A[2],A[3],A[4]; PRE=float(A[5]); DT=float(A[6]); N=int(A[7]); C=int(A[8]) if len(A)>8 else 8; BG=A[9] if len(A)>9 else 'space'; TAB=A[10] if len(A)>10 else 'rec'; X0=float(A[11]) if len(A)>11 else 200; W=int(A[12]) if len(A)>12 else 110; H=int(A[13]) if len(A)>13 else 110
HH=[int(x) for x in os.environ.get('HM','16:50').split(':')]; DAY=int(os.environ.get('DAY','23')); FOL=os.environ.get('FOL'); DY=float(os.environ.get('DY','0')); Z=float(os.environ.get('Z','0.6'))
srv=subprocess.Popen([sys.executable,"-m","http.server",port,"-d",app],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.6)
D=sample()
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME,args=["--use-angle=swiftshader","--enable-unsafe-swiftshader"]);cx=b.new_context(viewport={"width":402,"height":874},device_scale_factor=3,has_touch=True,is_mobile=True,timezone_id="Asia/Seoul",locale="ko-KR",service_workers="block");g=cx.new_page();er=[];g.on("pageerror",lambda e:er.append(str(e)))
    cx.new_cdp_session(g).send("Emulation.setSafeAreaInsetsOverride",{"insets":{"top":59,"topMax":59,"bottom":34,"bottomMax":34}})
    g.clock.set_fixed_time(at(2026,12,DAY,HH[0],HH[1])); g.goto(f"http://localhost:{port}/index.html"); g.evaluate("([s,b,d])=>{localStorage.clear();localStorage.setItem('sys7',JSON.stringify(s));localStorage.setItem('sys7-browser-ok','1');localStorage.setItem('sys7-bg',b);localStorage.setItem('sys7-pet','2026-12-'+d);localStorage.setItem('sys7-help','{\"hi\":1,\"sh\":{}}')}",[D,BG,DAY]); g.reload(); g.wait_for_timeout(1700)
    g.evaluate("([t,x])=>{go(t);scrollTo(0,0);const P=PET;cancelAnimationFrame(P.raf);P.raf=-1;clearTimeout(P.itm);clearTimeout(HLT);petDoze=()=>{};helpTick=()=>{};P.mode='rest';P.Q=[];P.c=null;P.srf=petNav();petFix(true);P.x=x;P.y=P.srf.y-P.R;P.r=0;P.dir=1;P.K=null;P.kr=false;P.rg=P.ih=0;petP('csit');for(let i=0;i<60;i++)petStep(1/120);petPut()}",[TAB,X0]); g.wait_for_timeout(400)
    g.evaluate("([ev,tk])=>{window.EVF=new Function(ev);window.TKF=new Function('T',tk);window.TT=0;window.adv=s=>{const n=Math.round(s*120);for(let i=0;i<n;i++){TT+=1/120;TKF(TT);petStep(1/120)}if(!isFinite(PET.x+PET.y+PET.K.hx))throw Error('깨짐');petPut();return [PET.x,PET.y-(PET.fix?0:scrollY-PET.oy),PET.pose,+PET.rg.toFixed(2),+PET.rl.toFixed(2),PET.mode]};EVF();0}",[EV,TK])
    ims=[];log=[]
    if PRE>0: g.evaluate("s=>adv(s)",PRE)
    cx0=None
    for i in range(N):
        r=g.evaluate("s=>adv(s)",DT); log.append(r); g.wait_for_timeout(15)
        if FOL or cx0 is None: cx0,cy0=r[0],r[1]
        x=min(max(0,cx0-W/2),402-W); y=min(max(0,cy0-H/2+DY),874-H)
        ims.append(Image.open(io.BytesIO(g.screenshot(clip={"x":x,"y":y,"width":W,"height":H}))).convert('RGB'))
    w,h=[int(v*Z) for v in ims[0].size]; R=Image.new('RGB',(C*(w+4),((N+C-1)//C)*(h+4)),'#666')
    for i,m in enumerate(ims): R.paste(m.resize((w,h),Image.LANCZOS),((i%C)*(w+4),(i//C)*(h+4)))
    R.save(out); print(R.size,'오류',er[:3]); print(' '.join(f"{r[2]}/{r[3]}/{r[4]}" for r in log)[:1500]); b.close()
finally: srv.kill()
