/* STATUS MESSAGES na atrapie strony STAT (kod strony jak w grze, odczyt 2026-12-30) */
const a = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm'), czyt = p => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const V = {}; let puls, bledy = 0; const el = () => ({ t: [], set innerHTML(x) { this.t = []; } }), w = { SimVar: { GetSimVarValue: n => V[n] || 0 }, setInterval: f => { puls = f; }, console: { error() { bledy++; } }, elementy: [], el }; w.window = w; vm.createContext(w);
vm.runInContext(`var FSComponent = { render(v, e) { e.t.push(...v); } }; class B787SystemStatsPage { constructor() { this.messageArray = []; this.displayArray = ['']; this.displayArrayRef = { instance: el() }; elementy.push(this.displayArrayRef.instance); }
  rys() { this.displayArray = this.messageArray.slice(0, 13); this.displayArrayRef.instance.innerHTML = ''; FSComponent.render(this.renderStatusList(), elementy[0]); } onAfterRender(n) { this.wezel = n; this.rys(); } onResume() { this.rys(); } renderStatusList() { return this.displayArray.slice(); } }`, w);
vm.runInContext(czyt('gra/status.js'), w); puls();
const s1 = vm.runInContext('new B787SystemStatsPage()', w), s2 = vm.runInContext('new B787SystemStatsPage()', w), t = () => w.elementy.map(e => Array.from(e.t)); s1.onAfterRender('x'); s2.onAfterRender('y'); a.strictEqual(s1.wezel, 'x'); a.deepStrictEqual(t(), [[], []], 'wszystko sprawne: pusto');
V['L:MOD787_ST_GEN_4'] = 1; puls(); a.deepStrictEqual(t(), [['ELEC GEN SYS R2'], ['ELEC GEN SYS R2']]); V['L:MOD787_ST_GEN_1'] = 1; puls(); a.deepStrictEqual(t()[1], ['ELEC GEN SYS L1', 'ELEC GEN SYS R2']);
s2.onResume(); s1.onResume(); s2.onResume(); a.deepStrictEqual(t(), [['ELEC GEN SYS L1', 'ELEC GEN SYS R2'], ['ELEC GEN SYS L1', 'ELEC GEN SYS R2']], 'dwie strony naraz, bez powtorzen');
V['L:MOD787_ST_GEN_1'] = V['L:MOD787_ST_GEN_4'] = 0; puls(); a.deepStrictEqual(t(), [[], []], 'po naprawie znika'); a.strictEqual(bledy, 0);
{ const q = { setInterval() {}, console: { error() {} } }; q.window = q; vm.runInNewContext(czyt('gra/status.js'), q); } /* inny kod gry: nic sie nie wywraca */
a(/mjs = .*'status\.js'/.test(czyt('gra/buduj_wbudowany.mjs')));
console.log('status: wszystko ok');
