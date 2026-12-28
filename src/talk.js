/* ───── 해설가 ─────
   날마다 할 일을 정해 주지 않는다. 기록이 남은 뒤에만, 그 기록과 지난 기록만 보고 중계하듯 한마디 한다.
   순서: 큰 소식(첫 기록 · 신기록) → 흐름(이번 주 몇 번째 · 몇 주째) → 비교(지난번 · 최근 4번 평균) → 주의(다칠 위험이 보일 때만) → 팁.
   말할 때는 근거 숫자를 같이 쓴다. 고른 시간 · 순서 · 종목을 고치려 들지 않는다. 몸무게 같은 몸 기록은 좋다 나쁘다 하지 않는다. 앞날은 점치지 않는다.
   돌려주는 것: {h: 한 줄 제목, L: 근거 · 팁 0~2줄, w: 주의 한 줄(있을 때만), mood: good · ok · warn} */
const tkm=x=>fmtKm(Math.round(x*100)/100);
const tsec=s=>{s=Math.round(s);return s<60?s+'초':Math.floor(s/60)+'분'+(s%60?' '+s%60+'초':'')};
/* 그 기록이 그 주의 몇 번째인지(n) · 거꾸로 몇 주째 이어졌는지(k: 그 종목을 한 번이라도 한 주) */
function talkFlow(L,e){const w=wkStart(e.d),n=L.filter(x=>x.d>=w&&(x.d<e.d||(x.d===e.d&&(x.at||'')<=(e.at||'')))).length;let k=0;for(let i=0;i<104;i++){const a=addD(w,-7*i),b=addD(a,6);if(L.some(x=>x.d>=a&&x.d<=b&&x.d<=e.d))k++;else break}return{n,k}}
/* 같은 말만 되풀이하지 않게: 기록마다 정해진 하나를 고른다(같은 기록은 늘 같은 말) */
const tpick=(A,e)=>{let h=0;const s=String(e.id||e.d);for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return A[h%A.length]};
/* 그 최고를 처음 세운 날 */
const heldAt=(P,f,b)=>{const x=P.find(y=>{const z=f(y);return z!=null&&Math.abs(z-b)<1e-6});return x?x.d:''};
const kRun=F=>F.k>=3?F.k+'주째 이어지고 있어요.':'';
function fin(o){if(o.w&&o.mood!=='good')o.mood='warn';o.L=o.L.filter(Boolean);if(o.L.length>2)o.L=[o.L[0],o.L[o.L.length-1]];return o}
function talkOf(p,e){if(!p||!e)return null;const L=xlOf(p.id),i0=L.indexOf(e),i=i0>=0?i0:L.findIndex(x=>x.id===e.id),P=i>=0?L.slice(0,i):L.filter(x=>x.d<e.d),v=(x,k)=>mval(p,k,x.v||{}),o={h:'',L:[],w:'',mood:'ok'},F=talkFlow(L,e);
 if(isBody(p)){const k=p.m[0],x=v(e,k);if(x==null)return null;const R=P.filter(y=>y.d>=addD(e.d,-27)).map(y=>v(y,k)).filter(z=>z!=null);o.h=p.n+' '+fv(p,k,x)+' 남겼어요';if(R.length>=2)o.L.push('최근 4주 평균 '+fv(p,k,avg(R))+'.');return o}
 if(e.fl>=6)o.w="'아주 힘듦'으로 남겼어요. 내일은 쉬거나 아주 가볍게 가요.";
 const md=smode(p);if(isRun(p))return talkRun(p,e,P,v,o,F);if(md)return talkStr(p,e,P,o,md);return talkEnd(p,e,P,v,o,F)}
