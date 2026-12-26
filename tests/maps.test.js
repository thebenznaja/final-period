/* ตรวจแผนที่: ประตูจับคู่กัน เดินถึงทุกจุด และฉากที่อ้างถึงมีจริง */
const FP = require('./load')('maps', 'act2data', 'act3data', 'act4data', 'act5data', 'story', 'act2', 'act3', 'roof', 'act4', 'act5', 'booth');
let bad = 0; const fail = m => { bad++; console.log('FAIL', m); };
for (const id in FP.MAPS) {
  const m = FP.MAPS[id], w = m.rows[0].length;
  m.rows.forEach((r, y) => r.length !== w && fail(`${id} แถว ${y} ยาว ${r.length} แทน ${w}`));
  const find = c => { for (let y = 0; y < m.rows.length; y++) { const x = m.rows[y].indexOf(c); if (x >= 0) return [x, y]; } };
  const marks = new Set(m.rows.join('').match(/[a-z0-9]/g));
  marks.forEach(c => c !== 'p' && !m.ents[c] && fail(`${id} จุด ${c} ไม่มี ents`));
  for (const c in m.ents) {
    const e = m.ents[c]; if (!find(c)) { fail(`${id} ents ${c} ไม่มีบนแผนที่`); continue; }
    if (e.type === 'door') { const t = FP.MAPS[e.to]; if (!t || t.ents[e.at]?.to !== id && t.ents[e.at]?.type !== 'save') fail(`${id}.${c} ประตูไม่จับคู่`); }
    if (e.type === 'door') { const [dx, dy] = { up: [0, 1], down: [0, -1], left: [1, 0], right: [-1, 0] }[e.side] || [0, 0], [x, y] = find(c), t = m.rows[y + dy]?.[x + dx]; if (!t || t === '#') fail(`${id}.${c} ประตูหันผิดด้าน (${e.side})`); }
    for (const k of ['scene', 'lock']) if (e[k] && /^[a-zA-Z0-9]+$/.test(e[k]) && !FP.SCENES[e[k]]) fail(`${id}.${c} ไม่มีฉาก ${e[k]}`);
    (e.group || []).forEach(g => FP.MONSTERS[g] || fail('มอนสเตอร์ ' + g));
    if (e.item && !FP.ITEMS[e.item] || e.equip && !FP.EQUIPS[e.equip]) fail('ของ ' + c);
  }
  const solid = ch => '#WDTKLQGP'.includes(ch) || ['save', 'chest', 'sign', 'npc', 'shelf'].includes(m.ents[ch]?.type);
  const door = (Object.entries(m.ents).find(([, e]) => e.type === 'door') || ['d'])[0], st = [find(door)], seen = new Set([st[0].join()]);
  while (st.length) { const [x, y] = st.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, ch = m.rows[Y]?.[X]; if (ch && !seen.has(X + ',' + Y)) { seen.add(X + ',' + Y); if (!solid(ch)) st.push([X, Y]); } } }
  for (const c in m.ents) if (!seen.has(find(c).join()) && m.ents[c].reach !== 2) fail(`${id}.${c} เดินไปไม่ถึง`);
}
/* เหตุการณ์หลักต้องเดินอ้อมไม่ได้ */
for (const [id, from, to] of [['room45', 'p', 'a'], ['hall3', 'a', 'b'], ['room43', 'a', 'h'], ['lab', 'a', 'h'], ['staff', 'a', 'k'], ['hallBig', 'a', 'k'], ['lcard', 'a', 'k']]) {
  const R = FP.MAPS[id].rows, find = c => { for (let y = 0; y < R.length; y++) { const x = R[y].indexOf(c); if (x >= 0) return [x, y]; } };
  const st = [find(from)], seen = new Set([st[0].join()]), goal = find(to).join(); let hit = false;
  while (st.length) { const [x, y] = st.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = [x + a, y + b].join(), ch = R[y + b]?.[x + a]; if (k === goal) hit = true; if (ch && !seen.has(k) && ch !== '1' && !'#WDTKLQGP'.includes(ch)) { seen.add(k); st.push([x + a, y + b]); } } }
  if (hit) fail(`${id} เดินอ้อมเหตุการณ์ไปถึง ${to} ได้`);
}
console.log('แผนที่', Object.keys(FP.MAPS).length, 'ห้อง, ผิดพลาด', bad); process.exit(bad ? 1 : 0);
