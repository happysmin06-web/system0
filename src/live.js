/* ───── 운동 중: 세트마다 적고, 쉬는 시간을 소리 없이 잰다 ─────
   세트를 적을 때마다 그 종목의 오늘 기록(S.xl)에 바로 들어간다. 앱이 꺼져도 기록은 남는다.
   쉬는 시간은 끝나는 시각으로 재서, 화면을 껐다 켜도 남은 시간이 맞다.
   아이폰 홈 화면 앱은 소리 · 진동을 낼 수 없어서 화면 색으로만 알린다. */
const RESTS=[0,60,90,120,180];
const restN=s=>s===0?'끔':s<120?s+'초':(s/60)+'분';
const restOf=p=>p&&RESTS.includes(p.rest)?p.rest:90;
const liveOK=p=>!!p&&!!smode(p);
const SETK=['sets','sec','ts','tr','reps','kg','vv','e1'];
let LIVEO=false,LIVEIN={},LIVEX=null,WL=null;
const mmss=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+pad(s%60)};
const liveCur=()=>S.live?tpOf(S.live.ps[S.live.i]):null;
function liveRec(pid){const L=S.live,id=L&&L.rid[pid];return id?(S.xl[pid]||[]).find(e=>e.id===id)||null:null}
const liveSets=pid=>{const e=liveRec(pid);return e&&Array.isArray(e.s)?e.s:[]};
/* 지난번: 이번 운동 기록을 빼고 가장 최근 기록 */
function livePrev(p){const id=S.live&&S.live.rid[p.id];return xlOf(p.id).filter(e=>e.id!==id&&setsOf(p,e).length).pop()||null}
/* 입력 칸: 이번에 적은 마지막 세트 → 지난번 첫 세트 → 비움 */
function liveIn(p){if(LIVEIN[p.id])return LIVEIN[p.id];const A=liveSets(p.id),pv=livePrev(p),x=A.length?A[A.length-1]:pv?setsOf(p,pv)[0]:null;
 return LIVEIN[p.id]={kg:x&&x.kg>0?x.kg:'',r:x&&x.r>0?x.r:'',sec:x&&x.sec>0?x.sec:''}}
const restLeft=()=>{const R=S.live&&S.live.rest;return R?(R.end-Date.now())/1000:null};

/* 시작: 묶음이나 한 종목. 이미 운동 중이면 그 운동에 더한다 */
/* 계획: 종목 순서(ps)와 종목마다 할 세트 수(n). 기본 세트 수는 지난번 세트 수(1~10), 없으면 3 */
function planPrev(pid){const p=tpOf(pid);if(!p)return 0;const pv=S.live?livePrev(p):xlOf(p.id).filter(e=>setsOf(p,e).length).pop();return pv?setsOf(p,pv).length:0}
const planDef=pid=>{const k=planPrev(pid);return k?Math.max(1,Math.min(10,k)):3};
const planK=pid=>{const n=S.live&&S.live.n&&S.live.n[pid];return n>=1?n:3};
const liveDone=pid=>liveSets(pid).length>=planK(pid);
/* 다음 차례: 지금 종목 뒤에서부터 한 바퀴 돌며, 정한 세트를 다 못 한 첫 종목. 넘겨 둔 종목은 뒤의 것을 다 하면 다시 온다 */
function liveNext(cur){const L=S.live;if(!L)return null;const i0=L.ps.indexOf(cur);for(let k=1;k<=L.ps.length;k++){const id=L.ps[(i0+k)%L.ps.length];if(id!==cur&&!liveDone(id))return id}return null}
function liveStart(ids,g,n){const ps=ids.filter(id=>liveOK(tpOf(id)));if(!ps.length){toast('세트로 적는 종목이 없어요');return}
 const N={};ps.slice(0,20).forEach(id=>{N[id]=n&&n[id]>=1?n[id]:planDef(id)});
 if(S.live){commit(s=>{const L=s.live;ps.forEach(id=>{if(!L.ps.includes(id)&&L.ps.length<20){L.ps.push(id);L.n[id]=N[id]}});L.i=Math.max(0,L.ps.indexOf(ps[0]));L.t=Date.now()});toast('하고 있던 운동에 더했어요');liveOpen();return}
 commit(s=>{s.live={at:new Date().toISOString(),d:TODAY,ps:ps.slice(0,20),n:N,i:0,rid:{},rest:null,t:Date.now(),g:g||''}});LIVEIN={};liveOpen()}
