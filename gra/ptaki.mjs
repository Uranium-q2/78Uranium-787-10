/* Zderzenie z ptakami: stado gesi leci w silnik. Modeli ptakow z gry nie da sie wywolac z panelu samolotu (robi to tylko osobny program przez SimConnect) i nie wolno ich kopiowac, wiec gesi sa nasze.
   Uklad samolotu: x w lewo, y w gore, z do przodu. Wlot silnika zmierzony w modelu gry: x = +-9,9, y = -1,6, z = 4,7. Kiedy i co sie psuje: gra/awarie.js (zdarzenie "ptaki").
   DROGA i PRZED musza byc takie same jak w awarie.js: uderzenie po PRZED metrach. */
export const DROGA = 220, PRZED = 130;
const jd = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); }, kr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], od = (a, b) => a.map((x, i) => x - b[i]);
/* miejsce w stadzie wzgledem srodka wlotu; wlot = ptak wpada do silnika i znika za krawedzia */
const STADO = [{ p: [.35, .3, 0], wlot: 1 }, { p: [-.55, -.35, 1.6], wlot: 1 }, { p: [2.6, .9, 2.4] }, { p: [-2.7, 1.5, 3.1] }, { p: [1.3, 2.7, 4.4] }];
const SILNIK = { L: [9.9, -1.6, 4.7], R: [-9.9, -1.6, 4.7] }, N = (s, i, q) => `T787_PTAK_${s}${i}_${q}`, BARK = [.085, .06, .02];
/* ges: dlugosc ok. 0,95 m, rozpietosc ok. 1,6 m; leci w strone samolotu, wiec glowa ma mniejsze z */
function ges() {
  const nowa = () => ({ P: [], N: [], U: [], X: [] }), tr = (c, a, b, d) => { const n = kr(od(c.P[b], c.P[a]), od(c.P[d], c.P[a])); if (Math.hypot(...n) < 1e-10) return; const s = c.N[a].map((x, i) => x + c.N[b][i] + c.N[d][i]); c.X.push(...(n[0] * s[0] + n[1] * s[1] + n[2] * s[2] > 0 ? [a, b, d] : [a, d, b])); };
  /* przekroje: [z, y srodka, polszerokosc, polwysokosc] */
  const rura = (pr, NU = 14) => { const c = nowa(); pr.forEach(([z, y, a, b], i) => { const q = pr[Math.min(i + 1, pr.length - 1)], w = pr[Math.max(i - 1, 0)], sp = -((q[2] + q[3]) - (w[2] + w[3])) / 2 / ((q[0] - w[0]) || 1e-6); for (let k = 0; k < NU; k++) { const f = k / NU * 2 * Math.PI, u = Math.cos(f), v = Math.sin(f); c.P.push([a * u, y + b * v, z]); c.N.push(jd([u / Math.max(a, .004) * .01, v / Math.max(b, .004) * .01, 0]).map((x, m) => m === 2 ? sp : x)); c.N[c.N.length - 1] = jd(c.N[c.N.length - 1]); c.U.push([0, 0]); } });
    for (let i = 0; i < pr.length - 1; i++) for (let k = 0; k < NU; k++) { const m = (k + 1) % NU, o = i * NU; tr(c, o + k, o + m, o + NU + k); tr(c, o + m, o + NU + m, o + NU + k); } return c; };
  const tulow = rura([[-.2, .03, .012, .012], [-.17, .025, .06, .06], [-.08, .01, .1, .1], [.05, 0, .115, .11], [.17, .005, .095, .085], [.28, .02, .055, .045], [.38, .03, .05, .012], [.42, .03, .045, .004]]);
  const szyja = rura([[-.56, .075, .004, .004], [-.55, .076, .012, .009], [-.51, .08, .016, .015], [-.5, .082, .03, .032], [-.46, .085, .036, .038], [-.42, .08, .028, .03], [-.34, .062, .026, .028], [-.24, .042, .034, .036], [-.17, .025, .058, .058]]);
  /* skrzydlo wzgledem barku, z obu stron osobne sciany: [odleglosc, przednia krawedz z, cieciwa, y] */
  const skrz = st => { const c = nowa(), PR = [[0, -.1, .27, 0], [.2, -.14, .29, .025], [.38, -.13, .25, .03], [.55, -.07, .19, .02], [.68, .01, .1, .005], [.72, .06, .03, 0]];
    for (const g of [1, -1]) { const o = c.P.length; PR.forEach(([x, z, w, y]) => [0, .3, 1].forEach(t => { c.P.push([st * x, y + (t === .3 ? .016 : 0) + g * .003, z + w * t]); c.N.push([0, g, 0]); c.U.push([0, 0]); })); for (let i = 0; i < PR.length - 1; i++) for (let k = 0; k < 2; k++) { const a = o + i * 3 + k; tr(c, a, a + 1, a + 3); tr(c, a + 1, a + 4, a + 3); } } return c; };
  return { TULOW: [tulow, 'PTAK_BRAZ'], SZYJA: [szyja, 'PTAK_CZARNY'], SKRZ_A: [skrz(1), 'PTAK_SKRZ'], SKRZ_B: [skrz(-1), 'PTAK_SKRZ'] };
}
export const ptakiCzesci = () => { const g = ges(); return Object.keys(SILNIK).flatMap(s => STADO.flatMap((_, i) => Object.entries(g).map(([q, [c, mat]]) => ({ name: N(s, i, q), mat, P: c.P, N: c.N, U: c.U, X: c.X, st: s, i })))); };
const qz = f => [0, 0, Math.sin(f / 2), Math.cos(f / 2)], K = 13;
/* machniecie: skrzydlo od +50 do -28 stopni, w dol szybciej niz w gore; trzy fazy, zeby ptaki nie machaly rowno */
const mach = (faza, st) => Array.from({ length: K }, (_, k) => { const t = ((k / (K - 1) + faza) % 1), f = t < .42 ? Math.cos(t / .42 * Math.PI) : -Math.cos((t - .42) / .58 * Math.PI); return qz(st * (11 + 39 * f) * Math.PI / 180); });
export const ptakiRuch = () => {
  const osie = [], fazy = [[], [], []];
  for (const [s, w] of Object.entries(SILNIK)) {
    osie.push({ name: `T787_PTAKI_${s}`, translation: w, dzieci: [`T787_PTAKI_${s}_LOT`] }, { name: `T787_PTAKI_${s}_LOT`, dzieci: STADO.map((_, i) => N(s, i, 'OS')) });
    STADO.forEach(({ p }, i) => { osie.push({ name: N(s, i, 'OS'), translation: s === 'L' ? p : [-p[0], p[1], p[2]], dzieci: ['TULOW', 'SZYJA', 'BARK_A', 'BARK_B'].map(q => N(s, i, q)) });
      [['A', 1], ['B', -1]].forEach(([q, st]) => { osie.push({ name: N(s, i, 'BARK_' + q), translation: [st * BARK[0], BARK[1], BARK[2]], dzieci: [N(s, i, 'MACH_' + q)] }, { name: N(s, i, 'MACH_' + q), dzieci: [N(s, i, 'SKRZ_' + q)] }); fazy[i % 3].push({ os: N(s, i, 'MACH_' + q), path: 'rotation', wart: mach(i * .37, st) }); }); });
  }
  return { pudelko: [[-16, -6, -92], [16, 5, 142]], osie,
    klipy: [...['L', 'R'].map(s => ({ name: 'mod787_ptaki_lot_' + s, os: `T787_PTAKI_${s}_LOT`, path: 'translation', wart: [[0, 0, PRZED], [0, 0, PRZED - DROGA]] })), ...fazy.map((kanaly, i) => ({ name: 'mod787_ptaki_mach_' + i, kanaly }))] };
};
const an = (n, kod, wr) => `			<UseTemplate Name="ASOBO_GT_Anim_Template">
				<ANIM_NAME>${n}</ANIM_NAME>
				<ANIM_CODE>${kod}</ANIM_CODE>
				<ANIM_LENGTH>100</ANIM_LENGTH>
				<ANIM_WRAP>${wr}</ANIM_WRAP>
			</UseTemplate>
`;
/* polozenie liczone wprost z czasu gry, zeby ruch byl plynny; predkosc = predkosc samolotu w chwili startu zdarzenia */
const CZAS = '(E:SIMULATION TIME, seconds) (L:MOD787_PTAKI_T0, number) -', POZ = `${CZAS} (L:MOD787_PTAKI_V, number) * ${(100 / DROGA).toFixed(5)} * 0 max 100 min`;
export const ptakiXml = c => `<?xml version="1.0" encoding="utf-8"?>
<ModelInfo guid="{5e2b90c4-71af-4d36-a8e2-787b12d00787}" version="1.1">
	<LODS>
		<LOD minSize="0" ModelFile="Ptaki787.gltf"/>
	</LODS>
	<Behaviors>
		<Include ModelBehaviorFile="Asobo_EX1\\ExteriorDefs.xml"/>
		<Component ID="T787_ANIM_PTAKI">
${['L', 'R'].map(s => an('mod787_ptaki_lot_' + s, POZ, 'False')).join('')}${[0, 1, 2].map(i => an('mod787_ptaki_mach_' + i, `${CZAS} 430 * 100 %`, 'True')).join('')}		</Component>
${c.map(({ name: n, st, i }) => { const kon = STADO[i].wlot ? ((PRZED + STADO[i].p[2] + .6) / DROGA * 100).toFixed(2) : 99.5; return `		<Component ID="${n}" Node="${n}">
			<Visibility>
				<Parameter>
					<Code>(L:MOD787_PTAKI_${st}, number) 0.5 &gt; ${POZ} ${kon} &lt; and</Code>
				</Parameter>
			</Visibility>
		</Component>
`; }).join('')}	</Behaviors>
</ModelInfo>
`;
