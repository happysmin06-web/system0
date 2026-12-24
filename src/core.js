'use strict';
/* 오르다 (예전 이름 system) · 오늘과 그날을 잇고 매일 달리게 하는 앱 */
const VER='12.1.1',KEY='sys7';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const pd=s=>{const a=String(s).split('-').map(Number);return new Date(a[0],a[1]-1,a[2])};
const addD=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ymd(d)};
const dd=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
const isDate=v=>/^\d{4}-\d{2}-\d{2}$/.test(v||'');
const WDN='일월화수목금토',WDF=['일요일','월요일','화요일','수요일','목요일','금요일','토요일'];
const mdS=s=>{const d=pd(s);return (d.getMonth()+1)+'/'+d.getDate()};
const mdK=s=>{const d=pd(s);return (d.getMonth()+1)+'월 '+d.getDate()+'일'};
const fullK=s=>{const d=pd(s);return d.getFullYear()+'년 '+(d.getMonth()+1)+'월 '+d.getDate()+'일'};
const norm=m=>((Math.round(m)%1440)+1440)%1440;
const ampm=m=>norm(m)<720?'오전':'오후';
const c12=m=>{m=norm(m);return (Math.floor(m/60)%12||12)+':'+pad(m%60)};
const hm=m=>ampm(m)+' '+c12(m);
const hmr=(a,b)=>ampm(a)===ampm(b)?hm(a)+' – '+c12(b):hm(a)+' – '+hm(b);
const hm24=m=>{m=norm(m);return pad(Math.floor(m/60))+':'+pad(m%60)};
const parseHM=v=>{const m=/^(\d{1,2}):(\d{2})/.exec(v||'');return m?(+m[1])*60+(+m[2]):null};
const adj=m=>m<240?m+1440:m;
const num=v=>v!=null&&v!==''&&isFinite(+v);
const uid=p=>(p||'x')+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const fmtMin=m=>{m=Math.max(0,Math.round(m));const h=Math.floor(m/60),r=m%60;return h?h+'시간'+(r?' '+r+'분':''):r+'분'};
/* 초까지: 35분 10초 · 1시간 5분 10초 / 짧게: 35:10 · 1:05:10 */
const fmtMS=m=>{const t=Math.max(0,Math.round(m*60)),h=Math.floor(t/3600),mm=Math.floor(t%3600/60),ss=t%60;return ((h?h+'시간 ':'')+(mm||!h?mm+'분':'')+(ss?' '+ss+'초':'')).trim().replace(/ {2,}/g,' ')};
const hms=m=>{const t=Math.max(0,Math.round(m*60)),h=Math.floor(t/3600),mm=Math.floor(t%3600/60),ss=t%60;return h?h+':'+pad(mm)+':'+pad(ss):mm+':'+pad(ss)};
const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const STANDALONE=(()=>{try{return navigator.standalone===true||matchMedia('(display-mode: standalone)').matches}catch(e){return false}})();
const CHEV='<svg class="chev" viewBox="0 0 8 14" aria-hidden="true"><path d="M1.5 1.5L6.5 7l-5 5.5"/></svg>';
const CHEVL='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
const CHEVR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
const CHECK='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg>';
/*HOL*/

/* ───── 시간: 하루는 자정에 바뀐다 ───── */
function gameDay(){return ymd(new Date())}
function physNow(){const d=new Date();return{d,D:ymd(d),m:d.getHours()*60+d.getMinutes()}}
function nowA(){const n=physNow();return dd(TODAY,n.D)*1440+n.m}
const ageOn=(bd,s)=>{const a=pd(bd),b=pd(s);let y=b.getFullYear()-a.getFullYear();if(b.getMonth()<a.getMonth()||(b.getMonth()===a.getMonth()&&b.getDate()<a.getDate()))y--;return y};

/* ───── 저장 ───── */
let S=null,TODAY=gameDay(),TAB='today',CALV='m',CALD=TODAY,CALM=TODAY.slice(0,7),HALF=null,REV=0,SUB=null;
/* 러닝은 기본 종목이다: 늘 있고 지울 수 없다 */
const runTp=used=>({id:'run',k:'run',n:'러닝',c:nextCol(used||[],TPC),m:RUNM.slice()});
function blank(){return{v:9,prof:null,cfg:{},rt:[],ev:{},rate:{},day:{},tp:[runTp()],xl:{},coach:{n:3,log:{}},ck:[],grp:[]}}
/* 7.1 → 7.2: 그날은 '선 이은 일정'으로, 방향 색은 일정 색으로, 내 항목은 '운동' 테마로 옮긴다. 상태는 뺀다 */
function migrate7(o){const C={};(Array.isArray(o.dirs)?o.dirs:[]).forEach(d=>{if(d&&d.id)C[d.id]=d.c});
 const ev=o.ev&&typeof o.ev==='object'&&!Array.isArray(o.ev)?o.ev:{};
 for(const id in ev){const e=ev[id];if(!e||typeof e!=='object'){delete ev[id];continue}e.c=e.c||C[e.dir]||DEFC;delete e.dir}
 (Array.isArray(o.dd)?o.dd:[]).forEach(x=>{if(x&&x.id&&isDate(x.d))ev[x.id]={t:x.n||'그날',d:x.d,ad:true,rep:{f:'n'},loc:'',memo:'',url:'',ex:[],c:x.c||5,link:true,at:isDate(x.at)?x.at:x.d}});
 const th=[],xl=o.xl&&typeof o.xl==='object'&&!Array.isArray(o.xl)?o.xl:{},it=Array.isArray(o.items)?o.items.filter(x=>x&&x.id):[];
 if(it.length)th.push({id:uid('t'),n:'운동',c:1,tp:it.map((x,i)=>({id:x.id,n:x.n||'항목',k:x.k,c:TPC[i%TPC.length],m:Array.isArray(x.m)&&x.m.length?x.m.slice():['min'],cm:x.cm}))});
 const lg=Array.isArray(o.lg)?o.lg.filter(x=>x&&isDate(x.d)):[];
 if(lg.length){const pid=uid('p');th.push({id:uid('t'),n:'지난 기록',c:2,tp:[{id:pid,n:'기록',c:2,m:['min']}]});xl[pid]=lg.map(l=>({id:l.id||uid('v'),d:l.d,v:num(l.min)&&+l.min>0?{min:+l.min}:{},memo:[l.t,l.memo].filter(Boolean).join(' · '),at:l.at||''}))}
 return{v:8,prof:o.prof||null,cfg:o.cfg||{},rt:o.rt,ev,rate:o.rate,day:o.day,th,xl}}
/* 7.2 → 7.3: 테마를 걷어내고 주제를 운동 종목 하나의 목록으로 ('운동' 테마의 종목이 앞에). 주제 없는 테마는 사라진다 */
function migrate8(o){const T=(Array.isArray(o.th)?o.th:[]).filter(t=>t&&Array.isArray(t.tp)),tp=[];T.filter(t=>t.n==='운동').concat(T.filter(t=>t.n!=='운동')).forEach(t=>t.tp.forEach(p=>{if(p&&p.id&&Array.isArray(p.m)&&p.m.length&&!tp.some(x=>x.id===p.id))tp.push(p)}));
 const r=Object.assign({},o,{v:9,tp});delete r.th;return r}
function fixStore(o){const b=blank();if(o&&typeof o==='object'&&o.v===7)o=migrate7(o);if(o&&typeof o==='object'&&o.v===8)o=migrate8(o);if(!o||typeof o!=='object'||o.v!==9)return b;for(const k in b){if(o[k]==null||typeof o[k]!==typeof b[k]||Array.isArray(b[k])!==Array.isArray(o[k]))o[k]=b[k]}
 /* 7.4: 러닝 종목에 케이던스 · 심박당 거리 · 보폭을 더한다 */
 o.tp.forEach(p=>{if(p&&p.k==='run'&&Array.isArray(p.m))RUNM.forEach(k=>{if(!p.m.includes(k))p.m.push(k)})});
 /* 8.6: 운동 틀에서 담은 종목은 새 틀의 수치로 (적던 수치는 그대로 남고 계산 수치가 더해진다) */
 o.tp.forEach(p=>{if(p&&p.nc!=null&&p.nc!==1)delete p.nc});o.tp.forEach(p=>{if(!p||!p.k||p.k==='run'||!Array.isArray(p.m))return;const t=catOf(p.k);if(t&&p.m.every(k=>t.m.includes(k)))p.m=t.m.slice()});
 for(const id in o.xl)if(Array.isArray(o.xl[id]))o.xl[id].forEach(e=>{if(e&&e.s!=null&&!(Array.isArray(e.s)&&e.s.length&&e.s.length<=40&&e.s.every(x=>x&&typeof x==='object'&&(num(x.r)||num(x.sec)))))delete e.s});
 /* 7.5: 시간 재기는 없앴다. 러닝은 늘 있고, 코치는 성향 · 주 몇 번 · 심박 · 날마다의 답을 담는다 */
 /* 8.1: 아침 · 점심 · 저녁 기본 틀은 없앴다. 챙김(언제까지 무엇을)은 ck */
 o.rt=o.rt.filter(r=>r&&!['bf','lunch','dinner'].includes(r.key));o.rt.forEach(r=>{if(r.c!=null&&!(Number.isInteger(r.c)&&r.c>=1&&r.c<=8))delete r.c});dayFix(o);/* 8.5: 하루 틀은 체크하지 않는다. 11.4: day는 '그날만 바꾼 루틴 시각' */o.ck=o.ck.filter(x=>x&&x.id&&isDate(x.d)&&typeof x.t==='string');
 if(o.cfg.nolsn!=null&&o.cfg.nolsn!==true)delete o.cfg.nolsn;for(const d in o.rate){const r=o.rate[d];if(!isDate(d)||!r||typeof r!=='object'||Array.isArray(r)){delete o.rate[d];continue}for(const k in r)if(![2,1,-1,-2].includes(r[k]))delete r[k]}/* 9.0.1: 평가 값은 넷뿐 *//* 9.0: 수업은 설정에서 끌 수 있다 */
 pruneTp(o);/* 10.0: 묶음 · 쉬는 시간 · 운동 중 */
 delete o.tmr;if(!o.tp.some(p=>p&&p.k==='run')){const r=runTp(o.tp.map(x=>x.c));if(o.tp.some(p=>p.id==='run'))r.id=uid('p');o.tp.unshift(r)}
 const c=o.coach=o.coach&&typeof o.coach==='object'&&!Array.isArray(o.coach)?o.coach:{};if(!c.log||typeof c.log!=='object'||Array.isArray(c.log))c.log={};if(![2,3,4,5,6].includes(c.n))c.n=3;if(c.tone&&!['k','b','s'].includes(c.tone))delete c.tone;if(c.plan!=null&&!(c.plan&&typeof c.plan==='object'&&Array.isArray(c.plan.days)&&c.plan.days.length===7&&c.plan.days.every(x=>typeof x==='boolean')&&c.plan.days.some(Boolean)))delete c.plan;else if(c.plan){c.plan.same=!!c.plan.same;c.plan.str=c.plan.str!==false;if(!isDate(c.plan.at))c.plan.at=TODAY;const P=c.plan,bad=(k,ok)=>{if(P[k]!=null&&!ok(P[k]))delete P[k]},inn=A=>x=>A.includes(x),str=x=>typeof x==='string'&&x.length<=300;bad('sx',inn([2,3,4]));bad('sp',inn(['F','UL']));bad('g',inn(['fit','run','lose','mus']));bad('lv',inn([0,1,2,3]));bad('sl',inn([0,1,2]));bad('pain',inn(['no','leg','back','up']));bad('tm',inn([30,45,60,90]));bad('eq',inn(['gym','home']));bad('title',str);bad('sum',str);bad('rec',x=>x&&typeof x==='object'&&[2,3,4,5,6].includes(x.n)&&[2,3,4].includes(x.sx));bad('lvI',x=>x&&typeof x==='object'&&num(x.n)&&num(x.lg));bad('why',x=>Array.isArray(x)&&x.length<=8&&x.every(str));if(P.noH!=null)P.noH=P.noH===true}if(c.wp!=null&&!(Array.isArray(c.wp)&&c.wp.length===7&&c.wp.every(k=>['rest','easy','long','tempo','int'].includes(k))))delete c.wp;if(c.lsn!=null){if(typeof c.lsn!=='object'||Array.isArray(c.lsn))delete c.lsn;else for(const k in c.lsn)if(!/^[a-d][1-4]$/.test(k)||!isDate(c.lsn[k]))delete c.lsn[k]}return o}
/* 그날만 바꾼 루틴 시각(11.4): day[날짜][루틴] = {t, t2} 또는 0(그날은 쉼). 지난 것은 두 달까지만 둔다 */
function dayFix(o){const D=o.day&&typeof o.day==='object'&&!Array.isArray(o.day)?o.day:{},N={},lo=addD(TODAY,-62),has=id=>o.rt.some(r=>r&&r.id===id);for(const d in D){if(!isDate(d)||ymd(pd(d))!==d||d<lo||!D[d]||typeof D[d]!=='object'||Array.isArray(D[d]))continue;const q={};for(const id in D[d]){const v=D[d][id];if(!has(id))continue;if(v===0)q[id]=0;else if(v&&typeof v==='object'&&num(v.t)&&+v.t>=0&&+v.t<1440)q[id]=Object.assign({t:+v.t},num(v.t2)&&+v.t2>=0&&+v.t2<1440?{t2:+v.t2}:{})}if(Object.keys(q).length)N[d]=q}o.day=N}
/* 10.0: 묶음(grp) · 종목별 쉬는 시간(rest) · 운동 중(live)을 다듬는다. 종목을 지운 뒤에도 부른다 */
function pruneTp(o){const has=id=>o.tp.some(p=>p&&p.id===id),setm=id=>{const p=o.tp.find(q=>q&&q.id===id);return !!smode(p)};
 o.tp.forEach(p=>{if(p&&p.rest!=null&&![0,60,120,180].includes(p.rest))delete p.rest});
 o.grp=(Array.isArray(o.grp)?o.grp:[]).filter(g=>g&&typeof g.id==='string'&&typeof g.n==='string'&&g.n.trim()&&Array.isArray(g.ps)).slice(0,12).map(g=>({id:g.id,n:g.n.trim().slice(0,20),ps:[...new Set(g.ps)].filter(has).slice(0,20)}));
 const L=o.live;if(L!=null){const ok=L&&typeof L==='object'&&isDate(L.d)&&typeof L.at==='string'&&!isNaN(Date.parse(L.at))&&Array.isArray(L.ps)&&num(L.t)&&Date.now()-L.t<6*3600e3;
  if(!ok){delete o.live;return}L.ps=[...new Set(L.ps)].filter(setm).slice(0,20);if(!L.ps.length){delete o.live;return}const rid=L.rid&&typeof L.rid==='object'&&!Array.isArray(L.rid)?L.rid:{};L.rid={};
  L.ps.forEach(id=>{const e=(o.xl[id]||[]).find(x=>x&&x.id===rid[id]);if(e)L.rid[id]=e.id});if(!(Number.isInteger(L.i)&&L.i>=0&&L.i<L.ps.length))L.i=0;const N=L.n&&typeof L.n==='object'&&!Array.isArray(L.n)?L.n:{};L.n={};L.ps.forEach(id=>{L.n[id]=Number.isInteger(N[id])&&N[id]>=1&&N[id]<=10?N[id]:3});
  const R=L.rest;if(R!=null&&!(R&&num(R.end)&&RESTS.includes(R.dur)&&R.dur>0))L.rest=null;if(typeof L.g!=='string')L.g=''}}
