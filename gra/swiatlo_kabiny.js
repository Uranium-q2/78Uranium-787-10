/* Swiatla kabiny: sceny jak na panelu zalogi 787. Panel (gra/panel_zalogi.js) zapisuje numer sceny strefy w L:MOD787_KS_1..3, tutaj scena lagodnie przechodzi w druga, a wynik ida do potencjometrow 60-68 (gra/kabina_wnetrze.mjs).
   Strefy: 1 business, 2 premium, 3 economy; barwy: biel, blekit, bursztyn. Scena 0 = swiatlo z gry, nasze lampy zgaszone.
   Nazwy scen z opisow 787 (boarding, takeoff/landing, main, meal, sleep, sunrise); barwy i czasy dobrane na oko, bo linie ustawiaja wlasne. */
(function (g) {
  var SC = [['DEFAULT', [0, 0, 0], 4], ['BOARDING DAY', [1, 0.15, 0], 10], ['BOARDING NIGHT', [0.4, 0.35, 0.1], 10], ['TAKEOFF / LANDING', [0.1, 0.22, 0], 10], ['MAIN CABIN DAY', [0.8, 0.35, 0], 12], ['MAIN CABIN NIGHT', [0.18, 0.35, 0.05], 12], ['MEAL', [0.55, 0, 0.35], 12], ['SUNSET', [0.1, 0.12, 0.8], 30], ['SLEEP', [0, 0.1, 0], 30], ['SUNRISE', [0.3, 0.08, 0.6], 30], ['CABIN OFF', [0, 0, 0], 4]];
  var teraz = [], skad = [], nr = [], od = [], byl = {}, t = null, pop = 0;
  for (var i = 0; i < 3; i++) { teraz.push([0, 0, 0]); skad.push([0, 0, 0]); nr.push(0); od.push(0); }
  function v(n, j) { try { return g.SimVar.GetSimVarValue(n, j || 'number') || 0; } catch (e) { return 0; } }
  function u(n, w) { if (byl[n] === w) return; byl[n] = w; try { g.SimVar.SetSimVarValue('L:MOD787_' + n, 'number', w); } catch (e) {} }
  function krok(ms) {
    var prad = v('ELECTRICAL MAIN BUS VOLTAGE', 'volts') > 20;
    for (var s = 0; s < 3; s++) {
      var n = Math.round(v('L:MOD787_KS_' + (s + 1))); if (!SC[n]) n = 0;
      if (n !== nr[s]) { nr[s] = n; skad[s] = teraz[s].slice(); od[s] = ms; }
      var p = Math.min(1, (ms - od[s]) / 1000 / SC[n][2]), q = p * p * (3 - 2 * p);
      for (var k = 0; k < 3; k++) { teraz[s][k] = skad[s][k] + (SC[n][1][k] - skad[s][k]) * q; u('SW_' + (60 + s * 3 + k), prad ? Math.round(teraz[s][k] * 500) / 500 : 0); }
      u('KS_RUCH_' + (s + 1), p < 1 && od[s] ? 1 : 0);
    }
  }
  g.KAB787 = { sceny: SC, krok: krok, start: function () { if (!t) t = g.setInterval(function () { try { krok(Date.now()); } catch (e) { if (pop++ < 3) console.error('[787 swiatlo]', e); } }, 100); }, stop: function () { g.clearInterval(t); t = null; } };
})(typeof window !== 'undefined' ? window : globalThis);
