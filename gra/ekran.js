/* Ekran tabletu przy szybie: osobny przyrzad w kokpicie, nie aplikacja w EFB gry. */
(function () {
  class Tablet787 extends BaseInstrument {
    get templateID() { return 'MOD787_TABLET'; }
    get isInteractive() { return true; }
    connectedCallback() {
      super.connectedCallback(); if (this.t787) return;
      var m = this.querySelector('#t787') || this;
      try {
        var st = document.createElement('style'); st.appendChild(document.createTextNode(window.STYL787)); document.head.appendChild(st);
        var k = document.createElement('div'); k.innerHTML = '<div id="ekran"><div id="gora"></div><div id="strona"></div><div id="nakladka"></div><div id="sciemnij"></div></div>';
        m.appendChild(k); this.t787 = EFB787(k, MOST787); this.t787.skala(); SYS787.start(); KAB787.start();
        /* notatki: pisanie z klawiatury komputera bez skrotow gry */
        var nr = 'mod787_tablet', pole = function (tak) { try { if (tak) Coherent.trigger('FOCUS_INPUT_FIELD', nr, '', '', '', false); else Coherent.trigger('UNFOCUS_INPUT_FIELD', nr); } catch (e) {} };
        k.addEventListener('focus', function (e) { if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) pole(true); }, true);
        k.addEventListener('blur', function (e) { if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) pole(false); }, true);
        /* strona przerysowana w trakcie pisania: pole znika bez zdarzenia blur */
        var bylo = false; setInterval(function () { var a = document.activeElement, t = !!a && k.contains(a) && /^(INPUT|TEXTAREA)$/.test(a.tagName); if (bylo && !t) pole(false); bylo = t; }, 500);
      } catch (e) {
        m.innerHTML = '<p style="padding:40px;font-size:24px;color:#fff;background:#7a1f1a">Tablet error: ' + String(e && e.message || e).replace(/</g, '&lt;') + '</p>'; console.error('[787 tablet]', e);
      }
    }
  }
  window.MOD787TABLET = '__WERSJA__'; registerInstrument('mod787-tablet', Tablet787);
})();
