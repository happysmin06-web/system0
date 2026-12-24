/* ───── 말 쪼개기(11.4) ─────
   사람이 편하게 쓴 한 줄에서 날짜 · 시각 · 거리 · 무게 · 세트처럼 모양이 정해진 것을 먼저 찾아 토막으로 바꾼다. 남은 글자는 한 글자씩 그대로 둔다.
   남은 토막을 ask.js가 읽고 '무엇을 하려는 말인지'와 '어디가 제목인지'를 규칙으로 고른다.
   토막: {k 갈래, a 시작, b 끝, …값} */
const LXO={한:1,하나:1,두:2,둘:2,세:3,셋:3,석:3,네:4,넷:4,넉:4,다섯:5,여섯:6,일곱:7,여덟:8,아홉:9},LXT={열:10,스무:20,스물:20,서른:30,마흔:40,쉰:50,예순:60,일흔:70,여든:80,아흔:90},LXS={영:0,공:0,일:1,이:2,삼:3,사:4,오:5,육:6,칠:7,팔:8,구:9};
const LXNA='(?:(?:열|스물|서른|마흔|쉰|예순|일흔|여든|아흔)(?:하나|한|둘|두|셋|세|넷|네|다섯|여섯|일곱|여덟|아홉)|열|스무|스물|서른|마흔|쉰|예순|일흔|여든|아흔|하나|한|둘|두|셋|세|석|넷|네|넉|다섯|여섯|일곱|여덟|아홉)',
 LXSI='(?:[일이삼사오육칠팔구십백천만]{1,7}(?:점[영공일이삼사오육칠팔구]{1,2})?)',LXDG='(?:\\d{1,3}(?:,\\d{3})+|\\d{1,6}(?:\\.\\d{1,3})?|\\.\\d{1,2})';
/* 숫자 말 → 숫자: 열두 → 12 · 이십오 → 25 · 사점오 → 4.5 · 1만 → 10000 */
function lxNum(w){if(w==null)return null;w=String(w).replace(/[\s,]/g,'');if(!w)return null;let m=/^(\d*\.?\d+)(만|천|백)?$/.exec(w);if(m)return +m[1]*({만:1e4,천:1e3,백:100}[m[2]]||1);
 if(LXO[w])return LXO[w];if(LXT[w])return LXT[w];m=/^(열|스물|서른|마흔|쉰|예순|일흔|여든|아흔)(.+)$/.exec(w);if(m&&LXO[m[2]])return LXT[m[1]]+LXO[m[2]];
 const p=w.split('점');if(p.length===2){const a=lxNum(p[0]),b=[...p[1]].map(c=>LXS[c]);return a==null||b.some(x=>x==null)?null:+(a+'.'+b.join(''))}
 let t=0,s=0,n=null;for(const c of w){if(LXS[c]!=null){if(n!=null)return null;n=LXS[c]}else{const u={십:10,백:100,천:1000,만:10000}[c];if(!u)return null;if(u===1e4){t+=(s+(n==null?(s?0:1):n))*u;s=0}else s+=(n==null?1:n)*u;n=null}}
 return t+s+(n||0)}
