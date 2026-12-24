/* ───── 젤리 유리(11.1) ─────
   앱의 모든 '선'은 같은 재료다: 빈 유리관(아직 안 정해진 시간 · 아직 안 채운 막대)과 그 안을 채운 색 젤리(정해 둔 것 · 해낸 것), 그리고 유리구슬(점 하나).
   빛은 늘 왼쪽 위에서 온다. 그래서 어느 선이든 왼쪽 위에 흰 반짝임이, 오른쪽 아래에 속에서 번져 나온 밝은 색이 맺힌다.
   같은 길을 굵기와 자리만 조금씩 바꿔 겹쳐 그린 것이라(번짐 → 그림자 → 몸 → 속빛 세 겹 → 반짝임 두 겹 → 겉선) 흐림 계산이 없고, 한 번 그리면 그만이다 */
const jN=v=>(+v).toFixed(2);
/* P = 길, w = 굵기, c = 색. o: k 무리에 붙일 이름 · op 옅기 · m 본선의 이름과 속성 · D 겉선(테두리) */
function jLine(P,w,c,o){o=o||{};const S=(k,m,dx,dy,x)=>'<path '+(x||'class="j'+k+'"')+' d="'+P+'" stroke-width="'+jN(m)+'"'+(dx||dy?' transform="translate('+jN(dx)+' '+jN(dy)+')"':'')+'/>';
 return '<g class="jl'+(o.k?' '+o.k:'')+'" style="--j:'+c+(o.st?';'+o.st:'')+'"'+(o.op!=null?' opacity="'+o.op+'"':'')+'>'+S('h',w+8)+S('h',w+4)+S('s',w+1.4,0,w*.16)+S('b',w,0,0,o.m)+S('c',w*.70,w*.06,w*.08)+S('d',w*.44,w*.12,w*.15)+S('e',w*.20,w*.17,w*.21)+S('w',w*.36,-w*.14,-w*.18)+S('v',Math.max(.8,w*.13),-w*.20,-w*.26)+(o.D?'<path class="jr" d="'+o.D+'"/>':'')+'</g>'}
/* 유리구슬 */
function jBall(x,y,r,c,o){o=o||{};const C=(k,m,dx,dy,a)=>'<circle '+(a||'class="j'+k+'"')+' cx="'+jN(x+dx)+'" cy="'+jN(y+dy)+'" r="'+jN(m)+'"/>';
 return '<g class="jo'+(o.k?' '+o.k:'')+'" style="--j:'+c+(o.st?';'+o.st:'')+'"'+(o.op!=null?' opacity="'+o.op+'"':'')+'>'+C('h',r+6.4,0,0)+C('h',r+4,0,0)+C('h',r+2,0,0)+C('s',r+.7,0,r*.22)+C('b',r,0,0,o.m)+C('d',r*.58,r*.24,r*.30)+C('e',r*.30,r*.34,r*.42)+'<circle class="jr" cx="'+jN(x)+'" cy="'+jN(y)+'" r="'+jN(r-.35)+'"/><ellipse class="jv" cx="'+jN(x-r*.34)+'" cy="'+jN(y-r*.42)+'" rx="'+jN(r*.34)+'" ry="'+jN(r*.20)+'" transform="rotate(-38 '+jN(x-r*.34)+' '+jN(y-r*.42)+')"/></g>'}
/* 세운 막대: 바닥은 평평하고 위만 둥글다 */
function jBar(x,y,w,h,c,o){o=o||{};const r=Math.min(o.r==null?4:o.r,w/2,h),b=(X,Y,W,H,R)=>'M'+jN(X)+' '+jN(Y+H)+'V'+jN(Y+R)+'Q'+jN(X)+' '+jN(Y)+' '+jN(X+R)+' '+jN(Y)+'H'+jN(X+W-R)+'Q'+jN(X+W)+' '+jN(Y)+' '+jN(X+W)+' '+jN(Y+R)+'V'+jN(Y+H)+'Z',m=Math.min(1.4,w*.12),i=h>5?1:0;
 return '<g class="jb2'+(o.k?' '+o.k:'')+'" style="--j:'+c+'"'+(o.op!=null?' opacity="'+o.op+'"':'')+'><path class="jb" d="'+b(x,y,w,h,r)+'"/>'+(i?'<path class="jg" d="'+b(x,y,w,h,r)+'"/><path class="je" d="'+b(x+w*.56,y+w*.3,w*.30,Math.max(0,h-w*.3),Math.min(r,w*.15))+'"/><path class="jv" d="M'+jN(x+m+.7)+' '+jN(y+h-1.5)+'V'+jN(y+r+.6)+'"/>':'')+'<path class="jr" d="'+b(x+.35,y+.35,w-.7,Math.max(.1,h-.35),Math.max(0,r-.35))+'"/></g>'}
