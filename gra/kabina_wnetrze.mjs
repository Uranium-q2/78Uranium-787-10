/* Kabina: firanki, panel zalogi przy drzwiach 1L i kolorowe swiatla; osobno kliny pod kola.
   Osobna czesc Mod787_Kabina, zeby dalo sie ja usunac bez ruszania reszty. Punkty w metrach, uklad samolotu z gry: x w lewo, y w gore, z do przodu.
   Miejsca zmierzone z siatek gry: firanki i karnisze, sciana przy 1L (z 23,143). Drzwi kokpitu zostaja z gry (uzytkownik, 2026-12-29). Firanki gry chowa chowanie.mjs, siatek gry nie kopiujemy. */
import { TYLKO_LEWY, podpis } from './dodatki_modelu.mjs';
const G = '&gt;', E = '&lt;', PI = Math.PI;
const nowa = (name, mat) => ({ name, mat, P: [], N: [], U: [], X: [] });
const kr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], od = (a, b) => a.map((x, i) => x - b[i]);
const tr = (c, i, j, k) => { const n = kr(od(c.P[j], c.P[i]), od(c.P[k], c.P[i])); if (Math.hypot(...n) < 1e-11) return; const s = c.N[i].reduce((a, x, m) => a + (x + c.N[j][m] + c.N[k][m]) * n[m], 0); c.X.push(...(s > 0 ? [i, j, k] : [i, k, j])); };
const plat = (c, pk, n, uv) => { const o = c.P.length; pk.forEach((p, i) => { c.P.push(p); c.N.push(n); c.U.push(uv ? uv[i] : [0, 0]); }); for (let i = 1; i < pk.length - 1; i++) tr(c, o, o + i, o + i + 1); };
const pudlo = (c, [x0, x1], [y0, y1], [z0, z1], bez = '') => { const s = (k, pk, n) => bez.includes(k) || plat(c, pk, n);
  s('x', [[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]], [-1, 0, 0]); s('X', [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], [1, 0, 0]);
  s('y', [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0]); s('Y', [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], [0, 1, 0]);
  s('z', [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [0, 0, -1]); s('Z', [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1]); };
const siatka = (c, W, petla) => { const o = c.P.length, n = W[0].length; W.forEach(w => w.forEach(([p, q]) => { c.P.push(p); c.N.push(q); c.U.push([0, 0]); })); for (let r = 0; r < W.length - 1; r++) for (let i = 0; i < (petla ? n : n - 1); i++) { const j = (i + 1) % n, a = o + r * n; tr(c, a + i, a + j, a + n + i); tr(c, a + j, a + n + j, a + n + i); } };
/* bryla obrotowa: srodek, os, profil [wzdluz osi, promien] */
const obr = (c, O, os, PR, NU = 24) => { const u = (os + 1) % 3, v = (os + 2) % 3; for (let i = 0; i < PR.length - 1; i++) { const [d0, r0] = PR[i], [d1, r1] = PR[i + 1], l = Math.hypot(d1 - d0, r1 - r0) || 1, s = d1 > d0 || (d1 === d0 && r1 < r0) ? 1 : -1, nr = Math.abs(d1 - d0) / l, nd = -(r1 - r0) * s / l; siatka(c, [[d0, r0], [d1, r1]].map(([d, r]) => Array.from({ length: NU }, (_, k) => { const f = k / NU * 2 * PI, p = [...O], n = [0, 0, 0]; p[os] += d; p[u] += Math.cos(f) * r; p[v] += Math.sin(f) * r; n[os] = nd; n[u] = Math.cos(f) * nr; n[v] = Math.sin(f) * nr; return [p, n]; })), true); } };
/* plytka z zaokraglonymi rogami i sfazowana krawedzia, plaszczyzna xy; zt = tyl, zp = przod (strona, na ktora sie patrzy) */
const plyta = (c, [x0, x1], [y0, y1], zt, zp, R = .012, F = .002) => { const s = Math.sign(zp - zt), ob = w => { const o = []; for (const [cx, cy, f0] of [[x1 - R, y1 - R, 0], [x0 + R, y1 - R, 1], [x0 + R, y0 + R, 2], [x1 - R, y0 + R, 3]]) for (let k = 0; k <= 5; k++) { const f = (f0 + k / 5) * PI / 2; o.push([cx + Math.cos(f) * (R - w), cy + Math.sin(f) * (R - w), Math.cos(f), Math.sin(f)]); } return o; }, w0 = ob(0), w1 = ob(F), q = .7071;
  siatka(c, [w0.map(p => [[p[0], p[1], zt], [p[2], p[3], 0]]), w0.map(p => [[p[0], p[1], zp - s * F], [p[2], p[3], 0]])], true);
  siatka(c, [w0.map(p => [[p[0], p[1], zp - s * F], [p[2] * q, p[3] * q, s * q]]), w1.map(p => [[p[0], p[1], zp], [p[2] * q, p[3] * q, s * q]])], true); plat(c, w1.map(p => [p[0], p[1], zp]), [0, 0, s]); };

/* --- firanki --- [dwa konce karnisza [x, z], y karnisza, dol] zmierzone z modelu gry */
export const FIRANKI = [
  ['Business', 'CabinBusiness_Curtain_01', [.258, 23.227], [.835, 23.227], 2.558], ['Business', 'CabinBusiness_Curtain_02', [.802, 21.297], [1.417, 21.297], 2.560], ['Business', 'CabinBusiness_Curtain_03', [-1.403, 21.297], [-.801, 21.297], 2.560], ['Business', 'CabinBusiness_Curtain_04', [.886, 8.217], [1.486, 8.052], 2.567], ['Business', 'CabinBusiness_Curtain_05', [-1.486, 8.052], [-.886, 8.217], 2.567],
  ['Premium', 'CabinPremium_Curtain_03', [-.902, 6.212], [-.902, 7.327], 2.702], ['Premium', 'CabinPremium_Curtain_04', [.902, 6.212], [.902, 7.327], 2.702], ['Premium', 'CabinPremiun_Curtain_01', [.886, 5.220], [1.513, 4.840], 2.565], ['Premium', 'CabinPremiun_Curtain_02', [-1.513, 4.840], [-.886, 5.220], 2.565],
  ['Eco_Front', 'CabinEconomy_Part_01_Curtain_01', [.847, -10.315], [.847, -9.2], 2.702], ['Eco_Front', 'CabinEconomy_Part_01_Curtain_02', [-.847, -10.315], [-.847, -9.2], 2.702], ['Eco_Rear', 'CabinEconomy_Part_02_Curtain_01', [.716, -26.896], [.975, -27.546], 2.547], ['Eco_Rear', 'CabinEconomy_Part_02_Curtain_02', [-.975, -27.546], [-.716, -26.896], 2.547]].map(([czesc, wezel, a, b, y], i) => ({ nr: i + 1, czesc, wezel, a, b, y }));
const FIR = ({ nr, a, b, y }) => { const c = nowa('T787_FI_' + nr, 'FIRANKA'), k = nowa('T787_FK_' + nr, 'METAL'), p = nowa('T787_KL_FIR_' + nr, 'POLE'), q = nowa('T787_KL_KAR_' + nr, 'POLE'), L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-t[1], t[0]];
  /* faldy co ok. 7,5 cm, przy podlodze szersze i lekko przesuniete, jak zwisajacy material */
  const NF = Math.round(L / .075), NS = NF * 8, wys = [[y - .004, .006, 0], [y - .05, .0095, .05], [y - .6, .0115, .15], [1.2, .0125, .35], [.376, .0135, .6]], gl = i => .82 + .18 * Math.sin(nr * 2.1 + i * 1.7);
  const pun = (s, [h, am, f]) => { const u = s / NS, g = am * gl(Math.floor(u * NF)), fa = 2 * PI * NF * u + f * Math.sin(u * 9 + nr), w = Math.sin(fa) * g, dw = Math.cos(fa) * g * 2 * PI * NF / L, l = Math.hypot(1, dw); return [[a[0] + t[0] * u * L + n[0] * w, h, a[1] + t[1] * u * L + n[1] * w], [(n[0] - t[0] * dw) / l, 0, (n[1] - t[1] * dw) / l]]; };
  for (const st of [1, -1]) siatka(c, wys.map(h => Array.from({ length: NS + 1 }, (_, s) => { const [P, N] = pun(s, h); return [P.map((x, i) => x + N[i] * st * .0006), N.map(x => x * st)]; })));
  const pas = (o, y0, y1, gr) => { const R = [[a, -1], [b, -1], [b, 1], [a, 1]].map(([e, s]) => [e[0] + n[0] * gr * s, e[1] + n[1] * gr * s]); plat(o, R.map(r => [r[0], y0, r[1]]), [0, -1, 0]); plat(o, R.map(r => [r[0], y1, r[1]]), [0, 1, 0]); [[0, 1, [-n[0], 0, -n[1]]], [1, 2, [t[0], 0, t[1]]], [2, 3, [n[0], 0, n[1]]], [3, 0, [-t[0], 0, -t[1]]]].forEach(([i, j, w]) => plat(o, [[R[i][0], y0, R[i][1]], [R[j][0], y0, R[j][1]], [R[j][0], y1, R[j][1]], [R[i][0], y1, R[i][1]]], w)); };
  pas(k, y - .003, y + .020, .008); pas(p, .40, y - .07, .02); pas(q, y - .065, y + .024, .024); return [c, k, p, q]; };

