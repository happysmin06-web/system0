/* ───── 성장(12.2) ─────
   기록을 시작한 날을 0으로 놓고, 네 가지를 더해 선 하나로 잇는다. 남과 비교하지 않고, 앞날은 그리지 않는다.
   실력   같은 조건에서의 결과를 내 처음과 비교한다. 10 = 훈련을 안 하던 사람이 석 달쯤 해야 느는 만큼
          달리기 · 지구력: 편하게 한 날의 심박당 거리(심박이 없으면 빠르기) 8% · 근력: 추정 1RM 15% · 맨몸: 횟수를 같은 식(1 + 횟수 ÷ 30)으로 바꿔 15% · 버티기: 시간 40%
   운동량 한 주 운동 시간. 10 = 한 주 300분(세계보건기구 권장량 150~300분의 위쪽). 그보다 많은 양은 더 치지 않는다
   꾸준함 한 주에 운동한 날. 10 = 한 주 5일. 쉬는 날을 벌하지 않으려고 5일에서 멈춘다
   목표 평가  달력 탭 맨 아래에서 목표마다 고르는 오늘 평가(−2~+2)와 할 일. 10 = 날마다 '많이 가까이'. 평가한 날로 4주쯤의 평균이라 하루 평가 하나로는 거의 움직이지 않는다
   운동량과 꾸준함은 하루에 2%쯤 옅어지고 그날 한 만큼 다시 쌓인다(42일 지수 평균, 훈련 효과가 쌓이고 빠지는 빠르기). 그래서 며칠 쉬어도 거의 그대로고, 몰아서 해도 한 번에 뛰지 않는다
   '오르고 있어요'는 4주 전보다 3, 또는 8주 전보다 4 넘게 올랐을 때만. 지어낸 사람 30명씩으로 재 보니, 다섯 달 뒤 제자리인 사람에게 잘못 말하는 일이 100번에 5번쯤이고 꾸준히 느는 사람은 80번 넘게 알아본다 */
const GTAU=42,GA=1-Math.exp(-1/GTAU),GB=1-Math.exp(-1/28),GWK=300,GDAY=5,GSET=3,GPT=['sk','vo','co','go'],GN={sk:'실력',vo:'운동량',co:'꾸준함',go:'목표 평가'};
const GSC={eff:Math.log(1.08),spd:Math.log(1.08),str:Math.log(1.15),sec:Math.log(1.4)};
/* 한 번 운동한 시간(분): 시간이 있으면 그대로, 근력은 한 세트를 3분으로, 둘 다 없으면 30분 */
function gMin(p,e){const v=e.v||{};if(num(v.min)&&+v.min>0)return Math.min(240,+v.min);const n=smode(p)?setsOf(p,e).length:0;return n?Math.min(120,n*GSET):30}
/* 실력을 재는 줄: 종목마다(달리기는 장소마다) [{i 날, z 로그값}] 과 10점이 되는 폭 */
function gSeries(d0){const O=[],ix=d=>dd(d0,d);
 S.tp.forEach(p=>{if(isBody(p)||onlyMin(p))return;const L=xlOf(p.id).filter(e=>e.d<=TODAY);if(!L.length)return;const v=(e,k)=>mval(p,k,e.v||{}),put=(k,n,A,sc,m)=>{A=A.filter(x=>x.z!=null&&isFinite(x.z));if(A.length)O.push({p,k,n,A,sc,m})};
  if(isRun(p)){const st=cSt(),E=L.filter(e=>!isHard(kindOf(st,e))&&kindOf(st,e)!=='race');[false,true].forEach(t=>{const R=E.filter(e=>isT(e)===t);if(!R.length)return;const H=R.filter(e=>v(e,'eff')),hr=H.length*2>=R.length;
    put(hr?'eff':'spd',p.n+(t?' · 트레드밀':''),(hr?H:R.filter(e=>v(e,'pace'))).map(e=>({i:ix(e.d),z:hr?Math.log(v(e,'eff')):-Math.log(v(e,'pace')),g:+(plK(e)==='m')})),hr?GSC.eff:GSC.spd,3)});return}
  const md=smode(p);
  if(md==='kr')return put('e1rm',p.n,L.map(e=>{const y=v(e,'e1rm');return{i:ix(e.d),z:y>0?Math.log(y):null}}),GSC.str,2);
  if(md==='r')return put('reps',p.n,L.map(e=>{const y=v(e,'reps');return{i:ix(e.d),z:y>0?Math.log(1+y/30):null}}),GSC.str,2);
  if(md==='s')return put('sec',p.n,L.map(e=>{const y=v(e,'sec');return{i:ix(e.d),z:y>0?Math.log(y):null}}),GSC.sec,2);
  if(trk(p)==='end'){const dk=p.m.includes('km')?'km':p.m.includes('m')?'m':null;if(!dk)return;const R=L.filter(e=>v(e,dk)>0&&v(e,'min')>0&&!endHard(p,L,e)),H=R.filter(e=>v(e,'hr')>0),hr=H.length*2>=R.length;put(hr?'eff':'spd',p.n,(hr?H:R).map(e=>({i:ix(e.d),z:Math.log(v(e,dk)/v(e,'min')/(hr?v(e,'hr'):1))})),hr?GSC.eff:GSC.spd,3)}});
 return O}
