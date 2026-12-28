/* ───── 화면에 사는 시계 친구(11.4 · 고양이는 12.0) ─────
   목에 작은 시계를 단 고양이가 산다(몸은 cat.js). 탭 막대 위에 살면서 카드에 걸터앉고, 창이 열리면 창 끝에 올라타거나 앞발을 걸치고 내다보고, 잘 시간엔 잔다.
   쉴 땐 목의 시계가 커져(P.rg) 그 안에서 몸이 시침, 꼬리가 분침이 되어 지금 시각을 가리킨다. 고리에는 오늘 시계판의 색 조각이 그대로 작게 들어 있다. 적는 동안 알아들은 것의 그림, 남긴 것의 체크, 쉬는 시간의 눈금도 이 큰 시계에 뜨고, 다 보여 주면 다시 목으로 줄어든다.
   손가락으로 집으면 목덜미를 잡힌 채 늘어지고(doll.js), 던지면 공중에서 몸을 돌려 발로 내려선다. 할 말이 있으면 접은 쪽지를 물고 다닌다(말은 help.js). 가만히 대고 있으면 골골거린다. 사람에게 손을 들거나 흔들지 않는다: 이 앱에 사는 동물이다(scene.js).
   노랑 = 지금(코치), 민트 = 해낸 것(해설가). 빙글 돌면 역할이 바뀐다. 아주 드물게, 특별한 날에만 산양이나 부엉이가 큰 시계에 들어앉는다(언제인지는 앱 어디에도 적지 않는다).
   P.x · P.y = 큰 시계의 한가운데, P.R = 그 반지름. 고양이가 딛는 땅은 P.y + R이다. 그림은 작은 판 한 장(canvas)에 그리고, 움직일 때만 그린다. 가만히 앉아 있으면 1초에 서른 번만, 멈추면 셈도 그림도 멈춘다 */
const PET={R:21,x:0,y:0,vx:0,vy:0,r:0,vr:0,q:1,vq:0,f:0,dir:1,mode:'off',vw:null,lv:null,pose:'clock',Q:[],c:null,el:null,cv:null,cx:null,fix:true,srf:null,col:'#FFCB52',arcs:[],raf:0,t:0,pt:0,J:null,V:null,zz:false,hold:null,itm:0,seen:0,tch:0,fun:null,lt:null,pnt:null,pr:'',pz:0,prt:0,tl:0,an:null,rp:null,rd:null,zb:0,sc:1,rg:0,rk:0,ih:0,rt:9,rkp:'clock',fa:0,gv:0,az:0,rl:0,tw:0,tg:0,tgv:0,kr:false,itd:0,say:null,nt:null,trk:[],in:false};
const PETC={k:'#FFCB52',h:'#6FEFC9',goat:'#6FEFC9',owl:'#6FEFC9'},PJ=['hx','hy','sx','sy','px','py','alx','aly','blx','bly','arx','ary','brx','bry','klx','kly','flx','fly','krx','kry','frx','fry','hr','a','ha','lw','br','ro'];
/* 자세(1 = 고리 반지름): h 머리 · s 어깨 · p 엉덩이 · a/b 팔꿈치와 손 · k/f 무릎과 발(l 왼쪽, r 오른쪽) · a 몸이 보이는 정도 · ha 손끝 구슬 */
const pj=o=>Object.assign({br:0,ro:0,hx:0,hy:-.34,sx:0,sy:-.08,px:0,py:.24,alx:-.22,aly:.06,blx:-.30,bly:.30,arx:.22,ary:.06,brx:.30,bry:.30,klx:-.13,kly:.46,flx:-.17,fly:.72,krx:.13,kry:.46,frx:.17,fry:.72,hr:.19,a:1,ha:0,lw:.155},o),pjp=(r,d)=>[r*Math.sin(d*Math.PI/180),-r*Math.cos(d*Math.PI/180)];
const PP={
 clock:()=>{const m=physNow().m,H=pjp(.38,m/2),M=pjp(.60,(m%60)*6);return pj({hx:0,hy:0,sx:0,sy:0,px:0,py:0,alx:H[0]/2,aly:H[1]/2,blx:H[0],bly:H[1],arx:M[0]/2,ary:M[1]/2,brx:M[0],bry:M[1],klx:0,kly:0,flx:0,fly:0,krx:0,kry:0,frx:0,fry:0,hr:.13,a:0,lw:.135})},
 stand:()=>pj({}),
 look:t=>pj({hx:t<2.42?.09*Math.sin(t*2.6):0,hy:-.35}),
 /* 근력: 역기를 머리 위로 세 번 · 러닝: 제자리 뛰기 */lift:t=>{const u=t<3.3?.5-.5*Math.cos(t*5.7):1,y=-.16-.50*u;return pj({hy:-.33,alx:-.34,aly:-.02-.20*u,blx:-.36,bly:y,arx:.34,ary:-.02-.20*u,brx:.36,bry:y,klx:-.20,fly:.72,krx:.20,kly:.47+.02*(1-u),br:1})},jog:t=>{const f=t*13;if(t>2.6)return PP.stand();const o=PET.f,d=PET.dir;PET.f=f;const q=PP.run();PET.f=o;return q},
 pushup:t=>{const u=t<3.3?.5-.5*Math.cos(t*5.7):0,y=.17*u;return pj({hx:-.50,hy:.06+y,sx:-.27,sy:.17+y,px:.13,py:.33+y*.55,alx:-.36-.10*u,aly:.42+.08*u,blx:-.30,bly:.68,arx:-.22-.10*u,ary:.42+.08*u,brx:-.16,bry:.68,klx:.36,kly:.47+y*.3,flx:.60,fly:.62,krx:.40,kry:.49+y*.3,frx:.64,fry:.63})},
 warn:()=>pj({hx:.03,hy:-.29,alx:-.22,aly:.15,blx:-.38,bly:.38,arx:.22,ary:.15,brx:.38,bry:.38}),
 shrug:t=>{const u=t<1.5?Math.sin(Math.min(1,t*3)*Math.PI/2):1;return pj({hx:.06*u,hy:-.31,sy:-.08-.03*u,alx:-.25,aly:.10,blx:-.50,bly:-.02,arx:.25,ary:.10,brx:.50,bry:-.02})},
 think:t=>{const a=t*420,H=pjp(.40,a*.35),M=pjp(.60,a);return pj({hx:0,hy:0,sx:0,sy:0,px:0,py:0,alx:H[0]/2,aly:H[1]/2,blx:H[0],bly:H[1],arx:M[0]/2,ary:M[1]/2,brx:M[0],bry:M[1],klx:0,kly:0,flx:0,fly:0,krx:0,kry:0,frx:0,fry:0,hr:.13,a:0,lw:.135})},
 crouch:()=>pj({hy:-.10,sy:.12,py:.40,alx:-.26,aly:.22,blx:-.34,bly:.44,arx:.26,ary:.22,brx:.34,bry:.44,klx:-.26,kly:.52,krx:.26,kry:.52}),
 fly:()=>pj({hy:-.36,alx:-.28,aly:-.20,blx:-.50,bly:-.40,arx:.28,ary:-.20,brx:.50,bry:-.40,klx:-.16,kly:.44,flx:-.30,fly:.62,krx:.16,kry:.44,frx:.24,fry:.68}),
 tumble:t=>{const s=.10*Math.sin(t*26);return pj({alx:-.30,aly:-.18+s,blx:-.58,bly:-.28-s,arx:.30,ary:-.18-s,brx:.58,bry:-.28+s,klx:-.22,kly:.42,flx:-.42+s,fly:.60,krx:.22,kry:.42,frx:.42+s,fry:.60})},
 hang:t=>{const s=.07*Math.sin(t*9);return pj({hy:-.28,sy:-.03,py:.28,alx:-.21,aly:-.42,blx:-.17,bly:-.80,arx:.21,ary:-.42,brx:.17,bry:-.80,klx:-.06+s*.5,kly:.52,flx:-.10+s,fly:.76,krx:.07-s*.5,kry:.52,frx:.07-s,fry:.78})},
 dizzy:t=>pj({hx:.12*Math.cos(t*9),hy:-.33+.04*Math.sin(t*9),sx:.05*Math.cos(t*9),alx:-.24,aly:.14,blx:-.34,bly:.34,arx:.24,ary:.14,brx:.34,bry:.34}),
 sit:t=>{const m=Math.max(0,Math.min(1,6-t)),s=.075*Math.sin(t*5.4)*m,n=.075*Math.sin(t*5.4+2.2)*m;return pj({hx:-.02+.03*Math.sin(t*1.7)*m,hy:-.10,sx:-.02,sy:.16,px:-.06,py:.52,alx:-.22,aly:.36,blx:-.16,bly:.58,arx:.20,ary:.34,brx:.26,bry:.54,klx:.16,kly:.40,flx:.34+s,fly:.66-Math.abs(s)*.5,krx:.26,kry:.44,frx:.46+n,fry:.64-Math.abs(n)*.5})},
 sleep:t=>{const b=.014*Math.sin(t*1.7);return pj({hx:-.46,hy:.30,sx:-.20,sy:.45+b,px:.16,py:.56,alx:-.10,aly:.30+b*2,blx:.06,bly:.40+b*2,arx:-.34,ary:.58,brx:-.54,bry:.50,klx:.36,kly:.24,flx:.50,fly:.56,krx:.34,kry:.52,frx:.60,fry:.52})},
 run:()=>{const f=PET.f,d=PET.dir,s=Math.sin(f),c2=Math.cos(2*f),lg=q=>{const u=Math.sin(q),v=Math.max(0,Math.cos(q));return[.20*u+.07,.43-.06*v,.34*u-.17*v,.71-.25*v]},L=lg(f),R=lg(f+Math.PI);
  return pj({hx:.11*d,hy:-.36+.02*c2,sx:.06*d,sy:-.10+.02*c2,px:-.02*d,py:.22+.02*c2,klx:L[0]*d,kly:L[1],flx:L[2]*d,fly:L[3],krx:R[0]*d,kry:R[1],frx:R[2]*d,fry:R[3],alx:(-.17-.13*s)*d,aly:.08,blx:(-.02-.31*s)*d,bly:.11-.10*Math.abs(s),arx:(-.09+.15*s)*d,ary:.08,brx:(.07+.31*s)*d,bry:.11-.10*Math.abs(s)})}};
/* 걷기(11.6.1): 허리를 펴고 팔은 옆에서 가볍게만 흔든다. 뛰는 것(run)과 한눈에 달라야 한다 */
PP.walk=()=>{const f=PET.f,d=PET.dir,s=Math.sin(f),b=.013*Math.cos(2*f),lg=q=>{const u=Math.sin(q),v=Math.max(0,Math.cos(q));return[.11*u+.05*v,.47-.025*v,.25*u-.02*v,.725-.10*v]},ar=q=>{const a=.60*q,h=a+.26+.22*Math.max(0,q),x=.19*Math.sin(a)+.012,y=.19*Math.cos(a)-.09+b;return[x,y,x+.20*Math.sin(h),y+.20*Math.cos(h)]},L=lg(f),R=lg(f+Math.PI),M=ar(-s),N=ar(s);
  return pj({ro:.06*s,hx:.035*d,hy:-.35+b,sx:.012*d,sy:-.09+b,px:0,py:.24+b,klx:L[0]*d,kly:L[1],flx:L[2]*d,fly:L[3],krx:R[0]*d,kry:R[1],frx:R[2]*d,fry:R[3],alx:M[0]*d,aly:M[1],blx:M[2]*d,bly:M[3],arx:N[0]*d,ary:N[1],brx:N[2]*d,bry:N[3]})};
/* 발밑의 단추를 내려다본다 */
PP.peek=()=>pj({hx:.09*PET.dir,hy:-.27,sx:.05*PET.dir,sy:-.03,px:-.03*PET.dir,py:.27,alx:-.22,aly:.14,blx:-.17,bly:.33,arx:.22,ary:.14,brx:.17,bry:.33});
/* 쪽지를 끄는 자세: 앞으로 기울고 두 손은 뒤로 뻗어 줄을 잡는다 */
PP.pull=()=>{const d=PET.dir,p=PP.run();return Object.assign(p,{hx:.24*d,hy:-.28,sx:.14*d,sy:-.04,px:-.03*d,py:.25,alx:-.12*d,aly:.02,blx:-.50*d,bly:.08,arx:-.10*d,ary:.10,brx:-.50*d,bry:.12})};
/* 늘 움직이는 자세와, 스스로 멈추는 자세(초) */
/* 왼쪽을 볼 때: 오른쪽을 보고 그린 자세의 가로 자리를 뒤집는다(PSELF는 스스로 뒤집는 자세) */
const PSELF={run:1,walk:1,pull:1,peek:1,fly:1},PJX=['hx','sx','px','alx','blx','arx','brx','klx','flx','krx','frx','ro'],pmj=J=>{const q=Object.assign({},J);for(const k of PJX)q[k]=-J[k];return q},petT=()=>{const P=PET,T=(PP[P.pose]||PP.stand)(P.pt);const J=P.dir<0&&PMX.has(P.pose)?pmj(T):T,g=P.at&&!P.in&&PGZ[P.pose]?1-(Date.now()-P.at.t-900)/500:0;if(g>0){/* 사람이 만진 쪽으로 고개가 돌아간다 */const y=P.y-(P.fix?0:scrollY-P.oy),dx=P.at.x-P.x,dy=P.at.y-y,n=Math.hypot(dx,dy)||1,k=.10*Math.min(1,g);J.hx+=k*dx/n;J.hy+=k*.6*dy/n}return J},PGZ={stand:1,look:1,csit:1,loaf:1,sit:1,knead:1};
const PLIVE={run:1,walk:1,pull:1,think:1,tumble:1,hang:1,dizzy:1,csit:1,loaf:1,perk:1},PSTOP={shrug:1.6,look:2.5,lift:3.4,jog:2.7,pushup:3.4,sit:6};

