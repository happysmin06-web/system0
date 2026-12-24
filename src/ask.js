/* ───── 한 줄 알아듣기(11.4) ─────
   lex.js가 쪼갠 토막을 보고 무엇을 하려는 말인지 고른다. 인공지능 없이 규칙으로만 한다: 숫자 · 날짜는 규칙이 더 정확하고, 틀려도 남기기 전에 눈으로 볼 수 있다.
   돌려주는 것: {i: 갈래, …}. 적는 말(log · event · todo · routine · goal · done)은 채울 칸을, 묻는 말(q_…)은 무엇을 · 언제 것을 셀지를 담는다 */
const AKQ=/[?？]|몇|며칠|왤[케캐]|디데이|d-?day|비는|빈 ?시간|비어|뭐|무엇|뭘|뭔|무슨|언제|어때|어땠|얼마|어느|어디|왜|이유|누구|알려|보여|비교|정리|요약|했지$|했나|했냐|했니|했더라|더라$|있나|있지$|있냐|될까|되나|도 ?돼$|할까|일까(?!지)|을까|쉴까|인가|는지|나요|까요|가요$|맞아$|거야$|냐$|니$|쉬었지|했을까|남았|쉬었|연속|비었|브리핑|돌아보|잘 ?자/i,AKW=/총 |총합|합계|합치|합쳐|평균|최고|최대|가장|제일|젤 /;
const AKH=[['머리|목|어깨|팔꿈치|팔|손목|손|가슴|등|허리|배|골반|고관절|엉덩이|허벅지|무릎|종아리|정강이|발목|발바닥|아킬레스|발|다리|햄스트링|옆구리']];
const akPain=s=>new RegExp('(?:'+AKH[0][0]+')[가-힣]{0,3} ?(?:너무|좀|계속|많이|살짝|답답하고)? ?(?:아프|아파|아픈|시큰|쑤|저리|저려|통증|삐었|삔|부었|결려|결리|뻐근|답답|찌릿)').test(s)||/어지러|어지럽|숨이 ?안|통증|쥐 ?(?:났|나|남)|다쳤|부상|기절|쓰러/.test(s);
/* '내일 일정'처럼 날짜와 '일정'뿐인 말: 넣으라는 것이 아니라 보여 달라는 것 */
const akBare=(s,T)=>!T.filter(t=>t.k==='c').map(t=>t.c).join('').replace(/일정|스케줄|할 ?일|계획|\s|의|에/g,'');
/* 갈래를 고르는 순서: 앞의 것이 이긴다 */
function akIntent(s,T,F){const h=re=>re.test(s),t=F,Q=h(AKQ)||h(AKW)&&!(t.val&&(t.x||t.bd||t.run));
 if(h(/자살|자해|죽고 ?싶|살기 ?싫/))return 'sos';
 if(akPain(s)&&!t.val)return 'pain';
 if(h(/^(?:취소|되돌|실수|언두)/)||h(/(?:방금|아까|마지막|바로 ?전).*(?:취소|지워|지우|삭제|되돌)/)||h(/잘못 ?(?:적|넣|입력|썼)/))return 'undo';
 if((t.met||t.tm||akTerm(s))&&h(/뭐(?:야|지|임|예요|에요|냐|니|였)|뭔|무슨 ?(?:뜻|말)|뜻이|뜻$|설명|의미/)&&!h(/몇|최고|평균|제일|가장/))return 'q_term';
 if((t.met||akTerm(s))&&!t.val&&h(/뭐가 ?좋|얼마가 ?좋|몇이 ?좋|적당|정상|권장|알맞/))return 'q_term';
 if((t.dist!=null&&t.sec!=null||t.pace!=null&&(t.dist!=null||t.sec!=null)||(t.kg!=null||t.kilo!=null||t.nums.length&&t.met==='e1rm')&&t.rep!=null)&&(h(/얼마|몇|걸려|걸릴|페이스 ?(?:가|는)?$/)||t.met==='e1rm'&&h(/면/))&&h(/면|으로|로 |에 /))return 'q_calc';
 if(h(/언제쯤|수 있을까|수 있을|늘까|예상|예측|앞으로 ?얼마|몇 살까지/))return 'q_future';
 if(h(/날씨|추워|춥|더워|덥|비 ?(?:와|오|올)|눈 ?(?:와|오|올|내)|몇 ?도|기온|우산|미세먼지/)&&!t.x&&!h(/켜|끄|꺼/))return 'q_wx';
 if(h(/나올까|가능할까|깰 ?수|깰까|이룰/)&&(t.x||t.met||t.g||t.run||h(/기록/)))return 'q_future';
 if(h(/^(?:안녕|하이|헬로|ㅎㅇ|고마|감사|땡큐|수고|잘 ?자|굿|좋은 ?(?:아침|밤)|반가|반갑)/))return 'hi';
 if(h(/도와|도움|뭐 ?할 ?수 ?있|할 ?수 ?있는|(?:뭘|뭐|무엇|뭐뭐) ?(?:를 ?)?(?:물어|시킬|할 ?줄)|어떻게 ?(?:써|쓰|사용)|사용법|쓰는 ?법/)&&!t.date)return 'help';
 if(h(/시작(?!일|하기)|헬스장 ?(?:도착|왔)|하러 ?왔/)&&!Q&&!t.date&&!t.wk&&(t.x||t.g||h(/^(?:지금|이제)? ?시작|헬스장/)))return 'start';
 const nav=akNav(s);if(nav&&(h(/설정|백업|배경|테마|열어|열기|켜|꺼|끄|바꾸|바꿀|고치|고칠|추가하고|가기|이동|저장|화면|통계/)))return 'nav';
 if(h(/^다음 ?(?:일정|약속|스케줄)(?:은|이|는)?(?: ?(?:뭐|뭔|언제|몇).*)?[?]*$/))return 'q_next';
 if(t.date&&h(/정리|요약|브리핑|돌아보/)&&!t.at&&!t.wr)return 'q_day';
 if(t.date&&!t.at&&!t.wr&&h(/^[^ ]+(?: ?[^ ]+)? ?(?:일정|스케줄|할 ?일|계획)$/)&&akBare(s,T))return 'q_day';
 /* 되풀이는 묻는 말이 아니면 루틴 */
 if(t.wk&&!Q&&!t.val)return 'routine';
 const future=t.date&&(t.date.k==='DF'),past=t.date&&(t.date.k==='DP');
 if(!Q&&h(/못 ?(?:했|뛰|갔|하겠)|안 ?(?:했어|뛰었|갔어|했다)/)&&!t.at)return 'rest';
 if(!Q||t.wr){
  if(h(/목표/)&&t.date&&!past)return 'goal';
  const dn=akDone(s);if(dn&&!t.val)return 'done';
  if(t.val&&(t.x||t.bd||t.run)&&!future&&!t.at)return 'log';
  if((t.x||t.g||t.run)&&!t.date&&!t.at&&h(/기록|남기|남겨|적을|적기|적어/)&&!h(/일정|할 ?일|최고|보여|알려/))return 'log';
  if((t.x||t.run)&&past&&!t.val&&!t.at)return 'log';
  if(h(/오늘.*(?:기록|남기|남겨)/)&&t.g)return 'log';
  const du=h(/까지|안에|안으로/)&&!(h(/부터|에서/)&&(t.date2||t.at2))&&(t.date||t.per||h(/일주일|월말|이번 ?주|오늘|내일/)),td=h(/할 ?일|해야|[가-힣]야 ?(?:해|돼|됨|함|지|하는|되는|한다|된다)|잊지|까먹|챙기|챙겨|잊으면/);
  if(du)return 'todo';if(td&&!t.at&&!/병원|치과|약속|가야/.test(s))return 'todo';
  if(t.at||t.date||t.per&&t.per.w>=0&&false)return h(/(?:사기|내기|보내기|하기|반납|제출|들르기|전화하기|찾기|신청하기|접수)$/)&&!t.at?'todo':!t.at&&h(/좋다|좋아|싫|피곤|행복|슬프|짜증|졸리|배고|심심|별로|망했|재밌|재미있|기분/)?'none':'event';
  if(h(/[가-힣]기$/)&&!t.x&&s.length>3&&!h(/얘기$|이야기$|보기$|되돌리기$/))return 'todo';
  if(td)return 'todo';
  if(h(/일정.*(?:추가|넣|잡)|(?:추가|넣|잡).*일정/))return 'event';
  if(t.x&&!t.val&&s.replace(/\s/g,'').length<=t.xl+2)return 'follow'}
 if(h(/목표/)&&!t.date&&!t.wr&&akFind(s.replace(/목표/g,''),T))return 'q_goal';
 if(!Q&&!t.per&&!t.x&&!t.met&&!t.g)return 'none';
 if(t.per&&t.per2)return 'q_cmp';
 /* 묻는 말 */
 if(h(/연속|몇 ?주째|며칠째|몇 ?일째|이어지고/)&&!h(/쉬|쉰/))return 'q_streak';
 if(h(/비어|비는|빈 ?시간|시간 ?(?:있|되|돼|남|비)|한가/)&&!h(/운동 ?시간/))return 'q_free';
 if(h(/(?:지금|이제).*(?:뭐|뭘|몇 ?시|무슨|할 ?시간)|^다음(?: ?일정)?(?:은|이|는)? ?(?:뭐|뭔|일정)|^몇 ?시야/)&&!t.date)return 'q_now';
 if(h(/쉬어도|쉴까|쉬는 ?게|(?:뛰어|해|달려)도 ?(?:돼|될|괜|되)|무슨 ?운동|운동 ?뭐|뭐 ?해야|(?:운동|오늘).*(?:뭐 ?하지|할까)/))return 'q_should';
 if(h(/왜|왤[케캐]|이유|원인|때문/)&&(t.x||t.g||t.met||t.fl||t.run||h(/힘들|느렸|빨랐|숨|안 ?늘|높|낮|무거|지치|피곤/)))return 'q_why';
 if(h(/보다|비교|대비|나아졌|달라졌/)&&!h(/실력/)&&(t.per||t.date||h(/지난번|저번|전보다|예전/)))return 'q_cmp';
 if(h(/늘고|늘었|늘어|좋아졌|좋아지|나아졌|나아지|빨라지|빨라졌|낮아지|낮아졌|높아지|향상|발전|실력/)&&(t.x||t.met||t.g||h(/나|요즘|체력|실력|숨/)))return 'q_trend';
 if(h(/목표/)&&!h(/며칠|언제|남았/))return 'q_goal';
 if(h(/할 ?일|할 ?거/)&&h(/뭐|남|몇|있/))return 'q_day';
 if(h(/언제|몇 ?시|며칠|몇 ?일|남았|디데이/)&&!t.x&&!t.g&&!t.run&&!h(/쉬었|쉰|운동|뛰|뛴|달린|마지막/)){const e=akFind(s,T);if(e||h(/언제|몇 ?시|남았/)&&!h(/최고|가장|제일|젤|빨랐|멀리|오래/))return 'q_when'}
 if(h(/가장|제일|젤|최고|최대|최장|신기록|베스트|역대|맥스/)&&(t.x||t.met||t.g||t.run||h(/기록|멀리|빨|오래|많이|무거|무게|날/)))return 'q_best';
 if(h(/평균|보통|대체로|평소/)&&(t.x||t.met||t.g||t.run||h(/킬로|키로|분|시간/)))return 'q_avg';
 if(h(/마지막|지난번|저번에|저번 ?[가-힣]|최근에|최근 ?기록|최근 ?[가-힣]+ ?(?:기록|보여|알려)|언제 ?(?:했|뛰|갔|운동)|며칠 ?(?:쉬|쉰)|쉬었|쉬고 ?있|쉰 ?지/)&&!(t.per&&(t.per.n||t.per.w!=null||t.per.mo!=null)))return 'q_last';
 const hx=t.x||t.g||t.met||t.run||h(/몇 ?(?:킬로|키로|km)/i);if(hx&&h(/몇 ?(?:번|일|회|차례)|며칠|얼마나 ?자주|몇번/))return 'q_count';
 if(hx&&h(/총|합계|합치|합쳐|합치면|전부|다 ?합|모두|누적|얼마나|몇 ?(?:킬로|키로|km|분|시간|미터|세트|개|회)|거리|시간|볼륨|횟수/i)&&!h(/최근 ?러닝 ?기록/))return t.met==='reps'&&t.g?'q_count':'q_sum';
 if(h(/일정|스케줄|약속|계획|할 ?일|할 ?거|뭐 ?(?:있|하|했)|뭐뭐|뭐 ?남/)&&(t.date||t.per||h(/할 ?일|남|일정/)))return 'q_day';
 if(h(/어때|어땠|정리|요약|돌아보|브리핑|잘하고|잘 ?하고/)&&!t.date)return t.x&&h(/지난번|저번/)?'q_last':'q_brief';
 if(hx&&h(/기록|보여|알려/))return 'q_last';
 if((t.per||t.x)&&s.replace(/\s|그럼|그러면|은|는|도|요|[?]/g,'').length<=((t.per&&t.per.b-t.per.a)||0)+(t.xl||0)+1)return 'follow';
 if(t.date&&h(/있|뭐|했/))return 'q_day';
 return 'none'}
