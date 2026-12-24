/* ───── 장난(11.7) ───── 점잖게 걷다가 가끔 한다. 화면에 보이는 것만 잠깐 달라지고 기록은 건드리지 않는다. 화면을 만지면 그 자리에서 모두 되돌린다.
   P.fun = {end(빨리) 되돌리는 법}. 한 번에 하나만 */
Object.assign(PP,{
 /* 두 팔로 머리 위에 들고 걷기 */
 carry:t=>Object.assign(pwlk(),{hx:.02,alx:-.26,aly:-.34,blx:-.22,bly:-.76,arx:.26,ary:-.34,brx:.22,bry:-.76}),
 holdup:t=>pj({hy:-.30,alx:-.26,aly:-.34,blx:-.22,bly:-.76,arx:.26,ary:-.34,brx:.22,bry:-.76}),
 pull1:t=>{const u=t<.16?pss(t/.16):1-pss((t-.16)/.3);return pj({hx:-.02,hy:-.33+.05*u,arx:.18,ary:-.36+.12*u,brx:.12,bry:-.80+.24*u,alx:-.25,aly:.10,blx:-.18,bly:.28})},
 dust:t=>{const s=Math.sin(t*17);return pj({hy:-.33,alx:-.20,aly:.12,blx:-.02,bly:.10+.07*s,arx:.20,ary:.12,brx:.04,bry:.10-.07*s})}});
'carry pull1'.split(' ').forEach(k=>PMX.add(k));'carry dust'.split(' ').forEach(k=>{PHOT[k]=1});
/* 낙서 그림: 64 × 48칸 */
const PDW={산:['M4 42L20 16L31 31L40 20L60 42','M46 12a5 5 0 1 0 .1 0'],웃음:['M32 6a18 18 0 1 0 .1 0','M25 20v3M39 20v3','M23 29q9 9 18 0'],하트:['M32 40C8 24 14 8 24 9c5 0 8 5 8 8c0-3 3-8 8-8c10-1 16 15-8 31'],별:['M32 5l7.6 14.4l16 2.6l-11.4 11.6l2.4 16l-14.6-7.2l-14.6 7.2l2.4-16l-11.4-11.6l16-2.6z'],꽃:['M32 46V26','M32 26c-8-2-10-14 0-14s8 12 0 14','M32 19c-12-6-14 8-4 7M32 19c12-6 14 8 4 7','M32 40c-7 0-10-4-11-8M32 40c7 0 10-4 11-8'],물고기:['M10 26c10-16 28-14 36 0c-8 14-26 16-36 0','M46 26l12-9v18z','M20 23v2','M28 17q6 9 0 18'],집:['M10 26L32 7L54 26','M16 22V44H48V22','M27 44V31H37V44'],고양이:['M16 40C10 24 16 16 20 16L17 5L27 13H37L47 5L44 16C48 16 54 24 48 40Z','M26 24v3M38 24v3','M29 32q3 3 3 0q0 3 3 0','M20 31l-11-2M20 34l-10 3M44 31l11-2M44 34l10 3'],시계:['M32 4a20 20 0 1 0 .1 0','M32 12V24L41 30']};
const petDocY=()=>{const P=PET;return P.y+(P.fix?scrollY:P.oy)},funKill=()=>{const F=PET.fun;if(F){PET.fun=null;clearTimeout(F.tm);F.end(true)}},funOn=(end,s)=>{funKill();const F={end};F.tm=setTimeout(()=>{if(PET.fun===F){PET.fun=null;F.end(false)}},s*1000);return PET.fun=F},funEl=(id,html)=>{let e=$('#'+id);if(!e){e=document.createElement('div');e.id=id;e.setAttribute('aria-hidden','true');document.body.insertBefore(e,PET.el)}e.getAnimations&&e.getAnimations().forEach(a=>a.cancel());e.className='';e.style.cssText='';e.innerHTML=html||'';e.hidden=false;return e};
/* 디딘 카드가 무게만큼 살짝 내려앉는다 */
const petDip=(s,k)=>{const e=s&&s.id==='c'&&s.el;if(!e||RM||!e.animate)return;e.animate([{translate:'0 0'},{translate:'0 '+(k||2).toFixed(1)+'px',offset:.32},{translate:'0 -.6px',offset:.7},{translate:'0 0'}],{duration:300,easing:'ease-out'})};
/* 들고 갈 만한 것: 딛고 있는 곳 바로 위에 떠 있는 작은 단추 */
const PST_={today:'#v-today .ib',cal:'#v-cal .ib,#v-cal [data-cal="today"]',rec:'#v-rec .ib,#v-rec .btn.sm'};
function petLoot(d){const R=PET.R;return $$(PST_[TAB]||'#nope').map(e=>{const r=e.getBoundingClientRect();return{e,r,x:r.left+r.width/2,dy:d.y-(r.top+r.height/2)}}).filter(q=>q.r.width>14&&q.r.width<132&&q.r.height<56&&q.dy>2*R+(q.e.matches('.ib')?13:q.r.height/2)-6&&q.dy<150&&q.x>d.x0-12&&q.x<d.x1+12&&q.r.top>petSafe()-20)}
/* 단추 하나를 손에 넣는다: 그 단추는 진짜 단추 그대로이고 자리만 옮긴다. 되돌리는 법도 여기서 정한다 */
function petTake(e){const P=PET,r=e.getBoundingClientRect(),ib=e.matches('.ib'),h=ib?26:r.height,w=ib?26:r.width,ex=r.left+r.width/2,ey=r.top+r.height/2+scrollY,L={e,ex,ey,h,w,on:1};e.style.willChange='translate';if(getComputedStyle(e).position==='static')e.style.position='relative';e.style.zIndex=9;
 const F=funOn(fast=>{P.lt=null;if(L.fell){/* 떨어뜨린 것은 화면 위에서 다시 떨어져 제자리로 */e.style.transition='none';e.style.translate='0px '+(-(ey-scrollY+60)).toFixed(0)+'px';e.style.rotate='0deg';void e.offsetWidth}e.style.transition='translate '+(L.fell?.62:fast?.24:.55)+'s cubic-bezier(.3,1.35,.5,1),rotate .3s';e.style.translate='0px 0px';e.style.rotate='0deg';setTimeout(()=>{if(P.lt&&P.lt.e===e)return;e.style.cssText=e.style.cssText.replace(/(translate|rotate|transition|will-change|z-index|position)\s*:[^;]*;?/g,'')},L.fell?680:fast?260:600);/* 들켰으면 시치미 */if(fast&&!L.fell&&P.mode==='rest'&&!petAir(P.c)&&!P.say&&!P.in)petRun([PO('groom',3000),{k:'fn',f:petCalm}])},20);F.hit={e,x:ex,y:ey-scrollY,w:Math.max(22,w/2+4),h:Math.max(22,h/2+4)};P.lt=L}
