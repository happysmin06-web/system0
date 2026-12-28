/* ───── 손 동작 ───── */
const swOn=id=>{const b=$('#'+id);return !!b&&b.classList.contains('on')};
function flip(b){const on=!b.classList.contains('on');b.classList.toggle('on',on);b.setAttribute('aria-checked',on);return on}
/* 지금 탭을 다시 누르면: 종목 화면이면 운동 탭으로, 아니면 맨 위로 */
function go(v){if(TAB===v&&v==='rec'&&SUB){closeSheet(true);popTp();return}if(TAB===v){closeSheet(true);scrollTo({top:0,behavior:RM?'auto':'smooth'});return}if(TAB!==v)haptic();TAB=v;closeSheet(true);petGo();render();scrollTo(0,0);petGround();petTab(v);if(v==='rec')riseIn($('#v-rec'),'rec')}
/* 진동: 아이폰 사파리 18부터 스위치를 누르면 가볍게 진동한다. 숨긴 스위치를 눌러 손끝에 '눌린 맛'을 준다 */
const HAP=(()=>{try{const i=document.createElement('input'),l=document.createElement('label');i.type='checkbox';i.setAttribute('switch','');i.id='hapx';i.tabIndex=-1;i.setAttribute('aria-hidden','true');l.htmlFor='hapx';l.setAttribute('aria-hidden','true');const css='position:fixed;left:-200px;top:0;width:1px;height:1px;opacity:0;pointer-events:none';i.style.cssText=css;l.style.cssText=css;document.body.append(i,l);return l}catch(e){return null}})();
function haptic(){try{if(!HAP)return;HAP.click();const i=$('#hapx');if(document.activeElement===i)i.blur()}catch(e){}}
function popEl(el){try{el&&el.animate&&el.animate([{transform:'scale(.86)'},{transform:'scale(1.08)'},{transform:'scale(1)'}],{duration:260,easing:'ease-out'})}catch(e){}}
function calShift(n,anim){if(CALV!=='m')return;const t=pd(CALM+'-01');t.setMonth(t.getMonth()+n);CALM=ymd(t).slice(0,7);CALD=CALM===TODAY.slice(0,7)?TODAY:CALM+'-01';render();haptic();
 const g=$('#mwrap');if(g&&g.animate&&anim!==false)try{g.animate([{transform:'translateX('+(n>0?24:-24)+'%)'},{transform:'none'}],{duration:280,easing:EASE})}catch(e){}}
function exportBackup(){const name='오르다 백업 '+TODAY+'.json';download(name,JSON.stringify({app:'오르다',v:9,at:new Date().toISOString(),data:S}),'application/json');ls.set('sys7-lastbackup',TODAY);toast('백업 파일을 저장했어요');render();refreshSheet()}
/* 백업 가져오기: 아이폰은 화면에 붙어 있지 않은 파일 칸의 '골랐어요' 알림을 놓치므로, 화면에 늘 붙어 있는 숨은 칸(#impf)을 쓴다.
   같은 파일을 다시 골라도 알림이 오게 고르기 전에 비운다 */
