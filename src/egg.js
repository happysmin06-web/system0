/* ───── 숨은 별 일곱(11.3) ─────
   앱 곳곳에 장난 일곱 개가 숨어 있다. 하나 찾을 때마다 북두칠성의 별이 하나씩 켜지고, 다 찾으면 별이 이어져 그 뒤로 늘 하늘에 떠 있다.
   북두칠성은 북극성(시계 한가운데) 둘레를 하루에 한 바퀴 돈다: 하늘에 떠 있는 또 하나의 시곗바늘이다. 자리는 실제 별의 자리 그대로.
   기록은 건드리지 않는다. 찾은 것만 이 기기에 따로 적는다(sys7-egg). 평소에 누르는 곳과 겹치지 않는 자리 · 동작에만 둔다 */
/* 이름 · 적경 · 적위 · 귀띔. 여덟째(알코르)는 미자르 바로 옆의 작은 짝별: 동물 둘을 다 만나면 켜진다 */
const EGS=[['두베',165.932,61.751,'바로 위 버전 글자를 다섯 번 눌러 보세요'],
 ['메라크',165.460,56.382,'빈 하늘을 톡톡톡 두드리면 하늘이 대답해요'],
 ['페크다',178.458,53.695,'지구도 톡톡톡 두드려 보세요. 지난 하루를 기억하고 있어요'],
 ['메그레즈',183.857,57.033,'오늘이 몇 번째 날인지는 시계 한가운데가 알아요. 톡톡톡'],
 ['알리오트',193.507,55.960,'달력의 노란 공은 가만히 있는 걸 싫어해요. 톡톡톡'],
 ['미자르',200.981,54.925,'아이콘이 될 뻔한 동물 둘이 아직 여기 살아요. 달력의 찾기에서 이름을 불러 보세요'],
 ['알카이드',206.885,49.313,'유리 방울은 마구 흔들면 어지러워해요'],['알코르',201.306,54.988,'']];
/* 잇는 차례: 손잡이 끝에서 국자를 한 바퀴 */
const EGL=[6,5,4,3,0,1,2,3];
const eggs=()=>{try{const a=JSON.parse(ls.get('sys7-egg')||'[]');return Array.isArray(a)?[...new Set(a)].filter(n=>Number.isInteger(n)&&n>=0&&n<8):[]}catch(e){return[]}},eggN=()=>eggs().filter(i=>i<7).length;
/* 찾음: 처음일 때만 적고 별을 켠다. 일곱 번째면 잠시 뒤 북두칠성이 이어진다 */
function egg(i){const L=eggs();if(L.includes(i))return false;L.push(i);ls.set('sys7-egg',JSON.stringify(L));lvDip(i);const n=eggN(),a=i===7?'짝별 알코르까지 켜졌어요':EGS[i][0]+'가 켜졌어요',b=i===7?'미자르 바로 옆이에요. 눈이 좋네요':'북두칠성 '+n+' / 7';
 /* 무대 위에서 찾았으면 무대 글로, 아니면 아래 알림으로 */
 if(STG){const s=STG;s.b.textContent=a;s.s.textContent=b;clearTimeout(s.t);s.t=setTimeout(()=>{if(stgOn(s))stageOff()},2400)}else toast(a+' · '+b);if(sTop()==='set')refreshSheet();/* 적던 글이 있는 창은 다시 그리지 않는다 */
 if(i<7&&n===7){const go=()=>{if(STG||SHEET.length||LG||DR.on){setTimeout(go,900);return}eggAll()};setTimeout(go,2600)}return true}
