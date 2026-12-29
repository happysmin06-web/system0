/* ───── 탐험과 실험(11.8) ───── 앱의 구성요소에 관심을 보이고, 유리 뒤와 배경 속으로도 간다.
   요일 글자를 건반처럼 밟기 · 큰 시계 테두리를 굴러 지금 시각까지 가기 · 목표 선 미끄럼틀 · 기록 그래프 등산 · 유리 뒤에서 입김 불고 낙서 · 배경 속 지평선까지 가기 · 중력 뒤집기 · 플라스크 실험.
   c.zb = 카드 뒤에 있음 · P.sc = 멀리 있어 작게 보이는 정도 · P.tl = 몸째 기운 각. 걸음이 끊기면 모두 저절로 돌아온다(exStep) */
const petBack=on=>{const P=PET;P.zb=on?1:0;P.el.classList.toggle('bhd',!!on)},exStep=d=>{const P=PET;if(P.zb&&!(P.c&&P.c.zb))petBack(0);if(P.sc!==1&&!(P.c&&P.c.far)){P.sc+=(1-P.sc)*Math.min(1,d*14);if(Math.abs(1-P.sc)<.01)P.sc=1}},exTo=(c,m,p)=>{c.m=m;c.t0=c.t;if(p)petP(p)},exWalk=(c,d,x,v)=>{/* 공중 걸음 안에서 걷기 */const P=PET,s=x>P.x?1:-1,q=Math.min(Math.abs(x-P.x),v*d);P.x+=s*q;P.r+=s*q/P.R;P.gv=v;P.f+=q*PTAU/(catStride(v)*P.sc);return Math.abs(x-P.x)<.5};
/* 글자나 그림이 밟힌 만큼 튄다 */
const exKey=(e,k)=>{if(!e||!e.animate||RM)return;const c=e.closest('.now,.gd,.on')?{}:{color:'#FFCB52'};e.animate([Object.assign({translate:'0 0'},c),Object.assign({translate:'0 '+(k||5)+'px',offset:.22},c),{translate:'0 -3px',offset:.55},{translate:'0 0'}],{duration:420,easing:'ease-out'})};
/* 딛고 있는 곳 바로 밑의 글자와 그림(건반): 가운데가 윗변에서 6~48 아래, 너비 90 아래 */
function exKeys(d){if(d.dial)return [];const T=d.id==='nav'?$$('#nav [data-v]'):d.el.id==='calg'?$$('#calg .wd:not(.wkh)'):$$(':scope b,:scope .tic,:scope .tag,:scope small,:scope .mini i,:scope button',d.el),o=[];T.forEach(e=>{const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=(d.id==='nav'?r.top+r.height*.35:r.top+r.height/2)-d.y;if(r.width>3&&r.width<(d.id==='nav'?140:96)&&y>5&&y<50&&x>d.x0-12&&x<Math.min(d.x1,d.xp||1e9)+12)o.push({e,x})});o.sort((a,b)=>a.x-b.x);return o.filter((k,i)=>!i||k.x-o[i-1].x>17)}
Object.assign(PSK,{
 /* 건반: 글자에서 글자로 깡충깡충. 밟힌 글자는 노랗게 튄다 */
 keys(c,d){const P=PET,R=P.R;if(!c.on){c.on=1;const a=petHere();c.a=a;c.K=exKeys(a);if(c.K.length<2){petNext();return}const l=P.x>(a.x0+a.x1)/2;if(l)c.K.reverse();c.i=0;c.b=P.y;c.x0=P.x;c.t0=c.t;P.dir=l?-1:1;c.T=Math.max(.30,Math.min(.55,Math.abs(c.K[0].x-P.x)/190));petP('crouch');return}
  const k=c.K[c.i];if(!k){P.y=c.b;c.b=null;petNext();return}const u=(c.t-c.t0-.09)/c.T;if(u<0){P.q+=(.86-P.q)*Math.min(1,d*22);return}if(!c.up){c.up=1;petP('pnc');P.vq=4}if(u<1){P.x=c.x0+(k.x-c.x0)*u;P.r+=(k.x-c.x0)/c.T*d/R;P.y=c.b-4*(13+Math.abs(k.x-c.x0)*.16)*u*(1-u);return}
  P.x=k.x;P.y=c.b;P.vq=-5;exKey(k.e,5);haptic();c.i++;c.x0=P.x;c.t0=c.t;c.up=0;petP('crouch');const n=c.K[c.i];if(n)c.T=Math.max(.27,Math.min(.5,Math.abs(n.x-P.x)/170))},
 /* 큰 시계 테두리를 굴러서 지금 시각까지. 거기 앉아 있다가 미끄러져 떨어진다 */
 orbit(c,d){const P=PET,R=P.R;if(!c.S){const t=$('#dial .trk');if(!t){petNext();return}petGo();c.S=petHere();c.x1=P.x;const b=t.getBoundingClientRect();c.cx=b.left+b.width/2;c.cy=b.top+b.height/2;c.D=b.width/2+R;c.th=0;c.go=1;c.m=0;c.t0=c.t;const m=(physNow().m%720)/720*2*Math.PI;c.e=m>Math.PI*1.06?m-2*Math.PI:m;P.dir=c.e<0?-1:1;c.r0=P.r;P.r=Math.round(P.r/PTAU)*PTAU;petP('sniff');return}
  const u=c.t-c.t0,put=()=>{P.x=c.cx+c.D*Math.sin(c.th);P.y=c.cy-c.D*Math.cos(c.th);P.tl=c.th};
  if(c.m===0){P.x+=(c.cx-P.x)*Math.min(1,d*6);if(u>.8)exTo(c,1,'walk');return}
  if(c.m===1){const s=c.e<0?-1:1,l=Math.abs(c.e-c.th)*c.D,v=Math.min(76,Math.sqrt(2*150*l)+5)*Math.min(1,u/.4),q=Math.min(l,v*d);c.th+=s*q/c.D;P.r+=s*q/R;P.gv=v;P.f+=q*PTAU/catStride(v);put();if(l<.6)exTo(c,2,'csit');return}
  if(c.m===2){put();if(u>3.4){const a=c.th;/* 고개를 넘으면 미끄러진다 */petDrop(Math.sin(a)*70,P.y,Math.abs(a)>1.6?0:-90)}}},
 /* 달력의 목표 선: 뛰어내려 선을 타고 미끄러진다 */
 rail(c,d){const P=PET,R=P.R;if(!c.S){const L=exRails(),e=L[Math.floor(Math.random()*L.length)];if(!e){petNext();return}petGo();c.S=petHere();c.x1=P.x;const n=e.getTotalLength()/2,M=e.getScreenCTM(),A=[];for(let i=0;i<=40;i++){const q=e.getPointAtLength(n*i/40).matrixTransform(M);A.push([q.x,q.y])}/* 선은 굵은 띠라서 길이의 절반이 윗변이다. 왼쪽에서 오른쪽으로 */if(A[0][0]>A[40][0])A.reverse();c.A=flySpl(A.filter((q,i)=>i%4===0));c.g=e.closest('g');c.go=1;c.m=0;c.t0=c.t;c.x0=P.x;c.y0=P.y;c.T=.62;P.dir=1;P.vq=5;petP('pnc');return}
  const u=c.t-c.t0,at=l=>{const q=flyAt(c.A,l);return[q[0],q[1]-R-3]};
  if(c.m===0){const v=Math.min(1,u/c.T),q=at(0);P.x=c.x0+(q[0]-c.x0)*v;P.y=c.y0+(q[1]-c.y0)*v-4*22*v*(1-v);if(v===1){exTo(c,1,'loaf');c.l=0;c.v=40;P.vq=-5;haptic();c.g&&c.g.animate&&c.g.animate([{translate:'0 0'},{translate:'0 3px',offset:.3},{translate:'0 -1px',offset:.7},{translate:'0 0'}],{duration:340})}return}
  c.v=Math.min(190,c.v+150*d);c.l+=c.v*d;const q=at(Math.min(c.A.len,c.l)),w=at(Math.min(c.A.len,c.l+4)),a=Math.atan2(w[1]-q[1],w[0]-q[0]);P.x=q[0];P.y=q[1];P.tl+=((c.l<c.A.len-4?a:P.tl)-P.tl)*Math.min(1,d*14);if(c.l>=c.A.len)petDrop(c.v*.9,P.y,-190)},
 /* 기록 그래프 등산: 점에서 점으로 걷고, 막대에서 막대로(숫자를 밟는 자리로도) 뛴다. 가장 높은 데에 깃발을 꽂고, 마지막 기록에 앉아 쉰다. w:'d' = 달력 날짜를 징검다리처럼 밟고 오늘까지 */
 ridge(c,d){const P=PET,R=P.R;if(c.S){/* 화면이 넘어가거나 그래프가 사라지면 떨어진다 */const e=c.A[0].s,y=e.isConnected&&!e.closest('[hidden]')?e.getBoundingClientRect().top:1e9;if(Math.abs(y-c.sy)>3){petDrop(0,P.y,0);return}}else{const A=c.w==='d'?exDays():exRidge();if(!A||A.length<2){petNext();return}petGo();c.S=petHere();c.x1=P.x;c.A=A;c.bar=A[0].bar;c.go=1;c.i=0;c.m=0;c.t0=c.t;c.x0=P.x;c.y0=P.y;c.sy=A[0].s.getBoundingClientRect().top;c.fl=c.w==='d'?1:0;const h=q=>q.h==null?q.y:q.h;let b=0;A.forEach((q,i)=>{if(h(q)<h(A[b]))b=i});c.top=b;c.T=.6;P.dir=A[0].x<P.x?-1:1;P.vq=5;petP('pnc');return}
  const u=c.t-c.t0,A=c.A,q=A[c.i],leap=(x,y,T,h)=>{const v=Math.min(1,u/T);P.x=c.x0+(x-c.x0)*v;P.y=c.y0+(y-R-c.y0)*v-4*h*v*(1-v);return v===1},on=()=>{P.x=q.x;P.y=q.y-R;c.x0=P.x;c.y0=P.y;P.vq=-4;exKey(q.e,c.bar?3:2)},nx=()=>{if(c.i===c.top&&!c.fl){c.fl=1;c.pr='flag';exTo(c,3,'plant');return}if(c.i>=A.length-1){exTo(c,4,'csit');return}c.i++;P.dir=1;const j=c.bar||A[c.i].up||A[c.i-1].up;exTo(c,j?0:2,j?'pnc':'hike');c.T=Math.max(.34,Math.min(.6,Math.abs(A[c.i].x-P.x)/80));if(!c.bar)c.pr='pack'};
  if(c.m===0){if(u>=0&&leap(q.x,q.y,c.T,c.i?16:26)){on();haptic();exTo(c,1,'crouch')}return}
  if(c.m===1){if(u>.16)nx();return}
  if(c.m===2){const o=A[c.i-1],L=Math.max(1,q.x-o.x),v=Math.min(1,(P.x-o.x+40*d)/L);P.x=o.x+L*v;P.y=o.y+(q.y-o.y)*v-R;P.r+=40*d/R;P.gv=40;P.f+=40*d*PTAU/catStride(40);P.tl+=(Math.atan2(q.y-o.y,L)*.7-P.tl)*Math.min(1,d*8);if(v===1){on();nx()}return}
  if(c.m===3){P.tl*=Math.exp(-d*8);if(u>3.1){c.pr='';nx()}return}
  P.tl*=Math.exp(-d*8);if(u>3.2)petDrop(60,P.y,-170)},
 /* 유리 뒤로: 카드 윗변을 넘어 뒤로 내려간다. 거기서 킁킁거리고, 유리를 톡톡 두드리고, 입김을 불어 낙서하고 나온다 */
 glass(c,d){const P=PET,R=P.R;if(!c.S){const a=petHere(),b=a.el.getBoundingClientRect(),y=Math.min(b.bottom,petNav().y-4)-R-6;if(a.id!=='c'||a.dial||y-P.R<a.y+10){petNext();return}petGo();c.S=a;c.x1=P.x;c.go=1;c.zb=1;c.lo=b.left+R+12;c.hi=b.right-R-12;c.fl=y;c.m=0;c.t0=c.t;c.vy=-330;P.dir=P.x<innerWidth/2?1:-1;P.vq=5;petP('pnc');return}
  const u=c.t-c.t0;if(c.pk===1&&c.m>0&&c.m<7){c.pk=2;P.vq=5;exTo(c,8,'warn');return}if(c.m===8){if(u>.7){c.vy=-Math.sqrt(3800*(P.y-(c.S.y-R)+30));exTo(c,7,'pnc');P.vq=6}return}if(c.m===0){c.vy+=1900*d;P.y+=c.vy*d;if(c.vy>0&&!P.zb)petBack(1);if(P.y>=c.fl){P.y=c.fl;P.vq=-6;petDip(c.S,1.6);c.tx=Math.max(c.lo,Math.min(c.hi,P.x+P.dir*(56+Math.random()*70)));exTo(c,1,'sniffw')}return}
  if(c.m===1){if(exWalk(c,d,c.tx,34))exTo(c,2,'csit');return}if(c.m===2){if(u>1.1){exTo(c,3,'paw');c.n=0}return}
  if(c.m===3){const n=Math.floor(u/1.05+.56);if(n>c.n&&n<4){c.n=n;exTap(P.x+P.dir*R*.75,P.y-R*.1);petDip(c.S,-1);haptic()}if(u>3.2){exTo(c,4,'blow0');c.fg=0}return}
  if(c.m===4){if(u>.35&&!c.fg){c.fg=1;exFog(P.x+P.dir*R*.6,P.y-R*.5)}if(u>1.9){exTo(c,5,'paint');c.dw=exFogDraw()}return}
  if(c.m===5){const v=Math.min(1,u/2.4);if(c.dw)c.dw(v);if(u>2.6)exTo(c,6,'csit');return}
  if(c.m===6){if(u>1.4){c.vy=-Math.sqrt(3800*(P.y-(c.S.y-R)+30));exTo(c,7,'pnc');P.vq=6}return}
  c.vy+=1900*d;P.y+=c.vy*d;if(P.zb&&(c.vy>=0||P.y<c.S.y-R-3))petBack(0);if(c.vy>0&&P.y>=c.S.y-R){c.x1=petIn(c.S,P.x);c.r0=Math.round(P.r/PTAU)*PTAU;pskOn(c,5)}},
 /* 배경 속으로: 카드 뒤로 멀리 뛰어 지평선(산등성이 · 구름 끝)에 내려선다. 멀어서 조그맣다. 느린 중력으로 껑충거리고, 별을 보다 돌아온다 */
 far(c,d){const P=PET,R=P.R,G=c.G;if(!c.S){const a=petHere();c.G=exHorizon();if(!c.G){petNext();return}petGo();c.S=a;c.nv=a.id==='nav';c.x1=P.x;c.go=1;c.far=1;c.zb=1;c.m=0;c.t0=c.t;c.y0=P.y;c.x0=P.x;{const w=c.G.b-c.G.a;c.tx=c.G.a+w*(.2+Math.random()*.6)}P.dir=c.tx<P.x?-1:1;petP('wig');return}
  const u=c.t-c.t0,Z=.44,gy=x=>c.G.f(x);if(c.pk===1&&c.m>1&&c.m<6){c.pk=2;P.vq=5;c.pr='';P.y=gy(P.x)-R;exTo(c,8,'warn');return}if(c.m===8){if(u>.7){c.x0=P.x;c.y0=P.y;P.vq=6;exTo(c,6,'pnc')}return}if(c.m===0){if(u>.9){P.vq=6;exTo(c,1,'pnc')}return}
  if(c.m===1){const v=Math.min(1,u/1.5),y=gy(c.tx)-R;P.x=c.x0+(c.tx-c.x0)*v;P.y=c.y0+(y-c.y0)*v-4*Math.max(70,(c.y0-y)*.2+110)*v*(1-v);P.sc=1+(Z-1)*pss(v*1.15);if(v>.32&&!P.zb)petBack(1);if(v===1){P.vq=-5;c.n=0;c.x2=Math.max(c.G.a,Math.min(c.G.b,c.tx+(c.tx<(c.G.a+c.G.b)/2?1:-1)*(50+Math.random()*50)));P.dir=c.x2<P.x?-1:1;exTo(c,2,'walk')}return}
  if(c.m===2){const e=exWalk(c,d,c.x2,15);P.y=gy(P.x)-R;P.tl+=(Math.max(-.7,Math.min(.7,Math.atan2(gy(P.x+3)-gy(P.x-3),6)))-P.tl)*Math.min(1,d*8);if(e)exTo(c,3,'csit');return}
  if(c.m===3){if(u>1.3){c.x0=P.x;c.y0=P.y;exTo(c,4,'pnc')}return}
  /* 껑충: 여긴 중력이 약하다 */if(c.m===4){const T=1.7,n=Math.floor(u/T),v=(u%T)/T,x=c.x0+P.dir*-26*(n+v);if(n>=3){P.vq=-4;c.ex=c.ex==null?Math.random()<.5:c.ex;exTo(c,5,c.ex?'pour':'gaze');c.pr=c.ex?'flask':'met';c.cl=exHue();return}if(n!==c.n){c.n=n;P.vq=5}P.x=Math.max(c.G.a,Math.min(c.G.b,x));P.y=gy(P.x)-R-4*30*v*(1-v);return}
  if(c.m===5){if(c.ex&&u>3&&!c.bm){c.bm=1;exBoom(c.cl);const b=$('#bgx');if(b&&b.animate&&!RM)b.animate([0,1.6,-1.6,1,-1,.5,0].map(x=>({translate:x+'px 0'})),{duration:420})}if(u>(c.ex?5.4:4.2)){c.pr='';c.x0=P.x;c.y0=P.y;P.vq=6;exTo(c,6,'pnc')}return}
  const s=c.nv?petNav():c.S,v=Math.min(1,u/1.35),x=petIn(s,c.x1),y=s.y-R;P.x=c.x0+(x-c.x0)*v;P.y=c.y0+(y-c.y0)*v-4*Math.max(80,(y-c.y0)*.15+90)*v*(1-v);P.sc=Z+(1-Z)*pss(v*1.1);P.tl*=Math.exp(-d*6);if(v>.5&&P.zb)petBack(0);if(v===1){P.sc=1;c.S=s;c.r0=Math.round(P.r/PTAU)*PTAU;pskOn(c,6)}},
 /* 중력 뒤집기: 위로 떨어져 카드 밑면을 거꾸로 걷다가, 중력이 돌아오면 철퍼덕 떨어진다 */
 flip(c,d){const P=PET,R=P.R;if(!c.S){const U=exRoof(petHere(),P.x);if(!U){petNext();return}petGo();c.S=petHere();c.x1=P.x;c.U=U;c.yb=U.el.getBoundingClientRect().bottom+R;c.go=1;c.m=0;c.t0=c.t;c.y0=P.y;petP('sniff');return}
  const u=c.t-c.t0,yb=c.U.el.isConnected?c.U.el.getBoundingClientRect().bottom+R:1e9;if(Math.abs(yb-c.yb)>4){petDrop(0,P.y,0);return}
  if(c.m===0){if(u>.9){exTo(c,1,'fly');c.vy=0;P.vq=5}return}
  if(c.m===1){c.vy-=1100*d;P.y+=c.vy*d;P.tl=Math.PI*pss((c.y0-P.y)/Math.max(60,(c.y0-c.yb)*.8));if(P.y<=c.yb){P.y=c.yb;P.tl=Math.PI;P.vq=-6;haptic();const b=c.U.el.getBoundingClientRect(),lo=b.left+R+14,hi=b.right-R-14;petDip(c.U,-2);c.tx=Math.max(lo,Math.min(hi,P.x+(P.x-lo<hi-P.x?1:-1)*(70+Math.random()*70)));/* 거꾸로라 보는 쪽도 뒤집힌다 */P.dir=c.tx>P.x?-1:1;exTo(c,2,'walk')}return}
  P.tl=Math.PI;if(c.m===2){if(exWalk(c,d,c.tx,40)){exTo(c,3,'csit')}return}
  if(c.m===3){if(u>2.6){exTo(c,4,'fly');petDip(c.U,1)}return}if(u>.12){petDrop(P.dir*-20,P.y,20)}},
 /* 플라스크 실험: 붓고, 부글부글, 펑. 몸빛이 바뀌고, 털면 돌아온다 */
 lab(c,d){const P=PET;if(!c.on){c.on=1;c.cl=exHue();petP('pour')}if(c.t>3.0&&!c.bm){c.bm=1;exBoom(c.cl);if(P.srf&&P.srf.id==='c'&&P.srf.el.animate&&!RM)P.srf.el.animate([0,2,-2,1.6,-1.6,.8,0].map(x=>({translate:x+'px 0'})),{duration:380})}if(c.t>4.9)petNext()}});
