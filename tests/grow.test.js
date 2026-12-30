/* ตรวจแต้มสกิล แต้มสเตตัส การแปลงเซฟเก่า และท่ารวมทีม: node tests/grow.test.js */
const FP = require('./load')(), C = FP.Char; let bad = 0; const is = (n, ok, x = '') => { if (!ok) bad++; console.log(ok ? 'ผ่าน' : 'ไม่ผ่าน', n, x); };
const F = Object.keys(FP.FACULTIES), find = (c, id) => C.tree(c.fac).find(s => s.id === id);
is('ทุกคณะมี 16 สกิลและ 3 สกิลช่วยตอบ ไม่ซ้ำ', F.every(f => FP.FACULTIES[f].skills.length === 15 && C.tree(f).length === 19) && new Set(F.flatMap(f => C.tree(f).map(s => s.id))).size === 114);
is('ทุกคณะมีท่าโจมตีอย่างน้อย 6 ท่า', F.every(f => [FP.FACULTIES[f].core, ...FP.FACULTIES[f].skills].filter(s => s.k === 'phys' || s.k === 'mag').length >= 6), F.map(f => f + ':' + [FP.FACULTIES[f].core, ...FP.FACULTIES[f].skills].filter(s => s.k === 'phys' || s.k === 'mag').length).join(' '));
let c = C.make('hero', 'h', 'pe'); is('เริ่มมี 2 แต้มสกิล ไม่มีแต้มสเตตัส ใช้ได้แค่ท่าประจำคณะ', C.sp(c) === 2 && C.pts(c) === 0 && C.skills(c).length === 1 && C.assists(c).length === 1);
is('เรียนท่าของทั้งสองสายเดิมได้', C.learn(c, find(c, 'pe1')) && C.learn(c, find(c, 'pe4')) && C.sp(c) === 0 && C.skills(c).length === 3);
is('แต้มหมดเรียนไม่ได้', !C.learn(c, find(c, 'pe0')));
c = C.make('hero', 'h', 'pe', 4); is('ท่าคณะอื่นเรียนไม่ได้', !C.learn(c, C.tree('med').find(s => s.id === 'md1')) && !c.sk.md1); is('เลเวลไม่ถึงเรียนไม่ได้', !C.learn(c, find(c, 'pe3')));
C.learn(c, find(c, 'pe1')); C.learn(c, find(c, 'pe1')); C.learn(c, find(c, 'pe1')); is('ขั้น 3 แรงขึ้น 40% และตันที่ขั้น 3', Math.abs(C.skills(c).find(s => s.id === 'pe1').pow / find(c, 'pe1').pow - 1.4) < 1e-9 && !C.next(c, find(c, 'pe1')));
C.learn(c, find(c, 'pe4')); C.learn(c, find(c, 'pe4')); is('ท่าที่ไม่มีความแรง ใช้สมาธิลดลง', C.skills(c).find(s => s.id === 'pe4').mp === 4);
const a = C.stats(c); is('แต้มสเตตัส 3 ต่อเลเวล', C.pts(c) === 9); C.add(c, 'str'); C.add(c, 'hp'); const b = C.stats(c); is('ลงแต้มแล้วค่าขึ้น', b.str === a.str + 1 && b.hp === a.hp + 8 && C.pts(c) === 7);
c = C.make('hero', 'h', 'arts', 5); C.learn(c, find(c, 'ar7')); is('ท่าอัญเชิญใช้ 2 แต้ม', C.sp(c) === 8); C.reset(c); is('ล้างแต้มได้คืนครบ', C.sp(c) === 10 && C.pts(c) === 12);
is('อัปอัตโนมัติใช้แต้มหมดทุกคณะทุกเลเวล', F.every(f => Array.from({ length: 10 }, (_, i) => { const c = C.make('hero', 'h', f, i + 1); C.auto(c); return C.sp(c) === 0 && C.pts(c) === 0 && C.fix(JSON.parse(JSON.stringify(c))) && C.sp(c) === 0; }).every(Boolean)));
for (const line of [0, 1]) { const o = { id: 'hero', name: 'h', fac: 'pe', line, lv: 5, exp: 0, eq: null, hp: 999, mp: 9 }; C.fix(o); is('แปลงเซฟเก่า สาย ' + line, o.line === undefined && C.skills(o).map(s => s.id).join() === (line ? 'pe0,pe4,pe5,pe6,pe8' : 'pe0,pe1,pe2,pe3,pe7') && C.assists(o).length === 2 && C.sp(o) === 4 && C.pts(o) === 12 && o.hp <= C.stats(o).hp, C.sp(o)); }
const x = C.fix({ ...C.make('hero', 'h', 'pe', 2), sk: { md3: 1, pe1: 9 }, pt: { str: 99 } }); is('เซฟแก้มือถูกล้าง', !Object.keys(x.sk).length && !Object.keys(x.pt).length);
(async () => {
  const nop = async () => {}; const team = n => { const P = ['hero', 'rice', 'mai', 'khun'].slice(0, n).map((id, i) => C.make(id, id, F[i], 5)), b = new FP.Battle({ party: P, group: ['desk', 'dict'], used: {}, tp: 100 }); b.asker = b.foes[0]; b.round = 1; b.v = new Proxy({}, { get: (_, k) => k === 'ask' ? async (b, q) => ({ type: 'answer', i: q.answer, t: 5 }) : nop }); b.foes.forEach(f => f.hp = f.mhp = 9999); return b; };
  for (const n of [1, 2, 3, 4]) { const b = team(n), s = b.teamSkill(b.allies[0]); if (n === 1) { is('คนเดียวไม่มีท่ารวมทีม', s === null); continue; } is(`${n} คน = ${s.name}`, s.name === (n === 2 ? 'แท็กทีม' : 'AVENGERS รวมพลัง') && s.members.length === n); b.v = new Proxy({}, { get: (_, k) => k === 'command' ? async () => ({ type: 'team' }) : k === 'ask' ? async (b, q) => ({ type: 'answer', i: q.answer, t: 5 }) : nop }); await b.allyTurn(b.allies[0]); is('  โดนศัตรูทุกตัว และพลังทีมกลับเป็น 0', b.foes.every(f => f.hp < 9999) && b.tp === 0, b.foes.map(f => 9999 - f.hp).join()); }
  { const q = team(4), A = q.allies; A.forEach(u => { for (const s of FP.Char.tree(u.ref.fac)) if (s.summon) delete u.ref.sk[s.id]; }); is('ไม่มีใครอัปอัญเชิญ ใช้ตำนานรวมพลังไม่ได้', q.teamSkill(A[0], 'sum') === null);
    const T = FP.Char.tree(A[1].ref.fac).filter(s => s.summon); A[1].ref.sk[T[0].id] = 1; A[1].ref.sk[T[1].id] = 1; const z = q.teamSkill(A[0], 'sum'); is('ตำนานรวมพลังเรียกเฉพาะท่าที่อัปไว้', z.id === 'av4s' && z.sums[1].length === 2 && z.sums.flat().length === 2);
    for (const n of [2, 3]) { const w = team(n), c = w.allies[1].ref, y = FP.Char.tree(c.fac).find(s => s.summon); c.sk[y.id] = 1; is(n + ' คนใช้ตำนานรวมพลังได้', w.teamSkill(w.allies[0], 'sum').id === ['tags', 'av3s'][n - 2]); } }
  const b = team(4); b.allies[1].fx.sleep = 1; b.allies[2].hp = 0; is('คนหลับและคนล้มไม่ร่วม', b.teamSkill(b.allies[0]).members.length === 2);
  const t = team(3), t0 = t.allies[0]; await t.act(t0, C.at(C.tree('pe').find(s => s.id === 'pe9'), 1), t.foes[0]); is('สแลมดังก์ล่อเป้ามาที่ตัวเอง', t0.fx.taunt === 2 && t.foes[0].hp < 9999);
  process.exit(bad ? 1 : 0);
})();
