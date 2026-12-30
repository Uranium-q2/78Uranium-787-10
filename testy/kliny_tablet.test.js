/* tablet: zalozone kliny da sie zdjac takze przy pracujacych silnikach. Pozycja jest wtedy zablokowana, a gra i tak nalicza predkosc (uzytkownik na 0.9.72: "aircraft is moving") */
const a = require('assert'), fs = require('fs'), path = require('path'), kod = fs.readFileSync(path.join(__dirname, '../efb/js/efb.js'), 'utf8');
const wytnij = (od, do_) => { const i = kod.indexOf(od), j = kod.indexOf(do_, i); a(i > 0 && j > i, od); return kod.slice(i, j); };
const V = {}, stan = {}; let kl = 0, wezwane = 0;
const GRA = { v: n => V[n] || 0, klucz: () => { wezwane++; }, druk: () => ({ gpu: () => 0, gpuUstaw: () => { wezwane++; }, gsx: () => false, kliny: () => kl, klinyUstaw: t => { kl = t ? 1 : 0; } }) };
const T = new Function('GRA', 'DRZWI', 'L', 'stan', 'W', 'gsxJest', 'klapyPanel', 'kreska', 'rysuj', 'teraz', 'hm', wytnij('var USL = [[', '/* klapy podwozia: sa tylko') + wytnij('W.ziemia = function () {', '\n  };') + '\n  };\n return { naZiemi: naZiemi, klik: function (d) { if (0) {} ' + wytnij("else if (d.usl) {", "\n") + ' } };')(GRA, [], (p, e) => e, stan, stan, () => false, () => '', () => '', () => {}, () => 0, String);
const wyl = () => / disabled/.test(/<button data-usl="kliny"[^>]*>/.exec(stan.ziemia())[0]), ust = (k, gs, trz, ziemia = 1) => { kl = k; V['GROUND VELOCITY'] = gs; V['L:MOD787_KL_TRZ'] = trz; V['SIM ON GROUND'] = ziemia; };
ust(1, 6, 1); a.strictEqual(T.naZiemi().stoi, true, 'zablokowany na klinach stoi'); a(!wyl()); a(!/moving/.test(stan.ziemia())); T.klik({ usl: 'kliny' }); a.strictEqual(kl, 0, 'zdjete przy pracujacych silnikach');
ust(1, 6, 0); a(!wyl(), 'zdjac mozna tez bez blokady'); T.klik({ usl: 'prad' }); a.strictEqual(wezwane, 0, 'reszta obslugi dalej zablokowana'); T.klik({ usl: 'kliny' }); a.strictEqual(kl, 0);
ust(0, 6, 1); a(wyl()); T.klik({ usl: 'kliny' }); a.strictEqual(kl, 0, 'w ruchu nie zalozy');
ust(1, 200, 0, 0); a(wyl(), 'w locie nie'); T.klik({ usl: 'kliny' }); a.strictEqual(kl, 1);
ust(0, 0, 0); a(!wyl()); T.klik({ usl: 'kliny' }); a.strictEqual(kl, 1, 'na postoju zaklada');
console.log('kliny w tablecie: wszystko ok');
