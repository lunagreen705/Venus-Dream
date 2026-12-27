// The nineteenth dream. Rectilinear lens, extruded gates, mirror sea and moving glass mattes.
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <algorithm>
#include <vector>
#include <string>
using namespace std;
using B=unsigned char;
struct C{
 float r,g,b;
 C operator*(float k)const{return {r*k,g*k,b*k};}
 C operator+(C o)const{return {r+o.r,g+o.g,b+o.b};}
};
const C black={3,2,4},gold={243,187,123},ivory={255,221,179},pearl={202,191,178};
inline float sat(float x){return min(1.f,max(x,0.f));}
inline float sq(float x){return x*x;}
inline float fract(float x){return x-floorf(x);}
inline float mix(float a,float b,float f){return a+(b-a)*f;}
inline C mix(C a,C b,float f){return a*(1-f)+b*f;}
inline float smooth(float u){return u*u*(3-2*u);}
inline float E(float a,float b,float x){return smooth(sat((x-a)/(b-a)));}
inline float bell(float x){return 1.f/(1+x*x);}
inline unsigned hash2(int a,int b){unsigned k=unsigned(a)*2654435761u+unsigned(b)*805459861u;k=(k^(k>>16))*0x7feb352du;k=(k^(k>>15))*0x846ca68bu;return k^(k>>16);}
inline float rng(int a,int b){return (hash2(a,b)&65535)/65535.f;}
float rnd[512*512];
inline float noise(float x,float y){
 int a=int(floorf(x)),b=int(floorf(y));float u=smooth(x-a),v=smooth(y-b);int i=a&511,j=(a+1)&511,k=(b&511)*512,l=((b+1)&511)*512;
 return mix(mix(rnd[i+k],rnd[j+k],u),mix(rnd[i+l],rnd[j+l],u),v);
}
inline float fb(float x,float y){return .49f*noise(x,y)+.28f*noise(2*x+13,2.2f*y)+.15f*noise(4.6f*x,4.2f*y)+.08f*noise(10*x,9*y);}
const int X=1774,Y=887;
struct Tex{
 vector<B> px;int n;
 void load(const char* name,int b=3){n=b;px.resize(X*Y*n);FILE*f=fopen(name,"rb");if(!f||fread(px.data(),1,px.size(),f)!=px.size())abort();fclose(f);}
 C p(int i)const{auto q=px.data()+n*i;return {float(q[0]),float(q[1]),float(q[2])};}
 C at(float x,float y)const{
  x=clamp(x,0.f,X-1.01f);y=clamp(y,0.f,Y-1.01f);int i=int(x)+int(y)*X;
  return mix(mix(p(i),p(i+1),fract(x)),mix(p(i+X),p(i+1+X),fract(x)),fract(y));
 }
} page,sky,smile,atlas,cast;
int W=1600,H=800;
struct Gate{float x,z,r,top,deep,kind;};
struct Camera{
 float t,hz,lens,eye,camX,camZ,yaw;vector<Gate> gates;
 Camera(float time):t(time){
  hz=.615f+.022f*sinf(time*.75f);lens=.849f+.02f*time;eye=1.08f+.056f*sinf(time*1.6f);
  camX=.42f*cosf(time*.53f);camZ=1.14f*time-.025f*time*time;yaw=-camX*.08f-.046f*sinf(.48f*time);
  gates.push_back({0,3.6,2.87,4.36,.54,1});
  for(int j=0;j<12;j++)for(int i:{-1,1})gates.push_back({i*3.14f,5.85f+4.95f*j,1.25f,4.81f,.45f,0});
 }
 C env(float x,float y){
  float dx=x/lens+yaw,dy=y/lens;
  float sun=(dx-.082f)*lens,sy=y-.333f;
  C a=sky.at((.5f+dx*.425f+.0025f*t)*X,Y-1-y*1120);
  float radius=sqrtf(sun*sun+sy*sy);
  float cres=E(.0809f,.0797f,radius)*E(.0808f,.082f,sqrtf(sq(sun+.023f)+sq(sy-.011f)));
  a=a*.91f+gold*(.091f*bell(radius*9)+.77f*bell(y*35)*bell(dx*8));
  a=mix(a,ivory,cres);
  for(auto& g:gates){
   float z=g.z-camZ;if(z+g.deep<.1f)continue;
   float px=camX+dx*z-g.x,py=eye+dy*z;
   if(abs(px)>g.r+abs(dx)*g.deep||py>g.top)continue;
   float wall=g.r*(g.kind?.15f:.205f),inner=g.r-wall,cy=g.top-inner-.24f;
   auto sdf=[&](float x,float y){return max(max(abs(x)-g.r,y-g.top),inner-sqrtf(sq(x)+sq(max(0.f,y-cy))));};
   float d=sdf(px,py),depth=0;
   if(d>0.f){
    float at=sdf(px+dx*g.deep,py+dy*g.deep);
    if(at>0)continue;
    float lo=0,hi=g.deep;for(int i=0;i<6;i++){float m=(hi+lo)*.5f;if(sdf(px+dx*m,py+dy*m)>0)lo=m;else hi=m;}depth=hi;
    px+=dx*hi;py+=dy*hi;
   }
   if(z+depth<=.03f)continue;
   float u=px+g.x*7.f+g.z+depth*1.7f,v=py+.35f*g.z;
   float marble=fb(u*7+3,v*6),vein=fb(u*2.7f,v*2.7f+marble*.5f);
   float edge=depth>0?min(depth,g.deep-depth):-d;
   float dark=E(.04f,.0f,abs(vein-.51f))*.55f+E(.525f,.6f,vein)*.11f;
   float hatch=sinf(190*u+120*v+9*marble),chip=noise(u*65,v*58);
   float tone=(.64f+marble*.46f+.13f*chip-dark-.23f*E(.45f,.8f,hatch)*E(25,8,z));
   if(depth>0)tone*=.16f+.17f*noise(u*22,v*4)+.09f*hatch;
   if(g.kind)tone*=.42f;
   tone*=.72f+.28f*E(0,.64f,py);
   tone*=.22f+.78f*E(.001f,.011f,edge);
   if(edge>.026f&&edge<.041f)tone*=.49f;
   C stone=C{206,172,140}*tone+gold*(.24f*E(.025f,0,edge));
   a=mix(stone,C{161,101,84},min(.83f,z*.017f));break;
  }
  return a+ivory*(.16f*bell(35*y)*(.5f+noise(dx*7+t*.23f,y*32)));
 }
};
vector<C> refl;
inline C look(float x,float y){
 x=clamp(x,0.f,float(W-2));y=clamp(y,0.f,float(H-2));int j=int(y)*W+int(x);
 return mix(mix(refl[j],refl[j+1],fract(x)),mix(refl[j+W],refl[j+W+1],fract(x)),fract(y));
}
void reflect(Camera &cam){
 int h=int(cam.hz*H)+5;refl.resize(W*H);
 #pragma omp parallel for schedule(dynamic,8)
 for(int j=0;j<h;j++)for(int i=0;i<W;i++)refl[j*W+i]=cam.env((i-W*.5f)/H,cam.hz-j/float(H));
}
C sea(float u,float v,Camera &cam){
 float dy=v-cam.hz,dx=(u-.5f)*2,t=cam.t;
 if(dy<0)return look(u*W,v*H);
 float k=cam.eye*cam.lens/(dy+.002f),x=cam.camX+k*(dx/cam.lens+cam.yaw),z=cam.camZ+k;
 float freq=E(.0f,.18f,dy);
 float n1=noise(x*1.1f,z*3.1f+t*1.45f),n2=noise(x*2.87f-t*.32f,z*12.8f-t*2.74f),n3=noise(x*4.13f+t*.31f,z*32.2f+t*4.18f);
 float wave=.37f*sinf(z*4.6f+t*3.4f+.8f*sinf(x*2-z))+.21f*sinf(z*8.1f-t*4.4f+x*1.8f)+n1*.56f+n2*.36f+n3*.34f-.63f;
 float spread=E(.0f,.022f,dy)*(.045f+freq*.052f);
 float ry=abs(dy+wave*spread);
 C mirror=look((u+(n2-.5f)*.17f*spread)*W,(cam.hz-ry)*H);
 float l=sq(sat(.4f+.64f*wave))*(.6f+.4f*n3);
 float light=bell((dx/cam.lens+cam.yaw)*9)*(.6f+.32f*l);
 C a=mirror*(.7f-dy*.92f)+C{7,5,6}+gold*(light*(.13f+1.4f*l)+l*.15f);
 a=a+ivory*(E(.56f,.76f,wave)*(.14f+light*.35f)*freq);
 return a;
}