function talkRun(p,e,P,v,o,F){const km=v(e,'km'),mn=v(e,'min'),pc=v(e,'pace'),fp=x=>fmtV(p,'pace',x);
 const what=[km!=null?tkm(km)+'km':'',mn!=null?tsec(mn*60):''].filter(Boolean).join(' · ')||'달리기';
 if(!P.length){o.h='첫 달리기 기록!';o.mood='good';o.L.push(what+(pc!=null&&km>=.5?' · 1km '+fp(pc):'')+'. 다음 기록부터 지난번과 비교해 볼게요.');return talkWarnRun(p,e,P,v,o)}
 const PK=P.map(x=>v(x,'km')).filter(x=>x!=null),pk=PK.length?Math.max(...PK):null,PP=P.filter(x=>plK(x)===plK(e)&&v(x,'pace')!=null&&(v(x,'km')||0)>=Math.max(1,(km||0)*.5)).map(x=>v(x,'pace')),pp=PP.length?Math.min(...PP):null;
 const R4=P.slice(-4),st=cSt(),ez=x=>['easy','long'].includes(kindOf(st,x)),ef=ez(e)?v(e,'eff'):null,E=P.filter(x=>ez(x)&&plK(x)===plK(e)).slice(-4).map(x=>v(x,'eff')).filter(x=>x!=null),kd=kindOf(st,e),SK=P.filter(x=>kindOf(st,x)===kd),pn=plN(e,P.concat([e])),/* 워치 거리로 적다가 트레드밀 화면의 거리로 적은 첫 기록: 아직 견줄 것이 없다(거리 신기록은 재는 법의 차이를 넘을 때만) */n1=km!=null&&plK(e)==='m'&&P.some(x=>plK(x)==='t')&&!P.some(x=>plK(x)==='m');
 if(km!=null&&pk!=null&&PK.length>=2&&km>(n1?pk*1.25:pk+.05)){o.h=tkm(km)+'km, 가장 먼 거리 신기록!';o.mood='good';o.pb=heldAt(P,x=>v(x,'km'),pk);o.L.push('지금까지 가장 길었던 '+tkm(pk)+'km보다 '+tkm(km-pk)+'km 더 갔어요.')}
 else if(pc!=null&&pp!=null&&PP.length>=2&&(km||0)>=1&&pc<pp-1/60){o.h='1km '+fp(pc)+', 가장 빠른 페이스!';o.mood='good';o.pb=heldAt(P,x=>plK(x)===plK(e)&&(v(x,'km')||0)>=Math.max(1,(km||0)*.5)?v(x,'pace'):null,pp);o.L.push('지금까지 '+(!isT(e)?'':/거리/.test(pn)?plW(plK(e),1)+'로 ':'트레드밀에서 ')+'가장 빨랐던 '+fp(pp)+'보다 '+secS((pp-pc)*60)+' 빨라요.')}
 else if(ef!=null&&E.length>=3&&ef>=avg(E)*1.05){o.h='같은 심박으로 더 멀리!';o.mood='good';o.L.push('심박 한 번에 '+ef.toFixed(2)+'m 갔어요. 최근 '+E.length+'번 평균 '+avg(E).toFixed(2)+'m보다 '+Math.round((ef/avg(E)-1)*100)+'% 늘었어요.')}
 else{/* 이지런은 이지런끼리, 템포런은 템포런끼리. 페이스는 장소까지 같은 것끼리 */const K=SK.filter(x=>sameD(x,e)).slice(-4).map(x=>v(x,'km')).filter(x=>x!=null),Q=SK.filter(x=>plK(x)===plK(e)).slice(-4).map(x=>v(x,'pace')).filter(x=>x!=null);let c=n1?'트레드밀 거리로 적은 첫 기록이에요. 이제 트레드밀 거리끼리 비교해요.':'';
  if(!c&&km!=null&&K.length>=2){const a=avg(K),r=km/a-1;if(Math.abs(r)>=.15)c='최근 '+KN[kd]+' '+K.length+'번 평균('+tkm(a)+'km)보다 '+(r>0?'길게':'짧게')+' 달렸어요.'}
  if(!c&&pc!=null&&Q.length>=2){const a=avg(Q),d=Math.round((a-pc)*60);if(Math.abs(d)>=10)c='최근 '+pn+KN[kd]+' '+Q.length+'번 평균보다 1km에 '+secS(Math.abs(d))+' '+(d>0?'빨랐어요.':'느렸어요.')}
  if(F.n>=2){o.h=tpick(['이번 주 '+F.n+'번째 달리기!','이번 주 벌써 '+F.n+'번째!',F.n+'번째 출발, 이번 주도 이어 가요!'],e);o.L.push(what+'.'+(c?' '+c:''),kRun(F))}else{o.h=tpick([what+' 완주!',what+', 오늘도 달렸어요!',what+' 달리기 끝!'],e);o.L.push(c,kRun(F))}}
 return talkWarnRun(p,e,P,v,o)}
