"""11.0 배경 네 장에서 글자가 읽히는지: 휴대폰 크기 그대로, 화면마다 조금씩 넘겨 가며(배경의 밝은 곳 · 어두운 곳 위를 모두 지나게) 글자 하나하나의 명암비를 잰다."""
import sys, subprocess, time, os
ARG = sys.argv[1:]; sys.argv = sys.argv[:1]
from common import APP, CHROME
import contrast as C
from ui7 import at, boot
from sweep import store
from playwright.sync_api import sync_playwright
PORT = 8858; C.D = 2
# 글자 그늘은 그대로 두고 글자만 지운 화면을 바탕으로 잰다(눈에 보이는 그대로)
C.NOTXT = "*,*::before,*::after,*::placeholder{color:transparent!important;-webkit-text-fill-color:transparent!important}svg text,svg tspan{fill:transparent!important;stroke:none!important}"
TH = [a for a in ARG if a in ("space", "aurora", "dusk", "cloud")] or ["space", "aurora", "dusk", "cloud"]
QUICK = "quick" in ARG
SCR = [("오늘", "TAB='today';SUB=null;closeSheet(true);render()"), ("달력 월", "TAB='cal';CALV='m';render()"), ("달력 목록", "CALV='l';render()"), ("달력 년", "CALV='y';render()"), ("운동", "CALV='m';TAB='rec';SUB=null;RECMORE=true;render()"), ("러닝", "pushTp('run');DETX=true;render()"), ("러닝 수업", "RTAB='l';render()"), ("레그프레스", "RTAB='s';popTp();pushTp('legp');DETX=true;render()")]
SHE = ["set", "grow", "ws", "xr:run|new", "xr:legp|new", "eve:new|2026-12-20", "cs", "help", "ls:a1", "find", "cat", "ck:new", "day", "tpe:run", "add:e|2026-12-16"]
if QUICK: SHE = SHE[:4]
def main():
    srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "-d", str(APP)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(.8)
    tot = 0
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(executable_path=CHROME)
            for th in TH:
                F = {}; n = 0
                cx = b.new_context(viewport={"width": 402, "height": 874}, device_scale_factor=2, timezone_id="Asia/Seoul", locale="ko-KR", service_workers="block", is_mobile=True, has_touch=True); pg = cx.new_page()
                try: cx.new_cdp_session(pg).send("Emulation.setSafeAreaInsetsOverride", {"insets": {"top": 59, "topMax": 59, "bottom": 34, "bottomMax": 34}})
                except Exception: pass
                pg.goto(f"http://localhost:{PORT}/index.html"); LVX = os.environ.get("LVX")   # 움직이는 우주: "06-21 12:00 3" = 날짜 · 시각 · 날씨 코드
                if LVX:
                    dd_, tt_, cd_ = LVX.split(); mo, da = map(int, dd_.split("-")); hh, mm = map(int, tt_.split(":")); dt_ = at(2026, mo, da, hh, mm)
                    boot(pg, dt_, store("dark"), {**({"sys7-egg": os.environ["EGG"]} if os.environ.get("EGG") else {}), "sys7-bg": th, "sys7-wx": '{"on":1,"lat":37.57,"lon":126.98,"code":%s,"at":%d,"d":"2026-%s","t":20,"hi":25,"lo":15,"sr":320,"ss":1190}' % (cd_, int(dt_.timestamp() * 1000), dd_)}); pg.wait_for_function("LV.on", timeout=9000); pg.wait_for_timeout(2200)
                else: boot(pg, at(2026, 12, 16, 12, 0), store("dark"), {**({"sys7-egg": os.environ["EGG"]} if os.environ.get("EGG") else {}), "sys7-bg": th}); pg.wait_for_timeout(500)
                pg.evaluate("c=>{const s=document.createElement('style');s.textContent=c;document.head.append(s)}", C.NOANI + "#shc{-webkit-mask-image:none!important;mask-image:none!important}#nav{visibility:hidden!important}#sbar{display:none!important}#pet,#ptr{visibility:hidden!important}#pet i{pointer-events:none!important}")
                def add(w, r):
                    for x in r:
                        if x[7] < 72 and not w.startswith("창") and not w.endswith("+0"): continue   # 상태 표시줄 띠 밑으로 지나가는 글
                        k = (x[2], x[3] if x[2].count(".") < 1 else "")
                        if k not in F or F[k][1][0] > x[0]: F[k] = (w, x)
                for nm, js in SCR:
                    pg.evaluate(js); pg.wait_for_timeout(450); H = pg.evaluate("document.documentElement.scrollHeight-innerHeight"); y = 0; k = 0
                    while True:
                        pg.evaluate(f"scrollTo(0,{y})"); pg.wait_for_timeout(90); add(f"{nm}+{y}", C.measure(pg)); n += 1; k += 1
                        if y >= H or k > (4 if QUICK else 9): break
                        y = min(H, y + 310)
                for sh in SHE:
                    pg.evaluate(f"closeSheet(true);openSheet('{sh}')"); pg.wait_for_timeout(420); H = pg.evaluate("$('#shc').scrollHeight-$('#shc').clientHeight"); y = 0; k = 0
                    while True:
                        pg.evaluate(f"$('#shc').scrollTop={y}"); pg.wait_for_timeout(80); add(f"창 {sh}+{y}", C.measure(pg, "#sheet")); n += 1; k += 1
                        if y >= H or k > (2 if QUICK else 5): break
                        y = min(H, y + 330)
                # 11.4 적거나 묻는 창 · 이상한 숫자 · 쪽지
                AQ = ["", "러닝 5킬로 32분 심박 150 적당", "내일 3시 치과", "이번 달 몇 번 뛰었어?", "가장 멀리 뛴 날", "내일 언제 비어?", "심박당 거리가 뭐야?", "목표 어때", "로또 번호", "이번 주 일정", "월수금 7시 헬스", "벤치 60 10 10 8"]
                for q in (AQ[:5] if QUICK else AQ):
                    pg.evaluate("q=>{closeSheet(true);ASKV='';openSheet('ask');$('#askq').value=q;askRun(true)}", q); pg.wait_for_timeout(420); add(f"창 묻기 {q}", C.measure(pg, "#sheet")); n += 1
                pg.evaluate("closeSheet(true);openSheet('xr:run|new');$('#xrmn').value=30;$('#xrf [data-xm=km]').value=88;oddSet(oddFind())"); pg.wait_for_timeout(500); add("창 이상한 숫자", C.measure(pg, "#sheet")); n += 1; pg.evaluate("closeSheet(true)")
                NT = ["{id:'a',who:'k',h:'러닝 했어요?',s:'오후 6:40 루틴',b:[['적기',()=>{}],['안 했어요',()=>{}]]}", "{id:'b',who:'h',mood:'good',h:'5km, 가장 먼 거리 신기록!',L:'최근 30일 가장 긴 4.41km보다 16% 길었어요. 긴 거리는 한 번에 10% 안쪽으로 늘려야 다치지 않아요.',s:'러닝',x:'<span class=\"pfl\">'+FEEL.map(n=>'<button type=\"button\" class=\"pb\">'+n+'</button>').join('')+'</span>',b:[['심박 적기',()=>{}]]}", "{id:'c',who:'k',h:\"오늘 한 일, '시험'에 가까워졌나요?\",s:'D-330',x:'<span class=\"pr4\">'+RV.map(r=>'<button type=\"button\" class=\"pb\">'+r[1].replace('<br>',' ')+'</button>').join('')+'</span>',b:[]}"]
                for nm, js in (SCR[:2] if QUICK else SCR[:6]):
                    pg.evaluate("clearTimeout(HLT);" + js); pg.wait_for_timeout(350)
                    for i, it in enumerate(NT):
                        pg.evaluate("s=>{PET.say=null;petNoteCut();PET.nt=null;const e=$('#pnt');if(e)e.hidden=true;PET.mode='rest';PET.Q=[];PET.c=null;petSay(eval('('+s+')'),true)}", it); pg.wait_for_timeout(1000); add(f"창 쪽지{i} {nm}", C.measure(pg, "#pnt")); n += 1
                cx.close(); tot += len(F); print(f"[{th}] 장면 {n} · 모자란 글자 {len(F)}곳")
                for (path, _), (w, x) in sorted(F.items(), key=lambda q: q[1][1][0])[:60]: print("  ", x[0], "필요", x[1], w, "|", path[-70:], "|", x[3], x[4], "글", x[5], "바탕", x[6])
            b.close()
    finally: srv.kill()
    print("모두", tot)
main()
