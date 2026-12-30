/* Plan z SimBriefa -> trasa dla FMC. Uzywa jawnego kanalu gry (JS_LISTENER_PLANNEDROUTE z SDK), a punkty i procedury bierze z bazy gry,
   wiec cykl AIRAC planu i gry moze sie roznic: co nie pasuje, jest dopasowane albo pominiete i trafia na liste uwag. */
(function (g) {
  var CZEKAJ = 6000, bazaP = null, trasaP = null, cz = {};
  function icao(t, r, a, i) { return { __Type: 'JS_ICAO', type: t || '', region: r || '', airport: a || '', ident: i || '' }; }
  function klucz(x) { /* lotniska wracaja z dopisanym regionem, choc pyta sie bez niego */ return [x.type, x.type === 'A' ? '' : x.region, x.airport, x.ident].join('|').replace(/ /g, ''); }
  function pas(p) { var m = /^0?(\d{1,2})([LRC]?)$/.exec(p || ''); return { __Type: 'JS_RunwayIdentifier', number: m ? m[1] : '', designator: m ? m[2] : '' }; }
  function wzor() { return { __Type: 'JS_VfrPatternProcedure', type: '', isLeftTraffic: true, distance: 0, altitude: 0 }; }
  function limit(p) { return Promise.race([p, new Promise(function (_, z) { setTimeout(function () { z(new Error('timeout')); }, CZEKAJ); })]); }
  function przyszlo(x) { var k = klucz(x.icaoStruct); (cz[k] || []).forEach(function (f) { f(x); }); delete cz[k]; }
  function baza() { return bazaP || (bazaP = limit(new Promise(function (ok) { var l = g.RegisterViewListener('JS_LISTENER_FACILITY', function () { ['SendAirport', 'SendIntersection', 'SendVor', 'SendNdb'].forEach(function (n) { l.on(n, przyszlo); }); ok(); }); })).catch(function (e) { bazaP = null; throw e; })); }
  function kanal() { return trasaP || (trasaP = limit(new Promise(function (ok) { var l = g.RegisterViewListener('JS_LISTENER_PLANNEDROUTE', function () { ok(l); }); })).catch(function (e) { trasaP = null; throw e; })); }
  function wez(x) {
    var n = { A: 'AIRPORT', V: 'VOR', N: 'NDB', W: 'INTERSECTION' }[x.type]; if (!n) return Promise.resolve(null);
    return limit(new Promise(function (ok) { var k = klucz(x); (cz[k] = cz[k] || []).push(ok); var p = n === 'AIRPORT' ? g.Coherent.call('LOAD_AIRPORT_FROM_STRUCT', x, -1) : g.Coherent.call('LOAD_' + n + '_FROM_STRUCT', x); p.then(function (jest) { if (!jest) ok(null); }, function () { ok(null); }); })).catch(function () { return null; });
  }
  function odl(a, b, c, d) { var r = Math.PI / 180, x = Math.sin((c - a) * r / 2), y = Math.sin((d - b) * r / 2); return 6880.1 * Math.asin(Math.min(1, Math.sqrt(x * x + Math.cos(a * r) * Math.cos(c * r) * y * y))); }
  /* punkt o tej nazwie lezacy najdalej 5 nm od pozycji z planu */
  function znajdz(p) {
    return limit(g.Coherent.call('SEARCH_BY_IDENT_WITH_STRUCT', p.id, 0, 40)).then(function (r) {
      return Promise.all(r.filter(function (x) { return x.ident === p.id && /^[VNW]$/.test(x.type); }).map(wez));
    }).then(function (f) {
      f = f.filter(Boolean).map(function (x) { return { x: x, d: odl(p.lat, p.lon, x.lat, x.lon) }; }).sort(function (a, b) { return a.d - b.d; });
      return f[0] && f[0].d < 5 ? f[0].x : null;
    }).catch(function () { return null; });
  }
  function naDrodze(f, dr) { return !!f && (f.routes || []).some(function (r) { return r.name === dr; }); }
  /* ta sama procedura, moze z nowszym numerem: KERA5A -> KERA6A */
  function procedura(lista, nazwa, rw) {
    var w = pas(rw), lit = { L: 1, R: 2, C: 3 }[w.designator] || 0, m = /^([A-Z]+)\d([A-Z]?)$/.exec(nazwa || '');
    function pasuje(d) { var t = d.runwayTransitions || []; return !w.number || !t.length || t.some(function (r) { return +r.runwayNumber === +w.number && (!lit || !r.runwayDesignation || r.runwayDesignation === lit); }); }
    var dok = (lista || []).filter(function (d) { return d.name === nazwa && pasuje(d); })[0]; if (dok || !m) return dok || null;
    return lista.filter(function (d) { var q = /^([A-Z]+)\d([A-Z]?)$/.exec(d.name); return q && q[1] === m[1] && q[2] === m[2] && pasuje(d); })[0] || null;
  }
  function przejscie(d, n) { return n && (d.enRouteTransitions || []).some(function (t) { return t.name === n; }) ? n : ''; }
  function noga(p, f, via) {
    return { __Type: 'JS_EnrouteLeg', fixIcao: f ? f.icaoStruct : icao(), via: via || '', isPpos: false, hasLatLon: !f, lat: f ? 0 : p.lat, lon: f ? 0 : p.lon, hasPointBearingDistance: false, referenceIcao: icao(), bearing: 0, distance: 0, altitude: null, name: f ? '' : p.id };
  }
  function zbuduj(p) {
    var uw = [], sam = {};
    if (!p || p.probny) return Promise.reject(new Error('probny'));
    /* punkty SID i STAR daje sama procedura; zostaje ostatni punkt SID-u, bo od niego zaczyna sie droga */
    var pk = p.pkt.filter(function (x) { return x.ty !== 'apt' && x.id !== p.z.icao && x.id !== p.d.icao && !/^(TOC|TOD|T_O_C|T_O_D)$/.test(x.id); }), a = 0, b = pk.length;
    while (a < b && p.sid && pk[a].dr === p.sid) a++; if (a) a--;
    while (b > a && p.star && pk[b - 1].dr === p.star) b--;
    pk = pk.slice(a, b);
    return baza().then(function () { return Promise.all([wez(icao('A', '', '', p.z.icao)), wez(icao('A', '', '', p.d.icao)), Promise.all(pk.map(znajdz))]); }).then(function (o) {
      var od = o[0], dc = o[1], f = o[2], nogi = [], sid = null; /* STAR, podejscie i pas ladowania wybiera pilot w DEP ARR (zyczenie uzytkownika) */
      if (p.sid && od) { sid = procedura(od.departures, p.sid, p.z.pas); if (!sid) uw.push(['sid', p.sid]); else if (sid.name !== p.sid) uw.push(['nowa', p.sid, sid.name]); }
      for (var i = 0; i < pk.length; i++) {
        if (!f[i]) uw.push(['punkt', pk[i].id]);
        var dr = pk[i].dr, j = i;
        if (i && dr && !/^(DCT|NAT.*)$/.test(dr) && dr !== p.sid && dr !== p.star) {
          while (j + 1 < pk.length && pk[j + 1].dr === dr) j++;
          if (naDrodze(f[i - 1], dr) && naDrodze(f[j], dr)) { nogi.push(noga(pk[j], f[j], dr)); for (var q = i + 1; q <= j; q++) if (!f[q]) uw.push(['punkt', pk[q].id]); i = j; continue; }
          if (!sam[dr]) { sam[dr] = 1; uw.push(['droga', dr]); }
        }
        nogi.push(noga(pk[i], f[i], ''));
      }
      return { uwagi: uw, trasa: { __Type: 'JS_FlightPlanRoute', departureAirport: icao('A', '', '', p.z.icao), destinationAirport: icao('A', '', '', p.d.icao), enroute: nogi, departureRunway: pas(p.z.pas), destinationRunway: pas(''),
        departure: sid ? sid.name : '', departureTransition: sid ? przejscie(sid, p.sidT) : '', departureVfrPattern: wzor(), arrival: '', arrivalTransition: '',
        approach: { __Type: 'JS_ApproachIdentifier', type: '', runway: pas(''), suffix: '' }, approachTransition: '', approachVfrPattern: wzor(), cruiseAltitude: p.fl ? { __Type: 'JS_FlightAltitude', altitude: p.fl * 100, isFlightLevel: true } : null, isVfr: false } };
    });
  }
  function wyslij(p) { return zbuduj(p).then(function (r) { return kanal().then(function (l) { return limit(l.call('SEND_ROUTE_TO_AVIONICS', r.trasa)); }).then(function () { return r; }); }); }
  /* wagi i osiagi startowe: odbiera je gra/fmc_mfd.js na dolnym MFD i odsyla potwierdzenie */
  var lp = null, czp = {}, nrp = Date.now() % 1e8;
  function podaj(co, d) {
    lp = lp || limit(new Promise(function (ok) { var l = g.RegisterGenericDataListener(function () { l.onDataReceived('mod787.fmc.ok', function (o) { var f = czp[o.id]; delete czp[o.id]; if (f) f(o); }); ok(l); }); })).catch(function (e) { lp = null; throw e; });
    return lp.then(function (l) { return limit(new Promise(function (ok) { d.id = ++nrp; d.co = co; czp[d.id] = ok; l.send('mod787.fmc', d); })); }).then(function (o) { if (!o.ok) throw new Error(o.b || 'fmc'); return o; });
  }
  g.FMC787 = { zbuduj: zbuduj, wyslij: wyslij, wagi: function (d) { return podaj('wagi', d); }, start: function (d) { return podaj('start', { dane: d }); } };
})(typeof window !== 'undefined' ? window : globalThis);
