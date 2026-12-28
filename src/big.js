/* ── 큰 그림: 년(액자 안에서 끝없이) · 월 · 목록 ── */
const CV=[['m','월'],['y','년'],['l','목록']];
let YLO=null,YHI=null,YSC=null,YFOC=null,YPT=0;
const farYear=()=>{const y=+TODAY.slice(0,4);return GD().filter(x=>x.d>=TODAY).reduce((a,x)=>Math.max(a,+x.d.slice(0,4)),y+1)};
/* 달력 탭: 보기를 바꾸면 맨 위로 */
function calTop(smooth){if(smooth)scrollTo({top:0,behavior:RM?'auto':'smooth'});else scrollTo(0,0)}
function renderCalTab(){renderCal();$('#ctodo').innerHTML=ckTodayHTML();$('#crate').innerHTML=rateHTML()}
function renderCal(){let h='<div class="calbar"><div class="seg" role="group" aria-label="보기">'+CV.map(v=>'<button data-calv="'+v[0]+'" class="'+(CALV===v[0]?'on':'')+'" aria-pressed="'+(CALV===v[0])+'">'+v[1]+'</button>').join('')+'</div><button class="btn sm ghost" data-cal="today">오늘</button></div>';
 if(CALV==='y'){const y=+TODAY.slice(0,4);if(YLO==null){YLO=y-1;YHI=y+1;YSC=null}const fy=YFOC?+YFOC.slice(0,4):y;YLO=Math.max(y-60,Math.min(YLO,fy-1));YHI=Math.min(y+60,Math.max(YHI,farYear(),fy+1));h+=bigYearHTML()}
 else if(CALV==='m')h+='<div class="calh"><button class="ib" data-calnav="-1" aria-label="이전 달">'+CHEVL+'</button><b>'+esc(+CALM.slice(0,4)+'년 '+(+CALM.slice(5))+'월')+'</b><button class="ib" data-calnav="1" aria-label="다음 달">'+CHEVR+'</button></div><div class="mwrap" id="mwrap">'+monthHTML()+'</div>'+dayList(CALD);
 else h+=listHTML();
 $('#calv').innerHTML=h;
 if(CALV==='y'){fitFrame();const w=$('#mapw');if(YSC!=null&&!YFOC)w.scrollTop=YSC;else{frameTo(YFOC||TODAY.slice(0,7),false);YFOC=null}YSC=w.scrollTop;drawMap();markStuck();w.addEventListener('scroll',onMapScroll,{passive:true})}
 if(CALV==='m'){drawMonth();fitChips()}}
/* 칸을 넘치는 글자만 끝을 흐리게(한꺼번에 재고 한꺼번에 칠한다) */
function fitChips(){const L=[...$$('#calg .el .tx')];const O=L.map(e=>e.scrollWidth>e.clientWidth+1);L.forEach((e,i)=>e.classList.toggle('cut',O[i]))}
const isHol=s=>!!holOf(s);
function marksOn(s){const o=[];const bd=S.prof&&S.prof.bd;if(isDate(bd)&&bd.slice(5)===s.slice(5)&&s>bd)o.push({t:'생일 · 만 '+ageOn(bd,s)+'살',bd:true});const hl=holOf(s);if(hl)o.push({t:hl,hol:true});return o}
const evRowOpen=e=>isG(e)?'dd:'+esc(e.id):'ev:'+esc(e.id)+'|'+e.st;
/* 월 보기: 운동한 날은 날짜 바로 아래에 종목마다 색 점 하나. 이름은 그 날을 누르면 아래 목록에 나온다(12.2: 칸마다 이름까지 적으니 달력이 글자로 가득 찼다) */
/* 여러 날 종일 일정: 한 줄(주) 안에서 겹치지 않게 층(lane)을 나눈다. 같은 일정은 그 줄 내내 같은 높이에 있어야 띠가 이어진다.
   a · b = 그 줄에서 시작 · 끝 칸(0~6), s0 · e0 = 진짜 시작 · 끝이 이 줄 안인지(둥근 끝), j = 층 */
function spanLanes(r0){const r6=addD(r0,6),seen={},L=[];
 for(let k=0;k<7;k++)evOn(addD(r0,k)).forEach(e=>{if(!spanOf(e))return;const key=e.id+'|'+e.st;if(seen[key])return;const en=addD(e.st,spanOf(e));
  seen[key]=1;L.push({e,g:isG(e),a:Math.max(0,dd(r0,e.st)),b:Math.min(6,dd(r0,en)),s0:e.st>=r0,e0:en<=r6})});
 L.sort((x,y)=>x.a-y.a||(y.b-y.a)-(x.b-x.a)||String(x.e.t).localeCompare(String(y.e.t)));const end=[];
 L.forEach(x=>{let j=0;while(end[j]!=null&&end[j]>=x.a)j++;x.j=j;end[j]=x.b});return L}
