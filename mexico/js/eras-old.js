// The years before shaders, and the codex. Each class draws one year's look.
// some Android drivers number the outputs by their names instead of by what is written, so the second name must come after the first
const OUT2='layout(location=0)out vec4 o;layout(location=1)out vec4 o_g;\n',OUT1='layout(location=0)out vec4 o;\n',NOLIFE=new Set(['skirt','cap']);
const mirror=VP=>{const m=new Float32Array(VP);for(let r=0;r<4;r++)m[4+r]=-m[4+r];return m};
const begin=(t,d=true)=>{t.bind();gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.depthMask(true);if(d){gl.clearDepth(1);gl.clear(gl.DEPTH_BUFFER_BIT)}},solid=()=>{gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND)},soft=(add)=>{gl.enable(gl.DEPTH_TEST);gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,add?gl.ONE:gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)};
const flip=v=>[v[0],-v[1],v[2]],skyMir=(f,o)=>({...skyU(f,o),uR:flip(f.right),uU:flip(f.up),uF:flip(f.fwd)});
// Blur pyramid for glows: m = the picture at ever smaller sizes, u = those added together again
class Bloom{constructor(w,h,n,f){this.m=[];this.u=[];for(let i=0;i<n&&(w>4||h>4);i++){w=Math.max(2,w>>1);h=Math.max(2,h>>1);this.m.push(target(w,h,{f}));this.u.push(target(w,h,{f}))}}
  run(src,w,h,o={}){const D=prog('bl.d',FSV,G_HEAD+`in vec2 vUV;uniform sampler2D tS;uniform vec2 uP;uniform float uThr,uFirst;out vec4 o;vec3 s(vec2 d){vec3 c=min(texture(tS,vUV+d*uP).rgb,vec3(40.));return uFirst>.5?c/(1.+max(c.r,max(c.g,c.b))*.25):c;}
void main(){vec3 c=s(vec2(0))*.125+(s(vec2(-2,2))+s(vec2(2,2))+s(vec2(-2,-2))+s(vec2(2,-2)))*.03125+(s(vec2(0,2))+s(vec2(-2,0))+s(vec2(2,0))+s(vec2(0,-2)))*.0625+(s(vec2(-1,1))+s(vec2(1,1))+s(vec2(-1,-1))+s(vec2(1,-1)))*.125;if(uFirst>.5){c/=max(.12,1.-max(c.r,max(c.g,c.b))*.25);if(uThr>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(uThr,uThr*1.8,l);}}o=vec4(c,1.);}`),
      U=prog('bl.u',FSV,G_HEAD+`in vec2 vUV;uniform sampler2D tS,tM;uniform vec2 uP;uniform float uK;out vec4 o;void main(){vec3 c=texture(tS,vUV).rgb*4.;for(int i=0;i<4;i++){vec2 d=vec2(i<2?-1:1,(i&1)*2-1);c+=texture(tS,vUV+d*uP).rgb;}c+=2.*(texture(tS,vUV+vec2(uP.x,0.)).rgb+texture(tS,vUV-vec2(uP.x,0.)).rgb+texture(tS,vUV+vec2(0.,uP.y)).rgb+texture(tS,vUV-vec2(0.,uP.y)).rgb);o=vec4(texture(tM,vUV).rgb+c/16.*uK,1.);}`);
    gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);D.use();const m=this.m,u=this.u,n=m.length;m.forEach((t,i)=>{t.bind();D.set({tS:i?m[i-1].c:src,uP:i?[1/m[i-1].w,1/m[i-1].h]:[1/w,1/h],uThr:o.thr||0,uFirst:i?0:1});tri()});
    U.use();for(let i=n-2;i>=0;i--){const q=i===n-2?m[i+1]:u[i+1];u[i].bind();U.set({tS:q.c,tM:m[i].c,uP:[1/q.w,1/q.h],uK:o.k||.85});tri()}return u[0].c}
  free(){[...this.m,...this.u].forEach(t=>t.free())}}

// ---------------------------------------------------------------------------------------------------------- 1976: one bit
const FS_BIT=G_HEAD+FS_IN+'uniform vec3 uSun;uniform float uPl;\n'+OUT2+G_NOISE+G_ALBEDO+`void main(){${CLIP}int m=int(vM+.5);float gw,gs;vec4 a=albedo(m,vT,vL,vP,vS,vC.rgb,gw,gs);if(a.a<.5)discard;vec3 V=uCam-vP;float D=length(V);vec3 N=normalize(vN);if(dot(N,V)<0.)N=-N;
  float l=dot(a.rgb,vec3(.3,.6,.1)),d=clamp(dot(N,uSun),0.,1.),v=smoothstep(.30,1.05,d)*.38*sqrt(l)*vC.a*smoothstep(230.,60.,D);float id=fract(vS*7.31+vM*.137);
  if(m==2)v=max(v,step(fract(vT.y/(D>90.?3.2:1.6)),.3)*.5);if(m==7)v=1.;if(m==8)v=step(.35,h21(floor(vL.xy*3.)+floor(uT*8.)));if(m==3)v=0.;if(m==5)v=step(.45,h21(floor(vP.xz*2.+vP.y)))*.45;
  if(uPl>.5){v=m==40||m==30||m==31||m==35||m==53||m==55||m==57||m==58||m==59||m==60||m==61||m==62?1.:m==32||m==37?.6:0.;id=.5;if(vT.x>.5&&vT.x<1.5)v=1.;}
  float far=uPl>.5?1.:step(80.,D);o=vec4(v,D/300.,uPl,1.);o_g=vec4(id,far>.5?.5:floor(N.x*2.+.5)*.2+.5,far>.5?.5:floor(N.y*2.+.5)*.2+.5,1.-1./(1.+D*.05));}`;