const exHue=()=>[PQ.mint,PQ.pink,PQ.sky,PQ.vio,PQ.grn][Math.floor(Math.random()*5)],exBoom=k=>{const P=PET;P.vq=-9;P.col=k;haptic();petP('dizzy')};
/* 유리 뒤나 배경 속에 있는 친구를 건드리면 알아챈다(화면을 막지는 않는다) */
document.addEventListener('touchstart',v=>{const P=PET,c=P.c,q=v.touches&&v.touches[0];if(q&&c&&P.zb&&(c.k==='glass'||c.k==='far')&&!c.pk&&Math.hypot(q.clientX-P.x,q.clientY-(P.y+P.R*(1-P.sc)))<(c.far?30:36))c.pk=1},{passive:true,capture:true});
/* 유리를 두드린 자국 · 입김 · 입김 위의 낙서 */
function exTap(x,y){const e=funOnce('ptp');e.style.left=x+'px';e.style.top=y+'px';e.className='';void e.offsetWidth;e.className='on'}
const funOnce=id=>{let e=$('#'+id);if(!e){e=document.createElement('i');e.id=id;e.setAttribute('aria-hidden','true');document.body.appendChild(e)}return e};
function exFog(x,y){const K=Object.keys(PDW),k=psnPick(K.map(q=>['d:'+q,1]),3).slice(2)||K[0];psnSee('d:'+k);const e=funEl('pfg','<svg viewBox="0 0 64 48">'+PDW[k].map(p=>'<path d="'+p+'" pathLength="100"/>').join('')+'</svg>');e.style.left=(x-48)+'px';e.style.top=(y-40)+'px';requestAnimationFrame(()=>e.classList.add('on'));funOn(fast=>{e.classList.add(fast?'wipe':'off');setTimeout(()=>{e.hidden=true},fast?300:1700)},13)}
const exFogDraw=()=>{const L=[...$$('#pfg path')],n=L.length;return v=>L.forEach((p,i)=>{p.style.strokeDashoffset=(100*(1-pss(v*n-i))).toFixed(1);p.style.opacity=v*n>i?1:0})};
/* 배경마다의 지평선: 기록한 날의 별이 놓이는 그 선(#bgx .mr). 구름 배경은 구름 끝 */
const exPath=d=>{const s=$('#bgx .mtn');let e=s&&s.querySelector('.xr');if(s&&!e){e=document.createElementNS('http://www.w3.org/2000/svg','path');e.setAttribute('class','xr');e.setAttribute('fill','none');e.setAttribute('d',d);s.appendChild(e)}return e};
/* 산 배경은 별이 놓이는 봉우리가 탭 막대에 가려서, 그 뒤의 능선을 걷는다(그림에서 뽑아낸 선) */
const EXD='M-80 798L-73 797L-66 795L-60 788L-53 776L-46 776L-39 780L-32 792L-25 804L-18 808L-11 812L-5 813L2 813L9 811L16 805L23 800L30 800L37 800L44 800L50 799L57 797L64 797L71 797L78 794L85 791L92 795L98 797L105 799L112 801L119 798L126 796L133 786L140 783L146 787L153 791L160 801L167 804L174 806L181 806L188 804L194 800L201 794L208 792';
function exHorizon(){const du=bgOf()==='dusk',m=du?exPath(EXD):$('#bgx .mtn .mr'),W=innerWidth,H=$('#bgx').offsetHeight||innerHeight,b=petNav().y-14;let f=null;try{if(m&&m.getAttribute('d')){const M=m.getScreenCTM(),L=m.getTotalLength(),A=[];for(let i=0;i<=120;i++){const q=m.getPointAtLength(L*i/120).matrixTransform(M);if(q.x>-40&&q.x<W+40)A.push([q.x,q.y])}A.sort((p,q)=>p[0]-q[0]);if(A.length>4&&(du||A[0][0]<30&&A[A.length-1][0]>W-30))f=x=>{if(du&&(x<A[0][0]||x>A[A.length-1][0]))return 1e9;let i=0;while(i<A.length-2&&A[i+1][0]<x)i++;const p=A[i],q=A[i+1];return p[1]+(q[1]-p[1])*pc01((x-p[0])/((q[0]-p[0])||1))}}}catch(e){}if(!f&&bgOf()==='cloud')f=x=>H*.592+3*Math.sin(x*.05);if(!f)return null;
 /* 탭 막대에 가리지 않고 이어진 가장 긴 곳만 */let a=null,o=null;for(let x=24;x<=W-24;x+=4){if(f(x)<b){if(a==null)a=x;if(!o||x-a>o.b-o.a)o={f,a,b:x}}else a=null}return o&&o.b-o.a>36?o:null}
