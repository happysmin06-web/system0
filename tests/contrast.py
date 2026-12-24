"""10.15 글자가 읽히는지: 모든 화면 · 창에서 글자 하나하나의 색과 그 뒤 진짜 바탕(글자를 지우고 찍은 화면)을 견줘 명암비를 잰다.
고른 상태(.on)도 억지로 켜서 잰다. 기준: 보통 글자 4.5 · 큰 글자(24px, 굵으면 18.66px 넘게) 3. 못 쓰는 단추(disabled)는 뺀다."""
import sys, subprocess, time, json, io, os
ARG = sys.argv[1:]; sys.argv = sys.argv[:1]
from common import APP, CHROME
from ui7 import at, boot
from sweep import store
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
PORT = 8857; D = 2; H = 2600
COLLECT = r"""(root)=>{const out=[],W=innerWidth,HH=innerHeight,R=document.querySelector(root)||document.body;
 const op=e=>{let o=1;for(let x=e;x&&x!==document.documentElement;x=x.parentElement)o*=+getComputedStyle(x).opacity;return o};
 const path=e=>{const n=x=>x.id?'#'+x.id:x.tagName.toLowerCase()+(typeof x.className==='string'&&x.className?'.'+x.className.trim().split(/\s+/).slice(0,3).join('.'):'');let s=n(e),p=e.parentElement;for(let i=0;i<2&&p;i++,p=p.parentElement)s=n(p)+' '+s;return s};
 const hidden=e=>{for(let x=e;x;x=x.parentElement){const c=getComputedStyle(x);if(c.visibility==='hidden'||c.display==='none')return true}return false};
 const push=(e,rs,txt,col,fs,fw,o)=>{for(const r of rs){if(r.width<2||r.height<4||r.right<1||r.left>W-1||r.bottom<1||r.top>HH-1)continue;
   const cx=Math.max(1,Math.min(W-2,(Math.max(0,r.left)+Math.min(W,r.right))/2)),cy=Math.max(1,Math.min(HH-2,(r.top+r.bottom)/2)),t=document.elementFromPoint(cx,cy);
   if(!t||!(t===e||e.contains(t)||t.contains(e)||t.closest('button,a,label')===e.closest('button,a,label')&&e.closest('button,a,label')))continue;
   let cut=false;for(let x=e.parentElement;x&&x!==document.body;x=x.parentElement){const c=getComputedStyle(x);if(/auto|scroll|hidden|clip/.test(c.overflowX+c.overflowY)){const q=x.getBoundingClientRect();if(cy<q.top+3||cy>q.bottom-3||cx<q.left||cx>q.right){cut=true;break}}}if(cut)continue;
   out.push({p:path(e),t:txt.trim().slice(0,22),c:col,fs,fw,o,r:[r.left,r.top,r.right,r.bottom]});break}};
 const w=document.createTreeWalker(R,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(!n.nodeValue.trim())continue;const e=n.parentElement;if(!e||['SCRIPT','STYLE','TITLE','DESC','OPTION'].includes(e.tagName)||e.closest('[disabled],[aria-hidden="true"]:not(.lens)')||hidden(e))continue;
  const cs=getComputedStyle(e),g=document.createRange();g.selectNodeContents(n);push(e,[...g.getClientRects()],n.nodeValue,e instanceof SVGElement?cs.fill:cs.color,parseFloat(cs.fontSize)*(e instanceof SVGElement?(e.ownerSVGElement?e.ownerSVGElement.getBoundingClientRect().width/((e.ownerSVGElement.viewBox.baseVal||{}).width||e.ownerSVGElement.getBoundingClientRect().width):1):1),+cs.fontWeight,op(e)*(e instanceof SVGElement?+cs.fillOpacity:1))}
 R.querySelectorAll('input,textarea').forEach(e=>{if(hidden(e)||e.disabled||['checkbox','radio','file','color','range'].includes(e.type))return;const cs=getComputedStyle(e),r=e.getBoundingClientRect(),ph=!e.value&&e.placeholder,c2=ph?getComputedStyle(e,'::placeholder'):cs;if(!e.value&&!ph)return;push(e,[{left:r.left+12,right:r.right-12,top:r.top+r.height/2-9,bottom:r.top+r.height/2+9,width:r.width-24,height:18}],(ph?'(안내) ':'')+(e.value||e.placeholder),c2.color,parseFloat(cs.fontSize),+cs.fontWeight,op(e)*(ph?+c2.opacity:1))});
 return out}"""
