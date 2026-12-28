"""오르다를 날마다 따라 쓰기: 날마다 열고, 일정을 넣고, 그날을 매기고, 운동을 남긴다.  python3 bot7.py [포트] [마지막 날 2027-01-10]"""
import json, random, re, subprocess, sys, time, os
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from playwright.sync_api import sync_playwright
from common import APP, CHROME, OUT as SHOTS

K = timezone(timedelta(hours=9))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8830
LAST = date.fromisoformat(sys.argv[2]) if len(sys.argv) > 2 else date(2027, 3, 15)
U = f"http://localhost:{PORT}/index.html"
OUT = SHOTS / "bot"; OUT.mkdir(parents=True, exist_ok=True)
START = date(2026, 12, 12)
DDAY = date(2027, 5, 12)
issues, errors = [], []
stats = {"days": 0, "skipped": 0, "toggles": 0, "events": 0, "ev_del": 0, "rates": 0, "runs": 0, "jumps": 0, "logs": 0, "checks": 0, "coach": 0, "rests": 0, "nudges": 0}


def save(pg):
    """11.4 평소와 너무 다른 숫자면 한 번 멈춘다: 맞다고 하고 다시 저장"""
    pg.click("#xrsave"); pg.wait_for_timeout(300)
    if pg.locator("#xodd").count() and pg.locator("#sheet").is_visible():
        pg.click("#oddok"); pg.wait_for_timeout(120); pg.click("#xrsave"); pg.wait_for_timeout(300)
        if pg.locator("#xodd").count() and pg.locator("#sheet").is_visible():
            pg.click("#oddok"); pg.wait_for_timeout(120); pg.click("#xrsave"); pg.wait_for_timeout(300)


def say(pg):
    try:
        pg.wait_for_function("(()=>{const n=PET.nt;return !!(n&&n.m==='rest'&&PET.say&&PET.say.id.startsWith('talk')&&!SHEET.length)})()", timeout=11000)
    except Exception:
        pass
    return pg.locator("#pnt").inner_text() if pg.locator("#pnt").count() else ""


def issue(d, where, msg):
    issues.append((d.isoformat(), where, msg))
    print(f"ISSUE {d} [{where}] {msg}", flush=True)


def at(d, h, m=0):
    return datetime(d.year, d.month, d.day, h, m, tzinfo=K) + timedelta(days=0)


def st(pg):
    return pg.evaluate("JSON.parse(localStorage.getItem('sys7')||'null')")


def still(pg):
    try:
        pg.wait_for_function("!document.querySelector('[data-cnt]')", timeout=2000)
    except Exception:
        pass


def c(pg, sel, w=120):
    pg.locator(sel).first.click()
    pg.wait_for_timeout(w)
    still(pg)


def closeall(pg):
    for _ in range(3):
        if pg.locator("#modal").is_visible():
            pg.click("#mno"); pg.wait_for_timeout(150)
        if pg.locator("#sheet").is_visible():
            pg.evaluate("closeSheet(true)"); pg.wait_for_timeout(120)
        if pg.locator("#live").is_visible():
            pg.evaluate("LIVEX=null;liveHide()"); pg.wait_for_timeout(80)


def tab(pg, v):
    closeall(pg)
    if pg.locator(f"#v-{v}").is_visible():
        pg.evaluate("scrollTo(0,0)"); pg.wait_for_timeout(60)
    else:
        c(pg, f'#nav [data-v="{v}"]', 200)
    if v == "rec" and pg.locator("#v-tp").is_visible():
        c(pg, "#tpback", 250)
    if v == "rec" and pg.locator('.grpc button.on:not([data-grpf=""])').count():
        c(pg, '.grpc [data-grpf=""]', 150)


