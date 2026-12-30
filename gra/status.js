/* STATUS MESSAGES na stronie SYS > STAT. Gra rysuje ramke, ale jej lista jest zawsze pusta (messageArray = []). Wpis jest, dopoki trwa usterka; samo wylaczenie przyciskiem to nie usterka.
   Nazwa ELEC GEN SYS (L1, R2) pochodzi z listy zakomentowanej w kodzie strony STAT w grze; L2 i R1 tak samo. Ze pokazuje sie przy odlaczonym napedzie i awarii generatora, to nasz wniosek.
   Butle i czujnik pozaru: nazw z listy STATUS nie znalezlismy, wiec ich tu nie ma (sa na EICAS). Nowy wpis = nowa linia w WPISY. L:MOD787_ST_*: gra/systemy.js. */
(function (g) {
  var WPISY = ['L1', 'L2', 'R1', 'R2'].map(function (k, i) { return ['L:MOD787_ST_GEN_' + (i + 1), 'ELEC GEN SYS ' + k]; }), strony = [], lista = [];
  function czytaj() { return WPISY.filter(function (w) { try { return g.SimVar.GetSimVarValue(w[0], 'number') > .5; } catch (e) { return false; } }).map(function (w) { return w[1]; }); }
  /* gra rysuje liste przez getElementById, wiec przy dwoch stronach STAT na jednym ekranie trafia do pierwszej; dlatego po niej rysujemy wszystkie sami, kazda u siebie */
  function rysuj() { strony.forEach(function (s) { try { var e = s.displayArrayRef.instance; s.messageArray = lista.slice(); s.displayArray = lista.slice(0, 13); e.innerHTML = ''; FSComponent.render(s.renderStatusList(), e); } catch (x) {} }); }
  try {
    var P = B787SystemStatsPage.prototype;
    ['onAfterRender', 'onResume'].forEach(function (n) { var st = P[n]; P[n] = function () { var w = st.apply(this, arguments); if (strony.indexOf(this) < 0) strony.push(this); lista = czytaj(); rysuj(); return w; }; });
    g.setInterval(function () { if (!strony.length) return; var n = czytaj(); if (n.join() === lista.join()) return; lista = n; rysuj(); }, 1000);
  } catch (e) { console.error('[787 status]', e); }
})(window);
