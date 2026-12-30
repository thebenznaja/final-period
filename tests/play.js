/* เล่นจริงในเบราว์เซอร์ตั้งแต่เริ่มจนจบด่าน แล้วถ่ายภาพหน้าจอ: node tests/play.js [กว้าง] [สูง] [โฟลเดอร์ภาพ] */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const [W, H, OUT] = [+process.argv[2] || 1100, +process.argv[3] || 720, process.argv[4] || '/tmp/fp-shots'];
const root = path.join(__dirname, '..'), mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png' };
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': mime[path.extname(f)] || 'text/plain' }); r.end(d); }); }).listen(0);
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: W, height: H }, hasTouch: W < 620 });
  const errs = []; pg.on('pageerror', e => errs.push(/includes/.test(e.message) ? e.stack.split('\n').slice(0, 4).join(' ') : e.message)); pg.on('response', r => { if (r.status() === 404) console.log('404', r.url()); }); pg.on('console', m => m.type() === 'error' && !/fonts|ERR_/.test(m.text()) && errs.push(m.text()));
  await pg.route(/fonts\.g/, r => r.abort());
  await pg.goto('http://localhost:' + srv.address().port);
  const shot = async n => pg.screenshot({ path: path.join(OUT, n + '.png') });
  const seen = new Set(), once = async n => { if (!seen.has(n)) { seen.add(n); await pg.waitForTimeout(250); await shot(n); } };
  await pg.waitForSelector('.title'); await shot('01-title');
  await pg.evaluate(() => { FP.Set.text = 0; FP.Set.sound = false; FP.Set.speed = .02; /* เร่งเฉพาะการรอ ไม่แตะกติกา */ const sl = FP.sleep; FP.sleep = ms => sl(ms * .1); const mv = FP.World.slide; FP.World.slide = function (o, dt, sp) { return mv.call(this, o, dt, o === this.pl ? sp * 5 : sp); }; });

  /* SAVEIN/SAVEOUT=ไฟล์: เล่นต่อจากเซฟจริงของด่านก่อน (tests/full.sh) โดยไม่ฟื้นเลือดให้ฟรี */
  const IN = process.env.SAVEIN, fin = async () => { console.log('แพ้ใคร', await pg.evaluate(() => (window.__lostTo || []).join(' / '))); if (process.env.SAVEOUT) fs.writeFileSync(process.env.SAVEOUT, await pg.evaluate(() => FP.encode(FP.S))); };
  if (IN || process.env.SAVEOUT) await pg.evaluate(() => { window.__chain = 1; });
  if (process.env.ACU) await pg.evaluate(a => { window.__acu = a; }, +process.env.ACU); if (process.env.EDU) await pg.evaluate(e => { const f = FP.fresh; FP.fresh = (n, d) => f(n, d, e); }, process.env.EDU);
  /* ACT2=3|4: เริ่มจากเซฟที่จบด่าน 1 แล้ว ด้วยทีมตามจำนวน */
  const A5 = +process.env.ACT5 || 0, A4 = +process.env.ACT4 || A5, A3 = +process.env.ACT3 || A4, A2 = +process.env.ACT2 || A3; // ACT3=3|4: เริ่มจากเซฟที่จบด่าน 2
  if (IN) { if (!(await pg.evaluate(t => { const S = FP.decode(t); if (!S) return 0; FP.UI.stack.slice().forEach(l => FP.UI.pop(l.el)); if (!S.flags.cleared3) Object.assign(S, { map: 'hall1', x: 17, y: 4 }); FP.resume(S); return 1; }, fs.readFileSync(IN, 'utf8')))) throw new Error('เซฟโหลดไม่ได้'); }
  if (A2 && !IN) await pg.evaluate(n => { const S = FP.fresh('ต้นหน', 'normal'); S.party = ['hero', 'rice', 'mai', 'khun'].slice(0, n).map((k, i) => { const c = FP.Char.make(k, FP.CHARS[k].name || 'ต้นหน', ['pe', 'arts', 'sci', 'music'][i], 7); FP.Char.auto(c); return c; }); for (const k in FP.MAPS) if (k[0] !== 'f') S.flags[k] = 1; Object.assign(S.flags, { started: 1, firstFoe: 1, napLesson: 1, rice: 1, mai: 1, key: 1, gateOpen: 1, cleared: 1 }); if (n > 3) S.flags.khun = 1; delete S.fest; Object.assign(S, { map: 'hall1', x: 17, y: 4, bag: { bread: 5, tea: 2, balm: 3, eraser: 2 } }); FP.UI.stack.slice().forEach(l => FP.UI.pop(l.el)); FP.resume(FP.decode(FP.encode(S))); FP.heal(); }, A2);
  if (A3 && !IN) await pg.evaluate(() => { for (const k in FP.MAPS) if (k[0] !== 'l' || k === 'library' || k === 'lab') FP.S.flags[k] = 1; Object.assign(FP.S.flags, { act2: 1, cleared2: 1 }); FP.S.party.forEach(c => { c.lv = 9; FP.Char.auto(c); }); FP.heal(); });
  if (A4 && !IN) await pg.evaluate(() => { for (const k in FP.MAPS) if (k[0] !== 'x') FP.S.flags[k] = 1; Object.assign(FP.S.flags, { act3: 1, cleared3: 1, named: 1, buaMet: 1 }); FP.S.cards = { pe: 1 }; FP.S.party.forEach(c => { c.lv = 12; c.job = 1; FP.Char.auto(c); }); FP.heal(); });
  if (!A2) { await pg.click('text=เริ่มเกมใหม่'); await shot('03-new'); await pg.click('text=เริ่มคาบสุดท้าย'); }
  /* บอต: กดผ่านบทพูด เลือกคณะ ตอบคำถาม (ถูก ~85%) และสั่งโจมตี */
  const bot = async () => pg.evaluate(() => {
    const top = FP.UI.top; if (!top) return FP.mode; const el = top.el, q = s => el.querySelector(s), vis = b => b && !b.disabled;
    const scroll = document.documentElement.scrollWidth > innerWidth || [...el.querySelectorAll('.panel,.box,.page,.dialog')].some(e => e.scrollWidth > e.clientWidth + 1); if (scroll) (window.__wide ||= new Set()).add(el.className);
    if (el.classList.contains('scene')) { window.__s = (q('.scene.full') || el.classList.contains('full')) && q('.cg [data-id]')?.dataset.id; q('.next').click(); return 'scene:' + (window.__s || ''); }
    if (el.classList.contains('booth')) { (window.__booth ||= {})[q('h2').textContent] = 1; const o = [...el.querySelectorAll('.opt')], cd = [...el.querySelectorAll('.mcard:not(.up)')]; if (cd.length) { const op = q('.mcard.up:not(.ok)'), m = op && Math.random() < .7 && cd.find(x => x.dataset.k === op.dataset.k); if (el.querySelectorAll('.mcard.up:not(.ok)').length < 2) (m || FP.pick(cd)).click(); return 'booth'; } if (o.length) { if (!o.some(x => /right|wrong/.test(x.className))) o[Math.random() < .85 ? FP.Booth.now.answer : 0].click(); return 'booth'; } const r = [...el.querySelectorAll('.row button')]; if (r.length) FP.pick(r).click(); return 'booth'; }
    { const done = [...el.querySelectorAll('.box button')].find(b => b.textContent === 'ตามนี้'); if (done) { done.click(); return 'split'; } }
    if (el.classList.contains('modal') && /แลกของรางวัล/.test(q('h2').textContent)) { const b = [...el.querySelectorAll('button')]; b[FP.S.fest.tix > 12 ? 0 : b.length - 1].click(); return 'prize'; }
    if (el.classList.contains('modal') && /ไม่ลืมตา|จะตอบว่า|ยื่นมือ|วงหัวเราะ|คนรอบวง|ลูกที่ร้อย|ขุนพลถือ/.test(q('h2').textContent)) { const b = [...el.querySelectorAll('button')], w = window.__kind && b.find(x => /เหนื่อยมานาน|คนที่ไม่มีในใบ|ลองหยุดพูด|ฉันเดินตามเสียง|ลูกที่พลาดก่อน|นายยืนข้างหน้า|ยื่นมือ/.test(x.textContent)); (w || FP.pick(b)).click(); return 'talk'; }
    if (el.classList.contains('modal')) { const t = q('h2').textContent, B = [...el.querySelectorAll('button')]; { const a = Object.values(FP.LOSTWORDS).flat().find(w => w[1] === t); if (a) { (B.find(x => x.textContent === a[2][Math.random() < .8 ? 0 : 1]) || B[0]).click(); return 'word'; } if (/จะข้ามสะพานไปที่ไหน/.test(t)) { B[0].click(); return 'bridge'; } if (/^ใครทำให้/.test(t)) { B[window.__acc ?? 3].click(); return 'accuse'; } if (/บรรทัดที่ว่างอยู่/.test(t) && !window.__late) { window.__late = 1; B[1].click(); return 'later'; } } if (/สติหลุดลอย/.test(t)) { window.__lost = (window.__lost || 0) + 1; (window.__lostTo ||= []).push(FP.S.map + ':' + FP.__b.foes.map(f => f.id + f.L) + ' vs ' + FP.__b.allies.map(u => u.name + u.ref.lv)); window.__lose = 0; } q('button.main, button').click(); return 'modal:' + t; }
    if (el.classList.contains('page')) { const L = q('.lines') && q('footer button.main'); if (L) { L.click(); return 'fac'; } if (q('.gsec')) { const v = [...el.querySelectorAll('.gcard button, .gstats button')].filter(vis); if (v.length) { FP.pick(v).click(); (window.__up = (window.__up || 0) + 1); return 'up'; } q('.close').click(); return 'closed'; } const f = el.querySelectorAll('.fac'); if (f.length) { const n = FP.S.party.length === 1 && !FP.S.flags.firstFoe ? 0 : [3, 4, 1, 2][FP.S.party.length - 1]; f[n].click(); return 'fac'; } if (q('.report')) return 'END'; if (q('nav')) { q('.close').click(); return 'closed'; } }
    if (el.classList.contains('battle')) {
      const o = [...el.querySelectorAll('.opt')], live = o.filter(vis);
      if (live.length) { const as = [...el.querySelectorAll('.assist')].filter(vis); if (as.length && !window.__lose && Math.random() < .35) { const a = FP.pick(as); (window.__as ||= new Set()).add(a.querySelector('strong span').textContent); a.click(); return 'assist'; } const v = o.map(x => x.querySelector('span').textContent), b = FP.__b; const i = window.__lose ? o.findIndex((x, k) => vis(x) && k !== b.q.answer) : Math.random() < (window.__acu || .85) ? b.q.answer : o.indexOf(live[0]); if (vis(o[i])) o[i].click(); return 'answer'; }
      const c = [...el.querySelectorAll('.cmd')].filter(vis); if (c.length) { const sy = c.filter(x => x.classList.contains('style')); if (sy.length) { const x = sy[Math.floor(Math.random() * sy.length)]; (window.__team ||= {})[x.firstChild.textContent] = 1; x.click(); return 'team'; } const bs = c.find(x => x.classList.contains('burst') && !x.classList.contains('on')) || (Math.random() < .1 && c.find(x => x.classList.contains('burst'))); if (bs) { const k = bs.firstChild.textContent; (window.__bst ||= {})[k] = (window.__bst[k] || 0) + 1; bs.click(); return 'burst'; } const tm = c.find(x => x.classList.contains('team')); if (tm) { (window.__team ||= {})[tm.firstChild.textContent] = 1; tm.click(); return 'team'; } const sk = c.find(x => x.textContent.startsWith('สกิล') && Math.random() < .5); (sk || (c.length > 1 && !el.querySelector('.back') ? c[0] : FP.pick(c))).click(); return 'cmd'; }
      const m = q('.panel .main'); if (m) { m.click(); return 'tap'; }
    }
    return 'wait';
  });
  await pg.evaluate(() => { const C = FP.Battle; FP.Battle = class extends C { constructor(o) { super(o); FP.__b = this; } }; });
  const settle = async (lim = 9000) => { // เล่นจนกลับมาเดินได้
    for (let i = 0; i < lim; i++) {
      const st = await pg.evaluate(() => FP.UI.top ? FP.UI.top.el.className + '|' + (FP.UI.top.el.querySelector('.opt:not(:disabled)') ? 'q' : FP.UI.top.el.querySelector('.cmd') ? 'c' : '') + '|' + (FP.UI.top.el.querySelector('.gsec') ? 'g' : FP.UI.top.el.querySelector('.fac') ? 'f' : FP.UI.top.el.querySelector('.lines') ? 'd' : '') : FP.mode);
      if (st === 'world') { await pg.waitForTimeout(30); if (await pg.evaluate(() => !FP.UI.top && FP.mode === 'world')) return; continue; }
      if (st.startsWith('scene')) { const id = await pg.evaluate(() => document.querySelector('.scene.full .cg [data-id]')?.dataset.id); if (['cg_01', 'cg_05', 'cg_10', 'cg_12', 'cg_13', 'cg_14', 'cg_15', 'cg_16', 'cg_17', 'cg_18', 'cg_19', 'cg_20', 'cg_21', 'cg_22', 'cg_23'].includes(id) && await pg.evaluate(() => !document.querySelector('.dialog').hidden && !document.querySelector('.face').hidden)) await once('cut-' + id); }
      if (/q\|/.test(st)) await once('battle-q-' + (await pg.evaluate(() => FP.__b.allies.length + (FP.__b.boss ? 'boss' + FP.__b.phase : FP.__b.foes[0].m.rival || ''))));
      if (/c\|/.test(st)) await once('battle-c-' + (await pg.evaluate(() => FP.S.party.length)));
      if (/f$/.test(st)) await once('fac-' + (await pg.evaluate(() => FP.S.party.length))); if (/d$/.test(st)) await once('fac-detail'); if (/g$/.test(st)) await once('grow-' + (await pg.evaluate(() => FP.S.party.length)));
      { const b = await pg.evaluate(() => document.querySelector('.booth h2')?.textContent); if (b) await once('booth-' + b); }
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
  if (A5) {
    const say = async t => console.log(t, (await flags()).replace(/^.*?\| /, ''), await pg.evaluate(() => JSON.stringify(FP.S.a5))), got = k => pg.evaluate(k => !!FP.S.flags[k], k), map = () => pg.evaluate(() => FP.S.map), fail = m => { throw new Error(m); };
    if (process.env.ACC) await pg.evaluate(n => { window.__acc = n; }, +process.env.ACC);
    if (IN) await pg.evaluate(() => { FP.toAct5(); }); else await pg.evaluate(un => { const S = FP.S; Object.assign(S.flags, { act4: 1, cleared4: 1, ...(un ? {} : { spareKey: 1 }) }); for (const k in FP.MAPS) if (k[0] === 'x') S.flags[k] = 1; FP.A4.s.uncle = un; if (!FP.A4.get('bua')) S.party.push(FP.Char.make('bua', 'ใบบัว', 'music', 16)); if (!FP.A4.get('khun')) S.party.push(FP.Char.make('khun', 'ขุนพล', 'pe', 17)); S.party.forEach(c => { c.lv = c.id === 'bua' ? 16 : 17; c.job = 1; FP.Char.auto(c); FP.Burst.unlock(c); }); FP.toAct5(); }, A5 === 4 ? 1 : 0);
    await pg.waitForTimeout(500); await settle(); await shot('51-gate'); await say('หน้าอาคาร'); await go('ygate', 'p'); await go('ygate', 'r'); await go('ygate', '1').catch(() => {}); await go('ygate', 'w'); if (!(await got('uncle6'))) fail('คุยกับลุงไม่ได้');
    for (let i = 0; i < 12 && await map() === 'ygate'; i++) { await go('ygate', 'b').catch(() => {}); await settle(); } if (await map() !== 'yhall') fail('เข้าอาคารไม่ได้ ' + await map()); await shot('52-hall1'); await say('ชั้น 1'); if (await go('yhall', 'b') !== 'locked') fail('ขึ้นชั้น 2 ได้ก่อนคืนคำขอ'); await go('yhall', 'k'); await go('yhall', 'q');
    for (const [d, m, w] of [['x', 'yexam', 1], ['y', 'yfair', 2], ['z', 'ybook', 3]]) for (let i = 0; i < 10 && !(await pg.evaluate(w => FP.S.a5.wish[w], w)); i++) { if (await map() !== m) { await go('yhall', d); await settle(); } if (!i) await shot('53-' + m); if (await map() === m) await go(m, 'n').catch(() => {}); await settle(); if (await pg.evaluate(w => FP.S.a5.wish[w], w)) { await go(m, 'a'); await settle(); await say(m); } }
    if (!(await got('wish3'))) fail('คืนคำขอไม่ครบ'); await go('yhall', 'b'); await settle(); await shot('54-hall2'); for (const c of 'xyz') await go('yhall2', c); if (process.env.LOSE) await pg.evaluate(() => { window.__lose = 1; });
    for (let i = 0; i < 10 && !(await got('beatCount')); i++) { if (await map() === 'ygate') { await go('ygate', 'b'); await settle(); } if (await map() === 'yhall') { await go('yhall', 'b'); await settle(); } if (await map() !== 'yhall2') fail('หลงไป ' + await map()); await go('yhall2', 'b').catch(() => {}); await settle(); } await say('ผู้อำนวยการ'); for (let i = 0; i < 3 && await map() !== 'yrest'; i++) { await go('yhall2', 'b'); await settle(); }
    await shot('55-rest'); if (await go('yrest', 'b') !== 'locked') fail('เข้าห้องสุดท้ายได้ก่อนคุยครบ'); await go('yrest', 't'); for (const c of '1234') { await go('yrest', c); await settle(); } await say('คุยครบ'); await go('yrest', 'b'); await settle(); await shot('56-last');
    let end = ''; for (let i = 0; i < 10 && end !== 'END'; i++) { if (await map() === 'yrest') { await go('yrest', 'b'); await settle(); } end = await go('ylast', 'n'); } await shot('57-ending5'); await say('จบ ' + end);
    console.log('แพ้', await pg.evaluate(() => window.__lost || 0), 'Burst', await pg.evaluate(() => JSON.stringify(window.__bst || {})), 'คัตซีนพัง:', await pg.evaluate(() => (FP.SkillFx.fail || []).slice(0, 5)), 'ล้นจอ:', await pg.evaluate(() => [...(window.__wide || [])]), 'error:', [...new Set(errs)].slice(0, 8));
    if (end === 'END') { await pg.click('text=สำรวจอาคารต่อ'); await pg.waitForTimeout(500); await shot('58-after'); await pg.evaluate(() => FP.World.key({ code: 'KeyM', preventDefault() {} })); await pg.waitForTimeout(200); await shot('59-menu'); }
    await fin(); await br.close(); srv.close(); process.exit(errs.filter(e => !/404/.test(e)).length || end !== 'END' ? 1 : 0);
  }
  if (A4) {
    const say = async t => console.log(t, (await flags()).replace(/^.*?\| /, ''), await pg.evaluate(() => JSON.stringify(FP.S.a4))), got = k => pg.evaluate(k => !!FP.S.flags[k], k), map = () => pg.evaluate(() => FP.S.map), fail = m => { throw new Error(m); };
    if (process.env.ACC) await pg.evaluate(n => { window.__acc = n; }, +process.env.ACC);
    await pg.evaluate(() => { FP.toAct4(); }); await pg.waitForTimeout(400); await settle(); await shot('41-bridge'); await say('สะพาน'); await go('xbridge', '1'); await settle(); await say('แยกกัน');
    for (let n = 0; n < 40 && await map() !== 'xrest'; n++) {
      await settle(); const m = await map(); if (m === 'xrest') break; if (!/^x(lab|track|cast|dir|desk)$/.test(m)) fail('หลงไป ' + m); await once('42-' + m);
      if (!(await pg.evaluate(() => window.__ex?.[FP.S.map]))) { await pg.evaluate(() => { (window.__ex ||= {})[FP.S.map] = 1; }); for (const c of 'xyz') if (await map() === m) await go(m, c); if (await pg.evaluate(() => { const g = FP.World.foes[0]; if (g) FP.World.goto(g.x, g.y); return !!g; })) { await pg.waitForTimeout(400); await settle(); } }
      if (await map() === m) { await go(m, 'n'); await say(m); }
    }
    await settle(); await shot('43-xrest'); await say('รวมตัว'); if (await go('xrest', 'c') !== 'locked') fail('ออกลานกริ่งได้ก่อนเวลา'); await go('xrest', 't');
    const hub = async d => { for (let i = 0; i < 4 && await map() !== d; i++) { const m = await map(); if (m !== 'xrest') await go(m, 'a'); else if (d !== 'xrest') await go('xrest', { x3: 'a', x4: 'b', xbell: 'c' }[d]); await settle(); } };
    await hub('x3'); await say('อาคาร 3'); await shot('44-x3'); if (await go('x3', 'b') !== 'locked') fail('เข้าหาบอสได้ก่อนกดคันโยก'); await go('x3', 'q'); for (let i = 0; i < 6 && !(await got('sw3')); i++) { await hub('x3'); await go('x3', 'w'); }
    await hub('xrest'); await hub('x4'); await say('อาคาร 4'); await shot('45-x4'); for (let i = 0; i < 6 && !(await got('sw4')); i++) { await hub('x4'); await go('x4', 'w'); }
    const boss = async (m, f) => { for (let i = 0; i < 8 && !(await got(f)); i++) { if (await map() !== m + 'b') { await hub('xrest'); await hub(m); await go(m, 'b'); await settle(); } if (await map() === m + 'b' && !(await got(f))) await go(m + 'b', 'k').catch(() => {}); await settle(); } await say(f); };
    await boss('x4', 'beat4'); await boss('x3', 'beat3'); if (!(await got('bothBeat'))) fail('ไม่ชนะบอสครบ');
    await hub('xrest'); await go('xrest', 'c'); await settle(); await shot('46-xbell'); let end = ''; for (let i = 0; i < 8 && end !== 'END'; i++) end = await go('xbell', 'n');
    await shot('47-ending4'); await say('จบ ' + end); console.log('แพ้', await pg.evaluate(() => window.__lost || 0), 'Burst', await pg.evaluate(() => JSON.stringify(window.__bst || {})), 'สำรอง', await pg.evaluate(() => (FP.S.bench || []).map(c => c.name + c.lv).join()), 'คัตซีนพัง:', await pg.evaluate(() => (FP.SkillFx.fail || []).slice(0, 5)), 'ล้นจอ:', await pg.evaluate(() => [...(window.__wide || [])]), 'error:', [...new Set(errs)].slice(0, 8));
    if (end === 'END') { await pg.click('text=สำรวจอาคารต่อ'); await pg.waitForTimeout(500); await shot('48-after'); await pg.evaluate(() => FP.World.key({ code: 'KeyM', preventDefault() {} })); await pg.click('.menu nav button:nth-child(2)'); await pg.evaluate(() => document.querySelector('.gburst')?.scrollIntoView()); await shot('49-burst'); }
    await fin(); await br.close(); srv.close(); process.exit(errs.filter(e => !/404/.test(e)).length || end !== 'END' ? 1 : 0);
  }
  if (A3) {
    const say = async t => console.log(t, await flags(), await pg.evaluate(() => JSON.stringify({ ...FP.S.lib, clues: FP.Lib.n }))), got = k => pg.evaluate(k => !!FP.S.flags[k], k);
    const all = !process.env.MISS; if (process.env.ACC) await pg.evaluate(n => { window.__acc = n; }, +process.env.ACC);
    await go('hall1', 'j'); await settle(); await shot('31-lhall'); if (await go('lhall', 'b') !== 'locked') throw new Error('เข้าชั้นหนังสือได้ก่อนคุยกับใบบัว');
    for (const c of all ? 'ndou' : 'nu') await go('lhall', c); await go('lhall', 'b'); await settle(); await shot('32-lstack'); await say('ชั้นหนังสือ');
    if (await go('lstack', 'h') !== 'locked' || await go('lstack', 'c') !== 'locked') throw new Error('ข้ามลำดับหนังสือได้');
    if (all) for (const c of 'wvqu') await go('lstack', c);
    const back = async () => { if (await pg.evaluate(() => FP.S.map === 'lhall')) await go('lhall', 'b'); };
    for (const [m, d, b, fl, ex] of [['lthai', 't', 'thai', 'bookThai', 'u'], ['ltale', 'e', 'tale', 'bookTale', 'ku'], ['lhist', 'h', 'hist', 'bookHist', 'ku']]) {
      if (m === 'lhist') for (let i = 0; i < 10 && !(await got('tornBeat')); i++) { await back(); await pg.evaluate(() => { if (!window.__chain) FP.heal(); const g = FP.World.foes.find(f => f.d.sets); if (g) FP.World.goto(g.x, g.y); }); for (let k = 0; k < 60 && await pg.evaluate(() => !FP.UI.top && FP.mode === 'world'); k++) await pg.waitForTimeout(60); await settle(); }
      for (let n = 0; n < 25 && !(await got(fl)); n++) {
        await pg.evaluate(() => { if (!window.__chain) FP.heal(); }); await back(); if (await pg.evaluate(() => FP.S.map === 'lstack')) { await go('lstack', d); await settle(); await once('33-' + m); }
        if (await pg.evaluate(m => FP.S.map !== m, m)) continue; if (all && !n) for (const c of ex) await go(m, c);
        const left = await pg.evaluate(b => [1, 2, 3].find(i => !FP.S.lib.words[b + i]), b); await go(m, left ? 'xyz'[left - 1] : 'n');
      }
      if (!(await got(fl))) throw new Error('เล่มไม่จบ ' + m); if (await pg.evaluate(() => FP.S.map[0] === 'l' && FP.S.map !== 'lstack' && FP.S.map !== 'lhall')) await go(m, 'a'); await say(m);
    }
    await back(); await go('lstack', 'q'); await pg.evaluate(() => FP.World.key({ code: 'KeyM', preventDefault() {} })); await pg.click('.menu nav button:nth-child(5)'); await shot('34-clues'); await pg.click('.close');
    const nap = await pg.evaluate(async () => { FP.S.lib.noise = 99.9; FP.World.pl.safe = 9; FP.World.pl.p = 0; FP.World.pl.tx = FP.World.pl.x; FP.Lib.tick(.1); return FP.World.foes.some(f => f.guard); }); if (!nap) throw new Error('เสียงดังแล้วไม่มีใครตามมา'); await shot('35-noise'); await pg.evaluate(() => { FP.World.foes = []; FP.World.pl.p = 1; });
    await go('lstack', 'c'); await settle(); await shot('36-lcard'); let end = ''; if (process.env.LOSE) await pg.evaluate(() => { window.__lose = 1; });
    for (let i = 0; i < 8 && end !== 'END'; i++) { await pg.evaluate(() => { if (!window.__chain) FP.heal(); }); await back(); if (await pg.evaluate(() => FP.S.map === 'lstack')) await go('lstack', 'c'); end = await go('lcard', 'k'); }
    await shot('37-ending3'); await say('จบ ' + end); console.log('แพ้', await pg.evaluate(() => window.__lost || 0), 'สำรอง', await pg.evaluate(() => (FP.S.bench || []).map(c => c.name + c.lv).join()), 'ล้นจอ:', await pg.evaluate(() => [...(window.__wide || [])]), 'error:', errs);
    if (end === 'END') { await pg.click('text=สำรวจอาคารต่อ'); await pg.waitForTimeout(500); await shot('38-after'); await pg.evaluate(() => FP.World.key({ code: 'KeyM', preventDefault() {} })); await pg.evaluate(() => { document.querySelector('.menu').scrollTop = 9999; }); await shot('39-team'); }
    await fin(); await br.close(); srv.close(); process.exit(errs.length || end !== 'END' ? 1 : 0);
  }
  if (A2) {
    if (process.env.KIND) await pg.evaluate(() => { window.__kind = 1; });
    const say = async t => console.log(t, await flags(), 'ตั๋ว', await pg.evaluate(() => JSON.stringify(FP.S.fest)));
    await go('hall1', 'j'); await settle(); await shot('21-fgate'); for (const c of 'xvwu') await go('fgate', c); await go('fgate', 'b'); await settle(); await say('เข้างาน');
    for (let i = 0; i < 12 && await pg.evaluate(() => FP.S.fest.tix < 16); i++) await go('falley', 'qwe'[i % 3]); await go('falley', 'z'); await say('ซุ้ม');
    for (let i = 0; i < 8 && !(await pg.evaluate(() => FP.S.flags.duelKong)); i++) await go('falley', 'k'); await go('falley', 'c'); await settle(); await say('ก้องภพ');
    if (await go('fcourt', 'a') !== 'locked') throw new Error('ออกจากลานได้ทั้งที่เพื่อนยังไม่ครบ');
    for (const [c, k] of [['r', 'rice'], ['m', 'mai'], ['k', 'khun']]) if (await pg.evaluate(k => FP.S.party.some(x => x.id === k), k)) await go('fcourt', c); await say('เพื่อน'); await shot('22-fcourt');
    if (await go('fcourt', 'b') !== 'locked') throw new Error('เข้าเวทีได้ทั้งที่ยังไม่พร้อม');
    await go('fcourt', 'u'); await go('fcourt', 'a'); await go('falley', 'a'); for (let i = 0; i < 8 && !(await pg.evaluate(() => FP.S.flags.duelThan)); i++) await go('fart', 't'); await go('fart', 'h'); await go('fart', 'u'); await go('fart', 'a');
    await go('falley', 'd'); for (let i = 0; i < 8 && !(await pg.evaluate(() => FP.S.flags.duelWa)); i++) await go('fmusic', 'w'); await go('fmusic', 'u'); await go('fmusic', 'a'); await say('ดวลครบ');
    for (let i = 0; i < 12 && await pg.evaluate(() => FP.S.fest.tix < 10); i++) await go('falley', 'qwe'[i % 3]);
    await go('falley', 'c'); await go('fcourt', 'b'); await go('fcourt', 'b'); await settle(); await say('เวที'); await shot('23-fstage'); let end = '';
    if (process.env.LOSE) await pg.evaluate(() => { window.__lose = 1; });
    for (let i = 0; i < 6 && end !== 'END'; i++) { await pg.evaluate(() => { if (!window.__chain) FP.heal(); }); if (await pg.evaluate(() => FP.S.map) === 'fgate') { await go('fgate', 'b'); await go('falley', 'c'); await go('fcourt', 'b'); } end = await go('fstage', 'k'); }
    await shot('24-ending2'); await say('จบ ' + end); console.log('ซุ้ม:', await pg.evaluate(() => Object.keys(window.__booth || {}).join(', ')), 'แพ้', await pg.evaluate(() => window.__lost || 0), 'ล้นจอ:', await pg.evaluate(() => [...(window.__wide || [])]), 'error:', errs);
    if (end === 'END') { await pg.click('text=สำรวจอาคารต่อ'); await pg.waitForTimeout(500); await shot('25-after'); }
    await fin(); await br.close(); srv.close(); process.exit(errs.length || end !== 'END' ? 1 : 0);
  }
  await settle(); await shot('04-room45');
  await go('room45', 't'); await go('room45', 'c'); await go('room45', 'a'); await settle(); console.log('ชั้น3', await flags());
  await go('hall3', 'x'); await shot('05-hall3'); await go('hall3', 'z'); await go('hall3', 'b'); await go('room43', 'h'); console.log('ข้าวหอม', await flags()); await go('room43', 'a');
  await go('hall3', 'c'); await go('store3', 'c'); await go('store3', 'a'); await go('hall3', 'z'); await settle(); await shot('06-hall2');
  await go('hall2', 's'); await go('hall2', 'd'); await go('hall2', 'c'); await go('lab', 'h'); console.log('ไม้เอก', await flags()); await go('lab', 'c'); await go('lab', 'a');
  await go('hall2', 'b'); await go('library', 'n'); for (const c of 'rvqu') await go('library', c); await shot('07-library'); await go('library', 'c'); await go('library', 'a'); console.log('ห้องสมุด', await flags());
  await pg.evaluate(() => { if (!window.__chain) FP.heal(); }); await go('hall2', 'd'); await go('staff', 'k'); await go('staff', 'c'); console.log('สมุดเช็กชื่อ', await flags()); await go('staff', 'a');
  await go('hall2', 'y'); await settle(); await go('hall1', 'b'); if (!process.env.NOKHUN) await go('nurse', 'k'); await go('nurse', 'a'); console.log('ขุนพล', await flags());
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
  await pg.evaluate(lose => { if (!window.__chain) FP.heal(); if (lose) { window.__lose = 1; FP.S.party.forEach(c => c.hp = 1); } }, !!process.env.LOSE); let end = await go('hall1', 'd');
  for (let i = 0; i < 6 && end !== 'END'; i++) { end = await go('hallBig', 'k').catch(e => { throw e; }); if (end === 'other') { for (const [m, c] of [['room45', 'a'], ['hall3', 'z'], ['hall2', 'y'], ['hall1', 'd']]) if (await pg.evaluate(() => FP.S.map) === m) await go(m, c); await pg.evaluate(() => { if (!window.__chain) FP.heal(); }); } }
  await shot('11-ending'); console.log('จบ', end, 'แพ้', await pg.evaluate(() => window.__lost || 0), 'ครั้ง', await flags());
  console.log('ล้นจอ:', await pg.evaluate(() => [...(window.__wide || [])])); console.log('สกิลช่วยตอบที่ใช้:', await pg.evaluate(() => [...(window.__as || [])].join(', '))); console.log('ลงแต้ม', await pg.evaluate(() => window.__up || 0), 'ครั้ง ท่ารวมทีม:', await pg.evaluate(() => Object.keys(window.__team || {}).join(', '))); console.log('error:', errs);
  await fin(); await br.close(); srv.close(); process.exit(errs.length || end !== 'END' ? 1 : 0);
})().catch(e => { console.error('ล้มเหลว:', e.message); process.exit(1); });
