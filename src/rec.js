/* ───── 운동: 러닝(코치) · 종목 · 통계 (지난 기록은 큰 그림 달력에서 본다) ───── */
let THP={per:'w',wk:null,ym:null},TPV='r',XRN=3,RPL='a',RTAB='s',RECY=0;
function thpReset(){THP={per:'w',wk:wkStart(TODAY),ym:TODAY.slice(0,7)}}
const unitOf=(p,k)=>k==='min'?'':mdef(p,k).u;
const big=(p,k,y)=>y==null?'–':k==='min'?(secT(p)?fmtMS(y):fmtMin(y)):fmtV(p,k,y);
const lab=(p,k,y)=>y==null?'–':k==='min'?(secT(p)?hms(y):hmn(y)):fmtV(p,k,y);
const fv=(p,k,y)=>k==='min'?(secT(p)?fmtMS(y):fmtMin(y)):fmtV(p,k,y)+mdef(p,k).u;
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
const agoK=d=>{const n=dd(d,TODAY);return n<=0?'오늘':n===1?'어제':n+'일 전'};
const shortN=(p,k)=>mdef(p,k).n.replace(/^평균 /,'');
const nDays=(a,b)=>{const e=b<TODAY?b:TODAY;return e<a?0:dd(a,e)+1};
/* 기록 한 줄 요약. 러닝은 거리 · 시간 · 페이스 · 심박 (+ 트레드밀 · 체감) */
/* ── 세트: 근력(무게 × 횟수) · 맨몸(횟수) · 플랭크(버틴 시간) ── */
const isBody=p=>!!p&&(['bw','waist','rhr'].includes(p.k)||(p.m.length===1&&['bw','waist','rhr'].includes(p.m[0])));
const fmtKg=x=>String(Math.round(x*100)/100);
/* 세트 목록: 세트로 적은 기록은 그대로, 예전 기록은 '세트 수 × 같은 값'으로 펼친다 */
function setsOf(p,e){const md=smode(p),v=(e&&e.v)||{};if(e&&Array.isArray(e.s)&&e.s.length)return e.s;if(!md)return [];const n=num(v.sets)&&+v.sets>0?Math.min(20,Math.round(+v.sets)):1,rep=x=>Array.from({length:n},()=>Object.assign({},x));
 if(md==='kr'&&num(v.reps))return rep({kg:num(v.kg)?+v.kg:0,r:+v.reps});if(md==='r'&&num(v.reps))return rep({r:+v.reps});if(md==='s'&&num(v.sec))return rep({sec:+v.sec});return []}
function setsText(p,e){const md=smode(p),A=setsOf(p,e);if(!A.length)return '';
 if(md==='kr')return A.every(x=>x.kg===A[0].kg)?fmtKg(A[0].kg)+'kg × '+A.map(x=>x.r).join(' · '):A.map(x=>fmtKg(x.kg)+'×'+x.r).join(', ');
 if(md==='r')return A.map(x=>x.r).join(' · ')+'회';return A.map(x=>secTxt(x.sec)).join(' · ')}
/* 세트 → 요약 수치 (남길 때 한 번 계산해 v에 둔다) */
function setsV(md,A){A=A.filter(x=>md==='s'?x.sec>0:x.r>0);if(!A.length)return null;const v={sets:A.length};
 if(md==='s'){v.sec=Math.max(...A.map(x=>x.sec));v.ts=A.reduce((t,x)=>t+x.sec,0);return v}
 v.tr=A.reduce((t,x)=>t+x.r,0);if(md==='r'){v.reps=Math.max(...A.map(x=>x.r));return v}
 const top=A.reduce((b,x)=>x.kg>b.kg||(x.kg===b.kg&&x.r>b.r)?x:b,A[0]);v.kg=top.kg;v.reps=top.r;v.vv=Math.round(A.reduce((t,x)=>t+x.kg*x.r,0)*100)/100;
 const E=A.filter(x=>x.r<=12&&x.kg>0).map(x=>x.r===1?x.kg:x.kg*(1+x.r/30));if(E.length)v.e1=Math.round(Math.max(...E)*10)/10;return v}
/* 세트 한 줄 덧붙임: 볼륨 · 추정 1RM / 총 횟수 / 총 시간 */
function setsSub(p,e){const md=smode(p),v=e.v||{},n=setsOf(p,e).length,o=[];
 if(md==='kr'){const a=mval(p,'vol',v),b=mval(p,'e1rm',v);if(a!=null)o.push('볼륨 '+fv(p,'vol',a));if(b!=null)o.push('추정 1RM '+fv(p,'e1rm',b))}
 else if(md==='r'){const a=mval(p,'tr',v);if(a!=null)o.push('총 '+fv(p,'tr',a))}else{const a=mval(p,'ts',v);if(a!=null&&n>1)o.push('모두 '+fv(p,'ts',a))}return o.join(' · ')}
function summE(p,e){const v=(e&&e.v)||{},run=isRun(p),md=smode(p);if(md&&e&&setsOf(p,e).length)return [setsText(p,e)+(setsOf(p,e).length>1&&md!=='r'?' ('+setsOf(p,e).length+'세트)':'')].concat(e.fl?['체감 '+FEEL[e.fl-1]]:[],e.memo?[e.memo]:[]).join(' · ');
 const ks=run?['km','min','pace','hr']:p.m;return ks.map(k=>{const y=mval(p,k,v);return y==null?'':k==='min'?(secT(p)?fmtMS(y):fmtMin(y)):(run?(k==='hr'?'심박 ':''):mdef(p,k).n+' ')+fmtV(p,k,y)+mdef(p,k).u}).filter(Boolean).concat(run&&isT(e)?['트레드밀']:[],e&&e.fl?['체감 '+FEEL[e.fl-1]]:[],e&&e.memo?[e.memo]:[]).join(' · ')||'기록'}
/* 기간 합계: 운동한 날 · 기록 수 · 들인 시간 · 종목별 */
function wkAgg(a,b){const o={n:0,days:new Set(),min:0,tp:{},tpn:{},day:{}};S.tp.forEach(p=>(S.xl[p.id]||[]).forEach(e=>{if(e.d<a||e.d>b)return;const m=+((e.v||{}).min)||0;o.n++;o.days.add(e.d);o.min+=m;o.tpn[p.id]=(o.tpn[p.id]||0)+1;o.tp[p.id]=(o.tp[p.id]||0)+m;const D=o.day[e.d]=o.day[e.d]||{};D[p.id]=(D[p.id]||0)+1}));return o}
/* 그날 한 운동 (큰 그림 달력에서 쓴다) */
function wkMap(a,b){const o={};S.tp.forEach(p=>(S.xl[p.id]||[]).forEach(e=>{if(e.d<a||e.d>b)return;(o[e.d]=o[e.d]||[]).push({p,e})}));for(const d in o)o[d].sort((x,y)=>(x.e.at||'')<(y.e.at||'')?-1:1);return o}
function wkRow(x){return '<button class="xrow" data-open="xr:'+esc(x.p.id)+'|'+esc(x.e.id)+'"><span class="tm">운동</span><span class="cbar" style="background:'+col(x.p.c)+'"></span><span class="m"><b>'+esc(x.p.n)+'</b><small>'+esc(summE(x.p,x.e))+'</small></span>'+CHEV+'</button>'}

const SLID='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/></svg>';
const PLUS='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
const PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>';
/* ── 운동 탭: 성장 그래프(12.2, 그 전엔 이번 주 한 줄. 이번 주는 성장 창의 운동 통계 줄에) · 자주 하는 종목(최근 4주에 한 것, 큰 칸) · 나머지는 접어 두고 범주마다 선으로 나눈다 ── */
/* 코치 한 줄: 지금 상황에 맞춰 하나 고른다. 오늘 했는지 · 며칠째인지 · 며칠 쉬었는지 · 오늘 운동 루틴 시각 · 잘 시간.
   다듬은 해요체로 짧게. 영어 격언을 옮긴 짜임('A가 아니라 B', '~가 ~를 만든다')은 쓰지 않는다.
   앞날을 점치거나 기록을 판정하지 않는다. 같은 상황이면 그날은 늘 같은 말 */
const COACH={
 first:['시작이 반이에요. 오늘은 가볍게 한 번만 해 봐요.','처음엔 짧게 해도 돼요. 오늘은 몸만 풀어 봐요.'],
 nowRun:['지금은 {x} 시간이에요. 처음 몇 분은 천천히 몸을 데워요.','지금은 {x} 시간이에요. 숨이 편한 빠르기로 시작해요.'],
 nowStr:['지금은 {x} 시간이에요. 준비 운동부터 하고 시작해요.','지금은 {x} 시간이에요. 첫 세트는 가볍게 시작해요.'],
 nowGap:['지금은 {x} 시간이에요. {n} 쉬었으니 천천히 시작해요.','지금은 {x} 시간이에요. {n} 쉬었으니 몸부터 충분히 풀어요.'],
 nowLong:['지금은 {x} 시간이에요. 오랜만이니 몸부터 충분히 풀어요.','지금은 {x} 시간이에요. 오랜만이니 평소의 절반만 해도 충분해요.'],
 night:['지금은 잘 시간이에요. 푹 자는 것도 훈련이에요.','자는 동안 몸이 회복돼요. 지금은 푹 자요.'],
 done:['오늘도 해냈어요. 물 넉넉히 마셔 둬요.','수고했어요. 잘 먹고 푹 쉬어요.','오늘도 했어요. 남은 하루는 몸을 편하게 둬요.','수고했어요. 오늘은 잠을 넉넉히 자 둬요.','오늘도 했어요. 근육은 쉬는 동안 회복돼요.'],
 done3:['{n}째 운동했어요. 몸이 무거우면 하루 쉬어 가도 돼요.','{n} 연속이에요. 오늘 밤엔 잠을 넉넉히 자 둬요.'],
 soon:['{x}까지 {m}분 남았어요. 물 한 잔 마셔 둬요.','{m}분 뒤에 {x이} 있어요. 운동복부터 갈아입어요.','{x}까지 {m}분 남았어요. 배부르게 먹지는 말아요.'],
 later:['오늘 {t}에 {x이} 있어요. 그 전에 가볍게 먹어 둬요.','{t}에 {x이} 있어요. 그때까지 컨디션 잘 챙겨요.','오늘은 {t}에 {x을} 해요. 미리 시간 비워 둬요.'],
 rest3:['어제까지 {n} 연속이었어요. 오늘은 쉬어 가도 괜찮아요.','{n} 내리 했어요. 오늘은 가볍게 풀기만 해도 돼요.'],
 rest3x:['어제까지 {n} 연속이었어요. 오늘 {x은} 가볍게 해도 돼요.','{n} 내리 했어요. 오늘 {x은} 평소보다 살살 해요.'],
 gapx:['{n} 쉬었어요. {t} {x은} 가볍게 시작해요.','{n} 쉬었어요. {t} {x은} 평소보다 조금만 해도 돼요.'],
 longx:['오랜만이에요. {t} {x은} 평소의 절반만 해도 충분해요.','오랜만이에요. {t} {x은} 무리하지 말고 몸부터 풀어요.'],
 gap:['{n} 쉬었어요. 오늘은 가볍게라도 몸을 움직여 봐요.','{n} 쉬었어요. 오늘은 평소보다 조금만 해도 돼요.'],
 long:['오랜만이에요. 오늘은 평소의 절반만 해도 충분해요.','오랜만이에요. 무리하지 말고 몸부터 풀어요.'],
 base:['자세가 먼저예요. 무게는 그다음이고요.','시작 전에 몸 상태부터 살펴요.','아프면 바로 멈춰요. 참는다고 느는 게 아니에요.','준비 운동은 꼭 하고 시작해요.','어제만큼만 해도 충분해요.','남 말고 내 지난 기록이랑 비교해요.','기본기는 지겨워도 매번 챙겨요.','숨이 차도 자세는 끝까지 지켜요.','마지막 세트일수록 자세를 더 신경 써요.','대충 열 개보다 제대로 다섯 개가 나아요.','잘 먹고 잘 자는 것도 훈련이에요.','하기 싫은 날엔 짧게라도 해요.','몸이 무거운 날은 강도를 낮춰도 돼요.','기록은 끝나자마자 남겨요. 미루면 잊어버려요.','물은 목마르기 전에 마셔요.','세트 사이엔 숨부터 고르고 다음으로 가요.','욕심나는 날일수록 정한 만큼만 해요.','정리 운동까지 하고 끝내요.','오늘 할 것만 생각해요.','느려도 괜찮아요. 꾸준히만 해요.']};
/* 운동 루틴 알아보기: 이름에 운동 낱말이 있으면. '운동(러닝)' → '러닝', '운동(근력)' → '근력 운동' */
const RTW=/운동|러닝|달리기|조깅|헬스|근력|웨이트|수영|요가|필라테스|자전거|등산|스트레칭|크로스핏|축구|농구|테니스|배드민턴|클라이밍|줄넘기/;
const rtWName=n=>{const m=String(n).match(/^\s*운동\s*[(（]\s*(.+?)\s*[)）]\s*$/),x=(m?m[1]:String(n)).trim();return /^(근력|유산소|상체|하체|전신|코어|가슴|등|어깨|팔|다리|웨이트)$/.test(x)?x+' 운동':x};
const dayW=n=>({1:'하루',2:'이틀',3:'사흘',4:'나흘'})[n]||n+'일';
const RTC=/러닝|달리기|조깅|걷기|자전거|수영|등산|줄넘기/;
function coachCtx(){const D=new Set();S.tp.filter(p=>!isBody(p)).forEach(p=>(S.xl[p.id]||[]).forEach(e=>{if(e.d<=TODAY)D.add(e.d)}));
 if(!D.size)return{k:'first'};
 const a=nowA(),L=todayItems(),done=D.has(TODAY),R=L.filter(x=>x.kind==='rt'&&!S.rt.some(r=>r.id===x.id&&r.key)&&RTW.test(x.n));
 let st=0,s=done?TODAY:addD(TODAY,-1);while(D.has(s)){st++;s=addD(s,-1)}
 const gap=done?0:dd([...D].sort().pop(),TODAY),rest=gap-1;
 const cur=R.find(x=>a>=x.A&&a<(x.B!=null&&x.B>x.A?x.B:x.A+60));
 if(cur){const x=rtWName(cur.n);return rest>=7?{k:'nowLong',x}:rest>=2?{k:'nowGap',x,n:dayW(rest)}:{k:RTC.test(x)?'nowRun':'nowStr',x}}
 if(sleepNow(L,a))return{k:'night'};
 if(done)return st>=3?{k:'done3',n:dayW(st)}:{k:'done'};
 const nx=R.find(x=>x.A>a);
 if(nx){const x=rtWName(nx.n),t=hm(nx.A);if(gap===1&&st>=3)return{k:'rest3x',x,n:dayW(st)};if(rest>=7)return{k:'longx',x,t};if(rest>=2)return{k:'gapx',x,t,n:dayW(rest)};return nx.A-a<=60?{k:'soon',x,m:nx.A-a}:{k:'later',x,t}}
 if(gap===1&&st>=3)return{k:'rest3',n:dayW(st)};
 if(rest>=7)return{k:'long'};if(rest>=2)return{k:'gap',n:dayW(rest)};return{k:'base'}}
function coachLine(){const c=coachCtx(),L=COACH[c.k],i=((Math.round(pd(TODAY).getTime()/864e5)%L.length)+L.length)%L.length,x=c.x||'';
 return L[i].replace('{x이}',x&&jo(x,'이','가')).replace('{x을}',x&&jo(x,'을','를')).replace('{x은}',x&&jo(x,'은','는')).replace('{x}',x).replace('{n}',c.n||'').replace('{m}',c.m!=null?c.m:'').replace('{t}',c.t||'')}
