/* สร้างภาพทั้งหมดลง assets/ :  node art/build.js && python3 art/pack.py
   ภาพจริงที่วางใน art/src/<รหัส>.png จะถูกใช้แทนภาพที่วาดด้วยโค้ดเสมอ */
const fs = require('fs'), path = require('path'), L = require('./lib'), F = require('./foes'), { B, chibi } = require('./chars'), t = require('./tiles'), BG = require('./bgs').B, CG = require('./cgs'), render = require('./render');
const out = process.argv[2] || path.join(__dirname, 'out'), J = [], has = id => fs.existsSync(path.join(__dirname, 'src', id + '.png'));
const W = require('./walk'), made = new Set(W.map(j => j.name)); J.push(...W);
const add = (name, w, h, body, scale) => { if (!has(name) && !made.has(name)) J.push({ name, w, h, scale, svg: L.svg(w, h, body) }); };
for (const k in F) add('foe_' + k, 1024, 1024, F[k](), .75);
for (const k of ['teacher', 'uncle']) add('port_' + k, 1024, 1536, B[k](), .5);
for (const k of ['hero', 'rice', 'mai', 'khun']) { if (has('map_' + k)) continue; add('map_' + k, 384, 512, chibi(k), .5); for (const v of 'fsb') [0, 1, -1].forEach((s, i) => add(`map_${k}_${v}${i ? '_' + i : ''}`, 384, 512, chibi(k, v, { step: s }), .5)); }
add('map_uncle', 384, 512, chibi('uncle'), .5);
add('map_hero_z', 512, 384, L.T(500, 40, .92, chibi('hero', 'f', { sleep: 1 }), 78), .45);
for (const k in t) add(k, 512, 512, t[k](), k.startsWith('fac') ? .5 : .375);
for (const k in BG) if (k !== 'bg_room_day' && !has(k)) add(k, 1216, 832, BG[k](), 1.1);
for (const k in CG) if (!has(k)) add(k, 1536, 1024, CG[k](), .9);
render(J, out, 4).then(() => console.log(J.length + ' ภาพ'));
