# 혼자 돌아다니기를 빨리 돌려 보기: pet_roam.py 앱 포트 [분]
import subprocess,sys,time,json
A=sys.argv[1:]; sys.argv=sys.argv[:1]
from playwright.sync_api import sync_playwright
from common import CHROME, sample
from ui7 import at
M_=[tuple(x.split(':')) for x in A[3].split(',')] if len(A)>3 else None
app,port,MIN=A[0],A[1],float(A[2]) if len(A)>2 else 8
srv=subprocess.Popen([sys.executable,"-m","http.server",port,"-d",app],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.6)
D=sample()
SIM="""([mins,mode])=>{const P=PET;cancelAnimationFrame(P.raf);P.raf=-1;clearTimeout(P.itm);clearTimeout(HLT);const dz=petDoze;let next=0,T=0;petDoze=()=>{};helpTick=()=>{};P.pend=null;P.say=null;P.seen=Date.now();
 const h=1/120,N=Math.round(mins*60/h),R=P.R,bad=[],vis={},st={sc:{},act:0,run:0,walk:0,press:[],up:0,down:0,mv:0,rest:0,dist:0,slip:0,hopN:0,climb:0,maxfly:0,plays:0,fromTop:0,maxup:0,maxside:0,runs:0},push=(k,x)=>{if(bad.length<12)bad.push([k,+(T).toFixed(2),x])};let rx=null,rt=0,fly=0,px=P.x,idle=0,hole=0,lc=null;
 const tabs=['today','cal','rec'],DN=Date.now,D0=DN();Date.now=()=>D0+T*1000;P.tch=P.seen=D0;P.pkt=0;P.prn=0;P.bk=null;const PP0=petPress;petPress=(e,f,bk)=>{const a=TAB+'/'+CALV+'/'+curHalf();PP0(e,f,bk);st.press.push([+T.toFixed(1),e.textContent.trim(),a+'→'+TAB+'/'+CALV+'/'+curHalf(),bk?'되돌림':''])};let ps=P.srf;
 for(let i=0;i<N;i++){T+=h;
  if(mode==='tabs'&&i%Math.round(3.7/h)===0&&i){go(tabs[Math.floor(Math.random()*3)])}
  if(mode==='scroll'&&i%Math.round(1.1/h)===0&&i){scrollTo(0,Math.random()*400);petGround()}
  if(mode==='come'&&i%Math.round(2.9/h)===0&&i){petCome(20+Math.random()*360,80+Math.random()*700)}
  if(mode==='throw'&&i%Math.round(3.3/h)===0&&i&&P.mode!=='held'){petPick(P.x,P.y-(P.fix?0:scrollY-P.oy));petThrow((Math.random()-.5)*3000,-Math.random()*2400)}
  petStep(h);if(P.fun){if(P.fun.T0==null)P.fun.T0=T;else if(T-P.fun.T0>17)funKill()}
  if(P.c&&P.c!==(window.__l||0)){window.__l=P.c;(window.__h=window.__h||[]).push([P.c.k,P.c.p||'',P.c.x==null?'':Math.round(P.c.x),P.c.pr||'']);if(window.__h.length>9)window.__h.shift()}if(!isFinite(P.x+P.y+P.q+P.r+P.tl+P.sc+P.vq)){bad.unshift(['깨짐',+T.toFixed(2),P.mode,P.x,P.y,P.q,P.r,P.tl,P.sc,TAB,CALV,P.srf&&(P.srf.id+'/'+(P.srf.el&&(P.srf.el.id||P.srf.el.className))),window.__h]);break}
  const vy=P.y-(P.fix?0:scrollY-P.oy);st.dist+=Math.abs(P.x-px);px=P.x;
  if(P.x<R*.6||P.x>innerWidth-R*.6)push('옆으로 나감',[P.x,P.c&&P.c.k,P.mode]);
  if(vy<-R*3||(vy>innerHeight+R*2.2))push('위아래로 나감',[vy,P.c&&P.c.k,P.mode]);
  if(P.srf!==ps&&P.mode==='rest'&&!(P.c&&P.c.go)){const f=q=>q?q.id==='nav'?petNav().y:q.el.isConnected?q.el.getBoundingClientRect().top+(q.o||0):null:null,A=f(ps),B=f(P.srf);if(A!=null&&B!=null){if(B<A-6)st.up++;else if(B>A+6)st.down++}ps=P.srf}if(P.c&&(P.c.k==='hop'||P.c.k==='climb')&&P.c.go&&!P.c.S0){if(P.c.__y==null){P.c.__y=P.y;P.c.__x=P.x;P.c.__r=!!(P.c.go===2)}if(!P.c.__r){st.maxup=Math.max(st.maxup,Math.round(P.c.__y-P.y));st.maxside=Math.max(st.maxside,Math.round(Math.abs(P.x-P.c.__x)))}}if(P.pose==='run'&&P.c&&P.c.k==='roll')st.runs+=h;if(P.c!==lc){lc=P.c;if(lc){if(lc.k==='act'||PSK[lc.k])st.sc[lc.pr||lc.p||lc.k]=(st.sc[lc.pr||lc.p||lc.k]||0)+1;if(lc.k==='climb')st.climb++;if(lc.k==='hop')st.hopN++}}
  if(P.mode==='fly'){fly+=h;st.maxfly=Math.max(st.maxfly,fly);if(fly>6){push('오래 떨어짐',[P.x,P.y,P.vy,P.only&&1,P.hole]);fly=0}if(P.hole&&!hole)st.slip++;hole=P.hole}else fly=0;
  if(P.c&&(P.c.k==='act'||PSK[P.c.k]))st.act+=h;if(P.pose==='run'&&P.mode==='rest'&&!(P.c&&P.c.tm))st.run+=h;if(P.pose==='walk'&&P.mode==='rest')st.walk+=h;if((P.pose==='run'||P.pose==='walk'||P.pose==='pull'||P.pose==='jog')&&P.mode==='rest'&&!(P.c&&(P.c.tm||P.c.k==='far'||P.c.k==='orbit'))){rx=rx==null?P.x:rx;rt+=h;if(Math.abs(P.x-rx)>6){rx=P.x;rt=0}else if(rt>.35){push('제자리에서 달림',[P.pose,Math.round(P.x),P.c&&P.c.k,P.c&&P.c.x,P.srf&&(P.srf.el.className||P.srf.el.id)]);rt=0}}else{rx=null;rt=0}
  const quiet=P.mode==='rest'&&!P.c&&!P.Q.length;
  if(P.mode==='rest'&&!(typeof petAir==='function'?petAir(P.c):P.c&&(P.c.k==='hop'||P.c.k==='climb')&&P.c.go)&&P.srf&&!(P.c&&P.c.b!=null)&&!(P.c&&P.c.k==='roll'&&P.c.th)&&!(P.c&&P.c.k==='pose'&&P.c.p==='warn')){const e=P.srf.el,y=e.isConnected?e.getBoundingClientRect().top+(P.srf.o||0):NaN;if(!(Math.abs(vy+R-y)<3.2))push('발이 안 닿음',[+(vy+R-y).toFixed(1),P.srf.id,P.srf.el.className||P.srf.el.id,P.c&&P.c.k,P.pose,P.fix])}
  if(quiet){st.rest++;idle+=h;if(!next)next=typeof petLull==='function'?petLull()/1000:Math.random()<.08?2+Math.random()*1.3:.12+Math.random()*.56;if(idle>next){idle=0;next=0;if(TAB==='cal'&&/wkl|tpt/.test(P.srf.el.className||''))push('다른 탭 카드',[P.srf.el.className,!!P.srf.el.closest('[hidden]'),P.srf.el.isConnected,P.y,P.fix,document.querySelector('#v-cal').hidden,document.querySelector('#v-rec').hidden]);const a=P.srf.dial?'시계판':P.srf.id==='nav'?'탭 막대':(P.srf.el.id||P.srf.el.className);vis[TAB+':'+a]=(vis[TAB+':'+a]||0)+1;st.plays++;P.seen=Date.now();if(mode!=='bored')P.tch=Date.now();petPlay();}}else st.mv++}
 st.runs=+st.runs.toFixed(1); petDoze=dz;petPress=PP0;Date.now=DN;P.seen=P.tch=DN();P.raf=0;st.run=+(st.run/(T)).toFixed(3);st.act=+(st.act/T).toFixed(3);st.walk=+(st.walk/T).toFixed(3);petKick();return{bad,vis,st:Object.assign(st,{움직인비율:+(st.mv/(st.mv+st.rest)).toFixed(2),분당거리:Math.round(st.dist/mins)})}}"""
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME);cx=b.new_context(viewport={"width":402,"height":874},has_touch=True,is_mobile=True,timezone_id="Asia/Seoul",locale="ko-KR",service_workers="block");g=cx.new_page();cdp=cx.new_cdp_session(g);er=[];g.on("pageerror",lambda e:er.append(str(e)))
    cdp.send("Emulation.setSafeAreaInsetsOverride",{"insets":{"top":59,"topMax":59,"bottom":34,"bottomMax":34}})
    g.clock.set_fixed_time(at(2026,12,23,17,0)); g.goto(f"http://localhost:{port}/index.html"); g.evaluate("s=>{localStorage.clear();localStorage.setItem('sys7',JSON.stringify(s));localStorage.setItem('sys7-browser-ok','1');localStorage.setItem('sys7-pet','2026-12-23');localStorage.setItem('sys7-help','{\"hi\":1,\"sh\":{}}')}",D); g.reload(); g.wait_for_timeout(1200); J=g.evaluate
    ST_=A[4] if len(A)>4 else "17:00"
    g.clock.set_fixed_time(at(2026,12,23,*map(int,ST_.split(":"))))
    for tab,mode in M_ or (("today",""),("cal",""),("rec",""),("today","tabs"),("cal","scroll"),("today","come"),("rec","throw")):
        J("v=>{closeSheet(true);if(SUB)popTp();if(v.startsWith('tp')){pushTp(S.tp[+v.slice(2)||0].id)}else go(v)}",tab); g.wait_for_timeout(300); r=J(SIM,[MIN,mode]); print('──',tab,mode or '혼자',f'{MIN}분',json.dumps(r['st'],ensure_ascii=False)); print('   간 곳',json.dumps(r['vis'],ensure_ascii=False)); 
        if r['bad']: print('   ✗',json.dumps(r['bad'][:8],ensure_ascii=False))
    print('오류',er[:4]); b.close()
finally: srv.kill()