let RECMORE=false;
/* 타일 한 줄: 세트로 적은 종목은 세트 그대로(긴 건 앞 세트 몇 개만), 나머지는 앞 수치 두 개 */
function tileSumm(p,e){if(smode(p)&&setsOf(p,e).length){const A=setsOf(p,e),md=smode(p);if(md==='kr'){const t=setsText(p,e);return t.length>16?fmtKg(A[0].kg)+'kg × '+A[0].r+' 외 '+(A.length-1)+'세트':t}if(md==='r')return A.length>4?A.slice(0,4).map(x=>x.r).join(' · ')+'회 외 '+(A.length-4)+'세트':setsText(p,e);return A.length>1?'최고 '+secTxt(Math.max(...A.map(x=>+x.sec||0)))+' · '+A.length+'세트':setsText(p,e)}
 const v=e.v||{};if(isBody(p)){const y=mval(p,p.m[0],v);return y==null?'기록':fv(p,p.m[0],y)}
 if(trk(p)==='end'){const K=['km','m','min'].filter(k=>p.m.includes(k)&&mval(p,k,v)!=null);if(K.length)return K.slice(0,2).map(k=>fv(p,k,mval(p,k,v))).join(' · ')}
 return summE(p,{v:e.v}).split(' · ').slice(0,2).join(' · ')}
/* 큰 칸: 이름 · 마지막 기록의 가장 중요한 숫자(크게) · 언제와 덧붙임 */
function tileBig(p,e){const md=smode(p),A=md?setsOf(p,e):[],ago=agoK(e.d);
 if(isRun(p)){const v=e.v||{},km=mval(p,'km',v),mn=mval(p,'min',v);return[km!=null?fmtKm(km)+'km':mn!=null?fmtMin(mn):'기록',ago+(km!=null&&mn!=null?' · '+fmtMin(mn):'')]}
 if(md&&A.length){if(md==='kr'){const W=Math.max(...A.map(x=>+x.kg||0)),r=Math.max(...A.filter(x=>+x.kg===W).map(x=>+x.r||0));return[fmtKg(W)+'kg × '+r,ago+' · '+A.length+'세트']}
  if(md==='r')return[A.reduce((t,x)=>t+(+x.r||0),0)+'회',ago+' · '+A.length+'세트'];return[secTxt(Math.max(...A.map(x=>+x.sec||0))),ago+' · '+A.length+'세트']}
 const v=e.v||{},K=(p.m||[]).filter(k=>mval(p,k,v)!=null);
 if(trk(p)==='end'){const E=['km','m','min'].filter(k=>p.m.includes(k)&&mval(p,k,v)!=null);if(E.length)return[fv(p,E[0],mval(p,E[0],v)),ago+(E[1]?' · '+fv(p,E[1],mval(p,E[1],v)):'')]}
 if(K.length===1&&!isBody(p))return[fv(p,K[0],mval(p,K[0],v)),ago];
 return[tileSumm(p,e),ago]}
function tpTile(p){const L=xlOf(p.id),e=L[L.length-1],B=e?tileBig(p,e):null;return '<button class="tpt" data-tp="'+esc(p.id)+'" style="--ic:'+col(p.c)+'">'+scn(p)+'<span class="tph">'+tic(p,'sm')+'<b>'+esc(p.n)+'</b></span>'+(B?'<span class="tpv">'+esc(B[0])+'</span><small>'+esc(B[1])+'</small>':'<small>아직 기록 없음</small>')+'</button>'}
function tpRow(p){const L=xlOf(p.id),e=L[L.length-1];return '<button class="tpr" data-tp="'+esc(p.id)+'" style="--ic:'+col(p.c)+'">'+scn(p,1)+tic(p,'sm')+'<b>'+esc(p.n)+'</b>'+(e?'<small>'+esc(agoK(e.d))+'</small>':'')+CHEV+'</button>'}
/* 접어 둔 종목: 범주(담기 목록 순서)마다 이름을 작게 달고 선으로 나눈다 */
function tpList(ps){const G=[];ps.forEach(p=>{const t=catTh(p),g=G.find(x=>x.t===t);if(g)g.ps.push(p);else G.push({t,ps:[p]})});return '<div class="tpls">'+G.map(g=>'<div class="tpgp"><p class="tpc">'+esc(g.t)+'</p>'+g.ps.map(tpRow).join('')+'</div>').join('')+'</div>'}
function renderRec(){const all=tpSorted(),g=GRPF?grpOf(GRPF):null;/* 코치는 이제 시계 친구가 맡는다. 친구를 쉬게 한 사람에겐 예전 한 줄을 남긴다(11.4) */let h=(S.cfg.nopet?'<p class="mot">'+esc(coachLine())+'</p>':'')+growCard(),top,rest;
 if(g){top=g.ps.map(tpOf).filter(Boolean);rest=[]}
 else{top=all.filter(p=>tpN28(p));if(!top.length)top=all.filter(p=>xlOf(p.id).length).sort((a,b)=>{const x=xlOf(a.id).pop().d,y=xlOf(b.id).pop().d;return x<y?1:x>y?-1:0}).slice(0,4);rest=all.filter(p=>!top.includes(p))}
 const go=S.live?'<button class="btn sm" id="lvgo">'+PLAY+'운동 이어 하기</button>':g?(g.ps.some(id=>liveOK(tpOf(id)))?'<button class="btn sm" data-lgrp="'+esc(g.id)+'">'+PLAY+'운동 시작</button>':''):all.some(liveOK)?'<button class="btn sm" data-open="lplan">'+PLAY+'운동하기</button>':'';
 h+='<div class="sec"><div class="sech"><h2>'+(g?esc(g.n):top.length?'자주 하는 종목':'종목')+'</h2>'+go+'</div>';
 if(S.grp.length)h+=grpBar();
 if(g)h+=(top.length?'<div class="tpg">'+top.map(tpTile).join('')+'</div>':'<p class="empty">이 묶음에 종목이 없어요.</p>')+'<button class="lk gedit" data-open="grp:'+esc(g.id)+'">묶음 고치기</button>';
 else{if(top.length)h+='<div class="tpg">'+top.map(tpTile).join('')+'</div>';
  const open=RECMORE||!top.length;
  if(rest.length&&top.length)h+='<button class="tmore'+(RECMORE?' on':'')+'" data-rmore="1" aria-expanded="'+RECMORE+'"><span>'+(RECMORE?'접기':'종목 '+rest.length+'개 더')+'</span>'+CHEVD+'</button>';
  if(rest.length&&open)h+=tpList(rest);
  if(open||!rest.length)h+='<div class="tfoot"><button class="lk" data-open="cat">+ 종목 담기</button>'+(S.grp.length?'':'<button class="lk" data-open="grp:new">+ 묶음 만들기</button>')+'</div>'}
 $('#rbody').innerHTML=h+'</div>'}
/* ── 종목 화면: 꽉 찬 화면으로 밀려 들어온다. 왼쪽 가장자리를 밀거나 '운동'을 누르면 돌아간다 ── */
function renderTp(){const p=tpOf(SUB);if(!p)return;const run=isRun(p);
 $('#tpact').innerHTML='<button class="ib" data-open="xr:'+esc(p.id)+'|new" aria-label="기록 남기기">'+PLUS+'</button>'+(run?'<button class="ib" data-open="cs" aria-label="심박 설정">'+SLID+'</button>':'');
 $('#tpb').innerHTML='<div class="pt">'+tic(p,'lg')+'<h1>'+esc(p.n)+'</h1></div>'+(run?runPage(p):tpPage(p))}
function pushTp(id){if(!tpOf(id))return;RECY=TAB==='rec'&&!SUB?scrollY:0;TAB='rec';SUB=id;const p=tpOf(id);TPV=onlyMin(p)?'w':'r';XRN=3;DETX=false;RPL='a';RTAB='s';haptic();closeSheet(true);petGo();render();scrollTo(0,0);petGround();petSub();slideIn($('#v-tp'),1);riseIn($('#v-tp'),'tp:'+id)}
function popTp(){if(!SUB)return;SUB=null;haptic();petGo();render();scrollTo(0,RECY);petGround();petSub();slideIn($('#v-rec'),-1)}
const RM=(()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}})();
function slideIn(el,dir){if(RM||!el||!el.animate)return;try{el.animate([{transform:'translateX('+(dir>0?'44px':'-28px')+')'},{transform:'none'}],{duration:dir>0?320:260,easing:'cubic-bezier(.2,.8,.2,1)'})}catch(e){}}

/* ── 운동 통계: 주(1~5주차) · 월 ── */
function barsHTML(cols,ps){const mx=Math.max(1,...cols.map(c=>c.tot));return '<div class="bars">'+cols.map(c=>{const sg=ps.filter(p=>c.v[p.id]).map(p=>'<i style="height:'+(c.v[p.id]/mx*100).toFixed(2)+'%;background:'+col(p.c)+'"></i>').join(''),inner='<span class="bv">'+(c.tot?c.lbl:'')+'</span><span class="bk">'+sg+'</span><span class="bl">'+c.l+'</span>',cl='bc'+(c.on?' on':'')+(c.dim?' dim':'');
 return c.attr?'<button class="'+cl+'" '+c.attr+'>'+inner+'</button>':'<div class="'+cl+'">'+inner+'</div>'}).join('')+'</div>'}
function donut(parts){const R=44,C=2*Math.PI*R,w=11;let off=0,g=jRing(60,60,R,15);const one=parts.length===1,gp=one?0:(w/2+1)/R*180/Math.PI;parts.forEach(p=>{const a=off/C*360,b=a+p.f*360,m=(a+b)/2,a0=one?0:Math.min(a+gp,m-.05),b0=one?359.9:Math.max(b-gp,m+.05);g+=jLine(jArc(60,60,R,a0,b0),w,p.c,{k:'da dn0',D:one?'':jTube(60,60,R,a0,b0,w),m:'class="jb" data-f="'+p.f.toFixed(4)+'"'});off+=p.f*C});return '<svg class="donut" viewBox="0 0 120 120" aria-hidden="true">'+g+'</svg>'}
function shareHTML(A){const P=S.tp.filter(p=>A.tpn[p.id]).sort((a,b)=>A.tpn[b.id]-A.tpn[a.id]);if(!A.n)return '<p class="empty" style="margin-top:10px">이 기간엔 운동 기록이 없어요.</p>';
 return '<div class="share">'+donut(P.map(p=>({f:A.tpn[p.id]/A.n,c:col(p.c)})))+'<div class="lg2">'+P.map(p=>'<div><i style="background:'+col(p.c)+'"></i><b>'+esc(p.n)+'</b><span>'+A.tpn[p.id]+'번'+(A.tp[p.id]?' · '+hmn(A.tp[p.id]):'')+' · '+Math.round(A.tpn[p.id]/A.n*100)+'%</span></div>').join('')+'</div></div>'}
function wsRange(){if(THP.per==='w'){const a=THP.wk,b=addD(a,6),cur=a<=TODAY&&TODAY<=b,k=cur?dd(a,TODAY)+1:7,pa=addD(a,-7);return{a,b,pa,pb:addD(pa,k-1),lab:cur?'지난주 같은 때보다':'지난주보다'}}
 const a=THP.ym+'-01',b=ymEnd(a),cur=a<=TODAY&&TODAY<=b,pa=ymAdd(THP.ym,-1)+'-01',pl=dd(pa,ymEnd(pa))+1,k=cur?dd(a,TODAY)+1:pl;return{a,b,pa,pb:addD(pa,Math.min(k,pl)-1),lab:cur?'지난달 같은 때보다':'지난달보다'}}
const firstWo=()=>{let f=null;S.tp.forEach(p=>{if(isBody(p))return;(S.xl[p.id]||[]).forEach(e=>{if(!f||e.d<f)f=e.d})});return f};
function wsSheet(){if(!THP.wk)thpReset();const per=THP.per,R=wsRange(),A=wkAgg(R.a,R.b),P=wkAgg(R.pa,R.pb),n=nDays(R.a,R.b),curYm=TODAY.slice(0,7),wc=THP.ym+'-01';
 let h=hd('운동','운동 통계')+'<div class="shb">';
 h+='<div class="seg" role="group" aria-label="기간">'+[['w','주'],['m','월']].map(o=>'<button data-thper="'+o[0]+'" class="'+(per===o[0]?'on':'')+'" aria-pressed="'+(per===o[0])+'">'+o[1]+'</button>').join('')+'</div>';
 h+='<div class="calh sm"><button class="ib" data-thm="-1" aria-label="이전 달">'+CHEVL+'</button><b>'+(+THP.ym.slice(0,4))+'년 '+(+THP.ym.slice(5))+'월</b><button class="ib" data-thm="1" aria-label="다음 달"'+(THP.ym>=curYm?' disabled':'')+'>'+CHEVR+'</button></div>';
 if(per==='w')h+='<div class="wks">'+monthWeeks(THP.ym).map(w=>{const X=wkAgg(w,addD(w,6)),on=THP.wk===w;return '<button data-thw="'+w+'" class="'+(on?'on':'')+'" aria-pressed="'+on+'"'+(w>TODAY?' disabled':'')+'><b>'+wkNum(w,wc).n+'주차</b><span>'+mdS(w)+'~</span><em>'+(X.days.size?X.days.size+'일':'–')+'</em></button>'}).join('')+'</div>';
 h+='<p class="rng">'+esc(mdK(R.a))+' – '+esc(mdK(R.b))+(R.a<=TODAY&&TODAY<=R.b?' · 지금':'')+'</p>';
 h+='<div class="stc"><div class="st3"><div><span>운동한 날</span><b>'+A.days.size+'일</b><small>'+(n?n+'일 중':'')+'</small></div><div><span>기록</span><b>'+A.n+'번</b></div><div><span>운동 시간</span><b>'+(A.min?fmtMin(A.min):'–')+'</b></div></div>';
 /* 지난주 · 지난달은 그 기간을 앱으로 다 기록했을 때만 견준다(쓰기 전 날을 0으로 세지 않게) */
 if(n&&firstWo()&&firstWo()<=R.pa){const dv=A.days.size-P.days.size,dn=A.n-P.n;h+='<p class="cmp">'+R.lab+' '+(dv===0&&dn===0?'<em>같아요</em>':'<em class="'+(dv>0||(dv===0&&dn>0)?'up':'dn2')+'">'+(dv?(dv>0?'▲ ':'▼ ')+Math.abs(dv)+'일':(dn>0?'▲ ':'▼ ')+Math.abs(dn)+'번')+'</em>')+'</p>'}
 h+='</div>';
 const cols=per==='w'?[0,1,2,3,4,5,6].map(i=>{const s=addD(R.a,i),v=A.day[s]||{},t=Object.values(v).reduce((a,b)=>a+b,0);return{l:'월화수목금토일'[i],v,tot:t,lbl:t+'번',on:s===TODAY,dim:s>TODAY}})
  :monthWeeks(THP.ym).map(w=>{const X=wkAgg(w<R.a?R.a:w,addD(w,6)>R.b?R.b:addD(w,6));return{l:wkNum(w,wc).n+'주차',v:X.tpn,tot:X.n,lbl:X.days.size+'일',on:w<=TODAY&&TODAY<=addD(w,6),dim:w>TODAY,attr:w>TODAY?'disabled':'data-thw="'+w+'" aria-label="'+wkNum(w,wc).n+'주차 보기"'}});
 h+='<div class="chart2"><div class="hd2"><b>'+(per==='w'?'요일별':'주차별')+'</b><span>'+(per==='m'?'막대를 누르면 그 주를 봐요':'종목별로 쌓아요')+'</span></div>'+barsHTML(cols,S.tp)+'</div>';
 h+='<div class="sub2">종목별</div>'+shareHTML(A);
 return h+'</div>'}