/* 용어: 수업의 용어 사전에 있는 말 */
const AKT=[['존 ?(?:\\d|[일이삼사오투쓰리])|존투|존쓰리|심박 ?존','z'],['이지 ?런','easy'],['롱 ?런|lsd','long'],['템포 ?런','tempo'],['인터벌','int'],['80 ?[/:대] ?20|쉬운 ?강도|강도 ?나눔','mix'],['추정 ?1 ?rm|1 ?rm|원 ?알 ?엠|최대 ?무게','e1rm'],['심박 ?당 ?거리','eff'],['케이던스','cad'],['보폭','stride'],['페이스','pace'],['볼륨','vol'],['안정시 ?심박|안정 ?심박','rhr'],['양 ?늘리기|마일리지','load'],['체감','rpe'],['vo2|최대 ?산소','vo2'],['젖산|역치','thr'],['디로드','dl'],['테이퍼링','taper'],['워밍업|쿨다운','warm'],['가속주|스트라이드','strd'],['신스플린트','shin'],['러너스 ?니','knee'],['글리코겐','gly']];
const akTerm=s=>{for(const x of AKT)if(new RegExp(x[0],'i').test(s))return x[1];return ''};
/* 화면 이름 → 여는 법 */
const AKN=[[/백업|내보내/,'exp'],[/배경|테마|우주|오로라/,'bg'],[/날씨/,'wx'],[/루틴/,'frame'],[/종목.*(?:추가|담|만들)|(?:추가|담|만들).*종목/,'cat'],[/통계/,'ws'],[/달력|캘린더/,'cal'],[/이름|생일/,'me'],[/설정/,'set'],[/수업/,'lsn'],[/심박 ?(?:설정|구간|존)|최대 ?심박 ?(?:설정|바꾸)/,'cs'],[/화면|페이지/,'tp']];
function akNav(s){for(const x of AKN)if(x[0].test(s))return x[1];return ''}
/* 끝난 할 일: 말 속에 아직 안 한 할 일의 이름이 들어 있고 '했다'는 말이면 */
const akKey=t=>String(t||'').replace(/[^가-힣a-z0-9]/gi,'').toLowerCase(),akSim=(a,b)=>{a=akKey(a);b=akKey(b);if(!a||!b)return 0;if(a===b)return 1;if(a.length>1&&b.includes(a)||b.length>1&&a.includes(b))return .5+.5*Math.min(a.length,b.length)/Math.max(a.length,b.length);const g=x=>new Set([...x].slice(0,-1).map((c,i)=>x.slice(i,i+2))),A=g(a),B=g(b);let n=0;A.forEach(x=>{if(B.has(x))n++});return 2*n/(A.size+B.size||1)};
function akDone(s){const m=/^(.*?)(?: ?(?:이미|다|방금|드디어))? ?(?:했어요?|했다|했음|했지|끝냈어요?|끝냈다|끝났어|끝|완료(?:했어|함)?|마쳤어|처리했어|해결했어|샀어요?|샀다|냈어요?|냈다|보냈어요?|썼다|썼어|받았어|찾았어|갔다 ?왔어|다녀왔어|예약했어)[.!~ㅋㅎ ]*$/.exec(s);if(!m||!m[1].trim())return null;let b=null,bs=0;(S&&S.ck||[]).filter(x=>!x.done).forEach(x=>{const v=akSim(m[1],x.t);if(v>bs){bs=v;b=x}});return bs>=.34?b:null}
/* 말 속에 나온 일정 · 목표 · 할 일 이름 찾기 */
function akFind(s,T){const R=[],k=akKey(s.replace(/언제|며칠|남았|몇 ?시|예약|시험|이었지|였지|이지|이야|야|까지|다음|내 /g,' '));const add=(t,o)=>{const v=akKey(t);if(!v)return;let sc=0;for(const w of String(t).split(/\s+/)){const q=akKey(w);if(q.length>1&&k.includes(q))sc=Math.max(sc,q.length/v.length+.4)}if(k.includes(v)||v.includes(k)&&k.length>1)sc=Math.max(sc,1);if(sc>.5)R.push(Object.assign({sc,t},o))};
 if(S){for(const id in S.ev)add(S.ev[id].t,{ev:id});(S.ck||[]).filter(x=>!x.done).forEach(x=>add(x.t,{ck:x.id}));if(/생일/.test(s)&&/내|나/.test(s)&&S.prof&&isDate(S.prof.bd))R.push({sc:2,t:'내 생일',bd:1})}
 return R.sort((a,b)=>b.sc-a.sc)[0]||null}