def coach_model(S, ds):
    """코치가 보는 것을 따로 셈: 비운 날(쉬는 날로 남긴 날은 빼고) · 연속 · 최근 4주 가장 긴 거리"""
    run = [p for p in S["tp"] if p.get("k") == "run"][0]
    R = sorted([e for e in S["xl"].get(run["id"], []) if "km" in e["v"] or "min" in e["v"]], key=lambda e: (e["d"], e.get("at", "")))
    P = [e for e in R if e["d"] < ds]
    lg = S.get("coach", {}).get("log", {})
    td = date.fromisoformat(ds)
    if not P:
        return {"nudge": False, "streak": 0, "long28": None, "gap": None, "rid": run["id"]}
    last = date.fromisoformat(P[-1]["d"])
    ex = set()
    for k0, g in lg.items():
        if g.get("a") != "rest" or k0 <= last.isoformat(): continue
        n = 3 if g.get("why") in ("sick", "hurt", "time") else 0
        for i in range(n + 1): ex.add((date.fromisoformat(k0) + timedelta(i)).isoformat())
    idle = sum(1 for i in range(1, (td - last).days) if (last + timedelta(i)).isoformat() not in ex)
    ill = any(g.get("a") == "rest" and g.get("why") in ("sick", "hurt") and (td - timedelta(4)).isoformat() <= k0 < ds and k0 > last.isoformat() for k0, g in lg.items())
    nudge = idle >= 3 and not any(e["d"] == ds for e in R) and ds not in lg and not ill
    streak, k = 0, td - timedelta(1)
    days = {e["d"] for e in P}
    while k.isoformat() in days:
        streak += 1; k -= timedelta(1)
    k28 = [e["v"]["km"] for e in P if e["d"] >= (td - timedelta(28)).isoformat() and "km" in e["v"]]
    return {"nudge": nudge, "streak": streak, "long28": max(k28) if k28 else None, "gap": (td - last).days, "rid": run["id"]}


def tier_of(sc):
    return "빛남" if sc >= 5 else "맑음" if sc >= 2 else "보통" if sc >= -1 else "흐림" if sc >= -4 else "어둠"


def gid_of(S):
    return [k for k, v in S["ev"].items() if v.get("link")][0]


def expect_tier(S, d, gid):
    """가장 최근 평가 세 번의 합 (평가 안 한 날은 건너뜀)."""
    x = S["ev"][gid]
    ds = sorted((t for t, v in S["rate"].items() if x["at"] <= t <= d.isoformat() and gid in v), reverse=True)[:3]
    return tier_of(sum(S["rate"][t][gid] for t in ds))


def CALM_of(pg):
    return pg.evaluate("CALM")


def open_more(pg):
    if pg.locator('#rbody .tmore[aria-expanded="false"]').count():
        c(pg, "#rbody .tmore", 200)


def open_tp(pg, tid):
    if not pg.locator(f'#rbody [data-tp="{tid}"]').count():
        open_more(pg)
    c(pg, f'#rbody [data-tp="{tid}"]', 300)


def ensure_topic(pg, tpn, take=None):
    tp = [p for p in st(pg)["tp"] if p["n"] == tpn]
    if not tp:
        open_more(pg)
        c(pg, '#rbody .tfoot [data-open="cat"]', 300)
        if take:
            c(pg, f'#shc [data-take="{take}"]', 300)
        else:
            c(pg, '#shc [data-open="tpe:new"]', 300); pg.fill("#tpn", tpn); c(pg, "#tpsave", 300)
        tp = [p for p in st(pg)["tp"] if p["n"] == tpn]
    closeall(pg)
    return tp[0]["id"]


