/* กรณีขอบ: แพ้ในคัตซีน ตื่นที่จุดเซฟ เพื่อนไม่ซ้ำ หนีได้ แกล้งหลับ รหัสเซฟ เล่นต่อหลังรีเฟรช จับเวลาหมด */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }; let bad = 0;
const is = (n, ok, x = '') => { if (!ok) bad++; console.log(ok ? 'ผ่าน' : 'ไม่ผ่าน', n, x); };
(async () => {
  const srv = http.createServer((q, r) => fs.readFile(path.join(root, q.url === '/' ? 'index.html' : q.url), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': mime[path.extname(q.url)] || 'text/html' }); r.end(d); })).listen(0);
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1000, height: 700 } }), errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.route(/fonts\.g/, r => r.abort()); const url = 'http://localhost:' + srv.address().port;
  const boot = async (map, x, y, flags = {}) => { await pg.evaluate(([map, x, y, flags]) => { FP.UI.stack.slice().forEach(l => FP.UI.pop(l.el)); FP.Set.text = 0; FP.Set.sound = false; FP.Set.speed = .05; FP.S = FP.fresh('เทส', 'normal'); Object.assign(FP.S.flags, { started: 1, firstFoe: 1, napLesson: 1, ...flags }); Object.assign(FP.S, { map, x, y }); FP.enterWorld(); }, [map, x, y, flags]); };
  await pg.goto(url); await boot('room43', 7, 8);
  /* แพ้ตอนช่วยข้าวหอม */
  await pg.evaluate(() => { const C = FP.Battle; window.__C = C; FP.Battle = class extends C { constructor(o) { super(o); FP.__b = this; } async run(v) { await v.start(this); this.allies.forEach(a => { a.hp = 0; a.ref.hp = 0; }); return { won: false, fled: false, dream: 0, best: 0, log: [], rounds: 1 }; } }; });
  await pg.keyboard.press('ArrowUp'); await pg.waitForTimeout(100); await pg.keyboard.down('ArrowUp'); await pg.waitForTimeout(500); await pg.keyboard.up('ArrowUp');
  for (let i = 0; i < 200; i++) { const s = await pg.evaluate(() => { const t = FP.UI.top?.el; if (!t) return FP.mode + FP.S.map; const b = t.querySelector('.gsec') && t.querySelector('.close') || t.querySelector('.lines') && t.querySelector('footer .main') || t.querySelector('.fac') || t.querySelector('.modal .main, .box .main') || t.querySelector('.next'); b?.click(); return 'x'; }); if (s === 'worldroom45') break; await pg.waitForTimeout(20); }
  await pg.waitForTimeout(900); let st = await pg.evaluate(() => ({ map: FP.S.map, n: FP.S.party.length, f: !!FP.S.flags.rice, hp: FP.S.party[0].hp, top: !!FP.UI.top, m: FP.mode }));
  is('แพ้แล้วตื่นที่โต๊ะเดิม เลือดเต็ม', st.map === 'room45' && !st.f && st.hp === 118 && !st.top && st.m === 'world', JSON.stringify(st));
  await pg.evaluate(() => { FP.Battle = class extends __C { constructor(o) { super(o); FP.__b = this; } }; FP.S.flags.rice = 0; });
  is('เพื่อนไม่เข้าทีมซ้ำ', await pg.evaluate(async () => { const n = FP.S.party.length; FP.SCENES._j = async s => { await s.join('rice'); }; await FP.Scene.play('_j'); return n === 2 && FP.S.party.length === 2; }));
  /* แกล้งหลับ */
  await boot('hall3', 12, 3, { rice: 1 }); await pg.keyboard.press('x');
  await pg.evaluate(() => { const f = FP.World.foes[0], p = FP.World.pl; Object.assign(f, { x: p.x + 1, y: p.y, tx: p.x + 1, ty: p.y, fx: p.x + 1, fy: p.y, p: 1, mode: 'chase' }); p.safe = 0; }); await pg.waitForTimeout(700);
  is('แกล้งหลับแล้วไม่โดนชน', await pg.evaluate(() => FP.mode === 'world' && FP.World.pl.sleep)); 
  await pg.keyboard.press('x'); await pg.waitForFunction(() => FP.mode === 'battle' && FP.UI.top?.el.querySelector('.opt'), null, { timeout: 9000 }); is('ลุกแล้วมอนสเตอร์เข้าหาและเริ่มสู้', true);
  /* หมดเวลา → ศัตรูชิงตอบ */
  await pg.evaluate(() => { FP.__b.asker.m = { ...FP.__b.asker.m, iq: -9 }; window.__rnd = Math.random; Math.random = () => .99; /* กติกาให้ศัตรูตอบถูกอย่างน้อย 10% จึงล็อกให้ผิด */ }); const T = await pg.evaluate(() => FP.__b.time(FP.__b.q, false));
  await pg.waitForSelector('.timer.steal', { timeout: T * 1000 + 6000 }); await pg.evaluate(() => { Math.random = window.__rnd; }); is('หมดเวลาแล้วศัตรูตอบ ตอบผิดแล้วกลับมาที่เรา', true, `เวลา ${T.toFixed(1)} วิ`);
  await pg.keyboard.press(String(1 + await pg.evaluate(() => FP.__b.q.answer))); await pg.waitForSelector('.cmd'); await pg.click('.cmd:has-text("หนี")'); await pg.waitForFunction(() => FP.mode === 'world' && !FP.UI.top);
  is('ตอบด้วยแป้นตัวเลขและหนีได้', await pg.evaluate(() => FP.World.foes[0].stun > 0));
  /* เซฟ */
  is('รหัสเซฟไปกลับตรงกัน', await pg.evaluate(() => JSON.stringify(FP.decode(FP.encode(FP.S))) === JSON.stringify(FP.S) && FP.decode('มั่ว') === null));
  await pg.evaluate(() => { FP.S.coins = 777; FP.save(); }); await pg.reload(); await pg.click('text=เล่นต่อ'); await pg.waitForTimeout(300); is('รีเฟรชแล้วเล่นต่อได้', await pg.evaluate(() => FP.S.coins === 777 && FP.S.map === 'hall3' && FP.mode === 'world'));
  is('ไม่มี error', !errs.length, errs.join('|')); await br.close(); srv.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e.message); process.exit(1); });
