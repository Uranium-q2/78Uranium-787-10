/* kalibracja w grze: tablet -> zmienne -> MFD -> dzwignie, na atrapie z ta sama kolejnoscia warunkow co kod gry */
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert'), P = path.join(__dirname, '..');
function stworz() {
  const V = {}, stan = { ziemia: true, vr: false }; let puls;
  const f = { throttleLowerLimit: { get: () => -0.25 }, boeingEngineStates: { 1: { reverseThrustEngaged: false }, 2: { reverseThrustEngaged: false } } };
  const m = { poz: { 1: 0, 2: 0 }, keyEventHandlerController: { isVrGroupInteractionOn: () => stan.vr },
    setRawThrottleLeverPosition(r, i, k) { let n = r / 16384; const os = k.startsWith('AXIS_THROTTLE') || k.includes('_AXIS_SET_EX1');
      if (f.boeingEngineStates[i].reverseThrustEngaged && n >= 0 && os) n *= -1; n = Math.max(-0.25, n); if (n < -0.025 && !stan.ziemia) n = -0.025; this.poz[i] = n + 0; } };
  f.throttleLeverManager = m; const e = { fsInstrument: { fadec: f } };
  const w = { document: { querySelector: () => e }, SimVar: { GetSimVarValue: n => V[n], SetSimVarValue: (n, j, x) => { V[n] = x; } }, setInterval: g => { puls = g; } }; w.window = w; vm.createContext(w);
  for (const p of ['efb/js/przepustnica.js', 'gra/przepustnica_mfd.js']) vm.runInContext(fs.readFileSync(path.join(P, p), 'utf8'), w);
  puls(); return { V, m, f, stan, w, puls: () => { puls(); puls(); }, os: (k, x) => m.keyEventHandler({ key: k, value0: Math.round(x * 16384) }), daj(c) { const a = w.PRZEP.doGry(c); w.PRZEP.ZMIENNE.forEach((n, i) => { V['L:MOD787_' + n] = a[i]; }); puls(); puls(); } };
}
const A = 'THROTTLE1_AXIS_SET_EX1', B = 'THROTTLE2_AXIS_SET_EX1', blisko = (a, b, n) => assert(Math.abs(a - b) < 0.002, n + ': ' + a + ' zamiast ' + b);
const s = stworz(), c = s.w.PRZEP.puste();
/* bez kalibracji gra robi swoje, a tablet widzi os */
assert.strictEqual(s.os(A, 0.5), false); assert.strictEqual(s.V['L:MOD787_OS_1'], 0.5); assert.strictEqual(s.V['L:MOD787_OS_JEST'], 1); s.os(B, 0.4); assert.strictEqual(s.V['L:MOD787_OS_JEST'], 3);
assert.strictEqual(s.m.keyEventHandler({ key: 'THROTTLE_CUT' }), false);
/* niepelna kalibracja nic nie zmienia */
c.pkt = { max: 1, luz: -0.5, rluz: null, rmax: null }; c.pktP = { max: 0.9, luz: -0.4, rluz: null, rmax: null }; s.daj(c); assert.strictEqual(s.os(A, 1), false, 'brak punktu rewersu');
c.pkt.rluz = -0.6; c.pkt.rmax = -1; s.daj(c); assert.strictEqual(s.os(A, 1), false, 'prawa jeszcze niepelna'); c.pktP.rmax = -0.95; s.daj(c); assert.strictEqual(s.V['L:MOD787_KP_DZIALA'], 1);
/* osobne punkty obu dzwigni, takze gdy jedno zdarzenie rusza obiema */
s.os(A, 1); blisko(s.m.poz[1], 1, 'TO/GA lewa'); assert.strictEqual(s.m.poz[2], 0); s.os(B, 0.9); blisko(s.m.poz[2], 1, 'TO/GA prawa'); s.os(A, -0.5); s.os(B, -0.4); assert.strictEqual(s.m.poz[1], 0); assert.strictEqual(s.m.poz[2], 0);
s.os('THROTTLE_AXIS_SET_EX1', 1); blisko(s.m.poz[1], 1, 'wspolna'); blisko(s.m.poz[2], 1, 'wspolna'); s.stan.vr = true; s.os(A, -0.4); blisko(s.m.poz[2], 0, 'VR razem'); s.stan.vr = false;
/* rewers: jalowy przed zaporka gry, pelny = granica gry, rosnie po kolei */
s.os(A, -0.6); assert(s.m.poz[1] < 0 && s.m.poz[1] > -0.025, 'rewers jalowy'); s.os(A, -1); blisko(s.m.poz[1], -0.25, 'pelny rewers'); let o = -1; for (let x = -1; x <= 1; x += 0.005) { s.os(A, x); assert(s.m.poz[1] >= o - 1e-9, 'rosnie'); o = s.m.poz[1]; }
/* bez osobnego poczatku rewersu (tak ustawia tablet): idle z martwa strefa, zaraz pod nia rewers jalowy, na koncu pelny */
c.pkt.rluz = null; s.daj(c); for (const x of [-0.48, -0.5, -0.52]) { s.os(A, x); assert.strictEqual(s.m.poz[1], 0, 'idle ' + x); } s.os(A, -0.54); assert(s.m.poz[1] < 0 && s.m.poz[1] > -0.05, 'rewers tuz pod idle'); s.os(A, -1); blisko(s.m.poz[1], -0.25, 'pelny rewers bez rluz'); s.os(A, 1); blisko(s.m.poz[1], 1, 'TO/GA');
/* szybkie przejscie z rewersu do ciagu, gdy gra jeszcze melduje rewers: nie moze zostac w rewersie */
s.os(A, -1); s.f.boeingEngineStates[1].reverseThrustEngaged = true; s.os(A, 0.5); assert(s.m.poz[1] > 0.5, 'po rewersie ciag do przodu'); s.f.boeingEngineStates[1].reverseThrustEngaged = false; s.os(A, 0.4);
/* rewers z przycisku dziala jak w grze */
s.f.boeingEngineStates[1].reverseThrustEngaged = true; s.os(A, 1); blisko(s.m.poz[1], -0.25, 'przycisk rewersu'); s.f.boeingEngineStates[1].reverseThrustEngaged = false;
s.stan.ziemia = false; s.os(A, -1); blisko(s.m.poz[1], -0.025, 'w locie bez rewersu'); s.stan.ziemia = true;
/* odwrocona os, bez rewersu, wylaczenie, zla kalibracja, zerowe zmienne */
const d = s.w.PRZEP.puste(); d.rew = false; d.pkt = { max: -1, luz: 1, rluz: null, rmax: null }; s.daj(d); s.os(A, -1); blisko(s.m.poz[1], 1, 'odwrocona'); s.os(A, 1); assert.strictEqual(s.m.poz[1], 0); assert.strictEqual(s.os(B, 0), false, 'prawa bez punktow po staremu');
d.wl = false; s.daj(d); assert.strictEqual(s.os(A, 0), false, 'wylaczona'); d.wl = true; d.pkt.luz = -0.95; s.daj(d); assert.strictEqual(s.os(A, 0), false, 'zla');
for (const n of s.w.PRZEP.ZMIENNE) s.V['L:MOD787_' + n] = 0; s.puls(); assert.strictEqual(s.os(A, 0), false, 'puste zmienne');
/* zapis i odczyt daja to samo */
assert.deepStrictEqual(JSON.parse(JSON.stringify(s.w.PRZEP.doGry(s.w.PRZEP.zGry(s.w.PRZEP.doGry(c))))), JSON.parse(JSON.stringify(s.w.PRZEP.doGry(c))));
console.log('przepustnica w grze: wszystko ok');