/* ── 종목 ── */
/* 종목이 적는 것 한 줄: 세트 방식은 풀어서, 나머지는 적는 수치 + 계산되는 수치 */
function metDesc(p){const md=smode(p);if(md==='kr')return '세트마다 무게 × 횟수 · 볼륨 · 추정 1RM 계산';if(md==='r')return '세트마다 횟수 · 총 횟수 계산';if(md==='s')return '세트마다 버틴 시간 · 모두 몇 분인지 계산';
 const I=p.m.filter(k=>!mdef(p,k).dv),D=p.m.filter(k=>mdef(p,k).dv);return I.map(k=>mdef(p,k).n).join(' · ')+(D.length?' · '+D.map(k=>mdef(p,k).n).join(' · ')+' 계산':'')}
function catSheet(){const have=new Set(S.tp.map(x=>x.k).filter(Boolean));return hd('운동','종목 담기')+'<div class="ql"><button class="xrow" data-open="tpe:new" data-push="1"><span class="m"><b>직접 만들기</b><small>이름과 적을 수치(3개까지)를 정해요</small></span>'+CHEV+'</button></div><p class="fine">목록에서 고르면 수치와 그림이 정해진 종목으로 담겨요. 러닝은 기본으로 들어 있어요.</p><div class="cat">'+CAT.map(c=>'<h3>'+esc(c.th)+'</h3><div class="ql">'+c.it.map(x=>'<div class="xrow"><span class="tic sm" style="--ic:'+col(c.c)+'">'+icSVG(ICK[x.k]||'spark')+'</span><span class="m"><b>'+esc(x.n)+'</b><small>'+esc(metDesc(x))+'</small></span>'+(x.k==='run'?'<span class="r">기본</span>':have.has(x.k)?'<span class="r">담음 ✓</span>':'<button class="btn sm ghost" data-take="'+x.k+'">담기</button>')+'</div>').join('')+'</div>').join('')+'</div>'}
function tpEdit(id){const nw=id==='new',p=nw?{n:'',c:nextCol(S.tp.map(x=>x.c),TPC)}:tpOf(id);if(!p)return null;
 let h=hd('운동',nw?'새 종목':p.n)+'<div class="shb" id="tpf" data-id="'+esc(nw?'new':p.id)+'"><label class="fl"><span>이름</span><input class="inp" id="tpn" maxlength="16" value="'+esc(p.n)+'" placeholder="예: 턱걸이" autocomplete="off"></label><div class="fl"><span>색</span>'+colPick(p.c)+'</div><div class="fl"><span>그림</span><div class="icp" role="radiogroup" aria-label="그림" style="--ic:'+col(p.c)+'">'+ICPICK.map(k=>'<button type="button" data-ic="'+k+'" class="'+(icOf(p)===k?'on':'')+'" role="radio" aria-checked="'+(icOf(p)===k)+'" aria-label="'+ICNM[k]+'">'+icSVG(k)+'</button>').join('')+'</div></div>';
 if(nw)h+='<div class="sub2" style="margin:0">적을 수치</div>'+[1,2,3].map(i=>'<div class="fl2"><label class="fl"><span>수치 '+i+'</span><input class="inp" id="cum'+i+'" maxlength="10" placeholder="'+['예: 횟수','예: 무게',''][i-1]+'" autocomplete="off"></label><label class="fl"><span>단위</span><input class="inp" id="cuu'+i+'" maxlength="6" placeholder="'+['회','kg',''][i-1]+'" autocomplete="off"></label></div>').join('')+'<div class="rowsw"><span class="m"><b>운동 시간도 적기</b><span>켜 두면 기록할 때 시간을 적고, 통계에 시간이 더해져요.</span></span><button class="sw on" role="switch" aria-checked="true" id="tptm" aria-label="운동 시간도 적기"></button></div>';
 else{h+='<p class="fine">적는 것 · '+esc(metDesc(p))+'</p>';const t=trk(p);}
 return h+'<button class="btn" id="tpsave">'+(nw?'담기':'저장')+'</button></div>'}
/* ── 종목 창 조각 ── */
const isT=e=>!!e&&e.pl==='t';
/* ── 같은 것끼리 견주기(10.2.0) ──
   장소: 트레드밀과 야외는 페이스 · 심박당 거리가 달라 섞지 않는다. 장소가 하나뿐이면 그대로.
   트레드밀은 거리를 본 곳도 같아야 한다(12.2.1): dm 1 = 트레드밀 화면(m), 없거나 0 = 워치(t · 예전 기록). 워치는 제자리에서 달린 거리를 움직임으로 짐작해서 화면과 꽤 다르다 */
const plK=e=>!isT(e)?'o':e.dm===1?'m':'t',mixT=L=>L.some(e=>plK(e)==='t')&&L.some(e=>plK(e)==='m'),sameD=(x,e)=>plK(x)===plK(e)||!isT(x)||!isT(e);
const plW=(k,x)=>k==='o'?'야외':!x?'트레드밀':k==='m'?'트레드밀 거리':'워치 거리',bothPl=L=>L.some(isT)&&L.some(x=>!isT(x));
/* 무엇끼리 견줬는지 말 앞에 붙이는 이름: '트레드밀 ' · '트레드밀 거리로 적은 ' · 한 가지뿐이면 없음 */
const plN=(e,L)=>isT(e)&&mixT(L)?plW(plK(e),1)+'로 적은 ':bothPl(L)?plW(plK(e))+' ':'';
/* 화면 거리가 생긴 뒤로는 워치 거리로 적은 트레드밀 기록을 뺀다. 최고 기록에서는 페이스와 심박당 거리만 */
const noW=L=>mixT(L)?L.filter(e=>plK(e)!=='t'):L,bstL=(L,k)=>k==='pace'||k==='eff'?noW(L):L;
/* 새 기록의 거리를 본 곳: 지난번에 워치를 골랐으면 워치, 아니면 화면 */
const dmNew=L=>{const x=L.filter(isT).pop();return x&&x.dm===0?0:1};
/* 두 묶음(최근 4주 ↔ 그 전 4주): 양쪽에 다 있는 것 가운데 적은 쪽 수가 더 많은 것. 같으면 최근에 더 많이 한 것 */
function plPair(A,B,pk){const q=pk||plK,L=A.concat(B),K=['m','t','o'].filter(k=>L.some(e=>q(e)===k));if(K.length<2)return{A,B,pl:null};const f=(R,k)=>R.filter(e=>q(e)===k),c=k=>Math.min(f(A,k).length,f(B,k).length),k=K.sort((x,y)=>c(y)-c(x)||f(A,y).length-f(A,x).length)[0];return{A:f(A,k),B:f(B,k),k,pl:plW(k,!pk&&mixT(L))}}
/* 한 묶음 안(처음 → 최근): 더 많이 한 장소. 트레드밀이면 화면 거리가 6번 쌓이는 대로 그쪽을 본다 */
function plOne(R){const t=R.filter(isT).length*2>=R.length,P=bothPl(R)?R.filter(e=>isT(e)===t):R,x=mixT(P);if(P===R&&!x)return{R,pl:null};const n=P.filter(e=>plK(e)==='m').length,k=!x?plK(P[0]):n>=6||n*2>=P.length?'m':'t';return{R:P.filter(e=>plK(e)===k),pl:plW(k,x)}}
/* 기간: 그 종목을 시작한 날부터 센다. 시작한 지 4주가 안 되면 4주로 나누지 않는다 */
const wkSince=(L,a)=>{const f=L.length?L[0].d:TODAY,s=f>a?f:a;return Math.min(4,Math.max(1,(dd(s,TODAY)+1)/7))};
/* 그 전 4주는 그 종목을 시작한 뒤의 날만 센다. 4분의 3(21일) 넘게 겹칠 때만 횟수 · 합계를 견주고, 모자란 날만큼 28일로 늘려 견준다
   (시작하기 전 날을 0으로 세서 '늘었어요'가 되지 않게) */
const covWin=(L,b0)=>{if(!L.length)return 0;const s=L[0].d>b0?L[0].d:b0,e=addD(b0,27);return s>e?0:(dd(s,e)+1)/28};
/* 판정 아끼기: 시작한 지 3주가 안 됐거나 최근 4주 기록이 3번 아래면 '잘 · 꾸준히'라고 말하지 않는다 */
function earlyV(L,A,run){const n=L.length?dd(L[0].d,TODAY)+1:0;if(n&&n<21)return{s:'n',h:'시작한 지 '+n+'일째예요',a:'3주가 되면 변화를 판정해요.'};if(A.length<3)return{s:'n',h:'최근 4주에 '+A.length+'번 '+(run?'달렸어요':'했어요'),a:'4주 안에 3번 '+(run?'달리면':'하면')+' 변화를 판정해요.'};return null}
function lastHTML(p,L,ks){ks=ks||p.m;const e=L[L.length-1],run=isRun(p),st=run?cSt():null,kd=run?kindOf(st,e):null,P=run?L.slice(0,-1).filter(x=>kindOf(st,x)===kd&&plK(x)===plK(e)).slice(-10):L.slice(Math.max(0,L.length-11),-1);let h='<div class="lastc"><div class="lh2"><b>최근'+(run?' · '+KN[kd]:'')+'</b><span class="lr">'+esc(mdK(e.d))+' · '+agoK(e.d)+(isRun(p)&&isT(e)?' · 트레드밀':'')+'<button class="lk" data-open="xr:'+esc(p.id)+'|'+esc(e.id)+'">고치기</button></span></div>'+(e.fl?'<span class="flb f'+e.fl+'">체감 · '+esc(FEEL[e.fl-1])+'</span>':'')+(smode(p)&&setsOf(p,e).length?'<div class="setc">'+setsOf(p,e).map((x,i)=>'<span><i>'+(i+1)+'</i>'+esc(smode(p)==='kr'?fmtKg(x.kg)+'kg × '+x.r:smode(p)==='r'?x.r+'회':secTxt(x.sec))+'</span>').join('')+'</div>':'')+'<div class="tiles">';
 ks.forEach(k=>{const d=mdef(p,k),y=mval(p,k,e.v||{});if(y==null)return;const ps=P.map(x=>mval(p,k,x.v||{})).filter(v=>v!=null);let dl='';
  if(ps.length&&d.b!==0){const dv=y-avg(ps);const bs=big(p,k,Math.abs(dv));if(Math.abs(dv)>1e-9&&/[1-9]/.test(bs)){const good=(dv>0)===(d.b>0);dl='<em class="'+(good?'up':'dn2')+'">'+(dv>0?'▲ ':'▼ ')+esc(bs)+'</em>'}else dl='<em class="eq">그대로</em>'}
  h+='<button type="button" class="tile" data-ask="t:'+esc(k)+'|'+esc(p.id)+'" aria-label="'+esc(d.n)+' 풀이 보기"><span>'+esc(d.n)+'</span><b>'+esc(big(p,k,y))+'<small>'+esc(unitOf(p,k))+'</small></b>'+dl+'</button>'});
 return h+'</div>'+(P.length&&ks.some(k=>mdef(p,k).b!==0)?'<p class="fine">▲▼는 '+(run?plN(e,L).replace(/^(.*적은 )?/,'$1그 전 ')+KN[kd]+' ':'그 전 ')+P.length+'번 평균과 비교해요. 초록은 좋아진 쪽이에요.</p>':'')+(e.memo?'<p class="fine">'+esc(e.memo)+'</p>':'')+'</div>'}
const UPW=(k,dv,agg)=>k==='pace'||k==='p100'?(dv<0?'빨라졌어요':'느려졌어요'):k==='spd'?(dv>0?'빨라졌어요':'느려졌어요'):agg==='sum'?(dv>0?'늘었어요':'줄었어요'):(dv>0?'높아졌어요':'낮아졌어요');
/* 그래프에 쓰는 글자의 너비. 숫자는 폭이 모두 같아서 0으로 잰다 */
const txW=(t,fs)=>{fitT('',1,fs);return FITC.measureText(String(t).replace(/\d/g,'0')).width*1.03};
/* 합계 막대: 막대마다 제 숫자를 단다. 이웃한 숫자와 날짜가 닿지 않을 만큼만 칸을 두고(주 · 달은 여덟까지) 오래된 쪽부터 뺀다. '최고'는 숫자 위에 얹는다.
   주 · 달은 첫 기록이 든 칸에서 시작하고 쉰 칸은 0으로 적는다. 아직 안 끝난 마지막 칸은 평균에서 뺀다. o = {per: r · w · m, d0: 첫 기록의 날, av: 평균을 점선 끝에 적을지}. 돌려주는 것은 {sv, av, n} */
function tpBars(p,k,pts,o){const d=mdef(p,k),W=320,x0=8,G=5,PH=76,per=o.per,V=y=>(k==='min'?fmtMin(y):lab(p,k,y)).split(' '),on=q=>per==='w'?addD(q.st,6)>=o.d0:q.st.slice(0,7)>=o.d0.slice(0,7),
  A=per==='r'?pts.filter(q=>q.y!=null):pts.filter(on).map((q,i,L)=>Object.assign({},q,{y:q.y==null&&!q.c?0:q.y},i===L.length-1?{l:per==='w'?'이번 주':'이번 달',l2:''}:{}));
 let n=Math.min(per==='r'?12:8,A.length),Q,av,gx,sw,fs;const FS=()=>[13,12,11].find(f=>fit(Q.map(wide),f)),fit=(L,f)=>L.every((t,i)=>!i||(txW(t,f)+txW(L[i-1],f))/2+G<=sw),wide=q=>q.y==null?'–':V(q.y).reduce((a,t)=>t.length>a.length?t:a,'');
 for(;;n--){Q=A.slice(-n);const D=(per==='r'?Q:Q.slice(0,-1)).filter(q=>q.y!=null);av=D.length>1&&D.some(q=>q.y>0)?avg(D.map(q=>q.y)):null;gx=per!=='r'&&av!=null?Math.max(txW('평균',11),...V(av).map(t=>txW(t,11)))+7:0;sw=(W-x0*2-gx)/n;fs=FS();if(n<2||fs&&fit(Q.map(q=>q.l),11)&&fit(Q.map(q=>q.l2||''),11))break}
 if(!Q.some(q=>q.y>0))return null;if(!o.av){/* 칸 수는 평균을 적는 그래프와 같게 두고(두 곳의 평균이 같도록) 너비만 다 쓴다 */gx=0;sw=(W-x0*2)/n;fs=FS()}fs=fs||11;const ys=Q.map(q=>q.y||0),hi=Math.max(...ys),/* 가장 많은 칸이 둘 이상이면 '최고'를 달지 않는다 */same=y=>V(y).join()===V(hi).join(),bi=d.b>0&&ys.filter(y=>y>0).length>1&&ys.filter(same).length===1?ys.findIndex(same):-1,LH=fs+2,rows=Math.max(...Q.map(q=>q.y>0?V(q.y).length:1))+(bi<0?0:1),y0=5+rows*LH,y1=y0+PH,x1=x0+sw*n,X=i=>x0+sw*(i+.5),Y=v=>y1-PH*v/hi,f=v=>v.toFixed(1),c=col(p.c),bw=Math.min(30,sw*.6),two=Q.some(q=>q.l2);
 const tx=(x,y,t,cls,z,an)=>'<text x="'+f(x)+'" y="'+f(y)+'" text-anchor="'+(an||'middle')+'" class="'+cls+'"'+(z?' style="font-size:'+z+'px"':'')+'>'+esc(t)+'</text>';
 let g='<path d="M'+x0+' '+f(y1)+'H'+f(x1)+'" stroke="var(--sep)" stroke-width="1"/>',pm='';
 Q.forEach((q,i)=>{if(q.y>0)g+=jBar(X(i)-bw/2,Y(q.y),bw,Math.max(1.5,y1-Y(q.y)),c,{k:'bar'+(q.t?' t':''),op:q.t?null:i===n-1?1:.6})});
 if(av!=null){const ya=Y(av);/* 점선은 숫자를 지나는 자리만 비운다 */let a=x0,P='';Q.forEach((q,i)=>{const L=q.y>0?V(q.y):['0'],yb=(q.y>0?Y(q.y):y1)-6,w=txW(wide(q),fs)/2+2;if(ya<yb+2&&ya>yb-L.length*LH-(i===bi?LH:0)){P+='M'+f(a)+' '+f(ya)+'H'+f(Math.max(a,X(i)-w));a=X(i)+w}});P+='M'+f(a)+' '+f(ya)+'H'+f(Math.max(a,x1));g+='<path d="'+P+'" stroke="var(--sub)" stroke-width="1" stroke-dasharray="3 4" opacity=".7"/>';if(gx){const L=['평균'].concat(V(av)),t=Math.max(10,Math.min(y1-(L.length-1)*13,ya+4-(L.length-1)*6.5));L.forEach((s,j)=>{g+=tx(x1+5,t+j*13,s,'ca',0,'start')})}}
 Q.forEach((q,i)=>{const L=q.y==null?['–']:V(q.y),y=(q.y>0?Y(q.y):y1)-6;L.forEach((s,j)=>{g+=tx(X(i),y-(L.length-1-j)*LH,s+(j<L.length-1?' ':''),q.y>0?'cv':'cz',fs)});if(i===bi)g+=tx(X(i),y-L.length*LH,'최고','cb')});
 Q.forEach((q,i)=>{g+=tx(X(i),y1+15,q.l,'cx'+(per!=='r'&&i===n-1?' cn':''));if(two&&q.l2&&q.l2!==pm){pm=q.l2;g+=tx(X(i),y1+29,pm,'cx cx2')}});
 return{av,n,sv:'<svg class="tpc" viewBox="0 0 '+W+' '+f(y1+(two?33:19))+'" role="img" aria-label="'+esc(d.n+': '+Q.map(q=>(q.l2?q.l2+' ':'')+q.l+' '+(q.y==null?'–':V(q.y).join(' '))).join(', ')+(av!=null?', 평균 '+V(av).join(' '):''))+'">'+g+'</svg>'}}
