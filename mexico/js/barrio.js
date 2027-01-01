// 2026: the hillside boroughs as they are today. A cable car runs over the rooftops, with painted roofs below and passenger trains alongside.
// Materials: 63 cable car cabin  64 roof mural  65 passenger train  66 concrete  67 self-built house front  68 water tank  69 road
// Houses are seen from above, so what matters is the roof: murals, water tanks, rods waiting for the next floor, washing on the line.
function casa(hi,v){const M=new Mesh(),R=rng(40+v),B=(a,b,o)=>M.box(a,b,o),H=v?3:4,d=2.75;B([-d,-10,-d],[d,H,d],{m:67,ao:[.25,1],skip:'tb'});
  const roof=(x0,z0,x1,z1,y,m)=>{M.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],m,1,[1,1,1],[[0,0],[1,0],[1,1],[0,1]]);for(const s of[0,1]){B([x0,y,s?z1-.16:z0],[x1,y+.34,s?z1:z0+.16],{m:66,skip:'b'});B([s?x1-.16:x0,y,z0],[s?x1:x0+.16,y+.34,z1],{m:66,skip:'b'})}};
  if(v){roof(-d,-d,d,d,H,66);B([-d,H,-d],[.5,H+2.7,d],{m:67,ao:[.7,1],skip:'tb'});roof(-d,-d,.5,d,H+2.7,64)}else roof(-d,-d,d,d,H,64);
  // a mural on one side wall of some of them
  if(v){const y0=.2,y1=H+2.4,x=-d-.04;M.quad([x,y0,-2.4],[x,y0,2.4],[x,y1,2.4],[x,y1,-2.4],64,1,[1,1,1],[[0,0],[1,0],[1,1],[0,1]]);M.quad([-2.4,y0,d+.04],[.3,y0,d+.04],[.3,y1,d+.04],[-2.4,y1,d+.04],64,1,[1,1,1],[[0,0],[1,0],[1,1],[0,1]])}
  const t=v?[1.7,H,-1.5]:[1.7,H,1.6];for(const a of[-.45,.45])for(const b of[-.45,.45])B([t[0]+a-.05,t[1],t[2]+b-.05],[t[0]+a+.05,t[1]+.7,t[2]+b+.05],{m:66});lathe(M,[[.62,.7],[.66,1.5],[.60,1.75],[.24,2.0],[.22,2.12],[.02,2.14]],hi?12:6,68,[.7,1],[1,1,1],t);
  const y=v?H+2.7:H;for(const[x,z]of[[-d+.2,-d+.2],[-d+.2,d-.2],[v?.3:d-.2,-d+.2]])for(let k=0;k<3;k++)B([x+k*.07-.03,y,z-.02],[x+k*.07,y+R.r(.7,1.2),z+.02],{m:14});
  if(hi&&v){for(let k=0;k<5;k++){const z=-2+k*.8;M.quad([1.0,H+.9,z],[1.0,H+.9,z+.6],[1.0,H+1.7,z+.6],[1.0,H+1.7,z],17,1,[1,1,1],[[0,0],[1,0],[1,1],[0,1]])}bar(M,[[1,H+1.7,-2.5],[1,H+1.65,0],[1,H+1.7,2.5]],.02,3,14)}return M}
