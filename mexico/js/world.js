// The journey: which places, in which year, and what stands in each of them.
// r: which renderer draws it.  gate: monument you fly through to reach the next year.
const W=6.4; // half width of the flying lane
const STAGES=[
 {y:1976,place:'Teotihuacán',r:'bit',gate:'templo',len:900,gen:genTeo},
 {y:1983,place:'Chichén Itzá',r:'vec',gate:'templo',len:950,gen:genChichen},
 {y:1990,place:'Xochimilco',r:'pix',gate:'arcos',len:1040,gen:genXochi},
 {y:1997,place:'Pátzcuaro',r:'low',gate:'flores',len:1040,gen:genPatz},
 {y:2004,place:'Tulum',r:'sha',gate:'roca',len:1000,gen:genTulum},
 {y:2006,place:'Zócalo',r:'sha',gate:'monumento',len:820,gen:genZocalo,land:1},
 {y:2014,place:'Cañón del Sumidero',r:'pbr',gate:'roca',len:1100,gen:genSumidero},
 {y:2018,place:'Zócalo',r:'pbr',gate:'monumento',len:850,gen:genZocalo,land:1},
 {y:2024,place:'Zócalo',r:'pbr',gate:'monumento',len:880,gen:genZocalo,land:1},
 {y:2025,yr:2026,place:'Ecatepec, en teleférico',r:'pbr',gate:'arcos',len:1120,gen:(...a)=>genBarrio(...a),land:1,hab:1},
 {y:2026,yr:2076,place:'Nueva Tenochtitlan',r:'pbr',gate:'templo',len:1260,gen:genTeno},
 {y:2076,yr:2126,place:'El códice',r:'cod',gate:'templo',len:1000,gen:genCodex}];
