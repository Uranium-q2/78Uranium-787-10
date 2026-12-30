require('../efb/js/przepustnica.js'); const P=PRZEP,c=P.puste(); let z=0; const ok=(n,b)=>{if(!b)z++;console.log(b?'ok ':'ZLE',n)};
for(const k of [1,-1]){ c.pkt={max:k,luz:-.5*k,rluz:-.6*k,rmax:-k}; const f=x=>P.licz(c,x*k);
 ok('max',f(1)===100);ok('idle',f(-.5)===0);ok('drganie idle',f(-.48)===0&&f(-.52)===0);ok('rewers jalowy',f(-.6)===-1);ok('rewers pelny',f(-1)===-100);
 let o=-101,m=true;for(let x=-1;x<=1;x+=.01){const v=f(x);if(v<o-1e-9)m=false;o=v}ok('rosnie po kolei',m); }
c.rew=false;ok('bez rewersu',P.licz(c,1)===0);c.rew=true;c.pkt={max:1,luz:.9,rluz:null,rmax:-1};ok('wykrywa zla kalibracje',P.blad(c)==='blisko');process.exit(z?1:0);
