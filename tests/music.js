/* เพลงตรงฉาก วนไม่สะดุด เปิดปิดได้: node tests/music.js */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => fs.readFile(path.join(R, q.url === '/' ? 'index.html' : q.url.split('?')[0]), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': mime[path.extname(q.url)] || 'text/html' }); r.end(d); })).listen(0, async () => {
  const b = await chromium.launch(), pg = await b.newPage(), bad = []; pg.on('pageerror', e => bad.push(e.message)); await pg.route(/fonts\.g/, r => r.abort());
  await pg.addInitScript(() => setTimeout(() => { window.__early = !!window.FP?.Music?.A; }, 900));
  await pg.goto('http://localhost:' + srv.address().port); await new Promise(r => setTimeout(r, 1800));
  if (await pg.evaluate(() => window.__early)) bad.push('เล่นก่อนผู้ใช้แตะ');
  await pg.click('text=เริ่มเกมใหม่'); const cur = k => pg.waitForFunction(k => FP.Music.cur?.k === k, k, { timeout: 9000 }).catch(async () => bad.push(`อยากได้ ${k} ได้ ${await pg.evaluate(() => FP.Music.cur?.k + ' want ' + FP.Music.want())}`));
  await cur('title');
  const miss = await pg.evaluate(() => { const M = FP.Music, T = FP.TRACKS, U = [...Object.values(M.MAPS), ...Object.values(M.CG)]; return [...Object.keys(FP.MAPS).filter(m => !M.MAPS[m]), ...U.filter(t => !(t in T))]; }); if (miss.length) bad.push('ขาด ' + miss);
  const loops = await pg.evaluate(async () => { const o = []; for (const [k, L] of Object.entries(FP.TRACKS)) { const x = await FP.Music.buf(k); if (!x) { o.push(k + ' โหลดไม่ได้'); continue; } const d = x.getChannelData(0), sr = x.sampleRate; let pk = 0; for (let i = 0; i < d.length; i += 7) pk = Math.max(pk, Math.abs(d[i])); if (pk < .1 || pk > 1.15) o.push(k + ' ความดัง ' + pk.toFixed(2)); if (L) { if (L[1] > x.duration) o.push(k + ' จุดวนเกินไฟล์'); /* ก่อนและหลังจุดวนต้องเป็นคลื่นต่อเนื่องเดียวกัน */ let a = 0, e = 0; for (let i = -2000; i < 2000; i++) { const p = d[Math.round(L[0] * sr) + i], q = d[Math.round(L[1] * sr) + i]; a += p * p; e += (p - q) ** 2; } if (e / a > .12) o.push(`${k} รอยต่อ ${(e / a).toFixed(2)}`); } } return o; }); bad.push(...loops);
  await pg.evaluate(() => { FP.UI.stack.slice().forEach(l => FP.UI.pop(l.el)); FP.S = FP.fresh('a', 'normal'); FP.S.flags.started = 1; FP.enterWorld(); });
  await cur('still'); await pg.evaluate(() => { FP.World.enter('library', null, [2, 2]); }); await cur('mystery');
  await pg.evaluate(() => { FP.startBattle(['rollbook']); }); await cur('boss'); await pg.evaluate(() => { FP.Music.jingle = 'win'; }); await cur('win'); await pg.evaluate(() => { FP.Music.jingle = null; });
  await pg.evaluate(() => { FP.Set.music = false; }); await pg.waitForFunction(() => !FP.Music.cur, null, { timeout: 5000 }).catch(() => bad.push('ปิดเพลงไม่ได้'));
  const mem = await pg.evaluate(() => FP.Music.cache.size); if (mem > 3) bad.push('แคช ' + mem);
  console.log(bad.length ? 'ผิดพลาด ' + bad.join(' | ') : 'เพลงผ่านทั้งหมด'); process.exitCode = bad.length ? 1 : 0; await b.close(); srv.close();
});
