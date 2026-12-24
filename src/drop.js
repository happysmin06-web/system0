/* ───── 유리 방울(10.16) ─────
   아래 막대나 고르는 칸(주 · 월 같은 것)에 손가락이 닿으면 위치 바가 투명한 유리 방울로 떠올라 손가락을 따라다닌다.
   색은 방울 안에서만 보이고(글 · 그림이 방울 경계에서 잘린다), 가장자리에서 글 · 그림이 휘고 무지갯빛이 번진다.
   빠르면 납작하게 늘어나고, 멈추면 위아래로 볼록하게 출렁인다(넓이는 그대로). 떼면 그 자리 칸에 내려앉아 다시 납작한 판이 된다.
   그래픽 칩(WebGL)이 화면 위에 겹친 투명한 판 한 장(.drop)에 그린다. 판은 하나뿐이고, 만진 막대 위로 옮겨 다닌다. 쉴 때는 그리지 않고 진짜 단추가 보인다.
   그래픽을 못 쓰는 기기 · 움직임 줄이기에선 예전 위치 바 그대로
   빠르기(11.1): 아이폰은 화면 쪽에서 매 장면 그리는 일(requestAnimationFrame)을 초당 60번으로 묶어 둔다. 그래서 방울은 따로 떨어진 일꾼(Worker)이 초당 120번 그린다.
   일꾼이 판에 그린 그림은 화면 쪽을 거치지 않고 바로 화면에 올라간다. 화면 쪽은 손가락 자리만 건네고, 같은 셈을 나란히 해서 '어느 칸에 있는지'만 안다. 일꾼을 못 쓰면 화면 쪽이 그린다 */
