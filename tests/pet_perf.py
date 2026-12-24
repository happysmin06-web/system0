# 한 장면을 셈하고 그리는 데 드는 시간(밀리초): pet_perf.py 앱 포트
import subprocess,sys,time,json
A=sys.argv[1:]; sys.argv=sys.argv[:1]
from playwright.sync_api import sync_playwright
from common import CHROME, sample
from ui7 import at
app,port=A[0],A[1]
srv=subprocess.Popen([sys.executable,"-m","http.server",port,"-d",app],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.6)
D=sample()
JS="""()=>{const P=PET;cancelAnimationFrame(P.raf);P.raf=-1;clearTimeout(P.itm);clearTimeout(HLT);petDoze=()=>{};const o={};const m=(n,L,k)=>{P.mode='rest';P.Q=[];P.c=null;P.srf=petNav();petFix(true);P.x=200;P.y=P.srf.y-P.R;petRun(L);for(let i=0;i<(k||60);i++)petStep(1/120);const t=performance.now();for(let i=0;i<240;i++){petStep(1/120);petStep(1/120);petPut();if(!P.c&&!P.Q.length)petRun(L)}o[n]=+((performance.now()-t)/240).toFixed(2)};
 m('쉼',[PO('stand',9e4)]);m('걷기',[{k:'roll',x:300,v:50},{k:'roll',x:100,v:50}]);if(typeof PA==='function'&&typeof PSCN!=='undefined'){for(const [p,q] of [['read','book'],['blow','bub'],['warm','fire'],['groove','head'],['umb','rain'],['swim','pool'],['run','tmill'],['bsq',''],['lat','cable'],['paint','easel']])m(p,[PA(p,9e4,q)]);const C=petCards(),t=C[C.length-1];for(const k of ['rope','owl','goat','ball'])m('↑'+k,[{k,pr:k==='ball'?'bal':'',s:petAt(t),x:petIn(t,200)}],150)}return o}"""
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME);cx=b.new_context(viewport={"width":402,"height":874},device_scale_factor=3,timezone_id="Asia/Seoul",locale="ko-KR",service_workers="block");g=cx.new_page();er=[];g.on("pageerror",lambda e:er.append(str(e)))
    g.clock.set_fixed_time(at(2026,12,23,17,0)); g.goto(f"http://localhost:{port}/index.html"); g.evaluate("s=>{localStorage.clear();localStorage.setItem('sys7',JSON.stringify(s));localStorage.setItem('sys7-browser-ok','1');localStorage.setItem('sys7-pet','2026-12-23')}",D); g.reload(); g.wait_for_timeout(1500); g.evaluate("go('cal')"); g.wait_for_timeout(300)
    print(json.dumps(g.evaluate(JS),ensure_ascii=False)); print('오류',er[:3]); b.close()
finally: srv.kill()