/* 그래프 글자의 자리: C = 대 볼 자리 [왼쪽 x, 위 y, 벌점], w · h = 글자 상자. B = {T: 놓인 글자 [x,y,w,h], P: 점 [x,y,r], L: 선 [x1,y1,x2,y2,벌점]}.
   놓인 글자와는 겹치지 않고 점과 선에는 가장 덜 걸리는 자리를 골라 B.T에 더한다 */
function lbSpot(C,w,h,B){let m=null;C.forEach(([x,y,c])=>{if(B.T.some(t=>x<t[0]+t[2]+3&&t[0]<x+w+3&&y<t[1]+t[3]+1&&t[1]<y+h+1))c+=999;
  B.P.forEach(q=>{const a=Math.max(x-q[0],0,q[0]-x-w),b=Math.max(y-q[1],0,q[1]-y-h);if(a*a+b*b<q[2]*q[2])c+=30});
  B.L.forEach(l=>{const n=Math.ceil(Math.hypot(l[2]-l[0],l[3]-l[1])/2)||1;for(let i=0;i<=n;i++){const a=l[0]+(l[2]-l[0])*i/n,b=l[1]+(l[3]-l[1])*i/n;if(a>x-1&&a<x+w+1&&b>y-.5&&b<y+h+.5)c+=l[4]}});
  if(!m||c<m[2])m=[x,y,c]});B.T.push([m[0],m[1],w,h]);return m}
/* 선 그래프: 점선은 평균, 페이스는 위로 갈수록 빠르다. 마지막 값과 심박 · 기준선의 이름은 선이 끝나는 오른쪽에 모으고, '최고'와 이름표는 빈 자리를 찾아 놓는다.
   주 · 달은 첫 값이 든 칸부터. o = {per: r · w · m, ref: 기준선(회색 점선, 케이던스 170), ov: 겹쳐 그릴 평균 심박(회색 선), dim · dimT: 선에서 뺀 날과 그 이름표}. 트레드밀 기록은 속이 빈 점 */
function tpChart(p,k,pts,o){const d=mdef(p,k),W=320,H=132,y0=22,y1=100,T=y=>lab(p,k,y);let ov=o.ov;
 if(o.per!=='r'){const a=Math.max(0,pts.findIndex(q=>q.y!=null));pts=pts.slice(a).map((q,i,A)=>i<A.length-1?q:Object.assign({},q,{l:o.per==='w'?'이번 주':'이번 달',l2:''}));if(ov)ov=ov.slice(a)}
 const n=pts.length,ys=pts.map(q=>q.y).filter(v=>v!=null);if(!ys.length)return '';if(ov&&!ov.some(q=>q.y!=null))ov=null;
 const c=col(p.c),f=v=>v.toFixed(1),last=A=>A.map(q=>q.y!=null).lastIndexOf(true),li=last(pts),oi=ov?last(ov):-1,ex=[o.ref].concat(o.dim||[]).filter(v=>v!=null),fit=(A,m,z)=>{let a=Math.min(...A),b=Math.max(...A);if(a===b){a-=z;b+=z}const e=(b-a)*m;return[a-e,b+e]};let[lo,hi]=fit(ys.concat(ex),.18,Math.abs(ys[0])*.1+1);if(d.b<0&&d.fmt!=='pace')/* 낮을수록 좋으면 '최고'가 맨 아래 점에 붙는다 → 그 아래 자리 */lo-=(hi-lo)*.2;
 /* 화면에 같은 값으로 보이는 것 가운데 가장 나중 것이 '최고'. 모두 같으면 달지 않는다 */let bi=-1;if(d.b!==0&&new Set(ys.map(T)).size>1){const v=(d.b>0?Math.max:Math.min)(...ys);pts.forEach((q,i)=>{if(q.y!=null&&T(q.y)===T(v))bi=i})}
 const lt=T(pts[li].y),ht=ov?'심박 '+Math.round(ov[oi].y):'',rt=o.ref!=null?T(o.ref):'',xl=24,xr=W-Math.max(17,11+Math.max(txW(lt,12),txW(ht,11),txW(rt,11),bi===li?txW('최고',11):0)),X=i=>n>1?xl+(xr-xl)*i/(n-1):W/2,Y=v=>d.fmt==='pace'?y0+(y1-y0)*(v-lo)/(hi-lo):y1-(y1-y0)*(v-lo)/(hi-lo);
 const B={T:[],P:[],L:[]},x9=Math.min(W-8,xr+16),hl=(y,w,dash,op,z)=>{B.L.push([8,y,xr+2,y,z]);return '<path d="M8 '+f(y)+'H'+f(xr+2)+'" stroke="var(--sub)" stroke-width="'+w+'" stroke-dasharray="'+dash+'"'+(op?' opacity="'+op+'"':'')+'/>'},
  run=(A,F,z,r)=>{let P='',b=null;A.forEach((q,i)=>{if(q.y==null)return;const x=X(i),y=F(q.y);P+=(b?'L':'M')+f(x)+' '+f(y);if(b)B.L.push([b[0],b[1],x,y,z]);B.P.push([x,y,r]);b=[x,y]});return P};
 let g='<path d="M8 '+y1+'H'+f(x9)+'" stroke="var(--sep)" stroke-width="1"/>',YO=null;if(ys.length>1)g+=hl(Y(avg(ys)),1,'3 4','.7',.15);if(rt)g+=hl(Y(o.ref),1.2,'1 3','',.3);
 if(ov){const[a,b]=fit(ov.map(q=>q.y).filter(v=>v!=null),.2,5);YO=v=>y1-(y1-y0)*(v-a)/(b-a);g+='<path d="'+run(ov,YO,1.2,3.5)+'" fill="none" stroke="var(--sub)" stroke-width="1.4" stroke-dasharray="4 3" opacity=".8"/>';ov.forEach((q,i)=>{if(q.y!=null)g+='<circle cx="'+f(X(i))+'" cy="'+f(YO(q.y))+'" r="2" fill="var(--sub)"/>'})}
 g+=jLine(run(pts,Y,2.5,5.5),3.4,c,{k:'line'});pts.forEach((q,i)=>{if(q.y!=null)g+=jBall(X(i),Y(q.y),i===li?4.8:3.4,c,{k:'pt0'+(q.t?' o t':'')})});
 if(o.dim)o.dim.forEach((y,i)=>{if(y==null)return;g+=jBall(X(i),Y(y),3.7,'var(--sub)',{k:'pt0 o dm'});B.P.push([X(i),Y(y),5.5])});
 const put=(x,y,s,cls,fs)=>{g+='<text x="'+f(x)+'" y="'+f(y)+'" class="'+cls+'"'+(fs?' style="font-size:'+fs+'px"':'')+'>'+s+'</text>'},spot=(C,w,h)=>lbSpot(C.map(q=>[Math.max(1,Math.min(W-w-1,q[0])),Math.max(1,Math.min(y1-h-1,q[1])),q[2]]),w,h,B),
  /* 점 둘레: 위가 먼저, 다음은 아래 */near=(x,y,w,h)=>{const A=[[x+8,y-h/2,5],[x-8-w,y-h/2,5]];[0,6,12,20,28,38,48].forEach(e=>[0,-.3,.3,-.55,.55,-.85,.85].forEach(s=>{const z=e*.5+Math.abs(s)*4;A.push([x-w/2+s*w,y-7-h-e,z],[x-w/2+s*w,y+7+e,z+3])}));return A},
  /* 선 끝: 제 점의 오른쪽이 먼저, 막히면 위아래로 비켜서 */end=(x,y,w,h)=>Array.from({length:27},(_,e)=>e%2?-(e+1)*1.5:e*1.5).map(e=>[x+9,y-h/2+e,Math.abs(e)*.3]).concat(near(x,y,w,h).map(q=>[q[0],q[1],q[2]+4]));
 {const x=X(li),y=Y(pts[li].y),two=bi===li,h=two?26:13,w=Math.max(txW(lt,12),two?txW('최고',11):0),q=spot(end(x,y-(two?6.5:0),w,h),w,h);if(two)put(q[0],q[1]+10,'최고','cb');put(q[0],q[1]+h-2.4,esc(lt),'cv',12)}
 if(bi>=0&&bi!==li){const t=T(pts[bi].y),w=txW('최고 ',11)+txW(t,12),q=spot(near(X(bi),Y(pts[bi].y),w,13),w,13);put(q[0],q[1]+10.6,'<tspan class="cb">최고 </tspan>'+esc(t),'cv',12)}
 if(ht){const w=txW(ht,11),q=spot(end(X(oi),YO(ov[oi].y),w,12).concat(oi<n-1?[0,-13,13,-26,26].map(e=>[xr+9,YO(ov[oi].y)-6+e,6+Math.abs(e)*.4]):[]),w,12);put(q[0],q[1]+9.8,ht,'co')}
 if(rt){const w=txW(rt,11),q=spot(end(xr,Y(o.ref),w,12),w,12);put(q[0],q[1]+9.8,esc(rt),'cr')}
 /* 이름표는 이름이 이어지면 마지막 점에만 */if(o.dim)pts.map((q,i)=>i).filter(i=>o.dim[i]!=null).forEach((i,j,A)=>{const t=o.dimT[i];if(t===o.dimT[A[j+1]])return;const w=t.length*11.5+12,q=spot(near(X(i),Y(o.dim[i]),w,16),w,16);g+='<g class="ctg"><rect x="'+f(q[0])+'" y="'+f(q[1])+'" width="'+f(w)+'" height="16" rx="8"/><text x="'+f(q[0]+w/2)+'" y="'+f(q[1]+12)+'" text-anchor="middle">'+esc(t)+'</text></g>'});
 const two=pts.some(q=>q.l2),ok=e=>pts.every((q,i)=>i<e||(n-1-i)%e||(txW(q.l,11)+txW(pts[i-e].l,11))/2+8<=X(i)-X(i-e));let st=1,pm='';while(st<n&&!ok(st))st++;pts.forEach((q,i)=>{if((n-1-i)%st)return;const tx=(y,t,e)=>{g+='<text x="'+f(X(i))+'" y="'+y+'" text-anchor="middle" class="cx'+e+'">'+esc(t)+'</text>'};tx(H-14,q.l,o.per!=='r'&&i===n-1?' cn':'');if(two&&q.l2&&q.l2!==pm){pm=q.l2;tx(H,pm,' cx2')}});
 return '<svg class="tpc" viewBox="0 0 '+W+' '+(H-4+(two?10:0))+'" role="img" aria-label="'+esc(d.n+': '+pts.map((q,i)=>q.y==null?'':(q.l2?q.l2+' ':'')+q.l+' '+T(q.y)).filter(Boolean).join(', ')+(ys.length>1?', 평균 '+T(avg(ys)):''))+'">'+g+'</svg>'}
function seriesL(it,k,per,n,L){const d=mdef(it,k),keys=[];let cur=per==='w'?wkStart(TODAY):TODAY.slice(0,7)+'-01';
 for(let i=0;i<n;i++){keys.unshift(cur);cur=per==='w'?addD(cur,-7):ymAdd(cur.slice(0,7),-1)+'-01'}
 return keys.map((st,i)=>{const en=i<keys.length-1?keys[i+1]:'9999',vs=L.filter(e=>e.d>=st&&e.d<en).map(e=>mval(it,k,e.v||{})).filter(v=>v!=null);let y=null;
  if(vs.length)y=d.agg==='sum'?vs.reduce((a,b)=>a+b,0):d.agg==='max'?Math.max(...vs):vs.reduce((a,b)=>a+b,0)/vs.length;
  const t=pd(st),c=L.filter(e=>e.d>=st&&e.d<en).length;if(per!=='w')return{st,y,c,l:(t.getMonth()+1)+'월'};const w=wkNum(st);return{st,y,c,l:w.n+'주',l2:w.m?w.m+'월':''}})}
const CNOTE={e1rm:'무게와 횟수로 계산한, 한 번에 들 수 있는 최대 무게예요. 횟수가 달라도 힘이 늘었는지 비교할 수 있어요. 실제로 들어 보라는 뜻은 아니에요.',n:'주마다(달마다) 몇 번 했는지예요. 꾸준함이 보여요.',eff:'심박 한 번에 가는 거리예요. 편하게 달린 날끼리만 이어서, 더 멀리 갈수록 체력이 좋아진 거예요.',pace:'위로 갈수록 빨라요. 회색 점선은 평균 심박이에요.',cad:'점선은 170이에요. 보통 170 언저리가 효율적이라고 해요.'};
function flowHTML(p,L,ks){ks=ks||p.m;const v=TPV,V=[['r','회마다'],['w','주'],['m','월']];let h='<div class="row2"><div class="sub2" style="margin:0">변화</div><div class="seg" style="width:180px">'+V.map(o=>'<button data-tpv="'+o[0]+'" class="'+(v===o[0]?'on':'')+'" aria-pressed="'+(v===o[0])+'">'+o[1]+'</button>').join('')+'</div></div>';
 const st=isRun(p)?cSt():null,ez=e=>!isHard(kindOf(st,e));
 h+=ks.filter(k=>!(k==='n'&&v==='r')).map(k=>{const d=mdef(p,k),EZ=isRun(p)&&k==='eff',M=bstL(L,k),pts=v==='r'?M.slice(-12).map(e=>({y:EZ&&!ez(e)?null:mval(p,k,e.v||{}),l:mdS(e.d),t:isT(e)})):seriesL(p,k,v,12,EZ?M.filter(ez):M),o={per:v};
  if(EZ&&v==='r'){const R=M.slice(-12),dm=R.map(e=>ez(e)?null:mval(p,k,e.v||{}));if(dm.some(y=>y!=null)){o.dim=dm;o.dimT=R.map(e=>ez(e)?null:KN[kindOf(st,e)])}}
  if(isRun(p)){if(k==='cad')o.ref=170;if(k==='pace')o.ov=v==='r'?M.slice(-12).map(e=>({y:mval(p,'hr',e.v||{})})):seriesL(p,'hr',v,12,M)}
  const B=d.agg==='sum'?tpBars(p,k,pts,{per:v,d0:L.length?L[0].d:TODAY}):null,sv=d.agg==='sum'?B&&B.sv:tpChart(p,k,pts,o),ys=pts.map(q=>q.y).filter(y=>y!=null),av=d.agg==='sum'?B&&B.av:ys.length>1?avg(ys):null;if(!sv)return EZ&&o.dim?'<div class="chart"><div class="hd2"><b>'+esc(d.n)+'</b><span>'+esc(unitOf(p,k))+'</span></div><p class="cnote">'+CNOTE.eff+'</p><p class="empty">편하게 달린 날이 하나 생기면 여기서부터 이어 보여요. 지금까지는 모두 힘든 날이에요.</p></div>':'';const an=v==='r'?'한 번마다':k==='n'?(v==='w'?'주마다':'달마다'):(v==='w'?'주 ':'월 ')+(d.agg==='sum'?'합계':d.agg==='max'?'최고':'평균');
  return '<div class="chart"><div class="hd2"><b>'+esc(d.n)+' <span>· '+an+'</span></b><span>'+(av!=null?'평균 '+esc(k==='min'?fmtMin(av):lab(p,k,av))+' ':'')+esc(unitOf(p,k))+'</span></div>'+(CNOTE[k]&&(isRun(p)||k==='e1rm'||k==='n')?'<p class="cnote">'+CNOTE[k]+(o.dim?' 빠르게 달린 날은 이 값이 저절로 커져서 회색 점으로 따로 보여요.':'')+'</p>':'')+sv+'</div>'}).join('');
 const m1=isRun(p)&&mixT(L)?L.find(e=>plK(e)==='m'):null;
 return h+(isRun(p)&&v==='r'&&L.some(isT)?'<p class="fine">속이 빈 점과 옅은 막대는 트레드밀 기록이에요.</p>':'')+(m1?'<p class="fine">'+esc(mdK(m1.d))+'부터 트레드밀 거리예요. 페이스와 심박당 거리는 워치 거리로 적은 트레드밀 기록을 빼고 이었어요.</p>':'')}
