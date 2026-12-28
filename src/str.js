/* ───── 종목 기록 읽기: 러닝 밖의 종목을 세 갈래로 ─────
   근력(세트가 있는 종목): 이중 진행 — 정한 횟수 범위의 위쪽을 모든 세트가 채우면 무게를 올리고 아래쪽부터 다시. 같은 무게에서 4번 내리 횟수가 늘지 않으면 제자리.
   지구력(걷기 · 자전거 · 수영 · 등산 · 줄넘기, 거리나 시간에 심박이 있는 직접 만든 종목): 러닝과 같은 원리(편하게 대부분 · 최근 7일 ÷ 4주 평균).
   꾸준함(스트레칭 · 요가 · 몸): 꾸준함만. 통계 신호와 해설에 쓰고, 날마다 할 일을 정하지 않는다. */
/* 최근 7일 앞 8주 가운데 가장 많이 한 주 (7일씩 끊어) */
function wkMax(L,u,v){let m=0;for(let i=1;i<=8;i++){const a=addD(TODAY,-6-7*i),b=addD(a,6);m=Math.max(m,L.filter(e=>e.d>=a&&e.d<=b).reduce((t,e)=>t+(v(e,u)||0),0))}return m}
const PART={squat:'leg',dead:'leg',legp:'leg',sq0:'leg',lunge:'leg',bench:'push',ohp:'push',pu:'push',dips:'push',lat:'pull',brow:'pull',curl:'pull',pull:'pull',su:'core',plank:'core'};
const PARTN={leg:'하체',push:'가슴 · 어깨',pull:'등 · 팔',core:'몸통'};
const ENDK=['walk','bike','swim','hike','rope'];
function trk(p){if(!p)return 'con';if(isRun(p))return 'run';if(smode(p))return 'str';if(ENDK.includes(p.k))return 'end';if(isBody(p)||onlyMin(p)||p.k==='yoga')return 'con';const m=p.m||[];return m.includes('km')||m.includes('m')||(m.includes('min')&&m.includes('hr'))?'end':'con'}
const partOf=p=>p&&PART[p.k]||null;
const HARDN={pu:30,pull:12,dips:20,sq0:40,lunge:20,su:40},HARDX={pu:'발을 의자에 올린 팔굽혀펴기',pull:'5초 동안 천천히 내리는 턱걸이',dips:'가방을 메고 하는 딥스',sq0:'한 발씩 하는 스플릿 스쿼트',lunge:'가방을 메고 하는 런지',su:'다리를 든 크런치'};
const incOf=(p,W)=>p.k==='curl'?1:['squat','dead','legp'].includes(p.k)&&W>=60?5:2.5;
/* '으로/로': 받침이 없거나 ㄹ이면 '로' */
const ro=w=>{const c=w.charCodeAt(w.length-1),j=c>=0xAC00&&c<=0xD7A3?(c-0xAC00)%28:0;return w+(j&&j!==8?'으로':'로')};
const rnd25=(x,s)=>Math.max(s,Math.round(x/s)*s);
/* 최근 3번, 가장 무거운 무게로 한 세트들의 가장 많은 횟수로 횟수 범위를 고른다 (가볍게 덧붙인 세트는 빼고) */
function repRange(p,L){const tops=L.slice(-3).map(e=>{let B=setsOf(p,e);const W=Math.max(0,...B.map(x=>+x.kg||0));if(W)B=B.filter(x=>+x.kg===W);const A=B.map(x=>+x.r||0);return A.length?Math.max(...A):null}).filter(x=>x),m=med2(tops)||8;return m<=5?[3,5]:m<=8?[6,8]:m<=12?[8,12]:[12,15]}
const repsTxt=R=>R.every(r=>r===R[0])?R[0]+'회 '+R.length+'세트':R.join(' · ')+'회';
/* 다음 제안 (근력) */
function sNext(p){const L=xlOf(p.id).filter(e=>setsOf(p,e).length),md=smode(p),R0={p,md};
 if(!L.length)return Object.assign(R0,{t:'첫 기록부터',why:'',mood:'ok'});
 const e=L[L.length-1],fl=e.fl||0;let o;
 if(md==='kr'){const A=setsOf(p,e).filter(x=>num(x.kg)&&+x.kg>0&&num(x.r)&&+x.r>0);if(!A.length)return Object.assign(R0,{t:'무게와 횟수를 남겨 주세요',why:'세트마다 무게와 횟수가 있어야 다음을 정해요.',mood:'ok'});
  const W=Math.max(...A.map(x=>+x.kg)),R=A.filter(x=>+x.kg===W).map(x=>+x.r),n=R.length,[lo,hi]=repRange(p,L),inc=incOf(p,W),top=x=>{const B=setsOf(p,x).filter(y=>num(y.kg));return B.length?Math.max(...B.map(y=>+y.kg)):null},sumAt=x=>setsOf(p,x).filter(y=>+y.kg===W).reduce((a,y)=>a+(+y.r||0),0);
  const L4=L.slice(-4),stall=L.length>=5&&L4.every(x=>top(x)===W)&&sumAt(L4[3])<=sumAt(L4[0]);
  if(stall){const W2=rnd25(W*.9,inc>=2.5?2.5:1);o={sets:R.map(()=>({kg:W2,r:hi})),t:W2+'kg × '+hi+'회 '+n+'세트',why:W+'kg에서 4번 내리 횟수가 늘지 않았어요. 한 번 10% 가볍게 하고 다시 올려요.',mood:'warn',tag:'가볍게'}}
  else if(R.every(r=>r>=hi)&&fl<6){const W2=Math.round((W+inc)*10)/10;o={sets:R.map(()=>({kg:W2,r:lo})),t:W2+'kg × '+lo+'회 '+n+'세트',why:'지난번 '+W+'kg으로 '+n+'세트 모두 '+hi+'회를 채웠어요. 무게를 올리고 '+lo+'회부터 다시 '+hi+'회까지.',mood:'good',tag:'무게 올리기'}}
  else if(fl>=6){o={sets:R.map(r=>({kg:W,r})),t:W+'kg × '+repsTxt(R),why:'지난번이 아주 힘들었어요. 같은 무게, 같은 횟수로 한 번 더 다져요.',mood:'warn',tag:'다지기'}}
  else{const R2=R.map(r=>Math.min(hi,r+1));o={sets:R2.map(r=>({kg:W,r})),t:W+'kg × '+repsTxt(R2),why:W+'kg 그대로, 세트마다 1회씩 더. 모든 세트가 '+hi+'회가 되면 무게를 올려요.',mood:'ok',tag:'횟수 늘리기'}}
  o.rng=[lo,hi]}
 else if(md==='r'){const R=setsOf(p,e).map(x=>+x.r||0).filter(r=>r>0);if(!R.length)return Object.assign(R0,{t:'횟수를 남겨 주세요',why:'',mood:'ok'});const top=Math.max(...R),T=HARDN[p.k]||30;
  if(top>=T)o={sets:R.map(r=>({r})),t:repsTxt(R),why:'한 세트 '+top+'회를 넘었어요. 횟수를 더 늘리기보다 '+ro(HARDX[p.k]||'더 어려운 동작')+' 바꾸면 더 잘 늘어요.',mood:'good',tag:'어려운 동작으로'};
  else if(fl>=6)o={sets:R.map(r=>({r})),t:repsTxt(R),why:'지난번이 아주 힘들었어요. 같은 횟수로 한 번 더 다져요.',mood:'warn',tag:'다지기'};
  else{const R2=R.map(r=>r+1);o={sets:R2.map(r=>({r})),t:repsTxt(R2),why:'세트마다 1회씩 더. 조금씩 늘리는 게 가장 오래가요.',mood:'ok',tag:'횟수 늘리기'}}}
 else{const R=setsOf(p,e).map(x=>+x.sec||0).filter(s=>s>0);if(!R.length)return Object.assign(R0,{t:'버틴 시간을 남겨 주세요',why:'',mood:'ok'});const top=Math.max(...R);
  if(top>=120)o={sets:R.map(sec=>({sec})),t:R.map(secTxt).join(' · '),why:'2분을 넘었어요. 더 오래 버티기보다 한 팔이나 한 다리를 들어 어렵게 하면 더 잘 늘어요.',mood:'good',tag:'어려운 자세로'};
  else if(fl>=6)o={sets:R.map(sec=>({sec})),t:R.map(secTxt).join(' · '),why:'지난번이 아주 힘들었어요. 같은 시간으로 한 번 더.',mood:'warn',tag:'다지기'};
  else{const R2=R.map(s=>Math.min(120,s+5));o={sets:R2.map(sec=>({sec})),t:R2.map(secTxt).join(' · '),why:'세트마다 5초씩 더 버텨요.',mood:'ok',tag:'조금 더'}}}
 Object.assign(o,R0);
 return o}