/* --- panel zalogi --- obraz na wbudowanym ekranie gry, w szafce nad fotelem zalogi przy 1L (uzytkownik, 2026-12-29). Szyba zmierzona w CabinBusiness_Part_Bin_Static_13: x 1,012-1,288, y 1,845-2,039, z 22,912; ramka gry wystaje do 22,907. */
export const EKRAN_KAP = 'T787_KAP';
const PANEL = () => { const Z = 22.91, [x0, x1] = [1.0125, 1.2875], [y0, y1] = [1.8455, 2.0385], e = nowa('T787_KP_EKRAN', 'KAP');
  /* patrzac do przodu lewa strona to +x */
  plat(e, [[x1, y1, Z], [x0, y1, Z], [x0, y0, Z], [x1, y0, Z]], [0, 0, -1], [[0, 0], [1, 0], [1, 1], [0, 1]]); return [e]; };

/* --- swiatla --- kazde miejsce ma trzy barwy; jasnosc barwy w strefie = jeden potencjometr. Numery od 60, bo gra uzywa do 40 (odczyt z gry). */
export const SW_START = 60, KANALY = [['BIEL', [255, 196, 142]], ['BLEKIT', [36, 74, 255]], ['BURSZTYN', [255, 96, 22]]];
/* [strefa, x, y, z, rodzaj]. Do 0.9.42 bylo 12 lamp pod sufitem nad srodkiem, wiec bylo widac pojedyncze punkty (uzytkownik, 2026-12-29). Teraz swiatlo wychodzi stamtad, gdzie sa oprawy (zmierzone w siatkach gry):
   0 = wneki nad srodkowymi schowkami (warga y 2,87, x .52-.79, luk sufitu do x 1,55): rzad w srodku skrzyni, geste co ok. 2 m, wiec na luku i siedzeniach zlewa sie w pas, najjasniejszy przy wnece;
   1 = lampy sufitowe przy drzwiach 1, 3 i 4 (panele Lights, y 2,60); przy drzwiach 2 paneli nie ma, tam srodek wysokiego sufitu;
   2 = gora bocznych schowkow, slabiej: doswietla srodkowe schowki. Lampy stoja za obudowami, bo swiatlo gry przez nie przechodzi (nie sprawdzone wprost). Kolejnosc: najpierw najwazniejsze. */
