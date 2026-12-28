/* ───── 화면 그리기 ───── */
/* 하늘: 지금 시각의 하늘색(밤 · 새벽 · 낮 · 노을 · 저녁). 오늘 화면 맨 위와 상태 표시줄 띠가 같은 색이다 */
/* 하늘: 해 뜨고 지는 시각으로 다섯 가지, 날씨를 켰으면 구름 · 비 · 눈 · 안개 · 뇌우를 얹는다 */
let SKYMEMO='';
function setSky(){const k=skyPhase(physNow().m),r=document.documentElement,w=wxGet(),x=wxFresh(w)?wxKind(w.code)[1]:'',su=sunToday(),mm=su.rise+'|'+su.set+'|'+x;if(mm!==SKYMEMO){SKYMEMO=mm;ls.set('sys7-sun',JSON.stringify({r:su.rise,s:su.set,x,at:Date.now()}))}if(r.dataset.sky!==k)r.dataset.sky=k;if(x){if(r.dataset.wx!==x)r.dataset.wx=x}else if(r.dataset.wx)delete r.dataset.wx;}
/* 맨 위 상태 표시줄 띠: 맨 위에선 감추고(배경이 그대로 이어지게), 내용이 밑으로 지나가기 시작하면 서서히 나타난다 */
function sbarSync(){const b=$('#sbar');if(!b)return;const o=Math.max(0,Math.min(1,scrollY/40)),v=String(Math.round(o*100)/100);if(b.style.opacity!==v)b.style.opacity=v}
const TABS=['today','cal','rec'];
/* 운동 중 화면이 덮고 있는 동안은 그 화면만 다시 그리고, 접을 때 한 번에 그린다 */
let LIVED=false;
function render(){TODAY=gameDay();const p=S.prof;setSky();if(PET.nt&&PET.nt.scr!==petScr())petNoteOut();/* 화면을 옮기면 쪽지는 비켜 준다 */if(LIVEO&&p){LIVED=true;renderLive();liveBar();return}document.documentElement.dataset.tab=TAB;requestAnimationFrame(sbarSync);requestAnimationFrame(bgSync);
 const inst=!STANDALONE&&!ls.get('sys7-browser-ok')&&!p;document.documentElement.classList.toggle('gate',inst);$('#inst').hidden=!inst;$('#reg').hidden=inst||!!p;$('#nav').hidden=!p;if(SUB&&!tpOf(SUB))SUB=null;const sub=TAB==='rec'&&!!SUB;
 TABS.forEach(v=>{$('#v-'+v).hidden=!p||TAB!==v||(v==='rec'&&sub)});$('#v-tp').hidden=!p||!sub;
 if(!p){if(!inst)renderReg();liveBar();return}
 $$('#nav button').forEach(b=>{const on=b.dataset.v===TAB;b.classList.toggle('on',on);b.setAttribute('aria-current',on?'page':'false')});lensTo(Math.max(0,TABS.indexOf(TAB)));
 const lb=ls.get('sys7-lastbackup'),need=dd(p.d,TODAY)>=7&&(!lb||dd(lb,TODAY)>=14);/* 백업이 밀렸다는 점은 시계 친구가 없을 때만: 있으면 친구가 말로 알려 준다(11.4) */$$('.gear').forEach(b=>b.classList.toggle('dot',need&&!!S.cfg.nopet));

 bgScene(sub?tpOf(SUB):null);if(TAB==='today')renderToday();else if(TAB==='cal')renderCalTab();else if(sub)renderTp();else renderRec();if(LIVEO)renderLive();liveBar();requestAnimationFrame(petSync)}

/* ── 오늘 ── */
/* 취침을 범위로 정했으면 B = 늦어도 시각(자정을 넘으면 +1440) */
const rtEnd=r=>{if(!num(r.t2))return null;const e=norm(r.t2);return e<=r.A?e+1440:e};
function todayItems(){const L=[];rtsOf(TODAY).forEach(r=>L.push({kind:'rt',id:r.id,n:r.n,A:r.A,B:rtEnd(r),c:r.c||0,sub:num(r.t2)?'~ '+hm(r.t2)+' 사이에 '+rtVerb(r):'',tl:rtTime(r)}));
 evOn(TODAY).forEach(e=>{if(!e.ad)L.push({kind:'ev',id:e.id,st:e.st,n:e.t,A:e.a,B:num(e.b)?+e.b:null,sub:e.loc||'',c:evCol(e),tl:evTime(e)})});
 return L.sort((a,b)=>a.A-b.A||(a.kind==='ev'?-1:1))}
