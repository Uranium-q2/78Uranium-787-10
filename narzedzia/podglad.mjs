// podglad ekranu w dzialajacej grze: node podglad.mjs <id strony> <plik z wyrazeniem JS>
import fs from 'fs';
const [,,id,plik]=process.argv, ws=new WebSocket(`ws://127.0.0.1:19999/devtools/page/${id}`);
const t=setTimeout(()=>{console.log('brak odpowiedzi');process.exit(1)},15000);
ws.onerror=e=>{console.log('blad',e.message||e.type);process.exit(1)};
ws.onopen=()=>ws.send(JSON.stringify({id:1,method:'Runtime.evaluate',params:{expression:fs.readFileSync(plik,'utf8'),returnByValue:true}}));
ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id!==1)return;const r=d.result&&d.result.result;console.log(r&&r.value!==undefined?(typeof r.value==='string'?r.value:JSON.stringify(r.value,null,1)):JSON.stringify(d).slice(0,3000));clearTimeout(t);process.exit(0)};