/* 지금 보이는 목표 선들(월 보기): 미끄러질 만큼 긴 것만 */
function exRails(){if(TAB!=='cal'||CALV!=='m')return [];const a=petSafe()+60,b=petNav().y-60;return $$('#mov .jl path.jb').filter(e=>{const r=e.getBoundingClientRect();return r.width>58&&r.top>a&&r.bottom<b})}
/* 지금 보이는 기록 그래프의 점이나 막대(종목 화면). 몸에 가릴 숫자가 있으면 그 숫자 위를 밟는다(up) */
function exRidge(){if(!SUB)return null;const R=PET.R,a=petSafe()+3*R,b=petNav().y-6;for(const s of $$('#tpb svg.tpc')){const r=s.getBoundingClientRect();if(r.top<a-20||r.bottom>b+30||r.width<200)continue;const B=[...s.querySelectorAll('.bar')],Q=B.length>1?B:[...s.querySelectorAll('.pt0:not(.dm)')],W=[...s.querySelectorAll('text:not(.cx)')].map(e=>{const q=e.getBoundingClientRect(),h=q.height*.2;return[q.left,q.top+h,q.right,q.bottom-h]}),L=Q.map(e=>{const q=e.getBoundingClientRect(),x=q.left+q.width/2,h=q.top+(B.length>1?1:q.height*.18);let y=h;for(let i=0;i<5;i++){const t=W.filter(w=>{const m=Math.max(w[0]-x,0,x-w[2]),n=Math.max(w[1]-y+R,0,y-R-w[3]);return m*m+n*n<R*R*.86}).map(w=>w[1]);if(!t.length)break;y=Math.min(...t)-2.5}return{x,y,h,up:h-y>3,e,bar:B.length>1,s}}).filter(q=>q.y>a&&q.y<b).sort((m,n)=>m.x-n.x);if(L.length>1)return L.slice(-14)}return null}
/* 이번 주 월요일부터 오늘까지의 날짜 숫자(월 보기). 세 날이 안 되면 지난주부터 */
function exDays(){if(TAB!=='cal'||CALV!=='m')return null;const D=$$('#calg .cdy'),t=D.findIndex(e=>e.classList.contains('now'));if(t<0)return null;let a=t-t%7;if(t-a<2)a-=7;if(a<0)a=t-t%7;const lo=petSafe()+3*PET.R,hi=petNav().y-20,L=D.slice(a,t+1).map(e=>{const n=e.querySelector('.dn'),r=n.getBoundingClientRect(),k=e.matches('.now,.gd,.sel');return{x:r.left+r.width/2,y:r.top+(k?0:7),e:n,bar:true,s:D[a]}});return L.length>2&&L.every(q=>q.y>lo&&q.y<hi)?L:null}
/* 머리 위의 카드 밑면 */
function exRoof(d,x){if(d.dial)return null;const R=PET.R,hi=Math.min(d.x1,d.xp||1e9),L=petCards().filter(s=>!s.dial&&!petSame(s,d)).map(s=>{const b=s.el.getBoundingClientRect(),l=Math.max(b.left+R+10,d.x0),r=Math.min(b.right-R-10,hi);return{id:'c',el:s.el,b,l,r}}).filter(s=>d.y-s.b.bottom>4*R+24&&d.y-s.b.bottom<640&&s.b.width>150&&s.r-s.l>50&&(x==null||x>=s.l-2&&x<=s.r+2));/* 머리 위에서 가장 가까운 것 */L.sort((p,q)=>q.b.bottom-p.b.bottom);const t=L[0];if(t)t.x=Math.max(t.l,Math.min(t.r,PET.x));return t||null}
Object.assign(PP,{
 /* 유리에 얼굴을 대고 후 */
 blow0:t=>{const u=ppl(t,.1,.4)-ppl(t,1.5,1.8);return pcs({hx:.10+.12*u,hy:-.20,sx:.05*u,arx:.30,ary:.22,brx:.44*u+.22*(1-u),bry:.04*u+.69*(1-u)})},
 /* 붓기 */
 pour:t=>{const u=ppl(t,.5,1.0),s=t>1.8?.02*Math.sin(t*50):0;return pj({hx:.10+s,hy:-.32,arx:.28,ary:-.10,brx:.56,bry:-.34-.08*u,alx:-.22,aly:.08,blx:-.12+.40*u,bly:.22-.06*u})}});
