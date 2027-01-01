// Start-up, the frame loop and keeping the picture as sharp as the device can afford.
let last=0,avg=16,Q1=1;const Q0=new URLSearchParams(location.search);
function resize(){const w=innerWidth,h=innerHeight,coarse=matchMedia('(pointer:coarse)').matches,d=devicePixelRatio||1,s=Math.min(d<1.5?1.5:d,Math.sqrt((coarse?1.45e6:3.6e6)*(DIR.cut||1)/(w*h))),c=$('#c');DIR.W=c.width=Math.round(w*s);DIR.H=c.height=Math.round(h*s);G.fresh=true;for(const S of G.secs.values())if(S.view)S.view.shown=0}
function attract(){resetFlight(10,true);G.s=30;UI.year(STAGES[10],false);SND.year(2026,.3);UI.title();last=0}
const wait=ms=>new Promise(r=>setTimeout(r,ms)),progress=p=>$('#bar').style.setProperty('--p',p);
async function compile(){const all=new Set();for(const st of STAGES)new VIEWS[st.r](st).programs().forEach(p=>all.add(p));const b=new Bloom(8,8,2,'rgba8');begin(target(8,8),false);b.run(RES.white,1,1);b.free();for(const p of all)p.start();const L=[...all],t0=performance.now();let done=0;
  while(done<L.length){done=0;for(const p of L)if(p.ready)done++;progress(.35+.40*done/L.length);if(performance.now()-t0>25000)break;await wait(30)}for(const p of L){p.use()}}
// draw every year once, very small, so that nothing has to be prepared in mid-flight
async function warm(){const T=target(48,80,{}),t0=performance.now();for(let i=0;i<STAGES.length;i++){const S=new Section(i,7).upload(),v=S.view=new VIEWS[S.st.r](S.st);v.programs();v.look={...v.look,px:48};v.size(48,80,1);fxUpload([{x:0,y:4,z:-20,r:1,k:1,a:0,q:.5,o:.5}]);const P=planeMatrix(S.pos(40,0,5),0,0,0,0),f=frame(S,S.pos(28,0,8),[0,-.1,-1],[0,1,0],1.2,48,80,{T:1,time:1,dt:.016,speed:0,plane:{M:P.M,ctl:[0,0,0,0],spin:0,pos:S.pos(40,0,5)},fxShift:[0,0],low:0,flash:[0,0,0],fresh:true,scarf:null});
    v.render(f);T.bind();gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);v.show(f);gl.disable(gl.BLEND);dropView(S);S.free();progress(.75+.25*(i+1)/STAGES.length);if(performance.now()-t0>9000)break;await wait(0)}gl.finish();T.free()}
function loop(now){requestAnimationFrame(loop);if(G.mode==='boot')return;if(!last){last=now;return}const raw=now-last;let dt=raw/1000;last=now;if(dt<=0)return;dt=Math.min(dt,.05);if(G.mode==='pause'||G.mode==='over')return;
  // the picture changes size before it is drawn, never after: a new size wipes the canvas, and that showed as a black flash
  tune(raw);
  // two short steps rather than a long one keep the handling steady when frames are slow
  if(dt>.024){step(dt/2);step(dt/2)}else step(dt);render(dt)}
// Keeps the flight smooth on any phone: when pictures come too slowly the modern years are drawn a little coarser, at once and by as
// much as needed. If that does not help, the phone itself is holding the page back (battery saving), and the sharp picture returns.
let pace=0,ring=[],rest=0,was0=null,flat=0;function tune(raw){if(raw>1500)return;avg=avg*.9+raw*.1;if(rest>0){rest--;return}ring.push(raw);if(ring.length<(avg>110?5:13))return;const m=ring.sort((a,b)=>a-b)[ring.length>>1];ring=[];const y=sec(G.k).st.y,lit=y>2000&&y<2050;
  const set=(q,cut)=>{DIR.q=q;if(cut!==(DIR.cut||1)){DIR.cut=cut;resize()}rest=5;if(!Q0.has('cut'))store.set('q',[+q.toFixed(3),+cut.toFixed(3)])};
  if(!lit){const near=DIR.info&&DIR.info.live;if(!near){if(!pace&&m>27&&m<37&&DIR.q<Q1)set(Q1,1);pace=pace?Math.min(pace,m):m;if(m>45&&(DIR.cut||1)>.36)set(DIR.q,Math.max(.35,(DIR.cut||1)*clamp(34/m,.5,.9)))}return}
  const want=Math.max(21.5,Math.min(pace||16.7,34)*1.22);if(m<=want){was0=null;return}
  if(was0&&m>was0.m*.94&&++flat>=2){pace=m;const w=was0;was0=null;flat=0;if(m<37)set(w.q,w.cut);return}if(!was0||m<=was0.m*.94)flat=0;
  was0={m,q:was0?was0.q:DIR.q,cut:was0?was0.cut:DIR.cut||1};let k=clamp(Math.sqrt(want*.9/m),.5,.93),q=DIR.q*k,cut=DIR.cut||1;if(q<.34){cut=Math.max(.35,cut*clamp(q/.34,.6,1));q=.34}if(q!==DIR.q||cut!==(DIR.cut||1))set(q,cut)}
async function boot(){if(Q0.has('cut'))DIR.cut=+Q0.get('cut');UI.init();const c=$('#c');if(!glInit(c)){document.body.classList.add('nogl');$('#load p').textContent=TXT[document.documentElement.lang]?.nogl||TXT.en.nogl;return}
  c.addEventListener('webglcontextlost',e=>{e.preventDefault();G.mode='boot';setTimeout(()=>location.reload(),400)});resize();addEventListener('resize',()=>{clearTimeout(resize.t);resize.t=setTimeout(resize,120)});
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)DIR.calm=true;if(matchMedia('(pointer:coarse)').matches)DIR.q=Q1=.8;{const v=store.get('q',null);if(v&&!Q0.has('cut')){DIR.q=v[0];if(v[1]<1){DIR.cut=v[1];resize()}}}progress(.05);
  const fonts=Promise.race([Promise.all(['400 40px "Alfa Slab One"','400 40px "Archivo Black"','400 40px "Monoton"'].map(f=>document.fonts.load(f,'MÉXICO').catch(()=>0))),wait(3500)]);
  await loadRes('img/',p=>progress(.05+.25*p));await fonts;buildModels();progress(.34);await wait(0);await compile();await warm();attract();
  // the first picture is drawn before the curtain goes up, so that the menu never opens on black
  try{step(.016);render(.016);gl.finish()}catch(e){console.error(e)}last=0;document.body.classList.add('ready');requestAnimationFrame(loop);
  if(Q0.has('y')){const i=STAGES.findIndex(s=>s.y===+Q0.get('y'));SND.quiet=true;UI.play(i+NST*(+Q0.get('c')||0),Q0.has('auto'));G.demo=false;G.follow=Q0.has('z');if(Q0.has('s')){G.s=+Q0.get('s');const g=guide(sec(G.k),G.s);G.x=G.tx=g[0];G.y=G.ty=g[1];G.fresh=true}}}
boot().catch(e=>{console.error(e);document.body.classList.add('nogl');$('#load p').textContent=String(e.message||e).slice(0,300)});
