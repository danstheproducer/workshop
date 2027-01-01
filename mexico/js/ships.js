// The six aircraft, one for each cycle of the journey, and the things added with the secret routes:
// piñatas, the walls and portals of a hidden passage, and the milagro (a votive heart) that repairs the plane.
// Plane meshes: local x points left, z forward. Texture x is the moving part (0 none, 1 propeller, 5 rudder), texture y runs along the chord.
// Parts 7 and 8 are the main and the tail rotor of the helicopter.
// Materials: 61 hummingbird plumage  62 rotor blade  52 piñata paper  53 tricolour wing with step-fret  54 obsidian  55 jade light  57 exhaust fire  58 quetzal feathers  59 jaguar skin  60 turquoise mosaic
// tip/tail: where the smoke leaves. hw: width of the plane for collisions. turn: how briskly it answers. gun: how many barrels.
const SHIPS=[
 {n:'Biplano',tip:[3.5,.35,-.7],tail:[0,-.35,-3.3],rib:[0,.98,-.86],prop:1,hw:1,turn:1,gun:0},
 {n:'Caza 201',tip:[3.45,.02,-.2],tail:[0,.05,-3.3],rib:[0,.15,-3.5],prop:1,hw:.96,turn:1.07,gun:0},
 {n:'Colibrí',tip:[1.55,-.28,-.1],tail:[0,.2,-3.3],rib:[0,.3,-3.6],rotor:1,hw:.88,turn:1.16,gun:0},
 {n:'Halcón',tip:[3.3,.0,-1.5],tail:[0,.05,-3.2],rib:[0,1.5,-3.5],jet:[[0,.05,-3.3]],hw:.86,turn:1.20,gun:1,rate:.27},
 {n:'Jaguar',tip:[3.0,-.02,-2.3],tail:[0,0,-3.2],rib:[0,.1,-3.5],jet:[[.42,0,-3.3],[-.42,0,-3.3]],hw:.84,turn:1.26,gun:2,rate:.17},
 {n:'Quetzalcóatl',tip:[3.3,.25,-2.3],tail:[0,0,-3.3],rib:[0,.3,-3.6],jet:[[.55,0,-3.2],[-.55,0,-3.2],[0,.28,-3.4]],jade:1,hw:.80,turn:1.34,gun:3,rate:.13}];