def play(pg, d, rng):
    ds = d.isoformat()
    if d != START and rng.random() < 0.06:
        stats["skipped"] += 1
        return
    stats["days"] += 1
    # 아침에 연다
    pg.clock.set_fixed_time(at(d, 7, rng.randint(0, 40)))
    pg.reload(); pg.wait_for_timeout(180)
    closeall(pg)
    title = pg.locator("#ttitle").inner_text()
    want = f"{d.month}월 {d.day}일"
    if not title.startswith(want):
        issue(d, "제목", f"{title} ≠ {want}")
    n = (DDAY - d).days
    lab = f"D-{n}" if n > 0 else "D-DAY" if n == 0 else f"D+{-n}"
    if n >= 0 and lab not in pg.locator("#tdd").inner_text():
        issue(d, "그날", f"{lab} 없음: {pg.locator('#tdd').inner_text()[:80]}")
    if n < 0 and "D+" in pg.locator("#tdd").inner_text():
        issue(d, "그날", f"지난 목표가 오늘 탭에 남음: {pg.locator('#tdd').inner_text()[:80]}")
    if re.search(r"\d+:\d\d:\d\d", pg.locator("#nowc").inner_text()):
        issue(d, "지금", "초 단위가 보임")
    if pg.locator("#dial svg").count() != 1:
        issue(d, "시계판", "없음")
    S = st(pg)
    want_rows = sum(1 for r in S["rt"] if r.get("on", True) is not False and (not r.get("days") or d.isoweekday() % 7 in r["days"]))
    nev = pg.evaluate(f"evOn('{ds}').length")
    pill = pg.locator("#tevb").inner_text() if pg.locator("#tevb").is_visible() else ""
    if (nev and f"일정 {nev}" not in pill) or (not nev and pill):
        issue(d, "오늘 일정", f"단추 '{pill}' ≠ 일정 {nev}")
    if nev and rng.random() < 0.3:
        c(pg, "#tevb", 300)
        rows = pg.locator("#shc .xrow").count()
        if rows != nev:
            issue(d, "오늘 일정", f"창의 줄 {rows} ≠ 일정 {nev} (루틴은 빼고)")
        closeall(pg)
    nrt = pg.evaluate("todayItems().filter(x=>x.kind==='rt').length")
    if nrt != want_rows:
        issue(d, "하루 틀", f"오늘 하루 틀 {nrt} ≠ {want_rows}")
    if pg.locator("[data-tog]").count() or "했어요" in pg.locator("#nowc").inner_text():
        issue(d, "하루 틀", "체크 단추가 남음")
    if st(pg)["day"]:
        issue(d, "하루 틀", "체크 기록이 남음")
    stats["checks"] += 4
    stats["toggles"] += nrt
    # 가끔 일정
    if rng.random() < 0.18:
        tab(pg, "cal")
        c(pg, "#caladd", 300)
        if pg.locator("#evt").count() == 0:
            c(pg, '#shc [data-open^="eve:new"]', 300)
        name = rng.choice(["스터디", "친구와 약속", "가족 저녁", "병원", "알바"]) + f" {d.day}"
        pg.fill("#evt", name)
        when = d + timedelta(days=rng.randint(0, 20))
        pg.fill("#evd", when.isoformat())
        if rng.random() < 0.25:
            c(pg, "#evad")
            if rng.random() < 0.5:
                pg.fill("#evd2", (when + timedelta(days=rng.randint(1, 3))).isoformat())
        else:
            pg.fill("#eva", f"{rng.randint(8, 22):02d}:{rng.choice([0, 30]):02d}")
        rep = rng.choice(["n", "n", "n", "w", "w2", "m", "d"])
        c(pg, f'[data-rep="{rep}"]', 60)
        if rep != "n" and rng.random() < 0.5:
            pg.fill("#evu", (when + timedelta(days=rng.randint(10, 60))).isoformat())
        if rng.random() < 0.7:
            c(pg, f'#shc [data-col="{rng.randint(1, 8)}"]', 60)
        c(pg, "#evsave", 250)
        closeall(pg)
        if not any(v["t"] == name for v in st(pg)["ev"].values()):
            issue(d, "일정", f"{name} 저장 안 됨")
        stats["events"] += 1
        if pg.evaluate(f"evOn('{when.isoformat()}').some(e=>e.t==='{name}')") is not True:
            issue(d, "일정", f"{name} 이 {when} 에 안 보임")
        tab(pg, "today")
    if rng.random() < 0.05 and st(pg)["ev"]:
        tab(pg, "cal")
        S = st(pg)
        cand = [(k, v) for k, v in S["ev"].items() if not v.get("link")]
        if not cand:
            tab(pg, "today")
            return
        eid, e = rng.choice(cand)
        pg.evaluate(f"CALD='{e['d']}';CALM='{e['d'][:7]}';CALV='m';render()")
        pg.wait_for_timeout(150)
        btn = pg.locator(f'.dayl [data-open^="ev:{eid}|"]')
        if btn.count():
            btn.first.click(); pg.wait_for_timeout(300)
            c(pg, "#evdel", 200)
            if pg.locator("#modal").is_visible():
                c(pg, '#modal [data-mi="1"]' if pg.locator('#modal [data-mi="2"]').count() else "#mok", 250)
            if eid in st(pg)["ev"]:
                issue(d, "일정", "지우기 안 됨")
            stats["ev_del"] += 1
        closeall(pg)
        tab(pg, "today")
    # 러닝: 운동 탭 러닝 칸 → 기록 → 해설 (처방 · 재촉 없음)
    if rng.random() < 0.45:
        tab(pg, "rec")
        S = st(pg); M = coach_model(S, ds)
        if "dot" in (pg.get_attribute('#nav [data-v="rec"]', "class") or ""):
            issue(d, "해설", "아래 탭에 재촉 점이 있음")
        if pg.locator("#rbody .rhero, #rbody .tdc, #rbody .cc").count():
            issue(d, "해설", "처방 카드가 남아 있음")
        rid = M["rid"]
        last = max([e["d"] for e in S["xl"].get(rid, [])] + [""] + [e["d"] for k, L in S["xl"].items() for e in L])
        recent = last >= (date.fromisoformat(ds) - timedelta(days=1)).isoformat()
        if pg.locator("#rbody .talk").count() or pg.locator("#rbody .mot").count():
            issue(d, "운동 탭", "해설 카드나 코치 줄이 있음(친구가 맡아야 함)")
        if pg.locator("#rbody [data-fav], #rbody .star").count():
            issue(d, "운동 탭", "별표가 남아 있음")
        f28 = (date.fromisoformat(ds) - timedelta(days=27)).isoformat()
        want = [p["id"] for p in S["tp"] if any(f28 <= e["d"] <= ds for e in S["xl"].get(p["id"], []))]
        got = pg.evaluate("[...document.querySelectorAll('#rbody .tpg .tpt')].map(b=>b.dataset.tp)")
        if want and sorted(got) != sorted(want) and not S.get("grp"):
            issue(d, "운동 탭", f"자주 하는 종목 {got} ≠ 최근 4주 {want}")
        open_tp(pg, rid)
        if pg.get_attribute('#tpb .pseg [data-rtab="s"]', "aria-pressed") != "true" or pg.locator('#tpb [data-rtab="c"]').count():
            issue(d, "러닝", "통계가 먼저 열리지 않거나 코치 탭이 남음")
        if rng.random() < 0.75:
            pg.locator('#tpact [data-open$="|new"]').first.click(); pg.wait_for_timeout(300)
            if pg.input_value("#xrmn") != "":
                issue(d, "러닝", "기록 창에 제안이 미리 채워짐")
            km = round(3 + stats["runs"] * 0.05 + rng.random(), 2)
            pg.fill('#xrf [data-xm="km"]', str(km)); pg.fill("#xrmn", str(round(km * (6.5 - stats["runs"] * 0.01)))); pg.fill('#xrf [data-xm="hr"]', str(170 - stats["runs"] // 4)); pg.fill('#xrf [data-xm="cad"]', str(160 + rng.randint(0, 12)))
            if rng.random() < 0.3:
                c(pg, '#xrf [data-xpl="t"]', 40)
            c(pg, f'#xrf [data-xfl="{rng.randint(1, 6)}"]', 40)
            save(pg)
            stats["runs"] += 1; stats["coach"] += 1
            if len(st(pg)["xl"].get(rid, [])) != stats["runs"]:
                issue(d, "운동", f"기록 수 {len(st(pg)['xl'].get(rid, []))} ≠ {stats['runs']}")
            tt = say(pg)
            if "해설가 · " not in tt:
                issue(d, "해설", f"남긴 뒤 해설 없음: {tt[:60]}")
            if re.search(r"undefined|NaN|null", tt + pg.locator("#tpb .talk").inner_text()):
                issue(d, "해설", f"빈 값: {tt[:80]}")
            if "해설 · 오늘" not in pg.locator("#tpb .talk").inner_text():
                issue(d, "해설", "통계 맨 위 해설이 방금 기록이 아님")
            if "최근 4주" not in pg.locator("#tpb .gl").inner_text():
                issue(d, "러닝", "최근 4주 카드 없음")
            pg.evaluate("DETX=true;render()"); pg.wait_for_timeout(120)   # 12.2: 세 신호 · 주간 그래프는 '자세한 숫자와 그래프' 안에 있다
            if pg.locator("#tpb .dtb .sg").count() < 3:
                issue(d, "러닝", f"신호 {pg.locator('#tpb .dtb .sg').count()}")
            if pg.locator("#tpb .dtb .wkc2").count() != 1:
                issue(d, "운동", "주간 그래프 없음")
            if pg.locator("#tpb .dtb .chart:not(.wkc2)").count() != 4:
                issue(d, "운동", f"그래프 {pg.locator('#tpb .dtb .chart:not(.wkc2)').count()}")
            if stats["runs"] >= 3 and "최고 기록" not in pg.locator("#tpb").inner_text():
                issue(d, "운동", "최고 기록 없음")
            if stats["runs"] >= 4 and pg.locator("#tpb .imp li").count() < 4 and pg.locator("#tpb [data-rpl]").count() == 0:
                issue(d, "러닝", f"나아진 정도 {pg.locator('#tpb .imp li').count()}")
            if pg.evaluate("document.documentElement.scrollWidth-innerWidth") > 0:
                issue(d, "러닝", "넘침")
        c(pg, "#tpback", 250)
        if not pg.locator("#v-rec").is_visible():
            issue(d, "운동", "뒤로 가기가 안 됨")
        closeall(pg)
        tab(pg, "today")
    # 줄넘기 2단: 직접 만든 종목 (시간만 적음) · 가끔 별표
    if rng.random() < 0.3:
        tab(pg, "rec")
        tid = ensure_topic(pg, "줄넘기 2단")
        open_tp(pg, tid)
        c(pg, '#tpb [data-open$="|new"]', 300)
        mins = rng.randint(20, 120)
        pg.fill("#xrh", str(mins // 60)); pg.fill("#xrmn", str(mins % 60)); save(pg)
        L = [x for x in st(pg)["xl"].get(tid, []) if x["d"] == ds]
        if not L or L[-1]["v"].get("min") != mins:
            issue(d, "줄넘기", f"기록 {L[-1:] if L else '없음'} ≠ {mins}분")
        if pg.locator("#sheet").is_visible():
            issue(d, "줄넘기", "남긴 뒤 창이 남음")
        if pg.locator("#nav").is_hidden() or pg.evaluate("document.body.classList.contains('kb')"):
            issue(d, "아래 탭", "기록 뒤 아래 탭이 숨음")
        if pg.locator("#tpact [data-fav]").count():
            issue(d, "종목 화면", "별표가 남아 있음")
        stats["jumps"] += 1
        c(pg, "#tpback", 250)
        closeall(pg)
        tab(pg, "today")
    # 근력: 운동하면서 적기 (계획 · 묶음 → 세트마다 적고 쉬기 → 정한 세트를 채우면 다음 종목 → 끝내기)
    if rng.random() < 0.35:
        tab(pg, "rec")
        ids = [ensure_topic(pg, "벤치프레스", "bench"), ensure_topic(pg, "팔굽혀펴기", "pu"), ensure_topic(pg, "플랭크", "plank")]
        tab(pg, "rec")
        S = st(pg)
        if S.get("live"):
            issue(d, "운동 중", "지난 운동이 열린 채로 남음")
            pg.evaluate("commit(s=>{s.live=null})")
        if not S.get("grp") and rng.random() < 0.5:
            open_more(pg); c(pg, '#rbody .tfoot [data-open="grp:new"]', 300); pg.fill("#grpn", "가슴 하는 날")
            for i in ids[:2]:
                c(pg, f'#shc [data-gtp="{i}"]', 80)
            c(pg, "#grpsave", 300)
            if not st(pg).get("grp"):
                issue(d, "묶음", "만들기 안 됨")
        if st(pg).get("grp") and rng.random() < 0.5:
            g = st(pg)["grp"][0]
            c(pg, f'.grpc [data-grpf="{g["id"]}"]', 200); c(pg, f'[data-lgrp="{g["id"]}"]', 400)
        else:
            if pg.locator('.grpc [data-grpf=""]').count():
                c(pg, '.grpc [data-grpf=""]', 200)
            c(pg, '#rbody .sech [data-open="lplan"]', 300)
            pick = ids[:] if rng.random() < 0.4 else ids[:2]
            rng.shuffle(pick)
            for i in pick:
                c(pg, f'#shc [data-pla="{i}"]', 80)
            if rng.random() < 0.5:
                c(pg, f'#shc [data-pln="{pick[0]}|{rng.choice([-1, 1])}"]', 80)
            c(pg, "#plgo", 400)
        L = st(pg).get("live")
        if not L or not pg.locator("#live").is_visible():
            issue(d, "운동 중", "시작이 안 됨")
        else:
            plan = dict(L["n"]); order = list(L["ps"])
            kg = 40 + stats.get("lifts", 0)
            for step in range(40):
                L = st(pg)["live"]
                cur = L["ps"][L["i"]]
                have = {i: len(next((e for e in st(pg)["xl"].get(i, []) if e["id"] == L["rid"].get(i)), {"s": []})["s"]) for i in order}
                if all(have[i] >= plan[i] for i in order):
                    break
                if have[cur] >= plan[cur]:
                    issue(d, "운동 중", f"다 한 종목({cur})에 머묾")
                    break
                if rng.random() < 0.08 and pg.locator("#live .lvnx").count():
                    c(pg, "#live .lvnx", 150); continue
                for k, v in (("kg", kg), ("r", rng.randint(6, 12)), ("sec", rng.choice([30, 45, 60]))):
                    if pg.locator(f'#live [data-lk="{k}"]').count() and (not pg.input_value(f'#live [data-lk="{k}"]') or rng.random() < 0.2):
                        pg.fill(f'#live [data-lk="{k}"]', str(v))
                c(pg, "#lvlog", 150)
                n1 = len(next((e for e in st(pg)["xl"].get(cur, []) if e["id"] == st(pg)["live"]["rid"].get(cur)), {"s": []})["s"])
                if n1 != have[cur] + 1:
                    issue(d, "운동 중", f"세트가 안 들어감 {cur} {have[cur]} → {n1}")
                    break
                L2 = st(pg)["live"]
                if n1 == plan[cur]:
                    left = [i for i in order if i != cur and have[i] < plan[i]]
                    if left and L2["ps"][L2["i"]] == cur:
                        issue(d, "운동 중", "정한 세트를 채웠는데 다음 종목이 안 뜸")
                    if not left and L2["rest"] is not None:
                        issue(d, "운동 중", "모두 했는데 쉬는 시간이 돎")
                if L2["rest"] and rng.random() < 0.5:
                    c(pg, "#lrstop", 80)
                if rng.random() < 0.04:
                    pg.reload(); pg.wait_for_timeout(250)
                    if not pg.locator("#live").is_visible():
                        issue(d, "운동 중", "다시 열었는데 이어지지 않음")
                        break
            if pg.locator("#live .lvall").count() != 1:
                issue(d, "운동 중", "다 했다는 알림 없음")
            c(pg, "#lvend", 300)
            sm = pg.locator("#live").inner_text()
            if "수고했어요" not in sm or re.search(r"undefined|NaN|null", sm):
                issue(d, "운동 중", f"끝 화면: {sm[:80]}")
            c(pg, "#lvclose", 300)
            S = st(pg)
            if S.get("live") is not None or pg.locator("#live").is_visible() or pg.locator("#lbar").is_visible():
                issue(d, "운동 중", "끝냈는데 남음")
            for i in order:
                p0 = next(p for p in S["tp"] if p["id"] == i)
                E = [e for e in S["xl"].get(i, []) if e["d"] == ds]
                if len(E) != 1 or len(E[0].get("s", [])) != plan[i] or E[0]["v"].get("sets") != plan[i]:
                    issue(d, "운동 중", f"{p0['n']} 오늘 기록 {[len(e.get('s', [])) for e in E]} ≠ {plan[i]}세트")
            stats["lifts"] = stats.get("lifts", 0) + 1
        closeall(pg)
        tab(pg, "today")
    # 챙김: 가끔 더하고, 가끔 다 한다. '챙길 것'은 안 한 것 + 오늘 다 한 것
    if rng.random() < 0.25:
        tab(pg, "cal")
        pg.evaluate("CALD=TODAY;CALM=TODAY.slice(0,7);CALV='m';render()"); pg.wait_for_timeout(100)
        c(pg, "#caladd", 300); c(pg, '#shc [data-addk="k"]', 250)
        pg.fill("#ckt", f"챙김 {d.month}/{d.day}"); pg.fill("#ckd", (d + timedelta(days=rng.randint(-1, 10))).isoformat()); c(pg, "#cksave", 250)
        stats["cks"] = stats.get("cks", 0) + 1
        closeall(pg)
    tab(pg, "cal")
    S = st(pg)
    pend = [x for x in S.get("ck", []) if not x.get("done")]
    if pend and rng.random() < 0.35:
        x = rng.choice(pend)
        btn = pg.locator(f'#ctodo [data-ckt="{x["id"]}"]')
        if btn.count():
            btn.first.click(); pg.wait_for_timeout(150)
            if [y for y in st(pg)["ck"] if y["id"] == x["id"]][0].get("done") != ds:
                issue(d, "챙김", "다 했어요가 저장 안 됨")
    S = st(pg)
    want = sorted([x["t"] for x in S.get("ck", []) if not x.get("done") or x.get("done") == ds])
    got = sorted(pg.locator("#ctodo .ckr .nm b").all_inner_texts())
    if want != got:
        issue(d, "챙김", f"챙길 것 {got} ≠ {want}")
    late = [x for x in S.get("ck", []) if not x.get("done") and x["d"] < ds]
    if pg.locator("#ctodo .ckr.late").count() != len(late):
        issue(d, "챙김", f"기한 지남 {pg.locator('#ctodo .ckr.late').count()} ≠ {len(late)}")
    # 저녁: 그날 평가
    pg.clock.set_fixed_time(at(d, 22, 10)); pg.evaluate("render()"); pg.wait_for_timeout(80)
    if d < DDAY and rng.random() < 0.85:
        v = rng.choice([2, 1, 1, 2, -1, 1, -2])
        c(pg, f'#crate [data-v="{v}"]', 100)
        stats["rates"] += 1
        if st(pg)["rate"].get(ds, {}).get(gid_of(st(pg))) != v:
            issue(d, "평가", "저장 안 됨")
    S = st(pg)
    gid = gid_of(S)
    want = expect_tier(S, d, gid)
    tab(pg, "today")
    if d < DDAY and want not in pg.locator("#tdd").inner_text():
        issue(d, "평판", f"{want} 아님: {pg.locator('#tdd').inner_text()[:60]}")
    # 일요일: 큰 그림
    if d.isoweekday() == 7:
        tab(pg, "cal")
        c(pg, '[data-calv="y"]', 600)
        lines = pg.locator("#mapov path[data-ddp]").count()
        if d < DDAY and lines != 1:
            issue(d, "큰 그림", f"선 {lines}")
        if want not in pg.locator("#tdd .ddc").first.inner_text():
            issue(d, "큰 그림", f"그날 줄 평판 {want} 아님")
        if pg.evaluate("document.documentElement.scrollWidth-innerWidth") > 0:
            issue(d, "큰 그림", "넘침")
        if d < DDAY and pg.locator(f'#mapw [data-md="{DDAY.isoformat()}"].dd').count() != 1:
            issue(d, "큰 그림", "그날 칸 없음")
        c(pg, f'#mapw [data-ym="{ds[:7]}"]', 600)
        if f"{d.year}년 {d.month}월" not in pg.locator(".calh b").inner_text():
            issue(d, "큰 그림", "이 달로 다가가지 않음")
        mp = pg.locator("#mov path[data-mdp]").count()
        if d < DDAY and mp != 1:
            issue(d, "월 보기", f"선 {mp}")
        for v in ("m", "l", "y"):
            c(pg, f'[data-calv="{v}"]', 600)
            if pg.evaluate("document.documentElement.scrollWidth-innerWidth") > 0:
                issue(d, "큰 그림", f"{v} 넘침")
        if not pg.locator("#sky #tqt .qm").inner_text().strip():
            issue(d, "명언", "비어 있음")
        # 운동 통계: 이번 주 운동한 날 · 기록 수 · 들인 시간
        S = st(pg)
        w0 = (d - timedelta(days=d.weekday())).isoformat()
        R = [e for p in S["tp"] for e in S["xl"].get(p["id"], []) if w0 <= e["d"] <= ds]
        days, n, mins = len({e["d"] for e in R}), len(R), sum(e["v"].get("min", 0) for e in R)
        tab(pg, "rec")
        c(pg, "#rbody .gwb", 400)   # 12.2: 이번 주는 성장 창 맨 아래의 운동 통계 줄에 있다
        if not pg.evaluate("(()=>{const R=growth();if(!R)return true;const A=gInt(R,R.N-1);return A.g===A.sk+A.vo+A.co+A.go&&[...R.g].every(isFinite)})()"):
            issue(d, "성장", "네 숫자의 합이 다르거나 셈이 깨짐")
        wk = pg.locator('#shc [data-open="ws"]').inner_text()
        if (f"{days}일 운동" if days else "아직 없어요") not in wk or (mins and pg.evaluate(f"fmtMin({mins})") not in wk):
            issue(d, "통계", f"이번 주 한 줄 {days}일·{mins}분 아님: {wk[:60]}")
        c(pg, '#shc [data-open="ws"]', 400)
        txt = pg.locator("#shc .stc").inner_text()
        if f"{days}일" not in txt or f"{n}번" not in txt or (mins and pg.evaluate(f"fmtMin({mins})") not in txt):
            issue(d, "통계", f"운동 통계 {days}일·{n}번·{mins}분 아님: {txt[:80]}")
        closeall(pg)
        # 큰 그림 달력: 이번 주에 운동한 날이 표시되는지
        tab(pg, "cal"); c(pg, '[data-calv="m"]', 600)
        if CALM_of(pg) != ds[:7]:
            c(pg, '[data-cal="today"]', 400)
        gst = pg.evaluate("wkStart(CALM+'-01')")
        marked = {x for x in pg.evaluate("[...document.querySelectorAll('.cdy.wo')].map(e=>e.dataset.cday)") if max(w0, gst) <= x <= ds}
        want_m = {e["d"] for e in R if e["d"] >= gst}
        if marked != want_m:
            issue(d, "달력", f"운동한 날 표시 {sorted(marked)} ≠ {sorted(want_m)}")
        stats["checks"] += 3
        tab(pg, "today")
    # 가끔 자정 직후에 열어 봄
    if rng.random() < 0.1:
        nx = d + timedelta(days=1)
        pg.clock.set_fixed_time(at(nx, 0, 5)); pg.reload(); pg.wait_for_timeout(150)
        if not pg.locator("#ttitle").inner_text().startswith(f"{nx.month}월 {nx.day}일"):
            issue(d, "자정", f"0:05에 {pg.locator('#ttitle').inner_text()}")
        stats["checks"] += 1
    # 매달 1일: 백업 저장
    if d.day == 1:
        c(pg, "#v-today .gear", 300)
        with pg.expect_download() as dl:
            c(pg, "#exp", 300)
        bk = json.loads(open(dl.value.path(), encoding="utf-8").read())
        if bk["data"] != st(pg):
            issue(d, "백업", "내용이 다름")
        closeall(pg)


def main():
    srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "-d", str(APP)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    t0 = time.time()
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(executable_path=CHROME)
            ctx = b.new_context(viewport={"width": 402, "height": 874}, timezone_id="Asia/Seoul", locale="ko-KR", accept_downloads=True, service_workers="block")
            pg = ctx.new_page()
            pg.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
            pg.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type in ("error", "warning") and "Failed to load" not in m.text and "ERR_" not in m.text else None)
            pg.clock.set_fixed_time(at(START, 7, 5))
            pg.goto(U)
            pg.evaluate("localStorage.clear();localStorage.setItem('sys-store','{}');localStorage.setItem('sys7-browser-ok','1')")
            pg.reload(); pg.wait_for_timeout(200)
            c(pg, '[data-rg="start"]')
            pg.fill("#rgname", "민"); c(pg, '[data-rg="next"]'); c(pg, '[data-rg="next"]')
            pg.fill("#rgdn", "졸업"); pg.fill("#rgdd", DDAY.isoformat()); c(pg, '[data-rg="next"]', 300)
            d = START
            while d <= LAST:
                rng = random.Random(d.toordinal() * 13 + 7)
                try:
                    play(pg, d, rng)
                except Exception as e:
                    issue(d, "봇", f"{type(e).__name__}: {str(e)[:200]}")
                    pg.screenshot(path=str(OUT / f"fail_{d}.png"))
                    closeall(pg)
                if d.day == 1 or d == LAST:
                    print(f"{d} 진행 · 문제 {len(issues)} · 오류 {len(errors)} · {time.time() - t0:.0f}s", flush=True)
                d += timedelta(days=1)
            Path(OUT / "store_final.json").write_text(json.dumps(st(pg), ensure_ascii=False), encoding="utf-8")
            pg.screenshot(path=str(OUT / "last_today.png"), full_page=True)
            tab(pg, "cal"); c(pg, '[data-calv="y"]', 600); pg.screenshot(path=str(OUT / "last_big.png"), full_page=True)
            tab(pg, "rec"); pg.screenshot(path=str(OUT / "last_rec.png"), full_page=True)
            b.close()
    finally:
        srv.terminate()
    print(json.dumps(stats, ensure_ascii=False))
    print("issues", len(issues), "errors", len(errors))
    for e in errors[:10]:
        print("ERR", e[:300])


if __name__ == "__main__":
    main()