/* 둥근 길(0도 = 12시, 시계 방향)과 그 관의 겉선: 바깥 호 → 끝마개 → 안쪽 호 → 첫마개 */
const jPt=(cx,cy,r,a)=>[cx+r*Math.sin(a*Math.PI/180),cy-r*Math.cos(a*Math.PI/180)];
function jArc(cx,cy,R,a,b){const p=jPt(cx,cy,R,a),q=jPt(cx,cy,R,b);return 'M'+jN(p[0])+' '+jN(p[1])+'A'+R+' '+R+' 0 '+(b-a>180?1:0)+' 1 '+jN(q[0])+' '+jN(q[1])}
function jTube(cx,cy,R,a,b,w){const o=R+w/2,i=R-w/2,h=jN(w/2),L=b-a>180?1:0,s=(r,t)=>{const p=jPt(cx,cy,r,t);return jN(p[0])+' '+jN(p[1])};return 'M'+s(o,a)+'A'+o+' '+o+' 0 '+L+' 1 '+s(o,b)+'A'+h+' '+h+' 0 0 1 '+s(i,b)+'A'+i+' '+i+' 0 '+L+' 0 '+s(i,a)+'A'+h+' '+h+' 0 0 1 '+s(o,a)+'Z'}
/* 휜 선(M x y C …)의 겉선: 길을 따라 양옆으로 반 굵기만큼 비껴 잇는다 */
function jSide(d,w){const v=(d.match(/-?[\d.]+/g)||[]).map(Number);if(v.length!==8)return '';const h=w/2,A=[],B=[],N=26;
 for(let i=0;i<=N;i++){const t=i/N,u=1-t,x=u*u*u*v[0]+3*u*u*t*v[2]+3*u*t*t*v[4]+t*t*t*v[6],y=u*u*u*v[1]+3*u*u*t*v[3]+3*u*t*t*v[5]+t*t*t*v[7];let dx=3*u*u*(v[2]-v[0])+6*u*t*(v[4]-v[2])+3*t*t*(v[6]-v[4]),dy=3*u*u*(v[3]-v[1])+6*u*t*(v[5]-v[3])+3*t*t*(v[7]-v[5]);const L=Math.hypot(dx,dy)||1;dx/=L;dy/=L;A.push(jN(x+dy*h)+' '+jN(y-dx*h));B.unshift(jN(x-dy*h)+' '+jN(y+dx*h))}
 return 'M'+A.join('L')+'A'+jN(h)+' '+jN(h)+' 0 0 1 '+B[0]+'L'+B.slice(1).join('L')+'A'+jN(h)+' '+jN(h)+' 0 0 1 '+A[0]+'Z'}
/* 고리(시계판 · 도넛)가 놓이는 빈 유리관 */
const jRing=(cx,cy,R,w,cls)=>'<circle class="jt0" cx="'+jN(cx)+'" cy="'+jN(cy+1.2)+'" r="'+R+'" stroke-width="'+(w+1.5)+'"/><circle class="'+(cls||'jt')+'" cx="'+jN(cx)+'" cy="'+jN(cy)+'" r="'+R+'" stroke-width="'+w+'"/><circle class="jt1" cx="'+jN(cx)+'" cy="'+jN(cy)+'" r="'+(R+w/2)+'"/><circle class="jt2" cx="'+jN(cx)+'" cy="'+jN(cy)+'" r="'+(R-w/2)+'"/>';
