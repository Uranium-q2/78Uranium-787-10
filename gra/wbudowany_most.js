/* Laczy nasze strony z oryginalnym ekranem WTB78x_EFB. Oryginal zostaje pod spodem:
   PERFORMANCE i INITIALIZE FLIGHT to dalej strony i przyciski gry. */
(function () {
  if (window.EFBWMOST) window.EFBWMOST.stop();
  var KLUCZ = 'mod787w_', zyje = true, pomin = 0, nad = false, wid = null, kl = null, kor, el, stare, ost = {};
  function q(s) { return document.querySelector(s); }
  function guzik(k) { return q('.efb-' + k + '-button .boeing-efb-button'); }
  function menuGry() { var m = q('.efb-main-menu'); return !!m && m.style.visibility !== 'hidden'; }
  function zasilanie() { var d = q('#Electricity > div'); return !!d && d.style.visibility !== 'hidden'; }
  function wyslij(z) { try { SimVar.SetSimVarValue('H:' + z, 'number', 0); } catch (e) {} }
  /* klawiatura komputera: gra oddaje ja dopiero po zgloszeniu pola, wiec tylko po kliknieciu w pole */
  function pole(tak) { if (!kl) return; if (tak) { if (!kl.ma()) kl.wez(); } else kl.pusc(); }
  var GRA = {
    czyt: function (k) { try { return GetStoredData(KLUCZ + k) || null; } catch (e) { return null; } },
    tablet: function (k) { try { return GetStoredData('efb787' + k) || null; } catch (e) { return null; } },
    pisz: function (k, t) { try { SetStoredData(KLUCZ + k, t); } catch (e) {} },
    klik: function (k) { var b = guzik(k); if (b) b.click(); setTimeout(pokaz, 30); },
    lotNapis: function () { var b = guzik('flight'); return b ? b.textContent : 'INITIALIZE FLIGHT'; },
    pole: pole,
    v: function (n, j) { try { return SimVar.GetSimVarValue(n, j); } catch (e) { return 0; } },
    wroc: function () { nad = false; pokaz(); },
    karty: window.KARTY787
  };
  /* Strona PERFORMANCE-TAKEOFF gry: martwe przyciski, do ktorych mamy dane, dostaja nasze strony. ADD ARPT, SHOW ALL ENGINE, MEL i CDL zostaja niedostepne: nie ma do nich prawdziwych danych. */
  function strony() { return !!el && !menuGry() && zasilanie() && !nad; }
  function bok(s) { var k = q('.perf-page .efb-' + s + '-side'); return k ? k.querySelectorAll('.boeing-efb-button') : []; }
  function nakladka(s, a) { return function () { if (!strony()) return; KB.pokaz(false); nad = true; EFBW.otworz(s, a); pokaz(); }; }
  function ozyw() {
    var t = { 'ARPTINFO': nakladka('pinfo', 0), 'NOTAMS': nakladka('pnotam', 0), 'SHOWKYBD': function () { KB.pokaz(!KB.w); }, 'WTANDBALANCE': nakladka('pwb'), 'SHOWLANDING': nakladka('pland') }, l = bok('left'), i, f;
    for (i = 0; i < l.length; i++) { f = t[l[i].textContent.replace(/\s/g, '')]; if (!f || !/-disabled/.test(l[i].className)) continue; l[i].classList.remove('boeing-efb-button-disabled'); l[i].addEventListener('click', f); if (f === t.SHOWKYBD) KB.guz = l[i]; ozywione.push([l[i], f]); }
  }
  var ozywione = [];
  /* klawiatura na ekranie dla pol tej strony; ENTER zatwierdza pole tak samo jak klikniecie obok niego */
  var KB = { w: false, d: null, p: null, t: '', guz: null, pokaz: function (tak) {
    KB.w = tak; if (tak && !KB.d) KB.zrob(); if (KB.d) KB.d.style.display = tak ? 'block' : 'none'; if (KB.guz) { KB.guz.firstElementChild.textContent = tak ? 'HIDE' : 'SHOW'; KB.guz.classList[tak ? 'add' : 'remove']('boeing-efb-button-selected'); } if (!tak) KB.koniec(); KB.napis();
  }, koniec: function () { var p = KB.p; KB.p = null; if (p && document.activeElement === p) p.blur(); }, napis: function () {
    if (!KB.d) return; var r = KB.p && KB.p.parentNode.parentNode.querySelector('.button-name'); KB.d.firstChild.textContent = KB.p ? (r ? r.textContent.replace(/:/g, '').trim() + '  ' : '') + KB.t : 'SELECT A FIELD';
  }, klik: function (k) {
    var p = KB.p, t; if (!p) return; if (k === 'ENTER') { KB.koniec(); return KB.napis(); } if (document.activeElement !== p) { t = KB.t; p.focus(); KB.p = p; KB.t = t; }
    if (k === 'CLR') KB.t = KB.t.slice(0, -1); else if (k === 'DEL') KB.t = ''; else if (k === '+/-') KB.t = /-$/.test(KB.t) ? KB.t.slice(0, -1) + '+' : /\+$/.test(KB.t) ? KB.t.slice(0, -1) + '-' : KB.t + '-'; else if (KB.t.length < 12) KB.t += k === 'SP' ? ' ' : k;
    p.value = KB.t; try { if (p.onkeyup) p.onkeyup({ keyCode: 48, preventDefault: function () {} }); } catch (e) {} KB.napis();
  }, zrob: function () {
    var d = KB.d = document.createElement('div'), i, h = '<div></div>'; d.id = 'mod787kb';
    function g(k, x, y, w) { h += '<button class="' + (k.length > 2 && w < 60 ? 'm' : '') + '" data-kb="' + k + '" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px">' + k + '</button>'; }
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '+/-'].forEach(function (k, n) { g(k, 8 + n % 3 * 54, 44 + Math.floor(n / 3) * 64, 48); }); g('ENTER', 8, 300, 156);
    for (i = 0; i < 30; i++) g(i < 26 ? String.fromCharCode(65 + i) : ['SP', 'DEL', '/', 'CLR'][i - 26], 176 + i % 6 * 54, 44 + Math.floor(i / 6) * 64, 48);
    d.innerHTML = h; el.appendChild(d); d.addEventListener('mousedown', function (e) { e.preventDefault(); }); d.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) KB.klik(b.getAttribute('data-kb')); });
  } };
  /* to samo mrugniecie po kliknieciu co na naszych stronach */
  function mrug(e) { var po = e.target.closest && e.target.closest('.boeing-efb-textfield-button'), ip = po && po.querySelector('input'); if (ip && KB.p !== ip) naPole({ target: ip }); var b = e.target.closest && e.target.closest('.boeing-efb-button,.boeing-efb-dropdown-button,#mod787kb button'); if (!b || /-disabled/.test(b.className)) return; b.classList.add('klk787'); setTimeout(function () { b.classList.remove('klk787'); }, 150); }
  function naPole(e) { var p = e.target; if (p && p.classList && p.classList.contains('boeing-efb-text-field-keyboard-input')) { if (KB.p !== p || p.value) KB.st = p.value; KB.p = p; KB.t = ''; KB.napis(); } }
  /* pola samej gry nie znaja Entera ani ESC: Enter zatwierdza i oddaje klawiature, ESC przywraca poprzednia wartosc (bez jednostki, gra dopisze ja sama) i tez oddaje */
  function klawPola(e) { var p = e.target, k = e.keyCode; if ((k !== 13 && k !== 27) || !p || !p.classList || !p.classList.contains('boeing-efb-text-field-keyboard-input')) return; e.preventDefault(); e.stopPropagation(); if (k === 27) p.value = String(KB.st || '').replace(/\s+[^\d\s][^\d]*$/, ''); KB.p = null; p.blur(); KB.napis(); }
  function pokaz() {
    if (!zyje) return; var mg = menuGry(), pr = zasilanie(); if (mg || !pr) { if (nad) { nad = false; EFBW.zamknij(); EFBW.rys(); } if (KB.w) KB.pokaz(false); }
    var v = (mg || nad) && pr; if (v === wid) return; wid = v;
    kor.style.display = v ? 'block' : 'none'; if (v) EFBW.rys(); else EFBW.puscPole();
  }
  var ZN = { SP: ' ', DIV: '/', DOT: '.', PLUSMINUS: '-', CLR: 'BKSP', CLR_Long: 'CLR', DEL: 'CLR', ENTER: 'ENTER' };
  var RAM = { MENU: 'MENU', BACK: 'WST', RETURN: 'WST', PGUP: 'PGUP', PGDN: 'PGDN', PAGEUP: 'PGUP', PAGEDOWN: 'PGDN', PAGE_UP: 'PGUP', PAGE_DOWN: 'PGDN', PG_UP: 'PGUP', PG_DN: 'PGDN', XFR: 'XFR', ENTER: 'ENTER', ENT: 'ENTER', ZOOM_IN: 'ZP', ZOOMIN: 'ZP', PLUS: 'ZP', ZOOM_OUT: 'ZM', ZOOMOUT: 'ZM', MINUS: 'ZM', UP: 'UP', DOWN: 'DN', DN: 'DN', LEFT: 'LE', RIGHT: 'PR', L: 'LE', R: 'PR', BRT: 'BRT', DIM: 'DIM' };
  function zdarzenie(z) {
    if (/^WT787_EFB|^MOD787_EFB|^AS01B_FMC/.test(z)) { EFBWMOST.log.push(z); if (EFBWMOST.log.length > 200) EFBWMOST.log.shift(); }
    var m = /^AS01B_FMC_(\d)_BTN_(\w+)$/.exec(z), r;
    if (m) {
      if (m[2] === 'CLR' && pomin > 0) { pomin--; return; }
      if (!wid || !EFBW.pisze()) return; r = ZN[m[2]] || m[2];
      if (r.length > 1 && !ZN[m[2]]) return; EFBW.klawisz(r);
      /* ten sam znak trafil tez do notatnika FMC, wiec go stamtad kasujemy */
      if (r.length === 1) { pomin++; wyslij('AS01B_FMC_' + m[1] + '_BTN_CLR'); setTimeout(function () { pomin = 0; }, 400); }
      return;
    }
    m = /^(?:WT|MOD)787_EFB_(?:plt|coplt)_(\w+)$/.exec(z); if (!m) return; r = m[1].toUpperCase();
    /* gdyby gra kiedys sama zaczela wysylac ten sam klawisz, nie liczymy go dwa razy */
    var teraz = Date.now(), skad = z.charAt(0); if (r === ost.r && skad !== ost.s && teraz - ost.t < 200) return; ost = { r: r, s: skad, t: teraz };
    if (r === 'MENU') { EFBW.przycisk('MENU'); return setTimeout(pokaz, 30); }
    /* klawisze boczne: gra numeruje je LSK_1..LSK_16, 1-8 z lewej, 9-16 z prawej */
    m = /^LSK_(\d+)$/.exec(r); if (!wid) { if (m && strony()) { m = bok(m[1] > 8 ? 'right' : 'left')[(m[1] - 1) % 8]; if (m) m.click(); } return; } if (m) return EFBW.lsk(m[1] > 8 ? 'R' + (m[1] - 9) : 'L' + (m[1] - 1));
    if (skad === 'M' && !GRA.ramka) { GRA.ramka = 1; GRA.pisz('ramka', '1'); }
    if (RAM[r]) EFBW.przycisk(RAM[r]);
  }
  function start() {
    if (!zyje) return; el = q('wtb78x-efb'); if (!el || !q('.efb-main-menu')) return void setTimeout(start, 250);
    var st = document.createElement('style'); st.id = 'mod787st'; st.textContent = window.STYL787W; document.head.appendChild(st);
    kor = document.createElement('div'); kor.id = 'mod787'; kor.innerHTML = '<div id="skl"><div id="ekr"></div></div>'; el.appendChild(kor); kl = KLAW787.zrob({ korzen: kor, znak: function (k) { EFBW.klawisz(k); }, esc: function () { EFBW.cofnij(); }, koniec: function () { if (zyje) EFBW.puscPole(); } }); GRA.korzen = kor;
    GRA.ramka = GRA.czyt('ramka') === '1'; EFBWSTART(GRA); stare = el.onInteractionEvent;
    el.onInteractionEvent = function (a) { try { zdarzenie(String(a && a[0])); } catch (e) { console.error(e); } return stare.apply(this, arguments); };
    KURSOR787.start({ nr: 1, korzen: el, pola: '#mod787 button,#mod787 g[data-map],.boeing-efb-button,#mod787kb button,.boeing-efb-dropdown-button,.boeing-efb-textfield-button', obszar: function () { var r = el.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; } });
    ozyw(); el.addEventListener('focus', naPole, true); el.addEventListener('keydown', klawPola, true); el.addEventListener('keyup', klawPola, true); el.addEventListener('click', mrug, true); EFBWMOST.t = setInterval(pokaz, 200); pokaz();
  }
  window.EFBWMOST = { log: [], stop: function () { zyje = false; if (el) { el.removeEventListener('focus', naPole, true); el.removeEventListener('keydown', klawPola, true); el.removeEventListener('keyup', klawPola, true); el.removeEventListener('click', mrug, true); } if (KB.d && KB.d.parentNode) KB.d.parentNode.removeChild(KB.d); ozywione.forEach(function (x) { x[0].removeEventListener('click', x[1]); x[0].classList.add('boeing-efb-button-disabled'); }); KURSOR787.stop(); clearInterval(EFBWMOST.t); if (el && stare) el.onInteractionEvent = stare; KLAW787.stop(); [kor, document.getElementById('mod787st')].forEach(function (x) { if (x && x.parentNode) x.parentNode.removeChild(x); }); }, zdarzenie: zdarzenie };
  start();
})();
