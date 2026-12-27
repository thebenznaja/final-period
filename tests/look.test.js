/* ทุกสกิลต้องมีฉากหลังของตัวเอง และไม่ซ้ำกันในคณะ:  node tests/look.test.js */
const s = require('fs').readFileSync(require('path').join(__dirname, '../fx/grand.js'), 'utf8'), L = {}; let bad = 0;
for (const [, f, n, k] of s.matchAll(/\b(pe|ar|sc|md|en|mu)(\d+): \['(\w+)'/g)) { const o = L[f] ||= {}; if (o[k]) { bad++; console.log('ซ้ำ', f + o[k], f + n, k); } o[k] = n; if (!new RegExp(`\\n  ${k}\\(c, S`).test(s)) { bad++; console.log('ไม่มีฉาก', k); } }
for (const f in L) { const n = Object.keys(L[f]).length; if (n !== 13) { bad++; console.log(f, 'มี', n); } } console.log(bad ? 'ผิดพลาด ' + bad : 'ผ่าน ทุกคณะ 13 ท่าไม่ซ้ำฉาก'); process.exitCode = bad ? 1 : 0;
