/* Awarie: zacinamy prawdziwe systemy gry (przelaczniki, zmienne i zdarzenia), a skutki, komunikaty i dzwieki robi sam samolot. Czego gra nie pozwala zepsuc, tego tu nie ma.
   dziala() mowi, czy gra naprawde zareagowala: true, false albo null, gdy nie ma czego odczytac. Pozary i ich gaszenie: gra/systemy.js. */
(function (g) {
  function A(n, j) { try { return g.SimVar.GetSimVarValue(n, j || 'number') || 0; } catch (e) { return 0; } }
  function W(n, j, w) { try { g.SimVar.SetSimVarValue(n, j, w); } catch (e) {} }
  function K(n, w) { W('K:' + n, 'number', w === undefined ? 1 : w); }
  var teraz = 0, L = [], wl = {}, czek = {}, losP = 0, losC = 0, lot = 0, godz = null, ziemia = null, odZ = 0;
  function dod(id, kat, pl, en, o) { o.id = id; o.kat = kat; o.pl = pl; o.en = en; L.push(o); }
  function pali(n) { return A('GENERAL ENG COMBUSTION:' + n, 'bool') > 0.5; }
  /* gaszenie i puszczanie silnika robi SYS787 (silniki() w systemy.js), wspolnie z dzwignia pozarowa */
  function dus(n, x) { delete rusza[n]; x.byl = true; g.SYS787.stopSil(n, 'aw', true); }
  /* naprawa silnika: puszczamy go, otwieramy zawor, jesli sami go zamknelismy, i przez 20 s zapalamy. Wyciagnietej dzwigni pozarowej nie obchodzimy. */
  var rusza = {};
  function ozyw(n, x) { if (!x.byl || wl[n === 1 ? 'silL' : 'silR'] || wl[n === 1 ? 'zgasL' : 'zgasR']) return; x.byl = false; g.SYS787.stopSil(n, 'aw', false); if (g.SYS787.dzwignia(n)) return; if (g.SYS787.zamkniety(n)) K('FUELSYSTEM_VALVE_OPEN', n); rusza[n] = teraz + 20000; }
  function ruszaj() { for (var n in rusza) { if (teraz > rusza[n] || pali(n)) delete rusza[n]; else if (A('FUELSYSTEM VALVE SWITCH:' + n, 'bool') > 0.5) W('GENERAL ENG COMBUSTION EX1:' + n, 'bool', 1); } }
  /* przelaczniki awarii gry nie maja odczytu, wiec patrzymy na skutek. pom() zapamietuje stan sprzed awarii, sk(x) mowi true, false albo null (jeszcze nie da sie ocenic) */
  function prze(id, kat, pl, en, ev, pom, sk) { dod(id, kat, pl, en, { wl: function (x) { x.p = pom ? pom() : null; K(ev); }, wyl: function () { K(ev); }, dziala: sk || null }); }
  function cisn() { return Math.max(A('HYDRAULIC PRESSURE:1'), A('HYDRAULIC PRESSURE:2'), A('HYDRAULIC PRESSURE:3')); }
  /* zatkany przyrzad stoi w miejscu, gdy samolot zmienia predkosc albo wysokosc */
  function stoiPred(x) { if (Math.abs(A('AIRSPEED TRUE', 'knots') - x.p[1]) < 15) return x.wid || null; x.wid = Math.abs(A('AIRSPEED INDICATED', 'knots') - x.p[0]) < 4; return x.wid; }
  function stoiWys(x) { if (Math.abs(A('PLANE ALTITUDE', 'feet') - x.p[1]) < 200) return x.wid || null; x.wid = Math.abs(A('INDICATED ALTITUDE', 'feet') - x.p[0]) < 60; return x.wid; }
  /* trzymane wylaczone: gdy pilot wlaczy, za chwile znowu padnie */
  function trzyma(id, kat, pl, en, czyt, off, on) { dod(id, kat, pl, en, { krok: function (x) { if (czyt() > 0.5 && teraz > (x.n || 0)) { x.n = teraz + 1000; x.byl = true; off(); } }, wyl: function (x) { if (x.byl && czyt() < 0.5) on(); }, dziala: function () { return czyt() < 0.5; } }); }

  [[1, 'L', 'lewy', 'left'], [2, 'R', 'prawy', 'right']].forEach(function (s) {
    var n = s[0], k = s[1];
    dod('zgas' + k, 'silniki', 'Zgaśnięcie: ' + s[2] + ', da się odpalić', 'Flameout, ' + s[3] + ' engine: can be restarted', { /* gasnie i stoi, dopoki pilot nie da FUEL CONTROL na CUTOFF i znowu RUN (tak samo jak w checkliscie) */
      krok: function (x) { var run = A('FUELSYSTEM VALVE SWITCH:' + n, 'bool') > 0.5; if (!x.puszcz) { dus(n, x); if (!pali(n) && !x.zgasl) x.zgasl = teraz; if (x.zgasl && !run) x.ciecie = true; if (x.ciecie && run) { x.puszcz = teraz; x.byl = false; g.SYS787.stopSil(n, 'aw', false); g.SYS787.zamkniety(n); rusza[n] = teraz + 20000; } }
        else if (pali(n) && teraz - x.puszcz > 5000) napraw('zgas' + k); }, wyl: function (x) { ozyw(n, x); }, dziala: function () { return !pali(n); } });
    dod('sil' + k, 'silniki', 'Awaria silnika: ' + s[2] + ', nie odpali', 'Engine failure, ' + s[3] + ': no restart', { krok: function (x) { dus(n, x); }, wyl: function (x) { ozyw(n, x); }, dziala: function () { return !pali(n); } });
  });
  /* Zderzenie z ptakami: dwa skutki po polowie (uzytkownik, 2026-12-29): gasna oba silniki i da sie je odpalic, albo pali sie jeden, lewy lub prawy. Skutki to zwykle awarie z tej listy, wiec naprawia sie je tak samo.
     Ptaki i ich lot: gra/ptaki.mjs (uderzenie po 130 m). Ponizej 60 kt zdarzenie czeka. */
  function ptakiKon() { W('L:MOD787_PTAKI_L', 'number', 0); W('L:MOD787_PTAKI_R', 'number', 0); W('L:MOD787_DZ_PTAKI', 'number', 0); }
  dod('ptaki', 'zdarz', 'Zderzenie z ptakami (od 60 kt)', 'Bird strike (from 60 kt)', {
    wl: function (x) { x.ogien = Math.random() < 0.5; x.sil = !x.ogien ? ['L', 'R'] : Math.random() < 0.5 ? ['L'] : ['R']; },
    krok: function (x) {
      if (!x.v) { var v = A('AIRSPEED TRUE', 'knots') * 0.5144; if (v < 31) return; x.v = v; x.t0 = A('E:SIMULATION TIME', 'seconds'); x.zeg = teraz; W('L:MOD787_PTAKI_T0', 'number', x.t0); W('L:MOD787_PTAKI_V', 'number', v); x.sil.forEach(function (k) { W('L:MOD787_PTAKI_' + k, 'number', 1); }); return; }
      var s = x.t0 ? A('E:SIMULATION TIME', 'seconds') - x.t0 : (teraz - x.zeg) / 1000;
      if (!x.bum && s >= 130 / x.v) { x.bum = teraz; W('L:MOD787_DZ_PTAKI', 'number', 1);
        x.sil.forEach(function (k) { if (pali(k === 'L' ? 1 : 2)) wywolaj((x.ogien ? 'ogienENG' : 'zgas') + k); }); }
      if (x.bum && teraz - x.bum > 1500) { W('L:MOD787_DZ_PTAKI', 'number', 0); if (s > 220 / x.v) { ptakiKon(); delete wl.ptaki; } }
    }, wyl: ptakiKon, dziala: function (x) { return x.v ? true : null; } });
  [['ENG L', 'Pożar silnika: lewy', 'Engine fire, left'], ['ENG R', 'Pożar silnika: prawy', 'Engine fire, right'], ['APU', 'Pożar APU', 'APU fire'], ['PRZOD', 'Pożar w przedniej ładowni', 'Forward cargo fire'], ['TYL', 'Pożar w tylnej ładowni', 'Aft cargo fire']].forEach(function (x) {
    /* zgaszony butla znika z listy sam */
    dod('ogien' + x[0].replace(' ', ''), 'ogien', x[1], x[2], { wl: function () { g.SYS787.zapal(x[0]); }, wyl: function (q) { g.SYS787.zgas(x[0]); if (q.zabil) napraw(q.zabil); }, krok: function (q) { if (teraz - q.od > 3000 && !g.SYS787.pali(x[0])) delete wl[this.id];
      /* nieodciety plonacy silnik po 30 s traci ciag i pada na dobre (czas na oko; do 0.9.37 byly 2 minuty i wygladalo, ze pozar nic nie robi) */
      else if (/^ENG/.test(x[0]) && teraz - q.od > 30000 && pali(x[0] === 'ENG L' ? 1 : 2)) { q.zabil = 'sil' + x[0].slice(4); wywolaj(q.zabil); } }, dziala: function () { return !!g.SYS787.pali(x[0]); } });
  });
  dod('czujnik', 'ogien', 'Wykrywanie pożaru: test nie przejdzie', 'Fire detection: the test will fail', { dziala: function () { return true; } });
  ['L1', 'L2', 'R1', 'R2'].forEach(function (k, i) { var n = i + 1; /* odcina i przywraca wylaczniki() w systemy.js: GEN CTRL zostaje na ON, a gra sama daje ELEC GEN OFF */ dod('gen' + k, 'prad', 'Generator silnika ' + k, 'Engine generator ' + k, { dziala: function () { return A('GENERAL ENG MASTER ALTERNATOR:' + n, 'bool') < 0.5; } }); });
  dod('apuf', 'prad', 'APU: nie uruchomi się', 'APU: will not start', { krok: function (x) { if (A('APU PCT RPM', 'percent') > 5 && teraz > (x.n || 0)) { x.n = teraz + 2000; K('APU_OFF_SWITCH'); } }, dziala: function () { return A('APU PCT RPM', 'percent') < 50; } });
  dod('ratf', 'prad', 'RAT: nie wysunie się', 'RAT: will not deploy', { dziala: function () { return !(g.SYS787 && g.SYS787.rat && g.SYS787.rat()); } });
  /* cala hydraulika: przelacznik gry, a gdy po 8 s cisnienie dalej jest, trzymamy tez wylaczone wszystkie szesc pomp i puste zbiorniki plynu */
  dod('hyd', 'hyd', 'Cała hydraulika', 'Complete hydraulic failure', { wl: function (x) { x.p = cisn(); x.off = {}; K('TOGGLE_HYDRAULIC_FAILURE'); },
    krok: function (x) { if (teraz - x.od < 8000 || teraz < (x.n || 0)) return; x.n = teraz + 1000; if (!x.wiecej && (x.p < 1000 || cisn() < x.p * 0.5)) return; x.wiecej = true;
      for (var i = 1; i < 7; i++) if (A('HYDRAULIC SWITCH:' + i, 'bool') > 0.5) { x.off[i] = 1; K('HYDRAULIC_SWITCH_TOGGLE', i); } for (i = 1; i < 4; i++) W('HYDRAULIC RESERVOIR PERCENT:' + i, 'percent over 100', 0); },
    wyl: function (x) { K('TOGGLE_HYDRAULIC_FAILURE'); if (!x.wiecej) return; for (var i = 1; i < 4; i++) W('HYDRAULIC RESERVOIR PERCENT:' + i, 'percent over 100', 1); for (i in x.off) if (A('HYDRAULIC SWITCH:' + i, 'bool') < 0.5) K('HYDRAULIC_SWITCH_TOGGLE', +i); },
    dziala: function (x) { return x.p < 1000 ? null : cisn() < x.p * 0.5 ? true : teraz - x.od > 30000 ? false : null; } });
  [[1, 'L', 'lewy silnik', 'left engine'], [2, 'R', 'prawy silnik', 'right engine']].forEach(function (s) { dod('pomh' + s[1], 'hyd', 'Pompa hydrauliczna: ' + s[2], 'Hydraulic pump, ' + s[3], { dziala: function () { return A('HYDRAULIC SWITCH:' + s[0], 'bool') < 0.5; } }); });
  /* hamulec: przelacznik gry i dodatkowo puszczamy pedal po tej stronie, bo samego przelacznika nie da sie odczytac */
  [['L', 'lewy', 'left', 'LEFT'], ['R', 'prawy', 'right', 'RIGHT']].forEach(function (s) { var ev = 'TOGGLE_' + s[3] + '_BRAKE_FAILURE'; dod('ham' + s[0], 'hyd', 'Hamulec: ' + s[1], 'Brake, ' + s[2], { wl: function () { K(ev); }, wyl: function () { K(ev); },
    krok: function () { if (A('BRAKE ' + s[3] + ' POSITION', 'position') > 0.02) K('AXIS_' + s[3] + '_BRAKE_SET', -16383); }, dziala: function () { return true; } }); });
  [[3, 'lewa tylna', 'L AFT'], [4, 'lewa przednia', 'L FWD'], [5, 'prawa tylna', 'R AFT'], [6, 'prawa przednia', 'R FWD']].forEach(function (p) { trzyma('pomp' + p[0], 'paliwo', 'Pompa paliwa: ' + p[1], 'Fuel pump ' + p[2], function () { return A('FUELSYSTEM PUMP SWITCH:' + p[0], 'number'); }, function () { K('FUELSYSTEM_PUMP_OFF', p[0]); }, function () { K('FUELSYSTEM_PUMP_ON', p[0]); }); });
  /* 0,55 galona na sekunde = ok. 100 kg na minute */
  [[2, 'L', 'lewy zbiornik', 'left tank'], [3, 'R', 'prawy zbiornik', 'right tank']].forEach(function (z) { var v = 'FUELSYSTEM TANK QUANTITY:' + z[0]; dod('wyc' + z[1], 'paliwo', 'Wyciek paliwa: ' + z[2], 'Fuel leak, ' + z[3], { krok: function (x) { if (teraz < (x.n || 0)) return; x.n = teraz + 1000; var q = A(v, 'gallons'); if (x.pocz === undefined) x.pocz = q; x.jest = q; if (q > 0.6) W(v, 'gallons', q - 0.55); }, dziala: function (x) { return x.pocz === undefined ? null : x.pocz - x.jest > 0.5; } }); });
  dod('dekomp', 'powietrze', 'Rozhermetyzowanie', 'Rapid decompression', { wl: function () { if (!A('PRESSURIZATION DUMP SWITCH', 'bool')) K('PRESSURIZATION_PRESSURE_DUMP_SWITCH'); }, wyl: function () { if (A('PRESSURIZATION DUMP SWITCH', 'bool')) K('PRESSURIZATION_PRESSURE_DUMP_SWITCH'); }, dziala: function () { return A('PRESSURIZATION DUMP SWITCH', 'bool') > 0.5; } });
  prze('pitot', 'przyrz', 'Zatkana rurka Pitota', 'Pitot blockage', 'TOGGLE_PITOT_BLOCKAGE', function () { return [A('AIRSPEED INDICATED', 'knots'), A('AIRSPEED TRUE', 'knots')]; }, stoiPred); prze('static', 'przyrz', 'Zatkany port statyczny', 'Static port blockage', 'TOGGLE_STATIC_PORT_BLOCKAGE', function () { return [A('INDICATED ALTITUDE', 'feet'), A('PLANE ALTITUDE', 'feet')]; }, stoiWys);
  trzyma('ap', 'przyrz', 'Autopilot się rozłącza', 'Autopilot disconnects', function () { return A('AUTOPILOT MASTER', 'bool'); }, function () { K('AUTOPILOT_OFF'); }, function () {});

  function jest(id) { return L.filter(function (x) { return x.id === id; })[0]; }
  function wywolaj(id) { var x = jest(id); if (!x || wl[id]) return; delete czek[id]; wl[id] = { od: Date.now() }; if (x.wl) x.wl(wl[id]); }
  function napraw(id) { delete czek[id]; var x = jest(id), s = wl[id]; if (!x || !s) return; delete wl[id]; if (x.wyl) x.wyl(s); }
  /* kazda naprawa z tabletu napelnia tez zuzyte butle gasnicze */
  function butle() { if (g.SYS787 && g.SYS787.napelnij) g.SYS787.napelnij(); }
  /* kiedy: { typ: 'teraz' | 'wys' (ft) | 'pred' (kt) | 'min', v } */
  function uzbroj(id, kiedy) {
    if (!jest(id) || wl[id]) return; if (!kiedy || kiedy.typ === 'teraz') return wywolaj(id);
    czek[id] = { typ: kiedy.typ, v: kiedy.v, od: Date.now(), str: kiedy.typ === 'wys' ? A('PLANE ALTITUDE', 'feet') < kiedy.v : 0 };
  }
  function spelnione(c) { return c.typ === 'min' ? teraz - c.od >= c.v * 60000 : c.typ === 'pred' ? A('AIRSPEED INDICATED', 'knots') >= c.v : (A('PLANE ALTITUDE', 'feet') < c.v) !== c.str; }
  /* ptaki losuja sie tylko nisko (do 3500 ft nad ziemia), bo wyzej prawie ich nie ma */
  /* losowe: szansa w procentach na kazda godzine w powietrzu. Na godzine losujemy raz: czy (u) i w ktorej chwili (f), wiec przestawianie paska nie daje nowych prob.
     Najwyzej jedna silnikowa naraz i nigdy cala elektryka albo hydraulika. Czas lotu z gry: pauza go nie liczy, przyspieszenie tak. */
  function losowa() {
    var sil = function (x) { return x.kat === 'silniki' || x.id === 'ptaki' || /^ogienENG/.test(x.id); }, jestSil = L.some(function (x) { return wl[x.id] && sil(x); });
    var p = L.filter(function (x) { return ['apuf', 'ratf', 'hyd', 'czujnik', 'hamL', 'hamR'].indexOf(x.id) < 0 && !wl[x.id] && !(jestSil && sil(x)) && !(x.id === 'ptaki' && A('PLANE ALT ABOVE GROUND', 'feet') > 3500); }); if (p.length) wywolaj(p[Math.floor(Math.random() * p.length)].id);
  }
  function losuj() {
    var c = A('E:ABSOLUTE TIME', 'seconds'), d = c - (losC || c); losC = c; if (ziemia !== false || d <= 0 || d > 60) return;
    var h = Math.floor(lot / 3600); if (!godz || godz.h !== h) godz = { h: h, u: Math.random() * 100, f: (h + Math.random()) * 3600 };
    var przed = lot; lot += d; if (przed <= godz.f && lot > godz.f && godz.u < losP) losowa();
  }
  var ost = 0;
  function krok(t) {
    teraz = t; ruszaj(); for (var id in wl) { var x = jest(id); if (x.krok) x.krok(wl[id]); } if (t - ost < 500) return; ost = t;
    for (id in czek) if (spelnione(czek[id])) wywolaj(id);
    var z = A('SIM ON GROUND', 'bool') > 0.5; if (ziemia === null) ziemia = z; if (z !== ziemia) { if (!odZ) odZ = t; if (t - odZ > 3000) { ziemia = z; odZ = 0; } } else odZ = 0;
    losuj();
  }
  g.AWARIE787 = { lista: L, krok: krok, uzbroj: uzbroj, napraw: function (id) { var byla = !!wl[id]; napraw(id); if (byla) butle(); }, ma: function (id) { return !!wl[id]; }, naprawWsz: function () { czek = {}; Object.keys(wl).forEach(napraw); butle(); if (g.SYS787 && g.SYS787.chowajRat) g.SYS787.chowajRat(); },
    losowe: function (p) { losP = p; },
    stan: function (id) { var x = jest(id), s = wl[id]; if (czek[id]) return { czeka: czek[id] }; if (!s) return null; return { od: s.od, ok: x.dziala ? x.dziala(s) : null, swieza: Date.now() - s.od < 7000 }; },
    ile: function () { return { trwa: Object.keys(wl).length, czeka: Object.keys(czek).length, butle: !!(g.SYS787 && g.SYS787.puste && g.SYS787.puste()), rat: !!(g.SYS787 && g.SYS787.rat && g.SYS787.rat()) }; } };
})(typeof window !== 'undefined' ? window : globalThis);