const DR={ok:false,on:false,MX:26,MY:32};
const DROP_VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const DROP_FS=`precision highp float;
uniform vec2 uR,uC,uH;uniform float uD,uL,uK,uS,uF,uE;uniform vec2 uP,uM;uniform vec4 uG;uniform vec4 uB;uniform vec3 uA,uN;uniform sampler2D uT;
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}
float ln(float d,float w){return exp(-d*d/(w*w));}
void main(){
 vec2 p=vec2(gl_FragCoord.x,uR.y*uD-gl_FragCoord.y)/uD,q=p-uC;
 float r=uK,d=box(q,uH,r),M=clamp(.5-d*uD,0.,1.),L=clamp(uL,0.,1.);
 vec2 n=normalize(vec2(box(q+vec2(.5,0.),uH,r)-box(q-vec2(.5,0.),uH,r),box(q+vec2(0.,.5),uH,r)-box(q-vec2(0.,.5),uH,r))+1e-5);
 vec4 o=vec4(0.);
 /* 방울 밖: 방울 그림자 · 그림 그늘 · 보통 색 그림(막대 테두리는 진짜 막대 것) */
 if(M<1.){
  vec4 t=texture2D(uT,p/uR);
  float sh=L*uG.z*exp(-pow(max(box(q-vec2(0.,4.),uH,r),0.)/8.,2.))*(1.-M);
  o=vec4(vec3(.02,.01,.08)*sh,sh);
  float g=t.b;o=o*(1.-g)+vec4(vec3(20.,16.,56.)/255.*g,g);
  o=o*(1.-t.r)+vec4(uN*t.r,t.r);
  o*=1.-M;
 }
 /* 방울 안 */
 if(M>0.){
  float w=uE,t=clamp(1.+d/w,0.,1.),k=(1.-sqrt(max(0.,1.-t*t)))*w*1.07*L;
  vec2 m=uC+q/(1.+.13*L);
  vec2 sr=m-n*k*.92,sg=m-n*k,sb=m-n*k*1.10;
  vec3 c=vec3(texture2D(uT,sr/uR).g,texture2D(uT,sg/uR).g,texture2D(uT,sb/uR).g);
  /* 뒤에 비치는 막대는 글 · 그림과 반대로, 가장자리에서 바깥쪽이 눌려 들어와 보인다(막대 끝이 안쪽으로 당겨진다) */
  vec2 z=p-uB.xy,kb=n*k*.95;vec3 bo=vec3(box(z+kb*.86,uB.zw,uB.w),box(z+kb,uB.zw,uB.w),box(z+kb*1.16,uB.zw,uB.w));
  /* 판(쉴 때)은 옅은 흰빛, 떠오르면 맑아진다 */
  float f=mix(uG.x,uG.y,L)*uF;vec4 i=vec4(vec3(f),f);
  /* 막대 위아래로 나온 부분: 짙은 유리 + 휜 막대 테두리(색마다 조금씩 어긋나 무지갯빛) */
  float cap=smoothstep(-.4,.6,bo.g)*L*uP.x;cap=max(cap,ln(box(z,uB.zw,uB.w)+.35,1.15)*min(1.,L*1.6)*uP.y);i=i*(1.-cap)+vec4(vec3(.012,.010,.035)*cap,cap);
  vec3 bl=vec3(ln(bo.r,.7),ln(bo.g,.7),ln(bo.b,.7))*.44*L;i.rgb+=bl;i.a=max(i.a,max(bl.r,max(bl.g,bl.b)));
  /* 그림: 방울 안에서만 색이 든다. 빨강 · 초록 · 파랑이 저마다 조금 다르게 휜다 */
  float ca=max(c.r,max(c.g,c.b));i=i*(1.-ca)+vec4(uA*c,ca);
  /* 가장자리 무지개(위아래가 짙다) */
  vec3 sp=.5+.5*cos(6.2832*(vec3(0.,.33,.67)+t*2.2+q.x*.006));float se=pow(t,6.)*pow(abs(n.y),3.)*.20*L;i.rgb+=sp*se;i.a=max(i.a,se);
  /* 어질어질(11.3): 마구 흔들면 비눗방울처럼 온몸에 무지개가 흐른다. uM = 세기 · 때 */
  if(uM.x>.003){float ph=q.y*.030+q.x*.012+.42*sin(q.x*.055+uM.y*2.7)+.34*sin(q.y*.10-uM.y*3.4+q.x*.028);vec3 ir=.64+.36*cos(6.2832*(vec3(0.,.33,.67)+ph*.62+t*.8));float ia=uM.x*(.15+.50*pow(t,1.8));i.rgb=i.rgb*(1.-ia*.2)+ir*ia*(1.-.4*ca);i.a=max(i.a,ia*.96);}
  /* 빛나는 테두리: 왼쪽 위 · 오른쪽 아래가 밝다. 맨 끝은 가는 어두운 선 */
  float lt=max(0.,dot(n,vec2(-.50,-.866))),rb=max(0.,dot(n,vec2(.50,.866))),lt0=max(0.,dot(n,vec2(-.707))),rb0=max(0.,dot(n,vec2(.707)));
  float rim=ln(d+.95,.42)*(.05+.62*lt*lt+.40*rb*rb)*L+ln(d+2.6,2.4)*(.01+.12*lt*lt*lt+.07*rb*rb*rb)*L;
  float flt=ln(d+.52,.50)*(.10+.62*pow(lt0,1.5)+.30*pow(rb0,1.5))*(1.-L)*uG.w;rim+=flt;
  i.rgb+=vec3(rim);i.a=max(i.a,rim);
  float dk=ln(d+.2,.5)*.38*L;i=i*(1.-dk)+vec4(vec3(.03,.02,.10)*dk,dk);
  o+=i*M;
 }
 gl_FragColor=min(o,vec4(1.))*uS;gl_FragColor.rgb=min(gl_FragColor.rgb,vec3(gl_FragColor.a));
}`;
/* 그래픽 칩에 그림 그리는 법을 올린다(화면 쪽 · 일꾼이 같은 것을 쓴다) */
function dropGL(c){const g=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false});if(!g)return false;
 const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(x));return x};
 const P=g.createProgram();g.attachShader(P,sh(g.VERTEX_SHADER,DROP_VS));g.attachShader(P,sh(g.FRAGMENT_SHADER,DROP_FS));g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))throw new Error('link');g.useProgram(P);
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const l=g.getAttribLocation(P,'a');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
 DR.u={};['uR','uC','uH','uD','uL','uK','uS','uF','uE','uP','uM','uG','uB','uA','uN','uT'].forEach(k=>DR.u[k]=g.getUniformLocation(P,k));
 g.bindTexture(g.TEXTURE_2D,g.createTexture());[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]].forEach(([k,v])=>g.texParameteri(g.TEXTURE_2D,k,v));
 g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);DR.c=c;DR.gl=g;return true}
