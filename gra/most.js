/* Laczy tablet z gra: dane samolotu, zapis ustawien, zegar. Kazdy odczyt moze sie nie udac, wtedy daje null. */
(function (g) {
  function v(n, j) { try { var x = g.SimVar.GetSimVarValue(n, j); return typeof x === 'number' && isFinite(x) ? x : null; } catch (e) { return null; } }
  var R = Math.PI / 180;
  function mile(a, b, c, d) { var s = Math.sin((c - a) * R / 2), t = Math.sin((d - b) * R / 2); return 6880.1 * Math.asin(Math.min(1, Math.sqrt(s * s + Math.cos(a * R) * Math.cos(c * R) * t * t))); }
  function dane() {
    var la = v('PLANE LATITUDE', 'degrees'), lo = v('PLANE LONGITUDE', 'degrees'); if (la === null || lo === null) return null;
    var mv = v('MAGVAR', 'degrees') || 0, wk = v('AMBIENT WIND DIRECTION', 'degrees'), p = v('FUEL TOTAL QUANTITY WEIGHT', 'pounds'), m = v('TOTAL WEIGHT', 'pounds');
    return { lat: la, lon: lo, kurs: v('PLANE HEADING DEGREES TRUE', 'degrees'), alt: v('INDICATED ALTITUDE', 'feet'), gs: v('GROUND VELOCITY', 'knots'), ziemia: v('SIM ON GROUND', 'bool'), ham: v('BRAKE PARKING POSITION', 'bool'),
      elew: v('GROUND ALTITUDE', 'feet'), pal: p === null ? null : p / 2.2046226, masa: m === null ? null : m / 2.2046226, oat: v('AMBIENT TEMPERATURE', 'celsius'), qnh: v('SEA LEVEL PRESSURE', 'millibars'),
      wKier: wk === null ? null : ((Math.round(wk - mv) % 360) + 360) % 360 || 360, wSila: v('AMBIENT WIND VELOCITY', 'knots') };
  }
  /* ostatni miniety punkt: odcinek trasy, przy ktorym samolot jest najblizej */
  function postep(k, la, lo, ost) {
    var naj = 1e9, w = ost, od = Math.max(0, ost);
    for (var i = od; i < k.length - 1; i++) {
      var l = mile(k[i].lat, k[i].lon, k[i + 1].lat, k[i + 1].lon), e = mile(la, lo, k[i].lat, k[i].lon) + mile(la, lo, k[i + 1].lat, k[i + 1].lon) - l;
      if (e < naj - 0.5) { naj = e; w = i; }
    }
    return naj < 40 ? w : ost;
  }
  /* czasy lotu; zwraca nazwe chwili do zapisania albo '' */
  function rejestr() {
    var byl = null, ile = 0, faza = null;
    return function (d, c) {
      if (!d || d.ziemia === null || d.gs === null) return '';
      var z = d.ziemia > 0.5; if (z === byl) ile++; else { byl = z; ile = 1; }
      if (faza === null) { faza = z; return ''; }
      if (ile >= 3 && z !== faza) { faza = z; if (!z && c.off && !c.up) return 'up'; if (z && c.up && !c.on) return 'dn'; }
      if (z && !c.off && d.gs > 1 && d.gs < 60) return 'off';
      if (z && c.dn && !c.on && d.gs < 0.5 && d.ham > 0.5) return 'on';
      return '';
    };
  }
  function zegar() {
    var s = v('E:ZULU TIME', 'seconds'), r = v('E:ZULU YEAR', 'number'), m = v('E:ZULU MONTH OF YEAR', 'number'), d = v('E:ZULU DAY OF MONTH', 'number');
    return s === null || !r || !m || !d ? Date.now() : Date.UTC(r, m - 1, d) + s * 1000;
  }
  function czytaj(k) {
    var x = null; try { if (typeof g.GetStoredData === 'function') x = g.GetStoredData(k); } catch (e) {}
    if (!x) try { x = g.localStorage.getItem(k); } catch (e) {}
    return x || null;
  }
  function zapisz(k, t) {
    var ok = false; try { if (typeof g.SetStoredData === 'function') { g.SetStoredData(k, t); ok = true; } } catch (e) {}
    if (!ok) try { g.localStorage.setItem(k, t); } catch (e) {}
  }
  function ustaw(n, j, w) { try { g.SimVar.SetSimVarValue(n, j, w); } catch (e) {} }
  /* GSX Pro: zmienne i plik menu opisane w instrukcji GSX (Developers, GSX Remote Control). */
  var gsx = {
    v: function (n) { return v('L:FSDT_GSX_' + n, 'number') || 0; }, u: function (n, w) { ustaw('L:FSDT_GSX_' + n, 'number', w); },
    menu: function (f) { var x = new XMLHttpRequest(); x.open('GET', '/InGamePanels/FSDT_GSX_Panel/menu?t=' + Date.now()); x.onload = function () { f(x.status === 200 || x.status === 0 ? x.responseText : ''); }; x.onerror = function () { f(''); }; x.send(); }
  };
  g.MOST787 = { druk: function () { return g.SYS787 || null; }, awarie: function () { return g.AWARIE787 || null; }, karty: g.KARTY787, gsx: gsx, v: v, ustaw: ustaw, klucz: function (k, w) { ustaw('K:' + k, 'number', w || 0); }, dane: dane, postep: postep, rejestr: rejestr, zegar: zegar, czytaj: czytaj, zapisz: zapisz, mile: mile };
})(typeof window !== 'undefined' ? window : globalThis);