// unfinished tower of grey block that reaches into the lane, rods and all
function obra(){const M=new Mesh();for(let k=0;k<4;k++){const y=k*3;M.box([-1.8,y?y:-3,-1.8],[1.8,y+2.7,1.8],{m:k%2?66:67,ao:[.6,1],skip:'b'});M.box([-2.1,y+2.7,-2.1],[2.1,y+3,2.1],{m:66,ao:[.7,1]})}for(const a of[-1,1])for(const b of[-1,1])for(let k=0;k<3;k++)M.box([a*1.7+k*.09-.1,12,b*1.7-.03],[a*1.7+k*.09-.05,13+k*.2,b*1.7+.03],{m:14});return M}
// pylon of the cable car, cable height 14.2
function pilon(hi){const M=new Mesh();M.box([-1.5,-3,-1.5],[1.5,.8,1.5],{m:66,skip:'b'});lathe(M,[[.78,.8],[.62,7],[.46,14.4]],hi?18:8,70,[.8,1]);for(const y of[4.5,5.3])lathe(M,[[.74,0],[.72,.45]],hi?18:8,30,[1,1],[1,1,1],[0,y,0]);M.box([-4.2,14.3,-.35],[4.2,14.8,.35],{m:70});for(const s of[-1,1]){M.box([s*3.4-.25,13.95,-2.4],[s*3.4+.25,14.3,2.4],{m:32});for(let k=-3;k<=3;k++)M.box([s*3.4-.14,13.8,k*.68-.16],[s*3.4+.14,14.1,k*.68+.16],{m:39});bar(M,[[s*.4,11.6,0],[s*3.2,14.3,0]],.13,hi?7:4,70)}return M}
// a stretch of avenue with its pavements
function calle(){const M=new Mesh();M.quad([-7.2,.03,6.1],[7.2,.03,6.1],[7.2,.03,-6.1],[-7.2,.03,-6.1],69);for(const s of[-1,1])M.box([s*6.5-.85,.03,-6.1],[s*6.5+.85,.2,6.1],{m:66,skip:'b'});return M}
const cable=()=>{const M=new Mesh();for(const s of[-1,1])M.box([s*3.4-.045,14.28,-6.1],[s*3.4+.045,14.37,6.1],{m:39});return M};
// cabin, its origin at the middle of the body; the arm reaches the cable 3.3 above
function cabina(hi){const M=new Mesh(),n=hi?24:10,sq=(a,p)=>Math.sign(a)*Math.pow(Math.abs(a),p),P=[[.55,-1.15],[.92,-1.08],[1.05,-.75],[1.08,-.1],[1.05,.6],[.93,1.0],[.5,1.16],[.02,1.18]],g=P.map(([r,y])=>[...Array(n+1)].map((_,k)=>{const a=TAU*k/n;return[sq(Math.cos(a),.5)*r,y,sq(Math.sin(a),.5)*r*1.05]}));sheet(M,g,63,(u)=>.7+.3*u,true);
  M.box([-.5,1.15,-.5],[.5,1.3,.5],{m:39});bar(M,[[0,1.2,0],[0,2.2,0],[-.25,2.8,0],[0,3.3,0]],.08,hi?7:4,32);M.box([-.16,3.2,-.5],[.16,3.5,.5],{m:39});return M}
