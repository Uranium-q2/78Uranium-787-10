/* Logika gra/systemy.js na atrapie gry: pozar, tlen, drukarka, klips. node testy/systemy.test.js */
const fs = require('fs'), path = require('path'), assert = require('assert');
const V = { 'ELECTRICAL MAIN BUS VOLTAGE': 28, 'MASTER WARNING ACTIVE': 1 }, D = {}, msg = []; let now = 1e12, puls; Date.now = () => now;
globalThis.SimVar = { GetSimVarValue: n => V[n], SetSimVarValue: (n, u, w) => { V[n] = w; } }; globalThis.SetStoredData = (k, v) => { D[k] = v; }; globalThis.GetStoredData = k => D[k];
globalThis.setInterval = f => { puls = f; return 1; }; globalThis.clearInterval = () => {};
globalThis.RegisterGenericDataListener = cb => { queueMicrotask(cb); return { send: (k, d) => { const q = d.data[0]; msg.push([q.topic.replace('cas_', '').replace('_alert', ''), q.data.message || q.data.key.uuid, q.data.priority].join(' ')); } }; };
(0, eval)(fs.readFileSync(path.join(__dirname, '../gra/systemy.js'), 'utf8')); const L = n => V['L:MOD787_' + n], U = (n, w) => { V['L:MOD787_' + n] = w; }, bieg = ms => { for (let i = 0; i < ms / 75; i++) { now += 75; puls(); } };
(async () => {
  SYS787.start(); await 0; bieg(300);
  U('POZAR_TEST', 1); bieg(200); assert.deepStrictEqual([L('DZ_DZWONEK'), L('POZAR_SW')], [1, 1], 'trzymany: swieci i gra'); U('POZAR_TEST', 0); bieg(150); assert.deepStrictEqual([L('DZ_DZWONEK'), L('POZAR_SW')], [0, 0], 'krotkie klikniecie gasnie od razu');
  assert(!msg.some(m => /FIRE TEST PASS/.test(m)), 'krotkie klikniecie nie zalicza testu'); msg.length = 0;
  U('POZAR_TEST', 1); bieg(15000); assert(msg.some(m => /FIRE TEST PASS/.test(m)) && msg.includes('activate mod787-fire-prog 0'), 'komunikaty testu'); assert.deepStrictEqual([L('DZ_DZWONEK'), L('POZAR_SW')], [1, 1], 'trzymany dalej swieci i gra');
  U('POZAR_TEST', 0); bieg(150); assert.deepStrictEqual([L('DZ_DZWONEK'), L('POZAR_SW')], [0, 0], 'po puszczeniu cisza'); assert(msg.includes('deactivate mod787-fire-pass 0'), 'komunikat znika');
  U('TLEN_SUWAK_1', 1); bieg(900); assert.deepStrictEqual([L('TLEN_KRZYZ_1'), L('DZ_TLEN'), L('DZ_SYK') || 0], [1, 1, 0], 'syczy przez sekunde'); for (let i = 0; i < 20; i++) { bieg(300); assert.deepStrictEqual([L('TLEN_KRZYZ_1'), L('DZ_TLEN')], [0, 0], 'dalej trzymany juz nie syczy'); } U('TLEN_SUWAK_1', 0); bieg(150); assert.deepStrictEqual([L('DZ_SYK'), L('DZ_TLEN')], [1, 0], 'po puszczeniu sam wydech'); U('TLEN_SUWAK_1', 1); bieg(300); assert.strictEqual(L('DZ_TLEN'), 1, 'ponowne klikniecie syczy znowu'); U('TLEN_SUWAK_1', 0); bieg(150); bieg(300); assert.strictEqual(L('TLEN_ROZ_1'), 0); bieg(900); assert.strictEqual(L('DZ_SYK'), 0); U('TLEN_SUWAK_1', 1); bieg(375); assert.strictEqual(L('TLEN_ROZ_1'), 3, 'gwiazdka do plusa'); U('TLEN_SUWAK_1', 0); bieg(1500);
  for (const i of [1, 2]) { U('TLEN_GALKA_' + i, 1); bieg(300); assert.deepStrictEqual([L('TLEN_KRZYZ_' + i), L('DZ_TLEN')], [1, 1]); U('TLEN_GALKA_' + i, 0); bieg(300); assert.strictEqual(L('DZ_TLEN'), 0); }
  let o = 0; for (const [n, p] of [[1, 6], [10, 12], [30, 28], [46, 40]]) { SYS787.drukuj('T', Array(n).fill('x').join('\n')); bieg(15000); assert.deepStrictEqual([L('PAPIER'), L('DZ_DRUKARKA')], [p, 0], n + ' wierszy'); U('DRUK_ODERWIJ', ++o); bieg(300); assert(L('KLIPS') > 0 && L('KLIPS_DL') === p && L('PAPIER') === 0, 'klips'); }
  U('KL_KLIPS', 1); bieg(300); assert.strictEqual(L('KLIPS'), 0, 'zdjety z klipsa');
  msg.length = 0; V['ENG ON FIRE:1'] = 1; bieg(1500); assert(L('DZ_DZWONEK') === 1 && msg.includes('activate mod787-fire-eng-l 0'), 'pozar'); V['MASTER WARNING ACTIVE'] = 0; bieg(200); assert.strictEqual(L('DZ_DZWONEK'), 0, 'skasowany');
  V['MASTER WARNING ACTIVE'] = 1; V['APU ON FIRE DETECTED'] = 1; bieg(200); assert.strictEqual(L('DZ_DZWONEK'), 1, 'drugi pozar'); V['ENG ON FIRE:1'] = V['APU ON FIRE DETECTED'] = 0; bieg(200); assert(L('DZ_DZWONEK') === 0 && msg.includes('deactivate mod787-fire-apu 0'), 'zgaszony');
  console.log('systemy: wszystko ok');
})().catch(e => { console.error(e); process.exit(1); });
