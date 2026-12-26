// Everything in the world, built from code. Each has a detailed (hi) and a simple (lo) version.
// Materials: 0 stone 1 red stucco 2 stairs 3 dark doorway 4 wood 5 leaves 6 marigolds 7 gold 8 fire 9 painted panel 10 step-fret 11 foam 12 soil
// 13 column 14 trunk 15 white stucco 16 wax 17 boat paint 18 boat arch 19 boat roof 20 clay tiles 21 painted wall 22 net 23 sugar skull 24 flag
// 25 papel picado 26 balloon 27 rock 28 grass 29 cactus     30-42 the plane (see tools/plane.py)
// 43 trousers 44 shirt 45 skin 46 hair or hat 47 hand sign 48 banner 49 grey stone 50 palace wall 51 copper dome
const MODELS={};
const rotY=k=>p=>{let[x,y,z]=p;for(let i=0;i<k;i++)[x,z]=[z,-x];return[x,y,z]};
const turn=a=>p=>[p[0]*Math.cos(a)+p[2]*Math.sin(a),p[1],-p[0]*Math.sin(a)+p[2]*Math.cos(a)];
const poly=(n,r,o=0)=>[...Array(n)].map((_,i)=>[Math.cos(TAU*(i+o)/n)*r,Math.sin(TAU*(i+o)/n)*r]);
// smooth 3D value noise for rocks
const hash3=(x,y,z)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,2147483647)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
function vnoise(x,y,z){const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z),f=t=>t*t*(3-2*t),u=f(x-a),v=f(y-b),w=f(z-c),h=(i,j,k)=>hash3(a+i,b+j,c+k);
  return lerp(lerp(lerp(h(0,0,0),h(1,0,0),u),lerp(h(0,1,0),h(1,1,0),u),v),lerp(lerp(h(0,0,1),h(1,0,1),u),lerp(h(0,1,1),h(1,1,1),u),v),w)}
const fbm=(x,y,z,o=4)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*vnoise(x,y,z);x=x*2.03+7.1;y=y*2.03+3.3;z=z*2.03+1.7;a*=.5}return s/(1-Math.pow(.5,o))};
// surface of revolution, profile = [[radius,height],...] from the bottom up
function lathe(M,prof,n,m=0,ao=[1,1],col=[1,1,1],at=[0,0,0]){const b=M.m.length,H=prof[prof.length-1][1]-prof[0][1]||1;
  prof.forEach(([r,y],i)=>{const p=prof[Math.max(i-1,0)],q=prof[Math.min(i+1,prof.length-1)],dr=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dr,dy)||1;for(let k=0;k<=n;k++){const a=TAU*k/n,c=Math.cos(a),s=Math.sin(a);M.v([at[0]+c*r,at[1]+y,at[2]+s*r],[c*dy/l,-dr/l,s*dy/l],[k/n,(y-prof[0][1])/H],col,lerp(ao[0],ao[1],(y-prof[0][1])/H),m)}});
  for(let i=0;i<prof.length-1;i++)for(let k=0;k<n;k++){const a=b+i*(n+1)+k,c=a+n+1;M.i.push(a,c,a+1,a+1,c,c+1)}return M}
// round bar through a list of points
function bar(M,pts,r,n,m=0,ao=1,col=[1,1,1]){const b=M.m.length,R=Array.isArray(r)?r:pts.map(()=>r);let L=0;
  pts.forEach((p,i)=>{const d=V.norm(V.sub(pts[Math.min(i+1,pts.length-1)],pts[Math.max(i-1,0)])),u=V.norm(V.cross(d,Math.abs(d[1])<.9?[0,1,0]:[0,0,1])),w=V.cross(u,d);if(i)L+=V.len(V.sub(p,pts[i-1]));
    for(let k=0;k<=n;k++){const a=TAU*k/n,q=V.add(V.mul(u,Math.cos(a)),V.mul(w,Math.sin(a)));M.v(V.mad(p,q,R[i]),q,[k/n,L],col,ao,m)}});
  for(let i=0;i<pts.length-1;i++)for(let k=0;k<n;k++){const a=b+i*(n+1)+k,c=a+n+1;M.i.push(a,c,a+1,a+1,c,c+1)}return M}
// smooth surface from a grid of points g[i][j]
function sheet(M,g,m,ao=()=>1,flip){const b=M.m.length,n=g.length,k=g[0].length;for(let i=0;i<n;i++)for(let j=0;j<k;j++){const a=V.sub(g[Math.min(i+1,n-1)][j],g[Math.max(i-1,0)][j]),c=V.sub(g[i][Math.min(j+1,k-1)],g[i][Math.max(j-1,0)]);let N=V.norm(V.cross(a,c));if(flip)N=V.mul(N,-1);M.v(g[i][j],N,[i/(n-1),j/(k-1)],[1,1,1],ao(i/(n-1),j/(k-1),g[i][j]),typeof m==='function'?m(g[i][j],N):m)}
  for(let i=0;i<n-1;i++)for(let j=0;j<k-1;j++){const a=b+i*k+j,c=a+k;flip?M.i.push(a,a+1,c,a+1,c+1,c):M.i.push(a,c,a+1,a+1,c,c+1)}return M}

// --- ancient buildings ----------------------------------------------------------------------------------------
function stair(M,hw,d0,d1,H,hi){const q=(x,y,d)=>[x,y,d];
  M.quad(q(-hw,0,d0),q(hw,0,d0),q(hw,H,d1),q(-hw,H,d1),2,[.75,.75,1,1],[1,1,1],[[0,0],[2*hw,0],[2*hw,H],[0,H]]);M.quad(q(-hw,-3,d0),q(hw,-3,d0),q(hw,0,d0),q(-hw,0,d0),0,.6);
  const b=hi?.55:.4,r=hi?.55:.35;for(const s of[-1,1]){const x0=s*hw,x1=s*(hw+b),L=s<0?[x1,x0]:[x0,x1];
    M.quad(q(L[0],r,d0+.3),q(L[1],r,d0+.3),q(L[1],H+r,d1),q(L[0],H+r,d1),15,[.8,.8,1,1]);M.quad(q(L[0],-3,d0+.3),q(L[1],-3,d0+.3),q(L[1],r,d0+.3),q(L[0],r,d0+.3),15,[.5,.5,.9,.9]);
    const o=s*(hw+b),i=s*hw,f=s>0?[[o,-3,d0+.3],[o,-3,d1-2],[o,H+r,d1],[o,r,d0+.3]]:[[o,-3,d1-2],[o,-3,d0+.3],[o,r,d0+.3],[o,H+r,d1]];M.quad(...f,15,s>0?[.5,.4,.9,.8]:[.4,.5,.8,.9]);
    const g=s>0?[[i,0,d1],[i,0,d0+.3],[i,r,d0+.3],[i,H+r,d1]]:[[i,0,d0+.3],[i,0,d1],[i,H+r,d1],[i,r,d0+.3]];M.quad(...g,15,.6)}}
function temple(M,x,y,z,s,hi,doors=1){const B=(a,b,o)=>M.box([x+a[0]*s,y+a[1]*s,z+a[2]*s],[x+b[0]*s,y+b[1]*s,z+b[2]*s],o);
  B([-4,0,-3],[4,4,3],{m:1,ao:[.6,1],skip:'b'});B([-4.4,4,-3.4],[4.4,5.1,3.4],{m:15,ao:[.7,1]});
  for(const f of[1,-1])for(let d=0;d<doors;d++){const c=(d-(doors-1)/2)*2.4,w=doors>1?.7:1.1,Z=z+f*3.04*s,q=(u,v)=>[x+f*u*s,y+v*s,Z];M.quad(q(c-w,0),q(c+w,0),q(c+w,2.9),q(c-w,2.9),3,1)}
  if(hi){if(doors==1)for(const u of[-2.6,2.6])B([u-.35,0,3],[u+.35,4,3.35],{m:15,ao:[.6,1]});B([-3.6,5.1,-1.2],[3.6,6.3,1.2],{m:9,ao:[.7,1]});B([-2.6,6.3,-.9],[2.6,7.5,.9],{m:1,ao:[.7,1]});B([-1.4,7.5,-.7],[1.4,8.6,.7],{m:15,ao:[.7,1]})}
  else B([-3,5.1,-1],[3,7.6,1],{m:1,ao:[.7,1]})}
