/* Kalibracja przepustnicy. Punkty osi -> ciag od -100 (pelny rewers) do 100 (TO/GA).
   W przegladarce os czytana jest przez Gamepad API, w grze podaje ja MFD (gra/przepustnica_mfd.js) i tam tez dziala to samo przeliczenie.
   pkt = lewa dzwignia, pktP = prawa. */
(function (g) {
  var PKT = ['max', 'luz', 'rluz', 'rmax'], BRAK = 9;
  function pp() { return { max: null, luz: null, rluz: null, rmax: null }; }
  function puste() { return { dev: '', os: [-1, -1], wl: true, rew: true, strefa: 3, pkt: pp(), pktP: pp() }; }
  function dla(c, i) { return { rew: c.rew, strefa: c.strefa, pkt: i ? c.pktP : c.pkt }; }
  function uzyte(c) { return PKT.some(function (k) { return c.pktP[k] !== null; }) ? [0, 1] : [0]; }
  function bladC(c) { return uzyte(c).map(function (i) { return blad(dla(c, i)); }).filter(Boolean)[0] || ''; }
  function pelne(c) { return uzyte(c).every(function (i) { var p = dla(c, i).pkt; return p.max !== null && p.luz !== null && (!c.rew || p.rmax !== null); }); }
  function gotowa(c) { return !!c.wl && pelne(c) && !bladC(c); }
  /* przekazanie do MFD zmiennymi gry; 9 = punkt nieustawiony */
  var ZMIENNE = ['KP_WL', 'KP_REW', 'KP_STREFA']; [1, 2].forEach(function (i) { PKT.forEach(function (k) { ZMIENNE.push('KP_' + k.toUpperCase() + '_' + i); }); });
  function doGry(c) { return [c.wl ? 1 : 0, c.rew ? 1 : 0, c.strefa].concat([c.pkt, c.pktP].reduce(function (a, p) { return a.concat(PKT.map(function (k) { return p[k] === null ? BRAK : p[k]; })); }, [])); }
  function zGry(w) { var c = puste(); if (!w[2]) return c; c.wl = w[0] > 0.5; c.rew = w[1] > 0.5; c.strefa = w[2]; [c.pkt, c.pktP].forEach(function (p, i) { PKT.forEach(function (k, j) { var x = w[3 + i * 4 + j]; p[k] = x > 1.5 ? null : x; }); }); return c; }
  function licz(c, x) {
    var p = c.pkt; if (p.max === null || p.luz === null || x === null) return null;
    var kier = p.max > p.luz ? 1 : -1, s = c.strefa / 100, v = (x - p.luz) * kier, M = (p.max - p.luz) * kier;
    if (v >= 0 || !c.rew || p.rmax === null) return Math.max(0, Math.min(100, (v - s) / Math.max(0.01, M - 2 * s) * 100));
    var a = p.rluz === null ? 0 : (p.luz - p.rluz) * kier, b = (p.luz - p.rmax) * kier; v = -v;
    if (v < Math.max(s, a - s)) return 0;               /* przerwa miedzy idle a rewersem */
    return -Math.max(1, Math.min(100, (v - a - s) / Math.max(0.01, b - a - 2 * s) * 100)); /* 1 = rewers na biegu jalowym */
  }
  function blad(c) {
    var p = c.pkt; if (p.max === null || p.luz === null) return '';
    if (Math.abs(p.max - p.luz) < 0.2) return 'blisko';
    if (c.rew && p.rmax !== null) { var k = p.max > p.luz ? 1 : -1; if ((p.luz - p.rmax) * k < 0.1) return 'strona'; if (p.rluz !== null && ((p.luz - p.rluz) * k < 0 || (p.rluz - p.rmax) * k < 0.05)) return 'kolej'; }
    return '';
  }
  g.PRZEP = { dla: dla, bladC: bladC, pelne: pelne, gotowa: gotowa, ZMIENNE: ZMIENNE, doGry: doGry, zGry: zGry, puste: puste, licz: licz, blad: blad, urzadzenia: function () { var l = g.navigator && navigator.getGamepads ? navigator.getGamepads() : [], o = []; for (var i = 0; i < l.length; i++) if (l[i] && l[i].axes.length) o.push(l[i]); return o; } };
})(typeof window !== 'undefined' ? window : globalThis);