const strefa = z => z > 8 ? 0 : z > .4 ? 1 : 2, rzad = (a, b, k) => { const n = Math.ceil((b - a) / k); return Array.from({ length: n }, (_, i) => +(b - (i + .5) * (b - a) / n).toFixed(2)); }, WNEKI = [[8.5, 20.6], [-7.9, 4.5], [-22.4, -11]];
export const LAMPY = [...WNEKI.flatMap(([a, b]) => rzad(a, b, 2).map(z => [strefa(z), 0, 2.9, z, 0])), [1, 0, 2.6, 6.3, 0], ...[[1.52, 22.35], [1.74, -10.15], [1.56, -26.2]].flatMap(([x, z]) => [1, -1].map(q => [strefa(z), q * x, 2.5, z, 1])), ...WNEKI.flatMap(([a, b]) => rzad(a, b, 2.5).flatMap(z => [1, -1].map(q => [strefa(z), q * 1.9, 2.6, z, 2])))];
const RODZAJ = [['', 5, [30, 22, 22]], ['_D', 4.5, [16, 12, 12]], ['_B', 4, [13, 10, 10]]]; /* koncowka pliku, zasieg w m, natezenie w cd; na oko */
const TYP = 10; /* Cabin, obwod swiatel kabiny nr 1. Typ 13 (Ambient) dziala wedlug dokumentacji tylko w kokpicie i w kabinie nie swiecil (uzytkownik, 0.9.41) */
const nazwaSw = (i, k) => `T787_SW_${i}_${k}`;
export const swiatlaCfg = () => '[VERSION]\nmajor = 1\nminor = 0\n\n[LIGHTS]\n' + LAMPY.flatMap(([s, , , , r], i) => KANALY.map(([n], k) => [s, i, n + RODZAJ[r][0], k])).map(([s, i, n, k], nr) => `lightdef.${nr} = Name:Mod787_Kab_${i}_${n}#Type:${TYP}#Index:1#LocalPosition:0,0,0#LocalRotation:0,0,0#EffectFile:Mod787_Kab_${n}#Node:${nazwaSw(i, k)}#PotentiometerIndex:${SW_START + s * 3 + k}\n`).join('');
/* Pelny zapis efektu: bez [Library Effect], [Emitter] i [Particle] gra nie robila z niego swiatla (0.9.37-0.9.41 mialy tylko dwie ostatnie czesci). */
const zera = (k, w = '0.00, 0.00') => k.map(q => `${q}=${w}\n`).join(''), XYZ = ['X', 'Y', 'Z'];
export const swiatlaFx = () => RODZAJ.flatMap(([kon, zas, moc]) => KANALY.map(([n, k], i) => [`Mod787_Kab_${n}${kon}.fx`, `[Library Effect]\nLifetime=5\nVersion=2.00\nRadius=-1\nPriority=0\n\n[Properties]\nSpot=1\nTower=1\nMap=1\n\n[Emitter.0]\nLifetime=1.00, 1.00\nDelay=0.00, 0.00\nBounce=0.00\nLight=1\nNo Interpolate=1\nRate=1.00, 1.00\n` +
  zera([...XYZ.map(q => q + ' Emitter Velocity'), 'Drag', ...XYZ.map(q => q + ' Particle Velocity'), ...XYZ.map(q => q + ' Rotation'), ...XYZ.map(q => q + ' Offset')]) + `\n[Particle.0]\nLifetime=0.00, 0.00\nType=19\nX Scale=0.75, 0.75\nY Scale=0.75, 0.75\n` + zera(['Z Scale', ...XYZ.map(q => q + ' Scale Rate'), 'Drag', 'Color Rate', ...XYZ.map(q => q + ' Offset')]) + `Fade In=0.50, 0.50\nFade Out=0.50, 0.50\nRotation=0.00, 0.00\nStatic=1\nFace=1, 1, 1\n\n[ParticleAttributes.0]\nBlend Mode=2\nBounce=0.00\nColor Start=${k.join(', ')}, 0\nColor End=${k.join(', ')}, 0\n` + zera(['Jitter Distance', 'Jitter Time', ...XYZ.map(q => q + ' Scale Goal')], '0.00') + `\n[LightAttributes.0]\nType=omni\nSize=0.3\nRange=${zas}\nIntensity=${moc[i]}\nSoftness=1\nVolumetric=0\nScatDir=0.0\nChannelInterior=1\nChannelExterior=0\n`]));

