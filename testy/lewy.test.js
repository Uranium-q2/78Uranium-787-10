/* Kazde nasze pole klikania w gotowej paczce ma przyjmowac tylko lewy przycisk (prawy sluzy do kamery). node testy/lewy.test.js */
const fs = require('fs'), path = require('path'), assert = require('assert'); let n = 0;
(function idz(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { idz(p); continue; } if (!p.endsWith('.xml')) continue;
  for (const [m] of fs.readFileSync(p, 'utf8').matchAll(/<MouseRect>[\s\S]*?<\/MouseRect>/g)) { n++; assert(m.includes('<Lock>False</Lock>') && m.includes('<LockFlagsTemporary>LeftSingle</LockFlagsTemporary>'), 'bez blokady: ' + p); assert(!/Right(Single|All|Release|Double)/.test(m), 'prawy: ' + p); } } })(path.join(__dirname, '../gra/paczka/mod787-efb-tablet'));
assert(n > 100, 'pol klikania: ' + n); console.log('lewy przycisk: ' + n + ' pol, wszystko ok');
