/* ───── 쌓이는 하늘(10.14) ─────
   "매일 쓸수록(기록할수록) '쌓이고 있구나'가 보이게".
   기록한 날마다 배경 하늘에 금빛 별 하나(산 · 지구 끝 위). 기록 = 운동 기록 · 끝낸 할 일 · 목표의 그날 평가. 하루에 여러 번이면 그날 별이 커진다(4단계).
   오늘 별은 노랑(지금), 지난 별은 흰빛. 기록하는 순간 누른 자리에서 빛이 올라가 그날의 별이 된다.
   별 자리는 날짜로만 정해져(고르게 퍼지는 수열) 늘 같은 곳에 있고, 산 가까이에 더 촘촘하다. 별이 많아질수록 하나하나는 작아져 은하수처럼 보인다 */
/* 그림 좌표 → 화면 픽셀(x' = a·x + e, y' = d·y + f): 브라우저마다 다를 수 있는 getScreenCTM 대신 그림 상자와 viewBox로 셈한다 */
function svgMap(sv){const r=sv.getBoundingClientRect(),v=(sv.getAttribute('viewBox')||'0 0 1 1').trim().split(/[\s,]+/).map(Number),p=sv.getAttribute('preserveAspectRatio')||'xMidYMid meet';
 if(p==='none'){const a=r.width/v[2],d=r.height/v[3];return{a,d,e:r.left-v[0]*a,f:r.top-v[1]*d}}
 const k=(p.includes('slice')?Math.max:Math.min)(r.width/v[2],r.height/v[3]),fx=p.includes('xMin')?0:p.includes('xMax')?1:.5,fy=p.includes('YMin')?0:p.includes('YMax')?1:.5;
 return{a:k,d:k,e:r.left+(r.width-v[2]*k)*fx-v[0]*k,f:r.top+(r.height-v[3]*k)*fy-v[1]*k}}
const frac=x=>x-Math.floor(x);
/* 날짜 → 그날 기록 수 */
function recMap(){const M=new Map(),add=(d,n)=>{if(isDate(d)&&d<=TODAY)M.set(d,(M.get(d)||0)+n)};if(!S)return M;
 for(const id in S.xl)(Array.isArray(S.xl[id])?S.xl[id]:[]).forEach(e=>{if(e)add(e.d,1)});
 (S.ck||[]).forEach(x=>{if(x&&x.done)add(String(x.done).slice(0,10),1)});
 for(const d in S.rate){const r=S.rate[d];if(r&&typeof r==='object'&&Object.keys(r).length)add(d,1)}
 return M}