class BitView extends View{
  programs(){const s=this.P=pair('bit','',FS_BIT);this.sky=prog('bit.s',VS_SKY,G_HEAD+'in vec3 vD;uniform float uT;\n'+OUT2+G_NOISE+G_RIDGE+`void main(){vec3 d=normalize(vD);float a=atan(d.x,-d.z),e=d.y/length(d.xz),sn,r=ridge(a,sn),v=0.;vec2 s=vec2(a*46.,e*46.);vec2 c=floor(s);
  if(h21(c)>.972&&e>.05)v=step(length(fract(s)-.5),.16)*step(.12,fract(uT*.4+h21(c+3.)));float q=length(vec2(a-.02,e-.27));float id=0.;if(q<.105){id=.5;v=e<.29?step(.45,fract((e-.165)*42.*(1.+(.29-e)*3.))):1.;}if(e<r){id=.8;v=e>sn+(h21(floor(s*2.))-.5)*.02?.55:.0;}
  o=vec4(v,1.,0.,1.);o_g=vec4(id,.5,.5,1.);}`);
    this.floor=prog('bit.f',VS_FLOOR,G_HEAD+'in vec3 vP;uniform vec3 uCam;uniform vec4 uClip;uniform float uT;\n'+OUT2+G_NOISE+`void main(){${CLIP}float D=length(vP.xz-uCam.xz);float k=exp2(floor(log2(max(D,6.)/6.)));vec2 c=vP.xz/vec2(2.4*k,.8*k)+vec2(floor(uT*3.)*.12,0.);float h=h21(floor(c)+k*7.);float v=step(.86,h)*step(fract(c.y),.42)*step(abs(fract(c.x)-.5),.38);o=vec4(v,0.,0.,1.);o_g=vec4(.05,.5,.5,1.);}`);
    this.fx=prog('bit.x',VS_FX,G_HEAD+FX_IN+OUT2+G_NOISE+`void main(){${CLIP}float r=length(vQ);if(vK.x<2.5&&(vK.z>.5||r>.52)||r>1.||vK.w<h21(floor(vQ*3.)+vK.z*90.)*1.1)discard;o=vec4(1.,0.,0.,1.);o_g=vec4(.93,.5,.5,1.);}`);
    this.sc=prog('bit.c',VS_SCARF,G_HEAD+'in vec3 vP;in vec2 vT;uniform vec4 uClip;\n'+OUT2+`void main(){${CLIP}o=vec4(1.,0.,0.,1.);o_g=vec4(.37,.5,.5,1.);}`);
    this.bits=prog('bit.b',FSV,G_HEAD+G_NOISE+`uniform sampler2D tC,tG;out vec4 o;ivec2 p,z;vec4 C(int x,int y){return texelFetch(tC,clamp(p+ivec2(x,y),ivec2(0),z),0);}vec4 I(int x,int y){return texelFetch(tG,clamp(p+ivec2(x,y),ivec2(0),z),0);}
void main(){p=ivec2(gl_FragCoord.xy);z=textureSize(tC,0)-1;vec4 c=C(0,0),up=C(0,1);float v;
  // the plane is a plain white shape one pixel thicker than it is, with a black rim so that nothing touches it
  if(c.b>.5)v=step(.45,c.r);else if(up.b>.5)v=step(.45,up.r);
  else{float n=0.;for(int y=-2;y<=3;y++)for(int x=-2;x<=2;x++)if(abs(x)+abs(y)<5)n=max(n,C(x,y).b);if(n>.5&&c.a>.5)v=0.;
    else{vec4 a=I(0,0),b=I(1,0),d=I(0,-1);vec3 q=max(abs(a.rgb-b.rgb),abs(a.rgb-d.rgb));bool e=max(q.r,max(q.g,q.b))>.07;if(c.g>.42&&a.r>.01)e=e&&(b.r<.002||d.r<.002);v=step(bayer4(p),c.r);if(e)v=c.r>.8?0.:1.;}}o=vec4(v,0.,0.,c.a);}`);
    this.post=prog('bit.p',FSV,G_HEAD+`in vec2 vUV;uniform sampler2D tB;uniform float uT;out vec4 o;void main(){vec2 R=vec2(textureSize(tB,0)),q=vUV*R,f=fract(q);vec4 c=texelFetch(tB,ivec2(q),0);vec2 e=smoothstep(vec2(0.),vec2(.2),f)*smoothstep(vec2(1.),vec2(.8),f);float cell=.30+.70*e.x*e.y;
  float gl=0.;for(int i=0;i<8;i++){float a=float(i)*.785;gl+=texture(tB,vUV+vec2(cos(a),sin(a))*1.7/R).r;}gl*=.125;float v=c.r*cell*(.93+.07*sin(uT*60.));vec3 k=vec3(.90,.97,1.)*v+vec3(.26,.42,.62)*gl*.42+vec3(.012,.016,.022);vec2 u=vUV-.5;k*=1.-dot(u,u)*.55;o=vec4(k,c.a);}`);
    return[s.w,s.p,this.sky,this.floor,this.fx,this.sc,this.bits,this.post,FILLP()]}
  make(w,h){this.t={m:target(w,h,{near:true,ids:true,depth:true}),b:target(w,h,{})}}
  render(f){const t=this.t,L={uSun:V.norm([-.55,.5,.7])};begin(t.m);this.sky.use().set(skyU(f));tri();solid();drawOpening(f,f.VP);solid();this.floor.use().set({uVP:f.VP,uCam:f.eye,uFar:900,uClip:f.clip,uT:f.T});floor6();
    common(this.P.w.use(),f,this.y,L);drawWorld(this.P.w,f.S,f,{skip:NOLIFE});common(this.P.p.use(),f,this.y,{...L,uPl:1});drawPlane(this.P.p,f,{lo:true,blades:true});drawScarf(this.sc,f);drawFx(this.fx,f);
    begin(t.b,false);this.bits.use().set({tC:t.m.c,tG:t.m.g});tri()}
  show(f){this.post.use().set({tB:this.t.b.c,uT:f.time});tri()}
}
// ---------------------------------------------------------------------------------------------------------- 1983: vectors
const LINE_COMMON=`uniform mat4 uVP;uniform vec2 uRes;uniform float uW;out float vE,vD;flat out float vM;out vec3 vP;
void line(vec3 a,vec3 b){vec4 A=uVP*vec4(a,1.),B=uVP*vec4(b,1.);const float n=.4;if(A.w<n&&B.w<n){gl_Position=vec4(2.,2.,2.,1.);return;}if(A.w<n)A=mix(A,B,(n-A.w)/(B.w-A.w));if(B.w<n)B=mix(B,A,(n-B.w)/(A.w-B.w));
  vec2 d=(B.xy/B.w-A.xy/A.w)*uRes;float l=length(d);d=l>1e-4?d/l:vec2(1,0);vec2 k=vec2(-d.y,d.x);vec4 P=aS.y<.5?A:B;P.xy+=(k*aS.x+d*(aS.y*2.-1.))*uW/uRes*P.w;P.z-=.0012*P.w;vE=aS.x;vD=P.w;vP=aS.y<.5?a:b;gl_Position=P;}`;