function liveOpen(){if(!S.live&&!LIVEX)return;LIVEO=true;closeSheet(true);renderLive();const el=$('#live');el.scrollTop=0;liveBar();wakeOn();liveTick()}
function liveHide(){LIVEO=false;$('#live').hidden=true;document.documentElement.classList.remove('lvo');wakeOff();if(LIVED){LIVED=false;render()}else liveBar()}
/* 화면 켜 두기: 휴대폰을 옆에 두고 운동하니 화면이 꺼지지 않게(지원하는 기기만) */
async function wakeOn(){try{if(!WL&&navigator.wakeLock&&!document.hidden)WL=await navigator.wakeLock.request('screen');if(WL)WL.addEventListener('release',()=>{WL=null})}catch(e){WL=null}}
function wakeOff(){try{if(WL)WL.release()}catch(e){}WL=null}

function renderLive(){const el=$('#live');if(!el)return;if(!LIVEO||(!S.live&&!LIVEX)){el.hidden=true;document.documentElement.classList.remove('lvo');return}
 el.hidden=false;document.documentElement.classList.add('lvo');if(LIVEX){el.innerHTML=liveSumHTML();el.classList.remove('rdone');return}
 const L=S.live;if(L.i>=L.ps.length||L.i<0)L.i=0;const p=liveCur();if(!p){el.innerHTML='';return}
 const md=smode(p),A=liveSets(p.id),pv=livePrev(p),x=liveIn(p),rl=restLeft(),rest=restOf(p),K=planK(p.id),nid=liveNext(p.id),nx=nid?tpOf(nid):null,all=L.ps.every(liveDone);
 let h='<div class="lvh"><button class="ib" id="lvdown" aria-label="접기">'+CHEVD+'</button><div class="tt"><b>운동 중</b><small id="lvel">'+liveEl()+'</small></div><button class="lvend" id="lvend">끝내기</button></div>';
 h+='<div class="lvps scrx" role="tablist" aria-label="오늘 계획">'+L.ps.map((id,i)=>{const q=tpOf(id),c=liveSets(id).length,dn=liveDone(id);return q?'<button role="tab" data-li="'+i+'" class="'+(i===L.i?'on':'')+(dn?' dn':'')+'" aria-selected="'+(i===L.i)+'">'+(dn?CHECK:'')+esc(q.n)+'<span>'+c+'/'+planK(id)+'</span></button>':''}).join('')+'<button class="lvplan" data-open="lplan">계획</button></div>';
 h+='<div class="lvt">'+tic(p)+'<div class="m"><h1>'+esc(p.n)+'</h1><small>'+(pv?'지난번 · '+esc(mdK(pv.d))+' · '+esc(setsText(p,pv)):'처음 하는 종목이에요')+'</small></div></div>';
 if(all)h+='<div class="lvall"><b>계획한 운동을 다 했어요</b><small>더 하려면 세트를 더 적거나, 계획에 종목을 더해요.</small><button class="btn" id="lvend2">끝내기</button></div>';
 if(rl!=null){const over=rl<=0;h+='<div class="lvr'+(over?' over':'')+'" id="lvr"><div class="lrl"><small id="lrlab">'+(over?(all?'쉬는 시간 끝':esc(p.n)+' '+(A.length+1)+'세트 할 차례예요'):'쉬는 중'+(all?'':' · 다음 '+esc(p.n)+' '+(A.length+1)+'세트'))+'</small><b id="lrt">'+(over?'+'+mmss(-rl):mmss(rl))+'</b></div><i class="lrb"><i id="lrbar" style="width:'+(over?100:Math.min(100,(1-rl/L.rest.dur)*100)).toFixed(1)+'%"></i></i><div class="lrbtn"><button class="btn sm ghost" id="lrplus">+30초</button><button class="btn sm" id="lrstop">'+(over?'확인':'그만 쉬기')+'</button></div></div>'}
 if(A.length)h+='<div class="lvs">'+A.map((s,i)=>'<div class="lvsr"><span class="sn">'+(i+1)+'</span><b>'+esc(md==='kr'?fmtKg(s.kg)+'kg × '+s.r+'회':md==='r'?s.r+'회':secTxt(s.sec))+'</b><button class="sdel" data-lsdel="'+i+'" aria-label="'+(i+1)+'세트 지우기">'+XSV+'</button></div>').join('')+'</div>';
 const F=SM[md];h+='<div class="lvin"><div class="lvn">'+(A.length<K?(A.length+1)+' / '+K+'세트':(A.length+1)+'세트 · 정한 것보다 더')+'</div><div class="lvf'+(F.length>1?' two':'')+'">'+F.map(f=>'<div class="lstp"><button type="button" class="stp" data-lst="'+f[0]+'|-1" aria-label="'+f[4]+' 줄이기">−</button><label class="lsv"><input data-lk="'+f[0]+'" type="number" inputmode="'+f[3]+'" min="0" step="'+f[2]+'" value="'+(x[f[0]]===''?'':+x[f[0]])+'" placeholder="0" aria-label="'+f[4]+'"><span>'+(f[1]==='kg'?'kg':f[1])+'</span></label><button type="button" class="stp" data-lst="'+f[0]+'|1" aria-label="'+f[4]+' 늘리기">+</button></div>').join('')+'</div>';
 h+='<button class="btn lvgo" id="lvlog">'+(rest?'적고 쉬기 · '+restN(rest):'적기')+'</button>';
 h+='<div class="lvrest"><span>쉬는 시간</span><div class="chips">'+RESTS.map(s=>'<button type="button" data-lrest="'+s+'" class="'+(s===rest?'on':'')+'" aria-pressed="'+(s===rest)+'">'+restN(s)+'</button>').join('')+'</div></div></div>';
 if(nx)h+='<button class="xrow lvnx" data-li="'+L.ps.indexOf(nid)+'"><span class="m"><small>'+(liveDone(p.id)?'다음 종목':'이건 나중에 하고 먼저')+'</small><b>'+esc(nx.n)+'</b></span>'+CHEV+'</button>';
 el.innerHTML=h;el.classList.toggle('rdone',rl!=null&&rl<=0)}
