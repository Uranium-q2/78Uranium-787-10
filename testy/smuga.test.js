/* Smuga zrzutu: zaczyna sie na koncu rurki, idzie do tylu i jedzie razem ze skrzydlem. node testy/smuga.test.js */
const fs = require('fs'), path = require('path'), assert = require('assert');
const D = (function szuk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) { const r = szuk(p); if (r) return r; } else if (f.name === 'Zrzut787.gltf') return d; } })(path.join(__dirname, '../gra/paczka/mod787-efb-tablet'));
const j = JSON.parse(fs.readFileSync(D + '/Zrzut787.gltf')), b = fs.readFileSync(D + '/Zrzut787.bin'), x = fs.readFileSync(D + '/Zrzut787.xml', 'utf8');
for (const [s, zn] of [['L', 1], ['P', -1]]) {
  const os = j.nodes.find(n => n.name === 'T787_SMUGA_OS_' + s); assert.strictEqual(os.children.length, 8);
  for (const i of os.children) { const a = j.accessors[j.meshes[j.nodes[i].mesh].primitives[0].attributes.POSITION]; assert(Math.abs(a.max[2] + 13.04) < .01 && a.min[2] < -140, 'poczatek i dlugosc ' + a.min + ' ' + a.max); assert(Math.abs((a.min[0] + a.max[0]) / 2 - zn * 21.159) < .01, 'rozstaw'); assert(a.max[0] - a.min[0] > 9, 'szerokosc'); }
  const an = j.animations.find(q => q.name === 'mod787_smuga_' + s.toLowerCase()), a = j.accessors[an.samplers[0].output], o = j.bufferViews[a.bufferView].byteOffset, w = i => [0, 4, 8].map(k => b.readFloatLE(o + i * 12 + k)); assert.strictEqual(j.nodes[an.channels[0].target.node].name, os.name);
  assert.deepStrictEqual([a.count, ...w(5)], [11, 0, 0, 0], 'proste skrzydlo = brak przesuniecia'); assert(w(0)[1] < -.9 && w(10)[1] > 1.3); assert(x.includes('<ANIM_NAME>' + an.name)); }
assert(/WING FLEX PCT:1/.test(x) && /WING FLEX PCT:2/.test(x)); console.log('smuga: wszystko ok');
