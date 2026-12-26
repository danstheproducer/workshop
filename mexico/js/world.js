// The journey: which places, in which year, and what stands in each of them.
// r: which renderer draws it.  gate: monument you fly through to reach the next year.
const W=6.4; // half width of the flying lane
const STAGES=[
 {y:1976,place:'Teotihuacán',r:'bit',gate:'templo',len:380,gen:genTeo},
 {y:1983,place:'Chichén Itzá',r:'vec',gate:'templo',len:420,gen:genChichen},
 {y:1990,place:'Xochimilco',r:'pix',gate:'arcos',len:460,gen:genXochi},
 {y:1997,place:'Pátzcuaro',r:'low',gate:'flores',len:460,gen:genPatz},
 {y:2004,place:'Tulum',r:'sha',gate:'roca',len:440,gen:genTulum},
 {y:2006,place:'Zócalo',r:'sha',gate:'monumento',len:400,gen:genZocalo,land:1},
 {y:2014,place:'Cañón del Sumidero',r:'pbr',gate:'roca',len:460,gen:genSumidero},
 {y:2018,place:'Zócalo',r:'pbr',gate:'monumento',len:400,gen:genZocalo,land:1},
 {y:2024,place:'Zócalo',r:'pbr',gate:'monumento',len:420,gen:genZocalo,land:1},
 {y:2026,place:'Tenochtitlan',r:'pbr',gate:'templo',len:560,gen:genTeno},
 {y:2076,place:'El códice',r:'cod',gate:'templo',len:400,gen:genCodex}];
