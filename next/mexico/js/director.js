// Decides which two years are on screen, draws each with its own renderer and joins them at the gate.
const VIEWS={};
const DIR={W:0,H:0,q:1,live:175};
function frame(S,eye,fwd,up,fy,W,H,o={}){fwd=V.norm(fwd);const right=V.norm(V.cross(fwd,up)),u=V.cross(right,fwd),view=M4.view(eye,right,u,V.mul(fwd,-1)),proj=M4.persp(fy,W/H,.3,1800),ty=Math.tan(fy/2);return{S,eye,fwd,up:u,right,tan:[ty*W/H,ty],view,proj,VP:M4.mul(proj,view),clip:[0,0,0,1],W,H,T:0,time:0,...o}}
function viewOf(S){if(!S.view){S.view=new VIEWS[S.st.r](S.st);S.view.programs()}S.view.size(DIR.W,DIR.H,DIR.q);return S.view}
function dropView(S){if(S.view){S.view.free();S.view=null}}
// screen rectangle that holds the opening of a gate, or null when it is out of sight
function gateBox(S,VP,W,H){let x0=9,y0=9,x1=-9,y1=-9,n=0;for(const[y,w]of GATES[S.st.gate])for(const e of[-1,1]){const q=M4.tr(VP,[S.exit[0]+e*w,y<=0?-.6:y,S.exit[1]]);if(q[3]<.35){n++;continue}const a=q[0]/q[3],b=q[1]/q[3];x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,b);y1=Math.max(y1,b)}
  if(n)return[0,0,W,H];if(x1<-1||x0>1||y1<-1||y0>1)return null;const X=v=>clamp(v*.5+.5)*W,Y=v=>clamp(v*.5+.5)*H,a=Math.floor(X(x0))-3,b=Math.floor(Y(y0))-3;return[Math.max(0,a),Math.max(0,b),Math.min(W,Math.ceil(X(x1))+3)-Math.max(0,a),Math.min(H,Math.ceil(Y(y1))+3)-Math.max(0,b)]}
const joinBox=(a,b)=>{if(!a)return b;if(!b)return a;const x=Math.min(a[0],b[0]),y=Math.min(a[1],b[1]);return[x,y,Math.max(a[0]+a[2],b[0]+b[2])-x,Math.max(a[1]+a[3],b[1]+b[3])-y]};
// g: {A,B sections, eye (in A), fwd, up, fy, plane, shiftA, scarf, time, dt, speed}
function drawFrame(g){const{W,H}=DIR,A=g.A,B=g.B,mk=(S,eye,sh,o)=>{const st=LOOK[S.st.y].step||0,T=st?Math.floor(g.time*st)/st:g.time,p=st&&g.planeStep?g.planeStep(st,S):g.plane,M=p&&new Float32Array(p.M);if(M){M[12]+=sh[0];M[14]+=sh[1]}return frame(S,eye,g.fwd,g.up,g.fy,W,H,{T,time:g.time,dt:g.dt,speed:g.speed||0,plane:p&&{...p,M,pos:p.pos&&[p.pos[0]+sh[0],p.pos[1],p.pos[2]+sh[1]]},scarf:g.scarf,fxShift:sh,step2:!!st,low:g.low||0,flash:g.flash,...o})};
  const fa=mk(A,g.eye,g.shiftA||[0,0],{fresh:g.fresh}),dist=g.eye[2]-A.exit[1],box=gateBox(A,fa.VP,W,H);let fb=null,vb=null,k=0;const va=viewOf(A);
  if(box&&B&&dist<DIR.live){vb=viewOf(B);k=smooth(DIR.live,DIR.live-22,dist);const eb=[g.eye[0]-A.exit[0],g.eye[1],g.eye[2]-A.exit[1]],sh=g.shiftA||[0,0];fb=mk(B,eb,[sh[0]-A.exit[0],sh[1]-A.exit[1]],{clip:[0,0,-1,0],portal:1,sc:box,fresh:g.fresh});if(vb.due(g.dt)||g.fresh||!vb.shown){vb.render(fb);vb.shown=1}}
  const old=va.box;if(va.due(g.dt)||g.fresh||!va.shown){va.render(fa);va.box=box;va.shown=1}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(false);const bx=joinBox(joinBox(va.box,old),box);
  if(bx){gl.enable(gl.SCISSOR_TEST);gl.scissor(...bx);if(vb)vb.show(fb);if(k<1){const L=LOOK[(B||A).st.y].fill;gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);fillRect(L,vb?1-k:1,bx,fa)}gl.disable(gl.SCISSOR_TEST)}
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);va.show(fa);gl.disable(gl.BLEND);DIR.info={dist,box,live:!!vb,k}}
// stand-in for a year that is still far away: its horizon and sky colours
function fillRect(L,a,b,f){const P=prog('fillr',FSV,G_HEAD+`in vec2 vUV;uniform vec3 uA,uB;uniform vec2 uY;uniform float uK;out vec4 o;void main(){o=vec4(mix(uA,uB,smoothstep(uY.x,uY.y,vUV.y)),uK);}`),H=f.H;P.use().set({uA:L[0],uB:L[1],uY:[b[1]/H,(b[1]+b[3])/H],uK:a});tri()}
