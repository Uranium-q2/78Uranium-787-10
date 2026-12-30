/* Wspolne dla tabletu i wbudowanego EFB. */
(function (g) {
  /* Charty gry (Lido na calym swiecie, FAA w USA) przez JS_LISTENER_CHARTS. Kazda odpowiedz: f(blad, dane). */
  g.KARTY787 = (function () {
    var l = null, at = null, cz = {}, wid = null, ob = null;
    function gotowe(f) {
      if (l && at) return f(); var ile = 2, k = function () { if (--ile === 0) f(); };
      l = g.RegisterViewListener('JS_LISTENER_CHARTS', k); at = g.RegisterViewListener('JS_LISTENER_ATOMIC', k);
      [['SendChartIndex', 0], ['SendChartIndexError', 1], ['SendChartPages', 0], ['SendChartPagesError', 1]].forEach(function (x) { l.on(x[0], function (id, d) { var q = cz[id]; if (!q) return; delete cz[id]; if (x[1]) q(d || 1); else q(null, d); }); });
      l.on('SendLiveViewName', function (w, n, u) { if (ob && w === wid && u === ob.u) { var o = ob; ob = null; o.f(null, n); } });
      l.on('SendLiveViewError', function (w, e, u) { if (ob && w === wid && u === ob.u) { var o = ob; ob = null; o.f(e || 1); } });
    }
    function pytaj(f, a) {
      if (typeof g.RegisterViewListener !== 'function') return f(1);
      gotowe(function () { var id = g.AtomicSequence.getNext(); cz[id] = f; l.call.apply(l, [a[0], id].concat(a.slice(1))); setTimeout(function () { if (cz[id]) { delete cz[id]; f('czas'); } }, 15000); });
    }
    return {
      lista: function (icao, kto, f) { pytaj(f, ['GET_CHARTS_INDEX', { __Type: 'JS_ICAO', type: 'A', region: '', airport: '', ident: icao }, kto]); },
      strony: function (guid, f) { pytaj(f, ['GET_CHART_PAGES', guid]); },
      obraz: function (u, f) { var o = ob = { u: u, f: f }; setTimeout(function () { if (ob === o) { ob = null; f('czas'); } }, 15000); if (wid) return l.call('SET_CHART_VIEW_URL', wid, u); l.call('CREATE_CHART_VIEW').then(function (w) { wid = w; if (ob) l.call('SET_CHART_VIEW_URL', wid, ob.u); }); }
    };
  })();
})(typeof window !== 'undefined' ? window : globalThis);