/* 토막에서 값 모으기 */
function akFill(s,T){const F={},g=k=>T.filter(t=>t.k===k);const D=T.filter(t=>['D0','DP','DF','DW'].includes(t.k)),X=T.find(t=>t.k==='X'),B=T.find(t=>t.k==='BD'),P=T.find(t=>t.k==='P'),W=T.filter(t=>t.k==='W'),TM=T.filter(t=>t.k==='T'),M=T.find(t=>t.k==='MT');
 F.date=D[0]||null;F.date2=D[1]||null;F.D=D;F.x=X?X.x||'own':'';F.xid=X&&X.id;F.tr=T.some(t=>t.k==='X'&&t.t);F.tm=X&&X.tm||'';F.xl=X?X.b-X.a:0;F.g=T.some(t=>t.k==='G');F.gt=(T.find(t=>t.k==='G')||{}).a;F.bd=B?B.x:'';F.per=P||null;F.per2=T.filter(t=>t.k==='P')[1]||null;F.wk=W[0]||null;F.W=W;F.at=TM[0]||null;F.at2=TM[1]||null;F.met=M?M.x:'';F.mz=M?M.z:null;
 if(!F.at){const c=T.find(t=>t.k==='C');if(c&&!X&&!B&&c.a1<=24)F.at={k:'T',m:c.a1*60+c.a2,amb:c.a1<=12&&c.a1>0,dp:'',a:c.a,b:c.b}}
 F.run=!X&&!B&&(/뛰었|뛴|뛰고|뛰|뜀|달렸|달린|달려|달리|러닝|완주|페이스|바퀴 ?(?:돌|뛰|달)/.test(s)||T.some(t=>t.k==='PC')||T.some(t=>t.k==='KM'||t.k==='KL')&&T.some(t=>t.k==='HR'||t.k==='CD'||t.k==='C'));
 const k1=g('KM')[0],kl=g('KL'),mm=g('MM')[0],u=g('U'),c=T.find(t=>t.k==='C'),n=g('N');F.kilo=kl[0]?kl[0].v:null;F.kg=g('KG')[0]?g('KG')[0].v:null;F.dist=k1?k1.v:kl[0]?kl[0].v:mm?mm.v/1000:null;F.m=mm?mm.v:null;F.sec=u.length?u.reduce((a,x)=>a+x.s,0):c&&(X||F.run)?c.a1*60+c.a2:null;F.pace=g('PC')[0]?g('PC')[0].v:null;F.hr=g('HR')[0]?g('HR')[0].v:null;F.cad=g('CD')[0]?g('CD')[0].v:null;F.rep=g('RE')[0]?g('RE')[0].v:null;F.fl=g('FL')[0]?g('FL')[0].v:null;F.lap=g('LP')[0]?g('LP')[0].v:null;F.st=g('ST')[0]?g('ST')[0].v:null;F.elev=g('EL')[0]?g('EL')[0].v:null;F.nums=n.map(x=>x.v);
 if(!X&&!B&&!F.run&&(F.st!=null||/걸었|걸어 ?(?:갔|왔|다녔)/.test(s)&&(F.dist!=null||F.sec!=null)))F.x='walk';
 F.val=F.dist!=null||F.sec!=null||F.kg!=null||F.rep!=null||g('XP').length>0||g('SE').length>0||g('CN').length>0&&!/몇/.test(s)||F.lap!=null||F.st!=null||(X||B)&&(n.length>0||!!c)||F.hr!=null&&!!X;
 F.wr=/(?:추가|등록|넣어|적어|기록해|남겨|잡아|저장해)(?:줘|주세요|둬|놔|)|할 ?일에|일정에|루틴으로|목표로/.test(s)&&!/보여|알려/.test(s);return F}

