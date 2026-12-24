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


/* ── 실제 북쪽 하늘(입체 투영, 북극이 가운데, 반지름 2 = 90도) ── */
static unsigned short*MW;static int MN=1600;
static float mw(float x,float y){x=x*MN/W-.5f;y=y*MN/H-.5f;int i=(int)floorf(x),j=(int)floorf(y);float f=x-i,g=y-j;
 #define MP(a,b) MW[(int)cl(b,0,MN-1)*MN+(int)cl(a,0,MN-1)]
 return mix(mix(MP(i,j),MP(i+1,j),f),mix(MP(i,j+1),MP(i+1,j+1),f),g)/65535.f;}
static void gal(float ra,float de,float*l,float*b){const float ag=192.85948f*PI/180,dg=27.12825f*PI/180;float sb=sinf(de)*sinf(dg)+cosf(de)*cosf(dg)*cosf(ra-ag);*b=asinf(cl(sb,-1,1));*l=122.93192f*PI/180-atan2f(cosf(de)*sinf(ra-ag),sinf(de)*cosf(dg)-cosf(de)*sinf(dg)*cosf(ra-ag));while(*l<0)*l+=2*PI;while(*l>2*PI)*l-=2*PI;}
static void pj(float ra,float de,float*x,float*y){float S=W/4.f,r=2*tanf((PI/2-de)/2)*S;*x=W/2.f+r*sinf(ra);*y=H/2.f-r*cosf(ra);}
int main(int n,char**a){W=H=atoi(a[1]);F=calloc(W*H,sizeof(V));for(int i=0;i<256;i++){float t=i*2*PI/256;GT[i*2]=cosf(t);GT[i*2+1]=sinf(t);}
 MW=malloc(MN*MN*2);FILE*f=fopen("mw.u16","rb");if(fread(MW,2,MN*MN,f)<1)return 1;fclose(f);float*D=malloc(sizeof(float)*W*H);
 /* 붉은 성운: 실제 자리(은경 · 은위 · 크기, 도) */
 static const float NB[][4]={{85.5f,-1.0f,1.05f,1.f},{99.3f,3.7f,.95f,.8f},{118.2f,4.8f,.80f,.7f},{134.7f,.9f,.75f,.9f},{137.2f,.9f,.70f,.8f},{160.2f,-12.3f,.75f,.7f},{172.0f,-2.0f,.50f,.6f},{78.0f,2.0f,1.15f,.8f},{74.0f,-8.5f,.95f,.35f},{107.f,-1.f,.45f,.5f},{206.3f,-2.1f,.6f,.7f}};
 #pragma omp parallel for schedule(dynamic,8)
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){float X=(i+.5f-W/2.f)/(W/4.f),Y=(H/2.f-j-.5f)/(W/4.f),r=sqrtf(X*X+Y*Y),th=2*atanf(r/2),ra=atan2f(X,Y),de=PI/2-th,l,b;gal(ra,de,&l,&b);
  /* 1 = 117도(시안의 화면 높이와 같은 결) */
  float k=1/(117*PI/180),u=l*k,w=b*k,B=mw(i+.5f,j+.5f);
  float wx=.05f*fb(u*6,w*6+3,4,.55f,31),wy=.05f*fb(u*6+40,w*6,4,.55f,37);
  float hs0=.74f+.26f*cosf(l-60*PI/180);/* 백조자리(안쪽)로 갈수록 밝고, 마차부(바깥쪽)로 갈수록 옅다 */
  float bnd=g(w+.03f*fb(u*2.2f,3.f,3,.5f,11),.080f)*hs0,wide=g(w,.150f)*hs0;
  float c1=.5f+.5f*fb(u*8+2,w*8,7,.55f,23),c2=.5f+.5f*fb(u*24,w*24+9,6,.6f,29);
  float hb=ss(.16f,.30f,fabsf(w));if(hb>0){float d1=.5f+.5f*fb(X*2.6f+11,Y*2.6f+3,7,.55f,23),d2=.5f+.5f*fb(X*7.6f+5,Y*7.6f+9,6,.6f,29);c1=mix(c1,d1,hb);c2=mix(c2,d2,hb);}
  float L=B*1.62f*(.40f+1.55f*c1*c1)+bnd*(.07f+.55f*c1*c1)+wide*(.04f+.34f*c1*c1*c1)+.012f+.020f*c1*c1*c1;L*=.46f+1.05f*c2*c2*1.6f;
  float r1=rdg((u+wx)*8,(w+wy)*8,7,.56f,41),r2=.5f+.5f*fb((u+wx)*13,(w+wy)*13,7,.6f,53);
  float lane=g(w-.004f-.030f*fb(u*8,1.f,5,.55f,61),.009f+.013f*r2)*(.20f+1.9f*ss(.34f,.66f,r2))*hs0;
  float r3=rdg((u+wx*1.6f)*19+4,(w+wy*1.6f)*19,6,.58f,47);float tau=1.75f*lane*(.55f+.9f*r3)+2.1f*g(w,.085f)*ss(.46f,.84f,r1)*ss(.38f,.66f,r2)+.8f*g(w,.05f)*ss(.55f,.9f,r3);
  V cool=v3(.42f,.58f,1.f),warm=v3(1.f,.85f,.70f);V c=mixv(cool,warm,cl(B*1.7f+bnd*.45f-.05f,0,1));c=mul(c,powf(L,1.12f)*.315f);
  c=v3(c.x*expf(-tau*.92f),c.y*expf(-tau*1.04f),c.z*expf(-tau*1.16f));
  float neb=0;for(int q=0;q<11;q++){float dl=(l*180/PI-NB[q][0]);if(dl>180)dl-=360;if(dl<-180)dl+=360;dl=dl*cosf(b)+wx*70;float db=b*180/PI-NB[q][1]+wy*70;neb+=NB[q][3]*expf(-(dl*dl+db*db)/(2*NB[q][2]*NB[q][2]));}
  c=add(c,mul(v3(.85f,.19f,.34f),neb*.115f*powf(c2,2.2f)*2.2f*expf(-tau*.35f)));
  /* 안드로메다은하(적경 10.68 · 적위 41.27, 비스듬한 타원) */
  {float x0,y0;pj(10.68f*PI/180,41.27f*PI/180,&x0,&y0);float dx=(i-x0)/(W/4.f),dy=(j-y0)/(W/4.f),up=10.68f*PI/180;float e=dx*sinf(up)-dy*cosf(up);/* 북쪽(가운데) 방향 반대 */float t=dx*cosf(up)+dy*sinf(up);float pa=35*PI/180,p=-e*cosf(pa)+t*sinf(pa),s=e*sinf(pa)+t*cosf(pa);float q=sqrtf(p*p/(.021f*.021f)+s*s/(.0062f*.0062f));c=add(c,mul(v3(1.f,.90f,.78f),.10f*expf(-q*1.6f)+.055f*expf(-q*q*6)));}
  float edge=1-ss(1.985f,2.0f,r);F[j*W+i]=mul(c,edge);D[j*W+i]=(.05f+3.2f*B*(.3f+c1)*expf(-tau*.9f)+.9f*bnd*(.3f+c1)*expf(-tau*.9f)+.30f*wide)*(r<1.97f);}
 float sc=W/3200.f;
 /* 눈에 안 보이는 어두운 별 먼지(그린 것) */
 int M=(int)(330000);for(int k=0;k<M;k++){float px=rnd()*W,py=rnd()*H,d=D[(int)py*W+(int)px],X=(px-W/2)/(W/4.f),Y=(py-H/2)/(W/4.f),j2=1/(1+(X*X+Y*Y)/4);if(rnd()>d*j2*j2*1.5f)continue;float q=rnd(),fl=.020f*powf(1-q*.995f,-.62f);if(fl>.30f)fl=.30f;star(px,py,fl*.86f,scol(),.52f*sc,0);}
 /* 밝은 별(예일 밝은 별 목록): 자리 · 밝기 · 색 그대로 */
 f=fopen("stars.txt","r");float x,y,m,T;int c0=0;while(fscanf(f,"%f %f %f %f",&x,&y,&m,&T)==4){x*=W/3200.f;y*=W/3200.f;float fl=powf(10,-.4f*(m-1.6f)),pk=2.6f*powf(fl,.62f);if(pk<.07f)pk=.07f;float bg=ss(4.2f,.5f,m);
  float t=cl((T-3200)/8000,0,1);V c=t<.35f?mixv(v3(1.f,.66f,.40f),v3(1.f,.93f,.82f),t/.35f):mixv(v3(1.f,.93f,.82f),v3(.68f,.80f,1.f),(t-.35f)/.65f);
  star(x,y,pk>5.2f?5.2f:pk,c,(.62f+.74f*bg)*sc,.050f*bg);c0++;}
 fprintf(stderr,"별 %d\n",c0);
 unsigned char*o=malloc(W*H*3);for(int i=0;i<W*H;i++){V c=F[i];float q[3]={c.x,c.y,c.z};for(int k=0;k<3;k++){float x=q[k]<0?0:q[k];x=x*(1+x*.12f)/(1+x*.62f);if(x>1)x=1;x=x<=.0031308f?12.92f*x:1.055f*powf(x,1/2.4f)-.055f;float dn=(h2(i%W,i/W,200+k)+h2(i%W,i/W,300+k)-1)*1.1f;x=x*255+dn+.5f;o[i*3+k]=x<0?0:x>255?255:(unsigned char)x;}}
 printf("P6\n%d %d\n255\n",W,H);fwrite(o,1,W*H*3,stdout);return 0;}