/* 달리기 주의: 편해야 할 빠르기에 심박이 높음 · 최근 7일이 평소 한 주의 1.5배를 넘음(5주 넘게 쌓였을 때만) */
function talkWarnRun(p,e,P,v,o){if(o.w)return fin(o);{/* 트레드밀 거리를 본 곳이 섞인 동안에는 거리 대신 시간으로 */const R=P.filter(x=>x.d>=addD(e.d,-30)),mx=mixT(R.concat([e])),u=mx?'min':'km',z=v(e,u),M=R.map(x=>v(x,u)).filter(x=>x!=null),l30=M.length>=2?Math.max(...M):null;
  if(z!=null&&z>=(mx?20:3)&&l30&&z>l30*1.1+(mx?.5:.05)){o.w='최근 30일 가장 긴 '+(mx?fmtMin(l30):tkm(l30)+'km')+'보다 '+Math.round((z/l30-1)*100)+'% 길었어요. '+(mx?'달리는 시간은':'긴 거리는')+' 한 번에 10% 안쪽으로 늘려야 다치지 않아요.';return fin(o)}}const Z=zones(),hr=v(e,'hr'),km=v(e,'km'),K=P.filter(x=>sameD(x,e)).slice(-6).map(x=>v(x,'km')).filter(x=>x!=null),ty=K.length>=3?med(K):null;
 if(Z&&hr!=null&&zOver(Z,hr)&&o.mood!=='good'&&!(e.fl>=5)&&(km==null||ty==null||km<=ty*1.3)){o.w='평균 심박 '+Math.round(hr)+', 편한 빠르기 위쪽('+(Z.b[2]-1)+')을 넘었어요. 편하게 뛰려던 날이면 조금 늦춰도 돼요.';return fin(o)}
 const A=P.concat([e]);if(A[0].d<=addD(e.d,-35)){const by=mixT(A.filter(x=>x.d>=addD(e.d,-62)))?'min':'km',fs=x=>by==='min'?fmtMin(x):tkm(x)+'km',sum=(a,b)=>A.filter(x=>x.d>=a&&x.d<=b).reduce((t,x)=>t+(v(x,by)||0),0),s7=sum(addD(e.d,-6),e.d),b4=sum(addD(e.d,-34),addD(e.d,-7))/4;let mx=0;for(let k=1;k<=8;k++){const a=addD(e.d,-6-7*k);mx=Math.max(mx,sum(a,addD(a,6)))}const base=Math.max(b4,mx*.8);
  if(base>0&&s7>base*1.5)o.w='최근 7일 '+fs(s7)+', 평소 한 주('+fs(base)+')의 1.5배가 넘어요. 며칠은 가볍게 가요.'}
 return fin(o)}
