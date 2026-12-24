/* 배경 네 장을 계산으로 그린다(사진 없음 · 가져온 그림 없음). 쓰기: ./scene 이름 가로 세로 > out.ppm */
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
#include <string.h>
#include <omp.h>
typedef struct{float x,y,z;}V;
#define PI 3.14159265f
static inline V v3(float x,float y,float z){V r={x,y,z};return r;}
static inline V add(V a,V b){return v3(a.x+b.x,a.y+b.y,a.z+b.z);}
static inline V sub(V a,V b){return v3(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline V mul(V a,float k){return v3(a.x*k,a.y*k,a.z*k);}
static inline V had(V a,V b){return v3(a.x*b.x,a.y*b.y,a.z*b.z);}
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline V nrm(V a){return mul(a,1.f/sqrtf(dot(a,a)+1e-20f));}
static inline V mixv(V a,V b,float t){return add(mul(a,1-t),mul(b,t));}
static inline float mix(float a,float b,float t){return a+(b-a)*t;}
static inline float cl(float x,float a,float b){return x<a?a:x>b?b:x;}
static inline float ss(float a,float b,float x){float t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t);}
static inline float g(float x,float s){return expf(-x*x/(2*s*s));}
static inline uint32_t hs(uint32_t x){x^=x>>16;x*=0x7feb352dU;x^=x>>15;x*=0x846ca68bU;x^=x>>16;return x;}
static inline float h2(int x,int y,int s){return (hs((uint32_t)x*73856093U^hs((uint32_t)y*19349663U+(uint32_t)s*83492791U))&0xffffff)/16777216.f;}
static inline float h3(int x,int y,int z){return (hs((uint32_t)x*73856093U^hs((uint32_t)y*19349663U^hs((uint32_t)z*83492791U)))&0xffffff)/16777216.f;}
static uint32_t RS=12345;static inline float rnd(){RS=RS*1664525U+1013904223U;return (hs(RS)&0xffffff)/16777216.f;}
/* 기울기 잡음 */
static float GT[512];
static inline float gr(int i,int j,int s,float fx,float fy){int k=(int)(h2(i,j,s)*256)&255;return GT[k*2]*fx+GT[k*2+1]*fy;}
static float n2(float x,float y,int s){int i=(int)floorf(x),j=(int)floorf(y);float f=x-i,h=y-j,u=f*f*f*(f*(f*6-15)+10),w=h*h*h*(h*(h*6-15)+10);
 return mix(mix(gr(i,j,s,f,h),gr(i+1,j,s,f-1,h),u),mix(gr(i,j+1,s,f,h-1),gr(i+1,j+1,s,f-1,h-1),u),w)*1.42f;}
static float fb(float x,float y,int o,float gn,int s){float a=0,b=1,t=0;for(int i=0;i<o;i++){a+=b*n2(x,y,s+i);t+=b;b*=gn;float X=x*1.62f-y*1.21f+3.1f,Y=x*1.21f+y*1.62f+7.7f;x=X;y=Y;}return a/t;}
static float rdg(float x,float y,int o,float gn,int s){float a=0,b=1,t=0;for(int i=0;i<o;i++){float n=1-fabsf(n2(x,y,s+i))*1.6f;a+=b*n*n;t+=b;b*=gn;float X=x*1.62f-y*1.21f+3.1f,Y=x*1.21f+y*1.62f+7.7f;x=X;y=Y;}return a/t;}
static float vn3(float x,float y,float z){int i=(int)floorf(x),j=(int)floorf(y),k=(int)floorf(z);float f=x-i,h=y-j,l=z-k,u=f*f*(3-2*f),w=h*h*(3-2*h),q=l*l*(3-2*l);
 return mix(mix(mix(h3(i,j,k),h3(i+1,j,k),u),mix(h3(i,j+1,k),h3(i+1,j+1,k),u),w),mix(mix(h3(i,j,k+1),h3(i+1,j,k+1),u),mix(h3(i,j+1,k+1),h3(i+1,j+1,k+1),u),w),q);}
static float fb3(V p,int o){float a=0,b=.5f;for(int i=0;i<o;i++){a+=b*vn3(p.x,p.y,p.z);b*=.5f;p=v3(p.x*1.6f+p.z*1.2f+3.1f,p.y*2.03f+1.7f,p.z*1.6f-p.x*1.2f+5.3f);}return a;}
/* 값 잡음 + 기울기(깎인 산) */
static V nd(float x,float y,int s){int i=(int)floorf(x),j=(int)floorf(y);float f=x-i,h=y-j,u=f*f*f*(f*(f*6-15)+10),w=h*h*h*(h*(h*6-15)+10),du=30*f*f*(f*(f-2)+1),dw=30*h*h*(h*(h-2)+1);
 float a=h2(i,j,s),b=h2(i+1,j,s),c=h2(i,j+1,s),d=h2(i+1,j+1,s),k1=b-a,k2=c-a,k4=a-b-c+d;return v3(-1+2*(a+k1*u+k2*w+k4*u*w),2*du*(k1+k4*w),2*dw*(k2+k4*u));}
static float er(float x,float y,int o,int s){float a=0,b=1,dx=0,dy=0;for(int i=0;i<o;i++){V n=nd(x,y,s);dx+=n.y;dy+=n.z;a+=b*n.x/(1+dx*dx+dy*dy);b*=.5f;float X=1.6f*x-1.2f*y,Y=1.2f*x+1.6f*y;x=X;y=Y;}return a;}
static int W,H;static V*F;static float K[16];static float*RG;
static void star(float px,float py,float fl,V c,float sg,float halo){int r=(int)ceilf(halo>0?sg*22:sg*4);int x0=(int)px-r,x1=(int)px+r,y0=(int)py-r,y1=(int)py+r;
 for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){if(x<0||y<0||x>=W||y>=H)continue;float d2=(x+.5f-px)*(x+.5f-px)+(y+.5f-py)*(y+.5f-py),q=fl*expf(-d2/(2*sg*sg));
  if(halo>0){float e=1-sqrtf(d2)/(sg*22);if(e>0)q+=fl*halo*e*e/(1+d2/(sg*sg*5));}F[y*W+x]=add(F[y*W+x],mul(c,q));}}
