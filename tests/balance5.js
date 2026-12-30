/* จำลองศึกด่าน 5: node tests/balance5.js  (ทีมเริ่ม Lv 17 ครบห้าคน มี Burst แล้ว ตามที่ได้จริงตอนจบด่าน 4) */
const fs = require('fs'), path = require('path'), vm = require('vm'), FP = require('./load')('maps', 'act2data', 'act3data', 'act4data', 'act5data', 'story', 'act2', 'act3', 'roof', 'act4', 'act5');
const src = fs.readFileSync(path.join(__dirname, 'balance.js'), 'utf8'), bot = vm.runInThisContext('(FP, ASSIST) => {' + src.match(/function bot[\s\S]*?\n}\n/)[0] + 'return bot; }')(FP, .4), F = Object.keys(FP.FACULTIES), N = +(process.env.N || 80), LV = +(process.env.LV || 17);
FP.save = () => {};
(async () => {
  for (const [acc, edu, uncle] of [[.75, 'sec', 1], [.75, 'sec', 0], [.6, 'sec', 1], [.8, 'prim', 0], [.8, 'uni', 1]].filter((_, i) => !process.env.ONLY || +process.env.ONLY === i)) {
    const st = {};
    for (let k = 0; k < N; k++) {
      FP.S = { name: 'ต้นหน', cards: Object.fromEntries(F.map(f => [f, 1])), flags: { act4: 1, cleared4: 1, act5: 1 }, bench: [], party: FP.A5.FIVE.map((id, i) => { const c = FP.Char.make(id, id, FP.pick(F), LV - (i > 3)); c.job = 1; FP.Char.auto(c); FP.Burst.unlock(c); return c; }) }; const P = FP.S.party, bag = { bread: 6, balm: 5, tea: 4, eraser: 3 }, used = {}; let dream = 0, tp = 0;
      const go = async (tag, group, area, o = {}) => { for (let t = 0; t < 5; t++) { P.forEach(c => { const s = FP.Char.stats(c); c.hp = s.hp; c.mp = s.mp; });
        const b = new FP.Battle({ party: P, group, bag, used, dream, tp, diff: 'normal', edu, area, ...o }), r = await b.run(bot(acc)); dream = r.dream; tp = r.tp;
        if (r.won) { const w = FP.reward(b, r), top = Math.max(...P.map(c => c.lv)); P.forEach(c => { FP.Char.gain(c, w.exp * FP.Char.share(c, top)); FP.Char.auto(c); }); (st[tag] ||= []).push([t, r.log.length, Math.max(...P.map(c => c.lv)), b.allies.reduce((s, u) => s + u.hp / u.mhp, 0) / 5, r.rounds]); return; } } (st[tag] ||= []).push([5, 0, 0, 0, 0]); };
      for (const g of [['chair', 'moth'], ['hand', 'chair'], ['moth', 'coat']]) await go('1 ชั้น 1', g, 17);
      await go('2 ผู้คุมสอบ', ['exam6'], 17); for (const g of [['coat', 'hand'], ['chair', 'coat', 'moth'], ['hand', 'moth']]) await go('3 ชั้น 2', g, 18);
      await go('4 ผู้อำนวยการ', ['count'], 18, { uncle }); await go('5 คาบสุดท้าย', ['period'], 19, { talk: { hero: 1, rice: 1, mai: 1, khun: 1, bua: 1 } });
    }
    console.log(`\n== ${FP.EDU[edu].name} แม่น ${acc * 100}% ${uncle ? 'ลุงชมช่วย' : 'ไม่มีลุงชม'}`);
    for (const k of Object.keys(st).sort()) { const a = st[k], v = i => a.reduce((s, x) => s + x[i], 0) / a.length; console.log(`${k.padEnd(16)} ชนะรอบแรก ${(a.filter(x => !x[0]).length / a.length * 100).toFixed(0).padStart(3)}%  ข้อ ${v(1).toFixed(1).padStart(5)}  รอบ ${v(4).toFixed(1)}  Lv ${v(2).toFixed(1)}  เลือดเหลือ ${(v(3) * 100).toFixed(0)}%`); }
  }
})().catch(e => { console.error(e); process.exit(1); });