NOANI = "#mapov,#mov{display:none!important}*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}#bgx .stars,#bgx .mfx,#bgx .tfx,#rise{display:none!important}#bgx .wall{background-size:402px 874px!important;background-repeat:repeat!important;background-position:0 0!important}"
NOTXT = "*,*::before,*::after,*::placeholder{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important}svg text,svg tspan{fill:transparent!important;stroke:none!important}"
GROUPS = ".chips>button,.feel>button,.pk,.r4 button,.pcd button,.lvps button,.pck,.icp button,.ctone button,.wks button,.zr,.tierr,.bc,.pqb,.gpick"
lin = lambda v: np.where(v <= .03928, v / 12.92, ((v + .055) / 1.055) ** 2.4)
def lum(c): r = lin(np.asarray(c, float) / 255); return float(r[..., 0] * .2126 + r[..., 1] * .7152 + r[..., 2] * .0722)
def rgba(s):
    import re
    if s.startswith("color("):
        m = [float(x) for x in re.findall(r"-?[\d.]+(?:e-?\d+)?", s.split(" ", 1)[1])]; return [x * 255 for x in m[:3]], (m[3] if len(m) > 3 else 1)
    m = [float(x) for x in re.findall(r"[\d.]+", s)]; return m[:3], (m[3] if len(m) > 3 else 1)
def measure(pg, root="body"):
    L = pg.evaluate(COLLECT, root)
    if not L: return []
    pg.evaluate("c=>{const s=document.createElement('style');s.id='notxt';s.textContent=c;document.head.append(s)}", NOTXT)
    a = np.asarray(Image.open(io.BytesIO(pg.screenshot())).convert("RGB"), float); pg.evaluate("document.getElementById('notxt').remove()")
    bad = []
    for e in L:
        x0, y0, x1, y1 = [int(round(v * D)) for v in e["r"]]; x0, y0 = max(0, x0), max(0, y0); x1, y1 = min(a.shape[1], x1), min(a.shape[0], y1)
        if x1 - x0 < 2 or y1 - y0 < 2: continue
        reg = a[y0:y1, x0:x1].reshape(-1, 3); bg = np.median(reg, axis=0); c, al = rgba(e["c"]); al *= e["o"]
        fg = np.asarray(c) * al + bg * (1 - al); l1, l2 = lum(fg), lum(bg); cr = (max(l1, l2) + .05) / (min(l1, l2) + .05)
        big = e["fs"] >= 24 or (e["fs"] >= 18.66 and e["fw"] >= 700); need = 3 if big else 4.5
        if cr < need: bad.append((round(cr, 2), need, e["p"], e["t"], round(e["fs"], 1), [round(v) for v in fg], [round(v) for v in bg], e['r'][1]))
    return bad
