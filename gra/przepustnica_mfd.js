/* Kalibracja przepustnicy w grze. Trzeci MFD trzyma w kodzie gry dzwignie ciagu i ma wolny uchwyt keyEventHandler, przez ktory idzie kazdy ruch osi.
   Surowe polozenie osi oddajemy tabletowi (L:MOD787_OS_n), punkty bierzemy od niego (L:MOD787_KP_*). Bez gotowej kalibracji uchwyt niczego nie zmienia. */
(function (g) {
  var MAX = 16384, ZAPORKA = -0.025, OSIE = { AXIS_THROTTLE_SET: 0, THROTTLE_AXIS_SET_EX1: 0, AXIS_THROTTLE1_SET: 1, THROTTLE1_AXIS_SET_EX1: 1, AXIS_THROTTLE2_SET: 2, THROTTLE2_AXIS_SET_EX1: 2 };
  var fad, men, kal = null, ost = '', jest = 0, zOsi = [false, false, false], byl = {};
  function L(n) { try { return g.SimVar.GetSimVarValue('L:MOD787_' + n, 'number') || 0; } catch (e) { return 0; } }
  function U(n, w) { if (byl[n] === w) return; byl[n] = w; try { g.SimVar.SetSimVarValue('L:MOD787_' + n, 'number', w); } catch (e) {} }
  /* punkty zmieniaja sie po kolei, wiec bierzemy je dopiero, gdy dwa odczyty pod rzad sa takie same */
  function czytaj() {
    var w = PRZEP.ZMIENNE.map(L), t = w.join(); if (t === ost) { var c = PRZEP.zGry(w); kal = PRZEP.gotowa(c) ? c : null; U('KP_DZIALA', kal ? 1 : 0); } ost = t;
  }
  function polozenie(v) {                                       /* -100..100 -> dzwignia gry */
    if (v >= 0) return v / 100;
    var dol = Math.max(-1, fad.throttleLowerLimit.get()); if (!(dol < ZAPORKA)) return 0;
    return v >= -1 ? ZAPORKA / 2 : ZAPORKA + (-v - 1) / 99 * (dol - ZAPORKA);
  }
  function ruch(d) {
    var nr = OSIE[d.key]; if (nr === undefined || d.value0 === undefined) return false;
    var x = Math.max(-1, Math.min(1, d.value0 / MAX)), razem = !nr || men.keyEventHandlerController && men.keyEventHandlerController.isVrGroupInteractionOn();
    var ile = razem ? [1, 2] : [nr];
    ile.forEach(function (i) { jest |= i; U('OS_' + i, Math.round(x * 1000) / 1000); }); U('OS_JEST', jest);
    if (!kal) return false;
    var p = ile.map(function (i) { return PRZEP.licz(PRZEP.dla(kal, i - 1), x); }); if (p.some(function (v) { return v === null; })) return false;
    ile.forEach(function (i, k) {
      var s = fad.boeingEngineStates[i], rew = !!(s && s.reverseThrustEngaged), pos = polozenie(p[k]);
      /* Przy wlaczonym rewersie gra odwraca znak kazdej osi (rewers z przycisku). Po rewersie z osi tak byc nie moze, wiec do jego zgasniecia idzie nazwa zdarzenia bez "osi". */
      if (pos < 0) zOsi[i] = true; else if (!rew) zOsi[i] = false;
      men.setRawThrottleLeverPosition(pos * MAX, i, zOsi[i] ? 'THROTTLE' + i + '_SET' : d.key);
    });
    return true;
  }
  function podepnij() {
    var e = g.document.querySelector('wtb78x-mfd'), f = e && e.fsInstrument && e.fsInstrument.fadec, m = f && f.throttleLeverManager;
    if (!m || typeof m.setRawThrottleLeverPosition !== 'function' || !f.throttleLowerLimit || !f.boeingEngineStates) return;
    if (m !== men) { var stary = m.keyEventHandler; fad = f; men = m; U('OS_JEST', 0);
      m.keyEventHandler = function (d, s) { var z = false; try { z = ruch(d); } catch (x) {} return z || !!(stary && stary(d, s)); }; }
    czytaj();
  }
  g.setInterval(podepnij, 250);
})(window);
