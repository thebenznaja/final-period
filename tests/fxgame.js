/* เล่นคัตซีนสกิลในหน้าต่อสู้จริงทุกท่า แล้วเทียบตัวเลขกับผลจริง:  node tests/fxgame.js [คณะ,...] [โฟลเดอร์ภาพ] */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), [facs = 'pe,arts,sci,med,eng,music', out] = process.argv.slice(2);
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp' }; if (out) fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { const f = path.join(R, q.url === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': mime[path.extname(f)] || 'text/plain' }); r.end(d); }); }).listen(0, async () => {
  const b = await chromium.launch(), bad = []; let n = 0;
  await Promise.all(facs.split(',').map(async (fac, k) => { const pg = await b.newPage({ viewport: k % 2 ? { width: 390, height: 844 } : { width: 1100, height: 720 } }); pg.on('pageerror', e => bad.push(fac + ' ' + e.message)); await pg.route(/fonts\.g/, r => r.abort());
    await pg.goto('http://localhost:' + srv.address().port); await pg.waitForSelector('.title');
    const all = ['hero', 'rice', 'mai', 'khun']; for (const [who, foes, only] of [[['hero'], ['ink']], [all, ['speaker', 'globe']], [all.slice(0, 2), ['ink'], 1], [all.slice(0, 3), ['ink', 'desk', 'dict'], 1], [all, ['globe'], 1], [[...all, 'bua'], ['ink', 'desk', 'dict'], 1]]) {
      const r = await pg.evaluate(async ([fac, who, foes, only]) => {
        FP.Set.sound = false; FP.Set.speed = .05; const S = FP.S = FP.fresh('ต้นหน', 'normal'); S.party = who.map(id => FP.Char.make(id, FP.CHARS[id]?.name || 'ต้นหน', fac, 12)); S.cards = { [fac]: 1 }; S.party.forEach(c => { c.job = 1; for (const s of FP.Char.tree(fac)) c.sk[s.id] = 1; }); const E = [], ids = []; FP.SkillFx.fail = [];
        const B = new FP.Battle({ party: S.party, group: foes, bag: S.bag, used: S.used || {}, dream: 0, diff: 'normal', edu: 'sec', area: 1 }), v = new FP.BattleView('bg_room', false); B.v = v; B.turnMult = 1; v.mount(B);
        const T = FP.FxStage.prototype, num = T.num; for (const s of only ? [B.teamSkill(B.allies[0]), B.teamSkill(B.allies[0], true), B.teamSkill(B.allies[0], 'sum')].filter(Boolean) : FP.Char.skills(S.party[0])) for (const kill of [0, 1]) {
          for (const x of [...B.foes, ...B.allies]) { x.hp = x.side === 'foe' ? (kill ? 5 : x.mhp = 5000) : Math.ceil(x.mhp * .3); x.fx = {}; x.shield = 0; } if (s.t === 'dead' && B.allies[1]) B.allies[1].hp = 0; if (s.t === 'dead' && !B.allies[1]) continue;
          const u = B.allies[0], tg = s.t === 'foe' ? B.foes.at(-1) : s.t === 'dead' ? B.allies[1] : s.t === 'ally' ? B.allies.at(-1) : null; let shown = 0, heal = 0, dmg = 0, hl = 0; const h0 = u.hp;
          T.num = function (a, t, ...z) { if (String(t)[0] === '+') heal += +t; else shown += +t; return num.call(this, a, t, ...z); }; const fx = v.fx; v.fx = function (e) { if (this.rec && e.t === 'dmg') dmg += e.n; if (this.rec && (e.t === 'heal' || e.t === 'revive')) hl += e.n; return fx.call(this, e); };
          await B.act(u, s, tg); v.fx = fx; if (!hl && u.hp > h0) hl = u.hp - h0; ids.push(s.id); if (shown !== dmg) E.push(`${s.id} ศัตรู ${foes.length} แสดง ${shown} จริง ${dmg}`); if (heal !== hl) E.push(`${s.id} ทีม ${who.length} รักษาแสดง ${heal} จริง ${hl}`); if (v.rec || FP.UI.top.el !== v.el) E.push(s.id + ' หน้าจอค้าง');
        }
        T.num = num; v.close(); return { ids, E: [...E, ...FP.SkillFx.fail] };
      }, [fac, who, foes, only]); n += r.ids.length; bad.push(...r.E);
    }
    if (out) { const id = { pe: 'pe8', arts: 'ar7', sci: 'sc7', med: 'md7', eng: 'en7', music: 'mu8' }[fac]; await pg.evaluate(([id, fac]) => { FP.Set.speed = 1; const S = FP.S = FP.fresh('ต้นหน', 'normal'); S.party = ['hero', 'rice', 'mai', 'khun'].map(k => FP.Char.make(k, FP.CHARS[k]?.name || 'ต้นหน', fac, 10)); S.party[0].sk[id] = 1; const B = new FP.Battle({ party: S.party, group: ['desk', 'dict'], bag: S.bag, used: {}, dream: 0, diff: 'normal', edu: 'sec', area: 1 }), v = new FP.BattleView('bg_hall', false); B.v = v; B.turnMult = 1; v.mount(B); B.act(B.allies[0], FP.Char.skills(S.party[0]).find(s => s.id === id)); }, [id, fac]);
      for (let i = 0; i < 3; i++) { await pg.waitForFunction(t => FP.SkillFx.S?.t > t, [1.7, 4.2, 6.6][i], { timeout: 60000 }); await pg.screenshot({ path: path.join(out, `${fac}${i}.png`) }); } await pg.click('.skip'); await pg.waitForTimeout(300); if (await pg.$('.skfx')) bad.push('ข้ามไม่ได้'); }
  }));
  console.log('เล่น', n, 'ครั้ง', 'ผิดพลาด', bad.length, [...new Set(bad)].slice(0, 25)); process.exitCode = bad.length ? 1 : 0; await b.close(); srv.close();
});
