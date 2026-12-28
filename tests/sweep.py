"""9.0 전수 순회: 모든 탭 · 창 · 종목 화면을 밝은/어두운, 402/375 폭으로 열어 기계적 문제를 모은다."""
import sys, subprocess, time, json, random
sys.argv = sys.argv[:1]
from common import APP, CHROME
from ui7 import at, boot, cstore, gl_runs, RUNM
from playwright.sync_api import sync_playwright
PORT = 8856
def store(th):
    r, lg = gl_runs(start="2026-09-15", end="2026-12-16")
    S = cstore(r, {}); S["cfg"]["theme"] = th; S["prof"]["name"] = "민"
    rnd = random.Random(3)
    K = [("legp", "레그프레스", ["kg", "reps", "sets", "vol", "e1rm", "tr"], 1), ("ohp", "숄더프레스", ["kg", "reps", "sets", "vol", "e1rm", "tr"], 5), ("lat", "랫풀다운", ["kg", "reps", "sets", "vol", "e1rm", "tr"], 6),
         ("pu", "팔굽혀펴기", ["reps", "sets", "tr"], 3), ("lunge", "런지", ["reps", "sets", "tr"], 1), ("plank", "플랭크", ["sec", "sets", "ts"], 4)]
    for k, n, m, c in K:
        S["tp"].append({"id": k, "k": k, "n": n, "c": c, "m": m}); L = []
        kg = {"legp": 80, "ohp": 25, "lat": 40}.get(k, 0)
        for i, d in enumerate(["2026-10-%02d" % x for x in range(1, 32, 4)] + ["2026-11-%02d" % x for x in range(2, 31, 4)] + ["2026-12-%02d" % x for x in range(1, 17, 4)]):
            if "reps" in m and "kg" in m:
                if i % 3 == 2: kg += 2.5
                s = [{"kg": kg, "r": rnd.randint(8, 12)} for _ in range(3)]
                v = {"sets": 3, "kg": kg, "reps": max(x["r"] for x in s), "tr": sum(x["r"] for x in s), "vv": sum(x["kg"] * x["r"] for x in s), "e1": round(kg * (1 + max(x["r"] for x in s) / 30), 1)}
            elif "reps" in m:
                s = [{"r": rnd.randint(10, 25)} for _ in range(3)]; v = {"sets": 3, "reps": max(x["r"] for x in s), "tr": sum(x["r"] for x in s)}
            else:
                s = [{"sec": rnd.randint(30, 90)} for _ in range(3)]; v = {"sets": 3, "sec": max(x["sec"] for x in s), "ts": sum(x["sec"] for x in s)}
            L.append({"id": f"{k}{i}", "d": d, "s": s, "v": v, "at": f"{d}T10:00:00Z", **({"fl": rnd.randint(2, 5)} if i % 2 else {})})
        S["xl"][k] = L
    S["tp"].append({"id": "wk", "k": "walk", "n": "걷기", "c": 2, "m": ["km", "min", "steps", "hr", "pace"]}); S["xl"]["wk"] = [{"id": f"w{i}", "d": f"2026-12-{i+1:02d}", "v": {"km": 3 + i * .1, "min": 40}, "at": "x"} for i in range(0, 15, 2)]
    S["tp"].append({"id": "bw", "k": "bw", "n": "몸무게", "c": 8, "m": ["bw"]}); S["xl"]["bw"] = [{"id": f"b{i}", "d": f"2026-11-{i*3+1:02d}", "v": {"bw": 70 - i * .2}, "at": "x"} for i in range(10)]
    S["tp"].append({"id": "yg", "k": "yoga", "n": "스트레칭 · 요가", "c": 3, "m": ["min"]}); S["xl"]["yg"] = [{"id": f"y{i}", "d": f"2026-12-{i*2+1:02d}", "v": {"min": 15}, "at": "x"} for i in range(7)]
    S["rt"] = [{"id": "wake", "key": "wake", "n": "기상", "t": 360, "on": True, "days": []}, {"id": "r1", "n": "정리", "t": 380, "t2": 440, "on": True, "days": [], "c": 2},
               {"id": "r2", "n": "그림연습(휴대전화X)", "t": 440, "t2": 670, "on": True, "days": []}, {"id": "r3", "n": "운동", "t": 670, "on": True, "days": [], "c": 4}, {"id": "r4", "n": "Learn some guitar", "t": 1250, "t2": 1310, "on": True, "days": [1, 3, 5]},
               {"id": "sleep", "key": "sleep", "n": "취침", "t": 1350, "t2": 1410, "on": True, "days": []}]
    S["ev"] = {"g1": {"t": "정보처리", "d": "2026-12-17", "ad": True, "rep": {"f": "n"}, "loc": "", "memo": "", "url": "", "ex": [], "c": 4, "link": True, "at": "2026-11-01"},
               "g2": {"t": "시험", "d": "2026-11-18", "ad": True, "rep": {"f": "n"}, "loc": "", "memo": "", "url": "", "ex": [], "c": 6, "link": True, "at": "2026-06-01"},
               "e1": {"t": "치과", "d": "2026-12-16", "ad": False, "a": 870, "b": 930, "rep": {"f": "n"}, "loc": "강남", "memo": "스케일링", "url": "", "ex": [], "c": 3},
               "e2": {"t": "스터디", "d": "2026-12-01", "ad": False, "a": 1140, "rep": {"f": "w"}, "loc": "", "memo": "", "url": "", "ex": [], "c": 2},
               "e3": {"t": "제주 여행", "d": "2026-12-24", "d2": "2026-12-27", "ad": True, "rep": {"f": "n"}, "loc": "", "memo": "", "url": "", "ex": [], "c": 5}}
    S["rate"] = {f"2026-12-{x:02d}": {"g1": (x % 4) - 2} for x in range(1, 16)}
    S["ck"] = [{"id": "k1", "t": "과제 제출", "d": "2026-12-18", "memo": "", "at": "1"}, {"id": "k2", "t": "택배 반품", "d": "2026-12-15", "memo": "", "at": "2"}]
    return S