/* 별의 자리: 북극에서 떨어진 만큼과 방향. 하늘 그림(bg/sky.webp)과 같은 셈이라 진짜 별 위에 꼭 얹힌다 */
const egAt=i=>{const r=2*Math.tan((90-EGS[i][2])*D2R/2),a=EGS[i][1]*D2R;return[r*Math.sin(a),-r*Math.cos(a)]};
/* 하늘 밖(설정 칸 · 그림 배경)에 그릴 때: 손잡이가 왼쪽, 국자가 오른쪽에 오게 돌려 w × h 안에 꼭 차게 놓는다 */
function egFit(w,h,p){const A=EGS.map((e,i)=>egAt(i)),t=Math.atan2(A[0][1]-A[6][1],A[0][0]-A[6][0])-.16,c=Math.cos(t),s=Math.sin(t),R=A.map(([x,y])=>[x*c+y*s,y*c-x*s]),X=R.map(q=>q[0]),Y=R.map(q=>q[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y),k=Math.min((w-2*p)/(x1-x0),(h-2*p)/(y1-y0));return i=>[w/2+(R[i][0]-(x0+x1)/2)*k,h/2+(R[i][1]-(y0+y1)/2)*k]}
/* 북두칠성 그림: at = 별마다의 자리, L = 켜진 별, z = 별 크기, un = 아직 못 찾은 별도 옅게 */
function dipSVG(at,L,z,un){const P=EGS.map((e,i)=>at(i)),C=(p,r,o)=>'<circle cx="'+jN(p[0])+'" cy="'+jN(p[1])+'" r="'+jN(r*z)+'" fill-opacity="'+o+'"/>',D='M'+EGL.map(i=>jN(P[i][0])+' '+jN(P[i][1])).join('L');let g='';
 if(EGL.every(i=>L.includes(i)))g+='<path class="dl2" d="'+D+'"/><path class="dl1" d="'+D+'"/>';
 P.forEach((p,i)=>{if(i===7){if(L.includes(7)){const q=[p[0]+3.6*z,p[1]-2.6*z];g+='<g class="ds" data-s="7">'+C(q,2.4,.12)+C(q,.9,1)+'</g>'}return}
  if(L.includes(i))g+='<g class="ds" data-s="'+i+'">'+C(p,6.6,.06)+C(p,4.5,.10)+C(p,2.9,.24)+C(p,1.75,1)+'</g>';else if(un)g+='<g class="ds un">'+C(p,1.2,.42)+'</g>'});return g}
/* 하늘에 켜진 별: 시계 한가운데(북극성)를 축으로 하늘과 함께 돈다 */
function lvDip(nw){const L=eggs();if(LV.d&&!LV.d.isConnected)LV.d=null;if(!LV.on||!LV.s||!L.length){if(LV.d){LV.d.remove();LV.d=null}return}const k=LV.k,S=Math.ceil(.8*k)*2,key=[k.toFixed(2),L.join('')].join();
 if(!LV.d){LV.d=document.createElement('div');LV.d.className='uvd';LV.s.after(LV.d);LV.d.style.transform=LV.s.style.transform}
 if(LV.d.dataset.k!==key){LV.d.dataset.k=key;LV.d.style.width=LV.d.style.height=S+'px';LV.d.innerHTML='<svg width="'+S+'" height="'+S+'" viewBox="0 0 '+S+' '+S+'">'+dipSVG(i=>{const q=egAt(i);return[S/2+q[0]*k,S/2+q[1]*k]},L,1)+'</svg>'}
 LV.d.style.left=(LV.px-S/2).toFixed(1)+'px';LV.d.style.top=(LV.py-S/2).toFixed(1)+'px';
 if(nw!=null){const[x,y]=lvStar(EGS[nw][1],EGS[nw][2]);glint(x,y)}}
/* 별 하나의 지금 화면 자리 */
function lvStar(ra,de){const h=(lvLst(Date.now())-ra)*D2R,r=2*Math.tan((90-de)*D2R/2)*LV.k;return[LV.px-r*Math.sin(h),LV.py-r*Math.cos(h)]}
/* 반짝: 네 갈래 빛 하나와 물결 하나 */
function glint(x,y,s){const bg=$('#bgx');if(!bg||RM||!bg.animate)return;s=s||1;const e=document.createElement('div');e.className='glt';e.innerHTML='<i></i><b></b>';e.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)';bg.appendChild(e);
 e.firstChild.animate([{opacity:0,transform:'scale(.2) rotate(0deg)'},{opacity:1,transform:'scale('+1.5*s+') rotate(16deg)',offset:.3},{opacity:0,transform:'scale(.5) rotate(38deg)'}],{duration:1150,easing:'ease-out',fill:'both'});
 e.lastChild.animate([{opacity:.85,transform:'scale(.3)'},{opacity:0,transform:'scale('+2.8*s+')'}],{duration:1000,easing:'cubic-bezier(.2,.7,.2,1)',fill:'both'}).onfinish=()=>e.remove()}

/* ── 무대 ── 글과 칸을 잠시 물리고 하늘만 남긴다. 어디든 누르면 바로 끝난다 */
let STG=null;
function stage(ms,end){stageOff();const o=document.createElement('div');o.id='stg';o.innerHTML='<p class="stgc"><b></b><span></span></p>';document.body.appendChild(o);const h=document.documentElement;h.classList.add('stg');const s=STG={o,end,b:o.querySelector('b'),s:o.querySelector('span'),at:performance.now(),t:ms?setTimeout(()=>{if(STG===s)stageOff()},ms):0};
 o.addEventListener('click',()=>{if(performance.now()-s.at>450)stageOff()});return s}
function stageOff(){if(!STG)return;const s=STG;STG=null;clearTimeout(s.t);const h=document.documentElement;h.classList.remove('stg');h.classList.add('stgo');setTimeout(()=>h.classList.remove('stgo'),600);s.o.classList.add('bye');setTimeout(()=>s.o.remove(),420);if(s.end)s.end()}
const stgOn=s=>STG===s;

/* ── 하늘: 별똥별 ── x, y에서 a도 방향으로 L픽셀(머리는 희고 꼬리는 푸르스름하다). 지구 끝에 닿기 전에 사라진다 */
const skyEnd=x=>{const G=skyGeo();return G?G.yr[Math.max(0,Math.min(G.yr.length-1,Math.round(x/4)))]:innerHeight*.7};
function meteor(x,y,o){const bg=$('#bgx');if(!bg||RM||!bg.animate)return;o=o||{};const sg=x<innerWidth*.5?1:-1,t=14+Math.random()*28,a=o.a!=null?o.a:sg>0?t:180-t,c=Math.cos(a*D2R),s=Math.sin(a*D2R);let L=o.L||200+Math.random()*190;if(s>.02)L=Math.min(L,Math.max(40,(skyEnd(x+c*L)-12-y)/s));
 const T=Math.round(L*(1.5+Math.random()*.7))+160,e=document.createElement('div'),r=' rotate('+a.toFixed(1)+'deg)',at=(u,k)=>'translate('+(x+c*L*u).toFixed(1)+'px,'+(y+s*L*u).toFixed(1)+'px)'+r;e.className='met';e.innerHTML='<i></i><b></b>';bg.appendChild(e);
 const m={duration:T,easing:'cubic-bezier(.25,.35,.6,1)',fill:'both'};e.animate([{transform:at(0),opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.72},{transform:at(1),opacity:0}],m).onfinish=()=>e.remove();e.firstChild.animate([{transform:'scaleX(.04)'},{transform:'scaleX(1)',offset:.45},{transform:'scaleX(.3)'}],m);
 /* 지나간 자리에 옅은 줄이 잠깐 남는다 */
 const q=document.createElement('u');q.className='mtr';q.style.width=(L*.8).toFixed(0)+'px';q.style.transform=at(.1);bg.appendChild(q);q.animate([{opacity:0},{opacity:.42,offset:.3},{opacity:0}],{duration:T+1000,easing:'ease-out',fill:'both'}).onfinish=()=>q.remove()}

