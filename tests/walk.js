/* ถ่ายทีมเดิน 4 ทิศในห้องเดียว: node tests/walk.js โฟลเดอร์ */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), O = process.argv[2];
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.mp3': 'audio/mpeg' }; fs.mkdirSync(O, { recursive: true });
const srv = http.createServer((q, r) => fs.readFile(path.join(R, q.url === '/' ? 'index.html' : q.url.split('?')[0]), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': mime[path.extname(q.url)] || 'text/html' }); r.end(d); })).listen(0, async () => {
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1000, height: 640 } }), bad = []; pg.on('pageerror', e => bad.push(e.message)); await pg.route(/fonts\.g/, r => r.abort());
  await pg.goto('http://localhost:' + srv.address().port); await pg.waitForSelector('.title');
  await pg.evaluate(() => { FP.Set.sound = FP.Set.music = false; FP.UI.stack.slice().forEach(l => FP.UI.pop(l.el)); const S = FP.S = FP.fresh('ต้นหน', 'normal'); for (const id of ['rice', 'mai', 'khun']) S.party.push(FP.Char.make(id, FP.CHARS[id].name, 'pe', 0, 1)); Object.assign(S.flags, { started: 1, firstFoe: 1, napLesson: 1, rice: 1, hall2: 1, mai: 1, shelf: 1, key: 1, hall1: 1, khunSeen: 1, khun: 1, uncle: 1, gateOpen: 1 }); S.map = 'hall1'; S.x = 9; S.y = 5; return FP.enterWorld(); });
  await pg.waitForTimeout(1500); await pg.evaluate(() => { FP.World.foes = []; });
  const seen = {}; for (const [k, d] of [['ArrowRight', 'right'], ['ArrowLeft', 'left'], ['ArrowUp', 'up'], ['ArrowDown', 'down']]) for (let n = 0; n < 1; n++) { await pg.keyboard.down(k); await pg.waitForTimeout(d === 'right' || d === 'left' ? 1500 : 800); await pg.screenshot({ path: path.join(O, d + '.png') }); seen[d] = await pg.evaluate(() => FP.World.pl.dir); await pg.keyboard.up(k); await pg.waitForTimeout(200); if (seen[d] !== d) bad.push(d + ' ได้ ' + seen[d]); }
  const miss = await pg.evaluate(() => ['hero', 'rice', 'mai', 'khun'].flatMap(i => ['f', 'f_1', 'f_2', 's', 's_1', 's_2', 'b', 'b_1', 'b_2'].map(v => `map_${i}_${v}`)).filter(x => !FP.ART_READY[x]));
  console.log(bad.length ? 'ผิดพลาด ' + bad : 'เดินครบ 4 ทิศ', miss.length ? 'ภาพขาด ' + miss : 'ภาพครบ 36 เฟรม'); await b.close(); srv.close();
});
