/* BACKUP WINDOW HEAT po wczytaniu: jak glowne ogrzewanie przednich szyb, potem niezalezne. Kazdy start w osobnym procesie, bo systemy.js trzyma stan w sobie. */
const assert = require('assert'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
if (process.argv[2] === undefined) { for (const p of ['0', '1']) execFileSync(process.execPath, [__filename, p], { stdio: 'inherit' }); console.log('ok   szyby'); process.exit(); }
const start = +process.argv[2];
const V = { 'ELECTRICAL MAIN BUS VOLTAGE': 28, 'MASTER WARNING ACTIVE': 1, 'SIM ON GROUND': 1, 'EXTERNAL POWER ON:1': 1, 'FUELSYSTEM VALVE SWITCH:1': 1, 'FUELSYSTEM VALVE SWITCH:2': 1, 'PLANE ALTITUDE': 0, 'PLANE LATITUDE': 0, 'PLANE LONGITUDE': 0, 'PUSHBACK STATE': 3, 'FUELSYSTEM TANK QUANTITY:2': 100 }, msg = [], K = []; let now = 1e12, puls; Date.now = () => now; let los = .9; Math.random = () => los;
globalThis.SimVar = { GetSimVarValue: n => V[n], SetSimVarValue: (n, u, w) => { V[n] = w; if (n.slice(0, 2) !== 'K:') return; const e = n.slice(2); K.push(e + ' ' + w);
  if (e === 'FREEZE_LATITUDE_LONGITUDE_SET') V['IS LATITUDE LONGITUDE FREEZE ON'] = w;
  if (/^TOGGLE_ENGINE._FAILURE/.test(e)) { const q = e[13]; V['ENG FAILED:' + q] = V['ENG FAILED:' + q] ? 0 : 1; if (V['ENG FAILED:' + q]) V['GENERAL ENG COMBUSTION:' + q] = 0; }
  if (e === 'TOGGLE_EXTERNAL_POWER') V['EXTERNAL POWER ON:' + w] = V['EXTERNAL POWER ON:' + w] ? 0 : 1; if (e === 'FUELSYSTEM_VALVE_CLOSE') { V['FUELSYSTEM VALVE SWITCH:' + w] = 0; if (w < 3) V['GENERAL ENG COMBUSTION:' + w] = 0; } if (e === 'FUELSYSTEM_VALVE_OPEN') V['FUELSYSTEM VALVE SWITCH:' + w] = 1; if (e === 'HYDRAULIC_SWITCH_TOGGLE') V['HYDRAULIC SWITCH:' + w] = V['HYDRAULIC SWITCH:' + w] ? 0 : 1; if (e === 'ALTERNATOR_OFF') V['GENERAL ENG MASTER ALTERNATOR:' + w] = 0; if (e === 'ALTERNATOR_ON') V['GENERAL ENG MASTER ALTERNATOR:' + w] = 1; } };
globalThis.setInterval = f => { puls = f; return 1; }; globalThis.clearInterval = () => {};
globalThis.RegisterGenericDataListener = cb => { queueMicrotask(cb); return { send: (k, d) => { const q = d.data[0]; msg.push([q.topic.replace('cas_', '').replace('_alert', ''), q.data.message || q.data.key.uuid, q.data.priority].join(' ')); } }; };
for (const f of ['awarie', 'systemy']) (0, eval)(fs.readFileSync(path.join(__dirname, `../gra/${f}.js`), 'utf8'));
const L = n => V['L:MOD787_' + n], U = (n, w) => { V['L:MOD787_' + n] = w; }, bieg = ms => { for (let i = 0; i < ms / 75; i++) { now += 75; puls(); } }, klik = n => { U(n, (L(n) || 0) + 1); bieg(150); }, ma = r => msg.some(m => r.test(m)), aw = AWARIE787;
(async () => {
SYS787.start(); await 0;
V['L:XMLVAR_DeiceWindshield:2'] = V['L:XMLVAR_DeiceWindshield:3'] = start; bieg(900);
assert.deepStrictEqual([L('BWH_1'), L('BWH_2')], [start, start], 'po wczytaniu jak glowne');
klik('KL_WH_2'); bieg(400); assert.strictEqual(L('WH_2'), 1 - start); assert.strictEqual(L('BWH_1'), start, 'klik glownego nie rusza zapasowego');
klik('KL_BWH_1'); bieg(400); assert.deepStrictEqual([L('BWH_1'), L('BWH_2')], [1 - start, start], 'klik zapasowego'); klik('KL_BWH_1'); bieg(400); assert.strictEqual(L('BWH_1'), start);
process.exit();
})().catch(e => { console.error(e); process.exit(1); });
