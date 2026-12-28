/* ───── 러닝 기록 읽기 ─────
   심박 구간: 최대 심박(워치 값, 없으면 208 − 0.7 × 나이 · Tanaka 2001)을 5구간으로 나눈다. 안정시 심박을 넣으면 여유 심박(최대 − 안정시)으로 나눈다(Karvonen).
   지난 기록에서 평소 시간 · 거리, 최근 4주 가장 긴 거리, 달리기 종류(쉬운 · 오래 · 힘든)를 읽어 통계 · 수업 · 해설에 쓴다. 날마다 할 일을 정하지 않는다. */
const ZP=[.5,.6,.7,.8,.9];
const ZN=[['회복','걷기 · 아주 가볍게'],['이지런','대화할 수 있는 빠르기'],['템포','말이 짧아지는 빠르기'],['역치','몇 마디만 할 수 있는 빠르기'],['최대','말할 수 없는 빠르기 · 짧게만']];
const ZC=i=>i<0?'var(--z0)':'var(--z'+(i+1)+')';
const runP=()=>S.tp.find(isRun)||null;
function cAge(){const b=S.prof&&S.prof.bd,a=S.coach.age;if(isDate(b))return ageOn(b,TODAY);if(a&&num(a.a)&&isDate(a.d))return +a.a+Math.floor(dd(a.d,TODAY)/365.25);return null}
function zones(){const c=S.coach,a=cAge(),mm=num(c.mhr)&&+c.mhr>=120&&+c.mhr<=230,max=mm?+c.mhr:a!=null&&a>=10&&a<=100?Math.round(208-.7*a):null;if(!max)return null;
 const r=num(c.rhr)&&+c.rhr>=30&&+c.rhr<max-40?+c.rhr:null,at=p=>Math.round(r!=null?r+(max-r)*p:max*p);return{max,mm,age:a,rhr:r,b:ZP.map(at)}}
const zRange=(Z,i)=>Z.b[i]+'–'+(i<4?Z.b[i+1]-1:Z.max);
/* 쉬운 날이 넘었는지: 손목 심박의 오차와 드리프트를 봐서 존2 위끝 + 2까지는 존2로 본다 */
const ZT=2,zOver=(Z,h)=>!!Z&&num(h)&&+h>Z.b[2]-1+ZT;
/* 빠르게 달린 날: 안정시 심박을 넣어 존이 내 몸에 맞으면 평균 심박이 존2 위(+2)일 때.
   안정시 심박이 없으면 나이로 어림한 존은 거칠어서, 내 지난 달리기(최근 10번)와 견준다:
   평균 심박이 가운데값보다 10 넘게 높고 페이스가 8% 넘게 빠를 때. 같은 st 안에서는 한 번만 계산 */
function fastDay(st,e){const c=st._fd||(st._fd=new Map());if(c.has(e))return c.get(e);const h=st.v(e,'hr');let r=false;
 if(num(h)){const Z=zones();if(Z&&Z.rhr!=null)r=zOver(Z,h);else{const i=st.A.indexOf(e),P=(i<0?st.A.filter(x=>x.d<e.d):st.A.slice(0,i)).filter(x=>sameD(x,e)).slice(-10).filter(x=>num(st.v(x,'hr'))&&num(st.v(x,'pace'))),pc=st.v(e,'pace');
  if(P.length>=3&&num(pc)){const mh=med(P.map(x=>+st.v(x,'hr'))),mp=med(P.map(x=>+st.v(x,'pace')));r=+h>=mh+10&&+pc<=mp*.92}}}
 c.set(e,r);return r}
/* 체감으로 보정(10.13): 체감 '힘듦' 이상이면 평균 심박이 낮게 나와도 힘든 날이다.
   심박은 몸보다 늦게 올라 처음 몇 분이 평균을 끌어내리고, 짧고 세게 달릴수록 그 몫이 커서 평균이 실제보다 낮다.
   다만 롱런(평소보다 1.25배 넘게 긴 날)은 길어서 힘든 것이라 체감만으로는 힘든 날로 치지 않는다 */
