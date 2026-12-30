/* Klawiatura komputera: tylko w EFB, oddawanie klawiszy grze, Enter i ESC. node testy/klawiatura.test.js */
const fs = require('fs'), path = require('path'), assert = require('assert'), czyt = p => fs.readFileSync(path.join(__dirname, '..', p), 'utf8'); let now = 1e12, puls = []; Date.now = () => now; const cz = [], H = [];
globalThis.window = globalThis; globalThis.setInterval = f => puls.push(f); globalThis.clearInterval = () => {}; globalThis.addEventListener = () => {}; const na = {};
globalThis.Coherent = { trigger: c => cz.push(c.split('_')[0]), on: (n, f) => { na[n] = f; } };
const D = globalThis.document = { activeElement: null, gluche: false, createElement: () => { const s = {}, i = { style: {}, addEventListener: (n, f) => { s[n] = f; }, focus: () => { if (!D.gluche) D.activeElement = i; }, blur: () => { D.activeElement = null; }, s }; D.inp = i; return i; } };
(0, eval)(czyt('gra/klawiatura.js')); let esc = 0, kon = 0;
const kl = KLAW787.zrob({ korzen: { appendChild() {} }, znak: k => { H.push(k); if (k === 'ENTER') kl.pusc(); }, esc: () => esc++, koniec: () => kon++ });
const naci = (c, x = {}) => { const e = { keyCode: c, preventDefault() {}, stopPropagation() {}, ...x }; D.inp.s.keydown(e); D.inp.s.keyup(e); }, bieg = ms => { for (let i = 0; i < ms / 200; i++) { now += 200; puls.forEach(f => f()); } };
kl.wez(); assert.deepStrictEqual(cz, ['FOCUS']); [69, 80, 87, 65, 191, 190, 189, 32, 8, 46, 53].forEach(k => naci(k)); assert.deepStrictEqual(H, ['E', 'P', 'W', 'A', '/', '.', '-', ' ', 'BKSP', 'CLR', '5'], 'jeden klawisz = jeden znak');
naci(13); assert(!kl.ma() && cz.includes('UNFOCUS') && kon === 1, 'Enter oddaje'); kl.wez(); naci(27); assert(!kl.ma() && esc === 1, 'ESC cofa i oddaje'); assert.strictEqual(D.activeElement, null);
cz.length = 0; kl.wez(); bieg(14000); assert(!cz.includes('UNFOCUS')); bieg(1500); assert(cz.includes('UNFOCUS'), 'cisza oddaje'); cz.length = 0; kl.wez(); na.mousePressOutsideView(); assert(cz.includes('UNFOCUS'), 'klik w kokpit oddaje');
cz.length = 0; D.gluche = true; kl.wez(); bieg(1000); assert(cz.includes('UNFOCUS'), 'bez zaznaczenia nie trzyma klawiatury'); D.gluche = false;
/* pola samej gry na stronie Takeoff: prawdziwy kod naPole i klawPola z gra/wbudowany_most.js */
{ const m = czyt('gra/wbudowany_most.js'), f = n => { const i = m.indexOf('  function ' + n + '('); return m.slice(i, m.indexOf('\n', i)); }, P = v => ({ value: v, puszczone: 0, classList: { contains: c => c === 'boeing-efb-text-field-keyboard-input' }, blur() { this.puszczone++; } }), KB = { p: null, t: '', napis() {} };
  const { naPole, klawPola } = new Function('KB', f('naPole') + '\n' + f('klawPola') + '\nreturn {naPole,klawPola};')(KB); let st = 0; const e = (p, k) => ({ target: p, keyCode: k, preventDefault() { st++; }, stopPropagation() {} });
  const a = P('15 °C'); naPole({ target: a }); a.value = ''; naPole({ target: a }); klawPola(e(a, 50)); assert.strictEqual(st, 0, 'cyfry ida do gry'); a.value = '20'; klawPola(e(a, 13)); assert.deepStrictEqual([a.value, a.puszczone, KB.p], ['20', 1, null], 'Enter zatwierdza i wychodzi');
  for (const [v, w] of [['15 °C', '15'], ['240/10 KT', '240/10'], ['', ''], ['1013', '1013'], ['29.92 IN HG', '29.92']]) { const b = P(v); naPole({ target: b }); b.value = '9'; klawPola(e(b, 27)); assert.deepStrictEqual([b.value, b.puszczone], [w, 1], 'ESC: ' + v); } klawPola(e({ classList: { contains: () => false } }, 13)); }
assert(!/KLAW787|klawiatura/i.test(fs.readFileSync(path.join(__dirname, '../gra/paczka/mod787-efb-tablet/html_ui/Pages/VCockpit/Instruments/Airliners/MOD787/Ekrany/mod787kur.js'), 'utf8').replace(/\/\*[^]*?\*\//g, '')), 'w CDU nie ma klawiatury komputera');
console.log('klawiatura: wszystko ok');
