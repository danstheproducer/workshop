// What all the years share when drawing: textures, the instanced world, the plane, particles and the way a year is shown on screen.
const RES={};
const ANIM={sun:[2.2,0,0,.16],skull:[0,0,0,.16],trajinera:[0,.10,0,0],fisher:[0,.10,0,0],balloon:[.05,1.1,0,0],bird:[0,.6,9,0],milagro:[1.8,0,0,.18]},STILL=[0,0,0,0];
const CROWD={2006:[.86,.55,.0, .66,.64,.60, .05,.05,.06, .55,.06,.05],2018:[.70,.68,.64, .30,.025,.07, .0,.30,.14, .70,.03,.05],2024:[.40,.04,.15, .72,.70,.66, .0,.30,.15, .42,.10,.40]};
const STONE={1976:[.62,.60,.56],1983:[.6,.6,.6],1990:[.80,.60,.40],1997:[.56,.44,.52],2004:[.80,.76,.66],2006:[.60,.55,.48],2014:[.52,.44,.36],2018:[.55,.50,.46],2024:[.50,.47,.46],2025:[.62,.60,.57],2026:[.56,.49,.42],2076:[.86,.70,.45]};
function loadImage(src){return new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('image '+src));i.src=src})}
async function loadRes(base,step){const R=gl.REPEAT,L=[['stone','stone.jpg'],['stoneN','stone_n.jpg'],['moss','moss.jpg'],['rock','rock.jpg'],['rockN','rock_n.jpg'],['waves','waves.jpg'],['sky2014','sky2014.jpg'],['sky2026','sky2026.jpg']];
  RES.white=tex(1,1,{data:new Uint8Array([255,255,255,255])});RES.black=tex(1,1,{data:new Uint8Array([0,0,0,255])});let n=0;
  const get=async([k,f],from)=>{const im=await loadImage(from?from[f]:base+f),sky=k.startsWith('sky');RES[k]=tex(0,0,{src:im,mip:true,wrap:sky?gl.MIRRORED_REPEAT:R,wrapT:sky?gl.CLAMP_TO_EDGE:R,aniso:sky?1:6});gl.generateMipmap(gl.TEXTURE_2D);step&&step(++n/L.length)},bad=[];
  if(typeof IMGDATA!=='undefined'){await Promise.all(L.map(q=>get(q,IMGDATA)));RES.atlas={};return}
  await Promise.all(L.map(q=>get(q).catch(()=>bad.push(q))));
  if(bad.length){try{await new Promise((ok,no)=>{const s=document.createElement('script');s.src=base+'data.js';s.onload=ok;s.onerror=no;document.head.append(s)});await Promise.all(bad.map(q=>get(q,IMGDATA)))}catch(e){for(const[k]of bad)RES[k]=RES[k]||RES.white}}
  RES.atlas={}}
function atlas(y){const k=CROWD[y]?y:0;if(!RES.atlas[k]){RES.atlas[k]=tex(0,0,{src:drawAtlas(k),mip:true,aniso:4});gl.generateMipmap(gl.TEXTURE_2D)}return RES.atlas[k]}
// programs are made once and shared by every visit to the same year
const PROGS=new Map();
function prog(name,vs,fs){let p=PROGS.get(name);if(!p){p=new Prog(name,vs,fs);PROGS.set(name,p)}return p}
const pair=(name,def,fs)=>({w:prog(name+'.World',VS_WORLD(def),fs),p:prog(name+'.Plane',VS_PLANE(def),fs)});
function common(P,f,y,o={}){return P.set({uVP:f.VP,uT:f.T,uCam:f.eye,uClip:f.clip,uYear:y,uStone:STONE[y],uCrowd:CROWD[y]||CROWD[2006],tAtlas:atlas(y),...o})}
const FARW=660;
function drawWorld(P,S,f,o={}){const G=gl,z=f.eye[2],far=o.far||1e4;
  for(const b of S.batches){if(o.skip&&o.skip.has(b.t))continue;if(o.only&&!o.only.has(b.t))continue;const v=o.lines?b.lvao:b.vao;if(!v)continue;if(b.z1!=null&&(b.z0>z+(b.small?6:70)||b.z1<z-(b.small?far:FARW)))continue;
    P.set({uAnim:ANIM[b.t]||STILL});if(o.each)o.each(b,P);const lo=b.far&&b.z1<z-(o.lod||46);G.bindVertexArray(lo?b.farVao:v);G.drawElementsInstanced(G.TRIANGLES,lo?b.far.count:o.lines?b.m.lcount:b.m.count,G.UNSIGNED_SHORT,0,b.n)}}
