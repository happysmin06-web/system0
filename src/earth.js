/* ───── 움직이는 우주(11.2) ─────
   배경이 '우주'이고 위치를 켰을 때만. 끄면 그림 한 장(우주)으로 돌아간다.
   하늘: 예일 밝은 별 목록의 별 4,502개와 실제 은하수 등광도로 그린 북쪽 하늘 한 장(bg/sky.webp, 북극성이 한가운데). 오늘 화면의 시계 한가운데에 북극성을 놓고, 별의 하루(23시간 56분 4초)에 한 바퀴씩 돌린다.
         그래서 지금 이 순간 북쪽 하늘의 별자리가 실제 그 자리에 있다. 5초에 한 번, 0.02도씩(화면에서 0.2픽셀) 옮기므로 가만히 두면 화면도 쉰다.
   지구: 내가 있는 곳보다 15도 남쪽, 높이 800킬로미터에서 북쪽을 내려다본 모습. 바닷가 선 · 도시 불빛 · 땅 색은 실제 자료(bg/e/), 햇빛과 달빛은 지금 해와 달의 자리로 셈한다. 구름은 그린 것이고, 내 둘레의 양만 지금 날씨에 맞춘다.
   마지막으로 본 때부터 지금까지의 시간이, 앱을 열 때 2.6초 동안 한꺼번에 흘러온다 */
const LV={on:false,H0:.126,GU:15.4,LY:.772,FL:.785,T:null};
const D2R=Math.PI/180,SID=86164.0905;
/* 지금 해의 자리(지구에 붙은 좌표의 단위 벡터)와 그리니치 항성시. 오차 0.01도쯤 */
function astro(ms){const d=ms/864e5-10957.5,g=(357.529+.98560028*d)*D2R,q=280.459+.98564736*d,L=(q+1.915*Math.sin(g)+.02*Math.sin(2*g))*D2R,e=(23.439-3.6e-7*d)*D2R,ra=Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L)),de=Math.asin(Math.sin(e)*Math.sin(L)),gm=((280.46061837+360.98564736629*d)%360+360)%360,
 vec=(ra,de)=>{const l=ra-gm*D2R;return[Math.cos(de)*Math.cos(l),Math.cos(de)*Math.sin(l),Math.sin(de)]};
 /* 달: 밝기(찬 정도)와 자리만 어림한다. 달 밝은 밤엔 구름과 땅이 은은하게 보인다 */
 const mm=(134.963+13.064993*d)*D2R,ml=(218.316+13.176396*d)*D2R+6.289*D2R*Math.sin(mm),mb=5.128*D2R*Math.sin((93.272+13.22935*d)*D2R),x=Math.cos(mb)*Math.cos(ml),y=Math.cos(mb)*Math.sin(ml)*Math.cos(e)-Math.sin(mb)*Math.sin(e),z=Math.cos(mb)*Math.sin(ml)*Math.sin(e)+Math.sin(mb)*Math.cos(e);
 return{S:vec(ra,de),gm,M:vec(Math.atan2(y,x),Math.asin(z)),mk:(1-Math.cos(ml-L)*Math.cos(mb))/2}}