class VecView extends View{
  programs(){const fs=G_HEAD+FS_IN+OUT1+G_NOISE+G_ALBEDO+`void main(){${CLIP}float a,b;if(albedo(int(vM+.5),vT,vL,vP,vS,vC.rgb,a,b).a<.5)discard;o=vec4(0.,0.,0.,1.);}`;this.P=pair('vec','',fs);
    const lf=G_HEAD+'in float vE,vD;flat in float vM;in vec3 vP;uniform vec3 uCol;uniform vec4 uClip;\n'+OUT1+`void main(){${CLIP}float k=exp(-vE*vE*2.6)*mix(1.,.22,smoothstep(20.,300.,vD));vec3 c=uCol;if(vM>29.5){c=vec3(1.);if(vM>34.5&&vM<35.5)c=vec3(.2,1.,.4);if(vM<30.5)c=vec3(1.,.95,.9);}o=vec4(c*k*1.25,k);}`,hd=G_HEAD+`layout(location=0)in vec3 a0;layout(location=1)in vec3 a1;layout(location=2)in vec2 aS;layout(location=4)in float aM;\n`+LINE_COMMON;
    this.lw=prog('vec.l',hd+`layout(location=5)in vec4 iP;layout(location=6)in vec4 iS;uniform vec4 uAnim;uniform float uT;vec3 X(vec3 p){float sd=iS.w,h=iP.w+uAnim.x*(uT+sd*6.);p*=iS.xyz;p.y+=sin(uT*.9+sd*17.)*uAnim.y+sin(uT*2.1+sd*9.)*uAnim.w;float c=cos(h),s=sin(h);return vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x)+iP.xyz;}void main(){vM=aM;line(X(a0),X(a1));}`,lf);
    this.lp=prog('vec.p',hd+`uniform mat4 uM;uniform vec2 uProp;vec3 X(vec3 p){if(p.z>2.4&&length(p.xy)>.2&&length(p.xy)<1.3&&p.y>-1.){float c=cos(uProp.x),s=sin(uProp.x);if(p.z>2.505&&p.z<2.56)p.xy=mat2(c,s,-s,c)*p.xy;}if(uProp.y>1.5&&p.y>1.235&&p.y<1.33&&length(p.xz)>.09){float c=cos(uProp.x*.62),s=sin(uProp.x*.62);p.xz=mat2(c,s,-s,c)*p.xz;}return (uM*vec4(p,1.)).xyz;}void main(){vM=aM;line(X(a0),X(a1));}`,lf);
    this.sky=prog('vec.s',VS_SKY,G_HEAD+'in vec3 vD;uniform float uT;\n'+OUT1+G_NOISE+`void main(){vec3 d=normalize(vD);float a=atan(d.x,-d.z),e=d.y/length(d.xz),w=fwidth(e)*1.3;float t=vn(vec2(a*17.,1.))*.022+vn(vec2(a*60.,5.))*.008+.012;float k=exp(-pow((e-t)/w,2.))*.55;vec2 s=vec2(a,e)*24.,c=floor(s),q=fract(s)-.5;if(h21(c)>.94&&e>.07){float u=fwidth(s.x)*1.3;k+=.6*step(abs(q.x)+abs(q.y),.10)*(exp(-pow(q.x/u,2.))+exp(-pow(q.y/u,2.)));}
  vec2 m=vec2(a-.03,e-.235);float r=length(m);float u=fwidth(r)*1.3;float sn=0.;for(int i=0;i<3;i++)sn+=exp(-pow((r-.05-float(i)*.022)/u,2.));float an=atan(m.y,m.x);float ra=abs(fract(an*20./6.283+uT*.1)-.5)*6.283/20.*r;sn+=exp(-pow(ra/u,2.))*step(.105,r)*step(r,.105+.03*(1.+step(.5,fract(floor(an*20./6.283+uT*.1)*.5))));o=vec4(vec3(.10,.95,.35)*k+vec3(1.,.25,.12)*sn*.7*step(t,e),1.);}`);
    this.floor=prog('vec.f',VS_FLOOR,G_HEAD+'in vec3 vP;uniform vec3 uCam;uniform vec4 uClip;uniform float uT;\n'+OUT1+`void main(){${CLIP}float D=length(vP-uCam);vec2 q=vP.xz/vec2(8.,8.),w=fwidth(q);vec2 e=abs(fract(q-.5)-.5)/max(w,1e-4);vec2 k=exp(-e*e*.8)*clamp(1.-w*2.2,0.,1.);float y=sin(vP.x*.7+uT*2.+vP.z*.23);float f=exp(-D*.011);o=vec4(vec3(.05,.85,.32)*(k.x*.55+k.y*(.55+.35*y))*f*.75,1.);}`);
    this.fx=prog('vec.x',VS_FX,G_HEAD+FX_IN+OUT1+`void main(){${CLIP}float r=length(vQ);if(r>1.)discard;vec3 c=vK.x<.5?vec3(.1,1.,.4):vK.x<1.5?vec3(1.):vK.x<2.5?vec3(1.,.15,.15):fxc(vK.x);float q=exp(-r*r*5.)*vK.w*.9;o=vec4(c*q,q);}`);
    this.sc=prog('vec.c',VS_SCARF,G_HEAD+'in vec3 vP;in vec2 vT;uniform vec4 uClip;\n'+OUT1+`void main(){${CLIP}float e=min(vT.x,1.-vT.x);o=vec4(vec3(1.,.2,.2)*(e<.3?1.:.15),1.);}`);
    this.mix=prog('vec.m',FSV,G_HEAD+`in vec2 vUV;uniform sampler2D tN,tO;uniform float uK;out vec4 o;void main(){vec4 a=texture(tN,vUV);o=vec4(max(a.rgb,texture(tO,vUV).rgb*uK-.004),a.a);}`);
    this.post=prog('vec.o',FSV,G_HEAD+G_NOISE+`in vec2 vUV;uniform sampler2D tC,tB;uniform float uT;out vec4 o;void main(){vec4 c=texture(tC,vUV);vec3 b=texture(tB,vUV).rgb;vec3 k=c.rgb*1.12+b*.62;k=1.-exp(-k*1.35);k+=vec3(.004,.012,.008);vec2 u=vUV-.5;k*=1.-dot(u,u)*.7;o=vec4(k,c.a);}`);
    return[this.P.w,this.P.p,this.lw,this.lp,this.sky,this.floor,this.fx,this.sc,this.mix,this.post]}
  make(w,h){this.t={m:target(w,h,{depth:true}),a:target(w,h,{}),b:target(w,h,{}),bl:new Bloom(w,h,4,'rgba8')};this.k=0}
  col(b){return/column|beam|ring|cap|templo|flame|pinata|milagro|arco/.test(b.t)?[1,.16,.10]:/sun/.test(b.t)?[1,.85,.25]:[.08,1,.36]}
  render(f){const t=this.t,G=gl;begin(t.m);this.sky.use().set(skyU(f));tri();solid();G.colorMask(false,false,false,false);this.floor.use().set({uVP:f.VP,uCam:f.eye,uFar:700,uClip:f.clip,uT:f.T});floor6();G.colorMask(true,true,true,true);drawOpening({...f,nextLook:[[0,0,0],[0,0,0]]},f.VP);
    // solid black shapes first, so that whatever is behind them stays hidden; then the glowing lines
    G.enable(G.POLYGON_OFFSET_FILL);G.polygonOffset(1.2,3);common(this.P.w.use(),f,this.y);drawWorld(this.P.w,f.S,f,{skip:new Set(['skirt','flame','papel','flag'])});common(this.P.p.use(),f,this.y);drawPlane(this.P.p,f,{lo:true});G.disable(G.POLYGON_OFFSET_FILL);
    G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);G.colorMask(true,true,true,false);this.floor.use().set({uVP:f.VP,uCam:f.eye,uFar:700,uClip:f.clip,uT:f.T});floor6();G.colorMask(true,true,true,true);
    const W=clamp(this.w/400,1,2.4),u={uVP:f.VP,uRes:[this.w,this.h],uW:W,uT:f.T,uClip:f.clip};this.lw.use().set(u);drawWorld(this.lw,f.S,f,{lines:true,each:(b,P)=>P.set({uCol:this.col(b)})});this.lp.use().set({...u,uW:W*1.05,uCol:[1,1,1]});drawPlane(this.lp,f,{wire:true});drawScarf(this.sc,f);drawFx(this.fx,f);
    G.colorMask(true,true,true,true);G.depthMask(true);const n=this.k?t.a:t.b,o=this.k?t.b:t.a;this.k^=1;begin(n,false);this.mix.use().set({tN:t.m.c,tO:o.c,uK:f.fresh?0:.46});tri();this.out=n;this.gl=t.bl.run(n.c,this.w,this.h,{k:.8})}
  show(f){this.post.use().set({tC:this.out.c,tB:this.gl,uT:f.time});tri()}
}
// ------------------------------------------------------------------------------------------------------ 1990: sixteen bits
const G_PIX=`vec3 ramp(vec3 c,ivec2 p,float n){float L=dot(c,vec3(.3,.59,.11));c=mix(c*vec3(.80,.70,1.12)+vec3(.02,.0,.05),c*vec3(1.08,1.03,.88),smoothstep(.12,.72,L));c=pow(max(c,0.),vec3(1./2.2));return floor(c*n+.18+.64*bayer4(p))/n;}
`;
const FS_PIX=G_HEAD+FS_IN+'uniform vec3 uSun;uniform float uPl,uMir;\n'+OUT2+G_NOISE+G_PIX+G_ALBEDO+`void main(){${CLIP}if(uMir>.5&&vP.y<0.)discard;int m=int(vM+.5);float gw,gs;vec4 a=albedo(m,vT,vL,vP,vS,vC.rgb,gw,gs);if(a.a<.5)discard;vec3 V=uCam-vP;float D=length(V);vec3 N=normalize(vN);if(dot(N,V)<0.)N=-N;
  float d=dot(N,uSun);d=floor(clamp(d*.55+.5,0.,1.)*4.+.5)/4.;vec3 c=a.rgb*(vec3(.30,.34,.55)+vec3(1.35,1.18,.92)*d)*(.45+.55*vC.a);if(m==5)c*=.75+.6*step(.45,h21(floor(vP.xz*2.3)+floor(vP.y*2.3)*7.));if(m==0||m==49||m==15)c*=.86+.28*step(.5,h21(floor(vec2(vP.x+vP.z,vP.y*1.6)*1.3)));
  c=mix(c,a.rgb*1.5+.15,gw);if(gs>.8&&d>.7)c=mix(c,vec3(1.,.97,.8),.55);c=mix(c,vec3(.42,.62,.92),1.-exp(-max(0.,D-40.)*.0042));
  o=vec4(ramp(c,ivec2(gl_FragCoord.xy),uPl>.5?9.:7.),1.);o_g=vec4(uPl>.5?.9+.02*floor(vM*.2):fract(vS*7.31+vM*.137),D<130.?1.:.0,0.,1.-1./(1.+D*.05));}`;