/* 그 줄의 날마다의 높이: 최근 4주의 가운데값(모자라면 최근 몇 번). 처음 4주(많아야 앞쪽 절반)의 가운데값이 0 */
function gLev(A,s,N){const n=A.length,m=s.m,Y=new Float64Array(N),o={on:N,Y};let a=0,b=0;
 if(n>=m*2){let c=A.filter(x=>x.i-A[0].i<28).length;const n0=Math.max(m,Math.min(c,n>>1)),b0=med(A.slice(0,n0).map(x=>x.z)),on=A[n0-1].i;o.b0=b0;o.n0=n0;o.on=on;let lv=0,pk='';
  for(let i=on;i<N;i++){while(b<n&&A[b].i<=i)b++;while(a<b&&A[a].i<i-27)a++;const f=b-a>=m?a:Math.max(0,b-m*2),g=b-a>=m||A[b-1].i>=i-83;if(g){const k=f+'|'+b;if(k!==pk){pk=k;lv=10*(med(A.slice(f,b).map(x=>x.z))-b0)/s.sc}}Y[i]=lv}}
 return o}
/* 날마다 세는 최근 k일의 기록 수 */
function gCnt(A,N,k){const C=new Int16Array(N),n=A.length;let u=0,w=0;for(let i=0;i<N;i++){while(w<n&&A[w].i<=i)w++;while(u<w&&A[u].i<=i-k)u++;C[i]=w-u}return C}
/* 트레드밀 거리를 보는 곳이 바뀌면(워치 → 화면) 두 값을 섞지 않는다. 높이를 따로 재고, 날마다 '달라진 만큼'만 최근 4주에 많이 적은 쪽을 크게 쳐서 한 선으로 잇는다.
   그래서 바꾼 날 선이 꺾이지 않고, 그 전에 오른 만큼도 남는다. s.nd = 선이 시작되려면 더 필요한 기록 수(지금 적는 쪽) */
function gLevel(s,N){const A=s.A,m2=s.m*2,G=[0,1].map(g=>A.filter(x=>(x.g||0)===g)).filter(B=>B.length),P=G.map(B=>gLev(B,s,N));s.cn=gCnt(A,N,56);s.mx=G.length>1;
 s.nd=P.some(q=>q.on<N)?0:m2-G.find(B=>B.includes(A[A.length-1])).length;if(!s.mx)return Object.assign(s,P[0]);
 const C=G.map(B=>gCnt(B,N,28)),Y=new Float64Array(N);s.on=Math.min(P[0].on,P[1].on);
 for(let i=s.on+1;i<N;i++){let t=0,q=0;P.forEach((x,j)=>{if(i>x.on){t+=C[j][i];q+=(x.Y[i]-x.Y[i-1])*C[j][i]}});Y[i]=Y[i-1]+(t?q/t:0)}
 s.Y=Y;return s}