CHK = r"""(()=>{const o={};const W=innerWidth;o.hov=document.documentElement.scrollWidth-W;
 const txt=document.body.innerText;o.bad=(txt.match(/undefined|NaN|\bnull\b|Infinity|\[object/g)||[]).slice(0,3);
 const vis=el=>{const r=el.getBoundingClientRect();if(!r.width||!r.height)return false;const cs=getComputedStyle(el);return cs.visibility!=='hidden'&&cs.display!=='none'&&r.bottom>0&&r.top<innerHeight*3};
 o.tiny=[...document.querySelectorAll('button,a,[role=switch],input,select')].filter(vis).filter(el=>{const r=el.getBoundingClientRect();return (r.width<28||r.height<28)&&!el.closest('#nav')&&!el.classList.contains('hitc')}).map(el=>(el.id||el.className||el.tagName)+':'+Math.round(el.getBoundingClientRect().width)+'x'+Math.round(el.getBoundingClientRect().height)+':'+(el.getAttribute('aria-label')||el.textContent||'').trim().slice(0,12)).slice(0,6);
 o.noname=[...document.querySelectorAll('button')].filter(vis).filter(el=>!(el.textContent||'').trim()&&!el.getAttribute('aria-label')&&!el.title).map(el=>el.id||el.className).slice(0,5);
 o.clip=[...document.querySelectorAll('#app *, #sheet *, #live *, #lbar *, #pnt *')].filter(vis).filter(el=>{const cs=getComputedStyle(el);if(cs.overflow==='visible'&&cs.textOverflow!=='ellipsis')return false;if(!el.childElementCount&&el.textContent.trim()&&(el.scrollWidth>el.clientWidth+2&&cs.whiteSpace!=='normal'))return true;return false}).map(el=>(el.className||el.tagName)+':'+el.textContent.trim().slice(0,18)).slice(0,6);
 o.wide=[...document.querySelectorAll('#app *, #sheet *, #live *, #lbar *, #pnt *')].filter(vis).filter(el=>{const r=el.getBoundingClientRect();return r.right>W+1&&!el.closest('.hs,.tpg,.ddrow,#tdd,.mwrap,.yr,.chips,.scrx,svg.tsc *')&&getComputedStyle(el).position!=='fixed'}).map(el=>(el.className||el.tagName)+':'+Math.round(el.getBoundingClientRect().right)).slice(0,5);
 return o})()"""