/* 딛고 있는 곳에 그대로 놓여 있어서 밀 수 있는 것(큰 시계 아래의 일정 단추) */
const petLedge=d=>{const e=TAB==='today'&&$('#tevb');if(!e||e.hidden||!e.offsetWidth)return null;const r=e.getBoundingClientRect();return d.id==='c'&&Math.abs(d.y-r.bottom)<16&&r.left>d.x0+40?e:null};
Object.assign(PSK,{
 /* 폴짝 뛰어 단추를 따 온다 */
 grab(c,d){const P=PET,R=P.R;if(!c.S){const e=c.el;if(!e.isConnected){petNext();return}const r=e.getBoundingClientRect();c.S=petHere();c.x1=P.x;c.go=1;c.b=P.y;c.H=petDocY()-R-(r.top+r.height/2+scrollY)-1;petP('crouch')}
  if(c.t<.17){P.q+=(.82-P.q)*Math.min(1,d*24);return}const G=1900,T=Math.sqrt(8*Math.max(8,c.H)/G),u=(c.t-.17)/T;if(!c.up){c.up=1;P.vq=5;petP('holdup')}if(u<1){P.y=c.b-4*c.H*u*(1-u);if(u>=.5&&!c.got){c.got=1;haptic();petTake(c.el)}return}
  P.y=c.b;c.b=null;c.go=0;P.vq=-5;petDip(P.srf,2.4);petNext()},
 /* 옆에 내려놓고 시치미 떼기 */
 drop(c,d){const P=PET,L=P.lt;if(!L){petNext();return}if(!c.on){c.on=1;c.x0=P.x;c.y0=petDocY()-P.R-L.h/2+3;c.s=c.sd||-P.dir;const a=petHere();c.x1=Math.max(a.x0-P.R+L.w/2,Math.min(Math.min(a.x1,innerWidth-14-P.R)+P.R-L.w/2,P.x+c.s*(P.R+L.w/2+3)));c.y1=petDocY()+P.R-L.h/2;L.on=0;petP('crouch')}const u=pss(c.t/.34);L.x=c.x0+(c.x1-c.x0)*u;L.y=c.y0+(c.y1-c.y0)*u-10*Math.sin(Math.PI*u);L.r=(c.s*9)*Math.sin(Math.PI*u)+c.s*5*u;if(c.t>.36){haptic();petNext()}},
 /* 고양이처럼: 빤히 보면서 앞발로 툭 · 툭 · 툭, 끝내 밀어 떨어뜨린다. 그러고는 내려다보다가 세수한다 */
 push(c,d){const P=PET;if(!c.on){c.on=1;if(!P.lt){const e=c.el;if(!e||!e.isConnected){petNext();return}petTake(e);P.lt.on=0;P.lt.x=P.lt.ex;P.lt.y=P.lt.ey;P.lt.r=0}const L=P.lt;c.s=L.x>P.x?1:-1;P.dir=c.s;c.x0=L.x;c.r0=L.r||0;c.n=0;c.m=0;petP('csit');return}
  const L=P.lt;if(!L){petNext();return}const u=c.t;if(c.m===0){if(u>1.5){c.m=1;c.t1=u;petP('paw')}return}
  if(c.m===1){const q=(u-c.t1)/1.05,n=Math.floor(q+.56);/* 닿는 순간마다 조금씩 밀린다 */if(n>c.n){c.n=n;haptic();if(n>=4){c.m=2;L.vx=c.s*165;L.vy=-70;P.vq=-3;c.t1=u;return}}L.x+=(c.x0+c.s*c.n*4.5-L.x)*Math.min(1,d*24);L.r+=(c.r0+c.s*c.n*3-L.r)*Math.min(1,d*24);return}
  if(c.m===2){L.vy+=1500*d;L.x+=L.vx*d;L.y+=L.vy*d;L.r+=c.s*330*d;if(u>c.t1+.28&&P.pose!=='peek')petP('peek');if(L.y-scrollY>innerHeight+70){c.m=3;c.t1=u;L.fell=1}return}
  if(c.m===3&&u>c.t1+.9){c.m=4;c.t1=u;petP('groom')}if(c.m===4&&u>c.t1+3){funKill();petNext()}},
 /* 카드에 낙서 */
 doodle(c,d){const P=PET;if(!c.on){c.on=1;const a=petHere(),r=P.x+P.R+74<Math.min(a.x1,innerWidth-34)+P.R+8,K=Object.keys(PDW),k=psnPick(K.map(x=>['d:'+x,1]),3).slice(2)||K[0];psnSee('d:'+k);P.dir=r?1:-1;c.cl=[PQ.yel,PQ.mint,PQ.pink,PQ.sky,PQ.org][Math.floor(Math.random()*5)];const e=funEl('pdd','<svg viewBox="0 0 64 48">'+PDW[k].map(p=>'<path d="'+p+'" pathLength="100"/>').join('')+'</svg>');e.style.left=(P.x+(r?P.R+5:-P.R-69))+'px';e.style.top=(petDocY()+P.R-58)+'px';e.style.color=c.cl;c.L=[...e.querySelectorAll('path')];c.T=1.1+.85*c.L.length;petP('paint');funOn(fast=>{e.classList.add(fast?'wipe':'off');setTimeout(()=>{e.hidden=true},fast?300:1500)},16+c.T)}
  if(!P.fun){petNext();return}const n=c.L.length,u=c.t/(c.T-.3)*n;c.L.forEach((p,i)=>{p.style.strokeDashoffset=(100*(1-pss(u-i))).toFixed(1);p.style.opacity=u>i?1:0});if(c.t>=c.T)petNext()},
 /* 줄을 당겨 불 끄기 */
 light(c,d){const P=PET,X=P.x+(P.dir<0?-1:1)*P.R*.12,Y=(P.fix?P.y:P.y-(scrollY-P.oy))-P.R*.80;if(!c.on){c.on=1;c.n=0;const k=funEl('pdk'),e=funEl('pcd','<i></i>');k.style.setProperty('--x',P.x+'px');k.style.setProperty('--y',(Y+P.R*.8)+'px');c.kd=k;c.e=e;e.style.left=X+'px';e.style.height=Y+'px';petP('look');funOn(fast=>{k.classList.remove('on');e.classList.remove('dn');setTimeout(()=>{k.hidden=e.hidden=true},420)},30);requestAnimationFrame(()=>e.classList.add('dn'))}
  const pull=(t,f)=>{if(c.t>t-.35&&c.t<t&&P.pose!=='reach')petP('reach');if(c.t>=t&&!c['p'+t]){c['p'+t]=1;petP('pull1');c.e.classList.add('pl');setTimeout(()=>c.e.classList.remove('pl'),170);haptic();f()}};if(!P.fun){petNext();return}
  pull(1.15,()=>c.kd.classList.add('on'));if(c.t>1.7&&c.t<3.9&&P.pose!=='look')petP('look');pull(4.4,()=>c.kd.classList.remove('on'));if(c.t>4.95){funKill();petNext()}},
 /* 카드 뒤에 숨었다가 빼꼼 */
 hide(c,d){const P=PET,R=P.R;if(!c.on){c.on=1;c.b=P.y;c.cl=P.y+R;const a=petHere(),w=Math.min(a.x1,a.xp||1e9)-a.x0,s=P.x-a.x0<a.x1-P.x?1:-1;c.X=[P.x,petIn(a,P.x+s*Math.min(80,w*.4)),petIn(a,P.x+s*Math.min(150,w*.8))];petP('crouch')}
  const S=(a,b)=>ppl(c.t,a,b),D=2*R+4,E=1.13*R,lk='meer';/* 내려감 · 옮김 · 빼꼼 · 내려감 · 옮김 · 튀어나옴 */P.y=c.b+D*S(.15,.5)-(D-E)*S(1.0,1.25)+(D-E)*S(2.2,2.4)-(D-E)*S(2.9,3.12)+(D-E)*S(3.9,4.1)-D*S(4.5,4.68);P.x=c.X[0]+(c.X[1]-c.X[0])*S(.5,1.0)+(c.X[2]-c.X[1])*S(2.4,2.9);if(c.t>.95&&c.t<2.2&&P.pose!==lk)petP(lk);else if(c.t>2.85&&c.t<3.9&&c.t>2.9&&!c.l2){c.l2=1;petP(lk)}else if(c.t>4.4&&!c.up){c.up=1;petP('fly');P.vq=6}
  if(c.t>4.75){P.y=c.b;c.b=null;c.cl=null;P.vq=-4;petDip(P.srf,2.2);petNext()}}});