const shipOf=lap=>clamp(lap,0,SHIPS.length-1);
// tube through ellipses [z, half width, half height, centre height]
function tube(M,S,n,m,cx=0){const g=S.map(([z,a,b,c=0])=>[...Array(n+1)].map((_,k)=>{const t=TAU*k/n;return[cx+Math.cos(t)*a,c+Math.sin(t)*b,z]}));sheet(M,g,m,(u,v)=>.72+.28*Math.sin(v*TAU));return M}
// both wings at once. P: [x, height, leading edge z, trailing edge z, thickness] from root to tip
function wings(M,P,m,K=5){for(const e of[1,-1])for(const s of[1,-1]){const b=M.m.length,g=P.map(([x,y,l,t,h])=>[...Array(K+1)].map((_,j)=>{const c=j/K;return[e*x,y+s*h*2.1*Math.sqrt(c)*(1-c),lerp(l,t,c)]}));sheet(M,g,m,()=>s>0?1:.62);for(let i=b;i<M.m.length;i++)M.t[i*2+1]=((i-b)%(K+1))/K}return M}
const plate=(M,a,b,c,d,m,part=0)=>{M.quad(a,b,c,d,m,1,[1,1,1],[[part,0],[part,0],[part,1],[part,1]])};
// one feather from a, in direction d, flat across w
function feather(M,a,d,w,L,m=58){const p=V.mad(a,d,L*.55),q=V.mad(a,d,L),W=V.mul(w,.62);M.quad(V.sub(a,W),V.add(a,W),V.add(p,w),V.sub(p,w),m,1,[1,1,1],[[0,.1],[0,.1],[0,.6],[0,.6]]);M.tri(V.sub(p,w),V.add(p,w),q,m,1,[1,1,1],[[0,.6],[0,.6],[0,1]])}
function shipMesh(t,hi){const M=new Mesh(),n=hi?20:8,done=()=>{for(let i=0;i<M.m.length;i++)if(![1,5,7,8].includes(M.t[i*2]))M.t[i*2]=0;return M};
  const fire=(x,y,z,r,m,L=1.1)=>{tube(M,[[z+.25,r*1.12,r*1.12,y],[z,r,r,y]],hi?14:6,39,x);tube(M,[[z+.02,r*.86,r*.86,y],[z-L*.4,r*.55,r*.55,y],[z-L,.02,.02,y]],hi?12:5,m,x)},
  glass=(z0,z1,y,w,h,m=33)=>{const k=hi?6:3,g=[];for(let i=0;i<=k;i++){const u=i/k;g.push([...Array((hi?10:4)+1)].map((_,j)=>{const a=PI*j/(hi?10:4),r=Math.pow(Math.sin(PI*clamp(u*.94+.03)),.6);return[Math.cos(a)*w*r,y+Math.sin(a)*h*r,lerp(z0,z1,u)]}))}sheet(M,g,m)};
  if(t===1){ // a stout fighter of the kind flown by the 201st squadron
    tube(M,[[2.45,.30,.30],[2.42,.62,.62],[2.05,.68,.68],[1.35,.66,.68],[1.3,.60,.63],[.2,.56,.62,.03],[-1.2,.40,.46,.08],[-2.6,.17,.24,.14],[-3.35,.03,.08,.18]],n,(p)=>p[2]>1.32?30:Math.abs(p[2]+1.7)<.25?35:Math.abs(p[2]+2.1)<.2?31:Math.abs(p[2]+2.5)<.22?30:32);
    tube(M,[[2.95,.02,.02],[2.75,.14,.14],[2.45,.2,.2]],hi?10:5,31);wings(M,[[.3,-.22,1.35,-.55,.16],[1.6,-.10,1.28,-.45,.13],[2.9,.03,.98,-.30,.09],[3.4,.07,.66,-.12,.06],[3.55,.09,.35,.05,.02]],53);wings(M,[[.1,.2,-2.45,-3.2,.07],[1.2,.24,-2.62,-3.15,.05],[1.42,.25,-2.8,-3.0,.02]],53,3);
    glass(.95,-.75,.5,.36,.52);plate(M,[0,.2,-2.35],[0,1.28,-2.85],[0,1.28,-3.05],[0,.25,-3.0],31);plate(M,[0,.15,-3.0],[0,1.28,-3.05],[0,1.12,-3.42],[0,.2,-3.5],40,5);
    for(let k=0;k<4;k++){const a=k*PI/2,c=Math.cos(a),s=Math.sin(a),f=(r,w,z)=>[c*r-s*w,s*r+c*w,z];plate(M,f(.15,-.07,2.53),f(.15,.07,2.53),f(1.25,.1,2.53),f(1.25,-.1,2.53),k%2?30:35,1)}
    for(const e of[1,-1])for(const x of[1.5,1.75])tube(M,[[1.7,.035,.035,-.1],[1.1,.045,.045,-.1]],5,39,e*x)}
  if(t===2){ // the helicopter: a hummingbird, beak and all
    tube(M,[[3.75,.012,.012,-.10],[2.9,.035,.035,-.06],[2.2,.09,.09,-.02]],hi?8:5,54);tube(M,[[2.35,.06,.06,-.02],[2.15,.34,.30,-.02],[1.6,.60,.54],[.8,.74,.68],[-.2,.72,.68],[-.9,.48,.48,.08],[-1.4,.25,.27,.18],[-2.4,.16,.18,.27],[-3.2,.10,.12,.34]],n,61);
    tube(M,[[.75,.04,.04,.72],[.55,.30,.20,.76],[-.5,.32,.22,.76],[-1.0,.10,.10,.62]],hi?12:6,61);for(const e of[1,-1])tube(M,[[-.45,.11,.11,.80],[-.95,.13,.13,.84]],hi?8:5,39,e*.24);glass(2.02,.35,.16,.55,.58);
    bar(M,[[0,.8,0],[0,1.22,0]],.07,hi?8:4,39);tube(M,[[.17,.05,.05,1.2],[0,.17,.1,1.2],[-.17,.05,.05,1.2]],6,7);
    for(let k=0;k<4;k++){const a=k*PI/2+.3,c=Math.cos(a),s=Math.sin(a),f=(r,w,y=1.24)=>[c*r-s*w,y,s*r+c*w];plate(M,f(.1,-.12),f(.1,.12),f(3.4,.21),f(3.4,-.21),62,7);plate(M,f(.1,-.12),f(.1,-.12,1.30),f(3.4,-.21,1.32),f(3.4,-.21),62,7);plate(M,f(.1,.12),f(.1,.12,1.30),f(3.4,.21,1.32),f(3.4,.21),62,7)}
    plate(M,[0,.35,-2.75],[0,1.25,-3.3],[0,1.25,-3.62],[0,.3,-3.3],30);plate(M,[0,.25,-3.0],[0,-.35,-3.35],[0,-.35,-3.55],[0,.25,-3.3],35);for(let k=0;k<3;k++){const a=k*TAU/3,c=Math.cos(a),s=Math.sin(a),f=(r,w)=>[.16,.42+c*r-s*w,-3.3+s*r+c*w];plate(M,f(0,-.05),f(0,.05),f(.62,.07),f(.62,-.07),31,8)}
    wings(M,[[.1,.32,-2.35,-2.75,.05],[.95,.34,-2.5,-2.78,.03]],53,3);wings(M,[[.5,-.18,.42,-.42,.10],[1.5,-.26,.22,-.34,.06]],53,3);for(let i=-2;i<=2;i++)feather(M,[i*.05,.30,-3.1],V.norm([i*.16,.05,-1]),[.07,0,0],.95);
    for(const e of[1,-1]){bar(M,[[e*.85,-.92,1.75],[e*.85,-1.08,1.4],[e*.85,-1.08,-1.15]],.055,hi?7:4,32);for(const z of[.85,-.55])bar(M,[[e*.85,-1.08,z],[e*.48,-.45,z]],.045,hi?6:4,32);tube(M,[[.45,.03,.03,-.40],[.3,.12,.12,-.40],[-.5,.12,.12,-.40]],hi?10:5,e>0?35:30,e*1.35)}}
  if(t===3){ // the first jet: silver, swept wings
    tube(M,[[2.75,.40,.40],[2.6,.47,.47],[1.9,.56,.56],[.6,.60,.62],[-1,.55,.56],[-2.4,.42,.42],[-3.15,.34,.34]],n,p=>p[2]>2.3?30:Math.abs(p[2]-1.75)<.3?7:Math.abs(p[2]+1.75)<.9?(p[2]>-1.5?35:p[2]>-2?31:30):32);tube(M,[[2.74,.40,.40],[2.2,.30,.30],[2.1,.02,.02]],hi?14:6,42);
    wings(M,[[.4,-.12,1.25,-.75,.13],[1.8,-.06,.05,-1.25,.10],[3.1,0,-1.02,-1.75,.06],[3.3,.01,-1.3,-1.85,.02]],53);wings(M,[[.1,.62,-2.5,-3.2,.06],[1.25,.68,-3.05,-3.5,.03]],53,3);for(const e of[1,-1])tube(M,[[.05,.02,.02],[-.3,.15,.15],[-1.5,.17,.17],[-2.2,.02,.02]],hi?10:5,e>0?35:30,e*3.3);
    glass(1.45,-.25,.46,.34,.46);plate(M,[0,.4,-1.75],[0,1.55,-3.0],[0,1.55,-3.2],[0,.35,-3.0],31);plate(M,[0,.35,-2.9],[0,1.55,-3.05],[0,1.5,-3.5],[0,.4,-3.4],40,5);fire(0,0,-3.15,.33,57,1.3)}
  if(t===4){ // jaguar warrior: spotted delta, two engines, two tails, one gun
    tube(M,[[3.3,.02,.02,-.08],[2.7,.16,.14,-.06],[1.7,.36,.34],[.6,.50,.46],[-.8,.82,.44],[-2.3,.86,.38],[-3.1,.80,.32]],n,p=>p[2]>2.4?54:59);wings(M,[[.5,-.06,1.35,-2.5,.15],[1.5,-.05,-.35,-2.6,.11],[2.8,-.03,-1.75,-2.5,.06],[3.02,-.02,-2.05,-2.45,.02]],59,7);wings(M,[[.42,.06,1.75,1.15,.05],[1.25,.14,1.12,.85,.02]],53,3);
    glass(1.95,.15,.26,.27,.40);for(const e of[1,-1]){plate(M,[e*.62,.3,-1.7],[e*1.05,1.45,-2.75],[e*1.05,1.45,-3.2],[e*.62,.3,-3.05],e>0?35:30);M.box([e*.62-.22,-.42,-.9],[e*.62+.22,.12,.72],{m:54});plate(M,[e*.62-.2,-.4,.73],[e*.62+.2,-.4,.73],[e*.62+.2,.1,.73],[e*.62-.2,.1,.73],42);fire(e*.42,0,-3.1,.31,57,1.5);
      M.tri([e*.12,.17,2.35],[e*.24,.10,2.2],[e*.2,.18,2.05],55,1);plate(M,[e*.2,-.16,2.62],[e*.2,-.02,2.4],[e*.3,-.05,2.0],[e*.33,-.2,2.1],31)}tube(M,[[3.2,.055,.055,-.36],[1.6,.07,.07,-.36]],6,7)}
  if(t===5){ // the feathered serpent, a hundred years on
    tube(M,[[2.1,.42,.40,.02],[1.5,.46,.42],[.4,.54,.46],[-1,.66,.44],[-2.4,.74,.40],[-3.0,.66,.34]],n,(p,N)=>54);M.add(headMesh(hi?'hi':'lo',60),p=>[p[0]*.52,p[1]*.52+.02,p[2]*.56+2.35]);
    wings(M,[[.45,0,1.1,-1.7,.14],[1.4,.06,.05,-1.75,.11],[2.5,.16,-1.05,-1.95,.07],[3.3,.27,-1.85,-2.3,.03]],58,hi?8:4);wings(M,[[.45,.30,.35,.15,.05],[2.9,.24,-1.42,-1.56,.03]],55,2);
    const k=hi?15:7;for(const e of[1,-1]){for(let i=0;i<k;i++){const u=i/(k-1),x=lerp(.75,3.25,u),y=lerp(.02,.27,u),z=lerp(-1.62,-2.2,u);feather(M,[e*x,y,z],V.norm([e*(.10+.55*u),.02+.10*u,-1]),[.11,0,0],lerp(.75,1.25,Math.sin(u*PI*.8)))}
      plate(M,[e*.55,.3,-1.9],[e*.95,1.25,-2.8],[e*.95,1.25,-3.15],[e*.55,.3,-2.95],60);plate(M,[e*.90,1.16,-2.72],[e*.96,1.3,-2.8],[e*.96,1.3,-3.2],[e*.93,1.16,-3.15],55);fire(e*.55,0,-3.0,.27,55,1.7);tube(M,[[1.55,.05,.05,-.05],[.3,.08,.08,-.05]],6,7,e*1.05)}
    fire(0,.28,-3.1,.19,55,1.3);const c=hi?17:9;for(let i=0;i<c;i++){const a=lerp(-.30,PI+.30,i/(c-1)),d=[Math.cos(a),Math.sin(a),0];feather(M,[d[0]*.40,d[1]*.38+.02,1.95],V.norm([d[0]*.72,d[1]*.72,-1]),[-d[1]*.10,d[0]*.10,0],i%2?.95:1.2)}
    glass(1.35,-.4,.34,.29,.36,55);for(let i=0;i<(hi?7:3);i++){const z=-.4-i*(hi?.32:.7);M.tri([0,.40,z],[0,.40,z-.3],[0,.72,z-.34],i%2?60:7,1)}}
  return done()}