/* ── 그리기: 1칸 = 고리 반지름, 원점 = 고리 한가운데. 앱의 젤리 선(glass.js)과 같은 재료를 판에 그린다 ── */
const phx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),pmx=(a,b,t)=>{const x=phx(a),y=phx(b);return 'rgb('+x.map((v,i)=>Math.round(v+(y[i]-v)*t)).join()+')'},pal=(h,a)=>'rgba('+phx(h).join()+','+a+')';
const PCOL={},pcL=(k,L)=>{/* 밝은 바탕에서 흰빛에 가까운 색은 묻히니 남빛을 섞는다 */if(!L)return k;const n=parseInt(k.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;return .3*r+.59*g+.11*b>205&&Math.max(r,g,b)-Math.min(r,g,b)<40?'#'+[[78,r],[91,g],[134,b]].map(x=>Math.round(x[0]*.62+x[1]*.38).toString(16).padStart(2,'0')).join(''):k},pcOf=(k0,L)=>{const k=pcL(k0,L);return PCOL[k0+L]||(PCOL[k0+L]={k,b:pmx(L?'#16224E':'#000000',k,L?.88:.76),c:k,d:pmx(k,'#ffffff',.22),e:pmx(k,'#ffffff',.52)})};
function pLimb(c,x0,y0,x1,y1,x2,y2,w,C,a){const S=(col,k,dx,dy)=>{c.lineWidth=k*w;c.strokeStyle=col;const X=dx*w,Y=dy*w;c.beginPath();c.moveTo(x0+X,y0+Y);c.quadraticCurveTo(2*x1-(x0+x2)/2+X,2*y1-(y0+y2)/2+Y,x2+X,y2+Y);c.stroke()};c.globalAlpha=a;
 S('rgba(0,0,0,.30)',1.35,0,.18);S(C.b,1,0,0);S(C.c,.74,.05,.07);S(C.d,.46,.10,.13);S(C.e,.22,.16,.20);S('rgba(255,255,255,.88)',.17,-.20,-.26);c.globalAlpha=1}
function pBall(c,x,y,r,C,g){const G=(cx,cy,r0,r1,st,R)=>{const q=c.createRadialGradient(cx,cy,r0,x,y,r1);st.forEach(z=>q.addColorStop(z[0],z[1]));c.fillStyle=q;c.beginPath();c.arc(x,y,R,0,7);c.fill()};if(g)G(x,y,r*.7,r*2.3,[[0,pal(C.k,.42*g)],[.45,pal(C.k,.16*g)],[1,pal(C.k,0)]],r*2.3);
 c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.arc(x,y+r*.18,r*1.07,0,7);c.fill();G(x+r*.26,y+r*.34,r*.05,r*1.02,[[0,C.e],[.42,C.d],[.74,C.c],[1,C.b]],r);c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.ellipse(x-r*.34,y-r*.42,r*.34,r*.2,-.66,0,7);c.fill()}
/* ── 큰 시계의 화면 ── 무엇을 하는지는 그림과 색으로, 끝났는지는 고리 한 바퀴와 체크로 보여 준다. 그림은 종목 그림(ICON, 24칸)과 같은 말투로 */
const PIC={cal:'<rect x="4" y="5.2" width="16" height="15" rx="3.2"/><path d="M4 10.2h16M8.4 3v4.2M15.6 3v4.2"/><circle cx="12" cy="15.2" r="1.1"/>',todo:'<path d="M9.8 6.8h9.8M9.8 12.2h9.8M9.8 17.6h9.8"/><circle cx="5.2" cy="6.8" r="1.3"/><circle cx="5.2" cy="12.2" r="1.3"/><circle cx="5.2" cy="17.6" r="1.3"/>',rt:'<path d="M5 11.4a7.2 7.2 0 0 1 12.4-4.2l1.8 1.9M19.4 4.4v4.8h-4.8M19 12.6a7.2 7.2 0 0 1-12.4 4.2l-1.8-1.9M4.6 19.6v-4.8h4.8"/>',goal:'<path d="M6.2 20.6V4.2M6.2 5.2c3.7-2 7.2 1.6 11.6-.4v8.4c-4.4 2-7.9-1.6-11.6.4"/>',save:'<path d="M12 3.8v10.8M7.6 10.4l4.4 4.4 4.4-4.4M4.4 15.2v2.6a2.6 2.6 0 0 0 2.6 2.6h10a2.6 2.6 0 0 0 2.6-2.6v-2.6"/>'};
/* 종목 그림 글(svg)을 한 번만 길로 바꿔 둔다 */
const PIP={};function pIcon(k){if(PIP[k])return PIP[k];const P=new Path2D(),t=PIC[k]||ICON[k]||ICON.spark,A=(s,n,d)=>{const m=new RegExp(' '+n+'="([^"]+)"').exec(s);return m?+m[1]:d||0};for(const m of t.matchAll(/<(path|circle|rect|ellipse)([^>]*)>/g)){const a=m[2];if(m[1]==='path')P.addPath(new Path2D(/ d="([^"]+)"/.exec(a)[1]));else if(m[1]==='circle'){const x=A(a,'cx'),y=A(a,'cy'),q=A(a,'r');P.moveTo(x+q,y);P.arc(x,y,q,0,7)}else if(m[1]==='ellipse'){const x=A(a,'cx'),y=A(a,'cy'),g=/rotate\((-?[\d.]+)/.exec(a),w=g?g[1]*Math.PI/180:0;P.moveTo(x+A(a,'rx')*Math.cos(w),y+A(a,'rx')*Math.sin(w));P.ellipse(x,y,A(a,'rx'),A(a,'ry'),w,0,7)}else{const x=A(a,'x'),y=A(a,'y'),w=A(a,'width'),h=A(a,'height'),q=A(a,'rx');P.moveTo(x+q,y);P.arcTo(x+w,y,x+w,y+h,q);P.arcTo(x+w,y+h,x,y+h,q);P.arcTo(x,y+h,x,y,q);P.arcTo(x,y,x+w,y,q);P.closePath()}}return PIP[k]=P}
/* 그림 하나를 젤리 선으로. z = 크기(1 = 고리 안에 꽉) */
function pIconDraw(c,k,z,C,a){if(z<.02||a<.02)return;const P=pIcon(k),u=1.16/24*z;c.save();c.globalAlpha=a;c.scale(u,u);c.translate(-12,-12);c.lineCap='round';c.lineJoin='round';const S=(col,w,dx,dy)=>{c.save();c.translate(dx,dy);c.strokeStyle=col;c.lineWidth=w;c.stroke(P);c.restore()};S('rgba(0,0,0,.42)',3.5,0,.7);S(C.b,3,0,0);S(C.c,2.3,.1,.12);S(C.d,1.4,.16,.2);S('rgba(255,255,255,.85)',.55,-.42,-.5);c.restore()}
/* 표시: 체크 · 위 · 더 위 · 아래 · 더 아래. m = 그려진 정도(0~1) */
const PMK={ok:[[[-.40,.03],[-.12,.31]],[[-.12,.31],[.42,-.27]]],up:[[[-.32,.06],[0,-.28]],[[0,-.28],[.32,.06]],[[0,-.22],[0,.42]]],up2:[[[-.34,.02],[0,-.34]],[[0,-.34],[.34,.02]],[[-.34,.38],[0,.02]],[[0,.02],[.34,.38]]],dn:[[[-.32,-.06],[0,.28]],[[0,.28],[.32,-.06]],[[0,.22],[0,-.42]]],dn2:[[[-.34,-.02],[0,.34]],[[0,.34],[.34,-.02]],[[-.34,-.38],[0,-.02]],[[0,-.02],[.34,-.38]]]};
function pMark(c,k,m,z){const L=PMK[k]||PMK.ok,n=L.length;c.save();c.scale(z,z);const Z={b:'#DDE4FF',c:'#FFFFFF',d:'#FFFFFF',e:'#FFFFFF'};L.forEach((s,i)=>{const u=Math.max(0,Math.min(1,m*n-i));if(u<=0)return;const x=s[0][0]+(s[1][0]-s[0][0])*u,y=s[0][1]+(s[1][1]-s[0][1])*u;pLimb(c,s[0][0],s[0][1],(s[0][0]+x)/2,(s[0][1]+y)/2,x,y,.215,Z,1)});c.restore()}
/* 평가 얼굴(core.js의 face와 같은 치수): 시계 친구의 시계가 그 목표의 요즘 얼굴이 된다. k = 눈이 떠진 정도, h = 바늘 입이 벌어진 정도(0 = 9시 15분) */
function pFace(c,t,k,h,L){const s=.058,C=pcOf(FCC[t][0],0),[hx,hy,py,ey]=FCH[t],Y=(25.6+(py-25.6)*h-20)*s,X=hx*s*Math.min(1,k*1.2),H=hy*h*s,ink=FCC[t][2];c.save();c.lineCap='round';c.lineJoin='round';
 [-5.8,5.8].forEach(x=>{c.save();c.translate(x*s,(ey-20)*s);c.scale(k,k);c.fillStyle=c.strokeStyle=ink;c.lineWidth=.155;c.beginPath();if(t===0){c.moveTo(-.17,.07);c.quadraticCurveTo(0,-.19,.17,.07);c.stroke()}else if(t===4){c.moveTo(-.165,-.03);c.quadraticCurveTo(0,.13,.165,-.03);c.stroke()}else{c.arc(0,0,.142,0,7);c.fill()}c.restore()});
 const V=(w,col,dx,dy)=>{c.strokeStyle=col;c.lineWidth=w*Math.min(1,k);c.beginPath();c.moveTo(-X+dx,Y+H+dy);c.lineTo(dx,Y+dy);c.lineTo(X+dx,Y+H+dy);c.stroke()};V(.28,C.b,0,0);V(.21,C.c,0,0);V(.07,ink,-.015,-.032);c.fillStyle=ink;c.beginPath();c.arc(0,Y,.12*Math.min(1,k),0,7);c.fill();c.restore()}
/* 고리를 색으로 채우기(0~1): 12시에서 시계 방향 */
function pSweep(c,k,C,L,tr){if(tr){c.strokeStyle=pal(C.k,.2*tr);c.lineWidth=.13;c.beginPath();c.arc(0,0,.895,0,7);c.stroke()}if(k<=.004)return;const rm=.895,w=.17,a0=-Math.PI/2,a1=a0+Math.PI*2*Math.min(1,k),D=(col,q,g)=>{c.strokeStyle=col;c.lineWidth=w*q;c.beginPath();c.arc(0,0,rm,a0+(k<1?.09:0),Math.max(a0+.1,a1-(k<1?.09:0)));c.stroke()};D(pal(C.k,.10),2.5);D(pal(C.k,.13),1.8);D(C.b,1.02);D(C.c,.72);D(C.d,.36);D('rgba(255,255,255,.75)',.12)}
/* o: rot 고리가 돈 각 · arcs [[시작도, 끝도, 색]] · col 몸 색 · L 밝은 배경 · px 한 칸의 화면 점 수 */
function petRing(c,p,o){const px=1/o.px,L=o.L?1:0,C=pcOf(o.col,L);c.lineCap='round';c.lineJoin='round';const V=o.V,Vc=V&&V.col?pcOf(V.col,L):null,sw=V?V.rg:0,df=V?V.df:0;
 let g=c.createRadialGradient(0,-.1,.1,0,0,1);/* 글자 위에 서도 뒤 글자가 비쳐 섞이지 않을 만큼 짙은 유리 */g.addColorStop(0,L?'rgba(250,252,255,.84)':'rgba(11,17,37,.82)');g.addColorStop(.7,L?'rgba(236,243,255,.88)':'rgba(11,17,37,.87)');g.addColorStop(1,L?'rgba(214,228,255,.92)':'rgba(18,27,54,.92)');c.fillStyle=g;c.beginPath();c.arc(0,0,1,0,7);c.fill();
 g=c.createRadialGradient(.30,.62,0,.30,.62,.75);const gw=V&&(V.a>.3||V.f>.3)&&V.col?V.col:o.pal?'#8F7BFF':o.col;g.addColorStop(0,pal(gw,.30));g.addColorStop(1,pal(gw,0));c.fillStyle=g;c.beginPath();c.arc(0,0,.98,0,7);c.fill();
 const rm=.895,w=.17;c.lineWidth=w;c.strokeStyle=L?'rgba(40,60,124,.10)':'rgba(255,255,255,.09)';c.beginPath();c.arc(0,0,rm,0,7);c.stroke();
 if(df>.01){/* 끝났다: 고리 안이 그 색으로 찬다 */const q=c.createRadialGradient(-.22,-.34,.05,0,0,.86);q.addColorStop(0,Vc.d);q.addColorStop(.45,Vc.c);q.addColorStop(1,Vc.b);c.globalAlpha=Math.min(1,df);c.fillStyle=q;c.beginPath();c.arc(0,0,.82*(.4+.6*Math.min(1,df)),0,7);c.fill();c.globalAlpha=1}
 c.save();c.rotate(o.rot||0);const ao=V?V.ao==null?1-sw:V.ao:1;if(ao>.01)(o.arcs||[]).forEach(a=>{const s=(a[0]-90)*Math.PI/180+.10,e=(a[1]-90)*Math.PI/180-.10;if(e<=s)return;const K=pcOf(a[2],L),D=(col,k)=>{c.strokeStyle=col;c.lineWidth=w*k;c.beginPath();c.arc(0,0,rm,s,e);c.stroke()};c.globalAlpha=.92*ao;D(K.b,.92);D(K.c,.6);D(K.d,.3);c.globalAlpha=1});
 c.globalAlpha=1-Math.min(1,Math.max(df,V&&V.f||0,V&&o.up?Math.min(1,V.a)*o.up:0));for(let i=0;i<12;i++){const mj=i%3===0,a=i*Math.PI/6,r1=mj?.62:.69;c.strokeStyle=L?'rgba(22,34,78,'+(mj?.75:.34)+')':'rgba(255,255,255,'+(mj?.82:.34)+')';c.lineWidth=mj?.062:.05;c.beginPath();c.moveTo(r1*Math.sin(a),-r1*Math.cos(a));c.lineTo(.75*Math.sin(a),-.75*Math.cos(a));c.stroke()}c.globalAlpha=1;
 c.restore();if(sw||V&&V.tr)pSweep(c,sw,Vc,L,V.tr||0);
 const ln=(r,st,lw)=>{const q=c.createLinearGradient(-.75,-.75,.75,.75);st.forEach(s=>q.addColorStop(s[0],L?'rgba(40,60,124,'+(s[1]*.7).toFixed(2)+')':'rgba(255,255,255,'+s[1]+')'));c.strokeStyle=q;c.lineWidth=lw;c.beginPath();c.arc(0,0,r,0,7);c.stroke()};
 ln(rm+w/2,[[0,.95],[.42,.30],[.62,.14],[1,.66]],Math.max(px*1.2,.045));ln(rm-w/2,[[0,.12],[.5,.18],[1,.72]],Math.max(px*.9,.034));
 const pz=(V?V.p:1)*(o.iz==null?1:o.iz);if(pz<.03){}else{c.save();if(pz<.999){c.scale(pz,pz);c.globalAlpha=Math.min(1,pz*1.4)}
 if(o.pal)palDraw(c,o.pal,o.H);else{c.save();/* 바늘이 된 고양이(cat.js) */catDraw(c,o.RK||cClock(physNow().m),{col:o.col,L,px:o.px});c.restore()}
 c.restore()}if(V&&(V.a>.02||V.m>.01||V.f>.01)){/* 창 끝에서 얼굴만 내밀고 있을 땐 보이는 쪽으로 올려 다 보이게 */const u=o.up||0;c.save();if(u){c.translate(0,-.37*u);c.scale(1-.36*u,1-.36*u)}if(V.a>.02&&Vc)pIconDraw(c,V.ic,V.a,Vc,Math.min(1,V.a*1.5));if(V.m>.01)pMark(c,V.mk,V.m,V.mz);if(V.f>.01)pFace(c,V.ft,V.f,V.fh,L);c.restore()}
 if(o.memo&&o.iz===1)petMemoDraw(c);
 c.strokeStyle=L?'rgba(255,255,255,.9)':'rgba(255,255,255,.46)';c.lineWidth=.07;c.beginPath();c.arc(0,0,.70,Math.PI*1.12,Math.PI*1.36);c.stroke();c.beginPath();c.arc(0,0,.70,Math.PI*1.42,Math.PI*1.45);c.stroke()}
/* 고양이는 시계 밖에서 산다(12.0). o.rg = 큰 시계가 나와 있는 정도(0 없음 · 1 다 나옴). 없을 땐 고양이만, 나올 땐 목에 건 작은 시계가 커지며 고양이를 덮고 그 안에 바늘이 된 고양이나 그림이 나타난다.
   o.az = 매달려 있는 정도(0 발을 바닥에 · 1 앞발을 위에) */
const PZ=1.60,catTy=az=>(1-.700*PZ)*(1-az)+(-.98+.80*PZ)*az;
function petDraw(c,p,o){const g=o.rg==null?o.pal?1:0:o.rg,P0=p;if(!o.pal&&!CT[o.pose]&&o.pose!=='clock')p=cMj(p,o.pose);if(g>=1){petRing(c,p,o.pal?o:Object.assign({},o,{iz:o.ih==null?1:o.ih}));return}
 const fx=o.fx==null?o.mx?-1:1:o.fx,s=fx<0?-1:1,K=catTurn(o.K||catPose(o.pose||'csit',o.mx?pmj(P0):P0,o.pt||0),Math.abs(fx)),ty=catTy(o.az||0),T=catTagAt(K);
 const e=pss(g),X0=s*T[0]*PZ*(1-e),Y0=(ty+T[1]*PZ)*(1-e),u=g>0?pss((g-.04)/.50):0;if(u<1){const Pr=o.PR&&PRP[o.PR],pd=f=>{if(!f)return;c.save();if(o.mx)c.scale(-1,1);const z=o.pz==null?1:o.pz;if(z<1){c.translate(0,.2);c.scale(z,z);c.translate(0,-.2)}if(Pr.g)c.translate(0,-Pr.g);f(c,o.mx?pmj(p):p,o.pt||0,o.po||null);c.restore()};c.save();/* 시계가 커지는 만큼 고양이는 그 안으로 쏙 들어간다 */if(u){c.translate(X0,Y0);c.scale(1-.80*u,1-.80*u);c.translate(-X0,-Y0)}c.translate(0,ty);c.scale(PZ,PZ);
  if(o.gs&&!u){/* 발밑 그늘 */const w=Math.abs(K.cx-K.rx)*.5+.24,q=c.createRadialGradient(0,0,.02,0,0,1);q.addColorStop(0,'rgba(0,0,0,.40)');q.addColorStop(1,'rgba(0,0,0,0)');c.save();c.translate((K.rx+K.cx)/2*s,.700);c.scale(w,.050);c.fillStyle=q;c.beginPath();c.arc(0,0,1,0,7);c.fill();c.restore()}
  if(Pr)pd(Pr.b);c.save();if(o.rl){const x=(K.rx+K.cx)/2*s,y=(K.ry+K.cy)/2;c.translate(x,y);c.rotate(o.rl);c.translate(-x,-y)}c.save();c.scale(s,1);catDraw(c,K,{col:o.col,L:o.L,px:o.px*PZ,air:o.gs===false,tag:()=>catCollar(c,K,g<.02,o,s,fx),memo:o.memo,mid:()=>{c.save();c.scale(s,1);if(p.br>.02)petBar(c,p,o.L?1:0);if(Pr)pd(Pr.m);c.restore()}});c.restore();if(o.hat)petHatDraw(c,o.hat,K,s);if(o.edge!=null)catGrip(c,K.hx*s,(o.edge-ty)/PZ,o);c.restore();if(Pr)pd(Pr.f);c.restore()}
 if(g>.012){/* 목의 시계 자리에서 가운데로 커진다 */const z0=.066*PZ,z=z0+(1-z0)*e;c.save();c.translate(X0,Y0);c.scale(z,z);const w=1-pc01((g-.5)/.4);if(w>0){c.globalAlpha=w;c.fillStyle=o.L?'#EAF0FC':'#0B1125';c.beginPath();c.arc(0,0,.98,0,7);c.fill();c.globalAlpha=1}petRing(c,p,Object.assign({},o,{iz:(o.ih==null?1:o.ih)*pss((g-.36)/.5)}));c.restore()}}
/* 역기 */
function petBar(c,p,L){const y=(p.bly+p.bry)/2,Z=pcOf('#DCE3FF',L),W=p.lw;pLimb(c,-.66,y,0,y,.66,y,W*.40,Z,p.br);[-1,1].forEach(s=>{pLimb(c,s*.56,y-.17,s*.56,y,s*.56,y+.17,W*.72,Z,p.br);pLimb(c,s*.70,y-.10,s*.70,y,s*.70,y+.10,W*.56,Z,p.br)})}
/* 가만히 있는 그림(해설 카드 · 답 옆): <canvas class="pav" data-p="자세" data-w="k|h"> 를 화면에 두면 그려 준다 */
const petAv=(pose,who,z)=>'<canvas class="pav" data-p="'+(CAV[pose]||pose)+'" data-w="'+(who||'h')+'"'+(z?' style="width:'+z+'px;height:'+z+'px"':'')+' aria-hidden="true"></canvas>';
function pavSync(){$$('canvas.pav:not([data-ok])').forEach(v=>{const z=v.offsetWidth;if(!z)return;v.dataset.ok=1;const D=Math.min(3,devicePixelRatio||2),r=z/2/1.42;v.width=v.height=Math.round(z*D);const c=v.getContext('2d');c.setTransform(r*D,0,0,r*D,z/2*D,(z/2+r*.16)*D);petDraw(c,(PP[v.dataset.p]||PP.clock)(0),{rg:v.dataset.p==='clock'?1:0,ih:1,az:0,pose:PP[v.dataset.p]?v.dataset.p:'clock',rot:0,arcs:petArcs(),col:PETC[v.dataset.w]||PETC.h,L:bgOf()==='cloud',px:r*D})})}
/* 오늘 시계판의 색 조각(지금 보고 있는 반나절) */
const PCSS={};function petCss(i){const k=bgOf()+i;if(PCSS[k])return PCSS[k];const v=getComputedStyle(document.documentElement).getPropertyValue('--c'+(i||8)).trim(),h=/^#[0-9a-f]{6}$/i.test(v)?v:/^#[0-9a-f]{3}$/i.test(v)?'#'+[...v.slice(1)].map(x=>x+x).join(''):'#D8DCEA';return PCSS[k]=i?h:'#D8DCEA'}
function petArcs(){if(!S||!S.prof)return [];const h=physNow().m<720?0:1,W0=h*720;return todayItems().filter(x=>x.B&&x.A<W0+720&&x.B>W0).map(x=>[(Math.max(x.A,W0)-W0)/2,(Math.min(x.B,W0+720)-W0)/2,petCss(x.c||0)])}

/* ── 드문 손님 ── 고양이 자리는 언제나 고양이 것이다(12.1). 둘은 잠깐 들렀다 간다(petVisit). 전엔 시계 안에 들어앉아 하루나 밤을 통째로 차지해서, 밤에만 여는 사람은 고양이를 한 번도 못 봤다.
   산양이 오는 날(palDay): 두 주 넘게 안 깨지던 최고 기록을 깬 날 · 한 달 넘게 이어 온 목표의 그날 · 50번째와 100번째마다.
   부엉이가 오는 밤(palNight): 잘 시간이 한 시간 넘게 지났는데 앱을 연 밤.
   전에 아이콘으로 그린 얼굴 그대로(100칸 그림). H = {x, y 자리 · t 갸웃 · ex, ey 눈길 · bl 감은 정도 · fx 보는 쪽(1 오른쪽)} */
const P2={},p2=s=>P2[s]||(P2[s]=new Path2D(s));
function pgr(c,o,st){const g=o.length===4?c.createLinearGradient(...o):c.createRadialGradient(o[0],o[1],0,o[0],o[1],o[2]);st.forEach(x=>g.addColorStop(x[0],x[1]));return g}
function pel(c,x,y,rx,ry,f){c.fillStyle=f;c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,7);c.fill()}
/* 납작한 번짐: 동그란 번짐을 눌러 그린다 */
function pfz(c,x,y,rx,ry,st){c.save();c.translate(x,y);c.scale(1,ry/rx);pel(c,0,0,rx,rx,pgr(c,[0,0,rx],st));c.restore()}
const POB='M48 22 C70 20 84 36 83 56 C82 78 68 92 48 92 C30 92 19 80 19 61 C19 40 28 24 48 22 Z',PNV='#1A1446',
 PGB='M23.5 47 C24 41 30 38.6 37 39.6 C44 40.6 49.4 39.6 53 34.6 C55.8 30.6 56.6 25.6 59.4 20.8 C62.6 15.2 69.6 13 75 15.8 C80.4 18.8 85 24.6 87 29.6 C88.5 33.4 86.2 36.8 82.2 37.4 C78.2 38 75 39.2 73.2 42.4 C71.2 46 71.4 50 70.4 55 C69.2 61.4 66 65 60 66 C50 67.6 40 67.6 33 66 C26 64.2 22.4 58.4 22.8 52.4 C22.9 50.4 23.2 48.6 23.5 47 Z',
 PGN='M68 17.6 C66.6 8.4 58 1.8 47.4 2.4 C38.6 3 32.6 8.8 32 17 C31.8 19.8 35.2 20.4 36.2 17.8 C38 12.6 42.4 10 48 10.4 C54.4 10.9 58.6 14.4 60.4 19.8 C61.4 22.2 68.4 20.6 68 17.6 Z',
 PGL='M-5.2 -6 C-5.6 4 -4.1 8.4 -3.7 12 C-3.4 14.4 -3.5 17 -3.5 20.4 Q-3.5 23.4 -.8 23.4 L1.4 23.4 Q3.9 23.4 3.9 20.4 C3.9 17 3.7 14.4 4 12 C4.5 8.4 5.8 4 5.4 -6 Z',PGF='M-4 1 C-4.2 5 -3.9 8.4 -3.7 12 C-3.4 14.4 -3.5 17 -3.5 20.4 Q-3.5 23.4 -.8 23.4 L1.4 23.4 Q3.9 23.4 3.9 20.4 C3.9 17 3.7 14.4 4 12 C4.2 8.4 4.3 5 4 1 Z',PGO='M-3.5 18.9 Q.2 17.9 3.9 18.9 L3.9 20.4 Q3.9 23.4 1.4 23.4 L-.8 23.4 Q-3.5 23.4 -3.5 20.4 Z';
function palOwlDraw(c,H,wg){const jt=(a,b)=>pgr(c,[0,a,0,b],[[0,'#A8F5DC'],[.6,'#C7BBFF'],[1,'#9C88FF']]);if(wg&&wg[0]>.02)[-1,1].forEach(m=>{c.save();c.translate(51+m*25,52);c.scale(m*wg[0],1);c.rotate(wg[1]);c.translate(-76,-52);c.fillStyle=jt(30,66);c.fill(p2('M70 44 C86 31 110 27 126 39 C122 45 118 48 113 49 C115 54 110 58 103 58 C103 63 96 66 89 65 C82 66 74 64 70 60 Z'));c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=1.6;c.lineCap='round';c.stroke(p2('M84 46 Q98 41 112 49 M82 53 Q93 51 102 58'));c.restore()});c.fillStyle=jt(6,27);c.fill(p2('M56 25 Q50 10 34 6 Q42 16 44 27 Z'));c.fillStyle=pgr(c,[31.8,20,51,92],[[0,'#C8FBEA'],[.45,'#D9D2FF'],[1,'#A493FF']]);c.fill(p2(POB));
 c.save();c.clip(p2(POB));pfz(c,46,74,30,18,[[0,'rgba(106,61,255,.75)'],[.5,'rgba(91,134,255,.45)'],[1,'rgba(127,216,240,0)']]);pfz(c,38,30,17,9,[[0,'rgba(255,255,255,.75)'],[1,'rgba(255,255,255,0)']]);c.strokeStyle='rgba(255,255,255,.26)';c.lineWidth=4.6;c.stroke(p2(POB));c.lineWidth=2;c.stroke(p2(POB));c.restore();
 c.fillStyle=jt(22,44);c.fill(p2('M30 33 Q16 22 3 22 Q12 32 22 44 Z'));const b=1-H.bl;[[45,49,12.5,12.5],[68,47,9.2,10.4]].forEach(e=>{pfz(c,e[0],e[1],e[2]*1.38,e[3]*1.38,[[.55,'rgba(142,123,234,.38)'],[1,'rgba(142,123,234,0)']]);if(b<.25){c.strokeStyle=PNV;c.lineWidth=2.6;c.lineCap='round';c.beginPath();c.arc(e[0],e[1]-3,e[2]*.62,.4,Math.PI-.4);c.stroke();return}pel(c,e[0],e[1],e[2],e[3]*b,'#fff');c.save();c.beginPath();c.ellipse(e[0],e[1],e[2],e[3]*b,0,0,7);c.clip();pel(c,e[0]+2.3+H.ex*2.6,e[1]-1.2+H.ey*2.8,e[2]*.66,e[3]*.66,PNV);c.restore()});
 c.fillStyle='#FFB27A';c.fill(p2('M56.91 58.5 Q59.38 57.55 61.47 58.69 L59.95 62.11 Q59.38 62.87 58.81 61.92 Z'))}
function palGoatDraw(c,H){const lin=(x0,y0,x1,y1,st)=>pgr(c,[x0,y0,x1,y1],st),leg=(x,y,a,far)=>{c.save();c.translate(x,y);c.rotate(a);c.fillStyle=far?lin(0,1,0,23,[[0,'#A899F2'],[1,'#8C7BE0']]):lin(0,-6,0,23,[[0,'rgba(195,183,255,0)'],[.34,'#C6BBFF'],[1,'#B3A4FF']]);c.fill(p2(far?PGF:PGL));c.fillStyle=far?'#5B49B8':'#7461D6';c.fill(p2(PGO));c.restore()};
 leg(64.5,60,H.a2,1);leg(38.5,60,H.a4,1);c.fillStyle=lin(28,35,18,46,[[0,'#E4DCFF'],[1,'#9F8DF5']]);c.fill(p2('M25.2 46.4 C20.4 45.4 16.8 41.2 18 36.8 C18.6 34.8 21.2 35 21.6 37 C22.2 40 24.8 41.8 28 42 Z'));
 c.save();c.translate(4.6,-1.2);c.fillStyle=lin(68,20,32,2,[[0,'#1F9C84'],[1,'#6FD9BE']]);c.fill(p2(PGN));c.restore();c.fillStyle='#EDE8FF';c.fill(p2('M81.4 36.6 C81.2 41.6 78.2 46.4 73.6 48.8 C72.2 45 72.6 40.6 74.6 37.6 Z'));
 c.fillStyle=lin(39,13,58,67,[[0,'#FFFFFF'],[.48,'#E9E3FF'],[1,'#AC9BFF']]);c.fill(p2(PGB));c.save();c.clip(p2(PGB));pfz(c,45,60,25,13,[[0,'rgba(106,61,255,.55)'],[.5,'rgba(91,134,255,.28)'],[1,'rgba(127,216,240,0)']]);pfz(c,37,44,14,5,[[0,'rgba(255,255,255,.9)'],[1,'rgba(255,255,255,0)']]);pfz(c,68,19,9,5,[[0,'rgba(255,255,255,.9)'],[1,'rgba(255,255,255,0)']]);c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=2.2;c.stroke(p2(PGB));c.restore();
 leg(60,60,H.a1);leg(30.5,60,H.a3);c.fillStyle=lin(63,22,46,31,[[0,'#E4DCFF'],[1,'#9F8DF5']]);c.fill(p2('M61.6 23.6 C55.8 20.8 48.8 22.6 45.4 28.4 C50.6 31.8 58 31.4 62.2 28.2 C64.2 26.6 63.8 24.6 61.6 23.6 Z'));c.fillStyle='rgba(143,123,238,.45)';c.fill(p2('M59.4 25.4 C55.6 24.2 51.8 25 49.2 27.8 C52.6 29 57 28.8 59.8 27.4 Z'));
 c.fillStyle=lin(68,20,32,2,[[0,'#2FC9A6'],[.55,'#7DEBCB'],[1,'#D4FFF1']]);c.fill(p2(PGN));c.strokeStyle='rgba(31,169,140,.5)';c.lineWidth=1.1;c.lineCap='round';c.stroke(p2('M57.8 7.4 Q56.4 10 57 12.6 M50.4 4.6 Q49.4 7.4 50 10 M42.6 5 Q42.8 7.6 44.4 10 M36.6 9.2 Q37.6 11 39.4 12.4'));
 const b=1-H.bl;if(b<.25){c.strokeStyle=PNV;c.lineWidth=1.7;c.beginPath();c.arc(74.4,23.6,3,.4,Math.PI-.4);c.stroke()}else pel(c,74.4+H.ex*.7,24.8+H.ey*.7,2.9,3.4*b,PNV);c.strokeStyle='#8C78E6';c.lineWidth=1.2;c.stroke(p2('M86.6 32.8 Q84.4 34.6 81.8 33.8'));pel(c,85,28.8,.9,.9,'#8C78E6')}
const PLK=['x','y','t','ex','ey','bl','fx','a1','a2','a3','a4'],PLS={goat:[.0177,0,51,43.5,0],owl:[.01458,.036,50,57,-.14]};
function palDraw(c,k,H){const q=PLS[k];c.save();c.scale(H.fx,1);c.translate(H.x,q[1]+H.y);c.scale(q[0],q[0]);c.rotate(H.t+q[4]);c.translate(-q[2],-q[3]);pfz(c,k==='owl'?51:50,k==='owl'?62:50,k==='owl'?40:42,k==='owl'?42:38,[[.5,'rgba(0,0,0,.30)'],[1,'rgba(0,0,0,0)']]);if(k==='owl')palOwlDraw(c,H);else palGoatDraw(c,H);c.restore()}
/* 얼굴의 자세: 팔다리가 없으니 갸웃거림 · 눈길 · 오르내림으로 말한다 */
const PLP={stand:()=>({}),look:t=>t<2.42?{t:.12*Math.sin(t*2.6),ex:Math.sin(t*2.6),bl:t>1.12&&t<1.25||t>1.42&&t<1.53?1:0}:{}},
 PLG={cheer:t=>({x:-.02,y:-.03,t:-.36+.04*Math.sin(t*20),a1:-.62+.22*Math.sin(t*16),a2:-.95-.22*Math.sin(t*16),a3:.36,a4:.30}),fly:()=>({y:-.04,a1:-.7,a2:-.95,a3:.7,a4:.95,ey:-.6}),crouch:()=>({y:.12,a1:-.5,a2:-.6,a3:.5,a4:.6})},
 PL0={x:0,y:0,t:0,ex:0,ey:0,bl:0,fx:1,a1:0,a2:0,a3:0,a4:0},palPose=(k,t,fx)=>Object.assign({},PL0,{fx:fx||1},(PLG[k]||PLP[k]||PLP.stand)(t));
let PLD=null;
function palDay(){const k=TODAY+'|'+REV;if(PLD&&PLD.k===k&&PLD.S===S)return PLD.v;let v='';const T=S.tp.filter(p=>!isBody(p)),n1=T.reduce((a,p)=>a+(S.xl[p.id]||[]).filter(e=>e.d<=TODAY).length,0),n0=T.reduce((a,p)=>a+(S.xl[p.id]||[]).filter(e=>e.d<TODAY).length,0);
 for(let n=n0+1;n<=n1;n++)if(n===50||n%100===0)v='n:'+n;if(!v)for(const x of GD())if(x.d===TODAY&&isDate(String(x.at).slice(0,10))&&dd(x.at.slice(0,10),x.d)>=30){v='g:'+x.id;break}
 if(!v)for(const p of T)for(const e of xlOf(p.id).filter(x=>x.d===TODAY)){const t=talkOf(p,e);if(t&&t.pb&&dd(t.pb,e.d)>=14)v='r:'+p.id}PLD={k,S,v};return v}
function palNight(){const L=rtsOf(TODAY),sl=L.find(r=>r.key==='sleep'),wk=L.find(r=>r.key==='wake');if(!sl)return false;const a=physNow().m,z=(rtEnd(sl)||sl.A)%1440,w=wk?wk.A:360,n=((a-z)%1440+1440)%1440,len=((w-z)%1440+1440)%1440;return n>=60&&n<len}

/* 지나갈 점들을 부드럽게 잇는 길 */
function flySpl(A){const q=[],n=A.length;for(let i=0;i<n-1;i++){const a=A[i-1]||A[i],b=A[i],e=A[i+1],z=A[i+2]||A[i+1];for(let k=0;k<24;k++){const t=k/24,t2=t*t,t3=t2*t,f=j=>.5*(2*b[j]+(e[j]-a[j])*t+(2*a[j]-5*b[j]+4*e[j]-z[j])*t2+(3*b[j]-a[j]-3*e[j]+z[j])*t3);q.push([f(0),f(1)])}}q.push(A[n-1]);const L=[0];for(let i=1;i<q.length;i++)L.push(L[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));return{q,L,len:L[L.length-1]}}
function flyAt(S,d){let i=0,j=S.L.length-2;while(i<j){const m=(i+j+1)>>1;if(S.L[m]<=d)i=m;else j=m-1}const u=Math.min(1,(d-S.L[i])/((S.L[i+1]-S.L[i])||1));return[S.q[i][0]+(S.q[i+1][0]-S.q[i][0])*u,S.q[i][1]+(S.q[i+1][1]-S.q[i][1])*u]}
const FLB=112;
const GTF=40*PLS.goat[0];
function flyPut(F,e){const P=PET;if(!F||!e)return;if(F.g){const D=P.D,c=e.getContext('2d'),q=PLS.goat,u=P.R*q[0]*F.k*D,ft=40;e.style.transform='translate3d('+(F.x-FLB/2).toFixed(2)+'px,'+(F.y-FLB/2).toFixed(2)+'px,0)';c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,e.width,e.height);c.translate(e.width/2,e.height/2);c.scale(u,u);c.translate(0,ft);c.scale(F.H.fx/Math.sqrt(F.q),F.q);c.translate(0,-ft);c.translate(F.H.x/q[0]*.4,F.ph==='set'||F.gd?F.H.y/q[0]*.5:0);c.rotate(F.H.t);c.translate(-q[2],-q[3]);palGoatDraw(c,F.H);return}const D=P.D,c=e.getContext('2d'),u=P.R*PLS.owl[0]*F.k*D,b=F.ph==='perch'?0:-3.2*Math.sin(F.f+.6)*F.am*F.w;e.style.transform='translate3d('+(F.x-FLB/2).toFixed(2)+'px,'+(F.y+b-FLB/2).toFixed(2)+'px,0)';c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,e.width,e.height);c.translate(e.width/2,e.height/2);c.scale(u*F.H.fx,u);c.rotate(F.H.t-.14);c.translate(-50,-57);if(F.grip||F.ph==='perch'){/* 발 */c.strokeStyle='#FFB27A';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(41,88);c.lineTo(40,98);c.moveTo(58,89);c.lineTo(59,99);c.stroke()}palOwlDraw(c,F.H,[F.w,-.12+.78*Math.sin(F.f)*F.am-(1-F.am)*.10])}

/* ── 큰 시계의 화면 셈 ── V = {ic 그림, col 색, a 그림 크기, p 바늘이 된 고양이 크기, rg 고리, df 채움, mk 표시, m 그려진 정도, mz 표시 크기, on 띄워 둘지}
   띄워 두기(vwHold): 적는 동안 알아들은 것을 보여 준다. 끝냄(show 걸음): 그림 → 고리 한 바퀴 → 색이 차고 체크 → 시계가 목으로 줄어든다(end) */
function vwSet(ic,cl){const P=PET;if(!P.vw)P.vw={ic,col:cl,a:0,av:0,p:1,pv:0,rg:0,df:0,mk:'ok',m:0,mz:1,f:0,fh:0,ft:2,on:true};const V=P.vw;if(V.ic!==ic||V.col!==cl){V.ic=ic;V.col=cl;V.a=Math.min(V.a,.62);V.av=3}V.on=true;petKick();return V}
function vwHold(ic,cl){const P=PET;if(P.mode==='off')return;if(!ic){if(P.vw&&!P.vw.sh){P.vw.on=false;petKick()}return}if(P.vw&&P.vw.sh)return;vwSet(ic,cl)}
function vwStep(d){const P=PET,V=P.vw;if(V.sh&&V.sh!==P.c){V.sh=null;V.on=false;V.av=V.pv=0}if(!V.sh){V.df=Math.max(0,V.df-d*6);V.rg=Math.max(0,V.rg-d*5);V.m=Math.max(0,V.m-d*7);V.f=Math.max(0,V.f-d*7);const ta=V.on?1:0,tp=V.on?0:1;V.av+=((ta-V.a)*560-V.av*(V.on?24:42))*d;V.a=Math.max(0,V.a+V.av*d);V.pv+=((tp-V.p)*(V.on?900:460)-V.pv*(V.on?56:24))*d;V.p=Math.max(0,V.p+V.pv*d);if(!V.on&&V.a<.02&&V.df+V.rg+V.m+V.f<.01&&Math.abs(V.p-1)<.01&&Math.abs(V.pv)<.05)P.vw=null}}
const vwLive=()=>{const V=PET.vw;return !!V.sh||!V.on||V.df+V.rg+V.m+V.f>0||Math.abs(V.a-1)>.004||Math.abs(V.av)>.03||V.p>.004};
function vwShow(c,d){const P=PET,V=P.vw,q=c.q||0,ct=c.ct==null?(c.ct=V&&!q&&V.a>.8?1:0):c.ct,/* ct: 적는 동안 떠 있던 그림을 그대로 이어받는다 */t=c.t+(ct?.24:0),E=(a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)},pop=(a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u===0?0:1-Math.exp(-5.4*u)*Math.cos(7.4*u)};if(!V){petNext();return}
 V.mk=c.mk||'ok';const a0=c.a0==null?(c.a0=V.a):c.a0,p0=c.p0==null?(c.p0=V.p):c.p0;/* q = 그림 없이 표시만(목표 평가) */
 /* 앞의 얼굴이나 색이 남아 있으면 먼저 걷는다: 잇달아 고쳐 누르면 얼굴 위에 화살표가 겹쳤다 */if(c.f0==null){c.f0=V.f||0;c.d0=V.df||0}V.f=c.f0*(1-E(0,.15));V.p=p0*(1-E(0,.14));V.a=q?0:t<.70?ct?1+.05*Math.sin(Math.PI*E(.24,.5)):Math.max(a0*(1-E(.0,.1)),pop(.08,.42)):Math.max(0,1-E(.70,.80));V.rg=q?E(.08,.38):E(.24,.70);V.df=Math.max(q?E(.28,.40):E(.70,.82),c.d0*(1-E(0,.12)));V.m=q?E(.36,.58):E(.80,1.0);V.mz=1+.16*Math.sin(Math.PI*E(q?.52:.94,q?.78:1.20));
 if(!c.h1&&V.df>.5){c.h1=1;P.vq=5.5;haptic()}/* 목표를 평가했으면 화살표 다음에 시계가 그 목표의 요즘 얼굴이 된다: 색이 걷히며 두 눈이 떠지고, 바늘이 9시 15분에서 웃거나 우는 자리로 돌아간다 */const fc=q&&c.ft!=null,A=1.10;if(fc&&t>A){V.col=FCC[c.ft][0];V.ft=c.ft;V.mz*=1-E(A,A+.12);if(t>A+.12)V.m=0;V.df=1-E(A+.05,A+.25);V.rg=1;V.f=pop(A+.13,A+.5);V.fh=pop(A+.34,A+.86);if(!c.h2&&t>A+.36){c.h2=1;P.vq=3;haptic()}}
 const z=fc?3.0:q?1.25:1.55;if(t>z){V.end=1;const o=E(z,z+.22);V.df*=1-o;V.rg*=1-o;V.mz*=1-o;V.f*=1-o;V.m=o>=1?0:V.m;V.p=E(z+.08,z+.30);if(t>z+.31){P.vw=null;petNext()}}}