export const kabinaCzesci = () => [...FIRANKI.flatMap(FIR), ...PANEL()];
const qy = f => [0, Math.sin(f / 2), 0, Math.cos(f / 2)];
/* Kazda z 9 grup lamp (strefa x barwa) wisi na wlasnej osi. Zgaszona zjezdza 60 m w dol, bo gra moze nie przyjac zapisu jasnosci (odczyt 0.9.41: potencjometry 60-68 staly na 1). */
export const kabinaRuch = cz => ({ pudelko: [[-2.2, .3, -28], [2.2, 3, 24.8]], klipy: Array.from({ length: 9 }, (_, g) => ({ name: 'mod787_swiatlo_' + (SW_START + g), os: 'T787_SWG_' + (SW_START + g), path: 'translation', wart: [[0, -60, 0], [0, 0, 0]] })),
  osie: [{ name: 'T787_KAB_STALE', dzieci: cz.map(c => c.name) }, ...LAMPY.flatMap(([, x, y, z], i) => KANALY.map((_, k) => ({ name: nazwaSw(i, k), translation: [x, y, z], dzieci: [] }))),
    ...Array.from({ length: 9 }, (_, g) => ({ name: 'T787_SWG_' + (SW_START + g), dzieci: LAMPY.flatMap(([s], i) => s === Math.floor(g / 3) ? [nazwaSw(i, g % 3)] : []) }))] });

