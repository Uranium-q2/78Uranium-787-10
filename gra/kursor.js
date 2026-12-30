/* Kursor samolotu prowadzony myszka gracza. Dziala w kazdym ekranie: ruch myszki po ekranie przejmuje kursor, zjechanie zostawia go tam, gdzie stal.
   Przyciski EFB / L / R / LWR obok klawiatury przenosza go na srodek wybranego ekranu. Jest zawsze tylko na jednym ekranie.
   Wiadomo ze zrodel: skok miedzy ekranami przyciskami, kolor magenta kursora. Ramke na przyciskach rysuje sama gra, wiec naszej nie ma. Ksztalt i rozmiar: na oko. */
(function (g) {
  if (g.KURSOR787) g.KURSOR787.stop();
  g.KURSOR787 = { stop: function () {}, start: function (o) {
    /* o: nr (numer ekranu w L:MOD787_KURSOR), korzen, pola (selektor klikalnych), obszar() -> [x, y, szer, wys] w pikselach strony */
    g.KURSOR787.stop(); var d = document, x = 0, y = 0, jest = false, skok = -1, t, zyje = true, cel = null;
    var w = d.createElement('div'); w.id = 'kur787'; w.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;z-index:99999;pointer-events:none;display:none';
    w.innerHTML = '<svg width="40" height="40" viewBox="-20 -20 40 40" style="position:absolute;pointer-events:none"><path d="M-17 0H-5M5 0H17M0-17V-5M0 5V17" stroke="#000" stroke-width="6" fill="none"/><path d="M-16 0H-5M5 0H16M0-16V-5M0 5V16" stroke="#ff40ff" stroke-width="3" fill="none"/></svg>';
    o.korzen.appendChild(w); var kr = w.lastChild, S = o.skala || 1; kr.setAttribute('width', 40 * S); kr.setAttribute('height', 40 * S); var ile = 0;
    function L(n) { try { return g.SimVar.GetSimVarValue('L:MOD787_' + n, 'number') || 0; } catch (e) { return 0; } }
    function U(n, v) { try { g.SimVar.SetSimVarValue('L:MOD787_' + n, 'number', v); } catch (e) {} }
    function rys() {
      var r = o.korzen.getBoundingClientRect(), sk = r.width / (o.korzen.offsetWidth || r.width) || 1, e = jest ? d.elementFromPoint(x, y) : null, ok = !o.zasilanie || o.zasilanie();
      w.style.display = jest && ok ? 'block' : 'none'; if (!jest || !ok) { cel = null; return; }
      kr.style.left = ((x - r.left) / sk - 20 * S) + 'px'; kr.style.top = ((y - r.top) / sk - 20 * S) + 'px';
      cel = e && e.closest ? e.closest(o.pola) : null; if (cel && (cel.disabled || o.martwe && o.martwe.test(String(cel.getAttribute('class'))))) cel = null;
    }
    /* kazdy fotel pamieta swoj wybor (KURSOR_W1 lewy, KURSOR_W2 prawy); ruch myszki zmienia tylko ten, w ktorym siedzi gracz (KURSOR_STR, ustala gra/systemy.js) */
    var wT = 0; function wybor() { var t = Date.now(), n; if (t - wT < 150) return; wT = t; n = 'KURSOR_W' + (L('KURSOR_STR') > .5 ? 2 : 1); if (L(n) !== o.nr) U(n, o.nr); }
    function ruch(e) { ile++; x = e.clientX; y = e.clientY; wybor(); if (!jest) { jest = true; U('KURSOR', o.nr); g.KURSOR787.moj = Date.now(); } rys(); }
    function puls() {
      if (!zyje) return; var n = L('KURSOR'), s = L('KURSOR_SKOK'), mam = n === o.nr, a;
      /* wlasny zapis zmiennej dochodzi po chwili */
      if (!mam && jest && Date.now() - (g.KURSOR787.moj || 0) < 400) return;
      if (skok < 0) skok = s; if (mam && (s !== skok || !jest)) { a = o.obszar(); if (s !== skok || !x) { x = a[0] + a[2] / 2; y = a[1] + a[3] / 2; } }
      skok = s; jest = mam; rys();
    }
    d.addEventListener('mousemove', ruch, true); t = setInterval(puls, 100);
    g.KURSOR787.stan = function () { return { ile: ile, x: x, y: y, jest: jest, cel: cel ? (cel.textContent || '').trim().slice(0, 40) : null }; };
    g.KURSOR787.wybierz = function () { if (jest && cel) cel.click(); };
    g.KURSOR787.stop = function () { zyje = false; clearInterval(t); d.removeEventListener('mousemove', ruch, true); if (w.parentNode) w.parentNode.removeChild(w); };
  } };
})(window);