'blow0 pour'.split(' ').forEach(k=>PMX.add(k));
PRP.flask={f:(c,J,t,q)=>{const X=1.42,dn=()=>{/* 받침째로 땅에 놓는다 */c.save();c.translate(X,.70);c.scale(.80,.80);c.translate(-X,-1)},gc=PET.Lt?'rgba(64,80,120,.86)':'rgba(235,242,255,.9)',k=q&&q.cl||PQ.mint,b=pc01((t-1.0)/1.6),bm=t>3.0;dn();pjs(c,'M'+(X-.26)+' 1L'+(X-.16)+' .66M'+(X+.26)+' 1L'+(X+.16)+' .66M'+(X-.24)+' .66H'+(X+.24),.045,PET.Lt?'#5A6788':PQ.metal);if(!bm){/* 둥근 플라스크 */c.save();c.beginPath();c.arc(X,.36,.27,0,7);c.clip();c.fillStyle='rgba(200,220,255,.18)';c.fillRect(X-.3,0,.6,.7);const y=.60-.26*b;c.fillStyle=k;c.globalAlpha*=.88;c.beginPath();c.moveTo(X-.3,.7);c.lineTo(X-.3,y);for(let x=-.3;x<=.31;x+=.06)c.lineTo(X+x,y+.018*Math.sin(x*18+t*9)*(1+b));c.lineTo(X+.3,.7);c.fill();c.restore();c.strokeStyle=gc;c.lineWidth=.035;c.beginPath();c.arc(X,.36,.27,-1.15,4.29);c.stroke();c.beginPath();c.moveTo(X-.11,.115);c.lineTo(X-.11,-.10);c.moveTo(X+.11,.115);c.lineTo(X+.11,-.10);c.moveTo(X-.15,-.10);c.lineTo(X+.15,-.10);c.stroke();for(let i=0;i<5;i++){const z=(t*(1+b)+i*.2)%1;if(b<.1)break;c.fillStyle='rgba(255,255,255,'+(.8*(1-z)).toFixed(2)+')';c.beginPath();c.arc(X+.13*Math.sin(i*2.3+z*4),.52-z*(.5+.4*b),.022+.03*z,0,7);c.fill()}c.restore();/* 시험관 */const u=ppl(t,.5,1.0)-ppl(t,2.2,2.6);pat(c,J.brx+.05,J.bry,.25+1.25*u,()=>{c.strokeStyle=gc;c.lineWidth=.03;c.stroke(p2('M-.06 -.22V.12Q-.06 .20 0 .20T.06 .12V-.22'));c.fillStyle=PQ.yel;c.fillRect(-.045,.02-.10*(1-b),.09,.12)});if(u>.8){c.strokeStyle=PQ.yel;c.lineWidth=.035;c.beginPath();c.moveTo(J.brx+.27,J.bry+.02);c.quadraticCurveTo(X,J.bry+.02,X,.16);c.stroke()}return}
 /* 펑: 빛이 번쩍하고 연기가 뭉게뭉게 */const z=pc01((t-3.0)/1.7),e=1-Math.pow(1-z,2.6),w=1-(t-3.0)/.2,gl=(x,y,r,m)=>{const g=c.createRadialGradient(x,y,0,x,y,r);m.forEach(q=>g.addColorStop(q[0],q[1]));c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)};
 for(let i=0;i<17;i++){const a=i*2.4,u=Math.sqrt((i+.5)/17),x=X+Math.cos(a)*u*(.14+.86*e),y=.30+Math.sin(a)*u*(.12+.66*e)-.42*z*z,r=(.24+.34*e)*(1.1-.35*u),o=(.80-.25*u)*Math.pow(1-z,1.25),q=i%5===1?'#FFFFFF':i%2?k:'#E6ECFA';gl(x,y,r,[[0,pal(q,o)],[.55,pal(q,o*.72)],[1,pal(q,0)]])}
 if(w>0)gl(X,.3,1.45,[[0,'rgba(255,255,255,'+w.toFixed(2)+')'],[.3,'rgba(255,244,206,'+(.7*w).toFixed(2)+')'],[1,'rgba(255,240,200,0)']]);for(let i=0;i<7;i++){const a=-Math.PI*(.04+.153*i),r=1.35*Math.sqrt(z);psp(c,X+Math.cos(a)*r*.8,.2+Math.sin(a)*r+.9*z*z,.13*(1-z),i%2?'#FFF3C4':k,1-z)};c.restore()}};
