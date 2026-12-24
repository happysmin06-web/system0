/* ───── 하늘과 날씨 ─────
   하늘색: 그날 해 뜨고 지는 시각(NOAA 근사식, 날씨를 켜면 Open-Meteo가 준 시각)으로 밤 · 새벽 · 낮 · 노을 · 저녁을 정한다.
   날씨: Open-Meteo(개인 사용은 열쇠 없음)에서 지금 기온 · 날씨 코드 · 최고/최저 · 해 뜨고 지는 시각을 받는다.
   위치는 소수 둘째 자리(약 1km)로만 기기에 두고, 날씨를 받을 때만 쓴다. 기록(백업)에는 넣지 않는다. */
const WXK='sys7-wx';
function wxGet(){try{return JSON.parse(ls.get(WXK)||'null')||{}}catch(e){return{}}}
function wxSet(o){ls.set(WXK,JSON.stringify(o))}
/* 해 뜨는 · 지는 시각(그 지역 시계의 분). 극지방의 백야 · 극야면 null */
function sunMin(ds,lat,lon,tz){const a=ds.split('-').map(Number),d=new Date(a[0],a[1]-1,a[2]),N=Math.round((d-new Date(a[0],0,0))/864e5),g=2*Math.PI/365*(N-1),r=Math.PI/180;
 const eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g)),dec=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g);
 const c=Math.cos(90.833*r)/(Math.cos(lat*r)*Math.cos(dec))-Math.tan(lat*r)*Math.tan(dec);if(c>1||c<-1)return null;const ha=Math.acos(c)/r;
 return{rise:Math.round(720-4*(lon+ha)-eq+tz),set:Math.round(720-4*(lon-ha)-eq+tz)}}
/* 위치: 날씨를 켰으면 그 위치, 아니면 시간대로 어림(한국 시간이면 서울) */
function wxLoc(){const w=wxGet(),tz=-new Date().getTimezoneOffset();if(num(w.lat)&&num(w.lon))return{lat:+w.lat,lon:+w.lon,tz};return tz===540?{lat:37.57,lon:126.98,tz}:{lat:37,lon:tz/4,tz}}
function sunToday(){const w=wxGet();if(w.on&&w.d===TODAY&&num(w.sr)&&num(w.ss))return{rise:+w.sr,set:+w.ss};const L=wxLoc();return sunMin(TODAY,L.lat,L.lon,L.tz)||{rise:420,set:1080}}
/* 밤: 해 지고 1시간 반 뒤 ~ 해 뜨기 1시간 전 · 새벽: ~ 해 뜨고 45분 · 낮 · 노을: 해 지기 1시간 15분 전 ~ 지고 20분 · 저녁: ~ 지고 1시간 반 */
function skyPhase(m){const s=sunToday(),R=s.rise,T=s.set;if(m<R-60||m>=T+90)return 'n';if(m<R+45)return 'd';if(m<T-75)return 'a';if(m<T+20)return 's';return 'e'}
/* WMO 날씨 코드 → 이름 · 갈래(맑음 · 구름 조금 · 흐림 · 안개 · 비 · 눈 · 뇌우) */
function wxKind(c){c=+c;if(c===0)return['맑음','clear'];if(c===1)return['대체로 맑음','clear'];if(c===2)return['구름 조금','part'];if(c===3)return['흐림','cloud'];if(c===45||c===48)return['안개','fog'];
 if(c>=51&&c<=57)return['이슬비','rain'];if(c>=61&&c<=67)return['비','rain'];if(c>=80&&c<=82)return['소나기','rain'];if((c>=71&&c<=77)||c===85||c===86)return['눈','snow'];if(c>=95)return['뇌우','storm'];return['맑음','clear']}
const wxFresh=w=>!!w&&!!w.on&&num(w.at)&&Date.now()-w.at<3*36e5&&num(w.code);
const WXI={sun:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.8v2.2M12 19v2.2M21.2 12H19M5 12H2.8M18.5 5.5l-1.6 1.6M7.1 16.9l-1.6 1.6M18.5 18.5l-1.6-1.6M7.1 7.1L5.5 5.5"/>',
 moon:'<path d="M19.2 14.6A7.6 7.6 0 0 1 9.4 4.8a7.6 7.6 0 1 0 9.8 9.8z"/>',
 cloud:'<path d="M7.2 18.4h9.6a4 4 0 0 0 .5-8 5.6 5.6 0 0 0-10.7 1.6 3.2 3.2 0 0 0 .6 6.4z"/>',
 part:'<path d="M9 5.6a3.6 3.6 0 0 1 5.4 2.2M5.4 7.2l-1.1-1M8.8 3.4V2.2M3.6 10.4H2.4"/><path d="M8.2 19h8.6a3.6 3.6 0 0 0 .4-7.2 5 5 0 0 0-9.6 1.4 2.9 2.9 0 0 0 .6 5.8z"/>',
 rain:'<path d="M7.2 14.4h9.6a3.8 3.8 0 0 0 .5-7.6 5.4 5.4 0 0 0-10.3 1.5 3.1 3.1 0 0 0 .2 6.1z"/><path d="M8.6 17.2l-1 2.6M12.4 17.2l-1 2.6M16.2 17.2l-1 2.6"/>',
 snow:'<path d="M7.2 14.4h9.6a3.8 3.8 0 0 0 .5-7.6 5.4 5.4 0 0 0-10.3 1.5 3.1 3.1 0 0 0 .2 6.1z"/><path d="M8.4 18.2h.01M12 19.6h.01M15.6 18.2h.01" stroke-width="2.6"/>',
 fog:'<path d="M4 9h16M6 13h12M4 17h16"/>',
 storm:'<path d="M7.2 14.4h9.6a3.8 3.8 0 0 0 .5-7.6 5.4 5.4 0 0 0-10.3 1.5 3.1 3.1 0 0 0 .2 6.1z"/><path d="M12.6 15l-2 3.4h3l-2 3.4"/>',
 loc:'<path d="M12 21s-6.2-5.6-6.2-10.4a6.2 6.2 0 0 1 12.4 0C18.2 15.4 12 21 12 21z"/><circle cx="12" cy="10.6" r="2.2"/>'};
