/* glTF z Blendera -> uklad wierzcholkow, jaki gra ma w swoich modelach (36 bajtow, odwrotne nawijanie scian). */
import fs from 'node:fs'; import path from 'node:path';
export function modelDoGry(plik, EKRAN, pola = [], nazwa = 'Tablet787.bin', ruch = null, tekst = null) {
  const j = plik ? JSON.parse(fs.readFileSync(plik, 'utf8')) : { nodes: [], meshes: [], materials: [], buffers: [] }, b = plik ? fs.readFileSync(path.join(path.dirname(plik), j.buffers[0].uri)) : null;
  const czyt = i => { const a = j.accessors[i], v = j.bufferViews[a.bufferView], n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type], [w, f] = { 5126: [4, 'readFloatLE'], 5123: [2, 'readUInt16LE'], 5125: [4, 'readUInt32LE'] }[a.componentType], s = v.byteStride || n * w, o = (v.byteOffset || 0) + (a.byteOffset || 0), r = []; for (let k = 0; k < a.count; k++) { const q = []; for (let c = 0; c < n; c++) q.push(b[f](o + k * s + c * w)); r.push(n === 1 ? q[0] : q); } return r; };
  const pol = new DataView(new ArrayBuffer(4)), half = x => { pol.setFloat32(0, x); const i = pol.getUint32(0), s = (i >>> 16) & 0x8000, e = ((i >>> 23) & 255) - 112, m = i & 0x7fffff; if (e <= 0) return e < -10 ? s : s | ((m | 0x800000) >> (14 - e)); return e > 30 ? s | 0x7c00 : s | (e << 10) | (m >> 13); };
  const n8 = x => Math.max(-127, Math.min(127, Math.round(x * 127))), V = [], I = [], acc = [], meshes = [], nodes = [], gmin = [1e9, 1e9, 1e9], gmax = [-1e9, -1e9, -1e9]; let vo = 0, io = 0, tr = 0;
  /* pola: niewidoczne pola klikania, kazde osobna siatka z gotowymi punktami */
  const wezly = [...j.nodes, ...pola.map(q => ({ name: q.name, gotowe: q }))], POLE = j.materials.length, MATY = { POLE: 0, CZERWONE: 1, PAPIER: 2, CIEMNE: 3, NAPIS: 4, BEZ: 5, ZIELONY: 6, BIALY: 7, KRZYZ: 8, BURSZTYN: 9, KLIPS: 10, GASNACA: 11, PODLOGA: 12, CIEPLY: 13, METAL: 14, GPU_BIALY: 15, GPU_CIEMNY: 16, GPU_GUMA: 17, GPU_ZOLTY: 18, GPU_EKRAN: 19, RAT_ALU: 20, RAT_LAKIER: 21, RAT_CZERWONY: 22, RAT_WNEKA: 23, CZARNE: 24, OKNO: 25, PRZYCISK: 26, PTAK_BRAZ: 27, PTAK_CZARNY: 28, PTAK_SKRZ: 29, GPU_OCYNK: 30, GPU_CZERWONY: 31, GPU_POMARANCZ: 32, GPU_NIEBIESKI: 33, SZKLO: 34, CZERWONE_C: 35, SZKLO_C: 36, DIODA: 37, DIODA_C: 38, POSWIATA: 39, PRZYCISK_N: 40, METAL_N: 41, CIEMNE_N: 42, CHROM: 43, CHROM_N: 44, MOSIADZ: 45, KD_SZARY: 46, KD_JASNY: 47, FIRANKA: 48, KAP: 49, OGIEN: 50, SMUGA: 51, OGIEN_NOC: 52, DYM: 53, PRZEL: 54, RAT_KLAPA: 55 };
  for (const nd of wezly) {
    if (nd.translation || nd.rotation || nd.scale || nd.matrix) throw Error('czesc z przeksztalceniem: ' + nd.name);
    /* Jedna czesc = jedna siatka z jednym materialem. Kilka materialow z osobnymi blokami punktow w jednej siatce wywalalo gre (crash 2026-12-28 21:16). */
    const lp = nd.gotowe ? [{ material: POLE + MATY[nd.gotowe.mat || 'POLE'] }] : j.meshes[nd.mesh].primitives; let nr = 0;
    for (const p of lp) {
      const prim = [], nazwaC = lp.length > 1 ? nd.name + '_' + ++nr : nd.name;
      let { P, N, U, X } = nd.gotowe || { P: czyt(p.attributes.POSITION), N: czyt(p.attributes.NORMAL), U: czyt(p.attributes.TEXCOORD_0), X: czyt(p.indices) };
      if (!nd.gotowe && j.materials[p.material].name !== 'T787_ekran') { /* bez tekstur UV nie ma znaczenia: scal te same punkty */
        const mapa = new Map(), P2 = [], N2 = [], U2 = [], nowy = P.map((q, i) => { const k = q.map(x => x.toFixed(6)).join() + '|' + N[i].map(x => x.toFixed(2)).join(); if (!mapa.has(k)) { mapa.set(k, P2.length); P2.push(q); N2.push(N[i]); U2.push(U[i]); } return mapa.get(k); });
        const X2 = []; for (let i = 0; i < X.length; i += 3) { const t = [nowy[X[i]], nowy[X[i + 1]], nowy[X[i + 2]]]; if (new Set(t).size === 3) X2.push(...t); } P = P2; N = N2; U = U2; X = X2;
      } if (P.length > 65535) throw Error('za duzo wierzcholkow');
      const T = P.map(() => [0, 0, 0]);
      for (let i = 0; i < X.length; i += 3) { const [a, c, d] = [X[i], X[i + 1], X[i + 2]], e1 = P[c].map((x, k) => x - P[a][k]), e2 = P[d].map((x, k) => x - P[a][k]), u1 = U[c][0] - U[a][0], v1 = U[c][1] - U[a][1], u2 = U[d][0] - U[a][0], v2 = U[d][1] - U[a][1], q = u1 * v2 - u2 * v1; if (Math.abs(q) > 1e-12) for (const w of [a, c, d]) for (let k = 0; k < 3; k++) T[w][k] += (e1[k] * v2 - e2[k] * v1) / q; }
      const B = Buffer.alloc(P.length * 36), mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
      P.forEach((q, i) => { const o = i * 36, n = N[i]; q.forEach((x, k) => { B.writeFloatLE(x, o + k * 4); const f = Math.fround(x); mn[k] = Math.min(mn[k], f); mx[k] = Math.max(mx[k], f); });
        let t = T[i], d = t[0] * n[0] + t[1] * n[1] + t[2] * n[2]; t = t.map((x, k) => x - d * n[k]); let l = Math.hypot(...t); if (l < 1e-9) { const a = Math.abs(n[1]) < .9 ? [0, 1, 0] : [1, 0, 0]; t = [a[1] * n[2] - a[2] * n[1], a[2] * n[0] - a[0] * n[2], a[0] * n[1] - a[1] * n[0]]; l = Math.hypot(...t); }
        t.forEach((x, k) => B.writeInt8(n8(x / l), o + 12 + k)); B.writeInt8(-127, o + 15); n.forEach((x, k) => B.writeInt8(n8(x), o + 16 + k)); B.writeInt8(127, o + 19);
        B.writeUInt16LE(half(U[i][0]), o + 20); B.writeUInt16LE(half(U[i][1]), o + 22); B.writeUInt16LE(half(0), o + 24); B.writeUInt16LE(half(1), o + 26); for (let k = 0; k < 4; k++) B.writeUInt16LE(15360, o + 28 + k * 2); });
      const K = Buffer.alloc(X.length * 2); for (let i = 0; i < X.length; i += 3) [X[i], X[i + 2], X[i + 1]].forEach((x, k) => K.writeUInt16LE(x, (i + k) * 2));
      const A = (byteOffset, componentType, type, d) => acc.push({ bufferView: 0, byteOffset: vo + byteOffset, componentType, count: P.length, type, ...d }) - 1;
      const at = { POSITION: A(0, 5126, 'VEC3', { min: mn, max: mx }), TANGENT: A(12, 5120, 'VEC4'), NORMAL: A(16, 5120, 'VEC4'), TEXCOORD_0: A(20, 5122, 'VEC2'), TEXCOORD_1: A(24, 5122, 'VEC2'), COLOR_0: A(28, 5123, 'VEC4') };
      acc.push({ bufferView: 1, byteOffset: io, componentType: 5123, count: X.length, type: 'SCALAR' });
      prim.push({ attributes: at, indices: acc.length - 1, material: p.material, mode: 4, extras: { ASOBO_primitive: { PrimitiveCount: X.length / 3, UV2Length: .5, UVLength: .5, VertexCount: P.length, VertexType: 'VTX', VertexVersion: 2 } } });
      V.push(B); I.push(K); vo += B.length; io += K.length; tr += X.length / 3; for (let k = 0; k < 3; k++) { gmin[k] = Math.min(gmin[k], mn[k]); gmax[k] = Math.max(gmax[k], mx[k]); }
      meshes.push({ name: nazwaC, primitives: prim }); nodes.push({ name: nazwaC, mesh: meshes.length - 1, extensions: { ASOBO_unique_id: { id: nazwaC } } });
    }
  }
  const materials = j.materials.map(m => m.name === 'T787_ekran' ? { name: EKRAN, emissiveFactor: [4500, 4500, 4500], pbrMetallicRoughness: { baseColorFactor: [0, 0, 0, 1], metallicFactor: 0, roughnessFactor: .15 }, extensions: { ASOBO_tags: { tags: ['Collision'] } } } : { name: m.name, pbrMetallicRoughness: m.pbrMetallicRoughness });
  const TAG = { ASOBO_tags: { tags: ['Collision'] } };
  /* Lampki: swiecenie w nitach, jak w modelach gry; kolor siedzi tez w samej powierzchni. Kolor swiecenia zostaje tylko z OverrideBaseEmissive=FALSE (dodatki_modelu.mjs). */
  const LAMPKA = (name, emissiveFactor, k) => ({ name, emissiveFactor, pbrMetallicRoughness: { baseColorFactor: [...k, 1], metallicFactor: 0, roughnessFactor: .6 } });
  if (pola.length) materials.push({ name: 'T787_POLE', pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 0.7] }, extensions: { ASOBO_material_invisible: {}, ...TAG } },
    LAMPKA('T787_CZERWONE', [4000, 0, 0], [.5, .008, .004]),
    { name: 'T787_PAPER', emissiveFactor: [4500, 4500, 4500], pbrMetallicRoughness: { baseColorFactor: [0, 0, 0, 1], metallicFactor: 0, roughnessFactor: .9 }, extensions: TAG },
    { name: 'T787_CIEMNE', pbrMetallicRoughness: { baseColorFactor: [.031, .031, .032, 1], metallicFactor: 0, roughnessFactor: .6 } },
    { name: 'T787_NAPIS', pbrMetallicRoughness: { baseColorFactor: [.16, .16, .16, 1], metallicFactor: 0, roughnessFactor: .7 } },
    { name: 'T787_BEZ', pbrMetallicRoughness: { baseColorFactor: [.55, .43, .33, 1], metallicFactor: 0, roughnessFactor: .7 } },
    LAMPKA('T787_ZIELONY', [0, 2600, 0], [.01, .45, .03]), LAMPKA('T787_BIALY', [2600, 2600, 2600], [.75, .75, .72]), LAMPKA('T787_ZOLTY', [2600, 1700, 0], [.75, .5, .01]), LAMPKA('T787_BURSZTYN', [2600, 747, 34], [.679, .195, .009]),
    { name: 'T787_KLIPS', emissiveFactor: [4500, 4500, 4500], pbrMetallicRoughness: { baseColorFactor: [0, 0, 0, 1], metallicFactor: 0, roughnessFactor: .9 }, extensions: TAG },
    { name: 'T787_GASNACA', pbrMetallicRoughness: { baseColorFactor: [.012, .014, .012, 1], metallicFactor: 0, roughnessFactor: .55 } },
    { name: 'T787_PODLOGA', pbrMetallicRoughness: { baseColorFactor: [.0252, .0272, .0279, 1], metallicFactor: 0, roughnessFactor: .494 } },
    /* zmierzone z tekstur swiecenia przyciskow gry: zwykly napis #FFB668, bursztyn #D77A18 */
    /* poprawione wedlug zdjecia: NORM z gry 196,159,122, a nasz ARMED wychodzil 223,168,89 */
    LAMPKA('T787_CIEPLY', [1950, 1077, 700], [.562, .311, .202]),
    { name: 'T787_METAL', pbrMetallicRoughness: { baseColorFactor: [.42, .42, .42, 1], metallicFactor: .6, roughnessFactor: .4 } },
    ...[['BIALY', [.60, .60, .57], .50], ['CIEMNY', [.045, .047, .05], .55], ['GUMA', [.016, .016, .017], .85], ['ZOLTY', [.68, .36, .015], .5]].map(([n, k, r]) => ({ name: 'T787_GPU_' + n, pbrMetallicRoughness: { baseColorFactor: [...k, 1], metallicFactor: 0, roughnessFactor: r } })), LAMPKA('T787_GPU_EKRAN', [30, 60, 40], [.05, .12, .07]),
    /* RAT: szczotkowane aluminium piasty, gladki lakier nogi, lopat i klapy, matowa czerwien obramowania */
    { name: 'T787_RAT_ALU', pbrMetallicRoughness: { baseColorFactor: [.72, .73, .74, 1], metallicFactor: 1, roughnessFactor: .44 } }, { name: 'T787_RAT_LAKIER', pbrMetallicRoughness: { baseColorFactor: [.68, .68, .66, 1], metallicFactor: 0, roughnessFactor: .40 } },
    { name: 'T787_RAT_CZERWONY', pbrMetallicRoughness: { baseColorFactor: [.42, .014, .012, 1], metallicFactor: 0, roughnessFactor: .45 } }, { name: 'T787_RAT_WNEKA', pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 1], metallicFactor: 0, roughnessFactor: .9 } },
    { name: 'T787_CZARNE', pbrMetallicRoughness: { baseColorFactor: [.004, .004, .004, 1], metallicFactor: 0, roughnessFactor: .9 } },
    /* okienko i twarz przycisku gry: tekstura ma .0153 i .0252, ale tez przyciemnienie zaglebien (ok. .75 i .6), ktorego bez tekstury nie da sie podac, wiec kolor jest ciemniejszy */
    { name: 'T787_OKNO', pbrMetallicRoughness: { baseColorFactor: [.008, .008, .008, 1], metallicFactor: 0, roughnessFactor: .651 } }, { name: 'T787_PRZYCISK', pbrMetallicRoughness: { baseColorFactor: [.022, .022, .022, 1], metallicFactor: 0, roughnessFactor: .478 } },
    ...[['BRAZ', [.2, .155, .11]], ['CZARNY', [.012, .011, .01]], ['SKRZ', [.085, .066, .048]]].map(([n, k]) => ({ name: 'T787_PTAK_' + n, pbrMetallicRoughness: { baseColorFactor: [...k, 1], metallicFactor: 0, roughnessFactor: .85 } })),
    { name: 'T787_GPU_OCYNK', pbrMetallicRoughness: { baseColorFactor: [.42, .44, .45, 1], metallicFactor: .55, roughnessFactor: .48 } }, { name: 'T787_GPU_CZERWONY', pbrMetallicRoughness: { baseColorFactor: [.5, .018, .014, 1], metallicFactor: 0, roughnessFactor: .4 } }, { name: 'T787_GPU_POMARANCZ', pbrMetallicRoughness: { baseColorFactor: [.85, .22, .008, 1], metallicFactor: 0, roughnessFactor: .25 } }, { name: 'T787_GPU_NIEBIESKI', pbrMetallicRoughness: { baseColorFactor: [.01, .07, .24, 1], metallicFactor: 0, roughnessFactor: .4 } },
    /* szklo dzwigni pozarowych: ten sam rodzaj materialu co szybka HUD w modelu gry, bez tekstur, przydymione */
    { name: 'T787_SZKLO', alphaMode: 'BLEND', pbrMetallicRoughness: { baseColorFactor: [.014, .012, .012, .58], metallicFactor: 0, roughnessFactor: .08 }, extensions: { ASOBO_material_draw_order: { drawOrderOffset: 3 }, ASOBO_material_glass_v2: {} } }, LAMPKA('T787_CZERWONE_C', [1500, 0, 0], [.12, .002, .001]),
    /* w pozarze swieci cala glowica (uzytkownik, 2026-12-29); zwykla przezroczystosc zamiast szkla gry, bo o swieceniu tamtego nic nie wiemy */
    { name: 'T787_SZKLO_C', alphaMode: 'BLEND', emissiveFactor: [330, 2, 0], pbrMetallicRoughness: { baseColorFactor: [.16, .003, .002, .56], metallicFactor: 0, roughnessFactor: .08 }, extensions: { ASOBO_material_draw_order: { drawOrderOffset: 2 } } },
    /* dioda z czerwonego, mlecznego tworzywa; zapalona jasna, rozowo-czerwona; poswiata = nakladajace sie, prawie przezroczyste krazki */
    { name: 'T787_DIODA', pbrMetallicRoughness: { baseColorFactor: [.34, .022, .016, 1], metallicFactor: 0, roughnessFactor: .28 } }, LAMPKA('T787_DIODA_C', [2600, 270, 130], [.8, .1, .05]),
    { name: 'T787_POSWIATA', alphaMode: 'BLEND', emissiveFactor: [1600, 60, 15], pbrMetallicRoughness: { baseColorFactor: [.3, .004, .002, .09], metallicFactor: 0, roughnessFactor: 1 }, extensions: { ASOBO_material_draw_order: { drawOrderOffset: 1 } } },
    /* _N: ta sama barwa co bez _N, ale rozswietla sie po najechaniu myszka (L:MOD787_NAJ w dodatki_modelu.mjs) */
    { name: 'T787_PRZYCISK_N', emissiveFactor: [300, 380, 500], pbrMetallicRoughness: { baseColorFactor: [.022, .022, .022, 1], metallicFactor: 0, roughnessFactor: .478 } }, { name: 'T787_METAL_N', emissiveFactor: [500, 620, 800], pbrMetallicRoughness: { baseColorFactor: [.42, .42, .42, 1], metallicFactor: .6, roughnessFactor: .4 } },
    { name: 'T787_CIEMNE_N', emissiveFactor: [300, 380, 500], pbrMetallicRoughness: { baseColorFactor: [.031, .031, .032, 1], metallicFactor: 0, roughnessFactor: .6 } }, { name: 'T787_CHROM', pbrMetallicRoughness: { baseColorFactor: [.66, .65, .62, 1], metallicFactor: .85, roughnessFactor: .3 } },
    { name: 'T787_CHROM_N', emissiveFactor: [500, 620, 800], pbrMetallicRoughness: { baseColorFactor: [.66, .65, .62, 1], metallicFactor: .85, roughnessFactor: .3 } }, { name: 'T787_MOSIADZ', pbrMetallicRoughness: { baseColorFactor: [.30, .26, .19, 1], metallicFactor: .9, roughnessFactor: .38 } },
    /* kabina: barwy odczytane z tekstur gry (scianka kokpitu #A0A1A4, scianka kabiny #C6C4C3, firanka #18173F) */
    { name: 'T787_KD_SZARY', pbrMetallicRoughness: { baseColorFactor: [.352, .352, .370, 1], metallicFactor: 0, roughnessFactor: .6 } }, { name: 'T787_KD_JASNY', pbrMetallicRoughness: { baseColorFactor: [.565, .555, .545, 1], metallicFactor: 0, roughnessFactor: .55 } },
    { name: 'T787_FIRANKA', pbrMetallicRoughness: { baseColorFactor: [.0095, .0085, .0505, 1], metallicFactor: 0, roughnessFactor: .9 } }, { name: 'T787_KAP', emissiveFactor: [4500, 4500, 4500], pbrMetallicRoughness: { baseColorFactor: [0, 0, 0, 1], metallicFactor: 0, roughnessFactor: .2 }, extensions: TAG },
    /* plomienie: jasnosc na oko, zeby bylo je widac w sloncu */
    { name: 'T787_OGIEN', alphaMode: 'BLEND', emissiveFactor: [8000, 8000, 8000], pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 1], metallicFactor: 0, roughnessFactor: 1 }, extensions: { ASOBO_material_draw_order: { drawOrderOffset: 2 } } },
    /* mgla paliwa: sama nie swieci, w nocy ma byc ciemna */
    { name: 'T787_SMUGA', alphaMode: 'BLEND', pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 1], metallicFactor: 0, roughnessFactor: 1 } },
    { name: 'T787_OGIEN_NOC', alphaMode: 'BLEND', emissiveFactor: [600, 600, 600], pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 1], metallicFactor: 0, roughnessFactor: 1 }, extensions: { ASOBO_material_draw_order: { drawOrderOffset: 2 } } },
    { name: 'T787_DYM', alphaMode: 'BLEND', pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 1], metallicFactor: 0, roughnessFactor: 1 } },
    /* dzwigienki przelacznikow: srednie zmierzone na przelacznikach gry (LIGHTING_Switch_*, FlightDirector, STAB_TRIM, 2026-12-30), cien w teksturze mod787_przel */
    { name: 'T787_PRZEL', pbrMetallicRoughness: { baseColorFactor: [.712, .712, .712, 1], metallicFactor: .73, roughnessFactor: .27 } },
    { name: 'T787_RAT_KLAPA', pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 1], metallicFactor: 0, roughnessFactor: 1 } });
  /* ruch: { osie: [{ name, dzieci, os }], klipy: [{ name, os, path, wart }] }. Os = pusty wezel w srodku ukladu, dzieci wisza na nim. Klip trwa 100 klatek po 1/30 s, tak jak ANIM_LENGTH 100. */
  /* czesc poza osiami zostalaby w miejscu, gdy reszta sie rusza (0.9.15: biale litery dzwigni) */
  if (ruch) { const w = new Set(ruch.osie.flatMap(o => o.dzieci)), zle = nodes.filter(n => !w.has(n.name) && !/^T787_RAT_(WNEKA|OBRAMOWANIE|USZCZELKA)$/.test(n.name)).map(n => n.name); if (zle.length) throw Error('czesci bez osi: ' + zle); }
  const animations = [], AN = [], widoki = []; let an = 0; const szuk = q => { const i = nodes.findIndex(n => n.name === q); if (i < 0) throw Error('ruch: nie ma czesci ' + q); return i; }, dziecko = new Set();
  if (ruch) {
    for (const o of ruch.osie) nodes.push({ name: o.name, ...(o.translation ? { translation: o.translation } : {}), ...(o.rotation ? { rotation: o.rotation } : {}), extensions: { ASOBO_unique_id: { id: o.name } } });
    for (const o of ruch.osie) if (o.dzieci.length) nodes[szuk(o.name)].children = o.dzieci.map(szuk).map(i => (dziecko.add(i), i));
    const kl = (dane, type, name) => { const n = dane[0].length, B = Buffer.alloc(dane.length * n * 4); dane.forEach((q, i) => q.forEach((x, k) => B.writeFloatLE(x, (i * n + k) * 4))); const f = dane.map(q => Math.fround(q[0]));
      acc.push({ bufferView: 2 + widoki.length, byteOffset: 0, componentType: 5126, count: dane.length, type, ...(type === 'SCALAR' ? { min: [Math.min(...f)], max: [Math.max(...f)] } : {}), name: 'accessorAnimation' + name }); widoki.push({ buffer: 0, byteOffset: vo + io + an, byteLength: B.length, name: 'bufferViewAnimationFloat' + type[0] + type.slice(1).toLowerCase() }); AN.push(B); an += B.length; return acc.length - 1; };
    for (const k of ruch.klipy) { if (k.kanaly) { /* jeden klip rusza kilkoma osiami */ const channels = [], samplers = []; for (const c of k.kanaly) { channels.push({ sampler: samplers.length, target: { node: szuk(c.os), path: c.path } }); samplers.push({ input: kl(c.wart.map((_, i) => [i / (c.wart.length - 1) * 100 / 30]), 'SCALAR', 'Input'), output: kl(c.wart, 'VEC4', 'Rotations'), interpolation: 'LINEAR' }); } animations.push({ name: k.name, channels, samplers }); continue; } const input = kl(k.wart.map((_, i) => [i / (k.wart.length - 1) * 100 / 30]), 'SCALAR', 'Input'), output = kl(k.wart, k.path === 'rotation' ? 'VEC4' : 'VEC3', k.path === 'rotation' ? 'Rotations' : 'Translations');
      animations.push({ name: k.name, channels: [{ sampler: 0, target: { node: szuk(k.os), path: k.path } }], samplers: [{ input, output, interpolation: 'LINEAR' }] }); }
  }
  const wyr = Buffer.alloc((4 - io % 4) % 4); if (widoki.length && wyr.length) widoki.forEach(w => { w.byteOffset += wyr.length; });
  /* pudelko calego modelu musi obejmowac czesci przesuniete razem z podstawa */
  const baza = ruch && ruch.osie.find(o => o.translation); if (baza) for (let k = 0; k < 3; k++) { gmin[k] = baza.translation[k] - .13; gmax[k] = baza.translation[k] + .13; }
  if (ruch && ruch.pudelko) for (let k = 0; k < 3; k++) { gmin[k] = ruch.pudelko[0][k]; gmax[k] = ruch.pudelko[1][k]; }
  const bin = Buffer.concat([...V, ...I, ...(widoki.length ? [wyr, ...AN] : [])]);
  /* tekst: { nazwa: 'mod787_gpu', maty: [...] } - wspolna para tekstur mnozona przez barwe materialu; gdy gra jej nie znajdzie, zostaje sama barwa */
  const PARY = tekst ? [tekst, ...(tekst.druga ? [tekst.druga] : [])] : []; /* druga: osobna para tekstur dla innych materialow tego samego modelu */
  for (const [i, p] of PARY.entries()) for (const m of materials) if (p.maty.some(q => m.name === 'T787_' + q)) m.pbrMetallicRoughness = { ...m.pbrMetallicRoughness, baseColorTexture: { index: i * 2 }, metallicRoughnessTexture: { index: i * 2 + 1 } }, m.occlusionTexture = { index: i * 2 + 1 }, /^T787_OGIEN/.test(m.name) && (m.emissiveTexture = { index: 0 });
  const obrazy = tekst ? { images: PARY.flatMap(p => ['ALBD', 'COMP'].map(q => [p, q])).map(([p, q]) => ({ uri: `${p.nazwa.toUpperCase()}_${q}.PNG.KTX2`, extras: 'ASOBO_image_converted_meta' })), textures: PARY.flatMap((_, i) => [i * 2, i * 2 + 1]).map(source => ({ extensions: { MSFT_texture_dds: { source } } })) } : {};
  return { bin, trojkaty: tr, gltf: { asset: { version: '2.0', generator: 'mod787', extensions: { ASOBO_asset_optimized: { BoundingBoxMax: gmax, BoundingBoxMin: gmin, MajorVersion: 4, MinorVersion: 8, UseCheckerboardMaterialForMissingTextures: !tekst, UseOnlyFilenameForImageURI: true }, ASOBO_normal_map_convention: { tangent_space_convention: 'DirectX' } } }, extensionsUsed: ['ASOBO_normal_map_convention', 'ASOBO_unique_id', 'ASOBO_tags', ...(tekst ? ['MSFT_texture_dds'] : []), 'ASOBO_asset_optimized', ...(pola.length ? ['ASOBO_material_invisible', 'ASOBO_material_draw_order', 'ASOBO_material_glass_v2'] : [])], scene: 0, scenes: [{ nodes: nodes.map((_, i) => i).filter(i => !dziecko.has(i)) }], nodes, meshes, materials, ...obrazy, accessors: acc, ...(animations.length ? { animations } : {}),
    bufferViews: [{ name: 'BufferViewVertexND', buffer: 0, byteOffset: 0, byteLength: vo, byteStride: 36, target: 34962 }, { name: 'BufferViewIndexU16', buffer: 0, byteOffset: vo, byteLength: io, target: 34963 }, ...widoki], buffers: [{ uri: nazwa, byteLength: bin.length }] } };
}