static V scol(){float r=rnd();if(r<.36f)return v3(.70f,.82f,1.f);if(r<.70f)return v3(.95f,.97f,1.f);if(r<.90f)return v3(1.f,.90f,.74f);return v3(1.f,.74f,.50f);}

/* ── 우주: 은하수 + 지구 끝의 새벽 ── */
static void milky(float x,float y,V*col,float*dens){float th=1.02f,cx=.03f,cy=.36f,X=x-cx,Y=y-cy,u=X*cosf(th)-Y*sinf(th),w=X*sinf(th)+Y*cosf(th);
 w+=.035f*fb(u*2.2f,3.f,3,.5f,11)+.010f*fb(x*9,y*9,4,.5f,17);
 float c1=.5f+.5f*fb(x*7+2,y*7,7,.55f,23),c2=.5f+.5f*fb(x*22,y*22+9,6,.6f,29),wide=g(w,.115f),core=g(w,.050f)*(.35f+.9f*g(u-.12f,.20f));
 float L=wide*(.08f+1.15f*c1*c1*c1*1.5f)+core*(.30f+1.55f*c1*c1)+.010f;L*=.50f+1.0f*c2*c2*1.6f;
 float wx=.05f*fb(x*6,y*6,4,.55f,31),wy=.05f*fb(x*6+40,y*6,4,.55f,37);
 float r1=rdg((x+wx)*7,(y+wy)*7,7,.56f,41),r2=.5f+.5f*fb((x+wx)*11,(y+wy)*11,7,.6f,53);
 float lane=g(w-.006f-.040f*fb(u*7,1.f,5,.55f,61),.010f+.014f*r2)*(.25f+1.9f*ss(.34f,.66f,r2))+.55f*g(w+.042f-.045f*fb(u*6,9.f,5,.55f,67),.012f)*ss(.44f,.66f,r2);
 float tau=1.9f*lane+1.5f*wide*ss(.50f,.86f,r1)*ss(.40f,.68f,r2);
 V cool=v3(.50f,.63f,1.f),warm=v3(1.f,.86f,.74f);V c=mixv(cool,warm,cl(core*1.25f+.10f,0,1));
 c=mul(c,L*.150f);*col=v3(c.x*expf(-tau*.92f),c.y*expf(-tau*1.04f),c.z*expf(-tau*1.16f));
 /* 붉은 성운 몇 점 */
 float neb=0;static const float NB[5][3]={{.075f,.215f,.012f},{.020f,.335f,.016f},{-.045f,.470f,.010f},{.105f,.120f,.009f},{-.115f,.610f,.013f}};
 for(int i=0;i<5;i++){float dx=x-NB[i][0]+wx*.35f,dy=y-NB[i][1]+wy*.35f;neb+=expf(-(dx*dx+dy*dy)/(2*NB[i][2]*NB[i][2]));}
 *col=add(*col,mul(v3(.85f,.20f,.38f),neb*.055f*(.35f+1.1f*c2)*expf(-tau*.4f)));
 *dens=(.055f+1.f*wide*(.25f+c1)*expf(-tau*.9f));}
