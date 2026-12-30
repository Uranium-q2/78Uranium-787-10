/* Trzonek dzwigni pozarowej po pelnym wyciagnieciu ma dalej siegac pod panel. node testy/dzwignie.test.js */
const fs = require('fs'), path = require('path'), assert = require('assert');
for (const n of [1, 2, 3]) { const d = path.join(__dirname, `../gra/paczka/mod787-efb-tablet/SimAttachments/Instruments/Mod787_Dzwignia_${n}/model`), j = JSON.parse(fs.readFileSync(path.join(d, 'Dzwignia787.gltf'))), b = fs.readFileSync(path.join(d, j.buffers[0].uri));
  const g = j.nodes.find(q => /^T787_ZK_/.test(q.name)), dol = j.accessors[j.meshes[g.mesh].primitives[0].attributes.POSITION].min[0], a = j.animations.find(q => /ciag/.test(q.name)), ac = j.accessors[a.samplers[a.channels[0].sampler].output], v = j.bufferViews[ac.bufferView], o = (v.byteOffset || 0) + (ac.byteOffset || 0); let skok = 0;
  for (let i = 0; i < ac.count; i++) skok = Math.max(skok, b.readFloatLE(o + i * (v.byteStride || 12)));
  assert(skok > .02, 'skok ' + skok); assert(dol + skok < .02, `dzwignia ${n}: dol trzonka ${dol + skok}`); }
console.log('dzwignie: wszystko ok');
