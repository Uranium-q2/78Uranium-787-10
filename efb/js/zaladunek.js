/* Zaladunek 787-10 z gry. Stacje: 3 biznes, 4 premium, 5 ekonomiczna, 6 luk przedni, 7 luk tylny. Zbiorniki: 1 srodkowy, 2 lewy, 3 prawy.
   Ramiona w % cieciwy zmierzone w grze (zmiana CG PERCENT po dolozeniu znanej masy). */
(function (g) {
  var R = { 3: -141.8, 4: 12.8, 5: 151.5, 6: -139, 7: 129.9 }, RC = -17.1, RG = 47.3, PUSTY = { kg: 135642.7, cg: 23.17 }, CEL = 26, CG = [6, 39.5];
  function paliwo(kg, naGal, poj) { /* najpierw oba glowne, reszta do srodkowego */
    var gl = Math.max(0, kg) / naGal, b = Math.min(gl / 2, poj[1], poj[2]), c = Math.min(poj[0], gl - 2 * b); return [c, b, b];
  }
  /* w: pusty (samolot z pilotami), zfw, paxKg (razem), przod, tyl, zbiorniki kg [srodkowy, glowne razem] */
  function policz(w) {
    var lad = Math.max(0, w.zfw - w.pusty), cargo = w.przod + w.tyl, pax = Math.min(w.paxKg, lad), reszta = lad - pax, cz = cargo > 0 ? w.przod / cargo : 0.5;
    var s = { 6: reszta * cz, 7: reszta * (1 - cz) }, st = PUSTY.kg * PUSTY.cg + (w.pusty - PUSTY.kg) * PUSTY.cg + w.pal[0] * RC + w.pal[1] * RG + s[6] * R[6] + s[7] * R[7], m = w.pusty + lad + w.pal[0] + w.pal[1];
    /* bagaz zostaje tam, gdzie wpisal go uzytkownik; miejsca pasazerow dobrane tak, zeby srodek ciezkosci wyszedl blisko 26% */
    var pr = 0.14, bi = pax ? (CEL * m - st - pax * (pr * R[4] + (1 - pr) * R[5])) / (pax * (R[3] - R[5])) : 0; bi = Math.max(0.08, Math.min(0.3, bi));
    s[3] = pax * bi; s[4] = pax * pr; s[5] = pax * (1 - bi - pr);
    return { s: s, m: m, cg: (st + s[3] * R[3] + s[4] * R[4] + s[5] * R[5]) / m };
  }
  function wGrze(G, l, zfw) {
    var v = G.v, poj = [1, 2, 3].map(function (i) { return v('FUELSYSTEM TANK CAPACITY:' + i, 'gallons') || 0; }), kg = (v('FUEL WEIGHT PER GALLON', 'pounds') || 6.7) / 2.2046226, pusty = v('EMPTY WEIGHT', 'kilograms');
    if (!pusty || !poj[1]) return null;
    pusty += (v('PAYLOAD STATION WEIGHT:1', 'kilograms') || 0) + (v('PAYLOAD STATION WEIGHT:2', 'kilograms') || 0);
    var t = paliwo(l.pal, kg, poj), r = policz({ pusty: pusty, zfw: zfw, paxKg: l.pax * l.paxKg, przod: l.przod, tyl: l.tyl + l.luz, pal: [t[0] * kg, (t[1] + t[2]) * kg] });
    r.t = t; r.zle = r.cg < CG[0] || r.cg > CG[1]; return r;
  }
  function wykonaj(G, r) {
    r.t.forEach(function (q, i) { G.ustaw('FUELSYSTEM TANK QUANTITY:' + (i + 1), 'gallons', q); });
    for (var i = 3; i < 8; i++) G.ustaw('PAYLOAD STATION WEIGHT:' + i, 'kilograms', r.s[i]);
  }
  g.LAD787 = { paliwo: paliwo, policz: policz, wGrze: wGrze, wykonaj: wykonaj };
})(typeof window !== 'undefined' ? window : globalThis);
