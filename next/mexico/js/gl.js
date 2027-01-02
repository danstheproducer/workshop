// Thin WebGL2 layer: programs, render targets, meshes.
let gl,HDR=null;
const GLX={};
function glInit(canvas){
  gl=canvas.getContext('webgl2',{antialias:false,alpha:false,depth:false,stencil:false,powerPreference:'high-performance',desynchronized:false});
  if(!gl)return false;
  GLX.par=gl.getExtension('KHR_parallel_shader_compile');GLX.aniso=gl.getExtension('EXT_texture_filter_anisotropic');
  // Apple chips take the flat values of a triangle from its first corner; saying so spares the browser a conversion on every draw
  const pv=gl.getExtension('WEBGL_provoking_vertex');if(pv)pv.provokingVertexWEBGL(pv.FIRST_VERTEX_CONVENTION_WEBGL);
  gl.getExtension('EXT_color_buffer_float');gl.getExtension('EXT_color_buffer_half_float');gl.getExtension('OES_texture_float_linear');
  // Is a half-float target really usable here?
  const t=gl.createTexture(),f=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,4,4,0,gl.RGBA,gl.HALF_FLOAT,null);
  gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
  HDR=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(f);gl.deleteTexture(t);
  while(gl.getError());
  // corners of the full-screen triangle and of a square, as plain data: some older drivers do not number the corners themselves
  const corner=v=>{const b=gl.createBuffer(),a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindVertexArray(null);return{a,b}};GLX.tri=corner([-1,-1,3,-1,-1,3]);GLX.quad=corner([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]);return true;
}
class Prog{
  constructor(name,vs,fs){this.name=name;this.src=[vs,fs];this.p=null;this.ok=false}
  start(){ // compile without waiting for the result
    if(this.p)return;const p=this.p=gl.createProgram();this.sh=[gl.VERTEX_SHADER,gl.FRAGMENT_SHADER].map((t,i)=>{const s=gl.createShader(t);gl.shaderSource(s,'#version 300 es\n'+this.src[i]);gl.compileShader(s);gl.attachShader(p,s);return s});
    gl.linkProgram(p)}
  get ready(){return this.ok||(this.p&&(!GLX.par||gl.getProgramParameter(this.p,GLX.par.COMPLETION_STATUS_KHR)))}
  use(){
    if(!this.ok){this.start();
      if(!gl.getProgramParameter(this.p,gl.LINK_STATUS)){const l=this.sh.map(s=>gl.getShaderInfoLog(s)).join('\n')+gl.getProgramInfoLog(this.p);
        const m=/ERROR: \d+:(\d+)/.exec(l),src=this.src[gl.getShaderParameter(this.sh[0],gl.COMPILE_STATUS)?1:0].split('\n');
        throw new Error('shader '+this.name+': '+l.slice(0,900)+(m?'\n>> '+src.slice(+m[1]-3,+m[1]).join('\n>> '):''))}
      this.u={};let unit=0;const n=gl.getProgramParameter(this.p,gl.ACTIVE_UNIFORMS);gl.useProgram(this.p);
      for(let i=0;i<n;i++){const a=gl.getActiveUniform(this.p,i),nm=a.name.replace('[0]',''),l=gl.getUniformLocation(this.p,a.name),u=this.u[nm]={l,t:a.type,n:a.size};
        if(a.type===gl.SAMPLER_2D||a.type===gl.SAMPLER_2D_SHADOW){u.unit=unit++;gl.uniform1i(l,u.unit)}}
      this.ok=true;this.sh.forEach(s=>gl.deleteShader(s))}
    gl.useProgram(this.p);return this}
  set(o){const G=gl;for(const k in o){const u=this.u[k],v=o[k];if(!u||v==null)continue;
      switch(u.t){case G.FLOAT:u.n>1?G.uniform1fv(u.l,v):G.uniform1f(u.l,v);break;case G.FLOAT_VEC2:G.uniform2fv(u.l,v);break;case G.FLOAT_VEC3:G.uniform3fv(u.l,v);break;
        case G.FLOAT_VEC4:G.uniform4fv(u.l,v);break;case G.INT:case G.BOOL:G.uniform1i(u.l,v);break;case G.FLOAT_MAT4:G.uniformMatrix4fv(u.l,false,v);break;
        case G.SAMPLER_2D:case G.SAMPLER_2D_SHADOW:G.activeTexture(G.TEXTURE0+u.unit);G.bindTexture(G.TEXTURE_2D,v);break}}return this}
}
function tex(w,h,o={}){const t=gl.createTexture(),G=gl;G.bindTexture(G.TEXTURE_2D,t);
  const f=o.f||'rgba8',T={rgba8:[G.RGBA8,G.RGBA,G.UNSIGNED_BYTE],rgba16f:[G.RGBA16F,G.RGBA,G.HALF_FLOAT],depth:[G.DEPTH_COMPONENT24,G.DEPTH_COMPONENT,G.UNSIGNED_INT],depth16:[G.DEPTH_COMPONENT16,G.DEPTH_COMPONENT,G.UNSIGNED_SHORT],r8:[G.R8,G.RED,G.UNSIGNED_BYTE]}[f];
  if(o.src)G.texImage2D(G.TEXTURE_2D,0,T[0],T[1],T[2],o.src);else G.texImage2D(G.TEXTURE_2D,0,T[0],w,h,0,T[1],T[2],o.data||null);
  const near=o.near||f[0]==='d',wr=o.wrap||G.CLAMP_TO_EDGE;
  G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MIN_FILTER,o.mip?(near?G.NEAREST_MIPMAP_NEAREST:G.LINEAR_MIPMAP_LINEAR):near?G.NEAREST:G.LINEAR);G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MAG_FILTER,near?G.NEAREST:G.LINEAR);
  G.texParameteri(G.TEXTURE_2D,G.TEXTURE_WRAP_S,wr);G.texParameteri(G.TEXTURE_2D,G.TEXTURE_WRAP_T,o.wrapT||wr);
  if(o.mip&&GLX.aniso&&!near)G.texParameterf(G.TEXTURE_2D,GLX.aniso.TEXTURE_MAX_ANISOTROPY_EXT,o.aniso||4);
  if(o.cmp){G.texParameteri(G.TEXTURE_2D,G.TEXTURE_COMPARE_MODE,G.COMPARE_REF_TO_TEXTURE);G.texParameteri(G.TEXTURE_2D,G.TEXTURE_COMPARE_FUNC,G.LEQUAL);G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MIN_FILTER,G.LINEAR);G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MAG_FILTER,G.LINEAR)}
  return t}
