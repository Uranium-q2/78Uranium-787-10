const a = require('assert'), { WYJ787 } = require('../efb/js/wyjscie.js');
const E = 'L:1:EXIT_AIRCRAFT', T = 'CAMERA VIEW TYPE AND INDEX:0', I = 'CAMERA VIEW TYPE AND INDEX:1';
function gra(x) { const s = Object.assign({ [E]: 1, 'CAMERA STATE': 2, [T]: 1, [I]: 1, 'CAMERA VIEW TYPE AND INDEX MAX:2': 9 }, x); s.wynik = WYJ787.krok(n => s[n] || 0, (n, w) => { s[n] = w; }); return s; }
let s = gra({}); a(s.wynik); a.deepStrictEqual([s[E], s[T], s[I], s['L:MOD787_KAM_T'], s['L:MOD787_KAM_I']], [0, 2, 8, 1, 1]);
a(!gra({ [E]: 0 }).wynik);
s = gra({ [T]: 2, [I]: 8 }); a(!s.wynik); a.strictEqual(s[E], 1);
a(!gra({ 'CAMERA STATE': 3 }).wynik);
console.log('wyjscie: wszystko ok');