const lvWant=()=>{if(bgOf()!=='space'||!window.WebGLRenderingContext)return null;const w=wxGet();return w.on&&num(w.lat)&&num(w.lon)&&w.lat>=0&&w.lat<=62?{la:w.lat,lo:w.lon}:null};
const EV='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const EN=`float h(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=0.,b=.5;for(int i=0;i<6;i++){a+=b*vn(p);b*=.5;p=vec3(1.6*p.x+1.2*p.z+3.1,2.03*p.y+1.7,1.6*p.z-1.2*p.x+5.3);}return a;}
float fb3(vec3 p){float a=0.,b=.5;for(int i=0;i<3;i++){a+=b*vn(p);b*=.5;p=p*2.03+1.7;}return a;}
/* 구름: 지구에 붙은 공 위의 잡음이 시간 따라 천천히 동쪽으로 흐른다. 내 둘레(350킬로미터)는 지금 날씨만큼, 멀어지면 보통만큼 */
uniform vec3 uU;
float cloud(vec3 n,vec4 w){vec3 q=n-uU;float am=mix(.50,w.y,exp(-dot(q,q)/.0036));vec3 cp=vec3(n.x*cos(w.x)+n.y*sin(w.x),n.y*cos(w.x)-n.x*sin(w.x),n.z);float cw=fb(cp*7.+2.*fb3(cp*5.)),cl=fb(cp*26.+cw*4.),th=.61-am*.23;return smoothstep(th,th+.24,cw*.55+cl*.50+.02);}
`;
const EF=`#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform vec3 C,Fw,Rt,Up,S,Mn;uniform vec4 uV,uG,uW;uniform vec2 uY;uniform sampler2D tS,tC;
`+EN+`
/* uV: 판 왼쪽 위 자리(가운데에서) · 점 크기 · 초점 거리, uY: 판 높이(점) · 낮 밝기, uG: 자료 칸의 왼쪽 경도 · 위 위도 · 너비 · 높이(도), uW: 구름 때 · 구름 양 · 달빛 · 불빛 */
void main(){vec2 q=vec2(gl_FragCoord.x,uY.x-gl_FragCoord.y)*uV.z+uV.xy;vec3 d=normalize(Fw*uV.w+Rt*q.x-Up*q.y);
 float b=dot(C,d),cc=dot(C,C),D=b*b-cc+1.,rho=sqrt(max(0.,cc-b*b)),alt=rho-1.;vec3 T0=normalize(C-d*b);float px=uV.z/uV.w*(-b);
 float in_=clamp(.5-alt/px,0.,1.);vec4 o=vec4(0.);
 /* 땅 위(땅이 보이는 점에서만) */
 if(in_>0.){float t=-b-sqrt(max(D,0.));vec3 n=normalize(C+d*t);float nv=max(dot(n,-d),0.),mu=dot(n,S);
 float la=asin(clamp(n.z,-1.,1.))*57.29578,lo=atan(n.y,n.x)*57.29578;lo+=360.*step(lo,uG.x-1.);vec2 uv=vec2((lo-uG.x)/uG.z,(uG.y-la)/uG.w);
 float sd=(texture2D(tS,uv).r-.5)*16.;float ro=(fb3(n*900.)-.44)*1.5+(fb3(n*3600.)-.44)*.6;sd+=ro*smoothstep(5.,0.,abs(sd));float aa=max(fwidth(sd)*.75,.02);aa=min(aa,3.);float land=smoothstep(-aa,aa,sd);
 vec3 bm=texture2D(tC,uv).rgb;bm=bm*bm;float te=fb(n*420.);
 vec3 lc=mix(vec3(dot(bm,vec3(.3,.6,.1))),bm,1.02)*vec3(1.42,1.40,1.30)*(.50+1.05*te)+.004,oc=vec3(.006,.027,.068)+min(bm,vec3(.03,.07,.12))*.35*(1.-land);
 float cv=cloud(n,uW)*smoothstep(0.,.35,nv+.12);
 float day=smoothstep(-.06,.17,mu);vec3 sc=mix(vec3(1.,.42,.17),vec3(1.,.965,.91),smoothstep(-.03,.26,mu));
 vec3 al=mix(oc,lc,land);vec3 c=al*sc*max(mu+.015,0.)*1.9+al*vec3(.30,.46,.85)*.22*day;
 vec3 hv=normalize(S-d);c+=sc*pow(max(dot(n,hv),0.),90.)*(1.-land)*(1.-cv)*day*.55;
 c=mix(c,vec3(.76,.81,.92)*sc*(max(mu,0.)*.92+.04*day),cv*.88*day);c*=mix(1.,uY.y,day);
 /* 밤: 바다는 짙은 남색, 땅은 그보다 조금 밝은 잿빛. 달이 밝은 밤엔 구름과 땅이 은은하게 보인다 */
 float ml=uW.z*max(dot(n,Mn),0.);vec3 ng=mix(vec3(.0008,.0025,.0074)+vec3(.0009,.0026,.0062)*ml,(vec3(.0024,.0029,.0042)+vec3(.0046,.0052,.0066)*ml)*(.25+1.5*te),land);
 float gl=pow(max(dot(n,normalize(Mn-d)),0.),40.);ng+=vec3(.020,.030,.046)*gl*ml*(1.-land);
 ng=mix(ng,vec3(.0036,.0050,.0090)+vec3(.0115,.0145,.0215)*ml,cv*.74);c+=ng*(1.-day);
 /* 해 뜨고 지는 때: 땅은 푸르스름하게 잠기고, 구름 꼭대기만 붉게 물든다 */
 c+=vec3(.0040,.0085,.0210)*exp(-pow((mu+.02)/.085,2.))+vec3(.115,.036,.018)*exp(-pow((mu+.005)/.042,2.))*cv;
 /* 땅 위에 낀 대기 */
 float hz=1.-exp(-.030/max(nv,.012));float dz=smoothstep(-.20,.10,mu);vec3 ac=mix(vec3(.62,.30,.20)*.42,vec3(.20,.44,1.)*.80,smoothstep(-.06,.12,mu))*dz;c=mix(c,ac,hz*(.10+.80*dz))+vec3(.006,.018,.040)*hz*(1.-dz);
 o=vec4(c,1.)*in_*step(0.,D+1e-6);}
 /* 지구 끝 위의 대기: 낮 = 흰빛 → 파랑, 해 뜰 녘 · 질 녘 = 주황 → 파랑, 밤 = 대기가 내는 옅은 초록 띠와 푸른 기운 */
 float e=dot(T0,S),tw=smoothstep(-.30,-.03,e),dy=smoothstep(-.05,.12,e),A=max(alt,0.);
 float d1=exp(-A/.0026),d2=exp(-A/.0078),d3=exp(-A/.021);
 vec3 g=d1*(vec3(1.,.36,.09)*tw*(1.-dy)*1.05+vec3(.80,.92,1.)*dy*.95)+d2*(vec3(.95,.52,.30)*.18*tw*(1.-dy)+vec3(.15,.40,1.)*(.50*tw*(1.-dy)+.85*dy))+d3*vec3(.05,.15,.55)*(.26*tw*(1.-dy)+.36*dy);
 float nt=1.-dy,ag=exp(-pow((A-.0142)/.00115,2.));g+=nt*(ag*vec3(.030,.070,.044)+exp(-A/.0040)*vec3(.040,.082,.135)*(.75+.7*uW.z)+exp(-pow((A-.0120)/.0085,2.))*vec3(.010,.021,.024)+d3*vec3(.004,.009,.022));
 g*=smoothstep(0.,100.,q.y-uV.y);
 float ga=clamp(max(g.r,max(g.g,g.b))*1.15,0.,1.);o+=vec4(g,ga)*(1.-in_);
 vec3 r=o.rgb;r=r*(1.+r*.12)/(1.+r*.62);r=mix(12.92*r,1.055*pow(max(r,vec3(1e-6)),vec3(1./2.4))-.055,step(.0031308,r));float dn=(h(vec3(gl_FragCoord.xy,1.))+h(vec3(gl_FragCoord.xy,7.))-1.)/255.;r+=dn*o.a;
 gl_FragColor=vec4(clamp(r,0.,1.),clamp(max(o.a,max(r.r,max(r.g,r.b))),0.,1.));}`;
/* 도시 불빛: 점 하나하나가 실제 자리. 밤인 곳에서만 켜지고, 가까울수록 크고, 구름 밑에선 흐리다. uH.x = 크기, uH.y = 세기(두 번 그린다: 또렷한 점 → 큰 도시 둘레의 번짐) */
const LVS='precision highp float;attribute vec4 p;uniform vec3 C,Fw,Rt,Up,S;uniform vec4 uV,uW;uniform vec2 uZ;uniform vec3 uH;varying vec2 v;\n'+EN+`void main(){vec3 w=p.xyz-C;float z=dot(w,Fw),r=length(w),nv=dot(p.xyz,-w)/r;
 vec2 s=vec2(dot(w,Rt),-dot(w,Up))/z*uV.w;gl_Position=vec4((s.x-uV.x)/uZ.x*2.-1.,1.-(s.y-uV.y)/uZ.y*2.,0.,1.);
 float nt=1.-smoothstep(-.16,.03,dot(p.xyz,S)),k=nt*smoothstep(0.,.05,nv)*exp(-.035/max(nv,.02))*(1.-.80*cloud(p.xyz,uW))*uW.w*uH.y*smoothstep(uH.z,uH.z+.25,p.w);if(nv<=0.||k<.003)gl_Position=vec4(2.,2.,0.,1.);
 v=vec2(p.w*k,p.w);gl_PointSize=clamp(uV.w*1.57e-4/r/uV.z*(3.4+3.0*min(p.w,1.2))*uH.x,1.6,64.);}`;
const LFS='precision highp float;varying vec2 v;void main(){vec2 q=gl_PointCoord*2.-1.;float a=max(0.,exp(-dot(q,q)*4.2)-.015);vec3 c=mix(vec3(1.,.46,.13),vec3(1.,.80,.50),clamp(v.y*1.05-.12,0.,1.))*a*min(v.x,1.1);gl_FragColor=vec4(c,0.);}';
function lvGl(){if(LV.gl)return true;try{const c=LV.c,g=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false});if(!g||!g.getExtension('OES_standard_derivatives'))return false;
 const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(x));return x},
  mk=(v,f,U)=>{const P=g.createProgram();g.attachShader(P,sh(g.VERTEX_SHADER,v));g.attachShader(P,sh(g.FRAGMENT_SHADER,f));g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))throw new Error('link');const o={P};U.forEach(k=>o[k]=g.getUniformLocation(P,k));return o};
 LV.e=mk(EV,EF,['C','Fw','Rt','Up','S','Mn','uV','uG','uW','uY','uU','tS','tC']);LV.l=mk(LVS,LFS,['C','Fw','Rt','Up','S','uV','uW','uZ','uU','uH']);
 LV.q=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,LV.q);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);LV.b=g.createBuffer();
 LV.tx=[0,1].map(i=>{const t=g.createTexture();g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]].forEach(([k,v])=>g.texParameteri(g.TEXTURE_2D,k,v));return t});
 c.addEventListener('webglcontextlost',e=>{e.preventDefault();LV.gl=null;const el=LV.el;LV.el=null;lvStop();if(el)el.remove();setTimeout(lvSync,900)});LV.gl=g;return true}catch(e){LV.gl=null;return false}}
/* 카메라: 내가 있는 곳에서 GU도 남쪽 하늘, 높이 H0(지구 반지름의 배). 지구 끝이 화면 높이의 LY에 오게 고개를 든다 */
function lvCam(o){const W=innerWidth,H=$('#bgx').offsetHeight,la=(o.la-LV.GU)*D2R,lo=o.lo*D2R,u=[Math.cos(la)*Math.cos(lo),Math.cos(la)*Math.sin(lo),Math.sin(la)],N=[-Math.sin(la)*Math.cos(lo),-Math.sin(la)*Math.sin(lo),Math.cos(la)],E=[-Math.sin(lo),Math.cos(lo),0],
 F=LV.FL*H,dip=Math.acos(1/(1+LV.H0)),p=dip-Math.atan((LV.LY-.5)*H/F),mix=(a,x,b,y)=>a.map((v,i)=>v*x+b[i]*y);
 return{W,H,F,la:o.la,lo:o.lo,C:u.map(v=>v*(1+LV.H0)),U:[Math.cos(o.la*D2R)*Math.cos(lo),Math.cos(o.la*D2R)*Math.sin(lo),Math.sin(o.la*D2R)],Fw:mix(N,Math.cos(p),u,-Math.sin(p)),Up:mix(N,Math.sin(p),u,Math.cos(p)),Rt:E,th:(o.la-LV.GU)+dip/D2R,Y0:Math.floor(H*(LV.LY-.23))}}
/* 지구 끝을 따라가는 선(화면 픽셀): 시선이 땅에 막 스치는 자리를 가로 5픽셀마다 푼다. 기록한 날의 별이 이 선 위에만 놓인다 */
function lvLimb(K){const D=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],k=D(K.C,K.C)-1,u=D(K.C,K.Up),p=D(K.C,K.Fw)*K.F,q=D(K.C,K.Rt),P=[];for(let X=-10;X<=K.W+10;X+=5){const x=X-K.W/2,a=p+x*q,A=u*u-k,B=-2*a*u,Q=a*a-k*(K.F*K.F+x*x),d=B*B-4*A*Q;if(d<0)continue;const y=[(-B-Math.sqrt(d))/2/A,(-B+Math.sqrt(d))/2/A].filter(v=>a-v*u<0).sort((m,n)=>m-n)[0];if(y!=null)P.push(X.toFixed(1)+' '+(y+K.H/2).toFixed(1))}return{mr:'M'+P.join('L'),vb:'0 0 '+K.W+' '+K.H,x:K.W/2}}
/* 지구 위의 한 점 → 화면 자리 */
function lvProj(K,v){const w=v.map((a,i)=>a-K.C[i]),D=a=>w[0]*a[0]+w[1]*a[1]+w[2]*a[2],z=D(K.Fw);return[K.W/2+D(K.Rt)/z*K.F,K.H/2-D(K.Up)/z*K.F]}
/* 자료 받기: 내 둘레에 걸치는 45도 칸만(보통 네 칸) */
async function lvLoad(o,cam){const wd=Math.min(80,2*Math.atan(cam.W/2/cam.F)/D2R*1.5+22),x0=o.lo-wd/2,x1=o.lo+wd/2,y1=Math.min(89,o.la+18),y0=Math.max(-60,o.la-14),I=[],P=1024/45;for(let i=Math.floor((x0+180)/45);i<=Math.floor((x1+180)/45);i++)for(let j=Math.floor((90-y1)/45);j<=Math.floor((90-y0)/45);j++)I.push([i,((i%8)+8)%8,j]);
 const img=u=>new Promise((r,x)=>{const m=new Image();m.onload=()=>r(m);m.onerror=x;m.src=u}),mk=(s)=>{const c=document.createElement('canvas');c.width=Math.round((x1-x0)*P/s);c.height=Math.round((y1-y0)*P/s);return[c,c.getContext('2d')]},[cs,xs]=mk(1),[cc,xc]=mk(2),L=[];xs.imageSmoothingEnabled=false;
 await Promise.all(I.map(async([i,k,j])=>{const n=''+k+j,[s,c,l]=await Promise.all([img('bg/e/s'+n+'.webp'),img('bg/e/c'+n+'.webp'),fetch('bg/e/l'+n+'.bin').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()})]);
  const X=(-180+45*i-x0)*P,Y=(y1-(90-45*j))*P;xs.drawImage(s,Math.round(X),Math.round(Y),1024,1024);xc.drawImage(c,Math.round(X/2),Math.round(Y/2),512,512);
  const m=l.byteLength/5,A=new Uint16Array(l.slice(0,4*m)),B=new Uint8Array(l,4*m,m);for(let q=0;q<m;q++){const lo=-180+45*i+A[q]/65535*45,la=90-45*j-A[m+q]/65535*45;if(la<y0||la>y1||lo<x0||lo>x1)continue;const a=la*D2R,b=lo*D2R,v=[Math.cos(a)*Math.cos(b),Math.cos(a)*Math.sin(b),Math.sin(a)];if(v[0]*cam.C[0]+v[1]*cam.C[1]+v[2]*cam.C[2]<1)continue;L.push(v[0],v[1],v[2],Math.pow(B[q]/255,2)*1.6)}}));
 return{cs,cc,L:new Float32Array(L),G:[x0,y1,x1-x0,y1-y0]}}
/* ms 때의 지구 한 장 */
function lvDraw(ms){const g=LV.gl,K=LV.cam;if(!g||!K||!LV.G)return;const c=LV.c,A=astro(ms),D=LV.D,v=[-K.W/2,K.Y0-K.H/2,1/D,K.F],
  mu=A.S[0]*K.U[0]+A.S[1]*K.U[1]+A.S[2]*K.U[2],w=wxGet(),kd=wxFresh(w)?wxKind(w.code)[1]:'',cl={clear:.10,part:.52,cloud:.84,fog:.7,rain:.95,snow:.95,storm:1}[kd],wv=[ms/36e5%24000*.0055,cl==null?.45:cl,A.mk,1];
 LV.ex=Math.min(1.2,.41/Math.max(.3,mu));g.viewport(0,0,c.width,c.height);g.disable(g.BLEND);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);
 const set=P=>{g.useProgram(P.P);[['C',K.C],['Fw',K.Fw],['Rt',K.Rt],['Up',K.Up],['S',A.S],['uU',K.U]].forEach(([k,x])=>g.uniform3fv(P[k],x));g.uniform4fv(P.uV,v);g.uniform4fv(P.uW,wv)};
 set(LV.e);g.uniform3fv(LV.e.Mn,A.M);g.uniform4fv(LV.e.uG,LV.G);g.uniform2f(LV.e.uY,c.height,LV.ex);g.uniform1i(LV.e.tS,0);g.uniform1i(LV.e.tC,1);g.bindBuffer(g.ARRAY_BUFFER,LV.q);let l=g.getAttribLocation(LV.e.P,'a');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);g.drawArrays(g.TRIANGLES,0,3);
 if(LV.n){set(LV.l);g.uniform2f(LV.l.uZ,c.width/D,c.height/D);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_COLOR);g.bindBuffer(g.ARRAY_BUFFER,LV.b);l=g.getAttribLocation(LV.l.P,'p');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,4,g.FLOAT,false,0,0);g.uniform3f(LV.l.uH,1,.62,-.3);g.drawArrays(g.POINTS,0,LV.n);g.uniform3f(LV.l.uH,7,.030,.34);g.drawArrays(g.POINTS,0,LV.n)}
 LV.at=ms;LV.A=A}
/* 하늘: 북극성을 시계 한가운데에. 시계에서 지구 끝까지의 실제 각도(내 위도로 정해진다)에 맞춰 크기를 정한다 */
const lvLst=ms=>{const a=(astro(ms).gm+LV.cam.lo)%360;return(a+360)%360};
function lvPole(){const K=LV.cam,r=2*Math.tan(Math.min(88,K.th)*D2R/2);let y=LV.py,x=LV.px;const d=$('#dial .trk');if(TAB==='today'&&d&&d.getClientRects().length&&!SHEET.length){const b=d.getBoundingClientRect(),t=b.top+scrollY+b.height/2,l=b.left+b.width/2;if(t>K.H*.2&&t<K.H*.66){y=t;x=l}}
 if(!y){y=K.H*.5;x=K.W/2}LV.py=y;LV.px=x;const far=Math.max(...[[0,0],[K.W,0],[0,K.H*LV.LY+30],[K.W,K.H*LV.LY+30]].map(p=>Math.hypot(p[0]-x,p[1]-y)));LV.k=Math.min(Math.max((LV.LY*K.H-y)/r,far/1.98),Math.max(480,far/1.98));
 const s=LV.s,z=4*LV.k;s.style.width=s.style.height=z.toFixed(1)+'px';s.style.left=(x-z/2).toFixed(1)+'px';s.style.top=(y-z/2).toFixed(1)+'px';lvDip()}
/* 하늘 돌리기: 5초에 한 걸음. from = 지난번부터 흐른 각도(앱을 열 때 한 번에 흘러온다) */
const lvTurn=()=>{const t='rotate('+(-lvLst(Date.now())).toFixed(3)+'deg)';LV.s.style.transform=t;if(LV.d)LV.d.style.transform=t};
/* 하늘 그림과 켜진 북두칠성(LV.d, egg.js)을 함께 돌린다 */
const lvRot=(K,o)=>{const A=[LV.s,LV.d].filter(Boolean).map(e=>e.animate(K,o));return{cancel(){A.forEach(a=>a.cancel())},set onfinish(f){A[0].onfinish=f},effect:A[0].effect}};
function lvSpin(from){const s=LV.s;if(LV.an){LV.an.cancel();LV.an=null}clearInterval(LV.R);LV.R=setInterval(()=>{if(!document.hidden&&LV.on&&!SHEET.length&&!LV.hold)lvTurn()},5000);lvTurn();if(from==null||RM||!s.animate)return;const a=lvLst(Date.now());
 LV.an=lvRot([{transform:'rotate('+-(a-from)+'deg)'},{transform:'rotate('+-a+'deg)'}],{duration:2600,easing:'cubic-bezier(.22,.7,.18,1)'});LV.an.onfinish=()=>{LV.an=null}}
/* 흐른 시간: 마지막으로 본 때부터(많아야 하루) 지금까지, 2.6초 동안 하늘이 돌고 햇빛이 지나간다. 그리는 데 오래 걸리는 기기에선 바로 지금으로 */
function lvFlow(dt){if(RM||!(dt>9e5)){lvTurn();lvDraw(Date.now());return}dt=Math.min(864e5,dt);lvSpin(dt/1000/SID*360);const t0=performance.now(),E=cbz(.22,.7,.18,1);let n=0;
 const f=()=>{if(!LV.on)return;const t=performance.now()-t0,u=Math.min(1,t/2600);if(++n===12&&t>420){lvDraw(Date.now());return}lvDraw(Date.now()-dt*(1-E(u)));if(u<1)requestAnimationFrame(f)};f()}
/* 내가 있는 곳: 시계 바늘 끝과 같은 노란 빛(지금). 열 때 한 번 물결친다 */
function lvHere(){if(RM||!LV.p||!LV.p.animate)return;const o=document.createElement('b');LV.p.replaceChildren(o);o.animate([{transform:'scale(.3)',opacity:0},{transform:'scale(.55)',opacity:.95,offset:.2},{transform:'scale(2.3)',opacity:0}],{duration:1900,delay:900,easing:'cubic-bezier(.2,.7,.2,1)',fill:'both'}).onfinish=()=>o.remove()}
const lvSeen=()=>ls.set('sys7-lvt',String(Date.now()));
/* 켜기: 자료를 다 받은 뒤 우주 그림 위에 서서히 나타난다. 지난번에도 켜져 있었으면(data-lv) 그림을 거치지 않고 검은 하늘에서 바로 */
async function lvStart(){const o=lvWant();if(!o||LV.busy)return;const key=[o.la,o.lo,innerWidth,innerHeight].join(),h=document.documentElement;if(LV.on&&LV.key===key)return;LV.busy=true;LV.key=key;
 try{if(!LV.el){const el=document.createElement('div');el.className='uv';el.innerHTML='<img class="uvs" alt="" decoding="async"><canvas class="uve"></canvas><i class="uvp"></i>';$('#bgx .wall').after(el);LV.el=el;[LV.s,LV.c,LV.p]=el.children}
  if(!lvGl())throw 0;const K=LV.cam=lvCam(o),D=LV.D=Math.min(3,Math.max(1,devicePixelRatio||1)),im=LV.s;if(!im.src)im.src='bg/sky.webp';const [R]=await Promise.all([lvLoad(o,K),im.decode?im.decode():0]);if(!lvWant()||!LV.gl){LV.busy=false;return}
  const c=LV.c,g=LV.gl;c.width=Math.round(K.W*D);c.height=Math.round((K.H-K.Y0)*D);c.style.width=K.W+'px';c.style.height=K.H-K.Y0+'px';c.style.top=K.Y0+'px';LV.G=R.G;LV.n=R.L.length/4;LV.rg=lvLimb(K);const me=lvProj(K,K.U);LV.p.style.transform='translate('+me[0].toFixed(1)+'px,'+me[1].toFixed(1)+'px)';
  g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);[R.cs,R.cc].forEach((x,i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,LV.tx[i]);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,x)});g.bindBuffer(g.ARRAY_BUFFER,LV.b);g.bufferData(g.ARRAY_BUFFER,R.L,g.STATIC_DRAW);
  lvPole();const last=+ls.get('sys7-lvt')||0,was=LV.on;LV.on=true;h.classList.add('uvn');LV.el.classList.add('on');lvDip();if(was||!last){lvSpin(null);lvDraw(Date.now())}else{lvSpin(null);lvFlow(Date.now()-last)}lvSeen();lvHere();
  setTimeout(()=>{if(LV.on)h.dataset.lv='1'},1200);clearInterval(LV.T);LV.T=setInterval(()=>{if(document.hidden||!LV.on)return;if(!SHEET.length&&!LV.hold)lvDraw(Date.now());lvSeen()},30000);ridgeSet();MTK='';SKK='';mtnSync();if(!SKFLY)skyDraw()}
 catch(e){lvStop()}LV.busy=false}
function lvStop(){stageOff();clearInterval(LV.T);clearInterval(LV.R);if(LV.an){LV.an.cancel();LV.an=null}delete document.documentElement.dataset.lv;document.documentElement.classList.remove('uvn');if(LV.el)LV.el.classList.remove('on');LV.key='';if(LV.on){LV.on=false;ls.del('sys7-lvt');ridgeSet();MTK='';SKK='';mtnSync();if(!SKFLY)skyDraw()}}
/* 화면이 다시 그려질 때마다: 켤 때 · 끌 때 · 자리가 바뀌었을 때만 움직인다 */
function lvSync(){const o=lvWant();if(!o){if(LV.on||LV.key||document.documentElement.dataset.lv)lvStop();return}if(!LV.on||LV.key!==[o.la,o.lo,innerWidth,innerHeight].join())lvStart();else if(TAB==='today'){const p=LV.py;lvPole();if(Math.abs(p-LV.py)<.5)LV.py=p}}
/* 앱으로 돌아왔을 때: 그동안 흐른 시간이 한꺼번에 흘러온다 */
document.addEventListener('visibilitychange',()=>{if(document.hidden){stageOff();return}if(!LV.on)return;const last=+ls.get('sys7-lvt')||0;lvFlow(last?Date.now()-last:0);lvSeen();lvHere()});