/* 물감 묻은 발자국 */
function petPaint(x0){const P=PET,e=funEl('ppt');P.pnt={e,x0,y:petDocY()+P.R-4};e.style.top=P.pnt.y+'px';funOn(fast=>{P.pnt=null;e.classList.add(fast?'wipe':'off');setTimeout(()=>{e.hidden=true},fast?300:1600)},17)}
/* 장난거리를 화면에 놓기 · 시간이 다 되면 되돌리기(petStep · petPut에서 부른다) */
function funStep(){const P=PET;if(P.lt&&!P.lt.e.isConnected){/* 화면이 새로 그려져 들고 있던 것이 사라졌다 */P.lt=null;funKill();if(P.mode==='rest'&&!petAir(P.c))petRun([PO('sniff',1300),{k:'fn',f:petCalm}])}}
function funPut(){const P=PET,L=P.lt,q=P.pnt;if(L){if(L.on){const s=P.mode==='rest'&&(P.pose==='carry')?1:0;L.x=P.x;L.y=petDocY()-P.R-L.h/2+3;L.r=s*4*Math.sin(P.f)}L.e.style.translate=(L.x-L.ex).toFixed(1)+'px '+(L.y-L.ey).toFixed(1)+'px';L.e.style.rotate=(L.r||0).toFixed(1)+'deg'}
 if(q){const a=Math.min(q.x0,P.x),b=Math.max(q.x0,P.x);if(P.c&&P.c.pnt){q.e.style.left=a+'px';q.e.style.width=(b-a)+'px';q.e.style.backgroundPosition=(-a)+'px 0'}}}