static V earth(float x,float y,float px,float*cover){float cx=-.02f,R=1.28f,top=.858f,cy=top+R,dx=x-cx,dy=y-cy,r=sqrtf(dx*dx+dy*dy),a=r-R,xs=.082f,s=x-xs;
 float I=.92f*expf(-fabsf(s)/.075f)+.55f*expf(-s*s/(2*.13f*.13f))+.13f;V c=v3(0,0,0);
 if(a>=0){*cover=0;c=add(c,mul(v3(1.f,.52f,.22f),.95f*powf(I,1.6f)*expf(-a/.0015f)));
  c=add(c,mul(v3(.86f,.94f,1.f),.80f*I*expf(-powf(a/.0040f,1.4f))));c=add(c,mul(v3(.14f,.42f,1.f),.62f*I*expf(-a/.0085f)));c=add(c,mul(v3(.05f,.17f,.62f),.24f*powf(I,.8f)*expf(-a/.030f)));c=add(c,mul(v3(.03f,.07f,.24f),.09f*I*expf(-a/.11f)));}
 else{float X=dx/R,Y=dy/R,Z=sqrtf(fmaxf(0,1-X*X-Y*Y)),in=-a;*cover=cl(in/px,0,1);
  float lx=X*3.2f+Z*1.3f,ly=Z*3.4f+Y*.9f;float n=.5f+.5f*fb(lx*3.1f+.12f*fb(lx*9,ly*9,3,.5f,5),ly*3.1f,8,.56f,71),cd=ss(.47f,.72f,n);
  float lit=I*expf(-in/.020f);
  c=add(c,mul(v3(.003f,.007f,.020f),1));c=add(c,mul(v3(.10f,.30f,.80f),.50f*I*expf(-in/.0085f)));c=add(c,mul(v3(.05f,.14f,.42f),.24f*I*expf(-in/.040f)));
  c=add(c,mul(v3(.62f,.74f,1.f),cd*(.55f*lit+.010f)));c=add(c,mul(v3(1.f,.60f,.32f),cd*.22f*powf(I,2)*expf(-in/.008f)));
  /* 도시 불빛 */
  float la=.5f+.5f*fb(lx*2.3f+9,ly*2.3f+4,5,.55f,83),ct=ss(.50f,.70f,la)*(1-cd)*ss(.004f,.020f,in),nt=ss(.52f,.80f,.5f+.5f*fb(lx*26,ly*26,4,.7f,91));
  float f1=h2((int)floorf(lx*900),(int)floorf(ly*900),7),f2=.5f+.5f*n2(lx*160,ly*160,95);float p=ct*nt*(.18f+2.6f*powf(f1,7)*f2);c=add(c,mul(v3(1.f,.66f,.30f),p*.42f));}
 /* 막 떠오르려는 해 */
 float sy=cy-sqrtf(R*R-(xs-cx)*(xs-cx)),ds=sqrtf((x-xs)*(x-xs)+(y-sy)*(y-sy));c=add(c,mul(v3(1.f,.97f,.92f),1.9f*expf(-ds*ds/(2*.0030f*.0030f))+.20f/(1+powf(ds/.0062f,2))));c=add(c,mul(v3(.34f,.55f,1.f),.075f*expf(-ds/.045f)));
 return c;}
