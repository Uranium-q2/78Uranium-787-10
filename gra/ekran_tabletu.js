/* Tablet z gry w kokpicie 787-10 z 2024: caly ekran jest nasz, EFB gry zostaje pod spodem i wraca w innych samolotach. */
(function () {
  if (window.MOD787TAB && window.MOD787TAB.stop) window.MOD787TAB.stop();
  var kor = null, st = null, app = null, wid = null, t = null, bledow = 0;
  function nasz() { try { return /787-10/.test(SimVar.GetSimVarValue('TITLE', 'string') || ''); } catch (e) { return false; } }
  function zbuduj() {
    st = document.createElement('style'); st.id = 'mod787tab-st'; st.appendChild(document.createTextNode(window.STYL787)); document.head.appendChild(st);
    kor = document.createElement('div'); kor.id = 'mod787tab'; kor.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;width:100%;height:100%;z-index:2147483000;overflow:hidden;background:#17191b';
    var k = document.createElement('div'); k.innerHTML = '<div id="ekran"><div id="gora"></div><div id="strona"></div><div id="nakladka"></div><div id="sciemnij"></div></div>';
    kor.appendChild(k); document.body.appendChild(kor); app = EFB787(k, MOST787); app.skala();
  }
  function puls() {
    try {
      var n = nasz(); if (n && !kor) zbuduj();
      if (kor && kor.parentNode !== document.body) document.body.appendChild(kor);
      if (n !== wid) { wid = n; if (kor) { kor.style.display = n ? 'block' : 'none'; if (n) app.skala(); } }
    } catch (e) { if (bledow++ < 3) console.error('[787 tablet]', e); if (kor && !app) { kor.parentNode.removeChild(kor); kor = null; if (bledow >= 3) clearInterval(t); } }
  }
  window.MOD787TAB = { wersja: '__WERSJA__', stop: function () { clearInterval(t); [kor, st].forEach(function (x) { if (x && x.parentNode) x.parentNode.removeChild(x); }); window.MOD787TAB = null; } };
  t = setInterval(puls, 1000); puls();
})();