const ZD = "(M:Event) 'LeftSingle' scmi 0 == (M:Event) 'Lock' scmi 0 == or if{ ";
const mysz = (kod, opis) => `
			<MouseRect>
				<IMCursorsInstances>
					<IMDefault><Cursor>Hand</Cursor></IMDefault>
					<IMDrag><Cursor>Hand</Cursor></IMDrag>
				</IMCursorsInstances>
				<IMMouseFlagsInstances>
					<IMDefault>LeftSingle</IMDefault>
					<IMDrag>Lock</IMDrag>
				</IMMouseFlagsInstances>${podpis(opis)}${TYLKO_LEWY}
				<CallbackCode>
					<IMCodeInstances>
						<IMDefault>${ZD + kod} }</IMDefault>
						<IMDrag>${ZD + kod} }</IMDrag>
					</IMCodeInstances>
				</CallbackCode>
			</MouseRect>`;
const widac = kod => `
			<Visibility>
				<Parameter>
					<Code>${kod}</Code>
				</Parameter>
			</Visibility>`;
export const kabinaXml = cz => `<?xml version="1.0" encoding="utf-8"?>
<ModelInfo guid="{0d5a7c31-2b64-4f0e-8c19-787cab1a0787}" version="1.1">
	<LODS>
		<LOD minSize="0" ModelFile="Kabina787.gltf"/>
	</LODS>
	<Behaviors>
		<Include ModelBehaviorFile="Asobo_EX1\\ExteriorDefs.xml"/>
		<Component ID="T787_SWIATLA">
			<Update Frequency="10">
${Array.from({ length: 9 }, (_, i) => SW_START + i).map(n => `				(L:MOD787_SW_${n}, number) (${G}A:LIGHT POTENTIOMETER:${n}, percent over 100)`).join('\n')}
			</Update>
${Array.from({ length: 9 }, (_, i) => SW_START + i).map(n => `			<UseTemplate Name="ASOBO_GT_Anim_Template">
				<ANIM_NAME>mod787_swiatlo_${n}</ANIM_NAME>
				<ANIM_CODE>(L:MOD787_SW_${n}, number) (A:LIGHT POTENTIOMETER:${n}, percent over 100) - abs 0.06 ${E} if{ 0.01 } els{ 0.3 } (L:MOD787_SW_${n}, number) ${E} 100 *</ANIM_CODE>
				<ANIM_LENGTH>100</ANIM_LENGTH>
				<ANIM_WRAP>False</ANIM_WRAP>
			</UseTemplate>`).join('\n')}
		</Component>
${cz.map(({ name: n }) => { let m, s = '';
    if ((m = /^T787_FI_(\d+)$/.exec(n))) s = widac(`(L:MOD787_FIR_${m[1]}, number) 0.5 ${E}`);
    else if ((m = /^T787_KL_FIR_(\d+)$/.exec(n))) s = widac(`(L:MOD787_FIR_${m[1]}, number) 0.5 ${E}`) + mysz(`1 (${G}L:MOD787_FIR_${m[1]})`, 'CURTAIN: OPEN');
    else if ((m = /^T787_KL_KAR_(\d+)$/.exec(n))) s = mysz(`(L:MOD787_FIR_${m[1]}, number) 0.5 ${E} (${G}L:MOD787_FIR_${m[1]})`, 'CURTAIN: OPEN / CLOSE');
    else if (n === 'T787_KP_EKRAN') s = `
			<Material>
				<EmissiveFactor>
					<Parameter>
						<Code>(A:AMBIENT LIGHT SENSOR, Number) 1 4000 0.1 0.8 (F:MapRange)</Code>
					</Parameter>
				</EmissiveFactor>
			</Material>`;
    return s ? `		<Component ID="${n}" Node="${n}">${s}\n		</Component>\n` : ''; }).join('')}	</Behaviors>
</ModelInfo>
`;