function bestHTML(p,L,ks){ks=ks||p.m;const st=isRun(p)?cSt():null;const R=ks.map(k=>{const d=mdef(p,k);if(d.b===0)return null;let be=null;bstL(isRun(p)&&k==='eff'?L.filter(e=>!isHard(kindOf(st,e))):L,k).forEach(e=>{const y=mval(p,k,e.v||{});if(y!=null&&(!be||(d.b>0?y>be.y:y<be.y)))be={y,d:e.d,k:plK(e)}});return be?{k,d,be}:null}).filter(Boolean);if(!R.length)return '';const mx=isRun(p)&&mixT(L),bp=isRun(p)&&bothPl(L);
 return '<div class="sub2">최고 기록</div><div class="tiles">'+R.map(r=>'<div class="tile"><span>'+(r.k==='km'?'가장 긴 ':r.d.fmt==='pace'?'가장 빠른 ':r.d.b<0?'가장 낮은 ':'최고 ')+esc(shortN(p,r.k))+'</span><b>'+esc(lab(p,r.k,r.be.y))+'<small>'+esc(unitOf(p,r.k))+'</small></b><em>'+esc(mdK(r.be.d))+((bp||mx)&&['pace','eff'].includes(r.k)||mx&&r.k==='km'?' · '+plW(r.be.k,mx):'')+'</em></div>').join('')+'</div>'}
function tableHTML(p,L,cols){const R=L.slice().reverse(),more=R.length>XRN?'<button class="more2" id="xrmore">더 보기</button>':'',run=isRun(p);
 if(smode(p)){const pk=smode(p)==='kr'?'e1rm':smode(p)==='r'?'tr':'sec',d=mdef(p,pk);let bv=null,bid=null;L.forEach(e=>{const y=mval(p,pk,e.v||{});if(y!=null&&(bv==null||y>bv+1e-9)){bv=y;bid=e.id}});
  return '<div class="sub2">기록 · '+L.length+'번</div>'+(L.length<6?'<p class="fine tbh">줄을 누르면 고치거나 지울 수 있어요.</p>':'')+'<div class="ql">'+R.slice(0,XRN).map(e=>{const y=mval(p,pk,e.v||{}),b=L.length>1&&e.id===bid;return '<button class="xrow setr" data-open="xr:'+esc(p.id)+'|'+esc(e.id)+'" data-push="1" aria-label="'+esc(mdK(e.d))+' 기록"><span class="tm">'+esc(mdS(e.d))+' '+WDN[pd(e.d).getDay()]+'</span><span class="m"><b>'+esc(setsText(p,e)||'–')+(b?' <em class="bst">최고 '+esc(shortN(p,pk))+'</em>':'')+'</b><small>'+esc([setsSub(p,e),e.fl?'체감 '+FEEL[e.fl-1]:'',e.memo||''].filter(Boolean).join(' · '))+'</small></span>'+CHEV+'</button>'}).join('')+'</div>'+more}
 if(onlyMin(p))return '<div class="sub2">기록 · '+L.length+'번</div>'+(L.length<6?'<p class="fine tbh">줄을 누르면 고치거나 지울 수 있어요.</p>':'')+'<div class="ql">'+R.slice(0,XRN).map(e=>'<button class="xrow" data-open="xr:'+esc(p.id)+'|'+esc(e.id)+'" data-push="1"><span class="tm">'+esc(mdS(e.d))+' '+WDN[pd(e.d).getDay()]+'</span><span class="m"><b>'+esc(fmtMin(mval(p,'min',e.v||{})||0))+'</b>'+(e.memo?'<small>'+esc(e.memo)+'</small>':'')+'</span>'+CHEV+'</button>').join('')+'</div>'+more;
 cols=cols||p.m;const best={},bid={};cols.forEach(k=>{const d=mdef(p,k);if(d.b===0)return;let bv=null;bstL(L,k).forEach(e=>{const y=mval(p,k,e.v||{});if(y!=null&&(bv==null||(d.b>0?y>bv+1e-9:y<bv-1e-9))){bv=y;bid[k]=e.id}});best[k]=bv});
 /* 빈 열(모든 줄이 비어 있는 수치)은 그리지 않는다 */
 cols=cols.filter(k=>L.some(e=>mval(p,k,e.v||{})!=null));
 const fe=!isBody(p)&&(run||L.some(e=>e.fl)),wd=e=>run&&plK(e)==='t'&&mixT(L)/* 트레드밀 거리와 섞여 있을 때만 어느 줄이 워치 거리인지 */;
 return '<div class="sub2">기록 · '+L.length+'번</div>'+(L.length<6?'<p class="fine tbh">줄을 누르면 고치거나 지울 수 있어요.</p>':'')+'<div class="tbl'+(run?' run':'')+'" style="--n:'+(cols.length+(fe?1:0))+'"><div class="tr th"><span>날짜</span>'+cols.map(k=>'<span>'+esc(shortN(p,k))+(unitOf(p,k)?'<small>'+esc(unitOf(p,k))+'</small>':'')+'</span>').join('')+(fe?'<span>체감</span>':'')+'</div>'+R.slice(0,XRN).map(e=>'<button class="tr" data-open="xr:'+esc(p.id)+'|'+esc(e.id)+'" data-push="1" aria-label="'+esc(mdK(e.d))+' 기록"><span>'+esc(mdS(e.d))+(run&&isT(e)?'<small>'+(wd(e)?'워치 거리':'트레드밀')+'</small>':'')+'</span>'+cols.map(k=>{const y=mval(p,k,e.v||{});return '<span class="'+(L.length>1&&bid[k]===e.id?'bst':'')+'">'+esc(lab(p,k,y))+'</span>'}).join('')+(fe?'<span class="fe">'+(e.fl?esc(FEEL[e.fl-1]):'–')+'</span>':'')+'</button>').join('')+'</div>'+(Object.keys(best).length&&L.length>1?'<p class="fine">색 글씨는 그 수치의 최고 기록이에요.'+(R.slice(0,XRN).some(wd)?' 워치 거리는 트레드밀에서 뛰고 워치 거리로 적은 기록이에요.':'')+'</p>':'')+more}
/* ── 러닝: 목표 · 나아진 정도 ── */
const secS=s=>{s=Math.round(Math.abs(s));const m=Math.floor(s/60),r=s%60;return (m?m+'분':'')+(r||!m?(m?' ':'')+r+'초':'')};
const lapS=l=>{const r=Math.round(l*2)/2,w=Math.floor(r);return r<.5?'반 바퀴가 안 되게':(w?w+'바퀴':'')+(r%1?(w?' 반':'반 바퀴'):'')};
const avgK=(p,A,k)=>{const ys=A.map(e=>mval(p,k,e.v||{})).filter(y=>y!=null);return ys.length?avg(ys):null};
/* 나아진 정도: 편하게 달린 날(이지런 · 롱런)끼리만. 빠르게 달린 날은 페이스 · 심박당 거리 · 케이던스가 저절로 올라 섞으면 나아진 것처럼 보인다(10.1.2) */
/* 나아진 정도: 보이는 숫자끼리 셈이 맞게 — 양 끝을 화면에 보이는 자릿수로 먼저 반올림하고 그 차이를 적는다(164 → 167인데 '4 늘었어요'처럼 어긋나던 것 · 10.13) */
function improveHTML(p,L){const st=cSt(),R0=L.filter(e=>num((e.v||{}).km)&&!isHard(kindOf(st,e))),hx=L.some(e=>num((e.v||{}).km)&&isHard(kindOf(st,e))),PO=plOne(R0),R=PO.R;let h='<div class="sub2">나아진 정도</div>';if(R.length<4)return h+'<p class="empty">'+(hx?'편하게 달린 ':'')+(PO.pl?PO.pl+' ':'')+'기록이 4번 쌓이면 처음과 비교해 얼마나 나아졌는지 알려 줘요.'+(hx?' 빠르게 달린 날은 빼고 비교해요.':'')+'</p>';
 const n=Math.min(3,Math.floor(R.length/2)),F=R.slice(0,n),Q=R.slice(-n),hrQ=avgK(p,Q,'hr'),minQ=avgK(p,Q,'min'),kmQ=avgK(p,Q,'km'),it=[],g={};
 const add=(t,v,w,s)=>it.push({t,v,w,s});
 const e0=avgK(p,F,'eff'),e1=avgK(p,Q,'eff');if(e0&&e1&&hrQ&&minQ){const a=+e0.toFixed(3),b=+e1.toFixed(3),hq=Math.round(hrQ),mq=Math.round(minQ*60)/60,pc=(b/a-1)*100,m=(b-a)*hq*mq,s=Math.abs(pc)<1?0:pc>0?1:-1;add('체력 · 심박당 거리',a.toFixed(3)+'m → '+b.toFixed(3)+'m · '+(s?Math.abs(pc).toFixed(Math.abs(pc)<10?1:0)+'% '+(s>0?'늘었어요':'줄었어요'):'비슷해요'),s?'같은 심박('+hq+')으로 '+fmtMS(mq)+' 뛰면 약 '+Math.round(Math.abs(m))+'m '+(s>0?'더':'덜')+' 가는 정도예요.':'',s)}
 const p0=avgK(p,F,'pace'),p1=avgK(p,Q,'pace');if(p0&&p1){const a=Math.round(p0*60)/60,b=Math.round(p1*60)/60,ds=Math.round((a-b)*60),D=num(g.km)?+g.km:Math.max(1,Math.round((kmQ||5)*2)/2),s=Math.abs(ds)<2?0:ds>0?1:-1;add('페이스',fmtV(p,'pace',a)+' → '+fmtV(p,'pace',b)+' · '+(s?'1km에 '+secS(ds)+' '+(s>0?'빨라졌어요':'느려졌어요'):'비슷해요'),s?(+D.toFixed(2))+'km면 약 '+secS(ds*D)+' '+(s>0?'빨리':'늦게')+' 들어오는 정도예요.':'',s)}
 const k0=avgK(p,F,'km'),k1=avgK(p,Q,'km');if(k0&&k1){const a=Math.round(k0*100)/100,b=Math.round(k1*100)/100,dk=Math.round((b-a)*100)/100,s=Math.abs(dk)<.1?0:dk>0?1:-1;add('한 번에 뛰는 거리',fmtV(p,'km',a)+'km → '+fmtV(p,'km',b)+'km · '+(s?fmtV(p,'km',Math.abs(dk))+'km '+(s>0?'늘었어요':'줄었어요'):'비슷해요'),s?'400m 트랙을 '+lapS(Math.abs(dk)*2.5)+' '+(s>0?'더':'덜')+' 도는 정도예요.':'',s)}
 const c0=avgK(p,F,'cad'),c1=avgK(p,Q,'cad');if(c0&&c1&&minQ){const a=Math.round(c0),b=Math.round(c1),dc=b-a,mq=Math.round(minQ*60)/60,s=dc===0?0:dc>0?1:-1;add('케이던스',a+' → '+b+'spm · '+(s?Math.abs(dc)+' '+(s>0?'늘었어요':'줄었어요'):'비슷해요'),(s?fmtMS(mq)+' 동안 약 '+Math.round(Math.abs(dc)*mq)+'걸음 '+(s>0?'더':'덜')+' 딛는 정도예요. ':'')+(b>170?'170을 넘었어요.':b===170?'170에 닿았어요.':'170까지 '+(170-b)+' 남았어요.'),s)}
 if(!it.length)return '';
 return '<div class="sub2">나아진 정도 <span>'+(hx?'편하게 달린 날만 · ':'')+(PO.pl?PO.pl+'만 · ':'')+'처음 '+n+'번 → 최근 '+n+'번</span></div><ul class="imp">'+it.map(x=>'<li class="'+(x.s>0?'g1':x.s<0?'g0':'')+'"><b>'+esc(x.t)+'</b><span>'+esc(x.v)+'</span>'+(x.w?'<em>'+esc(x.w)+'</em>':'')+'</li>').join('')+'</ul>'}
/* 통계에 쓰는 수치: 근력은 추정 1RM을 앞에, 모든 종목에 주마다 운동 횟수 */
/* 플랭크: 여러 세트로 적은 적이 있을 때만 '총 버틴 시간'을 따로 본다(한 세트뿐이면 같은 값) */
const multiS=p=>(S.xl[p.id]||[]).some(e=>+((e.v||{}).sets)>1);
function statKeys(p){if(isRun(p))return ['eff','km','pace','cad','n'];const md=smode(p);if(md==='kr')return ['e1rm','kg','vol','tr','n'];if(md==='r')return ['reps','tr','sets','n'];if(md==='s')return multiS(p)?['sec','ts','n']:['sec','n'];
 const O={walk:['km','pace','steps','hr','min'],bike:['km','spd','hr','elev','min'],swim:['m','p100','hr','min'],hike:['km','elev','vam','hr','min'],rope:['cnt','rpm','min']}[p.k];const k=(O||p.m).filter(x=>p.m.includes(x));if(!O)p.m.forEach(x=>{if(!k.includes(x))k.push(x)});if(k.includes('kg')&&k.includes('reps')&&!k.includes('e1rm'))k.unshift('e1rm');if(!isBody(p))k.push('n');return k}
/* 최근 칸에 보일 수치 */
function tileKeys(p){const md=smode(p);if(md==='kr')return ['e1rm','kg','vol','tr'];if(md==='r')return ['reps','tr','sets'];if(md==='s')return multiS(p)?['sec','ts','sets']:['sec'];return statKeys(p).filter(k=>k!=='n')}
/* 근력: 무게마다 가장 많이 든 횟수 (세트 하나 기준) */
function repPRHTML(p,L){const M={};L.forEach(e=>setsOf(p,e).forEach(x=>{if(!(x.kg>0)||!(x.r>0))return;const k=fmtKg(x.kg),c=M[k];if(!c||x.r>c.r||(x.r===c.r&&e.d<c.d))M[k]={kg:x.kg,r:x.r,d:e.d}}));const R=Object.values(M).sort((a,b)=>b.kg-a.kg).slice(0,8);if(R.length<2)return '';
 return '<div class="sub2">무게별 최고 횟수</div><div class="rpr">'+R.map(x=>'<div><b>'+esc(fmtKg(x.kg))+'<small>kg</small></b><span>'+x.r+'회</span><em>'+esc(mdK(x.d))+'</em></div>').join('')+'</div><p class="fine">한 세트에 그 무게로 가장 많이 든 횟수예요. 같은 무게에서 횟수가 늘면 힘이 는 거예요.</p>'}