function drawPlane(P,f,o={}){const p=f.plane;if(!p||p.hide)return;const sh=p.ship||0,m=MODELS[o.wire?'lo':o.lo?'lo':'hi'][(o.wire?'wire':'plane')+(sh||'')],k=(o.wire?'w':o.lo?'l':'h')+sh;
  if(!RES.planeVao)RES.planeVao={};const v=RES.planeVao[k]||(RES.planeVao[k]=m.vao(null,0,[],o.wire));P.set({uM:p.M,uCtl:p.ctl,uProp:[SHIPS[sh].prop||SHIPS[sh].rotor?p.spin:0,SHIPS[sh].rotor?2:o.blades?0:1]});gl.bindVertexArray(v);gl.drawElements(gl.TRIANGLES,o.wire?m.lcount:m.count,gl.UNSIGNED_SHORT,0)}
// --- the opening of a gate -----------------------------------------------------------------------------------------
const FILLP=()=>prog('fill',G_HEAD+`layout(location=0)in vec3 aP;uniform mat4 uVP;uniform vec3 uAt;out float vY;void main(){vY=aP.y;gl_Position=uVP*vec4(aP+uAt,1.);}`,G_HEAD+`in float vY;uniform vec3 uA,uB;uniform float uK;layout(location=0)out vec4 o;layout(location=1)out vec4 g;void main(){o=vec4(mix(uA,uB,smoothstep(0.,13.,vY)),uK);g=vec4(.0,.5,.5,1.);}`);
function gateVao(kind){RES.gv||(RES.gv={});if(RES.gv[kind])return RES.gv[kind];const G=GATES[kind],v=[];for(let i=0;i<G.length-1;i++){const[y0,w0]=G[i],[y1,w1]=G[i+1],a=[-w0,y0,0],b=[w0,y0,0],c=[w1,y1,0],d=[-w1,y1,0];v.push(...a,...b,...c,...a,...c,...d)}
  // a little below the water line so that no seam shows
  const w=G[0][1];v.push(-w,-.6,0,w,-.6,0,w,0,0,-w,-.6,0,w,0,0,-w,0,0);const b=gl.createBuffer(),a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);return RES.gv[kind]={a,n:v.length/3}}
// colour alpha 0 marks "look into the next year here"
function drawOpening(f,VP,k=0,gain=1){const S=f.S;if(!S)return;const g=gateVao(S.st.gate),n=f.nextLook||LOOK[STAGES[(S.i+1)%STAGES.length].y].fill;gl.disable(gl.BLEND);FILLP().use().set({uVP:VP,uAt:[S.exit[0],0,S.exit[1]],uA:V.mul(n[0],gain),uB:V.mul(n[1],gain),uK:k});gl.bindVertexArray(g.a);gl.drawArrays(gl.TRIANGLES,0,g.n)}
// --- smoke, spray, sparks and confetti: one buffer of camera-facing squares ---------------------------------------------
const VS_FX=G_HEAD+`layout(location=0)in vec4 aP;layout(location=1)in vec4 aQ;layout(location=2)in vec2 c;uniform mat4 uVP;uniform vec3 uR,uU;uniform float uGrid;out vec2 vQ;flat out vec4 vK;out vec3 vP;
void main(){float a=aQ.z*6.283;vec2 r=mat2(cos(a),sin(a),-sin(a),cos(a))*c;vQ=c;vK=aQ;
  vP=aP.xyz+(aQ.x>9.5&&aQ.x<10.5?vec3(r.x,0.,r.y):uR*r.x+uU*r.y)*aP.w;gl_Position=uVP*vec4(vP,1.);}`;
