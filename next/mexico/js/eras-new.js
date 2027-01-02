// 2004 to 2026: light worked out for every pixel. One family of shaders; each year switches on what its machines could do.
const n3=(x,y,z)=>V.norm([x,y,z]);
const LIT={
 2004:{sun:n3(-.40,.60,-.70),sv:n3(-.30,.50,-.80),sunC:[3.1,2.85,2.35],sky:[.34,.58,1.05],hor:[.42,.52,.50],gnd:[.10,.42,.40],fill:n3(.3,.5,.8),fillC:[.55,.55,.50],fog:[.52,.80,.93],fogS:[1.0,1.0,.95],fd:[.0019,.02],deep:[.0,.17,.26],shal:[.015,.50,.50],rough:.09,spec:2.2,glit:.42,refl:1},
 2006:{sun:n3(.52,.66,.52),sv:n3(.5,.6,-.6),sunC:[2.7,2.3,1.6],sky:[.62,.62,.60],hor:[.42,.36,.26],gnd:[.34,.30,.22],fill:n3(-.5,.4,.7),fillC:[.35,.33,.28],fog:[.86,.78,.60],fogS:[1.1,.98,.72],fd:[.0034,.015],spec:1.2,land:1,wet:0},
 2014:{sun:n3(-.42,.40,-.62),sv:n3(.0,.17,-.98),sunC:[3.9,2.4,1.10],sky:[.22,.27,.34],hor:[.42,.26,.12],gnd:[.075,.10,.055],fill:n3(.35,.45,.8),fillC:[.25,.23,.22],fog:[.52,.40,.28],fogS:[1.55,.86,.38],fd:[.0036,.014],deep:[.018,.075,.045],shal:[.05,.14,.07],rough:.12,spec:1,glit:.8,refl:1,rays:.05},
 2018:{sun:n3(-.5,.30,-.75),sv:n3(-.1,.02,-1),sunC:[.55,.26,.20],sky:[.10,.14,.34],hor:[.42,.18,.12],gnd:[.30,.17,.08],fill:n3(.2,.8,.5),fillC:[.42,.28,.16],fog:[.22,.14,.20],fogS:[.75,.32,.16],fd:[.0036,.012],spec:1,land:1,wet:.75,flood:[2.5,1.35,.55],refl:1},
 2024:{sun:n3(.3,.75,-.5),sv:n3(0,.4,-1),sunC:[.14,.16,.30],sky:[.07,.09,.24],hor:[.15,.09,.19],gnd:[.30,.17,.10],fill:n3(.1,.75,.6),fillC:[.62,.42,.27],fog:[.075,.06,.11],fogS:[.12,.09,.13],fd:[.0034,.012],spec:1,land:1,wet:1,flood:[2.7,1.5,.70],refl:1},
 2025:{sun:n3(.46,.66,.50),sv:n3(.45,.50,-.74),sunC:[2.75,2.35,1.70],sky:[.20,.30,.52],hor:[.20,.21,.22],gnd:[.17,.14,.11],fill:n3(-.5,.4,.7),fillC:[.14,.14,.15],fog:[.40,.55,.74],fogS:[.80,.78,.70],fd:[.0013,.010],spec:1,land:1,wet:0},
 2026:{sun:n3(-.46,.32,-.66),sv:n3(.0,.088,-.996),sunC:[4.6,1.75,.60],sky:[.19,.17,.36],hor:[.62,.25,.11],gnd:[.12,.062,.066],fill:n3(.4,.5,.75),fillC:[.21,.135,.19],fog:[.40,.19,.19],fogS:[1.9,.66,.20],fd:[.0023,.018],deep:[.060,.034,.085],shal:[.12,.055,.07],rough:.07,spec:1,glit:1.25,refl:1,rays:.05,torch:1.35}};