// seven-pointed piñata hanging from its rope
function pinata(hi){const M=new Mesh(),n=hi?14:6;lathe(M,[[.02,-.72],[.45,-.56],[.70,-.2],[.72,.15],[.5,.52],[.02,.72]],n,52,[.7,1]);const D=[[0,-1,0]];for(let k=0;k<6;k++){const a=TAU*k/6;D.push([Math.cos(a)*.96,Math.sin(a)*.96,k%2?.18:.28])}
  for(const d0 of D){const d=V.norm(d0),u=V.norm(V.cross(d,[.2,.1,1])),w=V.cross(u,d),m=hi?9:5,b=V.mul(d,.52),t=V.mul(d,1.48),P=a=>V.add(b,V.add(V.mul(u,Math.cos(a)*.34),V.mul(w,Math.sin(a)*.34)));for(let k=0;k<m;k++)M.tri(P(TAU*k/m),P(TAU*(k+1)/m),t,52,[.75,.75,1],[1,1,1],[[0,0],[0,0],[0,1]]);for(let k=0;k<3;k++){const a=k*2.1,c=V.mul(V.add(V.mul(u,Math.cos(a)),V.mul(w,Math.sin(a))),.07);M.tri(V.sub(t,c),V.add(t,c),V.add(V.mad(t,d,.3),[0,-.28,0]),52,1,[1,1,1],[[0,1.2],[0,1.2],[0,1.6]])}}
  bar(M,[[0,.6,0],[0,7,0]],.035,3,4);return M}