/* 근력: 무게와 횟수(kr) · 맨몸 횟수(r) · 버티기 시간(s) */
function talkStr(p,e,P,o,md){const A=setsOf(p,e);if(!A.length)return null;const Q=P.filter(x=>setsOf(p,x).length),first=(t)=>{o.h=p.n+' 첫 기록!';o.mood='good';o.L.push(setsText(p,e)+'. 다음부터 '+t+' 어떻게 늘어나는지 짚어 볼게요.');return fin(o)};
 const pt=talkPart(p,e);if(pt&&!o.w)o.w=pt;
 if(md==='kr'){if(!Q.length)return first('무게와 횟수가');const W=Math.max(...A.map(x=>+x.kg||0)),RW=A.filter(x=>+x.kg===W).map(x=>+x.r||0),r=Math.max(...RW),e1=(e.v||{}).e1,vv=(e.v||{}).vv,top=x=>Math.max(0,...setsOf(p,x).map(y=>+y.kg||0));
  const pW=Math.max(...Q.map(top)),pE=Math.max(0,...Q.map(x=>(x.v||{}).e1||0)),pR=Math.max(0,...Q.map(x=>Math.max(0,...setsOf(p,x).filter(y=>+y.kg===W).map(y=>+y.r||0))));
  if(W>pW){o.h=fmtKg(W)+'kg, 가장 무거운 무게!';o.mood='good';o.pb=heldAt(Q,top,pW);o.L.push('지금까지 가장 무거웠던 '+fmtKg(pW)+'kg보다 '+fmtKg(Math.round((W-pW)*100)/100)+'kg 더 들었어요.')}
  else if(e1&&pE&&e1>pE*1.01){o.h='추정 1RM '+fmtKg(e1)+'kg, 최고 기록!';o.mood='good';o.pb=heldAt(Q,x=>(x.v||{}).e1,pE);o.L.push('이전 최고는 '+fmtKg(pE)+'kg이었어요. '+fmtKg(W)+'kg × '+r+'회로 끌어올렸어요.')}
  else if(pR&&r>pR){o.h=fmtKg(W)+'kg으로 '+r+'회, 이 무게 최다 횟수!';o.mood='good';o.L.push('이 무게의 지난 최고는 '+pR+'회였어요.')}
  else{o.h=tpick([A.length+'세트 끝!',A.length+'세트 마무리!',A.length+'세트 해냈어요!'],e);o.L.push(setsText(p,e)+'.');const lv=(Q[Q.length-1].v||{}).vv;if(vv&&lv){const d=Math.round(vv-lv);if(d>=Math.max(1,lv*.03))o.L.push('지난번보다 모두 합쳐 '+d+'kg 더 들었어요.')}}
  if(!o.w){const LL=Q.concat([e]),rr=repRange(p,LL),hi=rr[1],inc=incOf(p,W),L4=LL.slice(-4),sumAt=x=>setsOf(p,x).filter(y=>+y.kg===W).reduce((t,y)=>t+(+y.r||0),0),stall=LL.length>=5&&L4.every(x=>top(x)===W)&&sumAt(L4[3])<=sumAt(L4[0]);
   if(stall)o.L.push(fmtKg(W)+'kg에서 4번째 횟수가 그대로예요. 한 번 10% 가볍게 다지고 다시 올려도 좋아요.');
   else if(RW.every(x=>x>=hi)&&!(e.fl>=5))o.L.push('모든 세트 '+hi+'회를 채웠어요. 다음엔 '+fmtKg(Math.round((W+inc)*10)/10)+'kg에 도전해 볼 만해요.')}
  return fin(o)}
 if(md==='r'){if(!Q.length)return first('횟수가');const R=A.map(x=>+x.r||0),r=Math.max(...R),tr=R.reduce((a,b)=>a+b,0),pR=Math.max(...Q.map(x=>Math.max(0,...setsOf(p,x).map(y=>+y.r||0)))),T=HARDN[p.k]||30;
  if(r>pR){o.h='한 세트 '+r+'회, 최다 기록!';o.mood='good';o.pb=heldAt(Q,x=>Math.max(0,...setsOf(p,x).map(y=>+y.r||0)),pR);o.L.push('지난 최고는 '+pR+'회였어요.')}
  else{o.h=tpick(['모두 '+tr+'회 끝!','합쳐서 '+tr+'회!',tr+'회 채웠어요!'],e);o.L.push(setsText(p,e)+'.');const lt=setsOf(p,Q[Q.length-1]).reduce((a,y)=>a+(+y.r||0),0);if(lt&&tr>lt)o.L.push('지난번보다 '+(tr-lt)+'회 더 했어요.')}
  if(!o.w&&r>=T)o.L.push('한 세트 '+T+'회를 넘었어요. 이제 '+ro(HARDX[p.k]||'더 어려운 동작')+' 바꾸면 더 잘 늘어요.');return fin(o)}
 if(!Q.length)return first('버틴 시간이');const s=Math.max(...A.map(x=>+x.sec||0)),pS=Math.max(...Q.map(x=>Math.max(0,...setsOf(p,x).map(y=>+y.sec||0))));
 if(s>pS){o.h=tsec(s)+', 가장 오래 버텼어요!';o.mood='good';o.pb=heldAt(Q,x=>Math.max(0,...setsOf(p,x).map(y=>+y.sec||0)),pS);o.L.push('지난 최고는 '+tsec(pS)+'였어요.')}else{o.h=tpick([A.length+'세트 끝!',A.length+'세트 버텼어요!',A.length+'세트 마무리!'],e);o.L.push(setsText(p,e)+'.')}
 if(!o.w&&s>=120)o.L.push('2분을 넘었어요. 더 오래보다 한 팔이나 한 다리를 들어 어렵게 하면 더 잘 늘어요.');return fin(o)}