/* ── 지구: 지난 하루 ── 어제 이 시각부터 지금까지를 열두 번 숨 쉬는 사이에 되돌려 본다. 하늘은 꼭 한 바퀴 돌아 제자리에 오고, 지구엔 밤과 낮이 지나간다. 아래엔 그때 하던 일 */
function dayLog(a,z){const R=[],kA=k=>{const r=S.rt.find(r=>r.key===k&&r.on!==false);return r?norm(r.t):null},sl=kA('sleep'),wk=kA('wake');[-1,0].forEach(k=>{const d=addD(TODAY,k),t0=pd(d).getTime();
  /* 취침에서 다음 기상까지는 바탕에 '자는 시간'을 깔고, 다른 일이 있으면 그것이 먼저 보인다 */
  if(sl!=null&&wk!=null)R.push([t0+sl*6e4,t0+(wk>sl?wk:wk+1440)*6e4,'자는 시간']);
  rtsOf(d).forEach(r=>{const e=rtEnd(r);R.push([t0+r.A*6e4,e?t0+e*6e4:0,r.n])});evOn(d).forEach(e=>{if(!e.ad&&num(e.a))R.push([t0+e.a*6e4,num(e.b)&&e.b>e.a?t0+e.b*6e4:0,e.t])})});
 for(const p in S.xl)(Array.isArray(S.xl[p])?S.xl[p]:[]).forEach(e=>{const t=Date.parse(e&&e.at),q=tpOf(p);if(q&&t>a&&t<=z)R.push([t,t+45*6e4,tpShort(q)+' 기록'])});
 return R.map(x=>[x[0],x[1]||x[0]+36e5,x[2]]).filter(x=>x[0]<=z&&x[1]>a).sort((x,y)=>x[0]-y[0])}
function eggDay(){if(!LV.on||!LV.gl||RM){if(bgOf()==='space')toast(RM&&LV.on?'움직임을 줄여 두어서 지구가 가만히 있어요':'설정에서 위치를 켜면 지구가 대답해요');return false}
 const T=12000,z=Date.now(),SD=SID*1000,Q=dayLog(z-SD,z),E=cbz(.36,.06,.64,.94),a=lvLst(z),t0=performance.now();let n=0,sk=0;LV.hold=1;if(LV.an)LV.an.cancel();
 const s=stage(0,()=>{LV.hold=0;if(LV.an){LV.an.cancel();LV.an=null}if(LV.on){lvTurn();lvDraw(Date.now())}});LV.an=lvRot([{transform:'rotate('+-(a-360)+'deg)'},{transform:'rotate('+-a+'deg)'}],{duration:T,easing:'cubic-bezier(.36,.06,.64,.94)',fill:'forwards'});
 const put=(e,x)=>{if(e.textContent!==x)e.textContent=x},f=()=>{if(!stgOn(s))return;const u=Math.min(1,(performance.now()-t0)/T),ms=z-SD*(1-E(u)),d=new Date(ms),m=d.getHours()*60+d.getMinutes(),w=Q.filter(x=>x[0]<=ms&&x[1]>ms).pop();/* 그리는 데 오래 걸리는 기기에선 지구만 세 장면에 한 번 */if(++n===14&&performance.now()-t0>600)sk=1;if(!sk||n%3===0||u===1)lvDraw(ms);
  put(s.b,u<1?(ymd(d)===TODAY?'오늘 ':'어제 ')+ampm(m)+' '+c12(Math.floor(m/5)*5):'지금');put(s.s,u<1?w?w[2]:'':'지난 하루예요');if(u<1){requestAnimationFrame(f);return}s.t=setTimeout(()=>{if(stgOn(s)&&!egg(2))stageOff()},1300)};f();return true}

/* ── 시계 한가운데: 몇 번째 오늘 ── 누를 때마다 태어난 날부터 · 오르다를 쓴 날부터 · 올해 */
let DAYK=0;
function eggDays(){const t=$('#dial .dclk'),b=$('#dial .dsub');if(!t||!b)return;const bd=S.prof.bd,D=[];if(isDate(bd)&&bd<TODAY)D.push([dd(bd,TODAY)+1,'번째 오늘']);if(isDate(S.prof.d)&&S.prof.d<=TODAY)D.push([dd(S.prof.d,TODAY)+1,'오르다와 보낸 날']);D.push([dd(TODAY.slice(0,4)+'-01-01',TODAY)+1,'올해 지나온 날']);
 const[n,l]=D[DAYK++%D.length],t0=performance.now(),T=RM?0:900;b.textContent=l;const f=()=>{if(!t.isConnected)return;const u=T?Math.min(1,(performance.now()-t0)/T):1;t.textContent=Math.round(n*(1-Math.pow(1-u,4))).toLocaleString('ko-KR');if(u<1)requestAnimationFrame(f);else setTimeout(()=>{if(t.isConnected)renderDial();egg(3)},3400)};f()}

