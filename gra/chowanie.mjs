/* Chowa martwe czesci kokpitu gry, ktore zastepujemy ruchomymi. Udokumentowany mechanizm [MERGE_MODEL] w attached_objects.cfg: nasz plik bez zadnej siatki dokleja do istniejacych klipow gry staly tor,
   ktory trzyma wezel gry w srodku pulpitu. Modelu gry nie kopiujemy ani nie zmieniamy. Zasady laczenia: docs.flightsimulator.com, Submodel Merging.
   - ten sam wezel poznaje sie po ASOBO_unique_id, a w kazdym poziomie szczegolow ma on inny przedrostek (x1_, x2_, x3_; najdokladniejszy model jest zablokowany, wiec podajemy dwa mozliwe);
   - wezel, ktorego nie ma, powstaje pusty i niczemu nie szkodzi; siatka w obu plikach przerwalaby laczenie, dlatego nie mamy zadnej.
   - bez znacznika ASOBO_asset_optimized gra odrzuca caly kokpit (0.9.8); z nim proba w grze sie udala (2026-12-29).
   Polozenia i obroty odczytane z modelu gry. */
import fs from 'node:fs';
import { TESTOWE } from './lampki.mjs';
/* przyciski sufitu: polozenia i obroty z modelu gry, wszystkie wisza na HIPS, bez dzieci i animacji wlasnych */
const SUFIT = JSON.parse(fs.readFileSync(new URL('../model/gra24/sufit_przyciski.json', import.meta.url), 'utf8')), PRZYCISKI = SUFIT.przyciski;
export const GNIAZDA = SUFIT.gniazda, WASKIE_POZ = SUFIT.waskie;
export const SCHOWANE = {
  ...Object.fromEntries(TESTOWE.map(q => { const p = PRZYCISKI.find(x => x.wezel === q.wezel); if (!p || p.rodzic !== 'HIPS') throw Error('sufit: ' + q.wezel); return ['TB_' + q.nr, { wezel: q.wezel, translation: p.translation, rotation: p.rotation }]; })),
  /* 13 waskich lampek i osobna naklejka C2 */
  ...Object.fromEntries(WASKIE_POZ.map((q, i) => ['WL_' + i, { wezel: q.wezel, translation: q.translation, rotation: q.rotation }])), WL_C2: { wezel: 'Decal_Btn_ovhd_HYD_elecC2_fault', translation: [.07530689, 1.84008789, 25.6951447] },
  DZW_1: { wezel: 'SAFETY_Knob_Discharge_1', translation: [.03506791, .806906, 25.6502113], rotation: [0, 0, .7071068, .7071067] },
  DZW_2: { wezel: 'SAFETY_Knob_Discharge_2', translation: [-.03487519, .806906, 25.6502113], rotation: [0, 0, .7071068, .7071067] },
  DZW_3: { wezel: 'SAFETY_Knob_Discharge_3', translation: [-.04765415, 2.0096097, 25.41888], rotation: [.120904095, .120917387, -.6966936, .696691632] },
  LTS: { wezel: 'LIGHTING_Switch_Master', translation: [-.158751845, 1.78875852, 25.8616142] },
  ALTG: { wezel: 'switch_main_panel_altGear', translation: [-0.0266804211,1.04701471,26.3308678] },
  EP_8: { wezel: 'ELECTRICAL_Switch_ExternalPower_FWD_1', translation: [0.349258, 1.843109, 25.65668], rotation: [0.98439029, -0.03575259, -0.00630339, -0.17221472] },
  EP_9: { wezel: 'ELECTRICAL_Switch_ExternalPower_FWD_2', translation: [0.323112, 1.844774, 25.65716], rotation: [0.98439029, -0.03575259, -0.00630339, -0.17221472] },
  EP_10: { wezel: 'ELECTRICAL_Switch_ExternalPower_AFT', translation: [0.230455, 1.850937, 25.659878], rotation: [0.98438953, -0.03573839, -0.00637756, -0.17221943] },
  CA_6: { wezel: 'SAFETY_Push_Fire_CargoFwd', translation: [-.112749465, 1.96616626, 25.3455238], rotation: [-.985270441, -1.37419693e-05, 7.279427e-05, .171003446] },
  CA_7: { wezel: 'SAFETY_Push_Fire_CargoAft', translation: [-.148987308, 1.96616673, 25.3455238], rotation: [-.985270441, -1.37419838e-05, 7.279418e-05, .171003446] },
  /* STAB CUTOUT i reczne OUTFLOW VALVE: w grze nieruchome i bez zdarzen. Oba STAB maja w grze skale 0,01; bez niej gra rysowala je w skali 1 jako dwumetrowa kule w kokpicie (0.9.30, zdjecie uzytkownika). Reszta wezlow skali nie ma. */
  STAB_1: { wezel: 'Switch_STAB_TRIM_2', translation: [.10177017, .908222735, 25.7700367], rotation: [.707106948, 0, 0, .7071066], scale: [.01, .01, .01] }, STAB_2: { wezel: 'Switch_STAB_TRIM_3', translation: [.08298886, .908446, 25.7699337], rotation: [.707106948, 0, 0, .7071066], scale: [.01, .01, .01] },
  OUTF_1: { wezel: 'Knob_side_panel_J_005', translation: [-.2371139, 1.820441, 25.7621956] }, OUTF_2: { wezel: 'PRESSURIZATION_Switch_Mode_2', translation: [-.287869573, 1.81752586, 25.7611237] },
  JET: { wezel: 'Knob_ovhd_G_004', translation: [-.1123077, 1.88957608, 25.5756989] },
  AURAL: { wezel: 'Btn_pedestal_aural_cancel', translation: [-.0429878235, .84529376, 25.6063881] },
  /* przyciski TEST. TEST baterii holowania wisi w grze pod osobnym wezlem najwyzszego poziomu, ktorego gra sama nie rusza; chowamy ten wezel, a przycisk znika razem z nim (do 0.9.32 lezal pod naszym polem i dalo sie go kliknac pod katem). */
  PT_TOW: { wezel: 'Dummy_Btn_ovhd_towing_battTest', korzen: true, translation: [.15290989, 2.006824, 25.2591667], rotation: [.006195169, -.147840291, .988991439, .000926090346] },
  /* lampki ENG BTL 1 i 2 DISCH miedzy dzwigniami */
  BTL_1: { wezel: 'Btn_pedestal_X_001', translation: [0.0192475319, 0.838471353, 25.715292] }, BTL_2: { wezel: 'Btn_pedestal_X_002', translation: [-0.0192475319, 0.838471353, 25.715292] },
  PT_POZAR: { wezel: 'Btn_ovh_cargoFire_test', translation: [-.09986153, 1.94692159, 25.3983822], rotation: [-.8389607, .09323745, -.514111161, .152123] },
  FD_1: { wezel: 'AUTOPILOT_Switch_FlightDirector_1', translation: [.192250326, 1.36379528, 26.1557541], rotation: [-.173648208, 0, 0, .9848078] },
  FD_2: { wezel: 'AUTOPILOT_Switch_FlightDirector_2', translation: [-.192255735, 1.36379528, 26.1558113], rotation: [-.173648208, 0, 0, .9848078] } };