let GC={k:null};
/* 성장: {d0, N, g · sk · vo · co · go(날마다의 값), S(실력 줄들), …}. 기록이 없으면 null */
function growth(){const ky=REV+'|'+TODAY+'|'+S.tp.length;if(GC.k===ky&&GC.s===S)return GC.r;let d0=null;const mn=d=>{if(isDate(d)&&d<=TODAY&&(!d0||d<d0))d0=d},W=S.tp.filter(p=>!isBody(p));
 W.forEach(p=>(S.xl[p.id]||[]).forEach(e=>mn(e.d)));for(const d in S.rate)mn(d);S.ck.forEach(x=>{if(x.done)mn(x.done)});
 if(!d0){GC={k:ky,s:S,r:null};return null}
 const N=dd(d0,TODAY)+1,F=()=>new Float64Array(N),R={d0,N,g:F(),sk:F(),vo:F(),co:F(),go:F(),mi:F(),dy:new Uint8Array(N),od:new Uint8Array(N),nr:0},ob=Array.from({length:N},()=>null),ad=(d,x)=>{const i=dd(d0,d);if(i<0||i>=N)return;(ob[i]=ob[i]||[]).push(x);R.od[i]=1;R.nr++};
 W.forEach(p=>(S.xl[p.id]||[]).forEach(e=>{if(e.d>TODAY)return;const i=dd(d0,e.d);R.mi[i]+=gMin(p,e);R.dy[i]=1}));
 for(const d in S.rate)if(d<=TODAY)for(const id in S.rate[d])if(num(S.rate[d][id]))ad(d,+S.rate[d][id]);
 S.ck.forEach(x=>{if(!isDate(x.d))return;if(x.done)ad(x.done,x.done<=x.d?1:0);else if(x.d<TODAY)ad(addD(x.d,1),-1)});
 const Q=gSeries(d0).map(s=>gLevel(s,N));let v=0,c=0,o=0,lo=-1,k=0;R.S=Q;Q.forEach(s=>{s.c=F()});
 for(let i=0;i<N;i++){let w=0;for(let j=Math.max(0,i-6);j<=i;j++)w+=R.dy[j];
  v+=(R.mi[i]-v)*GA;c+=(Math.min(1,w/GDAY)-c)*GA;if(ob[i]){o+=(avg(ob[i])-o)*GB;lo=i}else if(lo>=0&&i-lo>28)o-=o*GA;
  /* 새 종목이 끼어도 선이 꺼지지 않게: 날마다 '달라진 만큼'만, 자주 하는 종목일수록 크게 더한다 */
  let t=0;Q.forEach(s=>{if(s.on<=i)t+=s.cn[i]});Q.forEach(s=>{const q=i>s.on&&t?(s.Y[i]-s.Y[i-1])*s.cn[i]/t:0;s.c[i]=(i?s.c[i-1]:0)+q;k+=q});
  R.vo[i]=10*Math.min(1,v*7/GWK);R.co[i]=10*c;R.go[i]=5*o;R.sk[i]=k;R.g[i]=k+R.vo[i]+R.co[i]+R.go[i]}
 GC={k:ky,s:S,r:R};return R}
