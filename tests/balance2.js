/* จำลองศึกด่าน 2: node tests/balance2.js  (ทีมเริ่ม Lv 7 ตามที่ได้จริงตอนจบด่าน 1) */
const fs = require('fs'), path = require('path'), vm = require('vm'), FP = require('./load')('maps', 'act2data');
const src = fs.readFileSync(path.join(__dirname, 'balance.js'), 'utf8'), bot = vm.runInThisContext('(FP, ASSIST) => {' + src.match(/function bot[\s\S]*?\n}\n/)[0] + 'return bot; }')(FP, .4), F = Object.keys(FP.FACULTIES), N = +(process.env.N || 150);
(async () => {
  for (const [acc, size, edu, bond] of [[.75, 4, 'sec', 1], [.75, 3, 'sec', 1], [.75, 4, 'sec', 0], [.6, 4, 'sec', 1], [.8, 4, 'prim', 1], [.8, 4, 'uni', 1]]) {
    const st = {};
    for (let k = 0; k < N; k++) {
      const P = ['hero', 'rice', 'mai', 'khun'].slice(0, size).map((id, i) => { const c = FP.Char.make(id, id, FP.pick(F), 7); FP.Char.auto(c); return c; }), bag = { bread: 5, balm: 2, tea: 2, eraser: 2 }, used = {}; let dream = 0, tp = 0;
      const heal = () => P.forEach(c => { const s = FP.Char.stats(c); c.hp = s.hp; c.mp = s.mp; });
      const go = async (tag, group, area, o = {}) => { heal(); for (let t = 0; t < 6; t++) {
        const b = new FP.Battle({ party: o.solo ? [FP.pick(P)] : P, group, bag, used, dream, tp, diff: 'normal', edu, area, bond: o.bond, tough: o.tough }), r = await b.run(bot(acc)); dream = r.dream; tp = r.tp;
        if (r.won) { const w = FP.reward(b, r); P.forEach(c => { FP.Char.gain(c, w.exp * FP.Char.share(c, P[0].lv)); FP.Char.auto(c); }); (st[tag] ||= []).push([t, r.log.length, P[0].lv, b.allies.reduce((s, u) => s + u.hp / u.mhp, 0) / b.allies.length, r.rounds]); return; } heal(); } (st[tag] ||= []).push([6, 0, P[0].lv, 0, 0]); };
      await go('1 ศัตรูในตรอก', FP.pick([['lantern', 'syrup'], ['karaoke', 'plush']]), 9); await go('2 ก้องภพ (ดวล)', ['kong'], 9, { solo: 1 }); await go('3 ธันวา (ดวล)', ['than'], 10, { solo: 1 }); await go('4 ในห้อง/ลาน', FP.pick([['mask', 'claw'], ['dancer', 'karaoke'], ['claw', 'plush'], ['dancer', 'syrup', 'mask']]), 10); await go('5 ลูกหว้า (ดวล)', ['wa'], 10, { solo: 1 });
      await go('6 ทีมห้องคิง', ['pim', 'kong', 'than'], 11, { tough: 2.2 }); await go('7 พิธีกร', ['emcee'], 11, { bond: { rice: bond, mai: bond, khun: bond } });
    }
    console.log(`\n== ${FP.EDU[edu].name} แม่น ${acc * 100}% ทีม ${size} คน ${bond ? 'เชื่อใจกัน' : 'ลังเล'}`);
    for (const k of Object.keys(st).sort()) { const a = st[k], v = i => a.reduce((s, x) => s + x[i], 0) / a.length; console.log(`${k.padEnd(20)} ชนะรอบแรก ${(a.filter(x => !x[0]).length / a.length * 100).toFixed(0).padStart(3)}%  ข้อ ${v(1).toFixed(1).padStart(5)}  รอบ ${v(4).toFixed(1)}  Lv ${v(2).toFixed(1)}  เลือดเหลือ ${(v(3) * 100).toFixed(0)}%`); }
  }
})();
