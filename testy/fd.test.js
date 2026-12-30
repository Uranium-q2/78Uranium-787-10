const fs = require('fs'), path = require('path'), assert = require('assert'), vm = require('vm');
const kod = fs.readFileSync(path.join(__dirname, '..', 'gra', 'fd.js'), 'utf8'), T = 'ap_boeing_flight_director_is_active_';
function ekran(tag, nr, fs_) { let puls; const V = { 'L:MOD787_FD_OSOBNO': 0 }, w = { document: { querySelector: () => ({ tagName: tag, instrumentIndex: nr, fsInstrument: fs_ }) }, SimVar: { GetSimVarValue: n => V[n] }, setInterval: f => { puls = f; } }; w.window = w; vm.runInNewContext(kod, w); return { V, puls }; }
function szyna() { const s = {}, b = { s, _eventCache: new Map(), pub(t, d) { b._eventCache.set(t, { data: d }); s[t] = d; } }; return b; }
for (const [nr, swoj, obcy] of [[1, 1, 2], [2, 2, 1]]) { const b = szyna(), e = ekran('WTB78X-PFD', nr, { bus: b }), fd = () => !!(b.s[T + 1] || b.s[T + 2]);
  b.pub(T + obcy, true); e.puls(); assert.strictEqual(fd(), true, 'bez naszych przelacznikow jak w grze');
  e.V['L:MOD787_FD_OSOBNO'] = 1; e.puls(); assert.strictEqual(fd(), false, 'druga strona nie wlacza'); b.pub(T + obcy, true); assert.strictEqual(fd(), false);
  b.pub(T + swoj, true); assert.strictEqual(fd(), true, 'swoja strona wlacza'); b.pub(T + swoj, false); assert.strictEqual(fd(), false);
  b.pub('inny', 7); assert.strictEqual(b.s.inny, 7); e.V['L:MOD787_FD_OSOBNO'] = 0; e.puls(); assert.strictEqual(fd(), true, 'powrot do zachowania gry'); }
{ const c = {}, e = ekran('WTB78X-MFD', 3, { apConfig: c }); e.puls(); assert(!c.independentFds); e.V['L:MOD787_FD_OSOBNO'] = 1; e.puls(); assert.strictEqual(c.independentFds, true); e.V['L:MOD787_FD_OSOBNO'] = 0; e.puls(); assert.strictEqual(c.independentFds, false); ekran('WTB78X-MFD', 1, {}).puls(); }
console.log('fd: wszystko ok');
