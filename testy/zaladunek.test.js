/* podzial paliwa i ladunku na stacje gry; pomiary z gry 2026-12-29 */
const assert = require('assert'), fs = require('fs'), path = require('path');
(0, eval)(fs.readFileSync(path.join(__dirname, '../efb/js/zaladunek.js'), 'utf8'));
const poj = [22244, 5570, 5570], k = 3.0390757, P = 135642.7;
assert.deepStrictEqual(LAD787.paliwo(30000, k, poj).map(Math.round), [0, 4936, 4936]);
const t = LAD787.paliwo(60000, k, poj); assert(t[1] === 5570 && Math.abs((t[0] + t[1] + t[2]) * k - 60000) < 1); assert(LAD787.paliwo(500000, k, poj)[0] === 22244);
/* pusty samolot z paliwem, jaki stal w grze: 23,91% */
let r = LAD787.policz({ pusty: P, zfw: P, paxKg: 0, przod: 0, tyl: 0, pal: [5552 * k, 11139.3 * k] }); assert(Math.abs(r.cg - 23.91) < .1, r.cg);
for (const [pax, pr, ty, pal] of [[28000, 6000, 5000, 58900], [34000, 9000, 8000, 45000], [8000, 0, 2000, 30000], [0, 9000, 9000, 70000], [30000, 0, 0, 90000]]) {
  const z = LAD787.paliwo(pal, k, poj); r = LAD787.policz({ pusty: P, zfw: P + pax + pr + ty, paxKg: pax, przod: pr, tyl: ty, pal: [z[0] * k, (z[1] + z[2]) * k] });
  const s = [3, 4, 5, 6, 7].map(i => r.s[i]); assert(Math.abs(s.reduce((a, b) => a + b) - pax - pr - ty) < 1 && s.every(x => x >= 0)); console.log('CG', r.cg.toFixed(1)); assert(r.cg > 6 && r.cg < 39.5);
}
console.log('zaladunek: wszystko ok');
