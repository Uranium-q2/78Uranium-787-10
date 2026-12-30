/* code w gsx.cfg = numer INTERACTIVE POINT + 1 (0 L1, 2 L2, 3 R2, 6 L4, 7 R4, 8 FWD, 9 AFT) */
const a = require('assert'), t = require('fs').readFileSync(__dirname + '/../gra/gsx/gsx.cfg', 'utf8'), k = {};
t.split(/\r?\n(?=\[)/).forEach(s => { const m = /^\[(\w+)\][\s\S]*?code = (\d+)/.exec(s); if (m) k[m[1]] = +m[2] - 1; });
a.deepStrictEqual(k, { exit1: 0, exit2: 2, exit4: 6, service1: 3, service2: 7, cargo1: 8, cargo2: 9 }); console.log('profil gsx: ok');