function importBackup(){const i=$('#impf');i.value='';i.click()}
function importFile(f){if(!f)return;toast('백업 파일을 읽고 있어요');const r=new FileReader();
 r.onerror=()=>toast('파일을 읽지 못했어요. 파일 앱에서 다시 골라 주세요');
 r.onload=()=>{let o=null;try{o=JSON.parse(String(r.result).replace(/^﻿/,''))}catch(e){}
 if(!o||(o.app!=='오르다'&&o.app!=='system')){toast('오르다 백업 파일이 아니에요');return}if(![7,8,9].includes(o.v)||!o.data){toast('예전 버전 백업은 새 버전에서 쓸 수 없어요');return}
 const apply=()=>{S=fixStore(o.data);if(!S.prof)S.prof={name:'나',bd:'',d:TODAY,at:new Date().toISOString()};save();dropOld();REG=null;closeSheet(true);TAB='today';render();toast('백업을 가져왔어요')};
 if(S.prof)modal('백업 가져오기','지금 기록을 이 백업('+esc(String(o.at||'').slice(0,10))+')으로 바꿀까요?',[{t:'바꾸기',fn:apply},{t:'취소',cls:'ghost'}]);else apply()};r.readAsText(f)}
{const i=$('#impf'),h=()=>{const f=i.files&&i.files[0];if(f&&i.dataset.busy!==f.name+f.size+f.lastModified){i.dataset.busy=f.name+f.size+f.lastModified;setTimeout(()=>{delete i.dataset.busy},1500);importFile(f)}};i.addEventListener('change',h);i.addEventListener('input',h)}
function onClick(e){if(SUPPRESS)return;const t=e.target,bp=t.closest&&t.closest('[data-bgp]');if(bp){bgPick(bp.dataset.bgp);return}
 if(t===$('#sheet')){closeSheet();return}
 /* 명언은 글이 있는 데만: 짧은 명언 위의 빈자리는 하늘이다(11.3) */
 if(t.closest&&t.closest('#tqt')){if(!e.clientY||onQuote(e.clientY))toggleQuote();return}
 const b=t.closest('button,[data-open],a');if(!b)return;const D=b.dataset;
 if(D.mi==null&&(liveClick(b,D)||grpClick(b,D)))return;
 if(b.id==='browserok'){ls.set('sys7-browser-ok','1');render();return}
 if(D.mi!=null){modalClick(+D.mi);return}
 if(D.pb!=null){petAct(+D.pb);return}
 if(helpClick(b,D))return;
 if(D.rg){regStep(D.rg);return}
 if(D.rgo!=null){regRead();const x=REG.rt[+D.rgo];x.on=!x.on;renderReg();return}
 if(D.col){pickIn(b,'col');const ip=$('#shc .icp');if(ip)ip.style.setProperty('--ic',col(+D.col));petHue();return}
 if(D.ic){$$('#shc [data-ic]').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-checked',on)});haptic();petHue();return}
 if(b.hasAttribute('data-import')){importBackup();return}
 if(D.v&&b.closest('#nav')){go(D.v);return}
 if(D.rmore){RECMORE=!RECMORE;haptic();renderRec();return}
 if(D.tp){pushTp(D.tp);return}
 if(b.id==='tpback'){popTp();return}
 if(D.open){if(D.open==='ws')thpReset();openSheet(D.open,!!D.push&&SHEET.length>0);if(D.open==='find')setTimeout(()=>{const q=$('#fq');q&&q.focus()},60);return}
 if(b.id==='dipb'){eggHint();return}
 if(b.id==='shx'){closeSheet();return}if(b.id==='shback'){backSheet();return}
 if(D.half!=null){HALF={d:TODAY,h:+D.half===1?1:0};renderDial();haptic();return}
 if(D.rate){haptic();if(D.d){setRate(D.rate,D.d,+D.v);backOrClose();refreshSheet();toast(+D.v?'고쳤어요':'지웠어요')}else{const cur=(S.rate[TODAY]||{})[D.rate];setRate(D.rate,TODAY,+cur===+D.v?0:+D.v);if(+cur!==+D.v){const m=rvMk(+D.v,D.rate);petShow(null,m.cl,m.mk,null,1,m.ft)}popEl($('#crate [data-rate="'+D.rate+'"][data-v="'+D.v+'"]'));const f=$('#crate [data-rate="'+D.rate+'"]');popEl(f&&f.closest('.rti').querySelector('.face'))}return}
 if(b.id==='caladd'){openSheet('add:e|'+(CALV==='m'?CALD:TODAY));return}
 if(D.addk){if(sTop().startsWith('add:'+D.addk+'|'))return;SHEET[SHEET.length-1]='add:'+D.addk+'|'+D.d;haptic();renderSheet(true);return}
 /* 할 일 */
 if(D.ckt){ckToggle(D.ckt,b);return}
 if(D.ckq){const i=$('#ckd');if(i)i.value=addD(TODAY,+D.ckq);pickIn(b,'ckq');return}
 if(b.id==='cksave'){ckSave();return}
 if(b.id==='ckdel'){const id=$('#ckf').dataset.id,x=S.ck.find(y=>y.id===id);if(!x)return;confirmDel('\''+x.t+'\' 할 일을',()=>{commit(s=>{s.ck=s.ck.filter(y=>y.id!==id)});closeSheet();toast('지웠어요')});return}
 if(b.id==='ckdone'){flip(b);return}
 if(D.calv){if(D.calv===CALV)return;haptic();if(CALV==='m'&&D.calv==='y'){zoomToYear();return}if(CALV==='y'&&D.calv==='m'){zoomToMonth($('#mapw [data-ym="'+CALM+'"]'),CALM);return}CALV=D.calv;render();if($('#v-cal').getBoundingClientRect().top<0)calTop();return}
 if(D.cal==='today'){haptic();const was=CALM;CALD=TODAY;CALM=TODAY.slice(0,7);if(CALV==='y'){frameTo(CALM,true);return}if(CALV==='l'){calTop(true);return}render();if(was!==CALM){const g=$('#mwrap');g&&g.animate&&g.animate([{transform:'translateX('+(was>CALM?-24:24)+'%)'},{transform:'none'}],{duration:280,easing:EASE})}return}
 if(D.calnav){calShift(+D.calnav);return}
 if(D.cday){const out=D.cday.slice(0,7)!==CALM;if(out){calShift(D.cday>CALM?1:-1);CALD=D.cday;render();return}CALD=D.cday;haptic();const y=scrollY;render();scrollTo(0,y);return}
 if(D.ym){haptic();zoomToMonth(b,D.ym);return}
 if(b.id==='facesw'){const on=!b.classList.contains('on');commit(s=>{if(on)delete s.cfg.nofc;else s.cfg.nofc=1});haptic();refreshSheet();render();return}
 if(D.wkn){commit(s=>{s.cfg.wkn=D.wkn==='y'?'y':'m'});refreshSheet();render();return}
 if(b.id==='stsave'){const n=$('#stname').value.trim(),bd=$('#stbd').value;commit(s=>{s.prof.name=n||'나';s.prof.bd=isDate(bd)&&bd<=TODAY?bd:''});toast('저장했어요');refreshSheet();return}
 if(b.id==='exp'){exportBackup();return}
 if(b.id==='wipe'){modal('처음부터 다시 시작할까요?','모든 기록이 지워져요. 먼저 백업 파일을 저장해 두면 되돌릴 수 있어요.',[{t:'모두 지우기',cls:'warn',fn:()=>{ls.del(KEY);S=blank();REG=null;closeSheet(true);TAB='today';render();scrollTo(0,0)}},{t:'취소',cls:'ghost'}]);return}
 /* 하루 틀 */
 if(D.rton){commit(s=>{const r=s.rt.find(x=>x.id===D.rton);if(r)r.on=r.on===false});refreshSheet();return}
 if(D.rtback){const bs=BASE.find(x=>x.key===D.rtback);if(bs)commit(s=>{s.rt.push({id:bs.key,key:bs.key,n:bs.n,t:bs.t,on:true,days:[]})});refreshSheet();toast(bs.n+' · 다시 넣었어요');return}
 if(b.id==='rtrg'){const on=flip(b);$('#rtt2w').hidden=!on;return}
 if(D.wd!=null){const on=!b.classList.contains('on');b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);return}
 if(b.id==='rtsave'){const id=D.id,nw=id==='new',r=nw?null:S.rt.find(x=>x.id===id),n=$('#rtn')?$('#rtn').value.trim():r.n,t=parseHM($('#rtt').value),days=$$('#shc [data-wd].on').map(x=>+x.dataset.wd),c=Math.max(0,Math.min(NCOL,+picked('col')||0));
  if(!n){toast('이름을 적어 주세요');$('#rtn').focus();return}if(t==null){toast('시각을 정해 주세요');return}let t2=null;
  if(swOn('rtrg')){t2=parseHM($('#rtt2').value);const len=t2==null?0:((t2-t)%1440+1440)%1440;if(!len||len>720){toast('늦어도 시각은 시작 시각보다 뒤여야 해요 (12시간 안)');return}}
  commit(s=>{const dys=days.length===7?[]:days;if(nw)s.rt.push(Object.assign({id:uid('r'),n,t,days:dys,on:true},t2!=null?{t2}:{},c?{c}:{}));else{const x=s.rt.find(y=>y.id===id);x.n=n;x.t=t;x.days=dys;if(t2!=null)x.t2=t2;else delete x.t2;if(c)x.c=c;else delete x.c}});backOrClose();refreshSheet();petShow('rt',petCss(c||8),'ok');toast(nw?'루틴을 더했어요':'저장했어요');return}
 if(b.id==='rtdel'){const r=S.rt.find(x=>x.id===D.id);if(!r)return;confirmDel(qo(r.n),()=>{commit(s=>{s.rt=s.rt.filter(x=>x.id!==r.id)});backOrClose();refreshSheet();toast('지웠어요')});return}
 /* 일정 */
 if(b.id==='evad'){const on=flip(b);$('#evaw').hidden=on;$('#evd2w').hidden=!on;$('#evbw').hidden=on;return}
 if(b.id==='evbon'){const on=flip(b);$('#evbl').hidden=!on;return}
 if(D.rep){pickIn(b,'rep');$('#evuw').hidden=D.rep==='n';$('#evlkw').hidden=D.rep!=='n';return}
 if(b.id==='evlk'){const on=flip(b);haptic();$('#evrw').hidden=on;$('#evuw').hidden=true;petHue();return}
 if(b.id==='evsave'){evSave();return}if(b.id==='evdel'){evDel();return}
 if(b.id==='evics'){const f=$('#evf'),e=S.ev[f.dataset.id];if(e){download('오르다 '+e.t.replace(/[^\p{L}\p{N} ._-]/gu,'').slice(0,40)+'.ics',icsOf(e),'text/calendar');toast('캘린더 파일을 열면 추가돼요')}return}
 /* 날씨 */
 if(b.id==='wxon'){wxEnable();return}
 if(b.id==='lsonsw'){const on=!lsOn();commit(s=>{if(on)delete s.cfg.nolsn;else s.cfg.nolsn=true});if(!on&&RTAB==='l')RTAB='s';refreshSheet();toast(on?'수업을 켰어요':'수업을 껐어요');return}
 if(b.id==='wxre'){haptic();if(wxGet().on){toast('날씨를 새로 받고 있어요');wxFetch(true)}return}
 if(b.id==='wxsw'){if(b.classList.contains('on'))modal('날씨를 끌까요?','저장해 둔 위치와 날씨가 지워져요. 다시 켜면 위치를 새로 물어봐요.',[{t:'끄기',cls:'warn',fn:wxOff},{t:'취소',cls:'ghost'}]);else wxEnable();return}
 /* 러닝 코치 */
 if(D.rtab){if(RTAB!==D.rtab){RTAB=D.rtab;LQ=null;haptic();render();if(b.classList.contains('cstr'))scrollTo({top:0,behavior:RM?'auto':'smooth'})}return}
 if(b.dataset.wpd!=null){wpTap(+b.dataset.wpd);return}
 if(b.dataset.wpx){wpEx();return}
 if(b.dataset.lq){const[i,j,r]=b.dataset.lq.split('|');lsAnswer(i,+j,r==='r');return}
 if(b.dataset.ls){LQ=null;SHEET[SHEET.length-1]='ls:'+b.dataset.ls;haptic();renderSheet(true);return}
 if(b.id==='cssave'){csSave();return}
 /* 운동: 종목 · 기록 */
 if(D.gorec){go('rec');return}
 if(b.id==='tptm'){flip(b);return}
 if(b.id==='tpsave'){const f=$('#tpf'),id=f.dataset.id,n=$('#tpn').value.trim().slice(0,16),c=+(picked('col')||2);if(!n){toast('이름을 적어 주세요');$('#tpn').focus();return}if(S.tp.some(p=>p.n===n&&p.id!==id)){toast('같은 이름의 종목이 있어요');return}
  const ic=picked('ic');if(id==='new'){const cm=[];[1,2,3].forEach(i=>{const m=$('#cum'+i).value.trim();if(m)cm.push({k:'x'+i,n:m.slice(0,10),u:$('#cuu'+i).value.trim().slice(0,6),b:1})});const m=(swOn('tptm')?['min']:[]).concat(cm.map(x=>x.k));if(!m.length){toast('적을 수치를 하나 넣거나 \'운동 시간도 적기\'를 켜 주세요');return}
   commit(s=>{s.tp.push(Object.assign({id:uid('p'),n,c,m},cm.length?{cm}:{},ic?{ic}:{}))});haptic();closeSheet();petShow(ic||'spark',petCss(c),'ok');toast(n+' · 종목을 담았어요');return}
  commit(s=>{const p=s.tp.find(x=>x.id===id);if(p){p.n=n;p.c=c;if(ic)p.ic=ic}});backOrClose();refreshSheet();petShow(icOf(tpOf(id)),petCss(c),'ok');toast('저장했어요');return}
 if(b.id==='tpdel'){const p=tpOf(D.id);if(!p)return;const nr=(S.xl[p.id]||[]).length;modal('정말 \''+p.n+'\' 종목을 지울까요?',(nr?'기록 '+nr+'개가 함께 지워져요. ':'')+'지우면 되돌릴 수 없어요.',[{t:'지우기',cls:'warn',fn:()=>{commit(s=>{s.tp=s.tp.filter(x=>x.id!==p.id);delete s.xl[p.id];pruneTp(s)});backOrClose();refreshSheet();toast('지웠어요')}},{t:'취소',cls:'ghost'}]);return}
 if(D.take){const c=catItem(D.take);if(!c||S.tp.some(x=>x.k===c.k))return;commit(s=>{s.tp.push({id:uid('p'),k:c.k,n:c.n,c:c.bc||nextCol(s.tp.map(x=>x.c),TPC),m:c.m.slice()})});haptic();refreshSheet();toast(c.n+' · 종목으로 담았어요');return}
 if(b.id==='xrsave'){xrSave();return}
 if(D.xpl){$$('#xrf [data-xpl]').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});dmLb();haptic();return}
 if(b.id==='xrdm'){const f=$('#xrf');f.dataset.dm=f.dataset.dm==='1'?'0':'1';dmLb();haptic();return}
 if(b.id==='xrsadd'){setsAdd();return}
 if(D.sdel){setsDel(b);return}
 if(b.id==='xrlast'){setsLast();return}
 if(b.dataset.tpnc){const id=b.dataset.tpnc;haptic();commit(s=>{const x=s.tp.find(q=>q.id===id);if(x){if(x.nc)delete x.nc;else x.nc=1}});if(SHEET.length)renderSheet();return}
 if(D.xfl){const on=!b.classList.contains('on');$$('#xrf [data-xfl]').forEach(x=>{const o=on&&x===b;x.classList.toggle('on',o);x.setAttribute('aria-pressed',o)});haptic();petLevel(on?+D.xfl:0);return}
 if(D.rpl){if(RPL!==D.rpl){RPL=D.rpl;haptic();render()}return}
 if(b.id==='xrdel'){const f=$('#xrf'),pid=f.dataset.p,rid=f.dataset.r;confirmDel(mdK(((S.xl[pid]||[]).find(e=>e.id===rid)||{d:TODAY}).d)+' 기록을',()=>{commit(s=>{s.xl[pid]=(s.xl[pid]||[]).filter(e=>e.id!==rid);if(!s.xl[pid].length)delete s.xl[pid]});xrDone();toast('지웠어요')});return}
 if(D.thper){if(THP.per!==D.thper){THP.per=D.thper;haptic();refreshSheet()}return}
 if(D.thm){const ym=ymAdd(THP.ym,+D.thm),cur=TODAY.slice(0,7);if(ym>cur)return;THP.ym=ym;THP.wk=ym===cur?wkStart(TODAY):monthWeeks(ym)[0];haptic();refreshSheet();return}
 if(D.thw){THP.per='w';THP.wk=D.thw;haptic();refreshSheet();return}
 if(D.tpv){if(TPV!==D.tpv){TPV=D.tpv;haptic();render()}return}
 if(b.id==='xrmore'){XRN+=XRN<10?7:40;render();return}
 if(b.id==='dtx'){DETX=!DETX;haptic();render();if(DETX)riseIn($('#tpb .dtb'));return}}
