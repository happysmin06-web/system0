# 탐험하는 도중에 무엇이 끼어들어도 제자리로 돌아오는지: pet_inter.py 앱 포트 [바퀴]
import subprocess,sys,time,json,random
A=sys.argv[1:]; sys.argv=sys.argv[:1]
from playwright.sync_api import sync_playwright
from common import CHROME, sample
from ui7 import at
app,port,N=A[0],A[1],int(A[2]) if len(A)>2 else 2
srv=subprocess.Popen([sys.executable,"-m","http.server",port,"-d",app],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.6)
D=sample()
SIM="""([k,how,cut])=>{const P=PET,h=1/120,R=P.R;cancelAnimationFrame(P.raf);P.raf=-1;clearTimeout(P.itm);funKill();closeSheet(true);const RG=k.startsWith('x:ridge');if(SUB&&!RG)popTp();
 const [id,wh]=k.split('@');const X=PXP.find(x=>x[0]===id);CALV='m';if(!RG){if(TAB!==wh)go(wh);else render();scrollTo(0,0)}P.mode='rest';P.rd=null;P.hold=null;P.in=null;P.Q=[];P.c=null;P.say=null;petBack(0);P.sc=1;P.tl=0;anOff();
 let d=null;if(id==='x:ridge'){const L=document.querySelector('#tpb .wkc2 svg.tpc');L&&L.scrollIntoView({block:'center'});d=petNav();if(!exRidge())return['못 함',k]}else{d=petSurf().find(s=>X[1](s)>0);if(!d)return['못 함',k]}
 P.srf=d;petFix(d.id==='nav');P.oy=scrollY;P.x=petIn(d,P.x);P.y=(d.id==='nav'?petNav().y:d.y)-R;P.vx=P.vy=0;petRun((id==='x:ridge'?[PO('csit',300),{k:'ridge',pr:'pack'}]:X[2](petHere())).concat([PO('stand',300),{k:'fn',f:petCalm}]));
 let T=0,bad=null,done=false,zmax=0;const chk=()=>{if(!isFinite(P.x+P.y+P.q+P.r+P.tl+P.sc)){bad=['깨짐',P.c&&P.c.k,T];return true}const v=P.y-(P.fix?0:scrollY-P.oy);if(P.x<-R||P.x>innerWidth+R||v<-R*4||v>innerHeight+R*3){bad=['화면 밖',P.x,v,P.c&&P.c.k,T];return true}return false};
 const at0=[];for(let i=0;i<34*120;i++){T+=h;if(!done&&T>=cut){done=true;at0.push(P.c&&P.c.k,P.c&&P.c.m,P.zb,+P.sc.toFixed(2));
   if(how==='tab')go(TAB==='today'?'cal':'today');else if(how==='scroll'){scrollTo(0,120);petGround()}else if(how==='sheet')openSheet('set');else if(how==='come')petCome(300,300);else if(how==='half'){render();petGround()}else if(how==='grab'){petPick(P.x,P.y-(P.fix?0:scrollY-P.oy));for(let j=0;j<20;j++)petStep(h);petThrow(300,-600)}else if(how==='poke'){if(P.c)P.c.pk=1}else if(how==='off'){petOff();petOn();}else if(how==='say'){petSay&&petSay({who:'k',m:'시험'},true)}else if(how==='year'){CALV='y';render();petGround()}}
  petStep(h);if(P.zb)zmax=1;if(chk())break;if(done&&how==='sheet'&&SHEET.length&&T>cut+.8)closeSheet(true);if(done&&P.mode==='rest'&&!P.c&&!P.Q.length&&!P.in&&T>cut+(how==='sheet'?1:.02))break}
 const v=P.y-(P.fix?0:scrollY-P.oy),f=P.srf&&(P.srf.id==='nav'?petNav().y:P.srf.el.isConnected?P.srf.el.getBoundingClientRect().top+(P.srf.o||0):NaN);
 if(!bad){if(P.mode!=='rest'&&P.mode!=='off')bad=['안 끝남',P.mode,P.c&&P.c.k,P.c&&P.c.m];else if(P.mode==='rest'&&(P.zb||P.el.classList.contains('bhd')||Math.abs(P.sc-1)>.02||Math.abs(P.tl)>.05))bad=['자취가 남음',P.zb,P.sc,P.tl,P.c&&P.c.k];else if(P.mode==='rest'&&!P.c&&P.srf&&!(Math.abs(v+R-f)<3.2)&&!P.nt)bad=['발이 안 닿음',v+R,f,P.srf.id]}
 funKill();P.nt&&petNoteOut&&petNoteOut();closeSheet(true);CALV='m';if(SUB)popTp();P.raf=0;return bad?[bad,k,how,+cut.toFixed(2),at0]:['좋음',zmax]}"""
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME);cx=b.new_context(viewport={"width":402,"height":874},has_touch=True,is_mobile=True,timezone_id="Asia/Seoul",locale="ko-KR",service_workers="block");g=cx.new_page();cdp=cx.new_cdp_session(g);er=[];g.on("pageerror",lambda e:er.append(str(e)[:300]))
    cdp.send("Emulation.setSafeAreaInsetsOverride",{"insets":{"top":59,"topMax":59,"bottom":34,"bottomMax":34}})
    g.clock.set_fixed_time(at(2026,12,23,17,0)); g.goto(f"http://localhost:{port}/index.html"); g.evaluate("s=>{localStorage.clear();localStorage.setItem('sys7',JSON.stringify(s));localStorage.setItem('sys7-browser-ok','1');localStorage.setItem('sys7-pet','2026-12-23');localStorage.setItem('sys7-help','{\"hi\":1,\"sh\":{}}')}",D); g.reload(); g.wait_for_timeout(1500); J=g.evaluate; J("window.helpTick=()=>{};clearTimeout(HLT);petDoze=()=>{}")
    random.seed(5); K=['x:keys@cal','x:keys@rec','x:orbit@today','x:days@cal','x:rail@cal','x:glass@cal','x:glass@today','x:glass@rec','x:far@rec','x:far@today','x:flip@rec','x:flip@cal','x:lab@cal','x:ridge@rec']; H=(A[3].split(',') if len(A)>3 else ['none','tab','scroll','half','grab','come','poke','off','year','sheet']); ok=0; bad=[]; no=set()
    for r in range(N):
        for k in K:
            for h in H:
                if k.startswith('x:ridge'): J("()=>{closeSheet(true);if(TAB!=='rec')go('rec');if(!SUB)pushTp('run');DETX=true;render()}"); g.wait_for_timeout(350)
                try: v=J(SIM,[k,h,999 if h=='none' else random.uniform(.4,13 if k.split('@')[0] in('x:far','x:glass') else 7)])
                except Exception as e: bad.append([str(e)[:300],k,h]); g.reload(); g.wait_for_timeout(1200); J("window.helpTick=()=>{};clearTimeout(HLT);petDoze=()=>{}"); continue
                if v[0]=='못 함': no.add(k)
                elif v[0]=='좋음': ok+=1
                else: bad.append(v)
    print('좋음',ok,'나쁨',len(bad),'못 함',sorted(no)); [print('  ✗',json.dumps(x,ensure_ascii=False)) for x in bad[:16]]; print('오류',er[:4]); b.close()
finally: srv.kill()
