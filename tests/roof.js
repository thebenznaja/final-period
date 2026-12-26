/* ดาดฟ้า: node tests/roof.js <กว้าง> <สูง> <โฟลเดอร์ภาพ> */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), [w, h, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const T = { js: 'text/javascript', css: 'text/css', html: 'text/html; charset=utf-8', webp: 'image/webp', mp3: 'audio/mpeg' };
const srv = http.createServer((q, s) => fs.readFile(path.join(R, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')), (e, d) => { if (e) console.log('404', q.url); s.writeHead(e ? 404 : 200, { 'content-type': T[q.url.split('?')[0].split('.').pop()] || T.html }); s.end(d); })).listen(0, async () => {
  let bad = 0; const is = (n, v) => { console.log(v ? 'ผ่าน' : 'FAIL', n); bad += !v; };
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: +w, height: +h } }); pg.on('pageerror', e => { bad++; console.log('ERR', e.stack.slice(0, 400)); });
  await pg.goto('http://localhost:' + srv.address().port + '/'); await pg.waitForSelector('.title'); const shot = n => pg.screenshot({ path: path.join(out, n + '.png') });
  await pg.evaluate(() => { FP.Set.text = 0; FP.Set.sound = FP.Set.music = false; FP.Set.speed = .02; const sl = FP.sleep; FP.sleep = ms => sl(ms * .1); const S = FP.fresh('ต้นหน', 'normal'); S.party = ['hero', 'rice', 'mai', 'khun'].map((k, i) => { const c = FP.Char.make(k, FP.CHARS[k].name || 'ต้นหน', ['pe', 'arts', 'sci', 'music'][i], 10); FP.Char.auto(c); return c; }); for (const k in FP.MAPS) S.flags[k] = 1; Object.assign(S.flags, { started: 1, firstFoe: 1, napLesson: 1, rice: 1, mai: 1, khun: 1, cleared: 1, act2: 1, cleared2: 1 }); S.map = 'hall3'; S.x = 30; S.y = 3; FP.UI.stack.slice().forEach(l => FP.UI.pop(l.el)); FP.resume(S); FP.heal(); });
  /* กดผ่านบทพูด แล้วเลือกตามรายการที่ให้ */
  const run = async (scene, picks = [], keep) => { await pg.evaluate(n => { window.__d = 0; FP.Scene.play(n).then(() => window.__d = 1); }, scene); const P = [...picks];
    for (let i = 0; i < 1200; i++) { const st = await pg.evaluate(() => { const t = FP.UI.top; if (!t) return window.__d ? 'done' : 'wait'; const e = t.el; return e.classList.contains('modal') ? 'modal' : e.classList.contains('battle') ? 'battle' : e.classList.contains('page') ? 'page' : e.classList.contains('scene') ? 'scene' : e.className; });
      if (st === 'done') { await pg.waitForTimeout(150); return P.length === 0; }
      if (st === 'modal') { const p = P.shift(); if (keep) await shot(keep + picks.indexOf(p)); await pg.evaluate(p => { const B = [...FP.UI.top.el.querySelectorAll('button')], q = FP.UI.top.el.querySelector('h2')?.textContent; const c = Object.values(FP.Roof.CARDS).flatMap(x => x[1]).find(x => x[0] === q); (c ? B.find(x => x.textContent.includes(c[1][0])) : typeof p === 'number' ? B[p] : p && B.find(x => x.textContent.includes(p)) || B[0]).click(); }, p); }
      else if (st === 'battle') { if (!run.sh && await pg.evaluate(() => !!FP.UI.top.el.querySelector('.opt'))) { run.sh = 1; await pg.waitForTimeout(500); await shot('exam'); } await pg.evaluate(() => { const e = FP.UI.top?.el, k = window.__b; if (!e) return; if (k) { k.foes.forEach(f => f.hp = Math.min(f.hp, 1)); k.allies.forEach(a => a.hp = Math.max(a.hp, a.mhp >> 1)); } const o = [...e.querySelectorAll('.opt')]; if (o.length && !o[0].disabled) { const v = o.map(x => x.querySelector('span').textContent); return o[Math.max(0, v.indexOf(k.q.choices[k.q.answer]))].click(); } const c = [...e.querySelectorAll('.cmd')].find(x => !x.disabled); if (c) return c.click(); e.querySelector('.panel .main')?.click(); [...e.querySelectorAll('.unit')].at(0)?.click(); }); }
      else if (st === 'page') { await pg.waitForTimeout(80); await shot('page-' + scene); await pg.evaluate(() => FP.UI.top?.el.querySelector('.close')?.click()); }
      else if (st === 'scene') await pg.evaluate(() => FP.UI.top?.el.querySelector('.next')?.click()); await pg.waitForTimeout(15); }
    console.log('ค้าง', scene, await pg.evaluate(() => FP.UI.top?.el.outerHTML.slice(0, 500))); bad++; };
  await pg.evaluate(() => { const C = FP.Battle; FP.Battle = class extends C { constructor(o) { super(o); window.__b = this; } }; });
  await run('toRoof'); is('ขึ้นดาดฟ้าได้', await pg.evaluate(() => FP.S.map === 'roof')); await pg.waitForTimeout(700); await shot('roof');
  for (const st of [2, 3, 4]) { await pg.evaluate(st => { const f = FP.S.flags; f.bookTale = st > 2; f.cleared3 = st > 3; }, st); for (const n of ['ข้าวหอม', 'ไม้เอก', 'ขุนพล']) await run('roofTalk', [n]); } is('คุยครบทุกคนทุกช่วง', await pg.evaluate(() => Object.keys(FP.S.roof.talk).length === 9));
  await pg.evaluate(() => { FP.S.flags.cleared3 = 0; FP.S.lib = Object.assign(FP.S.lib || {}, { forgot: ['rice'] }); }); await run('roofTalk', ['ข้าวหอม']);
  await run('roofCards', ['บัวขาว', 0, 0, 0, 0], 'card'); is('ได้บัตรบัวขาว', await pg.evaluate(() => FP.S.cards.pe === 1));
  await run('roofExam', ['ต้นหน', 0]); is('เลื่อนขั้นแล้ว', await pg.evaluate(() => FP.S.party[0].job === 1 && FP.S.map === 'roof'));
  await run('roofDrill', [1, 0, 0, 0, 0, 0]); await run('roofDrill', [0]);
  is('เซฟแล้วโหลดได้', await pg.evaluate(() => { const s = FP.decode(FP.encode(FP.S)); return s?.party[0].job === 1 && s.cards.pe === 1 && s.map === 'roof'; }));
  await run('roofExit'); is('กลับที่เดิมได้', await pg.evaluate(() => FP.S.map === 'hall3')); console.log(bad ? 'ไม่ผ่าน ' + bad : 'ผ่านทั้งหมด'); await b.close(); srv.close(); process.exit(bad ? 1 : 0);
});