class PixView extends View{
  programs(){this.P=pair('pix','',FS_PIX);
    this.sky=prog('pix.s',VS_SKY,G_HEAD+'in vec3 vD;uniform float uT;uniform vec3 uCam;\n'+OUT2+G_NOISE+G_PIX+G_RIDGE+`void main(){vec3 d=normalize(vD);float a=atan(d.x,-d.z),e=d.y/length(d.xz),sn;ivec2 p=ivec2(gl_FragCoord.xy);float q=floor(clamp(e*1.05,0.,1.)*13.+bayer4(p)*.9)/13.;vec3 c=mix(vec3(.98,.72,.44),vec3(.40,.66,.95),smoothstep(0.,.36,q));c=mix(c,vec3(.10,.26,.72),smoothstep(.3,1.,q));
  float r=length(vec2(a-.03,e-.30));c=mix(c,vec3(1.,.96,.72),step(r,.062));c=mix(c,vec3(1.,.86,.55),step(r,.085)*step(.062,r)*step(bayer4(p),.55));
  for(int i=0;i<2;i++){float s=float(i),y=(.30+.22*s);vec2 u=vec2(a*(3.6+s*1.4)-uT*(.012+.01*s)+s*5.3,(e-y)*(9.-s*1.5));float n=fbm(u*1.7,4)*1.35-abs(u.y)*.55-.42;if(n>0.){float l=fbm(u*1.7+vec2(.10,.24),4)*1.35-abs(u.y+.14)*.55-.42;c=l<.02?vec3(1.):l<.13?vec3(.86,.90,1.):vec3(.62,.68,.92);}}
  float h=ridge(a,sn);if(e<h){float l=vn(vec2(a*150.,e*70.));float f=smoothstep(-.02,.02,(a<0.?a+.235:a-.29)+ (l-.5)*.05);c=mix(vec3(.30,.34,.66),vec3(.44,.46,.78),1.-f);if(e>sn+(l-.5)*.028)c=mix(vec3(.72,.78,.98),vec3(1.),1.-f);c=mix(c,vec3(.62,.70,.95),smoothstep(.09,.0,e)*.6);}
  // smoke of the volcano
  vec2 w=vec2(a+.235-(e-.15)*.55,e-.15);float sm=fbm(vec2(w.x*26.,w.y*13.-uT*.35),3)-abs(w.x)/(.018+w.y*.32)*.5;if(e>.14&&w.y<.24&&sm>.12)c=mix(c,sm>.3?vec3(.93,.93,.98):vec3(.70,.72,.86),step(bayer4(p),1.1-w.y*4.));
  o=vec4(ramp(pow(c,vec3(2.2)),p,9.),1.);o_g=vec4(0.,0.,0.,1.);}`);
    this.floor=prog('pix.f',VS_FLOOR,G_HEAD+'in vec3 vP;uniform vec3 uCam;uniform vec4 uClip;uniform float uT;uniform sampler2D tR;\n'+OUT2+G_NOISE+G_PIX+`void main(){${CLIP}ivec2 p=ivec2(gl_FragCoord.xy),z=textureSize(tR,0);float D=length(vP-uCam),k=clamp(26./D,.12,1.);int s=int(floor(sin(float(p.y)*1.9*k+floor(uT*9.)*.9)*(.6+2.4*k)+.5));vec3 r=texelFetch(tR,clamp(ivec2(p.x+s,p.y),ivec2(0),z-1),0).rgb;vec3 c=mix(pow(r,vec3(2.2))*vec3(.50,.78,.80),vec3(.02,.20,.24),.34);
  float q=exp2(floor(log2(max(D,8.)/8.)));vec2 u=vP.xz/vec2(3.4*q,.62*q)+vec2(sin(floor(uT*6.)*.7+floor(vP.z/(.62*q))*2.1)*.3,0.);float h=h21(floor(u)+q*3.);if(h>.80&&fract(u.y)<.55)c=h>.95?vec3(.85,1.,.95):c*1.7+vec3(.01,.05,.06);o=vec4(ramp(c,p,8.),1.);o_g=vec4(.02,0.,0.,1.);}`);
    this.fx=prog('pix.x',VS_FX,G_HEAD+FX_IN+OUT2+G_NOISE+`void main(){${CLIP}float r=length(vQ);if(r>1.||vK.w<.22)discard;vec3 c=fxc(vK.x);float s=vQ.x*.4+vQ.y*.7;c=pow(c,vec3(1./2.2));c*=s>.25?1.12:s>-.35?.92:.70;if(vK.w<.55&&bayer4(ivec2(gl_FragCoord.xy))>vK.w*1.8)discard;o=vec4(floor(c*8.+.5)/8.,1.);o_g=vec4(.97,r>.6?0.:0.,0.,1.);}`);
    this.sc=prog('pix.c',VS_SCARF,G_HEAD+'in vec3 vP;in vec2 vT;uniform vec4 uClip;\n'+OUT2+`void main(){${CLIP}o=vec4(vT.x<.5?vec3(.86,.12,.16):vec3(1.,.36,.30),1.);o_g=vec4(.83,1.,0.,1.);}`);
    this.ink=prog('pix.i',FSV,G_HEAD+`uniform sampler2D tC,tG;out vec4 o;void main(){ivec2 p=ivec2(gl_FragCoord.xy),z=textureSize(tC,0)-1;vec4 c=texelFetch(tC,p,0),a=texelFetch(tG,p,0);float k=0.;for(int i=0;i<4;i++){ivec2 d=i==0?ivec2(1,0):i==1?ivec2(-1,0):i==2?ivec2(0,1):ivec2(0,-1);vec4 b=texelFetch(tG,clamp(p+d,ivec2(0),z),0);if(abs(b.r-a.r)>.012&&a.a<b.a+.004&&a.g>.5)k=1.;}o=vec4(k>.5?c.rgb*vec3(.34,.26,.42):c.rgb,c.a);}`);
    this.post=prog('pix.p',FSV,G_HEAD+`in vec2 vUV;uniform sampler2D tB;uniform vec2 uOut;out vec4 o;void main(){vec2 R=vec2(textureSize(tB,0)),q=vUV*R,s=uOut/R,f=fract(q);vec2 u=floor(q)+clamp(f*s*.5+.5-.25*s,vec2(0.),vec2(1.))*0.+.5;vec4 c=texelFetch(tB,ivec2(q),0);float l=s.y>3.?1.-.10*smoothstep(.25,.0,min(f.y,1.-f.y)):1.;o=vec4(c.rgb*l*1.03,c.a);}`);
    return[this.P.w,this.P.p,this.sky,this.floor,this.fx,this.sc,this.ink,this.post]}
  make(w,h){this.t={m:target(w,h,{near:true,ids:true,depth:true}),r:target(w,h,{near:true,ids:true,depth:true}),b:target(w,h,{near:true})}}
  scene(f,VP,mir){const L={uSun:V.norm([-.5,.62,.6]),uMir:mir?1:0,uVP:VP};common(this.P.w.use(),f,this.y,L);drawWorld(this.P.w,f.S,f,{skip:NOLIFE});common(this.P.p.use(),f,this.y,{...L,uPl:1});drawPlane(this.P.p,f,{blades:f.step2})}
  render(f){const t=this.t,m=mirror(f.VP);begin(t.r);this.sky.use().set(skyMir(f));tri();solid();drawOpening(f,m,1);solid();this.scene(f,m,true);
    begin(t.m);this.sky.use().set(skyU(f));tri();solid();drawOpening(f,f.VP);solid();this.floor.use().set({uVP:f.VP,uCam:f.eye,uFar:900,uClip:f.clip,uT:f.T,tR:t.r.c});floor6();this.scene(f,f.VP);drawScarf(this.sc,f);drawFx(this.fx,f);begin(t.b,false);this.ink.use().set({tC:t.m.c,tG:t.m.g});tri()}
  show(f){this.post.use().set({tB:this.t.b.c,uOut:[f.W,f.H]});tri()}
}
// ------------------------------------------------------------------------------------------------------ 1997: few polygons
const LOWDEF=`#define LOWPOLY
#define LIGHTV(p,n,ao,m) {vec3 q=normalize(n);float s=max(dot(q,uSun),0.),h=q.y*.5+.5;vLit=uSunC*s+mix(uGnd,uAmb,h);for(int i=0;i<4;i++){vec3 d=uTorch[i].xyz-p;float r=dot(d,d);vLit+=vec3(1.,.46,.13)*uTorch[i].w*(.35+.65*max(dot(q,normalize(d)),0.))*3.2/(1.+r*.055);}vLit*=.35+.65*ao;}
`;
const FS_LOW=G_HEAD+FS_IN+'in vec3 vLit;in vec3 vAff;uniform float uPl,uMir;uniform vec3 uFogC;\n'+OUT1+G_NOISE+G_ALBEDO+`void main(){${CLIP}if(uMir>.5&&vP.y<0.)discard;int m=int(vM+.5);float gw,gs;vec2 uv=vAff.xy/vAff.z,q=uv;if(uPl<.5&&m!=18&&m!=22&&m!=25)uv=(floor(uv*7.)+.5)/7.;vec4 a=albedo(m,uv,vL,vP,vS,vC.rgb,gw,gs);if(a.a<.5)discard;float D=length(uCam-vP);
  vec2 k=floor(q*5.);vec3 c=a.rgb*(uPl>.5?1.:.78+.44*h21(k+vM));if(m==0||m==15||m==21)c*=.86+.2*step(.12,fract(q.y*.7))*step(.06,fract(q.x*.35+floor(q.y*.7)*.5));if(m==5)c*=.6+.9*h21(floor(q*3.)+floor(vP.y*2.));c*=vLit;if(m==6)c=a.rgb*(vLit*.55+.80)*(.7+.6*h21(floor(vP.xy*2.3)+floor(vP.z*2.3)));c+=a.rgb*gw*1.6;if(m==16)c=mix(c,vec3(1.,.72,.40)*1.1,smoothstep(.4,1.,vT.y));
  if(gs>.8&&uPl<.5)c+=.25*pow(max(0.,1.-abs(vN.z)),2.);c=mix(c,uFogC,uMir>.5?0.:1.-exp(-max(0.,D-34.)*.0062));o=vec4(pow(max(c,0.),vec3(.4545)),1.);}`;