/* 탐험 목록: [이름, 무게(d = 딛고 있는 곳), 걸음들]. 할 만한 곳까지 걸어가서 한다 */
const PXP=[
 ['x:keys',d=>exKeys(d).length>2?1.2:0,()=>[{k:'keys'},PO('csit',1600)]],
 ['x:orbit',d=>d.dial?2:0,()=>[{k:'orbit'}]],
 ['x:days',d=>d.id==='c'&&d.el.id==='calg'&&exDays()?1.6:0,()=>[PO('peek',800),{k:'ridge',w:'d'}]],
 ['x:rail',d=>d.id==='c'&&d.el.id==='calg'&&exRails().length?1.6:0,()=>[PO('peek',800),{k:'rail'}]],
 ['x:glass',d=>{if(d.id!=='c'||d.dial)return 0;const b=d.el.getBoundingClientRect();return b.width>150&&Math.min(b.bottom,petNav().y)-b.top>3*PET.R+18?1.5:0},()=>[PO('peek',900),{k:'glass'},PO('shk',900)]],
 ['x:far',d=>bgOf()&&(d.id==='nav'||d.x1-d.x0>150)?1.3:0,()=>[PO('csit',1200),{k:'far'},PO('shk',900)]],
 ['x:flip',d=>exRoof(d)?1.2:0,d=>[{k:'roll',x:exRoof(d).x,v:petPace()},{k:'flip'}]],
 ['x:lab',d=>d.x1-d.x0>110&&!d.dial?1:0,()=>[{k:'lab',pr:'flask'},PO('sniff',1300),PO('shk',1000)]]];