// viaduct: a stretch of 12 along the route, rails on top at height 7
function viaducto(hi){const M=new Mesh();M.box([-2.3,6,-6.05],[2.3,6.7,6.05],{m:66,ao:[.6,1]});for(const s of[-1,1]){M.box([s*2.3-.12,6.7,-6.05],[s*2.3+.12,7.35,6.05],{m:66});M.box([s*.72-.05,6.7,-6.05],[s*.72+.05,6.86,6.05],{m:32})}M.box([-.75,-3,-.75],[.75,5.2,.75],{m:66,ao:[.5,1],skip:'b'});M.frus(5.1,[.75,.75],6,[2.1,.9],66,[.7,.9]);return M}
// one passenger car, 11.6 long; nose at both ends of the train comes from tren1
function tren(hi,nose){const M=new Mesh(),S=[[-1.28,0],[-1.36,.5],[-1.36,2.0],[-1.15,2.65],[-.6,2.85],[.6,2.85],[1.15,2.65],[1.36,2.0],[1.36,.5],[1.28,0]],Z=nose?[[-5.8,1,0],[3.2,1,0],[4.6,.93,-.12],[5.5,.74,-.45],[6.0,.42,-.95]]:[[-5.8,1,0],[5.8,1,0]],g=Z.map(([z,k,d])=>S.map(([x,y])=>[x*k,.25+y*(1-(1-k)*.55),z]));sheet(M,g,65,()=>1);const c=g[g.length-1];for(const q of[g[0],c])for(let i=1;i<q.length-1;i++)M.tri(q[0],q[i],q[i+1],65,.8,[1,1,1],[[0,0],[0,0],[0,0]]);M.box([-1,.0,-5],[1,.3,nose?4:5],{m:39});M.box([-.7,3.05,-3],[.7,3.3,1.5],{m:39,ao:[.8,1]});return M}
// viaduct that crosses the lane, x from -1 to 1, rail level 0
function cruce(){const M=new Mesh();M.box([-1,-.9,-2.2],[1,-.1,2.2],{m:66,ao:[.6,1]});for(const s of[-1,1])M.box([-1,-.1,s*2.2-.12],[1,.5,s*2.2+.12],{m:66});return M}
function combi(){const M=new Mesh();M.box([-.85,.3,-2],[.85,1.15,2],{m:17});M.box([-.78,1.15,-1.6],[.78,1.75,1.3],{m:33,tm:70});for(const x of[-.8,.8])for(const z of[-1.3,1.3])M.box([x-.12,0,z-.33],[x+.12,.62,z+.33],{m:39});return M}
{const base=buildModels;buildModels=function(){base();const o={casa:casa(true,0),casab:casa(true,1),obra:obra(),pilon:pilon(true),cable:cable(),calle:calle(),cabina:cabina(true),viaducto:viaducto(true),tren:tren(true,false),tren1:tren(true,true),cruce:cruce(),combi:combi()};for(const n in o)MODELS.hi[n]=o[n].build()}}
// things that travel along the route by themselves: v metres a second, wrapped between a and b
Section.prototype.mover=function(t,s,x,y,v,o={}){const a=o.a??-30,b=o.b??this.L+20,i=this.put(t,clamp(s,a,b),x,y,{rot:v<0?PI:0,seed:o.seed});if(i<0)return null;const m={t,i,s0:s,s,x,y,v,a,b,rot:v>0?0:PI,hit:o.hit,cross:o.cross};(this.movers||(this.movers=[])).push(m);return m};
Section.prototype.drive=function(t,near){if(!this.movers)return;const used=new Set();for(const m of this.movers){const len=m.b-m.a;let u=(m.s0-m.a+m.v*t)%len;if(u<0)u+=len;u+=m.a;if(m.cross!=null){m.x=u;m.s=m.cross}else m.s=u;const q=this.by&&this.by[m.t];if(!q)continue;const p=this.pos(m.s,m.x,m.y),k=m.i*8,h=this.at(m.s).h,swing=m.t==='cabina'?Math.sin(t*1.1+m.i)*.03:0;q.d[k]=p[0];q.d[k+1]=p[1];q.d[k+2]=p[2];q.d[k+3]=-h+(m.cross!=null?(m.v>0?-PI/2:PI/2):m.v>0?PI:0)+swing;used.add(q)}for(const q of used){gl.bindBuffer(gl.ARRAY_BUFFER,q.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,q.d)}};
function genBarrio(S,R){const L=S.L,e=R.sign();
  // the viaduct on one side, with two trains; houses everywhere else, climbing the hills
  for(let s=-24;s<L+30;s+=12)S.put('viaducto',s,e*16.5,0);for(const[v,s0,n]of[[34,60,6],[-27,L*.62,6]])for(let k=0;k<n;k++)S.mover(k===0||k===n-1?'tren1':'tren',s0-Math.sign(v)*k*11.9,e*16.5+(v>0?0:0),6.75,v,{a:-90,b:L+90,seed:.5});
  for(let s=-20;s<L+24;s+=6.1)for(let j=0;j<11;j++)for(const g of[-1,1]){const x=9.6+j*6.3+R.r(-.5,.5);if(g===e&&x>11.5&&x<21.5)continue;const hill=Math.max(0,x-20)*.34+Math.max(0,x-44)*.25;if(j>1&&R()<.07)continue;S.put(R()<.42?'casab':'casa',s+R.r(-.4,.4),g*x,hill+R.r(-1,.7),{s:[R.r(.96,1.1),1,R.r(.96,1.1)],rot:R.i(0,3)*PI/2+R.r(-.05,.05)})}
  for(let s=10,k=0;s<L;s+=R.r(22,38),k++)S.mover('combi',s,k%2?2.2:-2.2,0,k%2?-9:8,{a:-10,b:L+10});
  for(let s=0;s<L-10;s+=12)S.put('cable',s,0,0);for(let s=-20;s<L+26;s+=12)S.put('calle',s,0,0);S.sides('bird',40,L,90,3,16,{y:17});S.sides('balloon',120,L,260,40,60,{y:26,s:[.7,1]});
  // the cabins themselves are the traffic: one line comes, the other goes
  const gap=lerp(54,38,S.hard);for(let s=70;s<L-60;s+=gap)for(const g of[-1,1])S.mover('cabina',s+(g>0?gap*.5:0),g*3.4,11,g>0?-5:-9,{a:64,b:L-50,hit:1});
  S.linea()}