document.addEventListener('click',onClick);
document.addEventListener('input',e=>{const g=e.target.closest&&e.target.closest('#xrsets');if(g)$('#xrsum').textContent=setSumTxt(g.dataset.md,readSets())});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='fq'){const q=t.value.trim();$('#fres').innerHTML=q?'<div style="margin-top:12px">'+searchHTML(q,false)+'</div>':''}});
/* 자판 높이: 자판이 올라온 동안 창 안을 그만큼 더 넘길 수 있게 */
if(window.visualViewport)visualViewport.addEventListener('resize',()=>{const h=visualViewport.scale>1.01?0:innerHeight-visualViewport.height;$('#shp').style.setProperty('--kbh',(h>120?Math.round(h):0)+'px')});
document.addEventListener('focusin',e=>{if(e.target.matches('input:not([type=button]):not([type=checkbox]),textarea'))document.body.classList.add('kb')});
document.addEventListener('focusout',()=>{setTimeout(()=>{const a=document.activeElement;if(!a||!a.matches||!a.matches('input:not([type=checkbox]),textarea'))document.body.classList.remove('kb')},60)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('#modal').hidden){modalClick(MODALCB.length-1);return}if(SHEET.length){backOrClose();return}if(LIVEO&&!LIVEX)liveHide()}});
/* 창 끌어 닫기 */
const PANEL=$('#shp');
/* 손가락 따라가기(11.3): 끄는 동안 장면마다 한 번, 마지막 손가락 자리로 옮긴다(at() = 지금 자리, 끝났으면 null). 장면이 끊기지 않고 이어져야 가변 주사율 화면이 120을 지키고, 손가락 자리도 그만큼 자주 알려 준다 */
function follow(at,put){let v=null;const f=()=>{const x=at();if(x==null)return;if(x!==v){v=x;put(x)}requestAnimationFrame(f)};f()}
function dragStart(y,t){if(t.closest('input,textarea,select,.chips,.seg,.cols,.r4,.r14'))return false;const head=!!t.closest('.hd,.grab');if(!head&&$('#shc').scrollTop>0)return false;DRAG={y0:y,t0:performance.now(),head,act:false,dy:0};return true}
function dragMove(y,e){if(!DRAG)return;const dy=y-DRAG.y0;if(!DRAG.act){if(dy>6&&(DRAG.head||$('#shc').scrollTop<=0)){DRAG.act=true;DRAG.dy=dy;PANEL.style.transition='none';const d=DRAG;follow(()=>DRAG===d?d.dy:null,y=>{PANEL.style.transform='translateY('+y+'px)'})}else if(Math.abs(dy)>6&&!DRAG.head){DRAG=null;return}else return}if(e&&e.cancelable)e.preventDefault();DRAG.dy=Math.max(0,dy)}
function dragEnd(){if(!DRAG)return;const d=DRAG;DRAG=null;if(!d.act)return;const v=d.dy/Math.max(1,performance.now()-d.t0);PANEL.style.transition='';SUPPRESS=true;setTimeout(()=>{SUPPRESS=false},60);if(d.dy>110||(v>.5&&d.dy>36)){PANEL.style.transform='translateY(105%)';closeSheet()}else PANEL.style.transform=''}
PANEL.addEventListener('touchstart',e=>{if(e.touches.length===1)dragStart(e.touches[0].clientY,e.target)},{passive:true});
PANEL.addEventListener('touchmove',e=>{if(DRAG&&e.touches.length===1)dragMove(e.touches[0].clientY,e)},{passive:false});
PANEL.addEventListener('touchend',dragEnd);PANEL.addEventListener('touchcancel',dragEnd);
$('#sheet').addEventListener('touchmove',e=>{if(e.target===$('#sheet'))e.preventDefault()},{passive:false});
/* 달 넘기기: 손가락을 따라오다가 놓으면 넘어간다 */
let SW0=null;document.addEventListener('touchstart',e=>{const g=e.target.closest&&e.target.closest('#mwrap');SW0=g&&e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY,dx:0,on:false,g}:null},{passive:true});
document.addEventListener('touchmove',e=>{if(!SW0)return;const t=e.touches[0],dx=t.clientX-SW0.x,dy=t.clientY-SW0.y;if(!SW0.on){if(Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)*1.3){SW0.on=true;SW0.dx=dx;const s=SW0;s.g.style.transition='none';follow(()=>SW0===s?s.dx:null,x=>{s.g.style.transform='translateX('+x+'px)';s.g.style.opacity=String(Math.max(.4,1-Math.abs(x)/600))})}else if(Math.abs(dy)>10){SW0=null;return}else return}
 if(e.cancelable)e.preventDefault();SW0.dx=dx},{passive:false});