const G_SKYF=G_RIDGE+`uniform sampler2D tSky;uniform vec3 uSV,uFlash;uniform int uYear;uniform float uT,uLod;
vec3 lin(vec3 c){return c*c*(c*.305+.695);}
vec3 photo(vec3 d,float lod){float az=atan(d.x,-d.z)*57.2958,el=asin(clamp(d.y,-1.,1.))*57.2958;vec2 u=uYear==2026?vec2(.505+az/143.,1.-(el-.35)/57.65):vec2(.5+az/169.,1.-(el-4.7)/53.3);u.y=clamp(u.y,.004,.985);vec3 c=lin(textureLod(tSky,u,lod).rgb);float l=max(c.r,max(c.g,c.b));c*=1.+3.2*l*l*l*l;if(uYear==2026){float g=dot(c,vec3(.3,.59,.11));c=max(vec3(0.),mix(vec3(g),c,1.25));c=c*mix(vec3(1.25,.52,.30),vec3(.62,.44,.66),smoothstep(6.,44.,el))*(.60+.6*l);}return c;}
// the city behind the square, with the Torre Latinoamericana
float city(float a,float e,out vec2 w){float h=0.;w=vec2(0.);for(int i=0;i<2;i++){float s=float(i),k=a*(26.-s*9.)+s*3.7,c=floor(k),q=.022+.05*h11(c+s*31.)*h11(c*1.7+2.)+.012*s;if(q>h){h=q;w=vec2(k*7.,e*(250.-s*60.));}}float x=abs(a-.18);float t=x<.017?.19:x<.024?.135:x<.032?.10:0.;t=max(t,x<.0022?.275:x<.005?.235:0.);if(t>h){h=t;w=vec2(a*420.,e*250.);}return h;}
vec3 dayc(vec3 d,float e,bool hi){vec3 c;if(uYear==2025){c=mix(vec3(.74,.84,.92),vec3(.20,.46,.86),smoothstep(0.,.42,e));c=mix(c,vec3(.04,.18,.56),smoothstep(.35,1.3,e));}else if(uYear==2004){c=mix(vec3(.50,.80,.95),vec3(.10,.36,.88),smoothstep(0.,.55,e));c=mix(c,vec3(.015,.10,.46),smoothstep(.4,1.3,e));}else{c=mix(vec3(.92,.84,.64),vec3(.50,.60,.66),smoothstep(0.,.5,e));c=mix(c,vec3(.24,.34,.46),smoothstep(.4,1.5,e));}
  if(hi){vec2 p=d.xz/max(d.y+.10,.03)*.9+uT*.006;float n=fbm(p*1.1+fbm(p*.7,3)*1.4,5),k=uYear==2004?.54:uYear==2025?.52:.47,m=smoothstep(k,k+.22,n)*smoothstep(.02,.20,e);float s=fbm(p*1.1+.10+fbm(p*.7,3)*1.4,3);vec3 cc=mix(vec3(1.25,1.20,1.10),uYear==2004||uYear==2025?vec3(.60,.70,.86):vec3(.66,.60,.50),smoothstep(k-.02,k+.34,s));c=mix(c,cc,m*.92);}
  float s=max(dot(d,uSV),0.);c+=vec3(1.,.93,.75)*(pow(s,900.)*60.+pow(s,60.)*.55+pow(s,8.)*.14);return c;}
vec3 night(vec3 d,float a,float e,bool hi){bool k=uYear==2018;vec3 c=k?mix(vec3(1.15,.40,.13),vec3(.52,.17,.24),smoothstep(0.,.16,e)):vec3(.16,.09,.12);if(k){c=mix(c,vec3(.10,.10,.30),smoothstep(.12,.46,e));c=mix(c,vec3(.012,.02,.085),smoothstep(.4,1.2,e));}else{c=mix(vec3(.21,.10,.15),vec3(.045,.03,.11),smoothstep(0.,.22,e));c=mix(c,vec3(.008,.012,.055),smoothstep(.15,.9,e));}
  if(hi){vec2 p=d.xz/max(d.y+.16,.05);float n=fbm(p*1.4+vec2(uT*.008,0.),5);float m=smoothstep(.45,.80,n)*smoothstep(.02,.16,e);c=mix(c,(k?mix(vec3(.95,.30,.14),vec3(.10,.07,.16),smoothstep(.10,.55,e)):vec3(.085,.055,.065))+uFlash*.10,m*.75);vec2 s=vec2(a,e)*130.;float h=h21(floor(s));if(h>.992)c+=(1.-m)*smoothstep(.2,.6,e)*(h-.99)*90.*exp(-dot(fract(s)-.5,fract(s)-.5)*30.);}
  return c+uFlash*.035;}
vec3 skyc(vec3 d,bool hi){float a=atan(d.x,-d.z),e=d.y/max(length(d.xz),.001);if(uYear==2014||uYear==2026){vec3 c=photo(d,hi?0.:uLod);float s=max(dot(d,uSV),0.);
    if(uYear==2026){c=mix(vec3(2.3,.85,.28),c,smoothstep(-.005,.075,e));c+=vec3(1.,.44,.13)*(pow(s,2600.)*70.+pow(s,220.)*1.5+pow(s,18.)*.32);
      if(hi){float sn,h=ridge(a,sn);vec2 q=vec2(a+.235-(e-.15)*.7-.05*sin((e-.15)*9.+uT*.05),e-.146);float w=.012+q.y*.40;if(q.y>0.&&q.y<.42){float n=fbm(vec2(q.x*20.,q.y*12.-uT*.10),5);float m=smoothstep(.30,.62,n+.55-abs(q.x)/w*.62)*smoothstep(.42,.12,q.y);float l=fbm(vec2(q.x*20.+.35,q.y*12.-uT*.10-.3),4);c=mix(c,mix(vec3(1.7,.66,.30),vec3(.30,.13,.17),smoothstep(.35,.70,l)),m*.85);}
        if(e<h){float n=fbm(vec2(a*90.,e*60.),4),g=fbm(vec2(a*42.+e*30.,e*22.),4);float side=smoothstep(-.02,.03,(a<.02?a+.235:a-.29)*(g-.1)*2.+(g-.5)*.03);vec3 r=mix(vec3(.23,.095,.13),vec3(.11,.055,.115),side)*(.75+.5*n);float k=smoothstep(sn-.006,sn+.012,e+(g-.5)*.055);r=mix(r,mix(vec3(.95,.45,.36),vec3(.34,.21,.36),side)*(.8+.4*n),k*.9);r=mix(r,vec3(1.15,.46,.24),exp(-e*34.)*.75+.12);c=r;}}}
    else{c=mix(vec3(1.9,1.10,.52),c*1.15,smoothstep(.02,.17,e));c+=vec3(1.,.62,.28)*(pow(s,420.)*9.+pow(s,24.)*.9+pow(s,5.)*.20);}return c;}
  if(uYear==2004)return dayc(d,e,hi);
  if(uYear==2025){vec3 c=dayc(d,e,hi);if(hi){float sn,h=ridge(a,sn)*1.15;if(e<h){float n=fbm(vec2(a*80.,e*55.),4),l=smoothstep(-.02,.03,(a<.02?a+.235:a-.29)+(n-.5)*.06);vec3 r=mix(vec3(.25,.33,.46),vec3(.36,.43,.52),l)*(.85+.3*n);r=mix(r,vec3(.92,.95,1.)*mix(.72,1.05,l),smoothstep(sn-.004,sn+.012,e+(n-.5)*.05)*.95);c=mix(r,vec3(.66,.75,.84),exp(-e*22.)*.72+.12);}
      float g=.040+.030*vn(vec2(a*5.,8.))+.006*vn(vec2(a*40.,1.));if(e<g){vec2 q=vec2(a*190.,e*300.);float k=h21(floor(q));vec3 w=k<.3?vec3(.66,.62,.58):k<.5?vec3(.72,.50,.40):k<.62?vec3(.35,.56,.66):k<.72?vec3(.78,.66,.36):vec3(.48,.50,.44);c=mix(w*(.75+.35*h21(floor(q)+5.)),vec3(.64,.73,.82),.48);}}return c;}
  vec3 c=uYear==2006?dayc(d,e,hi):night(d,a,e,hi);
  if(hi){vec2 w;float h=city(a,e,w);if(e<h){if(uYear==2006)c=mix(vec3(.55,.49,.38),c,.42);else{vec2 g=fract(w);float on=step(.70,h21(floor(w)))*step(.22,g.x)*step(.3,g.y);vec3 b=uYear==2018?vec3(.075,.045,.075):vec3(.018,.016,.032);c=b+on*(h21(floor(w)+9.)>.3?vec3(1.,.62,.26):vec3(.55,.75,1.))*(uYear==2018?.55:.42)+uFlash*.02;}}}return c;}
`;
const FS_LIT=(lite,cut)=>G_HEAD+FS_IN+(lite?'#define LITE\n':'')+(cut?'#define CUT\n':'')+`uniform vec3 uSun,uSunC,uSky,uHor,uGnd,uFill,uFillC,uFogC,uFogS,uSV,uFlood,uFlash;uniform vec2 uFd;uniform vec4 uTorch[4];uniform float uPl,uMir,uSpec,uTk,uLand;uniform sampler2D tStone,tStoneN,tRock,tRockN,tMoss;layout(location=0)out vec4 o;
`+G_NOISE+G_ALBEDO+`vec3 l2(vec3 c){return c*c;}
void main(){int m=int(vM+.5);if(m==28)m=27;float gw,gs;
#ifdef CUT
  ${CLIP}if(uMir>.5&&vP.y<.0)discard;
#endif
  vec4 a=albedo(m,vT,vL,vP,vS,vC.rgb,gw,gs);vec3 Vv=uCam-vP;float D=length(Vv);vec3 Vd=Vv/D,c=a.rgb;float ao=vC.a,ro=1.-gs;if(m==15&&uYear>2010&&uLand<.5)c=vec3(.52,.44,.34);if(m==31||m==40)c*=uYear==2006?.46:uYear==2004?.66:.86;if(uLand>.5&&(m==15||m==49))c*=.72;
#ifdef CUT
  if(a.a<.5)discard;
  if(m==8){float y=vT.y,x=vT.x*2.-1.;float n=fbm(vec2(x*1.6+vS*30.,y*2.2-uT*3.1),3);float w=(1.-y)*(.35+1.1*pow(y,.35));float f=w*1.25-abs(x+ (n-.5)*.9*y)+(n-.5)*.55;if(f<.04)discard;float k=smoothstep(.04,.75,f);vec3 e=mix(vec3(2.6,.32,.02),vec3(9.,3.6,.7),k)*(.6+.9*k);o=vec4(mix(e,uFogC,1.-exp(-D*uFd.x)),1.);return;}
#endif
  vec3 Ln=normalize(vLN+vec3(0.,1e-5,0.)),n=Ln;
  if(m==5){vec3 p=vP*vec3(1.,1.2,1.);float f=vn(p.xz*2.1+p.y*1.7+3.),g=vn(vec2(p.x+p.y*.7,p.z-p.y*.6)*7.3);
#ifdef CUT
    if(vT.y<1.5&&abs(dot(normalize(vN),Vd))<.62*vn(vec2(p.x+p.y,p.z-p.y)*4.7))discard;
#endif
    c*=(.26+.80*f*f+.50*g*g)*vec3(.95,1.,.9);n=normalize(n+(vec3(f,g,vn(p.zy*6.1))-vec3(.5))*1.25);ao*=.55+.6*g;}
#ifndef LITE
  if(uPl<.5&&(m<=2||m==9||m==10||m==12||m==13||m==15||m==21||m==27||m==49||m==50||m==66)){vec3 an=abs(Ln),T,B;vec2 q;float axis=an.y>max(an.x,an.z)*1.05?1.:an.x>an.z?0.:2.;if(axis<.5){q=vL.zy;T=vec3(0,0,1);B=vec3(0,1,0);}else if(axis<1.5){q=vL.xz;T=vec3(1,0,0);B=vec3(0,0,1);}else{q=vL.xy;T=vec3(1,0,0);B=vec3(0,1,0);}
    if(m==27){vec3 bw=pow(an,vec3(4.));bw/=bw.x+bw.y+bw.z;vec3 p=vL/13.;vec3 tc=l2(texture(tRock,p.zy).rgb)*bw.x+l2(texture(tRock,p.xz).rgb)*bw.y+l2(texture(tRock,p.xy).rgb)*bw.z;vec4 tn=texture(tRockN,p.zy)*bw.x+texture(tRockN,p.xz)*bw.y+texture(tRockN,p.xy)*bw.z;float strata=.80+.42*vn(vec2(vP.y*.55+vn(vP.xz*.05)*4.,3.));c*=mix(vec3(1.),tc/.13,.75)*strata;n=normalize(Ln-(T*(tn.r-.5)+B*(tn.g-.5))*2.1);ao*=mix(1.,tn.b*1.5,.7);
      float g=smoothstep(.35,.75,Ln.y+ (tn.b-.5)*.6);c=mix(c,vec3(.085,.13,.035)*(.6+.9*vn(vP.xz*1.7)),g*(uYear==2004?.75:.85));}
    else{float am=m==0||m==2?1.:m==49?.42:m==15||m==13||m==21?.55:m==50?.45:.35;vec2 p=q*(m==49||m==50?.18:.125);vec3 tc=l2(texture(tStone,p).rgb);vec4 tn=texture(tStoneN,p);c*=mix(vec3(1.),tc/.24,am*.9);n=normalize(Ln-(T*(tn.r-.5)+B*(tn.g-.5))*(uYear==2004?2.6:1.9)*am);ao*=mix(1.,.35+tn.b*1.1,am*.7);
      float big=fbm(vP.xz*.11+vP.y*.17,3);c*=.78+.5*big;if(uLand<.5){float g=smoothstep(.48,.80,big+Ln.y*.18+(.5-tn.b)*.35-.10*smoothstep(1.,9.,vP.y));c=mix(c,l2(texture(tMoss,p*1.7).rgb)*1.5,g*(m==0||m==2?.80:.35));}}}
#endif
  vec3 N=uPl>.5?normalize(vN):vec3(vH.x*n.x+vH.y*n.z,n.y,vH.x*n.z-vH.y*n.x);if(dot(vN,Vd)<0.)N=-N;
  if(uLand<.5&&uPl<.5){float w=smoothstep(1.3,.15,vP.y+.25*sin(uT*1.1+vP.x*.6+vP.z*.4));c*=mix(1.,.42,w);ro=mix(ro,.22,w);}
  if(m==42||m==39)ro=.4;if(m==7){gw=uLand>.5?.45:.22;ro=.24;}if(uYear==2006&&(m==47||m==48))c*=.50;if(uYear==2006&&m==24)c*=.55;
  vec3 H=normalize(Vd+uSun);float nl=max(dot(N,uSun),0.),nh=max(dot(N,H),0.),lh=max(dot(uSun,H),.1),nv=clamp(dot(N,Vd),0.,1.),r2=ro*ro;r2*=r2;float dn=nh*nh*(r2-1.)+1.;float sp=r2/(dn*dn*lh*lh*(ro*4.+2.))*.25;sp=min(sp,24.);
  float metal=(m==7||m==32||m==38||m==51)?1.:0.;vec3 F0=mix(vec3(.04),c,metal);
  vec3 amb=mix(uGnd,uSky,N.y*.5+.5)+uHor*pow(max(dot(N,normalize(vec3(uSV.x,.12,uSV.z)))*.5+.5,0.),2.)*.9+uFillC*max(dot(N,uFill),0.);amb+=uFlash*(.30+.35*max(N.y,0.));
  vec3 L=c*(1.-metal*.85)*(uSunC*nl*mix(.55,1.,ao)+amb*ao)+F0*sp*uSunC*nl*uSpec*(uYear==2004?2.4:1.);
  if(m==5||m==28)L+=c*uSunC*(.30*max(dot(-N,uSun),0.)+.12)*vec3(1.2,1.1,.5);if(m==24||m==25||m==19||m==48||m==47||m==40)L+=c*uSunC*.42*max(dot(-N,uSun),0.)+c*uHor*.25;
  for(int i=0;i<4;i++){vec3 d=uTorch[i].xyz-vP;float r=dot(d,d);vec3 l=d*inversesqrt(r+1e-3);float f=uTorch[i].w*uTk/(1.+r*.10);L+=(c*(max(dot(N,l),0.)*.85+.15)*ao+F0*pow(max(dot(N,normalize(l+Vd)),0.),40.)*2.)*vec3(4.2,1.65,.42)*f;}
  if(uFlood.x>0.){if(m==49||m==50||m==15||m==1||m==51){float h=max(vP.y,0.);L+=c*uFlood*(.20+1.25*exp(-h*.085))*(.45+.55*max(0.,1.-N.y))*ao;}else if(uPl<.5&&vP.y<3.)L+=c*uFlood*.24*ao*(.55+.45*N.y);
    if(m==45&&vT.y>.20&&vT.y<.5&&vL.y>1.2&&fract(vS*61.7)>.76){gw=1.;c=vec3(2.6,3.2,4.2);}if(m==47||m==48)L+=c*uFlood*.10;if(m==24)L+=c*uFlood*.22;}
  vec3 R=reflect(-Vd,N);float fr=pow(1.-nv,5.);vec3 env=R.y>0.?mix(uHor*1.25+uFogC*.35,uSky*1.1,smoothstep(0.,.55,R.y)):mix(uHor+uFogC*.3,uGnd,smoothstep(0.,-.4,R.y));env+=uFogS*pow(max(dot(R,uSV),0.),uPl>.5?60.:14.)*.8;L+=env*mix(F0,vec3(1.),fr*.8)*(1.-ro)*(uPl>.5?.95:.8)*mix(.4,1.,ao);
  float rim=fr*smoothstep(.0,.6,dot(-Vd,uSV));L+=uFogS*rim*.10*(1.-metal);
  if(m==16)L=mix(L,vec3(2.2,.95,.34),smoothstep(.55,1.,vT.y)*.55);L+=c*gw*(m==7?vec3(1.5,1.2,.8):m==50?vec3(5.,3.,1.2)*8.:vec3(2.5));
  float t=1.-exp(-D*uFd.x*exp(-max(vP.y,0.)*uFd.y));vec3 fg=mix(uFogC,uFogS,pow(max(dot(-Vd,uSV),0.),7.));if(uPl>.5)t*=.4;o=vec4(clamp(mix(L,fg,t),0.,60.),1.);}`;
