// The flight itself: route, plane, touches, things to collect, smoke. Drawing is left to director.js
const G={mode:'boot',secs:new Map(),k:0,s:20,x:0,y:5,vx:0,vy:0,tx:0,ty:5,roll:0,rollV:0,pitch:0,yaw:0,spin:0,speed:26,boost:0,barrel:0,barrelDir:1,safeT:0,hull:3,suns:0,rings:0,gates:0,t:0,seed:1,parts:[],bursts:[],flash:[0,0,0],keys:{},auto:true,camx:0,camy:7,low:0,crash:0,q:1,warmed:0,fade:0,combo:0,shots:[],secrets:0,hard:false,main:false,show:0,lc:0,ly:0,rollCd:0,cool:0,fire:false,mx:null,my:0};
Object.assign(G,{charge:0,turbo:0,shake:0});
const FULL=25,TURBO=4.2; // suns that fill the turbo, and how many seconds it lasts
const HULL=2; // the second crash ends the flight
const lapOf=k=>Math.floor(k/NST),ship=()=>G.mode==='title'||G.demo?G.show:shipOf(lapOf(G.k));
const KS=.62,CAMB=11.5;
function sec(k){let S=G.secs.get(k);if(!S){S=new Section(k,G.seed).upload();G.secs.set(k,S)}return S}
function dropSec(k){const S=G.secs.get(k);if(S){dropView(S);S.free();G.secs.delete(k)}}
function resetFlight(k,auto){G.demo=false;for(const q of[...G.secs.keys()])dropSec(q);Object.assign(G,{k,s:18,x:0,y:STAGES[((k%NST)+NST)%NST].land?9:5,vx:0,vy:0,roll:0,pitch:0,yaw:0,boost:0,barrel:0,safeT:1.5,hull:HULL,suns:0,rings:0,gates:0,parts:[],bursts:[],flash:[0,0,0],auto,camx:0,low:0,crash:0,charge:0,turbo:0,shake:0,scarf:null,fresh:true,hist:[],shots:[],lc:0,ly:0,rollCd:0,cool:0,fire:false,mx:null,zone:null,follow:null});G.tx=0;G.ty=G.y;G.camy=G.y+3.6;sec(k);sec(k+1)}
function hit(S){if(G.turbo>0||G.safeT>0||G.barrel>0||G.auto&&!G.test||G.mode!=='play')return;G.hull--;G.safeT=1.9;G.boost=-7;G.charge=Math.floor(G.charge/2);G.shake=1;UI.hurt();UI.suns();SND.fx('hit');try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}for(let i=0;i<26;i++)puff({k:i%3?5:4,r:.12,r1:.5,v:[rnd(6),rnd(5)+1,rnd(6)-6],life:.9});UI.hull();if(G.hull<=0){G.mode='crash';G.crash=0;SND.fx('down')}}
const rnd=a=>(Math.random()*2-1)*a;
// a particle in the plane's section; default place is the plane
function puff(o){if(G.parts.length>1000)return;const p=o.p||G.pos;G.parts.push({x:p[0],y:p[1],z:p[2],vx:o.v?o.v[0]:0,vy:o.v?o.v[1]:0,vz:o.v?o.v[2]:0,k:o.k,r0:o.r||.1,r1:o.r1??o.r??.1,a0:o.a??.85,t:0,life:o.life||.8,q:((G.pn=(G.pn||0)+1)%2)*.5+Math.random()*.5,g:o.g||0,d:o.d||1.5,r:.1,a:0,o:1})}
function planeMatrix(pos,h,pitch,roll,yaw){const a=h+yaw,F=[Math.sin(a)*Math.cos(pitch),Math.sin(pitch),-Math.cos(a)*Math.cos(pitch)],lf=V.norm(V.cross([0,1,0],F)),up=V.cross(F,lf),c=Math.cos(roll),s=Math.sin(roll),L=V.add(V.mul(lf,c),V.mul(up,s)),U=V.sub(V.mul(up,c),V.mul(lf,s));return{L,U,F,M:new Float32Array([...V.mul(L,KS),0,...V.mul(U,KS),0,...V.mul(F,KS),0,...pos,1])}}
const local=(P,x,y,z)=>[P.M[0]*x+P.M[4]*y+P.M[8]*z+P.M[12],P.M[1]*x+P.M[5]*y+P.M[9]*z+P.M[13],P.M[2]*x+P.M[6]*y+P.M[10]*z+P.M[14]];
function step(dt){const S=sec(G.k),st=S.st,land=st.land;G.t+=dt;const lap=lapOf(G.k),sh=ship(),K0=SHIPS[sh];if(G.rollCd>0)G.rollCd-=dt;
  // a little faster at every place, and clearly faster with every cycle
  const cruise=26+((G.k%NST)+NST)%NST*.35+Math.min(lap,4)*4+Math.max(0,lap-4)*2;G.boost=damp(G.boost,0,1.1,dt);if(G.turbo>0){G.turbo-=dt;if(G.turbo<=0){G.turbo=0;G.safeT=Math.max(G.safeT,1.3);SND.fx('turboff');UI.turbo(false)}UI.suns(true)}let v=cruise+G.boost+(G.turbo>0?20:0);if(G.mode==='crash')v=lerp(v,5,clamp(G.crash/1.6));if(G.mode==='title')v=21;G.speed=damp(G.speed,v,3,dt);
  // steering
  const lim=S.limits(G.s,G.x,G.y),lo=lim[2],hi=lim[3],wx=W-.9;S.sway(G.t,G.s);{const N=G.secs.get(G.k+1);if(N&&S.L-G.s<260)N.sway(G.t,0)}
  if(lim[4]&&!lim[4].found&&G.mode!=='title'){const z=lim[4];z.found=1;G.boost=Math.max(G.boost,8);if(G.mode==='play'&&!G.auto){G.secrets++;reward(10);UI.secret(S,z)}}G.zone=lim[4];G.lc=damp(G.lc,Math.abs(G.x)>9.6?Math.sign(G.x)*SIDE:0,3.2,dt);G.ly=damp(G.ly,G.y>13.6?11:0,2.6,dt);
  if(G.mode==='crash'){G.crash+=dt;G.ty=land?6.4:.3;G.tx*=1-dt;if(G.crash>2.3){G.mode='over';UI.over()}}
  else if(G.auto){const z=G.follow&&S.secrets.find(z=>G.s+12>z.s0&&G.s<z.s1-8),[a,b]=guide(S,G.s+12,z);G.tx=a;G.ty=b}
  else{const K=G.keys,kx=(K.right?1:0)-(K.left?1:0),ky=(K.up?1:0)-(K.down?1:0);G.tx+=kx*15*dt;G.ty+=ky*12*dt;if(kx||ky)G.mx=null;if(G.mx!=null){const c=lim[4]&&lim[4].k==='side'?(lim[0]+lim[1])/2:0,r=c?2.3:wx;G.tx=c+G.mx*r;if(G.mx>=1)G.tx=lim[1];if(G.mx<=-1)G.tx=lim[0];const T=land?12.5:11.2;G.ty=G.my>=1?hi:lerp(lo,lim[4]?hi:T,G.my)}if(land&&G.ty<lo+.6)G.ty=damp(G.ty,lo+.6,3,dt)}
  // a secret way in draws the plane along once it touches the edge: a finger has no more room to drag there
  if(!G.auto&&G.mode==='play')for(const z of S.secrets){const a=G.s-z.s0;if(!z.found&&a>-95&&a<z.E*.55){if(Math.random()<dt*16){const q=Math.max(0,a+14)+Math.random()*26;puff({k:4,r:.13,r1:.05,p:z.k==='side'?S.pos(z.s0+q,z.e*(7+Math.random()*8),1+Math.random()*8):S.pos(z.s0+q,rnd(4),(land?13:11.8)+Math.random()*5),v:[rnd(.6),rnd(.6)+.4,0],life:1.1,d:.3,a:.9})}if(a>-30&&!z.rang){z.rang=1;SND.fx('hint')}}
    if(a>4&&a<z.E*.6){if(z.k==='side'){if(G.tx*z.e>wx-.35)G.tx+=z.e*30*dt}else if(G.ty>(land?12.5:11.2)-.35)G.ty+=20*dt}}
  G.shake=damp(G.shake,0,5,dt);
  G.tx=clamp(G.tx,lim[0],lim[1]);G.ty=clamp(G.ty,lo,hi);
  // near the gate the lane narrows to its opening
  const g=smooth(S.L-46,S.L-8,G.s),op=lerp(wx,3.6,g),tx=g>0?clamp(G.tx,-op,op):G.tx,ty=lerp(G.ty,clamp(G.ty,1.4,land?8.4:7.6),g);
  const w=(G.auto?4.2+lap*.55:9.5)*K0.turn,vm=22*K0.turn,um=17*K0.turn,ax=(tx-G.x)*w*w-G.vx*2*w*.92,ay=(ty-G.y)*w*w-G.vy*2*w*.92;G.vx+=clamp(ax,-190,190)*dt;G.vy+=clamp(ay,-150,150)*dt;G.vx=clamp(G.vx,-vm,vm);G.vy=clamp(G.vy,-um,um);G.x+=G.vx*dt;G.y+=G.vy*dt;if(G.y<.5){G.y=.5;G.vy=Math.max(0,G.vy)}
  const s0=G.s;G.s+=G.speed*dt;(G.hist||(G.hist=[])).push([G.s,G.x]);if(G.hist.length>70)G.hist.shift();
  const at=S.at(G.s),dh=(S.at(G.s+6).h-at.h)/6*G.speed;G.pos=S.pos(G.s,G.x,G.y);
  const roll=clamp(G.vx*.085+dh*.55,-1.15,1.15)+Math.sin(G.t*1.3)*.025;G.roll=damp(G.roll,roll,9,dt);G.pitch=damp(G.pitch,clamp(G.vy*.045,-.5,.5)+.035+Math.sin(G.t*1.7)*.008-(K0.rotor?.13:0),9,dt);G.yaw=damp(G.yaw,G.vx*.020,8,dt);let br=0;
  if(G.barrel>0){G.barrel=Math.max(0,G.barrel-dt/.62);const t=1-G.barrel;br=G.barrelDir*TAU*(t*t*(3-2*t))}
  G.spin+=dt*46;if(G.mode==='title')br=Math.sin(G.t*.8)*.5;const P=G.P=planeMatrix(G.pos,at.h,G.pitch,G.roll+br,G.yaw);G.br=br;
  G.ctl=[clamp((roll-G.roll)*1.4+G.vx*.02,-.5,.5),clamp(-(ty-G.y)*.12,-.45,.45),clamp(G.vx*.03,-.4,.4),clamp(G.vx*.05,-.7,.7)+Math.sin(G.t*.7)*.15];
  if(G.safeT>0)G.safeT-=dt;
  if(G.mode!=='title')collide(S,s0,G.s);guns(S,dt,K0);
  trail(S,P,dt,K0);weather(S,dt);scarf(P,dt,K0);
  for(let i=G.parts.length-1;i>=0;i--){const p=G.parts[i];p.t+=dt;if(p.t>p.life){G.parts[i]=G.parts[G.parts.length-1];G.parts.pop();continue}const t=p.t/p.life,e=Math.exp(-p.d*dt);p.vx*=e;p.vy=p.vy*e-p.g*dt;p.vz*=e;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.3&&p.g){p.y=.3;p.vy=0}p.r=lerp(p.r0,p.r1,Math.sqrt(t));p.a=t;p.o=p.a0*Math.pow(1-t,1.15)}
  // through the gate
  if(G.s>=S.L){const E=S.exit;G.s-=S.L;G.k++;G.pos=[G.pos[0]-E[0],G.pos[1],G.pos[2]-E[1]];G.P.M[12]-=E[0];G.P.M[14]-=E[1];for(const p of G.parts){p.x-=E[0];p.z-=E[1]}for(const b of G.bursts){b.x-=E[0];b.z-=E[1]}if(G.scarf)G.scarf.forEach(q=>{q[0]-=E[0];q[2]-=E[1]});G.hist.forEach(q=>q[0]-=S.L);
    if(G.mode==='play'){G.gates++;if(G.hull<HULL){G.hull=HULL;UI.hull()}UI.checkpoint();if(G.k%NST)SND.fx('check')}G.shots=[];G.zone=null;G.boost=Math.max(G.boost,5);SND.gate(sec(G.k).st,G.mode);UI.year(sec(G.k).st,true);UI.cycle();if(G.mode==='play'&&G.k%NST===0){UI.cycle(true);SND.fx('up');for(let i=0;i<90;i++)puff({k:i%3?9:4,r:.14,r1:.10,v:[rnd(13),rnd(11)+2,rnd(8)-G.speed*.8],life:1.6,d:.9,a:1})}}
  if(G.s>30&&!G.secs.has(G.k+1))sec(G.k+1);if(G.s>60)for(const q of[...G.secs.keys()])if(q<G.k)dropSec(q);
}
function collide(S,a,b){const r=G.roll+(G.br||0),hw=Math.abs(Math.cos(r))*1.65*SHIPS[ship()].hw+.25,hh=Math.abs(Math.sin(r))*1.5+.55;
  for(const o of S.solids){if(o.s<a-1.4||o.done)continue;if(o.s>b+1.6)break;if(o.t==='pin'){if(o.s<=b+.9){const dy=Math.abs(o.y-G.y);if(Math.abs(o.x-G.x)<o.r*.85+hw*.84&&dy<o.r*.85+hh*.9){if(G.turbo>0){ram(S,o);continue}burst(S,o);hit(S);G.vx+=(G.x<o.x?-1:1)*7}else if(o.s<b)o.done=1}continue}const dx=Math.abs(o.x-G.x);
    if(o.t==='post'){if(dx<o.r+hw*.86&&G.y<o.h+.5){if(G.turbo>0){ram(S,o);continue}o.done=1;hit(S);G.vx+=(G.x<o.x?-1:1)*9}else if(o.s<b&&dx<o.r+hw+.55&&G.y<o.h+.5&&G.mode==='play'){o.done=1;SND.fx('near')}}
    else if(o.t==='bar'){if(G.x>o.x0&&G.x<o.x1&&G.y+hh>o.y0&&G.y-hh<o.y1){if(G.turbo>0){ram(S,o);continue}o.done=1;hit(S);G.vy+=(G.y<(o.y0+o.y1)/2?-1:1)*8}}
    else if(o.s<=b){o.done=1;const d=Math.hypot(o.x-G.x,o.y-G.y);if(d<2.75){G.rings++;G.boost=11;reward(3);SND.fx('ring');for(let i=0;i<22;i++){const q=i/22*TAU;puff({k:4,r:.16,r1:.04,p:S.pos(o.s,o.x+Math.cos(q)*3,o.y+Math.sin(q)*3),v:[Math.cos(q)*5,Math.sin(q)*5,-14],life:.6})}}}}
  // cabins travel, so they are looked up by where they are now
  if(S.movers)for(const m of S.movers){if(!m.hit||Math.abs(m.s-G.s)>1.5)continue;if(Math.abs(m.x-G.x)<1.0+hw*.84&&Math.abs(m.y-G.y)<1.1+hh*.9&&G.t-(m.at||-9)>1.5){m.at=G.t;if(G.turbo>0){G.shake=.5;SND.fx('crumble');for(let i=0;i<18;i++)puff({k:4,r:.15,r1:.03,v:[rnd(8),rnd(8),rnd(5)],life:.4})}else{hit(S);G.vx+=(G.x<m.x?-1:1)*7}}}
  for(const p of S.picks){if(!p.on||p.s<a-.8)continue;if(p.s>b+1.2)break;if(Math.abs(p.x-G.x)<(G.turbo>0?5.5:2.35)&&Math.abs(p.y-G.y)<(G.turbo>0?5:1.9)){S.take(p);if(p.t==='milagro'){mend(S,p);continue}reward(1);SND.fx('sun');const q=S.pos(p.s,p.x,p.y);for(let i=0;i<7;i++)puff({k:4,r:.13,r1:.03,p:q,v:[rnd(4),rnd(4)+1.5,rnd(4)-16],life:.42})}}}