document.addEventListener('touchend',()=>{if(!SW0)return;const s0=SW0;SW0=null;if(!s0.on)return;SUPPRESS=true;setTimeout(()=>{SUPPRESS=false},80);const g=s0.g,W=g.getBoundingClientRect().width;
 if(Math.abs(s0.dx)>60){const n=s0.dx<0?1:-1;g.style.transition='transform .16s ease-in,opacity .16s';g.style.transform='translateX('+(n>0?-W:W)+'px)';g.style.opacity='0';setTimeout(()=>calShift(n),150)}
 else{g.style.transition='transform .22s cubic-bezier(.2,.8,.2,1),opacity .22s';g.style.transform='';g.style.opacity=''}},{passive:true});
/* 종목 화면: 왼쪽 가장자리에서 오른쪽으로 밀면 돌아간다 */
let ES=null;document.addEventListener('touchstart',e=>{if(!SUB||TAB!=='rec'||SHEET.length||e.touches.length!==1||(e.target.closest&&e.target.closest('.seg')))return;const t=e.touches[0];if(t.clientX>28)return;ES={x:t.clientX,y:t.clientY,t0:performance.now(),dx:0,on:false}},{passive:true});
document.addEventListener('touchmove',e=>{if(!ES)return;const t=e.touches[0],dx=t.clientX-ES.x,dy=t.clientY-ES.y;if(!ES.on){if(dx>10&&dx>Math.abs(dy)*1.2){ES.on=true;ES.dx=dx;const s=ES,el=$('#v-tp');el.style.transition='none';follow(()=>ES===s?s.dx:null,x=>{el.style.transform='translateX('+x+'px)';el.style.opacity=String(Math.max(.35,1-x/innerWidth*.8))})}else if(Math.abs(dy)>10||dx<-10){ES=null;return}else return}
 if(e.cancelable)e.preventDefault();ES.dx=Math.max(0,dx)},{passive:false});
function esEnd(){if(!ES)return;const s0=ES;ES=null;if(!s0.on)return;SUPPRESS=true;setTimeout(()=>{SUPPRESS=false},80);const el=$('#v-tp'),v=s0.dx/Math.max(1,performance.now()-s0.t0),clr=()=>{el.style.transition='';el.style.transform='';el.style.opacity=''};
 if(s0.dx>innerWidth*.32||(v>.5&&s0.dx>40)){el.style.transition='transform .18s ease-in,opacity .18s';el.style.transform='translateX('+innerWidth+'px)';el.style.opacity='0';setTimeout(()=>{clr();popTp()},170)}
 else{el.style.transition='transform .22s cubic-bezier(.2,.8,.2,1),opacity .22s';el.style.transform='';el.style.opacity='';setTimeout(clr,240)}}
document.addEventListener('touchend',esEnd,{passive:true});document.addEventListener('touchcancel',esEnd,{passive:true});
/* 분절 단추: 유리 렌즈가 고른 칸으로 미끄러지고, 렌즈를 잡고 좌우로 밀면 손가락을 따라오다 놓은 칸이 골라진다.
   화면이 다시 그려져도 렌즈는 앞서 있던 칸에서 새 칸으로 미끄러진다(SEGPOS). */
const SEGPOS={};
const segKey=g=>(g.getAttribute('aria-label')||'')+'|'+Object.keys((g.querySelector('button')||{}).dataset||{}).join(',');
function segSync(){$$('.seg').forEach(g=>{if(g.classList.contains('dragging'))return;const B=[...g.querySelectorAll(':scope>button')],n=B.length;if(!n)return;const i=B.findIndex(b=>b.classList.contains('on')),k=segKey(g);
 let l=g.querySelector(':scope>.slens');const fresh=!l;if(fresh){l=document.createElement('i');l.className='slens';l.setAttribute('aria-hidden','true');g.prepend(l)}
 if(g.style.getPropertyValue('--n')!==String(n))g.style.setProperty('--n',n);if(l.hidden!==i<0)l.hidden=i<0;if(i<0)return;
 if(fresh&&SEGPOS[k]!=null&&SEGPOS[k]!==i&&SEGPOS[k]<n&&!RM){l.style.transition='none';l.style.transform='translateX('+SEGPOS[k]*100+'%)';void l.offsetWidth;l.style.transition='';}
 const t='translateX('+i*100+'%)';if(l.style.transform!==t)l.style.transform=t;SEGPOS[k]=i})}