/* ── 한눈에 (지구력 · 근력) ── */
/* 지구력 종목에서 힘들게 한 날: 체감 '힘듦' 이상(평소보다 길게 한 날은 빼고 · 10.13), 안정시 심박이 있으면 존2 위(+2), 없으면 그 종목 지난 10번과 견줘
   평균 심박이 10 넘게 높고 빠르기(거리 ÷ 시간)가 8% 넘게 빠를 때. 체력 비교에서 뺀다 */
/* 평소(지난 10번 시간의 가운데값)보다 1.25배 넘게 길게 한 날: 체감 '힘듦'이어도 길어서 힘든 것(10.13) */
function endLong(p,L,e){const v=x=>mval(p,'min',x.v||{}),m=v(e),i=L.indexOf(e),P=(i<0?L.filter(x=>x.d<e.d):L.slice(0,i)).slice(-10).map(v).filter(x=>x!=null);return m!=null&&P.length>=3&&m>=med(P)*1.25}
function endHard(p,L,e){const v=(x,k)=>mval(p,k,x.v||{}),h=v(e,'hr');if(feltHard(e)&&!endLong(p,L,e))return true;if(!num(h))return false;const Z=zones();if(Z&&Z.rhr!=null)return zOver(Z,h);
 const dk=p.m.includes('km')?'km':p.m.includes('m')?'m':null,sp=x=>{const d=dk&&v(x,dk),m=v(x,'min');return d&&m?d/m:null},i=L.indexOf(e),P=(i<0?L.filter(x=>x.d<e.d):L.slice(0,i)).slice(-10).filter(x=>num(v(x,'hr'))&&sp(x)!=null);
 if(P.length<3||sp(e)==null)return false;return +h>=med(P.map(x=>+v(x,'hr')))+10&&sp(e)>=med(P.map(sp))*1.08}