const sig=(dv,base)=>Math.abs(dv)>Math.max(1e-9,Math.abs(base||0)*.02);
const jo=(w,a,b)=>{const c=w.charCodeAt(w.length-1);return w+(c>=0xAC00&&c<=0xD7A3?((c-0xAC00)%28?a:b):a)};
/* 브리핑: 최근 4주와 그 전 4주를 견줘 비서처럼 짧게 알려 준다. 지난 기록과 오늘만 말하고 앞날은 말하지 않는다 */
function brief(p,L){const a=addD(TODAY,-27),b0=addD(TODAY,-55),A=L.filter(e=>e.d>=a&&e.d<=TODAY),B=L.filter(e=>e.d>=b0&&e.d<a),run=isRun(p),rows=[],good=[];
 const agg=(k,R)=>{const d=mdef(p,k),ys=R.map(e=>mval(p,k,e.v||{})).filter(y=>y!=null);if(!ys.length)return null;return d.agg==='sum'?ys.reduce((x,y)=>x+y,0):d.agg==='max'?Math.max(...ys):avg(ys)};
 const cv=covWin(L,b0),fB=cv>=.75,sc=fB?1/cv:1,wA=wkSince(L,a),nd=A.length-Math.round(B.length*sc);rows.push({k:'n',l:'횟수',v:A.length+'번 · 주 '+(Math.round(A.length/wA*10)/10)+'번',dl:fB?(nd?(nd>0?'▲ ':'▼ ')+Math.abs(nd)+'번':'같아요'):'',g:fB&&nd?nd>0:null});
 const ks=(run?['km','min','pace','eff','cad']:statKeys(p).filter(k=>k!=='n'));
 /* 달리기의 페이스 · 심박당 거리 · 케이던스는 강도와 장소에 따라 저절로 달라져서 편하게 달린 날, 같은 장소끼리만 견준다. 합계는 그 전 4주를 다 썼을 때만 */
 const st=run?cSt():null,LK=k=>run&&['pace','eff','cad'].includes(k),ez=R=>R.filter(e=>!isHard(kindOf(st,e))),hx=run&&A.some(e=>isHard(kindOf(st,e))),PP=run?plPair(ez(A),ez(B)):null,PC=run?plPair(ez(A),ez(B),e=>isT(e)?'t':'o'):null,P2=k=>k==='cad'?PC:PP;
 ks.forEach(k=>{const d=mdef(p,k),x=agg(k,LK(k)?P2(k).A:A);if(x==null)return;const y0=d.agg==='sum'&&!fB||k==='km'&&run&&mixT(A.concat(B))?null:agg(k,LK(k)?P2(k).B:B),y=y0!=null&&d.agg==='sum'?y0*sc:y0,tg=LK(k)?[P2(k).pl,hx?'이지런':''].filter(Boolean).join(' '):'',r={k,l:(d.agg==='sum'?'':d.agg==='max'?'최고 ':'평균 ')+shortN(p,k)+(tg?'('+tg+')':''),v:k==='min'?fmtMin(x):fv(p,k,x),dl:'',g:null};
  if(y!=null){const dv=x-y;if(!sig(dv,y))r.dl='비슷해요';else{r.g=d.b===0?null:(dv>0)===(d.b>0);r.dl=(d.fmt==='pace'?(dv<0?'▲ ':'▼ ')+secS(dv*60)+(dv<0?' 빨라짐':' 느려짐'):(dv>0?'▲ ':'▼ ')+(k==='min'?fmtMin(Math.abs(dv)):fv(p,k,Math.abs(dv))))+(d.agg==='sum'&&y>0?' · '+Math.round(Math.abs(dv)/y*100)+'%':'');if(d.b!==0)good.push({k,d,dv,y,g:r.g})}}
  rows.push(r)});
 /* 새 최고 기록 (최근 4주에 나온 것만, 그 전 기록이 있을 때) */
 const nb=[];if(L.length>A.length)statKeys(p).forEach(k=>{const d=mdef(p,k);if(k==='n'||d.b===0)return;let be=null;const R=bstL(L,k);R.forEach(e=>{const y=mval(p,k,e.v||{});if(y!=null&&(!be||(d.b>0?y>be.y:y<be.y)))be={y,d:e.d}});if(be&&be.d>=a&&R.some(e=>e.d<a&&mval(p,k,e.v||{})!=null))nb.push(mdK(be.d)+' '+(k==='km'?'가장 긴 거리 ':d.fmt==='pace'?'가장 빠른 '+shortN(p,k)+' ':'최고 '+shortN(p,k)+' ')+(k==='min'?fmtMin(be.y):fv(p,k,be.y)))});
 /* 첫 줄: 횟수와 가장 중요한 수치 하나 */
 let hd=fB?(nd>0?'그 전 4주보다 '+nd+'번 더 했어요.':nd<0?'그 전 4주보다 '+(-nd)+'번 덜 했어요.':'그 전 4주와 같은 횟수예요.'):(A.length<L.length||L[0].d<a?'최근 4주 ':'시작한 뒤 ')+A.length+'번 했어요. 그 전 4주가 다 쌓이면 비교해 드릴게요.';
 const pri=good.find(x=>x.k==='eff')||good.find(x=>x.k==='e1rm')||good.find(x=>mdef(p,x.k).agg!=='sum')||good[0];
 if(pri){const d=pri.d,pc=Math.round(Math.abs(pri.dv)/Math.abs(pri.y)*100);hd+=' '+(pri.k==='eff'?'같은 심박에서 '+pc+'% '+(pri.dv>0?'더 멀리 갔어요(체력이 좋아졌어요).':'덜 갔어요.'):d.fmt==='pace'?jo(shortN(p,pri.k),'이','가')+' 1km에 '+secS(pri.dv*60)+' '+(pri.dv<0?'빨라졌어요.':'느려졌어요.'):jo(shortN(p,pri.k),'이','가')+' '+pc+'% '+UPW(pri.k,pri.dv,d.agg).replace(/요$/,'요.'))}
 return{A,B,rows,nb,hd,a}}
function briefHTML(p,L,sub){const R=brief(p,L),run=isRun(p);let h='<div class="brf'+(sub?' sub':'')+'"><div class="lh2"><b>'+(sub?'4주 비교':'브리핑')+'</b><span>최근 4주 · 그 전 4주와 비교해요</span></div>';
 if(!R.A.length&&!R.B.length)return h+'<p class="bh">최근 8주 동안 기록이 없어요. 오늘 하나 남기면 여기서부터 다시 비교해 드릴게요.</p></div>';
 h+=(sub?'':'<p class="bh">'+esc(R.hd)+'</p>')+'<div class="brws">'+R.rows.map(r=>'<div class="brw"><span>'+esc(r.l)+'</span><b>'+esc(r.v)+'</b><em class="'+(r.g==null?'':r.g?'up':'dn2')+'">'+esc(r.dl)+'</em></div>').join('')+'</div>';
 if(run){const st=cSt(),Z=zones(),A=R.A,c={};let e=0,t=0;A.forEach(r=>{const k=kindOf(st,r);c[k]=(c[k]||0)+1;const m=st.v(r,'min')||0;t+=m;e+=m-hardOf(st,r,Z)});
  const ks=['easy','long','tempo','int'].filter(k=>c[k]);if(ks.length)h+='<div class="bmix"><div class="zbar">'+ks.map(k=>'<i style="flex:'+c[k]+';background:'+ZC(KZ[k])+'"></i>').join('')+'</div><p class="fine">'+ks.map(k=>KN[k]+' '+c[k]+'번').join(' · ')+(t?' · 쉬운 강도 시간 '+Math.round(e/t*100)+'%':'')+'</p>'+'</div>'}
 if(!run){const k0=statKeys(p).find(k=>k!=='n'&&mdef(p,k).b!==0);if(k0){const V=L.map(e=>mval(p,k0,e.v||{})).filter(y=>y!=null);if(V.length>=4){const f=V[0],nw=avg(V.slice(-3)),d=mdef(p,k0),dv=nw-f;if(sig(dv,f))h+='<p class="bfirst">처음과 비교하면 · '+esc(shortN(p,k0))+' '+esc(fv(p,k0,f))+' → 최근 3번 평균 '+esc(fv(p,k0,nw))+' <em class="'+((dv>0)===(d.b>0)?'up':'dn2')+'">'+Math.round(Math.abs(dv)/Math.abs(f)*100)+'% '+esc(UPW(k0,dv,d.agg))+'</em></p>'}}}
 if(R.nb.length&&!sub)h+='<ul class="bnb">'+R.nb.slice(0,3).map(t=>'<li>새 최고 · '+esc(t)+'</li>').join('')+'</ul>';
 return h+'</div>'}
/* ── 한눈에: 최근 4주를 수업에서 배운 기준으로 세 가지 신호만 본다 ──
   강도 나눔(80/20) · 양 늘리기(최근 7일 ÷ 그 전 4주 주 평균, 0.8~1.3배 · 한 번 거리는 최근 30일 가장 긴 거리의 10% 안쪽) · 체력(이지런 · 롱런에서 같은 심박으로 가는 거리).
   색: 초록 좋음 · 노랑 살펴봄 · 빨강 고칠 것 · 회색 아직 모름/중립. 앞날은 말하지 않는다 */
let DETX=false;
const med2=a=>{const s=a.slice().sort((x,y)=>x-y),n=s.length;return n?(n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2):null};
function sparkSVG(ys,c){const P=ys.map((y,i)=>[i,y]).filter(q=>q[1]!=null);if(P.length<2)return '';const W=300,H=34,lo=Math.min(...P.map(q=>q[1])),hi=Math.max(...P.map(q=>q[1])),r=hi-lo||1,X=i=>4+(W-8)*i/Math.max(1,ys.length-1),Y=y=>H-5-(H-10)*(y-lo)/r,f=v=>v.toFixed(1),l=P[P.length-1];
 return '<svg class="spk" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true"><path d="'+P.map((q,j)=>(j?'L':'M')+f(X(q[0]))+' '+f(Y(q[1]))).join('')+'" fill="none" stroke="'+c+'" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg><i class="spd" style="left:'+(X(l[0])/W*100).toFixed(1)+'%;top:'+(Y(l[1])/H*100).toFixed(1)+'%;background:'+c+'"></i>'}
function runSignals(p,L){const st=cSt(),Z=zones(),v=(e,k)=>mval(p,k,e.v||{}),f28=addD(TODAY,-27),A=L.filter(e=>e.d>=f28&&e.d<=TODAY),G=[];
 /* 1. 강도 나눔 */
 {let e=0,t=0,nh=0;A.forEach(r=>{const m=v(r,'min')||0,h=v(r,'hr');if(Z&&num(h))nh++;t+=m;e+=m-hardOf(st,r,Z)});
  const g={id:'mix',t:'강도 나눔',tg:'80/20',ls:'c1'};if(!t){g.s='n';g.v='–';g.d='최근 4주 기록이 쌓이면 보여요.'}
  else{const pc=Math.round(e/t*100),z2=Z?'존2('+zRange(Z,1)+')':'존2';g.pc=pc;g.s=A.length<4?'n':pc>=75?'g':pc>=60?'w':'b';g.v='쉬운 강도 '+pc+'%';g.d=A.length<4?'4주 안에 4번 달리면 판정해요.':(g.s==='g'?'쉬운 날을 잘 지키고 있어요.':g.s==='w'?'쉬운 날이 조금 빨라요. 이지런은 '+z2+'로.':'쉬운 날이 너무 빨라요. 이지런을 '+z2+'까지 늦춰요.')+(nh?(Z&&Z.rhr==null?' 안정시 심박을 넣으면 구간이 내 몸에 맞춰져요.':''):' 심박이 없어 달리기 종류로 셌어요.');
   g.viz='<div class="sgbar"><i style="width:'+pc+'%;background:'+ZC(1)+'"></i><i style="flex:1;background:'+ZC(3)+'"></i><u style="left:80%"></u></div>'}
  G.push(g)}
 /* 2. 양 늘리기: 견주는 동안(약 9주) 트레드밀 거리를 본 곳이 섞이면 거리 대신 시간으로 */
 {const mx=mixT(L.filter(e=>e.d>=addD(TODAY,-62)&&e.d<=TODAY)),u=!mx&&L.some(e=>v(e,'km')!=null)?'km':'min',sm=R=>R.reduce((a,e)=>a+(v(e,u)||0),0),a7=addD(TODAY,-6),c0=addD(TODAY,-34),W7=L.filter(e=>e.d>=a7&&e.d<=TODAY),C=L.filter(e=>e.d>=c0&&e.d<a7),ac=sm(W7),ch=Math.max(sm(C)/4,wkMax(L,u,v)*.8),small=ac<(u==='km'?10:60),fm=x=>u==='km'?fmtKm(Math.round(x*10)/10)+'km':fmtMin(Math.round(x));
  const g={id:'load',t:'양 늘리기',tg:'마일리지',ls:'c2',v:'최근 7일 '+fm(ac)};let sp=null;
  const fs=x=>mx?fmtMin(Math.round(x)):fmtKm(x)+'km';if((u==='km'||mx)&&L.length&&L[0].d<=addD(TODAY,-21))W7.forEach(e=>{const k=v(e,u);if(k==null||kindOf(st,e)==='race')return;const pr=L.filter(x=>x.d>=addD(e.d,-30)&&x.d<e.d).map(x=>v(x,u)).filter(x=>x!=null);if(pr.length<3)return;const m=Math.max(...pr),r=k/m-1;if(r>.1&&(!sp||r>sp.r))sp={r,d:e.d,k,m}});
  if(!L.length||L[0].d>c0||!ch){g.s='n';g.d='5주가 쌓이면 그 전 4주와 비교해 드려요.';if(sp){g.s=sp.r>.3?'b':'w';g.sp=sp;g.d=mdK(sp.d)+' '+fs(sp.k)+(mx?'은':'는')+' 최근 30일 가장 긴 '+fs(sp.m)+'보다 '+Math.round(sp.r*100)+'% 길었어요.'}}
  else{const r=ac/ch;g.r=r;g.s=sp&&sp.r>.3||(r>1.5&&!small)?'b':sp||r>1.3?'w':r<.8?'n':'g';
   g.d=sp?mdK(sp.d)+' '+fs(sp.k)+(mx?'은':'는')+' 최근 30일 가장 긴 '+fs(sp.m)+'보다 '+Math.round(sp.r*100)+'% 길었어요. 한 번에 10% 안쪽으로 늘려요.':'평소 주 평균 '+fm(ch)+'의 '+r.toFixed(1)+'배'+(r>1.3?'예요. 한 주에 확 늘리면 부상이 늘어요.':r<.8?' · 쉬어 가는 주예요.':' · 알맞아요.');if(mx)g.d+=' 트레드밀 거리와 워치 거리가 섞여 있어서 시간으로 비교했어요.';g.sp=sp;
   g.viz='<div class="sgg"><span style="left:40%;width:25%"></span><i style="left:'+(Math.min(2,r)/2*100).toFixed(1)+'%"></i></div><div class="sggl"><span>적게</span><span>0.8~1.3배</span><span>많이</span></div>'}
  G.push(g)}
 /* 3. 체력: 이지런 · 롱런만 (템포런 · 인터벌은 빼고 견준다) */
 {const E=L.filter(e=>!isHard(kindOf(st,e))&&e.d>=addD(TODAY,-83)&&e.d<=TODAY),hasE=E.some(e=>v(e,'eff')!=null),k=hasE?'eff':'pace',b0=addD(TODAY,-55),X0=E.filter(e=>v(e,k)!=null),PF=plPair(X0.filter(e=>e.d>=f28),X0.filter(e=>e.d>=b0&&e.d<f28)),X=PF.k?X0.filter(e=>plK(e)===PF.k):X0,A2=PF.A.map(e=>v(e,k)),B2=PF.B.map(e=>v(e,k));
  const g={id:'fit',t:'체력',tg:hasE?'같은 심박에서 가는 거리':'이지런 페이스',ls:'b1'};
  if(A2.length<2||B2.length<2){g.s='n';g.v='–';g.d=hasE?'이지런 · 롱런이 4주씩 쌓이면 같은 심박에서 얼마나 더 가는지 비교해요.':'심박을 남기면 같은 심박에서 얼마나 더 가는지 볼 수 있어요.'}
  else{const a=med2(A2),b=med2(B2),pc=hasE?(a/b-1)*100:(b/a-1)*100,r=Math.round(pc);g.pc=pc;g.s=pc>=2?'g':pc<=-3?'w':'n';
   g.v=hasE?(Math.abs(r)<1?'그대로':'같은 심박에서 '+Math.abs(r)+'% '+(r>0?'더':'덜')+' 멀리'):(Math.abs(r)<1?'그대로':'1km에 '+secS(Math.abs(a-b)*60)+' '+(r>0?'빨라짐':'느려짐'));
   g.d=(g.s==='g'?'이지런 · 롱런 기준, 그 전 4주보다 좋아졌어요. 체력이 늘고 있어요.':g.s==='w'?'그 전 4주보다 조금 줄었어요. 피로 · 더위 · 잠을 살펴요.':'그 전 4주와 비슷해요. 꾸준히 쌓으면 천천히 올라요.')+(PF.pl?' '+PF.pl+' 기록끼리 비교했어요.':'')+(hasE?'':' 심박을 남기면 더 정확해요.');
   const wk=[];for(let i=11;i>=0;i--){const s0=addD(wkStart(TODAY),-7*i),s1=addD(s0,6);wk.push(med2(X.filter(e=>e.d>=s0&&e.d<=s1).map(e=>hasE?v(e,k):-v(e,k))))}g.viz='<div class="sgsp">'+sparkSVG(wk,g.s==='w'?'var(--sgw)':g.s==='g'?'var(--sgg)':'var(--sub)')+'</div>'}
  G.push(g)}
 return G}
