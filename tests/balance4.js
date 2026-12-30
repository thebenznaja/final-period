/* จำลองศึกด่าน 4: node tests/balance4.js  (ทีมเริ่ม Lv 12 เลื่อนขั้นแล้ว ตามที่ได้จริงตอนจบด่าน 3) */
const fs = require('fs'), path = require('path'), vm = require('vm'), FP = require('./load')('maps', 'act2data', 'act3data', 'act4data', 'story', 'act2', 'act3', 'roof', 'act4');
const src = fs.readFileSync(path.join(__dirname, 'balance.js'), 'utf8'), bot = vm.runInThisContext('(FP, ASSIST) => {' + src.match(/function bot[\s\S]*?\n}\n/)[0] + 'return bot; }')(FP, .4), F = Object.keys(FP.FACULTIES), N = +(process.env.N || 80), LV = +(process.env.LV || 12);
FP.save = () => {};
(async () => {
  for (const [acc, edu, honest, newbie] of [[.75, 'sec', 1, 0], [.75, 'sec', 0, 1], [.6, 'sec', 1, 0], [.8, 'prim', 1, 1], [.8, 'uni', 1, 0]].filter((_, i) => !process.env.ONLY || +process.env.ONLY === i)) {
    const st = {}, A = FP.A4;
    for (let k = 0; k < N; k++) {
      const S = FP.S = { name: 'ต้นหน', cards: Object.fromEntries(F.map(f => [f, 1])), flags: { act4: 1 }, party: ['hero', 'rice', 'mai', 'khun'].map(id => { const c = FP.Char.make(id, id, FP.pick(F), LV); c.job = 1; FP.Char.auto(c); return c; }), bench: [FP.Char.make('bua', 'bua', FP.pick(F), newbie ? 1 : LV - 1)] }, bag = { bread: 5, balm: 3, tea: 3, eraser: 3 }, used = {}; let dream = 0, tp = 0; FP.Char.auto(S.bench[0]); if (!newbie) S.bench[0].job = 1;
      const all = () => A.all(), heal = () => all().forEach(c => { const s = FP.Char.stats(c); c.hp = s.hp; c.mp = s.mp; });
      const go = async (tag, group, area, o = {}) => { for (let t = 0; t < 5; t++) { heal(); if (o.pre) o.pre();
        const b = new FP.Battle({ party: o.only ? S.party.filter(c => o.only.includes(c.id)) : S.party, bench: o.solo || o.only ? [] : S.bench, group, bag, used, dream, tp, diff: 'normal', edu, area, fade: 1, ...o }), r = await b.run(bot(acc)); dream = r.dream; tp = r.tp;
        if (r.won) { const w = FP.reward(b, r), top = Math.max(...S.party.map(c => c.lv)); all().forEach(c => { FP.Char.gain(c, w.exp * (S.party.includes(c) ? 1 : .7) * FP.Char.share(c, top)); FP.Char.auto(c); }); (st[tag] ||= []).push([t, r.log.length, Math.max(...all().map(c => c.lv)), b.allies.reduce((s, u) => s + u.hp / u.mhp, 0) / b.allies.length, r.rounds]); return; } } (st[tag] ||= []).push([5, 0, 0, 0, 0]); };
      for (const [id, g] of [['mai', ['shade_mai', 'alarm']], ['khun', ['line', 'shoe']], ['bua', ['line', 'alarm']], ['rice', ['shade_rice']], ['hero', ['shade_hero', 'alarm']]]) {
        A.set([id]); S.solo = id; const c = S.party[0]; FP.MONSTERS['shade_' + id].sub = FP.FACULTIES[c.fac].subjects; await go('1 เดี่ยว ' + id, g, 14, { solo: 1, flat: c.lv, tough: .75, partner: A.partner(), pre: () => FP.Burst.unlock(c) });
        const top = Math.max(...all().map(x => x.lv)), to = Math.max(c.lv + 1, top - 1); while (c.lv < to) FP.Char.gain(c, FP.Char.need(c.lv) - c.exp); if (c.lv >= 10) c.job = 1; FP.Char.auto(c);
      }
      S.solo = null; for (const n of [3, 4]) { A.set(A.team(n)); for (const g of n === 3 ? [['alarm', 'rat'], ['eq', 'alarm'], ['rat', 'line']] : [['ball', 'shoe'], ['shoe', 'line'], ['ball', 'line']]) await go(`2 อาคาร ${n}`, g, 15); }
      A.set(A.FULL); await go('3 ผู้ทดลอง', ['insom'], 16); await go('4 โค้ช', ['coach'], 16); FP.riceFoe(honest); await go('5 ข้าวหอม', ['ricefoe'], 16, { only: ['hero'], flat: A.get('rice').lv });
    }
    console.log(`\n== ${FP.EDU[edu].name} แม่น ${acc * 100}% ${honest ? 'บอกความจริง' : 'ไม่บอก'}${newbie ? ' ใบบัว Lv 1' : ''}`);
    for (const k of Object.keys(st).sort()) { const a = st[k], v = i => a.reduce((s, x) => s + x[i], 0) / a.length; console.log(`${k.padEnd(18)} ชนะรอบแรก ${(a.filter(x => !x[0]).length / a.length * 100).toFixed(0).padStart(3)}%  ข้อ ${v(1).toFixed(1).padStart(5)}  รอบ ${v(4).toFixed(1)}  Lv ${v(2).toFixed(1)}  เลือดเหลือ ${(v(3) * 100).toFixed(0)}%`); }
  }
})().catch(e => { console.error(e); process.exit(1); });