/* 보이는 숫자: 네 가지를 더하면 언제나 합계와 같게 나눈다 */
function gInt(R,i){const T=Math.round(R.g[i]),o={},A=GPT.map(k=>({k,v:R[k][i]}));let r=T;A.forEach(x=>{o[x.k]=Math.floor(x.v);x.f=x.v-Math.floor(x.v);r-=o[x.k]});A.sort((x,y)=>y.f-x.f);for(let j=0;r>0&&j<4;j++){o[A[j].k]++;r--}o.g=T;return o}
/* ── 화면: 운동 탭 맨 위의 선 하나. 누르면 네 가지가 얼마나 쌓였는지와 기준이 나온다 ── */
const gS=n=>n>0?'+'+n:n<0?'−'+-n:'0',gV=n=>n<0?'−'+-n:''+(n||0);
/* 4주 전과 비교한 한마디. 보이는 숫자끼리 빼므로 네 가지의 차이를 더하면 언제나 전체의 차이와 같다 */
function gSay(R,i){if(i==null)i=R.N-1;const n=i+1,j=Math.max(0,i-28),A=gInt(R,i),B=gInt(R,j),D={};['g'].concat(GPT).forEach(k=>D[k]=A[k]-B[k]);let c=0;for(let x=Math.max(0,i-27);x<=i;x++)if(R.dy[x]||R.od[x])c++;
 const r=n>28?'4주 전':'처음',o=(s,h,p)=>({s,h,p,A,D,r}),d=D.g,w=r+'보다 '+gS(d)+'. ',top=f=>GPT.slice().sort((x,y)=>f*(D[y]-D[x]))[0];
 if(n<21)return o('n','이제 시작이에요',n+'일째예요. 3주가 되면 처음과 비교해요.');
 if(c<3)return o('n','최근 기록이 적어요','4주 안에 3번 넘게 쌓이면 다시 비교해요.');
 if(d>=3){const k=top(1);return o('g','오르고 있어요',w+(k==='go'?'목표에 많이 가까워졌어요.':jo(GN[k],'이','가')+' 가장 많이 올랐어요.'))}
 if(d<=-3){let m=1e9;for(let x=j;x<=i;x++)m=Math.min(m,R.g[x]);const u=A.g-Math.round(m);if(u>=2&&R.g[i]-R.g[i-7]>=1)return o('g','다시 오르고 있어요','가장 낮았던 날보다 '+gS(u)+'. 이대로 이어 가요.');
  const k=top(-1);return k==='vo'||k==='co'?o('n','쉬어 가는 중이에요',w+(D.sk>=-1?'실력은 그대로예요.':'실력도 조금 내려왔어요.')):o('n','조금 내려왔어요',w+(k==='go'?'목표 평가가 낮아졌어요.':'실력이 가장 많이 달라졌어요.'))}
 if(d>=1&&n>57){const Z=gInt(R,i-56),u=A.g-Z.g;if(u>=4){const E={g:u};GPT.forEach(k=>E[k]=A[k]-Z[k]);const k=GPT.slice().sort((x,y)=>E[y]-E[x])[0];/* 창의 줄마다 붙는 차이도 이 말과 같은 때(8주 전)와 비교한다 */return Object.assign(o('g','천천히 오르고 있어요','8주 전보다 '+gS(u)+'. '+(k==='go'?'목표에 많이 가까워졌어요.':jo(GN[k],'이','가')+' 가장 많이 올랐어요.')),{D:E,r:'8주 전'})}}
 return o('n','지키고 있어요',d?w+'이 정도는 날마다 오르내려요.':r+'과 같은 높이예요.')}
/* 부드러운 선: 점과 점 사이에서 넘치지 않는다(오르기만 했으면 오르기만 하는 선) */
function gPath(P){const n=P.length;if(!n)return '';let s='M'+jN(P[0][0])+' '+jN(P[0][1]);if(n<2)return s;const d=[],m=[];for(let i=0;i<n-1;i++)d.push((P[i+1][1]-P[i][1])/(P[i+1][0]-P[i][0]));m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);
 for(let i=0;i<n-1;i++){const h=(P[i+1][0]-P[i][0])/3;s+='C'+jN(P[i][0]+h)+' '+jN(P[i][1]+m[i]*h)+' '+jN(P[i+1][0]-h)+' '+jN(P[i+1][1]-m[i+1]*h)+' '+jN(P[i+1][0])+' '+jN(P[i+1][1])}return s}
