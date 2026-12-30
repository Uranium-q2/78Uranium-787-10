/* Osobny tablet przy szybie: nasz model z uchwytem i nasz ekran (bez aplikacji w EFB gry). node gra/buduj.mjs */
import { modelDoGry } from './model_do_gry.mjs';
import { TEKST_PRZEL, TYLKO_LEWY, DZWIGNIE, ruchDzwigni, dzwigniaXml, podpis, dodatki, dodatkiXml, zrzutCzesci, zrzutXml, zrzutRuch, TEKST_SMUGA, podlogaCzesci, podlogaXml } from './dodatki_modelu.mjs';
import { ogienCzesci, ogienXml, TEKST_OGIEN } from './ogien.mjs';
import { gpuCzesci, gpuXml, TEKST_GPU } from './gpu.mjs';
import { kabelCzesci } from './kabel.mjs';
import { ptakiCzesci, ptakiRuch, ptakiXml } from './ptaki.mjs';
import { TEKST_RAT, TEKST_RATWN, ratCzesci, ratRuch, ratXml, ratLicznik } from './rat.mjs';
import { chowanie, chowanieFiranek } from './chowanie.mjs';
import { FIRANKI, EKRAN_KAP, kabinaCzesci, kabinaRuch, kabinaXml, klinyCzesci, klinyXml, swiatlaCfg, swiatlaFx } from './kabina_wnetrze.mjs';
import { wbudowany } from './buduj_wbudowany.mjs';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const TU = path.dirname(fileURLToPath(import.meta.url)), EFB = path.join(TU, '..', 'efb'), WERSJA = '0.9.72', PAK = 'mod787-efb-tablet', CEL = path.join(TU, 'paczka', PAK);
const czyt = p => fs.readFileSync(p, 'utf8');