// the three smoke trails, and spray when the floats touch the water
let trailAcc=0;function trail(S,P,dt,K0){const[tx,ty,tz]=K0.tip,[ax,ay,az]=K0.tail;const st=S.st;trailAcc+=G.speed*dt;const gap=.24;let n=0;while(trailAcc>gap&&n<8){trailAcc-=gap;n++;const back=trailAcc,o=(x,y,z)=>local(P,x,y,z-back/KS),rough=G.mode==='crash'||G.hull<=0;if(K0.jet&&!rough)for(const j of K0.jet)puff({k:K0.jade?6:4,r:.15,r1:.03,p:o(j[0],j[1],j[2]-.9),v:[rnd(.2),rnd(.2),0],life:.20,a:.55});
    if(rough){puff({k:5,r:.22,r1:1.0,p:o(0,.1,-1),v:[rnd(.5),1.2,0],life:1.1,a:.8});continue}
    puff({k:0,r:.09,r1:.30,p:o(tx,ty,tz),v:[rnd(.12),rnd(.12),0],life:.80,a:.9});puff({k:2,r:.09,r1:.30,p:o(-tx,ty,tz),v:[rnd(.12),rnd(.12),0],life:.80,a:.9});puff({k:1,r:.085,r1:.20,p:o(ax,ay,az),v:[rnd(.1),-.5+rnd(.1),0],life:.62,a:.8});
    if(G.hull<HULL&&G.mode==='play'&&Math.random()<.75)puff({k:5,r:.12,r1:.55,p:o(.3,.4,1.4),v:[rnd(.4),1.6,0],life:.7,a:.55})}
  if(G.turbo>0)for(let i=0;i<3;i++){const a=Math.random()*TAU;puff({k:4,r:.20,r1:.03,p:local(P,Math.cos(a)*2.2,Math.sin(a)*1.5,1.5-Math.random()*3),v:[rnd(.5),rnd(.5),G.speed*.25],life:.35,a:1})}
  const low=st.land?0:smooth(1.75,.75,G.y);G.low=damp(G.low,low,10,dt);if(low>.05){const h=G.y;for(let i=0;i<3;i++)for(const e of[-1,1]){if(Math.random()>low)continue;const q=local(P,e*1.05,-1.55,.4-Math.random()*2.6);q[1]=.34;puff({k:3,r:.10+.08*low,r1:.34,p:q,v:[e*(1.4+Math.random()*2.6)*low,(2.4+Math.random()*3.6)*low,-G.speed*.55],life:.50,g:6,a:.62})}
    if(Math.random()<low*.8){const q=local(P,0,-1.6,-1);q[1]=.05;puff({k:10,r:.5,r1:2.3,p:q,life:.8,a:.55*low})}}}
