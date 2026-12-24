# 홈 화면 앱으로 켠 것처럼(navigator.standalone) 실제로 열어 본다: standalone.py 앱폴더 포트 [찍을 이름]
import subprocess,sys,time,json
A=sys.argv[1:]; sys.argv=sys.argv[:1]; 
from playwright.sync_api import sync_playwright
from ui7 import at
from common import CHROME, sample
app,port=A[0],A[1]; shot=A[2] if len(A)>2 else None
srv=subprocess.Popen([sys.executable,"-m","http.server",port,"-d",app],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.6)
D=sample(); bad=0
def ok(n,c,x=''):
    global bad
    if not c: bad+=1
    print('  ' if c else 'FAIL',n,'' if c else x)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME)
    for hh,first in ((16,True),(16,False),(23,True)):
      for sa in (True,False):
        cx=b.new_context(viewport={"width":402,"height":874},device_scale_factor=2,has_touch=True,is_mobile=True,timezone_id="Asia/Seoul",locale="ko-KR",service_workers="block")
        if sa: cx.add_init_script("Object.defineProperty(Navigator.prototype,'standalone',{get:()=>true,configurable:true})")
        g=cx.new_page();er=[];g.on("pageerror",lambda e:er.append(str(e)))
        try:cx.new_cdp_session(g).send("Emulation.setSafeAreaInsetsOverride",{"insets":{"top":59,"topMax":59,"bottom":34,"bottomMax":34}})
        except Exception:pass
        g.clock.set_fixed_time(at(2026,12,23,hh,20)); g.goto(f"http://localhost:{port}/index.html")
        g.evaluate("([s,f])=>{localStorage.clear();localStorage.setItem('sys7',JSON.stringify(s));localStorage.setItem('sys7-browser-ok','1');if(!f)localStorage.setItem('sys7-pet','2026-12-23')}",[D,first]); g.reload(); 
        nm=f"{'홈 화면 앱' if sa else '브라우저'} · {hh}시 · {'오늘 처음' if first else '다시'}"
        g.wait_for_timeout(6500); v=g.evaluate("(()=>{const e=$('#pet');if(!e)return null;const r=e.getBoundingClientRect(),c=getComputedStyle(e),x=e.firstChild.getContext('2d').getImageData(0,0,e.firstChild.width,e.firstChild.height).data;let n=0;for(let i=3;i<x.length;i+=4)if(x[i]>40)n++;return{vis:c.visibility,disp:c.display,x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),nav:Math.round($('#nav').getBoundingClientRect().top),mode:PET.mode,px:n,cls:document.documentElement.className,spl:!!$('#splash')}})()")
        ok(f"{nm}: 시계 친구가 탭 막대 위에 보임", v and v["vis"]=="visible" and v["disp"]!="none" and v["mode"]!="off" and 0<v["x"]<402 and 0<v["y"]<v["nav"] and v["px"]>900, v)  # 고양이는 고리보다 작다(12.0)
        ok(f"{nm}: 여는 화면과 그 표시가 다 걷힘", not v["spl"] and "spl" not in v["cls"].split(), v)
        g.wait_for_function("PET.mode==='rest'&&!(PET.c&&PET.c.go)",timeout=6000)  # 쪽지 위로 뛰어오르는 0.3초 동안은 쪽지 뒤를 지난다
        q=g.evaluate("(()=>{const r=$('#pet i').getBoundingClientRect(),e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!(e&&e.closest('#pet'))})()"); ok(f"{nm}: 손가락이 닿음",q,q)
        if shot and sa: g.screenshot(path=f"{shot}_{hh}_{int(first)}.png")
        ok(f"{nm}: 오류 없음",not er,er[:2]); cx.close()
    b.close()
finally: srv.kill()
print('홈 화면 앱 시험 실패',bad)