// kind 0: talud-tablero of Teotihuacan. 1: twin temples of Tenochtitlan. 2: nine levels and four stairways of Chichen Itza
function pyramid(hi,kind=0){const M=new Mesh(),n=kind==2?9:4,h=kind==2?2.05:4.6,st=kind==2?1.38:3.6,W=kind==1?[27,20]:kind==2?[18.5,18.5]:[20,20];
  for(let i=0;i<n;i++){const y=i*h,a=[W[0]-i*st,W[1]-i*st],y0=i?y:-3,t=hi&&kind!=2?2.1:h,k=kind==2?.42:hi?1.15:.9,b=[a[0]-k,a[1]-k],nx=[a[0]-st,a[1]-st];
    M.frus(y0,i?a:[a[0]+(kind==2?.6:1.6),a[1]+(kind==2?.6:1.6)],y+t,b,0,[.5,.95]);
    if(hi&&kind!=2){const o=[b[0]+.42,b[1]+.42],y1=y+t,y2=y+h;M.ring(y1,b,o,0,[.45,.45]);const A=(H,Y)=>[[-H[0],Y,H[1]],[H[0],Y,H[1]],[H[0],Y,-H[1]],[-H[0],Y,-H[1]]],p=A(o,y1),q=A(o,y2);
      for(let s=0;s<4;s++){const j=(s+1)%4,L=2*o[s%2];M.quad(p[s],p[j],q[j],q[s],9,[.72,.72,1,1],[1,1,1],[[0,0],[L,0],[L,1],[0,1]])}M.ring(y2,o,nx,0,[1,.55])}
    else M.ring(y+h,b,nx,0,[1,.6])}
  const H=n*h,T=[W[0]-n*st,W[1]-n*st];M.quad([-T[0],H,T[1]],[T[0],H,T[1]],[T[0],H,-T[1]],[-T[0],H,-T[1]],15,.85);
  const S=new Mesh();stair(S,kind==1?2.4:kind==2?2.6:2.7,W[1]+(kind==2?3.4:5.5),T[1],H,hi);
  if(kind==1){for(const x of[-5.2,5.2])M.add(S,p=>[p[0]+x,p[1],p[2]]);temple(M,-6.4,H,-.6,.95,hi);temple(M,6.4,H,-.6,.95,hi)}
  else{for(let k=0;k<4;k++)M.add(S,rotY(k),rotY(k));temple(M,0,H,0,1,hi,kind==2?3:1);if(hi&&kind==2)for(let k=0;k<4;k++)for(const s of[-1,1])M.add(headMesh('lo',0),p=>rotY(k)([p[0]*.8+s*2.95,p[1]*.8+.5,p[2]*.8+W[1]+3.7]),rotY(k))}
  return M}
function headMesh(k,stone){const h=HEAD[k],b=Uint8Array.from(atob(h.d),c=>c.charCodeAt(0)).buffer,n=h.v,p=new Int16Array(b.slice(0,n*6)),q=new Int8Array(b.slice(n*6,n*9)),a=new Uint8Array(b.slice(n*9,n*11)),t=new Uint16Array(b.slice(n*11)),M=new Mesh();
  for(let i=0;i<n;i++)M.v([p[i*3]/8192,p[i*3+1]/8192,p[i*3+2]/8192],[q[i*3]/127,q[i*3+1]/127,q[i*3+2]/127],[p[i*3+2]/8192,p[i*3+1]/8192],[1,1,1],a[i*2+1]/255,stone);M.i=[...t];return M}
function planeMesh(k){const h=PLANE[k],b=Uint8Array.from(atob(h.d),c=>c.charCodeAt(0)).buffer,n=h.v,p=new Int16Array(b.slice(0,n*6)),q=new Int8Array(b.slice(n*6,n*9)),a=new Uint8Array(b.slice(n*9,n*12)),M=new Mesh();
  for(let i=0;i<n;i++)M.v([p[i*3]/8000,p[i*3+1]/8000,p[i*3+2]/8000],[q[i*3]/127,q[i*3+1]/127,q[i*3+2]/127],[a[i*3+1],0],[1,1,1],a[i*3+2]/255,a[i*3]);M.i=[...new Uint16Array(b.slice(n*12+(n*12)%2,n*12+(n*12)%2+h.t*6))];return M}
// Stone warrior column of Tula
function atlante(hi){const M=new Mesh(),B=(x,y0,y1,z,o={})=>M.box([-x,y0,-z],[x,y1,z],{m:0,ao:[.6,1],skip:'b',...o});
  B(1.15,-3,.5,1.1);for(const s of[-1,1])M.box([s>0?.08:-.86,.5,-.7],[s>0?.86:-.08,3.3,.75],{m:0,ao:[.5,.9],skip:'bt'});B(.98,3.3,4.15,.88,{m:1});B(1.0,4.15,6.15,.76);
  for(const s of[-1,1])M.box([s>0?1:-1.34,3.4,-.5],[s>0?1.34:-1,6.0,.62],{m:0,ao:[.6,1]});B(.72,6.15,7.55,.72,{ao:[.5,1]});B(.92,7.5,8.0,.86,{m:1});B(.84,8.0,9.3,.6,{m:15,ao:[.7,1]});
  M.quad([-.75,4.6,.8],[.75,4.6,.8],[.98,5.7,.8],[-.98,5.7,.8],15,.95);if(hi){for(const s of[-1,1]){M.box([s*.32-.13,6.95,.7],[s*.32+.13,7.12,.76],{m:3});M.box([s*.82-.14,6.6,-.2],[s*.82+.14,7.2,.35],{m:15})}M.box([-.26,6.42,.7],[.26,6.56,.76],{m:3});M.box([-.12,6.6,.7],[.12,6.95,.86],{m:0});for(let k=-3;k<=3;k++)M.box([k*.24-.05,8.05,.58],[k*.24+.05,9.25,.66],{m:1})}
  return M}
function column(hi){const M=new Mesh();const n=hi?8:4,P=poly(n,hi?.98:1.15,.5);for(let i=0;i<n;i++){const a=P[(i+1)%n],b=P[i];M.quad([a[0],-.3,a[1]],[b[0],-.3,b[1]],[b[0],1,b[1]],[a[0],1,a[1]],13,[.6,.6,1,1])}return M}
function capital(){const M=new Mesh();M.frus(-.1,[.95,.95],.6,[1.4,1.4],15,[.6,1]);M.box([-1.5,.6,-1.5],[1.5,1.15,1.5],{m:1,ao:[.8,1],tm:0});M.quad([-.8,1.2,.8],[.8,1.2,.8],[.8,1.2,-.8],[-.8,1.2,-.8],8,1);return M}
function cactus(hi){const M=new Mesh(),n=hi?14:5,R=[.62,.7,.7,.62,.3,.02],Y=[-2,1,6,7.6,8.4,8.55];const rib=(b0)=>{if(hi)for(let i=b0;i<M.m.length;i++){const u=M.t[i*2]*14%1;M.c[i*4+3]*=.72+.28*Math.abs(Math.cos(u*PI))}};
  lathe(M,R.map((r,i)=>[r,Y[i]]),n,29,[.6,1]);const A=(s,y,o,h,z)=>bar(M,[[0,y,0],[s*o*.7,y+.1,z*.5],[s*o,y+.55,z],[s*o,y+h,z],[s*o,y+h+.35,z]],[.3,.4,.44,.42,.05],hi?10:4,29,.9);A(1,2.6,1.6,2.8,.1);A(-1,3.6,1.5,2.4,-.1);if(hi)A(.35,4.4,2.6,1.9,1.1);return M}
function candle(hi){const M=new Mesh(),n=hi?18:7;lathe(M,[[1,-.3],[1,.965],[.86,1],[.5,.985],[.1,.985]],n,16,[.55,1]);return M}
function flame(){const M=new Mesh();for(const k of[0,1,2]){const c=Math.cos(k*PI/3)*.95,s=Math.sin(k*PI/3)*.95;M.quad([-c,0,-s],[c,0,s],[c,2.7,s],[-c,2.7,-s],8,1,[1,1,1],[[0,0],[1,0],[1,1],[0,1]])}return M}
function ringM(hi){const M=new Mesh(),n=hi?28:10,a=poly(n,2.75),b=poly(n,3.7),z=.5;
  for(let i=0;i<n;i++){const j=(i+1)%n,u0=i/n*20,u1=(i+1)/n*20;for(const s of[1,-1]){const q=[[...a[i],s*z],[...b[i],s*z],[...b[j],s*z],[...a[j],s*z]];if(s<0)q.reverse();const uv=[[u0,0],[u0,1],[u1,1],[u1,0]];if(s<0)uv.reverse();M.quad(...q,10,[.7,1,1,.7],[1,1,1],uv)}
    M.quad([...b[i],z],[...b[i],-z],[...b[j],-z],[...b[j],z],0,.9);M.quad([...a[i],-z],[...a[i],z],[...a[j],z],[...a[j],-z],1,.75)}return M}