// what hangs in the air of each place: petals, confetti, fireworks, butterflies
function weather(S,dt){const y=S.st.y,c=G.pos;if(!c)return;const ahead=(d,x,h)=>{const p=S.pos(G.s+d,x,h);return p};
  if(y===1997&&Math.random()<dt*34)puff({k:4,r:.10,r1:.09,p:ahead(16+Math.random()*34,rnd(12),2+Math.random()*12),v:[rnd(.6),-.7,rnd(.5)],life:2.4,d:.1,a:1});
  if(y===2018&&Math.random()<dt*75)puff({k:9,r:.11,r1:.11,p:ahead(9+Math.random()*34,rnd(12),6+Math.random()*13),v:[rnd(.8),-1.4,rnd(.8)],life:2.4,d:.1,a:1});
  if(y===2014&&Math.random()<dt*7)puff({k:11,r:.20,r1:.20,p:ahead(24+Math.random()*34,rnd(8),2+Math.random()*7),v:[rnd(1.2),rnd(.8),-9],life:2.6,d:.05,a:1});
  G.flash=G.flash.map(v=>v*Math.exp(-dt*3.4));
  if(y===2024){G.fw=(G.fw||0)-dt;if(G.fw<0){G.fw=.20+Math.random()*.42;const k=6+Math.floor(Math.random()*3),p=ahead(70+Math.random()*75,rnd(30),24+Math.random()*20),n=60,sp=10+Math.random()*10,ring=Math.random()<.3;for(let i=0;i<n;i++){const u=Math.random()*2-1,a=Math.random()*TAU,m=Math.sqrt(1-u*u),q=ring?[Math.cos(i/n*TAU),Math.sin(i/n*TAU),0]:[m*Math.cos(a),u,m*Math.sin(a)],w=sp*(ring?1:.55+.5*Math.random());puff({k:Math.random()<.10?7:k,r:.62,r1:.34,p,v:[q[0]*w*1.6,q[1]*w*1.6,q[2]*w*1.6],life:1.5+Math.random()*.6,g:3.2,d:1.5,a:1})}const C=[[.25,1,.4],[1,.9,.75],[1,.22,.2]][k-6];G.flash=G.flash.map((v,i)=>Math.min(1.6,v+C[i]*.8));SND.fx('boom')}}}