function endSignals(p,L){const Z=zones(),dk=p.m.includes('km')?'km':p.m.includes('m')?'m':null,u=dk||'min',v=(e,k)=>mval(p,k,e.v||{}),f28=addD(TODAY,-27),A=L.filter(e=>e.d>=f28&&e.d<=TODAY),G=[],fm=x=>u==='km'?fmtKm(Math.round(x*10)/10)+'km':u==='m'?Math.round(x)+'m':fmtMin(Math.round(x));
 {let e=0,t=0,nh=0,nf=0;A.forEach(r=>{const m=v(r,'min')||30,h=v(r,'hr');if(Z&&num(h)){nh++;t+=m;e+=feltHard(r)&&!endLong(p,L,r)?0:m-hrHard(m,h,Z)}else if(r.fl){nf++;t+=m;if(r.fl<=3)e+=m}});
  const g={id:'mix',t:'강도 나눔',tg:'80/20',ls:'c1'};if(!t){g.s='n';g.v='–';g.d='심박이나 체감을 남기면 쉬운 강도 비율을 보여요.'}else{const pc=Math.round(e/t*100);g.pc=pc;g.s=A.length<4?'n':pc>=75?'g':pc>=60?'w':'b';g.v='편한 강도 '+pc+'%';g.d=A.length<4?'4주 안에 4번 넘게 하면 판정해요.':(g.s==='g'?'대부분을 편하게 하고 있어요.':g.s==='w'?'편한 날이 조금 힘들어요. '+(Z?'존2('+zRange(Z,1)+')로.':'대화할 수 있는 빠르기로.'):'편한 날이 너무 힘들어요. '+(Z?'존2('+zRange(Z,1)+')까지 늦춰요.':'대화할 수 있게 늦춰요.'))+(nh?'':' 심박이 없어 체감으로 셌어요(적당 이하 = 편함).');g.viz='<div class="sgbar"><i style="width:'+pc+'%;background:'+ZC(1)+'"></i><i style="flex:1;background:'+ZC(3)+'"></i><u style="left:80%"></u></div>'}G.push(g)}
 {const sm=R=>R.reduce((a,e)=>a+(v(e,u)||0),0),a7=addD(TODAY,-6),c0=addD(TODAY,-34),W7=L.filter(e=>e.d>=a7&&e.d<=TODAY),C=L.filter(e=>e.d>=c0&&e.d<a7),ac=sm(W7),ch=Math.max(sm(C)/4,wkMax(L,u,v)*.8),small=ac<(u==='km'?10:u==='m'?2000:60),g={id:'load',t:'양 늘리기',tg:u==='min'?'한 주 시간':'한 주 거리',ls:'c2',v:'최근 7일 '+fm(ac)};let sp=null;
  if(L.length&&L[0].d<=addD(TODAY,-21))W7.forEach(e=>{const k=v(e,u);if(k==null)return;const pr=L.filter(x=>x.d>=addD(e.d,-30)&&x.d<e.d).map(x=>v(x,u)).filter(x=>x!=null);if(pr.length<3)return;const m=Math.max(...pr),r=k/m-1;if(r>.1&&(!sp||r>sp.r))sp={r,d:e.d,k,m}});
  if(!L.length||L[0].d>c0||!ch){g.s=sp?(sp.r>.3?'b':'w'):'n';g.d=sp?mdK(sp.d)+' '+fm(sp.k)+'는 최근 30일 가장 긴 '+fm(sp.m)+'보다 '+Math.round(sp.r*100)+'% 길었어요.':'5주 넘게 쌓이면 그 전 4주와 비교해 드려요.'}
  else{const r=ac/ch;g.r=r;g.s=sp&&sp.r>.3||(r>1.5&&!small)?'b':sp||r>1.3?'w':r<.8?'n':'g';g.d=sp?mdK(sp.d)+' '+fm(sp.k)+'는 최근 30일 가장 긴 '+fm(sp.m)+'보다 '+Math.round(sp.r*100)+'% 길었어요. 한 번에 10% 안쪽으로 늘려요.':'평소 주 평균 '+fm(ch)+'의 '+r.toFixed(1)+'배'+(r>1.3?'예요. 한 주에 확 늘리면 몸이 못 따라와요.':r<.8?' · 쉬어 가는 주예요.':' · 알맞아요.');g.viz='<div class="sgg"><span style="left:40%;width:25%"></span><i style="left:'+(Math.min(2,r)/2*100).toFixed(1)+'%"></i></div><div class="sggl"><span>적게</span><span>0.8~1.3배</span><span>많이</span></div>'}
  G.push(g)}
 {const hasE=!!dk&&L.some(e=>v(e,'hr')!=null&&v(e,'min')!=null),f=e=>{const d=v(e,dk),m=v(e,'min'),h=v(e,'hr');return d==null||!m?null:hasE?(h?d/(h*m):null):d/m},b0=addD(TODAY,-55),X=L.filter(e=>f(e)!=null&&!endHard(p,L,e)),A2=X.filter(e=>e.d>=f28).map(f),B2=X.filter(e=>e.d>=b0&&e.d<f28).map(f),g={id:'fit',t:'체력',tg:hasE?'같은 심박에서 가는 거리':'같은 시간에 가는 거리',ls:'b1'};
  if(!dk||A2.length<2||B2.length<2){g.s='n';g.v='–';g.d=dk?'4주씩 쌓이면 그 전 4주와 비교해요.':'거리를 남기면 체력 변화를 볼 수 있어요.'}
  else{const pc=(med2(A2)/med2(B2)-1)*100,r=Math.round(pc);g.s=pc>=2?'g':pc<=-3?'w':'n';g.v=Math.abs(r)<1?'그대로':(hasE?'같은 심박에서 ':'같은 시간에 ')+Math.abs(r)+'% '+(r>0?'더':'덜')+' 멀리';g.d=(g.s==='g'?'그 전 4주보다 좋아졌어요. 체력이 늘고 있어요.':g.s==='w'?'그 전 4주보다 조금 줄었어요. 피로 · 더위 · 잠을 살펴요.':'그 전 4주와 비슷해요.')+(hasE?'':' 심박을 남기면 더 정확해요.');
   const wk=[];for(let i=11;i>=0;i--){const s0=addD(wkStart(TODAY),-7*i),s1=addD(s0,6);wk.push(med2(X.filter(e=>e.d>=s0&&e.d<=s1).map(f)))}g.viz='<div class="sgsp">'+sparkSVG(wk,g.s==='w'?'var(--sgw)':g.s==='g'?'var(--sgg)':'var(--sub)')+'</div>'}
  G.push(g)}
 return G}