// lake, sea and river
const FS_WATER=G_HEAD+`in vec3 vP;uniform vec3 uCam,uSun,uSunC,uSV,uDeep,uShal,uFogC,uFogS,uPlane,uHor,uSky;uniform vec4 uClip;uniform vec4 uTorch[4];uniform vec2 uFd,uRes;uniform float uT,uRough,uGlit,uLow,uTk;uniform int uYear;uniform sampler2D tW,tR;layout(location=0)out vec4 o;
`+G_NOISE+`void main(){vec3 Vv=uCam-vP;float D=length(Vv);vec3 Vd=Vv/D;vec2 p=vP.xz;float far=smoothstep(12.,190.,D);
  vec3 a=texture(tW,p/11.+vec2(.021,.034)*uT).rgb-.5,b=texture(tW,vec2(p.y,-p.x)/27.+vec2(-.013,.017)*uT).rgb-.5,c=texture(tW,p/73.-vec2(.004,.006)*uT).rgb-.5,e=texture(tW,p/3.7+vec2(-.05,.06)*uT).rgb-.5;
  float k=uYear==2004?1.35:uYear==2014?.50:.40;vec2 s=(a.rg*.50+vec2(-b.g,b.r)*.70+c.rg*.45+e.rg*.22*(1.-far))*k*mix(1.,.45,far);
  vec2 q=p-uPlane.xz;float r=length(q*vec2(1.,.75))+.001;s+=q/r*sin(r*5.5-uT*16.)*exp(-r*.55)*uLow*.50;
  vec3 N=normalize(vec3(-s.x,1.,-s.y));float nv=clamp(dot(N,Vd),0.02,1.);float F=.02+.98*pow(1.-nv,5.);F=mix(F,min(1.,F*1.15+.03),far);
  vec2 u=gl_FragCoord.xy/uRes+vec2(s.x*.085,-abs(s.y)*.05-s.y*.045)*mix(1.,.30,far);vec3 R=texture(tR,clamp(u,vec2(.002),vec2(.998))).rgb;if(uYear>2010)R=mix(R,texture(tR,clamp(u+vec2(0.,-.012-.03*abs(s.y)),vec2(.002),vec2(.998))).rgb,.4);
  float h=a.b+b.b+.5;vec3 body=mix(uDeep,uShal,smoothstep(.35,1.05,h)*.55+(uYear==2004?.30:.12));if(uYear==2004){float ca=pow(max(0.,1.-abs(e.b+a.b)*1.9),6.);body+=vec3(.10,.42,.36)*ca*.55*exp(-D*.03);}
  body*=.55+.45*uSunC*.3;vec3 L=mix(body,R,F);
  // the path of the sun: many small mirrors
  vec2 g=s+(vec2(vn(p*5.+uT*1.3),vn(p*5.3-uT*1.1))-.5)*(uYear==2026?.10:.16)*mix(1.,.7,far);vec3 G=normalize(vec3(-g.x,1.,-g.y)),H=normalize(Vd+uSV);float nh=max(dot(G,H),0.),r2=uRough*uRough;r2*=r2*9.;float dn=nh*nh*(r2-1.)+1.;float sp=r2/(dn*dn)*.32;L+=mix(uSunC,uFogS*1.8,.5)*min(sp,30.)*uGlit*(.25+.75*F)*.55;
  for(int i=0;i<4;i++){vec3 d=uTorch[i].xyz-vP;float z=dot(d,d);vec3 l=normalize(d);float n=max(dot(normalize(vec3(-g.x*1.3,1.,-g.y*1.3)),normalize(l+Vd)),0.);L+=vec3(4.2,1.65,.42)*uTorch[i].w*uTk*(pow(n,900.)*1.1/(1.+z*.012)+.006/(1.+z*.05));}
  if(uLow>.01){float w=exp(-abs(r-1.4-fract(uT*1.7)*2.)*2.4)*uLow*smoothstep(4.,1.,r);L+=uSky*w*.35;}
  float t=1.-exp(-D*uFd.x*.95);vec3 fg=mix(uFogC,uFogS,pow(max(dot(-Vd,uSV),0.),7.));o=vec4(mix(L,fg,t),1.);}`;
