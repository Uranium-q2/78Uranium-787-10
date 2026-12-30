/* Mapa trasy dla obu ekranow. Odwzorowanie azymutalne wokol srodka trasy, a bez planu wokol samolotu.
   o.sam = pozycja samolotu, o.za = po przyblizeniu trzymaj samolot na srodku (inaczej wybrany punkt). Bez planu z = 1 to 600 mil na wysokosc okna. */
(typeof window !== 'undefined' ? window : globalThis).MAPA = function (k, o) {
  function esc(x) { return String(x).replace(/[&<>"]/g, ''); }
  var R = Math.PI / 180, v = [0, 0, 0], W = o.w, H = o.h, z = o.z, i = Math.min(o.i, k.length - 1);
  (k.length ? k : [o.sam]).forEach(function (q) { v[0] += Math.cos(q.lat * R) * Math.cos(q.lon * R); v[1] += Math.cos(q.lat * R) * Math.sin(q.lon * R); v[2] += Math.sin(q.lat * R); });
  var lo0 = Math.atan2(v[1], v[0]), la0 = Math.atan2(v[2], Math.sqrt(v[0] * v[0] + v[1] * v[1]));
  function rzut(la, lo) { la *= R; lo = lo * R - lo0; var c = Math.sin(la0) * Math.sin(la) + Math.cos(la0) * Math.cos(la) * Math.cos(lo); if (c < 0.05) return null; var w = Math.sqrt(2 / (1 + c)); return [w * Math.cos(la) * Math.sin(lo), -w * (Math.cos(la0) * Math.sin(la) - Math.sin(la0) * Math.cos(la) * Math.cos(lo))]; }
  var pt = k.map(function (q) { return rzut(q.lat, q.lon) || [0, 0]; }), sm = o.sam && rzut(o.sam.lat, o.sam.lon), wid = sm && k.length ? pt.concat([sm]) : pt, xs = wid.map(function (q) { return q[0]; }), ys = wid.map(function (q) { return q[1]; }), mx = Math.min.apply(0, xs), Mx = Math.max.apply(0, xs), my = Math.min.apply(0, ys), My = Math.max.apply(0, ys);
  var sk = (k.length ? Math.min((W - 120) / (Mx - mx || 0.01), (H - 110) / (My - my || 0.01)) : H * 3437.7 / 600) * z, sr = !k.length ? rzut(o.sam.lat, o.sam.lon) : z > 1 ? o.za && o.sam && rzut(o.sam.lat, o.sam.lon) || pt[i] : [(mx + Mx) / 2, (my + My) / 2], cx = sr[0], cy = sr[1];
  /* trzymajac samolot na srodku nie przyblizaj dalej, niz widac najblizszy kawalek trasy (uzytkownik: trasa ma nie znikac) */
  if (k.length && z > 1 && o.za && sm && !o.dx && !o.dy) { var tr = tor(), nb = 1e9; tr.forEach(function (q, j) { var p = tr[j - 1]; if (!q || !p) return; var ax = q[0] - p[0], ay = q[1] - p[1], u = Math.max(0, Math.min(1, ((cx - p[0]) * ax + (cy - p[1]) * ay) / (ax * ax + ay * ay || 1))); nb = Math.min(nb, Math.sqrt(Math.pow(p[0] + ax * u - cx, 2) + Math.pow(p[1] + ay * u - cy, 2))); }); if (nb < 1e9) sk = Math.min(sk, 0.4 * Math.min(W, H) / Math.max(nb, 1e-9)); }
  o.nm = H / sk * 3437.7; /* wysokosc okna w milach */
  function P(q) { return [W / 2 + (q[0] - cx) * sk + (o.dx || 0), H / 2 + (q[1] - cy) * sk + (o.dy || 0)]; }
  /* odcinki przyciete do okna, zeby przy duzym przyblizeniu dluga prosta nie znikala */
  function linia(t) {
    var s = '', p = null, kon = null; t.forEach(function (q) {
      var w = q && P(q), a = p, t0 = 0, t1 = 1, d, j, r; p = w; if (!w || !a) return; d = [w[0] - a[0], w[1] - a[1]];
      for (j = 0; j < 4; j++) { var e = j < 2 ? d[0] : d[1], m = j === 0 ? a[0] + 50 : j === 1 ? W + 50 - a[0] : j === 2 ? a[1] + 50 : H + 50 - a[1]; if (j % 2 === 0) e = -e; if (!e) { if (m < 0) return; continue; } r = m / e; if (e < 0) { if (r > t0) t0 = r; } else if (r < t1) t1 = r; }
      if (t0 > t1) return; var x = (a[0] + d[0] * t0).toFixed(1) + ' ' + (a[1] + d[1] * t0).toFixed(1), y = (a[0] + d[0] * t1).toFixed(1) + ' ' + (a[1] + d[1] * t1).toFixed(1);
      s += (x === kon ? '' : 'M' + x) + 'L' + y; kon = y;
    }); return s;
  }
  /* trasa po kole wielkim, tak jak leci samolot */
  function tor() {
    var t = []; function w(q) { return [Math.cos(q.lat * R) * Math.cos(q.lon * R), Math.cos(q.lat * R) * Math.sin(q.lon * R), Math.sin(q.lat * R)]; }
    k.forEach(function (q, j) {
      if (j) { var a = w(k[j - 1]), b = w(q), c = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))), n = Math.min(24, Math.ceil(c * 3437.7 / 60)), m, e; for (m = 1; m < n; m++) { e = [0, 1, 2].map(function (h) { return a[h] * Math.sin(c * (1 - m / n)) + b[h] * Math.sin(c * m / n); }); t.push(rzut(Math.atan2(e[2], Math.sqrt(e[0] * e[0] + e[1] * e[1])) / R, Math.atan2(e[1], e[0]) / R)); } }
      t.push(rzut(q.lat, q.lon));
    }); return t;
  }
  var s = '', a, b, t, krok = o.nm > 2000 ? 10 : o.nm > 700 ? 5 : 1;
  if (krok > 1) {
    for (a = -80; a <= 80; a += krok) { t = []; for (b = -180; b <= 180; b += 3) t.push(rzut(a, b)); s += linia(t); }
    for (b = -180; b < 180; b += krok) { t = []; for (a = -80; a <= 80; a += 3) t.push(rzut(a, b)); s += linia(t); }
  } else { /* siatka co stopien tylko wokol srodka okna */
    var X = cx - (o.dx || 0) / sk, Y = -(cy - (o.dy || 0) / sk), ro = Math.sqrt(X * X + Y * Y), c = 2 * Math.asin(Math.min(1, ro / 2)), la = ro < 1e-9 ? la0 : Math.asin(Math.cos(c) * Math.sin(la0) + Y * Math.sin(c) * Math.cos(la0) / ro), lo = ro < 1e-9 ? lo0 : lo0 + Math.atan2(X * Math.sin(c), ro * Math.cos(la0) * Math.cos(c) - Y * Math.sin(la0) * Math.sin(c));
    var pr = Math.sqrt(W * W + H * H) / H * o.nm / 120 + 1, pl = Math.min(60, pr / Math.max(0.1, Math.cos(la))), A = Math.max(-80, Math.floor(la / R - pr)), B = Math.min(80, Math.ceil(la / R + pr)), C = Math.floor(lo / R - pl), D = Math.ceil(lo / R + pl);
    for (a = A; a <= B; a++) { t = []; for (b = C; b <= D; b++) t.push(rzut(a, b)); s += linia(t); }
    for (b = C; b <= D; b++) { t = []; for (a = A; a <= B; a++) t.push(rzut(a, b)); s += linia(t); }
  }
  var zaj = [], os = k.length - 1;
  /* najpierw podpisy wybranego punktu i koncow, potem reszta tam, gdzie jest miejsce */
  var kol = k.length ? [i, 0, os] : []; k.forEach(function (_, j) { if (kol.indexOf(j) < 0) kol.push(j); }); var wol = {};
  kol.forEach(function (j) { var w = P(pt[j]); if (zaj.every(function (u) { return Math.abs(u[0] - w[0]) > 66 || Math.abs(u[1] - w[1]) > 18; })) { zaj.push(w); wol[j] = 1; } });
  return '<path class="siatka" d="' + s + '"/><path class="tor" d="' + linia(tor()) + '"/>' + pt.map(function (q, j) {
    var w = P(q), x = w[0].toFixed(1); return '<g data-map="' + j + '" class="' + (j === i ? 'wyb' : o.min && o.min[j] ? 'min' : '') + '"><circle class="cel" cx="' + x + '" cy="' + w[1].toFixed(1) + '" r="16"/><path d="M' + x + ' ' + (w[1] - 6).toFixed(1) + 'l6 10h-12z"/>' + (wol[j] ? '<text x="' + (w[0] + 9).toFixed(1) + '" y="' + (w[1] - 8).toFixed(1) + '">' + esc(k[j].id) + '</text>' : '') + '</g>';
  }).join('') + samolot();
  function samolot() { /* prawdziwa pozycja z gry; kierunek liczony w odwzorowaniu mapy */
    var q = o.sam; if (!q) return ''; var u = rzut(q.lat, q.lon), k = (q.kurs || 0) * R, f = rzut(q.lat + 0.05 * Math.cos(k), q.lon + 0.05 * Math.sin(k) / Math.max(0.05, Math.cos(q.lat * R))); if (!u || !f) return ''; u = P(u); f = P(f); var g = Math.atan2(f[0] - u[0], u[1] - f[1]) / R, x = Math.max(24, Math.min(W - 24, u[0])), y = Math.max(24, Math.min(H - 24, u[1])), za = Math.abs(x - u[0]) > 24 || Math.abs(y - u[1]) > 24; /* poza oknem: pusty symbol przy krawedzi, od strony samolotu */
    return '<g class="sam" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + g.toFixed(1) + ')"><path' + (za ? ' class="poza"' : '') + ' d="M0-15L3-9V-3L15 5V8L3 5V11L7 14V16L0 14-7 16V14L-3 11V5L-15 8V5L-3-3V-9Z"/></g>';
  }
};
