/* punkt Oxygen w checkliscie samolotu; klasy gry odtworzone z jej kodu (odczyt 2026-12-30) */
const a = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm'), czyt = p => fs.readFileSync(path.join(__dirname, '..', p), 'utf8'), kod = czyt('gra/lista.js');
const GRA = `var bledy = [], console = { error: function () { bledy.push(1); } }; const BoeingChecklistNames = { PREFLIGHT: 'PREFLIGHT' };
class S { constructor(v) { this.v = v; this.f = []; } get() { return this.v; } set(v) { if (v !== this.v) { this.v = v; this.f.forEach(q => q(v)); } } sub(f) { this.f.push(f); } }
class BoeingChecklistItem { constructor(name, task) { if ((name + task).length > 40) throw Error('za dlugie'); this.name = name; this.task = task; this.state = new S(0); } }
class BoeingChecklist { constructor(name, autocompletePhase, items) { this.name = name; this.autocompletePhase = autocompletePhase; this.items = items; this.isComplete = new S(false); if (autocompletePhase <= FAZA) items.forEach(i => i.state.set(1)), this.isComplete.set(true); items.forEach(i => i.state.sub(() => this.isComplete.set(this.items.every(q => q.state.get())))); } }
class B787Checklists { static getNormalChecklists(b, p) { return [new BoeingChecklist('PREFLIGHT', 1, [new BoeingChecklistItem('Parking brake', 'Set'), new BoeingChecklistItem('FUEL CONTROL switches', 'CUTOFF')]), new BoeingChecklist('SECURE', 9, [new BoeingChecklistItem(b, p)])]; } }`;
const gra = faza => { const w = vm.createContext({ FAZA: faza }); vm.runInContext(GRA, w); vm.runInContext(kod, w); return w; }, lista = w => vm.runInContext("B787Checklists.getNormalChecklists('IRS', 'OFF')", w), nazwy = c => Array.from(c.items, i => i.name);
{ const w = gra(0), l = lista(w), p = l[0]; a.deepStrictEqual(nazwy(p), ['Oxygen', 'Parking brake', 'FUEL CONTROL switches']); a.strictEqual(p.items[0].task, 'Tested, 100%'); a.deepStrictEqual(nazwy(l[1]), ['IRS'], 'argumenty i reszta bez zmian');
  p.items[1].state.set(1); p.items[2].state.set(1); a.strictEqual(p.isComplete.get(), false, 'bez tlenu niegotowa'); p.items[0].state.set(1); a.strictEqual(p.isComplete.get(), true); vm.runInContext(kod, w); a.strictEqual(lista(w)[0].items.length, 3, 'nie dubluje'); a.strictEqual(w.bledy.length, 0); }
{ const p = lista(gra(5))[0]; a(p.isComplete.get() && p.items[0].state.get(), 'start z pasa: lista od razu gotowa'); }
{ const w = vm.createContext({ console: { error() {} } }); vm.runInContext(kod, w); } /* inny kod gry: nic sie nie wywraca */
/* jeden plik dla wszystkich trzech MFD, i to po kodzie gry */
{ const b = czyt('gra/buduj_wbudowany.mjs'); a(/mjs = .*'lista\.js'/.test(b)); a(b.indexOf("/MFD/MFD.js'") < b.indexOf("MFD + 'mod787kur.js']")); for (const i of [1, 2, 3]) a(czyt('gra/buduj.mjs').includes(`Mfd787.html?Index=${i}`)); }
console.log('lista: wszystko ok');