static void space(){float*D=malloc(sizeof(float)*W*H);
 #pragma omp parallel for schedule(dynamic,8)
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){float x=(i+.5f-W/2.f)/H,y=(j+.5f)/H,cv;V c;milky(x,y,&c,&D[j*W+i]);V e=earth(x,y,1.f/H,&cv);D[j*W+i]*=(1-cv);c=add(mul(c,1-cv),e);F[j*W+i]=c;}
 float sc=H/1748.f;int N=(int)(30000*(W/(float)H)/.46f);for(int k=0;k<N;k++){float px=rnd()*W,py=rnd()*H;float d=D[(int)py*W+(int)px];if(d<=0||rnd()>d*1.15f)continue;float r=rnd(),fl=.030f*powf(1-r*.99985f,-.80f);if(fl>2.6f)fl=2.6f;float b=ss(.55f,2.2f,fl);star(px,py,fl*.80f,scol(),(.50f+.34f*b)*sc,b>0?.05f*b:0);}
 free(D);}

/* ── 오로라: 하늘 높이 드리운 빛의 천을 실제 높이로 쌓아 본다 + 눈 덮인 산 + 호수 ── */
static V auro(V d,int steps){if(d.y<.015f)return v3(0,0,0);V c=v3(0,0,0);float j=h2((int)(d.x*91731),(int)(d.y*77617),3);
 for(int i=0;i<steps;i++){float a=(i+j)/steps,h=1.f+1.75f*a*a*1.0f+.35f*a,t=h/(d.y+.10f),X=d.x*t,Z=d.z*t;if(t>16)continue;
  float wx=.46f*n2(X*.95f+3,Z*.95f,101)+.16f*n2(X*2.6f,Z*2.6f+7,103),wz=.62f*n2(X*.80f+11,Z*.80f+5,107)+.20f*n2(X*2.1f+4,Z*2.1f,105);float q0=(Z+wz*1.25f+.42f*X)*.62f+.18f,q=(q0-roundf(q0))/.62f*.40f;int id=(int)roundf(q0);
  float along=X*1.f+wx*1.6f,fil=.55f+.75f*powf(cl(.5f+.66f*n2(along*6.5f,id*7.3f,113)+.50f*n2(along*19,id*3.1f,117),0,1.35f),2.4f)*1.5f;
  float amp=(.04f+1.2f*ss(-.18f,.50f,n2(X*.62f+9.3f+id*2.7f,id*5.1f+.4f,127)))*(id==1?1.25f:id==2?.95f:.55f);
  float s=1.35f*expf(-q*q/(2*.017f*.017f))+.045f*expf(-q*q/(2*.10f*.10f));float fall=expf(-(h-1)*1.55f)*(1-expf(-(h-1)*30));
  V k=mixv(v3(.12f,1.f,.42f),v3(.42f,.20f,1.f),ss(1.30f,2.25f,h));k=add(k,mul(v3(.9f,.15f,.45f),.35f*expf(-(h-1)*20)));
  float fog=expf(-t*.115f);c=add(c,mul(k,s*fil*amp*fall*fog*(2.15f/steps)*3.9f));}
 return c;}