// the pilot's scarf: a short chain dragged by the wind
function scarf(P,dt,K0){const a=local(P,...K0.rib),n=10,L=K0.prop?.155:.22;if(!G.scarf||G.scarf.length!==n){G.scarf=[...Array(n)].map((_,i)=>[a[0]-P.F[0]*L*i,a[1],a[2]-P.F[2]*L*i,0,1,0])}const c=G.scarf;c[0][0]=a[0];c[0][1]=a[1];c[0][2]=a[2];const t=G.t;
  for(let i=1;i<n;i++){const q=c[i],p=c[i-1],k=i/n;let d=[q[0]-p[0]-P.F[0]*G.speed*dt*.55,q[1]-p[1]-P.F[1]*G.speed*dt*.3-.25*dt,q[2]-p[2]-P.F[2]*G.speed*dt*.55];const w=.30*k;d=V.add(d,V.add(V.mul(P.U,Math.sin(t*17-i*1.05)*w*.10),V.mul(P.L,Math.sin(t*12.3-i*.8+1)*w*.13)));d=V.mul(V.norm(d),L);q[0]=p[0]+d[0];q[1]=p[1]+d[1];q[2]=p[2]+d[2];const s=V.norm(V.add(V.add(P.U,V.mul(P.L,.7*Math.sin(t*9-i*.7))),[0,.01,0]));q[3]=s[0];q[4]=s[1];q[5]=s[2]}const s=P.U;c[0][3]=s[0];c[0][4]=s[1];c[0][5]=s[2]}