const LO={bit:1,vec:1,low:1};
class Section{
  constructor(k,seed=1){ // k counts gates since the start; every 11 gates the journey repeats a bit faster
    this.k=k;this.i=((k%STAGES.length)+STAGES.length)%STAGES.length;this.lap=Math.floor(k/STAGES.length);const st=this.st=STAGES[this.i];this.L=st.len;const R=this.R=rng(seed*7919+this.i*131+this.lap*17);
    // the route: heading swings gently and returns to zero at both ends so that sections join up
    const n=this.n=Math.ceil((this.L+140)/2),A=st.land?.12:.42,p1=R()*TAU,p2=R()*TAU;this.px=new Float32Array(n+1);this.pz=new Float32Array(n+1);this.ph=new Float32Array(n+1);
    for(let i=0,x=0,z=0;i<=n;i++){const s=i*2,w=smooth(10,120,s)*smooth(this.L-20,this.L-130,s),h=A*w*(.65*Math.sin(TAU*s/310+p1)+.45*Math.sin(TAU*s/170+p2));this.px[i]=x;this.pz[i]=z;this.ph[i]=h;x+=Math.sin(h)*2;z-=Math.cos(h)*2}
    const e=this.at(this.L);this.exit=[e.x,e.z];
    this.items={};this.solids=[];this.picks=[];this.safe=[[0,0,st.land?9:4.5]];this.torch=[];
    st.gen(this,R,st);this.gateAt(st.gate,st);this.picks.sort((a,b)=>a.s-b.s);this.solids.sort((a,b)=>a.s-b.s);this.safe.push([this.L-26,0,6],[this.L+20,0,5.5]);this.safe.sort((a,b)=>a[0]-b[0])}
  at(s){const f=clamp(s/2,0,this.n-1.001);if(s<0)return{x:0,z:-s,h:0};const i=Math.floor(f),t=f-i;return{x:lerp(this.px[i],this.px[i+1],t),z:lerp(this.pz[i],this.pz[i+1],t),h:lerp(this.ph[i],this.ph[i+1],t)}}
  // world position of a point given along the route, to the right and up
  pos(s,x,y){const a=this.at(s);return[a.x+Math.cos(a.h)*x,y,a.z+Math.sin(a.h)*x]}
  put(type,s,x,y=0,o={}){const p=this.pos(s,x,y),h=this.at(s).h,q=o.s??1,S=Array.isArray(q)?q:[q,q,q];(this.items[type]||(this.items[type]=[])).push(p[0],p[1],p[2],-h+(o.rot||0),S[0],S[1],S[2],o.seed??this.R());return this.items[type].length/8-1}
  post(kind,s,x,h,o={}){const r=o.r||1.1;if(kind==='atlante'){const q=h/9.3;this.put(kind,s,x,0,{s:[q,q,q]})}else if(kind==='cactus')this.put(kind,s,x,0,{s:h/8.5,rot:this.R()*3});else{this.put(kind,s,x,0,{s:[r*.92,h,r*.92]});if(kind==='column'){this.put('cap',s,x,h);if(o.fire!==false){this.put('flame',s,x,h+1.1);this.torch.push([...this.pos(s,x,h+2),1])}}if(kind==='candle'){this.put('flame',s,x,h-.05,{s:[.55,.8,.55]});this.torch.push([...this.pos(s,x,h+1),1])}}
    if(!this.st.land)this.put('skirt',s,x,0,{s:[r*1.15,1,r*1.15]});this.solids.push({t:'post',s,x,r:kind==='atlante'?h/9.3*1.15:kind==='cactus'?.8:r,h})}
  span(kind,s,y,o={}){this.put(kind,s,0,y,{s:[W+5.5,1,1]});if(kind!=='papel'){this.solids.push({t:'bar',s,y0:y-(kind==='bridge'?.7:.9),y1:y+(kind==='bridge'?2.2:.9)});for(const e of[-1,1]){const c=o.post||'column';this.put(c,s,e*(W+4.3),0,{s:[1,y-.6,1]});this.put('skirt',s,e*(W+4.3))}}}
  ring(kind,s,x,y){this.put(kind,s,x,y);if(y>4)this.put(this.st.r==='pix'||this.st.r==='low'?'candle':'column',s,x,0,{s:[.35,Math.max(.5,y-3.6),.35]});this.solids.push({t:'ring',s,x,y});this.sun(s,x,y)}
  sun(s,x,y){const t=this.st.y===1997?'skull':'sun',i=this.put(t,s,x,y,{s:t==='skull'?.62:.68});this.picks.push({s,x,y,t,i,on:true})}
  // a line of suns that also teaches a safe way through
  trail(s0,s1,f,step=6){for(let s=s0;s<=s1;s+=step){const[x,y]=f((s-s0)/(s1-s0));this.sun(s,x,y);}}
  sides(type,a,b,step,near,far,o={}){for(const e of o.only||[-1,1])for(let s=a+(e>0?step*.5:0)*(o.even?0:1);s<b;s+=step*this.R.r(.8,1.25)){const x=e*this.R.r(near,far),q=(o.s?this.R.r(o.s[0],o.s[1]):1);if(o.skip&&this.R()<o.skip)continue;this.put(type,s,x,o.y||0,{s:q,rot:o.face?(e<0?PI/2:-PI/2)+(o.jit?this.R.r(-o.jit,o.jit):0):o.spin?this.R()*TAU:0,seed:o.seed})}}
  gateAt(g){const L=this.L;this.put(g,L,0,0,{rot:0,seed:.3});for(const e of[-1,1]){if(g==='templo'){this.put('flag',L-3,e*13.2,21.8,{s:1.7,rot:-.5});this.torch.push([...this.pos(L-9,e*12,7),1.6])}if(g==='arcos')this.put('flag',L-3,e*9.6,19,{s:1.5,rot:-.4});if(g==='monumento')this.put('flag',L-6,e*15,25,{s:1.6,rot:-.4})}}
  // obstacle course shared by most places. o: post, span, ring, dense
  course(o){const R=this.R,end=this.L-62;let s=78,last=0;const hard=clamp(.35+this.lap*.2+this.i*.02),go=(s,x,y)=>this.safe.push([s,x,y]);let px=0,py=4.5;
    while(s<end){let p;do{p=R.i(0,4)}while(p===last||p===3&&(s>end-46||this.i<2&&!this.lap));last=p;
      if(p===0){const x=R.sign()*R.r(1.6,4),gap=R.r(4.2,5.4);for(const e of[-1,1]){const q=x+e*gap;if(Math.abs(q)<W+2.5)this.post(o.post,s,q,R.r(8,12))}if(R()<hard)this.post(o.post,s,x<0?W+.5:-W-.5,R.r(6,9));const y=R.r(2.6,6);go(s,x,y);this.trail(s-15,s+9,t=>[x,lerp(py,y,smooth(0,.7,t))]);px=x;py=y;s+=R.r(34,42)}
      else if(p===1){const lo=R()<.5,y=lo?R.r(3.0,3.8):R.r(7.4,8.4),k=lo?y+4.2:y-4;this.span(o.span,s,y,{post:o.spanPost});go(s,px*.4,k);this.trail(s-16,s+16,t=>[px*.4,k+(lo?-1:1)*Math.pow(t*2-1,2)*1.6],5.5);px*=.4;py=k;s+=R.r(38,46)}
      else if(p===2){const x=R.r(-3.6,3.6),y=R.r(4.6,7.2);this.ring(o.ring,s,x,y);go(s,x,y);this.trail(s-24,s-6,t=>[lerp(px,x,smooth(0,.8,t)),lerp(py,y,smooth(0,.8,t))]);px=x;py=y;s+=R.r(34,40)}
      else if(p===3){let e=R.sign();for(let k=0;k<3;k++){this.post(o.post,s,e*R.r(.6,2.4),R.r(8,11));const x=-e*R.r(3.2,4.4),y=R.r(2.4,5);go(s,x,y);this.sun(s,x,y);this.sun(s-7,x*.7,y);px=x;py=y;e=-e;s+=R.r(22,26)}s+=10}
      else{const a=R.r(2.5,4.4),y=R.r(1.3,1.8),f=R()*TAU;this.trail(s,s+42,t=>[Math.sin(t*TAU+f)*a,y]);for(let t=0;t<=1;t+=.125)go(s+t*42,Math.sin(t*TAU+f)*a,y);px=Math.sin(f)*a;py=y;s+=60}}}
  upload(){ // one buffer and one vertex array per kind of thing
    const G=gl;this.batches=[];const set=LO[this.st.r]?'lo':'hi';for(const t in this.items){const m=MODELS[set][t]||MODELS.hi[t];if(!m){console.warn('no model',t);continue}const all=new Float32Array(this.items[t]),N=all.length/8,step=N>700?500:N;
      for(let i=0;i<N;i+=step){const d=all.subarray(i*8,Math.min(N,i+step)*8),b=G.createBuffer();G.bindVertexArray(null);G.bindBuffer(G.ARRAY_BUFFER,b);G.bufferData(G.ARRAY_BUFFER,d,/sun|skull/.test(t)?G.DYNAMIC_DRAW:G.STATIC_DRAW);
        const q={t,m,d,b,n:d.length/8,vao:m.vao(b,32,[[5,4],[6,4]]),lvao:m.lcount?m.vao(b,32,[[5,4],[6,4]],true):null};if(/person|fan/.test(t)){q.far=MODELS.hi.personFar;q.farVao=q.far.vao(b,32,[[5,4],[6,4]])}if(step<N){q.z0=1e9;q.z1=-1e9;for(let k=2;k<d.length;k+=8){q.z0=Math.min(q.z0,d[k]);q.z1=Math.max(q.z1,d[k])}}this.batches.push(q)}}
    this.by={};this.batches.forEach(b=>this.by[b.t]=b);return this}
  free(){this.batches.forEach(b=>{gl.deleteBuffer(b.b);gl.deleteVertexArray(b.vao);b.lvao&&gl.deleteVertexArray(b.lvao);b.farVao&&gl.deleteVertexArray(b.farVao)});this.batches=[]}
  take(p){p.on=false;const b=this.by[p.t];if(!b)return;b.d.fill(0,p.i*8+4,p.i*8+7);gl.bindBuffer(gl.ARRAY_BUFFER,b.b);gl.bufferSubData(gl.ARRAY_BUFFER,p.i*32,b.d.subarray(p.i*8,p.i*8+8))}
}
// where the plane would go by itself
function guide(S,s){const L=S.safe;let i=0;while(i<L.length-1&&L[i+1][0]<s)i++;const a=L[i],b=L[Math.min(i+1,L.length-1)],t=b[0]>a[0]?smooth(0,1,(s-a[0])/(b[0]-a[0])):0;return[lerp(a[1],b[1],t),lerp(a[2],b[2],t)]}
// --- the places -------------------------------------------------------------------------------------------------
function genTeo(S,R){S.sides('pyr',-30,S.L-60,86,40,58,{s:[.85,1.35]});S.sides('cactus',10,S.L-40,34,10.5,15,{s:[.7,1.2],spin:1});S.sides('maguey',0,S.L-30,20,9.5,20,{s:[1,1.7],spin:1});S.sides('bird',40,S.L,90,3,16,{y:15});S.course({post:'atlante',span:'beam',ring:'ring'})}
function genChichen(S,R){S.sides('castillo',10,S.L-70,150,36,44,{s:[1.05,1.3]});S.sides('ceiba',0,S.L-30,30,15,40,{s:[.9,1.4],spin:1});for(const e of[-1,1])for(let k=0;k<11;k++)S.put('column',150+k*9,e*13,0,{s:[1,6,1]});S.course({post:'column',span:'beam',ring:'ring'})}
function genXochi(S,R){S.sides('willow',-20,S.L-20,8,10.5,13,{s:[.85,1.2],spin:1});S.sides('willow',-20,S.L-20,11,16,30,{s:[.8,1.2],spin:1});S.sides('garden',-10,S.L-20,11,11.5,12.5,{face:1});S.sides('garden',-10,S.L-20,15,18,22,{face:1});
  S.sides('trajinera',12,S.L-50,30,7.8,9.4,{s:[.95,1.05]});S.sides('house',0,S.L-40,26,24,36,{s:[1,1.5],face:1,jit:.3});S.sides('church',90,S.L-80,210,40,46,{s:[1.2,1.5],face:1});S.sides('balloon',60,S.L+40,95,14,46,{y:22,s:[.9,1.4]});
  for(let s=52;s<S.L-60;s+=74)S.put('papel',s,0,15.2,{s:[11.5,1.25,1]});S.course({post:'column',span:'bridge',ring:'wreath',spanPost:'column'});S.safe.sort((a,b)=>a[0]-b[0]);for(let s=64;s<S.L-80;s+=R.r(52,70)){let ok=0,x=0;for(let t=0;t<14&&!ok;t++){x=R.r(-5,5);ok=1;for(let d=-9;d<=9;d+=3){const g=guide(S,s+d);if(Math.abs(g[0]-x)<3.9&&g[1]<5.6)ok=0}for(const o of S.solids)if(o.t==='post'&&Math.abs(o.s-s)<8&&Math.abs(o.x-x)<3.4)ok=0}if(ok){S.put('trajinera',s,x,0,{s:.95});for(const d of[-3.2,0,3.2])S.solids.push({t:'post',s:s+d,x,r:1.35,h:3.1})}}}
