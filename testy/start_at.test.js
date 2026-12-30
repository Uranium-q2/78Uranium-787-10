/* A/T i TO/GA na starcie, na atrapie z warunkami z kodu gry */
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
function stworz(p) {
  const V = { 'GENERAL ENG COMBUSTION:1': 1, 'GENERAL ENG COMBUSTION:2': 1, 'L:AS01B_AUTO_THROTTLE_ARM_STATE': p.arm ? 1 : 0, ...p.V }, H = {}, T = new Map(); let nr = 0, arm = !!p.arm, tryb = '', toga = 0;
  const bus = { pub(t, d) { (H[t] || []).forEach(f => f(d)); }, getSubscriber: () => ({ on: t => ({ handle: f => (H[t] = H[t] || []).push(f) }) }) };
  const at = { isInit: true, isOnGround: { get: () => p.ziemia !== false }, ias: { get: () => p.ias || 0 }, fcuArmSwitchState: { get: () => arm } };
  bus.getSubscriber().on('key_intercept').handle(d => { if (d.key !== 'AUTO_THROTTLE_TO_GA') return; toga++; if (at.isOnGround.get() && at.ias.get() <= 50 && arm) tryb = 'TO'; });
  const w = { document: { querySelector: () => ({ fsInstrument: { bus, autothrottle: p.ekran === false ? undefined : at } }) }, SimVar: { GetSimVarValue: n => V[n], SetSimVarValue: (n, j, x) => { V[n] = x; } }, setInterval: f => { T.set(++nr, f); return nr; }, clearInterval: i => T.delete(i) }; w.window = w;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../gra/start_at.js'), 'utf8'), w);
  const puls = (n = 1) => { while (n--) [...T.values()].forEach(f => f()); }; puls(2);
  return { V, puls, at: () => bus.pub('boeing_at_control_engage_button_pressed'), tg: () => bus.pub('key_intercept', { key: 'AUTO_THROTTLE_TO_GA' }), dojdz: () => { arm = !!V['L:AS01B_AUTO_THROTTLE_ARM_STATE']; }, get tryb() { return tryb; }, get toga() { return toga; }, zegary: () => T.size };
}
for (const k of ['at', 'tg']) { let s = stworz({ arm: true }); s[k](); assert.strictEqual(s.tryb, 'TO', k + ' z ARM'); assert.strictEqual(s.toga, 1, 'raz');
  s = stworz({}); s[k](); s[k](); s.puls(2); assert.strictEqual(s.tryb, ''); s.dojdz(); s.puls(3); assert.strictEqual(s.tryb, 'TO', k + ' samo wlacza ARM'); assert.strictEqual(s.zegary(), 1, 'zegar posprzatany');
  s = stworz({}); s[k](); s.puls(40); assert.strictEqual(s.tryb, ''); assert.strictEqual(s.zegary(), 1, 'nie czeka bez konca');
  for (const p of [{ ias: 60 }, { ziemia: false }, { V: { 'GENERAL ENG COMBUSTION:2': 0 } }]) { s = stworz(p); s[k](); s.dojdz(); s.puls(3); assert.strictEqual(s.V['L:AS01B_AUTO_THROTTLE_ARM_STATE'], 0, 'nie rusza ARM ' + JSON.stringify(p)); assert.strictEqual(s.tryb, ''); } }
{ const s = stworz({ ekran: false }); s.at(); assert.strictEqual(s.tryb, ''); }
console.log('A/T na starcie: wszystko ok');
