/* Test systemu pozarowego, test masek tlenowych i drukarka. Dziala w przyrzadzie tabletu; pola klikania, lampki i papier: gra/buduj.mjs.
   Przebieg testu pozaru (opis szkoleniowy 787, dokumentacja/testy-pozar-tlen.md): trzymasz przycisk, FIRE TEST IN PROG, dzwonek i czerwone lampki, na koncu FIRE TEST PASS; po puszczeniu wszystko gasnie.
   CZAS_TESTU, predkosc papieru i dlugosc blysku krzyza: na oko, zrodla ich nie podaja. */
(function (g) {
  if (g.SYS787 && g.SYS787.stop) g.SYS787.stop();
  var CZAS_TESTU = 8000, MAKS = 60000, SEG = 40, WIERSZY = 46, KOL = 70, t = null, zegar = 0;
  function L(n) { try { return g.SimVar.GetSimVarValue('L:MOD787_' + n, 'number') || 0; } catch (e) { return 0; } }
  function A(n, j) { try { return g.SimVar.GetSimVarValue(n, j || 'number') || 0; } catch (e) { return 0; } }
  var mam = {}; function U(n, w) { if (mam[n] === w) return; mam[n] = w; try { g.SimVar.SetSimVarValue('L:MOD787_' + n, 'number', w); } catch (e) {} }
  function K(n, w) { try { g.SimVar.SetSimVarValue('K:' + n, 'number', w); } catch (e) {} }
  function prad() { return A('ELECTRICAL MAIN BUS VOLTAGE', 'volts') > 20; }

  /* System pozarowy (materialy szkolne 787, 2026-12-29): wykrywanie i lampki ida z baterii glownej, wiec wystarcza wlaczona bateria; naboje butli wisza na hot battery bus, wiec dzialaja nawet przy wylaczonej baterii, byle nie byla rozladowana. */
  function naBaterii() { return A('ELECTRICAL BATTERY VOLTAGE:1', 'volts') > 20; }
  function pozPrad() { return prad() || (A('ELECTRICAL MASTER BATTERY:1', 'bool') > .5 && naBaterii()); }
  function butPrad() { return prad() || naBaterii(); }

  /* EICAS: ta sama szyna zdarzen, ktorej uzywaja ekrany 787 */
  var szyna = null, gotowa = false, nrBus = Math.floor(Math.random() * 9e15), czeka = [];
  function pub(temat, dane) {
    if (!gotowa) return void czeka.push([temat, dane]);
    try { szyna.send('wt.eb.evt', { busId: nrBus, packagedId: Math.floor(Math.random() * 1e9), data: [{ topic: temat, data: dane, isCached: false }] }); } catch (e) {}
  }
  function eicas(id, napis, tak, poziom) { /* poziom: 0 Warning, 1 Caution, 2 Advisory, 3 zwykla informacja */
    var u = 'mod787-' + id; if (tak) pub('cas_register_alert', { uuid: u, message: napis, inhibitedBy: [''] });
    pub(tak ? 'cas_activate_alert' : 'cas_deactivate_alert', { key: { uuid: u }, priority: poziom === undefined ? 3 : poziom });
  }

  /* dzwieki: z panelu html gra nic nie wypuszcza na glosnik (zmierzone), wiec gra je sama z sound.xml, gdy zmienna DZ_* = 1 */
  var konce = {};
  function graj(n, petla) { if (n === 'dzwonek' && aural) return; konce[n] = petla ? 0 : zegar + 700; U('DZ_' + n.toUpperCase(), 1); }
  function cisza(n) { konce[n] = 0; U('DZ_' + n.toUpperCase(), 0); }
  function jednorazowe() { for (var n in konce) if (konce[n] && zegar > konce[n]) cisza(n); }

  /* --- AURAL CANCEL: bursztynowe CANCEL i advisory AURAL CANCELED. Wycisza nasz dzwonek; glosow samej gry nie wylacza. --- */
  var aural = false, lk = {}, lkT = {};
  /* gra potrafi zglosic jedno klikniecie dwa razy (0.9.6: test lampek wlaczal sie i od razu gasl), wiec drugie w ciagu 0,3 s pomijamy */
  function nacis(n) { var w = L('KL_' + n), r = lk[n] !== undefined && w !== lk[n]; lk[n] = w; if (r && zegar - (lkT[n] || -1e9) < 300) return false; if (r) lkT[n] = zegar; return r; }
  /* nowy pozar albo test kasuje wyciszenie: do 0.9.29 raz wcisniety CANCEL uciszal dzwonek na zawsze (uzytkownik, 2026-12-29) */
  function odcisz() { if (aural) { aural = false; eicas('aural', '', false, 2); } }
  function auralne() { if (!nacis('AURAL')) return; if (!prad()) return; aural = !aural; eicas('aural', 'AURAL CANCELED', aural, 2); }

  /* --- gaszenie ladowni: ARM uzbraja, DISCH dziala tylko po uzbrojeniu; butle sa jednorazowe. Napelnianie na postoju po 60 s to nasze uproszczenie zamiast mechanika. --- */
  var arm = { PRZOD: false, TYL: false }, butle = true, postoj = 0;
  function ladownie() {
    ['PRZOD', 'TYL'].forEach(function (k) { if (nacis('ARM_' + k)) arm[k] = !arm[k]; });
    var uz = arm.PRZOD || arm.TYL, pr = pozPrad();
    if (nacis('DISCH') && uz && butle && butPrad()) { butle = false; eicas('cargo-disch', 'BOTTLE DISCH CARGO', true, 2); ['PRZOD', 'TYL'].forEach(function (k) { if (arm[k] && wlasne[k]) gasnie[k] = zegar + 30000; }); }
    if (!butle && !uz && A('SIM ON GROUND', 'bool') && !A('GENERAL ENG COMBUSTION:1', 'bool') && !A('GENERAL ENG COMBUSTION:2', 'bool')) { if (!postoj) postoj = zegar; if (zegar - postoj > 60000) { butle = true; postoj = 0; eicas('cargo-disch', '', false, 2); } } else postoj = 0;
    /* ARMED ma wlasne okienko nad czerwonym FWD/AFT, wiec nie znika przy pozarze */
    ['PRZOD', 'TYL'].forEach(function (k) { U('ARM_' + k, arm[k] ? 1 : 0); U('LS_ARM_' + k, (arm[k] || lts) && pr ? 1 : 0); }); U('LS_DISCH', (!butle || lts) && pr ? 1 : 0); U('LS_AURAL', (aural || lts) && prad() ? 1 : 0);
  }

  /* --- przelacznik swiatel: klikniecie wlacza i wylacza test. L:XMLVAR_LTS_Test czytaja tez szablony lampek gry. --- */
  var lts = false;
  function ltsJest() { try { return g.SimVar.GetSimVarValue('L:XMLVAR_LTS_Test', 'number') > .5; } catch (e) { return false; } }
  /* TEST w gore, AUTO w srodku, BRT w dole (zawsze pelna jasnosc; opisy odczytane ze zdjecia panelu): gorna polowa dzwigienki przestawia o jedno w gore, dolna o jedno w dol */
  var brt = false;
  function lampki() {
    lts = ltsJest(); var gora = nacis('LTS_G'), dol = nacis('LTS_D'), byl = lts; if (gora) { if (brt) brt = false; else lts = true; } else if (dol) { if (lts) lts = false; else brt = true; }
    if (lts !== byl) try { g.SimVar.SetSimVarValue('L:XMLVAR_LTS_Test', 'number', lts ? 1 : 0); } catch (e) {}
    U('LTS_BRT', brt ? 1 : 0);
  }

  /* --- dzwignie pozarowe (1 L, 2 R, 3 APU) ---
     W samolocie odblokowuje je pozar, FUEL CONTROL na CUTOFF albo przycisk pod dzwignia; tu klikniecie robi to razem z wyciagnieciem. Wyciagnieta odcina paliwo silnika, przekrecenie w lewo rozladowuje butle 1, w prawo butle 2.
     Butle silnikowe sa dwie, wspolne dla obu silnikow; APU ma jedna. Po 60 s na ziemi z wylaczonymi silnikami i schowanymi dzwigniami butle sa znowu pelne (nasze uproszczenie). */
  var dz = { 1: { c: 0, r: 0 }, 2: { c: 0, r: 0 }, 3: { c: 0, r: 0 } }, but = { 1: true, 2: true, APU: true }, stoi = 0, kl3 = {}, NAZ = { 1: 'ENG L', 2: 'ENG R', 3: 'APU' };
  /* pozary: silniki maja zmienna w grze (ENG ON FIRE), APU i ladownie sa nasze. W 0.9.50-0.9.52 pozar silnikow trzymal mod; uzytkownik kazal wrocic do zmiennej gry (2026-12-30). sila = ile butli trzeba, gasnie = kiedy ogien zniknie */
  var wlasne = { APU: 0, PRZOD: 0, TYL: 0 }, sila = {}, gasnie = {}, autoAPU = 0;
  /* trzym: przez 2 min po zgaszeniu silnika pilnujemy, zeby gra nie zapalila go z powrotem (uzytkownik, 2026-12-29: po dwoch butlach dalej sie swiecilo) */
  /* butli gry nie ruszamy (do 0.9.49 szlo EXTINGUISH_ENGINE_FIRE): po niej FIRE BOTTLE DISCHARGED:1 zostawalo na 1 i lewy silnik, inaczej niz prawy, nie zapalal sie drugi raz */
  var trzym = {};
  function naOgniu(k) { return A('ENG ON FIRE:' + (k === 'ENG L' ? 1 : 2), 'bool') > .5; }
  function pilnuj() { ['ENG L', 'ENG R'].forEach(function (k, i) { var t = trzym[k]; U('ZGASZONY_' + (i + 1), t ? 1 : 0); if (!t) return; if (zegar > t.do) { delete trzym[k]; return; } if (!naOgniu(k) || zegar < t.n) return; t.n = zegar + 150; t.do = zegar + 120000; /* gra zapala go z powrotem: pilnujemy dalej */
    try { g.SimVar.SetSimVarValue('ENG ON FIRE:' + (i + 1), 'bool', 0); } catch (e) {} }); }
  function pali(k) { return /^ENG/.test(k) ? !trzym[k] && naOgniu(k) : !!wlasne[k] || (k === 'APU' && A('APU ON FIRE DETECTED', 'bool') > .5); }
  function zapal(k) { sila[k] = /^ENG/.test(k) && Math.random() < .35 ? 2 : 1; delete gasnie[k]; delete trzym[k]; if (/^ENG/.test(k)) { try { g.SimVar.SetSimVarValue('ENG ON FIRE:' + (k === 'ENG L' ? 1 : 2), 'bool', 1); } catch (e) {} } else { wlasne[k] = 1; U('OGIEN_' + k, 1); if (k === 'APU') autoAPU = 0; } }
  function zgas(k) { delete sila[k]; if (/^ENG/.test(k)) gasnie[k] = zegar; else { delete gasnie[k]; wlasne[k] = 0; U('OGIEN_' + k, 0); } }
  function butla(i, n) {
    var b = i === 3 ? 'APU' : n; if (!but[b] || !butPrad()) return; but[b] = false; eicas('but-' + b, i === 3 ? 'BOTTLE DISCH APU' : 'BOTTLE ' + n + ' DISCH ENG', true, 2);
    if (pali(NAZ[i])) { sila[NAZ[i]] = (sila[NAZ[i]] || 1) - 1; if (sila[NAZ[i]] <= 0 && !gasnie[NAZ[i]]) gasnie[NAZ[i]] = zegar + 5000; }
  }
  /* naprawa w tablecie napelnia wszystkie butle i kasuje ich komunikaty (uzytkownik, 2026-12-29) */
  function puste() { return oxy || !butle || !but[1] || !but[2] || !but.APU; }
  function napelnij() { podlacz(); [1, 2, 'APU'].forEach(function (b) { if (!but[b]) { but[b] = true; eicas('but-' + b, '', false, 2); } }); if (!butle) { butle = true; eicas('cargo-disch', '', false, 2); } tlenOff(); stoi = postoj = 0; if (apuSam) apuSam.koniec = true; }
  /* APU zgaszony przez pozar albo dzwignie: advisory APU SHUTDOWN zamiast APU COOLDOWN, bo przy takim wylaczeniu studzenia nie ma (materialy szkolne 787). COOLDOWN wlacza sama gra po ruchu przelacznika, wiec przez kilka sekund go zdejmujemy. */
  var apuSam = null;
  function zgasAPU() { if (A('APU PCT RPM', 'percent') <= 5) return; K('APU_OFF_SWITCH', 1); if (!apuSam) { apuSam = { t: zegar, n: 0 }; eicas('apu-shutdown', 'APU SHUTDOWN', true, 2); } }
  function apuPilnuj() {
    if (!apuSam) return;
    if (zegar - apuSam.t < 6000) { if (zegar >= apuSam.n) { apuSam.n = zegar + 500; pub('cas_deactivate_alert', { key: { uuid: 'apu-cool-down' }, priority: 3 }); } }
    else if (!dz[3].c && !pali('APU') && A('APU SWITCH', 'bool') > .5) apuSam.koniec = true; /* pilot uruchamia go znowu */
    if (apuSam.koniec) { apuSam = null; eicas('apu-shutdown', '', false, 2); }
  }
  /* --- gaszenie silnika ---
     Zawor paliwa silnika to w grze ta sama zmienna co galka FUEL CONTROL, wiec zamykanie go przestawialo galke na CUTOFF (uzytkownik, 2026-12-29). Samo zdjecie spalania nie wystarcza, bo automatyczny zaplon odpala silnik z powrotem (SDK i odczyt z gry).
     Dlatego: spalanie 0, po 0,8 s awaria silnika z gry (TOGGLE_ENGINEn_FAILURE, odczyt ENG FAILED), a zawor dopiero, gdy silnik po 8 s dalej pracuje. Powody: 'dzw' = dzwignia pozarowa, 'aw' = awaria z tabletu. */
  var powody = { 1: {}, 2: {} }, gas = { 1: {}, 2: {} };
  function stopSil(n, kto, tak) { if (tak) powody[n][kto] = 1; else delete powody[n][kto]; }
  function stoiSil(n) { for (var k in powody[n]) return true; return false; }
  function silniki() { [1, 2].forEach(function (n) {
    var m = gas[n], p = A('GENERAL ENG COMBUSTION:' + n, 'bool') > .5, f = A('ENG FAILED:' + n, 'bool') > .5; if (f && m.par) m.widac = true;
    if (stoiSil(n)) {
      if (!m.od) { m.od = zegar; m.prob = 0; } if (!p) return; try { g.SimVar.SetSimVarValue('GENERAL ENG COMBUSTION EX1:' + n, 'bool', 0); } catch (e) {}
      if (!f && zegar - m.od > 800 && zegar >= (m.t || 0) && m.prob < 2) { m.t = zegar + 3000; m.prob++; m.par = !m.par; K('TOGGLE_ENGINE' + n + '_FAILURE', 1); }
      if (zegar - m.od > 8000 && zegar >= (m.z || 0)) { m.z = zegar + 1000; m.zaw = true; K('FUELSYSTEM_VALVE_CLOSE', n); }
    } else { m.od = 0; if (m.par && zegar >= (m.t || 0)) { if (m.widac ? f : true) { m.t = zegar + 3000; K('TOGGLE_ENGINE' + n + '_FAILURE', 1); if (!m.widac) m.par = false; } else m.par = m.widac = false; } }
  }); }
  function dzwignie() {
    [1, 2, 'APU'].forEach(function (b) { var s = (!but[b] || lts) && pozPrad(); U('LS_BTL_' + b, s ? 1 : 0); });
    [1, 2, 3].forEach(function (i) {
      var d = dz[i], w = L('KL_OBR_' + i), kr = kl3[i] === undefined ? 0 : w > kl3[i] ? 1 : w < kl3[i] ? -1 : 0; kl3[i] = w;
      if (nacis('DZW_' + i)) { if (d.c) d.c = d.r = 0; else d.c = 1; }
      if (d.c && kr) { var r = Math.max(-1, Math.min(1, d.r + kr)); if (r !== d.r) { d.r = r; if (r) butla(i, r < 0 ? 1 : 2); } }
      if (i < 3) stopSil(i, 'dzw', d.c > 0); else if (d.c && zegar > (d.zaw || 0)) { d.zaw = zegar + 1000; zgasAPU(); }
      U('CIAG_' + i, d.c); U('OBR_' + i, d.r);
    });
    apuPilnuj();
    /* pozar APU: samo sie wylacza i po 15 s samo rozladowuje butle, na ziemi (Boeing, ARFF 787) i w locie (dwa komplety fiszek szkolnych 787). Potrzebne wykrywanie, wiec bez baterii nic sie nie dzieje. */
    if (pali('APU') && pozPrad()) { if (!autoAPU) { autoAPU = zegar; K('APU_OFF_SWITCH', 1); zgasAPU(); } else if (autoAPU > 1 && zegar - autoAPU > 15000) { autoAPU = 1; butla(3, 1); } } else if (!pali('APU')) autoAPU = 0;
    for (var k in gasnie) if (zegar >= gasnie[k]) { if (!/^ENG/.test(k)) zgas(k); else { delete gasnie[k]; trzym[k] = { od: zegar, do: zegar + 120000, n: 0 }; } }
    pilnuj();
    if ((!but[1] || !but[2] || !but.APU) && !dz[1].c && !dz[2].c && !dz[3].c && A('SIM ON GROUND', 'bool') && !A('GENERAL ENG COMBUSTION:1', 'bool') && !A('GENERAL ENG COMBUSTION:2', 'bool')) { if (!stoi) stoi = zegar; if (zegar - stoi > 60000) { stoi = 0; [1, 2, 'APU'].forEach(function (b) { if (!but[b]) { but[b] = true; eicas('but-' + b, '', false, 2); } }); } } else stoi = 0;
  }

  /* --- agregat pradu z ziemi: 0 nie ma, 1 podjezdza i podlacza kable, 2 podlaczony. Gra ma prad z zewnatrz zawsze i wszedzie, wiec bez agregatu wylaczamy go. Czas podlaczania na oko. --- */
  var gpu = null, odGpu = 0, gb = {}, start = 0, gk = 0, klapka = null;
  function gpuUst(n) { gpu = n; odGpu = zegar; gb = {}; U('GPU', n); }
  var gsx = 0; function gsxStan() { try { return g.SimVar.GetSimVarValue('L:FSDT_GSX_GPU_STATE', 'number') || 0; } catch (e) { return 0; } }
  function agregat() {
    if (zegar < gk) return; gk = zegar + 500; var ziemia = A('SIM ON GROUND', 'bool') > .5, uzyty = [1, 2, 3].filter(function (i) { return A('EXTERNAL POWER ON:' + i, 'bool') > .5; });
    if (gpu === null) { if (!start) start = zegar; if (zegar - start < 4000) return; delete mam.GPU; var bylo = Math.round(L('GPU')), sil = A('GENERAL ENG COMBUSTION:1', 'bool') || A('GENERAL ENG COMBUSTION:2', 'bool'); gpuUst(!ziemia ? 0 : bylo > 0 ? 2 : uzyty.length && !sil ? 2 : 0); }
    if (gpu && (!ziemia || A('GROUND VELOCITY', 'knots') > 1)) gpuUst(0);
    if (gpu === 1 && zegar - odGpu > 20000) gpuUst(2);
    /* agregat wezwany z GSX: 4 jedzie, 5 pracuje (numery z instrukcji GSX). Swieca lampki i jest prad, a naszego modelu nie pokazujemy, bo stoi ten z GSX */
    gsx = ziemia ? Math.round(gsxStan()) : 0; var jest = gpu === 2 || gsx === 5, przy = gpu > 0 || gsx === 4 || gsx === 5; U('PRAD_Z', jest ? 1 : 0);
    /* klapka gniazd w kadlubie: punkt obslugi nr 12 (sprawdzone w grze), tylko przy zmianie */
    if (ziemia && klapka !== przy) { if (klapka !== null || przy) try { g.SimVar.SetSimVarValue('INTERACTIVE POINT GOAL:12', 'number', przy ? 1 : 0); } catch (e) {} klapka = przy; }
    if (!jest) uzyty.forEach(function (i) { var b = gb[i] = gb[i] || { n: 0, t: 0 }; if (zegar < b.t || b.n > 5) return; b.n++; b.t = zegar + 1500; K('TOGGLE_EXTERNAL_POWER', i); });
    else gb = {};
    [1, 2, 3].forEach(function (i) { if (uzyty.indexOf(i) < 0) delete gb[i]; });
  }

  /* --- kliny pod kolami: na starcie leza, gdy samolot stoi z wylaczonymi silnikami, takze przy wlaczonym GSX. Naprawde trzymaja: przy zwolnionym hamulcu postojowym blokujemy pozycje samolotu (FREEZE_LATITUDE_LONGITUDE_SET), wiec nie ruszy nawet na ciagu.
     Zdejmuje je przelacznik w tablecie, wypychanie z GSX (DEPARTURE_STATE 5 = trwa), holownik gry i oderwanie od ziemi albo przestawienie samolotu. Znacznik L:MOD787_KL_TRZ mowi, ze blokada jest nasza; cudzej nie ruszamy. --- */
  var kliny = null, odKl = 0, klM = null, klP = 0;
  function gdzie() { return [A('PLANE LATITUDE', 'degrees'), A('PLANE LONGITUDE', 'degrees')]; }
  function trzyma(tak) {
    if (tak && zegar < klP) return;
    if (!tak) ['VELOCITY BODY X', 'VELOCITY BODY Z'].forEach(function (n) { try { if (A('SIM ON GROUND', 'bool') > .5) g.SimVar.SetSimVarValue(n, 'feet per second', 0); } catch (e) {} }); /* bez tego rozped nazbierany w miejscu szarpnalby samolotem */
    klP = zegar + 1000; U('KL_TRZ', tak ? 1 : 0); K('FREEZE_LATITUDE_LONGITUDE_SET', tak ? 1 : 0);
  }
  function klinyUst(n) { kliny = n ? 1 : 0; U('KLINY', kliny); klM = kliny ? gdzie() : null; if (!kliny && L('KL_TRZ') > .5) trzyma(false); }
  function wypycha() { var d = 0; try { d = g.SimVar.GetSimVarValue('L:FSDT_GSX_DEPARTURE_STATE', 'number') || 0; } catch (e) {} var p = A('PUSHBACK STATE', 'number'); return Math.round(d) === 5 || A('PUSHBACK ATTACHED', 'bool') > .5 || (p !== undefined && p !== null && p < 3); }
  function klinyKrok() {
    var ziemia = A('SIM ON GROUND', 'bool') > .5;
    if (kliny === null) { if (!odKl) odKl = zegar; if (zegar - odKl < 4000) return; delete mam.KLINY; delete mam.KL_TRZ; klinyUst(ziemia && A('GROUND VELOCITY', 'knots') < 1 && !wypycha() && !A('GENERAL ENG COMBUSTION:1', 'bool') && !A('GENERAL ENG COMBUSTION:2', 'bool')); }
    if (!kliny) { if (L('KL_TRZ') > .5) trzyma(false); return; }
    var m = gdzie(), dal = Math.max(Math.abs(m[0] - klM[0]), Math.abs(m[1] - klM[1]) * Math.cos(m[0] * Math.PI / 180)) * 111320;
    if (!ziemia || wypycha() || dal > 10) return klinyUst(0);
    var chce = !(A('BRAKE PARKING POSITION', 'bool') > .5), jest = A('IS LATITUDE LONGITUDE FREEZE ON', 'bool') > .5;
    if (chce && !jest) trzyma(true); else if (!chce && L('KL_TRZ') > .5) trzyma(false);
  }

  /* --- pozar --- */
  /* W 787 przy tescie i przy pozarze gra dzwonek (syrena jest od czego innego), a komunikaty sa czerwone (Warning). W tescie sa tylko FIRE TEST ...; FIRE ENG i FIRE APU wychodza przy prawdziwym pozarze. Gra sama nie ma zadnego z nich. */
  var poz = null, ogien = {}, dzwOgnia = false, slepy = false, odOgnia = 0, dzwoni = false;
  function prawdziwy(pr) {
    /* awaria wykrywania: obie petle silnikowe nie dzialaja, wiec DET FIRE ENG i zadnego ostrzezenia o pozarze silnika (nazwy z materialow szkolnych 787; poziom advisory jak w 777) */
    var sl = !!(pr && g.AWARIE787 && g.AWARIE787.ma('czujnik')); if (sl !== slepy) { slepy = sl; eicas('det-l', 'DET FIRE ENG L', sl, 2); eicas('det-r', 'DET FIRE ENG R', sl, 2); U('BRAK_DET', sl ? 1 : 0); }
    U('POZAR_PRAD', pr ? 1 : 0);
    [['ENG L', 'ENG L'], ['ENG R', 'ENG R'], ['APU', 'APU'], ['CARGO FWD', 'PRZOD'], ['CARGO AFT', 'TYL']].forEach(function (x) {
      var p = pr && pali(x[1]) && !(/^ENG/.test(x[0]) && slepy); if (p === !!ogien[x[0]]) return; ogien[x[0]] = p; eicas('fire-' + x[0].replace(' ', '-').toLowerCase(), 'FIRE ' + x[0], p, 0);
      if (p) { odcisz(); K('MASTER_WARNING_SET', 1); dzwOgnia = true; odOgnia = zegar; }
    });
    if (dzwOgnia && (!plonie() || (zegar - odOgnia > 700 && !A('MASTER WARNING ACTIVE', 'bool')))) dzwOgnia = false; /* pilot skasowal Master Warning albo zgaslo */
  }
  function plonie() { return ogien['ENG L'] || ogien['ENG R'] || ogien.APU || ogien['CARGO FWD'] || ogien['CARGO AFT']; }
  function pozar() {
    var trz = L('POZAR_TEST') > .5, pr = pozPrad(); prawdziwy(pr);
    /* test trwa tylko tak dlugo, jak trzyma sie przycisk */
    var wc = trz;
    if (wc && !poz && pr) { odcisz(); poz = { od: zegar, wynik: false, dzw: true, byl: A('L:Generic_Master_Warning_Active') > .5 }; eicas('fire-prog', 'FIRE TEST IN PROG', true, 0); K('MASTER_WARNING_SET', 1); U('POZAR_SW', 1); }
    if (poz) {
      var ile = zegar - poz.od;
      if (poz.dzw && ile > 700 && !A('MASTER WARNING ACTIVE', 'bool')) poz.dzw = false; /* pilot skasowal Master Warning */
      if (!poz.wynik && ile >= CZAS_TESTU) { poz.wynik = true; eicas('fire-prog', '', false, 0); eicas('fire-pass', g.AWARIE787 && g.AWARIE787.ma('czujnik') ? 'FIRE TEST FAIL' : 'FIRE TEST PASS', true, 0); }
      if (!wc || !pr || ile > MAKS) { if (poz.wynik) eicas('fire-pass', '', false, 0); else eicas('fire-prog', '', false, 0); if (!poz.byl && !plonie()) K('MASTER_WARNING_SET', 0); U('POZAR_SW', 0); poz = null; if (trz) { mam.POZAR_TEST = 1; U('POZAR_TEST', 0); } }
    }
    var ma = pr && !aural && (dzwOgnia || !!(poz && poz.dzw)); if (ma !== dzwoni) { dzwoni = ma; if (ma) graj('dzwonek', true); else cisza('dzwonek'); }
  }

  /* --- maski: 1 kapitan, 2 pierwszy oficer --- */
  var tl = { 1: { s: 0, k: 0, do_: 0 }, 2: { s: 0, k: 0, do_: 0 } }, syk = false;
  function tlen() {
    var ciagle = false;
    [1, 2].forEach(function (i) {
      var x = tl[i], s = L('TLEN_SUWAK_' + i) > .5, k = L('TLEN_GALKA_' + i) > .5;
      /* kazde nacisniecie daje sekunde syku, a potem cisza, choc dalej sie trzyma; nastepny syk dopiero po ponownym kliknieciu (uzytkownik, 2026-12-29) */
      if ((s && !x.s) || (k && !x.k)) x.do_ = zegar + 1000;
      /* puszczenie suwaka albo galki: krotki syk uchodzacego tlenu (uzytkownik, 2026-12-29) */
      if ((x.s || x.k) && !s && !k) { graj('syk', false); }
      var plyn = (s || k) && zegar < x.do_; if (plyn) ciagle = true; x.s = s; x.k = k; x.roz = Math.max(0, Math.min(3, (x.roz || 0) + (plyn ? 1 : -1))); U('TLEN_ROZ_' + i, x.roz); U('TLEN_KRZYZ_' + i, plyn ? 1 : 0);
    });
    if (ciagle !== syk) { syk = ciagle; if (syk) graj('tlen', true); else cisza('tlen'); }
  }

  /* --- drukarka --- */
  var kolej = [], druk = null, kartki = [], pap = 0, nr = Date.now() % 1e6, wl = true, byl = {}, glosno = false;
  function klik(n) { var w = L('DRUK_' + n), r = byl[n] !== undefined && w !== byl[n]; byl[n] = w; return r; }
  function lam(tekst) {
    var o = []; String(tekst).replace(/\r/g, '').replace(/\t/g, '    ').split('\n').forEach(function (w) { while (w.length > KOL) { var c = w.lastIndexOf(' ', KOL); if (c < KOL * .5) c = KOL; o.push(w.slice(0, c)); w = '  ' + w.slice(c).replace(/^ /, ''); } o.push(w); }); return o;
  }
  /* kartka konczy sie zaraz za ostatnim wierszem: 24 piksele ekranu na krok, wiersz 20, u gory 16, na dole margines do oderwania. Parzyste, bo klips ma paski po 2 kroki. */
  function dlugosc(w) { var n = w.length; while (n && !w[n - 1].trim()) n--; return Math.min(SEG, Math.max(6, 2 * Math.ceil((16 + n * 20 + 40) / 48))); }
  function wstaw(k) { try { g.SetStoredData('mod787_kartka', JSON.stringify(k.w)); } catch (e) {} nr++; U('KARTKA', nr); }
  function drukuj(tytul, tekst) {
    if (!wl || !prad()) return false; var w = lam(tekst), n = Math.max(1, Math.ceil(w.length / WIERSZY));
    for (var i = 0; i < n; i++) kolej.push({ t: tytul + (n > 1 ? ' ' + (i + 1) + '/' + n : ''), w: w.slice(i * WIERSZY, (i + 1) * WIERSZY) }); return true;
  }
  function test() {
    var z = '', i; for (i = 33; i < 127; i++) z += String.fromCharCode(i);
    drukuj('PRINTER TEST', 'PRINTER TEST\n\n' + z.slice(0, 47) + '\n' + z.slice(47) + '\n\n' + [0, 1, 2, 3, 4, 5].map(function (k) { return z.slice(k * 3, k * 3 + 64); }).join('\n') + '\n\n' + Array(65).join('#') + '\n\nEND OF TEST');
  }
  function anuluj() { kolej = []; druk = null; }
  function oderwij() { /* klikniety papier wedruje na klips przy EFB kapitana */
    if (druk || !pap) return; var w = '[]'; try { w = g.GetStoredData('mod787_kartka') || '[]'; } catch (e) {}
    try { g.SetStoredData('mod787_klips', w); } catch (e) {} U('KLIPS_DL', pap); U('KLIPS', ++nr); pap = 0; U('PAPIER', 0);
  }
  function drukarka() {
    if (klik('PWR')) { wl = !wl; if (!wl) anuluj(); }
    var ok = wl && prad(), f = false; if (!ok && druk) anuluj();
    if (klik('CANC')) anuluj(); if (klik('TEST') && ok && !druk && !kolej.length) test(); if (klik('ODERWIJ')) oderwij();
    if (!druk && kolej.length && !(druk = null)) { if (pap && kolej.po === undefined) kolej.po = zegar + 1500; if (!pap || zegar > kolej.po) { kolej.po = undefined; druk = kolej.shift(); pap = 0; druk.ile = dlugosc(druk.w); wstaw(druk); kartki.unshift(druk); if (kartki.length > 20) kartki.pop(); } }
    /* 6 mm papieru na krok */
    if (druk) { f = true; pap++; if (pap >= druk.ile) { pap = druk.ile; druk = null; } } else if (ok && L('DRUK_SLEW') > .5 && pap < SEG) { if (!pap) wstaw({ w: [] }); f = true; pap++; }
    U('PAPIER', pap); if (f !== glosno) { glosno = f; if (f) graj('drukarka', true); else cisza('drukarka'); }
  }

  /* --- zrzut paliwa. Przycisk NOZZLE zostaje tam, gdzie go ustawiono (SW_DYSZA_n), a zawor sterujemy osobno: na ziemi jest zamkniety, w locie zrzut staje na ilosci do ladowania (MLW), a nigdy ponizej 3946 kg w kazdym zbiorniku glownym.
     Kto wlacza dysze, gdy paliwa jest juz mniej niz do MLW, chce zrzucac dalej (w prawdziwym 787 ustawia to pokretlem FUEL TO REMAIN), wiec granica jest wtedy sama rezerwa. Do 0.9.36 zawor zamykal sie wtedy od razu i przycisk odskakiwal (uzytkownik, 2026-12-29). --- */
  var MLW = 201848, ZOST = 7892, DYSZE = [1, 2].map(function (i) { return { i: i, z: i + 3, chce: null, cel: false, zgoda: false, t: 0 }; }), granica = ZOST, koniecZ = false, zMan = 0, jetN = null, zTemp = 0, zPal = null, zPalT = 0;
  function zostaje() { return Math.max(ZOST, MLW - (A('TOTAL WEIGHT', 'pounds') - A('FUEL TOTAL QUANTITY WEIGHT', 'pounds')) / 2.2046226); }
  /* FUEL TO REMAIN: 0 = AUTO (jak wyzej), inaczej ilosc w kg ustawiona pokretlem (KL_JET, +-500 kg) albo w tablecie. Zaczyna od tego, co wybralby automat; podkrecenie powyzej paliwa w zbiornikach wraca do AUTO. */
  function paliwoKg() { return A('FUEL TOTAL QUANTITY WEIGHT', 'pounds') / 2.2046226; }
  function zrzutZmien(kg) { var pal = paliwoKg(), m = zostaje(), n = (zMan || Math.floor((pal > m ? m : pal) / 500) * 500) + kg; if (n >= pal) { zMan = 0; granica = pal > m ? m : ZOST; koniecZ = pal <= granica; } else { zMan = Math.max(8000, n); koniecZ = false; } U('JET_KG', zMan); }
  function zrzut() {
    if (nacis('JET_C')) zrzutZmien(zMan ? 1e6 : 0); /* wyciagniete = ilosc reczna (od tego, co wybral automat), wcisniete = AUTO */
    var kr = Math.round(L('KL_JET')) || 0; if (jetN === null) jetN = kr; if (kr !== jetN) { zrzutZmien((kr - jetN) * 500); jetN = kr; }
    var pal = A('FUEL TOTAL QUANTITY WEIGHT', 'pounds') / 2.2046226, ziemia = A('SIM ON GROUND', 'bool') > .5, nowa = false, jest = DYSZE.map(function (d) { return A('FUELSYSTEM VALVE SWITCH:' + d.z, 'bool') > .5; });
    DYSZE.forEach(function (d, k) {
      var wc = nacis('SW_DYSZA_' + d.i), bylo = d.chce;
      if (d.chce === null) d.chce = jest[k]; else if (wc) d.chce = !d.chce; else if (d.zgoda && jest[k] !== d.cel) d.chce = jest[k]; /* przestawil cos innego, np. wlasny sprzet */
      if (d.chce && !bylo) nowa = true;
    });
    if (nowa) { var m = zostaje(); granica = pal > m ? m : ZOST; koniecZ = false; }
    if (zMan) koniecZ = pal <= zMan; else if (pal <= granica) koniecZ = true;
    DYSZE.forEach(function (d, k) {
      d.cel = d.chce && !ziemia && !koniecZ; d.zgoda = jest[k] === d.cel; if (d.zgoda) d.t = 0; else if (zegar >= d.t) { d.t = zegar + 1000; K(d.cel ? 'FUELSYSTEM_VALVE_OPEN' : 'FUELSYSTEM_VALVE_CLOSE', d.z); }
      U('SW_DYSZA_' + d.i, d.chce ? 1 : 0);
      /* smuga za dysza: dysza ma zrzucac, samolot leci, a paliwo naprawde wychodzi: ktorys zawor ARM jest otwarty (przelacznik albo sam zawor) albo paliwa ubywa szybciej, niz spalaja silniki (ponad 800 kg/min, prog na oko) */
      U('SMUGA_' + d.i, d.cel && A('AIRSPEED TRUE', 'knots') > 40 && (zTemp > 800 || [8, 9].some(function (z) { return A('FUELSYSTEM VALVE SWITCH:' + z, 'bool') > .5 || A('FUELSYSTEM VALVE OPEN:' + z, 'percent over 100') > .3; })) ? 1 : 0);
    });
    /* do ekranow gry (gra/kabina.js): ile zostanie, czy to MLW z automatu, ile minut zostalo (tempo zmierzone co 5 s) */
    var mlw = zostaje(), auto = DYSZE.some(function (d) { return d.chce; }) ? granica : pal > mlw ? mlw : ZOST, cel = zMan || auto;
    if (DYSZE.some(function (d) { return d.cel; })) { if (zPal === null) { zPal = pal; zPalT = zegar; } else if (zegar - zPalT >= 5000) { zTemp = Math.max(0, (zPal - pal) / (zegar - zPalT) * 60000); zPal = pal; zPalT = zegar; } } else { zPal = null; zTemp = 0; }
    U('JET_DO', Math.round(cel / 10) * 10); U('JET_MLW', !zMan && auto > ZOST ? 1 : 0); U('JET_MIN', zTemp > 50 && pal > cel ? Math.ceil((pal - cel) / zTemp) : 0);
  }

  /* drzwi kabiny klikniete od srodka: tylko na ziemi i na postoju, jak w aplikacji Ground */
  function drzwi() { for (var i = 0; i < 8; i++) if (nacis('DRZ_' + i) && A('SIM ON GROUND', 'bool') > 0.5 && Math.abs(A('GROUND VELOCITY', 'knots')) < 0.5) try { g.SimVar.SetSimVarValue('INTERACTIVE POINT GOAL:' + i, 'number', A('INTERACTIVE POINT GOAL:' + i) > 0.01 ? 0 : 1); } catch (e) {} }

  /* BACK TO COCKPIT = Shift+Spacja, czyli reset widoku (uzytkownik, 2026-12-30; SDK: CAMERA REQUEST ACTION 1 = Reset Active Camera). Reszta to zapas, gdyby sam reset nie wyprowadzil z kabiny. Sprawdzamy skutek i co 0,5 s probujemy inaczej; L:MOD787_KAM_PROBA = ktora proba zadzialala (9 = zadna).
     1: reset widoku; 2: typ i numer widoku sprzed wejscia do kabiny (KAM_T, KAM_I z wyjscie.js); 3: to samo w dwoch krokach; 4: zwykly widok pilota; 5: stan kamery na nowo na kokpit (przez widok z zewnatrz). */
  var KT = 'CAMERA VIEW TYPE AND INDEX:0', KI = 'CAMERA VIEW TYPE AND INDEX:1', kamP = 0, kamN = 0, kamPo = null;
  function wKabinie() { return A(KT) === 2 && A(KI) === A('CAMERA VIEW TYPE AND INDEX MAX:2') - 1; }
  function doKokpitu() {
    var kl = nacis('KOKPIT'), u = function (n, w) { try { g.SimVar.SetSimVarValue(n, 'number', w); } catch (e) {} };
    if (kamPo) { var f = kamPo; kamPo = null; f(); }
    if (kl && !kamP && A('CAMERA STATE') === 2) { kamP = 1; kamN = zegar; U('KAM_PROBA', 0); } else if (!kamP) return;
    else if (zegar < kamN) return; else if (A('CAMERA STATE') === 2 && !wKabinie()) { U('KAM_PROBA', kamP - 1); kamP = 0; return; }
    if (kamP > 5) { U('KAM_PROBA', 9); kamP = 0; return; }
    var t = L('KAM_T') || 1, i = L('KAM_I') || 0; if (t === 2 && i === A('CAMERA VIEW TYPE AND INDEX MAX:2') - 1) { t = 1; i = 0; }
    if (kamP === 1) u('CAMERA REQUEST ACTION', 1); else if (kamP === 2) { u(KT, t); u(KI, i); } else if (kamP === 3) { u(KT, t); kamPo = function () { u(KI, i); }; } else if (kamP === 4) { u(KT, 1); kamPo = function () { u(KI, 0); }; } else { u('CAMERA STATE', 3); kamPo = function () { u('CAMERA STATE', 2); u(KT, 1); u(KI, 0); }; }
    kamP++; kamN = zegar + 500;
  }

  /* fotel gracza: widok drugiego pilota (numer 5 wedlug dokumentacji gry) albo ostatnio klikniete przyciski kursora */
  var fot = null;
  function fotel() { if (A('CAMERA STATE') !== 2 || A('CAMERA VIEW TYPE AND INDEX:0') !== 1) return; var f = A('CAMERA VIEW TYPE AND INDEX:1') === 5 ? 1 : 0; if (f !== fot) { fot = f; delete mam.KURSOR_STR; U('KURSOR_STR', f); } }

  /* --- prad z RAT w samej grze (proba w locie uzytkownika, 2026-12-29) ---
     Gra RAT nie zna. Laczniki szyn: 8 (bateria glowna) - 2 (prad staly) i 2 - 1 (z niej 4-7, prad zmienny). Po polaczeniu ozywaja obwody i pompy elektryczne hydrauliki (cisnienie 4 i 5 = uklad srodkowy, 3 = lewy, 6 = prawy).
     Bateria: oba laczniki, bo bez 2-1 PFD kapitana jest ciemny (na ziemi od 2026-12-29, w locie od 2026-12-30); slaba bateria: tylko 8-2. RAT w strumieniu: oba. Gdy wraca zwykly prad, laczniki rozlaczamy; jesli szyna 2 zostaje wtedy bez pradu, laczymy 2-1. Co polaczylismy, pamieta L:MOD787_SZYNY (1 = 8-2, 2 = 2-1). */
  var szT = 0, szP = 0, szN = 0, szPo = 0, szH = 0, szHn = 0, szB = null, ratJedzie = false, szSzyb = 0, szCzeka = false; /* szSzyb: do kiedy po utracie pradu sprawdzamy szyny co krok; szCzeka: polaczone 8-2, czekamy na napiecie szyny 2 */
  function lacznik(a, b) { try { if (!g.__ks787 && g.RegisterViewListener) g.__ks787 = g.RegisterViewListener('JS_LISTENER_KEYEVENT'); g.Coherent.call('TRIGGER_KEY_EVENT', 'ELECTRICAL_BUS_TO_BUS_CONNECTION_TOGGLE', false, a, b, 0, 0, 0); } catch (e) {} }
  function szyny(zwykly, zaraz) {
    var v = A('AIRSPEED TRUE', 'knots'); ratJedzie = rat && v > (ratJedzie ? 100 : 120);
    if (zegar < szT && !zaraz && !(szCzeka && A('ELECTRICAL MAIN BUS VOLTAGE:2', 'volts') > 5)) return; szT = zegar < szSzyb ? 0 : zegar + 1500; szCzeka = false;
    var m = Math.round(L('SZYNY')) || 0, s1 = A('ELECTRICAL MAIN BUS VOLTAGE:1', 'volts') > 5, s2 = A('ELECTRICAL MAIN BUS VOLTAGE:2', 'volts') > 5, bat = A('ELECTRICAL MASTER BATTERY:1', 'bool') > .5 && A('ELECTRICAL BATTERY VOLTAGE:1', 'volts') > 20, chce = bat && (!zwykly || zaraz);
    function daj(a, b, bit, tak) { lacznik(a, b); szT = zegar + 1500; m = tak ? m | bit : m & ~bit; U('SZYNY', m); }
    /* na ziemi laczymy tez 2-1, bo bez niej PFD kapitana nie ma pradu (proba w grze za zgoda uzytkownika, 2026-12-29). Gra zasila wtedy caly samolot: 299 A zamiast 71 A, czyli 0,26% baterii na sekunde zamiast 0,062%. Ten nadmiar oddajemy, bo w samolocie bateria zasila tylko kilka ekranow. */
    var ziemia = A('SIM ON GROUND', 'bool') > .5, C = 'ELECTRICAL BATTERY ESTIMATED CAPACITY PCT:1', drugi = ratJedzie || A(C, 'percent') > (m & 2 ? 40 : 45); /* prog, gdyby gra nie przyjela oddawania poboru: PFD gasnie, reszta zyje dalej */
    if (chce && ziemia && (m & 2)) { var c = A(C, 'percent'); if (!szB) szB = { t: zegar, c: c }; else { var ma2 = szB.c - (zegar - szB.t) / 1000 * .062; if (ma2 > c + .5) try { g.SimVar.SetSimVarValue(C, 'percent', ma2); } catch (e) {} } } else szB = null;
    /* laczymy baterie, zanim padnie ostatnia pradnica; bity m pilnuja, zeby kazdy lacznik ruszyc raz */
    if (chce && zaraz) { szPo = 0; if (!(m & 1)) daj(8, 2, 1, true); if (drugi && !(m & 2)) daj(2, 1, 2, true); return; }
    if (chce) {
      szPo = 0; if (!drugi && (m & 2)) { daj(2, 1, 2, false); szP = 0; return; }
      if (!s2) { if (szN++ < 6) { daj(8, 2, 1, true); szCzeka = true; } return; }
      if (drugi && !s1) { if (szP++ < 6) daj(2, 1, 2, true); return; }
      /* pompy wlacza sama gra; gdyby obie srodkowe staly, wlaczamy C1 */
      if (!ratJedzie || Math.max(A('HYDRAULIC PRESSURE:4', 'psi'), A('HYDRAULIC PRESSURE:5', 'psi')) > 1000 || (g.AWARIE787 && g.AWARIE787.ma('hyd'))) szH = 0; else { szH = szH || zegar; if (zegar - szH > 8000 && szHn < 3 && !(A('HYDRAULIC SWITCH:4', 'bool') > .5) && !(A('HYDRAULIC SWITCH:5', 'bool') > .5)) { szHn++; szH = 0; K('HYDRAULIC_SWITCH_TOGGLE', 4); } }
      return;
    }
    szN = szP = szH = szHn = 0; if (!zwykly) { if (m & 2) daj(2, 1, 2, false); else if (m & 1) daj(8, 2, 1, false); return; }
    /* Wrocil zwykly prad: bateria ma sie odlaczyc na dobre. Do 0.9.45, gdy szyna 2 zostawala bez pradu, wracal lacznik 8-2 i bateria zasilala ja do konca lotu (odczyt w locie, 2026-12-30: 60 A z baterii, 16% i ok. 3% na minute w dol przy czterech pracujacych pradnicach).
       Teraz szyne 2 bierze wtedy szyna 1, czyli pradnice. */
    if (m & 1) { if (m & 2) { daj(2, 1, 2, false); szT = zegar + 3000; } else { daj(8, 2, 1, false); szPo = 1; szT = zegar + 3000; } } else if (szPo === 1) { if (!s2 && s1) daj(2, 1, 2, true); szPo = 2; }
  }

  /* --- prad awaryjny ---
     Zrodla pradu zmiennego: po dwie pradnice na silnik, dwie na APU i gniazda zewnetrzne. Gdy w locie nie ma zadnego, zostaje RAT (albo sama bateria, zanim sie rozkreci): L:MOD787_AWPRAD gasi ekrany pierwszego oficera i HUD (gra/zanik.js),
     automat ciagu nie dziala. Komunikaty (ELEC AC BUS, ELEC GEN OFF, HYD PRESS, ENG FAIL) wystawia sama gra. APU rusza samo, gdy odpadna trzy z czterech pradnic silnikowych. Zrodlo: fiszki szkolne 787 i SkyhighTEX, KONTYNUACJA.md. */
  /* Ekrany kapitana i dolny przechodza na baterie bez przerwy, reszta gasnie od razu (uzytkownik, 2026-12-30) */
  var maByl = false, awp = false, awT = 0, awA = 0, apuProba = false, packi = null;
  function pradnice() { var n = 0; [1, 2, 3, 4].forEach(function (i) { if (A('GENERAL ENG MASTER ALTERNATOR:' + i, 'bool') > .5 && A('GENERAL ENG COMBUSTION:' + (i < 3 ? 1 : 2), 'bool') > .5) n++; }); return n; }
  function awaryjny() {
    var z = A('SIM ON GROUND', 'bool') > .5, n = pradnice(), apu = A('APU PCT RPM', 'percent') > 95 && (A('APU GENERATOR SWITCH:1', 'bool') > .5 || A('APU GENERATOR SWITCH:2', 'bool') > .5), ma = n > 0 || apu || [1, 2, 3].some(function (i) { return A('EXTERNAL POWER ON:' + i, 'bool') > .5; });
    /* zaczyna sie tylko w locie; po ladowaniu trwa, dopoki samolot jedzie */
    if (ma || !ratS || (z && (!awp || Math.abs(A('GROUND VELOCITY', 'knots')) < 1))) { awp = false; awT = 0; } else { awT = awT || zegar; if (zegar - awT > 400) awp = true; }
    /* zaraz: zostaly tylko pradnice z odlaczonym napedem, ktore padna w ciagu sekundy */
    var zaraz = n > 0 && !apu && ![1, 2, 3].some(function (i) { return A('EXTERNAL POWER ON:' + i, 'bool') > .5; }) && [1, 2, 3, 4].every(function (i) { return nap[i] || !(A('GENERAL ENG MASTER ALTERNATOR:' + i, 'bool') > .5 && A('GENERAL ENG COMBUSTION:' + (i < 3 ? 1 : 2), 'bool') > .5); });
    if (maByl && !ma) { szT = 0; szSzyb = zegar + 3000; } maByl = ma; szyny(ma, zaraz);
    U('AWPRAD', awp ? 1 : 0);
    /* gra nie zna pradu z RAT: przy martwych szynach sama gasi wszystkie ekrany. Ekrany kapitana i dolny swieca, gdy kreci sie RAT albo wlaczona jest bateria, takze na ziemi (uzytkownik, 2026-12-29; na ziemi na wzor 777, zrodla dla 787 brak). gra/zanik.js. */
    U('ZASILA', !ma && ((rat && A('AIRSPEED TRUE', 'knots') > 60) || (A('ELECTRICAL MASTER BATTERY:1', 'bool') > .5 && A('ELECTRICAL BATTERY VOLTAGE:1', 'volts') > 22)) ? 1 : 0);
    if (awp && A('L:AS01B_AUTO_THROTTLE_ARM_STATE', 'bool') > .5) try { g.SimVar.SetSimVarValue('L:AS01B_AUTO_THROTTLE_ARM_STATE', 'bool', 0); } catch (e) {}
    /* packi bez pradu stoja (komunikat PACK L+R robi gra); po powrocie pradu wracaja te, ktore pracowaly */
    if (awp && !packi) packi = ['L', 'R'].filter(function (k) { var v = 'L:XMLVAR_Packs_' + k + '_Switch'; if (A(v) < .5) return false; try { g.SimVar.SetSimVarValue(v, 'number', 0); } catch (e) {} return true; });
    else if (!awp && packi) { packi.forEach(function (k) { try { g.SimVar.SetSimVarValue('L:XMLVAR_Packs_' + k + '_Switch', 'number', 1); } catch (e) {} }); packi = null; }
    if (z || !ratS || n > 1) { apuProba = false; awA = 0; } else { awA = awA || zegar; if (!apuProba && zegar - awA > 2000 && !dz[3].c && !pali('APU')) { apuProba = true; if (A('APU PCT RPM', 'percent') < 5) K('APU_STARTER', 1); } }
  }

  /* --- RAT: gra/rat.mjs. Sam wysuwa sie w locie, gdy przez 2 s nie pracuje zaden silnik wszystkie trzy uklady hydrauliczne maja niskie cisnienie albo nie ma pradu (warunki z podrecznika szkolnego 787); recznie z przycisku RAM AIR TURBINE zawsze.
     Pilot go nie chowa, robi to mechanik: u nas po 60 s na ziemi z wylaczonymi silnikami. */
  var ratB = 0, rat = false, ratS = false, ratT = 0, ratC = 0;
  var ratE = false; function schowajRat() { rat = false; ratS = false; ratT = 0; }
  function turbina() {
    var z = A('SIM ON GROUND', 'bool') > 0.5, s = A('GENERAL ENG COMBUSTION:1', 'bool') || A('GENERAL ENG COMBUSTION:2', 'bool'), c = Math.max(A('HYDRAULIC PRESSURE:1'), A('HYDRAULIC PRESSURE:2'), A('HYDRAULIC PRESSURE:3'));
    if (s) ratS = true; if (s && c > ratC) ratC = c;
    var zepsuty = !!(g.AWARIE787 && g.AWARIE787.ma('ratf')), kreci = rat && A('AIRSPEED TRUE', 'knots') > 60; U('DZ_RAT', kreci ? 1 : 0);
    var trzeba = !z && ratS && (!s || (ratC > 0 && c < ratC * 0.4) || awp || A('ELECTRICAL MAIN BUS VOLTAGE', 'volts') < 10); ratT = trzeba ? ratT || zegar : 0;
    /* w samolocie chowa go mechanik na ziemi; u nas drugie klikniecie na postoju przy zgaszonych silnikach albo "Napraw wszystko". Do 0.9.26 chowal sie sam po 60 s i uzytkownik go nie widzial. */
    if (nacis('RAT')) { if (rat && z && !s) schowajRat(); else if (!zepsuty) rat = true; } else if (ratT && zegar - ratT > 2000 && !zepsuty) rat = true; /* awaria: RAT sie nie wysuwa */
    if (rat !== ratE) { ratE = rat; eicas('rat', 'RAT UNLOCKED', rat, 2); }
    U('RAT', rat ? 1 : 0);
    /* wysunieta turbina nie daje bateriom sie rozladowac (pradnicy RAT gra nie ma, wiec to nasze uproszczenie) */
    if (rat && !z && zegar > ratB && A('AIRSPEED TRUE', 'knots') > 100) { ratB = zegar + 5000; [1, 2].forEach(function (i) { try { g.SimVar.SetSimVarValue('ELECTRICAL BATTERY ESTIMATED CAPACITY PCT:' + i, 'percent', 100); } catch (e) {} }); }
  }

  /* --- ALTN GEAR: DOWN zwalnia zamki klap i podwozia, a golenie opadaja same, przy kazdym polozeniu dzwigni podwozia; zamki otwiera osobna pompa na prad staly (podrecznik szkolny 787).
     Najpierw awaryjny uchwyt gry. Jesli po 3 s podwozie stoi: ze sprawna hydraulika wypuszczamy je zwyklym poleceniem, a bez niej prowadzimy golenie sami. Czas opadania 12 s jest oszacowany. */
  var ag = false, agT = 0, agU = 0, agP = null, GOL = ['CENTER', 'LEFT', 'RIGHT'];
  function golen(n) { return A('GEAR ' + n + ' POSITION', 'percent over 100'); }
  function altGear() {
    if (nacis('ALTG')) { ag = !ag; agT = agU = 0; agP = null; U('ALTG', ag ? 1 : 0); if (!ag && A('GEAR EMERGENCY HANDLE POSITION', 'bool') > 0.5) K('GEAR_EMERGENCY_HANDLE_TOGGLE', 1); }
    if (!ag || !prad() || A('SIM ON GROUND', 'bool') > 0.5) return;
    var p = GOL.map(golen); if (Math.min.apply(null, p) > 0.99) return;
    if (!agT) { agT = zegar; agP = p; if (A('GEAR EMERGENCY HANDLE POSITION', 'bool') < 0.5) K('GEAR_EMERGENCY_HANDLE_TOGGLE', 1); return; }
    if (!agU) { if (p.some(function (x, i) { return x > agP[i] + 0.01; })) { agP = p; agT = zegar; return; } if (zegar - agT < 3000) return; agU = zegar; if (Math.max(A('HYDRAULIC PRESSURE:1'), A('HYDRAULIC PRESSURE:2'), A('HYDRAULIC PRESSURE:3')) > Math.max(ratC * 0.4, 1000)) { K('GEAR_DOWN', 1); agT = zegar + 27000; agU = 0; agP = p; return; } }
    var f = Math.min(1, Math.pow((zegar - agU) / 12000, 1.4)); GOL.forEach(function (n, i) { var c = Math.max(p[i], agP[i] + (1 - agP[i]) * f); if (c > p[i]) try { g.SimVar.SetSimVarValue('GEAR ' + n + ' POSITION', 'percent over 100', c); } catch (e) {} });
  }

  /* --- WINDOW HEAT: stan jest w L:XMLVAR_DeiceWindshield:n (kapitan bok, przod, oficer przod, bok), zdarzenia gry oddaja zawsze 0. Nasz klik przestawia te zmienna, a WH_n pokazuje ja lampce. --- */
  /* BACKUP: w grze te dwa przyciski nic nie robia, stan BWH_n trzymamy sami. Po wczytaniu ida za glownym ogrzewaniem przednich szyb (zimny samolot = OFF, start z pasa = ON; uzytkownik, 2026-12-30), do pierwszego klikniecia albo przez minute. */
  var bwh = [0, 0], bwT = 0, bwStop = false;
  function szyby() {
    if (!bwT) bwT = zegar; [1, 2].forEach(function (i) { if (nacis('BWH_' + i)) { bwStop = true; bwh[i - 1] = bwh[i - 1] ? 0 : 1; } });
    [1, 2, 3, 4].forEach(function (i) { var v = 'L:XMLVAR_DeiceWindshield:' + i, w = A(v) > 0.5; if (nacis('WH_' + i)) { bwStop = true; w = !w; try { g.SimVar.SetSimVarValue(v, 'number', w ? 1 : 0); } catch (e) {} } U('WH_' + i, w ? 1 : 0); if (!bwStop && (i === 2 || i === 3)) bwh[i - 2] = w ? 1 : 0; });
    if (zegar - bwT > 60000) bwStop = true; U('BWH_1', bwh[0]); U('BWH_2', bwh[1]);
  }

  /* --- STAB CUTOUT L2 i R2: jeden odcina jeden kanal, a statecznik jezdzi dalej z drugiego; oba naraz zatrzymuja go i daja advisory STABILIZER CUTOUT (allairplaneflying.com, Boeing 787 Stabilizer Shutdown).
     Ster wysokosci dziala dalej. Zamkniecie oslony wraca na NORM (uzytkownik, 2026-12-29). Trymer trzyma sama gra (ELEVATOR_TRIM_DISABLED_SET), a uklad sterowania gra/kabina.js. --- */
  var st = { 1: 0, 2: 0 }, stC = null, stP = 0, stT = 0;
  function stab() {
    [1, 2].forEach(function (i) { var otw = A('B:COMMON_STAB_TRIM_' + (i + 1) + '_COVER_COVER') > 0.5; if (nacis('STAB_' + i) && otw) st[i] = st[i] ? 0 : 1; if (!otw) st[i] = 0; U('STAB_' + i, st[i]); });
    var c = !!(st[1] && st[2]);
    if (c !== stC) { if (stC !== null || c) { K('ELEVATOR_TRIM_DISABLED_SET', c ? 1 : 0); eicas('stab-cut', 'STABILIZER CUTOUT', c, 2); } stC = c; stP = A('ELEVATOR TRIM POSITION', 'degrees'); U('STAB_CUT', c ? 1 : 0); }
    /* gdyby gra mimo to go ruszyla (autopilot), wraca na miejsce */
    if (c && zegar > stT && Math.abs(A('ELEVATOR TRIM POSITION', 'degrees') - stP) > 0.02) { stT = zegar + 300; try { g.SimVar.SetSimVarValue('ELEVATOR TRIM POSITION', 'degrees', stP); } catch (e) {} }
  }

  /* --- kabina: PASS OXYGEN recznie albo samo, gdy wysokosc kabiny dochodzi do 15000 ft (podrecznik szkolny 787). Butle sa jednorazowe, wiec w locie nie da sie tego cofnac; napelnia naprawa z tabletu albo 60 s postoju.
     OUTFLOW VALVE na MAN: jeden daje advisory z nazwa zaworu, oba CABIN ALTITUDE AUTO. Poziomy komunikatow jak w 777, bo zrodla o 787 ich nie podaja. Cisnienie liczy gra/kabina.js i oddaje KAB_ALT. --- */
  var oxy = false, oxT = 0;
  function tlenOff() { if (!oxy) return; oxy = false; oxT = 0; U('PASOXY', 0); eicas('pass-oxy', '', false, 2); }
  function kabina() {
    var wc = nacis('PASOXY'); if (!oxy && prad() && (wc || L('KAB_ALT') > 15000)) { oxy = true; U('PASOXY', 1); eicas('pass-oxy', 'PASS OXYGEN ON', true, 2); }
    if (oxy && L('KAB_ALT') < 15000 && A('SIM ON GROUND', 'bool') && !A('GENERAL ENG COMBUSTION:1', 'bool') && !A('GENERAL ENG COMBUSTION:2', 'bool')) { if (!oxT) oxT = zegar; if (zegar - oxT > 60000) tlenOff(); } else oxT = 0;
    var p = prad(), f = p && L('OUTF_1') > 0.5, t = p && L('OUTF_2') > 0.5; kom('outf-1', 'OUTFLOW VALVE FWD', f && !t, 2); kom('outf-2', 'OUTFLOW VALVE AFT', t && !f, 2); kom('cab-auto', 'CABIN ALTITUDE AUTO', f && t, 1);
    U('DZIURA', g.AWARIE787 && g.AWARIE787.ma('dekomp') ? 1 : 0);
  }
  var bylo = {}; function kom(id, n, tak, poz) { if (!!bylo[id] === !!tak) return; bylo[id] = !!tak; eicas(id, n, !!tak, poz); }

  /* GEN CTRL L1-R2 i pompy silnikowe HYD L/R. chce = jak stoi przycisk; awaria nie rusza przycisku, tylko odcina urzadzenie. Samolot doganiamy najwyzej raz na sekunde i najwyzej 4 razy z rzedu, bo bez reakcji dalsze przelaczanie nic nie da.
     Gdy przelaczy cos innego (klawisz, wlasny sprzet), przycisk idzie za samolotem. */
  function wylacznik(n, zm, i, aw, ust) { return { n: n, zm: zm, i: i, aw: aw, ust: ust, chce: null, zgoda: false, cel: null, t: 0, ile: 0 }; }
  var WYL = ['L1', 'L2', 'R1', 'R2'].map(function (k, i) { return wylacznik('SW_GEN_' + (i + 1), 'GENERAL ENG MASTER ALTERNATOR:' + (i + 1), i + 1, ['gen' + k], function (w, x) { K(w ? 'ALTERNATOR_ON' : 'ALTERNATOR_OFF', x.i); }); })
    .concat(['L', 'R'].map(function (k, i) { return wylacznik('SW_HYD_' + (i + 1), 'HYDRAULIC SWITCH:' + (i + 1), i + 1, ['pomh' + k], function (w, x) { if (x.ile < 3) K('HYDRAULIC_SWITCH_TOGGLE', x.i); else try { g.SimVar.SetSimVarValue('B:AIRLINER_HYDRAULIC_PUMP_' + x.i + '_Set', 'number', w ? 1 : 0); } catch (e) {} }); }));
  /* Pompa silnikowa pracuje dopiero wtedy, gdy zgadzaja sie dwa miejsca w grze: A:HYDRAULIC SWITCH i B:AIRLINER_HYDRAULIC_PUMP. Przy A 1 i B 0 zostawalo 15 psi i HYD PRESS PRI, a wlaczenie B dalo 4800 psi w kilka sekund (proba w locie za zgoda uzytkownika, 2026-12-29).
     Do 0.9.45 pilnowalismy tylko A. Teraz B idzie za nim: najwyzej 4 proby co sekunde, potem co 15 s. Przez 2 s po ruszeniu B przycisk nie idzie za samolotem. */
  function dogonB(x, cel) {
    var b = A('B:AIRLINER_HYDRAULIC_PUMP_' + x.i) > .5; if (b === cel) { x.bIle = 0; x.bT = 0; return; } if (zegar < (x.bT || 0)) return;
    x.bIle = (x.bIle || 0) + 1; x.bT = zegar + (x.bIle < 4 ? 1000 : 15000); x.cisza = zegar + 2000; try { g.SimVar.SetSimVarValue('B:AIRLINER_HYDRAULIC_PUMP_' + x.i + '_Set', 'number', cel ? 1 : 0); } catch (e) {}
  }
  /* DRIVE DISC: odlacza naped generatora od pracujacego silnika. Zaloga nie moze go podlaczyc z powrotem (smartcockpit.com, 787 Electrical); u nas robi to obsluga po minucie na ziemi z oboma silnikami wylaczonymi (czas nasz) albo naprawa wszystkiego w tablecie.
     Po odlaczeniu jest ELEC GEN DRIVE na EICAS i swieci DRIVE (lampka swieci tez przy stojacym silniku, lampki.mjs); GEN CTRL zostaje na ON, a gra sama daje ELEC GEN OFF. */
  var NAP = ['L1', 'L2', 'R1', 'R2'], nap = {}, napC = {}, napT = 0; /* napC: chwila odlaczenia; pradnica traci prad sekunde pozniej (uzytkownik, 2026-12-30) */
  function podlacz() { napT = 0; for (var i = 1; i < 5; i++) if (nap[i]) { nap[i] = false; U('DRV_' + i, 0); eicas('gen-drive-' + i, '', false, 2); } }
  function napedy() {
    var pr = [1, 2].map(function (n) { return A('GENERAL ENG COMBUSTION:' + n, 'bool') > .5; }), jest = false;
    NAP.forEach(function (k, j) { var i = j + 1, wc = nacis('DRV_' + i), nowy = nap[i] === undefined; if (nowy) { nap[i] = L('DRV_' + i) > .5; if (!nap[i]) U('DRV_' + i, 0); } else if (wc && !nap[i] && pr[j < 2 ? 0 : 1]) { nap[i] = true; napC[i] = zegar; nowy = true; } if (nap[i]) { jest = true; if (nowy) { U('DRV_' + i, 1); eicas('gen-drive-' + i, 'ELEC GEN DRIVE ' + k, true, 2); } } });
    if (!jest || pr[0] || pr[1] || !(A('SIM ON GROUND', 'bool') > .5)) napT = 0; else if (!napT) napT = zegar; else if (zegar - napT > 60000) podlacz();
  }
  function wylaczniki() { napedy(); WYL.forEach(function (x) {
    var jest = A(x.zm, 'bool') > .5, wc = nacis(x.n), zep = !!g.AWARIE787 && x.aw.some(function (a) { return g.AWARIE787.ma(a); }), pomp = /HYD/.test(x.n); if (!pomp && nap[x.i] && zegar - (napC[x.i] || 0) >= 1000) zep = true; if (!pomp) U('ST_GEN_' + x.i, zep ? 1 : 0); /* STATUS MESSAGES: gra/status.js */
    if (x.chce === null) x.chce = zep || jest; if (wc) x.chce = !x.chce; else if (x.zgoda && zegar >= (x.cisza || 0) && !zep && x.cel === x.chce && jest !== x.cel) x.chce = jest;
    var cel = x.chce && !zep; if (cel !== x.cel) { x.cel = cel; x.ile = 0; x.t = 0; } x.zgoda = jest === cel;
    if (x.zgoda) x.ile = 0; else if (zegar >= x.t && x.ile < 4) { x.t = zegar + 1000; x.ust(cel, x); x.ile++; }
    if (pomp && x.zgoda) dogonB(x, cel);
    U(x.n, x.chce ? 1 : 0); }); }

  /* VALVE na CROSSFEED (3) i dyszach zrzutu (4, 5): swieci, gdy zawor nie stoi tam, gdzie kaze przycisk (uzytkownik, 2026-12-29). Co najmniej 2,5 s od przestawienia, bo gra moze przerzucac zawor od razu; czas na oko. */
  var zw = {};
  function zawory() { [3, 4, 5].forEach(function (i) { var s = A('FUELSYSTEM VALVE SWITCH:' + i, 'bool') > .5 ? 1 : 0, o = A('FUELSYSTEM VALVE OPEN:' + i, 'percent over 100'), z = zw[i] || (zw[i] = { s: s, t: -1e9 }); if (s !== z.s) { z.s = s; z.t = zegar; } U('ZAW_' + i, Math.abs(o - s) > .02 || zegar - z.t < 2500 ? 1 : 0); }); }

  /* IRS: ON BAT mruga po przekreceniu z OFF na ON (uzytkownik, 2026-12-29); 2 s na oko, zadne zrodlo nie podaje czasu */
  var irs = {}, irsT = 0;
  function irsy() { [1, 2].forEach(function (i) { var w = A('L:B787_IRS_Knob_State:' + i); if (irs[i] === 0 && w > .5) irsT = zegar + 2000; irs[i] = w > .5 ? 1 : 0; }); U('IRS_MIG', zegar < irsT ? 1 : 0); }

  /* GEN CTRL i APU GEN stoja na poczatku lotu na ON (uzytkownik, 2026-12-29); raz po wczytaniu, tylko na ziemi i przy stojacych silnikach. Potem decyduje pilot. */
  var genOd = 0, genJuz = false;
  function generatory() {
    if (genJuz) return; if (A('CAMERA STATE') > 10) { genOd = 0; return; } if (!genOd) genOd = zegar; if (zegar - genOd < 4000) return; genJuz = true;
    if (!(A('SIM ON GROUND', 'bool') > .5) || A('GENERAL ENG COMBUSTION:1', 'bool') || A('GENERAL ENG COMBUSTION:2', 'bool')) return;
    WYL.forEach(function (w) { w.chce = true; });
    /* gra wczytuje zimny samolot z wlaczona bateria (uzytkownik, 2026-12-29); gasimy ja raz, gdy nie ma zadnego innego pradu */
    if (A('ELECTRICAL MASTER BATTERY:1', 'bool') > .5 && A('APU PCT RPM', 'percent') < 5 && ![1, 2, 3].some(function (i) { return A('EXTERNAL POWER ON:' + i, 'bool') > .5; })) [1, 2].forEach(function (i) { K('MASTER_BATTERY_OFF', i); });
    [1, 2].forEach(function (i) { if (!A('APU GENERATOR SWITCH:' + i, 'bool')) SimVar.SetSimVarValue('B:ELECTRICAL_APU_GENERATOR_' + i + '_Set', 'number', 1); });
  }
  var co = 0, bl = 0;
  function puls() { zegar = Date.now(); try { if (g.AWARIE787) g.AWARIE787.krok(zegar); lampki(); dzwignie(); silniki(); agregat(); klinyKrok(); pozar(); tlen(); jednorazowe(); doKokpitu(); if (nacis('KLIPS')) U('KLIPS', 0); if (++co % 2) { drukarka(); zrzut(); auralne(); ladownie(); fotel(); drzwi(); awaryjny(); turbina(); altGear(); szyby(); stab(); kabina(); generatory(); wylaczniki(); irsy(); zawory(); } } catch (e) { if (bl++ < 3) console.error('[787 systemy]', e); } }
  g.SYS787 = {
    start: function () {
      if (t) return; ['POZAR_TEST', 'POZAR_SW', 'TLEN_SUWAK_1', 'TLEN_SUWAK_2', 'TLEN_GALKA_1', 'TLEN_GALKA_2', 'DRUK_SLEW', 'PAPIER', 'KLIPS', 'DZ_DZWONEK', 'DZ_TLEN', 'DZ_DRUKARKA', 'DZ_PTAKI', 'DZ_SYK', 'STAB_1', 'STAB_2', 'STAB_CUT', 'OUTF_1', 'OUTF_2', 'OUTR_1_O', 'OUTR_1_Z', 'OUTR_2_O', 'OUTR_2_Z', 'PASOXY', 'DZIURA', 'TOW_TEST', 'WLT_0', 'WLT_1', 'WLT_2', 'WLT_3', 'WLT_4', 'WLT_5', 'WLT_6', 'WLT_7', 'WLT_8', 'WLT_9', 'WLT_10', 'WLT_11', 'WLT_12', 'WLT_13', 'WLT_14', 'IRS_MIG', 'ZAW_3', 'ZAW_4', 'ZAW_5', 'TLEN_ROZ_1', 'TLEN_ROZ_2', 'PTAKI_L', 'PTAKI_R', 'CIAG_1', 'CIAG_2', 'CIAG_3', 'OBR_1', 'OBR_2', 'OBR_3', 'OGIEN_APU', 'OGIEN_PRZOD', 'OGIEN_TYL', 'POZAR_PRAD', 'BRAK_DET', 'RAT', 'RAT_POZ', 'DZ_RAT', 'AWPRAD', 'ALTG', 'PRAD_Z', 'ARM_PRZOD', 'ARM_TYL'].forEach(function (n) { delete mam[n]; U(n, 0); delete mam[n]; });
      if (typeof g.RegisterGenericDataListener === 'function') szyna = g.RegisterGenericDataListener(function () { gotowa = true; czeka.forEach(function (x) { pub(x[0], x[1]); }); czeka = []; });
      if (!L('KURSOR')) U('KURSOR', 2); delete mam.KURSOR; [1, 2].forEach(function (i) { if (!L('KURSOR_W' + i)) U('KURSOR_W' + i, i + 1); delete mam['KURSOR_W' + i]; }); /* po wczytaniu kursor stoi na lewym ekranie */
      t = setInterval(puls, 75);
    },
    stop: function () { clearInterval(t); t = null; if (L('KL_TRZ') > .5) trzyma(false); kliny = null; odKl = 0; ['dzwonek', 'tlen', 'syk', 'drukarka'].forEach(cisza); },
    zrzutDo: function () { return zMan; }, zrzutZmien: zrzutZmien, stopSil: stopSil, zamkniety: function (n) { var z = !!gas[n].zaw; gas[n].zaw = false; return z; }, dzwignia: function (i) { return !!(dz[i] && dz[i].c); }, zapal: zapal, zgas: zgas, pali: pali, puste: puste, napelnij: napelnij, chowajRat: function () { if (A('SIM ON GROUND', 'bool') > .5 && !A('GENERAL ENG COMBUSTION:1', 'bool') && !A('GENERAL ENG COMBUSTION:2', 'bool')) schowajRat(); }, rat: function () { return rat; }, gpu: function () { return gpu || 0; }, kliny: function () { return kliny || 0; }, klinyUstaw: function (tak) { if (!tak || (A('SIM ON GROUND', 'bool') > .5 && A('GROUND VELOCITY', 'knots') < 1 && !wypycha())) klinyUst(tak); }, gsx: function () { return gsx === 5; }, gpuUstaw: function (tak) { if (tak && !gpu) gpuUst(1); else if (!tak && gpu) gpuUst(0); },
    drukuj: drukuj, test: test, anuluj: anuluj, oderwij: oderwij, kartki: kartki,
    stan: function () { return { wl: wl && prad(), trwa: !!druk, czeka: kolej.length, papier: pap }; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