function spanEls(RL,k){const ln=[];RL.forEach(x=>{if(x.a<=k&&k<=x.b)ln[x.j]=x});const o=[];
 for(let j=0;j<ln.length;j++){const x=ln[j];if(!x){o.push('<i class="el sp0" aria-hidden="true"></i>');continue}const st=k===x.a,c=evCol(x.e);
  o.push('<i class="el sp'+(x.g?' gsp':'')+(st?' st':'')+(st&&x.s0?' s0':'')+(st&&x.e0?' e1':'')+(k===x.b&&x.e0?' e0':'')+'" style="background:'+colS(c)+';color:'+colT(c)+(st?';--sw:'+(x.b-x.a+1):'')+'">'+(st?'<b>'+esc(x.e.t)+'</b>':'')+'</i>')}
 return o}
function monthHTML(){const f=CALM+'-01',st=wkStart(f),WK=wkMap(st,addD(st,41));let h='<div class="calg" id="calg"><svg class="ov" id="mov" aria-hidden="true"></svg><div class="wd wkh" aria-hidden="true"></div>'+'월화수목금토일'.split('').map((w,i)=>'<div class="wd"'+(i===6?' style="color:var(--sigt)"':'')+'>'+w+'</div>').join('');
 let RL=[];for(let i=0;i<42;i++){const s=addD(st,i);if(i===35&&s.slice(0,7)!==CALM)break;if(i%7===0){RL=spanLanes(s);const w=wkNum(s,CALM+'-01');h+='<div class="wkn" aria-label="'+esc(wkLab(s,1,CALM+'-01'))+'">'+w.n+'주</div>'}const out=s.slice(0,7)!==CALM,E=evOn(s),M=marksOn(s),dw=pd(s).getDay(),g=E.find(e=>isG(e)&&e.d===s);
  const W=WK[s]||[],wn=[...new Map(W.map(x=>[x.p.id,x.p])).values()];
  const els=spanEls(RL,i%7).concat(E.filter(e=>isG(e)&&!spanOf(e)).map(e=>'<i class="el dd" style="color:'+colT(evCol(e))+'"><span class="tx">'+esc(e.t)+'</span></i>').concat(ckOn(s).map(x=>'<i class="el ckel'+(x.done?' done':'')+'"><span class="tx">'+esc(x.t)+'</span></i>'),M.filter(m=>!m.hol).map(m=>'<i class="el"><span class="tx">'+esc(m.t)+'</span></i>'),E.filter(e=>!isG(e)&&!spanOf(e)).map(e=>'<i class="el" style="background:'+colS(evCol(e))+';color:'+colT(evCol(e))+'"><span class="tx">'+esc(e.t)+'</span></i>')));
  h+='<button class="cdy'+(out?' out':'')+(s===TODAY?' now':'')+(s===CALD&&s!==TODAY?' sel':'')+(dw===0||isHol(s)?' sun':'')+(g?' gd':'')+(W.length?' wo':'')+'" data-cday="'+s+'" data-md="'+s+'" aria-label="'+esc(mdK(s))+'"><span class="dn"'+(g&&s!==TODAY?' style="--gc:'+col(evCol(g))+'"':'')+'>'+pd(s).getDate()+(g&&faceOn()?'<i class="gf" aria-hidden="true">'+face(tierAt(gOf(g.id)),16.5)+'</i>':'')+'</span>'+'<i class="wdt" aria-hidden="true">'+wn.slice(0,5).map(p=>'<u style="--wc:'+col(p.c)+'"></u>').join('')+'</i>'+els.slice(0,3).join('')+(els.length>3?'<i class="el more">+'+(els.length-3)+'</i>':'')+'</button>'}
 return h+'</div>'}