/* 적는 말: 세트 읽기. 무게 → 횟수 → 세트 차례로 온다고 보고, 이미 아는 갈래(근력 · 맨몸 · 버티기)에 맞춘다 */
function akSets(T,md){const o=[],A=T.filter(t=>['XP','KG','KL','RE','CN','SE','N','U','C'].includes(t.k));let kg=null,rs=[],pend=[];const flush=n=>{if(rs.length){const R=n>1&&rs.length===1?Array(Math.min(30,n)).fill(rs[0]):rs;R.forEach(r=>o.push(md==='kr'?{kg,r}:md==='r'?{r}:{sec:r}))}rs=[]};
 for(let i=0;i<A.length;i++){const t=A[i];
  if(md==='s'){if(t.k==='U')rs.push(t.s);else if(t.k==='C')rs.push(t.a1*60+t.a2);else if(t.k==='SE'||t.k==='CN'){if(rs.length===1){const s0=rs[0];rs=Array(Math.min(30,t.v)).fill(s0)}}else if(t.k==='N'&&!A.some(x=>x.k==='U'))rs.push(t.v);continue}
  if(t.k==='XP'){flush(1);if(md==='kr'){kg=t.v[0];rs=[t.v[1]];flush(t.v[2]||1)}else{rs=[t.v[0]];flush(t.v[1])}continue}
  if(t.k==='KG'||t.k==='KL'){if(md==='kr'){flush(1);kg=t.v}continue}
  if(t.k==='SE'){flush(t.v);continue}
  if(t.k==='RE'||t.k==='CN'){if(t.k==='CN'&&rs.length&&A[i-1].k==='RE'){flush(t.v);continue}rs.push(t.v);continue}
  if(t.k==='N'){if(md==='kr'&&kg==null){kg=t.v;continue}rs.push(t.v)}}
 /* 단위 없이 '60 10 3': 무게 · 횟수 · 세트. '30 10 10 8'처럼 넷 이상이거나 마지막이 앞과 비슷하면 횟수를 늘어놓은 것 */
 if(md==='kr'&&A.every(t=>['N','KG','KL'].includes(t.k))&&rs.length===2&&rs[1]<=6&&(rs[0]>=rs[1]*1.6||rs[0]===rs[1]&&rs[0]<=5)){rs=[rs[0]].concat();const n=A[A.length-1].v;flush(n)}else flush(1);
 return o.filter(x=>md==='s'?x.sec>0:x.r>0&&x.r===Math.round(x.r))}