/* 옮기거나 고친 것이 있으면(옛 판 · 7.5의 러닝 기본 · 코치 칸) 바로 저장한다 */
function load(){const raw=ls.get(KEY);let o=null;try{o=JSON.parse(raw||'null')}catch(e){o=null}const r=fixStore(o);if(r.prof){const j=JSON.stringify(r);if(j!==raw)ls.set(KEY,j)}return r}
function save(){ls.set(KEY,JSON.stringify(S))}
function commit(fn){fn(S);REV++;save();render();skyAfter()}
/* 예전 버전(6.x)의 기록은 쓰지 않는다: 새로 시작 */
function dropOld(){try{const ks=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('sys-'))ks.push(k)}ks.forEach(k=>localStorage.removeItem(k))}catch(e){}}

/* ───── 색 ───── */
const NCOL=8;
const col=i=>'var(--c'+(i||8)+')',colS=i=>'var(--c'+(i||8)+'s)',colT=i=>'var(--c'+(i||8)+'t)';
const DEFC=4,TPC=[2,1,3,4,6,7,5,8];
const nextCol=(used,ord)=>(ord||[1,2,3,4,5,6,7,8]).find(c=>!used.includes(c))||(ord||[8])[0];

/* ───── 하루 틀: 시작 시각만 ───── */
/* 기본 하루 틀은 기상과 취침 둘. 어느 틀이든 '범위로 정하기'(t2 = 늦어도)를 쓸 수 있다 */
const BASE=[{key:'wake',n:'기상',t:420},{key:'sleep',n:'취침',t:1380}];
const rtVerb=r=>r.key==='sleep'?'눕기':r.key==='wake'?'일어나기':'하기';
const baseRt=()=>BASE.map(b=>({id:b.key,key:b.key,n:b.n,t:b.t,on:true,days:[]}));
const rtOn=(r,s)=>r.on!==false&&(!r.days||!r.days.length||r.days.includes(pd(s).getDay()));
function rtsOf(s){const D=(S.day||{})[s]||{};return S.rt.filter(r=>rtOn(r,s)&&D[r.id]!==0).map(r=>{const o=D[r.id],q=Object.assign({},r);if(o){q.t=o.t;if(num(o.t2))q.t2=o.t2;else delete q.t2;q.mv=1}q.A=norm(q.t);return q}).sort((a,b)=>a.A-b.A)}
const rtTime=r=>num(r.t2)?hmr(r.t,r.t2):hm(r.t);
const dayRule=r=>!r.days||!r.days.length||r.days.length===7?'매일':r.days.slice().sort((a,b)=>((a+6)%7)-((b+6)%7)).map(i=>WDN[i]).join(' ');

/* ───── 일정: 반복 · 종일 · 여러 날 ───── */
const REP=[['n','안 함'],['d','매일'],['w','매주'],['w2','2주마다'],['m','매월'],['y','매년']];
const repName=f=>(REP.find(r=>r[0]===f)||REP[0])[1];
function isStart(e,st){if(st<e.d)return false;if(e.ex&&e.ex.includes(st))return false;const f=(e.rep&&e.rep.f)||'n';if(f!=='n'&&e.rep&&isDate(e.rep.u)&&st>e.rep.u)return false;
 if(f==='n')return st===e.d;const n=dd(e.d,st),a=pd(e.d),b=pd(st);
 if(f==='d')return true;if(f==='w')return n%7===0;if(f==='w2')return n%14===0;if(f==='m')return a.getDate()===b.getDate();if(f==='y')return a.getDate()===b.getDate()&&a.getMonth()===b.getMonth();return false}
const spanOf=e=>e.ad&&isDate(e.d2)&&e.d2>e.d?dd(e.d,e.d2):0;
function occStart(e,s){const sp=spanOf(e);for(let k=0;k<=sp;k++){const st=addD(s,-k);if(isStart(e,st))return st}return null}
function evOn(s){const o=[];for(const id in S.ev){const e=S.ev[id],st=occStart(e,s);if(st)o.push(Object.assign({id,st},e))}
 return o.sort((a,b)=>(b.ad?1:0)-(a.ad?1:0)||((a.a??-1)-(b.a??-1))||String(a.t).localeCompare(String(b.t)))}
const evTime=e=>e.ad?(spanOf(e)?'종일 · '+mdS(e.st)+'–'+mdS(addD(e.st,spanOf(e))):'종일'):num(e.b)?hmr(e.a,e.b):hm(e.a);
const evCol=e=>e.c||DEFC;
/* 그날 = 오늘과 선으로 이은 일정(반복 없는 한 날) */
const isG=e=>!!(e&&e.link)&&((e.rep&&e.rep.f)||'n')==='n';
function GD(){const o=[];for(const id in S.ev){const e=S.ev[id];if(isG(e))o.push({id,n:e.t,d:e.d,c:e.c||DEFC,at:e.at||'0000',e})}return o}
const gOf=id=>{const e=S.ev[id];return isG(e)?{id,n:e.t,d:e.d,c:e.c||DEFC,at:e.at||'0000',e}:null};

/* ───── 그날 · 평판 ───── */
const TIERS=[{n:'빛남',d:'최근 세 번 거의 모두 많이 가까워졌어요.'},{n:'맑음',d:'최근 세 번이 가까워지는 쪽이에요.'},{n:'보통',d:'가까워진 날과 멀어진 날이 비슷해요. 처음엔 여기서 시작해요.'},{n:'흐림',d:'최근 세 번이 멀어지는 쪽이에요. 많이 가까워진 하루면 바로 올라가요.'},{n:'어둠',d:'최근 세 번 거의 모두 많이 멀어졌어요. 오늘 하루로 달라지기 시작해요.'}];
const RV=[[2,'많이<br>가까이','많이 가까워졌어요'],[1,'조금<br>가까이','조금 가까워졌어요'],[-1,'조금<br>멀리','조금 멀어졌어요'],[-2,'많이<br>멀리','많이 멀어졌어요']];
/* 평판: 가장 최근 평가 세 번의 합. 평가하지 않은 날은 그대로 이어지고, 새 평가가 들어오면 가장 오래된 하나를 밀어낸다 */
const WIN=3;
function ddScore(x,upto){upto=upto||TODAY;const ds=Object.keys(S.rate).filter(t=>t<=upto&&t>=(x.at||'0000')&&num((S.rate[t]||{})[x.id])).sort().reverse().slice(0,WIN),L=ds.map(t=>+S.rate[t][x.id]);
 return{s:L.reduce((a,b)=>a+b,0),n:L.length,L,ds,p:L.filter(v=>v>0).length,m:L.filter(v=>v<0).length}}
const tierOf=sc=>sc>=5?0:sc>=2?1:sc>=-1?2:sc>=-4?3:4;
const sgn=v=>(v>0?'+':v<0?'−':'')+Math.abs(v);
const ddLeft=x=>dd(TODAY,x.d);
const dLabel=x=>{const n=ddLeft(x);return n>0?'D-'+n:n===0?'D-DAY':'D+'+(-n)};
const ddSorted=()=>GD().sort((a,b)=>(a.d<TODAY)-(b.d<TODAY)||(a.d<b.d?-1:a.d>b.d?1:0));
const ddLive=()=>ddSorted().filter(x=>x.d>=TODAY);
/* 평가 얼굴(11.6): 작은 시계다. 고리와 두 눈, 그리고 시곗바늘이 입이라서 10시 10분이면 웃고, 9시 15분이면 덤덤하고, 8시 20분이면 운다.
   [색, 그늘, 빛], 바늘 끝(가로 · 세로), 바늘이 만나는 높이, 눈 높이. 18픽셀보다 작으면 가는 빛을 빼고 굵게 그린다 */
const FCC=[['#FFC23A','#8D6B3D','#FFE8B4'],['#FFE27A','#8D7B5D','#FFF4CC'],['#DCE3F4','#7C7C9A','#F2F4FB'],['#93A9E6','#575F93','#D6DEF6'],['#7A73D6','#4A4391','#D2CFF1']],FCH=[[8.9,-6,28.2,15],[9.1,-2.9,26.9,15.4],[8.9,0,25.6,16],[8.9,2.9,24.3,16.4],[8.5,5.1,23.2,16.6]];
function face(t,sz){sz=sz||32;const[c,d,l]=FCC[t],[hx,hy,py,ey]=FCH[t],s=sz<18,O=(W,k,a)=>'<circle cx="20" cy="20" r="15.4" fill="none" stroke="'+k+'" stroke-width="'+W+'"'+(a||'')+'/>',V=(W,k,a)=>'<path d="M'+(20-hx)+' '+(py+hy)+'L20 '+py+'L'+(20+hx)+' '+(py+hy)+'" fill="none" stroke="'+k+'" stroke-width="'+W+'" stroke-linecap="round" stroke-linejoin="round"'+(a||'')+'/>',
 e=x=>t===0?'<path d="M'+(x-2.9)+' '+(ey+1.2)+'q2.9-4.4 5.8 0" fill="none" stroke="'+l+'" stroke-width="'+(s?3.2:2.6)+'" stroke-linecap="round"/>':t===4?'<path d="M'+(x-2.8)+' '+(ey-.4)+'q2.8 2.7 5.6 0" fill="none" stroke="'+l+'" stroke-width="'+(s?3.1:2.5)+'" stroke-linecap="round"/>':'<circle cx="'+x+'" cy="'+ey+'" r="'+(s?2.9:2.35)+'" fill="'+l+'"/>';
 return '<svg class="face f'+t+'" viewBox="0 0 40 40" width="'+sz+'" height="'+sz+'" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="#0E1430"/><circle cx="20" cy="22.5" r="11.5" fill="'+c+'" opacity=".16"/>'+O(s?5.6:5,d)+O(s?4.2:3.5,c)+(s?'':O(1.15,l,' opacity=".95" transform="translate(-.35 -.45)"')+'<path d="M8.9 14.6A12.3 12.3 0 0 1 15 8.8" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.7" stroke-linecap="round"/>')+e(14.2)+e(25.8)+(s?V(4.6,l):V(4.7,d)+V(3.5,c)+V(1.15,l,' transform="translate(-.25 -.55)"')+'<circle cx="20" cy="'+py+'" r="2" fill="'+l+'"/>')+(t===0&&!s?'<path d="M35.4 .8Q35.4 5.8 40.4 5.8Q35.4 5.8 35.4 10.8Q35.4 5.8 30.4 5.8Q35.4 5.8 35.4 .8Z" fill="#FFF3C4"/>':'')+'</svg>'}
/* 달력과 목표 카드에 얼굴을 띄울지(설정) · 그 목표의 얼굴(지난 목표는 그날까지의 마지막 상태) */
const faceOn=()=>!(S&&S.cfg&&S.cfg.nofc),tierAt=x=>tierOf(ddScore(x,x.d<TODAY?x.d:TODAY).s);
function gauge(sc){const p=Math.max(0,Math.min(1,(sc+2*WIN)/(4*WIN)));return '<div class="gauge"><i style="left:'+(p*100).toFixed(1)+'%">'+face(tierOf(sc),26)+'</i></div><div class="gends"><span>어둠</span><span>빛남</span></div>'}

/* ───── 운동 틀 ───── */
const MET={km:{n:'거리',u:'km',agg:'sum',b:1,st:'0.01',fmt:'km2'},min:{n:'시간',u:'분',agg:'sum',b:0,st:'0.1'},pace:{n:'페이스',u:'/km',agg:'avg',b:-1,dv:v=>num(v.km)&&+v.km>0&&num(v.min)?v.min/v.km:null,fmt:'pace'},hr:{n:'평균 심박',u:'bpm',agg:'avg',b:-1,st:'1'},
 steps:{n:'걸음',u:'걸음',agg:'sum',b:1,st:'1'},spd:{n:'평균 속도',u:'km/h',agg:'avg',b:1,dv:v=>num(v.km)&&num(v.min)&&+v.min>0?v.km/(v.min/60):null},m:{n:'거리',u:'m',agg:'sum',b:1,st:'1'},
 p100:{n:'100m 페이스',u:'/100m',agg:'avg',b:-1,dv:v=>num(v.m)&&+v.m>0&&num(v.min)?v.min/(v.m/100):null,fmt:'pace'},kg:{n:'무게',u:'kg',agg:'max',b:1,st:'0.5'},reps:{n:'한 세트 횟수',u:'회',agg:'max',b:1,st:'1'},
 sets:{n:'세트',u:'세트',agg:'sum',b:0,st:'1'},
 /* 세트별로 적은 기록은 남길 때 요약(vv 볼륨 · e1 추정 1RM · tr 총 횟수 · ts 총 시간)을 함께 둔다. 예전 기록(세트 수 × 같은 횟수)은 곱해서 어림한다 */
 vol:{n:'볼륨',u:'kg',agg:'sum',b:1,dv:v=>num(v.vv)?+v.vv:num(v.kg)&&num(v.reps)?v.kg*v.reps*(num(v.sets)?+v.sets:1):null},sec:{n:'버틴 시간',u:'',agg:'max',b:1,st:'1',fmt:'sec'},
 tr:{n:'총 횟수',u:'회',agg:'sum',b:1,dv:v=>num(v.tr)?+v.tr:num(v.reps)?v.reps*(num(v.sets)?+v.sets:1):null},ts:{n:'총 버틴 시간',u:'',agg:'sum',b:1,fmt:'sec',dv:v=>num(v.ts)?+v.ts:num(v.sec)?v.sec*(num(v.sets)?+v.sets:1):null},
 vam:{n:'시간당 오른 높이',u:'m/h',agg:'avg',b:1,dv:v=>num(v.elev)&&+v.elev>0&&num(v.min)&&+v.min>0?v.elev/(v.min/60):null},rpm:{n:'분당 횟수',u:'회/분',agg:'avg',b:1,dv:v=>num(v.cnt)&&+v.cnt>0&&num(v.min)&&+v.min>0?v.cnt/v.min:null},
 elev:{n:'오른 높이',u:'m',agg:'sum',b:1,st:'1'},bw:{n:'몸무게',u:'kg',agg:'avg',b:0,st:'0.1'},waist:{n:'허리둘레',u:'cm',agg:'avg',b:-1,st:'0.1'},rhr:{n:'안정시 심박',u:'bpm',agg:'avg',b:-1,st:'1'},cnt:{n:'횟수',u:'회',agg:'sum',b:1,st:'1'},
 cad:{n:'케이던스',u:'spm',agg:'avg',b:1,st:'1'},
 /* 추정 1RM: 무게와 횟수(12회 이하)로 한 번 들 수 있는 무게를 어림한다(Epley: 무게 × (1 + 횟수 ÷ 30), 1회면 그 무게). 횟수가 달라도 견줄 수 있게 */
 e1rm:{n:'추정 1RM',u:'kg',agg:'max',b:1,dv:v=>num(v.e1)?+v.e1:num(v.kg)&&+v.kg>0&&num(v.reps)&&+v.reps>=1&&+v.reps<=12?(+v.reps===1?+v.kg:v.kg*(1+v.reps/30)):null},
 /* 운동 횟수: 기록 한 건 = 한 번 (주 · 월로 묶어 본다) */
 n:{n:'운동 횟수',u:'번',agg:'sum',b:1,dv:()=>1},
 eff:{n:'심박당 거리',u:'m',agg:'avg',b:1,fmt:'d2',dv:v=>num(v.km)&&+v.km>0&&num(v.min)&&+v.min>0&&num(v.hr)&&+v.hr>0?v.km*1000/v.min/v.hr:null},
 stride:{n:'보폭',u:'m',agg:'avg',b:0,fmt:'d2',dv:v=>num(v.km)&&+v.km>0&&num(v.min)&&+v.min>0&&num(v.cad)&&+v.cad>0?v.km*1000/v.min/v.cad:null}};