function evRow(e){const G=isG(e);return '<button class="xrow" data-open="'+evRowOpen(e)+'"><span class="tm">'+(G?'목표':e.ad?'종일':esc(hm(e.a)))+'</span><span class="cbar" style="background:'+col(evCol(e))+'"></span><span class="m"><b>'+esc(e.t)+'</b><small>'+esc((G?[dLabel(gOf(e.id)),'요즘 '+TIERS[tierOf(ddScore(gOf(e.id)).s)].n]:[e.ad&&spanOf(e)?evTime(e):num(e.b)?'~ '+hm(e.b):'',e.loc,e.rep&&e.rep.f!=='n'?repName(e.rep.f):'']).filter(Boolean).join(' · ')||'일정')+'</small></span>'+CHEV+'</button>'}
function dayList(s){const E=evOn(s),M=marksOn(s),W=wkMap(s,s)[s]||[];let h='<div class="dayl" id="dayl"><b>'+esc(mdK(s))+' '+WDF[pd(s).getDay()]+(s===TODAY?' · 오늘':'')+'</b><div class="ql">';
 h+=E.filter(isG).map(evRow).join('')+M.map(m=>'<div class="xrow"><span class="tm">종일</span><span class="m"><b>'+esc(m.t)+'</b></span></div>').join('')+E.filter(e=>!isG(e)).map(evRow).join('')+ckOn(s).map(ckRow).join('')+W.map(wkRow).join('');
 if(!E.length&&!M.length&&!W.length&&!ckOn(s).length)h+='<p class="dnone">비어 있는 날이에요.</p>';
 return h+'</div></div>'}
/* 더하기: 달력 위 + 하나로 일정 · 할 일 · 운동 중에 골라 바로 적는다. 날짜는 월 보기에서 고른 날, 아니면 오늘 */
const ADDK=[['e','일정'],['k','할 일'],['w','운동']];
function addSheet(arg){const[k0,d0]=arg.split('|'),d=isDate(d0)?d0:TODAY,ok=k=>k==='e'||(k==='k'&&d>=TODAY)||(k==='w'&&d<=TODAY),K=ADDK.filter(x=>ok(x[0])),k=ok(k0)?k0:'e';
 NOHD=true;let b='';try{b=k==='e'?evSheet('new|'+d,true):k==='k'?ckSheet('new|'+(d===TODAY?'':d)):wkpSheet(d)}finally{NOHD=false}
 return hd(mdK(d)+' '+WDF[pd(d).getDay()],'더하기')+(K.length>1?'<div class="seg addseg" role="group" aria-label="무엇을 더할까요">'+K.map(x=>'<button type="button" data-addk="'+x[0]+'" data-d="'+d+'" class="'+(k===x[0]?'on':'')+'" aria-pressed="'+(k===x[0])+'">'+x[1]+'</button>').join('')+'</div>':'')+(b||'')}
/* 목록: 반복 일정은 다가오는 첫 번째만 보인다 (매주 스터디가 목록을 채우지 않게) */
function listHTML(){let h='<div class="lst">',n=0;const seen=new Set();for(let i=0;i<120&&n<60;i++){const s=addD(TODAY,i),E=evOn(s).filter(e=>{if(isG(e)||!e.rep||e.rep.f==='n')return true;if(seen.has(e.id))return false;seen.add(e.id);return true}),C=ckOn(s).filter(x=>!x.done),M=marksOn(s).filter(m=>!m.hol||E.length||C.length);if(!E.length&&!M.length&&!C.length)continue;n++;
  h+='<div class="grp"><b>'+esc(mdK(s))+' '+WDF[pd(s).getDay()]+'<span>'+(i===0?'오늘':i===1?'내일':i+'일 뒤')+'</span></b><div class="ql">'+E.filter(isG).map(evRow).join('')+M.map(m=>'<div class="xrow"><span class="tm">종일</span><span class="m"><b>'+esc(m.t)+'</b></span></div>').join('')+E.filter(e=>!isG(e)).map(evRow).join('')+C.map(ckRow).join('')+'</div></div>'}
 return h+(n?'':'<p class="empty" style="margin-top:12px">다가오는 일정이 없어요.</p>')+'</div>'}
/* 년: 고정 크기 액자. 안에서 위아래로 끝없이 넘어가고, 오늘에서 그날까지 선이 이어진다 */
const gMap=()=>{const o={};GD().forEach(x=>{o[x.d]=x});return o};
function yearBlock(y,DD){const ym=TODAY.slice(0,7),CK=new Set(S.ck.filter(x=>!x.done).map(x=>x.d));let h='<div class="yb" data-y="'+y+'"><div class="yr">'+y+'년</div><div class="mapg">';
 for(let m=0;m<12;m++){const k=y+'-'+pad(m+1),st=(new Date(y,m,1).getDay()+6)%7,nd=new Date(y,m+1,0).getDate();let c='';for(let i=0;i<st;i++)c+='<i></i>';
  for(let d=1;d<=nd;d++){const s=k+'-'+pad(d),x=DD[s],r=pd(s).getDay()===0||isHol(s),ev=!x&&s!==TODAY&&(CK.has(s)||evOn(s).length>0);c+='<i data-md="'+s+'" class="'+(s===TODAY?'td':x?'dd':(r?'r':'')+(ev?' ev':''))+(s<TODAY?' pa':'')+'"'+(x&&s!==TODAY?' style="background:'+col(x.c)+'"':'')+'>'+d+'</i>'}
  h+='<button class="ym'+(k===ym?' cur':'')+(k<ym?' past':'')+'" data-ym="'+k+'" aria-label="'+y+'년 '+(m+1)+'월"><b>'+(m+1)+'월'+(k===ym?' · 오늘':'')+'</b><div class="yd">'+c+'</div></button>'}
 return h+'</div></div>'}