// kinds: 0 green 1 white 2 red smoke, 3 spray, 4 gold spark, 5 dark smoke, 6-8 firework sparks, 9 confetti, 10 foam lying on the water
const FX_IN=`in vec2 vQ;flat in vec4 vK;in vec3 vP;uniform vec4 uClip;uniform vec3 uCam;uniform float uT;
vec3 fxc(float k){return k<.5?vec3(.0,.42,.20):k<1.5?vec3(.93,.92,.88):k<2.5?vec3(.80,.03,.06):k<3.5?vec3(.90,.95,1.):k<4.5?vec3(1.,.70,.15):k<5.5?vec3(.05,.045,.05):k<6.5?vec3(.10,1.,.32):k<7.5?vec3(1.,.92,.80):k<8.5?vec3(1.,.10,.12):k<9.5?(vK.z<.33?vec3(.0,.40,.2):vK.z<.66?vec3(.95):vec3(.85,.04,.08)):k<10.5?vec3(.92,.97,1.):vec3(1.,.42,.04);}
`;
const FXB={max:1100};
function fxUpload(list){const G=gl;if(!FXB.b){FXB.d=new Float32Array(FXB.max*8);FXB.b=G.createBuffer();FXB.a=G.createVertexArray();G.bindVertexArray(FXB.a);G.bindBuffer(G.ARRAY_BUFFER,FXB.b);G.bufferData(G.ARRAY_BUFFER,FXB.d.byteLength,G.DYNAMIC_DRAW);for(const l of[0,1]){G.enableVertexAttribArray(l);G.vertexAttribPointer(l,4,G.FLOAT,false,32,l*16);G.vertexAttribDivisor(l,1)}G.bindBuffer(G.ARRAY_BUFFER,GLX.quad.b);G.enableVertexAttribArray(2);G.vertexAttribPointer(2,2,G.FLOAT,false,0,0);G.bindVertexArray(null)}
  const n=Math.min(list.length,FXB.max),d=FXB.d;for(let i=0;i<n;i++){const p=list[i],o=i*8;d[o]=p.x;d[o+1]=p.y;d[o+2]=p.z;d[o+3]=p.r;d[o+4]=p.k;d[o+5]=p.a;d[o+6]=p.q;d[o+7]=p.o}G.bindBuffer(G.ARRAY_BUFFER,FXB.b);if(n)G.bufferSubData(G.ARRAY_BUFFER,0,d.subarray(0,n*8));FXB.n=n}
// particles live in the plane's section; dz,dx carry them into the section being drawn
function drawFx(P,f,o={}){if(!FXB.n)return;const VP=o.VP||f.VP,d=f.fxShift||[0,0],M=new Float32Array(VP);for(let r=0;r<4;r++)M[12+r]+=VP[r]*d[0]+VP[8+r]*d[1];
  P.use().set({uVP:M,uR:f.right,uU:o.up||f.up,uClip:[f.clip[0],f.clip[1],f.clip[2],f.clip[3]+f.clip[0]*d[0]+f.clip[2]*d[1]],uCam:V.sub(f.eye,[d[0],0,d[1]]),uT:f.T});gl.bindVertexArray(FXB.a);gl.drawArraysInstanced(gl.TRIANGLES,0,6,FXB.n)}
// --- scarf --------------------------------------------------------------------------------------------------------
const VS_SCARF=G_HEAD+`layout(location=0)in vec3 aP;layout(location=1)in vec2 aT;uniform mat4 uVP;uniform vec2 uSnap;out vec3 vP;out vec2 vT;void main(){vP=aP;vT=aT;gl_Position=uVP*vec4(aP,1.);if(uSnap.x>0.&&gl_Position.w>0.){vec4 q=gl_Position;q.xy=floor(q.xy/q.w*uSnap+.5)/uSnap*q.w;gl_Position=q;}}`;
function drawScarf(P,f,o={}){const s=f.scarf;if(!s||f.plane.hide)return;const G=gl,n=s.length;if(!RES.sc){RES.sc={b:G.createBuffer(),a:G.createVertexArray(),d:new Float32Array(20*2*5)};G.bindVertexArray(RES.sc.a);G.bindBuffer(G.ARRAY_BUFFER,RES.sc.b);G.bufferData(G.ARRAY_BUFFER,RES.sc.d.byteLength,G.DYNAMIC_DRAW);G.enableVertexAttribArray(0);G.vertexAttribPointer(0,3,G.FLOAT,false,20,0);G.enableVertexAttribArray(1);G.vertexAttribPointer(1,2,G.FLOAT,false,20,12)}
  const d=RES.sc.d,sh=f.fxShift||[0,0];for(let i=0;i<n;i++){const p=s[i],w=.10*(1-.25*i/n);for(const e of[0,1]){const k=(i*2+e)*5,q=e?w:-w;d[k]=p[0]+p[3]*q+sh[0];d[k+1]=p[1]+p[4]*q;d[k+2]=p[2]+p[5]*q+sh[1];d[k+3]=e;d[k+4]=i/(n-1)}}G.bindBuffer(G.ARRAY_BUFFER,RES.sc.b);G.bufferSubData(G.ARRAY_BUFFER,0,d.subarray(0,n*10));
  P.use().set({uVP:o.VP||f.VP,uClip:f.clip,uT:f.T});G.bindVertexArray(RES.sc.a);G.drawArrays(G.TRIANGLE_STRIP,0,n*2)}