/* 그래프 자리: 날 → 가로, 높이 → 세로. 한 달이 안 되면 한 달 너비로 잡아서 선이 가파르게 부풀지 않게 하고, 세로는 적어도 10까지 */
function gBox(R,a,H,o){const n=R.N,W=320,x0=9,x1=W-15,y0=o&&o.y0||30,y1=H-24,sp=Math.max(28,n-1);let lo=0,hi=o&&o.hi||10;for(let i=0;i<n;i++){lo=Math.min(lo,a[i]);hi=Math.max(hi,a[i])}return{W,H,x0,x1,y0,y1,lo,hi,X:i=>x0+(x1-x0)*i/sp,Y:v=>y1-(y1-y0)*(v-lo)/(hi-lo)}}
/* 날마다의 값에서 그릴 점만: 한 달까지는 날마다, 석 달까지는 사흘마다, 그 뒤로는 한 주마다. 끝은 언제나 오늘 */
function gIdx(n){const s=n<=30?1:n<=92?3:7,L=[];for(let i=n-1;i>0;i-=s)L.unshift(i);if(L[0]!==0)L.unshift(0);if(L.length>2&&L[1]-L[0]<s*.6)L.splice(1,1);return L}
function gChart(R,o){o=o||{};const a=o.a||R.g,n=R.N,H=o.H||126,B=gBox(R,a,H,o),L=gIdx(n),P=L.map(i=>[B.X(i),B.Y(a[i])]),c=o.c||'var(--acc)',i=n-1,j=n>28?n-29:-1,x=B.X(i),y=B.Y(a[i]),d=gPath(P),b0=B.Y(0),f=v=>v.toFixed(1);
 let g='<path d="M'+B.x0+' '+f(b0)+'H'+(B.W-4)+'" stroke="var(--sep)" stroke-width="1"/>';
 if(n>1)g+='<path class="gwa" d="'+d+'L'+f(x)+' '+f(b0)+'L'+B.x0+' '+f(b0)+'Z" style="--j:'+c+'"/>'+jLine(d,3.8,c,{k:'line'})+(o.k==='tp'?P.map(p=>'<circle class="pt0 gwz" cx="'+f(p[0])+'" cy="'+f(p[1])+'" r="1.5"/>').join(''):'');
 if(j>=0)g+=jBall(B.X(j),B.Y(a[j]),3.9,c,{k:'pt0 o'});
 g+=jBall(x,y,5.8,'var(--now)',{k:'pt0'});
 const xw=Math.min(B.W-20,x);g+='<text class="cv gwn" x="'+f(xw)+'" y="'+f(y-13)+'" text-anchor="middle">'+esc(o.v!=null?o.v:gV(Math.round(a[i])))+'</text>';
 g+='<text class="cx" x="'+(B.x0-3)+'" y="'+(H-6)+'">'+esc(o.l0||mdK(R.d0))+'</text>';if(x>84)g+='<text class="cx" x="'+f(Math.min(B.W-15,x))+'" y="'+(H-6)+'" text-anchor="middle">오늘</text>';if(j>=0&&x-B.X(j)>=38&&B.X(j)>88)g+='<text class="cx" x="'+f(B.X(j))+'" y="'+(H-6)+'" text-anchor="middle">4주 전</text>';
 return '<svg class="tpc gwc" viewBox="0 0 '+B.W+' '+H+'" role="img" aria-label="'+esc(o.lb||'성장 '+Math.round(a[i]))+'">'+g+(o.x||'')+'</svg>'}
function gParts(A){return '<span class="gwp">'+GPT.map(k=>'<span><b>'+gV(A[k])+'</b><small>'+GN[k]+'</small></span>').join('')+'</span>'}
const GNO='운동이나 목표 평가를 하나 남기면 여기서부터 선이 시작돼요.';
function growCard(){const R=growth();if(!R)return '<button class="gl gwb gwe" data-open="grow"><span class="glh"><small>성장'+CHEV+'</small><span class="gwd">'+GNO+'</span></span></button>';const V=gSay(R);
 return '<button class="gl gwb" data-open="grow" aria-label="성장 '+V.A.g+', '+esc(V.h)+'"><span class="glh s-'+V.s+'"><small>성장'+CHEV+'</small><b>'+esc(V.h)+'</b><span class="gwd">'+esc(V.p)+'</span></span>'+gChart(R,{v:gV(V.A.g)})+gParts(V.A)+'</button>'}