// wall of a hidden passage, 12 long, and the portal that stands over it every so often
function muro(hi){const M=new Mesh();M.box([-.5,-2,-6.3],[.5,4.2,6.3],{m:0,ao:[.5,1],skip:'b'});for(const s of[1,-1]){const x=s*.56,a=s>0?[6.3,-6.3]:[-6.3,6.3];M.quad([x,2.4,a[0]],[x,2.4,a[1]],[x,3.9,a[1]],[x,3.9,a[0]],10,[.8,.8,1,1],[1,1,1],[[0,0],[12.6,0],[12.6,1],[0,1]])}M.box([-.75,4.2,-6.3],[.75,4.75,6.3],{m:15,ao:[.7,1]});for(let z=-4.8;z<=5;z+=3.2)M.box([-.45,4.75,z-.6],[.45,5.5,z+.6],{m:1,ao:[.7,1],skip:'b'});return M}
function arco(hi){const M=new Mesh(),R=rng(6);for(const s of[-1,1]){const x=s*3.9;M.box([x-.8,-2,-.8],[x+.8,10.2,.8],{m:13,ao:[.5,1],skip:'b'});M.box([x-1.05,9.4,-1],[x+1.05,10.2,1],{m:15})}
  for(const s of[1,-1]){const q=[[-5,10.2,s*.95],[5,10.2,s*.95],[5,11.7,s*.95],[-5,11.7,s*.95]],uv=[[0,0],[10,0],[10,1],[0,1]];if(s<0){q.reverse();uv.reverse()}M.quad(...q,10,[.8,.8,1,1],[1,1,1],uv)}M.box([-5,10.2,-.94],[5,11.7,.94],{m:0,skip:'sn'});M.box([-5.4,11.7,-1.1],[5.4,12.2,1.1],{m:15});for(let x=-4;x<=4;x+=2)M.box([x-.6,12.2,-.5],[x+.6,13,.5],{m:1,skip:'b'});
  for(let i=0;i<=(hi?26:10);i++){const a=i/(hi?26:10);bloom(M,[lerp(-3.1,3.1,a),10.1-1.1*Math.pow(a*2-1,2)*-1-1.1,1],hi?R.r(.26,.4):.5,R,false,i%5==2?1:i%5==4?15:6)}return M}