/* 무게를 든 같은 부위를 그 기록 전날에도 했는지 (맨몸 · 버티기는 빼고) */
function talkPart(p,e){const pt=partOf(p);if(!pt||smode(p)!=='kr')return '';const y=addD(e.d,-1),q=S.tp.find(x=>smode(x)==='kr'&&partOf(x)===pt&&xlOf(x.id).some(z=>z.d===y));return q?'전날에도 '+PARTN[pt]+' 운동('+q.n+')을 했어요. 같은 부위는 48시간쯤 쉬어야 더 잘 늘어요.':''}
/* 지구력 · 꾸준함: 거리나 시간 */
function talkEnd(p,e,P,v,o,F){const dk=['km','m','min'].find(k=>p.m.includes(k)&&v(e,k)!=null)||p.m[0],x=v(e,dk),fx=y=>fv(p,dk,y);
 if(x==null){o.h=p.n+' 남겼어요';return fin(o)}
 if(!P.length){o.h=p.n+' 첫 기록!';o.mood='good';o.L.push(fx(x)+'. 다음 기록부터 지난번과 비교해 볼게요.');return fin(o)}
 const PX=P.map(y=>v(y,dk)).filter(y=>y!=null),px=PX.length?Math.max(...PX):null;
 if(trk(p)==='end'&&px!=null&&PX.length>=2&&x>px*1.005){o.h=fx(x)+', '+(dk==='min'?'가장 오래!':'가장 멀리!');o.mood='good';o.pb=heldAt(P,y=>v(y,dk),px);o.L.push('지난 최고는 '+fx(px)+'였어요.')}
 else{o.h=F.n>=2?tpick(['이번 주 '+F.n+'번째 '+p.n+'!','이번 주 '+p.n+' '+F.n+'번째!'],e):tpick([fx(x)+' 끝!',fx(x)+', 오늘도 했어요!'],e);const R4=PX.slice(-4);if(R4.length>=2){const a=avg(R4),r=x/a-1;if(Math.abs(r)>=.15)o.L.push('최근 '+R4.length+'번 평균('+fx(a)+')보다 '+(r>0?'많이':'적게')+' 했어요.')}o.L.push(kRun(F))}
 return fin(o)}
/* 해설 카드 */
function talkHTML(p,e,opt){const T=talkOf(p,e);if(!T)return '';opt=opt||{};const tag='해설 · '+(opt.name?p.n+' · ':'')+agoK(e.d);
 const inner='<span class="m"><small>'+esc(tag)+'</small><b>'+esc(T.h)+'</b>'+T.L.map(t=>'<span class="tl">'+esc(t)+'</span>').join('')+(T.w?'<span class="tl tw">'+esc(T.w)+'</span>':'')+'</span>';
 return opt.open?'<button class="talk t-'+T.mood+'" data-tp="'+esc(p.id)+'">'+inner+CHEV+'</button>':'<div class="talk t-'+T.mood+'">'+inner+'</div>'}
/* 기록을 남긴 뒤 한마디: 아래에서 올라와 몇 초 보이고 사라진다(누르면 바로 닫힘) */
/* 시계 친구가 있으면 쪽지로 말하고, 없으면(또는 창이 아직 떠 있으면) 예전처럼 아래에서 올라오는 칸으로 */
function talkToast(p,e){if(PET.mode!=='off'&&!LIVEO&&SHEET.length<=1&&helpTalk(p,e))return;const T=talkOf(p,e);if(!T){toast(p.n+' · 남겼어요');return}const el=document.createElement('button');el.className='ttoast t-'+T.mood;el.type='button';el.setAttribute('aria-live','polite');
 el.innerHTML=petAv(T.mood==='warn'?'warn':T.mood==='good'?'cheer':'stand','h',46)+'<span class="m"><small>해설 · '+esc(p.n)+(e.d!==TODAY?' · '+esc(mdK(e.d))+' 기록':'')+'</small><b>'+esc(T.h)+'</b>'+(T.w?'<span class="tl tw">'+esc(T.w)+'</span>':T.L[0]?'<span class="tl">'+esc(T.L[0])+'</span>':'')+'</span>';
 $$('.ttoast').forEach(x=>x.remove());$('#toasts').appendChild(el);pavSync();const bye=()=>{if(el.classList.contains('out'))return;el.classList.add('out');setTimeout(()=>el.remove(),260)};el.addEventListener('click',bye);setTimeout(bye,T.w?7000:5200)}