/* ── 달력의 노란 공 ── 이번 주 끝까지 날짜를 밟으며 통통 튀어 갔다가, 한 번에 크게 뛰어 제자리로. 밟힌 날짜는 눌렸다 올라오고, 목표 고리는 울린다 */
function eggBall(){const g=$('#mwrap'),C=g?[...g.querySelectorAll('.cdy')]:[],i=C.findIndex(e=>e.classList.contains('now'));if(i<0||g.querySelector('.bbl')||RM||!g.animate)return;const d=C[i].querySelector('.dn'),R=g.getBoundingClientRect(),w=i-i%7,to=i%7<6?w+6:w,st=to>i?1:-1,
  at=j=>{const r=C[j].querySelector('.dn').getBoundingClientRect();return[r.left-R.left+r.width/2,r.top-R.top+r.height/2]},J=[i];for(let j=i;j!==to;){j+=st;J.push(j)}J.push(i);
 const K=[],ST=[];let t=0;const N=14,y0=at(i)[1];for(let k=0;k<J.length-1;k++){const a=at(J[k])[0],b=at(J[k+1])[0],back=k===J.length-2,h=back?84:26,T=back?720:300;for(let n=k?1:0;n<=N;n++){const u=n/N,v=Math.abs(1-2*u),land=n===N||n===0;K.push([t+T*u,a+(b-a)*u,y0-4*h*u*(1-u),land?1.2:1-.10*v,land?.78:1+.12*v])}t+=T;ST.push([t,J[k+1]])}
 const e=document.createElement('i');e.className='bbl';e.setAttribute('aria-hidden','true');g.appendChild(e);d.classList.add('bbo');
 const A=e.animate(K.map(q=>({offset:q[0]/t,transform:'translate('+q[1].toFixed(1)+'px,'+q[2].toFixed(1)+'px) scale('+q[3].toFixed(3)+','+q[4].toFixed(3)+')'})),{duration:t,fill:'both'});
 ST.forEach(([ms,j])=>setTimeout(()=>{if(!e.isConnected)return;const q=C[j].querySelector('.dn');if(j===i)return;q.animate(C[j].classList.contains('gd')?[{transform:'scale(1)'},{transform:'scale(1.22)',offset:.25},{transform:'scale(.94)',offset:.6},{transform:'scale(1)'}]:[{transform:'none'},{transform:'translateY(3.5px)',offset:.3},{transform:'none'}],{duration:C[j].classList.contains('gd')?420:220,easing:'ease-out'})},ms));
 A.onfinish=()=>{e.remove();d.classList.remove('bbo');popEl(d);haptic();egg(4)}}