/* 색이나 그림을 고르면 시계 안에 바로 떴다가 사라진다 */
function petHue(){const P=PET,ic=$('#tpf')?picked('ic')||'spark':$('#evf')?swOn('evlk')?'goal':'cal':$('#rtt')?'rt':'';if(!ic||P.mode==='off'||RM)return;vwHold(ic,petCss(+picked('col')||8));clearTimeout(P.pkT);P.pkT=setTimeout(()=>vwHold(null),1900)}
/* 끝낸 것 보여 주기. 창이 떠 있거나 다른 일을 하는 중이면 건너뛴다. then = 그다음 */
function petShow(ic,cl,mk,then,q,ft){const P=PET,go=()=>{const L=[{k:'show',ic,col:cl||'#6FEFC9',mk,q,ft}];if(then)L.push({k:'fn',f:then});else if(P.in)L.push({k:'fn',f:()=>{petP(petSeat());petKick()}});else if(P.nt&&P.nt.m!=='out'){const n=P.nt;P.say=null;clearTimeout(P.ntm);L.push({k:'hop',s:petNav,x:petBy(petHomeX()),h:16,p:'stand'},{k:'fn',f:()=>{if(P.nt===n){n.m='out';n.v=0}}},{k:'pose',p:'stand',ms:260},{k:'fn',f:petCalm})}else L.push({k:'fn',f:petCalm});petRun(L)};if(P.mode==='off'||GS||RM||LIVEO){if(then)then();return false}clearTimeout(P.itm);P.keep=performance.now()+1600;P.sq=1;let n=0;const g=()=>{if(P.mode==='off'){P.sq=0;return}if(P.mode==='rest'&&!LIVEO&&!GS&&(P.in?!then&&SHEET.length&&!P.Q.length:!SHEET.length)){P.sq=0;go();return}if(n++<40)setTimeout(g,60);else P.sq=0};setTimeout(g,30);return true}
/* 떠 있는 쪽지가 있으면 글만 바꾸고, 없으면 새로 띄운다 */
const petTell=it=>{const P=PET;if(P.nt&&P.nt.m!=='out')petNoteSet(it);else petSay(it,true)};

