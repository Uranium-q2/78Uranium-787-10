require('../efb/js/dane-startu.js'); require('../efb/js/osiagi.js');
const O=OSIAGI, LB=O.LB; let zle=0;
const ok=(n,a,b,tol)=>{const d=Math.abs(a-b)<=tol; if(!d)zle++; console.log(d?'ok ':'ZLE',n,Math.round(a),'oczek.',b,'+-',tol)};
const S=(klb,x={})=>O.start(Object.assign({masa:klb*1000/LB,pas:16000,elew:0,qnh:1013.25,oat:15,kurs:0,wKier:0,wSila:0,mokro:false,klapy:20},x));
// punkty odczytane okiem z wykresow, niezaleznie od sledzenia
ok('ISA 0ft 520klb',S(520).wymagana,7900,150);
ok('ISA 0ft 440klb',S(440).wymagana,5890,150);
ok('ISA 8000ft 420klb',S(420,{elew:8000,oat:-0.84}).wymagana,8000,200);
ok('ISA+15 0ft 500klb',S(500,{oat:30}).wymagana,7700,200);
ok('ISA+25 0ft 500klb',S(500,{oat:40}).wymagana,9000,200);
ok('ISA+34 0ft 500klb',S(500,{oat:49}).wymagana,12600,300);
const L=(klb,k,m,e=0)=>O.ladowanie({masa:klb*1000/LB,pas:12000,elew:e,qnh:1013.25,oat:O.isa(e),kurs:0,wKier:0,wSila:0,klapy:k,mokro:m}).wymagana;
ok('lad F30 mokro 445 0ft',L(445,30,true),7030,80); ok('lad F30 mokro 445 10000ft',L(445,30,true,10000),8970,100);
ok('lad F25 sucho 300 0ft',L(300,25,false),4650,80); ok('lad F25 mokro 445 8000ft',L(445,25,true,8000),8830,120);
// monotonicznosc
let mono=0; for(let e=0;e<=9000;e+=1500)for(let t=-10;t<=O.isa(e)+33;t+=4)for(let w=330;w<430;w+=10){const a=S(w,{elew:e,oat:t}),b=S(w+10,{elew:e,oat:t}),c=S(w,{elew:e,oat:t+1});if(b.wymagana<a.wymagana-1||c.wymagana<a.wymagana-1)mono++;}
ok('odwrocone wyniki',mono,0,0);
const h=S(500,{wKier:0,wSila:20}).wymagana,t=S(500,{wKier:180,wSila:10}).wymagana,z=S(500).wymagana; ok('wiatr dziala we wlasciwa strone',h<z&&t>z?1:0,1,0);
const m=O.metar('CYUL 281600Z 04012G22KT 15SM -RA OVC090 01/M02 A3026 RMK AC8'); console.log(JSON.stringify(m)); ok('qnh',m.qnh,1025,1);ok('oat',O.metar('X 28010KT M05/M07 Q1002 ').oat,-5,0);
console.log(JSON.stringify(S(500,{pas:12000}))); console.log(JSON.stringify(S(560,{pas:7000})));
console.log(zle?'BLEDY '+zle:'wszystko ok'); process.exit(zle?1:0);
