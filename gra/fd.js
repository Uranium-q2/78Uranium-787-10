/* FD osobno dla kapitana i pierwszego oficera. Gra laczy obie strony w dwoch miejscach: MFD z autopilotem przepisuje stan FD na druga strone, a PFD pokazuje FD, gdy wlaczony jest ktorykolwiek.
   Dziala tylko, gdy wczytaly sie nasze osobne przelaczniki (L:MOD787_FD_OSOBNO); bez nich zostaje zachowanie gry, bo jej dwa przelaczniki maja jedno wspolne zdarzenie i drugiej strony nie daloby sie wlaczyc. */
(function (g) {
  var TEMAT = 'ap_boeing_flight_director_is_active_', podpiete = false, osobno = null, ost = false, pub, bus, obcy;
  function krok() {
    var e = g.document.querySelector('wtb78x-mfd,wtb78x-pfd'), f = e && e.fsInstrument; if (!f) return;
    var o = false; try { o = g.SimVar.GetSimVarValue('L:MOD787_FD_OSOBNO', 'number') > .5; } catch (x) {}
    if (/mfd/i.test(e.tagName)) { if (f.apConfig && !!f.apConfig.independentFds !== o) f.apConfig.independentFds = o; return; }
    if (!podpiete) { if (!f.bus || !f.bus.pub) return; podpiete = true; bus = f.bus; pub = bus.pub; obcy = TEMAT + (e.instrumentIndex === 2 ? 1 : 2);
      var p = bus._eventCache && bus._eventCache.get(obcy); ost = !!(p && p.data);
      bus.pub = function (t, d, s, c) { if (t === obcy) { ost = !!d; if (osobno) d = false; } return pub.call(bus, t, d, s, c); }; }
    if (o !== osobno) { osobno = o; pub.call(bus, obcy, o ? false : ost, false, true); }
  }
  g.setInterval(krok, 500);
})(window);
