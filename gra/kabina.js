/* Trymer statecznika i cisnienie kabiny w ukladach samej gry. Dziala na dolnym MFD (Index 3), bo tylko tam gra liczy sterowanie i hermetyzacje. Przelaczniki i komunikaty: gra/systemy.js.
   STAB CUTOUT: uklad sterowania w locie sam ciagle trymuje i zbiera poprawki na zapas; po powrocie na NORM statecznik skoczylby o cala zebrana wartosc. Dlatego w CUTOUT nie trymuje wcale i pamieta polozenie, w ktorym statecznik stoi.
   OUTFLOW VALVE: gra ma tylko automat. W MAN zawor stoi tam, gdzie go zostawiono, albo jedzie, dopoki trzyma sie OPEN/CLOSE. Ucieczka powietrza rosnie z otwarciem i roznica cisnien, packi dopychaja stala ilosc; drugi zawor w AUTO wyrownuje, ile moze.
   Liczby na oko, zrodla ich nie podaja: caly ruch zaworu 15 s; jeden zawor otwarty na osciez wypuszcza kabine w ok. minute; w przelocie automat trzyma razem ok. 10 procent. */
(function (g) {
  var C = 1 / 60, Q = 0.015, NAGLE = 4, MAXDP = 9.6, z = { 1: 0, 2: 0 }, man = { 1: false, 2: false }, poz = { 1: 1, 2: 1 }, pr = 0;
  function L(n) { try { return g.SimVar.GetSimVarValue('L:MOD787_' + n, 'number') || 0; } catch (e) { return 0; } }
  function U(n, w) { try { g.SimVar.SetSimVarValue('L:MOD787_' + n, 'number', w); } catch (e) {} }
  function kr(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function trym(f) {
    var o = f.updateTrimServo; f.updateTrimServo = function (dt) {
      if (L('STAB_CUT') < 0.5) return o.call(this, dt);
      this.controlSystem.stabTrimInput.set(g.SimVar.GetSimVarValue('ELEVATOR TRIM INDICATOR', 'number') * -16384);
    };
  }
  /* nowe cisnienie: p = przed krokiem, a = co chce automat, na = na zewnatrz, dt w sekundach */
  function krok(p, a, na, dt, packi) {
    var d = Math.max(0, p - na), dziura = L('DZIURA') > 0.5 ? NAGLE : 0, stale = dziura, wolne = 0, dop = packi ? Q : 0;
    [1, 2].forEach(function (i) {
      var m = L('OUTF_' + i) > 0.5; if (m && !man[i]) z[i] = d < 0.1 ? 1 : kr(Q / C / d / 2, 0.02, 1); man[i] = m;
      if (!m) { wolne++; return; } z[i] = kr(z[i] + ((L('OUTR_' + i + '_O') > 0.5 ? 1 : 0) - (L('OUTR_' + i + '_Z') > 0.5 ? 1 : 0)) * dt / 15, 0, 1); stale += z[i];
    });
    [1, 2].forEach(function (i) { poz[i] = man[i] ? z[i] : kr((d < 0.1 ? 1 : (packi ? Q : 0) / C / d) - (man[3 - i] ? z[3 - i] : 0), 0, 1) / (man[3 - i] || d < 0.1 ? 1 : 2); });
    if (!man[1] && !man[2] && !dziura) return a;
    /* dokladne rozwiazanie dp' = dop - C*S*dp, wiec dlugi krok niczego nie rozhusta */
    function po(S) { var k = C * S; return kr(k < 1e-6 ? d + dop * dt : dop / k + (d - dop / k) * Math.exp(-k * dt), 0, MAXDP) + na; }
    return wolne ? kr(a, Math.min(po(stale + wolne), po(stale)), po(stale)) : po(stale);
  }
  function kabina(s) {
    var o = s.updatePressurizationController; s.updatePressurizationController = function (na, dt, t) {
      var p = this.cabinPressure.get(), alt = this.previousCabinAltitude, stara = this.altitudeRate.get(); o.call(this, na, dt, t);
      try { var a = this.cabinPressure.get(), n = krok(p, a, na, dt / 1000, this.hasAirFromAirSystems());
        if (n !== a) { this.cabinPressure.set(n); this.cabinAltitude.set(this.pressureToAltitude(n)); this.psiDelta.set(n - na); this.previousCabinAltitude = this.cabinAltitude.get(); var v = (this.cabinAltitude.get() - alt) / dt * 60000; this.altitudeRate.set(stara + (v - stara) * Math.min(1, dt / 1500)); } } catch (e) {}
    };
    g.setInterval(function () { U('KAB_ALT', Math.round(s.cabinAltitude.get())); [1, 2].forEach(function (i) { U('OUTF_POZ_' + i, Math.round(poz[i] * 100) / 100); }); }, 500);
  }
  /* Tarcze zaworow FWD i AFT na EICAS: gra ma je zbudowane, ale zawsze ukryte. Pokazujemy je razem z cisnieniem kabiny, dopoki ktorys zawor stoi na MAN; 0 stopni = OP, -180 = CL (opis w kodzie gry). Zawor w AUTO rysujemy na bialo. */
  function tarcze() {
    var c = g.document.querySelector('.cabin-press-container'), w = c && c.querySelector('.cabin-press-valve-container'); if (!w) return;
    var m = [L('OUTF_1') > 0.5, L('OUTF_2') > 0.5], tak = m[0] || m[1]; [c, w].forEach(function (e) { if (tak) e.style.setProperty('display', 'flex', 'important'); else e.style.removeProperty('display'); }); if (!tak) return;
    [].forEach.call(w.querySelectorAll('.cabin-press-valve-template'), function (e, i) { if (i > 1) return; var k = m[i] ? '' : '#fff', n = e.querySelector('.cabin-press-valve-needle'); e.style.borderColor = k; [].forEach.call(e.children, function (q) { q.style.borderColor = k; }); n.style.transform = 'rotate3d(0,0,1,' + (-180 * (1 - L('OUTF_POZ_' + (i + 1)))).toFixed(0) + 'deg)'; });
  }
  /* TO REMAIN: gra ma w kodzie stale 165.6 i 52.2 (jedno na drugim) na EICAS oraz 27.8 MLW i 27 MIN na stronie FUEL. Wpisujemy prawdziwe (zrzut() w systemy.js); MLW tylko wtedy, gdy ilosc wybral automat, a czas tylko podczas zrzutu. */
  function wpisz(e, t) { if (e && e.textContent !== t) e.textContent = t; }
  function pokaz(e, tak) { var d = tak ? '' : 'none'; if (e && e.style.display !== d) e.style.display = d; }
  /* napis blizej liczby i na jej wysokosci (uzytkownik, 2026-12-29); z MLW pod spodem nizej juz nie ma miejsca */
  function przes(e, x, y) { var t = 'translate(' + x + 'px, ' + y + 'px)'; if (e && e.style.transform !== t) e.style.transform = t; }
  function zostanie() {
    var d = g.document, kg = L('JET_DO'); if (!kg) return;
    var fu = true, j = d.querySelector('.fuel-units-text, .total-fuel-unit-display'), w, m = L('JET_MLW') > 0.5, e;
    if (j) fu = /LB/i.test(j.textContent); w = (kg * (fu ? 2.2046226 : 1) / 1000).toFixed(1);
    e = d.querySelector('.fuel-value-to-remain-jettison'); if (e) { pokaz(d.querySelector('.fuel-to-remain-left'), false); pokaz(d.querySelector('.fuel-to-remain-jettison-value-decimal'), false); wpisz(e, w); pokaz(d.querySelector('.total-fuel-mlw'), m); przes(d.querySelector('.total-fuel-to-remain'), 24, m ? 2 : 9); przes(d.querySelector('.total-fuel-mlw'), 24, 0); }
    e = d.querySelector('.fuel-jettison-display-container'); if (!e) return; var r = e.querySelectorAll('.fuel-temp-display-row'), min = L('JET_MIN');
    [[r[0], w, m], [r[1], String(min), true]].forEach(function (q) { var v = q[0] && q[0].children[1], t = v && v.firstChild; if (!t) return; if (t.nodeType === 3 && t.nodeValue !== q[1]) t.nodeValue = q[1]; pokaz(v.querySelector('.jettison-info-text-unit'), q[2]); }); pokaz(r[1], min > 0);
  }
  g.KABINA787 = { zostanie: zostanie, krok: krok, zawory: z, trym: trym, kabina: kabina };
  if (g.document) g.setInterval(function () { try { tarcze(); } catch (e) {} try { zostanie(); } catch (e) {} }, 250);
  if (g.document) (function start() {
    var el = g.document.querySelector('wtb78x-mfd'), I = el && el.fsInstrument; if (!I || !I.fbw) { if (pr++ < 800) g.setTimeout(start, 250); return; }
    if (I.fbw.isPrimary && I.fbw.updateTrimServo) trym(I.fbw); if (I.b78PressurizationSystem) kabina(I.b78PressurizationSystem);
  })();
})(window);