/* 길이표(11.3): 꺾은선 위에서 '몇 픽셀 간 자리'를 바로 찾는다. 브라우저에 수백 번 물으면 물을 때마다 길을 처음부터 다시 재서, 화면이 열리는 순간이 그만큼 늦어진다 */
function lineAt(P){const C=[0];for(let i=1;i<P.length;i++)C.push(C[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const n=C.length-1,L=n>0?C[n]:0;
 return{L,at(s){if(n<1)return P[0]||[0,0];s=Math.max(0,Math.min(L,s));let a=0,b=n;while(b-a>1){const m=(a+b)>>1;if(C[m]<=s)a=m;else b=m}const u=C[b]>C[a]?(s-C[a])/(C[b]-C[a]):0;return[P[a][0]+(P[b][0]-P[a][0])*u,P[a][1]+(P[b][1]-P[a][1])*u]}}}
const lineOf=d=>{const v=(String(d||'').match(/-?[\d.]+/g)||[]).map(Number),P=[];for(let i=0;i+1<v.length;i+=2)P.push([v[i],v[i+1]]);return lineAt(P)};
/* 별이 놓일 자리: 산등성이(화면 픽셀, 가로 4픽셀마다) 위로 HS 픽셀까지 */
function skyGeo(){const bg=$('#bgx'),sv=bg&&bg.querySelector('.mtn'),rd=sv&&sv.querySelector('.mr');
 if(!rd||!rd.getTotalLength||document.documentElement.classList.contains('gate')||sv.clientHeight<20)return null;
 const M=svgMap(sv),B=bg.getBoundingClientRect(),Z=ridgeOf();if(!B.width)return null;const W=B.width,H=B.height,Ln=Z.mr?lineOf(Z.mr):null,L=Ln?Ln.L:0,hz=Z.hz?M.d*Z.hz+M.f-B.top:1e9,yr=new Array(Math.ceil(W/4)+1).fill(1e9);
 for(let s=0;L&&s<=L;s+=.5){const q=Ln.at(s),i=Math.round((M.a*q[0]+M.e-B.left)/4),y=M.d*q[1]+M.f-B.top;if(i>=0&&i<yr.length&&y<yr[i])yr[i]=y}
 for(let i=0;i<yr.length;i++)yr[i]=Math.min(yr[i],hz);for(let i=1;i<yr.length;i++)if(yr[i]>1e8)yr[i]=yr[i-1];for(let i=yr.length-2;i>=0;i--)if(yr[i]>1e8)yr[i]=yr[i+1];
 return{W,H,yr,hs:Math.min(H*.46,440)}}
/* 수열만 쓰면 별이 많아졌을 때 바둑판처럼 줄이 선다 → 날짜 글자로 정한 만큼 조금씩 흩는다 */
const dHash=d=>{let q=2166136261;for(let i=0;i<d.length;i++){q^=d.charCodeAt(i);q=Math.imul(q,16777619)>>>0}q^=q>>>13;return Math.imul(q,2654435761)>>>0};
function starAt(d,G){const n=dd('2026-01-01',d),q=dHash(d),u=frac(.5+n*.7548776662466927),v=frac(.5+n*.5698402909980532),x=Math.max(12,Math.min(G.W-12,12+u*(G.W-24)+((q&1023)/1023-.5)*26)),y0=G.yr[Math.max(0,Math.min(G.yr.length-1,Math.round(x/4)))];
 return[x,Math.max(16,Math.min(y0-9,y0-10-Math.pow(v,2)*G.hs+(((q>>>10)&1023)/1023-.5)*26))]}
let SKM=null,SKK='',SKFLY=0;
const skySig=M=>{let n=0;for(const v of M.values())n+=v;return M.size+'|'+n+'|'+TODAY};
function skyDraw(){const bg=$('#bgx');if(!bg)return;let el=bg.querySelector('.stars');const G=skyGeo();if(!G||!S||!S.prof){if(el)el.remove();SKM=S?recMap():null;return}
 const M=SKM=recMap(),D=[...M.keys()].sort(),n=D.length,f1=v=>v.toFixed(1);SKK=mtnKey()+'|'+skySig(M);
 if(!el){el=document.createElement('div');el.className='stars';bg.insertBefore(el,bg.querySelector('.mtn'))}
 /* 크기: 그날 기록 수(1~4) × 별이 많아질수록 조금씩 작아지는 배율 */
 const sc=Math.max(.62,Math.min(1.25,1.3-.22*Math.log10(Math.max(1,n)))),R=[],past=D.filter(d=>d!==TODAY);
 past.forEach(d=>{const c=Math.min(4,M.get(d)),[x,y]=starAt(d,G);(R[c]=R[c]||{r:(.95+.35*(c-1))*sc,p:''}).p+='M'+f1(x)+' '+f1(y)+'h.01'});
 let h='<svg width="'+f1(G.W)+'" height="'+f1(G.H)+'" viewBox="0 0 '+f1(G.W)+' '+f1(G.H)+'">';
 /* 번짐은 고르게 옅은 원 하나면 테두리처럼 보인다 → 네 겹으로 부드럽게 옅어지게. 마지막이 알맹이 */
 R.forEach((b,c)=>{if(b)[[7.6,.022],[5.6,.03],[4,.045],[2.8,.075],[2,[0,.6,.7,.8,.9][c]]].forEach(([k,o])=>h+='<path d="'+b.p+'" stroke-width="'+(b.r*k).toFixed(2)+'" stroke-opacity="'+o+'"/>')});
 h+='</svg>';
 /* 반짝임: 지난 별 가운데 많아야 아홉 개가 돌아가며(twinkle) */
 const hash=dHash;
 past.slice().sort((a,b)=>hash(a)-hash(b)).slice(0,9).forEach(d=>{const [x,y]=starAt(d,G);h+='<i class="tw" style="left:'+f1(x)+'px;top:'+f1(y)+'px"></i>'});
 if(M.has(TODAY)){const c=Math.min(4,M.get(TODAY)),[x,y]=starAt(TODAY,G),w=15+4*(c-1);h+='<i class="tds" style="left:'+f1(x)+'px;top:'+f1(y)+'px;width:'+w+'px;height:'+w+'px;margin:-'+w/2+'px 0 0 -'+w/2+'px"></i>'}
 el.innerHTML=h}
/* 반짝임은 한 번에 별 하나씩만(11.1): 1.8초 반짝이고 1~3초 쉰다. 쉬는 동안 화면엔 움직이는 것이 없어, 아이폰이 쉬지 않고 다시 그리느라 뜨거워지고 느려지지 않는다 */
let TWN=0,TWT=0;
function twinkle(){clearTimeout(TWT);TWT=setTimeout(twinkle,2900+Math.random()*2200);if(RM||document.hidden||SHEET.length||DR.on)return;const L=$$('#bgx .stars .tw'),td=$('#bgx .stars .tds'),i=TWN++;
 if(td&&i%3===2){td.animate([{opacity:.9,transform:'scale(1)'},{opacity:1,transform:'scale(1.3)'},{opacity:.9,transform:'scale(1)'}],{duration:1800,easing:'ease-in-out'});return}
 const e=L[i%Math.max(1,L.length)];if(e)e.animate([{opacity:0,transform:'scale(.5)'},{opacity:.95,transform:'scale(1)'},{opacity:0,transform:'scale(.5)'}],{duration:1800,easing:'ease-in-out'})}
setTimeout(twinkle,3200);
/* 화면이 다시 그려질 때마다: 크기 · 날짜 · 기록 수가 바뀌었을 때만 새로 */
function bgSync(){lvSync();mtnSync();if(SKFLY)return;if(SKK!==mtnKey()+'|'+(S?skySig(recMap()):''))skyDraw()}
/* 누른 자리(빛이 떠오르는 곳) */
let LTAP=[0,0,0];addEventListener('pointerup',e=>{LTAP=[e.clientX,e.clientY,Date.now()]},{capture:true,passive:true});
/* commit 뒤: 기록이 늘어난 날이 하루면 그 별로 빛이 올라간다. 여러 날(되돌리기 · 가져오기)이면 하늘만 새로 */
function skyAfter(){if(!SKM||!S||!S.prof)return;const M=recMap(),up=[];for(const [d,c] of M)if(c>(SKM.get(d)||0))up.push(d);
 if(skySig(M)===skySig(SKM)&&!up.length)return;
 const G=up.length===1&&!RM&&LTAP[2]&&Date.now()-LTAP[2]<3000?skyGeo():null;
 if(G)starRise(up[0],SKM.has(up[0]),M,G);else skyDraw()}
function starRise(d,had,M,G){let L=$('#rise');if(L)L.remove();L=document.createElement('div');L.id='rise';L.setAttribute('aria-hidden','true');L.innerHTML='<i class="mt"></i><i class="mh"></i><i class="ms"></i><i class="rp"></i><b class="rlb"></b>';document.body.appendChild(L);SKFLY=Date.now();SKM=M;
 const [tl,hd,st,rp,lb]=L.children,[x0,y0]=LTAP,[x1,y1]=starAt(d,G),mx=x1+(x1<innerWidth/2?1:-1)*Math.min(44,Math.abs(y1-y0)*.14),my=y0+(y1-y0)*.38;/* 옆으로 살짝 휘며 떠올라 별에는 아래에서 위로 닿는다 */
 const P=u=>[(1-u)*(1-u)*x0+2*(1-u)*u*mx+u*u*x1,(1-u)*(1-u)*y0+2*(1-u)*u*my+u*u*y1];let len=0;for(let i=0,a=P(0);i<24;i++){const b=P((i+1)/24);len+=Math.hypot(b[0]-a[0],b[1]-a[1]);a=b}
 const T=Math.round(Math.max(560,Math.min(980,len*1.25))),E=cbz(.35,0,.2,1),N=40,kh=[],kt=[];
 for(let i=0;i<=N;i++){const t=i/N,u=E(t),[x,y]=P(u),q=P(Math.min(1,u+.02)),r=P(Math.max(0,u-.02)),a=Math.atan2(q[1]-r[1],q[0]-r[0])*180/Math.PI,op=Math.min(1,t*6),k=Math.max(0,Math.min(1,(1-t)*7));
  kh.push({offset:t,opacity:op,transform:'translate('+(x-9).toFixed(1)+'px,'+(y-9).toFixed(1)+'px)'});kt.push({offset:t,opacity:op,transform:'translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) rotate('+a.toFixed(1)+'deg) scaleX('+k.toFixed(3)+') translate(-100%,-50%)'})}
 const o={duration:T,fill:'forwards'};tl.animate(kt,o);const go=hd.animate(kh,o);
 const land=()=>{if(!L.isConnected)return;SKFLY=0;skyDraw();const c=Math.min(4,M.get(d)||1),s=1+.12*(c-1),at='translate('+(x1-8).toFixed(1)+'px,'+(y1-8).toFixed(1)+'px)';
  hd.animate([{opacity:1,transform:kh[N].transform},{opacity:0,transform:kh[N].transform+' scale(1.6)'}],{duration:320,easing:'ease-out',fill:'forwards'});tl.style.display='none';
  st.animate([{opacity:0,transform:at+' scale(.2) rotate(0deg)'},{opacity:1,transform:at+' scale('+(1.15*s).toFixed(2)+') rotate(14deg)',offset:.32},{opacity:0,transform:at+' scale(.5) rotate(34deg)'}],{duration:760,easing:'ease-out',fill:'forwards'});
  const r0='translate('+(x1-10).toFixed(1)+'px,'+(y1-10).toFixed(1)+'px)';rp.animate([{opacity:.8,transform:r0+' scale(.4)'},{opacity:0,transform:r0+' scale(2.8)'}],{duration:700,easing:'cubic-bezier(.2,.7,.2,1)',fill:'forwards'});
  /* 이름표: 새 별이면 며칠째 기록인지, 있던 별이면 그날 몇 번째인지 */
  const n=M.size,cnt=M.get(d)||1;lb.textContent=had?(d===TODAY?'오늘':mdK(d))+' 기록 '+cnt+'개':'기록한 날 '+n+'일째';
  const w=lb.offsetWidth,hh=lb.offsetHeight,lx=Math.max(12,Math.min(innerWidth-w-12,x1-w/2)),ly=y1-20-hh<70?y1+20:y1-20-hh;
  lb.style.transform='translate('+lx.toFixed(1)+'px,'+ly.toFixed(1)+'px)';
  lb.animate([{opacity:0,transform:'translate('+lx.toFixed(1)+'px,'+(ly+5).toFixed(1)+'px)'},{opacity:1,transform:'translate('+lx.toFixed(1)+'px,'+ly.toFixed(1)+'px)',offset:.12},{opacity:1,offset:.84,transform:'translate('+lx.toFixed(1)+'px,'+ly.toFixed(1)+'px)'},{opacity:0,transform:'translate('+lx.toFixed(1)+'px,'+(ly-3).toFixed(1)+'px)'}],{duration:2100,easing:'ease',fill:'forwards'}).finished.then(()=>L.remove(),()=>{})};
 go.finished.then(land,()=>{});setTimeout(()=>{if(SKFLY){SKFLY=0;skyDraw()}if(L.isConnected)L.remove()},T+4200)}

/* ───── 화면을 열 때 한 번(10.14) ─────
   막대는 바닥에서 쌓여 오르고, 선은 왼쪽부터 그려지고, 숫자는 차오른다. 매분 다시 그려질 때는 하지 않는다 */
function cntUp(el){const tn=[...el.childNodes].find(n=>n.nodeType===3&&/\d/.test(n.nodeValue));if(!tn)return;const s=tn.nodeValue;let v,fmt,m;
 /* 자릿수를 지켜 옆 글자가 밀리지 않게: 두 자리 넘는 수는 그 자릿수의 첫 수부터(163 → 100부터), 한 자리는 0부터 */
 const lead=x=>{const k=String(Math.floor(x)).length;return k>1?Math.max(x*.35,Math.pow(10,k-1)):0};
 if(m=s.match(/^(\s*)(?:(\d+)시간 ?)?(?:(\d+)분)?(?: ?(\d+)초)?(\s*)$/)){if(!m[2]&&!m[3]&&!m[4])return;v=(+m[2]||0)*3600+(+m[3]||0)*60+(+m[4]||0);const hh=m[2]!=null,mm=m[3]!=null,ss=m[4]!=null;fmt=x=>{const t=Math.round(x),a=Math.floor(t/3600),b=Math.floor(t%3600/60),c=t%60;return m[1]+(hh?a+'시간':'')+(mm?(hh?' ':'')+(hh?String(b).padStart(m[3].length,'0'):b)+'분':'')+(ss?(hh||mm?' ':'')+(mm||hh?String(c).padStart(m[4].length,'0'):c)+'초':'')+m[5]}}
 else if((m=s.match(/^(.*?)([\d,]*\d(?:\.\d+)?)(\D*)$/))&&!/[:\d]$/.test(m[1])){const raw=m[2].replace(/,/g,''),dec=(raw.split('.')[1]||'').length,cm=m[2].includes(',');v=+raw;fmt=x=>m[1]+(cm?Math.round(x).toLocaleString('ko-KR'):x.toFixed(dec))+m[3]}
 else return;if(!(v>0))return;
 const v0=lead(v),t0=performance.now(),D=680;el.style.fontVariantNumeric='tabular-nums';el.dataset.cnt='1';
 const f=t=>{if(!tn.isConnected)return;const u=Math.min(1,Math.max(0,(t-t0)/D)),e=1-Math.pow(1-u,3);if(u<1){tn.nodeValue=fmt(v0+(v-v0)*e);requestAnimationFrame(f)}else{tn.nodeValue=s;delete el.dataset.cnt}};tn.nodeValue=fmt(v0);requestAnimationFrame(f)}
/* 같은 화면을 다시 열 때마다 되풀이하면 거슬린다 → 켠 뒤 처음 열 때와 그 화면에 새 기록이 생겼을 때만 */
const RISEN={};
function riseIn(root,key){if(RM||!root)return;if(key){const ids=key==='rec'?Object.keys(S.xl):[key.slice(3)],sig=ids.map(id=>{const L=S.xl[id]||[];return id+':'+L.length+':'+(L.length?L[L.length-1].at||L[L.length-1].id:'')}).join('|');if(RISEN[key]===sig)return;RISEN[key]=sig}
 root.querySelectorAll('svg.tpc').forEach(sv=>{if(sv.classList.contains('rise'))return;const Q=[...sv.children],B=Q.filter(e=>e.classList.contains('bar')),ln=Q.find(e=>e.classList.contains('line')),C=Q.filter(e=>e.classList.contains('pt0')||e.tagName==='circle'),cx=c=>+(c.tagName==='circle'?c:c.querySelector('circle')).getAttribute('cx');
  B.forEach((r,i)=>{r.style.setProperty('--i',i);r.classList.add('br')});
  if(ln){const P=[...ln.querySelectorAll('path')],L=P[0].getTotalLength?P[0].getTotalLength():0;if(L>1){ln.style.setProperty('--len',L);P.forEach(e=>e.style.strokeDasharray=L+' '+L);ln.classList.add('ln');P[0].addEventListener('animationend',()=>{P.forEach(e=>e.style.strokeDasharray='');ln.classList.remove('ln')},{once:true})}}
  const x0=Math.min(...C.map(cx),1e9),x1=Math.max(...C.map(cx),-1e9);C.forEach(c=>{c.style.setProperty('--d',(x1>x0?(cx(c)-x0)/(x1-x0)*.62:0).toFixed(3)+'s');c.classList.add('pt')});
  Q.filter(e=>e.tagName==='text'&&!e.classList.contains('cx')||e.classList.contains('ctg')).forEach(e=>e.classList.add('lb'));sv.classList.add('rise')});
 root.querySelectorAll('.sgbar i:first-child').forEach(i=>i.classList.add('rise'));
 root.querySelectorAll('.tpt .tpv,.lastc .tile b,.gl .sgv').forEach(cntUp)}

/* ───── 러닝 화면 트랙(10.14): 바탕의 트랙 레인을 노란 빛이 돈다(되풀이). 화면 아래 카드 뒤에서 나와 곡선을 돌아 오른쪽으로 나간다 */
let TRK='';
function trackRun(){TRK=mtnKey();const bg=$('#bgx');let fx=bg&&bg.querySelector('.tfx');const sv=bg&&bg.querySelector('.bsc');if(fx)fx.remove();
 if(!sv||!SUB||icOf(tpOf(SUB)||{})!=='run'||RM||document.documentElement.classList.contains('gate')||!bg.animate)return;
 /* 레인 = 가운데 (150,160) 둘레의 4분의 1바퀴(반지름 107) + 오른쪽으로 곧은 길 40. s0 = 화면 아래 카드 뒤에서 나오는 자리 */
 const M=svgMap(sv),B=bg.getBoundingClientRect(),P=[];for(let i=0;i<=60;i++){const a=i/60*Math.PI/2;P.push([150-107*Math.cos(a),160-107*Math.sin(a)])}P.push([190,53]);
 const Ln=lineAt(P),L=Ln.L,s0=37,xy=s=>{const q=Ln.at(s);return[M.a*q[0]+M.e-B.left,M.d*q[1]+M.f-B.top]};
 fx=document.createElement('div');fx.className='tfx';fx.setAttribute('aria-hidden','true');fx.innerHTML='<i class="mt"></i><i class="mh"></i>';sv.after(fx);
 const R=lightLoop(fx,xy,s0,L,{sp:66,min:3600,max:9000,rest:3200,E:cbz(.3,.1,.45,1)});window.TRKI={T:R.T,C:R.C,pl:R.pl,s0,L}}

/* ───── 탭 막대 유리(10.14): 뒤가 산 · 하늘뿐이면 맑게(산과 빛이 그대로 비친다), 글이나 칸이 지나가면 살짝 짙게(글자가 겹쳐도 읽히게).
   맑아질 때만 잠깐 기다려, 칸 사이 틈을 지날 때 깜빡이지 않는다 */
let NVQ=0,NVT=0;
function navLook(){NVQ=0;const n=$('#nav');if(!n||n.hidden||!document.elementsFromPoint||SHEET.length||STG)return;/* 막대가 안 보이는 동안엔 살피지 않는다 */const r=n.getBoundingClientRect();if(!r.width)return;
 const vis=e=>{if(!e.closest||!e.closest('#app')||e.closest('#bgx'))return false;for(const c of e.childNodes)if(c.nodeType===3&&c.nodeValue.trim())return true;if(e.tagName==='svg'||e.tagName==='IMG')return true;const cs=getComputedStyle(e),m=cs.backgroundColor.match(/[\d.]+/g),al=m&&m.length>3?+m[3]:cs.backgroundColor==='transparent'?0:1;return al>.04||cs.backgroundImage!=='none'||(cs.backdropFilter&&cs.backdropFilter!=='none')};
 let hit=false;for(const [u,q] of [[.07,.5],[.27,.35],[.27,.65],[.5,.35],[.5,.65],[.73,.35],[.73,.65],[.93,.5]]){for(const e of document.elementsFromPoint(r.left+r.width*u,r.top+r.height*q)){if(e===document.documentElement||e===document.body||n.contains(e))continue;if(vis(e)){hit=true;break}}if(hit)break}
 if(hit){clearTimeout(NVT);NVT=0;if(!n.classList.contains('ov'))n.classList.add('ov')}else if(n.classList.contains('ov')&&!NVT)NVT=setTimeout(()=>{NVT=0;n.classList.remove('ov')},380)}
const navSoon=()=>{if(!NVQ)NVQ=requestAnimationFrame(navLook)};
/* 넘기는 동안엔 매 장면이 아니라 0.11초에 한 번만 살핀다(살피는 일이 화면 넘김보다 무거워지지 않게) */
let NVS=0;addEventListener('scroll',()=>{if(!NVS)NVS=setTimeout(()=>{NVS=0;navLook()},110)},{passive:true,capture:true});
