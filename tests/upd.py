# 새 판이 나왔을 때: 나갔다 들어오면 저절로 바뀌는지 (진짜 저장 일꾼으로)  upd.py [앱 폴더]
import subprocess,sys,time,json,shutil,os,re
from common import APP as REPO, CHROME, ROOT, sample
APP=sys.argv[1] if len(sys.argv)>1 else str(REPO); sys.argv=sys.argv[:1]
from playwright.sync_api import sync_playwright
from ui7 import at
R='/tmp/updtest'; shutil.rmtree(R,ignore_errors=True); shutil.copytree(APP,R,ignore=shutil.ignore_patterns('.git','tests','src','__pycache__'))
if not os.path.exists(R+'/sw.js'): shutil.copy(ROOT/'sw.js',R+'/sw.js')
def ver(v):
    s=open(R+'/sw.js').read(); s=re.sub(r"system-v[\d.]+","system-v"+v,s); open(R+'/sw.js','w').write(s)
    t=open(R+'/index.html',encoding='utf-8').read(); t=re.sub(r"VER='[\d.]+'","VER='"+v+"'",t); open(R+'/index.html','w',encoding='utf-8').write(t)
ver('90.0.1'); port='9411'
srv=subprocess.Popen([sys.executable,"-m","http.server",port,"-d",R],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.6)
D=sample(); ok=bad=0
def ck(n,c,x=''):
    global ok,bad
    ok+=bool(c); bad+=not c
    if not c: print('실패',n,x)
VIS="h=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>h});document.dispatchEvent(new Event('visibilitychange'))}"
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME,args=["--use-angle=swiftshader","--enable-unsafe-swiftshader"]);cx=b.new_context(viewport={"width":402,"height":874},device_scale_factor=2,has_touch=True,is_mobile=True,timezone_id="Asia/Seoul",locale="ko-KR",service_workers="allow");g=cx.new_page();er=[];g.on("pageerror",lambda e:er.append(str(e)));nav=[];g.on("framenavigated",lambda f:nav.append(f.url))
    U=f"http://localhost:{port}/index.html?sw"
    g.goto(U); g.evaluate("([s])=>{localStorage.clear();localStorage.setItem('sys7',JSON.stringify(s));localStorage.setItem('sys7-browser-ok','1')}",[D]); g.wait_for_timeout(1500)
    n0=len(nav); g.wait_for_timeout(800); ck('처음 깔 때는 저절로 다시 열지 않음',len(nav)==n0)
    g.goto(U); g.wait_for_timeout(1500); ck('일꾼이 붙음',g.evaluate("()=>!!navigator.serviceWorker.controller")); ck('판 90.0.1',g.evaluate("()=>VER")=='90.0.1')
    def see():  # 들어온다. 새 판이면 곧바로 새로 열리므로 답을 못 받을 수 있다
        try: g.evaluate(VIS,False)
        except Exception as e:
            if 'context was destroyed' not in str(e): raise
    def back(age=True):
        g.evaluate(VIS,True); g.wait_for_timeout(200)
        if age: g.evaluate("()=>{UPD.t=0}")
        see()
    n0=len(nav); back(); g.wait_for_timeout(2500); ck('새 판이 없으면 그대로',len(nav)==n0 and g.evaluate("()=>VER")=='90.0.1',nav)
    ver('90.0.2'); n0=len(nav); back(); g.wait_for_timeout(4000); ck('나갔다 들어오면 새 판',g.evaluate("()=>VER")=='90.0.2',[g.evaluate("()=>VER"),nav[n0:]]); ck('한 번만 다시 염',len(nav)-n0==1,nav[n0:])
    ck('기록은 그대로',g.evaluate("()=>S.prof.name")==D['prof']['name'])
    ver('90.0.3'); n0=len(nav); g.evaluate("()=>openSheet('set')"); g.wait_for_timeout(500); back(); g.wait_for_timeout(3500); ck('창이 떠 있으면 기다림',g.evaluate("()=>VER")=='90.0.2' and len(nav)==n0,nav[n0:]); ck('새 판이 온 건 앎',g.evaluate("()=>UPD.on")==1); ck('저장소에 판 확인 찌꺼기가 쌓이지 않음',g.evaluate("async()=>{let n=0;for(const k of await caches.keys())for(const r of await (await caches.open(k)).keys())if(/sw\\.js/.test(r.url))n++;return n}")==0)
    g.evaluate("()=>closeSheet()"); g.wait_for_timeout(6500); ck('쓰는 중에 갑자기 바뀌지 않음',g.evaluate("()=>VER")=='90.0.2')
    back(False); g.wait_for_timeout(2500); ck('다음에 들어올 때 바뀜',g.evaluate("()=>VER")=='90.0.3',nav[n0:])
    ver('90.0.4'); n0=len(nav); g.evaluate(VIS,True); g.evaluate("()=>{UPD.t=0}"); g.evaluate("([v])=>{(0,eval)('('+v+')')(false);document.body.dispatchEvent(new MouseEvent('mousedown',{bubbles:true,clientX:200,clientY:300}));Object.defineProperty(PET,'tch',{value:Date.now()+5,writable:true})}",[VIS]); g.wait_for_timeout(3000); v=g.evaluate("()=>VER"); ck('들어오자마자 만지면 기다림',v=='90.0.3',v)
    n0=len(nav); back(False); g.wait_for_timeout(2500); ck('그다음엔 바뀜',g.evaluate("()=>VER")=='90.0.4'); g.wait_for_timeout(1500); ck('되풀이해 열지 않음',len(nav)-n0==1,nav[n0:])
    ver('90.0.5'); g.goto(U); g.wait_for_timeout(2500); ck('껐다 켜면 바로 새 판',g.evaluate("()=>VER")=='90.0.5'); ck('이미 새 판이면 더 열 것 없음',g.evaluate("()=>UPD.on")==0); n0=len(nav); back(False); g.wait_for_timeout(2500); ck('그 뒤 들어와도 다시 열지 않음',len(nav)==n0,nav[n0:])
    # 끊긴 동안
    cx.set_offline(True); n0=len(nav); back(); g.wait_for_timeout(1500); ck('끊겨 있어도 탈 없음',len(nav)==n0 and g.evaluate("()=>VER")=='90.0.5'); cx.set_offline(False)
    ck('오류 0',not er,er[:3]); b.close()
finally: srv.kill()
print('새 판 시험',ok,'/',ok+bad,'실패',bad)