/* 일꾼이 하는 일: 손가락 자리를 받아 용수철을 풀고 초당 120번 그린다. 달라진 게 없으면 그리지 않는다 */
function dropWork(){const D=DR,IV=1000/120;let nx=0,sig='',N=0;
 const draw=()=>{const k=[D.x.toFixed(2),D.L.toFixed(3),D.q.toFixed(3),D.f0,D.m>.003?performance.now():0].join();if(k!==sig){sig=k;N++;dropDraw(1)}};
 const tick=()=>{if(!D.on)return;const n=performance.now();let dt=Math.min(.05,(n-D.last)/1000);D.last=n;dropTouch(n,dt);while(dt>0){const h=Math.min(dt,1/240);dropStep(h);dt-=h}D.S=dropS();draw();nx=Math.max(nx+IV,n+1);setTimeout(tick,nx-n)};
 onmessage=e=>{const m=e.data,n=performance.now();
  if(m.k==='init'){let ok=false;try{ok=dropGL(m.c)}catch(x){}if(ok)m.c.addEventListener('webglcontextlost',()=>postMessage('lost'));postMessage(ok?'ok':'no');return}
  if(m.k==='bind'){D.c.width=m.pw;D.c.height=m.ph;Object.assign(D,m.s);const g=D.gl;g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,m.bmp);if(m.bmp.close)m.bmp.close();sig='';return}
  if(m.k==='grab'){const was=D.on;Object.assign(D,m.s,{t0:n,ft:n,on:true});if(!was){D.last=n;nx=n;sig=''}D.S=dropS();D.tx=dropAt(D.fx);draw();postMessage(m.id);if(!was)setTimeout(tick,IV);return}
  if(m.k==='move'){D.fx=m.fx;D.vt=m.vt;D.ft=n;return}
  if(m.k==='land'){D.touch=false;D.vt=0;D.tx=m.tx;D.mz=0;return}
  if(m.k==='solid'){D.f0=0;return}
  if(m.k==='dizzy'){D.mz=1;return}
  if(m.k==='stat'){postMessage({n:N});N=0;return}
  if(m.k==='lose'){const x=D.gl.getExtension('WEBGL_lose_context');if(x)x.loseContext();return}
  if(m.k==='end'){D.on=false;D.x=m.x;D.L=D.q=D.m=D.mz=0;D.f0=1;D.S=1;sig='';if(!m.cut)draw();return}
  if(m.k==='clear'&&!D.on){sig='';dropDraw(0)}}}
const dropMk=()=>{const c=document.createElement('canvas');c.className='drop';c.setAttribute('aria-hidden','true');document.body.appendChild(c);return c};
/* 그래픽 준비: 앱이 켜진 뒤 한가할 때 한 번. 일꾼 → 화면 쪽 → (둘 다 안 되면) 예전 위치 바 */
function dropInit(){if(DR.gl||DR.wk||RM)return DR.ok;if(DR.wait)return DR.wait;
 if(!DR.now&&window.Worker&&window.OffscreenCanvas&&HTMLCanvasElement.prototype.transferControlToOffscreen)return DR.wait=new Promise(res=>{let c,w,t;const fin=ok=>{clearTimeout(t);DR.wait=null;if(ok){DR.c=c;DR.wk=w;DR.ok=true;c.style.display='block';dropHide();dropWarm()}else{DR.now=1;if(w)w.terminate();if(c)c.remove();dropInit()}res(DR.ok)};
  try{c=dropMk();const src='const DR={ok:false,on:false,MX:'+DR.MX+',MY:'+DR.MY+'},DROP_VS='+JSON.stringify(DROP_VS)+',DROP_FS='+JSON.stringify(DROP_FS)+',dropC='+dropC+',dropS='+dropS+';'+[dropGL,dropStep,dropSize,dropDraw,dropAt,dropTouch,dropWork].join('\n')+'\ndropWork()',u=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));
   w=new Worker(u);w.onerror=()=>{if(DR.wait)fin(false)};w.onmessage=e=>{const m=e.data;if(m==='ok')fin(true);else if(m==='no')fin(false);else if(m==='lost'){dropOff();DR.ok=false;w.terminate();c.remove();DR.wk=null;DR.key='';DR.now=1;setTimeout(dropInit,400)}else if(m===DR.id)DR.rdy=true;else if(m&&m.n!=null&&DR.stat)DR.stat(m.n)};
   const o=c.transferControlToOffscreen();w.postMessage({k:'init',c:o},[o]);t=setTimeout(()=>{if(DR.wait)fin(false)},2500)}catch(e){fin(false)}});
 let c;try{c=dropMk();if(!dropGL(c)){c.remove();return false}
  c.addEventListener('webglcontextlost',e=>{e.preventDefault();DR.ok=false;dropOff()});
  c.addEventListener('webglcontextrestored',()=>{c.remove();DR.gl=null;DR.key='';dropInit()});
  DR.ok=true;dropWarm();return true}catch(e){if(c)c.remove();DR.gl=null;DR.ok=false;return false}}
