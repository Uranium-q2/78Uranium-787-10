/* Ekran panelu zalogi (Cabin Attendant Panel) na wbudowanym ekranie gry nad fotelem zalogi przy drzwiach 1L; 1093 x 768, bo taki ma ksztalt. Uklad i barwy ze zdjec prawdziwych ekranow 787: gora z MAIN MENU i niebieskim tytulem, owalne przyciski po lewej, wybrane na zielono, sylwetka kadluba ze strefami.
   Dzialaja LIGHTING i DOOR STATUS; reszta menu jest blada i nieczynna. */
(function () {
  var SC = window.KAB787 ? window.KAB787.sceny.map(function (q) { return q[0]; }) : [], STR = ['BUSINESS', 'PREMIUM', 'ECONOMY'], MENU = [['LIGHTING', 'sw'], ['ATTENDANT<br>CALL'], ['TEMPERATURE'], ['DIMMABLE<br>WINDOWS'], ['WATER/WASTE<br>TANK STATUS'], ['PASSENGER<br>INFO SIGNS'], ['DOOR<br>STATUS', 'dr']];
  var KOL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 0], CSS = '#c787{position:absolute;left:0;top:0;width:1093px;height:768px;background:#0a9ccf;overflow:hidden;font-family:Roboto-Regular,Arial,sans-serif;color:#0b1f5c}#c787 div{position:absolute;box-sizing:border-box}' +
    '#c787 .p{border:3px solid #6f8fb8;border-radius:28px;background:#f2f6fb;font-size:18px;line-height:20px;font-weight:bold;text-align:center;display:flex;align-items:center;justify-content:center}#c787 .p.z{background:#19e019;border-color:#0b8a1a}#c787 .p.n{color:#9aa9bf;background:#dfe7ef;border-color:#a9bbcf}' +
    '#c787 .t{background:#0a62c4;color:#fff;font-size:34px;font-weight:bold;text-align:center;line-height:60px}#c787 .h{background:#11e4ee;font-size:21px;font-weight:bold;text-align:center;line-height:34px;border:2px solid #2d5aa8}#c787 .b{background:#dcdfe2;border:2px solid #2d5aa8}' +
    '#c787 .s{border:3px solid #17357c;background:#fff;font-size:20px;font-weight:bold;text-align:center}#c787 .s.z{background:#19e019}#c787 .s small{display:block;font-size:15px;line-height:19px;font-weight:normal;margin-top:4px}#c787 .l{font-size:22px;line-height:44px;padding-left:18px;background:#fff;border-bottom:1px solid #a8b6cc}#c787 .l.z{background:#19e019}#c787 .d{border:4px solid #12245e;font-size:22px;font-weight:bold;text-align:center;line-height:46px}';
  function div(k, x, y, w, h, t, a) { return '<div class="' + k + '" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px"' + (a ? ' data-a="' + a + '"' : '') + '>' + (t || '') + '</div>'; }
  function v(n, j) { try { return SimVar.GetSimVarValue(n, j || 'number') || 0; } catch (e) { return 0; } }
  function u(n, w) { SimVar.SetSimVarValue('L:MOD787_' + n, 'number', w); }
  /* st: str = strona, wyb = zaznaczone strefy, sc = zaznaczona scena; dane: ks, ruch, drzwi */
  function rysuj(st, d) {
    var h = div('p', 12, 12, 118, 60, 'MAIN<br>MENU', 'sw') + div('p n', 140, 12, 118, 60, '787-10') + div('t', 270, 10, 811, 64, st.str === 'dr' ? 'DOOR STATUS' : 'CABIN SCENE LIGHTING');
    MENU.forEach(function (m, i) { h += div('p' + (m[1] === st.str ? ' z' : m[1] ? '' : ' n'), 12, 92 + i * 94, 150, 78, m[0], m[1]); });
    h += div('b', 176, 84, 905, 672);
    if (st.str === 'dr') {
      h += '<svg style="position:absolute;left:528px;top:96px" width="200" height="648" viewBox="0 0 200 648"><rect width="200" height="648" fill="#2f62c8"/><path d="M100 14C132 22 146 60 146 104V500C146 560 122 610 100 634C78 610 54 560 54 500V104C54 60 68 22 100 14Z" fill="#c9ccd0" stroke="#fff" stroke-width="3"/></svg>';
      ['1L', '1R', '2L', '2R', '3L', '3R', '4L', '4R'].forEach(function (n, i) { var z = d.drzwi[i] < 0.01, y = 136 + (i >> 1) * 150, l = !(i % 2); h += div('d', l ? 270 : 782, y, 204, 54, z ? 'LOCKED' : 'NOT LOCKED').replace('style="', 'style="background:' + (z ? '#19e019' : '#ffb81c') + ';') + div('', l ? 542 : 682, y + 12, 34, 30, '<b style="color:#fff;font-size:22px">' + n + '</b>'); });
      return h;
    }
    h += div('h', 188, 96, 266, 38, 'SELECT AREA') + div('', 188, 134, 266, 610).replace('style="', 'style="background:#2f62c8;');
    STR.forEach(function (n, i) { var o = [[148, 158], [310, 116], [430, 250]][i]; h += div('s' + (st.wyb[i] ? ' z' : ''), 232, o[0], 178, o[1], '<div style="left:0;right:0;top:50%;margin-top:-34px">' + n + '<small>' + (d.ruch[i] ? 'CHANGING TO' : 'CURRENT SCENE') + '<br>' + SC[d.ks[i]] + '</small></div>', 's' + i); });
    h += div('p', 232, 690, 178, 46, st.wyb[0] && st.wyb[1] && st.wyb[2] ? 'CLEAR ALL' : 'SELECT ALL', 'ws');
    h += div('h', 468, 96, 601, 38, 'SELECT SCENE');
    KOL.forEach(function (n, i) { h += div('l' + (st.sc === n ? ' z' : ''), 468, 134 + i * 45, 601, 45, SC[n], 'c' + n); });
    var ok = st.sc !== null && (st.wyb[0] || st.wyb[1] || st.wyb[2]);
    return h + div('p' + (ok ? '' : ' n'), 678, 652, 180, 78, '<span style="font-size:26px">START</span>', ok ? 'go' : '');
  }
  function klik(st, a, zapisz) {
    if (a === 'sw' || a === 'dr') st.str = a; else if (a === 'ws') { var w = st.wyb[0] && st.wyb[1] && st.wyb[2] ? 0 : 1; st.wyb = [w, w, w]; }
    else if (/^s\d$/.test(a)) st.wyb[+a[1]] = st.wyb[+a[1]] ? 0 : 1; else if (/^c\d+$/.test(a)) st.sc = +a.slice(1);
    else if (a === 'go') { st.wyb.forEach(function (x, i) { if (x) zapisz('KS_' + (i + 1), st.sc); }); st.sc = null; }
  }
  window.KAP787 = { rysuj: rysuj, klik: klik, css: CSS, nowy: function () { return { str: 'sw', wyb: [1, 1, 1], sc: null }; } };
  if (typeof BaseInstrument === 'undefined') return;
  class Kap787 extends BaseInstrument {
    get templateID() { return 'MOD787_KAP'; }
    get isInteractive() { return true; }
    connectedCallback() {
      super.connectedCallback(); if (this.c787) return; this.c787 = true;
      var m = this.querySelector('#kap787') || this, st = window.KAP787.nowy(), s = document.createElement('style'), e = document.createElement('div'), byl = '';
      s.appendChild(document.createTextNode(CSS)); document.head.appendChild(s); e.id = 'c787'; m.appendChild(e);
      function odswiez() {
        var prad = v('ELECTRICAL MAIN BUS VOLTAGE', 'volts') > 20, d = { ks: [1, 2, 3].map(function (i) { var n = Math.round(v('L:MOD787_KS_' + i)); return SC[n] ? n : 0; }), ruch: [1, 2, 3].map(function (i) { return v('L:MOD787_KS_RUCH_' + i) > 0.5; }), drzwi: [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return v('INTERACTIVE POINT OPEN:' + i); }) };
        var h = prad ? rysuj(st, d) : ''; e.style.background = prad ? '' : '#000'; if (h !== byl) { byl = h; e.innerHTML = h; }
      }
      e.addEventListener('click', function (z) { if (z.button) return; var x = z.target; while (x && x !== e && !(x.getAttribute && x.getAttribute('data-a'))) x = x.parentNode; if (!x || x === e) return; klik(st, x.getAttribute('data-a'), u); odswiez(); });
      setInterval(function () { try { odswiez(); } catch (x) {} }, 250); odswiez();
    }
  }
  registerInstrument('mod787-kap', Kap787);
})();
