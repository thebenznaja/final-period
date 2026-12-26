/* ทำภาพตัวอย่างสกิล 480×270 ลง fx/th/ :  node tests/fxthumb.js <คณะ,...|all> */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), out = path.join(R, 'fx/th'); fs.mkdirSync(out, { recursive: true });
const page = '<!doctype html><link rel="stylesheet" href="/css/style.css"><canvas id="c"></canvas>' + ['fx/data', 'js/classes', 'js/jobs', 'js/poses', 'fx/engine', 'fx/cast', 'fx/skills', 'fx/summons', 'fx/skills2', 'fx/team', 'js/burst', 'fx/jobs', 'fx/burst', 'fx/grand', 'fx/presets'].map(s => `<script src="/${s}.js"></script>`).join('');
const srv = http.createServer((q, s) => { if (q.url === '/') { s.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return s.end(page); } fs.readFile(path.join(R, q.url), (e, d) => { s.writeHead(e ? 404 : 200, { 'content-type': q.url.endsWith('.js') ? 'text/javascript' : q.url.endsWith('.css') ? 'text/css' : 'image/webp' }); s.end(d); }); }).listen(0, async () => {
  const b = await chromium.launch(), pg = await b.newPage(); await pg.goto('http://localhost:' + srv.address().port + '/'); const w = process.argv[2] || 'all';
  for (const id of await pg.evaluate(w => [...FP.SKLIST, ...FP.TEAMSK, ...FP.BURSTSK].filter(s => w === 'all' || w.split(',').includes(s.fac) || w.split(',').includes(s.id)).map(s => s.id), w)) {
    const u = await pg.evaluate(async id => { const S = window.S ||= new FP.FxStage(document.getElementById('c')), s = [...FP.SKLIST, ...FP.TEAMSK, ...FP.BURSTSK].find(x => x.id === id); S.size(1280, 720, .75); await S.cast(FP.FXSHOW.cast(s)); S.script(s, FP.SKFX[id]); while (S.t < (S.sk.summon ? S.peakT - S.sk.pkIn : S.peakT)) { S.step(1 / 60); S.draw(); } const c = document.createElement('canvas'); c.width = 480; c.height = 270; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; const m = S.cv.height * .085, hh = S.cv.height - 2 * m, ww = hh * 16 / 9; x.drawImage(S.cv, (S.cv.width - ww) / 2, m, ww, hh, 0, 0, 480, 270); return c.toDataURL('image/webp', .82); }, id);
    fs.writeFileSync(path.join(out, id + '.webp'), Buffer.from(u.split(',')[1], 'base64'));
  }
  await b.close(); srv.close();
});
