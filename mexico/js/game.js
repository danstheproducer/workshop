// The flight itself: route, plane, touches, things to collect, smoke. Drawing is left to director.js
const G={mode:'boot',secs:new Map(),k:0,s:20,x:0,y:5,vx:0,vy:0,tx:0,ty:5,roll:0,rollV:0,pitch:0,yaw:0,spin:0,speed:26,boost:0,barrel:0,barrelDir:1,safeT:0,hull:3,suns:0,rings:0,gates:0,t:0,seed:1,parts:[],bursts:[],flash:[0,0,0],keys:{},auto:true,camx:0,camy:7,low:0,crash:0,q:1,warmed:0,fade:0,combo:0};
const KS=.62,CAMB=11.5;
function sec(k){let S=G.secs.get(k);if(!S){S=new Section(k,G.seed).upload();G.secs.set(k,S)}return S}
function dropSec(k){const S=G.secs.get(k);if(S){dropView(S);S.free();G.secs.delete(k)}}
function resetFlight(k,auto){for(const q of[...G.secs.keys()])dropSec(q);Object.assign(G,{k,s:18,x:0,y:STAGES[((k%11)+11)%11].land?9:5,vx:0,vy:0,roll:0,pitch:0,yaw:0,boost:0,barrel:0,safeT:1.5,hull:3,suns:0,rings:0,gates:0,parts:[],bursts:[],flash:[0,0,0],auto,camx:0,low:0,crash:0,combo:0,scarf:null,fresh:true,hist:[]});G.tx=0;G.ty=G.y;G.camy=G.y+3.6;sec(k);sec(k+1)}
function hit(S){if(G.safeT>0||G.barrel>0||G.auto||G.mode!=='play')return;G.hull--;G.safeT=1.9;G.boost=-7;G.combo=0;SND.fx('hit');try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}for(let i=0;i<26;i++)puff({k:i%3?5:4,r:.12,r1:.5,v:[rnd(6),rnd(5)+1,rnd(6)-6],life:.9});UI.hull();if(G.hull<=0){G.mode='crash';G.crash=0;SND.fx('down')}}
const rnd=a=>(Math.random()*2-1)*a;
// a particle in the plane's section; default place is the plane
function puff(o){if(G.parts.length>1000)return;const p=o.p||G.pos;G.parts.push({x:p[0],y:p[1],z:p[2],vx:o.v?o.v[0]:0,vy:o.v?o.v[1]:0,vz:o.v?o.v[2]:0,k:o.k,r0:o.r||.1,r1:o.r1??o.r??.1,a0:o.a??.85,t:0,life:o.life||.8,q:((G.pn=(G.pn||0)+1)%2)*.5+Math.random()*.5,g:o.g||0,d:o.d||1.5,r:.1,a:0,o:1})}
function planeMatrix(pos,h,pitch,roll,yaw){const a=h+yaw,F=[Math.sin(a)*Math.cos(pitch),Math.sin(pitch),-Math.cos(a)*Math.cos(pitch)],lf=V.norm(V.cross([0,1,0],F)),up=V.cross(F,lf),c=Math.cos(roll),s=Math.sin(roll),L=V.add(V.mul(lf,c),V.mul(up,s)),U=V.sub(V.mul(up,c),V.mul(lf,s));return{L,U,F,M:new Float32Array([...V.mul(L,KS),0,...V.mul(U,KS),0,...V.mul(F,KS),0,...pos,1])}}
const local=(P,x,y,z)=>[P.M[0]*x+P.M[4]*y+P.M[8]*z+P.M[12],P.M[1]*x+P.M[5]*y+P.M[9]*z+P.M[13],P.M[2]*x+P.M[6]*y+P.M[10]*z+P.M[14]];
function step(dt){const S=sec(G.k),st=S.st,land=st.land;G.t+=dt;const lap=Math.floor(G.k/11);
  const cruise=25+Math.min(G.gates,22)*.28+lap*2.5;G.boost=damp(G.boost,0,1.1,dt);let v=cruise+G.boost;if(G.mode==='crash')v=lerp(v,5,clamp(G.crash/1.6));if(G.mode==='title')v=21;G.speed=damp(G.speed,v,3,dt);
  // steering
  const lo=land?6.4:.62,hi=land?12.5:11.2,wx=W-.9;
  if(G.mode==='crash'){G.crash+=dt;G.ty=land?6.4:.3;G.tx*=1-dt;if(G.crash>2.3){G.mode='over';UI.over()}}
  else if(G.auto){const[a,b]=guide(S,G.s+12);G.tx=a;G.ty=b}
  else{const K=G.keys,kx=(K.right?1:0)-(K.left?1:0),ky=(K.up?1:0)-(K.down?1:0);G.tx+=kx*15*dt;G.ty+=ky*12*dt;if(land&&G.ty<lo+.6)G.ty=damp(G.ty,lo+.6,3,dt)}
  G.tx=clamp(G.tx,-wx,wx);G.ty=clamp(G.ty,lo,hi);
  // near the gate the lane narrows to its opening
  const g=smooth(S.L-46,S.L-8,G.s),op=lerp(wx,3.6,g),tx=clamp(G.tx,-op,op),ty=lerp(G.ty,clamp(G.ty,1.4,land?8.4:7.6),g);
  const w=G.auto?4.2:9.5,ax=(tx-G.x)*w*w-G.vx*2*w*.92,ay=(ty-G.y)*w*w-G.vy*2*w*.92;G.vx+=clamp(ax,-190,190)*dt;G.vy+=clamp(ay,-150,150)*dt;G.vx=clamp(G.vx,-22,22);G.vy=clamp(G.vy,-17,17);G.x+=G.vx*dt;G.y+=G.vy*dt;if(G.y<.5){G.y=.5;G.vy=Math.max(0,G.vy)}
  const s0=G.s;G.s+=G.speed*dt;(G.hist||(G.hist=[])).push([G.s,G.x]);if(G.hist.length>70)G.hist.shift();
  const at=S.at(G.s),dh=(S.at(G.s+6).h-at.h)/6*G.speed;G.pos=S.pos(G.s,G.x,G.y);
  const roll=clamp(G.vx*.085+dh*.55,-1.15,1.15)+Math.sin(G.t*1.3)*.025;G.roll=damp(G.roll,roll,9,dt);G.pitch=damp(G.pitch,clamp(G.vy*.045,-.5,.5)+.035+Math.sin(G.t*1.7)*.008,9,dt);G.yaw=damp(G.yaw,G.vx*.020,8,dt);let br=0;
  if(G.barrel>0){G.barrel=Math.max(0,G.barrel-dt/.62);const t=1-G.barrel;br=G.barrelDir*TAU*(t*t*(3-2*t))}
  G.spin+=dt*46;const P=G.P=planeMatrix(G.pos,at.h,G.pitch,G.roll+br,G.yaw);G.br=br;
  G.ctl=[clamp((roll-G.roll)*1.4+G.vx*.02,-.5,.5),clamp(-(ty-G.y)*.12,-.45,.45),clamp(G.vx*.03,-.4,.4),clamp(G.vx*.05,-.7,.7)+Math.sin(G.t*.7)*.15];
  if(G.safeT>0)G.safeT-=dt;
  if(G.mode!=='title')collide(S,s0,G.s);
  trail(S,P,dt);weather(S,dt);scarf(P,dt);
  for(let i=G.parts.length-1;i>=0;i--){const p=G.parts[i];p.t+=dt;if(p.t>p.life){G.parts[i]=G.parts[G.parts.length-1];G.parts.pop();continue}const t=p.t/p.life,e=Math.exp(-p.d*dt);p.vx*=e;p.vy=p.vy*e-p.g*dt;p.vz*=e;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.3&&p.g){p.y=.3;p.vy=0}p.r=lerp(p.r0,p.r1,Math.sqrt(t));p.a=t;p.o=p.a0*Math.pow(1-t,1.15)}
  // through the gate
  if(G.s>=S.L){const E=S.exit;G.s-=S.L;G.k++;G.pos=[G.pos[0]-E[0],G.pos[1],G.pos[2]-E[1]];G.P.M[12]-=E[0];G.P.M[14]-=E[1];for(const p of G.parts){p.x-=E[0];p.z-=E[1]}for(const b of G.bursts){b.x-=E[0];b.z-=E[1]}if(G.scarf)G.scarf.forEach(q=>{q[0]-=E[0];q[2]-=E[1]});G.hist.forEach(q=>q[0]-=S.L);
    if(G.mode==='play'){G.gates++;if(G.hull<3){G.hull++;UI.hull()}}G.boost=Math.max(G.boost,5);SND.gate(sec(G.k).st,G.mode);UI.year(sec(G.k).st,true);if(G.mode==='play'&&G.k%11===0)UI.say('lap')}
  if(G.s>30&&!G.secs.has(G.k+1))sec(G.k+1);if(G.s>60)for(const q of[...G.secs.keys()])if(q<G.k)dropSec(q);
}
function collide(S,a,b){const r=G.roll+(G.br||0),hw=Math.abs(Math.cos(r))*1.65+.25,hh=Math.abs(Math.sin(r))*1.5+.55;
  for(const o of S.solids){if(o.s<a-1.4||o.done)continue;if(o.s>b+1.6)break;const dx=Math.abs(o.x-G.x);
    if(o.t==='post'){if(dx<o.r+hw*.86&&G.y<o.h+.5){o.done=1;hit(S);G.vx+=(G.x<o.x?-1:1)*9}else if(o.s<b&&dx<o.r+hw+.55&&G.y<o.h+.5&&G.mode==='play'){o.done=1;SND.fx('near');if(G.t-(G.nearT||-9)>6){G.nearT=G.t;UI.say('near')}}}
    else if(o.t==='bar'){if(G.y+hh>o.y0&&G.y-hh<o.y1){o.done=1;hit(S);G.vy+=(G.y<(o.y0+o.y1)/2?-1:1)*8}}
    else if(o.s<=b){o.done=1;const d=Math.hypot(o.x-G.x,o.y-G.y);if(d<2.75){G.rings++;G.boost=11;G.combo++;UI.say('ring');SND.fx('ring');for(let i=0;i<22;i++){const q=i/22*TAU;puff({k:4,r:.16,r1:.04,p:S.pos(o.s,o.x+Math.cos(q)*3,o.y+Math.sin(q)*3),v:[Math.cos(q)*5,Math.sin(q)*5,-14],life:.6})}}}}
  for(const p of S.picks){if(!p.on||p.s<a-.8)continue;if(p.s>b+1.2)break;if(Math.abs(p.x-G.x)<2.35&&Math.abs(p.y-G.y)<1.9){S.take(p);G.suns++;UI.suns();SND.fx('sun');const q=S.pos(p.s,p.x,p.y);for(let i=0;i<7;i++)puff({k:4,r:.13,r1:.03,p:q,v:[rnd(4),rnd(4)+1.5,rnd(4)-16],life:.42})}}}
