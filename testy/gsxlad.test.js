/* ladowanie razem z GSX na atrapie gry */
const assert = require('assert'), fs = require('fs'), path = require('path');
for (const f of ['zaladunek', 'gsxlad']) (0, eval)(fs.readFileSync(path.join(__dirname, '../efb/js/' + f + '.js'), 'utf8'));
const V = { 'EMPTY WEIGHT': 135488.3, 'FUEL WEIGHT PER GALLON': 6.7, 'PAYLOAD STATION WEIGHT:1': 77.1, 'PAYLOAD STATION WEIGHT:2': 77.1, 'FUELSYSTEM TANK CAPACITY:1': 22244, 'FUELSYSTEM TANK CAPACITY:2': 5570, 'FUELSYSTEM TANK CAPACITY:3': 5570 }, X = { REFUELING_STATE: 1, BOARDING_STATE: 1, DEBOARDING_STATE: 1, NUMPASSENGERS: 261 };
for (let i = 1; i < 4; i++) V['FUELSYSTEM TANK QUANTITY:' + i] = i > 1 ? 1000 : 0;
const G = { v: n => n === 'FUEL TOTAL QUANTITY WEIGHT' ? [1, 2, 3].reduce((a, i) => a + V['FUELSYSTEM TANK QUANTITY:' + i], 0) * 6.7 : V[n] || 0, ustaw: (n, j, w) => { V[n] = w; }, gsx: { v: n => X[n] || 0, u: (n, w) => { X[n] = w; } } };
const l = { pal: 40000, pax: 200, paxKg: 100, przod: 5000, tyl: 3000, luz: 500 }, zfw = 135642.5 + 28500, k = () => GSXLAD787.krok(G, l, zfw, 500), lad = () => [3, 4, 5, 6, 7].reduce((a, i) => a + (V['PAYLOAD STATION WEIGHT:' + i] || 0), 0);
k(); assert.strictEqual(X.NUMPASSENGERS, 200);
X.REFUELING_STATE = 5; const p0 = G.v('FUEL TOTAL QUANTITY WEIGHT'); k(); assert.strictEqual(G.v('FUEL TOTAL QUANTITY WEIGHT'), p0, 'bez weza nic'); X.FUELHOSE_CONNECTED = 1; for (let i = 0; i < 9; i++) k(); assert.strictEqual(G.v('FUEL TOTAL QUANTITY WEIGHT'), p0, 'czeka na GSX'); for (let i = 0; i < 100; i++) k(); assert(Math.abs(G.v('FUEL TOTAL QUANTITY WEIGHT') / 2.2046226 - 40000) < 10); X.REFUELING_STATE = 6; k();
/* GSX leje sam, my tylko wyrownujemy na koncu */
for (let i = 1; i < 4; i++) V['FUELSYSTEM TANK QUANTITY:' + i] = i > 1 ? 1000 : 0; X.REFUELING_STATE = 5; k(); V['FUELSYSTEM TANK QUANTITY:2'] = 2000; k(); V['FUELSYSTEM TANK QUANTITY:3'] = V['FUELSYSTEM TANK QUANTITY:2'] = 5000; for (let i = 0; i < 20; i++) k(); assert.strictEqual(V['FUELSYSTEM TANK QUANTITY:2'], 5000); X.REFUELING_STATE = 6; k(); assert.strictEqual(V['FUELSYSTEM TANK QUANTITY:2'] !== 5000, true); assert(Math.abs(G.v('FUEL TOTAL QUANTITY WEIGHT') / 2.2046226 - 40000) < 10);
/* waz odlaczony, a GSX dalej trzyma stan 5: po 15 s ciszy wyrownanie do planu */
V['FUELSYSTEM TANK QUANTITY:1'] = 0; V['FUELSYSTEM TANK QUANTITY:2'] = V['FUELSYSTEM TANK QUANTITY:3'] = 1000; X.FUELHOSE_CONNECTED = 1; X.REFUELING_STATE = 5; k(); V['FUELSYSTEM TANK QUANTITY:1'] = 14000; X.FUELHOSE_CONNECTED = 0;
{ const ile = () => G.v('FUEL TOTAL QUANTITY WEIGHT') / 2.2046226; for (let i = 0; i < 10; i++) k(); assert(ile() > 45000); for (let i = 0; i < 10; i++) k(); assert(Math.abs(ile() - 40000) < 10, ile()); } X.REFUELING_STATE = 6; k(); X.FUELHOSE_CONNECTED = 1;
const men = 'Select refueling level\r\n 35% - 11684 USGAL / 35510 kg  [DEFUEL]\r\n 50% - 16692 USGAL / 50728 kg\r\n 60% - 20030 USGAL / 60874 kg\r\n 14% - BLOCK FUEL from Simbrief - 4737 USGAL / 14396 kg\r\nCustom refueling using default Fuel menu\r\n';
assert.deepStrictEqual([14400, 40000, 90000].map(q => GSXLAD787.poziom(men, q)), [3, 1, 2]); assert.strictEqual(GSXLAD787.poziom('Activate Services', 1), -1);
X.BOARDING_STATE = 5; X.NUMPASSENGERS_BOARDING_TOTAL = 100; X.BOARDING_CARGO_PERCENT = 0; k(); assert(Math.abs(lad() - 10000) < 5, lad()); X.BOARDING_CARGO_PERCENT = 50; k(); assert(Math.abs(lad() - 14250) < 5); X.NUMPASSENGERS_BOARDING_TOTAL = 0; k(); assert(Math.abs(lad() - 14250) < 5, 'nie cofa sie'); X.BOARDING_STATE = 6; k(); assert(Math.abs(lad() - 28500) < 5);
/* gra zeruje stacje po wsiadaniu: przywracamy, ale nie przy pracujacym silniku i nie wtedy, gdy ktos sam zmieni ladunek */
{ const zer = () => { for (let i = 3; i < 8; i++) V['PAYLOAD STATION WEIGHT:' + i] = 0; }, pelny = [3, 4, 5, 6, 7].map(i => V['PAYLOAD STATION WEIGHT:' + i]);
  X.BOARDING_STATE = 1; k(); zer(); k(); assert(Math.abs(lad() - 28500) < 5, 'przywrocony'); V['PAYLOAD STATION WEIGHT:5'] = 100; const m = lad(); k(); assert.strictEqual(lad(), m);
  zer(); V['GENERAL ENG COMBUSTION:1'] = 1; k(); assert(lad() < 1); V['GENERAL ENG COMBUSTION:1'] = 0; k(); assert(lad() < 1); pelny.forEach((w, i) => { V['PAYLOAD STATION WEIGHT:' + (i + 3)] = w; }); }
X.BOARDING_STATE = 1; k(); X.BOARDING_STATE = 5; X.BOARDING_CARGO_PERCENT = 0; k(); assert(Math.abs(lad() - 28500) < 5, 'zaladowany zostaje'); X.BOARDING_STATE = 1; k();
X.DEBOARDING_STATE = 5; X.NUMPASSENGERS_DEBOARDING_TOTAL = 200; X.DEBOARDING_CARGO_PERCENT = 50; k(); assert(Math.abs(lad() - 4250) < 5); X.DEBOARDING_STATE = 6; k(); assert(lad() < 1);
console.log('gsxlad: wszystko ok');
