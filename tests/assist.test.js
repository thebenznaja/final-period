/* ตรวจผลของสกิลช่วยตอบทีละตัว และกติกาแยกกันตอบ: node tests/assist.test.js */
const FP = require('./load')(); let bad = 0; const is = (n, ok, x = '') => { if (!ok) bad++; console.log(ok ? 'ผ่าน' : 'ไม่ผ่าน', n, x); };
const wrong = q => [0, 1, 2, 3].find(i => i !== q.answer && !q.out.includes(i));
/* steps(q, o, n) คืนคำตอบของการถามครั้งที่ n */
async function turn(fac, line, steps, { party = 1, foeRight = 1, foe = 'dict' } = {}) {
  const P = Array.from({ length: party }, (_, i) => FP.Char.make(['hero', 'rice', 'mai', 'khun'][i], 'p' + i, fac, 3)); P.forEach(c => { const s = FP.ASSIST[fac].more[line]; FP.Char.learn(c, { lv: 2, ...s }); });
  const L = { asks: [], cmd: 0, reveal: null, acts: [], b: null }, nop = async () => {}, b = L.b = new FP.Battle({ party: P, group: [foe], used: {} });
  b.asker = b.foes[0]; b.foes[0].hp = b.foes[0].mhp = 99999; b.foes[0].m = { ...b.foes[0].m, iq: foeRight ? 9 : -9, acts: [{ name: 'x', w: 1, k: 'phys', pow: 1 }] }; b.round = 1;
  b.v = { start: nop, wrong: async (b, q, s) => L.acts.push('wrong:' + s), timeout: async () => L.acts.push('timeout'), assist: async (b, q, s) => L.acts.push(s.do), tested: async (b, q, i, ok) => L.acts.push('tested:' + ok), allyStart: nop, foeStart: async () => L.acts.push('counter'), phase: nop, special: nop, fx: nop,
    reveal: async (b, q, by) => { L.reveal = by; }, ask: async (b, q, o) => { L.asks.push({ q, ...o, out: q.out.length }); return steps(q, o, L.asks.length, b); }, command: async () => { L.cmd++; return { type: 'attack', target: b.foes[0] }; } };
  const rnd = Math.random; L.hp0 = b.allies[0].hp; b.allies[0].hp = L.hp1 = Math.round(L.hp0 * .6);
  L.rnd = rnd; await b.allyTurn(b.allies[0]); L.after = b.allies[0].hp; return L;
}
const use = (d, then) => (q, o, n, b) => n === 1 ? { type: 'assist', id: b.assists(q).find(a => a.s.do === d).s.id, t: 2 } : then(q, o, n, b);
const ok = q => ({ type: 'answer', i: q.answer, t: 30 }), no = q => ({ type: 'answer', i: wrong(q), t: 3 });
(async () => {
  let r = await turn('pe', 0, ok, { party: 4 }); is('ตอบถูก คนนั้นได้ลงมือคนเดียว', r.cmd === 1 && r.asks.length === 1);
  r = await turn('pe', 0, no); is('ตอบผิดแล้วศัตรูตอบถูก โดนสวน ไม่ได้ลงมือ', r.cmd === 0 && r.acts.join() === 'wrong:ally,counter' && r.after < r.hp1, r.acts.join());
  r = await turn('pe', 0, use('second', (q, o, n) => n === 2 ? no(q) : ok(q))); is('ฮึดอีกที', r.cmd === 1 && r.acts.join() === 'second,wrong:retry', r.acts.join());
  const dmg = async (d, f) => { let s = 0; for (let i = 0; i < 300; i++) s += f(await turn('pe', 0, d)); return s / 300; };
  const hit = x => 99999 - x.b.foes[0].hp, hurt = x => x.hp1 - x.after, a = await dmg(ok, hit) , a2 = await dmg(use('bet', ok), hit), h = await dmg(no, hurt), h2 = await dmg(use('bet', no), hurt);
  is('เดิมพัน ถูกแรงขึ้นราว 60% พลาดเจ็บขึ้นราว 50%', Math.abs(a2 / a - 1.6) < .15 && Math.abs(h2 / h - 1.5) < .15, `${(a2 / a).toFixed(2)} ${(h2 / h).toFixed(2)}`);
  r = await turn('pe', 1, use('relay', no), { party: 2 }); const b = r.b; let k = 0; b.v.ask = async (b, q) => ++k === 1 ? no(q) : ok(q); await b.allyTurn(b.allies[1]); is('ส่งไม้ต่อ คนถัดไปตอบได้ 2 ครั้ง', r.acts.includes('wrong:retry') && r.cmd === 1);
  r = await turn('arts', 0, use('cut1', ok)); is('ตีโจทย์แตก ตัด 1', r.asks[1].out === 1);
  r = await turn('arts', 0, use('own', ok), { foe: 'desk' }); is('แต่งบทใหม่ เป็นวิชาถนัด', r.asks[1].q !== r.asks[0].q && r.asks[1].q.own && r.asks[1].start === 0);
  r = await turn('arts', 1, use('jam', (q, o, n) => n === 2 ? no(q) : ok(q))); is('ภาษาต่างดาว ศัตรูตอบผิดแน่', r.cmd === 1 && r.acts.includes('wrong:foe'));
  r = await turn('sci', 0, use('test', (q, o, n) => n === 2 ? no(q) : ok(q))); is('ทดลองข้อผิด ไม่เสียตา', r.cmd === 1 && r.acts.join() === 'test,tested:false' && r.b.log[0].ok);
  r = await turn('sci', 0, use('test', q => ok(q))); is('ทดลองข้อถูก รู้คำตอบ', r.acts.join() === 'test,tested:true' && r.asks[2].q.sure === r.asks[2].q.answer);
  r = await turn('sci', 0, use('burst', ok)); is('เร่งปฏิกิริยา ตัด 2 เวลาเหลือครึ่ง', r.asks[1].out === 2 && Math.abs(r.asks[1].time - (2 + (r.asks[0].time - 2) / 2)) < .01);
  r = await turn('sci', 1, use('easier', ok)); is('กลายพันธุ์โจทย์ ง่ายลง', r.asks[1].q.lv === 1 && r.asks[1].q.subject === r.asks[0].q.subject);
  r = await turn('med', 0, use('freeze', ok)); is('หายใจลึก หยุดเวลาและฟื้นเลือด', r.asks[1].time === Infinity && r.after > r.hp1);
  r = await turn('med', 0, use('dose', ok), { party: 2 }); is('ใบสั่งยา ตัดข้อนี้และอีก 2 ข้อ', r.asks[1].out === 1 && r.b.hint === 2);
  r = await turn('med', 1, use('cut2', ok)); is('ผ่าตัดตัวเลือก ตัด 2', r.asks[1].out === 2);
  let top = 0; for (let i = 0; i < 1500; i++) { const q = r.b.make(r.b.allies[0]), p = r.b.poll(q); if (p.indexOf(Math.max(...p)) === q.answer) top++; } is('แบบจำลอง แม่นราว 80%', Math.abs(top / 1500 - .8) < .05, (top / 15).toFixed(0) + '%');
  r = await turn('eng', 0, use('rush', ok)); is('โอเวอร์คล็อก เวลา +50% นับว่าตอบไว', Math.abs(r.asks[1].time / r.asks[0].time - 1.5) < .01 && r.b.fast);
  r = await turn('eng', 1, use('safe', no)); is('นั่งร้านนิรภัย ไม่โดนสวน', r.cmd === 0 && !r.acts.includes('counter') && r.after === r.hp1 && r.reveal === 'safe');
  r = await turn('eng', 1, use('safe', () => ({ type: 'timeout', t: 99 }))); is('นั่งร้านนิรภัย หมดเวลาก็ไม่โดน', !r.acts.includes('counter') && r.after === r.hp1);
  r = await turn('music', 0, use('swap', ok)); is('เปลี่ยนเพลง เปลี่ยนวิชา', r.asks[1].q.subject !== r.asks[0].q.subject);
  r = await turn('music', 0, use('tempo', (q, o, n, b) => { b.allies.forEach(x => x.mp = 0); return ok(q); }), { party: 3 }); is('จังหวะประสาน ทีมได้สมาธิ', r.b.allies[1].mp === 6 && r.b.allies[2].mp === 6);
  r = await turn('music', 1, use('encore', ok)); is('อังกอร์ ลงมือ 2 ครั้ง', r.cmd === 2);
  const u = r.b.allies[0], q = r.b.make(u); u.mp = 99; const st = rd => { r.b.round = rd; r.b.turn = { tags: [] }; return r.b.assists(q).find(x => x.s.do === 'encore').on; }; is('ใช้แล้วพัก 1 รอบ', !st(2) && st(3));
  is('สกิลครบ 18 ไม่ซ้ำ', new Set(Object.values(FP.ASSIST).flatMap(a => [a.core, ...a.more].map(s => s.do))).size === 18);
  process.exit(bad ? 1 : 0);
})();