/* Kryjowka w stateczniku pionowym (uzytkownik, 2026-12-29): pod podloga kokpitu czesci bylo widac w przednim nadkolu. Srodek [0; 5; -31,3], statecznik ma tam 0,8-0,9 m szerokosci (zmierzone z kadluba).
   Gra nie dociaga wezla do konca: nasze trzy klipy usredniaja sie z poza spoczynkowa, wiec wezel przechodzi dokladnie 3/4 drogi (zgadza sie ze zdjeciem uzytkownika). Cel toru jest wiec policzony osobno dla kazdego wezla: (kryjowka - 1/4 miejsca) / (3/4).
   srodek = przesuniecie srodka siatki wzgledem wezla, zeby duze rzeczy (drzwi, firanki) staly rowno w osi statecznika. */
const KRYJOWKA = [0, 5, -31.3], DROGA = .75, PRZEDR = ['', 'x0_', 'x1_', 'x2_', 'x3_'];
/* Dwa przyciski, ktorymi klikamy (STUK w lampki.mjs), chowamy tylko 6 cm w glab panelu, za nasze przyciski: gra wyzwala klik ich animacja, wiec spod podlogi bylo go slabo slychac (uzytkownik, 2026-12-29). */
const BLISKO = ['Btn_ovh_passOxy', 'Btn_ovh_ccrRese_L'];
const kryjowka = ({ wezel, translation: t, rotation: [x, y, z, w] = [0, 0, 0, 1], srodek = [0, 0, 0] }) => { if (!BLISKO.includes(wezel)) return KRYJOWKA.map((q, k) => (q - srodek[k] - (1 - DROGA) * t[k]) / DROGA); const n = [2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w)], s = n[1] < 0 ? -1 : 1; /* w glab = od pilota, czyli do gory */ return t.map((q, k) => q + n[k] * s * .06); };
/* klipy gry odtwarzane caly czas i ich dlugosc w sekundach; trzy, na wypadek gdyby ktorys nie byl uzywany. Zadnego waznego: kompas, trymer, wycieraczki. */
const KLIPY = [['INSTRUMENT_Dial_Compass', 1.2], ['HANDLING_Knob_RudderTrim', .0333333351], ['SAFETY_KNOB_WIPERS_LEFT', .1]];
/* firanki gry, osobno dla kazdej czesci kabiny; miejsca wezlow z modelu gry. Klipy: drzwi 1L-3L, bo te sa we wszystkich czesciach kabiny i trwaja po sekundzie. */
const WEZLY_FIR = { CabinBusiness_Curtain_01: [.54491204, 1.47604394, 23.2264843], CabinBusiness_Curtain_02: [0, 1.48927176, 21.2967339], CabinBusiness_Curtain_03: [0, 1.48927164, 21.2967339], CabinBusiness_Curtain_04: [1.18550491, 1.47930038, 8.134921], CabinBusiness_Curtain_05: [1.18550491, 1.47930038, 8.134921], CabinPremium_Curtain_03: [0, 1.49159658, 5.49449], CabinPremium_Curtain_04: [0, 1.49159658, 5.49449], CabinPremiun_Curtain_01: [0, 2.59923172, 5.177048], CabinPremiun_Curtain_02: [0, 2.59923172, 5.177048], CabinEconomy_Part_01_Curtain_01: [0, 1.55999982, -9.757999], CabinEconomy_Part_01_Curtain_02: [0, 1.55999982, -9.757999], CabinEconomy_Part_02_Curtain_01: [0, 2.55848646, -26.6929016], CabinEconomy_Part_02_Curtain_02: [0, 2.55848646, -26.6929016] };
const KLIPY_KAB = ['Cabin787_Door_L_Open_01', 'Cabin787_Door_L_Open_02', 'Cabin787_Door_L_Open_03'].map(n => [n, 1]);
/* Firanki gry zostaja na swoim miejscu, ale w skali 0,0001 (ulamek milimetra). Laczenie modeli bierze skale z naszego pliku: przekonalismy sie przy STAB CUTOUT, gdy brak wpisu powiekszyl przelacznik stukrotnie.
   Do 0.9.45 lezaly pod podloga: gra przesuwala je inaczej, niz zakladalismy, wiec wystawaly dolem przy pierwszych drzwiach i bylo je widac w luku (uzytkownik, 2026-12-30). Gdyby gra skali nie przyjela, firanka stoi tam, gdzie stala w grze. */