/* 종목 찾기: 담아 둔 종목 → 없으면 담기 목록에서 */
function akTp(F){if(F.xid)return S.tp.find(p=>p.id===F.xid)||null;const k=F.bd||(F.x&&F.x!=='own'?F.x:'')||(F.run?'run':'');if(!k)return null;return S.tp.find(p=>p.k===k)||(catItem(k)?Object.assign({nw:k},catItem(k)):null)}
/* 날짜를 하나로: 적는 말의 갈래에 맞춰 지난 쪽 · 다가오는 쪽을 고른다 */
const akD=(t,past)=>!t?null:t.d&&!(t.k==='DW'&&t.we)?t.d:past?t.dp||t.df:t.df||t.dp;
function akLog(s,T,F){const p=akTp(F),d=akD(F.date,true)||TODAY,o={i:'log',p,d:d>TODAY?TODAY:d,v:{},fl:F.fl};if(!p)return o;const md=smode(p),v=o.v,N=F.nums.slice();
 if(md){const A=akSets(T,md);if(A.length){o.s=A;Object.assign(v,setsV(md,A)||{})}return o}
 if(isBody(p)){const k=p.m[0],x=F.kg!=null?F.kg:F.kilo!=null?F.kilo:k==='rhr'&&F.hr!=null?F.hr:N[0];if(x!=null)v[k]=x;return o}
 const has=k=>p.m.includes(k);if(F.lap!=null&&F.dist==null)F.dist=Math.round(F.lap*40)/100;
 if(has('km')){if(F.dist!=null)v.km=Math.round(F.dist*1000)/1000;else if(N.length&&N[0]<100){v.km=N.shift()}}
 if(has('m')){if(F.m!=null)v.m=F.m;else if(F.dist!=null)v.m=Math.round(F.dist*1000);else if(N.length)v.m=N.shift()}
 if(has('min')){if(F.sec!=null)v.min=F.sec/60;else if(F.pace!=null&&v.km)v.min=Math.round(F.pace*v.km*60)/60;else if(N.length&&N[0]<600)v.min=N.shift()}
 if(has('hr')){if(F.hr!=null)v.hr=F.hr;else if(N.length&&N[0]>=80&&N[0]<=230)v.hr=N.shift()}
 if(has('cad')){if(F.cad!=null)v.cad=F.cad;else if(N.length&&N[0]>=120&&N[0]<=230)v.cad=N.shift()}
 if(has('steps')&&F.st!=null)v.steps=F.st;if(has('elev')&&F.elev!=null)v.elev=F.elev;if(has('cnt')){const c=T.find(t=>t.k==='RE'||t.k==='CN');if(c)v.cnt=c.v}
 if(isRun(p))o.t=F.tr?'t':/야외|밖에서|공원|한강|트랙|운동장|둘레길/.test(s)?'o':null;return o}