// y names the look; yr, where given, is the year shown
const NST=STAGES.length,yearOf=st=>st.yr||st.y;
const LO={bit:1,vec:1,low:1};
class Section{
  constructor(k,seed=1){ // k counts gates since the start; every 11 gates the journey repeats a bit faster
    this.k=k;this.i=((k%STAGES.length)+STAGES.length)%STAGES.length;this.lap=Math.floor(k/STAGES.length);const st=this.st=STAGES[this.i];this.L=Math.round(st.len*(1+Math.min(this.lap,5)*.06));const R=this.R=rng(seed*7919+this.i*131+this.lap*17);
    // the route: heading swings gently and returns to zero at both ends so that sections join up
    const n=this.n=Math.ceil((this.L+140)/2),A=st.land?.12:.42,p1=R()*TAU,p2=R()*TAU;this.px=new Float32Array(n+1);this.pz=new Float32Array(n+1);this.ph=new Float32Array(n+1);
    for(let i=0,x=0,z=0;i<=n;i++){const s=i*2,w=smooth(10,120,s)*smooth(this.L-20,this.L-130,s),h=A*w*(.65*Math.sin(TAU*s/310+p1)+.45*Math.sin(TAU*s/170+p2));this.px[i]=x;this.pz[i]=z;this.ph[i]=h;x+=Math.sin(h)*2;z-=Math.cos(h)*2}
    const e=this.at(this.L);this.exit=[e.x,e.z];
    this.items={};this.solids=[];this.picks=[];this.safe=[[0,0,st.land?9:4.5]];this.torch=[];
    this.plan(rng(seed*31+k*977+5));st.gen(this,R,st);this.hide();this.gateAt(st.gate,st);this.picks.sort((a,b)=>a.s-b.s);this.solids.sort((a,b)=>a.s-b.s);this.safe.push([this.L-26,0,6],[this.L+20,0,5.5]);this.safe.sort((a,b)=>a[0]-b[0])}
  at(s){const f=clamp(s/2,0,this.n-1.001);if(s<0)return{x:0,z:-s,h:0};const i=Math.floor(f),t=f-i;return{x:lerp(this.px[i],this.px[i+1],t),z:lerp(this.pz[i],this.pz[i+1],t),h:lerp(this.ph[i],this.ph[i+1],t)}}
  // world position of a point given along the route, to the right and up
  pos(s,x,y){const a=this.at(s);return[a.x+Math.cos(a.h)*x,y,a.z+Math.sin(a.h)*x]}
  put(type,s,x,y=0,o={}){if(!this.open&&this.hole(type,s,x))return-1;const p=this.pos(s,x,y),h=this.at(s).h,q=o.s??1,S=Array.isArray(q)?q:[q,q,q];(this.items[type]||(this.items[type]=[])).push(p[0],p[1],p[2],-h+(o.rot||0),S[0],S[1],S[2],o.seed??this.R());return this.items[type].length/8-1}
  post(kind,s,x,h,o={}){const r=o.r||1.1,T=['atlante','cactus',kind,'cap','flame','skirt'],c0=T.map(t=>(this.items[t]||[]).length/8);if(kind==='atlante'){const q=h/9.3;this.put(kind,s,x,0,{s:[q,q,q]})}else if(kind==='cactus')this.put(kind,s,x,0,{s:h/8.5,rot:this.R()*3});else{this.put(kind,s,x,0,{s:[r*.92,h,r*.92]});if(kind==='column'){this.put('cap',s,x,h);if(o.fire!==false){this.put('flame',s,x,h+1.1);this.torch.push([...this.pos(s,x,h+2),1])}}if(kind==='candle'){this.put('flame',s,x,h-.05,{s:[.55,.8,.55]});this.torch.push([...this.pos(s,x,h+1),1])}}
    if(!this.st.land)this.put('skirt',s,x,0,{s:[r*1.15,1,r*1.15]});this.solids.push({t:'post',s,x,r:kind==='atlante'?h/9.3*1.15:kind==='cactus'?.8:r,h,hp:2,refs:T.flatMap((t,i)=>T.indexOf(t)===i&&(this.items[t]||[]).length/8>c0[i]?[...Array((this.items[t].length/8)-c0[i])].map((_,k)=>[t,c0[i]+k]):[])})}
  span(kind,s,y,o={}){const at=this.put(kind,s,0,y,{s:[W+5.5,1,1]});if(kind!=='papel'){this.solids.push({t:'bar',s,y0:y-(kind==='bridge'?.7:.9),y1:y+(kind==='bridge'?2.2:.9),x0:-W-5.5,x1:W+5.5,refs:[[kind,at]]});if(!o.bare)for(const e of[-1,1]){const c=o.post||'column';this.put(c,s,e*(W+4.3),0,{s:[1,y-.6,1]});this.put('skirt',s,e*(W+4.3))}}}
  ring(kind,s,x,y){this.put(kind,s,x,y);if(y>4)this.put(this.st.r==='pix'||this.st.r==='low'?'candle':'column',s,x,0,{s:[.35,Math.max(.5,y-3.6),.35]});this.solids.push({t:'ring',s,x,y});this.sun(s,x,y)}
  sun(s,x,y){const t=this.st.y===1997?'skull':'sun',i=this.put(t,s,x,y,{s:t==='skull'?.62:.68});this.picks.push({s,x,y,t,i,on:true})}
  // a line of suns that also teaches a safe way through
  trail(s0,s1,f,step=6){for(let s=s0;s<=s1;s+=step){const[x,y]=f((s-s0)/(s1-s0));this.sun(s,x,y);}}
  sides(type,a,b,step,near,far,o={}){for(const e of o.only||[-1,1])for(let s=a+(e>0?step*.5:0)*(o.even?0:1);s<b;s+=step*this.R.r(.8,1.25)){const x=e*this.R.r(near,far),q=(o.s?this.R.r(o.s[0],o.s[1]):1);if(o.skip&&this.R()<o.skip)continue;this.put(type,s,x,o.y||0,{s:q,rot:o.face?(e<0?PI/2:-PI/2)+(o.jit?this.R.r(-o.jit,o.jit):0):o.spin?this.R()*TAU:0,seed:o.seed})}}
  gateAt(g){const L=this.L;this.put(g,L,0,0,{rot:0,seed:.3});for(const e of[-1,1]){if(g==='templo'){this.put('flag',L-3,e*13.2,21.8,{s:1.7,rot:-.5});this.torch.push([...this.pos(L-9,e*12,7),1.6])}if(g==='arcos')this.put('flag',L-3,e*9.6,19,{s:1.5,rot:-.4});if(g==='monumento')this.put('flag',L-6,e*15,25,{s:1.6,rot:-.4})}}
  // How hard this stretch is, 0 to 1: later places and later cycles ask for more
  get hard(){return clamp(.22+this.i*.035+([0,.03,.22][this.lap]??this.lap*.15))}
  // cycles 2 and 3 leave more room between obstacles, so that the climb to the fourth is even
  get ease(){return[1,1.14,1.05][this.lap]??1}
  // stretches that the course must leave empty, because a secret route joins or leaves there
  skip(s){for(const[a,b]of this.blocks)if(s>a-6&&s<b)return b;return 0}
  room(s){let d=1e9;for(const[a]of this.blocks)if(a>s)d=Math.min(d,a-s);return d}
  pin(s,x,y,o={}){const i=this.put('pinata',s,x,y,{s:o.r||1.05});if(i>=0)this.solids.push({t:'pin',s,x,y,x0:x,y0:y,ax:o.ax||0,ay:o.ay||0,w:o.w||1.6,ph:o.ph??this.R()*TAU,r:1.2,i})}
  fence(o,s,x,gap){for(let q=-7.6;q<=7.7;q+=3.05)if(Math.abs(q-x)>gap)this.post(o.post,s,q,12.4,{r:.95});for(const e of[-1,1]){const q=x+e*(gap+.05);if(Math.abs(q)<7.8)this.post(o.post,s,q,12.4,{r:.95})}}
  // obstacle course shared by most places. o: post, span, ring
  course(o){const R=this.R,end=this.L-66,h=this.hard,Q=lerp(1,.76,h)*(1+Math.min(this.lap,6)*.085)*this.ease;let s=74,last=-1;const go=(s,x,y)=>this.safe.push([s,x,y]);let px=0,py=4.5;
    const kinds=[0,1,2,3,4,0,1];if(h>.24)kinds.push(7);if(h>.27)kinds.push(5,6);if(h>.34)kinds.push(7,5,6,3);if(h>.5)kinds.push(8,8);if(SHIPS[shipOf(this.lap)].gun)kinds.push(7,7,7);
    while(s<end){const j=this.skip(s);if(j){go(Math.min(j-4,s+6),px,py);s=j+8;continue}const free=Math.min(this.room(s),end-s);let p,n=0;do{p=R.pick(kinds)}while(n++<30&&(p===last||(p===3||p===4||p===8)&&free<96));if((p===3||p===4||p===8)&&free<96)p=0;if(p===4&&h>.6&&R()<.6)p=7;last=p;
      if(p===0){const x=R.sign()*R.r(1.6,4),gap=lerp(4.9,3.9,h)+R.r(-.2,.3);for(const e of[-1,1]){const q=x+e*gap;if(Math.abs(q)<W+2.5)this.post(o.post,s,q,R.r(9,12.4))}if(R()<h+.25)this.post(o.post,s,x<0?W+.5:-W-.5,R.r(7,10));const y=R.r(2.2,6.4);go(s,x,y);this.trail(s-15,s+9,t=>[x,lerp(py,y,smooth(0,.7,t))]);px=x;py=y;s+=R.r(34,40)*Q}
      else if(p===1){const lo=R()<.5,y=lo?R.r(3.0,4.0):R.r(6.6,7.8),k=lo?y+4.1:y-3.4;this.span(o.span,s,y,{post:o.spanPost});go(s,px*.4,k);this.trail(s-16,s+16,t=>[px*.4,k+(lo?-1:1)*Math.pow(t*2-1,2)*1.3],5.5);px*=.4;py=k;s+=R.r(36,42)*Q}
      else if(p===2){const x=R.r(-3.9,3.9),y=R.r(3.6,8.2);this.ring(o.ring,s,x,y);go(s,x,y);this.trail(s-24,s-6,t=>[lerp(px,x,smooth(0,.8,t)),lerp(py,y,smooth(0,.8,t))]);px=x;py=y;s+=R.r(32,38)*Q}
      else if(p===3){let e=R.sign();const N=h>.45?4:3;for(let k=0;k<N&&s<end;k++){this.post(o.post,s,e*R.r(.6,2.4),R.r(10,12.4));const x=-e*R.r(3.3,4.4),y=R.r(2.2,5.6);go(s,x,y);this.sun(s,x,y);this.sun(s-7,x*.7,y);px=x;py=y;e=-e;s+=R.r(23,26)*Math.max(Q,.9)}s+=8}
      else if(p===4){const a=R.r(2.5,4.4),y=R.r(1.3,1.8),f=R()*TAU;this.trail(s,s+42,t=>[Math.sin(t*TAU+f)*a,y]);for(let t=0;t<=1;t+=.125)go(s+t*42,Math.sin(t*TAU+f)*a,y);px=Math.sin(f)*a;py=y;s+=56}
      else if(p===5){const x=R.r(-3.8,3.8),y=R.r(2.4,7);this.fence(o,s,x,lerp(4.1,3.35,h));go(s-5,x,y);go(s+3,x,y);this.sun(s-7,x,y);this.sun(s,x,y);px=x;py=y;s+=R.r(38,44)*Q}
      else if(p===6){const br=o.span==='bridge',T=R.r(2.9,4.6),op=lerp(4.3,3.3,h),k=T+op/2,x=px*.5;this.span(o.span,s,T-(br?2.2:.9),{post:o.spanPost,bare:1});this.span(o.span,s,T+op+(br?.7:.9),{post:o.spanPost});go(s-4,x,k);go(s+4,x,k);this.sun(s-8,x,k);this.sun(s,x,k);px=x;py=k;s+=R.r(38,44)*Q}
      else if(p===7){this.put('papel',s,0,14.6,{s:[11.5,1,1]});const e=R.sign(),N=h>.4?3:2;for(let k=0;k<N;k++)this.pin(s+k*5,-e*(.1+k*1.7),R.r(3,8.5),{ax:R.r(.6,1.2+h*.5),ay:h>.3?R.r(.3,1.2):0,w:R.r(1.2,1.7+h*1.3)});const x=e*4.9,y=R.r(3,7);go(s-3,x,y);go(s+N*5,x,y);this.trail(s-10,s+N*5,t=>[x,y]);px=x;py=y;s+=N*5+R.r(28,34)*Q}
      else{const e=R.sign();for(const[k,d]of[[e,0],[-e,1]]){const x=k*R.r(1.8,3.2),y=R.r(2.6,6.4);this.fence(o,s,x,lerp(4.1,3.45,h));go(s-5,x,y);go(s+3,x,y);this.sun(s,x,y);px=x;py=y;s+=R.r(38,42)*Math.max(Q,.95)}}}}
  // the square has no columns: piñatas and rings hang over the crowd instead
  air(){const R=this.R,end=this.L-66,h=this.hard,Q=lerp(1,.80,h)*(1+Math.min(this.lap,6)*.085)*this.ease;let s=70,last=-1,px=0,py=9;const go=(s,x,y)=>this.safe.push([s,x,y]);
    while(s<end){const j=this.skip(s);if(j){s=j+8;continue}let p;do{p=R.i(0,3)}while(p===last);last=p;
      if(p===0){const x=R.r(-3.8,3.8),y=R.r(7.6,11),g=lerp(3.7,3.2,h);this.put('papel',s,0,18,{s:[11.5,1,1]});for(let q=-6.6;q<=6.7;q+=2.2)if(Math.abs(q-x)>g)for(const H of[7.2,10,12.6])this.pin(s,q,H+R.r(-.3,.3),{ay:.25,w:1.3});go(s-5,x,y);go(s+4,x,y);this.trail(s-14,s+4,t=>[x,y]);px=x;py=y;s+=R.r(40,46)*Q}
      else if(p===1){let e=R.sign();for(let k=0;k<3&&s<end&&!this.skip(s);k++){this.put('papel',s,0,18,{s:[11.5,1,1]});for(const H of[7.4,10.2,12.6])this.pin(s,e*1.3,H,{ax:1.0,w:1.5+h,ph:k});const x=-e*4.9,y=R.r(7.6,11);go(s-3,x,y);go(s+3,x,y);this.sun(s,x,y);this.sun(s-7,x*.8,y);e=-e;px=x;py=y;s+=R.r(28,32)*Math.max(Q,.95)}s+=6}
      else if(p===2){const x=R.r(-3.9,3.9),y=R.r(8,11);this.put('wreath',s,x,y);this.solids.push({t:'ring',s,x,y});this.sun(s,x,y);go(s,x,y);this.trail(s-22,s-6,t=>[lerp(px,x,smooth(0,.8,t)),lerp(py,y,smooth(0,.8,t))]);px=x;py=y;s+=R.r(30,36)*Q}
      else{const lo=R()<.5,y=lo?7.1:12,k=lo?11:8,x=px*.5;this.put('papel',s,0,18,{s:[11.5,1,1]});for(let q=-6.6;q<=6.7;q+=2.2)this.pin(s,q,y,{ay:.3,w:1.4,ph:q});go(s-4,x,k);go(s+4,x,k);this.trail(s-10,s+8,t=>[x,k]);px=x;py=k;s+=R.r(36,42)*Q}}}
  // --- secret routes ---------------------------------------------------------------------------------------------
  // side: push past the edge of the lane where it opens and a walled passage runs alongside.  sky: keep climbing and a lane opens above
  plan(R){const land=this.st.land,E=Math.round(58+Math.min(this.lap,6)*7),len=Math.round(150+2*E),Z=this.secrets=[];this.blocks=[];const kinds=land?['sky']:R()<.5?['side','sky']:['sky','side'];let s=Math.round(R.r(land?190:130,land?300:175));
    for(const k of kinds){const z={k,e:R.sign(),s0:s,s1:s+len,E,n:Z.length,safe:[]};if(z.s1>this.L-120)break;Z.push(z);if(k==='side')this.blocks.push([z.s0-4,z.s0+E+14],[z.s1-E-10,z.s1+14]);else this.blocks.push([z.s0-(this.st.hab?30:8),z.s0+E*.8],[z.s1-E*1.5,z.s1+14]);s=z.s1+Math.round(R.r(60,Math.max(70,Math.min(190,this.L-120-(z.s1+70)-len))))}}
  hole(t,s,x){for(const z of this.secrets){if(s<z.s0-10||s>z.s1+10)continue;if(z.k==='sky'){if(t==='papel'||t==='balloon'&&Math.abs(x)<24)return true}else if(x*z.e>0){const q=Math.abs(x),mid=s>z.s0+z.E&&s<z.s1-z.E;if(q>(mid?11.2:6.6)&&q-(BULK[t]||0)<22)return true}}return false}
  hide(){const R=this.R;this.open=true;const M=this.st.y===1990||this.st.y===1997||this.st.y===2014?'wreath':'ring';
    for(const z of this.secrets){const a=z.s0+z.E,b=z.s1-z.E,e=z.e,X=e*SIDE,go=(s,x,y)=>z.safe.push([s,x,y]);
      if(z.k==='side'){for(let s=a;s<b;s+=12)for(const d of[-3.95,3.95])this.put('muro',s+6,X+d,0);for(let s=a;s<=b+1;s+=(b-a)/3){this.put('arco',s,X,0);for(const d of[-3.9,3.9]){this.put('flame',s,X+d,13);this.torch.push([...this.pos(s,X+d,9),1.2])}}
        this.post('column',a,e*9.6,10,{r:1.3});go(z.s0,e*4.5,4);go(z.s0+18,e*6,4);go(a-6,X,4.2);this.sun(z.s0+4,e*5.2,3.6);this.sun(z.s0+16,e*7.6,3.8);this.sun(z.s0+28,e*11,4);
        let up=R()<.5;const N=3;for(let k=0;k<N;k++){const s=lerp(a+22,b-26,k/(N-1)),y=up?2.3:6.7,g=up?5.6:3.2;const at=this.put('beam',s,X,y,{s:[3.5,1,1]});this.solids.push({t:'bar',s,y0:y-.9,y1:y+.9,x0:X-4,x1:X+4,refs:[['beam',at]]});go(s-5,X,g);go(s+5,X,g);for(let d=-9;d<=9;d+=3)this.sun(s+d,X+Math.sin(d*.35)*.9,g);up=!up}
        this.prize(b-8,X,4.2);go(b-6,X,4.2);go(b+z.E*.8,e*4,4.5);go(z.s1,e*2,4.5)}
      else{const top=this.st.land?12.5:11.2;if(this.st.hab){go(z.s0,0,7.8);go(z.s0+10,0,7.9);go(z.s0+24,0,top)}else{go(z.s0,0,top-1);go(z.s0+12,0,top-.4)}go(a-6,0,18);for(const[d,y]of[[2,top-1.6],[12,top+.3],[22,top+2.6],[34,17]])this.sun(z.s0+d,0,y);const end=z.s1-z.E*1.5;let x=0,y=18;const N=5;for(let k=0;k<N;k++){const s=lerp(a+8,end-26,k/(N-1));x=R.r(-3.9,3.9);y=R.r(16.8,21.5);if(k%2===0){this.put(M,s,x,y);this.solids.push({t:'ring',s,x,y})}else{for(const d of[-1,1])this.pin(s,x+d*(4.3+R()),y+R.r(-.8,.8),{ay:.8,w:1.5+this.hard})}go(s-3,x,y);go(s+3,x,y);for(let d=-9;d<=6;d+=3)this.sun(s+d,x,y)}
        for(let s=a;s<end;s+=34)for(const q of[-1,1])this.put('balloon',s+q*8,q*R.r(13,19),R.r(13,18),{s:R.r(.6,.9)});this.prize(end-8,0,18.5);go(end-8,0,18.5);go(z.s1-z.E*.5,0,top-.6);go(z.s1,0,top-2)}
      z.safe.sort((a,b)=>a[0]-b[0])}this.open=false}
  prize(s,x,y){const i=this.put('milagro',s,x,y,{s:1.05});this.picks.push({s,x,y,t:'milagro',i,on:true})}
  // how far the plane may go at this point of the route, given where it is now: [left, right, bottom, top, secret route it is in]
  limits(s,x,y){const land=this.st.land,w=W-.9,lo=land?6.4:.62,hi=land?12.5:11.2,o=[-w,w,lo,hi,null];for(const z of this.secrets){if(s<=z.s0||s>=z.s1)continue;const a=s-z.s0,b=z.s1-s,E=z.E;
      if(z.k==='side'){const far=SIDE+2.3;let n=-w,m=w;if(a<E)m=lerp(w,far,smooth(0,E*.4,a));else if(b<E)m=lerp(w,far,clamp(b/E*1.25));else if(x*z.e>9.6){n=SIDE-2.3;m=far;o[2]=1;o[3]=8.4;o[4]=z}if(z.e>0){o[0]=n;o[1]=m}else{o[0]=-m;o[1]=-n}}
      else if(a<E)o[3]=lerp(hi,22.5,smooth(0,E*.5,a));else if(b<E*1.5){if(y>hi+.8){o[2]=lerp(lo,15.4,clamp((b-E*.5)/E));o[3]=lerp(hi,22.5,clamp(b/(E*1.1)))}}else if(y>13.6){o[2]=15.4;o[3]=22.5;o[4]=z}}return o}
  // piñatas swing on their ropes
  sway(t,s){this.drive(t);const q=this.by&&this.by.pinata;if(!q)return;let n=0;for(const o of this.solids){if(o.t!=='pin'||o.gone||o.s<s-12||o.s>s+300)continue;o.x=o.x0+o.ax*Math.sin(t*o.w+o.ph);o.y=o.y0+o.ay*Math.sin(t*o.w*.83+o.ph*1.7);const p=this.pos(o.s,o.x,o.y),k=o.i*8;q.d[k]=p[0];q.d[k+1]=p[1];q.d[k+2]=p[2];n=1}if(n){gl.bindBuffer(gl.ARRAY_BUFFER,q.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,q.d)}}
  upload(){ // one buffer and one vertex array per kind of thing and per stretch of the route, so that what is behind or far off is not drawn
    const G=gl;this.batches=[];this.map={};const set=LO[this.st.r]?'lo':'hi';for(const t in this.items){const m=MODELS[set][t]||MODELS.hi[t];if(!m){console.warn('no model',t);continue}const src=new Float32Array(this.items[t]),N=src.length/8,small=CROWDS.test(t),one=N<6||/^(pinata|cabina|tren1?|combi)$/.test(t),step=one?N:small?500:Math.max(6,Math.ceil(N/Math.ceil(this.L/220)));
      let all=src;const map=this.map[t]=[];if(!one&&!/person|fan/.test(t)){const ord=Uint32Array.from({length:N},(_,i)=>i).sort((a,b)=>src[b*8+2]-src[a*8+2]);all=new Float32Array(N*8);ord.forEach((o,i)=>{for(let k=0;k<8;k++)all[i*8+k]=src[o*8+k];map[o]=i})}
      for(let i=0;i<N;i+=step){const d=all.subarray(i*8,Math.min(N,i+step)*8),b=G.createBuffer();G.bindVertexArray(null);G.bindBuffer(G.ARRAY_BUFFER,b);G.bufferData(G.ARRAY_BUFFER,d,/sun|skull|pinata/.test(t)?G.DYNAMIC_DRAW:G.STATIC_DRAW);
        const q={t,m,d,b,i0:i,small,n:d.length/8,vao:m.vao(b,32,[[5,4],[6,4]]),lvao:m.lcount?m.vao(b,32,[[5,4],[6,4]],true):null};if(/person|fan/.test(t)){q.far=MODELS.hi.personFar;q.farVao=q.far.vao(b,32,[[5,4],[6,4]])}if(!one){q.z0=1e9;q.z1=-1e9;for(let k=2;k<d.length;k+=8){q.z0=Math.min(q.z0,d[k]);q.z1=Math.max(q.z1,d[k])}}this.batches.push(q)}}
    this.by={};this.batches.forEach(b=>this.by[b.t]=b);return this}
  free(){this.batches.forEach(b=>{gl.deleteBuffer(b.b);gl.deleteVertexArray(b.vao);b.lvao&&gl.deleteVertexArray(b.lvao);b.farVao&&gl.deleteVertexArray(b.farVao)});this.batches=[]}
  // make one thing disappear
  erase(t,i){if(i<0)return;const j=this.map[t]&&this.map[t][i]!=null?this.map[t][i]:i;for(const b of this.batches)if(b.t===t&&j>=b.i0&&j<b.i0+b.n){const k=j-b.i0;b.d.fill(0,k*8+4,k*8+7);gl.bindBuffer(gl.ARRAY_BUFFER,b.b);gl.bufferSubData(gl.ARRAY_BUFFER,k*32,b.d.subarray(k*8,k*8+8));return}}
  take(p){p.on=false;this.erase(p.t,p.i)}
  smash(o){o.done=o.gone=1;if(o.t==='pin')this.erase('pinata',o.i);else for(const[t,i]of o.refs||[])this.erase(t,i)}
}
const SIDE=17,CROWDS=/^(person|fan|placard|banner)$/,BULK={pyr:27,twin:31,castillo:26,bluff:31,church:13,island:45,house:3,ceiba:4};
// where the plane would go by itself
function guide(S,s,z){const L=z?z.safe:S.safe;let i=0;while(i<L.length-1&&L[i+1][0]<s)i++;const a=L[i],b=L[Math.min(i+1,L.length-1)],t=b[0]>a[0]?smooth(0,1,(s-a[0])/(b[0]-a[0])):0;return[lerp(a[1],b[1],t),lerp(a[2],b[2],t)]}
// --- the places -------------------------------------------------------------------------------------------------
function genTeo(S,R){S.sides('pyr',-30,S.L-60,86,40,58,{s:[.85,1.35]});S.sides('cactus',10,S.L-40,34,10.5,15,{s:[.7,1.2],spin:1});S.sides('maguey',0,S.L-30,20,9.5,20,{s:[1,1.7],spin:1});S.sides('bird',40,S.L,90,3,16,{y:15});S.course({post:'atlante',span:'beam',ring:'ring'})}
function genChichen(S,R){S.sides('castillo',10,S.L-70,150,36,44,{s:[1.05,1.3]});S.sides('ceiba',0,S.L-30,30,15,40,{s:[.9,1.4],spin:1});for(const e of[-1,1])for(let s=150;s<S.L-120;s+=260)for(let k=0;k<11;k++)S.put('column',s+k*9,e*13,0,{s:[1,6,1]});S.course({post:'column',span:'beam',ring:'ring'})}
function genXochi(S,R){S.sides('willow',-20,S.L-20,8,10.5,13,{s:[.85,1.2],spin:1});S.sides('willow',-20,S.L-20,11,16,30,{s:[.8,1.2],spin:1});S.sides('garden',-10,S.L-20,11,11.5,12.5,{face:1});S.sides('garden',-10,S.L-20,15,18,22,{face:1});
  S.sides('trajinera',12,S.L-50,30,7.8,9.4,{s:[.95,1.05]});S.sides('house',0,S.L-40,26,24,36,{s:[1,1.5],face:1,jit:.3});S.sides('church',90,S.L-80,210,40,46,{s:[1.2,1.5],face:1});S.sides('balloon',60,S.L+40,95,14,46,{y:22,s:[.9,1.4]});
  for(let s=52;s<S.L-60;s+=74)S.put('papel',s,0,15.2,{s:[11.5,1.25,1]});S.course({post:'column',span:'bridge',ring:'wreath',spanPost:'column'});S.safe.sort((a,b)=>a[0]-b[0]);for(let s=64;s<S.L-80;s+=R.r(52,70)){let ok=0,x=0;for(let t=0;t<14&&!ok&&!S.skip(s);t++){x=R.r(-5,5);ok=1;for(let d=-9;d<=9;d+=3){const g=guide(S,s+d);if(Math.abs(g[0]-x)<3.9&&g[1]<5.6)ok=0}for(const o of S.solids)if(o.t==='post'&&Math.abs(o.s-s)<8&&Math.abs(o.x-x)<3.4)ok=0}if(ok){S.put('trajinera',s,x,0,{s:.95});for(const d of[-3.2,0,3.2])S.solids.push({t:'post',s:s+d,x,r:1.35,h:3.1})}}}