// a ball of petals; many of them make wreaths and arches of cempasuchil
function bloom(M,c,r,R,hi,m=6){const n=hi?7:5,ax=V.norm([R.r(-1,1),R.r(-1,1),R.r(-1,1)]),u=V.norm(V.cross(ax,[.3,.9,.2])),w=V.cross(ax,u),col=[R.r(.75,1),R.r(.7,1),1];for(const s of[1,-1])for(let k=0;k<n;k++){const p=a=>V.mad(V.mad(c,u,Math.cos(a)*r),w,Math.sin(a)*r),a=TAU*k/n,b=TAU*(k+1)/n,t=V.mad(c,ax,s*r*.62);s>0?M.tri(p(a),p(b),t,m,[.6,.6,1],col):M.tri(p(b),p(a),t,m,[.6,.6,1],col)}}
function wreath(hi){const M=new Mesh(),R=rng(4),n=hi?110:26;for(let i=0;i<n;i++){const a=TAU*i/n,q=R()*TAU,t=.42,r=3.2+Math.cos(q)*t;bloom(M,[Math.cos(a)*r,Math.sin(a)*r,Math.sin(q)*t],hi?R.r(.24,.36):.55,R,hi,i%9==4?5:6)}return M}
function beam(){const M=new Mesh();for(const s of[1,-1]){const q=[[-1,-.85,1.1*s],[1,-.85,1.1*s],[1,.85,1.1*s],[-1,.85,1.1*s]],uv=[[0,0],[18,0],[18,1],[0,1]];if(s<0){q.reverse();uv.reverse()}M.quad(...q,10,[.8,.8,1,1],[1,1,1],uv)}M.box([-1,-.85,-1.1],[1,.85,1.1],{m:0,ao:[.5,1],skip:'sn',tm:15});return M}
// wooden footbridge, slightly arched, spans x from -1 to 1
function bridge(hi){const M=new Mesh(),n=hi?14:6,Y=x=>.9*(1-x*x)-.5;for(let i=0;i<n;i++){const a=i/n*2-1,b=(i+1)/n*2-1,g=hi?.004:0;M.box([a+g,Math.min(Y(a),Y(b)),-1],[b-g,Math.max(Y(a),Y(b))+.28,1],{m:4,ao:[.5,1]})}
  for(const z of[-1,1]){for(let i=0;i<=n;i+=2){const x=i/n*2-1;M.box([x-.008,Y(x),z-.08],[x+.008,Y(x)+1.35,z+.08],{m:4,ao:[.6,1]})}for(let i=0;i<n;i++){const a=i/n*2-1,b=(i+1)/n*2-1;M.quad([a,Y(a)+1.2,z+.09],[b,Y(b)+1.2,z+.09],[b,Y(b)+1.42,z+.09],[a,Y(a)+1.42,z+.09],17,1);M.quad([b,Y(b)+1.2,z-.09],[a,Y(a)+1.2,z-.09],[a,Y(a)+1.42,z-.09],[b,Y(b)+1.42,z-.09],17,1)}}return M}
// line of papel picado, x from -1 to 1, hanging a little
function papel(hi){const M=new Mesh(),n=13;for(let i=0;i<n;i++){const a=(i+.06)/n*2-1,b=(i+.94)/n*2-1,s=x=>-1.1*(1-x*x),c=[(i%5)/4,(i*3%7)/6,.5];M.quad([a,s(a)-1.55,0],[b,s(b)-1.55,0],[b,s(b),0],[a,s(a),0],25,1,c,[[i,0],[i+1,0],[i+1,1],[i,1]])}
  for(let i=0;i<n;i++){const a=i/n*2-1,b=(i+1)/n*2-1,s=x=>-1.1*(1-x*x);M.quad([a,s(a)-.03,.02],[b,s(b)-.03,.02],[b,s(b)+.05,.02],[a,s(a)+.05,.02],4,1)}return M}
function flag(){const M=new Mesh(),n=9,g=[];bar(M,[[0,-1,0],[0,6.6,0]],.07,5,15);bloom(M,[0,6.7,0],.16,rng(1),false,7);for(let i=0;i<=n;i++)g.push([[i/n*3.6,4.3,0],[i/n*3.6,5.35,0],[i/n*3.6,6.4,0]]);sheet(M,g,24);return M}
// --- plants ---------------------------------------------------------------------------------------------------
function garden(hi){const M=new Mesh(),R=rng(5);M.box([-3.6,-1,-1.9],[3.6,.42,1.9],{m:12,ao:[.4,.9],tm:12,skip:'b'});
  if(hi){for(let k=0;k<150;k++){const x=R.r(-3.4,3.4),z=(k%5-2)*.76+R.r(-.16,.16),h=R.r(.35,.75),w=R.r(.22,.4),a=R()*PI,c=Math.cos(a)*w,s=Math.sin(a)*w,m=k%3?6:5;M.quad([x-c,.4,z-s],[x+c,.4,z+s],[x+c,.4+h,z+s],[x-c,.4+h,z-s],m,[.5,.5,1,1],[R.r(.8,1),R.r(.75,1),1],[[0,0],[1,0],[1,1],[0,1]])}}
  else for(let r=-1;r<=1;r++){const z=r*1.2;M.quad([-3.4,.4,z+.45],[3.4,.4,z+.45],[3.4,1.05,z],[-3.4,1.05,z],6,[.6,.6,1,1]);M.quad([3.4,.4,z-.45],[-3.4,.4,z-.45],[-3.4,1.05,z],[3.4,1.05,z],6,[.6,.6,1,1])}return M}
function maguey(hi){const M=new Mesh(),n=hi?22:9,R=rng(8);for(let k=0;k<n;k++){const a=k*2.39996,t=k/n,e=lerp(.35,1.35,t),L=lerp(2.1,1.7,t),d=[Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e)],w=[-Math.sin(a)*.24,0,Math.cos(a)*.24],b=[Math.cos(a)*.18,.1,Math.sin(a)*.18],m=V.mad(b,d,L*.45),q=V.add(V.mad(b,d,L),[0,-.18*(1-t),0]);M.quad(V.sub(b,w),V.add(b,w),V.mad(m,w,1.25),V.mad(m,w,-1.25),29,[.45,.45,.9,.9]);M.tri(V.mad(m,w,-1.25),V.mad(m,w,1.25),q,29,[.9,.9,1]);}return M}
function tree(hi,wide){const M=new Mesh(),R=rng(wide?9:3),H=wide?10:10.5,rx=wide?5.2:1.15,y0=wide?5.2:2.2,y1=H,cy=(y0+y1)/2,ry=(y1-y0)/2,tr=wide?.45:.2;
  bar(M,[[0,-1,0],[0,cy*.6,.1],[0,cy,0]],[tr,tr*.75,tr*.5],5,14,.6);
  if(hi){const n=wide?120:74;for(let k=0;k<n;k++){const a=R()*TAU,v=R.r(-1,1),r=Math.sqrt(1-v*v)*(.72+.28*R()),p=[Math.cos(a)*r*rx,cy+v*ry*(.75+.25*R()),Math.sin(a)*r*rx],N=V.norm([p[0]/rx/rx,(p[1]-cy)/ry/ry+.12/ry,p[2]/rx/rx]),w=wide?R.r(1.2,2.1):R.r(.55,.95),h=wide?w*.8:w*1.15;
      let X=V.norm(V.cross([R.r(-.5,.5),1,R.r(-.5,.5)],V.norm([R.r(-1,1),R.r(-.3,.6),R.r(-1,1)]))),Y=V.norm(V.add(V.cross(N,X),[0,.4,0]));X=V.norm(V.cross(Y,N));
      const c=(s,t)=>V.add(p,V.add(V.mul(X,s*w),V.mul(Y,t*h))),ao=.35+.65*clamp((p[1]-y0)/(y1-y0))*(.55+.45*r),col=[R.r(.75,1),R.r(.85,1),R.r(.6,1)],b=M.m.length;
      [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([s,t])=>M.v(c(s,t),V.norm(V.add(N,V.mul(V.norm(V.sub(c(s,t),[0,cy,0])),.6))),[s*.5+.5,t*.5+.5],col,ao,5));M.i.push(b,b+1,b+2,b,b+2,b+3)}}
  else{const n=5,L=wide?[[y0,.55],[cy-.4,1],[cy+ry*.55,.8],[y1,0]]:[[y0,.5],[cy-1,1],[cy+ry*.5,.75],[y1,0]];
    for(let l=0;l<L.length-1;l++){const A=poly(n,rx*L[l][1],l*.5),B=poly(n,rx*L[l+1][1],l*.5);for(let i=0;i<n;i++){const j=(i+1)%n,s=.4+.2*l,t=.6+.2*l;L[l+1][1]?M.quad([A[j][0],L[l][0],A[j][1]],[A[i][0],L[l][0],A[i][1]],[B[i][0],L[l+1][0],B[i][1]],[B[j][0],L[l+1][0],B[j][1]],5,[s,s,t,t],i%2?[.9,1,.9]:[1,1,1]):M.tri([A[j][0],L[l][0],A[j][1]],[A[i][0],L[l][0],A[i][1]],[0,L[l+1][0],0],5,[s,s,1])}}
    const q=poly(5,rx*L[0][1]).reverse();for(let i=1;i<4;i++)M.tri([q[0][0],y0,q[0][1]],[q[i+1][0],y0,q[i+1][1]],[q[i][0],y0,q[i][1]],5,.35)}return M}