/* 제목 뽑기: 날짜 · 시각 · 시키는 말 · 붙은 조사를 걷어 내고 남은 것 */
const AKP='(?:에|부터|까지|에서|은|는|이|가|도|쯤|정도|경|엔|에는|이랑|랑|하고|과|와|의|날|로|으로)?';
function akTitle(s,T,o){let r='';T.forEach(t=>{if(t.k==='c'){r+=t.c;return}const drop=['D0','DP','DF','DW','T','W'].includes(t.k)||t.k==='P'&&(t.w!=null||t.mo!=null||t.y!=null||t.n!=null||t.m!=null)||t.k==='C'&&o.at;r+=drop?'\u0001':s.slice(t.a,t.b)});
 r=r.replace(new RegExp('\u0001 ?'+AKP+'(?=[ \u0001]|$)','g'),' ').replace(/\u0001/g,' ').replace(/ (?:안에|안으로|까지|부터|이거|그거) /g,' ').replace(/^(?:까지|안에|부터|에|,) /,' ');
 r=' '+r.replace(/\s+/g,' ').trim()+' ';r=r.replace(/ 일주일 ?(?:안에|안)? /,' ');
 r=r.replace(/ (?:나|내가|저|좀|그|이거|꼭|제발|아|음|근데|그리고|혹시) /g,' ').replace(/ (?:일정|할 ?일|루틴|목표|캘린더|달력)(?:에|으로|로|을|를)?(?= )(?= (?:추가|넣|등록|적|잡|기록|만들|$))/g,' ').replace(/^ (?:일정|할 ?일|루틴|목표)(?:에|으로|로)? (?=\S)/,' ').replace(/ (?:추가|저장|기록|입력) ?(?:해 ?줘|해 ?주세요|할래|하자|해|하기)?(?= |$)/g,' ').replace(/ 등록 ?(?:해 ?줘|해 ?주세요|할래)(?= |$)/g,' ').replace(/ (?:넣어|적어|잡아|만들어|기록해|추가해|등록해) ?(?:줘|주세요|둬|놔|줄래)?(?= |$)/g,' ').replace(/ (?:루틴|목표|할 ?일)(?:으로|로|에) (?:넣|잡|삼|추|등|만).*$/,' ').replace(/ (?:루틴|목표|할 ?일)(?:으로|로)?(?= $)/,' ').replace(/ 목표(?:로)? .*$/,' ');
 r=r.replace(/ (?:예정|예약해 ?놨어|잡았어|있어요?|있음|있다|있는데|있지|이 ?있어|하기로 ?(?:함|했어|했다)|기로 ?(?:함|했어|했다|했는데)|하는 ?거|가기로|이다|이야|입니다|임)(?= $)/g,' ').replace(/ 잊지 ?(?:말자|마|않기|말기).*$/,' ').replace(/ (?:까먹|잊으면).*$/,' ');
 r=r.replace(/[.!?~,ㅋㅎㅠㅜ]+ *$/g,'').replace(/\s+/g,' ').trim();return r}