const feltHard=e=>!!e&&+e.fl>=5;
/* 평균 심박으로 본 힘든 강도 시간: 존2 위끝 +2(손목 오차)까지는 모두 쉬운 강도, 그 위 8 사이는 비율, 그 위는 모두 */
const hrHard=(m,h,Z)=>!m||!Z||!num(h)?0:m*Math.max(0,Math.min(1,(+h-(Z.b[2]-1)-ZT)/8));
/* 예전 계획에 적어 둔 종류(있으면 그것이 먼저) */
const planKind=e=>{const g=S.coach.log[e.d];return g&&g.a!=='rest'&&KN[g.k]&&g.k!=='rest'?g.k:null};
/* 한 번 달린 시간 가운데 힘든 강도 시간(분). 강도 나눔 · 브리핑 · 수업이 모두 이것 하나로 센다.
   대회: 모두. 계획에 적어 둔 템포런: 워밍업 · 쿨다운(15분)을 뺀 나머지(짧게 끝낸 날도 반은), 인터벌: 그중 60%.
   계획 없이 힘들게 달린 날: 체감 '힘듦' 이상이면 모두, 아니면 반 이상(평균 심박이 높으면 그만큼 더).
   예전엔 계획 없이 힘들게 달린 날도 15분을 빼서, 14분을 세게 달린 날이 힘든 강도 0분으로 세졌다(10.13 고침).
   쉬운 날(이지런 · 롱런): 평균 심박으로 */
function hardOf(st,e,Z){const m=+st.v(e,'min')||0;if(!m)return 0;const k=kindOf(st,e),pk=planKind(e),hz=()=>hrHard(m,st.v(e,'hr'),Z);
 if(k==='race')return m;if(pk==='tempo'||pk==='int'){const b=Math.max(m-15,m/2);return pk==='int'?b*.6:b}
 if(k==='tempo')return feltHard(e)?m:Math.max(m/2,hz());return hz()}
const zoneOf=(Z,h)=>{if(!Z||!num(h))return null;for(let i=4;i>=0;i--)if(+h>=Z.b[i])return i;return -1};
const KN={rest:'쉬기',easy:'이지런',long:'롱런',tempo:'템포런',int:'인터벌',race:'대회'},KZ={rest:-1,easy:1,long:1,tempo:2,int:3,race:2};
const isHard=k=>k==='tempo'||k==='int';
const fmtKm=x=>String(Math.round(x*100)/100);

/* 지난 기록에서 코치가 보는 것 */
function cSt(){const p=runP(),lg=S.coach.log,A=p?xlOf(p.id).filter(e=>{const v=e.v||{};return num(v.km)||num(v.min)}):[],P=A.filter(e=>e.d<TODAY),T=A.filter(e=>e.d===TODAY),last=P[P.length-1]||null,yd=addD(TODAY,-1);
 /* 안 뛴 날: 쉬는 날로 남긴 날은 빼고, 아프거나 다쳤거나 시간이 없어 쉬었으면 그 뒤 3일도 뺀다 (시험 · 감기 주간에 재촉하지 않게) */
 let idle=0;if(last){const ex=new Set();for(const d in lg){const g=lg[d];if(!g||g.a!=='rest'||d<=last.d)continue;const n=g.why==='sick'||g.why==='hurt'||g.why==='time'?3:0;for(let i=0;i<=n;i++)ex.add(addD(d,i))}for(let d=addD(last.d,1);d<TODAY;d=addD(d,1))if(!ex.has(d))idle++}
 let streak=0;for(let d=yd;P.some(e=>e.d===d);d=addD(d,-1))streak++;
 const v=(e,k)=>mval(p,k,e.v||{}),f28=addD(TODAY,-28),P28=P.filter(e=>e.d>=f28),k28=noW(P28).map(e=>v(e,'km')).filter(x=>x!=null),w=wkStart(TODAY);
 /* 닻: 4~8주 전의 평소 값. 지금의 평소 값이 그보다 25% 넘게 벗어나지 않게 묶는다 — 답이 쌓여 한쪽으로 끝없이 불어나거나 줄어드는 것을 막는다 */
 const typ=(Q,k)=>{const O=Q.filter(e=>e.d>=addD(TODAY,-56)&&e.d<f28),x=med(Q.slice(-6).map(e=>v(e,k))),a=med(O.map(e=>v(e,k)));return x==null||a==null||O.length<3?x:Math.max(a*.75,Math.min(a*1.25,x))};
 /* 트레드밀 거리와 워치 거리가 섞여 있으면 평소 거리도 따로(3번 넘게 쌓인 쪽만). 안 그러면 바꾼 뒤에 예전 이지런이 롱런으로 바뀐다 */
 const tyD=mixT(P)?{t:typ(P.filter(e=>plK(e)==='t'),'km'),m:P.filter(e=>plK(e)==='m').length>2?typ(P.filter(e=>plK(e)==='m'),'km'):null}:null;
 return{p,A,P,T,last,yd,lastY:!!last&&last.d===yd,gap:last?dd(last.d,TODAY):null,idle,streak,typMin:typ(P,'min'),typKm:typ(P,'km'),tyD,long28:k28.length?Math.max(...k28):null,n28:P28.length,W:A.filter(e=>e.d>=w&&e.d<=TODAY),w,nT:S.coach.n||3,lastFl:last&&last.fl||0,v}}
