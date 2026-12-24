/* ───── 빠르기 재기(11.1 · 11.3에서 다시) ─────
   설정 맨 아래 '버전' 글자를 다섯 번 누르면, 이 기기가 초당 몇 장을 그리는지 스스로 재서 보여 준다(12초쯤). 숫자를 적어 두거나 보내지 않는다.
   늦은 장면 = 보통 간격의 1.6배 넘게 걸린 것. 언제 얼마나 늦었는지도 함께 적어, 사진 한 장이면 어디를 고칠지 알 수 있게 한다 */
let VTAP=[],FPSON=false;
document.addEventListener('click',e=>{if(!e.target.closest||!e.target.closest('.ver'))return;const n=Date.now();VTAP=VTAP.filter(t=>n-t<2600);VTAP.push(n);if(VTAP.length>=5){VTAP=[];fpsRun()}});
/* T = 장면이 그려진 때(ms) → 초당 장수(f) · 늦은 장면들(l: [몇 ms째, 몇 ms 걸림]) */
function fpsSum(T){const D=T.slice(1).map((v,i)=>v-T[i]),S=D.slice().sort((a,b)=>a-b),md=S[S.length>>1]||16.7,l=[];D.forEach((d,i)=>{if(d>md*1.6)l.push([Math.round(T[i]-T[0]),Math.round(d)])});return{f:T.length>1?Math.round((T.length-1)/(T[T.length-1]-T[0])*1000):0,l}}
const fpsMs=(ms,fn)=>new Promise(r=>{const T=[];let t0=0;const f=t=>{if(!t0)t0=t;T.push(t);if(fn)fn(t-t0);if(t-t0<ms)requestAnimationFrame(f);else r(fpsSum(T))};requestAnimationFrame(f)});
/* 손가락: 구슬이 손가락을 따라다니는 동안 자리를 몇 번 알려 오는지. 움직이는 게 없으면 아이폰이 주사율을 낮춰 손가락 소식도 뜸해지므로, 실제로 끌 때처럼 구슬을 함께 움직인다 */
function fpsHand(){return new Promise(r=>{const o=document.createElement('div');o.className='fpsp';o.innerHTML='<b>구슬을 잡고 문질러 주세요</b><span>3초 동안 멈추지 말고 이리저리</span><i class="fpb" aria-hidden="true"></i>';document.body.appendChild(o);
 const b=o.querySelector('.fpb'),T=[];let x=innerWidth/2,y=innerHeight*.68,n=0,t0=0,on=true;const end=v=>{if(!on)return;on=false;clearTimeout(k);o.remove();r(v)},k=setTimeout(()=>end(null),9000);
 const f=t=>{if(!on)return;b.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0)';if(t0){T.push(t);if(performance.now()-t0>2500){end({f:Math.round(n/2.5),l:[],d:fpsSum(T).f});return}}requestAnimationFrame(f)};requestAnimationFrame(f);
 o.addEventListener('touchmove',e=>{e.preventDefault();const q=e.touches&&e.touches[0];if(q){x=q.clientX;y=q.clientY}if(!t0)t0=performance.now();n++},{passive:false})})}
async function fpsRun(){if(FPSON)return;FPSON=true;const nap=ms=>new Promise(r=>setTimeout(r,ms)),tab=TAB,R=[];
 try{closeSheet(true);go('today');toast('빠르기를 재고 있어요. 12초쯤 걸려요');await nap(1200);R.push(['가만히 있을 때',await fpsMs(1200)]);
  const roll=async(n,fn)=>{fn();await nap(900);const mx=Math.max(1,document.documentElement.scrollHeight-innerHeight);R.push([n,await fpsMs(1800,t=>scrollTo(0,mx*(.5-.5*Math.cos(t/1800*Math.PI*2))))]);scrollTo(0,0)};
  await roll('달력 넘기기',()=>go('cal'));const p=S.tp.find(x=>(S.xl[x.id]||[]).length);if(p)await roll('종목 화면 넘기기',()=>{go('rec');pushTp(p.id)});
  /* 창: 손가락이 닿았다 떨어지는 사이(0.09초)까지 실제와 같게 */
  if(p)popTp();go('today');await nap(900);warm(1000);await nap(90);openSheet('set');R.push(['창 열기',await fpsMs(700)]);closeSheet(true);await nap(700);
  const s=lensBox($('#nav .in'));
  if(DR.ok&&s){const b=s.B[0].getBoundingClientRect(),w=b.width*2,x0=b.left+b.width/2;dropGrab(s,x0);await nap(350);const cnt=()=>DR.wk?new Promise(r=>{const k=setTimeout(()=>r(null),400);DR.stat=n=>{clearTimeout(k);DR.stat=null;r(n)};DR.wk.postMessage({k:'stat'})}):Promise.resolve(null);await cnt();const q=await fpsMs(1500,t=>dropMove(x0+w*(.5-.5*Math.cos(t/1500*Math.PI*4))));const n=await cnt();R.push(['유리 방울',{f:n==null?q.f:Math.round(n/1.5),l:q.l}]);dropLand(TABS.indexOf(TAB));await nap(500)}
  const h=await fpsHand();if(h)R.push(['손가락',h]);
 }catch(e){R.push(['멈춤',{f:0,l:[]}])}
 FPSON=false;go(tab);const box=document.createElement('div');box.className='fpsp done';
 const lt=R.filter(([,v])=>v.l.length).map(([n,v])=>n+' '+v.l.slice(0,6).map(a=>a[0]+'에 '+a[1]).join(', ')).join(' · ');
 box.innerHTML='<b>초당 그린 장수</b><ul>'+R.map(([n,v])=>'<li><span>'+n+'</span><b>'+v.f+'</b><small>'+(v.l.length?'늦은 장면 '+v.l.length:v.d?'화면 '+v.d:'')+'</small></li>').join('')+'</ul>'+(R[0]&&R[0][1].f>45&&R[0][1].f<75?'<span>60 안팎이면 아이폰 설정에서 막혀 있는 거예요. 설정 → 앱 → Safari → 고급 → 기능 플래그에서 끝이 60fps인 줄을 끄면 120까지 올라가요</span>':'')+(lt?'<span class="fpl">늦은 때(천분의 일 초) · '+lt+'</span>':'')+'<span class="fpl">'+innerWidth+'×'+innerHeight+' · '+(devicePixelRatio||1)+'배 · 버전 '+VER+(DR.wk?' · 따로 그림':'')+(LV.on?' · 움직이는 우주':'')+'</span><button class="btn">닫기</button>';box.querySelector('button').onclick=()=>{box.remove();egg(0)};document.body.appendChild(box);return R}