function endVerdict(G,L){const[mx,ld,ft]=G;if(!L.some(e=>e.d>=addD(TODAY,-27)))return{s:'n',h:'최근 4주 기록이 없어요',a:'오늘 하나 남기면 여기서부터 다시 봐 드려요.'};
 if(ld.s==='b')return{s:'b',h:'이번 주는 양을 줄여요',a:'다음 며칠은 짧고 편하게 하거나 쉬어요.'};if(mx.s==='b')return{s:'b',h:'편한 날을 더 편하게',a:'대화할 수 있는 빠르기로 늦추면 80/20이 맞춰져요.'};
 if(ld.s==='w')return{s:'w',h:'늘리는 속도를 조금 늦춰요',a:'한 번은 최근 30일 가장 긴 것의 10% 안쪽으로.'};if(mx.s==='w')return{s:'w',h:'편한 날이 조금 힘들어요',a:'편한 날은 대화할 수 있게.'};if(ft.s==='w')return{s:'w',h:'조금 지쳐 보여요',a:'잠과 회복을 챙겨요.'};
 {const ev=earlyV(L,L.filter(e=>e.d>=addD(TODAY,-27)));if(ev)return ev}
 if(ld.s==='n'&&ld.r!=null)return{s:'n',h:'쉬어 가는 주예요',a:'다시 늘릴 땐 천천히, 그 전 4주 평균부터.'};return{s:'g',h:'잘 쌓고 있어요',a:ft.s==='g'?ft.v+' 가요.':'지금처럼 편하게 꾸준히.'}}