/* 첫 누름이 늦지 않게 아래 막대 그림을 미리 한 장 */
function dropWarm(){const s=lensBox($('#nav .in'));if(s&&s.l&&$('#nav').offsetWidth){dropBind(dropHost(s));if(!DR.wk){DR.x=dropC(s.i);DR.L=DR.q=0;dropDraw(1);dropDraw(0)}}}
const dropHide=()=>{if(DR.wk)DR.c.style.transform='translate(-9999px,0)';else DR.c.style.display='none'};
/* 막대 하나의 생김새: 크기 · 안쪽 여백(p) · 칸 수 · 칸 너비 · 모서리 */
function dropHost(s){const el=s.nav?$('#nav'):s.box,cs=getComputedStyle(el),p=s.nav?5:parseFloat(cs.paddingLeft)||0,W=el.offsetWidth,H=el.offsetHeight,n=s.B.length,cw=(W-2*p)/n,h0=(H-2*p)/2,rad=(e,m)=>Math.min(m,parseFloat(getComputedStyle(e).borderTopLeftRadius)||0);
 return{el,nav:s.nav,k:s.nav?'nav':segKey(s.box),B:s.B,l:s.l,p,W,H,n,cw,h0,r:rad(el,H/2),lr:rad(s.l,h0),u:Math.max(.6,Math.min(1.7,cw/106)),kq:Math.max(.5,Math.min(1,110/cw))}}
/* 막대에 맞춰 판 크기를 잡고, 글 · 그림이 바뀌었을 때만 새로 찍는다 */
function dropBind(H){const D=Math.min(3,Math.max(1,devicePixelRatio||1)),w=H.W+2*DR.MX,h=H.H+2*DR.MY,on=H.B.find(b=>b.classList.contains('on'))||H.B[0],off=H.B.find(b=>!b.classList.contains('on'))||H.B[0],a=getComputedStyle(on),b=getComputedStyle(off);if(!H.W||!H.H)return false;
 const key=[H.k,H.W,H.H,D,document.documentElement.dataset.bg,H.B.map(x=>x.textContent+x.className.replace(/\b(on|hl)\b/g,'').trim()).join('/'),a.color,b.color,a.font,b.font].join('|');DR.H=H;if(key===DR.key)return true;
 const px=[Math.round(w*D),Math.round(h*D)];if(!DR.wk&&(DR.c.width!==px[0]||DR.c.height!==px[1])){DR.c.width=px[0];DR.c.height=px[1]}DR.c.style.width=w+'px';DR.c.style.height=h+'px';
 const rgb=s=>{const v=s.match(/[\d.]+/g)||[1,1,1];return{c:v.slice(0,3).map(x=>x/255),a:v[3]==null?1:+v[3]}},A=rgb(a.color),N=rgb(b.color);DR.w=w;DR.h=h;DR.D=D;DR.A=A.c;DR.N=N.c;DR.lt=document.documentElement.dataset.theme==='light';const t=dropTex(H,a,b,N.a);
 if(DR.wk)DR.wk.postMessage({k:'bind',pw:px[0],ph:px[1],bmp:t,s:{w,h,D,A:DR.A,N:DR.N,lt:DR.lt,H:dropPlain(H)}},[t]);else{const g=DR.gl;g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,t)}DR.key=key;return true}
