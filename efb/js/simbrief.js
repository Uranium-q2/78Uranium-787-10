/* Import planu z SimBriefa. Pobiera ostatni plan po numerze pilota albo nazwie. */
(function (g) {
  function t(x) { return x === null || x === undefined || typeof x === 'object' ? '' : String(x); }
  function n(x) { var v = parseFloat(t(x)); return isNaN(v) ? 0 : v; }
  function lista(x) { return Array.isArray(x) ? x : x && typeof x === 'object' ? [x] : []; }
  function czas(x) { /* sekundy, HH:MM:SS albo data ISO -> sekundy od polnocy / trwania */
    x = t(x); var m;
    if ((m = x.match(/T(\d\d):(\d\d)/))) return m[1] * 3600 + m[2] * 60;
    if ((m = x.match(/^(\d+):(\d\d):(\d\d)$/))) return m[1] * 3600 + m[2] * 60 + +m[3];
    var v = parseInt(x, 10); return isNaN(v) ? 0 : v > 1e8 ? v % 86400 : v;
  }
  /* pelny tekst OFP: SimBrief daje go jako HTML z <pre>; zostawiamy sam tekst, bez znacznikow */
  function ofp(x) {
    var z = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', deg: '\u00b0' };
    return t(x).replace(/\r/g, '').replace(/<(script|style)[\s\S]*?<\/\1>/gi, '').replace(/<br\s*\/?>(?!\n)/gi, '\n').replace(/<br\s*\/?>/gi, '').replace(/<\/(div|p|pre|h\d|tr)>(?!\n)/gi, '\n').replace(/<[^>]*>/g, '')
      .replace(/&#(\d+);/g, function (_, n) { return String.fromCharCode(+n); }).replace(/&(\w+);/g, function (a, n) { return z[n] === undefined ? a : z[n]; }).replace(/[ \t]+\n/g, '\n').replace(/\n{4,}/g, '\n\n\n').replace(/^\n+|\s+$/g, '').slice(0, 200000);
  }
  function lotnisko(a) {
    return { lat: n(a.pos_lat), lon: n(a.pos_long), icao: t(a.icao_code), nazwa: t(a.name), elew: n(a.elevation), pas: t(a.plan_rwy), metar: t(a.metar), taf: t(a.taf) };
  }
  function czytaj(j) {
    var f = t(j.params.units).toLowerCase().indexOf('lb') === 0 ? 1 / 2.2046226 : 1, w = j.weights, p = j.fuel, c = j.times, o = j.general;
    function kg(x) { return Math.round(n(x) * f); }
    var nav = Array.isArray(j.navlog) ? j.navlog : lista(j.navlog && j.navlog.fix), alt = lista(j.alternate)[0];
    var tlr = {};
    try { /* dlugosci pasow, jesli plan ma wlaczona analize pasow */
      ['takeoff', 'landing'].forEach(function (k) {
        lista(j.tlr && j.tlr[k] && j.tlr[k].runway).forEach(function (r) { tlr[k + t(r.identifier)] = n(r.length_tora || r.length_lda || r.length); });
      });
    } catch (e) {}
    return {
      lot: t(o.icao_airline) + t(o.flight_number), znak: t(j.atc && j.atc.callsign), typ: t(j.aircraft.icaocode || j.aircraft.icao_code), rej: t(j.aircraft.reg),
      airac: t(j.params.airac), wyg: t(j.params.time_generated),
      z: lotnisko(j.origin), d: lotnisko(j.destination), a: alt ? lotnisko(alt) : null,
      fl: Math.round(n(o.initial_altitude) / 100), stopnie: t(o.stepclimb_string), ci: t(o.costindex), dyst: n(o.route_distance), wiatr: n(o.avg_wind_comp),
      trasa: t(o.route), sid: t(o.sid_ident), star: t(o.star_ident), sidT: t(o.sid_trans), starT: t(o.star_trans),
      odlot: czas(c.sched_out), start: czas(c.sched_off), przylot: czas(c.sched_in), wPow: czas(c.est_time_enroute), blok: czas(c.est_block),
      pal: { kol: kg(p.taxi), trasa: kg(p.enroute_burn), nieprz: kg(p.contingency), zapas: kg(p.alternate_burn), rez: kg(p.reserve), dod: kg(p.extra), blok: kg(p.plan_ramp) },
      oew: kg(w.oew), pax: n(w.pax_count_actual || w.pax_count), paxKg: n(w.pax_weight) * f, cargo: kg(w.cargo), zfw: kg(w.est_zfw), tow: kg(w.est_tow), ldw: kg(w.est_ldw),
      tlr: tlr, ofp: ofp(j.text && j.text.plan_html),
      notam: lista(j.notams).map(function (x) { return { gdzie: t(x.icao_id), nr: t(x.notam_id), od: t(x.notam_effective_dtg), do: t(x.notam_expire_dtg), txt: t(x.notam_text).slice(0, 900) }; }).filter(function (x) { return x.txt; }).slice(0, 250),
      pkt: nav.map(function (x) {
        return { lat: n(x.pos_lat), lon: n(x.pos_long), id: t(x.ident), ty: t(x.type), sp: t(x.is_sid_star) === '1' ? 1 : 0, dr: t(x.via_airway), st: t(x.stage), ft: n(x.altitude_feet), nm: n(x.distance), cz: czas(x.time_total), pal: kg(x.fuel_plan_onboard),
          wd: n(x.wind_dir), ws: n(x.wind_spd), oat: n(x.oat), gnd: n(x.ground_height), kurs: n(x.track_mag) };
      })
    };
  }
  function pobierz(id) {
    var par = /^\d+$/.test(id) ? 'userid=' : 'username=';
    return fetch('https://www.simbrief.com/api/xml.fetcher.php?' + par + encodeURIComponent(id) + '&json=v2').then(function (r) {
      return r.json().then(function (j) {
        if (!j || !j.origin) { var e = new Error(t(j && j.fetch && j.fetch.status) || 'HTTP ' + r.status); e.simbrief = true; throw e; }
        return czytaj(j);
      });
    });
  }
  /* wymyslony lot do obejrzenia tabletu bez konta */
  function probny() {
    var p = [['EPWA', '', 'CLB', 361, 0, 0, 58900], ['SOXER', 'DCT', 'CLB', 17000, 38, 420, 55800], ['TOC', 'DCT', 'CRZ', 36000, 92, 1260, 52900], ['BOKSU', 'DCT', 'CRZ', 36000, 96, 2010, 51500], ['PETIL', 'DCT', 'CRZ', 36000, 260, 3990, 48000],
      ['GUNPA', 'DCT', 'CRZ', 36000, 520, 7890, 41000], ['RATSU', 'DCT', 'CRZ', 38000, 640, 12700, 32800], ['EMBLA', 'DCT', 'CRZ', 38000, 710, 18050, 23700], ['TOD', 'DCT', 'CRZ', 38000, 480, 21700, 17500], ['TEST1', 'DCT', 'DSC', 14000, 82, 22500, 17150], ['KXXX', '', 'DSC', 20, 48, 23400, 16600]];
    return { probny: true, ofp: '[ SAMPLE OFP - NOT A REAL PLAN ]\n\nTEST787    28DEC26    EPWA-KXXX    B78X SP-TST    CI 60\n\n                    FUEL    TIME\nTRIP      KXXX     42300    0630\nCONT                2100    0020\nALTN      KYYY      4800    0042\nFINRES              2900    0030\nEXTRA               6800    0105\nTAXI                 500\n--------------------------------\nBLOCK              59400\n\nROUTE\nEPWA/29 SOXER DCT BOKSU DCT PETIL DCT GUNPA DCT RATSU DCT\nEMBLA DCT TEST1 KXXX/22', lot: 'TEST787', znak: 'TEST787', typ: 'B78X', rej: 'SP-TST', airac: '----', wyg: '',
      z: { lat: 52.17, lon: 20.97, icao: 'EPWA', nazwa: 'Warsaw (sample)', elew: 361, pas: '29', metar: 'EPWA 010000Z 28014KT 9999 FEW030 08/03 Q1009', taf: 'TAF EPWA 010000Z 0100/0124 28012KT 9999 SCT030 TEMPO 0106/0112 29015G27KT 5000 SHRA' },
      d: { lat: 40.6, lon: -73.8, icao: 'KXXX', nazwa: 'Test City (sample)', elew: 20, pas: '22', metar: 'KXXX 010000Z 20016G24KT 4SM -RA OVC020 11/09 A2982', taf: 'TAF KXXX 010000Z 0100/0206 20015KT P6SM OVC025' },
      a: { lat: 42.4, lon: -71, icao: 'KYYY', nazwa: 'Alternate (sample)', elew: 100, pas: '27', metar: 'KYYY 010000Z 24008KT 10SM SCT045 10/04 A2990', taf: '' },
      fl: 360, stopnie: 'EPWA/0360/RATSU/0380', ci: '60', dyst: 2966, wiatr: -28, trasa: 'SOXER DCT BOKSU DCT PETIL DCT GUNPA DCT RATSU DCT EMBLA DCT TEST1', sid: '', star: '',
      odlot: 36000, start: 37200, przylot: 61500, wPow: 23400, blok: 25500, pal: { kol: 500, trasa: 42300, nieprz: 2100, zapas: 4800, rez: 2900, dod: 6800, blok: 59400 },
      oew: 135500, pax: 280, paxKg: 80, cargo: 11600, zfw: 169500, tow: 228400, ldw: 186100, tlr: { takeoff29: 9186 },
      notam: [{ gdzie: 'EPWA', nr: 'TEST1/26', od: '', do: '', txt: 'SAMPLE: TWY A4 CLSD DUE TO WIP.' }, { gdzie: 'KXXX', nr: 'TEST2/26', od: '', do: '', txt: 'SAMPLE: RWY 04L/22R CLSD.' }],
      pkt: p.map(function (x, i) { return { lat: [52.17, 52.9, 53.6, 54.1, 55.6, 57.2, 57, 53.8, 47.5, 42.3, 40.6][i], lon: [20.97, 20.2, 18.1, 15.6, 8.5, -7, -26, -45, -62, -71.8, -73.8][i], id: x[0], dr: x[1], st: x[2], ft: x[3], nm: x[4], cz: x[5], pal: x[6], wd: 270, ws: x[3] > 30000 ? 52 : 15, oat: Math.round(15 - x[3] * 0.00198), gnd: 0, kurs: 285 }; }) };
  }
  g.SIMBRIEF = { pobierz: pobierz, czytaj: czytaj, probny: probny };
})(typeof window !== 'undefined' ? window : globalThis);
