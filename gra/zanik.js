/* Prad tylko z RAT albo z baterii: dzialaja oba ekrany kapitana i dolny, a gasna ekrany pierwszego oficera i HUD (fiszki szkolne 787). Stan liczy gra/systemy.js (awaryjny).
   L:MOD787_AWPRAD albo ZASILA = 1: prawa strona ciemna. L:MOD787_ZASILA = 1: lewa strona i dol dostaja prad, choc w grze szyny sa martwe (gra RAT nie zna i 2026-12-29 gasila takze PFD kapitana). */
(function (g) {
  var pr = 0; (function start() {
    var e = document.querySelector('wtb78x-mfd,wtb78x-pfd,wtb78x-hud'); if (!e) { if (pr++ < 400) setTimeout(start, 250); return; }
    var hud = /hud/i.test(e.tagName), m = /Index=(\d)/i.exec(e.getAttribute('Url') || e.getAttribute('url') || ''), v = function (n) { try { return g.SimVar.GetSimVarValue('L:MOD787_' + n, 'number') > .5; } catch (x) { return false; } };
    if (!hud && !(m && m[1] === '2')) { var ma = false, stary = e.isElectricityAvailable; if (typeof stary !== 'function') return; setInterval(function () { ma = v('ZASILA'); }, 250); e.isElectricityAvailable = function () { return ma || stary.call(e); }; return; }
    var byl = false, d = null; if (!hud) { d = document.createElement('div'); d.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;background:#000;z-index:99999;display:none'; e.appendChild(d); }
    setInterval(function () { var z = v('AWPRAD') || v('ZASILA'); if (z === byl) return; byl = z; g.ZGASL787 = z; if (hud) e.style.visibility = z ? 'hidden' : ''; else d.style.display = z ? 'block' : 'none'; }, 250);
  })();
})(window);