/* 종목 말. 앞의 것이 이긴다. t = 트레드밀, g = 종목을 못 박지 않은 운동 */
const LXX=[['맨몸 ?스[쿼쾃퀏]트?|에어 ?스쿼트','sq0'],['스[쿼퀏]트|스쾃','squat'],['데드 ?리프트|데드(?!라)','dead'],['레그 ?프레[스쓰]','legp'],['런지','lunge'],['벤치 ?프레[스쓰]|벤치(?!에|마)','bench'],['(?:숄더|오버 ?헤드|밀리터리) ?프레[스쓰]|ohp','ohp'],
 ['팔굽혀 ?펴기|팔굽(?:히기)?|푸[시쉬] ?업|푸샵','pu'],['딥[스쓰]','dips'],['랫 ?풀(?: ?다운)?|풀 ?다운','lat'],['바벨 ?로우|로우(?!파)','brow'],['턱걸이|풀 ?업|친 ?업','pull'],['(?:덤벨|바벨|이두|해머) ?컬','curl'],['플랭크|플랭킹','plank'],['윗몸 ?일으키기|윗몸|싯 ?업','su'],
 ['(?:러닝|런닝) ?머신|트레드밀|트래드밀','run',1],['이지 ?런|롱 ?런|템포 ?런|인터벌 ?(?:런|러닝|달리기)?|조깅|러닝(?!화|복|크루)|런닝(?!화|복)|달리기(?!만)|뜀박질|뛰기','run'],['걷기|산책|워킹','walk'],['자전거|사이클|라이딩|따릉이','bike'],['수영(?!장|복|모)','swim'],['등산(?!화|복|객)|산행|하이킹','hike'],['줄넘기','rope'],['스트레칭|요가','yoga'],
 ['안정시 ?심박수?|안정 ?심박수?|휴식 ?심박수?','rhr'],['몸무게|체중(?!계)','bw'],['허리 ?둘레','waist'],
 ['헬스(?!장|클)|근력(?: ?운동)?|웨이트(?: ?트레이닝)?|유산소(?: ?운동)?|맨몸 ?운동|운동(?!화|복|장|회|선수|량|기구)','g']];
/* 잣대 말과 풀이 말 */
const LXM=[['심박 ?당 ?거리','eff'],['(?:평균 ?)?(?:심박수|심박|심장 ?박동|맥박)','hr'],['(?:평균 ?)?페이스','pace'],['케이던스','cad'],['보폭','stride'],['(?:추정 ?)?1 ?rm|원 ?알 ?엠|최대 ?무게|최고 ?무게|맥스 ?무게','e1rm'],['볼륨','vol'],['무게|중량','kg'],['횟수','reps'],['거리','km'],['고도','elev'],['걸음 ?수|걸음','steps'],['속도','spd'],
 ['존 ?[1-5일이삼사오](?=[은는이가을를도란로의면\\s?.!,]|$)','z'],['쉬운 ?강도|편한 ?강도|강도 ?나눔|80 ?[/:대] ?20','mix'],['양 ?늘리기|마일리지','load'],['체감','rpe']];