/* 일꾼에게 건널 수 있는 것(숫자)만 */
const dropPlain=H=>({nav:!!H.nav,p:H.p,W:H.W,H:H.H,n:H.n,cw:H.cw,h0:H.h0,r:H.r,lr:H.lr,u:H.u,kq:H.kq});
/* 막대의 글 · 그림을 있는 그대로 한 장에 옮긴다: 빨강 = 보통, 초록 = 고른 것(굵은 글씨 · 굵은 선), 파랑 = 그늘 */
function dropTex(H,csA,csN,na){const R=H.el.getBoundingClientRect(),X=DR.D*4/3,cw=Math.round(DR.w*X),ch=Math.round(DR.h*X),cv=DR.wk?new OffscreenCanvas(cw,ch):Object.assign(document.createElement('canvas'),{width:cw,height:ch});const x=cv.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,cv.width,cv.height);x.globalCompositeOperation='lighter';
 const at=r=>[r.left-R.left+DR.MX,r.top-R.top+DR.MY],font=c=>c.fontWeight+' '+c.fontSize+' '+c.fontFamily;
 /* 글자 사이: 화면과 똑같이(글자 사이를 못 바꾸는 기기에선 한 글자씩 놓는다) */
 const put=(s,cx,by,ls)=>{const n=[...s].length,w=x.measureText(s).width+ls*n;let px=cx-w/2;if(!ls){x.fillText(s,px,by);return}let acc='';for(const ch of s){x.fillText(ch,px+x.measureText(acc).width+ls*[...acc].length,by);acc+=ch}};
 const paint=(ch,cs,sw,shadow)=>H.B.forEach(b=>{const o=parseFloat(getComputedStyle(b).opacity);const v=Math.round(255*(ch==='r'?na:1)*(isNaN(o)?1:o)),col=shadow?'#000':ch==='r'?'rgb('+v+',0,0)':'rgb(0,'+v+',0)';
  const sv=b.querySelector('svg');if(sv){const r=sv.getBoundingClientRect(),[ox,oy]=at(r),k=r.width/24;
   x.save();x.setTransform(X*k,0,0,X*k,ox*X,oy*X);x.strokeStyle=col;x.lineCap='round';x.lineJoin='round';x.lineWidth=sw;if(shadow){x.shadowColor='rgba(0,0,255,.5)';x.shadowBlur=3*X}
   sv.querySelectorAll('path,circle,rect').forEach(e=>{const a=n=>+e.getAttribute(n)||0,p=new Path2D(e.tagName==='path'?e.getAttribute('d'):undefined);if(e.tagName==='circle')p.arc(a('cx'),a('cy'),a('r'),0,7);if(e.tagName==='rect'){const X0=a('x'),Y0=a('y'),w0=a('width'),h0=a('height'),q=a('rx');p.moveTo(X0+q,Y0);p.arcTo(X0+w0,Y0,X0+w0,Y0+h0,q);p.arcTo(X0+w0,Y0+h0,X0,Y0+h0,q);p.arcTo(X0,Y0+h0,X0,Y0,q);p.arcTo(X0,Y0,X0+w0,Y0,q);p.closePath()}x.stroke(p)});x.restore()}
  const tn=[...b.childNodes].find(n=>n.nodeType===3&&n.nodeValue.trim());if(!tn)return;const g=document.createRange();g.selectNodeContents(tn);const tr=g.getBoundingClientRect(),[tx,ty]=at(tr),fs=parseFloat(cs.fontSize),ls=parseFloat(cs.letterSpacing)||0;
  x.save();x.setTransform(X,0,0,X,0,0);x.font=font(cs);x.fillStyle=col;x.textBaseline='alphabetic';x.textAlign='left';const s=tn.nodeValue.trim(),m=x.measureText(s),asc=m.fontBoundingBoxAscent||fs*.93,ds=m.fontBoundingBoxDescent||fs*.24,by=ty+(tr.height-(asc+ds))/2+asc,cx=tx+tr.width/2;
  if(shadow){x.shadowColor='rgba(0,0,255,.55)';x.shadowBlur=6*X;put(s,cx,by,ls);x.shadowColor='rgba(0,0,255,.5)';x.shadowBlur=2*X;x.shadowOffsetY=X}
  put(s,cx,by,ls);x.restore()});
 if(H.nav)paint('b',csN,1.6,true);paint('r',csN,1.6);paint('g',csA,1.9);
 return DR.wk?cv.transferToImageBitmap():cv}