/* 체감을 고르면 고른 만큼(여섯 칸) 고리가 차고, 꼬리가 거기를 가리킨다 */
const LVC=['#6FEFC9','#8FE38C','#FFCB52','#FFA94D','#FF8A5B','#FF6B6B'];
function petLevel(v){const P=PET;if(P.mode==='off')return;if(!v){if(P.lv)P.lv.t=Math.max(P.lv.t,2.2);petKick();return}if(!RM)P.lv={to:v/6,k:P.lv?P.lv.k:0,v:0,a:P.lv?P.lv.a:0,t:0,col:LVC[v-1]};if(P.mode==='rest'&&!P.c&&!P.Q.length&&!RM)petP('gauge');petKick()}
function lvStep(d){const P=PET,L=P.lv;L.t+=d;const out=L.t>2.2;L.a=Math.max(0,Math.min(1,L.a+(out?-d/.32:d/.16)));L.v+=((L.to-L.k)*230-L.v*20)*d;L.k=Math.max(0,Math.min(1,L.k+L.v*d));if(out){L.k=L.to*L.a;if(L.a<=.5&&P.pose==='gauge'&&P.rs==null)petP(P.in?petSeat():'csit');if(L.a<=0){P.lv=null;if(!P.in&&P.mode==='rest'&&!P.c&&!P.Q.length)petCalm()}}}
/* 운동 중 쉬는 시간(화면을 접어 둔 동안): 고리가 남은 만큼만 차 있고, 꼬리가 바늘이 되어 남은 시간을 따라 돌아온다. 12시에 닿으면 뛰쳐나온다 */
function petRest(){const P=PET;if(P.mode==='off')return;const r=S&&S.live&&S.live.rest&&!LIVEO?restLeft()/S.live.rest.dur:null,was=P.rs;P.rs=r!=null&&r>0?Math.min(1,r):null;if(P.mode!=='rest'||P.c||P.Q.length||P.in){petKick();return}if(P.rs!=null){if(P.pose!=='gauge')petP('gauge')}else if(was!=null)petRun([{k:'pose',p:'perk',ms:2600,jump:3},{k:'fn',f:petCalm}]);petKick()}

/* ── 디딜 곳 ── 탭 막대(운동 중이면 그 위의 막대), 지금 화면의 카드들. y = 윗변, x0~x1 = 고리 한가운데가 갈 수 있는 자리 */
const petSafe=()=>Math.max(0,$('#sbar').getBoundingClientRect().height/1.5)+6;
function petNav(){const l=$('#lbar'),e=l&&!l.hidden?l:$('#nav'),b=e.getBoundingClientRect(),R=PET.R,c=Math.min(26,b.height/2-4);return{id:'nav',el:e,x0:b.left+c,x1:b.right-c,y:b.top}}
const PSEL={today:'.nowc,.ddc,#tevb,.wxc,.seg',cal:'#calg,.dayl .ql,#ctodo .ql,#crate .rtc,.yframe,.seg',rec:'.gwb,.tpt,.tpls,.btn.sm',tp:'.talk,.gl,.chart,.lastc,#tpb>.btn,.seg'};
function petSurf(){const R=PET.R,top=petSafe()+2*R+34,N=petNav(),L=[N];$$('#app>section:not([hidden]) :is('+PSEL[TAB==='rec'&&SUB?'tp':TAB]+')').forEach((e,i)=>{const b=e.getBoundingClientRect();if(b.width<76||b.top<top||b.top>N.y-2*R-14||b.left<0||b.left>innerWidth-90)return;const v=e.id==='nowc'&&$('#tevb')&&!$('#tevb').hidden?$('#tevb').getBoundingClientRect().left-R-8:1e9;L.push({id:'c',el:e,o:0,x0:Math.max(12+R,b.left+20),x1:Math.min(innerWidth-12-R,b.right-20),xp:v,y:b.top})});
 const t=TAB==='today'&&$('#dial .trk');if(t){const b=t.getBoundingClientRect(),d=$('#dial').getBoundingClientRect(),x=b.left+b.width/2;if(b.top>top)L.push({id:'c',dial:1,el:$('#dial'),o:b.top-d.top,x0:x-9,x1:x+9,y:b.top})}return L}
/* 뛰는 순간의 자리(그사이 화면이 넘어갔을 수 있다) */
const petAt=s=>()=>Object.assign({},s,{y:s.el.getBoundingClientRect().top+(s.o||0)});
const petHomeX=()=>{const n=petNav();return petNight()?petBedX(n):n.x1-2};
/* 잠자리: 밤새 있을 자리라서, 막대 바로 위에 보이는 글과 작은 그림에서 8 넘게 떨어진 곳 가운데 제자리에서 가장 가까운 곳. 그런 곳이 없으면 가장 덜 가리는 곳 */
function petBedX(n){const x1=n.x1-2,a=n.y-34,L=[],w=document.createTreeWalker($('#app'),4),g=document.createRange(),put=r=>{/* 막대에 반 넘게 가린 글은 어차피 못 읽는다 */if(r.width&&r.bottom-3>a&&n.y-r.top>r.height/2)L.push([r.left-18,r.right+18])};let t;
 while(t=w.nextNode()){if(!t.data.trim())continue;const b=t.parentElement.getBoundingClientRect();if(!b.width||b.bottom<a||b.top>n.y)continue;g.selectNodeContents(t);for(const r of g.getClientRects())put(r)}
 $$('#app :is(svg,canvas,img)').forEach(e=>{const r=e.getBoundingClientRect();if(r.width<80&&r.height<80)put(r)});
 let bx=x1,bv=-1e9;for(let x=x1;x>=n.x0&&bv<8;x-=2){const v=L.reduce((m,r)=>Math.min(m,Math.max(r[0]-x,x-r[1])),8);if(v>bv){bv=v;bx=x}}return bx}

/* ── 셈 ── */
/* 한 장면에 한 번만 셈한다. 셈하는 도중에 또 부르면 표시만 해 둔다: 예전엔 그때마다 줄이 하나씩 늘어 같은 장면을 두세 번 셈했고(느려지고), 그 상태에서 집으면 0으로 나눠 자리를 잃었다 */
function petKick(){const P=PET;if(P.mode==='off'||document.hidden)return;if(P.raf){P.again=1;return}P.t=0;P.raf=requestAnimationFrame(petLoop)}
function petLoop(n){const P=PET;if(P.mode==='off'){P.raf=0;return}/* 가만히 있으면 1초에 30장, 걸을 땐 60장, 뛰거나 던져지거나 손에 들려 있을 땐 화면이 그릴 수 있는 만큼 */if(P.t&&n-P.t<(petSlow()?P.pose==='sleep'&&!P.pr?60:30:P.mode==='rest'&&Math.abs(P.vx)<PWX&&!DR.on?14:0)){P.raf=requestAnimationFrame(petLoop);return}P.raf=-1;P.again=0;if((P.fr=(P.fr||0)+1)%8===0)petOnNav();/* 앉아 있는데 다음에 할 때가 안 정해져 있으면(앱을 덮었다 켰거나, 다른 일로 지워졌으면) 다시 정한다 */if(P.fr%64===0&&P.mode==='rest'&&!P.c&&!P.Q.length&&Date.now()>P.itd+2600)petDoze();/* 같은 시각의 장면이 두 번 와도 0으로 나누지 않게 */const d=P.t?Math.max(.001,Math.min(.05,(n-P.t)/1000)):.008;P.t=n;const k=Math.max(1,Math.ceil(d*140));try{for(let i=0;i<k;i++)petStep(d/k);if(P.mode==='off'){P.raf=0;return}if(!isFinite(P.x+P.y+P.q+P.r+P.tl+P.sc+P.rl+P.J.hx+P.J.sx+(P.K?P.K.hx+P.K.ry:0)))petHeal();petPut()}catch(e){petHeal();setTimeout(()=>{throw e})}if(petLive()||P.again)P.raf=requestAnimationFrame(petLoop);else{P.raf=0;petDoze(1)}}
/* 막대가 오르내리면 밟고 있던 친구도 스르르 함께 간다. 아이폰은 앱을 막 켠 뒤에 아래 여백을 뒤늦게 잡아 막대가 34만큼 올라가는데, 그때 친구가 막대에 파묻혔다 */
function petOnNav(){const P=PET,s=P.srf,c=P.c;if(P.mode!=='rest'||P.in||!P.fix||!s||s.id!=='nav'||petAir(c)||P.hole)return;const n=petNav();if(!(n.y>0))return;const dy=n.y-s.y;P.srf=n;if(Math.abs(dy)<.4)return;P.y+=dy;if(c&&c.b!=null)c.b+=dy;P.lf=(P.lf||0)+dy;petTuck()}
/* 셈이 깨지면(그럴 일은 없지만) 사라진 채로 두지 않고 제자리에서 다시 시작한다 */
function petHeal(){const P=PET;P.hold=null;P.rd=null;petBack(0);P.sc=1;P.tl=0;petFix(true);P.mode='rest';P.Q=[];P.c=null;P.vw=P.lv=null;P.srf=petNav();P.x=petHomeX();P.y=P.srf.y-P.R;P.q=1;P.r=P.vr=P.vx=P.vy=P.vq=P.tilt=0;P.J=PP.stand(0);PJ.forEach(k=>{P.V[k]=0});P.K=null;P.rl=P.tw=P.az=0;P.fun&&funKill();petP('stand')}
function petStep(d){const P=PET,R=P.R;P.pt+=d;if(P.vt!=null){P.vv+=((P.vt-P.vis)*230-P.vv*25)*d;P.vis+=P.vv*d;if(Math.abs(P.vt-P.vis)<.3&&Math.abs(P.vv)<4){P.vis=P.vt;P.vt=null;P.vv=0}}if(P.nt)petNoteStep(d);const lt=petUnder();if(lt||P.lf){P.lf=(P.lf||0)+(lt-(P.lf||0))*Math.min(1,d*32);if(!lt&&Math.abs(P.lf)<.05)P.lf=0}
 if(P.mode==='held')petSwing(d);else if(P.mode==='fly')petFall(d);else if(P.c)petDo(d);else if(P.Q.length){P.c=P.Q.shift();P.c.t=0}
 /* 찌부러짐: 바닥을 디딘 채 위아래로 출렁 */
 P.vq+=((1-P.q)*620-P.vq*24)*d;P.q+=P.vq*d;P.q=Math.max(.62,Math.min(1.22,P.q));
 /* 멈춰 서면 고리를 바로 세운다(시각을 맞추듯) */
 if(P.mode==='rest'&&!(P.c&&(P.c.k==='roll'||P.c.k==='hop'||P.c.k==='spin'||P.c.k==='climb'||PSK[P.c.k]&&(P.c.go||P.c.rr||P.c.tm)))){const g=Math.round(P.r/6.28318)*6.28318;P.vr+=((g-P.r)*70-P.vr*13)*d;P.r+=P.vr*d}
 /* 몸: 마디마다 용수철로 자세를 따라간다 */
 if(P.an)anStep(d);if(P.lt)funStep();exStep(d);if(P.rp&&P.rp.c!==P.c)ropeOff();if(!petAir(P.c)&&P.tl)P.tl*=Math.exp(-d*9);prStep(d);if(P.rd&&P.mode!=='held')P.rd=null;if(P.rd){dollStep(d);catOut(d);catStep(d,P.J,0,0);if(P.vw)vwStep(d);if(P.lv)lvStep(d);return}const T=petT(),J=P.J,V=P.V,hot=P.pose==='run'||PHOT[P.pose]||P.pose==='pull'||P.pose==='think'||P.pose==='jog'&&P.pt<2.6?1:0,wk=P.pose==='walk',K=hot?2600:wk?1250:P.pose==='hang'?420:330,C=hot?92:wk?62:P.pose==='sleep'?34:21;for(const k of PJ){const s=k==='a'||k==='lw'||k==='hr'?1.4:1;V[k]+=((T[k]-J[k])*K*s-V[k]*C*s)*d;J[k]+=V[k]*d}catOut(d);catStep(d,T,K,C);if(P.vw)vwStep(d);if(P.lv)lvStep(d);}