// pylons in the middle of the lane at a steady pace, and something else between each two
Section.prototype.linea=function(){const R=this.R,end=this.L-70,h=this.hard,Q=lerp(1.04,.84,h)*(1+Math.min(this.lap,6)*.085)*this.ease,go=(s,x,y)=>this.safe.push([s,x,y]);let s=112,px=0,py=7.6,turn=0,last=-1;
  while(s<end){const j=this.skip(s);if(j){s=j+10;continue}
    if(turn++%2===0){const x=R.sign()*R.r(3.6,4.9),y=R.r(6.9,7.9);this.put('pilon',s,0,0);this.solids.push({t:'post',s,x:0,r:.75,h:14.5});go(s-8,x,y);go(s+9,x,y);this.trail(s-16,s+6,t=>[x,y]);px=x;py=y;s+=R.r(40,45)*Q;continue}
    let p;const K=SHIPS[shipOf(this.lap)].gun?[0,1,2,3,3,4]:[0,1,2,3,4];do{p=R.pick(K)}while(p===last);last=p;
    if(p===0){ // a train crosses over the avenue: climb between the two lines of cabins
      this.put('cruce',s,0,6.1,{s:[15,1,1]});for(const q of[-9,9])this.put('viaducto',s,q,-1,{s:[.5,1,.35]});for(let k=0;k<5;k++)this.mover(k===0||k===4?'tren1':'tren',-k*11.9,0,5.9,22*(R()<.5?1:1),{a:-90,b:90,cross:s,seed:.5});this.solids.push({t:'bar',s,y0:4.6,y1:9.0,x0:-20,x1:20});go(s-24,0,7.6);go(s-9,0,11.1);go(s+10,0,11.1);go(s+25,0,8);for(const d of[-10,-4,2,8])this.sun(s+d,0,11.1);px=0;py=8;s+=26}
    else if(p===1){const g=R.sign(),x=-g*R.r(3.6,4.4),y=R.r(6.9,8);for(const q of[1.5,5.2])this.put('obra',s,g*q,0,{s:[1,R.r(.95,1.05),1]});this.solids.push({t:'post',s,x:g*1.5,r:1.9,h:12.4},{t:'post',s,x:g*5.2,r:1.9,h:12.4});go(s-6,x,y);go(s+5,x,y);this.trail(s-14,s+6,t=>[x,y]);px=x;py=y;s+=6}
    else if(p===2){const x=R.r(-3.9,3.9),y=R.r(7.1,8);this.put('wreath',s,x,y);this.solids.push({t:'ring',s,x,y});this.sun(s,x,y);go(s,x,y);this.trail(s-20,s-5,t=>[lerp(px,x,smooth(0,.8,t)),lerp(py,y,smooth(0,.8,t))]);px=x;py=y}
    else if(p===3){const x=R.r(-3.6,3.6),y=7.4,g=lerp(3.7,3.3,h);this.put('papel',s,0,16.4,{s:[11.5,1,1]});for(let q=-6.6;q<=6.7;q+=2.2)if(Math.abs(q-x)>g)this.pin(s,q,7.4+R.r(-.3,.3),{ay:.3,w:1.3});go(s-5,x,y);go(s+4,x,y);this.sun(s-6,x,y);this.sun(s,x,y);px=x;py=y}
    else{const a=R.r(2.5,4.4),y=7.2,f=R()*TAU;this.trail(s-14,s+18,t=>[Math.sin(t*5+f)*a,y],5);for(let t=0;t<=1;t+=.25)go(s-14+t*32,Math.sin(t*5+f)*a,y);px=Math.sin(5+f)*a;py=y;s+=10}
    s+=R.r(40,45)*Q}};