def main():
  srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "-d", str(APP)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(.8)
  found = {}
  def note(where, o):
      for k in ("hov", "bad", "tiny", "noname", "clip", "wide"):
          v = o.get(k)
          if (k == "hov" and v > 0) or (k != "hov" and v):
              found.setdefault(k, []).append((where, v))
  try:
      with sync_playwright() as p:
          b = p.chromium.launch(executable_path=CHROME)
          for th in ("light", "dark"):
              for W in (402, 375):
                  ctx = b.new_context(viewport={"width": W, "height": 812}, timezone_id="Asia/Seoul", locale="ko-KR", service_workers="block")
                  pg = ctx.new_page(); errs = []
                  pg.on("pageerror", lambda e: errs.append(str(e)[:200])); pg.on("console", lambda m: errs.append(m.text[:200]) if m.type == "error" and "Failed to load" not in m.text and "ERR_" not in m.text else None)
                  pg.goto(f"http://localhost:{PORT}/index.html")
                  S = store(th); boot(pg, at(2026, 12, 16, 19, 30), S)
                  tag = f"{th}/{W}"
                  def go(js, where, wait=350):
                      try:
                          pg.evaluate(js); pg.wait_for_timeout(wait); note(f"{tag} {where}", pg.evaluate(CHK))
                      except Exception as e:
                          errs.append(f"{where}: {str(e)[:150]}")
                  go("TAB='today';SUB=null;closeSheet(true);render()", "오늘")
                  go("HALF={d:TODAY,h:0};renderDial()", "오늘 오전")
                  for v in ("l", "m", "y"): go(f"TAB='cal';CALV='{v}';render()", f"달력 {v}", 600)
                  go("TAB='rec';SUB=null;render()", "운동"); go("RECMORE=true;renderRec()", "운동 펼침"); go("RECMORE=false;renderRec()", "x", 80)
                  for tp in [x["id"] for x in S["tp"]]:
                      go(f"pushTp('{tp}')", f"종목 {tp}", 800)
                      go("DETX=true;render()", f"종목 {tp} 자세히")
                      go("TPV='w';render()", f"종목 {tp} 주"); go("TPV='m';render()", f"종목 {tp} 월")
                      go("RTAB='l';render()", f"종목 {tp} 수업"); go("RTAB='s';DETX=false;TPV='r';render()", "x", 100)
                      go(f"openSheet('xr:{tp}|new')", f"기록 새 {tp}"); go("closeSheet(true)", "x", 100)
                      go(f"openSheet('xr:{tp}|'+xlOf('{tp}').pop().id)", f"기록 고치기 {tp}"); go("closeSheet(true)", "x", 100)
                      go(f"openSheet('tpe:{tp}')", f"종목 고치기 {tp}"); go("closeSheet(true);popTp()", "x", 200)
                  for sh in ("set", "frame", "rt:new", "rt:r2", "rt:sleep", "ev:e1|2026-12-16", "eve:new||g", "eve:new|2026-12-20", "dd:g1", "ck:k1", "ck:new", "cat", "tpe:new", "grow", "ws", "wkp:2026-12-10", "cs", "help", "terms", "find"):
                      go(f"openSheet('{sh}')", f"창 {sh}", 400); go("closeSheet(true)", "x", 120)
                  for q in ("", "러닝 5킬로 32분 심박 150 케이던스 168 힘들었어", "벤치 60 10 10 10 10 8 8", "내일 3시부터 5시까지 강남에서 아주아주 긴 이름의 약속이 있는 날", "금요일까지 과제 내기", "월수금 7시 헬스", "3월 15일 하프마라톤 목표", "이번 달 몇 번 뛰었어?", "올해 운동 며칠 했어", "가장 멀리 뛴 날", "러닝 최고기록", "평균 심박", "지난번 러닝", "이번 주랑 지난주 비교", "체력 늘고 있나", "왜 힘들었지", "며칠 연속이야", "오늘 뛰어도 돼?", "이번 주 일정", "내일 언제 비어?", "지금 뭐 할 시간이야", "다음 일정", "심박당 거리가 뭐야?", "목표 어때", "이번 주 정리", "뭐 할 수 있어", "로또 번호", "과제", "무릎 아파", "설정 열어"):
                      go("(()=>{ASKV='';openSheet('ask');$('#askq').value=" + json.dumps(q, ensure_ascii=False) + ";askRun(true)})()", f"묻기 {q}", 300); go("closeSheet(true)", "x", 60)
                  go("openSheet('rtd:r2|'+TODAY)", "창 그날만", 350); go("closeSheet(true)", "x", 100)
                  go("openSheet('xr:run|new');$('#xrmn').value=30;$('#xrf [data-xm=km]').value=88;oddSet(oddFind())", "창 이상한 숫자", 400); go("closeSheet(true)", "x", 100)
                  go("PET.say=null;petSay({id:'q',who:'h',mood:'good',h:'5km, 가장 먼 거리 신기록!',L:'최근 30일 가장 긴 4.41km보다 16% 길었어요. 긴 거리는 한 번에 10% 안쪽으로 늘려야 다치지 않아요.',s:'러닝',x:'<span class=\"pfl\">'+FEEL.map(n=>'<button type=\"button\" class=\"pb\">'+n+'</button>').join('')+'</span>',b:[['심박 적기',()=>{}]]},true)", "쪽지 체감", 1500)
                  go("petNoteCut();PET.say=null;setTimeout(()=>petSay({id:'r',who:'k',h:\"내일 '아주아주아주 긴 이름의 약속이 있는 날'과 운동(근력)이 겹쳐요.\",s:'오전 11:00 · 오전 11:30',b:[['오후 12:00로',()=>{}],['그대로',()=>{}]]},true),500)", "쪽지 긴 말", 2200); go("petNoteCut();PET.say=null", "x", 600)
                  for lid in pg.evaluate("LESSONS.map(x=>x.id)"):
                      go(f"openSheet('ls:{lid}')", f"수업 {lid}", 250); go("closeSheet(true)", "x", 80)
                  for sh in ("add:e|2026-12-16", "add:k|2026-12-18", "add:w|2026-12-10", "day", "grp:new", "lplan"):
                      go(f"openSheet('{sh}')", f"창 {sh}", 400); go("closeSheet(true)", "x", 120)
                  go("TAB='rec';SUB=null;render();commit(s=>{s.grp=[{id:'g1',n:'그림연습(휴대전화X) 하는 아주 긴 묶음 이름',ps:['legp','ohp','wk']},{id:'g2',n:'하체',ps:['lunge']}]});grpPick('g1')", "운동 묶음")
                  go("openSheet('grp:g1')", "창 묶음 고치기", 400); go("closeSheet(true)", "x", 120)
                  go("liveStart(['legp','ohp','pu','plank'])", "운동 중 첫 화면", 400)
                  go("liveLog();liveLog()", "운동 중 쉬는 중", 300)
                  go("S.live.rest.end=Date.now()-9000;renderLive()", "운동 중 쉬는 시간 끝", 300)
                  go("commit(s=>{s.live.i=3})", "운동 중 플랭크", 300)
                  go("openSheet('lplan')", "운동 중 계획 창", 400); go("closeSheet(true)", "x", 120)
                  go("['legp','ohp','pu','plank'].forEach((id,i)=>{commit(s=>{s.live.i=i;s.live.n[id]=1});const x=liveIn(tpOf(id));x.kg=x.kg||40;x.r=x.r||10;x.sec=x.sec||30;liveLog()})", "운동 중 모두 함", 400)
                  go("liveHide()", "운동 중 접음(막대)", 300)
                  go("liveOpen();liveEnd()", "운동 끝", 400)
                  go("LIVEX=null;liveHide();grpPick('');render()", "x", 150)
                  if errs: found.setdefault("errors", []).append((tag, errs[:8]))
                  ctx.close()
          b.close()
  finally:
      srv.kill()
  for k, v in found.items():
      print("==", k, len(v))
      seen = set()
      for where, x in v:
          key = json.dumps(x, ensure_ascii=False)[:160]
          if key in seen: continue
          seen.add(key); print("  ", where, "→", key)

if __name__ == "__main__":
    main()
