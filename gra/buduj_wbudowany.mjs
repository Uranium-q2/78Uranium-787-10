/* Nasze strony dla wbudowanego EFB 787-10 z 2024. Pliki dodaje do paczki gra/buduj.mjs */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const TU = path.dirname(fileURLToPath(import.meta.url)), EFB = path.join(TU, '..', 'efb');
const czyt = p => fs.readFileSync(p, 'utf8');
/* z CSS tylko czesc ekranu, wszystko pod #mod787, zeby nie ruszac stron gry */
let css = czyt(path.join(EFB, 'wbudowany/efb.css')); css = css.slice(css.indexOf('/* ekran */')).replace(/\/\*[\s\S]*?\*\//g, '');
const kf = css.match(/@keyframes mig\{50%\{opacity:0\}\}/)[0]; css = css.replace(kf, '');
css = css.replace(/([^{}]+)\{([^{}]*)\}/g, (_, s, c) => s.trim().split(',').map(x => '#mod787 ' + x.trim()).join(',') + '{' + c + '}\n') + kf.replace(/mig/g, 'mig');
css = `#mod787{position:absolute;left:0;top:0;width:768px;height:1024px;overflow:hidden;background:#000;z-index:50;font-family:Roboto-Regular,Arial,sans-serif;pointer-events:auto}
#mod787 *{box-sizing:border-box;margin:0;padding:0}
#mod787 button{font:inherit;color:inherit;border-radius:0;min-width:0;min-height:0;letter-spacing:0;text-transform:none}
#mod787 #skl{position:absolute;left:0;top:0;width:632px;height:843px;transform-origin:0 0;transform:scale(1.21519)}
` + css + `
#mod787 #ekr#ekr{left:0;top:0;right:auto;bottom:auto;width:632px;height:843px;border:0;line-height:normal}
/* w stylu gry ramka po najechaniu na listy i pola jest zapisana z bledem i nigdy sie nie pokazuje */
.boeing-efb-dropdown-button:not(.boeing-efb-dropdown-button-disabled):hover,.boeing-efb-textfield-button:not(.boeing-efb-textfield-button-disabled):hover{outline:3px solid #ff00ff}
.boeing-efb-dropdown-button.boeing-efb-dropdown-item:not(.boeing-efb-dropdown-button-disabled):hover{outline-offset:-3px}
.boeing-efb-button.boeing-efb-button:not(.boeing-efb-button-disabled):active,.boeing-efb-button.klk787.klk787,.boeing-efb-dropdown-button.boeing-efb-dropdown-button:not(.boeing-efb-dropdown-button-disabled):active,.boeing-efb-dropdown-button.klk787.klk787,#mod787kb button:active,#mod787kb button.klk787{background:#000;color:#1d8fd0;border-color:#006fae;outline-color:#006fae}
#mod787kb{position:absolute;box-sizing:border-box;left:130px;top:628px;width:505px;height:372px;background:#000;border:2px solid #006fae;z-index:40;font-family:Roboto-Regular,Arial,sans-serif;color:#fff}
#mod787kb div{position:absolute;left:12px;top:6px;font-size:20px;line-height:26px}
#mod787kb button{position:absolute;height:52px;margin:0;padding:0;border:0;border-radius:0;min-width:0;min-height:0;background:#585858;color:#fff;font:500 22px Roboto-Regular,Arial,sans-serif;outline:3px solid #000}
#mod787kb button.m{font-size:19px}
#mod787kb button:hover{outline-color:#ff00ff;z-index:2}`;
const js = 'window.EFBWGRA=true;\n' + ['js/osiagi.js', 'js/checklisty.js', 'js/mapa.js', 'wbudowany/efb.js'].map(p => czyt(path.join(EFB, p))).join('\n;\n') + '\n;window.STYL787W=' + JSON.stringify(css) + ';\n' + czyt(path.join(TU, 'kursor.js')) + '\n;' + czyt(path.join(TU, 'klawiatura.js')) + '\n;' + czyt(path.join(TU, 'karty.js')) + '\n;' + czyt(path.join(TU, 'wbudowany_most.js'));
new Function(js);
for (const [n, r] of [['?.', /[\w)\]]\?\.[a-zA-Z(\[]/], ['??', /\?\?/]]) if (r.test(js)) throw Error('silnik gry tego nie zna: ' + n);
/* maly plik ekranu: wczytuje oryginalny kod gry, a po nim nasz */
const imp = p => `<script type="text/html" import-script="${p}"></script>\n`, KAT = 'Pages/VCockpit/Instruments/Airliners/MOD787/Ekrany/';
/* Wlasne adresy: paczke samolotu gra dociaga z sieci i jej plik pod tym samym adresem raz wygrywal z naszym, a raz nie. Ekrany kieruje tu panel.cfg z buduj.mjs. */
const html = `<script type="text/html" id="WTB78x_EFB"><div id="Mainframe" class="efb"><div id="Electricity" state="off"></div></div></script>\n<link rel="stylesheet" href="/Pages/VCockpit/Instruments/Airliners/WTB787_10v2/EFB/EFB.css" />\n` + ['/JS/SimPlane.js', '/JS/NetBingMap.js', '/JS/dataStorage.js', '/Pages/VCockpit/Instruments/Airliners/WTb787_10v2/EFB/EFB.js', '/' + KAT + 'mod787.js'].map(imp).join('');
const zanik = czyt(path.join(TU, 'zanik.js')); new Function(zanik);
/* ekrany MFD: ten sam oryginalny kod gry, a po nim nasz kursor */
const MFD = KAT, mjs = czyt(path.join(TU, '..', 'efb', 'js', 'przepustnica.js')) + '\n;' + czyt(path.join(TU, 'przepustnica_mfd.js')) + '\n;' + czyt(path.join(TU, 'start_at.js')) + '\n;' + czyt(path.join(TU, 'kursor.js')) + '\n;' + czyt(path.join(TU, 'kursor_mfd.js')) + '\n;' + czyt(path.join(TU, 'fmc_mfd.js')) + '\n;' + czyt(path.join(TU, 'kabina.js')) + '\n;' + czyt(path.join(TU, 'lista.js')) + '\n;' + czyt(path.join(TU, 'status.js')) + '\n;' + czyt(path.join(TU, 'fd.js')) + '\n;' + zanik; new Function(mjs);
const mhtml = `<script type="text/html" id="WTB78x_MFD"><glasscockpit-highlight id="highlight"></glasscockpit-highlight><div id="Mainframe" class="mfd"><div id="Electricity" state="off"></div></div></script>\n<link rel="stylesheet" href="/Pages/VCockpit/Instruments/Airliners/WTB787_10v2/MFD/MFD.css" />\n` + ['/JS/SimPlane.js', '/JS/NetBingMap.js', '/JS/dataStorage.js', '/Pages/VCockpit/Instruments/NavSystems/Shared/Templates/Highlight/Highlight.js', '/Pages/VCockpit/Instruments/Airliners/WTb787_10v2/MFD/MFD.js', '/' + MFD + 'mod787kur.js'].map(imp).join('');
/* PFD: tak samo, oryginalny kod gry i po nim sam kursor */
const pjs = czyt(path.join(TU, 'kursor.js')) + '\n;' + czyt(path.join(TU, 'kursor_mfd.js')) + '\n;' + czyt(path.join(TU, 'fd.js')) + '\n;' + zanik; new Function(pjs);
const phtml = `<script type="text/html" id="WTB78x_PFD"><glasscockpit-highlight id="highlight"></glasscockpit-highlight><div id="Mainframe" class="pfd"><div id="Electricity" state="off"><div id="LeftSection" class="section"></div><div id="UpperSection" class="section"></div><div id="LowerSection" class="section"></div><div id="Separator"></div></div></div></script>\n<link rel="stylesheet" href="/Pages/VCockpit/Instruments/Airliners/WTB787_10v2/PFD/PFD.css" />\n` + ['/JS/SimPlane.js', '/JS/NetBingMap.js', '/JS/dataStorage.js', '/Pages/VCockpit/Instruments/NavSystems/Shared/Templates/Highlight/Highlight.js', '/Pages/VCockpit/Instruments/Airliners/WTb787_10v2/PFD/PFD.js', '/' + MFD + 'mod787pfd.js'].map(imp).join('');
/* ekran pierwszego oficera: nasz plik pfd2.js przed kodem gry, reszta taka sama */
const p2 = czyt(path.join(TU, 'pfd2.js')); new Function(p2); const iPfd = imp('/Pages/VCockpit/Instruments/Airliners/WTb787_10v2/PFD/PFD.js'); if (phtml.split(iPfd).length !== 2) throw Error('Pfd787P');
const p2html = phtml.replace(iPfd, () => imp('/' + MFD + 'mod787pfd2.js') + iPfd).replace('mod787pfd.js', 'mod787pfd2po.js');
/* HUD: oryginalny kod gry i po nim samo gaszenie bez pradu */
const hhtml = `<script type="text/html" id="WTB78x_HUD"><div id="Mainframe" class="hud"><div id="Electricity" state="off"></div></div></script>\n<link rel="stylesheet" href="/Pages/VCockpit/Instruments/Airliners/WTB787_10v2/HUD/HUD.css" />\n` + ['/JS/SimPlane.js', '/JS/NetBingMap.js', '/JS/dataStorage.js', '/Pages/VCockpit/Instruments/Airliners/WTb787_10v2/HUD/HUD.js', '/' + MFD + 'mod787hud.js'].map(imp).join('');
export const wbudowany = [['html_ui/' + MFD + 'Hud787.html', hhtml], ['html_ui/' + MFD + 'mod787hud.js', zanik], ['html_ui/' + MFD + 'Pfd787P.html', p2html], ['html_ui/' + MFD + 'mod787pfd2.js', p2], ['html_ui/' + MFD + 'mod787pfd2po.js', 'PFD2787.po();\n' + pjs], ['html_ui/' + MFD + 'Pfd787.html', phtml], ['html_ui/' + MFD + 'mod787pfd.js', pjs], ['html_ui/' + MFD + 'Mfd787.html', mhtml], ['html_ui/' + MFD + 'mod787kur.js', mjs], ['html_ui/' + KAT + 'Efb787.html', html], ['html_ui/' + KAT + 'mod787.js', js]];
