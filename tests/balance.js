/* จำลองการเล่นทั้งด่าน: node tests/balance.js */
const FP = require('./load')();
const F = Object.keys(FP.FACULTIES);
function bot(acc) {
  const nop = async () => {};
  return {
    start: nop, wrong: nop, timeout: nop, reveal: nop, assist: nop, tested: nop, allyStart: nop, foeStart: nop, fx: nop, phase: nop, special: nop, rapid: nop, swap: nop, spawn: nop,
    async ask(b, q, { time, steal, start }) {
      if (b.dream >= 100 && !b.turn.rapid && !b.awake) return { type: 'dream' };
      const t = b.tools(q); if (t.ask.on) b.useTool('ask', q);
      if (b.turn.test) return { type: 'answer', i: FP.pick([0, 1, 2, 3].filter(i => !q.out.includes(i))), t: start };
      if (q.sure != null) return { type: 'answer', i: q.sure, t: start + 1 };
      const as = b.assists(q).filter(a => a.on); if (as.length && Math.random() < ASSIST) return { type: 'assist', id: FP.pick(as).s.id, t: start + 1 };
      if (q.poll && Math.random() < .5) return { type: 'answer', i: q.poll.indexOf(Math.max(...q.poll)), t: start + 2 };
      const T = time === Infinity ? 20 : time, spend = Math.max(start, 0) + FP.rf(3, 13) * (start ? .5 : 1) + (q.subject === 'math' ? 3 : 0);
      if (spend > T) return { type: 'timeout' };
      const n = 4 - q.out.length, base = acc - (q.lv - 1) * .08, p = n === 1 ? 1 : base + (1 - base) * (4 - n) * .22;
      if (Math.random() < p) return { type: 'answer', i: q.answer, t: spend };
      return { type: 'answer', i: FP.pick([0, 1, 2, 3].filter(i => i !== q.answer && !q.out.includes(i))), t: spend };
    },
    async command(b, u) {
      if (b.canBurst(u)) return { type: 'burst' };
      if (b.tp >= 100 && b.teamSkill(u)) return { type: 'team' };
      const S = b.skills(u).filter(s => s.mp <= u.mp), A = b.live(b.allies), dead = b.allies.filter(x => x.hp <= 0);
      const low = A.filter(x => x.hp / x.mhp < .5).sort((a, c) => a.hp / a.mhp - c.hp / c.mhp);
      const foe = b.live(b.foes).sort((a, c) => a.hp - c.hp)[0];
      if (dead.length) { const r = S.find(s => s.revive); if (r) return { type: 'skill', skill: r, target: dead[0] }; if (b.bag.balm > 0) return { type: 'item', item: 'balm', target: dead[0] }; }
      if (low.length) {
        const h = S.filter(s => s.k === 'heal' && s.pow && (s.t === 'ally' || low.length > 1)).pop();
        if (h) return { type: 'skill', skill: h, target: low[0] };
        if (b.bag.bread > 0 && low[0].hp / low[0].mhp < .35) return { type: 'item', item: 'bread', target: low[0] };
      }
      const atk = S.filter(s => (s.k === 'phys' || s.k === 'mag')).sort((a, c) => c.pow * (c.hits || 1) * (c.t === 'foes' ? b.live(b.foes).length : 1) - a.pow * (a.hits || 1) * (a.t === 'foes' ? b.live(b.foes).length : 1));
      if (atk[0] && Math.random() < .75) return { type: 'skill', skill: atk[0], target: foe };
      return { type: 'attack', target: foe };
    },
  };
}
async function run(acc, extra, diff = 'normal', edu = 'sec') {
  const facs = FP.shuffle(F), P = [FP.Char.make('hero', 'h', facs[0])], grow = c => { if (BUILD === 'none') return; if (BUILD === 'glass') while (FP.Char.pts(c)) FP.Char.add(c, FP.FACULTIES[c.fac].atk); if (BUILD === 'rand') { while (FP.Char.pts(c)) FP.Char.add(c, FP.pick(Object.keys(FP.STATS))); for (;;) { const L = FP.Char.tree(c.fac).filter(s => FP.Char.next(c, s)?.ok); if (!L.length) break; FP.Char.learn(c, FP.pick(L)); } } FP.Char.auto(c); };
  const bag = { bread: 2, tea: 0, balm: 1, eraser: 0 }, used = {}; grow(P[0]); let dream = 0, tp = 0, deaths = {}, coins = 0, qs = 0;
  const join = (id, i) => { P.push(FP.Char.make(id, id, Math.random() < .5 ? FP.CHARS[id].apt : facs[i])); grow(P.at(-1)); };
  const rest = () => P.forEach(c => { const s = FP.Char.stats(c); c.hp = s.hp; c.mp = s.mp; });
  const fight = async (tag, group) => {
    const n = parseInt(tag), area = n < 3 ? 1 : n < 6 ? 2 : n < 8 ? 3 : n < 10 ? 4 : n === 10 ? 5 : n < 14 ? 6 : 8;
    for (let k = 0; k < 6; k++) {
      const b = new FP.Battle({ party: P, group, bag, used, dream, tp, diff, edu, area });
      const r = await b.run(bot(acc)); dream = r.dream; tp = r.tp; qs += r.log.length;
      if (r.won) {
        const w = FP.reward(b, r); coins += w.coin; w.drops.forEach(d => bag[d]++);
        const lead = P[0].lv; P.forEach(c => { FP.Char.gain(c, w.exp * FP.Char.share(c, lead)); grow(c); if (c.hp <= 0) c.hp = 1; });
        return (stat[tag] ||= []).push([k, r.log.length, P[0].lv, b.allies.reduce((s, u) => s + u.hp / u.mhp, 0) / P.length, P.at(-1).lv]);
      }
      rest();
    }
    (stat[tag] ||= []).push([6, 0, P[0].lv, 0, P.at(-1).lv]);
  };
  await fight('01 ชอล์กสอนเล่น', ['chalk']);
  await fight('02 ชอล์ก+เดี่ยว', ['ink']);
  rest(); join('rice', 1);
  await fight('03 ช่วยข้าวหอม', ['rubber', 'chalk']);
  await fight('04 ห้องเก็บของ', ['ink', 'rubber']);
  await fight('05 โถง3', ['chalk', 'chalk']);
  rest(); if (extra) await fight('05x', ['rubber', 'ink']);
  await fight('06 โถง2 โต๊ะ', ['desk']); await fight('07 พจนา', ['dict', 'chalk']);
  rest(); join('mai', 2);
  await fight('08 แล็บ', ['bones', 'ink']); await fight('09 ห้องสมุด', ['dict', 'dict']);
  if (extra) await fight('09x', ['desk', 'dict']);
  rest(); if (coins > 150) { bag.bread += 3; bag.balm += 1; coins -= 120; }
  await fight('10 สมุดเช็กชื่อ', ['rollbook']);
  rest(); if (extra) join('khun', 3);
  await fight('11 ลูกโลก', ['globe', 'dict']); rest(); await fight('12 ลำโพง', ['speaker', 'desk']);
  rest(); await fight('13 ยามหน้าประตู', ['globe', 'speaker']); if (extra) { rest(); await fight('13x', ['speaker', 'speaker']); }
  rest(); if (coins > 150) { bag.bread += 4; bag.balm += 2; bag.tea += 2; }
  await fight('14 ผู้คุมสอบ', ['proctor']);
  return qs;
}
let stat; const BUILD = process.env.BUILD || 'auto', N = +(process.env.N || 300), ASSIST = +(process.env.ASSIST ?? .4);
(async () => {
  for (const [acc, extra, edu] of [[.85, true, 'uni'], [.7, true, 'uni'], [.75, false, 'sec'], [.75, true, 'sec'], [.6, true, 'sec'], [.8, true, 'prim'], [.6, true, 'prim']].filter(x => !process.argv[2] || x[2] === process.argv[2])) {
    stat = {}; let qs = 0;
    for (let i = 0; i < N; i++) qs += await run(acc, extra, 'normal', edu);
    console.log(`\n== ${FP.EDU[edu].name} แม่น ${acc * 100}% ${extra ? 'เก็บครบ (ปาร์ตี้ 4)' : 'รีบไป (ปาร์ตี้ 3)'} · เฉลี่ย ${(qs / N).toFixed(0)} ข้อ/ด่าน`);
    for (const k of Object.keys(stat).sort()) {
      const a = stat[k], avg = i => a.reduce((s, x) => s + x[i], 0) / a.length;
      console.log(`${k.padEnd(22)} ชนะรอบแรก ${(a.filter(x => x[0] === 0).length / a.length * 100).toFixed(0).padStart(3)}%  ข้อ ${avg(1).toFixed(1).padStart(4)}  Lv ${avg(2).toFixed(1)}/${avg(4).toFixed(1)}  เลือดเหลือ ${(avg(3) * 100).toFixed(0)}%`);
    }
  }
})();