export const SKALA_FIR = 1e-4;
export const chowanieFiranek = (uri, F) => chowanie(uri, Object.fromEntries(F.map(q => ['FIR_' + q.nr, { wezel: q.wezel, translation: WEZLY_FIR[q.wezel], cel: WEZLY_FIR[q.wezel], scale: [SKALA_FIR, SKALA_FIR, SKALA_FIR] }])), KLIPY_KAB);
/* Od 0.9.58 takze czesci kokpitu maja skale 0,0001: ile drogi do kryjowki przejda, zalezy od tego, ile klipow gra akurat miesza, i u uzytkownika znowu wisialy za statecznikiem (zdjecie, 2026-12-30). Kryjowka zostaje na wypadek, gdyby gra skali nie przyjela. Dwa przyciski z BLISKO bez zmian, bo nimi klikamy. */
export function chowanie(uri, SCHOWANE_ = SCHOWANE, KLIPY_ = KLIPY) {
  const nodes = [{ name: 'HIPS', children: [], extensions: { ASOBO_unique_id: { id: 'HIPS' } } }], B = [], accessors = [], bufferViews = []; let o = 0;
  const dane = (w, type, name) => { const n = w[0].length, b = Buffer.alloc(w.length * n * 4); w.forEach((q, i) => q.forEach((x, k) => b.writeFloatLE(x, (i * n + k) * 4)));
    accessors.push({ bufferView: bufferViews.length, byteOffset: 0, componentType: 5126, count: w.length, type, ...(type === 'SCALAR' ? { min: [Math.fround(w[0][0])], max: [Math.fround(w[w.length - 1][0])] } : {}), name }); bufferViews.push({ buffer: 0, byteOffset: o, byteLength: b.length, name: 'bufferViewAnimationFloat' + ({ SCALAR: 'Scalar', VEC4: 'Vec4' }[type] || 'Vec3') }); B.push(b); o += b.length; return accessors.length - 1; };
  const gdzie = [], obroty = [], KORZEN = [0], cele_w = [];
  for (const k in SCHOWANE_) for (const p of PRZEDR) { const { wezel, translation, rotation, korzen } = SCHOWANE_[k], scale = BLISKO.includes(wezel) ? null : [SKALA_FIR, SKALA_FIR, SKALA_FIR]; (korzen ? KORZEN : nodes[0].children).push(nodes.length); cele_w.push(nodes.length); gdzie.push(SCHOWANE_[k].cel || kryjowka(SCHOWANE_[k])); obroty.push(SCHOWANE_[k].obrot); nodes.push({ name: `MOD787_${p}${k}`, translation, ...(rotation ? { rotation } : {}), ...(scale ? { scale } : {}), extensions: { ASOBO_unique_id: { id: p + wezel } } }); }
  const cele = [...new Set(gdzie.map(q => q.join()))], cel = cele.map(q => { const w = q.split(',').map(Number); return dane([w, w], 'VEC3', 'accessorAnimationTranslations'); });
  const ob = obroty.map(q => q && dane([q, q], 'VEC4', 'accessorAnimationRotations'));
  const animations = KLIPY_.map(([name, sek]) => { const input = dane([[0], [sek]], 'SCALAR', 'accessorAnimationInput'), z = ob.map((q, i) => i).filter(i => ob[i] !== undefined); return { name, channels: [...cele_w.map((node, i) => ({ sampler: cele.indexOf(gdzie[i].join()), target: { node, path: 'translation' } })), ...z.map((i, k) => ({ sampler: cel.length + k, target: { node: cele_w[i], path: 'rotation' } }))], samplers: [...cel, ...z.map(i => ob[i])].map(output => ({ input, output, interpolation: 'LINEAR' })) }; });
  const bin = Buffer.concat(B);
  return { bin, gltf: { asset: { version: '2.0', generator: 'mod787', extensions: { ASOBO_asset_optimized: { MajorVersion: 4, MinorVersion: 8, UseCheckerboardMaterialForMissingTextures: true, UseOnlyFilenameForImageURI: true }, ASOBO_normal_map_convention: { tangent_space_convention: 'DirectX' } } }, extensionsUsed: ['ASOBO_normal_map_convention', 'ASOBO_unique_id', 'ASOBO_asset_optimized'], scene: 0, scenes: [{ nodes: KORZEN }], nodes, animations, accessors, bufferViews, buffers: [{ uri, byteLength: bin.length }] } };
}