function palm(hi){const M=new Mesh(),R=rng(6),T=[1.5,8.2,.3];bar(M,[[0,-1,0],[.15,2,0],[.6,5,.1],[1.5,8.2,.3]],[.34,.26,.2,.17],hi?8:4,14,.8);const n=hi?13:7;
  for(let k=0;k<n;k++){const a=TAU*k/n+R.r(-.2,.2),L=R.r(3,3.7),up=R.r(.2,.75),g=[];const S=hi?6:3;for(let i=0;i<=S;i++){const t=i/S,o=V.add(T,[Math.cos(a)*L*t,up*L*.55*t-2.3*t*t*L*.42,Math.sin(a)*L*t]),w=(hi?.62:.5)*Math.sin(PI*Math.min(t*.92+.08,1)),p=[-Math.sin(a)*w,-.22*w,Math.cos(a)*w];g.push([V.add(o,p),o,V.add(o,[-p[0],p[1],-p[2]])])}const b=M.m.length;sheet(M,g,5,(u,v)=>.55+.45*u);for(let i=b;i<M.m.length;i++){M.t[i*2+1]+=2}}
  if(hi)for(let k=0;k<4;k++)bloom(M,V.add(T,[Math.cos(k*1.6)*.3,-.3,Math.sin(k*1.6)*.3]),.22,R,false,14);return M}
// --- boats and towns ------------------------------------------------------------------------------------------
function trajinera(hi){const M=new Mesh(),L=5.4,w=1.55,ns=hi?10:4,g=[],Y=z=>.55+.5*Math.pow(Math.abs(z)/L,4);
  for(const s of[-1,1]){const q=[];for(let i=0;i<=ns;i++){const z=lerp(-L,L,i/ns),k=1-.25*Math.pow(Math.abs(z)/L,6);q.push([[s*w*.86*k,-.5,z*.93],[s*w*k,Y(z),z]])}sheet(M,q,17,(u,v)=>.55+.45*v,s>0)}
  M.quad([-w,.3,L*.96],[w,.3,L*.96],[w,.3,-L*.96],[-w,.3,-L*.96],4,.7);for(const s of[1,-1]){const q=[[-w*.72,-.5,s*L*.93],[w*.72,-.5,s*L*.93],[w*.75,Y(L),s*L],[-w*.75,Y(L),s*L]];if(s<0)q.reverse();M.quad(...q,17,.9)}
  for(const s of[-1,1])for(let i=0;i<(hi?4:2);i++){const z=lerp(-3.6,3.4,i/(hi?3:1));M.box([s*w*.9-.07,.3,z-.07],[s*w*.9+.07,2.7,z+.07],{m:17,ao:[.7,1],skip:'tb'})}
  const n=hi?8:3,R=[];for(let i=0;i<=n;i++){const a=lerp(PI,0,i/n);R.push([[Math.cos(a)*w*1.1,2.6+Math.sin(a)*.75,3.8],[Math.cos(a)*w*1.1,2.6+Math.sin(a)*.75,-3.9]])}sheet(M,R,19,()=>1);
  if(hi){M.box([-.45,.3,-3],[.45,1.05,3],{m:17,ao:[.5,1]});for(const s of[-1,1])for(let i=0;i<7;i++)M.box([s*1.05-.22,.3,-2.9+i*.95],[s*1.05+.22,.78,-2.4+i*.95],{m:17,ao:[.5,1]})}
  // painted arch with the boat's name
  const A=[],m=hi?16:6;for(let i=0;i<=m;i++){const a=PI*(1-i/m);A.push([Math.cos(a)*w*1.22,Math.sin(a)*1.75])}for(const f of[1,-1])for(let i=0;i<m;i++){const p=(q,y)=>[q[0],2.05+y,3.95+f*.09],U=q=>[q[0]/(w*2.44)+.5,q[1]/1.75],q=[p(A[i],0),p(A[i+1],0),p(A[i+1],A[i+1][1]),p(A[i],A[i][1])],uv=[[U(A[i])[0],0],[U(A[i+1])[0],0],U(A[i+1]),U(A[i])];if(f<0){q.reverse();uv.reverse();uv.forEach(t=>t[0]=1-t[0])}M.quad(...q,18,1,[1,1,1],uv)}
  if(hi){const r=rng(2);for(let i=0;i<=26;i++){const a=PI*i/26;bloom(M,[Math.cos(a)*w*1.22,2.05+Math.sin(a)*1.75,3.98],.2,r,false,i%4==1?1:i%4==3?15:6)}}return M}
// fisherman of Patzcuaro with his butterfly net
function fisher(hi){const M=new Mesh(),L=3.4,g=[],n=hi?10:4;for(const s of[-1,1]){const q=[];for(let i=0;i<=n;i++){const t=i/n*2-1,k=Math.pow(1-t*t,.55);q.push([[s*.06*k,-.35,t*L*.9],[s*.52*k+.001*s,.32+.35*t*t,t*L]])}sheet(M,q,4,(u,v)=>.5+.5*v,s>0)}
  M.quad([-.4,.05,2],[.4,.05,2],[.4,.05,-2],[-.4,.05,-2],4,.5);M.box([-.3,.05,-.9],[.3,.9,-.4],{m:15,ao:[.5,1]});M.box([-.36,.9,-.9],[.36,1.65,-.42],{m:1,ao:[.8,1]});lathe(M,[[.02,1.65],[.17,1.75],[.19,1.92],[.1,2.08]],hi?10:5,14,[1,1],[1,1,1],[0,0,-.66]);lathe(M,[[.66,1.98],[.6,2.02],[.24,2.06],[.2,2.36],[.02,2.42]],hi?16:7,20,[.8,1],[1,1,1],[0,0,-.66]);
  for(const s of[-1,1]){const c=[s*1.75,2.5,.5],m=hi?14:6,p=k=>{const a=TAU*k/m;return[c[0]+Math.cos(a)*1.5,c[1]+Math.sin(a)*1.95*(1+.12*Math.cos(a)*s),c[2]+Math.cos(a)*s*.35]};for(let k=0;k<m;k++){M.tri(c,p(k),p(k+1),22,1,[1,1,1],[[0,0],[k,1],[k+1,1]]);}bar(M,[...Array(m+1)].map((_,k)=>p(k)),.045,4,14,1);bar(M,[[s*.2,1.4,-.4],[s*3.2,2.6,.9]],.045,4,14)}bar(M,[[0,1.35,-.3],[0,2.5,1.4]],.05,4,14);return M}
function church(hi){const M=new Mesh(),n=hi?18:7,dome=(x,y,z,r,m=20)=>{lathe(M,[[r*1.04,0],[r*1.04,r*.35],[r,r*.36],[r*.94,r*.75],[r*.72,r*1.12],[r*.38,r*1.36],[r*.12,r*1.43]],n,m,[.7,1],[1,1,1],[x,y,z]);M.box([x-r*.14,y+r*1.4,z-r*.14],[x+r*.14,y+r*1.85,z+r*.14],{m:15});M.box([x-r*.03,y+r*1.85,z-r*.03],[x+r*.03,y+r*2.4,z+r*.03],{m:7});M.box([x-r*.14,y+r*2.12,z-r*.03],[x+r*.14,y+r*2.19,z+r*.03],{m:7})};
  M.box([-4.4,-3,-13],[4.4,7.4,4],{m:21,ao:[.5,1],skip:'b',tm:20});M.box([-7.4,-3,-9.5],[7.4,6.2,-4.5],{m:21,ao:[.5,1],skip:'b',tm:20});dome(0,7.4,-7,3.7);
  for(const s of[-1,1]){const x=s*5.2;M.box([x-1.7,-3,1.2],[x+1.7,8.6,4.8],{m:21,ao:[.5,1],skip:'b'});M.box([x-1.9,8.6,1],[x+1.9,9.1,5],{m:15});M.box([x-1.4,9.1,1.6],[x+1.4,12.2,4.4],{m:21,ao:[.7,1]});for(const f of[1,-1])M.quad(...(q=>f>0?q:q.reverse())([[x-.55,9.6,3+f*1.42],[x+.55,9.6,3+f*1.42],[x+.55,11.5,3+f*1.42],[x-.55,11.5,3+f*1.42]]),3,1);M.quad([x+s*1.42,9.6,3+s*.55],[x+s*1.42,9.6,3-s*.55],[x+s*1.42,11.5,3-s*.55],[x+s*1.42,11.5,3+s*.55],3,1);M.box([x-1.6,12.2,1.4],[x+1.6,12.6,4.6],{m:15});dome(x,12.6,3,1.35)}
  M.box([-3.4,7.4,3.2],[3.4,8.6,4.2],{m:15,ao:[.8,1]});M.box([-1.9,8.6,3.3],[1.9,9.8,4.1],{m:21});M.box([-2.2,-3,4],[2.2,5.6,4.5],{m:15,ao:[.5,1]});M.quad([-1.2,0,4.55],[1.2,0,4.55],[1.2,4.2,4.55],[-1.2,4.2,4.55],3,1);lathe(M,[[0,0],[.85,.02]],hi?14:6,3,[1,1]);for(let i=M.m.length-(hi?30:14);i<M.m.length;i++){const y=M.p[i*3+2];M.p[i*3+2]=4.12;M.p[i*3+1]=6.8+y;M.n.splice(i*3,3,0,0,1)}return M}
