/* ถ่ายแผ่นรวมเฟรมของสกิล:  node tests/fxsheet.js <โฟลเดอร์> <wide|tall> <คณะ|id,...>  เดินเวลาเองทีละ 1/60 วินาทีจึงได้ภาพซ้ำเดิม และจับข้อผิดพลาดทุกเฟรม */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), [out, mode = 'wide', which = 'all', times, facs, sums] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const page = '<!doctype html><body><canvas id="c"></canvas>' + ['fx/data', 'js/classes', 'js/jobs', 'js/poses', 'fx/engine', 'fx/cast', 'fx/skills', 'fx/summons', 'fx/skills2', 'fx/team', 'fx/team5', 'js/burst', 'fx/jobs', 'fx/burst', 'fx/grand', 'fx/presets'].map(s => `<script src="/${s}.js"></script>`).join('');
const srv = http.createServer((q, s) => { if (q.url === '/') { s.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return s.end(page); } fs.readFile(path.join(R, decodeURIComponent(q.url)), (e, d) => { s.writeHead(e ? 404 : 200, { 'content-type': q.url.endsWith('.js') ? 'text/javascript' : 'image/webp' }); s.end(d); }); }).listen(0, async () => {
  const b = await chromium.launch(), pg = await b.newPage(); pg.on('pageerror', e => { console.log('ERR', e.message); process.exitCode = 1; }); await pg.goto('http://localhost:' + srv.address().port + '/');
  if (facs) await pg.evaluate(f => { const [khun, hero, rice, mai] = f.split(','); FP.FXSHOW.fac = { khun, hero, rice, mai }; }, facs); if (sums) await pg.evaluate(s => { FP.FXSHOW.sums = s.split(',').map(x => x ? x.split('+') : []); const c = FP.FXSHOW.cast; FP.FXSHOW.cast = function (k) { const o = c.call(this, k); if (k.id.endsWith('s')) { (window.S ||= new FP.FxStage(document.getElementById('c'))).sums = this.sums; o.objs = FP.teamObjs(k.id, ['khun', 'hero', 'rice', 'mai'].slice(0, k.n).map(u => this.fac[u]), this.sums); } return o; }; }, sums); // คณะของทีมในท่ารวม: ขุนพล,ต้นหน,ข้าวหอม,ไม้เอก
  const ids = await pg.evaluate(w => [...FP.SKLIST, ...FP.TEAMSK, ...FP.BURSTSK].filter(s => w === 'all' || w.split(',').includes(s.fac) || w.split(',').includes(s.id)).map(s => s.id), which);
  for (const id of ids) {
    const r = await pg.evaluate(async ([id, mode, times]) => {
      const cv = document.getElementById('c'), S = window.S ||= new FP.FxStage(cv), sk = [...FP.SKLIST, ...FP.TEAMSK, ...FP.BURSTSK].find(s => s.id === id), X = FP.SKFX[id]; mode === 'tall' ? S.size(720, 1000, .5) : S.size(1280, 720, .5);
      let err = null, mx = 0; try {
        await S.cast(FP.FXSHOW.cast(sk)); const end = S.script(sk, X, 'full'), go = end - X.dur, W = cv.width, H = cv.height, cols = 4;
        const T = times ? times.split(',').map(t => go + +t) : [go - (S.tier === 3 ? 2.2 : 1.45), go - .55, ...[.12, .27, .42, .57, .74, .9].map(k => go + X.dur * k)].concat(); T.push(S.peakT); T.sort((a, b) => a - b);
        const sh = document.createElement('canvas'); sh.width = W * cols; sh.height = H * Math.ceil(T.length / cols); const c = sh.getContext('2d'); let i = 0, n = 0, ms = 0;
        while (S.t < end) { S.step(1 / 60); const a = performance.now(); S.draw(); ms += performance.now() - a; n++; mx = Math.max(mx, S.P.length); while (i < T.length && S.t >= T[i]) { c.drawImage(cv, i % cols * W, Math.floor(i / cols) * H); c.fillStyle = Math.abs(T[i] - S.peakT) < .001 ? '#ff0' : '#fff'; c.font = '18px sans-serif'; c.fillText(id + ' ' + (T[i] - go).toFixed(2), i % cols * W + 6, Math.floor(i / cols) * H + 18); i++; } if (n > 1500) throw new Error('ไม่จบ'); }
        return { url: sh.toDataURL('image/jpeg', .8), ms: ms / n, mx, end };
      } catch (e) { return { err: e.stack.slice(0, 400) }; }
    }, [id, mode, times]);
    if (r.err) { console.log(id, 'ERR', r.err); process.exitCode = 1; continue; } fs.writeFileSync(path.join(out, id + '.jpg'), Buffer.from(r.url.split(',')[1], 'base64')); console.log(id, r.end.toFixed(1) + 's', r.ms.toFixed(1) + 'ms/เฟรม', 'อนุภาค', r.mx);
  }
  await b.close(); srv.close();
});