/* 명언: 열 때마다 무작위로 시작해, 5초마다 다음으로 바뀐다. 한 바퀴를 다 돌기 전엔 겹치지 않는다 */
let QI=-1,QBAG=[],QPAUSE=false;
function qNext(){if(!QBAG.length){QBAG=QUOTES.map((_,i)=>i);for(let i=QBAG.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)),t=QBAG[i];QBAG[i]=QBAG[j];QBAG[j]=t}const n=QBAG.length-1;if(n>0&&QBAG[n]===QI){const t=QBAG[0];QBAG[0]=QBAG[n];QBAG[n]=t}}QI=QBAG.pop()}
function renderQuote(){const el=$('#tqt');if(!el)return;if(QI<0)qNext();const q=QUOTES[QI];el.querySelector('.qm').textContent=q[0];el.querySelector('.qa').textContent=q[1]}
function rotateQuote(){if(QPAUSE||document.hidden||TAB!=='today'||!S||!S.prof)return;const el=$('#tqt');if(!el)return;qNext();if(RM||!el.animate){renderQuote();return}
 const a=el.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-6px)'}],{duration:260,easing:'ease-in'});a.onfinish=()=>{renderQuote();el.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'})}}
setInterval(rotateQuote,5000);
/* 화면 높이 y가 명언 글 위인지(글 위쪽 12픽셀까지) */
const onQuote=y=>{const q=$('#tqt .qm');return !q||y>=q.getBoundingClientRect().top-12};
/* 명언을 한 번 누르면 멈추고, 한 번 더 누르면 다시 넘어간다 */
function toggleQuote(){QPAUSE=!QPAUSE;const el=$('#tqt');if(el){el.classList.toggle('paused',QPAUSE);el.setAttribute('aria-pressed',String(QPAUSE));el.setAttribute('aria-label',QPAUSE?'명언 다시 넘기기':'명언 멈추기')}haptic();toast(QPAUSE?'명언을 멈췄어요 · 한 번 더 누르면 다시 넘어가요':'명언이 다시 넘어가요')}
function renderToday(){const s=TODAY,d=pd(s);renderQuote();$('#twx').innerHTML=wxHTML();$('#ttitle').textContent=(d.getMonth()+1)+'월 '+d.getDate()+'일 '+WDF[d.getDay()];
 const L=todayItems(),ne=L.filter(x=>x.kind==='ev').length+evOn(s).filter(e=>e.ad).length,nr=L.filter(x=>x.kind==='rt').length;
 $('#tsys').innerHTML=growLine()||esc((S.prof.name&&S.prof.name!=='나'?S.prof.name+' · ':'')+'일정 '+ne+'개 · 루틴 '+nr+'개');
 const D=ddLive();$('#tdd').innerHTML=D.map(x=>{const t=tierOf(ddScore(x).s);return '<button class="ddc'+(faceOn()?'':' nf')+'" data-open="dd:'+esc(x.id)+'" style="--dc:'+col(x.c)+'">'+(faceOn()?face(t,34):'')+'<span class="m"><b>'+esc(x.n)+'</b><small>'+esc(mdK(x.d))+' · '+(x.d>=TODAY?'요즘 '+TIERS[t].n:'지남')+'</small></span><span class="dn" style="color:'+colT(x.c)+'">'+dLabel(x)+'</span></button>'}).join('')+'<button class="ddc add" data-open="eve:new||g">'+(D.length?'+ 목표':'+ 목표 정하기')+'</button>';
 renderDial();renderNow();
 const E=evOn(s),tb=$('#tevb');tb.hidden=!E.length;tb.innerHTML=E.length?CALI+'<span>일정 '+E.length+'</span>':'';tb.setAttribute('aria-label','오늘 일정 '+E.length+'개')}