function genPatz(S,R){for(let s=150,e=-1;s<S.L;s+=285,e=-e)S.put('island',s,e*R.r(76,94),0,{s:R.r(1.2,1.5),rot:R()*6});S.sides('house',0,S.L-40,22,26,40,{s:[1,1.5],face:1,jit:.4});S.sides('church',70,S.L-90,190,42,50,{s:[1.2,1.6],face:1});S.sides('fisher',26,S.L-60,42,8,14,{s:[1,1.25],spin:0});S.sides('garden',0,S.L-30,24,13,17,{face:1});S.sides('willow',0,S.L-30,30,18,30,{s:[.9,1.3],spin:1});
  for(let i=0;i<S.L*.26;i++){const e=R.sign(),x=e*(i%3?R.r(6.8,15):R.r(1,6)),s=R.r(10,S.L-30),h=R.r(.25,.5);S.put('candle',s,x,0,{s:[.17,h,.17]});S.put('flame',s,x,h-.02,{s:[.2,.26,.2]})}for(let s=46;s<S.L-60;s+=60)S.put('papel',s,0,15.4,{s:[11.5,1.25,1]});S.course({post:'candle',span:'beam',ring:'wreath',spanPost:'candle'})}
function genTulum(S,R){S.sides('bluff',20,S.L-70,66,36,46,{s:[.9,1.3],face:0});const n=S.items.bluff.length/8;for(let i=0;i<n;i++){const o=i*8,b=S.items.bluff,sc=b[o+4];if(i%2==0){const t=(S.items.castillo||(S.items.castillo=[]));t.push(b[o],8*sc-.6,b[o+2],R.r(-.2,.2),.42*sc,.42*sc,.42*sc,R())}for(let k=0;k<4;k++){const a=R()*TAU,r=R.r(8,15)*sc;(S.items.palm||(S.items.palm=[])).push(b[o]+Math.cos(a)*r,7.2*sc,b[o+2]+Math.sin(a)*r*.6,R()*TAU,...[1,1,1].map(()=>1*sc*.9),R())}}
  S.sides('palm',0,S.L-30,36,11,16,{s:[.9,1.25],spin:1});S.sides('balloon',80,S.L+40,150,16,40,{y:26,s:[.9,1.4]});S.sides('bird',20,S.L,60,2,20,{y:13});S.course({post:'column',span:'beam',ring:'ring'})}