/* 한 장 그리기. s = 0이면 지운다 */
function dropDraw(s){const g=DR.gl,u=DR.u,H=DR.H;if(!g||!H)return;g.viewport(0,0,DR.c.width,DR.c.height);if(!s){g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);return}
 const L=DR.L,l=Math.max(0,Math.min(1,L)),[hw,hh]=dropSize(),cap=Math.min(hw,hh)*(1-.05*l*Math.max(0,Math.min(1,(hh/hw-.55)*2.4)));
 g.uniform2f(u.uR,DR.w,DR.h);g.uniform2f(u.uC,DR.x+DR.MX,H.H/2+DR.MY);g.uniform2f(u.uH,hw,hh);g.uniform1f(u.uD,DR.D);g.uniform1f(u.uL,L);g.uniform1f(u.uE,Math.max(9,Math.min(14,hh*.4)));
 g.uniform1f(u.uK,Math.min(hw,hh,H.lr+(cap-H.lr)*l));g.uniform1f(u.uS,s);g.uniform1f(u.uF,DR.f0?0:1);g.uniform2f(u.uM,DR.m||0,performance.now()/1000%600);const lt=DR.lt;g.uniform2f(u.uP,lt?.26:.80,lt?.30:1);g.uniform4f(u.uG,lt?.62:.12,lt?.20:.035,lt?.13:.24,lt?1.3:1);
 g.uniform4f(u.uB,DR.w/2,DR.h/2,H.W/2,H.H/2);g.uniform3fv(u.uA,DR.A);g.uniform3fv(u.uN,DR.N);g.uniform1i(u.uT,0);g.drawArrays(g.TRIANGLES,0,3)}
/* 방울의 반쪽 크기: 쉴 때 = 한 칸. 떠오르면 막대보다 크게, 출렁임(q)은 넓이를 지키며 가로세로만 바꾼다 */
function dropSize(){const H=DR.H,L=DR.L,e=Math.exp(DR.q*.5*H.kq);return[(H.cw/2+1.6*L)*e,(H.h0+Math.min(8.6,H.h0*.38)*L)/e]}
/* 판을 막대 위에: 막대가 부풀면 같은 가운데에서 함께 부푼다. 자리는 화면 점에 맞춰 흐려지지 않게.
   손가락이 닿아 있는 동안엔 막대가 움직이지 않으므로 처음 잰 가운데를 그대로 쓴다(매번 재면 화면 배치를 다시 셈하느라 늦어진다) */
function dropMeas(){const r=DR.H.el.getBoundingClientRect();if(!r.width)return false;DR.cx0=r.left+r.width/2;DR.cy0=r.top+r.height/2;return true}
function dropPlace(){const D=DR.D,f=v=>Math.round(v*D)/D;if(!DR.touch&&!dropMeas())return false;
 const t='translate('+f(DR.cx0-DR.w/2)+'px,'+f(DR.cy0-DR.h/2)+'px) scale('+DR.S.toFixed(4)+')';if(t!==DR.pt){DR.pt=t;DR.c.style.transform=t}return true}