/* 실력 줄 하나를 말로: 처음과 비교해 얼마나 달라졌는지. z = 끝맺음까지(카드 제목), 아니면 목록에 넣을 짧은 말 */
function gWhat(s,i,z){const y=s.Y[i]/10*s.sc,q=Math.round((Math.exp(y)-1)*100),a=Math.abs(q)+'%',e=(x,w)=>x+(z?' '+w:''),two=(u,w,f,h)=>u===w?e(h+' '+f(w)+(z?'로':''),'그대로예요'):e(h+' '+f(u)+'에서 '+f(w)+'로',w>u?'늘었어요':'줄었어요');
 if(s.k==='reps')return two(Math.round(30*(Math.exp(s.b0)-1)),Math.round(30*(Math.exp(s.b0+y)-1)),n=>n+'회','한 세트');
 if(s.k==='sec')return two(Math.round(Math.exp(s.b0)),Math.round(Math.exp(s.b0+y)),secTxt,'버틴 시간');
 if(!q)return z?'처음과 비슷해요':'처음과 비슷';
 if(s.k==='e1rm')return e(a+(q>0?' 더 무겁게':' 가볍게'),'들어요');
 if(s.k==='eff')return e('같은 심박으로 '+a+(q>0?' 더 멀리':' 덜'),'가요');
 return isRun(s.p)?e(a+(q>0?' 더 빠르게':' 느리게'),'달려요'):e('같은 시간에 '+a+(q>0?' 더 멀리':' 덜'),'가요')}
/* 지금 이어지고 있는 실력 줄: 많이 한 종목부터, 종목마다 하나 */
function gLive(R){const i=R.N-1,o=[];R.S.filter(s=>s.on<=i&&s.cn[i]>0).sort((a,b)=>b.cn[i]-a.cn[i]).forEach(s=>{if(!o.some(x=>x.p.id===s.p.id))o.push(s)});return o}
function gEv(R,k){const i=R.N-1,w=Math.min(42,R.N),a=R.N-w,sum=A=>{let t=0;for(let x=a;x<=i;x++)t+=A[x];return t},wk=t=>t/w*7;
 if(k==='sk'){const L=gLive(R);return L.length?L.slice(0,2).map(s=>s.p.n+' '+gWhat(s,i)).join(' · '):'아직 재는 중이에요. 같은 운동이 예닐곱 번 쌓이면 비교해요.'}
 if(k==='vo'){const t=sum(R.mi),m=wk(t);return m<1?'최근 운동 기록이 없어요':w<14?'지금까지 '+fmtMin(Math.round(t))+'쯤 운동했어요':'한 주에 '+fmtMin(Math.round(m/5)*5||5)+'쯤 운동했어요'}
 if(k==='co'){const t=sum(R.dy);return !t?'최근 운동 기록이 없어요':w<14?'지금까지 '+t+'일 운동했어요':'한 주에 '+(Math.round(wk(t)*10)/10)+'일쯤 운동했어요'}
 const E=[];for(let x=Math.max(0,i-27);x<=i;x++){const r=S.rate[addD(R.d0,x)]||{};for(const id in r)if(num(r[id]))E.push(+r[id])}const f=addD(TODAY,-27),C=S.ck.filter(x=>x.done&&x.done>=f&&x.done<=TODAY).length;
 return [E.length?'달력 탭에서 고른 평가 평균 '+(avg(E)>0?'+':avg(E)<0?'−':'')+Math.abs(avg(E)).toFixed(1):'',C?'끝낸 할 일 '+C+'개':''].filter(Boolean).join(' · ')||(ddLive().length?'달력 탭 맨 아래에서 목표마다 고르면 쌓여요':'목표를 정하면 달력 탭에서 날마다 평가할 수 있어요')}