/* 소품: 지금 걸음에 적힌 것이 톡 나오고, 걸음이 끝나면 작아지며 사라진다. 시간은 소품마다 따로 잰다(P.prt) */
function prStep(d){const P=PET,n=P.c?P.c.pr||'':/* 막 잠들었거나 앱을 막 열었을 땐 잠깐 코 잔다 */P.pose==='sleep'&&P.pt<8&&!RM?'zz':'';if(n){if(n!==P.pr){P.pr=n;P.pz=0;P.prt=0}P.po=P.c;P.prt+=d;P.pz=Math.min(1,P.pz+d/.2)}else if(P.pr){P.prt+=d;P.pz-=d/.16;if(P.pz<=0){P.pr='';P.po=null;P.pz=0}}}
const petP=(p,keep)=>{const P=PET;if(P.pose===p&&keep)return;P.pose=p;P.pt=0};
function petNext(){PET.c=null}
/* 카드가 화면 위나 탭 막대 뒤로 넘어가 버렸는지 */
const petOut=s=>s.id==='c'&&(!s.el.isConnected||!!s.el.closest('[hidden]')||s.y<petSafe()+PET.R+10||s.y>petNav().y-8);
/* 이보다 빠르면 뛰는 것이다 */
const PWX=100;
/* 할 일 줄의 한 걸음 */
function petDo(d){const P=PET,R=P.R,c=P.c;c.t+=d;
 if(c.k==='roll'){const L=c.x-P.x,vm=c.v||62,rn=vm>PWX,A=rn?760:230;if(c.T==null)c.T=2+Math.abs(L)/vm*1.7;P.dir=(L<0)!==!!c.bk?-1:1;if(c.ps==='wheel'){if(c.w0==null)c.w0=P.x;P.cw=(P.x-c.w0)/R}petP(c.pull?'pull':c.ps||(rn?'run':'walk'),1);const v=Math.sign(L)*(c.th?vm:Math.min(vm,Math.sqrt(2*A*Math.abs(L))+4)),dv=Math.max(-A*1.7*d,Math.min(A*1.7*d,v-P.vx));P.vx+=dv;const m=P.vx*d;P.x+=m;P.r+=m/R;P.vr=0;P.gv=Math.abs(P.vx);P.f+=Math.abs(m)*6.28318/catStride(P.gv);if(c.ps==='curlb')P.rl+=m/(R*.64);if(rn)petMark(m);if(Math.abs(c.x-P.x)<.8&&Math.abs(P.vx)<42||c.t>c.T||c.th&&Math.sign(L)*(P.x-c.x)>=-1){P.x=c.x;if(!c.th)P.vx=0;petP(c.p||'stand');petNext()}return}
 if(c.k==='hop'){if(!c.go){petP('crouch',1);P.q+=(.80-P.q)*Math.min(1,d*26);P.vq=0;if(c.t<.12)return;const s=c.s&&c.s()||petNav();if(petOut(s)){P.Q=[];P.c=null;petCalm();return}if(!P.fix){P.y-=scrollY-P.oy;petFix(true)}c.S=s;c.x1=Math.max(s.x0,Math.min(s.x1,c.x==null?P.x:typeof c.x==='function'?c.x(s):c.x));c.y1=s.y-R;const top=Math.min(P.y,c.y1)-(c.h||26),G=2500,u=Math.sqrt(2*G*(P.y-top)),T=u/G+Math.sqrt(2*(c.y1-top)/G);c.go=1;P.vy=-u;P.vx=(c.x1-P.x)/T;c.w=(Math.round(((c.x1-P.x)/R+(c.sp||0)*6.28318+P.r)/6.28318)*6.28318-P.r)/T;P.vq=5;petP('fly');return}
  P.vy+=2500*d;P.x+=P.vx*d;P.y+=P.vy*d;P.r+=c.w*d;if(P.vy>0&&P.y>=c.y1){P.y=c.y1;P.x=c.x1;P.vq=-Math.min(9,P.vy/95);P.vx=P.vy=0;P.vr=0;P.srf=c.S;petLand();petP(c.p||'stand');petNext()}return}
 if(c.k==='climb'){/* 카드 끝을 붙잡고 기어오른다: 뛰어올라 두 손으로 매달리고, 흔들 한 번, 몸을 당겨 올라선다 */
  if(!c.go){petP('crouch',1);P.q+=(.80-P.q)*Math.min(1,d*26);P.vq=0;if(c.t<.11)return;const s=c.s();if(petOut(s)){P.Q=[];P.c=null;petCalm();return}petGo();c.S=s;c.x1=Math.max(s.x0,Math.min(s.x1,c.x==null?P.x:typeof c.x==='function'?c.x(s):c.x));c.y1=s.y+R*.98;const top=Math.min(P.y,c.y1)-7,G=2500,u=Math.sqrt(2*G*Math.max(1,P.y-top)),T=u/G+Math.sqrt(2*(c.y1-top)/G);c.go=1;P.vy=-u;P.vx=(c.x1-P.x)/T;P.vq=5;petP('fly');return}
  if(c.go===1){P.vy+=2500*d;P.x+=P.vx*d;P.y+=P.vy*d;if(P.vy>0&&P.y>=c.y1){P.y=c.y1;P.x=c.x1;c.go=2;c.t2=c.t;c.r0=Math.round(P.r/6.28318)*6.28318;c.sw=P.vx<0?1:-1;P.vx=P.vy=P.vr=0;P.vq=3;petP('hang');haptic()}return}
  const u=c.t-c.t2;if(u<.46)P.r=c.r0+.20*c.sw*Math.sin(u*13)*Math.exp(-u*4.4);else if(u<1.0){const v=(u-.46)/.54,e=1-Math.pow(1-v,2.6);P.r=c.r0;P.y=c.y1-R*1.98*e-3*Math.sin(Math.PI*v);/* 발톱을 건 앞발은 끝에 그대로 있고 몸이 올라온다 */P.cu=Math.min(1,1.98*e/(.58*PZ));petP(1.98*e<.60*PZ?'chin':'crouch',1)}else{P.r=c.r0;P.y=c.S.el.getBoundingClientRect().top+(c.S.o||0)-R;P.srf=c.S;P.vq=-4;petLand();petP('stand');petNext()}return}
 if(c.k==='pose'){if(!c.on){c.on=1;petP(c.p);if(c.jump)P.vq=0}if(c.jump){const n=c.jump,T=c.jt||.34,u=(c.t%T)/T;if(c.t<n*T){c.b=c.b==null?P.y:c.b;P.y=c.b-4*(c.jh||17)*u*(1-u);if(u<.12&&c.t>T)P.q=Math.min(P.q,.90)}else if(c.b!=null){P.y=c.b;c.b=null;c.jump=0;P.vq=-4}}if(c.t*1000>=(c.ms||600)&&!c.jump)petNext();return}
 if(c.k==='spin'){const T=.42,u=Math.min(1,c.t/T),e=u*u*(3-2*u);c.r0=c.r0==null?P.r:c.r0;P.r=c.r0+e*6.28318*(c.n||1);P.fa=(P.dir<0?Math.PI:0)+e*PTAU*(c.n||1);if(u>.45&&!c.ch){c.ch=1;if(c.col){P.col=c.col;P.q=1.12;P.vq=3}}if(u===1){P.vr=0;petNext()}return}
 if(c.k==='show'){if(!c.on){c.on=1;vwSet(c.ic,c.col);P.vw.sh=c}vwShow(c,d);return}
 if(c.k==='wait'){if(c.t*1000>=c.ms)petNext();return}
 if(c.k==='fn'){petNext();c.f();return}if(PSK[c.k]){PSK[c.k](c,d);return}petNext()}
/* 카드 위에 앉으면 화면과 함께 넘어가게 붙이고, 탭 막대 위면 제자리에 붙인다 */
function petFix(on){const P=PET;if(P.fix===on)return;P.fix=on;P.el.classList.toggle('ab',!on)}
function petLand(){const P=PET;petDip(P.srf,2);petFix(P.srf.id!=='c');P.oy=scrollY;if(P.srf.id==='note'&&P.nt)P.nt.vy+=150}
/* 매달려 흔들림: 손가락이 목덜미(손님이면 고리의 12시)를 잡고 있다 */
function petSwing(d){if(!(d>0))return;const P=PET,h=P.hold,L=P.R*.92;const fx=h.x+(h.tx-h.x)*Math.min(1,d*60),fy=h.y+(h.ty-h.y)*Math.min(1,d*60),ax=((fx-h.x)/d-h.vx)/d,ay=((fy-h.y)/d-h.vy)/d;h.vx=(fx-h.x)/d;h.vy=(fy-h.y)/d;h.x=fx;h.y=fy;
 const g=2400,cl=v=>Math.max(-26000,Math.min(26000,v)),s=Math.sin(h.a),c=Math.cos(h.a);h.w+=(-(g+cl(ay))/L*s-cl(ax)/L*c-h.w*5.5)*d;h.w=Math.max(-26,Math.min(26,h.w));h.a+=h.w*d;if(P.rd){P.x=fx;P.y=fy+L}else{P.x=fx+L*Math.sin(h.a);P.y=fy+L*Math.cos(h.a)}P.r=h.r0+(P.r-h.r0)*Math.exp(-d*14);P.tilt=-h.a}
/* 던져짐: 벽과 천장엔 튕기고, 카드 윗변이나 탭 막대엔 발로 내려선다 */
function petFall(d){const P=PET,R=P.R,py=P.y;catTwist(d);P.vy+=2300*d;P.vx*=1-.12*d;P.x+=P.vx*d;P.y+=P.vy*d;const hit=(v)=>{if(Math.abs(v)>120)haptic()};
 if(P.x<R+4){P.x=R+4;hit(P.vx);P.vx=Math.abs(P.vx)*.42;P.vr=-P.vr*.5}else if(P.x>innerWidth-R-4){P.x=innerWidth-R-4;hit(P.vx);P.vx=-Math.abs(P.vx)*.42;P.vr=-P.vr*.5}
 const tp=petSafe()+R-10;if(P.y<tp&&P.vy<0&&P.hits>-9){P.y=tp;P.vy=-P.vy*.5}
 if(P.hole){/* 바닥 밑으로 사라졌다가 화면 위에서 다시 */if(P.y>innerHeight+R*1.6){P.hole=0;P.y=-R*1.6;P.x=60+Math.random()*(innerWidth-120);P.vx=(Math.random()-.5)*120;P.vy=Math.min(P.vy,420);P.hits=0;P.L=petSurf();P.rl=(Math.random()<.5?-1:1)*(4+Math.random()*3);P.tw=-Math.sign(P.rl)*5;P.ta=null;P.tt=0}P.r+=P.vr*d;petP('tumble',1);return}
 let on=null;if(P.vy>0)for(const s of P.L){if(py+R<=s.y+3&&P.y+R>=s.y&&P.x>s.x0-14&&P.x<s.x1+14&&(!on||s.y<on.y))on=s}
 if(!on&&P.y+R>P.L[0].y&&P.vy>0){on=P.L[0];P.x=Math.max(on.x0,Math.min(on.x1,P.x))}
 if(on){P.y=on.y-R;const v=P.vy;P.vr+=(P.vx/R-P.vr)*.6;if(v>760){hit(v);P.vq=-Math.min(8,v/130);P.vy=-v*.17;P.vx*=.6;P.hits=(P.hits||0)+1}else{if(v>150){hit(v);P.vq=-Math.min(8,v/105);P.hits=(P.hits||0)+1}P.vy=0;P.vx*=Math.exp(-8*d);P.vr=P.vx/R;P.srf=on;if(P.x<on.x0-10||P.x>on.x1+10)P.vx+=(P.x<on.x0?1:-1)*20;if(Math.abs(P.vx)<16){P.x=Math.max(on.x0,Math.min(on.x1,P.x));P.vx=0;P.mode='rest';P.L=null;petLand();const big=P.hits>3||P.spd>1300;if(P.after){const f=P.after;P.after=null;if(P.soft)P.vq=-Math.min(6,v/110+1.5);P.Q=[{k:'pose',p:'stand',ms:130},{k:'fn',f}];return}P.Q=big?[{k:'pose',p:'stand',ms:260},{k:'pose',p:'shk',ms:1000},{k:'pose',p:'groom',ms:3000}]:Math.random()<.5?[{k:'pose',p:'stand',ms:240},{k:'pose',p:'shk',ms:950}]:[{k:'pose',p:'stand',ms:500}];P.Q.push({k:'fn',f:()=>{petCalm();helpSoon(900)}})}}}
 P.r+=P.vr*d;if(P.mode==='fly')petP(Math.abs(P.rl)>.7?'tumble':on&&P.vy===0?'crouch':'fly',1)}
/* 아직 움직이는 중인지 */
function petLive(){const P=PET;if(P.lf||P.sc!==1||P.rl||P.rg>0&&P.rg<1||CKP[P.pose]&&P.rt<1.5||P.rk!==(catRing()?1:0)||P.mode!=='rest'||P.c||P.Q.length||P.vt!=null||P.lv||P.vw&&vwLive())return true;if(PLIVE[P.pose]||P.trk.length||petNoteLive()||catLive())return true;/* 자는 동안: 숨 쉬는 것은 사람이 보고 있을 때(만진 지 20초 안)까지만 그린다 */if(P.pose==='sleep'&&!RM)return P.pt<9||Date.now()-P.seen<2e4;if(PSTOP[P.pose]&&P.pt<PSTOP[P.pose]+.5)return true;
 if(Math.abs(P.q-1)>.003||Math.abs(P.vq)>.03||Math.abs(P.vr)>.02||Math.abs(P.r-Math.round(P.r/6.28318)*6.28318)>.004)return true;if(P.an||P.rp||P.pr||P.lt&&P.lt.on||Math.abs(P.tl||0)>.004)return true;const T=petT();for(const k of PJ)if(Math.abs(P.V[k])>.02||Math.abs(T[k]-P.J[k])>.004)return true;return false}
/* 화면에 놓기 */
function petPut(){const P=PET,R=P.R,B=P.B,D=P.D,y=P.y+(P.fix?0:P.oy)-(P.lf||0),/* 소품까지 그리느라 판이 넓다. 카드나 창에 붙어 있을 땐 판이 화면 옆으로 삐져나오지 않게 판만 안으로 밀고 그림은 제자리에 */ox=P.fix&&!P.host?0:Math.max(0,Math.min(innerWidth-B,P.x-B/2))-(P.x-B/2);if(P.oxl!==ox){P.oxl=ox;P.el.lastChild.style.translate=ox?(-ox).toFixed(1)+'px 0':''}if(P.host){const l=$('#shp').offsetLeft,sy=R-P.vis;P.el.style.transform='translate3d('+(P.x-l-B/2+ox).toFixed(2)+'px,'+(sy-B/2).toFixed(2)+'px,0)';P.el.style.clipPath=P.vis<2*R-2?'inset(0 0 '+(B/2+sy).toFixed(1)+'px 0)':''}else{P.el.style.transform='translate3d('+(P.x-B/2+ox).toFixed(2)+'px,'+(y-B/2).toFixed(2)+'px,0)';const cl=P.c&&P.c.cl!=null&&P.c.k==='hide'?P.y+B/2-P.c.cl:0;if(cl||P.clp){P.clp=cl;P.el.style.clipPath=cl?'inset(-40px -40px '+Math.max(0,cl).toFixed(1)+'px -40px)':''}}
 const c=P.cx,h=B/2,hx=h-ox,q=P.q,t=P.mode==='held'?0:P.tl||0,gs=P.mode==='rest'&&!petAir(P.c);c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,B,B);
 if(gs&&P.rg>=.5){c.fillStyle='rgba(0,0,0,.26)';c.beginPath();c.ellipse(hx,h+R-.5,R*.62/q,2.6,0,0,7);c.fill()}
 c.save();c.translate(hx,h+R);c.scale(R*P.sc/Math.sqrt(q),R*P.sc*q);c.translate(0,-1);if(t){/* 매달려 있을 땐 손을 축으로 */const a=-.95*P.az;c.translate(0,a);c.rotate(t);c.translate(0,-a)}petDraw(c,P.J,{K:P.K,fx:P.fx,rg:P.rg,ih:P.ih,RK:P.rg>0&&P.ih>0?catHands():null,az:P.az,rl:P.rl,gs,edge:P.pose!=='meer'?null:P.in&&P.vis<2*R-4?P.vis/R-1:P.c&&P.c.k==='hide'&&P.c.cl!=null&&P.y+R*.6>P.c.cl?(P.c.cl-P.y)/R+.24*(1-pc01(((P.c.cl-P.y)/R+.685)/.42)):null,pose:P.pose,PR:P.pr,po:P.po,pt:P.prt,pz:P.pz,mx:P.dir<0&&(PMX.has(P.pose)||PSELF[P.pose]),hat:petHat(),memo:petMemo(),rot:(P.r+(P.mode==='held'?P.tilt||0:0))%6.28318,arcs:P.arcs,col:P.col,L:P.Lt,px:R*D,up:P.host?Math.max(0,Math.min(1,(2*R-P.vis)/(2*R-22))):0,V:P.vw||(P.lv?{a:0,p:1,rg:P.lv.k,ao:1-P.lv.a,tr:P.lv.a,df:0,m:0,mz:1,col:P.lv.col}:P.rs!=null?{a:0,p:1,rg:P.rs,ao:0,tr:1,df:0,m:0,mz:1,col:'#6FEFC9'}:null)});c.restore();if(P.nt)petNotePut();if(P.an)flyPut(P.an,P.acv);if(P.rp)ropePut();if(P.lt||P.pnt)funPut();petTrail()}

/* ── 발자국 ── 뛰면 발자국이 찍히고, 1초쯤 뒤에 사라진다 */
function petMark(m){const P=PET,g=P.R*Math.PI/6,a=Math.floor(P.x/g),b=Math.floor((P.x-m)/g);if(a!==b){const x=Math.max(a,b)*g;P.trk.push([x,performance.now(),P.y+P.R,P.fix,P.oy]);if(P.trk.length>60)P.trk.shift()}}
function petTrail(){const P=PET,n=performance.now(),T=1100;while(P.trk.length&&n-P.trk[0][1]>T)P.trk.shift();let v=P.tcv;if(!P.trk.length){if(v&&!v.hidden)v.hidden=true;return}if(!v){v=P.tcv=document.createElement('canvas');v.id='ptr';v.setAttribute('aria-hidden','true');document.body.appendChild(v)}const W=innerWidth,D=P.D,L=P.trk[P.trk.length-1],y=L[2]+(L[3]?0:L[4]);if(v.width!==W*D){v.width=W*D;v.height=10*D;v.style.width=W+'px';v.style.height='10px'}v.hidden=false;v.classList.toggle('ab',!L[3]);v.style.transform='translate3d(0,'+(y-5).toFixed(1)+'px,0)';
 const c=v.getContext('2d');c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,W,10);P.trk.forEach(t=>{if(t[2]!==L[2]||t[3]!==L[3])return;const u=1-(n-t[1])/T;c.fillStyle=pal(P.col,.85*u);c.beginPath();c.ellipse(t[0],5.4,2.0,1.35,0,0,7);c.fill();[-1.7,0,1.7].forEach(z=>{c.beginPath();c.arc(t[0]+z,3.3+Math.abs(z)*.28,.72,0,7);c.fill()})})}

/* ── 쪽지 ── 할 말이 생기면 화면 밖으로 나갔다가 줄로 끌고 들어온다. 놓으면 쪽지는 미끄러져 제자리로 가고, 친구는 그 위에 올라가 킁킁거리다 깔고 앉는다.
   P.nt = {x 왼쪽 끝, v 빠르기, y 출렁임, vy, m: pull 끌리는 중 · slide 미끄러지는 중 · rest · out 나가는 중} */
const PNL=16;
function petNoteEl(){let e=$('#pnt');if(!e){e=document.createElement('div');e.id='pnt';e.setAttribute('role','status');document.body.appendChild(e)}return e}
const petNoteW=()=>Math.min(370,innerWidth-32),petNoteX=()=>Math.round((innerWidth-petNoteW())/2);
function petNoteStep(d){const P=PET,n=P.nt,x1=petNoteX();if(n.m==='pull')n.x=P.x+P.R+PNL;else if(n.m==='slide'){n.v+=((x1-n.x)*150-n.v*24)*d;n.x+=n.v*d;if(Math.abs(x1-n.x)<.3&&Math.abs(n.v)<4){n.x=x1;n.m='rest'}}else if(n.m==='out'){n.v+=5200*d;n.x+=n.v*d;if(n.x>innerWidth+30){P.nt=null;n.el.hidden=true;petToastUp(0);return}}
 n.vy+=(-n.y*520-n.vy*22)*d;n.y+=n.vy*d}