const CALI='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.6" y="5" width="16.8" height="15.4" rx="3.6"/><path d="M3.6 10h16.8M8 3v4M16 3v4"/></svg>';
/* 오늘 일정 창: 시계판 오른쪽 아래 단추로 연다. 루틴은 빼고 종일 · 시각 있는 일정만 */
function dayEvSheet(){const s=TODAY,E=evOn(s),A=E.filter(e=>e.ad),L=E.filter(e=>!e.ad).sort((a,b)=>a.a-b.a);
 return hd(mdK(s)+' '+WDF[pd(s).getDay()],'오늘 일정')+'<div class="shb">'+(E.length?'<div class="ql">'+A.map(e=>'<button class="xrow" data-open="'+evRowOpen(e)+'" data-push="1"><span class="tm">종일</span><span class="cbar" style="background:'+col(evCol(e))+'"></span><span class="m"><b>'+esc(e.t)+'</b>'+(e.loc?'<small>'+esc(e.loc)+'</small>':'')+'</span>'+CHEV+'</button>').join('')+L.map(e=>'<button class="xrow" data-open="ev:'+esc(e.id)+'|'+e.st+'" data-push="1"><span class="tm">'+esc(hm(e.a))+'</span><span class="cbar" style="background:'+col(evCol(e))+'"></span><span class="m"><b>'+esc(e.t)+'</b>'+((num(e.b)||e.loc)?'<small>'+esc([num(e.b)?'~ '+hm(e.b):'',e.loc].filter(Boolean).join(' · '))+'</small>':'')+'</span>'+CHEV+'</button>').join('')+'</div>':'<p class="empty">오늘 일정이 없어요.</p>')+'</div>'}
/* 오늘 평가: 달력 탭 맨 아래 */
function rateHTML(){const s=TODAY,R=ddLive();return R.length?'<div class="rtc"><h2>오늘 한 일, 목표에 가까워졌나요?</h2><p>하루 한 번 솔직하게 골라요. 최근 평가 세 번으로 요즘 상태가 정해져요.</p>'+R.map(x=>{const v=(S.rate[s]||{})[x.id],sc=ddScore(x).s,t=tierOf(sc);
  return '<div class="rti"><div class="top">'+face(t,30)+'<span class="m"><b>'+esc(x.n)+'</b><small>'+dLabel(x)+' · 요즘 '+TIERS[t].n+'</small></span></div><div class="r4" role="group" aria-label="'+esc(x.n)+' 오늘 평가">'+RV.map(r=>'<button data-rate="'+esc(x.id)+'" data-v="'+r[0]+'" class="'+(+v===r[0]?'on':'')+'" aria-pressed="'+(+v===r[0])+'" aria-label="'+r[2]+'">'+r[1]+'</button>').join('')+'</div></div>'}).join('')+'</div>':''}