const LXF=[['(?:너무|엄청|진짜|아주|개|되게|정말|완전|겁나|존나|많이) ?(?:힘들|빡[세셌쎄쎘]|힘듦|힘듬)|죽는 ?줄|죽을 ?뻔|토할 ?뻔|탈진',6],['(?:조금|좀|살짝|약간) ?(?:힘들|힘듦|힘듬|빡[세셌])',4],['힘들|힘듦|힘듬|빡[세셌쎄쎘]|지쳤',5],['(?:너무|엄청|진짜|아주|되게|완전) ?(?:쉬[웠운]|편[했하]|가[벼볍])|껌이',1],['쉬웠|쉬움|가벼웠|편했|편하게 ?(?:뛰|달|했)|여유 ?있',2],['적당|할 ?만 ?[했하해]|무난[했하]|괜찮았',3]];
/* 이름난 날: 해마다 같은 날(월-일)이거나, 공휴일 표에서 찾는 날 */
const LXH={크리스마스이브:'12-24',크리스마스:'12-25',성탄절:'12-25',신정:'01-01',새해첫날:'01-01',삼일절:'03-01',어린이날:'05-05',어버이날:'05-08',현충일:'06-06',제헌절:'07-17',광복절:'08-15',개천절:'10-03',한글날:'10-09',발렌타인데이:'02-14',화이트데이:'03-14',빼빼로데이:'11-11'};
const LXWD='일월화수목금토';
const LXCH={};
const lxR=(k,src)=>LXCH[k]||(LXCH[k]=new RegExp(src,'iy'));
/* 규칙: [이름, 식, 만들기(m, 앞 글자) → 토막 또는 null]. 한 자리에서 가장 긴 것을 고른다 */
let LXRS=null;
function lxRules(){if(LXRS)return LXRS;const Q='\\s*',N='('+LXDG+'|'+LXSI+'|'+LXNA+')',ND='('+LXDG+'(?:만|천|백)?|'+LXSI+'|'+LXNA+')',HR='(\\d{1,2}|'+LXNA+')',MI='(\\d{1,2}|[일이삼사오]?십[일이삼사오육칠팔구]?|[일이삼사오육칠팔구])',DP='(오전|오후|아침|새벽|점심|낮|저녁|밤|am|pm)',
  one=w=>/^[이일]$/.test(w),day=(n,x)=>Object.assign({k:n<0?'DP':n>0?'DF':'D0',d:addD(TODAY,n)},x),
  /* 월-일 → 지난 것 · 다가오는 것 두 후보 */
  md=(y,m,d)=>{if(!(m>=1&&m<=12&&d>=1&&d<=31))return null;const T=pd(TODAY),Y=T.getFullYear(),mk=yy=>{const t=new Date(yy,m-1,d);return t.getMonth()===m-1?ymd(t):null};if(y!=null){const v=mk(y);return v?{k:v<TODAY?'DP':v>TODAY?'DF':'D0',d:v,full:1}:null}
   const c=[Y-1,Y,Y+1,Y+2,Y+3,Y+4].map(mk).filter(Boolean),p=c.filter(v=>v<=TODAY).pop()||null,f=c.find(v=>v>=TODAY)||null;if(!p&&!f)return null;return{k:'DW',dp:p,df:f,md:1,m,dy:d}},
  dayOnly=d=>{if(!(d>=1&&d<=31))return null;const T=pd(TODAY);let p=null,f=null;for(let i=0;i<4&&!p;i++){const t=new Date(T.getFullYear(),T.getMonth()-i,d);if(t.getDate()===d&&ymd(t)<=TODAY)p=ymd(t)}for(let i=0;i<4&&!f;i++){const t=new Date(T.getFullYear(),T.getMonth()+i,d);if(t.getDate()===d&&ymd(t)>=TODAY)f=ymd(t)}return{k:'DW',dp:p,df:f,dy:d}},
  wkOf={이번:0,요번:0,금:0,다음:1,담:1,차:1,오는:null,다다음:2,지난:-1,저번:-1,전:-1,지지난:-2,저저번:-2},
  wd=(pre,c)=>{const i=LXWD.indexOf(c),k=(i+6)%7,w=wkStart(TODAY);if(pre!=null&&wkOf[pre]!=null){const v=addD(w,7*wkOf[pre]+k);return{k:v<TODAY?'DP':v>TODAY?'DF':'D0',d:v,wd:i}}let f=addD(w,k);if(f<TODAY)f=addD(f,7);let p=addD(w,k);if(p>TODAY)p=addD(p,-7);return pre==='오는'?{k:'DF',d:f,wd:i}:{k:'DW',dp:p,df:f,wd:i}},
  /* 시각: 오전 · 오후를 안 적었으면 amb(뒤에서 정한다) */
  clock=(dp,h,m)=>{if(h==null||h>24||m>59)return null;let H=h,amb=false;if(dp){dp=dp.toLowerCase();if(/오후|pm|저녁|밤/.test(dp)&&h<12)H=dp==='밤'&&h<5?h+24:h+12;else if(/낮|점심/.test(dp)&&h<6)H=h+12;else if(/오전|am|아침|새벽/.test(dp)&&h===12)H=0;else if(dp==='밤'&&h===12)H=24}else if(h<=12&&h>0)amb=true;return{k:'T',m:H*60+m,amb,dp:dp||''}},
  per=(o)=>Object.assign({k:'P'},o),nd=(n,u)=>u==='일'?n:/주/.test(u)?n*7:/달|월/.test(u)?n*30:n*365,DU={하루:1,이틀:2,사흘:3,나흘:4,닷새:5,엿새:6,이레:7,일주일:7,열흘:10,보름:15,한달:30,일년:365};
 const R=[
 /* 날짜 */
 ['오늘(?!날)|금일',()=>day(0)],['내일 ?모레|낼 ?모레|모레',()=>day(2)],['내일|낼(?=[\\s가-힣\\d])|명일',()=>day(1)],['글피',()=>day(3)],['어제|어저께|어젯밤',()=>day(-1)],['그저께|그제(?!서)|엊그제|엊그저께',()=>day(-2)],['그끄저께|그끄제',()=>day(-3)],
 ['(하루|이틀|사흘|나흘|닷새|엿새|일주일|열흘|보름|한 ?달|일 ?년)'+Q+'(전|뒤|후)(?!반)',m=>{const n=DU[m[1].replace(/\s/g,'')];return /달/.test(m[1])?lxMon(m[2]==='전'?-1:1):/년/.test(m[1])?lxMon(m[2]==='전'?-12:12):day(m[2]==='전'?-n:n)}],
 [N+Q+'(일|주일|주|달|개월|년)'+Q+'(전|뒤|후)(?!반)',m=>{const n=lxNum(m[1]);if(n==null||n>400||n%1)return null;const s=m[3]==='전'?-1:1;return m[2]==='일'?day(s*n):/주/.test(m[2])?day(s*n*7):lxMon(s*n*(m[2]==='년'?12:1))}],
 ['(?:(작년|올해|금년|내년|내후년|\\d{4} ?년) ?)?(\\d{1,2}|일|이|삼|사|오|유|육|칠|팔|구|시|십|십일|십이) ?월 ?(\\d{1,2}|[이삼]?십[일이삼사오육칠팔구]?|[일이삼사오육칠팔구]) ?일(?![가-힣]*(?: ?동안| ?간))',(m,p)=>{const y=m[1],T=+TODAY.slice(0,4),Y=!y?null:/작년/.test(y)?T-1:/올해|금년/.test(y)?T:/내후년/.test(y)?T+2:/내년/.test(y)?T+1:parseInt(y,10),mo=m[2]==='유'?6:m[2]==='시'?10:lxNum(m[2]);return md(Y,mo,lxNum(m[3]))}],
 ['(\\d{1,2}) ?/ ?(\\d{1,2})(?![\\d/])',(m,p)=>/[\d/]/.test(p)?null:md(null,+m[1],+m[2])],
 ['(\\d{4})[-./](\\d{1,2})[-./](\\d{1,2})',m=>md(+m[1],+m[2],+m[3])],
 ['(다음 ?달|담달|이번 ?달|요번 ?달|지난 ?달|저번 ?달) ?(\\d{1,2}) ?일',m=>{const n=/다음|담/.test(m[1])?1:/지난|저번/.test(m[1])?-1:0,t=pd(TODAY),x=new Date(t.getFullYear(),t.getMonth()+n,+m[2]);if(x.getDate()!==+m[2])return null;const v=ymd(x);return{k:v<TODAY?'DP':v>TODAY?'DF':'D0',d:v,full:1}}],
 ['(\\d{1,2}) ?일(?! ?(?:전|뒤|후|째|동안|간|연속|차|정|씩|이면|만에|마다|에 ?한|을? ?쉬))',(m,p)=>/[\d월.]/.test(p)?null:dayOnly(+m[1])],
 ['(이번 ?달 ?말|이달 ?말|월말|다음 ?달 ?말|연말(?= ?(?:까지|에|안에|전|$))|올해 ?말)',m=>{const t=pd(TODAY),n=/다음/.test(m[1])?1:0,v=/연말|올해/.test(m[1])?t.getFullYear()+'-12-31':ymEnd(ymd(new Date(t.getFullYear(),t.getMonth()+n,1)));return{k:v>TODAY?'DF':'D0',d:v}}],
 ['(?:(이번|요번|다음|담|다다음|오는|지난|저번|지지난|저저번|금|차) ?주?(?:에)? ?)?([일월화수목금토])(?:요일|욜)',(m,p)=>/[가-힣]/.test(p)&&!m[1]&&/[매월화수목금토일]/.test(p)?null:wd(m[1],m[2])],
 ['(이번|요번|다음|담|다다음|지난|저번|지지난|저저번|금|차) ?주 ?([월화수목금토일])(?=[\\s에까부,.!?]|$)',m=>wd(m[1],m[2])],
 ['(?:(이번|요번|다음|담|다다음|오는|지난|저번|지지난) ?주? ?)?주말(?! ?마다)',m=>{const x=wd(m[1]||'이번','토');const d=x.d||x.df;return{k:addD(d,1)<TODAY?'DP':d>TODAY?'DF':'DW',d,dp:addD(d,m[1]?0:addD(d,0)>TODAY?-7:0),df:d,d2:addD(d,1),we:1}}],
 ['크리스마스 ?이브|크리스마스(?! ?(?:선물|카드|트리|케이크|파티|캐롤|노래))|성탄절|신정|새해 ?첫날|삼일절|어린이날|어버이날|현충일|제헌절|광복절|개천절|한글날|발렌타인데이|화이트데이|빼빼로데이',m=>{const v=LXH[m[0].replace(/\s/g,'')];return v?md(null,+v.slice(0,2),+v.slice(3)):null}],
 ['설날|추석|부처님 ?오신 ?날|석가탄신일',m=>{const n=/설/.test(m[0])?'설날':/추/.test(m[0])?'추석':'부처님오신날';const L=Object.keys(HOL).filter(s=>HOL[s]===n).sort(),f=L.find(s=>s>=TODAY);return f?{k:'DF',d:f}:null}],
 /* 시각 */
 [DP+'?'+Q+HR+Q+'시(?!간|작|험|청|장|즌|댁|골|계|민|선|절|인|급|도|각|켜|킬|어|고|스)(?:'+Q+MI+Q+'분|'+Q+'(반)(?![가-힣]*찬))?(?:'+Q+'(?:쯤|정도|경|즈음))?',(m,p)=>{const h=lxNum(m[2]);if(/[\d:]/.test(p))return null;return clock(m[1],h,m[4]?30:m[3]?lxNum(m[3]):0)}],
 [DP+'?'+Q+'(\\d{1,2})'+Q+'[~\\-–]'+Q+HR+Q+'시(?:'+Q+MI+Q+'분|'+Q+'(반))?(?!간)',(m,p)=>{const a=clock(m[1],+m[2],0),b=clock(m[1],lxNum(m[3]),m[5]?30:m[4]?lxNum(m[4]):0);return a&&b?Object.assign(a,{e:b.m,eamb:b.amb}):null}],
 [DP+Q+'(\\d{1,2}):(\\d{2})(?!:?\\d)',m=>clock(m[1],+m[2],+m[3])],
 ['(\\d{1,2}):(\\d{2}):(\\d{2})',m=>({k:'U',s:+m[1]*3600+ +m[2]*60+ +m[3]})],
 ['(\\d{1,3}):(\\d{2})(?!:?\\d)',(m,p)=>/[\d:]/.test(p)?null:+m[2]<60?{k:'C',a1:+m[1],a2:+m[2]}:null],
 ['정오(?!각)',()=>({k:'T',m:720,amb:false,dp:'낮'})],['자정',()=>({k:'T',m:1440,amb:false,dp:'밤'})],
 /* 걸린 시간 */
 [N+Q+'시간'+'(?:'+Q+MI+Q+'분|'+Q+'(반)(?![가-힣]))?(?:'+Q+MI+Q+'초)?',m=>{const h=lxNum(m[1]);if(h==null||one(m[1])&&m[1]==='이')return null;return{k:'U',s:h*3600+(m[3]?1800:m[2]?lxNum(m[2])*60:0)+(m[4]?lxNum(m[4])*1:0),h:1}}],
 [N+Q+'분'+'(?:'+Q+MI+Q+'초|'+Q+'(반)(?![가-힣]))?(?! ?(?:뒤|전|후|의|석|홍|노|리|류|위기|명|쯤에 ?보|기))',m=>{const h=lxNum(m[1]);if(h==null||one(m[1])||h%1&&!/\d/.test(m[1]))return null;return{k:'U',s:Math.round(h*60)+(m[3]?30:m[2]?lxNum(m[2])*1:0)}}],
 [N+Q+'초(?![가-힣])|'+N+Q+'초(?=씩|동안|간|버|했|만|짜|정|도|를|로|나|이)',m=>{const w=m[1]||m[2],h=lxNum(w);return h==null||one(w)?null:{k:'U',s:h}}],['반 ?시간',()=>({k:'U',s:1800})],
 /* 거리 · 무게 */
 [N+Q+'(km|㎞|킬로 ?미터|키로 ?미터|킬로|키로|k(?![a-z])|케이(?![가-힣]))(?!g|그램|칼|바이트|파)(?:를|을)?(?! ?/ ?h)',(m,p)=>{const h=lxNum(m[1]);if(h==null||one(m[1])&&/킬로|키로/.test(m[2])&&m[1]==='이')return null;return{k:/^(킬로|키로|k)$/i.test(m[2])?'KL':'KM',v:h}}],
 [N+Q+'(?:kg|㎏|킬로 ?그램|키로 ?그램)',m=>{const h=lxNum(m[1]);return h==null?null:{k:'KG',v:h}}],
 [N+Q+'(?:미터|m(?![a-z가-힣]))',m=>{const h=lxNum(m[1]);return h==null?null:{k:'MM',v:h}}],[N+Q+'바퀴',m=>{const h=lxNum(m[1]);return h==null?null:{k:'LP',v:h}}],
 ['(?:고도|오른 ?높이|누적 ?고도|상승 ?고도)(?:는|은|가)?'+Q+'('+LXDG+')'+Q+'(?:m|미터)?',m=>({k:'EL',v:lxNum(m[1])})],
 [ND+Q+'(?:보(?!고|험|기|내|다|통|증|드|강|낸|러|면|여|관|건|조|상|답|충|냈|호|안|수|이)|걸음(?! ?수)|steps?)',m=>{const h=lxNum(m[1]);return h==null||h<100?null:{k:'ST',v:h}}],['만 ?보(?!기)',()=>({k:'ST',v:10000})],
 /* 심박 · 케이던스 · 페이스 */
 ['(?:평균 ?)?(?:심박수|심박|심장 ?박동|맥박|hr)(?:은|는|이|가|:|도)?'+Q+'(\\d{2,3})(?!\\d)(?:'+Q+'bpm)?|(\\d{2,3})'+Q+'bpm',m=>{const v=+(m[1]||m[2]);return v>=30&&v<=240?{k:'HR',v}:null}],
 ['(?:케이던스|cadence)(?:은|는|이|가|:)?'+Q+'(\\d{2,3})(?!\\d)(?:'+Q+'spm)?|(\\d{2,3})'+Q+'spm',m=>({k:'CD',v:+(m[1]||m[2])})],
 ['페이스(?:은|는|이|가|를|:)?'+Q+'(?:(\\d{1,2})'+Q+'(?:분|[:\'])'+Q+'(?:(\\d{1,2})'+Q+'(?:초|")?)?|(\\d)(\\d{2})(?!\\d))',m=>({k:'PC',v:m[1]?+m[1]+(+m[2]||0)/60:+m[3]+ +m[4]/60})],
 ['(?:(\\d{1,2})'+Q+'(?:분|[:\'])'+Q+'(?:(\\d{1,2})'+Q+'(?:초|")?)?|(\\d)(\\d{2}))'+Q+'페이스',m=>({k:'PC',v:m[1]?+m[1]+(+m[2]||0)/60:+m[3]+ +m[4]/60})],
 ['(?:1'+Q+'(?:km|킬로|키로)에|킬로당|키로당)'+Q+'(\\d{1,2})'+Q+'분(?:'+Q+'(\\d{1,2})'+Q+'초)?(?:'+Q+'페이스)?|1'+Q+'(?:km|킬로|키로)'+Q+'(\\d{1,2})'+Q+'분(?:'+Q+'(\\d{1,2})'+Q+'초)?'+Q+'(?:페이스|로(?=\\s)|으로)',m=>({k:'PC',v:+(m[1]||m[3])+(+(m[2]||m[4])||0)/60})],
 /* 세트 · 횟수 */
 ['(\\d{1,3}(?:\\.\\d+)?)'+Q+'(?:kg|㎏|킬로|키로)?'+Q+'[x×*]'+Q+'(\\d{1,3})(?:'+Q+'(?:회|개|번))?(?:'+Q+'[x×*]'+Q+'(\\d{1,2})(?:'+Q+'(?:세트|셋트|셋|set))?)?(?!\\d)',m=>({k:'XP',v:[+m[1],+m[2],m[3]?+m[3]:null]})],
 [N+Q+'(?:세트|셋트|셋(?![가-힣])|sets?)',m=>{const h=lxNum(m[1]);return h==null||m[1]==='이'||h>40?null:{k:'SE',v:h}}],
 [N+Q+'(회(?!의|식|사|원|장|계|복|전|비|차|화|포)|개(?!월|강|학|봉|인|통|업|막|편|발|선|념|성|명)|렙|reps?)(씩)?',m=>{const h=lxNum(m[1]);return h==null||one(m[1])&&m[1]==='이'?null:{k:'RE',v:h,ea:m[3]?1:0}}],
 [N+Q+'번(?!호|역|째|화|개|들|거|갈)(씩)?',(m)=>{const h=lxNum(m[1]);return h==null||one(m[1])?null:{k:'CN',v:h,ea:m[2]?1:0}}],
 /* 되풀이 */
 ['매일 ?매일|매일|날마다|하루도 ?빠짐없이',()=>({k:'W',days:[]})],['평일(?: ?마다| ?매일)?|주중(?: ?마다)?',()=>({k:'W',days:[1,2,3,4,5]})],['(?:매주 ?)?주말 ?마다|매주 ?주말',()=>({k:'W',days:[6,0]})],
 ['매주 ?((?:[월화수목금토일](?:요일|욜)?(?:[\\s,·/]|이랑|랑|하고|과|와)*)+)(?:마다)?',m=>{const D=lxDays(m[1]);return D.length?{k:'W',days:D,wk:1}:null}],
 ['((?:[월화수목금토일](?:요일|욜)(?:[\\s,·/]|이랑|랑|하고|과|와)*)+) ?마다',m=>{const D=lxDays(m[1]);return D.length?{k:'W',days:D,wk:1}:null}],
 ['([월화수목금토일]{2,6})(?:요일)?(?:마다)?(?=[\\s에은는]|$|\\d)',(m,p)=>{const s=m[1];if(/[가-힣]/.test(p)||/^(?:일월|금일|수일|일일|토일|월일|화일|목금일|일수|일금|금월|수금|수화|목수|일목|일토)$/.test(s)||new Set(s).size!==s.length)return null;const o=[...s].map(c=>(LXWD.indexOf(c)+6)%7);if(o.some((v,i)=>i&&v<=o[i-1]))return null;return{k:'W',days:lxDays(s),wk:1}}],
 ['격주(?:로|마다)?',()=>({k:'W',days:[],rep:'w2'})],['(?:매달|매월)(?: ?(\\d{1,2}) ?일)?',m=>({k:'W',days:[],rep:'m',dy:m[1]?+m[1]:null})],['(?:매년|해마다)',()=>({k:'W',days:[],rep:'y'})],
 /* 기간 */
 ['이번 ?주(?!말|식)|요번 ?주(?!말)|금주',()=>per({w:0})],['지난 ?주(?!말|식)|저번 ?주(?!말|식)',()=>per({w:-1})],['지지난 ?주|저저번 ?주',()=>per({w:-2})],['다음 ?주(?!말|식)|담 ?주(?!말)|차주',()=>per({w:1})],['다다음 ?주',()=>per({w:2})],
 ['이번 ?달|요번 ?달|이달',()=>per({mo:0})],['지난 ?달|저번 ?달|전달(?!하|해)',()=>per({mo:-1})],['지지난 ?달|저저번 ?달',()=>per({mo:-2})],['다음 ?달|담 ?달',()=>per({mo:1})],['올해|금년',()=>per({y:0})],['작년|지난 ?해',()=>per({y:-1})],['내년',()=>per({y:1})],
 ['(?:(작년|올해|내년) ?)?(\\d{1,2}) ?월(?! ?\\d)(?: ?달)?(?:에)?',m=>{const mo=+m[2];if(mo<1||mo>12)return null;const T=+TODAY.slice(0,4),y=m[1]==='작년'?T-1:m[1]==='내년'?T+1:m[1]?T:null;return per({m:mo,y0:y})}],
 ['(?:최근|지난) ?(일주일|한 ?달|열흘|보름|'+N+' ?(일|주|달|개월|년))(?: ?(?:간|동안))?',m=>{const k=m[1].replace(/\s/g,'');if(DU[k])return per({n:DU[k]});const h=lxNum(m[2]);return h==null?null:per({n:Math.min(3660,Math.round(nd(h,m[3])))})}],
 ['(일주일|한 ?달|열흘|보름|하루|이틀|사흘|나흘)'+Q+'(?:간|동안|치)',m=>per({n:DU[m[1].replace(/\s/g,'')]})],[N+Q+'(일|주|달|개월|년)'+Q+'(?:간|동안)',m=>{const h=lxNum(m[1]);return h==null?null:per({n:Math.min(3660,Math.round(nd(h,m[2])))})}],
 ['지금까지|여태 ?까지|여태껏|여태|그동안|전체 ?기간|처음부터(?: ?지금까지)?',()=>per({all:1})],['요즘|요새|요 ?며칠|근래|최근',()=>per({r:1})]];
 LXX.forEach(x=>R.push([x[0],m=>({k:x[1]==='g'?'G':['bw','waist','rhr'].includes(x[1])?'BD':'X',x:x[1]==='g'?null:x[1],t:x[2]||0,tm:/이지/.test(m[0])?'easy':/롱/.test(m[0])?'long':/템포/.test(m[0])?'tempo':/인터벌/.test(m[0])?'int':''})]));
 LXM.forEach(x=>R.push([x[0],m=>({k:'MT',x:x[1],z:x[1]==='z'?lxNum(m[0].replace(/[^1-5일이삼사오]/g,'')):null})]));
 LXF.forEach(x=>R.push([x[0],()=>({k:'FL',v:x[1]})]));
 R.push([LXDG+'(?!\\d)',(m,p)=>/[\d.]/.test(p)?null:{k:'N',v:lxNum(m[0])}]);
 LXRS=R.map(r=>({re:new RegExp(r[0],'iy'),f:r[1]}));return LXRS}