class LowView extends View{
  programs(){this.P=pair('low',LOWDEF,FS_LOW);
    this.sky=prog('low.s',VS_SKY,G_HEAD+'in vec3 vD;uniform float uT;\n'+OUT1+G_NOISE+`void main(){vec3 d=normalize(vD);float a=atan(d.x,-d.z),e=d.y/length(d.xz),lk=step(e,0.);e=abs(e);if(lk>.5)a+=.012*sin(e*70.+uT*2.2)*smoothstep(0.,.3,e);e=floor(e*90.)/90.;a=floor(a*90.)/90.;vec3 c=mix(vec3(1.,.40,.14),vec3(.62,.16,.34),smoothstep(-.02,.17,e));c=mix(c,vec3(.20,.07,.34),smoothstep(.13,.42,e));c=mix(c,vec3(.03,.02,.12),smoothstep(.38,1.,e));
  float n=fbm(vec2(a*5.+uT*.01,e*17.),3);c=mix(c,c*.45+vec3(.05,.0,.08),smoothstep(.52,.66,n)*smoothstep(.0,.08,e)*.8);c+=vec3(.9,.35,.15)*smoothstep(.50,.42,abs(n-.12))*0.;vec2 s=vec2(a,e)*40.;if(h21(floor(s))>.965&&e>.3)c+=.7*step(length(fract(s)-.5),.2);
  vec2 m=vec2(a+.13,e-.47);float r=length(m);if(r<.085){float f=.82+.18*step(.5,vn(m*60.));c=vec3(1.,.93,.74)*f;}else c+=vec3(.5,.36,.30)*exp(-(r-.085)*11.)*.5;float h=.045+.05*vn(vec2(a*6.,2.))+.012*vn(vec2(a*25.,2.));if(e<h)c=mix(vec3(.13,.05,.17),vec3(.30,.10,.20),smoothstep(h,.0,e));if(lk>.5)c*=vec3(.62,.60,.78);o=vec4(pow(c,vec3(.4545)),1.);}`);
    this.floor=prog('low.f',VS_FLOOR,G_HEAD+'in vec3 vP;uniform vec3 uCam;uniform vec4 uClip;uniform float uT;uniform vec4 uTorch[4];uniform vec3 uFogC;\n'+OUT1+G_NOISE+`void main(){${CLIP}float D=length(vP-uCam);vec2 q=floor(vP.xz*1.6)/1.6;float n=vn(q*.55+vec2(uT*.5,uT*.2))*.5+vn(q*.9-vec2(uT*.35,-uT*.3))*.5;vec3 c=mix(vec3(.018,.012,.060),vec3(.085,.032,.125),n);c+=vec3(.85,.30,.12)*smoothstep(.66,.8,n)*.55;for(int i=0;i<4;i++){float r=length(vec3(q.x,0.,q.y)-uTorch[i].xyz);c+=vec3(1.,.42,.10)*uTorch[i].w*(.5+n)*1.3/(1.+r*r*.09);}
  c=mix(c,uFogC,1.-exp(-max(0.,D-34.)*.0062));o=vec4(pow(c,vec3(.4545)),mix(.40,.80,smoothstep(0.,150.,D)));}`);
    this.fx=prog('low.x',VS_FX,G_HEAD+FX_IN+OUT1+G_NOISE+`void main(){${CLIP}vec2 q=floor(vQ*6.+.5)/6.;float r=length(q);float a=smoothstep(1.,.3,r)*(.5+.6*vn(q*2.5+vK.z*40.))*vK.w;if(a<.06)discard;vec3 c=fxc(vK.x);c=vK.x<2.5?c*vec3(.95,.70,.80)+vec3(.05,.01,.04):c;o=vec4(pow(c,vec3(.4545)),min(a,.9));}`);
    this.sc=prog('low.c',VS_SCARF,G_HEAD+'in vec3 vP;in vec2 vT;uniform vec4 uClip;\n'+OUT1+`void main(){${CLIP}o=vec4(mix(vec3(.78,.10,.12),vec3(.98,.34,.20),vT.x),1.);}`);
    this.post=prog('low.p',FSV,G_HEAD+G_NOISE+`in vec2 vUV;uniform sampler2D tB;uniform vec2 uOut;out vec4 o;vec3 q(ivec2 p){vec3 c=texelFetch(tB,clamp(p,ivec2(0),textureSize(tB,0)-1),0).rgb;return floor(c*31.+bayer4(p))/31.;}
void main(){vec2 R=vec2(textureSize(tB,0)),u=vUV*R-.5,s=max(uOut/R,1.);vec2 i=floor(u),f=clamp((u-i-.5)*s*.62+.5,0.,1.);ivec2 p=ivec2(i);vec3 c=mix(mix(q(p),q(p+ivec2(1,0)),f.x),mix(q(p+ivec2(0,1)),q(p+ivec2(1,1)),f.x),f.y);float l=1.-.07*step(.5,fract(vUV.y*R.y));vec2 v=vUV-.5;o=vec4(c*l*(1.06-dot(v,v)*.45),texture(tB,vUV).a);}`);
    return[this.P.w,this.P.p,this.sky,this.floor,this.fx,this.sc,this.post]}
  make(w,h){this.t={m:target(w,h,{depth:true})}}
  scene(f,VP,mir,T){const L={uSun:V.norm([-.2,.35,-.9]),uSunC:[1.05,.40,.26],uAmb:[.30,.18,.46],uGnd:[.24,.10,.13],uTorch:T,uSnap:[this.w/2,this.h/2],uFogC:FOG97,uMir:mir?1:0,uVP:VP};common(this.P.w.use(),f,this.y,L);drawWorld(this.P.w,f.S,f,mir?{skip:MIRSKIP}:{skip:NOLIFE});common(this.P.p.use(),f,this.y,{...L,uPl:1,uSunC:[.9,.5,.42],uAmb:[.55,.42,.62],uGnd:[.5,.28,.26]});drawPlane(this.P.p,f,{lo:true,blades:true})}
  render(f){const t=this.t,m=mirror(f.VP),T=nearTorches(f,4);begin(t.m);this.sky.use().set(skyU(f));tri();solid();drawOpening(f,f.VP);
    // the reflection really is the world drawn a second time, upside down under the water, as games did then
    solid();this.scene(f,m,true,T);gl.clear(gl.DEPTH_BUFFER_BIT);gl.colorMask(false,false,false,false);drawOpening(f,f.VP);gl.colorMask(true,true,true,true);gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE);this.floor.use().set({uVP:f.VP,uCam:f.eye,uFar:700,uClip:f.clip,uT:f.T,uTorch:T,uFogC:FOG97});floor6();solid();this.scene(f,f.VP,false,T);this.sc.use().set({uSnap:[this.w/2,this.h/2]});drawScarf(this.sc,f);soft();drawFx(this.fx,f);gl.depthMask(true)}
  show(f){this.post.use().set({tB:this.t.m.c,uOut:[f.W,f.H]});tri()}
}
const FOG97=[.24,.065,.20],MIRSKIP=new Set(['skirt','cap','cliff','bird','willow','garden','church']);
// the few flames that light the scene right now
function nearTorches(f,n){const T=f.S.torch,z=f.eye[2],o=new Float32Array(n*4);const L=T.map(t=>[t,Math.abs(t[2]-(z-16))]).sort((a,b)=>a[1]-b[1]).slice(0,n);L.forEach(([t,d],i)=>{o[i*4]=t[0];o[i*4+1]=t[1];o[i*4+2]=t[2];o[i*4+3]=t[3]*smooth(75,45,d)*(.85+.15*Math.sin(f.time*11+i*7)*Math.sin(f.time*17+i))});return o}
// ------------------------------------------------------------------------------------------------------ 2076: the codex
const G_COD=`const vec3 CX[9]=vec3[9](vec3(.70,.09,.06),vec3(.93,.60,.12),vec3(.10,.50,.50),vec3(.16,.27,.52),vec3(.92,.84,.68),vec3(.16,.09,.06),vec3(.55,.30,.13),vec3(.36,.50,.16),vec3(.86,.42,.36));
vec3 codex(vec3 c){c=pow(max(c,0.),vec3(.4545));float b=9.;vec3 r=c;for(int i=0;i<9;i++){vec3 d=c-CX[i];float e=dot(d*d,vec3(.8,1.2,.9));if(e<b){b=e;r=CX[i];}}return r;}
`;
const FS_COD=G_HEAD+FS_IN+'uniform float uPl;\n'+OUT2+G_NOISE+G_COD+G_ALBEDO+`void main(){${CLIP}int m=int(vM+.5);float gw,gs;vec4 a=albedo(m,vT,vL,vP,vS,vC.rgb,gw,gs);if(a.a<.5)discard;vec3 V=uCam-vP;float D=length(V);vec3 N=normalize(vN);if(dot(N,V)<0.)N=-N;vec3 b=m==0?vec3(.80,.60,.34):m==15?vec3(.86,.72,.48):m==5?vec3(.10,.28,.10):m==12?vec3(.35,.14,.05):a.rgb;vec3 c=codex(b);if(m==0){float k=floor(vL.y/2.3);c=mod(k,2.)<.5?CX[4]:CX[1];}if(m==2)c=mix(CX[4],CX[6],step(.5,fract(vT.y/1.1)));if(m==8)c=a.g>.5?CX[1]:CX[0];
  c*=N.y>.7?1.04:abs(N.x)>.6?.86:1.;c=mix(c,vec3(.80,.66,.44),smoothstep(120.,330.,D)*.6);float q=D<150.?1.:0.;o=vec4(c,1.);o_g=vec4(fract(vS*7.31+vM*.137+(uPl>.5?dot(floor(a.rgb*2.+.5),vec3(.11,.23,.37)):0.)),q>.5?floor(N.x*1.5+.5)*.25+.5:.5,q>.5?floor(N.y*1.5+.5)*.25+.5:.5,1.-1./(1.+D*.05));}`;