function genPatz(S,R){S.put('island',150,-74,0,{s:1.5,rot:.4});S.put('island',430,92,0,{s:1.2,rot:2});S.sides('house',0,S.L-40,22,26,40,{s:[1,1.5],face:1,jit:.4});S.sides('church',70,S.L-90,190,42,50,{s:[1.2,1.6],face:1});S.sides('fisher',26,S.L-60,42,8,14,{s:[1,1.25],spin:0});S.sides('garden',0,S.L-30,24,13,17,{face:1});S.sides('willow',0,S.L-30,30,18,30,{s:[.9,1.3],spin:1});
  for(let i=0;i<120;i++){const e=R.sign(),x=e*(i%3?R.r(6.8,15):R.r(1,6)),s=R.r(10,S.L-30),h=R.r(.25,.5);S.put('candle',s,x,0,{s:[.17,h,.17]});S.put('flame',s,x,h-.02,{s:[.2,.26,.2]})}for(let s=46;s<S.L-60;s+=60)S.put('papel',s,0,15.4,{s:[11.5,1.25,1]});S.course({post:'candle',span:'beam',ring:'wreath',spanPost:'candle'})}
function genTulum(S,R){S.sides('bluff',20,S.L-70,66,36,46,{s:[.9,1.3],face:0});const n=S.items.bluff.length/8;for(let i=0;i<n;i++){const o=i*8,b=S.items.bluff,sc=b[o+4];if(i%2==0){const t=(S.items.castillo||(S.items.castillo=[]));t.push(b[o],8*sc-.6,b[o+2],R.r(-.2,.2),.42*sc,.42*sc,.42*sc,R())}for(let k=0;k<4;k++){const a=R()*TAU,r=R.r(8,15)*sc;(S.items.palm||(S.items.palm=[])).push(b[o]+Math.cos(a)*r,7.2*sc,b[o+2]+Math.sin(a)*r*.6,R()*TAU,...[1,1,1].map(()=>1*sc*.9),R())}}
  S.sides('palm',0,S.L-30,36,11,16,{s:[.9,1.25],spin:1});S.sides('balloon',80,S.L+40,150,16,40,{y:26,s:[.9,1.4]});S.sides('bird',20,S.L,60,2,20,{y:13});S.course({post:'column',span:'beam',ring:'ring'})}