function house(hi){const M=new Mesh();M.box([-2.4,-3,-2],[2.4,3,2],{m:21,ao:[.5,1],skip:'bt'});M.quad([-2.8,2.8,2.6],[2.8,2.8,2.6],[2.8,4.4,0],[-2.8,4.4,0],20,[.8,.8,1,1],[1,1,1],[[0,0],[6,0],[6,3],[0,3]]);M.quad([2.8,2.8,-2.6],[-2.8,2.8,-2.6],[-2.8,4.4,0],[2.8,4.4,0],20,[.8,.8,1,1],[1,1,1],[[0,0],[6,0],[6,3],[0,3]]);for(const s of[-1,1])M.tri([s*2.4,3,s*2],[s*2.4,3,-s*2],[s*2.4,4.3,0],21,.8);for(const f of[1,-1]){const z=f*2.03,q=(x0,x1,y0,y1)=>f>0?[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]]:[[x1,y0,z],[x0,y0,z],[x0,y1,z],[x1,y1,z]];M.quad(...q(-.5,.5,0,1.9),4,1);M.quad(...q(1.1,1.9,1,1.9),8,.6);M.quad(...q(-1.9,-1.1,1,1.9),8,.6)}return M}
// Island town with its monument, for Patzcuaro
function island(hi){const M=new Mesh(),g=[],n=hi?22:10,k=hi?9:5;for(let i=0;i<=k;i++){const r=[];for(let j=0;j<=n;j++){const a=TAU*j/n,t=i/k,R=lerp(34,2.6,Math.pow(t,.8))*(1+.12*(fbm(Math.cos(a)*2+9,t*3,Math.sin(a)*2)-.5)*2);r.push([Math.cos(a)*R,-2+t*20+(i&&i<k?2.4*(fbm(Math.cos(a)*3,t*5,Math.sin(a)*3+4)-.5):0),Math.sin(a)*R*.8])}g.push(r)}sheet(M,g,28,(u)=>.5+.5*u);
  const R=rng(12),H=house(false);for(let i=0;i<(hi?46:22);i++){const a=R.r(-.4,PI+.4),t=R.r(.06,.62),r=lerp(34,2.6,Math.pow(t,.8))*.97,s=R.r(.55,.8);const A=-a+PI/2;M.add(H,p=>{const q=turn(A)(V.mul(p,s));return[q[0]+Math.cos(a)*r,q[1]-2+t*20+.6,q[2]+Math.sin(a)*r*.8]},turn(A))}
  M.box([-1.6,17,-1.6],[1.6,20,1.6],{m:0,ao:[.6,1]});M.frus(20,[1.25,1.1],27.5,[.95,.8],15,[.7,1]);M.box([-1.3,24,-.8],[1.3,27.5,.8],{m:15,ao:[.8,1]});lathe(M,[[.3,27.4],[.62,28],[.62,28.8],[.3,29.3],[.02,29.4]],hi?12:6,15);bar(M,[[1.1,27,0],[1.9,28.4,.2],[1.75,30.6,.3]],[.38,.34,.3],6,15);bloom(M,[1.75,31,.3],.42,R,false,15);return M}
function balloon(hi){const M=new Mesh(),n=hi?24:8,P=hi?[[.5,0],[.95,.9],[2.0,2.4],[2.9,4.2],[3.2,5.8],[2.9,7.3],[1.9,8.5],[.7,9.05],[.02,9.15]]:[[.5,0],[2.0,2.4],[3.2,5.4],[2.4,7.8],[.02,9.1]];lathe(M,P,n,26,[.75,1]);M.box([-.45,-1.9,-.45],[.45,-1.1,.45],{m:4,ao:[.7,1]});for(const x of[-.4,.4])for(const z of[-.4,.4])bar(M,[[x,-1.1,z],[x*1.1,.1,z*1.1]],.03,3,4);return M}
// --- rock ------------------------------------------------------------------------------------------------------
const rockMat=(p,N)=>N[1]>.62&&p[1]>2?28:27;
// canyon wall: faces +x, runs along z, rises to about 90
function cliff(){const M=new Mesh(),g=[],n=30,k=26;for(let i=0;i<=n;i++){const r=[];for(let j=0;j<=k;j++){const z=lerp(42,-42,i/n),y=-4+Math.pow(j/k,1.12)*98,s=fbm(z*.045+3,y*.018,1.5,4),l=Math.abs(fbm(z*.09,y*.03+5,7,3)-.5)*2,st=Math.floor(y/9+fbm(z*.03,2,2)*2),b=hash3(st,3,9)*3;r.push([-y*.16-(1-s)*20+l*7+b-(y>78?(y-78)*1.4:0),y,z+(l-.5)*2])}g.push(r)}sheet(M,g,rockMat,(u,v,p)=>.45+.55*clamp(fbm(p[2]*.09,p[1]*.03+5,7,3)*1.3)*(.7+.3*v));return M}
// low sea cliff with a flat top
function bluff(hi){const M=new Mesh(),g=[],n=hi?34:12,P=[[1.06,-3],[1.0,0],[.96,2.4],[.97,4.8],[.90,6.8],[.80,7.5],[.4,7.9],[0,8]];for(const[r,y]of P){const q=[];for(let j=0;j<=n;j++){const a=TAU*j/n,c=Math.cos(a),s=Math.sin(a),k=1+(hi?.34:.26)*(fbm(c*2.4+3,y*.2,s*2.4,3)-.5)*(r>.1?1:0);q.push([c*22*r*k,y+(y>6?fbm(c*3*r,1,s*3*r)*.8:0),s*13*r*k])}g.push(q)}sheet(M,g,rockMat,(u)=>.5+.5*Math.min(1,u*1.6));return M}
function spire(){const M=new Mesh(),g=[],n=14;for(let i=0;i<=9;i++){const t=i/9,q=[];for(let j=0;j<=n;j++){const a=TAU*j/n,c=Math.cos(a),s=Math.sin(a),r=(1-.62*t)*(.72+.75*fbm(c*1.5+4,t*5,s*1.5,3))*(i==9?.02:1);q.push([c*r*1.25,-.25+t*1.25,s*r*1.25])}g.push(q)}sheet(M,g,27,(u)=>.5+.5*u);return M}
// --- gates -----------------------------------------------------------------------------------------------------
// Each gate has an opening polygon list [height, half width] used to mask the view into the next year
const CORBEL=[[0,8.2],[8.6,7.2],[10.1,6.1],[11.6,4.8],[13.1,3.2],[14.6,0]],ROUND=[...Array(15)].map((_,i)=>{const y=i?6+8.6*Math.sin(PI/2*i/14):0;return[y,8.4*Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,y-6)/8.65,2)))]});
const GATES={templo:CORBEL,arcos:ROUND,flores:ROUND,roca:ROUND,monumento:ROUND};
function gateTemplo(hi){const M=new Mesh(),D=6,W=13.6,T=20;
  for(const s of[-1,1]){const X=(a,b)=>s>0?[a,b]:[-b,-a],j=X(8.2,W);M.box([j[0],-3,0],[j[1],T,D],{m:0,ao:[.5,1],skip:'bn'});
    for(let i=1;i<CORBEL.length-1;i++){const x=X(CORBEL[i][1],8.2);M.box([x[0],CORBEL[i][0],0],[x[1],CORBEL[i+1][0],D],{m:0,ao:[.62,.8],skip:'nt'})}
    const r=X(8.2,9.3);M.box([r[0],-3,D],[r[1],8.6,D+.35],{m:1,ao:[.6,1],skip:'n'});
    for(let i=1;i<CORBEL.length-1;i++){const x=X(CORBEL[i][1],CORBEL[i-1][1]+1.1);M.box([x[0],CORBEL[i][0],D],[x[1],CORBEL[i][0]+1.1,D+.35],{m:1,ao:[.7,1],skip:'n'});const w=X(CORBEL[i][1],CORBEL[i][1]+1.1);M.box([w[0],CORBEL[i][0]+1.1,D],[w[1],CORBEL[i+1][0],D+.35],{m:1,ao:[.8,1],skip:'n'})}
    if(hi){const p=X(10.1,12.9);M.box([p[0],7.2,D],[p[1],14.4,D+.3],{m:9,ao:[.7,1],skip:'n'})}const b=X(9.1,15.2);M.box([b[0],-3,D-.5],[b[1],1.1,D+4.4],{m:0,ao:[.45,1],skip:'b'});
    M.add(headMesh(hi?'hi':'lo',0),p=>[s*12+p[0]*2.5,3.4+p[1]*2.5,D+3.2+p[2]*2.5])}
  M.box([-8.2,14.6,0],[8.2,T,D],{m:0,ao:[.6,1],skip:'n'});M.box([-3.3,14.6,D],[3.3,15.7,D+.35],{m:1,ao:[.7,1],skip:'n'});
  const f=[[-14.2,16.2,-.5],[14.2,18.9,D+.8]];M.quad([f[0][0],f[0][1],f[1][2]],[f[1][0],f[0][1],f[1][2]],[f[1][0],f[1][1],f[1][2]],[f[0][0],f[1][1],f[1][2]],10,[.8,.8,1,1],[1,1,1],[[0,0],[28.4,0],[28.4,1],[0,1]]);
  M.box(f[0],f[1],{m:0,ao:[.6,1],skip:'sn'});M.box([-14.9,18.9,-.5],[14.9,20.1,D+1.5],{m:15,ao:[.6,1],skip:'n'});
  for(let x=-12.8;x<=12.9;x+=3.2){M.box([x-1.1,20.1,2],[x+1.1,21.1,D],{m:15,ao:[.7,1],skip:'b'});M.box([x-.5,21.1,2],[x+.5,22.3,D],{m:1,ao:[.8,1],skip:'b'})}
  const N=6,h=6.2;for(let i=0;i<N;i++){const y=i*h,a=48-i*5.4,z=-.4-i*3.6,B=-70+i*4,y0=i?y:-3;
    M.quad([-a,y0,z],[a,y0,z],[a-1.2,y+h,z-1.2],[-a+1.2,y+h,z-1.2],i%2?9:0,[.5,.5,1,1],[1,1,1],[[0,0],[2*a,0],[2*a,1],[0,1]]);M.quad([a,y0,z],[a,y0,B],[a-1.2,y+h,B],[a-1.2,y+h,z-1.2],0,[.5,.5,1,1]);M.quad([-a,y0,B],[-a,y0,z],[-a+1.2,y+h,z-1.2],[-a+1.2,y+h,B],0,[.5,.5,1,1]);M.quad([-a+1.2,y+h,z-1.2],[a-1.2,y+h,z-1.2],[a-1.2,y+h,B],[-a+1.2,y+h,B],15,[1,1,.6,.6])}
  const S=new Mesh();stair(S,5,0,-(N-3)*3.6-4,(N-3)*h,hi);M.add(S,p=>[p[0],p[1]+3*h,p[2]-9.4]);temple(M,0,N*h,-34,2.1,hi);return M}