// the paving of the square
const FS_GROUND=G_HEAD+`in vec3 vP;uniform vec3 uCam,uSun,uSunC,uSV,uFogC,uFogS,uPlane,uHor,uSky,uGnd,uFlood,uFlash;uniform vec4 uClip;uniform vec2 uFd,uRes;uniform float uT,uWet;uniform int uYear;uniform sampler2D tR,tStone,tW;layout(location=0)out vec4 o;
`+G_NOISE+`void main(){vec3 Vv=uCam-vP;float D=length(Vv);vec3 Vd=Vv/D;vec2 p=vP.xz;vec2 q=p/2.4;q.x+=.5*mod(floor(q.y),2.);vec2 f=abs(fract(q)-.5),w=fwidth(q);float j=clamp(smoothstep(.5-.018-w.x,.5-.018,f.x)+smoothstep(.5-.018-w.y,.5-.018,f.y),0.,1.)*clamp(1.4-max(w.x,w.y)*2.6,0.,1.);
  vec3 c=vec3(.15,.14,.13)*(.8+.4*h21(floor(q)));vec3 t=texture(tStone,p*.09).rgb;c*=.55+1.0*t.g;c*=1.-.6*j;float big=fbm(p*.10,4);
  if(uYear==2025){c=vec3(.060,.060,.064)*(.70+.6*big)*(.85+.3*h21(floor(p*9.)));}
  vec3 L=c*(uSunC*max(uSun.y,0.)+uSky*.9+uFlood*.16+uFlash*.5)*.62;
  // shadow of the plane, a cross with soft edges
  vec3 pl=uPlane+uSun*(-uPlane.y/max(uSun.y,.2));vec2 s=p-pl.xz;float b=.25+uPlane.y*.05;float sh=max(smoothstep(b,-b,abs(s.x)-2.1)*smoothstep(b,-b,abs(s.y+.2)-.55),smoothstep(b,-b,abs(s.x)-.3)*smoothstep(b,-b,abs(s.y-.5)-1.7));if(uYear==2006||uYear==2025)L*=1.-.62*sh;
  if(uWet>0.){float pud=smoothstep(.40,.62,big+.25*uWet-.14)*(1.-j*.6);vec3 n=texture(tW,p/7.+uT*.01).rgb-.5;vec2 u=gl_FragCoord.xy/uRes+n.xy*mix(.05,.010,pud)*vec2(1.,1.6);vec3 R=texture(tR,clamp(u,vec2(.002),vec2(.998))).rgb;R=mix((R+texture(tR,clamp(u+vec2(.006,.016),vec2(.002),vec2(.998))).rgb+texture(tR,clamp(u-vec2(.006,.024),vec2(.002),vec2(.998))).rgb)/3.,R,pud);float F=.05+.95*pow(1.-max(Vd.y,0.),5.);F=mix(F*.55+.05,F*.85+.16,pud);L=mix(L*mix(1.,.45,uWet),R,F*uWet);}
  float g=1.-exp(-D*uFd.x);vec3 fg=mix(uFogC,uFogS,pow(max(dot(-Vd,uSV),0.),7.));o=vec4(mix(L,fg,g),1.);}`;