const CHEVD='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
function liveEl(){const L=S.live;if(!L)return '';const m=Math.floor((Date.now()-Date.parse(L.at))/60000);return m<1?'방금 시작':m<60?m+'분째':Math.floor(m/60)+'시간 '+(m%60?m%60+'분':'')+'째'}

/* 세트 적기: 입력 칸 값 그대로. 오타 같으면 한 번 묻는다 */
function liveLog(force){const L=S.live,p=liveCur();if(!p)return;const md=smode(p),x=liveIn(p),A=liveSets(p.id);
 if(A.length>=30){toast('세트는 30개까지예요');return}
 const kg=+x.kg||0,r=+x.r||0,sec=+x.sec||0;
 if(md==='kr'&&!(kg>0)){toast('무게를 넣어 주세요');return}if(md!=='s'&&!(r>0)){toast('횟수를 넣어 주세요');return}if(md==='s'&&!(sec>0)){toast('버틴 시간을 넣어 주세요');return}
 if(md!=='s'&&r%1){toast('횟수는 정수로 넣어 주세요');return}
 if(!force&&(kg>300||r>150||sec>3600)){modal('이 기록이 맞나요?',(kg>300?kg+'kg':r>150?'한 세트 '+r+'회':secTxt(sec))+'예요. 오타가 없는지 한 번 봐 주세요.',[{t:'맞아요, 적기',fn:()=>liveLog(true)},{t:'다시 볼게요',cls:'ghost'}]);return}
 const set=md==='kr'?{kg,r}:md==='r'?{r}:{sec},rest=restOf(p);
 commit(s=>{const Q=s.live,XL=s.xl[p.id]=s.xl[p.id]||[];let e=XL.find(y=>y.id===Q.rid[p.id]);if(!e){e={id:uid('v'),d:Q.d,v:{},memo:'',at:new Date().toISOString()};XL.push(e);Q.rid[p.id]=e.id}
  const SS=(Array.isArray(e.s)?e.s:[]).concat([set]),keep={};for(const k in e.v)if(!SETK.includes(k))keep[k]=e.v[k];e.s=SS;e.v=Object.assign(keep,setsV(md,SS));
  Q.rest=rest?{end:Date.now()+rest*1000,dur:rest,pid:p.id}:null;Q.t=Date.now()});
 /* 정한 세트를 채우면 다음 종목이 바로 뜬다(쉬는 시간은 그대로 돈다). 모두 채웠으면 쉬지 않는다 */
 if(liveSets(p.id).length===planK(p.id)){const nid=liveNext(p.id);if(nid){commit(s=>{s.live.i=s.live.ps.indexOf(nid)});$('#live').scrollTop=0;toast(p.n+' 끝 · 다음은 '+tpOf(nid).n);const c=$('#live .lvt');c&&!RM&&c.animate&&c.animate([{opacity:0,transform:'translateX(28px)'},{opacity:1,transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.8,.2,1)'})}else if(S.live.ps.every(liveDone)){commit(s=>{s.live.rest=null});$('#live').scrollTop=0}}
 haptic();const r0=$('#live .lvs .lvsr:last-child');r0&&!RM&&r0.animate&&r0.animate([{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'});liveTick()}
function liveSetDel(i){const p=liveCur();if(!p)return;const md=smode(p);confirmDel((i+1)+'세트를',()=>{commit(s=>{const Q=s.live,XL=s.xl[p.id]||[],e=XL.find(y=>y.id===Q.rid[p.id]);if(!e)return;const SS=(e.s||[]).filter((_,j)=>j!==i);
  if(!SS.length){s.xl[p.id]=XL.filter(y=>y!==e);if(!s.xl[p.id].length)delete s.xl[p.id];delete Q.rid[p.id];return}const keep={};for(const k in e.v)if(!SETK.includes(k))keep[k]=e.v[k];e.s=SS;e.v=Object.assign(keep,setsV(md,SS))});delete LIVEIN[p.id]})}
function liveStep(k,d){const p=liveCur();if(!p)return;const x=liveIn(p),st=k==='kg'?2.5:k==='sec'?5:1,start=k==='kg'?20:k==='sec'?30:10,v=x[k]===''?(d>0?start:0):Math.max(0,Math.round((+x[k]+d*st)*100)/100);x[k]=v||'';const i=$('#live [data-lk="'+k+'"]');if(i)i.value=x[k];haptic()}
/* 끝내기: 적은 세트가 있으면 해설과 함께 돌아보고, 없으면 그냥 닫는다 */
function liveEnd(){const L=S.live;if(!L)return;const got=L.ps.filter(id=>liveRec(id));
 const fin=()=>{LIVEX=got.length?{at:L.at,t:L.t,d:L.d,R:got.map(id=>({p:id,r:L.rid[id]}))}:null;LIVEIN={};commit(s=>{s.live=null});if(LIVEX){LIVEO=true;renderLive();$('#live').scrollTop=0}else liveHide();wakeOff()};
 if(!got.length){modal('적은 세트가 없어요','운동을 끝낼까요?',[{t:'끝내기',fn:fin},{t:'계속하기',cls:'ghost'}]);return}fin()}
function liveSumHTML(){const X=LIVEX,R=X.R.map(o=>{const p=tpOf(o.p),e=p&&(S.xl[o.p]||[]).find(y=>y.id===o.r);return p&&e?{p,e}:null}).filter(Boolean),ns=R.reduce((t,o)=>t+setsOf(o.p,o.e).length,0),m=Math.max(1,Math.round(((X.t||Date.now())-Date.parse(X.at))/60000));
 let h='<div class="lvh"><span></span><div class="tt"><b>운동 끝</b><small>'+esc(mdK(X.d))+'</small></div><span></span></div><div class="lvdone"><h1>수고했어요</h1><p>'+R.length+'종목 · '+ns+'세트 · '+fmtMin(m)+'</p></div>';
 h+=R.map(o=>{const T=talkOf(o.p,o.e);return '<div class="lvsum">'+tic(o.p)+'<span class="m"><b>'+esc(o.p.n)+'</b><small>'+esc(setsText(o.p,o.e))+'</small>'+(T?'<span class="tl'+(T.mood==='good'?' good':'')+'">'+esc(T.h)+'</span>'+(T.w?'<span class="tl tw">'+esc(T.w)+'</span>':''):'')+'</span></div>'}).join('');
 return h+'<button class="btn" id="lvclose">닫기</button>'}
/* 오늘 계획 창: 운동하기 전에도, 운동 중에도 연다. 고치는 동안은 PDR에 두고 '시작 · 이대로 하기'에서 저장한다 */
let PDR=null;
function planDraft(){if(!PDR){const L=S.live;PDR=L?{ps:L.ps.slice(),n:Object.assign({},L.n)}:{ps:[],n:{}};PDR.ps.forEach(id=>{if(!(PDR.n[id]>=1))PDR.n[id]=planDef(id)})}return PDR}
const UPI='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>',DNI='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
function lplanSheet(){const D=planDraft(),L=S.live;D.ps=D.ps.filter(id=>liveOK(tpOf(id)));const av=tpSorted().filter(p=>liveOK(p)&&!D.ps.includes(p.id));
 let h=hd(L?'운동 중':'운동하기','오늘 계획')+'<div class="shb" id="lplf"><p class="fine" style="margin-bottom:12px">위에서부터 차례로 해요. 한 종목을 정한 세트만큼 적으면 다음 종목이 바로 떠요. 운동 중에 다른 종목을 먼저 해도 돼요.</p>';
 h+=D.ps.length?'<div class="ql plan">'+D.ps.map((id,i)=>{const p=tpOf(id),k=D.n[id],c=L?liveSets(id).length:0,dn=c>=k;
  return '<div class="plr'+(dn?' dn':'')+'"><span class="pln">'+(dn?CHECK:i+1)+'</span><span class="m"><b>'+esc(p.n)+'</b><small>'+(c?c+'세트 했어요'+(dn?' · 끝':''):planPrev(id)?'지난번 '+planPrev(id)+'세트':'처음 해요')+'</small></span>'
  +(c?'':'<button type="button" class="plx" data-plx="'+esc(id)+'" aria-label="'+esc(p.n)+' 빼기">'+XSV+'</button>')
  +'<span class="pls"><button type="button" class="stp" data-pln="'+esc(id)+'|-1" aria-label="'+esc(p.n)+' 세트 줄이기"'+(k<=1?' disabled':'')+'>−</button><b>'+k+'세트</b><button type="button" class="stp" data-pln="'+esc(id)+'|1" aria-label="'+esc(p.n)+' 세트 늘리기"'+(k>=10?' disabled':'')+'>+</button></span>'
  +'<span class="plm"><button type="button" data-plm="'+esc(id)+'|-1" aria-label="'+esc(p.n)+' 앞으로"'+(i?'':' disabled')+'>'+UPI+'</button><button type="button" data-plm="'+esc(id)+'|1" aria-label="'+esc(p.n)+' 뒤로"'+(i<D.ps.length-1?'':' disabled')+'>'+DNI+'</button></span></div>'}).join('')+'</div>':'<p class="empty">아래에서 할 종목을 차례로 눌러요.</p>';
 if(av.length)h+='<div class="sub2">'+(D.ps.length?'더 할 종목':'종목')+'</div><div class="ql">'+av.map(p=>'<button class="xrow" data-pla="'+esc(p.id)+'">'+tic(p,'sm')+'<span class="m"><b>'+esc(p.n)+'</b></span>'+PLUS+'</button>').join('')+'</div>';
 else if(!D.ps.length)h+='<p class="fine">세트로 적는 종목(근력 · 맨몸 · 버티기)이 없어요. 운동 탭에서 먼저 담아요.</p>';
 return h+(D.ps.length?'<button class="btn" id="plgo">'+(L?'이대로 하기':'시작')+'</button>':'')+'</div>'}
function planClick(b,D){
 if(D.open==='lplan'){PDR=null;openSheet('lplan',!!D.push&&SHEET.length>0);return true}
 if(D.pla){const P=planDraft();if(P.ps.length>=20){toast('계획엔 20종목까지 넣어요');return true}P.ps.push(D.pla);P.n[D.pla]=planDef(D.pla);haptic();renderSheet(false);return true}
 if(D.plx){const P=planDraft();P.ps=P.ps.filter(x=>x!==D.plx);delete P.n[D.plx];haptic();renderSheet(false);return true}
 if(D.pln){const[id,d]=D.pln.split('|'),P=planDraft();P.n[id]=Math.max(1,Math.min(10,(P.n[id]||3)+(+d)));haptic();renderSheet(false);return true}
 if(D.plm){const[id,d]=D.plm.split('|'),P=planDraft(),i=P.ps.indexOf(id),j=i+(+d);if(i<0||j<0||j>=P.ps.length)return true;P.ps.splice(i,1);P.ps.splice(j,0,id);haptic();renderSheet(false);return true}
 if(b.id==='plgo'){const P=planDraft();if(!P.ps.length)return true;PDR=null;closeSheet(true);
  if(!S.live){liveStart(P.ps,'',P.n);return true}
  commit(s=>{const L=s.live,cur=L.ps[L.i];L.ps=P.ps.filter(id=>tpOf(id)).slice(0,20);L.n={};L.ps.forEach(id=>{L.n[id]=P.n[id]||3});Object.keys(L.rid).forEach(id=>{if(!L.ps.includes(id)){L.ps.push(id);L.n[id]=Math.max(1,liveSets(id).length)}});const k=L.ps.indexOf(cur);L.i=k>=0?k:0;L.t=Date.now()});
  const L=S.live,cur=L.ps[L.i];if(liveDone(cur)){const f=liveNext(cur);if(f)commit(s=>{s.live.i=s.live.ps.indexOf(f)})}
  toast('계획을 바꿨어요');return true}
 return false}
/* 접은 동안: 아래 탭 위에 작은 막대 */
function liveBar(){const b=$('#lbar');if(!b)return;const on=!!(S&&S.prof&&S.live)&&!LIVEO;b.hidden=!on;document.documentElement.classList.toggle('lbon',on);if(!on)return;
 const p=liveCur(),rl=restLeft(),n=p?liveSets(p.id).length:0;b.classList.toggle('over',rl!=null&&rl<=0);
 b.innerHTML='<i class="ldot" aria-hidden="true"></i><span class="m">'+(rl==null?'<b>운동 중</b><small>'+esc(p?p.n+(n?' · '+n+'세트':''):'')+'</small>':rl>0?'<b>쉬는 중</b><small id="lbt">'+mmss(rl)+' 남음</small>':'<b>쉬는 시간 끝</b><small>'+esc(p?p.n+' '+(n+1)+'세트':'')+'</small>')+'</span>'+CHEV}
/* 쉬는 시간 시계: 0.25초마다 글자와 막대만 바꾸고, 끝나는 순간 한 번 다시 그린다 */
let LTICK=0;
function liveTick(){clearInterval(LTICK);petRest();if(!S||!S.live||!S.live.rest)return;LTICK=setInterval(()=>{if(!S.live||!S.live.rest){clearInterval(LTICK);petRest();return}const rl=restLeft(),L=S.live;if(!LIVEO)petRest();
 if(LIVEO&&!LIVEX){const t=$('#lrt'),bar=$('#lrbar');if(rl<=0&&!$('#lvr.over')){renderLive();liveBar();return}if(t)t.textContent=rl>0?mmss(rl):'+'+mmss(-rl);if(bar&&rl>0)bar.style.width=Math.min(100,(1-rl/L.rest.dur)*100).toFixed(1)+'%';const e=$('#lvel');if(e)e.textContent=liveEl()}
 else{const t=$('#lbt');if(rl<=0&&!$('#lbar.over'))liveBar();else if(t)t.textContent=mmss(rl)+' 남음'}},250)}
function liveClick(b,D){
 if(b.id==='lvdown'){liveHide();return true}
 if(b.id==='lbar'){liveOpen();return true}
 if(b.id==='lvend'||b.id==='lvend2'){liveEnd();return true}
 if(b.id==='lvgo'){if(S.live)liveOpen();return true}
 if(planClick(b,D))return true;
 if(b.id==='lvclose'){LIVEX=null;liveHide();render();return true}
 if(b.id==='lvlog'){liveLog();return true}
 if(b.id==='lrplus'){commit(s=>{const R=s.live&&s.live.rest;if(R)R.end=Math.max(R.end,Date.now())+30000});haptic();liveTick();return true}
 if(b.id==='lrstop'){commit(s=>{if(s.live)s.live.rest=null});haptic();return true}
 if(D.li!=null&&b.closest('#live')){const i=+D.li;if(S.live&&i!==S.live.i){commit(s=>{s.live.i=i});haptic();$('#live').scrollTop=0}return true}
 if(D.lst){const[k,d]=D.lst.split('|');liveStep(k,+d);return true}
 if(D.lsdel!=null){liveSetDel(+D.lsdel);return true}
 if(D.lrest!=null){const p=liveCur(),v=+D.lrest;if(p&&RESTS.includes(v)){commit(s=>{const q=s.tp.find(y=>y.id===p.id);if(q){if(v===90)delete q.rest;else q.rest=v}});haptic()}return true}
 if(D.lgo){liveStart([D.lgo]);return true}
 if(D.lgrp){const g=S.grp.find(x=>x.id===D.lgrp);if(g)liveStart(g.ps,g.id);return true}
 return false}
document.addEventListener('input',e=>{const t=e.target;if(!t.dataset||!t.dataset.lk||!t.closest('#live'))return;const p=liveCur();if(!p)return;const x=liveIn(p),v=t.value.trim();x[t.dataset.lk]=v===''||!num(v)?'':+v});
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(LIVEO){wakeOn();renderLive()}liveBar();liveTick()});
/* ───── 묶음: 내가 만드는 종목 묶음. 운동 탭에서 묶음별로 보고, 묶음째로 운동을 시작한다 ───── */
/* 고른 묶음은 앱을 다시 열면 '전체'로 돌아간다(다음 날 러닝 칸이 안 보이는 일이 없게) */
let GRPF='',GDR=null;
const grpOf=id=>S.grp.find(g=>g.id===id)||null;
function grpSheet(id){const nw=id==='new',g=nw?null:grpOf(id);if(!nw&&!g)return null;
 if(!GDR||GDR.k!==id)GDR={k:id,n:g?g.n:'',ps:g?g.ps.filter(x=>tpOf(x)):[]};const T=tpSorted();
 let h=hd('묶음',nw?'새 묶음':g.n)+'<div class="shb" id="grpf" data-id="'+esc(id)+'"><label class="fl"><span>이름</span><input class="inp" id="grpn" maxlength="20" value="'+esc(GDR.n)+'" placeholder="예: 상체 하는 날" autocomplete="off"></label>';
 h+='<div class="fl"><span>종목 · 누른 순서대로 운동해요</span><div class="ql">'+T.map(p=>{const k=GDR.ps.indexOf(p.id);return '<button type="button" class="xrow gpick'+(k>=0?' on':'')+'" data-gtp="'+esc(p.id)+'" aria-pressed="'+(k>=0)+'">'+tic(p,'sm')+'<span class="m"><b>'+esc(p.n)+'</b>'+(liveOK(p)?'':'<small>세트로 적지 않아서 묶음에서 보기만 해요</small>')+'</span><span class="gnum" aria-hidden="true">'+(k>=0?k+1:'')+'</span></button>'}).join('')+'</div></div>';
 return h+'<button class="btn" id="grpsave">'+(nw?'만들기':'저장')+'</button>'+(nw?'':'<button class="btn warn" id="grpdel">묶음 지우기</button>')+'</div>'}
function grpClick(b,D){
 if(D.gtp){if(!GDR)return true;const n=$('#grpn');if(n)GDR.n=n.value;const i=GDR.ps.indexOf(D.gtp);if(i>=0)GDR.ps.splice(i,1);else if(GDR.ps.length<20)GDR.ps.push(D.gtp);else{toast('묶음엔 20종목까지 넣어요');return true}haptic();renderSheet(false);return true}
 if(b.id==='grpsave'){const id=$('#grpf').dataset.id,n=$('#grpn').value.trim().slice(0,20),ps=GDR?GDR.ps.filter(x=>tpOf(x)):[];if(!n){toast('이름을 적어 주세요');$('#grpn').focus();return true}if(!ps.length){toast('종목을 하나 이상 골라 주세요');return true}
  let nid=id;commit(s=>{if(id==='new'){if(s.grp.length>=12)return;nid=uid('g');s.grp.push({id:nid,n,ps})}else{const g=s.grp.find(x=>x.id===id);if(g){g.n=n;g.ps=ps}}});
  if(id==='new'&&!grpOf(nid)){toast('묶음은 12개까지 만들어요');return true}GDR=null;grpPick(nid);closeSheet();toast(id==='new'?n+' · 묶음을 만들었어요':'저장했어요');return true}
 if(b.id==='grpdel'){const g=grpOf($('#grpf').dataset.id);if(!g)return true;confirmDel(qo(g.n),()=>{commit(s=>{s.grp=s.grp.filter(x=>x.id!==g.id)});GDR=null;if(GRPF===g.id)grpPick('');closeSheet();toast('지웠어요')},'묶음만 지워지고 종목과 기록은 그대로예요.');return true}
 if(D.grpf!=null){if(D.grpf!==GRPF){grpPick(D.grpf);haptic()}return true}
 return false}
function grpPick(id){GRPF=id||'';if(TAB==='rec'&&!SUB)renderRec()}
/* 운동 탭 종목 칸 위: 전체 · 내 묶음 · + 묶음 */
function grpBar(){if(GRPF&&!grpOf(GRPF))GRPF='';return '<div class="chips grpc" role="group" aria-label="묶음"><button type="button" data-grpf="" class="'+(GRPF?'':'on')+'" aria-pressed="'+!GRPF+'">전체</button>'+S.grp.map(g=>'<button type="button" data-grpf="'+esc(g.id)+'" class="'+(GRPF===g.id?'on':'')+'" aria-pressed="'+(GRPF===g.id)+'">'+esc(g.n)+'</button>').join('')+'<button type="button" class="gadd" data-open="grp:new">+ 묶음</button></div>'}