let SEGQ=0;new MutationObserver(()=>{if(DR.on)dropRebind();if(SEGQ)return;SEGQ=requestAnimationFrame(()=>{SEGQ=0;segSync();pavSync();petGround()})}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
/* 렌즈 잡기(10.16)
   아래 막대와 고르는 칸(.seg)이 같은 방식이다: 어디든 손가락이 닿으면 렌즈가 그 밑으로 와서, 뗄 때까지 막대 안에서 손가락을 따라다닌다(렌즈 가운데 = 손가락). 떼면 그 자리 칸에 내려앉는다.
   아래 막대는 손가락이 한 탭에 머물면 떼기 전에도 그 탭으로 바뀐다. 지나가는 탭으로는 바뀌지 않는다(화면이 번쩍이지 않게). 고르는 칸은 뗄 때만 바뀐다.
   고르는 칸은 위아래로 넘기는 화면 안에 있다: 손가락이 먼저 위아래로 움직이면 렌즈는 나서지 않고 화면이 넘어간다. 옆으로 움직이거나 잠깐(LHOLD) 머물면 렌즈가 잡는다. 톡 치면 렌즈가 그 칸으로 건너간다.
   따라다니는 동안엔 프레임마다 렌즈를 바로 놓는다. 전환(transition)을 걸면 아이폰에선 손가락이 움직일 때마다 전환이 처음부터 다시 시작돼, 제자리걸음하다 한꺼번에 튄다(드드득) */
const LREST=120,LHOLD=70;
/* 렌즈를 i번째 탭 자리로. 손가락이 잡고 있는 동안엔 화면이 다시 그려져도 뺏지 않는다 */
function lensTo(i){const l=$('#nav .lens');if(!l||(LG&&LG.nav))return;if(DR.on&&DR.H.nav)dropLand(i);l.classList.remove('drag');l.style.transform='translateX('+i*100+'%)'}
function lensBox(t){const nv=t.closest&&t.closest('#nav');if(nv){const box=nv.querySelector('.in');return{nav:true,box,B:[...box.querySelectorAll(':scope>button')],l:box.querySelector('.lens'),i:Math.max(0,TABS.indexOf(TAB))}}
 const g=t.closest&&t.closest('.seg');if(!g)return null;const B=[...g.querySelectorAll(':scope>button')];return{nav:false,box:g,B,l:g.querySelector(':scope>.slens'),i:B.findIndex(b=>b.classList.contains('on'))}}
let LG=null;
const lgNear=(s,x)=>Math.max(0,Math.min(s.B.length-1,Math.round(x/s.w))),lgMark=(s,k)=>s.B.forEach((b,j)=>b.classList.toggle('hl',j===k));
/* 손가락(x) 밑의 렌즈 자리: 막대 밖으로는 나가지 않는다 */
const lgAt=(s,x)=>Math.max(0,Math.min((s.B.length-1)*s.w,x-s.left-s.w/2));
/* 렌즈가 잡음: 유리 방울로 떠오른다. 방울을 못 쓰는 기기에선 렌즈가 지금 보이는 자리에서 손가락까지의 거리(off)를 잠깐 사이에 0으로 줄인다 */
function lgGrab(s,x){clearTimeout(s.tm);s.on=true;s.rx=x;s.t0=s.rt=performance.now();s.px=lgAt(s,x);s.dr=!RM&&DR.ok&&dropGrab(s,x);if(!s.dr){const m=new DOMMatrix(getComputedStyle(s.l).transform);s.off=m.e-s.px;s.sx=m.a;s.sy=m.d;s.D=RM?0:160+60*Math.min(3,Math.abs(s.off)/s.w)}
 s.box.classList.add('dragging');if(s.dr)return;s.l.classList.add('drag');lgLoop(s)}
/* 아래 막대: 렌즈가 다 와 있고 손가락이 머물면(0.12초) 그 탭으로 */
function lgRest(s,n){const k=TABS[lgNear(s,s.px)];if(k!==TAB&&n-s.rt>=LREST&&Math.abs(DR.tx-DR.x)<6&&Math.abs(DR.v)<90)go(k)}
/* 유리 방울(drop.js)을 못 쓰는 기기에서 — 손가락이 닿아 있는 동안 프레임마다: 렌즈를 놓고, 밑에 있는 칸에 불을 켠다 */
function lgLoop(s){if(LG!==s)return;const n=performance.now(),u=s.D?Math.max(0,Math.min(1,(n-s.t0)/s.D)):1,e=1-Math.pow(1-u,3),x=s.px+s.off*(1-e);
 s.l.style.transform='translateX('+x.toFixed(2)+'px) scale('+(s.sx+(1.1-s.sx)*e).toFixed(4)+','+(s.sy+(1.06-s.sy)*e).toFixed(4)+')';lgMark(s,lgNear(s,x));
 if(s.nav){const k=TABS[lgNear(s,s.px)];if(u===1&&k!==TAB&&n-s.rt>=LREST)go(k)}requestAnimationFrame(()=>lgLoop(s))}
document.addEventListener('touchstart',e=>{if(LG)lgEnd(e);if(e.touches.length!==1)return;const s=lensBox(e.target);if(!s||s.B.length<2||!s.l||s.i<0)return;const t=e.touches[0],a=s.B[0].getBoundingClientRect(),z=s.B[s.B.length-1].getBoundingClientRect(),w=(z.right-a.left)/s.B.length;if(!w)return;
 LG=Object.assign(s,{left:a.left,w,x0:t.clientX,y0:t.clientY,rx:t.clientX,on:false,mv:false});if(s.nav)lgGrab(s,t.clientX);else s.tm=setTimeout(()=>{if(LG===s&&!s.on)lgGrab(s,s.rx)},LHOLD)},{passive:true});
document.addEventListener('touchmove',e=>{const s=LG;if(!s)return;const t=e.touches[0],x=t.clientX,dx=x-s.x0,dy=t.clientY-s.y0;
 if(!s.on){if(Math.abs(dy)>2.5&&Math.abs(dy)>Math.abs(dx)){clearTimeout(s.tm);if(Math.abs(dy)>7){LG=null;return}}s.rx=x;if(Math.abs(dx)<5)return;lgGrab(s,x)}
 if(e.cancelable)e.preventDefault();if(Math.abs(dx)>8)s.mv=true;if(Math.abs(x-s.rx)>5){s.rx=x;s.rt=performance.now()}s.px=lgAt(s,x);if(s.dr)dropMove(x,e.timeStamp)},{passive:false});
/* 뗌: 렌즈가 있던 자리의 칸으로. 끊긴 누름(전화 · 둘째 손가락)이면 바꾸지 않고 제자리로 */
function lgEnd(e){if(!LG)return;const s=LG,ok=e.type==='touchend';clearTimeout(s.tm);if(!s.on){if(!ok){LG=null;return}lgGrab(s,s.rx)}LG=null;
 const k=ok?lgNear(s,s.px):s.nav?TABS.indexOf(TAB):s.i;s.B.forEach(b=>b.classList.remove('hl'));s.box.classList.remove('dragging');
 if(s.nav){lensTo(k);if(TABS[k]!==TAB||(ok&&k===s.i&&!s.mv))go(TABS[k]);else if(ok&&k===s.i)haptic()}
 else{SEGPOS[segKey(s.box)]=k;s.l.classList.remove('drag');s.l.style.transform='translateX('+k*100+'%)';if(s.dr)dropLand(k);if(k!==s.i)s.B[k].click();else if(ok)haptic()}
 SUPPRESS=true;setTimeout(()=>{SUPPRESS=false},80)}
/* 손가락을 떼는 순간 위에서 다 처리하므로, 뒤따라오는 '누름'은 막는다(두 번 눌린 것으로 치지 않게) */
document.addEventListener('touchend',e=>{const s=LG;lgEnd(e);if(s&&s.on&&e.cancelable)e.preventDefault()},{passive:false});document.addEventListener('touchcancel',lgEnd,{passive:true});
let SBQ=0;addEventListener('scroll',()=>{if(SBQ)return;SBQ=requestAnimationFrame(()=>{SBQ=0;sbarSync();petGround()})},{passive:true});
/* 시계: 분이 바뀌는 바로 그 순간(0초)에 맞춰 돈다. 가운데 시각 · 지금 · 다음 · 남은 시간 · 오전/오후가 휴대폰 시계와 같이 넘어간다(10.11) */
let LASTDAY=TODAY,MINT=0;
function tick(){if(document.hidden||!S.prof)return;setSky();wxFetch();if(gameDay()!==LASTDAY){LASTDAY=gameDay();HALF=null;if(!SHEET.length)render();return}
 if(TAB==='today'&&!SHEET.length){renderDial();renderNow()}petSync()}
function nextMin(){return 60000-Date.now()%60000+15}
function schedMin(){clearTimeout(MINT);MINT=setTimeout(()=>{tick();schedMin()},nextMin())}
schedMin();
/* 바늘: 10초마다 한 걸음(화면에서 0.15픽셀이라 눈에는 흐르는 것과 같다). 쉬지 않고 도는 움직임으로 두었더니, 아이폰은 그림 속 움직임을 합성기에 맡기지 못해 시계판 전체를 매 장면 다시 그렸다 */
function handStep(){const h=document.querySelector('#dial .hand');if(!h||document.hidden||SHEET.length||DR.on)return;const m=/ ([\d.]+) ([\d.]+)\)/.exec(h.getAttribute('transform'));if(!m)return;const x=(nowA()+new Date().getSeconds()/60-curHalf()*720)/2,b=document.querySelector('#dial .hb'),R=+$('#dial .trk').getAttribute('r')+8,p=jPt(+m[1],+m[2],R,x);h.setAttribute('transform','rotate('+x.toFixed(3)+' '+m[1]+' '+m[2]+')');if(b){const t=document.createElement('div');t.innerHTML='<svg>'+jBall(p[0],p[1],4.3,'var(--now)',{k:'hb'})+'</svg>';b.replaceWith(t.querySelector('g'))}}
setInterval(handStep,10000);
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(MINT);return}wxFetch();if(gameDay()!==LASTDAY){LASTDAY=gameDay();HALF=null}if(!SHEET.length)render();schedMin()});
let RZT=0;addEventListener('resize',()=>{clearTimeout(RZT);RZT=setTimeout(()=>{bgSync();if(TAB==='today')renderDial();if(TAB==='cal'){if(CALV==='y'){fitFrame();drawMap()}if(CALV==='m'){drawMonth();fitChips()}}},120)});
/* 시작 */
/* 여는 화면(10.12): 홈 화면 앱으로 켤 때만. 아이폰이 띄운 여는 그림(splash/)과 똑같은 모습에서 시작한다.
   브라우저에선 바로 치운다. ?splash 는 여는 그림을 만들 때 쓰는 자리라 걷지 않는다. force = 움직임 없이 바로 걷기
   움직임(10.13): 앱이 준비되면 오늘(화면 아래)에서 빛 하나가 점선 길을 따라 오르며 지나온 길을 실선으로 잇고(지금 = 노랑, 지나온 길 = 민트),
   시계 유리 고리에 닿으면 둘로 나뉘어 고리를 양쪽으로 돌아 12시에서 만난다. 오르기와 고리 돌기는 한 빠르기 곡선 위의 한 번의 여정이다.
   0.82초 + 걷힘 0.42초(0.9초부터). 누르면 빨리 감는다. 움직임 줄이기를 켠 기기에선 0.65초 뒤 그대로 걷힌다(10.12와 같음) */