/* CSS: wszystko pod .k787, bez zmiennych (osobne reguly na noc i dzien) */
function styl(css) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const reg = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m => [m[1].trim(), m[2].trim()]), kol = {};
  for (const [s, c] of reg) if (s === '.noc' || s === '.dzien') kol[s] = Object.fromEntries(c.split(';').filter(Boolean).map(x => x.split(':').map(y => y.trim())));
  const pre = (sel, tryb) => sel.split(',').map(s => {
    s = s.trim(); if (s === 'body') return '.k787' + tryb;
    const m = s.match(/^((?:\.(?:noc|dzien|pulpit))+)(\s+.*)?$/);
    if (m) return tryb && /noc|dzien/.test(m[1]) && !m[1].includes(tryb) ? null : '.k787' + (m[1].includes(tryb) ? '' : tryb) + m[1] + (m[2] || '');
    return '.k787' + tryb + ' ' + s;
  }).filter(Boolean).join(',');
  let o = '';
  for (let [s, c] of reg) {
    if (s in kol) continue;
    c = c.replace(/width:calc\((\d+(?:\.\d+)?)% - 8px\)/g, (a, n) => `width:${(n - 1.6).toFixed(2)}%;` + a).replace(/width:calc\((\d+(?:\.\d+)?)% - 6px\)/g, (a, n) => `width:${(n - 2.2).toFixed(2)}%;` + a);
    if (!c.includes('var(')) { o += pre(s, '').replace(/\.k787/g, '.k787.k787') + '{' + c + '}\n'; continue; }
    const zw = [], kl = []; for (const d of c.split(';')) (d.includes('var(') ? kl : zw).push(d);
    /* cala regula w obu trybach, zeby kolejnosc deklaracji zostala bez zmian */
    for (const t of ['.noc', '.dzien']) { const x = pre(s, t); if (x) o += x + '{' + c.replace(/var\((--\w+)\)/g, (_, v) => { if (!kol[t][v]) throw Error(v); return kol[t][v]; }) + '}\n'; }
  }
  return o;
}
let css = styl(czyt(path.join(EFB, 'css/efb.css')));
css += `@font-face{font-family:T787Mono;src:url("/Fonts/RobotoMono-Regular.ttf")}
mod787-tablet,mod787-tablet #t787{display:block;position:absolute;left:0;top:0;width:1024px;height:768px;overflow:hidden}
.k787.k787{position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden;background:#17191b;user-select:none}
.k787 #ekran#ekran{left:0;top:0;transform-origin:0 0}
.k787.k787 .tapeta{width:100%;height:100%}
`;
/* gra zna te czcionke tylko pod nazwa Roboto-Regular; ma w niej polskie litery, cudzyslowy i myslniki, ale nie ma strzalek, ptaszkow ani waskiej spacji */
const znaki = t => t.replace(/\\u202f/g, '\\u00a0').replace(/⌫/g, 'DEL').replace(/>‹</g, '>&lt;<').replace(/>›</g, '>&gt;<').replace(/ → /g, ' to ').replace(/▶/g, '&gt;');
const pliki = ['js/dane-startu.js', 'js/osiagi.js', 'js/simbrief.js', 'js/checklisty.js', 'js/mapa.js', 'js/przepustnica.js', 'js/fmc.js', 'js/zaladunek.js', 'js/gsxlad.js', 'js/wyjscie.js', 'js/efb.js'].map(p => czyt(path.join(EFB, p)));
const js = '/* 787-10 EFB. Darmowy dodatek, nieoficjalny, tylko do symulatora. */\n' + znaki(pliki.join('\n;\n')) + '\n;window.STYL787=' + JSON.stringify(css) + ';\n' + czyt(path.join(TU, 'karty.js')) + ';\n' + czyt(path.join(TU, 'most.js')) + ';\n' + czyt(path.join(TU, 'awarie.js')) + ';\n' + czyt(path.join(TU, 'systemy.js')) + ';\n' + czyt(path.join(TU, 'swiatlo_kabiny.js')) + '\n;' + czyt(path.join(TU, 'ekran.js')).replace(/__WERSJA__/g, WERSJA);
const js24 = js.slice(0, js.lastIndexOf('/* Ekran tabletu przy szybie')) + czyt(path.join(TU, 'ekran_tabletu.js')).replace(/__WERSJA__/g, WERSJA); new Function(js24);
fs.mkdirSync(path.join(TU, 'paczka'), { recursive: true }); fs.writeFileSync(path.join(TU, 'paczka/tablet787_na_zywo.js'), js24);
new Function(js); /* skladnia */
for (const [n, r] of [['?.', /[\w)\]]\?\.[a-zA-Z(\[]/], ['??', /\?\?/], ['var(', /[^\w]var\(--/], ['grid', /display:grid/], ['gap', /[;{"]gap:/]]) if (r.test(js)) throw Error('silnik gry tego nie zna: ' + n);

fs.rmSync(CEL, { recursive: true, force: true });
const pisz = (p, d) => { p = path.join(CEL, p); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, d); };
const KAT = 'Airliners/MOD787/Tablet/', EKRAN = 'T787_SCREEN', SA = 'SimAttachments/Instruments/Mod787_Tablet/', imp = p => `<script type="text/html" import-script="${p}"></script>\n`;
pisz('html_ui/Pages/VCockpit/Instruments/' + KAT + 'Tablet787.html', '<script type="text/html" id="MOD787_TABLET"><div id="t787"></div></script>\n' + ['/JS/dataStorage.js', '/JS/SimPlane.js', '/Pages/VCockpit/Instruments/' + KAT + 'Tablet787.js'].map(imp).join(''));
pisz('html_ui/Pages/VCockpit/Instruments/' + KAT + 'Tablet787.js', js);
pisz('html_ui/Pages/VCockpit/Instruments/' + KAT + 'Papier787.html', '<script type="text/html" id="MOD787_PAPER"><div id="p787"></div></script>\n' + ['/JS/dataStorage.js', '/JS/SimPlane.js', '/Pages/VCockpit/Instruments/' + KAT + 'Papier787.js'].map(imp).join(''));
pisz('html_ui/Pages/VCockpit/Instruments/' + KAT + 'Papier787.js', czyt(path.join(TU, 'papier.js')));
/* ta sama kartka po przypieciu na klips: osobny ekran z wlasna trescia, zeby drukarka mogla drukowac nastepna */
const klips = czyt(path.join(TU, 'papier.js')).replace(/Papier787/g, 'Klips787').replace(/MOD787_PAPER/g, 'MOD787_KLIPS').replace('mod787-paper', 'mod787-klips').replace('L:MOD787_KARTKA', 'L:MOD787_KLIPS').replace("p = SimVar.GetSimVarValue('L:MOD787_PAPIER', 'number') || 0", 'p = 40').replace("GetStoredData('mod787_kartka')", "GetStoredData('mod787_klips')");
if (/kartka|PAPIER|PAPER/.test(klips.replace(/\/\*.*?\*\//g, ''))) throw Error('klips: zostala czesc drukarki'); new Function(klips);
pisz('html_ui/Pages/VCockpit/Instruments/' + KAT + 'Klips787.js', klips); pisz('html_ui/Pages/VCockpit/Instruments/' + KAT + 'Klips787.html', '<script type="text/html" id="MOD787_KLIPS"><div id="p787"></div></script>\n' + ['/JS/dataStorage.js', '/JS/SimPlane.js', '/Pages/VCockpit/Instruments/' + KAT + 'Klips787.js'].map(imp).join(''));
/* panel zalogi w kabinie: osobny ekran w czesci Mod787_Kabina */
const kap = czyt(path.join(TU, 'swiatlo_kabiny.js')) + ';\n' + czyt(path.join(TU, 'panel_zalogi.js')); new Function(kap); for (const [n, r] of [['?.', /[\w)\]]\?\.[a-zA-Z(\[]/], ['??', /\?\?/], ['grid', /display:grid/], ['gap', /[;{"]gap:/]]) if (r.test(kap)) throw Error('silnik gry tego nie zna: ' + n);
pisz('html_ui/Pages/VCockpit/Instruments/' + KAT + 'Panel787.js', kap); pisz('html_ui/Pages/VCockpit/Instruments/' + KAT + 'Panel787.html', '<script type="text/html" id="MOD787_KAP"><div id="kap787"></div></script>\n' + ['/JS/dataStorage.js', '/JS/SimPlane.js', '/Pages/VCockpit/Instruments/' + KAT + 'Panel787.js'].map(imp).join(''));
/* dzwieki: nasze pliki WAV (narzedzia/wav.py) grane przez gre wedlug SDK (wave data sounds); w panelu html gra ich nie wypuszcza */
for (const n of ['rat', 'ratw', 'dzwonek', 'tlen', 'syk', 'drukarka', 'ptaki']) pisz(SA + `sound/mod787_${n}.wav`, fs.readFileSync(path.join(TU, `../dzwieki/mod787_${n}.wav`)));
pisz(SA + 'sound/sound.xml', `<?xml version="1.0" encoding="utf-8"?>
<SoundInfo Version="0.1">
	<SimVarSounds>
${[['ratw', 'custom_instrument_sound_02', 'Inside', 'RAT'], ['rat', 'custom_instrument_sound_01', 'Outside'], ['dzwonek', 'custom_warning_cockpit_sound_07'], ['tlen', 'custom_instrument_sound_07'], ['syk', 'custom_instrument_sound_03'], ['drukarka', 'custom_instrument_sound_08'], ['ptaki', 'custom_instrument_sound_06'], ['ptaki', 'custom_instrument_sound_05', 'Outside']].map(([n, e, sk, zm]) => `		<Sound WwiseData="false" WwiseEvent="${e}" FileName="mod787_${n}" ViewPoint="${sk || 'Inside'}" Continuous="true" LocalVar="MOD787_DZ_${zm || n.toUpperCase()}">
			<Range LowerBound="1" />
		</Sound>`).join('\n')}
	</SimVarSounds>
</SoundInfo>
`.replace(/\n/g, '\r\n'));
for (const [p, d] of wbudowany) pisz(p, d);
/* Klawisze na ramce wbudowanego EFB, ktore gra ma jako INOP. Cienkie niewidoczne pole nad kazdym klawiszem wysyla nasz sygnal i naciska oryginalny klawisz (animacja gry zostaje). Miejsca: narzedzia/klawisze_efb.mjs */
const WEZ = [1.15, 1.25, 25.90], KLAW = JSON.parse(czyt(path.join(TU, '../model/gra24/klawisze.json'))), INOP = ['pgup', 'pgdn', 'xfr', 'enter', 'plus', 'minus', 'up', 'dn', 'l', 'r', 'brt', 'dim'];
const pola = ['plt', 'coplt'].flatMap(st => INOP.map(k => {
  const { M: m, min, max } = KLAW[`Btn_touchpad_${st}_${k}`], brt = k === 'brt' || k === 'dim', z = brt ? 0 : .0007, a = [min[0] - z, min[1], min[2] - z], b = [max[0] + z, max[1], max[2] + z];
  /* kierunek do pilota = os, w ktorej klawisz jest najplytszy, w strone zgodna z sasiednimi klawiszami */
  const os = [0, 1, 2].sort((x, y) => (max[x] - min[x]) - (max[y] - min[y]))[0], ref = KLAW[`Btn_touchpad_${st}_menu`].M.slice(4, 7), d = m.slice(os * 4, os * 4 + 3).reduce((s, x, i) => s + x * ref[i], 0) >= 0 ? 1 : -1;
  if (d > 0) b[os] += .0012; else a[os] -= .0012;
  const T = (v, w) => [0, 1, 2].map(r => m[r] * v[0] + m[4 + r] * v[1] + m[8 + r] * v[2] + (w ? m[12 + r] - WEZ[r] : 0)), P = [], N = [], U = [], X = [];
  for (let o = 0; o < 3; o++) for (const s of [-1, 1]) { const n = [0, 0, 0]; n[o] = s; const u = (o + 1) % 3, w = (o + 2) % 3, i = P.length; for (const [p, q] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const v = []; v[o] = s > 0 ? b[o] : a[o]; v[u] = p ? b[u] : a[u]; v[w] = q ? b[w] : a[w]; P.push(T(v, 1)); N.push(T(n)); U.push([p, q]); } X.push(...(s > 0 ? [i, i + 1, i + 2, i, i + 2, i + 3] : [i, i + 2, i + 1, i, i + 3, i + 2])); }
  return { name: `T787_KL_${st}_${k}`.toUpperCase(), st, k, P, N, U, X };
}));
const dod = dodatki(path.join(TU, '../model/gra24/systemy.json'), WEZ), M = modelDoGry(path.join(TU, '../model/gra24/tablet787.gltf'), EKRAN, [...pola, ...dod, ...kabelCzesci(path.join(TU, '../model/gra24/kabel.json'), WEZ)]);
const NAZWY_EFB = { pgup: 'EFB PAGE UP', pgdn: 'EFB PAGE DOWN', xfr: 'EFB TRANSFER', enter: 'EFB ENTER', plus: 'EFB ZOOM IN', minus: 'EFB ZOOM OUT', up: 'EFB UP', dn: 'EFB DOWN', l: 'EFB LEFT', r: 'EFB RIGHT', brt: 'EFB BRIGHTER', dim: 'EFB DIMMER' };
const klXml = pola.map(p => { const kod = `(&gt;H:MOD787_EFB_${p.st}_${p.k.toUpperCase()}) 1 (&gt;B:B787_INOP_AVIONICS_BTN_TOUCHPAD_${p.st.toUpperCase()}_${p.k.toUpperCase()}_Push)`; return `		<Component ID="${p.name}" Node="${p.name}">
			<MouseRect>
				<IMCursorsInstances>
					<IMDefault><Cursor>Hand</Cursor></IMDefault>
					<IMDrag><Cursor>Hand</Cursor></IMDrag>
				</IMCursorsInstances>
				<IMMouseFlagsInstances>
					<IMDefault>LeftSingle</IMDefault>
					<IMDrag>Lock</IMDrag>
				</IMMouseFlagsInstances>${podpis(NAZWY_EFB[p.k])}${TYLKO_LEWY}
				<CallbackCode>
					<IMCodeInstances>
						<IMDefault>${kod}</IMDefault>
						<IMDrag>${kod}</IMDrag>
					</IMCodeInstances>
				</CallbackCode>
			</MouseRect>
		</Component>
`; }).join('') + ratLicznik + dodatkiXml(dod);
pisz(SA + 'model/Tablet787.gltf', JSON.stringify(M.gltf)); pisz(SA + 'model/Tablet787.bin', M.bin); console.log('trojkaty', M.trojkaty);
const crlf = t => t.replace(/\n/g, '\r\n');
pisz(SA + 'model/Tablet787.xml', crlf(`<?xml version="1.0" encoding="utf-8"?>
<ModelInfo guid="{6b1c0f52-7d3e-4a90-9b55-78710efb0787}" version="1.1">
	<LODS>
		<LOD minSize="0" ModelFile="Tablet787.gltf"/>
	</LODS>
	<Behaviors>
		<Component ID="T787_EKRAN" Node="T787_EKRAN">
			<Material>
				<EmissiveFactor>
					<Parameter>
						<Code>(A:AMBIENT LIGHT SENSOR, Number) 1 4000 0.15 1 (F:MapRange)</Code>
					</Parameter>
				</EmissiveFactor>
			</Material>
		</Component>
${klXml}	</Behaviors>
</ModelInfo>
`));
const Z = modelDoGry(null, '', zrzutCzesci(), 'Zrzut787.bin', zrzutRuch(), { nazwa: 'mod787_zrzut', maty: TEKST_SMUGA }), SZ = 'SimAttachments/Instruments/Mod787_Zrzut/model/';
pisz(SZ + 'Zrzut787.gltf', JSON.stringify(Z.gltf)); pisz(SZ + 'Zrzut787.bin', Z.bin); pisz(SZ + 'Zrzut787.xml', crlf(zrzutXml));
const PO = modelDoGry(null, '', podlogaCzesci(), 'Podloga787.bin'), SP = 'SimAttachments/Instruments/Mod787_Podloga/model/';
/* 0.9.24: bez tekstur. Wskazanie folderu gry w texture.cfg nie dzialalo i latka wychodzila biala (uzytkownik, 2026-12-29), wiec zostaje sam kolor zmierzony jako srednia z plytek obok. */
pisz(SP + 'Podloga787.gltf', JSON.stringify(PO.gltf)); pisz(SP + 'Podloga787.bin', PO.bin); pisz(SP + 'Podloga787.xml', crlf(podlogaXml));
pisz(SA + 'panel/panel.cfg', crlf(`[VCockpit01]
size_mm = 1024,768
pixel_size = 1024,768
texture = ${EKRAN}
background_color = 0,0,0
htmlgauge00 = ${KAT}Tablet787.html, 0,0,1024,768

[VCockpit02]
size_mm = 864,960
pixel_size = 864,960
texture = T787_PAPER
background_color = 244,242,236
htmlgauge00 = ${KAT}Papier787.html, 0,0,864,960

[VCockpit03]
size_mm = 864,960
pixel_size = 864,960
texture = T787_KLIPS
background_color = 244,242,236
htmlgauge00 = ${KAT}Klips787.html, 0,0,864,960
`));
/* 787-10 z 2024: jeden plik z lista czesci wnetrza. Zostaje kokpit i cztery fotele, znika tablet gry, jego uchwyt i przyssawka, dochodzi nasz tablet. Miejsce = WEZEL z blender/tablet_do_gry24.py */
const B = 'SimObjects\\Airplanes\\Asobo_B787\\attachments\\asobo\\', cz = [['Part_Interior_Cockpit', 'Cockpit.xml', 'Cockpit'], ['Part_Interior_Cockpit_Details', 'Cockpit_Details.xml', 'Cockpit_Details'], ['Part_Seat_Cockpit_Pilot', 'Seat.xml', 'Pilot_Seat'], ['Part_Seat_Cockpit_Copilot', 'Seat.xml', 'Copilot_Seat'], ['Part_Seat_Cockpit_Rear_Left', 'Seat.xml', 'Rear_Left_Seat'], ['Part_Seat_Cockpit_Rear_Right', 'Seat.xml', 'Rear_Right_Seat']];
pisz('SimObjects/Airplanes/Asobo_B787/attachments/asobo/Function_Interior/config/attached_objects.cfg', crlf(cz.map((c, i) => `[SIM_ATTACHMENT.${i}]\nattachment_root = "${B}${c[0]}"\nattachment_file = "model\\${c[1]}"\nattach_to_model = "exterior"\nattach_to_model_minsize = 0\nalias = "${c[2]}"\n`).join('\n') + `
[SIM_ATTACHMENT.${cz.length}]
attachment_root = "SimAttachments\\Instruments\\Mod787_Tablet"
attachment_file = "model\\Tablet787.xml"
attach_to_model = "interior"
attach_to_model_minsize = 0
always_execute_associate_js = 1
always_execute_model_behavior = 1
alias = "mod787_tablet"
attach_offset = 1.15,1.25,25.90
attach_pbh = 0,0,0

[SIM_ATTACHMENT.${cz.length + 1}]
attachment_root = "SimAttachments\\Instruments\\Mod787_Podloga"
attachment_file = "model\\Podloga787.xml"
attach_to_model = "exterior"
attach_to_model_minsize = 0
always_execute_model_behavior = 1
alias = "mod787_podloga"

[SIM_ATTACHMENT.${cz.length + 2}]
attachment_root = "SimAttachments\\Instruments\\Mod787_Kabina"
attachment_file = "model\\Kabina787.xml"
attach_to_model = "exterior"
attach_to_model_minsize = 0
always_execute_associate_js = 1
always_execute_model_behavior = 1
alias = "mod787_kabina"
`));
/* drzwi, firanki, panel zalogi i swiatla kabiny */
{ const c = kabinaCzesci(), D = modelDoGry(null, '', c, 'Kabina787.bin', kabinaRuch(c)), k = 'SimAttachments/Instruments/Mod787_Kabina/'; pisz(k + 'model/Kabina787.gltf', JSON.stringify(D.gltf)); pisz(k + 'model/Kabina787.bin', D.bin); pisz(k + 'model/Kabina787.xml', crlf(kabinaXml(c))); console.log('kabina trojkaty', D.trojkaty);
  pisz(k + 'config/systems.cfg', crlf(swiatlaCfg())); for (const [n, t] of swiatlaFx()) for (const d of [k, 'SimObjects/Airplanes/Asobo_B787/common/']) pisz(d + 'effects/' + n, crlf(t)); /* drugi folder: tam trzymaja efekty dzialajace dodatki */
  pisz(k + 'panel/panel.cfg', crlf(`[VCockpit01]
size_mm = 1093,768
pixel_size = 1093,768
texture = ${EKRAN_KAP}
background_color = 0,0,0
htmlgauge00 = ${KAT}Panel787.html, 0,0,1093,768
`));
  /* firanki gry chowamy w kazdej z czterech czesci kabiny osobno; te czesci nie maja w grze wlasnego config, wiec nic nie nadpisujemy */
  for (const cze of new Set(FIRANKI.map(f => f.czesc))) { const p = 'SimObjects/Airplanes/Asobo_B787/attachments/asobo/Part_Cabin_' + cze, F = chowanieFiranek('Mod787_Firanki.bin', FIRANKI.filter(f => f.czesc === cze)); pisz(p + '/model/Mod787_Firanki.gltf', JSON.stringify(F.gltf)); pisz(p + '/model/Mod787_Firanki.bin', F.bin); pisz(p + '/config/attached_objects.cfg', crlf(`[VERSION]
major = 1
minor = 0

[MERGE_MODEL.0]
merge_file = "${p.replace(/\//g, '\\')}\\model\\Mod787_Firanki.gltf"
merge_to_model = "interior"
`)); } }
/* nakladki dzwigni i galek paliwa: wezla gra szuka tylko w modelu bezposredniego rodzica, wiec lista musi byc w czesci kokpitu, a nie obok niej (wyjasnienie tworcow: devsupport 14195). Czesc kokpitu gry nie ma wlasnej listy, wiec nic nie nadpisujemy */
pisz('SimObjects/Airplanes/Asobo_B787/attachments/asobo/Part_Interior_Cockpit/config/attached_objects.cfg', crlf('[VERSION]\nmajor = 1\nminor = 0\n\n[MERGE_MODEL.0]\nmerge_file = "SimObjects\\Airplanes\\Asobo_B787\\attachments\\asobo\\Part_Interior_Cockpit\\model\\Mod787_Kokpit.gltf"\nmerge_to_model = "interior"\n' + DZWIGNIE.map(({ nr, wezel }, i) => `
[SIM_ATTACHMENT.${i}]
attachment_root = "SimAttachments\\Instruments\\Mod787_Dzwignia_${nr}"
attachment_file = "model\\Dzwignia787.xml"
attach_to_model = "exterior"
attach_to_node = "${wezel}"
attach_to_model_minsize = 0
always_execute_model_behavior = 1
alias = "mod787_dzwignia_${nr}"
`).join('')));
const Z_PRZEL = [];
for (const { nr } of DZWIGNIE) { const c = dodatki(new URL('../model/gra24/systemy.json', import.meta.url), [0, 0, 0], nr), D = modelDoGry(null, '', c, 'Dzwignia787.bin', ruchDzwigni(nr), c.some(q => q.mat === 'PRZEL') ? (Z_PRZEL.push('Mod787_Dzwignia_' + nr), TEKST_PRZEL) : null), k = `SimAttachments/Instruments/Mod787_Dzwignia_${nr}/model/`; pisz(k + 'Dzwignia787.gltf', JSON.stringify(D.gltf)); pisz(k + 'Dzwignia787.bin', D.bin); pisz(k + 'Dzwignia787.xml', crlf(dzwigniaXml(nr, c))); }
{ const c = chowanie('Mod787_Kokpit.bin'), k = 'SimObjects/Airplanes/Asobo_B787/attachments/asobo/Part_Interior_Cockpit/model/Mod787_Kokpit'; pisz(k + '.gltf', JSON.stringify(c.gltf)); pisz(k + '.bin', c.bin); }
/* agregat i RAT na zewnatrz */
{ const c = gpuCzesci(), D = modelDoGry(null, '', c, 'Gpu787.bin', null, { nazwa: 'mod787_gpu', maty: TEKST_GPU }), k = 'SimAttachments/Instruments/Mod787_Gpu/model/'; pisz(k + 'Gpu787.gltf', JSON.stringify(D.gltf)); pisz(k + 'Gpu787.bin', D.bin); pisz(k + 'Gpu787.xml', crlf(gpuXml(c)));
  /* Do 0.9.10 GPU i RAT wisialy na liscie Part_Exterior_Airframe, ale kadlub nie jest w grze doczepiana czescia (nie ma go na zadnej liscie), wiec nikt jej nie czytal. Teraz nasza kopia listy Function_Exterior: siedem pozycji gry i nasze. Smuga paliwa (Zrzut) do 0.9.48 wisiala na liscie wnetrza i z zewnatrz jej nie bylo (uzytkownik, 2026-12-30). */
  const zew = [['Covers', 'Storage'], ['Tail'], ['Wing_Left'], ['Wing_Right'], ['Landing_Gear_Left', '', 1], ['Landing_Gear_Right', '', 1], ['Landing_Gear_Nose']];
  pisz('SimObjects/Airplanes/Asobo_B787/attachments/asobo/Function_Exterior/config/attached_objects.cfg', crlf(zew.map(([n, al, hips], i) => `[SIM_ATTACHMENT.${i}]\nattachment_root = "${B}Part_Exterior_${n}"\nattachment_file = "model\\${n}.xml"\nattach_to_model = "exterior"\nattach_to_model_minsize = 0\n${hips ? 'attach_to_node = "HIPS"\n' : ''}alias = "${al || n}"\n`).join('\n') + ['Gpu', 'Rat', 'Ptaki', 'Kliny', 'Ogien', 'Zrzut'].map((n, i) => `\n[SIM_ATTACHMENT.${zew.length + i}]\nattachment_root = "SimAttachments\\Instruments\\Mod787_${n}"\nattachment_file = "model\\${n}787.xml"\nattach_to_model = "exterior"\nattach_to_model_minsize = 0\nalways_execute_model_behavior = 1\nalias = "mod787_${n.toLowerCase()}"\n`).join(''))); }
{ const c = ratCzesci(), D = modelDoGry(null, '', c, 'Rat787.bin', ratRuch(), { nazwa: 'mod787_rat', maty: TEKST_RAT, druga: { nazwa: 'mod787_ratwn', maty: TEKST_RATWN } }), k = 'SimAttachments/Instruments/Mod787_Rat/model/'; pisz(k + 'Rat787.gltf', JSON.stringify(D.gltf)); pisz(k + 'Rat787.bin', D.bin); pisz(k + 'Rat787.xml', crlf(ratXml(c))); }
{ const c = klinyCzesci(), D = modelDoGry(null, '', c, 'Kliny787.bin'), k = 'SimAttachments/Instruments/Mod787_Kliny/model/'; pisz(k + 'Kliny787.gltf', JSON.stringify(D.gltf)); pisz(k + 'Kliny787.bin', D.bin); pisz(k + 'Kliny787.xml', crlf(klinyXml(c))); }
{ const c = ptakiCzesci(), D = modelDoGry(null, '', c, 'Ptaki787.bin', ptakiRuch()), k = 'SimAttachments/Instruments/Mod787_Ptaki/model/'; pisz(k + 'Ptaki787.gltf', JSON.stringify(D.gltf)); pisz(k + 'Ptaki787.bin', D.bin); pisz(k + 'Ptaki787.xml', crlf(ptakiXml(c))); }
{ const c = ogienCzesci(), D = modelDoGry(null, '', c, 'Ogien787.bin', null, { nazwa: 'mod787_ogien', maty: TEKST_OGIEN }), k = 'SimAttachments/Instruments/Mod787_Ogien/model/'; pisz(k + 'Ogien787.gltf', JSON.stringify(D.gltf)); pisz(k + 'Ogien787.bin', D.bin); pisz(k + 'Ogien787.xml', crlf(ogienXml())); }
/* ekrany kokpitu: uklad jak w grze, EFB i trzy MFD pod naszymi adresami */
const wt = 'Airliners/WTB787_10v2/', b7 = 'Airliners/B787_10/', nas = 'Airliners/MOD787/Ekrany/';
pisz('SimObjects/Airplanes/Asobo_B787/attachments/asobo/Part_Interior_Cockpit/panel/panel.cfg', crlf([[1920, 1425, 'Screen_PFD_1', nas + 'Pfd787.html'], [1920, 1425, 'Screen_MFD_1', nas + 'Mfd787.html?Index=1'], [1920, 1425, 'Screen_MFD_2', nas + 'Mfd787.html?Index=2'], [1946, 1580, 'Screen_MFD_3', nas + 'Mfd787.html?Index=3'], [512, 512, 'Screen_AttitudeDisplay', b7 + 'SAI/B787_10_SAI.html'], [512, 204, 'Screen_IAS', wt + 'MCP/WTB78x_MCP.html?Index=1'], [512, 204, 'Screen_HDG', wt + 'MCP/WTB78x_MCP.html?Index=2'], [512, 102, 'Screen_VSPEED', wt + 'MCP/WTB78x_MCP.html?Index=3'], [512, 204, 'Screen_ALT', b7 + 'ALT/B787_10_ALT.html'], ...[1, 2, 3].map(i => [340, 256, 'Screen_FMC_' + i, b7 + 'COM/B787_10_Com.html?Index=' + i]), [1600, 1280, 'HUD', nas + 'Hud787.html', 'hud=2,0.0,4.45,37.5,30\n'], [768, 1024, 'Screen_EFB_1,Screen_EFB_2', nas + 'Efb787.html'], [1920, 1425, 'Screen_PFD_2', nas + 'Pfd787P.html?Index=2']].map(([w, h, t, u, d = ''], i) => `[VCockpit${String(i + 1).padStart(2, '0')}]\nsize_mm=${w},${h}\npixel_size=${w},${h}\ntexture=${t}\n${d}htmlgauge00=${u}, 0,0,${w},${h}\n`).join('\n') + ['', '2'].map((n, i) => `\n[VPainting0${i + 1}]\nsize_mm=${i ? '128,32' : '512,128'}\ntexture=RegistrationNumber${n}\nlocation=exterior\npainting00=Registration/Registration.html?font_color=black, 0, 0, 2048, 512\n`).join('')));
/* kamera w kabinie, 1,65 m nad podloga za drzwiami kokpitu. Dopisuje sie do kamer gry (te maja numery 0-35). Miejsce: oczy pilota x +0,491 (lewo), y 1,506, z 25,484 */
pisz('SimObjects/Airplanes/Asobo_B787/presets/asobo/b787_10/config/cameras.cfg', crlf(`[MODULAR_MERGE]
auto = true

[CAMERADEFINITION.36]
Title = "Instrument99"
Guid = "{787CAB1A-3C5E-4F7A-9B21-0787CAB10787}"
Description = ""
Origin = "Virtual Cockpit"
MomentumEffect = 0
SnapPbhAdjust = "Swivel"
SnapPbhReturn = 0
PanPbhAdjust = "Swivel"
PanPbhReturn = 0
Track = "None"
ShowAxis = "NO"
AllowZoom = 1
InitialZoom = 0.35
SmoothZoomTime = 2
ZoomPanScalar = 1
ShowWeather = 1
XyzAdjust = 1
ShowLensFlare = 0
Category = "Cockpit"
SubCategory = "Instrument"
SubCategoryItem = "None"
PitchPanRate = 20
HeadingPanRate = 60
InitialXyz = -0.06, 0.52, -3.2
InitialPbh = -4, 0, 180
ClipMode = "Normal"
BoundingBoxRadius = 0.1
UITitle = "Cabin"
Transition = 1
XYZRate = 1.2
`));
pisz(`ContentInfo/${PAK}/thumbnail.jpg`, fs.readFileSync(path.join(TU, 'miniatura.jpg')));
/* wlasne tekstury (KTX2) z gra/tekstury: Mod787_* do naszych modeli, reszta pod sciezki gry, wiec zastepuje jej pliki o tej samej nazwie */
for (const k of fs.readdirSync(path.join(TU, 'tekstury'))) for (const f of fs.readdirSync(path.join(TU, 'tekstury', k))) for (const cel of k === 'Mod787_Przel' ? Z_PRZEL : [k]) pisz((k.startsWith('Mod787_') ? 'SimAttachments/Instruments/' : 'SimObjects/Airplanes/Asobo_B787/attachments/asobo/') + cel + '/texture/' + f, fs.readFileSync(path.join(TU, 'tekstury', k, f)));
const wsz = []; (function idz(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? idz(p) : wsz.push(p); } })(CEL);
const content = wsz.map(p => { const s = fs.statSync(p); return { path: path.relative(CEL, p).split(path.sep).join('/'), size: s.size, date: Number((BigInt(Math.floor(s.mtimeMs)) + 11644473600000n) * 10000n) }; });
/* date przekracza 2^53, ale to setki nanosekund: zaokraglenie nic nie zmienia */
pisz('layout.json', JSON.stringify({ content }, null, 2));
const suma = content.reduce((a, x) => a + x.size, 0);
pisz('manifest.json', JSON.stringify({ dependencies: [], content_type: 'AIRCRAFT', title: '78Uranium 787-10', manufacturer: '', creator: 'Uranium-q2', package_version: WERSJA, minimum_game_version: '1.5.0', export_type: 'Community', builder: 'Microsoft Flight Simulator 2024', package_order_hint: 'CUSTOM_SIMOBJECTS', release_notes: { neutral: { LastUpdate: '', OlderHistory: '' } }, total_package_size: String(suma).padStart(20, '0') }, null, 2));
console.log(CEL, '\n', content.map(x => x.path + ' ' + x.size).join('\n '));
