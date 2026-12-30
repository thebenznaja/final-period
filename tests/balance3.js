/* จำลองศึกด่าน 3: node tests/balance3.js  (ทีมเริ่ม Lv 9 ตามที่ได้จริงตอนจบด่าน 2) */
const fs = require('fs'), path = require('path'), vm = require('vm'), FP = require('./load')('maps', 'act2data', 'act3data');
const src = fs.readFileSync(path.join(__dirname, 'balance.js'), 'utf8'), bot = vm.runInThisContext('(FP, ASSIST) => {' + src.match(/function bot[\s\S]*?\n}\n/)[0] + 'return bot; }')(FP, .4), F = Object.keys(FP.FACULTIES), N = +(process.env.N || 150), LV = +(process.env.LV || 9);
FP.S = { cards: Object.fromEntries(F.map(f => [f, process.env.NOJOB ? 0 : 1])) };
(async () => {
  for (const [acc, size, edu, bond] of [[.75, 4, 'sec', 1], [.75, 3, 'sec', 1], [.75, 4, 'sec', 0], [.6, 4, 'sec', 1], [.8, 4, 'prim', 1], [.8, 4, 'uni', 1]]) {
    const st = {};
    for (let k = 0; k < N; k++) {
      const P = ['hero', 'rice', 'mai', 'khun'].slice(0, size).map((id, i) => { const c = FP.Char.make(id, id, FP.pick(F), LV); FP.Char.auto(c); return c; }), bag = { bread: 5, balm: 2, tea: 2, eraser: 2 }, used = {}; let dream = 0, tp = 0;
      const heal = () => P.forEach(c => { const s = FP.Char.stats(c); c.hp = s.hp; c.mp = s.mp; });
      const go = async (tag, group, area, o = {}) => { heal(); for (let t = 0; t < 6; t++) {
        const b = new FP.Battle({ party: o.solo ? [FP.pick(P)] : P, group, bag, used, dream, tp, diff: 'normal', edu, area, ...o }), r = await b.run(bot(acc)); dream = r.dream; tp = r.tp;
        if (r.won) { const w = FP.reward(b, r); P.forEach(c => { FP.Char.gain(c, w.exp * FP.Char.share(c, P[0].lv)); if (c.lv >= 10 && !process.env.NOJOB) c.job = 1; FP.Char.auto(c); }); (st[tag] ||= []).push([t, r.log.length, P[0].lv, b.allies.reduce((s, u) => s + u.hp / u.mhp, 0) / b.allies.length, r.rounds]); return; } heal(); } (st[tag] ||= []).push([6, 0, P[0].lv, 0, 0]); };
      const O = P.map(c => c.id).filter(k => k !== 'hero' && k !== 'rice').concat('rice'), g = { guest: 'bua' };
      await go('1 ชั้นหนังสือ', FP.pick([['worm', 'late'], ['stamp', 'worm'], ['late', 'late']]), 12, g); await go('2 วรรณคดีไทย', FP.pick([['yak', 'worm'], ['yak', 'late']]), 12, g); await go('3 นิทานฝรั่ง', FP.pick([['wolf', 'late'], ['wolf', 'worm']]), 13, { ...g, forgot: O.slice(0, 1) });
      await go('4 พจนานุกรมหน้าขาด', ['torn'], 13, { ...g, forgot: O.slice(0, 2) }); await go('5 พงศาวดาร', FP.pick([['yak', 'stamp'], ['wolf', 'stamp']]), 13, { ...g, forgot: O.slice(0, 2) }); await go('6 ใบบัว', ['bua', 'stamp'], 14, { forgot: O }); await go('7 บรรณารักษ์', ['lib'], 15, { forgot: O, buaBack: bond });
    }
    console.log(`\n== ${FP.EDU[edu].name} แม่น ${acc * 100}% ทีม ${size} คน ${bond ? 'เบาะแสครบ' : 'เบาะแสไม่ครบ'}`);
    for (const k of Object.keys(st).sort()) { const a = st[k], v = i => a.reduce((s, x) => s + x[i], 0) / a.length; console.log(`${k.padEnd(20)} ชนะรอบแรก ${(a.filter(x => !x[0]).length / a.length * 100).toFixed(0).padStart(3)}%  ข้อ ${v(1).toFixed(1).padStart(5)}  รอบ ${v(4).toFixed(1)}  Lv ${v(2).toFixed(1)}  เลือดเหลือ ${(v(3) * 100).toFixed(0)}%`); }
  }
})();
