/* เล่นจริงในเบราว์เซอร์ตั้งแต่เริ่มจนจบด่าน แล้วถ่ายภาพหน้าจอ: node tests/play.js [กว้าง] [สูง] [โฟลเดอร์ภาพ] */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const [W, H, OUT] = [+process.argv[2] || 1100, +process.argv[3] || 720, process.argv[4] || '/tmp/fp-shots'];
const root = path.join(__dirname, '..'), mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png' };
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': mime[path.extname(f)] || 'text/plain' }); r.end(d); }); }).listen(0);
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: W, height: H }, hasTouch: W < 620 });
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => m.type() === 'error' && !/fonts|ERR_/.test(m.text()) && errs.push(m.text()));
  await pg.route(/fonts\.g/, r => r.abort());
  await pg.goto('http://localhost:' + srv.address().port);
  const shot = async n => pg.screenshot({ path: path.join(OUT, n + '.png') });
  const seen = new Set(), once = async n => { if (!seen.has(n)) { seen.add(n); await pg.waitForTimeout(250); await shot(n); } };
  await pg.waitForSelector('.title'); await shot('01-title');
  await pg.evaluate(() => { FP.Set.text = 0; FP.Set.sound = false; FP.Set.speed = .02; /* เร่งเฉพาะการรอ ไม่แตะกติกา */ const sl = FP.sleep; FP.sleep = ms => sl(ms * .1); const mv = FP.World.slide; FP.World.slide = function (o, dt, sp) { return mv.call(this, o, dt, o === this.pl ? sp * 5 : sp); }; });

  await pg.click('text=เริ่มเกมใหม่'); await shot('03-new'); await pg.click('text=เริ่มคาบสุดท้าย');
  /* บอต: กดผ่านบทพูด เลือกคณะ ตอบคำถาม (ถูก ~85%) และสั่งโจมตี */
  const bot = async () => pg.evaluate(() => {
    const top = FP.UI.top; if (!top) return FP.mode; const el = top.el, q = s => el.querySelector(s), vis = b => b && !b.disabled;
    const scroll = document.documentElement.scrollWidth > innerWidth || [...el.querySelectorAll('.panel,.box,.page,.dialog')].some(e => e.scrollWidth > e.clientWidth + 1); if (scroll) (window.__wide ||= new Set()).add(el.className);
    if (el.classList.contains('scene')) { window.__s = (q('.scene.full') || el.classList.contains('full')) && q('.cg [data-id]')?.dataset.id; q('.next').click(); return 'scene:' + (window.__s || ''); }
    if (el.classList.contains('modal')) { const t = q('h2').textContent; if (/สติหลุดลอย/.test(t)) { window.__lost = (window.__lost || 0) + 1; window.__lose = 0; } q('button.main, button').click(); return 'modal:' + t; }
    if (el.classList.contains('page')) { const L = q('.lines') && q('footer button.main'); if (L) { L.click(); return 'fac'; } if (q('.gsec')) { const v = [...el.querySelectorAll('.gcard button, .gstats button')].filter(vis); if (v.length) { FP.pick(v).click(); (window.__up = (window.__up || 0) + 1); return 'up'; } q('.close').click(); return 'closed'; } const f = el.querySelectorAll('.fac'); if (f.length) { const n = FP.S.party.length === 1 && !FP.S.flags.firstFoe ? 0 : [3, 4, 1][FP.S.party.length - 1]; f[n].click(); return 'fac'; } if (q('.report')) return 'END'; if (q('nav')) { q('.close').click(); return 'closed'; } }
    if (el.classList.contains('battle')) {
      const o = [...el.querySelectorAll('.opt')], live = o.filter(vis);
      if (live.length) { const as = [...el.querySelectorAll('.assist')].filter(vis); if (as.length && !window.__lose && Math.random() < .35) { const a = FP.pick(as); (window.__as ||= new Set()).add(a.querySelector('strong span').textContent); a.click(); return 'assist'; } const v = o.map(x => x.querySelector('span').textContent), b = FP.__b; const i = window.__lose ? o.findIndex((x, k) => vis(x) && k !== b.q.answer) : Math.random() < .85 ? b.q.answer : o.indexOf(live[0]); if (vis(o[i])) o[i].click(); return 'answer'; }
      const c = [...el.querySelectorAll('.cmd')].filter(vis); if (c.length) { const sy = c.filter(x => x.classList.contains('style')); if (sy.length) { const x = sy[Math.floor(Math.random() * sy.length)]; (window.__team ||= {})[x.firstChild.textContent] = 1; x.click(); return 'team'; } const tm = c.find(x => x.classList.contains('team')); if (tm) { (window.__team ||= {})[tm.firstChild.textContent] = 1; tm.click(); return 'team'; } const sk = c.find(x => x.textContent.startsWith('สกิล') && Math.random() < .5); (sk || (c.length > 1 && !el.querySelector('.back') ? c[0] : FP.pick(c))).click(); return 'cmd'; }
      const m = q('.panel .main'); if (m) { m.click(); return 'tap'; }
    }
    return 'wait';
  });
  await pg.evaluate(() => { const C = FP.Battle; FP.Battle = class extends C { constructor(o) { super(o); FP.__b = this; } }; });
  const settle = async (lim = 9000) => { // เล่นจนกลับมาเดินได้
    for (let i = 0; i < lim; i++) {
      const st = await pg.evaluate(() => FP.UI.top ? FP.UI.top.el.className + '|' + (FP.UI.top.el.querySelector('.opt:not(:disabled)') ? 'q' : FP.UI.top.el.querySelector('.cmd') ? 'c' : '') + '|' + (FP.UI.top.el.querySelector('.gsec') ? 'g' : FP.UI.top.el.querySelector('.fac') ? 'f' : FP.UI.top.el.querySelector('.lines') ? 'd' : '') : FP.mode);
      if (st === 'world') { await pg.waitForTimeout(30); if (await pg.evaluate(() => !FP.UI.top && FP.mode === 'world')) return; continue; }
      if (st.startsWith('scene')) { const id = await pg.evaluate(() => document.querySelector('.scene.full .cg [data-id]')?.dataset.id); if (['cg_01', 'cg_05', 'cg_10', 'cg_12'].includes(id) && await pg.evaluate(() => !document.querySelector('.dialog').hidden && !document.querySelector('.face').hidden)) await once('cut-' + id); }
      if (/q\|/.test(st)) await once('battle-q-' + (await pg.evaluate(() => FP.S.party.length)) + (await pg.evaluate(() => FP.__b.boss ? 'boss' : '')));
      if (/c\|/.test(st)) await once('battle-c-' + (await pg.evaluate(() => FP.S.party.length)));
      if (/f$/.test(st)) await once('fac-' + (await pg.evaluate(() => FP.S.party.length))); if (/d$/.test(st)) await once('fac-detail'); if (/g$/.test(st)) await once('grow-' + (await pg.evaluate(() => FP.S.party.length)));
      if (/modal/.test(st)) await once('modal-' + (await pg.evaluate(() => FP.UI.top?.el.querySelector('h2')?.textContent || 'x')).replace(/[^ก-๙a-z0-9]/gi, '').slice(0, 14));
      const r = await bot(); if (r === 'END') return 'END'; await pg.waitForTimeout(12);
    }
    throw new Error('ค้างที่ ' + await pg.evaluate(() => FP.mode + ' ' + FP.UI.top?.el.outerHTML.slice(0, 600)));
  };
  let go = async (map, c) => { // เดินไปยังจุดบนแผนที่ด้วยการคลิกแบบผู้เล่น
    for (let i = 0; i < 40; i++) {
      const here = await pg.evaluate(([map, c]) => { if (FP.S.map !== map) return 'other'; const p = FP.World.find(FP.World.map, c), e = FP.World.map.ents[c]; if (e?.type !== 'door' && (Math.abs(FP.World.pl.tx - p[0]) + Math.abs(FP.World.pl.ty - p[1]) <= (e?.reach || 1)) && window.__used === c) { window.__used = null; return 'there'; } window.__used = c; FP.World.pl.safe = 0; FP.World.goto(...p); return 'going'; }, [map, c]);
      if (here !== 'going') return here;
      for (let k = 0; k < 400; k++) { await pg.waitForTimeout(15); const s = await pg.evaluate(() => [!!FP.UI.top || FP.mode !== 'world', FP.World.path === null && FP.World.pl.p === 1]); if (s[0]) { if (await settle() === 'END') return 'END'; if (await pg.evaluate(([map, c]) => { const d = FP.MAPS[map].ents[c]; return FP.S.map === map && d.type === 'door' && d.need && !FP.S.flags[d.need]; }, [map, c])) return 'locked'; break; } if (s[1]) break; }
    }
    throw new Error('เดินไม่ถึง ' + map + ':' + c);
  };
  { const g = go; go = async (m, c) => { const r = await g(m, c); if (process.env.V) console.log('  ', m + ':' + c, r, await pg.evaluate(() => FP.S.map + ' ' + FP.World.pl.x + ',' + FP.World.pl.y + ' ' + FP.mode)); return r; }; }
  const flags = () => pg.evaluate(() => Object.keys(FP.S.flags).join(' ') + ' | ' + FP.S.party.map(c => `${c.name} Lv${c.lv} ${c.fac}`).join(', ') + ' | ' + FP.S.coins + 'บ.');
  await settle(); await shot('04-room45');
  await go('room45', 't'); await go('room45', 'c'); await go('room45', 'a'); await settle(); console.log('ชั้น3', await flags());
  await go('hall3', 'x'); await shot('05-hall3'); await go('hall3', 'z'); await go('hall3', 'b'); await go('room43', 'h'); console.log('ข้าวหอม', await flags()); await go('room43', 'a');
  await go('hall3', 'c'); await go('store3', 'c'); await go('store3', 'a'); await go('hall3', 'z'); await settle(); await shot('06-hall2');
  await go('hall2', 's'); await go('hall2', 'd'); await go('hall2', 'c'); await go('lab', 'h'); console.log('ไม้เอก', await flags()); await go('lab', 'c'); await go('lab', 'a');
  await go('hall2', 'b'); await go('library', 'n'); for (const c of 'rvqu') await go('library', c); await shot('07-library'); await go('library', 'c'); await go('library', 'a'); console.log('ห้องสมุด', await flags());
  await pg.evaluate(() => FP.heal()); await go('hall2', 'd'); await go('staff', 'k'); await go('staff', 'c'); console.log('สมุดเช็กชื่อ', await flags()); await go('staff', 'a');
  await go('hall2', 'y'); await settle(); await go('hall1', 'b'); await go('nurse', 'k'); await go('nurse', 'a'); console.log('ขุนพล', await flags());
  await go('hall1', 'c'); await pg.evaluate(() => FP.World.goto(...FP.World.find(FP.World.map, 'u'))); await pg.waitForTimeout(1500);
  for (let i = 0; i < 200 && !(await pg.evaluate(() => !!FP.UI.top?.el.querySelector('nav b'))); i++) { await pg.evaluate(() => FP.UI.top?.el.querySelector('.next')?.click()); await pg.waitForTimeout(20); }
  await shot('08-shop'); await settle(); await go('coop', 'a'); await shot('09-hall1');
  await pg.evaluate(() => FP.World.key({ code: 'KeyM', preventDefault() {} })); await shot('10-menu'); for (const [i, n] of [[2, 'up'], [3, 'items'], [4, 'gear'], [5, 'notes'], [6, 'set']]) { await pg.click(`.menu nav button:nth-child(${i})`); await shot('10-menu-' + n); } await pg.click('.close');
  await go('hall1', 'j'); /* ระหว่างทางอาจโดนตัวอื่นดัก จึงเดินไปหายามซ้ำจนประตูเปิด */
  for (let i = 0; i < 8 && !(await pg.evaluate(() => FP.S.flags.gateOpen)); i++) {
    if (await pg.evaluate(() => { const g = FP.World.foes.find(f => f.d.sets); if (!g) return false; FP.World.goto(g.x, g.y); return true; })) for (let k = 0; k < 60 && await pg.evaluate(() => !FP.UI.top && FP.mode === 'world'); k++) await pg.waitForTimeout(80);
    await settle();
  }
  if (!(await pg.evaluate(() => FP.S.flags.gateOpen))) throw new Error('ยามไม่ยอมสู้ ประตูหอประชุมไม่เปิด'); console.log('ยาม', await flags());
  /* LOSE=1: บังคับแพ้บอสรอบแรก เพื่อตรวจว่าเดินจากโต๊ะที่ตื่นกลับไปสู้ใหม่ได้จริง */
  await pg.evaluate(lose => { FP.heal(); if (lose) { window.__lose = 1; FP.S.party.forEach(c => c.hp = 1); } }, !!process.env.LOSE); let end = await go('hall1', 'd');
  for (let i = 0; i < 6 && end !== 'END'; i++) { end = await go('hallBig', 'k').catch(e => { throw e; }); if (end === 'other') { for (const [m, c] of [['room45', 'a'], ['hall3', 'z'], ['hall2', 'y'], ['hall1', 'd']]) if (await pg.evaluate(() => FP.S.map) === m) await go(m, c); await pg.evaluate(() => FP.heal()); } }
  await shot('11-ending'); console.log('จบ', end, 'แพ้', await pg.evaluate(() => window.__lost || 0), 'ครั้ง', await flags());
  console.log('ล้นจอ:', await pg.evaluate(() => [...(window.__wide || [])])); console.log('สกิลช่วยตอบที่ใช้:', await pg.evaluate(() => [...(window.__as || [])].join(', '))); console.log('ลงแต้ม', await pg.evaluate(() => window.__up || 0), 'ครั้ง ท่ารวมทีม:', await pg.evaluate(() => Object.keys(window.__team || {}).join(', '))); console.log('error:', errs);
  await br.close(); srv.close(); process.exit(errs.length || end !== 'END' ? 1 : 0);
})().catch(e => { console.error('ล้มเหลว:', e.message); process.exit(1); });
