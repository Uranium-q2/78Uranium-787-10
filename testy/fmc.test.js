/* skladanie trasy dla FMC na sztucznej bazie nawigacyjnej */
const assert = require('assert'), fs = require('fs'), path = require('path');
const ic = (t, r, i) => ({ __Type: 'JS_ICAO', type: t, region: r, airport: '', ident: i }), sl = {}, wys = [];
const pt = { AAAAA: [50, 10, ['T1']], BBBBB: [50, 11, ['T1']], CCCCC: [50, 12, ['T1']], DDDDD: [50, 13, []], EEEEE: [50, 14, ['T9']] };
globalThis.RegisterViewListener = (n, ok) => { setTimeout(ok, 0); return { on: (k, f) => { sl[k] = f; }, call: (k, r) => { wys.push([k, r]); return Promise.resolve(); } }; };
globalThis.Coherent = { call: (n, x) => {
  if (n === 'SEARCH_BY_IDENT_WITH_STRUCT') return Promise.resolve(pt[x] ? [ic('W', 'ZZ', x), ic('W', 'XX', x)] : []);
  setTimeout(() => { if (x.type === 'A') return sl.SendAirport({ icaoStruct: { ...x, region: 'EP' }, departures: [{ name: 'AAAA2G', runwayTransitions: [{ runwayNumber: 29, runwayDesignation: 0 }] }], arrivals: [{ name: 'EEEE6A', runwayTransitions: [{ runwayNumber: 25, runwayDesignation: 2 }] }, { name: 'EEEE7A', runwayTransitions: [{ runwayNumber: 7, runwayDesignation: 1 }] }] }); const q = pt[x.ident]; sl.SendIntersection({ icaoStruct: x, lat: q[0] + (x.region === 'XX' ? 20 : 0), lon: q[1], routes: q[2].map(name => ({ name })) }); }, 0); return Promise.resolve(true); } };
eval(fs.readFileSync(path.join(__dirname, '../efb/js/fmc.js'), 'utf8'));
const w = (id, dr, ty = 'wpt') => ({ id, dr, ty, sp: 0, lat: (pt[id] || [40])[0], lon: (pt[id] || [0, 20])[1] });
const plan = { sid: 'AAAA2G', star: 'EEEE5A', fl: 360, z: { icao: 'EPAA', pas: '29' }, d: { icao: 'EDBB', pas: '25R' }, pkt: [w('X1', 'AAAA2G'), w('AAAAA', 'AAAA2G'), w('TOC', 'T1', 'ltlg'), w('BBBBB', 'T1'), w('CCCCC', 'T1'), w('DDDDD', 'DCT'), w('EEEEE', 'T9'), w('BRAK1', 'DCT'), w('Y1', 'EEEE5A'), w('EDBB', 'EEEE5A', 'apt')] };
FMC787.wyslij(plan).then(r => {
  assert.deepStrictEqual(r.trasa.enroute.map(n => n.via + ':' + (n.fixIcao.ident || n.name)), [':AAAAA', 'T1:CCCCC', ':DDDDD', ':EEEEE', ':BRAK1']);
  assert.strictEqual(r.trasa.enroute[0].fixIcao.region, 'ZZ'); assert.ok(r.trasa.enroute[4].hasLatLon);
  assert.strictEqual(r.trasa.departure, 'AAAA2G'); assert.strictEqual(r.trasa.arrival, ''); assert.strictEqual(r.trasa.destinationRunway.number, ''); assert.strictEqual(r.trasa.approach.type, ''); assert.strictEqual(r.trasa.cruiseAltitude.altitude, 36000);
  assert.deepStrictEqual(r.uwagi.map(u => u[0]).sort(), ['droga', 'punkt']); assert.strictEqual(wys[0][0], 'SEND_ROUTE_TO_AVIONICS');
  /* plan zapisany starsza wersja (bez typow punktow) i nieistniejacy SID tez ida */
  return FMC787.wyslij({ ...plan, sid: 'ZZZZ1Z', pkt: plan.pkt.map(({ ty, ...x }) => ({ ...x, dr: x.dr === 'AAAA2G' ? 'ZZZZ1Z' : x.dr })) }).then(r2 => { assert.deepStrictEqual(r2.trasa.enroute.map(n => n.fixIcao.ident || n.name), ['AAAAA', 'CCCCC', 'DDDDD', 'EEEEE', 'BRAK1']); assert.strictEqual(r2.trasa.departure, ''); assert.strictEqual(wys.length, 2); });
}).then(() => { console.log('fmc: wszystko ok'); process.exit(0); }, e => { console.log(e); process.exit(1); });