static float rg(float x,float z);
static float mh(float x,float z){return K[9]*rg(x*.95f+K[7],z*.95f+K[8])+.60f*K[9];}
static V asky(V d,int st){float e=cl(d.y,0,1);V c=mixv(v3(.006f,.026f,.038f),v3(.0016f,.0034f,.011f),powf(e,.42f));return add(c,auro(d,st));}
static V amtn(V d,int*hit){*hit=0;V ro=v3(0,.05f,0);float t=3.2f,pt=t;V P;for(int i=0;i<260&&t<17;i++){P=add(ro,mul(d,t));float base=ss(3.2f,6.5f,P.z)*1.25f,h=P.y-(mh(P.x,P.z)*base-.10f);if(h<.0008f*t){*hit=1;break;}pt=t;t+=fmaxf(.30f*h,.0025f*t);}
 if(!*hit)return v3(0,0,0);float lo=pt,hi=t;for(int i=0;i<7;i++){float m=(lo+hi)/2;P=add(ro,mul(d,m));float h=P.y-(mh(P.x,P.z)*ss(3.2f,6.5f,P.z)*1.25f-.10f);if(h<0)hi=m;else lo=m;}t=hi;P=add(ro,mul(d,t));float e=.0022f*t;
 #define HH(X,Z) (mh(X,Z)*ss(3.2f,6.5f,Z)*1.25f)
 V n=nrm(v3(HH(P.x-e,P.z)-HH(P.x+e,P.z),2*e,HH(P.x,P.z-e)-HH(P.x,P.z+e)));
 float sn=ss(.46f,.66f,n.y+.12f*fb(P.x*14,P.z*14,4,.55f,137))*ss(-.04f,.22f,P.y+.1f*fb(P.x*5,P.z*5,3,.5f,139));V alb=mixv(v3(.030f,.034f,.042f),v3(.80f,.88f,.92f),sn);
 float top=cl(n.y,0,1),sd=cl(dot(n,nrm(v3(-.62f,.50f,-.55f))),0,1);V Lg=add(mul(v3(.010f,.075f,.045f),top*top),mul(v3(.034f,.062f,.088f),powf(sd,1.5f)*1.5f));V c=had(alb,Lg);float f=1-expf(-t*.022f);return mixv(c,v3(.006f,.034f,.036f),f);}
static void aurora(){float hz=.800f,fv=1.18f;
 #pragma omp parallel for schedule(dynamic,4)
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){float x=(i+.5f-W/2.f)/H,y=(j+.5f)/H;int wat=y>hz;float yy=wat?(y-hz):(hz-y);V d=v3(x*fv,yy*fv,1.f);float sp=0;
  if(wat){float dp=.012f/(yy+.010f);float rx=n2(x*70*dp*.5f,y*900*dp*.35f,141),ry=n2(x*40*dp*.5f+8,y*620*dp*.30f,143);d.y+=.030f*ry*ss(0,.06f,yy)+.008f*ry;d.x+=.012f*rx;sp=rx;if(d.y<.002f)d.y=.002f;}
  d=nrm(d);int hit;V m=yy<.30f?amtn(d,&hit):v3(0,0,0);if(yy>=.30f)hit=0;V c;if(hit)c=m;else c=RG?v3(0,0,0):asky(d,wat?80:170);if(RG&&hit&&!wat)
#pragma omp critical
{if(y<RG[i])RG[i]=y;}

  if(wat){float fr=(hit?.26f:.50f)+.45f*powf(1-cl(yy*fv*1.6f,0,1),4);c=mul(had(c,v3(.80f,.98f,.96f)),fr);c=add(c,mul(v3(.004f,.012f,.018f),1));(void)sp;}
  else{/* 물가 안개 */float f=.30f*expf(-yy/.008f);c=mixv(c,v3(.010f,.050f,.048f),f);}
  F[j*W+i]=c;}
 float sc=H/1748.f;int N=(int)(2300*(W/(float)H)/.46f);for(int k=0;k<N;k++){float px=rnd()*W,py=rnd()*H*.80f;float y=py/H,x=(px-W/2.f)/H;V d=nrm(v3(x*fv,(hz-y)*fv,1));int hit=0;if(hz-y<.30f)amtn(d,&hit);if(hit)continue;V bg=F[(int)py*W+(int)px];float lum=bg.y;float fl=.045f*powf(1-rnd()*.9994f,-.75f);if(fl>1.7f)fl=1.7f;fl*=expf(-lum*3.f)*ss(0,.10f,hz-y);float b=ss(.6f,1.7f,fl);star(px,py,fl*.7f,scol(),(.50f+.30f*b)*sc,b>0?.05f*b:0);}}