// the three smoke trails, and spray when the floats touch the water
let trailAcc=0;function trail(S,P,dt){const st=S.st;trailAcc+=G.speed*dt;const gap=.24;let n=0;while(trailAcc>gap&&n<8){trailAcc-=gap;n++;const back=trailAcc,o=(x,y,z)=>local(P,x,y,z-back/KS),rough=G.mode==='crash'||G.hull<=0;
    if(rough){puff({k:5,r:.22,r1:1.0,p:o(0,.1,-1),v:[rnd(.5),1.2,0],life:1.1,a:.8});continue}
    puff({k:0,r:.09,r1:.30,p:o(3.5,.35,-.7),v:[rnd(.12),rnd(.12),0],life:.80,a:.9});puff({k:2,r:.09,r1:.30,p:o(-3.5,.35,-.7),v:[rnd(.12),rnd(.12),0],life:.80,a:.9});puff({k:1,r:.085,r1:.20,p:o(0,-.35,-3.3),v:[rnd(.1),-.5+rnd(.1),0],life:.62,a:.8});
    if(G.hull<3&&G.mode==='play'&&Math.random()<(3-G.hull)*.42)puff({k:5,r:.12,r1:.55,p:o(.3,.4,1.4),v:[rnd(.4),1.6,0],life:.7,a:.55})}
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
function scarf(P,dt){const a=local(P,.0,.98,-.86),n=10,L=.155;if(!G.scarf||G.scarf.length!==n){G.scarf=[...Array(n)].map((_,i)=>[a[0]-P.F[0]*L*i,a[1],a[2]-P.F[2]*L*i,0,1,0])}const c=G.scarf;c[0][0]=a[0];c[0][1]=a[1];c[0][2]=a[2];const t=G.t;
  for(let i=1;i<n;i++){const q=c[i],p=c[i-1],k=i/n;let d=[q[0]-p[0]-P.F[0]*G.speed*dt*.55,q[1]-p[1]-P.F[1]*G.speed*dt*.3-.25*dt,q[2]-p[2]-P.F[2]*G.speed*dt*.55];const w=.30*k;d=V.add(d,V.add(V.mul(P.U,Math.sin(t*17-i*1.05)*w*.10),V.mul(P.L,Math.sin(t*12.3-i*.8+1)*w*.13)));d=V.mul(V.norm(d),L);q[0]=p[0]+d[0];q[1]=p[1]+d[1];q[2]=p[2]+d[2];const s=V.norm(V.add(V.add(P.U,V.mul(P.L,.7*Math.sin(t*9-i*.7))),[0,.01,0]));q[3]=s[0];q[4]=s[1];q[5]=s[2]}const s=P.U;c[0][3]=s[0];c[0][4]=s[1];c[0][5]=s[2]}
const portrait=()=>DIR.H>DIR.W*1.05;
// The camera follows partly where the plane is and partly where it was a moment ago, so that it slips past the same obstacles
const CAMK={now:.5,k:.88,kl:.68,d:9,a:.10,b:.80};
function was(s){const H=G.hist;if(!H||!H.length)return G.x;for(let i=H.length-1;i>0;i--)if(H[i-1][0]<=s){const a=H[i-1],b=H[i];return lerp(a[1],b[1],clamp((s-a[0])/Math.max(.001,b[0]-a[0])))}return H[0][1]}
function camera(dt){const S=sec(G.k),pr=portrait(),k=pr?CAMK.k:CAMK.kl,b=CAMB+(G.boost>0?G.boost*.10:0)+(pr?0:1.6);G.cb=damp(G.cb||b,b,3,dt);G.camx=damp(G.camx,lerp(was(G.s-G.cb),G.x,CAMK.now)*k,CAMK.d,dt);G.camy=damp(G.camy,G.y*.80+(pr?3.75:3.1),6,dt);
  const cs=G.s-G.cb;let e=S.pos(cs,G.camx,Math.max(1.5,G.camy)),A=S,shift=[0,0],l=S.pos(G.s+17,G.camx*CAMK.a+G.x*CAMK.b,G.y*.58+(pr?.55:1.5));const fwd=V.sub(l,e);
  if(e[2]>.5&&G.secs.has(G.k-1)){A=G.secs.get(G.k-1);shift=[A.exit[0],A.exit[1]];e=[e[0]+shift[0],e[1],e[2]+shift[1]]}
  const bank=clamp(-G.vx*.006,-.09,.09),up=[Math.sin(bank),Math.cos(bank),0];return{A,B:sec(G.secs.has(A.k+1)?A.k+1:A.k+1),eye:e,fwd,up,shift,fy:(pr?74:54)*PI/180}}
function render(dt){const c=camera(dt),P=G.P,plane={M:P.M,ctl:G.ctl,spin:G.spin,pos:G.pos,hide:G.safeT>0&&G.mode==='play'&&G.hull<3&&Math.sin(G.t*38)>.35};
  fxUpload(G.parts);
  drawFrame({A:c.A,B:c.B,eye:c.eye,fwd:c.fwd,up:c.up,fy:c.fy,shiftA:c.shift,plane,planeStep:(n)=>{const q=n<10?.38:n<12?.26:.16,at=sec(G.k).at(G.s),r=Math.round((G.roll+(G.br||0))/q)*q,p=Math.round(G.pitch/.12)*.12,m=planeMatrix(G.pos,at.h,p,r,G.yaw);return{...plane,M:m.M,spin:Math.floor(G.t*n)*1.05}},scarf:G.scarf,time:G.t,dt,speed:clamp((G.speed-14)/16,0,1.5),low:G.low,flash:G.flash,fresh:G.fresh});G.fresh=false}