/* ── 아이콘이 될 뻔한 두 동물 ── 부엉이는 지구 너머에서 빼꼼 내다보고, 산양은 지구 끝을 깡충깡충 건너 별로 뛰어오른다 */
const PAL={
owl:'<svg viewBox="-4 0 100 100"><defs><linearGradient id="pjb" x1=".2" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#C8FBEA"/><stop offset=".45" stop-color="#D9D2FF"/><stop offset="1" stop-color="#A493FF"/></linearGradient><linearGradient id="pjt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A8F5DC"/><stop offset=".6" stop-color="#C7BBFF"/><stop offset="1" stop-color="#9C88FF"/></linearGradient><radialGradient id="pco"><stop offset="0" stop-color="#6A3DFF" stop-opacity=".75"/><stop offset=".5" stop-color="#5B86FF" stop-opacity=".45"/><stop offset="1" stop-color="#7FD8F0" stop-opacity="0"/></radialGradient><radialGradient id="phl"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><radialGradient id="pso"><stop offset=".55" stop-color="#8E7BEA" stop-opacity=".38"/><stop offset="1" stop-color="#8E7BEA" stop-opacity="0"/></radialGradient></defs><g transform="rotate(-8 50 58)"><path d="M56 25Q50 10 34 6 42 16 44 27Z" fill="url(#pjt)" opacity=".92"/><path d="M48 22C70 20 84 36 83 56 82 78 68 92 48 92 30 92 19 80 19 61 19 40 28 24 48 22Z" fill="url(#pjb)"/><clipPath id="pcl"><path d="M48 22C70 20 84 36 83 56 82 78 68 92 48 92 30 92 19 80 19 61 19 40 28 24 48 22Z"/></clipPath><g clip-path="url(#pcl)"><ellipse cx="46" cy="74" rx="32" ry="20" fill="url(#pco)"/><ellipse cx="38" cy="30" rx="17" ry="9" fill="url(#phl)"/></g><path d="M48 23C69.4 21 83 36.500 82 56 81 77 67.500 91 48 91 30.800 91 20 79.500 20 61 20 40.600 28.600 25 48 23Z" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.3"/><path d="M30 33Q16 22 3 22 12 32 22 44Z" fill="url(#pjt)"/><ellipse cx="45" cy="49" rx="17.250" ry="17.250" fill="url(#pso)"/><ellipse cx="68" cy="47" rx="12.700" ry="14.350" fill="url(#pso)"/><g class="ey"><ellipse cx="45" cy="49" rx="12.500" ry="12.500" fill="#fff"/><ellipse class="pu" cx="47.400" cy="47.800" rx="8.250" ry="8.250" fill="#1A1446"/></g><g class="ey"><ellipse cx="68" cy="47" rx="9.200" ry="10.400" fill="#fff"/><ellipse class="pu" cx="70.200" cy="45.800" rx="6.070" ry="6.860" fill="#1A1446"/></g><path d="M56.900 58.500Q59.380 57.550 61.470 58.700L59.950 62.100Q59.400 62.900 58.800 61.900Z" fill="#FFB27A"/></g></svg>',
goat:'<svg viewBox="22 20 62 58"><defs><linearGradient id="pfu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBFAFF"/><stop offset="1" stop-color="#C9BEFF"/></linearGradient><linearGradient id="pfd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E2DBFF"/><stop offset="1" stop-color="#A897FF"/></linearGradient><linearGradient id="pho" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#2FC9A6"/><stop offset="1" stop-color="#B9FFE8"/></linearGradient></defs><path class="lg0" d="M40 64L36 74M46 64L44 75M58 63L62 73M64 62L68 71" stroke="#C9BEFF" stroke-width="3.400" stroke-linecap="round"/><path class="lg1" d="M40 63L30 70M45 64L36 72M60 60L70 64M64 58L74 60" stroke="#C9BEFF" stroke-width="3.400" stroke-linecap="round"/><path d="M34 56C34 46 46 44 56 46 66 48 70 54 68 60 66 66 54 68 44 66 38 65 34 62 34 56Z" fill="url(#pfu)"/><path d="M33 52Q28 50 28 56" stroke="#E2DBFF" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M62 48C62 40 66 34 72 34 78 34 80 40 78 44 77 47 73 49 70 50Z" fill="url(#pfu)"/><path d="M68 35C64 27 56 25 52 30" fill="none" stroke="url(#pho)" stroke-width="4.200" stroke-linecap="round"/><path d="M66 37Q60 36 60 40 64 41 67 39Z" fill="url(#pfd)"/><circle cx="73" cy="39" r="1.800" fill="#1A1446"/><path d="M77 46Q78 52 75 52 74 48 76 46Z" fill="url(#pfu)"/></svg>'};
/* 이름을 부름: 찾기에 적은 말이 꼭 맞을 때만 */
const palOf=q=>/^(부엉이|올빼미)[!~]*$/.test(q)?'owl':/^(산양|염소|고트|goat)[!~]*$/i.test(q)?'goat':'';
function eggPal(k){const a=document.activeElement;if(a&&a.blur)a.blur();closeSheet();const L=(ls.get('sys7-pal')||'').split(',').filter(Boolean),two=!L.includes(k);if(two){L.push(k);ls.set('sys7-pal',L.join())}setTimeout(()=>{if(k==='owl')palOwl();else palGoat()},520)}
const palEnd=()=>{if(!egg(5)&&(ls.get('sys7-pal')||'').split(',').length>1)egg(7)};
/* 발 디딜 곳: 지금 배경의 능선(움직이는 우주에선 지구 끝). y(x) = 그 자리 높이, x1 = 오를 꼭대기 */
function palLand(){const sv=$('#bgx .mtn'),Z=ridgeOf(),H=innerHeight;if(!sv||!Z.mr||sv.clientHeight<20)return{y:x=>skyEnd(x)+(bgOf()==='cloud'?16:0),x1:innerWidth*.8};const M=svgMap(sv),B=$('#bgx').getBoundingClientRect(),v=(Z.mr.match(/-?[\d.]+/g)||[]).map(Number),P=[];for(let i=0;i+1<v.length;i+=2)P.push([M.a*v[i]+M.e-B.left,M.d*v[i+1]+M.f-B.top]);
 return{y:x=>{let m=1e9;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];if((x>=a[0]&&x<=b[0])||(x>=b[0]&&x<=a[0]))m=Math.min(m,b[0]===a[0]?Math.min(a[1],b[1]):a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]))}return Math.min(m,H+60)},x1:LV.on?innerWidth*.8:Math.max(innerWidth*.3,Math.min(innerWidth*.85,M.a*Z.x+M.e-B.left))}}