// A render target with colour, optional second colour (ids for outlines) and optional readable depth.
function target(w,h,o={}){const G=gl,t={w,h,fb:G.createFramebuffer(),c:null,g:null,d:null};
  G.bindFramebuffer(G.FRAMEBUFFER,t.fb);
  if(!o.noColor){t.c=o.tex||tex(w,h,o);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,t.c,0)}
  if(o.ids){t.g=tex(w,h,{near:true});G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT1,G.TEXTURE_2D,t.g,0);G.drawBuffers([G.COLOR_ATTACHMENT0,G.COLOR_ATTACHMENT1])}
  if(o.depth){t.d=tex(w,h,{f:o.cmp?'depth':'depth',cmp:o.cmp});G.framebufferTexture2D(G.FRAMEBUFFER,G.DEPTH_ATTACHMENT,G.TEXTURE_2D,t.d,0)}
  const s=G.checkFramebufferStatus(G.FRAMEBUFFER);if(s!==G.FRAMEBUFFER_COMPLETE)console.warn('target',w,h,JSON.stringify(o),s.toString(16));
  G.bindFramebuffer(G.FRAMEBUFFER,null);t.bind=()=>{G.bindFramebuffer(G.FRAMEBUFFER,t.fb);G.viewport(0,0,w,h)};
  t.free=()=>{G.deleteFramebuffer(t.fb);[t.c,t.g,t.d].forEach(x=>x&&G.deleteTexture(x))};return t}
