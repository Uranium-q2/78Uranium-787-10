/* Paczka testowa: czy da sie dolozyc tablet do domyslnego 787-10. node gra/buduj_test.mjs */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const TU = path.dirname(fileURLToPath(import.meta.url)), PAK = 'mod787-test-samolot', CEL = path.join(TU, 'paczka', PAK);
fs.rmSync(CEL, { recursive: true, force: true });
const pisz = (p, d) => { p = path.join(CEL, p); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, d.replace(/\n/g, '\r\n')); };
const samolot = (nazwa, baza, teks) => `[VERSION]
major = 1
minor = 0

[VARIATION]
base_container = "${baza}"

[GENERAL]
atc_type = "BOEING"
atc_model = "B78X"
editable = 1
Category = "airplane"

[FLTSIM.0]
title = "${nazwa}"
model = ""
panel = ""
sound = ""
texture = "${teks}"
kb_checklists = ""
kb_reference = ""
description = "Test: tablet w kokpicie. Nie do latania."
ui_manufacturer = "Boeing"
ui_type = "787-10 TEST"
ui_variation = "${nazwa}"
ui_typerole = "Commercial Airliner"
ui_createdby = "mod787"
atc_id = "TEST"
isAirTraffic = 0
isUserSelectable = 1
`;
/* Nasz tablet: model ma juz w sobie miejsce i kat przy szybie, liczone od czesci kokpitu cockpit_light_l, dlatego przesuniecie i obrot sa zerowe.
   Tylko w samolotach TEST wisi tez na srodku kokpitu gotowy tablet gry. Jak widac jego, a naszego nie, to winny jest nasz model, a nie sposob dokladania. */
const czesci = () => '[VERSION]\nmajor = 1\nminor = 0\n' + [
  ['SimAttachments\\Instruments\\Mod787_Tablet\\', 'model\\Tablet787.xml', '0, 0, 0', 1, 'Tablet787'],
  ['SimAttachments\\Instruments\\Asobo_Tablet_Generic\\', 'model\\TABLET_Generic_10_9.xml', '1.33, 0.25, 0', 1.5, 'Tablet787_Pomoc']
].map((x, n) => `\n[SIM_ATTACHMENT.${n}]\nattachment_root = "${x[0]}"\nattachment_file = "${x[1]}"\nattach_to_model = "interior"\nattach_to_model_minsize = 1\nattach_to_node = "cockpit_light_l"\nattach_offset = "${x[2]}"\nattach_pbh = "0, 0, 0"\nattach_scale = ${x[3]}\nalias = "${x[4]}"\n`).join('');
const TEKS = '[fltsim]\nfallback.1=..\\..\\Asobo_B787_10\\texture\nfallback.2=..\\..\\..\\..\\texture\nfallback.3=..\\..\\..\\..\\texture\\glass\n';
const A = 'SimObjects/Airplanes/mod787_test_a/', B = 'SimObjects/Airplanes/mod787_test_b/';
pisz(A + 'aircraft.cfg', samolot('787-10 TEST A', '..\\Asobo_B787_10', 'mod')); pisz(A + 'attached_objects.cfg', czesci()); pisz(A + 'texture.mod/texture.cfg', TEKS);
const P = B + 'presets/mod787/test/config/';
pisz(B + 'common/config/aircraft.cfg', '[VERSION]\nmajor = 1\nminor = 0\n\n[VARIATION]\nbase_container = "..\\Asobo_B787_10"\n'); pisz(P + 'aircraft.cfg', samolot('787-10 TEST B', '..\\Asobo_B787_10', '')); pisz(P + 'attached_objects.cfg', czesci());
const wsz = []; (function idz(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? idz(p) : wsz.push(p); } })(CEL);
const content = wsz.map(p => { const s = fs.statSync(p); return { path: path.relative(CEL, p).split(path.sep).join('/'), size: s.size, date: Number((BigInt(Math.floor(s.mtimeMs)) + 11644473600000n) * 10000n) }; });
fs.writeFileSync(path.join(CEL, 'layout.json'), JSON.stringify({ content }, null, 2));
fs.writeFileSync(path.join(CEL, 'manifest.json'), JSON.stringify({ dependencies: [], content_type: 'AIRCRAFT', title: '787-10 test tabletu', manufacturer: 'Boeing', creator: 'mod787', package_version: '0.0.1', minimum_game_version: '1.5.0', export_type: 'Community', release_notes: { neutral: { LastUpdate: '', OlderHistory: '' } }, total_package_size: String(content.reduce((a, x) => a + x.size, 0)).padStart(20, '0') }, null, 2));
console.log(content.map(x => x.path).join('\n'));