/* 러닝: 거리 · 시간(초까지) · 평균 심박 · 케이던스를 적고, 페이스 · 심박당 거리(심박 한 번에 가는 거리 = 체력) · 보폭은 계산한다 */
const RUNM=['km','min','pace','hr','cad','eff','stride'];
const isRun=p=>!!p&&p.k==='run';
const secT=p=>p.m.some(k=>k==='pace'||k==='spd'||k==='p100');
const FEEL=['아주 쉬움','쉬움','적당','조금 힘듦','힘듦','아주 힘듦'];
/* 운동 틀: 근력은 세트마다 무게 × 횟수, 맨몸은 세트마다 횟수, 플랭크는 세트마다 버틴 시간을 적는다(smode) */
const SKR=['kg','reps','sets','vol','e1rm','tr'],SKB=['reps','sets','tr'];
/* 운동 틀: 갈래와 부위로 묶는다 (지구력 · 하체 · 가슴 · 어깨 · 등 · 팔 · 몸통 · 유연성 · 몸). c는 묶음 색 */
const KR=k=>({k,m:SKR.slice()}),KB=k=>({k,m:SKB.slice()});
const CAT=[{th:'달리기 · 지구력',c:2,it:[{k:'run',n:'러닝',m:RUNM.slice()},{k:'walk',n:'걷기',m:['km','min','steps','hr','pace']},{k:'bike',n:'자전거',m:['km','min','hr','elev','spd']},{k:'swim',n:'수영',m:['m','min','hr','p100']},{k:'hike',n:'등산',m:['km','min','elev','hr','vam']},{k:'rope',n:'줄넘기',m:['min','cnt','rpm']}]},
 {th:'하체',c:1,it:[Object.assign(KR('squat'),{n:'스쿼트'}),Object.assign(KR('dead'),{n:'데드리프트'}),Object.assign(KR('legp'),{n:'레그프레스'}),Object.assign(KB('sq0'),{n:'맨몸 스쿼트'}),Object.assign(KB('lunge'),{n:'런지'})]},
 {th:'가슴 · 어깨',c:5,it:[Object.assign(KR('bench'),{n:'벤치프레스'}),Object.assign(KR('ohp'),{n:'숄더프레스'}),Object.assign(KB('pu'),{n:'팔굽혀펴기'}),Object.assign(KB('dips'),{n:'딥스'})]},
 {th:'등 · 팔',c:6,it:[Object.assign(KR('lat'),{n:'랫풀다운'}),Object.assign(KR('brow'),{n:'바벨 로우'}),Object.assign(KB('pull'),{n:'턱걸이'}),Object.assign(KR('curl'),{n:'덤벨 컬'})]},
 {th:'몸통',c:4,it:[{k:'plank',n:'플랭크',m:['sec','sets','ts']},Object.assign(KB('su'),{n:'윗몸일으키기'})]},
 {th:'유연성',c:3,it:[{k:'yoga',n:'스트레칭 · 요가',m:['min']}]},
 {th:'몸',c:8,it:[{k:'bw',n:'몸무게',m:['bw']},{k:'waist',n:'허리둘레',m:['waist']},{k:'rhr',n:'안정시 심박',m:['rhr']}]}];
const catItem=k=>{for(const c of CAT)for(const x of c.it)if(x.k===k)return Object.assign({th:c.th,bc:c.c},x);return null};
const tpOf=id=>S.tp.find(p=>p.id===id)||null;
/* 종목 그림: 직접 그린 선 그림(24칸). 운동 틀에서 담으면 그 운동의 그림, 직접 만든 종목은 골라서 */
const ICON={
 bench:'<path d="M3.4 16.6h17.2M6.4 16.6v3.2M17.6 16.6v3.2"/><circle cx="6.6" cy="13.6" r="1.6"/><path d="M8.4 14.2h6.6l2.4 2.4M10.2 14V8.6M13.4 14V8.6M4.6 8.6h14.8M5.4 6.8v3.6M18.6 6.8v3.6"/>',
 squat:'<circle cx="12" cy="4" r="1.6"/><path d="M3.6 7h16.8M4.8 5.2v3.6M19.2 5.2v3.6M8.6 7l1.4 2.4h4l1.4-2.4M12 9.4v3.6M12 13l-4.2 2.4.8 4.2M12 13l4.2 2.4-.8 4.2M7 19.6h2.6M14.4 19.6h2.6"/>',
 dead:'<circle cx="6" cy="5.2" r="1.7"/><path d="M7.6 6.6l6.2 3.4 1 4.6-1.2 5.2M12.6 19.8h2.8M8.6 7.2l.4 9.4"/><path d="M4.4 16.6h9.4"/><circle cx="9" cy="16.6" r="2.6"/>',
 ohp:'<circle cx="12" cy="8.4" r="1.7"/><path d="M4.4 3.6h15.2M5.2 2v3.2M18.8 2v3.2M8.6 3.8l-.4 7.2h7.6l-.4-7.2M12 11v5.2M12 16.2l-2.6 4.2M12 16.2l2.6 4.2"/>',
 lat:'<path d="M12 1.8v3.4M5.2 5.6q6.8-1.6 13.6 0M7 5.6l2.2 5.8M17 5.6l-2.2 5.8"/><circle cx="12" cy="9.4" r="1.6"/><path d="M9.2 11.6h5.6M12 11.6v5M12 16.6h4.4v3.6M6.8 16.6h9.6M8.2 16.6v3.6"/>',
 legp:'<circle cx="5.4" cy="9.6" r="1.6"/><path d="M6.6 11l3.8 4.4M10.4 15.4l4.6-1.4 1.4-4.6M14.4 6.4l5.2 5.2M7.4 10.8l3.4-2.4M3 19.2h11.2M10.4 15.4l-1 3.8"/>',
 brow:'<circle cx="5" cy="7.6" r="1.6"/><path d="M6.6 8.4h7.2l2 4.8-.8 6.4M14 19.6h3M9.6 8.6v5.4"/><circle cx="9.6" cy="15.6" r="2.4"/><path d="M5.6 15.6h8"/>',
 dumbbell:'<path d="M8.4 15.6l7.2-7.2M5.6 13.4l5 5M7.2 11.8l5 5M11.8 7.2l5 5M13.4 5.6l5 5"/>',
 pushup:'<circle cx="18.8" cy="7.6" r="1.7"/><path d="M17.2 8.8L4.2 13.6M15.6 9.6l.6 6.8M14.8 16.4h3M4.2 13.6l-.8 3"/>',
 situp:'<circle cx="7" cy="9.2" r="1.6"/><path d="M8 10.8l3.6 6.6h-6M11.6 17.4l4.6-4.4 3 6.2M3 19.4h18M8.4 11.2l3.2-1.6"/>',
 pullup:'<path d="M3 3.4h18M8 3.4l.4 5.6M16 3.4l-.4 5.6"/><circle cx="12" cy="6.6" r="1.6"/><path d="M8.4 9.2h7.2M12 9.2v6.2M12 15.4l-2.2 4.8M12 15.4l2.2 4.8"/>',
 dips:'<circle cx="12" cy="4.6" r="1.6"/><path d="M8.6 7.4h6.8M8.6 7.4l-2.2 4.4M15.4 7.4l2.2 4.4M12 7.4v6.2M12 13.6l-1.6 3.8 1.8 2.4M12 13.6l1.6 3.8M4.2 11.8h4.4M15.4 11.8h4.4M5.6 11.8v8.4M18.4 11.8v8.4"/>',
 airsq:'<circle cx="8.6" cy="4.4" r="1.7"/><path d="M9.2 6.4l2.2 6.8h4.6l-1.2 6.4M13.8 19.6h3M9.6 8.2h7.2"/>',
 lunge:'<circle cx="12" cy="3.8" r="1.7"/><path d="M12 5.8v6.4M12 12.2l4 .6.4 6.6M12 12.2l-3.2 4.6-3.6 1.2M8.6 8.4h6.8M3 19.6h18"/>',
 run:'<circle cx="15.2" cy="4.4" r="1.9"/><path d="M13.6 7.6l-2.4 5.2 3.3 2.9-1.1 4.9M11.2 12.8l-2.5 3.6-3.6-.4M8.3 9.8l2.3-2 3 .2 2.4 2.6 2.7.6"/>',
 walk:'<circle cx="12.6" cy="4.4" r="1.9"/><path d="M12.2 7.6l-.8 5.6 2.5 3.4.8 3.9M11.4 13.2l-1.7 3.4-1.4 3.9M9 11.2l1.8-3.2 2.6.4 1.8 3"/>',
 bike:'<circle cx="6" cy="16.2" r="3.6"/><circle cx="18" cy="16.2" r="3.6"/><path d="M6 16.2l3.6-6.4h5.6L18 16.2M9.6 9.8l3 6.4H6M15.2 9.8l.6-2.4h1.8M8.4 7.6h2.6"/>',
 swim:'<circle cx="16.8" cy="6.4" r="1.9"/><path d="M4.2 12.6l4.6-3.4 3.4 2.4 2.6-1.6M2.8 17.4c1.6 0 1.6-1.3 3.2-1.3s1.6 1.3 3.2 1.3 1.6-1.3 3.2-1.3 1.6 1.3 3.2 1.3 1.6-1.3 3.2-1.3 1.6 1.3 2.4 1.3"/>',
 lift:'<path d="M2.6 12h18.8M5.6 8.4v7.2M8.2 6.8v10.4M15.8 6.8v10.4M18.4 8.4v7.2"/>',
 body:'<circle cx="5.2" cy="9.6" r="1.8"/><path d="M7.2 11l11.6 3.6M9.4 11.6v5.2M18.8 14.6l1.4 2.2M3 19.2h18"/>',
 hike:'<path d="M2.8 19.2l6.4-10.4 3.8 6 2.6-3.8 5.6 8.2z"/><path d="M9.2 8.8V4.6l3.2 1.2-3.2 1.2"/>',
 rope:'<path d="M6.4 3.6v4.6M17.6 3.6v4.6M6.4 8.2c0 10.4 11.2 10.4 11.2 0"/><circle cx="12" cy="9.6" r="1.6"/>',
 yoga:'<circle cx="12" cy="4.8" r="1.8"/><path d="M12 7.6v5.6M6.4 10.6l5.6-1.4 5.6 1.4M6.6 18.4c2.6-3.4 8.2-3.4 10.8 0M9 15.4l-2.6 3M15 15.4l2.6 3"/>',
 ball:'<circle cx="12" cy="12" r="8.4"/><path d="M12 3.6c2.8 2.4 4.2 5.2 4.2 8.4s-1.4 6-4.2 8.4M12 3.6C9.2 6 7.8 8.8 7.8 12s1.4 6 4.2 8.4M3.6 12h16.8"/>',
 racket:'<ellipse cx="9.4" cy="9.4" rx="5.2" ry="6.6" transform="rotate(-45 9.4 9.4)"/><path d="M13.3 13.3l6.9 6.9M7.4 5.8l5.8 5.8M5.8 7.4l5.8 5.8"/>',
 heart:'<path d="M12 19.8s-7.4-4.6-7.4-10.4A4.2 4.2 0 0 1 12 6.8a4.2 4.2 0 0 1 7.4 2.6c0 5.8-7.4 10.4-7.4 10.4z"/><path d="M7.6 12.2h2.6l1.3-2.2 2 4 1.3-1.8h1.6"/>',
 scale:'<rect x="4" y="4.4" width="16" height="15.6" rx="3.6"/><path d="M8.6 10.2a3.4 3.4 0 0 1 6.8 0M12 10.2l1.4-1.8"/>',
 tape:'<rect x="2.8" y="8.6" width="18.4" height="6.8" rx="1.6"/><path d="M6.6 8.6v2.6M10.4 8.6v3.6M14.2 8.6v2.6M18 8.6v3.6"/>',
 spark:'<path d="M12 3.2l1.9 6.9 6.9 1.9-6.9 1.9-1.9 6.9-1.9-6.9-6.9-1.9 6.9-1.9z"/>'};