def main():
    app = str(APP); srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "-d", app], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(.8)
    F = {}; cnt = [0]
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(executable_path=CHROME)
            hours = [(19, 30)] if "quick" in ARG else [(19, 30), (12, 0), (7, 5), (16, 30), (22, 0)]
            for hi, (hh, mm) in enumerate(hours):
                ctx = b.new_context(viewport={"width": 402, "height": H}, device_scale_factor=D, timezone_id="Asia/Seoul", locale="ko-KR", service_workers="block"); pg = ctx.new_page()
                pg.on("pageerror", lambda e: F.setdefault("오류 " + str(e)[:120], []).append("-")); pg.goto(f"http://localhost:{PORT}/index.html"); S = store("dark"); boot(pg, at(2026, 12, 16, hh, mm), S)
                pg.evaluate("c=>{const s=document.createElement('style');s.textContent=c;document.head.append(s)}", NOANI)
                def see(js, where, root="body", wait=160, on=True):
                    pg.evaluate(js); pg.wait_for_timeout(wait); cnt[0] += 1
                    for r in measure(pg, root): F.setdefault((r[2], r[3] if r[2].count(".") < 1 else "", r[0]), []).append((where, r))
                    if on:
                        n = pg.evaluate("([g,root])=>{let n=0;const R=document.querySelector(root);R&&R.querySelectorAll(g).forEach(b=>{if(b.offsetParent&&!b.classList.contains('on')){b.classList.add('on');b.dataset.fon=1;n++}});return n}", [GROUPS, root])
                        if n:
                            pg.wait_for_timeout(60)
                            for r in measure(pg, root): F.setdefault((r[2], "", r[0]), []).append((where + " (고름)", r))
                            pg.evaluate("document.querySelectorAll('[data-fon]').forEach(b=>{b.classList.remove('on');delete b.dataset.fon})")
                see("TAB='today';SUB=null;closeSheet(true);render()", f"오늘 {hh}시"); see("HALF={d:TODAY,h:0};renderDial()", f"오늘 오전 {hh}시")
                if hi: ctx.close(); continue
                for v in ("l", "m", "y"): see(f"TAB='cal';CALV='{v}';render()", f"달력 {v}", wait=400)
                see("TAB='rec';SUB=null;RECMORE=true;render()", "운동"); see("RECMORE=false;render()", "운동 접음")
                for tp in [x["id"] for x in S["tp"]]:
                    see(f"pushTp('{tp}');DETX=true;render()", f"종목 {tp}", wait=300)
                    if tp in ("run", "legp"): see("TPV='w';render()", f"종목 {tp} 주"); see("RTAB='l';render()", f"종목 {tp} 수업"); see("RTAB='s';TPV='r';render()", f"종목 {tp}")
                    see(f"openSheet('xr:{tp}|new')", f"기록 새 {tp}", "#sheet", 260); pg.evaluate("closeSheet(true)")
                    see(f"openSheet('tpe:{tp}')", f"종목 고치기 {tp}", "#sheet", 260); pg.evaluate("closeSheet(true);popTp()"); pg.wait_for_timeout(60)
                for sh in ("set", "frame", "rt:new", "rt:r2", "rt:sleep", "ev:e1|2026-12-16", "eve:new||g", "eve:new|2026-12-20", "dd:g1", "ck:k1", "ck:new", "cat", "tpe:new", "ws", "wkp:2026-12-10", "cs", "help", "terms", "find", "ls:a1", "ls:c1", "add:e|2026-12-16", "add:k|2026-12-18", "add:w|2026-12-10", "day", "grp:new", "lplan"):
                    see(f"openSheet('{sh}')", f"창 {sh}", "#sheet", 260); pg.evaluate("closeSheet(true)"); pg.wait_for_timeout(40)
                see("TAB='rec';SUB=null;render();commit(s=>{s.grp=[{id:'g1',n:'가슴과 등',ps:['legp','ohp','wk']},{id:'g2',n:'하체',ps:['lunge']}]});grpPick('g1')", "운동 묶음")
                see("openSheet('grp:g1')", "창 묶음 고치기", "#sheet", 260); pg.evaluate("closeSheet(true)")
                see("liveStart(['legp','ohp','pu','plank'])", "운동 중", "#live", 300); see("liveLog();liveLog()", "운동 중 쉬는 중", "#live", 200); see("S.live.rest.end=Date.now()-9000;renderLive()", "운동 중 쉬는 시간 끝", "#live", 200)
                see("commit(s=>{s.live.i=3})", "운동 중 플랭크", "#live", 200); see("['legp','ohp','pu','plank'].forEach((id,i)=>{commit(s=>{s.live.i=i;s.live.n[id]=1});const x=liveIn(tpOf(id));x.kg=x.kg||40;x.r=x.r||10;x.sec=x.sec||30;liveLog()})", "운동 중 모두 함", "#live", 300); see("liveHide()", "운동 중 접음", "body", 200); see("S.live.rest={end:Date.now()-9000,tot:60};liveBar()", "운동 중 접음 · 쉬는 시간 끝", "#lbar", 200); see("liveOpen();liveEnd()", "운동 끝", "#live", 300); pg.evaluate("LIVEX=null;liveHide();grpPick('');render()")
                see("modal('백업 가져오기','지금 기록을 이 백업으로 바꿀까요?',[{t:'바꾸기',fn(){}},{t:'지우기',cls:'warn',fn(){}},{t:'취소',cls:'ghost'}])", "물음 창", "#modal", 260)
                ctx.close()
                ctx = b.new_context(viewport={"width": 402, "height": 874}, device_scale_factor=D, timezone_id="Asia/Seoul", locale="ko-KR", service_workers="block"); pg = ctx.new_page(); pg.goto(f"http://localhost:{PORT}/index.html"); pg.wait_for_timeout(300)
                pg.evaluate("c=>{const s=document.createElement('style');s.textContent=c;document.head.append(s)}", NOANI)
                see("0", "설치 안내"); see("localStorage.setItem('sys7-browser-ok','1');render()", "소개"); see("regStep('start')", "처음 1"); pg.evaluate("(()=>{const n=document.querySelector('#regn,#reg input');if(n){n.value='민';n.dispatchEvent(new Event('input'))}})()"); see("regStep('next')", "처음 2"); see("regStep('next')", "처음 3")
                ctx.close()
            b.close()
    finally: srv.kill()
    # 문턱: 일부러 흐린 것(지난 날 · 지난달 · 다른 달 · 아직 안 온 날) 2.5 · 나머지 4.0 · 큰 글자 3
    import re as _re
    dim = lambda q: bool(_re.search(r"\.(pa|past|out|dim)\b", q))
    V = [(r, w) for k, v in F.items() for w, r in (x for x in v if isinstance(x, tuple)) if r[0] < (2.5 if dim(r[2]) else 3 if r[1] == 3 else 4.0)]
    er = [k for k, v in F.items() if not isinstance(v[0], tuple)]
    print(f"화면 {cnt[0]}개 · 안 읽히는 글자 {len(V)}곳 · 오류 {len(er)}")
    if "all" not in ARG:
        seen = set()
        for r, w in sorted(V):
            if (r[2], r[3]) in seen: continue
            seen.add((r[2], r[3])); print("  어김", r[0], r[2], r[3], r[5], r[6], w)
        for k in er: print("  !!", k)
        return
    for k, v in sorted(F.items(), key=lambda kv: kv[1][0][1][0] if isinstance(kv[1][0], tuple) else 0):
        if not isinstance(v[0], tuple): print("!!", k); continue
        w, r = v[0]; print(f"  {r[0]:>5} (기준 {r[1]}) {r[2]} · '{r[3]}' {r[4]}px 글자{r[5]} 바탕{r[6]} · {w}" + (f" 외 {len(v)-1}" if len(v) > 1 else ""))
if __name__ == "__main__": main()