function bigYearHTML(){const DD=gMap();
 let h=(GD().length?'':'<p class="what" style="margin-top:10px">일정을 목표로 삼으면 이 달력에 오늘부터 그 날까지 선이 그어져요.</p>')+'<div class="yframe" id="yframe"><div class="mapw" id="mapw">';
 for(let y=YLO;y<=YHI;y++)h+=yearBlock(y,DD);
 return h+'<svg class="ov" id="mapov" aria-hidden="true"></svg></div></div>'}
/* 액자 높이: 오늘 화면 안에 들어가므로 화면 높이의 62%(360~560) */
function fitFrame(){const f=$('#yframe');if(!f)return;f.style.height=Math.round(Math.min(560,Math.max(360,innerHeight*.62)))+'px'}
function frameTo(ym,smooth){const w=$('#mapw'),m=w&&w.querySelector('[data-ym="'+ym+'"]');if(!m)return;const R=w.getBoundingClientRect(),r=m.getBoundingClientRect(),yr=w.querySelector('.yr'),top=Math.max(0,w.scrollTop+r.top-R.top-(yr?yr.offsetHeight:0)-8);if(smooth&&w.scrollTo)w.scrollTo({top,behavior:'smooth'});else w.scrollTop=top}
/* 위로 넓히기는 손을 뗀 뒤(관성 스크롤이 끊기지 않게), 아래로 넓히기는 바로 */
let YST=0;
function markStuck(){YST=0;const w=$('#mapw');if(!w)return;const top=w.getBoundingClientRect().top;w.querySelectorAll('.yr').forEach(e=>{e.classList.toggle('st',e.getBoundingClientRect().top<=top+7)})}
function onMapScroll(){const w=$('#mapw');if(!w)return;YSC=w.scrollTop;if(!YST)YST=requestAnimationFrame(markStuck);const y=+TODAY.slice(0,4);
 if(w.scrollHeight-w.scrollTop-w.clientHeight<900&&YHI<y+60){YHI++;$('#mapov').insertAdjacentHTML('beforebegin',yearBlock(YHI,gMap()));drawMap()}
 clearTimeout(YPT);if(w.scrollTop<900&&YLO>y-60)YPT=setTimeout(growUp,w.scrollTop<=0?0:140)}
function growUp(){const w=$('#mapw');if(!w||w.scrollTop>=900)return;const y=+TODAY.slice(0,4);if(YLO<=y-60)return;const h0=w.scrollHeight;YLO--;w.insertAdjacentHTML('afterbegin',yearBlock(YLO,gMap()));w.scrollTop+=w.scrollHeight-h0;YSC=w.scrollTop;drawMap();markStuck()}
/* 선은 날짜 숫자를 가리지 않게, 오늘 칸과 그날 칸의 테두리에서 시작하고 끝난다 (ta·tb = 잘라 낼 길이). 같은 줄 안의 날끼리는 늘 위로 휜다(아래로 휘면 이름표 글자를 가린다) */
function curve(a,b,i,ta,tb){const dx=b[0]-a[0],dy=b[1]-a[1];let c1,c2;if(Math.abs(dy)<40){const bow=-Math.min(58,Math.abs(dx)*.2+17+(i%3)*5);c1=[a[0]+dx*.25,a[1]+bow];c2=[b[0]-dx*.25,b[1]+bow]}else{const side=(i%2?-1:1)*Math.min(70,Math.max(24,Math.abs(dy)*.12));c1=[a[0]+side,a[1]+dy*.35];c2=[b[0]-side*.6,b[1]-dy*.35]}
 const cut=(p,q,t)=>{if(!t)return p;const dx=q[0]-p[0],dy=q[1]-p[1],L=Math.hypot(dx,dy)||1;return[p[0]+dx/L*t,p[1]+dy/L*t]};a=cut(a,c1,ta);b=cut(b,c2,tb);
 const f=v=>v.toFixed(1);return 'M'+f(a[0])+' '+f(a[1])+'C'+f(c1[0])+' '+f(c1[1])+' '+f(c2[0])+' '+f(c2[1])+' '+f(b[0])+' '+f(b[1])}