const ICK={run:'run',walk:'walk',bike:'bike',swim:'swim',bench:'bench',squat:'squat',dead:'dead',ohp:'ohp',lat:'lat',legp:'legp',brow:'brow',curl:'dumbbell',pu:'pushup',su:'situp',pull:'pullup',dips:'dips',sq0:'airsq',lunge:'lunge',plank:'body',hike:'hike',rope:'rope',yoga:'yoga',bw:'scale',waist:'tape',rhr:'heart'};
const ICNM={spark:'별빛',run:'달리기',walk:'걷기',bike:'자전거',swim:'수영',lift:'바벨',body:'맨몸',hike:'산',rope:'줄넘기',yoga:'요가',ball:'공',racket:'라켓',heart:'심장',scale:'체중계',tape:'줄자',bench:'벤치',squat:'스쿼트',dead:'데드리프트',ohp:'머리 위로 밀기',lat:'당겨 내리기',legp:'레그프레스',brow:'로우',dumbbell:'덤벨',pushup:'팔굽혀펴기',situp:'윗몸일으키기',pullup:'턱걸이',dips:'딥스',airsq:'맨몸 스쿼트',lunge:'런지'};
const ICPICK=['spark','run','walk','bike','swim','hike','rope','lift','dumbbell','bench','squat','dead','ohp','lat','legp','brow','pushup','pullup','dips','airsq','lunge','situp','body','yoga','ball','racket','heart','scale','tape'];
const icOf=p=>p&&ICON[p.ic]?p.ic:(p&&ICK[p.k])||'spark';
const icSVG=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+(ICON[k]||ICON.spark)+'</svg>';
/* 종목 풍경: 큰 칸 뒤에 은은하게 깔리는 그 운동의 자리(트랙 · 물 · 원판 · 철봉 …). 180×124칸, 오른쪽 아래에 모인다 */
const SCN={spark:'<path class="t" d="M92 108 L112 84 L136 94 L152 64 L174 76"/><path class="t" d="M136 94 L162 114"/><path class="t" d="M152 64 L182 42"/><circle class="g" cx="92" cy="108" r="2.2"/><circle class="g" cx="112" cy="84" r="2.2"/><circle class="g" cx="136" cy="94" r="2.2"/><circle class="g" cx="152" cy="64" r="2.2"/><circle class="g" cx="174" cy="76" r="2.2"/><circle class="g" cx="162" cy="114" r="2.2"/><circle class="g" cx="182" cy="42" r="2.2"/><path class="g" d="M152 57 Q152 64 159 64 Q152 64 152 71 Q152 64 145 64 Q152 64 152 57 Z"/><path class="g" d="M124 48 Q124 52 128 52 Q124 52 124 56 Q124 52 120 52 Q124 52 124 48 Z"/><path class="g" d="M178 97 Q178 102 183 102 Q178 102 178 107 Q178 102 173 102 Q178 102 178 97 Z"/>',
 run:'<path class="f" d="M36 160 A114 114 0 0 1 150 46 H186 V116 H150 A44 44 0 0 0 106 160 Z"/><path class="s" d="M106 160 A44 44 0 0 1 150 116 H186"/><path d="M92 160 A58 58 0 0 1 150 102 H186"/><path d="M78 160 A72 72 0 0 1 150 88 H186"/><path d="M64 160 A86 86 0 0 1 150 74 H186"/><path d="M50 160 A100 100 0 0 1 150 60 H186"/><path class="s" d="M36 160 A114 114 0 0 1 150 46 H186"/><path class="s" d="M166 46 L166 116"/><path class="s" d="M171 46 L171 116"/>',
 walk:'<path class="f" d="M102.9 145.7 L107.3 141.7 L111.7 137.7 L116 133.6 L120.3 129.5 L124.4 125.3 L128.4 121.1 L132.1 116.8 L135.7 112.5 L139 108.1 L141.9 103.6 L144.6 99.1 L146.9 94.5 L148.8 89.9 L150.3 85.3 L151.5 80.7 L152.3 76.2 L152.8 71.8 L153.1 67.6 L153.1 63.4 L152.9 59.4 L152.7 55.5 L152.4 51.8 L152 48.2 L151.7 44.7 L151.5 41.2 L151.4 37.8 L151.4 34.5 L151.6 31.2 L152 27.9 L152.6 24.6 L153.6 21.2 L154.8 17.7 L156.3 14.2 L158.2 10.6 L160.4 6.9 L163 3.2 L165.8 -0.6 L169 -4.4 L172.5 -8.2 L176.3 -12.1 L172.9 -15.9 L168.6 -12.5 L164.5 -9 L160.6 -5.5 L156.9 -2 L153.5 1.6 L150.4 5.2 L147.5 8.9 L145 12.7 L142.8 16.5 L140.8 20.4 L139.2 24.4 L137.9 28.4 L136.8 32.4 L135.9 36.4 L135.3 40.3 L134.7 44.1 L134.3 47.9 L133.9 51.6 L133.4 55.2 L133 58.6 L132.4 61.9 L131.7 65 L130.9 68.1 L129.9 71 L128.8 73.8 L127.4 76.5 L125.9 79.2 L124.1 81.9 L122 84.6 L119.7 87.4 L117 90.2 L114.1 93.1 L110.8 96.1 L107.2 99.1 L103.4 102.2 L99.3 105.3 L95 108.5 L90.5 111.7 L85.8 115 L81.1 118.3 Z"/><path class="s" d="M102.9 145.7 L107.3 141.7 L111.7 137.7 L116 133.6 L120.3 129.5 L124.4 125.3 L128.4 121.1 L132.1 116.8 L135.7 112.5 L139 108.1 L141.9 103.6 L144.6 99.1 L146.9 94.5 L148.8 89.9 L150.3 85.3 L151.5 80.7 L152.3 76.2 L152.8 71.8 L153.1 67.6 L153.1 63.4 L152.9 59.4 L152.7 55.5 L152.4 51.8 L152 48.2 L151.7 44.7 L151.5 41.2 L151.4 37.8 L151.4 34.5 L151.6 31.2 L152 27.9 L152.6 24.6 L153.6 21.2 L154.8 17.7 L156.3 14.2 L158.2 10.6 L160.4 6.9 L163 3.2 L165.8 -0.6 L169 -4.4 L172.5 -8.2 L176.3 -12.1"/><path class="s" d="M81.1 118.3 L85.8 115 L90.5 111.7 L95 108.5 L99.3 105.3 L103.4 102.2 L107.2 99.1 L110.8 96.1 L114.1 93.1 L117 90.2 L119.7 87.4 L122 84.6 L124.1 81.9 L125.9 79.2 L127.4 76.5 L128.8 73.8 L129.9 71 L130.9 68.1 L131.7 65 L132.4 61.9 L133 58.6 L133.4 55.2 L133.9 51.6 L134.3 47.9 L134.7 44.1 L135.3 40.3 L135.9 36.4 L136.8 32.4 L137.9 28.4 L139.2 24.4 L140.8 20.4 L142.8 16.5 L145 12.7 L147.5 8.9 L150.4 5.2 L153.5 1.6 L156.9 -2 L160.6 -5.5 L164.5 -9 L168.6 -12.5 L172.9 -15.9"/><path class="d" d="M92 132 L96.6 128.3 L101.1 124.7 L105.5 121 L109.8 117.4 L113.9 113.8 L117.8 110.1 L121.5 106.5 L124.9 102.8 L128 99.2 L130.8 95.5 L133.3 91.8 L135.5 88.2 L137.3 84.5 L138.9 80.9 L140.1 77.2 L141.1 73.6 L141.9 70 L142.4 66.3 L142.7 62.7 L142.9 59 L143.1 55.3 L143.1 51.7 L143.1 48.1 L143.2 44.4 L143.4 40.8 L143.7 37.1 L144.1 33.4 L144.7 29.8 L145.6 26.2 L146.7 22.5 L148.2 18.8 L149.9 15.2 L151.9 11.6 L154.3 7.9 L156.9 4.2 L159.9 0.6 L163.2 -3.1 L166.8 -6.7 L170.6 -10.3 L174.6 -14"/>',
 bike:'<circle class="s" cx="150" cy="108" r="58"/><circle cx="150" cy="108" r="52"/><circle class="f" cx="150" cy="108" r="7"/><circle cx="150" cy="108" r="7"/><path class="t" d="M157 108 L200.5 95.4"/><path class="t" d="M156.6 110.4 L193.1 137.1"/><path class="t" d="M155.4 112.5 L196.7 130.8"/><path class="t" d="M153.5 114.1 L164.3 158"/><path class="t" d="M151.2 114.9 L171.2 155.5"/><path class="t" d="M148.8 114.9 L128.8 155.5"/><path class="t" d="M146.5 114.1 L135.7 158"/><path class="t" d="M144.6 112.5 L103.3 130.8"/><path class="t" d="M143.4 110.4 L106.9 137.1"/><path class="t" d="M143 108 L99.5 95.4"/><path class="t" d="M143.4 105.6 L98.3 102.6"/><path class="t" d="M144.6 103.5 L119.4 65.9"/><path class="t" d="M146.5 101.9 L113.9 70.6"/><path class="t" d="M148.8 101.1 L153.6 56.1"/><path class="t" d="M151.2 101.1 L146.4 56.1"/><path class="t" d="M153.5 101.9 L186.1 70.6"/><path class="t" d="M155.4 103.5 L180.6 65.9"/><path class="t" d="M156.6 105.6 L201.7 102.6"/>',
 swim:'<path class="o" d="M44 50 L190 50"/><path class="t" d="M40 50 L186 50"/><path class="o" d="M44 120 L190 120"/><path class="t" d="M40 120 L186 120"/><rect class="g" x="64" y="82.5" width="94" height="5" rx="2.5"/><rect class="g" x="155.5" y="70" width="5" height="30" rx="2.5"/><path class="t" d="M50 66.8 L53 67.6 L56 68 L59 68.2 L62 68 L65 67.5 L68 66.8 L71 65.9 L74 65.1 L77 64.4 L80 63.9 L83 63.8 L86 64 L89 64.6 L92 65.4 L95 66.2 L98 67.1 L101 67.7 L104 68.1 L107 68.2 L110 67.9 L113 67.3 L116 66.5 L119 65.7 L122 64.8 L125 64.2 L128 63.8 L131 63.8 L134 64.2 L137 64.8 L140 65.6 L143 66.5 L146 67.3 L149 67.9 L152 68.2 L155 68.1 L158 67.8 L161 67.1 L164 66.3 L167 65.4 L170 64.6 L173 64.1 L176 63.8 L179 63.9 L182 64.3 L185 65"/><path class="t" d="M50 104.8 L53 105.6 L56 106 L59 106.2 L62 106 L65 105.5 L68 104.8 L71 103.9 L74 103.1 L77 102.4 L80 101.9 L83 101.8 L86 102 L89 102.6 L92 103.4 L95 104.2 L98 105.1 L101 105.7 L104 106.1 L107 106.2 L110 105.9 L113 105.3 L116 104.5 L119 103.7 L122 102.8 L125 102.2 L128 101.8 L131 101.8 L134 102.2 L137 102.8 L140 103.6 L143 104.5 L146 105.3 L149 105.9 L152 106.2 L155 106.1 L158 105.8 L161 105.1 L164 104.3 L167 103.4 L170 102.6 L173 102.1 L176 101.8 L179 101.9 L182 102.3 L185 103"/>',
 hike:'<path class="s" d="M165.8 98 L166 98.8 L166.1 99.5 L166 100.3 L165.8 101.1 L165.5 101.8 L165 102.5 L164.5 103.2 L163.8 103.7 L163.1 104.2 L162.4 104.6 L161.6 105 L160.8 105.2 L160 105.5 L159.2 105.6 L158.4 105.8 L157.6 105.8 L156.8 105.9 L156 105.9 L155.2 105.8 L154.4 105.7 L153.7 105.5 L153 105.3 L152.3 105 L151.6 104.6 L151 104.2 L150.4 103.8 L149.9 103.3 L149.5 102.7 L149.1 102.2 L148.8 101.6 L148.5 101 L148.2 100.5 L148 99.9 L147.8 99.3 L147.6 98.6 L147.4 98 L147.3 97.3 L147.2 96.6 L147.1 95.9 L147.1 95.2 L147.1 94.4 L147.3 93.6 L147.5 92.9 L147.9 92.1 L148.4 91.4 L149 90.8 L149.8 90.3 L150.6 89.8 L151.5 89.5 L152.4 89.3 L153.3 89.3 L154.3 89.4 L155.2 89.6 L156 89.9 L156.8 90.2 L157.5 90.6 L158.1 91 L158.7 91.5 L159.3 91.9 L159.8 92.3 L160.3 92.7 L160.8 93.1 L161.3 93.4 L161.8 93.8 L162.3 94.1 L162.9 94.5 L163.5 95 L164.1 95.4 L164.6 96 L165.1 96.6 L165.5 97.3 Z"/><path d="M181.3 98 L181.6 99.9 L181.5 101.9 L181.1 103.8 L180.3 105.7 L179.3 107.4 L178 109 L176.4 110.4 L174.7 111.7 L172.9 112.7 L171.1 113.6 L169.2 114.3 L167.2 114.9 L165.3 115.4 L163.4 115.8 L161.6 116.1 L159.7 116.3 L157.8 116.4 L156 116.4 L154.2 116.3 L152.3 116.1 L150.5 115.7 L148.8 115.2 L147.1 114.6 L145.5 113.9 L143.9 113 L142.5 112 L141.2 110.9 L140 109.7 L138.9 108.4 L138 107.1 L137.1 105.7 L136.3 104.2 L135.6 102.8 L134.9 101.2 L134.4 99.6 L133.9 98 L133.5 96.3 L133.2 94.5 L133.1 92.7 L133.2 90.8 L133.5 88.9 L134.1 87 L134.9 85.2 L136.1 83.5 L137.5 81.9 L139.2 80.6 L141.1 79.5 L143.2 78.7 L145.4 78.2 L147.6 78 L149.8 78 L152 78.4 L154.1 78.9 L156 79.6 L157.8 80.4 L159.4 81.2 L160.9 82.1 L162.3 82.9 L163.6 83.7 L165 84.5 L166.3 85.2 L167.7 85.8 L169.2 86.5 L170.7 87.2 L172.3 88 L174 89 L175.6 90.1 L177.1 91.3 L178.5 92.8 L179.7 94.4 L180.6 96.1 Z"/><path d="M197.7 98 L197.8 101.2 L197.2 104.3 L196.1 107.4 L194.5 110.2 L192.5 112.8 L190.1 115.1 L187.5 117.2 L184.7 118.9 L181.7 120.4 L178.8 121.6 L175.9 122.7 L172.9 123.5 L170.1 124.3 L167.3 124.9 L164.4 125.4 L161.6 125.8 L158.8 126.1 L156 126.3 L153.1 126.4 L150.3 126.2 L147.4 125.9 L144.6 125.3 L141.8 124.5 L139.1 123.4 L136.6 122.1 L134.1 120.7 L131.9 119 L129.8 117.1 L127.9 115.1 L126.2 113 L124.6 110.7 L123.2 108.4 L122 105.9 L120.9 103.4 L119.9 100.7 L119.1 98 L118.6 95.2 L118.4 92.2 L118.4 89.2 L118.8 86.2 L119.6 83.3 L120.9 80.4 L122.6 77.7 L124.7 75.2 L127.3 73 L130.1 71.2 L133.3 69.8 L136.6 68.8 L140.1 68.3 L143.5 68.1 L146.9 68.4 L150.1 68.9 L153.2 69.7 L156 70.6 L158.6 71.7 L161.1 72.7 L163.5 73.7 L165.8 74.6 L168.1 75.4 L170.5 76.2 L172.9 77 L175.5 77.8 L178.2 78.7 L181.1 79.7 L183.9 81 L186.8 82.5 L189.5 84.4 L192 86.6 L194.1 89.1 L195.8 91.9 L197.1 94.9 Z"/><path class="s" d="M214.1 98 L213.5 102.4 L212.2 106.6 L210.1 110.6 L207.4 114.3 L204.2 117.5 L200.7 120.4 L197 122.9 L193.1 125.1 L189.2 126.9 L185.4 128.5 L181.7 129.9 L178 131.1 L174.4 132.2 L170.8 133.3 L167.2 134.3 L163.5 135.1 L159.8 135.9 L156 136.5 L152.1 136.8 L148.1 136.9 L144.1 136.7 L140 136.1 L136.1 135.2 L132.2 133.9 L128.5 132.2 L125 130.2 L121.7 127.8 L118.7 125.2 L115.9 122.4 L113.4 119.4 L111.2 116.2 L109.2 112.8 L107.4 109.3 L106 105.7 L104.8 101.9 L104 98 L103.5 94 L103.5 89.9 L103.9 85.9 L104.9 81.8 L106.5 77.9 L108.6 74.2 L111.3 70.8 L114.5 67.7 L118.1 65.1 L122.2 63 L126.5 61.4 L131 60.3 L135.5 59.8 L140 59.7 L144.3 60 L148.4 60.6 L152.3 61.4 L156 62.3 L159.5 63.2 L162.9 64 L166.2 64.8 L169.6 65.5 L173.1 66.1 L176.8 66.7 L180.6 67.4 L184.7 68.3 L188.8 69.4 L193.1 70.9 L197.3 72.8 L201.3 75.2 L205 78.1 L208.3 81.5 L210.9 85.2 L212.8 89.3 L213.9 93.6 Z"/><path d="M229.2 98 L227.6 103.4 L225.2 108.6 L221.9 113.4 L218.1 117.6 L213.8 121.4 L209.3 124.8 L204.7 127.6 L200.1 130.2 L195.5 132.4 L191.1 134.4 L186.9 136.3 L182.7 138.2 L178.5 140 L174.3 141.7 L170 143.5 L165.5 145.1 L160.9 146.5 L156 147.7 L150.9 148.5 L145.7 148.9 L140.3 148.9 L135 148.3 L129.7 147.1 L124.5 145.4 L119.6 143.2 L114.9 140.6 L110.6 137.5 L106.7 134 L103.1 130.2 L99.9 126.1 L97.2 121.9 L94.8 117.4 L92.7 112.7 L91.1 107.9 L90 103 L89.3 98 L89.1 92.9 L89.5 87.8 L90.6 82.8 L92.3 77.8 L94.6 73.1 L97.7 68.7 L101.4 64.7 L105.6 61.2 L110.3 58.3 L115.4 55.9 L120.7 54.1 L126.1 52.9 L131.5 52.3 L136.8 52 L141.9 52.1 L146.8 52.4 L151.5 52.9 L156 53.4 L160.4 53.8 L164.9 54.1 L169.4 54.4 L174.1 54.7 L179.1 55 L184.3 55.4 L189.7 56.1 L195.3 57.2 L201 58.8 L206.7 61 L212.1 63.8 L217.1 67.3 L221.4 71.5 L225 76.2 L227.6 81.3 L229.2 86.8 L229.8 92.4 Z"/><path d="M241.9 98 L239.2 104.3 L235.5 110.2 L231.2 115.5 L226.4 120.3 L221.3 124.5 L216.1 128.2 L211 131.5 L206 134.5 L201.3 137.4 L196.6 140.1 L192.1 142.9 L187.6 145.6 L183.1 148.4 L178.3 151.3 L173.3 154 L167.9 156.6 L162.1 158.8 L156 160.7 L149.6 162 L142.9 162.7 L136.1 162.7 L129.3 161.9 L122.6 160.3 L116.1 158.1 L110 155.1 L104.3 151.6 L99.1 147.5 L94.4 142.9 L90.3 138 L86.6 132.8 L83.5 127.4 L81 121.7 L78.9 116 L77.4 110.1 L76.4 104.1 L76 98 L76.3 91.9 L77.2 85.9 L78.9 80 L81.3 74.3 L84.4 69 L88.3 64 L92.8 59.5 L97.9 55.6 L103.4 52.3 L109.3 49.6 L115.3 47.5 L121.4 45.9 L127.5 44.9 L133.5 44.2 L139.3 43.7 L144.9 43.4 L150.5 43.2 L156 42.9 L161.6 42.6 L167.3 42.3 L173.2 42 L179.5 41.9 L186.1 41.9 L193 42.3 L200 43.3 L207.2 44.9 L214.3 47.3 L221.1 50.5 L227.4 54.5 L232.9 59.4 L237.5 65 L240.9 71.1 L243.1 77.7 L244 84.5 L243.5 91.3 Z"/><path class="f" d="M152 100 L156 93 L160 100 Z"/>',
 rope:'<path class="s" d="M124 54 C124 150 176 150 176 54"/><path class="t" d="M124 54 C124 128 176 128 176 54"/><path class="t" d="M124 54 C124 104 176 104 176 54"/><rect class="g" x="120" y="36" width="8" height="20" rx="4"/><rect class="g" x="172" y="36" width="8" height="20" rx="4"/><path d="M84 120 L190 120"/><path class="d" d="M134 120 h32"/>',
 lift:'<circle class="t" cx="164" cy="84" r="46"/><circle class="f" cx="150" cy="98" r="48"/><circle class="s" cx="150" cy="98" r="48"/><circle cx="150" cy="98" r="40.3"/><circle cx="150" cy="98" r="14.4"/><circle class="s" cx="150" cy="98" r="4.8"/>',
 dumbbell:'<path class="s" d="M98 80 L186 80"/><rect class="f" x="104" y="54.4" width="10.8" height="21.6" rx="3"/><rect class="s" x="104" y="54.4" width="10.8" height="21.6" rx="3"/><path d="M114.8 65.2 L132.8 65.2"/><rect class="f" x="132.8" y="54.4" width="10.8" height="21.6" rx="3"/><rect class="s" x="132.8" y="54.4" width="10.8" height="21.6" rx="3"/><rect class="f" x="153.6" y="51.4" width="12.3" height="24.6" rx="3"/><rect class="s" x="153.6" y="51.4" width="12.3" height="24.6" rx="3"/><path d="M165.9 63.7 L183.9 63.7"/><rect class="f" x="183.9" y="51.4" width="12.3" height="24.6" rx="3"/><rect class="s" x="183.9" y="51.4" width="12.3" height="24.6" rx="3"/><rect class="f" x="206.2" y="48.4" width="13.8" height="27.6" rx="3"/><rect class="s" x="206.2" y="48.4" width="13.8" height="27.6" rx="3"/><path d="M220 62.2 L238 62.2"/><rect class="f" x="238" y="48.4" width="13.8" height="27.6" rx="3"/><rect class="s" x="238" y="48.4" width="13.8" height="27.6" rx="3"/><path class="s" d="M90 128 L186 128"/><rect class="f" x="96" y="100" width="12" height="24" rx="3"/><rect class="s" x="96" y="100" width="12" height="24" rx="3"/><path d="M108 112 L128 112"/><rect class="f" x="128" y="100" width="12" height="24" rx="3"/><rect class="s" x="128" y="100" width="12" height="24" rx="3"/><rect class="f" x="150" y="97" width="13.5" height="27" rx="3"/><rect class="s" x="150" y="97" width="13.5" height="27" rx="3"/><path d="M163.5 110.5 L183.5 110.5"/><rect class="f" x="183.5" y="97" width="13.5" height="27" rx="3"/><rect class="s" x="183.5" y="97" width="13.5" height="27" rx="3"/><rect class="f" x="207" y="94" width="15" height="30" rx="3"/><rect class="s" x="207" y="94" width="15" height="30" rx="3"/><path d="M222 109 L242 109"/><rect class="f" x="242" y="94" width="15" height="30" rx="3"/><rect class="s" x="242" y="94" width="15" height="30" rx="3"/>',
 bench:'<rect class="f" x="84" y="96" width="104" height="9" rx="4.5"/><rect class="s" x="84" y="96" width="104" height="9" rx="4.5"/><path d="M100 105 L96 124"/><path d="M172 105 L176 124"/><path class="s" d="M150 96 L150 62"/><path d="M150 70 h-8 v-8"/><circle class="f" cx="150" cy="58" r="22"/><circle class="s" cx="150" cy="58" r="22"/><circle cx="150" cy="58" r="17.5"/><circle class="s" cx="150" cy="58" r="2.6"/>',
 squat:'<rect class="f" x="140" y="-4" width="12" height="132"/><path class="s" d="M140 -4 L140 128"/><path class="s" d="M152 -4 L152 128"/><circle class="g" cx="146" cy="6" r="1.6"/><circle class="g" cx="146" cy="15" r="1.6"/><circle class="g" cx="146" cy="24" r="1.6"/><circle class="g" cx="146" cy="33" r="1.6"/><circle class="g" cx="146" cy="42" r="1.6"/><circle class="g" cx="146" cy="51" r="1.6"/><circle class="g" cx="146" cy="60" r="1.6"/><circle class="g" cx="146" cy="69" r="1.6"/><circle class="g" cx="146" cy="78" r="1.6"/><circle class="g" cx="146" cy="87" r="1.6"/><circle class="g" cx="146" cy="96" r="1.6"/><circle class="g" cx="146" cy="105" r="1.6"/><circle class="g" cx="146" cy="114" r="1.6"/><circle class="g" cx="146" cy="123" r="1.6"/><path class="s" d="M140 66 h-8 v-10"/><path class="s" d="M80 56 L186 56"/><path d="M80 60 L186 60"/><rect class="f" x="164" y="28" width="8" height="60" rx="3"/><rect class="s" x="164" y="28" width="8" height="60" rx="3"/><rect class="f" x="174" y="34" width="8" height="48" rx="3"/><rect x="174" y="34" width="8" height="48" rx="3"/>',
 dead:'<path class="s" d="M40 118 L186 118"/><path class="t" d="M40 121.5 L186 121.5"/><path class="t" d="M70 118 L70 124"/><path class="t" d="M110 118 L110 124"/><path class="t" d="M150 118 L150 124"/><circle class="f" cx="148" cy="76" r="42"/><circle class="s" cx="148" cy="76" r="42"/><circle cx="148" cy="76" r="35.3"/><circle cx="148" cy="76" r="12.6"/><circle class="s" cx="148" cy="76" r="4.2"/>',
 ohp:'<path class="s" d="M70 56 L186 56"/><path d="M70 60 L186 60"/><rect class="f" x="146" y="30" width="9" height="56" rx="3"/><rect class="s" x="146" y="30" width="9" height="56" rx="3"/><rect class="f" x="157" y="36" width="9" height="44" rx="3"/><rect x="157" y="36" width="9" height="44" rx="3"/><rect class="s" x="168" y="48" width="6" height="20" rx="2"/><path class="d" d="M104 124 V78"/><path class="d" d="M120 124 V78"/><path class="d" d="M136 124 V78"/><path class="t" d="M104 84 l-5 6 M104 84 l5 6"/><path class="t" d="M120 84 l-5 6 M120 84 l5 6"/><path class="t" d="M136 84 l-5 6 M136 84 l5 6"/>',
 lat:'<circle class="f" cx="152" cy="16" r="13"/><circle class="s" cx="152" cy="16" r="13"/><circle cx="152" cy="16" r="4"/><path d="M139 16 L139 62"/><path d="M165 16 L165 80"/><path class="s" d="M84 52 Q88 62 100 62 H178 Q190 62 194 52"/><path d="M84 52 Q88 66 100 66 H178"/><rect class="f" x="156" y="80" width="24" height="5.5" rx="1.5"/><rect x="156" y="80" width="24" height="5.5" rx="1.5"/><rect class="f" x="156" y="87" width="24" height="5.5" rx="1.5"/><rect x="156" y="87" width="24" height="5.5" rx="1.5"/><rect class="f" x="156" y="94" width="24" height="5.5" rx="1.5"/><rect x="156" y="94" width="24" height="5.5" rx="1.5"/><rect class="f" x="156" y="101" width="24" height="5.5" rx="1.5"/><rect x="156" y="101" width="24" height="5.5" rx="1.5"/><rect class="f" x="156" y="108" width="24" height="5.5" rx="1.5"/><rect x="156" y="108" width="24" height="5.5" rx="1.5"/><rect class="f" x="156" y="115" width="24" height="5.5" rx="1.5"/><rect x="156" y="115" width="24" height="5.5" rx="1.5"/><rect class="f" x="156" y="122" width="24" height="5.5" rx="1.5"/><rect x="156" y="122" width="24" height="5.5" rx="1.5"/>',
 legp:'<path class="s" d="M64 130 L184.2 9.8"/><path class="s" d="M76 142 L196.2 21.8"/><path class="f" d="M113.5 80.5 L125.5 92.5 L149.5 68.5 L137.5 56.5 Z"/><path d="M113.5 80.5 L125.5 92.5 L149.5 68.5 L137.5 56.5 Z"/><path class="w" d="M96.7 63.7 L130.3 97.3"/><path d="M141.1 76.9 L154.3 90.1"/><circle class="f" cx="154.3" cy="90.1" r="15"/><circle class="s" cx="154.3" cy="90.1" r="15"/><circle cx="154.3" cy="90.1" r="4"/>',
 pushup:'<g transform="rotate(-14 160 84)"><rect class="f" x="110" y="56" width="140" height="56" rx="8"/><rect class="s" x="110" y="56" width="140" height="56" rx="8"/><path class="t" d="M122 62 L122 106"/><path class="t" d="M130 62 L130 106"/><path class="t" d="M138 62 L138 106"/><path class="t" d="M146 62 L146 106"/><path class="t" d="M154 62 L154 106"/><path class="t" d="M162 62 L162 106"/><path class="t" d="M170 62 L170 106"/><path class="t" d="M178 62 L178 106"/><path class="t" d="M186 62 L186 106"/><path class="t" d="M194 62 L194 106"/><path class="t" d="M202 62 L202 106"/><rect class="f" x="208" y="52" width="22" height="64" rx="9"/><rect class="s" x="208" y="52" width="22" height="64" rx="9"/><path d="M214 52 Q221 84 214 116"/></g>',
 pullup:'<path class="t" d="M96 62 L186 62"/><path class="t" d="M110 62 L110 74"/><path class="t" d="M138 62 L138 74"/><path class="t" d="M166 62 L166 74"/><path class="t" d="M96 74 L186 74"/><path class="t" d="M96 74 L96 86"/><path class="t" d="M124 74 L124 86"/><path class="t" d="M152 74 L152 86"/><path class="t" d="M180 74 L180 86"/><path class="t" d="M96 86 L186 86"/><path class="t" d="M110 86 L110 98"/><path class="t" d="M138 86 L138 98"/><path class="t" d="M166 86 L166 98"/><path class="t" d="M96 98 L186 98"/><path class="t" d="M96 98 L96 110"/><path class="t" d="M124 98 L124 110"/><path class="t" d="M152 98 L152 110"/><path class="t" d="M180 98 L180 110"/><path class="t" d="M96 110 L186 110"/><path class="t" d="M110 110 L110 122"/><path class="t" d="M138 110 L138 122"/><path class="t" d="M166 110 L166 122"/><path class="t" d="M96 122 L186 122"/><path class="t" d="M96 122 L96 134"/><path class="t" d="M124 122 L124 134"/><path class="t" d="M152 122 L152 134"/><path class="t" d="M180 122 L180 134"/><path class="s" d="M80 48 L186 48"/><path class="s" d="M80 53 L186 53"/><path d="M104 53 L104 124"/><path d="M170 53 L170 124"/><rect class="f" x="118" y="45.5" width="14" height="10" rx="4"/><rect class="f" x="146" y="45.5" width="14" height="10" rx="4"/>',
 dips:'<path class="t" d="M106 44 L200 44"/><path d="M118 44 L118 112"/><path d="M186 44 L186 112"/><path class="s" d="M92 56 L186 56"/><path d="M104 56 L104 124"/><path d="M172 56 L172 124"/><path class="t" d="M104 124 L118 112"/><path class="t" d="M172 124 L186 112"/><rect class="f" x="120" y="52.5" width="18" height="7" rx="3.5"/><rect class="f" x="134" y="40.5" width="18" height="7" rx="3.5"/>',
 airsq:'<path class="t" d="M60 118 L186 118"/><path class="f" d="M143.1 46 L198.5 78 L153.5 104 L98 72 Z"/><path class="f" d="M143.1 46 L198.5 78 L153.5 104 L98 72 Z"/><path class="s" d="M98 124 L153.5 156 L153.5 104 L98 72 Z"/><path class="s" d="M198.5 130 L153.5 156 L153.5 104 L198.5 78 Z"/><path class="s" d="M143.1 46 L198.5 78 L153.5 104 L98 72 Z"/>',
 lunge:'<path class="d" d="M92 128 L190 -6"/><path class="g" transform="translate(112 108) rotate(36) scale(1.15)" d="M0 -11 C5 -11 5.6 -4 4.6 0 C4 3 4.4 7 0 11 C-4.4 7 -4 3 -4.6 0 C-5.6 -4 -5 -11 0 -11 Z"/><path class="g" transform="translate(160 38) rotate(36) scale(1.15)" d="M0 -11 C5 -11 5.6 -4 4.6 0 C4 3 4.4 7 0 11 C-4.4 7 -4 3 -4.6 0 C-5.6 -4 -5 -11 0 -11 Z"/><path class="f2" transform="translate(134 104) rotate(36) scale(1.15)" d="M0 -11 C5 -11 5.6 -4 4.6 0 C4 3 4.4 7 0 11 C-4.4 7 -4 3 -4.6 0 C-5.6 -4 -5 -11 0 -11 Z"/><path class="f2" transform="translate(182 34) rotate(36) scale(1.15)" d="M0 -11 C5 -11 5.6 -4 4.6 0 C4 3 4.4 7 0 11 C-4.4 7 -4 3 -4.6 0 C-5.6 -4 -5 -11 0 -11 Z"/>',
 situp:'<path class="s" d="M84 114 L172 74"/><path class="s" d="M84 123 L174 82"/><path d="M84 114 Q78 118.5 84 123"/><path d="M108 112 L106 124"/><path d="M156 90 L164 124"/><circle class="f" cx="168" cy="60" r="7"/><circle class="s" cx="168" cy="60" r="7"/><circle class="f" cx="184" cy="60" r="7"/><circle class="s" cx="184" cy="60" r="7"/><path d="M172 72 L174 67"/>',
 body:'<circle class="f" cx="150" cy="100" r="46"/><circle class="s" cx="150" cy="100" r="46"/><rect class="s" x="145" y="45" width="10" height="7" rx="2"/><rect x="148" y="51" width="4" height="3"/><path d="M150 57 L150 65"/><path class="t" d="M154.5 57.2 L154.1 61.2"/><path class="t" d="M158.9 57.9 L158.1 61.9"/><path class="t" d="M163.3 59.1 L162.1 62.9"/><path class="t" d="M167.5 60.7 L165.9 64.4"/><path d="M171.5 62.8 L167.5 69.7"/><path class="t" d="M175.3 65.2 L172.9 68.4"/><path class="t" d="M178.8 68 L176.1 71"/><path class="t" d="M182 71.2 L179 73.9"/><path class="t" d="M184.8 74.7 L181.6 77.1"/><path d="M187.2 78.5 L180.3 82.5"/><path class="t" d="M189.3 82.5 L185.6 84.1"/><path class="t" d="M190.9 86.7 L187.1 87.9"/><path class="t" d="M192.1 91.1 L188.1 91.9"/><path class="t" d="M192.8 95.5 L188.8 95.9"/><path d="M193 100 L185 100"/><path class="t" d="M192.8 104.5 L188.8 104.1"/><path class="t" d="M192.1 108.9 L188.1 108.1"/><path class="t" d="M190.9 113.3 L187.1 112.1"/><path class="t" d="M189.3 117.5 L185.6 115.9"/><path d="M187.2 121.5 L180.3 117.5"/><path class="t" d="M184.8 125.3 L181.6 122.9"/><path class="t" d="M182 128.8 L179 126.1"/><path class="t" d="M178.8 132 L176.1 129"/><path class="t" d="M175.3 134.8 L172.9 131.6"/><path d="M171.5 137.2 L167.5 130.3"/><path class="t" d="M167.5 139.3 L165.9 135.6"/><path class="t" d="M163.3 140.9 L162.1 137.1"/><path class="t" d="M158.9 142.1 L158.1 138.1"/><path class="t" d="M154.5 142.8 L154.1 138.8"/><path d="M150 143 L150 135"/><path class="t" d="M145.5 142.8 L145.9 138.8"/><path class="t" d="M141.1 142.1 L141.9 138.1"/><path class="t" d="M136.7 140.9 L137.9 137.1"/><path class="t" d="M132.5 139.3 L134.1 135.6"/><path d="M128.5 137.2 L132.5 130.3"/><path class="t" d="M124.7 134.8 L127.1 131.6"/><path class="t" d="M121.2 132 L123.9 129"/><path class="t" d="M118 128.8 L121 126.1"/><path class="t" d="M115.2 125.3 L118.4 122.9"/><path d="M112.8 121.5 L119.7 117.5"/><path class="t" d="M110.7 117.5 L114.4 115.9"/><path class="t" d="M109.1 113.3 L112.9 112.1"/><path class="t" d="M107.9 108.9 L111.9 108.1"/><path class="t" d="M107.2 104.5 L111.2 104.1"/><path d="M107 100 L115 100"/><path class="t" d="M107.2 95.5 L111.2 95.9"/><path class="t" d="M107.9 91.1 L111.9 91.9"/><path class="t" d="M109.1 86.7 L112.9 87.9"/><path class="t" d="M110.7 82.5 L114.4 84.1"/><path d="M112.8 78.5 L119.7 82.5"/><path class="t" d="M115.2 74.7 L118.4 77.1"/><path class="t" d="M118 71.2 L121 73.9"/><path class="t" d="M121.2 68 L123.9 71"/><path class="t" d="M124.7 65.2 L127.1 68.4"/><path d="M128.5 62.8 L132.5 69.7"/><path class="t" d="M132.5 60.7 L134.1 64.4"/><path class="t" d="M136.7 59.1 L137.9 62.9"/><path class="t" d="M141.1 57.9 L141.9 61.9"/><path class="t" d="M145.5 57.2 L145.9 61.2"/><path class="w" d="M150 70 A30 30 0 1 1 120 100"/><path class="s" d="M150 100 L118 100"/><circle class="g" cx="150" cy="100" r="3"/>',
 yoga:'<circle class="g" cx="156" cy="104" r="3"/><circle class="s" cx="156" cy="104" r="14"/><circle class="t" cx="156" cy="104" r="28"/><circle class="t" cx="156" cy="104" r="42"/><circle class="s" cx="156" cy="104" r="56"/><circle class="t" cx="156" cy="104" r="70"/><circle class="t" cx="156" cy="104" r="84"/>',
 ball:'<rect class="s" x="64" y="44" width="140" height="100"/><path d="M150 44 L150 144"/><circle cx="150" cy="94" r="24"/><circle class="g" cx="150" cy="94" r="2.5"/><rect class="t" x="64" y="72" width="22" height="44"/><path class="t" d="M86 78 A18 18 0 0 1 86 110"/>',
 racket:'<rect class="f" x="56" y="44" width="200" height="104"/><rect class="s" x="56" y="44" width="200" height="104"/><path d="M56 56 L256 56"/><path d="M56 136 L256 136"/><path d="M104 56 L104 136"/><path d="M196 56 L196 136"/><path d="M104 96 L196 96"/><path class="w" d="M150 40 L150 124"/><path class="o" d="M150 40 L150 124"/>',
 heart:'<path class="t" d="M100 44 L100 124"/><path class="t" d="M110 44 L110 124"/><path class="t" d="M120 44 L120 124"/><path class="t" d="M130 44 L130 124"/><path class="t" d="M140 44 L140 124"/><path class="t" d="M150 44 L150 124"/><path class="t" d="M160 44 L160 124"/><path class="t" d="M170 44 L170 124"/><path class="t" d="M180 44 L180 124"/><path class="t" d="M100 44 L186 44"/><path class="t" d="M100 54 L186 54"/><path class="t" d="M100 64 L186 64"/><path class="t" d="M100 74 L186 74"/><path class="t" d="M100 84 L186 84"/><path class="t" d="M100 94 L186 94"/><path class="t" d="M100 104 L186 104"/><path class="t" d="M100 114 L186 114"/><path class="s" d="M50 88 L64 88 Q69 80 74 88 L78 88 L81 92 L85 50 L89 104 L92 88 L98 88 Q105 76 112 88 L122 88 Q127 80 132 88 L136 88 L139 92 L143 50 L147 104 L150 88 L156 88 Q163 76 170 88 L186 88"/>',
 scale:'<path class="s" d="M80 126 A70 70 0 0 1 220 126"/><path class="f" d="M80 126 A70 70 0 0 1 220 126 Z"/><path d="M84 126 L94 126"/><path class="t" d="M84.4 119.1 L89.3 119.6"/><path class="t" d="M85.4 112.3 L90.3 113.3"/><path class="t" d="M87.2 105.6 L92 107.1"/><path class="t" d="M89.7 99.2 L94.3 101.2"/><path d="M92.8 93 L101.5 98"/><path class="t" d="M96.6 87.2 L100.6 90.1"/><path class="t" d="M101 81.8 L104.7 85.2"/><path class="t" d="M105.8 77 L109.2 80.7"/><path class="t" d="M111.2 72.6 L114.1 76.6"/><path d="M117 68.8 L122 77.5"/><path class="t" d="M123.2 65.7 L125.2 70.3"/><path class="t" d="M129.6 63.2 L131.1 68"/><path class="t" d="M136.3 61.4 L137.3 66.3"/><path class="t" d="M143.1 60.4 L143.6 65.3"/><path d="M150 60 L150 70"/><path class="t" d="M156.9 60.4 L156.4 65.3"/><path class="t" d="M163.7 61.4 L162.7 66.3"/><path class="t" d="M170.4 63.2 L168.9 68"/><path class="t" d="M176.8 65.7 L174.8 70.3"/><path d="M183 68.8 L178 77.5"/><path class="t" d="M188.8 72.6 L185.9 76.6"/><path class="t" d="M194.2 77 L190.8 80.7"/><path class="t" d="M199 81.8 L195.3 85.2"/><path class="t" d="M203.4 87.2 L199.4 90.1"/><path d="M207.2 93 L198.5 98"/><path class="t" d="M210.3 99.2 L205.7 101.2"/><path class="t" d="M212.8 105.6 L208 107.1"/><path class="t" d="M214.6 112.3 L209.7 113.3"/><path class="t" d="M215.6 119.1 L210.7 119.6"/><path d="M216 126 L206 126"/><path class="s" d="M150 126 L130.2 71.5"/><circle class="g" cx="150" cy="126" r="5"/>',
 tape:'<path class="f" d="M88 150 A108 108 0 0 1 196 42 L196 58 A92 92 0 0 0 104 150 Z"/><path class="s" d="M104 150 A92 92 0 0 1 196 58"/><path class="s" d="M88 150 A108 108 0 0 1 196 42"/><path d="M88 150 L97 150"/><path class="t" d="M88.1 146.2 L93.1 146.4"/><path class="t" d="M88.3 142.5 L93.3 142.8"/><path class="t" d="M88.6 138.7 L93.6 139.2"/><path class="t" d="M89.1 135 L94 135.7"/><path d="M89.6 131.2 L98.5 132.8"/><path class="t" d="M90.4 127.5 L95.3 128.6"/><path class="t" d="M91.2 123.9 L96.1 125.1"/><path class="t" d="M92.2 120.2 L97 121.6"/><path class="t" d="M93.3 116.6 L98 118.2"/><path d="M94.5 113.1 L103 116.1"/><path class="t" d="M95.9 109.5 L100.5 111.4"/><path class="t" d="M97.3 106.1 L101.9 108.1"/><path class="t" d="M98.9 102.7 L103.4 104.8"/><path class="t" d="M100.6 99.3 L105.1 101.6"/><path d="M102.5 96 L110.3 100.5"/><path class="t" d="M104.4 92.8 L108.7 95.4"/><path class="t" d="M106.5 89.6 L110.6 92.4"/><path class="t" d="M108.6 86.5 L112.7 89.5"/><path class="t" d="M110.9 83.5 L114.8 86.6"/><path d="M113.3 80.6 L120.2 86.4"/><path class="t" d="M115.7 77.7 L119.5 81.1"/><path class="t" d="M118.3 75 L121.9 78.5"/><path class="t" d="M121 72.3 L124.5 75.9"/><path class="t" d="M123.7 69.7 L127.1 73.5"/><path d="M126.6 67.3 L132.4 74.2"/><path class="t" d="M129.5 64.9 L132.6 68.8"/><path class="t" d="M132.5 62.6 L135.5 66.7"/><path class="t" d="M135.6 60.5 L138.4 64.6"/><path class="t" d="M138.8 58.4 L141.4 62.7"/><path d="M142 56.5 L146.5 64.3"/><path class="t" d="M145.3 54.6 L147.6 59.1"/><path class="t" d="M148.7 52.9 L150.8 57.4"/><path class="t" d="M152.1 51.3 L154.1 55.9"/><path class="t" d="M155.5 49.9 L157.4 54.5"/><path d="M159.1 48.5 L162.1 57"/><path class="t" d="M162.6 47.3 L164.2 52"/><path class="t" d="M166.2 46.2 L167.6 51"/><path class="t" d="M169.9 45.2 L171.1 50.1"/><path class="t" d="M173.5 44.4 L174.6 49.3"/><path d="M177.2 43.6 L178.8 52.5"/><path class="t" d="M181 43.1 L181.7 48"/><path class="t" d="M184.7 42.6 L185.2 47.6"/><path class="t" d="M188.5 42.3 L188.8 47.3"/><path class="t" d="M192.2 42.1 L192.4 47.1"/><path d="M196 42 L196 51"/>'};
