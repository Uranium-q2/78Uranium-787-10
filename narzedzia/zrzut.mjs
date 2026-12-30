// zrzut ekranu z gry: node zrzut.mjs <id> <plik.png>
import fs from 'fs'; const [,,id,cel]=process.argv, ws=new WebSocket(`ws://127.0.0.1:19999/devtools/page/${id}`);
setTimeout(()=>{console.log('brak zrzutu');process.exit(1)},8000);
ws.onopen=()=>ws.send(JSON.stringify({id:1,method:'Page.captureScreenshot',params:{format:'png'}}));
ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id!==1)return;if(d.result&&d.result.data){fs.writeFileSync(cel,Buffer.from(d.result.data,'base64'));console.log('ok')}else console.log(m.data.slice(0,400));process.exit(0)};
