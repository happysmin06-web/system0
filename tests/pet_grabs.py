# 무엇을 하는 중이든 집으면 손을 따라오는지: pet_grabs.py 앱 포트 [번]
import subprocess,sys,time,json,random
A=sys.argv[1:]; sys.argv=sys.argv[:1]
from playwright.sync_api import sync_playwright
from common import CHROME, sample
from ui7 import at
app,port,N=A[0],A[1],int(A[2]) if len(A)>2 else 60
srv=subprocess.Popen([sys.executable,"-m","http.server",port,"-d",app],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.6)
D=sample(); random.seed(7)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME);cx=b.new_context(viewport={"width":402,"height":874},has_touch=True,is_mobile=True,timezone_id="Asia/Seoul",locale="ko-KR",service_workers="block");g=cx.new_page();cdp=cx.new_cdp_session(g);er=[];g.on("pageerror",lambda e:er.append(str(e)[:200]))
    cdp.send("Emulation.setSafeAreaInsetsOverride",{"insets":{"top":59,"topMax":59,"bottom":34,"bottomMax":34}})
    g.clock.set_fixed_time(at(2026,12,23,19,50)); g.goto(f"http://localhost:{port}/index.html"); g.evaluate("s=>{localStorage.clear();localStorage.setItem('sys7',JSON.stringify(s));localStorage.setItem('sys7-browser-ok','1');localStorage.setItem('sys7-pet','2026-12-23');localStorage.setItem('sys7-help','{\"hi\":1,\"sh\":{}}')}",D); g.reload(); g.wait_for_timeout(1500); J=g.evaluate; J("window.helpTick=()=>{};clearTimeout(HLT);go('cal')"); g.wait_for_timeout(600)
    def t(k,x=0,y=0): cdp.send("Input.dispatchTouchEvent",{"type":k,"touchPoints":[] if k=="touchEnd" else [{"x":x,"y":y}]})
    kinds=J("PSCN.map(s=>s[0]).concat(['w:rope','w:ball','w:owl','w:goat','w:umb'],PRK.map(x=>x[0]),PXP.map(x=>x[0]),PXP.map(x=>x[0]))"); random.shuffle(kinds); bad=[]; seen={}
    for i in range(N):
        k=kinds[i%len(kinds)]; g.wait_for_function("PET.mode==='rest'",timeout=9000)
        J("""k=>{clearTimeout(PET.itm);const P=PET,C=petCards(),t=C[C.length-1];P.Q=[];P.c=null;if(k==='w:umb'){P.srf=t;petFix(false);P.oy=scrollY;P.x=petIn(t,200);P.y=t.y-P.R;petRun([{k:'umbd',pr:'umbr',s:petNav,x:150}]);return}if(k[0]==='w'&&k[1]===':'){const w=k.slice(2);P.srf=petNav();petFix(true);P.x=petIn(t,200);P.y=P.srf.y-P.R;petRun([{k:w,pr:w==='ball'?'bal':'',s:petAt(t),x:petIn(t,200)}]);return}const s=k[1]===':'?PRK.concat(PXP).find(x=>x[0]===k):PSCN.find(x=>x[0]===k),w=k[1]===':'?s[1]:s[4],d=[petHere()].concat(C).find(q=>!w||w(q)>0);if(!d)return;P.srf=d;petFix(d.id==='nav');P.oy=scrollY;P.x=petIn(d,200);P.y=d.y-P.R;petRun((k[1]===':'?s[2]:s[3])(petHere()))}""",k)
        g.wait_for_timeout(int(random.uniform(120,3200))); st=J("[PET.mode,PET.c&&PET.c.k,PET.c&&!!PET.c.go]"); q=J("(()=>{const r=PET.el.lastChild.getBoundingClientRect();return[r.left+23,r.top+23]})()")
        if not (24<q[0]<378 and 90<q[1]<745) or J("!!PET.zb"): t("touchStart",5,5);t("touchEnd");skip=globals().get('skip',0)+1;g.wait_for_timeout(300);continue
        sx=1 if q[0]>200 else -1; sy=1 if q[1]>340 else -1; t("touchStart",*q)
        for j in range(1,8): t("touchMove",q[0]-j*12*sx,q[1]-j*20*sy); g.wait_for_timeout(14)
        g.wait_for_timeout(160); v=J("(()=>{const r=PET.el.getBoundingClientRect();return[PET.mode,r.left+PET.B/2,r.top+PET.B/2,!!PET.lt,PET.fun&&1,SHEET.length]})()"); d=((v[1]-q[0]+84*sx)**2+(v[2]-q[1]+140*sy)**2)**.5
        if v[0]!='held' or d>36: bad.append([k,st,[round(x) for x in q],v,round(d)])
        t("touchEnd"); g.wait_for_timeout(350); J("closeSheet(true);if(TAB!=='cal')go('cal')"); g.wait_for_timeout(200)
    g.wait_for_timeout(2500); print('집은 횟수',N-globals().get('skip',0),'실패',len(bad)); [print('  ',x) for x in bad[:12]]; print('남은 것',J("[!!PET.an,!!PET.rp,PET.pr,!!PET.fun]"),'오류',er[:3]); b.close()
finally: srv.kill()