const tri=()=>{gl.bindVertexArray(GLX.tri.a);gl.drawArrays(gl.TRIANGLES,0,3)};
const FSV=`precision highp float;layout(location=0)in vec2 p;out vec2 vUV;void main(){vUV=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;

// Mesh builder. Vertex: position 3f, normal 3f, uv 2f, colour+shade 4ub, material 1f  (40 bytes)
class Mesh{
  constructor(){this.p=[];this.n=[];this.t=[];this.c=[];this.m=[];this.i=[];this.e=[]}
  v(p,n,t,c,ao,m){this.p.push(...p);this.n.push(...n);this.t.push(...t);this.c.push(c[0]*255,c[1]*255,c[2]*255,clamp(ao)*255);this.m.push(m);return this.m.length-1}
  // corners go anticlockwise seen from outside; ao is one value or four
  quad(a,b,c,d,m=0,ao=1,col=[1,1,1],uv){const n=V.norm(V.cross(V.sub(b,a),V.sub(d,a))),A=Array.isArray(ao)?ao:[ao,ao,ao,ao];
    if(!uv){const u=V.len(V.sub(b,a)),w=V.len(V.sub(d,a));uv=[[0,0],[u,0],[u,w],[0,w]]}
    const k=[a,b,c,d].map((p,i)=>this.v(p,n,uv[i],col,A[i],m));this.i.push(k[0],k[1],k[2],k[0],k[2],k[3]);return this}
  tri(a,b,c,m=0,ao=1,col=[1,1,1],uv=[[0,0],[1,0],[.5,1]]){const n=V.norm(V.cross(V.sub(b,a),V.sub(c,a))),A=Array.isArray(ao)?ao:[ao,ao,ao];
    const k=[a,b,c].map((p,i)=>this.v(p,n,uv[i],col,A[i],m));this.i.push(...k);return this}
  // box from min to max; o: m material, ao [bottom,top], skip faces 'tbnsew', col, top material
  box(a,b,o={}){const[x0,y0,z0]=a,[x1,y1,z1]=b,m=o.m||0,A=o.ao||[1,1],s=o.skip||'',c=o.col,q=[A[0],A[0],A[1],A[1]];
    if(!s.includes('s'))this.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],m,q,c);if(!s.includes('n'))this.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],m,q,c);
    if(!s.includes('e'))this.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],m,q,c);if(!s.includes('w'))this.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],m,q,c);
    if(!s.includes('t'))this.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],o.tm??m,A[1],c);if(!s.includes('b'))this.quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],m,A[0]*.6,c);return this}
  // truncated pyramid ring between two half-sizes
  frus(y0,h0,y1,h1,m=0,ao=[1,1],col){const a=(h,y)=>[[-h[0],y,h[1]],[h[0],y,h[1]],[h[0],y,-h[1]],[-h[0],y,-h[1]]],A=a(h0,y0),B=a(h1,y1);
    for(let k=0;k<4;k++){const j=(k+1)%4;this.quad(A[k],A[j],B[j],B[k],m,[ao[0],ao[0],ao[1],ao[1]],col)}return this}
  ring(y,h0,h1,m=0,ao=[1,1],col){return this.frus(y,h0,y,h1,m,ao,col)}
  add(o,f=p=>p,fn=n=>n){const b=this.m.length;for(let k=0;k<o.m.length;k++){this.p.push(...f(o.p.slice(k*3,k*3+3)));this.n.push(...fn(o.n.slice(k*3,k*3+3)))}
    this.t.push(...o.t);this.c.push(...o.c);this.m.push(...o.m);this.i.push(...o.i.map(k=>k+b));this.e.push(...o.e.map(q=>[f(q[0]),f(q[1]),q[2]]));return this}
  edge(a,b,m=0){this.e.push([a,b,m]);return this}
  // feature edges for the 1983 vector look
  autoEdges(minAngle=.5){const key=i=>[0,1,2].map(k=>Math.round(this.p[i*3+k]*100)).join(),E=new Map();
    for(let k=0;k<this.i.length;k+=3)for(let j=0;j<3;j++){const a=this.i[k+j],b=this.i[k+(j+1)%3],ka=key(a),kb=key(b);if(ka===kb)continue;const id=ka<kb?ka+'|'+kb:kb+'|'+ka;
      (E.get(id)||E.set(id,{a,b,n:[]}).get(id)).n.push(this.i[k])}
    for(const{a,b,n}of E.values()){const N=n.map(i=>this.n.slice(i*3,i*3+3));if(n.length<2||V.dot(N[0],N[1])<Math.cos(minAngle))this.e.push([this.p.slice(a*3,a*3+3),this.p.slice(b*3,b*3+3),this.m[a]])}return this}
  build(){const n=this.m.length,b=new ArrayBuffer(n*40),f=new Float32Array(b),u=new Uint8Array(b);
    for(let k=0;k<n;k++){f.set(this.p.slice(k*3,k*3+3),k*10);f.set(this.n.slice(k*3,k*3+3),k*10+3);f.set(this.t.slice(k*2,k*2+2),k*10+6);u.set(this.c.slice(k*4,k*4+4),k*40+32);f[k*10+9]=this.m[k]}
    this.vb=gl.createBuffer();gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,this.vb);gl.bufferData(gl.ARRAY_BUFFER,b,gl.STATIC_DRAW);
    this.ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(this.i),gl.STATIC_DRAW);this.count=this.i.length;
    if(this.e.length){const L=[],I=[];this.e.forEach(([a,c,m],k)=>{for(const[s,t]of[[-1,0],[1,0],[1,1],[-1,1]])L.push(...a,...c,s,t,m);I.push(k*4,k*4+1,k*4+2,k*4,k*4+2,k*4+3)});
      this.lb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.lb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(L),gl.STATIC_DRAW);
      this.li=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.li);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);this.lcount=I.length}
    if(n>65535)console.warn('mesh too big');
    this.p=this.n=this.t=this.c=this.m=this.i=this.e=null;return this}
  // instance layouts: list of [location,size]
  vao(inst,stride,layout,lines){const G=gl,a=G.createVertexArray();G.bindVertexArray(a);G.bindBuffer(G.ARRAY_BUFFER,lines?this.lb:this.vb);
    const A=(l,s,o,st,ty=G.FLOAT,nz=false)=>{G.enableVertexAttribArray(l);G.vertexAttribPointer(l,s,ty,nz,st,o)};
    if(lines){A(0,3,0,36);A(1,3,12,36);A(2,2,24,36);A(4,1,32,36)}else{A(0,3,0,40);A(1,3,12,40);A(2,2,24,40);A(3,4,32,40,G.UNSIGNED_BYTE,true);A(4,1,36,40)}
    if(inst){G.bindBuffer(G.ARRAY_BUFFER,inst);let o=0;for(const[l,s]of layout){A(l,s,o,stride);G.vertexAttribDivisor(l,1);o+=s*4}}
    G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,lines?this.li:this.ib);G.bindVertexArray(null);return a}
}
function draw(vao,count,n){gl.bindVertexArray(vao);n==null?gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0):n&&gl.drawElementsInstanced(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0,n)}
