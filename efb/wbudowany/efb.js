/* Wbudowany EFB 787-10. W przegladarce GRA = null, w grze podaje ja gra/wbudowany_most.js.
   Zasady z instrukcji pilota tego urzadzenia: szary przycisk = dziala, niebieska ramka = niedostepne,
   zielony = wybrany, rozowa ramka = zaznaczony, bursztynowy = uwaga, zielona ramka pola = dana z zewnatrz.
   PERFORMANCE i INITIALIZE FLIGHT zostaja w grze oryginalne. Plan lotu jest wspolny z tabletem. */
window.EFBWSTART = function (GRA) {
  var O = OSIAGI, K = 'efb787', KW = 'efb787w', $ = function (i) { return document.getElementById(i); }, S, G;
  function czyt(k) { return GRA ? GRA.czyt(k) : localStorage.getItem(k); } function pisz(k, t) { if (GRA) GRA.pisz(k, t); else localStorage.setItem(k, t); }
  /* plan w pamieci gry bywa chwilowo pusty; raz wczytana trasa zostaje, dopoki tablet nie przysle nowej */
  function czytaj() { if (GRA) { var byl = S && S.plan; S = { plan: null, masa: String(GRA.tablet('sync') || '').split('|')[1] }; try { S.plan = JSON.parse(GRA.tablet('plan')) || null; if (S.plan) S.plan.notam = JSON.parse(GRA.tablet('notam')) || []; } catch (e) { } if (!S.plan && byl) S.plan = byl; return; } try { S = JSON.parse(czyt(K)) || {}; } catch (e) { S = {}; } if (!S.plan) S.plan = null; }
  function zapisz() { try { pisz(KW, JSON.stringify(G)); return true; } catch (e) { return false; } }
  czytaj(); try { G = JSON.parse(czyt(KW)); } catch (e) { } G = G || { lot: false, log: [], zak: [] };
  if (!GRA) addEventListener('storage', function () { czytaj(); rys(); });

  var st = [['menu']], prad = true, jas = 100, xfr = false, prz = 0, kur = -1, cz = [], pola = [], maks = {}, F = {}, fok = null, menu = false, kom = null, wynik = '';
  var mapa = { z: 1, i: 0, dx: 0, dy: 0 }, noc = false, kam = 0, dok = null, pokaz = [], szuk = null, X = { we: {}, wy: {} }, C = { m: 0, start: true }, Z = { tryb: 'UP', od: 0, s: 0, ile: 0, alarm: true, memo: false, st: '' }, T = { of: 1, let: false };
  function esc(x) { return String(x === null || x === undefined ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function d2(x) { return (x < 10 ? '0' : '') + x; } function d3(x) { return ('00' + Math.round(x)).slice(-3); }
  function hm(s) { s = Math.round(s / 60); return d2(Math.floor(s / 60) % 24) + d2(s % 60); }
  function hms(s) { return d2(Math.floor(s / 3600)) + ':' + d2(Math.floor(s / 60) % 60) + ':' + d2(s % 60); }
  function utc() { var d = new Date(); return d2(d.getUTCHours()) + ':' + d2(d.getUTCMinutes()) + ':' + d2(d.getUTCSeconds()); }
  function dzis() { var d = new Date(); return d2(d.getUTCDate()) + ' ' + ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][d.getUTCMonth()] + ' ' + d.getUTCFullYear(); }
  function masa(k) { return S.masa === 'lb' ? Math.round(k * O.LB) : Math.round(k); } function jm() { return S.masa === 'lb' ? 'LB' : 'KG'; }
  function le(x, n) { x = String(x); while (x.length < n) x += ' '; return x; } function pr(x, n) { x = String(x); while (x.length < n) x = ' ' + x; return x; }
  function usterka(t) { if (G.log.some(function (x) { return x.t === t; })) return; G.log.unshift({ t: t, g: utc(), n: true }); zapisz(); }

  /* --- cegielki ekranu --- */
  var KR = 97, Y0 = 69; /* wiersze trafiaja w prawdziwe klawisze na ramce */
  function rej(o) { cz.push(o); return ' data-n="' + (cz.length - 1) + '"'; }
  /* przycisk przy klawiszu bocznym. o: st = nie | wyb, w = szerokosc */
  function B(s, i, t, f, o) {
    o = o || {}; var nie = o.st === 'nie', r = rej({ k: s + i, f: nie ? null : f });
    return '<button class="prz ' + (s === 'R' ? 'p ' : '') + (o.st || '') + (o.nad ? ' nad' : '') + (kur === cz.length - 1 ? ' kur' : '') + '"' + r + ' style="top:' + (Y0 + i * KR) + 'px;height:52px;width:' + (o.w || 232) + 'px;' + (s === 'L' ? 'left' : 'right') + ':12px">' + t + '</button>';
  }
  /* przycisk dotykany na ekranie */
  function E(x, y, w, h, t, f, stan) { var r = rej({ f: stan === 'nie' ? null : f, x: x, y: y, w: w, h: h }); return '<button class="prz ' + (stan || '') + (kur === cz.length - 1 ? ' kur' : '') + '"' + r + ' style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px">' + t + '</button>'; }
  function pole(id, x, y, w, max, zr) {
    pola.push(id); maks[id] = max; var v = F[id] === undefined ? '' : F[id], sty = ' style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px"';
    if (fok === id) return '<div class="fok akt"' + sty + '>' + esc(v).replace(/ /g, '&nbsp;') + '<i></i></div>';
    var r = rej({ f: function () { fok = id; } }); return '<button class="fok ' + (zr ? 'zr' : '') + (kur === cz.length - 1 ? ' kur' : '') + '"' + r + sty + '>' + esc(v) + '</button>';
  }
  function N(x, y, t, k, w) { return '<div class="abs ' + (k || '') + '" style="left:' + x + 'px;top:' + y + 'px;' + (w ? 'width:' + w + 'px' : '') + '">' + t + '</div>'; }
  function tekst(h, x, y, w, wys) { return '<div class="tr" id="tr" style="left:' + x + 'px;top:' + y + 'px;width:' + (w - 22) + 'px;height:' + wys + 'px">' + h + '</div><div class="sup" id="sup" style="left:' + (x + w - 12) + 'px;top:' + y + 'px;height:' + wys + 'px"><i></i></div>'; }
  /* w przegladarce pole czeka na znaki od razu, w grze dopiero po kliknieciu, zeby nie zabierac znakow FMC */
  function auto(id) { if (!GRA && fok === null) fok = id; }
  function tytul(t) { return '<div class="tyt">' + t + '</div>'; }
  function idz(p, a) { return function () { st.push([p, a]); wyzeruj(); }; }
  function wyzeruj() { prz = 0; kur = -1; menu = false; fok = null; }
  function zamien(p, a) { return function () { st[st.length - 1] = [p, a]; wyzeruj(); }; }
  function lot() { var p = S.plan; return p ? esc(p.znak || p.lot) + '  ' + esc(p.z.icao) + ' - ' + esc(p.d.icao) : ''; }

  /* pozycja samolotu z gry; 0, 0 znaczy, ze gra jej jeszcze nie podaje */
  function sam() { if (!GRA) return null; var la = GRA.v('PLANE LATITUDE', 'degrees'), lo = GRA.v('PLANE LONGITUDE', 'degrees'); return typeof la === 'number' && typeof lo === 'number' && (Math.abs(la) > 0.01 || Math.abs(lo) > 0.01) ? { lat: la, lon: lo, kurs: GRA.v('PLANE HEADING DEGREES TRUE', 'degrees') || 0 } : null; }
  function wsp(x, n, zn) { var m = Math.round(Math.abs(x) * 600), s = Math.floor(m / 600); return zn.charAt(x < 0 ? 1 : 0) + ('00' + s).slice(-n) + '&deg;' + (m % 600 < 100 ? '0' : '') + (m % 600 / 10).toFixed(1); }
  function pozN(q) { return 'PRESENT POSITION &nbsp;' + (q ? wsp(q.lat, 2, 'NS') + ' ' + wsp(q.lon, 3, 'EW') : 'NOT AVAILABLE'); }
  function punkty() { return S.plan ? S.plan.pkt.filter(function (x) { return x.lat || x.lon; }) : []; }
  function mapaSvg(k, q) { var o = { w: 632, h: 736, i: mapa.i, z: mapa.z, dx: mapa.dx, dy: mapa.dy + 24, sam: q, za: !mapa.pkt }, r = MAPA(k, o); mapa.nm = o.nm; return '<svg class="map" viewBox="0 0 632 736">' + r + '</svg>'; }

  var W = {
    menu: function () {
      var no = G.log.some(function (x) { return x.n; }), h = tytul('MAIN MENU');
      h += B('L', 0, 'TERMINAL CHARTS', idz(S.plan ? 'klip' : 'trasa', S.plan ? 0 : undefined)) + B('L', 1, 'ENROUTE CHARTS', idz('enr')) + B('L', 4, 'PILOT UTILITIES', idz('util')) + B('L', 6, 'IDENT PAGE', idz('ident')) + B('L', 7, 'SYSTEM PAGE', idz('sys'));
      h += B('R', 0, 'DOCUMENTS', idz('dok')) + B('R', 1, 'PERFORMANCE', GRA ? function () { GRA.klik('performance'); } : idz('perf')) + B('R', 4, 'VIDEO', idz('video')) + B('R', 5, 'DATA LOAD', idz('load'));
      h += GRA ? B('R', 7, GRA.lotNapis(), function () { GRA.klik('flight'); }, { w: 250 }) : B('R', 7, G.lot ? 'CLOSE FLIGHT' : 'INITIALIZE FLIGHT', function () { G.lot = !G.lot; G.log = []; G.zak = []; dok = null; pokaz = []; szuk = null; F = {}; zapisz(); });
      function m(s, i, t) { return '<div class="memo" style="top:' + (Y0 + i * KR + 16) + 'px;' + (s === 'L' ? 'left' : 'right') + ':254px">' + t + '</div>'; }
      if (no) h += m('L', 7, 'FAULT'); if (!S.plan) h += m('R', 5, 'MEMO'); if (Z.memo) h += m('L', 4, 'MEMO'); return h;
    },
    /* --- TERMINAL CHARTS --- */
    trasa: function (alt) {
      var p = S.plan, h = tytul('ROUTE SETUP - ' + (alt ? 'Alternates' : 'Origin and Destination')), q = alt ? [['ALT 1', 'a1', p && p.a && p.a.icao], ['ALT 2', 'a2']] : [['ORIGIN', 'z', p && p.z.icao], ['DESTINATION', 'd', p && p.d.icao]];
      auto(q[0][1]); q.forEach(function (x, i) { if (F[x[1]] === undefined && x[2]) F[x[1]] = x[2]; h += N(24, 92 + i * 66, x[0]) + pole(x[1], 190, 82 + i * 66, 150, 4, x[2] && F[x[1]] === x[2]); });
      h += B('R', 0, 'USE ARPTS FROM PLAN', function () { F.z = p.z.icao; F.d = p.d.icao; if (p.a) F.a1 = p.a.icao; }, { st: p ? '' : 'nie', w: 256 }) + B('R', 1, alt ? 'SHOW ORIG/DEST' : 'SHOW ALTS', zamien('trasa', alt ? undefined : 1), { w: 250 });
      h += N(24, 236, wynik || (p ? '' : 'NO FLIGHT PLAN. LOAD IT ON THE TABLET OR TYPE AN IDENT.'), 'am', 580);
      h += B('L', 7, 'AIRPORT SEARCH', idz('szukaj'), { w: 206 }) + B('R', 7, 'COMPLETE', function () { if (![F.z, F.d, F.a1, F.a2].some(Boolean)) { wynik = 'ENTER AN AIRPORT'; return; } wynik = ''; zamien('klip', 0)(); }, { w: 200 });
      return h;
    },
    szukaj: function () {
      var h = tytul('AIRPORT SEARCH'), q = (F.szl || '').toUpperCase().trim(), l = porty().filter(function (a) { return a.dane && q && (a.icao.indexOf(q) === 0 || a.dane.nazwa.toUpperCase().indexOf(q) >= 0); });
      auto('szl'); h += N(24, 92, 'SEARCH') + pole('szl', 190, 82, 416, 20); if (/^[A-Z]{4}$/.test(q) && !l.length) h += E(24, 160, 582, 52, 'SHOW CHARTS FOR ' + esc(q), function () { F.a2 = q; var n = porty().map(function (x) { return x.icao; }).indexOf(q); st.pop(); zamien('klip', n)(); }); else if (q && !l.length) h += N(24, 160, 'ENTER A 4-LETTER ICAO CODE', '', 580);
      l.forEach(function (a, i) { h += E(24, 160 + i * 66, 582, 52, esc(a.icao) + '&nbsp;&nbsp;&nbsp;' + esc(a.dane.nazwa), function () { var n = porty().map(function (x) { return x.icao; }).indexOf(a.icao); st.pop(); zamien('klip', n)(); }); }); return h;
    },
    klip: function (n) {
      var l = porty(), a = l[n] || l[0]; if (!a) return W.trasa(); var ic = a.icao, h = '', y = 60;
      l.slice(0, 4).forEach(function (x, i) { h += E(12 + i * 152, y, 146, 46, x.rola + ' ' + esc(x.icao), zamien('klip', i), x === a ? 'wyb' : ''); });
      var dol = B('L', 7, 'ROUTE SETUP', zamien('trasa'), { w: 200 }) + B('R', 7, 'AIRPORT SEARCH', idz('szukaj'), { w: 206 });
      if (!GRA || !GRA.karty) return tytul('CHART CLIP') + h + N(24, 132, 'CHARTS ARE AVAILABLE IN THE SIMULATOR ONLY', 'am', 580) + dol;
      if (KA.ic !== ic) kLista(ic); if (!KA.l || !KA.l.length) return tytul('CHART CLIP') + h + N(24, 132, KA.l ? KA.blad : 'LOADING CHARTS FOR ' + esc(ic), KA.l ? 'am' : '', 580) + (KA.l ? E(24, 190, 160, 52, 'TRY AGAIN', function () { KA.ic = ''; }) : '') + dol;
      var gr = KGR.filter(function (g) { return KA.l.some(function (c) { return kgr(c.t) === g[0]; }); }), akt = gr.some(function (g) { return g[0] === KA.g; }) ? KA.g : gr[0][0], p = S.plan;
      gr.forEach(function (g, i) { h += E(12 + i * 121.5, 114, 116, 46, g[1], function () { KA.g = g[0]; KA.s = 0; }, 'wask' + (g[0] === akt ? ' wyb' : '')); });
      var ps = !p ? '' : ic === p.z.icao && akt === 'sid' ? p.z.pas : ic === p.d.icao && (akt === 'app' || akt === 'star') ? p.d.pas : '', re = ps ? new RegExp('(^|[^0-9A-Z])' + ps + '([^0-9A-Z]|$)') : null;
      var w = KA.l.filter(function (c) { return kgr(c.t) === akt; }), zp = w.filter(function (c) { return re && re.test(c.n); }); w = zp.concat(w.filter(function (c) { return zp.indexOf(c) < 0; }));
      var NA = 9, str = Math.ceil(w.length / NA); KA.s = Math.max(0, Math.min(str - 1, KA.s || 0)); KA.str = str;
      w.slice(KA.s * NA, KA.s * NA + NA).forEach(function (c, i) { h += E(12, 174 + i * 60, 602, 52, '<span class="kn">' + esc(kNazwa(c)) + '</span>' + (zp.indexOf(c) >= 0 ? '<span class="kp">RWY ' + esc(ps) + '</span>' : ''), function () { kOtworz(c); st.push(['karta', ic]); wyzeruj(); }, 'kw'); });
      if (str > 1) h += E(222, 748, 86, 52, 'PREV', function () { KA.s--; }, KA.s ? 'wask' : 'nie') + E(314, 748, 86, 52, 'NEXT', function () { KA.s++; }, KA.s < str - 1 ? 'wask' : 'nie');
      return tytul('CHART CLIP' + (str > 1 ? ' - ' + (KA.s + 1) + '/' + str : '')) + h + dol;
    },
    karta: function (ic) {
      var o = KA.o, h, n; if (!o) return tytul(esc(ic)); n = o.s ? o.s.length : 0;
      h = '<div class="tyt kt">' + esc(ic + ' - ' + kNazwa(o.c)) + (n > 1 ? ' ' + (o.p + 1) + '/' + n : '') + '</div><div class="karobr" id="karobr">' + (o.blad ? '<p>THIS CHART COULD NOT BE LOADED</p>' : o.src ? '<img id="karimg" draggable="false" src="' + esc(o.src) + '" style="' + kStyl() + '">' : '<p>LOADING</p>') + '</div>';
      if (n > 1) h += E(222, 748, 86, 52, 'PREV', function () { kStrona(-1); }, o.p ? 'wask' : 'nie') + E(314, 748, 86, 52, 'NEXT', function () { kStrona(1); }, o.p < n - 1 ? 'wask' : 'nie');
      return h + pas(o.dwie ? noc ? 'DAY MODE' : 'NIGHT MODE' : '', function () { noc = !noc; kObraz(); });
    },
    /* --- ENROUTE --- */
    enr: function () {
      var k = punkty(), poz = sam(), h = tytul('ENROUTE' + (k.length ? ' - ' + lot() : ''));
      if (k.length < 2) k = []; if (!k.length && !poz) return h + N(24, 200, 'NO ROUTE AVAILABLE. LOAD A FLIGHT PLAN ON THE TABLET.', 'am', 580) + B('R', 7, 'DATA LOAD', idz('load'), { w: 170 });
      mapa.i = Math.max(0, Math.min(mapa.i, k.length - 1)); var q = k[mapa.i];
      function wp(n) { return function () { mapa.i += n; mapa.pkt = true; mapa.dx = mapa.dy = 0; }; }
      h += '<div id="mapka">' + mapaSvg(k, poz) + '</div>' + N(24, 58, 'NORTH UP', 'tlo') + (GRA ? N(24, 110, '<span id="mapoz">' + pozN(poz) + '</span>', 'tlo') : '') + N(24, 84, !q ? '<span class="am">NO ROUTE LOADED</span>' : '<span class="ma">' + esc(q.id) + '</span> &nbsp;' + (q.ft >= 18000 ? 'FL' + Math.round(q.ft / 100) : q.ft + ' FT') + ' &nbsp;' + d3(q.wd) + '/' + q.ws + ' &nbsp;' + hm(q.cz) + ' &nbsp;' + masa(q.pal) + ' ' + jm(), 'tlo') + N(216, GRA ? 764 : 802, (mapa.nm < 100 ? Math.round(mapa.nm) : Math.round(mapa.nm / 10) * 10) + ' NM', '', 200).replace('style="', 'style="text-align:center;');
      if (!k.length) h += B('L', 7, 'DATA LOAD', idz('load'), { w: 170, nad: 1 });
      if (menu) h += B('R', 3, 'NEXT WPT', wp(1), { w: 170, nad: 1, st: mapa.i < k.length - 1 ? '' : 'nie' }) + B('R', 4, 'PREV WPT', wp(-1), { w: 170, nad: 1, st: mapa.i ? '' : 'nie' }) + B('R', 5, 'CENTER MAP', function () { mapa.pkt = false; mapa.dx = mapa.dy = 0; }, { w: 170, nad: 1 }) + B('R', 6, 'RESET ZOOM', function () { mapa.z = 1; mapa.dx = mapa.dy = 0; }, { w: 170, nad: 1, st: mapa.z > 1 ? '' : 'nie' });
      return h + B('R', 7, menu ? 'HIDE MENU' : 'SHOW MENU', function () { menu = !menu; }, { w: 170, nad: 1 });
    },
    /* --- PILOT UTILITIES --- */
    util: function () {
      if (Z.memo) kom = { t: 'STOPWATCH<br>COUNTDOWN COMPLETE', f: function () { Z.memo = false; } };
      return tytul('PILOT UTILITIES') + B('L', 0, 'CALCULATOR', idz('kalk')) + B('L', 1, 'STOPWATCH', idz('stop')) + B('L', 2, 'SPEED', idz('jedn', 'SPEED')) + B('L', 3, 'LENGTH', idz('jedn', 'LENGTH')) + B('R', 0, 'WEIGHT', idz('jedn', 'WEIGHT')) + B('R', 1, 'TEMPERATURE', idz('jedn', 'TEMPERATURE')) + B('R', 2, 'VOLUME', idz('jedn', 'VOLUME')) + B('R', 3, 'TIME ZONE', idz('strefa'));
    },
    kalk: function () {
      var h = tytul('CALCULATOR'), u = [['MC', 'MR', 'MS', 'M+'], ['7', '8', '9', '/'], ['4', '5', '6', '*'], ['1', '2', '3', '-'], ['0', '.', '+/-', '+'], ['CLR', 'SQRT', 'BKSP', '=']], nap = { '*': '&times;', '/': '&divide;', 'SQRT': '&radic;' }; if (F.kalk === undefined) F.kalk = '0';
      pola.push('kalk'); h += '<button class="fok' + (fok === 'kalk' ? ' akt' : '') + '"' + rej({ f: function () { fok = 'kalk'; } }) + ' style="left:96px;top:84px;width:434px;height:64px;line-height:60px;font-size:32px;text-align:right">' + esc(F.kalk) + '</button>' + N(96, 160, (C.m ? 'M ' : '&nbsp;') + (C.op ? ' ' + esc(C.a) + ' ' + (nap[C.op] || C.op) : ''), 'sz');
      u.forEach(function (r, y) { r.forEach(function (t, x) { h += E(96 + x * 110, 200 + y * 74, 104, 64, '<span style="display:block;text-align:center">' + (nap[t] || t) + '</span>', function () { licz(t); }); }); }); return h;
    },
    stop: function () {
      var h = tytul('STOPWATCH'), bieg = !!Z.od, dol = Z.tryb === 'DOWN'; if (F.cd === undefined) F.cd = '00:10:00';
      function tryb(t) { return function () { Z.tryb = t; Z.od = 0; Z.s = 0; Z.st = ''; }; }
      h += B('L', 0, 'COUNT UP', tryb('UP'), { w: 180, st: dol ? bieg ? 'nie' : '' : 'wyb' }) + B('R', 0, 'COUNT DOWN', tryb('DOWN'), { w: 180, st: dol ? 'wyb' : bieg ? 'nie' : '' });
      if (dol && !bieg && !Z.s) auto('cd'); if (dol && !bieg && !Z.s) h += N(24, 180, 'SET TIME') + pole('cd', 236, 170, 160, 8);
      else h += '<div class="abs" id="sto" style="left:0;top:160px;width:632px;text-align:center;font-size:62px">' + zegar() + '</div>';
      h += N(170, 262, dol ? 'STOP TIME' : 'START TIME', 'sz') + N(350, 262, Z.st || '--:--:--') + N(170, 292, 'CURRENT TIME', 'sz') + '<div class="abs" id="utc" style="left:350px;top:292px">' + utc() + '</div>';
      if (dol) h += E(170, 340, 30, 30, '<span style="margin-left:-8px">' + (Z.alarm ? '<svg viewBox="0 0 16 16" width="16" height="16" style="vertical-align:-2px"><path d="M2 8l4 5 8-11" fill="none" stroke="#fff" stroke-width="2"/></svg>' : '') + '</span>', function () { Z.alarm = !Z.alarm; }) + N(214, 344, 'ALERT ON COMPLETION');
      h += B('L', 4, bieg ? 'STOP' : 'START', function () {
        if (bieg) { Z.s += (Date.now() - Z.od) / 1000; Z.od = 0; return; }
        if (dol && !Z.s) { var q = /^(\d{1,2}):?(\d{2}):?(\d{2})$/.exec(F.cd.trim()); Z.ile = q ? +q[1] * 3600 + +q[2] * 60 + +q[3] : 0; if (!Z.ile) { kom = { t: 'INVALID TIME<br>USE HH:MM:SS' }; return; } }
        Z.od = Date.now(); fok = null; var d = new Date(Date.now() + (dol ? (Z.ile - Z.s) * 1000 : 0)); Z.st = d2(d.getUTCHours()) + ':' + d2(d.getUTCMinutes()) + ':' + d2(d.getUTCSeconds());
      }, { w: 180 }) + B('R', 4, 'RESET', function () { Z.od = 0; Z.s = 0; Z.st = ''; }, { w: 180 });
      return h;
    },
    jedn: function (r) {
      var U = JEDN[r], n = Object.keys(U), h = tytul(r + ' CONVERSION'); if (X.we[r] === undefined) { X.we[r] = 0; X.wy[r] = 1; } auto('j');
      h += N(12, 44, 'INPUT UNIT', 'sz') + '<div class="abs sz" style="right:12px;top:44px">OUTPUT UNIT</div>';
      n.forEach(function (x, i) { h += B('L', i, x, function () { X.we[r] = i; }, { w: 176, st: X.we[r] === i ? 'wyb' : '' }) + B('R', i, x, function () { X.wy[r] = i; }, { w: 176, st: X.wy[r] === i ? 'wyb' : '' }).replace('prz p ', 'prz '); });
      var t = (F.j || '').replace(',', '.'), v = parseFloat(t), a = U[n[X.we[r]]], b = U[n[X.wy[r]]], w = ''; if (!isNaN(v)) { w = ((v * a[0] + a[1]) - b[1]) / b[0]; w = Math.abs(w) >= 1000 ? w.toFixed(0) : Math.abs(w) >= 10 ? w.toFixed(1) : w.toFixed(3); }
      return h + pole('j', 206, 73, 212, 9) + N(206, 142, 'RESULT', 'sz') + '<div class="fok" style="left:206px;top:170px;width:212px">' + w + '</div>';
    },
    strefa: function () {
      if (F.tz === undefined) F.tz = utc().slice(0, 5); auto('tz'); var q = /^(\d{1,2}):?(\d{2})$/.exec(F.tz.trim()), h = tytul('TIME ZONE CONVERSION'), w = '--:--', of = T.of + (T.let ? 1 : 0), dz = '';
      if (q && +q[1] < 24 && +q[2] < 60) { var m = +q[1] * 60 + +q[2] + of * 60; dz = m < 0 ? 'PREVIOUS DAY' : m >= 1440 ? 'NEXT DAY' : ''; m = (m + 1440) % 1440; w = d2(Math.floor(m / 60)) + ':' + d2(m % 60); }
      h += N(24, 92, 'INPUT TIME (ZULU)') + pole('tz', 330, 82, 130, 5) + N(24, 158, 'TIME ZONE') + E(330, 146, 46, 46, '&minus;', function () { T.of = Math.max(-12, T.of - 1); }) + N(376, 158, 'UTC' + (T.of < 0 ? '' : '+') + T.of, '', 100).replace('style="', 'style="text-align:center;') + E(476, 146, 46, 46, '+', function () { T.of = Math.min(14, T.of + 1); });
      h += E(24, 222, 30, 30, '<span style="margin-left:-8px">' + (T.let ? '<svg viewBox="0 0 16 16" width="16" height="16" style="vertical-align:-2px"><path d="M2 8l4 5 8-11" fill="none" stroke="#fff" stroke-width="2"/></svg>' : '') + '</span>', function () { T.let = !T.let; }) + N(68, 226, 'ADJUST TIME FOR DAYLIGHT') + N(24, 300, 'CURRENT CONVERTED TIME') + N(330, 288, w).replace('style="', 'style="font-size:38px;') + N(450, 300, dz, 'sz');
      return h + B('R', 7, 'RESET', function () { F.tz = undefined; T = { of: 1, let: false }; fok = null; }, { w: 170 });
    },
    /* --- DOCUMENTS --- */
    dok: function (w) {
      w = w || 'DOCS'; var D = dokumenty(), d = dok && D.filter(function (x) { return x.n === dok; })[0], h = tytul(w === 'DOCS' ? 'DOCUMENT LIBRARY' : w === 'SEARCH' ? 'SEARCH' : w === 'CONTENTS' ? 'TABLE OF CONTENTS' : esc(d.n));
      h += '<div class="lin" style="left:12px;top:58px;width:602px;height:2px"></div><div class="lin" style="left:154px;top:58px;width:2px;height:738px"></div>';
      h += B('L', 0, 'DOCS', zamien('dok'), { w: 130, st: w === 'DOCS' ? 'wyb' : '' }) + B('L', 1, 'CONTENTS', zamien('dok', 'CONTENTS'), { w: 130, st: w === 'CONTENTS' ? 'wyb' : d && d.r.length > 1 ? '' : 'nie' }) + B('L', 2, 'PAGES', zamien('dok', 'PAGES'), { w: 130, st: w === 'PAGES' ? 'wyb' : d ? '' : 'nie' }) + B('L', 3, 'SEARCH...', zamien('dok', 'SEARCH'), { w: 130, st: w === 'SEARCH' ? 'wyb' : '' });
      if (w === 'PAGES') { var ma = G.zak.some(function (z) { return z === d.n; }); h += B('L', 5, ma ? 'REMOVE BKMK' : 'BOOKMARK', function () { if (ma) G.zak = G.zak.filter(function (z) { return z !== d.n; }); else G.zak.push(d.n); zapisz(); }, { w: 130 }).replace('font', 'font'); }
      if (w === 'DOCS') D.forEach(function (x, i) { h += B('R', i, (G.zak.indexOf(x.n) >= 0 ? '<span style="float:right"><svg viewBox="0 0 16 16" width="16" height="16"><path d="M3 1v14M3 2h10l-3 3.500 3 3.500H3" fill="none" stroke="#fff" stroke-width="2"/></svg></span>' : '') + esc(x.n) + (x.r.length > 1 ? '...' : ''), function () { dok = x.n; pokaz = []; zamien('dok', x.r.length > 1 ? 'CONTENTS' : 'PAGES')(); }, { w: 446 }).replace('prz p ', 'prz '); });
      if (w === 'CONTENTS') d.r.forEach(function (r, i) { h += E(168, 72 + i * 58, 446, 46, esc(r[0]), function () { szuk = r[0]; zamien('dok', 'PAGES')(); }); });
      if (w === 'PAGES') h += tekst('<pre>' + d.r.map(function (r) { return (d.r.length > 1 ? '<b data-roz="' + esc(r[0]) + '">' + esc(r[0]) + '</b>\n\n' : '') + r[1]; }).join('\n\n') + '</pre>', 168, 72, 446, 722);
      if (w === 'SEARCH') { auto('sd'); var q = (F.sd || '').toUpperCase().trim(), t = []; h += pole('sd', 168, 72, 446, 24);
        if (q.length > 1) D.forEach(function (x) { x.r.forEach(function (r) { if ((r[0] + ' ' + r[1]).toUpperCase().indexOf(q) >= 0) t.push([x.n, r[0]]); }); });
        t.slice(0, 10).forEach(function (x, i) { h += E(168, 134 + i * 58, 446, 46, esc(x[0]) + (x[1] !== x[0] ? ' - ' + esc(x[1]) : ''), function () { dok = x[0]; szuk = x[1]; zamien('dok', 'PAGES')(); }); }); if (q.length > 1) h += N(168, 730, t.length ? t.length + (t.length > 1 ? ' RESULTS' : ' RESULT') : 'NO RESULTS', 'sz'); }
      return h;
    },
    /* --- VIDEO --- */
    video: function () {
      var n = ['CAMERA 1', 'CAMERA 2', 'CAMERA 3'], m = [0, 1, 2].filter(function (i) { return i !== kam; }), h = tytul('VIDEO SURVEILLANCE'); usterka('VIDEO SIGNAL NOT RECEIVED');
      function kd(i, x, y, w, wy) { var r = rej({ f: function () { kam = i; } }); return '<button class="kam' + (kur === cz.length - 1 ? ' kur' : '') + '"' + r + ' style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + wy + 'px">NO VIDEO SIGNAL</button>' + N(x, y + wy + 8, n[i], '', w).replace('style="', 'style="text-align:center;'); }
      h += menu ? kd(kam, 24, 56, 400, 268) + kd(m[0], 24, 370, 400, 170) + kd(m[1], 24, 586, 400, 170) : kd(kam, 24, 56, 584, 390) + kd(m[0], 24, 492, 284, 150) + kd(m[1], 324, 492, 284, 150);
      if (menu) ['FREEZE', 'BRIGHT +', 'BRIGHT -', 'CONTRAST +', 'CONTRAST -'].forEach(function (t, i) { h += B('R', i + 2, t, null, { w: 170, nad: 1, st: 'nie' }).replace('nad"', 'nad" data-x="1"').replace('style="', 'style="background:#000;'); });
      return h + B('R', 7, menu ? 'HIDE MENU' : 'SHOW MENU', function () { menu = !menu; }, { w: 170, nad: 1 });
    },
    /* --- DATA LOAD --- */
    load: function () {
      var p = S.plan, poz = sam(), h = tytul('DATA LOAD');
      h += N(24, 92, 'SOURCE', 'sz') + N(190, 92, 'TABLET') + N(24, 140, p ? 'FLIGHT PLAN RECEIVED FROM TABLET' : 'NO FLIGHT PLAN. LOAD IT IN THE FLIGHT APP ON THE TABLET', p ? 'zi' : 'am', 580);
      h += '<div class="lin" style="left:12px;top:196px;width:602px;height:2px"></div>' + [['PART', 'IDENT', 'STATUS'], ['FLIGHT PLAN', p ? lot() : '-', p ? 'LOADED' : 'NOT LOADED'], ['TERMINAL CHARTS', GRA ? 'SIMULATOR' : '-', GRA ? 'LOADED' : 'NOT INSTALLED'], ['MOVING MAP', poz ? 'SIMULATOR' : '-', poz ? 'LOADED' : GRA ? 'NO POSITION' : 'NOT INSTALLED']].map(function (r, i) { var y = 212 + i * 34; return N(24, y, r[0], i ? '' : 'sz') + N(220, y, r[1], i ? '' : 'sz') + N(462, y, r[2], !i ? 'sz' : r[2] === 'LOADED' ? '' : 'am'); }).join('');
      return h;
    },
    /* --- IDENT, SYSTEM --- */
    ident: function () {
      var p = S.plan, h = tytul('IDENT'); [['A/C MODEL', '787-10'], ['TAIL ID', esc(p && p.rej || '-')], ['DATE', dzis()], ['TIME', '<span id="utc">' + utc() + '</span> Z']].forEach(function (r, i) { h += N(24, 72 + i * 32, r[0], 'sz') + N(210, 72 + i * 32, r[1]); });
      h += '<div class="lin" style="left:12px;top:214px;width:602px;height:2px"></div>'; [['PART', 'PART NUMBER', 'EFFECTIVITY'], ['EFB SOFTWARE', '787-EFB-0.1', 'TEST VERSION'], ['NAVIGATION DATA', p ? 'AIRAC ' + esc(p.airac) : '-', p ? 'FROM PLAN' : 'NOT LOADED'], ['FLIGHT PLAN', p ? esc(p.lot) : '-', p ? (p.wyg ? esc(p.wyg.slice(0, 10)) : 'SAMPLE') : 'NOT LOADED'], ['AIRPLANE LIMITS', 'D6-58333 REV Q', 'CURRENT'], ['TERMINAL CHARTS', GRA ? 'SIMULATOR' : '-', GRA ? 'CURRENT' : 'NOT INSTALLED']].forEach(function (r, i) { var y = 230 + i * 38; h += N(24, y, r[0], i ? '' : 'sz') + N(236, y, r[1], i ? '' : 'sz') + N(440, y, r[2], !i ? 'sz' : /^NOT/.test(r[2]) ? 'am' : ''); }); return h;
    },
    sys: function () {
      var no = G.log.some(function (x) { return x.n; }), h = tytul('SYSTEM FAULT LOG') + N(24, 66, 'TIME', 'sz') + N(140, 66, 'FAULT', 'sz') + '<div class="lin" style="left:12px;top:96px;width:602px;height:2px"></div>';
      h += tekst(G.log.map(function (x) { return '<div class="wrs ' + (x.n ? '' : 'ni') + '"><span style="width:116px">' + x.g + '</span><span>' + x.t + '</span></div>'; }).join('') || '<div class="wrs">NO FAULTS</div>', 24, 108, 586, 560);
      return h + B('R', 7, 'ACKNOWLEDGE NEW FAULTS', function () { G.log.forEach(function (x) { x.n = false; }); zapisz(); }, { w: 340, st: no ? '' : 'nie' });
    },
    /* --- brakujace strony PERFORMANCE - TAKEOFF. Otwieraja je przyciski gry (gra/wbudowany_most.js). Uklad jest nasz, dane z planu i z samolotu. --- */
    perfgra: function () { return W.menu(); },
    pinfo: function (n) {
      var l = porty(), a = l[n || 0], d = a && a.dane, h = tytul('AIRPORT INFO') + wrocP(); if (!l.length) return h + N(60, 300, 'NO FLIGHT PLAN', 'am', 510).replace('style="', 'style="text-align:center;');
      h += portyP(l, n || 0, 'pinfo'); if (!d) return h + N(24, 150, 'NO DATA IN FLIGHT PLAN', 'am', 580);
      var t = [['NAME', d.nazwa], ['ELEVATION', d.elew + ' FT'], ['PLANNED RWY', d.pas || '-']], dl = dlP(a); if (dl) t.push(['RWY LENGTH', dl + ' FT']);
      return h + tekst('<pre>' + t.map(function (x) { return le(x[0], 14) + esc(x[1]); }).join('\n') + '\n\nMETAR\n' + (esc(d.metar) || 'NOT AVAILABLE') + '\n\nTAF\n' + (esc(d.taf) || 'NOT AVAILABLE') + '</pre>', 12, 130, 608, 590);
    },
    pnotam: function (n) {
      var l = porty(), a = l[n || 0], h = tytul('NOTAMS') + wrocP(); if (!S.plan || !a) return h + N(60, 300, 'NO FLIGHT PLAN', 'am', 510).replace('style="', 'style="text-align:center;');
      return h + portyP(l, n || 0, 'pnotam') + tekst('<pre>' + notamy(a.icao) + '</pre>', 12, 130, 608, 590);
    },
    pwb: function () {
      var h = tytul('WEIGHT AND BALANCE') + wrocP(), m = wagiP(), A = O.A; if (!m) return h + N(60, 300, 'AIRPLANE DATA NOT RECEIVED', 'am', 510).replace('style="', 'style="text-align:center;');
      h += N(24, 90, jm(), 'sz') + N(230, 90, 'ACTUAL', 'sz') + N(360, 90, 'LIMIT', 'sz') + N(490, 90, 'MARGIN', 'sz') + '<div class="lin" style="left:12px;top:122px;width:608px;height:2px"></div>';
      [['ZFW', m.zfw, A.mzfw], ['FUEL', m.pal, A.paliwo], ['GROSS WT', m.gw, A.mtow]].forEach(function (x, i) { var y = 140 + i * 48, k = x[1] > x[2] ? 'lim' : ''; h += N(24, y, x[0]) + N(230, y, masa(x[1]), k) + N(360, y, masa(x[2])) + N(490, y, masa(x[2]) - masa(x[1]), k); });
      h += '<div class="lin" style="left:12px;top:292px;width:608px;height:2px"></div>' + N(24, 310, 'CG') + N(230, 310, m.cg.toFixed(1) + ' %MAC');
      if (m.gw > A.mlw && !(GRA.v('SIM ON GROUND', 'bool') > 0)) h += N(24, 372, 'ABOVE MAX LANDING WT ' + masa(A.mlw) + ' ' + jm(), 'am');
      return h;
    },
    pland: function () {
      var l = porty().filter(function (x) { return x.rola !== 'ORIG'; }), a = l[P.n] || l[0], h = tytul('PERFORMANCE-LANDING'), r = P.r;
      if (!P.jest) wezP(a);
      function Q(s, i, t, f, nie) { return B(s, i, t, f, { w: 95, st: (nie ? 'nie ' : '') + 'dwa' }); }
      function zm(f) { return function () { f(); P.r = null; }; }
      h += Q('L', 0, 'ARPT<br>INFO', idz('pinfo', a ? porty().map(function (x) { return x.icao; }).indexOf(a.icao) : 0)) + Q('L', 2, 'NOTAMS', idz('pnotam', a ? porty().map(function (x) { return x.icao; }).indexOf(a.icao) : 0)) + Q('L', 4, 'WT AND<br>BALANCE', idz('pwb')) + Q('L', 5, 'SHOW<br>TAKEOFF', wrocDoGry) + Q('L', 6, 'COPY<br>PLAN', S.plan && a ? function () { wezP(a); } : null, !(S.plan && a)) + Q('R', 0, 'CALC', liczP);
      h += '<div class="lin" style="left:113px;top:58px;width:2px;height:770px"></div><div class="lin" style="left:519px;top:58px;width:2px;height:770px"></div>';
      h += N(124, 72, 'ARPT', 'lb') + E(182, 72, 118, 44, a ? esc(a.icao) : '----', l.length > 1 ? zm(function () { P.n = (l.indexOf(a) + 1) % l.length; wezP(l[P.n]); }) : null, l.length > 1 ? '' : 'nie');
      [['LDW', 'lw', 318, 72, 6], ['RWY', 'lr', 124, 130, 3], ['LEN FT', 'ld', 318, 130, 5], ['HDG', 'lh', 124, 188, 3], ['ELEV', 'le', 318, 188, 5], ['WIND', 'lv', 124, 246, 6], ['OAT C', 'lt', 318, 246, 3], ['QNH', 'lq', 124, 304, 5]].forEach(function (x) { h += N(x[2], x[3], x[0], 'lb') + pole(x[1], x[2] + (x[2] > 200 ? 72 : 58), x[3], 118, x[4]); });
      h += N(124, 366, 'FLAP', 'lb'); [25, 30].forEach(function (k, i) { h += E(182 + i * 64, 366, 54, 44, String(k), zm(function () { P.f = k; }), P.f === k ? 'wyb' : ''); });
      h += N(318, 366, 'COND', 'lb'); ['DRY', 'WET'].forEach(function (k, i) { h += E(382 + i * 66, 366, 60, 44, k, zm(function () { P.m = !!i; }), P.m === !!i ? 'wyb dwa' : 'dwa'); });
      h += '<div class="lin" style="left:115px;top:428px;width:404px;height:2px"></div>';
      if (P.brak) h += N(130, 450, P.brak, 'am', 380);
      if (r) {
        h += N(130, 446, 'VREF' + P.f, 'sz') + N(130, 472, r.vref, 'wy') + N(270, 446, 'VAPP', 'sz') + N(270, 472, r.vapp, 'wy');
        if (r.wymagana) h += N(130, 526, 'DIST REQUIRED', 'sz') + N(130, 552, Math.round(r.wymagana / 10) * 10 + ' FT', r.wymagana > r.pas ? 'wy lim' : 'wy') + N(338, 526, 'RWY REMAINING', 'sz') + N(338, 552, Math.round((r.pas - r.wymagana) / 10) * 10 + ' FT', r.wymagana > r.pas ? 'wy lim' : 'wy');
        h += N(130, 606, (r.wiatr.czolo >= 0 ? 'HEADWIND ' : 'TAILWIND ') + Math.abs(Math.round(r.wiatr.czolo)) + ' KT') + N(338, 606, 'CROSSWIND ' + Math.abs(Math.round(r.wiatr.bok)) + ' KT');
        var T = { mlw: 'ABOVE MAX LANDING WT', tyl: 'TAILWIND ABOVE 15 KT', pas: 'RUNWAY TOO SHORT', zakres: 'ELEVATION OUT OF RANGE' }; r.bledy.forEach(function (b, i) { h += N(130, 646 + i * 28, T[b] || b, 'am'); });
        h += N(130, 760, 'VREF IS AN ESTIMATE. USE THE FMC VALUE.', 'sz', 380);
      }
      return h;
    },
    perf: function () { return tytul('PERFORMANCE') + N(60, 250, 'ORIGINAL SIMULATOR PAGE.<br><br>IT ALREADY WORKS IN THE GAME, SO IT IS NOT CHANGED AND NOT SHOWN IN THIS BROWSER PREVIEW.', '', 510).replace('style="', 'style="text-align:center;line-height:28px;'); }
  };
  /* --- charty gry, te same co w tablecie --- */
  var KA = {}, KGR = [['lot', 'AIRPORT', /^(AFC|AGC|APC|AOI|LVC|APD|HOT|LAH)$/], ['sid', 'SID', /^(SID|SIDPT|DP|ODP|DAU)$/], ['star', 'STAR', /^(STAR|STARPT)$/], ['app', 'APPROACH', /^(IAC|IAP|VAC)$/], ['inne', 'OTHER', /./]],
    KNA = { AFC: 'Airport facility chart', AGC: 'Airport ground chart', APC: 'Aircraft parking chart', AOI: 'Airport operational information', MRC: 'Minimum radar vectoring chart', LVC: 'Low visibility chart' };
  function kgr(t) { return KGR.filter(function (g) { return g[2].test(t); })[0][0]; }
  function kNazwa(c) { return String(KNA[c.n] || c.n).toUpperCase() + (/PT$/.test(c.t) ? ' (TEXT)' : ''); }
  function kLista(ic) {
    KA.ic = ic; KA.l = null; KA.blad = ''; KA.s = 0; var zr = /^(K|PA|PH|TJ)/.test(ic) ? ['FAA', 'LIDO'] : ['LIDO', 'FAA'];
    (function pyt(i) { GRA.karty.lista(ic, zr[i], function (b, d) {
      if (KA.ic !== ic) return; var l = []; if (!b) d.charts.forEach(function (k) { k.charts.forEach(function (c) { l.push({ g: c.guid, t: k.name, n: c.name }); }); });
      if (!l.length && i < 1) return pyt(i + 1); KA.l = l; if (!l.length) KA.blad = b && b !== 1 ? 'CHART SERVER NOT RESPONDING' : 'NO CHARTS FOR ' + esc(ic) + ' IN DATABASE'; if (st[st.length - 1][0] === 'klip') rys();
    }); })(0);
  }
  function kOdsw() { if (st[st.length - 1][0] === 'karta') rys(); }
  function kOtworz(c) { var o = KA.o = { c: c, p: 0, z: 1, x: 0, y: 0, s: null, src: null }; GRA.karty.strony(c.g, function (b, d) { if (KA.o !== o) return; if (b || !d.pages || !d.pages.length) { o.blad = 1; return kOdsw(); } o.s = d.pages; kObraz(); }); }
  function kObraz() {
    var o = KA.o, png, u; if (!o || !o.s) return; png = o.s[o.p].urls.filter(function (x) { return /png/i.test(x.name); }); u = png.filter(function (x) { return /dark/i.test(x.name) === noc; })[0] || png[0] || o.s[o.p].urls[0];
    o.dwie = png.some(function (x) { return /dark/i.test(x.name); }); o.src = null; o.blad = 0; o.cel = u.url; kOdsw(); GRA.karty.obraz(u.url, function (b, n) { if (KA.o !== o || o.cel !== u.url) return; if (b) o.blad = 1; else o.src = n; kOdsw(); });
  }
  function kStrona(d) { var o = KA.o; o.p = Math.max(0, Math.min(o.s.length - 1, o.p + d)); o.z = 1; o.x = o.y = 0; kObraz(); }
  function kStyl() {
    var o = KA.o, s = o.s[o.p], w0 = 632, h0 = 684, k = Math.min(w0 / s.width, h0 / s.height) * o.z, w = s.width * k, h = s.height * k, mx = Math.max(0, (w - w0) / 2), my = Math.max(0, (h - h0) / 2);
    o.x = Math.max(-mx, Math.min(mx, o.x)); o.y = Math.max(-my, Math.min(my, o.y)); return 'left:' + Math.round((w0 - w) / 2 + o.x) + 'px;top:' + Math.round((h0 - h) / 2 + o.y) + 'px;width:' + Math.round(w) + 'px;height:' + Math.round(h) + 'px';
  }
  function pas(t, f) { var l = st[st.length - 1], n = porty().map(function (a) { return a.icao; }).indexOf(l[1]); return B('L', 7, 'CHART CLIP', function () { st.pop(); zamien('klip', n)(); }, { w: 170, nad: 1 }) + (t ? B('R', 7, t, f, { w: 170, nad: 1 }) : ''); }
  function porty() { var p = S.plan, o = []; [['ORIG', F.z, p && p.z], ['DEST', F.d, p && p.d], ['ALT', F.a1, p && p.a], ['ALT', F.a2, null]].forEach(function (x) { var ic = (x[1] === undefined ? x[2] ? x[2].icao : '' : x[1]).toUpperCase().trim(), d = null; if (!ic) return; if (p) [p.z, p.d, p.a].forEach(function (a) { if (a && a.icao === ic) d = a; }); o.push({ rola: x[0], icao: ic, dane: d }); }); return o; }
  /* --- pomocnicze stron PERFORMANCE --- */
  var P = { n: 0, f: 30, m: false, r: null, brak: '', jest: false };
  function wrocDoGry() { st = [['menu']]; wyzeruj(); if (GRA) GRA.wroc(); }
  function wrocP() { return B('L', 7, 'BACK', function () { przyc('WST'); }, { w: 170 }); }
  function portyP(l, n, str) { return l.slice(0, 4).map(function (x, i) { return E(12 + i * 152, 60, 146, 46, x.rola + ' ' + esc(x.icao), zamien(str, i), i === n ? 'wyb' : ''); }).join(''); }
  function dlP(a) { var t = S.plan && S.plan.tlr, d = a && a.dane; return t && d ? t[(a.rola === 'ORIG' ? 'takeoff' : 'landing') + d.pas] || 0 : 0; }
  function wagiP() { if (!GRA || !GRA.v) return null; var g = GRA.v('TOTAL WEIGHT', 'kilograms'), p = GRA.v('FUEL TOTAL QUANTITY WEIGHT', 'kilograms'), c = GRA.v('CG PERCENT', 'percent'); return g > 1000 ? { gw: g, pal: p || 0, zfw: g - (p || 0), cg: c || 0 } : null; }
  /* plan -> pola ladowania */
  function wezP(a) {
    var d = a && a.dane, m = d ? O.metar(d.metar) : {}, k = d ? parseInt(d.pas, 10) : NaN, u = function (x) { return x === undefined || x === null || (typeof x === 'number' && isNaN(x)) ? '' : String(x); };
    P.jest = true; P.r = null; P.brak = ''; P.m = !!m.mokro; F.lr = d ? u(d.pas) : ''; F.ld = u(dlP(a) || ''); F.lh = isNaN(k) ? '' : d3(k * 10); F.le = d ? u(d.elew) : ''; F.lv = m.wSila === undefined ? '' : d3(m.wKier) + '/' + d2(m.wSila); F.lt = u(m.oat); F.lq = u(m.qnh); F.lw = S.plan ? u(masa(S.plan.ldw)) : '';
  }
  function liczP() {
    var w = /^(\d{1,3})\/(\d{1,3})$/.exec(F.lv || ''), q = parseFloat(F.lq), lw = parseFloat(F.lw), d = parseFloat(F.ld), h = parseFloat(F.lh), e = parseFloat(F.le), t = parseFloat(F.lt); if (q < 40) q *= 33.8639;
    if (S.masa === 'lb') lw /= O.LB; P.r = null;
    var zle = [['LDW', lw >= 120000 && lw <= 260000], ['LEN FT', d >= 2000 && d <= 20000], ['HDG', h >= 0 && h <= 360], ['ELEV', e >= -1500 && e <= 14500], ['WIND (DDD/SS)', !!w && +w[1] <= 360], ['OAT', t >= -60 && t <= 60], ['QNH', q >= 850 && q <= 1100]].filter(function (x) { return !x[1]; });
    P.brak = zle.length ? 'CHECK ' + zle.map(function (x) { return x[0]; }).join(', ') : ''; if (zle.length) return;
    P.r = O.ladowanie({ masa: lw, pas: d, kurs: h, elew: e, wKier: +w[1], wSila: +w[2], wPoryw: 0, oat: t, qnh: q, mokro: P.m, klapy: P.f }); P.r.pas = d;
  }
  function port(ic) { return porty().filter(function (a) { return a.icao === ic; })[0]; }
  function notamy(ic) { var n = (S.plan.notam || []).filter(function (x) { return x.gdzie === ic; }); return n.length ? n.map(function (x) { return '<b>' + esc(x.nr) + '</b>\n' + esc(x.txt); }).join('\n\n') : 'NO NOTAMS IN FLIGHT PLAN'; }
  function dokumenty() {
    var p = S.plan, o = [], A = O.A;
    if (p) {
      var a = [p.z, p.d].concat(p.a ? [p.a] : []);
      o.push({ n: 'Flight Plan', r: [['Summary', esc([(p.znak || p.lot) + '   ' + p.z.icao + '/' + p.z.pas + '   ' + p.d.icao + '/' + p.d.pas + (p.probny ? '   SAMPLE' : ''), 'STD ' + hm(p.odlot) + 'Z   STA ' + hm(p.przylot) + 'Z', 'DIST ' + p.dyst + ' NM   CRZ FL' + p.fl + '   ALTN ' + (p.a ? p.a.icao : '-'), '', le('BLOCK FUEL', 14) + pr(masa(p.pal.blok), 8) + ' ' + jm(), le('TRIP', 14) + pr(masa(p.pal.trasa), 8), le('ZFW', 14) + pr(masa(p.zfw), 8), le('TOW', 14) + pr(masa(p.tow), 8), le('LDW', 14) + pr(masa(p.ldw), 8)].join('\n'))], ['Route', esc(p.trasa)], ['Navigation Log', esc(le('WPT', 8) + le('ALT', 7) + le('WIND', 9) + le('TIME', 6) + pr('FUEL', 7) + '\n' + p.pkt.map(function (x) { return le(x.id, 8) + le(x.ft >= 18000 ? 'FL' + Math.round(x.ft / 100) : x.ft, 7) + le(d3(x.wd) + '/' + d3(x.ws), 9) + le(hm(x.cz), 6) + pr(masa(x.pal), 7); }).join('\n'))]] });
      o.push({ n: 'Weather', r: a.map(function (x) { return [x.icao, 'METAR\n' + (esc(x.metar) || 'NOT AVAILABLE') + '\n\nTAF\n' + (esc(x.taf) || 'NOT AVAILABLE')]; }) }); o.push({ n: 'NOTAMs', r: a.map(function (x) { return [x.icao, notamy(x.icao)]; }) });
    }
    o.push({ n: 'Normal Checklists', r: CHECKLISTY.map(function (c) { return [c[0], c[2].map(function (x) { var l = x[0].toUpperCase(), q = x[1].charAt(0) === '{' ? 'SET' : x[1], n = 37 - l.length - q.length; return esc(l) + ' ' + new Array(Math.max(3, n)).join('.') + ' ' + esc(q); }).join('\n')]; }) });
    o.push({ n: 'Airplane Limits', r: [['Airplane Limits', [['MAX TAKEOFF WT', masa(A.mtow)], ['MAX LANDING WT', masa(A.mlw)], ['MAX ZERO FUEL WT', masa(A.mzfw)], ['USABLE FUEL', masa(A.paliwo)]].map(function (x) { return le(x[0], 20) + pr(x[1], 8) + ' ' + jm(); }).join('\n') + '\n\nLOWER HOLDS\nFORWARD   22 LD-3\nAFT       18 LD-3\nBULK      11.4 M3\n\nSOURCE: BOEING D6-58333 REV Q']] });
    o.push({ n: 'EFB Guide', r: [['Buttons', 'Gray: can be used.\nBlue outline: not available now.\nGreen: selected.'], ['Keys', 'MENU returns to the main menu.\nThe arrow key goes back one page.\nPGUP and PGDN scroll text.\nZoom and arrow keys move the map.\nUP, DOWN and ENTER select buttons.\nXFR shows the other pilot\'s EFB.\n\nType with the keypad next to the FMC\nor with the computer keyboard.'], ['Messages', 'MEMO: the application needs you.\nFAULT: open SYSTEM PAGE to read it.']] }); return o;
  }
  /* [mnoznik, przesuniecie] do jednostki bazowej */
  var JEDN = { SPEED: { 'KNOTS': [1, 0], 'KM/H': [0.539957, 0], 'MPH': [0.868976, 0], 'M/SEC': [1.943844, 0], 'FT/MIN': [0.00987473, 0] }, LENGTH: { 'FEET': [0.3048, 0], 'METERS': [1, 0], 'KILOMETERS': [1000, 0], 'NAUT MILES': [1852, 0], 'STAT MILES': [1609.344, 0] }, WEIGHT: { 'KILOGRAMS': [1, 0], 'POUNDS': [0.45359237, 0] }, TEMPERATURE: { 'CELSIUS': [1, 0], 'FAHRENHEIT': [5 / 9, -160 / 9] }, VOLUME: { 'US GALLONS': [3.785412, 0], 'IMP GALLONS': [4.54609, 0], 'LITERS': [1, 0] } };
  function licz(t) {
    var v = parseFloat(F.kalk) || 0; function daj(x) { F.kalk = isFinite(x) ? String(+x.toPrecision(10)) : 'ERROR'; C.start = true; }
    function zrob() { if (!C.op) return v; return C.op === '+' ? C.a + v : C.op === '-' ? C.a - v : C.op === '*' ? C.a * v : v === 0 ? NaN : C.a / v; }
    if (/^\d$/.test(t)) { F.kalk = C.start || F.kalk === '0' ? t : (F.kalk + t).slice(0, 14); C.start = false; } else if (t === '.') { if (C.start) { F.kalk = '0.'; C.start = false; } else if (F.kalk.indexOf('.') < 0) F.kalk += '.'; }
    else if (t === 'CLR') { F.kalk = '0'; C.op = null; C.start = true; } else if (t === 'BKSP') { F.kalk = C.start || F.kalk.length < 2 ? '0' : F.kalk.slice(0, -1); } else if (t === '+/-') { F.kalk = String(-v); }
    else if (t === 'SQRT') daj(v < 0 ? NaN : Math.sqrt(v)); else if (t === 'MC') C.m = 0; else if (t === 'MR') daj(C.m); else if (t === 'MS') { C.m = v; C.start = true; } else if (t === 'M+') { C.m += v; C.start = true; }
    else if (t === '=') { daj(zrob()); C.op = null; } else { if (C.op && !C.start) { daj(zrob()); v = parseFloat(F.kalk); } if (isNaN(v)) { C.op = null; return; } C.a = v; C.op = t; C.start = true; }
  }
  function ile() { return Z.s + (Z.od ? (Date.now() - Z.od) / 1000 : 0); }
  function zegar() { return hms(Z.tryb === 'DOWN' ? Math.max(0, Math.ceil(Z.ile - ile())) : Math.floor(ile())); }


  /* Zapasowe przyciski na ekranie, tylko do pierwszego nacisniecia klawisza na ramce (GRA.ramka). Wstecz zawsze jest na ramce. */
  function pasek(str) {
    function p(k, x, w, t) { return '<button class="prz pas2" data-h="' + k + '" style="left:' + x + 'px;width:' + w + 'px">' + t + '</button>'; }
    function s(d) { return '<svg viewBox="0 0 24 24"><path d="' + d + '"/></svg>'; }
    if (str === 'enr' || str === 'karta') return p('ZM', 200, 60, s('M5 12h14')) + p('ZP', 266, 60, s('M12 5v14M5 12h14'));
    return '<span id="pgp">' + p('PGUP', 434, 90, 'PG UP') + p('PGDN', 530, 90, 'PG DN') + '</span>';
  }
  function rys() {
    var e = $('ekr'), t = xfr ? ['menu'] : st[st.length - 1], h; cz = []; pola = []; kom = kom || null; if (!xfr && t[0] === 'perfgra') { wrocDoGry(); t = st[0]; }
    h = W[t[0]](t[1]);
    /* sygnaly w rogu sa na kazdej stronie */
    if (G.log.some(function (x) { return x.n; })) h += '<div class="sygn">FAULT</div>'; else if (!S.plan || Z.memo) h += '<div class="sygn">MEMO</div>';
    if (xfr) { h += '<div class="sygn xf">XFR</div>'; cz = []; }
    if (kom) { cz = []; h += '<div class="kom">' + kom.t + '<button class="prz" data-n="0" style="left:' + (kom.nie ? 40 : 142) + 'px;bottom:20px;width:150px;height:48px;text-align:center"' + rej({ f: function () { var f = kom.f; kom = null; if (f) f(); } }) + '>OK</button>' + (kom.nie ? '<button class="prz" style="right:40px;bottom:20px;width:150px;height:48px;text-align:center"' + rej({ f: function () { kom = null; } }) + '>CANCEL</button>' : '') + '</div>'; }
    if (GRA && !GRA.ramka && !kom && t[0] !== 'menu') h += pasek(t[0]);
    h += '<div id="cie" style="opacity:' + (100 - jas) / 115 + '"></div>'; e.innerHTML = h; e.className = prad ? '' : 'off'; if (GRA) GRA.pole(fok !== null && pola.indexOf(fok) >= 0);
    var r = $('tr'); if (r) { if (szuk && t[1] === 'PAGES') { var c = r.querySelectorAll('[data-roz]'), i; for (i = 0; i < c.length; i++) if (c[i].getAttribute('data-roz') === szuk) prz = c[i].offsetTop; szuk = null; } r.scrollTop = prz; prz = r.scrollTop; var s = $('sup'), u = r.clientHeight / r.scrollHeight; if (u >= 1) s.style.display = 'none'; else { if ($('pgp')) $('pgp').style.display = 'inline'; s.firstChild.style.height = u * 100 + '%'; s.firstChild.style.top = prz / r.scrollHeight * 100 + '%'; } }
  }
  function nac(n) { var x = cz[n]; if (!x || !x.f || !prad) return; kur = -1; x.f(); rys(); }
  /* po kliknieciu przycisk na chwile robi sie czarny z niebieskim napisem, dopiero potem dziala */
  function blysk(n) {
    var x = cz[n], b = $('ekr').querySelector('.prz[data-n="' + n + '"]'); if (!x || !x.f || !prad) return; if (!b) return nac(n); if (/klk/.test(b.className)) return;
    b.className += ' klk'; setTimeout(function () { if (cz[n] === x) nac(n); }, 120);
  }
  function przyc(k) {
    if (k === 'PWR' && !GRA) { prad = !prad; return rys(); } if (!prad) return; var enr = st[st.length - 1][0] === 'enr' && !kom, kar = st[st.length - 1][0] === 'karta' && !kom && KA.o, t = $('tr'), l = t && t.scrollHeight > t.clientHeight;
    if (k === 'XFR' || (xfr && k === 'MENU')) xfr = k === 'XFR' && !xfr; else if (k === 'BRT') jas = Math.min(100, jas + 15); else if (k === 'DIM') jas = Math.max(25, jas - 15); else if (xfr) return;
    else if (k === 'MENU') { st = [['menu']]; wyzeruj(); wynik = ''; kom = null; } else if (k === 'WST') { if (kom) kom = null; else if (st.length > 1) { st.pop(); wyzeruj(); wynik = ''; } }
    else if (st[st.length - 1][0] === 'klip' && !kom && KA.str > 1 && (k === 'PGUP' || k === 'PGDN')) KA.s = Math.max(0, Math.min(KA.str - 1, KA.s + (k === 'PGDN' ? 1 : -1)));
    else if (kar && (k === 'PGUP' || k === 'PGDN')) { if (KA.o.s) return kStrona(k === 'PGDN' ? 1 : -1); }
    else if (kar && (k === 'ZP' || k === 'ZM')) { var z0 = KA.o.z, z1 = KA.o.z = Math.max(1, Math.min(8, z0 * (k === 'ZP' ? 1.5 : 1 / 1.5))); KA.o.x *= z1 / z0; KA.o.y *= z1 / z0; }
    else if (kar && KA.o.z > 1 && /^(UP|DN|LE|PR)$/.test(k)) { KA.o.y += k === 'UP' ? 110 : k === 'DN' ? -110 : 0; KA.o.x += k === 'LE' ? 110 : k === 'PR' ? -110 : 0; }
    else if (k === 'PGDN') { if (l) prz += t.clientHeight * 0.9; } else if (k === 'PGUP') prz = Math.max(0, prz - (t ? t.clientHeight * 0.9 : 0));
    else if (k === 'ENTER') { if (fok !== null && pola.indexOf(fok) >= 0) return klawisz('ENTER'); if (kur >= 0) return nac(kur); } else if (k === 'ZP') { if (enr) mapa.z = Math.min(64, mapa.z * 2); } else if (k === 'ZM') { if (enr) { mapa.z = Math.max(1, mapa.z / 2); if (mapa.z === 1) mapa.dx = mapa.dy = 0; } }
    else if (enr) { mapa.dy += k === 'UP' ? 90 : k === 'DN' ? -90 : 0; mapa.dx += k === 'LE' ? 90 : k === 'PR' ? -90 : 0; }
    else if (l && (k === 'UP' || k === 'DN')) prz = Math.max(0, prz + (k === 'UP' ? -69 : 69));
    else { var d = k === 'UP' || k === 'LE' ? -1 : 1, i; for (i = 0; i < cz.length; i++) { kur = (kur < 0 ? (d > 0 ? 0 : cz.length - 1) : (kur + d + cz.length) % cz.length); if (cz[kur].f) break; } }
    rys();
  }
  /* klawisz boczny: najpierw przycisk opisany tym klawiszem, potem to, co lezy na ekranie dokladnie obok niego */
  function lsk(k) {
    if (kom || xfr) return; var i, c, y = Y0 + k.charAt(1) * KR + 26; for (i = 0; i < cz.length; i++) if (cz[i].k === k) return blysk(i);
    for (i = 0; i < cz.length; i++) { c = cz[i]; if (c.f && c.h && y >= c.y - 4 && y <= c.y + c.h + 4 && (k.charAt(0) === 'L' ? c.x <= 170 : c.x + c.w >= 460)) return blysk(i); }
  }
  if (!GRA) $('lsk').innerHTML = ['L', 'R'].map(function (s) { var h = ''; for (var i = 0; i < 8; i++) { var y = 86 + Y0 + i * KR + 11, b = s === 'L' ? 'left' : 'right'; h += '<button aria-label="' + s + (i + 1) + '" data-lsk="' + s + i + '" style="top:' + y + 'px;' + b + ':20px"></button><i style="top:' + (y + 14) + 'px;' + b + ':71px"></i>'; } return h; }).join('');
  (GRA ? GRA.korzen : document).addEventListener('click', function (e) {
    var b = e.target.closest('button,g[data-map]'); if (!b) return; if (!GRA && b.blur) b.blur(); var d = { h: b.getAttribute('data-h'), lsk: b.getAttribute('data-lsk'), map: b.getAttribute('data-map'), n: b.getAttribute('data-n') };
    if (d.h) przyc(d.h); else if (d.lsk) lsk(d.lsk);
    else if (xfr) return; else if (d.map) { mapa.i = +d.map; mapa.pkt = true; mapa.dx = mapa.dy = 0; rys(); }
    else if (d.n) blysk(+d.n);
  });
  /* przesuwanie mapy myszka */
  var cia = null; function kor() { return GRA ? GRA.korzen : document; }
  kor().addEventListener('mousedown', function (e) { if (KA.o && KA.o.src && e.target.closest('#karobr')) cia = [e.clientX, e.clientY, KA.o.x, KA.o.y]; });
  kor().addEventListener('mousemove', function (e) { var i = $('karimg'); if (!cia || !i) return; if (e.buttons === 0) { cia = null; return; } KA.o.x = cia[2] + (e.clientX - cia[0]) / 1.215; KA.o.y = cia[3] + (e.clientY - cia[1]) / 1.215; i.setAttribute('style', kStyl()); });
  kor().addEventListener('mouseup', function () { cia = null; });
  /* Wpisywanie. Na ekranie nie ma klawiatury: znaki daje klawiatura obok FMC (w grze przez window.EFBW.klawisz) albo komputer.
     k: pojedynczy znak, CLR, BKSP, ENTER, NEXT. Zwraca true, gdy klawisz zostal uzyty. */
  /* ESC: pole wraca do tego, co bylo w nim przed pisaniem */
  var bylo = null;
  function cofnij() { if (bylo && bylo.id === fok && fok !== 'kalk') F[fok] = bylo.v; bylo = null; if (fok !== null) { fok = null; rys(); } }
  function klawisz(k) {
    if (!prad || xfr) return false; var str = st[st.length - 1][0];
    if (kom) { if (k !== 'ENTER') return false; nac(0); return true; }
    if (k === 'ENTER' && kur >= 0 && (fok === null || pola.indexOf(fok) < 0)) { nac(kur); return true; } /* w polu Enter zawsze konczy pisanie */
    if (str === 'kalk') { k = k === 'ENTER' ? '=' : k === ',' ? '.' : k; if (!/^([\d.+\-*\/=]|CLR|BKSP)$/.test(k)) return false; licz(k); rys(); return true; }
    if (fok === null || pola.indexOf(fok) < 0) return false; var v = F[fok] || '', n = pola.indexOf(fok); if (!bylo || bylo.id !== fok) bylo = { id: fok, v: v };
    if (k === 'ENTER' && GRA) { bylo = null; fok = null; }
    else if (k === 'ENTER' || k === 'NEXT') { bylo = null; if (pola.length < 2) { if (k === 'NEXT' || !GRA) return false; fok = null; } else fok = pola[(n + 1) % pola.length]; }
    else if (k === 'CLR') F[fok] = ''; else if (k === 'BKSP') F[fok] = v.slice(0, -1);
    else if (/^[A-Za-z0-9 .\-:\/,_]$/.test(k)) F[fok] = (v + k.toUpperCase()).slice(0, maks[fok]); else return false;
    if (k !== 'ENTER') { wynik = ''; P.r = null; } rys(); return true;
  }
  window.EFBW = { otworz: function (s, a) { xfr = false; kom = null; st = [['menu'], ['perfgra'], [s, a]]; wyzeruj(); rys(); }, zamknij: function () { st = [['menu']]; wyzeruj(); }, klawisz: klawisz, przycisk: przyc, lsk: lsk, rys: rys, pisze: function () { return fok !== null && pola.indexOf(fok) >= 0; }, cofnij: cofnij, puscPole: function () { bylo = null; if (fok !== null) { fok = null; rys(); } } };
  if (GRA) return koniec();
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Escape') return przyc('WST');
    if (klawisz({ Backspace: 'BKSP', Delete: 'CLR', Enter: 'ENTER', Tab: 'NEXT' }[e.key] || e.key)) e.preventDefault();
  });
  document.addEventListener('paste', function (e) { var t = (e.clipboardData.getData('text') || '').trim().slice(0, 40), i; for (i = 0; i < t.length; i++) klawisz(t.charAt(i)); });
  koniec();
  function koniec() {
  /* nowy plan albo jednostki z tabletu */
  var znak = GRA ? GRA.tablet('sync') : null;
  if (GRA) setInterval(function () { var z = GRA.tablet('sync'); if (z === znak) return; var nowy = String(z).split('|')[0] !== String(znak).split('|')[0], byl = S.plan; znak = z; czytaj(); if (nowy && S.plan !== byl) { F = {}; P.jest = false; P.r = null; P.n = 0; dok = null; mapa = { z: 1, i: 0, dx: 0, dy: 0 }; } rys(); }, 1000);
  setInterval(function () {
    var s = $('sto'), u = $('utc'); if (s) s.textContent = zegar(); if (u) u.textContent = utc();
    if (Z.od && Z.tryb === 'DOWN' && ile() >= Z.ile) { Z.od = 0; Z.s = 0; if (Z.alarm) { if (st[st.length - 1][0] === 'stop') kom = { t: 'COUNTDOWN COMPLETE' }; else Z.memo = true; } rys(); }
  }, 250);
  /* samolot na mapie na zywo: podmieniamy sama mape, a przyciski zostaja */
  var mpk = ''; if (GRA) setInterval(function () {
    var d = $('mapka'); if (!d || xfr || kom || !prad || st[st.length - 1][0] !== 'enr') { mpk = ''; return; } var q = sam(), k = punkty(), n; if (k.length < 2) k = []; if (!q && !k.length) return rys();
    n = q ? [Math.round(q.lat * 30000 / mapa.nm), Math.round(q.lon * 30000 / mapa.nm), Math.round(q.kurs)].join() : '-'; if (n === mpk) return; mpk = n; d.innerHTML = mapaSvg(k, q); $('mapoz').innerHTML = pozN(q);
  }, 2000);
  /* masy na zywo, bez przerysowania gdy nic sie nie zmienilo */
  var wag = ''; setInterval(function () { if (st[st.length - 1][0] !== 'pwb' || xfr) return; var m = wagiP(), n = m ? [m.gw, m.pal, m.cg * 100].map(Math.round).join() : ''; if (n !== wag) { wag = n; rys(); } }, 1000);
  if (GRA) return rys();
  function skala() { $('obud').style.transform = 'translate(-50%,-50%) scale(' + Math.min(innerWidth / 840, innerHeight / 1030) + ')'; }
  addEventListener('resize', skala); skala(); usterka('AIRPLANE DATA NOT RECEIVED'); rys();
  }
};
if (!window.EFBWGRA) EFBWSTART(null);
