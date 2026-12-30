/* Drzwi kokpitu: gra wypuszcza z samolotu, gdy klik w drzwi ustawi L:1:EXIT_AIRCRAFT. W kokpicie kasujemy ten sygnal i przechodzimy do kabiny,
   wiec kat i miejsce klikniecia nie maja znaczenia. Z kabiny wyjscie z samolotu dziala jak w grze. */
(function (o) {
  var E = 'L:1:EXIT_AIRCRAFT', T = 'CAMERA VIEW TYPE AND INDEX:0', I = 'CAMERA VIEW TYPE AND INDEX:1';
  function krok(v, u) {
    if (!(v(E) > 0)) return false;
    var t = v(T), i = v(I), k = v('CAMERA VIEW TYPE AND INDEX MAX:2') - 1;
    if (v('CAMERA STATE') !== 2 || (t === 2 && i === k)) return false;
    u(E, 0); u('L:MOD787_KAM_T', t); u('L:MOD787_KAM_I', i); u(T, 2); u(I, k);
    return true;
  }
  o.WYJ787 = { krok: krok };
  if (typeof SimVar === 'undefined' || !o.requestAnimationFrame) return;
  var nr = o.__wyj787 = (o.__wyj787 || 0) + 1;
  function v(n) { return SimVar.GetSimVarValue(n, 'number'); }
  function u(n, w) { SimVar.SetSimVarValue(n, 'number', w); }
  (function petla() { if (o.__wyj787 !== nr) return; try { if (krok(v, u)) o.__wyjIle = (o.__wyjIle || 0) + 1; } catch (e) {} o.requestAnimationFrame(petla); })();
})(typeof window !== 'undefined' ? window : module.exports);