const POSTF=G_HEAD+G_NOISE+`in vec2 vUV;uniform sampler2D tC,tB,tB1,tR,tD;uniform vec2 uPx,uSS;uniform float uT,uRays,uSee,uSp,uAsp;uniform int uYear;uniform vec3 uRayC;out vec4 o;
vec3 aces(vec3 c){c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c;vec3 a=c*(c+.0245786)-.000090537,b=c*(.983729*c+.4329510)+.238081;c=a/b;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
float zed(vec2 u){float z=texture(tD,u).r;return .6/(1.0003334-z);}
void main(){vec2 u=vUV;vec3 c;vec2 v=u-.5;float mask=texture(tC,u).a;
  if(uYear==2014){vec2 d=v*dot(v,v)*.010;c=vec3(texture(tC,u-d).r,texture(tC,u).g,texture(tC,u+d).b);float z=zed(u);float k=clamp((z-70.)/170.,0.,1.)*.72+clamp((6.-z)/5.,0.,1.)*.8;vec3 b=mix(texture(tB1,u).rgb,texture(tB,u).rgb*.5,.0);c=mix(c,b,k*mask);}else c=texture(tC,u).rgb;
  if(uSp>0.&&uYear>2010){vec2 q=u-vec2(.5,.56);float r=dot(q,q);if(r>.03){vec3 s=c;float w=1.;vec2 st=q*uSp*.0105*smoothstep(.05,.36,r);float j=h21(gl_FragCoord.xy+fract(uT)*31.);for(int i=0;i<7;i++){vec4 x=texture(tC,u-st*(float(i)+j)*.45);if(x.a>.5){s+=min(x.rgb,vec3(9.));w+=1.;}}c=s/w;}}
  vec3 b=texture(tB,u).rgb;vec3 ry=uRays>0.?texture(tR,u).rgb*uRays:vec3(0.);
  if(uYear==2004){c=c*.92+b*.62;float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.22);c=1.-exp(-c*1.18);c=clamp((c-.5)*1.12+.5,0.,1.);}
  else if(uYear==2006){c=c*.66+b*.24;float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,.78)*vec3(1.10,1.0,.76);c=1.-exp(-c*1.15);c=clamp((c-.46)*1.20+.47,0.,1.);}
  else if(uYear==2014){c=mix(c,b*.21,.16)+ry;c=aces(c*1.18);float l=dot(c,vec3(.3,.6,.1));c=mix(c*vec3(.90,1.02,1.10),c*vec3(1.08,1.0,.88),smoothstep(.15,.7,l));c=mix(vec3(l),c,.94);c=mix(c,c*c*(3.-2.*c),.25);}
  else if(uYear==2025){c=mix(c,b*.21,.10);c=aces(c*1.12);float l=dot(c,vec3(.3,.6,.1));c=max(mix(vec3(l),c,1.32),0.);c=mix(c,c*c*(3.-2.*c),.35);}
  else if(uYear==2018){c=mix(c,b*.21,.14);c=aces(c*1.35);}
  else if(uYear==2024){c=mix(c,b*.21,.15);c=aces(c*1.6);}
  else{c=mix(c,b*.21,.13)+ry;c=aces(c*1.15);float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.10);}
  // reflections inside the lens
  if(uSee>0.&&uYear<2015){vec2 a=vec2(uAsp,1.);vec2 s=uSS-.5;for(int i=0;i<5;i++){float f=float(i);vec2 g=.5-s*(.35+f*.42)*(i==3?-.6:1.);float r=length((u-g)*a),R=.018+.03*h11(f+2.)+.02*step(3.5,f);float d=smoothstep(R,R*.86,r)*(.45+.55*smoothstep(R*.5,R,r));vec3 h=.5+.5*cos(6.28*(f*.21+vec3(0.,.33,.6)));c+=h*d*uSee*(uYear==2004?.15:.05);}float r=length((u-uSS)*a);c+=vec3(1.,.85,.6)*uSee*(uYear==2004?.22:.06)*exp(-abs(u.y-uSS.y)*90.)*exp(-abs(u.x-uSS.x)*2.6);}
  c*=1.-dot(v,v)*(uYear==2004?.25:uYear==2014?.75:.50);c=pow(max(c,0.),vec3(1./2.2));float g=h21(gl_FragCoord.xy+fract(uT)*vec2(91.,57.))-.5;c+=g*(uYear==2006?.045:uYear==2014?.055:.014);o=vec4(c,mask);}`;
