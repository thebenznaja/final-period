/* สุ่มทุกคณะ ทุกสกิล ทุกขั้น ทุกไอเทม ทุกความยาก หาค่าที่ผิดปกติหรือการต่อสู้ที่ไม่จบ */
const FP = require('./load')(); let bad = 0, used = new Set(), helped = new Set(); const ids = Object.keys(FP.MONSTERS), F = Object.keys(FP.FACULTIES);
const nop = async () => {};
FP.S = { cards: Object.fromEntries(F.map(f => [f, 1])) };
(async () => {
  for (let i = 0; i < 3000; i++) {
    const party = ['hero', 'rice', 'mai', 'khun'].slice(0, FP.ri(1, 4)).map(id => { const c = FP.Char.make(id, id, FP.pick(F), FP.ri(1, 15)); if (c.lv >= 10) c.job = 1; for (let L; (L = FP.Char.tree(c.fac).filter(s => FP.Char.next(c, s)?.ok)).length;) FP.Char.learn(c, FP.pick(L)); while (FP.Char.pts(c)) FP.Char.add(c, FP.pick(Object.keys(FP.STATS))); const st = FP.Char.stats(c); c.hp = st.hp; c.mp = st.mp; c.eq = Math.random() < .5 ? FP.pick(Object.keys(FP.EQUIPS)) : null; return c; });
    const boss = Math.random() < .3, group = boss ? [FP.pick(['rollbook', 'proctor'])] : Array.from({ length: FP.ri(1, 3) }, () => FP.pick(ids.slice(0, 8)));
    const diff = FP.pick(Object.keys(FP.DIFF)), b = new FP.Battle({ edu: FP.pick(Object.keys(FP.EDU)), area: FP.ri(1, 8), party, group, bag: { bread: 2, tea: 2, balm: 1, eraser: 2 }, used: {}, diff, dream: FP.ri(0, 100), tp: FP.ri(0, 100) });
    const chk = () => { for (const u of [...b.allies, ...b.foes]) if (!(u.hp >= 0 && u.hp <= u.mhp && u.mp >= 0 && u.mp <= u.mmp && Number.isInteger(u.hp))) { bad++; console.log('ค่าผิด', u.name, u.hp, u.mhp, u.mp, u.mmp); } if (b.dream > 100 || b.tp > 100 || Object.values(b.bag).some(v => v < 0)) { bad++; console.log('ฝัน/ของผิด'); } };
    const v = { start: nop, wrong: nop, timeout: nop, reveal: nop, allyStart: nop, foeStart: nop, phase: nop, special: nop, fx: async () => chk(),
      assist: async () => chk(), tested: nop,
      async ask(b, q, { time, start }) { const A = FP.pick(b.assists(q).filter(a => a.on).concat(null, null)); if (A) { helped.add(A.s.id); return { type: 'assist', id: A.s.id, t: start }; } if (!(time > 2)) { bad++; console.log('เวลาผิด', time); } if (new Set(q.choices).size !== 4 || q.out.includes(q.answer)) { bad++; console.log('ตัวเลือกผิด', q); } FP.pick([() => b.useTool('ask', q), () => b.useTool('eraser', q), nop])(); if (b.dream >= 100) return { type: 'dream' }; if (time !== Infinity && Math.random() < .15) return { type: 'timeout' }; return { type: 'answer', t: 5, i: Math.random() < .6 ? q.answer : FP.pick([0, 1, 2, 3].filter(i => !q.out.includes(i))) }; },
      async command(b, u) { const dead = b.allies.filter(x => x.hp <= 0), S = FP.Char.skills(u.ref).filter(s => s.mp <= u.mp && !b.isSpent?.(u, s) && (s.t !== 'dead' || dead.length)), tg = t => FP.pick(t === 'foe' ? b.live(b.foes) : t === 'dead' ? dead : b.live(b.allies)); const old = FP.pick([false, true, 'sum']), ts = b.teamSkill(u, old); if (b.tp >= 100 && ts) { used.add(ts.id); return { type: 'team', old }; } const r = Math.random(); if (r < .7 && S.length) { const s = FP.pick(S); used.add(s.id); return { type: 'skill', skill: s, target: tg(s.t) }; } if (r < .8) { const k = FP.pick(['bread', 'tea']); if (b.bag[k] > 0) return { type: 'item', item: k, target: tg('ally') }; } if (r < .85) return { type: 'guard' }; if (r < .86) return { type: 'flee' }; return { type: 'attack', target: tg('foe') }; } };
    const r = await Promise.race([b.run(v), new Promise((_, n) => setTimeout(() => n(new Error('ไม่จบ')), 8000))]); if (r.rounds > 400) { bad++; console.log('ยาวผิดปกติ', r.rounds, group); }
  }
  const all = F.reduce((n, f) => n + 1 + FP.FACULTIES[f].skills.length, FP.TEAMSK?.length || 9);
  console.log(`3000 ไฟต์ ใช้สกิลครบ ${used.size}/${all} สกิลช่วยตอบ ${helped.size}/18 ผิดพลาด ${bad}`); process.exit(bad || used.size !== all || helped.size !== 18 ? 1 : 0);
})();