/* ── 산: 해 진 뒤, 겹겹이 멀어지는 능선 ── */
static V dsky(V d,V sun){float e=d.y;V a=v3(.018f,.013f,.068f),b=v3(.095f,.038f,.200f),m=v3(.36f,.075f,.215f),h=v3(.78f,.170f,.080f);float t=cl(e/.62f,0,1);
 V c=t<.10f?mixv(h,m,ss(0,.10f,t)):t<.38f?mixv(m,b,ss(.10f,.38f,t)):mixv(b,a,ss(.38f,1,t));float az=dot(nrm(v3(d.x,0,d.z)),nrm(v3(sun.x,0,sun.z)));
 c=mul(c,.50f+.42f*powf(cl(az,0,1),10));float s=dot(d,sun);c=add(c,mul(v3(1.f,.34f,.12f),.34f*powf(cl(s,0,1),60)));
 /* 얇은 새털구름 */
 if(e>.015f){float tt=1.f/(e+.07f),X=d.x*tt,Z=d.z*tt;float n=.5f+.5f*fb(X*.55f+.25f*Z,Z*1.35f+3,7,.58f,151),q=ss(.50f,.86f,n)*ss(.02f,.12f,e)*(1-ss(.30f,.62f,e));V cc=mixv(v3(.66f,.150f,.170f),v3(.26f,.105f,.33f),ss(.06f,.36f,e));c=mixv(c,cc,q*.50f);}
 return c;}
static float rg(float x,float z){float wx=.55f*n2(x*.22f+3,z*.22f,171),wz=.55f*n2(x*.22f+9,z*.22f+4,173);x+=wx;z+=wz;
 float a=0,b=1,t=0,w=1,X=x*.27f+5.2f,Z=z*.27f+1.4f;for(int i=0;i<10;i++){float n=1-fabsf(n2(X,Z,163+i))*1.35f;n=n*n;n*=w;w=cl(n*1.7f,0,1);a+=b*n;t+=b;b*=.47f;float q=X*1.62f-Z*1.21f+3.1f;Z=X*1.21f+Z*1.62f+7.7f;X=q;}a/=t;
 float big=.5f+.5f*n2(x*.11f+2.7f,z*.11f+8.3f,177);return -1.05f+2.55f*a*(.45f+.75f*big);}