/* 사람이 화면을 만지면 되돌린다. 들고 간 단추가 원래 있던 자리를 눌렀으면 그 단추를 눌러 준다 */
document.addEventListener('touchstart',v=>{const F=PET.fun;if(!F)return;const h=F.hit,t=v.touches[0];funKill();if(h&&t&&Math.abs(t.clientX-h.x)<h.w&&Math.abs(t.clientY-h.y)<h.h){const x=t.clientX,y=t.clientY;document.addEventListener('touchend',w=>{const q=w.changedTouches[0];if(q&&Math.hypot(q.clientX-x,q.clientY-y)<12){w.preventDefault();h.e.click()}},{once:true,capture:true,passive:false})}},{passive:true,capture:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)funKill()});
/* 장난 목록: [이름, 무게(d = 딛고 있는 곳), 걸음들] */
const PRK=[
 ['p:grab',d=>petLoot(d).length?1.5:0,d=>{const L=petLoot(d),q=L[Math.floor(Math.random()*L.length)],r=q.x-d.x0>d.x1-q.x?-1:1,x=petIn(d,q.x+r*(110+Math.random()*60));return[{k:'roll',x:petIn(d,q.x),v:petPace()},PO('look',1100),{k:'grab',el:q.e},PO('holdup',420),{k:'roll',x,v:42,ps:'carry'},PO('holdup',260),{k:'drop',sd:r}].concat(Math.random()<.55?[{k:'push'}]:[PO('groom',2900),{k:'roll',x:petIn(d,x-r*95),v:petPace()},PO('csit',2400)])}],
 ['p:push',d=>petLedge(d)?1.7:0,d=>{const e=petLedge(d),r=e.getBoundingClientRect();return[{k:'roll',x:petIn(d,r.left-PET.R-5),v:petPace()},{k:'push',el:e}]}],
 ['p:doodle',d=>d.x1-d.x0>120?1.2:0,()=>[{k:'doodle'},PO('csit',1900)]],
 ['p:light',()=>1,()=>[{k:'light'}]],
 ['p:hide',d=>d.x1-d.x0>110&&!d.dial?1.2:0,()=>[{k:'hide'},PO('look',900)]],
 ['p:paint',d=>d.x1-d.x0>200?1:0,d=>{const hi=Math.min(d.x1,d.xp||1e9),r=PET.x-d.x0<hi-PET.x,x=r?hi:d.x0;return[{k:'fn',f:()=>petPaint(PET.x)},{k:'roll',x,v:58,pnt:1},PO('sniff',1300),PO('groom',2900)]}],
 ['p:honk',()=>1,()=>[PA('honk',4800,'honk',{shk:1}),PO('shk',900)]]];
