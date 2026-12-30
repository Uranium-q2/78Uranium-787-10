/* Osiagi 787-10. Zrodla:
   [B] Boeing D6-58333 Rev Q: masy (2.1.3), dlugosc startu (3.3.17-20), dlugosc ladowania (3.4.5-6).
   [S] szacunek wlasny, brak publicznych tabel. Kazdy szacunek jest oznaczony w interfejsie. */
(function (g) {
  var LB = 2.2046226;
  var A = { mtow: 254011, mlw: 201848, mzfw: 192776, paliwo: 101522, oew: 135500, miejsc: 440 };
  var ODCH = [0, 15, 25, 34];

  function interp(tab, x) {
    var i = 1;
    while (i < tab.length - 1 && tab[i][0] < x) i++;
    var a = tab[i - 1], b = tab[i];
    return a[1] + (x - a[0]) * (b[1] - a[1]) / (b[0] - a[0]);
  }
  /* najwieksza masa (klb), dla ktorej wystarcza dlugosc L (1000 ft) na jednej krzywej */
  function masaZKrzywej(k, L) {
    var n = k.length;
    if (L >= k[n - 1][1]) return k[n - 1][0];
    /* ponizej 380 klb wykres sie konczy: [S] ten sam ksztalt krzywej dla lzejszego samolotu */
    if (L <= k[0][1]) return k[0][0] * Math.pow(L / k[0][1], 1 / 1.6);
    for (var i = 1; i < n; i++) if (L <= k[i][1])
      return k[i - 1][0] + (L - k[i - 1][1]) * (k[i][0] - k[i - 1][0]) / (k[i][1] - k[i - 1][1]);
    return k[n - 1][0];
  }
  function isa(ft) { return 15 - 1.98 * ft / 1000; }
  function wysCisn(elew, qnh) { return elew + (1013.25 - qnh) * 27.3; }

  /* masa ograniczona pasem w kg; null = poza zakresem wykresow */
  function masaPasa(Lft, pa, t) {
    pa = Math.max(0, pa);
    var d = Math.max(0, t - isa(pa));
    if (pa > 10000 || d > 34.01) return null;
    var i = 1; while (i < 3 && ODCH[i] < d) i++;
    var fd = (d - ODCH[i - 1]) / (ODCH[i] - ODCH[i - 1]);
    var j = Math.min(4, Math.floor(pa / 2000)), fa = pa / 2000 - j, L = Lft / 1000, D = g.DANE_STARTU;
    function m(o) { return masaZKrzywej(D[o][j], L) * (1 - fa) + masaZKrzywej(D[o][j + 1], L) * fa; }
    return (m(i - 1) * (1 - fd) + m(i) * fd) * 1000 / LB;
  }

  function wiatr(kurs, kier, sila) {
    var r = (kier - kurs) * Math.PI / 180;
    return { czolo: sila * Math.cos(r), bok: sila * Math.sin(r) };
  }
  /* zasada przepisowa: liczy sie 50% wiatru czolowego i 150% tylnego */
  function wspWiatru(czolo, v) {
    var w = czolo > 0 ? czolo * 0.5 : czolo * 1.5;
    return Math.pow(1 - w / v, 2);
  }

  /* [S] predkosci: V ~ pierwiastek z masy */
  function predkosciStartu(kg, klapy, mokro) {
    var q = Math.sqrt(kg / 254011), v2 = (klapy === 5 ? 178 : klapy === 15 ? 170 : 167) * q;
    var vr = v2 - 6;
    return { v1: Math.round(Math.max(115, vr - (mokro ? 12 : 4))), vr: Math.round(Math.max(125, vr)), v2: Math.round(Math.max(131, v2)) };
  }
  function vref(kg, klapy) { return Math.round(149 * Math.sqrt(kg / A.mlw) + (klapy === 25 ? 5 : 0)); }

  /* p: masa kg, pas ft, elew ft, qnh, oat, kurs, wKier, wSila, mokro, klapy */
  function start(p) {
    var v = predkosciStartu(p.masa, p.klapy, p.mokro), w = wiatr(p.kurs, p.wKier, p.wSila);
    var wsp = wspWiatru(w.czolo, v.vr) * (p.mokro ? 1.08 : 1) * (p.klapy === 5 ? 1.08 : p.klapy === 15 ? 1.03 : 1);
    var pa = wysCisn(p.elew, p.qnh), o = { v: v, wiatr: w, pa: pa, bledy: [] };
    var lim = masaPasa(p.pas / wsp, pa, p.oat);
    if (lim === null) { o.bledy.push('zakres'); return o; }
    o.limit = Math.min(lim, A.mtow);
    if (p.masa > A.mtow) o.bledy.push('mtow');
    if (w.czolo < -15) o.bledy.push('tyl');
    /* wymagana dlugosc: szukamy najkrotszej, przy ktorej masa sie miesci */
    var lo = 1000, hi = 16000;
    if (masaPasa(hi, pa, p.oat) < p.masa - 1) { o.bledy.push('masa'); return o; }
    for (var i = 0; i < 40; i++) { var s = (lo + hi) / 2; if (masaPasa(s, pa, p.oat) >= p.masa) hi = s; else lo = s; }
    o.wymagana = hi * wsp;
    if (o.wymagana > p.pas) { o.bledy.push('pas'); return o; }
    /* temperatura zalozona: najwyzsza, przy ktorej start nadal miesci sie na pasie */
    var plaska = Math.ceil(isa(Math.max(0, pa)) + 15), maks = Math.floor(isa(Math.max(0, pa)) + 34), tz = null;
    for (var t = maks; t > Math.max(p.oat, plaska); t--) {
      var x = masaPasa(p.pas / wsp, pa, t);
      if (x !== null && x >= p.masa) { tz = t; break; }
    }
    o.tz = tz;
    return o;
  }

  /* [B] sucha droga, poziom morza (klb, 1000 ft); mokra = x1,15 zgodnie z wykresem */
  var LAD = { 30: [[300, 4.5], [355, 5.11], [385, 5.48], [400, 5.66], [415, 5.8], [425, 5.91], [445, 6.1]],
              25: [[300, 4.63], [335, 5.03], [355, 5.29], [385, 5.69], [405, 5.92], [415, 6.01], [445, 6.31]] };
  var LADWYS = [[0, 1], [2000, 1.046], [4000, 1.097], [6000, 1.154], [8000, 1.213], [10000, 1.277]];
  function ladowanie(p) {
    var pa = Math.max(0, wysCisn(p.elew, p.qnh)), v = vref(p.masa, p.klapy), w = wiatr(p.kurs, p.wKier, p.wSila);
    var o = { vref: v, wiatr: w, pa: pa, bledy: [] };
    /* dodatek do Vref: polowa wiatru czolowego + pelny poryw, 5-20 kt */
    var por = Math.max(0, (p.wPoryw || 0) - p.wSila);
    o.vapp = v + Math.round(Math.min(20, Math.max(5, Math.max(0, w.czolo) / 2 + por)));
    if (pa > 10000) { o.bledy.push('zakres'); return o; }
    var tK = (273.15 + p.oat) / (273.15 + isa(pa));
    o.wymagana = interp(LAD[p.klapy], p.masa * LB / 1000) * 1000 * interp(LADWYS, pa) * (p.mokro ? 1.15 : 1) * Math.max(1, tK) * wspWiatru(w.czolo, v);
    if (p.masa > A.mlw) o.bledy.push('mlw');
    if (w.czolo < -15) o.bledy.push('tyl');
    if (o.wymagana > p.pas) o.bledy.push('pas');
    return o;
  }

  /* [S] paliwo wg wzoru Bregueta. Stala dobrana do zasiegu podawanego przez Boeinga
     (6330 nm z 330 pasazerami przy 254 t), czyli to przyblizenie, a nie plan lotu. */
  var K = 17000;
  function paliwo(p) {
    var v = 488, gs = Math.max(200, v - p.wiatr), pow = p.nm * v / gs, rez = 2600;
    function spal(ldw, nm) { return ldw * (Math.exp(nm / K) - 1); }
    var poAlt = p.zfw + rez, alt = p.alt ? spal(poAlt, p.alt) + 600 : 0, trasa = 0, nieprz = 0;
    for (var i = 0; i < 6; i++) { trasa = spal(poAlt + alt + nieprz + p.dod, pow) + 900; nieprz = trasa * 0.05; }
    return { trasa: trasa, nieprz: nieprz, alt: alt, rez: rez, dod: p.dod, kol: p.kol, blok: trasa + nieprz + alt + rez + p.dod + p.kol, czas: p.nm / gs * 3600 + 900 };
  }

  /* METAR: wiatr, temperatura, QNH, opad */
  function metar(m) {
    var o = {}, x; m = ' ' + (m || '').split(' RMK')[0] + ' ';
    if ((x = m.match(/ (\d{3}|VRB)(\d{2,3})(?:G(\d{2,3}))?(KT|MPS) /))) {
      var k = x[4] === 'MPS' ? 1.944 : 1;
      o.wZmienny = x[1] === 'VRB'; o.wKier = o.wZmienny ? 0 : +x[1];
      o.wSila = Math.round(x[2] * k); o.wPoryw = x[3] ? Math.round(x[3] * k) : 0;
    }
    if ((x = m.match(/ (M?\d{2})\/(M?\d{2})? /))) { o.oat = +x[1].replace('M', '-'); if (x[2]) o.rosa = +x[2].replace('M', '-'); }
    if ((x = m.match(/ \d{2}(\d{2})(\d{2})Z /))) o.czas = x[1] + ':' + x[2];
    /* prognoza TREND na koncu METAR-u to nie jest pogoda teraz */
    var n = m.split(/ (?:NOSIG|BECMG|TEMPO) /)[0] + ' ';
    o.cavok = / CAVOK /.test(n);
    if (o.cavok || / 9999(NDV)? /.test(n)) o.wid = '10 km+';
    else if ((x = n.match(/ (\d{4})(?:NDV)? /))) o.wid = +x[1] < 5000 ? +x[1] + ' m' : +x[1] / 1000 + ' km';
    else if ((x = n.match(/ ([MP])?((?:\d+ )?\d\/\d+|\d+)SM /))) o.wid = (x[1] === 'M' ? '< ' : '') + x[2] + ' SM' + (x[1] === 'P' ? '+' : '');
    o.chm = []; var re = /(FEW|SCT|BKN|OVC|VV)(\d{3})(CB|TCU)?/g; while ((x = re.exec(n))) o.chm.push({ co: x[1], ft: x[2] * 100, typ: x[3] || '' });
    o.pulap = o.chm.filter(function (c) { return c.co === 'BKN' || c.co === 'OVC' || c.co === 'VV'; }).sort(function (a, b) { return a.ft - b.ft; })[0] || null;
    o.zj = (n.match(/ (?=(?:\+|-|VC)?(?:TS|SH|FZ|BL|DR|MI|BC|PR)?(?:RA|DZ|SN|SG|PL|GR|GS|FG|BR|HZ|FU|DU|SA|SQ|FC|SS|DS|TS)(?:RA|SN|GR|GS|PL)* )\S+/g) || []).map(function (s) { return s.slice(1); });
    if ((x = m.match(/ Q(\d{4}) /))) o.qnh = +x[1];
    else if ((x = m.match(/ A(\d{4}) /))) o.qnh = Math.round(x[1] / 100 * 33.8639);
    o.mokro = / (\+|-|VC)?(TS|SH|FZ)?(RA|DZ|SN|GR|PL|SG)[A-Z]* /.test(n);
    o.snieg = / (\+|-)?(SH|BL|FZ)?(SN|SG|PL|RASN|SNRA|FZRA)[A-Z]* /.test(n);
    return o;
  }
  g.OSIAGI = { A: A, LB: LB, paliwo: paliwo, start: start, ladowanie: ladowanie, metar: metar, wiatr: wiatr, vref: vref, masaPasa: masaPasa, isa: isa };
})(typeof window !== 'undefined' ? window : globalThis);