// --- large flat square for water or ground, always under the camera -----------------------------------------------------
const VS_FLOOR=G_HEAD+`layout(location=0)in vec2 c;uniform mat4 uVP;uniform vec3 uCam;uniform float uFar;out vec3 vP;void main(){vP=vec3(uCam.x+c.x*uFar,0.,uCam.z+c.y*uFar);gl_Position=uVP*vec4(vP,1.);}`;
const floor6=()=>{gl.bindVertexArray(GLX.quad.a);gl.drawArrays(gl.TRIANGLES,0,6)};
// full screen with the direction of view, for skies
const VS_SKY=G_HEAD+`layout(location=0)in vec2 p;uniform vec3 uR,uU,uF;uniform vec2 uTan;out vec3 vD;out vec2 vUV;void main(){vUV=p*.5+.5;vD=uF+uR*p.x*uTan.x+uU*p.y*uTan.y;gl_Position=vec4(p,.99999,1.);}`;
const skyU=(f,o={})=>({uR:f.right,uU:f.up,uF:f.fwd,uTan:f.tan,uT:f.T,uCam:f.eye,...o});
// The valley's two volcanoes, Popocatépetl and Iztaccíhuatl: height over the horizon at an angle, and how much of it is snow
const G_RIDGE=`
float izta(float a){float h=0.;h+=.080*exp(-pow((a-.17)/.050,2.));h+=.102*exp(-pow((a-.27)/.062,2.));h+=.088*exp(-pow((a-.375)/.050,2.));h+=.052*exp(-pow((a-.46)/.06,2.));return h+.030*smoothstep(.62,.30,abs(a-.02));}
float popo(float a){float x=abs(a+.235);return max(0.,min(.150-.10*max(0.,.018-x),.182*exp(-x*5.4)-.004));}
float ridge(float a,out float snow){float n=(vn(vec2(a*38.,3.))-.5)*.012+(vn(vec2(a*110.,9.))-.5)*.005;float p=popo(a)+n*.5,i=izta(a)+n;snow=p>i?.096:.074;return max(max(p,i),.018+n*.8);}
`;
// --- a year on screen: owns its drawing surfaces, draws into them at its own pace, then shows them ---------------------------
class View{
  constructor(st){this.st=st;this.y=st.y;this.look=LOOK[st.y];this.t={};this.acc=9;this.box=null}
  programs(){return[]}
  size(W,H,q){const[w,h]=this.res(W,H,q);if(this.w===w&&this.h===h)return;this.w=w;this.h=h;this.free();this.make(w,h)}
  // short side of the picture in pixels
  res(W,H,q=1){const k=this.look.px*(this.look.fps===0&&this.look.px>400&&!this.look.step?q:1)/Math.min(W,H);return k>=1?[W,H]:[Math.max(8,Math.round(W*k)),Math.max(8,Math.round(H*k))]}
  due(dt){const r=this.look.fps;if(!r)return true;this.acc+=dt;if(this.acc<1/r-.002)return false;this.acc=this.acc>2/r?0:Math.max(0,this.acc-1/r);return true}
  free(){for(const k in this.t){const t=this.t[k];if(t&&t.free)t.free();else if(Array.isArray(t))t.forEach(x=>x.free())}this.t={}}
}
const LOOK={
  1976:{px:150,fps:20,step:9,fill:[[.0,.12,.05],[.0,.05,.02]]},
  1983:{px:560,fps:30,step:15,fill:[[.0,.16,.07],[.0,.03,.02]]},
  1990:{px:208,fps:60,step:10,fill:[[.98,.78,.50],[.28,.52,.86]]},
  1997:{px:248,fps:24,step:20,fill:[[.95,.38,.20],[.20,.09,.34]]},
  2004:{px:500,fps:0,fill:[[.55,.88,.98],[.08,.38,.82]]},
  2006:{px:620,fps:0,fill:[[.92,.84,.66],[.46,.58,.68]]},
  2014:{px:760,fps:0,fill:[[1.0,.72,.42],[.45,.52,.60]]},
  2018:{px:900,fps:0,fill:[[1.0,.52,.26],[.10,.14,.32]]},
  2024:{px:1080,fps:0,fill:[[.38,.20,.24],[.03,.04,.12]]},
  2025:{px:1080,fps:0,fill:[[.80,.84,.86],[.20,.44,.80]]},
  2026:{px:1080,fps:0,fill:[[1.0,.55,.22],[.42,.26,.42]]},
  2076:{px:820,fps:0,step:9,fill:[[.86,.74,.52],[.80,.66,.44]]}};