SCN.brow=SCN.dead;
const scn=(p,row)=>'<svg class="tsc" viewBox="0 0 180 124" preserveAspectRatio="xMax'+(row?'YMid':'YMax')+' slice" aria-hidden="true">'+(SCN[icOf(p)]||SCN.spark)+'</svg>';
/* 뒤에 고정된 바탕: 빛 세 덩이(늘) + 종목 화면에선 그 운동의 자리를 크게. 화면은 그 위를 유리처럼 지나간다 */
let BGK='';
function bgScene(p){const b=$('#bgx');if(!b)return;const k=p?icOf(p)+'|'+p.c:'';if(k===BGK)return;BGK=k;const o=b.querySelector('.bsc');if(o)o.remove();b.style.removeProperty('--ic');
 if(p){b.style.setProperty('--ic',col(p.c));b.insertAdjacentHTML('beforeend','<svg class="bsc" viewBox="0 0 180 124" preserveAspectRatio="xMaxYMin meet">'+(SCN[icOf(p)]||SCN.spark)+'</svg>')}requestAnimationFrame(trackRun)}
const tic=(p,cls)=>'<span class="tic'+(cls?' '+cls:'')+'" style="--ic:'+col(p.c)+'">'+icSVG(icOf(p))+'</span>';
/* 종목 범주: 담기 목록의 갈래. 직접 만든 종목은 거리 · 시간을 재면 지구력, 아니면 '직접 만든 종목' */
const catTh=p=>{const c=p&&p.k?catItem(p.k):null;return c?c.th:trk(p)==='end'?CAT[0].th:'직접 만든 종목'};
const catIx=p=>{const t=catTh(p),i=CAT.findIndex(c=>c.th===t);return i<0?CAT.length:i};
const tpN28=p=>{const f=addD(TODAY,-27);return (S.xl[p.id]||[]).filter(e=>e.d>=f&&e.d<=TODAY).length};
/* 종목 순서: 범주(담기 목록 순서) → 최근 4주에 많이 한 것 → 담은 순서 */
const tpSorted=()=>S.tp.map((p,i)=>({p,i,c:catIx(p),n:tpN28(p)})).sort((a,b)=>a.c-b.c||b.n-a.n||a.i-b.i).map(x=>x.p);
const med=a=>{const s=a.filter(v=>v!=null&&isFinite(v)).sort((x,y)=>x-y),n=s.length;return n?(n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2):null};
const hasMin=p=>p.m.includes('min');
const onlyMin=p=>p.m.length===1&&p.m[0]==='min';
const TRKR=Object.assign({},null);
function mdef(it,k){if(MET[k]){if(k==='tr'&&it&&smode(it)==='kr'){if(!TRKR.n)Object.assign(TRKR,MET.tr,{b:0});return TRKR}return MET[k]}const c=(it.cm||[]).find(x=>x.k===k);return c?{n:c.n,u:c.u||'',agg:'avg',b:+c.b||0,st:'any'}:{n:k,u:'',agg:'avg',b:0}}
const inMet=it=>it.m.filter(k=>!mdef(it,k).dv);
function mval(it,k,v){const d=mdef(it,k);if(d.dv){const r=d.dv(v);return r==null||!isFinite(r)?null:r}return num(v[k])?+v[k]:null}
/* 세트 방식: kr 무게 × 횟수 · r 횟수 · s 버틴 시간 · '' 세트 없음 */
const smode=p=>!p||!Array.isArray(p.m)||!p.m.includes('sets')?'':p.m.includes('kg')&&p.m.includes('reps')?'kr':p.m.includes('reps')?'r':p.m.includes('sec')?'s':'';
/* 달력 칸처럼 좁은 곳에 쓰는 짧은 이름 (운동 틀 종목), 직접 만든 종목은 그대로 */
const TPSHORT={bench:'벤치',squat:'스쿼트',dead:'데드',ohp:'숄더',lat:'랫풀',legp:'레그',brow:'로우',curl:'컬',pu:'팔굽혀',su:'윗몸',pull:'턱걸이',dips:'딥스',sq0:'스쿼트',lunge:'런지',plank:'플랭크',walk:'걷기',bike:'자전거',swim:'수영',hike:'등산',rope:'줄넘기',yoga:'요가',bw:'몸무게',waist:'허리',rhr:'안정 심박'};
const tpShort=p=>{const c=p&&p.k&&catOf(p.k);return c&&p.n===c.n&&TPSHORT[p.k]?TPSHORT[p.k]:p.n};
const catOf=k=>{for(const c of CAT)for(const x of c.it)if(x.k===k)return x;return null};
const secTxt=x=>{x=Math.round(x);return x<60?x+'초':Math.floor(x/60)+'분'+(x%60?' '+x%60+'초':'')};
function fmtV(it,k,x){if(x==null)return '–';const d=mdef(it,k);if(d.fmt==='sec')return secTxt(x);if(d.fmt==='d2')return (Math.round(x*100)/100).toFixed(2);if(d.fmt==='km2')return String(Math.round(x*100)/100);if(d.fmt==='pace'){const t=Math.round(x*60);return Math.floor(t/60)+':'+pad(t%60)}const a=Math.abs(x);return a>=1000?Math.round(x).toLocaleString('ko-KR'):a>=100?String(Math.round(x)):String(Math.round(x*10)/10)}
const xlOf=id=>(S.xl[id]||[]).slice().sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:(a.at||'')<(b.at||'')?-1:1);
const wkStart=s=>addD(s,-((pd(s).getDay()+6)%7));
/* 주차: 그 달(해)의 1일이 든 주가 1주, 달력 줄 그대로 센다. 두 달에 걸친 주는 앞 달에선 마지막 주, 새 달에선 1주 — 새 달이 이어받는다.
   ctx = 어느 달(해)로 셀지 정하는 날. 달력은 보고 있는 달, 하루의 주차는 그날, 그래프의 한 주는 그 주에서 이미 지난 마지막 날(지난 주는 일요일, 이번 주는 오늘).
   설정에서 그달 몇째 주(m, 기본) · 올해 몇째 주(y) */