const lxDays=s=>[...new Set([...s.replace(/요일|욜/g,'')].map(c=>LXWD.indexOf(c)).filter(i=>i>=0))];
/* n달 뒤 · 전: 말일을 넘지 않게 */
function lxMon(n){const t=pd(TODAY),x=new Date(t.getFullYear(),t.getMonth()+n,1),L=new Date(x.getFullYear(),x.getMonth()+1,0).getDate(),v=ymd(new Date(x.getFullYear(),x.getMonth(),Math.min(L,t.getDate())));return{k:v<TODAY?'DP':v>TODAY?'DF':'D0',d:v}}
/* 한글이 두 가지로 저장될 수 있어 하나로 모으고, 이어진 빈칸은 하나로 */
const lxNorm=s=>String(s||'').normalize('NFC').replace(/[\u200b-\u200d\ufe0f]/g,'').replace(/[“”]/g,'"').replace(/[‘’]/g,"'").replace(/[〜～∼]/g,'~').replace(/\s+/g,' ').trim().slice(0,120);
/* 내가 만든 종목 이름도 종목 말이다 */
function lxOwn(){const o=[];if(typeof S!=='undefined'&&S&&Array.isArray(S.tp))S.tp.forEach(p=>{if(p&&!p.k&&p.n&&p.n.trim().length>1)o.push([p.n.trim().toLowerCase(),p.id])});return o}
function lex(raw){const s=lxNorm(raw),R=lxRules(),T=[],own=lxOwn(),lo=s.toLowerCase();let i=0;while(i<s.length){let best=null,bl=0;const p=i?s[i-1]:'';
  if(s[i]!==' '){for(const o of own)if(lo.startsWith(o[0],i)&&o[0].length>bl){best={k:'X',id:o[1],x:null};bl=o[0].length}
   for(const r of R){r.re.lastIndex=i;const m=r.re.exec(s);if(!m||m[0].length<=bl)continue;const L=m[0].replace(/\s+$/,'').length;if(L<=bl)continue;const v=r.f(m,p);if(v){best=v;bl=L}}}
  if(best){best.a=i;best.b=i+bl;T.push(best);i+=bl}else{const c=s[i];T.push({k:'c',c,a:i,b:i+1});i++}}
 return{s,T}}