// Colonial arcade like the aqueducts: a tall round arch in the middle, smaller ones to both sides
function gateArcos(hi){const M=new Mesh(),D=5,n=hi?16:7,arch=(cx,r,sp,top,x0,x1,z0,z1)=>{const p=k=>{const a=PI*(1-k/n);return[cx+Math.cos(a)*r,sp+Math.sin(a)*r*1.02]};
    for(let k=0;k<n;k++){const a=p(k),b=p(k+1);M.quad([a[0],a[1],z1],[b[0],b[1],z1],[b[0],top,z1],[a[0],top,z1],21,[.8,.8,1,1]);M.quad([a[0],a[1],z0],[b[0],b[1],z0],[b[0],b[1],z1],[a[0],a[1],z1],15,.62);const q=(v,t)=>[cx+(v[0]-cx)*t,sp+(v[1]-sp)*t,z1+.3];M.quad(q(a,1),q(b,1),q(b,1.1),q(a,1.1),15,1);M.quad(q(a,1.1),q(b,1.1),[...q(b,1.1).slice(0,2),z1],[...q(a,1.1).slice(0,2),z1],15,.9)}
    M.box([x0,-3,z0],[cx-r,sp,z1],{m:21,ao:[.5,.9],skip:'bnt'});M.quad([x0,sp,z1],[cx-r,sp,z1],[cx-r,top,z1],[x0,top,z1],21,[.9,.9,1,1]);M.box([cx+r,-3,z0],[x1,sp,z1],{m:21,ao:[.5,.9],skip:'bnt'});M.quad([cx+r,sp,z1],[x1,sp,z1],[x1,top,z1],[cx+r,top,z1],21,[.9,.9,1,1]);for(const x of[cx-r-.9,cx+r])M.box([x,sp-.5,z1-.1],[x+.9,sp+.35,z1+.5],{m:15})};
  arch(0,8.4,6,18.4,-10.8,10.8,0,D);for(const s of[-1,1])for(let k=0;k<4;k++){const c=s*(15.6+k*9.6);arch(c,3.6,6,14.2,c-4.8,c+4.8,.8,D-.8)}
  M.box([-11.2,18.4,-.3],[11.2,19.6,D+.6],{m:15,ao:[.7,1]});for(const s of[-1,1])M.box([s>0?10.8:-49.2,14.2,.6],[s>0?49.2:-10.8,15.1,D-.4],{m:15,ao:[.7,1]});M.box([-5,19.6,1],[5,21.2,D-1],{m:21,ao:[.8,1]});M.box([-2.6,21.2,1],[2.6,22.8,D-1],{m:15,ao:[.8,1]});
  const R=rng(3),m=hi?70:22;for(let i=0;i<=m;i++){const a=PI*i/m;bloom(M,[Math.cos(a)*9.1,6+Math.sin(a)*9.2,D+.45],hi?R.r(.4,.62):.95,R,false,i%7==2?1:i%7==5?15:6)}return M}
// Day of the Dead arch over an altar
function gateFlores(hi){const M=new Mesh(),R=rng(17),D=4,n=hi?210:64;
  for(let i=0;i<n;i++){const t=i/(n-1),a=t*3,q=R()*TAU,r=.95,p=a<.7?[-9.5,lerp(-1,6,a/.7)]:a>2.3?[9.5,lerp(6,-1,(a-2.3)/.7)]:[Math.cos(PI*(1-(a-.7)/1.6))*9.5,6+Math.sin(PI*(a-.7)/1.6)*9.6];bloom(M,[p[0]+Math.cos(q)*r,p[1]+Math.sin(q)*r*.6,D/2+Math.sin(q)*r],hi?R.r(.5,.8):1.05,R,hi,i%11==3?5:6)}
  for(const s of[-1,1])for(let k=0;k<5;k++){const x0=9.4+k*4.4,x1=x0+4.6,h=1.2+k*2.1;M.box([s>0?x0:-x1,-3,-6-k],[s>0?x1:-x0,h,D+3-k*.6],{m:k%2?1:15,ao:[.5,1],skip:'b',tm:6})}
  for(const s of[-1,1])M.box([s>0?31:-60,-3,-14],[s>0?60:-31,11.7,0],{m:21,ao:[.4,1],skip:'b',tm:6});return M}
// Natural arch in the sea, like the one at Los Cabos
function gateRoca(hi){const M=new Mesh(),n=hi?44:16,k=hi?14:7,g=[];
  for(let i=0;i<=n;i++){const t=i/n*3,q=[];for(let j=0;j<=k;j++){const a=TAU*j/k;let c,out;if(t<.75){c=[-13.2-(.75-t)*3,lerp(-4,6,t/.75)];out=[-1,0]}else if(t>2.25){c=[13.6+(t-2.25)*5,lerp(6,-4,(t-2.25)/.75)];out=[1,0]}else{const b=PI*(1-(t-.75)/1.5);c=[Math.cos(b)*13.4,6+Math.sin(b)*13];out=[Math.cos(b),Math.sin(b)]}
        const rr=Math.cos(a)*(Math.cos(a)>0?6.2:4.3),z=3.5+Math.sin(a)*5,x=c[0]+out[0]*rr,y=c[1]+out[1]*rr,N=(fbm(x*.16+5,y*.16,z*.16,4)-.5)*(Math.cos(a)<-.3?1.6:4.4),L=(fbm(x*.3,y*.3,z*.3,3)-.5)*(Math.cos(a)<-.3?.6:1.0);q.push([x+out[0]*(N+L)*(Math.cos(a)<-.3?-Math.abs(1):1)*.6,y+out[1]*(N+L)*.6+(Math.cos(a)>.3?L:0),z+Math.sin(a)*(N*.5+L)])}g.push(q)}
  sheet(M,g,rockMat,(u,v,p)=>.45+.55*clamp((p[1]+2)/16)*clamp(.5+fbm(p[0]*.3,p[1]*.3,p[2]*.3)),true);
  for(const s of[-1,1]){const b=bluff(hi);M.add(b,p=>turn(s<0?PI:0)([p[0]*1.5+46,p[1]*(1.7+.5*(s>0)),p[2]*1.3]).map((x,i)=>i==2?x-4:x),turn(s<0?PI:0))}
  return M}
