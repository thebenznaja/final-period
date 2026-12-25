/* ชุดเครื่องมือวาดภาพเวกเตอร์ตาม ART_STYLE.md: เส้นหมึก เซลเชดหนึ่งชั้น แสงส้มซ้ายบน ขอบม่วงขวา */
const C = { ink: '#211B35', paper: '#FFF4DF', sun: '#FFB65C', vio: '#BD9BFF', mint: '#63E2BE', coral: '#FF777E', deep: '#3A2B5E' };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return '#' + A.map((x, i) => Math.round(x + (B[i] - x) * t).toString(16).padStart(2, '0')).join(''); };
let uid = 0; const id = () => 'i' + (++uid);
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; const R = (a, b) => a + rnd() * (b - a); const reseed = n => { seed = n; };
const f1 = n => Math.round(n * 10) / 10;

/* วัตถุหนึ่งชิ้น: d = path, base = สี, o = {w ขอบม่วง, l ขอบแสง, s ระยะเงา, sw เส้น, inner: svg ภายใน (ถูกตัดตามรูป)} */
function obj(d, base, o = {}) {
  const w = o.w ?? 9, l = o.l ?? 7, s = o.s ?? 34, c = id(), c2 = id(), sw = o.sw ?? 6;
  const warm = o.warm || mix(mix(base, C.sun, .5), '#ffffff', .25), rim = o.rim || mix(base, C.vio, .72), shade = o.shade || mix(base, C.deep, .36);
  return `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})"><path d="${d}" fill="${rim}"/><clipPath id="${c2}"><path d="${d}" transform="translate(${-w} ${-w * .3})"/></clipPath><g clip-path="url(#${c2})"><path d="${d}" fill="${shade}"/><path d="${d}" fill="${warm}" transform="translate(${-s} ${-s * .45})"/><g transform="translate(${-s} ${-s * .45})"><path d="${d}" fill="${base}" transform="translate(${l} ${l * .7})" clip-path="none"/></g></g>${o.inner || ''}</g>` +
    (sw ? `<path d="${d}" fill="none" stroke="${o.line || C.ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>` : '') + (o.over || '');
}
/* เส้นพู่กันปลายเรียว */
function brush(x1, y1, cx, cy, x2, y2, w = 5, col = C.ink) {
  const nx = -(y2 - y1), ny = x2 - x1, n = Math.hypot(nx, ny) || 1, a = nx / n * w, b = ny / n * w;
  return `<path d="M${f1(x1)} ${f1(y1)}Q${f1(cx + a)} ${f1(cy + b)} ${f1(x2)} ${f1(y2)}Q${f1(cx - a)} ${f1(cy - b)} ${f1(x1)} ${f1(y1)}Z" fill="${col}"/>`;
}
const ell = (x, y, a, b = a) => `M${f1(x - a)} ${f1(y)}a${f1(a)} ${f1(b)} 0 1 0 ${f1(a * 2)} 0a${f1(a)} ${f1(b)} 0 1 0 ${f1(-a * 2)} 0Z`;
const rr = (x, y, w, h, r = 12) => `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${-(w - 2 * r)}q${-r} 0 ${-r} ${-r}v${-(h - 2 * r)}q0 ${-r} ${r} ${-r}Z`;
const poly = pts => 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L') + 'Z';
const T = (x, y, s, body, rot = 0, sx = s) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sx} ${s})">${body}</g>`;
const g = (a, ...b) => `<g ${a}>${b.join('')}</g>`;
const fill = (d, c, o = 1) => `<path d="${d}" fill="${c}"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const line = (d, w = 5, c = C.ink, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o < 1 ? ` opacity="${o}"` : ''}/>`;
/* แขนขาเป็นเส้นหนามีเส้นขอบ */
const limb = (d, w, c, o = {}) => line(d, w + 12) + line(d, w, mix(c, C.vio, .55)) + g(`transform="translate(-4 -2)"`, line(d, w - 7, mix(c, C.deep, .25))) + g(`transform="translate(-7 -4)"`, line(d, w * .55, c));
const lg = (stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => { const i = id(); return [`url(#${i})`, `<linearGradient id="${i}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`]; };
const rad = (stops) => { const i = id(); return [`url(#${i})`, `<radialGradient id="${i}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`]; };
const glow = (x, y, r, c, a = .7) => { const [u, d] = rad([[0, c, a], [1, c, 0]]); return d + `<circle cx="${x}" cy="${y}" r="${r}" fill="${u}"/>`; };
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
/* ตามอนสเตอร์ */
function eye(x, y, r, o = {}) {
  const lx = o.lx ?? r * .28, ly = o.ly ?? r * .05, c = id(), d = ell(x, y, r, r * (o.sq ?? 1.05));
  return `<clipPath id="${c}"><path d="${d}"/></clipPath>` + fill(d, o.white || C.paper) + g(`clip-path="url(#${c})"`, fill(ell(x + r * .15, y - r * .75, r * 1.2, r * .55), mix(o.white || C.paper, C.vio, .45)), fill(ell(x + lx, y + ly, r * .6, r * .68), o.iris || C.coral), fill(ell(x + lx, y + ly, r * .3, r * .42), C.ink), fill(ell(x + lx - r * .26, y + ly - r * .3, r * .17), '#fff'), o.lid ? fill(`M${x - r * 1.3} ${y - r * 1.5}h${r * 2.8}v${r * (1 + o.lid * .4)}L${x - r * 1.3} ${y - r * (1.1 - o.lid)}Z`, o.lidc || C.ink) : '') + line(d, o.sw || 7);
}
module.exports = { C, mix, id, R, rnd, reseed, f1, obj, brush, ell, rr, poly, T, g, fill, line, limb, lg, rad, glow, svg, eye };