const SPL={T:820,F:900,FD:420,RM:22.1,W:.55};
function cbz(x1,y1,x2,y2){const c=(t,a,b)=>((1-3*b+3*a)*t*t+(3*b-6*a)*t+3*a)*t;return x=>{if(x<=0)return 0;if(x>=1)return 1;let lo=0,hi=1,t=x;for(let i=0;i<30;i++){const v=c(t,x1,x2);if(Math.abs(v-x)<1e-6)break;if(v<x)lo=t;else hi=t;t=(lo+hi)/2}return c(t,y1,y2)}}
function splashPlay(el){try{
 const tr=el.querySelector('.splart path.o'),im=el.querySelector('img');if(!tr||!im||!tr.getTotalLength||!el.animate)return null;
 const NS='http://www.w3.org/2000/svg',k=Math.min(el.clientWidth,el.clientHeight)/100,px=v=>+(v/k).toFixed(3),L=tr.getTotalLength(),yB=el.clientHeight*.56/k+px(20),RM=SPL.RM,T=SPL.T;
 /* 화면 아래 가장자리 조금 밑에서 출발(기기마다 보이는 길이가 달라도 늘 화면 밖에서 들어온다) */
 let s0=0;while(s0<L&&tr.getPointAtLength(s0).y>yB)s0+=.25;
 /* 여정 = 보이는 길 + 길 끝에서 고리 아래까지 + 고리 반 바퀴(무게 W: 고리는 더 빨리 돈다). 한 빠르기 곡선 위라 오르기와 돌기 사이 빠르기가 끊기지 않는다 */
 const P=tr.getPointAtLength(L),J=Math.hypot(P.x,P.y-RM),Lc=L-s0+J,La=Math.PI*RM,Lt=Lc+La*SPL.W,E=cbz(.42,0,.2,1),sAt=t=>Lt*E(t/T);
 let tS=0;while(tS<T&&sAt(tS)<Lc)tS++;SPL.tS=tS;
 const at=s=>{if(s<=L-s0){const q=tr.getPointAtLength(s0+s);return[q.x,q.y]}const u=Math.min(1,(s-(L-s0))/J);return[P.x*(1-u),P.y+(RM-P.y)*u]};
 const fx=document.createElementNS(NS,'svg');fx.setAttribute('class','spfx');fx.setAttribute('viewBox','-300 -300 600 600');fx.setAttribute('aria-hidden','true');
 fx.innerHTML='<defs><radialGradient id="spgN"><stop offset="0" stop-color="#FFF8E6"/><stop offset=".26" stop-color="#FFE3A3" stop-opacity=".92"/><stop offset=".58" stop-color="#FFD98A" stop-opacity=".26"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/></radialGradient></defs>';
 im.after(fx);
 const mk=(tag,a,par)=>{const e=document.createElementNS(NS,tag);for(const n in a)e.setAttribute(n,a[n]);(par||fx).appendChild(e);return e};
 const d=tr.getAttribute('d'),tf=(x,y)=>'translate('+x.toFixed(2)+'px,'+y.toFixed(2)+'px)';
 /* 지나온 길: 점선 위에 실선(민트)이 빛을 따라 이어진다 */
 const th=[mk('path',{d,class:'thg','stroke-width':px(5)}),mk('path',{d,class:'th','stroke-width':px(1.3)})];th.forEach(e=>{e.style.strokeDasharray=L+' '+L;e.style.strokeDashoffset=L});
 /* 빛(지금 = 노랑): 둥근 번짐 + 또렷한 알 */
 const head=r=>{const g=mk('g',{class:'hd'});mk('circle',{r:px(r*5.2),fill:'url(#spgN)'},g);mk('circle',{r:px(r),class:'hc'},g);g.style.opacity=0;return g};
 const H0=head(2.5),A=[],N=48,kc=[],kt=[];
 for(let i=0;i<=N;i++){const t=tS*i/N,s=Math.min(sAt(t),Lc),[x,y]=at(s);kc.push({offset:i/N,transform:tf(x,y),opacity:i<N?1:0});kt.push({offset:i/N,strokeDashoffset:(L-(s0+Math.min(s,L-s0))).toFixed(2)})}
 A.push(H0.animate(kc,{duration:tS,fill:'forwards'}));th.forEach(e=>A.push(e.animate(kt,{duration:tS,fill:'forwards'})));
 /* 고리: 6시에서 둘로 나뉘어 양쪽으로 돌아 12시에서 만난다. 빛마다 고리를 따라 사라지는 꼬리(세 겹) */
 const arc=sw=>'M0 '+RM+'A'+RM+' '+RM+' 0 0 '+sw+' '+(sw?-RM:RM)+' 0A'+RM+' '+RM+' 0 0 '+sw+' 0 '+(-RM),TL=[[4.5,3.2,.5],[9,2.4,.28],[15,1.6,.14]],M=32;
 [1,-1].forEach(sg=>{const ap=arc(sg>0?1:0),tails=TL.map(([l,w,o])=>{const e=mk('path',{d:ap,class:'tl','stroke-width':px(w)});e.style.strokeDasharray=l+' '+(La+l+20);e.style.strokeDashoffset=l;e.style.opacity=0;return[e,l,o]}),g=head(1.9),kh=[],kk=tails.map(()=>[]);
  for(let i=0;i<=M;i++){const t=tS+(T-tS)*i/M,p=Math.max(0,Math.min(1,(sAt(t)-Lc)/(La*SPL.W))),a=Math.PI*p,end=i===M;
   kh.push({offset:i/M,transform:tf(-sg*RM*Math.sin(a),RM*Math.cos(a)),opacity:end?0:1});tails.forEach(([e,l,o],j)=>kk[j].push({offset:i/M,strokeDashoffset:(l-La*p).toFixed(2),opacity:end?0:o}))}
  A.push(g.animate(kh,{delay:tS,duration:T-tS,fill:'forwards'}));tails.forEach(([e],j)=>A.push(e.animate(kk[j],{delay:tS,duration:T-tS,fill:'forwards'})))});
 /* 12시에서 만나는 순간: 바탕 그림의 별과 같은 반짝임 하나 */
 const FL=mk('g',{}),FG=mk('circle',{r:px(16),fill:'url(#spgN)'},FL),r=px(10),FS=mk('path',{class:'hc',d:'M0 '+(-r)+'Q0 0 '+r+' 0Q0 0 0 '+r+'Q0 0 '+(-r)+' 0Q0 0 0 '+(-r)+'Z'},FL);[FG,FS].forEach(e=>e.style.opacity=0);FL.style.transform='translate(0px,'+(-RM)+'px)';
 A.push(FG.animate([{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'scale(1)',offset:.25},{opacity:0,transform:'scale(1.7)'}],{delay:T-60,duration:520,easing:'ease-out',fill:'forwards'}));
 A.push(FS.animate([{opacity:0,transform:'scale(.2) rotate(0deg)'},{opacity:1,transform:'scale(1) rotate(12deg)',offset:.3},{opacity:0,transform:'scale(.5) rotate(30deg)'}],{delay:T-60,duration:520,easing:'ease-out',fill:'forwards'}));
 /* 걷힘: 바탕은 사라지고, 유리 시계는 그 아래 '오늘' 시계 자리(가운데 · 고리 크기)로 옮겨 가며 겹쳐 사라진다. 오늘 시계가 없는 화면이면 제자리에서 */
 const tk=document.querySelector('#dial circle.trk'),hb=im.getBoundingClientRect(),EZ='cubic-bezier(.3,0,.2,1)',ft={delay:SPL.F,duration:SPL.FD,easing:EZ,fill:'forwards'};
 if(tk){const r=tk.getBoundingClientRect(),dx=r.left+r.width/2-(hb.left+hb.width/2),dy=r.top+r.height/2-(hb.top+hb.height/2),sc=+tk.getAttribute('r')/(RM*k);
  if(r.width>0&&sc>.4&&sc<1.6&&Math.abs(dy)<el.clientHeight*.25&&Math.abs(dx)<el.clientWidth*.25){SPL.mv={dx,dy,sc};
   A.push(im.animate([{transform:'translate(-50%,-50%) translate(0px,0px) scale(1)'},{transform:'translate(-50%,-50%) translate('+dx.toFixed(1)+'px,'+dy.toFixed(1)+'px) scale('+sc.toFixed(4)+')'}],ft));
   A.push(FL.animate([{transform:'translate(0px,'+(-RM)+'px)'},{transform:'translate('+px(dx)+'px,'+(px(dy)-RM*sc).toFixed(3)+'px) scale('+sc.toFixed(4)+')'}],ft))}}
 const out=el.animate([{opacity:1},{opacity:0}],{delay:SPL.F,duration:SPL.FD,easing:'ease',fill:'forwards'});A.push(out);
 out.finished.then(()=>splEnd(el),()=>{});
 el.addEventListener('pointerdown',()=>A.forEach(a=>a.updatePlaybackRate?a.updatePlaybackRate(4):a.playbackRate=4),{once:true});
 return A}catch(e){return null}}