function genSumidero(S,R){for(const e of[-1,1])for(let s=-40;s<S.L+40;s+=66)S.put('cliff',s,e*(S.hole('cliff',s,e*18)||S.hole('cliff',s+42,e*18)||S.hole('cliff',s-42,e*18)?R.r(34,38):R.r(21,29)),0,{s:[1,R.r(.8,1.25),1.05],rot:e<0?0:PI});S.sides('ceiba',-10,S.L-20,13,13,19,{s:[.7,1.2],spin:1});S.sides('bird',30,S.L,44,2,14,{y:15});S.course({post:'spire',span:'bridge',ring:'wreath',spanPost:'spire'})}
function genTeno(S,R){S.sides('twin',60,S.L-90,230,44,52,{s:[1.15,1.4]});S.sides('pyr',-20,S.L-70,92,46,74,{s:[.7,1.1]});S.sides('willow',0,S.L-40,17,14,26,{s:[.8,1.2],spin:1});S.sides('garden',0,S.L-40,21,12,20,{s:[1,1.2]});S.sides('maguey',0,S.L-40,42,11.5,16,{s:[1,1.4],spin:1});S.sides('bird',40,S.L,52,2,16,{y:14});S.course({post:'column',span:'beam',ring:'ring'});for(let s=130;s<S.L-90;s+=150)for(const e of[-1,1]){S.put('atlante',s,e*10.5,0,{s:1.15,rot:e<0?.5:-.5})}}
function genCodex(S,R){S.sides('twin',40,S.L-90,150,40,50,{s:[1,1.3]});S.sides('pyr',-10,S.L-70,80,42,66,{s:[.7,1.1]});S.sides('ceiba',0,S.L-40,30,14,30,{s:[.8,1.2],spin:1});S.sides('garden',0,S.L-40,26,11,18,{});S.sides('maguey',0,S.L-40,24,10,18,{s:[1.2,1.9],spin:1});S.course({post:'column',span:'beam',ring:'ring'})}
// The square: people, banners, cathedral, palace and the great flag. The plane stays high above the crowd, among piñatas
function genZocalo(S,R,st){const L=S.L,X=23;for(let s=14;s<L+30;s+=93){S.put('palace',s,34,0,{rot:-PI/2,seed:.2});if(Math.abs(s-L*.57)>78)S.put('palace',s,-36,0,{rot:PI/2,seed:.2})}S.put('cathedral',L*.57,-37,0,{rot:PI/2,seed:.5,s:1.3});S.put('bigflag',L*.47,9.5,0,{seed:.5,rot:-.25,s:.95});
  const F=S.items.fan=[],P=S.items.person=[],dens=S.dens=innerWidth<700?1.12:1.02;for(let s=2;s<L-12;s+=dens){const a=S.at(s),c=Math.cos(a.h),n=Math.sin(a.h);for(let x=-X;x<=X;x+=dens){if(R()<.10)continue;const q=1.28+R()*.24,u=x+R()*.9-.45,v=R()*.9-.45;(R()<.5?F:P).push(a.x+c*u+n*v,0,a.z+n*u-c*v,-a.h+PI+R()*1.2-.6,q,q*(.93+R()*.15),q,R())}}
  for(let i=0;i<L*.6;i++)S.put('placard',R.r(0,L-20),R.r(-X,X),R.r(-.1,.15),{s:R.r(1.4,1.8),rot:R.r(-.4,.4)});for(let i=0;i<L*.085;i++)S.put('banner',10+i*(L-34)/(L*.085),R.r(-15,15),.35,{s:R.r(1.1,1.45),rot:R.r(-.12,.12)});for(let i=0;i<L*.27;i++)S.put('flag',R.r(0,L-20),R.r(-X,X),-.6,{s:[.45,.45,.45],rot:R.r(-.6,.6)});
  S.sides('balloon',60,L,110,14,24,{y:27,s:[.5,.8]});S.air()}