/* ── 움직임 ── 용수철 셋: 자리(x) · 떠오름(L) · 출렁임(q). 빠르면 q가 커져 납작하게, 급히 멈추면 작아져 볼록하게 */
const dropC=i=>DR.H.p+DR.H.cw*(i+.5);
/* 막대가 부푼 정도 */
const dropS=()=>1+(DR.H.nav?.026:.018)*Math.max(0,Math.min(1.2,DR.L));
/* 손가락 자리 → 막대 안 자리. 양 끝에선 조금 더 가다 멎는다 */
function dropAt(cx){const x=(cx-DR.cx0)/(DR.S||1)+DR.H.W/2,a=dropC(0),b=dropC(DR.H.n-1),e=o=>9*(1-Math.exp(-o/36));return x<a?a-e(a-x):x>b?b+e(x-b):x}
/* 손가락이 멎었으면 앞서가던 빠르기를 거두고, 막대가 부풀며 조금씩 바뀌는 손가락 밑 자리를 다시 셈한다 */
function dropTouch(n,dt){if(n-DR.ft>45)DR.vt*=Math.exp(-30*dt);if(DR.touch)DR.tx=dropAt(DR.fx)}
function dropStep(h){const D=DR,U=D.H.u,t=(performance.now()-D.t0)/1000,k=Math.max(0,Math.min(1,t/.3)),w=D.touch?20+24*k*k*(3-2*k):17,z=D.touch?1:.84,ff=D.touch?D.vt*.75*k:0,v0=Math.abs(D.v);
 D.v+=(w*w*(D.tx-D.x)-2*z*w*(D.v-ff))*h;D.x+=D.v*h;
 const up=D.touch||Math.abs(D.tx-D.x)>D.H.cw*.3?1:0,wl=up?23:19;D.vL+=(wl*wl*(up-D.L)-2*(up?.72:.8)*wl*D.vL)*h;D.L+=D.vL*h;
 D.m=(D.m||0)+((D.mz?1:0)-(D.m||0))*Math.min(1,h*(D.mz?7:9));
 const v1=Math.abs(D.v),dec=Math.max(0,(v0-v1)/h);D.da+=(dec-D.da)*Math.min(1,h*40);
 const qt=Math.max(0,Math.min(1,D.L))*(.38*Math.min(1,v1/(1200*U))-.40*Math.min(1,D.da/(6500*U)))+D.m*.30*Math.sin(t*19),wq=15,zq=D.touch?.34:.5;D.vq+=(wq*wq*(qt-D.q)-2*zq*wq*D.vq)*h;D.q+=D.vq*h}
/* 손가락이 닿음: 진짜 위치 바가 있던 자리에서 떠오른다. 같은 막대에서 내려앉는 중이었으면 그대로 이어서 */
function dropGrab(s,cx){const el=s.nav?$('#nav'):s.box,D=DR;if(D.on&&D.H.el!==el)dropOff();
 if(!D.on){const m=new DOMMatrix(getComputedStyle(s.l).transform);if(!dropBind(dropHost(s)))return false;Object.assign(D,{x:dropC(0)+m.e,v:0,L:0,vL:0,q:0,vq:0,da:0,S:1,f0:2,pt:'',last:performance.now(),m:0,mz:0,sx:cx,sg:0,sn:0,st:0})}
 D.touch=true;D.vt=0;D.t0=performance.now();D.fx=cx;D.ft=D.t0;dropMeas();D.tx=dropAt(cx);const nw=!D.on;D.on=true;
 if(D.wk){if(nw){D.rdy=false;D.id=(D.id||0)+1;D.ht=D.t0}D.wk.postMessage({k:'grab',id:D.id,s:Object.assign({H:dropPlain(D.H),touch:true,fx:cx,vt:0,cx0:D.cx0,lt:D.lt},nw?{x:D.x,v:0,L:0,vL:0,q:0,vq:0,da:0,f0:2,m:0,mz:0}:{})})}
 if(nw){clearTimeout(D.ct);D.c.style.display='block';dropPlace();if(!D.wk)dropDraw(1);dropFast(true);requestAnimationFrame(dropLoop)}return true}
