/* Ozywia klawisze na ramce EFB w 787-10: node gra/buduj_klawisze.mjs
   Model ma je jako osobne czesci z animacja (Btn_touchpad_plt_pgup itd.), ale nic nie wysylaja.
   Dopisujemy je do szablonu klawiatury FMC, ktorego uzywa tylko 787 (AS01B). Reszta pliku z SDK zostaje bez zmian. */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const TU = path.dirname(fileURLToPath(import.meta.url)), PAK = 'mod787-efb-klawisze', CEL = path.join(TU, 'paczka', PAK), W = '0.1.0';
const SDK = 'C:/MSFS 2024 SDK/ModelBehaviorDefs/Asobo/Airliner/FMC.xml';
const KL = [['back', 'BACK', 'Back'], ['pgup', 'PGUP', 'Page up'], ['pgdn', 'PGDN', 'Page down'], ['xfr', 'XFR', 'Transfer'], ['enter', 'ENTER', 'Enter'], ['plus', 'ZOOM_IN', 'Zoom in'], ['minus', 'ZOOM_OUT', 'Zoom out'], ['up', 'UP', 'Up'], ['dn', 'DOWN', 'Down'], ['l', 'LEFT', 'Left'], ['r', 'RIGHT', 'Right'], ['brt', 'BRT', 'Brighter'], ['dim', 'DIM', 'Dimmer']];
let x = fs.readFileSync(SDK, 'latin1').replace(/\r\n/g, '\n');
const kl = s => KL.map(([n, z, t]) => `\t\t<UseTemplate Name="MOD787_EFB_Klawisz">\n\t\t\t<EFB_WEZEL>Btn_touchpad_${s}_${n}</EFB_WEZEL>\n\t\t\t<EFB_ZDARZENIE>MOD787_EFB_${s}_${z}</EFB_ZDARZENIE>\n\t\t\t<EFB_OPIS>EFB ${t}</EFB_OPIS>\n\t\t</UseTemplate>\n`).join('');
const nowe = `\t<Template Name="MOD787_EFB_Klawisz">
\t\t<Component ID="#EFB_WEZEL#" Node="#EFB_WEZEL#">
\t\t\t<UseTemplate Name="ASOBO_GT_Push_Button">
\t\t\t\t<ANIM_NAME>#EFB_WEZEL#</ANIM_NAME>
\t\t\t\t<TOOLTIPID>#EFB_OPIS#</TOOLTIPID>
\t\t\t\t<WWISE_EVENT_1>fmc_push_button_on</WWISE_EVENT_1>
\t\t\t\t<WWISE_EVENT_2>fmc_push_button_off</WWISE_EVENT_2>
\t\t\t\t<NORMALIZED_TIME_1>0.1</NORMALIZED_TIME_1>
\t\t\t\t<NORMALIZED_TIME_2>0.5</NORMALIZED_TIME_2>
\t\t\t\t<LEFT_SINGLE_CODE>(&gt;H:#EFB_ZDARZENIE#)</LEFT_SINGLE_CODE>
\t\t\t</UseTemplate>
\t\t</Component>
\t</Template>
\t<Template Name="MOD787_EFB_Ramka_plt">
${kl('plt')}\t</Template>
\t<Template Name="MOD787_EFB_Ramka_coplt">
${kl('coplt')}\t</Template>
`;
const zn = '\t<Template Name="ASOBO_FMC_AS01B">\n'; if (x.split(zn).length !== 2) throw Error('szablon 787 w SDK wyglada inaczej');
const i = x.indexOf(zn), k = x.indexOf('\t</Template>\n', i);
x = x.slice(0, i) + nowe + x.slice(i, k) + `\t\t<Condition Check="ID" Match="1">\n\t\t\t<True>\n\t\t\t\t<UseTemplate Name="MOD787_EFB_Ramka_plt"/>\n\t\t\t\t<UseTemplate Name="MOD787_EFB_Ramka_coplt"/>\n\t\t\t</True>\n\t\t</Condition>\n` + x.slice(k);
fs.rmSync(CEL, { recursive: true, force: true });
const pisz = (p, d) => { p = path.join(CEL, p); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, d); };
pisz('ModelBehaviorDefs/Asobo/Airliner/FMC.xml', Buffer.from(x.replace(/\n/g, '\r\n'), 'latin1')); pisz(`ContentInfo/${PAK}/thumbnail.jpg`, fs.readFileSync(path.join(TU, 'miniatura.jpg')));
const wsz = []; (function idz(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? idz(p) : wsz.push(p); } })(CEL);
const content = wsz.map(p => { const s = fs.statSync(p); return { path: path.relative(CEL, p).split(path.sep).join('/'), size: s.size, date: Number((BigInt(Math.floor(s.mtimeMs)) + 11644473600000n) * 10000n) }; });
pisz('layout.json', JSON.stringify({ content }, null, 2));
pisz('manifest.json', JSON.stringify({ dependencies: [], content_type: 'MISC', title: '787-10 EFB Bezel Keys', manufacturer: '', creator: 'mod787', package_version: W, minimum_game_version: '1.5.0', export_type: 'Community', builder: 'Microsoft Flight Simulator 2024', package_order_hint: 'MISC', release_notes: { neutral: { LastUpdate: '', OlderHistory: '' } }, total_package_size: String(content.reduce((a, y) => a + y.size, 0)).padStart(20, '0') }, null, 2));
console.log(content.map(y => y.path + ' ' + y.size).join('\n'));