/* '사야 해' → '사기' · '예약해야 돼' → '예약하기' · '만나기로 함' → '만나기' */
function akNoun(r){if(/^(?:.{2,})하는 ?거$/.test(r))r=r.replace(/하는 ?거$/,'');r=r.replace(/^(.{2,}) 가야 ?(?:해요?|돼요?|됨|함|한다|된다|지|하는데|되는데)?$/,'$1');let m=/^(.*?)([가-힣])야 ?(?:해요?|돼요?|됨|함|되는데|하는데|한다|된다|지|겠다|할 ?듯|하고)?$/.exec(r);if(m){const c=m[2].charCodeAt(0)-0xAC00,L=Math.floor(c/588),V=Math.floor(c%588/28),J=c%28,mk=(l,v,j)=>String.fromCharCode(0xAC00+l*588+v*28+j);let st=m[1]+m[2];if(m[2]==='해')st=m[1]+'하';else if(m[2]==='써')st=m[1]+'쓰';else if(m[2]==='꺼')st=m[1]+'끄';else if(/들러$/.test(m[1]+m[2]))st=m[1]+'르';else if(/따라$/.test(m[1]+m[2]))st=m[1]+'르';else if((m[2]==='어'||m[2]==='아')&&m[1])st=m[1];else if(!J&&V===9)st=m[1]+mk(L,8,0);else if(!J&&V===14)st=m[1]+mk(L,13,0);else if(!J&&V===6)st=m[1]+mk(L,20,0);else if(!J&&V===10)st=m[1]+mk(L,11,0);return(st+'기').replace(/기 ?하기$/,'기')}
 m=/^(.*?)(?:사는|내는|보내는|하는|가는|찾는|쓰는|받는) ?거$/.exec(r);if(m){const w=r.slice(m[1].length).replace(/는 ?거$/,'');return m[1]+w+'기'}
 r=r.replace(/(.{2,})하는 ?거$/,'$1');return r.replace(/([가-힣])기로 ?(?:함|했어|했다|했는데)?$/,'$1기').replace(/ (?:가|감|간다|방문함)$/,'')}
