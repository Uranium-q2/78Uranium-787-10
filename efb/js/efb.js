/* KOR = element z ekranem; GRA = polaczenie z gra (gra/most.js) albo null w przegladarce */
(typeof window !== 'undefined' ? window : globalThis).EFB787 = function (KOR, GRA) {
  var O = OSIAGI, LB = O.LB, $ = function (i) { return KOR.querySelector('#' + i); }, KLUCZ = 'efb787', KL = GRA ? 'k787 ' : '', SAM = null;
  var CZYT = GRA ? GRA.czytaj : function (k) { return localStorage.getItem(k); }, PISZ = GRA ? GRA.zapisz : function (k, t) { localStorage.setItem(k, t); };
  function teraz() { return GRA ? GRA.zegar() : Date.now(); }
  var S = { id: '', jez: 'en', masa: 'kg', dl: 'm', noc: true, jas: 100, strona: 'dom', plan: null, lad: null,
    st: { pas: null, elew: null, kurs: null, wKier: null, wSila: null, oat: null, qnh: null, mokro: false, klapy: 15, masa: null, nazwa: '' },
    ld: { pas: null, elew: null, kurs: null, wKier: null, wSila: null, wPoryw: null, oat: null, qnh: null, mokro: false, klapy: 30, masa: null, nazwa: '' },
    chk: {}, gnd: {}, log: [], czasy: {}, nfil: { gdzie: '', pas: false }, wt: { kurs: 290, kier: 320, sila: 20 }, pp: { nm: 3000, wiatr: 20, alt: 200, dod: 1000, kol: 500 }, mapa: { z: 1, i: 0 }, przep: PRZEP.puste(), minut: { ile: 10, kon: 0 }, chk0: 0, lista: 0, miniete: {}, fob: null, stoper: { od: 0, suma: 0 }, zn: { fl: 380, cel: 3000, gs: 460 }, prz: 1000, notatki: '', ofpr: 17 };
  try { var z = JSON.parse(CZYT(KLUCZ)); if (z) for (var k in z) S[k] = z[k]; } catch (e) {}
  /* w grze tablet po kazdym wczytaniu lotu otwiera sie na pulpicie */
  if (GRA) { S.strona = 'dom'; S.plan = null; try { S.plan = JSON.parse(CZYT(KLUCZ + 'plan')); } catch (e) {} if (!S.plan) S.miniete = {}; }
  var zapPlan = S.plan;
  /* w grze plan ma osobny klucz (bez NOTAM-ow, sa dlugie), zapisywany tylko po zmianie */
  /* wbudowany EFB czyta plan stad: najpierw dane, na koncu znacznik zmiany */
  function wyslij() { if (!GRA) return; var ma = S.plan ? Date.now() : 0; try { PISZ(KLUCZ + 'notam', JSON.stringify(S.plan && S.plan.notam || [])); } catch (e) {} try { PISZ(KLUCZ + 'ofp', S.plan && S.plan.ofp || ''); } catch (e) {} try { PISZ(KLUCZ + 'sync', ma + '|' + S.masa); } catch (e) {} zapMasa = S.masa; }
  var zapMasa = S.masa;
  var kpZap = '';
  function zapisz() { if (GRA && S.strona === 'przep') { var kj = JSON.stringify(S.przep); if (kj !== kpZap) { kpZap = kj; try { PISZ(KLUCZ + 'przep', kj); } catch (e) {} } } try { PISZ(KLUCZ, JSON.stringify(S, GRA ? function (k, v) { return k === 'plan' ? undefined : v; } : null)); if (GRA && zapPlan !== S.plan) { zapPlan = S.plan; PISZ(KLUCZ + 'plan', JSON.stringify(S.plan, function (k, v) { return k === 'notam' || k === 'ofp' ? undefined : v; })); wyslij(); } else if (GRA && zapMasa !== S.masa) PISZ(KLUCZ + 'sync', (String(CZYT(KLUCZ + 'sync') || '0').split('|')[0]) + '|' + (zapMasa = S.masa)); } catch (e) {} }
  if (GRA && S.plan) { try { S.plan.notam = JSON.parse(CZYT(KLUCZ + 'notam')) || []; } catch (e) { S.plan.notam = []; } S.plan.ofp = CZYT(KLUCZ + 'ofp') || ''; if (!CZYT(KLUCZ + 'sync')) wyslij(); }
  if (S.gsxd === undefined) S.gsxd = true; if (S.gsxl === undefined) S.gsxl = 170;
  if (!S.awk) S.awk = { wys: 10000, pred: 130, min: 10, los: 0, kat: 'silniki' }; S.awk.typ = 'teraz'; S.awk.los = 0; if (!S.awk.szansa) S.awk.szansa = 10;
  if (!S.lad) S.lad = { oew: O.A.oew, pax: 0, paxKg: 100, przod: 0, tyl: 0, luz: 0, pal: 0, kol: 500, zuzycie: 0 };
  var stan = { laduje: false, blad: '' }, edycja = null;

  function L(pl, en) { return S.jez === 'pl' ? pl : en; }
  function esc(x) { return String(x === null || x === undefined ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function dwa(x) { return (x < 10 ? '0' : '') + x; }
  function hm(s) { s = Math.round(s / 60); return dwa(Math.floor(s / 60) % 24) + ':' + dwa(s % 60); }
  function tys(x) { return String(Math.round(x)).replace(/\B(?=(\d{3})+$)/g, '\u202f'); }
  function M(kg) { return tys(S.masa === 'kg' ? kg : kg * LB); }
  function D(ft) { return tys(S.dl === 'm' ? ft * 0.3048 : ft); }

  var STR = [
    ['lot', 'Lot', 'Flight', 'Wczytaj plan z SimBriefa. Reszta tabletu wypełni się sama.', 'Load your SimBrief plan. The other apps fill in from it.'],
    ['ofp', 'OFP', 'OFP', 'Pełny tekst planu z SimBriefa.', 'Full text of the SimBrief plan.'],
    ['pogoda', 'Pogoda', 'Weather', 'Pogoda na lotniskach z planu i wiatr względem pasa.', 'Weather at the planned airports and the wind on the runway.'],
    ['notam', 'NOTAM', 'NOTAMs', 'Ostrzeżenia dla pilotów: zamknięte pasy, drogi, prace.', 'Notices for your airports: closures, works and changes.'],
    ['ladunek', 'Załadunek', 'Loading', 'Ludzie, bagaż i paliwo. Pilnuje, żeby samolot nie był za ciężki.', 'People, cargo and fuel, checked against the weight limits.'],
    ['paliwo', 'Paliwo', 'Fuel', 'Ile mniej więcej zatankować, gdy nie masz planu z SimBriefa.', 'Roughly how much to load when you have no SimBrief plan.'],
    ['start', 'Start', 'Takeoff', 'Prędkości do startu i czy pas jest wystarczająco długi.', 'Takeoff speeds, and whether the runway is long enough.'],
    ['karty', 'Charty', 'Charts', 'Mapy lotnisk i procedur z gry, bez Navigrapha.', 'Airport and procedure charts from the sim, no Navigraph needed.'],
    ['mapa', 'Mapa', 'Map', 'Cała trasa z góry. Dotknij punktu, żeby zobaczyć szczegóły.', 'Your route from above. Tap a waypoint for details.'],
    ['trasa', 'Trasa', 'Route', 'Punkty po drodze. Dotknij punktu, gdy go miniesz.', 'Waypoints in order. Tap one when you pass it.'],
    ['zniz', 'Zniżanie', 'Descent', 'Kiedy zacząć schodzić i na jakiej wysokości być po drodze.', 'When to start down, and the height to be at on the way.'],
    ['ladowanie', 'Lądowanie', 'Landing', 'Prędkość podejścia i ile pasa potrzeba.', 'Approach speed and the runway you need.'],
    ['wiatr', 'Wiatr', 'Wind', 'Ile wiatru wieje z boku, a ile z przodu.', 'How much of the wind is across the runway.'],
    ['listy', 'Checklisty', 'Checklists', 'Co sprawdzić i kiedy. Dotknij pozycji, gdy ją zrobisz.', 'What to check and when. Tap an item when it is done.'],
    ['przep', 'Przepustnica', 'Throttle', 'Ustaw, gdzie na Twojej przepustnicy jest idle, pełny ciąg i rewers.', 'Set where idle, full thrust and reverse sit on your throttle.'],
    ['ziemia', 'Obsługa', 'Ground', 'Drzwi, luki, obsługa i wypychanie.', 'Doors, holds, services and pushback.'],
    ['awarie', 'Awarie', 'Failures', 'Zepsuj coś i przećwicz procedurę.', 'Break something and fly the procedure.'],
    ['druk', 'Drukarka', 'Printer', 'Kartki z drukarki w kokpicie.', 'Sheets from the flight deck printer.'],
    ['czas', 'Czas', 'Timer', 'Stoper i odliczanie.', 'Stopwatch and countdown.'],
    ['prz', 'Przelicznik', 'Converter', 'Zamienia jednostki: kg, lb, metry, stopy i inne.', 'Converts weights, lengths, pressure and more.'],
    ['nota', 'Notatki', 'Notes', 'Miejsce na ATIS, zgodę na lot i squawk.', 'Space for ATIS, clearance and squawk.'],
    ['dzien', 'Dziennik', 'Logbook', 'Zapisuje Twoje loty i godziny.', 'Records your flights and hours.'],
    ['ust', 'Ustawienia', 'Settings', 'Język, jednostki i jasność ekranu.', 'Language, units and screen brightness.']];

  function wez(s) { return s.split('.').reduce(function (o, k) { return o ? o[k] : null; }, S); }
  function ustaw(s, v) { var p = s.split('.'), o = S; while (p.length > 1) o = o[p.shift()]; o[p[0]] = v; if (/^st\./.test(s)) stan.osg = null; if (/^lad\./.test(s)) stan.wagi = stan.zal = null; }

  /* pola: r = rodzaj (masa/dl/liczba/tekst) */
  var POLA = {};
  function pole(s, nazwa, jedn, r, min, max) {
    POLA[s] = { nazwa: nazwa, jedn: jedn, r: r || 'liczba', min: min, max: max };
    var v = wez(s), pusty = v === null || v === undefined || v === '';
    var w = pusty ? '– – –' : r === 'masa' ? M(v) : r === 'dl' ? D(v) : v;
    return '<button class="pole' + (pusty && s !== 'fob' ? ' pusty' : '') + (r === 'tekst' ? ' dluga' : '') + '" data-edit="' + s + '"><span class="ety">' + nazwa + '</span><span class="wart">' + esc(w) + (jednostka(s) ? '<i>' + jednostka(s) + '</i>' : '') + '</span></button>';
  }
  function jednostka(s) { var p = POLA[s]; return p.r === 'masa' ? S.masa : p.r === 'dl' ? S.dl : p.jedn || ''; }
  function wybor(s, nazwa, opcje) {
    var v = wez(s);
    return '<div class="wybor"><span class="ety">' + nazwa + '</span><div>' + opcje.map(function (o, i) {
      return '<button data-wyb="' + s + '" data-i="' + esc(JSON.stringify(o[0])) + '" class="' + (v === o[0] ? 'on' : '') + '">' + o[1] + '</button>';
    }).join('') + '</div></div>';
  }
  function wiersz(a, b, kl) { return '<div class="wiersz ' + (kl || '') + '"><span>' + a + '</span><b>' + b + '</b></div>'; }
  function uwaga(kl, t) { return '<p class="uwaga ' + kl + '">' + t + '</p>'; }

  function masy() {
    var l = S.lad; if (!l) return null;
    var ladunek = l.pax * l.paxKg + l.przod + l.tyl + l.luz, zfw = l.oew + ladunek, tow = zfw + l.pal - l.kol;
    return { zfw: zfw, tow: tow, ldw: tow - l.zuzycie, ladunek: ladunek };
  }
  function przelicz() { var m = masy(); if (m) { S.st.masa = Math.round(m.tow); S.ld.masa = Math.round(m.ldw); } }
  function rozlozCargo(c) {
    var luz = Math.min(c * 0.08, 1200), r = c - luz;
    return { przod: Math.round(r * 0.55), tyl: Math.round(r * 0.45), luz: Math.round(luz) };
  }
  function pogodaDo(o, a, tlrk, p) {
    var m = O.metar(a.metar), kurs = parseInt(a.pas, 10);
    o.nazwa = a.icao + (a.pas ? ' ' + a.pas : ''); o.elew = a.elew; o.kurs = isNaN(kurs) ? null : kurs * 10; o.pas = p.tlr[tlrk + a.pas] || null;
    ['wKier', 'wSila', 'oat', 'qnh'].forEach(function (k) { o[k] = m[k] === undefined ? null : m[k]; });
    if ('wPoryw' in o) o.wPoryw = m.wPoryw || 0;
    o.mokro = !!m.mokro; o.snieg = !!m.snieg;
  }
  function przyjmij(p) {
    stan.fmc = stan.wagi = stan.zal = stan.osg = null; S.plan = p; S.miniete = {}; S.fob = null; S.chk = {}; S.gnd = {}; S.czasy = {}; S.lista = 0; S.mapa = { z: 1, i: 0 }; S.nfil = { gdzie: p.z.icao, pas: false };
    S.zn.fl = p.pkt.reduce(function (a, q) { return Math.max(a, q.ft); }, 0) / 100 || p.fl; S.zn.cel = Math.round((p.d.elew + 3000) / 100) * 100; S.pp.nm = p.dyst; S.pp.wiatr = -p.wiatr;
    var c = rozlozCargo(p.cargo);
    S.lad = { oew: p.oew || O.A.oew, pax: p.pax, paxKg: p.paxKg || 80, przod: c.przod, tyl: c.tyl, luz: c.luz, pal: p.pal.blok, kol: p.pal.kol, zuzycie: p.pal.trasa };
    pogodaDo(S.st, p.z, 'takeoff', p); pogodaDo(S.ld, p.d, 'landing', p); przelicz();
    if (S.st.kurs !== null && S.st.wSila !== null) S.wt = { kurs: S.st.kurs, kier: S.st.wKier, sila: S.st.wSila };
  }
  function wczytaj() {
    if (!S.id || stan.laduje) return;
    stan.laduje = true; stan.blad = ''; rysuj();
    SIMBRIEF.pobierz(S.id).then(przyjmij).catch(function (e) {
      stan.blad = e.simbrief ? L('SimBrief nie znalazł planu dla „' + esc(S.id) + '”. Sprawdź numer i czy masz wygenerowany lot.', 'SimBrief has no plan for “' + esc(S.id) + '”. Check the ID and that you have generated a flight.')
        : L('Brak połączenia z SimBriefem. Sprawdź internet i spróbuj jeszcze raz.', 'Could not reach SimBrief. Check your connection and try again.');
    }).then(function () { stan.laduje = false; zapisz(); rysuj(); });
  }

  /* trasa do FMC: wchodzi jako MOD, wlacza ja pilot (ACTIVATE, EXEC) */
  function doFmc() {
    if (!S.plan || S.plan.probny || stan.fmc === 'trwa') return;
    var pl = S.plan; stan.fmc = 'trwa'; rysuj();
    FMC787.wyslij(pl).then(function (r) { stan.fmc = { ok: true, u: r.uwagi }; }, function (e) { stan.fmc = { ok: false, k: e && e.message }; }).then(function () { if (S.plan !== pl) stan.fmc = null; rysuj(); });
  }
  function fmcWynik() {
    var f = stan.fmc; if (!f || f === 'trwa') return '';
    if (!f.ok) return uwaga('zle', L('Gra nie odpowiedziała. Spróbuj jeszcze raz.', 'The sim did not respond. Try again.'));
    return uwaga('info', L('Trasa jest w FMC. STAR i podejście wybierz w DEP ARR. Sprawdź RTE i LEGS, potem naciśnij ACTIVATE i EXEC.', 'Route sent to the FMC. Select the STAR and approach on DEP ARR. Check RTE and LEGS, then press ACTIVATE and EXEC.')) + fmcRoznice(f.u || []);
  }
  /* SimBrief bez Navigrapha planuje na starszym cyklu, wiec roznice sa normalne: trasa idzie zawsze, a tu jest tylko krotka informacja */
  function fmcRoznice(u) {
    if (!u.length) return '';
    return '<p class="opis">' + L('Plan ma starszy cykl nawigacyjny niż gra, dopasowane: ', 'The plan uses an older nav cycle than the sim, adjusted: ') + u.map(function (x) {
      var a = esc(x[1]);
      return x[0] === 'nowa' ? a + ' > ' + esc(x[2]) : x[0] === 'sid' ? L('brak ' + a + ', wybierz SID w DEP ARR', a + ' not found, select a SID on DEP ARR') : x[0] === 'droga' ? L(a + ' punkt po punkcie', a + ' entered fix by fix') : L(a + ' jako pozycja', a + ' as a position');
    }).join(', ') + '.</p>';
  }

  /* zaladunek samolotu, wagi i osiagi startowe do FMC */
  function samStoi() { var z = GRA && naZiemi(); return !!(z && z.stoi); }
  function silniki() { return [1, 2].some(function (i) { return GRA.v('GENERAL ENG COMBUSTION:' + i, 'bool') > 0; }); }
  function doLadunek() {
    var m = masy(); if (!samStoi()) return; var r = LAD787.wGrze(GRA, S.lad, m.zfw); if (!r) { stan.zal = { zle: 1 }; return; }
    LAD787.wykonaj(GRA, r); stan.zal = { trwa: 1 }; setTimeout(function () { SAM = GRA.dane(); stan.zal = { cg: GRA.v('CG PERCENT', 'percent'), zle: !SAM || Math.abs(SAM.masa - r.m) > 1500 }; rysuj(); }, 2500);
  }
  function doWagi() {
    if (stan.wagi === 'trwa') return; var m = masy(), p = S.plan, d = { zfw: m.zfw * LB }, z = GRA.v('TOTAL WEIGHT', 'kilograms') - GRA.v('FUEL TOTAL QUANTITY WEIGHT', 'kilograms');
    if (p && !p.probny) { d.rez = (p.pal.rez + p.pal.zapas) * LB; var ci = parseInt(p.ci, 10); if (ci > 0 && ci < 10000) d.ci = ci; if (p.fl) d.alt = p.fl * 100; var lt = String(p.lot || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10); if (lt) d.lot = lt; }
    var zgodne = Math.abs(z - m.zfw) < 2000; if (zgodne) d.cg = Math.floor(GRA.v('CG PERCENT', 'percent'));
    stan.wagi = 'trwa'; rysuj(); FMC787.wagi(d).then(function () { stan.wagi = { ok: 1, plan: !!d.rez, zgodne: zgodne }; }, function () { stan.wagi = { ok: 0 }; }).then(rysuj);
  }
  function doStart() {
    var o = S.st, r = wynikStart(); if (!r || !r.v || stan.osg === 'trwa') return;
    stan.osg = 'trwa'; rysuj(); FMC787.start({ v1: r.v.v1, vr: r.v.vr, v2: r.v.v2, togw: Math.round(o.masa * LB), flapSetting: String(o.klapy), thrustRating: 'TO', assumedTemperature: r.tz || 0 }).then(function () { stan.osg = 'ok'; }, function () { stan.osg = 'zle'; }).then(rysuj);
  }
  function nieOdp() { return uwaga('zle', L('FMC nie odpowiedział. Włącz zasilanie samolotu i spróbuj jeszcze raz.', 'The FMC did not respond. Power up the aircraft and try again.')); }
  function ladPanel() {
    if (!GRA) return ''; var st = samStoi(), a = stan.zal, b = stan.wagi, p = S.plan;
    return '<section><h2>' + L('Samolot i FMC', 'Aircraft and FMC') + '</h2><div class="import"><button class="gl" data-akcja="zaladuj"' + (!st || (a && a.trwa) ? ' disabled' : '') + '>' + (a && a.trwa ? L('Ładuję…', 'Loading…') : L('Załaduj samolot', 'Load aircraft')) + '</button><button class="gl" data-akcja="wagi"' + (!st || b === 'trwa' ? ' disabled' : '') + '>' + (b === 'trwa' ? L('Wysyłam…', 'Sending…') : L('Wyślij wagi do FMC', 'Send weights to FMC')) + '</button></div>' +
      (!st ? '<p class="opis">' + L('Tylko na postoju.', 'Only when parked.') + '</p>' : '') +
      (!a || a.trwa ? '' : a.zle ? uwaga('zle', L('Masa samolotu się nie zgadza. Sprawdź paliwo i ładunek.', 'The aircraft weight does not match. Check fuel and payload.')) : uwaga('info', L('Załadowany. Środek ciężkości ', 'Loaded. Centre of gravity ') + a.cg.toFixed(1) + '%.')) +
      (!b || b === 'trwa' ? '' : !b.ok ? nieOdp() : uwaga('info', (b.plan ? L('W FMC są: ZFW, rezerwa, cost index, wysokość i numer lotu.', 'Sent to the FMC: ZFW, reserves, cost index, cruise altitude and flight number.') : L('W FMC jest ZFW. Reszta wymaga planu z SimBriefa.', 'ZFW sent to the FMC. The rest needs a SimBrief plan.')) + ' ' + L('Sprawdź PERF INIT.', 'Check PERF INIT.')) + (b.zgodne ? '' : uwaga('ost', L('Samolot waży inaczej niż tu. Najpierw go załaduj, potem wyślij wagi jeszcze raz.', 'The aircraft weighs something else. Load it first, then send the weights again.')))) + '</section>';
  }

  /* FUEL TO REMAIN: to samo, co pokretlo obok przyciskow zrzutu; tu widac liczbe */
  function zrzPanel() {
    var d = GRA && GRA.druk && GRA.druk(); if (!d || !d.zrzutDo) return ''; var z = d.zrzutDo();
    return '<section><h2>' + L('Zrzut paliwa', 'Fuel jettison') + '</h2><div class="usluga"><span>' + L('Zostaje w zbiornikach', 'Fuel to remain') + '</span><i>' + (z ? M(z) + ' ' + S.masa : 'AUTO') + '</i>' + [-5000, -1000, 1000, 5000].map(function (k) { return '<button data-zrz="' + k + '">' + (k > 0 ? '+' : '−') + Math.abs(k) / 1000 + ' t</button>'; }).join(' ') + '</div><p class="opis">' + L('AUTO zrzuca do masy do lądowania. Zadziała dopiero po włączeniu ARM i dysz w kokpicie.', 'AUTO stops at the maximum landing weight. Works once ARM and the nozzles are on in the cockpit.') + '</p></section>';
  }

  var W = {};
  function brak() { return '<div class="brak"><p>' + L('Nie ma jeszcze planu lotu.', 'No flight plan loaded yet.') + '</p><button class="gl" data-idz="lot">' + L('Wczytaj z SimBriefa', 'Load from SimBrief') + '</button></div>'; }

  W.lot = function () {
    /* numeru SimBrief tu nie ma, jest tylko w Ustawieniach */
    var p = S.plan, fmc = GRA && p && !p.probny, wyb = function (g) { return g ? ' class="gl"' : ''; }, h = '<div class="import">' +
      (fmc ? '<button class="gl" data-akcja="fmc"' + (stan.fmc === 'trwa' ? ' disabled' : '') + '>' + (stan.fmc === 'trwa' ? L('Wysyłam…', 'Sending…') : stan.fmc && stan.fmc.ok ? L('Wyślij trasę ponownie', 'Send route again') : L('Wyślij trasę do FMC', 'Send route to FMC')) + '</button>' : '') +
      (S.id ? '<button' + wyb(!fmc) + ' data-akcja="wczytaj"' + (stan.laduje ? ' disabled' : '') + '>' + (stan.laduje ? L('Wczytuję…', 'Loading…') : p && !p.probny ? L('Wczytaj ponownie z SimBriefa', 'Reload from SimBrief') : L('Wczytaj z SimBriefa', 'Load from SimBrief')) + '</button>' : '<button' + wyb(!fmc) + ' data-idz="ust">' + L('Ustaw numer SimBrief', 'Set SimBrief ID') + '</button>') +
      (p ? '<button class="kon" data-akcja="bezplanu">' + L('Usuń plan', 'Remove plan') + '</button>' : '<button class="kon" data-akcja="probny">' + L('Pokaż lot próbny', 'Show a sample flight') + '</button>') + '</div>' + (fmc ? fmcWynik() : '');
    if (stan.blad) h += uwaga('zle', stan.blad);
    if (!p) return h + '<p class="opis">' + (S.id ? L('Zrób plan na simbrief.com dla samolotu B78X, a potem wczytaj go tutaj. Wbudowany EFB dostanie go sam.', 'Generate a flight for the B78X on simbrief.com, then load it here. The built-in EFB receives it automatically.') : L('Numer wpisujesz raz, w Ustawieniach. Tablet go zapamięta.', 'You enter the ID once, in Settings. The tablet remembers it.')) + '</p>';
    if (p.probny) h += uwaga('info', L('To wymyślony lot próbny, nie prawdziwy plan.', 'This is a made-up sample flight, not a real plan.'));
    else if (p.typ && p.typ !== 'B78X') h += uwaga('ost', L('Plan jest dla ' + esc(p.typ) + ', a nie dla 787-10 (B78X). Masy i paliwo mogą się nie zgadzać.', 'This plan is for a ' + esc(p.typ) + ', not a 787-10 (B78X). Weights and fuel may be wrong.'));
    function lot(a, cz, op, kl) { return '<div class="port' + (kl || '') + '"><span class="ety">' + op + '</span><strong>' + esc(a.icao) + '</strong><em>' + esc(a.nazwa) + '</em><span>' + L('pas ', 'rwy ') + esc(a.pas || '–') + '  ·  ' + hm(cz) + 'z</span></div>'; }
    h += '<div class="odcinek">' + lot(p.z, p.odlot, L('Odlot', 'Departure')) + '<div class="linia"><b>' + esc(p.znak || p.lot) + (p.rej ? ' · ' + esc(p.rej) : '') + '</b><hr><span>' + tys(p.dyst) + ' nm · ' + hm(p.wPow) + ' h</span></div>' + lot(p.d, p.przylot, L('Przylot', 'Arrival'), ' cel') + '</div>';
    h += '<div class="skrot">' + [[L('Zapasowe', 'Alternate'), p.a ? esc(p.a.icao) : L('brak', 'none')], [L('Wysokość', 'Cruise'), 'FL' + p.fl], ['Cost index', esc(p.ci || '–')], [L('Wiatr średni', 'Average wind'), Math.abs(p.wiatr) + ' kt ' + (p.wiatr < 0 ? L('czoł.', 'head') : L('tylny', 'tail'))], [L('Pasażerowie', 'Passengers'), p.pax], [L('Zatankuj', 'Block fuel'), M(p.pal.blok) + ' ' + S.masa]].map(function (x) { return '<div><span class="ety">' + x[0] + '</span><b>' + x[1] + '</b></div>'; }).join('') + '</div>';
    h += '<section><h2>' + L('Trasa', 'Route') + '</h2><p class="mono">' + esc([p.z.icao + '/' + p.z.pas, p.trasa, p.d.icao + '/' + p.d.pas].join(' ')) + '</p>' + (p.stopnie ? '<p class="opis">' + L('Zmiany wysokości: ', 'Step climbs: ') + esc(p.stopnie) + '</p>' : '') + '</section>';
    var f = p.pal;
    h += '<div class="kol"><section><h2>' + L('Paliwo', 'Fuel') + ' <i>' + S.masa + '</i></h2>' + wiersz(L('Na trasę', 'Trip'), M(f.trasa)) + wiersz(L('Na nieprzewidziane', 'Contingency'), M(f.nieprz)) + wiersz(L('Do zapasowego ', 'Alternate ') + esc(p.a ? p.a.icao : ''), M(f.zapas)) + wiersz(L('Rezerwa końcowa', 'Final reserve'), M(f.rez)) + (f.dod ? wiersz(L('Dodatkowe', 'Extra'), M(f.dod)) : '') + wiersz(L('Na kołowanie', 'Taxi'), M(f.kol)) + wiersz(L('Zatankuj', 'Block fuel'), M(f.blok), 'suma') + '</section>' +
      '<section><h2>' + L('Masy', 'Weights') + ' <i>' + S.masa + '</i></h2>' + pasek(L('Bez paliwa (ZFW)', 'Zero fuel (ZFW)'), p.zfw, O.A.mzfw) + pasek(L('Przy starcie (TOW)', 'Takeoff (TOW)'), p.tow, O.A.mtow) + pasek(L('Przy lądowaniu (LDW)', 'Landing (LDW)'), p.ldw, O.A.mlw) + (p.cargo ? wiersz(L('Bagaż i cargo', 'Baggage and cargo'), M(p.cargo)) : '') + '</section></div>';
    return h;
  };

  function DR() { return GRA && GRA.druk ? GRA.druk() : null; }
  function drukuj(co) { var q = DR(); return q ? '<button data-druk="' + co + '"' + (q.stan().wl ? '' : ' disabled') + '>' + L('Drukuj', 'Print') + '</button>' : ''; }
  function drukCo(co) {
    var q = DR(), p = S.plan; if (!q) return;
    if (co === 'ofp' && p) q.drukuj('OFP ' + (p.znak || p.lot), p.ofp);
    else if (co === 'pogoda' && p) q.drukuj('WEATHER', 'WEATHER ' + (p.znak || p.lot) + '\n\n' + [p.z, p.d, p.a].filter(Boolean).map(function (a) { return a.icao + ' ' + (a.nazwa || '') + '\n' + (a.metar || 'NO METAR') + (a.taf ? '\n' + a.taf.replace(/ (FM\d{6}|BECMG|TEMPO|PROB\d\d)/g, '\n  $1') : ''); }).join('\n\n'));
    else if (co === 'test') q.test(); else if (co === 'stop') q.anuluj(); else if (co === 'oderwij') q.oderwij();
    if (co === 'ofp' || co === 'pogoda') { S.strona = 'druk'; stan.kartka = 0; }
  }
  W.druk = function () {
    var q = DR(); if (!q) return '<div class="brak"><p>' + L('Drukarka działa tylko w grze.', 'The printer only works in the sim.') + '</p></div>';
    var s = q.stan(), k = q.kartki, i = Math.min(stan.kartka || 0, k.length - 1), st = !s.wl ? L('Wyłączona. Włącz ją przyciskiem PWR przy drukarce.', 'Off. Switch it on with PWR on the printer.') : s.trwa || s.czeka ? L('Drukuje. Zostało kartek: ', 'Printing. Sheets left: ') + (s.czeka + (s.trwa ? 1 : 0)) : L('Gotowa', 'Ready');
    return '<div class="ofpg"><b>' + st + '</b><div>' + (s.trwa || s.czeka ? '<button data-druk="stop">' + L('Anuluj', 'Cancel') + '</button>' : (s.papier ? '<button data-druk="oderwij">' + L('Oderwij', 'Tear off') + '</button>' : '') + '<button data-druk="test"' + (s.wl ? '' : ' disabled') + '>' + L('Strona testowa', 'Test page') + '</button>') + '</div></div>' +
      (k.length ? '<div class="ofpg"><span>' + esc(k[i].t) + '</span><div><button data-kartka="' + (i + 1) + '"' + (i + 1 < k.length ? '' : ' disabled') + '>' + L('Starsza', 'Older') + '</button><button data-kartka="' + (i - 1) + '"' + (i > 0 ? '' : ' disabled') + '>' + L('Nowsza', 'Newer') + '</button></div></div><div id="ofpt" style="font-size:17px">' + esc(k[i].w.join('\n')) + '</div>' : '<p class="opis">' + L('Nic jeszcze nie wydrukowano. Przycisk Drukuj jest w OFP i Pogodzie.', 'Nothing printed yet. Use Print in OFP or Weather.') + '</p>');
  };
  var drSt = ''; setInterval(function () { if (S.strona !== 'druk' || edycja) return; var q = DR(); if (!q) return; var x = JSON.stringify([q.stan().wl, q.stan().trwa, q.stan().czeka, q.stan().papier > 0]); if (x !== drSt) { drSt = x; rysuj(); } }, 500);
  W.ofp = function () {
    var p = S.plan; if (!p) return brak();
    if (!p.ofp) return '<div class="brak"><p>' + L('Ten plan nie ma tekstu OFP. Wczytaj go ponownie z SimBriefa.', 'This plan has no OFP text. Reload it from SimBrief.') + '</p><button class="gl" data-idz="lot">' + L('Lot', 'Flight') + '</button></div>';
    return '<div class="ofpg"><b>' + esc(p.znak || p.lot) + ' ' + esc(p.z.icao) + ' – ' + esc(p.d.icao) + '</b>' + wybor('ofpr', '', [[14, 'A−'], [17, 'A'], [20, 'A+']]) + '<div><button data-ofp="-1">' + L('Do góry', 'Page up') + '</button><button data-ofp="1">' + L('W dół', 'Page down') + '</button>' + drukuj('ofp') + '</div></div><div id="ofpt" style="font-size:' + S.ofpr + 'px">' + esc(p.ofp) + '</div>';
  };
  /* zjawiska z METAR-u slowami; czego nie znamy, zostaje kodem */
  var ZJ = { RA: ['deszcz', 'rain'], DZ: ['mżawka', 'drizzle', 1], SN: ['śnieg', 'snow'], SG: ['śnieg ziarnisty', 'snow grains'], PL: ['deszcz lodowy', 'ice pellets'], GR: ['grad', 'hail'], GS: ['krupa', 'small hail', 1], FG: ['mgła', 'fog', 1], BR: ['zamglenie', 'mist', 2], HZ: ['zmętnienie', 'haze', 2], TS: ['burza', 'thunderstorm', 1], TSRA: ['burza z deszczem', 'thunderstorm, rain', 1], SHRA: ['przelotny deszcz', 'rain showers'], SHSN: ['przelotny śnieg', 'snow showers'], FZRA: ['marznący deszcz', 'freezing rain'], FZDZ: ['marznąca mżawka', 'freezing drizzle', 1], FZFG: ['marznąca mgła', 'freezing fog', 1], RASN: ['deszcz ze śniegiem', 'rain and snow'], SNRA: ['deszcz ze śniegiem', 'rain and snow'], BLSN: ['zamieć', 'blowing snow', 1], BCFG: ['płaty mgły', 'fog patches', 3], MIFG: ['cienka mgła', 'shallow fog', 1] };
  function zjaw(k) {
    var s = k.charAt(0) === '+' || k.charAt(0) === '-' ? k.charAt(0) : '', q = k.slice(s.length), w = q.slice(0, 2) === 'VC', z = ZJ[w ? q.slice(2) : q]; if (!z) return k;
    return (s ? s === '+' ? L(['silny ', 'silna ', 'silne ', 'silne '][z[2] || 0], 'heavy ') : L(['słaby ', 'słaba ', 'słabe ', 'słabe '][z[2] || 0], 'light ') : '') + L(z[0], z[1]) + (w ? L(' w pobliżu', ' nearby') : '');
  }
  function pk(ety, b, pod, zle) { return '<div><span class="ety">' + ety + '</span><b' + (zle ? ' class="cost"' : '') + '>' + b + '</b><small>' + (pod || '&nbsp;') + '</small></div>'; }
  function hpa(q) { return pk('QNH', Math.round(q) + ' hPa', (q / 33.8639).toFixed(2) + ' inHg'); }
  W.pogoda = function () {
    var p = S.plan, tu = ''; if (SAM && SAM.wSila !== null && SAM.oat !== null) tu = '<section class="met"><h2>' + L('Przy samolocie teraz', 'At the aircraft now') + '</h2><div class="pasek6">' + pk(L('Wiatr', 'Wind'), ('00' + SAM.wKier).slice(-3) + '° / ' + Math.round(SAM.wSila) + ' kt') + pk(L('Temperatura', 'Temperature'), Math.round(SAM.oat) + ' °C') + (SAM.qnh ? hpa(SAM.qnh) : '') + '</div></section>';
    if (!p) return tu + brak();
    var lot = [[p.z, L('Odlot', 'Departure')], [p.d, L('Przylot', 'Arrival')], [p.a, L('Zapasowe', 'Alternate')]].filter(function (x) { return x[0]; });
    return lot.map(function (x) {
      var a = x[0], m = O.metar(a.metar), kurs = parseInt(a.pas, 10) * 10, w = m.wSila !== undefined && !isNaN(kurs) && !m.wZmienny ? O.wiatr(kurs, m.wKier, m.wSila) : null, c = m.pulap || m.chm[0], s = '';
      if (m.wSila !== undefined) s += pk(L('Wiatr', 'Wind'), m.wSila ? (m.wZmienny ? 'VRB' : ('00' + m.wKier).slice(-3) + '°') + ' / ' + m.wSila + ' kt' : L('cisza', 'calm'), m.wPoryw ? L('porywy ', 'gusts ') + m.wPoryw + ' kt' : '');
      if (w) s += pk(L('Na pasie ', 'Runway ') + esc(a.pas), Math.abs(Math.round(w.czolo)) + ' kt ' + (w.czolo >= 0 ? L('czoł.', 'head') : L('tylny', 'tail')), L('boczny ', 'cross ') + Math.abs(Math.round(w.bok)) + ' kt', w.czolo < -10 || Math.abs(w.bok) > 25);
      if (m.wid) s += pk(L('Widzialność', 'Visibility'), esc(m.wid.replace('<', L('poniżej', 'below'))));
      if (a.metar) s += pk(m.pulap ? L('Pułap', 'Ceiling') : L('Chmury', 'Clouds'), c ? tys(c.ft) + ' ft' : m.cavok ? 'CAVOK' : L('brak', 'none'), c ? c.co + (c.typ ? ' ' + c.typ : '') : '');
      if (m.oat !== undefined) s += pk(L('Temperatura', 'Temperature'), m.oat + ' °C', m.rosa === undefined ? '' : L('punkt rosy ', 'dew point ') + m.rosa + ' °C');
      if (m.qnh) s += hpa(m.qnh);
      return '<section class="met"><div class="metg"><strong>' + esc(a.icao) + '</strong><span>' + x[1] + (a.nazwa ? ', ' + esc(a.nazwa) : '') + '</span><em>' + esc(m.zj.map(zjaw).join(', ')) + '</em><time>' + (m.czas ? m.czas + 'z' : '') + '</time></div>' + (a.metar ? '<div class="pasek6">' + s + '</div>' : '<p class="opis">' + L('Brak METAR-u w planie.', 'No METAR in the plan.') + '</p>') + '</section>';
    }).join('') + tu + '<section class="pelne"><h2>' + L('Pełne depesze', 'Full reports') + '</h2>' + lot.map(function (x) {
      var a = x[0]; return a.metar || a.taf ? '<div>' + (a.metar ? '<p class="mono">METAR ' + esc(a.metar) + '</p>' : '') + (a.taf ? '<p class="mono taf">' + (/^\s*TAF/.test(a.taf) ? '' : 'TAF ') + esc(a.taf).replace(/ (FM\d{6}|BECMG|TEMPO|PROB\d\d(?: TEMPO)?)/g, '<br>&nbsp;&nbsp;$1') + '</p>' : '') + '</div>' : '';
    }).join('') + '</section><div class="metd"><p class="opis">' + L('Pogoda jest z chwili wczytania planu.', 'Weather is from when the plan was loaded.') + '</p>' + (S.id && !p.probny ? '<button data-akcja="wczytaj"' + (stan.laduje ? ' disabled' : '') + '>' + (stan.laduje ? L('Wczytuję…', 'Loading…') : L('Odśwież z SimBriefa', 'Refresh from SimBrief')) + '</button>' : '') + drukuj('pogoda') + '</div>';
  };

  function pasek(nazwa, v, max) {
    var pr = Math.min(100, v / max * 100);
    return '<div class="masa' + (v > max ? ' zle' : '') + '"><div><span>' + nazwa + '</span><b>' + M(v) + '</b></div><div class="tor"><u style="width:' + pr + '%"></u></div><i>' + (v > max ? L('za dużo o ', 'over by ') + M(v - max) : L('zapas ', 'spare ') + M(max - v)) + '</i></div>';
  }
  /* rzut z gory: polozenie lukow i drzwi wg Boeing D6-58333, 2.6.3 i 2.7.1; 10 px = 1 m */
  function samolot(l) {
    var s = '<svg viewBox="-6 -62 700 200" class="rzut"><path class="skrzydlo" d="M244 9 L330 -62 L402 -62 L368 9Z M244 67 L330 138 L402 138 L368 67Z M604 27 L664 -14 L683 -14 L664 32Z M604 49 L664 90 L683 90 L664 44Z"/><path class="skrzydlo" d="M238 -44h46l8 5v18l-8 5h-46z M238 92h46l8 5v18l-8 5h-46z"/><path class="kadlub" d="M0 38 C8 20 30 9.200 66 9.200 L520 9.200 C590 12 650 30 674 38 C650 46 590 64 520 66.800 L66 66.800 C30 66.800 8 56 0 38Z"/><path class="szyby" d="M17 38 L20 27 L33 20 M17 38 L20 49 L33 56 M590 38H672"/>';
    function kont(x0, ile, kg, luka) {
      var par = ile / 2, pelne = Math.min(ile, Math.ceil(kg / 1000)), o = '';
      for (var i = 0; i < ile; i++) { var k = Math.floor(i / 2), x = x0 + k * 15.300 + (k >= luka ? 16 : 0); o += '<rect class="' + (i < pelne ? 'pelny' : 'pusty') + '" x="' + x + '" y="' + (i % 2 ? 38.800 : 18) + '" width="14" height="19"/>'; }
      return o;
    }
    s += kont(74, 22, l.przod, 2) + kont(378, 18, l.tyl, 5);
    s += '<path class="' + (l.luz > 0 ? 'pelny' : 'pusty') + '" d="M534 18 L554 22 L554 54 L534 58Z"/>';
    [[63, 1], [214.100, 1], [384.800, 1], [551.400, 1]].forEach(function (d) { s += '<path class="drzwi" d="M' + (d[0] - 5) + ' 8.500h10M' + (d[0] - 5) + ' 67.500h10"/>'; });
    s += '<path class="luk" d="M97 5h26M450 5h26M526 71h13"/>';
    return s + '<text x="158" y="86">' + L('przód', 'forward') + '</text><text x="452" y="86">' + L('tył', 'aft') + '</text><text x="548" y="86">' + L('luzem', 'bulk') + '</text></svg>';
  }
  W.ladunek = function () {
    var l = S.lad; var m = masy(), A = O.A;
    var h = '<section>' + samolot(l) + '</section><div class="kol"><section>' + pole('lad.przod', L('Luk przedni', 'Forward hold'), '', 'masa', 0, 60000) + pole('lad.tyl', L('Luk tylny', 'Aft hold'), '', 'masa', 0, 60000) + pole('lad.luz', L('Luk na luźne bagaże', 'Bulk hold'), '', 'masa', 0, 10000) + pole('lad.pax', L('Pasażerowie', 'Passengers'), '', 'liczba', 0, 440) +
      pole('lad.pal', L('Paliwo na postoju', 'Block fuel'), '', 'masa', 0, 150000) + pole('lad.kol', L('Na kołowanie', 'Taxi fuel'), '', 'masa', 0, 5000) + pole('lad.zuzycie', L('Spalone w locie', 'Trip fuel'), '', 'masa', 0, 150000) + pole('lad.oew', L('Pusty samolot', 'Empty weight'), '', 'masa', 100000, 170000) + '</section>';
    h += '<section><h2>' + L('Masa samolotu', 'Aircraft weight') + ' <i>' + S.masa + '</i></h2>' + pasek(L('Bez paliwa (ZFW)', 'Zero fuel (ZFW)'), m.zfw, A.mzfw) + pasek(L('Przy starcie (TOW)', 'Takeoff (TOW)'), m.tow, A.mtow) + pasek(L('Przy lądowaniu (LDW)', 'Landing (LDW)'), m.ldw, A.mlw) + pasek(L('Paliwo', 'Fuel'), l.pal, A.paliwo) + '</section>';
    h += '</div>' + ladPanel() + zrzPanel();
    if (SAM && SAM.pal !== null && SAM.masa !== null) h += '<section><h2>' + L('W samolocie teraz', 'In the aircraft now') + ' <i>' + S.masa + '</i></h2>' + wiersz(L('Paliwo', 'Fuel'), M(SAM.pal)) + wiersz(L('Masa całkowita', 'Gross weight'), M(SAM.masa)) + '<button class="odst" data-akcja="palsam">' + L('Weź paliwo z samolotu', 'Use fuel from the aircraft') + '</button></section>';
    if (l.przod > 22 * 1588 || l.tyl > 18 * 1588) h += uwaga('zle', L('W luku jest więcej, niż uniosą kontenery (1588 kg na sztukę).', 'A hold is over what its containers can carry (1,588 kg each).'));
    if (l.zuzycie + l.kol > l.pal) h += uwaga('zle', L('Paliwa jest mniej, niż samolot spali.', 'There is less fuel than the flight will burn.'));
    return h + '<p class="opis">' + L('Przód mieści 22 kontenery LD-3, tył 18, a za nimi jest luk na luźne bagaże. Limity są z dokumentu Boeinga. Podział bagażu między luki i zajęte kontenery to przybliżenie. Pasażerów rozsadza tak, by środek ciężkości wyszedł w zakresie.', 'The forward hold takes 22 LD-3 containers, the aft 18, with a bulk hold behind. Limits are from Boeing. The split between holds and the containers shown are approximate. Passengers are seated to keep the centre of gravity in range.') + '</p>';
  };

  function warunki(o, s) {
    return '<div>' + pole(s + '.pas', L('Długość pasa', 'Runway length'), '', 'dl', 3000, 20000) + pole(s + '.masa', L('Masa', 'Weight'), '', 'masa', 130000, 270000) + pole(s + '.kurs', L('Kierunek pasa', 'Runway heading'), '°', 'liczba', 0, 360) + pole(s + '.elew', L('Wysokość lotniska', 'Elevation'), 'ft', 'liczba', -1500, 14500) +
      pole(s + '.wKier', L('Wiatr z kierunku', 'Wind from'), '°', 'liczba', 0, 360) + pole(s + '.wSila', L('Siła wiatru', 'Wind speed'), 'kt', 'liczba', 0, 99) + pole(s + '.oat', L('Temperatura', 'Temperature'), '°C', 'liczba', -60, 60) + pole(s + '.qnh', 'QNH', 'hPa', 'liczba', 900, 1080) + '</div>' +
      wybor(s + '.mokro', L('Pas', 'Runway'), [[false, L('Suchy', 'Dry')], [true, L('Mokry', 'Wet')]]);
  }
  function braki(o) { return ['pas', 'masa', 'kurs', 'elew', 'wKier', 'wSila', 'oat', 'qnh'].filter(function (k) { return o[k] === null || o[k] === undefined || o[k] === ''; }); }
  function czegoBrak(o, s) {
    var b = braki(o); if (!b.length) return '';
    return '<div class="v">' + (s === 'st' ? ['V1', 'VR', 'V2'] : ['VREF ' + o.klapy, 'VAPP']).map(function (x) { return '<div class="nic"><span>' + x + '</span><b>---</b></div>'; }).join('') + '</div><p>' + L('Uzupełnij pola w żółtej ramce. Brakuje: ', 'Fill in the amber fields. Missing: ') + b.length + '.</p>' + (b.indexOf('pas') >= 0 ? '<p class="opis">' + L('SimBrief podaje długość pasa tylko w planach z włączoną analizą pasów (Runway Analysis). Inaczej wpisz ją ręcznie, np. z mapy lotniska.', 'SimBrief only gives runway length when Runway Analysis is on in the plan. Otherwise enter it from the airport chart.') + '</p>' : '');
  }
  function rysPasa(potrzeba, pas, nazwa, podpis) {
    var max = Math.max(potrzeba, pas), p = potrzeba / max * 100, r = pas / max * 100, zle = potrzeba > pas;
    return '<div class="pasrys"><div class="droga" style="width:' + r + '%"><span>' + esc(nazwa) + '</span></div><div class="miara' + (zle ? ' zle' : '') + '" style="width:' + p + '%"></div></div>' +
      wiersz(podpis, D(potrzeba) + ' ' + S.dl) + wiersz(L('Długość pasa', 'Runway length'), D(pas) + ' ' + S.dl) + wiersz(zle ? L('Brakuje', 'Short by') : L('Zostaje', 'Remaining'), D(Math.abs(pas - potrzeba)) + ' ' + S.dl, zle ? 'zle' : 'dobrze');
  }
  function wiatrT(w) { return (w.czolo >= 0 ? L('czołowy ', 'head ') : L('tylny ', 'tail ')) + Math.abs(Math.round(w.czolo)) + ', ' + L('boczny ', 'cross ') + Math.abs(Math.round(w.bok)) + ' kt'; }
  function bledy(r) {
    var T = { zakres: L('Za gorąco albo za wysoko położone lotnisko: wykresy Boeinga tego nie obejmują.', 'Too hot or too high: outside the Boeing charts.'), mtow: L('Samolot jest cięższy niż maksymalna masa startowa.', 'Above maximum takeoff weight.'), mlw: L('Samolot jest za ciężki do lądowania.', 'Above maximum landing weight.'),
      pas: L('Pas jest za krótki. Zmniejsz masę, zmień klapy albo wybierz inny pas.', 'Runway too short. Reduce weight, change flaps or use another runway.'), masa: L('Za ciężki na te warunki, nawet na bardzo długim pasie.', 'Too heavy for these conditions on any runway.'), tyl: L('Tylny wiatr powyżej 15 kt. Weź pas w drugą stronę.', 'Tailwind above 15 kt. Use the opposite runway.') };
    return r.bledy.map(function (b) { return uwaga('zle', T[b]); }).join('');
  }
  function wynikStart() { return braki(S.st).length ? null : O.start(S.st); }
  W.start = function () {
    var o = S.st, lewa = '<h2>' + (o.nazwa ? esc(o.nazwa) : L('Dane', 'Inputs')) + '</h2>' + (SAM && SAM.ziemia ? '<button class="zsam" data-akcja="stsam">' + L('Weź masę i pogodę z samolotu', 'Use aircraft weight and weather') + '</button>' : '') + warunki(o, 'st') + wybor('st.klapy', L('Klapy', 'Flaps'), [[5, '5'], [15, '15'], [20, '20']]), r = wynikStart(), p;
    if (!r) p = czegoBrak(o, 'st'); else {
      p = bledy(r);
      if (o.snieg) p += uwaga('ost', L('W METAR-ze jest śnieg lub lód. Tablet liczy tylko pas suchy i mokry.', 'Snow or ice reported. Only dry and wet runways are calculated.'));
      if (!r.bledy.length || (r.bledy.length === 1 && r.bledy[0] === 'tyl')) p += '<div class="v"><div><span>V1</span><b>' + r.v.v1 + '</b><i>' + L('ostatnia chwila na przerwanie', 'last point to stop') + '</i></div><div><span>VR</span><b>' + r.v.vr + '</b><i>' + L('ciągnij wolant', 'rotate') + '</i></div><div><span>V2</span><b>' + r.v.v2 + '</b><i>' + L('wznoszenie na jednym silniku', 'engine-out climb') + '</i></div></div>' +
        wiersz(L('Klapy', 'Flaps'), o.klapy) + wiersz(L('Ciąg', 'Thrust'), r.tz ? L('zmniejszony, temp. zakładana ', 'reduced, assumed temp ') + r.tz + ' °C' : L('pełny', 'full')) + (GRA ? '<div class="import"><button class="gl" data-akcja="osiagi"' + (stan.osg === 'trwa' || !samStoi() ? ' disabled' : '') + '>' + (stan.osg === 'trwa' ? L('Wysyłam…', 'Sending…') : L('Wyślij do FMC', 'Send to FMC')) + '</button></div>' + (stan.osg === 'ok' ? uwaga('info', L('Wysłane. W FMC na stronie TAKEOFF REF naciśnij ACCEPT.', 'Sent. Press ACCEPT on the TAKEOFF REF page of the FMC.')) : stan.osg === 'zle' ? nieOdp() : '') : '');
      if (r.wymagana) p += rysPasa(r.wymagana, o.pas, o.nazwa, L('Potrzeba przy pełnym ciągu', 'Needed at full thrust'));
      if (r.limit) p += wiersz(L('Największa masa na tym pasie', 'Max weight for this runway'), M(r.limit) + ' ' + S.masa);
      p += wiersz(L('Wiatr na pasie', 'Runway wind'), wiatrT(r.wiatr));
    }
    return '<div class="kol dane"><section>' + lewa + '</section><section class="wyniki">' + p + '</section></div><p class="opis">' + L('Długość startu jest z wykresów Boeinga dla 787-10. Prędkości V, wpływ klap i mokrego pasa to nasz szacunek, bo Boeing nie publikuje tych tabel. Porównaj prędkości z FMC. Tylko do symulatora.', 'Runway length is from Boeing 787-10 charts. V speeds and the effect of flaps and a wet runway are our estimates, as Boeing does not publish those tables. Compare the speeds with the FMC. Simulator use only.') + '</p>';
  };
  W.ladowanie = function () {
    var o = S.ld, lewa = '<h2>' + (o.nazwa ? esc(o.nazwa) : L('Dane', 'Inputs')) + '</h2>' + warunki(o, 'ld') + wybor('ld.klapy', L('Klapy', 'Flaps'), [[25, '25'], [30, '30']]), p;
    if (braki(o).length) p = czegoBrak(o, 'ld'); else {
      var r = O.ladowanie(o); p = bledy(r);
      if (o.snieg) p += uwaga('ost', L('W METAR-ze jest śnieg lub lód. Tablet liczy tylko pas suchy i mokry.', 'Snow or ice reported. Only dry and wet runways are calculated.'));
      p += '<div class="v dwa"><div><span>VREF ' + o.klapy + '</span><b>' + r.vref + '</b><i>' + L('wpisz w FMC', 'enter in the FMC') + '</i></div><div><span>VAPP</span><b>' + r.vapp + '</b><i>' + L('leć tyle na podejściu', 'fly this on approach') + '</i></div></div>';
      if (r.wymagana) p += rysPasa(r.wymagana, o.pas, o.nazwa, L('Potrzeba z zapasem', 'Needed, with margin'));
      p += wiersz(L('Wiatr na pasie', 'Runway wind'), wiatrT(r.wiatr));
    }
    return '<div class="kol dane"><section>' + lewa + '</section><section class="wyniki">' + p + '</section></div><p class="opis">' + L('Długość jest z wykresów Boeinga i zawiera przepisowy zapas, więc samolot zatrzyma się wcześniej. VREF oraz poprawki na wiatr i upał to nasz szacunek. Porównaj VREF z FMC. Tylko do symulatora.', 'Length is from Boeing charts and includes the required margin, so the aircraft stops sooner. VREF and the wind and heat corrections are our estimates. Compare VREF with the FMC. Simulator use only.') + '</p>';
  };

  function profil(p) {
    var d = 0, x = p.pkt.map(function (q) { d += q.nm; return [d, q.ft, q.gnd]; }), X = function (v) { return (v / (d || 1) * 780).toFixed(1); }, Y = function (v) { return (92 - v / 45000 * 88).toFixed(1); }, ost = -1;
    p.pkt.forEach(function (q, i) { if (S.miniete[i]) ost = i; });
    return '<svg viewBox="0 0 780 96" class="profil"><path class="ziemia" d="M0 92 ' + x.map(function (q) { return 'L' + X(q[0]) + ' ' + Y(q[2]); }).join(' ') + ' L780 92Z"/><path class="tor" d="M' + x.map(function (q) { return X(q[0]) + ' ' + Y(q[1]); }).join(' L') + '"/>' + (ost >= 0 ? '<path class="juz" d="M' + x.slice(0, ost + 1).map(function (q) { return X(q[0]) + ' ' + Y(q[1]); }).join(' L') + '"/><circle cx="' + X(x[ost][0]) + '" cy="' + Y(x[ost][1]) + '" r="4"/>' : '') + '</svg>';
  }
  W.trasa = function () {
    var p = S.plan; if (!p) return brak(); var nast = 0, ost = -1;
    p.pkt.forEach(function (q, i) { if (S.miniete[i]) { ost = i; nast = i + 1; } });
    var rozn = ost >= 0 && S.fob !== null ? S.fob - p.pkt[ost].pal : null;
    return '<section>' + profil(p) + '<div class="stan"><div><span class="ety">' + L('Następny punkt', 'Next waypoint') + '</span><b class="mag">' + esc(p.pkt[nast] ? p.pkt[nast].id : '–') + '</b></div>' + (SAM && SAM.pal !== null ? '<div><span class="ety">' + L('Paliwo w samolocie', 'Fuel on board') + '</span><b>' + M(SAM.pal) + ' ' + S.masa + '</b></div>' : pole('fob', L('Paliwo teraz (z EICAS)', 'Fuel now (EICAS)'), '', 'masa', 0, 150000)) +
      '<div><span class="ety">' + L('Względem planu', 'Versus plan') + (ost >= 0 ? ' ' + esc(p.pkt[ost].id) : '') + '</span><b class="' + (rozn !== null && rozn < 0 ? 'cost' : '') + '">' + (rozn === null ? '–' : (rozn >= 0 ? '+' : '−') + M(Math.abs(rozn)) + ' ' + S.masa) + '</b></div></div></section><section>' +
      '<table><thead><tr><th>' + L('Punkt', 'Fix') + '</th><th>' + L('Droga', 'Via') + '</th><th>' + L('Kurs', 'Trk') + '</th><th>nm</th><th>' + L('Wys.', 'Alt') + '</th><th>' + L('Wiatr', 'Wind') + '</th><th>' + L('Czas', 'Time') + '</th><th>' + L('Paliwo', 'Fuel') + ' ' + S.masa + '</th></tr></thead><tbody>' +
      p.pkt.map(function (q, i) { return '<tr data-pkt="' + i + '" class="' + (S.miniete[i] ? 'min' : i === nast ? 'nast' : '') + '"><td>' + esc(q.id) + '</td><td>' + esc(q.dr) + '</td><td>' + ('00' + Math.round(q.kurs)).slice(-3) + '</td><td>' + Math.round(q.nm) + '</td><td>' + (q.ft >= 18000 ? 'FL' + Math.round(q.ft / 100) : tys(q.ft)) + '</td><td>' + ('00' + q.wd).slice(-3) + '/' + q.ws + '</td><td>' + hm(q.cz) + '</td><td>' + M(q.pal) + '</td></tr>'; }).join('') + '</tbody></table></section>';
  };

  function podstaw(x) {
    var r = wynikStart(), q = { '{klapy}': S.st.klapy, '{klapyL}': S.ld.klapy, '{qnhz}': S.st.qnh ? 'QNH ' + S.st.qnh : 'SET', '{qnhd}': S.ld.qnh ? 'QNH ' + S.ld.qnh : 'SET', '{v}': r && !r.bledy.length ? r.v.v1 + ' / ' + r.v.vr + ' / ' + r.v.v2 : 'SET', '{vref}': S.ld.masa ? 'VREF' + S.ld.klapy + ' ' + O.vref(S.ld.masa, S.ld.klapy) : 'SET' };
    return q[x] === undefined ? x : q[x];
  }
  /* listy zwykle maja numer (0, 1...), awaryjne 'a0', 'a1'...; punkt bez wartosci to warunek i sie go nie odhacza */
  function lis(i) { return (/^a/.test(i) ? CHECKLISTY_AW[+String(i).slice(1)] : CHECKLISTY[i]) || CHECKLISTY[0]; }
  function punkty(i) { return lis(i)[2].filter(function (x) { return x[1] !== null; }).length; }
  function ileOk(i) { return lis(i)[2].filter(function (x, j) { return x[1] !== null && S.chk[i + '.' + j]; }).length; }
  function gotowa(i) { return ileOk(i) === punkty(i); }
  /* znacznik przy liscie, ktorej dotyczy trwajaca awaria ("a+b" = obie naraz) */
  function pilna(x) { var a = GRA && GRA.awarie ? GRA.awarie() : null; return !!(a && x[3] && x[3].some(function (w) { return w.split('+').every(function (id) { return a.ma(id); }); })); }
  W.listy = function () {
    var am = /^a/.test(S.lista), c = lis(S.lista), g = gotowa(S.lista), ile = CHECKLISTY_AW.filter(pilna).length;
    return '<div class="listy"><div class="spis"><div class="rodz"><button data-lista="0"' + (am ? '' : ' class="gl"') + '>' + L('Zwykłe', 'Normal') + '</button><button data-lista="a0"' + (am ? ' class="gl"' : '') + '>' + L('Awaryjne', 'Non-normal') + (ile ? ' (' + ile + ')' : '') + '</button></div>' + (am ? CHECKLISTY_AW : CHECKLISTY).map(function (x, n) { var i = am ? 'a' + n : n; return '<button data-lista="' + i + '" class="' + (String(i) === String(S.lista) ? 'on' : '') + (gotowa(i) ? ' got' : '') + (am && pilna(x) ? ' pil' : '') + '"><span><b>' + x[0] + '</b>' + (S.jez === 'pl' ? '<i>' + x[1] + '</i>' : '') + '</span><em>' + ileOk(i) + '/' + punkty(i) + '</em></button>'; }).join('') + '</div><section class="poz">' +
      c[2].map(function (x, j) { if (x[1] === null) return '<p class="war"><b>' + x[0] + '</b>' + (S.jez === 'pl' ? '<i>' + x[2] + '</i>' : '') + '</p>'; return '<button data-chk="' + S.lista + '.' + j + '" class="' + (S.chk[S.lista + '.' + j] ? 'got' : '') + '"><u></u><span><b>' + x[0] + '</b>' + (S.jez === 'pl' ? '<i>' + x[2] + '</i>' : '') + '</span><em>' + esc(podstaw(x[1])) + '</em></button>'; }).join('') +
      '<div class="stopka">' + (g ? '<p class="uwaga dobrze">' + L('Lista skończona', 'Checklist complete') + '</p>' : '') + (g && !am && S.lista < CHECKLISTY.length - 1 ? '<button class="gl" data-lista="' + (S.lista + 1) + '">' + L('Następna: ', 'Next: ') + CHECKLISTY[S.lista + 1][0] + '</button>' : '') + '<button data-akcja="czysc">' + L('Wyczyść tę listę', 'Reset this list') + '</button></div></section></div>';
  };

  function stoper() { var s = S.stoper, t = Math.floor((s.suma + (s.od ? Date.now() - s.od : 0)) / 1000); return dwa(Math.floor(t / 3600)) + ':' + dwa(Math.floor(t / 60) % 60) + ':' + dwa(t % 60); }
  W.czas = function () {
    return '<div class="kol"><section><h2>' + L('Stoper', 'Stopwatch') + '</h2><p class="duzy" id="stoper">' + stoper() + '</p><div class="przyc"><button class="gl" data-akcja="stoper">' + (S.stoper.od ? 'Stop' : 'Start') + '</button><button data-akcja="zeruj">' + L('Wyzeruj', 'Reset') + '</button></div></section>' +
      '<section><h2>' + L('Odliczanie', 'Countdown') + '</h2><p class="duzy" id="minut">' + minutnik() + '</p><div class="przyc">' + (S.minut.kon ? '<button data-akcja="mstop">' + L('Zatrzymaj', 'Stop') + '</button>' : '<button class="gl" data-akcja="mstart">Start</button>') + '</div>' + pole('minut.ile', L('Ile minut', 'Minutes'), 'min', 'liczba', 1, 999) + '</section></div>';
  };
  function minutnik() { var t = S.minut.kon ? Math.round((S.minut.kon - Date.now()) / 1000) : S.minut.ile * 60, m = t < 0; t = Math.abs(t); return (m ? '−' : '') + dwa(Math.floor(t / 60)) + ':' + dwa(t % 60); }
  W.zniz = function () {
    var z = S.zn, wys = Math.max(0, z.fl * 100 - z.cel), nm = wys / 318, vs = Math.round(z.gs * 5.31 / 50) * 50, krok = [];
    for (var d = Math.floor(nm / 20) * 20; d > 0; d -= nm > 60 ? 20 : 10) krok.push(d);
    return (SAM && !SAM.ziemia ? '<button class="zsam" data-akcja="znsam">' + L('Weź wysokość i prędkość z samolotu', 'Use aircraft altitude and speed') + '</button>' : '') + '<section class="pola3">' + pole('zn.fl', L('Lecisz na FL', 'Cruising at FL'), '', 'liczba', 10, 430) + pole('zn.cel', L('Chcesz być na', 'Down to'), 'ft', 'liczba', 0, 30000) + pole('zn.gs', L('Prędkość względem ziemi', 'Ground speed'), 'kt', 'liczba', 100, 700) + '</section>' +
      '<section><svg class="schod" viewBox="0 0 960 190"><path class="ziemia" d="M0 172H960V190H0Z"/><path class="tor" d="M0 24H240L900 150H960"/><path class="kres" d="M240 24V172M900 150V172"/><text x="240" y="14">' + L('zacznij tutaj', 'start down') + '</text><text x="570" y="66">' + Math.round(nm) + ' nm</text><text x="900" y="140">' + tys(z.cel) + ' ft</text></svg>' +
      '<div class="v"><div><span>' + L('Zacznij', 'Start down') + '</span><b>' + Math.round(nm) + '</b><i>' + L('nm przed celem', 'nm before the target') + '</i></div><div><span>' + L('Schodź', 'Descend at') + '</span><b>' + tys(vs) + '</b><i>ft/min</i></div><div><span>' + L('Potrwa', 'Takes') + '</span><b>' + Math.round(nm / z.gs * 60) + '</b><i>min</i></div></div></section>' +
      '<section><table class="krok"><tr><th>nm ' + L('do celu', 'to go') + '</th>' + krok.map(function (d) { return '<td>' + d + '</td>'; }).join('') + '</tr><tr><th>' + L('wysokość ft', 'height ft') + '</th>' + krok.map(function (d) { return '<td>' + tys(Math.round((z.cel + d * 318) / 100) * 100) + '</td>'; }).join('') + '</tr></table></section><p class="opis">' + L('Liczone dla zejścia pod kątem 3 stopni. Przy wietrze w ogon zacznij trochę wcześniej.', 'Based on a 3 degree path. Start a little earlier with a tailwind.') + '</p>';
  };
  W.prz = function () {
    var x = S.prz;
    function k(t) { return '<section>' + t.map(function (q) { return wiersz(q[0], q[2] !== undefined ? q[1].toFixed(q[2]) : tys(q[1]), 'wys'); }).join('') + '</section>'; }
    return '<section class="jedno">' + pole('prz', L('Liczba do zamiany', 'Value to convert'), '', 'liczba', -999999, 999999) + '</section><div class="kol">' +
      k([['kg → lb', x * LB], ['lb → kg', x / LB], ['m → ft', x / 0.3048], ['ft → m', x * 0.3048], ['nm → km', x * 1.852], ['km → nm', x / 1.852]]) + k([['hPa → inHg', x / 33.8639, 2], ['inHg → hPa', x * 33.8639], ['°C → °F', x * 1.8 + 32], ['°F → °C', (x - 32) / 1.8], ['kt → km/h', x * 1.852], [L('US gal paliwa → kg', 'US gal fuel → kg'), x * 6.7 / LB]]) + '</div>';
  };
  W.nota = function () {
    if (GRA) return '<button class="notat" data-edit="notatki">' + (S.notatki ? esc(S.notatki) : '<i>' + L('Dotknij, żeby pisać: ATIS, zgoda na lot, squawk…', 'Tap to write: ATIS, clearance, squawk…') + '</i>') + '</button><button data-akcja="notzer">' + L('Wyczyść notatki', 'Clear notes') + '</button>';
    return '<textarea id="notatki" placeholder="' + L('ATIS, zgoda na lot, squawk…', 'ATIS, clearance, squawk…') + '">' + esc(S.notatki) + '</textarea>';
  };
  W.wiatr = function () {
    var q = S.wt, w = O.wiatr(q.kurs, q.kier, q.sila), rad = function (a) { return a * Math.PI / 180; }, s = '';
    for (var a = 0; a < 360; a += 10) { var g = a % 30 === 0, x = Math.sin(rad(a)), y = -Math.cos(rad(a)); s += '<path class="pod" d="M' + (x * 150).toFixed(1) + ' ' + (y * 150).toFixed(1) + 'L' + (x * (g ? 136 : 143)).toFixed(1) + ' ' + (y * (g ? 136 : 143)).toFixed(1) + '"/>' + (g ? '<text x="' + (x * 169).toFixed(1) + '" y="' + (y * 169 + 5).toFixed(1) + '">' + dwa(a / 10 || 36) + '</text>' : ''); }
    return '<div class="kol dane"><section><div>' + pole('wt.kurs', L('Kierunek pasa', 'Runway heading'), '°', 'liczba', 0, 360) + pole('wt.kier', L('Wiatr z kierunku', 'Wind from'), '°', 'liczba', 0, 360) + pole('wt.sila', L('Siła wiatru', 'Wind speed'), 'kt', 'liczba', 0, 99) + '</div><div class="v dwa odst"><div><span>' + (w.czolo >= 0 ? L('Czołowy', 'Headwind') : L('Tylny', 'Tailwind')) + '</span><b class="' + (w.czolo < -10 ? 'cost' : '') + '">' + Math.abs(Math.round(w.czolo)) + '</b><i>kt</i></div><div><span>' + L('Boczny', 'Crosswind') + '</span><b class="' + (Math.abs(w.bok) > 25 ? 'cost' : '') + '">' + Math.abs(Math.round(w.bok)) + '</b><i>kt ' + (Math.abs(w.bok) < 0.5 ? '' : w.bok > 0 ? L('z prawej', 'from the right') : L('z lewej', 'from the left')) + '</i></div></div></section>' +
      '<section><svg class="roza" viewBox="-190 -190 380 380"><circle r="150"/>' + s + '<g transform="rotate(' + q.kurs + ')"><path class="pasr" d="M-17-105h34v210h-34z"/><path class="osr" d="M0-90V74"/><text y="98" class="nrp">' + dwa(Math.round(q.kurs / 10) || 36) + '</text></g><g transform="rotate(' + q.kier + ')"><path class="strz" d="M0-134V-52M-11-72 0-50 11-72"/></g></svg></section></div>';
  };
  W.paliwo = function () {
    var q = S.pp, m = masy(), r = O.paliwo({ nm: q.nm, wiatr: q.wiatr, alt: q.alt, dod: q.dod, kol: q.kol, zfw: m.zfw }), tow = m.zfw + r.blok - q.kol;
    return '<div class="kol dane"><section><h2>' + L('Dane', 'Inputs') + '</h2><div>' + pole('pp.nm', L('Długość trasy', 'Route distance'), 'nm', 'liczba', 50, 8000) + pole('pp.wiatr', L('Średni wiatr czołowy', 'Average headwind'), 'kt', 'liczba', -150, 200) + pole('pp.alt', L('Do zapasowego', 'To alternate'), 'nm', 'liczba', 0, 2000) + pole('pp.dod', L('Dodatkowe', 'Extra'), '', 'masa', 0, 40000) + pole('pp.kol', L('Na kołowanie', 'Taxi'), '', 'masa', 0, 5000) + pole('lad.pax', L('Pasażerowie', 'Passengers'), '', 'liczba', 0, 440) + '</div>' + wiersz('ZFW ' + L('z załadunku', 'from Loading'), M(m.zfw) + ' ' + S.masa) + '</section>' +
      '<section><div class="v dwa"><div><span>' + L('Zatankuj', 'Block fuel') + '</span><b>' + M(r.blok) + '</b><i>' + S.masa + '</i></div><div><span>' + L('Czas lotu', 'Flight time') + '</span><b>' + hm(r.czas) + '</b><i>h</i></div></div>' + wiersz(L('Na trasę', 'Trip'), M(r.trasa)) + wiersz(L('Na nieprzewidziane, 5%', 'Contingency, 5%'), M(r.nieprz)) + wiersz(L('Do zapasowego', 'Alternate'), M(r.alt)) + wiersz(L('Rezerwa, 30 min', 'Final reserve, 30 min'), M(r.rez)) + wiersz(L('Dodatkowe i kołowanie', 'Extra and taxi'), M(r.dod + r.kol)) + wiersz(L('Masa startowa', 'Takeoff weight'), M(tow) + ' ' + S.masa, tow > O.A.mtow ? 'zle' : '') +
      (r.blok > O.A.paliwo ? uwaga('zle odst', L('Tyle nie zmieści się w zbiornikach (', 'This does not fit in the tanks (') + M(O.A.paliwo) + ' ' + S.masa + ').') : tow > O.A.mtow ? uwaga('zle odst', L('Samolot będzie za ciężki do startu.', 'Too heavy to take off.')) : '<button class="gl odst" data-akcja="uzyjpal">' + L('Przenieś do załadunku', 'Use in Loading') + '</button>') + '</section></div><p class="opis">' + L('To przybliżenie dopasowane do zasięgu podawanego przez Boeinga. Gdy masz plan z SimBriefa, używaj liczb z planu.', 'An estimate fitted to the range Boeing publishes. If you have a SimBrief plan, use its figures.') + '</p>';
  };
  W.notam = function () {
    var p = S.plan; if (!p) return brak(); if (!p.notam) return '<div class="brak"><p>' + L('Wczytaj plan ponownie, żeby zobaczyć NOTAM-y.', 'Reload the plan to see its NOTAMs.') + '</p><button class="gl" data-idz="lot">' + L('Lot', 'Flight') + '</button></div>'; var n = p.notam || [], kto = [p.z.icao, p.d.icao].concat(p.a ? [p.a.icao] : []), f = S.nfil;
    if (kto.indexOf(f.gdzie) < 0) f.gdzie = kto[0];
    var w = n.filter(function (x) { return x.gdzie === f.gdzie && (!f.pas || /\b(RWY|RUNWAY|ILS|GLIDE)\b/.test(x.txt)); });
    function dt(x) { var m = x.match(/^(\d{4})-?(\d\d)-?(\d\d)/); return m ? m[3] + '.' + m[2] + '.' + m[1] : ''; }
    return '<div class="filtr">' + wybor('nfil.gdzie', '', kto.map(function (k) { return [k, k + ' (' + n.filter(function (x) { return x.gdzie === k; }).length + ')']; })) + wybor('nfil.pas', '', [[false, L('Wszystkie', 'All')], [true, L('Tylko pasy i ILS', 'Runways and ILS only')]]) + '</div>' +
      (w.length ? w.map(function (x) { return '<article><header><b>' + esc(x.nr) + '</b><i>' + (dt(x.od) ? dt(x.od) + ' – ' + (dt(x.do) || L('do odwołania', 'until further notice')) : '') + '</i></header><p class="mono">' + esc(x.txt) + '</p></article>'; }).join('') : '<p class="puste">' + L('Brak NOTAM-ów w planie dla tego wyboru.', 'No NOTAMs in the plan for this selection.') + '</p>');
  };
  W.mapa = function () {
    var p = S.plan; if (!p && !SAM) return brak(); var k = p ? p.pkt.filter(function (q) { return q.lat || q.lon; }) : []; if (k.length < 2) k = [];
    if (!k.length && !SAM) return '<p class="puste">' + L('Ten plan nie ma współrzędnych. Wczytaj go ponownie.', 'This plan has no coordinates. Load it again.') + '</p>';
    var i = Math.min(S.mapa.i, k.length - 1), z = S.mapa.z, q = k[i];
    var mw = 992, mh = 576, ek = $('ekran'); if (GRA && ek.style.width) { mw = parseInt(ek.style.width, 10) - 32; mh = Math.max(440, parseInt(ek.style.height, 10) - 192); }
    return '<div class="mapa"><svg viewBox="0 0 ' + mw + ' ' + mh + '">' + MAPA(k, { w: mw, h: mh, i: i, z: z, min: S.miniete, sam: SAM, za: !S.mapa.pkt }) + '</svg><div class="zoom"><button data-akcja="zp"' + (z >= 64 ? ' disabled' : '') + '>+</button><button data-akcja="zm"' + (z <= 1 ? ' disabled' : '') + '>−</button>' + (SAM ? '<button class="msam' + (!S.mapa.pkt && (z > 1 || !k.length) ? ' wl' : '') + '" data-akcja="msam"><svg viewBox="-17 -17 34 34" width="30" height="30"><path d="M0-15L3-9V-3L15 5V8L3 5V11L7 14V16L0 14-7 16V14L-3 11V5L-15 8V5L-3-3V-9Z"/></svg></button>' : '') + '</div></div>' + (!k.length ? '<div class="podmapa"><div>' + (p ? L('Plan nie ma współrzędnych', 'The plan has no coordinates') : L('Nie ma jeszcze planu lotu', 'No flight plan loaded yet')) + '</div><div><span class="ety">' + L('Wysokość', 'Altitude') + '</span><b>' + tys(Math.round(SAM.alt || 0)) + ' ft</b></div><div><span class="ety">' + L('Prędkość', 'Ground speed') + '</span><b>' + Math.round(SAM.gs || 0) + ' kt</b></div></div>' :
      '<div class="podmapa"><button data-akcja="mpop"' + (i ? '' : ' disabled') + '>‹</button><div><b class="mag">' + esc(q.id) + '</b></div><div><span class="ety">' + L('Wysokość', 'Altitude') + '</span><b>' + (q.ft >= 18000 ? 'FL' + Math.round(q.ft / 100) : tys(q.ft) + ' ft') + '</b></div><div><span class="ety">' + L('Czas od startu', 'Time from takeoff') + '</span><b>' + hm(q.cz) + '</b></div><div><span class="ety">' + L('Wiatr', 'Wind') + '</span><b>' + ('00' + q.wd).slice(-3) + '/' + q.ws + '</b></div><div><span class="ety">' + L('Paliwo', 'Fuel') + '</span><b>' + M(q.pal) + ' ' + S.masa + '</b></div><button data-akcja="mnas"' + (i < k.length - 1 ? '' : ' disabled') + '>›</button></div>');
  };
  /* Obsluga naziemna: prawdziwe polecenia gry. Drzwi = INTERACTIVE POINT 0-10, polozenie sprawdzone w grze (787-10 z 2024). */
  var DRZWI = [['L1', 0, 0, 62], ['R1', 1, 1, 62], ['L2', 2, 0, 196], ['R2', 3, 1, 196], ['L3', 4, 0, 336], ['R3', 5, 1, 336], ['L4', 6, 0, 512], ['R4', 7, 1, 512], ['FWD', 8, 1, 116], ['AFT', 9, 1, 412], ['BULK', 10, 0, 456]];
  var USL = [['prad', 'Agregat (GPU)', 'Ground power unit', ''], ['kliny', 'Kliny pod koła', 'Wheel chocks', ''], ['rekaw', 'Rękaw', 'Jetway', 'TOGGLE_JETWAY'], ['schody', 'Schody', 'Stairs', 'TOGGLE_RAMPTRUCK'], ['cyst', 'Cysterna', 'Fuel truck', 'REQUEST_FUEL_KEY'], ['jedz', 'Catering', 'Catering', 'REQUEST_CATERING'], ['bag', 'Bagaże', 'Baggage', 'REQUEST_LUGGAGE']];
  function naZiemi() {
    if (!GRA || !GRA.v) return null; var v = GRA.v, z = { ziemia: v('SIM ON GROUND', 'bool') > 0, gs: v('GROUND VELOCITY', 'knots') || 0, ham: v('BRAKE PARKING POSITION', 'bool') > 0, gpu: GRA.druk && GRA.druk() ? GRA.druk().gpu() : 0, kliny: GRA.druk && GRA.druk() && GRA.druk().kliny ? GRA.druk().kliny() : 0, gsx: !!(GRA.druk && GRA.druk() && GRA.druk().gsx && GRA.druk().gsx()), uzyty: [1, 2, 3].some(function (i) { return v('EXTERNAL POWER ON:' + i, 'bool') > 0; }), hol: v('PUSHBACK ATTACHED', 'bool') > 0, stan: v('PUSHBACK STATE', 'number'), d: {} };
    /* na klinach pozycja jest zablokowana, ale przy pracujacych silnikach gra dalej nalicza predkosc; samolot stoi */ z.stoi = z.ziemia && (z.gs < 0.5 || !!z.kliny && v('L:MOD787_KL_TRZ', 'number') > 0.5); DRZWI.forEach(function (d) { z.d[d[0]] = [v('INTERACTIVE POINT OPEN:' + d[1], 'number') || 0, v('INTERACTIVE POINT GOAL:' + d[1], 'number') || 0]; });
    z.otw = DRZWI.filter(function (d) { return z.d[d[0]][0] > 0.01 || z.d[d[0]][1] > 0.01; }).map(function (d) { return d[0]; }); return z;
  }
  /* klapy podwozia: sa tylko z paczka mod787-klapy-proba, ktora sama pilnuje blokady (gra/buduj_klapy.mjs) */
  function klapy(z) { var v = GRA.v; return !(v('L:MOD787_KLAPY_JEST', 'number') > 0) ? null : { cel: v('L:MOD787_KLAPY', 'number') > 0.5, p: v('L:MOD787_KLAPY_POZ', 'number') || 0, stop: !z.ziemia ? L('Zablokowane w locie.', 'Locked in flight.') : !z.stoi ? L('Samolot się toczy.', 'The aircraft is moving.') : !z.ham ? L('Najpierw zaciągnij hamulec postojowy.', 'Set the parking brake first.') : silniki() ? L('Najpierw wyłącz silniki.', 'Shut down both engines first.') : '' }; }
  function klapyPanel(z) {
    var k = klapy(z); if (!k) return ''; var o = k.p > 4.9, zam = k.p < 0.1;
    return '<section><h2>' + L('Klapy podwozia', 'Gear doors') + '</h2><div class="usluga"><span>' + L('Główne', 'Main') + '</span><i' + (zam ? '' : ' class="jest"') + '>' + (k.cel ? o ? L('otwarte', 'open') : L('otwiera', 'opening') : zam ? L('zamknięte', 'closed') : L('zamyka', 'closing')) + '</i><button data-akcja="klapy"' + (k.stop ? ' disabled' : '') + '>' + (k.cel ? L('Zamknij', 'Close') : L('Otwórz', 'Open')) + '</button></div><p class="opis">' + (k.stop || L('Zamkną się same po zwolnieniu hamulca lub uruchomieniu silnika.', 'They close by themselves when the brake is released or an engine starts.')) + '</p></section>';
  }
  function wypchnij(k) {
    var z = naZiemi(); if (!z || !z.ziemia) return; if (k === 'stop') { if (z.stan !== 3 || z.hol) GRA.klucz('TOGGLE_PUSHBACK', 1); stan.pch = ''; return; }
    if (z.otw.length || z.ham) return; if (z.stan === 3) GRA.klucz('TOGGLE_PUSHBACK', 1); GRA.klucz({ lewo: 'SELECT_1', prosto: 'SELECT_0', prawo: 'SELECT_2' }[k], 1); stan.pch = k;
  }
  /* --- GSX --- stany uslug z instrukcji GSX: 1 mozna wezwac, 2 niedostepna, 3 pominieta, 4 wezwana, 5 trwa, 6 zrobiona. Rekaw 2 = brak rekawa (sprawdzone w grze). */
  var GSXU = [['Wysiadanie', 'Deboarding', 'DEBOARDING_STATE', /deboard/i], ['Catering', 'Catering', 'CATERING_STATE', /catering/i], ['Tankowanie', 'Refuelling', 'REFUELING_STATE', /refuel/i], ['Wsiadanie', 'Boarding', 'BOARDING_STATE', /request boarding|\bboarding/i], ['Rękaw', 'Jetway', 'JETWAY', /jetway/i], ['Schody', 'Stairs', 'STAIRS', /stairs/i], ['Wypychanie', 'Pushback', 'DEPARTURE_STATE', /push-?back|departure/i]];
  function gsxJest() { return !!(GRA && GRA.gsx && GRA.gsx.v('COUATL_STARTED') > 0); }
  function gsxKoniec() { if (stan.gsx) { clearInterval(stan.gsx.t); stan.gsx = null; GRA.gsx.u('SET_REMOTECONTROL', 0); } }
  function gsxMenu(co) {
    if (stan.gsx) gsxKoniec(); var g = stan.gsx = { co: co, od: Date.now(), krok: 'otw', txt: '', menu: null }; GRA.gsx.u('SET_REMOTECONTROL', 1);
    setTimeout(function () { if (stan.gsx === g) GRA.gsx.u('MENU_OPEN', 1); }, 300);
    g.t = setInterval(function () {
      var ile = Date.now() - g.od;
      if (g.krok === 'otw') { if (ile < 1200) return; if (GRA.gsx.v('MENU_OPEN') > 0) { if (ile > 9000) { g.blad = 1; g.krok = 'stoi'; rysuj(); } return; } }
      else if (g.krok === 'wyb') { if (ile > 7000) { gsxKoniec(); return rysuj(); } } else return;
      GRA.gsx.menu(function (t) {
        if (stan.gsx !== g || !t || (g.krok !== 'otw' && t === g.txt)) return; if (g.krok === 'stoi') return;
        var l = t.replace(/\r/g, '').split('\n').filter(Boolean); g.txt = t; g.menu = l; g.krok = 'stoi';
        if (g.co) { var re = g.co, n = -1; g.co = null; l.slice(1).forEach(function (x, i) { if (n < 0 && re.test(x) && !(re === GSXU[3][3] && /deboard/i.test(x))) n = i; }); if (n >= 0 && !/^no /i.test(l[n + 1])) return gsxWybierz(n); }
        rysuj();
      });
    }, 500);
  }
  function gsxWybierz(n) { var g = stan.gsx; if (!g) return; GRA.gsx.u('MENU_CHOICE', n); g.krok = 'wyb'; g.od = Date.now(); g.menu = null; rysuj(); }
  /* GSX sam nie otwiera drzwi, tylko zglasza, na ktore czeka. Numery drzwi u GSX nie sa opisane, wiec gdy czeka dalej po 20 s, cofamy ruch i probujemy nastepnych. */
  var GSXD = [['EXIT_1', ['L1']], ['EXIT_2', ['L2', 'L4']], ['EXIT_3', ['L3', 'L4']], ['EXIT_4', ['L4']], ['SERVICE_1', ['R1', 'R2']], ['SERVICE_2', ['R4', 'R3', 'R2']], ['CARGO_1', ['FWD']], ['CARGO_2', ['AFT']]], gd = {};
  function gsxDrzwi() {
    if (S.gsxd === false || !gsxJest()) return; var z = naZiemi(); if (!z || !z.stoi) return;
    function rusz(d) { var q = DRZWI.filter(function (x) { return x[0] === d; })[0]; GRA.ustaw('INTERACTIVE POINT GOAL:' + q[1], 'number', z.d[d][1] > 0.01 ? 0 : 1); }
    GSXD.forEach(function (x) {
      var g = gd[x[0]] = gd[x[0]] || { i: 0, t: 0 }; if (!(GRA.gsx.v('AIRCRAFT_' + x[0] + '_TOGGLE') > 0)) { g.t = 0; return; }
      if (!g.t) { g.t = Date.now(); if (g.i < x[1].length) rusz(x[1][g.i]); } else if (Date.now() - g.t > 20000 && g.i < x[1].length - 1) { rusz(x[1][g.i]); g.i++; g.t = Date.now(); rusz(x[1][g.i]); }
    });
  }
  /* paliwo i ladunek razem z GSX; S.gsxl = kg paliwa na sekunde albo 0 */
  function gsxLad() { if (!S.gsxl || !gsxJest() || !samStoi() || (S.plan && S.plan.probny) || !(S.lad.pal > 0)) return; GSXLAD787.krok(GRA, S.lad, masy().zfw, S.gsxl); }
  function gsxPanel(n, prad) {
    var g = stan.gsx, st = ['', '', L('niedostępne', 'not available'), L('pominięte', 'skipped'), L('wezwane', 'requested'), L('trwa', 'in progress'), L('gotowe', 'completed')];
    if (g) return '<section class="gsxm"><h2>' + (g.menu ? esc(g.menu[0]) : 'GSX') + '</h2>' + (g.blad ? '<p>' + L('GSX nie odpowiada.', 'GSX is not responding.') + '</p>' : g.menu ? g.menu.slice(1).map(function (x, i) { return '<button data-gsxw="' + i + '"' + (/^no /i.test(x) ? ' disabled' : '') + '>' + esc(x.replace(/\s*\u25b6\s*$/, ' ...')) + '</button>'; }).join('') : '<p>' + L('Czekam na GSX.', 'Waiting for GSX.') + '</p>') + '<button class="zam" data-akcja="gsxz">' + L('Zamknij', 'Close') + '</button></section>';
    return '<section><h2>GSX</h2>' + prad + GSXU.map(function (u, i) { var w = GRA.gsx.v(u[2]), brakR = u[2] === 'JETWAY' && w === 2; return '<div class="usluga"><span>' + L(u[0], u[1]) + '</span><i' + (w === 5 || w === 6 ? ' class="jest"' : '') + '>' + (brakR ? L('brak przy tym stanowisku', 'none at this stand') : st[w] || '') + '</i><button data-gsx="' + i + '"' + (n || w === 2 ? ' disabled' : '') + '>' + L('Wezwij', 'Call') + '</button></div>'; }).join('') + '<button class="zam" data-akcja="gsxm">' + L('Menu GSX', 'GSX menu') + '</button></section>';
  }
  /* drzwi na rysunku: kreska idzie po obrysie kadluba, linia laczy ja z przyciskiem */
  function obrys(y) {
    if (y >= 66 && y <= 520) return 64;
    var k = y < 66 ? [[35, 52, 64, 64], [0, 8, 30, 66]] : [[64, 62, 44, 35], [520, 590, 650, 676]], a = 0, b = 1, i, t;
    function w(p, t) { var u = 1 - t; return u * u * u * p[0] + 3 * u * u * t * p[1] + 3 * u * t * t * p[2] + t * t * t * p[3]; }
    for (i = 0; i < 30; i++) { t = (a + b) / 2; if (w(k[1], t) < y) a = t; else b = t; }
    return w(k[0], t);
  }
  function kreska(d, otw) {
    var y = (d[3] + 8) / 0.8324 - 6, l = d[1] > 7 ? 15 : 8, p = [], i;
    function x(q) { var r = obrys(q); return (d[2] ? r : 70 - r).toFixed(1); }
    for (i = -4; i <= 4; i++) p.push(x(y + i * l / 4) + ' ' + (y + i * l / 4).toFixed(1));
    return '<path class="dlin" d="M' + x(y) + ' ' + y.toFixed(1) + 'H' + (d[2] ? 82 : -12) + '"/><path class="' + (otw ? 'dotw' : 'dzam') + '" d="M' + p.join('L') + '"/>';
  }
  W.ziemia = function () {
    var z = naZiemi(), n = !z || !z.stoi, w = stan.wezw = stan.wezw || {}; if (!z) return '<div class="brak"><p>' + L('Obsługa naziemna działa tylko w grze.', 'Ground services only work in the sim.') + '</p></div>';
    function wiersz(u) {
      if (u[0] === 'kliny') return '<div class="usluga"><span>' + L(u[1], u[2]) + '</span><i' + (z.kliny ? ' class="jest"' : '') + '>' + (z.kliny ? L('założone', 'in place') : L('zdjęte', 'removed')) + '</i><button data-usl="kliny"' + (n && !(z.ziemia && z.kliny) ? ' disabled' : '') + '>' + (z.kliny ? L('Zdejmij', 'Remove') : L('Załóż', 'Set')) + '</button></div>';
      var p = u[0] === 'prad', s = p ? (z.gpu === 2 ? z.uzyty ? L('w użyciu', 'in use') : L('podłączony', 'connected') : z.gpu ? L('podłącza kable', 'connecting') : z.gsx ? L('podłączony z GSX', 'connected by GSX') : L('odłączony', 'not connected')) : w[u[0]] ? L('wezwane ', 'called ') + hm(w[u[0]]) + 'z' : '';
      return '<div class="usluga"><span>' + L(u[1], u[2]) + '</span><i' + (p && (z.gpu === 2 || z.gsx) ? ' class="jest"' : '') + '>' + s + '</i><button data-usl="' + u[0] + '"' + (n || p && z.gsx && !z.gpu ? ' disabled' : '') + '>' + (p ? z.gpu ? L('Odłącz', 'Remove') : L('Podłącz', 'Connect') : L('Wezwij', 'Call')) + '</button></div>';
    }
    var h = '<div class="kol"><div class="usl">' + (gsxJest() ? gsxPanel(n, wiersz(USL[0]) + wiersz(USL[1])) : '<section><h2>' + L('Wezwij', 'Services') + '</h2>' + USL.map(wiersz).join('') + '</section>' +
      '<section><h2>' + L('Wypychanie', 'Pushback') + '</h2><div class="pch">' + [['lewo', L('W lewo', 'Left')], ['prosto', L('Prosto', 'Straight')], ['prawo', L('W prawo', 'Right')]].map(function (x) { return '<button data-pch="' + x[0] + '" class="' + (stan.pch === x[0] && z.stan !== 3 ? 'gl' : '') + '"' + (!z.ziemia || z.ham || z.otw.length ? ' disabled' : '') + '>' + x[1] + '</button>'; }).join('') + '<button data-pch="stop"' + (z.stan === 3 && !z.hol ? ' disabled' : '') + '>Stop</button></div><p class="opis">' +
      (!z.ziemia ? L('Samolot jest w powietrzu.', 'The aircraft is in the air.') : z.otw.length ? L('Zamknij najpierw: ', 'Close first: ') + z.otw.join(', ') + '.' : z.ham ? L('Zwolnij hamulec postojowy.', 'Release the parking brake.') : z.stan !== 3 ? L('Holownik wypycha. Hamulec dopiero po zatrzymaniu.', 'Pushing back. Set the brake only after it stops.') : L('Gotowe do wypychania.', 'Ready for pushback.')) + '</p></section>') + klapyPanel(z) + '</div>' +
      '<section class="drz"><h2>' + L('Drzwi i luki', 'Doors and holds') + '</h2><div class="plan"><svg viewBox="-3 -6 76 692"><path class="kadlub" d="M35 0C52 8 64 30 64 66V520C62 590 44 650 35 676C26 650 8 590 6 520V66C6 30 18 8 35 0Z"/>' + DRZWI.map(function (d) { var o = z.d[d[0]][0]; return kreska(d, o > 0.01); }).join('') + '</svg>' +
      DRZWI.map(function (d) { var q = z.d[d[0]], r = Math.abs(q[0] - q[1]) > 0.01, o = q[1] > 0.01; return '<button data-drz="' + d[0] + '" class="' + (d[2] ? 'pr' : 'le') + (q[0] > 0.01 ? ' otw' : '') + '" style="top:' + (d[3] - 14) + 'px"' + (n ? ' disabled' : '') + '><b>' + d[0] + '</b><i>' + (r ? (o ? L('otwiera', 'opening') : L('zamyka', 'closing')) : o ? L('otwarte', 'open') : L('zamknięte', 'closed')) + '</i></button>'; }).join('') + '</div></section></div>';
    return n ? '<p class="uwaga ost">' + (z.ziemia ? L('Samolot się toczy. Obsługa i drzwi są zablokowane.', 'The aircraft is moving. Services and doors are locked.') : L('W locie obsługa i drzwi są zablokowane.', 'Services and doors are locked in flight.')) + '</p>' + h : h;
  };
  /* --- AWARIE --- lista i dzialanie: gra/awarie.js */
  var AKAT = [['silniki', 'Silniki', 'Engines'], ['ogien', 'Pożar', 'Fire'], ['prad', 'Prąd', 'Electrical'], ['hyd', 'Hydraulika', 'Hydraulics'], ['paliwo', 'Paliwo', 'Fuel'], ['powietrze', 'Powietrze', 'Air'], ['przyrz', 'Przyrządy', 'Instruments'], ['zdarz', 'Zdarzenia', 'Events']];
  function aw() { return GRA && GRA.awarie ? GRA.awarie() : null; }
  /* awarie na razie wylaczone (uzytkownik, 2026-12-30): strona pokazuje Coming soon, niczego nie da sie wywolac ani wylosowac. false = wlacza wszystko z powrotem */
  var AW_WKROTCE = true;
  function losAw() { aw().losowe(!AW_WKROTCE && S.awk.los ? S.awk.szansa : 0); }
  /* pasek szansy: ciagniecie zmienia tylko pasek i liczbe, zapis po puszczeniu */
  var pasT = false;
  function pasRusz(e) { var p = $('awpas'); if (!p) { pasT = false; return; } var r = p.getBoundingClientRect(), v = Math.max(1, Math.min(100, Math.round((e.clientX - r.left) / r.width * 100))); S.awk.szansa = v; p.firstChild.style.width = v + '%'; $('awpro').textContent = v + '%'; }
  function pasPusc() { if (!pasT) return; pasT = false; zapisz(); rysuj(); }
  W.awarie = function () {
    if (AW_WKROTCE) return '<div class="brak"><p>Coming soon</p></div>';
    var a = aw(), k = S.awk; if (!a) return '<div class="brak"><p>' + L('Awarie działają tylko w grze.', 'Failures only work in the sim.') + '</p></div>'; losAw(); var ile = a.ile(), lk = { silniki: 0 };
    a.lista.forEach(function (x) { if (a.stan(x.id)) lk[x.kat] = (lk[x.kat] || 0) + 1; });
    function wiersz(x) {
      var s = a.stan(x.id), c = s && s.czeka, t = !s ? '' : c ? c.typ === 'wys' ? L('przy ', 'at ') + tys(c.v) + ' ft' : c.typ === 'pred' ? L('przy ', 'at ') + c.v + ' kt' : L('za ', 'in ') + Math.max(1, Math.ceil(c.v - (Date.now() - c.od) / 60000)) + ' min' : s.ok === false ? s.swieza ? L('włącza się', 'starting') : L('gra nie zareagowała', 'no response from the sim') : s.ok === null ? L('włączona, bez potwierdzenia', 'set, not confirmed yet') : L('trwa', 'active');
      return '<div class="usluga"><span>' + L(x.pl, x.en) + '</span><i' + (s ? c ? ' class="ac"' : ' class="at"' : '') + '>' + t + '</i><button data-aw="' + x.id + '">' + (!s ? k.typ === 'teraz' ? L('Wywołaj', 'Trigger') : L('Uzbrój', 'Arm') : c ? L('Anuluj', 'Cancel') : L('Napraw', 'Repair')) + '</button></div>';
    }
    return '<div class="kol awa"><div class="usl"><div class="awk">' + AKAT.map(function (q) { return '<button data-awkat="' + q[0] + '"' + (k.kat === q[0] ? ' class="gl"' : '') + '>' + L(q[1], q[2]) + (lk[q[0]] ? ' (' + lk[q[0]] + ')' : '') + '</button>'; }).join('') + '</div><section>' + a.lista.filter(function (x) { return x.kat === k.kat; }).map(wiersz).join('') + '</section></div>' +
      '<div class="awb"><section><h2>' + L('Kiedy', 'When') + '</h2><div class="awt">' + [['teraz', L('Teraz', 'Now')], ['wys', L('Na wysokości', 'At altitude')], ['pred', L('Przy prędkości', 'At speed')], ['min', L('Po czasie', 'After time')]].map(function (q) { return '<button data-awtyp="' + q[0] + '"' + (k.typ === q[0] ? ' class="gl"' : '') + '>' + q[1] + '</button>'; }).join('') + '</div>' +
      (k.typ === 'wys' ? pole('awk.wys', L('Wysokość', 'Altitude'), 'ft', 'liczba', 500, 43000) : k.typ === 'pred' ? pole('awk.pred', L('Prędkość', 'Speed'), 'kt', 'liczba', 40, 350) : k.typ === 'min' ? pole('awk.min', L('Czas', 'Time'), 'min', 'liczba', 1, 600) : '') + '</section>' +
      '<section>' + wybor('awk.los', L('Losowe awarie', 'Random failures'), [[0, 'OFF'], [1, 'ON']]) + '<div class="szan' + (k.los ? '' : ' wyl') + '"><div><span>' + L('Szansa na godzinę lotu', 'Chance per flight hour') + '</span><b id="awpro">' + k.szansa + '%</b></div><div id="awpas"><i style="width:' + k.szansa + '%"></i></div></div><p class="opis">' + L('Liczy się tylko czas w powietrzu. Nie pokażemy wcześniej, co się zepsuje. Po wczytaniu nowego lotu jest OFF.', 'Only time in the air counts. What will fail stays hidden. Off again when a new flight loads.') + '</p></section>' +
      '<button class="zam" data-akcja="awnap"' + (ile.trwa + ile.czeka || ile.butle || ile.rat ? '' : ' disabled') + '>' + L('Napraw wszystko', 'Repair everything') + (ile.butle ? L(' i napełnij butle', ' and refill bottles') : '') + '</button></div></div>';
  };
  /* --- CHARTY --- */
  var KGR = [['lot', 'Lotnisko', 'Airport', /^(AFC|AGC|APC|AOI|LVC|APD|HOT|LAH)$/], ['sid', 'SID', 'SID', /^(SID|SIDPT|DP|ODP|DAU)$/], ['star', 'STAR', 'STAR', /^(STAR|STARPT)$/], ['app', 'Podejście', 'Approach', /^(IAC|IAP|VAC)$/], ['inne', 'Inne', 'Other', /./]],
    KNA = { AFC: 'Airport facility chart', AGC: 'Airport ground chart', APC: 'Aircraft parking chart', AOI: 'Airport operational information', MRC: 'Minimum radar vectoring chart', LVC: 'Low visibility chart' }, kd = null;
  function kgr(t) { return KGR.filter(function (g) { return g[3].test(t); })[0][0]; }
  function kLista(ic) {
    var K = stan.kar; K.ic = ic; K.l = null; K.blad = ''; var us = /^(K|PA|PH|TJ)/.test(ic), zr = us ? ['FAA', 'LIDO'] : ['LIDO', 'FAA'];
    (function pyt(i) { GRA.karty.lista(ic, zr[i], function (b, d) {
      if (stan.kar.ic !== ic) return; var l = []; if (!b) d.charts.forEach(function (k) { k.charts.forEach(function (c) { l.push({ g: c.guid, t: k.name, n: c.name }); }); });
      if (!l.length && i < 1) return pyt(i + 1); K.l = l; K.zr = zr[i]; if (!l.length) K.blad = b && b !== 1 ? L('Serwer map nie odpowiada. Spróbuj ponownie.', 'The chart server is not responding. Try again.') : L('Gra nie ma chartów dla ', 'The sim has no charts for ') + ic + '.'; if (S.strona === 'karty') rysuj();
    }); })(0);
  }
  function kOtworz(c) { stan.kar.o = { c: c, p: 0, z: 1, x: 0, y: 0, s: null, src: null }; GRA.karty.strony(c.g, function (b, d) { var o = stan.kar.o; if (!o || o.c !== c) return; if (b || !d.pages || !d.pages.length) { o.blad = 1; return rysuj(); } o.s = d.pages; kObraz(); }); }
  function kObraz() {
    var o = stan.kar.o, s = o.s[o.p], ciemna = S.kciem === undefined ? S.noc : S.kciem, u = s.urls.filter(function (x) { return /png/i.test(x.name) && /dark/i.test(x.name) === !!ciemna; })[0] || s.urls.filter(function (x) { return /png/i.test(x.name); })[0] || s.urls[0];
    o.src = null; o.dwie = s.urls.filter(function (x) { return /dark|light/i.test(x.name); }).length > 1; rysuj(); GRA.karty.obraz(u.url, function (b, n) { if (stan.kar.o !== o) return; if (b) o.blad = 1; else o.src = n; rysuj(); });
  }
  function kWym() { var e = $('ekran'), w = 992, h = 624; if (GRA && e.style.width) { w = parseInt(e.style.width, 10) - 32; h = parseInt(e.style.height, 10) - 144; } return [w, h]; }
  function kStyl() {
    var o = stan.kar.o, s = o.s[o.p], q = kWym(), k = Math.min(q[0] / s.width, q[1] / s.height) * o.z, w = s.width * k, h = s.height * k;
    var mx = Math.max(0, (w - q[0]) / 2), my = Math.max(0, (h - q[1]) / 2); o.x = Math.max(-mx, Math.min(mx, o.x)); o.y = Math.max(-my, Math.min(my, o.y));
    return 'left:' + Math.round((q[0] - w) / 2 + o.x) + 'px;top:' + Math.round((q[1] - h) / 2 + o.y) + 'px;width:' + Math.round(w) + 'px;height:' + Math.round(h) + 'px';
  }
  W.karty = function () {
    if (!GRA || !GRA.karty) return '<div class="brak"><p>' + L('Charty działają tylko w grze.', 'Charts only work in the sim.') + '</p></div>';
    var K = stan.kar = stan.kar || {}, p = S.plan, o = K.o, h, por = p ? [p.z.icao, p.d.icao].concat(p.a ? [p.a.icao] : []) : [], ic = S.kic || por[0] || '';
    if (o) {
      h = '<div class="karg"><button data-akcja="kwroc">' + L('Lista', 'List') + '</button><b>' + esc(K.ic + '  ' + (KNA[o.c.n] || o.c.n)) + '</b>';
      if (o.s && o.s.length > 1) h += '<button data-kstr="-1"' + (o.p ? '' : ' disabled') + '>‹</button><span>' + (o.p + 1) + ' / ' + o.s.length + '</span><button data-kstr="1"' + (o.p < o.s.length - 1 ? '' : ' disabled') + '>›</button>';
      if (o.s) h += (o.dwie ? '<button data-akcja="kciem">' + ((S.kciem === undefined ? S.noc : S.kciem) ? L('Jasna', 'Light') : L('Ciemna', 'Dark')) + '</button>' : '') + '<button data-kzoom="0.6667"' + (o.z > 1 ? '' : ' disabled') + '>−</button><button data-kzoom="1.5"' + (o.z < 7 ? '' : ' disabled') + '>+</button>';
      return h + '</div><div class="karobr" style="height:' + kWym()[1] + 'px">' + (o.blad ? '<p>' + L('Nie udało się wczytać tej karty.', 'This chart could not be loaded.') + '</p>' : o.src ? '<img id="karimg" draggable="false" src="' + esc(o.src) + '" style="' + kStyl() + '">' : '<p>' + L('Wczytuję.', 'Loading.') + '</p>') + '</div>';
    }
    if (ic && K.ic !== ic) kLista(ic);
    pole('kszuk', L('Kod ICAO lotniska', 'Airport ICAO code'), '', 'tekst');
    h = '<div class="kars">' + (ic && por.indexOf(ic) < 0 ? por.concat([ic]) : por).filter(function (x, i, t) { return t.indexOf(x) === i; }).map(function (x) { return '<button data-kic="' + esc(x) + '"' + (x === ic ? ' class="gl"' : '') + '>' + esc(x) + '</button>'; }).join('') + '<button class="inne" data-edit="kszuk">' + L('Inne lotnisko', 'Other airport') + '</button>' + '</div>';
    if (!ic) return h + '<p class="puste">' + L('Wczytaj plan albo wpisz kod ICAO lotniska.', 'Load a plan or enter an airport ICAO code.') + '</p>';
    if (!K.l) return h + '<p class="puste">' + L('Wczytuję charty ', 'Loading charts for ') + esc(ic) + '.</p>'; if (!K.l.length) return h + '<p class="puste">' + esc(K.blad) + '</p><button data-akcja="kpon">' + L('Spróbuj ponownie', 'Try again') + '</button>';
    var gr = KGR.filter(function (g) { return K.l.some(function (c) { return kgr(c.t) === g[0]; }); }), akt = gr.some(function (g) { return g[0] === S.kgr; }) ? S.kgr : gr[0][0], pas = p ? ic === p.z.icao && akt === 'sid' ? p.z.pas : ic === p.d.icao && (akt === 'app' || akt === 'star') ? p.d.pas : '' : '', re = pas ? new RegExp('(^|[^0-9A-Z])' + pas + '([^0-9A-Z]|$)') : null;
    var l = K.l.map(function (c, i) { return [c, i, re && re.test(c.n) ? 1 : 0]; }).filter(function (c) { return kgr(c[0].t) === akt; }); l = l.filter(function (c) { return c[2]; }).concat(l.filter(function (c) { return !c[2]; }));
    return h + '<div class="karz">' + gr.map(function (g) { return '<button data-kgr="' + g[0] + '"' + (g[0] === akt ? ' class="gl"' : '') + '>' + L(g[1], g[2]) + '</button>'; }).join('') + '<i>' + (K.zr === 'FAA' ? 'FAA' : 'Lido') + '</i></div><div class="karl">' +
      l.map(function (c) { return '<button data-kar="' + c[1] + '"><b>' + esc(KNA[c[0].n] || c[0].n) + '</b><i>' + (c[2] ? L('pas z planu', 'planned runway') : /PT$/.test(c[0].t) ? L('opis', 'text') : '') + '</i></button>'; }).join('') + '</div>';
  };
  W.dzien = function () {
    var p = S.plan, c = S.czasy, suma = S.log.reduce(function (a, x) { return a + x.cz; }, 0);
    function chw(k, n) { return '<button data-czas="' + k + '" class="' + (c[k] ? 'jest' : '') + '"><span class="ety">' + n + '</span><b>' + (c[k] ? hm(c[k] / 1000 % 86400) + 'z' : L('Zapisz teraz', 'Record now')) + '</b></button>'; }
    return '<section><h2>' + (p ? esc(p.znak || p.lot) + ' <i>' + esc(p.z.icao) + ' – ' + esc(p.d.icao) + '</i>' : L('Obecny lot', 'Current flight')) + '</h2>' + (GRA ? '<p class="opis">' + L('Czasy zapisują się same z samolotu. Możesz je też wpisać dotknięciem.', 'Times are recorded from the aircraft. You can also tap to record one yourself.') + '</p>' : '') + '<div class="chwile">' + chw('off', L('Ruszyłem z postoju', 'Off blocks')) + chw('up', L('Oderwanie od pasa', 'Takeoff')) + chw('dn', L('Przyziemienie', 'Touchdown')) + chw('on', L('Zaparkowany', 'On blocks')) + '</div>' + (c.off && c.on ? '<div class="przyc odst"><button class="gl" data-akcja="zaloguj">' + L('Zapisz lot w dzienniku', 'Save flight to logbook') + '</button><button data-akcja="czysczas">' + L('Wyczyść czasy', 'Clear times') + '</button></div>' : c.off ? '<div class="przyc odst"><button data-akcja="czysczas">' + L('Wyczyść czasy', 'Clear times') + '</button></div>' : '') + '</section>' +
      '<section><h2>' + L('Zapisane loty', 'Saved flights') + ' <i>' + S.log.length + ', ' + Math.floor(suma / 3600) + ' h ' + dwa(Math.floor(suma / 60) % 60) + ' min</i></h2>' + (S.log.length ? '<table class="dziennik"><tr><th>' + L('Data', 'Date') + '</th><th>' + L('Lot', 'Flight') + '</th><th>' + L('Trasa', 'Route') + '</th><th>' + L('Czas', 'Block') + '</th><th></th></tr>' + S.log.map(function (x, i) { return '<tr><td>' + esc(x.d) + '</td><td>' + esc(x.l) + '</td><td>' + esc(x.t) + '</td><td>' + hm(x.cz) + '</td><td><button data-usun="' + i + '">' + (stan.usun === i ? L('Na pewno?', 'Sure?') : L('Usuń', 'Delete')) + '</button></td></tr>'; }).join('') + '</table>' : '<p class="puste">' + L('Tu pojawią się Twoje loty. Zapisz moment ruszenia i zaparkowania, a czas policzy się sam.', 'Your flights will appear here. Record off blocks and on blocks and the time is worked out for you.') + '</p>') + '</section>';
  };
  function osie() {
    var c = S.przep; if (GRA) { var j = GRA.v('L:MOD787_OS_JEST', 'number') || 0, x = [1, 2].map(function (i) { return j & i ? GRA.v('L:MOD787_OS_' + i, 'number') : null; }), ile = x.filter(function (q) { return q !== null; }); return { u: ile, d: ile.length ? { id: 'gra', axes: [] } : null, x: x }; }
    var u = PRZEP.urzadzenia(), d = u.filter(function (x) { return x.id === c.dev; })[0] || u[0];
    return { u: u, d: d, x: c.os.map(function (o) { return d && o >= 0 && o < d.axes.length ? d.axes[o] : null; }) };
  }
  /* punkty kalibracji ida do MFD przez zmienne gry: po starcie, po zmianie i gdy gra je wyzeruje */
  var kpOst = ''; if (!S.przep.pktP) { var kpN = PRZEP.puste(); for (var kpK in S.przep) kpN[kpK] = S.przep[kpK]; S.przep = kpN; }
  /* tablet w kokpicie i ten w EFB gry dzialaja obok siebie: kalibracja ma osobny zapis, a drugi tablet ja stad przejmuje */
  function kpWyslij() { if (S.strona !== 'przep') try { var m = CZYT(KLUCZ + 'przep'); if (m && m !== kpZap) { kpZap = m; S.przep = JSON.parse(m); S.przep.pkt.rluz = S.przep.pktP.rluz = null; } } catch (e) {}
    var w = PRZEP.doGry(S.przep), t = w.join(); if (t === kpOst && GRA.v('L:MOD787_KP_STREFA', 'number')) return; kpOst = t; PRZEP.ZMIENNE.forEach(function (n, i) { GRA.ustaw('L:MOD787_' + n, 'number', w[i]); }); }
  if (GRA) setInterval(kpWyslij, 1000);
  W.przep = function () {
    var c = S.przep, o = osie(), d = o.d, p = c.pkt, b = PRZEP.bladC(c), dw = o.x[1] !== null;
    if (!d && GRA) return '<button class="wroc" data-idz="ust">' + L('Wróć do Ustawień', 'Back to Settings') + '</button><div class="brak"><p>' + L('Porusz dźwigniami przepustnicy.', 'Move your throttle levers.') + '</p><p class="opis">' + L('Tablet zobaczy je, gdy oś jest przypisana w ustawieniach sterowania gry: „Oś przepustnicy 1” i „Oś przepustnicy 2” albo jedna wspólna oś przepustnicy.', 'The tablet sees them once an axis is assigned in the sim control options: “Throttle 1 axis” and “Throttle 2 axis”, or one shared throttle axis.') + '</p></div>';
    if (!d) return '<div class="brak"><p>' + L('Nie widzę przepustnicy.', 'No throttle found.') + '</p><p class="opis">' + L('Podłącz ją i porusz dźwignią albo naciśnij dowolny przycisk na niej. Dopiero wtedy przeglądarka ją pokaże.', 'Plug it in, then move a lever or press any button on it. The browser only shows it after that.') + '</p></div>';
    if (!c.dev) c.dev = d.id;
    var osw = d.axes.map(function (_, i) { return [i, String(i + 1)]; });
    function pkt(k, n) { return '<div class="kpkt"><span>' + n + '</span><b>' + (p[k] === null ? '–' : p[k].toFixed(2)) + (dw && c.pktP[k] !== null ? ' / ' + c.pktP[k].toFixed(2) : '') + '</b><button data-kal="' + k + '"' + (o.x[0] === null ? ' disabled' : '') + '>' + L('Ustaw tutaj', 'Set here') + '</button></div>'; }
    return '<button class="wroc" data-idz="ust">' + L('Wróć do Ustawień', 'Back to Settings') + '</button>' + (GRA ? '' : o.u.length > 1 ? wybor('przep.dev', L('Urządzenie', 'Device'), o.u.map(function (x) { return [x.id, esc(x.id.slice(0, 26))]; })) : '<p class="opis">' + esc(d.id) + '</p>') +
      '<div class="kol dane"><section>' + (GRA ? wybor('przep.wl', L('Kalibracja', 'Calibration'), [[true, L('Włączona', 'On')], [false, L('Wyłączona', 'Off')]]) : wybor('przep.os.0', L('Lewa: oś', 'Left: axis'), osw.slice(0, 8)) + wybor('przep.os.1', L('Prawa: oś', 'Right: axis'), [[-1, L('brak', 'none')]].concat(osw.slice(0, 7)))) + wybor('przep.rew', L('Rewers na osi', 'Reverse on axis'), [[true, L('Tak', 'Yes')], [false, L('Nie', 'No')]]) + wybor('przep.strefa', L('Martwa strefa', 'Dead zone'), [[1, '1%'], [3, '3%'], [5, '5%'], [8, '8%']]) +
      '<div class="odst">' + pkt('max', L('Pełny ciąg (TO/GA)', 'Full thrust (TO/GA)')) + pkt('luz', c.rew ? L('Idle, niżej rewers', 'Idle, reverse below') : L('Bieg jałowy (idle)', 'Idle')) + (c.rew ? pkt('rmax', L('Pełny rewers', 'Full reverse')) : '') + '</div>' +
      (b ? uwaga('zle odst', b === 'blisko' ? L('Pełny ciąg i idle są prawie w tym samym miejscu. Ustaw je jeszcze raz.', 'Full thrust and idle are almost the same. Set them again.') : b === 'strona' ? L('Rewers musi być po drugiej stronie idle niż pełny ciąg.', 'Reverse must be on the other side of idle from full thrust.') : L('Początek rewersu musi leżeć między idle a pełnym rewersem.', 'Reverse idle must be between idle and full reverse.')) : GRA ? '<p class="opis">' + (!c.wl ? L('Kalibracja jest wyłączona. Gra używa osi po swojemu.', 'Calibration is off. The sim uses the axis its own way.') : PRZEP.gotowa(c) ? !GRA.v('L:MOD787_KP_DZIALA', 'number') ? L('Punkty są gotowe, czekam na samolot.', 'All points are set, waiting for the aircraft.') : L('Kalibracja działa. Silniki dostają to, co widać obok.', 'Calibration is active. The engines get what you see here.') : L('Zacznie działać, gdy ustawisz wszystkie punkty.', 'It starts working once every point is set.')) + '</p>' : '') +
      '<button data-akcja="kalzer">' + L('Zacznij od nowa', 'Start over') + '</button></section><section><div class="dzwig" id="dzwig">' + dzwignie(o) + '</div></section></div><p class="opis">' + (GRA ? L('Rób to na postoju z wyłączonymi silnikami. Ustaw obie dźwignie w danym miejscu i dotknij „Ustaw tutaj”.', 'Do this parked with the engines off. Put both levers in each position and tap “Set here”.') : L('Wybierz oś i porusz dźwignią, żeby sprawdzić, czy to ta. Potem ustaw dźwignię w każdym miejscu i dotknij „Ustaw tutaj”. W przeglądarce to tylko podgląd.', 'Pick an axis and move the lever to check it. Then put the lever in each position and tap “Set here”. In the browser this is only a preview.')) + '</p>';
  };
  function dzwignie(o) {
    return o.x.map(function (x, i) {
      var v = PRZEP.licz(PRZEP.dla(S.przep, i), x), y = v === null ? 210 : v >= 0 ? 210 - v * 1.900 : 220 - v * 0.900;
      return '<div><svg viewBox="0 0 150 340"><path class="szyna" d="M75 20V310"/><path class="kres" d="M30 20H120M30 210H120' + (S.przep.rew ? 'M30 310H120' : '') + '"/><text x="124" y="25">TO/GA</text><text x="124" y="215">IDLE</text>' + (S.przep.rew ? '<text x="124" y="315">REV</text>' : '') + (x === null ? '' : '<rect class="' + (v < 0 ? 'rew' : '') + '" x="45" y="' + (y - 11) + '" width="60" height="22"/>') + '</svg><b class="' + (v < 0 ? 'cost' : '') + '">' + (x === null ? '–' : v === null ? L('ustaw punkty', 'set points') : v < 0 ? 'REV ' + Math.round(-v) + '%' : Math.round(v) + '%') + '</b><i>' + (i ? L('Prawa', 'Right') : L('Lewa', 'Left')) + (x === null ? '' : ', ' + L('oś ', 'axis ') + x.toFixed(2)) + '</i></div>';
    }).join('');
  }
  var bylo = 0;
  setInterval(function () { if (S.strona !== 'przep') return; var o = osie(), e = $('dzwig'); var ile = o.u.length + (GRA && GRA.v('L:MOD787_KP_DZIALA', 'number') ? 10 : 0); if (ile !== bylo) { bylo = ile; if (!edycja) rysuj(); } else if (e) e.innerHTML = dzwignie(o); }, 60);
  var AUTOR = 'Uranium-q2', SKAD = 'Polska';
  W.ust = function () {
    return '<div class="kol"><div><section class="konto"><h2>SimBrief</h2>' + pole('id', L('Numer pilota lub nazwa', 'Pilot ID or username'), '', 'tekst') + '<p class="opis">' + (S.id ? L('Zapisane. Zostaje po wyłączeniu gry.', 'Saved. It stays after you close the sim.') : L('Pilot ID znajdziesz na simbrief.com w Account Settings.', 'Find your Pilot ID on simbrief.com under Account Settings.')) + '</p></section>' +
      '<section class="ust">' + wybor('jez', L('Język', 'Language'), [['pl', 'Polski'], ['en', 'English']]) + wybor('masa', L('Masa i paliwo', 'Weight and fuel'), [['kg', 'kg'], ['lb', 'lb']]) + wybor('dl', L('Długość pasa', 'Runway length'), [['m', 'm'], ['ft', 'ft']]) + (gsxJest() ? wybor('gsxd', L('Drzwi same dla GSX', 'Open doors for GSX'), [[true, L('Tak', 'Yes')], [false, L('Nie', 'No')]]) + wybor('gsxl', L('Paliwo i ładunek z GSX', 'Fuel and load with GSX'), [[40, L('Realnie', 'Real time')], [170, L('Szybko', 'Fast')], [0, L('Nie', 'Off')]]) : '') + wybor('noc', L('Ekran', 'Display'), [[false, L('Dzienny', 'Day')], [true, L('Nocny', 'Night')]]) + wybor('jas', L('Jasność', 'Brightness'), [[40, '40'], [60, '60'], [80, '80'], [100, '100']]) + '</section></div><div><section><h2>' + L('Przepustnica', 'Throttle') + '</h2><button class="zsam" data-idz="przep">' + L('Kalibracja i rewers', 'Calibration and reverse') + '</button></section>' + (GRA ? '<section><h2>' + L('Połączenie z grą', 'Connection to the sim') + '</h2>' + wiersz(L('Dane samolotu', 'Aircraft data'), SAM ? L('działają', 'connected') : L('brak', 'not available'), SAM ? 'dobrze' : 'zle') + '</section>' : '') +
      '<section><h2>' + L('Skąd są dane', 'Data sources') + '</h2><p class="opis">' + L('Masy oraz długości startu i lądowania: Boeing D6-58333 Rev Q, październik 2025. Plan i pogoda: SimBrief. Numer SimBrief zostaje w tym tablecie i trafia tylko do SimBriefa.', 'Weights and runway lengths: Boeing D6-58333 Rev Q, October 2025. Plan and weather: SimBrief. Your SimBrief ID stays on this tablet and is only sent to SimBrief.') + '</p></section>' +
      '<section><h2>' + L('O modzie', 'About') + '</h2>' + wiersz(L('Autor', 'Made by'), AUTOR) + (SKAD ? wiersz(L('Skąd', 'From'), L(SKAD, 'Poland')) : '') + '<p class="opis">' + L('Darmowy mod do 787-10. Miłego latania :0', 'A free mod for the 787-10. Enjoy your flight :0') + '</p></section></div></div>';
  };

  /* ikony rysowane tutaj, siatka 32x32 */
  var IK = {
    dom: ['', '<path d="M5 15 16 6l11 9M8 13v13h16V13M13 26v-7h6v7"/>'],
    lot: ['#2f6f9f', '<path class="f" d="M16 3c1.300 0 2 1.700 2 4v5.500l10 6.500v2.600l-10-3.300v5.900l3 2.300v2L16 27l-5 1.500v-2l3-2.300v-5.900L4 21.600V19l10-6.500V7c0-2.300.7-4 2-4z"/>'],
    ofp: ['#4f5f3a', '<path d="M7 4h18v24H7zM11 9h10M11 13h10M11 17h4M18 17h3M11 21h4M18 21h3"/>'],
    pogoda: ['#5a7d95', '<path d="M12 9.500a5 5 0 0 1 9.500 1M12.500 3v2M6.500 6l1.500 1.500M18.500 6 17 7.500"/><path class="f" d="M9 26a5 5 0 0 1-.6-9.900 7 7 0 0 1 13.300-1.300A5.700 5.700 0 0 1 23 26z"/>'],
    ladunek: ['#a8692a', '<path d="M4 8h24v16h-19l-5-5zM12 8v16M20 8v16M4 16h24"/>'],
    start: ['#2e7d4f', '<path d="M4 27h24"/><path class="f" d="M4 17l3-1 3.500 2.300 5.500-2.200L9.500 8l3-1 9.500 6.600 4.200-1.600c1.500-.6 3 .2 3.300 1.200.3 1-.5 2-1.800 2.500L10 22.400c-1 .4-2 .1-2.700-.6z"/>'],
    ladowanie: ['#7a4a8c', '<path d="M4 28h24"/><path class="f" d="M5 8l2.600.7 1.700 4.200 5.700 1.600L13.300 5l3 .8 5.200 10.400 4.400 1.200c1.500.4 2.400 1.800 2.100 2.900-.3 1-1.500 1.300-2.900.9L7.700 16.400c-1-.3-1.700-1.100-1.800-2.100z"/>'],
    trasa: ['#a03a6a', '<path d="M7 25 12 14l9 4 4-11" stroke-dasharray="3 2.500"/><path class="f" d="M7 21.500l3.500 3.500L7 28.500 3.500 25zM25 3.500 28.500 7 25 10.500 21.500 7z"/>'],
    listy: ['#3c6e71', '<path d="M5 8l2.500 2.500L12 6M5 16l2.500 2.500L12 14M5 24l2.500 2.500L12 22M16 9h11M16 17h11M16 25h11"/>'],
    przep: ['#4d555b', '<path d="M4 27h24M9 27V15M9 15l3-9M20 27V15M20 15l3-9"/><path class="f" d="M8 4h9v5H8zM19 4h9v5h-9z"/>'],
    notam: ['#b5493b', '<path d="M16 5 28 26H4zM16 13v6M16 22.500v.5"/>'],
    paliwo: ['#8a7a22', '<path d="M6 27V6h12v21M4 27h16M9 10h6v5H9zM18 14h3v9c0 3 5 3 5 0V12l-4-4"/>'],
    karty: ['#8c3f3a', '<path d="M8 4h12l5 5v19H8zM20 4v5h5M12 24l8-10M12 14l8 10"/>'],
    mapa: ['#2b7f86', '<path d="M4 8l8-3 8 3 8-3v19l-8 3-8-3-8 3zM12 5v19M20 8v19"/>'],
    zniz: ['#5b5fa8', '<path d="M4 8h7L26 23M26 15v8h-8M4 28h24"/>'],
    wiatr: ['#5a7d95', '<path d="M4 12h15c5 0 5-7 1-7-2 0-3 1-3 2.500M4 17h21c5 0 4 7 0 7-2 0-3-1-3-2.500M4 22h11"/>'],
    ziemia: ['#a8692a', '<path d="M4 22V11h13v11M17 14h6l5 5v3h-3M20 22h-9M6 22H4"/><circle cx="8.500" cy="23" r="2.500"/><circle cx="22.500" cy="23" r="2.500"/>'],
    prz: ['#4d555b', '<path d="M5 11h21l-5-5M27 21H6l5 5"/>'],
    nota: ['#8a7a22', '<path d="M7 4h13l6 6v18H7zM12 14h9M12 19h9M12 24h5"/>'],
    dzien: ['#7a4a8c', '<path d="M6 5h20v22H6zM11 5v22M15 11h7M15 16h7"/>'],
    awarie: ['#8e2b22', '<path d="M16 5L28 26H4ZM16 13v6M16 22.500v.5"/>'],
    druk: ['#3c6e71', '<path d="M9 12V4h14v8M9 23H5V12h22v11h-4M9 19h14v9H9zM12 23h8"/>'],
    czas: ['#6b6256', '<circle cx="16" cy="18" r="10"/><path d="M16 18l4.500-5M13 4h6M16 4v4"/>'],
    ust: ['#4d555b', '<path d="M4 9h13M23 9h5M4 23h5M15 23h13M4 16h17M27 16h1"/><circle cx="20" cy="9" r="3"/><circle cx="12" cy="23" r="3"/><circle cx="24" cy="16" r="3"/>']
  };
  function ikona(k) { return '<svg viewBox="0 0 32 32">' + IK[k][1] + '</svg>'; }
  function data(d) { return S.jez === 'pl' ? ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'][d.getUTCDay()] + ', ' + d.getUTCDate() + ' ' + ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'][d.getUTCMonth()]
    : ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d.getUTCDay()] + ', ' + d.getUTCDate() + ' ' + ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][d.getUTCMonth()]; }
  function pulpit() {
    var p = S.plan, d = new Date(teraz()), karta;
    if (p) karta = '<button class="karta" data-idz="lot"><span>' + esc(p.znak || p.lot) + (p.probny ? L(' (próbny)', ' (sample)') : '') + '</span><strong>' + esc(p.z.icao) + ' – ' + esc(p.d.icao) + '</strong><em>' + hm(p.odlot) + 'z · ' + hm(p.wPow) + ' h · FL' + p.fl + '</em></button>';
    else karta = '<button class="karta" data-idz="lot"><span>' + L('Następny lot', 'Next flight') + '</span><strong>' + L('Brak planu', 'No plan') + '</strong><em>' + L('Dotknij, żeby wczytać z SimBriefa', 'Tap to load from SimBrief') + '</em></button>';
    return '<svg class="tapeta" viewBox="0 0 1024 768"><g transform="translate(700 420) rotate(-52) scale(1.500)"><path d="M-320 0C-314-14-290-28-255-28H120C190-26 260-12 300 0 260 12 190 26 120 28H-255C-290 28-314 14-320 0Z"/><path d="M-95-28 95-300 128-300 45-28M-95 28 95 300 128 300 45 28M235-15 290-88 306-88 288-4M235 15 290 88 306 88 288 4M-10-150v-1h-52l-8 7v24l8 7h30M-10 150v1h-52l-8-7v-24l8-7h30M215 0H300"/></g></svg>' +
      '<div class="gorne"><div class="zeg"><b id="duzyzeg"></b><span>' + data(d) + ', UTC</span></div>' + karta + '</div><div class="apki">' +
      STR.filter(function (x) { return x[0] !== 'przep'; }).map(function (x) { return '<button data-idz="' + x[0] + '"><u style="background:' + IK[x[0]][0] + '">' + ikona(x[0]) + '</u><span>' + L(x[1], x[2]) + '</span></button>'; }).join('') + '</div>';
  }
  function rysuj() {
    if (S.strona === 'dom') {
      KOR.className = KL + (S.noc ? 'noc' : 'dzien') + ' pulpit'; $('sciemnij').style.opacity = (100 - S.jas) / 130;
      $('strona').innerHTML = pulpit(); $('strona').setAttribute('data-s', 'dom'); $('strona').scrollTop = 0; return zegar();
    }
    var s = STR.filter(function (x) { return x[0] === S.strona; })[0] || STR[0], m = $('strona'), y = m.getAttribute('data-s') === s[0] ? m.scrollTop : 0, tresc = W[s[0]]();
    KOR.className = KL + (S.noc ? 'noc' : 'dzien'); $('sciemnij').style.opacity = (100 - S.jas) / 130;
    m.innerHTML = tresc; m.className = 's-' + s[0]; m.setAttribute('data-s', s[0]); m.scrollTop = y; zegar();
  }
  function zegar() {
    var d = new Date(teraz()), p = S.plan;
    var ap = STR.filter(function (x) { return x[0] === S.strona; })[0], lewo = ap ? '<button data-idz="dom">' + ikona('dom') + L('Pulpit', 'Home') + '</button><h1>' + L(ap[1], ap[2]) + '</h1>' : '<b>787-10</b>';
    if (lewo !== zegar.lewo) { zegar.lewo = lewo; $('gora').innerHTML = '<div id="gl">' + lewo + '</div><div id="gp"></div>'; }
    $('gp').innerHTML = '<span>' + (p ? esc(p.znak || p.lot) + '  ' + esc(p.z.icao) + ' – ' + esc(p.d.icao) : L('brak planu', 'no plan')) + '</span><time>' + dwa(d.getUTCHours()) + ':' + dwa(d.getUTCMinutes()) + ' UTC</time>';
    var g = $('duzyzeg'); if (g) g.textContent = dwa(d.getUTCHours()) + ':' + dwa(d.getUTCMinutes());
    var s = $('stoper'); if (s) s.textContent = stoper(); if ((s = $('minut'))) { s.textContent = minutnik(); s.className = 'duzy' + (S.minut.kon && S.minut.kon < Date.now() ? ' cost' : ''); }
  }

  /* klawiatura na ekranie; prawdziwa klawiatura tez dziala */
  function otworz(s) {
    if (s === 'notatki') POLA[s] = { nazwa: L('Notatki', 'Notes'), r: 'tekst', max: 1500, dlugi: 1 };
    var p = POLA[s], v = wez(s);
    edycja = { s: s, t: p.r === 'tekst' ? String(v || '') : '', stare: v === null || v === undefined || v === '' ? '' : p.r === 'masa' ? M(v) : p.r === 'dl' ? D(v) : String(v), blad: '' }; klaw();
  }
  function klaw() {
    var n = $('nakladka'); if (!edycja) { n.innerHTML = ''; n.className = ''; return; }
    var p = POLA[edycja.s]; n.className = 'jest';
    if (GRA) return klawGra(n, p);
    n.innerHTML = '<div class="klaw"><span class="ety">' + p.nazwa + '</span><div class="wpis"><input id="wpis" autocomplete="off" spellcheck="false" maxlength="24" value="' + esc(edycja.t) + '" placeholder="' + esc(edycja.stare) + '"><i>' + jednostka(edycja.s) + '</i></div>' + (edycja.blad ? '<p class="uwaga zle">' + edycja.blad + '</p>' : p.r === 'tekst' ? '<p class="opis">' + L('Nazwę wpisz na klawiaturze.', 'Type a username on your keyboard.') + '</p>' : '') +
      '<div class="klawisze">' + ['7', '8', '9', '4', '5', '6', '1', '2', '3', p.r === 'tekst' ? '' : '±', '0', '⌫'].map(function (k) { return k ? '<button data-k="' + k + '">' + k + '</button>' : '<button disabled></button>'; }).join('') + '</div><div class="dol"><button data-k="esc">' + L('Anuluj', 'Cancel') + '</button><button class="gl" data-k="ok">OK</button></div></div>';
    var w = $('wpis'); w.focus(); w.setSelectionRange(w.value.length, w.value.length);
  }
  /* w grze bez pola z fokusem: prawdziwa klawiatura uruchamialaby skroty samolotu */
  function klawGra(n, p) {
    var t = p.r === 'tekst', rz = t ? ['1234567890', 'QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].map(function (r) { return r.split(''); }) : null;
    if (t) { rz[2].push('.', '_'); rz[3].push('-', '/', '⌫'); }
    n.innerHTML = '<div class="klaw' + (t ? ' szer' : '') + '"><span class="ety">' + p.nazwa + '</span><div class="wpis' + (p.dlugi ? ' dlugi' : '') + '"><span>' + (edycja.t ? esc(edycja.t) + (p.dlugi ? '_' : '') : '<i>' + esc(edycja.stare || '–') + '</i>') + '</span>' + (p.dlugi ? '' : '<i>' + jednostka(edycja.s) + '</i>') + '</div>' + (edycja.blad ? '<p class="uwaga zle">' + edycja.blad + '</p>' : '') +
      (t ? rz.map(function (r) { return '<div class="lit">' + r.map(function (k) { return '<button data-k="' + k + '">' + k + '</button>'; }).join('') + '</div>'; }).join('') + (p.dlugi ? '<div class="lit"><button class="sp" data-k="sp">' + L('spacja', 'space') + '</button><button class="ent" data-k="nl">' + L('nowa linia', 'new line') + '</button></div>' : '')
        : '<div class="klawisze">' + ['7', '8', '9', '4', '5', '6', '1', '2', '3', '±', '0', '⌫'].map(function (k) { return '<button data-k="' + k + '">' + k + '</button>'; }).join('') + '</div>') +
      '<div class="dol"><button data-k="esc">' + L('Anuluj', 'Cancel') + '</button><button class="gl" data-k="ok">OK</button></div></div>';
    var w = n.querySelector('.dlugi'); if (w) w.scrollTop = 99999;
  }
  function klawisz(k) {
    if (k === 'esc') { edycja = null; return klaw(); }
    if (k === 'ok') return zatwierdz();
    edycja.blad = '';
    if (k === '⌫') edycja.t = edycja.t.slice(0, -1); else if (k === '±') edycja.t = edycja.t.charAt(0) === '-' ? edycja.t.slice(1) : '-' + edycja.t; else if (edycja.t.length < (POLA[edycja.s].dlugi ? POLA[edycja.s].max : 24)) edycja.t += k === 'sp' ? ' ' : k === 'nl' ? '\n' : k;
    klaw();
  }
  function zatwierdz() {
    var p = POLA[edycja.s], s = edycja.s, v = edycja.t.trim();
    if (p.r !== 'tekst') {
      if (v === '') { edycja = null; return klaw(); }
      v = parseFloat(v.replace(',', '.'));
      if (isNaN(v)) { edycja.blad = L('To nie jest liczba.', 'Not a number.'); return klaw(); }
      if (p.r === 'masa' && S.masa === 'lb') v /= LB; if (p.r === 'dl' && S.dl === 'm') v /= 0.3048;
      var e = v > 0 ? 0.6 : 0;
      if (v < p.min - e || v > p.max + e) { var f = p.r === 'masa' ? M : p.r === 'dl' ? D : tys; edycja.blad = L('Zakres: ', 'Range: ') + f(p.min) + ' – ' + f(p.max); return klaw(); }
    }
    if (s === 'kszuk') { v = String(v).toUpperCase(); if (/^[A-Z0-9]{3,4}$/.test(v)) { S.kic = v; v = ''; } else { edycja.blad = L('Wpisz kod ICAO, np. EPWA.', 'Enter an ICAO code, e.g. EPWA.'); return klaw(); } }
    ustaw(s, v); if (s.indexOf('lad.') === 0) przelicz(); edycja = null; klaw(); zapisz(); rysuj();
  }

  KOR.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button,tr[data-pkt],g[data-map]') : null; if (!b || b.disabled) { if (e.target.id === 'nakladka') klawisz('esc'); return; }
    var d = {}; for (var ai = 0; ai < b.attributes.length; ai++) if (b.attributes[ai].name.indexOf('data-') === 0) d[b.attributes[ai].name.slice(5)] = b.attributes[ai].value;
    if (!d.usun) stan.usun = -1;
    if (d.k) return klawisz(d.k);
    if (d.edit) return otworz(d.edit);
    if (d.ofp) { $('ofpt').scrollTop += +d.ofp * 520; return; }
    if (d.druk) drukCo(d.druk);
    else if (d.kartka) stan.kartka = +d.kartka;
    else if (d.idz) S.strona = d.idz;
    else if (d.wyb) ustaw(d.wyb, JSON.parse(d.i));
    else if (d.pkt) { var i = +d.pkt, byl = S.miniete[i]; S.miniete = {}; for (var j = 0; j < (byl ? i : i + 1); j++) S.miniete[j] = 1; }
    else if (d.lista) S.lista = /^a/.test(d.lista) ? d.lista : +d.lista;
    else if (d.chk) { if (S.chk[d.chk]) delete S.chk[d.chk]; else S.chk[d.chk] = 1; }
    else if (d.akcja === 'wczytaj') return wczytaj();
    else if (d.akcja === 'fmc') return doFmc();
    else if (d.akcja === 'zaladuj') doLadunek();
    else if (d.akcja === 'wagi') return doWagi();
    else if (d.akcja === 'osiagi') return doStart();
    else if (d.akcja === 'probny') przyjmij(SIMBRIEF.probny());
    else if (d.akcja === 'bezplanu') { S.plan = null; S.miniete = {}; stan.blad = ''; }
    else if (d.akcja === 'czysc') lis(S.lista)[2].forEach(function (_, j) { delete S.chk[S.lista + '.' + j]; });
    else if (d.akcja === 'stoper') { var s = S.stoper; if (s.od) { s.suma += Date.now() - s.od; s.od = 0; } else s.od = Date.now(); }
    else if (d.zrz) { GRA.druk().zrzutZmien(+d.zrz); }
    else if (d.map) { S.mapa.i = +d.map; S.mapa.pkt = 1; }
    else if (d.usl) { var gz = naZiemi(), us = USL.filter(function (x) { return x[0] === d.usl; })[0]; if (!gz || !gz.stoi && !(d.usl === 'kliny' && gz.ziemia && gz.kliny)) return rysuj(); /* zalozone kliny da sie zdjac zawsze na ziemi */ if (d.usl === 'prad') { GRA.druk().gpuUstaw(!gz.gpu); return rysuj(); } if (d.usl === 'kliny') { GRA.druk().klinyUstaw(!gz.kliny); return rysuj(); } GRA.klucz(us[3], 1); stan.wezw[d.usl] = teraz() / 1000 % 86400; }
    else if (d.awkat) S.awk.kat = d.awkat; else if (d.awtyp) S.awk.typ = d.awtyp; else if (d.akcja === 'awnap') { aw().naprawWsz(); }
    else if (d.aw) { if (AW_WKROTCE) return; if (aw().stan(d.aw)) aw().napraw(d.aw); else aw().uzbroj(d.aw, { typ: S.awk.typ, v: S.awk[S.awk.typ] }); }
    else if (d.drz) { var gd = naZiemi(), dr = DRZWI.filter(function (x) { return x[0] === d.drz; })[0]; if (!gd || !gd.stoi) return rysuj(); GRA.ustaw('INTERACTIVE POINT GOAL:' + dr[1], 'number', gd.d[d.drz][1] > 0.01 ? 0 : 1); }
    else if (d.pch) wypchnij(d.pch);
    else if (d.gsx) return gsxMenu(GSXU[+d.gsx][3]), rysuj();
    else if (d.gsxw) return gsxWybierz(+d.gsxw);
    else if (d.akcja === 'klapy') { var kz = naZiemi(), kl = kz && klapy(kz); if (kl && !kl.stop) GRA.ustaw('L:MOD787_KLAPY', 'number', kl.cel ? 0 : 1); }
    else if (d.akcja === 'gsxm') gsxMenu(null);
    else if (d.akcja === 'gsxz') { GRA.gsx.u('MENU_CHOICE', -1); gsxKoniec(); }
    else if (d.kic) S.kic = d.kic; else if (d.kgr) S.kgr = d.kgr;
    else if (d.kar) kOtworz(stan.kar.l[+d.kar]);
    else if (d.kstr) { var ko = stan.kar.o; ko.p += +d.kstr; ko.z = 1; ko.x = ko.y = 0; return kObraz(); }
    else if (d.kzoom) { var kz = stan.kar.o, kn = Math.max(1, Math.min(7.6, kz.z * d.kzoom)); kz.x *= kn / kz.z; kz.y *= kn / kz.z; kz.z = kn < 1.05 ? 1 : kn; if ($('karimg')) $('karimg').style.cssText = kStyl(); }
    else if (d.akcja === 'kwroc') stan.kar.o = null; else if (d.akcja === 'kpon') stan.kar.ic = '';
    else if (d.akcja === 'kciem') { S.kciem = !(S.kciem === undefined ? S.noc : S.kciem); zapisz(); return kObraz(); }
    else if (d.kal) osie().x.forEach(function (ox, i) { if (ox !== null) S.przep[i ? 'pktP' : 'pkt'][d.kal] = Math.round(ox * 1000) / 1000; });
    else if (d.akcja === 'kalzer') { var dv = S.przep.dev, oo = S.przep.os; S.przep = PRZEP.puste(); S.przep.dev = dv; S.przep.os = oo; }
    else if (d.czas) S.czasy[d.czas] = teraz();
    else if (d.usun) { if (stan.usun === +d.usun) { S.log.splice(+d.usun, 1); stan.usun = -1; } else stan.usun = +d.usun; }
    else if (d.akcja === 'zp') S.mapa.z *= 2; else if (d.akcja === 'zm') S.mapa.z /= 2; else if (d.akcja === 'mpop') { S.mapa.i--; S.mapa.pkt = 1; } else if (d.akcja === 'mnas') { S.mapa.i++; S.mapa.pkt = 1; } else if (d.akcja === 'msam') { S.mapa.pkt = 0; if (S.plan && S.mapa.z < 4) S.mapa.z = 4; }
    else if (d.akcja === 'mstart') S.minut.kon = Date.now() + S.minut.ile * 60000; else if (d.akcja === 'mstop') S.minut.kon = 0;
    else if (d.akcja === 'czysczas') S.czasy = {};
    else if (d.akcja === 'zaloguj') { var pl = S.plan, da = new Date(S.czasy.off); S.log.unshift({ d: dwa(da.getUTCDate()) + '.' + dwa(da.getUTCMonth() + 1) + '.' + da.getUTCFullYear(), l: pl ? pl.znak || pl.lot : '787-10', t: pl ? pl.z.icao + ' – ' + pl.d.icao : '–', cz: Math.max(0, Math.round((S.czasy.on - S.czasy.off) / 1000)) }); S.czasy = {}; }
    else if (d.akcja === 'uzyjpal') { var fp = O.paliwo({ nm: S.pp.nm, wiatr: S.pp.wiatr, alt: S.pp.alt, dod: S.pp.dod, kol: S.pp.kol, zfw: masy().zfw }); S.lad.pal = Math.round(fp.blok); S.lad.kol = S.pp.kol; S.lad.zuzycie = Math.round(fp.trasa); przelicz(); S.strona = 'ladunek'; }
    else if (d.akcja === 'notzer') S.notatki = '';
    else if (d.akcja === 'palsam' && SAM) { S.lad.pal = Math.round(SAM.pal); przelicz(); }
    else if (d.akcja === 'stsam' && SAM) [['masa', 1], ['oat', 1], ['qnh', 1], ['elew', 1], ['wKier', 1], ['wSila', 1]].forEach(function (x) { if (SAM[x[0]] !== null) S.st[x[0]] = Math.round(SAM[x[0]]); });
    else if (d.akcja === 'znsam' && SAM) { if (SAM.alt) S.zn.fl = Math.max(10, Math.min(430, Math.round(SAM.alt / 100))); if (SAM.gs) S.zn.gs = Math.max(100, Math.min(700, Math.round(SAM.gs))); }
    else if (d.akcja === 'zeruj') S.stoper = { od: 0, suma: 0 };
    zapisz(); rysuj();
  });
  KOR.addEventListener('input', function (e) { if (e.target.id === 'wpis' && edycja) edycja.t = e.target.value;
    if (e.target.id === 'notatki') { S.notatki = e.target.value; zapisz(); } });
  var K = 1, szer = 0;
  function skala() {
    if (!GRA) { K = Math.min(innerWidth / 1024, innerHeight / 768); $('ekran').style.transform = 'translate(-50%,-50%) scale(' + K + ')'; return; }
    /* tablet w grze bywa pionowy i poziomy: wypelnij cale miejsce, uklad ma co najmniej 1024 x 768 */
    var w = KOR.clientWidth, h = KOR.clientHeight; if (!w || !h) return; szer = w + 'x' + h;
    K = Math.min(w / 1024, h / 768); var e = $('ekran').style; e.width = Math.ceil(w / K) + 'px'; e.height = Math.ceil(h / K) + 'px'; e.transform = 'scale(' + K + ')';
  }
  if (GRA) {
    /* przewijanie przeciaganiem i kolkiem */
    var ch = null, ruszyl = false, gdzie = function (t) { while (t && t !== KOR) { if (t.className === 'karobr') return null; if (t.id === 'strona' || t.id === 'ofpt' || (t.className && t.className.indexOf && t.className.indexOf('dlugi') >= 0)) return t; t = t.parentNode; } return null; };
    KOR.addEventListener('mousedown', function (e) { if (e.target.closest && e.target.closest('#awpas')) { pasT = true; ch = null; pasRusz(e); return; } var ki = $('karimg'); if (ki && (e.target === ki || e.target === ki.parentNode)) { var k0 = stan.kar.o; kd = { x: e.clientX, y: e.clientY, a: k0.x, b: k0.y }; } ruszyl = false; var t = gdzie(e.target); ch = { t: t, y: e.clientY, s: t ? t.scrollTop : 0 }; });
    KOR.addEventListener('mousemove', function (e) { if (pasT) { if (e.buttons === 0) pasPusc(); else pasRusz(e); return; } if (kd) { var ki = $('karimg'); if (e.buttons === 0 || !ki) { kd = null; return; } stan.kar.o.x = kd.a + (e.clientX - kd.x) / K; stan.kar.o.y = kd.b + (e.clientY - kd.y) / K; ki.style.cssText = kStyl(); return; } if (!ch || !ch.t) return; if (e.buttons === 0) { ch = null; return; } var dy = e.clientY - ch.y; if (Math.abs(dy) > 12 * K) ruszyl = true; if (ruszyl) ch.t.scrollTop = ch.s - dy / K; });
    KOR.addEventListener('mouseup', function () { ch = kd = null; pasPusc(); }); KOR.addEventListener('mouseleave', function () { ch = kd = null; pasPusc(); }); document.addEventListener('mouseup', pasPusc);
    KOR.addEventListener('click', function (e) { pasPusc(); if (ruszyl) { ruszyl = false; e.stopPropagation(); e.preventDefault(); } }, true);
    KOR.addEventListener('wheel', function (e) { var t = gdzie(e.target); if (t) { t.scrollTop += (e.deltaY > 0 ? 90 : -90); e.preventDefault(); } });
    var rej = GRA.rejestr(), tik = 0;
    var puls = function () {
      var bylS = !!SAM; SAM = GRA.dane(); tik++; if (aw()) losAw(); if (GRA.gsx) { gsxDrzwi(); gsxLad(); } if (KOR.clientWidth && szer !== KOR.clientWidth + 'x' + KOR.clientHeight) skala();
      var c = rej(SAM, S.czasy), zm = false; if (c) { S.czasy[c] = teraz(); zm = true; }
      if (SAM) {
        if (SAM.pal !== null) S.fob = Math.round(SAM.pal);
        if (S.plan && !SAM.ziemia && !S.plan.probny) { var o = -1, k; S.plan.pkt.forEach(function (_, i) { if (S.miniete[i]) o = i; }); k = GRA.postep(S.plan.pkt, SAM.lat, SAM.lon, o); if (k > o) { for (var j = 0; j <= k; j++) S.miniete[j] = 1; zm = true; } }
      }
      if (zm) zapisz();
      var zywa = ['trasa', 'mapa', 'pogoda', 'ladunek', 'dzien'].indexOf(S.strona) >= 0 && tik % 5 === 0 || S.strona === 'ziemia' || S.strona === 'awarie' || S.strona === 'listy' && tik % 2 === 0;
      if ((zm || zywa || bylS !== !!SAM) && !edycja && !ch && !pasT && KOR.clientWidth) rysuj();
    };
    setInterval(puls, 1000);
  } else {
    document.addEventListener('keydown', function (e) {
      if (!edycja) return;
      if (e.key === 'Enter') { e.preventDefault(); klawisz('ok'); } else if (e.key === 'Escape') { e.preventDefault(); klawisz('esc'); }
    });
  }
  addEventListener('resize', skala); skala(); rysuj(); setInterval(zegar, 1000);
  return { skala: skala };
};