const petNoteLive=()=>{const n=PET.nt;return !!n&&(n.m!=='rest'||Math.abs(n.y)>.1||Math.abs(n.vy)>3)};
function petNotePut(){const P=PET,n=P.nt;n.el.style.transform='translate3d('+n.x.toFixed(2)+'px,'+n.y.toFixed(2)+'px,0) rotate('+(n.m==='pull'?Math.sin(P.f)*.35:0).toFixed(2)+'deg)';if(P.srf&&P.srf.id==='note'&&!P.c)P.y=n.top+n.y-P.R}
/* it = {who k|h, h 한 줄, s 작은 줄, b [[글, 할 일]…], mood, ms} */
function petNoteHTML(it){return '<i class="str" aria-hidden="true"></i><span class="m"><small>'+({k:'코치',h:'해설가',goat:'산양',owl:'부엉이'}[it.who]||'시계 친구')+(it.s?' · '+esc(it.s):'')+'</small><b>'+esc(it.h)+'</b>'+(it.L?'<span class="tl">'+esc(it.L)+'</span>':'')+'</span>'+(it.x||'')+(it.b&&it.b.length?'<span class="bs">'+it.b.map((b,i)=>'<button type="button" class="pb'+(i?' g':'')+'" data-pb="'+i+'">'+esc(b[0])+'</button>').join('')+'</span>':'')}
const petScr=()=>TAB+'|'+(SUB||''),/* 뛰어 옮길 때 옆으로는 몸길이 둘 안쪽으로만(그 너머는 걸어서) */petBy=x=>s=>petIn(s,RM?x:PET.x+Math.max(-84,Math.min(84,x-PET.x)));
const PPL=245;
function petSay(it,quick){const P=PET;if(P.mode==='off'||!it)return false;if(P.mode!=='rest'&&P.mode!=='fly')return false;clearTimeout(P.itm);clearTimeout(P.ntm);P.say=it;const e=petNoteEl(),W=innerWidth;e.className=it.b&&it.b.length>1?'two':'';e.innerHTML=petNoteHTML(it);e.style.width=petNoteW()+'px';e.hidden=false;const nv=petNav(),h=e.offsetHeight;e.style.top=(nv.y-h-7)+'px';
 const col=PETC[it.who]||PETC.k,n=P.nt={el:e,m:'wait',x:W+20,v:0,y:0,vy:0,h,top:nv.y-h-7,scr:petScr(),sy:scrollY};petNotePut();petToastUp(h+6);e.classList.toggle('fold',false);const top=()=>({id:'note',el:e,x0:petNoteX()+26,x1:petNoteX()+petNoteW()-26,y:n.top}),up=x=>[{k:'fn',f:()=>{const g=petHere().y-top().y;/* 높은 쪽지는 끝을 붙잡고 오른다 */P.Q.unshift({k:g>92&&!quick?'climb':'hop',s:top,x:petBy(x),h:20})}},{k:'fn',f:()=>{P.dir=P.x>innerWidth/2?-1:1}},{k:'pose',p:it.mood==='good'?'perk':'sniff',ms:it.mood==='good'?760:900,jump:it.mood==='good'?2:0},{k:'fn',f:()=>{P.dir=P.x>innerWidth/2?-1:1;petP(it.mood==='good'?'perk':it.mood==='warn'?'csit':'loaf');if(it.mood==='good')setTimeout(()=>{if(P.say===it&&P.pose==='perk')petP('loaf')},1500);P.ntm=setTimeout(()=>{if(P.say===it)petNoteOut()},it.ms||9000)}}],tint=P.col!==col?[{k:'spin',col}]:[];
 if(!P.fix){P.y-=scrollY-P.oy;petFix(true)}if(quick||RM){P.nt.m='slide';P.nt.x=RM?petNoteX():W+20;petRun(tint.concat(up(petNoteX()+petNoteW()-44)));return true}
 /* 돌아다니던 중일 수 있으니 내려선 그때 막대 위인지 본다 */const down=[{k:'fn',f:()=>{if(P.srf&&P.srf.id!=='nav')P.Q.unshift({k:'hop',s:petNav,x:petBy(1e9),h:20})}}];
 petRun(down.concat(tint,[{k:'roll',x:W+P.R+10,v:285,th:1},{k:'fn',f:()=>{n.m='pull';e.classList.add('pl');P.x=W+P.R+10;P.vx=0}},{k:'roll',x:Math.max(petNav().x0+4,58),v:PPL,pull:1,th:1},{k:'fn',f:()=>{n.m='slide';e.classList.remove('pl');n.v=-PPL;P.vx=0}}],up(Math.max(petNav().x0+4,58)+34)));return true}
/* 쪽지를 치운다: 다 했으면 만세, 그냥 두면 아래로 내려와 손만 들고 있는다 */
function petNoteOut(done){const P=PET,n=P.nt;clearTimeout(P.ntm);P.say=null;if(!n)return;if(done&&P.sq)return;const fin=()=>{if(P.nt===n){n.m='out';n.v=0}};
 if(P.mode!=='rest'){fin();return}petRun((done?[{k:'pose',p:'perk',ms:620,jump:1}]:[]).concat([{k:'hop',s:petNav,x:petBy(petHomeX()),h:16,p:'stand'},{k:'fn',f:fin},{k:'pose',p:'stand',ms:320},{k:'fn',f:()=>{petCalm()}}]))}

/* 떠 있는 쪽지의 글만 바꾼다(체감을 고른 뒤) */
function petNoteSet(it){const P=PET,n=P.nt;if(!n||n.m==='out'){petSay(it,true);return}P.say=it;n.el.className=it.b&&it.b.length>1?'two':'';n.el.innerHTML=petNoteHTML(it);const y0=petNav().y;n.h=n.el.offsetHeight;n.top=y0-n.h-7;n.el.style.top=n.top+'px';petToastUp(n.h+6);clearTimeout(P.ntm);P.ntm=setTimeout(()=>{if(P.say===it)petNoteOut()},it.ms||6000);if(P.mode==='rest'&&!P.c)petP(it.mood==='good'?'perk':'csit');P.vq=-2;petKick();if(it.mood==='good')setTimeout(()=>{if(P.say===it&&P.pose==='perk')petP('loaf')},1500)}
const petTint=w=>{const P=PET,c=PETC[w]||PETC.k;if(P.col!==c){P.col=c;P.q=.84;P.vq=4;petKick()}};
/* 쪽지의 단추: 할 일을 하고 쪽지를 치운다. 창이 열리면 친구가 그 창 끝에 올라탄다 */
function petAct(i){const P=PET,it=P.say,b=it&&it.b&&it.b[i];if(!b)return;haptic();P.say=null;const n0=SHEET.length;b[1]();if(SHEET.length>n0||P.in){petNoteCut();return}if(P.say)return;petNoteOut(b[2]!==0)}

/* ── 살림 ── */
/* 잠든 것처럼 멈춤: 다음에 할 짓을 정해 둔다 */
function petDoze(k){const P=PET,n=Date.now();clearTimeout(P.itm);if(P.mode==='off'||RM||document.hidden)return;if(n-P.seen>18e4){petHush();return}if(P.say||P.rs!=null||P.vw||P.lv||petBusy()){P.itm=setTimeout(petDoze,1500);return}/* 잠깐씩 숨을 돌리고, 열에 하나쯤은 오래 쉰다. k = 이미 정해 둔 때가 있으면 그대로 */const L=P.tp0?240:k&&P.itd>n?P.itd-n:petNight()?P.pose==='sleep'?9000:1400:petLull();P.itd=n+L;if(L>5400)petHush();P.itm=setTimeout(petPlay,L)}
/* 오래 쉴 땐 목의 시계가 커지고, 그 안에서 몸이 시침 · 꼬리가 분침이 된다 */
function petHush(){const P=PET;if(P.mode!=='rest'||P.c||P.Q.length||P.say||P.in||P.kr||P.rs!=null||petZzz())return;P.kr=true;petP('clock');petKick()}
const petIdle=()=>{const P=PET;return petZzz()?'sleep':RM||P.kr?'clock':'csit'};
const petLull=()=>Math.random()<.12?5500+Math.random()*3500:1000+Math.random()*2400;
const petBusy=()=>!S||!S.prof||!!GS||SHEET.length>0||PET.in||LIVEO||!!STG||document.hidden||!$('#modal').hidden||document.body.classList.contains('kb')||!!LG||!!DRAG||document.documentElement.matches('.gate,.spl');
/* 사람이 자는 때: 잘 시각이 지난 뒤부터(눕는 범위를 정해 뒀으면 그 범위가 끝난 뒤부터) */
const petNight=()=>{const L=todayItems(),a=nowA(),it=nowItem(L,a);return it?it.kind==='rt'&&it.B==null&&S.rt.some(r=>r.id===it.id&&r.key==='sleep'):!!sleepNow(L,a)};
/* 고양이가 자는 때: 잘 시간 내내. 앱을 열거나 화면을 만져도 깨지 않는다. 고양이를 톡 치거나 집었을 때만 잠깐(NAP) 깨어 있고, 가만히 쓰다듬는 건 깨우지 않는다. P.up = 마지막으로 깨운 때 */
const NAP=6e3,petZzz=()=>petNight()&&(RM||Date.now()-(PET.up||0)>NAP);
/* 잘 시간이 끝났으면: 고개를 들고, 하품하고, 기지개를 켠 다음 일어난다 */
const petRising=()=>{const P=PET;return !!(P.c&&P.c.wk)||P.Q.some(q=>q.wk)};
function petWake(){const P=PET;if(P.pose!=='sleep'||P.mode!=='rest'||RM||P.c||P.Q.length||P.in||P.say||petNight())return false;return petRun([PO('loaf',700,{wk:1}),PA('yawn',2800,'',{wk:1}),PO('cats',3850,{wk:1}),{k:'fn',f:()=>{petCalm();helpSoon(900)}}])}
/* 자러 가기: 제자리로 돌아가 하품하고 웅크린다 */
function petBed(){PET.up=0;petGoHome([PA('yawn',2800),{k:'fn',f:petCalm}])}
/* 할 말도 할 일도 없으면 시곗바늘로 돌아가거나(낮) 제자리에서 잔다(밤) */
function petCalm(){const P=PET;if(P.mode!=='rest')return;if(P.vw&&!P.vw.sh&&!SHEET.length&&!(P.keep>performance.now()))vwHold(null);/* 말이 끝나면 노랑(지금)으로 돌아온다 */if(!P.say&&P.col!==PETC.k){petRun([{k:'spin',col:PETC.k},{k:'fn',f:petCalm}]);return}{const k=P.rs!=null?'gauge':P.say?'loaf':petIdle();if(k==='sleep'&&P.pose!=='sleep'&&!RM&&!P.in&&!(P.srf&&P.srf.id==='nav'&&Math.abs(P.x-petHomeX())<=3)){petBed();return}/* 이미 앉거나 웅크리고 있으면 그대로 */if(!(k==='csit'&&(P.pose==='csit'||P.pose==='loaf')))petP(k)}petKick();petDoze(1)}
/* 할 말이 있으면 접은 쪽지를 입에 물고 다닌다. 치면 펴 보인다 */
const petMemo=()=>{const P=PET;return !P.say&&!P.nt&&!P.in&&!!P.pend&&P.pend.pr<=(petNight()?1:5)};
function petRun(L){const P=PET,c=P.c;P.kr=false;P.itd=0;if(P.mode==='fly'){P.after=()=>petRun(L);return true}if(P.mode!=='rest')return false;/* 뛰거나 기어오르는 중이면 떨어져 내려선 다음에 */if(petAir(c)){petDrop(P.vx,P.y,c.go===2||PSK[c.k]?0:P.vy);P.after=()=>petRun(L);return true}/* 제자리에서 폴짝 뛰던 중이면 남은 높이는 스르르 내려앉게 */if(c&&c.b!=null){P.lf=(P.lf||0)+c.b-P.y;P.y=c.b}P.Q=L.slice();P.c=null;P.vx=0;petKick();return true}
/* 돌아가기 */
function petGoHome(L){const P=PET,x=petHomeX();if(P.mode!=='rest')return;const T=P.srf&&P.srf.id==='nav'?Math.abs(P.x-x)>3?[{k:'roll',x}]:[]:[{k:'hop',s:petNav,x:s=>Math.max(s.x0,Math.min(s.x1,P.x)),h:20},{k:'fn',f:()=>{if(Math.abs(P.x-petHomeX())>3)P.Q.unshift({k:'roll',x:petHomeX()})}}];petRun(T.concat(L||[{k:'pose',p:'stand',ms:260},{k:'fn',f:petCalm}]))}
/* ── 탭 막대와 유리 방울 ── 친구는 막대 위에 산다. 손가락이 닿아 유리 방울이 떠오르면 밟고 있던 친구가 통 튕겨 오르고, 방울이 발밑을 지나가면 그때마다 넘어간다(빠를수록 높이) */
function petBounce(vx,up){const P=PET;petDrop(vx,P.y-(P.lf||0),-up);P.lf=0;P.vq=6;P.vr=vx/P.R*.5}
function petOver(x,v,L,hw){const P=PET,dx=Math.abs(x-P.x);if(dx>hw+12||L<.15){P.ov=0;return}petKick();if(P.ov||L<.3||dx>hw+2||P.pose==='sleep'||P.mode!=='rest'||P.in||P.rs!=null||!P.srf||P.srf.id!=='nav'||P.nt&&P.nt.m!=='out'||P.vw&&P.vw.sh)return;P.ov=1;petBounce(Math.max(-150,Math.min(150,v*.2)),290+Math.min(230,Math.abs(v)*.28))}
/* 방울이 막대보다 솟은 만큼(발밑에서 멀어지면 0) */
function petUnder(){const P=PET;if(!DR.on||!DR.H||!DR.H.nav||P.mode!=='rest'||P.in||!P.fix||!P.srf||P.srf.id!=='nav'||P.srf.el.id!=='nav')return 0;const z=dropSize(),x=DR.cx0+(DR.x-DR.H.W/2)*DR.S,k=Math.max(0,Math.min(1,1.25-Math.abs(x-P.x)/z[0]));return Math.max(0,z[1]*DR.S-DR.H.H/2)*k*k*(3-2*k)}
/* 탭을 옮긴 순간: 막대 위에 있으면 막대가 눌린 만큼 출렁이고, 새 화면을 새로 돌아다닌다 */
function petTab(v){const P=PET;if(!P.self)P.seen=Date.now();P.been=[];P.st=0;if(P.mode==='rest'&&!P.in&&P.srf&&P.srf.id==='nav')P.vq=-2.4;if(P.mode==='rest'&&!P.c&&!P.Q.length&&!P.say)petDoze();petKick()}

/* ── 혼자 돌아다니기(11.6.1) ── 점잖게 걷는 것이 기본이고, 뛰는 것은 아홉에 하나쯤이다. 화면에 보이는 모든 윗변(탭 막대 · 카드 · 큰 시계 · 단추)이 길이다.
   한 곳에서 몇 번 거닐고, 서서 둘러보거나 걸터앉아 쉬다가, 가까운 다른 곳으로 옮긴다: 위로는 카드 끝을 붙잡고 기어오르고, 아래로는 폴짝 내려선다.
   1분에 절반쯤만 움직인다(11.5~11.6은 8할이 넘어 산만했다). 창이 떠 있거나 쪽지를 들고 있거나 자는 시각이면 쉬고, 3분 동안 아무도 안 만지면 멈춘다(만지면 다시) */
const petPace=()=>31+Math.random()*9,petDash=()=>170+Math.random()*45;
const petCards=()=>petSurf().filter(s=>s.id==='c').sort((a,b)=>b.y-a.y),petSame=(a,b)=>!!a&&!!b&&a.id===b.id&&(a.id==='nav'||a.el===b.el&&!a.dial===!b.dial),petIn=(s,x)=>Math.max(s.x0,Math.min(s.x1,s.xp||1e9,x)),petTopY=s=>s.el.getBoundingClientRect().top+(s.o||0);
function petHere(){const P=PET,L=petSurf();if(!P.srf||P.srf.id!=='c')return L[0];return L.find(s=>petSame(s,P.srf))||Object.assign({},P.srf,{y:petTopY(P.srf)})}
/* 제 힘으로 한 번에 뛰어오르는 높이는 몸길이 셋(PUP)까지다. 딛고 올라갈 카드를 가장 적게 딛는 차례로(없으면 null) */
const PUP=118;
function petStair(a,d,m,w){const C=petCards().filter(q=>q.y<a.y-14&&q.y>=d.y-1&&(!q.dial||petSame(q,d))),seen=[];let F=[[a]];while(F.length){const N=[];for(const R of F){const p=R[R.length-1];for(const q of C){const h=p.y-q.y;if(seen.includes(q)||h<=14||h>(m||PUP)||Math.max(q.x0-p.x1,p.x0-q.x1)>(w||48))continue;const W=R.concat([q]);if(petSame(q,d))return W.slice(1);seen.push(q);N.push(W)}}F=N}return null}
/* 지금 자리에서 d의 x까지 가는 걸음들(늘 걷는다). 다 가면 end를 한다. 위로는 딛고 갈 카드가 있으면 계단처럼 기어오르고, 없거나 높으면 로프 · 풍선 같은 것으로. 아래로는 우산을 펴거나 폴짝 내려선다.
   부르면 한 번에 뛰어오르던 것(11.7까지)은 없앴다 */
