/* แปลง SVG เป็น PNG หลายภาพพร้อมกัน: render([{name,w,h,svg,scale,bg}], outDir) */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
module.exports = async (list, out, par = 4) => {
  fs.mkdirSync(out, { recursive: true }); const br = await chromium.launch(), q = [...list];
  await Promise.all(Array.from({ length: Math.min(par, q.length) }, async () => { const pg = await br.newPage(); for (let j; j = q.shift();) { const s = j.scale || 1; await pg.setViewportSize({ width: Math.round(j.w * s), height: Math.round(j.h * s) }); await pg.setContent(`<style>*{margin:0}body{background:${j.bg || 'transparent'}}svg{display:block;width:${Math.round(j.w * s)}px;height:${Math.round(j.h * s)}px}</style>${j.svg}`); await pg.screenshot({ path: path.join(out, j.name + '.png'), omitBackground: !j.bg }); } }));
  await br.close();
};