/* --- kliny pod kola --- gumowe, z zoltymi pasami i lina miedzy para. Ziemia jak przy agregacie (gpu.mjs). Srodki kol i promienie opon zmierzone z modelu: przod z 23,165 r .505; glowne osie z -4,63 i -6,10 r .665. */
export const klinyCzesci = () => { const g = nowa('T787_KLIN_GUMA', 'GPU_GUMA'), zo = nowa('T787_KLIN_PAS', 'GPU_ZOLTY'), li = nowa('T787_KLIN_LINA', 'GPU_POMARANCZ'), ziemia = z => -4.445 + z * .0114;
  /* przekroj: od opony na zewnatrz [odleglosc od osi kola, wysokosc] */
  const klin = (x, zo_, kier, [p0, p1], W = .45) => { const PR = [[p0, 0], [p0 + .01, .02], [p1, .195], [p1 + .02, .205], [p1 + .075, .205], [p1 + .095, .195], [p1 + .17, .02], [p1 + .18, 0]], T3 = (q, X) => { const z = zo_ + kier * q[0]; return [X, ziemia(z) + q[1] + .002, z]; };
    const licz = (c, x0, x1, wys) => { const Q = PR.map((q, i) => { const a = PR[Math.max(0, i - 1)], b = PR[Math.min(PR.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [q[0] - (b[1] - a[1]) / d * wys, q[1] + (b[0] - a[0]) / d * wys]; }); for (let i = 0; i < Q.length - 1; i++) { const a = Q[i], b = Q[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [0, (b[0] - a[0]) / d, -(b[1] - a[1]) / d * kier]; plat(c, [T3(a, x0), T3(a, x1), T3(b, x1), T3(b, x0)], n); } plat(c, Q.map(q => T3(q, x0)), [-1, 0, 0]); plat(c, Q.map(q => T3(q, x1)), [1, 0, 0]); };
    licz(g, x - W, x + W, 0); for (const s of [-1, 1]) licz(zo, x + s * (W - .09) - .04, x + s * (W - .09) + .04, .003); };
  /* linka wychodzi z boku klina (bok) i omija kolo w odleglosci x */
  const lina = (x, bok, za, zb) => { const N = 14, r = .009, R = Array.from({ length: N + 1 }, (_, i) => { const u = i / N, z = za + (zb - za) * u, w = bok + (x - bok) * (1 - Math.pow(Math.abs(2 * u - 1), 6)), y = ziemia(z) + .011 + .10 * Math.pow(Math.abs(2 * u - 1), 8); return Array.from({ length: 8 }, (_, k) => { const f = k / 8 * 2 * PI; return [[w + Math.cos(f) * r, y + Math.sin(f) * r, z], [Math.cos(f), Math.sin(f), 0]]; }); }); siatka(li, R, true); };
  klin(0, 23.165, 1, [.20, .43]); klin(0, 23.165, -1, [.20, .43]); lina(.68, .44, 23.165 - .52, 23.165 + .52);
  /* glowne: srodek wozka 4,865, opony 1,30 m od siebie i 0,53 m szerokie (rozstaw z danych 787, nie z modelu). Do 0.9.44 jeden klin lezal w przerwie miedzy oponami (uzytkownik, 2026-12-29); teraz osobny pod kazda opona. */
  for (const s of [1, -1]) { for (const o of [-.65, .65]) { klin(s * 4.865 + o, -4.63, 1, [.25, .50], .30); klin(s * 4.865 + o, -6.10, -1, [.25, .50], .30); } lina(s * 6.0, s * 5.805, -6.10 - .60, -4.63 + .60); }
  return [g, zo, li]; };
export const klinyXml = cz => `<?xml version="1.0" encoding="utf-8"?>
<ModelInfo guid="{0d5a7c31-2b64-4f0e-8c19-787c0c000787}" version="1.1">
	<LODS>
		<LOD minSize="0" ModelFile="Kliny787.gltf"/>
	</LODS>
	<Behaviors>
${cz.map(({ name: n }) => `		<Component ID="${n}" Node="${n}">${widac(`(L:MOD787_KLINY, number) 0.5 ${G} (A:SIM ON GROUND, bool) and`)}
		</Component>
`).join('')}	</Behaviors>
</ModelInfo>
`;