const wkn=()=>S&&S.cfg&&S.cfg.wkn==='y'?'y':'m';
const ymEnd=ym=>{const t=pd(ym.slice(0,7)+'-01');return ymd(new Date(t.getFullYear(),t.getMonth()+1,0))};
function wkNum(s,ctx){const w=wkStart(s);if(!ctx){const e=addD(w,6);ctx=e<=TODAY||TODAY<w?e:TODAY}const y=wkn()==='y',r=y?ctx.slice(0,4)+'-01-01':ctx.slice(0,7)+'-01';return{m:y?0:+ctx.slice(5,7),n:Math.round(dd(wkStart(r),w)/7)+1}}
const wkLab=(s,full,ctx)=>{const w=wkNum(s,ctx||s);return (w.m?w.m+'월 ':'')+w.n+'주'+(full?'차':'')};
/* 주차: 월요일에 시작하고, 그 주의 목요일이 있는 달의 몇째 주인지로 센다(한 달은 4~5주) */
/* 한 달의 주: 그 달 날짜가 하루라도 든 주 모두(달력 줄과 같다) */
function monthWeeks(ym){const o=[],e=ymEnd(ym);let w=wkStart(ym+'-01');while(w<=e){o.push(w);w=addD(w,7)}return o}
const ymAdd=(ym,n)=>{const t=pd(ym+'-01');t.setMonth(t.getMonth()+n);return ymd(t).slice(0,7)};
/* 명언: 꾸준함 · 노력 · 열정 · 결과 · 일관성 · 회복 탄력성. 동서양 고전 · 속담 · 운동선수의 말 가운데 출처가 분명한 것만 골라 우리말로 옮겼다 */
const QUOTES=[
['천 리 길도 발밑에서 시작된다.','노자, 『도덕경』'],
['남을 이기는 사람은 힘이 있고, 자신을 이기는 사람은 강하다.','노자, 『도덕경』'],
['큰 그릇은 늦게 이루어진다.','노자, 『도덕경』'],
['아름드리나무도 털끝만 한 싹에서 자라고, 구층 누대도 한 줌 흙에서 시작된다.','노자, 『도덕경』'],
['반걸음이 쌓이지 않으면 천 리에 이를 수 없다.','순자, 「권학」'],
['둔한 말도 열흘을 달리면 준마를 따라잡는다. 이룸은 멈추지 않는 데 있다.','순자, 「권학」'],
['새기다 멈추면 썩은 나무도 꺾지 못하고, 멈추지 않으면 쇠와 돌에도 새긴다.','순자, 「권학」'],
['푸른색은 쪽에서 나왔지만 쪽보다 더 푸르다.','순자, 「권학」'],
['산을 쌓다가 한 삼태기를 남기고 멈췄다면, 멈춘 것은 나다.','공자, 『논어』'],
['아는 사람은 좋아하는 사람만 못하고, 좋아하는 사람은 즐기는 사람만 못하다.','공자, 『논어』'],
['날이 추워진 뒤에야 소나무와 잣나무가 늦게 시든다는 것을 안다.','공자, 『논어』'],
['잘못하고도 고치지 않는 것, 이것을 잘못이라 한다.','공자, 『논어』'],
['배우고 때때로 익히면 또한 기쁘지 아니한가.','공자, 『논어』'],
['지나침은 모자람과 같다.','공자, 『논어』'],
['군자는 자신에게서 구하고, 소인은 남에게서 구한다.','공자, 『논어』'],
['남이 한 번에 해내면 나는 백 번을 하고, 남이 열 번에 해내면 나는 천 번을 한다.','『중용』'],
['넓게 배우고, 자세히 묻고, 신중히 생각하고, 밝게 가리고, 독실하게 행하라.','『중용』'],
['날마다 새롭게 하고, 또 날마다 새롭게 하라.','『대학』'],
['하늘이 큰일을 맡기려 할 때는 먼저 마음을 괴롭히고 몸을 고단하게 한다.','맹자'],
['우물을 아홉 길 파고도 샘에 닿지 못하고 그만두면, 우물을 버린 것과 같다.','맹자'],
['사람은 스스로를 업신여긴 뒤에야 남에게 업신여김을 받는다.','맹자'],
['물이 깊지 않으면 큰 배를 띄울 힘이 없다.','장자, 「소요유」'],
['하늘의 운행은 굳세다. 군자는 이를 본받아 스스로 힘쓰며 쉬지 않는다.','『주역』'],
['적을 알고 나를 알면 백 번 싸워도 위태롭지 않다.','손자, 『손자병법』'],
['젊은 날은 두 번 오지 않고, 하루에 새벽은 두 번 없다.','도연명, 「잡시」'],
['희망은 땅 위의 길과 같다. 걷는 사람이 많아지면 그것이 곧 길이 된다.','루쉰, 「고향」'],
['우직한 노인이 산을 옮긴다. 쉬지 않고 파면 산도 길을 내준다.','우공이산, 『열자』'],
['도끼를 갈아 바늘을 만든다.','마부작침, 이백의 옛이야기'],
['섶에 누워 자고 쓸개를 맛보며 뜻을 잊지 않는다.','와신상담, 『사기』'],
['땅에서 넘어진 사람은 땅을 짚고 일어선다.','지눌'],
['반드시 죽고자 하면 살고, 반드시 살고자 하면 죽는다.','이순신, 『난중일기』'],
['신에게는 아직 열두 척의 배가 있습니다.','이순신, 1597년 장계'],
['하루라도 책을 읽지 않으면 입안에 가시가 돋는다.','안중근'],
['배우는 사람은 먼저 뜻을 세워야 한다.','이이, 『격몽요결』'],
['너희에게 남겨 줄 것은 부지런함과 검소함, 이 두 글자뿐이다.','정약용, 아들에게 보낸 편지'],
['낙망은 청년의 죽음이다.','안창호'],
['이봐, 해 봤어?','정주영'],
['천 일의 연습을 단(鍛)이라 하고, 만 일의 연습을 련(錬)이라 한다.','미야모토 무사시, 『오륜서』'],
['작은 것을 쌓아 가는 것이 엄청난 곳에 가는 단 하나의 길이다.','스즈키 이치로'],
['일곱 번 넘어져도 여덟 번 일어난다.','일본 속담'],
['돌 위에서도 삼 년을 앉아 있으면 따뜻해진다.','일본 속담'],
['티끌 모아 태산.','우리 속담'],
['낙숫물이 댓돌을 뚫는다.','우리 속담'],
['열 번 찍어 안 넘어가는 나무 없다.','우리 속담'],
['구슬이 서 말이라도 꿰어야 보배다.','우리 속담'],
['고생 끝에 낙이 온다.','우리 속담'],
['하늘이 무너져도 솟아날 구멍이 있다.','우리 속담'],
['첫술에 배부르랴.','우리 속담'],
['떨어지는 물방울이 돌을 뚫는다.','오비디우스'],
['참고 견뎌라. 언젠가 이 고통이 너에게 쓸모 있을 것이다.','오비디우스, 『사랑의 노래』'],
['그들은 할 수 있다고 믿기에 할 수 있다.','베르길리우스, 『아이네이스』'],
['행운은 용감한 사람을 돕는다.','테렌티우스'],
['시작한 사람은 이미 절반을 해낸 것이다.','호라티우스, 『서간집』'],
['모든 일의 시작은 작다.','키케로, 『최고선과 최고악에 대하여』'],
['연습은 가장 좋은 스승이다.','푸블릴리우스 시루스'],
['천천히 서둘러라.','아우구스투스'],
['고난을 지나 별에 이른다.','라틴어 격언'],
['위대한 것은 어느 것도 갑자기 생기지 않는다. 포도 한 송이도 그렇다.','에픽테토스'],
['먼저 어떤 사람이 되고 싶은지 스스로에게 말하라. 그리고 해야 할 일을 하라.','에픽테토스'],
['우리를 괴롭히는 것은 일 자체가 아니라 그 일에 대한 생각이다.','에픽테토스, 『엥케이리디온』'],
['자신을 다스리지 못하는 사람은 자유롭지 않다.','에픽테토스'],
['앞길을 막는 것이 곧 길이 된다.','마르쿠스 아우렐리우스, 『명상록』'],
['끊임없이 파도가 부서져도 굳게 서 있는 곶처럼 되어라.','마르쿠스 아우렐리우스, 『명상록』'],
['좋은 사람이 어떠해야 하는지 따지지 말고, 그런 사람이 되어라.','마르쿠스 아우렐리우스, 『명상록』'],
['일어나기 싫은 아침엔, 사람의 일을 하러 일어난다고 생각하라.','마르쿠스 아우렐리우스, 『명상록』'],
['모든 일을 생애 마지막 일인 것처럼 하라.','마르쿠스 아우렐리우스, 『명상록』'],
['어려워서 감히 하지 못하는 것이 아니라, 감히 하지 않아서 어려운 것이다.','세네카'],
['우리는 현실보다 상상 속에서 더 자주 괴로워한다.','세네카'],
['어느 항구로 가는지 모르는 사람에게는 어떤 바람도 순풍이 아니다.','세네카, 『도덕 서한』'],
['미루는 동안 삶은 지나간다.','세네카, 『도덕 서한』'],
['삶이 짧은 것이 아니라, 우리가 많이 낭비하는 것이다.','세네카, 「삶의 짧음에 관하여」'],
['시작은 일의 가장 중요한 부분이다.','플라톤, 『국가』'],
['우리는 용감한 일을 해서 용감해지고, 절제하는 일을 해서 절제하게 된다.','아리스토텔레스, 『니코마코스 윤리학』'],
['성격이 곧 운명이다.','헤라클레이토스'],
['천천히, 꾸준히 가는 이가 경주에서 이긴다.','이솝 우화, 「토끼와 거북」'],
['달려 봐야 소용없다. 제때 출발해야 한다.','라 퐁텐, 「토끼와 거북」'],
['의심은 배신자다. 시도를 두려워하게 만들어 얻을 수 있던 것을 잃게 한다.','셰익스피어, 『자에는 자로』'],
['길이 여관보다 낫다.','세르반테스, 『돈키호테』'],
['사람은 노력하는 한 방황한다.','괴테, 『파우스트』'],
['아는 것으로는 부족하다. 써야 한다. 바라는 것으로는 부족하다. 해야 한다.','괴테'],
['산다는 것은 숨 쉬는 것이 아니라 행동하는 것이다.','루소, 『에밀』'],
['가장 좋은 것은 좋은 것의 적이다.','볼테르'],
['큰일은 힘이 아니라 끈기로 이루어진다.','새뮤얼 존슨, 『라셀라스』'],
['쇠는 쓰지 않으면 녹슬고, 고인 물은 맑음을 잃는다.','레오나르도 다빈치'],
['내가 더 멀리 보았다면, 거인들의 어깨 위에 서 있었기 때문이다.','아이작 뉴턴'],
['기회는 준비된 사람에게만 온다.','루이 파스퇴르'],
['승리는 가장 끈기 있는 사람의 것이다.','나폴레옹'],
['가장 강한 두 전사는 인내와 시간이다.','톨스토이, 『전쟁과 평화』'],
['나를 죽이지 못하는 것은 나를 더 강하게 만든다.','니체, 『우상의 황혼』'],
['왜 살아야 하는지 아는 사람은 어떤 어려움도 견딘다.','니체, 『우상의 황혼』'],
['삶은 뒤돌아보며 이해되지만, 앞을 보며 살아야 한다.','키르케고르'],
['잘 해낸 일의 보상은 그 일을 해냈다는 것이다.','랠프 월도 에머슨'],
['꿈을 향해 자신 있게 나아가는 사람은 뜻밖의 성공을 만난다.','소로, 『월든』'],
['위대한 일은 작은 일들이 모여 이루어진다.','빈센트 반 고흐, 동생에게 보낸 편지'],
['내 운명의 주인은 나, 내 영혼의 선장은 나다.','윌리엄 어니스트 헨리, 「인빅투스」'],
['애쓰고, 찾고, 발견하고, 굴복하지 않으리라.','테니슨, 「율리시스」'],
['잠들기 전에 가야 할 길이 멀다.','로버트 프로스트, 「눈 내리는 저녁 숲가에 멈춰 서서」'],
['숲속에 두 갈래 길이 있었고, 나는 사람이 덜 다닌 길을 택했다.','로버트 프로스트, 「가지 않은 길」'],
['가차 없이 흐르는 1분을 60초어치 달리기로 채울 수 있다면.','러디어드 키플링, 「만약에」'],
['성공은 오른 자리가 아니라 넘어선 장애물로 재야 한다.','부커 T. 워싱턴, 『노예의 굴레를 벗고』'],
['세상은 고통으로 가득하지만, 그것을 이겨 내는 일로도 가득하다.','헬렌 켈러, 『낙관주의』'],
['힘은 몸에서 나오지 않는다. 꺾이지 않는 의지에서 나온다.','마하트마 간디'],
['날 수 없으면 뛰고, 뛸 수 없으면 걷고, 걸을 수 없으면 기어라. 앞으로만 가라.','마틴 루서 킹'],
['절대, 절대, 절대 굴복하지 마라.','윈스턴 처칠, 1941년 해로 학교 연설'],
['모든 것을 빼앗겨도 하나는 남는다. 어떤 태도를 고를지의 자유다.','빅터 프랭클, 『죽음의 수용소에서』'],
['할 수 없다고 생각하는 일을 해야 한다.','엘리너 루스벨트'],
['수없이 지더라도, 패배해서는 안 된다.','마야 안젤루'],
['삶은 자전거를 타는 것과 같다. 균형을 잡으려면 계속 움직여야 한다.','알베르트 아인슈타인, 아들에게 보낸 편지'],
['우리는 반복해서 하는 일 그 자체다. 그러므로 탁월함은 행동이 아니라 습관이다.','윌 듀런트'],
['천재는 1%의 영감과 99%의 땀이다.','토머스 에디슨'],
['다시 해 보라. 다시 실패하라. 더 잘 실패하라.','사뮈엘 베케트'],
['가장 큰 영광은 넘어지지 않는 것이 아니라, 넘어질 때마다 일어서는 것이다.','올리버 골드스미스'],
['공은 실제로 경기장에 서 있는 사람에게 돌아간다.','시어도어 루스벨트'],
['행동이 늘 행복을 가져다주지는 않지만, 행동 없는 행복은 없다.','벤저민 디즈레일리'],
['잘한 것이 잘 말한 것보다 낫다.','벤저민 프랭클린'],
['내일 할 일이 있거든 오늘 하라.','벤저민 프랭클린'],
['지금이 아니면 언제인가?','힐렐'],
['날마다, 모든 면에서, 나는 점점 더 나아지고 있다.','에밀 쿠에'],
['늘 갈망하고, 우직하게 나아가라.','스티브 잡스, 2005년 스탠퍼드 졸업 연설'],
['만 가지 발차기를 한 번씩 한 사람은 두렵지 않다. 한 가지를 만 번 한 사람이 두렵다.','이소룡'],
['나는 9천 번 넘게 슛을 놓쳤고, 실패하고 또 실패했다. 그래서 성공했다.','마이클 조던'],
['던지지 않은 슛은 100% 빗나간다.','웨인 그레츠키'],
['할 수 없는 일 때문에 할 수 있는 일을 놓치지 마라.','존 우든'],
['인간에게 한계는 없다.','엘리우드 킵초게'],
['절제하는 사람만이 자유롭다. 절제하지 않으면 기분과 욕망의 노예가 된다.','엘리우드 킵초게'],
['1마일을 뛰고 싶다면 1마일을 뛰어라. 다른 삶을 원한다면 마라톤을 뛰어라.','에밀 자토페크'],
['최선을 다하지 않는 것은 받은 재능을 버리는 것이다.','스티브 프리폰테인'],
['몸이 있다면, 당신은 운동선수다.','빌 바워만'],
['고통이 시작될 때 자신을 더 몰아붙일 수 있는 사람이 이긴다.','로저 배니스터'],
['꿈을 이루려면 굳은 결심과 헌신, 절제, 그리고 노력이 필요하다.','제시 오언스'],
['고통은 피할 수 없지만, 괴로움은 선택이다.','무라카미 하루키가 인용한 마라토너의 말'],
['생각은 무슨 생각을 해. 그냥 하는 거지.','김연아']];

