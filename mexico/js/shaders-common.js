// GLSL shared by every year: noise, moving the instances, and what each material looks like before lighting.
const G_HEAD=`precision highp float;precision highp int;
#define PI 3.14159265
`;
const G_NOISE=`
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p,int o){float s=0.,a=.5;for(int i=0;i<o;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
float bayer4(ivec2 p){int x=p.x&3,y=p.y&3;int v=((x^y)&1)*8+((x&1)*4)+(((x>>1)^(y>>1))&1)*2+((x>>1)&1);return (float(v)+.5)/16.;}
`;
// Instances: iP = position + heading, iS = scale + a random number that picks colours and timing
const VS_WORLD=(def='')=>G_HEAD+def+`
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aT;layout(location=3)in vec4 aC;layout(location=4)in float aM;
layout(location=5)in vec4 iP;layout(location=6)in vec4 iS;
uniform mat4 uVP;uniform float uT;uniform vec4 uAnim; // spin, bob, flap, hover
uniform vec2 uSnap;
out vec3 vP,vN,vL,vLN;out vec2 vT;out vec4 vC;flat out float vM,vS;flat out vec2 vH;
#ifdef LOWPOLY
out vec3 vLit;out vec3 vAff;uniform vec3 uSun,uSunC,uAmb,uGnd;uniform vec4 uTorch[4];
#endif
void main(){vec3 p=aP,n=aN;float sd=iS.w,hd=iP.w;
  if(aM==24.){float L=p.x/max(aT.x,.001),w=L>10.?2.6:6.5,k=aT.x*7.-uT*w+sd*6.;p.z+=sin(k)*aT.x*L*.055;p.x-=aT.x*aT.x*L*.05;p.y-=aT.x*aT.x*L*.07*(1.+.3*sin(uT*1.7+sd*9.));n=normalize(vec3(-cos(k)*.42*sqrt(aT.x),.05,1.));}
  if(aM>42.5&&aM<48.5){float k=uT*(3.+2.5*fract(sd*7.3))+sd*50.;p.y+=max(0.,sin(k))*.11;p.x+=sin(uT*1.6+sd*31.)*.05*p.y;}
  if(aM==5.||aM==29.&&p.y>1.){float k=sin(uT*1.4+iP.x*.31+iP.z*.17+p.y*.6);p.x+=k*.012*p.y;p.z+=k*.007*p.y;}
  if(aM==25.){float k=uT*3.1+aT.x*1.7+sd*6.;p.z+=sin(k)*.28*(1.-aT.y);n=normalize(vec3(cos(k)*.15,.15,1.));}
  if(uAnim.z>0.)p.y+=sin(uT*uAnim.z+sd*21.)*aT.x*.42;
  p*=iS.xyz;n/=max(iS.xyz,.001);n=dot(n,n)>1e-8?normalize(n):vec3(0.,1.,0.);hd+=uAnim.x*uT+uAnim.x*sd*6.;p.y+=sin(uT*.9+sd*17.)*uAnim.y+sin(uT*2.1+sd*9.)*uAnim.w;
  float c=cos(hd),s=sin(hd);vL=p;vLN=n;vH=vec2(c,s);
  vP=vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x)+iP.xyz;vN=vec3(c*n.x+s*n.z,n.y,c*n.z-s*n.x);vT=aT;vC=aC;vM=aM;vS=sd;gl_Position=uVP*vec4(vP,1.);
#ifdef LOWPOLY
  LIGHTV(vP,vN,aC.a,aM)
  vec4 q=gl_Position;if(q.w>0.){q.xy=floor(q.xy/q.w*uSnap+.5)/uSnap*q.w;gl_Position=q;}vAff=vec3(aT*q.w,q.w);
#endif
}`;
// The plane: one mesh whose moving parts turn about their hinges. Local x points left, z forward.
const VS_PLANE=(def='')=>G_HEAD+def+`
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aT;layout(location=3)in vec4 aC;layout(location=4)in float aM;
uniform mat4 uVP,uM;uniform float uT;uniform vec4 uCtl;uniform vec2 uProp;uniform vec2 uSnap; // ailerons, elevator, rudder, head ; propeller angle, hide blades
out vec3 vP,vN,vL,vLN;out vec2 vT;out vec4 vC;flat out float vM,vS;flat out vec2 vH;
#ifdef LOWPOLY
out vec3 vLit;out vec3 vAff;uniform vec3 uSun,uSunC,uAmb,uGnd;uniform vec4 uTorch[4];
#endif
void rot(inout vec2 a,float t){float c=cos(t),s=sin(t);a=vec2(c*a.x-s*a.y,s*a.x+c*a.y);}
void hinge(inout vec3 p,inout vec3 n,vec2 o,float t){vec2 q=p.yz-o;rot(q,t);p.yz=q+o;rot(n.yz,t);}
void main(){vec3 p=aP,n=aN;int k=int(aT.x+.5);vL=p;
  if(k==1){if(uProp.y>.5)p*=0.;rot(p.xy,uProp.x);rot(n.xy,uProp.x);}
  if(k==2)hinge(p,n,vec2(1.40+abs(p.x)*.028,.40),-uCtl.x);if(k==3)hinge(p,n,vec2(1.40+abs(p.x)*.028,.40),uCtl.x);
  if(k==4)hinge(p,n,vec2(.2,-2.87),uCtl.y);if(k==5){p.z+=3.;rot(p.xz,uCtl.z);p.z-=3.;rot(n.xz,uCtl.z);}if(k==6){p.z+=.64;rot(p.xz,uCtl.w);p.z-=.64;rot(n.xz,uCtl.w);}
  if(k==7){rot(p.xz,uProp.x*.62);rot(n.xz,uProp.x*.62);}if(k==8){p.yz-=vec2(.42,-3.3);rot(p.yz,uProp.x);p.yz+=vec2(.42,-3.3);}
  vLN=n;vP=(uM*vec4(p,1.)).xyz;vN=mat3(uM)*n;vN=dot(vN,vN)>1e-8?normalize(vN):vec3(0.,1.,0.);vT=aT;vC=aC;vM=aM;vS=.5;vH=vec2(1,0);gl_Position=uVP*vec4(vP,1.);
#ifdef LOWPOLY
  LIGHTV(vP,vN,aC.a,aM)
  vec4 q=gl_Position;if(q.w>0.){q.xy=floor(q.xy/q.w*uSnap+.5)/uSnap*q.w;gl_Position=q;}vAff=vec3(aT*q.w,q.w);
#endif
}`;
const FS_IN=`in vec3 vP,vN,vL,vLN;in vec2 vT;in vec4 vC;flat in float vM,vS;flat in vec2 vH;
uniform float uT;uniform vec3 uCam;uniform vec4 uClip;uniform sampler2D tAtlas;uniform vec3 uStone;uniform vec3 uCrowd[4];uniform int uYear;
`;
// Base colour of every material. a = opacity, glow = light it gives off, gl = gloss
const G_ALBEDO=`
float ss(float d){float w=fwidth(d)*.7+1e-5;return smoothstep(-w,w,d);}
vec3 lively(float s){int i=int(fract(s*3.71)*6.);return i==0?vec3(.93,.10,.36):i==1?vec3(1.,.72,.05):i==2?vec3(.05,.52,.75):i==3?vec3(.10,.55,.25):i==4?vec3(.90,.28,.06):vec3(.45,.12,.55);}
// step-fret, the greca of Mitla: a hook and a stair on a 12 by 8 grid
float greca(vec2 p){p=vec2(fract(p.x)*12.,clamp(p.y,0.,.999)*8.);int x=int(p.x),y=int(p.y);int r=y==7?4080:y==6?2065:y==5?3027:y==4?2647:y==3?2775:y==2?2579:y==1?3057:2048;return float((r>>(11-x))&1);}
vec4 albedo(int m,vec2 uv,vec3 L,vec3 P,float sd,vec3 tn,out float glow,out float gl){
  glow=0.;gl=.15;vec3 c=vec3(.5);float a=1.;
  if(m==0||m==49){c=m==0?uStone:vec3(.56,.52,.47);}
  if(m==1)c=vec3(.60,.10,.055);
  if(m==2){float s=fract(uv.y/.55);c=uStone*mix(.62,1.08,smoothstep(.0,.35,s));}
  if(m==3)c=vec3(.012,.010,.012);
  if(m==4)c=vec3(.33,.19,.10)*(.8+.4*h21(floor(L.xz*vec2(6.,1.5))));
  if(m==5){c=mix(vec3(.10,.26,.05),vec3(.25,.42,.08),tn.r*tn.g)*mix(vec3(1),vec3(1.25,1.05,.6),fract(sd*5.)*.5);if(uv.y>1.5){float y=uv.y-2.;float s=abs(fract(uv.x*14.)-.5);a=step(.12+.55*pow(abs(y-.5)*2.,2.),s+.22);c=vec3(.16,.36,.08);}}
  if(m==6)c=mix(vec3(1.,.36,.01),vec3(1.,.62,.02),tn.g);
  if(m==7){c=vec3(1.,.66,.16);gl=.95;}
  if(m==8){c=vec3(1.,.45,.08);glow=1.;if(uYear<2004||uYear==2076){float y=uv.y,t=floor(uT*8.),n=h21(vec2(floor(y*5.),t+floor(sd*50.)))-.5,x=abs(uv.x*2.-1.+n*.5*y);a=step(x,(1.-y)*(.42+1.15*sqrt(y)));c=mix(vec3(1.,.30,.02),vec3(1.,.80,.22),step(x,(.62-y)*.8));}}
  if(m==9){c=vec3(.52,.075,.04);float f=1.-ss(min(uv.y,1.-uv.y)-.16);float u=fract(uv.x/2.3)-.5;vec2 q=vec2(u*2.3,(uv.y-.5)*2.3);float r=length(q);float d=ss(.62-r)-ss(.46-r)+ss(.27-r);c=mix(c,vec3(.86,.80,.68),max(f,clamp(d,0.,1.)));}
  if(m==10){float g=greca(vec2(uv.x/3.2,uv.y*1.16-.08));float e=1.-ss(min(uv.y,1.-uv.y)-.07);float w=clamp(1.2-fwidth(uv.x)*3.,0.,1.);g=mix(.45,g,w);c=mix(vec3(.50,.07,.04),vec3(.88,.82,.70),max(g,e));}
  if(m==12)c=vec3(.17,.115,.07);
  if(m==13){c=uStone;float y=mod(P.y,2.6);if(uYear!=2004){c=mix(c,vec3(.58,.08,.045),ss(y-.5)*ss(1.15-y));c=mix(c,vec3(.86,.80,.68),ss(y-1.15)*ss(1.4-y)+ss(y-.25)*ss(.5-y));}}
  if(m==14)c=vec3(.27,.19,.12);
  if(m==15)c=vec3(.80,.74,.63);
  if(m==16){c=vec3(.93,.84,.68);glow=.55*smoothstep(.45,1.,uv.y);}
  if(m==17)c=lively(sd);
  if(m==18){int i=int(fract(sd*7.)*3.);vec2 q=vec2((float(i)+1.+uv.x)*.25,.25*(1.-uv.y));c=texture(tAtlas,q).rgb;}
  if(m==19)c=mix(lively(sd+.31),vec3(.93),step(.5,fract(uv.y*6.)));
  if(m==20)c=vec3(.62,.23,.10)*(.72+.42*abs(sin(uv.x*9.)))*(.85+.3*h21(floor(uv*vec2(3.,2.))));
  if(m==21){float s=fract(sd*9.1);c=sd>.295&&sd<.305?vec3(.80,.52,.42):s<.25?vec3(.90,.62,.22):s<.45?vec3(.86,.42,.40):s<.7?vec3(.90,.86,.76):s<.85?vec3(.42,.60,.66):vec3(.78,.36,.20);if(P.y<1.3&&!(sd>.295&&sd<.305))c=vec3(.55,.12,.08);}
  if(m==22){vec2 g=abs(fract(vec2(uv.x*1.0,uv.y*5.))-.5);float w=fwidth(uv.y)*3.;a=max(step(.40,max(g.x,g.y)),step(.3,w)*.35);c=vec3(.80,.74,.60);if(a<.3)a=0.;}
  if(m==23){c=vec3(.95,.93,.90);float k=atan(L.x,L.z);vec2 q=vec2(k*3.,L.y*6.);float d=length(fract(q)-.5);if(L.y>.25)c=mix(c,lively(floor(q.x)*.13+floor(q.y)*.37),ss(.24-d));}
  if(m==24){c=uv.x<.3333?vec3(.0,.28,.14):uv.x<.6667?vec3(.93):vec3(.70,.02,.05);vec2 q=(uv-vec2(.5,.5))*vec2(1.75,1.)/.62+.5;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.&&uv.x>.3333&&uv.x<.6667){vec4 e=texture(tAtlas,vec2(q.x,1.-q.y)*.25);c=mix(c,e.rgb,e.a);}}
  if(m==25){c=lively(tn.r*.9+tn.g*.31+.07);vec2 q=vec2(fract(uv.x),uv.y);float lod=fwidth(uv.x)*9.;
    float hole=0.;vec2 g=fract(q*vec2(7.,6.))-.5;float bd=min(q.x,1.-q.x);if(bd<.16||q.y>.86)hole=step(length(g),.27);vec2 r=(q-vec2(.5,.52))*vec2(1.,1.12);float an=atan(r.y,r.x),l=length(r);hole=max(hole,step(l,.27+.07*cos(an*8.))*step(.17+.03*cos(an*8.),l));hole=max(hole,step(l,.07));
    if(q.y<.10+.06*abs(sin(uv.x*PI*5.)))a=0.;if(lod<1.6)a*=1.-hole;}
  if(m==26){float k=floor(uv.x*12.);float s=fract(sd*5.);if(s<.5)c=mod(k,3.)<.5?vec3(.0,.36,.18):mod(k,3.)<1.5?vec3(.95):vec3(.78,.03,.06);else c=mod(k,2.)<.5?lively(sd):lively(sd+.27);if(uv.y>.42&&uv.y<.5)c=vec3(.97,.80,.2);}
  if(m==27)c=uYear==2004?vec3(.66,.58,.46):vec3(.36,.29,.22);
  if(m==28)c=vec3(.20,.31,.09);
  if(m==29){c=uv.y>=0.&&L.y>1.7?vec3(.17,.36,.17):vec3(.25,.42,.30);}
  if(m==30)c=vec3(.66,.025,.03);
  if(m==31)c=vec3(.88,.84,.76);
  if(m==32){c=vec3(.62,.62,.64);gl=.9;}
  if(m==33){c=vec3(.55,.66,.70);gl=1.;}
  if(m==34)c=vec3(.23,.13,.07);
  if(m==35)c=vec3(.0,.30,.15);
  if(m==36){c=vec3(.50,.28,.12);gl=.7;}
  if(m==37)c=vec3(.72,.47,.33);
  if(m==39){c=vec3(.16,.16,.17);gl=.6;}
  if(m==40){ // fabric: the wings carry green, white and red; the rudder too
    vec3 g=vec3(.0,.27,.13),w=vec3(.90,.87,.80),r=vec3(.66,.02,.035);float x=L.x;
    if(uv.x>4.5&&uv.x<5.5)c=L.z>-3.17?g:L.z>-3.34?w:r;
    else if(L.z<-2.){c=abs(x)>.82?(x>0.?g:r):w;}
    else{c=x>1.18?g:x<-1.18?r:w;float e=min(abs(x-1.18),abs(x+1.18));c=mix(vec3(.90,.62,.16),c,ss(e-.045));
      vec2 q=vec2(x,L.z-(L.y>.5?.74:.38));float l=length(q);if(L.y>.5){float an=atan(q.y,q.x);float s=ss(.27-l)+ss(.44+.07*cos(an*12.)-l)*ss(l-.33);c=mix(c,vec3(.85,.52,.08),clamp(s,0.,1.));}}}
  if(m==41){c=L.x>1.?vec3(1.,.05,.03):L.x<-1.?vec3(.05,1.,.25):vec3(1.);glow=1.;}
  if(m==42)c=vec3(.02);
  if(m==43)c=mix(vec3(.05,.06,.10),vec3(.22,.18,.15),fract(sd*13.7));
  if(m==44){float s=fract(sd*17.3);c=s<.55?uCrowd[0]:s<.78?uCrowd[1]:s<.92?uCrowd[2]:uCrowd[3];c*=.8+.35*fract(sd*91.);}
  if(m==45)c=mix(vec3(.55,.33,.20),vec3(.30,.17,.10),fract(sd*37.1));
  if(m==46)c=fract(sd*23.)<.3?vec3(.80,.70,.48):fract(sd*23.)<.42?uCrowd[0]:vec3(.03,.022,.02);
  if(m==47){float i=floor(fract(sd*11.3)*8.);vec2 q=vec2((mod(i,4.)+uv.x)*.25,.25+(floor(i/4.)+1.-uv.y)*.15625);c=texture(tAtlas,q).rgb;}
  if(m==48){float i=floor(fract(sd*5.3)*4.);c=texture(tAtlas,vec2(uv.x,.5625+(i+1.-uv.y)*.109375)).rgb;}
  if(m==50){c=vec3(.40,.15,.11);if(uv.y>0.&&uv.y<1.&&uv.x>.5){vec2 q=vec2(fract(uv.x/2.9)-.5,uv.y);float x=abs(q.x)*2.9;for(int i=0;i<3;i++){float y0=i==0?.05:i==1?.40:.72,y1=i==0?.30:i==1?.64:.92;float o=ss(.80-x)*ss(q.y-y0+.02)*ss(y1+.025-q.y),w=ss(.50-x)*ss(q.y-y0)*ss(y1-q.y);c=mix(c,vec3(.72,.67,.58),o);c=mix(c,vec3(.03,.03,.04),w);if(uYear==2024||uYear==2018)glow+=w*step(.45,h21(vec2(floor(uv.x/2.9),float(i)+sd)))*(uYear==2024?.55:.3);}float b=ss(.012-abs(q.y-.355))+ss(.012-abs(q.y-.68));c=mix(c,vec3(.72,.67,.58),clamp(b,0.,1.));}}
  if(m==51){c=vec3(.42,.20,.10);gl=.5;}
  if(m==52){c=lively(sd+floor(uv.y*5.)*.27);if(uv.y>1.1)c=vec3(.95,.90,.80);glow=.10;}
  if(m==53){float x=abs(L.x);c=x<1.25?vec3(.90,.87,.80):L.x>0.?vec3(.0,.30,.14):vec3(.68,.02,.035);if(uv.y>.52&&uv.y<.86&&x>.55)c=mix(c,x<1.25?vec3(.62,.03,.04):vec3(.95,.72,.25),greca(vec2(x*.62,(uv.y-.54)/.30)));if(abs(x-1.25)<.05||uv.y<.07)c=vec3(.90,.62,.16);gl=.45;}
  if(m==54){c=vec3(.022,.026,.036);gl=.92;float y=(L.y+.02)/.30;if(y>0.&&y<1.&&L.z<1.9){float g=greca(vec2(-L.z*.85,y));c=mix(c,vec3(.05,.95,.58),g);glow=g*.45;}}
  if(m==55){c=vec3(.03,.80,.45);glow=.5;}
  if(m==57){c=mix(vec3(1.,.30,.05),vec3(1.,.85,.45),smoothstep(-4.3,-3.3,L.z));glow=.55;}
  if(m==58){float r=uv.y*5.+.5*mod(floor(L.x*4.5),2.),f=fract(r),h=h21(vec2(floor(L.x*4.5),floor(r)));c=mix(vec3(.0,.34,.20),vec3(.02,.42,.52),h);c=mix(c,vec3(.25,.85,.35),smoothstep(.55,.9,f)*.7);if(uv.y>.80)c=mix(vec3(.80,.05,.06),vec3(1.,.66,.12),step(.93,uv.y));c*=.75+.5*smoothstep(.0,.25,abs(fract(L.x*4.5)-.5));gl=.55;if(uYear==2076||uYear==1976)c=uv.y>.80?vec3(.70,.05,.04):mod(floor(uv.y*5.),2.)<.5?vec3(.01,.22,.22):vec3(.10,.22,.03);}
  if(m==59){vec2 q=L.xz*2.5;q.x+=.5*mod(floor(q.y),2.);vec2 i=floor(q),f=fract(q)-.5-(h22(i)-.5)*.35;float r=length(f*vec2(1.,.85)),k=.26+.08*h21(i+3.);c=vec3(.86,.50,.11);if(r<k)c=vec3(.50,.24,.05);if(abs(r-k)<.085&&fract(atan(f.y,f.x)*.8+h21(i))>.16)c=vec3(.025,.018,.015);if(L.y<-.12)c=vec3(.88,.78,.58);gl=.4;}
  if(m==61){vec2 q=vec2(atan(L.x,L.y+.2)*4.5,L.z*5.);q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q)-.5;float h=h21(floor(q));c=mix(vec3(.02,.62,.22),vec3(.02,.56,.62),clamp(h*.6+L.y*.5,0.,1.));c*=.80+.6*smoothstep(.5,.1,length(f+vec2(0.,.2)));if(L.y<-.22)c=vec3(.86,.80,.66);if(L.z>.75&&L.z<2.25&&L.y<-.02&&L.y>-.62)c=mix(vec3(.72,.01,.10),vec3(1.,.16,.22),h);if(L.z<-1.5&&L.z>-2.15)c=L.z>-1.72?vec3(.0,.28,.13):L.z>-1.93?vec3(.9,.87,.8):vec3(.68,.02,.035);if(uYear==2076||uYear==1976)c=L.y<-.1&&L.z>.7?vec3(.70,.05,.04):L.y<-.22?vec3(.86,.72,.48):vec3(.01,.22,.22);gl=.42;}
  if(m==62){float r=length(L.xz);c=r>3.02?vec3(.70,.02,.04):r>2.78?vec3(.92):r>2.54?vec3(.0,.32,.15):vec3(.34,.33,.31);gl=.25;}
  if(m==60){vec2 q=vec2(atan(L.x,L.y-.05)*3.2,L.z*8.);q.x+=.5*mod(floor(q.y),2.);float h=h21(floor(q)+floor(L.y*5.));c=mix(vec3(.02,.46,.44),vec3(.10,.72,.62),h);if(h>.90)c=vec3(.95,.70,.22);vec2 f=abs(fract(q)-.5);if(max(f.x,f.y)>.45)c*=.35;if(L.y<-.10&&L.z>2.2)c=vec3(.72,.05,.05);gl=.7;if(uYear==2076||uYear==1976)c=vec3(.01,.22,.22);}
  if(m==63){float u=fract(sd*7.7);vec3 k=u<.3?vec3(.80,.03,.05):u<.55?vec3(.02,.22,.62):u<.78?vec3(.02,.42,.22):vec3(.95,.62,.03);c=L.y>.86?vec3(.90):k;if(L.y>-.28&&L.y<.74){float q=max(abs(L.x),abs(L.z))>.9?min(abs(L.x),abs(L.z)):1.;c=vec3(.03,.05,.07);gl=.95;if(abs(q)<.035||q>.80)c=k;}if(abs(L.y+.42)<.05)c=vec3(.92);if(gl<.5)gl=.6;}
  if(m==64){vec2 q=uv-.5;float s=fract(sd*13.7),r=length(q),an=atan(q.y,q.x);vec3 A=lively(sd),B=lively(sd+.37),C=lively(sd+.71);c=vec3(.56,.54,.51);
    if(s<.86){c=A;s*=.767;if(s<.2){float f=.30+.10*cos(an*8.);c=mix(c,B,ss(f-r));c=mix(c,vec3(.95,.88,.70),ss(.15-r));c=mix(c,C,ss(.08-r));}else if(s<.34){c=mix(c,B,step(.5,fract((q.x+q.y)*3.)));c=mix(c,vec3(.95,.9,.8),ss(.26-abs(q.x)-abs(q.y)));c=mix(c,C,ss(.16-abs(q.x)-abs(q.y)));}else if(s<.48){float k=abs(fract(an*12./6.283)-.5)*2.;c=mix(c,vec3(1.,.70,.10),ss(.40-.14*k-r));c=mix(c,vec3(.85,.10,.06),ss(.20-r));c=mix(c,vec3(.97,.90,.72),ss(.11-r));}
      else if(s<.58){vec2 e=vec2(abs(q.x)-.13,q.y-.04);c=mix(c,vec3(.95,.93,.88),ss(.33-length(q*vec2(1.,.92))));c=mix(c,B,ss(.10-length(e)));c=mix(c,vec3(.05),ss(.055-length(e)));c=mix(c,C,ss(.045-length(q-vec2(0.,-.07))));c=mix(c,vec3(.08),step(abs(q.y+.19),.012)*step(abs(q.x),.14));}
      else c=mix(c,vec3(.95,.90,.78),greca(vec2(uv.x*1.5,fract(uv.y*2.)))*step(.06,fract(uv.y*2.)));}
    c=c*c*.6+c*.45;c*=.80+.25*vn(uv*9.+sd*40.);}
  if(m==65){gl=.75;c=vec3(.86,.87,.88);if(L.y<1.05)c=vec3(.40,.02,.10);if(abs(L.y-1.12)<.06)c=vec3(.80,.62,.28);if(L.y<.50)c=vec3(.0,.24,.14);if(L.y>1.32&&L.y<2.12){c=vec3(.03,.04,.055);gl=1.;if(abs(L.x)>1.2&&fract(L.z*.52)<.09){c=vec3(.86,.87,.88);gl=.75;}}if(L.z>4.3&&L.y>1.0&&L.y<2.5){c=vec3(.02,.03,.04);gl=1.;}if(L.y>2.75)c=vec3(.55);if(L.z>5.0&&L.y<.95&&L.y>.68&&abs(L.x)>.4){c=vec3(1.,.95,.8);glow=.8;}}
  if(m==66)c=vec3(.50,.49,.47);
  if(m==67){float s=fract(sd*9.1);c=s<.30?vec3(.46,.45,.44):s<.40?vec3(.58,.30,.20):s<.50?vec3(.86,.52,.16):s<.60?vec3(.80,.28,.30):s<.70?vec3(.16,.50,.62):s<.80?vec3(.30,.58,.34):s<.90?vec3(.84,.74,.50):vec3(.62,.36,.58);
    if(s<.40){vec2 b=vec2(uv.x*2.4,uv.y*4.5);b.x+=.5*mod(floor(b.y),2.);vec2 f=abs(fract(b)-.5);if(fwidth(b.y)<.6)c*=1.-.35*step(.43,max(f.x,f.y));}
    float ly=L.y<-.2?9.:fract(L.y/2.85)*2.85;vec2 w=vec2(abs(fract(uv.x/1.85)-.5)*1.85,ly);if(abs(vLN.y)<.5){if(w.x<.52&&w.y>.95&&w.y<2.15)c=vec3(.80,.78,.72);if(w.x<.43&&w.y>1.04&&w.y<2.06){c=vec3(.04,.055,.07);gl=.9;if(w.x<.03||abs(w.y-1.55)<.03)c=vec3(.5);}}}
  if(m==69){c=vec3(.045,.045,.05);float x=abs(L.x);if(x>5.6){c=vec3(.40,.39,.37);if(x<5.85)c=vec3(.80,.62,.10);}if(x<.09&&fract(L.z/6.)<.55)c=vec3(.90,.62,.08);if(abs(x-4.9)<.07)c=vec3(.72);c*=.85+.3*h21(floor(P.xz*7.));}
  if(m==70){c=vec3(.80,.82,.84);gl=.55;}
  if(m==68){c=fract(sd*5.3)<.72?vec3(.022,.022,.025):vec3(.80,.72,.56);gl=.55;if(abs(fract(L.y*3.3)-.5)>.42)c*=1.7;}
  return vec4(c,a);}
`;
const CLIP=`if(dot(vP,uClip.xyz)+uClip.w<0.)discard;`;
// Lettering and the emblem of the flag, drawn once per place
function drawAtlas(year){const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');x.clearRect(0,0,1024,1024);
  // simplified coat of arms: eagle on a cactus, half wreath below
  // the store editions fly a plain tricolour
  if(!window.TIENDA){x.save();x.translate(128,122);x.lineCap='round';x.lineJoin='round';const P=(col,f)=>{x.fillStyle=x.strokeStyle=col;x.beginPath();f();};
  P('#5b7d3a',()=>x.arc(0,8,84,.12*PI,.88*PI));x.lineWidth=13;x.stroke();P('#3f6b2c',()=>{for(let i=0;i<=12;i++){const a=.1*PI+.8*PI*i/12;x.moveTo(Math.cos(a)*84,8+Math.sin(a)*84);x.ellipse(Math.cos(a)*84,8+Math.sin(a)*84,12,6,a+(i<6?-.9:.9),0,TAU)}});x.fill();P('#b8232f',()=>{x.moveTo(-10,92);x.lineTo(10,92);x.lineTo(14,108);x.lineTo(0,101);x.lineTo(-14,108)});x.fill();
  P('#5f8f4a',()=>{x.ellipse(0,64,10,18,0,0,TAU);x.moveTo(-14,56);x.ellipse(-24,52,8,13,-.7,0,TAU);x.moveTo(24,52);x.ellipse(24,52,8,13,.7,0,TAU)});x.fill();
  P('#6b4522',()=>{x.moveTo(4,46);x.bezierCurveTo(30,40,34,2,18,-22);x.bezierCurveTo(10,-34,-8,-40,-20,-34);x.bezierCurveTo(-30,-29,-28,-18,-20,-14);x.bezierCurveTo(-14,8,-18,34,4,46)});x.fill();P('#7d532b',()=>{x.moveTo(12,-20);x.bezierCurveTo(28,-66,54,-72,70,-60);x.bezierCurveTo(66,-30,62,8,34,34);x.bezierCurveTo(22,22,14,4,12,-20)});x.fill();P('#8a5f33',()=>{x.moveTo(-14,-12);x.bezierCurveTo(-34,-48,-58,-50,-70,-38);x.bezierCurveTo(-60,-14,-44,10,-14,16)});x.fill();
  x.lineWidth=3;P('#4a2f16',()=>{for(let i=0;i<4;i++){x.moveTo(22+i*7,-18-i*6);x.lineTo(34+i*9,16-i*12);x.moveTo(-26-i*8,-16-i*4);x.lineTo(-22-i*8,2-i*6)}});x.stroke();P('#d9a11d',()=>{x.moveTo(-24,-30);x.lineTo(-44,-24);x.lineTo(-26,-18)});x.fill();x.lineWidth=6;P('#3f7f4d',()=>{x.moveTo(-46,-26);x.bezierCurveTo(-62,-10,-34,0,-48,16);x.bezierCurveTo(-58,30,-30,34,-14,40)});x.stroke();P('#fff',()=>x.arc(-20,-27,3,0,TAU));x.fill();x.restore()}
  // boat arches
  [['VIVA','MÉXICO','#c8102e','#ffd23f','#006847'],['LUPITA','','#e0157a','#fff2b0','#1273b8'],['XÓCHITL','','#0b7a3b','#ffe24a','#d1205a']].forEach(([a,b,bg,fg,ed],i)=>{const X=256+i*256;x.fillStyle=ed;x.fillRect(X,0,256,256);const g=x.createRadialGradient(X+128,250,20,X+128,250,240);g.addColorStop(0,'#ffcf3a');g.addColorStop(.45,bg);g.addColorStop(1,ed);x.fillStyle=g;x.fillRect(X,0,256,256);
    for(let k=0;k<13;k++){const A=PI*(k+.5)/13;x.fillStyle=['#ffd23f','#ff5fa2','#ffffff','#ff7a1a'][k%4];x.beginPath();for(let p=0;p<6;p++){const q=p/6*TAU,r=11;x.moveTo(X+128+Math.cos(A)*98,240-Math.sin(A)*176);x.arc(X+128+Math.cos(A)*98+Math.cos(q)*r,240-Math.sin(A)*176+Math.sin(q)*r*1.4,8,0,TAU)}x.fill()}
    x.textAlign='center';x.textBaseline='middle';x.lineWidth=12;x.strokeStyle='#3a0b16';x.fillStyle=fg;const T=(t,y,s)=>{x.font='900 '+s+'px "Alfa Slab One",Rockwell,Georgia,serif';x.strokeText(t,X+128,y,176);x.fillText(t,X+128,y,176)};b?(T(a,150,50),T(b,205,54)):T(a,188,58)});
  const text={2006:{s:['VOTO|POR|VOTO','CASILLA|POR|CASILLA','RECUENTO','VOTO|POR|VOTO','¡CUENTEN|LOS VOTOS!','JULIO|2006','VOTO|POR|VOTO','CASILLA|POR|CASILLA'],b:['VOTO POR VOTO, CASILLA POR CASILLA','POR EL RECUENTO TOTAL','VOTO POR VOTO, CASILLA POR CASILLA','CIUDAD DE MÉXICO · 30 DE JULIO DE 2006'],bg:['#ffd400','#ffffff','#111111','#ffe45c'],fg:['#111111','#c01818','#ffd400','#111111']},
    2018:{s:['¡SÍ|SE PUDO!','MÉXICO','1 DE JULIO','2018','¡VIVA|MÉXICO!','¡SÍ|SE PUDO!','AMLO','MÉXICO'],b:['¡SÍ SE PUDO!','1 DE JULIO DE 2018','¡VIVA MÉXICO!','CIUDAD DE MÉXICO · ZÓCALO'],bg:['#7a1530','#ffffff','#ffffff','#7a1530'],fg:['#ffffff','#7a1530','#1c1c1c','#f3d9a4']},
    2024:{s:['PRIMERA|PRESIDENTA','PRESIDENTA','2 DE JUNIO','2024','¡VIVA|MÉXICO!','PRIMERA|PRESIDENTA','CLAUDIA','MÉXICO'],b:['PRIMERA PRESIDENTA DE MÉXICO','2 DE JUNIO DE 2024','¡VIVA MÉXICO!','CIUDAD DE MÉXICO · ZÓCALO'],bg:['#6b1a4a','#ffffff','#8a1538','#ffffff'],fg:['#ffffff','#6b1a4a','#ffffff','#8a1538']}}[year];
  if(text){x.textAlign='center';x.textBaseline='middle';text.s.forEach((t,i)=>{const X=(i%4)*256,Y=256+Math.floor(i/4)*160,k=i%4;x.fillStyle=text.bg[k];x.fillRect(X,Y,256,160);x.fillStyle=text.fg[k];const L=t.split('|'),h=Math.min(62,132/L.length);x.font='900 '+h+'px "Archivo Black",Impact,"Arial Black",sans-serif';L.forEach((l,j)=>x.fillText(l,X+128,Y+82+(j-(L.length-1)/2)*h*1.0,232))});
    text.b.forEach((t,i)=>{const Y=576+i*112;x.fillStyle=text.bg[(i+1)%4];x.fillRect(0,Y,1024,112);x.fillStyle=text.fg[(i+1)%4];x.font='900 78px "Archivo Black",Impact,"Arial Black",sans-serif';x.fillText(t,512,Y+60,980)})}
  return c}