function petWay(d,x,v,end){const P=PET,S=[];let a=petHere(),ax=P.x;const walk=q=>{const w=petIn(a,q);if(Math.abs(w-ax)>7)S.push({k:'roll',x:w,v});ax=w},nr=(s,q,m)=>petIn(s,ax+Math.max(-m,Math.min(m,petIn(s,q)-ax)));x=petIn(d,x);
 if(d.y<a.y-14){let U=petStair(a,d);if(!U||a.y-d.y>PUP&&Math.random()<.6){const w=petUp(d,x,a.y-d.y);if(w){walk(w.k==='rope'?x:ax+Math.max(-60,Math.min(60,petIn(a,x)-ax)));S.push(Object.assign(w,{s:petAt(d),x}));/* 산양은 조금 옆에 내려 준다 */if(w.k==='goat')S.push({k:'roll',x,v});return S.concat(end)}U=U||petStair(a,d,1e9,1e9)}
  if(!U){/* 손님은 오를 길이 없으면 밑에서 올려다보기만 한다 */walk(x);return S.concat([{k:'pose',p:'look',ms:1500},{k:'fn',f:petCalm}])}
  for(const q of U){walk(petSame(q,d)?x:petIn(q,(x+ax)/2+(Math.random()-.5)*50));const z=nr(q,x,40);S.push({k:q.dial||a.y-q.y<46?'hop':'climb',s:petAt(q),x:z,h:20,p:'stand'});a=q;ax=z}}
 else if(d.y>a.y+14){walk(x);/* 다 못 걸어가면 거기서 가까운 곳으로 내려선 다음 마저 걷는다 */const H=d.y-a.y,x1=nr(d,x,42),on=Math.abs(x-x1)>7?[{k:'pose',p:'stand',ms:260},{k:'roll',x,v}]:[];S.push({k:'pose',p:'peek',ms:620});if(H>300||H>150&&Math.random()<.5){const w=psnPick([['w:umbd',1],['w:ropd',Math.abs(x1-ax)<9?1:0]],1);psnSee(w);return S.concat([{k:w.slice(2),pr:w==='w:umbd'?'umbr':'',s:d.id==='nav'?petNav:petAt(d),x:x1}],on,end)}S.push({k:'pose',p:'crouch',ms:150},{k:'fn',f:()=>{petJump(d,x1);P.after=()=>petRun(on.concat(end))}});return S}
 else if(!petSame(a,d)){walk(x);const z=nr(d,x,60),far=Math.abs(z-ax)>76;/* 옆으로 멀면 풍선이나 부엉이를 타고 건너간다 */S.push(far?Object.assign(petUp(d,z,0,1)||{k:'hop'},{s:petAt(d),x:z}):{k:'hop',s:petAt(d),x:z,h:18,p:'stand'});a=d;ax=z}
 walk(x);return S.concat(end)}
/* 뛰어내리기: 폴짝 떠올랐다가 고른 곳에만 내려선다(사이의 카드엔 걸리지 않게) */
const petLs=()=>{const P=PET,L=petSurf();return P.only?L.filter(s=>s.id==='nav'||s.el===P.only):L};
function petJump(d,x){const P=PET,y=P.fix?P.y:P.y-(scrollY-P.oy),H=(d.id==='nav'?petNav().y:petTopY(d))-P.R-y,u=128,T=(u+Math.sqrt(u*u+4600*Math.max(0,H)))/2300,vx=Math.max(-520,Math.min(520,(x-P.x)/T));petDrop(vx,y,-u);P.only=d.id==='nav'?'nav':d.el;P.L=petLs();P.soft=1;P.rd=null;P.vq=5}
/* 닿아서 하는 짓: 앉고, 시계가 되어 쉬고, 식빵을 굽고, 세수하고, 냄새 맡고, 긁고, 기지개를 켠다 */
const PSTP=[['csit',.24,3000,3400],['clock',.14,5200,3800],['loaf',.15,4600,4400],['look',.10,1300,1000],['groom',.13,3000,1500],['sniff',.09,1500,1100],['cats',.06,3850,0],['scr',.05,1300,700],['stand',.04,420,500]],petStop=d=>{let q=Math.random();const r=Math.random(),k=PSTP.find(x=>(q-=x[1])<0)||PSTP[0];return[{k:'pose',p:k[0],ms:k[2]+r*k[3]},{k:'fn',f:petCalm}]};
function petRoam(){const P=PET,L=petSurf(),a=petHere(),B=P.been=P.been||[],w0=a.x1-a.x0,sn=petSoon();P.nr=(P.nr||0)+1;P.st=(P.st||0)+1;
 /* 아주 가끔: 탭 막대 끝에서 발을 헛디뎌 떨어졌다가 화면 위에서 다시 떨어진다 */if(a.id==='nav'&&a.el.id==='nav'&&P.nr-(P.nh||0)>26&&Math.random()<.10){P.nh=P.nr;petSlip();return}
 /* 거닐 만큼 거닐었으면(좁은 곳이면 한 번 쉬고 바로) 가까운 다른 곳으로 */
 let d=a;const C=L.filter(s=>!petSame(s,a));if(C.length&&(w0<70||P.st>2&&Math.random()<.36)){const W=C.map(s=>{const i=B.lastIndexOf(s.dial?'dial':s.el.id||s.el.className);return(i<0?3:.3+(B.length-i)*.25)/(1+Math.abs(s.y-a.y)/170)});let r=Math.random()*W.reduce((m,n)=>m+n,0);d=C[C.length-1];for(let i=0;i<C.length;i++)if((r-=W[i])<0){d=C[i];break}P.st=0}
 /* 고양이처럼: 사람이 조금 전에 만진 자리로 가서 하필 거기 앉는다 */const at=P.at,ag=at?Date.now()-at.t:1e9;if(ag>3500&&ag<26e3&&!at.u&&Math.random()<.4){at.u=1;const D=L.filter(s=>s.y>=at.y-10&&at.x>s.x0-30&&at.x<s.x1+30).sort((m,n)=>m.y-n.y)[0];if(D&&(!petSame(D,a)||Math.abs(petIn(D,at.x)-P.x)>30)){P.st=0;petRun([{k:'pose',p:'look',ms:600}].concat(petWay(D,at.x,petPace(),[{k:'pose',p:'sniff',ms:1100},{k:'pose',p:Math.random()<.6?'loaf':'csit',ms:5200+Math.random()*3000},{k:'fn',f:petCalm}])));return}}
 const lo=d.x0,hi=Math.min(d.x1,d.xp||1e9),rn=d===a&&w0>150&&Math.random()<(sn?.34:.11);let x;
 if(d===a){const sd=P.x-lo<56?1:hi-P.x<56?-1:Math.random()<.5?-1:1,m=rn?130+Math.random()*150:60+Math.random()*170;x=P.x+sd*m;if(x<lo||x>hi)x=sd<0?lo:hi}else x=petIn(d,P.x+(Math.random()-.5)*150);
 B.push(d.dial?'dial':d.el.id||d.el.className);if(B.length>5)B.shift();P.sk=(P.sk||0)+1;const sc=Math.random()<[0,.30,.60,.85][Math.min(3,P.sk)];if(sc)P.sk=0;petRun([{k:'pose',p:'stand',ms:160}].concat(petWay(d,x,rn?petDash():petPace(),sc?[{k:'fn',f:()=>{const L=petScene(petHere());petRun((L||petStop(d).slice(0,-1)).concat([{k:'pose',p:'stand',ms:320},{k:'fn',f:petCalm}]))}}]:petStop(d))))}
/* 딛고 있는 곳의 끝에서 끝까지 n번 달리기(러닝 몸 풀기 · 신날 때) */
function petLaps(n,v){const a=petHere(),L=[];let l=PET.x>(a.x0+a.x1)/2;const e=petIn(a,1e9);for(let i=0;i<n;i++){L.push({k:'roll',x:l?a.x0:e,v});l=!l}petRun(L.concat([{k:'pose',p:'stand',ms:500},{k:'fn',f:petCalm}]))}
/* 맨 위까지 오르기 */
function petClimb(){const C=petCards();if(!C.length)return false;const d=C[C.length-1];return petRun(petWay(d,d.x0+Math.random()*(d.x1-d.x0),petPace(),petStop(d)))}
function petSlip(){const P=PET,b=petNav().el.getBoundingClientRect(),r=P.x>(b.left+b.right)/2;petRun([{k:'roll',x:r?b.right+P.R*.45:b.left-P.R*.45,v:66,th:1},{k:'pose',p:'warn',ms:280},{k:'fn',f:()=>{petDrop(r?10:-10,P.y,0);P.hole=1;P.L=[];P.vr=r?5:-5;petP('tumble')}}])}
/* 빈 곳을 톡 치면: 귀를 쫑긋하고 그쪽을 보더니 걸어서 온다(그 자리 바로 아래의 디딜 곳까지). 뛰어오지도, 한 번에 뛰어오르지도 않는다. 무언가를 타고 오르내리는 중이면 마저 간 다음에 */
const petTrot=()=>74+Math.random()*12;
function petCome(x,y){const P=PET,c=P.c;if(P.mode==='off'||P.mode==='held'||P.in||RM||petBusy()||P.say||P.rs!=null||P.vw||P.hole||petNight())return false;
 const go=()=>{const L=petSurf(),d=L.filter(s=>s.y>=y-14&&x>=s.x0-34&&x<=s.x1+34).sort((a,b)=>a.y-b.y)[0]||L[0],a=petHere(),r=Math.random();
  if(petSame(d,a)&&Math.abs(x-P.x)<50){/* 코앞을 톡: 움찔 놀라 저만치 갔다가 돌아본다 */const s=x>P.x?-1:1,t=petIn(a,P.x+s*70);return petRun([{k:'pose',p:'fly',ms:0,jump:1,jh:15,jt:.28},{k:'roll',x:Math.abs(t-P.x)<24?petIn(a,P.x-s*70):t,v:210},{k:'fn',f:()=>{P.dir=-P.dir}},{k:'pose',p:'csit',ms:2600},{k:'fn',f:petCalm}])}
  P.dir=x<P.x?-1:1;return petRun([{k:'pose',p:'perk',ms:260}].concat(petWay(d,x,petTrot(),[{k:'pose',p:'sniff',ms:1200}].concat(r<.36?[{k:'pose',p:'csit',ms:3400}]:r<.6?[{k:'pose',p:'loaf',ms:5200}]:r<.76?[{k:'pose',p:'belly',ms:3400}]:[{k:'pose',p:'look',ms:500},{k:'roll',x:petIn(d,x+(x>innerWidth/2?-1:1)*(50+Math.random()*50)),v:petPace()},{k:'pose',p:'groom',ms:2900}],[{k:'fn',f:petCalm}]))))};
 clearTimeout(P.itm);P.seen=Date.now();if(P.mode==='fly'){P.after=go;return true}/* 막 일어나는 중이면 기지개까지 켜고 온다 */if(petRising()){P.Q=P.Q.filter(q=>q.wk).concat({k:'fn',f:go});return true}
 if(petAir(c)&&/^(hop|climb|rope|ropd|ball|owl|goat|umbd|glass|far)$/.test(c.k)){if((c.k==='glass'||c.k==='far')&&!c.pk)c.pk=1;P.Q=[{k:'fn',f:go}];return true}return go()}
/* 자주 하는 운동 하나: 러닝 · 걷기는 제자리 뛰기, 무게 운동은 역기, 맨몸은 팔굽혀펴기 */
function petSport(p){const L=p?[p]:tpSorted().slice(0,3),q=L[Math.floor(Math.random()*L.length)],m=smode(q);return m==='kr'?'lift':m==='r'?'pushup':'jog'}
const petSoon=()=>{const a=nowA(),r=rtEx(TODAY).find(r=>r.A-a>0&&r.A-a<=20);return r?rtTops(r.n)[0]||tpOf('run'):null};
/* 다음 할 짓: 대개는 거닐기. 운동 탭에선 가끔 그 사람이 자주 하는 운동을 따라 하고, 화면을 한동안 안 만지면 단추를 밟아 본다 */
function petPlay(){const P=PET;if(P.mode!=='rest'||P.c||P.Q.length||petBusy()||P.say||P.rs!=null||P.vw||P.lv||RM){petDoze();return}/* 잘 시간엔 돌아다니지 않는다: 깨어 있으면 자러 가고, 자고 있으면 둔다 */if(petNight()){P.tp0=0;if(P.pose!=='sleep')petBed();else if(palDay()||!petVisit())petDoze();return}/* 종목 화면에선 그 운동을 한다 */if(SUB&&TAB==='rec'){P.tp0=0;if(petTpAct())return}if(petVisit())return;
 if(petBored()||petPrank()||petExplore())return;
 petRoam()}
/* ── 심심하면 눌러 본다 ── 화면을 12초 넘게 안 만지면 단추 위로 걸어가 내려다보다가 콩 밟는다. 고르는 것은 보는 방식(오전 · 오후, 월 · 년 · 목록)과 탭뿐이고, 기록이나 설정이 바뀌는 단추는 절대 밟지 않는다.
   누른 것은 조금 있다가 스스로 되돌려 놓는다. 그사이 사람이 화면을 만지면 거기서 그만둔다. 운동하는 중이나 화면을 넘겨 읽던 중엔 안 한다.
   P.tch 마지막으로 만진 때 · P.pkt 마지막으로 밟은 때 · P.bk = {q 되돌릴 단추, t0 그때의 P.tch, n 몇 번 거닐고 되돌릴지, f 되돌린 뒤 할 일} */
const PBT={today:'[data-half]',cal:'[data-calv]'};
function petBored(){const P=PET,n=Date.now(),K=P.bk;if(K){if(K.t0!==P.tch||K.tab!==TAB||SUB){P.bk=null;return false}if(K.n-->0)return false;P.bk=null;const b=$(K.q);return !!b&&petStomp(b,K.f,1)}
 if(P.fun||n-P.tch<12e3||n-(P.pkt||0)<38e3||SUB||scrollY>8||S.live)return false;const on=b=>b.classList.contains('on'),A=PBT[TAB]?$$('#v-'+TAB+' '+PBT[TAB]).filter(b=>!on(b)&&b.offsetWidth):[],L=petSurf(),E=A.filter(b=>L.some(s=>s.id==='c'&&s.el.contains(b)));
 /* 먼저 이 화면 안의 것, 더 오래 비우면 다른 탭도 */const tab=n-P.tch>32e3&&(!E.length||Math.random()<.55),b=tab?$$('#nav [data-v]').filter(b=>b.dataset.v!==TAB)[Math.floor(Math.random()*2)]:E[Math.floor(Math.random()*E.length)];return !!b&&petStomp(b)}
function petStomp(b,f,bk){const P=PET,nv=b.closest('#nav'),s=nv?petNav():petSurf().find(q=>q.id==='c'&&q.el.contains(b));if(!s||nv&&s.el.id!=='nav')return false;const r=b.getBoundingClientRect(),x=petIn(s,r.left+r.width/2),t0=P.tch,q=b.dataset.v?'#nav [data-v="'+b.dataset.v+'"]':'#v-'+TAB+' '+(b.dataset.half!=null?'[data-half="'+b.dataset.half+'"]':'[data-calv="'+b.dataset.calv+'"]');P.pkt=Date.now();
 return petRun(petWay(s,x,petPace(),[{k:'pose',p:'peek',ms:bk?520:900},{k:'fn',f:()=>{const e=$(q);/* 가는 사이 누가 만졌거나 화면이 달라졌으면 안 누른다 */if(!e||P.tch!==t0||petBusy()||e.classList.contains('on')||Math.abs(P.x-x)>9){petCalm();return}
  P.Q.unshift({k:'pose',p:'crouch',ms:170},{k:'pose',p:'fly',ms:0,jump:1,jh:27,jt:.40},{k:'fn',f:()=>petPush(e)},{k:'pose',p:'crouch',ms:80},{k:'fn',f:()=>{if(P.tch===t0&&e.isConnected)petPress(e,f,bk)}},{k:'pose',p:'crouch',ms:120},{k:'pose',p:'look',ms:1500},{k:'fn',f:petCalm})}}]))}
/* 밟은 순간: 단추가 움푹 들어가고 동그라미가 퍼진다 */
function petPush(e){const P=PET,r=e.getBoundingClientRect();P.vq=-8;let w=$('#ppk');if(!w){w=document.createElement('i');w.id='ppk';w.setAttribute('aria-hidden','true');document.body.appendChild(w)}w.style.left=P.x+'px';w.style.top=(r.top+r.height/2)+'px';w.className='';void w.offsetWidth;w.className='on';e.classList.add('pk');setTimeout(()=>e.classList.remove('pk'),190)}
function petPress(e,f,bk){const P=PET,h0=HALF,cd=CALD,cm=CALM,t0=P.tch,on=e.parentNode.querySelector('.on'),D=on?on.dataset:{},B=bk||!on?null:{q:D.v?'#nav [data-v="'+D.v+'"]':'#v-'+TAB+' '+(D.half!=null?'[data-half="'+D.half+'"]':'[data-calv="'+D.calv+'"]'),t0,n:D.v&&Math.random()<.5?1:0,f:D.half!=null?()=>{HALF=h0}:D.calv?()=>{/* 골라 둔 날짜도 그대로 */setTimeout(()=>{if(TAB==='cal'&&CALV==='m'&&P.tch===t0&&(CALD!==cd||CALM!==cm)){CALD=cd;CALM=cm;render()}},520)}:null};
 P.self=1;try{e.click();petGround()}finally{P.self=0}if(f)f();if(B){B.tab=TAB;P.bk=B}P.pkt=Date.now()}
/* ── 발밑 ── 탭을 바꾸거나 화면이 넘어가거나 다시 그려지는 순간마다 디딜 곳이 아직 있는지 본다. 없어졌으면 무엇을 하던 중이든 그 자리에서 바로 떨어진다 */
const petHas=(s,x,y)=>{const e=s&&s.el;if(!e||!e.isConnected||e.closest('[hidden]'))return false;const b=e.getBoundingClientRect();return Math.abs(b.top+(s.o||0)-y)<3&&x>b.left&&x<b.right};
function petGround(){const P=PET;if(P.mode==='off'||P.mode==='held'||P.in||!P.el)return;
 if(P.mode==='fly'){/* 떨어지는 중에 화면이 바뀌면 디딜 곳도 새 화면 것으로 */if(P.L&&!P.hole)P.L=petLs();return}
 let c=P.c;if(P.nt&&(P.nt.m==='rest'||P.nt.m==='slide')&&!c&&!P.Q.length&&Math.abs(scrollY-P.nt.sy)>140)petNoteOut();
 /* 로프를 던지거나 부엉이를 부르는 중에 그 카드가 없어졌으면 그만둔다 */if(c&&!c.go&&c.dn==null&&c.S&&PSK[c.k]&&c.S.id==='c'&&!petHas(c.S,c.x1==null?P.x:c.x1,c.S.y)){petRun([{k:'pose',p:'stand',ms:260},{k:'fn',f:petCalm}]);/* 딛고 있던 카드도 함께 움직였을 수 있으니 이어서 발밑을 본다 */c=P.c}
 if(petAir(c)){/* 뛰거나 기어오르거나 매달려 가는 중에 그 카드가 없어졌으면 가던 힘 그대로 떨어진다 */if(c.S&&c.S.id==='c'&&!petHas(c.S,c.x1,c.S.y))petDrop(P.vx,P.y,c.go===2||PSK[c.k]?0:P.vy);return}
 if(!P.srf||P.srf.id!=='c')return;
 const dy=P.fix?0:scrollY-P.oy,y=(c&&c.b!=null?c.b:P.y)-dy,lo=petSafe()+P.R,hi=petNav().y-P.R;
 if(y<lo+8||y>hi-4){petDrop(0,Math.max(lo,Math.min(hi-2,y)));return}
 const L=petHas(P.srf,P.x,y+P.R)?P.srf:/* 같은 자리에 새 카드가 그려졌으면 그대로 앉아 있는다 */petSurf().find(q=>q.id==='c'&&Math.abs(q.y-(y+P.R))<3&&P.x>q.x0-14&&P.x<q.x1+14);
 if(L){P.srf=L;/* 뛰어내리거나 매달려 가려고 채비하는 중(c.S)이면 화면에 붙은 채로 둔다 */if(P.fix&&!(c&&c.S)){petFix(false);P.oy=scrollY}return}petDrop(0,P.y-dy)}