const hmn=m=>{m=Math.max(0,Math.round(m));return Math.floor(m/60)+':'+pad(m%60)};
function series(it,k,per,n){n=n||12;const L=xlOf(it.id),d=mdef(it,k),keys=[];let cur=per==='w'?wkStart(TODAY):TODAY.slice(0,7)+'-01';
 for(let i=0;i<n;i++){keys.unshift(cur);cur=per==='w'?addD(cur,-7):(()=>{const t=pd(cur);t.setMonth(t.getMonth()-1);return ymd(t)})()}
 return keys.map((st,i)=>{const en=i<keys.length-1?keys[i+1]:'9999';const vs=L.filter(e=>e.d>=st&&e.d<en).map(e=>mval(it,k,e.v)).filter(v=>v!=null);let y=null;
  if(vs.length)y=d.agg==='sum'?vs.reduce((a,b)=>a+b,0):d.agg==='max'?Math.max(...vs):vs.reduce((a,b)=>a+b,0)/vs.length;
  const t=pd(st);return{st,y,l:per==='w'?(t.getMonth()+1)+'/'+t.getDate():(t.getMonth()+1)+'월'}})}
function spark(it,k){const pts=series(it,k,'w',8),ys=pts.map(p=>p.y).filter(v=>v!=null);if(ys.length<2)return '';let lo=Math.min(...ys),hi=Math.max(...ys);if(hi===lo){hi+=1;lo-=1}
 const X=i=>2+i*96/(pts.length-1),Y=v=>22-20*(v-lo)/(hi-lo);let p='';pts.forEach((q,i)=>{if(q.y!=null)p+=(p?'L':'M')+X(i).toFixed(1)+' '+Y(q.y).toFixed(1)});
 return '<svg viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true"><path d="'+p+'" fill="none" stroke="var(--sub)" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>'}