/* 자리는 화면 좌표가 아니라 틀 안의 좌표로 잰다: 년 ↔ 월 확대 움직임(크기 변환) 중에 다시 그려도 선과 얼굴이 제자리에 오게 k로 되돌린다 */
function drawMap(){const w=$('#mapw'),ov=$('#mapov');if(!w||!ov)return;ov.setAttribute('height',0);const R=w.getBoundingClientRect(),W=w.clientWidth,H=w.scrollHeight,k=R.width?w.offsetWidth/R.width:1;ov.setAttribute('width',W);ov.setAttribute('height',H);ov.setAttribute('viewBox','0 0 '+W+' '+H);
 const at=s=>{const e=w.querySelector('[data-md="'+s+'"]');if(!e)return null;const r=e.getBoundingClientRect();return[(r.left-R.left+r.width/2)*k,(r.top-R.top+r.height/2)*k+w.scrollTop]};
 const a=at(TODAY);if(!a){ov.innerHTML='';return}let g='';const LF={};
 ddSorted().filter(x=>x.d>TODAY).forEach((x,i)=>{const b=at(x.d);if(!b||Math.hypot(b[0]-a[0],b[1]-a[1])<44)return;/* 바로 옆 날은 구슬 색으로 충분하다(선이 숫자를 덮는다) */
  const P=curve(a,b,i,10.5,14),v=P.match(/-?[\d.]+/g);LF[x.d]=+v[4]>b[0]+2;g+=jLine(P,4,col(x.c),{D:jSide(P,4),m:'class="jb" data-ddp="'+esc(x.id)+'"'});
  });
 /* 얼굴은 목표인 날마다 구슬의 어깨에 작게 붙는다(숫자는 가리지 않는다). 선이 오른쪽에서 내려오거나 액자 오른쪽 끝이면 왼쪽 어깨에 */const DN={};if(faceOn())GD().forEach(x=>{if(DN[x.d])return;const b=at(x.d);if(!b)return;DN[x.d]=1;const l=LF[x.d]||b[0]+15>W;g+='<g class="mf" transform="translate('+(b[0]+(l?-7.9:7.9)-5.5).toFixed(1)+' '+(b[1]-7.4-5.5).toFixed(1)+')">'+face(tierAt(x),11)+'</g>'});
 ov.innerHTML=g}
/* 월: 이 달 안에서 이어지는 선은 진하게, 바깥 달로 나가거나 들어오는 선은 흐리게.
   선은 글자 밑에 깔리고, 애초에 글자를 피해 간다(11.3): 같은 주로 이어지는 관은 앞 주의 글자와 이 주의 고리 사이 틈으로 낮게 넘고, 다른 달로 가는 구슬은 글자 · 숫자 · 고리에 닿는 자리를 비운다 */
/* 같은 주의 관: 고리 어깨에서 돋아 옆 고리 어깨로 내려앉는다. r = 가까운 순서. 먼 것일수록 고리의 더 위에서 나와 더 높이 넘어, 여럿이어도 겹치지 않는다 */
function arch(a,b,r){const q=Math.min(3,r),th=[50,24,4,-10][q]*Math.PI/180,top=[15,21.2,27,32.6][q]+Math.max(0,r-3)*5,sx=Math.sin(th)*13.2,y=Math.cos(th)*13.2,h=(top-y)/.75,m=[5,4,2,0][q],f=v=>v.toFixed(1);
 return 'M'+f(a[0]+sx)+' '+f(a[1]-y)+'C'+f(a[0]+sx+m)+' '+f(a[1]-y-h)+' '+f(b[0]-sx-m)+' '+f(b[1]-y-h)+' '+f(b[0]-sx)+' '+f(b[1]-y)}
