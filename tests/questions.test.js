/* ตรวจคลังคำถาม: ครบ 4 ตัวเลือก ไม่ซ้ำ และโจทย์เลขสุ่มถูกต้องตามรูปแบบ */
const FP = require('./load')();
let n = 0, bad = 0; const seen = new Set();
const fail = (m, q) => { bad++; console.log('FAIL', m, JSON.stringify(q)); };
for (const s in FP.SUBJECTS) for (const lv of [0, 1, 2, 3, 4, 5]) {
  const pool = FP.QUESTIONS[s][lv];
  if (!pool || pool.length < 8) fail('pool เล็กเกินไป ' + s + lv, pool && pool.length);
  for (const q of pool) {
    n++;
    if (q.length < 5 || q.length > 6) fail('จำนวนช่องผิด', q);
    if (new Set(q.slice(1, 5)).size !== 4) fail('ตัวเลือกซ้ำ', q);
    if (seen.has(q[0])) fail('คำถามซ้ำ', q); seen.add(q[0]);
    if (q[0].length > 90) fail('คำถามยาวเกิน', q);
    if (Math.max(...q.slice(1, 5).map(x => x.length)) > 46) fail('ตัวเลือกยาวเกิน', q);
  }
}
for (let i = 0; i < 12000; i++) {
  const q = FP.mathGen(i % 6);
  if (new Set(q.slice(1, 5)).size !== 4 || q.slice(1, 5).some(x => /NaN|undefined/.test(x))) fail('เลขสุ่ม', q);
}
for (let i = 0; i < 3000; i++) { const q = FP.Quiz.make('sci', 2, {}); if (q.choices[q.answer] !== FP.QUESTIONS.sci[2].find(x => x[0] === q.text)[1]) fail('เฉลยเลื่อน', q); }
console.log(`คำถาม ${n} ข้อ + โจทย์เลขสุ่ม, ผิดพลาด ${bad}`); process.exit(bad ? 1 : 0);
