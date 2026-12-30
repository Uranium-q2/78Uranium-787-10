/* Checklista samolotu (CHKL na MFD): punkt "Oxygen" w PREFLIGHT. Gra go pomija, bo w zwyklym 787 nie da sie sprawdzic tlenu; u nas dziala suwak i galka maski. Nazwa i wartosc sa z zakomentowanej linii w kodzie gry.
   Odhacza sie go recznie. Plik wczytuje sie po kodzie gry, a przed utworzeniem ekranu (registerInstrument czeka co najmniej sekunde). Musi byc na wszystkich trzech MFD, bo przesylaja sobie numery punktow. */
(function () {
  try {
    var stara = B787Checklists.getNormalChecklists;
    B787Checklists.getNormalChecklists = function () {
      var l = stara.apply(this, arguments);
      try {
        var i = l.findIndex(function (c) { return c.name === BoeingChecklistNames.PREFLIGHT; }), c = l[i];
        if (c && !c.items.some(function (p) { return /oxygen/i.test(p.name); })) l[i] = new BoeingChecklist(c.name, c.autocompletePhase, [new BoeingChecklistItem('Oxygen', 'Tested, 100%')].concat(c.items));
      } catch (e) { console.error('[787 lista]', e); }
      return l;
    };
  } catch (e) { console.error('[787 lista]', e); }
})();
