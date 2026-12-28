/* ───── 장면(11.7) ───── 시계 친구가 혼자 돌아다니며 하는 짓들.
   옮겨 가는 방법(기어오르기 · 로프 · 부엉이에 매달리기 · 산양 타기 · 풍선 · 뛰어내리기 · 우산) × 가서 하는 짓(운동 · 책 · 하루 살림 · 놀이 · 날씨 · 손님)이라 눈에 보이는 것은 수백 가지다.
   무엇을 할지는 지금 일정과 곧 있을 일정, 시각, 날씨, 날짜, 오늘 기록을 보고 고른다. 본 것은 적어 두고(sys7-scn), 볼 수 있는 다른 것을 거의 다 볼 때까지 다시 고르지 않는다.
   좌표의 한 칸은 고양이의 한 칸(화면에선 고리 반지름의 1.6배), 바닥 = .70. 오른쪽을 보고 하는 것으로 그려 두고 왼쪽을 볼 땐 통째로 뒤집는다(PMX) */
const PQ={red:'#FF6F7F',pink:'#FF8FB0',org:'#FFA662',yel:'#FFD166',grn:'#7FE39A',mint:'#6FEFC9',blue:'#7DB8FF',sky:'#8FE3F5',vio:'#AE9EFF',white:'#EEF1FF',metal:'#CFD8F5',wood:'#DDA673',ink:'#2B2146'};
/* 젤리 선(p = 길 글) · 젤리 덩어리 */
const pjs=(c,s,w,k,a)=>{const C=pcOf(k,0),q=p2(s);c.save();c.lineCap=c.lineJoin='round';if(a!=null)c.globalAlpha*=a;const S=(col,m)=>{c.strokeStyle=col;c.lineWidth=w*m;c.stroke(q)};S('rgba(0,0,0,.28)',1.4);S(C.b,1);S(C.c,.74);S(C.d,.4);c.translate(-w*.15,-w*.18);S('rgba(255,255,255,.8)',.15);c.restore()},
 pjf=(c,s,k,a)=>{const C=pcOf(k,0),q=p2(s);c.save();c.lineJoin='round';if(a!=null)c.globalAlpha*=a;c.fillStyle=C.c;c.fill(q);c.strokeStyle=C.b;c.lineWidth=.045;c.stroke(q);c.restore()},
 pjb=(c,x,y,r,k,g)=>pBall(c,x,y,r,pcOf(k,0),g||0),
 pat=(c,x,y,a,f,z)=>{c.save();c.translate(x,y);if(a)c.rotate(a);if(z!=null)c.scale(z,z);f();c.restore()},
 pc01=u=>u<0?0:u>1?1:u,pss=u=>{u=pc01(u);return u*u*(3-2*u)},ppl=(t,a,b)=>pss((t-a)/(b-a)),pwv=(t,T)=>.5-.5*Math.cos(t/T*6.28318),psp=(c,x,y,r,k,a)=>{c.save();c.globalAlpha*=a==null?1:a;c.fillStyle=k||'#FFF3C4';c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r,y);c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r,y);c.quadraticCurveTo(x,y,x,y-r);c.fill();c.restore()},
 ptx=(c,s,x,y,z,k,a)=>{c.save();c.globalAlpha*=a==null?1:a;c.fillStyle=k;c.font='800 '+z+'px -apple-system,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y);c.restore()};
/* ── 자세 ── */
const pwlk=()=>{const o=PET.dir;PET.dir=1;const q=PPH.walk();PET.dir=o;return q};
const PST={hx:-.02,hy:-.10,sx:-.02,sy:.16,px:-.06,py:.52,alx:-.22,aly:.36,blx:-.16,bly:.58,arx:.20,ary:.34,brx:.26,bry:.54,klx:.16,kly:.40,flx:.34,fly:.66,krx:.26,kry:.44,frx:.46,fry:.64},pst=o=>pj(Object.assign({},PST,o));
Object.assign(PP,{
 read:t=>{const n=t%2.6>2.2?.05:0;return pst({hx:.05,hy:-.08+n,alx:-.10,aly:.36,blx:.14,bly:.36,arx:.24,ary:.36,brx:.42,bry:.32})},
 write:t=>pst({hx:.07,hy:-.05,alx:-.08,aly:.38,blx:.12,bly:.44,arx:.30,ary:.28,brx:.28+.07*Math.sin(t*15),bry:.37+.02*Math.sin(t*23)}),
 drink:t=>{const u=ppl(t%2.6,.4,.8)-ppl(t%2.6,1.6,2);return pj({hx:-.03*u,hy:-.34-.01*u,arx:.27,ary:.10-.10*u,brx:.36-.22*u,bry:.16-.44*u})},
 eat:t=>{const u=pwv(t,.9);return pst({hx:.03,hy:-.09,alx:-.16,aly:.38,blx:.08,bly:.40,arx:.32,ary:.26-.05*u,brx:.24-.10*u,bry:.34-.30*u})},
 phone:t=>pj({hx:.05+.02*Math.sin(t*3),hy:-.33+.012*Math.sin(t*6),arx:.36,ary:-.02,brx:.23,bry:-.30,alx:-.27,aly:.08,blx:-.17,bly:.25}),
 brush:t=>pj({hx:0,hy:-.34,arx:.34,ary:.02,brx:.15+.06*Math.sin(t*22),bry:-.24,alx:-.26,aly:.10,blx:-.17,bly:.26}),
 groove:t=>{const b=Math.abs(Math.sin(t*5.2)),s=Math.sin(t*5.2);return pj({hx:.05*s,hy:-.33+.05*b,sx:.02*s,sy:-.06+.03*b,px:-.05*s,py:.26+.02*b,alx:-.27,aly:.08,blx:-.33+.08*s,bly:-.10+.10*b,arx:.27,ary:.08,brx:.33+.08*s,bry:-.10+.10*b,klx:-.17,kly:.48,krx:.17,kry:.48})},
 disco:t=>{const u=Math.floor(t/.46)%2,b=.03*Math.abs(Math.sin(t*6.83));return pj(u?{hx:.04,hy:-.34+b,px:-.07,arx:.24,ary:-.36,brx:.46,bry:-.66,alx:-.26,aly:.08,blx:-.17,bly:.22,klx:-.22,krx:.10}:{hx:-.04,hy:-.34+b,px:.07,arx:.05,ary:.12,brx:-.26,bry:.34,alx:-.26,aly:.08,blx:-.17,bly:.22,klx:-.10,krx:.22})},
 box:t=>{const q=t%1.5,j=u=>Math.max(0,1-Math.abs(q-u)/.11),l=j(.2)+j(.95),r=j(.5)+j(1.2);return pj({hx:.05+.04*(l+r),hy:-.32,sx:.03*(l+r),alx:.02+.12*l,aly:-.05,blx:.16+.50*l,bly:-.22,arx:.18+.10*r,ary:.02,brx:.10+.56*r,bry:-.16,klx:-.20,kly:.46,flx:-.28,krx:.18,kry:.47,frx:.26})},
 curl:t=>{const u=pwv(t,1.1),w=1-u;return pj({alx:-.25,aly:.12,blx:-.34,bly:.34-.46*u,arx:.25,ary:.12,brx:.34,bry:.34-.46*w})},
 squat:t=>{const u=pwv(t,1.25);return pj({hx:.03*u,hy:-.34+.22*u,sy:-.08+.22*u,px:-.08*u,py:.24+.20*u,alx:.02,aly:.04+.18*u,blx:.36,bly:-.04+.20*u,arx:.14,ary:.05+.18*u,brx:.44,bry:-.02+.20*u,klx:-.18-.10*u,kly:.46+.06*u,krx:.18+.10*u,kry:.46+.06*u})},
 jack:t=>{const u=pwv(t,.62);return pj({alx:-.24-.06*u,aly:.04-.30*u,blx:-.32+.10*u,bly:.26-.94*u,arx:.24+.06*u,ary:.04-.30*u,brx:.32-.10*u,bry:.26-.94*u,klx:-.12-.10*u,flx:-.12-.26*u,krx:.12+.10*u,frx:.12+.26*u})},
 skip:t=>pj({alx:-.27,aly:.10,blx:-.38+.03*Math.cos(t*13.5),bly:.22+.03*Math.sin(t*13.5),arx:.27,ary:.10,brx:.38-.03*Math.cos(t*13.5),bry:.22+.03*Math.sin(t*13.5),kly:.44,kry:.44}),
 situp:t=>{const u=pwv(t,1.5);return pj({hx:-.52+.46*u,hy:.46-.40*u,sx:-.30+.24*u,sy:.56-.30*u,px:.06,py:.62,alx:-.44+.44*u,aly:.38-.32*u,blx:-.50+.44*u,bly:.34-.26*u,arx:-.36+.44*u,ary:.36-.28*u,brx:-.44+.44*u,bry:.32-.24*u,klx:.32,kly:.36,flx:.50,fly:.68,krx:.37,kry:.38,frx:.56,fry:.68})},
 plank:t=>{const s=.008*Math.sin(t*40)*pc01(t-1);return pj({hx:-.50,hy:.20+s,sx:-.27,sy:.30+s,px:.13,py:.38+s,alx:-.27,aly:.52,blx:-.38,bly:.68,arx:-.22,ary:.52,brx:-.32,bry:.68,klx:.36,kly:.50+s,flx:.60,fly:.64,krx:.40,kry:.52+s,frx:.64,fry:.65})},
 tree:t=>{const u=ppl(t,.2,.9),s=.02*Math.sin(t*2.3);return pj({hx:s,sx:s,alx:-.24*u-.22*(1-u),aly:-.30*u+.06*(1-u),blx:-.04*u-.30*(1-u)+s,bly:-.78*u+.30*(1-u),arx:.24*u+.22*(1-u),ary:-.30*u+.06*(1-u),brx:.04*u+.30*(1-u)+s,bry:-.78*u+.30*(1-u),klx:-.10,flx:-.05,krx:.13+.17*u,kry:.46-.02*u,frx:.17-.17*u,fry:.72-.24*u})},
 hands:t=>{const u=ppl(t,.1,.55)-ppl(t,2.7,3.1),w=.05*Math.sin(t*5)*u;return pj({ro:Math.PI*u,hy:-.33,alx:-.20,aly:-.40,blx:-.17,bly:-.74,arx:.20,ary:-.40,brx:.17,bry:-.74,klx:-.10+w,flx:-.16+w*2,krx:.10+w,frx:.12+w*2,fry:.70})},
 wheel:t=>pj({ro:PET.cw||0,hy:-.34,alx:-.28,aly:-.28,blx:-.46,bly:-.58,arx:.28,ary:-.28,brx:.46,bry:-.58,klx:-.20,kly:.46,flx:-.40,fly:.66,krx:.20,kry:.46,frx:.40,fry:.66}),
 yawn:t=>{const u=ppl(t,.2,1.1)-ppl(t,2,2.7),s=.012*Math.sin(t*26)*u;return pj({hx:-.04*u,hy:-.34+.01*u,alx:-.22-.10*u,aly:.06-.36*u,blx:-.30+.06*u+s,bly:.30-1.06*u,arx:.22+.10*u,ary:.06-.36*u,brx:.30-.06*u+s,bry:.30-1.06*u})},
 knock:t=>{const q=t%1.7,k=[.25,.5,.75].reduce((m,a)=>Math.max(m,1-Math.abs(q-a)/.1),0);return pj({hx:-.03,hy:-.33,arx:.24,ary:-.10-.04*k,brx:.20+.06*k,bry:-.18-.10*k,ha:.9+.5*k,alx:-.25,aly:.10,blx:-.19,bly:.28})},
 photo:t=>{const f=t%1.5;return pj({hx:-.04,hy:-.33,alx:-.02,aly:-.02,blx:.10,bly:-.24,arx:.30,ary:-.02,brx:.30,bry:-.24,klx:-.18,krx:.18,py:.26+(f>1.02&&f<1.1?.02:0)})},
 wipe:t=>pj({hx:.05,hy:-.33,arx:.30+.05*Math.cos(t*6),ary:-.10+.04*Math.sin(t*6),brx:.42+.17*Math.cos(t*6),bry:-.24+.15*Math.sin(t*6),alx:-.25,aly:.10,blx:-.17,bly:.26}),
 water:t=>{const u=ppl(t,.2,.6);return pj({hx:.08*u,hy:-.32,sx:.03*u,arx:.26,ary:.06,brx:.38,bry:.12-.04*u,alx:-.24,aly:.10,blx:-.18,bly:.27})},
 juggle:t=>{const s=Math.sin(t*9.4);return pj({hy:-.35,alx:-.27,aly:.12,blx:-.32,bly:.12-.07*s,arx:.27,ary:.12,brx:.32,bry:.12+.07*s})},
 kick:t=>{const q=t%.9,k=Math.max(0,1-Math.abs(q-.06)/.16);return pj({hx:-.02,hy:-.34,alx:-.28,aly:.02,blx:-.44,bly:.12,arx:.27,ary:.03,brx:.42,bry:.16,krx:.24+.04*k,kry:.42-.08*k,frx:.32+.10*k,fry:.70-.18*k})},
 scope:t=>pj({hx:.10,hy:-.20,sx:-.05,sy:.02,px:-.16,py:.30,alx:.08,aly:.12,blx:.26,bly:-.06,arx:.18,ary:.12,brx:.34,bry:-.04,klx:-.24,kly:.50,flx:-.22,krx:-.02,kry:.48,frx:.02}),
 fish:t=>{const u=ppl(t,2.5,2.75)*(1-ppl(t,3.0,3.4)),z=.012*Math.sin(t*2);return pst({hx:-.02-.05*u,hy:-.10+z,alx:-.02,aly:.32,blx:.20,bly:.26-.20*u,arx:.20,ary:.30,brx:.27,bry:.22-.22*u})},
 umb:t=>pj({arx:.24,ary:.08,brx:.17,bry:-.14,alx:-.24,aly:.10,blx:-.18,bly:.28,hx:-.03}),
 catchs:t=>pj({hy:-.35,hx:.03*Math.sin(t*2),alx:-.30,aly:.02,blx:-.46,bly:-.06,arx:.30,ary:.02,brx:.46,bry:-.06}),
 shiver:t=>{const s=.02*Math.sin(t*52);return pj({hx:s,hy:-.27,sx:s,sy:-.02,alx:-.24+s,aly:.14,blx:.10+s,bly:.06,arx:.24+s,ary:.14,brx:-.10+s,bry:.10,klx:-.08,krx:.08,flx:-.12,frx:.12})},
 fan:t=>pj({hx:.02,hy:-.32,arx:.28,ary:-.02,brx:.28+.05*Math.sin(t*17),bry:-.24,alx:-.25,aly:.12,blx:-.24,bly:.32}),
 plant:t=>{const u=ppl(t,.15,.5)-ppl(t,.6,1);return pj({hx:.06+.03*u,hy:-.33+.10*u,arx:.32,ary:.02+.10*u,brx:.52,bry:-.06+.20*u,alx:.10-.36*ppl(t,.9,1.3),aly:.06+.06*ppl(t,.9,1.3),blx:.48-.66*ppl(t,.9,1.3),bly:.10+.16*ppl(t,.9,1.3)})},
 idea:t=>t<1.1?PP.csit(t):PP.perk(t),
 sneeze:t=>{const a=ppl(t,.3,1.1)*(1-ppl(t,1.15,1.22)),b=ppl(t,1.15,1.22)*(1-ppl(t,1.4,1.8));return pj({hx:-.10*a+.20*b,hy:-.37*(a?1:1)+.05+.12*b,sx:-.05*a+.10*b,arx:.25,ary:.02,brx:.12+.16*b,bry:-.16+.10*b,alx:-.25,aly:.10,blx:-.20,bly:.28})},
 bow:t=>{const u=ppl(t,.2,.6)-ppl(t,1.2,1.7);return pj({hx:.44*u,hy:-.34+.24*u,sx:.22*u,sy:-.08+.10*u,px:-.10*u,py:.24,alx:-.20+.20*u,aly:.08+.14*u,blx:-.28+.46*u,bly:.30+.12*u,arx:.22+.04*u,ary:.08+.14*u,brx:.30-.06*u,bry:.30+.12*u})},
 clap:t=>{const u=pwv(t,.34);return pj({hy:-.35,alx:-.24,aly:.04,blx:-.05-.16*u,bly:-.10,arx:.24,ary:.04,brx:.05+.16*u,bry:-.10})},
 magn:t=>pj({hx:.08+.05*Math.sin(t*1.8),hy:-.26,sx:.03,arx:.28,ary:.06,brx:.44+.12*Math.sin(t*1.8),bry:.06,alx:-.24,aly:.12,blx:-.16,bly:.28,klx:-.16,krx:.17}),
 gift:t=>pst({hx:.05,hy:-.09-.03*ppl(t,1.6,1.8),alx:-.02,aly:.36,blx:.20,bly:.40-.44*ppl(t,1.6,1.9),arx:.34,ary:.34,brx:.52,bry:.40-.44*ppl(t,1.6,1.9)}),
 proud:t=>pj({hx:0,hy:-.37,sy:-.10,alx:-.30,aly:.06,blx:-.17,bly:.20,arx:.30,ary:.06,brx:.17,bry:.20,klx:-.17,krx:.17,flx:-.22,frx:.22}),
 tv:t=>pst({hx:-.05,hy:-.07,sx:-.10,sy:.18,alx:-.30,aly:.34,blx:-.34,bly:.60,arx:.12,ary:.36,brx:.20,bry:.50}),
 guit:t=>pst({hx:.05+.02*Math.sin(t*2.2),hy:-.09+.012*Math.abs(Math.sin(t*4.5)),alx:.12,aly:.32,blx:.43+.02*Math.sin(t*2.6),bly:.12,arx:-.20,ary:.36,brx:.05,bry:.38+.06*Math.sin(t*9)}),
 blow:t=>pj({hx:.05,hy:-.33,arx:.27,ary:.02,brx:.25,bry:-.22,alx:-.25,aly:.10,blx:-.17,bly:.27}),
 sweep:t=>{const q=pwlk(),s=Math.sin(t*5);return Object.assign(q,{hx:.08,sx:.03,arx:.22,ary:.10,brx:.31+.05*s,bry:.18,alx:.12,aly:.08,blx:.25+.03*s,bly:-.03})},
 wumb:t=>Object.assign(pwlk(),{arx:.24,ary:.08,brx:.17,bry:-.14}),
 zen:t=>{const b=.012*Math.sin(t*1.9);return pj({hx:0,hy:-.16+b,sx:0,sy:.10+b,px:0,py:.44,alx:-.26,aly:.24+b,blx:-.34,bly:.44,arx:.26,ary:.24+b,brx:.34,bry:.44,klx:-.36,kly:.50,flx:.06,fly:.64,krx:.36,kry:.50,frx:-.06,fry:.66})},
 stre:t=>{const u=ppl(t,.1,.8),w=Math.sin((t-.8)*1.75)*ppl(t,.8,1.3),z=Math.abs(w);return pj({hx:.17*w,hy:-.33+.03*z,sx:.07*w,px:-.06*w,alx:-.22+.16*w,aly:.06-.40*u+.04*z,blx:-.30+.24*u+.36*w,bly:.30-1.06*u+.10*z,arx:.22+.16*w,ary:.06-.40*u+.04*z,brx:.30-.24*u+.36*w,bry:.30-1.06*u+.10*z})},
 wind:t=>{const a=t*3.6;return pj({hx:.12,hy:-.30,sx:.05,sy:-.05,alx:.18,aly:.04,blx:.55+.05*Math.cos(a),bly:.02+.08*Math.sin(a),arx:.30,ary:.10,brx:.60+.05*Math.cos(a+2.6),bry:.03+.08*Math.sin(a+2.6),klx:-.16,krx:.17})},
 warm:t=>pst({hx:.05,hy:-.08,alx:-.02,aly:.36,blx:.20,bly:.28+.018*Math.sin(t*3),arx:.24,ary:.32,brx:.40,bry:.22+.018*Math.sin(t*3+1)}),
 gaze:t=>{const m=ppl(t%3.6,1.0,1.25)-ppl(t%3.6,2.3,2.7);return pst({hx:-.07,hy:-.12,sx:-.06,alx:-.30,aly:.36,blx:-.36,bly:.60,arx:.20-.02*m,ary:.34-.40*m,brx:.26+.16*m,bry:.54-1.0*m})},
 paint:t=>{const q=t%.9;return pj({hx:.08,hy:-.32,sx:.03,arx:.30,ary:-.02,brx:.50+.05*Math.cos(t*7),bry:-.10+.12*Math.sin(t*4.1),alx:-.10,aly:.12,blx:.10,bly:.16})},
 pat:t=>{const s=Math.sin(t*11);return pj({hx:.12,hy:-.22,sx:.06,sy:.0,px:-.06,py:.30,alx:.18,aly:.10,blx:.42,bly:.06+.05*s,arx:.26,ary:.14,brx:.48,bry:.18-.05*s,klx:-.20,kly:.50,krx:.16,kry:.50})},
 throwr:t=>{const a=t*13;return t<.62?pj({hx:-.02,hy:-.33,arx:.24,ary:-.36,brx:.30+.10*Math.cos(a),bry:-.70+.10*Math.sin(a),alx:-.25,aly:.10,blx:-.17,bly:.26}):pj({hx:.03,hy:-.36,arx:.18,ary:-.40,brx:.16,bry:-.80,alx:-.24,aly:.06,blx:-.18,bly:.22})},
 hang1:t=>{const s=.07*Math.sin(t*2.6);return pj({hy:-.30,sy:-.04,py:.28,alx:-.24,aly:.08,blx:-.34+s,bly:.30,arx:.12,ary:-.44,brx:.02,bry:-.82,klx:-.08+s*.6,kly:.50,flx:-.14+s*1.3,fly:.72,krx:.09+s*.6,kry:.52,frx:.06+s*1.3,fry:.76})},
 /* 옮겨 가는 동안 */
 ropec:t=>{const f=PET.f,a=.5+.5*Math.sin(f),b=1-a;return pj({hx:-.05,hy:-.28,sx:-.04,alx:-.20,aly:-.24+.10*b,blx:.01,bly:-.52-.32*a+.02,arx:.16,ary:-.24+.10*a,brx:.02,bry:-.52-.32*b,klx:-.16,kly:.40-.10*a,flx:.02,fly:.62-.06*a,krx:.18,kry:.40-.10*a,frx:.04,fry:.70-.06*a})},
 ride:t=>pj({hx:-.02,hy:-.32,sy:-.06,py:.30,alx:-.10,aly:.12,blx:.16,bly:.24,arx:.26,ary:-.30,brx:.40+.08*Math.sin(t*9),bry:-.62,klx:-.24,kly:.42,flx:-.30,fly:.70,krx:.26,kry:.42,frx:.32,fry:.70}),
 drive:t=>pst({hx:-.04,hy:-.11,sx:-.10,alx:.02,aly:.22,blx:.26,bly:.12,arx:.12,ary:.24,brx:.34,bry:.20,klx:.18,flx:.42,krx:.24,frx:.50}),
 hike:t=>{const q=pwlk();return Object.assign(q,{hx:.06,sx:.02,arx:.22,ary:.06,brx:.40+.05*Math.sin(PET.f),bry:.10})},
 sneak:t=>{const s=Math.sin(PET.f*.8),q=u=>Math.max(0,u);return pj({hx:.16,hy:-.22,sx:.08,sy:.02,px:-.06,py:.32,alx:.12,aly:.12,blx:.30,bly:-.02+.05*s,arx:.24,ary:.12,brx:.40,bry:-.04-.05*s,klx:-.06+.16*q(s),kly:.50-.12*q(s),flx:-.12+.26*q(s),fly:.72-.16*q(s),krx:-.06+.16*q(-s),kry:.50-.12*q(-s),frx:-.12+.26*q(-s),fry:.72-.16*q(-s)})},
 moon:t=>{const s=Math.sin(PET.f*.55);return pj({hx:.06,hy:-.32,sx:.02,px:-.04,alx:-.18,aly:.10,blx:-.06-.16*s,bly:.24,arx:.20,ary:.08,brx:.14+.18*s,bry:.22,klx:-.04+.14*s,kly:.47,flx:-.02+.24*s,fly:.72-(s<0?.03:0),krx:-.04-.14*s,kry:.45,frx:-.02-.24*s,fry:.72-(s>0?.03:0)})},
 skate:t=>{const s=Math.sin(PET.f*.42);return pj({hx:.18,hy:-.26,sx:.10,sy:-.02,px:-.06,py:.28,alx:-.10,aly:.10,blx:-.34+.30*s,bly:.10,arx:.18,ary:.10,brx:.34-.30*s,bry:.08,klx:.08,kly:.46,flx:.02+.10*s,krx:-.12-.12*s,kry:.46,frx:-.26-.24*s,fry:.66})},
 chin:t=>{const u=PET.cu||0;return pj({hy:-.26,sy:-.02,py:.30,alx:-.24-.10*u,aly:-.40+.34*u,blx:-.20,bly:-.80+.58*u,arx:.24+.10*u,ary:-.40+.34*u,brx:.20,bry:-.80+.58*u,klx:-.07,kly:.52,flx:-.12,fly:.74,krx:.07,kry:.52,frx:.04,fry:.76})}});
/* 통째로 뒤집는 자세(오른쪽을 보고 그려 둔 것) */
const PMX=new Set('read write drink eat phone brush box squat situp plank tree knock photo wipe water kick scope fish umb fan plant idea sneeze bow magn gift tv ropec ride drive hike sneak moon skate guit blow sweep wind warm gaze paint pat throwr wumb'.split(' ')),PHOT={box:1,skip:1,jack:1,hike:1,sneak:1,moon:1,skate:1,wheel:1,hands:1,clap:1,ropec:1,chin:1,juggle:1,kick:1,brush:1,shiver:1,sweep:1,wind:1,pat:1,throwr:1,guit:1,write:1,wumb:1};
/* 흩어지는 음표 */
function pnotes(c,t){for(let i=0;i<3;i++){const z=(t*.45+i*.34)%1,s=i%2?1:-1;c.save();c.globalAlpha=Math.sin(z*Math.PI);pat(c,s*(.62+.24*z)+.05*Math.sin(z*9),-.30-z*.72,.18*Math.sin(z*7),()=>{const k=[PQ.mint,PQ.yel,PQ.pink][i];c.fillStyle=k;c.strokeStyle=k;c.lineWidth=.045;c.beginPath();c.ellipse(-.03,.09,.065,.048,-.3,0,7);c.fill();c.beginPath();c.moveTo(.03,.08);c.lineTo(.03,-.13);c.quadraticCurveTo(.13,-.10,.12,-.01);c.stroke()});c.restore()}}
/* ── 소품 ── b = 사람 뒤, f = 사람 앞. J 마디, t 지난 초, q 걸음 */
const PRP={
 book:{f:(c,J,t)=>{const x=(J.blx+J.brx)/2,y=(J.bly+J.bry)/2-.05,u=t%1.5,p=u>1.1?(u-1.1)/.4:0;pat(c,x,y,-.10,()=>{pjf(c,'M-.02 .16L-.27 .10L-.27 -.15L0 -.09L.27 -.15L.27 .10L.02 .16Z',PQ.red);c.fillStyle='#FBF8FF';c.fill(p2('M0 .12L-.23 .06L-.23 -.16L0 -.10ZM0 .12L.23 .06L.23 -.16L0 -.10Z'));c.strokeStyle='#B9B2DA';c.lineWidth=.022;c.stroke(p2('M-.18 -.07L-.05 -.04M-.18 0L-.05 .03M.05 -.04L.18 -.07M.05 .03L.18 0M0 -.10V.12'));if(p){const z=Math.cos(p*Math.PI);c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.moveTo(0,.11);c.lineTo(.22*z,.05-.10*Math.sin(p*Math.PI));c.lineTo(.22*z,-.17-.10*Math.sin(p*Math.PI));c.lineTo(0,-.10);c.fill();c.strokeStyle='#C9C2E6';c.lineWidth=.015;c.stroke()}})}},
 pad:{f:(c,J,t)=>{pat(c,J.blx+.10,J.bly-.04,-.16,()=>{c.fillStyle='#FBF8FF';c.strokeStyle='#8E86C4';c.lineWidth=.035;const q=p2('M-.16 -.12H.18V.13H-.16Z');c.fill(q);c.stroke(q);c.strokeStyle='#7A73D6';c.lineWidth=.026;c.lineCap='round';for(let i=0;i<3;i++){const u=pc01((t%2.4)/.8-i);if(u>0){c.beginPath();c.moveTo(-.11,-.06+i*.07);c.lineTo(-.11+.23*u,-.06+i*.07);c.stroke()}}});pjs(c,'M'+J.brx.toFixed(2)+' '+J.bry.toFixed(2)+'l.09 -.17',.06,PQ.yel)}},
 mug:{f:(c,J,t)=>{const u=ppl(t%2.6,.4,.8)-ppl(t%2.6,1.6,2);pat(c,J.brx+.03,J.bry-.03,-.7*u,()=>{pjs(c,'M.09 -.05q.11 .05 0 .12',.045,PQ.white);pjf(c,'M-.09 -.10H.09L.075 .11H-.075Z',PQ.white);c.fillStyle='#8A5A3C';c.fillRect(-.075,-.095,.15,.03)});if(u<.3)for(let i=0;i<2;i++){const z=(t*.7+i*.5)%1;c.strokeStyle='rgba(255,255,255,'+(.5*(1-z)*(1-u*3)).toFixed(2)+')';c.lineWidth=.03;c.lineCap='round';c.beginPath();c.moveTo(J.brx-.02+i*.07,J.bry-.17-z*.2);c.quadraticCurveTo(J.brx+.05+i*.07,J.bry-.23-z*.2,J.brx-.02+i*.07,J.bry-.29-z*.2);c.stroke()}}},
 bowl:{f:(c,J,t)=>{pjs(c,'M'+J.brx.toFixed(2)+' '+J.bry.toFixed(2)+'l-.09 -.03',.05,PQ.metal);pat(c,J.blx+.04,J.bly,0,()=>{pjf(c,'M-.17 -.05H.17Q.15 .12 0 .12T-.17 -.05Z',PQ.blue);c.fillStyle='#FFF7E6';c.beginPath();c.ellipse(0,-.05,.155,.045,0,0,7);c.fill()});for(let i=0;i<2;i++){const z=(t*.6+i*.5)%1;c.fillStyle='rgba(255,255,255,'+(.3*(1-z)).toFixed(2)+')';c.beginPath();c.arc(J.blx+.01+i*.08,J.bly-.14-z*.22,.03+.03*z,0,7);c.fill()}}},
 cell:{f:(c,J,t)=>{pat(c,J.brx+.02,J.bry-.03,.18,()=>pjf(c,'M-.045 -.12H.045V.12H-.045Z',PQ.ink));const n=Math.floor(t/.4)%4;c.fillStyle='rgba(255,255,255,.95)';const q=p2('M.42 -.86H.98Q1.08 -.86 1.08 -.76V-.62Q1.08 -.52 .98 -.52H.62L.46 -.38L.50 -.52H.42Q.32 -.52 .32 -.62V-.76Q.32 -.86 .42 -.86Z');c.fill(q);for(let i=0;i<3;i++){c.fillStyle=i<n?'#7A73D6':'#D5D0EE';c.beginPath();c.arc(.52+i*.18,-.69,.05,0,7);c.fill()}}},
 tooth:{f:(c,J,t)=>{pjs(c,'M'+J.brx.toFixed(2)+' '+J.bry.toFixed(2)+'L'+(J.brx-.17).toFixed(2)+' '+(J.bry-.01).toFixed(2),.05,PQ.sky);for(let i=0;i<4;i++){const z=(t*.8+i*.27)%1;c.fillStyle='rgba(255,255,255,'+(.9*(1-z)).toFixed(2)+')';c.beginPath();c.arc(J.hx+.05+.10*Math.sin(i*2.4),J.hy+.12-z*.34,.025+.035*z,0,7);c.fill()}}},
 head:{f:(c,J,t)=>{const x=J.hx,y=J.hy,r=.23;pjs(c,'M'+(x-r).toFixed(2)+' '+y.toFixed(2)+'A'+r+' '+r+' 0 0 1 '+(x+r).toFixed(2)+' '+y.toFixed(2),.07,PQ.vio);pjb(c,x-r,y+.03,.075,PQ.pink);pjb(c,x+r,y+.03,.075,PQ.pink);pnotes(c,t)}},
 db:{f:(c,J)=>[[J.blx,J.bly],[J.brx,J.bry]].forEach(q=>pat(c,q[0],q[1],0,()=>{pjs(c,'M-.13 0H.13',.055,PQ.metal);pjs(c,'M-.13 -.07V.07M.13 -.07V.07',.075,PQ.vio)}))},
 skipr:{b:(c,J,t)=>prope(c,J,t,0),f:(c,J,t)=>prope(c,J,t,1)},
 zz:{f:(c,J,t)=>{for(let i=0;i<3;i++){const z=(t*.42+i*.34)%1;ptx(c,'z',-.30+z*.36+.05*Math.sin(z*8),-.42-z*.92,.26+.16*z,PET.Lt?'#7B70BE':'#D9D2FF',Math.sin(z*Math.PI))}}},
 cam:{f:(c,J,t)=>{pat(c,(J.blx+J.brx)/2,(J.bly+J.bry)/2-.03,0,()=>{pjf(c,'M-.17 -.10H-.07L-.04 -.15H.05L.08 -.10H.17V.10H-.17Z',PQ.ink);pjb(c,0,.0,.07,PQ.sky)});const f=t%1.5,a=f>1.02?Math.max(0,1-(f-1.02)/.32):0;if(a>0){const x=(J.blx+J.brx)/2+.12,y=(J.bly+J.bry)/2-.10,g=c.createRadialGradient(x,y,0,x,y,1.5*(.6+.4*a));g.addColorStop(0,'rgba(255,255,255,'+(.95*a).toFixed(2)+')');g.addColorStop(.3,'rgba(255,255,255,'+(.4*a).toFixed(2)+')');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,1.5,0,7);c.fill();psp(c,x,y,.5*a,'#fff',a)}}},
 rag:{f:(c,J,t)=>{pat(c,J.brx,J.bry-.02,.3*Math.sin(t*6),()=>pjf(c,'M-.12 -.06Q-.04 -.12 .10 -.07Q.15 .03 .09 .09Q-.03 .06 -.11 .08Z',PQ.sky));[[.70,-.60],[.24,-.72],[.86,-.22]].forEach((q,i)=>{const z=(t*.9+i*.33)%1;psp(c,q[0],q[1],.15*Math.sin(z*Math.PI),'#FFFFFF',Math.sin(z*Math.PI))})}},
 can:{f:(c,J,t)=>{const u=ppl(t,.3,.8),g=ppl(t,1.1,2.6);pat(c,J.brx+.08,J.bry,.42*u,()=>{pjs(c,'M-.12 -.02Q-.20 -.16 -.02 -.15',.04,PQ.mint);pjf(c,'M-.13 -.08H.11V.12H-.13Z',PQ.mint);pjs(c,'M.10 .04L.27 -.09',.055,PQ.mint)});const X=1.30;if(u>.8&&t<3.2)for(let i=0;i<5;i++){const z=(t*1.9+i*.2)%1;c.fillStyle='rgba(143,227,245,'+(1-z*.5).toFixed(2)+')';c.beginPath();c.arc(J.brx+.38+(X-J.brx-.44)*z,J.bry-.02+(.50-J.bry)*z*z,.032,0,7);c.fill()}const h=.10+.62*g,w=.03*Math.sin(t*2);pjs(c,'M'+X+' .70q'+w.toFixed(3)+' '+(-h*.6).toFixed(2)+' 0 '+(-h).toFixed(2),.07,PQ.grn);c.fillStyle='rgba(120,82,56,.95)';c.beginPath();c.ellipse(X,.70,.20,.055,0,Math.PI,0);c.fill();[-1,1].forEach(q=>{const k=pss(g*1.5-.35);if(k>0)pat(c,X,.70-h,0,()=>{c.scale(q*k*1.35,k*1.35);pjf(c,'M0 0Q.05 -.17 .22 -.17Q.21 0 0 0Z',PQ.grn)})})}},
 jug:{f:(c,J,t)=>{for(let i=0;i<3;i++){const T=.67*2,z=((t+i*T/3)%T)/T,h=z<.5?z*2:(z-.5)*2,a=z<.5?1:-1;pjb(c,a*(.32-.64*h),.06-4*.72*h*(1-h),.085,[PQ.red,PQ.mint,PQ.yel][i],.3)}}},
 ball:{f:(c,J,t)=>{const z=(t%.9)/.9,h=4*z*(1-z),y=.62-.95*h;pat(c,.44+.02*Math.sin(t*3),y,t*5,()=>{pjb(c,0,0,.12,PQ.white);c.fillStyle='#4A4470';for(let i=0;i<5;i++){const a=i*1.2566;c.beginPath();c.arc(.075*Math.cos(a),.075*Math.sin(a),.022,0,7);c.fill()}c.beginPath();c.arc(0,0,.03,0,7);c.fill()})}},
 scop:{f:(c,J,t)=>{pjs(c,'M.46 .10L.34 .74M.46 .10L.62 .74M.46 .10L.48 .72',.05,PQ.wood);pat(c,.46,-.02,-.52,()=>{pjs(c,'M-.22 0H.26',.15,PQ.vio);pjs(c,'M.20 0H.32',.20,PQ.yel)});const z=.5+.5*Math.sin(t*5);psp(c,1.18,-1.04,.20+.10*z,'#FFF3C4');psp(c,.86,-1.24,.10+.05*(1-z),'#CFE6FF');psp(c,1.38,-.62,.09+.05*z,'#FFFFFF')}},
 rod:{f:(c,J,t)=>{const u=ppl(t,2.5,2.75)*(1-ppl(t,3.0,3.4)),g=ppl(t,2.75,3.2),tx=1.02-.10*u-.12*g,ty=-.36-.34*u-.10*g;pjs(c,'M'+J.brx.toFixed(2)+' '+J.bry.toFixed(2)+'Q'+(.62-.04*u).toFixed(2)+' '+(-.12-.24*u).toFixed(2)+' '+tx.toFixed(2)+' '+ty.toFixed(2),.05,PQ.wood);const wob=t>2.1&&t<2.5?.10*Math.sin(t*40):.02*Math.sin(t*3),ly=t<.5?.2+1.5*ppl(t,0,.5):1.72+wob-2.3*g,lx=tx+.10*(1-g);c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=.02;c.beginPath();c.moveTo(tx,ty);c.quadraticCurveTo(tx+.06,(ty+ly)/2,lx,ly);c.stroke();if(t<2.5){pjb(c,lx,ly,.07,PQ.red)}else psp(c,lx,ly+.10,.26,'#FFE27A')}},
 umbr:{f:(c,J,t,q)=>pumb(c,J.brx,J.bry,q&&q.z!=null?q.z:1,q&&q.cl||PQ.red)},
 rain:{b:(c,J,t)=>{for(let i=0;i<16;i++){const z=(t*1.5+i*.37)%1,x=-1.5+((i*.71)%1)*3,y=-1.9+z*2.75;if(Math.abs(x)<.72&&y>-1.02)continue;c.strokeStyle='rgba(160,215,255,.8)';c.lineWidth=.035;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x-.03,y+.16);c.stroke()}},f:(c,J)=>pumb(c,J.brx,J.bry,1,PQ.blue)},
 flakes:{f:(c,J,t)=>{for(let i=0;i<10;i++){const z=(t*.34+i*.31)%1,x=-1.4+((i*.61)%1)*2.8+.10*Math.sin(t*2+i);c.save();c.globalAlpha=Math.sin(z*Math.PI);pat(c,x,-1.6+z*2.4,t+i,()=>{c.strokeStyle='#fff';c.lineWidth=.028;c.lineCap='round';const r=.07+.03*(i%3);for(let k=0;k<3;k++){const a=k*1.047;c.beginPath();c.moveTo(-r*Math.cos(a),-r*Math.sin(a));c.lineTo(r*Math.cos(a),r*Math.sin(a));c.stroke()}});c.restore()}}},
 puff:{f:(c,J,t)=>{for(let i=0;i<2;i++){const z=(t*.55+i*.5)%1;c.fillStyle='rgba(236,243,255,'+(.95*(1-z)).toFixed(2)+')';c.beginPath();c.arc(J.hx+.28+z*.60,J.hy+.05-z*.12,.07+.13*z,0,7);c.fill()}}},
 fanp:{f:(c,J,t)=>{pat(c,J.brx,J.bry,-.5+.35*Math.sin(t*17),()=>{pjs(c,'M0 .10V-.02',.05,PQ.wood);pjf(c,'M0 -.02C-.22 -.04 -.22 -.34 0 -.34S.22 -.04 0 -.02Z',PQ.sky)});const z=(t*.8)%1;c.fillStyle='rgba(143,215,255,'+(1-z).toFixed(2)+')';c.beginPath();c.ellipse(J.hx-.22,J.hy-.02+z*.3,.035,.055,0,0,7);c.fill()}},
 flag:{f:(c,J,t)=>{const u=ppl(t,.15,.55),x=.58,y0=.76,h=1.28;pjs(c,'M'+x+' '+(y0-.10*(1-u)).toFixed(2)+'V'+(y0-h-.10*(1-u)).toFixed(2),.06,PQ.metal);const w=.10*Math.sin(t*7),y=y0-h-.10*(1-u)+.03;c.save();c.translate(x,y);const f=new Path2D();f.moveTo(0,0);f.bezierCurveTo(.18,-.08+w,.34,.10-w,.54,.02+w*.6);f.lineTo(.52,.34+w*.6);f.bezierCurveTo(.34,.42-w,.18,.24+w,0,.32);f.closePath();const C=pcOf(PQ.mint,0);c.fillStyle=C.c;c.fill(f);c.strokeStyle=C.b;c.lineWidth=.045;c.stroke(f);c.strokeStyle='#fff';c.lineWidth=.05;c.lineJoin=c.lineCap='round';c.beginPath();c.moveTo(.12,.25+w*.4);c.lineTo(.25,.09+w*.1);c.lineTo(.38,.25-w*.1);c.stroke();c.restore();if(t>.55&&t<1.1){const z=(t-.55)/.55;for(let i=0;i<5;i++)psp(c,x+(i-2)*.16*(.4+z),.70-.22*z*Math.abs(2-i%5+.4),.10*(1-z),'#FFF3C4')}}},
 bulb:{f:(c,J,t)=>{const u=ppl(t,1.05,1.25);if(u<=0){const n=Math.floor(t/.28)%4;for(let i=0;i<n;i++){c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.arc(-.18+i*.18,-1.22,.055,0,7);c.fill()}return}pat(c,.02,-1.34,0,()=>{const g=c.createRadialGradient(0,0,.05,0,0,.62);g.addColorStop(0,'rgba(255,226,122,.75)');g.addColorStop(1,'rgba(255,226,122,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,.62,0,7);c.fill();pjb(c,0,-.03,.20,PQ.yel);pjs(c,'M-.07 .20H.07M-.05 .27H.05',.05,PQ.metal);for(let i=0;i<6;i++){const a=-Math.PI+i*Math.PI/5;c.strokeStyle='#FFE8B4';c.lineWidth=.04;c.lineCap='round';c.beginPath();c.moveTo(.29*Math.cos(a),-.03+.29*Math.sin(a));c.lineTo(.39*Math.cos(a),-.03+.39*Math.sin(a));c.stroke()}},.6+.4*u+.12*Math.sin(pc01((t-1.05)/.35)*Math.PI))}},
 choo:{f:(c,J,t)=>{if(t<1.15||t>1.75)return;const z=(t-1.15)/.6;for(let i=0;i<8;i++){const a=-.55+i*.16;c.fillStyle='rgba(200,235,255,'+(1-z).toFixed(2)+')';c.beginPath();c.arc(.30+Math.cos(a)*(.15+1.0*z),-.18+Math.sin(a)*(.15+1.0*z),.05*(1-z*.5),0,7);c.fill()}}},
 glass:{f:(c,J,t)=>{const x=J.brx+.10,y=J.bry-.10;pjs(c,'M'+J.brx.toFixed(2)+' '+J.bry.toFixed(2)+'L'+x.toFixed(2)+' '+y.toFixed(2),.06,PQ.wood);c.fillStyle='rgba(190,230,255,.30)';c.beginPath();c.arc(x+.10,y-.11,.17,0,7);c.fill();pjs(c,'M'+(x-.07).toFixed(2)+' '+(y-.11).toFixed(2)+'a.17 .17 0 1 0 .34 0a.17 .17 0 1 0 -.34 0',.055,PQ.metal);c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=.03;c.beginPath();c.arc(x+.10,y-.11,.11,3.5,4.5);c.stroke()}},
 box:{f:(c,J,t)=>{const o=ppl(t,1.6,1.85),x=.40;pat(c,x,.56,0,()=>{pjf(c,'M-.19 -.12H.19V.18H-.19Z',PQ.red);pjs(c,'M0 -.12V.18',.06,PQ.yel)});pat(c,x+.30*o,.40-.55*o+.4*o*o,1.4*o,()=>{pjf(c,'M-.22 -.05H.22V.05H-.22Z',PQ.red);pjs(c,'M0 -.05Q-.14 -.20 -.12 -.06M0 -.05Q.14 -.20 .12 -.06',.05,PQ.yel)});if(o>0){const z=pc01((t-1.6)/1.2);psp(c,x,.40-1.0*pss(z*1.3),.30*Math.min(1,z*4),'#FFE27A');for(let i=0;i<9;i++){const a=-Math.PI*(.1+.8*i/8),r=.95*Math.sqrt(z);c.fillStyle=[PQ.mint,PQ.yel,PQ.pink,PQ.sky][i%4];c.globalAlpha=1-z;c.beginPath();c.arc(x+Math.cos(a)*r,.36+Math.sin(a)*r+.5*z*z,.045,0,7);c.fill()}c.globalAlpha=1}}},
 cake:{f:(c,J,t)=>{const o=ppl(t,2.2,2.4);pat(c,.42,.58,0,()=>{pjf(c,'M-.24 -.05H.24V.17H-.24Z','#FFD9E6');pjf(c,'M-.24 -.05H.24V.03Q.18 .10 .12 .03T0 .03T-.12 .03T-.24 .03Z',PQ.pink);pjs(c,'M0 -.07V-.22',.05,PQ.sky)});if(o<1){c.save();c.globalAlpha=1-o;pat(c,.42,.28+.01*Math.sin(t*20),0,()=>{const g=c.createRadialGradient(0,0,0,0,0,.3);g.addColorStop(0,'rgba(255,209,102,.7)');g.addColorStop(1,'rgba(255,209,102,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,.3,0,7);c.fill();c.fillStyle='#FFB347';c.beginPath();c.ellipse(0,0,.035,.07,0,0,7);c.fill()});c.restore()}else for(let i=0;i<8;i++){const z=pc01((t-2.3)/1.1),a=-Math.PI*i/7;psp(c,.42+Math.cos(a)*z*.8,.2+Math.sin(a)*z*.9,.11*(1-z),[PQ.yel,PQ.mint,PQ.pink][i%3])}}},
 medal:{f:(c,J,t)=>{pjs(c,'M'+(J.sx-.09).toFixed(2)+' '+(J.sy-.02).toFixed(2)+'L'+J.sx.toFixed(2)+' '+(J.sy+.20).toFixed(2)+'L'+(J.sx+.09).toFixed(2)+' '+(J.sy-.02).toFixed(2),.045,PQ.red);pjb(c,J.sx,J.sy+.24,.10,PQ.yel,.5);const z=(t*.8)%1;psp(c,J.sx+.07,J.sy+.17,.14*Math.sin(z*Math.PI),'#fff',Math.sin(z*Math.PI))}},
 wheel:{f:(c,J,t)=>{pat(c,(J.blx+J.brx)/2+.03,(J.bly+J.bry)/2,.22*Math.sin(t*3),()=>{c.save();c.scale(.45,1);pjs(c,'M-.21 0a.21 .21 0 1 0 .42 0a.21 .21 0 1 0 -.42 0M-.20 0H.20',.06,PQ.vio);c.restore()});for(let i=0;i<3;i++){const z=(t*1.6+i*.33)%1;c.fillStyle='rgba(225,230,255,'+(.55*(1-z)).toFixed(2)+')';c.beginPath();c.arc(-1.02-z*.55,.66-z*.22,.06+.10*z,0,7);c.fill()}}},
 pack:{b:(c,J)=>pat(c,J.sx-.17,J.sy+.16,0,()=>{pjf(c,'M-.13 -.15Q-.13 -.22 -.05 -.22H.06Q.12 -.22 .12 -.15V.14Q.12 .20 .05 .20H-.07Q-.13 .20 -.13 .14Z',PQ.org);pjs(c,'M-.10 -.27H.10',.09,PQ.mint)}),f:(c,J)=>pjs(c,'M'+(J.brx+.02).toFixed(2)+' '+(J.bry-.12).toFixed(2)+'L'+(J.brx+.10).toFixed(2)+' .74',.05,PQ.wood)},
 bal:{b:(c,J,t,q)=>{const z=q&&q.z!=null?q.z:1,k=q&&q.cl||PQ.pink;if(q&&q.pop!=null){const u=pc01((q.t-q.pop)/.4);for(let i=0;i<9;i++){const a=i*.698;pat(c,Math.cos(a)*u*.95,-1.92+Math.sin(a)*u*.9+.5*u*u,a,()=>{c.fillStyle=k;c.globalAlpha=1-u;c.beginPath();c.ellipse(0,0,.10,.05,0,0,7);c.fill()})}return}if(z<=0)return;const s=.05*Math.sin(t*2.2);c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=.024;c.beginPath();c.moveTo(0,-.82);c.quadraticCurveTo(-.07+s,-1.05,s,-1.92+.66*z);c.stroke();pat(c,s,-1.92+.10*(1-z),0,()=>{const C=pcOf(k,0),g=c.createRadialGradient(-.18,-.22,.05,0,0,.74);g.addColorStop(0,C.e);g.addColorStop(.35,C.d);g.addColorStop(.8,C.c);g.addColorStop(1,C.b);c.globalAlpha=.94;c.fillStyle=g;c.beginPath();c.ellipse(0,0,.58,.66,0,0,7);c.fill();c.fillStyle=C.b;c.fill(p2('M-.07 .74L0 .62L.07 .74Z'));c.globalAlpha=1;c.fillStyle='rgba(255,255,255,.85)';c.beginPath();c.ellipse(-.22,-.28,.13,.20,.6,0,7);c.fill()},Math.max(.05,z))}},
 guitar:{m:(c,J,t)=>pat(c,.04,.36,-.52,()=>{pjs(c,'M.10 0H.60',.055,PQ.wood);pjs(c,'M.60 -.035V.035',.09,PQ.ink);pjf(c,'M-.24 0C-.24 -.17 -.06 -.17 -.02 -.10C.03 -.13 .16 -.12 .16 0C.16 .12 .03 .13 -.02 .10C-.06 .17 -.24 .17 -.24 0Z',PQ.org);c.fillStyle='#2B2146';c.beginPath();c.arc(-.02,0,.045,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=.012;c.beginPath();c.moveTo(-.15,-.012);c.lineTo(.58,-.012);c.moveTo(-.15,.014);c.lineTo(.58,.014);c.stroke()}),f:(c,J,t)=>pnotes(c,t)},
 bub:{f:(c,J,t)=>{pjs(c,'M'+J.brx.toFixed(2)+' '+J.bry.toFixed(2)+'l.10 -.09',.045,PQ.pink);c.strokeStyle=PQ.pink;c.lineWidth=.03;c.beginPath();c.arc(J.brx+.15,J.bry-.14,.065,0,7);c.stroke();for(let i=0;i<6;i++){const z=(t*.27+i/6)%1,q=.07+.10*((i*.37)%1),x=J.brx+.20+1.05*z+.10*Math.sin(z*7+i),y=J.bry-.16-1.25*z*z-.25*z,o=Math.min(1,z*8)*Math.min(1,(1-z)*5);if(z>.965){psp(c,x,y,q*1.6,'#fff',(1-z)*22);continue}c.save();c.globalAlpha=o;const g=c.createRadialGradient(x-q*.3,y-q*.3,0,x,y,q);g.addColorStop(0,'rgba(255,255,255,.10)');g.addColorStop(.7,'rgba(174,158,255,.16)');g.addColorStop(1,'rgba(143,227,245,.70)');c.fillStyle=g;c.beginPath();c.arc(x,y,q,0,7);c.fill();c.strokeStyle=['rgba(255,190,220,.9)','rgba(170,240,255,.9)','rgba(200,190,255,.9)'][i%3];c.lineWidth=.018;c.stroke();c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.ellipse(x-q*.38,y-q*.42,q*.24,q*.14,-.7,0,7);c.fill();c.restore()}}},
 broom:{f:(c,J,t)=>{const s=Math.sin(t*5),x=.86+.10*s;pjs(c,'M'+(J.blx-.05).toFixed(2)+' '+(J.bly-.14).toFixed(2)+'L'+x.toFixed(2)+' .50',.05,PQ.wood);pat(c,x,.50,-.40+.12*s,()=>{pjf(c,'M-.07 -.02H.07L.17 .20H-.17Z',PQ.yel);pjs(c,'M-.07 0H.07',.05,PQ.red)});for(let i=0;i<3;i++){const z=(t*1.1+i*.33)%1;c.fillStyle='rgba(222,214,240,'+(.6*(1-z)).toFixed(2)+')';c.beginPath();c.arc(1.05+z*.42+.04*i,.62-z*.20,.04+.07*z,0,7);c.fill()}}},
 aura:{b:(c,J,t)=>{for(let i=0;i<2;i++){const z=(t*.36+i*.5)%1;c.strokeStyle='rgba(174,158,255,'+(.55*(1-z)*Math.min(1,z*5)).toFixed(2)+')';c.lineWidth=.05*(1-z)+.012;c.beginPath();c.arc(0,.08,.35+1.05*z,0,7);c.stroke()}},f:(c,J,t)=>{for(let i=0;i<4;i++){const z=(t*.3+i*.25)%1;psp(c,-.8+i*.53,.2-z*1.2,.07*Math.sin(z*Math.PI),'#E4DCFF',Math.sin(z*Math.PI))}}},
 crown:{f:(c,J,t)=>{pjs(c,'M.98 0H1.08',.12,PQ.metal);pjf(c,'M1.06 -.17Q1.06 -.20 1.09 -.20H1.21Q1.24 -.20 1.24 -.17V.17Q1.24 .20 1.21 .20H1.09Q1.06 .20 1.06 .17Z',PQ.yel);c.save();c.beginPath();c.rect(1.06,-.20,.18,.40);c.clip();c.strokeStyle='rgba(120,74,0,.55)';c.lineWidth=.022;const q=(t*3.6/6.28*.5)%1;for(let i=-1;i<6;i++){const y=-.20+(i+q)*.075;c.beginPath();c.moveTo(1.06,y);c.lineTo(1.24,y);c.stroke()}c.restore();const z=(t*1.15)%1;psp(c,1.38,-.24,.10*Math.sin(z*Math.PI),'#FFF3C4',Math.sin(z*Math.PI))}},
 fire:{f:(c,J,t)=>{const X=1.44;c.save();c.translate(0,-.28);let g=c.createRadialGradient(X,.72,.05,X,.72,1.35);g.addColorStop(0,'rgba(255,176,84,'+(.34+.05*Math.sin(t*9)).toFixed(2)+')');g.addColorStop(1,'rgba(255,150,60,0)');c.fillStyle=g;c.beginPath();c.arc(X,.72,1.35,0,7);c.fill();pjs(c,'M'+(X-.26)+' .98L'+(X+.24)+' .88M'+(X+.26)+' .98L'+(X-.24)+' .88',.10,'#9A6A48');[[.27,.72,'#FF7A4D'],[.18,.52,'#FFB347'],[.09,.30,'#FFF0B0']].forEach((q,i)=>{const h=q[1]*(1+.10*Math.sin(t*(11+i*3)+i)),w=q[0],k=.06*Math.sin(t*(7+i)+i*2);c.fillStyle=q[2];c.beginPath();c.moveTo(X-w,.88);c.bezierCurveTo(X-w*1.1,.88-h*.45,X-w*.2+k,.88-h*.55,X+k*1.6,.88-h);c.bezierCurveTo(X+w*.3+k,.88-h*.6,X+w*1.15,.88-h*.42,X+w,.88);c.quadraticCurveTo(X,.98,X-w,.88);c.fill()});for(let i=0;i<4;i++){const z=(t*.7+i*.25)%1;c.fillStyle='rgba(255,200,110,'+(1-z).toFixed(2)+')';c.beginPath();c.arc(X+.18*Math.sin(i*2.1+z*5),.55-z*.95,.024,0,7);c.fill()}c.restore();pjs(c,'M'+J.brx.toFixed(2)+' '+J.bry.toFixed(2)+'L1.12 .12',.035,PQ.wood);const m=ppl(t,1.5,4.5);pjb(c,1.16,.11,.075,m<.5?PQ.white:'#F0C38E')}},
 snow:{f:(c,J,t)=>{c.save();c.translate(0,-.30);const X=1.40,a=ppl(t,.2,.9),b=ppl(t,1.3,1.9),h=ppl(t,2.3,2.7),e=ppl(t,3,3.2);if(a>0)pjb(c,X,1-.36*a,.37*a,'#F4F7FF');if(b>0)pjb(c,X,.40+.02*(1-b)-.10*b+.10,.26*b,'#F4F7FF');if(h>0)pjb(c,X,.02,.19*h,'#F4F7FF');if(e>0){c.globalAlpha=e;c.fillStyle='#2B2146';[[X-.07,-.01,.022],[X+.05,-.01,.022],[X,.36,.026],[X,.50,.026]].forEach(q=>{c.beginPath();c.arc(q[0],q[1],q[2],0,7);c.fill()});pjs(c,'M'+(X-.01)+' .04l-.13 .03',.04,PQ.org);pjs(c,'M'+(X-.22)+' .40l-.24 -.16M'+(X+.22)+' .40l.24 -.18',.035,'#9A6A48');pjs(c,'M'+(X-.19)+' .16Q'+X+' .25 '+(X+.19)+' .16M'+(X+.13)+' .20l.05 .20',.075,PQ.red);c.globalAlpha=1}c.restore()}},
 met:{b:(c,J,t)=>{[[-1.5,-1.9,2.7,.8,1.0],[1.3,-2.1,-2.3,.9,2.0]].forEach((q,i)=>{const u=((t%3.6)-q[4])/.62;if(u<=0||u>=1.35)return;const p=Math.min(1,u),x=q[0]+q[2]*p,y=q[1]+q[3]*p,a=u>1?1-(u-1)/.35:1,L=.85*Math.min(1,p*2),n=Math.hypot(q[2],q[3]),g=c.createLinearGradient(x,y,x-q[2]/n*L,y-q[3]/n*L);g.addColorStop(0,'rgba(255,255,255,'+a.toFixed(2)+')');g.addColorStop(1,'rgba(174,158,255,0)');c.strokeStyle=g;c.lineWidth=.05;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x-q[2]/n*L,y-q[3]/n*L);c.stroke();psp(c,x,y,.16*a,'#FFF9DC',a)});[[-1.2,-1.1],[-.5,-1.6],[.4,-1.35],[1.2,-1.5],[1.5,-.8]].forEach((q,i)=>{const z=.5+.5*Math.sin(t*2.4+i*1.7);psp(c,q[0],q[1],.05+.05*z,'#CFE6FF',.35+.6*z)})}},
 easel:{f:(c,J,t)=>{pjs(c,'M.92 .10L.78 .70M1.36 .10L1.52 .70M1.14 .1V.68',.05,PQ.wood);pat(c,1.14,-.18,0,()=>{c.fillStyle='#FBF8FF';c.strokeStyle='#8E86C4';c.lineWidth=.045;const q=p2('M-.40 -.34H.40V.34H-.40Z');c.fill(q);c.stroke(q);c.save();c.clip(q);const a=ppl(t,.3,2.0),b=ppl(t,2.2,3.0),e=ppl(t,3.1,4.6);if(b>0)pjb(c,.18,-.13,.10*b,PQ.yel);if(a>0){c.beginPath();c.rect(-.40,-.40,.80*a,.80);c.clip();c.fillStyle='#54D6B4';c.fill(p2('M-.40 .34L-.16 -.10L.02 .12L.14 .0L.40 .34Z'));c.fillStyle='#8F7BFF';c.globalAlpha=e;c.fill(p2('M-.40 .34L-.40 .18Q-.1 .10 .1 .22T.40 .20V.34Z'))}c.restore()});pjs(c,'M'+J.brx.toFixed(2)+' '+J.bry.toFixed(2)+'l.16 -.05',.04,PQ.wood)}},
 stars:{f:(c,J,t)=>{for(let i=0;i<3;i++){const a=t*5+i*2.094;psp(c,J.hx+.34*Math.cos(a),J.hy-.24+.10*Math.sin(a),.09,'#FFE27A')}}},
 tick:{f:(c,J,t)=>{const q=t%1.7;[.25,.5,.75].forEach(a=>{const z=(q-a)/.38;if(z>0&&z<1){c.strokeStyle='rgba(255,255,255,'+(.8*(1-z)).toFixed(2)+')';c.lineWidth=.04;c.beginPath();c.arc(J.brx,J.bry,.14+.30*z,0,7);c.stroke()}})}}};
/* 우산: z = 펴진 정도 · 줄넘기 줄: 손에서 손으로, 돌아가는 각에 따라 앞뒤로 */
function pumb(c,x,y,z,k){const h=y-.98;pjs(c,'M'+x.toFixed(2)+' '+(y+.16).toFixed(2)+'V'+h.toFixed(2),.05,PQ.metal);pat(c,x,h,0,()=>{const w=.80*(.18+.82*z),q='M'+(-w).toFixed(3)+' .16Q'+(-w*.9).toFixed(3)+' -.34 0 -.38Q'+(w*.9).toFixed(3)+' -.34 '+w.toFixed(3)+' .16Q'+(w*.83).toFixed(3)+' .05 '+(w*.5).toFixed(3)+' .14Q'+(w*.25).toFixed(3)+' .04 0 .14Q'+(-w*.25).toFixed(3)+' .04 '+(-w*.5).toFixed(3)+' .14Q'+(-w*.83).toFixed(3)+' .05 '+(-w).toFixed(3)+' .16Z';pjf(c,q,k);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=.04;c.lineCap='round';c.stroke(p2('M'+(-w*.62).toFixed(3)+' -.10Q'+(-w*.45).toFixed(3)+' -.24 '+(-w*.18).toFixed(3)+' -.29'))})}
function prope(c,J,t,front){const a=t*14.96-1.57,s=Math.sin(a),dz=Math.cos(a);if((dz>0)!==!!front)return;const y=(J.bly+J.bry)/2;c.strokeStyle=pcOf(PQ.pink,0).c;c.lineWidth=.055;c.lineCap='round';c.beginPath();c.moveTo(J.blx,J.bly);c.bezierCurveTo(-.95,y+s*1.02,.95,y+s*1.02,J.brx,J.bry);c.stroke();c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=.016;c.stroke()}
/* 쓰고 다니는 것: 성탄 이틀은 산타 모자, 생일엔 고깔 */
function petHat(){const d=TODAY.slice(5),b=S&&S.prof&&S.prof.bd;return isDate(b)&&b.slice(5)===d?'party':d==='12-24'||d==='12-25'?'santa':''}
/* 두 귀 사이에 얹는다. K = 고양이 몸, s = 보는 쪽 */
function petHatDraw(c,k,K,s){c.save();c.scale(s,1);if(K.ro)c.rotate(K.ro);pat(c,K.hx,K.hy,K.ht,()=>{c.translate(K.hv*.022-.006,-.088);c.rotate(-.10);c.scale(-1,1);if(k==='party'){pjf(c,'M-.15 -.13L.02 -.56L.17 -.11Q.01 -.05 -.15 -.13Z',PQ.vio);pjs(c,'M-.10 -.24L.12 -.20M-.05 -.36L.07 -.33',.035,PQ.yel);pjb(c,.02,-.57,.055,PQ.yel);return}
 const m=PQ.red;pjf(c,'M-.17 -.10Q-.12 -.40 .08 -.42Q.26 -.42 .33 -.22Q.22 -.30 .17 -.10Q0 -.05 -.17 -.10Z',m);pjs(c,'M-.17 -.10Q0 -.05 .17 -.10',.085,'#FFFFFF');pjb(c,.34,-.20,.065,'#FFFFFF')},.66);c.restore()}

/* ───── 걸음 더 ───── petDo가 모르는 걸음은 여기서 한다. 공중에 떠 있는 동안은 c.go가 선다(petAir): 그사이 화면이 바뀌면 그 자리에서 떨어진다.
   소품은 지금 걸음(P.c.pr)에서만 나온다. 걸음이 끊기면 스르르 작아지며 사라지고, 함께 나온 부엉이 · 산양은 떠나고, 로프는 떨어진다 → 따로 치울 것이 없다 */
const PTAU=6.28318,petQuit=()=>{PET.Q=[];PET.c=null;petCalm()},pskGo=c=>{const P=PET,s=c.s();if(petOut(s)){petQuit();return false}petGo();c.S=s;c.x0=P.x;c.y0=P.y;c.x1=petIn(s,c.x==null?P.x:c.x);c.r0=Math.round(P.r/PTAU)*PTAU;P.vx=P.vy=P.vr=0;return true},pskOn=(c,q)=>{const P=PET;P.x=c.x1;P.y=c.S.y-P.R;P.r=c.r0;P.vx=P.vy=P.vr=0;P.vq=-(q||4);P.srf=c.S;petLand();petP('stand');petNext()},
 /* 카드 끝에 손이 닿았다: 거기부터는 기어오르기의 끝부분(매달렸다가 당겨 올라선다) */pskEdge=c=>{const P=PET;c.k='climb';c.go=2;c.y1=c.S.y+P.R*.98;c.t2=c.t;c.r0=c.r0==null?Math.round(P.r/PTAU)*PTAU:c.r0;c.sw=0;P.y=c.y1;P.vq=2;petP('hang')};
const PSK={
 /* 그 자리에서 하는 짓. hp [초, 높이] 콩콩 · fl 둥실 · rr 고리가 돌아가는 빠르기 */
 act(c,d){const P=PET;if(!c.on){c.on=1;c.T=(c.ms||5000)/1000;if(c.hp)c.T=Math.max(1,Math.round(c.T/c.hp[0]))*c.hp[0];if(c.dir)P.dir=c.dir;petP(c.p)}
  if(c.hp){const u=(c.t%c.hp[0])/c.hp[0];if(c.b==null)c.b=P.y;P.y=c.b-4*c.hp[1]*u*(1-u);if(u<.12&&c.t>c.hp[0])P.q=Math.min(P.q,.95)}else if(c.fl){if(c.b==null)c.b=P.y;P.y=c.b-(c.fl+1.8*Math.sin(c.t*1.9))*pss(Math.min(c.t/1.2,(c.T-c.t)/.9))}
  if(c.tm){/* 트레드밀: 제자리에서 구른다 */const m=c.tm*d*(P.dir<0?-1:1)*pc01(c.t/.5);P.r+=m/P.R;P.f+=Math.abs(m)*PTAU/catStride(150)}if(c.up){if(c.b==null)c.b=P.y;P.y=c.b-c.up*pc01(Math.min(c.t/.2,(c.T-c.t)/.2))}
  if(c.shk&&P.srf&&P.srf.id==='c'){const q=c.t%2.4,n=q>.8&&q<.9?1:q>1.4&&q<1.5?2:0;if(n&&c.sh!==n){c.sh=n;const e=P.srf.el;if(e.animate&&!RM)e.animate([0,1.6,-1.6,1.3,-1.3,.8,-.8,0].map(x=>({translate:x+'px 0'})),{duration:n===2?520:300})}else if(!n&&q>1.6)c.sh=0}
  if(c.rr)P.r+=c.rr*d*(.5+.5*Math.sin(c.t*7.2));if(c.t>=c.T){if(c.b!=null){P.y=c.b;c.b=null}petNext()}},
 /* 로프: 머리 위로 빙빙 돌리다 던져 카드 끝에 걸고, 두 손을 번갈아 당기며 오른다 */
 rope(c,d){const P=PET,R=P.R;if(!c.S){if(!pskGo(c))return;petP('throwr');P.rp={c,x:c.x1,y0:c.y0-R*.7,y1:c.S.y,u:0,ph:'on'};ropeEl()}
  if(!c.go){P.x+=(c.x1-P.x)*Math.min(1,d*6);P.rp.u=ppl(c.t,.62,.98);if(c.t>1.0&&!c.hk){c.hk=1;haptic()}if(c.t<1.22)return;c.go=1;P.f=0;petP('ropec');return}
  const v=88*(.25+1.18*Math.abs(Math.cos(P.f))),y1=c.S.y+R*.98;P.f+=d*4.6;P.x=c.x1+1.1*Math.sin(c.t*2.1);P.y=Math.max(y1,P.y-v*d);if(P.y<=y1){P.x=c.x1;pskEdge(c)}},
 /* 풍선: 불어서 매달려 둥실둥실 올라가다 톡 터지면 내려선다 */
 ball(c,d){const P=PET,R=P.R;if(!c.S){if(!pskGo(c))return;c.z=0;c.cl=[PQ.pink,PQ.mint,PQ.yel,PQ.vio,PQ.sky][Math.floor(Math.random()*5)];petP('hang1')}
  if(!c.go){c.z=pss(c.t/1.05)*(1+.06*Math.sin(c.t*15)*(1-pc01(c.t/1.05)));if(c.t<1.25)return;c.go=1;c.vy=0;return}
  if(c.go===1){const y1=Math.min(c.S.y-R-15,Math.max(petSafe()+R-8,c.y0-72)),H=Math.max(1,c.y0-y1);c.vy+=(-86-c.vy)*Math.min(1,d*1.5);P.y+=c.vy*d;const u=pc01((c.y0-P.y)/H);P.x=c.x0+(c.x1-c.x0)*pss(u)+8*Math.sin(c.t*1.7)*Math.sin(Math.PI*u);P.tl=.10*Math.sin(c.t*1.7+.8);P.r=c.r0+.12*Math.sin(c.t*1.7+.8);if(P.y<=y1){c.go=2;c.pop=c.t;c.vy=30;petP('fly');P.vq=4;haptic()}return}
  c.vy+=1900*d;if(!c.dn){P.y+=c.vy*d;if(P.y>=c.S.y-R){c.dn=1;P.y=c.S.y-R;P.x=c.x1;P.vq=-4;petP('stand')}}if(c.dn&&c.t>c.pop+.42)pskOn(c,0)},
 /* 우산: 펴 들고 폴짝 내려 천천히 내려앉는다 */
 umbd(c,d){const P=PET,R=P.R;if(!c.S){if(!pskGo(c))return;c.z=0;c.cl=[PQ.red,PQ.yel,PQ.mint,PQ.blue][Math.floor(Math.random()*4)];petP('umb')}
  if(c.dn!=null){c.z=1-pss((c.t-c.dn-.15)/.3);if(c.t>c.dn+.5)petNext();return}
  if(!c.go){c.z=pss((c.t-.1)/.4);if(c.t<.8)return;c.go=1;c.vy=-150;P.vq=4;return}
  if(c.go===1){const H=Math.max(1,c.S.y-R-c.y0);c.vy+=((c.vy<0?1500:0)+(98-c.vy)*3)*d;P.y+=c.vy*d;const u=pc01((P.y-c.y0)/H);P.x=c.x0+(c.x1-c.x0)*pss(u)+9*Math.sin(c.t*2.1)*Math.sin(Math.PI*u);P.tl=.13*Math.sin(c.t*2.1+.9)*Math.sin(Math.PI*u);if(P.y>=c.S.y-R&&c.vy>0){c.go=0;c.dn=c.t;P.y=c.S.y-R;P.x=c.x1;P.srf=c.S;petLand();P.vq=-3}}},
 /* 로프 타고 내려오기: 끝에 걸고 아래로 던진 다음, 넘어가서 발로 툭툭 차며 미끄러져 내린다 */
 ropd(c,d){const P=PET,R=P.R;if(!c.S){if(!pskGo(c))return;c.tp=c.y0+R;c.H=c.S.y-c.tp;petP('sniff');P.rp={c,x:c.x1,y1:c.tp,len:c.H-6,u:0,dn:1};ropeEl()}
  if(!c.go){P.x+=(c.x1-P.x)*Math.min(1,d*8);P.rp.u=pss((c.t-.45)/.5);if(c.t>.9&&!c.hk){c.hk=1;haptic();petP('crouch')}if(c.t<1.12)return;c.go=1;c.t1=c.t;c.v=0;P.f=0;petP('ropec');P.vq=3;return}
  const u=c.t-c.t1,y1=c.S.y-R,k=(u*1.25)%1;if(u<.5){P.y=c.y0+2*R*pss(u/.5);return}/* 툭 차고 쭉, 툭 차고 쭉 */c.v+=((k<.2?46:190)-c.v)*Math.min(1,d*8);P.y=Math.min(y1,P.y+c.v*d);P.f-=c.v*d/11;P.x=c.x1+5*P.dir*-Math.sin(Math.PI*k);P.tl+=(.10*Math.sin(Math.PI*k)*P.dir-P.tl)*Math.min(1,d*9);if(P.y>=y1)pskOn(c,5)},
 /* 부엉이: 손을 흔들어 부르면 날아와, 발에 매달려 올라간다 */
 owl(c,d){const P=PET,R=P.R;let F=P.an;if(!c.S){if(!pskGo(c))return;const s=P.x<innerWidth/2?1:-1,Y=P.y-R-AOF;F=anNew(0,s>0?innerWidth+44:-44,Math.max(-40,Y-250));anPath([[F.x,F.y],[P.x+s*120,Y-120],[P.x+s*30,Y-44],[P.x,Y]],330);petP('csit');P.dir=s;return}
  if(!F||F.g){petQuit();return}
  if(!c.go){if(F.d<F.S.len-.4)return;c.go=1;F.grip=1;petP('hang');haptic();P.vq=4;const x=c.x1,Y=c.S.y-2*R-AOF,s=x<F.x?-1:1,h=F.y-Y,w=x-F.x,e=Math.max(0,70-h)*.7;/* 옆으로 건널 땐 둥글게 떠서 */anPath([[F.x,F.y],[F.x+w*.10-s*16,F.y-h*.30-e*.6],[F.x+w*.62+s*14,F.y-h*.74-e],[x,Y-24],[x,Y]],172);return}
  P.x=F.x;P.y=F.y+anBob(F)+AOF+R;P.tl+=(Math.max(-.22,Math.min(.22,-F.vx*.0022))+.05*Math.sin(c.t*3.1)-P.tl)*Math.min(1,d*6);P.r=c.r0+P.tl;if(F.d>=F.S.len-.4){F.grip=0;anLeave();pskOn(c,4)}},
 /* 산양: 옆으로 뛰어온 산양의 등에 올라타고, 카드를 딛고 뛰어오른다 */
 goat(c,d){const P=PET,R=P.R;let F=P.an;if(!c.S){if(!pskGo(c))return;const a=P.srf,y=a.y-AGF,W=innerWidth,L=P.x-46,q=P.x+46,ok=x=>x>a.x0-12&&x<a.x1+12,s=ok(L)&&(P.x<W/2||!ok(q))?-1:1,gx=P.x+s*46;F=anNew(1,s<0?-46:W+46,y-20);anJump(gx,y,56);F.dir=-s;P.dir=s;c.m='in';petP('csit');
   /* 딛고 갈 카드: 사이에 있는 것 가운데 멀찍한 것 둘까지 */const U=[];let py=a.y;petCards().forEach(k=>{if(U.length<2&&py-k.y>=74&&k.y-c.S.y>=74&&k.x1-k.x0>60){U.push(k);py=k.y}});c.U=U.map((k,i)=>({x:petIn(k,P.x+(c.x1-P.x)*(i+1)/(U.length+1)+(i%2?-34:34)),y:k.y-AGF})).concat([{x:c.x1,y:c.S.y-AGF}]);return}
  if(!F||!F.g){petQuit();return}const seat=()=>{P.x=F.x+F.H.fx*-1;P.y=F.y-ABK-R+(1-F.q)*30+(F.gd?0:0)};
  if(c.m==='in'){if(!F.gd||F.t<.75)return;c.m='on';c.go=1;c.t1=c.t;petP('fly');P.vq=5;return}
  if(c.m==='on'){const u=pc01((c.t-c.t1)/.36);P.x=c.x0+(F.x-c.x0)*u;P.y=c.y0+(F.y-ABK-R-c.y0)*u-4*24*u*(1-u);if(u===1){c.m='go';c.i=0;c.t1=c.t;petP('ride');F.vq=-6;P.vq=-3}return}
  if(c.m==='go'){seat();P.dir=F.dir;const n=c.U[c.i];if(F.gd){if(!n){c.m='off';c.t1=c.t;const a=c.S,w=a.x1-a.x0>70,x=w?(F.x-44>=a.x0?F.x-44:F.x+44):F.x;c.x2=petIn(a,x);c.y2=P.y;c.xg=F.x;petP('fly');P.vq=5;if(!w)anLeave();return}if(F.t>(c.i?.24:.45)){c.i++;anJump(n.x,n.y,34)}}return}
  const u=pc01((c.t-c.t1)/.34);P.x=c.xg+(c.x2-c.xg)*u;P.y=c.y2+(c.S.y-R-c.y2)*u-4*18*u*(1-u);if(u===1){c.x1=c.x2;P.dir=F&&F.x<P.x?-1:1;if(F&&F.ph!=='out'){F.pose='cheer';F.pt=0;F.t=0;F.stay=1.1}pskOn(c,4)}},
 /* 턱걸이: 딛고 있던 카드 끝으로 내려가 매달린다 */
 chin(c,d){const P=PET,R=P.R;if(!c.S){if(!P.srf||P.srf.id!=='c'){petNext();return}petGo();c.S=petHere();c.x1=P.x;c.y0=P.y;c.go=1;P.vx=P.vr=0;c.r0=Math.round(P.r/PTAU)*PTAU;petP('hang');haptic()}
  const y1=c.S.y+R*.98,n=c.n||4,u=c.t-.5;if(u<0){P.y=c.y0+(y1-c.y0)*pss(c.t/.45);return}if(u<n*1.45){petP('chin',1);P.cu=pss(pwv(u,1.45));P.y=y1-R*.58*PZ*P.cu;return}pskEdge(c)},
 /* 부엉이가 놀러 와 머리 위에 앉는다 */
 owlv(c,d){const P=PET,R=P.R;let F=P.an;if(!c.on){c.on=1;c.y=P.fix?P.y:P.y-(scrollY-P.oy);const s=P.x<innerWidth/2?1:-1,Y=c.y-R-ASF;F=anNew(0,s>0?innerWidth+44:-44,Math.max(-40,Y-230));anPath([[F.x,F.y],[P.x+s*110,Y-104],[P.x+s*22,Y-34],[P.x,Y]],300);petP('look');P.dir=s;return}
  if(!F||F.g){petNext();return}if(!c.m){if(F.d<F.S.len-.4)return;c.m=1;c.t1=c.t;F.ph='perch';F.t=0;P.vq=-5;haptic();petP('reach');return}
  const u=c.t-c.t1;if(u>1.3&&c.m===1){c.m=2;petP('csit')}if(u>3.6){anLeave();petNext()}},
 /* 산양이 옆에 와서 논다. 쓰다듬어 주면 좋아하고, 가끔은 머리로 톡 받아 굴린다 */
 goatv(c,d){const P=PET,R=P.R;let F=P.an;if(!c.on){c.on=1;const a=petHere(),y=a.y-AGF,W=innerWidth,ok=x=>x>a.x0-12&&x<a.x1+12,s=ok(P.x-50)&&(P.x<W/2||!ok(P.x+50))?-1:1;if(!ok(P.x+s*50)){petNext();return}F=anNew(1,s<0?-46:W+46,y-20);anJump(P.x+s*48,y,52);F.dir=-s;P.dir=s;c.sd=s;c.h=Math.random()<.35;petP('look');return}
  if(!F||!F.g){petNext();return}if(!F.gd&&!c.m)return;if(!c.m){c.m=1;c.t1=c.t;petP('pat')}const u=c.t-c.t1;if(!c.h){if(u>1.6&&c.m===1){c.m=2;F.pose='cheer';F.pt=0}if(u>2.7&&c.m===2){c.m=3;F.pose='look';F.pt=0}if(u>3.5){anLeave();petNext()}return}
  /* 머리로 톡 */if(u>1.1&&c.m===1){c.m=2;F.pose='crouch';F.pt=0;petP('look')}if(u>1.55&&c.m===2){c.m=3;F.pose='fly';F.pt=0;F.vx=-c.sd*150;F.nud=.16;P.vq=5;haptic();anLeaveIn(.9);const a=petHere(),x=petIn(a,P.x-c.sd*(70+Math.random()*40));P.Q.unshift({k:'roll',x,v:190,ps:'curlb'},{k:'pose',p:'dizzy',ms:1300});petNext()}},
 /* 드문 날의 산양: 옆에서 뛰어들어 카드를 하나씩 딛고 맨 위까지 올라 앞발을 들고, 고양이를 한 번 내려다본 다음 뛰어 나간다. 고양이는 앉은 자리에서 고개로 좇다가 벌떡 서서 올려다본다 */
 goatw(c,d){const P=PET,U=c.U;let F=P.an;if(!c.on){c.on=1;c.i=0;c.m='up';const W=innerWidth,s=U[0].x<W/2?-1:1;F=anNew(1,s<0?-46:W+46,U[0].y-20);anJump(U[0].x,U[0].y,56);P.dir=U[0].x<P.x?-1:1;petP('perk');return}
  if(!F){petNext();return}if(c.t>.85&&P.pose==='perk')petP('csit');if(F.ph==='out'){if(P.pose==='meer')petP('csit');return}
  if(!F.gd)return;const u=U[c.i],n=U[c.i+1];/* 딛고 있는 카드가 움직였거나 탭이 바뀌었으면 그만 간다 */if(!u.q.el.isConnected||Math.abs(petTopY(u.q)-AGF-u.y)>4){anLeave();return}
  if(c.m==='up'){if(F.pose==='stand'){F.pose='crouch';F.pt=0}if(F.t<(c.i?.20:.42))return;if(n){c.i++;anJump(n.x,n.y,34);return}c.m='top';F.t=0;F.pose='cheer';F.pt=0;P.dir=F.x<P.x?-1:1;petP('meer');return}
  if(F.t>1.5&&F.pose==='cheer'){F.pose='look';F.pt=0;F.dir=P.x<F.x?-1:1}if(F.t>2.8)anLeave()},
 /* 밤의 부엉이: 하늘을 크게 돌아 큰 시계 위에 내려앉아 두리번거리다 날아간다. 고양이는 고개로 좇고, 앉아 있는 동안 엉덩이를 씰룩거린다 */
 owlw(c,d){const P=PET;let F=P.an;if(!c.on){c.on=1;const W=innerWidth,H=innerHeight,t=petSafe(),C=petCards(),q=C.find(k=>k.dial)||C[C.length-1],s=P.x<W/2?1:-1,X=x=>s>0?W-x:x,px=(q.x0+Math.min(q.x1,q.xp||1e9))/2,py=q.y-15;c.q=q;F=anNew(0,X(-44),H*.46);anPath([[F.x,F.y],[X(W*.14),H*.31],[X(W*.44),t+44],[X(W*.84),H*.20],[X(W*.82),H*.36],[px+s*-44,py-46],[px,py]],300);P.dir=F.x<P.x?-1:1;petP('perk');return}
  if(!F){petNext();return}if(c.t>.85&&P.pose==='perk')petP('csit');if(F.ph==='out'){if(P.pose==='wig')petP('csit');return}if(!c.m&&F.d<F.S.len-.4)return;if(!c.q.el.isConnected||Math.abs(petTopY(c.q)-c.q.y)>4){anLeave();return}if(!c.m){c.m=1;F.ph='perch';F.t=0;P.dir=F.x<P.x?-1:1;return}if(c.m===1&&F.t>.6){c.m=2;petP('wig')}if(F.t>3)anLeave()}};
/* 공중에 떠 있는 걸음인지 */
const petAir=c=>!!c&&!!c.go&&(c.k==='hop'||c.k==='climb'||!!PSK[c.k]);

/* ── 로프 ── 카드 끝에 걸린 줄. 다 오르거나 놓치면 툭 떨어진다 */
function ropeEl(){let e=$('#prp');if(!e){e=document.createElement('div');e.id='prp';e.setAttribute('aria-hidden','true');e.innerHTML='<i></i>';document.body.insertBefore(e,PET.el)}e.hidden=false;e.className='';return e}
function ropePut(){const P=PET,r=P.rp,e=$('#prp');if(!r||!e||r.ph==='out')return;if(r.dn){e.style.opacity=r.u>0?'1':'0';e.style.height=Math.max(2,r.len*r.u).toFixed(1)+'px';e.style.transform='translate3d('+(r.x-2).toFixed(1)+'px,'+(r.y1-3).toFixed(1)+'px,0)';return}const h=r.y0+P.R*1.5-r.y1,u=r.u,y=r.y0-(r.y0-r.y1)*u;if(u<=0){e.style.opacity='0';return}e.style.opacity='1';e.style.height=(r.c.go?h:Math.max(2,r.y0-y+6)).toFixed(1)+'px';e.style.transform='translate3d('+(r.x-2).toFixed(1)+'px,'+(y-3).toFixed(1)+'px,0)'}
function ropeOff(){const P=PET,r=P.rp,e=$('#prp');P.rp=null;if(!e||!r)return;e.className='off';setTimeout(()=>{if(!P.rp){e.hidden=true;e.className=''}},420)}

/* ── 함께 나오는 둘 ── 부엉이와 산양. 자기 판(#pan)에 따로 그리고, 데려다주거나 놀다 간다. 하던 걸음이 끊기면 저절로 떠난다 */
const ABX=112,AOF=15.6,ASF=13.5,AGF=GTF*21*1.55,ABK=4,anBob=F=>F.ph==='perch'?0:-3.2*Math.sin(F.f+.6)*F.am*F.w;
function anNew(g,x,y){const P=PET,H={},V={};PLK.forEach(k=>{H[k]=0;V[k]=0});H.fx=1;let e=P.acv;if(!e){e=P.acv=document.createElement('canvas');e.id='pan';e.setAttribute('aria-hidden','true');document.body.appendChild(e)}const n=Math.round(ABX*P.D);if(e.width!==n){e.width=e.height=n;e.style.width=e.style.height=ABX+'px'}e.hidden=false;e.classList.toggle('pgt',!!g);return P.an={g,x,y,t:0,ph:'in',c:P.c,k:1.55,q:1,vq:0,H,V,pose:'stand',pt:0,dir:1,w:1,f:0,am:1,vx:0,vy:0,d:0,v:g?0:120,S:null,grip:0,gd:0}}
function anOff(){const P=PET;P.an=null;if(P.acv)P.acv.hidden=true}
function anPath(A,vm){const F=PET.an;F.S=flySpl(A);F.d=0;F.vm=vm;F.v=Math.min(F.v||60,vm)}
/* 산양의 도약: (x, y)까지 h만큼 솟구쳐 */
function anJump(x,y,h){const F=PET.an,G=2000,tp=Math.min(F.y,y)-h,u=Math.sqrt(2*G*(F.y-tp));F.x0=F.x;F.x1=x;F.y1=y;F.vy=-u;F.T=u/G+Math.sqrt(2*Math.max(1,y-tp)/G);F.t=0;F.gd=0;F.vq=5;if(Math.abs(x-F.x)>4)F.dir=x>F.x?1:-1}
/* 산양이 딛고 오를 카드: 아래에서 위로 넉 장까지, 좌우로 번갈아. 고양이가 있는 자리는 비켜 간다 */
function anStairs(){const P=PET,W=innerWidth,py=P.fix?P.y:P.y-(scrollY-P.oy),U=[];let y=petNav().y,s=P.x<W/2?1:-1;for(const q of petCards()){if(U.length>3||y-q.y<34)continue;const lo=q.x0,hi=Math.min(q.x1,q.xp||1e9);let x=q.dial?(lo+hi)/2:Math.max(lo,Math.min(hi,W/2+s*W*.18));if(Math.abs(q.y-P.R-py)<8&&Math.abs(x-P.x)<58){x=P.x+(P.x<(lo+hi)/2?70:-70);if(x<lo||x>hi)continue}U.push({x,y:q.y-AGF,q});y=q.y;s=-s}return U}
/* 들를 때인지: 드문 날엔 산양이(앱을 켜고 처음 심심할 때, 그 뒤론 한 시간에 한 번), 늦은 밤엔 아주 가끔 부엉이가(하룻밤에 한 번) */
function petVisit(){const P=PET,n=Date.now();if(P.an||SUB||SHEET.length||S.live||n-P.tch<1500)return false;if(palDay()){if(n-(P.gvn||0)<36e5)return false;const U=anStairs();if(U.length<2)return false;P.gvn=n;return petRun([{k:'goatw',U},PO('csit',1500),{k:'fn',f:petCalm}])}if(!palNight()||P.own===lateK()||Math.random()>.07||!petCards().length)return false;P.own=lateK();return petRun([{k:'owlw'},PO('csit',1700),{k:'fn',f:petCalm}])}
const anLeaveIn=s=>{const F=PET.an;if(F){F.stay=s;F.t=0}};
function anLeave(){const P=PET,F=P.an,W=innerWidth;if(!F||F.ph==='out')return;F.ph='out';F.t=0;F.stay=0;const s=F.x<W/2?-1:1;if(F.g){const e=s<0?-60:W+60,T=.62;F.gd=0;F.x0=F.x;F.x1=e;F.T=T;F.y1=1e9;F.vy=-430;F.dir=s;F.vq=5}else{F.v=60;anPath([[F.x,F.y],[F.x+s*10,F.y-46],[F.x+(s<0?-1:1)*W*.26,Math.max(30,F.y-150)],[s<0?-56:W+56,Math.max(-50,F.y-230)]],340);F.pt=0}}
function anStep(d){const P=PET,F=P.an;F.t+=d;F.pt+=d;if(F.ph!=='out'){if(F.sy==null)F.sy=scrollY;else if(Math.abs(scrollY-F.sy)>3)anLeave();if(F.stay){if(F.t>F.stay)anLeave()}else if(F.c!==P.c)anLeave()}if(F.g)anGoat(d,F);else anOwl(d,F);if(F.ph==='out'&&(F.x<-54||F.x>innerWidth+54||F.y>innerHeight+60||F.y<-60||F.t>4))anOff()}
function anOwl(d,F){const H=F.H,ez=(o,k,v,r)=>{o[k]+=(v-o[k])*Math.min(1,d*r)};if(F.ph==='perch'){ez(F,'w',0,9);ez(H,'t',.11*Math.sin(F.t*2.1),8);H.ex=Math.max(-1,Math.min(1,1.5*Math.sin(F.t*2.1)));H.ey=F.t>1.4&&F.t<2.5?.8:0;H.bl=F.t>1.1&&F.t<1.22||F.t>2.6&&F.t<2.72?1:0;return}
 const S=F.S,A=560,out=F.ph==='out';F.v=Math.min(F.v+A*d,F.vm,out?1e9:Math.sqrt(2*A*Math.max(0,S.len-F.d))+36);F.d=Math.min(S.len,F.d+F.v*d);const q=flyAt(S,F.d);ez(F,'vx',(q[0]-F.x)/d,10);ez(F,'vy',(q[1]-F.y)/d,10);F.x=q[0];F.y=q[1];const gl=F.vy>70&&!F.grip;ez(F,'am',gl?.12:1,7);F.f+=d*(gl?16:F.grip?27:31);ez(F,'w',1,14);const to=F.vx>26?1:F.vx<-26?-1:Math.sign(H.fx)||1;ez(H,'fx',to,9);ez(H,'t',F.grip?Math.min(.12,Math.abs(F.vx)*.0008):Math.min(.36,Math.abs(F.vx)*.0012)+Math.max(-.24,Math.min(.24,F.vy*.0008)),7);H.ex=.4;H.ey=F.grip?.6:Math.max(-1,Math.min(1,F.vy*.006));H.bl=0}
function anGoat(d,F){const H=F.H,V=F.V;F.vq+=((1-F.q)*560-F.vq*22)*d;F.q+=F.vq*d;const T=palPose(F.pose,F.pt,F.dir);for(const k of PLK){V[k]+=((T[k]-H[k])*420-V[k]*30)*d;H[k]+=V[k]*d}
 if(F.nud){F.nud-=d;F.x+=F.vx*d;if(F.nud<=0){F.nud=0;F.pose='stand';F.pt=0}}
 if(F.gd)return;F.vy+=2000*d;F.y+=F.vy*d;const u=Math.min(F.ph==='out'?9:1,F.t/F.T);F.x=F.x0+(F.x1-F.x0)*u;if(F.pose!=='fly'){F.pose='fly';F.pt=0}H.t+=(Math.max(-.30,Math.min(.30,F.vy*.0005))-H.t)*Math.min(1,d*14);if(F.ph!=='out'&&u>=1){F.x=F.x1;F.y=F.y1;F.gd=1;F.t=0;F.vq=-6;F.vy=0;F.pose='stand';F.pt=0}}

/* ───── 무엇을 할까 ─────
   PCAT 일정 이름 → 갈래. 지금 일정이나 30분 안에 있을 일정의 이름으로 갈래를 정하고, 그 갈래의 장면을 절반쯤 고른다. 이름으로 알 수 없는 긴 일정 중이면(집중하는 시간) 조용한 것만 한다 */
const PCAT=[[/공부|수능|과제|시험|강의|수업|숙제|독서|책|읽기|국어|수학|영어|탐구|복습|예습/i,'study'],[/러닝|달리기|뛰기|조깅|마라톤/i,'run'],[/근력|헬스|웨이트|홈트|푸시업|스쿼트|턱걸이|운동/i,'gym'],[/식사|밥|점심|저녁 ?식|아침 ?식|간식|카페|커피|브런치|회식/i,'eat'],[/운전|주행|드라이브/i,'drive'],[/병원|검진|치과|예약|진료|접종|상담|통화|전화/i,'call'],[/여행|등산|캠핑|산책|소풍|바다/i,'trip'],[/청소|정리|빨래|설거지/i,'clean'],[/생일|파티|모임|약속|데이트|크리스마스|기념|결혼/i,'party'],[/영화|드라마|유튜브|게임|휴식|음악|공연/i,'rest'],[/기상|wake/i,'wake'],[/취침|잠|sleep/i,'bed']];
function petCat(){const L=todayItems(),a=nowA(),it=nowItem(L,a),nx=L.find(x=>x.A>a&&x.A-a<=30),of=x=>{if(!x)return '';const r=x.kind==='rt'&&S.rt.find(q=>q.id===x.id);if(r&&r.key==='wake')return 'wake';if(r&&r.key==='sleep')return 'bed';const m=PCAT.find(p=>p[0].test(x.n));return m?m[1]:''},c=of(it);return c&&c!=='wake'&&c!=='bed'?c:of(nx)||c||(it&&it.B!=null&&it.B-it.A>=60?'focus':petNight()?'bed':'')}
/* 지금 어떤 때인지 */
function petCtx(){const w=wxGet(),f=wxFresh(w),k=f?wxKind(w.code)[1]:'',m=physNow().m,ph=skyPhase(m),md=TODAY.slice(5),b=S.prof&&S.prof.bd;return{cat:petCat(),tab:TAB,m,nt:ph==='n'||ph==='e',am:m>=300&&m<600,late:m>=1260||m<240,owl:palNight(),gday:!!palDay(),rain:k==='rain'||k==='storm',snow:k==='snow',cold:f&&w.t<=3,hot:f&&w.t>=27,win:/^(12|01|02)/.test(md),xmas:md==='12-24'||md==='12-25',bd:isDate(b)&&b.slice(5)===md,done:S.tp.some(p=>(S.xl[p.id]||[]).some(e=>e.d===TODAY))}}
/* 자주 하는 운동에 맞는 것을 더 자주 */
const petFav=()=>{const o={};tpSorted().slice(0,3).forEach(p=>{o[petSport(p)]=1});return o};
/* 장면 하나 = [이름, 갈래들, 무게(0이면 지금은 못 한다), 걸음들(d = 딛고 있는 곳)] */
const PA=(p,ms,pr,o)=>Object.assign({k:'act',p,ms,pr},o),PO=(p,ms,o)=>Object.assign({k:'pose',p,ms},o),PWR=(o,m)=>d=>{const lo=d.x0,hi=Math.min(d.x1,d.xp||1e9),x=PET.x,q=x-lo<hi-x?1:-1;return[Object.assign({k:'roll',x:Math.max(lo,Math.min(hi,x+q*(m||150)))},o),PO('stand',400)]},PWD=n=>d=>Math.min(d.x1,d.xp||1e9)-d.x0>n,PEX=(z,f)=>g=>(g.cat==='gym'||g.cat==='run'?3:g.tab==='rec'?1.6:g.cat==='focus'||g.cat==='study'||g.late?.15:.55)*(f&&g.fv[f]?1.8:1)*(z||1),PQT=(a,b)=>g=>g.cat==='focus'||g.cat==='study'?a:b;
const PSCN=[
 /* 동물이라서 */
 ['groom','rest wake focus',()=>1.5,()=>[PA('groom',4500)]],
 ['loaf','rest bed focus study',()=>1.6,()=>[PA('loaf',9000)]],
 ['cats','wake bed rest focus',()=>1.4,()=>[PA('cats',3900),PO('shk',900)]],
 ['scr','rest',()=>1,()=>[PA('scr',2300),PO('shk',900)]],
 ['belly','rest bed',PQT(.6,1.3),()=>[PA('belly',4600)]],
 ['knead','rest bed focus',()=>1.2,()=>[PA('knead',4800),PA('loaf',5000)]],
 ['sniffw','rest trip',()=>1.4,PWR({v:32,ps:'sniffw'},120),PWD(130)],
 ['hunt','rest',PQT(.5,1.8),()=>[{k:'hunt',pr:'spot'},PO('sniff',1300)],PWD(170)],
 /* 조용한 것 */
 ['read','study focus bed rest',PQT(2,1),()=>[PA('read',8400,'book')]],
 ['write','study focus',PQT(2,.7),()=>[PA('write',7200,'pad')]],
 ['tea','study focus eat wake rest',g=>g.am||g.cat==='eat'?1.6:1,()=>[PA('drink',5200,'mug')]],
 ['idea','study focus',PQT(1,.7),()=>[PA('idea',3000,'bulb')]],
 ['magn','study',()=>.7,()=>[PA('magn',5200,'glass')]],
 ['zen','focus bed rest',PQT(1.2,.7),()=>[PA('zen',8000,'aura',{fl:9})]],
 ['wind','focus',()=>.8,()=>[PA('wind',5200,'crown',{rr:1.5})]],
 ['guit','rest party',g=>g.cat==='focus'?.3:1,()=>[PA('guit',7200,'guitar')]],
 ['bub','rest party',PQT(.4,1),()=>[PA('blow',7600,'bub')]],
 ['paint','rest trip',PQT(.5,1),()=>[PA('paint',6400,'easel'),PO('csit',1700)],PWD(120)],
 ['water','rest clean',()=>1,()=>[PA('water',4800,'can'),PO('sniff',1200)],PWD(110)],
 ['fish','rest trip',PQT(.3,.8),()=>[PA('fish',3700,'rod'),PO('perk',900)]],
 ['tv','rest',()=>.6,()=>[PA('tv',6000)]],
 ['nap','bed rest',g=>g.cat==='focus'||g.cat==='study'||g.am?0:g.late?1.4:.5,()=>[PA('yawn',2800),PA('sleep',7000,'zz'),PA('stre',3600)]],
 /* 하루 살림 */
 ['eat','eat',g=>g.cat==='eat'?3:g.m>690&&g.m<810||g.m>1050&&g.m<1170?1.2:0,()=>[PA('eat',6300,'bowl')]],
 ['phone','call',g=>g.cat==='call'?2:.4,()=>[PA('phone',5600,'cell')]],
 ['brush','wake bed',g=>g.cat==='wake'||g.cat==='bed'?2:g.am||g.late?.8:0,()=>[PA('brush',4400,'tooth')]],
 ['yawn','wake bed',g=>g.am||g.late?1.2:.25,()=>[PA('yawn',2900)]],
 ['stre','wake gym run focus',()=>1,()=>[PA('stre',5400)]],
 ['sweep','clean',g=>g.cat==='clean'?2:.6,PWR({v:36,ps:'sweep',pr:'broom'},130),PWD(150)],
 ['wipe','clean',()=>.8,()=>[PA('wipe',4800,'rag')]],
 ['drive','drive',g=>g.cat==='drive'?3:.35,PWR({v:86,ps:'drive',pr:'wheel'},230),PWD(190)],
 ['hike','trip',g=>g.cat==='trip'?3:.6,PWR({v:46,ps:'hike',pr:'pack'},170),PWD(150)],
 ['photo','trip party',()=>.8,()=>[PA('photo',4500,'cam')]],
 ['flag','trip',g=>g.top?1.6:0,()=>[PA('plant',3800,'flag'),PO('csit',1700)]],
 /* 놀기 */
 ['groove','rest party',PQT(.2,.9),()=>[PA('groove',6000,'head')]],
 ['disco','party',PQT(0,.4),()=>[PA('disco',4600)]],
 ['juggle','rest party',PQT(.2,.8),()=>[PA('juggle',5360,'jug')]],
 ['kick','rest run',PQT(.1,.7),()=>[PA('kick',5400,'ball')]],
 ['knock','rest',()=>.7,()=>[PA('knock',3400,'tick'),PO('csit',1800)]],
 ['sneeze','rest',g=>g.cold?1:.3,()=>[PA('sneeze',2000,'choo')]],
 ['sneak','rest',PQT(.4,.7),PWR({v:34,ps:'sneak'},120),PWD(140)],
 ['moon','party',PQT(.2,.6),PWR({v:46,ps:'moon',bk:1},150),PWD(160)],
 ['skate','rest',PQT(.1,.5),PWR({v:94,ps:'skate'},240),PWD(200)],
 /* 운동 */
 ['curl','gym',PEX(1,'lift'),()=>[PA('curl',4400,'db')]],
 ['lift','gym',PEX(.8,'lift'),()=>[PO('lift',3300),PO('stand',500)]],
 ['pushup','gym',PEX(1,'pushup'),()=>[PO('pushup',3300),PO('stand',500)]],
 ['squat','gym run',PEX(1),()=>[PA('squat',5000)]],
 ['jack','gym run',PEX(.8),()=>[PA('jack',4340,'',{hp:[.31,4]})]],
 ['skip','gym run',PEX(1,'jog'),()=>[PA('skip',5040,'skipr',{hp:[.42,8]})]],
 ['situp','gym',PEX(.9),()=>[PA('situp',6000)]],
 ['plank','gym',PEX(.8),()=>[PA('plank',5200)]],
 ['box','gym',PEX(.7),()=>[PA('box',4500)]],
 ['tree','gym bed',g=>PEX(.8)(g)+.2,()=>[PA('tree',4800)]],
 ['hands','gym',PEX(.4),()=>[PA('hands',3300)]],
 ['wheel','gym',PEX(.4),d=>{const lo=d.x0,hi=Math.min(d.x1,d.xp||1e9),q=PET.x-lo<hi-PET.x?1:-1,u=PTAU*PET.R*.64;return[{k:'roll',x:PET.x+q*u*Math.max(1,Math.floor((q>0?hi-PET.x:PET.x-lo)/u)),v:78,ps:'curlb'},PO('shk',950)]},PWD(280)],
 ['chin','gym',PEX(.9),()=>[{k:'chin',n:3+Math.floor(Math.random()*3)},PO('stand',500)],d=>d.id==='c'&&!d.dial&&PWD(120)(d)],
 ['jog','run gym',g=>g.cat==='run'?2:PEX(.6,'jog')(g),d=>{const lo=d.x0,hi=Math.min(d.x1,d.xp||1e9);return[{k:'roll',x:PET.x-lo<hi-PET.x?hi:lo,v:petDash()},PA('stre',2600)]},PWD(200)],
 /* 때와 날씨 */
 ['scope','bed rest',g=>g.nt?1.4:0,()=>[PA('scope',6200,'scop')]],
 ['gaze','bed rest',g=>g.nt?1.2:0,()=>[PA('gaze',7200,'met')]],
 ['fire','trip bed',g=>g.nt||g.cold?1.2:0,()=>[PA('warm',8600,'fire')],PWD(120)],
 ['snowm','',g=>g.snow?4:g.win&&g.cold?.8:0,()=>[PA('pat',4200,'snow'),PA('perk',1900,'snow')],PWD(130)],
 ['flakes','',g=>g.snow?5:0,()=>[PA('catchs',6400,'flakes')]],
 ['rain','',g=>g.rain?4:0,()=>[PA('umb',6000,'rain')]],
 ['rainw','',g=>g.rain?4:0,PWR({v:42,ps:'wumb',pr:'rain'},160),PWD(150)],
 ['shiver','',g=>g.cold?1:0,()=>[PA('shiver',3200,'puff')]],
 ['fan','',g=>g.hot?3:0,()=>[PA('fan',4600,'fanp')]],
 ['gift','party',g=>g.xmas||g.bd?3:0,()=>[PA('gift',3600,'box'),PO('sniff',1100),PO('perk',1100)]],
 ['cake','party',g=>g.bd?5:0,()=>[PA('csit',3600,'cake'),PO('sniff',900),PO('groom',2900)]],
 ['medal','gym run',g=>g.done?2:0,()=>[PA('proud',3800,'medal')]],
 /* 손님 */
 ['owlv','',g=>g.an?g.owl?1.8:.9:0,()=>[{k:'owlv'},PO('csit',2200)]],
 ['goatv','',g=>g.an?g.gday?3:.9:0,()=>[{k:'goatv'},PO('sniff',1400)],PWD(150)]
];
/* 본 순서를 적어 두고(한 번 볼 때마다 번호가 하나씩 는다), 오래 안 본 것부터 고른다. 다른 것을 거의 다 볼 때까지 본 것은 다시 나오지 않는다 */
const PSNK='sys7-scn';let PSN=null;
const psn=()=>PSN||(PSN=(()=>{try{const o=JSON.parse(ls.get(PSNK)||'null');return o&&o.s?o:{n:0,s:{}}}catch(e){return{n:0,s:{}}}})()),psnSee=k=>{const o=psn();o.s[k]=++o.n;ls.set(PSNK,JSON.stringify(o))};
/* L = [[이름, 무게]…]: 오래 안 본 쪽 40%(적어도 넷)에서 무게대로 하나 */
function psnPick(L,few){const o=psn(),Q=L.filter(x=>x[1]>0).map(x=>[x[0],x[1],o.s[x[0]]||0]).sort((a,b)=>a[2]-b[2]);if(!Q.length)return '';const Z=Q.slice(0,Math.max(few||4,Math.ceil(Q.length*.4)));let r=Math.random()*Z.reduce((m,x)=>m+x[1],0);for(const x of Z)if((r-=x[1])<0)return x[0];return Z[0][0]}
/* 딛고 있는 곳 d에서 할 장면 하나 */
function petScene(d){const P=PET,g=petCtx();g.fv=petFav();g.top=!petSurf().some(s=>s.id==='c'&&s.y<d.y-20);g.an=psn().n-(P.anN==null?-9:P.anN)>9&&!P.an;const A=PSCN.filter(s=>!s[4]||s[4](d)).map(s=>[s[0],s[2](g),s[1]]);/* 일정에 맞는 것을 절반쯤. 방금 한 것은 말고 */const K=g.cat&&Math.random()<(g.cat==='focus'?.3:.5)?A.filter(x=>x[1]>0&&x[2].split(' ').includes(g.cat)&&x[0]!==P.lsc):[],k=K.length?psnPick(K,3):psnPick(A);if(!k)return null;psnSee(k);P.lsc=k;if(k==='owlv'||k==='goatv')P.anN=psn().n;return PSCN.find(s=>s[0]===k)[3](d)}
/* 높은 곳으로 가는 길: 기어오르기 말고도 로프 · 풍선 · 부엉이 · 산양 */
/* sd = 높이는 같은데 옆으로 먼 곳 */function petUp(d,x,h,sd){const P=PET,a=petHere(),X=petIn(d,x),q=psnPick(sd?[['w:ball',1],['w:owl',P.an?0:.4]]:[['w:rope',Math.abs(petIn(a,X)-X)<6?1:0],['w:ball',1],['w:owl',P.an?0:.8],['w:goat',P.an||d.x1-d.x0<70&&h>420?0:.8]],3);psnSee(q);return q==='w:rope'?{k:'rope'}:q==='w:ball'?{k:'ball',pr:'bal'}:{k:q.slice(2)}}

/* ───── 동물의 몸짓(11.7) ───── 시계 친구는 비서가 아니라 이 앱에 사는 동물이다. 사람에게 손을 들거나 흔들거나 만세를 하지 않는다. 고양이처럼 제 할 일을 하고, 거위처럼 참견한다.
   부르면 와서 킁킁거리다 제멋대로 앉거나 가 버리고, 쪽지를 끌고 오면 그 위에 깔고 앉는다 */
const PCS={hx:.08,hy:-.18,sx:.02,sy:.08,px:-.18,py:.46,alx:.08,aly:.36,blx:.12,bly:.68,arx:.18,ary:.36,brx:.22,bry:.69,klx:.02,kly:.38,flx:-.10,fly:.71,krx:.10,kry:.44,frx:.02,fry:.72},pcs=o=>pj(Object.assign({},PCS,o)),pturn=(t,T)=>{/* 고개: 휙 돌리고 한참 멈춘다 */const q=(t/T)%4,i=Math.floor(q),u=pss((q-i)/.16),A=[0,1,-.6,.3];return A[(i+3)%4]+(A[i]-A[(i+3)%4])*u};
Object.assign(PP,{
 /* 앞발을 짚고 앉기 */
 csit:t=>{const n=pturn(t+.6,1.5),b=.008*Math.sin(t*2);return pcs({hx:.08+.07*n,hy:-.18+b-.012*Math.abs(n),sy:.08+b})},
 /* 식빵 굽기: 앞발을 몸 밑에 넣고 웅크린다 */
 loaf:t=>{const b=.012*Math.sin(t*1.9),n=pturn(t+2,2.6);return pj({hx:.28+.03*n,hy:.24+b,sx:.14,sy:.44+b,px:-.24,py:.54,alx:.24,aly:.60,blx:.06,bly:.67,arx:.28,ary:.61,brx:.12,bry:.69,klx:.0,kly:.52,flx:-.20,fly:.69,krx:.04,kry:.56,frx:-.14,fry:.71})},
 /* 세수: 앞발을 핥고 머리 뒤에서 앞으로 쓸어내린다 */
 groom:t=>{const q=(t%1.5)/1.5,l=q<.42?1:0,u=l?0:pss((q-.42)/.5),y=.02*Math.sin(t*26)*l;return pcs({hx:.10+.03*(1-u),hy:-.13+.05*Math.sin(u*Math.PI)+y,arx:.30-.10*u,ary:.10-.16*u,brx:.23-.22*Math.sin(u*Math.PI)*1.1+.02*u,bry:-.04-.32*Math.sin(u*Math.PI)+y})},
 /* 기지개: 앞으로 쭉, 뒤로 쭉 */
 cats:t=>{const a=ppl(t,.15,.7)-ppl(t,1.7,2.1),b=ppl(t,2.1,2.6)-ppl(t,3.4,3.8),z=.012*Math.sin(t*30)*(a>.9||b>.9?1:0),A={hx:.38,hy:.36,sx:.20,sy:.42,px:-.24,py:.06,alx:.36,aly:.54,blx:.54,bly:.60,arx:.38,ary:.58,brx:.58,bry:.56,klx:-.24,kly:.38,flx:-.24,fly:.71,krx:-.18,kry:.40,frx:-.15,fry:.72},B={hx:.34,hy:-.24,sx:.20,sy:.04,px:-.12,py:.38,alx:.26,aly:.36,blx:.28,bly:.68,arx:.32,ary:.36,brx:.37,bry:.66,klx:-.32,kly:.50,flx:-.56,fly:.58,krx:-.26,kry:.54,frx:-.48,fry:.63};return pj(Object.assign(pmix(pmix(PCS,A,a),B,b),a>.9?{sy:A.sy+z,py:A.py-z}:b>.9?{hy:B.hy-z}:{}))},
 /* 귀 뒤를 벅벅 */
 scr:t=>{const s=.055*Math.sin(t*42);return pcs({hx:.16,hy:-.06,sx:.06,sy:.12,px:-.16,py:.48,alx:-.04,aly:.42,blx:-.10,bly:.69,arx:.0,ary:.44,brx:.0,bry:.71,klx:-.02,kly:.42,flx:-.18,fly:.71,krx:.26,kry:.26+s*.5,frx:.27+s,fry:-.02+s})},
 /* 몸 털기 */
 shk:t=>{const e=pss(t/.12)*(1-pss((t-.75)/.3)),s=Math.sin(t*46)*e;return pj({ro:.17*s,hx:-.07*s,hy:-.31,alx:-.24-.05*s,aly:.06,blx:-.34-.10*s,bly:.24,arx:.24-.05*s,ary:.06,brx:.34-.10*s,bry:.24,klx:-.15,krx:.15})},
 /* 벌떡: 두 발로 서서 앞발을 가슴에 모으고 두리번(좋은 일이 있을 때) */
 perk:t=>{const n=pturn(t,.55);return pj({hx:.07*n,hy:-.41,sx:.01*n,sy:-.13,px:0,py:.22,alx:-.17,aly:.06,blx:-.06,bly:.01,arx:.17,ary:.06,brx:.06,bry:.01,klx:-.11,kly:.47,flx:-.13,krx:.11,kry:.47,frx:.13})},
 /* 발라당 */
 belly:t=>{const s=Math.sin(t*3.4),q=Math.sin(t*5.1);return pj({ro:.05*s,hx:-.44,hy:.48,sx:-.24,sy:.54,px:.10,py:.56,alx:-.30,aly:.34,blx:-.20+.05*q,bly:.18,arx:-.12,ary:.34,brx:-.03-.05*q,bry:.22,klx:.26,kly:.30,flx:.18+.05*s,fly:.10,krx:.34,kry:.38,frx:.36-.05*s,fry:.18})},
 /* 킁킁: 코를 박고 냄새를 맡는다(멈춰서 · 걸으며) */
 sniff:t=>{const n=.028*Math.sin(t*13)*(t%1.3<.8?1:0);return pj({hx:.38,hy:.22+n,sx:.16,sy:.10,px:-.20,py:.20,alx:.16,aly:.36,blx:.10,bly:.52,arx:.24,ary:.36,brx:.24,bry:.56,klx:-.16,kly:.46,flx:-.22,krx:-.02,kry:.47,frx:.02})},
 sniffw:t=>{const q=pwlk(),n=.02*Math.sin(t*13);return Object.assign(q,{hx:.36,hy:.12+n,sx:.17,sy:.06,px:-.14,py:.20,alx:.14,aly:.28,blx:.06,bly:.42,arx:.22,ary:.28,brx:.20,bry:.46})},
 /* 앞발로 툭 */
 paw:t=>{const q=t%1.05,u=q<.34?0:Math.max(0,1-Math.abs(q-.46)/.12);return pcs({hx:.12+.05*u,hy:-.15,arx:.32+.06*u,ary:.20-.06*u,brx:.36+.42*u,bry:.30-.14*u})},
 /* 덮치기 전에 엉덩이를 씰룩 */
 wig:t=>{const s=Math.sin(t*19)*pss(t/.3);return pj({hx:.36,hy:.26,sx:.18,sy:.40,px:-.24+.05*s,py:.30-.02*Math.abs(s),alx:.26,aly:.56,blx:.36,bly:.69,arx:.32,ary:.55,brx:.44,bry:.67,klx:-.12+.04*s,kly:.46,flx:-.26,fly:.71,krx:-.06+.04*s,kry:.50,frx:-.16,fry:.72})},
 /* 덮치기 */
 pnc:()=>pj({hx:.36,hy:-.02,sx:.16,sy:.06,px:-.24,py:.16,alx:.34,aly:.18,blx:.52,bly:.22,arx:.32,ary:.24,brx:.47,bry:.32,klx:-.36,kly:.30,flx:-.52,fly:.30,krx:-.30,kry:.36,frx:-.44,fry:.42}),
 /* 꾹꾹이 */
 knead:t=>{const a=.5+.5*Math.sin(t*5.2),b=1-a;return pcs({hx:.10,hy:-.12+.02*a,sy:.11,aly:.34,blx:.14,bly:.58+.10*a,ary:.34,brx:.25,bry:.58+.10*b})},
 /* 꽥: 목을 빼고 날갯짓 */
 honk:t=>{const q=t%2.4,b=q>.8&&q<1.15||q>1.4&&q<2.05?1:0,a=ppl(q,.25,.75)-ppl(q,2.05,2.35),f=b*Math.sin(t*40);return pj({hx:.02+.28*a,hy:-.36+.05*a+.02*f,sx:.08*a,sy:-.07,px:-.08*a,alx:-.22-.10*a,aly:.02-.10*a+.05*f,blx:-.32-.10*a,bly:.28-.38*a+.10*f,arx:-.10*a+.22*(1-a),ary:.04-.04*a+.05*f,brx:-.22*a+.30*(1-a),bry:.30-.32*a+.10*f,klx:-.15,krx:.16})},
 /* 줄에 손 뻗기 */
 reach:()=>pj({arx:.21,ary:-.34,brx:.31,bry:-.72,alx:-.25,aly:.10,blx:-.18,bly:.28})});
'csit loaf groom cats scr belly sniff sniffw paw wig pnc knead honk'.split(' ').forEach(k=>PMX.add(k));'groom scr shk paw wig sniffw honk'.split(' ').forEach(k=>{PHOT[k]=1});
PRP.honk={f:(c,J,t)=>{const q=t%2.4;if(!(q>.8&&q<1.15||q>1.4&&q<2.05))return;const u=(t*3.2)%1;for(let i=0;i<3;i++){const z=(u+i/3)%1;c.strokeStyle='rgba(255,236,170,'+(.95*(1-z)).toFixed(2)+')';c.lineWidth=.055;c.beginPath();c.arc(J.hx+.10,J.hy,.24+.85*z,-.62,.62);c.stroke()}}};
/* 빛 구슬: 고양이가 쫓는 것(hunt 걸음이 자리를 정한다) */
PRP.spot={f:(c,J,t,q)=>{const x=q&&q.sx||0,y=q&&q.sy||.86,a=q&&q.sa==null?1:q&&q.sa||0;if(a<=.02)return;const g=c.createRadialGradient(x,y,0,x,y,.42);g.addColorStop(0,'rgba(255,244,190,'+(.95*a).toFixed(2)+')');g.addColorStop(.25,'rgba(255,214,102,'+(.6*a).toFixed(2)+')');g.addColorStop(1,'rgba(255,190,80,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,.42,0,7);c.fill();psp(c,x,y,.16+.05*Math.sin(t*14),'#FFFFFF',a)}};

/* 물고 다니는 쪽지: 고리 어깨에 삐죽 나온 접은 종이 */
function petMemoDraw(c){pat(c,.70,-.80,.26,()=>{const q=p2('M-.23 -.17H.12L.23 -.06V.17H-.23Z');c.fillStyle='rgba(0,0,0,.30)';c.save();c.translate(.02,.04);c.fill(q);c.restore();c.fillStyle='#FFFDF4';c.fill(q);c.strokeStyle='#8E86C4';c.lineWidth=.035;c.lineJoin='round';c.stroke(q);c.fillStyle='#D9D2F5';c.fill(p2('M.12 -.17V-.06H.23Z'));c.strokeStyle='#7A73D6';c.lineWidth=.035;c.lineCap='round';c.stroke(p2('M-.13 -.05H.05M-.13 .05H.12'))})}
Object.assign(PSK,{
 /* 빛 구슬 쫓기: 노려보다가 엉덩이를 씰룩이고 덮친다. 구슬은 늘 등 뒤로 달아난다 */
 hunt(c,d){const P=PET,R=P.R;if(!c.on){c.on=1;const a=petHere();c.lo=a.x0;c.hi=Math.min(a.x1,a.xp||1e9);P.dir=P.x-c.lo>c.hi-P.x?-1:1;c.m=0;c.t0=0;c.n=0;c.sa=0;petP('csit')}
  const u=c.t-c.t0,go=(m,p)=>{c.m=m;c.t0=c.t;if(p)petP(p)};c.sy=.84-.16*Math.abs(Math.sin(c.t*4.1));
  if(c.m===0){c.sa=Math.min(1,u/.25);c.sx=2.05+.22*Math.sin(c.t*3.3);if(u>(c.n?1.0:1.7))go(1,'wig');return}
  if(c.m===1){c.sx=2.05+.10*Math.sin(c.t*3.3);if(u>.95){go(2,'pnc');P.vq=6;c.b=P.y;c.x0=P.x;c.x1=Math.max(c.lo,Math.min(c.hi,P.x+P.dir*1.95*R))}return}
  if(c.m===2){const v=Math.min(1,u/.34);P.x=c.x0+(c.x1-c.x0)*v;P.y=c.b-4*21*v*(1-v);c.sx=2.05-(P.x-c.x0)*P.dir/R;c.sa=v<.75?1:0;if(v===1){P.y=c.b;c.b=null;P.vq=-5;petDip(P.srf,2);haptic();go(3,'paw')}return}
  if(c.m===3){if(u>1.0){c.n++;if(c.n>=3){petNext();return}/* 등 뒤에서 다시 반짝 */P.dir=-P.dir;const ok=P.x+P.dir*1.95*R>c.lo-6&&P.x+P.dir*1.95*R<c.hi+6;if(!ok)P.dir=-P.dir;go(0,'csit')}}}});