/* 아랫주의 관: 고리의 아래 어깨에서 흘러내려, 바로 다음 주면 그 주 고리 위의 틈을 따라 옆으로 가고, 더 먼 주면 날짜와 날짜 사이로 곧게 내려가 위에서 내려앉는다. j = 같은 쪽으로 가는 것 가운데 가까운 순서(먼 것이 더 위로 지난다) */
function flow(a,b,j,n){const dx=b[0]-a[0],dy=b[1]-a[1],same=Math.abs(dx)<8,sg=dx<-8?-1:1,A=Math.min(84,34+17*j)*Math.PI/180,D=(36-Math.min(2,j)*11)*Math.PI/180,td=same?1:-1,p=[a[0]+sg*13.2*Math.sin(A),a[1]+13.2*Math.cos(A)],q=[b[0]+td*sg*13.2*Math.sin(D),b[1]-13.2*Math.cos(D)],gy=b[1]-21-5.4*j,f=v=>v.toFixed(1);let c1,c2;
 if(n===1&&!same){c1=[a[0]+sg*(20+6*j),gy+5];c2=[b[0]-sg*Math.max(22,Math.abs(dx)*.4),gy-1]}else{const y=dy*(n===1?.42:.36);c1=[a[0]+sg*(24+4*j),a[1]+y];c2=[b[0]+td*sg*(24+4*j),b[1]-y]}
 return 'M'+f(p[0])+' '+f(p[1])+'C'+f(c1[0])+' '+f(c1[1])+' '+f(c2[0])+' '+f(c2[1])+' '+f(q[0])+' '+f(q[1])}
/* 구슬 줄: 길을 따라 7.4픽셀마다 하나. hit(x, y)인 자리는 비우고, 달력 밖으로 이어지는 쪽 끝(out: 1 = 끝, -1 = 처음)은 넷에 걸쳐 옅어진다. [옅기, 점들] 묶음으로 돌려준다 */
function beads(P,hit,out){const v=(P.match(/-?[\d.]+/g)||[]).map(Number),Q=[];for(let i=0;i<=160;i++){const t=i/160,u=1-t,c=k=>u*u*u*v[k]+3*u*u*t*v[k+2]+3*u*t*t*v[k+4]+t*t*t*v[k+6];Q.push([c(0),c(1)])}
 const L=lineAt(Q),n=Math.floor(L.L/7.4),o={};for(let i=0;i<=n;i++){const p=L.at(i*7.4);if(hit(p[0],p[1]))continue;const z=out>0?n-i:i,k=z<4?(z+1)/5:1;(o[k]=o[k]||[]).push('M'+jN(p[0])+' '+jN(p[1])+'h.01')}return Object.entries(o).map(([k,d])=>[+k,d.join('')]).sort((x,y)=>y[0]-x[0])}
function drawMonth(){const w=$('#mwrap'),ov=$('#mov'),g0=$('#calg');if(!w||!ov||!g0)return;const R=w.getBoundingClientRect(),G=g0.getBoundingClientRect(),k=R.width?w.offsetWidth/R.width:1,k2=R.height?w.offsetHeight/R.height:1,WW=w.offsetWidth,HH=w.offsetHeight;ov.setAttribute('width',WW);ov.setAttribute('height',HH);ov.setAttribute('viewBox','0 0 '+WW+' '+HH);
 const rel=r=>[(r.left-R.left)*k,(r.top-R.top)*k2,(r.right-R.left)*k,(r.bottom-R.top)*k2],mid=e=>{const r=rel(e.getBoundingClientRect());return[(r[0]+r[2])/2,(r[1]+r[3])/2]},at=s=>{const e=w.querySelector('.cdy[data-md="'+s+'"] .dn');return e&&mid(e)};
 const first=CALM+'-01',st=wkStart(first),C0=g0.querySelectorAll('.cdy'),last=addD(st,C0.length-1),colX=s=>{const r=C0[(pd(s).getDay()+6)%7].getBoundingClientRect();return (r.left-R.left+r.width/2)*k},top=(G.top-R.top)*k2+30,bot=(G.bottom-R.top)*k2-4;let g='',OB=null;
 /* 비켜 갈 자리: 고리(동그라미)와 글자(네모) */
 const obs=()=>{const C=[],B=[],rg=document.createRange();C0.forEach(c=>{const d=c.querySelector('.dn'),[x,y]=mid(d);if(c.matches('.gd,.now,.sel'))C.push([x,y]);else B.push([x-9,y-7,x+9,y+7]);
   {const f=c.querySelector('.gf');if(f)B.push(rel(f.getBoundingClientRect()))}
   c.querySelectorAll('.el:not(.sp0)').forEach(e=>{const z=rel(e.getBoundingClientRect());if(e.matches('.wk,.ckel,.more')){rg.selectNodeContents(e.querySelector('.tx')||e);z[2]=Math.min(z[2],rel(rg.getBoundingClientRect())[2])}B.push(z)})});
  return(x,y)=>C.some(c=>Math.hypot(x-c[0],y-c[1])<16)||B.some(b=>x>b[0]-4&&x<b[2]+4&&y>b[1]-3.4&&y<b[3]+3.4)};
 /* 이 달 안에서 이어지는 목표마다: 몇 주 아래인지(n), 같은 쪽으로 가는 것 가운데 몇 번째로 가까운지(j) */
 const wkOf=s=>Math.floor(dd(st,s)/7),FG=ddSorted().filter(x=>x.d>TODAY&&TODAY>=st&&x.d<=last).map(x=>{const n=wkOf(x.d)-wkOf(TODAY),c=dd(st,x.d)%7-dd(st,TODAY)%7;return{id:x.id,n,s:c<0?-1:1,c:Math.abs(c)}}),RK={};FG.forEach(o=>{const G=FG.filter(p=>p.n===o.n&&(o.n===0||p.s===o.s)).sort((p,q)=>p.c-q.c);RK[o.id]={n:o.n,j:G.indexOf(o)}});
 ddSorted().filter(x=>x.d>TODAY).forEach((x,i)=>{const inT=TODAY>=st&&TODAY<=last,inD=x.d>=st&&x.d<=last;if(!inT&&!inD&&!(TODAY<st&&x.d>last))return;
  let a=inT?at(TODAY):[colX(TODAY),top],b=inD?at(x.d):[colX(x.d),bot+2];if(!a||!b)return;const full=inT&&inD,A='data-mdp="'+esc(x.id)+'" data-full="'+full+'"';
  /* 이 달 안에서 이어지면 젤리 관, 다른 달로 나가거나 들어오면 작은 유리구슬 줄 */
  if(full){const K=RK[x.id]||{n:1,j:0},gf=w.querySelector('.cdy[data-md="'+x.d+'"] .gf');/* 관이 오른쪽 어깨로 내려오면 얼굴은 왼쪽 어깨에 */if(gf)gf.classList.toggle('l',K.n>0&&(b[0]<a[0]-8||Math.abs(b[0]-a[0])<8));const P=K.n?flow(a,b,K.j,K.n):arch(a,b,K.j);g+=jLine(P,4.6,col(x.c),{D:jSide(P,4.6),op:1,m:'class="jb" '+A});return}
  OB=OB||obs();g+='<g class="jd2" style="--j:'+col(x.c)+'" opacity="0.5">'+beads(curve(a,b,i,inT?18:0,inD?18:0),OB,inD?-1:1).map(([o,d],j)=>'<path class="jb"'+(j?'':' '+A)+(o<1?' stroke-opacity="'+o+'"':'')+' d="'+d+'"/><path class="jv" stroke-opacity="'+(o*.8).toFixed(2)+'" transform="translate(-.5 -.7)" d="'+d+'"/>').join('')+'</g>'});
 ov.innerHTML=g}