function palOwl(){const bg=$('#bgx');if(RM||!bg.animate){palEnd();return}const W=innerWidth,w=Math.min(150,W*.36),G=palLand(),x=LV.on?W*.6:G.x1,l=x-w/2,Y0=G.y(x)+2,h=w*1.02,t=Y0-h,Q=[];/* 능선 모양 그대로 가린다: 산 뒤에서 내다보는 것처럼 */for(let i=0;i<=20;i++)Q.push((w*(1-i/20)).toFixed(1)+'px '+(Math.max(0,G.y(l+w*(1-i/20))-t)).toFixed(1)+'px');const e=document.createElement('div');e.className='pal';e.innerHTML=PAL.owl;e.style.cssText='width:'+w.toFixed(1)+'px;height:'+h.toFixed(1)+'px;left:'+l.toFixed(1)+'px;top:'+t.toFixed(1)+'px;clip-path:polygon(-40px -60px,'+(w+40).toFixed(0)+'px -60px,'+Q.join(',')+')';bg.appendChild(e);const s=stage(6600,()=>{e.classList.add('bye');setTimeout(()=>e.remove(),350);palEnd()});s.s.textContent='…부엉?';
 const v=e.firstChild,Y=p=>'translateY('+p+'%)',T=6300,o={duration:T,fill:'both'};
 v.animate([{transform:Y(102),easing:'cubic-bezier(.2,.9,.3,1)'},{transform:Y(43),offset:.12,easing:'ease'},{transform:Y(43),offset:.42,easing:'cubic-bezier(.3,1.5,.5,1)'},{transform:Y(12)+' rotate(5deg)',offset:.52,easing:'ease'},{transform:Y(12)+' rotate(5deg)',offset:.62,easing:'ease'},{transform:Y(12)+' rotate(-5deg)',offset:.7},{transform:Y(12)+' rotate(-5deg)',offset:.86,easing:'cubic-bezier(.6,0,.9,.4)'},{transform:Y(104),offset:.95},{transform:Y(104)}],o);
 /* 눈동자가 왼쪽 · 오른쪽 · 이쪽을 보고, 눈을 두 번 깜빡인다 */
 v.querySelectorAll('.pu').forEach(p=>p.animate([{transform:'translate(0,0)'},{transform:'translate(0,0)',offset:.16},{transform:'translate(-5px,1px)',offset:.19},{transform:'translate(-5px,1px)',offset:.27},{transform:'translate(1.5px,1px)',offset:.30},{transform:'translate(1.5px,1px)',offset:.44},{transform:'translate(-2px,1.500px)',offset:.52},{transform:'translate(-2px,1.500px)'}],o));
 v.querySelectorAll('.ey').forEach(p=>{p.style.transformBox='fill-box';p.style.transformOrigin='50% 50%';p.animate([{transform:'scaleY(1)'},{transform:'scaleY(1)',offset:.36},{transform:'scaleY(.06)',offset:.375},{transform:'scaleY(1)',offset:.39},{transform:'scaleY(1)',offset:.74},{transform:'scaleY(.06)',offset:.755},{transform:'scaleY(1)',offset:.77},{transform:'scaleY(.06)',offset:.785},{transform:'scaleY(1)',offset:.80},{transform:'scaleY(1)'}],o)})}
function palGoat(){const bg=$('#bgx');if(RM||!bg.animate){palEnd();return}const W=innerWidth,w=Math.max(46,Math.min(72,W*.075)),h=w*58/62,e=document.createElement('div');e.className='pal gt';e.innerHTML=PAL.goat;e.style.cssText='width:'+w+'px;height:'+h.toFixed(1)+'px;left:'+(-w/2)+'px;top:'+(-h+2).toFixed(1)+'px';bg.appendChild(e);const v=e.firstChild;
 /* 디딤돌: 화면 왼쪽 밖에서 오른쪽 5분의 4까지 여섯 걸음, 마지막은 하늘로(북두칠성이 보이면 미자르로) */
 const G=palLand(),n=6,P=[];for(let i=0;i<=n;i++){const x=-30+(G.x1+30)*i/n;P.push([x,G.y(Math.max(0,Math.min(W,x)))])}let q=[W*.72,Math.max(90,P[n][1]*.32)];if(LV.on){const m=lvStar(EGS[5][1],EGS[5][2]);if(m[0]>20&&m[0]<W-20&&m[1]>70&&m[1]<P[n][1]-90)q=m}
 const K=[],lg=[],M=12;let t=0;const put=(x,y,r,s,k)=>K.push([t,x,y,r,s,k==null?1:k]);
 for(let i=0;i<n;i++){const[a,b]=[P[i],P[i+1]],T=430,H=34;lg.push([t,1]);for(let j=0;j<=M;j++){const u=j/M,sl=(b[1]-a[1]-4*H*(1-2*u))/(b[0]-a[0]);t+=j?T/M:0;put(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-4*H*u*(1-u),Math.atan(sl)*57.3*.55,1)}lg.push([t,0]);t+=70;put(b[0],b[1],0,.86);t+=60;put(b[0],b[1],0,1);if(i===2){t+=950;put(b[0],b[1],0,1)}}
 t+=260;put(P[n][0],P[n][1],0,.74);lg.push([t+40,1]);const a=P[n],T=1150;for(let j=1;j<=18;j++){const u=j/18,k=1-u;t+=T/18;put(a[0]+(q[0]-a[0])*(u*u*.35+u*.65),a[1]+(q[1]-a[1])*(1-k*k),-46*k-6,1,1-.86*u*u)}
 const tl=t,A=e.animate(K.map(c=>({offset:c[0]/tl,transform:'translate('+c[1].toFixed(1)+'px,'+c[2].toFixed(1)+'px) rotate('+c[3].toFixed(1)+'deg) scale('+(c[5]*(2-c[4])).toFixed(3)+','+(c[5]*c[4]).toFixed(3)+')'})),{duration:tl,fill:'both'}),Z=[];
 lg.forEach(([ms,f])=>Z.push(setTimeout(()=>e.classList.toggle('up',!!f),ms)));const mid=lg[5][0];
 const s=stage(0,()=>{Z.forEach(clearTimeout);A.cancel();e.remove();palEnd()});Z.push(setTimeout(()=>{s.s.textContent='메에에'},mid+160),setTimeout(()=>{s.s.textContent=''},mid+1100));
 A.onfinish=()=>{e.style.opacity=0;glint(q[0],q[1],1.4);if(stgOn(s))s.t=setTimeout(()=>{if(stgOn(s))stageOff()},1300)}}