/* 산 움직임(10.13): 노란 빛(지금) 하나가 민트 꼬리(지나온 길)를 끌며 왼쪽 능선을 따라 꼭대기까지 오르고, 닿으면 별처럼 반짝이고 사라진다.
   쉬었다가 다시 화면 왼쪽 밖에서 들어온다. 처음과 끝이 모두 보이지 않아(투명) 이음매 없이 되풀이한다.
   빠르기는 화면 위 길이로 맞춘다(초당 약 52픽셀): 기기 크기가 달라도 같은 걸음. 빛 · 꼬리 · 반짝임은 위치(transform)와 투명도만 움직여 합성기가 돌린다.
   움직임 줄이기 · 설치 안내 화면에선 없음 */
/* 빛 하나가 길(xy: 길 위 거리 → 화면 픽셀)을 s0에서 s1까지 가는 되풀이. 노란 머리(지금)와 민트 꼬리(지나온 길).
   star: 끝에서 멈춰 별처럼 반짝이고 사라짐(산 꼭대기) · 아니면 끝에서 달리는 채로 옅어지며 화면을 나감(트랙). 처음과 끝이 모두 투명해 이음매가 없다 */
function lightLoop(fx,xy,s0,s1,o){const [tl,hd,st]=fx.children;let pl=0;for(let s=s0,a=xy(s0);s<s1;s+=2){const b=xy(Math.min(s1,s+2));pl+=Math.hypot(b[0]-a[0],b[1]-a[1]);a=b}
 const C=Math.round(Math.max(o.min||3800,Math.min(o.max||9000,pl/(o.sp||52)*1000))),HO=o.star?1100:0,T=C+HO,rest=o.rest||5200,E=o.E||cbz(.32,0,.28,1),N=56,kh=[],kt=[],ks=[],at=t=>+(t/T).toFixed(5);
 const ang=s=>{const a=xy(s-3),b=xy(s+3);return Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI};
 for(let i=0;i<=N;i++){const t=C*i/N,u=E(i/N),s=s0+(s1-s0)*u,[x,y]=xy(s),op=Math.min(1,t/420,o.star?1:Math.max(0,(1-i/N)/.14)),sc=o.star?Math.max(0,Math.min(1,(1-u)*6)):1;
  kh.push({offset:at(t),opacity:op,transform:'translate('+(x-9).toFixed(1)+'px,'+(y-9).toFixed(1)+'px)'});
  kt.push({offset:at(t),opacity:op,transform:'translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) rotate('+ang(s).toFixed(2)+'deg) scaleX('+sc.toFixed(3)+') translate(-100%,-50%)'})}
 const [xT,yT]=xy(s1),hT='translate('+(xT-9).toFixed(1)+'px,'+(yT-9).toFixed(1)+'px)',tT='translate('+xT.toFixed(1)+'px,'+yT.toFixed(1)+'px) rotate('+ang(s1).toFixed(2)+'deg) scaleX(0) translate(-100%,-50%)',sP='translate('+(xT-8).toFixed(1)+'px,'+(yT-8).toFixed(1)+'px)';
 if(o.star){kh.push({offset:at(C+240),opacity:1,transform:hT},{offset:at(C+HO),opacity:0,transform:hT});kt.push({offset:at(C+HO),opacity:0,transform:tT});
  ks.push({offset:0,opacity:0,transform:sP+' scale(.2) rotate(0deg)'},{offset:at(C-60),opacity:0,transform:sP+' scale(.2) rotate(0deg)'},{offset:at(C+200),opacity:1,transform:sP+' scale(1) rotate(15deg)'},{offset:at(C+HO),opacity:0,transform:sP+' scale(.6) rotate(35deg)'},{offset:1,opacity:0,transform:sP+' scale(.6) rotate(35deg)'})}
 kh.push({offset:1,opacity:0,transform:hT});kt.push({offset:1,opacity:0,transform:o.star?tT:kt[kt.length-1].transform});
 /* 한 번 가고 나면 멈춰 쉬었다가(rest) 다시 부른다. 쉬는 동안에도 움직임을 걸어 두면 아이폰이 그동안 내내 화면을 다시 비춘다 */
 const op={duration:T,iterations:1,fill:'both'},A=[hd.animate(kh,op),tl.animate(kt,op)];if(o.star&&st)A.push(st.animate(ks,op));const R={A,T,C,HO,pl,rest,top:[xT,yT],n:1};
 const again=()=>{if(!hd.isConnected||R.off)return;if(document.hidden||SHEET.length||DR.on){R.tm=setTimeout(again,1200);return}R.n++;A.forEach(a=>{a.currentTime=0;a.play()})};A[0].onfinish=()=>{R.tm=setTimeout(again,rest)};return R}