// --- the Zocalo --------------------------------------------------------------------------------------------------
// one person of the crowd, seen from behind: k=0 waves one arm, k=1 both. Colours come from the shader
function person(k){const M=new Mesh(),L=(prof,n,m,ao,z=1,up=0)=>{const b=M.m.length;lathe(M,prof,n,m,ao);for(let i=b;i<M.m.length;i++){M.p[i*3+2]*=z;M.n[i*3+2]/=z;const q=V.norm(M.n.slice(i*3,i*3+3));for(let j=0;j<3;j++)M.n[i*3+j]=q[j];M.t[i*2+1]+=up}};
  L([[.115,-.02],[.145,.42]],6,43,[.3,.65]);L([[.15,.37],[.165,.52],[.195,.655],[.12,.75],[.05,.775]],8,44,[.55,1],.66);L([[.05,.75],[.085,.80],[.092,.86]],7,45,[.7,.9],1,2);L([[.098,.835],[.106,.88],[.088,.945],[.045,.985],[.004,.995]],7,46,[.8,1]);
  for(const s of[-1,1]){const up=k===1||s>0;bar(M,up?[[s*.17,.67,0],[s*.235,.80,.01]]:[[s*.17,.68,0],[s*.225,.52,0]],[.052,.045],4,44,.9);bar(M,up?[[s*.235,.79,.01],[s*.225,.92,.015],[s*.215,1.05,.02]]:[[s*.225,.53,0],[s*.215,.40,.03]],[.038,.032,.034],4,45,.95)}return M}
// the same person from far away: flat cut-out
function personFar(){const M=new Mesh(),Q=(x0,x1,y0,y1,z,m,a)=>M.quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],m,a);Q(-.13,.13,0,.42,0,43,.6);Q(-.18,.18,.40,.76,.02,44,1);Q(-.10,.10,.72,.97,.04,46,1);Q(.16,.24,.6,1.02,.02,45,1);return M}
// hand sign, long banner and small flag, carried above the crowd
function placard(){const M=new Mesh();M.box([-.02,.5,0],[.02,1.35,.03],{m:4});M.quad([-.48,1.2,.04],[.48,1.2,.04],[.48,1.78,.04],[-.48,1.78,.04],47,1,[1,1,1],[[0,0],[1,0],[1,1],[0,1]]);return M}
function banner(){const M=new Mesh(),n=8,g=[];for(const x of[-3,3])M.box([x-.03,.4,0],[x+.03,2.5,.05],{m:4});for(let i=0;i<=n;i++){const x=i/n*6-3;g.push([[x,1.35-.08*Math.sin(i/n*PI),.03],[x,2.4-.05*Math.sin(i/n*PI),.03]])}sheet(M,g,48);return M}
// Metropolitan Cathedral
function cathedral(hi){const M=new Mesh(),n=hi?20:8,bell=(x,z)=>{M.box([x-3.4,-1,z-3.4],[x+3.4,15,z+3.4],{m:49,ao:[.55,1],skip:'b'});M.box([x-3.8,15,z-3.8],[x+3.8,15.9,z+3.8],{m:15,ao:[.7,1]});for(const[y,w,h]of[[15.9,2.9,5.2],[21.6,2.3,4]]){M.box([x-w,y,z-w],[x+w,y+h,z+w],{m:49,ao:[.7,1]});for(let k=0;k<4;k++){const r=rotY(k),q=[[-.8,.9],[.8,.9],[.8,h-1],[-.8,h-1]].map(([a,b])=>{const p=r([a,0,w+.04]);return[x+p[0],y+b,z+p[2]]});M.quad(...q,3,1)}M.box([x-w-.4,y+h,z-w-.4],[x+w+.4,y+h+.5,z+w+.4],{m:15,ao:[.8,1]})}
    lathe(M,[[2.3,0],[2.5,1.2],[2.1,2.6],[1.1,3.6],[.5,4],[.5,4.9],[.02,5.3]],n,15,[.7,1],[1,1,1],[x,26.1,z])};
  bell(-13,4);bell(13,4);M.box([-9.6,-1,-26],[9.6,14.5,6.4],{m:49,ao:[.5,1],skip:'b'});M.box([-18,-1,-26],[18,10.5,1],{m:49,ao:[.5,1],skip:'b',tm:15});M.box([-9.9,14.5,5.2],[9.9,15.3,6.7],{m:15});M.box([-3,15.3,5.4],[3,19.5,6.6],{m:49,ao:[.8,1]});M.box([-3.3,19.5,5.2],[3.3,20.1,6.8],{m:15});lathe(M,[[.9,0],[.9,1.6],[.3,2.6],[.05,3.6]],8,15,[.8,1],[1,1,1],[0,20.1,6]);
  for(const x of[-6.2,0,6.2]){const w=x?1.25:1.7,h=x?4.8:6.4;M.box([x-w-.7,-1,6.4],[x+w+.7,h+1.3,7.1],{m:15,ao:[.5,1],skip:'nb'});M.quad([x-w,0,7.15],[x+w,0,7.15],[x+w,h,7.15],[x-w,h,7.15],4,.7);M.box([x-w-.4,h+1.9,6.4],[x+w+.4,h+4.6,6.75],{m:15,ao:[.7,1],skip:'nb'});if(hi)for(const s of[-1,1])for(const y of[0,7.2])M.box([x+s*(w+1.15)-.3,y,6.4],[x+s*(w+1.15)+.3,y+6.2,7.3],{m:15,ao:[.5,1],skip:'n'})}
  lathe(M,[[5.4,0],[5.4,3.4],[5.9,3.5],[5.4,3.9],[5.1,6],[3.9,8.1],[2.1,9.5],[1.1,9.9],[1.1,12],[1.4,12.1],[.6,13.4],[.05,14.6]],n,49,[.7,1],[1,1,1],[0,14.4,-14]);return M}
// long palace front with windows, corner towers and the central balcony with its bell
function palace(hi){const M=new Mesh(),W=46;M.box([-W,-1,-7],[W,11.2,0],{m:50,ao:[.5,1],skip:'b',tm:15});M.quad([-W,-.0,.02],[W,-.0,.02],[W,11.2,.02],[-W,11.2,.02],50,[.7,.7,1,1],[1,1,1],[[0,0],[2*W,0],[2*W,1],[0,1]]);M.box([-W-.3,11.2,-.6],[W+.3,11.8,.5],{m:15});for(let x=-W;x<=W;x+=2.3)M.box([x-.35,11.8,-.3],[x+.35,12.6,.3],{m:15,skip:'b'});
  for(const s of[-1,1]){M.box([s*W-2.6,-1,-3],[s*W+2.6,14.6,1.2],{m:50,ao:[.5,1],skip:'b',tm:15})}M.box([-3.2,-1,0],[3.2,13.2,1],{m:15,ao:[.5,1],skip:'nb'});M.quad([-1.4,0,1.05],[1.4,0,1.05],[1.4,4.6,1.05],[-1.4,4.6,1.05],3,1);M.box([-2,6,1],[2,6.3,2.1],{m:15});M.quad([-.9,6.3,1.06],[.9,6.3,1.06],[.9,9.2,1.06],[-.9,9.2,1.06],3,1);M.box([-1.9,13.2,.1],[1.9,16.2,.9],{m:50,ao:[.8,1]});M.quad([-.7,13.7,.95],[.7,13.7,.95],[.7,15.4,.95],[-.7,15.4,.95],3,1);bloom(M,[0,14.5,1.1],.5,rng(1),false,7);bar(M,[[0,16.2,.5],[0,21,.5]],.08,5,15);return M}