/* 그날 무엇을 했는지: 코치에게 답한 날은 그 답, 아니면 거리로 (평소의 1.25배 이상이면 오래 달리기) */
/* 달리기 종류: 적어 둔 종류 → 빠르게 달린 날이면 템포런 → 거리로 롱런 → 체감 '힘듦' 이상이면 템포런(10.13) → 이지런.
   심박을 안 봐서 빠르게 달린 날이 이지런으로 섞이던 것을 고침(10.1.2) */
function kindOf(st,e){const pk=planKind(e);if(pk)return pk;if(fastDay(st,e))return 'tempo';const km=st.v(e,'km'),ty=st.tyD&&st.tyD[plK(e)]||st.typKm;if(km!=null&&ty&&km>=ty*1.25)return 'long';return feltHard(e)?'tempo':'easy'}
/* 이번 주 계획: 쉬운 달리기가 대부분(시간으로 80% 안팎), 오래 달리기 한 번, 힘든 달리기 한 번(최근 4주 6번 넘게 달렸을 때만).
   힘든 날은 템포와 인터벌을 번갈아 한다(인터벌은 최근 4주 8번 넘게 달렸을 때부터). 같은 것만 되풀이하지 않게. */
const PLAN={2:['easy','long'],3:['easy','H','long'],4:['easy','H','easy','long'],5:['easy','H','easy','easy','long'],6:['easy','H','easy','easy','easy','long']};
/* 지난번 힘든 날이 템포였으면 인터벌, 아니면 템포 (이번 주 것은 빼고 본다) */
function hardKind(st){if(st.n28<8)return 'tempo';for(let i=st.P.length-1;i>=0;i--){const e=st.P[i];if(e.d<addD(TODAY,-42))break;if(e.d>=st.w)continue;const k=kindOf(st,e);if(isHard(k))return k==='tempo'?'int':'tempo'}return 'tempo'}
/* 가벼운 주: 가벼운 주 없이 3주를 내리 채웠으면(주 n번) 이번 주는 짧고 쉽게(힘든 날 없이). 지난 16주를 앞에서부터 센다 */
function lightWeek(st){const n=st.nT;let run=0;for(let i=16;i>=1;i--){const a=addD(st.w,-7*i),b=addD(a,6),c=st.A.filter(e=>e.d>=a&&e.d<=b).length;if(run>=3)run=0;else run=c>=n?run+1:0}return run>=3}
function cPlan(st){const rc=raceOf(st),tp=rc&&rc.dr<=7,lt=!tp&&lightWeek(st),hk=hardKind(st),pl=PLAN[st.nT].map(k=>tp?'easy':k==='H'?(st.n28<6||lt?'easy':hk):k),rem=pl.slice(),done=st.W.map(e=>kindOf(st,e));
 done.forEach(k=>{let i=isHard(k)?rem.findIndex(isHard):rem.indexOf(k);if(i<0)i=rem.indexOf('easy');if(i<0&&rem.length)i=0;if(i>=0)rem.splice(i,1)});return{pl,done,rem,lt,tp}}
/* 대회: 러닝 목표에 이은 그날(아직 안 지난 것). 거리 · 남은 날 · 남은 주 */
function raceOf(st){const p=st.p||runP(),g=p&&p.goal;if(!g||!g.race)return null;const e=S.ev[g.race];if(!e||!e.link||e.d<TODAY)return null;const dr=dd(TODAY,e.d);return{id:g.race,n:e.t,d:e.d,dr,wk:Math.floor(dr/7),km:num(g.km)?+g.km:null}}
/* 사흘 넘게 비면(쉬는 날로 남긴 날은 빼고) 한마디. 오늘 답했거나 달렸으면 조용히 */