/* 근력: 진도 · 한 주 세트(같은 부위 모두) · 꾸준함 */
function strSignals(p,L){const G0=tpSignals(p,L),kg=G0.find(g=>g.id==='k'),ng=G0.find(g=>g.id==='n'),part=partOf(p),a7=addD(TODAY,-6),Q=part?S.tp.filter(q=>partOf(q)===part):[p];
 let n=0;Q.forEach(q=>xlOf(q.id).filter(e=>e.d>=a7&&e.d<=TODAY).forEach(e=>{const A=setsOf(q,e);n+=A.length||(num((e.v||{}).sets)?+e.v.sets:0)}));
 const g={id:'sets',t:'한 주 세트',tg:part?PARTN[part]+' 모두':'이 종목',ls:'e4',v:'최근 7일 '+n+'세트'};
 if(part==='core'){g.s='n';g.d='몸통은 세트 수보다 자세가 먼저예요.'}else{g.s=n>20?'w':n>=10?'g':'n';g.d=n>20?'많아요. 회복이 따라오는지 봐요(잠 · 체감).':n>=10?'근육이 잘 크는 양이에요(부위마다 한 주 10세트 넘게).':n?'유지하기엔 충분해요. 키우려면 부위마다 한 주 10세트 넘게.':'최근 7일엔 없어요.'}
 g.viz='<div class="sgg"><span style="left:40%;width:40%"></span><i style="left:'+(Math.min(25,n)/25*100).toFixed(1)+'%"></i></div><div class="sggl"><span>0</span><span>10~20세트</span><span>25</span></div>';
 if(kg)kg.ls='e1';const o=sNext(p);if(kg&&o.tag==='가볍게'){kg.s='w';kg.d='같은 무게에서 4번 내리 횟수가 늘지 않았어요. 한 번 가볍게 하고 다시 올려요.'}
 return [kg,g,ng].filter(Boolean)}
