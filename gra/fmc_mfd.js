/* Odbiera dane z tabletu i wpisuje je do FMC. Dziala na dolnym MFD (Index 3); na pozostale ekrany FMC przenosi wpisy sam. */
(function () {
  var pr = 0, l = null; (function start() {
    var el = document.querySelector('wtb78x-mfd'), I = el && el.fsInstrument; if (!I || !I.fms || !I.bus) { if (pr++ < 800) setTimeout(start, 250); return; }
    var m = /Index=(\d)/i.exec(el.getAttribute('Url') || el.getAttribute('url') || ''); if (!m || +m[1] !== 3) return;
    function pub(t, d) { I.bus.getPublisher().pub(t, d, true, false); }
    function wagi(d) { /* to samo, co wpis pilota na PERF INIT; masy w funtach */
      var p = I.fms.performancePlanProxy, w = [];
      function daj(k, v) { if (typeof v === 'number' && isFinite(v) && p[k]) { p[k].set(v); w.push(k); } }
      daj('manualZfw', d.zfw); daj('reserveFuel', d.rez); daj('costIndex', d.ci); daj('takeoffCg', d.cg); if (p.cruiseAltitude.get() === null) daj('cruiseAltitude', d.alt);
      if (d.lot) { I.bus.getPublisher().pub('usersetting_sync_cross_fltNumber', { value: d.lot, syncTime: Date.now() }, true, true); w.push('lot'); }
      return w;
    }
    l = RegisterGenericDataListener(function () {
      l.onDataReceived('mod787.fmc', function (d) {
        var o = { id: d.id, ok: true }; try { if (d.co === 'wagi') o.w = wagi(d); else if (d.co === 'start') pub('efb_send_takeoff_data', d.dane); else o.ok = false; } catch (e) { o.ok = false; o.b = String(e && e.message); }
        l.send('mod787.fmc.ok', o);
      });
    });
  })();
})();
