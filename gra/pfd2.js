/* Osobny ekran glowny pierwszego oficera (Index=2): ten sam kod gry co u kapitana, ale z danymi prawej strony (drugi uklad danych powietrznych, wysokosciomierz 2 z pokretla BARO po prawej, zrodla i mapka prawego fotela).
   Alarmy glosowe, zapisy do gry i przyciski EFIS bez numeru strony obsluguje tylko ekran kapitana. Ten ekran prosi pozostale o plan i ustawienia, a sam nic nie nadaje. Plik wczytuje sie PRZED kodem gry. */
(function (g) {
  var PROSBY = /^(event_bus$|flightpath_sync_options_request|fplsync_fplRequest|performancePlanRequestSync(?!Response)|usersetting_init_cross_)/, wolno = false, C = g.Coherent, wolaj = C.call, rej = g.RegisterGenericDataListener;
  function przepusc(d) { return !!d && (PROSBY.test(d.topic) || !!d.data && d.data.type === 'DumpRequest'); }
  C.call = function (n) { if (!wolno && /^setValue|^setGameVar|^TRIGGER_KEY_EVENT$|^PLAY_INSTRUMENT_SOUND/.test(n)) return Promise.resolve(); return wolaj.apply(C, arguments); };
  g.SetStoredData = function () { return null; };
  g.RegisterGenericDataListener = function (gotowe) {
    var s = rej(gotowe), slij = s.send;
    s.send = function (klucz, p) { if (klucz === 'wt.eb.evt') { var d = p.data.filter(przepusc); if (!d.length) return; p = { busId: p.busId, packagedId: p.packagedId, data: d }; } return slij.call(s, klucz, p); };
    return s;
  };
  /* bez tego ekran szukalby w panel.xml zasilania pod nazwa WTB78x_PFD_2, ktorej tam nie ma */
  /* BaseInstrument to klasa, a nie pole okna: g.BaseInstrument bylo puste, plik sie tu wywracal i do 0.9.36 na tym ekranie nie dzialalo nic naszego (F/D, kursor, gaszenie bez pradu; odczyt z gry 2026-12-29) */
  var naz = BaseInstrument.prototype.setInstrumentIdentifier; BaseInstrument.prototype.setInstrumentIdentifier = function () { return naz.call(this, 'WTB78x_PFD'); };
  /* po kodzie gry: nasze wlasne zmienne przechodza, a z przyciskow EFIS zostaje sam stoper, bo kazdy ekran liczy go u siebie */
  g.PFD2787 = { po: function () {
    var ust = g.SimVar.SetSimVarValue; g.SimVar.SetSimVarValue = function (n) { var b = wolno; wolno = b || /^L:MOD787_/.test(n); try { return ust.apply(g.SimVar, arguments); } finally { wolno = b; } };
    var pr = 0; (function szukaj() { var e = document.querySelector('wtb78x-pfd'); if (!e) { if (pr++ < 2000) setTimeout(szukaj, 50); return; }
      var zd = e.onInteractionEvent; e.onInteractionEvent = function (a) { if (a && /AS01B_PFD_(?!BTN_Clock)|^AP_BARO_/.test(String(a[0]))) return; return zd.apply(e, arguments); }; })();
  } };
})(window);