static void dusk(){float hz=.700f,fv=1.02f;V sun=nrm(v3(.18f,-.010f,1));
 #pragma omp parallel for schedule(dynamic,4)
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){float x=(i+.5f-W/2.f)/H,y=(j+.5f)/H;V d=nrm(v3(x*fv,(hz-y)*fv,1.f)),ro=v3(9.2f+K[0],1.62f+K[2],3.f+K[1]);V c=dsky(d,sun);
  if(d.y<.24f){float t=2.4f,pt=t;int hit=0;V P;for(int k=0;k<460&&t<70;k++){P=add(ro,mul(d,t));float h=P.y-(rg(P.x,P.z)*(.74f+.0035f*P.z)+.05f);if(h<.0006f*t){hit=1;break;}pt=t;t+=fmaxf(.34f*h,.0022f*t);}
   if(hit){float lo=pt,hi=t;for(int k=0;k<8;k++){float m=(lo+hi)/2;P=add(ro,mul(d,m));if(P.y-(rg(P.x,P.z)*(.74f+.0035f*P.z)+.05f)<0)hi=m;else lo=m;}t=hi;if(RG&&t<K[10])
#pragma omp critical
{if(y<RG[i])RG[i]=y;}
P=add(ro,mul(d,t));float e=.0018f*t;
    #define RR(X,Z) (rg(X,Z)*(.74f+.0035f*(Z)))
    V n=nrm(v3(RR(P.x-e,P.z)-RR(P.x+e,P.z),2*e,RR(P.x,P.z-e)-RR(P.x,P.z+e)));float up=cl(n.y,0,1),bk=cl(.35f+.65f*dot(n,nrm(v3(.18f,.10f,1))),0,1);
    V alb=mixv(v3(.050f,.040f,.085f),v3(.13f,.10f,.19f),ss(.55f,.86f,n.y));V m=add(had(alb,mul(v3(.13f,.09f,.31f),up)),had(alb,mul(v3(.80f,.20f,.18f),bk*bk*.45f)));
    /* 멀수록 하늘빛에 잠긴다 + 골짜기 안개 */
    float hf=expf(-fmaxf(0,P.y+.35f)*2.6f),f=1-expf(-powf(t*.046f,1.35f)*(1.f+1.9f*hf));V hz2=dsky(nrm(v3(d.x,.012f,d.z)),sun);V fogc=mixv(v3(.080f,.034f,.150f),mul(hz2,.74f),ss(5,38,t));c=mixv(m,fogc,cl(f,0,1));}}
  F[j*W+i]=c;}
 float sc=H/1748.f;int N=(int)(900*(W/(float)H)/.46f);for(int k=0;k<N;k++){float px=rnd()*W,py=powf(rnd(),1.5f)*H*.56f;float y=py/H;float fl=.05f*powf(1-rnd()*.999f,-.78f);if(fl>1.5f)fl=1.5f;fl*=1-ss(.12f,.52f,y);float b=ss(.6f,1.5f,fl);star(px,py,fl*.8f,scol(),(.50f+.30f*b)*sc,b>0?.05f*b:0);}}

/* ── 구름 위: 구름바다 위의 아침 ── */
static float bil(V p,int o){float a=0,b=.5f;for(int i=0;i<o;i++){a+=b*fabsf(2*vn3(p.x,p.y,p.z)-1);b*=.5f;p=v3(p.x*1.6f+p.z*1.2f+3.1f,p.y*2.03f+1.7f,p.z*1.6f-p.x*1.2f+5.3f);}return a;}
static float den(V p,int o){if(p.y>1.42f||p.y<-.2f)return 0;float big=vn3(p.x*.19f+7,.5f,p.z*.19f+3)*.62f+vn3(p.x*.47f,3.5f,p.z*.47f)*.38f;float top=.42f+.86f*big;/* 자리마다 다른 구름 높이 */
 float b=bil(v3(p.x*1.05f,p.y*1.15f,p.z*1.05f),o);float e=(top-p.y)*1.55f+(b-.30f)*1.45f-(1-big)*.30f+.02f;e*=ss(-.18f,.18f,p.y);return e<0?0:e>1?1:e;}
static V csky(V d,V sun){float e=cl(d.y,-.05f,1);V z=v3(.150f,.355f,.750f),m=v3(.345f,.590f,.930f),h=v3(1.00f,.81f,.66f);float t=cl(e/.62f,0,1);V c=t<.34f?mixv(h,m,powf(t/.34f,.55f)):mixv(m,z,ss(.34f,1,t));float s=cl(dot(d,sun),0,1);c=add(c,mul(v3(1.f,.66f,.36f),.30f*powf(s,14)+.50f*powf(s,260)));c=add(c,mul(v3(1.f,.93f,.80f),1.1f*powf(s,2600)+16*powf(s,60000)));
 if(e>.02f){float tt=1/(e+.06f),X=d.x*tt,Z=d.z*tt;float n=.5f+.5f*fb(X*.5f+.3f*Z,Z*1.2f,7,.58f,181),q=ss(.50f,.88f,n)*ss(.03f,.16f,e)*(1-ss(.40f,.64f,e));c=mixv(c,v3(1.02f,.95f,.90f),q*.50f);}
 return c;}