function genSumidero(S,R){for(const e of[-1,1])for(let s=-40;s<S.L+40;s+=66)S.put('cliff',s,e*R.r(21,29),0,{s:[1,R.r(.8,1.25),1.05],rot:e<0?0:PI});S.sides('ceiba',-10,S.L-20,13,13,19,{s:[.7,1.2],spin:1});S.sides('bird',30,S.L,44,2,14,{y:15});S.course({post:'spire',span:'bridge',ring:'wreath',spanPost:'spire'})}
function genTeno(S,R){S.sides('twin',60,S.L-90,230,44,52,{s:[1.15,1.4]});S.sides('pyr',-20,S.L-70,92,46,74,{s:[.7,1.1]});S.sides('willow',0,S.L-40,17,14,26,{s:[.8,1.2],spin:1});S.sides('garden',0,S.L-40,21,12,20,{s:[1,1.2]});S.sides('maguey',0,S.L-40,42,11.5,16,{s:[1,1.4],spin:1});S.sides('bird',40,S.L,52,2,16,{y:14});S.course({post:'column',span:'beam',ring:'ring'});for(let s=130;s<S.L-90;s+=150)for(const e of[-1,1]){S.put('atlante',s,e*10.5,0,{s:1.15,rot:e<0?.5:-.5})}}
function genCodex(S,R){S.sides('twin',40,S.L-90,150,40,50,{s:[1,1.3]});S.sides('pyr',-10,S.L-70,80,42,66,{s:[.7,1.1]});S.sides('ceiba',0,S.L-40,30,14,30,{s:[.8,1.2],spin:1});S.sides('garden',0,S.L-40,26,11,18,{});S.sides('maguey',0,S.L-40,24,10,18,{s:[1.2,1.9],spin:1});S.course({post:'column',span:'beam',ring:'ring'})}
// The square: people, banners, cathedral, palace and the great flag. Nothing here can be hit: the plane stays high above the crowd
function genZocalo(S,R,st){const L=S.L,X=23;for(let s=14;s<L+30;s+=93){S.put('palace',s,34,0,{rot:-PI/2,seed:.2});if(s>L*.72||s<L*.38)S.put('palace',s,-36,0,{rot:PI/2,seed:.2})}S.put('cathedral',L*.57,-37,0,{rot:PI/2,seed:.5,s:1.3});S.put('bigflag',L*.47,9.5,0,{seed:.5,rot:-.25,s:.95});
  const dens=S.dens=innerWidth<700?1.12:1.02;for(let s=2;s<L-12;s+=dens)for(let x=-X;x<=X;x+=dens){if(R()<.10)continue;const q=R.r(1.28,1.52);S.put(R()<.5?'fan':'person',s+R.r(-.45,.45),x+R.r(-.45,.45),0,{s:[q,q*R.r(.93,1.08),q],rot:PI+R.r(-.6,.6)})}
  for(let i=0;i<260;i++)S.put('placard',R.r(0,L-20),R.r(-X,X),R.r(-.1,.15),{s:R.r(1.4,1.8),rot:R.r(-.4,.4)});for(let i=0;i<36;i++)S.put('banner',10+i*(L-34)/36,R.r(-15,15),.35,{s:R.r(1.1,1.45),rot:R.r(-.12,.12)});for(let i=0;i<110;i++)S.put('flag',R.r(0,L-20),R.r(-X,X),-.6,{s:[.45,.45,.45],rot:R.r(-.6,.6)});
  S.sides('balloon',60,L,110,14,24,{y:27,s:[.5,.8]});let px=0,py=9;for(let s=60;s<L-60;s+=46){const x=R.r(-4.5,4.5),y=R.r(7.5,11);S.trail(s,s+30,t=>[lerp(px,x,smooth(0,1,t)),lerp(py,y,smooth(0,1,t))]);S.safe.push([s+30,x,y]);px=x;py=y}}