/* 네 가지의 작은 선: 세로 눈금이 모두 같아서 크기도 견줄 수 있다 */
function gMini(R,k,hi){const L=gIdx(R.N),W=78,H=30,n=Math.max(28,R.N-1),P=L.map(i=>[3+(W-9)*i/n,H-5-(H-10)*Math.max(-.12,Math.min(1,R[k][i]/hi))]),e=P[P.length-1];return '<svg class="gmn" viewBox="0 0 '+W+' '+H+'" aria-hidden="true"><path d="M3 '+(H-5)+'H'+(W-3)+'" stroke="var(--sep)"/><path d="'+gPath(P)+'" fill="none" stroke="var(--acc)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="'+jN(e[0])+'" cy="'+jN(e[1])+'" r="3" fill="var(--now)"/></svg>'}
const GCR=[['sk','처음보다 달리기 8%, 근력 15% 늘면 10이에요. 운동을 안 하던 사람이 석 달쯤 꾸준히 해야 느는 만큼이고, 위로 끝이 없어요.'],['vo','한 주에 300분 하면 10까지 올라요. 세계보건기구가 권하는 150~300분의 위쪽이에요.'],['co','한 주에 5일 하면 10까지 올라요. 쉬는 날도 필요해서 5일이면 다 채운 것으로 쳐요.'],['go',"달력 탭 맨 아래의 '목표에 가까워졌나요?'에서 고른 답이에요. 날마다 '많이 가까이'면 10까지 올라요. 할 일을 제때 끝내도 올라요."]];
const gLn=(R,i)=>{const A=gInt(R,i);return '<b>'+(i===R.N-1?'오늘':esc(mdK(addD(R.d0,i))))+' '+gV(A.g)+'</b><span>'+GPT.map(k=>GN[k]+' '+gV(A[k])).join(' · ')+'</span>'};
function growSheet(){const R=growth();if(!R)return hd('','성장')+'<div class="shb gws"><p class="empty">'+GNO+'</p>'+gRule()+gStat()+'</div>';
 const V=gSay(R),i=R.N-1,hi=Math.max(10,...GPT.map(k=>Math.max(...R[k])));
 return hd(mdK(R.d0)+'부터 '+R.N+'일째','성장')+'<div class="shb gws"><div class="glh s-'+V.s+'"><b>'+esc(V.h)+'</b><p>'+esc(V.p)+'</p></div><div class="gwt" id="gwt">'+gChart(R,{v:gV(V.A.g),H:158,x:'<g class="gwx" hidden></g>'})+'<p class="gwr" id="gwr" aria-live="polite">'+gLn(R,i)+'</p></div>'
  +(R.N>=21?'<p class="gwh">'+V.r+'보다</p>':'')+'<div class="gwl">'+GPT.map(k=>'<div class="gwi"><b>'+GN[k]+'</b>'+gMini(R,k,hi)+'<span class="v"><b>'+gV(V.A[k])+'</b>'+(R.N>=21?'<small>'+(V.D[k]?gS(V.D[k]):'그대로')+'</small>':'')+'</span><p>'+esc(gEv(R,k))+'</p></div>').join('')+'</div>'
  +gRule(R)+gStat()+'</div>'}