inline float flare(float x,float y,float r){
 float xx=abs(x/r),yy=abs(y/r);
 return bell(3*xx)*bell(3*yy)*.75f + (bell(xx*16)*bell(yy)*.78f+bell(yy*16)*bell(xx)*.75f);
}
inline float vapour(float x,float y,float t,float k){
 float h=fb(x*4-t*.13f,y*9+t*.32f);
 float f=fb(x*5.3f+t*k+.4f*h,21*y+1.6f*h-t*.21f);
 return E(.32f,.8f,f)*(.42f+.74f*h);
}
inline float swash(float u,float v,float t,float center){
 float dy=v-center;
 if(dy<=0)return 0;
 float z=1/(dy+.077f),w=fb(u*17+.31f*t,z*14-t*1.83f)+.1f*sinf(u*24+z*16+t*4);
 return E(.55f,.92f,w)*bell((u-.52f)*4)*E(.0f,.044f,dy);
}
// Three successive exposures of a single engraved sheet, in 24 fps frames.
// No second image is revealed before the preceding panel has been extinguished.
inline int pane(float x) {return x<676.f?0:x<996.f?1:2;}
inline float exposure(int n,float t){
 float frame=24.f*t;
 if(n==0)return 1-E(195,208,frame);
 if(n==1)return E(208,214,frame)*(1-E(267,280,frame));
 return E(280,287,frame);
}
inline C mount(float u,float v,float t){
 float h=noise(u*9.5f,v*4.5f+.023f*t);
 float m=(.12f*h+.26f*bell((v-.63f)*5))*E(15.0f,13.7f,t);
 C a=sky.at(u*1350+185-t*5,v*772+38);
 return C{10,7,11}+C{4,3,3}*noise(u*510,v*260)+a*(m*.27f);
}
// Build one registered multiresolution engraving before the first exposure.
// Coordinates here are in the original triptych. The master is never swapped
// in screen space. The lens pulls from the same physical artwork throughout.
constexpr float mouthX=1505.4f, mouthY=195.6f, kPortrait=13.7f;
constexpr int originX=1392,originY=48,layerW=288,layerH=240, density=16;
constexpr float haloX=1547,haloY=147,rx=79.8f,ry=74.f;
struct Layer{
 int w,h;
 vector<B> rgb;
 void make(int x,int y){w=x;h=y;rgb.resize(size_t(x)*y*3);}
 void put(int x,int y,C c){
  int idx=(x+y*w)*3;
  for(float j:{c.r,c.g,c.b})rgb[idx++]=B(clamp(j+.5f,0.f,255.f));
 }
 C get(int x,int y)const{auto p=rgb.data()+3*(x+y*w);return C{float(p[0]),float(p[1]),float(p[2])};}
 C at(float x,float y)const{
  x=clamp(x,0.f,w-1.01f);y=clamp(y,0.f,h-1.01f);int i=x,j=y;
  return mix(mix(get(i,j),get(i+1,j),fract(x)),mix(get(i,j+1),get(i+1,j+1),fract(x)),fract(y));
 }
} layers[5];
float outline[887];
void contours(){
 // Read the contour directly from the gilt edge of the profile.
 for(int i=0;i<887;i++){
  if(i>730){outline[i]=943.f;continue;}
  float n=0,w=0;
  int start=i<150?550:i<255?510:i<300?546:i<404?580:i<476?610:i<536?633:i<590?874:i<665?915:929;
  int peak=0;
  for(int k=start;k<986;k++){
   float q=smile.p(i*X+k).g;
   if(q>74.f){peak=k;break;}
  }
  if(!peak){outline[i]=i?outline[i-1]:609;continue;}
  for(int k=peak-1;k<=peak+3;k++){float m=max(0.f,smile.p(i*X+k).g-48);n+=m*k;w+=m;}
  outline[i]=w>0?n/w:peak;
 }
}
float starRay(float x,float y,float r){
 float a=abs(x)/r,b=abs(y)/r;
 float c=powf(a,.43f)+powf(b,.43f);
 return E(1.025f,.96f,c);
}
C registered(float x,float y){
 C original=page.at(x,y);
 float a=632+(x-mouthX)*kPortrait,b=360+(y-mouthY)*kPortrait;
 float dx=x-haloX,dy=(y-haloY)*rx/ry,d=sqrtf(dx*dx+dy*dy);
 float rim=abs(d-rx);
 float stars=max(max(starRay(dx,dy+rx,20),starRay(dx+rx,dy,21)),starRay(dx-rx,dy,21));
 float facet=starRay((dx-rx)*.707f+.707f*dy,(dx-rx)*.707f-.707f*dy,8);
 facet=max(facet,starRay((dx+rx)*.707f+.707f*dy,(dx+rx)*.707f-.707f*dy,8));
 facet=max(facet,starRay((dy+rx)*.707f+dx*.707f,(dy+rx)*.707f-dx*.707f,8));
 float star=max(stars,facet);
 float window=E(1401,1445,x)*E(1671,1647,x)*E(49,64,y)*E(270,231,y);
 if(window<=0.f)return original;
 // Extend the cloud etching behind the silhouette. Its original gilded
 // rim is covered here so the only rim is the one on the shared plane.
 float u=(x-1460)*7.4f+360.f,v=(y-154.f)*5.45f+282;
 C grain=sky.at(u,v);
 float tag=E(1411,1464,x)*E(1550,1529,x)*E(246,225,y);
 float streak=sinf((y-125.f)*19.8f+.54f*noise(x*.6f,y*.3f)+.12f*sinf(x*3.5f));
 C backing=C{53,20,24}+grain*.51f+C{18,11,9}*(streak*.42f+.8f*noise(x*.13f,y*.4f));
 float oldline=E(16,7,rim);
 float above=E(134.f,116.f,y);
 float right=E(1602,1638,x);
 float cloud=max(max(max(above,right)*oldline,tag),E(1506,1479,x)*E(1420,1454,x)*E(231,207,y));
 cloud=max(cloud,E(115,126,y)*E(165,143,y)*E(1507,1489,x)*E(1440,1452,x));
 cloud=max(cloud,E(123,91,y)*E(1513,1540,x)*E(1581,1555,x));
 cloud=max(cloud,E(1604,1620,x)*E(1657,1640,x)*E(181,163,y)*E(117,135,y));
 // Hold the crown and back of the head in front of the ring.
 float hair=E(1494,1502,x)*E(1612,1590,x)*E(187,179,y)*E(127,145,y);
 float cover=max(hair,E(1529,1549,x)*E(157,192,y));
 cloud*=1-cover;
 cloud=max(cloud,E(1601,1617,x)*E(1646,1636,x)*E(187,170,y)*E(131,147,y));
 C field=mix(original,backing,cloud*window);
 // Hairline above the forehead, continuous with the inset contour.
 float fore=E(1503.7,1505,x)*E(1550,1526,x)*E(151,167,y)*E(179.5,172,y);
 field=mix(field,C{15,11,15},fore);
 field=mix(field,backing,E(1504,1518,x)*E(1534,1530,x)*E(197,202,y)*E(223,215,y));
 float showRing=1-E(1528.15f,1528.48f,x)*E(152,171,y);
 if(dx>60)showRing=E(176,165,y);
 // A single dark neck continues into the original collar.
 float throatX=1528.42f+.16f*sinf((y-211)*.29f)-13.1f*E(224,242,y);
 float neck=E(throatX-.09f,throatX+.2f,x)*E(1589,1550,x)*E(201,208,y)*E(250,237,y);
 field=mix(field,C{14,10,14}+C{4,3,4}*noise(x*.24f,y*.14f),neck);
 float k=E(.89f,.51f,rim)*(1-.28f*E(.33f,0,rim));
 C line=gold*(.82f+.15f*cosf((dx+.62f*dy)*.08f)+.08f*noise(x*3,y*3));
 field=mix(field,C{33,9,12},.57f*E(2.1f,.97f,rim)*showRing);
 field=mix(field,line,k*showRing);
 field=field+gold*(.12f*bell(rim*.56f)*showRing);
 field=mix(field,ivory*(.76f+.21f*cosf(x*.28f+y*.15f)),star);
 // Insert the sharp contour and hair only, without the second halo,
 // horizon or differently positioned shoulder of the close-up plate.
 if(y>209&&y<246){
   float h=E(209,217,y)*E(246,230,y);
   field=field+gold*(.38f*h*E(.17f,.024f,abs(x-throatX)));
 }
 if(b>=0&&b<795&&a>480&&a<1773){
  int j=int(b);float contour=mix(outline[j],outline[j+1],fract(b));
  float mask=E(-3.7f,-.75f,a-contour)*E(0,59,b)*E(792,590,b)*E(1769,1180,a);
  // The underside of the chin has two intersections on each scanline.
  // Follow its lower edge by column, then continue around the throat.
  if(b>=486&&b<=538&&a>=690&&a<902){
   float start=488.f;
   while(start<535&&smile.at(a,start).g<56)start++;
   mask=E(start+4.0f,start+1.4f,b);
   if(a>=897&&b>=510)mask*=E(1,-3,b-(a-897)*1.20f-513.f);
  }
  if(b>=486&&b<517&&a>=902&&a<982)mask=1.f;
  if(b>514&&a>872){
   float contour2=b<536?900.f+10.8f*(b-515)/21.f:mix(outline[j],outline[j+1],fract(b));
   if(j>690)contour2=947.2f;
   float throat=E(-3.1f,-.7f,a-contour2);
   mask=mix(mask,throat,E(514,517,b)*E(871,885,a));
   if(b>523&&a<920)mask*=E(contour2-3.5f,contour2-1,a);
  }
  if(a>951)mask*=E(586,485,b);
  mask*=E(1702,1394,a)*E(1720,1475,a+E(196,72,b)*140);
  if(mask>0){
   C face=smile.at(a,b);
   // The line of the lips will be lit only after the camera arrives.
   if(a>630&&a<792&&b>310&&b<368)
    face=mix(face,C{9,8,10},E(630,644,a)*E(785,755,a)*E(310,336,b)*E(368,361,b));
   if(b>525&&a<959){
    if(a<904&&a>848)mask=0;
    if(b>610)mask*=E(688,630,b);
   }
   field=mix(field,face,mask);
  }
 }
 // Clothe the same shoulder at all scales. Use the gilt thread and
 // the clasp of the close-up, with the ridge aligned to the robe below.
 float sx=1362+(x-1575)*10.5f;
 float sy=601+(y-237.7f)*10.5f;
 if(sx>=797&&sx<1768&&sy>=428&&sy<886){
  float mask=E(970,1175,sx)*E(1768,1510,sx)*E(428,592,sy)*E(882,684,sy);
  field=mix(field,smile.at(sx,sy),mask);
 }
 return field;
}
void preparePlate(){
 contours();
 auto& first=layers[0];
 first.make(layerW*density,layerH*density);
 #pragma omp parallel for schedule(dynamic,10)
 for(int j=0;j<first.h;j++)for(int i=0;i<first.w;i++)
   first.put(i,j,registered(originX+(i+.5f)/density,originY+(j+.5f)/density));
 for(int k=1;k<=4;k++){
  auto& prev=layers[k-1];auto& next=layers[k];next.make(prev.w/2,prev.h/2);
  #pragma omp parallel for
  for(int j=0;j<next.h;j++)for(int i=0;i<next.w;i++){
   int x=i*2,y=j*2;
   next.put(i,j,(prev.get(x,y)+prev.get(x+1,y)+prev.get(x,y+1)+prev.get(x+1,y+1))*.25f);
  }
 }
}
C samplePlate(float x,float y,float zoom){
 if(x<originX+2||x>=originX+layerW-2||y<originY+2||y>=originY+layerH-2)return page.at(x,y);
 float lod=clamp(log2f((density*X/float(W))/zoom),0.f,4.f);
 int hi=min(3,(int)lod);
 float s=density/float(1<<hi),a=(x-originX)*s,b=(y-originY)*s;
 return mix(layers[hi].at(a-.5f,b-.5f),layers[hi+1].at(.5f*a-.5f,.5f*b-.5f),lod-hi);
}

