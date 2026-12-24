# 실제로 60초 켜 두고 앱이 쓴 계산 시간의 비율(브라우저가 잰 값): pet_cpu.py 앱 포트 초 [끄기]
import subprocess,sys,time,json
A=sys.argv[1:]; sys.argv=sys.argv[:1]
from playwright.sync_api import sync_playwright
from common import CHROME, sample
app,port,SEC=A[0],A[1],float(A[2]); OFF=len(A)>3
srv=subprocess.Popen([sys.executable,"-m","http.server",port,"-d",app],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.6)
D=sample()
if OFF: D.setdefault('cfg',{})['nopet']=True
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME,args=["--use-angle=swiftshader","--enable-unsafe-swiftshader"]);cx=b.new_context(viewport={"width":402,"height":874},device_scale_factor=3,has_touch=True,is_mobile=True,timezone_id="Europe/London",locale="ko-KR",service_workers="block");g=cx.new_page();c=cx.new_cdp_session(g)
    g.goto(f"http://localhost:{port}/index.html"); g.evaluate("s=>{localStorage.clear();localStorage.setItem('sys7',JSON.stringify(s));localStorage.setItem('sys7-browser-ok','1');localStorage.setItem('sys7-help','{\"hi\":1,\"sh\":{}}')}",D); g.reload(); g.wait_for_timeout(6000); g.evaluate("go('rec')"); g.wait_for_timeout(1500)
    c.send("Performance.enable"); M=lambda:{m['name']:m['value'] for m in c.send("Performance.getMetrics")['metrics']}
    g.evaluate("window.__n=0;(function f(){__n++;requestAnimationFrame(f)})();0") if False else None
    a=M(); g.wait_for_timeout(int(SEC*1000)); z=M(); d=lambda k:(z[k]-a[k])
    print(json.dumps({"자바스크립트":round(d('ScriptDuration')/SEC*100,2),"배치":round(d('LayoutDuration')/SEC*100,2),"모양":round(d('RecalcStyleDuration')/SEC*100,2),"모두":round(d('TaskDuration')/SEC*100,2),"메모리MB":round(z['JSHeapUsedSize']/1e6,1)},ensure_ascii=False)); b.close()
finally: srv.kill()