/* 탐험 하나. 방금까지 화면을 쓰던 중이면(2.5초) 하지 않고, 하나 하고 나면 22초는 거닌다 */
function petExplore(){const P=PET,n=Date.now(),a=petHere(),L=petSurf(),g=petCat();if(P.fun||P.bk||SUB||SHEET.length||S.live||n-P.tch<2500||n-(P.xpn||0)<22e3||Math.random()>(g==='study'||g==='focus'?.22:.36))return false;
 const O=PXP.map(x=>[x,L.filter(s=>x[1](s)>0)]).filter(x=>x[1].length),k=psnPick(O.map(x=>[x[0][0],x[0][1](x[1][0])]),3);if(!k)return false;const [x,D]=O.find(o=>o[0][0]===k),d=D.find(s=>petSame(s,a))||D.sort((p,q)=>Math.abs(p.y-a.y)-Math.abs(q.y-a.y))[0];psnSee(k);P.xpn=n;P.sk=0;
 return petRun([PO('stand',160)].concat(petWay(d,petIn(d,P.x),petPace(),[{k:'fn',f:()=>{const h=petHere();petRun((x[1](h)>0?x[2](h):petStop(h).slice(0,-1)).concat([PO('stand',300),{k:'fn',f:petCalm}]))}}])))}