/* 년 ↔ 월: 시점이 다가가고 물러나듯 */
const EASE='cubic-bezier(.2,.8,.2,1)';
function zoomToMonth(el,ym){const r0=el?el.getBoundingClientRect():null;CALV='m';CALM=ym;CALD=ym===TODAY.slice(0,7)?TODAY:ym+'-01';render();calTop();if(!r0||!$('#calg').animate)return;
 const g=$('#mwrap'),r1=g.getBoundingClientRect();try{g.animate([{transformOrigin:'0 0',transform:'translate('+(r0.left-r1.left)+'px,'+(r0.top-r1.top)+'px) scale('+(r0.width/r1.width)+','+(r0.height/r1.height)+')'},{transformOrigin:'0 0',transform:'none'}],{duration:380,easing:EASE}).onfinish=()=>{if(CALV==='m')drawMonth()};const dl=$('#dayl');dl&&dl.animate([{transform:'translateY(16px)'},{transform:'none'}],{duration:320,delay:120,easing:EASE,fill:'backwards'})}catch(e){}}
function zoomToYear(){const g0=$('#mwrap'),r0=g0?g0.getBoundingClientRect():null,ym=CALM;CALV='y';YFOC=ym;render();calTop();const C=$('#mapw'),m=C&&C.querySelector('[data-ym="'+ym+'"]');if(!m||!r0)return;
 const r1=m.getBoundingClientRect(),Cr=C.getBoundingClientRect(),s=r0.width/r1.width,ox=r1.left-Cr.left,oy=r1.top-Cr.top,tx=r0.left-Cr.left-s*ox,ty=r0.top-Cr.top-s*oy;
 try{const an=C.animate([{transformOrigin:'0 0',transform:'translate('+tx+'px,'+ty+'px) scale('+s+')'},{transformOrigin:'0 0',transform:'none'}],{duration:420,easing:EASE});an.onfinish=()=>{if(CALV==='y'){drawMap();markStuck()}}}catch(e){}}

