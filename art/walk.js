/* จากตัวเดินด้านหน้า 1 ภาพ (art/src/map_*.png) → ท่าก้าว 2 ท่า ด้านหลัง และท่าฟุบหลับ */
const fs = require('fs'), path = require('path'), L = require('./lib'), { C, mix, brush, ell, fill, line } = L, render = require('./render');
const SRC = path.join(__dirname, 'src'), uri = id => 'data:image/png;base64,' + fs.readFileSync(path.join(SRC, id + '.png')).toString('base64');
/* leg = เส้นตัดขาใต้กางเกง/กระโปรง, face = [ซ้าย บน ขวา ล่าง] ที่ผมด้านหลังต้องคลุม */
const M = {
  hero: { leg: 1268, face: [262, 470, 768, 800], hair: '#3b2d36', hi: '#8a5c46', shirt: [432, 792, 606, 1026], belt: 1048 },
  rice: { leg: 1262, face: [240, 330, 730, 724], hair: '#41323a', hi: '#8f6650', shirt: [462, 706, 604, 940], belt: 966 },
  mai: { leg: 1250, face: [258, 372, 766, 724], hair: '#5f3c31', hi: '#a56c42', shirt: [432, 712, 640, 990], belt: 1015, strap: [200, 236, 812, 392] },
  khun: { leg: 1206, face: [306, 215, 716, 520], hair: '#2f2734', hi: '#7a5648', shirt: [380, 585, 690, 892], belt: 921 },
};
const back = m => { const [a, b, c, d] = m.face, w = c - a, X = k => a + w * k, H = m.hair, [p, q, r, s] = m.shirt;
  const k = L.id(); let t = `<filter id="${k}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="13"/></filter>` + `<g filter="url(#${k})">` + fill(`M${p} ${q + 26}Q${(p + r) / 2} ${q + 50} ${r} ${q + 26}V${s - 8}H${p}Z`, '#d3c3cf') + '</g>' + fill(`M${p} ${q}H${r}V${q + 34}Q${(p + r) / 2} ${q + 64} ${p} ${q + 34}Z`, '#ddcfda') + line(`M${p} ${q + 34}Q${(p + r) / 2} ${q + 64} ${r} ${q + 34}`, 6) + fill(`M430 ${m.belt - 20}H610V${m.belt + 20}H430Z`, '#2a2530');
  const n = 8; let z = ''; for (let i = 0; i < n; i++) { const x1 = 1 - (i + .5) / n, x2 = 1 - (i + 1) / n, y = k => d + 6 - (k - .5) ** 2 * 260; z += `L${X(x1)} ${y(x1) + 30}L${X(x2)} ${y(x2) - 22}`; }
  const [u, df] = L.lg([[0, m.hi], [.26, H], [.72, H], [1, mix(H, '#4a2a70', .5)]], 0, 0, 1, .15);
  const blob = `M${X(.02)} ${b + 20}Q${X(.06)} ${b - 90} ${X(.5)} ${b - 120}Q${X(.94)} ${b - 90} ${X(.98)} ${b + 20}Q${X(1.06)} ${(b + d) / 2} ${X(1)} ${d - 87}${z}Q${X(-.06)} ${(b + d) / 2} ${X(.02)} ${b + 20}Z`;
  t += df + line(`M${X(1)} ${d - 87}${z}`, 20) + `<g filter="url(#${k})"><path d="${blob}" fill="${u}" stroke="${u}" stroke-width="16"/></g>` + fill(blob, u) + [.12, .28, .44, .6, .75, .9].map((q, i) => brush(X(.5 + (q - .5) * .5), b - 100, X(q + (q - .5) * .3), (b + d) / 2 - 30, X(q), d - 50 + i % 2 * 26, 8, mix(H, C.ink, .6))).join('') + brush(X(.3), b - 70, X(.12), (b + d) / 2 - 40, X(.2), d - 110, 14, m.hi) + brush(X(.42), b - 60, X(.3), (b + d) / 2 - 60, X(.36), d - 170, 9, m.hi);
  if (m.strap) { const [x, y, x2, y2] = m.strap, c1 = (y + y2) / 2; t += `<g filter="url(#${k})">` + fill(`M${x + 70} ${y - 20}Q${(x + x2) / 2} ${y - 80} ${x2 - 70} ${y - 20}V${y2 + 20}H${x + 70}Z`, u) + '</g>' + line(`M${x + 30} ${c1 + 14}Q${(x + x2) / 2} ${c1 + 60} ${x2 - 30} ${c1 + 14}`, 66) + line(`M${x + 30} ${c1 + 14}Q${(x + x2) / 2} ${c1 + 60} ${x2 - 30} ${c1 + 14}`, 48, '#3a3742'); }
  return t; };
/* มีภาพด้านหลังจริง (art/sheets.py) ก็ใช้แทนด้านหลังที่วาดทับ */
const BACK = { hero: 1276, rice: 1262, mai: 1250, khun: 1206 };
const frame = (id, m0, bk0, st) => { const real = bk0 && fs.existsSync(path.join(SRC, `map_${id}_back.png`)), bk = bk0 && !real, m = real ? { leg: BACK[id] } : m0, u = uri('map_' + id + (real ? '_back' : '')), im = `<image href="${u}" width="1024" height="1536"/>`, clip = (n, r, b, tr = '') => `<clipPath id="${n}"><path d="${r}"/></clipPath><g transform="${tr}"><g clip-path="url(#${n})">${b}</g></g>`, y = m.leg, up = 56;
  const legs = clip('l1', `M0 ${y - 4}H505V1536H0Z`, im, st === 1 ? `translate(0 ${-up})` : '') + clip('l2', `M505 ${y - 4}H1024V1536H505Z`, im, st === 2 ? `translate(0 ${-up})` : '');
  return legs + clip('bd', `M0 0H1024V${y}H0Z`, im + (bk ? back(m) : ''), st ? 'translate(0 8)' : ''); };
const J = [];
for (const id in M) if (fs.existsSync(path.join(SRC, `map_${id}.png`))) {
  for (const v of ['f', 'b']) for (const s of [0, 1, 2]) J.push({ name: `map_${id}_${v}${s ? '_' + s : ''}`, w: 1024, h: 1536, scale: .2, svg: L.svg(1024, 1536, frame(id, M[id], v === 'b', s)) });
  if (id === 'hero') { const lid = x => fill(ell(x, 622, 66, 34), '#d99a6c') + line(`M${x - 58} 626Q${x} 662 ${x + 58} 626`, 12); J.push({ name: 'map_hero_z', w: 1536, h: 1024, scale: .2, svg: L.svg(1536, 1024, `<ellipse cx="768" cy="900" rx="700" ry="70" fill="${C.ink}" opacity=".3"/><g transform="translate(1536 60) rotate(90)">` + `<image href="${uri('map_hero')}" width="1024" height="1536"/>` + lid(385) + lid(608) + '</g>') }); }
}
if (fs.existsSync(path.join(SRC, 'map_uncle.png'))) J.push({ name: 'map_uncle_f', w: 1024, h: 1536, scale: .2, svg: L.svg(1024, 1536, `<ellipse cx="505" cy="1492" rx="250" ry="40" fill="${C.ink}" opacity=".34"/><image href="${uri('map_uncle')}" width="1024" height="1536"/>`) });
module.exports = J;