/* 마구 흔듦: 0.42초 안에 방향을 바꾸기를 여섯 번 이어 하면 방울이 어지러워한다(숨은 별) */
function dropShake(cx){const D=DR,dx=cx-D.sx;if(Math.abs(dx)<16)return;const g=dx>0?1:-1,n=performance.now();D.sx=cx;if(g===D.sg)return;D.sn=n-D.st<420?D.sn+1:0;D.sg=g;D.st=n;if(D.sn>=6&&!D.mz){D.mz=1;if(D.wk)D.wk.postMessage({k:'dizzy'});haptic()}}
function dropMove(cx,at){dropShake(cx);const p=performance.now(),n=at&&Math.abs(p-at)<60?at:p,dt=Math.max(4,n-DR.ft);DR.vt+=((cx-DR.fx)/dt*1000-DR.vt)*.5;DR.fx=cx;DR.ft=n;DR.tx=dropAt(cx);if(DR.wk)DR.wk.postMessage({k:'move',fx:cx,vt:DR.vt})}
/* 화면을 초당 120번 비추는 기기(아이폰 17 · 프로)는 합성기 움직임이 하나라도 돌 때만 120으로 올라간다 → 방울이 떠 있는 동안만 안 보이는 점 하나를 움직인다 */
let DHZ=null;function dropFast(on){if(DHZ){DHZ.cancel();DHZ=null}if(!on||!DR.wk)return;let e=$('#hz');if(!e){e=document.createElement('i');e.id='hz';e.setAttribute('aria-hidden','true');document.body.appendChild(e)}if(e.animate)DHZ=e.animate([{transform:'translateX(0)'},{transform:'translateX(2px)'}],{duration:900,iterations:Infinity,direction:'alternate'})}
/* 뗌: i번째 칸에 내려앉는다 */
function dropLand(i){if(DR.mz){DR.mz=0;setTimeout(()=>egg(6),420)}DR.touch=false;DR.vt=0;DR.tx=dropC(i);if(DR.wk)DR.wk.postMessage({k:'land',tx:DR.tx})}
/* 진짜 단추로 돌려준다. 방울이 사라진 자리에 진짜 위치 바가 와 있게(움직임 없이) */
function dropOff(fin){if(!DR.on)return;DR.on=false;DR.touch=false;dropFast(false);if(DR.wk)DR.wk.postMessage({k:'end',x:DR.x,cut:!fin});const H=DR.H,l=H.l;H.el.style.transform='';if(l){l.style.transition='none';void l.offsetWidth}H.el.classList.remove('drp');requestAnimationFrame(()=>{if(l)l.style.transition=''});
 requestAnimationFrame(()=>requestAnimationFrame(()=>{if(DR.on)return;if(DR.wk){DR.wk.postMessage({k:'clear'});DR.ct=setTimeout(()=>{if(!DR.on)dropHide()},50)}else if(DR.gl){dropDraw(0);dropHide()}}))}
/* 고르는 순간 화면이 새로 그려져 막대가 새것으로 바뀌면, 같은 막대를 찾아 이어서 내려앉는다. 없어졌으면 방울도 거둔다 */
function dropRebind(){const H=DR.H;if(!DR.on||H.el.isConnected)return;const el=$$('.seg').find(g=>g.offsetWidth===H.W&&segKey(g)===H.k&&g.querySelectorAll(':scope>button').length===H.n);if(!el){dropOff();return}
 el.classList.add('drp');segSync();H.el=el;H.B=[...el.querySelectorAll(':scope>button')];H.l=el.querySelector(':scope>.slens');dropMeas()}
function dropLoop(){if(!DR.on)return;const D=DR,n=performance.now();let dt=Math.min(.05,(n-D.last)/1000);D.last=n;dropTouch(n,dt);
 while(dt>0){const h=Math.min(dt,1/240);dropStep(h);dt-=h}
 const S=dropS();if(S!==D.S){D.S=S;D.H.el.style.transform='scale('+S.toFixed(4)+')'}if(!dropPlace()){dropOff();return}
 if(!D.touch&&Math.abs(D.tx-D.x)<.25&&Math.abs(D.v)<5&&Math.abs(D.L)<.012&&Math.abs(D.vL)<.2&&Math.abs(D.q)<.012&&Math.abs(D.vq)<.2){
  /* 다 내려앉음: 진짜 단추를 먼저 보이고, 두 프레임 뒤 그림을 지운다(깜빡임 없이) */
  D.x=D.tx;D.L=0;D.q=0;D.f0=1;D.S=1;dropPlace();if(!D.wk)dropDraw(1);dropOff(true);return}
 /* 일꾼이 첫 장을 그렸다고 알려 온 뒤에 진짜 단추를 감춘다. 0.3초 넘게 답이 없으면 이번은 예전 위치 바로, 다음부터는 화면 쪽이 그린다 */
 if(D.f0&&(!D.wk||D.rdy)){if(!--D.f0){D.H.el.classList.add('drp');if(D.wk)D.wk.postMessage({k:'solid'})}}
 else if(D.f0&&n-D.ht>300){dropOff();D.wk.terminate();D.wk=null;D.c.remove();D.now=1;D.ok=false;D.key='';setTimeout(dropInit,300);if(LG&&LG.on){LG.dr=false;LG.off=0;LG.sx=LG.sy=1;LG.D=0;LG.l.classList.add('drag');lgLoop(LG)}return}
 if(D.H.nav)petOver(D.cx0+(D.x-D.H.W/2)*D.S,D.v,D.L,dropSize()[0]);
 if(!D.wk)dropDraw(1);if(LG&&LG.nav&&D.touch)lgRest(LG,n);requestAnimationFrame(dropLoop)}
