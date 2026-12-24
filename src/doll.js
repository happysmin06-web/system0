/* ───── 집힌 몸(12.0) ───── 손가락이 목덜미를 쥐고 있고, 나머지는 정해 둔 자세가 아니라 진짜 물리로 매달린다.
   점 열둘(머리 · 가슴 · 허리 · 엉덩이 · 네 발 · 꼬리 넷)을 화면 좌표에서 중력으로 떨어뜨리고, 뼈 길이를 지키고, 목덜미만 손가락에 묶는다. 관성은 따로 셈하지 않는다: 손이 움직이면 나머지가 뒤처질 뿐이다.
   고양이는 들면 길어진다: 등뼈의 마디가 서 있을 때보다 길다. 네 발은 몸통을 따라 접히려고 하지만 힘이 약해서, 흔들면 버둥거리고 가만히 있으면 가슴과 배 앞에 모인다.
   놓으면 그 순간의 기울기와 도는 빠르기를 넘겨주고(catToss), 공중에서 몸을 돌려 발로 내려선다. P.rd = 지금의 몸, 한 칸 = 고양이의 한 칸(R x PZ) */
const RDP=['h','s','m','p','bl','br','fl','fr','t1','t2','t3','t4'],RDI={h:.9,s:.8,m:.9,p:.75,bl:2,br:2,fl:1.9,fr:1.9,t1:2,t2:2.4,t3:2.8,t4:3.2},
 RDB=[['h','s',.265],['s','m',.235],['m','p',.235],['p','t1',.15],['t1','t2',.14],['t2','t3',.13],['t3','t4',.12]],
 /* 다리: 이보다 멀어지지 않는다 */RDX=[['s','bl',.245],['s','br',.245],['p','fl',.262],['p','fr',.262]],
 /* 접히거나 겹치지 않게: 이보다 가까워지지 않는다 */RDN=[['s','p',.36],['h','m',.43],['h','p',.52],['bl','br',.06],['fl','fr',.06],['m','bl',.17],['m','br',.15],['h','bl',.27],['h','br',.25],['p','t2',.22],['t1','t3',.19],['t2','t4',.17]];
function dollOn(){const P=PET,K=P.K,h=P.hold;if(RM||!K||!h||P.rd)return;const U=P.R*PZ,s=P.fx<0?-1:1,ty=catTy(P.az)*P.R,at=(x,y)=>({x:P.x+s*U*x,y:P.y+ty+U*y,vx:0,vy:0}),Q={h:at(K.hx,K.hy),s:at(K.cx,K.cy),m:at(K.lx,K.ly),p:at(K.rx,K.ry),bl:at(K.ax,K.ay),br:at(K.bx,K.by),fl:at(K.fx,K.fy),fr:at(K.dx,K.dy)};for(let i=1;i<5;i++)Q['t'+i]=at(K['t'+i+'x'],K['t'+i+'y']);const g=dollNeck(Q);/* 집은 자리에서 목덜미까지는 스르르 옮겨 쥔다 */P.rd={p:Q,t:0,calm:0,gx:h.x-g[0],gy:h.y-g[1]}}
/* 손가락이 쥐는 곳: 머리와 가슴 사이의 등 쪽 */
const dollNeck=Q=>[Q.h.x*.44+Q.s.x*.56,Q.h.y*.44+Q.s.y*.56];
function dollStep(d){if(!(d>0))return;const P=PET,D=P.rd,U=P.R*PZ,Q=D.p,h=P.hold,sg=P.fx<0?-1:1;if(!h)return;D.t+=d;const e=Math.exp(-D.t*13),X=h.x-D.gx*e,Y=h.y-D.gy*e,sp=Math.hypot(h.vx,h.vy);D.calm=sp<70?D.calm+d:0;
 for(const k of RDP){const q=Q[k];q.vy+=2300*d;q.px=q.x;q.py=q.y;q.x+=q.vx*d;q.y+=q.vy*d}
 /* 몸통을 따라 접히려는 힘. 오래 들고 있으면 뒷발을 달랑달랑, 꼬리 끝을 살랑인다 */const ux0=Q.s.x-Q.p.x,uy0=Q.s.y-Q.p.y,n=Math.hypot(ux0,uy0)||1,ux=ux0/n,uy=uy0/n,fx=-uy*sg,fy=ux*sg,i=csm((D.calm-1.2)/.8),w=Math.sin(D.t*5.2)*.035*i,pull=(k,b,a,f,r)=>{const q=Q[k],B=Q[b],m=Math.min(1,d*r);q.x+=(B.x+(ux*a+fx*f)*U-q.x)*m;q.y+=(B.y+(uy*a+fy*f)*U-q.y)*m};
 pull('h','s',.262,.060,14);pull('bl','s',-.110,.165,9);pull('br','s',-.175,.130,9);pull('fl','p',-.085+w,.165,8);pull('fr','p',-.150-w,.125,8);pull('t1','p',-.130,-.045,9);pull('t4','t3',-.085,.07+.09*Math.sin(D.t*2.6)*i,3);
 for(let k=0;k<6;k++){const link=(a,b,L,m)=>{const A=Q[a],B=Q[b],dx=B.x-A.x,dy=B.y-A.y,r=Math.hypot(dx,dy)||.01;if(m===1&&r<=L||m===2&&r>=L)return;const z=(r-L)/r/(RDI[a]+RDI[b])*(m===2?.5:1);A.x+=dx*z*RDI[a];A.y+=dy*z*RDI[a];B.x-=dx*z*RDI[b];B.y-=dy*z*RDI[b]};for(const c of RDB)link(c[0],c[1],c[2]*U,0);for(const c of RDX)link(c[0],c[1],c[2]*U,1);for(const c of RDN)link(c[0],c[1],c[2]*U,2);
  /* 목덜미를 손가락에 */const g=dollNeck(Q),W=.44*.44*RDI.h+.56*.56*RDI.s,lx=(X-g[0])/W,ly=(Y-g[1])/W;Q.h.x+=lx*.44*RDI.h;Q.h.y+=ly*.44*RDI.h;Q.s.x+=lx*.56*RDI.s;Q.s.y+=ly*.56*RDI.s}
 const dp=Math.exp(-d*1.5);for(const k of RDP){const q=Q[k];q.vx=Math.max(-4200,Math.min(4200,(q.x-q.px)/d))*dp;q.vy=Math.max(-4200,Math.min(4200,(q.y-q.py)/d))*dp}}