/* 창 맨 아래: 운동 통계로 가는 줄. 예전에 운동 탭 맨 위에 있던 '이번 주'가 여기 있다 */
function gStat(){const w=wkStart(TODAY),A=wkAgg(w,addD(w,6));return '<div class="ql"><button class="xrow" data-open="ws" data-push="1"><span class="m"><b>운동 통계</b><small>이번 주 '+(A.days.size?A.days.size+'일 운동'+(A.min?' · '+fmtMin(A.min):''):'아직 없어요')+'</small></span>'+CHEV+'</button></div>'}
function gRule(R){return '<div class="gwk"><div class="sub2">성장의 기준</div><p>기록을 시작한 날을 0으로 놓고 네 가지를 더한 높이예요. 내 처음과만 비교해요.</p><dl>'+GCR.map(x=>'<dt>'+GN[x[0]]+'</dt><dd>'+esc(x[1])+'</dd>').join('')+'</dl><p>운동량과 꾸준함은 두세 달에 걸쳐 쌓이고, 하루에 2%쯤만 옅어져서 며칠 쉬어도 거의 그대로예요. 루틴과 몸무게는 넣지 않았어요.</p>'+(R&&R.S.some(s=>s.mx)?'<p>트레드밀에서 워치 거리로 적은 때와 트레드밀 거리로 적은 때는 실력을 따로 재서 한 선으로 이었어요.</p>':'')+'</div>'}
/* 창의 그래프를 짚으면 그날의 높이를 읽어 준다 */
function gTouch(e){const t=e.target.closest&&e.target.closest('#gwt svg.gwc');if(!t)return;const R=growth();if(!R)return;const q=t.getBoundingClientRect(),B=gBox(R,R.g,158),n=R.N,i=Math.max(0,Math.min(n-1,Math.round(((e.clientX-q.left)/q.width*B.W-B.x0)/(B.x1-B.x0)*Math.max(28,n-1)))),g=t.querySelector('.gwx'),x=jN(B.X(i));
 g.removeAttribute('hidden');g.innerHTML='<path d="M'+x+' '+B.y0+'V'+jN(B.Y(0))+'" stroke="var(--sub)" stroke-width="1"/><circle cx="'+x+'" cy="'+jN(B.Y(R.g[i]))+'" r="4.5" fill="var(--ink)" stroke="var(--card)" stroke-width="2"/>';$('#gwr').innerHTML=gLn(R,i)}
document.addEventListener('pointerdown',gTouch);document.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch')gTouch(e)});
/* 종목 화면의 선: 그 종목의 실력만. 기록이 모자라면 몇 번 더 필요한지 */
function growTp(p){const R=growth();if(!R)return '';const w=isRun(p)&&RPL!=='a'?RPL==='t':null,Q=R.S.filter(s=>s.p.id===p.id&&(w==null||/트레드밀$/.test(s.n)===w)).sort((a,b)=>b.cn[R.N-1]-a.cn[R.N-1]||b.A.length-a.A.length),s=Q[0];if(!s||dd(xlOf(p.id)[0].d,TODAY)<20)return '';const m=s.nd;
 if(m>0)return '<p class="gwn0">'+(isRun(p)?'편하게 달린 기록이 ':'기록이 ')+m+'번 더 쌓이면 실력의 선이 시작돼요.</p>';
 const i=R.N-1,off=s.on,N=i-off+1,T={N,d0:addD(R.d0,off)},a=Float64Array.from({length:N},(_,x)=>s.Y[off+x]),q=(Math.exp(a[N-1]/10*s.sc)-1)*100,pl=!isRun(p)||R.S.filter(x=>x.p.id===p.id).length<2?s.p.n!==s.n?' · 트레드밀':'':' · '+plW(/트레드밀$/.test(s.n)?'t':'o');
 return '<div class="gwo"><p><small>처음과 비교하면'+esc(pl)+'</small><b>'+esc(gWhat(s,i,1))+'</b></p>'+gChart(T,{a,H:108,k:'tp',v:s.k==='reps'?Math.round(30*(Math.exp(s.b0+a[N-1]/10*s.sc)-1))+'회':s.k==='sec'?secTxt(Math.exp(s.b0+a[N-1]/10*s.sc)):gS(Math.round(q))+'%',c:col(p.c),lb:gWhat(s,i,1)})+'</div>'}
/* 오늘 화면 날짜 아래의 한 줄 */
function growLine(){const R=growth();if(!R)return '';const V=gSay(R);return '<button class="gwq" data-open="grow" aria-label="성장 '+V.A.g+', '+esc(V.h)+'">성장 <b>'+gV(V.A.g)+'</b> · '+esc(V.h)+CHEV+'</button>'}