/* 심박 구간 */
function cZoneHTML(){const st=cSt(),Z=zones();if(!Z)return '<div class="ccard"><div class="lh2"><b>심박 구간</b></div><p class="fine">나이를 넣으면 알맞은 심박 구간을 계산해요. 생일을 넣었다면 자동으로 계산돼요.</p><button class="btn ghost" data-open="cs">나이 넣기</button></div>';
 const H=st.A.filter(e=>e.d>=addD(TODAY,-27)).map(e=>zoneOf(Z,st.v(e,'hr'))).filter(z=>z!=null),cn=[0,0,0,0,0];H.forEach(z=>cn[Math.max(0,z)]++);const ez=cn[0]+cn[1];
 return '<div class="ccard"><div class="lh2"><b>심박 구간</b><button class="lk" data-open="cs">고치기</button></div><div class="zl">'+[4,3,2,1,0].map(i=>'<div class="zr'+(i===1?' on':'')+'"><i style="background:'+ZC(i)+'"></i><b>존'+(i+1)+'</b><span>'+ZN[i][0]+'<small>'+ZN[i][1]+'</small></span><em>'+zRange(Z,i)+'</em></div>').join('')+'</div>'
  +(H.length?'<div class="zd"><div class="zbar">'+cn.map((n,i)=>n?'<i style="flex:'+n+';background:'+ZC(i)+'"></i>':'').join('')+'</div><p class="fine">최근 4주 '+H.length+'번 중 평균 심박이 존2 이하인 달리기 '+ez+'번('+Math.round(ez/H.length*100)+'%). 꾸준히 잘 뛰는 사람들도 80% 정도는 쉬운 빠르기로 뛰어요.</p></div>':'')
  +'<p class="fine">최대 심박 '+Z.max+' · '+(Z.mm?'직접 넣은 값':(Z.age)+'살로 계산(208 − 0.7 × 나이). 사람마다 ±10 정도 차이 날 수 있어요. 워치 값을 넣으면 더 정확해요')+(Z.rhr?' · 안정시 심박('+Z.rhr+')을 넣어 여유 심박으로 나눴어요':'')+'</p></div>'}
const SAFE='일반적인 운동 안내예요. 의학적 조언이 아니에요. 달리다 가슴 통증, 어지러움, 평소와 다른 숨 가쁨이 있으면 바로 멈추고 진료를 받아요.';
function csSheet(){const c=S.coach,bd=S.prof&&S.prof.bd,a=cAge(),Z=zones();
 return hd('러닝','심박 설정')+'<div class="shb" id="csf"><p class="fine">심박 구간은 통계와 해설에서 \'편한 빠르기\'를 가르는 데 써요.</p>'
  +(isDate(bd)?'<p class="fine">나이 · 생일로 계산해요 ('+a+'살)</p>':'<label class="fl"><span>나이 · 생일을 넣지 않았다면</span><span class="u"><input id="csage" type="number" inputmode="numeric" min="10" max="100" step="1" value="'+(a!=null?a:'')+'" aria-label="나이"><span>살</span></span></label>')
  +'<div class="fl2"><label class="fl"><span>안정시 심박 · 선택</span><span class="u"><input id="csrhr" type="number" inputmode="numeric" min="30" max="120" step="1" value="'+(num(c.rhr)?c.rhr:'')+'" aria-label="안정시 심박"><span>bpm</span></span></label><label class="fl"><span>최대 심박 · 선택</span><span class="u"><input id="csmhr" type="number" inputmode="numeric" min="120" max="230" step="1" value="'+(num(c.mhr)?c.mhr:'')+'" aria-label="최대 심박"><span>bpm</span></span></label></div>'
  +'<p class="fine">안정시 심박은 아침에 일어나 누운 채로 잰 심박이에요. 워치의 안정시 심박을 넣으면 돼요. 최대 심박을 비우면 나이로 계산해요(208 − 0.7 × 나이, ±10 정도 차이).</p>'
  +(Z?'<p class="fine">지금 · 최대 심박 '+Z.max+' · 존2(이지런) '+zRange(Z,1)+'</p>':'')
  +'<button class="btn" id="cssave">저장</button><p class="fine">'+SAFE+'</p></div>'}
function csSave(){const ag=$('#csage'),rhr=$('#csrhr').value,mhr=$('#csmhr').value;
 if(ag&&ag.value&&!(+ag.value>=10&&+ag.value<=100)){toast('나이를 10~100 사이로 넣어 주세요');return}
 if(rhr&&!(+rhr>=30&&+rhr<=120)){toast('안정시 심박을 30~120 사이로 넣어 주세요');return}
 if(mhr&&!(+mhr>=120&&+mhr<=230)){toast('최대 심박을 120~230 사이로 넣어 주세요');return}
 if(rhr&&mhr&&+rhr>=+mhr-40){toast('안정시 심박이 최대 심박에 너무 가까워요');return}
 commit(s=>{const c=s.coach;if(ag){if(ag.value)c.age={a:Math.round(+ag.value),d:TODAY};else delete c.age}if(rhr)c.rhr=Math.round(+rhr);else delete c.rhr;if(mhr)c.mhr=Math.round(+mhr);else delete c.mhr});
 haptic();toast('심박 설정을 저장했어요');closeSheet()}