function strVerdict(G,R,p){if(!R.A.length)return{s:'n',h:'최근 4주 기록이 없어요',a:'오늘 하나 남기면 여기서부터 다시 봐 드려요.'};const k=G.find(g=>g.id==='k'),s=G.find(g=>g.id==='sets'),n=G.find(g=>g.id==='n');
 if(k&&k.s==='w')return{s:'w',h:'제자리예요',a:'한 번 10% 가볍게 하고 다시 올려요.'};if(s&&s.s==='w')return{s:'w',h:'양이 많아요',a:'세트를 조금 줄이고 잠을 챙겨요.'};if(n&&n.s==='w')return{s:'w',h:'운동 횟수가 줄었어요',a:n.d};
 {const ev=earlyV(xlOf(p.id),R.A);if(ev)return ev}
 if(k&&k.s==='g')return{s:'g',h:'잘 늘고 있어요',a:smode(p)==='kr'?'지금처럼 횟수를 채우고 무게를 올려 가요.':'지금처럼 세트마다 조금씩 늘려 가요.'};return{s:'n',h:'꾸준히 하고 있어요',a:R.hd}}

const ENDLS=['a2','a3','a4','b1','c1','c2','c3','d3','d4'];
function tLearnTab(p){const t=trk(p),L=t==='str'?LESSONS.filter(x=>x.u===4):ENDLS.map(lsOf).filter(Boolean),n=L.filter(x=>lsDone(x.id)).length,nx=L.find(x=>!lsDone(x.id));
 let h='<div class="lpr"><div class="lh2"><b>'+(t==='str'?'근력 수업':'지구력 수업')+'</b><span>'+n+' / '+L.length+'강 마침</span></div><i class="gb"><b style="width:'+(n/L.length*100).toFixed(1)+'%"'+(n===L.length?' class="ok"':'')+'></b></i>'+(nx?'<button class="btn" data-open="ls:'+nx.id+'" data-push="1">'+(n?'이어서 · ':'첫 수업 · ')+lsNo(nx)+' '+esc(nx.t)+'</button>':'<p class="fine">모두 마쳤어요. 러닝 화면의 수업에서 다른 강도 볼 수 있어요.</p>')+'</div>';
 if(t==='end')h+='<p class="fine">러닝 수업 가운데 '+esc(p.n)+'에도 그대로 쓰는 강을 골라 왔어요. 심박 존 · 80/20 · 양 늘리기는 종목이 달라도 같아요.</p>';
 h+='<div class="ql">'+L.map(x=>'<button class="xrow lsr'+(lsDone(x.id)?' done':'')+'" data-open="ls:'+x.id+'" data-push="1"><span class="lno">'+(lsDone(x.id)?'✓':lsNo(x))+'</span><span class="m"><b>'+esc(x.t)+'</b><small>'+esc(x.k)+'</small></span>'+CHEV+'</button>').join('')+'</div>';
 return h+'<div class="ql"><button class="xrow" data-open="terms" data-push="1"><span class="m"><b>용어 사전</b><small>'+TERMS.length+'개</small></span>'+CHEV+'</button></div><p class="fine pfoot">'+SAFE+'</p>'}