/* 한 줄 판정과 할 일: 고칠 것 → 살펴볼 것 → 좋은 소식 순 */
function runVerdict(G,p,L){const[mx,ld,ft]=G,Z=zones(),A=L.filter(e=>e.d>=addD(TODAY,-27));
 if(!A.length)return{s:'n',h:'최근 4주 기록이 없어요',a:'오늘 하나 남기면 여기서부터 다시 봐 드려요.'};
 if(A.some(e=>{const g=S.coach.log[e.d];return e.d>=addD(TODAY,-6)&&g&&g.k==='race'}))return{s:'n',h:'대회 뒤 회복하는 주예요',a:'며칠은 쉬거나 아주 편하게. 다시 늘릴 땐 평소 양부터.'};
 if(ld.s==='b')return{s:'b',h:'이번 주는 양을 줄여요',a:'다음 며칠은 이지런을 짧게 하거나 쉬어요.'};
 if(mx.s==='b')return{s:'b',h:'쉬운 날을 더 천천히 뛰어요',a:'이지런 심박을 '+(Z?Z.b[2]-1+' 아래로':'존2로')+' 지키면 80/20이 맞춰져요.'};
 if(ld.s==='w')return{s:'w',h:'늘리는 속도를 조금 늦춰요',a:'롱런은 최근 30일 가장 긴 거리의 10% 안쪽으로.'};
 if(mx.s==='w')return{s:'w',h:'쉬운 날이 조금 빨라요',a:'이지런 심박을 '+(Z?Z.b[2]-1+' 아래로':'존2로')+' 지켜요.'};
 if(ft.s==='w')return{s:'w',h:'조금 지쳐 보여요',a:'잠과 회복을 챙기고, 더운 날은 페이스를 늦춰요.'};
 {const ev=earlyV(L,A,true);if(ev)return ev}
 if(ld.s==='n'&&ld.r!=null)return{s:'n',h:'쉬어 가는 주예요',a:'다시 늘릴 땐 천천히, 그 전 4주 평균부터.'};
 return{s:'g',h:'잘 쌓고 있어요',a:ft.s==='g'?ft.v+' 가요. 체력이 늘고 있어요.':'지금처럼 이지런을 쌓고, 늘릴 땐 천천히.'}}
function sigHTML(g){return '<div class="sg s-'+g.s+'"><div class="sgt"><i></i><b>'+esc(g.t)+'</b><span>'+esc(g.tg||'')+'</span>'+(g.ls?QB(g.ls,esc(g.t)+' 수업 보기'):'')+'</div><p class="sgv">'+esc(g.v||'–')+'</p>'+(g.viz||'')+'<p class="sgd">'+esc(g.d||'')+'</p></div>'}
/* 종목 카드(12.2): 한마디와 실력의 선. 신호는 살펴볼 것만 여기 나오고, 다 괜찮으면 '자세히'에만 있다 */
const sigsHTML=G=>'<div class="sgs">'+G.map(sigHTML).join('')+'</div>';
function glanceHTML(p,L,G,V,nb){const W=G.filter(g=>g.s==='w'||g.s==='b');return '<div class="gl"><div class="glh s-'+V.s+'"><small>최근 4주</small><b>'+esc(V.h)+'</b><p>'+esc(V.a)+'</p></div>'+growTp(p)+(W.length?sigsHTML(W):'')+(nb&&nb.length?'<p class="glnb">새 최고 · '+esc(nb[0])+(nb.length>1?' 외 '+(nb.length-1)+'개':'')+'</p>':'')+'</div>'}
/* 다른 종목: 꾸준함 · 진도 두 가지 */
function keyK(p){const m=smode(p);if(m==='kr')return 'e1rm';if(m==='r')return 'reps';if(m==='s')return 'sec';return statKeys(p).find(k=>k!=='n'&&mdef(p,k).b!==0)||null}
function tpSignals(p,L){const f28=addD(TODAY,-27),b0=addD(TODAY,-55),A=L.filter(e=>e.d>=f28&&e.d<=TODAY),B=L.filter(e=>e.d>=b0&&e.d<f28),G=[];
 {const wk=[];for(let i=11;i>=0;i--){const s0=addD(wkStart(TODAY),-7*i),s1=addD(s0,6);wk.push(L.filter(e=>e.d>=s0&&e.d<=s1).length)}const mx=Math.max(1,...wk);
  const cv=covWin(L,b0),fB=cv>=.75,nB=fB?B.length/cv:0,g={id:'n',t:'꾸준함',tg:'주마다 몇 번',v:'주 '+(Math.round(A.length/wkSince(L,f28)*10)/10)+'번'};g.s=!fB?'n':A.length>=nB-1e-9?'g':A.length>=nB*.7?'n':'w';g.d=fB?'그 전 4주는 주 '+(Math.round(nB/4*10)/10)+'번이었어요.':'그 전 4주가 다 쌓이면 비교해요.';
  g.viz='<div class="sgwk">'+wk.map((n,i)=>'<i style="height:'+(n?Math.max(18,n/mx*100):6)+'%;opacity:'+(n?i===11?1:.55:.25)+'"></i>').join('')+'</div>';G.push(g)}
 {const k=keyK(p);if(k){const d=mdef(p,k),ag=R=>{const ys=R.map(e=>mval(p,k,e.v||{})).filter(y=>y!=null);return ys.length?(d.agg==='max'?Math.max(...ys):avg(ys)):null},a=ag(A),b=ag(B);
  const g={id:'k',t:'진도',tg:(d.agg==='max'?'최고 ':'평균 ')+shortN(p,k)};
  if(a==null){g.s='n';g.v='–';g.d='최근 4주 기록이 쌓이면 보여요.'}else{g.v=fv(p,k,a);if(b==null){g.s='n';g.d='4주가 더 쌓이면 그 전 4주와 비교해요.'}else{const pc=(a/b-1)*100*(d.b>0?1:-1),r=Math.round(Math.abs((a/b-1)*100));g.s=pc>=1?'g':pc<=-5?'w':'n';g.d='그 전 4주 '+fv(p,k,b)+(r<1?' · 비슷해요.':' → '+r+'% '+UPW(k,a-b,d.agg).replace(/요$/,'요.'))}
   g.viz='<div class="sgsp">'+sparkSVG(L.slice(-16).map(e=>mval(p,k,e.v||{})).map(y=>y==null?null:d.b<0?-y:y),g.s==='w'?'var(--sgw)':g.s==='g'?'var(--sgg)':'var(--sub)')+'</div>'}
  G.push(g)}}
 return G}
function tpVerdict(G,R,L){const w=G.find(g=>g.s==='w');if(!R.A.length)return{s:'n',h:'최근 4주 기록이 없어요',a:'오늘 하나 남기면 여기서부터 다시 봐 드려요.'};if(!w&&L){const ev=earlyV(L,R.A);if(ev)return ev}
 const[h0,...r]=R.hd.split('. ');return{s:w?'w':G.some(g=>g.s==='g')?'g':'n',h:w?(w.id==='n'?'횟수가 줄었어요':'조금 내려왔어요'):G.every(g=>g.s!=='g')?'꾸준히 하고 있어요':'잘 늘고 있어요',a:R.hd}}
/* 주간 합계 그래프: 최근 4주(+ 그 전 4주까지) */
function wkChartHTML(p,L){const md=smode(p),run=isRun(p),w=wkStart(TODAY),k=run?(L.some(e=>mval(p,'km',e.v||{})!=null)&&!mixT(L.filter(e=>e.d>=addD(w,-49)&&e.d<=TODAY))?'km':'min'):md?{kr:'vol',r:'tr',s:'ts'}[md]:(statKeys(p).find(x=>x!=='n'&&mdef(p,x).agg==='sum')||'n'),C=L.filter(e=>e.d>=w&&e.d<=TODAY);
 const B=tpBars(p,k,seriesL(p,k,'w',8,L),{per:'w',d0:L.length?L[0].d:TODAY,av:1});if(!B)return '';const d=mdef(p,k),tot=C.reduce((a,e)=>a+(mval(p,k,e.v||{})||0),0);
 return '<div class="chart wkc2"><div class="hd2"><b>주간 '+esc(k==='km'?'거리':k==='min'?'시간':shortN(p,k))+' <span>· '+B.n+'주</span></b><span>이번 주 '+C.length+'번'+(k!=='n'?' · '+esc(k==='min'?fmtMin(tot):fv(p,k,tot)):'')+'</span></div>'+B.sv+'</div>'}
function moreHTML(body){return '<div class="ql"><button class="xrow dtx'+(DETX?' on':'')+'" id="dtx" aria-expanded="'+DETX+'"><span class="m"><b>자세한 숫자와 그래프</b><small>'+(DETX?'접기':'신호 · 주간 그래프 · 4주 비교 · 최고 기록')+'</small></span>'+CHEV+'</button></div>'+(DETX?'<div class="dtb">'+body+'</div>':'')}
/* 종목 화면 위 탭: 통계 · 수업(설정에서 켰을 때만). 하나뿐이면 탭을 그리지 않는다 */
function pTabs(lb){if(!lsOn()){RTAB='s';return ''}if(RTAB!=='l')RTAB='s';return '<div class="seg pseg" role="group" aria-label="'+lb+'">'+[['s','통계'],['l','수업']].map(o=>'<button data-rtab="'+o[0]+'" class="'+(RTAB===o[0]?'on':'')+'" aria-pressed="'+(RTAB===o[0])+'">'+o[1]+'</button>').join('')+'</div>'}
const lastTalk=p=>{const L=xlOf(p.id);return L.length?talkHTML(p,L[L.length-1]):''};
function runPage(p){const A=xlOf(p.id);let h=pTabs('러닝 보기');
 if(RTAB==='l')return h+learnHTML();
 const two=bothPl(A);if(!two)RPL='a';const L=RPL!=='a'?A.filter(e=>(isT(e)?'t':'o')===RPL):A;
 h+=lastTalk(p)+'<button class="btn" data-open="xr:'+esc(p.id)+'|new">+ 기록 남기기</button>';
 if(two)h+='<div class="seg" role="group" aria-label="장소">'+[['a','전체'],['o','야외'],['t','트레드밀']].map(o=>'<button data-rpl="'+o[0]+'" class="'+(RPL===o[0]?'on':'')+'" aria-pressed="'+(RPL===o[0])+'">'+o[1]+'</button>').join('')+'</div>'+(RPL==='a'?'<p class="fine">야외와 트레드밀은 재는 방식이 달라 값이 조금 달라요. 나눠 보면 더 정확해요.</p>':'');
 if(!L.length)h+='<p class="empty">'+(A.length?'이 장소의 기록이 없어요.':'아직 기록이 없어요. 쌓이면 브리핑과 나아진 정도, 변화, 최고 기록이 보여요.')+'</p>';
 else{const G=runSignals(p,L),R=brief(p,L);h+=glanceHTML(p,L,G,runVerdict(G,p,L),R.nb)+moreHTML(sigsHTML(G)+wkChartHTML(p,L)+lastHTML(p,L,['km','min','pace','hr','cad','eff'])+briefHTML(p,L,1)+improveHTML(p,L)+flowHTML(p,L,statKeys(p))+bestHTML(p,L,['km','pace','eff','cad'])+cZoneHTML())+tableHTML(p,L,['km','pace','hr','cad'])}
 return h+'<div class="tfoot"><button class="lk" data-open="tpe:'+esc(p.id)+'">이름 · 색 · 그림 고치기</button></div>'}
function tpPage(p){const L=xlOf(p.id),ks=statKeys(p),k1=ks.filter(k=>k!=='n'),tk=tileKeys(p),t=trk(p),tb=t==='str'||t==='end';
 let h=tb?pTabs('종목 보기'):'';
 if(tb&&RTAB==='l')return h+tLearnTab(p);
 h+=lastTalk(p)+'<button class="btn" data-open="xr:'+esc(p.id)+'|new">+ 기록 남기기</button>';
 if(!L.length)h+='<p class="empty">아직 기록이 없어요. 쌓이면 브리핑과 변화, 최고 기록이 보여요.</p>';
 else if(onlyMin(p))h+=briefHTML(p,L)+lastHTML(p,L,tk)+wkChartHTML(p,L)+moreHTML(flowHTML(p,L,ks)+bestHTML(p,L,k1))+tableHTML(p,L,k1);
 else{const R=brief(p,L),G=t==='str'?strSignals(p,L):t==='end'?endSignals(p,L):tpSignals(p,L);h+=glanceHTML(p,L,G,t==='str'?strVerdict(G,R,p):t==='end'?endVerdict(G,L):tpVerdict(G,R,L),R.nb)+moreHTML(sigsHTML(G)+wkChartHTML(p,L)+lastHTML(p,L,tk)+briefHTML(p,L,1)+flowHTML(p,L,ks)+bestHTML(p,L,k1)+(smode(p)==='kr'?repPRHTML(p,L):''))+tableHTML(p,L,k1)}
 return h+'<div class="tfoot"><button class="lk" data-open="tpe:'+esc(p.id)+'">이름 · 색 · 그림 고치기</button><button class="lk del" id="tpdel" data-id="'+esc(p.id)+'">종목 지우기</button></div>'}
