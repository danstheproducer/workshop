// Runs a line of code inside the app (test builds only) and prints the answer
const l=await(await fetch('http://127.0.0.1:9222/json')).json(),p=l.find(x=>x.type==='page'),w=new WebSocket(p.webSocketDebuggerUrl);
w.onopen=()=>w.send(JSON.stringify({id:1,method:'Runtime.evaluate',params:{expression:process.argv[2]}}));w.onmessage=e=>{const r=JSON.parse(e.data);if(r.id===1){console.log(r.result.exceptionDetails?.exception?.description||r.result.result?.value);process.exit()}};setTimeout(()=>{console.log('no answer');process.exit()},60000);
