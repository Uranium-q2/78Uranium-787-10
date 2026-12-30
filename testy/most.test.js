const fs=require('fs'),a=require('assert'),p=__dirname+'/../';(0,eval)(fs.readFileSync(p+'gra/karty.js','utf8'));(0,eval)(fs.readFileSync(p+'gra/most.js','utf8'));const M=globalThis.MOST787;
const k=[[52,21],[52,15],[51,8],[50,0],[49,-10]].map(x=>({lat:x[0],lon:x[1]}));
a.equal(M.postep(k,52.02,18,-1),0);a.equal(M.postep(k,50.6,4,0),2);a.equal(M.postep(k,49.5,-6,-1),3);a.equal(M.postep(k,20,50,1),1);a.equal(M.postep(k,52,20,2),2);
a.ok(Math.abs(M.mile(0,0,0,1)-60)<.2);
function lot(f){const r=M.rejestr(),c={};let t=0;f.forEach(([z,gs,ham,n])=>{for(let i=0;i<n;i++){t++;const x=r({ziemia:z,gs,ham},c);if(x)c[x]=t}});return c}
let c=lot([[1,0,1,5],[1,15,0,20],[1,160,0,10],[0,170,0,50],[1,130,0,10],[1,10,0,10],[1,0,0,5],[1,0,1,5]]);a.deepEqual(Object.keys(c),['off','up','dn','on']);
a.deepEqual(lot([[0,250,0,20]]),{});            // start w powietrzu nic nie zapisuje
a.deepEqual(Object.keys(lot([[1,10,0,5],[1,150,0,5],[0,150,0,2],[1,150,0,5]])),['off']); // podskok
a.equal(M.dane(),null);console.log('most: wszystko ok');