static void cloud(){float hz=.560f,fv=1.05f;V sun=nrm(v3(.135f+K[4],.066f+K[5],1));
 #pragma omp parallel for schedule(dynamic,4)
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){float x=(i+.5f-W/2.f)/H,y=(j+.5f)/H;V d=nrm(v3(x*fv,(hz-y)*fv,1.f)),ro=v3(0,2.15f,0);V sk=csky(d,sun);V c=sk;
  if(d.y<0){V hzc=csky(nrm(v3(d.x,.004f,d.z)),sun);c=hzc;float t0=(1.40f-ro.y)/d.y;if(t0<140){float t1=fminf((-.15f-ro.y)/d.y,170.f),T=1;V L=v3(0,0,0);float t=t0+h2(i,j,9)*.08f;float cs=dot(d,sun),ph=.55f*(1-.36f)/powf(1.36f-1.2f*cs,1.5f)*.30f+.62f;
    for(int k=0;k<190&&t<t1&&T>.012f;k++){V p=add(ro,mul(d,t));float dn=den(p,t>26?4:6),dt=fmaxf(.040f,.011f*t);if(dn>.004f){float od=0;for(int q=1;q<=5;q++)od+=den(add(p,mul(sun,q*q*.055f+.03f)),3)*(q*.10f);
       float Tr=expf(-od*2.6f)*.84f+.16f*expf(-od*.55f),pw=1-.55f*expf(-dn*7.f);V amb=mul(mixv(v3(.17f,.25f,.47f),v3(.46f,.58f,.88f),ss(.10f,1.15f,p.y)),K[6]);V li=add(mul(v3(1.62f,1.12f,.80f),Tr*ph*pw*K[3]),mul(amb,.70f));float a=1-expf(-dn*dt*11.f);float fo=1-expf(-powf(t*.026f,1.35f));li=mixv(li,mul(hzc,.98f),fo);L=add(L,mul(li,T*a));T*=1-a;}
      t+=dt;}
    c=add(L,mul(mixv(v3(.13f,.27f,.52f),hzc,1-expf(-t0*.05f)),T));}}
  F[j*W+i]=c;}}

int main(int n,char**a){for(int i=0;i<16;i++){char b[8];sprintf(b,"K%d",i);char*e=getenv(b);K[i]=e?atof(e):0;}const char*nm=a[1];W=atoi(a[2]);H=atoi(a[3]);float ex=n>4?atof(a[4]):1;F=calloc(W*H,sizeof(V));if(getenv("RIDGE")){RG=malloc(W*4);for(int i=0;i<W;i++)RG[i]=9;}for(int i=0;i<256;i++){float t=i*2*PI/256;GT[i*2]=cosf(t);GT[i*2+1]=sinf(t);}
 if(!strcmp(nm,"space"))space();else if(!strcmp(nm,"aurora"))aurora();else if(!strcmp(nm,"dusk"))dusk();else cloud();
 if(RG){for(int i=0;i<W;i++)printf("%.5f %.5f\n",(i+.5f-W/2.f)/H,RG[i]);return 0;}
 unsigned char*o=malloc(W*H*3);for(int i=0;i<W*H;i++){V c=mul(F[i],ex);float q[3]={c.x,c.y,c.z};for(int k=0;k<3;k++){float x=q[k]<0?0:q[k];x=x*(1+x*.12f)/(1+x*.62f);if(x>1)x=1;x=x<=.0031308f?12.92f*x:1.055f*powf(x,1/2.4f)-.055f;float dn=(h2(i%W,i/W,200+k)+h2(i%W,i/W,300+k)-1)*1.1f;x=x*255+dn+.5f;o[i*3+k]=x<0?0:x>255?255:(unsigned char)x;}}
 printf("P6\n%d %d\n255\n",W,H);fwrite(o,1,W*H*3,stdout);return 0;}