/* 기록 한 건: 남기기 · 고치기 (달력에서 고른 날로도) */
/* 트레드밀에서는 거리 칸의 이름이 곧 거리를 본 곳이다. 누르면 트레드밀 ↔ 워치. 야외에서는 그냥 '거리' */
const SWP='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.5h15M15 4.5l4 4M20 15.5H5M9 19.5l-4-4"/></svg>';
function dmLb(){const f=$('#xrf'),b=$('#xrdm');if(!f||!b)return;const t=!!$('#xrf [data-xpl="t"].on'),m=f.dataset.dm==='1';b.hidden=!t;b.previousElementSibling.hidden=t;b.firstChild.nodeValue=(m?'트레드밀':'워치')+' 거리';b.setAttribute('aria-label','거리를 본 곳 · '+(m?'트레드밀 화면':'워치')+'. 누르면 '+(m?'워치로':'트레드밀 화면으로')+' 바뀌어요')}
function xrSheet(arg){const[pid,rid,dt,sg]=arg.split('|'),p=tpOf(pid);if(!p)return null;ODD=null;ODDOK.clear();const nw=rid==='new',e=nw?{d:isDate(dt)&&dt<=TODAY?dt:TODAY,v:{},memo:''}:(S.xl[pid]||[]).find(x=>x.id===rid);if(!e)return null;const md=smode(p),ins=inMet(p).filter(k=>k!=='min'&&!(md&&['kg','reps','sets','sec'].includes(k))),v=e.v||{},mn=num(v.min)?+v.min:null,sc=secT(p),run=isRun(p),tot=mn!=null?Math.round(mn*60):null,pl=nw?(()=>{const L=xlOf(p.id);return isT(L[L.length-1])?'t':'o'})():isT(e)?'t':'o',dm=nw||!isT(e)?dmNew(xlOf(p.id)):+(e.dm===1);
 let h=hd(p.n,nw?'기록 남기기':mdK(e.d)+' 기록')+'<div class="shb" id="xrf" data-p="'+esc(p.id)+'" data-r="'+esc(nw?'new':e.id)+'"'+(run?' data-dm="'+dm+'"':'')+'><label class="fl"><span>날짜</span><input class="inp" id="xrd" type="date" max="'+TODAY+'" value="'+esc(e.d)+'"></label>';
 if(run)h+='<div class="fl"><span>장소</span><div class="seg" role="group" aria-label="장소">'+[['o','야외'],['t','트레드밀']].map(o=>'<button type="button" data-xpl="'+o[0]+'" class="'+(pl===o[0]?'on':'')+'" aria-pressed="'+(pl===o[0])+'">'+o[1]+'</button>').join('')+'</div></div>';
 if(hasMin(p))h+='<div class="fl"><span>'+(run?'시간':'운동 시간')+'</span><div class="'+(sc?'fl3':'fl2')+'"><span class="u"><input id="xrh" type="number" inputmode="numeric" min="0" step="1" value="'+(tot!=null?Math.floor(tot/3600)||'':'')+'" aria-label="시간"><span>시간</span></span><span class="u"><input id="xrmn" type="number" inputmode="numeric" min="0" step="1" value="'+(tot!=null?(sc?Math.floor(tot%3600/60):Math.round(mn%60)):'')+'" aria-label="분"><span>분</span></span>'+(sc?'<span class="u"><input id="xrs" type="number" inputmode="numeric" min="0" max="59" step="1" value="'+(tot!=null?tot%60:'')+'" aria-label="초"><span>초</span></span>':'')+'</div></div>';
 if(ins.length)h+='<div class="'+(ins.length>2?'fl3':ins.length===2?'fl2':'')+'">'+ins.map(k=>{const d=mdef(p,k),R=run&&k==='km',T=pl==='t';return '<'+(R?'div':'label')+' class="fl"><span'+(R&&T?' hidden':'')+'>'+esc(d.n)+'</span>'+(R?'<button type="button" class="dmb" id="xrdm"'+(T?'':' hidden')+' aria-label="거리를 본 곳 · '+(dm?'트레드밀 화면. 누르면 워치로':'워치. 누르면 트레드밀 화면으로')+' 바뀌어요">'+(dm?'트레드밀':'워치')+' 거리'+SWP+'</button>':'')+'<span class="u"><input data-xm="'+esc(k)+'" type="number" inputmode="decimal" step="'+(d.st||'any')+'" min="0" value="'+(num(v[k])?+v[k]:'')+'" aria-label="'+esc(d.n)+'"><span>'+esc(d.u)+'</span></span></'+(R?'div':'label')+'>'}).join('')+'</div>';
 if(md){const A=nw?[]:setsOf(p,e),pv=xlOf(p.id).filter(x=>x.id!==e.id&&(nw||x.d<=e.d)).pop();
  if(nw&&e.d===TODAY)h+='<button type="button" class="xrow xlive" data-lgo="'+esc(p.id)+'">'+PLAY+'<span class="m"><b>운동하면서 적기</b><small>세트마다 적고, 쉬는 시간을 재요</small></span>'+CHEV+'</button>';
  if(nw&&pv&&setsOf(p,pv).length)h+='<div class="xprev"><span>지난번 · '+esc(mdK(pv.d))+'</span><b>'+esc(setsText(p,pv))+'</b><button type="button" class="lk" id="xrlast">그대로 불러오기</button></div>';
  h+='<div class="fl"><span>세트</span><div class="sets" id="xrsets" data-md="'+md+'">'+(A.length?A:[{}]).map((x,i)=>setRow(md,i,x)).join('')+'</div><button type="button" class="btn ghost sadd" id="xrsadd">+ 세트 더하기</button><p class="fine ssum" id="xrsum">'+esc(setSumTxt(md,A))+'</p></div>'}
 if(!isBody(p))h+='<div class="fl"><span>체감</span><div class="feel" role="group" aria-label="체감">'+FEEL.map((n,i)=>'<button type="button" data-xfl="'+(i+1)+'" class="f'+(i+1)+(e.fl===i+1?' on':'')+'" aria-pressed="'+(e.fl===i+1)+'">'+n+'</button>').join('')+'</div></div>';
 h+='<label class="fl"><span>메모</span><textarea class="inp" id="xrm" maxlength="600" placeholder="선택">'+esc(e.memo||'')+'</textarea></label><button class="btn" id="xrsave">'+(nw?'남기기':'저장')+'</button>'+(nw?'':'<button class="btn warn" id="xrdel">기록 지우기</button>');
 return h+'</div>'}
/* 기록을 남기거나 지운 뒤: 종목 창에서 왔으면 그 창으로, 달력에서 왔으면 달력으로 */
/* 세트 입력 줄. 더하기는 바로 앞 세트를 그대로 베껴 온다 */
const SM={kr:[['kg','kg','0.5','decimal','무게'],['r','회','1','numeric','횟수']],r:[['r','회','1','numeric','횟수']],s:[['sec','초','1','numeric','버틴 시간']]};
const XSV='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>';
function setRow(md,i,x){x=x||{};return '<div class="srow"><span class="sn">'+(i+1)+'</span>'+SM[md].map(f=>'<span class="u"><input data-sk="'+f[0]+'" type="number" inputmode="'+f[3]+'" min="0" step="'+f[2]+'" value="'+(num(x[f[0]])&&+x[f[0]]>0?+x[f[0]]:'')+'" aria-label="'+(i+1)+'세트 '+f[4]+'"><span>'+f[1]+'</span></span>').join('')+'<button type="button" class="sdel" data-sdel="1" aria-label="'+(i+1)+'세트 지우기">'+XSV+'</button></div>'}
function readSets(){const g=$('#xrsets');if(!g)return null;return [...g.querySelectorAll('.srow')].map(r=>{const o={};r.querySelectorAll('[data-sk]').forEach(i=>{o[i.dataset.sk]=num(i.value)?+i.value:null});return o})}
function setSumTxt(md,A){const v=setsV(md,(A||[]).map(x=>({kg:+x.kg||0,r:+x.r||0,sec:+x.sec||0})));if(!v)return '세트마다 '+(md==='kr'?'무게와 횟수':md==='r'?'횟수':'버틴 시간')+'를 넣어요. 다르게 한 세트도 따로 적을 수 있어요.';
 return v.sets+'세트'+(md==='s'?' · 최고 '+secTxt(v.sec)+(v.sets>1?' · 모두 '+secTxt(v.ts):''):' · 총 '+v.tr+'회'+(md==='kr'?' · 볼륨 '+fmtV({m:[]},'vol',v.vv)+'kg'+(v.e1?' · 추정 1RM '+fmtKg(Math.round(v.e1*10)/10)+'kg':''):''))}
function setsRenum(){$$('#xrsets .srow').forEach((r,i)=>{r.querySelector('.sn').textContent=i+1;r.querySelectorAll('[data-sk]').forEach(x=>{x.setAttribute('aria-label',(i+1)+'세트 '+(x.dataset.sk==='kg'?'무게':x.dataset.sk==='r'?'횟수':'버틴 시간'))});r.querySelector('.sdel').setAttribute('aria-label',(i+1)+'세트 지우기')});const g=$('#xrsets');if(g)$('#xrsum').textContent=setSumTxt(g.dataset.md,readSets())}
function setsAdd(){const g=$('#xrsets');if(!g)return;const R=readSets(),n=R.length;if(n>=30){toast('세트는 30개까지예요');return}g.insertAdjacentHTML('beforeend',setRow(g.dataset.md,n,R[n-1]||{}));setsRenum();haptic();const r=g.lastElementChild;r.animate&&!RM&&r.animate([{opacity:0,transform:'translateY(-6px)'},{opacity:1,transform:'none'}],{duration:200,easing:'ease-out'});const f=r.querySelector('[data-sk="r"],[data-sk="sec"]');if(f&&!f.value)f.focus()}
function setsDel(b){const g=$('#xrsets');if(!g)return;const r=b.closest('.srow'),n=[...g.children].indexOf(r)+1;if([...r.querySelectorAll('input')].some(i=>i.value)&&!b.dataset.ok){confirmDel(n+'세트를',()=>{b.dataset.ok=1;setsDel(b)},'아직 남기지 않은 세트예요. 이 줄만 지워져요.');return}if(g.children.length<=1){r.querySelectorAll('input').forEach(i=>i.value='')}else r.remove();setsRenum();haptic()}
function setsLast(){const f=$('#xrf'),p=tpOf(f.dataset.p),g=$('#xrsets');if(!p||!g)return;const pv=xlOf(p.id).pop();if(!pv)return;g.innerHTML=setsOf(p,pv).map((x,i)=>setRow(g.dataset.md,i,x)).join('');setsRenum();haptic();toast('지난번 세트를 불러왔어요')}
function xrDone(){const below=SHEET[SHEET.length-2]||'';if(SHEET.length>1&&!/^(wkp|add):/.test(below)){backSheet();refreshSheet()}else closeSheet()}
function xrSave(force){const f=$('#xrf'),pid=f.dataset.p,rid=f.dataset.r,p=tpOf(pid);if(!p)return;const d=$('#xrd').value,v={},memo=$('#xrm').value.trim();
 if(!isDate(d)||d>TODAY){toast('날짜를 오늘까지로 골라 주세요');return}
 if($('#xrh')){const hh=+($('#xrh').value||0),mm=+($('#xrmn').value||0),ss=$('#xrs')?+($('#xrs').value||0):0;if(hh<0||mm<0||ss<0||!isFinite(hh)||!isFinite(mm)||!isFinite(ss)){toast('시간을 다시 넣어 주세요');return}const m=$('#xrs')?Math.round(hh*3600+mm*60+ss)/60:Math.round(hh*60+mm);if(m>0)v.min=m}
 $$('#xrf [data-xm]').forEach(i=>{if(num(i.value)&&+i.value>=0){const k=i.dataset.xm;v[k]=mdef(p,k).st==='1'?Math.round(+i.value):+i.value}});
 const md=smode(p);let SS=null;if(md){const R=readSets()||[];for(let i=0;i<R.length;i++){const x=R[i],got=md==='s'?x.sec:x.r;if(md==='kr'&&got>0&&!(x.kg>0)){toast((i+1)+'세트 무게를 넣어 주세요');return}if(md!=='s'&&x.r!=null&&x.r%1){toast((i+1)+'세트 횟수는 정수로 넣어 주세요');return}}
  SS=R.filter(x=>(md==='s'?x.sec:x.r)>0).map(x=>md==='kr'?{kg:+x.kg,r:+x.r}:md==='r'?{r:+x.r}:{sec:+x.sec});const sv=setsV(md,SS);if(!sv){toast(md==='s'?'버틴 시간을 한 세트 이상 넣어 주세요':'횟수를 한 세트 이상 넣어 주세요');return}Object.assign(v,sv)}
 if(!Object.keys(v).length){toast(onlyMin(p)?'운동 시간을 넣어 주세요':'수치를 하나 이상 넣어 주세요');return}
 /* 오타 막기: 말이 안 되는 빠르기 · 거리 · 무게면 한 번 묻는다 */
 if(!force){const km=num(v.km)?+v.km:num(v.m)?v.m/1000:null,mn=num(v.min)?+v.min:null,pc=km&&mn?mn/km:null,W=SS&&SS.length&&md==='kr'?Math.max(...SS.map(x=>x.kg)):null,R=SS&&SS.length&&md!=='s'?Math.max(...SS.map(x=>x.r)):null;let why='';
  if(pc!=null&&(isRun(p)||p.k==='walk'||p.k==='hike')&&(pc<2.5||pc>30))why='1km에 '+fmtMS(pc)+'예요.';else if(km!=null&&km>(p.k==='bike'?300:p.k==='swim'?15:80))why=fmtKm(km)+'km예요.';else if(W!=null&&W>300)why=W+'kg예요.';else if(R!=null&&R>150)why='한 세트 '+R+'회예요.';
  if(why){modal('이 기록이 맞나요?',why+' 거리 · 시간 · 무게에 오타가 없는지 한 번 봐 주세요.',[{t:'맞아요, 남기기',fn:()=>xrSave(true)},{t:'다시 볼게요',cls:'ghost'}]);return}}
 const plB=$('#xrf [data-xpl].on'),flB=$('#xrf [data-xfl].on'),ex={};if(isRun(p))ex.pl=plB&&plB.dataset.xpl==='t'?'t':undefined;ex.fl=flB?+flB.dataset.xfl:undefined;let nid=rid;
 commit(s=>{const L=s.xl[pid]=s.xl[pid]||[];let e;if(rid==='new'){e={id:uid('v'),d,v,memo,at:new Date().toISOString()};L.push(e)}else{e=L.find(x=>x.id===rid);if(e){e.v=v;Object.assign(e,{d,memo})}}if(!e)return;nid=e.id;if(isRun(p)){if(ex.pl){e.pl='t';/* 거리를 본 곳: 모르던 기록은 손대지 않으면 모르는 채로 둔다 */if(!(v.km>0))delete e.dm;else if(f.dataset.dm==='1')e.dm=1;else if(rid==='new'||e.dm===1)e.dm=0}else{delete e.pl;delete e.dm}}if(ex.fl)e.fl=ex.fl;else delete e.fl;if(SS&&SS.length)e.s=SS;else delete e.s});
 const ne=(S.xl[pid]||[]).find(x=>x.id===nid);haptic();if(rid==='new'&&ne)talkToast(p,ne);else{petShow(icOf(p),petCss(p.c),'ok');toast('저장했어요')}xrDone()}
/* 달력에서 고른 날에 운동 더하기: 종목 고르기 */
function wkpSheet(d){if(!isDate(d))return null;return hd(mdK(d)+' '+WDF[pd(d).getDay()],'이 날 운동')+'<div class="shb">'+(S.tp.length?'<p class="fine">어떤 운동을 했나요?</p><div class="ql">'+tpSorted().map(p=>'<button class="xrow" data-open="xr:'+esc(p.id)+'|new|'+d+'" data-push="1">'+tic(p,'sm')+'<span class="m"><b>'+esc(p.n)+'</b></span>'+CHEV+'</button>').join('')+'</div>':'<p class="fine">담은 종목이 없어요. 운동 탭에서 종목을 먼저 담아요.</p><button class="btn" data-gorec="1">운동 탭으로</button>')+'</div>'}
