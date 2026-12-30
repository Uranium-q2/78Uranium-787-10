/* Klawiatura komputera na ekranach kokpitu. Gra oddaje klawisze ekranowi dopiero po FOCUS_INPUT_FIELD i zabiera wtedy samolotowi wszystko, z ESC wlacznie.
   Dlatego zawsze wraca do gry: ESC, Enter (gdy ekran tak chce), klikniecie poza ekranem, 15 s bez pisania i natychmiast, gdy pole nie ma zaznaczenia (0.9.5 blokowalo wtedy cala klawiature). */
(function (g) {
  if (g.KLAW787) g.KLAW787.stop();
  var zyje = true, pola = [], CISZA = 15000;
  var ZN = { 8: 'BKSP', 46: 'CLR', 13: 'ENTER', 9: 'NEXT', 32: ' ', 190: '.', 110: '.', 189: '-', 109: '-', 107: '+', 106: '*', 191: '/', 111: '/' };
  function znak(e) {
    var k = e.keyCode; if (e.ctrlKey || e.altKey || e.metaKey) return '';
    if (k === 186) return ':'; if (k === 187) return e.shiftKey ? '+' : '='; if (k === 56 && e.shiftKey) return '*';
    if (ZN[k]) return ZN[k]; if (k >= 65 && k <= 90 || k >= 48 && k <= 57) return String.fromCharCode(k); return k >= 96 && k <= 105 ? String(k - 96) : '';
  }
  function gra(co, id) { try { g.Coherent.trigger(co, id, '', '', '', false); } catch (e) {} }
  /* o: korzen, znak(k) dostaje znak albo BKSP, CLR, ENTER, NEXT; esc() po ESC, przed oddaniem (cofnij wpis); koniec() po oddaniu klawiatury */
  function zrob(o) {
    var d = g.document, inp = d.createElement('input'), id = 'mod787kl' + Date.now() + pola.length, ma = false, ost = 0, dol = {}, prob = 0;
    /* pole lezy na ekranie: schowanego poza krawedzia gra nie zaznacza */
    inp.className = 'kl787'; inp.style.cssText = 'position:absolute;left:0;top:0;width:12px;height:12px;border:0;padding:0;margin:0;opacity:0.01;pointer-events:none;background:transparent;color:transparent;z-index:0'; o.korzen.appendChild(inp);
    function jest() { return d.activeElement === inp; }
    function wez() { ost = Date.now(); prob = 0; if (!jest()) inp.focus(); if (!ma) { ma = true; dol = {}; gra('FOCUS_INPUT_FIELD', id); } }
    function pusc() { if (!ma) return; ma = false; inp.value = ''; if (jest()) inp.blur(); gra('UNFOCUS_INPUT_FIELD', id); gra('UNFOCUS_INPUT_FIELD', ''); if (o.koniec) o.koniec(); }
    function klawisz(e) { ost = Date.now(); e.preventDefault(); e.stopPropagation(); inp.value = ''; if (e.keyCode === 27) { if (o.esc) o.esc(); return pusc(); } var k = znak(e); if (k) o.znak(k); }
    inp.addEventListener('keydown', function (e) { if (!ma) return; dol[e.keyCode] = 1; klawisz(e); });
    /* na wypadek, gdyby gra podala samo puszczenie klawisza, jak w jej wlasnych polach */
    inp.addEventListener('keyup', function (e) { if (dol[e.keyCode]) { delete dol[e.keyCode]; e.stopPropagation(); return; } if (ma) klawisz(e); });
    function pilnuj() { if (!ma) return; if (Date.now() - ost > CISZA) return pusc(); if (jest()) { prob = 0; return; } if (prob++ > 1) return pusc(); inp.focus(); }
    var x = { wez: wez, pusc: pusc, ma: function () { return ma; }, pilnuj: pilnuj, usun: function () { pusc(); if (inp.parentNode) inp.parentNode.removeChild(inp); } }; pola.push(x); return x;
  }
  function wszystkie() { if (zyje) pola.forEach(function (x) { x.pusc(); }); }
  try { g.Coherent.on('mousePressOutsideView', wszystkie); } catch (e) {}
  g.addEventListener('beforeunload', wszystkie); g.addEventListener('unload', wszystkie);
  var t = setInterval(function () { pola.forEach(function (x) { x.pilnuj(); }); }, 200);
  g.KLAW787 = { zrob: zrob, stop: function () { pola.forEach(function (x) { x.usun(); }); pola = []; zyje = false; clearInterval(t); } };
})(window);
