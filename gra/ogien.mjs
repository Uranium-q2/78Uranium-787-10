/* Widoczny pozar silnika (uzytkownik, 2026-12-29 i 30): pomaranczowe plomienie z wylotu i dlugi czarny dym. Swieci tak dlugo, jak gra uwaza silnik za plonacy (ENG ON FIRE), wiec gasnie sam po butli albo naprawie.
   Klatki sa nasze (narzedzia/plomienie.py: po 8 klatek). Do 0.9.47 gra nie wczytywala tekstury (zly zapis w model_do_gry.mjs), wiec zamiast ognia byly gole biale platy. Jasnosc osobna na dzien i na reszte doby (na oko), dym wlasny: w locie ciagnie sie za silnikiem, na postoju idzie w gore.
   Miejsce: mocowanie silnika w modelu gry [+-10; -1,61; 3,25]; tylna krawedz oslony wentylatora ok. z -0,9 (promien 1,45), dysza ok. z -3. */
const SIL = { L: [10, 1], R: [-10, 2] }, OS = -1.61, KL = 8, TEMPO = 16, DYM_TEMPO = 11;
/* platy: [kat na obwodzie (0 = gora), promien, z poczatku, dlugosc, szerokosc, przesuniecie klatki]. Ogien idzie z tylu, z wylotu do tylu (uzytkownik, 2026-12-29): srodek z dyszy, reszta z pierscienia wentylatora tuz za oslona */
const PLATY = [[180, .15, -2.7, 7, 2.3, 4], [60, .35, -2.6, 6, 2, 2], [300, .35, -2.6, 5.6, 2, 6], [200, .95, -1.2, 5, 1.7, 0], [240, 1, -1.2, 4.2, 1.5, 3], [150, .95, -1.2, 4.6, 1.6, 5], [285, 1, -1.2, 3.5, 1.4, 1], [100, 1, -1.2, 3.8, 1.4, 7]];
/* dym: [dlugosc, szerokosc na poczatku i na koncu, wznoszenie] w locie i na postoju */
const DYMY = { LOT: [52, .95, 5, 1.6], ZIEMIA: [17, .95, 4.4, 15] }, DYM_POL = 12;
export const TEKST_OGIEN = ['OGIEN', 'OGIEN_NOC', 'DYM'];
export function ogienCzesci() {
  const w = [], klatka = (f, dym) => [f % 4 / 4, Math.floor(f / 4) / 4 + (dym ? .5 : 0)];
  for (const [s, [x0]] of Object.entries(SIL)) {
    for (const [pora, mat] of [['D', 'OGIEN'], ['N', 'OGIEN_NOC']]) for (let k = 0; k < KL; k++) { const c = { name: `T787_OGIEN_${s}_${pora}${k}`, mat, P: [], N: [], U: [], X: [] };
      for (const [kat, r, z, dl, sz, prz] of PLATY) { const a = (s === 'L' ? kat : -kat) * Math.PI / 180, e = [Math.sin(a), Math.cos(a)], [u0, v0] = klatka((k + prz) % KL);
        /* dwa skrzyzowane platy: styczny i promieniowy, oba widoczne z dwoch stron */
        for (const o of [[e[1], -e[0]], e]) for (const st of [1, -1]) { const i = c.P.length, n = [o[1] * st, -o[0] * st, 0], POL = 4;
          for (let q = 0; q <= POL; q++) { const t = q / POL, wych = .10 * t * t * dl; for (const p of [-1, 1]) { c.P.push([x0 + e[0] * (r + wych) + o[0] * p * sz / 2, OS + e[1] * (r + wych) + o[1] * p * sz / 2 + .12 * t * t * dl, z - t * dl]); c.N.push(n); c.U.push([u0 + (p + 1) / 8 * .98 + .0025, v0 + (1 - t) * .248 + .001]); } }
          for (let q = 0; q < POL; q++) { const m = i + q * 2; c.X.push(...(st > 0 ? [m, m + 1, m + 2, m + 1, m + 3, m + 2] : [m, m + 2, m + 1, m + 1, m + 2, m + 3])); } } }
      w.push(c); }
    for (const [stan, [dl, s0, s1, wzn]] of Object.entries(DYMY)) for (let k = 0; k < KL; k++) { const c = { name: `T787_DYM_${s}_${stan}_${k}`, mat: 'DYM', P: [], N: [], U: [], X: [] };
      [0, 60, 120].forEach((kat, nr) => { const a = kat * Math.PI / 180, [u0, v0] = klatka((k + nr * 3) % KL, true);
        /* srodek smugi: na postoju szybko skreca do gory; platy stoja w poprzek toru, zeby z boku nie byly cienka kreska */
        const tor = t => stan === 'LOT' ? [OS + .3 + wzn * t * t, -3.2 - dl * t] : [OS + .3 + wzn * Math.pow(t, 1.5), -3.2 - dl * (1 - Math.pow(1 - t, 2)) * .45];
        for (const st of [1, -1]) { const i = c.P.length;
          for (let q = 0; q <= DYM_POL; q++) { const t = q / DYM_POL, [y, z] = tor(t), [y1, z1] = tor(Math.min(1, t + .01)), [y2, z2] = tor(Math.max(0, t - .01)), l = Math.hypot(y1 - y2, z1 - z2), ty = (y1 - y2) / l, tz = (z1 - z2) / l, sz = s0 + (s1 - s0) * Math.pow(t, .7);
            for (const p of [-1, 1]) { const g = Math.sin(a) * p * sz; c.P.push([x0 + Math.cos(a) * p * sz, y - tz * g, z + ty * g]); c.N.push([0, 1, 0]); c.U.push([u0 + (p + 1) / 8 * .98 + .0025, v0 + (1 - t) * .248 + .001]); } }
          for (let q = 0; q < DYM_POL; q++) { const m = i + q * 2; c.X.push(...(st > 0 ? [m, m + 1, m + 2, m + 1, m + 3, m + 2] : [m, m + 2, m + 1, m + 1, m + 2, m + 3])); } } });
      w.push(c); }
  }
  return w;
}
const PALI = n => `(A:ENG ON FIRE:${n}, Bool) (L:MOD787_ZGASZONY_${n}, number) 0 == and`, NOC = '(E:TIME OF DAY, enum) 1 == !', LOT = '(A:AIRSPEED TRUE, knots) 40 &gt;';
const czesc = (nazwa, warunek, tempo, k) => `		<Component ID="${nazwa}" Node="${nazwa}">
			<Visibility>
				<Parameter>
					<Code>${warunek} if{ (E:SIMULATION TIME, second) ${tempo} * flr ${KL} % ${k} == } els{ 0 }</Code>
				</Parameter>
			</Visibility>
		</Component>
`;
export const ogienXml = () => `<?xml version="1.0" encoding="utf-8"?>
<ModelInfo guid="{0d5a7c37-2b64-4f0e-8c19-787a27a00787}" version="1.1">
	<LODS>
		<LOD minSize="0" ModelFile="Ogien787.gltf"/>
	</LODS>
	<Behaviors>
		<Include ModelBehaviorFile="Asobo_EX1\\ExteriorDefs.xml"/>
${Object.entries(SIL).map(([s, [, n]]) => Array.from({ length: KL }, (_, k) => czesc(`T787_OGIEN_${s}_D${k}`, `${PALI(n)} ${NOC} ! and`, TEMPO, k) + czesc(`T787_OGIEN_${s}_N${k}`, `${PALI(n)} ${NOC} and`, TEMPO, k)
  + czesc(`T787_DYM_${s}_LOT_${k}`, `${PALI(n)} ${LOT} and`, DYM_TEMPO, k) + czesc(`T787_DYM_${s}_ZIEMIA_${k}`, `${PALI(n)} ${LOT} ! and`, DYM_TEMPO, k)).join('')).join('')}	</Behaviors>
</ModelInfo>
`;
