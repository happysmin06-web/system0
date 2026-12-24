# 되풀이해 집고 던지기: 손을 안 따라오는 순간이 있으면 그때의 속사정을 적는다
import subprocess,sys,time,json,copy
app,port,N=sys.argv[1],sys.argv[2],int(sys.argv[3]); sys.argv=sys.argv[:1]
from playwright.sync_api import sync_playwright
from common import CHROME
from ui7 import at,cstore,BASE_RT
srv=subprocess.Popen([sys.executable,"-m","http.server",port,"-d",app],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.6)
S0=cstore([("2026-12-15",3.62,33.9,148,4),("2026-12-22",1.64,14.73,161,5)],extra={"mhr":198,"rhr":60}); S0["prof"]["d"]="2026-12-01"; S0["rt"]=copy.deepcopy(BASE_RT)
X={"sys7-bg":"space","sys7-help":'{"hi":1,"sh":{}}',"sys7-pet":"2026-12-23","sys7-lastbackup":"2026-12-20"}
CY="(()=>{const r=PET.el.lastChild.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})()"
ST="()=>{const P=PET;return{m:P.mode,p:P.pose,c:P.c&&P.c.k,raf:P.raf,hold:!!P.hold,x:+P.x.toFixed(1),y:+P.y.toFixed(1),fix:P.fix,srf:P.srf&&(P.srf.id+'/'+(P.srf.el&&(P.srf.el.className||P.srf.el.id))),n:window.__fn,in_:window.__in,tgt:window.__tg,hid:P.el.hidden,pe:getComputedStyle(P.el.lastChild).pointerEvents,vy:+P.vy.toFixed(0),hits:P.hits,sheet:SHEET.length,say:!!P.say,busy:petBusy()}}"
try:
  with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=CHROME); cx=b.new_context(viewport={"width":402,"height":874},timezone_id="Asia/Seoul",locale="ko-KR",service_workers="block",has_touch=True,is_mobile=True); p=cx.new_page(); er=[]; p.on("pageerror",lambda e:er.append(str(e))); p.goto(f"http://localhost:{port}/index.html"); J=p.evaluate; cd=cx.new_cdp_session(p)
    p.clock.set_fixed_time(at(2026,12,23,17,0)); J("([s,x])=>{localStorage.clear();localStorage.setItem('sys7',JSON.stringify(s));localStorage.setItem('sys7-browser-ok','1');Object.entries(x).forEach(([k,v])=>localStorage.setItem(k,v))}",[S0,X]); p.reload(); p.wait_for_timeout(700)
    J("()=>{clearTimeout(PET.itm);clearTimeout(HLT);window.__fn=0;const l=petLoop;petLoop=n=>{__fn++;l(n)};document.addEventListener('touchstart',v=>{const r=PET.el.lastChild.getBoundingClientRect(),t=v.touches[0];window.__in=t.clientX>=r.left&&t.clientX<=r.right&&t.clientY>=r.top&&t.clientY<=r.bottom;window.__tg=v.target.tagName+'.'+(v.target.id||v.target.className)},{capture:true,passive:true})}")
    def touch(k,x=0,y=0): cd.send("Input.dispatchTouchEvent",{"type":k,"touchPoints":[] if k in ("touchEnd","touchCancel") else [{"x":x,"y":y}]})
    bad=0; miss=0; shut=0
    for i in range(N):
        J("clearTimeout(PET.itm)")
        if J("SHEET.length>0||PET.in"): shut+=1; J("closeSheet(true)"); p.wait_for_timeout(700)
        q=J(CY); s0=J(ST); sx=1 if q[0]>200 else -1; sy=1 if q[1]>340 else -1; t0=time.time(); touch("touchStart",*q); s1=J(ST)
        if not s1['in_']: miss+=1; touch("touchCancel"); p.wait_for_timeout(120); continue
        for k in range(1,8): touch("touchMove",q[0]-k*12*sx,q[1]-k*20*sy); p.wait_for_timeout(14)
        p.wait_for_timeout(150); v=J(CY); s2=J(ST); d=((v[0]-q[0]+84*sx)**2+(v[1]-q[1]+140*sy)**2)**.5
        if s2['m']!='held' or d>34:
            bad+=1
            if bad<4: print('안 따라옴',i,'자리',[round(z) for z in q],'→',[round(z) for z in v],'거리',round(d),'%.2f초'%(time.time()-t0),'\n   ',s0,'\n   ',s1,'\n   ',s2)
        touch("touchEnd"); p.wait_for_timeout(200+(i%14)*110)
    print('집기',N,'번 · 빗나감',miss,'· 안 따라옴',bad,'· 창이 열려 닫음',shut,'· 오류',er[:3]); b.close()
finally: srv.kill()