class CodView extends View{
  programs(){this.P=pair('cod','',FS_COD);
    this.sky=prog('cod.s',VS_SKY,G_HEAD+'in vec3 vD;uniform float uT;\n'+OUT2+G_NOISE+G_COD+`float spiral(vec2 p,float w){float r=length(p),a=atan(p.y,p.x);return abs(fract(r/w-a/6.283)-.5)*w;}
void main(){vec3 d=normalize(vD);float a=atan(d.x,-d.z),e=d.y/length(d.xz);vec3 c=vec3(.84,.71,.48);float id=0.;
  // the sun, as the painters drew it: rings and pointed rays
  vec2 p=vec2(a-.02,e-.36);float r=length(p),t=atan(p.y,p.x)+uT*.05;float k=abs(fract(t*8./6.283)-.5)*2.;if(r<.19&&r>.105&&r<.105+.085*(1.-k)*(1.+.35*step(.5,fract(floor(t*8./6.283+.0)*.5)))){c=CX[1];id=.3;}if(r<.112){c=CX[0];id=.4;}if(r<.092){c=CX[1];id=.5;}if(r<.074){c=CX[2];id=.6;}if(r<.052){c=CX[0];id=.7;}if(r<.03){c=CX[4];id=.8;}
  // speech scrolls of the wind
  for(int i=0;i<5;i++){float s=float(i);vec2 q=vec2(a-(-.95+s*.44+.05*sin(s*5.)),e-(.60+.17*sin(s*2.4+1.)));q.x+=.02*sin(uT*.6+s);float R=length(q);if(R<.075){id=.12+s*.02;c=spiral(q,.032)<.0065?CX[5]:CX[4];}vec2 b=q-vec2(.10,-.045);if(abs(b.y)<.030&&b.x>-.13&&b.x<.12&&R>.075){c=mod(floor((b.y+.030)/.020),2.)<.5?CX[2]:CX[4];id=.2+s*.02+floor((b.y+.03)/.02)*.005;}}
  // hills with the marks of the place glyph
  for(int i=0;i<2;i++){float s=i==0?-1.:1.,x=a-(i==0?-.26:.30),H=i==0?.20:.165,w=i==0?.17:.20;float h=H*exp(-pow(abs(x)/w,3.2));if(e<h&&h>.012){c=CX[7];id=.55+.1*s;vec2 q=vec2(x*26.,e*26.);vec2 f=vec2(fract(q.x+.5*mod(floor(q.y),2.))-.5,fract(q.y)-.5);if(abs(f.x)*1.2+abs(f.y)*2.<.42)c=CX[4];if(e>H*.80)c=i==0?CX[4]:CX[1];if(e<.026)c=mod(floor(a*30.),2.)<.5?CX[0]:CX[1];}}
  o=vec4(c,1.);o_g=vec4(id,.5,.5,1.);}`);
    this.floor=prog('cod.f',VS_FLOOR,G_HEAD+'in vec3 vP;uniform vec3 uCam;uniform vec4 uClip;uniform float uT;\n'+OUT2+G_NOISE+G_COD+`void main(){${CLIP}float D=length(vP-uCam);float z=vP.z,w=vP.x+1.1*sin(z*.35+uT*.8)+.5*sin(z*.11);float lod=exp2(max(0.,floor(log2(D/26.))));float k=w/(1.5*lod);float s=floor(k),f=fract(k);vec3 c=mod(s,2.)<.5?CX[2]:CX[3]*1.15;c=mix(c,vec3(.13,.45,.52),smoothstep(90.,260.,D));if(f<.10*1.)c=CX[5];
  vec2 q=vec2(vP.x,z)/vec2(6.,7.);vec2 i=floor(q),u=(fract(q)-.5)*vec2(6.,7.);if(h21(i)>.62&&D<95.){u.x+=sin(uT*.7+i.y)*.4;float r=length(u);if(r<1.35){float a=atan(u.y,u.x);float g0=abs(fract(r/.52-a/6.283-uT*.12)-.5);c=r>1.2?CX[5]:g0<.17?CX[5]:CX[4];}}o=vec4(c,1.);o_g=vec4(.03,.5,.5,1.);}`);
    this.fx=prog('cod.x',VS_FX,G_HEAD+FX_IN+OUT2+G_COD+`void main(){${CLIP}float r=length(vQ);if(r>.92||vK.w<.2||vK.x<2.5&&vK.z>.5)discard;float a=atan(vQ.y,vQ.x);vec3 c=vK.x<.5?CX[7]:vK.x<1.5?CX[4]:vK.x<2.5?CX[0]:vK.x<3.5?CX[4]:codex(fxc(vK.x));if(abs(fract(r*1.5-a/6.283)-.5)<.10)c=CX[5];o=vec4(c,1.);o_g=vec4(.2+vK.z*.6,.5,.5,1.);}`);
    this.sc=prog('cod.c',VS_SCARF,G_HEAD+'in vec3 vP;in vec2 vT;uniform vec4 uClip;\n'+OUT2+G_COD+`void main(){${CLIP}o=vec4(mod(floor(vT.y*7.),2.)<.5?CX[1]:CX[0],1.);o_g=vec4(.83,.5,.5,1.);}`);
    this.post=prog('cod.p',FSV,G_HEAD+G_NOISE+`in vec2 vUV;uniform sampler2D tC,tG;uniform float uB;uniform vec2 uPx;out vec4 o;
float line(vec2 u,float w){vec4 a=texture(tG,u);float k=0.;for(int i=0;i<8;i++){float t=float(i)*.7854;vec4 b=texture(tG,u+vec2(cos(t),sin(t))*w*uPx);k+=step(.02,abs(a.r-b.r))+.7*step(.12,max(abs(a.g-b.g),abs(a.b-b.b)));}return smoothstep(.6,2.6,k);}
void main(){vec2 p=vUV/uPx;vec2 j=(vec2(vn(p*.035+uB*17.),vn(p*.035+40.+uB*13.))-.5)*4.2+(vec2(vn(p*.16+uB*7.),vn(p*.16+9.+uB*5.))-.5)*1.5;vec2 u=vUV+j*uPx;vec4 c=texture(tC,u);float w=1.1+1.1*vn(p*.02+3.);float k=line(u,w);
  float f=fbm(p*vec2(.006,.05)+fbm(p*.01,2)*3.,4),h=h21(floor(p*.6)),s=fbm(p*.012,3);vec3 q=c.rgb;q*=.86+.26*fbm(p*.018+c.r*30.,3);q=mix(q,q*q*1.1,smoothstep(.55,.8,s)*.35);q*=mix(vec3(1.),vec3(.90,.84,.74),smoothstep(.45,.75,f)*.6);q*=.97+.05*h;q=mix(q,vec3(.86,.75,.54),smoothstep(.70,.86,fbm(p*.03+7.,4))*.55);
  q=mix(q,vec3(.10,.055,.04)*(.8+.5*s),k*(.80+.2*h));vec2 e=min(vUV,1.-vUV)/uPx;q*=.80+.20*smoothstep(0.,90.,min(e.x,e.y)+20.*s);o=vec4(q,texture(tC,vUV).a);}`);
    return[this.P.w,this.P.p,this.sky,this.floor,this.fx,this.sc,this.post]}
  make(w,h){this.t={m:target(w,h,{near:true,ids:true,depth:true})}}
  render(f){const t=this.t;begin(t.m);this.sky.use().set(skyU(f));tri();solid();drawOpening(f,f.VP);solid();this.floor.use().set({uVP:f.VP,uCam:f.eye,uFar:900,uClip:f.clip,uT:f.T});floor6();common(this.P.w.use(),f,this.y);drawWorld(this.P.w,f.S,f,{skip:NOLIFE});common(this.P.p.use(),f,this.y,{uPl:1});drawPlane(this.P.p,f,{blades:f.step2});drawScarf(this.sc,f);drawFx(this.fx,f)}
  show(f){this.post.use().set({tC:this.t.m.c,tG:this.t.m.g,uPx:[1/this.w,1/this.h],uB:Math.floor(f.time*8)%7});tri()}
}
Object.assign(VIEWS,{bit:BitView,vec:VecView,pix:PixView,low:LowView,cod:CodView});
