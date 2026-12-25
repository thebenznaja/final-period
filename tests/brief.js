const fs = require('fs'), path = require('path');
const FP = require('./load')('art');
fs.writeFileSync(path.join(__dirname, '../docs/ART_BRIEF.md'), FP.artBrief() + '\n');
const n = Object.values(FP.ART); console.log('ภาพทั้งหมด', n.length, [1, 2, 3].map(p => n.filter(a => a.pr === p).length));