function curHalf(){const a=nowA();if(HALF&&HALF.d===TODAY)return HALF.h;return a<720?0:1}
function dialItems(W0,W1){return todayItems().filter(x=>x.A>=W0&&x.A<W1)}
function renderDial(){const el=$('#dial');if(!el||TAB!=='today')return;const a=nowA(),h=curHalf(),W0=h*720,W1=W0+720,W=Math.round(el.clientWidth||Math.min(544,innerWidth-8)),R=Math.max(78,Math.min(118,Math.round((W-24)*.25)));
 $$('[data-half]').forEach(b=>{const on=(+b.dataset.half===1)===(h===1);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
 $('#dnote').textContent=a>=W0&&a<W1?'':(h?'오후':'오전')+(a<W0?' · 미리 보기':' · 지난 시간');
 const live=a>=W0&&a<W1,cur=live?nowItem(todayItems(),a):null,sec=new Date().getSeconds();
 /* 다시 그릴 때마다 새 판에 그린다: 있던 판을 고쳐 그리면 아이폰이 예전 글자 조각을 다 지우지 않고 남길 때가 있었다.
    새 판만으로는 모자라서(12.1.0에서 다시 나왔다) 이름표는 그림(SVG) 속 글자가 아니라 보통 글자로 얹고, 판 뒤의 바닥도 비운다(dialWipe) */
 el.innerHTML='<div class="dlay">'+dialSVG(dialItems(W0,W1),{W,R,W0,a,sec,live,h,pill:evOn(TODAY).length>0,ck:cur?cur.kind+':'+cur.id+':'+cur.A:'',pulse:!!cur&&a===cur.A})+'</div>';dialWipe(el)}
/* 시계판 자리 비우기: 뒤 칸의 바탕색을 눈에 안 띄게(256단계 가운데 한 단계) 바꾸면, 화면이 바닥의 그 자리를 통째로 지우고 다시 칠한다. 새 판이 올라간 뒤에 한 번 더.
   아주 투명한 색끼리 바꾸면 화면이 다시 칠하지 않는다(웹킷에서 재 봄) */
let DWT=0;
function dialWipe(el){const w=el.parentNode.style,f=()=>{w.backgroundColor=w.backgroundColor?'':'rgba(0,0,0,.004)'};f();clearTimeout(DWT);DWT=setTimeout(f,400)}
function dialSVG(B,o){const W=o.W,R=o.R,H=2*R+76,cx=W/2,cy=H/2,rd=x=>x*Math.PI/180,P2=(r,x)=>[cx+r*Math.sin(rd(x)),cy-r*Math.cos(rd(x))],f=v=>v.toFixed(1),rW=7,gp=(rW/2+.9)/R*180/Math.PI;let g=jRing(cx,cy,R,10,'trk');
 for(let i=0;i<12;i++){const x=i*30,mj=i%3===0,[x1,y1]=P2(R-25-(mj?2:0),x),[x2,y2]=P2(R-19,x);g+='<line class="dtk'+(mj?' mj':'')+'" x1="'+f(x1)+'" y1="'+f(y1)+'" x2="'+f(x2)+'" y2="'+f(y2)+'"/>';if(mj){const[nx,ny]=P2(R-36,x);g+='<text class="dnum mj" x="'+f(nx)+'" y="'+f(ny)+'">'+(i===0?12:i)+'</text>'}}
 const hits=[],labs=[];let arcs='',tx='';
 B.forEach(b=>{const th=(b.A-o.W0)/2,[x,y]=P2(R,th),nw=o.ck&&(b.kind+':'+b.id+':'+b.A)===o.ck,nc=nw?(o.pulse?' now pulse':' now'):'',gc=nw?'--nc:'+(b.c?col(b.c):'#fff')+';':'';
  /* 젤리는 관 안에 조금 띄워 넣고(양 끝을 둥글게), 이웃한 조각과 살짝 떨어뜨린다. 시작 점은 조각의 둥근 끝이 대신한다 */
  if(b.B){const t1=(Math.min(b.B,o.W0+720)-o.W0)/2,md=(th+t1)/2,a0=Math.min(th+gp,md-.05),a1=Math.max(t1-gp,md+.05);arcs+=jLine(jArc(cx,cy,R,a0,a1),rW,b.c?col(b.c):'#fff',{k:'da'+(b.c?'':' nc')+nc,D:jTube(cx,cy,R,a0,a1,rW),m:'class="jb rng'+(b.c?' cc':'')+nc+'"'+(b.c||nw?' style="'+(b.c?'--j:'+col(b.c)+';':'')+gc+'"':'')})}
  if(nw&&o.pulse)g+='<circle class="rip" cx="'+f(x)+'" cy="'+f(y)+'" r="5.5" style="stroke:'+(b.c?col(b.c):'#fff')+'"/>';
  if(b.B)g+='<circle class="'+(b.kind==='ev'?'ep':'qp')+' in'+nc+'" cx="'+f(x)+'" cy="'+f(y)+'" r="5"/>';
  else g+=jBall(x,y,5,b.c?col(b.c):'#fff',{k:(b.c?'':'nc')+nc,m:'class="jb '+(b.kind==='ev'?'ep':'qp')+nc+'"'+(nw?' style="'+gc+'"':'')});
  hits.push('<circle class="hitc" cx="'+f(x)+'" cy="'+f(y)+'" r="18" data-open="'+(b.kind==='ev'?'ev:'+esc(b.id)+'|'+b.st:'rt:'+esc(b.id))+'"><title>'+esc(b.n)+'</title></circle>');
  labs.push({th,n:b.n,t:b.B?c12(b.A)+'–'+c12(b.B):c12(b.A)})});
 if(arcs)g=g.replace(/(<circle class="jt2"[^>]*\/>)/,'$1'+arcs);
 if(labs.length){const RL=R+18,lh=28,LH=13.5,top=14,bot=H-14,sides=[[],[]],xAt=(y,si)=>{const dy=y-cy,dx=Math.abs(dy)<RL?Math.sqrt(RL*RL-dy*dy):0;return si===0?cx+Math.max(dx,8)+3:cx-Math.max(dx,8)-3},avAt=(x,si)=>(si===0?W-x:x)-2;
  labs.forEach(l=>{l.ay=cy-RL*Math.cos(rd(l.th));l.side=l.th<180?0:1;l.y=l.ay;l.L=wrap2(l.n,avAt(xAt(l.ay,l.side),l.side),12.5);l.h=lh+(l.L.length-1)*LH;sides[l.side].push(l)});
  sides.forEach((arr,si)=>{arr.sort((p,q)=>p.y-q.y);for(let i=1;i<arr.length;i++)if(arr[i].y<arr[i-1].y+arr[i-1].h)arr[i].y=arr[i-1].y+arr[i-1].h;
   const bt=si===0&&o.pill?bot-30:bot,lb=arr[arr.length-1];if(lb&&lb.y+lb.h-lh>bt){lb.y=bt-(lb.h-lh);for(let i=arr.length-2;i>=0;i--)if(arr[i].y>arr[i+1].y-arr[i].h)arr[i].y=arr[i+1].y-arr[i].h}
   if(arr.length&&arr[0].y<top){const d=top-arr[0].y;arr.forEach(l=>l.y+=d)}
   arr.forEach(l=>{const dy=l.y-cy,dx=Math.abs(dy)<RL?Math.sqrt(RL*RL-dy*dy):0;l.x=si===0?cx+Math.max(dx,8)+3:cx-Math.max(dx,8)-3;l.an=si===0?'start':'end';const av=(si===0?W-l.x:l.x)-2,L2=wrap2(l.n,av,12.5);l.L=L2.length<=l.L.length?L2:[fitT(l.n,av,12.5)]})});
  labs.forEach(l=>{const[ax,ay]=P2(R+8,l.th),ex=l.x+(l.an==='start'?-2:2);g+='<path class="lead" d="M'+f(ax)+' '+f(ay)+'L'+f(ex)+' '+f(l.y-4)+'"/>';
   /* 이름표: 첫 줄 글자의 밑선이 l.y-1에 오게(줄 높이 13.5 · 스타일의 .dlay .lb) */
   tx+='<div class="lb'+(l.an==='start'?'':' e')+'" aria-hidden="true" style="'+(l.an==='start'?'left:'+f(l.x)+'px':'right:calc(100% - '+f(l.x)+'px)')+';top:'+f(l.y-12.2)+'px"><b class="lbn">'+l.L.map(s=>'<span>'+esc(s)+'</span>').join('')+'</b><span class="lbt">'+l.t+'</span></div>'})}
 if(o.live){const x=(o.a-o.W0+(o.sec||0)/60)/2;g+='<g class="hand" transform="rotate('+x.toFixed(3)+' '+f(cx)+' '+f(cy)+')"><g class="hsw" style="transform-origin:'+f(cx)+'px '+f(cy)+'px"><line x1="'+f(cx)+'" y1="'+f(cy-R+13)+'" x2="'+f(cx)+'" y2="'+f(cy-R-8)+'"/><line class="hv" x1="'+f(cx-.55)+'" y1="'+f(cy-R+12.4)+'" x2="'+f(cx-.55)+'" y2="'+f(cy-R-4)+'"/></g></g>';const[hx,hy]=P2(R+8,x);g+=jBall(hx,hy,4.3,'var(--now)',{k:'hb'})}
 const n=physNow();g+='<text class="dclk" x="'+f(cx)+'" y="'+f(cy+8)+'" style="font-size:'+(R<96?28:34)+'px">'+(o.live?c12(n.m):(o.h===1?'오후':'오전'))+'</text><text class="dsub" x="'+f(cx)+'" y="'+f(cy+30)+'">'+(o.live?ampm(n.m):(o.a>=o.W0+720?'지난 시간':'미리 보기'))+'</text>';
 return '<svg viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" role="img" aria-label="'+(o.h===1?'오후':'오전')+' 시계판">'+g+hits.join('')+'</svg>'+tx}
/* 이름이 길면 두 줄로: 띄어쓰기 · 여는 괄호 · 가운뎃점 앞에서 끊고, 없으면 글자에서 끊는다. 둘째 줄도 넘치면 … */
function wrap2(t,w,fs){fitT('',1,fs);const fit=s=>FITC.measureText(s).width<=w;if(fit(t))return[t];const B=[];for(let i=1;i<t.length;i++){if(t[i-1]===' '||t[i]==='('||t[i]==='·'||t[i]==='/')B.push(i)}
 let cut=0;for(const i of B)if(fit(t.slice(0,i).trimEnd()))cut=i;if(!cut){for(let i=t.length-1;i>0;i--)if(fit(t.slice(0,i))){cut=i;break}}if(!cut)cut=1;const a=t.slice(0,cut).trimEnd(),b=t.slice(cut).trimStart();return b?[a,fitT(b,w,fs)]:[a]}
let FITC=null;function fitT(t,w,fs){if(!FITC)FITC=document.createElement('canvas').getContext('2d');FITC.font='600 '+fs+'px -apple-system,"Apple SD Gothic Neo",sans-serif';if(FITC.measureText(t).width<=w)return t;let s=t;while(s.length>1&&FITC.measureText(s+'…').width>w)s=s.slice(0,-1);return s+'…'}
const leftK=m=>m<1?'곧':fmtMin(m)+' 뒤';
function nowItem(L,a){const fut=L.filter(x=>x.A>a);for(let i=L.length-1;i>=0;i--){const x=L[i];if(x.A>a)continue;const nxA=(L.find(y=>y.A>x.A)||{}).A,end=x.B!=null?x.B:Math.min(x.A+60,nxA!=null?nxA:1e9);if(a<end)return x}return null}
/* 잠: 눕는 범위(또는 취침 뒤 한 시간)가 지나도 다음 기상까지는 '잘 시간'. 자정을 넘긴 새벽도 어제 취침이 있었으면 오늘 기상 전까지 잘 시간.
   돌려주는 건 작은 글씨(기상 시각까지), 잘 시간이 아니면 null */
function sleepNow(L,a){const isK=(x,k)=>x.kind==='rt'&&S.rt.some(r=>r.id===x.id&&r.key===k),sl=L.find(x=>isK(x,'sleep')),wk=L.find(x=>isK(x,'wake'));
 if(sl&&a>=sl.A){const w=rtsOf(addD(TODAY,1)).find(r=>r.key==='wake');return w?hm(w.A)+'까지':hm(sl.A)+'부터'}
 const ys=rtsOf(addD(TODAY,-1)).find(r=>r.key==='sleep');if(ys&&(wk?a<wk.A:!L.some(x=>x.A<=a)))return wk?hm(wk.A)+'까지':hm(ys.A)+'부터';return null}
function renderNow(){const el=$('#nowc');if(!el||TAB!=='today')return;const a=nowA(),L=todayItems(),past=L.filter(x=>x.A<=a),fut=L.filter(x=>x.A>a);let cur=nowItem(L,a),nx=fut[0]||null;const zz=cur?null:sleepNow(L,a);
 if(!nx){const t=rtsOf(addD(TODAY,1))[0];if(t)nx={n:t.n,A:1440+t.A,tl:hm(t.t),tm:true}}
 let h='<div class="nrow"><span class="tag">지금</span><span class="m">';
 if(zz)h+='<b>잘 시간</b><small>'+esc(zz)+'</small>';else if(!cur)h+='<b>'+(!L.length?'비어 있는 하루':past.length?'빈 시간':'하루 시작 전')+'</b>'+(past.length&&L.length?'<small>정해 둔 것이 없는 시간이에요</small>':'');else if(cur.kind==='rt'&&S.rt.find(r=>r.id===cur.id&&r.key==='sleep'))h+='<b>잘 시간</b><small>'+esc(cur.B?hmr(cur.A,cur.B)+' 사이에 눕기':hm(cur.A)+'부터')+'</small>';else{const rr=cur.kind==='rt'&&cur.B?S.rt.find(r=>r.id===cur.id):null;h+='<b>'+esc(cur.n)+'</b><small>'+esc(rr?hmr(cur.A,cur.B)+' 사이에 '+rtVerb(rr):hm(cur.A)+'부터')+'</small>'}
 h+='</span></div>';
 if(nx)h+='<div class="nrow"><span class="tag inv">다음</span><span class="m"><b>'+esc(nx.n)+'</b><small>'+(nx.tm?'내일 ':'')+esc(hm(nx.A))+'</small></span><span class="r" id="nleft">'+leftK(nx.A-a)+'</span></div>';
 el.innerHTML=h}

function searchHTML(q,quiet){const k=q.toLowerCase(),hit=s=>String(s||'').toLowerCase().includes(k),mk=s=>esc(s).replace(new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi'),m=>'<mark>'+m+'</mark>');let h='';
 const E=Object.keys(S.ev).map(id=>Object.assign({id},S.ev[id])).filter(e=>hit(e.t)||hit(e.loc)||hit(e.memo)).sort((a,b)=>a.d<b.d?1:-1);
 if(E.length)h+='<div class="lday"><b>일정<span>'+E.length+'개</span></b><div class="ql">'+E.slice(0,40).map(e=>'<button class="xrow" data-open="'+(isG(e)?'dd:'+esc(e.id):'ev:'+esc(e.id)+'|'+e.d)+'"><span class="cbar" style="background:'+col(evCol(e))+'"></span><span class="m"><b>'+mk(e.t)+'</b><small>'+esc(mdK(e.d))+(e.rep&&e.rep.f!=='n'?' · '+repName(e.rep.f):'')+(e.loc?' · '+esc(e.loc):'')+'</small></span>'+CHEV+'</button>').join('')+'</div></div>';
 const C=S.ck.filter(x=>hit(x.t)||hit(x.memo)).sort((a,b)=>a.d<b.d?1:-1);
 if(C.length)h+='<div class="lday"><b>할 일<span>'+C.length+'개</span></b><div class="ql">'+C.slice(0,40).map(ckRow).join('')+'</div></div>';
 if(!E.length&&!C.length&&!quiet)h='<p class="empty" style="margin-top:12px">\''+esc(q)+'\'에 맞는 일정이 없어요.</p>';
 return h}

/* ── 처음 설정: 단계마다 건너뛰기 ── */
let REG=null;
function regInit(){REG={st:-1,name:'',bd:'',rt:baseRt(),dd:{n:'',d:'',c:5}}}
function renderReg(){if(!REG)regInit();const r=REG,el=$('#reg');let h='';
 document.documentElement.classList.toggle('gate',r.st<0);
 if(r.st<0){el.innerHTML='<span class="brand"><img src="icons/o-180.png" alt="" width="28" height="28">오르다</span><h1 class="big">오늘과 목표를<br>잇는 도구.</h1><p class="fine" style="font-size:15px">아침에 열면 오늘 시간과 일정이 한눈에 보이고, 목표까지 이어진 선이 보여요. 오늘 한 일이 쌓여 목표에 닿아요.</p><button class="btn" data-rg="start">시작하기</button><button class="btn ghost" data-import>백업 가져오기</button>';return}
 const T=[['나','이름과 생일','넣지 않아도 돼요. 생일을 넣으면 달력에 나이가 나와요.'],['루틴','하루 루틴','시작 시각만 정해요. 빼도 나중에 다시 넣을 수 있어요.'],['목표','날짜가 있는 목표','시험, 대회처럼 날짜가 정해진 목표예요. 그날까지 날마다 오늘 한 일을 평가해요. 나중에 일정에서 \'목표로 삼기\'를 켜도 돼요.']][r.st];
 h+='<div class="stepd">'+[0,1,2].map(i=>'<i class="'+(i<=r.st?'on':'')+'"></i>').join('')+'</div><span style="font-size:13px;color:var(--sub)">'+(r.st+1)+' / 3 · '+T[0]+'</span><h1 class="big">'+T[1]+'</h1><p class="fine">'+T[2]+'</p>';
 if(r.st===0)h+='<label class="fl"><span>이름</span><input class="inp" id="rgname" maxlength="16" placeholder="나" value="'+esc(r.name)+'" autocomplete="off"></label><label class="fl"><span>생일 · 선택</span><input class="inp" id="rgbd" type="date" value="'+esc(r.bd)+'" max="'+TODAY+'"></label>';
 if(r.st===1)h+='<div class="rgl">'+r.rt.map((x,i)=>'<div class="rgr'+(x.on?'':' off')+'"><b>'+esc(x.n)+'</b><input type="time" data-rgt="'+i+'" value="'+hm24(x.t)+'" aria-label="'+esc(x.n)+' 시각"'+(x.on?'':' disabled')+'><button class="sw'+(x.on?' on':'')+'" role="switch" aria-checked="'+x.on+'" data-rgo="'+i+'" aria-label="'+esc(x.n)+' 넣기"></button></div>').join('')+'</div>';
 if(r.st===2)h+='<label class="fl"><span>목표 이름</span><input class="inp" id="rgdn" maxlength="20" placeholder="예: 첫 마라톤" value="'+esc(r.dd.n)+'" autocomplete="off"></label><label class="fl"><span>날짜</span><input class="inp" id="rgdd" type="date" min="'+addD(TODAY,1)+'" value="'+esc(r.dd.d)+'"></label><div class="fl"><span>색</span>'+colPick(r.dd.c)+'</div>';
 h+='<div class="rgnav"><button class="btn ghost" data-rg="prev">이전</button><button class="btn" data-rg="next">'+(r.st===2?'시작하기':'다음')+'</button><button class="skip" data-rg="skip">건너뛰기</button></div>';
 el.innerHTML=h}
function regRead(){const r=REG;if(r.st===0){r.name=($('#rgname')||{}).value?.trim()||'';r.bd=($('#rgbd')||{}).value||''}
 if(r.st===1)$$('[data-rgt]').forEach(i=>{const m=parseHM(i.value);if(m!=null)r.rt[+i.dataset.rgt].t=m});
 if(r.st===2){r.dd.n=($('#rgdn')||{}).value?.trim()||'';r.dd.d=($('#rgdd')||{}).value||'';const c=picked('col',$('#reg'));if(c)r.dd.c=+c}}
function regStep(a){const r=REG;if(a==='start'){r.st=0;renderReg();return}if(a==='prev'){regRead();r.st=Math.max(-1,r.st-1);renderReg();return}
 if(a==='skip'){if(r.st===0){r.name='';r.bd=''}if(r.st===1)r.rt=r.rt.map(x=>Object.assign(x,{on:false}));if(r.st===2)r.dd={n:'',d:'',c:5}}else regRead();
 if(a==='next'&&r.st===2&&(r.dd.n||r.dd.d)&&!(r.dd.n&&isDate(r.dd.d)&&r.dd.d>TODAY)){toast(r.dd.n?'목표 날짜를 내일 이후로 골라 주세요':'목표 이름을 적어 주세요');return}
 if(r.st<2){r.st++;renderReg();scrollTo(0,0);return}
 regFinish()}
function regFinish(){const r=REG;S=blank();S.prof={name:r.name||'나',bd:isDate(r.bd)?r.bd:'',d:TODAY,at:new Date().toISOString()};S.cfg={theme:document.documentElement.getAttribute('data-theme')};
 S.rt=r.rt.map(x=>Object.assign({},x));
 if(r.dd.n&&isDate(r.dd.d))S.ev[uid('g')]={t:r.dd.n,d:r.dd.d,ad:true,rep:{f:'n'},loc:'',memo:'',url:'',ex:[],c:r.dd.c,link:true,at:TODAY};
 dropOld();save();REG=null;TAB='today';render();scrollTo(0,0)}