/* ── 일곱 개를 다 찾음 ── 별이 차례로 이어진다. 움직이는 우주에선 그 뒤로 늘 하늘에 떠 있다 */
function eggAll(){const s=stage(6200);s.b.textContent='북두칠성';s.s.textContent=LV.on?'다 찾았어요. 이제 하루에 한 바퀴씩, 시계 둘레를 돌아요':'다 찾았어요. 우주 배경에서 위치를 켜면 진짜 하늘에서 돌아요';let v,ex=null;
 if(LV.on){lvDip();v=LV.d.firstChild}else{const W=innerWidth,H=innerHeight*.62;ex=document.createElement('div');ex.className='uvd big';ex.innerHTML='<svg width="'+W+'" height="'+H+'">'+dipSVG(egFit(W,H,Math.max(46,(W-520)/2)),eggs(),1.7)+'</svg>';$('#bgx').appendChild(ex);s.end=()=>{ex.classList.add('bye');setTimeout(()=>ex.remove(),500)};v=ex.firstChild}
 if(RM||!v.animate)return;v.querySelectorAll('.dl1,.dl2').forEach(p=>{const L=p.getTotalLength();p.style.strokeDasharray=L+' '+L;p.animate([{strokeDashoffset:L},{strokeDashoffset:0}],{duration:2600,delay:700,easing:'cubic-bezier(.4,0,.3,1)',fill:'both'}).onfinish=()=>{p.style.strokeDasharray='';p.getAnimations().forEach(a=>a.cancel())}});
 EGL.slice(0,7).forEach((i,j)=>setTimeout(()=>{if(!stgOn(s))return;if(LV.on){const[x,y]=lvStar(EGS[i][1],EGS[i][2]);glint(x,y,.9)}else{const c=v.querySelector('[data-s="'+i+'"] circle');if(c)glint(+c.getAttribute('cx'),+c.getAttribute('cy'),1.2)}},700+j*340))}
/* 설정 맨 아래: 하나라도 찾았으면 작은 북두칠성. 누르면 아직 못 찾은 별의 귀띔을 하나씩, 다 찾았으면 다시 보여 준다 */
let EGH=0;
function eggRow(){const n=eggN();if(!n)return '';
 return '<button class="dipb" id="dipb" aria-label="숨은 별 일곱 개 가운데 '+n+'개 찾음. '+(n<7?'누르면 귀띔':'누르면 북두칠성')+'"><svg width="62" height="30" viewBox="0 0 62 30" aria-hidden="true">'+dipSVG(egFit(62,30,4),eggs(),.9,true)+'</svg><span>'+(n<7?'숨은 별 '+n+' / 7':'북두칠성')+'</span></button>'}
function eggHint(){const L=eggs(),R=[0,1,2,3,4,5,6].filter(i=>!L.includes(i));if(!R.length){closeSheet();setTimeout(eggAll,420);return}haptic();const i=R[EGH++%R.length];toast(i===2&&!LV.on?'우주 배경에서 위치를 켜고 지구를 톡톡톡 두드려 보세요. 지난 하루를 기억하고 있어요':EGS[i][3],4600)}

/* ── 톡톡톡 ── 빈 하늘 · 지구 · 시계 한가운데 · 달력의 노란 공을 짧게 세 번. 글 · 단추 · 누르면 열리는 칸 위는 세지 않는다(누르는 일이 없는 유리는 비치는 하늘 · 지구로 친다) */
function tapZone(p){const g=p.g,h=document.documentElement;if(STG||SHEET.length||LIVEO||!S||!S.prof||!$('#modal').hidden||h.classList.contains('gate')||!g.closest||g.closest('.fpsp,#splash'))return '';
 if(g.closest('.cdy.now'))return 'ball';if(TAB==='today'){const c=$('#dial .trk');if(c){const r=c.getBoundingClientRect(),x=p.x-r.left-r.width/2,y=p.y-r.top-r.height/2;if(Math.abs(x)<50&&y>-26&&y<40)return 'clock';if(Math.hypot(x,y)<r.width/2+12)return ''}}
 const qt=g.closest('#tqt');if(qt?onQuote(p.y):g.closest('button,a,input,textarea,select,label,[data-open],#nav,.seg'))return '';
 for(const e of document.elementsFromPoint(p.x,p.y)){if(e.id==='app'||e===document.body||e===h)break;if(e.tagName==='svg'||e===qt||e.closest('#bgx'))continue;if(e.closest('svg')||[...e.childNodes].some(c=>c.nodeType===3&&c.nodeValue.trim()))return ''}
 const y=skyEnd(p.x);return p.y<y-6?'sky':'earth'}
let TP0=null,TP3={z:'',n:0,t:0,x:0,y:0};
document.addEventListener('touchstart',e=>{const t=e.touches[0];TP0=e.touches.length===1?{x:t.clientX,y:t.clientY,t:performance.now(),g:e.target}:null},{passive:true});
document.addEventListener('touchend',e=>{const p=TP0,t=e.changedTouches[0],n=performance.now();TP0=null;if(!p||!t||n-p.t>320||Math.hypot(t.clientX-p.x,t.clientY-p.y)>12)return;if(p.g.closest&&!p.g.closest('button,a,input,textarea,select,label,[data-open],#nav,#lbar,.seg,#pnt,#shp,#modal'))petCome(p.x,p.y);const z=tapZone(p);if(!z){TP3.n=0;return}
 TP3={z,n:z===TP3.z&&n-TP3.t<620&&Math.hypot(p.x-TP3.x,p.y-TP3.y)<48?TP3.n+1:1,t:n,x:p.x,y:p.y};if(TP3.n<3)return;TP3.n=0;
 if(z==='sky'){haptic();meteor(p.x,p.y);if(Math.random()<.3)setTimeout(()=>meteor(p.x+(Math.random()-.5)*120,Math.max(40,p.y-60*Math.random())),380);setTimeout(()=>egg(1),900)}
 else if(z==='earth'){haptic();eggDay()}else if(z==='clock'){haptic();eggDays()}else setTimeout(eggBall,70)},{passive:true});