C pageGlass(float u,float v,float t,float zoom=1.f){
 float x=u*X,y=v*Y;int n=pane(x);
 float light=0.f;
 float grains=.052f*(noise(u*77,v*34)-.5f);
 float foam=0;
 float show=exposure(n,t);
 if(show<=0)return mount(u,v,t);
 // The original rules are only four pixels wide. Retreat just inside them
 // when traveling beyond the last frame, keeping the image on screen.
 float edge=min(min(x-996.f,1773.f-x),min(y,886.f-y));
 float rule=(n==2?E(13.64f,14.08f,t):0);
 C c=n==2?samplePlate(x,y,zoom):page.at(x,y);
 if(rule>0&&edge<6)c=mix(c,page.at(clamp(x,1001.f,1767.f),clamp(y,6.f,880.f)),rule);
 if(n==0){
  float q=E(6.4f,8.7f,t);
  light=.76f+.2f*q;
  foam=swash(x/677.f,v,t,.635f)*.77f;
  c=c+ivory*(.1f*bell((x-348.f)/85.f)*bell((y-565.f)/18.f)*(.6f+.6f*sinf(t*2.1f)));
  c=c+gold*(.27f*bell((y-135)/56)*bell((x-405)/44)*(.55f+.45f*sinf(t*2.6f)));
 }else if(n==1){
  float p=E(8.43f,9.62f,t);
  float m=.16f+.84f*E(.195f,-.18f,v-1.2f*p-.054f+(fb(u*15,v*8)-.5f)*.18f);
  light=m*(.81f+.27f*E(12.95f,11.3f,t));
  float vap=.92f*bell((v-.591f-.034f*sinf(24*u-2*t))/.097f)*vapour(u*3,v,t,.61f)+.52f*bell((v-.75f+.065f*sinf(19*u+t))/.062f)*vapour(u*2,v,t,-.33f);
  c=mix(c,ivory,vap*.88f);
  float dt=t-10.f;
  if(dt>0){
   float r=sqrtf(sq((u-.47f)*1.8f)+sq((v-.835f)*5.7f)),dr=r-.087f*dt;
   float ring=(bell(dr*320)+.4f*bell((dr+.014f)*360))*E(0,.28f,dt)*E(2.05f,.6f,dt);
   c=c+ivory*(.65f*ring);
  }
  foam=swash((x-676)/320,v,t,.771f)*.66f;
 }else{
  float e=E(11.50f,12.96f,t);
  light=(.14f+.86f*E(-.10f,.10f,1.22f*e-.02f-(x-995)/778.f+.14f*(.45f-v)+grains))*(.85f+.15f*e);
  float halo=sqrtf(sq(x-haloX)+sq((y-haloY)*rx/ry)),a=atan2f(y-haloY,x-haloX);
  float pulse=E(12.46f,13.32f,t)*E(15.35f,14.28f,t)*(.65f+.29f*sinf(t*2.5f));
  c=c+gold*((.18f*bell((halo-79.f)/10)+.31f*bell((halo-80.f)/2)*(.65f+.4f*cosf(a-t*3)))*pulse);
  c=c+ivory*(1.5f*flare(x-haloX,y-haloY+ry,22)*bell((t-13.86f)*4.5f)+1.22f*flare(x-haloX+rx,y-haloY,15)*bell((t-14.78f)*4.7f));
  float gleam=(t-12.77f)*510+950;
  c=c+gold*(sat((c.r-86)/108.f)*bell((x-gleam+.25f*y)*.012f)*.36f);
  float haze=bell((y-517)/50.f)*vapour(u*2,v,t,-.27f);
  c=mix(c,pearl,.30f*haze);
  if(x<1300)foam=swash((x-995)/304.f,v,t,.64f)*E(1311,1215,x);
  if(y>624&&x<1199)c=c+gold*(.08f*noise(x*.02f,y*.34f+t*2));
 }
 C paper=mount(u,v,t);
 c=c+ivory*foam;
 float keep=show*light;
 float luma=sat((c.r*.3f+c.g*.58f+c.b*.12f)/205.f);
 keep+=keep*(1-keep)*.64f*(luma-.33f);
 C glass=mix(paper,c,keep);
 // Traveling glint passes down the common edge as a new frame opens.
 if(n==1){
  float a=E(8.66f,8.84f,t)*E(9.58f,9.0f,t);
  glass=glass+ivory*(a*.7f*bell((x-677)*.65f)*bell((y-920*E(8.66f,9.41f,t))*0.015f));
 }
 if(n==2&&t<12.87f){
  float a=E(11.67f,11.84f,t)*E(12.53f,12.f,t);
  glass=glass+ivory*(a*.7f*bell((x-996)*.65f)*bell((y-920*E(11.66f,12.48f,t))*0.015f));
 }
 return glass;
}
// One logarithmic push, with a short carry beyond the lip reveal.
struct Push{
 float zoom,tx,ty,clock;
 Push(float t):clock(t){
  float r=E(13.8f,17.89f,t);
  float motion=.5f-.5f*cosf(3.14159265f*sat((t-13.8f)/4.09f));
  float phase=.68f*r+.32f*motion;
  zoom=expf(phase*logf(13.88f)+.098f*E(16.4f,21.25f,t));
  tx=mix(mouthX,627.f,E(0,1,phase+.112f*sinf(phase*3.14159265f)));
  ty=mix(mouthY,312.f,(1-powf(zoom,-.82f))/(1-powf(15.83f,-.82f)));
 }
 C sample(float u,float v)const{
  float x=mouthX+(u*X-tx)/zoom,y=mouthY+(v*Y-ty)/zoom;
  if(x<996)return mount(u,v,clock);
  C c=pageGlass(x/X,y/Y,clock,zoom);
  float a=632+(x-mouthX)*kPortrait,b=360+(y-mouthY)*kPortrait;
  if(a>626&&a<786&&b>305&&b<371){
   float lit=626.f+138.f*E(17.22f,19.75f,clock);
   float inside=E(630,644,a)*E(789,750,a)*E(310,336,b)*E(368,361,b);
   C src=smile.at(a,b);
   c=mix(c,src,E(lit+9,lit-2,a)*inside);
   c=c+ivory*(1.31f*E(40,153,src.r)*bell((a-lit)/10.f)*inside*E(17.1f,17.55f,clock));
  }
  if(clock>19.39f){
   float sx=u*X,sy=v*Y;
   float line=abs(fract((.77f*sx+.53f*sy)/4.23f+.11f*noise(sx*.022f,sy*.024f))-.5f)*2;
   float drift=fb(sx*.008f,sy*.008f);
   float m=E(19.39f,22.35f,clock);
   float hatch=E(-.08f,.045f,m*1.65f+(u*.68f+v*.32f)*.68f+.37f*drift-.91f-line*.56f);
   c=mix(c,black,hatch*E(19.4f,20.25f,clock));
  }
  return c;
 }
};
C room(float u,float v,float t){
 float x=u*887,y=v*443;
 float heat=.79f+.11f*sin(12*t)+.08f*sin(19*t+.23f)+.065f*sinf(32*t);
 C c=atlas.at(x,y)*.80f+gold*(heat*bell((x-384)/76)*bell((y-270)/81)*.3f);
 c=c+ivory*(heat*.84f*bell((x-384)/6)*bell((y-264)/16));
 int py=int((v-.23f)*650),px=int((u-.673f)*1300+218);
 if(px>=0&&py>=0&&px<443&&py<443){
  int i=px+py*X;float alpha=cast.px[4*i+3]/255.f;
  c=mix(c,cast.p(i)*1.12f,alpha);
 }
 return c;
}
void dust(vector<C>&buf,float t,int frame){
 for(int j=0;j<103;j++){
  float z=.15f+.85f*rng(j,743),g=rng(j,233);
  float u=fract(rng(j,800)+.063f*z*sinf(.7f*t+45*g)+t*.017f*z);
  float v=fract(rng(j,544)-t*.056f*z+.023f*cosf(t*1.7f+12*g));
  float px=u*W,py=v*H,f=.2f+1.1f*z*z*(j%3==0?2:1);
  float opacity=sq(.48f+.45f*sinf(t*1.64f+60*g))*.55f;
  if(t<6.31f)opacity*=E(.05f,.45f,v)*E(.73f,.35f,v);
  else if(t<16.55f)opacity*=E(6.7f,7.8f,t)*E(15.2f,14.6f,t)*(.32f+.68f*exposure(pane(u*X),t));
  else if(t<22.75f)opacity*=E(16.8f,17.4f,t)*E(20.6f,19.6f,t);
  for(int y=max(0,(int)py-7);y<=min((int)py+7,H-1);y++)for(int x=max((int)px-7,0);x<=min((int)px+7,W-1);x++){
   float d=(sq(x-px)+sq(y-py))/(f*f);
   buf[y*W+x]=buf[y*W+x]+ivory*(opacity*expf(-d));
  }
 }
}
void render(int frame){
 float t=frame/24.f;Camera cam(t);Push lens(t);
 if(t<7.64f)reflect(cam);
 vector<C> buf(W*H);vector<B> out(W*H*3);
 #pragma omp parallel for schedule(dynamic,8)
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
  float u=(i+.5f)/W,v=(j+.5f)/H;
  C c=black;
  if(t<7.64f)c=sea(u,v,cam);
  if(t>=6.2f&&t<22.75f){
   float m=E(0.f,1.f,(t-6.2f)/1.42f);
   C glass=t<=13.8f?pageGlass(u,v,t):lens.sample(u,v);
   if(t<7.64f)m=E(-.17f,.17f,1.4f*m-.2f-u);c=mix(c,glass,m);
  }else if(t>=22.75f)c=room(u,v,t);
  buf[j*W+i]=c;
 }
 dust(buf,t,frame);
 float fade=E(.47f,2.45f,t)*(t<22.75f?E(22.18f,21.32f,t):E(25.5f,25.12f,t));
 #pragma omp parallel for
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
  int p=j*W+i;
  float u=(i+.5f)/W,v=(j+.5f)/H;
  float vig=sat(1.104f-.40f*(sq(u-.5f)*2.5f+sq(v-.5f)*1.92f));
  float grit=(rng(i+frame*17,j*239+frame*13)-.5f)*4.8f;
  C c=(buf[p]*vig+C{grit,grit,grit})*fade;
  int q=3*p;for(float a:{c.r,c.g,c.b})out[q++]=B(clamp(a+.5f,0.f,255.f));
 }
 if(fwrite(out.data(),1,out.size(),stdout)!=out.size())exit(2);
}
int main(int argc,char**argv){
 sky.load("sky.rgb");smile.load("smile.rgb");page.load("page.rgb");atlas.load("atlas.rgb");cast.load("cast.rgba",4);
 for(int i=0;i<512*512;i++)rnd[i]=rng(131,i);
 preparePlate();
 if(argc==2)render(roundf(atof(argv[1])*24));
 else for(int i=argc>2?atoi(argv[1]):0;i<(argc>2?atoi(argv[2]):612);i++)render(i);
}
