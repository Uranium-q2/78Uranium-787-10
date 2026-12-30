/* Ladowanie razem z GSX: paliwo plynie, gdy podlaczony jest waz, pasazerowie i bagaz wchodza wedlug licznikow GSX (instrukcja GSX, Developers).
   Stany uslug: 4 wezwana, 5 trwa, 6 zrobiona. krok() wolac co sekunde. */
(function (g) {
  var st = {}, KG = 2.2046226;
  function lad(G) { var o = {}; for (var i = 3; i < 8; i++) o[i] = G.v('PAYLOAD STATION WEIGHT:' + i, 'kilograms') || 0; return o; }
  function suma(o) { return o[3] + o[4] + o[5] + o[6] + o[7]; }
  function daj(G, s, p, c) { for (var i = 3; i < 8; i++) G.ustaw('PAYLOAD STATION WEIGHT:' + i, 'kilograms', s[i] * (i < 6 ? p : c)); }
  function ulamek(a, b) { return b > 0 ? Math.max(0, Math.min(1, a / b)) : 0; }
  function pal(G) { return (G.v('FUEL TOTAL QUANTITY WEIGHT', 'pounds') || 0) / KG; }
  function zatankuj(G, l, zfw, kg) { var r = LAD787.wGrze(G, { pal: kg, pax: 0, paxKg: 0, przod: 0, tyl: 0, luz: 0 }, zfw); if (r) r.t.forEach(function (q, i) { G.ustaw('FUELSYSTEM TANK QUANTITY:' + (i + 1), 'gallons', q); }); }
  /* pytanie GSX o ilosc paliwa: SimBrief, gdy zgadza sie z tabletem, a inaczej najnizszy stopien, ktory wystarczy */
  function poziom(t, kg) {
    var l = String(t || '').replace(/\r/g, '').split('\n').filter(Boolean), sb = -1, nad = -1, ost = -1; if (!/^select refueling level/i.test(l[0] || '')) return -1;
    l.slice(1).forEach(function (x, i) { var m = /(\d+)\s*kg/.exec(x), f = /(\d+)\s*lb/i.exec(x), w = m ? +m[1] : f ? +f[1] / KG : 0; if (!w) return; if (/simbrief/i.test(x)) { if (Math.abs(w - kg) < 400) sb = i; return; } ost = i; if (nad < 0 && w >= kg) nad = i; });
    return sb >= 0 ? sb : nad >= 0 ? nad : ost;
  }
  function krok(G, l, zfw, tempo) { /* tempo: kg paliwa na sekunde; zwraca, co sie dzieje */
    var x = G.gsx.v, wy = [], tan = x('REFUELING_STATE'), bo = x('BOARDING_STATE'), de = x('DEBOARDING_STATE');
    if (l.pax > 0 && (bo === 1 || bo === 4) && de !== 5 && x('NUMPASSENGERS') !== l.pax) G.gsx.u('NUMPASSENGERS', l.pax);
    /* paliwo: GSX zwykle leje sam; my lejemy tylko wtedy, gdy przez 10 s po podlaczeniu weza nic nie przybywa */
    if ((tan === 4 || tan === 5) && l.pal > 0 && G.gsx.menu) G.gsx.menu(function (t) { if (t === st.menu) return; st.menu = t; var n = poziom(t, l.pal); if (n >= 0) G.gsx.u('MENU_CHOICE', n); });
    if (tan === 5 && l.pal > 0) { /* zmienna weza dziala tylko przy hydrancie, wiec prace cysterny poznajemy po tym, ze paliwa przybywa */
      var ter = pal(G); if (!st.trwa) { st.trwa = 1; st.p0 = st.ost = ter; st.waz = st.cisza = 0; } if (!st.my && Math.abs(ter - st.p0) > 30) st.gsx = 1;
      if (!st.gsx && x('FUELHOSE_CONNECTED') > 0 && ++st.waz > 10) st.my = 1;
      st.cisza = Math.abs(ter - st.ost) < 1 ? st.cisza + 1 : 0; st.ost = ter;
      /* GSX trzyma stan 5 jeszcze dlugo po odlaczeniu weza, wiec po 15 s ciszy wyrownujemy do planu */
      if (st.gsx && st.cisza === 15 && ter > l.pal + 5 && ter < l.pal + 12000 && !(x('FUELHOSE_CONNECTED') > 0)) zatankuj(G, l, zfw, l.pal);
      if (st.gsx && st.cisza < 15) wy.push('paliwo GSX'); else if (!st.gsx && st.my && ter < l.pal - 5) { zatankuj(G, l, zfw, Math.min(l.pal, ter + tempo)); wy.push('paliwo'); }
    } else if (tan !== 5 && st.trwa) { /* stopnie GSX sa co 10%, wiec na koncu wyrownanie do planu */
      if (st.gsx && Math.abs(pal(G) - l.pal) < 12000) zatankuj(G, l, zfw, l.pal); st.trwa = st.waz = st.my = st.gsx = 0;
    }
    /* wsiadanie; jesli samolot byl juz zaladowany, nic nie ruszamy */
    if (bo === 5) {
      if (!st.bo) { var p = LAD787.wGrze(G, l, zfw); st.bo = { r: p, juz: !p || suma(lad(G)) > 0.5 * suma(p.s), p: 0, c: 0 }; }
      if (!st.bo.juz) { st.bo.p = Math.max(st.bo.p, ulamek(Math.max(x('NUMPASSENGERS_BOARDING_TOTAL'), x('NUMPASSENGERS_BOARDING')), x('NUMPASSENGERS'))); st.bo.c = Math.max(st.bo.c, ulamek(x('BOARDING_CARGO_PERCENT'), 100)); daj(G, st.bo.r.s, st.bo.p, st.bo.c); wy.push('wsiadanie'); }
    } else if (st.bo) { if (bo === 6 && !st.bo.juz) { daj(G, st.bo.r.s, 1, 1); st.kon = { s: st.bo.r.s, ile: 600, razy: 5 }; } st.bo = null; }
    /* gra potrafi po wsiadaniu nagle wyzerowac wszystkie stacje (zmierzone do 2 min pozniej); przez 10 min przywracamy je, ale tylko gdy sa calkiem puste i silniki stoja */
    if (st.kon) {
      if (de > 3 || --st.kon.ile < 0 || st.kon.razy < 1 || G.v('GENERAL ENG COMBUSTION:1', 'bool') || G.v('GENERAL ENG COMBUSTION:2', 'bool')) st.kon = null;
      else { var ter2 = lad(G), sm = 0; for (var q = 3; q < 8; q++) sm += ter2[q]; if (sm < 10) { daj(G, st.kon.s, 1, 1); st.kon.razy--; } }
    }
    /* wysiadanie */
    if (de === 5) {
      if (!st.de) st.de = { s: lad(G), p: 0, c: 0 };
      st.de.p = Math.max(st.de.p, ulamek(Math.max(x('NUMPASSENGERS_DEBOARDING_TOTAL'), x('NUMPASSENGERS_DEBOARDING')), x('NUMPASSENGERS'))); st.de.c = Math.max(st.de.c, ulamek(x('DEBOARDING_CARGO_PERCENT'), 100)); daj(G, st.de.s, 1 - st.de.p, 1 - st.de.c); wy.push('wysiadanie');
    } else if (st.de) { if (de === 6) daj(G, st.de.s, 0, 0); st.de = null; }
    return wy;
  }
  g.GSXLAD787 = { krok: krok, poziom: poziom };
})(typeof window !== 'undefined' ? window : globalThis);