// the store editions never fire over the crowds of the square
const armed=S=>SHIPS[ship()].gun>0&&!(window.TIENDA&&S.st.land&&!S.st.hab);
// --- guns: from the fourth cycle on. Shots lean a little towards what is in front, which helps on a small screen
function aim(S){let b=null,q=9;for(const o of S.solids){if(o.done||o.s<G.s+10)continue;if(o.s>G.s+125)break;if(o.t!=='pin'&&!(o.t==='post'&&o.refs))continue;const dx=Math.abs(o.x-G.x),dy=o.t==='pin'?Math.abs(o.y-G.y):G.y<o.h?0:9,d=dx+dy*.8+(o.s-G.s)*.012;if(dx<3.4&&dy<3.6&&d<q){q=d;b=o}}return b}
function guns(S,dt,K0){G.cool-=dt;const on=armed(S)&&G.mode==='play'&&(G.auto?aim(S):G.fire||G.keys.fire);if(on&&G.cool<=0){G.cool=K0.rate;const t=aim(S);for(let i=0;i<K0.gun;i++)G.shots.push({s:G.s+1.6,x:G.x+(i-(K0.gun-1)/2)*(K0.gun>2?.75:1.2),y:G.y-.05,t,life:1.25,k:K0.jade?6:4});SND.fx('shot')}
  for(let i=G.shots.length-1;i>=0;i--){const q=G.shots[i],a=q.s;q.life-=dt;q.s+=(G.speed+95)*dt;if(q.t&&!q.t.done){const u=clamp((q.s-a)/Math.max(1,q.t.s-a));q.x=lerp(q.x,q.t.x,u);if(q.t.t==='pin')q.y=lerp(q.y,q.t.y,u)}let gone=q.life<0||q.s>S.L-4;
    if(!gone)for(const o of S.solids){if(o.done||o.s<a-.5)continue;if(o.s>q.s+.5)break;if(o.t==='pin'&&Math.hypot(o.x-q.x,o.y-q.y)<1.9){burst(S,o);reward(3);gone=1;break}if(o.t==='post'&&Math.abs(o.x-q.x)<o.r+.45&&q.y<o.h+.3){gone=1;if(o.refs&&--o.hp<=0){crumble(S,o);reward(1)}else for(let j=0;j<6;j++)puff({k:4,r:.14,r1:.03,p:S.pos(o.s-1,q.x,q.y),v:[rnd(6),rnd(6),rnd(3)],life:.35});break}if(o.t==='bar'&&q.x>o.x0&&q.x<o.x1&&q.y>o.y0&&q.y<o.y1){gone=1;break}}
    if(gone)G.shots.splice(i,1)}}