/* ───── 공통 조각 ───── */
function chips(attr,opts,cur){return '<div class="chips">'+opts.map(o=>{const on=String(cur)===String(o[0]);return '<button type="button" data-'+attr+'="'+esc(o[0])+'" class="'+(on?'on':'')+'" aria-pressed="'+on+'">'+(o[2]||'')+esc(o[1])+'</button>'}).join('')+'</div>'}
function colPick(cur){let h='<div class="cols" role="radiogroup" aria-label="색">';for(let i=1;i<=NCOL;i++)h+='<button type="button" data-col="'+i+'" class="'+(+cur===i?'on':'')+'" aria-checked="'+(+cur===i)+'" role="radio" aria-label="색 '+i+'" style="background:'+col(i)+'"></button>';return h+'</div>'}
function pickIn(btn,attr){const box=btn.closest('.chips,.cols');if(!box)return;box.querySelectorAll('[data-'+attr+']').forEach(b=>{const on=b===btn;b.classList.toggle('on',on);if(b.hasAttribute('aria-pressed'))b.setAttribute('aria-pressed',on);if(b.hasAttribute('aria-checked'))b.setAttribute('aria-checked',on)})}
const picked=(attr,root)=>{const b=(root||$('#shc')).querySelector('[data-'+attr+'].on');return b?b.getAttribute('data-'+attr):null};
function toast(t,ms){const el=document.createElement('div');el.className='toast';el.textContent=t;$('#toasts').appendChild(el);setTimeout(()=>el.remove(),ms||2400)}
let MODALCB=[];
function modal(title,html,btns){MODALCB=btns||[{t:'확인'}];const m=$('#modal');m.innerHTML='<div class="mb" role="alertdialog" aria-modal="true"><h2>'+esc(title)+'</h2>'+(html?'<div class="mt">'+html+'</div>':'')+'<div class="mbs">'+MODALCB.map((b,i)=>'<button class="btn'+(b.cls?' '+b.cls:'')+'" data-mi="'+i+'" id="'+(i===0?'mok':i===MODALCB.length-1?'mno':'m'+i)+'">'+esc(b.t)+'</button>').join('')+'</div></div>';m.hidden=false}
function modalClick(i){const b=MODALCB[i];$('#modal').hidden=true;$('#modal').innerHTML='';MODALCB=[];if(b&&b.fn)b.fn()}
/* 지우기 전엔 늘 한 번 묻는다. 기본 문구는 '되돌릴 수 없어요' */
const confirmDel=(what,fn,note)=>modal('정말 '+what+' 지울까요?',note||'지우면 되돌릴 수 없어요.',[{t:'지우기',cls:'warn',fn},{t:'취소',cls:'ghost'}]);
/* 'ㅇㅇ'을 / 'ㅇㅇ'를: 이름 끝 글자 받침에 맞춘 조사 */
const qo=n=>"'"+n+"'"+jo(n,'을','를').slice(n.length);
/* 원 안 물음표: 왜 그런지 수업으로 */
const lsOn=()=>!(S&&S.cfg&&S.cfg.nolsn);
const QB=(id,lb)=>!lsOn()?'':'<button class="qb" data-open="ls:'+id+'" data-push="1" aria-label="'+(lb||'왜 그런지 수업 보기')+'"><svg viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="9.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8.4 8.6a2.7 2.7 0 0 1 5.3.7c0 1.8-2.7 2.2-2.7 3.9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="11" cy="15.9" r="1.15" fill="currentColor"/></svg></button>';