/* 화면을 옮기기 바로 전: 카드에서 발을 떼어 화면에 붙인다(넘겨 본 만큼 덜컥 튀지 않게) */
function petGo(){const P=PET;if(P.mode!=='rest'||P.in||P.fix||!P.srf)return;const dy=scrollY-P.oy;P.y-=dy;if(P.c&&P.c.b!=null)P.c.b-=dy;P.oy=scrollY;petFix(true)}
function petDrop(vx,y,vy){const P=PET;clearTimeout(P.itm);P.Q=[];P.c=null;petFix(true);P.y=y;P.vx=vx||0;P.vy=vy||0;P.vr=0;P.only=null;P.soft=P.hole=0;P.after=null;P.hits=0;P.spd=0;P.L=petSurf();P.mode='fly';petP('fly');P.tw=0;P.ta=null;P.tt=0;/* 거꾸로 붙어 있다가 떨어지면 공중에서 몸을 돌린다 */if(P.K&&Math.abs(P.tl)>.5){const K=P.K,s=P.fx<0?-1:1,x=(K.rx+K.cx)/2*s*PZ,y0=catTy(0)+PZ*(K.ry+K.cy)/2,C=Math.cos(P.tl),S=Math.sin(P.tl);P.x+=P.R*(x*C-y0*S-x);P.y+=P.R*(x*S+y0*C-y0);P.rl=P.tl;P.tl=0}petKick()}

/* 화면 크기나 여백이 바뀌면 바로 다시 딛는다(쉬고 있어도) */
const petReseat=()=>{if(PET.mode==='off')return;petOnNav();petGround();petTuck();petKick()};
/* 아이폰은 앱을 막 켠 뒤에 아래 여백을 뒤늦게 잡는다. 켜거나 돌아와서 아직 아무도 안 만졌으면(P.nw) 잠자리도 그 화면에 맞춘다. 만진 뒤로는 자는 고양이를 옮기지 않는다 */
function petTuck(){const P=PET;if(P.nw&&P.pose==='sleep'&&P.mode==='rest'&&!P.c&&!P.Q.length&&!P.in&&petZzz())P.x=petHomeX()}
addEventListener('resize',petReseat);if(window.visualViewport)visualViewport.addEventListener('resize',petReseat);if(window.ResizeObserver)addEventListener('load',()=>{const n=$('#nav');if(n)new ResizeObserver(petReseat).observe(document.documentElement);[300,900,2000,4000].forEach(t=>setTimeout(petReseat,t))});
/* 3분 넘게 쉬다가도 화면을 만지면 다시 돌아다닌다 */
document.addEventListener('touchstart',()=>{const P=PET,z=Date.now()-P.seen>18e4;P.seen=Date.now();if(z)petKick()},{passive:true,capture:true});document.addEventListener('visibilitychange',()=>{const P=PET;if(document.hidden)return;P.seen=P.tch=Date.now();P.nw=1;/* 잘 시간에 돌아왔으면 걸어가는 것을 보이지 않고 벌써 자고 있다 */if(P.mode!=='off'&&petZzz()&&P.pose!=='sleep'&&!P.say&&!P.nt&&!P.vw&&!S.live&&!petBusy()){petOff();petOn();petKick();return}petTuck();petKick();petWake()||petDoze(1)});['touchstart','mousedown','wheel','keydown'].forEach(t=>document.addEventListener(t,v=>{const P=PET,q=v.touches?v.touches[0]:v;P.tch=Date.now();P.nw=0;petWake();if(q&&q.clientX!=null&&!(v.target&&v.target.closest&&v.target.closest('#pet,#nav,#sheet,#shp,#pnt,#live'))){P.at={x:q.clientX,y:q.clientY,t:P.tch};if(P.mode==='rest')petKick()}},{passive:true,capture:true}));
/* ── 손가락 ── 톡 = 말 걸기, 끌면 집힌다. 돌아다니는 중에 단추 위를 지나다 눌리면 그 단추가 눌린다(길을 막지 않는다) */
function petBelow(x,y){const i=PET.el.lastChild;i.style.pointerEvents='none';const e=document.elementFromPoint(x,y);i.style.pointerEvents='';return e&&e.closest('button,a,label,input,textarea,select,[data-open],[role="button"]')}
function petTouch(){const e=PET.el.lastChild,P=PET;let s=null;const S0=(x,y)=>{s={x,y,t:performance.now(),mv:false,go:!P.in&&!P.say&&(P.mode!=='rest'||(P.c?P.c.k!=='pose'&&P.c.k!=='act':P.Q.length>0)),H:[[x,y,performance.now()]]};P.seen=Date.now();const q=s;q.w=setTimeout(()=>{/* 가만히 대고 있으면 쓰다듬는 것 */if(s===q&&!q.mv)q.pt=petStroke(true)},360)},
 M=(x,y)=>{if(!s)return;const n=performance.now();s.H.push([x,y,n]);while(s.H.length>2&&n-s.H[0][2]>90)s.H.shift();if(!s.mv){if(Math.hypot(x-s.x,y-s.y)<7)return;if(P.in)return;s.mv=true;clearTimeout(s.w);if(s.pt)petStroke(false);petPick(x,y)}if(P.hold){P.hold.tx=x;P.hold.ty=y}},
 E=ok=>{const q=s;s=null;if(!q)return;clearTimeout(q.w);P.seen=Date.now();if(q.pt){petStroke(false);return}if(q.mv){const a=q.H[0],b=q.H[q.H.length-1],d=Math.max(12,b[2]-a[2])/1000,cl=v=>Math.max(-2400,Math.min(2400,v)),st=performance.now()-b[2]>90;petThrow(ok&&!st?cl((b[0]-a[0])/d):0,ok&&!st?cl((b[1]-a[1])/d):0)}else if(ok&&performance.now()-q.t<450){const b=petBelow(q.x,q.y),u=b&&(q.go||b.offsetWidth<64)?b:null;/* 움직이는 중이거나 밑이 작은 그림 단추(톱니 · 더하기)면 그쪽이 눌린다 */if(u){u.matches('input,textarea,select')?u.focus():u.click()}else petTap()}};
 e.addEventListener('touchstart',v=>{if(v.touches.length!==1)return;v.preventDefault();v.stopPropagation();S0(v.touches[0].clientX,v.touches[0].clientY)},{passive:false});
 e.addEventListener('touchmove',v=>{v.preventDefault();v.stopPropagation();M(v.touches[0].clientX,v.touches[0].clientY)},{passive:false});
 e.addEventListener('touchend',v=>{v.preventDefault();v.stopPropagation();E(true)},{passive:false});e.addEventListener('touchcancel',()=>E(false));
 e.addEventListener('mousedown',v=>{S0(v.clientX,v.clientY);const m=w=>M(w.clientX,w.clientY),u=()=>{removeEventListener('mousemove',m);removeEventListener('mouseup',u);E(true)};addEventListener('mousemove',m);addEventListener('mouseup',u)});
 /* 화면 읽기 기능과 글쇠: 손가락이 아니라 '누르기'만 온다 */const b=P.el;b.tabIndex=0;b.addEventListener('click',()=>{if(Date.now()-P.seen>700){P.seen=Date.now();petTap()}});b.addEventListener('keydown',v=>{if(v.key==='Enter'||v.key===' '){v.preventDefault();P.seen=Date.now();petTap()}})}
function petPick(x,y){const P=PET;P.up=Date.now();clearTimeout(P.itm);P.itd=0;P.kr=false;if(!P.fix){P.y-=scrollY-P.oy;petFix(true)}P.Q=[];P.c=null;P.mode='held';petP('scruff');P.rl=P.tl=0;haptic();P.hold={x,y,tx:x,ty:y,vx:0,vy:0,a:0,w:0,r0:Math.round(P.r/6.28318)*6.28318};dollOn();P.tilt=0;petNoteCut();petKick()}
function petThrow(vx,vy){const P=PET,h=P.hold;if(!h)return;P.hold=null;P.mode='fly';P.only=null;P.soft=P.hole=0;P.after=null;P.r+=P.tilt||0;P.tilt=0;P.vx=vx;P.vy=vy;P.vr=vx/P.R*.5;P.hits=0;P.spd=Math.hypot(vx,vy);P.L=petSurf();catToss();P.rd=null;petP('tumble');petKick()}
function petTap(){const P=PET;P.up=Date.now();P.zz=false;haptic();P.vq=-3;petKick();if(P.in){petRun([{k:'pose',p:'perk',ms:800},{k:'pose',p:'look',ms:300}]);return}helpTap()}
/* 쪽지를 바로 놓아 버린다(집어 들었을 때 · 창이 열릴 때) */
function petNoteCut(){const P=PET,n=P.nt;clearTimeout(P.ntm);/* 끊은 쪽지는 끝난 말이다: 남겨 두면 민트로 남고 다음 쪽지를 못 가져온다 */P.say=null;if(n&&n.m!=='out'){n.m='out';n.v=0}}

/* ── 창 끝에 올라타기 ── 아래에서 창이 올라오면 그 윗변에 실려 함께 올라가고, 닫히면 함께 내려와 탭 막대에 내려선다.
   창이 높아 위에 자리가 없으면 윗변 너머로 얼굴만 내민다. 창과 똑같은 곡선 · 똑같은 순간에 움직여야 틈이 벌어지지 않아서, 자리마다 점을 찍어 한 번에 맡긴다 */
const petCurve=()=>cbz(.2,.8,.2,1),/* 창 끝에서의 자세. 자리가 없으면 얼굴만 내민다(자고 있으면 턱을 괴고 존다) */petSeat=()=>{const P=PET;P.zz=petZzz();return P.vis<2*P.R-2?'meer':P.zz?'sleep':'csit'};
function petRideIn(){const P=PET,sh=$('#shp');if(P.mode==='off'||P.in||!sh)return;clearTimeout(P.itm);petBack(0);P.sc=1;P.tl=0;if(P.hold)P.hold=null;const R=P.R,B=P.B,y0=P.fix?P.y:P.y-(scrollY-P.oy),h=sh.offsetHeight,top=innerHeight-h,room=top-petSafe()+14,vis=Math.max(16,Math.min(2*R,room)),x=Math.max(R+12,Math.min(innerWidth-R-12,P.x));
 petNoteCut();P.rd=null;P.Q=[];P.c=null;P.L=null;P.vx=P.vy=0;P.mode='rest';petFix(true);P.x=x;P.y=y0;P.srf=petNav();P.vis=vis;P.in=true;P.vt=null;P.vv=0;P.dir=x>innerWidth/2?-1:1;P.el.classList.add('in');petP(petSeat());petPut();const f=petCurve(),K=[],CK=[];for(let i=0;i<=30;i++){const s=top+h*1.05*(1-f(i/30)),y=Math.min(y0,s-vis+R);CK.push({clipPath:'inset(0 0 '+Math.max(0,B/2+y-s).toFixed(1)+'px 0)'});K.push({transform:'translate3d('+(x-B/2).toFixed(1)+'px,'+(y-B/2).toFixed(1)+'px,0)'})}
 const done=()=>{if(!P.in||!SHEET.length)return;sh.appendChild(P.el);P.host=1;P.vq=-2.4;petPut();petRideFit();petKick()};if(RM||!P.el.animate){done();return}if(vis<2*R-2)P.el.animate(CK,{duration:280,easing:'linear'});P.ride=P.el.animate(K,{duration:280,easing:'linear'});P.ride.onfinish=()=>{P.ride=null;done()}}
/* 창 안의 내용이 바뀌어 창 높이가 달라지면: 위에 남은 자리만큼 올라서거나 숨는다 */
function petRideFit(){const P=PET;if(!P.in||!P.host)return;const h=$('#shp').offsetHeight,v=Math.max(16,Math.min(2*P.R,innerHeight-h-petSafe()+14));if(!h||Math.abs(v-(P.vt!=null?P.vt:P.vis))<1)return;P.vt=v;petKick()}
function petRideOut(now){const P=PET,sh=$('#shp');if(!P.in)return;P.vt=null;const R=P.R,B=P.B,s0=sh.getBoundingClientRect().top,vis=P.vis;if(P.ride){P.ride.onfinish=null;P.ride.cancel();P.ride=null}if(P.el.parentNode!==document.body)document.body.appendChild(P.el);P.host=0;P.el.style.clipPath='';const n=petNav(),y1=n.y-R,x=Math.max(n.x0,Math.min(n.x1,P.x));
 const fin=()=>{P.in=false;P.el.classList.remove('in');P.srf=petNav();P.x=x;P.y=P.srf.y-R;P.vq=-3;petSync();if(P.mode==='off')return;petCalm();petDoze()};P.x=x;P.y=y1;if(now||RM||!P.el.animate||s0>innerHeight){fin();return}
 const f=petCurve(),e=innerHeight+sh.offsetHeight*.05,K=[];for(let i=0;i<=30;i++){const s=s0+(e-s0)*f(i/30);K.push({transform:'translate3d('+(x-B/2).toFixed(1)+'px,'+(Math.min(y1,s-vis+R)-B/2).toFixed(1)+'px,0)'})}petPut();P.ride=P.el.animate(K,{duration:280,easing:'linear'});P.ride.onfinish=()=>{P.ride=null;fin()}}

/* ── 시작 ── */
function petOn(){const P=PET;if(P.mode!=='off'||!S||!S.prof||(S.cfg&&S.cfg.nopet))return;let e=$('#pet');if(!e){e=document.createElement('div');e.id='pet';e.setAttribute('role','button');e.setAttribute('aria-label','시계 친구에게 말 걸기');e.innerHTML='<canvas></canvas><i></i>';document.body.appendChild(e);P.el=e;P.cv=e.firstChild;P.cx=P.cv.getContext('2d');petTouch();if(window.ResizeObserver)new ResizeObserver(petRideFit).observe($('#shp'))}
 P.D=Math.min(3,devicePixelRatio||2);P.B=Math.ceil(P.R*8.4);P.cv.width=P.cv.height=Math.round(P.B*P.D);e.style.width=e.style.height=P.cv.style.width=P.cv.style.height=P.B+'px';e.hidden=false;P.Lt=bgOf()==='cloud';P.arcs=petArcs();P.kr=true;P.pose=petIdle();P.pt=0;P.J=PP[P.pose](0);P.V={};PJ.forEach(k=>{P.V[k]=0});P.K=null;P.rg=P.rk=P.ih=catRing()?1:0;P.rl=P.tw=0;P.az=0;P.seen=P.tch=Date.now();P.nw=1;P.fix=true;P.srf=petNav();P.x=petHomeX();P.y=P.srf.y-P.R;P.r=P.vr=P.vx=P.vy=0;P.q=1;P.vq=0;P.mode='rest';P.Q=[];P.c=null;document.documentElement.classList.add('petn');petPut();petDoze();helpSoon(2600);if(ls.get('sys7-pet')!==TODAY&&!RM&&!petNight()&&!palNight()){P.y=-60;petPut();petEnter()}}
/* 하루에 처음 연 때: 여는 그림이 걷히면 위에서 떨어져 통통 튀며 내려선다 */
function petEnter(){const P=PET;if(P.mode!=='rest')return;if(document.documentElement.matches('.spl,.gate')||SHEET.length){setTimeout(petEnter,160);return}ls.set('sys7-pet',TODAY);P.x=Math.max(petNav().x0,petHomeX()-90);P.vx=70;P.vy=0;P.vr=3;P.hits=-9;P.spd=0;P.y=-60;P.only='nav';P.L=petLs();P.mode='fly';petP('tumble');P.K=null;P.rl=-7.4;P.tw=6;P.tt=0;petKick()}
function petOff(){const P=PET;if(P.mode==='off')return;document.documentElement.classList.remove('petn');petToastUp(0);if(P.in)petRideOut(true);petFix(true);cancelAnimationFrame(P.raf);P.raf=0;clearTimeout(P.itm);P.mode='off';P.vw=P.lv=null;P.rd=null;petBack(0);P.sc=1;P.tl=P.rl=P.tw=0;anOff();if(P.rp)ropeOff();funKill();P.pr='';P.el.hidden=true;if(P.nt){P.nt.el.hidden=true;P.nt=null}P.say=null}
/* 알림(잠깐 뜨는 글)은 친구와 쪽지 위로 비켜 뜬다 */
const petToastUp=h=>$('#toasts').style.setProperty('--pn',h+'px');
/* 배경을 바꾸면 친구와 그림도 그 배경에 맞춰 다시 그린다 */
function petRetint(){PET.Lt=bgOf()==='cloud';if(PET.mode!=='off'){PET.arcs=petArcs();petKick()}$$('canvas.pav[data-ok]').forEach(v=>delete v.dataset.ok);pavSync()}
/* 화면이 그려질 때마다: 자리와 색을 맞춘다 */
function petSync(){const P=PET;if(P.in)return;if(P.mode==='off'){petOn();return}if(!S||!S.prof||(S.cfg&&S.cfg.nopet)){petOff();return}P.Lt=bgOf()==='cloud';P.arcs=petArcs();if(P.srf&&P.srf.id==='nav'&&P.mode==='rest'){petOnNav();if(!P.c&&!P.Q.length&&P.srf.y>0)P.x=Math.max(P.srf.x0,Math.min(P.srf.x1,P.x))}else petGround();if(P.mode==='rest'&&!P.c&&!P.Q.length&&!P.say&&!P.pend&&(P.pose==='clock'||P.pose==='sleep'||P.pose==='csit')){const k=petIdle();if(RM)P.pose=k;else if(k!=='sleep')petWake();else if(P.pose!=='sleep')petCalm()}petTuck();petKick();helpSoon()}