// milagro: a votive heart in gold, crowned with a flame
function milagro(hi){const M=new Mesh(),n=hi?26:12,P=[...Array(n)].map((_,i)=>{const t=TAU*i/n;return[Math.pow(Math.sin(t),3)*.85,(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))/16*.85]});for(const s of[1,-1])for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],q=[[0,.05,s*.38],[a[0],a[1],s*.06],[b[0],b[1],s*.06]];M.tri(...(s>0?[q[0],q[2],q[1]]:q),30,[1,.8,.8])}
  for(let i=0;i<14;i++){const a=TAU*i/14;M.tri([Math.cos(a-.13)*.95,Math.sin(a-.13)*.95,0],[Math.cos(a+.13)*.95,Math.sin(a+.13)*.95,0],[Math.cos(a)*(i%2?1.35:1.6),Math.sin(a)*(i%2?1.35:1.6),0],7,1)}for(const x of[-.2,0,.2])M.tri([x-.16,.6,0],[x+.16,.6,0],[x*1.4,x?1.2:1.5,0],7,1);return M}
const buildBase=buildModels;buildModels=function(){buildBase();for(const k of['hi','lo']){const h=k==='hi',o={pinata:pinata(h),muro:muro(h),arco:arco(h),milagro:milagro(h)};for(let t=1;t<SHIPS.length;t++)o['plane'+t]=shipMesh(t,h);if(!h){for(const n of['pinata','muro','arco','milagro'])o[n].autoEdges(.5);for(let t=1;t<SHIPS.length;t++){const w=o['wire'+t]=shipMesh(t,false);w.autoEdges(.82)}}for(const n in o)MODELS[k][n]=o[n].build()}};