/* ── 챙김: 언제까지 무엇을 해 둘 일. 오늘 화면의 '챙길 것'과 달력의 그 날짜에 보인다 ── */
const ckOn=s=>S.ck.filter(x=>x.d===s);
const ckLeft=x=>{if(x.done)return '다 했어요';const n=dd(TODAY,x.d);return n>0?'D-'+n:n===0?'오늘까지':(-n)+'일 지남'};
function ckRow(x){const late=!x.done&&x.d<TODAY;return '<div class="ckr'+(x.done?' done':'')+(late?' late':'')+'"><button class="ckb" data-ckt="'+esc(x.id)+'" aria-pressed="'+!!x.done+'" aria-label="'+esc(x.t)+(x.done?' 다 한 것 취소':' 다 했어요')+'"><i>'+CHECK+'</i></button><button class="nm" data-open="ck:'+esc(x.id)+'"><b>'+esc(x.t)+'</b><small>'+esc(mdK(x.d))+'까지'+(x.memo?' · '+esc(x.memo):'')+'</small></button><span class="ckd">'+ckLeft(x)+'</span></div>'}
/* 오늘 화면: 아직 안 한 것(기한 지난 것 먼저) + 오늘 다 한 것 */
function ckTodayHTML(){const L=S.ck.filter(x=>!x.done||x.done===TODAY).sort((a,b)=>(a.done?1:0)-(b.done?1:0)||(a.d<b.d?-1:a.d>b.d?1:0));if(!L.length)return '';
 return '<div class="lh"><h2>할 일</h2></div><div class="ql">'+L.map(ckRow).join('')+'</div>'}
function ckSheet(arg){const[id,dt]=arg.split('|'),nw=id==='new',x=nw?{t:'',d:isDate(dt)?dt:addD(TODAY,7),memo:''}:S.ck.find(y=>y.id===id);if(!x)return null;
 let h=hd('할 일',nw?'새 할 일':x.t)+'<div class="shb" id="ckf" data-id="'+esc(nw?'new':id)+'">';
 h+='<label class="fl"><span>무엇을</span><input class="inp" id="ckt" maxlength="60" value="'+esc(x.t)+'" placeholder="예: 서류 내기" autocomplete="off"></label>';
 h+='<div class="fl"><span>언제까지</span><input class="inp" id="ckd" type="date" value="'+esc(x.d)+'" aria-label="언제까지"><div class="chips">'+[[0,'오늘'],[1,'내일'],[7,'일주일 뒤'],[30,'한 달 뒤']].map(o=>'<button type="button" data-ckq="'+o[0]+'">'+o[1]+'</button>').join('')+'</div></div>';
 h+='<label class="fl"><span>메모</span><textarea class="inp" id="ckm" maxlength="400" placeholder="선택">'+esc(x.memo||'')+'</textarea></label>';
 if(!nw)h+='<div class="rowsw"><span class="m"><b>다 했어요</b>'+(x.done?'<span>'+esc(mdK(x.done))+'에 했어요</span>':'')+'</span><button class="sw'+(x.done?' on':'')+'" role="switch" aria-checked="'+!!x.done+'" id="ckdone" aria-label="다 했어요"></button></div>';
 h+='<button class="btn" id="cksave">'+(nw?'더하기':'저장')+'</button>'+(nw?'<p class="fine">달력 탭의 \'할 일\'과 그 날짜에 보여요.</p>':'<button class="btn warn" id="ckdel">할 일 지우기</button>');
 return h+'</div>'}
function ckSave(){const f=$('#ckf'),id=f.dataset.id,t=$('#ckt').value.trim(),d=$('#ckd').value,memo=$('#ckm').value.trim(),dn=!!$('#ckdone')&&swOn('ckdone');
 if(!t){toast('할 일을 적어 주세요');$('#ckt').focus();return}if(!isDate(d)){toast('언제까지인지 골라 주세요');return}
 commit(s=>{if(id==='new')s.ck.push({id:uid('k'),t,d,memo,at:new Date().toISOString()});else{const x=s.ck.find(y=>y.id===id);if(x){x.t=t;x.d=d;x.memo=memo;if(dn){if(!x.done)x.done=TODAY}else delete x.done}}});
 haptic();closeSheet();petShow('todo','#6FEFC9','ok');toast(id==='new'?'할 일을 더했어요 · '+mdK(d)+'까지':'저장했어요')}
function ckToggle(id){const x=S.ck.find(y=>y.id===id);if(!x)return;const on=!x.done;haptic();commit(s=>{const y=s.ck.find(z=>z.id===id);if(y){if(on)y.done=TODAY;else delete y.done}});if(SHEET.length)refreshSheet();popEl($('[data-ckt="'+id+'"] i'));if(on)petShow('todo','#6FEFC9','ok')}