let MTA=[],MTK='',MTR=null;
function mtnRun(){if(MTR){MTR.off=1;clearTimeout(MTR.tm);MTR=null}MTA.forEach(a=>a.cancel());MTA=[];MTK='';const bg=$('#bgx'),sv=bg&&bg.querySelector('.mtn'),rd=sv&&sv.querySelector('.mr');let fx=bg&&bg.querySelector('.mfx');
 if(!rd||!rd.getTotalLength||!RIDGE[bgOf()].mr||LV.on||!bg.animate||matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('gate')||sv.clientHeight<20){if(fx)fx.remove();return}
 const M=svgMap(sv),B=bg.getBoundingClientRect();
 if(!fx){fx=document.createElement('div');fx.className='mfx';fx.setAttribute('aria-hidden','true');fx.innerHTML='<i class="mt"></i><i class="mh"></i><i class="ms"></i>';sv.after(fx)}
 const Ln=lineOf(RIDGE[bgOf()].mr),L=Ln.L,xy=s=>{const q=Ln.at(s);return[M.a*q[0]+M.e-B.left,M.d*q[1]+M.f-B.top]};
 const X=RIDGE[bgOf()].x;let sT=0,s0=0,dT=1e9;for(let s=0;s<=L;s+=1){const x=Ln.at(s)[0];if(Math.abs(x-X)<dT){dT=Math.abs(x-X);sT=s}if(M.a*x+M.e-B.left<-12)s0=s}
 const R=lightLoop(fx,xy,s0,sT,{star:true});MTR=R;MTA=R.A;MTK=mtnKey();window.MTN={T:R.T,C:R.C,HO:R.HO,rest:R.rest,sT,pl:R.pl,top:R.top}}
const mtnKey=()=>bgOf()+(LV.on?'L':'')+innerWidth+'x'+innerHeight+(document.documentElement.classList.contains('gate')?'g':'');
function mtnSync(){navSoon();if(MTK!==mtnKey()||!MTA.length)mtnRun();if(TRK!==mtnKey()||!document.querySelector('#bgx .tfx'))trackRun()}
/* 다 걷으면 '여는 중' 표시(spl)도 함께 지운다: 남겨 두면 홈 화면 앱에서 시계 친구가 내내 숨는다 */
function splEnd(el){if(el)el.remove();document.documentElement.classList.remove('spl')}
function splashOut(force){const el=$('#splash');if(!el){splEnd();return}if(!document.documentElement.classList.contains('spl')){el.remove();return}if(/[?&]splash/.test(location.search)&&!force)return;
 if(!force&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&splashPlay(el)){setTimeout(()=>splEnd(el),4000);return}
 setTimeout(()=>{el.classList.add('out');setTimeout(()=>splEnd(el),480)},force?0:Math.max(0,650-performance.now()))}
applyTheme();S=load();if(S.prof)dropOld();render();segSync();splashOut();setTimeout(dropInit,1600);if(S.prof)wxFetch();if(S.prof&&S.live&&S.live.t>Date.now()-1800e3)liveOpen();else liveTick();
/* 새 판: 앱을 완전히 끄지 않고 나갔다 들어오기만 해도 새 판이 나왔는지 본다(sw.js 맨 위의 판 번호를 읽는다). 나왔으면 들어온 지 6초 안에, 아직 아무것도 안 만졌을 때만 그 자리에서 새로 연다.
   늦게 알았거나 이미 뭔가 하던 중이면 다음에 들어올 때 연다. 알림은 띄우지 않는다. UPD = {t 마지막으로 본 때, in 들어온 때, on 새 판이 나와 있음} */
const UPD={t:0,in:0,on:0};
function updGo(){if(UPD.on&&!document.hidden&&Date.now()-UPD.in<6000&&PET.tch<=UPD.in&&!petBusy()&&!S.live)location.reload()}
if('serviceWorker' in navigator&&(location.protocol==='https:'||/[?&]sw\b/.test(location.search))){navigator.serviceWorker.register('sw.js').catch(()=>{});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)return;UPD.in=Date.now();if(UPD.on){updGo();return}if(UPD.in-UPD.t<6e4)return;UPD.t=UPD.in;fetch('sw.js?'+UPD.in,{cache:'no-store'}).then(r=>r.ok?r.text():'').then(x=>{const v=(x.match(/system-v([\d.]+)/)||[])[1];if(v&&v!==VER){UPD.on=1;updGo()}}).catch(()=>{})})}