/* 물리에서 그릴 뼈로(오른쪽을 본 채) */
function dollK(q){const P=PET,D=P.rd,U=P.R*PZ,s=P.fx<0?-1:1,ty=catTy(P.az),O=k=>[s*(D.p[k].x-P.x)/U,((D.p[k].y-P.y)/P.R-ty)/PZ],h=O('h'),c=O('s'),m=O('m'),p=O('p'),a=O('bl'),b=O('br'),f=O('fl'),g=O('fr'),n=(A,B,l)=>{const x=A[0]-B[0],y=A[1]-B[1],r=Math.hypot(x,y)||1;return[x/r*l,y/r*l]},wa=n(c,a,.062),wb=n(c,b,.062),ma=n(p,f,.060),mb=n(p,g,.060),an=(A,B)=>Math.atan2(A[1]-B[1],A[0]-B[0]),nk=Math.atan2(h[0]-c[0],-(h[1]-c[1])),S=CT.scruff(),u=Math.min(1,D.t/.12),sh=Math.hypot(P.hold?P.hold.vx:0,P.hold?P.hold.vy:0)>1500?1:0;
 Object.assign(S,{rx:p[0],ry:p[1],lx:m[0],ly:m[1],cx:c[0],cy:c[1],hx:h[0],hy:h[1],ht:Math.max(-1.3,Math.min(1.3,nk*.75)),ax:a[0],ay:a[1],bx:b[0],by:b[1],fx:f[0],fy:f[1],dx:g[0],dy:g[1],wax:wa[0],way:wa[1],wbx:wb[0],wby:wb[1],mfx:ma[0]-.030,mfy:ma[1],mdx:mb[0]-.030,mdy:mb[1],ta:an(a,c)*.9,tb:an(b,c)*.9,tc:an(f,p)*.75,td:an(g,p)*.75,sh,ea:sh?.7:.30,hv:.30});
 for(let i=1;i<5;i++){const t=O('t'+i);S['t'+i+'x']=t[0];S['t'+i+'y']=t[1]}const L={rx:1,ry:1,lx:1,ly:1,cx:1,cy:1,hx:1,hy:1,ax:1,ay:1,bx:1,by:1,fx:1,fy:1,dx:1,dy:1};for(const z of CK)q[z]=L[z]||/^t\d[xy]$/.test(z)?S[z]:q[z]+(S[z]-q[z])*u;P.J=cJ(q)}