/* 시각 정하기: 오전 · 오후를 안 적었으면 1~7시는 오후, 8~11시는 오전. 오늘인데 이미 지났으면 뒤집는다 */
function akTime(t,d,s){if(!t)return null;let m=t.m;if(t.amb){const h=Math.floor(m/60);if(h<12&&(h<=7||/저녁|밤|술|회식|영화|풋살/.test(s)&&h<=11))m+=720;if(h===7&&/아침|기상|출근|조식/.test(s))m-=720;if(d===TODAY){const n=physNow().m;if(m<n&&m<720)m+=720}}return m}
function akPlan(s,T,F,i){const o={i},past=false;o.d=akD(F.date,false);if(F.date&&F.date2&&/부터|~|-|에서/.test(s)){let b=akD(F.date2,false);if(o.d&&b){if(b<o.d&&F.date2.dy){const t=pd(o.d);b=ymd(new Date(t.getFullYear(),t.getMonth(),F.date2.dy))}if(b<o.d&&F.date2.wd!=null)b=addD(o.d,((F.date2.wd-pd(o.d).getDay())%7+7)%7);if(F.date2.wd!=null&&b>addD(o.d,7))b=addD(b,-7);if(b>o.d)o.d2=b}}
 const at=F.at;o.amb=!!(at&&at.amb);const tt=akTitle(s,T,{at:!!at});o.t=tt;
 if(i==='event'||i==='goal'){const m=/(?:^| )([가-힣A-Za-z0-9]{1,14}(?:역|동|점|관|집|원|장|카페|공원)?)에서(?= |$)/.exec(' '+tt);if(m&&!/^(?:집|이중|그중)$/.test(m[1])){o.loc=m[1];o.t=(' '+tt).replace(m[1]+'에서',' ').replace(/\s+/g,' ').trim()}}
 o.t=akNoun(o.t).slice(0,60);if(!o.d&&i==='event')o.d=TODAY;o.a=akTime(at,o.d,s);if(at){let b=null;if(at.e!=null){b=at.e;if(at.eamb&&b<=o.a)b+=720}else if(F.at2&&/부터|~|-|에서/.test(s)){b=F.at2.m;if(F.at2.amb&&b<=o.a)b+=720}if(b!=null&&b>o.a&&b<=1440)o.b=b;if(o.a>=1440){o.a-=1440;o.d=addD(o.d||TODAY,1)}}
 if(i==='todo'&&!o.d){const P=F.per;o.d=P&&P.w!=null?addD(wkStart(TODAY),7*P.w+6):P&&P.mo!=null?ymEnd(ymAdd(TODAY.slice(0,7),P.mo)+'-01'):P&&P.n?addD(TODAY,P.n):/일주일 ?안/.test(s)?addD(TODAY,7):null;if(/일주일 ?안/.test(s))o.t=o.t.replace(/일주일 ?안에? ?/,'')}
 if(i==='routine'){const W=F.wk||{days:[]};o.days=(W.days||[]).slice();o.rep=W.rep||null;if(F.W.length>1)o.days=[...new Set(F.W.flatMap(w=>w.days||[]))]}
 return o}

/* 한 줄 → 뜻 */
function askParse(raw){const L=lex(raw),s=L.s,T=L.T;if(!s)return{i:'',s};const F=akFill(s,T),i=akIntent(s,T,F);let o={i};if(i==='log')o=akLog(s,T,F);else if(['event','todo','routine','goal'].includes(i))o=akPlan(s,T,F,i);else if(i==='done')o={i,ck:akDone(s)};o.s0=s;o.F=F;return o}