const wxIc=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+(WXI[k]||WXI.sun)+'</svg>';
/* 오늘 화면 하늘 안의 날씨 칩: 끄면 '날씨 켜기', 켜면 기온 · 날씨 · 최고/최저 (누르면 새로 받기) */
function wxHTML(){const w=wxGet();if(!w.on)return '<button class="wxc off" id="wxon">'+wxIc('loc')+'<span>날씨 켜기</span></button>';
 if(!wxFresh(w))return '<button class="wxc" id="wxre" aria-label="날씨 새로 받기">'+wxIc('cloud')+'<span>날씨 받는 중</span></button>';
 const k=wxKind(w.code),ph=skyPhase(physNow().m),ic=k[1]==='clear'?(ph==='n'||ph==='e'?'moon':'sun'):k[1];
 return '<button class="wxc" id="wxre" aria-label="날씨 새로 받기">'+wxIc(ic)+'<b>'+w.t+'°</b><span>'+k[0]+'</span>'+(num(w.hi)&&num(w.lo)?'<small>'+w.hi+'° / '+w.lo+'°</small>':'')+'</button>'}
let WXBUSY=false;
const wxSheet=()=>{if(SHEET.length)renderSheet()};
function wxFetch(force){const w=wxGet();if(!w.on||!num(w.lat)||!num(w.lon)||WXBUSY||typeof fetch!=='function')return;if(!force&&num(w.at)&&Date.now()-w.at<30*6e4&&w.d===TODAY)return;WXBUSY=true;
 const u='https://api.open-meteo.com/v1/forecast?latitude='+w.lat+'&longitude='+w.lon+'&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=auto&forecast_days=1';
 fetch(u).then(r=>{if(!r.ok)throw new Error(String(r.status));return r.json()}).then(j=>{const c=j.current||{},d=j.daily||{},hm=s=>{const m=/T(\d\d):(\d\d)/.exec(s||'');return m?+m[1]*60+(+m[2]):null},n=wxGet();if(!n.on){WXBUSY=false;return}
  const r1=v=>num(v)?Math.round(+v):null;Object.assign(n,{at:Date.now(),d:TODAY,t:r1(c.temperature_2m),code:num(c.weather_code)?+c.weather_code:null,hi:r1((d.temperature_2m_max||[])[0]),lo:r1((d.temperature_2m_min||[])[0]),sr:hm((d.sunrise||[])[0]),ss:hm((d.sunset||[])[0])});wxSet(n);WXBUSY=false;if(S&&S.prof)render()})
 .catch(()=>{WXBUSY=false;if(force)toast('날씨를 받지 못했어요. 인터넷 연결을 확인해 주세요')})}
function wxEnable(){if(!navigator.geolocation){toast('이 기기에선 위치를 쓸 수 없어요');return}toast('위치를 확인하고 있어요');
 navigator.geolocation.getCurrentPosition(p=>{const w=wxGet(),r2=v=>Math.round(v*100)/100;Object.assign(w,{on:1,lat:r2(p.coords.latitude),lon:r2(p.coords.longitude)});delete w.at;wxSet(w);render();wxSheet();wxFetch(true)},
  e=>{toast(e&&e.code===1?'위치를 허용해야 날씨를 볼 수 있어요. 아이폰 설정 → 개인정보 보호 → 위치 서비스에서 허용해 주세요':'위치를 찾지 못했어요. 잠시 뒤 다시 눌러 주세요');render();wxSheet()},{enableHighAccuracy:false,timeout:12000,maximumAge:30*6e4})}
/* 끄면 위치와 날씨를 모두 지운다 */
function wxOff(){wxSet({});render();wxSheet();toast('날씨를 껐어요 · 위치도 지웠어요')}