// suns are the score and the fuel: enough of them set off the turbo, which goes through anything
const reward=n=>{if(G.auto||G.mode!=='play')return;G.suns+=n;if(!G.turbo&&(G.charge+=n)>=FULL)turbo();UI.suns()};
function turbo(){G.charge=0;G.turbo=TURBO;G.shake=.5;UI.turbo(true);SND.fx('turbo');for(let i=0;i<50;i++){const q=i/50*TAU;puff({k:4,r:.24,r1:.05,v:[Math.cos(q)*11,Math.sin(q)*11,-G.speed*.4],life:.7})}}
// what the turbo runs into flies to pieces
function ram(S,o){if(o.t==='pin'){burst(S,o);reward(3);return}o.h??=o.y1;if(o.t==='bar'){o.r=2.6;o.x=G.x}crumble(S,o);reward(1);G.shake=Math.max(G.shake,.55)}
function shotFx(){if(!G.shots.length)return G.parts;const S=sec(G.k),o=[];for(const q of G.shots)for(let j=0;j<4;j++){const p=S.pos(q.s-j*.55,q.x,q.y);o.push({x:p[0],y:p[1],z:p[2],r:.34-j*.05,k:q.k,a:.1,q:.2,o:1})}return o.concat(G.parts)}
// a piñata breaks: paper and sweets
function burst(S,o){S.smash(o);SND.fx('pop');for(let i=0;i<46;i++)puff({k:i%4?9:4,r:.17,r1:.12,p:S.pos(o.s,o.x+rnd(.6),o.y+rnd(.6)),v:[rnd(9),rnd(8)+2,rnd(7)-G.speed*.55],life:1.1,g:7,d:1.1,a:1})}
function crumble(S,o){S.smash(o);SND.fx('crumble');for(let i=0;i<34;i++)puff({k:i%3?5:1,r:.25,r1:.75,p:S.pos(o.s,o.x+rnd(o.r),Math.random()*o.h),v:[rnd(5),rnd(5)+1,rnd(4)-G.speed*.3],life:.9,g:5,a:.9})}
function mend(S,p){const fix=G.hull<HULL;if(fix){G.hull=HULL;UI.hull()}else reward(10);if(fix)UI.say('fixed');SND.fx('up');for(let i=0;i<30;i++){const q=i/30*TAU;puff({k:4,r:.2,r1:.04,p:S.pos(p.s,p.x,p.y),v:[Math.cos(q)*7,Math.sin(q)*7,-G.speed*.7],life:.7})}}
const portrait=()=>DIR.H>DIR.W*1.05;
// The camera follows partly where the plane is and partly where it was a moment ago, so that it slips past the same obstacles
const CAMK={now:.5,k:.88,kl:.68,d:9,a:.10,b:.80};
function was(s){const H=G.hist;if(!H||!H.length)return G.x;for(let i=H.length-1;i>0;i--)if(H[i-1][0]<=s){const a=H[i-1],b=H[i];return lerp(a[1],b[1],clamp((s-a[0])/Math.max(.001,b[0]-a[0])))}return H[0][1]}
function camera(dt){if(DIR.calm)G.shake=0;const S=sec(G.k),pr=portrait(),k=pr?CAMK.k:CAMK.kl,b=CAMB-(G.mode==='title'?3.2:0)+(G.boost>0?G.boost*.10:0)+(pr?0:1.6);G.cb=damp(G.cb||b,b,3,dt);G.camx=damp(G.camx,G.lc+(lerp(was(G.s-G.cb),G.x,CAMK.now)-G.lc)*k,CAMK.d,dt);G.camy=damp(G.camy,G.ly+(G.y-G.ly)*.80+(pr?3.75:3.1),6,dt);
  const cs=G.s-G.cb;let e=S.pos(cs,G.camx+Math.sin(G.t*71)*G.shake*.45,Math.max(1.5,G.camy+Math.sin(G.t*93)*G.shake*.38)),A=S,shift=[0,0],l=S.pos(G.s+17,G.lc+(G.camx-G.lc)*CAMK.a+(G.x-G.lc)*CAMK.b,G.ly+(G.y-G.ly)*.58+(pr?.55:1.5));if(G.mode==='title'&&pr){const q=S.pos(cs,G.x,0);e[0]=q[0];e[2]=q[2];l=S.pos(G.s+17,G.x,0);e[1]=G.y+1.5;l[1]=e[1]-10.6}const fwd=V.sub(l,e);
  if(e[2]>.5&&G.secs.has(G.k-1)){A=G.secs.get(G.k-1);shift=[A.exit[0],A.exit[1]];e=[e[0]+shift[0],e[1],e[2]+shift[1]]}
  const bank=clamp(-G.vx*.006,-.09,.09),up=[Math.sin(bank),Math.cos(bank),0];return{A,B:sec(G.secs.has(A.k+1)?A.k+1:A.k+1),eye:e,fwd,up,shift,fy:((pr?74:54)+(G.fov=damp(G.fov||0,G.turbo>0?13:0,4,dt)))*PI/180}}
function render(dt){const c=camera(dt),P=G.P,plane={ship:ship(),M:P.M,ctl:G.ctl,spin:G.spin,pos:G.pos,hide:G.safeT>0&&G.mode==='play'&&G.hull<HULL&&Math.sin(G.t*38)>.35};
  fxUpload(shotFx());
  drawFrame({A:c.A,B:c.B,eye:c.eye,fwd:c.fwd,up:c.up,fy:c.fy,shiftA:c.shift,plane,planeStep:(n)=>{const q=n<10?.38:n<12?.26:.16,at=sec(G.k).at(G.s),r=Math.round((G.roll+(G.br||0))/q)*q,p=Math.round(G.pitch/.12)*.12,m=planeMatrix(G.pos,at.h,p,r,G.yaw);return{...plane,M:m.M,spin:Math.floor(G.t*n)*1.05}},scarf:G.scarf,time:G.t,dt,speed:clamp((G.speed-14)/16,0,1.5),low:G.low,flash:G.flash,fresh:G.fresh});G.fresh=false}