document.addEventListener('input',e=>{if(e.target.id!=='fq')return;const k=palOf(e.target.value.trim());if(k)eggPal(k)});

/* ── 덤 ── 찾지 않아도 때가 되면 저절로. 오늘 화면을 보고 있을 때만 */
/* 해마다 유성우가 가장 많은 이틀 밤: [달, 날, 별똥별이 퍼져 나오는 자리의 적경 · 적위]. 진짜 하늘처럼 그 자리에서 바깥으로 떨어진다 */
const METS=[[1,3,230,49],[4,22,271,34],[8,12,48,58],[10,21,95,16],[11,17,152,22],[12,13,112,33]];
const metNight=n=>{const d=new Date(n-432e5);return METS.find(m=>{const a=new Date(d.getFullYear(),m[0]-1,m[1]).getTime(),b=new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime();return b-a>=0&&b-a<2*864e5-36e5})||null};
function metFall(m){const[qx,qy]=lvStar(m[2],m[3]);for(let i=0;i<14;i++){const f=Math.random()*Math.PI*2,r=50+Math.random()*260,x=qx+Math.cos(f)*r,y=qy+Math.sin(f)*r;if(x<16||x>innerWidth-16||y<46||y>skyEnd(x)-50)continue;meteor(x,y,{a:f/D2R,L:90+Math.random()*150});return true}return false}
/* 불꽃 하나 */
function burst(x,y,c){const bg=$('#bgx');if(!bg||!bg.animate)return;const e=document.createElement('div');e.className='fwk';e.style.cssText='transform:translate('+x.toFixed(0)+'px,'+y.toFixed(0)+'px);color:'+c;const n=30,R=30+Math.random()*22,f=document.createElement('b');e.appendChild(f);f.animate([{transform:'scale(.2)',opacity:1},{transform:'scale(1.6)',opacity:0}],{duration:420,easing:'ease-out',fill:'both'});for(let k=0;k<n;k++){const i=document.createElement('i'),a=(k+Math.random()*.6)/n*Math.PI*2,r=R*[1,.72,.98,.42][k%4],X=Math.cos(a)*r,Y=Math.sin(a)*r;e.appendChild(i);
  i.animate([{transform:'translate(0px,0px) scale(.6)',opacity:0},{opacity:1,offset:.08},{transform:'translate('+(X*.95).toFixed(1)+'px,'+(Y*.95).toFixed(1)+'px) scale(1)',opacity:1,offset:.5},{transform:'translate('+(X*1.06).toFixed(1)+'px,'+(Y*1.06+11).toFixed(1)+'px) scale(.3)',opacity:0}],{duration:1500+Math.random()*300,easing:'cubic-bezier(.12,.75,.35,1)',fill:'both'})}
 bg.appendChild(e);setTimeout(()=>e.remove(),2000)}
function eggTick(){if(RM||document.hidden||!S||!S.prof||TAB!=='today'||SHEET.length||LIVEO||STG||DR.on||document.documentElement.matches('.gate,.spl:has(#splash)'))return;const d=new Date(),n=Date.now();
 /* 생일: 하루에 한 번, 나이만큼 별똥별이 떨어진다 */
 const b=S.prof.bd;if(isDate(b)&&b.slice(5)===TODAY.slice(5)&&b.slice(0,4)<TODAY.slice(0,4)&&ls.get('sys7-bday')!==TODAY){ls.set('sys7-bday',TODAY);const k=ageOn(b,TODAY);toast('생일 축하해요. 별똥별 '+k+'개가 떨어져요',5200);for(let i=0;i<k;i++)setTimeout(()=>{if(!document.hidden)meteor(20+Math.random()*(innerWidth-40),50+Math.random()*innerHeight*.38)},700+i*430+Math.random()*200);return}
 /* 새해 첫 10분: 지구 위로 불꽃 */
 if(!d.getMonth()&&d.getDate()===1&&!d.getHours()&&d.getMinutes()<10){const y=String(d.getFullYear());if(ls.get('sys7-ny')!==y){ls.set('sys7-ny',y);toast('새해가 왔어요. '+y+'년 첫 순간이에요',5200)}for(let i=0;i<5;i++)setTimeout(()=>{const x=innerWidth*(.12+.76*Math.random());burst(x,skyEnd(x)-30-Math.random()*150,['#FFD98A','#7DF2CF','#FF9EC4','#A9C8FF','#FFF1CF'][Math.floor(Math.random()*5)])},i*1100+Math.random()*500);return}
 /* 유성우: 해가 충분히 진 밤에만 */
 const m=LV.on&&LV.A&&metNight(n);if(m&&LV.A.S[0]*LV.cam.U[0]+LV.A.S[1]*LV.cam.U[1]+LV.A.S[2]*LV.cam.U[2]<-.12&&Math.random()<.6)metFall(m)}
setInterval(eggTick,6000);