const FXAAF=G_HEAD+`in vec2 vUV;uniform sampler2D tS;uniform vec2 uPx;out vec4 o;float l(vec3 c){return dot(c,vec3(.3,.59,.11));}
void main(){vec4 M=texture(tS,vUV);float m=l(M.rgb),a=l(texture(tS,vUV+vec2(-1,-1)*uPx).rgb),b=l(texture(tS,vUV+vec2(1,-1)*uPx).rgb),c=l(texture(tS,vUV+vec2(-1,1)*uPx).rgb),d=l(texture(tS,vUV+vec2(1,1)*uPx).rgb);float lo=min(m,min(min(a,b),min(c,d))),hi=max(m,max(max(a,b),max(c,d)));if(hi-lo<max(.035,hi*.10)){o=M;return;}
  vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float k=1./(min(abs(g.x),abs(g.y))+max((a+b+c+d)*.03125,.0078));g=clamp(g*k,-7.,7.)*uPx;vec4 A=.5*(texture(tS,vUV+g*(1./3.-.5))+texture(tS,vUV+g*(2./3.-.5))),B=A*.5+.25*(texture(tS,vUV-g*.5)+texture(tS,vUV+g*.5));float q=l(B.rgb);o=q<lo||q>hi?A:B;}`;
class LitView extends View{
  constructor(st){super(st);this.c=LIT[st.y]}
  programs(){const c=this.c;this.P={w:prog('lit.o',VS_WORLD(''),FS_LIT(false,false)),c:prog('lit.c',VS_WORLD(''),FS_LIT(false,true)),p:prog('lit.pl',VS_PLANE(''),FS_LIT(false,true))};this.Q={w:prog('litr.o',VS_WORLD(''),FS_LIT(true,false)),c:prog('litr.c',VS_WORLD(''),FS_LIT(true,true)),p:prog('litr.pl',VS_PLANE(''),FS_LIT(true,true))};
    this.sky=prog('lit.sky',VS_SKY,G_HEAD+'in vec3 vD;uniform float uHi,uK;layout(location=0)out vec4 o;\n'+G_NOISE+G_SKYF+`uniform vec3 uFogC,uFogS;void main(){vec3 d=normalize(vD);if(d.y<-.02&&uHi>.5){o=vec4(mix(uFogC,uFogS,pow(max(dot(d,uSV),0.),7.)),1.);return;}d.y=max(d.y,.001);o=vec4(min(skyc(normalize(d),uHi>.5),vec3(60.)),1.);}`);
    this.floor=c.land?prog('lit.ground',VS_FLOOR,FS_GROUND):prog('lit.water',VS_FLOOR,FS_WATER);
    this.fx=prog('lit.fx',VS_FX,G_HEAD+FX_IN+'uniform vec3 uSun,uSunC,uSky,uHor,uSV,uFogS,uFlood,uFlash;layout(location=0)out vec4 o;\n'+G_NOISE+`void main(){${CLIP}float r=length(vQ);if(r>1.)discard;vec3 c=fxc(vK.x);if(vK.x>5.5&&vK.x<8.5||vK.x>3.5&&vK.x<4.5){float g=exp(-r*r*7.)*vK.w,k=exp(-r*r*40.)*vK.w;c=vK.x<4.5?c:c*c;o=vec4(vK.x<4.5?c*g*5.:c*g*5.5+vec3(k*2.2),0.);return;}
  if(vK.x>8.5&&vK.x<9.5){if(max(abs(vQ.x),abs(vQ.y)*2.)>.75)discard;o=vec4(c*(uSky+uHor+uSunC*.25+uFlood*.4+uFlash),1.)*min(1.,vK.w*2.);return;}
  if(vK.x>10.5){float f=.30+.70*abs(sin(uT*12.+vK.z*40.));vec2 q=vec2(abs(vQ.x)/f,vQ.y);float u=1.-length((q-vec2(.50,.30))*mat2(.86,-.5,.5,.86)*vec2(1.85,2.7)),d=1.-length((q-vec2(.36,-.30))*vec2(2.6,2.5)),w=max(u,d);float body=step(q.x*f,.05)*step(abs(q.y),.42);if(w<0.&&body<.5)discard;vec3 k=c;if(w<.20||body>.5)k=vec3(.012);float vein=abs(fract(atan(q.y+.05,q.x)*2.6)-.5);if(vein<.06&&w<.8)k=vec3(.012);if(w<.15&&body<.5&&h21(floor(q*13.))>.62)k=vec3(.85);o=vec4(k*(uSky+uHor*1.4+uSunC*.4),1.);return;}
  float n=fbm(vQ*1.7+vK.z*37.+vec2(0.,uT*.25),3);float d=smoothstep(1.,.15,r+(n-.5)*.85)*vK.w;if(vK.x>9.5)d=smoothstep(.95,.70,r)*smoothstep(.35,.85,r+(n-.5)*.5)*vK.w*.8;vec3 V=normalize(vP-uCam);float ph=pow(max(dot(V,uSV),0.),6.);vec3 L=c*(uSky*.9+uHor*.55+uSunC*.30+uFogS*ph*.45+uFlood*.28+uFlash*.6)*(.70+.5*(vQ.y*.4+n));o=vec4(L*d,d);}`);
    this.sc=prog('lit.sc',VS_SCARF,G_HEAD+'in vec3 vP;in vec2 vT;uniform vec4 uClip;uniform vec3 uSky,uHor,uSunC,uFillC,uFlood;layout(location=0)out vec4 o;\n'+`void main(){${CLIP}vec3 c=mix(vec3(.62,.02,.03),vec3(.95,.90,.82),step(.86,vT.y)*step(.5,fract(vT.y*22.)));o=vec4(c*(uSky*.8+uHor*.6+uSunC*.32+uFillC+uFlood*.12)*(.7+.5*vT.x),1.);}`);
    this.disc=prog('lit.disc',G_HEAD+`layout(location=0)in vec2 c;uniform mat4 uVP,uM;uniform float uTop;out vec2 vQ;out vec3 vP;void main(){vQ=c;vP=(uM*(uTop>.5?vec4(c.x*3.3,1.25,c.y*3.3,1.):vec4(c*1.32,2.52,1.))).xyz;gl_Position=uVP*vec4(vP,1.);}`,G_HEAD+`in vec2 vQ;in vec3 vP;uniform vec4 uClip;uniform float uA,uTop;uniform vec3 uSky,uHor;layout(location=0)out vec4 o;void main(){${CLIP}float r=length(vQ);if(r>.98)discard;float a=atan(vQ.y,vQ.x)*2.+uA;float k=.10+.20*pow(.5+.5*cos(a),6.)+.10*smoothstep(.90,.96,r);vec3 c=mix(vec3(.10,.07,.05),vec3(1.,.72,.12),smoothstep(.89,.91,r))*(uSky+uHor);if(uTop>.5){k=.16+.34*pow(.5+.5*cos(a*2.),5.)+.35*smoothstep(.91,.95,r);c=mix(vec3(.55,.52,.48),r>.95?vec3(.80,.05,.06):r>.93?vec3(.95):vec3(.02,.50,.22),smoothstep(.90,.92,r))*(uSky+uHor+.25);}o=vec4(c*k,k);}`);
    this.ray=prog('lit.ray',FSV,G_HEAD+G_NOISE+`in vec2 vUV;uniform sampler2D tB;uniform vec2 uSS;out vec4 o;void main(){vec2 d=(uSS-vUV)/26.;float j=h21(gl_FragCoord.xy);vec3 s=vec3(0.);float w=1.;vec2 u=vUV+d*j;for(int i=0;i<24;i++){vec3 c=texture(tB,u).rgb;float l=max(c.r,max(c.g,c.b));s+=c*smoothstep(1.1,3.2,l)*w;w*=.955;u+=d;}o=vec4(min(s/24.,vec3(3.)),1.);}`);
    this.post=prog('lit.post',FSV,POSTF);this.aa=prog('lit.aa',FSV,FXAAF);
    return[this.P.w,this.P.c,this.P.p,this.Q.w,this.Q.c,this.Q.p,this.sky,this.floor,this.fx,this.sc,this.disc,this.ray,this.post,this.aa]}
  make(w,h){const f=HDR?'rgba16f':'rgba8';this.t={m:target(w,h,{f,depth:true}),l:target(w,h,{}),bl:new Bloom(w,h,this.look.px>700?6:5,f)};if(this.c.refl)this.t.r=target(Math.max(2,w>>1),Math.max(2,h>>1),{f,depth:true});if(this.c.rays)this.t.y=target(Math.max(2,w>>2),Math.max(2,h>>2),{f})}
  uni(f){const c=this.c,y=this.y,fl=this.y===2024?(f.flash||[0,0,0]):[0,0,0],T=c.torch||!c.land?nearTorches(f,4):new Float32Array(16);return{uSun:c.sun,uSunC:c.sunC,uSky:c.sky,uHor:c.hor,uGnd:c.gnd,uFill:c.fill,uFillC:c.fillC,uFogC:c.fog,uFogS:c.fogS,uFd:c.fd,uSV:c.sv,uFlood:c.flood||[0,0,0],uFlash:fl,uSpec:c.spec,uTorch:T,uTk:(c.torch||(y===2014?.7:.35)),uLand:c.land?1:0,uDeep:c.deep,uShal:c.shal,uRough:c.rough,uGlit:c.glit,uYear:y,uT:f.T,uCam:f.eye,uClip:f.clip,uPlane:f.plane&&f.plane.pos||[0,99,0],uLow:f.low,tStone:RES.stone,tStoneN:RES.stoneN,tRock:RES.rock,tRockN:RES.rockN,tMoss:RES.moss,tW:RES.waves,tSky:y===2014?RES.sky2014:RES.sky2026,uLod:3,uWet:c.wet||0}}
  scene(P,f,U,VP,mir){const u={...U,uVP:VP,uMir:mir?1:0},skip=mir?MIRSKIP2:SKIRT,far=this.c.land?190:1e4;for(const cut of[0,1]){const p=cut?P.c:P.w;common(p.use(),f,this.y,u);p.set({uVP:VP});drawWorld(p,f.S,f,{skip:cut?skip:CUTS[mir?1:0],only:cut?CUTOUT:null,far})}
    common(P.p.use(),f,this.y,{...u,uPl:1});P.p.set({uVP:VP});drawPlane(P.p,f,{})}
  render(f){const t=this.t,c=this.c,U=this.uni(f),G=gl,PF=LitView.PF;
    // the world upside down, for the water or the wet stone to mirror
    if(t.r&&!PF.refl){const m=mirror(f.VP);begin(t.r);solid();if(!f.portal)drawOpening({...f,nextLook:linLook(f)},m,1);solid();this.scene(this.Q,f,U,m,true);this.sky.use().set({...U,...skyMir(f),uHi:1});tri();soft();G.blendFuncSeparate(G.ONE,G.ONE_MINUS_SRC_ALPHA,G.ONE,G.ONE_MINUS_SRC_ALPHA);this.fx.use().set(U);drawFx(this.fx,f,{VP:m});G.depthMask(true)}
    begin(t.m);if(f.sc){G.enable(G.SCISSOR_TEST);G.scissor(...f.sc.map((v,i)=>i<2?Math.max(0,Math.floor(v*this.w/f.W)-8):Math.ceil(v*this.w/f.W)+16))}
    solid();drawOpening({...f,nextLook:linLook(f)},f.VP,0,1.15);solid();if(!PF.world)this.scene(this.P,f,U,f.VP,false);this.sc.use().set(U);drawScarf(this.sc,f);
    if(!PF.floor){this.floor.use().set({...U,uVP:f.VP,uFar:c.land?500:1500,uRes:[this.w,this.h],tR:t.r?t.r.c:RES.black});floor6()}if(!PF.sky){this.sky.use().set({...U,...skyU(f),uHi:1});tri()}
    soft();G.blendFuncSeparate(G.ONE,G.ONE_MINUS_SRC_ALPHA,G.ONE,G.ONE_MINUS_SRC_ALPHA);if(f.plane&&!f.plane.hide&&(SHIPS[f.plane.ship||0].prop||SHIPS[f.plane.ship||0].rotor)){this.disc.use().set({...U,uVP:f.VP,uM:f.plane.M,uA:f.plane.spin*2,uTop:SHIPS[f.plane.ship||0].rotor||0});floor6()}
    this.fx.use().set(U);drawFx(this.fx,f);G.depthMask(true);G.disable(G.SCISSOR_TEST);
    const B=PF.bloom?RES.black:t.bl.run(t.m.c,this.w,this.h,{thr:this.y===2004?1.0:this.y===2006?1.05:0,k:.9});const s=M4.tr(f.VP,V.mad(f.eye,c.sv,1000)),see=s[3]>0&&Math.abs(s[0]/s[3])<1.6&&Math.abs(s[1]/s[3])<1.6?1:0,ss=s[3]>0?[s[0]/s[3]*.5+.5,s[1]/s[3]*.5+.5]:[9,9];
    if(t.y&&!PF.bloom){begin(t.y,false);this.ray.use().set({tB:t.bl.m[1].c,uSS:ss});tri()}
    begin(t.l,false);const on=see*smooth(.75,.45,Math.max(Math.abs(ss[0]-.5),Math.abs(ss[1]-.5)));if(f.sc){G.enable(G.SCISSOR_TEST);G.scissor(...f.sc.map((v,i)=>i<2?Math.max(0,Math.floor(v*this.w/f.W)-4):Math.ceil(v*this.w/f.W)+8))}if(!PF.post){this.post.use().set({tC:t.m.c,tB:B,tB1:t.bl.m[1].c,tR:t.y?t.y.c:RES.black,tD:t.m.d,uPx:[1/this.w,1/this.h],uSS:ss,uT:f.time,uRays:t.y?c.rays*see:0,uSee:on*(this.y<2005?1:this.y===2014?1:0),uSp:DIR.calm?0:f.speed*(c.land?.35:1),uAsp:this.w/this.h,uYear:this.y});tri()}G.disable(G.SCISSOR_TEST)}
  show(f){this.aa.use().set({tS:this.t.l.c,uPx:[1/this.w,1/this.h]});tri()}
}
LitView.PF={};const CUTOUT=new Set(['palm','fisher','papel','flame','willow','ceiba']);
const linLook=f=>LOOK[STAGES[(f.S.i+1)%STAGES.length].y].fill.map(c=>c.map(v=>Math.pow(v,2.2)*1.3)),SKIRT=new Set(['skirt']),MIRSKIP2=new Set(['skirt','person','fan','placard','cactus','maguey']);
const CUTS=[new Set([...SKIRT,...CUTOUT]),new Set([...MIRSKIP2,...CUTOUT])];
Object.assign(VIEWS,{sha:LitView,pbr:LitView});