// monumental flag at the centre of the square
function bigflag(){const M=new Mesh(),n=22,g=[];bar(M,[[0,-1,0],[0,24,0],[0,40,0]],[.55,.38,.2],8,15);lathe(M,[[3.4,0],[3.4,.7],[2.6,.8],[2.6,1.5],[1.2,1.6],[1.2,2.4],[.5,2.5]],8,15,[.6,1]);for(let i=0;i<=n;i++){const x=i/n*21;g.push([0,1,2,3,4].map(j=>[x,27.6+j*3,0]))}sheet(M,g,24);return M}
// Monument to the Revolution: the great arch with its copper dome, used as a gate
function gateMonumento(hi){const M=new Mesh(),n=hi?18:8,D=8,p=k=>{const a=PI*(1-k/n);return[Math.cos(a)*8.6,6+Math.sin(a)*8.8]},T=24;
  for(let k=0;k<n;k++){const a=p(k),b=p(k+1);M.quad([a[0],a[1],D],[b[0],b[1],D],[b[0],T,D],[a[0],T,D],49,[.8,.8,1,1]);M.quad([a[0],a[1],0],[b[0],b[1],0],[b[0],b[1],D],[a[0],a[1],D],15,.6);const q=(v,t,z)=>[v[0]*t,6+(v[1]-6)*t,z];M.quad(q(a,1,D+.35),q(b,1,D+.35),q(b,1.09,D+.35),q(a,1.09,D+.35),15,1);M.quad(q(a,1.09,D+.35),q(b,1.09,D+.35),q(b,1.09,D),q(a,1.09,D),15,1)}
  for(const s of[-1,1]){const X=(a,b)=>s>0?[a,b]:[-b,-a];let x=X(8.6,16.4);M.box([x[0],-3,-9],[x[1],T,D],{m:49,ao:[.5,1],skip:'b'});x=X(9.6,15.4);M.box([x[0],14.5,D],[x[1],21.5,D+1.3],{m:49,ao:[.6,1],skip:'n'});x=X(8.6,17);M.box([x[0],-3,-9.5],[x[1],1.4,D+.8],{m:15,ao:[.5,1],skip:'b'});M.box([X(10.6,11.9)[0],15.2,D+1.3],[X(10.6,11.9)[1],20.8,D+2],{m:49,ao:[.6,1],skip:'n'});M.box([X(13,14.3)[0],15.2,D+1.3],[X(13,14.3)[1],20.3,D+2],{m:49,ao:[.6,1],skip:'n'})}
  M.box([-17.2,T,-9.8],[17.2,T+1.6,D+.9],{m:15,ao:[.6,1]});M.box([-15,T+1.6,-8],[15,T+4,D-1],{m:49,ao:[.7,1]});lathe(M,[[13.4,0],[13.4,2.6],[13,2.8],[12.4,6.5],[10.2,10.4],[6.8,13.2],[3,14.6],[2.4,14.7],[2.4,18],[2.8,18.1],[1.2,20],[.1,20.6]],hi?32:12,51,[.7,1],[1,1,1],[0,T+4,-1]);return M}
// --- small things ----------------------------------------------------------------------------------------------
function sun(hi){const M=new Mesh(),z=.13,n=hi?20:8;for(const s of[1,-1]){const P=poly(n,.6);for(let i=0;i<n;i++){const j=(i+1)%n,a=[0,0,s*z*1.7],b=[...P[i],s*z],c=[...P[j],s*z];s>0?M.tri(a,b,c,7,[1,.8,.8]):M.tri(a,c,b,7,[1,.8,.8])}
    for(let k=0;k<8;k++){const a=TAU*(k+.5)/8,d=.17,p=[Math.cos(a-d)*.6,Math.sin(a-d)*.6,0],q=[Math.cos(a+d)*.6,Math.sin(a+d)*.6,0],t=[Math.cos(a)*1.02,Math.sin(a)*1.02,0],m=[Math.cos(a)*.62,Math.sin(a)*.62,s*z];s>0?(M.tri(p,t,m,7,[.8,1,1]),M.tri(m,t,q,7,[1,1,.8])):(M.tri(m,t,p,7,[1,1,.8]),M.tri(q,t,m,7,[.8,1,1]))}}return M}
function skull(hi){const M=new Mesh(),n=hi?16:8;lathe(M,[[.02,-.12],[.42,-.1],[.66,.1],[.74,.4],[.66,.72],[.4,.95],[.02,1.02]].map(([r,y])=>[r,y-.2]),n,23,[.7,1]);M.box([-.3,-.72,.05],[.3,-.2,.56],{m:23,ao:[.7,.9]});for(const s of[-1,1])lathe(M,[[.18,0],[.16,.05],[.02,.09]].map(q=>q),8,3,[1,1],[1,1,1],[0,0,0]);
  const k=27*2;for(let s=0;s<2;s++)for(let i=0;i<27;i++){const o=(M.m.length-k+s*27+i)*3,[x,y,z]=M.p.slice(o,o+3);M.p[o]=(s?1:-1)*.27+x*1.1;M.p[o+1]=.16-z*1.15;M.p[o+2]=.58+y;M.n.splice(o,3,0,0,1)}for(let i=-2;i<=2;i++)M.box([i*.11-.012,-.62,.55],[i*.11+.012,-.3,.575],{m:3});return M}
function bird(){const M=new Mesh();for(const s of[-1,1]){M.tri([0,0,-.5],[s*.95,0,.05],[0,0,.35],15,1,[1,1,1],[[0,0],[1,0],[0,1]]);M.tri([s*.95,0,.05],[s*1.9,0,.45],[s*.75,0,.32],15,1,[1,1,1],[[1,0],[2,0],[1,1]])}return M}
function skirt(){const M=new Mesh(),i=.86,o=1.42;for(let k=0;k<4;k++){const r=rotY(k);M.quad(r([-o,.06,o]),r([o,.06,o]),r([i,.06,i]),r([-i,.06,i]),11,1,[1,1,1],[[0,0],[1,0],[1,1],[0,1]])}return M}
// line drawing of the plane for 1983
function wirePlane(){const M=new Mesh(),E=(a,b,m=30)=>M.edge(a,b,m),X=p=>[-p[0],p[1],p[2]],B=(a,b,m)=>{E(a,b,m);E(X(a),X(b),m)};
  B([0,1.42,1.38],[3.4,1.52,1.3],31);B([3.4,1.52,1.3],[3.6,1.52,.7],31);B([3.6,1.52,.7],[3.4,1.5,.08],31);B([3.4,1.5,.08],[0,1.4,.06],31);for(const x of[.9,1.8,2.7])B([x,1.45,1.36],[x,1.44,.07],31);
  B([.45,-.3,.92],[2.9,-.17,.9],31);B([2.9,-.17,.9],[3.05,-.17,.4],31);B([3.05,-.17,.4],[2.85,-.17,-.2],31);B([2.85,-.17,-.2],[.45,-.3,-.2],31);B([2.3,-.2,.7],[2.3,1.46,1.15],30);B([2.3,-.2,0],[2.3,1.46,.4],30);B([.35,.5,.9],[.5,1.4,1.1],30);
  const r=(z,a,c)=>poly(8,1,.5).map(([x,y])=>[x*a,y*a+c,z]),R=[r(2.35,.55,0),r(1.3,.58,0),r(-.4,.54,.03),r(-1.8,.33,.09),r(-3.2,.06,.15)];R.forEach((q,i)=>{for(let k=0;k<8;k++){E(q[k],q[(k+1)%8]);if(i<4)E(q[k],R[i+1][k])}});
  B([.05,.2,-2.3],[1.15,.2,-2.4],31);B([1.15,.2,-2.4],[1.2,.2,-3.1],31);B([1.2,.2,-3.1],[.05,.2,-3.3],31);E([0,.2,-2.3],[0,1.1,-2.95],24);E([0,1.1,-2.95],[0,1.1,-3.4],24);E([0,1.1,-3.4],[0,.1,-3.45],24);
  B([.98,-1.35,2.3],[.75,-1.38,1.3],30);B([.98,-1.35,2.3],[1.2,-1.38,1.3],30);B([.75,-1.38,1.3],[.75,-1.38,-1.2],30);B([1.2,-1.38,1.3],[1.2,-1.38,-1.2],30);B([.75,-1.38,-1.2],[.98,-1.35,-2],30);B([1.2,-1.38,-1.2],[.98,-1.35,-2],30);B([.98,-1.35,2.3],[.98,-1.8,.9],30);B([.98,-1.8,.9],[.98,-1.35,-2],30);B([.98,-1.36,1],[.34,-.45,.95],30);B([.98,-1.36,-.5],[.34,-.45,-.3],30);
  M.quad([0,0,0],[.01,0,0],[.01,.01,0],[0,.01,0]);return M}

function buildModels(){const D={hi:{},lo:{}};
  for(const k of['hi','lo']){const h=k==='hi',o=D[k];Object.assign(o,{pyr:pyramid(h,0),twin:pyramid(h,1),castillo:pyramid(h,2),atlante:atlante(h),column:column(h),cap:capital(),cactus:cactus(h),candle:candle(h),flame:flame(),ring:ringM(h),wreath:wreath(h),beam:beam(),bridge:bridge(h),papel:papel(h),flag:flag(),
    garden:garden(h),maguey:maguey(h),willow:tree(h),ceiba:tree(h,true),palm:palm(h),trajinera:trajinera(h),fisher:fisher(h),church:church(h),house:house(h),island:island(h),balloon:balloon(h),bluff:bluff(h),
    templo:gateTemplo(h),arcos:gateArcos(h),flores:gateFlores(h),roca:gateRoca(h),sun:sun(h),skull:skull(h),bird:bird(),skirt:skirt(),plane:planeMesh(k)});if(h)Object.assign(o,{cliff:cliff(),spire:spire(),person:person(0),fan:person(1),personFar:personFar(),placard:placard(),banner:banner(),cathedral:cathedral(h),palace:palace(h),bigflag:bigflag(),monumento:gateMonumento(h)})}
  for(const n in D.lo)if(!/flame|papel|flag|bird|skirt|plane|wreath|flores|arcos/.test(n))D.lo[n].autoEdges(n==='templo'?.6:.45);
  D.lo.wire=wirePlane();for(const k in D)for(const n in D[k])D[k][n].build();Object.assign(MODELS,D)}
