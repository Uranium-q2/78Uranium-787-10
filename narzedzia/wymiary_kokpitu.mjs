/* Tylko do mierzenia: wycina z kokpitu gry kawalek w podanym pudelku do OBJ w katalogu tymczasowym (nic z tego nie trafia do moda). node wymiary_kokpitu.mjs lod.gltf wynik.obj x0 x1 y0 y1 z0 z1 */
import fs from 'node:fs'; import path from 'node:path';
const [g, cel, ...q] = process.argv.slice(2), B = q.map(Number), j = JSON.parse(fs.readFileSync(g, 'utf8')), buf = j.buffers.map(b => fs.readFileSync(path.join(path.dirname(g), decodeURIComponent(b.uri)))), par = {};
j.nodes.forEach((n, i) => (n.children || []).forEach(c => par[c] = i));
const mul = (a, b) => { const o = []; for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
const loc = n => { if (n.matrix) return n.matrix; const [x, y, z, w] = n.rotation || [0, 0, 0, 1], [a, b, c] = n.scale || [1, 1, 1], t = n.translation || [0, 0, 0]; return [(1 - 2 * (y * y + z * z)) * a, 2 * (x * y + z * w) * a, 2 * (x * z - y * w) * a, 0, 2 * (x * y - z * w) * b, (1 - 2 * (x * x + z * z)) * b, 2 * (y * z + x * w) * b, 0, 2 * (x * z + y * w) * c, 2 * (y * z - x * w) * c, (1 - 2 * (x * x + y * y)) * c, 0, ...t, 1]; };
const w = i => par[i] === undefined ? loc(j.nodes[i]) : mul(w(par[i]), loc(j.nodes[i]));
const rd = (a, i, n) => { const v = j.bufferViews[a.bufferView], sz = { 5126: 4, 5123: 2, 5125: 4, 5122: 2, 5120: 1, 5121: 1 }[a.componentType], o = (v.byteOffset || 0) + (a.byteOffset || 0) + i * (v.byteStride || n * sz), b = buf[v.buffer], r = []; for (let k = 0; k < n; k++) r.push(a.componentType === 5126 ? b.readFloatLE(o + k * 4) : a.componentType === 5123 ? b.readUInt16LE(o + k * 2) : b.readUInt32LE(o + k * 4)); return r; };
let out = '', nv = 1, tri = 0;
j.nodes.forEach((n, i) => { if (n.mesh === undefined) return; const M = w(i); j.meshes[n.mesh].primitives.forEach((p, pi) => {
  const A = j.accessors[p.attributes.POSITION], I = j.accessors[p.indices], e = (p.extras || {}).ASOBO_primitive || {}, st = e.StartIndex || 0, cnt = (e.PrimitiveCount || I.count / 3) * 3, bv = e.BaseVertexIndex || 0, mapa = new Map(); let f = '', v = '';
  const P = k => { const q = rd(A, k, 3); return [0, 1, 2].map(r => M[r] * q[0] + M[4 + r] * q[1] + M[8 + r] * q[2] + M[12 + r]); };
  for (let t = st; t < st + cnt; t += 3) { const id = [0, 1, 2].map(k => rd(I, t + k, 1)[0] + bv); if (id.some(k => k >= A.count)) continue; const T = id.map(P); if (![0, 1, 2].every(k => Math.max(...T.map(x => x[k])) > B[k * 2] && Math.min(...T.map(x => x[k])) < B[k * 2 + 1])) continue;
    if (T.some(x => x.some((c, k) => c < B[k * 2] - .3 || c > B[k * 2 + 1] + .3))) continue;
    f += 'f ' + id.map((k, m) => { if (!mapa.has(k)) { mapa.set(k, nv++); v += 'v ' + T[m].map(x => x.toFixed(6)).join(' ') + '\n'; } return mapa.get(k); }).join(' ') + '\n'; tri++; }
  if (f) out += `o ${n.name}__${j.materials[p.material].name}_${pi}\n` + v + f; }); });
fs.writeFileSync(cel, out); console.log('trojkaty', tri);
