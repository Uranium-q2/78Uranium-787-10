/* Ogien i dym lewego i prawego silnika maja byc lustrzanym odbiciem, z tymi samymi klatkami i warunkami. node testy/ogien.test.js */
const assert = require('assert');
import('../gra/ogien.mjs').then(({ ogienCzesci, ogienXml }) => { const C = ogienCzesci(), x = ogienXml(), M = new Map(C.map(c => [c.name, c])); let n = 0;
  for (const c of C.filter(q => /_L_/.test(q.name))) { const r = M.get(c.name.replace('_L_', '_R_')); assert(r && r.mat === c.mat && r.P.length === c.P.length, c.name); assert.strictEqual(JSON.stringify(r.U), JSON.stringify(c.U), c.name);
    const k = q => q.map(z => Math.round(z * 1000) + 0).join(), R = new Set(r.P.map(k)); for (const [a, b, d] of c.P) { n++; assert(R.has(k([-a, b, d])), c.name + ' ' + [a, b, d]); } }
  const l = [...x.matchAll(/<Component ID="(T787_\w+_L_\w+)"[\s\S]*?<Code>(.*?)<\/Code>/g)], p = [...x.matchAll(/<Component ID="(T787_\w+_R_\w+)"[\s\S]*?<Code>(.*?)<\/Code>/g)]; assert(l.length === 32 && p.length === 32);
  l.forEach((q, i) => { assert.strictEqual(q[1].replace('_L_', '_R_'), p[i][1]); assert.strictEqual(q[2].replace('ENG ON FIRE:1', 'ENG ON FIRE:2').replace('ZGASZONY_1', 'ZGASZONY_2'), p[i][2]); });
  console.log('ogien: lewy i prawy jednakowe, punktow ' + n); }).catch(e => { console.error(e.message); process.exit(1); });
