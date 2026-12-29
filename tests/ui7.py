"""오르다 기능 시험: 처음 설정 · 오늘 · 루틴 · 일정 · 달력 · 운동 · 시계 친구 · 설정 · 화면

쓰는 법:  python3 ui7.py [구역,구역,… 또는 all] [포트]
  구역 이름은 맨 아래 main() 의 목록(한글 이름이나 함수 이름). SA=1 을 앞에 붙이면 홈 화면 앱으로 켠 것처럼 시험한다.
  다른 앱 폴더를 시험하려면 APPDIR=폴더 (기본은 이 저장소). 틀린 것만 'FAIL …'로 찍고, 끝에 'checks 맞은 수/전체 · errors 수'를 찍는다.
"""
import json, re, subprocess, sys, time, copy, os, math
from datetime import datetime, timedelta, timezone
from pathlib import Path
from playwright.sync_api import sync_playwright
from common import APP, CHROME, OUT

K = timezone(timedelta(hours=9))
PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 8820
U = f"http://localhost:{PORT}/index.html"
checks, errors = [], []


def ok(n, c, g=None):
    checks.append((n, bool(c), g))
    if not c:
        print("FAIL " + n + "  → " + json.dumps(g, ensure_ascii=False, default=str)[:300], flush=True)


def at(y, m, d, hh=9, mm=0):
    return datetime(y, m, d, hh, mm, tzinfo=K)


OLD_RT = [{"id": "bf", "key": "bf", "n": "아침", "t": 450, "on": True, "days": []}, {"id": "lunch", "key": "lunch", "n": "점심", "t": 750, "on": True, "days": []}, {"id": "dinner", "key": "dinner", "n": "저녁", "t": 1110, "on": True, "days": []}]
BASE_RT = [{"id": "wake", "key": "wake", "n": "기상", "t": 420, "on": True, "days": []},
           {"id": "sleep", "key": "sleep", "n": "취침", "t": 1380, "on": True, "days": []}]


def base(**kw):
    s = {"v": 7, "prof": {"name": "민", "bd": "", "d": "2026-12-12", "at": "x"}, "cfg": {"theme": "light"}, "dirs": [{"id": "d1", "n": "건강", "c": 1}, {"id": "d2", "n": "지식", "c": 2}, {"id": "d3", "n": "대비", "c": 3}],
         "rt": copy.deepcopy(BASE_RT), "ev": {}, "dd": [], "rate": {}, "day": {}, "sg": [], "items": [], "xl": {}, "lg": [], "tmr": None}
    s.update(kw)
    return s


def boot(pg, dt, store=None, extra=None, keep=False):
    pg.clock.set_fixed_time(dt)
    if not keep:
        pg.evaluate("([s,x])=>{localStorage.clear();if(s)localStorage.setItem('sys7',JSON.stringify(s));localStorage.setItem('sys7-browser-ok','1');if(x)Object.entries(x).forEach(([k,v])=>localStorage.setItem(k,v))}", [store, extra])
    pg.reload()
    pg.wait_for_timeout(220)


if os.environ.get("SA"):   # 홈 화면 앱으로 켠 것처럼: 여는 화면이 뜨고 걷힌 뒤부터 시험한다
    from playwright.sync_api import Browser
    _nc, _bt = Browser.new_context, boot

    def _nctx(self, **k):
        cx = _nc(self, **k); cx.add_init_script("Object.defineProperty(Navigator.prototype,'standalone',{get:()=>true,configurable:true})"); return cx
    Browser.new_context = _nctx

    def boot(pg, *a, **k):
        _bt(pg, *a, **k); pg.wait_for_function("!document.querySelector('#splash')", timeout=9000); pg.wait_for_timeout(200)


def linked(s):
    return [dict(v, id=k) for k, v in (s or {}).get("ev", {}).items() if v.get("link")]


def sw_on(pg, sel):
    return "on" in (pg.get_attribute(sel, "class") or "")


def st(pg):
    return pg.evaluate("JSON.parse(localStorage.getItem('sys7')||'null')")


def t(pg, sel):
    still(pg)
    loc = pg.locator(sel)
    return loc.first.inner_text() if loc.count() else ""


def say(pg, ms=3200):
    """11.4 남긴 뒤 한마디는 시계 친구의 쪽지로"""
    try:
        pg.wait_for_function("(()=>{const n=PET.nt;return !!(n&&n.m==='rest'&&PET.say&&PET.say.id.startsWith('talk')&&!SHEET.length)})()", timeout=ms)
    except Exception:
        pass
    return t(pg, "#pnt")


def tdd(pg):
    """목표 카드 글: 다른 탭에 있어도 지금 값으로"""
    return pg.evaluate("(()=>{renderToday();return $('#tdd').innerText})()")


FC = "#tpb .dtb .chart:not(.wkc2)"  # '자세히' 안의 변화 그래프 (맨 앞의 주간 그래프는 빼고)


def det(pg, ms=250):
    """종목 화면의 '자세한 숫자와 그래프'를 펼친다. 12.2부터 신호 · 주간 그래프 · 최근 칸도 이 안에 있다"""
    pg.evaluate("DETX=true;render()"); pg.wait_for_timeout(ms)


# 그래프의 글자를 보이는 크기(글꼴 크기)로 잰다. ov 서로 겹친 글자 · nn 숫자 없는 막대나 칸 · out 그래프 밖으로 나간 글자 · ln 선 위에 얹힌 글자
GLY = r"""sel=>{const o={n:0,b:0,ov:[],nn:[],out:[],ln:[]};document.querySelectorAll(sel).forEach(s=>{const S=s.getBoundingClientRect(),z=S.width/s.viewBox.baseVal.width,nm=(s.getAttribute('aria-label')||'').slice(0,18),
  T=[...s.querySelectorAll('text')].map(t=>{const r=t.getBoundingClientRect(),h=(r.height-parseFloat(getComputedStyle(t).fontSize)*z*.88)/2;return{t:t.textContent,l:r.left,r:r.right,a:r.top+h,b:r.bottom-h,c:t.getAttribute('class')||''}}),near=(t,x)=>Math.abs((t.l+t.r)/2-x)<6;
  o.n++;T.forEach((p,i)=>{T.slice(i+1).forEach(q=>{if(Math.min(p.r,q.r)-Math.max(p.l,q.l)>.5&&Math.min(p.b,q.b)-Math.max(p.a,q.a)>.5)o.ov.push(nm+' | '+p.t+' / '+q.t)});if(p.l<S.left-2||p.r>S.right+2||p.a<S.top-1)o.out.push(nm+' | '+p.t)});
  const B=[...s.querySelectorAll('.bar .jb')].map(e=>e.getBoundingClientRect());o.b+=B.length;B.forEach(b=>{if(!T.some(t=>/\bcv\b/.test(t.c)&&/\d/.test(t.t)&&near(t,(b.left+b.right)/2)))o.nn.push(nm)});
  if(B.length)T.filter(t=>/\bcx\b/.test(t.c)&&!/cx2/.test(t.c)).forEach(t=>{if(!T.some(q=>/\b(cv|cz)\b/.test(q.c)&&near(q,(t.l+t.r)/2)))o.nn.push(nm+' | '+t.t)});
  const l=s.querySelector('.line path');if(l){const m=s.getScreenCTM(),L=l.getTotalLength(),I=T.map(()=>0);for(let d=0;d<=L;d++){const q=l.getPointAtLength(d),x=q.x*m.a+m.e,y=q.y*m.d+m.f;T.forEach((t,i)=>{if(!/cx/.test(t.c)&&x>t.l&&x<t.r&&y>t.a&&y<t.b)I[i]++})}I.forEach((n,i)=>{if(n>5)o.ln.push(nm+' | '+T[i].t)})}});return o}"""


def wstat(pg):
    """운동 통계 창: 운동 탭 맨 위의 성장 그래프 → 창 맨 아래 줄 (12.2)"""
    c(pg, "#rbody .gwb", 450); c(pg, '#shc [data-open="ws"]', 450)


def wdots(pg, d):
    """달력 월 보기의 그 날 칸에 찍힌 운동 점의 수 (12.2부터 종목 이름 대신 색 점)"""
    return pg.locator(f'#calg [data-cday="{d}"] .wdt u').count()


def still(pg):
    """10.14 숫자가 차오르는 동안(0.7초)은 읽지 않는다"""
    try:
        pg.wait_for_function("!document.querySelector('[data-cnt]')", timeout=2000)
    except Exception:
        pass


def c(pg, sel, w=150):
    pg.locator(sel).first.click()
    pg.wait_for_timeout(w)
    still(pg)


def mok(pg, w=200):
    if pg.locator("#modal").is_visible():
        pg.click("#mok")
        pg.wait_for_timeout(w)


def esc(pg):
    pg.keyboard.press("Escape")
    pg.wait_for_timeout(300)


def over(pg):
    return pg.evaluate("document.documentElement.scrollWidth-innerWidth")


def shot(pg, n, full=False):
    pg.screenshot(path=str(OUT / f"{n}.png"), full_page=full)


def tab(pg, v):
    """10.0: 달력은 달력 탭. 이미 그 탭이면 맨 위로만"""
    if pg.locator(f"#v-{v}").is_visible():
        pg.evaluate("scrollTo(0,0)"); pg.wait_for_timeout(100)
        return
    c(pg, f'#nav [data-v="{v}"]', 250)


# ───────────── 처음 설정 ─────────────
def onboard(pg):
    pg.clock.set_fixed_time(at(2026, 12, 12, 7, 5))
    pg.evaluate("localStorage.clear();localStorage.setItem('sys-store','{\"profile\":{}}');localStorage.setItem('sys-arr','2026-12-11');localStorage.setItem('sys-lastbackup','x')")
    pg.reload(); pg.wait_for_timeout(250)
    ok("A 브라우저 첫 화면 = 설치 안내", pg.locator("#inst").is_visible() and pg.locator("#nav").is_hidden())
    c(pg, "#browserok")
    ok("A 소개 화면: 시작하기 · 백업 가져오기", "시작하기" in t(pg, "#reg") and "백업 가져오기" in t(pg, "#reg") and "12주" not in t(pg, "#reg"), t(pg, "#reg")[:120])
    c(pg, '[data-rg="start"]')
    for i in range(3):
        ok(f"A {i+1}/3단계에 건너뛰기 · 이전 · 다음", pg.locator('[data-rg="skip"]').count() == 1 and pg.locator('[data-rg="prev"]').count() == 1 and pg.locator('[data-rg="next"]').count() == 1 and f"{i+1} / 3" in t(pg, "#reg"))
        if i == 0:
            pg.fill("#rgname", "민")
            pg.fill("#rgbd", "2005-01-01")
        if i == 1:
            ok("A 2단계 = 루틴 (방향 단계 없음) · 기본 2개 (기상 · 취침)", "하루 루틴" in t(pg, "#reg") and pg.evaluate("[...document.querySelectorAll('[data-rgt]')].map(i=>i.value)") == ["07:00", "23:00"] and "방향" not in t(pg, "#reg") and "아침" not in t(pg, "#reg"))
            pg.fill('[data-rgt="0"]', "06:40")
            c(pg, '[data-rgo="1"]')
            ok("A 하루 틀 끄면 시각 칸도 꺼짐", pg.locator('[data-rgt="1"]').is_disabled())
            c(pg, '[data-rg="prev"]')
            ok("A 이전으로 가도 입력이 남음", pg.input_value("#rgname") == "민")
            c(pg, '[data-rg="next"]')
            ok("A 다시 와도 바꾼 하루 틀 그대로", pg.locator('[data-rgt="1"]').is_disabled() and pg.input_value('[data-rgt="0"]') == "06:40")
        if i == 2:
            pg.fill("#rgdn", "졸업")
            c(pg, '[data-rg="next"]')
            ok("A 그날 이름만 있고 날짜 없으면 넘어가지 않음", pg.locator("#rgdn").count() == 1)
            pg.fill("#rgdd", "2027-05-19")
            c(pg, '[data-col="2"]')
        c(pg, '[data-rg="next"]', 250)
    s = st(pg)
    ok("A 끝나면 오늘 화면 · 아래 탭 3개 (오늘 · 달력 · 운동)", pg.locator("#v-today").is_visible() and pg.locator("#nav button").all_inner_texts() == ["오늘", "달력", "운동"], pg.locator("#nav button").all_inner_texts())
    ok("A 저장(판 9): 이름 · 생일 · 하루 틀 · 방향/상태/테마 없음", s["v"] == 9 and s["prof"]["name"] == "민" and s["prof"]["bd"] == "2005-01-01" and s["rt"][0]["t"] == 400 and s["rt"][1]["on"] is False and "dirs" not in s and "sg" not in s and "th" not in s and [p["id"] for p in s["tp"]] == ["run"] and "tmr" not in s and s["coach"] == {"n": 3, "log": {}}, [s["prof"], s["rt"][:2], list(s.keys())])
    G = linked(s)
    ok("A 그날 = 오늘과 선 이은 종일 일정 (색 2 · 오늘부터 평가)", len(G) == 1 and G[0]["t"] == "졸업" and G[0]["d"] == "2027-05-19" and G[0]["c"] == 2 and G[0]["ad"] is True and G[0]["at"] == "2026-12-12", G)
    ok("A 예전 버전 기록(sys-*)은 지워짐", pg.evaluate("Object.keys(localStorage).filter(k=>k.startsWith('sys-'))") == [], pg.evaluate("Object.keys(localStorage)"))
    ok("A 꺼 둔 취침은 시계판에 없음 · 그날 카드", "취침" not in t(pg, "#dial") and "기상" in t(pg, "#dial") and "졸업" in t(pg, "#tdd"), t(pg, "#dial"))
    pg.evaluate("localStorage.clear();localStorage.setItem('sys7-browser-ok','1')"); pg.reload(); pg.wait_for_timeout(200)
    c(pg, '[data-rg="start"]')
    for i in range(3):
        c(pg, '[data-rg="skip"]', 200)
    s = st(pg)
    ok("A 모두 건너뛰기: 이름 '나' · 하루 틀 모두 꺼짐 · 그날 없음", s["prof"]["name"] == "나" and all(r["on"] is False for r in s["rt"]) and linked(s) == [], [s["prof"]["name"], [r["on"] for r in s["rt"]]])
    ok("A 빈 하루: 오늘 일정 단추 없음 · 목표 정하기", pg.is_hidden("#tevb") and "목표 정하기" in t(pg, "#tdd"))
    c(pg, '#tdd [data-open="eve:new||g"]', 400)
    ok("A '목표 정하기' → 새 목표 창 (목표로 삼기 켜짐)", "새 목표" in t(pg, "#shh h1") and sw_on(pg, "#evlk"))
    esc(pg)
    pg.evaluate("localStorage.clear();localStorage.setItem('sys7-browser-ok','1')"); pg.reload(); pg.wait_for_timeout(200)
    c(pg, '[data-rg="start"]')
    for i in range(3):
        c(pg, '[data-rg="next"]', 200)
    s = st(pg)
    ok("A 다음만 누르면 기본값: 하루 틀 2개(기상 · 취침) 켜짐 · 그날 없음 · 종목은 기본 러닝만", all(r["on"] for r in s["rt"]) and [r["n"] for r in s["rt"]] == ["기상", "취침"] and linked(s) == [] and [p["k"] for p in s["tp"]] == ["run"], [[r["on"] for r in s["rt"]]])
    ok("A 넘침 없음", over(pg) <= 0)


# ───────────── 오늘 ─────────────
def today(pg):
    S = base(dd=[{"id": "g1", "n": "졸업", "d": "2027-05-19", "c": 5, "link": True, "at": "2026-12-12"}])
    S["ev"] = {"e1": {"t": "스터디", "d": "2026-12-12", "ad": False, "a": 600, "rep": {"f": "n"}, "loc": "도서관", "dir": "d2"},
               "e2": {"t": "여행", "d": "2026-12-11", "d2": "2026-12-13", "ad": True, "rep": {"f": "n"}, "dir": "d1"}}
    boot(pg, at(2026, 12, 12, 7, 5), S)
    ok("B 제목 = 12월 12일 토요일", t(pg, "#ttitle") == "12월 12일 토요일", t(pg, "#ttitle"))
    q0 = [pg.locator("#tqt .qm").inner_text(), pg.locator("#tqt .qa").inner_text()]
    ok("B 맨 위 하늘 안에 명언 · 출처 (제목보다 위)", pg.locator("#sky #tqt").count() == 1 and len(q0[0]) >= 2 and len(q0[1]) >= 2 and pg.locator("#tqt").bounding_box()["y"] < pg.locator("#ttitle").bounding_box()["y"], q0)
    ok("B 명언은 눌러도 바뀌지 않는 글 (단추 아님)", pg.evaluate("$('#tqt').tagName") == "DIV")
    Q = pg.evaluate("QUOTES")
    ok("B 명언 120개 넘게 · 겹침 없음 · 모두 출처 · 50자 이내", len(Q) >= 120 and len({q[0] for q in Q}) == len(Q) and all(q[0] and q[1] for q in Q) and max(len(q[0]) for q in Q) <= 50, [len(Q), max(len(q[0]) for q in Q)])
    ok("B 동서양 · 운동선수 · 우리 속담까지", all(any(k in q[1] for q in Q) for k in ("노자", "세네카", "킵초게", "우리 속담", "이순신", "괴테")))
    pg.wait_for_timeout(5600)
    q1 = pg.locator("#tqt .qm").inner_text()
    ok("B 5초가 지나면 저절로 다음 명언", q1 != q0[0] and q1 in [q[0] for q in Q], [q0[0], q1])
    cyc = pg.evaluate("(()=>{QBAG=[];const o=[];for(let i=0;i<QUOTES.length;i++){qNext();o.push(QI)}return o})()")
    ok("B 한 바퀴를 다 돌 때까지 겹치지 않음", sorted(cyc) == list(range(len(Q))) and cyc != list(range(len(Q))))
    firsts = set()
    for _ in range(4):
        pg.reload(); pg.wait_for_timeout(200); firsts.add(pg.locator("#tqt .qm").inner_text())
    ok("B 열 때마다 무작위로 시작 (네 번 열어 두 가지 넘게)", len(firsts) >= 2, firsts)
    pg.set_viewport_size({"width": 375, "height": 874}); pg.wait_for_timeout(100)
    bad = pg.evaluate("(()=>{const m=$('#tqt .qm'),a=$('#tqt .qa'),o=[];QUOTES.forEach(q=>{m.textContent=q[0];a.textContent=q[1];if(m.scrollHeight>m.clientHeight+1||a.scrollWidth>a.clientWidth+1)o.push(q[0].slice(0,12))});renderQuote();return o})()")
    ok("B 가장 좁은 화면(375)에서도 모든 명언이 세 줄 · 출처 한 줄 안에", not bad, bad[:5])
    pg.set_viewport_size({"width": 402, "height": 874}); pg.wait_for_timeout(100)
    ok("B 하늘색은 지금 시각대로 (오전 7시 = 새벽) · 화면은 어두운 한 가지(저장된 '라이트'는 무시)", pg.evaluate("document.documentElement.dataset.sky") == "d" and pg.evaluate("document.documentElement.dataset.theme") == "dark")
    bgs = pg.evaluate("['n','d','a','s','e'].map(k=>{document.documentElement.dataset.sky=k;return getComputedStyle(document.body,'::before').backgroundImage})")
    pg.evaluate("setSky()")
    ok("B 바탕색도 시각 따라 다섯 가지", len(set(bgs)) == 5, [b[:60] for b in bgs])
    ok("B 설정 단추는 톱니바퀴 (톱니 · 가운데 구멍)", pg.evaluate("(()=>{const s=$('#sky .gear svg');return !!s.querySelector('path[d*=\"A7.2\"]')&&!!s.querySelector('circle')&&!s.querySelector('path[d*=\"M12 2.8\"]')})()"))
    ok("B 그날 카드: 졸업 · D-158 · 보통", "졸업" in t(pg, "#tdd") and "D-158" in t(pg, "#tdd") and "보통" in t(pg, "#tdd"), t(pg, "#tdd"))
    ok("B 시계판 오전 · 점 = 기상 · 스터디", pg.get_attribute('[data-half="0"]', "aria-pressed") == "true" and pg.locator("#dial .qp").count() == 1 and pg.locator("#dial .ep").count() == 1, [pg.locator("#dial .qp").count(), pg.locator("#dial .ep").count()])
    ok("B 시계판 가운데 = 지금 시각 7:05", "7:05" in (pg.locator("#dial .dclk").text_content() or ""))
    ok("B 지금 = 기상 · 다음 = 스터디 2시간 55분 뒤", "기상" in t(pg, "#nowc .nrow") and "스터디" in t(pg, "#nowc") and "2시간 55분 뒤" in t(pg, "#nowc"), t(pg, "#nowc"))
    ok("B 초 단위 남은 시간 없음", not re.search(r"\d+:\d\d:\d\d", t(pg, "#nowc")), t(pg, "#nowc"))
    ok("B 오늘 일정 단추: 일정 2", "일정 2" in t(pg, "#tevb"))
    c(pg, "#tevb", 400)
    rows = pg.locator("#shc .xrow .m b").all_inner_texts()
    ok("B 오늘 일정 창엔 일정만 (루틴은 시계판과 지금 · 다음에만) · 종일이 먼저", rows == ["여행", "스터디"] and "종일" in t(pg, "#shc .xrow") and "기상" in t(pg, "#dial") and pg.evaluate("todayItems().filter(x=>x.kind==='rt').map(x=>x.n)") == ["기상", "취침"], rows)
    ok("B 일정 줄에 색 막대", pg.locator("#shc .cbar").count() == 2)
    esc(pg)
    ok("B 하루 틀은 체크하지 않음: 체크 칸 · '했어요' 단추 · 시계판 완료 표시 없음", pg.locator("[data-tog]").count() == 0 and pg.locator("#tql .ck").count() == 0 and "했어요" not in t(pg, "#nowc") and pg.locator("#dial .done").count() == 0)
    pg.evaluate("localStorage.setItem('sys7',JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('sys7')),{day:{'2026-12-11':{r:{wake:1}}}})))"); pg.reload(); pg.wait_for_timeout(250)
    ok("B 예전 하루 틀 체크 기록은 열 때 지움", st(pg)["day"] == {}, st(pg)["day"])
    tab(pg, "cal")
    ok("B 평가 카드(달력 탭): 목표마다 4단계", pg.locator("#crate .r4 button").count() == 4 and "목표에 가까워졌나요" in t(pg, "#crate"))
    c(pg, '#crate [data-v="2"]')
    ok("B 많이 가까이 = +2 저장", st(pg)["rate"]["2026-12-12"]["g1"] == 2)
    c(pg, '#crate [data-v="2"]')
    ok("B 같은 걸 다시 누르면 지움", "2026-12-12" not in st(pg)["rate"])
    c(pg, '#crate [data-v="-1"]')
    ok("B 조금 멀리 = -1", st(pg)["rate"]["2026-12-12"]["g1"] == -1 and pg.locator('#crate [data-v="-1"].on').count() == 1)
    tab(pg, "today")
    c(pg, '[data-half="1"]')
    ok("B 오후 판: 취침", pg.locator("#dial .qp").count() == 1 and "미리 보기" in t(pg, "#dnote"), [pg.locator("#dial .qp").count(), t(pg, "#dnote")])
    c(pg, "#tevb", 400)
    c(pg, '#shc .xrow >> text=스터디', 400)
    ok("B 일정 줄 누르면 일정 창", pg.locator("#evf").count() == 1 and pg.input_value("#evt") == "스터디")
    pg.evaluate("closeSheet(true)"); pg.wait_for_timeout(200)
    pg.evaluate("openSheet('set')"); pg.wait_for_timeout(300)
    c(pg, '#shc [data-open="frame"]', 400)
    ok("B 설정의 '루틴' → 루틴 창 (기상 · 취침)", pg.locator('#shc [data-rton]').count() == 2)
    pg.evaluate("closeSheet(true)"); pg.wait_for_timeout(200)
    c(pg, "#tdd .ddc", 400)
    ok("B 그날 카드 누르면 그날 창", "졸업" in t(pg, "#shh h1") and pg.locator("#shc .tierr").count() == 5)
    ok("B 평가 문구: 최근 세 번", "최근 평가 세 번" in t(pg, "#shc") or "최근 1번" in t(pg, "#shc"), t(pg, "#shc")[:200])
    esc(pg)
    # 밤·자정 넘김
    boot(pg, at(2026, 12, 12, 23, 30), keep=True)
    ok("B 23:30 지금 = 잘 시간", "잘 시간" in t(pg, "#nowc"), t(pg, "#nowc"))
    ok("B 다음 = 내일 기상", "기상" in t(pg, "#nowc") and "내일" in t(pg, "#nowc"), t(pg, "#nowc"))
    boot(pg, at(2026, 12, 12, 23, 59), keep=True)
    ok("B 23:59엔 아직 오늘", t(pg, "#ttitle") == "12월 12일 토요일", t(pg, "#ttitle"))
    boot(pg, at(2026, 12, 13, 0, 1), keep=True)
    ok("B 자정이 지나면 바로 새 날", t(pg, "#ttitle") == "12월 13일 일요일" and "여행" in pg.evaluate("evOn(TODAY).map(e=>e.t)") and "D-157" in t(pg, "#tdd"), [t(pg, "#ttitle"), t(pg, "#tdd")])
    ok("B 0:01 지금 = 잘 시간(어젯밤 취침 → 오늘 기상까지) · 다음 = 기상", "잘 시간" in t(pg, "#nowc") and "오전 7:00까지" in t(pg, "#nowc") and "기상" in t(pg, "#nowc"), t(pg, "#nowc"))
    # 10.0: 눕는 범위가 끝나도 기상까지 잘 시간 (예전엔 '빈 시간')
    S = base()
    S["rt"][1]["t"] = 1350; S["rt"][1]["t2"] = 1410; S["rt"][0]["t"] = 360
    boot(pg, at(2026, 12, 16, 23, 59), S)
    ok("B 취침 범위(10:30–11:30)가 지난 11:59 = 잘 시간 · 오전 6:00까지 · 다음 = 내일 기상", "잘 시간" in t(pg, "#nowc") and "오전 6:00까지" in t(pg, "#nowc") and "빈 시간" not in t(pg, "#nowc") and "내일" in t(pg, "#nowc"), t(pg, "#nowc"))
    boot(pg, at(2026, 12, 17, 5, 40), keep=True)
    ok("B 새벽 5:40 (기상 전) = 잘 시간 · 다음 = 기상 20분 뒤", "잘 시간" in t(pg, "#nowc") and "20분 뒤" in t(pg, "#nowc"), t(pg, "#nowc"))
    boot(pg, at(2026, 12, 17, 6, 30), keep=True)
    ok("B 기상 뒤엔 잘 시간이 아님", "잘 시간" not in t(pg, "#nowc"), t(pg, "#nowc"))
    S["rt"][1]["on"] = False
    boot(pg, at(2026, 12, 17, 0, 30), S)
    ok("B 취침을 꺼 두면 새벽은 '하루 시작 전'", "하루 시작 전" in t(pg, "#nowc"), t(pg, "#nowc"))
    # 취침 범위 · 요일 루틴
    S = base()
    S["rt"][1]["t2"] = 1410
    S["rt"].append({"id": "r1", "n": "영어 단어", "t": 1260, "on": True, "days": [1, 3, 5]})
    boot(pg, at(2026, 12, 14, 9, 0), S)
    ok("B 취침 범위 안내 (다음 = 영어 단어 · 그 뒤 취침 범위는 하루 틀 정보에)", pg.evaluate("todayItems().find(x=>x.n==='취침').sub") == "~ 오후 11:30 사이에 눕기")
    c(pg, '[data-half="1"]', 200)
    lb = pg.evaluate("[...document.querySelectorAll('#dial .lb')].map(g=>g.textContent)")
    ok("B 취침을 범위로 정하면 시계판에 띠(11:00 → 11:30)와 '11:00–11:30'", pg.locator("#dial path.rng").count() == 1 and any("취침" in x and "11:00–11:30" in x for x in lb), lb)
    S["rt"][1]["t2"] = 30
    boot(pg, at(2026, 12, 14, 23, 10), S)
    ok("B 자정을 넘는 범위(11:00–12:30): 띠는 12시까지 · 지금 = 잘 시간 · 오후 11:00 – 오전 12:30 사이에 눕기", pg.locator("#dial path.rng").count() == 1 and "11:00–12:30" in pg.evaluate("[...document.querySelectorAll('#dial .lb')].map(g=>g.textContent).join('|')") and "오후 11:00 – 오전 12:30 사이에 눕기" in t(pg, "#nowc"), t(pg, "#nowc"))
    d = pg.evaluate("$('#dial path.rng').getAttribute('d')")
    ok("B 띠는 시계판 위쪽 끝(12시)에서 멈춤", d and abs(float(d.split("A")[1].split()[-1]) - pg.evaluate("(()=>{const s=$('#dial svg');return +s.getAttribute('height')/2-(+s.getAttribute('height')-76)/2})()")) < 1.5, d)
    ok("B 월요일엔 영어 단어", "영어 단어" in pg.evaluate("todayItems().map(x=>x.n)"))
    boot(pg, at(2026, 12, 15, 9, 0), keep=True)
    ok("B 화요일엔 영어 단어 없음", "영어 단어" not in pg.evaluate("todayItems().map(x=>x.n)"))
    ok("B 넘침 없음", over(pg) <= 0)


# ───────────── 하루 틀 ─────────────
def frame(pg):
    boot(pg, at(2026, 12, 14, 9, 0), base())
    pg.evaluate("openSheet('frame')"); pg.wait_for_timeout(400)
    ok("C 루틴: 기본 2개(기상 · 취침) · 스위치", pg.locator('#shc [data-rton]').count() == 2 and "시작 시각만" in t(pg, "#shc"))
    c(pg, '#shc [data-rton="wake"]')
    ok("C 기상 끄기 → 시계판에서 빠짐", st(pg)["rt"][0]["on"] is False and "기상" not in t(pg, "#dial") and "꺼 둠" in t(pg, "#shc"))
    c(pg, '#shc [data-rton="wake"]')
    ok("C 다시 켜기", st(pg)["rt"][0]["on"] is True and "기상" in t(pg, "#dial"))
    c(pg, '#shc [data-open="rt:wake"]', 300)
    ok("C 기상 창: 뒤로 단추 · 일어나는 시각 · 범위로 정하기", pg.locator("#shback").count() == 1 and "일어나는 시각" in t(pg, "#shc") and pg.locator("#rtrg").count() == 1 and "사이에 일어나기" in t(pg, "#shc"))
    pg.fill("#rtt", "06:30"); c(pg, "#rtrg"); pg.fill("#rtt2", "07:00"); c(pg, "#rtsave", 300)
    ok("C 기상 06:30 ~ 07:00 범위 저장 → 하루 틀 창으로", st(pg)["rt"][0]["t"] == 390 and st(pg)["rt"][0].get("t2") == 420 and pg.locator('#shc [data-rton]').count() == 2 and "오전 6:30 – 7:00" in t(pg, "#shc"), [st(pg)["rt"][0], t(pg, "#shc")[:200]])
    ok("C 시계판에도 범위 (6:30–7:00)", "6:30–7:00" in t(pg, "#dial"), t(pg, "#dial"))
    c(pg, '#shc [data-open="rt:sleep"]', 300)
    c(pg, "#rtrg")
    pg.fill("#rtt", "23:00"); pg.fill("#rtt2", "22:30"); c(pg, "#rtsave")
    ok("C 범위 늦어도 시각이 12시간 넘게 뒤(=앞)면 막힘", "t2" not in st(pg)["rt"][1] and pg.locator("#rtt2").count() == 1)
    pg.fill("#rtt2", "00:30"); c(pg, "#rtsave", 300)
    ok("C 자정 넘는 범위 저장 (23:00~00:30)", st(pg)["rt"][1].get("t2") == 30, st(pg)["rt"][1])
    c(pg, '#shc [data-open="rt:wake"]', 300)
    c(pg, "#rtrg"); c(pg, "#rtsave", 300)
    ok("C 범위 끄면 시작 시각만", "t2" not in st(pg)["rt"][0])
    c(pg, '#shc [data-open="rt:wake"]', 300)
    c(pg, "#rtdel"); mok(pg, 300)
    ok("C 기상 지우기 → '다시 넣기'", all(r["id"] != "wake" for r in st(pg)["rt"]) and pg.locator('#shc [data-rtback="wake"]').count() == 1 and pg.locator('#shc [data-rtback]').count() == 1)
    c(pg, '#shc [data-rtback="wake"]')
    ok("C 다시 넣기 → 기본 시각으로", any(r["id"] == "wake" and r["t"] == 420 for r in st(pg)["rt"]))
    c(pg, '#shc [data-open="rt:new"]', 300)
    c(pg, "#rtsave")
    ok("C 이름 없으면 막힘", pg.locator("#rtn").count() == 1)
    pg.fill("#rtn", "영어 단어"); pg.fill("#rtt", "21:00")
    for d in ("1", "3", "5"):
        c(pg, f'#shc [data-wd="{d}"]', 60)
    c(pg, "#rtsave", 300)
    r = [x for x in st(pg)["rt"] if x["n"] == "영어 단어"]
    ok("C 내 루틴 저장 (월수금 · 21:00 · 범위 없음)", len(r) == 1 and r[0]["t"] == 1260 and sorted(r[0]["days"]) == [1, 3, 5] and "t2" not in r[0], r)
    c(pg, f'#shc [data-open="rt:{r[0]["id"]}"]', 300)
    ok("C 내 루틴에도 범위로 정하기 (사이에 하기)", pg.locator("#rtrg").count() == 1 and "사이에 하기" in t(pg, "#shc"))
    c(pg, "#rtrg"); pg.fill("#rtt2", "21:40"); c(pg, "#rtsave", 300)
    r = [x for x in st(pg)["rt"] if x["n"] == "영어 단어"][0]
    ok("C 내 루틴 범위 저장 (21:00 ~ 21:40)", r.get("t2") == 1300, r)
    c(pg, '#shc [data-open="rt:new"]', 300)
    pg.fill("#rtn", "스트레칭"); pg.fill("#rtt", "22:00"); c(pg, "#rtrg"); pg.fill("#rtt2", "22:20"); c(pg, "#rtsave", 300)
    r2 = [x for x in st(pg)["rt"] if x["n"] == "스트레칭"]
    ok("C 새 루틴을 만들 때부터 범위", len(r2) == 1 and r2[0]["t"] == 1320 and r2[0].get("t2") == 1340, r2)
    ok("C 하루 틀 창의 내 루틴 줄", "영어 단어" in t(pg, "#shc") and "월 수 금" in t(pg, "#shc"), t(pg, "#shc")[-200:])
    esc(pg)
    ok("C 월요일 하루 틀에 영어 단어", "영어 단어" in pg.evaluate("todayItems().map(x=>x.n)"))
    pg.evaluate("openSheet('rt:'+S.rt.find(r=>r.n==='영어 단어').id)"); pg.wait_for_timeout(400)
    c(pg, "#rtdel"); mok(pg, 300)
    ok("C 내 루틴 지우기", not any(x["n"] == "영어 단어" for x in st(pg)["rt"]) and "영어 단어" not in pg.evaluate("todayItems().map(x=>x.n)"))
    boot(pg, at(2026, 12, 14, 22, 5), keep=True)
    ok("C 범위 루틴: 시계판 띠 · 지금 = 스트레칭 오후 10:00 – 10:20 사이에 하기", pg.locator("#dial path.rng").count() >= 2 and "오후 10:00 – 10:20 사이에 하기" in t(pg, "#nowc"), t(pg, "#nowc"))
    # 시계판 색: 기본 흰색 + 8색
    pg.evaluate("openSheet('rt:'+S.rt.find(r=>r.n==='스트레칭').id)"); pg.wait_for_timeout(400)
    ok("C 루틴 창: 시계판 색 9칸(기본 흰색 + 8색) · 처음엔 기본", pg.locator("#shc .cols [data-col]").count() == 9 and pg.locator('#shc .cols [data-col="0"].on').count() == 1)
    c(pg, '#shc .cols [data-col="3"]'); c(pg, "#rtsave", 300)
    ok("C 색 저장 (3번)", [x for x in st(pg)["rt"] if x["n"] == "스트레칭"][0].get("c") == 3)
    boot(pg, at(2026, 12, 14, 22, 5), keep=True)
    ok("C 시계판 띠 · 점이 고른 색 · 색 없는 틀은 흰 띠", pg.locator("#dial path.rng.cc").count() == 1 and "--c3" in (pg.get_attribute("#dial path.rng.cc", "style") or "") and pg.locator("#dial path.rng:not(.cc)").count() >= 1 and pg.evaluate("getComputedStyle(document.querySelector('#dial path.rng:not(.cc)')).getPropertyValue('--j').trim()") == "#fff")
    pg.evaluate("openSheet('rt:'+S.rt.find(r=>r.n==='스트레칭').id)"); pg.wait_for_timeout(400)
    c(pg, '#shc .cols [data-col="0"]'); c(pg, "#rtsave", 300)
    ok("C 기본으로 되돌리면 색 지움", "c" not in [x for x in st(pg)["rt"] if x["n"] == "스트레칭"][0])
    pg.evaluate("commit(s=>{s.rt.find(r=>r.n==='스트레칭').c='x'})"); boot(pg, at(2026, 12, 14, 22, 5), keep=True)
    ok("C 잘못된 색 값은 불러올 때 지움", "c" not in [x for x in st(pg)["rt"] if x["n"] == "스트레칭"][0])
    # 긴 이름: 30자까지 · 시계판에선 두 줄로
    pg.evaluate("openSheet('rt:new')"); pg.wait_for_timeout(300)
    ok("C 루틴 이름은 30자까지", pg.get_attribute("#rtn", "maxlength") == "30")
    pg.evaluate("closeSheet(true)")
    w = pg.evaluate("[wrap2('그림연습(휴대전화X)',90,12.5),wrap2('Learn some guitar every day',110,12.5),wrap2('짧음',90,12.5)]")
    ok("C 긴 이름은 괄호 · 띄어쓰기 앞에서 두 줄로, 짧으면 한 줄", w[0][0] == "그림연습" and w[0][1].startswith("(") and len(w[1]) == 2 and not w[1][0].endswith(" ") and w[2] == ["짧음"], w)
    s9 = base(); s9["rt"] = [{"id": "r1", "n": "그림연습(휴대전화X) 집중", "t": 480, "t2": 620, "on": True, "days": []}, {"id": "r2", "n": "Learn some guitar", "t": 380, "t2": 440, "on": True, "days": []}]
    boot(pg, at(2026, 12, 16, 9, 0), s9)
    lab = pg.evaluate("[...document.querySelectorAll('#dial .lbn')].map(t=>[...t.querySelectorAll('span')].map(x=>x.textContent))")
    ok("C 시계판: 긴 이름이 두 줄 · 글자 잘림 없음 · 겹침 없음", any(len(x) == 2 for x in lab) and all("…" not in "".join(x) for x in lab) and pg.evaluate("(()=>{const B=[...document.querySelectorAll('#dial .lb')].map(g=>g.getBoundingClientRect());for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const a=B[i],b=B[j];if(a.x<b.x+b.width&&b.x<a.x+a.width&&a.y<b.y+b.height&&b.y<a.y+a.height)return false}return true})()"), lab)
    # 지금: 시계판과 같게
    s8 = base(); s8["rt"] = [{"id": "wake", "key": "wake", "n": "기상", "t": 360, "on": True, "days": []}, {"id": "r1", "n": "정리", "t": 380, "t2": 440, "on": True, "days": []}, {"id": "r2", "n": "그림연습", "t": 440, "t2": 670, "on": True, "days": []}, {"id": "r3", "n": "운동", "t": 690, "on": True, "days": []}, {"id": "sleep", "key": "sleep", "n": "취침", "t": 1350, "t2": 1410, "on": True, "days": []}]
    for hh, mm, want, bad in ((9, 0, "그림연습", "빈 시간"), (11, 45, "운동", "빈 시간"), (12, 45, "빈 시간", "운동"), (18, 8, "빈 시간", "운동"), (22, 40, "잘 시간", "빈 시간")):
        boot(pg, at(2026, 12, 16, hh, mm), s8)
        v = t(pg, "#nowc .nrow")
        ok(f"C {hh}:{mm:02d} 지금 = {want} ('{bad}' 아님)", want in v and bad not in v, v)
    boot(pg, at(2026, 12, 16, 18, 8), s8)
    ok("C 빈 시간에도 다음 = 취침", "취침" in t(pg, "#nowc") and "다음" in t(pg, "#nowc"), t(pg, "#nowc"))
    s7 = base(); s7["rt"] = copy.deepcopy(BASE_RT[:1] + OLD_RT + BASE_RT[1:])
    boot(pg, at(2026, 12, 14, 9, 0), s7)
    ok("C 예전 기록의 아침 · 점심 · 저녁 틀은 지워짐 (기상 · 취침만)", [r["id"] for r in st(pg)["rt"]] == ["wake", "sleep"], [r["id"] for r in st(pg)["rt"]])
    ok("C 넘침 없음", over(pg) <= 0)


# ───────────── 일정 ─────────────
def cal(pg):
    boot(pg, at(2026, 12, 12, 9, 0), base(prof={"name": "민", "bd": "2005-12-20", "d": "2026-12-12", "at": "x"}))
    tab(pg, "cal")
    ok("D 달력 보기: 월 · 년 · 목록 순서 (일 보기 없음) · 처음은 월", pg.locator("[data-calv]").all_inner_texts() == ["월", "년", "목록"] and pg.get_attribute('[data-calv="m"]', "aria-pressed") == "true" and pg.locator("#calg").count() == 1 and pg.locator("#mapw").count() == 0, pg.locator("[data-calv]").all_inner_texts())
    c(pg, '[data-calv="y"]', 600)
    ok("D 달력은 달력 탭 · 아래 탭은 오늘 · 달력 · 운동", pg.locator("#v-cal #calv").count() == 1 and pg.is_visible("#v-cal") and pg.is_hidden("#v-today") and pg.locator("#nav button").all_inner_texts() == ["오늘", "달력", "운동"])
    c(pg, "#caladd", 400)
    ok("D 년 보기의 + = 더하기 · 일정 (오늘 · 목표로 삼기 꺼짐)", "더하기" in t(pg, "#shh h1") and pg.locator("#shc #evf").count() == 1 and pg.input_value("#evd") == "2026-12-12" and not sw_on(pg, "#evlk"))
    esc(pg)
    c(pg, '#mapw [data-ym="2026-12"]', 600)
    ok("D 달을 누르면 그 달로 다가감 (월 보기)", pg.locator("#calg").count() == 1 and "2026년 12월" in t(pg, ".calh b") and pg.get_attribute('[data-calv="m"]', "aria-pressed") == "true")
    ok("D 월 보기 · 월요일부터(맨 앞은 주차 칸)", pg.evaluate("[...document.querySelectorAll('#calg .wd:not(.wkh)')].map(e=>e.textContent).join('')") == "월화수목금토일" and pg.locator("#calg .wkh").count() == 1)
    ok("D 오늘 칸 표시 · 성탄절 빨강", pg.locator('[data-cday="2026-12-12"].now').count() == 1 and pg.locator('[data-cday="2026-12-25"].sun').count() == 1)
    ok("D 생일 칸 (12/20) · 만 나이", "생일" in pg.locator('[data-cday="2026-12-20"]').inner_text() and "만 21살" in pg.evaluate("marksOn('2026-12-20').map(m=>m.t).join()"))
    ok("D 고른 날 목록 · 더하기 단추 줄은 없음(달력 머리 + 하나)", "12월 12일 토요일 · 오늘" in t(pg, ".dayl") and pg.locator(".dadd").count() == 0)
    c(pg, "#caladd", 400)
    ok("D 월 보기의 + = 새 일정: 오늘 날짜 · 시각", pg.input_value("#evd") == "2026-12-12" and pg.input_value("#eva") == "10:00", [pg.input_value("#evd"), pg.input_value("#eva")])
    c(pg, "#evsave")
    ok("D 제목 없으면 막힘", pg.locator("#evf").count() == 1 and st(pg)["ev"] == {})
    pg.fill("#evt", "스터디"); pg.fill("#evl", "도서관"); pg.fill("#eva", "19:00")
    c(pg, "#evbon"); pg.fill("#evb", "21:00")
    c(pg, '[data-rep="w"]'); pg.fill("#evu", "2027-01-02")
    ok("D 반복을 고르면 '선으로 잇기' 칸이 숨음", pg.locator("#evlkw").is_hidden())
    c(pg, '#shc [data-col="2"]'); pg.fill("#evm", "3단원"); pg.fill("#evu2", "example.com")
    c(pg, "#evsave", 300)
    E = st(pg)["ev"]; e = list(E.values())[0]; eid = list(E.keys())[0]
    ok("D 일정 저장: 시각 · 끝 · 매주 · 반복 끝 · 색 · 메모 · 링크 (선 없음)", e["a"] == 1140 and e["b"] == 1260 and e["rep"] == {"f": "w", "u": "2027-01-02"} and e["c"] == 2 and not e.get("link") and "dir" not in e and e["memo"] == "3단원" and e["url"] == "example.com", e)
    occ = [d for d in ["2026-12-12", "2026-12-19", "2026-12-26", "2027-01-02", "2027-01-09"] if pg.evaluate(f"evOn('{d}').length")]
    ok("D 매주 반복 · 반복 끝 날까지 (끝 날 포함)", occ == ["2026-12-12", "2026-12-19", "2026-12-26", "2027-01-02"], occ)
    ok("D 달력 칸에 색 칩", "스터디" in pg.locator('[data-cday="2026-12-19"]').inner_text())
    c(pg, '[data-cday="2026-12-19"]')
    ok("D 날짜를 누르면 그날 목록", "12월 19일" in t(pg, ".dayl") and "스터디" in t(pg, ".dayl") and "매주" in t(pg, ".dayl"))
    c(pg, '[data-cday="2026-12-19"]')
    ok("D 같은 날을 또 눌러도 월 보기 그대로", pg.locator("#calg").count() == 1)
    c(pg, '.dayl [data-open^="ev:"]', 400)
    pg.fill("#evt", "스터디 (장소 바뀜)"); c(pg, "#evsave", 200)
    ok("D 반복 일정 고치면 '이 날만 / 모든 날' 물음", pg.locator("#modal").is_visible() and "이 날만" in t(pg, "#modal"))
    c(pg, "#mok", 300)
    E = st(pg)["ev"]
    ok("D 이 날만: 원래 일정에서 그날 빠지고 새 일정 하나", E[eid]["ex"] == ["2026-12-19"] and len(E) == 2 and any(v["t"] == "스터디 (장소 바뀜)" and v["d"] == "2026-12-19" and v["rep"]["f"] == "n" for v in E.values()), E)
    c(pg, '[data-cday="2026-12-26"]'); c(pg, '.dayl [data-open^="ev:"]', 400)
    c(pg, "#evdel", 200)
    c(pg, "#mok", 300)
    ok("D 반복 중 이 날만 지우기", st(pg)["ev"][eid]["ex"] == ["2026-12-19", "2026-12-26"] and not pg.evaluate("evOn('2026-12-26').length"))
    c(pg, '[data-cday="2026-12-12"]'); c(pg, '.dayl [data-open^="ev:"]', 400)
    pg.fill("#evl", "카페"); c(pg, "#evsave", 300)
    ok("D 첫 날을 고치면 묻지 않고 모두", st(pg)["ev"][eid]["loc"] == "카페" and not pg.locator("#modal").is_visible())
    c(pg, "#caladd", 400)
    pg.fill("#evt", "가족 여행"); c(pg, "#evad")
    ok("D 종일 켜면 시각 칸 숨고 끝나는 날", pg.locator("#evaw").is_hidden() and pg.locator("#evd2w").is_visible())
    pg.fill("#evd", "2026-12-24"); pg.fill("#evd2", "2026-12-26"); c(pg, "#evsave", 300)
    ok("D 여러 날 종일: 24 · 25 · 26일 모두", all(pg.evaluate(f"evOn('{d}').some(e=>e.t==='가족 여행')") for d in ("2026-12-24", "2026-12-25", "2026-12-26")) and not pg.evaluate("evOn('2026-12-27').some(e=>e.t==='가족 여행')"))
    ok("D 달력 칸에도 3일 모두 이어지는 띠(이름은 첫 칸에)", all(pg.locator(f'[data-cday="{d}"] .el.sp').count() == 1 for d in ("2026-12-24", "2026-12-25", "2026-12-26")) and "가족 여행" in pg.locator('[data-cday="2026-12-24"]').inner_text() and pg.locator('[data-cday="2026-12-24"] .el.sp.s0').count() == 1 and pg.locator('[data-cday="2026-12-26"] .el.sp.e0').count() == 1)
    pg.evaluate("commit(s=>{s.ev.m31={t:'월말 정리',d:'2026-12-31',ad:true,rep:{f:'m'}};s.ev.y1={t:'기념일',d:'2026-12-30',ad:true,rep:{f:'y'}};s.ev.w2={t:'격주 모임',d:'2026-12-13',ad:false,a:600,rep:{f:'w2'}}})")
    ok("D 매월 31일은 31일 있는 달만", pg.evaluate("[evOn('2027-01-31').length>0,evOn('2027-02-28').some(e=>e.t==='월말 정리'),evOn('2027-03-31').some(e=>e.t==='월말 정리')]") == [True, False, True])
    ok("D 매년 · 2주마다", pg.evaluate("[evOn('2027-12-30').some(e=>e.t==='기념일'),evOn('2026-12-27').some(e=>e.t==='격주 모임'),evOn('2026-12-20').some(e=>e.t==='격주 모임')]") == [True, True, False])
    c(pg, '[data-calnav="1"]', 400)
    ok("D 다음 달 (1월)", "2027년 1월" in t(pg, ".calh b"))
    c(pg, '[data-cday="2026-12-28"]', 400)
    ok("D 다른 달 날짜 칸을 누르면 그 달로(1월 달력 첫 줄의 12월 28일)", "2026년 12월" in t(pg, ".calh b") and "12월 28일" in t(pg, ".dayl"), t(pg, ".calh b"))
    c(pg, '[data-cal="today"]', 400)
    ok("D 오늘 단추", "2026년 12월" in t(pg, ".calh b") and pg.locator('[data-cday="2026-12-12"].now').count() == 1)
    c(pg, '[data-calv="y"]', 600)
    ok("D 월 → 년: 지도 · 이 달이 보이게", pg.locator("#mapw").count() == 1 and pg.evaluate("(()=>{const r=document.querySelector('#mapw [data-ym=\"2026-12\"]').getBoundingClientRect();return r.top<innerHeight&&r.bottom>0})()"))
    ok("D 년 보기: 일정 있는 날 굵게 · 오늘 빨강", pg.locator('#mapw [data-md="2026-12-21"].ev').count() == 0 and pg.locator('#mapw [data-md="2026-12-24"].ev').count() == 1 and pg.locator("#mapw i.td").count() == 1)
    c(pg, '[data-calv="l"]')
    ok("D 목록: 다가오는 일정 날짜별", pg.locator(".lst .grp").count() >= 5 and "오늘" in t(pg, ".lst .grp"), pg.locator(".lst .grp").count())
    c(pg, '[data-open="find"]', 400)
    pg.fill("#fq", "여행"); pg.wait_for_timeout(150)
    ok("D 찾기: 제목으로", "가족 여행" in t(pg, "#fres"))
    pg.fill("#fq", "카페"); pg.wait_for_timeout(150)
    ok("D 찾기: 장소로", "스터디" in t(pg, "#fres"))
    pg.fill("#fq", "없는말"); pg.wait_for_timeout(150)
    ok("D 찾기: 없으면 안내", "맞는 일정이 없어요" in t(pg, "#fres"))
    esc(pg)
    c(pg, '[data-calv="m"]', 500); c(pg, '[data-cday="2026-12-11"]'); c(pg, '[data-cday="2026-12-12"]'); c(pg, '.dayl [data-open^="ev:"]', 400)
    with pg.expect_download() as dl:
        c(pg, "#evics", 300)
    ics = open(dl.value.path(), encoding="utf-8").read()
    ok("D 캘린더 파일: 일정 · 매주 반복 · 빠진 날 · 알림", "BEGIN:VEVENT" in ics and "RRULE:FREQ=WEEKLY;UNTIL=20270102" in ics and "EXDATE" in ics and "SUMMARY:스터디" in ics and "LOCATION:카페" in ics and "VALARM" in ics, ics[:400])
    ok("D 캘린더 파일 이름", dl.value.suggested_filename.endswith(".ics"), dl.value.suggested_filename)
    c(pg, "#evdel", 200)
    c(pg, '#modal [data-mi="1"]', 300)
    ok("D 반복 일정 모두 지우기", eid not in st(pg)["ev"])
    ok("D 넘침 없음", over(pg) <= 0)


# ───────────── 큰 그림 ─────────────
def big(pg):
    boot(pg, at(2026, 12, 12, 9, 0), base())
    tab(pg, "cal"); c(pg, '[data-calv="y"]', 600)
    ok("E 달력(년): 목표 줄 · '+ 목표 정하기' · 액자 · 상태/방향 없음", pg.locator('#tdd [data-open="eve:new||g"]').count() == 1 and pg.locator("#yframe #mapw").count() == 1 and "상태" not in t(pg, "#calv") and "방향" not in t(pg, "#calv"))
    ok("E 목표가 없으면 한 줄 설명", "목표로 삼으면" in t(pg, "#calv"))
    fr = pg.locator("#yframe").bounding_box()
    ok("E 액자 높이 = 화면의 62% (360~560)", abs(fr["height"] - round(min(560, max(360, 874 * .62)))) <= 1, fr)
    rel = pg.evaluate("(()=>{const f=$('#mapw').getBoundingClientRect(),m=$('#mapw [data-ym=\"2026-12\"]').getBoundingClientRect();return m.top-f.top})()")
    ok("E 처음엔 이번 달이 액자 위쪽", 0 <= rel <= 120, rel)
    hdr = pg.evaluate("(()=>{const f=$('#mapw').getBoundingClientRect();return [...document.querySelectorAll('#mapw .yr')].filter(e=>e.classList.contains('st')&&Math.abs(e.getBoundingClientRect().top-f.top)<12).map(e=>e.textContent)})()")
    ok("E 연도 머리가 액자 맨 위에 붙어 있음 (2026년)", hdr == ["2026년"], hdr)
    yrs = lambda: pg.evaluate("[...document.querySelectorAll('#mapw .yb')].map(e=>+e.dataset.y)")
    y0 = yrs()
    for _ in range(10):
        pg.evaluate("$('#mapw').scrollTop+=1200"); pg.wait_for_timeout(60)
    ok("E 액자 안에서 아래로 끝없이 (해가 계속 붙음)", max(yrs()) >= max(y0) + 5, [y0, yrs()])
    pg.evaluate("$('#mapw').scrollTop=0"); pg.wait_for_timeout(500)
    ok("E 위로도 끝없이 (지난 해가 붙고 보던 자리는 그대로)", min(yrs()) < min(y0) and pg.evaluate("$('#mapw').scrollTop") > 300, [yrs()[:3], pg.evaluate("$('#mapw').scrollTop")])
    c(pg, '[data-cal="today"]', 800)
    rel = pg.evaluate("(()=>{const f=$('#mapw').getBoundingClientRect(),m=$('#mapw [data-ym=\"2026-12\"]').getBoundingClientRect();return m.top-f.top})()")
    ok("E 오늘 단추 → 이번 달로", 0 <= rel <= 120, rel)
    tab(pg, "today")
    c(pg, '#tdd [data-open="eve:new||g"]', 400)
    ok("E '+ 목표' → 새 목표 창: 목표로 삼기 켜짐 · 종일 · 반복 숨김", "새 목표" in t(pg, "#shh h1") and sw_on(pg, "#evlk") and sw_on(pg, "#evad") and pg.locator("#evrw").is_hidden())
    pg.fill("#evt", "졸업"); pg.fill("#evd", "2026-12-10"); c(pg, "#evsave")
    ok("E 지난 날짜로는 선을 못 이음", linked(st(pg)) == [] and "내일 이후" in t(pg, "#toasts"))
    pg.fill("#evd", "2026-12-12"); c(pg, "#evsave")
    ok("E 오늘 날짜로도 못 이음", linked(st(pg)) == [])
    pg.fill("#evd", "2027-05-19"); c(pg, '#shc [data-col="2"]'); c(pg, "#evsave", 500)
    tab(pg, "cal")
    G = linked(st(pg))
    ok("E 그날 저장 = 선 이은 일정 · 색 2 · 오늘부터 평가", len(G) == 1 and G[0]["c"] == 2 and G[0]["at"] == "2026-12-12" and G[0]["rep"] == {"f": "n"}, G)
    g1 = G[0]["id"]
    ok("E 액자에 선 1개 · 그날 칸 색", pg.locator('#mapov path[data-ddp]').count() == 1 and pg.locator('#mapw [data-md="2027-05-19"].dd').count() == 1)
    ok("E 그날 줄: D-158 · 보통", "D-158" in tdd(pg) and "보통" in tdd(pg))
    c(pg, "#caladd", 400)
    ok("E + = 새 일정 · 선 잇기 꺼짐 · 반복 보임", not sw_on(pg, "#evlk") and pg.locator("#evrw").is_visible())
    pg.fill("#evt", "첫 마라톤"); pg.fill("#evd", "2030-09-18"); c(pg, "#evlk")
    ok("E 선 잇기 켜면 반복 숨김", pg.locator("#evrw").is_hidden())
    c(pg, "#evsave", 500)
    ok("E 먼 그날(2030년 9월)까지 액자 안 달력이 이어짐", pg.locator('#mapw [data-md="2030-09-18"]').count() == 1 and pg.locator('#mapw .yb[data-y="2030"]').count() == 1)
    ok("E 선 2개 · 그날 줄 날짜순", pg.locator('#mapov path[data-ddp]').count() == 2 and pg.evaluate("(renderToday(),[...document.querySelectorAll('#tdd .ddc .m b')].map(b=>b.textContent))") == ["졸업", "첫 마라톤"], pg.evaluate("[...document.querySelectorAll('#tdd .ddc .m b')].map(b=>b.textContent)"))
    hd = pg.evaluate("(()=>{const f=$('#mapw').getBoundingClientRect();return [...document.querySelectorAll('#mapw .yr')].filter(e=>{const r=e.getBoundingClientRect();return r.bottom>f.top&&r.top<f.bottom}).map(e=>[e.textContent,e.classList.contains('st'),getComputedStyle(e).backgroundColor])})()")
    ok("E 연도 머리: 위에 붙은 것만 흐린 유리 알약(아래로 지나가는 숫자를 가림) · 제자리 머리는 투명(선이 글자 뒤로 이어짐)", len(hd) >= 2 and hd[0][1] and hd[0][2] != "rgba(0, 0, 0, 0)" and all((not x[1]) and x[2] == "rgba(0, 0, 0, 0)" for x in hd[1:]) and int(pg.evaluate("getComputedStyle($('#mapw .yr')).zIndex")) > int(pg.evaluate("getComputedStyle($('#mapov')).zIndex")), hd)
    pg.evaluate("$('#mapw').scrollTop+=500"); pg.wait_for_timeout(200)
    hd = pg.evaluate("(()=>{const f=$('#mapw').getBoundingClientRect();return [...document.querySelectorAll('#mapw .yr.st')].filter(e=>e.getBoundingClientRect().bottom>f.top).map(e=>e.textContent)})()")
    ok("E 내려가면 그 해 머리가 위에 붙음", hd == ["2027년"], hd)
    c(pg, '[data-cal="today"]', 800)
    pg.evaluate("commit(s=>{s.ev.gs={t:'끝 칸',d:'2027-01-31',ad:true,rep:{f:'n'},c:5,link:true,at:'2026-12-12'}})"); pg.wait_for_timeout(200)
    fin = pg.evaluate("(()=>{const R=$('#mapw').getBoundingClientRect();return [...document.querySelectorAll('#mapov g.mf')].map(g=>{const r=g.getBoundingClientRect();return r.left>=R.left&&r.right<=R.right})})()")
    ok("E 맨 오른쪽(일요일) 그날의 얼굴도 액자 안에 담김", len(fin) == 3 and all(fin), fin)
    pg.evaluate("commit(s=>{delete s.ev.gs})")
    gap = pg.evaluate("(()=>{const w=$('#mapw'),R=w.getBoundingClientRect(),r=$('#mapw i.td').getBoundingClientRect(),cx=r.left-R.left+r.width/2,cy=r.top-R.top+r.height/2+w.scrollTop;return [...document.querySelectorAll('#mapov path[data-ddp]')].map(p=>{const m=p.getAttribute('d').match(/M([\\d.]+) ([\\d.]+)/);return Math.hypot(+m[1]-cx,+m[2]-cy)})})()")
    dots = pg.evaluate("(()=>{const w=$('#mapw'),R=w.getBoundingClientRect(),r=$('#mapw i.td').getBoundingClientRect(),cx=r.left-R.left+r.width/2,cy=r.top-R.top+r.height/2+w.scrollTop;return [...document.querySelectorAll('#mapov circle')].filter(c=>Math.hypot(+c.getAttribute('cx')-cx,+c.getAttribute('cy')-cy)<8).length})()")
    ok("E 오늘 숫자를 가리지 않음: 점 없음 · 선은 오늘 칸 테두리에서 시작", dots == 0 and len(gap) == 2 and all(g >= 8 for g in gap), [dots, gap])
    c(pg, "#caladd", 400); pg.fill("#evt", "운동"); c(pg, '[data-rep="w"]')
    ok("E 반복 일정엔 선 잇기 칸이 없음", pg.locator("#evlkw").is_hidden())
    esc(pg)
    c(pg, '#mapw [data-ym="2026-12"]', 600)
    ok("E 이 달: 오늘에서 나가는 선은 흐리게", pg.evaluate("(()=>{const L=[...document.querySelectorAll('#mov path[data-mdp]')];return L.length===2&&L.every(p=>p.parentNode.getAttribute('opacity')==='0.5'&&p.parentNode.classList.contains('jd2'))})()"))
    pg.evaluate("commit(s=>{s.ev.gx={t:'면허',d:'2026-12-20',ad:true,rep:{f:'n'},c:4,link:true,at:'2026-12-12'}})")
    ok("E 같은 달 안의 그날은 진한 선", pg.evaluate("(()=>{const p=document.querySelector('#mov path[data-mdp=\"gx\"]');return !!p&&p.dataset.full==='true'&&p.parentNode.classList.contains('jl')&&p.parentNode.getAttribute('opacity')==='1'})()"))
    ok("E 월 보기: 목표 칸 테두리", pg.locator('.cdy[data-cday="2026-12-20"].gd').count() == 1)
    c(pg, '[data-cday="2026-12-20"]')
    ok("E 목표 줄은 '목표' 표시 · 누르면 목표 창", "목표" in t(pg, ".dayl") and "면허" in t(pg, ".dayl"))
    c(pg, '.dayl [data-open="dd:gx"]', 400)
    ok("E 그날 창이 열림", "면허" in t(pg, "#shh h1") and pg.locator("#shc .tierr").count() == 5)
    esc(pg)
    c(pg, '[data-calnav="1"]', 400)
    ok("E 지나가는 달: 흐린 선만", pg.locator("#mov path[data-mdp]").count() == 2 and pg.locator('#mov path[data-full="true"]').count() == 0)
    pg.evaluate("CALM='2027-05';CALD='2027-05-01';render()")
    ok("E 그날 있는 달: 들어오는 선 · 그날 칸 테두리", pg.locator('#mov path[data-mdp]').count() == 2 and pg.locator('.cdy[data-cday="2027-05-19"].gd').count() == 1)
    pg.evaluate("commit(s=>{delete s.ev.gx})")
    c(pg, '[data-calv="y"]', 600)
    ok("E 월 → 년: 보던 달이 액자 안에 보임", pg.evaluate("(()=>{const f=$('#mapw').getBoundingClientRect(),m=$('#mapw [data-ym=\"2027-05\"]').getBoundingClientRect();return m.top>=f.top-2&&m.top<f.bottom})()"))
    for vals, want in [([2, 2, 2], "빛남"), ([2, 2, 1], "빛남"), ([1, 1, 1], "맑음"), ([2, -1, 1], "맑음"), ([1, -1], "보통"), ([], "보통"), ([-1, -1, -1], "흐림"), ([-2, -2, -1], "어둠"), ([-2, -2, -2, 2, 2, 2], "어둠")]:
        rate = {}
        for i, v in enumerate(vals):
            d = (datetime(2026, 12, 25) - timedelta(days=i)).strftime("%Y-%m-%d")
            rate[d] = {"g1": v}
        S = base(dd=[{"id": "g1", "n": "졸업", "d": "2027-05-19", "c": 5, "link": True, "at": "2026-12-01"}], rate=rate)
        boot(pg, at(2026, 12, 25, 21, 0), S)
        ok(f"E 요즘 상태 {want} (최근 {vals[:3]})", want in tdd(pg), tdd(pg))
    rate = {"2026-12-01": {"g1": 2}, "2026-12-02": {"g1": 2}, "2026-12-03": {"g1": 1}}
    boot(pg, at(2026, 12, 25, 21, 0), base(dd=[{"id": "g1", "n": "졸업", "d": "2027-05-19", "c": 5, "link": True, "at": "2026-11-30"}], rate=rate))
    ok("E 3주 동안 평가가 없어도 빛남이 이어짐 (+2+2+1)", "빛남" in tdd(pg), tdd(pg))
    tab(pg, "cal"); c(pg, '#crate [data-v="-1"]', 200)
    ok("E 오늘 −1 → 가장 오래된 +2가 빠지고 +2+1−1 = 2 맑음", "맑음" in tdd(pg) and pg.evaluate("ddScore(GD()[0]).s") == 2, [tdd(pg), pg.evaluate("ddScore(GD()[0])")])
    c(pg, '#crate [data-v="-2"]', 200)
    ok("E 오늘 −2로 바꾸면 +2+1−2 = 1 보통", "보통" in tdd(pg) and pg.evaluate("ddScore(GD()[0]).s") == 1)
    pg.clock.set_fixed_time(at(2026, 12, 26, 21, 0)); pg.reload(); pg.wait_for_timeout(250)
    ok("E 다음 날 평가 전엔 어제 상태 그대로", "보통" in tdd(pg))
    tab(pg, "cal"); c(pg, '#crate [data-v="-2"]', 200)
    ok("E 다음 날 −2 → +1−2−2 = −3 흐림", "흐림" in tdd(pg) and pg.evaluate("ddScore(GD()[0]).s") == -3, tdd(pg))
    tab(pg, "today"); c(pg, "#tdd .ddc", 400)
    ok("E 그날 창: 최근 3번 식 · 14일 칸 · 넣은 3칸 표시 · 단계 5개 · 맨 위부터", "+1 −2 −2 = −3" in t(pg, "#shc") and pg.locator("#shc .r14 button").count() == 14 and pg.locator("#shc .r14 .inw").count() == 2 and pg.locator("#shc .tierr.on").count() == 1 and pg.evaluate("$('#shc').scrollTop") == 0, t(pg, "#shc")[:160])
    c(pg, '#shc .r14 [data-open="rate:g1|2026-12-24"]', 300)
    ok("E 지난 날 평가 창", "12월 24일" in t(pg, "#shh h1") and pg.locator("#shc .r4 button").count() == 4)
    c(pg, '#shc [data-v="2"]', 300)
    ok("E 지난 날 평가 저장 · 그날 창으로 돌아옴", st(pg)["rate"]["2026-12-24"]["g1"] == 2 and pg.locator("#shc .r14").count() == 1)
    c(pg, '#shc .r14 [data-open="rate:g1|2026-12-24"]', 300)
    c(pg, '#shc [data-v="0"]', 300)
    ok("E 평가 지우기", "2026-12-24" not in st(pg)["rate"])
    c(pg, '#shc [data-open="ev:g1|2027-05-19"]', 400)
    ok("E 그날 창 → 일정 고치기 (선 잇기 켜짐)", pg.locator("#evf").count() == 1 and sw_on(pg, "#evlk") and pg.input_value("#evt") == "졸업")
    pg.fill("#evt", "졸업 (강당)"); c(pg, '#shc [data-col="4"]'); c(pg, "#evsave", 400)
    e = st(pg)["ev"]["g1"]
    ok("E 그날 고치기 · 평가 시작일은 그대로", e["t"] == "졸업 (강당)" and e["c"] == 4 and e["at"] == "2026-11-30" and e["link"] is True, e)
    pg.evaluate("openSheet('ev:g1|2027-05-19')"); pg.wait_for_timeout(300); c(pg, "#evlk"); c(pg, "#evsave", 400)
    ok("E 선을 끊으면 그날에서 빠지고 일정으로 남음", linked(st(pg)) == [] and "g1" in st(pg)["ev"] and pg.evaluate("rateHTML()") == "")
    pg.evaluate("openSheet('ev:g1|2027-05-19')"); pg.wait_for_timeout(300); c(pg, "#evlk"); c(pg, "#evsave", 400)
    G = linked(st(pg))
    ok("E 다시 이으면 오늘부터 새로 평가 (예전 평가는 안 셈)", len(G) == 1 and G[0]["at"] == "2026-12-26" and pg.evaluate("ddScore(GD()[0]).n") == 1, [G, pg.evaluate("ddScore(GD()[0])")])
    pg.evaluate("openSheet('ev:g1|2027-05-19')"); pg.wait_for_timeout(300); c(pg, "#evdel", 200); mok(pg, 300)
    ok("E 그날 일정 지우기 · 평가도 함께", "g1" not in st(pg)["ev"] and not any("g1" in v for v in st(pg)["rate"].values()))
    boot(pg, at(2026, 12, 25, 9, 0), base(dd=[{"id": "g9", "n": "시험", "d": "2026-11-13", "c": 3, "link": True, "at": "2026-11-01"}]))
    ok("E 지난 목표: 오늘 탭에서 빠짐(D+ 없음) · '+ 목표 정하기' · 평가 카드에서 빠짐", "시험" not in tdd(pg) and "D+" not in tdd(pg) and "목표 정하기" in tdd(pg) and pg.evaluate("rateHTML()") == "", tdd(pg))
    tab(pg, "cal")
    ok("E 지난 목표는 달력 그날 목록에 그대로 · 선 없음", "시험" in pg.evaluate("dayList('2026-11-13')") and pg.locator('#mapov path[data-ddp]').count() == 0)
    ok("E 넘침 없음", over(pg) <= 0)


# ───────────── 운동 ─────────────
RUNM = ["km", "min", "pace", "hr", "cad", "eff", "stride"]


def rec(pg):
    boot(pg, at(2026, 12, 14, 9, 0), base())
    tab(pg, "rec")
    v = t(pg, "#v-rec")
    ok("F 운동 탭: 성장(기록이 없으면 안내) · 종목(러닝 포함) · 해설은 기록이 있을 때만 (시간 재기 · 지난 기록 · 테마 없음)", all(x in v for x in ("운동", "러닝", "성장", "여기서부터 선이 시작돼요", "종목")) and pg.locator("#rbody svg.gwc").count() == 0 and "시간 재기" not in v and "지난 기록" not in v and "테마" not in v and pg.locator("#rbody .rhero").count() == 0 and pg.locator("#rbody .tdc").count() == 0 and pg.locator("#rbody .talk").count() == 0, v[:200])
    ok("F 아래 탭 이름 = 오늘 · 달력 · 운동", pg.locator("#nav button").all_inner_texts() == ["오늘", "달력", "운동"])
    s = st(pg)
    ok("F 러닝은 기본 종목(id run · 수치 7개) · 시간 재기 칸 없음 · 코치 칸(주 3번)", [p["id"] for p in s["tp"]] == ["run"] and s["tp"][0]["k"] == "run" and s["tp"][0]["m"] == RUNM and "tmr" not in s and s["coach"] == {"n": 3, "log": {}}, [s.get("tp"), s.get("coach"), "tmr" in s])
    ok("F 기록이 없으면 큰 칸 없이 범주 목록(러닝 한 줄) · '+ 종목 담기' · 코치 줄 없음(친구가 맡음) · 해설 카드 없음", "종목 담기" in t(pg, "#rbody") and pg.locator("#rbody .tpt").count() == 0 and pg.locator("#rbody .tpr").count() == 1 and t(pg, "#rbody .tpc") == "달리기 · 지구력" and pg.locator("#rbody .mot").count() == 0 and pg.locator("#rbody .talk").count() == 0)
    pg.evaluate("openSheet('tm')"); pg.wait_for_timeout(200)
    ok("F 시간 재기 창 · 기능은 없음", pg.locator("#sheet").is_hidden() and pg.evaluate("typeof tmGo+typeof tmSheet+typeof tmStop") == "undefinedundefinedundefined")
    c(pg, '#rbody .tfoot [data-open="cat"]', 400)
    ok("F 종목 담기 창: 직접 만들기 · 운동 틀 7묶음(지구력 · 하체 · 가슴 · 어깨 · 등 · 팔 · 몸통 · 유연성 · 몸) · 줄마다 그림 · 러닝은 '기본'", pg.locator('#shc [data-open="tpe:new"]').count() == 1 and pg.locator("#shc .cat h3").all_inner_texts() == ["달리기 · 지구력", "하체", "가슴 · 어깨", "등 · 팔", "몸통", "유연성", "몸"] and pg.locator("#shc .cat .xrow .tic").count() == 25 and pg.locator('#shc [data-take="run"]').count() == 0 and "기본" in t(pg, "#shc"))
    c(pg, '#shc [data-take="walk"]', 300)
    ok("F 운동 틀에서 걷기 담기 · 창은 그대로 (담음 ✓)", [p["k"] for p in st(pg)["tp"]] == ["run", "walk"] and pg.locator('#shc [data-take="walk"]').count() == 0 and "담음 ✓" in t(pg, "#shc"))
    c(pg, '#shc [data-open="tpe:new"]', 400)
    ok("F 직접 만들기: 수치 3칸 · '운동 시간도 적기' 켜짐 · 그림 29개 (별빛이 골라짐)", pg.locator("#shc [id^=cum]").count() == 3 and sw_on(pg, "#tptm") and pg.locator("#shc .icp [data-ic]").count() == 29 and pg.get_attribute("#shc .icp .on", "data-ic") == "spark" and "시간 재기" not in t(pg, "#shc"))
    c(pg, "#tpsave")
    ok("F 이름 없으면 막힘", len(st(pg)["tp"]) == 2)
    pg.fill("#tpn", "버피"); c(pg, "#tptm"); c(pg, "#tpsave")
    ok("F 수치도 시간도 없으면 막힘", len(st(pg)["tp"]) == 2 and "운동 시간도 적기" in t(pg, "#toasts"))
    pg.fill("#cum1", "횟수"); pg.fill("#cuu1", "회"); c(pg, '#shc [data-col="6"]'); c(pg, '#shc [data-ic="body"]')
    ok("F 색을 고르면 그림 색도 바뀜", "--c6" in (pg.get_attribute("#shc .icp", "style") or ""))
    c(pg, "#tpsave", 400)
    bp = [p for p in st(pg)["tp"] if p["n"] == "버피"][0]
    ok("F 직접 만든 종목: 횟수만 · 색 6 · 그림 맨몸 · 창이 닫힘", bp["m"] == ["x1"] and bp["cm"][0]["n"] == "횟수" and bp["cm"][0]["u"] == "회" and bp["c"] == 6 and bp.get("ic") == "body" and pg.locator("#sheet").is_hidden(), bp)
    c(pg, '#rbody .tfoot [data-open="cat"]', 400); c(pg, '#shc [data-open="tpe:new"]', 400)
    pg.fill("#tpn", "줄넘기 2단"); c(pg, "#tpsave", 400)
    ok("F 수치 없이 시간만 적는 종목", [p for p in st(pg)["tp"] if p["n"] == "줄넘기 2단"][0]["m"] == ["min"])
    c(pg, '#rbody .tfoot [data-open="cat"]', 400); c(pg, '#shc [data-open="tpe:new"]', 400); pg.fill("#tpn", "버피"); c(pg, "#tpsave", 300)
    ok("F 같은 이름 종목은 막힘", len(st(pg)["tp"]) == 4)
    pg.evaluate("closeSheet(true)"); pg.wait_for_timeout(200)
    ok("F 기록이 없으면 목록 4줄 · 범주마다 이름(달리기 · 지구력 / 직접 만든 종목) · 그림 · 별표 없음", pg.locator("#rbody .tpr").count() == 4 and pg.locator("#rbody .tpr .tic").count() == 4 and pg.locator("#rbody [data-fav], #rbody .star").count() == 0 and pg.locator("#rbody .tpc").all_inner_texts() == ["달리기 · 지구력", "직접 만든 종목"], pg.locator("#rbody .tpc").all_inner_texts())
    ids = {p["n"]: p["id"] for p in st(pg)["tp"]}
    order = lambda: pg.evaluate("[...document.querySelectorAll('#rbody .tpr')].map(b=>b.dataset.tp)")
    ok("F 순서: 범주(담기 목록 순서) → 담은 순서 (러닝 · 걷기 · 버피 · 줄넘기 2단)", order() == ["run", ids["걷기"], ids["버피"], ids["줄넘기 2단"]], order())
    # 종목 화면: 꽉 찬 화면
    c(pg, f'#rbody [data-tp="{ids["줄넘기 2단"]}"]', 500)
    ok("F 종목을 누르면 꽉 찬 화면(창이 아님) · 뒤로 '운동' · 큰 그림과 이름", pg.locator("#v-tp").is_visible() and pg.locator("#v-rec").is_hidden() and pg.locator("#sheet").is_hidden() and "줄넘기 2단" in t(pg, "#tpb h1") and "운동" in t(pg, "#tpback") and pg.locator("#tpb .pt .tic.lg").count() == 1)
    c(pg, '#tpb [data-open$="|new"]', 400)
    pg.fill("#xrmn", "42"); c(pg, "#xrsave", 400)
    x = st(pg)["xl"][ids["줄넘기 2단"]]
    ok("F 시간만 적는 종목: 42분 · 창이 닫히고 종목 화면 그대로", len(x) == 1 and x[0]["v"] == {"min": 42} and x[0]["d"] == "2026-12-14" and pg.locator("#sheet").is_hidden() and pg.locator("#v-tp").is_visible(), x)
    ok("F 남기고 나서도 진동 스위치가 포커스를 잡지 않음 (아래 탭 숨지 않음)", pg.evaluate("document.activeElement.id!=='hapx'") and not pg.evaluate("document.body.classList.contains('kb')"))
    c(pg, "#tpback", 400)
    ok("F '‹ 운동'을 누르면 운동 탭으로", pg.locator("#v-rec").is_visible() and pg.locator("#v-tp").is_hidden())
    ok("F 기록을 하나 남기면 그 종목만 큰 칸(줄넘기 2단) · 나머지 3개는 '종목 3개 더'로 접힘", pg.evaluate("[...document.querySelectorAll('#rbody .tpg .tpt')].map(b=>b.dataset.tp)") == [ids["줄넘기 2단"]] and "종목 3개 더" in t(pg, "#rbody .tmore"))
    c(pg, "#rbody .tmore", 300)
    c(pg, '#rbody .tpls [data-tp="run"]', 500)
    ok("F 러닝 칸을 누르면 러닝 화면 (통계 · 수업, 통계가 먼저 · 코치 탭 없음)", pg.locator("#v-tp").is_visible() and "러닝" in t(pg, "#tpb h1") and pg.locator("#tpb .pseg [data-rtab]").all_inner_texts() == ["통계", "수업"] and pg.get_attribute('#tpb [data-rtab="s"]', "aria-pressed") == "true")
    c(pg, '#tpact [data-open="xr:run|new"]', 400)
    pg.fill('#xrf [data-xm="km"]', "5"); pg.fill("#xrmn", "25"); c(pg, "#xrsave", 400)
    ok("F 러닝 25분 · 5km (머리의 + 로 남김)", st(pg)["xl"]["run"][0]["v"] == {"min": 25, "km": 5})
    c(pg, '#nav [data-v="rec"]', 400)
    ok("F 종목 화면에서 아래 탭 '운동'을 다시 누르면 운동 탭으로", pg.locator("#v-rec").is_visible() and pg.locator("#v-tp").is_hidden())
    c(pg, f'#rbody [data-tp="{ids["버피"]}"]', 400)
    ok("F 버피 화면: '+ 기록' · 기록 없음 안내 · 종목 지우기", pg.locator('#tpb [data-open$="|new"]').count() == 1 and "아직 기록이 없어요" in t(pg, "#tpb") and pg.locator("#tpb #tpdel").count() == 1)
    c(pg, '#tpb [data-open$="|new"]', 400)
    ok("F 버피 기록 창: 시간 칸 없음 · 횟수 칸", pg.locator("#xrh").count() == 0 and pg.locator('#xrf [data-xm="x1"]').count() == 1)
    c(pg, "#xrsave")
    ok("F 빈 기록은 막힘", ids["버피"] not in st(pg)["xl"])
    pg.fill("#xrd", "2026-12-13"); pg.fill('#xrf [data-xm="x1"]', "30"); pg.fill("#xrm", "인터벌"); c(pg, "#xrsave", 400)
    x = st(pg)["xl"][ids["버피"]]
    ok("F 직접 적기: 어제 30회 · 메모 · 버피 화면으로", x[0]["v"] == {"x1": 30} and x[0]["d"] == "2026-12-13" and x[0]["memo"] == "인터벌" and pg.locator("#sheet").is_hidden() and "버피" in t(pg, "#tpb h1"), x)
    det(pg)
    ok("F 최근 카드에 '고치기' · 표 위에 고치는 법 안내", pg.locator("#tpb .lastc .lh2 .lk").inner_text() == "고치기" and "줄을 누르면 고치거나 지울 수 있어요" in t(pg, "#tpb"))
    c(pg, "#tpb .lastc [data-open^='xr:']", 400)
    ok("F 최근 카드의 '고치기' → 그 기록 고치기 창", pg.input_value('#xrf [data-xm="x1"]') == "30" and pg.locator("#xrdel").count() == 1)
    esc(pg)
    c(pg, '#tpb .tbl [data-open^="xr:"]', 400)
    ok("F 표의 기록을 누르면 고치기 창", pg.input_value('#xrf [data-xm="x1"]') == "30")
    pg.fill('#xrf [data-xm="x1"]', "35"); c(pg, "#xrsave", 400)
    ok("F 기록 고치기 (35회) · 화면에 바로", st(pg)["xl"][ids["버피"]][0]["v"] == {"x1": 35} and "35" in t(pg, "#tpb .tbl"))
    c(pg, "#tpback", 400)
    pg.evaluate("([r,j,b])=>commit(s=>{s.xl[r].push({id:'w1',d:'2026-12-08',v:{km:4,min:24},memo:'',at:'1'},{id:'w4',d:'2026-11-25',v:{km:3,min:20},memo:'',at:'4'});s.xl[j].push({id:'w3',d:'2026-12-10',v:{min:30},memo:'',at:'3'});s.xl[b].push({id:'w2',d:'2026-12-09',v:{x1:40},memo:'',at:'2'})})", ["run", ids["줄넘기 2단"], ids["버피"]])
    c(pg, "#rbody .gwb", 450)
    wk = t(pg, '#shc [data-open="ws"]')
    ok("F 성장 창 아래의 운동 통계 줄: 이번 주 1일 운동 · 1시간 7분", "이번 주 1일 운동" in wk and "1시간 7분" in wk, wk)
    ok("F 최근 4주에 한 종목은 큰 칸(범주 순서 · 같은 범주는 많이 한 순서: 러닝 · 버피 · 줄넘기 2단) · 기록 없는 걷기는 아래 목록", pg.evaluate("[...document.querySelectorAll('#rbody .tpg .tpt')].map(b=>b.dataset.tp)") == ["run", ids["버피"], ids["줄넘기 2단"]] and pg.locator(f'#rbody .tpls [data-tp="{ids["걷기"]}"]').count() == 1, pg.evaluate("[...document.querySelectorAll('#rbody .tpg .tpt')].map(b=>b.dataset.tp)"))
    c(pg, '#shc [data-open="ws"]', 400)
    ok("F 운동 통계: 주 · 12월 5주차 · 지금 주 = 3주차", "운동 통계" in t(pg, "#shh h1") and pg.locator("#shc .wks button").count() == 5 and t(pg, "#shc .wks button.on").startswith("3주차"), pg.locator("#shc .wks button").all_inner_texts())
    ok("F 요약: 운동한 날 1일 · 기록 2번 · 운동 시간 1시간 7분", all(x in t(pg, "#shc .stc") for x in ("1일", "2번", "1시간 7분")), t(pg, "#shc .stc"))
    ok("F 하루 가용시간 %는 없음", "가용시간" not in t(pg, "#shc") and "%" not in t(pg, "#shc .stc"))
    ok("F 지난주 같은 때보다 ▲ 1일", "지난주 같은 때보다" in t(pg, "#shc .cmp") and "▲ 1일" in t(pg, "#shc .cmp"), t(pg, "#shc .cmp"))
    ok("F 요일별 막대 7개 · 월요일 2번", pg.locator("#shc .bars .bc").count() == 7 and t(pg, "#shc .bars .bc.on").replace("\n", "") == "2번월", t(pg, "#shc .bars .bc.on"))
    ok("F 종목별: 러닝 50% · 줄넘기 2단 50%", "50%" in t(pg, "#shc .share") and "러닝" in t(pg, "#shc .share") and "줄넘기 2단" in t(pg, "#shc .share"), t(pg, "#shc .share"))
    c(pg, '#shc .wks [data-thw="2026-12-07"]', 300)
    ok("F 2주차: 4일 · 4번 · 54분 · 지난주보다", all(x in t(pg, "#shc .stc") for x in ("4일", "4번", "54분")) and "지난주보다" in t(pg, "#shc .cmp") and "7일 중" in t(pg, "#shc .stc"), t(pg, "#shc .stc"))
    ok("F 앞으로의 주(4·5주차)는 못 누름", pg.locator('#shc .wks [data-thw="2026-12-21"]').is_disabled() and pg.locator('#shc .wks [data-thw="2026-12-28"]').is_disabled())
    c(pg, '#shc [data-thper="m"]', 300)
    ok("F 월: 주차별 막대 5개(누를 수 있는 건 3개) · 이번 달 5일 · 6번", pg.locator("#shc .bars button.bc:not([disabled])").count() == 3 and pg.locator("#shc .bars .bc").count() == 5 and "5일" in t(pg, "#shc .stc") and "6번" in t(pg, "#shc .stc"), [pg.locator("#shc .bars .bc").count(), t(pg, "#shc .stc")])
    ok("F 다음 달은 못 넘김", pg.locator('#shc [data-thm="1"]').is_disabled())
    c(pg, '#shc .bars [data-thw="2026-11-30"]', 300)
    ok("F 주차 막대를 누르면 그 주로", pg.get_attribute('#shc [data-thper="w"]', "aria-pressed") == "true" and t(pg, "#shc .wks button.on").startswith("1주차"))
    c(pg, '#shc [data-thm="-1"]', 300)
    ok("F 지난달(11월)로 · 11월 날짜가 든 주 6개(10/26 · 11/30 주 포함) · 1주차부터 · 5주차(11/23~) 1일", "2026년 11월" in t(pg, "#shc .calh") and pg.locator("#shc .wks button").count() == 6 and t(pg, "#shc .wks button.on").startswith("1주차") and "1일" in pg.locator("#shc .wks button").nth(4).inner_text() and pg.locator("#shc .wks button").nth(4).inner_text().startswith("5주차"), t(pg, "#shc .wks"))
    pg.evaluate("closeSheet(true)"); pg.wait_for_timeout(200)
    ok("F 러닝 칸에 최근 기록(5km 크게 · 오늘) · 버피 칸에 마지막 기록(35회 · 이름 되풀이 없음)", t(pg, '#rbody .tpg [data-tp="run"] .tpv') == "5km" and "오늘" in t(pg, '#rbody .tpg [data-tp="run"] small') and t(pg, f'#rbody [data-tp="{ids["버피"]}"] .tpv') == "35회" and "어제" in pg.locator(f'#rbody [data-tp="{ids["버피"]}"]').inner_text() and "35회" in pg.locator(f'#rbody [data-tp="{ids["버피"]}"]').inner_text(), [t(pg, '#rbody .tpg [data-tp="run"]'), pg.locator(f'#rbody [data-tp="{ids["버피"]}"]').inner_text()])
    # 큰 그림 달력에 운동한 날
    tab(pg, "cal"); c(pg, '[data-calv="m"]', 700)
    ok("F 달력 월 보기: 운동한 날 칸에 종목마다 색 점 하나(9일 1개 · 14일 2개) · 이름은 칸에 적지 않음", wdots(pg, "2026-12-09") == 1 and pg.locator('[data-cday="2026-12-09"].wo').count() == 1 and wdots(pg, "2026-12-14") == 2 and not any(x in t(pg, "#calg") for x in ("버피", "러닝", "줄넘기")), [wdots(pg, "2026-12-09"), wdots(pg, "2026-12-14")])
    ok("F 점의 색은 그 종목의 색(버피 색 6)", "--c6" in (pg.locator('#calg [data-cday="2026-12-09"] .wdt u').first.get_attribute("style") or ""))
    sty = pg.evaluate("['2026-12-09','2026-12-11'].map(d=>{const c=getComputedStyle(document.querySelector('[data-cday=\"'+d+'\"]'));return [c.fontSize,c.color,c.paddingTop]})")
    ok("F 운동한 날 칸도 다른 칸과 모양이 같음 (요일 머리 스타일과 안 겹침)", sty[0] == sty[1], sty)
    ok("F 운동 안 한 날은 표시 없음", pg.locator('[data-cday="2026-12-11"].wo').count() == 0 and wdots(pg, "2026-12-11") == 0)
    c(pg, '[data-cday="2026-12-09"]', 300)
    ok("F 날짜를 누르면 그날 한 운동 (운동 · 버피 40회)", "운동" in t(pg, ".dayl") and "버피" in t(pg, ".dayl") and "40회" in t(pg, ".dayl"), t(pg, ".dayl"))
    c(pg, '.dayl [data-open^="xr:"]', 400)
    ok("F 달력에서 기록 고치기 창", pg.input_value('#xrf [data-xm="x1"]') == "40")
    pg.fill('#xrf [data-xm="x1"]', "45"); c(pg, "#xrsave", 400)
    ok("F 저장하면 달력으로 · 바로 반영", pg.locator("#sheet").is_hidden() and "45회" in t(pg, ".dayl"))
    c(pg, '[data-cday="2026-12-11"]', 300)
    c(pg, "#caladd", 400); c(pg, '#shc [data-addk="w"]', 300)
    ok("F + → 운동 → 종목 고르기 (러닝 포함 4개 · 그림)", "12월 11일" in t(pg, "#shh .hd") and pg.locator('#shc [data-open$="|new|2026-12-11"]').count() == 4 and pg.locator("#shc .xrow .tic").count() == 4)
    c(pg, '#shc [data-open="xr:run|new|2026-12-11"]', 400)
    ok("F 고른 날짜(12/11)로 기록 창", pg.input_value("#xrd") == "2026-12-11")
    pg.fill('#xrf [data-xm="km"]', "3"); pg.fill("#xrmn", "20"); c(pg, "#xrsave", 400)
    ok("F 남기면 달력으로 · 11일 칸에 점 하나 · 아래 목록에 러닝", pg.locator("#sheet").is_hidden() and wdots(pg, "2026-12-11") == 1 and "러닝" in t(pg, ".dayl"))
    c(pg, '.dayl [data-open^="xr:"]', 400); c(pg, "#xrdel", 200); mok(pg, 300)
    ok("F 달력에서 기록 지우기 · 아래 탭 보임", pg.locator("#sheet").is_hidden() and pg.locator('[data-cday="2026-12-11"].wo').count() == 0 and pg.locator("#nav").is_visible())
    c(pg, '[data-cday="2026-12-20"]', 300)
    c(pg, "#caladd", 400)
    ok("F 앞날엔 운동을 더할 수 없음 (일정 · 할 일만)", pg.evaluate("[...document.querySelectorAll('#shc [data-addk]')].map(b=>b.textContent).join()") == "일정,할 일")
    pg.evaluate("closeSheet(true)"); pg.wait_for_timeout(200)
    pg.evaluate("commit(s=>{s.tp=[]})"); pg.evaluate("openSheet('wkp:2026-12-11')"); pg.wait_for_timeout(300)
    ok("F 종목이 없으면 운동 탭으로 안내", "운동 탭에서" in t(pg, "#shc"))
    c(pg, "#shc [data-gorec]", 400)
    ok("F '운동 탭으로' 누르면 운동 탭", pg.locator("#v-rec").is_visible() and pg.locator("#sheet").is_hidden())
    # 7.1의 내 항목(자전거)이 종목으로 옮겨 오고, 흐름이 보인다
    xs = [{"id": f"v{i}", "d": d, "v": {"km": km, "min": mn, "hr": hr}, "at": d} for i, (d, km, mn, hr) in enumerate([("2026-11-16", 8, 35, 150), ("2026-11-23", 9, 38, 148), ("2026-12-01", 10, 40, 146), ("2026-12-09", 11, 44, 142), ("2026-12-10", 11, 42, 145), ("2026-12-11", 12, 36, 134)])]
    boot(pg, at(2026, 12, 12, 9, 0), base(items=[{"id": "i1", "k": "bike", "n": "자전거", "th": "자전거", "m": ["km", "min", "spd", "hr"]}], xl={"i1": xs}))
    tab(pg, "rec")
    ok("F 7.1 내 항목 → 종목 · 러닝이 기본으로 앞에", [p["n"] for p in st(pg)["tp"]] == ["러닝", "자전거"] and "자전거" in t(pg, "#rbody .tpg"), [p["n"] for p in st(pg)["tp"]])
    c(pg, '#rbody [data-tp="i1"]', 400)
    ok("F 종목 화면: 한마디와 실력의 선 · 자세히(접힘) · 표 · 주간 그래프와 최근 칸은 접어 둠", all(x in t(pg, "#tpb") for x in ("최근 4주", "해설 · ", "처음과 비교하면", "자세한 숫자와 그래프", "기록 · 6번")) and pg.locator("#tpb .gl svg.gwc").count() == 1 and pg.locator("#tpb .dtb, #tpb .wkc2, #tpb .lastc").count() == 0, t(pg, "#tpb")[:200])
    det(pg)
    ok("F 자세히: 신호 셋 · 이번 주 · 최근 · 4주 비교 · 흐름 · 최고 기록", all(x in t(pg, "#tpb .dtb") for x in ("강도 나눔", "양 늘리기", "체력", "이번 주", "최근", "4주 비교", "변화", "최고 기록")))
    tl = pg.locator("#tpb .lastc .tile")
    ok("F 최근 4칸 (거리 · 속도 · 심박 · 시간): 거리 ▲ 초록 · 속도 ▲ 초록 · 심박 ▼ 초록", tl.count() == 4 and "거리" in tl.nth(0).inner_text() and "up" in (tl.nth(0).locator("em").get_attribute("class") or "") and "up" in (tl.nth(1).locator("em").get_attribute("class") or "") and "▼" in tl.nth(2).inner_text() and "up" in (tl.nth(2).locator("em").get_attribute("class") or "") and "시간" in tl.nth(3).inner_text(), [tl.nth(i).inner_text() for i in range(tl.count())])
    ok("F 이번 주: 주간 거리 그래프 머리에 3번 · 34km", "이번 주 3번 · 34km" in t(pg, "#tpb .wkc2"), t(pg, "#tpb .wkc2"))
    bf = t(pg, "#tpb .brf")
    ok("F 브리핑: 최근 4주 6번(시작한 지 26일이라 주 1.6번) · 그 전 4주가 없으면 견주기는 나중에 · 합계 거리 61km · 처음과 견주면 늘었어요", "6번 · 주 1.6번" in bf and "61km" in bf and "처음과 비교하면" in bf and "늘었어요" in bf, bf)
    ok("F 흐름(회마다): 그래프 4개 · 거리는 막대 · 속도는 선 · 평균", pg.locator(FC).count() == 4 and pg.locator(FC).nth(0).locator(".bar").count() == 6 and pg.locator(FC).nth(2).locator(".pt0").count() == 6 and "평균" in t(pg, FC))
    c(pg, '#tpb [data-tpv="w"]', 300)
    ok("F 흐름 '주': 주 합계 · 주 평균", "주 합계" in t(pg, FC) and "주 평균" in pg.locator(FC).nth(2).inner_text())
    c(pg, '#tpb [data-tpv="m"]', 300)
    ok("F 흐름 '월'", "월 합계" in t(pg, FC))
    ok("F 최고 기록: 가장 긴 거리 · 속도 · 가장 낮은 심박", "가장 긴 거리" in t(pg, "#tpb") and "가장 낮은 심박" in t(pg, "#tpb") and pg.locator("#tpb .dtb>.tiles .tile").count() == 3)
    ok("F 표는 최근 3줄 먼저 · 더 보기", pg.locator("#tpb .tbl .tr:not(.th)").count() == 3 and pg.locator("#xrmore").count() == 1)
    c(pg, "#xrmore", 300)
    ok("F 표: 6줄 · 최고 값은 색 글씨", pg.locator("#tpb .tbl .tr:not(.th)").count() == 6 and pg.locator("#tpb .tbl .bst").count() >= 3)
    c(pg, '#tpb .tbl [data-open="xr:i1|v0"]', 400)
    ok("F 표의 줄을 누르면 고치기 창 (수치 채워짐)", pg.input_value('#xrf [data-xm="km"]') == "8" and pg.input_value("#xrmn") == "35")
    pg.fill('#xrf [data-xm="km"]', "13"); c(pg, "#xrsave", 400)
    ok("F 고치면 최고 기록도 바뀜", "13" in t(pg, "#tpb .dtb>.tiles") and [e for e in st(pg)["xl"]["i1"] if e["id"] == "v0"][0]["v"]["km"] == 13)
    c(pg, '#tpb [data-open="tpe:i1"]', 400)
    ok("F 고치기 창: 그림은 자전거가 골라져 있음", pg.get_attribute("#shc .icp .on", "data-ic") == "bike")
    pg.fill("#tpn", "로드 자전거"); c(pg, '#shc [data-col="6"]'); c(pg, "#tpsave", 400)
    ok("F 종목 이름 · 색 고치기 · 종목 화면으로", st(pg)["tp"][1]["n"] == "로드 자전거" and st(pg)["tp"][1]["c"] == 6 and "로드 자전거" in t(pg, "#tpb h1") and pg.locator("#sheet").is_hidden())
    c(pg, "#tpdel", 200)
    ok("F 종목 지우기: 기록 수를 알려 줌", "기록 6개" in t(pg, "#modal"), t(pg, "#modal"))
    mok(pg, 300)
    ok("F 종목 지우기 · 기록도 함께 · 운동 탭으로", "i1" not in st(pg)["xl"] and [p["id"] for p in st(pg)["tp"]] == ["run"] and pg.locator("#sheet").is_hidden() and pg.locator("#v-rec").is_visible())
    ok("F 넘침 없음", over(pg) <= 0)


def runs(pg):
    R = [("2026-11-20", 2.5, 27.5, 158, 158, None, 5), ("2026-11-24", 2.8, 29.0, 156, 159, None, 4), ("2026-11-28", 3.0, 30.2, 155, 160, "t", 4),
         ("2026-12-02", 3.2, 31.0, 154, 160, None, 4), ("2026-12-06", 3.4, 32.5, 152, 161, None, 3), ("2026-12-10", 3.5, 33.0, 151, 162, "t", 3), ("2026-12-15", 3.62, 33.92, 148, 163, None, 4)]
    xl = []
    for i, (d, km, mn, hr, cad, pl, fl) in enumerate(R):
        e = {"id": f"q{i}", "d": d, "v": {"km": km, "min": mn, "hr": hr, "cad": cad}, "at": d + "T09:00:00.000Z", "fl": fl}
        if pl:
            e["pl"] = pl
        xl.append(e)
    boot(pg, at(2026, 12, 15, 20, 0), base(items=[{"id": "r1", "k": "run", "n": "러닝", "th": "러닝", "m": ["km", "min", "pace", "hr"]}], xl={"r1": xl}))
    tab(pg, "rec")
    ok("R 러닝 종목에 케이던스 · 심박당 거리 · 보폭이 더해짐 · 기본 러닝이 또 생기지 않음", st(pg)["tp"][0]["m"] == RUNM and [p["id"] for p in st(pg)["tp"]] == ["r1"], st(pg)["tp"])
    tl0 = t(pg, '#rbody [data-tp="r1"]').replace("\n", " ")
    ok("R 운동 탭엔 해설 카드 없음 · 러닝 칸에 오늘 3.62km 크게", pg.locator("#rbody .talk").count() == 0 and "3.62km" in t(pg, '#rbody [data-tp="r1"] .tpv') and "오늘" in tl0, tl0)
    c(pg, '#rbody [data-tp="r1"]', 500)
    ok("R 러닝 칸을 누르면 러닝 화면 · 통계 맨 위에 해설 · 코치 탭 없음", pg.locator("#v-tp").is_visible() and pg.locator("#tpb .talk").count() == 1 and pg.locator('#tpb [data-rtab="c"]').count() == 0 and pg.locator("#tpb .cstr").count() == 0)
    c(pg, '#tpb [data-rtab="s"]', 300); pg.evaluate("DETX=true;render()"); pg.wait_for_timeout(250)
    sh = t(pg, "#tpb")
    ok("R 기록 쪽: 최근 · 이번 주 · 나아진 정도 · 흐름 · 최고 기록 · 기록 표", all(x in sh for x in ("최근", "이번 주", "나아진 정도", "변화", "최고 기록", "기록 · 7번")), sh[:300])
    ok("R 트레드밀 기록이 있으면 장소 거르기 (전체 · 야외 · 트레드밀)", pg.locator("#tpb [data-rpl]").count() == 3 and "재는 방식이 달라" in sh)
    ok("R 러닝 화면엔 종목 지우기가 없음 (러닝은 기본)", pg.locator("#tpdel").count() == 0)
    tl = pg.locator("#tpb .lastc .tile").all_inner_texts()
    ok("R 최근 6칸: 거리 3.62 · 시간 33분 55초 · 페이스 9:22 · 심박 148 · 케이던스 163 · 심박당 거리 0.72", len(tl) == 6 and "3.62" in tl[0] and "33분 55초" in tl[1] and "9:22" in tl[2] and "148" in tl[3] and "163" in tl[4] and "0.72" in tl[5], tl)
    ok("R 최근: 체감 표시", "체감 · 조금 힘듦" in t(pg, "#tpb .lastc"))
    eff = lambda r: r[1] * 1000 / r[2] / r[3]
    # 10.2.0: 트레드밀과 야외를 섞지 않는다 → 더 많이 한 야외 5번만, 처음 2번 → 최근 2번
    # 10.13: 체감 '힘듦' 이상(첫 기록 11/20)은 힘든 날이라 '편하게 달린 날만' 비교에서 빠진다
    RO = [r for r in R if not r[5] and r[6] < 5]
    F, Q = RO[0:2], RO[-2:]
    e0, e1 = sum(map(eff, F)) / 2, sum(map(eff, Q)) / 2
    hrQ, minQ, kmQ = sum(r[3] for r in Q) / 2, sum(r[2] for r in Q) / 2, sum(r[1] for r in Q) / 2
    p0, p1 = sum(r[2] / r[1] for r in F) / 2, sum(r[2] / r[1] for r in Q) / 2
    imp = pg.locator("#tpb .imp li").all_inner_texts()
    ok("R 나아진 정도: 4가지 · 야외만 · 처음 2번 → 최근 2번 (트레드밀 2번은 빼고)", len(imp) == 4 and "야외만 · 처음 2번 → 최근 2번" in t(pg, "#tpb"), imp)
    m = re.search(r"([\d.]+)m → ([\d.]+)m · ([\d.]+)% 늘었어요.*같은 심박\((\d+)\)으로 (\d+)분 (\d+)초 뛰면 약 (\d+)m 더 가는 정도예요", imp[0].replace("\n", " "))
    # 10.13: 보이는 숫자끼리 셈이 맞는다 — %와 몇 m는 화면에 보이는 두 값 · 심박 · 시간으로 다시 셈해도 같다
    ok("R 체력: 심박당 거리 처음 → 최근(소수 셋째 자리) · % · 몇 m 더 (보이는 숫자로 계산 확인)", m and abs(float(m[1]) - e0) < .0006 and abs(float(m[2]) - e1) < .0006 and float(m[3]) == round((float(m[2]) / float(m[1]) - 1) * 100, 1) and int(m[4]) == round(hrQ) and abs(int(m[7]) - (float(m[2]) - float(m[1])) * int(m[4]) * (int(m[5]) + int(m[6]) / 60)) <= .5, [imp[0], e0, e1])
    m = re.search(r"(\d+):(\d+) → (\d+):(\d+) · 1km에 (?:(\d+)분 ?)?(?:(\d+)초)? 빨라졌어요.*?([\d.]+)km면 약 (?:(\d+)분 ?)?(?:(\d+)초)? 빨리", imp[1].replace("\n", " "))
    ds = (p0 - p1) * 60
    D = max(1, int(kmQ * 2 + .5) / 2)
    a_, b_ = int(m[1]) * 60 + int(m[2]), int(m[3]) * 60 + int(m[4]) if m else (0, 0)
    ok("R 페이스: 처음 → 최근 · 1km에 몇 초(보이는 두 값의 차) · 'Dkm면 몇 분 빨리' (계산 확인)", m and abs(a_ - p0 * 60) <= .5 and abs(b_ - p1 * 60) <= .5 and int(m[5] or 0) * 60 + int(m[6] or 0) == a_ - b_ and float(m[7]) == D and abs(int(m[8] or 0) * 60 + int(m[9] or 0) - (a_ - b_) * D) <= .5, [imp[1], p0, p1, ds, D])
    ok("R 거리(야외 · 편하게 달린 날): 3km → 3.51km · 0.51km(보이는 두 값의 차) · 400m 트랙 1바퀴 반", "3km → 3.51km" in imp[2] and "0.51km 늘었어요" in imp[2] and "400m 트랙을 1바퀴 반 더" in imp[2], imp[2])
    ok("R 케이던스(야외 · 편하게 달린 날): 160 → 162 · 2 늘었어요 · 약 66걸음 더 · 170까지 8", "160 → 162spm · 2 늘었어요" in imp[3] and "약 66걸음 더" in imp[3] and "170까지 8 남았어요" in imp[3], imp[3])
    ch = pg.locator(FC)
    ok("R 흐름: 그래프 4개 (심박당 거리 · 거리 · 페이스 · 케이던스)", ch.count() == 4 and [ch.nth(i).locator(".hd2 b").inner_text().split(" ·")[0] for i in range(4)] == ["심박당 거리", "거리", "페이스", "케이던스"])
    ok("R 그래프 설명 · 케이던스 170 기준선 · 페이스에 평균 심박 겹침", "심박 한 번에 가는 거리" in ch.nth(0).inner_text() and "170" in ch.nth(3).locator("svg").text_content() and "심박 148" in ch.nth(2).locator("svg").text_content())
    cy = pg.evaluate("[...document.querySelectorAll('#tpb .dtb .chart:not(.wkc2)')[2].querySelectorAll('.pt0 circle.jb')].map(c=>+c.getAttribute('cy'))")
    ok("R 페이스는 위로 갈수록 빠름 (빨라진 마지막 점이 첫 점보다 위)", len(cy) == 7 and cy[-1] < cy[0], cy)
    ok("R 트레드밀 기록은 점선 테두리 점", ch.nth(0).locator(".pt0.t").count() == 2)
    c(pg, '#tpb [data-rpl="o"]', 300)
    ok("R 야외만: 기록 5번 · 나아진 정도도 야외 기준", "기록 · 5번" in t(pg, "#tpb") and pg.locator("#tpb .imp li").count() == 4 and "재는 방식이 달라" not in t(pg, "#tpb"))
    c(pg, '#tpb [data-rpl="t"]', 300)
    ok("R 트레드밀만: 기록 2번 · 4번이 안 돼 안내", "기록 · 2번" in t(pg, "#tpb") and "4번 쌓이면" in t(pg, "#tpb"))
    c(pg, '#tpb [data-rpl="a"]', 300)
    c(pg, '#tpact [data-open="xr:r1|new"]', 400)
    ok("R 기록 창: 장소(지난 기록 따라 야외) · 시 · 분 · 초 · 거리 · 심박 · 케이던스 · 체감 6단계", pg.locator('#xrf [data-xpl="o"].on').count() == 1 and pg.locator("#xrs").count() == 1 and [x.get_attribute("data-xm") for x in pg.locator("#xrf [data-xm]").all()] == ["km", "hr", "cad"] and pg.locator("#xrf [data-xfl]").all_inner_texts() == ["아주 쉬움", "쉬움", "적당", "조금 힘듦", "힘듦", "아주 힘듦"])
    pg.fill("#xrmn", "41"); pg.fill("#xrs", "30"); pg.fill('#xrf [data-xm="km"]', "5.2"); pg.fill('#xrf [data-xm="hr"]', "148"); pg.fill('#xrf [data-xm="cad"]', "166")
    c(pg, '#xrf [data-xpl="t"]'); c(pg, '#xrf [data-xfl="5"]'); c(pg, '#xrf [data-xfl="4"]')
    ok("R 체감은 하나만 골라짐 · 장소는 트레드밀로", pg.locator("#xrf [data-xfl].on").count() == 1 and pg.locator('#xrf [data-xfl="4"].on').count() == 1 and pg.locator('#xrf [data-xpl="t"].on').count() == 1)
    c(pg, "#xrsave", 400)
    e = sorted(st(pg)["xl"]["r1"], key=lambda x: x["at"])[-1]
    ok("R 남긴 기록: 41분 30초 · 5.2km · 심박 148 · 케이던스 166 · 트레드밀 · 조금 힘듦", e["v"] == {"min": 41.5, "km": 5.2, "hr": 148, "cad": 166} and e.get("pl") == "t" and e.get("fl") == 4, e)
    ok("R 남긴 뒤 해설: 가장 먼 거리 신기록 5.2km · 통계 맨 위 해설도 같은 기록", "5.2km, 가장 먼 거리 신기록!" in say(pg) and "5.2km, 가장 먼 거리 신기록!" in t(pg, "#tpb .talk"), [t(pg, "#pnt"), t(pg, "#tpb .talk")])
    r0 = pg.locator("#tpb .tbl .tr:not(.th)").first.inner_text()
    ok("R 기록 표 첫 줄: 트레드밀 표시 · 체감", "트레드밀" in r0 and "조금 힘듦" in r0 and "7:59" in r0, r0)
    c(pg, f'#tpb .tbl [data-open="xr:r1|{e["id"]}"]', 400)
    ok("R 고치기 창: 41분 30초 · 트레드밀 · 조금 힘듦이 채워짐", pg.input_value("#xrmn") == "41" and pg.input_value("#xrs") == "30" and pg.locator('#xrf [data-xpl="t"].on').count() == 1 and pg.locator('#xrf [data-xfl="4"].on').count() == 1)
    c(pg, '#xrf [data-xpl="o"]'); c(pg, '#xrf [data-xfl="4"]'); c(pg, "#xrsave", 400)
    e = [x for x in st(pg)["xl"]["r1"] if x["id"] == e["id"]][0]
    ok("R 고치기: 야외로 · 체감 지움", "pl" not in e and "fl" not in e, e)
    tab(pg, "cal"); c(pg, '[data-calv="m"]', 700); c(pg, '[data-cday="2026-12-15"]', 300)
    ok("R 큰 그림 날짜 목록: 5.2km · 41분 30초 · 7:59/km · 심박 148bpm", "5.2km · 41분 30초 · 7:59/km · 심박 148bpm" in t(pg, ".dayl"), t(pg, ".dayl"))
    tab(pg, "rec")
    ok("R 다른 탭에 다녀와도 러닝 화면 그대로 (보던 쪽도)", pg.locator("#v-tp").is_visible() and "러닝" in t(pg, "#tpb h1") and pg.get_attribute('#tpb [data-rtab="s"]', "aria-pressed") == "true")
    ok("R 넘침 없음", over(pg) <= 0)


# ───────────── 러닝 코치 ─────────────
def cstore(runs, log=None, tone="b", n=3, bd="2005-03-02", extra=None):
    """runs: (날짜, km, 분, 심박, 체감)"""
    xl = [{"id": f"c{i}", "d": d, "v": {k: v for k, v in (("km", km), ("min", mn), ("hr", hr)) if v is not None}, "at": f"{d}T0{i % 10}:00:00Z", **({"fl": fl} if fl else {})} for i, (d, km, mn, hr, fl) in enumerate(runs)]
    s = {"v": 9, "prof": {"name": "민", "bd": bd, "d": "2026-11-01", "at": "x"}, "cfg": {"theme": "light"}, "rt": [], "ev": {}, "rate": {}, "day": {},
         "tp": [{"id": "run", "k": "run", "n": "러닝", "c": 2, "m": RUNM}], "xl": {"run": xl}, "coach": {"n": n, "log": log or {}}}
    if tone:
        s["coach"]["tone"] = tone
    if extra:
        s["coach"].update(extra)
    return s


def cpage(pg, dt, store):
    boot(pg, dt, store)
    pg.evaluate("pushTp('run');RTAB='c';render()"); pg.wait_for_timeout(250)


def T(pg):
    return pg.evaluate("(()=>{const t=cToday();return{state:t.state,k:t.ses&&t.ses.k,min:t.ses&&t.ses.min,km:t.ses&&t.ses.km,main:t.ses&&t.ses.main,r:t.B.r,lv:t.Lv,guard:t.guard}})()")


def coach(pg):
    D15 = at(2026, 12, 15, 8, 0)  # 화요일
    # 심박 구간: 나이(생일)로 · 안정시 · 최대 심박으로
    cpage(pg, D15, cstore([]))
    z = pg.evaluate("zones()")
    mx = round(208 - .7 * 21)
    bnd = [int(mx * p + .5) for p in (.5, .6, .7, .8, .9)]
    ok("C 최대 심박 = 208 − 0.7 × 나이(21살) · 5구간 경계 (계산 확인)", z["max"] == mx == 193 and z["b"] == bnd and not z["mm"], [z, bnd])
    zt = t(pg, "#tpb .zl")
    ok("C 심박 구간 카드: 5구간 → 1구간 · 2구간 116–134 강조", "존2" in zt and f"{bnd[1]}–{bnd[2] - 1}" in pg.locator("#tpb .zr.on").inner_text() and pg.locator("#tpb .zr").count() == 5 and "21살로 계산(208 − 0.7 × 나이)" in t(pg, "#tpb"), zt)
    T0 = T(pg)
    ok("C 기록이 없으면: 쉬운 달리기 20분 · 2구간 심박 · 첫 기록 안내", T0["k"] == "easy" and T0["min"] == 20 and T0["r"] == "first" and "이지런 20분" in t(pg, "#tpb .cc") and f"존2 · 심박 {bnd[1]}–{bnd[2] - 1}" in t(pg, "#tpb .cc") and "편한 빠르기로 시작해요" in t(pg, "#tpb .cc"), [T0, t(pg, "#tpb .cc")])
    c(pg, '#tpact [data-open="cs"]', 400)
    ok("C 코치 설정: 성향 3 · 주 횟수 2~6 · 생일이 있으면 나이 칸 없음 · 안정시 · 최대 심박 · 주의 문구", pg.locator("#csf [data-cst]").count() == 3 and pg.locator("#csf [data-cn]").count() == 5 and pg.locator("#csage").count() == 0 and "21살" in t(pg, "#csf") and pg.locator("#csrhr").count() == 1 and "의학적 조언이 아니에요" in t(pg, "#csf"))
    pg.fill("#csrhr", "20"); c(pg, "#cssave", 200)
    ok("C 안정시 심박 범위 밖이면 막힘", "rhr" not in st(pg)["coach"] and "30~120" in t(pg, "#toasts"))
    pg.fill("#csrhr", "160"); pg.fill("#csmhr", "180"); c(pg, "#cssave", 200)
    ok("C 안정시 심박이 최대 심박에 가까우면 막힘", "rhr" not in st(pg)["coach"])
    pg.fill("#csrhr", "60"); pg.fill("#csmhr", "190"); c(pg, '#csf [data-cst="s"]'); c(pg, '#csf [data-cn="4"]'); c(pg, "#cssave", 400)
    cc = st(pg)["coach"]
    kb = [round(60 + 130 * p) for p in (.5, .6, .7, .8, .9)]
    ok("C 저장: 스파르타 · 주 4번 · 안정시 60 · 최대 190", cc["tone"] == "s" and cc["n"] == 4 and cc["rhr"] == 60 and cc["mhr"] == 190 and pg.locator("#sheet").is_hidden(), cc)
    ok("C 여유 심박(최대 − 안정시)으로 나눈 구간 · 직접 넣은 값 (계산 확인)", pg.evaluate("zones().b") == kb and f"{kb[1]}–{kb[2] - 1}" in pg.locator("#tpb .zr.on").inner_text() and "직접 넣은 값" in t(pg, "#tpb") and "안정시 심박(60)" in t(pg, "#tpb"), [pg.evaluate("zones()"), kb])
    ok("C 스파르타 말투 · 이번 주 계획 0 / 4번", "기록부터 만들어요" in t(pg, "#tpb .cc") and "0 / 4번" in t(pg, "#tpb .ccard"), t(pg, "#tpb .cc"))
    # 생일이 없으면 나이 칸
    cpage(pg, D15, cstore([], bd=""))
    ok("C 생일도 나이도 없으면 구간 대신 '나이 넣기'", pg.evaluate("zones()") is None and "나이를 넣으면" in t(pg, "#tpb") and "2구간 · 심박" not in t(pg, "#tpb .cc") and "대화할 수 있는 빠르기" in t(pg, "#tpb .cc"))
    c(pg, '#tpb .ccard [data-open="cs"]', 400); pg.fill("#csage", "30"); c(pg, "#cssave", 400)
    ok("C 나이 30을 넣으면 최대 심박 187", pg.evaluate("zones().max") == 187 and st(pg)["coach"]["age"] == {"a": 30, "d": "2026-12-15"})
    pg.clock.set_fixed_time(at(2029, 1, 10, 8, 0)); pg.evaluate("render()")
    ok("C 넣은 나이는 해가 지나면 함께 늘어남 (2년 넘게 지나면 32살)", pg.evaluate("cAge()") == 32)
    # 연속으로 달렸으면 쉬기 · '그래도 달릴래요'는 짧고 가볍게
    base3 = [("2026-12-01", 5, 30, 150, 3), ("2026-12-03", 5, 30, 150, 3)]
    cpage(pg, D15, cstore(base3 + [("2026-12-12", 5, 30, 150, 3), ("2026-12-13", 5, 30, 150, 3), ("2026-12-14", 5, 30, 150, 3)]))
    T1 = T(pg)
    ok("C 사흘 내리 달렸으면 쉬기 제안 · 쉴게요 / 그래도 달릴래요", T1["k"] == "rest" and T1["r"] == "streak" and "쉬기" in t(pg, "#tpb .cc .cq") and "3일 연속으로 달렸어요" in t(pg, "#tpb .cc") and pg.locator('#tpb [data-ca="restplan"]').count() == 1 and pg.locator('#tpb [data-ca="hard"]').count() == 1 and pg.locator('#tpb [data-ca="rest"]').count() == 0, [T1, t(pg, "#tpb .cc")])
    ok("C 쉬는 날 카드는 쉬는 날 색", "--z0" in (pg.get_attribute("#tpb .cc", "style") or ""))
    c(pg, '#tpb [data-ca="hard"]', 300)
    T1 = T(pg)
    ok("C 그래도 달릴래요 → 막음: 쉬운 달리기 20분만 (평소 30분 × 0.6) · 이유", T1["k"] == "easy" and T1["min"] == 20 and T1["guard"] == "streak" and "연속으로 많이 달렸어요. 세게 뛰는 건 권하지 않아요" in t(pg, "#tpb .cc") and st(pg)["coach"]["log"]["2026-12-15"] == {"a": "hard", "k": "easy"}, [T1, t(pg, "#tpb .cc")])
    c(pg, '#tpb [data-ca="undo"]', 300); c(pg, '#tpb [data-ca="restplan"]', 300)
    ok("C 쉴게요 → 쉬는 날로 남김 · 바꾸기", st(pg)["coach"]["log"]["2026-12-15"] == {"a": "rest", "why": "plan"} and "쉬는 날로 남겼어요" in t(pg, "#tpb .cc") and pg.locator('#tpb [data-ca="undo"]').count() == 1)
    # 어제 아주 힘들었으면 쉬기, 힘들었으면 가볍게
    cpage(pg, D15, cstore(base3 + [("2026-12-14", 6, 40, 165, 6)]))
    ok("C 어제 '아주 힘듦' → 쉬기", T(pg)["r"] == "fl6" and T(pg)["k"] == "rest")
    cpage(pg, D15, cstore(base3 + [("2026-12-14", 6, 40, 165, 5)]))
    T2 = T(pg)
    ok("C 어제 '힘듦' → 쉬운 달리기, 평소의 0.8배 (30분 → 25분)", T2["r"] == "hardY" and T2["k"] == "easy" and T2["min"] == 25, T2)
    c(pg, '#tpb [data-ca="rest"]', 300)
    ok("C 오늘은 쉴래요 → 이유 다섯 가지 · 취소", pg.locator("#tpb [data-cw]").count() == 5 and "왜 쉬려는지 알려 주면" in t(pg, "#tpb .cc"))
    c(pg, '#tpb [data-cw="tired"]', 300)
    lg = st(pg)["coach"]["log"].get("2026-12-15")
    ok("C 피곤해요 + 어제 체감 힘듦 → 기록을 보고 받아 줌 (쉬는 날로)", lg and lg["a"] == "rest" and lg["why"] == "tired" and lg["rk"] == "restOk" and "최근 달리기 체감이 힘듦이었어요. 오늘은 쉬는 게 회복에 도움이 돼요." in t(pg, "#tpb .cc"), [lg, t(pg, "#tpb .cc")])
    # 사흘 넘게 비면 한마디 · 쉬는 날로 남긴 날은 빼고
    cpage(pg, D15, cstore(base3 + [("2026-12-10", 5, 30, 150, 3)]))
    T3 = T(pg)
    ok("C 닷새 비면: 한마디(스파르타 아님 · 균형) · 가볍게 다시 시작 (24분 → 25분)", T3["r"] == "gap" and T3["min"] == 25 and "마지막 달리기가 5일 전이에요. 흐름이 끊기기 전에 짧게라도 달려요." in t(pg, "#tpb .cc .cn"), [T3, t(pg, "#tpb .cc")])
    ok("C 한마디가 있으면 아래 탭 '운동'에 빨간 점 · 운동 탭 러닝 카드에도", "dot" in (pg.get_attribute('#nav [data-v="rec"]', "class") or "") and "5일 전" in pg.evaluate("runHero()"))
    c(pg, '#tpb [data-ca="rest"]', 300); c(pg, '#tpb [data-cw="none"]', 300)
    ok("C 그냥 쉬고 싶어요 + 피로 적음 → 뛰라고 권함 (그럼 달릴게요 · 그래도 쉴래요)", "5일 전에 달렸어요. 쌓인 피로가 크지 않아서 오늘은 뛰는 걸 권해요." in t(pg, "#tpb .cc") and pg.locator('#tpb [data-ca="run"]').count() == 1 and pg.locator('#tpb [data-ca="anyway"]').count() == 1 and "2026-12-15" not in st(pg)["coach"]["log"])
    c(pg, '#tpb [data-ca="anyway"]', 300)
    ok("C 그래도 쉴래요 → 강요하지 않고 쉬는 날로 · 점 사라짐", st(pg)["coach"]["log"]["2026-12-15"] == {"a": "rest", "why": "none", "x": 1} and "알겠어요. 오늘은 쉬는 날로 남겨요." in t(pg, "#tpb .cc") and "dot" not in (pg.get_attribute('#nav [data-v="rec"]', "class") or ""))
    c(pg, '#tpb [data-ca="undo"]', 300); c(pg, '#tpb [data-ca="rest"]', 300); c(pg, '#tpb [data-cw="hurt"]', 300)
    ok("C 다쳤거나 아파요 → 바로 쉬게 · 진료 안내", st(pg)["coach"]["log"]["2026-12-15"]["why"] == "hurt" and "통증이 있을 땐 달리지 않는 게 맞아요" in t(pg, "#tpb .cc"))
    pg.clock.set_fixed_time(at(2026, 12, 16, 8, 0)); pg.evaluate("render()")
    T4 = T(pg)
    ok("C 다음 날: 어제 통증으로 쉼 → 짧고 가볍게 (30분 × 0.6 → 20분) · 쉰 날은 비운 날에서 뺌 · 다친 뒤엔 재촉하지 않음", T4["r"] == "after_hurt" and T4["min"] == 20 and pg.evaluate("cSt().idle") == 4 and "최근 통증으로 쉬었어요" in t(pg, "#tpb .cc") and pg.locator("#tpb .cc .cn").count() == 0, T4)
    c(pg, '#tpb [data-ca="rest"]', 300); c(pg, '#tpb [data-cw="sick"]', 300)
    ok("C 몸이 안 좋아요 → 바로 쉬게 · 목 위 / 목 아래 안내", st(pg)["coach"]["log"]["2026-12-16"]["why"] == "sick" and "목 위 증상" in t(pg, "#tpb .cc"))
    cpage(pg, D15, cstore(base3 + [("2026-12-10", 5, 30, 150, 3)], log={"2026-12-11": {"a": "rest", "why": "plan"}, "2026-12-12": {"a": "rest", "why": "plan"}}))
    ok("C 그사이 쉬는 날로 남긴 날은 빼고 셈 → 이틀만 비어 한마디 없음", pg.evaluate("cSt().idle") == 2 and pg.locator("#tpb .cc .cn").count() == 0 and T(pg)["r"] != "gap")
    c(pg, '#tpb [data-ca="rest"]', 300); c(pg, '#tpb [data-cw="time"]', 300)
    ok("C 시간이 없어요 → 짧게(평소의 0.5배 · 15분)라도 권함", "15분짜리 짧은 달리기도 의미 있어요." in t(pg, "#tpb .cc"))
    c(pg, '#tpb [data-ca="run"]', 300)
    lg = st(pg)["coach"]["log"]["2026-12-15"]
    ok("C 그럼 달릴게요 → 쉬운 달리기 15분 · 기록 남기기 단추", lg == {"a": "ok", "why": "time", "sh": .5, "k": "easy"} and "이지런 15분" in t(pg, "#tpb .cc") and pg.locator('#tpb .cc [data-open="xr:run|new"]').count() == 1, lg)
    # 주 계획을 채웠으면 쉬기 · 토요일엔 오래 달리기(10% 안쪽) · 빠르게 달리는 날
    cpage(pg, D15, cstore(base3 + [("2026-12-14", 5, 30, 150, 3), ("2026-12-14", 3, 20, 150, 3)], n=2))
    ok("C 이번 주 2번을 채움 → 쉬기 (이번 주 계획 2번을 채웠어요)", T(pg)["r"] == "target" and "이번 주 계획 2번을 채웠어요" in t(pg, "#tpb .cc"))
    SAT = at(2026, 12, 19, 8, 0)
    lr = [("2026-11-25", 6, 42, 150, 3), ("2026-12-14", 5, 35, 150, 3), ("2026-12-16", 5, 35, 150, 3)]
    cpage(pg, SAT, cstore(lr))
    T5 = T(pg)
    ok("C 토요일 · 남은 건 오래 달리기 → 최근 4주 가장 긴 6km의 +5% = 6.3km", T5["k"] == "long" and T5["km"] == 6.3 and "롱런 6.3km" in t(pg, "#tpb .cc") and "최근 4주 가장 긴 6km보다 5% 길게" in t(pg, "#tpb .cc"), [T5, t(pg, "#tpb .cc")])
    ok("C 이번 주 계획: ✓ 쉬운 달리기 2 · 남은 오래 달리기 (최근 4주 6번이 안 돼 빠르게는 없음)", pg.locator("#tpb .pk.on").count() == 2 and pg.locator("#tpb .pk:not(.on)").all_inner_texts() == ["롱런"] and "빠르게" not in t(pg, "#tpb .plan"))
    c(pg, '#tpb [data-ca="hard"]', 300)
    ok("C 더 세게 → +10% = 6.6km (그 이상은 안 늘림)", T(pg)["km"] == 6.6 and "조금 세게 바꿨어요" in t(pg, "#tpb .cc"))
    cpage(pg, SAT, cstore(lr, log={"2026-12-14": {"a": "hard", "k": "easy"}, "2026-12-16": {"a": "hard", "k": "easy"}}))
    T6 = T(pg)
    ok("C 지난 답이 '더 세게' 두 번 → 강도 +2 · 처음부터 10% (6.6km) · '세게 잡았어요'", T6["lv"] == 2 and T6["km"] == 6.6 and "많이 세게 잡았어요" in t(pg, "#tpb .cc"), T6)
    c(pg, '#tpb [data-ca="hard"]', 300)
    ok("C 거기서 또 더 세게 → 막음: 10%보다 많이 늘리면 다치기 쉬워요 · 6.6km 그대로", T(pg)["guard"] == "cap" and T(pg)["km"] == 6.6 and "10%보다 많이 늘리면 다치기 쉬워요" in t(pg, "#tpb .cc"))
    c(pg, '#tpb [data-ca="undo"]', 300); c(pg, '#tpb [data-ca="easy"]', 300)
    ok("C 더 가볍게 → 오래 달리기는 그대로, 거리만 85% (6.6 → 5.6km) · 오래 달리기를 빼먹지 않음", T(pg)["k"] == "long" and T(pg)["km"] == 5.6 and "가볍게 바꿨어요" in t(pg, "#tpb .cc"), T(pg))
    TH = at(2026, 12, 17, 8, 0)
    tr = [(d, 5, 30, 150, 3) for d in ("2026-11-22", "2026-11-26", "2026-11-29", "2026-12-03", "2026-12-06", "2026-12-10", "2026-12-14")]
    cpage(pg, TH, cstore(tr))
    T7 = T(pg)
    ok("C 목요일 · 최근 4주 6번 넘음 → 템포 25분 (천천히 10 → 3구간 10 → 천천히 5) · 3구간 색", T7["k"] == "tempo" and T7["main"] == 10 and "템포런 25분" in t(pg, "#tpb .cc") and "워밍업 10분 → 존3 10분 → 쿨다운 5분" in t(pg, "#tpb .cc") and "--z3" in (pg.get_attribute("#tpb .cc", "style") or ""), [T7, t(pg, "#tpb .cc")])
    pg.evaluate("commit(s=>{s.tp[0].goal={km:5,min:30,pace:6}})")
    ok("C 페이스 목표가 있으면 목표 페이스로 3분 × 3번", "목표 페이스 6:00로 3분 × 3번 (사이 2분 회복 조깅)" in t(pg, "#tpb .cc") and "템포런 28분" in t(pg, "#tpb .cc"), t(pg, "#tpb .cc"))
    cpage(pg, D15, cstore(base3 + [("2026-12-14", 5, 30, 150, 3)]))
    ok("C 어제 달렸고 이번 주 남은 날이 넉넉 → 쉬어도 된다고 (남은 2번)", T(pg)["r"] == "space" and "오늘 쉬어도 이번 주 남은 2번을 할 날이 충분해요" in t(pg, "#tpb .cc"))
    # 답과 체감이 강도를 바꾼다 · 말투
    cpage(pg, D15, cstore(base3 + [("2026-12-10", 5, 30, 150, 3)], log={"2026-12-05": {"a": "easy", "k": "easy"}, "2026-12-08": {"a": "easy", "k": "easy"}}))
    T8 = T(pg)
    ok("C 지난 2주 '더 가볍게' 두 번 → 강도 −2 · 쉬운 달리기 30분 × 0.8 × 0.8 = 20분 · '많이 가볍게 잡았어요'", T8["lv"] == -2 and T8["min"] == 20 and "많이 가볍게 잡았어요" in t(pg, "#tpb .cc"), T8)
    cpage(pg, D15, cstore(base3 + [("2026-12-08", 5, 30, 150, 1), ("2026-12-10", 5, 30, 150, 2)], tone="k"))
    T9 = T(pg)
    ok("C 체감이 쉬움 두 번(+1) + 다정(−½) → 강도 +1 (반올림) · 다정 말투", T9["lv"] == 1 and "5일째 쉬고 있어요. 오늘 10분만이라도 가볍게 나가 볼까요?" in t(pg, "#tpb .cc") and "다정 코치" in t(pg, "#tpb .cc"), [T9, t(pg, "#tpb .cc")])
    # 오늘 달리고 나면: 계획한 구간과 견줌
    cpage(pg, at(2026, 12, 15, 21, 0), cstore(base3 + [("2026-12-15", 5, 32, 150, 5)], log={"2026-12-15": {"a": "ok", "k": "easy"}}))
    cc = t(pg, "#tpb .cc")
    ok("C 오늘 달렸어요: 평균 심박 150 = 3구간 · 쉬운 달리기치고 높았다고 · 체감 힘듦이면 내일은 회복 · 가장 긴 거리 아님", "오늘 달렸어요" in cc and "평균 심박 150 · 존3" in cc and "이지런치고 평균 심박이 존3(135–153)까지 올랐어요" in cc and "내일은 회복에 집중해요" in cc and "가장 긴 거리" not in cc, cc)
    ok("C 운동 탭 카드도 오늘 달렸어요 · 3구간 색", "오늘 달렸어요" in pg.evaluate("runHero()") and "--z3" in pg.evaluate("runHero()"))
    # 다음 수업 한 줄
    ok("C 코치 탭 아래 다음 수업 한 줄 (1-1 목표와 페이스 · 0 / 17강)", "다음 수업 · 목표와 페이스" in t(pg, "#tpb") and "0 / 22강 마침" in t(pg, "#tpb"))
    pg.evaluate("closeSheet(true)")
    # 왼쪽 가장자리를 밀면 돌아감
    sw = """([x0,x1])=>{const tg=document.querySelector('#tpb');const mk=x=>new Touch({identifier:7,target:tg,clientX:x,clientY:400});const ev=(t,x)=>tg.dispatchEvent(new TouchEvent(t,{touches:t==='touchend'?[]:[mk(x)],changedTouches:[mk(x)],bubbles:true,cancelable:true}));ev('touchstart',x0);for(let i=1;i<=6;i++)ev('touchmove',x0+(x1-x0)*i/6);ev('touchend',x1)}"""
    pg.evaluate(sw, [200, 380]); pg.wait_for_timeout(400)
    ok("C 가운데서 밀면 그대로", pg.locator("#v-tp").is_visible())
    pg.evaluate(sw, [10, 260]); pg.wait_for_timeout(500)
    ok("C 왼쪽 가장자리에서 밀면 운동 탭으로 돌아감", pg.locator("#v-rec").is_visible() and pg.locator("#v-tp").is_hidden() and pg.evaluate("SUB") is None)
    # 7.4 기록: 시간 재기 칸 정리 · 코치 칸 · 러닝 있음
    s74 = cstore([("2026-12-10", 5, 30, 150, 3)], tone=None)
    del s74["coach"]; s74["tmr"] = {"tp": "run", "at": 1}
    boot(pg, D15, s74)
    s = st(pg)
    ok("C 7.4 기록을 열면: 시간 재기 칸 없음 · 코치 칸(주 3번) · 러닝 그대로", "tmr" not in s and s["coach"] == {"n": 3, "log": {}} and [p["id"] for p in s["tp"]] == ["run"] and len(s["xl"]["run"]) == 1, s.get("coach"))
    s0 = cstore([], tone=None); s0["tp"] = [{"id": "run", "n": "벤치", "k": "bench", "c": 1, "m": ["kg"]}]
    boot(pg, D15, s0)
    s = st(pg)
    ok("C 러닝이 없던 기록엔 러닝이 맨 앞에 생김 (id가 겹치면 새 id)", s["tp"][0]["k"] == "run" and s["tp"][0]["id"] != "run" and s["tp"][1]["id"] == "run", [p["id"] for p in s["tp"]])
    ok("C 넘침 없음", over(pg) <= 0)


# ───────────── 챙김 ─────────────
def chk(pg):
    boot(pg, at(2026, 12, 12, 9, 0), base())
    tab(pg, "cal")
    ok("K 달력 머리: 찾기 · + · 설정", pg.evaluate("[...document.querySelectorAll('#v-cal .vh .act .ib')].map(b=>b.id||b.dataset.open)") == ["find", "caladd", "set"])
    ok("K 할 일이 없으면 '할 일' 칸도 없음", t(pg, "#ctodo") == "")
    c(pg, "#caladd", 400); c(pg, '#shc [data-addk="k"]', 300)
    ok("K + → 할 일: 무엇을 · 언제까지(오늘을 골랐으면 기본 일주일 뒤) · 빠른 날짜 · 메모", "더하기" in t(pg, "#shh h1") and pg.input_value("#ckd") == "2026-12-19" and pg.locator("#shc [data-ckq]").all_inner_texts() == ["오늘", "내일", "일주일 뒤", "한 달 뒤"] and pg.locator("#ckm").count() == 1 and pg.locator("#ckdone").count() == 0)
    c(pg, "#cksave")
    ok("K 무엇을 안 적으면 막힘", st(pg)["ck"] == [] and "할 일을 적어 주세요" in t(pg, "#toasts"))
    pg.fill("#ckt", "서류 내기"); c(pg, '#shc [data-ckq="1"]')
    ok("K '내일'을 누르면 날짜가 내일로", pg.input_value("#ckd") == "2026-12-13")
    pg.fill("#ckm", "주민센터"); c(pg, "#cksave", 400)
    k = st(pg)["ck"]
    ok("K 더하기: 저장 · 창 닫힘 · 알림", len(k) == 1 and k[0]["t"] == "서류 내기" and k[0]["d"] == "2026-12-13" and k[0]["memo"] == "주민센터" and "done" not in k[0] and pg.locator("#sheet").is_hidden() and "12월 13일까지" in t(pg, "#toasts"), k)
    ok("K 달력 탭 '할 일': 서류 내기 · 12월 13일까지 · 주민센터 · D-1", "할 일" in t(pg, "#ctodo") and "서류 내기" in t(pg, "#ctodo") and "12월 13일까지 · 주민센터" in t(pg, "#ctodo") and "D-1" in t(pg, "#ctodo"), t(pg, "#ctodo"))
    pg.evaluate("commit(s=>{s.ck.push({id:'k0',t:'택배 반품',d:'2026-12-10',memo:'',at:'x'},{id:'k9',t:'여권 갱신',d:'2027-01-20',memo:'',at:'x'})})")
    rows = pg.locator("#ctodo .ckr .nm b").all_inner_texts()
    ok("K 기한 지난 것이 맨 위 · '2일 지남' 빨강 · 날짜순", rows == ["택배 반품", "서류 내기", "여권 갱신"] and "2일 지남" in pg.locator("#ctodo .ckr.late").inner_text(), rows)
    tab(pg, "cal"); c(pg, '[data-calv="y"]', 600)
    ok("K 년 보기: 할 일 날짜는 굵게", pg.locator('#mapw [data-md="2026-12-13"].ev').count() == 1)
    kid = k[0]["id"]
    c(pg, f'#ctodo [data-ckt="{kid}"]', 300)
    ok("K 동그라미를 누르면 다 했어요 · 줄 흐림 · 아래로", [x for x in st(pg)["ck"] if x["id"] == kid][0].get("done") == "2026-12-12" and pg.locator("#ctodo .ckr.done").count() == 1 and pg.locator("#ctodo .ckr .nm b").all_inner_texts()[-1] == "서류 내기")
    c(pg, f'#ctodo [data-ckt="{kid}"]', 300)
    ok("K 다시 누르면 취소", "done" not in [x for x in st(pg)["ck"] if x["id"] == kid][0])
    c(pg, f'#ctodo [data-ckt="{kid}"]', 300)
    c(pg, '[data-calv="m"]', 700)
    ok("K 월 보기: 13일 칸에 서류 내기(다 함 · 줄 그음) · 10일 칸에 택배 반품", "서류 내기" in pg.locator('[data-cday="2026-12-13"]').inner_text() and pg.locator('[data-cday="2026-12-13"] .el.ckel.done').count() == 1 and pg.locator('[data-cday="2026-12-10"] .el.ckel').count() == 1)
    c(pg, '[data-cday="2026-12-10"]', 300)
    c(pg, "#caladd", 400)
    ok("K 날짜를 누르면 그날 할 일 줄 · 지난 날엔 + 에 할 일 없음", "택배 반품" in t(pg, ".dayl") and pg.locator('#shc [data-addk="k"]').count() == 0)
    pg.evaluate("closeSheet(true)"); pg.wait_for_timeout(200)
    c(pg, '[data-cday="2026-12-24"]', 300)
    c(pg, "#caladd", 400); c(pg, '#shc [data-addk="k"]', 300)
    ok("K 앞날을 고르고 + → 할 일: 그 날짜로", pg.input_value("#ckd") == "2026-12-24")
    pg.fill("#ckt", "케이크 예약"); c(pg, "#cksave", 400)
    ok("K 24일 칸에 바로", "케이크 예약" in pg.locator('[data-cday="2026-12-24"]').inner_text() and "케이크 예약" in t(pg, ".dayl"))
    c(pg, '.dayl .ckr .nm', 400)
    ok("K 줄을 누르면 고치기 창 (다 했어요 스위치 · 지우기)", pg.input_value("#ckt") == "케이크 예약" and pg.locator("#ckdone").count() == 1 and pg.locator("#ckdel").count() == 1)
    pg.fill("#ckt", "케이크 찾기"); pg.fill("#ckd", "2026-12-23"); c(pg, "#ckdone"); c(pg, "#cksave", 400)
    x = [y for y in st(pg)["ck"] if y["t"] == "케이크 찾기"]
    ok("K 고치기: 이름 · 날짜 · 다 했어요", len(x) == 1 and x[0]["d"] == "2026-12-23" and x[0].get("done") == "2026-12-12", x)
    c(pg, '[data-calv="l"]', 500)
    ok("K 목록 보기: 앞으로의 안 한 할 일 (여권 갱신 · 다 한 케이크는 빠짐)", "여권 갱신" in t(pg, "#calv") and "케이크 찾기" not in t(pg, "#calv"))
    pg.evaluate("openSheet('find')"); pg.wait_for_timeout(200); pg.fill("#fq", "여권"); pg.wait_for_timeout(200)
    ok("K 찾기에서도 할 일", "여권 갱신" in t(pg, "#fres") and "할 일" in t(pg, "#fres"))
    pg.evaluate("closeSheet(true)")
    pg.evaluate("openSheet('ck:k9')"); pg.wait_for_timeout(300); c(pg, "#ckdel", 200)
    ok("K 지우기 전에 묻기", "여권 갱신" in t(pg, "#modal"))
    mok(pg, 300)
    ok("K 지우기", not any(y["id"] == "k9" for y in st(pg)["ck"]))
    boot(pg, at(2026, 12, 13, 9, 0), keep=True)
    tab(pg, "cal")
    rows = pg.locator("#ctodo .ckr .nm b").all_inner_texts()
    ok("K 다음 날: 어제 다 한 것은 '할 일'에서 빠짐 (택배 반품만)", rows == ["택배 반품"], rows)
    c(pg, '#ctodo [data-ckt="k0"]', 300); boot(pg, at(2026, 12, 14, 9, 0), keep=True)
    tab(pg, "cal")
    ok("K 모두 다 하면 '할 일' 칸이 사라짐", t(pg, "#ctodo") == "")
    ok("K 넘침 없음", over(pg) <= 0)

# ───────────── 8.3: 코치 치우침 막기 · 러닝 수업 · 브리핑 ─────────────
def wkruns(mon, n, km=5, mn=30, hr=140, fl=3):
    """월요일부터 n번 (월 · 수 · 금 · 토 · 일 · 화 순서)"""
    off = [0, 2, 4, 5, 6, 1][:n]
    return [((datetime.fromisoformat(mon) + timedelta(days=o)).date().isoformat(), km, mn, hr, fl) for o in off]


def learn(pg):
    S = cstore([("2026-12-10", 5, 30, 140, 2), ("2026-12-12", 6.2, 38, 142, 3), ("2026-12-14", 5, 31, 141, 2)])
    S["coach"]["lsn"] = {"zz": "2026-12-01", "a1": "bad", "a2": "2026-12-01"}
    boot(pg, at(2026, 12, 16, 9, 0), S)
    ok("L 저장된 수업 기록 정리 (모르는 강 · 날짜가 아닌 값은 지움)", st(pg)["coach"]["lsn"] == {"a2": "2026-12-01"}, st(pg)["coach"]["lsn"])
    pg.evaluate("pushTp('run')"); pg.wait_for_timeout(250)
    c(pg, '#tpb [data-rtab="l"]', 300)
    v = t(pg, "#tpb")
    ok("L 수업 탭: 5단원 22강 · 1 / 22강 마침 · '이어서 · 1-1 목표와 페이스'", pg.locator("#tpb .lsr").count() == 22 and all(f"{i}단원" in v for i in (1, 2, 3, 4, 5)) and "근력 기초" in v and "1 / 22강 마침" in v and "이어서 · 1-1 목표와 페이스" in v, v[:300])
    ok("L 단원 이름: 시작 전에 · 훈련의 종류 · 한 주 짜기 · 몸 지키기 · 마친 강은 ✓", all(x in v for x in ("시작 전에", "훈련의 종류", "한 주 짜기", "몸 지키기")) and pg.locator("#tpb .lsr.done").count() == 1)
    ok("L 수업 제목에 러닝 용어: 이지런 · 롱런 · 템포런 · 인터벌 · 80/20 · 워밍업과 쿨다운 · 테이퍼링 · 실전 한 주 짜기", all(x in v for x in ("이지런 (존2 러닝)", "롱런 · LSD", "템포런 (역치 훈련)", "인터벌 (VO2max 훈련)", "80/20 원칙", "워밍업과 쿨다운", "통증 신호와 흔한 러닝 부상", "테이퍼링과 대회 전략", "실전 · 내 한 주 짜기", "마일리지 늘리기와 회복 주")), v[:600])
    L = pg.evaluate("LESSONS.map(x=>({id:x.id,n:x.q[1].length,c:x.q[2],b:x.b.map(y=>y[0]),txt:[x.t,x.k,...x.b.map(y=>y[1]),x.q[0],...x.q[1],x.q[3]].join(' ')}))")
    ok("L 22강 모두: 무엇 · 왜 · 이렇게 · 확인 문제 보기 3개 · 정답 범위 안 · 아이디 겹침 없음", len(L) == 22 and all(x["b"] == ["무엇", "왜", "이렇게"] and x["n"] == 3 and 0 <= x["c"] < 3 for x in L) and len({x["id"] for x in L}) == 22)
    eng = [(x["id"], w) for x in L for w in re.findall(r"[A-Za-z]+", x["txt"]) if w not in ("LSD", "km", "kg", "g", "VO", "max", "RM")]
    ok("L 수업 글에 영어 없음 (LSD · VO2max · 1RM · km · kg · g 빼고)", not eng, eng[:6])
    ok("L 정답이 늘 같은 자리가 아님", len({x["c"] for x in L}) >= 3, [x["c"] for x in L])
    c(pg, '#tpb [data-open="ls:a1"]', 500)
    ok("L 1-1 열기: 핵심 한 줄 · 무엇 · 왜 · 이렇게 · 확인 문제", "목표가 있어야" in t(pg, "#shc .lkk") and pg.locator("#shc .lsec").count() == 3 and pg.locator("#shc .lqo button").count() == 3 and "1-1 목표와 페이스" in t(pg, "#shh h1"))
    c(pg, '#shc [data-lq="a1|0"]', 300)
    ok("L 틀리면: 빨간 표시 · '다시 읽고 골라 봐요' · 마친 것 아님", "no" in (pg.get_attribute('#shc [data-lq="a1|0"]', "class") or "") and "다시 읽고" in t(pg, "#shc .lqa") and "a1" not in st(pg)["coach"]["lsn"])
    c(pg, '#shc [data-lq="a1|1"]', 400)
    ok("L 맞히면: 초록 · 해설 · 마친 날 저장 · 알림 '2강째 마쳤어요' · 다음 수업 단추", "ok" in (pg.get_attribute('#shc [data-lq="a1|1"]', "class") or "") and "맞았어요" in t(pg, "#shc .lqa") and st(pg)["coach"]["lsn"].get("a1") == "2026-12-16" and "2강째 마쳤어요" in t(pg, "#toasts") and "다음 수업 · 1-2 심박 존" in t(pg, "#shc"))
    n0 = pg.evaluate("SHEET.length")
    c(pg, '#shc [data-ls="a2"]', 400)
    ok("L 다음 수업 → 같은 창에서 1-2 · 이미 마친 수업이면 답이 보임 · 마친 날", "1-2 심박 존" in t(pg, "#shh h1") and pg.evaluate("SHEET.length") == n0 and "맞았어요" in t(pg, "#shc") and "12월 1일에 마친 수업" in t(pg, "#shc"))
    ok("L 내 숫자: 나이(21살)로 계산한 다섯 구간 · 최대 심박 193", "내 숫자" in t(pg, "#shc .lmy") and "97–115" in t(pg, "#shc .lmy") and "193" in t(pg, "#shc .lmy"), t(pg, "#shc .lmy"))
    ok("L 수업 창 넘침 없음", over(pg) <= 0)
    pg.evaluate("closeSheet(true)"); pg.wait_for_timeout(300)
    ok("L 수업 목록 진도 2 / 22", "2 / 22강 마침" in t(pg, "#tpb") and "이어서 · 1-3 토크 테스트와 체감 강도" in t(pg, "#tpb"))
    pg.evaluate("openSheet('ls:b2',false)"); pg.wait_for_timeout(300)
    ok("L LSD 내 숫자: 최근 4주 가장 긴 6.2km → 다음 6.8km 안쪽", "6.2km" in t(pg, "#shc .lmy") and "6.8km 안쪽" in t(pg, "#shc .lmy"), t(pg, "#shc .lmy"))
    pg.evaluate("openSheet('ls:d4',false)"); pg.wait_for_timeout(300)
    ok("L 날씨 수업: 날씨를 켜지 않았으면 켜라는 안내", "날씨를 켜 두면" in t(pg, "#shc"))
    pg.evaluate("(()=>{wxSet({on:1,lat:37.5,lon:127,at:Date.now(),d:TODAY,t:28,code:0});openSheet('ls:d4',false)})()"); pg.wait_for_timeout(300)
    ok("L 날씨 수업 내 숫자: 지금 28° · 더운 날 안내", "28°" in t(pg, "#shc .lmy") and "더운 날" in t(pg, "#shc .lmy"), t(pg, "#shc .lmy"))
    pg.evaluate("closeSheet(true)")
    pg.evaluate("commit(s=>{s.coach.lsn={};LESSONS.forEach(x=>s.coach.lsn[x.id]=TODAY)})"); pg.wait_for_timeout(200)
    ok("L 모두 마치면 '모든 수업을 마쳤어요' · 막대 초록", "모든 수업을 마쳤어요" in t(pg, "#tpb") and pg.locator("#tpb .lpr .gb b.ok").count() == 1)
    # 8.7.2 러닝 용어
    c(pg, '#tpb [data-rtab="l"]', 300)
    ok("L 수업 목록 끝에 '러닝 용어 사전' 줄 (개수 표시)", "러닝 용어 사전" in t(pg, "#tpb") and pg.evaluate("TERMS.length") >= 35, t(pg, "#tpb")[-200:])
    c(pg, '#tpb [data-open="terms"]', 400)
    v = t(pg, "#shc")
    ok("L 용어 사전: 러너가 많이 쓰는 말 (워밍업 · 쿨다운 · 이지런 · 롱런 · 마일리지 · 하드-이지 · 테이퍼링 · VO2max …)", all(x in v for x in ("워밍업 · 쿨다운", "이지런", "롱런", "템포런", "마일리지", "하드-이지", "테이퍼링", "VO2max", "케이던스", "신스플린트", "젖산 역치", "카보로딩")) and "크루즈" not in v and "양극화" not in v, v[:300])
    ok("L 용어 사전: 가나다 순 · 모든 용어가 있는 수업을 가리킴", pg.evaluate("TERMS.every(x=>lsOf(x[2]))") and pg.evaluate("TERMS.map(x=>x[0]).join('|')") == pg.evaluate("TERMS.map(x=>x[0]).slice().sort((a,b)=>a.localeCompare(b,'ko')).join('|')"))
    ok("L 용어 사전 넘침 없음", over(pg) <= 0)
    c(pg, '#shc [data-open="ls:a4"]', 400)
    ok("L 용어 누르면 그 수업 (1-4 워밍업과 쿨다운) · '이 수업의 용어' 상자", "1-4 워밍업과 쿨다운" in t(pg, "#shh h1") and "이 수업의 용어" in t(pg, "#shc .lterm") and "정적 스트레칭" in t(pg, "#shc .lterm"), t(pg, "#shh h1"))
    pg.evaluate("closeSheet(true)"); pg.wait_for_timeout(300)
    pg.evaluate("openSheet('ls:c5',false)"); pg.wait_for_timeout(300)
    ok("W 실전 수업: 기본은 주 3번 예시(화 이지런 · 목 템포런 · 토 롱런) · 원칙에 맞음", pg.locator("#shc .wpg button").all_inner_texts() == ["월\n쉬기", "화\n이지런", "수\n쉬기", "목\n템포런", "금\n쉬기", "토\n롱런", "일\n쉬기"] and "원칙에 맞는 한 주예요" in t(pg, "#shc .wpv"), pg.locator("#shc .wpg button").all_inner_texts())
    c(pg, '#shc [data-wpd="4"]', 200); c(pg, '#shc [data-wpd="4"]', 200); c(pg, '#shc [data-wpd="4"]', 200)
    ok("W 금요일을 세 번 눌러 템포런 → 목·금 힘든 날 2번 + 붙음 + 금·토 붙음 · 저장", st(pg)["coach"]["wp"][4] == "tempo" and "힘든 날이 2번이에요" in t(pg, "#shc .wpc") and "목 템포런 → 금 템포런: 붙어 있어요" in t(pg, "#shc .wpc") and "3가지를 고쳐 봐요" in t(pg, "#shc .wpv") and "쉬운 강도가 약 71%" in t(pg, "#shc .wpc"), t(pg, "#shc .wp"))
    pg.evaluate("commit(s=>{s.coach.wp=['tempo','int','easy','tempo','int','long','long']})"); pg.evaluate("renderSheet()"); pg.wait_for_timeout(200)
    v = t(pg, "#shc .wpc")
    ok("W 엉망인 주: 쉬는 날 없음 · 롱런 2번 · 힘든 날 4번 · 붙음 · 쉬운 강도 낮음", all(x in v for x in ("쉬는 날이 없어요", "롱런이 2번이에요", "힘든 날이 4번이에요", "붙어 있어요", "쉬운 강도가 약")), v)
    c(pg, '#shc [data-wpx="1"]', 300)
    ok("W '주 3번 예시로 채우기' → 다시 원칙에 맞음", st(pg)["coach"]["wp"] == ["rest", "easy", "rest", "tempo", "rest", "long", "rest"] and "원칙에 맞는 한 주예요" in t(pg, "#shc .wpv"))
    ok("W 실전 수업 창 넘침 없음", over(pg) <= 0)
    S2 = st(pg); S2["coach"]["wp"] = ["x"] * 7
    boot(pg, at(2026, 12, 16, 9, 0), S2)
    ok("W 망가진 계획 값은 불러올 때 지움", "wp" not in st(pg)["coach"])
    pg.evaluate("pushTp('run');RTAB='l';render()"); pg.wait_for_timeout(250)
    allt = pg.evaluate("LESSONS.map(x=>[x.t,x.k,...x.b.map(y=>y[1])].join(' ')).join(' ')")
    ok("L 수업 본문에 표준 러닝 용어", all(x in allt for x in ("워밍업", "쿨다운", "동적 스트레칭", "정적 스트레칭", "이지런", "롱런", "템포런", "젖산 역치", "최대 산소 섭취량", "테이퍼링", "카보로딩", "케이던스", "오버스트라이드", "회복 주", "초과 회복", "심박 드리프트", "신스플린트", "족저근막염", "전해질", "네거티브 스플릿", "마일리지", "하드-이지", "베이스")))


def gl_runs(start="2026-11-03", end="2026-12-15", hr_old=128, hr_new=120, extra=None, skip_after=None):
    """화 · 목 이지런 5km 30분, 토 롱런 8km 50분. 최근 4주(11/19~)는 hr_new"""
    from datetime import date as D, timedelta as TD
    d, e = D.fromisoformat(start), D.fromisoformat(end)
    runs, log = [], {}
    while d <= e:
        ds = d.isoformat()
        if skip_after and ds > skip_after:
            break
        hr = hr_new if ds >= "2026-11-19" else hr_old
        if d.weekday() in (1, 3):
            runs.append((ds, 5, 30, hr, 2)); log[ds] = {"a": "ok", "k": "easy"}
        elif d.weekday() == 5:
            runs.append((ds, 8, 50, hr, 2)); log[ds] = {"a": "ok", "k": "long"}
        d += TD(days=1)
    for r in extra or []:
        runs.append(r); log[r[0]] = {"a": "ok", "k": "easy"}
    runs.sort(key=lambda x: x[0])
    return runs, log


def glancesec(pg):
    G = lambda: pg.evaluate("(()=>{const p=tpOf('run');return runSignals(p,xlOf(p.id)).map(g=>({id:g.id,s:g.s,v:g.v,d:g.d,r:g.r}))})()")
    # A. 고르게 잘 쌓는 6주
    r, lg = gl_runs()
    boot(pg, at(2026, 12, 16, 9, 0), cstore(r, lg))
    pg.evaluate("pushTp('run');RTAB='s';render()"); pg.wait_for_timeout(300)
    g = G()
    ok("G 모두 괜찮으면 신호는 접어 두고 한마디와 실력의 선만", pg.locator("#tpb .sg").count() == 0 and pg.locator("#tpb .gl svg.gwc").count() == 1 and "같은 심박으로" in t(pg, "#tpb .gwo") and "더 멀리 가요" in t(pg, "#tpb .gwo"), t(pg, "#tpb .gl"))
    det(pg)
    ok("G 자세히 안의 세 신호: 강도 나눔 · 양 늘리기 · 체력 (이 순서)", [x["id"] for x in g] == ["mix", "load", "fit"] and pg.locator("#tpb .dtb .sg").count() == 3, g)
    ok("G 고른 6주: 쉬운 강도 100% 초록 · 7일 ÷ 4주 평균 1배 초록 · 같은 심박에서 7% 더 멀리 초록", g[0]["s"] == "g" and "100%" in g[0]["v"] and g[1]["s"] == "g" and abs(g[1]["r"] - 1) < .01 and g[2]["s"] == "g" and "7% 더 멀리" in g[2]["v"], g)
    v = t(pg, "#tpb .gl")
    ok("G 판정: '잘 쌓고 있어요' 초록 · 할 일 한 줄", "잘 쌓고 있어요" in t(pg, "#tpb .glh b") and "s-g" in (pg.get_attribute("#tpb .glh", "class") or "") and "같은 심박에서 7% 더 멀리 가요" in t(pg, "#tpb .glh p"), v[:200])
    ok("G 신호마다 '왜요?' → 수업 (80/20 · 마일리지 · 이지런)", [pg.get_attribute(f"#tpb .sg:nth-child({i}) .qb", "data-open") for i in (1, 2, 3)] == ["ls:c1", "ls:c2", "ls:b1"])
    c(pg, "#tpb .sg:nth-child(2) .qb", 400)
    ok("G '왜요?' 누르면 3-2 마일리지 늘리기 수업", "마일리지 늘리기" in t(pg, "#shh h1"))
    pg.evaluate("closeSheet(true)"); pg.wait_for_timeout(250)
    pg.evaluate("DETX=false;render()"); pg.wait_for_timeout(250)
    order = pg.evaluate("[...document.querySelectorAll('#tpb > *')].map(e=>e.className||e.id).join('|')")
    ok("G 차례: 해설 → 한마디와 실력의 선 → 자세히(접힘) → 기록 표 → 고치기 링크", order.index("talk") < order.index("gl") < order.index("ql") < order.index("tbl") < order.index("tfoot") and pg.locator("#tpb .dtb, #tpb .brf, #tpb .chart, #tpb .lastc").count() == 0, order)
    det(pg)
    order = pg.evaluate("[...document.querySelectorAll('#tpb .dtb > *')].map(e=>e.className||e.id).join('|')")
    ok("G 자세히 안의 차례: 신호 → 주간 거리 → 최근 → 4주 비교", order.index("sgs") < order.index("wkc2") < order.index("lastc") < order.index("brf") and pg.locator("#tpb .wkc2").count() == 1, order)
    ok("G 주간 거리: 막대마다 숫자 · 이번 주 1번 · 5km", pg.locator("#tpb .wkc2 .bar").count() >= 6 and pg.evaluate(GLY, "#tpb .wkc2 svg")["nn"] == [] and "이번 주 1번 · 5km" in t(pg, "#tpb .wkc2"), t(pg, "#tpb .wkc2"))
    ok("G 최근: 같은 종류(이지런)끼리 견줌", "최근 · 이지런" in t(pg, "#tpb .lastc") and "그 전 이지런 10번 평균과 비교해요" in t(pg, "#tpb .lastc"), t(pg, "#tpb .lastc")[-80:])
    pg.evaluate("DETX=false;render()"); pg.wait_for_timeout(200)
    ok("G 기록 표는 3줄 먼저 · 더 보기", pg.locator("#tpb .tbl .tr:not(.th)").count() == 3 and pg.locator("#xrmore").count() == 1)
    c(pg, "#xrmore", 300)
    ok("G 더 보기 → 10줄", pg.locator("#tpb .tbl .tr:not(.th)").count() == 10 and pg.locator("#xrmore").count() == 1)
    c(pg, "#xrmore", 300)
    ok("G 더 보기 → 모두 (19줄)", pg.locator("#tpb .tbl .tr:not(.th)").count() == 19)
    c(pg, "#dtx", 300)
    v = t(pg, "#tpb .dtb")
    ok("G 자세히 펼침: 4주 비교 · 나아진 정도 · 흐름 · 최고 기록 · 붉은 경고는 한눈에로 옮겨 없음", all(x in v for x in ("4주 비교", "나아진 정도", "변화", "최고 기록")) and pg.locator("#tpb .dtb .bwarn").count() == 0 and pg.get_attribute("#dtx", "aria-expanded") == "true", v[:200])
    c(pg, "#dtx", 300)
    ok("G 다시 누르면 접힘", pg.locator("#tpb .dtb").count() == 0)
    c(pg, "#dtx", 200); pg.evaluate("pushTp('run')"); pg.wait_for_timeout(250)
    ok("G 종목에 다시 들어오면 접힌 채", pg.locator("#tpb .dtb").count() == 0)
    ok("G 넘침 없음", over(pg) <= 0)
    # B. 한 번에 확 늘림: 12/15 12km (최근 30일 가장 긴 8km의 1.5배)
    r, lg = gl_runs(extra=[("2026-12-15", 12, 75, 120, 3)])
    r = [x for x in r if not (x[0] == "2026-12-15" and x[1] == 5)]
    boot(pg, at(2026, 12, 16, 9, 0), cstore(r, lg))
    pg.evaluate("pushTp('run');RTAB='s';render()"); pg.wait_for_timeout(300)
    g = G()
    ok("G 한 번에 50% 늘림 → 양 늘리기 빨강 · '12월 15일 12km는 최근 30일 가장 긴 8km보다 50% 길었어요'", g[1]["s"] == "b" and "12월 15일 12km는 최근 30일 가장 긴 8km보다 50% 길었어요" in g[1]["d"], g[1])
    ok("G 판정: '이번 주는 양을 줄여요' 빨강", "이번 주는 양을 줄여요" in t(pg, "#tpb .glh b") and "s-b" in (pg.get_attribute("#tpb .glh", "class") or ""))
    # C. 이지런이 모두 존3 (심박 145)
    r, lg = gl_runs(hr_old=145, hr_new=145)
    boot(pg, at(2026, 12, 16, 9, 0), cstore(r, lg))
    pg.evaluate("pushTp('run');RTAB='s';render()"); pg.wait_for_timeout(300)
    g = G()
    ok("G 쉬운 날 심박이 존3 → 강도 나눔 0% 빨강 · 존2(116–134)로 늦추라고", g[0]["s"] == "b" and "0%" in g[0]["v"] and "존2(116–134)" in g[0]["d"], g[0])
    ok("G 판정: '쉬운 날을 더 천천히 뛰어요' · 134 아래로", "쉬운 날을 더 천천히 뛰어요" in t(pg, "#tpb .glh b") and "134 아래로" in t(pg, "#tpb .glh p"))
    ok("G 체력은 그대로 (회색)", g[2]["s"] == "n" and g[2]["v"] == "그대로", g[2])
    # D. 최근 7일 쉼
    r, lg = gl_runs(skip_after="2026-12-08")
    boot(pg, at(2026, 12, 16, 9, 0), cstore(r, lg))
    pg.evaluate("pushTp('run');RTAB='s';render()"); pg.wait_for_timeout(300)
    g = G()
    ok("G 최근 7일 안 뜀 → 양 늘리기 회색 '쉬어 가는 주' · 판정도", g[1]["s"] == "n" and "쉬어 가는 주예요" in g[1]["d"] and "쉬어 가는 주예요" in t(pg, "#tpb .glh b"), g[1])
    # E. 시작한 지 2주
    r, lg = gl_runs(start="2026-12-01")
    boot(pg, at(2026, 12, 16, 9, 0), cstore(r, lg))
    pg.evaluate("pushTp('run');RTAB='s';render()"); pg.wait_for_timeout(300)
    g = G()
    ok("G 2주차: 양 늘리기 · 체력은 회색 안내 (5주 · 4주씩 쌓이면) · 판정은 아낌(시작한 지 n일째 · 3주가 되면)", g[1]["s"] == "n" and "5주가 쌓이면" in g[1]["d"] and g[2]["s"] == "n" and "4주씩 쌓이면" in g[2]["d"] and "시작한 지" in t(pg, "#tpb .glh b") and "3주가 되면" in t(pg, "#tpb .glh"), g)
    # F. 심박 없이
    r, lg = gl_runs()
    r = [(d, km, mn, None, fl) for d, km, mn, hr, fl in r]
    boot(pg, at(2026, 12, 16, 9, 0), cstore(r, lg))
    pg.evaluate("pushTp('run');RTAB='s';render()"); pg.wait_for_timeout(300)
    g = G()
    ok("G 심박이 없으면: 강도는 종류로 세고 알림 · 체력은 이지런 페이스로", "심박이 없어 달리기 종류로 셌어요" in g[0]["d"] and "심박을 남기면" in g[2]["d"], g)
    # G2. 마지막이 롱런이면 롱런끼리
    r, lg = gl_runs(end="2026-12-12")
    boot(pg, at(2026, 12, 16, 9, 0), cstore(r, lg))
    pg.evaluate("pushTp('run');RTAB='s';render()"); pg.wait_for_timeout(300)
    det(pg)
    ok("G 마지막이 롱런 → '최근 · 롱런' · 그 전 롱런과 견줌", "최근 · 롱런" in t(pg, "#tpb .lastc") and "그 전 롱런" in t(pg, "#tpb .lastc"))
    # H. 다른 종목 (팔굽혀펴기): 꾸준함 · 진도
    S = cstore([])
    S["tp"].append({"id": "pu", "k": "pu", "n": "팔굽혀펴기", "c": 1, "m": ["reps", "sets"]})
    from datetime import date as D, timedelta as TD
    xs, d, i = [], D(2026, 10, 20), 0
    while d <= D(2026, 12, 15):
        if d.weekday() in (0, 3):
            rp = 15 if d.isoformat() < "2026-11-19" else 18
            xs.append({"id": f"u{i}", "d": d.isoformat(), "s": [{"r": rp}, {"r": rp - 2}, {"r": rp - 4}], "v": {"reps": rp, "sets": 3, "tr": 3 * rp - 6}, "at": str(i)}); i += 1
        d += TD(days=1)
    S["xl"]["pu"] = xs
    boot(pg, at(2026, 12, 16, 9, 0), S)
    pg.evaluate("pushTp('pu')"); pg.wait_for_timeout(300)
    ok("G 팔굽혀펴기 판정: '잘 늘고 있어요' · 실력의 선(한 세트 15회에서 18회로) · 자세히는 접힘", "잘 늘고 있어요" in t(pg, "#tpb .glh b") and "한 세트 15회에서 18회로 늘었어요" in t(pg, "#tpb .gwo") and pg.locator("#tpb .dtb").count() == 0, t(pg, "#tpb .gl"))
    det(pg)
    v = t(pg, "#tpb .glh") + t(pg, "#tpb .dtb .sgs")
    ok("G 팔굽혀펴기: 꾸준함(주 2번 · 초록) · 진도(최고 한 세트 횟수 18회 · 20% 높아졌어요)", pg.locator("#tpb .dtb .sg").count() == 3 and "꾸준함" in v and "주 2번" in v and "진도" in v and "18회" in v and "20% 높아졌어요" in v and "한 주 세트" in v and pg.locator("#tpb .sg.s-g").count() == 2 and "세트마다 조금씩 늘려 가요" in v, v)
    ok("G 팔굽혀펴기 자세히: 주간 총 횟수", "주간 총 횟수" in t(pg, "#tpb .wkc2"), t(pg, "#tpb .wkc2"))
    ok("G 팔굽혀펴기 넘침 없음", over(pg) <= 0)


def lifefix(pg):
    """8.10.1: 석 달 · 1년 · 3년 흉내에서 찾은 것"""
    # 1) 강도 나눔: 템포런은 힘든 부분만, 쉬운 날 평균 심박이 존2 위끝+2까지는 쉬운 강도
    r, lg = gl_runs()
    for d in [x[0] for x in r if x[0] >= "2026-11-19"]:
        if d in lg and lg[d]["k"] == "easy" and d.endswith(("1", "5", "9")): lg[d] = {"a": "ok", "k": "tempo"}
    r = [(d, km, (40 if lg.get(d, {}).get("k") == "tempo" else mn), (136 if lg.get(d, {}).get("k") != "tempo" else 155), fl) for d, km, mn, hr, fl in r]
    boot(pg, at(2026, 12, 16, 9, 0), cstore(r, lg))
    g = pg.evaluate("(()=>{const p=tpOf('run');return runSignals(p,xlOf(p.id)).map(g=>({id:g.id,s:g.s,v:g.v,pc:g.pc}))})()")
    ok("L1 쉬운 날 평균 136(존2 위끝 134 + 2) · 템포런 40분 중 25분만 힘듦 → 강도 나눔 초록", g[0]["s"] == "g" and g[0]["pc"] >= 75, g[0])
    ok("L1 136은 '넘었다'고 하지 않음 · 137부터", pg.evaluate("[zOver(zones(),136),zOver(zones(),137)]") == [False, True])
    hm = pg.evaluate("(()=>{const st=cSt(),Z=zones(),f=(k,m,h)=>{const d='2026-01-'+String(10+(f.n++));S.coach.log[d]={a:'ok',k};return Math.round(hardOf(st,{id:'z'+d,d,v:{min:m,hr:h}},Z)*10)/10};f.n=0;const r=[f('tempo',40),f('tempo',14),f('int',40),f('race',50),f('easy',40,140)];S=load();return r})()")
    ok("L1 힘든 시간 계산(계획에 적어 둔 날): 템포 40분 → 25 · 짧게 끝낸 템포 14분 → 7(예전엔 0) · 인터벌 40분 → 15 · 대회 → 모두 · 쉬운 날 140 → 절반", hm == [25, 7, 15, 50, 20], hm)
    # 2) 갓 시작한 3주는 한 번 거리 급증을 보지 않는다
    r, lg = gl_runs(start="2026-12-02")
    boot(pg, at(2026, 12, 16, 9, 0), cstore(r, lg))
    g = pg.evaluate("(()=>{const p=tpOf('run');return runSignals(p,xlOf(p.id))[1]})()")
    ok("L2 시작 2주: 롱런 8km가 첫 5km보다 길어도 '급증' 빨강이 아님", g["s"] == "n", g)
    # 3) 시험 주처럼 잠깐 줄였다 평소로 돌아오면 경고 없음 (기준 = 최근 8주 가장 많은 주의 80%)
    r, lg = gl_runs(start="2026-10-06")
    r = [x for x in r if not ("2026-11-23" <= x[0] <= "2026-12-06")]
    boot(pg, at(2026, 12, 16, 9, 0), cstore(r, lg))
    g = pg.evaluate("(()=>{const p=tpOf('run');return runSignals(p,xlOf(p.id))[1]})()")
    ok("L3 2주 쉬었다 평소 양(18km)으로 돌아옴 → 양 늘리기 빨강 아님", g["s"] in ("g", "w"), g)
    # 4) 해설의 양 주의: 최근 7일이 평소 한 주의 1.5배를 넘으면 그 기록 해설에 한 줄
    r, lg = gl_runs(start="2026-10-06", end="2026-12-11")
    r += [("2026-12-12", 10, 60, 125, 2), ("2026-12-13", 10, 60, 125, 2), ("2026-12-14", 8, 50, 125, 2)]
    boot(pg, at(2026, 12, 17, 9, 0), cstore(r, lg))
    T0 = pg.evaluate("talkOf(tpOf('run'),xlOf('run').pop())")
    ok("L4 최근 7일이 평소의 1.5배 넘음 → 해설에 '며칠은 가볍게' 한 줄 (처방은 없음)", "1.5배" in (T0.get("w") or "") and "가볍게" in T0["w"], T0)
    T0b = pg.evaluate("talkOf(tpOf('run'),xlOf('run').find(e=>e.d==='2026-11-20')||xlOf('run')[10])")
    ok("L4 평소 같은 날엔 양 주의 없음", "1.5배" not in (T0b.get("w") or ""), T0b)
    # 7) 오타 막기
    boot(pg, at(2026, 12, 16, 9, 0), cstore(r, lg))
    pg.evaluate("pushTp('run')"); pg.wait_for_timeout(300)
    pg.evaluate("openSheet('xr:run|new')"); pg.wait_for_timeout(400)
    pg.fill('#xrf [data-xm="km"]', "52"); pg.fill("#xrmn", "30"); c(pg, "#xrsave", 400)
    ok("L7 52km → 먼저 그 칸 아래에서 알려 주고 5.2로 고칠 값을 내밈 · 아직 안 남김", "5.2로" in t(pg, "#xodd") and pg.locator("#modal").is_hidden() and len(st(pg)["xl"]["run"]) == len(r), t(pg, "#xodd"))
    pg.wait_for_timeout(700); c(pg, "#xrsave", 400)
    ok("L7 52km를 30분에 → '이 기록이 맞나요?' · 아직 안 남김", "이 기록이 맞나요?" in t(pg, "#modal") and len(st(pg)["xl"]["run"]) == len(r), t(pg, "#modal")[:100])
    c(pg, "#mno", 300)
    pg.fill('#xrf [data-xm="km"]', "5.2"); c(pg, "#xrsave", 400)
    ok("L7 고쳐서 5.2km → 그냥 남김", len(st(pg)["xl"]["run"]) == len(r) + 1 and st(pg)["xl"]["run"][-1]["v"]["km"] == 5.2)
    # 8) 근력: 같은 날 같은 부위 다른 종목은 막지 않고, 어제 했으면 쉬기
    S2 = cstore([])
    S2["tp"] += [{"id": "b", "k": "bench", "n": "벤치프레스", "c": 5, "m": ["kg", "reps", "sets", "vol", "e1rm", "tr"]}, {"id": "pu", "k": "pu", "n": "팔굽혀펴기", "c": 3, "m": ["reps", "sets", "tr"]}]
    S2["xl"]["b"] = [{"id": "b1", "d": "2026-12-16", "s": [{"kg": 60, "r": 10}] * 3, "v": {"kg": 60, "reps": 10, "sets": 3}, "at": "1"}]
    S2["xl"]["pu"] = [{"id": "p1", "d": "2026-12-12", "s": [{"r": 20}] * 3, "v": {"reps": 20, "sets": 3}, "at": "1"}]
    boot(pg, at(2026, 12, 16, 9, 0), S2)
    pg.evaluate("commit(s=>{s.tp.push({id:'o',k:'ohp',n:'숄더프레스',c:5,m:['kg','reps','sets','vol','e1rm','tr']});s.xl.o=[{id:'o1',d:'2026-12-17',s:[{kg:30,r:10}],v:{kg:30,reps:10,sets:1},at:'2'}];s.xl.pu.push({id:'p2',d:'2026-12-17',s:[{r:22}],v:{reps:22,sets:1},at:'3'})})")
    boot(pg, at(2026, 12, 17, 20, 0), keep=True)
    w1 = pg.evaluate("talkOf(tpOf('o'),xlOf('o').pop()).w"); w2 = pg.evaluate("talkOf(tpOf('pu'),xlOf('pu').pop()).w")
    ok("L8 어제 벤치(무게) → 오늘 숄더프레스 해설에 48시간 한 줄 · 맨몸 팔굽혀펴기는 잔소리 없음", "48시간" in (w1 or "") and "벤치프레스" in w1 and not w2, [w1, w2])


def talksec(pg):
    """9.0 해설가: 날마다 할 일을 정하지 않고, 기록을 남긴 뒤에만 근거와 함께 한마디"""
    r, lg = gl_runs(start="2026-10-06", end="2026-12-13")
    S0 = cstore(r, lg); S0["coach"]["plan"] = {"days": [True] * 7, "same": True, "str": True, "at": "2026-12-01", "g": "run", "sx": 2, "sp": "F"}
    S0["tp"].append({"id": "b", "k": "bench", "n": "벤치프레스", "c": 5, "m": ["kg", "reps", "sets", "vol", "e1rm", "tr"]})
    S0["xl"]["b"] = [{"id": "b1", "d": "2026-12-09", "s": [{"kg": 60, "r": 12}] * 3, "v": {"kg": 60, "reps": 12, "sets": 3, "tr": 36, "vv": 2160, "e1": 84}, "at": "1"}]
    boot(pg, at(2026, 12, 16, 9, 0), S0); tab(pg, "rec")
    v = t(pg, "#v-rec")
    ok("T 예전 계획 값이 남아 있어도 오늘의 운동 · 상담 · 러닝 제안 카드 없음 · '코치' 글자 없음", pg.locator("#rbody .tdc, #rbody .pcta, #rbody .rhero, #rbody .cc").count() == 0 and "코치" not in v, v[:200])
    ok("T 운동 탭엔 해설 카드 없음", pg.locator("#rbody .talk").count() == 0)
    ok("T 아래 '운동' 탭에 재촉 점 없음 (사흘 안 뛰어도)", not pg.evaluate("document.querySelector('#nav [data-v=\"rec\"]').classList.contains('dot')"))
    pg.evaluate("pushTp('run')"); pg.wait_for_timeout(300)
    ok("T 러닝 화면: 탭은 통계 · 수업 · 통계 맨 위 해설(며칠 전 마지막 기록)", pg.locator("#tpb .pseg [data-rtab]").all_inner_texts() == ["통계", "수업"] and re.search(r"해설 · \d+일 전", t(pg, "#tpb .talk")), t(pg, "#tpb .talk"))
    pg.evaluate("openSheet('xr:run|new')"); pg.wait_for_timeout(400)
    ok("T 러닝 기록 창: 오늘 제안을 미리 채우지 않음", pg.input_value("#xrmn") == "" and pg.locator("#xrf .xpre").count() == 0)
    pg.fill('#xrf [data-xm="km"]', "5"); pg.fill("#xrmn", "30"); pg.fill('#xrf [data-xm="hr"]', "128"); c(pg, "#xrsave", 500)
    tt = say(pg)
    ok("T 남기면 친구가 민트로 바뀌어 쪽지로 한마디 (제목 · 근거 한 줄) · 예전 띠는 없음", "해설가 · 러닝" in tt and pg.locator("#pnt .tl").count() == 1 and pg.evaluate("PET.col") == "#6FEFC9" and pg.locator("#toasts .ttoast").count() == 0, tt)
    ok("T 러닝 통계 맨 위 해설도 방금 기록 (오늘)", "해설 · 오늘" in t(pg, "#tpb .talk"))
    pg.evaluate("clearTimeout(PET.ntm);petNoteOut()"); pg.wait_for_function("PET.col==='#FFCB52'&&$('#pnt').hidden", timeout=6000)
    ok("T 말이 끝나면 쪽지가 나가고 노랑으로 돌아옴", pg.evaluate("PET.col") == "#FFCB52" and pg.locator("#pnt").is_hidden())
    pg.evaluate("popTp()"); pg.wait_for_timeout(300)
    ok("T 운동 탭엔 여전히 해설 카드 없음 · 러닝 칸이 오늘 5km", pg.locator("#rbody .talk").count() == 0 and "5km" in t(pg, '#rbody [data-tp="run"] .tpv'), t(pg, '#rbody [data-tp="run"]'))
    c(pg, '#rbody [data-tp="run"]', 500)
    ok("T 러닝 칸을 누르면 그 종목 화면", pg.locator("#v-tp").is_visible() and "러닝" in t(pg, "#tpb h1"))
    # 근력: 처방 없이 해설이 팁을 준다
    pg.evaluate("pushTp('b')"); pg.wait_for_timeout(300)
    pg.evaluate("openSheet('xr:b|new')"); pg.wait_for_timeout(400)
    ok("T 근력 기록 창: '코치 제안' 없음 · '지난번 그대로 불러오기'는 있음", pg.locator("#xrf .xsug, #xrsug").count() == 0 and pg.locator("#xrlast").count() == 1)
    c(pg, "#xrlast", 200); c(pg, "#xrsave", 500)
    T1 = pg.evaluate("talkOf(tpOf('b'),xlOf('b').pop())")
    ok("T 60kg × 12 · 12 · 12 다시 → 해설: '모든 세트 12회 · 다음엔 62.5kg에 도전해 볼 만해요'", "62.5kg" in " ".join(T1["L"]) and "12회를 채웠어요" in " ".join(T1["L"]), T1)
    pg.evaluate("openSheet('tpe:b')"); pg.wait_for_timeout(300)
    ok("T 종목 고치기 창: '코치 제안' 스위치 없음", "코치 제안" not in t(pg, "#shc") and pg.locator("#shc [data-tpnc]").count() == 0)
    pg.evaluate("closeSheet(true)")
    # 심박 설정
    pg.evaluate("pushTp('run')"); pg.wait_for_timeout(300)
    c(pg, '#tpact [data-open="cs"]', 400)
    ok("T 러닝 오른쪽 위 = 심박 설정 (성향 · 주 횟수 없음)", "심박 설정" in t(pg, "#shh h1") and pg.locator("#shc [data-cst], #shc [data-cn]").count() == 0 and pg.locator("#csrhr").count() == 1)
    pg.fill("#csrhr", "55"); c(pg, "#cssave", 400)
    ok("T 안정시 심박 저장", st(pg)["coach"].get("rhr") == 55 and "심박 설정을 저장했어요" in t(pg, "#toasts"))
    # 수업 끄고 켜기
    pg.evaluate("openSheet('set')"); pg.wait_for_timeout(300)
    ok("T 설정에 '수업 보기' 스위치 (기본 켜짐)", pg.locator("#lsonsw").count() == 1 and pg.get_attribute("#lsonsw", "aria-checked") == "true")
    c(pg, "#lsonsw", 300)
    ok("T 수업 끄기 → 저장", st(pg)["cfg"].get("nolsn") is True and pg.get_attribute("#lsonsw", "aria-checked") == "false")
    pg.evaluate("closeSheet(true)"); pg.evaluate("RTAB='l'"); det(pg, 300)
    ok("T 수업을 끄면 종목 화면 탭이 사라지고 통계만 · ? 수업 단추도 없음", pg.locator("#tpb .pseg").count() == 0 and pg.locator("#tpb .qb").count() == 0 and pg.locator("#tpb .gl").count() == 1)
    pg.evaluate("openSheet('set')"); pg.wait_for_timeout(300); c(pg, "#lsonsw", 300); pg.evaluate("closeSheet(true)"); pg.wait_for_timeout(200)
    ok("T 다시 켜면 통계 · 수업 탭과 ? 단추", pg.locator("#tpb .pseg [data-rtab]").count() == 2 and pg.locator("#tpb .qb").count() >= 1 and "nolsn" not in st(pg)["cfg"])
    # 몸 기록은 평가하지 않음
    pg.evaluate("commit(s=>{s.tp.push({id:'w',k:'bw',n:'몸무게',c:8,m:['bw']});s.xl.w=[{id:'w1',d:'2026-12-01',v:{bw:72},at:'1'},{id:'w2',d:'2026-12-08',v:{bw:71.2},at:'1'},{id:'w3',d:'2026-12-16',v:{bw:70.1},at:'1'}]})")
    T2 = pg.evaluate("talkOf(tpOf('w'),xlOf('w').pop())")
    ok("T 몸무게 해설: 값과 4주 평균만 · 좋다 나쁘다 · 느낌표 없음", "70.1kg" in T2["h"] and "!" not in T2["h"] + " ".join(T2["L"]) and not T2["w"] and T2["mood"] == "ok", T2)
    pg.evaluate("localStorage.setItem('sys7',JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('sys7')),{cfg:{theme:'light',nolsn:'x'}})))"); boot(pg, at(2026, 12, 16, 9, 0), keep=True)
    ok("T 잘못된 수업 설정 값은 불러올 때 지움", pg.evaluate("!('nolsn' in S.cfg)") and pg.evaluate("lsOn()"))
    ok("T 넘침 없음", over(pg) <= 0)


def fix901(pg):
    """9.0.1 점검에서 찾은 것"""
    from sweep import store
    S = store("light"); S["rate"]["2026-12-10"] = {"g1": 0}; S["rate"]["2026-12-11"] = {"g1": "x", "zz": 2}; S["rate"]["bad"] = {"g1": 1}
    boot(pg, at(2026, 12, 16, 19, 30), S)
    pg.evaluate("openSheet('dd:g1')"); pg.wait_for_timeout(300)
    ok("Z1 잘못된 평가 값(0 · 글자 · 날짜 아님)이 있어도 그날 창이 열림 · 값은 불러올 때 지움", "정보처리" in t(pg, "#shp") and pg.evaluate("!('2026-12-10' in S.rate&&'g1' in S.rate['2026-12-10'])&&!('bad' in S.rate)"))
    pg.evaluate("closeSheet(true)")
    ok("Z2 도움말: 수업은 5단원 22강", "5단원 22강" in pg.evaluate("helpSheet()") and pg.evaluate("LESSONS.length") == 22)
    pg.evaluate("pushTp('legp')"); pg.wait_for_timeout(300)
    rows = pg.locator("#tpb .setr").all_inner_texts()
    ok("Z3 근력 기록 표: '최고' 표시는 그 값에 처음 닿은 한 줄만 · 줄 덧붙임에 세트 수 없음", sum(1 for r in rows if "최고" in r) <= 1 and all("3세트 ·" not in r for r in rows), [r.replace("\n", " ")[:50] for r in rows[:4]])
    T = pg.evaluate("talkOf(tpOf('legp'),xlOf('legp').pop())")
    ok("Z4 근력 해설: '깔끔하게' · '덜 들었어요' 같은 말 없음", not any(x in T["h"] + " ".join(T["L"]) for x in ("깔끔", "덜 들었", "덜 했")), T)
    pg.evaluate("popTp()"); pg.wait_for_timeout(200)
    tl = {x: t(pg, f'#rbody .tpg [data-tp="{x}"]') for x in ("wk", "bw", "plank")}
    ok("Z5 종목 칸 요약: 걷기 4.4km 크게 · 40분은 아래 줄 · 몸무게 '68.2kg'(이름 되풀이 없음) · 플랭크 가장 오래 버틴 시간 크게 · 3세트", "거리" not in tl["wk"] and t(pg, '#rbody .tpg [data-tp="wk"] .tpv') == "4.4km" and "40분" in t(pg, '#rbody .tpg [data-tp="wk"] small') and tl["bw"].count("몸무게") == 1 and "68.2kg" in tl["bw"] and re.search(r"\d+(분|초)", t(pg, '#rbody .tpg [data-tp="plank"] .tpv')) and "3세트" in tl["plank"], tl)
    pg.evaluate("pushTp('run')"); pg.wait_for_timeout(300)
    hd = pg.locator("#tpb .tbl .th span").all_inner_texts()
    ok("Z6 러닝 기록 표: 값이 하나도 없는 열(케이던스)은 그리지 않음", not any("케이던스" in h for h in hd) and any("거리" in h for h in hd), hd)
    pg.evaluate("openSheet('xr:run|new')"); pg.wait_for_timeout(300)
    pg.fill("#xrd", "2026-12-02"); pg.fill('#xrf [data-xm="km"]', "5"); pg.fill("#xrmn", "30"); c(pg, "#xrsave", 500)
    ok("Z7 지난 날짜로 남기면 해설에 그 날짜가 붙음", "러닝 · 12월 2일" in say(pg), t(pg, "#pnt"))
    pg.evaluate("commit(s=>{s.xl.run.push({id:'zz9',d:'2026-12-16',v:{km:11,min:70,hr:130},at:'z'})})"); pg.wait_for_timeout(200)
    T = pg.evaluate("talkOf(tpOf('run'),xlOf('run').pop())")
    ok("Z8 최근 30일 가장 긴 8km → 11km는 '10% 넘게 길었어요' 주의 (통계 '양 늘리기'와 같은 잣대)", "최근 30일 가장 긴 8km" in (T["w"] or "") and "38%" in T["w"], T)
    pg.evaluate("commit(s=>{s.xl.run.push({id:'zz8',d:'2026-12-16',v:{km:5,min:20},pl:'t',at:'zz'})})"); pg.wait_for_timeout(200)
    T = pg.evaluate("talkOf(tpOf('run'),xlOf('run').pop())")
    ok("Z9 트레드밀 페이스 신기록은 트레드밀끼리 견줌 ('트레드밀에서')", ("트레드밀에서" in " ".join(T["L"])) or "가장 빠른" not in T["h"], T)
    pg.set_viewport_size({"width": 375, "height": 812}); boot(pg, at(2026, 12, 16, 19, 30), S); pg.wait_for_timeout(300)
    ok("Z10 375 폭: '다음' 줄 이름이 잘리지 않고 두 줄까지 (Learn some guitar)", "…" not in t(pg, "#nowc") and "Learn some guitar" in t(pg, "#nowc"), t(pg, "#nowc"))
    pg.set_viewport_size({"width": 402, "height": 874})
    pg.evaluate("openSheet('ls:c5')"); pg.wait_for_timeout(300)
    ok("Z11 수업 '직접 짜 보기' 예시는 요즘 횟수(최근 4주 주 평균)로", "요즘처럼 주" in t(pg, "#shc") or pg.locator("#shc .wp").count() == 0, t(pg, "#shc .wp")[-40:] if pg.locator("#shc .wp").count() else "")
    pg.evaluate("closeSheet(true)")


def briefsec(pg):
    bench = [{"id": f"b{j}", "d": (datetime(2026, 10, 20) + timedelta(days=7 * j)).date().isoformat(), "v": {"kg": 50 + j * 2.5, "reps": 8, "sets": 4}, "at": str(j)} for j in range(9)]
    S = cstore([]); S["tp"].append({"id": "b", "k": "bench", "n": "벤치프레스", "c": 1, "m": ["kg", "reps", "sets", "vol"]}); S["xl"]["b"] = bench
    boot(pg, at(2026, 12, 16, 9, 0), S)
    pg.evaluate("pushTp('b')"); pg.wait_for_timeout(300); pg.evaluate("DETX=true;render()"); pg.wait_for_timeout(250)
    bf = t(pg, "#tpb .brf") + " " + t(pg, "#tpb .glh") + " " + t(pg, "#tpb .glnb")
    # 최근 4주(11-19 ~ 12-16): 11-24, 12-1, 12-8, 12-15 → 4번 · 그 전 4주(10-22 ~ 11-18): 10-27, 11-3, 11-10, 11-17 → 4번
    e1 = round(70 * (1 + 8 / 30), 1)
    ok("K3 근력 브리핑: 같은 횟수 · 추정 1RM이 오름 · 최고 추정 1RM 88.7kg", "4번 · 주 1번" in bf and "같아요" in bf and "높아졌어요" in t(pg, "#tpb .dtb .sgs") and "더 무겁게 들어요" in t(pg, "#tpb .gwo") and f"{e1}kg" in bf, [bf, t(pg, "#tpb .gwo"), t(pg, "#tpb .dtb .sgs")])
    ok("K3 브리핑 줄: 횟수 · 최고 추정 1RM · 최고 무게 · 볼륨(%) · 총 횟수 · 초록 ▲", all(x in bf for x in ("횟수", "최고 추정 1RM", "최고 무게", "볼륨", "총 횟수")) and pg.locator("#tpb .brw em.up").count() >= 3 and "%" in bf)
    ok("K3 새 최고: 12월 15일 최고 추정 1RM · 최고 무게", "새 최고 · 12월 15일 최고 추정 1RM" in t(pg, "#tpb .glnb") and "외 " in t(pg, "#tpb .glnb"), t(pg, "#tpb .glnb"))
    ok("K3 처음과 견주면: 추정 1RM 63.3kg → 최근 3번 평균 · % 높아졌어요", "처음과 비교하면 · 추정 1RM 63.3kg → 최근 3번 평균" in bf and "높아졌어요" in bf, bf)
    ok("K3 최근 칸에 추정 1RM · 최고 기록에 최고 추정 1RM", "추정 1RM" in t(pg, "#tpb .lastc") and "최고 추정 1RM" in t(pg, "#tpb"))
    ch = pg.locator(FC + " .hd2 b").all_inner_texts()
    ok("K3 흐름(회마다): 추정 1RM 그래프가 맨 앞 · 설명 · 운동 횟수는 회마다엔 없음", ch[0].startswith("추정 1RM") and "한 번에 들 수 있는 최대 무게" in t(pg, FC) and not any(x.startswith("운동 횟수") for x in ch), ch)
    c(pg, '#tpb [data-tpv="w"]', 300)
    ch = pg.locator(FC + " .hd2 b").all_inner_texts()
    ok("K3 흐름(주): 운동 횟수 · 주마다 그래프 (막대)", any(x.startswith("운동 횟수") and "주마다" in x for x in ch) and pg.locator(FC).last.locator(".bar").count() >= 8, ch)
    ok("K3 근력 화면 넘침 없음", over(pg) <= 0)
    # 기록이 8주 넘게 없으면
    old = [{"id": "o1", "d": "2026-09-01", "v": {"kg": 50, "reps": 8, "sets": 3}, "at": "1"}]
    S2 = cstore([]); S2["tp"].append({"id": "b", "k": "bench", "n": "벤치프레스", "c": 1, "m": ["kg", "reps", "sets", "vol"]}); S2["xl"]["b"] = old
    boot(pg, at(2026, 12, 16, 9, 0), S2)
    pg.evaluate("pushTp('b')"); pg.wait_for_timeout(300)
    ok("K3 8주 동안 기록이 없으면: 오늘 하나 남기면 다시 봐 준다고", "최근 4주 기록이 없어요" in t(pg, "#tpb .glh") and "오늘 하나 남기면" in t(pg, "#tpb .glh"), t(pg, "#tpb .glh"))
    # 러닝 브리핑
    runs = [(d, 5, 35, 150, 2) for d in ("2026-10-27", "2026-10-30", "2026-11-03", "2026-11-06", "2026-11-12")] + [(d, 6, 36, 145, 2) for d in ("2026-11-20", "2026-11-25", "2026-12-01", "2026-12-04", "2026-12-08", "2026-12-11", "2026-12-15")]
    lg = {"2026-12-11": {"a": "ok", "k": "tempo"}, "2026-12-08": {"a": "ok", "k": "long"}}
    cpage(pg, at(2026, 12, 16, 9, 0), cstore(runs, log=lg))
    c(pg, '#tpb [data-rtab="s"]', 300); pg.evaluate("DETX=true;render()"); pg.wait_for_timeout(250)
    bf = t(pg, "#tpb .brf")
    ok("K3 러닝 4주 비교: 그 전 4주는 시작한 뒤 23일뿐이라 28일로 늘려 견줌(5번 → 6.1번) → 횟수 ▲ 1번 · 거리 42km ▲ · 페이스(이지런) 빨라짐 · 체력은 신호와 실력의 선에(같은 심박에서 더 멀리)", "▲ 1번" in bf and "평균 페이스(이지런)" in bf and "42km" in bf and "빨라짐" in bf and "더 멀리" in t(pg, "#tpb .dtb .sgs") and "같은 심박으로" in t(pg, "#tpb .gwo") and "더 멀리 가요" in t(pg, "#tpb .gwo"), [bf, t(pg, "#tpb .gwo")])
    ok("K3 러닝 브리핑: 시간은 시간 · 분으로 (4시간 12분)", "4시간 12분" in bf, bf)
    ok("K3 러닝 브리핑: 강도 나눔 막대 · 쉬운 5 · 오래 1 · 템포 1 · 쉬운 강도 시간 %", pg.locator("#tpb .bmix .zbar i").count() == 3 and "이지런 5번 · 롱런 1번 · 템포런 1번" in bf and "쉬운 강도 시간" in bf, bf)
    ok("K3 통계 맨 위는 코치 한 줄 대신 해설", pg.locator("#tpb .cstr").count() == 0 and pg.locator("#tpb .talk").count() == 1)

def zoomfix(pg):
    S = base(prof={"name": "민", "bd": "", "d": "2026-12-01", "at": "x"})
    S["ev"] = {"g1": {"t": "컨디션 끌어올리기", "d": "2026-12-20", "ad": True, "link": True, "c": 6, "at": "2026-12-10"}, "g2": {"t": "자격증 시험", "d": "2027-02-06", "ad": True, "link": True, "c": 1, "at": "2026-12-10"}}
    boot(pg, at(2026, 12, 16, 8, 34), S)
    tab(pg, "cal")
    ok("Z 처음은 월 보기 · 월 선 2개", pg.evaluate("CALV") == "m" and pg.locator("#mov path[data-mdp]").count() == 2)
    chk = """(()=>{const w=document.querySelector('#mapw');const out=[];document.querySelectorAll('#mapov path[data-ddp]').forEach(p=>{const d=S.ev[p.dataset.ddp].d,L=p.getTotalLength(),q=p.getPointAtLength(L),m=p.getScreenCTM(),x=m.a*q.x+m.e,y=m.d*q.y+m.f,e=w.querySelector('[data-md="'+d+'"]').getBoundingClientRect(),k=m.a,ds=Math.hypot(x-(e.left+e.width/2),y-(e.top+e.height/2))/k;out.push(ds<17?d:null)});return out})()"""
    pg.click('[data-calv="y"]'); pg.wait_for_timeout(120)
    pg.evaluate("drawMap()")  # 확대 움직임 한가운데에서 다시 그리기 (예전엔 여기서 자리가 어긋남)
    mid = pg.evaluate(chk)
    pg.wait_for_timeout(700)
    end = pg.evaluate(chk)
    ok("Z 월 → 년 확대 중에 다시 그려도 선 끝이 제 날짜 칸에 (12월 20일 · 2월 6일)", sorted(x for x in mid if x) == ["2026-12-20", "2027-02-06"], mid)
    ok("Z 확대가 끝난 뒤에도 선 2개 · 선 끝은 제 칸", pg.locator("#mapov path[data-ddp]").count() == 2 and sorted(x for x in end if x) == ["2026-12-20", "2027-02-06"], end)
    pg.evaluate("(()=>{const w=$('#mapw');w.scrollTop=0;w.dispatchEvent(new Event('scroll'))})()"); pg.wait_for_timeout(600)
    ok("Z 위로 앞해가 붙으며 다시 그려도 선 끝은 제 칸", sorted(x for x in pg.evaluate(chk) if x) == ["2026-12-20", "2027-02-06"], pg.evaluate(chk))
    c(pg, '[data-calv="m"]', 80)
    pg.evaluate("drawMonth()"); pg.wait_for_timeout(600)
    mm = pg.evaluate("""(()=>{const p=document.querySelector('#mov path[data-full="true"]');if(!p)return null;const L=p.getTotalLength(),e=p.getPointAtLength(L),sv=p.ownerSVGElement.getBoundingClientRect(),d=document.querySelector('.cdy[data-md="2026-12-20"] .dn').getBoundingClientRect();return Math.hypot(sv.left+e.x-(d.left+d.width/2),sv.top+e.y-(d.top+d.height/2))})()""")
    ok("Z 년 → 월 확대 중에 다시 그려도 월 선 끝이 12월 20일 칸에 닿음", mm is not None and mm < 22, mm)

def sets(pg):
    S = cstore([])
    S["tp"] += [{"id": "pu", "k": "pu", "n": "팔굽혀펴기", "c": 1, "m": ["reps", "sets"]},
                {"id": "b", "k": "bench", "n": "벤치프레스", "c": 5, "m": ["kg", "reps", "sets", "vol"]},
                {"id": "pl", "k": "plank", "n": "플랭크", "c": 3, "m": ["sec"]},
                {"id": "wk", "k": "walk", "n": "걷기", "c": 4, "m": ["km", "min", "steps"]},
                {"id": "bw", "k": "bw", "n": "몸무게", "c": 6, "m": ["bw"]},
                {"id": "cu", "n": "스키", "c": 2, "m": ["x1"], "cm": [{"k": "x1", "n": "런 수", "u": "번"}]}]
    S["xl"]["pu"] = [{"id": "p0", "d": "2026-12-01", "v": {"reps": 14, "sets": 3}, "at": "1"}]
    S["xl"]["b"] = [{"id": "b0", "d": "2026-12-02", "v": {"kg": 60, "reps": 8, "sets": 4}, "at": "1"}]
    S["xl"]["pl"] = [{"id": "l0", "d": "2026-12-03", "v": {"sec": 60}, "at": "1"}]
    boot(pg, at(2026, 12, 16, 9, 0), S)
    m = {p["id"]: p["m"] for p in st(pg)["tp"]}
    ok("S 옮기기: 팔굽혀펴기 · 벤치 · 플랭크 · 걷기는 새 틀 수치로 · 직접 만든 종목은 그대로", m["pu"] == ["reps", "sets", "tr"] and m["b"] == ["kg", "reps", "sets", "vol", "e1rm", "tr"] and m["pl"] == ["sec", "sets", "ts"] and m["wk"] == ["km", "min", "steps", "hr", "pace"] and m["cu"] == ["x1"] and m["bw"] == ["bw"], m)
    ok("S 세트 방식: 벤치 무게 × 횟수 · 팔굽혀펴기 횟수 · 플랭크 버틴 시간 · 걷기 없음", pg.evaluate("['b','pu','pl','wk','cu'].map(i=>smode(tpOf(i)))") == ["kr", "r", "s", "", ""])
    pg.evaluate("openSheet('cat')"); pg.wait_for_timeout(300)
    cv = t(pg, "#shc")
    ok("S 운동 틀: 근력은 '세트마다 무게 × 횟수' · 맨몸은 '세트마다 횟수' · 딥스 · 런지 · 덤벨 컬", "세트마다 무게 × 횟수" in cv and "세트마다 횟수" in cv and all(x in cv for x in ("딥스", "런지", "덤벨 컬", "맨몸 스쿼트")), cv[:200])
    pg.evaluate("closeSheet(true)")
    # 팔굽혀펴기: 세트마다 다른 횟수
    pg.evaluate("pushTp('pu')"); pg.wait_for_timeout(300)
    c(pg, '#tpb [data-open="xr:pu|new"]', 400)
    ok("S 새 기록 창: 지난번(12월 1일 14 · 14 · 14회) · 세트 한 줄 · 체감 · 세트 더하기", "지난번 · 12월 1일" in t(pg, "#shc .xprev") and "14 · 14 · 14회" in t(pg, "#shc .xprev") and pg.locator("#xrsets .srow").count() == 1 and pg.locator("#xrf [data-xfl]").count() == 6 and pg.locator("#xrsadd").count() == 1)
    pg.fill("#xrsets .srow:nth-child(1) [data-sk='r']", "20")
    c(pg, "#xrsadd", 200)
    ok("S 세트 더하기: 앞 세트를 베껴 옴 (20) · 번호 2", pg.locator("#xrsets .srow").count() == 2 and pg.input_value("#xrsets .srow:nth-child(2) [data-sk='r']") == "20" and t(pg, "#xrsets .srow:nth-child(2) .sn") == "2")
    pg.fill("#xrsets .srow:nth-child(2) [data-sk='r']", "16"); c(pg, "#xrsadd", 200); pg.fill("#xrsets .srow:nth-child(3) [data-sk='r']", "12"); c(pg, "#xrsadd", 200)
    pg.fill("#xrsets .srow:nth-child(4) [data-sk='r']", "9")
    ok("S 입력하면 바로 요약: 4세트 · 총 57회", "4세트 · 총 57회" in t(pg, "#xrsum"), t(pg, "#xrsum"))
    c(pg, "#xrsets .srow:nth-child(4) .sdel", 200)
    ok("S 값이 있는 세트 줄을 지우면 먼저 물어봄 (정말 4세트를 지울까요?)", "정말 4세트를 지울까요?" in t(pg, "#modal") and "아직 남기지 않은 세트" in t(pg, "#modal") and pg.locator("#xrsets .srow").count() == 4)
    mok(pg, 200)
    ok("S 세트 지우기 → 3세트 · 총 48회 · 번호 다시", pg.locator("#xrsets .srow").count() == 3 and "3세트 · 총 48회" in t(pg, "#xrsum"))
    c(pg, "#xrsadd", 200); pg.fill("#xrsets .srow:nth-child(4) [data-sk='r']", "8.5"); c(pg, "#xrsave", 300)
    ok("S 횟수가 정수가 아니면 막음", "정수로" in t(pg, "#toasts") and len(st(pg)["xl"]["pu"]) == 1)
    pg.fill("#xrsets .srow:nth-child(4) [data-sk='r']", "")
    c(pg, '#xrf [data-xfl="4"]', 100); c(pg, "#xrsave", 400)
    e = st(pg)["xl"]["pu"][-1]
    ok("S 남기기: 세트 20 · 16 · 12 그대로 · 빈 세트는 버림 · 한 세트 최고 20 · 총 48 · 3세트 · 체감", e["s"] == [{"r": 20}, {"r": 16}, {"r": 12}] and e["v"] == {"sets": 3, "tr": 48, "reps": 20} and e.get("fl") == 4, e)
    g0 = pg.evaluate("!!GS&&!!$('#gst')"); pg.wait_for_timeout(1200); pg.evaluate("$('#gst')&&$('#gst').click()"); pg.wait_for_function("!GS", timeout=6000)
    ok("S 3주 전 최고를 넘어서 신기록 장면이 먼저 나오고, 톡 치면 끝남", g0)
    ok("S 남긴 뒤 해설: 한 세트 20회, 최다 기록! · 지난 최고 14회", "한 세트 20회, 최다 기록!" in say(pg) and "14회" in t(pg, "#pnt"), t(pg, "#pnt"))
    det(pg)
    ok("S 최근: 세트 칩 3개 · 체감", pg.locator("#tpb .lastc .setc span").count() == 3 and "체감 · 조금 힘듦" in t(pg, "#tpb .lastc"))
    ok("S 기록 목록: 20 · 16 · 12회 · 총 48회(세트 수는 칩으로 보이니 빼고) · 최고 표시 · 예전 기록은 14 · 14 · 14회", "20 · 16 · 12회" in t(pg, "#tpb") and "총 48회" in t(pg, "#tpb .setr") and "3세트 · 총" not in t(pg, "#tpb .setr") and "최고 총 횟수" in t(pg, "#tpb .setr") and "14 · 14 · 14회" in t(pg, "#tpb"))
    ok("S 이번 주: 주간 총 횟수 그래프 머리에 1번 · 48회", "이번 주 1번 · 48회" in t(pg, "#tpb .wkc2"), t(pg, "#tpb .wkc2"))
    pg.evaluate("openSheet('xr:pu|p0')"); pg.wait_for_timeout(300)
    ok("S 예전 기록 고치기: 3세트 × 14회로 펼쳐 보임 · 지난번 상자는 없음", pg.locator("#xrsets .srow").count() == 3 and [pg.input_value(f"#xrsets .srow:nth-child({i}) [data-sk='r']") for i in (1, 2, 3)] == ["14"] * 3 and pg.locator("#shc .xprev").count() == 0)
    pg.fill("#xrsets .srow:nth-child(3) [data-sk='r']", "11"); c(pg, "#xrsave", 400)
    e0 = [x for x in st(pg)["xl"]["pu"] if x["id"] == "p0"][0]
    ok("S 예전 기록도 세트별로 고쳐짐 (14 · 14 · 11)", e0["s"] == [{"r": 14}, {"r": 14}, {"r": 11}] and e0["v"]["tr"] == 39, e0)
    pg.evaluate("closeSheet(true);popTp()"); pg.wait_for_timeout(300)
    # 벤치: 무게 × 횟수
    pg.evaluate("pushTp('b')"); pg.wait_for_timeout(300)
    c(pg, '#tpb [data-open="xr:b|new"]', 400)
    c(pg, "#xrlast", 200)
    ok("S 지난번 그대로 불러오기: 60kg × 8 네 줄", pg.locator("#xrsets .srow").count() == 4 and pg.input_value("#xrsets .srow:nth-child(4) [data-sk='kg']") == "60" and "지난번 세트를 불러왔어요" in t(pg, "#toasts"))
    pg.fill("#xrsets .srow:nth-child(1) [data-sk='kg']", "65"); pg.fill("#xrsets .srow:nth-child(1) [data-sk='r']", "6")
    pg.fill("#xrsets .srow:nth-child(4) [data-sk='kg']", "")
    c(pg, "#xrsave", 300)
    ok("S 무게 없이 횟수만 적은 세트는 막음 (4세트 무게)", "4세트 무게를 넣어 주세요" in t(pg, "#toasts"))
    pg.fill("#xrsets .srow:nth-child(4) [data-sk='kg']", "55"); pg.fill("#xrsets .srow:nth-child(4) [data-sk='r']", "10")
    ok("S 요약: 4세트 · 총 32회 · 볼륨 1,900kg · 추정 1RM 78kg (65 × 6이 가장 큼)", "4세트 · 총 32회 · 볼륨 1,900kg · 추정 1RM 78kg" in t(pg, "#xrsum"), t(pg, "#xrsum"))
    c(pg, "#xrsave", 400)
    e = st(pg)["xl"]["b"][-1]
    ok("S 벤치 남기기: 맨 위 세트 65kg × 6 · 볼륨 1,900 · 추정 1RM 78 (65×6 78 > 60×8 76 > 55×10 73.3)", e["v"]["kg"] == 65 and e["v"]["reps"] == 6 and e["v"]["vv"] == 1900 and e["v"]["e1"] == 78 and e["v"]["tr"] == 32 and len(e["s"]) == 4, e)
    ok("S 남긴 뒤 해설: 65kg, 가장 무거운 무게! · 60kg보다 5kg 더", "65kg, 가장 무거운 무게!" in say(pg) and "60kg보다 5kg" in t(pg, "#pnt"), t(pg, "#pnt"))
    pg.evaluate("DETX=true;render()"); pg.wait_for_timeout(250)
    ok("S 벤치 화면: 무게별 최고 횟수 (65kg 6회 · 60kg 8회 · 55kg 10회)", pg.locator("#tpb .rpr > div").count() == 3 and "65kg6회" in t(pg, "#tpb .rpr").replace("\n", "").replace(" ", ""), t(pg, "#tpb .rpr"))
    ok("S 벤치 기록 목록: 65×6, 60×8, 60×8, 55×10 · 4세트 · 볼륨 · 추정 1RM", "65×6, 60×8, 60×8, 55×10" in t(pg, "#tpb") and "볼륨 1,900kg" in t(pg, "#tpb"))
    ok("S 이번 주: 주간 볼륨 그래프 머리에 1번 · 1,900kg", "주간 볼륨" in t(pg, "#tpb .wkc2") and "이번 주 1번 · 1,900kg" in t(pg, "#tpb .wkc2"), t(pg, "#tpb .wkc2"))
    ok("S 벤치 화면 넘침 없음", over(pg) <= 0)
    pg.evaluate("popTp()"); pg.wait_for_timeout(300)
    # 플랭크: 세트마다 버틴 시간
    pg.evaluate("pushTp('pl')"); pg.wait_for_timeout(300)
    c(pg, '#tpb [data-open="xr:pl|new"]', 400)
    pg.fill("#xrsets .srow:nth-child(1) [data-sk='sec']", "75"); c(pg, "#xrsadd", 200); pg.fill("#xrsets .srow:nth-child(2) [data-sk='sec']", "50")
    ok("S 플랭크 요약: 2세트 · 최고 1분 15초 · 모두 2분 5초", "2세트 · 최고 1분 15초 · 모두 2분 5초" in t(pg, "#xrsum"), t(pg, "#xrsum"))
    c(pg, "#xrsave", 400)
    e = st(pg)["xl"]["pl"][-1]
    ok("S 플랭크 남기기: 최고 75초 · 모두 125초 · 2세트", e["v"] == {"sets": 2, "sec": 75, "ts": 125}, e)
    ok("S 플랭크 화면: 1분 15초 · 1분 5초가 아닌 분 · 초로 보임", "1분 15초" in t(pg, "#tpb") and "75초" not in t(pg, "#tpb"))
    pg.evaluate("popTp()"); pg.wait_for_timeout(300)
    # 몸무게는 체감 없음, 걷기는 체감 · 페이스 계산
    pg.evaluate("openSheet('xr:bw|new')"); pg.wait_for_timeout(300)
    ok("S 몸무게 기록엔 체감 없음 · 세트 없음", pg.locator("#xrf [data-xfl]").count() == 0 and pg.locator("#xrsets").count() == 0)
    pg.evaluate("closeSheet(true)"); pg.evaluate("openSheet('xr:wk|new')"); pg.wait_for_timeout(300)
    ok("S 걷기 기록: 거리 · 시간 · 걸음 · 심박 · 체감", all(pg.locator(f'#xrf [data-xm="{k}"]').count() == 1 for k in ("km", "steps", "hr")) and pg.locator("#xrh").count() == 1 and pg.locator("#xrf [data-xfl]").count() == 6)
    pg.fill('#xrf [data-xm="km"]', "4"); pg.fill("#xrmn", "48"); pg.fill('#xrf [data-xm="steps"]', "5600"); c(pg, "#xrsave", 400)
    pg.evaluate("closeSheet(true);pushTp('wk')"); pg.wait_for_timeout(300)
    det(pg)
    ok("S 걷기 화면: 페이스 12:00/km 계산 · 최근 칸에 페이스", "12:00" in t(pg, "#tpb .lastc") and "페이스" in t(pg, "#tpb .lastc"), t(pg, "#tpb .lastc"))

def sbar(pg, ctx):
    S = cstore([("2026-12-10", 5, 30, 140, 2)])
    pg.route("**/api.open-meteo.com/**", lambda r: r.fulfill(status=200, content_type="application/json", body=wxbody(53, t=4.2, hi=6, lo=4)))
    boot(pg, at(2026, 12, 16, 9, 18), S)
    pg.add_style_tag(content="#sbar{height:54px!important}#v-today{padding-bottom:1400px}")
    pg.evaluate("wxSet({on:1,lat:37.5,lon:127,at:Date.now(),d:TODAY,t:4,code:53,hi:6,lo:4,sr:459,ss:1035});render()"); pg.wait_for_timeout(400)
    op = lambda: float(pg.evaluate("getComputedStyle($('#sbar')).opacity"))
    ok("B2 오늘 맨 위(하늘이 깔려 있음): 상태 표시줄 띠 감춤 → 하늘 · 빗줄기가 그대로 이어짐", op() == 0 and pg.evaluate("document.documentElement.dataset.wx") == "rain", op())
    pg.evaluate("scrollTo(0,20)"); pg.wait_for_timeout(200)
    mid = op()
    pg.evaluate("scrollTo(0,300)"); pg.wait_for_timeout(200)
    ok("B2 내용이 밑으로 지나가기 시작하면 서서히 나타남 (반쯤 → 다 나타남)", 0.3 < mid < 0.7 and op() == 1, [mid, op()])
    bg = pg.evaluate("getComputedStyle($('#sbar')).backgroundImage")
    mk = pg.evaluate("(()=>{const c=getComputedStyle($('#sbar'));return c.maskImage||c.webkitMaskImage})()")
    ok("B2 띠는 아래로 서서히 사라짐 (경계선 없음) · 색 한 겹(실시간 흐림 · 가림막 없음)", "gradient" in bg and bg.rstrip(")").endswith(", 0") and mk == "none" and pg.evaluate("(()=>{const c=getComputedStyle($('#sbar'));return c.backdropFilter||c.webkitBackdropFilter})()") == "none", [mk, bg])
    pg.evaluate("scrollTo(0,0)"); pg.wait_for_timeout(200)
    ok("B2 다시 맨 위로 오면 감춤", op() == 0)
    c(pg, '#nav [data-v="rec"]', 400)
    ok("B2 운동 탭도 맨 위에선 감춤(배경이 그대로 이어짐) · 아래로 사라지는 모양", op() == 0 and "gradient" in pg.evaluate("getComputedStyle($('#sbar')).backgroundImage"))
    pg.evaluate("applyTheme('dark')"); pg.wait_for_timeout(200)
    sb = pg.evaluate("(()=>{const c=getComputedStyle($('#sbar'));return [c.backgroundImage,c.backgroundColor,c.backdropFilter||c.webkitBackdropFilter]})()")
    ok("B2 다크 모드: 배경과 같은 빛이 위에서 아래로 사라짐 · 실시간 흐림 없음", "gradient" in sb[0] and sb[1] in ("rgba(0, 0, 0, 0)", "transparent") and sb[2] == "none", sb)
    pg.evaluate("applyTheme('light')")
    pg.unroute("**/api.open-meteo.com/**")

def fix87(pg, ctx):
    # ── 버그 · 잔손질
    S = cstore([]); S["tp"] += [{"id": "pu", "k": "pu", "n": "팔굽혀펴기", "c": 1, "m": ["reps", "sets", "tr"]}, {"id": "b", "k": "bench", "n": "벤치프레스", "c": 5, "m": ["kg", "reps", "sets", "vol", "e1rm", "tr"]}]
    S["xl"]["pu"] = [{"id": "p1", "d": "2026-12-10", "s": [{"r": 20}, {"r": 16}, {"r": 12}], "v": {"sets": 3, "tr": 48, "reps": 20}, "at": "1"}]
    S["xl"]["b"] = [{"id": "b1", "d": "2026-12-03", "s": [{"kg": 50, "r": 10}] * 3, "v": {"sets": 3, "tr": 30, "kg": 50, "reps": 10, "vv": 1500, "e1": 66.7}, "at": "1"},
                    {"id": "b2", "d": "2026-12-10", "s": [{"kg": 55, "r": 8}, {"kg": 55, "r": 8}, {"kg": 55, "r": 7}, {"kg": 45, "r": 10}], "v": {"sets": 4, "tr": 33, "kg": 55, "reps": 8, "vv": 1695, "e1": 69.7}, "at": "2"}]
    S["ev"] = {"w": {"t": "스터디", "d": "2026-12-03", "ad": False, "a": 1140, "rep": {"f": "w"}, "c": 2}, "o": {"t": "치과", "d": "2026-12-16", "ad": False, "a": 870, "b": 930, "c": 3}, "o2": {"t": "약속", "d": "2026-12-16", "ad": False, "a": 1200, "c": 4}}
    boot(pg, at(2026, 12, 16, 9, 0), S)
    c(pg, "#tevb", 400)
    rows = pg.locator("#shc .xrow").all_inner_texts()
    pg.evaluate("closeSheet(true)"); pg.wait_for_timeout(200)
    ok("PL 오늘 일정 줄: 시각을 두 번 쓰지 않음 · 끝나는 시각이 있으면 '~ 오후 3:30'", any("치과" in r and "~ 오후 3:30" in r for r in rows) and any("약속" in r and r.count("오후 8:00") == 1 for r in rows), rows)
    c(pg, '#nav [data-v="rec"]', 300)
    tiles = {x: t(pg, f'#rbody [data-tp="{x}"]') for x in ("pu", "b")}
    ok("PL 종목 칸: 큰 숫자 하나 (팔굽혀펴기 모두 48회 · 3세트 / 벤치 가장 무거운 55kg × 8 · 4세트)", "48회" in t(pg, '#rbody [data-tp="pu"] .tpv') and "3세트" in tiles["pu"] and "55kg × 8" in t(pg, '#rbody [data-tp="b"] .tpv') and "4세트" in tiles["b"], tiles)
    pg.evaluate("pushTp('b')"); pg.wait_for_timeout(300)
    det(pg)
    ok("PL 근력: 총 횟수 · 세트는 좋고 나쁨 색 없음 · 최고 기록에 '최고 세트'·'최고 총 횟수' 없음", pg.locator("#tpb .lastc .tile").count() > 2 and pg.evaluate("[...document.querySelectorAll('#tpb .lastc .tile')].filter(t=>/총 횟수|세트/.test(t.querySelector('span').innerText)).every(t=>!t.querySelector('em')||!/up|dn2/.test(t.querySelector('em').className))") and "최고 세트" not in t(pg, "#tpb") and "최고 총 횟수" not in t(pg, "#tpb"))
    pg.evaluate("popTp()"); tab(pg, "cal")
    pg.evaluate("CALM='2026-12';CALV='m';render()"); pg.wait_for_timeout(300)
    ok("PL 월 칸: 그날 한 두 종목이 점 두 개로 · 종목 이름은 안 적고 일정만 글로", wdots(pg, "2026-12-10") == 2 and "스터디" in t(pg, '.cdy[data-md="2026-12-10"]') and not any(x in t(pg, '.cdy[data-md="2026-12-10"]') for x in ("벤치", "팔굽")), t(pg, '.cdy[data-md="2026-12-10"]'))
    c(pg, '[data-calv="l"]', 400)
    ok("PL 목록: 매주 스터디는 다가오는 첫 번째 한 번만 (매주 표시)", t(pg, "#calv").count("스터디") == 1 and "매주" in t(pg, "#calv"), t(pg, "#calv")[:300])
    # 수업 복습
    pg.evaluate("commit(s=>{s.coach.lsn={};LESSONS.forEach(x=>s.coach.lsn[x.id]='2026-12-01')});pushTp('run');RTAB='l';render()"); pg.wait_for_timeout(300)
    ok("PL 수업을 다 마치면 '오늘의 복습' 단추", "오늘의 복습" in t(pg, "#tpb .lpr"))
    c(pg, "#tpb .lpr .btn", 400)
    rid = pg.evaluate("SHEET[SHEET.length-1].split(':')[1].split('|')[0]")
    ok("PL 복습 창: '복습 문제' · 답은 아직 안 보임 (이미 마친 수업이어도)", "복습 문제" in t(pg, "#shc") and pg.locator("#shc .lqa").count() == 0 and pg.locator("#shc .lqo button[disabled]").count() == 0)
    ans = pg.evaluate(f"LESSONS.find(x=>x.id==='{rid}').q[2]")
    c(pg, f'#shc [data-lq="{rid}|{ans}|r"]', 400)
    ok("PL 복습 맞히면 '복습 끝' · 다른 복습 문제 단추 · 마친 날은 그대로", "복습 끝" in t(pg, "#toasts") and "다른 복습 문제" in t(pg, "#shc") and st(pg)["coach"]["lsn"][rid] == "2026-12-01")
    ok("PL 넘침 없음", over(pg) <= 0)

def deletes(pg):
    S = cstore([("2026-12-10", 5, 30, 128, 2)]); S["tp"].append({"id": "pu", "k": "pu", "n": "팔굽혀펴기", "c": 1, "m": ["reps", "sets", "tr"]})
    S["tp"][0]["goal"] = {"km": 10}
    S["ev"] = {"o": {"t": "치과", "d": "2026-12-18", "ad": False, "a": 870, "c": 3}, "w": {"t": "스터디", "d": "2026-12-03", "ad": False, "a": 1140, "rep": {"f": "w"}, "c": 2}, "m": {"t": "정보처리 시험", "d": "2026-12-20", "ad": True, "c": 1}}
    S["ck"] = [{"id": "k1", "t": "과제 제출", "d": "2026-12-19", "memo": "", "at": "1"}]
    S["rt"].append({"id": "r9", "n": "영어 단어", "t": 1260, "on": True, "days": []})
    boot(pg, at(2026, 12, 16, 9, 0), S)
    def ask(open_js, btn, want, gone_js):
        pg.evaluate(open_js); pg.wait_for_timeout(350); c(pg, btn, 250)
        m = t(pg, "#modal"); c(pg, "#mno", 200)
        kept = pg.evaluate(gone_js) is False
        pg.evaluate(open_js); pg.wait_for_timeout(350); c(pg, btn, 250); mok(pg, 300)
        gone = pg.evaluate(gone_js) is True
        pg.evaluate("closeSheet(true)"); pg.wait_for_timeout(150)
        return want in m and "되돌릴 수 없어요" in m and kept and gone, [m, kept, gone]
    r = ask("openSheet('ev:o|2026-12-18')", "#evdel", "정말 '치과'를 지울까요?", "!S.ev.o")
    ok("X 일정 지우기: '정말 '치과'를 지울까요?' · 취소하면 그대로 · 지우기 누르면 지워짐 (받침 없으면 '를')", r[0], r[1])
    r = ask("openSheet('ev:m|2026-12-20')", "#evdel", "정말 '정보처리 시험'을 지울까요?", "!S.ev.m")
    ok("X 받침 있으면 '을' ('정보처리 시험'을)", r[0], r[1])
    pg.evaluate("openSheet('ev:w|2026-12-17')"); pg.wait_for_timeout(350); c(pg, "#evdel", 250)
    ok("X 반복 일정: '정말 '스터디' 반복 일정을 지울까요?' · 이 날만 / 모든 날 / 취소", "정말 '스터디' 반복 일정을 지울까요?" in t(pg, "#modal") and pg.locator("#modal .btn").count() == 3)
    c(pg, "#mno", 200); pg.evaluate("closeSheet(true)")
    r = ask("openSheet('ck:k1')", "#ckdel", "정말 '과제 제출' 할 일을 지울까요?", "!S.ck.some(x=>x.id==='k1')")
    ok("X 할 일 지우기도 물어봄", r[0], r[1])
    r = ask("openSheet('rt:r9')", "#rtdel", "정말 '영어 단어'를 지울까요?", "!S.rt.some(x=>x.id==='r9')")
    ok("X 루틴 지우기도 물어봄 ('영어 단어'를)", r[0], r[1])
    r = ask("openSheet('xr:run|c0')", "#xrdel", "정말 12월 10일 기록을 지울까요?", "!(S.xl.run||[]).length")
    ok("X 운동 기록 지우기: 날짜를 넣어 물어봄", r[0], r[1])
    pg.evaluate("pushTp('pu')"); pg.wait_for_timeout(300); c(pg, "#tpdel", 250)
    ok("X 종목 지우기: '정말 '팔굽혀펴기' 종목을 지울까요?' · 되돌릴 수 없어요", "정말 '팔굽혀펴기' 종목을 지울까요?" in t(pg, "#modal") and "되돌릴 수 없어요" in t(pg, "#modal"))
    c(pg, "#mno", 200)
    ok("X 취소하면 종목 그대로", any(p["id"] == "pu" for p in st(pg)["tp"]))
    pg.evaluate("openSheet('xr:pu|new')"); pg.wait_for_timeout(300)
    c(pg, "#xrsadd", 150); c(pg, "#xrsets .srow:nth-child(2) .sdel", 200)
    ok("X 빈 세트 줄은 묻지 않고 바로 지움", not pg.locator("#modal").is_visible() and pg.locator("#xrsets .srow").count() == 1)
    pg.evaluate("closeSheet(true)")

def glass(pg, ctx):
    S = cstore([("2026-12-10", 5, 30, 140, 2), ("2026-12-12", 6, 36, 142, 3)])
    boot(pg, at(2026, 12, 16, 9, 0), S)
    ok("Q 앱 이름 오르다: 화면 제목 · 홈 화면 이름 · 앱 정보", pg.title() == "오르다" and pg.evaluate("document.querySelector('meta[name=apple-mobile-web-app-title]').content") == "오르다" and pg.evaluate("fetch('manifest.webmanifest').then(r=>r.json()).then(j=>[j.name,j.short_name])") == ["오르다", "오르다"])
    tab(pg, "cal")
    ok("Q 처음 열면 달력은 월", pg.evaluate("CALV") == "m" and pg.get_attribute('[data-calv="m"]', "aria-pressed") == "true")
    tab(pg, "today")
    q0 = t(pg, "#tqt .qm")
    c(pg, "#tqt .qm", 300)
    ok("Q 명언을 누르면 멈춤: 표시 · 알림 · 넘김이 와도 그대로", pg.evaluate("QPAUSE") and "paused" in (pg.get_attribute("#tqt", "class") or "") and pg.get_attribute("#tqt", "aria-pressed") == "true" and "멈췄어요" in t(pg, "#toasts"))
    pg.evaluate("rotateQuote()"); pg.wait_for_timeout(500)
    ok("Q 멈춘 동안 명언이 바뀌지 않음", t(pg, "#tqt .qm") == q0)
    c(pg, "#tqt .qa", 300)
    pg.evaluate("rotateQuote()"); pg.wait_for_timeout(700)
    ok("Q 한 번 더 누르면 다시 넘어감", not pg.evaluate("QPAUSE") and "paused" not in (pg.get_attribute("#tqt", "class") or "") and t(pg, "#tqt .qm") != q0 and "다시 넘어가요" in t(pg, "#toasts"))
    pg.wait_for_timeout(300)
    chk = """(()=>[...document.querySelectorAll('.seg')].filter(g=>g.offsetParent).map(g=>{const B=[...g.querySelectorAll(':scope>button')],i=B.findIndex(b=>b.classList.contains('on')),l=g.querySelector(':scope>.slens');if(!l)return 'no-lens:'+g.getAttribute('aria-label');if(i<0)return 'ok';const lr=l.getBoundingClientRect(),br=B[i].getBoundingClientRect();return Math.abs(lr.left-br.left)<3&&Math.abs(lr.width-br.width)<3?'ok':'off:'+g.getAttribute('aria-label')+':'+Math.round(lr.left)+'/'+Math.round(br.left)}))()"""
    pg.wait_for_timeout(600)
    r = pg.evaluate(chk)
    ok("Q 오늘 화면의 분절 단추마다 유리 렌즈 · 고른 칸 위에", r and all(x == "ok" for x in r), r)
    c(pg, '[data-half="1"]', 700)
    r = pg.evaluate(chk)
    ok("Q 누르면 렌즈가 고른 칸으로 미끄러짐 (오후)", all(x == "ok" for x in r), r)
    pg.evaluate("pushTp('run');DETX=true;render()"); pg.wait_for_timeout(700)
    r = pg.evaluate(chk)
    ok("Q 러닝 화면의 분절 단추(통계 · 수업 / 회마다 · 주 · 월)도 렌즈", len(r) >= 2 and all(x == "ok" for x in r), r)
    c(pg, '#tpb [data-tpv="w"]', 700)
    ok("Q 흐름 보기를 바꿔도 렌즈가 따라감", all(x == "ok" for x in pg.evaluate(chk)))
    pg.evaluate("openSheet('set')"); pg.wait_for_timeout(500)
    c(pg, '#shc [data-wkn="y"]', 700)
    ok("Q 창 안의 분절 단추(주차)도 렌즈가 따라감", all(x == "ok" for x in pg.evaluate(chk)), pg.evaluate(chk))
    pg.evaluate("closeSheet(true)")
    # 끌어서 바꾸기 (터치)
    tctx = pg.context.browser.new_context(viewport={"width": 402, "height": 874}, timezone_id="Asia/Seoul", locale="ko-KR", service_workers="block", has_touch=True, is_mobile=True)
    tp = tctx.new_page(); tp.on("pageerror", lambda e: errors.append(f"유리 tp pageerror: {e}"))
    tp.goto(U); boot(tp, at(2026, 12, 16, 9, 0), S)
    tp.evaluate("go('cal')"); tp.wait_for_timeout(400)
    cdp = tctx.new_cdp_session(tp)
    def drag(sel, frac, start=None):
        bx = tp.locator(sel).bounding_box(); y = bx["y"] + bx["height"] / 2
        ob = tp.locator(sel + " > button" + (start or ".on")).bounding_box(); x0 = ob["x"] + ob["width"] / 2
        cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x0, "y": y}]})
        mid = None
        for i in range(1, 9):
            cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x0 + bx["width"] * frac * i / 8, "y": y}]}); tp.wait_for_timeout(16)
            if i == 6: mid = tp.evaluate("[document.querySelector('" + sel + " .slens').style.transform,document.querySelector('" + sel + "').className]")
        cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); tp.wait_for_timeout(700)
        return mid
    tp.evaluate("DR.gl=DR.gl||1;DR.ok=false")
    mid = drag(".calbar .seg", .72)
    ok("Q 달력 보기 렌즈를 잡고 끝까지 밀면 '목록' · 미는 동안 손가락을 따라옴", tp.evaluate("CALV") == "l" and mid and "px" in mid[0] and "dragging" in mid[1], [tp.evaluate("CALV"), mid])
    drag(".calbar .seg", -.4)
    ok("Q 반대로 조금 밀면 '년'", tp.evaluate("CALV") == "y", tp.evaluate("CALV"))
    tp.evaluate("pushTp('run')"); tp.wait_for_timeout(600)
    drag("#tpb .pseg", .4)
    ok("Q 러닝 화면 탭도 밀어서 바꿈 (통계 → 수업)", tp.evaluate("RTAB") == "l" and tp.locator("#tpb .lpr").count() == 1, tp.evaluate("RTAB"))
    ok("Q 분절 단추를 밀어도 가장자리 뒤로 가기가 걸리지 않음", tp.locator("#v-tp").is_visible())
    mid = drag("#tpb .pseg", -.4, '[data-rtab="s"]')
    ok("Q 고르지 않은 칸(통계)에서 밀기 시작해도 렌즈가 그 밑으로 와서 따라옴 → 놓은 쪽(통계)으로(11.0)", mid and "px" in mid[0] and "dragging" in mid[1] and tp.evaluate("RTAB") == "s", [mid, tp.evaluate("RTAB")])
    tp.evaluate("RTAB='l';render()"); tp.wait_for_timeout(300)
    drag("#tpb .pseg", -.4)
    ok("Q 고른 칸(수업)에서 시작해 밀면 렌즈가 따라와 통계로", tp.evaluate("RTAB") == "s", tp.evaluate("RTAB"))
    tctx.close()

# ───────────── 날씨 · 해에 맞춘 하늘 · 유리 탭 ─────────────
def wxbody(code, t=-1.4, hi=4.2, lo=-5.6):
    return json.dumps({"current": {"temperature_2m": t, "weather_code": code}, "daily": {"temperature_2m_max": [hi], "temperature_2m_min": [lo], "sunrise": ["2026-12-15T07:40"], "sunset": ["2026-12-15T17:16"]}})


def wxsec(pg, ctx):
    S = base(prof={"name": "민", "bd": "", "d": "2026-12-01", "at": "x"}, cfg={"theme": "light"})
    calls, W = [], {"code": 3, "status": 200}
    def h(r):
        calls.append(r.request.url)
        r.fulfill(status=W["status"], content_type="application/json", body=wxbody(W["code"]))
    pg.route("**/api.open-meteo.com/**", h)
    boot(pg, at(2026, 12, 15, 23, 41), S)
    sm = pg.evaluate("sunMin('2026-12-15',37.57,126.98,540)")
    ok("W 해 시각 계산: 서울 12월 15일 해 뜸 7:39 · 해 짐 17:15 (±3분)", abs(sm["rise"] - 459) <= 3 and abs(sm["set"] - 1035) <= 3, sm)
    sj = pg.evaluate("[sunMin('2026-06-21',37.57,126.98,540),sunMin('2026-12-21',78.2,15.6,60)]")
    ok("W 하지엔 5:11 · 19:56 근처 · 극야(78°N)는 없음", abs(sj[0]["rise"] - 311) <= 4 and abs(sj[0]["set"] - 1196) <= 4 and sj[1] is None, sj)
    ph = pg.evaluate("[390,420,480,720,960,1020,1080,1120,1130,1421].map(m=>skyPhase(m))")
    ok("W 하늘은 해 따라: 6:30 밤 · 7:00 새벽 · 8:00 새벽 · 12:00 낮 · 16:00 노을 · 17:00 노을 · 18:00 저녁 · 18:40 저녁 · 18:50 밤 · 23:41 밤", ph == ["n", "d", "d", "a", "s", "s", "e", "e", "n", "n"], ph)
    ok("W 지금(23:41)은 밤 · 상태 표시줄 색은 고른 배경(우주 = 검정)", pg.evaluate("document.documentElement.dataset.sky") == "n" and pg.evaluate("$('#thc').getAttribute('content')") == "#000000")
    lum = pg.evaluate("(()=>{const g=getComputedStyle(document.body,'::before').backgroundImage,m=[...g.matchAll(/rgb\\((\\d+), (\\d+), (\\d+)\\)/g)].slice(-3).map(x=>(+x[1]+ +x[2]+ +x[3])/3);return m})()")
    ok("W 라이트 모드에서도 밤 바탕은 어둑하게 (밝기 < 240)", lum and max(lum) < 240, lum)
    ok("W 밤엔 별이 보임", float(pg.evaluate("getComputedStyle($('#sky'),'::before').opacity")) > .5)
    ok("W 날씨를 켜기 전엔 '날씨 켜기' 칩 · 요청 없음 · 날씨 막 없음", "날씨 켜기" in t(pg, "#twx") and not calls and pg.evaluate("document.documentElement.dataset.wx||''") == "")
    sn = pg.evaluate("JSON.parse(localStorage.getItem('sys7-sun'))")
    ok("W 해 시각을 기억해 다음에 열 때 첫 화면부터 맞는 하늘", sn and abs(sn["r"] - 459) <= 3 and abs(sn["s"] - 1035) <= 3, sn)
    # 위치 거절
    c(pg, "#wxon", 500)
    ok("W 위치를 못 쓰면 안내하고 꺼진 채", pg.evaluate("wxGet().on") is None and "위치" in t(pg, "#toasts"), t(pg, "#toasts"))
    # 위치 허용
    ctx.grant_permissions(["geolocation"]); ctx.set_geolocation({"latitude": 37.50123, "longitude": 127.03961})
    pg.wait_for_timeout(2500)
    c(pg, "#wxon", 900)
    w = pg.evaluate("wxGet()")
    ok("W 켜면 위치는 소수 둘째 자리만 · Open-Meteo에 한 번 요청", w.get("on") == 1 and w.get("lat") == 37.5 and w.get("lon") == 127.04 and len(calls) == 1 and "latitude=37.5&longitude=127.04" in calls[0] and "weather_code" in calls[0], [w, calls])
    ok("W 칩: 기온 · 흐림 · 최고/최저 (반올림)", re.sub(r"\s+", " ", t(pg, "#twx")).strip() == "-1° 흐림 4° / -6°", t(pg, "#twx"))
    ok("W 받은 해 시각을 씀 (7:40 · 17:16)", pg.evaluate("[sunToday().rise,sunToday().set]") == [460, 1036])
    ok("W 흐리면 하늘에 잿빛 막 · 하늘 판엔 꾸밈 별 없음(별은 기록한 날) · 바탕도 잿빛을 탐", pg.evaluate("document.documentElement.dataset.wx") == "cloud" and float(pg.evaluate("getComputedStyle($('.wxl')).opacity")) > .9 and pg.evaluate("getComputedStyle($('#sky'),'::before').content") in ('none', 'normal') and pg.evaluate("getComputedStyle(document.body,'::after').backgroundColor") != "rgba(0, 0, 0, 0)")
    ok("W 위치 · 날씨는 기록(백업)에 들어가지 않음", "127.04" not in pg.evaluate("localStorage.getItem('sys7')") and "Open" not in pg.evaluate("localStorage.getItem('sys7')"))
    pg.evaluate("wxFetch()"); pg.wait_for_timeout(300)
    ok("W 30분 안엔 다시 받지 않음", len(calls) == 1, len(calls))
    kinds = {}
    for code, k in [(0, "clear"), (2, "part"), (45, "fog"), (53, "rain"), (63, "rain"), (81, "rain"), (73, "snow"), (95, "storm")]:
        W["code"] = code; c(pg, "#wxre", 500)
        kinds[code] = [pg.evaluate("document.documentElement.dataset.wx"), pg.evaluate("getComputedStyle($('.wxl'),'::before').animationName")]
    ok("W 칩을 누르면 새로 받음 · 코드마다 맑음 · 구름 조금 · 안개 · 비 · 눈 · 뇌우", [v[0] for v in kinds.values()] == ["clear", "part", "fog", "rain", "rain", "rain", "snow", "storm"] and len(calls) == 9, kinds)
    ok("W 비 · 뇌우는 빗줄기, 눈은 눈송이가 내림", kinds[63][1] == "wxRain" and kinds[95][1] == "wxRain" and kinds[73][1] == "wxSnow" and kinds[0][1] == "none", kinds)
    ok("W 맑은 밤엔 달 그림", pg.evaluate("(W=>{const o=wxGet();o.code=0;wxSet(o);render();return $('#twx svg path').getAttribute('d')})()").startswith("M19.2"))
    W["status"] = 500; c(pg, "#wxre", 500)
    ok("W 받지 못하면 안내 · 칩은 그대로", "날씨를 받지 못했어요" in t(pg, "#toasts") and "°" in t(pg, "#twx"))
    W["status"] = 200
    pg.evaluate("(()=>{const o=wxGet();o.at=Date.now()-4*36e5;wxSet(o);setSky();render()})()")
    ok("W 3시간 넘은 날씨는 쓰지 않음 (막 없음)", pg.evaluate("document.documentElement.dataset.wx||''") == "" and "받는 중" in t(pg, "#twx"))
    # 동작 줄이기
    pg.emulate_media(reduced_motion="reduce"); W["code"] = 63; c(pg, "#wxre", 500)
    ok("W 동작 줄이기면 비가 멈춤", pg.evaluate("getComputedStyle($('.wxl'),'::before').animationName") == "none")
    pg.emulate_media(reduced_motion="no-preference")
    # 설정 스위치로 끄기
    c(pg, "#v-today .gear", 400)
    ok("W 설정에 날씨 보기 스위치 (켜짐)", sw_on(pg, "#wxsw"))
    c(pg, "#wxsw", 300)
    ok("W 끄기 전에 물어봄 (위치와 날씨가 지워져요) · 취소하면 그대로", "날씨를 끌까요?" in t(pg, "#modal") and "위치와 날씨가 지워져요" in t(pg, "#modal"))
    c(pg, "#mno", 200)
    ok("W 취소하면 켜진 그대로", pg.evaluate("wxGet().on") == 1 and sw_on(pg, "#wxsw"))
    c(pg, "#wxsw", 300); mok(pg, 400)
    ok("W 끄면 위치 · 날씨를 지우고 스위치 꺼짐 · 칩은 '날씨 켜기'", pg.evaluate("localStorage.getItem('sys7-wx')") == "{}" and not sw_on(pg, "#wxsw") and "날씨 켜기" in t(pg, "#twx") and pg.evaluate("document.documentElement.dataset.wx||''") == "")
    c(pg, "#wxsw", 900)
    ok("W 설정에서 다시 켜기", pg.evaluate("wxGet().on") == 1 and sw_on(pg, "#wxsw"))
    pg.keyboard.press("Escape"); pg.wait_for_timeout(300)
    # 다크 · 낮 시각들
    for hh, mm, want in [(7, 5, "d"), (12, 0, "a"), (16, 30, "s"), (17, 50, "e")]:
        pg.clock.set_fixed_time(at(2026, 12, 15, hh, mm)); pg.evaluate("setSky()")
        ok(f"W {hh}:{mm:02d} 하늘 = {want}", pg.evaluate("document.documentElement.dataset.sky") == want)
    ok("W 넘침 없음", over(pg) <= 0)
    # 유리 탭: 렌즈 · 끌기
    tctx = pg.context.browser.new_context(viewport={"width": 402, "height": 874}, timezone_id="Asia/Seoul", locale="ko-KR", service_workers="block", has_touch=True, is_mobile=True)
    tp = tctx.new_page(); tp.on("pageerror", lambda e: errors.append(f"날씨 tp pageerror: {e}"))
    tp.goto(U); boot(tp, at(2026, 12, 15, 13, 0), S)
    lt = lambda: tp.evaluate("$('#nav .lens').style.transform")
    ok("N 아래 탭에 유리 렌즈 하나 · 오늘에 있음 · 글자는 강조색(흰 글자 아님)", tp.locator("#nav .lens").count() == 1 and lt() == "translateX(0%)" and tp.evaluate("getComputedStyle($('#nav [data-v=\"today\"]')).color") != "rgb(255, 255, 255)")
    cdp = tctx.new_cdp_session(tp)
    bx = tp.locator("#nav .in").bounding_box(); y = bx["y"] + bx["height"] / 2
    def drag(x0, dx, steps=8):
        cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x0, "y": y}]})
        mid = None
        for i in range(1, steps + 1):
            cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x0 + dx * i / steps, "y": y}]}); tp.wait_for_timeout(16)
            if i == steps // 2: mid = [lt(), tp.evaluate("$('#nav .lens').className")]
        cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); tp.wait_for_timeout(500)
        return mid
    tp.evaluate("DR.gl=DR.gl||1;DR.ok=false")
    mid = drag(bx["x"] + bx["width"] * .25, bx["width"] * .5)
    ok("N 렌즈를 밀면 손가락을 따라옴 (늘어나며) → 놓은 쪽(운동) 탭", mid and "px" in mid[0] and "scale" in mid[0] and "drag" in mid[1] and tp.evaluate("TAB") == "rec" and lt() == "translateX(200%)", [mid, tp.evaluate("TAB"), lt()])
    drag(bx["x"] + bx["width"] * .83, -bx["width"] * .12)
    ok("N 조금만 밀면 제자리로 (운동 그대로)", tp.evaluate("TAB") == "rec" and lt() == "translateX(200%)")
    drag(bx["x"] + bx["width"] * .83, -bx["width"] * .33)
    ok("N 한 칸 밀면 가운데 달력 탭", tp.evaluate("TAB") == "cal" and lt() == "translateX(100%)" and tp.locator("#v-cal").is_visible())
    drag(bx["x"] + bx["width"] * .5, -bx["width"] * .4)
    ok("N 반대로 밀면 오늘 탭", tp.evaluate("TAB") == "today" and lt() == "translateX(0%)" and tp.locator("#v-today").is_visible())
    mid = drag(bx["x"] + bx["width"] * .83, -bx["width"] * .333)
    ok("N 고르지 않은 탭(운동)에서 시작해 밀어도 렌즈가 따라와 놓은 쪽(달력)으로(10.15.1)", tp.evaluate("TAB") == "cal" and mid and "px" in mid[0] and "drag" in mid[1] and lt() == "translateX(100%)", [mid, tp.evaluate("TAB")])
    tp.evaluate("go('today')"); tp.wait_for_timeout(400)
    tp.tap('#nav [data-v="rec"]'); tp.wait_for_timeout(400)
    ok("N 눌러도 렌즈가 따라감", tp.evaluate("TAB") == "rec" and lt() == "translateX(200%)")
    tp.tap('#nav [data-v="cal"]'); tp.wait_for_timeout(400)
    hs = tp.evaluate("[...document.querySelectorAll('.calbar button')].map(b=>Math.round(b.getBoundingClientRect().height))")
    ok("N 달력 보기 단추는 작게 (34px) · 월 · 년 · 목록", all(h <= 36 for h in hs) and tp.locator("[data-calv]").all_inner_texts() == ["월", "년", "목록"], hs)
    tctx.close()

# ───────────── 설정 · 백업 ─────────────
def settings(pg, ctx):
    S = base(prof={"name": "민", "bd": "", "d": "2026-12-01", "at": "x"})
    boot(pg, at(2026, 12, 14, 9, 0), S)
    ok("G 7일 넘게 백업 없으면 친구가 말할 거리로 둠 · 톱니의 점은 친구를 쉬게 했을 때만", pg.evaluate("helpItems().some(x=>x.id==='bk')") and pg.locator("#v-today .gear.dot").count() == 0 and pg.evaluate("(()=>{S.cfg.nopet=1;render();const n=$$('#v-today .gear.dot').length;delete S.cfg.nopet;render();return n})()") == 1)
    c(pg, "#v-today .gear", 400)
    ok("G 설정: 나 · 주차 · 날씨 · 루틴 · 백업 · 도움말 · 버전 12.2.3 · 라이트/다크 고르기는 없음", all(x in t(pg, "#shc") for x in ("이름", "주차", "날씨 보기", "루틴", "백업", "쓰는 법", "오르다 · 버전 12.2.3")) and pg.locator("#shc [data-theme]").count() == 0 and "라이트" not in t(pg, "#shc"))
    pg.fill("#stname", "민수"); pg.fill("#stbd", "2005-12-20"); c(pg, "#stsave", 300)
    ok("G 이름 · 생일 저장", st(pg)["prof"]["name"] == "민수" and st(pg)["prof"]["bd"] == "2005-12-20")
    sw = pg.evaluate("(()=>{const a=$('#lsonsw'),b=$('#wxsw'),c=x=>getComputedStyle(x).backgroundColor;const on=[a,b].find(x=>x.classList.contains('on')),off=[a,b].find(x=>!x.classList.contains('on'));return [on&&c(on),off&&c(off),getComputedStyle(document.documentElement).getPropertyValue('--acc').trim()]})()")
    ok("G 스위치: 켜진 것은 강조색 바탕, 꺼진 것은 옅은 바탕(색으로 구별)", sw[0] and sw[1] and sw[0] != sw[1] and sw[0] in ("rgb(95, 227, 198)",), sw)
    ok("G 화면은 늘 어두운 모습", pg.evaluate("document.documentElement.dataset.theme") == "dark")
    with pg.expect_download() as dl:
        c(pg, "#exp", 300)
    bk = json.loads(open(dl.value.path(), encoding="utf-8").read())
    ok("G 백업 파일: 오르다 · 9 · 기록", bk["app"] == "오르다" and bk["v"] == 9 and bk["data"]["v"] == 9 and bk["data"]["prof"]["name"] == "민수", list(bk.keys()))
    ok("G 백업하면 말할 거리에서 빠짐", not pg.evaluate("helpItems().some(x=>x.id==='bk')"))
    c(pg, '#shc [data-open="help"]', 300)
    ok("G 쓰는 법 · 화면 점검", "그날" in t(pg, "#shc") and "화면 점검" in t(pg, "#shc"))
    c(pg, "#shback", 300)
    ok("G 뒤로 → 설정", "백업" in t(pg, "#shc"))
    esc(pg)
    # 가져오기
    bk["data"]["prof"]["name"] = "가져온"
    p = OUT / "bk.json"; p.write_text(json.dumps(bk, ensure_ascii=False), encoding="utf-8")
    c(pg, "#v-today .gear", 400)
    with pg.expect_file_chooser() as fc:
        c(pg, "#shc [data-import]", 200)
    fc.value.set_files(str(p)); pg.wait_for_timeout(400)
    ok("G 가져오기 전에 물어봄", pg.locator("#modal").is_visible())
    mok(pg, 400)
    ok("G 백업 가져오기", st(pg)["prof"]["name"] == "가져온")
    pg.wait_for_timeout(300)
    ok("G 가져오기 창이 두 번 뜨지 않음 · 알림", not pg.locator("#modal").is_visible() and "백업을 가져왔어요" in t(pg, "#toasts"))
    ok("G 파일 칸은 화면에 늘 붙어 있음 (아이폰에서 고른 파일을 놓치지 않게)", pg.evaluate("(()=>{const i=document.getElementById('impf');return !!i&&document.body.contains(i)&&i.type==='file'&&getComputedStyle(i).display!=='none'})()"))
    bk["data"]["prof"]["name"] = "다시"
    p2 = OUT / "bk_bom.json"; p2.write_text("\ufeff" + json.dumps(bk, ensure_ascii=False), encoding="utf-8")
    pg.wait_for_timeout(1600)
    c(pg, "#v-today .gear", 400)
    with pg.expect_file_chooser() as fc:
        c(pg, "#shc [data-import]", 200)
    fc.value.set_files(str(p2)); pg.wait_for_timeout(400); mok(pg, 400)
    ok("G 같은 이름 파일을 다시 골라도 · 앞에 BOM이 붙어 있어도 가져옴", st(pg)["prof"]["name"] == "다시")
    pg.evaluate("localStorage.removeItem('sys7');localStorage.setItem('sys7-browser-ok','1')"); pg.reload(); pg.wait_for_timeout(300)
    with pg.expect_file_chooser() as fc:
        c(pg, "#reg [data-import]", 200)
    fc.value.set_files(str(p2)); pg.wait_for_timeout(500)
    ok("G 처음 화면의 백업 가져오기: 묻지 않고 바로 오늘 화면", st(pg)["prof"]["name"] == "다시" and pg.locator("#v-today").is_visible() and not pg.locator("#modal").is_visible())
    bk["data"]["prof"]["name"] = "가져온"
    old = OUT / "old.json"; old.write_text(json.dumps({"app": "system", "v": 6, "data": {}}), encoding="utf-8")
    c(pg, "#v-today .gear", 400)
    with pg.expect_file_chooser() as fc:
        c(pg, "#shc [data-import]", 200)
    fc.value.set_files(str(old)); pg.wait_for_timeout(400)
    ok("G 예전 버전 백업은 안내만", st(pg)["prof"]["name"] == "다시" and "예전 버전" in t(pg, "#toasts"))
    c(pg, "#wipe", 200)
    ok("G 처음부터: 물어봄", "모든 기록이 지워져요" in t(pg, "#modal"))
    mok(pg, 300)
    ok("G 처음부터: 처음 설정으로", pg.locator("#reg").is_visible() and st(pg) is None or (st(pg) or {}).get("prof") is None)
    # 망가진 저장값
    pg.evaluate("localStorage.setItem('sys7','{bad');localStorage.setItem('sys7-browser-ok','1')"); pg.reload(); pg.wait_for_timeout(250)
    ok("G 망가진 저장값이면 처음 설정", pg.locator("#reg").is_visible())
    pg.evaluate("localStorage.setItem('sys7',JSON.stringify({v:7,prof:{name:'a',d:'2026-12-01'}}))"); pg.reload(); pg.wait_for_timeout(250)
    ok("G 빠진 칸이 있어도 열림", pg.locator("#v-today").is_visible())
    pg.evaluate("localStorage.setItem('sys-store','x');localStorage.setItem('sys-arr','y')"); pg.reload(); pg.wait_for_timeout(250)
    ok("G 쓰는 중에도 예전 키는 지움", pg.evaluate("Object.keys(localStorage).filter(k=>k.startsWith('sys-'))") == [])
    # 7.1 기록을 7.2로 옮기기
    S = base(dd=[{"id": "g1", "n": "졸업", "d": "2027-05-19", "c": 5, "link": True, "at": "2026-12-01"}, {"id": "g2", "n": "여행", "d": "2027-02-01", "c": 3, "link": False, "at": "2026-12-05"}],
             sg=[{"id": "s1", "n": "상태 문장", "c": "2026-12-01"}], rate={"2026-12-10": {"g1": 2}},
             items=[{"id": "i1", "k": "run", "n": "러닝", "th": "러닝", "m": ["km", "min", "pace", "hr"]}, {"id": "i2", "k": "c1", "n": "스키", "th": "직접", "m": ["x1"], "cm": [{"k": "x1", "n": "런 수", "u": "번", "b": 1}]}],
             xl={"i1": [{"id": "a", "d": "2026-12-01", "v": {"km": 5, "min": 30}}]}, lg=[{"id": "l1", "d": "2026-12-11", "t": "미적분", "dir": "d2", "min": 90, "memo": "3단원"}], tmr={"dir": "d1", "at": 1})
    S["ev"] = {"e1": {"t": "스터디", "d": "2026-12-12", "ad": False, "a": 600, "rep": {"f": "w"}, "dir": "d2"}, "e2": {"t": "치과", "d": "2026-12-14", "ad": False, "a": 900, "rep": {"f": "n"}}}
    boot(pg, at(2026, 12, 12, 9, 0), S)
    s = st(pg)
    ok("G 7.1 → 7.3: 판 9 · 방향·상태·그날 목록·옛 기록 칸·테마 없음", s["v"] == 9 and not any(k in s for k in ("dirs", "sg", "dd", "lg", "items", "th", "tmr")), list(s.keys()))
    ok("G 그날 → 선 이은 종일 일정 (id · 색 · 평가 시작일 유지)", s["ev"]["g1"]["link"] is True and s["ev"]["g1"]["c"] == 5 and s["ev"]["g1"]["at"] == "2026-12-01" and s["ev"]["g1"]["ad"] is True and s["ev"]["g2"]["link"] is True, [s["ev"]["g1"], s["ev"]["g2"]])
    ok("G 평가가 그대로 이어짐", s["rate"]["2026-12-10"]["g1"] == 2 and "맑음" in t(pg, "#tdd") and "졸업" in t(pg, "#tdd"))
    ok("G 방향 색 → 일정 색 (지식=2) · 방향 없던 일정은 기본 색", s["ev"]["e1"]["c"] == 2 and "dir" not in s["ev"]["e1"] and s["ev"]["e2"]["c"] == 4)
    ok("G 내 항목 → 종목 (기록 유지) · 적기 기록은 '기록' 종목으로", [p["n"] for p in s["tp"]] == ["러닝", "스키", "기록"] and s["tp"][0]["id"] == "i1" and s["xl"]["i1"][0]["v"]["km"] == 5 and s["tp"][2]["m"] == ["min"] and s["xl"][s["tp"][2]["id"]][0]["memo"] == "미적분 · 3단원", s["tp"])
    bk = {"app": "system", "v": 7, "at": "2026-12-01", "data": S}
    p = OUT / "bk71.json"; p.write_text(json.dumps(bk, ensure_ascii=False), encoding="utf-8")
    c(pg, "#v-today .gear", 400)
    with pg.expect_file_chooser() as fc:
        c(pg, "#shc [data-import]", 200)
    fc.value.set_files(str(p)); pg.wait_for_timeout(300); mok(pg, 400)
    ok("G 7.1 백업 파일도 가져와서 옮김", st(pg)["v"] == 9 and st(pg)["ev"]["g1"]["link"] is True and [p["n"] for p in st(pg)["tp"]][:2] == ["러닝", "스키"])
    # 7.2 기록을 7.3으로: 테마를 걷어내고 종목 목록으로 ('운동' 테마가 앞, 주제 없는 테마는 사라짐)
    S8 = {"v": 8, "prof": {"name": "민", "bd": "", "d": "2026-12-01", "at": "x"}, "cfg": {}, "rt": [], "ev": {}, "rate": {}, "day": {},
          "th": [{"id": "t2", "n": "공부", "c": 2, "tp": [{"id": "q1", "n": "독서", "c": 2, "m": ["min"]}]}, {"id": "t1", "n": "운동", "c": 1, "tp": [{"id": "p1", "k": "run", "n": "러닝", "c": 2, "m": ["km", "min", "pace", "hr"]}, {"id": "p2", "k": "pull", "n": "턱걸이", "c": 1, "m": ["reps", "sets"]}]}, {"id": "t3", "n": "빈 테마", "c": 3, "tp": []}],
          "xl": {"p2": [{"id": "a", "d": "2026-12-12", "v": {"reps": 6, "sets": 2}}], "q1": [{"id": "b", "d": "2026-12-11", "v": {"min": 30}}]}, "tmr": {"tp": "p1", "at": 1}}
    pg.evaluate("s=>{localStorage.setItem('sys7',JSON.stringify(s))}", S8); pg.reload(); pg.wait_for_timeout(300)
    s = st(pg)
    ok("G 7.2 → 7.5: 판 9 · 테마 없음 · 종목 = 러닝 · 턱걸이 · 독서 (운동 먼저) · 기록 유지 · 시간 재기 칸 없음", s["v"] == 9 and "th" not in s and [p["n"] for p in s["tp"]] == ["러닝", "턱걸이", "독서"] and s["xl"]["p2"][0]["v"]["reps"] == 6 and "tmr" not in s, [s.get("tp"), s.get("tmr")])


# ───────────── 화면: 넘침 · 글자 · 누르는 칸 · 다크 · 하단 바 ─────────────
FONT_JS = """[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&!e.closest('#modal[hidden],#sheet[hidden]')}).filter(e=>parseFloat(getComputedStyle(e).fontSize)<11).map(e=>e.textContent.trim().slice(0,12)+'@'+getComputedStyle(e).fontSize)"""
TAP_JS = """[...document.querySelectorAll('button,a,input,summary')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&!e.closest('svg,.calg,.yg,.mapw,.r14,.cols,.ym,.u,.srch,.calbar')&&!e.classList.contains('sw')&&e.getAttribute('aria-hidden')!=='true'&&getComputedStyle(e).visibility!=='hidden'&&!(document.getElementById('sheet').hidden===false&&!e.closest('#sheet'))}).filter(e=>{const r=e.getBoundingClientRect();return r.height<40||r.width<40}).map(e=>(e.innerText||e.getAttribute('aria-label')||e.tagName).trim().slice(0,12)+'@'+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height))"""


def heavy():
    S = base(dd=[{"id": "g1", "n": "졸업", "d": "2027-05-19", "c": 5, "link": True, "at": "2026-12-01"}, {"id": "g2", "n": "첫 하프 마라톤 완주하는 날", "d": "2027-03-14", "c": 2, "link": True, "at": "2026-12-01"}],
             sg=[{"id": "s1", "n": "언제 어디서든 독해력 때문에 막히지 않는 상태", "c": "2026-12-01"}],
             items=[{"id": "i1", "k": "run", "n": "러닝", "th": "러닝", "m": ["km", "min", "pace", "hr"]}, {"id": "i2", "k": "bench", "n": "벤치프레스", "th": "근력", "m": ["kg", "reps", "sets", "vol"]}])
    S["ev"] = {"e1": {"t": "아주 긴 이름의 스터디 모임 정기 회의", "d": "2026-12-12", "ad": False, "a": 600, "b": 720, "rep": {"f": "w"}, "loc": "중앙 도서관 3층 열람실", "dir": "d2"},
               "e2": {"t": "여행", "d": "2026-12-11", "d2": "2026-12-13", "ad": True, "rep": {"f": "n"}, "dir": "d1"}, "e3": {"t": "치과", "d": "2026-12-14", "ad": False, "a": 900, "rep": {"f": "n"}}}
    S["xl"] = {"i1": [{"id": "a", "d": "2026-12-01", "v": {"km": 5, "min": 31, "hr": 166}}, {"id": "b", "d": "2026-12-08", "v": {"km": 6, "min": 36, "hr": 161}}]}
    S["lg"] = [{"id": "l1", "d": "2026-12-11", "t": "미적분 3단원", "dir": "d2", "min": 120, "memo": "긴 메모가 여기에 들어가요 " * 5, "at": "x"}]
    S["rate"] = {"2026-12-1" + str(i): {"g1": 1, "g2": 2} for i in range(0, 4)}
    S["rt"].append({"id": "r1", "n": "영어 단어 외우기 아주 긴 이름의 루틴", "t": 1260, "on": True, "days": []})
    return S


def layout(pg, ctx):
    for w, theme in [(402, "light"), (375, "dark"), (430, "light")]:
        pg.set_viewport_size({"width": w, "height": 874})
        S = heavy(); S["cfg"]["theme"] = theme
        boot(pg, at(2026, 12, 13, 9, 30), S)
        for v in ("today", "cal", "rec"):
            tab(pg, v)
            for m in [None]:
                views = ["y", "m", "l"] if v == "cal" else [None]
                for cv in views:
                    if cv:
                        c(pg, f'[data-calv="{cv}"]', 600)
                    tag = f"{w}{theme[0]}_{v}{'_' + cv if cv else ''}"
                    ok(f"H {tag} 넘침 없음", over(pg) <= 0, over(pg))
                    f = pg.evaluate(FONT_JS)
                    ok(f"H {tag} 11px보다 작은 글자 없음", not f, f[:6])
                    tp = pg.evaluate(TAP_JS)
                    ok(f"H {tag} 누르는 칸 40px 이상", not tp, tp[:6])
                    if w == 402:
                        shot(pg, tag, True)
        for k in ("frame", "set", "dd:g2", "eve:new|2026-12-13", "eve:new||g", "ev:e1|2026-12-12", "grow", "ws", "tpe:new", "tpe:i1", "cat", "xr:i1|new", "xr:i1|a", "rg:i1", "wkp:2026-12-12", "cs", "tips", "rt:sleep"):
            pg.evaluate(f"openSheet('{k}')"); pg.wait_for_timeout(350)
            tag = f"{w}{theme[0]}_sheet_{k.split(':')[0]}" + ("_g" if k.endswith("|g") else "_new" if k.endswith("|new") else "_rec" if k == "xr:i1|a" else "")
            sw = pg.evaluate("document.getElementById('shc').scrollWidth-document.getElementById('shc').clientWidth")
            ok(f"H {tag} 창 넘침 없음", sw <= 0, sw)
            f = pg.evaluate(FONT_JS)
            ok(f"H {tag} 작은 글자 없음", not f, f[:6])
            tp = pg.evaluate(TAP_JS)
            ok(f"H {tag} 누르는 칸 40px 이상", not tp, tp[:6])
            if w == 402:
                shot(pg, tag)
            pg.evaluate("closeSheet(true)")
        # 종목 화면: 러닝(코치 · 기록) · 벤치프레스
        pg.evaluate("commit(s=>{s.coach.tone='s';s.coach.rhr=58;s.tp[0].goal={km:10,pace:5.5,hr:150}})")
        for sub, rt in (("i1", "c"), ("i1", "s"), ("i1", "l"), ("i2", None)):
            pg.evaluate(f"pushTp('{sub}');RTAB='{rt or 's'}';render()"); pg.wait_for_timeout(350)
            tag = f"{w}{theme[0]}_page_{sub}{'_' + rt if rt else ''}"
            ok(f"H {tag} 넘침 없음", over(pg) <= 0, over(pg))
            f = pg.evaluate(FONT_JS)
            ok(f"H {tag} 11px보다 작은 글자 없음", not f, f[:6])
            tp = pg.evaluate(TAP_JS)
            ok(f"H {tag} 누르는 칸 40px 이상", not tp, tp[:6])
            if w == 402:
                shot(pg, tag, True)
            pg.evaluate("popTp()")
    pg.set_viewport_size({"width": 402, "height": 874})
    # 하단 바: 홈 화면 앱(sa)에서 짧은 화면도 화면 높이
    boot(pg, at(2026, 12, 13, 9, 30), base())
    tab(pg, "rec")
    pg.evaluate("document.documentElement.classList.add('sa')")
    ok("H 홈 화면 앱: 짧은 화면도 html 높이 = 화면", abs(pg.evaluate("document.documentElement.getBoundingClientRect().height") - 874) < 2, pg.evaluate("document.documentElement.getBoundingClientRect().height"))
    nb = pg.evaluate("document.getElementById('nav').getBoundingClientRect().bottom")
    ok("H 아래 탭은 화면 맨 아래에서 8px 떠 있음", abs(nb - (874 - 8)) < 1, nb)
    tops = set()
    for v in ("today", "cal", "rec", "today", "rec"):
        tab(pg, v)
        tops.add(round(pg.evaluate("document.getElementById('nav').getBoundingClientRect().top")))
    ok("H 탭을 오가도 아래 탭 위치 하나", len(tops) == 1, tops)


# ───────────── 10.0: 달력 탭 · 오늘 일정 단추 · 더하기 ─────────────
def caltab(pg):
    S = cstore([])
    S["rt"] = copy.deepcopy(BASE_RT)
    S["ev"] = {"e1": {"t": "치과", "d": "2026-12-16", "ad": False, "a": 870, "b": 930, "rep": {"f": "n"}, "loc": "강남", "memo": "", "url": "", "ex": [], "c": 3},
               "e2": {"t": "제주 여행", "d": "2026-12-16", "d2": "2026-12-18", "ad": True, "rep": {"f": "n"}, "loc": "", "memo": "", "url": "", "ex": [], "c": 1},
               "g1": {"t": "첫 마라톤", "d": "2027-03-01", "ad": True, "rep": {"f": "n"}, "loc": "", "memo": "", "url": "", "ex": [], "c": 5, "link": True, "at": "2026-12-01"}}
    S["ck"] = [{"id": "k1", "t": "서류 내기", "d": "2026-12-18", "memo": "", "at": "x"}]
    S["tp"].append({"id": "b", "k": "bench", "n": "벤치프레스", "c": 5, "m": ["kg", "reps", "sets", "vol"]})
    boot(pg, at(2026, 12, 16, 9, 0), S)
    ok("T 아래 탭 셋: 오늘 · 달력 · 운동", pg.evaluate("[...document.querySelectorAll('#nav button')].map(b=>b.dataset.v).join()") == "today,cal,rec")
    ok("T 오늘 탭엔 달력 · 할 일 · 평가가 없음", pg.locator("#v-today #calv, #v-today .rtc, #v-today .ckr").count() == 0 and pg.locator("#v-today #tdd .ddc").count() >= 1)
    ok("T 시계판 오른쪽 아래 '일정 2' 단추", pg.is_visible("#tevb") and "일정 2" in t(pg, "#tevb"))
    c(pg, "#tevb", 400)
    sv = t(pg, "#shp")
    ok("T 오늘 일정 창: 종일 · 시각 있는 일정만(루틴 빼고)", "오늘 일정" in sv and "제주 여행" in sv and "치과" in sv and "~ 오후 3:30 · 강남" in sv and "기상" not in sv and "취침" not in sv, sv[:200])
    c(pg, "#shc [data-open^='ev:e1']", 400)
    ok("T 일정을 누르면 그 일정 창이 위에 열리고 뒤로 돌아감", pg.locator("#shc #evf").count() == 1 and pg.locator("#shback").count() == 1)
    c(pg, "#shback", 300)
    ok("T 뒤로 → 오늘 일정", "오늘 일정" in t(pg, "#shh h1"))
    esc(pg)
    c(pg, '#nav [data-v="cal"]', 400)
    ok("T 달력 탭: 달력 · 할 일 · 오늘 평가", pg.is_visible("#v-cal") and pg.locator("#v-cal .calg").count() == 1 and "할 일" in t(pg, "#ctodo") and "서류 내기" in t(pg, "#ctodo") and "목표에 가까워졌나요" in t(pg, "#crate"))
    ok("T 날짜 목록 아래 세 단추(+ 일정 · + 챙김 · + 운동)는 없음", pg.locator(".dadd").count() == 0)
    c(pg, '#calv [data-cday="2026-12-18"]', 300)
    c(pg, "#caladd", 400)
    ok("T + : 고른 날(12월 18일) · 일정 · 할 일 (미래라 운동 없음)", "12월 18일" in t(pg, "#shh .hd") and pg.evaluate("[...document.querySelectorAll('#shc [data-addk]')].map(b=>b.textContent).join()") == "일정,할 일" and pg.locator("#shc #evf").count() == 1)
    c(pg, '#shc [data-addk="k"]', 300)
    ok("T 할 일로 바꾸면 할 일 칸 · 날짜는 그날", pg.locator("#shc #ckf").count() == 1 and pg.input_value("#ckd") == "2026-12-18")
    pg.fill("#ckt", "택배 보내기"); c(pg, "#cksave", 400)
    ok("T 할 일 더하기 → 저장 · 창 닫힘", any(x["t"] == "택배 보내기" and x["d"] == "2026-12-18" for x in st(pg)["ck"]) and not pg.is_visible("#sheet"))
    c(pg, '#calv [data-cday="2026-12-14"]', 300)
    c(pg, "#caladd", 400)
    ok("T 지난 날: 일정 · 운동 (할 일 없음)", pg.evaluate("[...document.querySelectorAll('#shc [data-addk]')].map(b=>b.textContent).join()") == "일정,운동")
    c(pg, '#shc [data-addk="w"]', 300)
    c(pg, '#shc [data-open^="xr:b|new|2026-12-14"]', 400)
    ok("T 운동 → 종목 → 기록 창(12월 14일) · 운동하면서 적기는 없음(지난 날)", pg.input_value("#xrd") == "2026-12-14" and pg.locator("#shc .xlive").count() == 0)
    pg.fill("#xrsets .srow [data-sk='kg']", "60"); pg.fill("#xrsets .srow [data-sk='r']", "8"); c(pg, "#xrsave", 500)
    ok("T 기록 남기면 창이 닫힘(더하기 창으로 돌아가지 않음)", not pg.is_visible("#sheet") and any(e["d"] == "2026-12-14" for e in st(pg)["xl"]["b"]))
    c(pg, '#calv [data-cday="2026-12-20"]', 300)
    ok("T 빈 날: '비어 있는 날이에요.'", "비어 있는 날이에요" in t(pg, "#dayl"))
    pg.evaluate("go('today')"); pg.wait_for_timeout(300)
    S2 = st(pg); S2["ev"] = {}
    boot(pg, at(2026, 12, 16, 9, 0), S2)
    ok("T 오늘 일정이 없으면 단추도 없음", not pg.is_visible("#tevb"))
    pg.evaluate("go('cal')"); pg.wait_for_timeout(200)
    ok("T 목표가 없으면 평가 카드도 없음", t(pg, "#crate") == "")
    ok("T 넘침 없음", over(pg) <= 0)


# ───────────── 10.0: 운동하면서 적기 · 쉬는 시간 · 묶음 ─────────────
def livesec(pg):
    S = cstore([])
    S["tp"] += [{"id": "b", "k": "bench", "n": "벤치프레스", "c": 5, "m": ["kg", "reps", "sets", "vol"]},
                {"id": "pu", "k": "pu", "n": "팔굽혀펴기", "c": 1, "m": ["reps", "sets"]},
                {"id": "pl", "k": "plank", "n": "플랭크", "c": 3, "m": ["sec"]},
                {"id": "wk", "k": "walk", "n": "걷기", "c": 4, "m": ["km", "min", "steps"]}]
    S["xl"]["b"] = [{"id": "b0", "d": "2026-12-12", "v": {"kg": 60, "reps": 8, "sets": 3, "tr": 24}, "s": [{"kg": 60, "r": 8}, {"kg": 60, "r": 8}, {"kg": 60, "r": 8}], "at": "1"}]
    boot(pg, at(2026, 12, 16, 18, 0), S)
    pg.evaluate("go('rec')"); pg.wait_for_timeout(300)
    ok("L 묶음이 없으면 칩 줄 없음 · 접어 둔 종목을 펼치면 맨 아래 '+ 묶음 만들기'", pg.locator(".grpc").count() == 0 and pg.locator('#rbody .tfoot [data-open="grp:new"]').count() == 0)
    c(pg, "#rbody .tmore", 300)
    ok("L 펼치면 범주 목록 · '접기'", pg.locator("#rbody .tpls .tpr").count() >= 3 and "접기" in t(pg, "#rbody .tmore"))
    c(pg, '#rbody .tfoot [data-open="grp:new"]', 400)
    ok("L 새 묶음 창: 걷기는 '보기만'", "세트로 적지 않아서" in t(pg, '#shc [data-gtp="wk"]') and "세트로 적지" not in t(pg, '#shc [data-gtp="b"]'))
    c(pg, "#grpsave", 200)
    ok("L 이름 없으면 막음", "이름을 적어 주세요" in t(pg, "#toasts") and not st(pg).get("grp"))
    pg.fill("#grpn", "가슴 하는 날")
    for i in ("pu", "b", "wk"):
        c(pg, f'#shc [data-gtp="{i}"]', 200)
    ok("L 누른 순서대로 번호(1 · 2 · 3)", [t(pg, f'#shc [data-gtp="{i}"] .gnum') for i in ("pu", "b", "wk")] == ["1", "2", "3"])
    c(pg, '#shc [data-gtp="pu"]', 200)
    c(pg, '#shc [data-gtp="pu"]', 200)
    ok("L 빼고 다시 누르면 맨 뒤로, 이름은 그대로", [t(pg, f'#shc [data-gtp="{i}"] .gnum') for i in ("b", "wk", "pu")] == ["1", "2", "3"] and pg.input_value("#grpn") == "가슴 하는 날")
    c(pg, "#grpsave", 400)
    g = st(pg)["grp"]
    ok("L 묶음 저장 · 고른 묶음이 됨", len(g) == 1 and g[0]["ps"] == ["b", "wk", "pu"] and "가슴 하는 날" in t(pg, ".grpc button.on"))
    ok("L 묶음을 고르면 그 종목만(순서대로) · 운동 시작 · 고치기", pg.evaluate("[...document.querySelectorAll('#rbody .tpg .tpt')].map(b=>b.dataset.tp).join()") == "b,wk,pu" and pg.is_visible("[data-lgrp]") and "고치기" in t(pg, "#rbody .gedit"))
    c(pg, "[data-lgrp]", 500)
    L = st(pg).get("live")
    ok("L 운동 시작: 세트로 적는 종목만(벤치 · 팔굽혀펴기)", L and L["ps"] == ["b", "pu"] and pg.is_visible("#live"))
    ok("L 첫 화면: 벤치 · 지난번 60kg × 8 · 8 · 8 · 입력은 지난번 첫 세트(60 · 8)", "벤치프레스" in t(pg, "#live .lvt h1") and "60kg × 8 · 8 · 8" in t(pg, "#live .lvt") and pg.input_value('#live [data-lk="kg"]') == "60" and pg.input_value('#live [data-lk="r"]') == "8")
    ok("L 쉬는 시간 기본 90초 · '적고 쉬기 · 90초'", "on" in (pg.get_attribute('#live [data-lrest="90"]', "class") or "") and "적고 쉬기 · 90초" in t(pg, "#lvlog"))
    c(pg, '#live [data-lst="kg|1"]', 150)
    ok("L + 단추: 2.5kg 올림", pg.input_value('#live [data-lk="kg"]') == "62.5")
    c(pg, "#lvlog", 400)
    s = st(pg); rid = s["live"]["rid"].get("b"); e = next((x for x in s["xl"]["b"] if x["id"] == rid), None)
    ok("L 적고 쉬기: 오늘 기록에 바로 들어감(62.5 × 8)", e and e["d"] == "2026-12-16" and e["s"] == [{"kg": 62.5, "r": 8}] and e["v"]["sets"] == 1)
    R = s["live"]["rest"]
    ok("L 쉬는 시간 시작: 90초 · 끝나는 시각으로 잼", R and R["dur"] == 90 and abs(R["end"] - pg.evaluate("Date.now()") - 90000) < 2000 and "쉬는 중" in t(pg, "#lvr") and "1:30" in t(pg, "#lrt"))
    c(pg, "#lrplus", 200)
    ok("L +30초", "2:00" in t(pg, "#lrt"))
    pg.evaluate("S.live.rest.end=Date.now()-12000;save();renderLive()"); pg.wait_for_timeout(200)
    ok("L 쉬는 시간 끝: 화면 색 · '2세트 할 차례예요' · +0:12", pg.evaluate("document.getElementById('live').classList.contains('rdone')") and "2세트 할 차례예요" in t(pg, "#lvr") and "+0:12" in t(pg, "#lrt"))
    c(pg, "#lrstop", 200)
    ok("L 확인 → 쉬는 시간 닫힘", st(pg)["live"]["rest"] is None and pg.locator("#lvr").count() == 0 and not pg.evaluate("document.getElementById('live').classList.contains('rdone')"))
    ok("L 다음 세트 입력은 방금 세트 그대로(62.5 · 8)", pg.input_value('#live [data-lk="kg"]') == "62.5" and "2 / 3세트" in t(pg, "#live .lvn"))
    c(pg, '#live [data-lrest="60"]', 200)
    ok("L 쉬는 시간 60초로 바꾸면 종목에 기억", next(p for p in st(pg)["tp"] if p["id"] == "b").get("rest") == 60 and "적고 쉬기 · 60초" in t(pg, "#lvlog"))
    pg.fill('#live [data-lk="r"]', "6"); c(pg, "#lvlog", 300)
    e = next(x for x in st(pg)["xl"]["b"] if x["id"] == rid)
    ok("L 두 번째 세트 · 요약 수치 다시 계산", e["s"] == [{"kg": 62.5, "r": 8}, {"kg": 62.5, "r": 6}] and e["v"]["sets"] == 2 and e["v"]["tr"] == 14 and st(pg)["live"]["rest"]["dur"] == 60)
    c(pg, '#live [data-lsdel="1"]', 300); mok(pg, 300)
    pg.locator("#modal .warn").first.click() if pg.is_visible("#modal") else None
    pg.wait_for_timeout(300)
    e = next(x for x in st(pg)["xl"]["b"] if x["id"] == rid)
    ok("L 세트 지우기", e["s"] == [{"kg": 62.5, "r": 8}] and e["v"]["sets"] == 1)
    pg.fill('#live [data-lk="kg"]', "")
    c(pg, "#lvlog", 200)
    ok("L 무게가 비면 막음", "무게를 넣어 주세요" in t(pg, "#toasts"))
    c(pg, '#live .lvnx', 300)
    ok("L 다음 종목: 팔굽혀펴기 · 처음 하는 종목 · 입력 하나(횟수)", "팔굽혀펴기" in t(pg, "#live .lvt h1") and "처음 하는 종목" in t(pg, "#live .lvt") and pg.locator("#live [data-lk]").count() == 1)
    c(pg, '#live [data-lst="r|1"]', 150)
    ok("L 빈 칸에서 + 는 10회부터", pg.input_value('#live [data-lk="r"]') == "10")
    c(pg, "#lvlog", 300)
    c(pg, "#lvdown", 300)
    ok("L 접기 → 탭 위 막대(쉬는 중)", not pg.is_visible("#live") and pg.is_visible("#lbar") and "쉬는 중" in t(pg, "#lbar"))
    ok("L 막대가 있어도 넘침 없음", over(pg) <= 0)
    boot(pg, at(2026, 12, 16, 18, 10), keep=True)
    ok("L 다시 열면(30분 안) 운동 화면을 이어서", pg.is_visible("#live") and "팔굽혀펴기" in t(pg, "#live .lvt h1"))
    c(pg, ".lvps .lvplan", 400)
    ok("L 계획 창: 더할 수 있는 건 플랭크만(걷기 · 이미 넣은 건 빼고)", pg.evaluate("[...document.querySelectorAll('#shc [data-pla]')].map(b=>b.dataset.pla).join()") == "pl" and "오늘 계획" in t(pg, "#shh h1"))
    c(pg, '#shc [data-pla="pl"]', 300); c(pg, "#plgo", 400)
    c(pg, '#live [data-li="2"]', 300)
    ok("L 플랭크가 더해지고 그 종목으로", st(pg)["live"]["ps"] == ["b", "pu", "pl"] and "플랭크" in t(pg, "#live .lvt h1") and "초" in t(pg, "#live .lsv"))
    c(pg, "#lvend", 500)
    sv = t(pg, "#live")
    ok("L 끝내기: 수고했어요 · 2종목 · 2세트 · 해설", "수고했어요" in sv and "2종목 · 2세트" in sv and "벤치프레스" in sv and "팔굽혀펴기" in sv and st(pg).get("live") is None)
    c(pg, "#lvclose", 400)
    tab(pg, "rec")
    ok("L 닫기 → 막대 없음 · 운동 탭엔 해설 카드 없음", not pg.is_visible("#live") and not pg.is_visible("#lbar") and pg.locator("#rbody .talk").count() == 0)
    ok("L 운동 탭 칸에 오늘 기록", "오늘" in t(pg, '#rbody [data-tp="pu"]'))
    # 세트가 없으면 그냥 닫음
    pg.evaluate("liveStart(['pl'])"); pg.wait_for_timeout(300)
    c(pg, "#lvend", 300)
    ok("L 세트 없이 끝내기 → 묻기", pg.is_visible("#modal") and "적은 세트가 없어요" in t(pg, "#modal"))
    pg.locator("#modal button").first.click(); pg.wait_for_timeout(300)
    ok("L 끝내기 → 닫힘 · 기록 없음", not pg.is_visible("#live") and st(pg).get("live") is None and not st(pg)["xl"].get("pl"))
    # 기록 창에서 한 종목 시작
    pg.evaluate("pushTp('b')"); pg.wait_for_timeout(300)
    c(pg, '#tpact [data-open="xr:b|new"]', 400)
    c(pg, "#shc .xlive", 500)
    ok("L 기록 창 '운동하면서 적기' → 벤치 하나로 시작", pg.is_visible("#live") and st(pg)["live"]["ps"] == ["b"] and not pg.is_visible("#sheet"))
    c(pg, "#lvdown", 200)
    # 종목을 지우면 묶음 · 운동 중에서도 빠짐
    pg.evaluate("go('rec')"); pg.wait_for_timeout(200)
    pg.evaluate("pushTp('b')"); pg.wait_for_timeout(300)
    c(pg, "#tpb #tpdel", 300); pg.locator("#modal .warn").first.click(); pg.wait_for_timeout(400)
    s = st(pg)
    ok("L 종목을 지우면 묶음에서 빠지고 운동 중도 닫힘", s["grp"][0]["ps"] == ["wk", "pu"] and s.get("live") is None and pg.is_hidden("#lbar"))
    # 묶음 지우기
    pg.evaluate("go('rec')"); pg.wait_for_timeout(200)
    ok("L 다시 열면 묶음은 '전체'로", "전체" in t(pg, ".grpc button.on"))
    c(pg, '.grpc button[data-grpf]:not([data-grpf=""])', 300)
    c(pg, "#rbody .gedit", 400)
    c(pg, "#grpdel", 300)
    ok("L 묶음 지우기는 종목과 기록이 그대로라고 알림", "종목과 기록은 그대로" in t(pg, "#modal"))
    pg.locator("#modal .warn").first.click(); pg.wait_for_timeout(400)
    ok("L 마지막 묶음을 지우면 전체로 · 칩 줄도 사라짐", st(pg)["grp"] == [] and pg.evaluate("GRPF") == "" and pg.locator("#rbody .grpc").count() == 0 and t(pg, "#rbody .sech h2") == "자주 하는 종목")
    # 잘못된 저장값 다듬기
    bad = st(pg); bad["grp"] = [{"id": "x", "n": "", "ps": ["pu"]}, {"id": "y", "n": "되는 것", "ps": ["pu", "zz", "pu"]}, "쓰레기"]
    bad["live"] = {"at": "2026-12-16T09:00:00.000Z", "d": "2026-12-16", "ps": ["pu", "wk", "zz"], "i": 9, "rid": {"pu": "nope"}, "rest": {"end": "x", "dur": 7}, "t": pg.evaluate("Date.now()"), "g": 3}
    bad["tp"][-1]["rest"] = 45
    boot(pg, at(2026, 12, 16, 18, 30), bad)
    s = st(pg)
    ok("L 불러올 때 다듬기: 빈 이름 묶음 · 없는 종목 · 겹침 · 이상한 쉬는 시간 · 운동 중 칸", s["grp"] == [{"id": "y", "n": "되는 것", "ps": ["pu"]}] and s["live"]["ps"] == ["pu"] and s["live"]["i"] == 0 and s["live"]["rid"] == {} and s["live"]["rest"] is None and s["live"]["g"] == "" and "rest" not in s["tp"][-1])
    old = st(pg); old["live"]["t"] = pg.evaluate("Date.now()") - 7 * 3600e3
    boot(pg, at(2026, 12, 16, 18, 30), old)
    ok("L 6시간 넘게 손대지 않은 운동은 닫힘", st(pg).get("live") is None and not pg.is_visible("#live"))


# ───────────── 10.0: 오늘 계획 · 다음 종목 바로 · 나중에 하기 ─────────────
def plan10(pg):
    S = cstore([])
    S["tp"] += [{"id": "b", "k": "bench", "n": "벤치프레스", "c": 5, "m": ["kg", "reps", "sets", "vol"]},
                {"id": "pu", "k": "pu", "n": "팔굽혀펴기", "c": 1, "m": ["reps", "sets"]},
                {"id": "pl", "k": "plank", "n": "플랭크", "c": 3, "m": ["sec"]}]
    S["xl"]["b"] = [{"id": "b0", "d": "2026-12-12", "v": {"kg": 60, "reps": 8, "sets": 2, "tr": 16}, "s": [{"kg": 60, "r": 8}, {"kg": 60, "r": 8}], "at": "1"}]
    boot(pg, at(2026, 12, 16, 18, 0), S)
    pg.evaluate("go('rec')"); pg.wait_for_timeout(300)
    ok("PL 운동 탭 '운동하기' (종목 머리 오른쪽)", "운동하기" in t(pg, "#rbody .sech"))
    c(pg, '#rbody .sech [data-open="lplan"]', 400)
    ok("PL 빈 계획: 종목을 차례로 누르라는 말 · 시작 단추 없음", "차례로 눌러요" in t(pg, "#shc") and pg.locator("#plgo").count() == 0)
    for i in ("pu", "b", "pl"):
        c(pg, f'#shc [data-pla="{i}"]', 200)
    rows = lambda: pg.evaluate("[...document.querySelectorAll('#shc .plr')].map(r=>r.querySelector('.m b').textContent+':'+r.querySelector('.pls b').textContent).join()")
    ok("PL 누른 차례 · 세트 수는 지난번(벤치 2) 아니면 3", rows() == "팔굽혀펴기:3세트,벤치프레스:2세트,플랭크:3세트", rows())
    c(pg, '#shc [data-pln="pu|-1"]', 200); c(pg, '#shc [data-plm="b|-1"]', 200)
    ok("PL 세트 줄이기 · 앞으로 옮기기", rows() == "벤치프레스:2세트,팔굽혀펴기:2세트,플랭크:3세트", rows())
    ok("PL 맨 앞은 앞으로 못 감", pg.is_disabled('#shc [data-plm="b|-1"]'))
    c(pg, "#plgo", 500)
    L = st(pg)["live"]
    ok("PL 시작: 계획대로", L["ps"] == ["b", "pu", "pl"] and L["n"] == {"b": 2, "pu": 2, "pl": 3} and pg.is_visible("#live") and "1 / 2세트" in t(pg, "#live .lvn"))
    ok("PL 종목 칩에 0/2", pg.evaluate("[...document.querySelectorAll('#live .lvps [data-li] span')].map(s=>s.textContent).join()") == "0/2,0/2,0/3")
    c(pg, "#lvlog", 300); c(pg, "#lrstop", 200); c(pg, "#lvlog", 400)
    ok("PL 정한 세트를 채우면 다음 종목이 바로 · 쉬는 시간은 그대로", "팔굽혀펴기" in t(pg, "#live .lvt h1") and st(pg)["live"]["rest"] is not None and "벤치프레스 끝 · 다음은 팔굽혀펴기" in t(pg, "#toasts"))
    ok("PL 쉬는 중에 다음 세트를 알려 줌", "다음 팔굽혀펴기 1세트" in t(pg, "#lvr"))
    ok("PL 끝난 종목은 칩에 표시", "dn" in (pg.get_attribute('#live [data-li="0"]', "class") or ""))
    ok("PL 지금 종목을 나중에: '이건 나중에 하고 먼저 · 플랭크'", "이건 나중에 하고 먼저" in t(pg, "#live .lvnx") and "플랭크" in t(pg, "#live .lvnx"))
    c(pg, "#live .lvnx", 300)
    for _ in range(3):
        if not pg.input_value('#live [data-lk="sec"]'):
            c(pg, '#live [data-lst="sec|1"]', 100)
        c(pg, "#lvlog", 300)
        if pg.locator("#lrstop").count():
            c(pg, "#lrstop", 150)
    ok("PL 플랭크를 다 하면 넘겨 둔 팔굽혀펴기로 돌아옴", "팔굽혀펴기" in t(pg, "#live .lvt h1"))
    for _ in range(2):
        if not pg.input_value('#live [data-lk="r"]'):
            c(pg, '#live [data-lst="r|1"]', 100)
        c(pg, "#lvlog", 300)
        if pg.locator("#lrstop").count():
            c(pg, "#lrstop", 150)
    ok("PL 모두 하면 '계획한 운동을 다 했어요' · 쉬지 않음", "계획한 운동을 다 했어요" in t(pg, "#live .lvall") and st(pg)["live"]["rest"] is None)
    c(pg, ".lvps .lvplan", 400)
    ok("PL 운동 중 계획 창: 한 종목은 '끝' · 뺄 수 없음", "2세트 했어요 · 끝" in t(pg, "#shc .plr") and pg.locator("#shc [data-plx]").count() == 0)
    c(pg, '#shc [data-pln="pu|1"]', 200); c(pg, "#plgo", 400)
    ok("PL 세트를 늘리면 다시 할 차례 · 알림 사라짐", pg.locator("#live .lvall").count() == 0 and "3 / 3세트" in t(pg, "#live .lvn"))
    c(pg, "#lvdown", 300)
    ok("PL 운동 탭: '운동 이어 하기'", "운동 이어 하기" in t(pg, "#rbody .sech"))
    c(pg, "#lvgo", 300)
    ok("PL 이어 하기 → 운동 화면", pg.is_visible("#live"))
    c(pg, "#lvend", 500)
    ok("PL 끝내기: 3종목 · 7세트", "3종목 · 7세트" in t(pg, "#live .lvdone"))
    c(pg, "#lvclose", 300)
    ok("PL 넘침 없음", over(pg) <= 0)


def tab101(pg):
    """10.1 운동 탭: 성장 그래프(12.2, 그 전엔 코치 한 줄과 이번 주 한 줄) · 자주 하는 종목(최근 4주) · 접어 둔 종목(범주마다 선) · 별표 없음"""
    S = cstore([])
    S["tp"] += [{"id": "pu", "k": "pu", "n": "팔굽혀펴기", "c": 3, "m": ["reps", "sets", "tr"], "fav": 1},
                {"id": "pull", "k": "pull", "n": "턱걸이", "c": 4, "m": ["reps", "sets", "tr"]},
                {"id": "pl", "k": "plank", "n": "플랭크", "c": 6, "m": ["sec", "sets", "ts"]},
                {"id": "sq", "k": "sq0", "n": "맨몸 스쿼트", "c": 1, "m": ["reps", "sets", "tr"]},
                {"id": "lp", "k": "legp", "n": "레그프레스", "c": 1, "m": ["kg", "reps", "sets", "vol", "e1rm", "tr"]},
                {"id": "my", "n": "버피", "c": 6, "m": ["x1"], "cm": [{"k": "x1", "n": "횟수", "u": "회"}]}]
    S["xl"]["run"] = [{"id": "r1", "d": "2026-12-15", "v": {"km": 3.62, "min": 33.9, "hr": 148}, "at": "1"}, {"id": "r2", "d": "2026-12-16", "v": {"km": 3.45, "min": 33.1, "hr": 146}, "at": "2"}, {"id": "r3", "d": "2026-12-17", "v": {"km": 4.25, "min": 40.38, "hr": 155}, "at": "3"}]
    S["xl"]["pu"] = [{"id": "p1", "d": "2026-12-16", "s": [{"r": 10}, {"r": 14}, {"r": 11}, {"r": 10}, {"r": 5}], "v": {"sets": 5, "tr": 50, "reps": 14}, "at": "1"}]
    S["xl"]["lp"] = [{"id": "l1", "d": "2026-10-01", "s": [{"kg": 80, "r": 10}], "v": {"kg": 80, "reps": 10, "sets": 1}, "at": "1"}]
    boot(pg, at(2026, 12, 17, 19, 41), S); tab(pg, "rec")
    ok("A 맨 위: 코치 줄 없음(친구가 맡음) · 해설 카드 없음 · 성장 그래프와 네 가지 높이", pg.locator("#rbody .mot").count() == 0 and pg.locator("#rbody .talk").count() == 0 and pg.locator("#rbody > .gwb svg.gwc").count() == 1 and all(x in t(pg, "#rbody .gwp") for x in ("실력", "운동량", "꾸준함", "목표")), [t(pg, "#rbody .mot"), t(pg, "#rbody .gwb")])
    tops = pg.evaluate("[...document.querySelectorAll('#rbody .tpg .tpt')].map(b=>b.dataset.tp)")
    ok("A 자주 하는 종목 = 최근 4주에 한 것만, 범주 순서(러닝 · 팔굽혀펴기) · 별표가 있어도 기록 없으면 위로 안 올라옴", tops == ["run", "pu"] and "자주 하는 종목" in t(pg, "#rbody .sech h2"), tops)
    ok("A 큰 칸: 러닝 4.25km · 오늘 · 40분 / 팔굽혀펴기 50회 · 어제 · 5세트", t(pg, '#rbody [data-tp="run"] .tpv') == "4.25km" and "오늘 · 40분" in t(pg, '#rbody [data-tp="run"] small') and t(pg, '#rbody [data-tp="pu"] .tpv') == "50회" and "어제 · 5세트" in t(pg, '#rbody [data-tp="pu"] small'))
    ok("A 별표 없음(칸 · 종목 화면) · 나머지 5개는 접힘 '종목 5개 더' · 목록 · 담기 버튼 숨김", pg.locator("#rbody [data-fav], #rbody .star").count() == 0 and "종목 5개 더" in t(pg, "#rbody .tmore") and pg.get_attribute("#rbody .tmore", "aria-expanded") == "false" and pg.locator("#rbody .tpls").count() == 0 and pg.locator("#rbody .tfoot").count() == 0)
    c(pg, "#rbody .tmore", 300)
    G = pg.evaluate("[...document.querySelectorAll('#rbody .tpgp')].map(g=>[g.querySelector('.tpc').textContent,[...g.querySelectorAll('.tpr')].map(b=>b.dataset.tp)])")
    ok("A 펼치면 범주마다 이름과 선: 하체(맨몸 스쿼트 · 레그프레스, 담은 순서) · 등 · 팔 · 몸통 · 직접 만든 종목", [g[0] for g in G] == ["하체", "등 · 팔", "몸통", "직접 만든 종목"] and G[0][1] == ["sq", "lp"] and G[1][1] == ["pull"] and G[2][1] == ["pl"] and G[3][1] == ["my"], G)
    ok("A 범주 사이 선(위 테두리) · 접기 · 아래 '+ 종목 담기' · '+ 묶음 만들기'", pg.evaluate("getComputedStyle(document.querySelectorAll('#rbody .tpgp')[1]).borderTopWidth") == "1px" and "접기" in t(pg, "#rbody .tmore") and pg.locator('#rbody .tfoot [data-open="cat"]').count() == 1 and pg.locator('#rbody .tfoot [data-open="grp:new"]').count() == 1)
    ok("A 오래전 기록은 날짜로(레그프레스 '77일 전' 같은 말) · 기록 없는 줄은 날짜 없음", re.search(r"\d+일 전|\d+주 전|\d+달 전|\d+개월 전", t(pg, '#rbody [data-tp="lp"]')) is not None and t(pg, '#rbody [data-tp="pull"] small') == "", [t(pg, '#rbody [data-tp="lp"]'), t(pg, '#rbody [data-tp="pull"]')])
    c(pg, '#rbody [data-tp="pull"]', 500)
    ok("A 목록 줄을 누르면 그 종목 화면 · 오른쪽 위엔 + 하나(별표 없음)", pg.evaluate("SUB") == "pull" and pg.locator("#tpact button").count() == 1 and pg.locator("#tpact [data-fav]").count() == 0)
    pg.evaluate("popTp()"); pg.wait_for_timeout(300)
    ok("A 돌아오면 펼친 채 그대로(같은 실행 동안)", pg.locator("#rbody .tpls").count() == 1)
    c(pg, "#rbody .tmore", 300)
    ok("A 접기 → 다시 접힘", pg.locator("#rbody .tpls").count() == 0 and "종목 5개 더" in t(pg, "#rbody .tmore"))
    c(pg, "#rbody .gwb", 450)
    ok("A 성장 그래프를 누르면 성장 창 · 맨 아래 줄에 이번 주 3일 운동", t(pg, "#shh h1") == "성장" and "이번 주 3일 운동" in t(pg, '#shc [data-open="ws"]'), t(pg, '#shc [data-open="ws"]'))
    c(pg, '#shc [data-open="ws"]', 450)
    ok("A 그 줄을 누르면 운동 통계", "운동 통계" in t(pg, "#shh h1")); pg.evaluate("closeSheet(true)"); pg.wait_for_timeout(250)
    # 4주 안에 기록이 없으면: 가장 최근에 한 것부터 4개까지 큰 칸
    S2 = json.loads(json.dumps(S)); S2["xl"]["run"] = [{"id": "r0", "d": "2026-09-01", "v": {"km": 5, "min": 30}, "at": "1"}]; S2["xl"]["pu"] = [{"id": "p0", "d": "2026-10-20", "s": [{"r": 10}], "v": {"sets": 1, "tr": 10}, "at": "1"}]
    boot(pg, at(2026, 12, 17, 9, 0), S2); tab(pg, "rec")
    ok("A 최근 4주 기록이 없으면 마지막으로 한 순서로 큰 칸(팔굽혀펴기 · 레그프레스 · 러닝)", pg.evaluate("[...document.querySelectorAll('#rbody .tpg .tpt')].map(b=>b.dataset.tp)") == ["pu", "lp", "run"], pg.evaluate("[...document.querySelectorAll('#rbody .tpg .tpt')].map(b=>b.dataset.tp)"))
    # 순서: 같은 범주 안에선 최근 4주에 많이 한 것이 앞 (계획 · 묶음 창도 같은 순서)
    S3 = json.loads(json.dumps(S)); S3["xl"]["sq"] = [{"id": f"s{i}", "d": f"2026-12-1{i}", "s": [{"r": 20}], "v": {"sets": 1, "tr": 20}, "at": "1"} for i in range(1, 4)]; S3["xl"]["lp"] = [{"id": "l9", "d": "2026-12-10", "s": [{"kg": 80, "r": 10}], "v": {"kg": 80, "reps": 10, "sets": 1}, "at": "1"}]
    boot(pg, at(2026, 12, 17, 9, 0), S3); tab(pg, "rec")
    ok("A 같은 범주 안에선 많이 한 것이 앞(맨몸 스쿼트 3번 · 레그프레스 1번) · 범주는 담기 목록 순서", pg.evaluate("[...document.querySelectorAll('#rbody .tpg .tpt')].map(b=>b.dataset.tp)") == ["run", "sq", "lp", "pu"] and pg.evaluate("tpSorted().map(p=>p.id).join()") == "run,sq,lp,pu,pull,pl,my", pg.evaluate("tpSorted().map(p=>p.id).join()"))
    # 묶음이 생기면 칩 줄이 나오고, 묶음을 고르면 그 종목만 큰 칸
    S4 = json.loads(json.dumps(S)); S4["grp"] = [{"id": "g1", "n": "하체 날", "ps": ["sq", "lp"]}]
    boot(pg, at(2026, 12, 17, 9, 0), S4); tab(pg, "rec")
    ok("A 묶음이 있으면 칩 줄(전체 · 하체 날 · + 묶음) · '+ 묶음 만들기'는 목록 아래에서 빠짐", pg.locator("#rbody .grpc button").all_inner_texts() == ["전체", "하체 날", "+ 묶음"])
    c(pg, '#rbody [data-grpf="g1"]', 300)
    ok("A 묶음을 고르면 머리가 묶음 이름 · 그 종목만 큰 칸 · 운동 시작 · 묶음 고치기 · 접는 줄 없음", t(pg, "#rbody .sech h2") == "하체 날" and pg.evaluate("[...document.querySelectorAll('#rbody .tpg .tpt')].map(b=>b.dataset.tp)") == ["sq", "lp"] and pg.locator("#rbody [data-lgrp]").count() == 1 and pg.locator("#rbody .gedit").count() == 1 and pg.locator("#rbody .tmore").count() == 0)
    # 375 폭에서 머리 줄 · 큰 칸 글자가 넘치지 않음
    pg.set_viewport_size({"width": 375, "height": 812}); c(pg, '#rbody [data-grpf=""]', 300)
    ov = pg.evaluate("[...document.querySelectorAll('#rbody .sech,#rbody .tpt>*,#rbody .gwb,#rbody .gwb .glh>*,#rbody .gwp>*>*')].filter(e=>e.scrollWidth>e.clientWidth+1).length")
    ok("A 375 폭: 머리 줄 · 큰 칸 글자 · 성장 카드가 넘치지 않음(칸 속 빛 알맹이는 잘려서 셈하지 않음)", ov == 0, ov)

def coach101(pg):
    """10.1.1 코치 한 줄: 상황에 맞춰 · 다듬은 해요체 · 번역투 짜임 없음 · 앞날 점치지 않음"""
    S = cstore([])
    S.setdefault("cfg", {})["nopet"] = 1  # 친구를 쉬게 하면 예전 코치 한 줄이 나온다
    S["tp"] += [{"id": "pu", "k": "pu", "n": "팔굽혀펴기", "c": 3, "m": ["reps", "sets", "tr"]}, {"id": "bw", "k": "bw", "n": "몸무게", "c": 5, "m": ["bw"]}]
    S["rt"] = [{"id": "wake", "key": "wake", "n": "기상", "t": 420, "on": False, "days": []}, {"id": "sleep", "key": "sleep", "n": "취침", "t": 1350, "t2": 1410, "on": True, "days": []},
               {"id": "r1", "n": "reading", "t": 380, "t2": 420, "on": True, "days": []}, {"id": "r2", "n": "운동(근력)", "t": 670, "t2": 710, "on": True, "days": []},
               {"id": "r3", "n": "운동(러닝)", "t": 1110, "t2": 1170, "on": True, "days": []}, {"id": "r4", "n": "Learn some guitar", "t": 810, "t2": 1050, "on": True, "days": []}]
    boot(pg, at(2026, 12, 19, 16, 0), S); tab(pg, "rec")
    L = pg.evaluate("Object.values(COACH).flat()")
    bad = [x for x in L if not x.endswith("요.") or any(w in x for w in ("아니라", "만들어", "진짜", "까지가", "될 거", "할 거", "예정", "코치"))]
    ok("C 모든 줄이 해요체로 끝남 · 번역투 짜임('A가 아니라 B' · '~를 만든다' · '진짜') · 앞날 말 없음", not bad and len(L) >= 40, bad)
    ok("C 기록이 하나도 없으면 시작하는 말 · 몸무게만 있어도 같음", pg.evaluate("coachCtx().k") == "first" and t(pg, "#rbody .mot") in pg.evaluate("COACH.first"))
    S["xl"]["bw"] = [{"id": "b1", "d": "2026-12-18", "v": {"bw": 70}, "at": "1"}]
    boot(pg, at(2026, 12, 19, 16, 0), S); tab(pg, "rec")
    ok("C 몸무게 기록은 운동으로 안 셈", pg.evaluate("coachCtx().k") == "first")
    S["xl"]["run"] = [{"id": f"r{i}", "d": f"2026-12-1{i}", "v": {"km": 4, "min": 35}, "at": "1"} for i in (5, 6, 7)]
    def ctx(d, h, m):
        boot(pg, at(2026, 12, d, h, m), S); tab(pg, "rec")
        return pg.evaluate("coachCtx()"), t(pg, "#rbody .mot")
    c1, l1 = ctx(17, 19, 41); ok("C 오늘 했고 사흘 연속 → '사흘째' 또는 '사흘 연속'", c1["k"] == "done3" and ("사흘째" in l1 or "사흘 연속" in l1), l1)
    c1, l1 = ctx(18, 10, 0); ok("C 사흘 하고 다음 날 아침 → 근력 운동은 가볍게(루틴 이름 '운동(근력)' → '근력 운동')", c1["k"] == "rest3x" and "근력 운동" in l1 and "사흘" in l1, l1)
    c1, l1 = ctx(19, 11, 40); ok("C 근력 운동 시간 안 → 지금은 근력 운동 시간", c1["k"] == "nowStr" and l1.startswith("지금은 근력 운동 시간이에요."), l1)
    c1, l1 = ctx(19, 16, 24); ok("C 러닝이 남은 오후 → 시각과 이름(오후 6:30 · 러닝이)", c1["k"] == "later" and "오후 6:30" in l1 and "러닝" in l1, l1)
    c1, l1 = ctx(19, 17, 50); ok("C 러닝 40분 전 → '40분'", c1["k"] == "soon" and "40분" in l1 and "러닝" in l1, l1)
    c1, l1 = ctx(19, 18, 50); ok("C 러닝 시간 안 → 지금은 러닝 시간 · 달리기 말", c1["k"] == "nowRun" and l1.startswith("지금은 러닝 시간이에요."), l1)
    c1, l1 = ctx(19, 23, 0); ok("C 취침 뒤 → 잘 시간 말", c1["k"] == "night" and l1 in pg.evaluate("COACH.night"), l1)
    c1, l1 = ctx(20, 2, 0); ok("C 자정 넘어 기상 전 → 잘 시간 말", c1["k"] == "night", l1)
    c1, l1 = ctx(21, 15, 0); ok("C 사흘 쉬고 러닝이 남음 → '사흘 쉬었어요' · 오후 6:30 러닝은", c1["k"] == "gapx" and l1.startswith("사흘 쉬었어요.") and "오후 6:30 러닝은" in l1, l1)
    c1, l1 = ctx(26, 15, 0); ok("C 여드레 쉼 → 오랜만", c1["k"] == "longx" and l1.startswith("오랜만이에요."), l1)
    ok("C 조사: 러닝이 · 근력 운동이 · 요가가 / 러닝은 · 요가는 / 러닝을 · 요가를", pg.evaluate("[jo('러닝','이','가'),jo('근력 운동','이','가'),jo('요가','이','가'),jo('러닝','은','는'),jo('요가','은','는'),jo('러닝','을','를'),jo('요가','을','를')].join()") == "러닝이,근력 운동이,요가가,러닝은,요가는,러닝을,요가를")
    ok("C 운동 루틴 알아보기: '운동(러닝)' '헬스' '요가' 예 / 'Learn some guitar' 'reading' '독서' 아니오", pg.evaluate("['운동(러닝)','헬스','요가','Learn some guitar','reading','독서'].map(n=>RTW.test(n))") == [True, True, True, False, False, False])
    # 루틴이 없으면: 쉰 날수에 맞춰, 아니면 기본 말 (같은 날엔 같은 말)
    S["rt"] = [r for r in S["rt"] if not r.get("n", "").startswith("운동")]
    c1, l1 = ctx(18, 15, 0); ok("C 루틴 없이 사흘 연속 다음 날 → '어제까지 사흘 연속' 또는 '사흘 내리'", c1["k"] == "rest3" and "사흘" in l1, l1)
    c1, l1 = ctx(21, 15, 0); ok("C 루틴 없이 사흘 쉼 → '사흘 쉬었어요'", c1["k"] == "gap" and l1.startswith("사흘 쉬었어요."), l1)
    c1, l1 = ctx(19, 15, 0); ok("C 하루 쉼 · 루틴 없음 → 기본 말", c1["k"] == "base" and l1 in pg.evaluate("COACH.base"), l1)
    l2 = ctx(19, 20, 0)[1]; ok("C 같은 날 같은 상황이면 같은 말", l2 == l1)

def run1012(pg):
    """10.1.2 빠르게 달린 날: 이지런과 섞지 않기 · 심박당 거리는 편하게 달린 날끼리 · 날짜 글자 빠짐"""
    runs = [("2026-12-15", 3.62, 33.9, 148), ("2026-12-16", 3.45, 33.1, 146), ("2026-12-17", 4.25, 40.3833, 155), ("2026-12-19", 4.05, 30.15, 167)]
    S = cstore([]); S["xl"]["run"] = [{"id": f"r{i}", "d": d, "v": {"km": km, "min": mn, "hr": hr}, "pl": "t", "at": str(i)} for i, (d, km, mn, hr) in enumerate(runs)]
    S["coach"].update({"mhr": 198, "rhr": 60})
    boot(pg, at(2026, 12, 19, 18, 9), S)
    K = pg.evaluate("(()=>{const st=cSt();return xlOf('run').map(e=>kindOf(st,e))})()")
    ok("R 안정시 심박이 있으면 존으로: 155는 이지런(존2 안) · 167은 템포런", K == ["easy", "easy", "easy", "tempo"], K)
    S2 = json.loads(json.dumps(S)); S2["coach"].pop("rhr"); S2["coach"].pop("mhr")
    boot(pg, at(2026, 12, 19, 18, 9), S2)
    K2 = pg.evaluate("(()=>{const st=cSt();return xlOf('run').map(e=>kindOf(st,e))})()")
    ok("R 안정시 심박이 없으면 내 지난 달리기와 견줘: 평균 심박 +10 넘고 페이스 8% 넘게 빠른 날만 템포런", K2 == ["easy", "easy", "easy", "tempo"], K2)
    S3 = json.loads(json.dumps(S2)); S3["xl"]["run"][3]["v"]["min"] = 37.5
    boot(pg, at(2026, 12, 19, 18, 9), S3)
    ok("R 심박만 높고 빠르지 않으면(더운 날 · 피곤한 날) 이지런 그대로", pg.evaluate("(()=>{const st=cSt();return kindOf(st,xlOf('run')[3])})()") == "easy")
    boot(pg, at(2026, 12, 19, 18, 9), S); pg.evaluate("pushTp('run')"); pg.wait_for_timeout(400)
    det(pg)
    ok("R 최근 칸: '최근 · 템포런' · 그 전 템포런이 없으니 ▲▼ 없음", "최근 · 템포런" in t(pg, "#tpb .lastc") and pg.locator("#tpb .lastc em.up, #tpb .lastc em.dn2").count() == 0)
    tk = pg.evaluate("(()=>{const p=tpOf('run'),L=xlOf('run');const o=talkOf(p,L[3]);return o.h+' '+o.L.join(' ')})()")
    ok("R 해설: 가장 빠른 페이스 · 1분 55초(115초 아님)", "가장 빠른 페이스" in tk and "1분 55초" in tk and "115초" not in tk, tk)
    pg.evaluate("DETX=true;render()"); pg.wait_for_timeout(300)
    ch = pg.locator("#tpb .chart").filter(has_text="심박당 거리").first
    ok("R 심박당 거리(회마다): 편하게 달린 3번만 선 · 빠르게 달린 날은 이름표 단 회색 점 1개 · 평균 0.70 · 설명에 이유", ch.locator("svg .dm").count() == 1 and ch.locator("svg .ctg").count() == 1 and "평균 0.70" in ch.inner_text() and "회색 점" in ch.inner_text() and "편하게 달린 날끼리만" in ch.inner_text(), ch.inner_text())
    ok("R 날짜 글자: 4번이면 4개 다(12/15 · 12/16 · 12/17 · 12/19)", ch.locator("svg text.cx").all_text_contents() == ["12/15", "12/16", "12/17", "12/19"], ch.locator("svg text.cx").all_text_contents())
    ok("R 최고 심박당 거리는 편하게 달린 날 중에서(0.72 · 12월 15일, 0.80 아님)", "최고 심박당 거리\n0.72" in t(pg, "#tpb") and "최고 심박당 거리\n0.80" not in t(pg, "#tpb"), t(pg, "#tpb")[:0])
    ok("R 4주 비교: 평균 심박당 거리(이지런) 0.70m", "평균 심박당 거리(이지런)\n0.70m" in t(pg, "#tpb .brf"), t(pg, "#tpb .brf"))
    ok("R 나아진 정도: 편하게 달린 기록이 4번 쌓이면 · 빠르게 달린 날은 빼고", "편하게 달린 기록이 4번 쌓이면" in t(pg, "#tpb") and "빠르게 달린 날은 빼고 비교해요" in t(pg, "#tpb"))
    ok("R 평균 심박 글자에 테두리(선과 겹쳐도 읽힘)", pg.evaluate("getComputedStyle(document.querySelector('#tpb svg.tpc text.co')).paintOrder").startswith("stroke"))
    # 12번이면 날짜 글자는 6개 · 마지막은 늘
    S4 = cstore([(f"2026-11-{d:02d}", 5, 35, 150, 2) for d in range(1, 25, 2)])
    boot(pg, at(2026, 12, 19, 9, 0), S4); pg.evaluate("pushTp('run')"); pg.wait_for_timeout(300); pg.evaluate("DETX=true;render()"); pg.wait_for_timeout(300)
    xs = pg.locator("#tpb .chart").filter(has_text="한 번마다").first.locator("svg text.cx").all_text_contents()
    ok("R 12번이면 날짜 6개 · 마지막 날은 늘 있음 · 겹치지 않음", len(xs) == 6 and xs[-1] == "11/23", xs)

def cmp102(pg):
    """10.2.0 같은 것끼리 견주기: 장소 · 강도 · 기간 · 기록 수"""
    def run(i, d, km, mn, hr, cad=165, pl=None):
        e = {"id": f"c{i}", "d": d, "v": {"km": km, "min": mn, "hr": hr, "cad": cad}, "at": d + "T09:00:00.000Z"}
        if pl: e["pl"] = pl
        return e
    # 장소: 야외 이지런 5번(11월) · 트레드밀 이지런 3번(12월) · 마지막은 트레드밀
    X = [run(0, "2026-10-20", 5, 35, 150), run(1, "2026-10-27", 5, 35.5, 150), run(2, "2026-11-03", 5, 35, 149), run(3, "2026-11-10", 5, 34.5, 149), run(4, "2026-11-17", 5, 34, 148),
         run(5, "2026-11-24", 5, 34, 148), run(6, "2026-12-01", 5, 31, 152, pl="t"), run(7, "2026-12-08", 5, 30.5, 152, pl="t"), run(8, "2026-12-12", 5, 34, 147), run(9, "2026-12-15", 5, 30, 151, pl="t")]
    S = cstore([]); S["xl"]["run"] = X
    boot(pg, at(2026, 12, 16, 9, 0), S); pg.evaluate("pushTp('run');DETX=true;render()"); pg.wait_for_timeout(400)
    lc = t(pg, "#tpb .lastc")
    ok("P 최근 칸: 트레드밀 기록은 그 전 트레드밀 이지런끼리(2번) · 글에 장소", "그 전 트레드밀 이지런 2번 평균" in lc, lc)
    tk = pg.evaluate("(()=>{const p=tpOf('run'),L=xlOf('run');const o=talkOf(p,L[8]);return o.h+' '+o.L.join(' ')})()")
    ok("P 해설: 야외 기록의 페이스는 최근 야외 이지런끼리(트레드밀 기록 빼고)", "트레드밀" not in tk and ("야외 이지런" in tk or "평균보다" not in tk), tk)
    bs = t(pg, "#tpb")
    ok("P 최고 기록: 장소가 둘이면 가장 빠른 페이스에 어디서인지", re.search(r"가장 빠른 페이스\n[\d:]+/km\n12월 15일 · 트레드밀", bs) is not None, re.findall(r"가장 빠른 페이스[^\n]*\n[^\n]*\n[^\n]*", bs))
    bf = t(pg, "#tpb .brf")
    ok("P 4주 비교: 페이스 · 심박당 거리 · 케이던스는 양쪽에 다 있는 장소끼리(트레드밀 2번 ↔ 그 전엔 트레드밀 1번 → 야외) · 이름에 장소", "평균 페이스(야외)" in bf or "평균 페이스(트레드밀)" in bf, bf)
    G = pg.evaluate("runSignals(tpOf('run'),xlOf('run')).map(g=>[g.id,g.s,g.d])")
    ok("P 체력 신호: 장소가 둘이면 같은 장소끼리 · 그 말을 덧붙임", "기록끼리 비교했어요" in G[2][2] or G[2][1] == "n", G[2])
    ok("P 한 장소뿐이면 그대로(장소 말 없음)", pg.evaluate("plPair([{pl:'t'}],[{pl:'t'}]).pl") is None and pg.evaluate("plOne([{},{}]).pl") is None)
    ok("P 장소가 엇갈리면(최근은 트레드밀만, 그 전은 야외만) 견주지 않음", pg.evaluate("plPair([{pl:'t'},{pl:'t'}],[{},{}]).B.length") == 0)
    # 기간: 시작한 지 4일 · 팔굽혀펴기 1번
    S2 = cstore([]); S2["tp"].append({"id": "pu", "k": "pu", "n": "팔굽혀펴기", "c": 3, "m": ["reps", "sets", "tr"]})
    S2["xl"]["pu"] = [{"id": "p1", "d": "2026-12-16", "s": [{"r": 10}, {"r": 14}, {"r": 11}], "v": {"sets": 3, "tr": 35, "reps": 14}, "at": "1"}]
    boot(pg, at(2026, 12, 19, 20, 0), S2); pg.evaluate("pushTp('pu');DETX=true;render()"); pg.wait_for_timeout(400)
    gl = t(pg, "#tpb .dtb .sgs")
    ok("D 시작한 지 4일 · 1번 → 꾸준함 '주 1번'(4주로 나눠 0.3번 아님) · 그 전 4주가 다 쌓이면", "주 1번" in gl and "주 0.3번" not in gl and "그 전 4주가 다 쌓이면" in gl, gl)
    ok("D 판정 아끼기: '꾸준히 하고 있어요' 대신 '시작한 지 4일째예요'", "시작한 지 4일째예요" in t(pg, "#tpb .glh") and "꾸준히 하고 있어요" not in gl, t(pg, "#tpb .glh"))
    # 기간: 그 전 4주가 시작한 뒤 14일뿐 → 횟수 · 합계 견주지 않음
    R3 = [run(i, d, 5, 35, 150) for i, d in enumerate(["2026-11-04", "2026-11-08", "2026-11-12", "2026-11-16", "2026-11-25", "2026-12-01", "2026-12-05", "2026-12-09", "2026-12-13"])]
    S3 = cstore([]); S3["xl"]["run"] = R3
    boot(pg, at(2026, 12, 16, 9, 0), S3); pg.evaluate("pushTp('run');DETX=true;render()"); pg.wait_for_timeout(400)
    bf = t(pg, "#tpb .brf")
    ok("D 그 전 4주와 겹친 날이 15일(4분의 3 아래) → 횟수 · 거리 ▲▼ 없음", "▲" not in bf.split("평균")[0] and "▼" not in bf.split("평균")[0], bf)
    ok("D 함수: 겹친 날 비율(15 / 28) · 시작 전엔 0", abs(pg.evaluate("covWin(xlOf('run'),addD(TODAY,-55))") - 15 / 28) < 1e-9 and pg.evaluate("covWin([{d:'2026-12-10'}],'2026-10-01')") == 0)
    # 판정 아끼기: 오래 했지만 최근 4주 2번
    R4 = [run(i, d, 5, 35, 150) for i, d in enumerate(["2026-09-01", "2026-09-08", "2026-09-15", "2026-09-22", "2026-10-01", "2026-10-25", "2026-11-01", "2026-11-25", "2026-12-10"])]
    S4 = cstore([]); S4["xl"]["run"] = R4
    boot(pg, at(2026, 12, 16, 9, 0), S4); pg.evaluate("pushTp('run')"); pg.wait_for_timeout(400)
    ok("V 최근 4주 2번 → '최근 4주에 2번 달렸어요' · '잘 쌓고 있어요' 아님", "최근 4주에 2번 달렸어요" in t(pg, "#tpb .glh"), t(pg, "#tpb .glh"))
    ok("V 강도 나눔: 4번 아래면 판정하지 않음(회색 · 4번 달리면)", pg.evaluate("(()=>{const g=runSignals(tpOf('run'),xlOf('run'))[0];return g.s+'|'+g.d})()").startswith("n|4주 안에 4번 달리면"))
    # 주의는 일찍부터: 시작한 지 10일, 4번 모두 빠르게 → '쉬운 날을 더 천천히' 그대로
    R5 = [run(i, d, 5, 25, 175) for i, d in enumerate(["2026-12-07", "2026-12-09", "2026-12-11", "2026-12-14"])]
    S5 = cstore([]); S5["xl"]["run"] = R5; S5["coach"].update({"rhr": 60, "mhr": 200})
    boot(pg, at(2026, 12, 16, 9, 0), S5); pg.evaluate("pushTp('run')"); pg.wait_for_timeout(400)
    ok("V 판정 아끼기는 좋은 말만 막음 · 시작한 지 10일이어도 주의(빠르게만 달림)는 그대로", "시작한 지" not in t(pg, "#tpb .glh") and pg.evaluate("runVerdict(runSignals(tpOf('run'),xlOf('run')),tpOf('run'),xlOf('run')).s") in ("b", "w"), t(pg, "#tpb .glh"))
    # 지구력: 걷기에서 빠르게 걸은 날은 체력 비교에서 뺌
    S6 = cstore([]); S6["tp"].append({"id": "wk", "k": "walk", "n": "걷기", "c": 2, "m": ["km", "min", "hr"]})
    S6["xl"]["wk"] = [{"id": f"w{i}", "d": d, "v": {"km": km, "min": mn, "hr": hr}, "at": "1"} for i, (d, km, mn, hr) in enumerate([("2026-11-01", 4, 50, 110), ("2026-11-05", 4, 50, 111), ("2026-11-09", 4, 50, 110), ("2026-11-12", 4, 50, 110), ("2026-11-20", 4, 50, 110), ("2026-11-25", 4, 50, 111), ("2026-12-01", 4, 50, 110), ("2026-12-05", 4, 50, 110), ("2026-12-10", 4, 38, 135), ("2026-12-14", 4, 50, 110)])]
    boot(pg, at(2026, 12, 16, 9, 0), S6)
    ok("E 걷기: 빠르게 걸은 날(심박 +25 · 빠르기 +32%)만 힘든 날 · 나머지는 아님", pg.evaluate("(()=>{const p=tpOf('wk'),L=xlOf('wk');return L.map(e=>endHard(p,L,e)?1:0).join('')})()") == "0000000010")
    ok("E 체력 신호: 힘든 날을 빼면 그 전 4주와 비슷(좋아졌다고 하지 않음)", pg.evaluate("endSignals(tpOf('wk'),xlOf('wk'))[2].s") == "n", pg.evaluate("endSignals(tpOf('wk'),xlOf('wk'))[2]"))
    # 운동 통계: 이번 주에 시작했으면 지난주와 견주지 않음
    S7 = cstore([]); S7["xl"]["run"] = [run(0, "2026-12-15", 3.62, 35, 150), run(1, "2026-12-16", 3.5, 33.1, 146)]
    boot(pg, at(2026, 12, 17, 20, 0), S7); tab(pg, "rec"); wstat(pg)
    ok("W 운동 통계: 이번 주에 시작했으면 '지난주 같은 때보다' 없음", "운동 통계" in t(pg, "#shh h1") and "지난주" not in t(pg, "#shc"), t(pg, "#shc")[:200]); pg.evaluate("closeSheet(true)"); pg.wait_for_timeout(250)
    # 수업 숫자: 케이던스는 이지런끼리
    S8 = cstore([]); S8["coach"].update({"rhr": 60, "mhr": 198}); S8["xl"]["run"] = [run(0, "2026-12-15", 3.62, 33.9, 148, 163), run(1, "2026-12-16", 3.45, 33.1, 146, 162), run(2, "2026-12-17", 4.25, 40.38, 155, 165), run(3, "2026-12-19", 4.05, 30.15, 167, 177)]
    boot(pg, at(2026, 12, 20, 20, 0), S8)
    my = pg.evaluate("lsMy({my:'cad'})")
    ok("L 수업의 내 케이던스: 최근 이지런 3번 평균 163(템포런 177 빼고)", "최근 이지런 3번 평균" in my and "163 spm" in my, my)
    ok("L 주간 계획 예시 횟수: 시작한 지 6일 4번 → 4주로 나누지 않음(주 4번)", pg.evaluate("wpN()") == 4)

def glass105(pg):
    """10.5 맑은 유리: 반사광 · 빛 알맹이 없음, 종목 칸 · 목록 줄 · 종목 화면 머리에 그 운동의 자리"""
    S = cstore([])
    S["tp"] += [{"id": "pu", "k": "pu", "n": "팔굽혀펴기", "c": 3, "m": ["reps", "sets", "tr"]},
                {"id": "pull", "k": "pull", "n": "턱걸이", "c": 4, "m": ["reps", "sets", "tr"]},
                {"id": "my", "n": "버피", "c": 6, "m": ["x1"], "cm": [{"k": "x1", "n": "횟수", "u": "회"}]},
                {"id": "sw", "k": "swim", "n": "수영", "c": 4, "m": ["m", "min", "hr", "p100"]}]
    S["xl"]["run"] = [{"id": "r1", "d": "2026-12-15", "v": {"km": 3.62, "min": 33.9, "hr": 148}, "at": "1"}, {"id": "r2", "d": "2026-12-16", "v": {"km": 3.45, "min": 33.1, "hr": 146}, "at": "2"}]
    S["xl"]["pu"] = [{"id": "p1", "d": "2026-12-16", "s": [{"r": 10}, {"r": 14}], "v": {"sets": 2, "tr": 24, "reps": 14}, "at": "1"}]
    boot(pg, at(2026, 12, 17, 19, 41), S); tab(pg, "rec")
    bad = pg.evaluate("""(()=>{const P=new DOMParser(),out=[];for(const k of ICPICK){const x=SCN[k];if(!x){out.push('없음:'+k);continue}
      const d=P.parseFromString('<svg xmlns="http://www.w3.org/2000/svg">'+x+'</svg>','image/svg+xml');if(d.querySelector('parsererror'))out.push('깨짐:'+k);
      else if(d.documentElement.querySelectorAll('*').length<3)out.push('빈약:'+k)}return out})()""")
    ok("A 고를 수 있는 그림마다 풍경이 있고 SVG로 바르게 읽힘", bad == [], bad)
    ok("A 운동 틀의 종목은 모두 자기 풍경(별빛으로 빠지지 않음)", pg.evaluate("CAT.flatMap(c=>c.it).filter(x=>!['bw','waist','rhr'].includes(x.k)).every(x=>SCN[ICK[x.k]]&&ICK[x.k]!=='spark')"))
    tl = pg.evaluate("""[...document.querySelectorAll('#rbody .tpt')].map(b=>{const s=b.querySelector(':scope>svg.tsc'),r=b.getBoundingClientRect(),q=s&&s.getBoundingClientRect(),cs=s&&getComputedStyle(s);
      return {id:b.dataset.tp,ic:b.style.getPropertyValue('--ic'),first:b.firstElementChild===s,z:cs&&cs.zIndex,pos:cs&&cs.position,fit:!!q&&Math.abs(q.width-r.width)<1&&Math.abs(q.height-r.height)<1,n:s?s.querySelectorAll('*').length:0,
      op:cs&&+cs.opacity,txt:(b.innerText||'').trim()}})""")
    ok("B 큰 칸마다 맨 뒤에 풍경 · 칸 크기 그대로 · 칸 색", len(tl) >= 2 and all(x["first"] and x["z"] == "-1" and x["pos"] == "absolute" and x["fit"] and x["n"] > 2 and x["ic"].startswith("var(--c") for x in tl), tl)
    ok("B 풍경은 은은하게(불투명도 0.25~0.6) · 글자엔 끼어들지 않음", all(.25 <= x["op"] <= .6 for x in tl) and pg.evaluate("[...document.querySelectorAll('#rbody .tpt svg.tsc')].every(s=>!s.textContent.trim()&&s.getAttribute('aria-hidden')==='true')"), [x["op"] for x in tl])
    pg.evaluate("window.__nz=x=>{const t=document.createElementNS('http://www.w3.org/2000/svg','svg');t.innerHTML=x;return t.innerHTML}")
    ok("B 러닝 칸은 트랙, 팔굽혀펴기 칸은 매트", pg.evaluate("[document.querySelector('.tpt[data-tp=\"run\"] .tsc').innerHTML===__nz(SCN.run),document.querySelector('.tpt[data-tp=\"pu\"] .tsc').innerHTML===__nz(SCN.pushup)]") == [True, True])
    hit = pg.evaluate("""(()=>{const b=document.querySelector('.tpt[data-tp="run"]'),r=b.getBoundingClientRect(),e=document.elementFromPoint(r.right-20,r.bottom-20);return e&&e.closest('.tpt')===b})()""")
    ok("B 풍경 위를 눌러도 그 칸이 눌림", hit)
    gl = pg.evaluate("""[getComputedStyle(document.querySelector('.tpt'),'::after').content,getComputedStyle(document.querySelector('#rbody .btn'),'::after').content,getComputedStyle(document.querySelector('#rbody .btn')).textShadow]""")
    ok("C 반사광 · 빛 알맹이 없음(칸 ::after · 단추 ::after · 글자 그림자)", gl[0] in ("none", "normal") and gl[1] in ("none", "normal") and gl[2] == "none", gl)
    bg = pg.evaluate("[getComputedStyle(document.querySelector('.gwb')).backgroundColor,getComputedStyle(document.querySelector('.tpt')).backgroundColor]")
    ok("C 카드는 바탕이 비치는 반투명 면", all(x.startswith("rgba(") and 0 < float(x.split(",")[-1].strip(" )")) < 1 for x in bg), bg)
    pg.click("[data-rmore]"); pg.wait_for_timeout(200)
    rw = pg.evaluate("""[...document.querySelectorAll('#rbody .tpr')].map(b=>{const s=b.querySelector(':scope>svg.tsc'),r=b.getBoundingClientRect(),q=s&&s.getBoundingClientRect(),c=b.querySelector('.chev').getBoundingClientRect();
      return {id:b.dataset.tp,ok:!!s&&s.getAttribute('preserveAspectRatio')==='xMaxYMid slice'&&q.width<=r.width/2&&q.right<=c.left+1&&q.height<=r.height+1&&getComputedStyle(s).zIndex==='-1'}})""")
    ok("D 목록 줄에도 조그맣게(줄의 절반 이하 · 꺾쇠 앞에서 멈춤)", len(rw) >= 2 and all(x["ok"] for x in rw), rw)
    ok("D 직접 만든 종목은 별빛", pg.evaluate("document.querySelector('[data-tp=\"my\"] .tsc').innerHTML===__nz(SCN.spark)"))
    pg.evaluate("applyTheme('dark')"); pg.wait_for_timeout(100)
    dk = [pg.evaluate("getComputedStyle(document.querySelector('#rbody .tpr .tsc')).color"), pg.evaluate("getComputedStyle(document.querySelector('#rbody .gwb')).backgroundColor")]
    ok("E 어두운 화면: 풍경은 밝게 섞인 색 · 카드는 비치는 면", dk[0].startswith(("rgb", "color")) and dk[1].startswith("rgba(") and .3 < float(dk[1].rstrip(")").split(",")[3]) < .6, dk)


def bg106(pg):
    """10.6 고정된 바탕: 빛 세 덩이는 늘, 종목 화면에선 그 운동의 자리. 카드는 그 위를 흐린 유리로 지나간다"""
    S = cstore([])
    S["tp"] += [{"id": "pu", "k": "pu", "n": "팔굽혀펴기", "c": 3, "m": ["reps", "sets", "tr"]},
                {"id": "sw", "k": "swim", "n": "수영", "c": 4, "m": ["m", "min", "hr", "p100"]}]
    S["xl"]["run"] = [{"id": "r%d" % i, "d": "2026-12-%02d" % (2 + i), "v": {"km": 3.6 + i * .05, "min": 34 + i, "hr": 148}, "at": str(i)} for i in range(14)]
    boot(pg, at(2026, 12, 17, 19, 41), S); tab(pg, "rec")
    pg.evaluate("window.__nz=x=>{const t=document.createElementNS('http://www.w3.org/2000/svg','svg');t.innerHTML=x;return t.innerHTML}")
    b = pg.evaluate("(()=>{const b=$('#bgx'),c=getComputedStyle(b);return [c.position,c.zIndex,c.pointerEvents,b.querySelectorAll(':scope>i').length,!!b.querySelector('.bsc'),b.getAttribute('aria-hidden'),b.parentElement===document.body]})()")
    ok("A 바탕 층: 화면에 붙고(fixed) 맨 뒤 · 눌리지 않음 · 그림 한 장 · 운동 탭엔 종목 그림 없음", b == ["fixed", "-1", "none", 0, False, "true", True] and "bg/space.webp" in pg.evaluate("getComputedStyle($('#bgx .wall')).backgroundImage"), b)
    bl = pg.evaluate("[...document.querySelectorAll('#rbody .tpt,#rbody .gwb')].map(e=>{const c=getComputedStyle(e),a=c.backgroundColor.match(/[\\d.]+/g);return [c.backdropFilter||c.webkitBackdropFilter,a.length>3?+a[3]:1]})")
    ok("A 카드는 바탕이 또렷이 비치는 맑은 유리(색 한 겹 · 실시간 흐림 없음)", len(bl) >= 2 and all(x[0] == "none" and .3 < x[1] < .6 for x in bl), bl)
    pg.click('.tpt[data-tp="run"]'); pg.wait_for_timeout(500)
    sc = pg.evaluate("(()=>{const s=$('#bgx .bsc');return s&&[s.innerHTML===__nz(SCN.run),$('#bgx').style.getPropertyValue('--ic'),s.getAttribute('preserveAspectRatio'),!document.querySelector('#tpb .pt .tsc')]})()")
    ok("B 러닝 화면: 바탕에 트랙(러닝 색) · 머리엔 따로 그리지 않음", sc and sc[0] and sc[1] == "var(--c2)" and sc[2] == "xMaxYMin meet" and sc[3], sc)
    y0 = pg.evaluate("[$('#bgx .bsc').getBoundingClientRect().top,document.querySelector('#tpb .gl,#tpb .talk,#tpb .lastc').getBoundingClientRect().top]")
    pg.evaluate("scrollTo(0,400)"); pg.wait_for_timeout(200)
    y1 = pg.evaluate("[$('#bgx .bsc').getBoundingClientRect().top,document.querySelector('#tpb .gl,#tpb .talk,#tpb .lastc').getBoundingClientRect().top,scrollY]")
    ok("B 넘기면 카드만 움직이고 바탕은 제자리", y1[2] > 100 and abs(y0[0] - y1[0]) < 1 and y0[1] - y1[1] > 100, [y0, y1])
    nest = pg.evaluate("[...document.querySelectorAll('#tpb .gl .ins li,#tpb .imp li')].map(e=>getComputedStyle(e).backdropFilter)")
    ok("B 카드 안의 카드는 겹쳐 흐리지 않음", all(x in ("none", "") for x in nest), nest[:4])
    hit = pg.evaluate("(()=>{const e=document.elementFromPoint(300,120);return !!e&&!e.closest('#bgx')})()")
    ok("B 바탕 그림 위를 눌러도 화면이 눌림", hit)
    pg.evaluate("popTp()"); pg.wait_for_timeout(300)
    ok("C 운동 탭으로 돌아오면 종목 그림은 사라짐", pg.evaluate("!$('#bgx .bsc')&&!$('#bgx').style.getPropertyValue('--ic')"))
    pg.evaluate("pushTp('sw')"); pg.wait_for_timeout(400)
    ok("C 다른 종목: 그 종목의 자리로 바뀜(수영 → 레인)", pg.evaluate("$('#bgx .bsc').innerHTML===__nz(SCN.swim)&&$('#bgx').style.getPropertyValue('--ic')==='var(--c4)'&&$$('#bgx .bsc').length===1"))
    tab(pg, "today")
    ok("C 오늘 탭: 배경 그림만 남음", pg.evaluate("!$('#bgx .bsc')&&$$('#bgx .wall').length===1"))

def wk107(pg):
    """10.7 주차: 달력 월요일 시작 · 줄 옆 주차(그달/올해, 설정) · 주간 그래프 아래 주차와 달 · 심박당 거리 이름표 · 차이 없으면 그대로"""
    S = cstore([])
    S["xl"]["run"] = [{"id": "r1", "d": "2026-12-15", "v": {"km": 3.62, "min": 33.9, "hr": 148, "cad": 170}, "at": "1"},
                      {"id": "r2", "d": "2026-12-16", "v": {"km": 3.45, "min": 33.1, "hr": 146, "cad": 170}, "at": "2"},
                      {"id": "r3", "d": "2026-12-17", "v": {"km": 4.25, "min": 40.38, "hr": 151, "cad": 172}, "at": "3"},
                      {"id": "r4", "d": "2026-12-19", "v": {"km": 4.05, "min": 30.15, "hr": 167, "cad": 179}, "at": "4"},
                      {"id": "r5", "d": "2026-12-21", "v": {"km": 3.77, "min": 35.05, "hr": 149, "cad": 171}, "at": "5"}]
    boot(pg, at(2026, 12, 21, 19, 41), S); tab(pg, "cal")
    rows = pg.evaluate("[...document.querySelectorAll('#calg .wkn')].map(e=>[e.textContent,e.classList.contains('out'),e.getAttribute('aria-label')])")
    ok("A 12월 달력: 줄마다 주차(1~5주) · 첫 줄은 11/30부터 · 마지막 줄 12/28~1/3은 12월 5주", [r[0] for r in rows] == ["1주", "2주", "3주", "4주", "5주"] and rows[4][2] == "12월 5주차" and pg.evaluate("document.querySelector('#calg .cdy').dataset.cday") == "2026-11-30", rows)
    pos = pg.evaluate("(()=>{const a=document.querySelector('#calg .wkn').getBoundingClientRect(),b=document.querySelector('#calg .cdy').getBoundingClientRect();return [a.right<=b.left+1,Math.abs(a.top-b.top)<2,a.width]})()")
    ok("A 주차 칸은 월요일 칸 왼쪽 옆 · 같은 줄", pos[0] and pos[1] and pos[2] < 30, pos)
    ok("A 일요일은 맨 끝 · 빨강 표시 그대로", pg.evaluate("[...document.querySelectorAll('#calg .cdy')][6].dataset.cday==='2026-12-06'&&[...document.querySelectorAll('#calg .cdy')][6].classList.contains('sun')"))
    c(pg, '[data-calnav="1"]', 400)
    r1 = pg.evaluate("[...document.querySelectorAll('#calg .wkn')].map(e=>[e.textContent,e.classList.contains('out'),e.getAttribute('aria-label')])")
    ok("A 1월 달력: 12월 5주(12/28~1/3)를 1월 1주가 이어받음 · 1~5주 · 흐린 줄 없음", [r[0] for r in r1] == ["1주", "2주", "3주", "4주", "5주"] and r1[0][2] == "1월 1주차" and not any(r[1] for r in r1), r1)
    ok("A 같은 줄이 12월 달력에선 5주, 1월 달력에선 1주", pg.evaluate("[wkNum('2026-12-28','2026-12-01').n,wkNum('2026-12-28','2027-01-01').n]") == [5, 1])
    ok("A 11월 달력은 여섯 줄 1~6주(11/1 · 11/30이 든 주까지)", pg.evaluate("(()=>{const c=CALM;CALM='2026-11';const h=monthHTML();CALM=c;return (h.match(/class=\"wkn\"[^>]*>(\\d+)주/g)||[]).length})()") == 6)
    c(pg, '[data-cal="today"]', 400)
    pg.evaluate("openSheet('set')"); pg.wait_for_timeout(300)
    ok("B 설정: 주차 세기 둘 중 하나 · 처음엔 그달 몇째 주 · 지금 주차 안내", pg.locator('[data-wkn="m"].on').count() == 1 and "12월 4주차" in t(pg, "#shc"))
    c(pg, '[data-wkn="y"]', 300)
    ok("B 올해 몇째 주로 바꾸면 저장 · 안내도 52주차", st(pg)["cfg"]["wkn"] == "y" and "52주차" in t(pg, "#shc") and pg.locator('[data-wkn="y"]').get_attribute("aria-checked") == "true")
    pg.evaluate("closeSheet(true)"); pg.wait_for_timeout(300)
    ok("B 달력 줄도 49 · 50 · 51 · 52 · 53주", pg.evaluate("[...document.querySelectorAll('#calg .wkn')].map(e=>e.textContent).join(',')") == "49주,50주,51주,52주,53주")
    ok("B 올해 몇째 주도 1월 1일이 든 주가 1주: 12/31은 53주, 다음 날 1/1은 1주, 1/4는 2주", pg.evaluate("[wkLab('2026-12-31'),wkLab('2027-01-01'),wkLab('2027-01-04'),wkLab('2026-01-01')]") == ["53주", "1주", "2주", "1주"])
    tab(pg, "rec"); pg.evaluate("pushTp('run')"); pg.wait_for_timeout(400); det(pg)
    xs = pg.locator("#tpb .wkc2 svg text.cx").all_text_contents()
    ok("C 주간 거리 아래: 첫 기록이 든 주부터(51주 · 이번 주)", xs == ["51주", "이번 주"], xs)
    # 석 달 치(지어낸 기록)로: 여덟 주까지
    WL = """()=>{const p=tpOf('run'),L=[],h=document.createElement('div');for(let i=80;i>=0;i-=4)L.push({id:'q'+i,d:addD(TODAY,-i),v:{km:5,min:40}});h.innerHTML=wkChartHTML(p,L);const q=c=>[...h.querySelectorAll('text'+c)].map(t=>t.textContent);return [q('.cx:not(.cx2)'),q('.cx2'),h.querySelector('svg').viewBox.baseVal.height]}"""
    w0 = pg.evaluate(WL)
    ok("C 석 달 치면 여덟 주: 올해 주차 45주 ~ 51주 · 이번 주", w0[0] == [f"{n}주" for n in range(45, 52)] + ["이번 주"] and w0[1] == [], w0)
    pg.evaluate("commit(s=>{s.cfg.wkn='m'});render()"); pg.wait_for_timeout(300)
    w1 = pg.evaluate(WL)
    ok("C 그달 몇째 주: 위에 주차, 아래엔 달이 바뀔 때만 · 11/30~12/6 주는 12월 1주가 이어받음 · '이번 주' 밑엔 달 이름 없음", w1[0] == ["2주", "3주", "4주", "5주", "1주", "2주", "3주", "이번 주"] and w1[1] == ["11월", "12월"], w1)
    tr = pg.evaluate("(()=>{const t=TODAY,o=[];for(const d of ['2026-12-29','2027-01-02','2027-01-20']){TODAY=d;o.push(wkLab('2026-12-28',0,null)+'|'+(w=>w.m+'월 '+w.n)(wkNum('2026-12-28')))}TODAY=t;return o})()")
    ok("C 이번 주가 12/28~1/3이면: 12/29엔 12월 5주, 1/1이 지나면 1월 1주로 이어받음(지난 뒤에도 1월 1주)", [x.split("|")[1] for x in tr] == ["12월 5", "1월 1", "1월 1"], tr)
    ok("C 두 줄 글자가 잘리지 않게 그래프 높이 늘림", w1[2] - w0[2] == 14, [w0[2], w1[2]])
    pg.evaluate("popTp()"); tab(pg, "rec"); wstat(pg)
    ws = pg.locator("#shc .wks button").all_inner_texts()
    ok("F 운동 통계 창의 주차도 달력 줄과 같음(12월 1~5주차 · 지금 4주차)", len(ws) == 5 and [x.split("\n")[0] for x in ws] == ["1주차", "2주차", "3주차", "4주차", "5주차"] and t(pg, "#shc .wks button.on").startswith("4주차"), ws)
    pg.evaluate("closeSheet(true)"); pg.wait_for_timeout(200); pg.evaluate("pushTp('run')"); pg.wait_for_timeout(300)
    c(pg, "#dtx", 350)
    tl = pg.evaluate("[...document.querySelectorAll('#tpb .lastc .tile')].map(x=>[x.querySelector('span').textContent,(x.querySelector('em')||{}).textContent||'',(x.querySelector('em')||{className:''}).className])")
    ok("D 최근 카드: 거리 차이 0.003은 반올림하면 0.00이라 '그대로'", any(x[0] == "거리" and x[1] == "그대로" and x[2] == "eq" for x in tl), tl)
    ok("D 최근 카드: 반올림해서 0이면 ▲ 0.00 대신 '그대로'(회색)", not any(("0.00" in x[1] or x[1].strip() in ("▲ 0", "▼ 0", "▲ 0:00", "▼ 0:00")) for x in tl) and all(x[2] == "eq" for x in tl if x[1] == "그대로"), tl)
    ch = pg.locator("#tpb .chart").filter(has_text="심박당 거리").first
    tg = ch.locator("svg .ctg text").all_text_contents()
    ok("E 심박당 거리: 빠르게 달린 날(12/19)은 '템포런' 이름표를 단 점", tg == ["템포런"] and "회색 점" in ch.inner_text(), [tg, ch.inner_text()[:120]])
    geo = pg.evaluate("""(()=>{const s=[...document.querySelectorAll('#tpb .chart')].find(c=>c.textContent.includes('심박당 거리')).querySelector('svg'),g=s.querySelector('.ctg rect').getBBox(),vb=s.viewBox.baseVal,xs=[...s.querySelectorAll('text.cx')].map(t=>t.textContent);
      return [g.x>=0&&g.x+g.width<=vb.width&&g.y>=0,xs.includes('12/19'),[...s.querySelectorAll('text.cx')].length]})()""")
    ok("E 이름표는 그래프 안 · 그날 날짜도 아래에 있음", geo[0] and geo[1], geo)


def span108(pg):
    """10.8 여러 날 종일 일정: 칸을 넘어 이어지는 띠 · 줄이 바뀌면 이름 다시 · 층을 맞춰 끊기지 않게 · 하루짜리는 그대로 칩"""
    S = cstore([])
    S["ev"].update({"s1": {"t": "발표연습", "d": "2026-12-25", "d2": "2026-12-27", "ad": True, "c": 4}, "s2": {"t": "회의", "d": "2026-12-24", "ad": True, "c": 7},
                    "s3": {"t": "겨울 캠프", "d": "2026-12-09", "d2": "2026-12-15", "ad": True, "c": 3}, "s4": {"t": "출장", "d": "2026-12-10", "d2": "2026-12-11", "ad": True, "c": 6},
                    "s5": {"t": "앞", "d": "2026-12-01", "d2": "2026-12-02", "ad": True, "c": 2}, "s6": {"t": "뒤", "d": "2026-12-02", "d2": "2026-12-03", "ad": True, "c": 5},
                    "s7": {"t": "연말 휴가", "d": "2026-12-30", "d2": "2027-01-02", "ad": True, "c": 2}})
    boot(pg, at(2026, 12, 21, 20, 45), S); tab(pg, "cal")
    seg = lambda d, t: pg.evaluate("([d,t])=>{const c=document.querySelector('[data-cday=\"'+d+'\"]');const L=[...c.querySelectorAll('.el.sp,.el.sp0')];const i=L.findIndex(e=>e.getAttribute('style')&&e.getAttribute('style').includes(t));if(i<0)return null;const e=L[i],r=e.getBoundingClientRect();return {lane:i,top:Math.round(r.top-c.getBoundingClientRect().top),l:r.left,r:r.right,s0:e.classList.contains('s0'),e0:e.classList.contains('e0'),tx:(e.querySelector('b')||{}).textContent||'',bw:e.querySelector('b')?e.querySelector('b').getBoundingClientRect().width:0}}", [d, t])
    c4 = pg.evaluate("colS(4)")
    A = [seg(d, c4) for d in ("2026-12-25", "2026-12-26", "2026-12-27")]
    ok("A 발표연습 25~27: 세 칸 같은 높이 · 칸 사이 틈 없이 이어짐", all(A) and len({a["top"] for a in A}) == 1 and abs(A[0]["r"] - A[1]["l"]) <= 1 and abs(A[1]["r"] - A[2]["l"]) <= 1, A)
    ok("A 이름은 첫 칸에 한 번 · 띠 길이(세 칸)만큼 · 둥근 끝은 25일 왼쪽과 27일 오른쪽", A[0]["tx"] == "발표연습" and A[1]["tx"] == A[2]["tx"] == "" and A[0]["s0"] and not A[0]["e0"] and A[2]["e0"] and not A[1]["s0"] and A[0]["bw"] > (A[2]["r"] - A[0]["l"]) * .85, A)
    ok("A 하루짜리 종일(회의)은 띠가 아닌 칩 · 발표연습 칩은 날마다 따로 그리지 않음", pg.locator('[data-cday="2026-12-24"] .el.sp').count() == 0 and "회의" in pg.locator('[data-cday="2026-12-24"]').inner_text() and pg.evaluate("[...document.querySelectorAll('#calg .el')].filter(e=>e.textContent==='발표연습').length") == 1)
    c3 = pg.evaluate("colS(3)")
    B = {d: seg(d, c3) for d in ("2026-12-09", "2026-12-13", "2026-12-14", "2026-12-15")}
    ok("B 겨울 캠프 9~15: 줄이 바뀌면(14일) 이름을 다시 · 이어지는 쪽 끝은 각지게", B["2026-12-09"]["s0"] and not B["2026-12-13"]["e0"] and B["2026-12-14"]["tx"] == "겨울 캠프" and not B["2026-12-14"]["s0"] and B["2026-12-15"]["e0"], B)
    c6 = pg.evaluate("colS(6)")
    C = [seg(d, c6) for d in ("2026-12-10", "2026-12-11")]
    ok("C 출장(10~11)은 겨울 캠프 아래 층 · 두 칸 같은 높이", all(C) and C[0]["lane"] == 1 and C[0]["top"] == C[1]["top"], C)
    c5 = pg.evaluate("colS(5)")
    D = [seg(d, c5) for d in ("2026-12-02", "2026-12-03")]
    ok("C 앞 일정이 끝난 날(3일)엔 빈 자리를 두어 '뒤' 띠가 같은 높이로 이어짐", all(D) and D[0]["lane"] == 1 and D[1]["lane"] == 1 and D[0]["top"] == D[1]["top"] and pg.locator('[data-cday="2026-12-03"] .el.sp0').count() == 1, D)
    r = pg.evaluate("(()=>{const c=document.querySelector('[data-cday=\"2026-12-25\"] .el.sp b').getBoundingClientRect(),d=document.querySelector('[data-cday=\"2026-12-26\"]').getBoundingClientRect();/* 마침 친구가 그 위를 지나고 있을 수 있다(누르면 밑의 칸이 눌린다: L에서 본다) */const pi=$('#pet i');if(pi)pi.style.pointerEvents='none';const e=document.elementFromPoint(d.left+6,c.top+c.height/2);if(pi)pi.style.pointerEvents='';return e&&e.closest('.cdy')&&e.closest('.cdy').dataset.cday})()")
    ok("D 이름이 지나가는 옆 칸(26일)을 눌러도 26일이 눌림", r == "2026-12-26", r)
    c(pg, '[data-cday="2026-12-26"]', 300)
    ok("D 26일 하루 목록에 발표연습(종일 · 12/25–12/27)", "발표연습" in t(pg, "#dayl") and "12/25" in t(pg, "#dayl"), t(pg, "#dayl"))
    c(pg, '[data-calnav="1"]', 400)
    c2 = pg.evaluate("colS(2)")
    E = [seg(d, c2) for d in ("2026-12-30", "2027-01-01", "2027-01-02")]
    ok("E 1월 달력 첫 줄에도 연말 휴가 띠(12/30~1/2) 이어짐", all(E) and len({x["top"] for x in E}) == 1 and E[0]["tx"] == "연말 휴가" and E[2]["e0"], E)
    ok("E 넘침 없음", over(pg) <= 0)
    # 10.13 목표로 이은(선으로 연결한) 여러 날: 형광펜이 지워지고 날마다 상자로 끊기던 것
    G = json.loads(json.dumps(S)); G["ev"]["s1"].update({"link": True, "rep": {"f": "n"}}); G["ev"]["s2"].update({"link": True, "rep": {"f": "n"}})
    boot(pg, at(2026, 12, 22, 20, 20), G); tab(pg, "cal"); pg.wait_for_timeout(300)
    F = [seg(d, c4) for d in ("2026-12-25", "2026-12-26", "2026-12-27")]
    gi = pg.evaluate("[...document.querySelectorAll('[data-cday=\"2026-12-25\"] .el,[data-cday=\"2026-12-26\"] .el,[data-cday=\"2026-12-27\"] .el')].map(e=>[e.className,getComputedStyle(e).boxShadow.split('inset').length-1])")
    ok("F 목표로 이은 발표연습 25~27: 띠가 그대로 이어짐(틈 없음) · 이름 한 번 · 날마다 상자 없음", all(F) and len({a["top"] for a in F}) == 1 and abs(F[0]["r"] - F[1]["l"]) <= 1 and abs(F[1]["r"] - F[2]["l"]) <= 1 and F[0]["tx"] == "발표연습" and F[1]["tx"] == F[2]["tx"] == "" and not any(" dd" in c_ for c_, _ in gi), [F, gi])
    gj = pg.evaluate("(()=>{const q=d=>document.querySelector('[data-cday=\"'+d+'\"] .el.gsp'),a=q('2026-12-25'),z=q('2026-12-27'),b=getComputedStyle(a,'::before'),r=a.getBoundingClientRect(),e=z.getBoundingClientRect();return [parseFloat(b.width)-(e.right-r.left),b.borderTopLeftRadius,b.borderTopRightRadius,getComputedStyle(q('2026-12-26'),'::before').content,getComputedStyle(z,'::before').content]})()")
    ok("F 목표 이름표: 첫 칸에서 한 번에 길게(세 칸 폭과 0.6픽셀 안) · 양 끝 둥긂 · 가운데 칸엔 이음매 없음", len([1 for c_, _ in gi if " gsp" in c_]) == 3 and abs(gj[0]) < .6 and gj[1:3] == ["7.5px", "7.5px"] and gj[3:] == ["none", "none"], [gi, gj])
    ok("F 하루짜리 목표(회의)는 상자 그대로 · 24일에 목표 고리", pg.evaluate("(()=>{const c=document.querySelector('[data-cday=\"2026-12-24\"]');return c.querySelectorAll('.el.dd').length===1&&c.querySelectorAll('.el.sp').length===0&&/--c/.test(c.querySelector('.dn').style.getPropertyValue('--gc'))&&getComputedStyle(c.querySelector('.dn')).boxShadow.includes('inset')})()"))
    ok("F 오늘 → 24 · 25일 목표 선도 그대로 있음", pg.locator("#mov path").count() >= 2, pg.locator("#mov path").count())


def fx109(pg):
    """10.9 번쩍임: 유리 카드를 품은 화면은 바뀔 때 흐렸다 밝히지 않는다(부모가 반투명해지면 카드가 바탕을 못 비춰 잿빛으로 번쩍)"""
    S = cstore([("2026-12-10", 5, 30, 140, 2), ("2026-12-12", 6, 36, 142, 3)])
    S["cfg"]["theme"] = "light"
    boot(pg, at(2026, 12, 16, 21, 30), S)
    ok("A 예전에 라이트로 저장했어도 어두운 화면", pg.evaluate("document.documentElement.dataset.theme") == "dark")
    probe = """(()=>{const G=[...document.querySelectorAll('*')].filter(e=>{const c=getComputedStyle(e);return (c.backdropFilter&&c.backdropFilter!=='none')||(c.webkitBackdropFilter&&c.webkitBackdropFilter!=='none')});
      const bad=[];for(const a of document.getAnimations()){const t=a.effect&&a.effect.target;if(!t||!t.isConnected)continue;let kf=[];try{kf=a.effect.getKeyframes()}catch(e){}
       const op=kf.some(k=>k.opacity!=null&&+k.opacity<1);const css=a.animationName&&getComputedStyle(t).opacity<1;if(!(op||css))continue;if(G.some(g=>g!==t&&t.contains(g)))bad.push((t.id||t.className||t.tagName)+':'+(a.animationName||'js'))}return bad})()"""
    res = {}
    for nm, js in (("달력 탭", "go('cal')"), ("운동 탭", "go('rec')"), ("종목 화면", "pushTp('run')"), ("돌아가기", "popTp()"), ("오늘 탭", "go('today')"), ("다음 달", "go('cal');calShift(1)"), ("날짜 누름", "document.querySelector('.cdy:not(.out)').click()"), ("오늘 단추", "document.querySelector('[data-cal=\"today\"]').click()")):
        pg.evaluate(js); pg.wait_for_timeout(30); res[nm] = pg.evaluate(probe)
    ok("B 탭 · 종목 화면 · 달 넘김 · 날짜 누름 · 오늘 단추: 유리 카드를 품은 쪽에 흐려지는 움직임 없음", all(not v for v in res.values()), res)
    ok("B 탭을 바꿔도 화면 덩어리 자체엔 움직임 없음(바로 바뀜)", pg.evaluate("getComputedStyle(document.querySelector('#v-cal')).animationName") in ("none", ""))


def clk1011(pg, ctx):
    """10.11 오늘 시계: 분이 바뀌는 그 순간에 넘어가고, 바늘은 숫자를 덮지 않고 흐르며, 지금 하는 일은 제 색으로 빛난다"""
    from datetime import timedelta
    S = base(prof={"name": "민", "bd": "", "d": "2026-12-01", "at": "x"})
    S["ev"] = {"o": {"t": "치과", "d": "2026-12-16", "ad": False, "a": 870, "b": 930, "c": 3}, "o2": {"t": "약속", "d": "2026-12-16", "ad": False, "a": 1200, "c": 4}}
    boot(pg, at(2026, 12, 16, 19, 29), S)
    p2 = ctx.new_page()
    p2.on("pageerror", lambda e: errors.append(f"오늘 시계 pageerror: {e}"))
    p2.clock.install(time=at(2026, 12, 16, 19, 29) + timedelta(seconds=57))
    p2.goto(U); p2.wait_for_timeout(250)
    p2.clock.pause_at(at(2026, 12, 16, 19, 29) + timedelta(seconds=59))
    d = lambda: (p2.locator("#dial .dclk").text_content() or "")
    n = lambda: (p2.locator("#nleft").text_content() or "")
    ok("A 오후 7:29:59 → 가운데 7:29 · 다음(약속 8:00)까지 31분 뒤", d() == "7:29" and "31분 뒤" in n(), [d(), n()])
    p2.clock.run_for(900)
    ok("A 0.9초 뒤(아직 59.9초): 그대로 7:29", d() == "7:29", d())
    p2.clock.run_for(200)
    ok("A 0초가 되는 그 순간: 7:30 · '30분 뒤'가 함께 넘어감", d() == "7:30" and "30분 뒤" in n(), [d(), n()])
    p2.clock.run_for(60000)
    ok("A 다음 분도 정확히: 7:31 · 29분 뒤", d() == "7:31" and "29분 뒤" in n(), [d(), n()])
    ok("A 20초마다 다시 그리던 것은 없앰(분에 한 번)", p2.evaluate("typeof schedMin==='function'&&typeof nextMin==='function'&&nextMin()>0&&nextMin()<=60015"))
    p2.close()
    boot(pg, at(2026, 12, 16, 14, 30), S)
    ok("B 치과가 시작하는 그 분(2:30): 조각이 빛나고 한 번 숨 쉼 · 시작 점에 물결 하나", pg.locator("#dial path.rng.now.pulse").count() == 1 and pg.locator("#dial .rip").count() == 1 and pg.locator("#dial .ep.now").count() == 1)
    ok("B 빛 색 = 그 일정의 색(치과 = 3번 색)", "--nc:var(--c3)" in (pg.get_attribute("#dial path.rng.now", "style") or ""), pg.get_attribute("#dial path.rng.now", "style"))
    boot(pg, at(2026, 12, 16, 14, 31), S)
    ok("B 2:31: 빛은 그대로 · 숨 쉼과 물결은 시작한 그 분에만", pg.locator("#dial path.rng.now").count() == 1 and pg.locator("#dial .pulse").count() == 0 and pg.locator("#dial .rip").count() == 0)
    boot(pg, at(2026, 12, 16, 15, 31), S)
    ok("B 끝난 뒤(3:31): 빛나는 조각 없음", pg.locator("#dial .now").count() == 0)
    boot(pg, at(2026, 12, 16, 19, 29) + timedelta(seconds=30), S)
    h = pg.evaluate("(()=>{const s=$('#dial svg'),g=$('#dial .hand'),l=g.querySelector('line'),R=+$('#dial .trk').getAttribute('r'),cy=+$('#dial .trk').getAttribute('cy');return {tr:g.getAttribute('transform'),inner:cy-(+l.getAttribute('y1')),outer:cy-(+l.getAttribute('y2')),R,num:R-36}})()")
    ok("C 바늘은 숫자(12 · 3 · 6 · 9)에 닿지 않음: 안쪽 끝이 숫자 바깥 · 바깥 끝은 고리 밖", h["inner"] >= h["num"] + 14 and h["outer"] > h["R"], h)
    ok("C 바늘 각도는 초까지(7:29:30 → 224.750도)", (h["tr"] or "").startswith("rotate(224.750 "), h["tr"])
    hs = pg.evaluate("(()=>{const g=$('#dial .hand'),t=g.getAttribute('transform'),R=+$('#dial .trk').getAttribute('r')+8,cx=+$('#dial .trk').getAttribute('cx'),cy=+$('#dial .trk').getAttribute('cy');g.setAttribute('transform',t.replace('224.750','224.700'));document.querySelector('#dial .hb').remove&&0;handStep();const b=document.querySelector('#dial .hb .jb'),a=224.75*Math.PI/180;return [g.getAttribute('transform')===t,Math.hypot(+b.getAttribute('cx')-(cx+R*Math.sin(a)),+b.getAttribute('cy')-(cy-R*Math.cos(a))),document.querySelectorAll('#dial .hb').length,document.getAnimations().filter(x=>x.effect.target&&x.effect.target.closest&&x.effect.target.closest('#dial')).length]})()")
    ok("C 바늘과 구슬은 10초마다 제자리로 한 걸음 · 쉬지 않고 도는 움직임은 없음(아이폰이 시계판을 매 장면 다시 그리지 않게)", hs[0] and hs[1] < .05 and hs[2] == 1 and hs[3] == 0, hs)
    pg.emulate_media(reduced_motion="reduce"); pg.evaluate("render()"); pg.wait_for_timeout(50)
    ok("C 움직임 줄이기를 켜면 바늘은 분마다 자리만 옮김", not pg.evaluate("document.getAnimations().some(a=>a.animationName==='hsw')"))
    pg.emulate_media(reduced_motion="no-preference")
    ok("D 가운데 시각 · 남은 시간은 숫자 폭이 같음(자릿수가 바뀌어도 흔들리지 않음)", "tabular-nums" in pg.evaluate("getComputedStyle($('#dial .dclk')).fontVariantNumeric") and "tabular-nums" in pg.evaluate("getComputedStyle($('#nleft')).fontVariantNumeric"))


def spl1012(pg, ctx):
    """10.12 여는 화면: 아이폰이 켜는 동안 띄우는 여는 그림(기기 크기마다)과, 앱 첫 화면에 겹쳐 둔 같은 모습이 한 치도 다르지 않게 이어진다"""
    import io
    from PIL import Image
    import numpy as np
    boot(pg, at(2026, 12, 16, 9, 0), None, {})
    ok("A 브라우저(홈 화면 앱 아님)에선 여는 화면을 바로 치움", pg.evaluate("!document.querySelector('#splash')&&!document.documentElement.classList.contains('spl')"))
    L = pg.evaluate("[...document.querySelectorAll('link[rel=apple-touch-startup-image]')].map(l=>[l.getAttribute('media'),l.getAttribute('href')])")
    ok("B 여는 그림 19장: 아이폰 11가지 · 아이패드 8가지(세로)", len(L) == 19 and sum("(-webkit-device-pixel-ratio: 3)" in m for m, _ in L) == 9 and sum("device-width: 1" in m or "device-width: 7" in m or "device-width: 8" in m for m, _ in L) == 8, len(L))
    st_ = pg.evaluate("Promise.all([...document.querySelectorAll('link[rel=apple-touch-startup-image]')].map(l=>fetch(l.href).then(r=>r.ok?r.blob().then(b=>createImageBitmap(b)).then(i=>[l.getAttribute('href'),i.width,i.height]):[l.getAttribute('href'),0,0])))")
    def want(h):
        w_, rest = h.split("/")[1].split("x"); hh, d = rest.split("@"); d = int(d.split(".")[0].split("-")[0]); return int(w_) * d, int(hh) * d
    ok("B 그림마다 그 기기의 화면 픽셀 크기와 꼭 맞음(아이폰 17 = 1206×2622)", all((w, h) == want(f) for f, w, h in st_) and ["splash/402x874@3.png", 1206, 2622] in st_, [x for x in st_ if (x[1], x[2]) != want(x[0])][:3])
    ok("B 아이폰 17 조건(402 × 874 · 배율 3 · 세로)이 그 그림을 가리킴", any(m == "screen and (device-width: 402px) and (device-height: 874px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" and f == "splash/402x874@3.png" for m, f in L))
    c3 = ctx.browser.new_context(viewport={"width": 402, "height": 874}, device_scale_factor=3, timezone_id="Asia/Seoul", locale="ko-KR", service_workers="block")
    p3 = c3.new_page()
    p3.on("pageerror", lambda e: errors.append(f"여는 화면 pageerror: {e}"))
    p3.clock.set_fixed_time(at(2026, 12, 16, 21, 30))
    p3.goto(U + "?splash")
    p3.wait_for_function("(()=>{const i=document.querySelector('#splash img');return i&&i.complete&&i.naturalWidth>0})()")
    p3.wait_for_timeout(150)
    r = p3.evaluate("(()=>{const e=$('#splash'),b=e.getBoundingClientRect(),c=getComputedStyle(e);return [b.x,b.y,b.width,b.height,+c.zIndex,c.display]})()")
    ok("C 첫 화면에 겹친 여는 화면: 화면 전체를 덮고 맨 위(창 · 탭 막대보다 위)", r[:4] == [0, 0, 402, 874] and r[4] >= 3000 and r[5] == "block", r)
    shot = np.asarray(Image.open(io.BytesIO(p3.screenshot())).convert("RGB"), np.int16)
    ref = np.asarray(Image.open(APP / "splash/402x874@3.png").convert("RGB"), np.int16)
    dif = np.abs(shot - ref)
    ok("D 아이폰이 띄우는 여는 그림 ↔ 앱이 그린 첫 화면: 픽셀 차이 평균 1단계 미만(눈으로 이음매 없음)", shot.shape == ref.shape and dif.mean() < 1.0 and dif.max() <= 16, [shot.shape, ref.shape, round(float(dif.mean()), 3), int(dif.max())])
    p3.clock.set_fixed_time(at(2026, 12, 16, 7, 0)); p3.reload()
    p3.wait_for_function("(()=>{const i=document.querySelector('#splash img');return i&&i.complete})()")
    ok("D 여는 화면 바탕은 시간대 하늘을 따르지 않음(아침 · 밤 같은 바탕) · 여는 그림은 한 장이라서", p3.evaluate("getComputedStyle($('#splash')).backgroundImage") == p3.evaluate("(()=>{document.documentElement.dataset.sky='n';return getComputedStyle($('#splash')).backgroundImage})()"))
    p3.evaluate("splashOut(true)"); p3.wait_for_timeout(60)
    ok("E 앱이 준비되면 0.45초에 걸쳐 걷힘", p3.evaluate("$('#splash').classList.contains('out')&&getComputedStyle($('#splash')).transitionDuration==='0.45s'"))
    p3.wait_for_timeout(600)
    ok("E 걷힌 뒤엔 화면에서 아예 빠짐(누르는 것을 막지 않음)", p3.evaluate("!document.querySelector('#splash')"))
    c3.close()


def hr1013(pg):
    """10.13 체감으로 보정: 짧고 세게 달린 날은 평균 심박이 낮게 잡힌다 → 체감 '힘듦' 이상이면 힘든 날. 강도 나눔 · 브리핑 · 수업이 한 가지 셈"""
    R = [("2026-12-15", 3.62, 33.9, 148, 4), ("2026-12-16", 3.45, 33.1, 146, 3), ("2026-12-17", 4.25, 40.3833, 155, 3),
         ("2026-12-19", 4.05, 30.15, 167, 5), ("2026-12-21", 4.41, 41.0, 151, 4), ("2026-12-22", 1.64, 14.73, 161, 5)]
    S = cstore(R, extra={"mhr": 198, "rhr": 60})
    boot(pg, at(2026, 12, 22, 20, 0), S)
    H = pg.evaluate("(()=>{const st=cSt(),Z=zones();return xlOf('run').map(e=>[kindOf(st,e),Math.round(hardOf(st,e,Z)*10)/10])})()")
    ok("H 15분을 세게(평균 161 · 체감 힘듦): 템포런 · 힘든 강도 14.7분 — 예전엔 워밍업 15분을 빼서 0분", H[5] == ["tempo", 14.7], H)
    ok("H 30분 · 평균 167 · 체감 힘듦: 30.2분 모두 힘든 강도", H[3] == ["tempo", 30.2], H)
    ok("H 존2 안에서 편하게(체감 적당 · 조금 힘듦): 이지런 · 0분", all(h == ["easy", 0] for h in (H[0], H[1], H[2], H[4])), H)
    mix = pg.evaluate("runSignals(tpOf('run'),xlOf('run')).find(g=>g.id==='mix')")
    ok("H 강도 나눔: 쉬운 강도 77%(예전 셈이면 90%를 넘음)", mix["v"] == "쉬운 강도 77%" and mix["pc"] == 77, mix)
    br = pg.evaluate("briefHTML(tpOf('run'),xlOf('run'))")
    ok("H 같은 셈: 브리핑의 쉬운 강도 시간도 77% · 이지런 4번 · 템포런 2번", "이지런 4번 · 템포런 2번 · 쉬운 강도 시간 77%" in br, br[-400:])
    pg.evaluate("pushTp('run')"); pg.wait_for_timeout(400)
    lr = pg.evaluate("lsMy(LESSONS.find(l=>l.my==='ratio'))")
    ok("H 같은 셈: 80/20 수업의 내 숫자도 쉬운 77% · 힘든 23%", "77%" in lr and "23%" in lr, lr)
    det(pg)
    ok("H 최근 칸: '최근 · 템포런' · 체감 힘듦", "최근 · 템포런" in t(pg, "#tpb .lastc") and "체감 · 힘듦" in t(pg, "#tpb .lastc"))
    S2 = json.loads(json.dumps(S)); S2["xl"]["run"][5]["fl"] = 4
    boot(pg, at(2026, 12, 22, 20, 0), S2)
    h2 = pg.evaluate("(()=>{const st=cSt(),e=xlOf('run')[5];return [kindOf(st,e),Math.round(hardOf(st,e,zones())*10)/10]})()")
    ok("H 같은 날 체감이 '조금 힘듦'이면 평균 심박(161)으로: 템포런 · 반(7분)", h2 == ["tempo", 7.4], h2)
    S3 = cstore([("2026-12-15", 3.5, 33, None, 3), ("2026-12-17", 3.6, 34, None, 3), ("2026-12-19", 3.4, 32, None, 3), ("2026-12-21", 2.0, 15, None, 5)], extra={"mhr": 198, "rhr": 60})
    boot(pg, at(2026, 12, 22, 9, 0), S3)
    h3 = pg.evaluate("(()=>{const st=cSt(),e=xlOf('run')[3];return [kindOf(st,e),Math.round(hardOf(st,e,zones())*10)/10]})()")
    ok("H 심박 없이 체감 '힘듦': 템포런 · 15분 모두", h3 == ["tempo", 15.0], h3)
    S4 = cstore([("2026-12-10", 4, 38, 148, 3), ("2026-12-12", 4, 38, 149, 3), ("2026-12-14", 4.1, 39, 148, 3), ("2026-12-16", 4, 38, 150, 3), ("2026-12-18", 4.2, 40, 149, 3), ("2026-12-20", 4, 38, 148, 3), ("2026-12-21", 7.5, 75, 150, 5)], extra={"mhr": 198, "rhr": 60})
    boot(pg, at(2026, 12, 22, 9, 0), S4)
    h4 = pg.evaluate("(()=>{const st=cSt(),e=xlOf('run')[6];return [kindOf(st,e),Math.round(hardOf(st,e,zones())*10)/10]})()")
    ok("H 롱런(평소의 1.25배 넘게)은 체감 '힘듦'이어도 길어서 힘든 것: 롱런 · 존2라 0분", h4 == ["long", 0], h4)
    a3 = pg.evaluate("LESSONS.find(l=>l.id==='a3').b.map(x=>x[1]).join(' ')")
    ok("H 수업(토크 테스트와 체감 강도)에 이 셈을 그대로 적음", "평균 심박이 낮게 나와도 힘든 날로 세요" in a3 and "롱런은 길어서 힘든 거라 빼요" in a3, a3[-200:])
    B = cstore([], extra={"mhr": 198, "rhr": 60}); B["tp"].append({"id": "b1", "k": "bike", "n": "자전거", "c": 3, "m": ["km", "min", "hr"]})
    B["xl"] = {"run": [], "b1": [{"id": f"b{i}", "d": d, "v": {"km": km, "min": mn, "hr": hr}, "at": d + "T09:00:00.000Z", "fl": fl} for i, (d, km, mn, hr, fl) in enumerate(
                 [("2026-12-10", 20, 60, 130, 3), ("2026-12-12", 20, 60, 131, 3), ("2026-12-14", 21, 61, 130, 3), ("2026-12-16", 20, 60, 129, 3), ("2026-12-18", 10, 30, 135, 5), ("2026-12-20", 40, 120, 132, 5)])]}
    boot(pg, at(2026, 12, 22, 9, 0), B)
    eh = pg.evaluate("(()=>{const p=tpOf('b1'),L=xlOf('b1');return L.map(e=>endHard(p,L,e))})()")
    ok("H 지구력 종목도 같은 규칙: 짧게 세게(체감 힘듦) = 힘든 날 · 평소의 2배 길게(체감 힘듦) = 아님", eh == [False, False, False, False, True, False], eh)


def spl1013(pg, ctx):
    """10.13 여는 화면 움직임: 정지 그림 그대로 시작 → 빛이 길을 오르며 실선으로 잇고 → 고리를 양쪽으로 돌아 12시에서 만나고 → 유리 시계가 오늘 시계 자리로"""
    import io
    from PIL import Image
    import numpy as np
    kw = dict(viewport={"width": 402, "height": 874}, device_scale_factor=3, timezone_id="Asia/Seoul", locale="ko-KR", service_workers="block")
    c3 = ctx.browser.new_context(**kw)
    p3 = c3.new_page()
    p3.on("pageerror", lambda e: errors.append(f"여는 화면 움직임 pageerror: {e}"))
    p3.clock.set_fixed_time(at(2026, 12, 16, 21, 30))
    p3.goto(U + "?splash")
    p3.evaluate("s=>{localStorage.clear();localStorage.setItem('sys7',JSON.stringify(s));localStorage.setItem('sys7-browser-ok','1')}", base())
    p3.reload()
    p3.wait_for_function("(()=>{const i=document.querySelector('#splash img');return i&&i.complete&&i.naturalWidth>0})()")
    p3.wait_for_timeout(150)
    n = p3.evaluate("(()=>{const A=splashPlay($('#splash'));A.forEach(a=>{a.pause();a.currentTime=0});window.__A=A;return A.length})()")
    ok("M 움직임이 붙음: 빛 · 지나온 길 · 고리 두 빛과 꼬리 · 반짝임 · 오늘 시계로 옮김 · 걷힘", n >= 16, n)
    shot = np.asarray(Image.open(io.BytesIO(p3.screenshot())).convert("RGB"), np.int16)
    ref = np.asarray(Image.open(APP / "splash/402x874@3.png").convert("RGB"), np.int16)
    dif = np.abs(shot - ref)
    ok("M 첫 장(0초)은 아이폰이 띄운 여는 그림과 같음 — 빛은 아직 안 보임", shot.shape == ref.shape and dif.mean() < 1.0 and int((dif.max(2) > 16).sum()) < 60, [round(float(dif.mean()), 3), int(dif.max()), int((dif.max(2) > 16).sum())])
    G = """(t)=>{__A.forEach(a=>a.currentTime=t);const fx=$('#splash .spfx'),tr=$('#splash .splart path.o'),L=tr.getTotalLength(),
      hp=h=>{const M=new DOMMatrix(getComputedStyle(h).transform);return [M.e,M.f,+getComputedStyle(h).opacity]},
      near=(x,y)=>{let b=1e9;for(let s=0;s<=L;s+=.25){const q=tr.getPointAtLength(s);b=Math.min(b,Math.hypot(q.x-x,q.y-y))}return b},
      th=fx.querySelector('.th'),off=parseFloat(getComputedStyle(th).strokeDashoffset),fr=tr.getPointAtLength(L-off),H=[...fx.querySelectorAll('.hd')].map(hp);
      return {H,near:near(H[0][0],H[0][1]),front:Math.hypot(fr.x-H[0][0],fr.y-H[0][1]),tS:SPL.tS,T:SPL.T,RM:SPL.RM,F:SPL.F,FD:SPL.FD}}"""
    g = p3.evaluate(G, 0)
    tS, T, RM = g["tS"], g["T"], g["RM"]
    ok("M 오르기가 먼저(전체의 4~7할) · 고리 돌기 · 0.82초에 만남", .4 * T <= tS <= .7 * T and T == 820, [tS, T])
    g = p3.evaluate(G, tS // 2)
    ok("M 오르는 중: 빛은 점선 길 위(그림 0.6칸 안) · 실선은 빛까지 이어짐", g["near"] < .6 and g["front"] < .6 and g["H"][0][2] == 1, g)
    g = p3.evaluate(G, (tS + T) // 2)
    (xl, yl, ol), (xr, yr, orr) = g["H"][1], g["H"][2]
    ok("M 고리를 도는 두 빛: 좌우 대칭 · 둘 다 고리 위 · 왼쪽 빛은 왼쪽으로", abs(xl + xr) < .05 and abs(yl - yr) < .05 and abs((xl * xl + yl * yl) ** .5 - RM) < .05 and abs((xr * xr + yr * yr) ** .5 - RM) < .05 and xl < 0 and ol == 1 and orr == 1, g["H"])
    g = p3.evaluate(G, T - 1)
    ok("M 0.82초: 두 빛이 12시에서 만남", all(((x) ** 2 + (y + RM) ** 2) ** .5 < 1.5 for x, y, _ in g["H"][1:]), g["H"])
    fo = p3.evaluate("(()=>{__A.forEach(a=>a.currentTime=SPL.T+80);return [...$('#splash .spfx').querySelectorAll('g:last-of-type > *')].map(e=>+getComputedStyle(e).opacity)})()")
    ok("M 만나는 순간 반짝임(바탕 그림의 별 모양)", max(fo) > .5, fo)
    mv = p3.evaluate("(()=>{__A.forEach(a=>a.currentTime=SPL.F+SPL.FD-1);const im=$('#splash img').getBoundingClientRect(),t=$('#dial circle.trk').getBoundingClientRect();return [im.left+im.width/2-(t.left+t.width/2),im.top+im.height/2-(t.top+t.height/2),im.width/62*SPL.RM-(+document.querySelector('#dial circle.trk').getAttribute('r')),+getComputedStyle($('#splash')).opacity]})()")
    ok("M 걷힐 때 유리 시계가 '오늘' 시계 자리 · 크기로 정확히 옮겨 가며 사라짐(0.5픽셀 안)", all(abs(x) < .5 for x in mv[:3]) and mv[3] < .02, mv)
    c3.close()
    # 홈 화면 앱처럼 켜기: 저절로 움직이고 1.4초 안에 걷힘
    ini = "Object.defineProperty(Navigator.prototype,'standalone',{get:()=>true})"
    c4 = ctx.browser.new_context(**kw); c4.add_init_script(ini)
    p4 = c4.new_page(); p4.on("pageerror", lambda e: errors.append(f"여는 화면 켜기 pageerror: {e}"))
    p4.clock.set_fixed_time(at(2026, 12, 16, 21, 30))
    p4.goto(U); p4.evaluate("s=>{localStorage.clear();localStorage.setItem('sys7',JSON.stringify(s))}", base()); p4.reload()
    st0 = p4.evaluate("[!!$('#splash .spfx'),document.documentElement.classList.contains('spl')]")
    p4.wait_for_timeout(1700)
    ok("M 홈 화면 앱으로 켜면 저절로 움직이고(빛이 붙음) 1.4초 남짓에 걷혀 사라짐 · 아래는 오늘 화면", st0 == [True, True] and p4.evaluate("!document.querySelector('#splash')") and p4.locator("#dial").is_visible(), st0)
    p4.reload(); p4.wait_for_timeout(120)
    p4.evaluate("$('#splash').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))"); p4.wait_for_timeout(600)
    ok("M 누르면 빨리 감아 금방 걷힘(0.6초 안)", p4.evaluate("!document.querySelector('#splash')"))
    c4.close()
    c5 = ctx.browser.new_context(reduced_motion="reduce", **kw); c5.add_init_script(ini)
    p5 = c5.new_page(); p5.goto(U); p5.evaluate("s=>{localStorage.clear();localStorage.setItem('sys7',JSON.stringify(s))}", base()); p5.reload()
    p5.wait_for_timeout(300)
    r5 = p5.evaluate("[!!document.querySelector('#splash'),!!document.querySelector('#splash .spfx')]")
    p5.wait_for_timeout(1200)
    ok("M 움직임 줄이기: 빛 없이 정지 그림 그대로 걷힘(10.12와 같음)", r5 == [True, False] and p5.evaluate("!document.querySelector('#splash')"), r5)
    c5.close()


def mtn1013(pg, ctx):
    """10.13 산 움직임: 노란 빛(지금)이 민트 꼬리를 끌며 왼쪽 능선을 올라 꼭대기에서 반짝이고 사라짐 → 쉬었다 다시. 이음매 없는 되풀이"""
    boot(pg, at(2026, 12, 22, 20, 6), base())
    pg.wait_for_timeout(300)
    i = pg.evaluate("""(()=>({n:MTA.length,inf:MTA.every(a=>a.effect.getTiming().iterations===1),same:new Set(MTA.map(a=>a.effect.getTiming().duration)).size===1,
      props:[...new Set(MTA.flatMap(a=>a.effect.getKeyframes().flatMap(k=>Object.keys(k))))].filter(x=>!['offset','easing','composite','computedOffset'].includes(x)).sort(),
      kids:[...document.querySelectorAll('#bgx .mfx i')].map(e=>e.className),M:window.MTN}))()""")
    ok("S 산에 빛 · 꼬리 · 반짝임 셋 · 한 번 가고 쉬었다 다시(쉬는 동안엔 움직임을 걸어 두지 않음)", i["n"] == 3 and i["inf"] and i["same"] and i["kids"] == ["mt", "mh", "ms"], i)
    ok("S 자리(transform)와 투명도만 움직임 — 합성기가 돌려 가벼움", i["props"] == ["opacity", "transform"], i["props"])
    M = i["M"]
    ok("S 같은 걸음: 화면 위 능선 길이 ÷ 오르는 시간 ≈ 초당 52픽셀 · 쉬는 틈 5.2초", abs(M["pl"] / M["C"] * 1000 - 52) < .6 and M["T"] == M["C"] + 1100 and M["rest"] == 5200, M)
    Q = """(t)=>{MTA.forEach(a=>{a.pause();a.currentTime=t});const sv=$('#bgx .mtn'),rd=sv.querySelector('.mr'),C=sv.getScreenCTM(),L=rd.getTotalLength(),P=[];
      for(let s=0;s<=L;s+=.5){const q=rd.getPointAtLength(s);P.push([C.a*q.x+C.e,C.d*q.y+C.f])}
      const near=(x,y)=>Math.min(...P.map(p=>Math.hypot(p[0]-x,p[1]-y))),top=(()=>{const X=RIDGE[bgOf()].x;let b=null,d=1e9;for(let s=0;s<=L;s+=.5){const q=rd.getPointAtLength(s);if(Math.abs(q.x-X)<d){d=Math.abs(q.x-X);b=[C.a*q.x+C.e,C.d*q.y+C.f]}}return b})(),
      [mt,mh,ms]=[...document.querySelectorAll('#bgx .mfx i')],B=$('#bgx').getBoundingClientRect(),hr=mh.getBoundingClientRect(),hc=[hr.left+hr.width/2,hr.top+hr.height/2],
      TM=new DOMMatrix(getComputedStyle(mt).transform),tw=mt.offsetWidth,th=mt.offsetHeight,te=TM.transformPoint(new DOMPoint(0,th/2)),tf=TM.transformPoint(new DOMPoint(tw,th/2)),
      op=e=>+getComputedStyle(e).opacity;
      return {head:near(...hc),tailEnd:near(te.x+B.left,te.y+B.top),tailFront:Math.hypot(tf.x+B.left-hc[0],tf.y+B.top-hc[1]),tailLen:Math.hypot(tf.x-te.x,tf.y-te.y),behind:te.x+B.left<hc[0],
        top:Math.hypot(hc[0]-top[0],hc[1]-top[1]),op:[op(mt),op(mh),op(ms)]}}"""
    g0 = pg.evaluate(Q, 0); gE = pg.evaluate(Q, M["T"])
    ok("S 이음매 없음: 처음과 끝 모두 아무것도 안 보임(투명)", g0["op"] == [0, 0, 0] and gE["op"] == [0, 0, 0], [g0["op"], gE["op"]])
    g = pg.evaluate(Q, M["C"] // 2)
    ok("S 오르는 중: 빛은 지구 끝 선 위(1픽셀 안) · 꼬리 끝도 선 위 · 꼬리는 빛 뒤(왼쪽)에서 빛에 닿음", g["head"] < 1 and g["tailEnd"] < 1.6 and g["tailFront"] < 1 and g["behind"] and g["op"][1] == 1, g)
    g = pg.evaluate(Q, M["C"] + 200)
    ok("S 다다름: 빛이 해 뜨는 자리(1픽셀 안) · 별이 반짝 · 꼬리는 빛 속으로 접힘", g["top"] < 1 and g["op"][2] > .9 and g["tailLen"] < .5, g)
    pg.set_viewport_size({"width": 820, "height": 1180}); pg.wait_for_timeout(500)
    M2 = pg.evaluate("window.MTN"); g = pg.evaluate(Q, M2["C"] // 2)
    ok("S 화면 크기가 바뀌면 다시 맞춤(아이패드: 같은 걸음이되 9초 안 · 빛은 능선 위)", M2["top"] != M["top"] and M2["C"] == min(9000, max(3800, round(M2["pl"] / 52 * 1000))) and g["head"] < 1, [M2, g["head"]])
    pg.set_viewport_size({"width": 402, "height": 874})
    pg.evaluate("localStorage.clear()"); pg.reload(); pg.wait_for_timeout(400)
    ok("S 설치 안내 화면(산 없음)엔 움직임도 없음", pg.evaluate("document.documentElement.classList.contains('gate')&&!MTA.length&&!document.querySelector('#bgx .mfx')"))
    c5 = ctx.browser.new_context(viewport={"width": 402, "height": 874}, reduced_motion="reduce", timezone_id="Asia/Seoul", locale="ko-KR", service_workers="block")
    p5 = c5.new_page(); p5.goto(U)
    p5.evaluate("s=>{localStorage.clear();localStorage.setItem('sys7',JSON.stringify(s));localStorage.setItem('sys7-browser-ok','1')}", base()); p5.reload(); p5.wait_for_timeout(400)
    ok("S 움직임 줄이기: 산은 그대로 · 빛은 없음", p5.evaluate("!MTA.length&&!document.querySelector('#bgx .mfx')&&!!document.querySelector('#bgx .mtn')"))
    c5.close()


def sky1014(pg, ctx):
    """10.14 쌓이는 하늘: 기록한 날마다 별 하나 · 오늘 별은 노랑(여러 번이면 커짐) · 기록하는 순간 누른 자리에서 빛이 올라가 별이 됨"""
    R = [("2026-12-15", 3.62, 33.9, 148, 4), ("2026-12-16", 3.45, 33.1, 146, 3), ("2026-12-17", 4.25, 40.4, 155, 3), ("2026-12-19", 4.05, 30.2, 167, 5), ("2026-12-21", 4.41, 41.0, 151, 4)]
    S = cstore(R, extra={"mhr": 198, "rhr": 60})
    S["ck"] = [{"id": "k1", "t": "서류 내기", "d": "2026-12-20", "done": "2026-12-18"}, {"id": "k2", "t": "치과 예약", "d": "2026-12-31"}]
    S["ev"]["g1"] = {"t": "시험", "d": "2027-01-10", "ad": True, "c": 4, "link": True, "rep": {"f": "n"}}
    S["rate"] = {"2026-12-14": {"g1": 1}, "2027-01-05": {"g1": 1}}
    boot(pg, at(2026, 12, 22, 19, 30), S); tab(pg, "rec"); pg.wait_for_timeout(300)
    Q = """(()=>{const G=skyGeo(),M=recMap(),svg=document.querySelector('#bgx .stars svg'),P=[...svg.querySelectorAll('path')].filter((p,i)=>i%5===4),
      xy=P.flatMap(p=>[...p.getAttribute('d').matchAll(/M([\\d.-]+) ([\\d.-]+)h/g)].map(m=>[+m[1],+m[2]])),td=document.querySelector('#bgx .stars .tds'),
      yr=x=>G.yr[Math.max(0,Math.min(G.yr.length-1,Math.round(x/4)))];
      return {days:M.size,today:M.get(TODAY)||0,n:xy.length,td:td?[td.offsetLeft+td.offsetWidth/2,td.offsetTop+td.offsetHeight/2,td.offsetWidth]:null,
        above:xy.concat(td?[[td.offsetLeft+td.offsetWidth/2,td.offsetTop+td.offsetHeight/2]]:[]).every(([x,y])=>y<=yr(x)-8&&y>=16&&x>=11&&x<=G.W-11),
        at:Object.fromEntries([...M.keys()].map(d=>[d,starAt(d,G).map(v=>Math.round(v*10)/10)])),
        tw:[...document.querySelectorAll('#bgx .stars .tw')].map(e=>{const c=getComputedStyle(e);return [parseFloat(c.animationDuration),parseFloat(c.animationDelay),c.animationIterationCount]})}})()"""
    q = pg.evaluate(Q)
    ok("Y 별 = 기록한 날 7일(운동 5 · 끝낸 할 일 1 · 목표 평가 1) · 앞날에 매긴 평가는 안 셈", q["days"] == 7 and q["n"] == 7 and q["today"] == 0 and q["td"] is None, q)
    tw = pg.evaluate("(()=>{const L=()=>document.getAnimations().filter(a=>a.effect.target.closest&&a.effect.target.closest('.stars')&&a.playState==='running');L().forEach(a=>a.cancel());const n0=L().length;twinkle();const A=L();return [n0,A.length,A.map(a=>[a.effect.getTiming().duration,a.effect.getTiming().iterations])]})()")
    ok("Y 별은 모두 능선 위 하늘 안에 · 반짝일 별은 많아야 9개 · 한 번에 하나씩 1.8초", q["above"] and len(q["tw"]) == 7 and tw == [0, 1, [[1800, 1]]], [q["tw"], tw])
    P0 = q["at"]
    # 저장하는 순간: 누른 자리에서 빛이 떠올라 별이 됨
    pg.evaluate("document.querySelector('#rbody [data-open$=\"|new\"]')?.click()"); pg.wait_for_timeout(500)
    if not pg.locator("#xrf").count():
        pg.evaluate("openSheet('xr:run|new')"); pg.wait_for_timeout(500)
    pg.fill('#xrf [data-xm="km"]', "1.64"); pg.fill("#xrmn", "14"); pg.fill('#xrf [data-xm="hr"]', "163"); c(pg, '#xrf [data-xfl="5"]', 60)
    b = pg.locator("#xrsave").bounding_box(); tx, ty = b["x"] + b["width"] / 2, b["y"] + b["height"] / 2
    pg.mouse.move(tx, ty); pg.mouse.down(); pg.mouse.up()
    f0 = pg.evaluate("(()=>{const L=document.getElementById('rise');if(!L)return null;const r=L.querySelector('.mh').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,!!document.querySelector('#bgx .stars .tds'),getComputedStyle(L).pointerEvents]})()")
    ok("Y 저장을 누르면 빛이 누른 자리에서 떠오름 · 아직 별은 없음 · 화면을 가리지 않음(누름 통과)", f0 is not None and abs(f0[0] - tx) < 12 and abs(f0[1] - ty) < 12 and f0[2] is False and f0[3] == "none", [f0, tx, ty])
    pg.wait_for_function("document.querySelector('#bgx .stars .tds')", timeout=3000); pg.wait_for_timeout(330)
    f1 = pg.evaluate("(()=>{const L=document.getElementById('rise'),r=L.querySelector('.ms').getBoundingClientRect(),lb=L.querySelector('.rlb'),b=lb.getBoundingClientRect(),[x,y]=starAt(TODAY,skyGeo());return {star:[r.left+r.width/2-x,r.top+r.height/2-y],lb:lb.textContent,in:b.left>=8&&b.right<=innerWidth-8&&b.top>=0,op:+getComputedStyle(lb).opacity}})()")
    ok("Y 빛이 오늘 별 자리에 닿아 반짝임(1픽셀 안) · 이름표 '기록한 날 8일째' · 화면 안", all(abs(v) < 1 for v in f1["star"]) and f1["lb"] == "기록한 날 8일째" and f1["in"] and f1["op"] > .5, f1)
    pg.wait_for_timeout(3200)
    q1 = pg.evaluate(Q)
    ok("Y 빛은 사라지고 별만 남음 · 오늘 별은 노랑 · 지난 별 자리는 그대로(날짜로 정해짐)", pg.locator("#rise").count() == 0 and q1["td"] is not None and q1["td"][2] == 15 and all(q1["at"][d] == P0[d] for d in P0) and "255, 217, 138" in pg.evaluate("getComputedStyle(document.querySelector('.tds')).backgroundImage"), q1["td"])
    # 같은 날 한 번 더: 별이 커짐 · 이름표는 오늘 몇 번째
    tab(pg, "cal"); pg.wait_for_timeout(300)
    c(pg, '[data-ckt="k2"]', 60)
    pg.wait_for_function("document.querySelector('#rise .rlb')&&document.querySelector('#rise .rlb').textContent", timeout=3000)
    lb2 = pg.evaluate("document.querySelector('#rise .rlb').textContent"); pg.wait_for_timeout(2600)
    q2 = pg.evaluate(Q)
    ok("Y 할 일을 끝내도 빛이 오름 · 이름표 '오늘 기록 2개' · 오늘 별이 커짐(15 → 19픽셀)", lb2 == "오늘 기록 2개" and q2["td"][2] == 19 and q2["days"] == 8, [lb2, q2["td"]])
    c(pg, '[data-ckt="k2"]', 60); pg.wait_for_timeout(200)
    ok("Y 할 일을 되돌리면 빛 없이 별이 도로 작아짐", pg.locator("#rise").count() == 0 and pg.evaluate(Q)["td"][2] == 15)
    # 여러 날이 한꺼번에(백업 되돌리기 · 가져오기)면 빛 없이 하늘만
    pg.evaluate("commit(s=>{for(let i=1;i<=9;i++)s.xl.run.push({id:'z'+i,d:'2026-11-0'+i,v:{km:3,min:30},at:'2026-11-0'+i+'T09:00:00Z'})})"); pg.wait_for_timeout(150)
    ok("Y 여러 날이 한꺼번에 늘면 빛 없이 하늘만 새로(17일)", pg.locator("#rise").count() == 0 and pg.evaluate(Q)["n"] == 16, pg.evaluate(Q)["n"])
    pg.set_viewport_size({"width": 820, "height": 1180}); pg.wait_for_timeout(500)
    ok("Y 화면 크기가 바뀌면 능선에 맞춰 다시", pg.evaluate(Q)["above"])
    pg.set_viewport_size({"width": 402, "height": 874}); pg.wait_for_timeout(300)
    # 1년 치: 별이 작아지고, 바둑판처럼 줄 서지 않음
    Y = cstore([((datetime(2026, 12, 22) - timedelta(days=i)).strftime("%Y-%m-%d"), 4, 30, 150, 3) for i in range(365)])
    boot(pg, at(2026, 12, 22, 21, 0), Y); tab(pg, "rec"); pg.wait_for_timeout(300)
    r = pg.evaluate("""(()=>{const P=[...document.querySelectorAll('#bgx .stars svg path')].filter((p,i)=>i%5===4),xy=P.flatMap(p=>[...p.getAttribute('d').matchAll(/M([\\d.-]+) ([\\d.-]+)h/g)].map(m=>[+m[1],+m[2]]));
      const nn=xy.map((a,i)=>Math.min(...xy.filter((b,j)=>j!==i).map(b=>Math.hypot(a[0]-b[0],a[1]-b[1])))).sort((a,b)=>a-b);return {n:xy.length,w:Math.max(...P.map(p=>+p.getAttribute('stroke-width'))),spread:nn[Math.floor(nn.length*.9)]/Math.max(.5,nn[Math.floor(nn.length*.1)])}})()""")
    ok("Y 1년 치 364개(오늘은 노란 별 따로) · 별 지름 2픽셀 안 · 가까운 별까지 거리가 고르지 않음(줄 서지 않음)", r["n"] == 364 and r["w"] < 2 and r["spread"] > 2.5, r)
    c5 = ctx.browser.new_context(viewport={"width": 402, "height": 874}, reduced_motion="reduce", timezone_id="Asia/Seoul", locale="ko-KR", service_workers="block")
    p5 = c5.new_page(); p5.on("pageerror", lambda e: errors.append(f"쌓이는 하늘 pageerror: {e}"))
    p5.goto(U); p5.evaluate("s=>{localStorage.clear();localStorage.setItem('sys7',JSON.stringify(s));localStorage.setItem('sys7-browser-ok','1')}", S); p5.clock.set_fixed_time(at(2026, 12, 22, 19, 30)); p5.reload(); p5.wait_for_timeout(400)
    p5.mouse.click(200, 400); p5.evaluate("commit(s=>{s.xl.run.push({id:'q',d:TODAY,v:{km:2,min:20},at:'x'})})"); p5.wait_for_timeout(100)
    ok("Y 움직임 줄이기: 빛 없이 바로 별 · 반짝임 멈춤", p5.locator("#rise").count() == 0 and p5.evaluate("!!document.querySelector('#bgx .stars .tds')&&[...document.querySelectorAll('.tw')].every(e=>getComputedStyle(e).display==='none')"))
    c5.close()


def rise1014(pg):
    """10.14 화면을 열 때 한 번: 숫자가 차오르고(끝은 원래 글자 그대로) 막대는 바닥에서 쌓이고 선은 왼쪽부터 · 매분 다시 그릴 때는 안 함"""
    R = [("2026-12-15", 3.62, 33.9, 148, 4), ("2026-12-16", 3.45, 33.1, 146, 3), ("2026-12-17", 4.25, 40.4, 155, 3), ("2026-12-19", 4.05, 30.2, 167, 5), ("2026-12-21", 4.41, 41.0, 151, 4), ("2026-12-22", 1.64, 14.73, 161, 5)]
    S = cstore(R, extra={"mhr": 198, "rhr": 60})
    boot(pg, at(2026, 12, 22, 21, 10), S)
    pg.evaluate("go('rec')")
    a = pg.evaluate("document.querySelector('#rbody .tpt .tpv').textContent"); pg.wait_for_timeout(250); m = pg.evaluate("document.querySelector('#rbody .tpt .tpv').textContent"); pg.wait_for_timeout(700)
    z = pg.evaluate("document.querySelector('#rbody .tpt .tpv').textContent")
    f = lambda s: float(re.match(r"[\d.]+", s)[0])
    ok("X 운동 탭을 열면 큰 숫자가 차오름(0부터) · 끝은 1.64km 그대로 · 글자 수가 같아 옆이 밀리지 않음", f(a) < .4 and f(a) < f(m) < 1.64 and z == "1.64km" and len(a) == len(m) == len(z), [a, m, z])
    pg.evaluate("pushTp('run');document.querySelector('#dtx').click()"); pg.wait_for_timeout(30)
    g = pg.evaluate("""(()=>{const sv=document.querySelector('#tpb .wkc2 svg'),B=[...sv.querySelectorAll('.br')],cs=getComputedStyle(B[0]);
      return {rise:sv.classList.contains('rise'),n:B.length,i:B.map(b=>+b.style.getPropertyValue('--i')),an:cs.animationName,org:cs.transformOrigin,box:cs.transformBox,
        tiles:[...document.querySelectorAll('#tpb .lastc .tile b')].map(b=>b.textContent),sg:[...document.querySelectorAll('#tpb .sgv')].map(e=>e.textContent)}})()""")
    ok("X 종목 화면의 자세히를 펼치면 주간 막대가 왼쪽부터 차례로 바닥에서 쌓임", g["rise"] and g["n"] >= 2 and g["i"] == sorted(g["i"]) and g["an"] == "barup" and g["box"] == "fill-box", g)
    pg.wait_for_timeout(1300)
    h = pg.evaluate("({tiles:[...document.querySelectorAll('#tpb .lastc .tile b')].map(b=>b.textContent),sg:[...document.querySelectorAll('#tpb .sgv')].map(e=>e.textContent),cnt:document.querySelectorAll('#tpb [data-cnt]').length})")
    ok("X 차오른 뒤 값은 원래 글자 그대로: 1.64 · 14분 44초 · 8:59 · 161 · '최근 7일 17.8km'", h["tiles"][0].startswith("1.64") and h["tiles"][1] == "14분 44초" and h["tiles"][2].startswith("8:59") and h["tiles"][3].startswith("161") and any("최근 7일 17.8km" == x for x in h["sg"]) and h["cnt"] == 0, h)
    # 처음에 바뀌는 값과 안 바뀌는 값(페이스는 거꾸로 가는 숫자라 차오르지 않음)
    ok("X 여는 순간: 거리 · 시간 · 심박은 낮은 값에서 · 페이스는 처음부터 제 값", g["tiles"][0] != h["tiles"][0] and g["tiles"][1] != h["tiles"][1] and g["tiles"][2] == h["tiles"][2] and g["tiles"][3] != h["tiles"][3], [g["tiles"], h["tiles"]])
    pg.evaluate("popTp()"); pg.evaluate("go('today')"); pg.evaluate("go('rec')"); q0 = pg.evaluate("document.querySelector('#rbody .tpt .tpv').textContent"); pg.evaluate("pushTp('run')")
    ok("X 같은 화면을 다시 열 때는 바로 제 값(처음 한 번만 차오름)", q0 == "1.64km" and pg.evaluate("!document.querySelector('#tpb svg.tpc.rise')&&!document.querySelector('#tpb [data-cnt]')"), q0)
    pg.evaluate("commit(s=>{s.xl.run.push({id:'nw',d:TODAY,v:{km:2.4,min:20},at:'2026-12-22T21:11:00Z'})})"); pg.wait_for_timeout(100); pg.evaluate("popTp()"); pg.evaluate("go('today')"); pg.evaluate("go('rec')")
    ok("X 새 기록이 생기면 다시 차오름", pg.evaluate("!!document.querySelector('#rbody [data-cnt]')")); pg.wait_for_timeout(900)
    pg.evaluate("commit(s=>{s.xl.run=s.xl.run.filter(e=>e.id!=='nw')})"); pg.evaluate("pushTp('run')"); pg.wait_for_timeout(1300)
    pg.evaluate("DETX=true;render()"); pg.wait_for_timeout(60)
    ok("X 매분 다시 그릴 때는 움직이지 않음", pg.evaluate("!document.querySelector('#tpb svg.tpc.rise')&&document.querySelector('#tpb .lastc .tile b').textContent.startsWith('1.64')"))
    pg.evaluate("DETX=false;render();document.querySelector('#dtx').click()"); pg.wait_for_timeout(60)
    k = pg.evaluate("[...document.querySelectorAll('#tpb .dtb svg.tpc')].map(s=>[s.classList.contains('rise'),!!s.querySelector('.ln')])")
    ok("X 자세한 그래프를 펼치면 선이 왼쪽부터 그려짐", len(k) >= 3 and all(r for r, _ in k) and sum(1 for _, l in k if l) >= 2 and pg.locator("#tpb .dtb svg.tpc .br").count() >= 6, k)
    pg.wait_for_timeout(1300)
    ok("X 다 그려지면 점선 흔적 없음(선이 온전히 이어짐)", pg.evaluate("[...document.querySelectorAll('#tpb .dtb svg.tpc path')].filter(p=>p.getAttribute('stroke-width')==='2.4').every(p=>!p.style.strokeDasharray)"))
    H = cstore([("2026-12-20", 3, 25, 165, 5), ("2026-12-22", 2, 15, 170, 6)])
    for e in H["xl"]["run"]: e["v"]["cad"] = 168
    boot(pg, at(2026, 12, 22, 21, 10), H); pg.evaluate("pushTp('run');DETX=true;render()"); pg.wait_for_timeout(300)
    ok("X 힘든 날뿐이면 심박당 거리 칸에 이유를 적음(그래프 4칸 그대로)", pg.locator(FC).count() == 4 and "편하게 달린 날이 하나 생기면" in t(pg, "#tpb .dtb"), pg.locator(FC).count())


def chip1014(pg):
    """10.14 달력 칸 글자: 넘칠 때만 끝이 흐려짐(반쪽 글자 없음)"""
    S = cstore([("2026-12-16", 3.45, 33.1, 146, 3)])
    S["ev"].update({"g1": {"t": "정보처리 필기", "d": "2026-12-17", "ad": True, "c": 4, "link": True, "rep": {"f": "n"}}, "e1": {"t": "회의", "d": "2026-12-18", "ad": True, "c": 2, "rep": {"f": "n"}}})
    S["ck"] = [{"id": "k1", "t": "건강검진 이번 달 안에 예약하고 받으러", "d": "2026-12-31"}]
    boot(pg, at(2026, 12, 22, 21, 6), S); tab(pg, "cal"); pg.wait_for_timeout(300)
    r = pg.evaluate("[...document.querySelectorAll('#calg .tx')].map(e=>[e.textContent,e.classList.contains('cut'),e.scrollWidth>e.clientWidth+1,getComputedStyle(e).webkitMaskImage||getComputedStyle(e).maskImage])")
    ok("C 넘치는 글자(정보처리 필기 · 건강검진 …)만 끝이 흐려짐 · 맞는 글자(러닝 · 회의)는 그대로", all(c == o for _, c, o, _ in r) and any(c for _, c, _, _ in r) and all("gradient" in m if c else m == "none" for _, c, _, m in r) and ["회의", False] in [x[:2] for x in r], r)


def trk1014(pg):
    """10.14 러닝 화면 트랙을 도는 빛 · 탭 막대 더 맑은 유리"""
    S = cstore([("2026-12-21", 4.41, 41.0, 151, 4), ("2026-12-22", 1.64, 14.73, 161, 5)])
    S["tp"].append({"id": "pu", "k": "pushup", "n": "팔굽혀펴기", "c": 3, "m": ["reps", "sets", "tr"]}); S["xl"]["pu"] = []
    boot(pg, at(2026, 12, 22, 21, 10), S); pg.evaluate("pushTp('run')"); pg.wait_for_timeout(500)
    r = pg.evaluate("""(()=>{const fx=document.querySelector('#bgx .tfx');if(!fx)return null;const A=document.getAnimations().filter(a=>a.effect.target.closest&&a.effect.target.closest('.tfx'));A.forEach(a=>a.pause());
      const sv=document.querySelector('#bgx .bsc'),M=sv.getScreenCTM(),p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d','M43 160 A107 107 0 0 1 150 53 H190');sv.appendChild(p);const L=p.getTotalLength(),P=[];for(let s=0;s<=L;s+=.25){const q=p.getPointAtLength(s);P.push([M.a*q.x+M.e,M.d*q.y+M.f])}p.remove();
      const hd=fx.querySelector('.mh'),at=t=>{A.forEach(a=>a.currentTime=t);const r=hd.getBoundingClientRect(),c=[r.left+r.width/2,r.top+r.height/2];return [Math.min(...P.map(q=>Math.hypot(q[0]-c[0],q[1]-c[1]))),+getComputedStyle(hd).opacity,c]};
      const I=window.TRKI,out={n:A.length,inf:A.every(a=>a.effect.getTiming().iterations===1),s:at(0),m:at(I.C*.5),e:at(I.C-1),r:at(I.T)};A.forEach(a=>a.play());return out})()""")
    ok("T 러닝 화면 바탕: 트랙 레인 한가운데를 빛이 돎(1픽셀 안) · 한 바퀴 돌고 쉼", r and r["n"] == 2 and r["inf"] and r["m"][0] < 1 and r["m"][1] == 1, r)
    ok("T 이음매 없음: 처음 · 끝 · 쉬는 동안은 투명 · 끝은 화면 오른쪽 밖", r["s"][1] == 0 and r["e"][1] < .02 and r["r"][1] == 0 and r["e"][2][0] >= 402, r)
    pg.evaluate("popTp()"); pg.wait_for_timeout(400)
    ok("T 러닝 화면을 나가면 빛도 사라짐", pg.locator("#bgx .tfx").count() == 0)
    pg.evaluate("pushTp('pu')"); pg.wait_for_timeout(400)
    ok("T 다른 종목 화면엔 트랙 빛 없음 · 산의 빛은 그대로 하나", pg.locator("#bgx .tfx").count() == 0 and pg.locator("#bgx .mfx").count() == 1 and pg.evaluate("MTA.length") == 3)
    NV = "(()=>{const e=document.getElementById('nav'),c=getComputedStyle(e),b=c.backdropFilter||c.webkitBackdropFilter,a=c.backgroundColor.match(/[\\d.]+/g).map(Number);return {ov:e.classList.contains('ov'),b,al:a.length>3?a[a.length-1]:1,sh:getComputedStyle(document.querySelector('#nav button')).textShadow}})()"
    pg.evaluate("popTp()"); tab(pg, "rec"); pg.wait_for_timeout(900); n = pg.evaluate(NV)
    ok("T 탭 막대: 뒤가 산 · 하늘뿐이면 맑은 유리(흐림 3픽셀 · 물들임 거의 없음) · 글자엔 옅은 그늘", not n["ov"] and "blur(3px)" in n["b"] and n["al"] <= .2 and n["sh"] != "none", n)
    Z = cstore([("2026-12-21", 4.41, 41.0, 151, 4)]); Z["ck"] = [{"id": f"k{i}", "t": f"할 일 {i}번 적어 두기", "d": "2026-12-31"} for i in range(9)]
    boot(pg, at(2026, 12, 22, 21, 10), Z); tab(pg, "cal"); pg.evaluate("scrollTo(0,200)"); pg.wait_for_timeout(500); n = pg.evaluate(NV)
    ok("T 글 · 칸이 지나가면 살짝 짙게(글자가 겹쳐도 읽힘)", n["ov"] and "blur(7px)" in n["b"] and .3 <= n["al"] <= .5, n)
    pg.evaluate("(()=>{window.__v=document.getElementById('nav').classList.contains('ov');window.__f=0;new MutationObserver(()=>{const v=document.getElementById('nav').classList.contains('ov');if(v!==window.__v){window.__v=v;window.__f++}}).observe(document.getElementById('nav'),{attributes:true})})()")
    for y in range(200, 900, 14):
        pg.evaluate(f"scrollTo(0,{y})"); pg.wait_for_timeout(12)
    pg.wait_for_timeout(500)
    ok("T 넘기는 동안 짙음 ↔ 맑음이 깜빡이지 않음(많아야 한 번)", pg.evaluate("window.__f") <= 1, pg.evaluate("window.__f"))


def hold1015(pg):
    """10.15.1 유리 방울(그래픽)을 못 쓰는 기기에서도 — 아래 탭: 막대 어디든 손가락이 닿으면 위치 바가 그 밑으로 와서, 뗄 때까지 막대 안에서 손가락을 따라다님 · 머물거나 뗀 자리의 탭으로"""
    R = [("2026-12-15", 3.62, 33.9, 148, 4), ("2026-12-19", 4.05, 30.2, 167, 5), ("2026-12-21", 4.41, 41.0, 151, 4), ("2026-12-22", 1.64, 14.73, 161, 5)]
    S = cstore(R, extra={"mhr": 198, "rhr": 60}); S["ck"] = [{"id": f"k{i}", "t": f"할 일 {i}", "d": "2026-12-31"} for i in range(12)]
    kw = dict(viewport={"width": 402, "height": 874}, timezone_id="Asia/Seoul", locale="ko-KR", service_workers="block", has_touch=True, is_mobile=True)

    def mk(**x):
        cx = pg.context.browser.new_context(**kw, **x); q = cx.new_page()
        q.on("pageerror", lambda e: errors.append(f"따라다니기 pageerror: {e}"))
        q.goto(U); boot(q, at(2026, 12, 22, 22, 30), S); q.evaluate("DR.gl=DR.gl||1;DR.ok=false")
        q.evaluate("()=>{window.__F=null;const f=e=>{__F=e.touches[0]?e.touches[0].clientX:null};addEventListener('touchstart',f,{capture:true,passive:true});addEventListener('touchmove',f,{capture:true,passive:true})}")
        cdp = cx.new_cdp_session(q); bx = q.locator("#nav .in").bounding_box(); y = bx["y"] + bx["height"] / 2; w = bx["width"] / 3
        X = lambda i: bx["x"] + w * (i + .5)
        T = lambda k, *xs, yy=None: cdp.send("Input.dispatchTouchEvent", {"type": k, "touchPoints": [{"x": a, "y": yy or y, "id": n} for n, a in enumerate(xs)]})
        return cx, q, X, T, w
    cx, q, X, T, w = mk()
    st1 = "(()=>{const l=$('#nav .lens'),r=l.getBoundingClientRect(),n=$('#nav').getBoundingClientRect(),m=new DOMMatrix(getComputedStyle(l).transform);return {c:r.left+r.width/2,x:m.e,sx:m.a,sy:m.d,tab:TAB,drag:l.classList.contains('drag'),in:$('#nav .in').classList.contains('dragging'),css:l.style.transform,hl:$$('#nav button.hl').map(b=>b.dataset.v).join(),out:[+(n.left-r.left).toFixed(2),+(r.right-n.right).toFixed(2)]}})()"
    log = "ms=>{window.__L=[];const t0=performance.now(),f=()=>{const l=$('#nav .lens').getBoundingClientRect(),m=new DOMMatrix(getComputedStyle($('#nav .lens')).transform);__L.push([performance.now()-t0,l.left+l.width/2,__F,TAB,$$('#nav button.hl').map(b=>b.dataset.v).join(),m.a]);if(performance.now()-t0<ms)requestAnimationFrame(f)};f()}"
    q.evaluate("go('rec')"); q.wait_for_timeout(600)
    # A 대고 있기
    q.evaluate(log, 900); T("touchStart", X(0)); q.wait_for_timeout(1000)
    h = q.evaluate(st1); L = q.evaluate("__L"); xs = [r[1] for r in L]; sw = next((i for i, r in enumerate(L) if r[3] == "today"), None)
    hl = [r[4] for i, r in enumerate(L) if r[4] and (i == 0 or r[4] != L[i - 1][4])]
    ok("P 운동에서 오늘에 손가락을 대고 있으면, 떼지 않아도 오늘 탭으로 바뀜", h["tab"] == "today" and h["drag"] and h["in"] and q.locator("#v-today").is_visible() and q.locator("#v-rec").is_hidden(), h)
    ok("P 위치 바가 운동 자리에서 되돌아감 없이 손가락 밑으로 미끄러져 옴(가운데 = 손가락) · 지나는 탭에 차례로 불", abs(xs[0] - X(2)) < 1 and all(b <= a + .3 for a, b in zip(xs, xs[1:])) and abs(h["c"] - X(0)) < .5 and hl in (["rec", "cal", "today"], ["rec", "today"]), [xs[0], h["c"], X(0), hl])
    ok("P 화면은 바가 손가락에 다 온 뒤에 바뀜(오는 도중에 화면을 바꾸느라 끊기지 않게)", sw is not None and abs(xs[sw] - X(0)) < 1 and L[sw][0] < 520, [sw, sw is not None and L[sw][:2]])
    # B 막대 안에서 손가락을 따라다님
    T("touchMove", X(0) + w * .62); q.wait_for_timeout(60); a = q.evaluate(st1); T("touchMove", X(1) + 17); q.wait_for_timeout(60); b = q.evaluate(st1)
    ok("P 손가락이 간 만큼 바의 가운데가 정확히 따라감(칸에 맞춰 서지 않음)", abs(a["c"] - (X(0) + w * .62)) < .5 and abs(b["c"] - (X(1) + 17)) < .5, [a["c"], b["c"]])
    T("touchMove", X(2) + 150); q.wait_for_timeout(60); a = q.evaluate(st1); T("touchMove", X(0) - 90); q.wait_for_timeout(60); b = q.evaluate(st1)
    ok("P 손가락이 막대 밖으로 나가도 바는 막대 안에만(양 끝에서 멈춤)", abs(a["x"] - 2 * w) < .5 and abs(b["x"]) < .5 and max(a["out"] + b["out"]) < .6, [a["out"], b["out"]])
    T("touchEnd"); q.wait_for_timeout(600); h = q.evaluate(st1)
    ok("P 떼면 그 자리 탭에 내려앉음", h["tab"] == "today" and h["css"] == "translateX(0%)" and not h["drag"] and not h["in"] and h["hl"] == "", h)
    # C 대자마자 밀기: 끊김 없이
    q.evaluate("go('rec')"); q.wait_for_timeout(600); q.evaluate(log, 1500); t0 = time.time(); T("touchStart", X(0))
    while time.time() - t0 < 1.15:
        T("touchMove", X(0) + 2 * w * min(1, (time.time() - t0) / 1.1))
    T("touchEnd"); q.wait_for_timeout(600); L = q.evaluate("__L"); t1 = next(r[0] for r in L if r[2] is not None)
    F = [r for r in L if r[2] is not None and 330 < r[0] - t1 < 1050]; er = sorted(abs(r[1] - max(X(0), min(X(2), r[2]))) for r in F); stp = [abs(b[1] - a[1]) for a, b in zip(F, F[1:])]; fst = [abs(b[2] - a[2]) for a, b in zip(F, F[1:])]
    ok("P 다른 탭에 대자마자 밀어도(기다리지 않아도) 바로 따라다님 · 손가락과의 거리 가운데값 1.5픽셀 안", len(F) > 20 and er[len(er) // 2] < 1.5, [len(F), er[len(er) // 2], er[-1]])
    ok("P 드드득 없음: 바가 제자리걸음하다 튀지 않음(한 프레임에 손가락보다 멀리 뛰지 않음 · 멈춘 프레임이 손가락과 같음)", max(stp) <= max(fst) + 6 and sum(d < .05 for d in stp) <= sum(d < .05 for d in fst) + 3, [max(stp), max(fst), sum(d < .05 for d in stp), sum(d < .05 for d in fst)])
    ok("P 지나가기만 한 달력으로는 화면이 바뀌지 않음 · 뗀 자리(운동)로", "cal" not in [r[3] for r in L] and q.evaluate("TAB") == "rec" and q.evaluate(st1)["css"] == "translateX(200%)", sorted({r[3] for r in L}))
    T("touchStart", X(1)); q.wait_for_timeout(90); tr = q.evaluate("(()=>{const c=getComputedStyle($('#nav .lens'));return [c.transitionProperty,c.transitionDuration,c.willChange]})()"); T("touchCancel"); q.wait_for_timeout(500)
    ok("P 따라다니는 동안 자리(transform)에 전환을 걸지 않음(걸면 아이폰에서 손가락이 움직일 때마다 처음부터 다시 시작돼 튐)", "transform" not in tr[0] and tr[0] != "all" and tr[2] == "transform", tr)
    # D 머물면 바뀜
    T("touchStart", X(2)); q.wait_for_timeout(200)
    for i in range(1, 11):
        T("touchMove", X(2) - w * i / 10); q.wait_for_timeout(16)
    m = q.evaluate("TAB"); q.wait_for_timeout(330); b = q.evaluate(st1)
    ok("P 밀다가 달력에서 머물면 떼지 않아도 달력으로", m == "rec" and b["tab"] == "cal" and b["drag"], [m, b["tab"]])
    for i in range(1, 9):
        T("touchMove", X(1) - w * i / 8); q.wait_for_timeout(12)
    T("touchEnd"); q.wait_for_timeout(600); h = q.evaluate(st1)
    ok("P 밀다가 바로 떼면 뗀 쪽(오늘)으로", h["tab"] == "today" and h["css"] == "translateX(0%)", h)
    # E 톡 누르기 · 도중에 떼기
    q.evaluate("go('rec')"); q.wait_for_timeout(600); T("touchStart", X(0)); q.wait_for_timeout(50); x0 = q.evaluate(st1); T("touchEnd"); x1 = q.evaluate(st1); q.wait_for_timeout(700); h = q.evaluate(st1)
    ok("P 톡 누르면 누른 탭으로 · 바는 보이던 자리에서 이어서 감(뒤로 튀지 않음)", h["tab"] == "today" and h["css"] == "translateX(0%)" and x1["c"] <= x0["c"] + 1 and x1["tab"] == "today", [x0["c"], x1["c"], h["tab"]])
    q.evaluate("go('cal')"); q.wait_for_timeout(600); q.evaluate("scrollTo(0,300)"); q.wait_for_timeout(100); y0 = q.evaluate("scrollY"); T("touchStart", X(1)); q.wait_for_timeout(60); T("touchEnd"); q.wait_for_timeout(900)
    ok("P 지금 탭(달력)을 누르면 맨 위로", y0 > 200 and q.evaluate("scrollY") < 2 and q.evaluate("TAB") == "cal", [y0, q.evaluate("scrollY")])
    q.evaluate("scrollTo(0,300)"); q.wait_for_timeout(100); T("touchStart", X(1)); q.wait_for_timeout(60)
    for i in range(1, 7):
        T("touchMove", X(1) + 30 * i / 6, yy=X and 838 - 12 * i); q.wait_for_timeout(16)
    a = q.evaluate(st1); y1 = q.evaluate("scrollY"); T("touchEnd"); q.wait_for_timeout(500)
    ok("P 손가락이 위로 비껴가도 계속 따라다님 · 화면은 따라 넘어가지 않음", abs(a["c"] - (X(1) + 30)) < 1 and y1 == 300, [a["c"], X(1) + 30, y1])
    # F 막대 가장자리도 막대
    nb = q.locator("#nav").bounding_box(); T("touchStart", nb["x"] + 2); q.wait_for_timeout(500); a = q.evaluate("TAB"); T("touchEnd"); q.wait_for_timeout(500)
    ok("P 막대 맨 가장자리(단추 바깥)에 닿아도 따라옴", a == "today" and q.evaluate("TAB") == "today", a)
    # G 끊긴 누름
    q.evaluate("go('cal')"); q.wait_for_timeout(500); T("touchStart", X(0)); q.wait_for_timeout(70); T("touchCancel"); q.wait_for_timeout(600); h = q.evaluate(st1)
    ok("P 오는 도중에 끊기면(전화 등) 바꾸지 않고 달력 자리로 되돌아감", h["tab"] == "cal" and h["css"] == "translateX(100%)" and not h["in"], h)
    T("touchStart", X(2)); q.wait_for_timeout(60); T("touchStart", X(2), 200); q.wait_for_timeout(100); T("touchEnd"); q.wait_for_timeout(600); h = q.evaluate(st1)
    ok("P 둘째 손가락이 닿아도 바가 떠 있는 채 멈추지 않음", not h["drag"] and not h["in"] and h["css"] == "translateX(100%)" and h["tab"] == "cal", h)
    # H 잡고 있는 동안 화면이 다시 그려져도
    T("touchStart", X(0)); q.wait_for_timeout(600); T("touchMove", X(0) + w * .4); q.evaluate("render()"); q.wait_for_timeout(60); h = q.evaluate(st1); T("touchEnd"); q.wait_for_timeout(600)
    ok("P 따라다니는 동안 화면이 다시 그려져도(날씨 도착 등) 바는 손가락에", h["drag"] and abs(h["c"] - X(0) - w * .4) < .5, [h["c"], X(0) + w * .4])
    # I 종목 화면
    q.evaluate("pushTp('run')"); q.wait_for_timeout(700); T("touchStart", X(0)); q.wait_for_timeout(500); T("touchEnd"); q.wait_for_timeout(500); a = q.evaluate("TAB")
    T("touchStart", X(2)); q.wait_for_timeout(60); T("touchEnd"); q.wait_for_timeout(500)
    ok("P 러닝 화면을 열어 둔 채 오늘에 갔다가 운동을 눌러 돌아와도 러닝 화면 그대로(두 번 눌린 것으로 치지 않음)", a == "today" and q.evaluate("[TAB,SUB]") == ["rec", "run"] and q.locator("#v-tp").is_visible(), [a, q.evaluate("[TAB,SUB]")])
    # J 고르는 칸도 같은 방식: 어디든 대면 따라옴 · 끄는 동안 전환 없음 · 위아래로 밀면 나서지 않음
    q.evaluate("RTAB='l';render()"); q.wait_for_timeout(400); ob = q.locator('#tpb .pseg [data-rtab="s"]').bounding_box(); oy = ob["y"] + ob["height"] / 2
    T("touchStart", ob["x"] + ob["width"] / 2, yy=oy); q.wait_for_timeout(500); r = q.evaluate("(()=>{const l=$('#tpb .pseg .slens'),c=getComputedStyle(l),m=new DOMMatrix(c.transform);return [RTAB,$('#tpb .pseg').className,m.e,c.transitionProperty==='none'||c.transitionDuration==='0s']})()"); T("touchEnd"); q.wait_for_timeout(500)
    ok("P 통계 / 수업 같은 고르는 칸도: 고르지 않은 칸에 대면 렌즈가 그 밑으로 옴 · 떼기 전엔 바뀌지 않음 · 떼면 바뀜", r[0] == "l" and "dragging" in r[1] and abs(r[2]) < 1 and r[3] and q.evaluate("RTAB") == "s", [r, q.evaluate("RTAB")])
    q.evaluate("RTAB='l';render()"); q.wait_for_timeout(300); T("touchStart", ob["x"] + 60, yy=oy)
    T("touchMove", ob["x"] + 61, yy=oy - 24); T("touchMove", ob["x"] + 61, yy=oy - 40); q.wait_for_timeout(160)
    r = q.evaluate("$('#tpb .pseg').className"); T("touchEnd"); q.wait_for_timeout(300)
    ok("P 고르는 칸 위에서 위아래로 넘기면 렌즈는 나서지 않음", "dragging" not in r and q.evaluate("RTAB") == "l", r)
    cx.close()
    cx, q, X, T, w = mk(reduced_motion="reduce")
    q.evaluate("go('rec')"); q.wait_for_timeout(300); T("touchStart", X(0)); q.wait_for_timeout(50); a = q.evaluate(st1); q.wait_for_timeout(250); r = q.evaluate("TAB"); T("touchEnd"); q.wait_for_timeout(200)
    ok("P 움직임 줄이기: 미끄러짐 없이 바로 손가락 밑에", abs(a["c"] - X(0)) < .5 and r == "today" and q.evaluate("$('#nav .lens').style.transform") == "translateX(0%)", [a["c"], r])
    cx.close()


def live1120(pg, ctx):
    """11.2 움직이는 우주: 위치를 켜면 북극성을 시계 가운데에 두고 실제 별자리가 돌고, 아래엔 지금 햇빛과 도시 불빛의 지구. 끄면 그림 한 장으로"""
    import io, math
    from datetime import datetime, timezone
    from PIL import Image
    import numpy as np
    LA, LO = 37.57, 126.98; R = math.radians
    WX = lambda dt, la=LA, lo=LO, code=0: {"sys7-bg": "space", "sys7-wx": json.dumps({"on": 1, "lat": la, "lon": lo, "code": code, "at": int(dt.timestamp() * 1000), "d": dt.strftime("%Y-%m-%d"), "t": -3, "hi": 4, "lo": -6, "sr": 463, "ss": 1037})}
    def lst(dt, lo=LO):   # 앱과 따로: 0시 그리니치 항성시(뉴컴 식)에 흐른 시간을 더한다
        u = dt.astimezone(timezone.utc); a = (14 - u.month) // 12; y = u.year + 4800 - a; m = u.month + 12 * a - 3
        jd0 = u.day + (153 * m + 2) // 5 + 365 * y + y // 4 - y // 100 + y // 400 - 32045 - .5; T = (jd0 - 2451545) / 36525
        g = 24110.54841 + 8640184.812866 * T + .093104 * T * T + 1.002737909350795 * (u.hour * 3600 + u.minute * 60 + u.second); return (g / 240 + lo) % 360
    ON = "LV.on&&!LV.busy"; ST = """(()=>{const r=LV.s.getBoundingClientRect(),t=$('#dial .trk').getBoundingClientRect(),m=new DOMMatrix(getComputedStyle(LV.s).transform),p=LV.p.getBoundingClientRect();
      return {dx:r.left+r.width/2-(t.left+t.width/2),dy:r.top+r.height/2-(t.top+t.height/2),a:Math.atan2(m.b,m.a)*180/Math.PI,k:LV.s.offsetWidth/4,cx:r.left+r.width/2,cy:r.top+r.height/2,p:[p.left,p.top],wall:+getComputedStyle($('#bgx .wall')).opacity,lv:+getComputedStyle(LV.el).opacity}})()"""
    S = cstore([("2026-12-15", 3.62, 33.9, 148, 4), ("2026-12-19", 4.05, 30.2, 167, 5), ("2026-12-21", 4.41, 41.0, 151, 4)], extra={"mhr": 198, "rhr": 60})
    dt = at(2026, 12, 23, 23, 30); boot(pg, dt, S, {"sys7-bg": "space"}); pg.wait_for_timeout(600)
    ok("L 위치를 끄면 그림 한 장(처음 우주 그대로)", pg.evaluate("!LV.on&&!$('#bgx .uv')&&getComputedStyle($('#bgx .wall')).opacity==='1'&&!document.documentElement.classList.contains('uvn')"))
    pg.evaluate("x=>{localStorage.setItem('sys7-wx',x);render()}", WX(dt)["sys7-wx"]); pg.wait_for_function(ON, timeout=9000); pg.wait_for_timeout(1900); q = pg.evaluate(ST)
    ok("L 위치를 켜면 서서히 바뀜: 하늘이 덮고 그림은 물러남", q["lv"] == 1 and q["wall"] == 0, q)
    ok("L 북극성은 시계 한가운데(0.6픽셀 안)", abs(q["dx"]) < .6 and abs(q["dy"]) < .6, [q["dx"], q["dy"]])
    d = (q["a"] + lst(dt) + 180) % 360 - 180
    ok("L 하늘이 돈 각도 = 지금 그곳의 항성시(0.03도 안)", abs(d) < .03, [q["a"], lst(dt), d])
    # 밝은 별이 화면의 그 자리에 실제로 있는지(예일 목록과 따로 적은 자리)
    ST5 = {"카펠라": (79.172, 45.998), "알데바란": (68.980, 16.509), "두베": (165.932, 61.751), "알카이드": (206.885, 49.313), "미르파크": (51.081, 49.861), "셰다르": (10.127, 56.537), "코카브": (222.676, 74.155), "카스토르": (113.650, 31.888), "폴룩스": (116.329, 28.026)}
    pg.add_style_tag(content="#app,#nav,#pet,#pnt,#ptr,#sbar,.stars,.uvp{visibility:hidden!important}#bgx::after{display:none!important}"); pg.wait_for_timeout(200)
    im = np.asarray(Image.open(io.BytesIO(pg.screenshot())).convert("L"), int); hit = {}
    for n, (ra, de) in ST5.items():
        h = R(lst(dt) - ra); rr = 2 * math.tan(R(90 - de) / 2) * q["k"]; x = q["cx"] - rr * math.sin(h); y = q["cy"] - rr * math.cos(h)
        if 6 < x < 396 and 6 < y < 660: hit[n] = [round(x), round(y), int(im[round(y) - 2:round(y) + 3, round(x) - 2:round(x) + 3].max())]
    ok("L 밝은 별 다섯 넘게 실제 그 자리에 보임(2픽셀 안)", len(hit) >= 5 and all(v[2] > 120 for v in hit.values()), hit)
    # 지구: 카메라를 따로 셈해 서울과 동해의 화면 자리
    def cam(la, lo):
        C = pg.evaluate("[LV.H0,LV.GU,LV.LY,LV.FL]"); W, H = 402, 874; vec = lambda a, b: np.array([math.cos(R(a)) * math.cos(R(b)), math.cos(R(a)) * math.sin(R(b)), math.sin(R(a))])
        u = vec(LA - C[1], LO); N = vec(LA - C[1] + 90, LO); E = np.cross(N, u); dip = math.acos(1 / (1 + C[0])); pt = dip - math.atan((C[2] - .5) / C[3]); fw = N * math.cos(pt) - u * math.sin(pt); up = N * math.sin(pt) + u * math.cos(pt)
        w = vec(la, lo) - u * (1 + C[0]); z = w @ fw; return W / 2 + (w @ E) / z * C[3] * H, H / 2 - (w @ up) / z * C[3] * H
    sx, sy = cam(LA, LO)
    ok("L 내가 있는 곳의 노란 빛이 지구 위 그 자리에(1픽셀 안) · 카드와 막대 사이", abs(q["p"][0] - sx) < 1 and abs(q["p"][1] - sy) < 1 and 715 < sy < 768, [q["p"], sx, sy])
    ex, ey = cam(37.8, 131.0); box = lambda a, x, y, r=3: a[round(y) - r:round(y) + r + 1, round(x) - r:round(x) + r + 1]
    ok("L 밤: 서울엔 도시 불빛 · 동해는 어두움", box(im, sx, sy).max() > 190 and box(im, ex, ey).mean() < 70, [int(box(im, sx, sy).max()), float(box(im, ex, ey).mean())])
    G = pg.evaluate("(()=>{const G=skyGeo(),M=recMap();return {mid:G.yr[Math.round(G.yr.length/2)],H:G.H,ok:[...M.keys()].every(d=>{const [x,y]=starAt(d,G);return y<=G.yr[Math.max(0,Math.min(G.yr.length-1,Math.round(x/4)))]-8}),mfx:!!document.querySelector('#bgx .mfx'),n:M.size}})()")
    ok("L 기록한 날의 별은 새 지구 끝 위에만 · 그림의 능선 빛은 쉼", abs(G["mid"] - G["H"] * pg.evaluate("LV.LY")) < 1.5 and G["ok"] and G["n"] == 3 and not G["mfx"], G)
    pg.wait_for_timeout(1500); an = pg.evaluate("document.getAnimations().filter(a=>a.playState==='running'&&a.effect.target.closest&&a.effect.target.closest('.uv')).length")
    ok("L 가만히 두면 하늘도 지구도 멈춰 있음(5초에 한 걸음)", an == 0, an)
    # 한 시간 뒤
    pg.clock.set_fixed_time(at(2026, 12, 24, 0, 30)); pg.evaluate("lvTurn()"); a2 = pg.evaluate(ST)["a"]
    ok("L 한 시간 뒤: 하늘이 시계 반대 방향으로 15.04도", abs(((q["a"] - a2) % 360) - 15.041) < .02, (q["a"] - a2) % 360)
    # 낮
    dn = at(2026, 12, 23, 12, 40); boot(pg, dn, S, WX(dn)); pg.wait_for_function(ON, timeout=9000); pg.wait_for_timeout(1500); pg.add_style_tag(content="#app,#nav,#pet,#pnt,#ptr,#sbar,.stars,.uvp{visibility:hidden!important}#bgx::after{display:none!important}"); pg.wait_for_timeout(200)
    c3 = np.asarray(Image.open(io.BytesIO(pg.screenshot())).convert("RGB"), int); L = box(c3, *cam(37.6, 128.4)).reshape(-1, 3).mean(0); Z = box(c3, ex, ey).reshape(-1, 3).mean(0); lim = box(c3, 201, 674.7 - 3, 1).mean()
    ok("L 낮: 땅은 바다보다 붉고 덜 푸름 · 지구 끝엔 밝은 대기 · 불빛 꺼짐", L[0] - L[2] > Z[0] - Z[2] + 25 and Z[2] > Z[0] and lim > 120, [L.tolist(), Z.tolist(), float(lim)])
    # 앱을 다시 열면 그동안의 시간이 흘러옴 · 그림을 거치지 않음
    pg.evaluate("t=>localStorage.setItem('sys7-lvt',String(t))", int(dn.timestamp() * 1000) - 5 * 3600 * 1000); pg.reload(); e0 = pg.evaluate("[document.documentElement.dataset.lv,getComputedStyle($('#bgx .wall')).opacity]")
    pg.wait_for_function("LV.on", timeout=9000); f = pg.evaluate("(()=>{const A=LV.an;if(!A)return null;const k=A.effect.getKeyframes().map(x=>parseFloat(x.transform.slice(7)));return [A.effect.getTiming().duration,k[1]-k[0]]})()"); pg.wait_for_timeout(3200); q3 = pg.evaluate(ST)
    ok("L 다섯 시간 만에 열면: 하늘 75.2도가 2.6초에 흘러와 지금에 멈춤", f and f[0] == 2600 and abs(f[1] + 75.2) < .1 and abs((q3["a"] + lst(dn) + 180) % 360 - 180) < .03 and pg.evaluate("LV.an===null"), [f, q3["a"]])
    ok("L 켤 때 예전 그림을 거치지 않음(은하수가 겹쳐 보이지 않게)", e0 == ["1", "0"], e0)
    # 끄고 켜기
    pg.evaluate("bgPick('aurora')"); pg.wait_for_timeout(1500); r1 = pg.evaluate("[LV.on,getComputedStyle($('#bgx .wall:not(.pv)')).opacity,+getComputedStyle(LV.el).opacity,document.documentElement.classList.contains('uvn')]"); pg.evaluate("bgPick('space')"); pg.wait_for_function(ON, timeout=9000); pg.wait_for_timeout(300)
    ok("L 다른 배경을 고르면 물러나고, 우주로 돌아오면 다시", r1 == [False, "1", 0, False] and pg.evaluate("LV.on"), r1)
    pg.evaluate("wxOff()"); pg.wait_for_timeout(1400)
    ok("L 위치를 끄면 처음 우주로 · 마지막 본 때도 지움", pg.evaluate("!LV.on&&getComputedStyle($('#bgx .wall')).opacity==='1'&&localStorage.getItem('sys7-lvt')===null&&!localStorage.getItem('sys7-wx').includes('lat')"))
    for nm, la in (("남반구", -33.9), ("북극 가까이", 70.0)):
        boot(pg, dn, S, WX(dn, la)); pg.wait_for_timeout(900); ok(f"L {nm}에선 그림 한 장(북쪽 하늘이 맞지 않아서)", pg.evaluate("!LV.on&&getComputedStyle($('#bgx .wall')).opacity==='1'"))
    # 그래픽이 끊겨도 · 자료를 못 받아도 · 움직임 줄이기
    boot(pg, dn, S, WX(dn)); pg.wait_for_function(ON, timeout=9000); pg.evaluate("LV.gl.getExtension('WEBGL_lose_context').loseContext()"); pg.wait_for_timeout(250); g0 = pg.evaluate("[LV.on,getComputedStyle($('#bgx .wall')).opacity]"); pg.wait_for_function(ON, timeout=9000)
    ok("L 그래픽이 끊기면 그림으로 물러났다가 스스로 되살아남", g0 == [False, "1"] and pg.locator("#bgx .uv").count() == 1, g0)
    pg.route("**/bg/e/**", lambda r: r.abort()); boot(pg, dn, S, dict(WX(dn), **{"sys7-lvt": "1"})); pg.wait_for_timeout(1300)
    ok("L 자료를 못 받으면(처음 켰는데 인터넷이 없을 때) 그림 한 장", pg.evaluate("!LV.on&&getComputedStyle($('#bgx .wall')).opacity==='1'")); pg.unroute("**/bg/e/**")
    cx = ctx.browser.new_context(viewport={"width": 402, "height": 874}, timezone_id="Asia/Seoul", locale="ko-KR", service_workers="block", reduced_motion="reduce"); p5 = cx.new_page(); p5.goto(U); boot(p5, dn, S, dict(WX(dn), **{"sys7-lvt": str(int(dn.timestamp() * 1000) - 36000000)})); p5.wait_for_function(ON, timeout=9000)
    ok("L 움직임 줄이기: 흘러오는 움직임 없이 바로 지금 하늘", p5.evaluate("LV.an===null||LV.an===undefined") and abs((p5.evaluate(ST)["a"] + lst(dn) + 180) % 360 - 180) < .03); cx.close()
    pg.evaluate("openSheet('set')"); pg.wait_for_timeout(400); ok("L 설정에 무엇이 움직이는지 한 줄", "지금 있는 곳의 지구와 별이 실제처럼 움직여요" in t(pg, "#shc"))


def egg1130(pg, ctx):
    """11.3 숨은 별 일곱 · 달력의 선은 글자를 비켜 감 · 창은 다 올라온 뒤에 뒤를 붙잡음"""
    import math
    from datetime import timedelta
    LA, LO = 37.57, 126.98
    WX = lambda dt, on=1: {"sys7-bg": "space", "sys7-wx": json.dumps({"on": on, "lat": LA, "lon": LO, "code": 0, "at": int(dt.timestamp() * 1000), "d": dt.strftime("%Y-%m-%d"), "t": -3, "hi": 4, "lo": -6, "sr": 463, "ss": 1037})}
    ON = "LV.on&&!LV.busy"
    S = cstore([("2026-12-15", 3.62, 33.9, 148, 4), ("2026-12-22", 1.64, 14.73, 161, 5)], extra={"mhr": 198, "rhr": 60}); S["prof"]["d"] = "2026-12-10"
    S["rt"] = [{"id": "wake", "key": "wake", "n": "기상", "t": 420, "on": True, "days": []}, {"id": "sleep", "key": "sleep", "n": "취침", "t": 1380, "on": True, "days": []}, {"id": "eng", "n": "영어 단어", "t": 780, "t2": 900, "on": True, "days": []}]
    S["ev"] = {"g1": {"t": "발표연습", "d": "2026-12-25", "ad": True, "c": 4, "link": True, "rep": {"f": "n"}}, "g2": {"t": "회의", "d": "2026-12-24", "ad": True, "c": 7, "link": True, "rep": {"f": "n"}}, "g3": {"t": "첫 마라톤", "d": "2027-02-14", "ad": True, "c": 2, "link": True, "rep": {"f": "n"}}, "e1": {"t": "치과 예약", "d": "2026-12-23", "ad": False, "a": 1260, "b": None, "c": 1, "rep": {"f": "n"}}}
    S["xl"]["run"] += [{"id": f"w{i}", "d": d, "v": {"km": 3, "min": 30}, "at": d + "T10:00:00Z"} for i, d in enumerate(("2026-12-16", "2026-12-17", "2026-12-18"))]
    dt = at(2026, 12, 23, 23, 30)
    TAP = """([x,y,n])=>{const g=document.elementFromPoint(x,y);for(let i=0;i<(n||1);i++){const e=document.elementFromPoint(x,y),t=[new Touch({identifier:1,target:e,clientX:x,clientY:y})];e.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,cancelable:true,touches:t,changedTouches:t}));const ok=e.dispatchEvent(new TouchEvent('touchend',{bubbles:true,cancelable:true,touches:[],changedTouches:t}));if(ok)e.click&&e.click()}return g&&(g.id||g.className&&(g.className.baseVal||g.className)||g.tagName)}"""
    cx = ctx.browser.new_context(viewport={"width": 402, "height": 874}, timezone_id="Asia/Seoul", locale="ko-KR", service_workers="block", has_touch=True, is_mobile=True); p = cx.new_page(); er = []
    p.on("pageerror", lambda e: er.append(str(e))); p.goto(U)
    G = lambda: p.evaluate("eggs().slice().sort((a,b)=>a-b)")
    boot(p, dt, S, WX(dt)); p.wait_for_function(ON, timeout=9000); p.wait_for_timeout(1500)
    keep = p.evaluate("JSON.stringify(S)")
    ok("S 처음: 켜진 별 없음 · 설정에도 흔적 없음", G() == [] and p.locator("#bgx .uvd").count() == 0 and p.evaluate("openSheet('set')||$('#dipb')===null"), G()); p.evaluate("closeSheet(true)"); p.wait_for_timeout(300)
    # 글 · 칸 · 단추 · 시계 고리 위는 세지 않는다
    Z = p.evaluate("""(()=>{const c=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;return tapZone({x,y,g:document.elementFromPoint(x,y)})},d=$('#dial .trk').getBoundingClientRect(),q=(x,y)=>tapZone({x,y,g:document.elementFromPoint(x,y)});
      return {명언:c('#tqt'),제목:c('#ttitle'),날씨:c('#twx button,#twx .wxc'),지금:c('#nowc'),막대:c('#nav'),톱니:c('[data-open="set"]'),고리:q(d.left+d.width/2,d.top+3),시계:q(d.left+d.width/2,d.top+d.height/2),하늘:q(386,500)}})()""")
    EP = p.evaluate("(()=>{const n=$('#nowc').getBoundingClientRect(),R=[];for(let y=innerHeight*LV.LY+10;y<$('#nav').getBoundingClientRect().top-6;y+=4)for(let x=8;x<396;x+=8)if(tapZone({x,y,g:document.elementFromPoint(x,y)})==='earth')R.push([x,y]);return R})()"); Z["지구"] = "earth" if len(EP) > 20 else len(EP); EX, EY = EP[len(EP) // 2]
    ok("S 톡톡톡 자리: 글 · 칸 · 단추 · 고리는 세지 않고, 시계 가운데 · 빈 하늘 · 지구만", all(not Z[k] for k in ("명언", "제목", "날씨", "막대", "톱니", "고리")) and [Z["시계"], Z["하늘"], Z["지구"]] == ["clock", "sky", "earth"], Z)
    q = p.evaluate("(()=>{const b=$('#tqt').getBoundingClientRect(),m=$('#tqt .qm').getBoundingClientRect(),z=y=>tapZone({x:200,y,g:document.elementFromPoint(200,y)});return m.top-b.top>20?[z(b.top+4),z(m.top+8)]:['sky','']})()"); z0 = p.evaluate("QPAUSE"); p.evaluate("(()=>{const b=$('#tqt').getBoundingClientRect(),m=$('#tqt .qm').getBoundingClientRect();if(m.top-b.top>20)$('#tqt').dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:200,clientY:b.top+4}))})()"); z1 = p.evaluate("QPAUSE"); p.evaluate("$('#tqt .qm').click()"); z2 = p.evaluate("QPAUSE"); p.evaluate("$('#tqt .qm').click()")
    ok("S 짧은 명언 위의 빈자리는 하늘(명언이 멈추지 않음) · 글을 누르면 그대로 멈춤", q == ["sky", ""] and z0 == z1 and z2 != z1, [q, z0, z1, z2])
    p.evaluate(TAP, [386, 500, 2]); p.wait_for_timeout(700); p.evaluate(TAP, [386, 500, 1]); p.wait_for_timeout(200)
    ok("S 두 번은 아무 일도 없음 · 쉬었다 누르면 처음부터 셈", p.locator("#bgx .met").count() == 0)
    p.wait_for_timeout(700); p.evaluate(TAP, [386, 500, 3]); n1 = p.locator("#bgx .met").count(); p.wait_for_timeout(1000)
    ok("S 빈 하늘 세 번: 별똥별이 떨어지고 메라크가 켜짐", n1 == 1 and G() == [1] and "메라크가 켜졌어요 · 북두칠성 1 / 7" in p.evaluate("$('#toasts').textContent"), [n1, G()])
    p.wait_for_timeout(2600); ok("S 별똥별은 흔적 없이 사라짐", p.locator("#bgx .met,#bgx .mtr,#bgx .glt").count() == 0)
    # 켜진 별의 자리 = 실제 별의 자리
    def star(ra, de):
        q = p.evaluate("(()=>{const r=LV.s.getBoundingClientRect();return{cx:r.left+r.width/2,cy:r.top+r.height/2,k:LV.s.offsetWidth/4,l:lvLst(Date.now())}})()"); h = math.radians(q["l"] - ra); r = 2 * math.tan(math.radians(90 - de) / 2) * q["k"]; return q["cx"] - r * math.sin(h), q["cy"] - r * math.cos(h)
    POS = "i=>{const c=document.querySelector('#bgx .uvd [data-s=\"'+i+'\"] circle').getBoundingClientRect();return[c.left+c.width/2,c.top+c.height/2]}"
    a, b = p.evaluate(POS, 1), star(165.460, 56.382); ok("S 켜진 별은 진짜 메라크 자리에(0.7픽셀 안)", math.hypot(a[0] - b[0], a[1] - b[1]) < .7, [a, b])
    # 지구: 지난 하루
    p.evaluate(TAP, [EX, EY, 3]); p.wait_for_timeout(900); st = p.evaluate("({on:!!STG,op:+getComputedStyle($('#app')).opacity,nav:+getComputedStyle($('#nav')).opacity,hold:LV.hold,k:LV.an&&LV.an.effect.getKeyframes().map(x=>parseFloat(x.transform.slice(7))),b:STG&&STG.b.textContent})")
    ok("S 지구 세 번: 글과 칸이 물러나고 어제 이 시각부터 흐름 · 하늘은 꼭 한 바퀴", st["on"] and st["op"] == 0 and st["nav"] == 0 and st["hold"] == 1 and abs(abs(st["k"][1] - st["k"][0]) - 360) < .01 and st["b"].startswith(("어제 오후 11", "오늘 오전 12")), st)
    p.evaluate("(()=>{const r=$('#stg');r.click()})()"); p.wait_for_timeout(900); z = p.evaluate("[!!STG,document.querySelector('#stg')===null,+getComputedStyle($('#app')).opacity,LV.hold,LV.an===null,parseFloat(LV.s.style.transform.slice(7))+lvLst(Date.now())]")
    ok("S 중간에 누르면 바로 지금으로 돌아옴 · 별은 끝까지 봐야 켜짐", z[:5] == [False, True, 1, 0, True] and abs(z[5]) < .02 and G() == [1], [z, G()])
    L = p.evaluate("(()=>{const z=Date.now(),L=dayLog(z-SID*1000,z);return L.map(x=>[new Date(x[0]).getHours(),x[2]])})()")
    ok("S 지난 하루에는 그때 하던 일: 자는 시간 · 기상 · 내 루틴 · 오늘 일정", ["자는 시간", "기상", "영어 단어", "치과 예약"] == [x[1] for x in L if x[1] in ("자는 시간", "기상", "영어 단어", "치과 예약")][:4] or {"자는 시간", "기상", "영어 단어", "치과 예약"} <= {x[1] for x in L}, L)
    p.clock.resume(); p.evaluate("eggDay()"); p.wait_for_function("!STG", timeout=30000); p.wait_for_timeout(500)
    ok("S 끝까지 보면 페크다", G() == [1, 2] and p.evaluate("LV.hold") == 0, G()); p.clock.set_fixed_time(dt); p.evaluate("render()"); p.wait_for_timeout(300)
    # 시계 한가운데
    want = [(dt.date() - at(2005, 3, 2).date()).days + 1, 14, 357]; got = []
    for i in range(3):
        c = p.evaluate("(()=>{const r=$('#dial .trk').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})()"); p.evaluate(TAP, [c[0], c[1], 3]); p.wait_for_timeout(1300); got.append([p.evaluate("$('#dial .dclk').textContent"), p.evaluate("$('#dial .dsub').textContent")]); p.wait_for_timeout(3700)
    ok("S 시계 가운데 세 번: 태어난 날 · 오르다 · 올해부터 몇 번째 날", [int(x[0].replace(",", "")) for x in got] == want and [x[1] for x in got] == ["번째 오늘", "오르다와 보낸 날", "올해 지나온 날"], [got, want])
    ok("S 잠시 뒤 시계는 제 시각으로 · 메그레즈", p.evaluate("$('#dial .dclk').textContent") == "11:30" and G() == [1, 2, 3], G())
    # 달력
    p.evaluate("CALV='m';go('cal')"); p.wait_for_timeout(700)
    A = p.evaluate("""(()=>{const R=[];document.querySelectorAll('#calg .el').forEach(e=>{const t=e.querySelector('.tx');if(!t||!e.offsetWidth)return;const g=document.createRange();g.selectNodeContents(t);const q=g.getBoundingClientRect(),z=e.getBoundingClientRect();R.push([q.left,q.top+2,Math.min(q.right,z.right),q.bottom-2,t.textContent])});
      const sv=$('#mov').getBoundingClientRect(),hit=[],full=[...document.querySelectorAll('#mov [data-full="true"]')];full.forEach(p=>{const L=p.getTotalLength();for(let s=0;s<=L;s+=1){const q=p.getPointAtLength(s),x=sv.left+q.x,y=sv.top+q.y;R.forEach(r=>{if(x>r[0]-1&&x<r[2]+1&&y>r[1]-2.3&&y<r[3]+2.3)hit.push([p.dataset.mdp,r[4]])})}});
      const bd=[...document.querySelectorAll('#mov .jd2 path')].flatMap(p=>(p.getAttribute('d').match(/M[^M]+/g)||[]).map(d=>d.slice(1).split(/[ h]/).map(Number))),bh=bd.filter(b=>R.some(r=>sv.left+b[0]>r[0]-2&&sv.left+b[0]<r[2]+2&&sv.top+b[1]>r[1]-2&&sv.top+b[1]<r[3]+2)).length;
      return {full:full.length,hit:hit.slice(0,4),bd:bd.length,bh,under:getComputedStyle($('#mov')).zIndex==='-1'&&$('#mov').parentNode.id==='calg',labels:R.length}})()""")
    ok("S 달력: 같은 주로 가는 관 둘이 어떤 글자도 덮지 않음", A["full"] == 2 and A["hit"] == [], A)
    ok("S 다른 달로 가는 구슬은 글자 자리를 비움 · 선은 글자 밑에 깔림", A["bd"] > 10 and A["bh"] == 0 and A["under"], A)
    rr = p.evaluate("[...document.querySelectorAll('#calg .el')].filter(e=>!e.classList.contains('sp0')&&!e.classList.contains('wk')&&!e.classList.contains('ckel')&&!e.classList.contains('more')).map(e=>getComputedStyle(e).borderTopLeftRadius)")
    ok("S 달력 이름표는 목표도 일정도 같은 둥근 끝", len(rr) >= 3 and set(rr) == {"7.5px"}, rr)
    T0 = p.evaluate("(()=>{const r=$('.cdy.now .dn').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})()"); p.evaluate(TAP, [T0[0], T0[1], 3]); p.wait_for_timeout(260)
    B = p.evaluate("(()=>{const e=$('#mwrap .bbl');if(!e)return null;const R=$('#mwrap').getBoundingClientRect(),K=e.getAnimations()[0].effect.getKeyframes().map(k=>k.transform.match(/-?[\\d.]+/g).slice(0,2).map(Number)),x=[...document.querySelectorAll('.cdy')].filter(c=>c.dataset.md>='2026-12-23'&&c.dataset.md<='2026-12-27').map(c=>{const r=c.querySelector('.dn').getBoundingClientRect();return r.left-R.left+r.width/2});return {K:[Math.min(...K.map(k=>k[0])),Math.max(...K.map(k=>k[0])),K[0],K[K.length-1]],x,away:$('.cdy.now .dn').classList.contains('bbo')}})()")
    ok("S 노란 공 세 번: 오늘에서 일요일까지 밟고 제자리로", B and abs(B["K"][0] - B["x"][0]) < 1 and abs(B["K"][1] - B["x"][-1]) < 1 and B["K"][2] == B["K"][3] and B["away"], B)
    p.wait_for_timeout(2600); ok("S 공은 제자리에 · 알리오트", p.locator(".bbl").count() == 0 and p.locator(".bbo").count() == 0 and G() == [1, 2, 3, 4], G())
    # 동물 둘
    for w, k, nx in (("산양", "goat", [1, 2, 3, 4, 5]), ("부엉이", "owl", [1, 2, 3, 4, 5, 7])):
        p.evaluate("openSheet('find')"); p.wait_for_timeout(350); p.fill("#fq", w[:-1]); a0 = p.evaluate("SHEET.length"); p.fill("#fq", w); p.wait_for_timeout(1100); q = p.evaluate("[SHEET.length,!!STG,document.querySelectorAll('#bgx .pal').length]")
        ok(f"S 찾기에 '{w}': 창이 닫히고 나타남", a0 == 1 and q == [0, True, 1], [a0, q]); p.wait_for_function("!STG", timeout=20000); p.wait_for_timeout(600); ok(f"S '{w}' 뒤", G() == nx and p.locator("#bgx .pal").count() == 0, G())
    ok("S 짝별은 일곱에 넣지 않음", p.evaluate("eggN()") == 5)
    # 방울
    p.evaluate("dropInit()"); p.wait_for_function("DR.ok", timeout=9000); p.wait_for_timeout(300)
    p.evaluate("(()=>{const s=lensBox($('#nav .in')),x=s.B[0].getBoundingClientRect().left+20;dropGrab(s,x);window.SX=x})()"); p.wait_for_timeout(250)
    for i in range(4):
        p.evaluate("d=>dropMove(SX+d)", 40 if i % 2 == 0 else 0); p.wait_for_timeout(40)
    m0 = p.evaluate("DR.mz")
    for i in range(10):
        p.evaluate("d=>dropMove(SX+d)", 120 if i % 2 == 0 else 0); p.wait_for_timeout(60)
    m1 = p.evaluate("DR.mz"); p.evaluate("dropLand(TABS.indexOf(TAB))"); p.wait_for_timeout(1500)
    ok("S 유리 방울: 두세 번 오가는 건 그대로, 마구 흔들면 무지개 · 알카이드", m0 == 0 and m1 == 1 and G() == [1, 2, 3, 4, 5, 6, 7] and p.evaluate("DR.mz===0&&!DR.on"), [m0, m1, G()])
    # 설정의 작은 북두칠성과 귀띔
    p.evaluate("openSheet('set')"); p.wait_for_timeout(400); h = p.evaluate("(()=>{const b=$('#dipb');b.click();return[b.textContent,$('#toasts').lastChild.textContent]})()")
    ok("S 설정: 숨은 별 6 / 7 · 누르면 못 찾은 별의 귀띔", h[0] == "숨은 별 6 / 7" and "버전 글자를 다섯 번" in h[1], h); p.evaluate("closeSheet(true)"); p.wait_for_timeout(300)
    # 일곱째 → 이어짐
    p.evaluate("go('today');egg(0)"); p.wait_for_function("STG&&STG.b.textContent==='북두칠성'", timeout=9000); p.wait_for_timeout(3600); d = p.evaluate("(()=>{const q=$('#bgx .uvd .dl1');return [!!q,q&&q.getTotalLength()>100,q&&getComputedStyle(q).strokeDashoffset]})()")
    ok("S 다 찾으면 별이 차례로 이어짐", d[0] and d[1] and float(d[2].replace("px", "")) == 0, d); p.wait_for_function("!STG", timeout=9000)
    bad = []
    for i, (n, ra, de) in enumerate((("두베", 165.932, 61.751), ("메라크", 165.460, 56.382), ("페크다", 178.458, 53.695), ("메그레즈", 183.857, 57.033), ("알리오트", 193.507, 55.960), ("미자르", 200.981, 54.925), ("알카이드", 206.885, 49.313))):
        a, b = p.evaluate(POS, i), star(ra, de)
        if math.hypot(a[0] - b[0], a[1] - b[1]) > .7: bad.append([n, a, b])
    ok("S 일곱 별 모두 진짜 자리에", bad == [], bad)
    p.clock.set_fixed_time(dt + timedelta(hours=3)); p.evaluate("lvTurn()"); a, b = p.evaluate(POS, 0), star(165.932, 61.751); ok("S 세 시간 뒤에도 하늘과 함께 돌아 제자리", math.hypot(a[0] - b[0], a[1] - b[1]) < .7, [a, b]); p.clock.set_fixed_time(dt)
    p.reload(); p.wait_for_function(ON, timeout=9000); p.wait_for_timeout(300); ok("S 다시 열어도 북두칠성은 하늘에", p.locator("#bgx .uvd [data-s]").count() == 8 and p.locator("#bgx .uvd .dl1").count() == 1 and G() == [0, 1, 2, 3, 4, 5, 6, 7])
    p.evaluate("openSheet('set')"); p.wait_for_timeout(300); ok("S 다 찾은 뒤 설정에는 '북두칠성'", p.evaluate("$('#dipb').textContent") == "북두칠성"); p.evaluate("closeSheet(true)")
    ok("S 기록은 하나도 달라지지 않음", p.evaluate("JSON.stringify(S)") == keep)
    p.evaluate("ls.set('sys7-egg','{엉망');render()"); ok("S 적어 둔 것이 깨져도 그냥 처음부터", G() == [] and p.evaluate("openSheet('set')||$('#dipb')===null")); p.evaluate("closeSheet(true)")
    # 때가 되면 저절로
    N = p.evaluate("""['2027-01-03T22:00','2027-01-04T03:00','2027-01-05T03:00','2027-01-05T22:00','2027-01-02T22:00','2026-08-12T21:00','2026-12-14T23:00','2026-12-23T23:00'].map(s=>{const m=metNight(new Date(s+':00+09:00').getTime());return m?m[0]:0})""")
    ok("S 유성우 밤: 해마다 가장 많은 이틀 밤만", N == [1, 1, 1, 0, 0, 8, 12, 0], N)
    bn = at(2027, 3, 2, 20, 0); boot(p, bn, S, WX(bn)); p.wait_for_function(ON, timeout=9000); p.evaluate("eggTick();eggTick()"); p.wait_for_timeout(300); x = p.evaluate("$('#toasts').textContent")
    ok("S 생일: 하루에 한 번, 나이만큼 별똥별", x.count("별똥별 22개") == 1, x)
    ny = at(2027, 1, 1, 0, 3); boot(p, ny, S, WX(ny)); p.wait_for_function(ON, timeout=9000); p.evaluate("eggTick()"); p.wait_for_timeout(1400); x = p.evaluate("[$('#toasts').textContent,document.querySelectorAll('#bgx .fwk').length]"); ok("S 새해 첫 10분: 불꽃", "2027년 첫 순간" in x[0] and x[1] >= 1, x)
    # 위치를 끈 우주 · 움직임 줄이기
    boot(p, dt, S, {"sys7-bg": "space"}); p.wait_for_timeout(700); p.evaluate("ls.set('sys7-egg','[0,1]');eggDay()"); p.wait_for_timeout(200)
    ok("S 위치를 끄면 지구는 귀띔만 · 하늘에 별도 없음", "설정에서 위치를 켜면 지구가 대답해요" in p.evaluate("$('#toasts').textContent") and p.evaluate("!STG") and p.locator("#bgx .uvd").count() == 0)
    ok("S 숨은 별 도는 동안 오류 0", er == [], er[:3])
    cx.close(); c2 = ctx.browser.new_context(viewport={"width": 402, "height": 874}, timezone_id="Asia/Seoul", locale="ko-KR", service_workers="block", has_touch=True, is_mobile=True, reduced_motion="reduce"); p = c2.new_page(); e2 = []; p.on("pageerror", lambda e: e2.append(str(e))); p.goto(U); boot(p, dt, S, WX(dt)); p.wait_for_function(ON, timeout=9000)
    p.evaluate("palOwl();palGoat();meteor(100,100);glint(9,9);eggBall();eggTick()"); p.wait_for_timeout(300); ok("S 움직임 줄이기: 움직임 없이 별만 켜짐", p.locator("#bgx .met,#bgx .pal,#bgx .glt,#stg").count() == 0 and p.evaluate("eggs()") == [5] and e2 == [], [p.evaluate("eggs()"), e2]); c2.close()
    # 창: 다 올라온 뒤에 뒤를 붙잡음
    boot(pg, dt, S); pg.evaluate("go('cal')"); pg.wait_for_timeout(300); pg.evaluate("scrollTo(0,140)"); pg.wait_for_timeout(100); y0 = pg.evaluate("scrollY"); PF = "document.body.style.position"
    pg.evaluate("openSheet('set')"); a = pg.evaluate(f"[{PF},$('#app').style.willChange]"); pg.wait_for_timeout(520); b = pg.evaluate(f"[{PF},document.body.style.top]"); pg.evaluate("closeSheet()"); pg.wait_for_timeout(420); c = pg.evaluate(f"[{PF},scrollY]"); pg.wait_for_timeout(700)
    ok("S 창: 올라오는 동안엔 그대로, 다 올라온 뒤 뒤를 붙잡고, 닫으면 보던 자리로", y0 > 0 and a == ["", "opacity"] and b == ["fixed", f"-{y0}px"] and c == ["", y0] and pg.evaluate("$('#app').style.willChange") == "", [y0, a, b, c])
    pg.evaluate("openSheet('set');closeSheet()"); pg.wait_for_timeout(700); ok("S 열자마자 닫아도 붙잡힌 채 남지 않음", pg.evaluate(f"[{PF},scrollY,LOCKED]") == ["", y0, False])
    pg.evaluate("openSheet('set');closeSheet();openSheet('help')"); pg.wait_for_timeout(700); ok("S 닫히는 중에 다시 열어도 붙잡힘", pg.evaluate(PF) == "fixed"); pg.evaluate("closeSheet(true)"); ok("S 바로 닫으면 바로 풀림", pg.evaluate(f"[{PF},scrollY]") == ["", y0])
    pg.evaluate("openSheet('find');$('#fq').focus()"); ok("S 글을 적기 시작하면 바로 붙잡음(글판이 화면을 밀지 않게)", pg.evaluate(PF) == "fixed"); pg.evaluate("closeSheet(true)"); pg.wait_for_timeout(200)


def fast1110(pg):
    """11.1 빠르기: 넘길 때 다시 계산하는 유리는 떠 있는 막대뿐 · 가만히 있을 땐 아무것도 움직이지 않음 · 빠르기 재기(버전 글자 다섯 번)"""
    R = [("2026-12-15", 3.62, 33.9, 148, 4), ("2026-12-19", 4.05, 30.2, 167, 5), ("2026-12-21", 4.41, 41.0, 151, 4), ("2026-12-22", 1.64, 14.73, 161, 5)]
    S = cstore(R, extra={"mhr": 198, "rhr": 60}); S["ck"] = [{"id": f"k{i}", "t": f"할 일 {i}", "d": "2026-12-31"} for i in range(12)]
    boot(pg, at(2026, 12, 22, 22, 30), S)
    BD = """(()=>[...document.querySelectorAll('body *')].filter(e=>{const c=getComputedStyle(e),b=c.backdropFilter||c.webkitBackdropFilter;if(!b||b==='none')return false;const r=e.getBoundingClientRect();return r.width&&r.bottom>0&&r.top<innerHeight&&e.checkVisibility({opacityProperty:true,visibilityProperty:true})}).map(e=>'#'+e.id))()"""
    res = {}
    for nm, js in (("오늘", "go('today')"), ("달력 월", "CALV='m';go('cal')"), ("달력 아래", "scrollTo(0,500)"), ("달력 년", "CALV='y';render()"), ("목록", "CALV='l';render()"), ("운동", "CALV='m';go('rec')"), ("러닝", "pushTp('run')"), ("러닝 아래", "scrollTo(0,900)")):
        pg.evaluate(js); pg.wait_for_timeout(500); res[nm] = pg.evaluate(BD)
    ok("Q 화면마다 실시간으로 흐리는 유리는 아래 막대 하나뿐(넘길 때 카드는 다시 계산하지 않음)", all(v == ["#nav"] for v in res.values()), res)
    pg.evaluate("openSheet('set')"); pg.wait_for_timeout(600); n = pg.evaluate(BD); pg.evaluate("closeSheet(true)"); pg.wait_for_timeout(400)
    ok("Q 창이 열려 있을 때는 실시간 유리가 하나도 없음", n == [], n)
    pg.evaluate("go('today');clearTimeout(TWT);if(MTR){MTR.off=1;clearTimeout(MTR.tm)}MTA.forEach(a=>a.finish())"); pg.wait_for_timeout(900)
    an = pg.evaluate("document.getAnimations().filter(a=>a.playState==='running'&&a.effect.getComputedTiming().iterations===Infinity).map(a=>String(a.effect.target.className&&a.effect.target.className.baseVal||a.effect.target.className))")
    ok("Q 끝없이 도는 움직임 없음(가만히 두면 화면이 쉼)", an == [], an)
    z = pg.evaluate("(()=>{const L=[...document.querySelectorAll('#dial .dlay')];renderDial();const N=[...document.querySelectorAll('#dial .dlay')];return [L.length,N.length,L[0]!==N[0],getComputedStyle(N[0]).willChange]})()")
    ok("Q 시계판은 다시 그릴 때마다 새 판에(예전 글자 조각이 남지 않게)", z == [1, 1, True, "transform"], z)
    pg.evaluate("window.__rt=S.rt;S.rt=[{id:'wake',key:'wake',n:'기상',t:390,t2:470,on:true,days:[]},{id:'r1',n:'스트레칭',t:120,on:true,days:[]}];HALF={d:TODAY,h:0}")
    z = pg.evaluate("(()=>{const b=()=>getComputedStyle($('.dialw')).backgroundColor,a=b();clearTimeout(DWT);renderDial();return [document.querySelectorAll('#dial .dlay>.lb').length>0,document.querySelectorAll('#dial svg :is(.lb,.lbn,.lbt)').length,a!==b(),b()]})()"); pg.wait_for_timeout(600); z.append(pg.evaluate("getComputedStyle($('.dialw')).backgroundColor"))
    ok("Q 이름표는 그림 밖의 보통 글자 · 다시 그릴 때 뒤 바닥도 비움(바탕색이 바로 한 번, 새 판이 올라간 뒤 한 번 더 바뀜) · 그 색은 눈에 안 띔", z[:3] == [True, 0, True] and z[3] != z[4] and all(float(x.strip("rgba()").split(",")[3]) <= .005 for x in z[3:]), z)
    z = pg.evaluate("(()=>{const s=$('#dial svg').getBoundingClientRect(),P=[...document.querySelectorAll('#dial .lead')].map(p=>p.getAttribute('d').split('L')[1].split(' ').map(Number));return [...document.querySelectorAll('#dial .lb')].map((e,i)=>{const r=e.getBoundingClientRect(),x=P[i][0]+s.left,y=P[i][1]+s.top;return [e.classList.contains('e')?r.right+2-x:r.left-2-x,y-r.top]})})()")
    ok("Q 이름표가 이끔선 끝에 붙어 있음(첫 줄 높이)", len(z) == 2 and all(abs(a) < 1 and 3 < b < 13.5 for a, b in z), z); pg.evaluate("S.rt=__rt;HALF=null;renderDial()")
    # 빠르기 재기
    pg.evaluate("dropInit()"); pg.evaluate("openSheet('set')"); pg.wait_for_timeout(500); pg.evaluate("$('#shc').scrollTop=1e5"); pg.wait_for_timeout(200)
    for _ in range(5):
        pg.evaluate("document.querySelector('#shc .ver').click()")
    pg.wait_for_selector(".fpsp:not(.done)", timeout=25000); b_ = pg.evaluate("document.querySelector('.fpsp').textContent")
    pg.evaluate("(()=>{const o=document.querySelector('.fpsp');let k=0;const t=setInterval(()=>{if(!o.isConnected||k++>400){clearInterval(t);return}const e=new Event('touchmove',{bubbles:true,cancelable:true});o.dispatchEvent(e)},16)})()")
    pg.wait_for_selector(".fpsp.done", timeout=15000)
    li = pg.evaluate("[...document.querySelectorAll('.fpsp.done li')].map(l=>[l.querySelector('span').textContent,+l.querySelector('b').textContent])"); ft = pg.evaluate("document.querySelector('.fpsp.done').textContent")
    ok("Q 버전 글자를 다섯 번 누르면 이 기기의 빠르기를 잼: 여섯 가지 · 손가락까지", "문질러" in b_ and [x[0] for x in li] == ["가만히 있을 때", "달력 넘기기", "종목 화면 넘기기", "창 열기", "유리 방울", "손가락"] and all(x[1] > 0 for x in li) and "버전 " + pg.evaluate("VER") in ft, [li, ft])
    pg.click(".fpsp.done .btn"); pg.wait_for_timeout(200)
    ok("Q 닫으면 보던 화면 그대로", pg.locator(".fpsp").count() == 0 and pg.evaluate("TAB") == "today" and pg.evaluate("SHEET.length") == 0)


def drop1100(pg):
    """11.0 유리 방울: 막대 · 고르는 칸에 손가락이 닿으면 위치 바가 유리 방울로 떠올라 따라다님 · 색은 방울 안에서만 · 빠르면 납작, 멈추면 볼록(넓이 유지) · 떼면 진짜 단추로 내려앉음"""
    import io
    from PIL import Image
    import numpy as np
    R = [("2026-12-15", 3.62, 33.9, 148, 4), ("2026-12-19", 4.05, 30.2, 167, 5), ("2026-12-21", 4.41, 41.0, 151, 4), ("2026-12-22", 1.64, 14.73, 161, 5)]
    S = cstore(R, extra={"mhr": 198, "rhr": 60}); S["ck"] = [{"id": f"k{i}", "t": f"할 일 {i}", "d": "2026-12-31"} for i in range(12)]
    kw = dict(viewport={"width": 402, "height": 874}, timezone_id="Asia/Seoul", locale="ko-KR", service_workers="block", has_touch=True, is_mobile=True)

    def mk(**x):
        cx = pg.context.browser.new_context(**kw, **x); q = cx.new_page()
        q.on("pageerror", lambda e: errors.append(f"유리 방울 pageerror: {e}"))
        q.goto(U); boot(q, at(2026, 12, 22, 22, 30), S); q.evaluate("dropInit()")
        cdp = cx.new_cdp_session(q)
        def T(k, *xs, y=None): cdp.send("Input.dispatchTouchEvent", {"type": k, "touchPoints": [{"x": a, "y": y, "id": n} for n, a in enumerate(xs)]})
        return cx, q, T
    cx, q, T = mk()
    if not q.evaluate("DR.ok"):
        ok("D 그래픽 준비", False, "WebGL 없음"); cx.close(); return
    G = "s=>{const e=document.querySelector(s),B=[...e.querySelectorAll(':scope>button')],a=B[0].getBoundingClientRect(),z=B[B.length-1].getBoundingClientRect();return {x:a.left,w:(z.right-a.left)/B.length,y:a.top+a.height/2,n:B.length}}"
    # c = 방울 가운데(화면 픽셀) · w,h = 크기
    st = "(()=>{const H=DR.H,r=H?H.el.getBoundingClientRect():null,z=H?dropSize():[0,0];return {on:DR.on,touch:DR.touch,c:H?r.left+r.width/2+(DR.x-H.W/2)*DR.S:null,w:2*z[0],h:2*z[1],L:DR.L,S:DR.S,hid:H?H.el.classList.contains('drp'):null,cv:(DR.wk?/-9999/.test(DR.c.style.transform)?'none':'block':DR.c.style.display),tab:TAB,lens:$('#nav .lens').style.transform}})()"
    log = "ms=>{window.__L=[];const t0=performance.now(),f=()=>{const H=DR.H;if(DR.on){const r=H.el.getBoundingClientRect(),z=dropSize();__L.push([performance.now()-t0,r.left+r.width/2+(DR.x-H.W/2)*DR.S,z[0]*2,z[1]*2,DR.L,TAB,DR.v])}if(performance.now()-t0<ms)requestAnimationFrame(f)};f()}"
    q.evaluate("go('rec')"); q.wait_for_timeout(700); b = q.evaluate(G, "#nav .in"); X = lambda i: b["x"] + b["w"] * (i + .5); y = b["y"]
    ok("D 쉴 때: 그림판은 숨어 있고 진짜 단추가 보임", q.evaluate("DR.wk?/-9999/.test(DR.c.style.transform):DR.c.style.display==='none'||!DR.c.style.display") and q.evaluate("getComputedStyle($('#nav .in')).opacity") == "1" and q.locator("canvas.drop").count() == 1)
    q.evaluate(log, 1600); T("touchStart", X(0), y=y); q.wait_for_timeout(1300); a = q.evaluate(st); L = q.evaluate("__L"); sw = next((r for r in L if r[5] == "today"), None)
    ok("D 다른 탭에 대고 있으면: 떼지 않아도 그 탭으로 · 방울은 손가락 밑", a["on"] and a["tab"] == "today" and abs(a["c"] - X(0)) < 1.5 and a["hid"] and a["cv"] == "block", a)
    ok("D 떠오르면 막대보다 큼(높이 64 넘음) · 막대도 살짝 부풂", a["h"] > 66 and 1.02 < a["S"] < 1.04, a)
    ok("D 화면은 방울이 거의 다 온 뒤에 바뀜", sw is not None and abs(sw[1] - X(0)) < 8, sw)
    xs = [r[1] for r in L if r[0] > 40]; back = max([n - m for m, n in zip(xs, xs[1:])] + [0])
    ok("D 오는 길에 되돌아가거나 튀지 않음", back < 1.5 and max(abs(n - m) for m, n in zip(xs, xs[1:])) < 103, [back, max(abs(n - m) for m, n in zip(xs, xs[1:]))])
    ar = [r[2] * r[3] for r in L if r[4] > .97 and r[4] < 1.03]
    ok("D 납작해져도 볼록해져도 넓이는 같음(5퍼센트 안)", len(ar) > 10 and (max(ar) - min(ar)) / min(ar) < .06, [min(ar), max(ar)] if ar else None)
    T("touchEnd", y=y); q.wait_for_timeout(1500); a = q.evaluate(st)
    ok("D 떼면 내려앉고 진짜 단추로 돌아옴(그림판 숨김)", not a["on"] and a["hid"] is False and a["cv"] == "none" and a["tab"] == "today" and a["lens"] == "translateX(0%)" and q.evaluate("$('#nav').style.transform") == "", a)
    # 빠르게 밀었다 멈춤: 납작 → 볼록
    q.evaluate(log, 2400); T("touchStart", X(0), y=y); q.wait_for_timeout(500)
    for i in range(1, 13):
        T("touchMove", X(0) + 2 * b["w"] * i / 12, y=y); q.wait_for_timeout(16)
    q.wait_for_timeout(900); T("touchEnd", y=y); L = [r for r in q.evaluate("__L") if r[4] > .9]; rt = [r[2] / r[3] for r in L if r[0] > 450]
    ok("D 빠르면 납작(가로가 세로의 1.5배 넘게) · 멈추면 볼록(1.25배 아래)", max(rt) > 1.5 and min(rt) < 1.25, [max(rt), min(rt)]); q.wait_for_timeout(1200)
    ok("D 뗀 자리(운동)로", q.evaluate("TAB") == "rec")
    # 막대 밖
    T("touchStart", X(2), y=y); q.wait_for_timeout(200); T("touchMove", X(2) + 90, y=y); q.wait_for_timeout(700); a = q.evaluate(st); T("touchEnd", y=y); q.wait_for_timeout(1100)
    ok("D 손가락이 막대 밖으로 나가면 끝에서 조금만 더 가고 멎음(부푼 만큼 더해 12픽셀 안)", 2 < a["c"] - X(2) < 12.5, a["c"] - X(2))
    # 톡 · 끊김
    T("touchStart", X(1), y=y); q.wait_for_timeout(40); T("touchEnd", y=y); t0 = q.evaluate("TAB"); q.wait_for_timeout(1500); a = q.evaluate(st)
    ok("D 톡 누르면 바로 그 탭으로 · 방울은 건너가 내려앉음", t0 == "cal" and not a["on"] and a["lens"] == "translateX(100%)", [t0, a])
    T("touchStart", X(0), y=y); q.wait_for_timeout(80); T("touchCancel", y=y); q.wait_for_timeout(1500); a = q.evaluate(st)
    ok("D 끊긴 누름이면 바꾸지 않고 제자리로", a["tab"] == "cal" and not a["on"] and a["lens"] == "translateX(100%)", a)
    # 색은 방울 안에서만
    q.evaluate("go('rec');$('#app').style.visibility=$('#bgx').style.visibility='hidden'"); q.wait_for_timeout(700); T("touchStart", X(2), y=y); q.wait_for_timeout(120); T("touchMove", X(1) + 16, y=y); q.wait_for_timeout(140)
    d = q.evaluate("DR.on&&DR.H.el.classList.contains('drp')"); n0 = q.evaluate("(()=>{const r=$('#nav').getBoundingClientRect(),z=dropSize();return [r.left+r.width/2+(DR.x-DR.H.W/2)*DR.S,z[0]]})()"); im = np.asarray(Image.open(io.BytesIO(q.screenshot(clip={"x": 40, "y": y - 40, "width": 322, "height": 80}))).convert("RGB"), int); T("touchEnd", y=y); q.wait_for_timeout(1200)
    gr = (im[:, :, 1] > 190) & (im[:, :, 0] < 170) & (im[:, :, 2] < 230) & (im[:, :, 1] - im[:, :, 0] > 60); cols = np.where(gr.any(0))[0] + 40
    ok("D 민트색은 방울 안에만(경계에서 잘림)", d and len(cols) > 3 and cols.min() > n0[0] - n0[1] - 45 and cols.max() < n0[0] + n0[1] + 45, [n0, int(cols.min()) if len(cols) else None, int(cols.max()) if len(cols) else None])
    # 고르는 칸
    q.evaluate("$('#app').style.visibility=$('#bgx').style.visibility='';RTAB='s';pushTp('run')"); q.wait_for_timeout(700); s0 = q.evaluate(G, "#tpb .pseg"); P = lambda i: s0["x"] + s0["w"] * (i + .5); sy = s0["y"]
    T("touchStart", P(1), y=sy); q.wait_for_timeout(700); a = q.evaluate(st); r0 = q.evaluate("RTAB")
    ok("D 고르는 칸(통계 · 수업)도: 고르지 않은 칸에 대면 방울이 그 밑으로 · 떼기 전엔 바뀌지 않음", a["on"] and abs(a["c"] - P(1)) < 1.5 and r0 == "s" and q.evaluate("$('#tpb .pseg').classList.contains('drp')"), [a, r0])
    T("touchEnd", y=sy); q.wait_for_timeout(60); m = q.evaluate("[RTAB,DR.on,DR.on&&DR.H.el.isConnected,$$('.seg.drp').length]"); q.wait_for_timeout(1400); a = q.evaluate(st)
    ok("D 떼면 바뀜 · 화면이 새로 그려져도 새 막대로 이어서 내려앉음", m[0] == "l" and m[1:] == [True, True, 1] and not a["on"] and q.evaluate("$$('.drp').length") == 0 and q.evaluate("$('#tpb .pseg .slens').style.transform") == "translateX(100%)", [m, a])
    T("touchStart", P(0), y=sy); T("touchEnd", y=sy); q.wait_for_timeout(1400)
    ok("D 고르는 칸을 톡 눌러도 바뀜(한 번만)", q.evaluate("RTAB") == "s" and q.evaluate("$('#tpb .pseg .slens').style.transform") == "translateX(0%)", q.evaluate("RTAB"))
    q.evaluate("popTp();openSheet('ws')"); q.wait_for_timeout(700); s1 = q.evaluate(G, "#shc .seg"); T("touchStart", s1["x"] + 20, y=s1["y"]); q.wait_for_timeout(150)
    for i in range(1, 9):
        T("touchMove", s1["x"] + 20 + s1["w"] * 1.2 * i / 8, y=s1["y"]); q.wait_for_timeout(16)
    q.wait_for_timeout(300); T("touchEnd", y=s1["y"]); q.wait_for_timeout(1400)
    ok("D 창 안(운동 통계 주 · 월)도 밀어서 바꿈 · 창은 그대로", q.evaluate("$('#shc .seg button.on').textContent") == "월" and q.evaluate("SHEET.length") == 1 and not q.evaluate("DR.on"), q.evaluate("$('#shc .seg button.on').textContent"))
    T("touchStart", s1["x"] + 20, y=s1["y"]); q.wait_for_timeout(300); q.evaluate("closeSheet(true)"); q.wait_for_timeout(300)
    ok("D 만지는 동안 창이 닫혀도 방울이 남지 않음", not q.evaluate("DR.on") and q.evaluate("DR.wk?/-9999/.test(DR.c.style.transform):DR.c.style.display==='none'")); T("touchCancel", y=s1["y"]); q.wait_for_timeout(200)
    # 11.1 일꾼: 화면 쪽과 따로 초당 120번
    ok("W 방울은 따로 떨어진 일꾼이 그림(화면 쪽은 그리지 않음)", q.evaluate("!!DR.wk&&!DR.gl"))
    T("touchStart", X(0), y=y); q.wait_for_timeout(350)
    n = q.evaluate("new Promise(r=>{DR.stat=()=>{DR.stat=n=>{DR.stat=null;r(n)};const t0=performance.now();let k=0;const x0=DR.fx,f=()=>{const t=performance.now()-t0;dropMove(x0+90*Math.sin(t/110));if(t<1000)requestAnimationFrame(f);else DR.wk.postMessage({k:'stat'})};f()};DR.wk.postMessage({k:'stat'})})")
    ok("W 1초에 66장 넘게 그림(화면 쪽이 부르는 60번에 묶이지 않음)", n > 66, n)
    pr = q.evaluate("(()=>{const c=[$('#hz')&&$('#hz').getAnimations().length,getComputedStyle($('#hz')).pointerEvents];return c})()")
    T("touchEnd", y=y); q.wait_for_timeout(1500)
    ok("W 방울이 떠 있는 동안만 빠른 화면을 부름 · 내려앉으면 멈춤", pr == [1, "none"] and q.evaluate("$('#hz').getAnimations().length") == 0 and not q.evaluate("DR.on"), pr)
    q.evaluate("DR.wk.postMessage({k:'lose'})"); q.wait_for_timeout(1500)
    ok("W 일꾼의 그래픽이 끊기면 화면 쪽이 이어서 그림", q.evaluate("DR.ok&&!DR.wk&&!!DR.gl") and q.locator("canvas.drop").count() == 1, q.evaluate("[DR.ok,!!DR.wk,!!DR.gl]"))
    T("touchStart", X(1), y=y); q.wait_for_timeout(700); a = q.evaluate(st); T("touchEnd", y=y); q.wait_for_timeout(1500); a2 = q.evaluate(st)
    ok("W 화면 쪽이 그릴 때도 똑같이: 손가락 밑으로 와서 바뀌고 내려앉음", a["on"] and abs(a["c"] - X(1)) < 1.5 and a["tab"] == "cal" and not a2["on"] and a2["cv"] == "none", [a, a2])
    # 그래픽이 끊겨도
    q.evaluate("window.__x=DR.gl.getExtension('WEBGL_lose_context');__x.loseContext()"); q.wait_for_timeout(300); l0 = q.evaluate("DR.ok"); b = q.evaluate(G, "#nav .in"); T("touchStart", X(0), y=y); q.wait_for_timeout(700); t1 = q.evaluate("[TAB,$('#nav .lens').classList.contains('drag')]"); T("touchEnd", y=y); q.wait_for_timeout(600)
    ok("D 그래픽이 끊기면 예전 위치 바로 이어서 됨", l0 is False and t1 == ["today", True], [l0, t1])
    q.evaluate("__x.restoreContext()"); q.wait_for_timeout(600)
    ok("D 되살아나면 다시 유리 방울", q.evaluate("DR.ok") and q.locator("canvas.drop").count() == 1)
    cx.close()
    cx, q, T = mk(reduced_motion="reduce")
    ok("D 움직임 줄이기: 유리 방울 없음(예전 위치 바)", q.evaluate("DR.ok") is False and q.locator("canvas.drop").count() == 0)
    cx.close()


def bg1100(pg, ctx):
    """11.0 배경 네 장: 화면 전체에 한 장 · 설정에서 고름 · 이 기기에 기억 · 오늘 화면의 잘린 하늘 판 없음 · 맑은 유리"""
    S = cstore([("2026-12-21", 4.41, 41.0, 151, 4), ("2026-12-22", 1.64, 14.73, 161, 5)], extra={"mhr": 198, "rhr": 60})
    boot(pg, at(2026, 12, 22, 22, 30), S); pg.wait_for_timeout(400)
    W = "getComputedStyle($('#bgx .wall')).backgroundImage"
    ok("B 처음 배경은 우주 · 화면 전체에 그림 한 장 · 뒤는 검정", pg.evaluate("document.documentElement.dataset.bg") == "space" and "bg/space.webp" in pg.evaluate(W) and pg.evaluate("getComputedStyle(document.documentElement).backgroundColor") == "rgb(0, 0, 0)" and pg.evaluate("(()=>{const r=$('#bgx .wall').getBoundingClientRect();return r.left<=0&&r.top<=0&&r.right>=innerWidth&&r.bottom>=innerHeight})()"))
    k = pg.evaluate("(()=>{const c=getComputedStyle($('#sky'));return [c.backgroundImage,c.backgroundColor,c.boxShadow,c.borderRadius]})()")
    ok("B 오늘: 따로 잘린 하늘 판이 없음(바탕 · 그림자 · 둥근 끝 없음)", k == ["none", "rgba(0, 0, 0, 0)", "none", "0px"], k)
    g = pg.evaluate("(()=>{const c=getComputedStyle($('#nowc'));return [c.backdropFilter||c.webkitBackdropFilter,c.backgroundColor,c.boxShadow.split('inset').length]})()")
    ok("B 카드는 맑은 유리: 실시간 흐림 없이 색 한 겹 · 테두리에 맺힌 빛", g[0] == "none" and .3 < float(re.findall(r"[\d.]+", g[1])[3]) < .6 and g[2] >= 5, g)
    c(pg, "#v-today .gear", 400)
    ok("B 설정 맨 위에 배경 고르기: 우주 · 오로라 · 구름 위 · 산 · 고른 것 표시", pg.locator(".bgp button").all_inner_texts() == ["우주", "오로라", "구름 위", "산"] and pg.evaluate("$$('.bgp button').map(b=>b.getAttribute('aria-checked')).join()") == "true,false,false,false")
    im = pg.evaluate("Promise.all(['space','aurora','cloud','dusk'].flatMap(n=>[n,n+'-w',n+'-s']).map(n=>new Promise(r=>{const i=new Image();i.onload=()=>r([n,i.naturalWidth,i.naturalHeight]);i.onerror=()=>r([n,0,0]);i.src='bg/'+n+'.webp'})))")
    ok("B 그림 열두 장(세로 · 넓은 화면 · 고르기 칸)이 모두 열림", len(im) == 12 and all(x[1] > 100 and x[2] > 100 for x in im) and all(x[1:] == [1290, 2796] for x in im if "-" not in x[0]) and all(x[1:] == [2400, 2400] for x in im if x[0].endswith("-w")), im)
    for n, i, th, bgc in (("aurora", 1, "dark", "#0F2C2A"), ("cloud", 2, "light", "#7397CB"), ("dusk", 3, "dark", "#2B2356")):
        pv = pg.evaluate("n=>(document.querySelector('.bgp [data-bgp='+n+']').click(),$$('#bgx .wall').length)", n); pg.wait_for_timeout(1700)
        r = pg.evaluate("[document.documentElement.dataset.bg,document.documentElement.dataset.theme,localStorage.getItem('sys7-bg'),$('#thc').getAttribute('content'),$$('#bgx .wall').length,$$('.bgp button').findIndex(b=>b.classList.contains('on')),SHEET.length]")
        ok(f"B {n}: 누르면 바로 바뀜(예전 그림이 서서히 걷힘) · 기억함 · 창은 그대로", pv == 2 and r == [n, th, n, bgc, 1, i, 1] and f"bg/{n}.webp" in pg.evaluate(W), [pv, r])
        if n != "cloud":
            pg.evaluate("closeSheet(true)"); pg.wait_for_timeout(400)
            m = pg.evaluate("(()=>{const sv=$('#bgx .mtn'),M=svgMap(sv),rd=sv.querySelector('.mr'),L=rd.getTotalLength(),X=RIDGE[bgOf()].x;let b=null,d=1e9;for(let s=0;s<=L;s++){const q=rd.getPointAtLength(s);if(Math.abs(q.x-X)<d){d=Math.abs(q.x-X);b=[M.a*q.x+M.e,M.d*q.y+M.f]}}return [MTA.length,MTN.top,b]})()")
            ok(f"B {n}: 빛이 그림 속 산꼭대기에 닿음", m[0] == 3 and abs(m[1][0] - m[2][0]) < 1.5 and abs(m[1][1] - m[2][1]) < 1.5, m); c(pg, "#v-today .gear", 400)
        else:
            ok("B 구름 위(밝은 낮): 산 빛 없음 · 글은 짙은 남색", pg.evaluate("MTA.length") == 0 and pg.evaluate("getComputedStyle($('#v-today h1')).color") == "rgb(12, 20, 48)", pg.evaluate("getComputedStyle($('#v-today h1')).color"))
    pg.reload(); pg.wait_for_timeout(500)
    ok("B 다시 열어도 고른 배경 그대로", pg.evaluate("[document.documentElement.dataset.bg,bgOf()].join()") == "dusk,dusk")
    pg.evaluate("localStorage.setItem('sys7-bg','없는것')"); pg.reload(); pg.wait_for_timeout(500)
    ok("B 저장값이 이상하면 우주로", pg.evaluate("[document.documentElement.dataset.bg,bgOf()].join()") == "space,space")
    # 창: 뒤 화면이 비고 배경만 비침
    pg.evaluate("openSheet('ws')"); pg.wait_for_timeout(600)
    r = pg.evaluate("[+getComputedStyle($('#app')).opacity,+getComputedStyle($('#nav')).opacity,getComputedStyle($('#shp')).backdropFilter,getComputedStyle($('#sheet')).backgroundColor]")
    ok("B 창이 열리면 뒤 화면은 비고 배경만 유리 너머로 비침", r[0] == 0 and r[1] == 0 and r[2] == "none" and r[3] == "rgba(0, 0, 0, 0)", r)
    pg.evaluate("closeSheet()"); pg.wait_for_timeout(700)
    ok("B 닫으면 화면이 다시 보임", pg.evaluate("[+getComputedStyle($('#app')).opacity,+getComputedStyle($('#nav')).opacity].join()") == "1,1")
    d = [pg.evaluate("+getComputedStyle($('#bgx'),'::after').opacity")]; tab(pg, "cal"); pg.wait_for_timeout(500); d.append(pg.evaluate("+getComputedStyle($('#bgx'),'::after').opacity"))
    ok("B 오늘에선 배경이 또렷 · 글이 많은 달력에선 한 걸음 어둡게", d[0] == 0 and .1 < d[1] < .4, d)
    # 넓은 화면
    pg.set_viewport_size({"width": 820, "height": 1180}); pg.wait_for_timeout(300)
    ok("B 아이패드처럼 넓으면 넓은 그림", "bg/space-w.webp" in pg.evaluate(W), pg.evaluate(W)); pg.set_viewport_size({"width": 402, "height": 874}); pg.wait_for_timeout(300)


def read1015(pg):
    """10.15 읽히는 글자: 고른 체감 · 칩이 짙은 글자만 남고 바탕이 안 바뀌던 것 · 민트 위 흰 글자 · 창 제목 뒤 네모난 띠"""
    import io
    from PIL import Image
    import numpy as np
    R = [("2026-12-15", 3.62, 33.9, 148, 4), ("2026-12-22", 1.64, 14.73, 161, 5)]
    S = cstore(R, extra={"mhr": 198, "rhr": 60})
    for k, n, m in (("legp", "레그프레스", ["kg", "reps", "sets", "vol", "e1rm", "tr"]), ("pu", "팔굽혀펴기", ["reps", "sets", "tr"])):
        S["tp"].append({"id": k, "k": k, "n": n, "c": 3, "m": m}); S["xl"][k] = []
    S["ev"]["e1"] = {"t": "치과", "d": "2026-12-22", "ad": False, "a": 870, "rep": {"f": "n"}, "loc": "", "memo": "", "url": "", "ex": [], "c": 3}
    boot(pg, at(2026, 12, 22, 19, 28), S)
    # 짙은 남색 글자 + 민트 바탕인지(색과 바탕 그림)
    J = "s=>[...document.querySelectorAll(s)].filter(e=>e.offsetParent).map(e=>{const c=getComputedStyle(e);return [e.textContent.trim().slice(0,12),c.color,c.backgroundImage.includes('gradient')]})"
    ON = "rgb(14, 20, 48)"
    pg.evaluate("openSheet('xr:run|new')"); pg.wait_for_timeout(350); got = []
    for i in range(1, 7):
        c(pg, f'#xrf [data-xfl="{i}"]', 220); got += pg.evaluate(J, "#xrf .feel button.on")
    ok("V 체감 여섯 가지 모두: 고르면 민트 바탕에 짙은 글자(예전엔 바탕이 그대로라 안 보임)", len(got) == 6 and all(x[1] == ON and x[2] for x in got), got)
    pg.set_viewport_size({"width": 402, "height": 640}); pg.wait_for_timeout(300); a0 = np.asarray(Image.open(io.BytesIO(pg.screenshot())).convert("RGB"), np.int16); pg.evaluate("$('#shc').scrollTop=26"); pg.wait_for_timeout(350); sc = pg.evaluate("[$('#shc').scrollTop,$('#shp').classList.contains('sc')]")
    a = np.asarray(Image.open(io.BytesIO(pg.screenshot())).convert("RGB"), np.int16); bx = pg.locator("#shp").bounding_box(); hb = pg.locator("#shh .hd").bounding_box()
    top, bot = int(bx["y"]) + 2, int(hb["y"] + hb["height"]) - 2; d = np.abs(a[top:bot] - a0[top:bot]).max(axis=(1, 2)); q0 = pg.evaluate("[$('#shc').getBoundingClientRect().top>=$('#shh').getBoundingClientRect().bottom-.5,getComputedStyle($('#shc')).maskImage.includes('gradient'),$('#shc .hd')===null]")
    ok("V 창을 넘겨도 제목 자리는 그대로(제목 밑으로 글이 지나가지 않음 · 네모난 띠 없음)", sc[0] == 26 and int(d.max()) <= 3, [sc, int(d.max())])
    ok("V 넘기는 글은 제목 바로 아래에서 옅어지며 사라짐", all(q0), q0)
    pg.set_viewport_size({"width": 402, "height": 874})
    pg.evaluate("closeSheet(true);openSheet('ev:e1|2026-12-22')"); pg.wait_for_timeout(350)
    g = pg.evaluate(J, "#shc .chips button.on")
    ok("V 창 안의 고른 칩(반복 '안 함')도 민트 바탕에 짙은 글자", len(g) >= 1 and all(x[1] == ON and x[2] for x in g), g)
    pg.evaluate("closeSheet(true);liveStart(['legp','pu']);const x=liveIn(tpOf('legp'));x.kg=40;x.r=10;liveLog();S.live.rest.end=Date.now()-9000;renderLive()"); pg.wait_for_timeout(300)
    dark = "s=>{const m=getComputedStyle(document.querySelector(s)).color.match(/[\\d.]+/g).map(Number);return m[0]<40&&m[1]<40&&m[2]<70&&(m[3]==null||m[3]>.75)}"
    L = {s: pg.evaluate(dark, s) for s in ("#lrt", "#lrlab", "#lrplus", ".lvr.over .btn:not(.ghost)", ".lvps button.on", ".lvps button.on span")}
    ok("V 운동 중 쉬는 시간 끝: 남은 시간 · 다음 할 일 · '+30초' · '확인' · 지금 종목 모두 민트 위 짙은 글자", all(L.values()), L)
    pg.evaluate("liveHide()"); pg.wait_for_timeout(250)
    L = {s: pg.evaluate(dark, s) for s in ("#lbar.over .m b", "#lbar.over .m small")}
    ok("V 접어 둔 막대도 쉬는 시간이 끝나면 민트 위 짙은 글자", all(L.values()), L)
    pg.evaluate("commit(s=>{delete s.live})"); tab(pg, "cal")
    pg.evaluate("commit(s=>{s.ev.g9={t:'시험',d:'2027-02-05',ad:true,c:7,link:true,rep:{f:'n'}};});CALV='y';render()"); pg.wait_for_timeout(400)
    r = pg.evaluate("(()=>{const a=document.querySelector('[data-ym=\"2026-11\"]'),d=a&&a.querySelector('i.pa'),g=document.querySelector('[data-md=\"2027-02-05\"]');return [a?+getComputedStyle(a).opacity:null,d?+getComputedStyle(d).opacity:null,g?getComputedStyle(g).color:null]})()")
    ok("V 년 보기: 지난달 날짜가 두 번 흐려지지 않음(0.6배쯤 한 번) · 목표 날(노랑) 숫자는 짙은 글자", r[0] is not None and .55 < r[0] * r[1] < .75 and r[2] == ON, r)
    pg.evaluate("CALV='m';render()")


def visit1210(pg, ctx):
    """12.1 들렀다 가는 손님: 고양이 자리는 언제나 고양이 것 · 드문 날엔 산양이 카드를 딛고 맨 위까지 올랐다 가고 · 늦은 밤엔 아주 가끔 부엉이가 큰 시계에 앉았다 감 · 고양이가 고개로 좇음"""
    runs = [("2026-12-15", 3.62, 33.9, 148, 4), ("2026-12-21", 4.41, 41.0167, 151, 4), ("2026-12-22", 1.64, 14.7333, 161, 5)]
    S0 = cstore(runs, extra={"mhr": 198, "rhr": 60}); S0["prof"]["d"] = "2026-12-01"; S0["rt"] = copy.deepcopy(BASE_RT); S0["ev"]["w1"] = {"k": "d", "n": "시험", "d": "2027-01-20", "to": "2027-01-20", "at": "2026-12-01", "c": 1}; S0["ev"]["w2"] = {"k": "d", "n": "대회", "d": "2027-02-20", "to": "2027-02-20", "at": "2026-12-01", "c": 2}
    X = {"sys7-bg": "space", "sys7-help": '{"hi":1,"sh":{},"ln":"2026-12-23"}', "sys7-pet": "2026-12-24", "sys7-lastbackup": "2026-12-20"}
    cx = ctx.browser.new_context(viewport={"width": 402, "height": 874}, device_scale_factor=2, timezone_id="Asia/Seoul", locale="ko-KR", service_workers="block", has_touch=True, is_mobile=True); p = cx.new_page(); er = []
    p.on("pageerror", lambda e: er.append(str(e))); p.goto(U); cx.new_cdp_session(p).send("Emulation.setSafeAreaInsetsOverride", {"insets": {"top": 59, "topMax": 59, "bottom": 34, "bottomMax": 34}}); J = p.evaluate
    SIM = """window.HM=()=>{const P=PET;cancelAnimationFrame(P.raf);P.raf=-1;clearTimeout(P.itm);clearTimeout(HLT);if(P.an)anOff();P.Q=[];P.c=null;P.vw=null;P.say=null;P.nt=null;P.mode='rest';P.after=null;P.srf=petNav();petFix(true);P.x=petHomeX();P.y=P.srf.y-P.R;P.r=P.vr=P.vx=P.vy=P.rl=0;P.q=1;P.vq=0;P.kr=false;P.gvn=0;P.own='';P.tch=0;P.up=Date.now();petP('csit')};
      window.RUN=(f,cb)=>{const P=PET,h=1/120,o={t:0,L:[],pz:[],hv:[],an:0,mv:0,dn:false};const x0=P.x,y0=P.y;for(let i=0;i<120*20;i++){petStep(h);o.t+=h;const F=P.an;if(P.pose!==o.pz[o.pz.length-1])o.pz.push(P.pose);if(F){o.an++;if(F.g&&F.gd&&(!o.L.length||Math.hypot(F.x-o.L[o.L.length-1][0],F.y-o.L[o.L.length-1][1])>2))o.L.push([F.x,F.y,F.pose]);if(i%6===0&&P.K)o.hv.push([F.x-P.x,F.y-P.y,P.K.hv*P.dir,F.ph])}if(cb)cb(o,P,F);o.mv=Math.max(o.mv,Math.hypot(P.x-x0,P.y-y0));if(!P.c||!/^(goatw|owlw)$/.test(P.c.k)&&!F){o.dn=true;break}}return o};petDoze=()=>{};helpTick=()=>{}"""
    dt = at(2026, 12, 24, 17, 0); dn = at(2026, 12, 24, 1, 54)
    boot(p, dt, S0, X); p.wait_for_timeout(600); J("()=>{" + SIM + "}"); ok("R 보통 날 낮엔 아무도 오지 않음", J("(()=>{HM();const m=Math.random;Math.random=()=>0;const a=petVisit();Math.random=m;return[a,palDay(),palNight()]})()") == [False, "", False])
    J("()=>{window.pd0=palDay;palDay=()=>'r:run'}")
    for tb in ("today", "cal", "rec"):
        J("t=>go(t)", tb); p.wait_for_timeout(500); u = J("(()=>{HM();return anStairs().map(u=>[u.x,u.y+AGF,u.q.x0,u.q.x1,u.q.y])})()")
        if len(u) < 2: ok(f"R 드문 날 {tb}: 디딜 카드가 모자라면 오지 않고 다음에 다시 봄", J("(()=>{HM();return[petVisit(),PET.gvn]})()") == [False, 0], u); continue
        ok(f"R 드문 날 {tb}: 디딜 카드는 아래에서 위로 · 카드 안쪽 · 넉 장까지", all(u[i][1] - u[i + 1][1] >= 34 for i in range(len(u) - 1)) and all(q[2] - .5 <= q[0] <= q[3] + .5 for q in u) and len(u) <= 4, u)
        v = J("(()=>{HM();const a=petVisit();const o=RUN();return{a,...o,hv:o.hv.length,left:!PET.an,hid:$('#pan').hidden}})()"); ok(f"R 드문 날 {tb}: 산양이 모든 카드를 차례로 딛고 맨 위에서 앞발을 들고 떠남", v["a"] is True and v["dn"] and v["left"] and v["hid"] and len(v["L"]) == len(u) and all(abs(a[0] - b[0]) < 1 for a, b in zip(v["L"], u)) and 4 < v["t"] < 11, [v["t"], v["L"], u])
        ok(f"R 드문 날 {tb}: 고양이는 자리를 지키며 귀를 세우고 · 앉아서 보고 · 벌떡 서서 올려다봄", v["mv"] < .5 and v["pz"][v["pz"].index("perk"):][:3] == ["perk", "csit", "meer"], [v["mv"], v["pz"]])
    J("go('today')"); p.wait_for_timeout(500); h = J("(()=>{const g=(x,f)=>{HM();PET.x=x;petVisit();const L=RUN().hv.filter(q=>f(q[0])&&q[3]!=='out').map(q=>q[2]);return[L.reduce((a,b)=>a+b,0)/(L.length||1),L.length]};const a=g(330,d=>d<-45),b=g(70,d=>d>45);return[a[0],b[0],a[1],b[1]]})()"); ok("R 고양이가 고개로 좇음: 왼쪽에 있으면 왼쪽, 오른쪽에 있으면 오른쪽", h[2] > 5 and h[3] > 5 and h[0] < -.1 and h[1] > .1, h)
    ok("R 한 시간에 한 번만", J("(()=>{HM();const a=petVisit();RUN();PET.tch=0;const b=petVisit();PET.gvn=Date.now()-37e5;PET.tch=0;const c=petVisit();return[a,b,c]})()") == [True, False, True])
    ok("R 만지고 있거나 창이 떠 있거나 운동 중이면 안 옴", J("(()=>{HM();PET.tch=Date.now();const a=petVisit();HM();const s0=S.live;S.live={};const b=petVisit();S.live=s0;if(s0===undefined)delete S.live;return[a,b]})()") == [False, False])
    ok("R 고양이와 같은 카드에선 비켜 디딤", J("(()=>{HM();const P=PET,q=petCards()[0];P.srf=q;P.x=Math.max(q.x0,Math.min(q.x1,innerWidth*.68));P.y=q.y-P.R;return anStairs().every(u=>Math.abs(u.q.y-q.y)>8||Math.abs(u.x-P.x)>=58)})()") is True)
    v = J("(()=>{HM();petVisit();let k=0;const o=RUN(0,(o,P,F)=>{if(!k&&o.t>1.6){k=o.t;petPick(P.x,P.y)}if(k&&F&&o.t-k>1.5)o.late=1});petThrow(0,0);return[k>0,!!o.late,PET.mode]})()"); ok("R 와 있는 동안 고양이를 집으면 산양이 바로 떠남", v == [True, False, "fly"], v)
    v = J("(()=>{HM();petVisit();const o=RUN(0,(o,P,F)=>{if(!o.k&&o.L.length>=2){o.k=o.t;P.c.U.forEach(u=>{u.y-=40})}if(o.k&&F&&o.t-o.k>2)o.late=1});return[!!o.k,!!o.late,o.dn]})()"); ok("R 딛고 있는 카드가 움직이면 그만 떠남", v == [True, False, True], v)
    # 밤의 부엉이
    J("palDay=pd0"); boot(p, dn, S0, X); p.wait_for_timeout(600); J("()=>{" + SIM + "}"); v = J("(()=>{const m=Math.random;let n=0;for(let i=0;i<400;i++){HM();if(petVisit())n++}HM();Math.random=()=>.5;const a=petVisit();Math.random=()=>.01;const b=petVisit(),k=PET.c?PET.c.k:PET.Q[0].k;const o=RUN();PET.tch=0;const c=petVisit();Math.random=m;return{n,a,b,k,own:PET.own===lateK(),c,t:o.t,dn:o.dn,mv:o.mv,pz:o.pz,hid:$('#pan').hidden}})()")
    ok("R 늦은 밤엔 아주 가끔(백 번에 일곱 번쯤) 부엉이", 10 <= v["n"] <= 52 and v["a"] is False and v["b"] is True and v["k"] == "owlw", v); ok("R 부엉이는 하룻밤에 한 번 · 앉았다 떠남", v["own"] and v["c"] is False and v["dn"] and v["hid"] and 5 < v["t"] < 14, v); ok("R 고양이는 자리를 지키며 고개로 좇다가 엉덩이를 씰룩거림", v["mv"] < 12 and "wig" in v["pz"] and "perk" in v["pz"], [v["mv"], v["pz"]])
    v = J("(()=>{const m=Math.random;HM();Math.random=()=>.01;petVisit();Math.random=m;const q=petCards().find(k=>k.dial),o=RUN(0,(o,P,F)=>{if(F&&F.ph==='perch'&&!o.at)o.at=[F.x,F.y]});return[o.at,(q.x0+q.x1)/2,q.y-15]})()"); ok("R 부엉이가 앉는 곳은 큰 시계 꼭대기", v[0] and abs(v[0][0] - v[1]) < 2 and abs(v[0][1] - v[2]) < 2, v)
    v = J("(()=>{const m=Math.random;HM();Math.random=()=>.01;petVisit();Math.random=m;let k=0;const o=RUN(0,(o,P,F)=>{if(!k&&F&&F.ph==='perch'){k=o.t;go('cal')}if(k&&F&&F.ph==='perch'&&o.t-k>.5)o.late=1});return[k>0,!!o.late,o.dn]})()"); ok("R 앉아 있는 동안 탭을 바꾸면 허공에 남지 않고 떠남", v == [True, False, True], v)
    # 드문 날이 겹친 밤엔 산양만
    J("go('today')"); p.wait_for_timeout(400); ok("R 드문 날의 밤엔 부엉이 대신 산양", J("(()=>{const f=palDay;palDay=()=>'r:run';HM();petVisit();const k=PET.Q[0].k;HM();palDay=f;return k})()") == "goatw")
    # 자리 차지하던 코드는 남아 있지 않음
    ok("R 손님이 자리를 차지하던 코드가 없음", J("[typeof petGuest,typeof palSet,typeof flyOut,typeof goatOut,'pal' in PET]") == ["undefined"] * 4 + [False], J("[typeof petGuest,typeof palSet,typeof flyOut,typeof goatOut,'pal' in PET]"))
    p.emulate_media(reduced_motion="reduce"); boot(p, dt, S0, X); p.wait_for_timeout(500); J("()=>{palDay=()=>'r:run'}"); ok("R 움직임을 줄여 두면 오지 않음", J("(()=>{const P=PET;P.tch=0;P.gvn=0;petPlay();return!P.an&&!P.Q.length})()") is True); p.emulate_media(reduced_motion="no-preference")
    ok("R 오류 없음", er == [], er[:3]); cx.close()


def night1201(pg, ctx):
    """밤의 고양이(12.0.1, 12.2.2에서 고침): 잘 시간 내내 제자리에서 잔다. 앱을 열어도, 화면을 만져도, 나갔다 들어와도 깨지 않는다 · 고양이를 톡 치거나 집으면 잠깐 깼다가 다시 자러 간다 · 기상 시각이 지나면 하품하고 기지개를 켜며 일어난다 · 늦은 밤 한마디는 쪽지로 물고 있다가, 치면 하룻밤에 한 번"""
    runs = [("2026-12-15", 3.62, 33.9, 148, 4), ("2026-12-21", 4.41, 41.0167, 151, 4), ("2026-12-22", 1.64, 14.7333, 161, 5)]
    S0 = cstore(runs, extra={"mhr": 198, "rhr": 60}); S0["prof"]["d"] = "2026-12-01"; S0["rt"] = copy.deepcopy(BASE_RT)
    LN = '{"hi":1,"sh":{},"ln":"2026-12-23"}'
    X = {"sys7-bg": "space", "sys7-help": LN, "sys7-pet": "2026-12-23", "sys7-lastbackup": "2026-12-20"}; dn = at(2026, 12, 24, 1, 54)
    def phone():
        cx = ctx.browser.new_context(viewport={"width": 402, "height": 874}, device_scale_factor=2, timezone_id="Asia/Seoul", locale="ko-KR", service_workers="block", has_touch=True, is_mobile=True); p = cx.new_page()
        p.on("pageerror", lambda e: er.append(str(e))); p.goto(U); return cx, p, cx.new_cdp_session(p)
    er = []; cx, p, cd = phone(); J = p.evaluate
    def touch(k, x=0, y=0):
        cd.send("Input.dispatchTouchEvent", {"type": k, "touchPoints": [] if k == "touchEnd" else [{"x": x, "y": y}]})
    def tap(x, y):
        touch("touchStart", x, y); touch("touchEnd")
    def hide(h):
        J("h=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>h});document.dispatchEvent(new Event('visibilitychange'))}", h)
    def watch():   # 지금부터 거치는 자세와 가장 멀리 간 거리를 적는다. 드문 손님은 따로 본다
        J("()=>{PET.own=lateK();window.__q=[];const x0=PET.x;window.__far=0;const f=()=>{const P=PET;if(__q[__q.length-1]!==P.pose)__q.push(P.pose);__far=Math.max(__far,Math.abs(P.x-x0));requestAnimationFrame(f)};f()}")
    CAT = "[PET.x,PET.fix?PET.y:PET.y-(scrollY-PET.oy)]"; BED = "PET.pose==='sleep'&&PET.mode==='rest'&&!PET.nt&&!PET.in"
    INK = "(()=>{const c=PET.cv,d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0,r=0;for(let i=0;i<d.length;i+=4){if(d[i+3]>120){n++;if(d[i]>220&&d[i+1]<140&&d[i+2]<150)r++}}return[n,r]})()"
    # 앱을 열어도 · 화면을 만져도 계속 잠(12.2.1까지는 0.9초 뒤에 깨어나 돌아다녔다)
    boot(p, dn, S0, X); watch(); v = J("[PET.pose,petNight(),petZzz(),PET.srf.id]"); k0 = J(INK)
    ok("Q 새벽 1시 54분에 열면 고양이가 웅크려 자고 있음", v == ["sleep", True, True, "nav"] and k0[0] > 700, [v, k0]); ok("Q 성탄 모자는 잘 때도 씀", J("petHat()") == "santa" and k0[1] > 25, k0)
    p.wait_for_timeout(900); ok("Q 막 열었을 땐 잠깐 코 잠", J("PET.pr") == "zz", J("PET.pr")); p.wait_for_timeout(1700); tap(60, 250); p.wait_for_timeout(1500); v = J("[__q,__far,petRising()]"); ok("Q 앱을 열어도, 화면을 만져도 제자리에서 계속 잠", v == [["sleep"], 0, False], v)
    v = J("(()=>{const P=PET;let n=0;const r0=petRun;petRun=L=>{n++;return true};for(let i=0;i<6;i++)petPlay();const c=petCome(120,500);petRun=r0;clearTimeout(P.itm);return[n,c,P.pose]})()"); ok("Q 자는 동안엔 돌아다니지 않음 · 빈 곳을 톡 쳐도 안 옴", v == [0, False, "sleep"], v)
    J("go('cal')"); p.wait_for_timeout(350); J("go('rec');pushTp('run')"); p.wait_for_timeout(900); J("popTp();go('today')"); p.wait_for_timeout(350); J("petOver(PET.x,600,1,40)"); p.wait_for_timeout(300); v = J("[__q,__far,PET.mode]"); ok("Q 탭을 옮기거나 종목 화면을 열어도, 유리 방울이 발밑을 지나가도 계속 잠", v == [["sleep"], 0, "rest"], v)
    J("PET.pt=10;PET.seen=Date.now();petKick()"); p.wait_for_timeout(1200); a = J("PET.raf!==0"); J("PET.seen-=21000"); p.wait_for_function("PET.raf===0", timeout=8000); tap(60, 250); p.wait_for_timeout(400); ok("Q 숨 쉬는 그림은 보고 있을 때만 그림 · 안 만진 지 20초가 지나면 멈춤 · 만지면 다시", a and J("PET.raf!==0&&PET.pose==='sleep'"), a)
    c = J(CAT); touch("touchStart", *c); p.wait_for_timeout(700); a = J("[!!(PET.c&&PET.c.k==='purr'),PET.pose]"); touch("touchEnd"); p.wait_for_timeout(400); b = J("[PET.pose,petZzz()]"); ok("Q 자는 고양이를 쓰다듬으면 자면서 골골거림 · 안 깸", a == [True, "sleep"] and b == ["sleep", True], [a, b])
    ride = lambda k: (J("k=>openSheet(k)", k), p.wait_for_function("PET.host===1", timeout=5000), p.wait_for_timeout(200), J("[PET.pose,CT[PET.pose](PET.pt).sh,PET.vis<2*PET.R-2]"), J("closeSheet()"), p.wait_for_function(BED, timeout=6000))[3]   # [자세, 감은 눈, 창 위에 자리가 모자란지]
    v = ride("rt:sleep"); ok("Q 창이 올라오면 웅크린 채 창 끝에 실려 감 · 닫히면 그대로 잠", v == ["sleep", 1, False], v)
    # 할 일을 마치면 다시 제자리로
    J("petSaid('시험이에요.',{mk:'up',ic:'run',cl:'#6FEFC9',ms:700})"); p.wait_for_function("PET.nt&&PET.nt.m==='rest'", timeout=9000); p.wait_for_function(BED, timeout=20000); v = J("[PET.srf.id,Math.abs(PET.x-petHomeX())<4]"); ok("Q 남긴 기록에 한마디 하고 나면 제자리로 돌아가 다시 잠", v == ["nav", True], v)
    v = J("(()=>{petPick(PET.x,PET.y);const a=[PET.mode,petZzz()];petThrow(260,-900);__q.length=0;return a})()"); ok("Q 자는 고양이를 집으면 깸", v == ["held", False], v)
    p.wait_for_function(BED, timeout=25000); p.wait_for_timeout(120); v = J("[PET.srf.id,Math.abs(PET.x-petHomeX())<4,__q.slice(-2)]"); ok("Q 놓으면 혼자 제자리로 돌아가 하품하고 다시 잠", v == ["nav", True, ["yawn", "sleep"]], [v, J("__q")])
    J("(()=>{const P=PET;clearTimeout(P.itm);P.own='';P.tch=0;const r=Math.random;Math.random=()=>0;petPlay();Math.random=r})()"); a = J("PET.c?PET.c.k:PET.Q.length&&PET.Q[0].k"); J("PET.own=lateK()"); p.wait_for_function("!PET.an&&!PET.c&&" + BED, timeout=30000); ok("Q 드문 손님이 다녀가도 고양이는 제자리에서 다시 잠", a == "owlw" and J("Math.abs(PET.x-petHomeX())<4"), a)
    # 늦은 밤 한마디: 자면서 쪽지를 물고 있음 · 치면 폄 · 하룻밤에 한 번 · 다음 밤엔 다시
    boot(p, at(2026, 12, 24, 0, 30), S0, {**X, "sys7-help": '{"hi":1,"sh":{}}'}); watch(); J("HLN=0"); v = J("[helpItems().map(x=>x.id)[0],(()=>{HLAT=0;helpTick();return PET.say})(),petMemo()]"); p.wait_for_timeout(1500); ok("Q 자는 동안엔 말을 꺼내지 않고 쪽지를 물고 있음", v == ["late", None, True] and J("__q") == ["sleep"], [v, J("__q")])
    tap(*J(CAT)); p.wait_for_function("PET.nt&&PET.nt.m==='rest'", timeout=9000); a = t(p, "#pnt"); ok("Q 고양이를 톡 치면 쪽지를 폄 · '시계 친구'", "잘 시간이 한참 지났어요." in a and a.startswith("시계 친구"), a)
    ok("Q 말한 밤을 적어 둠", J("[hlGet().ln,lateK()]") == ["2026-12-23", "2026-12-23"], J("hlGet()")); J("$('#pnt [data-pb]').click()"); p.wait_for_function(BED, timeout=9000); ok("Q '잘게요'를 누르면 고양이도 같이 잠", J("petZzz()") is True)
    ok("Q 자정을 넘겨도 같은 밤엔 다시 말하지 않음", J("helpItems().every(x=>x.id!=='late')&&!petMemo()")); H1 = J("localStorage.getItem('sys7-help')"); p.wait_for_timeout(300); tap(*J(CAT)); p.wait_for_timeout(500); ok("Q 들은 뒤에 치면 적거나 묻는 창", J("sTop()") == "ask", J("sTop()")); J("closeSheet()"); p.wait_for_timeout(400)
    boot(p, at(2026, 12, 23, 23, 50), {**S0, "rt": [dict(r, t=1320) if r["id"] == "sleep" else r for r in S0["rt"]]}, {**X, "sys7-help": '{"hi":1,"sh":{}}'}); ok("Q 밤 11시 50분에 말하면 그날 밤으로 적음", J("[helpItems()[0].id,lateK()]") == ["late", "2026-12-23"], J("[helpItems()[0].id,lateK()]"))
    boot(p, at(2026, 12, 25, 0, 30), S0, {**X, "sys7-help": H1}); ok("Q 다음 날 밤엔 다시 한 번", J("lateK()") == "2026-12-24" and J("hlGet().ln") == "2026-12-23", [J("lateK()"), J("hlGet().ln")])
    # 켜 둔 채 취침 · 기상 시각이 될 때, 덮어 뒀다가 열 때
    boot(p, at(2026, 12, 23, 22, 59), S0, X); p.wait_for_timeout(300); a = J("[petNight(),PET.pose!=='sleep']"); p.clock.set_fixed_time(at(2026, 12, 23, 23, 0)); J("PET.own=lateK();tick()"); p.wait_for_function(BED, timeout=20000); ok("Q 켜 둔 채 취침 시각이 되면 자러 감", a == [False, True] and J("Math.abs(PET.x-petHomeX())<4"), a)
    p.clock.set_fixed_time(at(2026, 12, 24, 7, 0)); J("tick()"); p.wait_for_timeout(100); ok("Q 켜 둔 채 기상 시각이 되면 일어남", J("petRising()") is True)
    boot(p, at(2026, 12, 23, 21, 0), S0, X); J("petRun([{k:'roll',x:PET.x-120}])"); p.wait_for_timeout(500); hide(True); p.clock.set_fixed_time(dn); hide(False); v = J("[PET.pose,petRising(),Math.abs(PET.x-petHomeX())<1]"); ok("Q 저녁에 덮어 둔 앱을 밤에 열면 벌써 제자리에서 자고 있음", v == ["sleep", False, True], v)
    watch(); hide(True); p.wait_for_timeout(100); hide(False); p.wait_for_timeout(1300); ok("Q 밤에 나갔다 들어와도 계속 잠", J("[__q,__far]") == [["sleep"], 0], J("[__q,__far]"))
    hide(True); p.clock.set_fixed_time(at(2026, 12, 24, 7, 40)); hide(False); p.wait_for_timeout(100); v = J("(()=>{const n0=PET.Q.filter(q=>q.wk).length,a=petRising(),r=petCome(120,500);return[a,r,n0,PET.Q.filter(q=>q.wk).length,PET.Q[PET.Q.length-1].k]})()"); ok("Q 아침에 열면 일어남 · 일어나는 중에 부르면 기지개까지 켜고 옴", v[:2] == [True, True] and v[2] == v[3] and v[4] == "fn", v)
    p.wait_for_function("!petRising()&&PET.c&&PET.c.k==='roll'", timeout=12000); q = J("__q"); ok("Q 고개를 들고 · 하품하고 · 기지개를 켠 다음 걸어옴", q[:4] == ["sleep", "loaf", "yawn", "cats"] and J("PET.pose") in ("walk", "run"), q)
    # 낮은 그대로 · 움직임 줄이기
    boot(p, at(2026, 12, 24, 13, 0), S0, {**X, "sys7-pet": "2026-12-24"}); p.wait_for_timeout(500); ok("Q 낮엔 자지 않음", J("[petNight(),petZzz(),PET.pose!=='sleep']") == [False, False, True], J("[petNight(),petZzz(),PET.pose]"))
    p.emulate_media(reduced_motion="reduce"); boot(p, dn, S0, X); p.wait_for_timeout(1600); ok("Q 움직임을 줄여 두면 밤엔 자는 모습 그대로", J("[PET.pose,petRising(),PET.pr||'']") == ["sleep", False, ""], J("[PET.pose,petRising(),PET.pr]")); p.emulate_media(reduced_motion="no-preference")
    # 취침이 자정 뒤여도(12.2.1까지는 그런 날 빈 시간이 하루 종일 '잘 시간'이었다) · 기상을 꺼 둬도 · 눕는 범위여도
    R = lambda sl, wk, **k: [dict(BASE_RT[0], t=wk or 420, on=wk is not None, **({"t2": k["w2"]} if "w2" in k else {})), dict(BASE_RT[1], t=sl, **({"t2": k["s2"]} if "s2" in k else {}))]
    for n, rt, T in (("1:00에 자고 8:00–9:00에 일어남", R(60, 480, w2=540), ((0, 30, 0, 0), (1, 50, 1, 1), (7, 50, 1, 1), (8, 20, 0, 0), (13, 0, 0, 0), (22, 30, 0, 0))), ("23:00에 자고 기상은 끔", R(1380, None), ((23, 30, 1, 1), (3, 0, 1, 1), (15, 0, 0, 0))), ("22:30–23:30에 눕고 6:00에 일어남", R(1350, 360, s2=1410), ((22, 40, 0, 1), (23, 59, 1, 1), (5, 40, 1, 1), (6, 30, 0, 0)))):
        g = []
        for h_, m_, w, k in T:   # w = 고양이가 자는지, k = '지금' 칸이 '잘 시간'인지(눕는 범위에는 칸만 먼저 바뀐다)
            boot(p, at(2026, 12, 24, h_, m_), {**S0, "rt": rt}, X); v = [J("petNight()"), "잘 시간" in t(p, "#nowc .nrow")]
            if v != [bool(w), bool(k)]:
                g.append([h_, m_, v])
        ok(f"Q 잘 시간은 취침부터 다음 기상까지만({n})", g == [], g)
    # 빠르게 5분: 밤에 계속 만지며 볼 때
    boot(p, dn, S0, X); p.wait_for_timeout(300); v = J("""()=>{const P=PET;P.own=lateK();cancelAnimationFrame(P.raf);P.raf=-1;clearTimeout(P.itm);clearTimeout(HLT);const dz=petDoze,DN=Date.now,D0=DN(),x0=P.x;let T=0;petDoze=()=>{};Date.now=()=>D0+T*1000;const h=1/120,st={sleep:0,far:0,bad:0};
      for(let i=0;i<300/h;i++){T+=h;petStep(h);if(i%240===0){P.tch=P.seen=Date.now();petWake()}if(i%1080===0)petPlay();if(P.pose==='sleep'&&!P.c&&!P.Q.length)st.sleep+=h;st.far=Math.max(st.far,Math.abs(P.x-x0));if(!isFinite(P.x+P.y))st.bad++}
      petDoze=dz;Date.now=DN;P.raf=0;petKick();return st}"""); ok("Q 밤에 만지며 보는 5분: 제자리에서 계속 잠", v["sleep"] > 299 and v["far"] == 0 and v["bad"] == 0, v)
    cx.close()
    # 아이폰 여백: 자는 자리가 글을 가리지 않음 · 아래 여백을 뒤늦게 잡아도 다시 맞춤
    cx, p, cd = phone(); J = p.evaluate; G = lambda n, d, c: {"t": n, "d": d, "ad": True, "rep": {"f": "n"}, "c": c, "link": True, "at": "2026-12-01"}; EV = {"g1": G("시험", "2027-11-18", 2), "g2": G("하프마라톤", "2027-03-14", 3)}
    pad = lambda b: cd.send("Emulation.setSafeAreaInsetsOverride", {"insets": {"top": 59, "topMax": 59, "bottom": b, "bottomMax": b}})
    HIT = "()=>{const P=PET,b=petNav().y,o=[],w=document.createTreeWalker($('#app'),4),g=document.createRange();let n;while(n=w.nextNode()){if(!n.data.trim()||!n.parentElement.offsetWidth)continue;g.selectNodeContents(n);for(const r of g.getClientRects())if(Math.min(r.right,P.x+18)-Math.max(r.left,P.x-18)>1&&Math.min(r.bottom,b)-Math.max(r.top,b-34)>r.height/2)o.push(n.data.trim())}return{hit:o,gap:+(P.y+P.R-b).toFixed(1),p:P.pose,x:P.x,in:P.x>=petNav().x0&&P.x<=petNav().x1}}"
    for n in (1, 2):
        pad(0); boot(p, dn, {**S0, "ev": dict(list(EV.items())[:n])}, X); a = J("PET.y"); pad(34); p.wait_for_timeout(700); v = J(HIT); ok(f"Q 아이폰: 아래 여백이 늦게 와도 막대 위에서 잠 · 글을 안 가림(목표 {n}개)", v["hit"] == [] and abs(v["gap"]) < .6 and v["p"] == "sleep" and v["in"] and a - J("PET.y") > 20, [v, a, J("PET.y")])
    v = ride("xr:run|new"); ok("Q 아이폰: 창이 높으면 얼굴만 내밀고 눈을 감은 채 좀 · 닫히면 그대로 잠", v == ["meer", 1, True], v)
    ok("Q 오류 없음", er == [], er[:3]); cx.close()


def face1160(pg, ctx):
    """11.6 평가 얼굴: 시곗바늘이 입인 얼굴 · 목표인 날에는 빠짐없이(바로 옆 날 · 지난 날도) · 숫자를 안 가림 · 설정에서 켜고 끔"""
    g = lambda t_, d, c=4, a="2026-12-01", **k: dict({"t": t_, "d": d, "ad": True, "c": c, "link": True, "at": a, "rep": {"f": "n"}}, **k)
    S0 = cstore([], extra={}); S0["prof"]["d"] = "2026-12-01"
    S0["ev"] = {"g17": g("정보처리", "2026-12-17"), "g19": g("이사", "2026-12-19", 6), "g24": g("회의", "2026-12-24", 7), "g25": g("발표연습", "2026-12-25", 4, d2="2026-12-27"), "gj": g("토익", "2027-01-05", 5), "gh": g("하프마라톤", "2027-03-14", 3), "gs": g("시험", "2027-11-18", 2), "e1": {"t": "치과", "d": "2026-12-28", "ad": True, "c": 4, "rep": {"f": "n"}}}
    S0["rate"] = {"2026-12-15": {"g17": 2, "g19": -2}, "2026-12-16": {"g17": 2, "g19": -2}, "2026-12-17": {"g17": 2, "g19": -2}, "2026-12-20": {"g25": 1, "gs": -1}, "2026-12-21": {"g25": 1, "gs": -1}, "2026-12-22": {"gs": -1, "g25": 1}}
    dt = at(2026, 12, 23, 18, 11); boot(pg, dt, S0, {"sys7-bg": "space"}); pg.evaluate("commit(s=>{s.cfg.nopet=1});petOff()"); J = pg.evaluate
    J("go('cal');CALV='m';render()"); pg.wait_for_timeout(500)
    M = J("""[...document.querySelectorAll('.cdy .gf')].map(e=>{const c=e.closest('.cdy'),d=c.querySelector('.dn'),r=e.getBoundingClientRect(),rg=document.createRange();rg.selectNodeContents(d.firstChild);const n=rg.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,q=r.width*.4,dx=Math.max(n.left-x,0,x-n.right),dy=Math.max(n.top+3.5-y,0,y-n.bottom+3.5);return{d:c.dataset.md,t:+e.firstChild.getAttribute('class').slice(-1),gap:+(Math.hypot(dx,dy)-q).toFixed(1),w:Math.round(r.width)}})""")
    ok("F 월: 목표인 날마다 얼굴(지난 17 · 19일, 바로 옆 24 · 25일까지) · 목표가 아닌 날엔 없음", [m["d"] for m in M] == ["2026-12-17", "2026-12-19", "2026-12-24", "2026-12-25"], M)
    ok("F 얼굴은 그 목표의 요즘 상태(지난 목표는 그날까지의 마지막): 빛남 · 어둠 · 보통 · 맑음", [m["t"] for m in M] == [0, 4, 2, 1], M)
    ok("F 월: 얼굴이 날짜 숫자를 가리지 않음", all(m["gap"] > -.6 for m in M), M)
    J("CALM='2027-01';render()"); pg.wait_for_timeout(400); ok("F 다음 달로 넘겨도 그 달 목표에 얼굴", J("[...document.querySelectorAll('.cdy .gf')].map(e=>e.closest('.cdy').dataset.md)") == ["2027-01-05"])
    J("CALM='2026-12';CALV='y';render()"); pg.wait_for_timeout(700)
    Y = J("""(()=>{const W=$('#mapw').getBoundingClientRect();return[...document.querySelectorAll('#mapov g.mf')].map(g=>{const r=g.querySelector('svg').getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;let b=null,m=1e9;document.querySelectorAll('#mapw [data-md]').forEach(e=>{const q=e.getBoundingClientRect(),d=Math.hypot(q.left+q.width/2-x,q.top+q.height/2-y);if(d<m){m=d;b=e}});const G=[...document.querySelectorAll('#mapw [data-md]')].filter(e=>S.ev&&Object.values(S.ev).some(v=>v.link&&v.d===e.dataset.md)).map(e=>{const q=e.getBoundingClientRect();return[e.dataset.md,Math.hypot(q.left+q.width/2-x,q.top+q.height/2-y)]}).sort((a,b)=>a[1]-b[1])[0];return{d:G[0],far:+G[1].toFixed(1),in:r.left>=W.left-1&&r.right<=W.right+1,w:Math.round(r.width)}})})()""")
    ok("F 년: 일곱 목표 모두 구슬 어깨에 얼굴(바로 옆 날 · 지난 날도)", sorted(y["d"] for y in Y) == ["2026-12-17", "2026-12-19", "2026-12-24", "2026-12-25", "2027-01-05", "2027-03-14", "2027-11-18"] and all(9 < y["far"] < 12 and y["in"] for y in Y), Y)
    L = J("[0,1,2,3,4].map(t=>{const d=document.createElement('div');d.innerHTML=face(t,40);const p=[...d.querySelectorAll('path')].map(x=>x.getAttribute('d')).find(x=>/^M[\\d.]+ [\\d.]+L20 /.test(x)),v=p.match(/-?[\\d.]+/g).map(Number);return +(v[1]-v[3]).toFixed(1)})"); ok("F 입은 두 바늘: 빛남 · 맑음은 끝이 올라가고(10시 10분), 보통은 곧고, 흐림 · 어둠은 내려감(8시 20분)", L[0] < L[1] < 0 == L[2] < L[3] < L[4], L)
    J("go('today')"); pg.wait_for_timeout(400); ok("F 오늘 탭 목표 카드에도 새 얼굴", J("[...document.querySelectorAll('#tdd .ddc:not(.add)')].every(e=>e.querySelector('svg.face'))"))
    # 설정에서 끄기
    J("openSheet('set')"); pg.wait_for_timeout(500); ok("F 설정에 '평가 얼굴 띄우기' · 처음엔 켜져 있음", pg.get_attribute("#facesw", "aria-checked") == "true" and "평가 얼굴 띄우기" in t(pg, "#shc")); J("$('#facesw').click()"); pg.wait_for_timeout(300); a = pg.get_attribute("#facesw", "aria-checked"); J("closeSheet()"); pg.wait_for_timeout(500)
    n = [J("document.querySelectorAll('#tdd svg.face').length")]; J("go('cal');CALV='m';render()"); pg.wait_for_timeout(400); n.append(J("document.querySelectorAll('.cdy .gf').length")); n.append(J("document.querySelectorAll('#crate svg.face').length")); J("CALV='y';render()"); pg.wait_for_timeout(500); n.append(J("document.querySelectorAll('#mapov g.mf').length")); n.append(J("document.querySelectorAll('#mapov .jb').length"))
    ok("F 끄면 달력과 목표 카드에서 사라짐 · 평가하는 자리의 얼굴과 선은 그대로", a == "false" and n[0] == n[1] == n[3] == 0 and n[2] >= 4 and n[4] >= 3, n)
    pg.reload(); pg.wait_for_timeout(500); ok("F 다시 열어도 꺼진 채", J("!faceOn()")); J("openSheet('set')"); pg.wait_for_timeout(400); J("$('#facesw').click()"); pg.wait_for_timeout(200); J("closeSheet()"); pg.wait_for_timeout(300); J("go('cal');CALV='m';render()"); pg.wait_for_timeout(400); ok("F 다시 켜면 다시 뜸", J("faceOn()&&document.querySelectorAll('.cdy .gf').length") == 4)
    # D-DAY: 오늘이 목표인 날
    pg.clock.set_fixed_time(at(2026, 12, 25, 9, 0)); pg.reload(); pg.wait_for_timeout(500); J("go('cal');CALV='m';render()"); pg.wait_for_timeout(400); ok("F 목표인 날이 오늘이어도 얼굴이 붙음", J("!!document.querySelector('.cdy.now .gf')"))
    # 잇달아 고쳐 누르기: 앞의 얼굴 위에 새 화살표가 겹치지 않음(11.6.2)
    for q0, gap in ((1, 1.9), (1, 2.6), (0, 2.2)):
        r = J("""([q,gap])=>{const P=PET;if(P.mode==='off'){delete S.cfg.nopet;petOn()}cancelAnimationFrame(P.raf);P.raf=-1;clearTimeout(P.itm);clearTimeout(HLT);P.mode='rest';P.Q=[];P.c=null;P.vw=null;P.srf=petNav();petFix(true);let mx=0,n=0,seen=0;const h=1/120,run=(mk,ft)=>petRun([{k:'show',ic:q?null:'run',col:'#6FEFC9',mk,q,ft},{k:'fn',f:petCalm}]);run('dn2',3);for(let i=0;i<gap/h;i++)petStep(h);if(P.vw&&P.vw.f>.5)seen=1;run('up',2);for(let i=0;i<4.2/h;i++){petStep(h);const V=P.vw;if(V){mx=Math.max(mx,Math.min(V.f,V.m));n=Math.max(n,V.m)}}P.raf=0;petKick();return[seen,+mx.toFixed(2),+n.toFixed(2),!P.vw]}""", [q0, gap])
        ok(f"F 잇달아 고쳐 눌러도 얼굴과 화살표가 겹치지 않음({gap}초 뒤)", (r[0] == 1 or not q0) and r[1] < .2 and r[2] == 1 and r[3], r)


def cat1200(pg, ctx):
    """12.0 시계 밖에 사는 고양이: 뼈 길이 · 네 박자 걸음(발이 안 미끄러짐) · 목의 시계가 커져 몸이 시침 꼬리가 분침 · 어느 자세로든 매끄럽게 · 돌아설 땐 정면을 지나감 · 쓰다듬으면 골골 · 가만히 있으면 덜 그림"""
    runs = [("2026-12-15", 3.62, 33.9, 148, 4), ("2026-12-21", 4.41, 41.0167, 151, 4), ("2026-12-22", 1.64, 14.7333, 161, 5)]
    S0 = cstore(runs, extra={"mhr": 198, "rhr": 60}); S0["prof"]["d"] = "2026-12-01"; S0["rt"] = copy.deepcopy(BASE_RT)
    X = {"sys7-bg": "space", "sys7-help": '{"hi":1,"sh":{}}', "sys7-pet": "2026-12-23", "sys7-lastbackup": "2026-12-20"}; dt = at(2026, 12, 23, 17, 0)
    cx = ctx.browser.new_context(viewport={"width": 402, "height": 874}, timezone_id="Asia/Seoul", locale="ko-KR", service_workers="block", has_touch=True, is_mobile=True); p = cx.new_page(); er = []
    p.on("pageerror", lambda e: er.append(str(e))); p.goto(U); cd = cx.new_cdp_session(p); J = p.evaluate; boot(p, dt, S0, X); p.wait_for_timeout(500)
    v = J("[PET.kr||PET.pose!=='clock',PET.el.getBoundingClientRect().width>0]"); ok("P 앱을 열면 시계가 되어 쉬고 있음", v == [True, True], v); J("clearTimeout(PET.itm);clearTimeout(HLT);window.__ht=helpTick;helpTick=()=>{}")
    J("""()=>{const P=PET;window.__dz=petDoze;petDoze=()=>{};window.stopL=()=>{cancelAnimationFrame(P.raf);P.raf=-1;clearTimeout(P.itm)};window.run=(s,f)=>{for(let i=0;i<Math.round(s*120);i++){petStep(1/120);f&&f(i)}};
      window.home=x=>{stopL();P.mode='rest';P.hold=null;P.rd=null;P.Q=[];P.c=null;P.pr='';petBack(0);P.sc=1;P.tl=P.rl=P.tw=0;P.say=null;P.at=null;P.vw=P.lv=null;P.rs=null;P.kr=false;P.col=PETC.k;P.dir=1;P.srf=petNav();petFix(true);P.x=x||200;P.y=P.srf.y-P.R;P.r=P.vr=P.vx=P.vy=0;P.q=1;P.vq=0;petP('csit');petCalm();run(1.2)}}""")
    # 뼈
    v = J("""()=>{const o={};let mh=0,mt=0,n=0;for(const k of Object.keys(CT)){if(CKP[k])continue;n++;for(let i=0;i<48;i++){PET.f=i*.41;PET.vy=i%2?300:-300;const q=cMk(CT[k](i*.09));if(CK.some(z=>!isFinite(q[z]))){o[k+' 셈']=1;break}if(q.lg<.5)continue;const B=catBones(q);for(const g of ['c','d']){const J=B[g],a=Math.hypot(J[1][0]-J[0][0],J[1][1]-J[0][1]),b=Math.hypot(J[2][0]-J[1][0],J[2][1]-J[1][1]);mh=Math.max(mh,Math.abs(a-FEM),b-TIB)}for(const g of ['a','b']){const J=B[g],b=Math.hypot(J[2][0]-J[1][0],J[2][1]-J[1][1]);mt=Math.max(mt,b-RAD)}if(!/scruff/.test(k))for(const z of ['ay','by','fy','dy','t1y','t2y','t3y','t4y'])if(q[z]>.70)o[k+' 땅속 '+z]=1}}PET.vy=0;return[Object.keys(o).slice(0,8),+mh.toFixed(3),+mt.toFixed(3),n]}"""); ok(f"P 네발 자세 {v[3]}가지: 셈이 안 깨지고 · 발과 꼬리가 땅속으로 안 들어가고 · 뼈가 늘어나지 않음", v[0] == [] and v[1] < .25 and v[2] < .005, v)
    v = J("""()=>{const o=[];for(const k of Object.keys(PP))for(let i=0;i<24;i++){PET.f=i*.5;const q=catPose(k,PP[k](i*.17),i*.17);if(CK.some(z=>!isFinite(q[z]))){o.push(k);break}}return[o,Object.keys(PP).length]}"""); ok(f"P 두 발 자세까지 {v[1]}가지 모두 고양이 몸으로 바뀜", v[0] == [] and v[1] > 100, v)
    v = J("""()=>{const G=['fy','ay','dy','by'],N=480,dn={},on=[],F={};G.forEach(k=>F[k]=0);let hd=[9,-9],prev={};PET.gv=36;for(let i=0;i<=N;i++){PET.f=i/N*2*Math.PI;const q=cMk(CT.walk(0));G.forEach(k=>F[k]=Math.max(F[k],q[k]))}for(let i=0;i<=N;i++){PET.f=i/N*2*Math.PI;const q=cMk(CT.walk(0));let n=0;G.forEach(k=>{const g=Math.abs(q[k]-F[k])<.0015;if(g)n++;if(g&&prev[k]===false)dn[k]=i/N;prev[k]=g});on.push(n);hd=[Math.min(hd[0],q.hy),Math.max(hd[1],q.hy)]}const L=Object.entries(dn).sort((a,b)=>a[1]-b[1]).map(x=>x[0]),s=L.indexOf('fy');return[L.slice(s).concat(L.slice(0,s)),Math.min(...on),Math.max(...on),+(hd[1]-hd[0]).toFixed(3)]}"""); ok("P 걸을 때 네 발이 한 박자씩 차례로 닿음(뒤 · 앞 · 뒤 · 앞), 늘 둘 넘게 땅에, 머리는 거의 안 흔들림", v[0] in (["fy", "ay", "dy", "by"], ["fy", "by", "dy", "ay"]) and v[1] >= 2 and v[3] < .015, v)
    v = J("""()=>{const P=PET,o={};for(const sp of [34,52,82]){home(60);petRun([{k:'roll',x:360,v:sp}]);run(1.2);const U=P.R*PZ,A=[['ax','ay'],['bx','by'],['fx','fy'],['dx','dy']],st={};let sl=0,n=0;run(1.6,()=>{const q=P.K;A.forEach(([x,y],i)=>{const g=q[y]>.672,w=P.x+U*q[x]*P.fx;if(g){if(st[i]==null)st[i]=[w,w,0];st[i][0]=Math.min(st[i][0],w);st[i][1]=Math.max(st[i][1],w);st[i][2]++}else{if(st[i]&&st[i][2]>5){sl=Math.max(sl,st[i][1]-st[i][0]);n++}st[i]=null}})});o[sp]=[+sl.toFixed(1),n]}return o}"""); ok("P 걸을 때 땅을 짚은 발이 미끄러지지 않음(한 걸음에 3 안쪽)", all(a[0] < 3 and a[1] > 6 for a in v.values()), v)
    # 목의 시계 → 큰 시계
    v = J("""()=>{const o=[];for(const m of [0,130,220,415,610,719]){const q=cClock(m),h=Math.atan2(q.hx,-q.hy),t=Math.atan2(q.t4x,-q.t4y),d=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));o.push(+d(h,m/360*Math.PI).toFixed(3),+d(t,(m%60)/30*Math.PI).toFixed(3))}return Math.max(...o)}"""); ok("P 쉴 때 머리가 시침 자리, 꼬리 끝이 분침 자리", v < .01, v)
    v = J("""()=>{const P=PET;home();const a=[P.pose,P.rg,P.ih];petHush();const g=[];run(.6,i=>{g.push(P.rg)});const up=g.every((x,i)=>!i||x>=g[i-1]),b=[P.pose,P.rg,+P.ih.toFixed(2)];run(1.4);const q=catHands(),n=physNow().m%720,h=Math.atan2(q.hx,-q.hy),t=Math.atan2(q.t4x,-q.t4y),d=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));return{a,b,up,h:+d(h,n/360*Math.PI).toFixed(3),t:+d(t,(n%60)/30*Math.PI).toFixed(3),live:petLive()}}"""); ok("P 쉬면 목의 시계가 커져 그 안에서 지금 시각을 가리키고, 멈추면 그림도 쉼", v["a"] == ["csit", 0, 0] and v["b"] == ["clock", 1, 1] and v["up"] and v["h"] < .02 and v["t"] < .02 and v["live"] is False, v)
    v = J("""()=>{const P=PET;petRun([PO('stand',300),{k:'roll',x:300,v:36}]);let T=0;while(P.rg>0&&T<2){T+=1/120;petStep(1/120)}const a=[+T.toFixed(2),P.kr,P.K.lg>.98];run(.8);return a.concat([P.pose,catRing()])}"""); ok("P 움직이면 큰 시계가 0.4초 안에 목으로 줄어들고 걸어 나옴", v[0] <= .4 and v[1] is False and v[2] and v[3] == "walk" and v[4] is False, v)
    v = J("""()=>{const P=PET;home();P.dir=-1;run(.6);petHush();run(1.6);const q=catHands(),m=physNow().m%720;return[P.fx,+Math.abs(Math.atan2(Math.sin(Math.atan2(q.hx,-q.hy)-m/360*Math.PI),1)).toFixed(3)]}"""); ok("P 왼쪽을 보고 있었어도 시곗바늘은 뒤집히지 않음", v[0] < -.98 and v[1] < .02, v)
    v = J("""()=>{const P=PET;home();const L=[];vwHold('run','#34D158');run(.5);L.push([P.rg,P.ih,catRing()]);vwHold(null);run(.6);L.push([P.rg,P.pose,!!P.vw]);P.rs=.25;petP('gauge');run(.6);const q=catHands();L.push([P.rg,+Math.atan2(q.t4x,-q.t4y).toFixed(2),+q.hx.toFixed(2),q.hy<0]);P.rs=null;petCalm();run(.6);L.push([P.rg,P.pose]);return L}"""); ok("P 알아들은 것을 보여 줄 때와 쉬는 시간을 잴 때만 큰 시계가 나오고(꼬리가 남은 만큼을 가리킴), 끝나면 다시 목으로", v[0] == [1, 0, True] and v[1] == [0, "csit", False] and v[2] == [1, 1.57, 0, True] and v[3] == [0, "csit"], v)
    # 돌아서기
    v = J("""()=>{const P=PET;home();P.dir=-1;const L=[];let mn=1,j=0,lx=null,w0=9;run(.7,()=>{const s=P.fx<0?-1:1,u=Math.abs(P.fx),K=catTurn(P.K,u),x=s*K.hx;if(lx!=null)j=Math.max(j,Math.abs(x-lx));lx=x;if(u<.2){mn=Math.min(mn,Math.abs(K.hv));w0=Math.min(w0,Math.abs(K.ax-K.bx))}});const a=P.fx;P.dir=1;run(.7);return[+a.toFixed(2),+P.fx.toFixed(2),+j.toFixed(3),+mn.toFixed(2),+w0.toFixed(2)]}"""); ok("P 돌아설 땐 정면을 지나감: 얼굴은 이쪽, 다리는 좌우로, 머리는 튀지 않음", v[0] < -.99 and v[1] > .99 and v[2] < .06 and v[3] < .2 and v[4] > .12, v)
    # 이어짐
    v = J("""()=>{const P=PET,ks=Object.keys(PP).filter(k=>!CKP[k]),h=1/120;let s=5,w=[0,''],bad='';const rnd=()=>(s=(s*16807)%2147483647)/2147483647;home();let L=null,pk='';for(let i=0;i<120*150;i++){if(i%54===0){pk=P.pose;petP(ks[Math.floor(rnd()*ks.length)]);if(rnd()<.3)P.dir=-P.dir}if(/walk|run|pull|sneak|sniffw/.test(P.pose))P.f+=.07;petStep(h);const q=P.K;if(CK.some(k=>!isFinite(q[k]))){bad=P.pose;break}const n={hx:q.hx,hy:q.hy,rx:q.rx,ry:q.ry,bx:q.bx,by:q.by,dx:q.dx,dy:q.dy};if(L)for(const k in n){const d=Math.abs(n[k]-L[k]);if(d>w[0])w=[+d.toFixed(3),pk+'→'+P.pose+' '+k]}L=n}return[bad,w]}"""); ok("P 어느 자세에서 어느 자세로든 튀지 않고 이어짐(한 장면에 몸의 7분의 1 안쪽)", v[0] == "" and v[1][0] < .15, v)
    # 집기: 창처럼 이어진다
    v = J("""()=>{const P=PET;home();let L=null,j=0;const see=()=>{const U=P.R*PZ,ty=catTy(P.az)*P.R,s=P.fx<0?-1:1,K=P.K,cx=(K.rx+K.cx)/2*s,cy=(K.ry+K.cy)/2,dx=s*K.hx-cx,dy=K.hy-cy,C=Math.cos(P.rl),D=Math.sin(P.rl),n=[P.x+U*(cx+dx*C-dy*D),P.y+ty+U*(cy+dx*D+dy*C)];if(L)j=Math.max(j,Math.hypot(n[0]-L[0],n[1]-L[1]));L=n};see();petPick(P.x+6,P.y+12);run(.5,see);const a=+j.toFixed(1);j=0;for(let i=0;i<60;i++){P.hold.ty-=3;petStep(1/120);see()}j=0;petThrow(120,-300);see();run(.1,see);return[a,+j.toFixed(1)]}"""); ok("P 집을 때도 놓을 때도 머리가 순간이동하지 않음", v[0] < 6 and v[1] < 8, v)
    # 쓰다듬기
    J("home();PET.raf=0;petKick()"); p.wait_for_timeout(200); q = J("(()=>{const r=PET.el.lastChild.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})()"); T_ = lambda k, x=0, y=0: cd.send("Input.dispatchTouchEvent", {"type": k, "touchPoints": [] if k == "touchEnd" else [{"x": x, "y": y}]})
    T_("touchStart", *q); p.wait_for_timeout(900); a = J("[PET.pose,PET.c&&PET.c.k,+PET.K.sh.toFixed(1),SHEET.length]"); T_("touchEnd"); p.wait_for_timeout(250); b = J("[PET.pose,SHEET.length,!!PET.say]"); p.wait_for_function("PET.pose==='csit'&&!PET.c", timeout=6000); ok("P 가만히 대고 있으면 눈을 감고 골골거리고, 떼면 눈키스(쪽지나 창은 안 열림)", a[:2] == ["purr", "purr"] and a[2] > .8 and a[3] == 0 and b == ["kiss", 0, False], (a, b))
    J("home();PET.raf=0;petKick()"); p.wait_for_timeout(150); T_("touchStart", *q); p.wait_for_timeout(600); m = J("PET.pose"); [T_("touchMove", q[0] - i * 6, q[1] - i * 16) or p.wait_for_timeout(16) for i in range(1, 9)]; p.wait_for_timeout(60); n = J("PET.mode"); T_("touchEnd"); ok("P 쓰다듬다가 그대로 끌면 집힘", m == "purr" and n == "held", (m, n)); p.wait_for_timeout(300); J("home()")
    # 덜 그리기
    v = J("""()=>{const P=PET;home();const a=petSlow();petRun([{k:'roll',x:300,v:36}]);run(.5);const b=petSlow();home();petHush();run(2);return[a,b,petLive()]}"""); ok("P 가만히 앉아 있으면 1초에 서른 번만 그리고, 걸으면 제 속도로, 시계로 쉬면 아예 안 그림", v == [True, False, False], v)
    # 창 끝에서 내다보기
    J("home(300);PET.raf=0;petKick();openSheet('set')"); p.wait_for_timeout(900); v = J("""()=>{const P=PET;P.raf=-1;let e=null;const d0=petDraw;petDraw=(c,q,o)=>{e=o.edge};petPut();petDraw=d0;return[P.in,P.pose,Math.round(P.vis),e==null?null:+e.toFixed(2)]}""") if False else J("[PET.in,PET.pose,Math.round(PET.vis)]"); ok("P 높은 창에선 창 끝에 앞발을 걸치고 얼굴만 내밂", v[0] is True and v[1] == "meer" and v[2] < 40, v); J("closeSheet(true)"); p.wait_for_timeout(500); J("home()")
    p.clock.set_fixed_time(at(2026, 12, 24, 15, 0)); J("(()=>{TODAY='2026-12-24'})()") if J("(()=>{try{TODAY=TODAY;return true}catch(e){return false}})()") else None; v = J("[petHat(),PET.pose]"); p.clock.set_fixed_time(dt); ok("P 성탄에는 두 귀 사이에 산타 모자", v[0] == "santa", v)
    ok("P 쓰는 법도 고양이로", "이 앱에 사는 고양이예요" in J("helpSheet()") and "몸이 시침, 꼬리가 분침" in J("helpSheet()") and "목에 작은 시계" in J("helpSheet()") and "두 팔이" not in J("helpSheet()"))
    J("()=>{petDoze=__dz;const P=PET;clearTimeout(P.itm);P.itd=0;P.Q=[];P.c=null;P.kr=false;petP('csit');P.raf=0;petKick()}"); p.wait_for_function("PET.itd>0||PET.c||PET.Q.length", timeout=9000); v = [True]; p.wait_for_function("!!PET.c||PET.Q.length>0||PET.pose!=='csit'", timeout=9000); ok("P 앉은 채로 다음 할 때가 지워져도(앱을 덮었다 켬) 다시 정하고 돌아다님", v[0] is True, v)
    J("helpTick=__ht;PET.raf=0;petKick()"); p.wait_for_timeout(300); ok("P 오류 없음", er == [], er[:3]); cx.close()


def pet1180(pg, ctx):
    """11.8 몸의 물리 · 앱 탐험 · 유리 뒤와 배경 속 · 실험: 가속의 반대로 쏠리고 · 끝까지 가고 · 끊겨도 자취가 없고 · 기록은 그대로"""
    runs = [("2026-12-15", 3.62, 33.9, 148, 4), ("2026-12-17", 4.25, 40.3833, 155, 3), ("2026-12-19", 4.05, 30.15, 167, 5), ("2026-12-21", 4.41, 41.0167, 151, 4), ("2026-12-22", 1.64, 14.7333, 161, 5)]
    S0 = cstore(runs, extra={"mhr": 198, "rhr": 60}); S0["prof"]["d"] = "2026-12-01"; S0["rt"] = copy.deepcopy(BASE_RT)
    S0["ev"] = {"g1": {"t": "시험", "d": "2027-11-18", "ad": True, "c": 2, "link": True, "at": "2026-12-01", "rep": {"f": "n"}}, "g2": {"t": "발표", "d": "2026-12-26", "ad": True, "c": 3, "link": True, "at": "2026-12-22", "rep": {"f": "n"}}, "e1": {"t": "치과", "d": "2026-12-23", "ad": False, "a": 1260, "c": 4, "rep": {"f": "n"}}}
    S0["ck"] = [{"id": f"k{i}", "t": f"할 일 {i}", "d": "2026-12-31", "memo": "", "at": "x"} for i in range(4)]
    X = {"sys7-bg": "space", "sys7-help": '{"hi":1,"sh":{}}', "sys7-pet": "2026-12-23", "sys7-lastbackup": "2026-12-20"}; dt = at(2026, 12, 23, 17, 0)
    cx = ctx.browser.new_context(viewport={"width": 402, "height": 874}, timezone_id="Asia/Seoul", locale="ko-KR", service_workers="block", has_touch=True, is_mobile=True); p = cx.new_page(); er = []
    p.on("pageerror", lambda e: er.append(str(e))); p.goto(U); cd = cx.new_cdp_session(p); J = p.evaluate; boot(p, dt, S0, X); p.wait_for_timeout(700); J("clearTimeout(PET.itm);clearTimeout(HLT);window.__ht=helpTick;helpTick=()=>{}")
    J("""()=>{const P=PET;window.__dz=petDoze;petDoze=()=>{};window.stopL=()=>{cancelAnimationFrame(P.raf);P.raf=-1;clearTimeout(P.itm)};
      window.home=(q,x)=>{stopL();P.mode='rest';P.hold=null;P.rd=null;P.Q=[];P.c=null;P.an&&anOff();P.rp&&ropeOff();funKill();P.pr='';petBack(0);P.sc=1;P.tl=0;P.bk=null;P.say=null;P.col=PETC.k;const s=q||petNav();P.srf=s;petFix(s.id==='nav');P.oy=scrollY;P.x=x==null?petIn(s,200):x;P.y=s.y-P.R;P.r=P.vr=P.vx=P.vy=0;P.q=1;P.vq=0;petCalm();return s};
      window.fin=()=>{const y=P.y-(P.fix?0:scrollY-P.oy),f=P.srf.id==='nav'?petNav().y:petTopY(P.srf);return P.zb||P.el.classList.contains('bhd')?'뒤에 남음':Math.abs(P.sc-1)>.02?'작은 채로':Math.abs(P.tl)>.05||Math.abs(P.rl)>.05?'기운 채로':P.rd?'몸이 풀린 채로':Math.abs(y+P.R-f)>3?'발이 안 닿음':P.mode!=='rest'?'안 끝남':''};
      window.play=(L,each,cut,f)=>{let T=0,done=0,bad='';petRun(L.concat([PO('stand',300),{k:'fn',f:petCalm}]));while((P.c||P.Q.length||P.mode!=='rest'||P.pr||P.rd)&&T<40){T+=1/120;petStep(1/120);each&&each(P.c||{},T);if(cut&&!done&&T>=cut){done=1;f()}if(!isFinite(P.x+P.y+P.r+P.q+P.tl+P.sc)){bad='깨짐';break}if(P.x<-2||P.x>innerWidth+2)bad='옆으로 나감'}for(let i=0;i<60;i++)petStep(1/120);return[bad||fin(),+T.toFixed(1)]};
      window.xp=k=>PXP.find(x=>x[0]==='x:'+k);window.goX=k=>{const x=xp(k),d=petSurf().find(d=>x[1](d)>0);if(!d)return null;home(d);return x[2](petHere())}}""")
    # ── 몸의 물리 ──
    v = J("""()=>{const P=PET;home();petPick(P.x,P.y);const U=P.R*PZ,X0=200,nk=()=>{const g=dollNeck(P.rd.p);return Math.hypot(g[0]-P.hold.x,g[1]-P.hold.y)};P.hold.tx=X0;P.hold.ty=420;for(let i=0;i<360;i++)petStep(1/120);const q0=P.rd.p,st=(q0.p.y-q0.h.y)/U,n0=nk(),K0=Object.assign({},P.K);let A=[],O=[],nm=0,bone=0,leg=0,pv=0,px=P.hold.x;for(let i=0;i<480;i++){P.hold.tx=X0+90*Math.sin(i/120*2*Math.PI*1.3);petStep(1/120);const vx=(P.hold.x-px)*120,ax=(vx-pv)*120;px=P.hold.x;pv=vx;const q=P.rd.p,o=(q.s.x+q.m.x+q.p.x)/3-P.hold.x;if(i>60){A.push(ax);O.push(o)}nm=Math.max(nm,nk());for(const [a,b,l] of RDB)bone=Math.max(bone,Math.abs(Math.hypot(q[a].x-q[b].x,q[a].y-q[b].y)/U/l-1));for(const [a,b,l] of RDX)leg=Math.max(leg,Math.hypot(q[a].x-q[b].x,q[a].y-q[b].y)/U/l)}
      const m=a=>a.reduce((x,y)=>x+y,0)/a.length,ma=m(A),mo=m(O),c=m(A.map((a,i)=>(a-ma)*(O[i]-mo))),r=c/Math.sqrt(m(A.map(a=>(a-ma)**2))*m(O.map(o=>(o-mo)**2)));P.hold.tx=X0;for(let i=0;i<600;i++)petStep(1/120);const q1=P.rd.p,L=CT.stand(0);return{r:+r.toFixed(2),nm:+nm.toFixed(1),n0:+n0.toFixed(2),bone:+bone.toFixed(2),leg:+leg.toFixed(2),st:+st.toFixed(2),std:+(Math.hypot(L.hx-L.cx,L.hy-L.cy)+Math.hypot(L.cx-L.rx,L.cy-L.ry)).toFixed(2),side:+Math.abs((q1.p.x-q1.h.x)/U).toFixed(2),dn:q1.p.y>q1.s.y&&q1.s.y>q1.h.y,mode:P.mode,fin:CK.every(k=>isFinite(P.K[k]))}}""")
    ok("O 잡고 좌우로 흔들면 몸이 가속의 반대쪽으로 뒤처짐", v["r"] < -.35, v); ok("O 손가락은 늘 목덜미를 쥐고 있고, 뼈와 다리 길이도 그대로", v["n0"] < 1 and v["nm"] < 3 and v["bone"] < .30 and v["leg"] < 1.15, v); ok("O 들고 있으면 머리 아래로 축 늘어지고, 서 있을 때보다 길어짐", v["dn"] and v["side"] < .25 and v["st"] > v["std"] * .85 and v["mode"] == "held" and v["fin"], v)
    v = J("""()=>{const P=PET,o=[];for(const [x,y] of [[260,-520],[-900,-700],[1500,200],[0,0],[-300,900]]){home();petPick(P.x,P.y);P.hold.tx=200;P.hold.ty=380;for(let i=0;i<200;i++)petStep(1/120);petThrow(x,y);const r0=P.rl;let T=0,mx=0,hd=0;while(P.mode==='fly'&&T<8){T+=1/120;petStep(1/120);mx=Math.max(mx,Math.abs(P.rl));if(T>.25&&T<.6)hd=Math.max(hd,Math.abs(P.K.ht+Math.atan2(Math.sin(P.rl),Math.cos(P.rl))*(P.fx<0?-1:1)))}const l=Math.abs(Math.atan2(Math.sin(P.rl),Math.cos(P.rl)));for(let i=0;i<24;i++)petStep(1/120);let t2=0;while((P.c||P.Q.length)&&t2<14){t2+=1/120;petStep(1/120)}for(let i=0;i<120;i++)petStep(1/120);o.push([+r0.toFixed(2),+l.toFixed(2),+hd.toFixed(2),fin(),P.pose])}return o}""")
    ok("O 던지면 머리부터 바로 세우고, 땅에 닿을 땐 몸도 바로 서 있음(발로 내려섬)", all(abs(a[0]) > 1 and a[1] < .3 and a[2] < .8 and a[3] == "" for a in v), v)
    v = J("""()=>{const P=PET,o=[];let s=7,mx=0;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;for(let j=0;j<24;j++){home();petPick(P.x,P.y);for(let i=0;i<50;i++){P.hold.tx=40+rnd()*320;P.hold.ty=120+rnd()*600;for(let k=0;k<4;k++)petStep(1/120)}petThrow((rnd()-.5)*4600,(rnd()-.7)*3600);let T=0;while(P.mode==='fly'&&T<20){T+=1/120;petStep(1/120)}mx=Math.max(mx,Math.abs(Math.atan2(Math.sin(P.rl),Math.cos(P.rl))));while((P.mode!=='rest'||P.c||P.Q.length||P.rd)&&T<20){T+=1/120;petStep(1/120)}for(let i=0;i<60;i++)petStep(1/120);const f=fin();if(f||T>=20||!isFinite(P.x+P.K.hx))o.push([j,f,T])}return[o,+mx.toFixed(2)]}"""); ok("O 마구 흔들고 던지기 스물네 번: 늘 발로 내려서고 멀쩡함", v[0] == [] and v[1] < .6, v)
    # ── 탐험 ──
    b0 = J("JSON.stringify(S)"); J("window.__an=0;const a0=Element.prototype.animate;Element.prototype.animate=function(k){if(Array.isArray(k)&&k[1]&&k[1].offset===.22)window.__an++;return a0.apply(this,arguments)};0")
    J("closeSheet(true);go('cal')"); p.wait_for_timeout(350)
    v = J("()=>{home(petCards().find(q=>q.el.id==='calg'));__an=0;const n=exKeys(petHere()).length,r=play([{k:'keys'}]);return[n,__an].concat(r)}"); ok("O 요일 글자를 건반처럼 하나씩 밟아 튀김", v[0] == 7 and v[1] == 7 and v[2] == "", v)
    v = J("()=>{const L=goX('days');__an=0;let last=null,D=exDays(),r=play(L,c=>{if(c.k==='ridge'&&c.m===4)last=c.A[c.i].e.closest('.cdy').dataset.cday});return[D.length,__an,last].concat(r)}"); ok("O 이번 주 날짜를 징검다리처럼 밟아 오늘에 앉음", v[0] >= 3 and v[1] == v[0] and v[2] == "2026-12-23" and v[3] == "", v)
    v = J("()=>{const L=goX('rail');if(!L)return null;let n=0,far=0,x0=null,x1=null;const r=play(L,c=>{if(c.k==='rail'&&c.m===1){n++;const q=flyAt(c.A,Math.min(c.A.len,c.l));far=Math.max(far,Math.abs(PET.y+PET.R+3-q[1]));x0=x0==null?PET.x:x0;x1=PET.x}});return[n,far,x1-x0].concat(r)}"); ok("O 달력의 목표 선을 미끄럼틀처럼 탐", v and v[0] > 20 and v[1] < 1.5 and v[2] > 45 and v[3] == "", v)
    v = J("()=>{const L=goX('glass');let b=0,z='',fg=0,over=0;const r=play(L,c=>{if(PET.zb){b++;if(!z)z=getComputedStyle(PET.el).zIndex;if($('#pfg')&&!$('#pfg').hidden&&+$('#pfg path').style.opacity===1)fg=1}});const h=!!PET.fun;funKill();return[b,z,fg,h].concat(r)}"); ok("O 유리 카드 뒤로 넘어가(카드보다 아래 층) 입김을 불고 거기에 그림을 그리고 나옴", v[0] > 600 and v[1] == "-1" and v[2] == 1 and v[4] == "", v); p.wait_for_timeout(900); ok("O 입김은 만지면 지워짐", J("!$('#pfg')||$('#pfg').hidden"))
    v = J("()=>{const L=goX('lab'),C=new Set();const r=play(L,()=>C.add(PET.col));petCalm();for(let i=0;i<120;i++)petStep(1/120);return[C.size,PET.col===PETC.k].concat(r)}"); ok("O 플라스크 실험: 펑 하면 몸빛이 바뀌고, 털고 나면 노랑으로", v[0] >= 2 and v[1] and v[2] == "", v)
    J("go('today')"); p.wait_for_timeout(350)
    v = J("()=>{const L=goX('orbit');let e=null;const b=$('#dial .trk').getBoundingClientRect(),cx=b.left+b.width/2,cy=b.top+b.height/2,r=play(L,c=>{if(c.k==='orbit'&&c.m===2&&!e)e=[Math.atan2(PET.x-cx,cy-PET.y),Math.hypot(PET.x-cx,PET.y-cy)-b.width/2-PET.R]});return e.concat(r)}"); w = 17 * 60 % 720 / 720 * 2 * math.pi; w = w - 2 * math.pi if w > math.pi else w; ok("O 큰 시계 테두리를 굴러 지금 시각에 앉음", abs(v[0] - w) < .04 and abs(v[1]) < 1 and v[2] == "", (v, round(w, 2)))
    J("go('rec')"); p.wait_for_timeout(350)
    for bg in ("space", "aurora", "dusk", "cloud"):
        J("b=>{ls.set('sys7-bg',b);applyTheme();home()}", bg); p.wait_for_timeout(120)
        v = J("""ex=>{const G=exHorizon();if(!G)return null;home();let z=1,g=0,n=0,up=0;const r=play([{k:'far',ex}],c=>{if(c.k!=='far')return;z=Math.min(z,PET.sc);if(c.m===2||c.m===3||c.m===5){n++;g=Math.max(g,Math.abs(PET.y+PET.R-G.f(PET.x)))}if(c.m===4)up=Math.max(up,G.f(PET.x)-PET.y-PET.R)});for(let i=0;i<200;i++)petStep(1/120);return[+z.toFixed(2),+g.toFixed(1),n,Math.round(up),PET.srf.id].concat(r)}""", bg in ("space", "dusk")); ok(f"O 배경 속 지평선까지 멀리 가서(작아지고 발이 닿고 천천히 껑충) 돌아옴({bg})", v and v[0] == .44 and v[1] < 1.5 and v[2] > 200 and v[3] > 20 and v[4] == "nav" and v[5] == "", v)
    J("ls.set('sys7-bg','space');applyTheme();home()"); p.wait_for_timeout(120)
    v = J("()=>{const L=goX('flip');if(!L)return null;let t=0,g=0,n=0;const r=play(L,c=>{if(c.k==='flip'&&(c.m===2||c.m===3)){n++;t=Math.max(t,PET.tl);g=Math.max(g,Math.abs(PET.y-PET.R-c.U.el.getBoundingClientRect().bottom))}});return[+t.toFixed(2),+g.toFixed(1),n].concat(r)}"); ok("O 중력을 뒤집어 카드 밑면을 거꾸로 걷다가 떨어짐", v and v[0] == 3.14 and v[1] < 1 and v[2] > 200 and v[3] == "", v)
    J("pushTp('run')"); p.wait_for_timeout(400); det(p); J("(()=>{const L=[...$$('#tpb svg.tpc')];L[0].scrollIntoView({block:'center'})})()"); p.wait_for_timeout(200)
    v = J("()=>{home();const A=exRidge();if(!A)return null;let top=null,fl=0,end=null,b=A.reduce((m,q)=>q.y<m.y?q:m,A[0]);const r=play([{k:'ridge',pr:'pack'}],c=>{if(c.k!=='ridge')return;if(c.m===3){fl=1;top=c.A[c.i]}if(c.m===4)end=c.i===c.A.length-1});return[A.length,fl,top&&Math.abs(top.y-b.y)<1,end].concat(r)}"); ok("O 종목 화면의 기록 그래프를 올라 가장 높은 데에 깃발을 꽂고, 마지막 기록에 앉음", v and v[1] == 1 and v[2] and v[3] and v[4] == "", v)
    J("popTp()"); p.wait_for_timeout(350)
    # ── 부르면 ── 걸어서 오고, 제 힘으로 한 번에 뛰어오르는 높이는 몸길이 셋까지
    for tab in ("today", "cal", "rec"):
        J("v=>{closeSheet(true);go(v)}", tab); p.wait_for_timeout(300)
        v = J("""()=>{const P=PET,o={run:0,up:0,side:0,late:[],far:0,n:0,ways:{}};let s=11;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;home();for(let j=0;j<26;j++){const x=24+rnd()*(innerWidth-48),y=90+rnd()*(innerHeight-190);if(P.mode!=='rest')continue;const near=petSame(petHere(),petSurf().filter(s=>s.y>=y-14&&x>=s.x0-34&&x<=s.x1+34).sort((a,b)=>a.y-b.y)[0]||petSurf()[0])&&Math.abs(x-P.x)<50;P.Q=[];P.c=null;petP('stand');if(!petCome(x,y))continue;o.n++;let T=0,c=null,y0=0,x0=0,px=P.x;while(T<26&&(P.c||P.Q.length||P.mode!=='rest')&&P.pose!=='sniff'&&!(near&&P.pose==='csit')){petStep(1/120);T+=1/120;const k=P.c;if(k&&k!==c&&(k.k==='hop'||k.k==='climb')&&k.go===1){c=k;y0=P.y;x0=P.x}if(k&&k===c&&k.go===1){o.up=Math.max(o.up,Math.round(y0-P.y));o.side=Math.max(o.side,Math.round(Math.abs(P.x-x0)))}if(k&&k.k==='roll'&&!near)o.run=Math.max(o.run,Math.round(Math.abs(P.x-px)*120));px=P.x;if(k&&PSK[k.k])o.ways[k.k]=1}if(T>=26)o.late.push([Math.round(x),Math.round(y),P.c&&P.c.k]);if(P.pose==='sniff'){const d=petHere();o.far=Math.max(o.far,Math.round(Math.abs(petIn(d,x)-P.x)))}}home();return o}"""); ok(f"O 부르면 늘 걸어서 오고(뛰지 않음) 한 번에 뛰어오르는 높이는 몸길이 셋까지({tab})", v["n"] > 18 and v["run"] <= 101 and v["up"] <= 122 and v["side"] <= 90 and v["late"] == [] and v["far"] <= 10, v)
    v = J("""()=>{const P=PET,C=petCards(),t=C[C.length-1],o=[];for(const k of ['rope','ropd','ball','owl','goat','umbd']){const dn=k==='ropd'||k==='umbd';home(dn?t:null,petIn(t,200));petRun([{k,pr:k==='ball'?'bal':k==='umbd'?'umbr':'',s:dn?petNav:petAt(t),x:petIn(t,200)}]);let n=0;while(!(P.c&&P.c.go)&&n++<900)petStep(1/120);for(let i=0;i<20;i++)petStep(1/120);const y=P.y;petCome(60,500);for(let i=0;i<3;i++)petStep(1/120);const kp=P.mode==='rest'&&P.c&&P.c.k===k;n=0;while((P.c||P.Q.length||P.mode!=='rest')&&P.pose!=='sniff'&&n++<4000)petStep(1/120);o.push([k,!!kp,P.pose])}home();return o}"""); ok("O 무언가를 타고 오르내리는 중에 부르면 마저 가고 나서 옴(떨어지지 않음)", all(a[1] and a[2] == "sniff" for a in v), v)
    v = J("""()=>{const P=PET,C=petCards(),t=C[C.length-1];home(t,petIn(t,150));let x=0,n=0,g=0;const r=play([{k:'ropd',s:petNav,x:P.x}],c=>{if(c.k==='ropd'&&c.go===1){n++;g=Math.max(g,Math.abs(P.x-c.x1));x=P.rp?1:x}});return[n,x,Math.round(g),P.srf.id,!!P.rp].concat(r)}"""); ok("O 로프를 타고 내려옴", v[0] > 120 and v[1] == 1 and v[2] <= 7 and v[3] == "nav" and not v[4] and v[5] == "", v)
    # ── 끊어도 자취가 없다 ──
    v = J("""()=>{const P=PET,o=[],cuts={탭:()=>go(TAB==='cal'?'today':'cal'),부름:()=>petCome(330,300),잡아던짐:()=>{petPick(P.x,P.y);petThrow(300,-500)},스크롤:()=>{scrollTo(0,90);petGround()},끄고켬:()=>{petOff();petOn();stopL()}};for(const [k,t] of [['glass','cal'],['far','rec'],['flip','rec'],['orbit','today'],['days','cal'],['rail','cal'],['lab','cal']])for(const [n,f] of Object.entries(cuts))for(const c of [1.6,3.4,5.9]){CALV='m';go(TAB===t?(t==='cal'?'rec':'cal'):t);if(TAB!==t)go(t);scrollTo(0,0);const L=goX(k);if(!L){o.push([k,'못 함']);continue}const v=play(L,null,c,f);if(v[0])o.push([k,n,c,v[0]]);funKill();if(P.mode==='off')petOn()}go('cal');scrollTo(0,0);home();return o}"""); ok("O 탐험하는 도중에 탭 바꾸기 · 부르기 · 잡아 던지기 · 넘기기 · 끄고 켜기로 끊어도 자취가 없음(105번)", v == [], v)
    v = J("""()=>{const P=PET;const L=goX('glass');petRun(L);let n=0;while(!(P.c&&P.c.k==='glass'&&P.c.m===2)&&n++<4000)petStep(1/120);openSheet('set');const a=[P.zb,P.sc,P.tl,P.in];closeSheet(true);return a}"""); ok("O 유리 뒤에 있을 때 창을 열면 앞으로 나와 창을 탐", v[0] == 0 and v[1] == 1 and v[2] == 0 and v[3], v); p.wait_for_timeout(500)
    # 두드리면 알아챈다
    J("home()"); q = J("""()=>{const P=PET,L=goX('glass');petRun(L);let n=0;while(!(P.c&&P.c.k==='glass'&&P.c.m===2)&&n++<4000)petStep(1/120);return[P.x,P.y,P.zb]}"""); cd.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": q[0], "y": q[1]}]}); cd.send("Input.dispatchTouchEvent", {"type": "touchCancel", "touchPoints": []}); v = J("""()=>{const P=PET;let w=0,n=0;const pk=P.c&&P.c.pk;while(P.zb&&n++<600){petStep(1/120);if(P.pose==='warn')w=1}return[pk,w,P.zb,n]}"""); ok("O 유리 뒤에 있는 친구를 두드리면 깜짝 놀라 튀어나옴", q[2] == 1 and v[0] == 1 and v[1] == 1 and v[2] == 0 and v[3] < 300, (q, v)); J("closeSheet(true);home()")
    # 언제 하는지
    v = J("""()=>{const P=PET,m=Math.random,t=f=>{home();P.xpn=0;P.tch=Date.now()-60000;f();let n=0;const r0=petRun;petRun=()=>{n++;return true};Math.random=()=>.01;petExplore();petRun=r0;Math.random=m;P.xpn=0;P.tch=Date.now();return n},o=[t(()=>{}),t(()=>{P.tch=Date.now()-1000}),t(()=>{P.xpn=Date.now()-9000})];const l=S.live;S.live={};o.push(t(()=>{}));S.live=l;if(l===undefined)delete S.live;return o}"""); ok("O 탐험은 화면을 안 만질 때만 · 스물두 초에 한 번까지만 · 운동 중이면 안 함", v == [1, 0, 0, 0], v)
    v = J("""()=>{const o={};for(const t of ['today','cal','rec']){go(t);const L=petSurf();o[t]=PXP.filter(x=>L.some(d=>x[1](d)>0)).map(x=>x[0].slice(2))}go('cal');home();return o}"""); ok("O 탭마다 할 만한 탐험이 넷 이상", all(len(v[k]) >= 4 for k in v), v)
    ok("O 탐험과 실험을 다 해도 기록 · 일정 · 설정은 그대로", J("JSON.stringify(S)") == b0)
    J("petDoze=__dz;helpTick=__ht;PET.raf=0;petKick()"); p.wait_for_timeout(300); ok("O 오류 없음", er == [], er[:3]); cx.close()


def pet1170(pg, ctx):
    """11.7 장면 · 종목 따라 하기 · 장난: 끝까지 가고 · 끊겨도 남는 것이 없고 · 만지면 되돌아오고 · 기록은 그대로"""
    runs = [("2026-12-15", 3.62, 33.9, 148, 4), ("2026-12-17", 4.25, 40.3833, 155, 3), ("2026-12-19", 4.05, 30.15, 167, 5), ("2026-12-21", 4.41, 41.0167, 151, 4), ("2026-12-22", 1.64, 14.7333, 161, 5)]
    S0 = cstore(runs, extra={"mhr": 198, "rhr": 60}); S0["prof"]["d"] = "2026-12-01"; S0["rt"] = copy.deepcopy(BASE_RT)
    S0["ev"] = {"g1": {"t": "시험", "d": "2027-11-18", "ad": True, "c": 2, "link": True, "at": "2026-12-01", "rep": {"f": "n"}}, "e1": {"t": "치과", "d": "2026-12-23", "ad": False, "a": 1260, "c": 4, "rep": {"f": "n"}}}
    S0["ck"] = [{"id": f"k{i}", "t": f"할 일 {i}", "d": "2026-12-31", "memo": "", "at": "x"} for i in range(4)]
    X = {"sys7-bg": "space", "sys7-help": '{"hi":1,"sh":{}}', "sys7-pet": "2026-12-23", "sys7-lastbackup": "2026-12-20"}; dt = at(2026, 12, 23, 17, 0)
    cx = ctx.browser.new_context(viewport={"width": 402, "height": 874}, timezone_id="Asia/Seoul", locale="ko-KR", service_workers="block", has_touch=True, is_mobile=True); p = cx.new_page(); er = []
    p.on("pageerror", lambda e: er.append(str(e))); p.goto(U); cd = cx.new_cdp_session(p); J = p.evaluate; boot(p, dt, S0, X); p.wait_for_timeout(700); J("clearTimeout(PET.itm);clearTimeout(HLT);window.__ht=helpTick;helpTick=()=>{}")
    J("""()=>{const P=PET;window.__dz=petDoze;petDoze=()=>{};window.stopL=()=>{cancelAnimationFrame(P.raf);P.raf=-1;clearTimeout(P.itm)};
      window.home=(q,x)=>{stopL();P.mode='rest';P.Q=[];P.c=null;P.an&&anOff();P.rp&&ropeOff();funKill();P.pr='';P.tl=0;P.bk=null;P.say=null;const s=q||petNav();P.srf=s;petFix(s.id==='nav');P.oy=scrollY;P.x=x==null?petIn(s,200):x;P.y=s.y-P.R;petCalm();return s};
      window.gap=()=>{const y=P.y-(P.fix?0:scrollY-P.oy);return Math.abs(y+P.R-(P.srf.id==='nav'?petNav().y:petTopY(P.srf)))};
      window.play=(L,cut,f)=>{let T=0,bad='',fly=0,air=0;petRun(L.concat([PO('stand',300),{k:'fn',f:petCalm}]));let done=0;while((P.c||P.Q.length||P.mode!=='rest'||P.an||P.pr||P.rp)&&T<45){T+=1/120;petStep(1/120);if(cut&&!done&&T>=cut){done=1;f()}if(petAir(P.c))air=1;if(!isFinite(P.x+P.y+P.r+P.q)){bad='깨짐';break}if(P.mode!=='fly'&&(P.x<P.R*.6||P.x>innerWidth-P.R*.6))bad='옆으로 나감';if(P.mode==='fly')fly=1}if(T>=45)bad='안 끝남 '+(P.c&&P.c.k);if(!cut&&fly)bad+=' 떨어짐';const g=gap();if(g>2.6)bad+=' 발이 안 닿음 '+g.toFixed(1);if(P.an||P.rp||P.pr)bad+=' 남은 것';return[bad,+T.toFixed(1),air]};
      window.fits=s=>[petHere()].concat(petCards()).find(d=>!s[4]||s[4](d));}""")
    # 장면마다 끝까지
    for tab in ("today", "cal", "rec"):
        J("v=>{closeSheet(true);go(v)}", tab); p.wait_for_timeout(250)
        r_ = J("""()=>{const o=[];let n=0;for(const s of PSCN){home();const d=fits(s);if(!d)continue;home(d);const v=play(s[3](petHere()));n++;if(v[0]||v[1]<1.5||v[1]>20)o.push([s[0]].concat(v))}return[n,o]}"""); ok(f"N 장면 {r_[0]}가지가 모두 끝까지 가고, 끝나면 발이 닿아 있고 남는 것이 없음({tab})", r_[0] >= 58 and r_[1] == [], r_)
        r_ = J("""()=>{const o=[],C=petCards(),t=C[C.length-1];for(const k of ['rope','ball','owl','goat']){home(null,petIn(t,200));const v=play([{k,pr:k==='ball'?'bal':'',s:petAt(t),x:petIn(t,200)}]);o.push([k,v[0],v[2],petSame(P_=PET.srf,t)])}home(t);const v=play([{k:'umbd',pr:'umbr',s:petNav,x:150}]);o.push(['우산',v[0],v[2],PET.srf.id==='nav']);return o}""".replace("P_=", "")); ok(f"N 높은 곳으로 가는 길 넷과 우산: 고른 곳에 내려섬({tab})", all(x[1] == "" and x[2] == 1 and x[3] for x in r_), r_)
    ok("N 장면은 예순 가지 넘게", J("PSCN.length+PRK.length+6") >= 70 and J("new Set(PSCN.map(s=>s[0])).size===PSCN.length"), J("PSCN.length"))
    # 사람에게 하는 몸짓은 없다: 이 앱에 사는 동물이다
    ok("N 손들기 · 손 흔들기 · 만세 자세가 아예 없음", J("!PP.raise&&!PP.high&&!PP.cheer") and not J("PSCN.concat(PRK).some(s=>{try{return /\"(raise|high|cheer|bow|clap)\"/.test(JSON.stringify((s[3]||s[2])(petHere())))}catch(e){return false}})"))
    v = J("""()=>{const n={};for(let i=0;i<900;i++){const k=petStop(petHere())[0].p;n[k]=(n[k]||0)+1}return n}"""); ok("N 멈춰서는 앉고 · 식빵 굽고 · 세수하고 · 킁킁거리고 · 긁고 · 기지개", all(v.get(k, 0) > 12 for k in ("csit", "loaf", "groom", "sniff", "scr", "cats")), v)
    v = J("""()=>{const P=PET;home();P.say=null;P.pend={id:'z',pr:3,h:'시험'};petCalm();const a=[P.pose,petMemo()];P.pend=null;petCalm();return a.concat([petMemo()])}"""); ok("N 할 말이 있으면 손을 드는 대신 접은 쪽지를 물고 다님", v == ["csit", True, False], v)
    # 무엇으로 끊어도
    J("closeSheet(true);go('cal')"); p.wait_for_timeout(250)
    r_ = J("""()=>{const P=PET,o=[],C=petCards(),t=C[C.length-1],W=['rope','ball','owl','goat'],cuts={부름:()=>petCome(60,600),새일:()=>petRun([PO('cheer',500),{k:'fn',f:petCalm}]),떨어짐:()=>petDrop(0,P.y-(P.fix?0:scrollY-P.oy)),잡아던짐:()=>{petPick(P.x,P.y);petThrow(300,-400)},탭:()=>{go('rec')}};
      for(const k of W)for(const [n,f] of Object.entries(cuts))for(const at of [.5,1.6,2.6]){if(TAB!=='cal')go('cal');const C2=petCards(),t2=C2[C2.length-1];home(null,petIn(t2,200));const v=play([{k,pr:k==='ball'?'bal':'',s:petAt(t2),x:petIn(t2,200)}],at,f);if(v[0])o.push([k,n,at,v[0]])}
      for(const k of ['owlv','goatv','chin'])for(const [n,f] of Object.entries(cuts))for(const at of [.6,1.9]){if(TAB!=='cal')go('cal');const d=petCards().find(q=>q.x1-q.x0>200);home(d);const v=play([{k}],at,f);if(v[0])o.push([k,n,at,v[0]])}go('cal');return o}"""); ok("N 오르는 중 · 손님이 온 중에 부르기 · 새 일 · 떨어짐 · 잡아 던짐 · 탭 바꾸기로 끊어도 남는 것이 없음(90번)", r_ == [], r_[:6]); p.wait_for_timeout(600)
    ok("N 로프와 손님의 판은 끝나면 숨음", J("[$('#prp').hidden,$('#pan').hidden]") == [True, True], J("[$('#prp').hidden,$('#pan').hidden]"))
    # 오래 안 본 것부터
    v = J("""()=>{PSN={n:0,s:{}};const h=home(petCards().find(q=>q.x1-q.x0>200)),L=[],c0=petCat;petCat=()=>'';for(let i=0;i<30;i++){const k0=JSON.stringify(PSN.s);petScene(h);L.push(PET.lsc)}petCat=c0;return L}"""); fst = v[:20]; ok("N 본 장면은 다른 것을 거의 다 볼 때까지 다시 안 나옴(스무 번 안에 겹침 없음)", len(set(fst)) == 20, v); ok("N 본 순서를 기억함", J("JSON.parse(localStorage.getItem('sys7-scn')).n") >= 30)
    # 일정에 맞춰
    v = J("""()=>{const f=(n,x)=>{const t=todayItems;todayItems=()=>[{kind:'rt',id:'wake',n:'기상',A:420,B:null},Object.assign({kind:'ev',id:'z',n,A:nowA()-10,B:nowA()+50},x||{})];const c=petCat();todayItems=t;return c};return['수학 공부','러닝','근력 운동','점심 식사','드라이브','치과 예약','등산','방 청소','생일 파티','영화 보기'].map(n=>f(n)).concat([f('알 수 없는 일'),f('러닝',{A:nowA()+20,B:null}),f('러닝',{A:nowA()+80,B:null})])}"""); ok("N 일정 이름을 알아들음", v == ["study", "run", "gym", "eat", "drive", "call", "trip", "clean", "party", "rest", "focus", "run", ""], v)
    v = J("""()=>{const c0=petCat,h=home(petCards().find(q=>q.x1-q.x0>200)),o={};for(const g of ['study','gym','eat','drive','clean']){petCat=()=>g;PSN={n:0,s:{}};PET.lsc='';let n=0;for(let i=0;i<40;i++){petScene(h);if(PSCN.find(s=>s[0]===PET.lsc)[1].split(' ').includes(g))n++}o[g]=n}petCat=c0;return o}"""); ok("N 그 일정에 맞는 장면이 넷에 하나 넘게", all(x >= 10 for x in v.values()), v)
    v = J("""()=>{const g={cat:'',tab:'cal',m:1000,fv:{},an:1},w=(k,x)=>PSCN.find(s=>s[0]===k)[2](Object.assign({},g,x));return[w('rain',{}),w('rain',{rain:1}),w('flakes',{snow:1}),w('scope',{}),w('scope',{nt:1}),w('gift',{xmas:1}),w('cake',{}),w('cake',{bd:1}),w('medal',{done:1}),w('medal',{}),w('fan',{}),w('fan',{hot:1})].map(x=>x>0?1:0)}"""); ok("N 비 · 눈 · 밤 · 성탄 · 생일 · 오늘 운동 · 더위는 그런 날에만", v == [0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 0, 1], v)
    # 종목마다의 동작
    J("home();closeSheet(true);go('rec')"); p.wait_for_timeout(250)
    v = J("""()=>{const o=[],ks=Object.keys(ICON).filter(k=>!PSP[k]),it=[];CAT.forEach(c=>c.it.forEach(x=>{const k=icOf({k:x.k});it.push(k);if(!PSP[k])ks.push(x.k)}));for(const k of Object.keys(PSP)){home();const v=play(PSP[k]({k:k==='body'?'plank':k},{e:{pl:k==='run'?'t':'',v:{rhr:58}},n:6,w:.5},petHere()));if(v[0]||v[1]<3||v[1]>22)o.push([k].concat(v))}return[ks,o,Object.keys(PSP).length]}"""); ok(f"N 앱에 있는 종목 그림 {v[2]}가지에 모두 동작이 있고 끝까지 감", v[0] == [] and v[1] == [] and v[2] >= 28, v)
    v = J("""()=>{const o={};for(const c of CAT)for(const x of c.it){home();const L=(PSP[icOf({k:x.k})]||PSP.spark)({k:x.k},{e:null,n:5,w:.3},petHere()),a=L.find(s=>s.k==='act'||s.k==='pose'||s.ps||s.k==='roll');o[x.n]=(a.p||a.ps||a.k)+(a.pr?'+'+a.pr:'')}return o}"""); want = {"벤치프레스": "bench+bcf", "스쿼트": "bsq", "데드리프트": "dead+disc", "레그프레스": "legp+sled", "랫풀다운": "lat+cable", "턱걸이": "pullu+pbar", "딥스": "dips+bars", "덤벨 컬": "curl+db", "수영": "swim+pool", "자전거": "bike+bk", "플랭크": "plank", "윗몸일으키기": "situp", "런지": "lunge", "줄넘기": "skip+skipr", "몸무게": "onsc+scale", "안정시 심박": "beat+heart", "팔굽혀펴기": "pushn", "숄더프레스": "liftn", "러닝": "roll"}; ok("N 종목마다 그 운동의 동작과 기구", all(v.get(k) == x for k, x in want.items()), {k: [v.get(k), x] for k, x in want.items() if v.get(k) != x})
    # 진짜로 들어가 보기
    J("home();petDoze=__dz;PET.raf=0;petKick()"); t0 = time.time(); J("pushTp('run')"); p.wait_for_function("PET.pr==='tmill'||PET.c&&PET.c.k==='roll'&&PET.pose==='run'", timeout=4000); d1 = time.time() - t0; ok("N 종목 화면에 들어가면 곧바로 그 운동을 시작함(1.5초 안)", d1 < 1.5, round(d1, 2)); rn = J("[(xlOf('run').pop()||{}).pl||'',PET.pr]"); ok("N 지난번이 트레드밀이면 트레드밀, 아니면 막대 위를 달림", (rn[0] == "t") == (rn[1] == "tmill"), rn)
    J("popTp()"); p.wait_for_timeout(500); ok("N 나오면 그 운동을 그만둠", J("PET.pr!=='tmill'||PET.pz<1"), J("PET.pr")); J("clearTimeout(PET.itm);petDoze=()=>{};home()")
    # 장난: 끝까지 · 만지면 되돌아옴
    b0 = J("JSON.stringify(S)")
    for tab in ("today", "cal", "rec"):
        J("v=>{closeSheet(true);go(v)}", tab); p.wait_for_timeout(250); v = J("""()=>{const o=[],n=[];for(const x of PRK){home();const d=[petHere()].concat(petCards()).find(d=>x[1](d)>0);if(!d)continue;home(d,petIn(d,d.x0+70));n.push(x[0]);const v=play(x[2](petHere()));funKill();if(v[0])o.push([x[0]].concat(v))}return[n,o]}"""); ok(f"N 장난이 끝까지 감({tab}: {len(v[0])}가지)", len(v[0]) >= 5 and v[1] == [], v); p.wait_for_timeout(800)
        ok(f"N 장난이 끝나면 화면이 그대로({tab})", J("['#pdd','#pdk','#pcd','#ppt'].every(q=>!$(q)||$(q).hidden)&&![...document.querySelectorAll('#app *')].some(e=>e.style&&(e.style.translate||e.style.rotate))"), J("['#pdd','#pdk','#pcd','#ppt'].map(q=>$(q)&&!$(q).hidden)"))
    J("closeSheet(true);go('cal')"); p.wait_for_timeout(300); q = J("""()=>{const x=PRK.find(x=>x[0]==='p:grab'),d=petCards().find(d=>x[1](d)>0);home(d);const L=petLoot(petHere()),t=L.find(z=>z.e.id==='caladd')||L[0],r=t.e.getBoundingClientRect(),o=[r.left+r.width/2,r.top+r.height/2,t.e.id];window.__e=t.e;home(d,petIn(d,t.x));petRun([{k:'grab',el:t.e},PO('holdup',420),{k:'roll',x:petIn(d,t.x-120),v:42,ps:'carry'},PO('holdup',9e5)]);for(let i=0;i<600;i++){petStep(1/120)}petPut();const s=t.e.getBoundingClientRect();return o.concat([Math.hypot(s.left+s.width/2-o[0],s.top+s.height/2-o[1])])}"""); ok("N 단추를 머리 위에 들고 걸어감", q[3] > 60, q)
    cd.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": q[0], "y": q[1]}]}); p.wait_for_timeout(50); cd.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); p.wait_for_timeout(700); r1 = J("(()=>{const r=__e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,!PET.fun,SHEET.length]})()"); ok("N 원래 있던 자리를 누르면 단추가 돌아오고, 그 단추가 눌림", abs(r1[0] - q[0]) < 2 and r1[2] and (r1[3] == 1 if q[2] == "caladd" else True), [q, r1])
    J("closeSheet(true)"); p.wait_for_timeout(600); J("home()")
    v = J("""()=>{const x=PRK.find(x=>x[0]==='p:grab'),d=petCards().find(d=>x[1](d)>0);home(d);const t=petLoot(petHere())[0];home(d,petIn(d,t.x));petRun([{k:'grab',el:t.e},PO('holdup',9e5)]);for(let i=0;i<200;i++)petStep(1/120);const had=!!PET.lt;t.e.replaceWith(t.e.cloneNode(true));for(let i=0;i<30;i++)petStep(1/120);return[had,!!PET.lt,!!PET.fun,PET.pose]}"""); ok("N 들고 있는 동안 화면이 새로 그려지면 놓고 어깨를 으쓱함", v[0] and not v[1] and not v[2], v)
    v = J("""()=>{home(petCards().find(q=>q.x1-q.x0>200));petRun([{k:'light'}]);for(let i=0;i<240;i++)petStep(1/120);return $('#pdk').classList.contains('on')}"""); cd.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": 200, "y": 500}]}); p.wait_for_timeout(40); w = J("$('#pdk').classList.contains('on')"); cd.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); p.wait_for_timeout(700); ok("N 불을 꺼도 화면을 만지면 바로 켜짐", v and not w and J("$('#pdk').hidden&&$('#pcd').hidden"), [v, w]); J("closeSheet(true);home()")
    v = J("""()=>{const d=petCards().find(q=>q.x1-q.x0>200),P=PET;home(d,200);const o=[];petCome(212,d.y-20);let a=P.x;for(let i=0;i<240;i++)petStep(1/120);o.push(Math.round(Math.abs(P.x-a)),P.pose);home(d,d.x0+10);petCome(d.x1-10,d.y-20);for(let i=0;i<840&&P.pose!=='sniff';i++)petStep(1/120);o.push(P.pose,Math.round(d.x1-10-P.x));return o}"""); ok("N 코앞을 톡 치면 움찔 놀라 비켜서 돌아보고, 멀리서 톡 치면 와서 킁킁거림", v[0] > 40 and v[1] == "csit" and v[2] == "sniff" and abs(v[3]) < 12, v)
    v = J("""()=>{const d=petCards().find(q=>q.x1-q.x0>200),P=PET,m=Math.random;home();P.at={x:120,y:d.y-30,t:Date.now()-6000};P.st=0;Math.random=()=>.2;petRoam();Math.random=m;let n=0;while((P.c||P.Q.length)&&n++<6000&&P.pose!=='loaf')petStep(1/120);const r=[petSame(P.srf,d),Math.round(P.x-120),P.pose];P.at=null;return r}"""); ok("N 사람이 조금 전에 만진 자리로 가서 하필 거기 앉음", v[0] and abs(v[1]) < 8 and v[2] == "loaf", v)
    ok("N 장난을 다 쳐도 기록 · 일정 · 설정은 그대로", J("JSON.stringify(S)") == b0)
    # 장난을 안 치는 때
    v = J("""()=>{const P=PET,t=(f)=>{home(petCards().find(q=>q.x1-q.x0>200));P.prn=0;P.fun=null;P.tch=Date.now()-60000;f();let n=0;const r0=petRun,m=Math.random;petRun=()=>{n++;return true};Math.random=()=>.01;petPrank();petRun=r0;Math.random=m;P.prn=0;P.tch=Date.now();return n};const o=[t(()=>{}),t(()=>{P.tch=Date.now()-1000}),t(()=>{P.prn=Date.now()-9000})];const l=S.live;S.live={};o.push(t(()=>{}));S.live=l;home();return o}"""); ok("N 장난은 한동안 안 만졌을 때만 · 방금 만졌거나 · 방금 했거나 · 운동 중이면 안 함", v == [1, 0, 0, 0], v)
    # 손님이 시계 안에 들어앉은 날엔 예전처럼
    v = J("""()=>{const P=PET,d=petCards().find(q=>q.x1-q.x0>200),o=[];for(const x of [d.x0,d.x1]){home(d,x);petRun([PA('warm',9e4,'fire')]);for(let i=0;i<120;i++)petStep(1/120);petPut();const r=P.el.getBoundingClientRect(),i=P.el.lastChild.getBoundingClientRect();o.push([Math.round(r.left),Math.round(r.right),+(i.left+23-P.x).toFixed(1),document.documentElement.scrollWidth-innerWidth])}home();petPut();return o}"""); ok("N 소품까지 그리는 넓은 판이 화면 옆으로 삐져나오지 않음(화면이 옆으로 밀리지 않게) · 손가락이 닿는 자리는 친구 위", all(x[0] >= 0 and x[1] <= 402 and abs(x[2]) < 1 and x[3] <= 0 for x in v), v)
    J("petDoze=__dz;helpTick=__ht;PET.raf=0;petKick()"); p.wait_for_timeout(300); ok("N 오류 없음", er == [], er[:3]); cx.close()


def pet1161(pg, ctx):
    """11.6.1 점잖게 걷기: 걷는 것이 기본 · 뛰는 건 가끔 · 한동안 안 만지면 단추를 밟아 보고 되돌려 놓음 · 기록은 안 건드림"""
    runs = [("2026-12-15", 3.62, 33.9, 148, 4), ("2026-12-17", 4.25, 40.3833, 155, 3), ("2026-12-19", 4.05, 30.15, 167, 5), ("2026-12-21", 4.41, 41.0167, 151, 4), ("2026-12-22", 1.64, 14.7333, 161, 5)]
    S0 = cstore(runs, extra={"mhr": 198, "rhr": 60}); S0["prof"]["d"] = "2026-12-01"; S0["rt"] = copy.deepcopy(BASE_RT)
    S0["ev"] = {"g1": {"t": "시험", "d": "2027-11-18", "ad": True, "c": 2, "link": True, "at": "2026-12-01", "rep": {"f": "n"}}, "e1": {"t": "치과", "d": "2026-12-23", "ad": False, "a": 1260, "c": 4, "rep": {"f": "n"}}}
    S0["ck"] = [{"id": f"k{i}", "t": f"할 일 {i}", "d": "2026-12-31", "memo": "", "at": "x"} for i in range(4)]
    X = {"sys7-bg": "space", "sys7-help": '{"hi":1,"sh":{}}', "sys7-pet": "2026-12-23", "sys7-lastbackup": "2026-12-20"}; dt = at(2026, 12, 23, 17, 0)
    cx = ctx.browser.new_context(viewport={"width": 402, "height": 874}, timezone_id="Asia/Seoul", locale="ko-KR", service_workers="block", has_touch=True, is_mobile=True); p = cx.new_page(); er = []
    p.on("pageerror", lambda e: er.append(str(e))); p.goto(U); cd = cx.new_cdp_session(p); J = p.evaluate; boot(p, dt, S0, X); p.wait_for_timeout(700); J("clearTimeout(PET.itm);clearTimeout(HLT)")
    # 빠르게 10분: 시계도 함께 흘린다. bored = 아무도 안 만짐
    SIM = """([tab,mins,mode])=>{closeSheet(true);go(tab);scrollTo(0,0);const P=PET;cancelAnimationFrame(P.raf);P.raf=-1;clearTimeout(P.itm);clearTimeout(HLT);const dz=petDoze,pr=petPress,DN=Date.now,D0=DN();let T=0;petDoze=()=>{};Date.now=()=>D0+T*1000;P.tch=P.seen=D0;P.pkt=0;P.prn=0;funKill();P.bk=null;P.mode='rest';P.Q=[];P.c=null;P.srf=petNav();petFix(true);P.x=petHomeX();P.y=P.srf.y-P.R;petCalm();
      const h=1/120,st={run:0,walk:0,far:0,fast:0,up:0,plays:0,press:[]};let px=P.x,idle=0,nx=0,lc=null;petPress=(e,f,b)=>{const a=[TAB,CALV,curHalf()].join();pr(e,f,b);st.press.push([+T.toFixed(1),a,[TAB,CALV,curHalf()].join(),!!b,HALF===null])};
      for(let i=0;i<mins*60/h;i++){T+=h;petStep(h);if(P.fun){if(P.fun.T0==null)P.fun.T0=T;else if(T-P.fun.T0>17)funKill()}const m=Math.abs(P.x-px);px=P.x;st.far+=m;if(P.mode==='rest'){if(P.pose==='run')st.run+=h;if(P.pose==='walk')st.walk+=h}if(P.c!==lc){lc=P.c;if(lc&&(lc.k==='climb'||lc.k==='hop'))st.up++}
       if(P.mode==='rest'&&!P.c&&!P.Q.length){idle+=h;if(!nx)nx=petLull()/1000;if(idle>nx){idle=nx=0;st.plays++;P.seen=Date.now();if(mode!=='bored')P.tch=Date.now();petPlay()}}}
      petDoze=dz;petPress=pr;Date.now=DN;P.raf=0;P.seen=0;P.tch=DN();P.bk=null;petKick();st.T=T;return st}"""
    for tab in ("today", "cal", "rec"):
        r = J(SIM, [tab, 10, ""]); T = r["T"]; ok(f"M 걷는 것이 기본, 뛰는 건 가끔({tab}): 걷기 12~45% · 뛰기 5% 아래 · 1분에 1,400 아래 · 오르기 1분에 4번 아래", .12 < r["walk"] / T < .45 and r["run"] / T < .05 and r["walk"] > 5 * r["run"] and r["far"] / T * 60 < 1400 and r["up"] / T * 60 < 4 and r["press"] == [], {k: round(v, 1) if isinstance(v, float) else v for k, v in r.items()})
    ok("M 걸을 때의 빠르기는 1초에 몸길이 하나 반 아래", J("[...Array(50)].map(petPace).every(v=>v>28&&v<PWX&&v<63)&&[...Array(50)].map(petDash).every(v=>v>PWX)"))
    # 심심하면 밟아 봄
    b0 = J("JSON.stringify(S)")
    for tab in ("today", "cal", "rec"):
        r = J(SIM, [tab, 8, "bored"]); P_ = r["press"]; home = J("[TAB,CALV]"); pairs = list(zip(P_[::2], P_[1::2]))
        ok(f"M 한동안 안 만지면 단추를 밟아 봄({tab}): 12초 뒤부터", len(P_) >= 6 and P_[0][0] > (12 if tab != "rec" else 32) and P_[0][0] < 75, P_[:3])
        ok(f"M 밟은 것은 스스로 되돌려 놓음({tab}) · 40초 안에", all(not a[3] and b[3] and a[1] == b[2] and b[0] - a[0] < 40 for a, b in pairs), [(a, b) for a, b in pairs if not (not a[3] and b[3] and a[1] == b[2] and b[0] - a[0] < 40)][:2])
        ok(f"M 밟는 사이가 20초 넘게 떨어짐({tab})", all(b[0] - a[0] > 20 for a, b in zip(P_[::2], P_[2::2])), P_[:5]); ok(f"M 저절로 넘어가던 오전 · 오후로 돌아옴({tab})", all(b[4] for a, b in pairs), [b for a, b in pairs if not b[4]][:2])
        J("(()=>{if(CALV!=='m'){CALV='m';render()}HALF=null})()")
    ok("M 기록 · 일정 · 설정은 그대로", J("JSON.stringify(S)") == b0)
    # 진짜 시간으로 한 번: 눌린 단추가 움푹 들어가고 동그라미가 퍼짐
    J("closeSheet(true);go('today')"); p.wait_for_function("PET.mode==='rest'", timeout=8000); J("clearTimeout(PET.itm);PET.Q=[];PET.c=null;PET.srf=petNav();petFix(true);const r_=document.querySelector('#nav [data-v=\"cal\"]').getBoundingClientRect();PET.x=r_.left+r_.width/2+26;PET.y=PET.srf.y-PET.R;petCalm();PET.tch=Date.now();petStomp(document.querySelector('#nav [data-v=\"cal\"]'))")
    J("(()=>{window.__pk=null;const o=petPush;petPush=e=>{o(e);__pk=[TAB,!!document.querySelector('#ppk.on'),e.classList.contains('pk')&&e.dataset.v];petPush=o}})()"); p.wait_for_function("window.__pk&&TAB==='cal'", timeout=9000); a = J("__pk"); p.wait_for_timeout(450); ok("M 탭을 콩 밟으면 그 탭으로 넘어가고 단추가 눌린 티가 남", a == ["today", True, "cal"] and not J("!!document.querySelector('.pk')"), a)
    ok("M 되돌릴 것을 기억함", J("PET.bk&&PET.bk.q") == '#nav [data-v="today"]', J("PET.bk"))
    # 사람이 만지면 거기서 그만둠
    J("clearTimeout(PET.itm);PET.bk.n=0;PET.tch=Date.now()+5"); v = J("[petBored(),PET.bk]"); ok("M 그사이 사람이 만지면 되돌리지 않음(보던 화면을 뺏지 않는다)", v == [False, None] and J("TAB") == "cal", v)
    J("closeSheet(true);go('today')"); p.wait_for_function("PET.mode==='rest'&&!PET.c&&!PET.Q.length", timeout=8000); J("clearTimeout(PET.itm);PET.srf=petNav();PET.x=petHomeX();PET.y=PET.srf.y-PET.R;petCalm();petStomp(document.querySelector('#nav [data-v=\"cal\"]'))"); p.wait_for_timeout(300); J("PET.tch=Date.now()+9"); p.wait_for_function("PET.mode==='rest'&&!PET.c&&!PET.Q.length", timeout=15000); ok("M 가는 사이 누가 만지면 안 밟음", J("TAB") == "today")
    # 안 밟는 때
    def tryit(js, un="0"):
        return J("([a,b])=>{closeSheet(true);const P=PET;funKill();clearTimeout(P.itm);P.mode='rest';P.Q=[];P.c=null;P.bk=null;P.pkt=0;P.tch=Date.now()-60000;P.srf=petNav();petFix(true);P.x=petHomeX();P.y=P.srf.y-P.R;(0,eval)(a);const v=petBored();P.Q=[];P.c=null;(0,eval)(b);P.bk=null;P.pkt=0;return v}", [js, un])
    ok("M 화면을 1분 비우면 밟으러 감", tryit("0") is True); ok("M 방금 만졌으면 안 감", tryit("PET.tch=Date.now()-5000") is False); ok("M 방금 밟았으면 안 감", tryit("PET.pkt=Date.now()-9000") is False)
    ok("M 종목 화면을 읽는 중엔 안 감", tryit("pushTp(tpOf('run').id)", "popTp()") is False); p.wait_for_timeout(500); ok("M 운동하는 중엔 안 감", tryit("window.__lv=S.live;S.live={}", "S.live=__lv") is False)
    J("go('cal')"); p.wait_for_timeout(300); mx = J("document.documentElement.scrollHeight-innerHeight")
    if mx > 40: J("scrollTo(0,40)"); p.wait_for_timeout(200); ok("M 화면을 넘겨 읽는 중엔 안 감", tryit("0") is False); J("scrollTo(0,0)")
    # 고른 날짜도 그대로
    J("(()=>{closeSheet(true);go('cal');CALD='2026-12-29';render();const P=PET;clearTimeout(P.itm);P.tch=Date.now();P.mode='rest';P.Q=[];P.c=null;petPress(document.querySelector('#v-cal [data-calv=\"y\"]'))})()"); p.wait_for_timeout(700); a = J("CALV"); J("(()=>{const K=PET.bk;petPress(document.querySelector(K.q),K.f,1)})()"); p.wait_for_timeout(1100); ok("M 달력을 되돌려도 골라 둔 날짜는 그대로", [a, J("CALV"), J("CALD")] == ["y", "m", "2026-12-29"], [a, J("CALV"), J("CALD")])
    # 되돌릴 때 3분 멈춤이 미뤄지지 않음
    J("PET.seen=12345;PET.tch=Date.now();petPress(document.querySelector('#nav [data-v=\"today\"]'))"); ok("M 스스로 밟은 것은 '만진 것'으로 안 침(3분 뒤엔 쉰다)", J("PET.seen") == 12345 and J("TAB") == "today", J("PET.seen"))
    ok("M 걷는 그림과 뛰는 그림이 다름 · 발밑을 보는 그림", J("(()=>{const a=CT.walk(0,1.57),b=CT.run(0,3.14);return b.bx-b.dx>a.bx-a.dx+.25&&CT.peek().hy>CT.stand(0).hy+.2})()"))
    ok("M 오류 없음", er == [], er[:3]); cx.close()


def pet1150(pg, ctx):
    """11.5 시계 친구의 몸: 화면이 바뀌면 바로 떨어짐 · 한 장면에 한 번만 셈 · 언제 집어도 손을 따라옴 · 기어오르기 · 유리 방울 · 자주 하는 운동"""
    runs = [("2026-12-15", 3.62, 33.9, 148, 4), ("2026-12-17", 4.25, 40.3833, 155, 3), ("2026-12-19", 4.05, 30.15, 167, 5), ("2026-12-21", 4.41, 41.0167, 151, 4), ("2026-12-22", 1.64, 14.7333, 161, 5)]
    S0 = cstore(runs, extra={"mhr": 198, "rhr": 60}); S0["prof"]["d"] = "2026-12-01"
    S0["rt"] = copy.deepcopy(BASE_RT) + [{"id": "rn", "n": "운동(러닝)", "t": 1110, "t2": 1170, "on": True, "days": []}]
    S0["ev"] = {"g1": {"t": "시험", "d": "2027-11-18", "ad": True, "c": 2, "link": True, "at": "2026-12-01", "rep": {"f": "n"}}, "g2": {"t": "발표연습", "d": "2026-12-26", "ad": True, "c": 4, "link": True, "at": "2026-12-01", "rep": {"f": "n"}}, "e1": {"t": "치과", "d": "2026-12-23", "ad": False, "a": 1260, "c": 4, "rep": {"f": "n"}}}
    S0["ck"] = [{"id": f"k{i}", "t": f"할 일 {i}", "d": "2026-12-31", "memo": "", "at": "x"} for i in range(9)]
    X = {"sys7-bg": "space", "sys7-help": '{"hi":1}', "sys7-pet": "2026-12-23", "sys7-lastbackup": "2026-12-20"}
    dt = at(2026, 12, 23, 17, 0)
    cx = ctx.browser.new_context(viewport={"width": 402, "height": 874}, timezone_id="Asia/Seoul", locale="ko-KR", service_workers="block", has_touch=True, is_mobile=True); p = cx.new_page(); er = []
    p.on("pageerror", lambda e: er.append(str(e))); p.goto(U); cd = cx.new_cdp_session(p); J = p.evaluate
    def touch(k, x=0, y=0):
        cd.send("Input.dispatchTouchEvent", {"type": k, "touchPoints": [] if k in ("touchEnd", "touchCancel") else [{"x": x, "y": y}]})
    def quiet():
        J("clearTimeout(PET.itm);clearTimeout(HLT);PET.seen=0;HLN=0")
    boot(p, dt, S0, X); p.wait_for_timeout(700); quiet()
    J("petUp=()=>null;petExplore=()=>false")  # 여기서는 몸의 기본만 본다. 로프 · 풍선 · 손님은 pet1170에서
    CY = "(()=>{const r=PET.el.lastChild.getBoundingClientRect();return[r.left+23,r.top+23]})()"
    REC = "f0=>{window.__T=[];const t0=performance.now(),f=()=>{const r=PET.el.getBoundingClientRect();__T.push([Math.round(performance.now()-t0),+(r.top+PET.B/2).toFixed(1),PET.mode,PET.c&&PET.c.k,Math.round(r.left+PET.B/2)]);if(performance.now()-t0<1500)requestAnimationFrame(f)};(0,eval)(f0);f()}"
    J("()=>{window.__c={};const l=petLoop;petLoop=n=>{__c[n]=(__c[n]||0)+1;l(n)}}")
    def onto(sel, then):
        J("([q,th])=>{clearTimeout(PET.itm);const s=petSurf().find(s=>s.el.matches(q));petRun([{k:'hop',s:petAt(s),x:200,h:30}].concat(th))}", [sel, then]); p.wait_for_function("PET.srf&&PET.srf.id==='c'&&PET.mode==='rest'&&PET.c&&PET.c.k!=='hop'", timeout=5000)
    # 내려앉아 어지러워하는 중에 탭을 바꾸면
    for tab in ("cal", "rec"):
        J("closeSheet(true);go('today')"); p.wait_for_function("PET.mode==='rest'&&!PET.c&&!PET.Q.length", timeout=6000); quiet(); onto(".nowc", [{"k": "pose", "p": "dizzy", "ms": 1500}, {"k": "pose", "p": "look", "ms": 700}])
        y0 = J(CY)[1]; J(REC, f"go('{tab}')"); p.wait_for_timeout(1650); T = J("__T"); go_ = next((r[0] for r in T if r[1] > y0 + 2), None); jump = max(abs(a[1] - b[1]) for a, b in zip(T, T[1:]))
        ok(f"L 카드 위에서 무엇을 하던 중이든 {tab} 탭으로 옮기면 바로 떨어짐(0.12초 안)", go_ is not None and go_ < 120 and T[0][2] == "fly", [y0, go_, T[:3]])
        f = J("({m:PET.mode,ok:PET.srf&&PET.srf.el.isConnected&&!PET.srf.el.closest('[hidden]'),d:Math.abs(PET.srf.el.getBoundingClientRect().top+(PET.srf.o||0)-(PET.el.getBoundingClientRect().top+PET.B/2+PET.R))})"); ok(f"L 새 화면({tab})의 디딜 곳에 발이 닿음", f["ok"] and (f["m"] == "fly" or f["d"] < 3), f)
    # 화면을 넘겨 본 채로 카드에 앉아 있다가 탭을 바꿔도 덜컥 튀지 않음
    J("go('today')"); p.wait_for_function("PET.mode==='rest'&&!PET.c&&!PET.Q.length", timeout=6000); quiet(); mx = J("document.documentElement.scrollHeight-innerHeight")
    if mx > 30:
        J("scrollTo(0,60)"); p.wait_for_timeout(200); onto(".nowc", [{"k": "pose", "p": "sit", "ms": 3000}]); y0 = J(CY)[1]; J(REC, "go('rec')"); p.wait_for_timeout(500); T = J("__T"); ok("L 넘겨 본 화면에서 탭을 바꿔도 있던 자리에서 떨어지기 시작(튀지 않음)", abs(T[0][1] - y0) < 3 and abs(T[1][1] - y0) < 8, [y0, T[:4]])
    # 뛰어오르는 중 · 떨어지는 중에 바뀌면
    J("go('today')"); p.wait_for_function("PET.mode==='rest'&&!PET.c&&!PET.Q.length", timeout=6000); quiet(); J("(()=>{const s=petSurf().find(s=>s.el.matches('.nowc'));petRun([{k:'hop',s:petAt(s),x:200,h:60},{k:'pose',p:'sit',ms:2000}])})()"); p.wait_for_function("PET.c&&PET.c.k==='hop'&&PET.c.go", timeout=3000); J("go('cal')"); p.wait_for_timeout(60); v = J("PET.mode"); p.wait_for_function("PET.mode==='rest'", timeout=6000); ok("L 뛰어오르는 중에 그 카드가 없어지면 그대로 떨어짐", v == "fly" and J("PET.srf.el.isConnected&&!PET.srf.el.closest('[hidden]')"), v)
    J("go('today')"); p.wait_for_function("PET.mode==='rest'&&!PET.c&&!PET.Q.length", timeout=6000); quiet(); J("petDrop(0,120)"); p.wait_for_timeout(40); J("go('rec')"); L = J("PET.L.map(s=>s.id==='nav'||!s.el.closest('[hidden]'))"); p.wait_for_function("PET.mode==='rest'", timeout=6000); ok("L 떨어지는 중에 탭을 바꾸면 디딜 곳도 새 화면 것", all(L) and J("PET.srf.id==='nav'||!PET.srf.el.closest('[hidden]')"), L)
    ok("L 한 장면에 한 번만 셈함(줄이 겹치지 않음)", J("Math.max(...Object.values(__c))") == 1, J("Object.values(__c).filter(x=>x>1).length"))
    # 내려앉아 할 일을 하는 때마다 다시 집기
    bad = []; J("()=>document.addEventListener('touchstart',v=>{const r=PET.el.lastChild.getBoundingClientRect(),t=v.touches[0];window.__in=t.clientX>=r.left&&t.clientX<=r.right&&t.clientY>=r.top&&t.clientY<=r.bottom},{capture:true,passive:true})")
    for i in range(14):
        for _ in range(6):
            J("clearTimeout(PET.itm)"); q = J(CY); sx = 1 if q[0] > 200 else -1; sy = 1 if q[1] > 340 else -1; touch("touchStart", *q)
            if J("window.__in"): break
            touch("touchCancel"); p.wait_for_timeout(120)
        for k in range(1, 8): touch("touchMove", q[0] - k * 12 * sx, q[1] - k * 20 * sy); p.wait_for_timeout(14)
        p.wait_for_timeout(150); v = J(CY); d = ((v[0] - q[0] + 84 * sx) ** 2 + (v[1] - q[1] + 140 * sy) ** 2) ** .5
        if J("PET.mode") != "held" or d > 34: bad.append([i, v, round(d)])
        touch("touchEnd"); p.wait_for_timeout(260 + i * 110)
    ok("L 언제 다시 집어도 손가락을 따라옴(14번)", not bad and J("isFinite(PET.x+PET.y)"), bad[:3]); ok("L 그동안에도 한 장면에 한 번", J("Math.max(...Object.values(__c))") == 1)
    J("petPick(200,300);petStep(.008);petStep(0)"); ok("L 같은 시각의 장면이 두 번 와도 셈이 안 깨짐", J("isFinite(PET.x+PET.y+PET.hold.a+PET.K.hx)&&PET.mode==='held'")); J("PET.hold.tx=NaN;petKick()"); p.wait_for_timeout(300); ok("L 셈이 깨져도 제자리에서 다시 시작", J("isFinite(PET.x+PET.y)&&PET.mode==='rest'"), J("[PET.x,PET.mode]"))
    # 맨 위까지 기어오르기
    for tab in ("today", "cal", "rec"):
        J("v=>{closeSheet(true);go(v)}", tab); p.wait_for_function("PET.mode==='rest'&&!PET.c&&!PET.Q.length", timeout=8000); quiet(); J("PET.srf=petNav();petFix(true);PET.x=petHomeX();PET.y=PET.srf.y-PET.R;petCalm()"); J("window.__k=[];window.__m=1e9;(()=>{const st=petStep;window.__st=st;petStep=d=>{st(d);const k=PET.mode+'/'+(PET.c?PET.c.k+(PET.c.go||''):'')+'/'+PET.pose;if(__k[__k.length-1]!==k)__k.push(k);const y=PET.y-(PET.fix?0:scrollY-PET.oy);if(y<__m)__m=y}})()"); top = J("(()=>{const C=petCards();return[C.length,C[C.length-1].y]})()"); r = J("petClimb()")
        p.wait_for_function("PET.mode==='rest'&&!PET.c&&!PET.Q.length", timeout=60000); K_ = J("__k"); m = J("__m"); J("petStep=__st"); y = J("petHere().y")
        ok(f"L 기어오르기({tab}): 카드 끝에 매달렸다가 올라서며 맨 위 디딜 곳까지", r and top[0] >= 1 and abs(y - top[1]) < 3 and m < top[1] - 20 and (tab != "cal" or any("climb2/hang" in k for k in K_)), [top, y, m, K_[:14]])
    # 혼자 돌아다니기: 빠르게 6분을 돌려 본다
    SIM = """([tab,mode])=>{closeSheet(true);go(tab);const P=PET;cancelAnimationFrame(P.raf);P.raf=-1;clearTimeout(P.itm);clearTimeout(HLT);const dz=petDoze;petDoze=()=>{};P.nh=0;P.nr=9;const h=1/120,N=Math.round(360/h),R=P.R,bad=[],vis={},st={mv:0,n:0,slip:0,plays:0,far:0};let T=0,idle=0,nx=0,hole=0,px=P.x,fly=0;const push=(k,x)=>{if(bad.length<8)bad.push([k,+T.toFixed(2),x])};
      for(let i=0;i<N;i++){T+=h;if(mode==='tabs'&&i%444===443)go(['today','cal','rec'][Math.floor(Math.random()*3)]);if(mode==='scroll'&&i%130===129){scrollTo(0,Math.random()*500);petGround()}if(mode==='tap'&&i%350===349)petCome(20+Math.random()*360,80+Math.random()*700);petStep(h);st.n++;st.far+=Math.abs(P.x-px);px=P.x;
       if(!isFinite(P.x+P.y+P.q+P.r)){push('깨짐',P.mode);break}const y=P.y-(P.fix?0:scrollY-P.oy),c=P.c;if(P.x<R*.6||P.x>innerWidth-R*.6||y<-R*3||y>innerHeight+R*2.2)push('화면 밖',[P.x,y,c&&c.k,P.mode]);if(P.mode==='fly'){fly+=h;if(fly>6){push('오래 떠 있음',[P.x,P.y]);fly=0}if(P.hole&&!hole)st.slip++;hole=P.hole}else fly=0;
       if(P.mode==='rest'&&P.srf&&!(c&&(petAir(c)||c.b!=null||c.k==='pose'&&c.p==='warn'||c.k==='roll'&&c.th))){const e=P.srf.el,t=e.isConnected&&!e.closest('[hidden]')?e.getBoundingClientRect().top+(P.srf.o||0):NaN;if(!(Math.abs(y+R-t)<3.2))push('발이 안 닿음',[+(y+R-t).toFixed(1),P.srf.el.className||P.srf.el.id,c&&c.k,P.pose])}
       if(P.mode==='rest'&&!c&&!P.Q.length){idle+=h;if(!nx)nx=.5+Math.random()*1.9;if(idle>nx){idle=nx=0;const a=P.srf.dial?'dial':P.srf.id==='nav'?'nav':P.srf.el.id||P.srf.el.className;vis[a]=(vis[a]||0)+1;st.plays++;P.seen=Date.now();petPlay()}}else st.mv++}
      petDoze=dz;P.raf=0;P.seen=0;petKick();scrollTo(0,0);return{bad,vis,st}}"""
    for tab, mode in (("today", ""), ("cal", ""), ("rec", ""), ("today", "tabs"), ("cal", "scroll"), ("today", "tap")):
        r = J(SIM, [tab, mode]); s_ = r["st"]; ok(f"L 혼자 돌아다니기 6분({tab}{' · ' + {'tabs': '탭 바꾸며', 'scroll': '넘기며', 'tap': '톡톡 부르며'}[mode] if mode else ''}): 늘 디딜 곳을 밟고 · 화면을 안 벗어나고 · 굳지 않음", r["bad"] == [], r["bad"][:3])
        if not mode: ok(f"L 돌아다님 · 두 곳 넘게 다님({tab})", len(r["vis"]) >= 2 and 2400 < s_["far"] < 12000, [s_, r["vis"]])
    ok("L 가끔 막대 끝에서 헛디뎌 떨어졌다가 위에서 다시 떨어짐", J("(()=>{const P=PET;go('today');P.L=null;P.mode='rest';P.Q=[];P.c=null;P.srf=petNav();petFix(true);P.x=petHomeX();P.y=P.srf.y-P.R;petSlip();let lo=0,hi=0,n=0;while(n++<1200){petStep(1/120);if(P.y>innerHeight+P.R)lo=1;if(lo&&P.y<0)hi=1;if(hi&&P.mode==='rest'&&!P.c)break}return[lo,hi,n<1200]})()") == [1, 1, True])
    # 빈 곳을 톡 치면 달려옴 · 단추 위를 지나는 중에 눌리면 그 단추가 눌림
    J("go('today');scrollTo(0,0)"); p.wait_for_function("PET.mode==='rest'&&!PET.c&&!PET.Q.length", timeout=9000); quiet(); J("PET.srf=petNav();petFix(true);PET.x=petHomeX();PET.y=PET.srf.y-PET.R;petCalm()"); p.wait_for_timeout(300); q = J("(()=>{const r=$('#nowc').getBoundingClientRect();return[70,r.top-34]})()"); touch("touchStart", *q); p.wait_for_timeout(50); touch("touchEnd"); p.wait_for_function("PET.srf&&PET.srf.el.id==='nowc'&&PET.mode==='rest'&&PET.pose==='sniff'", timeout=9000); ok("L 빈 곳을 톡 치면 그 아래 카드로 와서 킁킁거림", abs(J("PET.x") - 70) < 12, J("PET.x")); quiet()
    J("closeSheet(true);go('rec')"); p.wait_for_function("PET.mode==='rest'&&!PET.c&&!PET.Q.length", timeout=9000); quiet(); b = J("(()=>{const r=$('.tpt').getBoundingClientRect();PET.srf=petNav();petFix(true);PET.x=r.left+60;PET.y=r.top+40;petRun([{k:'wait',ms:4000}]);petPut();return[r.left+60,r.top+40]})()"); touch("touchStart", *b); p.wait_for_timeout(40); touch("touchEnd"); p.wait_for_timeout(500); ok("L 지나가던 친구를 눌러도 밑의 단추가 눌림(길을 막지 않음)", J("SUB") is not None and J("SHEET.length") == 0, J("[SUB,SHEET.length]")); J("popTp()"); p.wait_for_timeout(300)
    # 유리 방울이 발밑에서
    J("window.__pp=petPlay;petPlay=()=>{};PET.srf=petNav();petFix(true);PET.x=petHomeX();PET.y=PET.srf.y-PET.R;PET.Q=[];PET.c=null;PET.mode='rest';petCalm()")
    J("go('today')"); p.wait_for_function("PET.mode==='rest'&&!PET.c&&!PET.Q.length", timeout=8000); quiet(); J("dropInit()"); p.wait_for_function("DR.ok", timeout=9000); p.wait_for_timeout(400); J("PET.x=petHomeX();petCalm()"); p.wait_for_timeout(300); quiet()
    b = J("(()=>{const B=[...document.querySelectorAll('#nav .in>button')].map(x=>x.getBoundingClientRect());return[B.map(r=>r.left+r.width/2),B[0].top+B[0].height/2]})()"); J("window.__h=0;window.__lf=0;(()=>{const f=()=>{const r=PET.el.getBoundingClientRect();__h=Math.max(__h,petNav().y-(r.top+PET.B/2)-PET.R);__lf=Math.max(__lf,PET.lf||0);window.__hf=requestAnimationFrame(f)};f()})()")
    touch("touchStart", b[0][2], b[1]); p.wait_for_timeout(500); p.wait_for_function("PET.mode==='rest'", timeout=5000); p.wait_for_timeout(300); h1 = J("[__h,__lf]"); ok("L 밟고 있는 탭을 누르면 방울이 떠오르며 통 튕겨 오름 · 내려선 뒤엔 방울 위에 섬", 12 < h1[0] < 90 and h1[1] > 1.5 and J("PET.mode") == "rest", h1)
    J("__h=0"); touch("touchMove", b[0][0], b[1]); p.wait_for_timeout(700); touch("touchMove", b[0][2], b[1]); p.wait_for_timeout(260); h2 = J("__h"); p.wait_for_timeout(900); touch("touchEnd"); p.wait_for_timeout(900); ok("L 방울이 갔다가 빠르게 돌아오며 발밑을 지나가면 다시 넘어감", h2 > 14, h2); J("cancelAnimationFrame(__hf)"); p.wait_for_timeout(600)
    ok("L 다 놓으면 막대 윗변에 발이 닿음", J("PET.mode==='rest'&&!PET.lf&&Math.abs(petNav().y-(PET.el.getBoundingClientRect().top+PET.B/2)-PET.R)<1"), J("[PET.mode,PET.lf]"))
    J("petPlay=__pp;PET.tch=Date.now()")
    # 하는 짓
    ok("L 자주 하는 운동을 따라 함: 러닝은 뛰기 · 무게는 역기 · 맨몸은 팔굽혀펴기", J("[petSport(tpOf('run')),petSport({k:'bench',m:['kg','reps','sets']}),petSport({k:'pu',m:['reps','sets']})]") == ["jog", "lift", "pushup"])
    v = J("(()=>{const w=(k,x)=>PSCN.find(s=>s[0]===k)[2](Object.assign({cat:'',tab:'cal',m:1000,fv:{}},x));return[w('curl',{tab:'rec'}),w('curl',{}),w('curl',{fv:{lift:1}}),w('curl',{cat:'focus'}),w('curl',{cat:'gym'})]})()"); ok("L 운동 장면은 운동 탭에서, 자주 하는 운동일수록, 운동 시간일수록 더 자주 · 집중하는 시간엔 드물게", v[0] > v[1] and v[2] > v[1] and v[3] < v[1] and v[4] > v[0], v)
    p.clock.set_fixed_time(at(2026, 12, 23, 18, 28)); J("render()"); ok("L 러닝 루틴 12분 전이면 어느 탭에서든 몸을 풂", J("petSoon()&&petSoon().k==='run'")); p.clock.set_fixed_time(at(2026, 12, 23, 18, 5)); ok("L 35분 전이면 아직", J("petSoon()") is None)
    # 돌아다니는 중에 할 말이 생기면 하던 것을 그만두고 쪽지부터
    for k in ("climb", "roll"):
        J("go('today')"); p.wait_for_function("PET.mode==='rest'&&!PET.c&&!PET.Q.length", timeout=9000); quiet(); J("k=>{PET.srf=petNav();petFix(true);PET.x=petHomeX();PET.y=PET.srf.y-PET.R;if(k==='climb')petClimb();else petRun([{k:'roll',x:PET.srf.x0,v:petPace()}].concat(petStop(PET.srf)))}", k); p.wait_for_function("k=>PET.c&&PET.c.k===k&&(k!=='climb'||PET.c.go===1)", arg=k, timeout=20000)
        J("(()=>{window.__hi=helpItems;helpItems=()=>[{id:'zz:'+Math.random(),who:'k',pr:-1,h:'시험 쪽지',b:[['네',()=>{}]]}];HLAT=0;HLN=0;helpTick()})()"); p.wait_for_function("PET.nt&&PET.nt.m==='rest'&&PET.srf.id==='note'", timeout=12000); v = J("(()=>{const r=PET.el.getBoundingClientRect(),n=$('#pnt').getBoundingClientRect();return[$('#pnt').innerText.includes('시험 쪽지'),+(r.top+PET.B/2+PET.R-n.top).toFixed(1)]})()"); ok(f"L 돌아다니는 중({k})에 할 말이 생기면 쪽지를 끌고 와 그 위에 섬", v[0] and abs(v[1]) < 3, v); J("helpItems=__hi;petNoteOut()"); p.wait_for_function("!PET.nt&&PET.mode==='rest'&&!PET.c", timeout=9000); quiet()
    # 제자리에서 달리지 않음(끝자리에서 벽에 막힌 것처럼 보인다): 러닝 루틴 15분 전에 6분
    p.clock.set_fixed_time(at(2026, 12, 23, 18, 25)); r = J("""()=>{closeSheet(true);go('today');const P=PET;cancelAnimationFrame(P.raf);P.raf=-1;clearTimeout(P.itm);clearTimeout(HLT);const dz=petDoze;petDoze=()=>{};const h=1/120,bad=[];let rx=null,rt=0,idle=0,laps=0,lc=null;for(let i=0;i<360/h;i++){petStep(h);if(P.c!==lc){lc=P.c;if(lc&&lc.k==='roll'&&lc.v>PWX)laps++}if((P.pose==='run'||P.pose==='walk'||P.pose==='pull'||P.pose==='jog')&&P.mode==='rest'&&!(P.c&&/^(far|orbit)$/.test(P.c.k))){rx=rx==null?P.x:rx;rt+=h;if(Math.abs(P.x-rx)>6){rx=P.x;rt=0}else if(rt>.45){bad.push([P.pose,P.x]);rt=0}}else{rx=null;rt=0}if(P.mode==='rest'&&!P.c&&!P.Q.length){idle+=h;if(idle>.4){idle=0;P.seen=Date.now();petPlay()}}}petDoze=dz;P.raf=0;P.seen=0;petKick();return[bad.length,laps]}"""); p.clock.set_fixed_time(dt); ok("L 러닝 몸 풀기는 진짜로 왔다 갔다 달림 · 제자리에서 달리는 일은 없음", r[0] == 0 and r[1] >= 1, r)
    # 창이 열리면 하던 짓을 그만두고 올라탐 · 닫으면 막대로
    p.clock.set_fixed_time(dt); J("go('today');PET.Q=[];if(!petAir(PET.c))PET.c=null"); p.wait_for_function("PET.mode==='rest'&&!PET.c&&!PET.Q.length", timeout=20000); quiet(); J("PET.srf=petNav();petFix(true);PET.x=petHomeX();PET.y=PET.srf.y-PET.R;PET.Q=[];PET.c=null;petClimb()"); p.wait_for_function("PET.c&&PET.c.k==='climb'&&PET.c.go===2", timeout=20000); J("openSheet('set')"); p.wait_for_timeout(900); a = J("[!!PET.in,PET.mode,!!PET.host]"); J("closeSheet()"); p.wait_for_timeout(1000); ok("L 기어오르는 중에 창을 열어도 창 끝에 올라타고, 닫으면 막대로", a == [True, "rest", True] and J("PET.mode==='rest'&&PET.srf.id==='nav'&&!PET.in"), [a, J("[PET.mode,PET.srf&&PET.srf.id]")])
    # 켠 뒤에 아래 여백이 뒤늦게 잡혀 막대가 올라가도 파묻히지 않음(아이폰)
    def inset(t_, b_): cd.send("Emulation.setSafeAreaInsetsOverride", {"insets": {"top": t_, "topMax": t_, "bottom": b_, "bottomMax": b_}})
    inset(0, 0); J("closeSheet(true);go('today')"); p.wait_for_function("PET.mode==='rest'&&!PET.c&&!PET.Q.length", timeout=8000); quiet()
    for busy in ("petRun([{k:'pose',p:'perk',ms:3000}])", "petCalm()"):
        J("PET.srf=petNav();petFix(true);PET.x=petHomeX();PET.y=PET.srf.y-PET.R;PET.Q=[];PET.c=null;" + busy); p.wait_for_timeout(250); g0 = J("(()=>{const r=PET.el.getBoundingClientRect(),n=$('#nav').getBoundingClientRect();return[+(r.top+PET.B/2+PET.R-n.top).toFixed(1),n.top]})()"); inset(59, 34); p.wait_for_timeout(700); g1 = J("(()=>{const r=PET.el.getBoundingClientRect(),n=$('#nav').getBoundingClientRect();return[+(r.top+PET.B/2+PET.R-n.top).toFixed(1),n.top]})()"); inset(0, 0); p.wait_for_timeout(500)
        ok(f"L 막대가 뒤늦게 34 올라가도 발이 막대 윗변에({'무엇을 하는 중' if 'perk' in busy else '쉬는 중'})", abs(g0[0]) < 1 and g0[1] - g1[1] > 30 and abs(g1[0]) < 1.5, [g0, g1])
    ok("L 오류 없음", er == [], er[:3]); cx.close()


def pet1140(pg, ctx):
    """11.4 화면에 사는 시계 친구 · 거드는 일 여덟 · 한 줄로 적고 묻기 · 그날만 바꾼 루틴"""
    runs = [("2026-12-15", 3.62, 33.9, 148, 4), ("2026-12-16", 3.45, 33.1, 146, 3), ("2026-12-17", 4.25, 40.3833, 155, 3), ("2026-12-19", 4.05, 30.15, 167, 5), ("2026-12-21", 4.41, 41.0167, 151, 4), ("2026-12-22", 1.64, 14.7333, 161, 5)]
    S0 = cstore(runs, extra={"mhr": 198, "rhr": 60}); S0["prof"]["d"] = "2026-12-01"
    S0["rt"] = copy.deepcopy(BASE_RT) + [{"id": "gym", "n": "운동(근력)", "t": 680, "t2": 725, "on": True, "days": []}, {"id": "rn", "n": "운동(러닝)", "t": 1110, "t2": 1170, "on": True, "days": []}]
    S0["ev"] = {"g1": {"t": "시험", "d": "2027-11-18", "ad": True, "c": 2, "link": True, "at": "2026-12-01", "rep": {"f": "n"}}, "e1": {"t": "치과", "d": "2026-12-24", "ad": False, "a": 660, "c": 4, "loc": "시청역", "rep": {"f": "n"}}}
    S0["rate"] = {"2026-12-22": {"g1": 1}}
    S0["ck"] = [{"id": "k1", "t": "과제 제출", "d": "2026-12-23", "memo": "", "at": "x"}]
    X = {"sys7-bg": "space", "sys7-help": '{"hi":1}', "sys7-pet": "2026-12-23", "sys7-lastbackup": "2026-12-20"}
    dt = at(2026, 12, 23, 20, 20)
    cx = ctx.browser.new_context(viewport={"width": 402, "height": 874}, timezone_id="Asia/Seoul", locale="ko-KR", service_workers="block", has_touch=True, is_mobile=True); p = cx.new_page(); er = []
    p.on("pageerror", lambda e: er.append(str(e))); p.goto(U); cd = cx.new_cdp_session(p)
    J = p.evaluate
    P0 = lambda **k: J("(()=>{const P=PET,b=P.el.getBoundingClientRect(),n=$('#nav').getBoundingClientRect();return{m:P.mode,p:P.pose,foot:+(b.top+b.height/2+P.R-n.top).toFixed(1),x:Math.round(b.left+b.width/2),raf:P.raf,say:P.say&&P.say.id,nt:!!P.nt,col:P.col,pend:P.pend&&P.pend.id,srf:P.srf&&P.srf.id,vis:P.el.offsetWidth>0&&getComputedStyle(P.el).visibility==='visible'}})()")
    def quiet():
        """더 돌아다니지 않게 하고, 돌아다니던 중이었으면 막대 위 제자리에 세운다"""
        J("(()=>{const P=PET;clearTimeout(P.itm);clearTimeout(HLT);P.seen=0;HLN=0;if(P.mode==='off'||P.mode==='held'||P.in||P.say||P.nt||P.vw||P.rs!=null||GS)return;if(P.mode==='fly'||P.c||P.Q.length||P.srf&&P.srf.id==='c'){P.after=null;P.hole=0;P.Q=[];P.c=null;P.mode='rest';P.srf=petNav();petFix(true);P.x=petHomeX();P.y=P.srf.y-P.R;P.r=P.vr=P.vx=P.vy=0;P.q=1;P.vq=0;petCalm()}})()")
    def touch(k, x=0, y=0):
        cd.send("Input.dispatchTouchEvent", {"type": k, "touchPoints": [] if k == "touchEnd" else [{"x": x, "y": y}]})
    def tap(x, y):
        touch("touchStart", x, y); p.wait_for_timeout(40); touch("touchEnd"); p.wait_for_timeout(120)
    # 처음 만난 날
    boot(p, dt, S0, {"sys7-bg": "space"}); p.wait_for_timeout(1200)
    a = P0(); ok("J 친구가 하루 처음 연 때 위에서 떨어져 막대에 내려섬", a["m"] in ("fly", "rest"), a)
    p.wait_for_timeout(4200); a = P0(); n = t(p, "#pnt")
    ok("J 처음 한 번 인사: 쪽지 '이제 여기 살아요' · 단추 둘", "이제 여기 살아요" in n and p.locator("#pnt .pb").all_inner_texts() == ["해 보기", "반가워요"], [n, a])
    J("PET.nt.el.querySelectorAll('.pb')[1].click()"); p.wait_for_timeout(2600)
    ok("J '반가워요'를 누르면 쪽지가 나가고 다시 인사하지 않음", p.locator("#pnt").is_hidden() and J("helpItems().every(x=>x.id!=='hi')"), P0())
    # 가만히 있을 때
    boot(p, dt, S0, X); p.wait_for_timeout(500); quiet(); p.wait_for_timeout(2200); a = P0()
    ok("J 가만히 있을 땐 막대 위에 발이 닿아 있음(0.5픽셀 안) · 시곗바늘 자세", a["m"] == "rest" and abs(a["foot"]) < .5 and a["p"] == "clock" and a["srf"] == "nav", a)
    ok("J 가만히 있을 땐 셈도 그림도 멈춤", a["raf"] == 0, a)
    h = J("(()=>{const q=PP.clock(),g=(x,y)=>(Math.atan2(x,-y)*180/Math.PI+360)%360;return[g(q.blx,q.bly),g(q.brx,q.bry)]})()")
    ok("J 두 팔이 시침과 분침: 8시 20분 = 250도 · 120도", abs(h[0] - 250) < .01 and abs(h[1] - 120) < .01, h)
    ok("J 고리의 색 조각 = 오늘 시계판의 지금 반나절", J("JSON.stringify(petArcs().map(x=>x.slice(0,2)))") == J("JSON.stringify(todayItems().filter(x=>x.B&&x.A<1440&&x.B>720).map(x=>[(Math.max(x.A,720)-720)/2,(Math.min(x.B,1440)-720)/2]))") and J("petArcs().length") >= 2, J("petArcs()"))
    # 급한 것부터 하나씩
    L = J("helpItems().map(x=>[x.id.split(':')[0],x.h,x.s])")
    ok("J 할 말의 차례: 운동 했는지 → 오늘까지인 할 일 → 목표 평가 → 내일 겹친 일정", [x[0] for x in L] == ["rec", "ck", "rate", "cl"], L)
    ok("J 말: '러닝 했어요?' · '과제 제출' 오늘까지 · '시험'에 가까워졌나요 · '치과'와 운동(근력)이 겹쳐요", [x[1] for x in L] == ["러닝 했어요?", "과제 제출", "오늘 한 일, '시험'에 가까워졌나요?", "내일 '치과'와 운동(근력)이 겹쳐요."] and L[0][2] == "오후 6:30 루틴" and L[1][2] == "할 일 · 오늘까지", L)
    J("HLAT=0;HLN=0;helpTick()"); p.wait_for_timeout(4600); a = P0(); b = J("(()=>{const e=$('#pnt'),r=e.getBoundingClientRect(),n=$('#nav').getBoundingClientRect(),q=PET.el.getBoundingClientRect();return{l:r.left,r:innerWidth-r.right,gap:n.top-r.bottom,foot:+(q.top+q.height/2+PET.R-r.top).toFixed(1),h:r.height}})()")
    ok("J 스스로 쪽지를 끌고 옴: 가운데 · 막대 위 7픽셀 · 친구가 쪽지 위에 섬", a["say"].startswith("rec") and abs(b["l"] - b["r"]) < .6 and abs(b["gap"] - 7) < .6 and abs(b["foot"]) < .6, [a, b])
    ok("J 짧은 말은 한 줄 높이(70 아래) · 말하는 건 노랑(코치)", b["h"] < 70 and J("PET.col") == "#FFCB52", b)
    ok("J 오늘 한 번 말한 것은 스스로 다시 꺼내지 않음", J("hlGet().sh[helpItems()[0].id]===TODAY"))
    J("clearTimeout(PET.ntm);petNoteOut()"); p.wait_for_timeout(1900); a = P0(); p.wait_for_function("!PET.nt&&PET.mode==='rest'&&!PET.c", timeout=9000); a = P0(); ok("J 답하지 않으면 쪽지가 나가고, 손을 드는 대신 접은 쪽지를 물고 있음", not a["nt"] and a["p"] == "clock" and J("petMemo()") and abs(a["foot"]) < .5, a)
    b = J("(()=>{const r=PET.el.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})()"); quiet(); tap(*b); p.wait_for_timeout(1500)
    ok("J 톡 치면 남은 말을 다시 함", P0()["say"] and "러닝 했어요?" in t(p, "#pnt"), P0())
    # 1 바로 적기
    J("$('#pnt .pb').click()"); p.wait_for_timeout(700); a = P0()
    ok("J 1 '적기'를 누르면 러닝 기록 창 · 쪽지는 나감 · 친구는 창에 올라탐", J("sTop()") == "xr:run|new|2026-12-23" and J("PET.in&&!!PET.host") and p.locator("#shp > #pet").count() == 1, [J("sTop()"), a])
    # 5 이상한 숫자
    p.fill("#xrmn", "32"); p.fill('#xrf [data-xm="km"]', "50"); p.wait_for_timeout(950); o = t(p, "#xodd")
    ok("J 5 평소의 12배 거리: 그 칸 바로 아래에서 알려 주고 5로 고칠 값을 내밈", "거리 50km, 평소의 1" in o and "5로" in o and J("$('#xodd').previousElementSibling.querySelector('[data-xm=km]')!==null"), o)
    p.focus("#xrmn"); p.wait_for_timeout(350); p.focus('#xrf [data-xm="km"]'); p.wait_for_timeout(800); n0 = len(st(p)["xl"]["run"]); J("$('#xrsave').click()"); p.wait_for_timeout(400)
    ok("J 5 알림을 본 뒤 다른 칸을 만지고 저장해도 막히지 않음(마지막으로 한 번만 되물음)", "이 기록이 맞나요" in t(p, "#modal") and len(st(p)["xl"]["run"]) == n0, t(p, "#modal")[:80]); J("$('#mno')&&$('#mno').click()"); p.wait_for_timeout(350)
    J("$('#oddfix').click()"); p.wait_for_timeout(250); ok("J 5 고칠 값을 누르면 칸이 바뀌고 알림이 사라짐", p.input_value('#xrf [data-xm="km"]') == "5" and p.locator("#xodd").count() == 0, p.input_value('#xrf [data-xm="km"]'))
    p.fill('#xrf [data-xm="hr"]', "15.8"); J("$('#xrsave').click()"); p.wait_for_timeout(200); o = t(p, "#xodd")
    ok("J 5 바로 저장을 눌러도 한 번 멈춰 보여 줌: 심박 15.8 → 158", J("sTop()").startswith("xr:run") and "평균 심박 15.8, 맞아요?" in o and "158로" in o, o)
    J("$('#oddfix').click()"); p.wait_for_timeout(200); J("$('#xrsave').click()"); p.wait_for_function("PET.nt&&PET.nt.m==='rest'&&PET.say&&PET.say.id.startsWith('talk')&&!PET.c&&!PET.Q.length", timeout=8000); p.wait_for_timeout(300); a = P0(); e = st(p)["xl"]["run"][-1]
    ok("J 저장됨: 5km · 32분 · 158", e["d"] == "2026-12-23" and e["v"]["km"] == 5 and e["v"]["min"] == 32 and e["v"]["hr"] == 158, e)
    # 6 빠뜨린 체감
    ok("J 6 남긴 뒤 해설가(민트) 쪽지: 신기록 · 빠뜨린 체감 여섯 단추 · 아래 알림 띠는 없음", a["col"] == "#6FEFC9" and "5km, 가장 먼 거리 신기록!" in t(p, "#pnt") and p.locator("#pnt .pfl .pb").count() == 6 and p.locator("#toasts .ttoast").count() == 0, [a, t(p, "#pnt")])
    J("$$('#pnt .pfl .pb')[2].click()"); p.wait_for_timeout(300); e = st(p)["xl"]["run"][-1]; ok("J 6 누르면 그 기록에 체감이 적힘 · 쪽지에서 단추가 사라짐", e.get("fl") == 3 and p.locator("#pnt .pfl").count() == 0, e)
    ok("J 1 적었으니 더 묻지 않음", J("helpItems().every(x=>!x.id.startsWith('rec'))"))
    J("clearTimeout(PET.ntm);petNoteOut()"); p.wait_for_timeout(2400); a = P0(); ok("J 말이 끝나면 노랑(지금)으로 돌아옴", a["col"] == "#FFCB52" and not a["nt"], a)
    # 심박을 빠뜨리면
    quiet(); J("(()=>{commit(s=>{s.xl.run=s.xl.run.filter(e=>e.d!==TODAY)});openSheet('xr:run|new');$('#xrmn').value=30;$('#xrf [data-xm=km]').value=4;document.querySelector('#xrf [data-xfl=\"3\"]').click();$('#xrsave').click()})()"); p.wait_for_function("PET.nt&&PET.nt.m==='rest'&&PET.say&&PET.say.id.startsWith('talk')&&!PET.c&&!PET.Q.length", timeout=8000); p.wait_for_timeout(300)
    ok("J 6 늘 적던 심박이 비면 '심박 적기'", p.locator("#pnt .pfl").count() == 0 and p.locator("#pnt .bs .pb").all_inner_texts() == ["심박 적기"], t(p, "#pnt"))
    J("$('#pnt .bs .pb').click()"); p.wait_for_timeout(600); ok("J 6 누르면 그 기록 창의 심박 칸으로", J("document.activeElement&&document.activeElement.dataset.xm") == "hr" and J("sTop()").startswith("xr:run|") and "new" not in J("sTop()"), J("sTop()")); J("closeSheet(true)"); p.wait_for_timeout(300)
    # 3 할 일 · 목표 평가
    quiet(); J("PET.say=null;petNoteCut()"); p.wait_for_timeout(500); J("petSay(helpItems().find(x=>x.id==='ck:k1'),true)"); p.wait_for_timeout(1300)
    J("$$('#pnt .pb')[1].click()"); p.wait_for_timeout(400); ok("J 3 '내일로'를 누르면 할 일이 하루 뒤로", st(p)["ck"][0]["d"] == "2026-12-24", st(p)["ck"])
    J("commit(s=>{s.ck[0].d=TODAY})"); p.wait_for_timeout(1500); J("PET.say=null;petNoteCut()"); p.wait_for_timeout(500); J("petSay(helpItems().find(x=>x.id==='ck:k1'),true)"); p.wait_for_timeout(1300); J("$$('#pnt .pb')[0].click()"); p.wait_for_timeout(400)
    ok("J 3 '다 했어요'를 누르면 그 자리에서 끝남", bool(st(p)["ck"][0].get("done")), st(p)["ck"])
    p.wait_for_timeout(1500); J("PET.say=null;petNoteCut()"); p.wait_for_timeout(500); J("petSay(helpItems().find(x=>x.id==='rate:g1'),true)"); p.wait_for_timeout(1300)
    ok("J 3 목표 평가: 네 단추", p.locator("#pnt .pr4 .pb").count() == 4, t(p, "#pnt")); J("$('#pnt .pr4 .pb').click()"); p.wait_for_timeout(1500); r = st(p)["rate"]["2026-12-23"]["g1"]
    ok("J 3 누르면 오늘 평가가 적히고 한마디", r == J("RV[0][0]") and "가까워졌어요" in t(p, "#pnt"), [r, t(p, "#pnt")])
    # 3 밀린 백업
    J("ls.set('sys7-lastbackup','2026-12-01')"); ok("J 3 백업한 지 22일이면 알려 줌", J("helpItems().some(x=>x.id==='bk'&&x.h==='백업한 지 22일 됐어요.')"), J("helpItems().map(x=>x.h)")); ok("J 백업 점은 친구가 있으면 톱니에 안 붙음", J("render()||$$('.gear.dot').length") == 0)
    J("ls.set('sys7-lastbackup','2026-12-20')")
    # 2 겹친 일정: 그날만 옮기기
    p.wait_for_timeout(600); J("PET.say=null;petNoteCut()"); p.wait_for_timeout(500); it = J("(()=>{const x=helpItems().find(x=>x.id.startsWith('cl:'));return x&&[x.h,x.s,x.b.map(b=>b[0])]})()")
    ok("J 2 내일 치과 11시 · 근력 11시 20분: 12시로 옮길 자리를 내밈", it == ["내일 '치과'와 운동(근력)이 겹쳐요.", "오전 11:00 · 오전 11:20", ["오후 12:00로", "그대로"]], it)
    J("petSay(helpItems().find(x=>x.id.startsWith('cl:')),true)"); p.wait_for_timeout(1300); J("$('#pnt .pb').click()"); p.wait_for_timeout(500); d = st(p)["day"]
    ok("J 2 누르면 내일만 12:00–12:45 · 루틴은 그대로 · 모레는 11:20", d == {"2026-12-24": {"gym": {"t": 720, "t2": 765}}} and [r["t"] for r in st(p)["rt"] if r["id"] == "gym"] == [680] and J("[rtsOf('2026-12-24').find(r=>r.id==='gym').A,rtsOf('2026-12-25').find(r=>r.id==='gym').A]") == [720, 680], d)
    ok("J 2 옮긴 뒤엔 더 묻지 않음", J("helpItems().every(x=>!x.id.startsWith('cl:'))"))
    # 그날만 바꾸기 창
    J("closeSheet(true);openSheet('rt:gym')"); p.wait_for_timeout(400); ok("J 루틴 창에 '오늘만 바꾸기'", "오늘만 바꾸기" in t(p, "#shc")); J("[...document.querySelectorAll('#shc .btn')].find(b=>/오늘만/.test(b.textContent)).click()"); p.wait_for_timeout(400)
    p.fill("#rtdt", "13:00"); p.fill("#rtdt2", "13:40"); J("$('#rtdsave').click()"); p.wait_for_timeout(400); ok("J 오늘만 13:00", J("rtsOf(TODAY).find(r=>r.id==='gym').A") == 780 and st(p)["day"]["2026-12-23"]["gym"] == {"t": 780, "t2": 820}, st(p)["day"])
    J("openSheet('rtd:gym|'+TODAY)"); p.wait_for_timeout(300); J("$('#rtdoff').click()"); p.wait_for_timeout(400); ok("J 오늘은 쉬기: 오늘 루틴에서 빠짐", J("rtsOf(TODAY).every(r=>r.id!=='gym')") and st(p)["day"]["2026-12-23"]["gym"] == 0)
    J("openSheet('rtd:gym|'+TODAY)"); p.wait_for_timeout(300); J("$('#rtdback').click()"); p.wait_for_timeout(400); ok("J 원래대로", J("rtsOf(TODAY).find(r=>r.id==='gym').A") == 680 and "2026-12-23" not in st(p)["day"], st(p)["day"]); J("closeSheet(true)")
    q = J("(()=>{const o={rt:S.rt,day:{'2026-12-24':{gym:{t:720,t2:760},x:{t:5}},'2026-08-01':{gym:0},'2026-13-99':{gym:0},'2026-12-25':{gym:{t:'a'},rn:0},'2026-12-26':[1]}};dayFix(o);return o.day})()"); ok("J 그날 바꾼 것 다듬기: 없는 루틴 · 잘못된 날짜 · 두 달 지난 것은 버림", q == {"2026-12-24": {"gym": {"t": 720, "t2": 760}}, "2026-12-25": {"rn": 0}}, q)
    # 창에 올라타기
    p.wait_for_timeout(500); J("PET.say=null;petNoteCut()"); quiet(); J("openSheet('ask')"); p.wait_for_timeout(800); b = J("(()=>{const s=$('#shp').getBoundingClientRect(),q=PET.el.getBoundingClientRect();return[+(q.top+q.height/2+PET.R-s.top).toFixed(1),PET.vis,s.top]})()"); ok("J 창에 올라탐: 발이 창 윗변(0.6픽셀 안) · 온몸이 보임", abs(b[0]) < .6 and b[1] == 42, b)
    J("openSheet('set')"); p.wait_for_timeout(900); v1 = J("PET.vis"); J("openSheet('ask')"); p.wait_for_timeout(900); v2 = J("PET.vis"); ok("J 창이 높아지면 숨어서 내다보고, 낮아지면 다시 올라섬", v1 < 40 and v2 == 42, [v1, v2]) if v1 < 42 else ok("J 창이 바뀌어도 온몸이 보임(자리가 있을 때)", v2 == 42, [v1, v2])
    # 4 · 7 한 줄로 적고 묻기
    def ask(q, w=160):
        p.fill("#askq", q); p.wait_for_timeout(w); return [t(p, "#askr .aka b"), t(p, "#askr .aka"), p.locator("#askr .akbs .btn").all_inner_texts()]
    ok("J 4 빈 창: 남은 말 · 쓰는 보기 셋 · 묻는 보기", p.locator("#askr .akx").count() == 2 and "러닝 5킬로 32분 심박 150" in t(p, "#askr"), t(p, "#askr"))
    q = ask("러닝 6킬로 40분 10초 심박 151 적당"); ok("J 4 러닝 한 줄: 남기기 전에 보여 줌", q[0] == "오늘 러닝, 이렇게 남길까요?" and all(x in t(p, "#askr .akv") for x in ("6km", "40분 10초", "6:42/km", "151bpm")) and "체감 적당" in q[1] and q[2] == ["남기기", "고치기"], [q, t(p, "#askr .akv")])
    n0 = len(st(p)["xl"]["run"]); J("$('#askr .akbs .btn').click()"); p.wait_for_timeout(1500); e = st(p)["xl"]["run"][-1]; ok("J 4 남기기: 창이 닫히고 기록됨", len(st(p)["xl"]["run"]) == n0 + 1 and e["v"]["km"] == 6 and abs(e["v"]["min"] - 40.1667) < .01 and e["v"]["hr"] == 151 and e["fl"] == 3 and p.locator("#sheet").is_hidden(), e)
    J("PET.say=null;petNoteCut();openSheet('ask')"); p.wait_for_timeout(500); q = ask("방금 거 취소"); ok("J 4 방금 넣은 것 되돌리기", "지울까요?" in q[0] and q[2] == ["지우기"], q); J("$('#askr .akbs .btn').click()"); p.wait_for_timeout(500); ok("J 4 되돌아감", len(st(p)["xl"]["run"]) == n0)
    def put(q):
        J("closeSheet(true);PET.say=null;petNoteCut();openSheet('ask')"); p.wait_for_timeout(350); r = ask(q); J("$('#askr .akbs .btn').click()"); p.wait_for_timeout(500); return r
    put("금요일 7시 민수랑 저녁 약속"); e = [v for v in st(p)["ev"].values() if v["t"] == "민수랑 저녁 약속"]; ok("J 4 일정: 25일 오후 7시", len(e) == 1 and e[0]["d"] == "2026-12-25" and e[0]["a"] == 1140 and not e[0]["ad"], e)
    put("금요일까지 과제 내기"); e = [v for v in st(p)["ck"] if v["t"] == "과제 내기"]; ok("J 4 할 일: 25일까지", len(e) == 1 and e[0]["d"] == "2026-12-25", e)
    put("월수금 저녁 8시 영어 공부"); e = [v for v in st(p)["rt"] if v["n"] == "영어 공부"]; ok("J 4 루틴: 월 수 금 20:00", len(e) == 1 and e[0]["t"] == 1200 and sorted(e[0]["days"]) == [1, 3, 5], e)
    put("3월 15일 하프마라톤 목표"); e = [v for v in st(p)["ev"].values() if v["t"] == "하프마라톤"]; ok("J 4 목표: 2027-03-15", len(e) == 1 and e[0]["d"] == "2027-03-15" and e[0]["link"], e)
    J("closeSheet(true);openSheet('ask')"); p.wait_for_timeout(350); ask("벤치 60 10 10 8"); ok("J 4 안 담은 종목은 함께 담는다고 알려 줌", "함께 담아요" in t(p, "#askr") and "60kg × 8" in t(p, "#askr .akv"), t(p, "#askr")); J("$('#askr .akbs .btn').click()"); p.wait_for_timeout(600); s1 = st(p); b = [x for x in s1["tp"] if x.get("k") == "bench"]
    ok("J 4 벤치프레스가 담기고 세 세트가 적힘", len(b) == 1 and [(x["kg"], x["r"]) for x in s1["xl"][b[0]["id"]][0]["s"]] == [(60, 10), (60, 10), (60, 8)], b)
    J("closeSheet(true);PET.say=null;petNoteCut();openSheet('ask')"); p.wait_for_timeout(350); ask("내일 3시 치과"); ok("J 4 오전 · 오후를 안 적으면 고르게 함", p.locator("#askr .akap button").all_inner_texts() == ["오전 3:00", "오후 3:00"] and "오후 3:00" in t(p, "#askr .aka"), t(p, "#askr")); J("$('#askr .akap button').click()"); p.wait_for_timeout(200); ok("J 4 오전으로 바꾸면 말도 바뀜", "오전 3:00" in t(p, "#askr .aka"), t(p, "#askr .aka"))
    J("$$('#askr .akbs .btn')[1].click()"); p.wait_for_timeout(500); ok("J 4 고치기: 일정 창에 채워서 엶", J("sTop()").startswith("eve:new|2026-12-24") and p.input_value("#evt") == "치과" and p.input_value("#eva") == "03:00", [J("sTop()"), p.input_value("#evt")]); J("backSheet()"); p.wait_for_timeout(400); ok("J 4 뒤로 오면 쓰던 말과 답이 그대로", p.input_value("#askq") == "내일 3시 치과" and "치과" in t(p, "#askr .aka"), p.input_value("#askq"))
    A = {"이번 달 몇 번 뛰었어?": "이번 달은 러닝을 7번 했어요.", "가장 멀리 뛴 날": "가장 멀리 간 날은 12월 21일 월요일, 4.41km예요.", "가장 빨랐던 날": "가장 빨랐던 날은 12월 19일 토요일, 7:27/km예요.", "지난주 몇 킬로 뛰었어?": "지난주 러닝 거리는 모두 15.37km예요.", "치과 언제야": "치과는 내일 오전 11:00예요.", "심박당 거리가 뭐야": "심박당 거리", "80킬로 5개면 최대 무게 얼마야": "추정 최대 무게는 93.3kg이에요.", "로또 번호": "그건 몰라요.", "내일 기록 얼마나 나올까": "앞날은 점치지 않아요.", "무릎 아파": "오늘은 멈추고 쉬어요."}
    for q, w in A.items():
        g = ask(q); ok(f"J 7 '{q}'", g[0] == w, g)
    ok("J 7 날씨를 끈 채로 물으면 켜기 단추", ask("내일 비 와?")[2] == ["날씨 켜기"])
    # 8 통계 숫자 풀이
    J("closeSheet(true);go('rec');pushTp('run')"); p.wait_for_timeout(700); det(p); ok("J 8 통계 칸은 모두 누를 수 있음", J("$$('#tpb .lastc .tile').length") > 0 and J("$$('#tpb .lastc button.tile[data-ask]').length") == J("$$('#tpb .lastc .tile').length"), J("[$$('#tpb .lastc .tile').length,$$('#tpb .lastc button.tile[data-ask]').length]"))
    J("$('#tpb button.tile[data-ask]').click()"); p.wait_for_timeout(600); ok("J 8 누르면 뜻 · 마지막 값 · 평소와 견줌", J("sTop()") == "ask" and "예요." in t(p, "#askr .aka") and "평소" in t(p, "#askr") and p.locator("#askr .akv .tile").count() == 2, t(p, "#askr")); J("closeSheet(true)"); p.wait_for_timeout(500)
    # 집어 던지기
    quiet(); J("PET.say=null;petNoteCut()"); p.wait_for_timeout(900); quiet(); b = J("(()=>{const r=PET.el.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})()"); touch("touchStart", *b)
    for i in range(1, 9): touch("touchMove", b[0] - 9 * i, b[1] - 22 * i); p.wait_for_timeout(16)
    a = P0(); ok("J 끌면 집혀서 매달림", a["m"] == "held" and a["p"] == "scruff", a); touch("touchEnd"); a = P0(); ok("J 놓으면 날아감", a["m"] == "fly", a)
    p.wait_for_function("PET.mode==='rest'&&!PET.c&&!PET.Q.length", timeout=9000); quiet(); p.wait_for_timeout(1200); a = J("(()=>{const b=PET.el.getBoundingClientRect(),s=PET.srf.el.getBoundingClientRect();return[+(b.top+b.height/2+PET.R-s.top-(PET.srf.o||0)).toFixed(1),PET.srf.id,(()=>{const i=PET.el.lastChild.getBoundingClientRect();return i.left>-20&&i.right<innerWidth+20})()]})()"); ok("J 떨어진 곳의 윗변에 발이 닿음 · 화면 안", abs(a[0]) < 1 and a[2], a)
    # 넘기면 비켜 주고 · 화면을 옮겨도 자리를 찾음
    J("go('rec')"); p.wait_for_timeout(500); quiet(); J("petGoHome()"); p.wait_for_timeout(1500); J("PET.say=null;petSay({id:'t',who:'k',h:'시험',b:[]},true)"); p.wait_for_timeout(1300); J("go('cal')"); p.wait_for_timeout(1700); a = P0(); ok("J 화면을 옮기면 쪽지가 비켜 줌 · 친구는 막대에", not a["nt"] and abs(a["foot"]) < .6, a)
    # 방해하지 않기
    J("PET.say=null;openSheet('set')"); p.wait_for_timeout(500); J("HLAT=0;HLN=0;helpTick()"); ok("J 창이 열려 있으면 말을 꺼내지 않음", not P0()["nt"]); J("closeSheet(true)"); p.wait_for_timeout(300); J("HLAT=0;HLN=Date.now();helpTick()"); ok("J 막 만지는 중엔 말을 꺼내지 않음", not P0()["nt"])
    # 끄기
    J("openSheet('set')"); p.wait_for_timeout(400); J("$('#petsw').click()"); p.wait_for_timeout(400); J("closeSheet(true)"); p.wait_for_timeout(300); a = J("[PET.mode,$('#pet').hidden,!!S.cfg.nopet,document.documentElement.classList.contains('petn')]"); ok("J 설정에서 쉬게 하면 사라짐", a == ["off", True, True, False], a)
    J("go('rec')"); p.wait_for_timeout(400); ok("J 쉬게 하면 운동 탭의 코치 한 줄이 돌아옴", t(p, "#rbody .mot") == J("coachLine()"), t(p, "#rbody .mot"))
    J("(()=>{openSheet('xr:run|new');$('#xrmn').value=30;$('#xrf [data-xm=km]').value=4;$('#xrsave').click()})()"); p.wait_for_timeout(600); ok("J 쉬게 하면 남긴 뒤 한마디는 예전처럼 아래에서", p.locator("#toasts .ttoast").count() == 1 and "해설 · 러닝" in t(p, "#toasts .ttoast") and p.locator("#toasts .ttoast .pav").count() == 1, t(p, "#toasts"))
    J("commit(s=>{delete s.cfg.nopet});render()"); p.wait_for_timeout(400); ok("J 다시 켜면 돌아옴", J("PET.mode") == "rest" and J("!$('#pet').hidden"))
    # 밤 · 움직임 줄이기 · 밝은 배경
    boot(p, at(2026, 12, 23, 23, 20), S0, X); p.wait_for_timeout(700); ok("J 잘 시간엔 잠(열어도 안 깸)", P0()["p"] == "sleep" and J("helpItems().filter(x=>x.pr<=1).length") <= 1, P0())
    p.emulate_media(reduced_motion="reduce"); boot(p, dt, S0, {k: v for k, v in X.items() if k != "sys7-pet"}); p.wait_for_timeout(900); a = P0(); ok("J 움직임을 줄여 두면 떨어지지 않고 그 자리에", a["m"] == "rest" and abs(a["foot"]) < .6, a); p.emulate_media(reduced_motion="no-preference")
    # 드문 손님 둘: 산양과 부엉이
    G = lambda: J("[palDay().slice(0,1),PET.mode!=='off'&&!PET.el.hidden&&!('pal' in PET)&&!$('#pfl')]")  # [드문 날의 까닭, 고양이가 제자리에]
    for h_, m_, d_ in ((23, 45, 23), (0, 1, 24), (1, 54, 24), (4, 30, 24), (6, 59, 24)):
        boot(p, at(2026, 12, d_, h_, m_), S0, X); p.wait_for_timeout(500); g1 = G(); a = P0(); ok(f"J 밤에도 고양이가 있음({h_}시 {m_:02d}분): 다른 동물이 자리를 차지하지 않음 · 자고 있음", g1 == ["", True] and a["p"] == "sleep", [g1, a["p"]])
    boot(p, at(2026, 12, 24, 0, 1), S0, X); p.wait_for_timeout(700)
    ok("J 잘 시간이 한 시간 지나면 할 말은 하나 '잘 시간이 한참 지났어요' · 고양이가 말함", J("helpItems()[0].id") == "late" and J("helpItems()[0].who") == "m", J("helpItems().map(x=>x.id)"))
    ok("J 밤엔 겹친 일정 같은 말을 먼저 꺼내지 않음", J("(()=>{const M=hlGet();M.sh={late:TODAY};hlSet(M);HLAT=0;HLN=0;PET.say=null;helpTick();return PET.say===null})()"))
    def run_on(d, km, s=S0, h=20):
        boot(p, at(*d, h, 20), s, {**X, "sys7-pet": "%d-%02d-%02d" % d, "sys7-lastbackup": "%d-%02d-%02d" % d}); p.wait_for_timeout(500); quiet(); a0 = G()
        J("([km,mn])=>{commit(s=>{s.xl.run=(s.xl.run||[]).concat([{id:'zz',d:TODAY,v:{km,min:mn,hr:155},fl:4,at:new Date().toISOString()}])});talkToast(tpOf('run'),S.xl.run.find(e=>e.id==='zz'))}", [km, km * 9.2]); p.wait_for_timeout(700); sh = J("GS?$('#gst').getAttribute('aria-label'):''")
        if sh:
            p.wait_for_timeout(300); p.evaluate("$('#gst').click()"); p.wait_for_function("!GS", timeout=6000)
        p.wait_for_timeout(2300); return a0, G(), t(p, "#pnt"), sh
    a = run_on((2026, 12, 23), 5); ok("J 드문 날: 이틀 된 최고 기록을 깬 건 드문 날이 아님 · 신기록 장면 없음", a[0] == ["", True] and a[1] == ["", True] and "신기록" in a[2] and a[3] == "", a)
    a = run_on((2027, 1, 3), 5); ok("J 드문 날: 13일 된 기록이면 아직", a[1] == ["", True] and a[3] == "", a)
    a = run_on((2027, 1, 4), 5); ok("J 드문 날: 두 주 된 최고 기록을 깨면 드문 날 · '14일 만의 기록' · 그날도 고양이가 그대로 있음", a[0] == ["", True] and a[1] == ["r", True] and "14일 만의 기록" in a[2] and a[3] == "신기록, 러닝 5km · 가장 먼 거리", a)
    # 신기록 장면: 그날 한 번 · 시계가 O 자리에 · 누르면 바로 끝남
    ok("J 장면: 하루 한 번", J("goatShow({h:'a',a:'b'})") is False and J("GS") is None)
    J("PET.gsd='';window.DN=0;PET.say=null;petNoteCut()"); p.wait_for_timeout(700); J("goatShow({h:'신기록',a:'러닝 5km · 가장 먼 거리',b:'14일 만에 새로 썼어요'},()=>{window.DN++})"); p.wait_for_timeout(2300)
    g = J("(()=>{const q=e=>{const r=e.getBoundingClientRect();return[r.left,r.right,r.top+r.height/2]},L=[...document.querySelectorAll('#gst b')].map(q),c=q($('#gst .rg')),x=(c[0]+c[1])/2;return{L,o:[x-GS.R,x+GS.R,c[2]],t:$('#gst .tx').innerText,op:+getComputedStyle($('#gst .tx')).opacity,w:innerWidth,pal:GS.pal,hid:PET.el.style.visibility,n:document.querySelectorAll('#gst').length}})()")
    ok("J 장면: 시계가 G와 A 사이 O 자리에 겹치지 않게 들어감 · 화면 안", g["L"][0][1] <= g["o"][0] + 3 and g["o"][1] <= g["L"][1][0] + 3 and g["L"][0][0] > 6 and g["L"][2][1] < g["w"] - 6, g)
    ok("J 장면: 산양 · '신기록' · 무엇 · 며칠 만", g["pal"] == "goat" and g["t"].split("\n") == ["신기록", "러닝 5km · 가장 먼 거리", "14일 만에 새로 썼어요"] or [x for x in g["t"].split("\n") if x] == ["신기록", "러닝 5km · 가장 먼 거리", "14일 만에 새로 썼어요"] and g["op"] > .95, g)
    p.wait_for_function("!GS", timeout=9000); g = J("({dn:window.DN,n:document.querySelectorAll('#gst').length,v:PET.el.style.visibility,col:PET.col===PETC.h,rg:PET.rg>.5})"); ok("J 장면: 저절로 끝나고 고양이가 바늘인 시계로 돌아옴(민트) · 할 일은 한 번만", g == {"dn": 1, "n": 0, "v": "", "col": True, "rg": True}, g); p.wait_for_function("PET.rg===0", timeout=6000); ok("J 장면: 시계가 목으로 줄어들고 고양이가 나옴", J("PET.mode") == "rest" and J("PET.rk") == 0)
    # 산양이 들렀다 감(자세한 것은 visit1210)
    J("go('today');PET.say=null;petNoteCut()"); p.wait_for_timeout(900); quiet(); J("PET.Q=[];PET.c=null;petFix(true);PET.srf=petNav();PET.x=petHomeX();PET.y=PET.srf.y-PET.R;PET.mode='rest';PET.gvn=0;PET.tch=0"); x0 = J("PET.x"); a1 = J("petVisit()"); p.wait_for_timeout(900); g = J("({an:!!PET.an&&PET.an.g===1,v:!$('#pan').hidden,k:PET.c&&PET.c.k,n:PET.c&&PET.c.U.length})"); p.wait_for_function("!PET.an", timeout=15000); h = J("({v:$('#pan').hidden,d:PET.gvn>0,m:PET.mode,x:PET.x})")
    ok("J 드문 날: 산양이 들러 카드를 딛고 오르고 떠남 · 고양이는 제자리", a1 is True and g["an"] and g["v"] and g["k"] == "goatw" and g["n"] >= 2 and h == {"v": True, "d": True, "m": "rest", "x": x0}, [a1, g, h, x0]); ok("J 드문 날: 한 시간 안엔 또 오지 않음", J("(()=>{PET.tch=0;return petVisit()})()") is False)
    s1 = st(p); boot(p, at(2027, 1, 4, 23, 30), s1, X); p.wait_for_timeout(600); g1 = G(); v = J("(()=>{PET.tch=PET.gvn=0;petPlay();return[!!PET.an,PET.c,PET.pose]})()"); ok("J 드문 날에도 잘 시간엔 손님 없이 잠", v == [False, None, "sleep"], v); boot(p, at(2027, 1, 5, 8, 0), s1, X); p.wait_for_timeout(600); ok("J 드문 날: 그날 자정까지 · 다음 날엔 보통 날", g1 == ["r", True] and G() == ["", True], [g1, G()])
    s1["xl"]["run"] = [e for e in s1["xl"]["run"] if e["id"] != "zz"]; boot(p, at(2027, 1, 4, 23, 30), s1, X); p.wait_for_timeout(500); ok("J 드문 날: 그 기록을 지우면 보통 날", G() == ["", True])
    s2 = copy.deepcopy(S0); s2["ev"]["g1"]["d"] = "2027-01-20"; boot(p, at(2027, 1, 20, 7, 30), s2, X); p.wait_for_timeout(500); g1 = G(); h1 = J("helpItems()[0].h"); w1 = J("helpItems()[0].who"); s2["ev"]["g1"]["at"] = "2026-12-30"; boot(p, at(2027, 1, 20, 7, 30), s2, X); p.wait_for_timeout(500)
    ok("J 드문 날: 한 달 넘게 이어 온 목표의 그날 · 3주짜리 목표는 아님 · 고양이가 말함", g1 == ["g", True] and h1 == "오늘이 바로 '시험' 날이에요." and w1 == "m" and G() == ["", True], [g1, h1, w1, G()])
    s3 = copy.deepcopy(S0); s3["xl"]["run"] = [{"id": f"m{i}", "d": (at(2026, 9, 1) + timedelta(days=i * 2)).strftime("%Y-%m-%d"), "v": {"km": 5, "min": 40}, "at": "x"} for i in range(49)]
    a = run_on((2026, 12, 23), 3, s3); ok("J 드문 날: 50번째 운동 · '50번째 운동이에요!'", a[0] == ["", True] and a[1] == ["n", True] and "50번째 운동이에요!" in a[2], a)
    ok("J 손님: 언제 나오는지 도움말에 적지 않음", J("!/산양|부엉이/.test(helpSheet())")); boot(p, dt, S0, X); p.wait_for_timeout(700)
    ok("J 화면 읽기 이름 · 누르기", J("[PET.el.getAttribute('role'),PET.el.getAttribute('aria-label'),PET.el.tabIndex]") == ["button", "시계 친구에게 말 걸기", 0]); quiet(); J("PET.pend=null;PET.el.click()"); p.wait_for_timeout(500); ok("J 화면 읽기로 누르면 창이 열림", J("sTop()") == "ask" or J("!!PET.say"), J("sTop()"))
    # 11.5 시계 안 화면: 적는 동안 그림과 색 · 끝내면 고리 한 바퀴와 체크 · 평가는 화살표
    boot(p, dt, S0, X); p.wait_for_timeout(700); quiet(); J("openSheet('ask')"); p.wait_for_timeout(700)
    V = lambda: J("(()=>{const V=PET.vw;return V?{ic:V.ic,col:V.col,a:+V.a.toFixed(2),p:+V.p.toFixed(2),on:V.on}:null})()")
    W = {"러닝 5킬로 32분": ["run", J("petCss(tpOf('run').c)")], "내일 3시 치과": ["cal", J("petCss(DEFC)")], "금요일까지 과제 내기": ["todo", "#6FEFC9"], "월수금 7시 헬스": ["rt", J("petCss(8)")], "3월 15일 하프마라톤 목표": ["goal", J("petCss(2)")], "수영 1킬로 40분": ["swim", J("petCss(catItem('swim').bc)")]}
    for q, w in W.items():
        ask(q, 520); v = V(); ok(f"K 적는 동안 시계 안에 알아들은 그림: '{q}' → {w[0]}", v and [v["ic"], v["col"]] == w and v["a"] > .9 and v["p"] < .1, [v, w])
    ask("이번 달 몇 번 뛰었어?", 700); v = V(); ok("K 묻는 말이면 사람이 나옴", v is None or (v["a"] < .1 and v["p"] > .9), v)
    ask("러닝 4킬로 26분 심박 150 적당", 500); J("$('#askr .akbs .btn').click()"); p.wait_for_function("PET.vw&&PET.vw.sh&&PET.vw.rg>.3&&PET.vw.rg<.95", timeout=4000); v1 = J("({ic:PET.vw.ic,rg:PET.vw.rg,sh:PET.vw.sh.k})"); p.wait_for_function("PET.vw&&PET.vw.df>.98&&PET.vw.m>.98", timeout=4000); v2 = J("({rg:PET.vw.rg,df:PET.vw.df,m:PET.vw.m,mk:PET.vw.mk,p:PET.vw.p})")
    ok("K 남기면 고리가 한 바퀴 차고 색이 채워지며 체크", v1["ic"] == "run" and v2["rg"] == 1 and v2["mk"] == "ok" and v2["p"] == 0, [v1, v2]); p.wait_for_function("PET.nt&&PET.nt.m==='rest'&&!PET.vw", timeout=6000); ok("K 그다음에 쪽지 · 사람으로 돌아옴", "해설가 · 러닝" in t(p, "#pnt"), t(p, "#pnt"))
    c0 = J("(()=>{const q=(o)=>{const v=document.createElement('canvas');v.width=v.height=120;const c=v.getContext('2d');c.setTransform(54,0,0,54,60,60);petDraw(c,PP.stand(0),{rg:1,rot:0,arcs:[],col:'#FFCB52',px:54,V:o});return[...c.getImageData(60,60,1,1).data].slice(0,3).concat([...c.getImageData(60,60-48,1,1).data].slice(0,3))},b={ic:'run',col:'#34D158',a:0,p:0,rg:1,df:1,mk:'ok',m:1,mz:1};return[q(b),q(Object.assign({},b,{rg:0,df:0,m:0}))]})()"); ok("K 다 찬 고리와 안은 그 색(초록), 비면 어두움", c0[0][4] > 150 and c0[0][4] > c0[0][3] + 60 and max(c0[1][:3]) < 60, c0)
    quiet(); J("clearTimeout(PET.ntm);petNoteOut()"); p.wait_for_timeout(2500); quiet(); J("go('cal');CALV='m';render()"); p.wait_for_timeout(500); J("ckToggle('k1')"); p.wait_for_function("PET.vw&&PET.vw.m>.9", timeout=4000); v = J("[PET.vw.ic,PET.vw.mk]"); ok("K 할 일을 끝내면 시계 안에 체크", v == ["todo", "ok"], v); p.wait_for_function("!PET.vw", timeout=4000); J("ckToggle('k1')"); p.wait_for_timeout(300); ok("K 끝낸 것을 되돌릴 땐 보여 주지 않음", J("!PET.vw"))
    for n, k in ((2, "up2"), (1, "up"), (-1, "dn"), (-2, "dn2")):
        J("commit(s=>{s.rate={}})"); p.wait_for_timeout(200); quiet(); J("v=>{const b=document.querySelector('#crate [data-rate=\"g1\"][data-v=\"'+v+'\"]');b.click()}", n); p.wait_for_function("PET.vw&&PET.vw.m>.9", timeout=4000); v = J("[PET.vw.mk,PET.vw.col]"); ok(f"K 목표 평가 {n} → {k}", v == [k, "#6FEFC9" if n > 0 else "#A99BFF"], v)
        p.wait_for_function("PET.vw&&PET.vw.f>.9&&PET.vw.fh>.9&&PET.vw.df<.02", timeout=5000); v = J("[PET.vw.ft,PET.vw.col,tierAt(gOf('g1')),FCC[PET.vw.ft][0]]"); ok(f"K 이어서 시계가 그 목표의 요즘 얼굴이 됨({n})", v[0] == v[2] and v[1] == v[3], v); p.wait_for_function("!PET.vw", timeout=6000)
    # 체감: 고른 만큼 고리가 차고 사람도 그만큼 지침
    LVQ = "({k:PET.lv&&+PET.lv.k.toFixed(2),a:PET.lv&&PET.lv.a,col:PET.lv&&PET.lv.col,p:PET.pose})"
    J("openSheet('xr:run|new')"); p.wait_for_timeout(700)
    for n, c1, ps in ((1, "#6FEFC9", "gauge"), (3, "#FFCB52", "gauge"), (6, "#FF6B6B", "gauge")):
        J("n=>{const b=$('#xrf [data-xfl=\"'+n+'\"]');b.click()}", n); p.wait_for_timeout(700); v = J(LVQ); ok(f"K 체감 {n} → 고리가 {n}/6 · 그 색 · 꼬리가 눈금을 가리킴", abs(v["k"] - n / 6) < .03 and v["a"] == 1 and v["col"] == c1 and v["p"] == ps, v)
    p.wait_for_function("!PET.lv", timeout=5000); ok("K 체감 고리는 잠깐 보이고 사라짐 · 다시 창에 앉음", J("PET.pose") in ("csit", "meer"), J("PET.pose")); J("closeSheet()"); p.wait_for_timeout(900); quiet()
    # 창 위에서: 루틴을 고치고 앞 창으로 돌아온 때 그 자리에서 · 보여 주는 도중 창을 열어도 굳지 않음
    J("openSheet('set')"); p.wait_for_timeout(700); J("petShow('rt',petCss(8),'ok')"); p.wait_for_function("PET.vw&&PET.vw.m>.9", timeout=4000); ok("K 창 위에 앉은 채로도 체크", J("PET.in&&PET.vw.ic==='rt'")); p.wait_for_function("!PET.vw", timeout=4000); J("closeSheet()"); p.wait_for_timeout(900); quiet()
    J("petShow('cal','#3FC6E0','ok')"); p.wait_for_function("PET.vw&&PET.vw.rg>.4", timeout=4000); J("openSheet('set')"); p.wait_for_timeout(1500); v = J("PET.vw"); ok("K 보여 주는 도중 창을 열면 스르르 사람으로(굳지 않음)", v is None and J("PET.in&&PET.mode==='rest'"), v); J("closeSheet()"); p.wait_for_timeout(900); quiet()
    J("petShow('cal','#3FC6E0','ok')"); p.wait_for_function("PET.vw&&PET.vw.rg>.4", timeout=4000); J("petOff()"); ok("K 도중에 친구를 끄면 함께 꺼짐", J("PET.vw===null&&PET.el.hidden")); J("petSync()"); p.wait_for_timeout(1500); quiet()
    # 색 · 그림 고르기: 고르는 대로 시계 안에 뜨고 잠시 뒤 사람으로 · 얼굴만 내밀 땐 보이는 쪽으로 올려 그림
    VC = "(()=>{const V=PET.vw;return V&&V.a>.9?[V.ic,V.col]:null})()"
    J("openSheet('tpe:run')"); p.wait_for_timeout(800); J("$('#shc [data-col=\"4\"]').click()"); p.wait_for_timeout(600); v = J(VC); ok("K 종목 색을 고르면 그 색의 종목 그림", v == ["run", J("petCss(4)")], v)
    J("$('#shc [data-ic=\"bike\"]').click()"); p.wait_for_timeout(600); v = J(VC); ok("K 종목 그림을 고르면 그 그림으로", v == ["bike", J("petCss(4)")], v); p.wait_for_function("!PET.vw", timeout=5000); ok("K 잠시 뒤 사람으로", J("PET.in&&PET.mode==='rest'"))
    J("closeSheet()"); p.wait_for_timeout(900); quiet(); J("openSheet('eve:new|2026-12-28')"); p.wait_for_timeout(800); J("$('#evlk').click()"); p.wait_for_timeout(600); v = J(VC); ok("K 일정에서 목표로 삼기를 켜면 깃발", v and v[0] == "goal", v); J("$('#evlk').click()"); p.wait_for_timeout(600); v = J(VC); ok("K 끄면 다시 달력", v and v[0] == "cal", v)
    J("$('#evt').value='발표';evSave()"); p.wait_for_function("PET.vw&&PET.vw.m>.9&&!PET.in", timeout=5000); ok("K 일정을 넣으면 탭 막대로 돌아와 체크", J("PET.vw.ic==='cal'&&PET.srf.id==='nav'")); p.wait_for_function("!PET.vw", timeout=5000); quiet()
    c0 = J("(()=>{const q=(up)=>{const v=document.createElement('canvas');v.width=v.height=120;const c=v.getContext('2d');c.setTransform(54,0,0,54,60,60);petDraw(c,PP.stand(0),{rg:1,rot:0,arcs:[],col:'#FFCB52',px:54,up,V:{ic:'cal',col:'#FF3030',a:1,p:0,rg:0,df:0,mk:'ok',m:0,mz:1}});const d=c.getImageData(0,0,120,120).data;let lo=0,hi=120;for(let y=0;y<120;y++)for(let x=25;x<95;x++){const i=(y*120+x)*4;if(d[i]>190&&d[i+1]<120&&d[i+2]<120){if(y>lo)lo=y;if(y<hi)hi=y}}return[(hi-60)/54,(lo-60)/54].map(x=>+x.toFixed(2))};return[q(0),q(1)]})()"); ok("K 얼굴만 내밀고 있을 때 그림이 보이는 위쪽 반에 다 들어감", c0[0][1] > .3 and c0[1][1] < .1 and c0[1][0] > -.82, c0)
    # 집기는 그대로(이름이 겹쳐 덮이지 않았는지)
    J("petPick(PET.x,PET.y)"); p.wait_for_timeout(200); v = J("[PET.mode,PET.pose,isFinite(PET.x)]"); ok("K 집기는 그대로 됨", v == ["held", "scruff", True], v); J("petThrow(0,60)"); p.wait_for_function("PET.mode==='rest'&&!PET.c&&!PET.Q.length", timeout=9000); quiet()
    # 운동 중 쉬는 시간
    J("(()=>{commit(s=>{s.tp.push({id:'pu',k:'pu',n:'팔굽혀펴기',c:3,m:['reps','sets','tr']})});liveStart(['pu']);liveHide()})()"); p.wait_for_timeout(500); J("commit(s=>{s.live.rest={end:Date.now()+45000,dur:90,pid:'pu'}});liveTick()"); p.wait_for_timeout(1200); v = J("({rs:PET.rs,p:PET.pose,y:Math.round(PET.el.getBoundingClientRect().top+PET.el.offsetHeight/2+PET.R-$('#lbar').getBoundingClientRect().top)})"); ok("K 쉬는 시간: 90초 가운데 45초 남으면 고리가 반 · 꼬리가 남은 시간을 가리킴 · 운동 막대 위", abs(v["rs"] - .5) < .01 and v["p"] == "gauge" and abs(v["y"]) <= 1, v)
    J("commit(s=>{s.live.rest.end=Date.now()-1000})"); p.wait_for_timeout(700); v = J("({rs:PET.rs,p:PET.pose})"); ok("K 쉬는 시간이 끝나면 벌떡 일어남", v["rs"] is None and v["p"] == "perk", v); J("commit(s=>{s.live=null});render()"); p.wait_for_timeout(300)
    ok("J 오류 없음", er == [], er[:3]); cx.close()


def grow1220(pg):
    """12.2 성장: 실력 · 운동량 · 꾸준함 · 목표를 더한 높이를 선 하나로 · 창 · 오늘의 한 줄 · 종목의 실력 선 · 달력의 점"""
    J, T0 = pg.evaluate, datetime(2026, 12, 16).date()
    day = lambda n: (T0 - timedelta(days=n)).isoformat()
    noon = at(2026, 12, 16, 12, 0)
    # 1. 기록이 하나도 없을 때
    boot(pg, noon, base())
    ok("기록이 없으면 성장은 없음 · 오늘 화면 날짜 아래는 일정 · 루틴 개수", J("growth()") is None and re.search(r"일정 \d+개 · 루틴 \d+개", t(pg, "#tsys")) is not None and pg.locator("#tsys .gwq").count() == 0, t(pg, "#tsys"))
    J("openSheet('grow')"); pg.wait_for_timeout(300)
    ok("기록이 없어도 창을 열면 안내와 기준 네 가지", "여기서부터 선이 시작돼요" in t(pg, "#shc") and pg.locator("#shc .gwk dt").all_inner_texts() == ["실력", "운동량", "꾸준함", "목표 평가"] and pg.locator("#shc svg.gwc").count() == 0 and pg.locator('#shc [data-open="ws"]').count() == 1, t(pg, "#shc")[:200])
    J("closeSheet(true)"); tab(pg, "rec"); c(pg, "#rbody .gwe", 400)
    ok("운동 탭의 안내 카드를 눌러도 같은 창", t(pg, "#shh h1") == "성장"); J("closeSheet(true)")
    # 2. 셈: 같은 식을 파이썬으로 따로 셈해 견준다. 20주 동안 평일마다 50분, 가운데부터 같은 심박으로 8% 더 멀리
    N, R = 141, []
    for n in range(N - 1, -1, -1):
        d = T0 - timedelta(days=n)
        if d.weekday() < 5 and n:
            R.append((d.isoformat(), 7.0 if n > 70 else 7.56, 50, 130, 2))
    S = cstore(R, extra={"mhr": 196, "rhr": 60})
    S["ev"] = {"g": {"t": "큰 시험", "d": "2027-03-01", "ad": True, "rep": {"f": "n"}, "link": True}}
    S["rate"] = {day(n): {"g": 2 if n % 2 else 1} for n in range(60, 0, -1)}
    S["ck"] = [{"id": "k1", "t": "제때", "d": day(9), "done": day(10)}, {"id": "k2", "t": "늦게", "d": day(9), "done": day(5)}, {"id": "k3", "t": "아직", "d": day(4)}, {"id": "k4", "t": "앞날", "d": "2026-12-30"}]
    boot(pg, noon, S)
    first = datetime.strptime(R[0][0], "%Y-%m-%d").date(); n = (T0 - first).days + 1
    A, B = 1 - math.exp(-1 / 42), 1 - math.exp(-1 / 28)
    ran, v, c_, o, last = {x[0] for x in R}, 0, 0, 0, -1
    ob = {}
    for k, x in S["rate"].items(): ob.setdefault(k, []).append(x["g"])
    for k, x in ((day(10), 1), (day(5), 0), (day(3), -1)): ob.setdefault(k, []).append(x)
    for i in range(n):
        d = first + timedelta(days=i); w = sum((d - timedelta(days=j)).isoformat() in ran for j in range(7))
        v += ((50 if d.isoformat() in ran else 0) - v) * A; c_ += (min(1, w / 5) - c_) * A
        if d.isoformat() in ob: o += (sum(ob[d.isoformat()]) / len(ob[d.isoformat()]) - o) * B; last = i
        elif last >= 0 and i - last > 28: o -= o * A
    want = {"vo": 10 * min(1, v * 7 / 300), "co": 10 * c_, "go": 5 * o}
    g = J("(()=>{const R=growth(),i=R.N-1;return {N:R.N,d0:R.d0,sk:R.sk[i],vo:R.vo[i],co:R.co[i],go:R.go[i],g:R.g[i]}})()")
    ok("운동량 · 꾸준함 · 목표가 따로 셈한 값과 같음(할 일: 제때 +1 · 늦게 0 · 밀린 것은 다음 날 −1)", g["N"] == n and g["d0"] == first.isoformat() and all(abs(g[k] - want[k]) < 1e-6 for k in want), [g, want])
    ok("실력: 같은 심박으로 8% 더 멀리 가면 꼭 10", abs(g["sk"] - 10) < .02, g["sk"])
    ok("합계는 네 가지를 더한 값", abs(g["g"] - g["sk"] - g["vo"] - g["co"] - g["go"]) < 1e-9, g)
    bad = J("(()=>{const R=growth(),b=[];for(let i=0;i<R.N;i++){const A=gInt(R,i),V=gSay(R,i);if(GPT.reduce((t,k)=>t+A[k],0)!==A.g||GPT.reduce((t,k)=>t+V.D[k],0)!==V.D.g)b.push(i)}return b})()")
    ok("보이는 숫자: 날마다 네 가지를 더하면 합계 · 달라진 만큼도 더하면 맞음", bad == [], bad[:5])
    # 3. 넘치게 해도 10에서 멈춤 · 몸무게와 앞날 기록은 세지 않음
    J("()=>commit(s=>{s.tp.push({id:'bw',k:'bw',n:'몸무게',c:2,m:['bw']});s.xl.bw=[{id:'w',d:'2026-01-01',v:{bw:60},at:'1'}];s.xl.run.push({id:'zz',d:'2026-12-20',v:{km:30,min:300},at:'2'})})")
    ok("몸무게 기록과 앞날 기록은 성장에 들어가지 않음", J("(()=>{const R=growth();return [R.d0,R.g[R.N-1]]})()") == [g["d0"], g["g"]], J("growth().d0"))
    J("()=>commit(s=>{s.xl.run=s.xl.run.concat(s.xl.run.filter(e=>e.d<=TODAY).map((e,i)=>({id:'y'+i,d:e.d,v:{min:200},at:'3'})))})")
    ok("한 주에 스무 시간을 해도 운동량은 10까지", J("(()=>{const R=growth();return Math.max(...R.vo)<=10&&Math.max(...R.co)<=10&&R.vo[R.N-1]===10})()"))
    # 4. 한마디가 갈리는 자리
    say = lambda n, d, e=0, rec=1, low=None: J("""([n,D,E,rec,low])=>{const F=()=>new Float64Array(n),R={N:n,d0:addD(TODAY,1-n),g:F(),sk:F(),vo:F(),co:F(),go:F(),dy:new Uint8Array(n).fill(rec),od:new Uint8Array(n)};
      for(let i=0;i<n;i++){const j=n-1-i;R.co[i]=10;R.vo[i]=5+(j<28?D:j<56?0:-E);R.g[i]=R.co[i]+R.vo[i]}
      if(low!=null)for(let i=n-15;i<n-6;i++){R.vo[i]=5+low;R.g[i]=10+R.vo[i]}return gSay(R).h}""", [n, d, e, rec, low])
    V = [say(20, 5), say(21, 0), say(60, 0, 0, 0), say(60, 3), say(60, 2), say(60, 1, 3), say(60, 1, 2), say(60, -2), say(60, -3), say(60, -3, 0, 1, -6)]
    ok("한마디: 20일째는 시작 · 21일부터 비교 · 기록이 없으면 말을 아낌 · +3부터 오름 · 8주에 +4면 천천히 · −3부터 쉬어 감 · 가장 낮은 때보다 오르면 다시 오름", V == ["이제 시작이에요", "지키고 있어요", "최근 기록이 적어요", "오르고 있어요", "지키고 있어요", "천천히 오르고 있어요", "지키고 있어요", "지키고 있어요", "쉬어 가는 중이에요", "다시 오르고 있어요"], V)
    E8 = J("""()=>{const n=60,F=()=>new Float64Array(n),R={N:n,d0:addD(TODAY,1-n),g:F(),sk:F(),vo:F(),co:F(),go:F(),dy:new Uint8Array(n).fill(1),od:new Uint8Array(n)};for(let i=0;i<n;i++){R.vo[i]=i<4?2:i<32?5:6;R.co[i]=10;R.g[i]=R.vo[i]+10}const V=gSay(R);return [V.h,V.r,V.D.g,V.D.vo,V.p]}""")
    ok("천천히 오를 때는 한마디도 줄의 차이도 8주 전과 비교", E8[:4] == ["천천히 오르고 있어요", "8주 전", 4, 4] and "8주 전보다 +4" in E8[4], E8)
    # 5. 화면: 운동 탭 맨 위 → 창 → 운동 통계
    boot(pg, noon, S); tab(pg, "rec"); still(pg)
    num = lambda q: [int(x.replace("−", "-")) for x in pg.locator(q).all_inner_texts()]
    P = num("#rbody .gwp b"); top = int(J("$('#rbody .gwn').textContent"))
    ok("운동 탭 맨 위: 선 하나 · 지금과 4주 전 구슬 · 아래 네 숫자를 더하면 선 끝의 숫자", len(P) == 4 and sum(P) == top == round(g["g"]) and pg.locator("#rbody .gwc .jb, #rbody .gwc .pt0").count() >= 2 and "4주 전" in J("$('#rbody .gwc').textContent"), [P, top, g["g"]])
    c(pg, "#rbody .gwb", 450)
    Q = num("#shc .gwi .v>b"); dl = [x.replace("−", "-").replace("그대로", "0") for x in pg.locator("#shc .gwi .v small").all_inner_texts()]
    hv = re.search(r"((?:4주 전|8주 전|처음)보다) ([+−]?\d+)\.", t(pg, "#shc .glh p"))
    ok("창: 네 줄의 숫자를 더하면 합계 · 줄마다 붙은 차이를 더하면 한마디의 차이 · 언제와 비교했는지도 같음", Q == P and hv is not None and sum(int(x) for x in dl) == int(hv[2].replace("−", "-")) and t(pg, "#shc .gwh") == hv[1], [Q, dl, t(pg, "#shc .gwh"), t(pg, "#shc .glh p")])
    ok("창: 줄마다 까닭(실력은 처음과 비교 · 한 주 시간과 날 · 평가와 할 일)", "같은 심박으로 8% 더 멀리" in t(pg, "#shc .gwi:nth-child(1)") and "한 주에" in t(pg, "#shc .gwi:nth-child(2)") and "일쯤 운동했어요" in t(pg, "#shc .gwi:nth-child(3)") and "달력 탭에서 고른 평가 평균 +1.5 · 끝낸 할 일 2개" in t(pg, "#shc .gwi:nth-child(4)"), t(pg, "#shc .gwl"))
    r = J("(()=>{const r=$('#gwt svg').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()")
    pg.mouse.move(r[0] + 6, r[1] + 60); pg.mouse.down(); a = t(pg, "#gwr"); pg.mouse.move(r[0] + r[2] * .5, r[1] + 60); m = t(pg, "#gwr"); pg.mouse.move(r[0] + r[2] - 2, r[1] + 60); z = t(pg, "#gwr"); pg.mouse.up()
    rd = lambda s: [int(x.replace("−", "-")) for x in re.findall(r"(?<=\s)[−]?\d+(?=\s|$|\n)", s.replace("\n", " ").replace(" · ", " "))]
    fd = f"{first.month}월 {first.day}일"
    ok("선을 짚으면 그날의 높이와 네 가지를 읽어 줌(왼쪽 끝은 첫날, 오른쪽 끝은 오늘) · 더하면 맞음", a.startswith(fd) and z.startswith("오늘 ") and a != m != z and all(len(rd(x)) == 5 and rd(x)[0] == sum(rd(x)[1:]) for x in (a, m, z)), [a, m, z])
    c(pg, '#shc [data-open="ws"]', 400)
    ok("창 맨 아래 줄 → 운동 통계", "운동 통계" in t(pg, "#shh h1"))
    J("closeSheet(true)"); pg.wait_for_timeout(250)
    # 6. 오늘 화면의 한 줄
    tab(pg, "today")
    ok("오늘: 날짜 아래에 '성장 n · 한마디' · 운동 탭과 같은 숫자", re.sub(r"\s+", " ", t(pg, "#tsys")).startswith(f"성장 {top} · ") and "일정" not in t(pg, "#tsys"), t(pg, "#tsys"))
    c(pg, "#tsys .gwq", 400); ok("그 줄을 누르면 성장 창", t(pg, "#shh h1") == "성장"); J("closeSheet(true)"); pg.wait_for_timeout(250)
    # 7. 처음 몇 주
    F = [(day(n), 4, 30, 135, 2) for n in (12, 9, 6, 3, 1)]
    boot(pg, noon, cstore(F, extra={"mhr": 196, "rhr": 60})); tab(pg, "rec")
    v = t(pg, "#rbody .gwb")
    ok("13일째: 이제 시작이에요 · 칭찬하지 않음 · 4주 전 표시 없음", "이제 시작이에요" in v and "13일째예요" in v and "4주 전" not in J("$('#rbody .gwc').textContent") and "s-n" in (pg.get_attribute("#rbody .gwb .glh", "class") or ""), v)
    c(pg, "#rbody .gwb", 450)
    ok("두 주가 안 되면 '한 주에 며칠'로 부풀리지 않고 지금까지 한 만큼만 · 달라진 만큼도 안 적음", "지금까지 2시간 30분쯤 운동했어요" in t(pg, "#shc .gwl") and "지금까지 5일 운동했어요" in t(pg, "#shc .gwl") and "한 주에" not in t(pg, "#shc .gwl") and pg.locator("#shc .gwi .v small, #shc .gwh").count() == 0, t(pg, "#shc .gwl"))
    ok("목표가 없으면 목표 평가 줄이 하는 법을 알려 줌", "목표를 정하면 달력 탭에서 날마다 평가할 수 있어요" in t(pg, "#shc .gwi:nth-child(4)"), t(pg, "#shc .gwi:nth-child(4)"))
    J("closeSheet(true)"); J("pushTp('run')"); pg.wait_for_timeout(350)
    ok("종목 화면: 3주가 안 되면 실력의 선이 없음", pg.locator("#tpb .gwo, #tpb .gwn0").count() == 0)
    X = [(day(n), 4, 30, 135, 2) for n in (25, 20, 8, 3)]
    boot(pg, noon, cstore(X, extra={"mhr": 196, "rhr": 60})); J("pushTp('run')"); pg.wait_for_timeout(350)
    ok("종목 화면: 3주가 넘었는데 모자라면 몇 번 더인지", "편하게 달린 기록이 2번 더 쌓이면 실력의 선이 시작돼요" in t(pg, "#tpb .gl"), t(pg, "#tpb .gl"))
    Z = cstore([]); Z["ev"] = S["ev"]; Z["rate"] = {day(n): {"g": -2} for n in range(40, 0, -1)}
    boot(pg, noon, Z); tab(pg, "rec"); v = J("(()=>{const R=growth(),s=$('#rbody .gwc'),b=s.getBBox(),y=[...s.querySelectorAll('path')][0].getAttribute('d').match(/ ([\\d.]+)H/)[1];return [R.g[R.N-1],$('#rbody .gwn').textContent,+y,s.viewBox.baseVal.height]})()")
    ok("목표에서 멀어지기만 하면 0 아래로 내려감 · 빼기 기호 · 바닥선이 올라와 선이 안 잘림", -8.5 < v[0] < -7 and v[1] == "−8" and v[2] < v[3] - 40 and "조금 내려왔어요" in t(pg, "#rbody .gwb") and "목표 평가가 낮아졌어요" in t(pg, "#rbody .gwb"), [v, t(pg, "#rbody .gwb")])
    # 8. 종목의 실력 선: 야외와 트레드밀은 따로 · 맨몸은 횟수로
    U2 = cstore([], extra={"mhr": 196, "rhr": 60})
    U2["xl"]["run"] = [{"id": f"o{k}", "d": day(n), "v": {"km": km, "min": 30, "hr": 135}, "at": str(k), **({"pl": "t"} if pl else {})} for k, (n, km, pl) in enumerate([(n, 4 if n > 40 else 4.2, 0) for n in range(75, 0, -5)] + [(n, 4.4 if n > 40 else 5, 1) for n in range(73, 0, -9)])]
    U2["xl"]["run"].sort(key=lambda e: e["d"])
    U2["tp"].append({"id": "pu", "k": "pu", "n": "팔굽혀펴기", "c": 3, "m": ["reps", "sets", "tr"]})
    U2["xl"]["pu"] = [{"id": f"p{n}", "d": day(n), "s": [{"r": 10 if n > 40 else 14}], "v": {"sets": 1, "reps": 10 if n > 40 else 14, "tr": 10 if n > 40 else 14}, "at": "1"} for n in range(75, 0, -5)]
    boot(pg, noon, U2); J("pushTp('run')"); pg.wait_for_timeout(350)
    a = t(pg, "#tpb .gwo"); c(pg, '#tpb [data-rpl="t"]', 300); b = t(pg, "#tpb .gwo"); c(pg, '#tpb [data-rpl="o"]', 300); d = t(pg, "#tpb .gwo")
    ok("러닝: 야외와 트레드밀의 선은 따로 · 고른 장소를 따라감", "같은 심박으로 5% 더 멀리 가요" in a and "야외" in a + d and "14% 더 멀리 가요" in b and "트레드밀" in b and "5% 더 멀리 가요" in d, [a, b, d])
    J("pushTp('pu')"); pg.wait_for_timeout(350)
    ok("맨몸: 한 세트 10회에서 14회로 · 선 끝에 14회", "한 세트 10회에서 14회로 늘었어요" in t(pg, "#tpb .gwo") and J("$('#tpb .gwn').textContent") == "14회", t(pg, "#tpb .gwo"))
    # 9. 달력의 점: 종목마다 하나 · 여러 번 해도 하나 · 다섯까지
    M = cstore([(day(1), 5, 30, 140, 2), (day(1), 3, 20, 140, 2), (day(2), 5, 30, 140, 2)])
    for k in range(6): M["tp"].append({"id": f"z{k}", "n": f"종목{k}", "c": k % 6 + 1, "m": ["min"]}); M["xl"][f"z{k}"] = [{"id": f"m{k}", "d": day(3), "v": {"min": 10}, "at": str(k)}]
    boot(pg, noon, M); tab(pg, "cal"); c(pg, '[data-calv="m"]', 600)
    ok("달력: 같은 종목은 두 번 해도 점 하나 · 여섯 가지를 해도 다섯까지 · 안 한 날은 0", [wdots(pg, day(k)) for k in (1, 2, 3, 5)] == [1, 1, 5, 0], [wdots(pg, day(k)) for k in (1, 2, 3, 5)])
    y = J("['%s','%s'].map(d=>{const c=document.querySelector('#calg [data-cday=\"'+d+'\"]'),n=c.querySelector('.dn').getBoundingClientRect(),w=c.querySelector('.wdt').getBoundingClientRect(),r=c.getBoundingClientRect();return [w.top>=n.bottom-1,w.left>=r.left-1&&w.right<=r.right+1]})" % (day(3), day(1)))
    ok("점은 날짜 바로 아래 · 칸을 안 벗어남", all(all(x) for x in y), y)
    # 10. 움직임은 열 때 한 번 · 좁은 화면 · 오래 쌓인 기록의 빠르기
    boot(pg, noon, S); J("go('rec')"); pg.wait_for_timeout(40)
    a = J("$('#rbody .gwc').classList.contains('rise')"); pg.wait_for_timeout(1200); J("render()"); pg.wait_for_timeout(40)
    ok("운동 탭을 열면 선이 한 번 그려지고, 매분 다시 그릴 때는 가만히", a is True and J("$('#rbody .gwc').classList.contains('rise')") is False)
    for w in (375, 320):
        pg.set_viewport_size({"width": w, "height": 700}); out = []
        for js, q in (("SUB=null;go('rec')", "#rbody .gwb"), ("openSheet('grow')", "#shc"), ("closeSheet(true);go('today')", "#tsys"), ("pushTp('run')", "#tpb .gl")):
            J(js); pg.wait_for_timeout(350); out.append([over(pg), J("q=>{const e=document.querySelector(q);return e.scrollWidth-e.clientWidth}", q)])
        ok(f"{w} 폭: 성장 카드 · 창 · 오늘의 한 줄 · 종목 화면이 넘치지 않음", all(a <= 0 and b <= 0 for a, b in out), out)
        J("popTp()")
    pg.set_viewport_size({"width": 402, "height": 874})
    ms = J("""()=>{const L=[];for(let i=1100;i>0;i--)L.push({id:'q'+i,d:addD(TODAY,-i),v:{km:5+i%3*.1,min:30,hr:140},at:''+i});commit(s=>{s.xl.run=L});GC={k:null};const t=performance.now();growth();return [performance.now()-t,growth().N]}""")
    ok("3년 치를 날마다 남겨도 셈이 0.12초 안", ms[1] == 1101 and ms[0] < 120, ms)
    J("()=>commit(s=>{s.xl={run:[]};s.rate={};s.ck=[]})")
    J("SUB=null;go('rec')"); pg.wait_for_timeout(200); a = pg.locator("#rbody .gwe").count(); J("go('today')"); pg.wait_for_timeout(200)
    ok("기록을 모두 지우면 성장도 바로 사라짐(운동 탭은 안내로, 오늘은 예전 글로)", J("growth()") is None and a == 1 and pg.locator("#tsys .gwq").count() == 0)


def dm1221(pg):
    """12.2.1 트레드밀의 거리를 본 곳: 워치 거리로 적다가 화면의 거리로 바꿔 적어도 둘을 섞어 비교하지 않는다(모두 지어낸 기록)"""
    J, T0 = pg.evaluate, datetime(2026, 12, 16).date()
    day = lambda n: (T0 - timedelta(days=n)).isoformat()
    noon, Q = at(2026, 12, 16, 12, 0), {"sys7-pet": "off", "sys7-help": '{"hi":1}'}

    def run(n, km, mn=40, hr=150, dm=None, pl="t", cad=165, fl=3):
        return {"id": f"d{n}", "d": day(n), "v": {"km": km, "min": mn, "hr": hr, "cad": cad}, "fl": fl, "at": day(n) + "T09:00:00.000Z", **({"pl": pl} if pl else {}), **({"dm": dm} if dm is not None else {})}

    def store(L):
        S = cstore([], extra={"mhr": 196, "rhr": 60}); S["xl"]["run"] = L; return S
    lab = lambda: J("[...document.querySelectorAll('#xrf .fl')].map(f=>f.firstElementChild&&[...f.children].slice(0,2).filter(x=>!x.hidden&&!x.classList.contains('u')).map(x=>x.textContent).join('|')).filter(x=>/거리/.test(x))")
    # 1. 기록 창: 거리 칸의 이름이 거리를 본 곳
    boot(pg, noon, store([run(n, 4.8) for n in range(9, 0, -2)]), Q); J("pushTp('run');openSheet('xr:run|new')"); pg.wait_for_timeout(350)
    a = lab(); b = J("(()=>{const b=$('#xrdm'),r=b.getBoundingClientRect();let n=0;for(let y=r.top-30;y<r.bottom+20;y++){const e=document.elementFromPoint(r.left+r.width/2,y);if(e&&e.closest('#xrdm'))n++}return n})()")
    c(pg, "#xrdm", 120); d = lab(); e = J("[document.activeElement.tagName,$('#xrdm').getAttribute('aria-label')]")
    ok("기록 창: 트레드밀이면 '트레드밀 거리', 누르면 '워치 거리' · 누르는 칸 40px 넘게 · 글자판이 안 올라옴", a == ["트레드밀 거리"] and d == ["워치 거리"] and b >= 40 and e[0] != "INPUT" and "워치. 누르면 트레드밀 화면으로" in e[1], [a, d, b, e])
    c(pg, '#xrf [data-xpl="o"]', 120); a = lab(); c(pg, '#xrf [data-xpl="t"]', 120)
    ok("야외로 바꾸면 그냥 '거리', 돌아오면 고른 대로", a == ["거리"] and lab() == ["워치 거리"], [a, lab()])
    # 2. 워치 거리로 적다가 화면의 거리로 적은 첫 기록
    c(pg, "#xrdm", 120); pg.fill("#xrmn", "40"); pg.fill('#xrf [data-xm="km"]', "4"); pg.fill('#xrf [data-xm="hr"]', "150"); c(pg, "#xrsave", 500)
    e = [x for x in st(pg)["xl"]["run"] if x["d"] == day(0)][0]; w = t(pg, "#tpb .talk")
    ok("화면의 거리로 남기면 dm 1 · 해설은 첫 기록이라 말하고 느려졌다거나 짧아졌다고 하지 않음", e.get("dm") == 1 and e["pl"] == "t" and "트레드밀 거리로 적은 첫 기록이에요" in w and not re.search("느렸|짧게|신기록|가장 빠른", w), [e, w])
    J("openSheet('xr:run|d1')"); pg.wait_for_timeout(350); a = lab(); c(pg, "#xrsave", 400); e1 = [x for x in st(pg)["xl"]["run"] if x["id"] == "d1"][0]
    J("openSheet('xr:run|d1')"); pg.wait_for_timeout(350); c(pg, "#xrdm", 100); pg.fill('#xrf [data-xm="km"]', "4.1"); c(pg, "#xrsave", 400); e2 = [x for x in st(pg)["xl"]["run"] if x["id"] == "d1"][0]
    J("openSheet('xr:run|d1')"); pg.wait_for_timeout(350); b = lab(); c(pg, '#xrf [data-xpl="o"]', 100); c(pg, "#xrsave", 400); e3 = [x for x in st(pg)["xl"]["run"] if x["id"] == "d1"][0]
    ok("예전 기록은 '워치 거리' · 그냥 저장하면 그대로 두고, 바꾸면 dm 1, 야외로 옮기면 지움", a == ["워치 거리"] and "dm" not in e1 and e2["dm"] == 1 and e2["v"]["km"] == 4.1 and b == ["트레드밀 거리"] and "dm" not in e3 and "pl" not in e3, [a, e1, e2, b, e3])
    J("askLog({p:tpOf('run'),d:TODAY,v:{km:4.1,min:41},t:'t'})"); pg.wait_for_timeout(300); a = J("xlOf('run').filter(e=>e.d===TODAY).map(e=>e.dm)")
    J("openSheet('xr:run|new')"); pg.wait_for_timeout(300); c(pg, "#xrdm", 100); pg.fill("#xrmn", "30"); pg.fill('#xrf [data-xm="km"]', "3.6"); c(pg, "#xrsave", 400); J("openSheet('xr:run|new')"); pg.wait_for_timeout(300); b = lab()
    J("askLog({p:tpOf('run'),d:TODAY,v:{km:3.6,min:30},t:'t'})"); d = J("xlOf('run').filter(e=>e.d===TODAY).map(e=>e.dm).sort()")
    ok("말로 적어도 같은 거리로 · 워치를 고르면 다음부터 워치", a == [1, 1] and b == ["워치 거리"] and d == [0, 0, 1, 1], [a, b, d])
    # 3. 성장: 실력이 그대로인 사람. 워치는 20% 길게 재고, 25일 전부터 화면의 거리로 적었다
    J("closeSheet(true)"); flat = lambda tag: store([run(n, 4.8 if n > 25 else 4, dm=1 if tag and n <= 25 else None) for n in range(60, 0, -1) if n % 7 not in (0, 3)])
    boot(pg, noon, flat(0), Q); a = J("(()=>{const R=growth();return [R.sk[R.N-1],gSay(R).h]})()"); boot(pg, noon, flat(1), Q); b = J("(()=>{const R=growth(),k=R.S[0];return [Math.max(...R.sk.map(Math.abs)),gSay(R).h,R.S.length,k.mx,k.n]})()")
    ok("성장: 섞으면 실력이 뚝 떨어지지만, 나눠 재면 바꾼 날에도 그대로", a[0] < -10 and b[0] < .01 and b[1] != "조금 내려왔어요" and b[2:] == [1, True, "러닝 · 트레드밀"], [a, b])
    up = store([run(n, 4.8 if n > 60 else 4.992, dm=None) for n in range(100, 40, -2)] + [run(n, 4 if n > 20 else 4.16, dm=1) for n in range(39, 0, -1) if n % 2])
    boot(pg, noon, up, Q); J("pushTp('run')"); pg.wait_for_timeout(300); w = t(pg, "#tpb .gwo"); J("openSheet('grow')"); pg.wait_for_timeout(300); g = t(pg, "#shc .gwk"); J("closeSheet(true)")
    ok("바꾸기 전에 는 4%와 바꾼 뒤에 는 4%가 한 선으로 이어짐 · 기준에 그 말", re.search(r"같은 심박으로 [78]% 더 멀리 가요", w) is not None and "한 선으로 이었어요" in g, [w, g[-120:]])
    boot(pg, noon, store([run(n, 4.8) for n in (30, 27, 24)] + [run(n, 4, dm=1) for n in (4, 2)]), Q); J("pushTp('run')"); pg.wait_for_timeout(300)
    ok("선이 시작되기까지 남은 수는 지금 적는 거리로 셈", "편하게 달린 기록이 4번 더 쌓이면" in t(pg, "#tpb .gwn0"), t(pg, "#tpb .gl"))
    # 4. 섞여 있는 동안의 비교: 양은 시간으로, 페이스와 심박당 거리는 같은 거리끼리
    boot(pg, noon, flat(1), Q); G = J("runSignals(tpOf('run'),xlOf('run')).map(g=>[g.id,g.s,g.v,g.d])")
    ok("양 늘리기는 시간으로 · 체력은 같은 거리끼리 · 떨어졌다는 말 없음", "시간" in G[1][2] and "km" not in G[1][2] + G[1][3] and "섞여 있어서 시간으로" in G[1][3] and G[2][2] == "그대로" and re.search("(트레드밀|워치) 거리 기록끼리", G[2][3]) is not None, G[1:])
    J("pushTp('run');DETX=true;render()"); pg.wait_for_timeout(300); bf = t(pg, "#tpb .brf"); im = t(pg, "#tpb"); be = pg.locator("#tpb .tiles").last.inner_text()
    row = lambda n: next((x for x in pg.locator("#tpb .brw").all_inner_texts() if x.startswith(n)), "")
    ok("4주 비교: 거리 합계는 견주지 않고 케이던스는 그대로 견줌 · 페이스에는 어느 거리인지", not re.search("[▲▼]|비슷", row("거리")) and "비슷해요" in row("평균 케이던스\n") and re.match(r"평균 페이스\((트레드밀|워치) 거리\)", row("평균 페이스")) is not None, bf)
    ok("최고 기록: 페이스는 트레드밀 거리에서, 가장 긴 거리는 모두에서 · 어느 거리인지 적음", re.search(r"4\.8km\n[^\n]*워치 거리", be.replace("4.8\nkm", "4.8km")) is not None and re.search(r"10:00/km\n[^\n]*트레드밀 거리", be.replace("10:00\n/km", "10:00/km")) is not None, be)
    ok("나아진 정도는 트레드밀 거리만 · 그래프 아래에 바꾼 날", "트레드밀 거리만 · 처음 3번 → 최근 3번" in im and "11월 21일부터 트레드밀 거리예요" in im and "주간 시간" in im, im[-900:])
    n = J("[...document.querySelectorAll('#tpb .dtb .chart:not(.wkc2)')].map(x=>[x.querySelector('.hd2 b').textContent.split(' ·')[0],x.querySelector('.cv')?.textContent||'',x.querySelector('.hd2>span').textContent])")
    ok("페이스 그래프의 평균과 최고도 트레드밀 거리에서", any(x[0] == "페이스" and "10:00" in x[2] for x in n), n)
    ok("트레드밀에서만 달렸으면 장소 거르기가 없음", pg.locator("#tpb [data-rpl]").count() == 0)
    a = t(pg, "#tpb .tbl"); J("XRN=99;render()"); pg.wait_for_timeout(200); b = t(pg, "#tpb .tbl"); d = t(pg, "#tpb .tbl + .fine"); w = J("[$('#tpb .wkc2 .hd2').textContent,[...$$('#tpb .wkc2 .cv')].slice(-2).map(e=>e.textContent).join('')]")
    ok("기록 표: 어느 줄이 워치 거리인지(그 줄이 보일 때만 설명) · 주간 시간은 머리와 막대가 같은 표기", "워치 거리" not in a and "워치 거리" in b and "워치 거리는 트레드밀에서" in d and w[1] == "1시간 20분" and w[0].endswith("2번 · " + w[1]), [a, b[-90:], d, w])
    J("openSheet('ask')"); pg.wait_for_timeout(300); pg.fill("#askq", "가장 빨랐던 페이스"); pg.wait_for_timeout(300); a = t(pg, "#askr .aka"); pg.fill("#askq", "러닝 늘고 있어?"); pg.wait_for_timeout(300); b = t(pg, "#askr .aka"); J("closeSheet(true)")
    ok("답변도 같은 거리끼리", "10:00/km" in a and "트레드밀 거리로 적은 날만 봤어요" in b and "처음과 비슷해요" in b, [a, b])
    # 5. 주의: 섞여 있는 동안은 가장 긴 '시간'으로. 다 바뀌고 9주가 지나면 다시 거리로
    boot(pg, noon, store([run(n, 4.8) for n in range(20, 3, -2)] + [run(2, 4, dm=1), run(0, 5, mn=50, dm=1)]), Q); w = J("talkOf(tpOf('run'),xlOf('run').pop()).w")
    ok("해설의 주의: 최근 30일 가장 긴 40분보다 25%", "최근 30일 가장 긴 40분보다 25% 길었어요" in w and "달리는 시간은" in w, w)
    boot(pg, noon, store([run(n, 4.8) for n in range(90, 70, -2)] + [run(n, 4, dm=1) for n in range(62, 0, -2)]), Q); G = J("runSignals(tpOf('run'),xlOf('run')).map(g=>g.v+' '+g.d)")
    ok("다 바뀐 뒤에는 양을 다시 km로 봄", "km" in G[1] and "시간으로" not in G[1], G)
    boot(pg, noon, store([run(n, 5.2) for n in range(38, 10, -2)] + [run(n, 4.1, dm=1) for n in (8, 6, 4, 2)]), Q)
    k = J("(()=>{const st=cSt(),L=xlOf('run');return [[...new Set(L.map(e=>kindOf(st,e)))],st.long28,lsMy({my:'long'}).replace(/<[^>]+>/g,' ')]})()")
    ok("바꾼 뒤에도 예전 이지런이 롱런으로 바뀌지 않음 · 수업의 '다음 롱런'은 트레드밀 거리에서", k[0] == ["easy"] and k[1] == 4.1 and "4.5km 안쪽" in k[2], k)
    # 6. 그래프: 왼쪽 끝의 '최고'와 기준선의 글자가 겹치지 않음 · 좁은 화면
    for w in (402, 375):
        pg.set_viewport_size({"width": w, "height": 812}); boot(pg, noon, store([run(n, 4, dm=1, cad=171 if n == 23 else 166) for n in range(23, 0, -2)]), Q); J("pushTp('run');DETX=true;render()"); pg.wait_for_timeout(300)
        o = J(GLY, "#tpb svg.tpc")["ov"]
        J("openSheet('xr:run|new')"); pg.wait_for_timeout(350); q = J("(()=>{const b=$('#xrdm').getBoundingClientRect(),f=$('#xrdm').parentElement.getBoundingClientRect(),s=$('#xrsave').getBoundingClientRect();return [f.right-b.right,innerHeight-s.bottom]})()"); J("closeSheet(true)")
        ok(f"{w} 폭: 그래프의 글자가 서로 안 겹침 · 거리 이름이 칸 안에 · 남기기가 화면 안", o == [] and q[0] >= 0 and q[1] >= 0, [o, q])
    pg.set_viewport_size({"width": 402, "height": 874})


def num1223(pg):
    """12.2.3 그래프의 숫자: 막대마다 숫자가 있고, 어떤 기록이어도 글자끼리 겹치지 않는다(모두 지어낸 기록)"""
    J, now, Q = pg.evaluate, at(2026, 12, 22, 9, 0), {"sys7-pet": "off", "sys7-help": '{"hi":1}'}
    W, tx = "#tpb .wkc2", lambda c: pg.locator("#tpb .wkc2 svg text" + c).all_text_contents()

    def show(L, r="'run'"):
        boot(pg, now, L if isinstance(L, dict) else cstore(L, extra={"mhr": 196, "rhr": 60}), Q); J(f"pushTp({r});TPV='w';DETX=true;render()"); pg.wait_for_timeout(300)
    # 1. 가장 많은 주가 이번 주 바로 옆: 전에는 '최고'가 이번 주 숫자에 겹치고 나머지 주에는 숫자가 없었다
    show([("2026-12-08", 5.1, 41, 148, 3), ("2026-12-10", 4.4, 36, 150, 3), ("2026-12-15", 6.05, 50, 149, 3), ("2026-12-17", 6.2, 51, 151, 3), ("2026-12-21", 3, 25, 150, 3)])
    ok("막대마다 숫자: 9.5 · 12.25 · 3 · 최고는 그 숫자 위에 · 아래는 2주(12월) · 3주 · 이번 주", tx(".cv") == ["9.5", "12.25", "3"] and tx(".cb") == ["최고"] and tx(".cx") == ["2주", "12월", "3주", "이번 주"] and "주간 거리 · 3주" in t(pg, W) and "이번 주 1번 · 3km" in t(pg, W), [tx(""), t(pg, W)])
    p = J("(()=>{const q=(c,s)=>[...document.querySelectorAll('#tpb .wkc2 '+c)].find(e=>e.textContent===s).getBoundingClientRect(),a=q('text.cb','최고'),b=q('text.cv','12.25'),d=q('text.ca','평균');return [Math.abs(a.left+a.right-b.left-b.right)/2,b.top-a.top,d.left-q('text.cv','3').right]})()")
    ok("'최고'는 12.25 바로 위, '평균'은 점선이 끝나는 오른쪽", p[0] < 1 and 8 < p[1] < 22 and p[2] > 8, p)
    f = pg.locator("#tpb .dtb .chart:not(.wkc2)").filter(has_text="주 합계").first.inner_text()
    ok("평균은 끝난 두 주만(이번 주는 빼고) 10.88 · '변화 · 주'의 평균과 같음", tx(".ca") == ["평균", "10.88"] and "평균 10.88 km" in f, [tx(".ca"), f])
    g = J(GLY, "#tpb svg.tpc"); ok("한 화면의 그래프 모두: 겹친 글자 · 숫자 없는 막대 · 밖으로 나간 글자 · 선에 얹힌 글자 없음", g["n"] >= 5 and not (g["ov"] or g["nn"] or g["out"] or g["ln"]), g)
    # 2. 쉰 주는 0 · 거리를 안 적은 주는 – · 똑같이 많은 주가 둘이면 '최고' 없음
    show([("2026-11-10", 8, 64, 150, 3), ("2026-11-17", 6, 48, 150, 3), ("2026-12-01", None, 40, 150, 3), ("2026-12-08", 8, 64, 150, 3), ("2026-12-15", 7, 56, 150, 3)])
    ok("쉰 주와 이번 주는 0, 거리를 안 적은 주는 –, 평균은 거리를 아는 끝난 주로(29 ÷ 5 = 5.8) · 똑같이 8인 주가 둘이면 '최고' 없음", tx(".cv") == ["8", "6", "8", "7"] and tx(".cz") == ["0", "–", "0"] and tx(".ca") == ["평균", "5.8"] and tx(".cb") == [], tx(""))
    show([("2026-12-21", 3, 25, 150, 3)]); ok("첫 주: 막대 하나와 숫자 하나", tx("") == ["3", "이번 주"] and "주간 거리 · 1주" in t(pg, W), tx(""))
    # 3. 시간은 두 줄로(시간 / 분), 머리의 합과 같은 말 · 큰 볼륨도 겹치지 않음
    S = cstore([]); S["tp"] += [{"id": "yo", "n": "스트레칭", "c": 2, "m": ["min"]}, {"id": "b", "k": "bench", "n": "벤치프레스", "c": 5, "m": ["kg", "reps", "sets", "vol", "e1rm", "tr"]}]
    S["xl"]["yo"] = [{"id": f"y{i}", "d": d, "v": {"min": m}, "at": str(i)} for i, (d, m) in enumerate([("2026-12-08", 75), ("2026-12-15", 60), ("2026-12-21", 95)])]
    S["xl"]["b"] = [{"id": f"b{i}", "d": (datetime(2026, 11, 3) + timedelta(days=7 * i)).date().isoformat(), "v": {"kg": 80, "reps": 12, "sets": 10 + i, "vv": 960 * (10 + i), "tr": 12 * (10 + i), "e1": 112}, "at": str(i)} for i in range(8)]
    show(S, "'yo'"); a = tx(".cv"); ok("시간은 두 줄: 1시간 15분 · 1시간 · 1시간 35분 · 머리도 같은 말", a == ["1시간 ", "15분", "1시간", "1시간 ", "35분"] and "이번 주 1번 · 1시간 35분" in t(pg, W), [a, t(pg, W)])
    show(S, "'b'"); a = tx(".cv"); g = J(GLY, "#tpb svg.tpc"); ok("볼륨 16,320처럼 긴 숫자: 막대마다 있고 겹치지 않음(들어가는 만큼만 주를 둠)", a[-1] == "16,320" and len(a) >= 5 and all("," in x for x in a) and not (g["ov"] or g["nn"] or g["out"] or g["ln"]), [a, g])
    a = J("[...[...document.querySelectorAll('#tpb .dtb .chart')].find(c=>c.textContent.startsWith('무게 ')).querySelectorAll('svg text:not(.cx)')].map(e=>e.textContent)"); ok("선 그래프: 무게가 모두 80이면 '최고' 없이 마지막 값만", a == ["80"], a)
    # 4. 무작위 기록: 넓은 화면과 좁은 화면
    RND = r"""([N,seed,w])=>{let s=seed;const R=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},ri=(a,b)=>a+Math.floor(R()*(b-a+1)),p=tpOf('run'),T0=TODAY,L0=S.xl.run,h=$('#tpb');let n=0,b=0;const bad=[];
      for(let i=0;i<N;i++){TODAY=addD(T0,-ri(0,370));const L=[],per=ri(1,6),base=1+R()*11,mx=R()<.3?ri(3,40):-1,end=R()<.2?ri(3,70):0;for(let k=ri(0,14)*7+ri(0,6);k>=end;k--)if(R()<per/7){const km=+(base*(.5+R())).toFixed(2),v={km,min:+(km*(6+R()*5)).toFixed(2),hr:ri(118,185),cad:ri(150,182)};if(R()<.05)delete v.km;if(R()<.1)delete v.hr;const d=addD(TODAY,-k);L.push(Object.assign({id:'z'+k,d,v,fl:ri(1,6),at:d+'T09:00:00.000Z'},k<mx?{pl:'t',dm:1}:R()<.4?{pl:'t'}:{}))}if(!L.length)continue;
        S.xl.run=L;REV++;for(const v of['r','w','m']){TPV=v;h.innerHTML='<div class="dtb">'+wkChartHTML(p,L)+flowHTML(p,L,['eff','km','pace','cad'])+'</div>';const g=GL('#tpb svg.tpc');n+=g.n;b+=g.b;['ov','nn','out','ln'].forEach(k=>g[k].forEach(x=>bad.push(k+' #'+i+v+' '+x)));if(v==='w'){const a=[...h.querySelectorAll('.wkc2 .ca')].slice(1).map(e=>e.textContent).join(''),c=[...h.querySelectorAll('.chart:not(.wkc2)')].find(e=>e.textContent.startsWith('거리')),m=c&&/평균 ([\d.]+) km/.exec(c.querySelector('.hd2').textContent);if(a&&/주간 거리/.test(h.textContent)&&(!m||m[1]!==a))bad.push('평균 #'+i+' '+a+' / '+(m&&m[1]))}}}
      TODAY=T0;S.xl.run=L0;REV++;return[n,b,bad.length,bad.slice(0,6)]}"""
    show([("2026-12-15", 5, 40, 150, 3)]); J("g=>{window.GL=eval('('+g+')')}", GLY)
    for w, sd in ((402, 11), (375, 29)):
        pg.set_viewport_size({"width": w, "height": 874}); r = J(RND, [40, sd, w]); ok(f"무작위 기록 40벌({w} 폭): 겹친 글자 · 숫자 없는 막대 · 밖으로 나간 글자 · 선에 얹힌 글자 0 · 두 곳의 평균이 같음", r[0] > 250 and r[1] > 600 and r[2] == 0, r)
    pg.set_viewport_size({"width": 402, "height": 874})
    # 5. 선 그래프: 마지막 값과 심박은 선이 끝나는 오른쪽 · 빠르게 달린 날이 이어지면 이름표는 하나
    L = [("2026-12-01", 3.6, 34, 148, 3), ("2026-12-03", 3.6, 35, 148, 3), ("2026-12-05", 3.6, 33, 147, 3), ("2026-12-08", 3.6, 34, 148, 3)] + [(f"2026-12-{d}", 4.2, m, 170, 5) for d, m in ((10, 38.5), (12, 37.5), (14, 39.5), (16, 38.5), (19, 38), (21, 39))]
    show(L); J("TPV='r';render()"); pg.wait_for_timeout(200)
    q = J("(()=>{const C=[...document.querySelectorAll('#tpb .dtb .chart:not(.wkc2)')],e=C.find(c=>c.textContent.startsWith('심박당 거리')),p=C.find(c=>c.textContent.startsWith('페이스')),x=[...p.querySelectorAll('.pt0 .jb')].map(b=>b.getBoundingClientRect().right),v=[...p.querySelectorAll('.cv')].map(t=>[t.textContent,Math.round(t.getBoundingClientRect().left)]),h=p.querySelector('.co').getBoundingClientRect().left;return [e.querySelectorAll('.dm').length,[...e.querySelectorAll('.ctg text')].map(t=>t.textContent),Math.max(...x),v,h]})()")
    ok("심박당 거리: 이어진 템포런 여섯은 회색 점 여섯 · 이름표 하나 / 페이스: 마지막 값과 심박은 마지막 점 오른쪽 · 최고도 있음", q[0] == 6 and q[1] == ["템포런"] and q[3][0][0] == "9:17" and q[3][0][1] > q[2] and q[4] > q[2] and q[3][1][0] == "최고 8:56" and q[3][1][1] < q[2], q)
    # 6. 펼치는 순간에는 숫자들도 막대를 따라 나중에 · 고양이는 숫자를 밟고 서서 가리지 않음
    boot(pg, now, cstore([("2026-12-08", 5.1, 41, 148, 3), ("2026-12-15", 6.05, 50, 149, 3), ("2026-12-21", 3, 25, 150, 3)]), {"sys7-help": '{"hi":1}', "sys7-pet": "2026-12-22"}); J("pushTp('run');document.querySelector('#dtx').click()"); pg.wait_for_timeout(120)
    ok("펼치는 순간: 숫자 · 최고 · 평균이 함께 나타남", J("[...document.querySelectorAll('#tpb .wkc2 svg text:not(.cx)')].every(e=>e.classList.contains('lb'))"))
    pg.wait_for_timeout(1300); r = J("""()=>{const s=$('#tpb .wkc2 svg');s.scrollIntoView({block:'center'});const A=exRidge(),R=PET.R*.9,o=[];if(!A||A[0].s!==s)return null;const T=[...s.querySelectorAll('text:not(.cx)')].map(e=>{const r=e.getBoundingClientRect(),h=r.height*.2;return[e.textContent,r.left,r.top+h,r.right,r.bottom-h]});
      A.forEach((q,i)=>T.forEach(w=>{const a=Math.max(w[1]-q.x,0,q.x-w[3]),b=Math.max(w[2]-q.y+PET.R,0,q.y-PET.R-w[4]);if(a*a+b*b<R*R)o.push(i+' '+w[0])}));return[A.length,A.every(q=>q.up),o]}""")
    ok("고양이의 등산: 막대마다 숫자 위를 밟고, 설 때 가리는 숫자가 없음", r is not None and r[0] == 3 and r[1] and r[2] == [], r)


def main():
    names = sys.argv[1].split(",") if len(sys.argv) > 1 and sys.argv[1] != "all" else None
    srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "-d", str(APP)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(executable_path=CHROME)
            for name, fn in [("처음", onboard), ("오늘", today), ("하루 틀", frame), ("큰 그림·일정", cal), ("큰 그림·그날", big), ("기록", rec), ("러닝", runs), ("챙김", chk), ("수업", learn), ("브리핑", briefsec), ("한눈에", glancesec), ("흉내 고침", lifefix), ("해설", talksec), ("점검 9.0.1", fix901), ("달력 탭", caltab), ("운동 중", livesec), ("운동 탭 10.1", tab101), ("코치 한 줄", coach101), ("빠르게 달린 날", run1012), ("같은 것끼리", cmp102), ("맑은 유리", glass105), ("고정된 바탕", bg106), ("주차", wk107), ("기간 띠", span108), ("번쩍임", fx109), ("오늘 시계", clk1011), ("여는 화면", spl1012), ("체감 보정", hr1013), ("여는 화면 움직임", spl1013), ("산 움직임", mtn1013), ("쌓이는 하늘", sky1014), ("차오르기", rise1014), ("따라다니는 위치 바", hold1015), ("빠르기 11.1", fast1110), ("움직이는 우주", live1120), ("유리 방울", drop1100), ("배경 네 장", bg1100), ("읽히는 글자", read1015), ("달력 글자", chip1014), ("트랙 · 탭 막대", trk1014), ("오늘 계획", plan10), ("세트", sets), ("지우기", deletes), ("8.7", fix87), ("띠", sbar), ("유리", glass), ("확대", zoomfix), ("날씨·하늘", wxsec), ("설정", settings), ("화면", layout), ("숨은 별", egg1130), ("시계 친구", pet1140), ("친구의 몸", pet1150), ("점잖게 걷기", pet1161), ("장면과 장난", pet1170), ("몸의 물리와 탐험", pet1180), ("시계 안의 고양이", cat1200), ("밤의 고양이", night1201), ("들렀다 가는 손님", visit1210), ("평가 얼굴", face1160), ("성장", grow1220), ("거리를 본 곳", dm1221), ("그래프 숫자", num1223)]:
                if names and name not in names and fn.__name__ not in names:
                    continue
                ctx = b.new_context(viewport={"width": 402, "height": 874}, timezone_id="Asia/Seoul", locale="ko-KR", accept_downloads=True, service_workers="block")
                pg = ctx.new_page()
                pg.on("pageerror", lambda e, n=name: errors.append(f"{n} pageerror: {e}"))
                pg.on("console", lambda m, n=name: errors.append(f"{n} console.{m.type}: {m.text}") if m.type in ("error", "warning") and "Failed to load" not in m.text and "ERR_" not in m.text and "GL Driver Message" not in m.text else None)
                pg.goto(U)
                try:
                    fn(pg, ctx) if fn in (settings, layout, wxsec, glass, sbar, fix87, clk1011, spl1012, spl1013, mtn1013, sky1014, bg1100, live1120, egg1130, pet1140, pet1150, pet1161, pet1170, pet1180, cat1200, night1201, visit1210, face1160) else fn(pg)
                except Exception as e:
                    import traceback
                    tl = [f"{fr.lineno}" for fr in traceback.extract_tb(e.__traceback__) if "ui7" in fr.filename]
                    errors.append(f"{name} harness (줄 {'>'.join(tl[-2:])}): {type(e).__name__}: {str(e)[:300]}")
                    pg.screenshot(path=str(OUT / f"fail_{fn.__name__}.png"))
                ctx.close()
            b.close()
    finally:
        srv.terminate()
    bad = [x for x in checks if not x[1]]
    print(f"checks {len(checks) - len(bad)}/{len(checks)} · errors {len(errors)}")
    for e in errors:
        print("ERR", e[:500])


if __name__ == "__main__":
    main()