/* 장난 하나: 무엇을 할지 먼저 정하고, 할 만한 곳까지 걸어가서 한다. 방금까지 화면을 쓰던 중이면(4초) 하지 않고, 하나 하고 나면 30초는 점잖게 있는다 */
function petPrank(){const P=PET,n=Date.now(),a=petHere(),L=petSurf(),g=petCat();if(P.fun||P.bk||SUB||SHEET.length||S.live||n-P.tch<4e3||n-(P.prn||0)<30e3||Math.random()>(g==='study'||g==='focus'?.16:.30))return false;
 const O=PRK.map(x=>[x,L.filter(s=>x[1](s)>0)]).filter(x=>x[1].length),k=psnPick(O.map(x=>[x[0][0],1]),3);if(!k)return false;const [x,D]=O.find(o=>o[0][0]===k),d=D.find(s=>petSame(s,a))||D.sort((p,q)=>Math.abs(p.y-a.y)-Math.abs(q.y-a.y))[Math.random()<.7?0:D.length-1];psnSee(k);P.prn=n;P.sk=0;
 return petRun([PO('stand',160)].concat(petWay(d,petIn(d,P.x),petPace(),[{k:'fn',f:()=>{const h=petHere();petRun((x[1](h)>0&&Date.now()-P.tch>1500?x[2](h):petStop(h).slice(0,-1)).concat([PO('stand',320),{k:'fn',f:petCalm}]))}}])))}
