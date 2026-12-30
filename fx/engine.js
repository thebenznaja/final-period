/* เครื่องเล่นเอฟเฟกต์สกิล วาดบน <canvas> ไม่ผูกกับหน้าจอเกม
   ชั้นภาพ: ฉาก → back/backG → ตัวละคร → solid → glow (เรืองแสง+ฟุ้ง) → num → top (ไม่ขยับตามกล้อง) */
'use strict';
(window.FP ||= {});
{
const D2R = Math.PI / 180, TAU = Math.PI * 2;
const E = {
  lin: p => p, in: p => p * p, out: p => 1 - (1 - p) ** 2, in3: p => p ** 3, out3: p => 1 - (1 - p) ** 3, out5: p => 1 - (1 - p) ** 5,
  io: p => p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2,
  back: p => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2,
  bell: p => Math.sin(Math.PI * p), // ขึ้นแล้วลง
  hold: p => p < .15 ? p / .15 : p > .75 ? (1 - p) / .25 : 1, // โผล่ ค้าง จาง
};
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, p) => a + (b - a) * p;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const HEAD = 'Kanit, "Noto Sans Thai", Thonburi, Tahoma, sans-serif';

/* ---------- ภาพสำเร็จรูป (แคช) ---------- */
const Img = {}, Cache = new Map();
const cache = (k, fn) => { let v = Cache.get(k); if (!v) { if (Cache.size > 900) Cache.clear(); Cache.set(k, v = fn()); } return v; };
const load = src => Img[src]?.p || (Img[src] = {}, Img[src].p = new Promise((ok, no) => { const i = new Image(); i.onload = () => { Img[src].i = i; ok(i); }; i.onerror = () => { delete Img[src]; no(new Error('โหลดภาพไม่ได้: ' + src)); }; i.src = src; }));
const fill = (cv, col) => { const c = cv.getContext('2d'); c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, cv.width, cv.height); return cv; };
const tex = (n, col) => cache('t' + n + col, () => { const i = FP.FXDATA.tex.indexOf(n), v = mk(256, 256); if (i < 0) throw new Error('ไม่มีเท็กซ์เจอร์ ' + n); v.getContext('2d').drawImage(Img['fx/tex.webp'].i, i % 8 * 256, Math.floor(i / 8) * 256, 256, 256, 0, 0, 256, 256); return fill(v, col); });
const tinted = (src, col) => cache('i' + src + col, () => { const i = Img[src].i, v = mk(i.width / 2, i.height / 2); v.getContext('2d').drawImage(i, 0, 0, v.width, v.height); return fill(v, col); });
/* ไอคอนเงา ไล่สี c1→c2 ขอบเข้ม และมีแสงฟุ้งรอบตัว */
/* ไอคอนที่มีภาพวาดจริงแล้ว ใช้ภาพแทนเมื่อโหลดเสร็จ */
const PIC = { fist: 'fx_fist', 'soccer-ball': 'fx_football', 'basketball-ball': 'fx_basketball', 'basketball-basket': 'fx_hoop', 'volleyball-ball': 'fx_volleyball', whistle: 'fx_whistle', vial: 'fx_tube', 'round-bottom-flask': 'fx_flask', cube: 'fx_sodium', syringe: 'fx_syringe', scalpel: 'fx_scalpel', ambulance: 'fx_ambulance', 'bandage-roll': 'fx_bandage', 'delivery-drone': 'fx_drone', magnet: 'fx_magnet', guitar: 'fx_guitar', microphone: 'fx_mic', drum: 'fx_drum', 'ringing-bell': 'fx_bell', harp: 'fx_harp', 'trumpet-flag': 'fx_trumpet', 'quill-ink': 'fx_quill', 'big-gear': 'fx_gear', 'cracked-shield': 'fx_shield', 'shield-l': 'fx_shield_l', 'shield-r': 'fx_shield_r' };
/* ภาพวัตถุที่แต่ละท่าใช้ (assets/fx_*.webp) */
FP.SKOBJ = Object.fromEntries(Object.entries({ pe0: 'fist', pe1: 'football', pe4: 'whistle', pe7: 'fist', pe8: 'football', pe9: 'hoop basketball', pe10: 'volleyball', ar0: 'verse_sword', ar4: 'redpen', ar8: 'masks quill', ar9: 'verse_sword', ar10: 'dict_open dict_shut', sc0: 'tube', sc1: 'thermo', sc2: 'flask shield shield_l shield_r', sc3: 'sodium', sc4: 'petri', sc6: 'virus virus_face', sc8: 'fish lizard rex rex_face', sc9: 'magnet', sc10: 'flask_ice', md0: 'bandage', md1: 'bandage', md3: 'ambulance lamp', md4: 'scalpel', md5: 'syringe', md6: 'lamp scalpel', md8: 'snake snake_face', md9: 'paddle', md11: 'syringe', en0: 'gear', en1: 'nailgun', en2: 'drone', en3: 'crane hook beam', en4: 'scaffold', en5: 'gear', en6: 'clock', en7: 'coil', en8: 'glider', en9: 'drill shield shield_l shield_r', en10: 'robot robot_face', en11: 'railgun', mu1: 'drum trumpet', mu2: 'bell', mu4: 'guitar', mu5: 'mic', mu6: 'speaker_wall', mu9: 'drum', mu10: 'speaker_wall', mu11: 'harp' }).map(([k, v]) => [k, (k.startsWith('en') ? v + ' gear' : v).split(' ').map(n => 'fx_' + n)]));
const icon = (n, c1, c2) => cache('c' + n + c1 + c2, () => {
  const v = mk(400, 400), c = v.getContext('2d'), p = new Path2D(FP.FXDATA.icons[n]); if (!FP.FXDATA.icons[n]) throw new Error('ไม่มีไอคอน ' + n);
  c.translate(56, 56); c.scale(.5625, .5625); c.lineJoin = 'round';
  c.shadowColor = c2; c.shadowBlur = 46; c.strokeStyle = '#1a1030'; c.lineWidth = 20; c.stroke(p); c.shadowBlur = 0;
  const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, c1); g.addColorStop(1, c2); c.fillStyle = g; c.fill(p);
  return v;
});
const text = (s, size, c1, c2 = c1, o = {}) => cache(`x${s}|${size}|${c1}|${c2}|${o.edge}|${o.w}|${o.glow}`, () => {
  const m = mk(1, 1).getContext('2d'), f = `${o.w || 700} ${size}px ${o.font || HEAD}`; m.font = f;
  const pad = size * .45, v = mk(m.measureText(s).width + pad * 2, size * 2.1), c = v.getContext('2d'); c.font = f; c.textBaseline = 'middle'; c.lineJoin = 'round';
  const y = v.height * .54; if (o.glow !== 0) { c.shadowColor = o.glow || c2; c.shadowBlur = size * .35; }
  c.lineWidth = size * .16; c.strokeStyle = o.edge || '#1a1030'; c.strokeText(s, pad, y); c.shadowBlur = 0;
  const g = c.createLinearGradient(0, y - size * .6, 0, y + size * .5); g.addColorStop(0, c1); g.addColorStop(1, c2); c.fillStyle = g; c.fillText(s, pad, y); return v;
});

/* ---------- วาดทันที ---------- */
const D = {
  img(c, im, x, y, w, h, r = 0, a = 1) { if (a <= .003 || !w || !h) return; c.save(); c.globalAlpha *= clamp(a); c.translate(x, y); if (r) c.rotate(r); if (w < 0) { c.scale(-1, 1); w = -w; } c.drawImage(im, -w / 2, -h / 2, w, h); c.restore(); },
  tex(c, n, x, y, w, h, r, col, a) { D.img(c, tex(n, col), x, y, w, h ?? w, r, a); },
  icon(c, n, x, y, s, r = 0, a = 1, c1 = '#fff', c2 = '#9ad') { if (PIC[n] && D.pic(c, PIC[n], x, y, s * 1.45, r, a)) return; D.img(c, icon(n, c1, c2), x, y, s * 1.39, s * 1.39, r, a); },
  /* ภาพวัตถุ assets/fx_*.webp   y = พื้น, h = สูง */
  /* ภาพวัตถุ วางกึ่งกลางที่ x,y  s = ด้านยาว  คืน false ถ้ายังไม่โหลด */
  pic(c, n, x, y, s, r = 0, a = 1, sx = 1, sy = 1) { const im = Img[`assets/${n}.webp`]?.i; if (!im) return false; const k = s / Math.max(im.width, im.height); c.save(); c.translate(x, y); c.rotate(r); c.scale(sx, sy); D.img(c, im, 0, 0, im.width * k, im.height * k, 0, a); c.restore(); return true; },
  obj(c, n, x, y, h, r = 0, a = 1, sx = 1, sy = 1) { const im = Img[`assets/${n}.webp`]?.i; if (!im) return; c.save(); c.translate(x, y); c.rotate(r); c.scale(sx, sy); D.img(c, im, 0, -h / 2, h * im.width / im.height, h, 0, a); c.restore(); },
  text(c, s, x, y, size, c1, c2, a = 1, r = 0, sc = 1, o) { const t = text(s, size, c1, c2, o); D.img(c, t, x, y, t.width * sc, t.height * sc, r, a); return t.width * sc; },
  ring(c, x, y, r, w, col, a = 1, flat = 1) { if (a <= 0 || r <= 0) return; c.save(); c.globalAlpha *= clamp(a); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(x, y, r, r * flat, 0, 0, TAU); c.stroke(); c.restore(); },
  disc(c, x, y, r, col, a = 1, flat = 1) { if (a <= 0 || r <= 0) return; c.save(); c.globalAlpha *= clamp(a); c.fillStyle = col; c.beginPath(); c.ellipse(x, y, r, r * flat, 0, 0, TAU); c.fill(); c.restore(); },
  glow(c, x, y, r, col, a = 1, flat = 1) { D.tex(c, 'circle_05', x, y, r * 4.6, r * 4.6 * flat, 0, col, a); }, // แสงนวลรัศมี r
  line(c, pts, w, col, a = 1) { if (a <= 0 || pts.length < 2) return; c.save(); c.globalAlpha *= clamp(a); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); c.restore(); },
  neon(c, pts, w, col, a = 1) { D.line(c, pts, w * 3.4, col, a * .22); D.line(c, pts, w * 1.7, col, a * .5); D.line(c, pts, w * .7, '#fff', a); },
  beam(c, x0, y0, x1, y1, w, col, a = 1) { const L = Math.hypot(x1 - x0, y1 - y0), r = Math.atan2(y1 - y0, x1 - x0); c.save(); c.translate((x0 + x1) / 2, (y0 + y1) / 2); c.rotate(r - Math.PI / 2); D.img(c, tex('trace_06', col), 0, 0, w * 5, L * 1.5, 0, a * .8); D.img(c, tex('trace_06', '#ffffff'), 0, 0, w * 2, L * 1.5, 0, a); c.restore(); },
  /* ลำแสงตั้ง ฐานอยู่ที่ y */
  pillar(c, x, y, w, h, col, a = 1) { if (a <= 0) return; c.save(); c.globalAlpha *= clamp(a); const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0), z = col + '00'; g.addColorStop(0, z); g.addColorStop(.32, col + 'aa'); g.addColorStop(.5, '#ffffff'); g.addColorStop(.68, col + 'aa'); g.addColorStop(1, z); c.fillStyle = g; c.fillRect(x - w / 2, y - h, w, h); c.restore(); D.glow(c, x, y, w * .7, col, a * .9, .32); },
  bolt(c, x0, y0, x1, y1, w, col, a = 1, jag = .16, seed) { // สายฟ้าหยักแบบสุ่มใหม่ทุกครั้งที่เรียก
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(4, Math.round(L / 34)), nx = -(y1 - y0) / L, ny = (x1 - x0) / L, P = [];
    for (let i = 0; i <= n; i++) { const p = i / n, j = i && i < n ? (Math.random() - .5) * L * jag * (i % 2 ? 1 : .6) : 0; P.push([lerp(x0, x1, p) + nx * j, lerp(y0, y1, p) + ny * j]); }
    D.neon(c, P, w, col, a);
    if (w > 3) for (let k = 0; k < 2; k++) { const q = P[1 + Math.floor(Math.random() * (n - 1))], r = Math.atan2(y1 - y0, x1 - x0) + rnd(-1, 1), l = L * rnd(.12, .28); D.bolt(c, q[0], q[1], q[0] + Math.cos(r) * l, q[1] + Math.sin(r) * l, w * .4, col, a * .8, jag); }
  },
  poly(c, pts, col, a = 1) { if (a <= 0) return; c.save(); c.globalAlpha *= clamp(a); c.fillStyle = col; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); c.restore(); },
};

/* ---------- คณะ: สี ตรา และลวดลายคัตอิน ---------- */
const FAC = {
  pe: { col: '#ff6a3d', hi: '#ffd166', deep: '#3a0d16', ring: ['เร็วขึ้น', 'สูงขึ้น', 'แข็งแรงขึ้น', 'ไม่ยอมแพ้', 'วอร์มก่อน', 'ลุยเลย'], bits: ['pe'] },
  arts: { col: '#b98cff', hi: '#ffe09a', deep: '#1e0f3d', ring: [...'กขฃคฅฆงจฉชซฌญฎฏฐฑฒณดตถทธนบปผฝพฟภมยรลวศษสหฬอฮ'] },
  sci: { col: '#4dffa6', hi: '#e6ff6b', deep: '#042a26', ring: ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca'] },
  med: { col: '#4fe9ff', hi: '#ffffff', deep: '#07304a', ring: ['ชีพจร', 'ลมหายใจ', 'ความดัน', 'อุณหภูมิ', 'สติ', 'หัวใจ'] },
  eng: { col: '#49a8ff', hi: '#ffc83d', deep: '#071f4d', ring: ['F = ma', 'V = IR', 'P = IV', 'σ = F/A', 'τ = rF', 'v = u + at'] },
  music: { col: '#ff5fc4', hi: '#ffe45c', deep: '#3a0a44', ring: ['โด', 'เร', 'มี', 'ฟา', 'ซอล', 'ลา', 'ที', 'โด', 'ที', 'ลา', 'ซอล', 'ฟา', 'มี', 'เร'] },
};
/* ตราเวทของคณะ: ชิ้นนอก (วงอักษร) กับชิ้นใน (สัญลักษณ์) หมุนสวนกัน */
const sigilPart = (f, part, col) => cache('s' + f + part + col, () => {
  const v = mk(640, 640), c = v.getContext('2d'); c.translate(320, 320); c.strokeStyle = c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 12; c.lineCap = c.lineJoin = 'round';
  const o = (r, w) => { c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); };
  const ng = (n, r, w, rot = 0, k = 1) => { c.lineWidth = w; c.beginPath(); for (let i = 0; i <= n; i++) { const a = rot + i * k / n * TAU; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } c.stroke(); };
  const spin = (n, fn) => { for (let i = 0; i < n; i++) { c.save(); c.rotate(i / n * TAU); fn(i); c.restore(); } };
  if (part === 'out') {
    o(300, 5); o(244, 3); const R = FAC[f].ring, n = R.length < 8 ? R.length * 2 : R.length; c.font = `700 ${n > 30 ? 26 : 32}px ${HEAD}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    spin(n, i => c.fillText(R[i % R.length], 0, -270)); return v;
  }
  if (f === 'pe') { ng(5, 226, 5, -Math.PI / 2, 2); o(226, 3); o(84, 5); spin(10, () => { c.lineWidth = 6; c.beginPath(); c.moveTo(0, -200); c.lineTo(0, -224); c.stroke(); }); c.lineWidth = 4; c.beginPath(); c.moveTo(-226, 0); c.lineTo(226, 0); c.stroke(); }
  if (f === 'arts') { spin(8, () => { c.lineWidth = 4; c.beginPath(); c.moveTo(0, -60); c.bezierCurveTo(86, -120, 50, -190, 0, -228); c.bezierCurveTo(-50, -190, -86, -120, 0, -60); c.stroke(); }); ng(4, 228, 3); ng(4, 228, 3, Math.PI / 4); o(56, 5); c.font = `700 74px ${HEAD}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ฃ', 0, 4); }
  if (f === 'sci') { ng(6, 74, 6); spin(6, () => { c.save(); c.translate(0, -146); ng(6, 74, 4); c.restore(); c.beginPath(); c.arc(0, -222, 9, 0, TAU); c.fill(); }); o(44, 3); spin(3, () => { c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, 226, 66, 0, 0, TAU); c.stroke(); }); }
  if (f === 'med') { c.lineWidth = 7; c.beginPath(); for (const [i, p] of [[-34, -112], [34, -112], [34, -34], [112, -34], [112, 34], [34, 34], [34, 112], [-34, 112], [-34, 34], [-112, 34], [-112, -34], [-34, -34]].entries()) c[i ? 'lineTo' : 'moveTo'](...p); c.closePath(); c.stroke(); o(150, 3); c.lineWidth = 5; c.beginPath(); for (let i = 0; i <= 240; i++) { const a = i / 240 * TAU, q = i % 40, r = 192 + (q === 18 ? 30 : q === 20 ? -26 : q === 22 ? 14 : 0); c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } c.stroke(); }
  if (f === 'eng') { c.lineWidth = 6; c.beginPath(); for (let i = 0; i <= 96; i++) { const a = i / 96 * TAU, r = i % 8 < 4 ? 226 : 192; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } c.stroke(); o(150, 3); o(66, 6); spin(6, () => { c.lineWidth = 5; c.beginPath(); c.moveTo(0, -66); c.lineTo(0, -150); c.stroke(); }); ng(3, 150, 3, -Math.PI / 2); }
  if (f === 'music') { for (let i = 0; i < 5; i++) o(128 + i * 22, 2.5); spin(8, i => { const r = 128 + (i * 3 % 5) * 22; c.beginPath(); c.ellipse(0, -r, 15, 11, -.3, 0, TAU); c.fill(); c.lineWidth = 5; c.beginPath(); c.moveTo(13, -r); c.lineTo(13, -r - 46); c.stroke(); }); o(84, 5); spin(24, i => { c.lineWidth = 8; c.beginPath(); c.moveTo(0, -36); c.lineTo(0, -44 - 30 * Math.abs(Math.sin(i * 1.9))); c.stroke(); }); }
  return v;
});
D.sigil = (c, f, x, y, r, rot = 0, flat = 1, a = 1, col) => { col ||= FAC[f].col; c.save(); c.translate(x, y); c.scale(1, flat); D.img(c, sigilPart(f, 'out', col), 0, 0, r * 2.13, r * 2.13, rot, a); D.img(c, sigilPart(f, 'in', col), 0, 0, r * 2.13, r * 2.13, -rot * 1.4, a); c.restore(); };

/* ลวดลายพื้นหลังคัตอิน แต่ละคณะไม่ซ้ำกัน */
const PAT = {
  pe(c, w, h, t, F) { for (let i = 0; i < 9; i++) D.poly(c, [[w * (i * .16 - .3) + 60, 0], [w * (i * .16 - .3) + 100, 0], [w * (i * .16 - .3) - 40, h], [w * (i * .16 - .3) - 80, h]], F.col, .28); speed(c, w, h, t, '#fff', 26, 1); },
  arts(c, w, h, t, F) { const R = FAC.arts.ring; for (let i = 0; i < 34; i++) { const x = (i * 137 % 100) / 100 * w, y = h - ((t * (60 + i % 5 * 34) + i * 83) % (h + 160)) + 80; D.text(c, R[i], x, y, 60, F.hi, F.col, .16 + i % 3 * .12, Math.sin(t + i) * .3, .6 + i % 4 * .28); } },
  sci(c, w, h, t, F) { c.save(); c.globalAlpha = .3; c.strokeStyle = F.col; c.lineWidth = 3; const s = 54; for (let y = -1; y < h / s / 1.5 + 1; y++) for (let x = -1; x < w / s / 1.73 + 2; x++) { const cx = (x + (y & 1) / 2) * s * 1.73 - t * 30 % (s * 1.73), cy = y * s * 1.5; c.beginPath(); for (let k = 0; k <= 6; k++) c.lineTo(cx + Math.sin(k * TAU / 6) * s, cy + Math.cos(k * TAU / 6) * s); c.stroke(); } c.restore(); for (let i = 0; i < 24; i++) D.ring(c, (i * 97 % 100) / 100 * w + Math.sin(t * 2 + i) * 14, h - ((t * 190 + i * 71) % (h + 60)), 6 + i % 5 * 5, 3, F.hi, .6); },
  med(c, w, h, t, F) { for (let i = 0; i < 12; i++) { const x = (i * 211 % 100) / 100 * w, y = (i * 67 + t * 40) % (h + 80) - 40, s = 16 + i % 4 * 9; c.save(); c.globalAlpha = .25; c.fillStyle = F.col; c.fillRect(x - s / 3, y - s, s / 1.5, s * 2); c.fillRect(x - s, y - s / 3, s * 2, s / 1.5); c.restore(); } ecg(c, 0, h * .8, w, 60, t * 1.4 % 1.2, F.col, 5); },
  eng(c, w, h, t, F) { c.save(); c.strokeStyle = F.col; for (let i = 0; i < w / 32; i++) { c.globalAlpha = i % 4 ? .16 : .36; c.lineWidth = 2; c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32, h); c.stroke(); } for (let i = 0; i < h / 32; i++) { c.globalAlpha = i % 4 ? .16 : .36; c.beginPath(); c.moveTo(0, i * 32); c.lineTo(w, i * 32); c.stroke(); } c.restore(); D.icon(c, 'big-gear', w * .2, h * .3, 330, t * .8, .32, F.hi, F.col); D.icon(c, 'big-gear', w * .4, h * .86, 230, -t * 1.15, .32, F.hi, F.col); },
  music(c, w, h, t, F) { for (let i = 0; i < 30; i++) { const b = h * (.16 + .5 * Math.abs(Math.sin(t * 7 + i * 1.7) * Math.cos(i * .6 + t * 3))); c.save(); c.globalAlpha = .34; c.fillStyle = i % 2 ? F.col : F.hi; c.fillRect(i * w / 30 + 3, h - b, w / 30 - 6, b); c.restore(); } for (let k = 0; k < 5; k++) D.line(c, Array.from({ length: 25 }, (_, i) => [i / 24 * w, h * .3 + k * 18 + Math.sin(i * .5 + t * 4) * 22]), 3, '#fff', .4); },
};
const speed = (c, w, h, t, col, n, dir) => { for (let i = 0; i < n; i++) { const y = (i * 61 % 100) / 100 * h, L = 160 + i % 5 * 110, x = ((i * 173 + t * dir * (1500 + i % 4 * 500)) % (w + L * 2)) - L; D.line(c, [[x, y], [x + L, y]], 2 + i % 3 * 2, col, .22 + i % 3 * .12); } };
/* เส้นชีพจร p = ความคืบหน้า 0–1+ */
const ecg = (c, x, y, w, amp, p, col, lw = 4, beats = 3, flat) => { const P = []; for (let i = 0; i <= 150; i++) { const q = i / 150; if (q > p) break; const k = q * beats % 1; let v = 0; if (!flat) v = k > .4 && k < .44 ? .25 : k > .46 && k < .49 ? -.3 : k >= .49 && k < .53 ? 1 : k >= .53 && k < .57 ? -.5 : k > .66 && k < .74 ? .22 : 0; P.push([x + q * w, y - v * amp]); } D.neon(c, P, lw, col); if (P.length) D.glow(c, ...P[P.length - 1], 16, col, .9); };

/* ---------- เสียงสังเคราะห์ ---------- */
const Snd = {
  on: true, A: null,
  play(n, v = 1, k = 1) {
    if (!Snd.on || !navigator.userActivation?.hasBeenActive && navigator.userActivation) return;
    try {
      if (!Snd.A) { Snd.A = new (window.AudioContext || window.webkitAudioContext)(); const c = Snd.A.createDynamicsCompressor(), g = Snd.A.createGain(); g.gain.value = .5; g.connect(c).connect(Snd.A.destination); Snd.out = g; const L = Snd.A.sampleRate * 2, b = Snd.A.createBuffer(1, L, L / 2), d = b.getChannelData(0); for (let i = 0; i < L; i++) d[i] = Math.random() * 2 - 1; Snd.nb = b; }
      const A = Snd.A, T = A.currentTime; if (A.state === 'suspended') A.resume();
      const env = (len, vol, at = 0, atk = .005) => { const g = A.createGain(); g.gain.setValueAtTime(.0001, T + at); g.gain.exponentialRampToValueAtTime(vol * v, T + at + atk); g.gain.exponentialRampToValueAtTime(.0001, T + at + len); g.connect(Snd.out); return g; };
      const tone = (f, len, o = {}) => { const s = A.createOscillator(), at = o.at || 0; s.type = o.type || 'sine'; s.frequency.setValueAtTime(f * k, T + at); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to * k, T + at + len); s.connect(env(len, o.vol || .3, at, o.atk)); s.start(T + at); s.stop(T + at + len + .02); };
      const noise = (len, o = {}) => { const s = A.createBufferSource(), f = A.createBiquadFilter(), at = o.at || 0; s.buffer = Snd.nb; s.loop = true; f.type = o.type || 'lowpass'; f.Q.value = o.q || .7; f.frequency.setValueAtTime((o.f || 1200) * k, T + at); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to * k, T + at + len); s.connect(f).connect(env(len, o.vol || .5, at, o.atk)); s.start(T + at, rnd(1)); s.stop(T + at + len + .02); };
      ({
        charge: () => { tone(110, 1, { to: 660, type: 'triangle', vol: .16, atk: .5 }); noise(1, { type: 'bandpass', f: 400, to: 4000, q: 2, vol: .14, atk: .6 }); },
        cut: () => { noise(.35, { type: 'bandpass', f: 5000, to: 700, q: 1.4, vol: .6 }); tone(1500, .5, { to: 1480, vol: .1, at: .06 }); },
        whoosh: () => noise(.4, { type: 'bandpass', f: 500, to: 2600, q: 1.2, vol: .5, atk: .12 }),
        slash: () => { noise(.2, { type: 'highpass', f: 2500, to: 6000, vol: .5 }); tone(2600, .25, { to: 1800, vol: .07 }); },
        hit: () => { noise(.16, { f: 2600, to: 200, vol: .8 }); tone(170, .2, { to: 48, vol: .6 }); },
        boom: () => { noise(1.3, { f: 1500, to: 60, vol: 1 }); tone(90, 1, { to: 28, vol: .9 }); },
        zap: () => { for (let i = 0; i < 5; i++) noise(.06, { type: 'bandpass', f: rnd(1800, 6000), q: 3, vol: .7, at: i * .045 }); tone(70, .3, { type: 'sawtooth', vol: .2 }); },
        thunder: () => { noise(.12, { type: 'highpass', f: 3000, vol: .9 }); noise(1.8, { f: 700, to: 50, vol: 1 }); tone(60, 1.3, { to: 25, vol: .7 }); },
        fire: () => noise(1.1, { type: 'bandpass', f: 600, to: 1300, q: .6, vol: .6, atk: .2 }),
        water: () => { noise(1.5, { type: 'lowpass', f: 500, to: 2600, vol: .7, atk: .6 }); },
        splash: () => { noise(.5, { type: 'bandpass', f: 2600, to: 500, vol: .7 }); [500, 800, 640].forEach((f, i) => tone(f, .09, { to: f * 1.8, vol: .12, at: .08 + i * .07 })); },
        chime: () => [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, .7, { vol: .13, at: i * .07 })),
        up: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .28, { type: 'triangle', vol: .2, at: i * .06 })),
        bell: () => { tone(880, 1.8, { vol: .28 }); tone(1760, 1.3, { vol: .1 }); tone(2217, .9, { vol: .06 }); },
        tick: () => tone(1900, .04, { type: 'square', vol: .12 }),
        beep: () => tone(988, .13, { vol: .25 }), flat: () => tone(988, .9, { vol: .12 }),
        beat: () => { tone(72, .18, { to: 42, vol: .9 }); tone(66, .2, { to: 40, vol: .7, at: .16 }); },
        note: () => { tone(660, .34, { type: 'triangle', vol: .26 }); tone(1320, .2, { vol: .07 }); },
        guitar: () => [1, 1.5, 2].forEach(m => tone(147 * m, .6, { type: 'sawtooth', vol: .13 })),
        screech: () => { tone(1700, 1, { to: 3300, type: 'sawtooth', vol: .07, atk: .2 }); tone(1720, 1, { to: 3360, type: 'square', vol: .04, atk: .2 }); },
        drum: () => { noise(.12, { type: 'highpass', f: 1500, vol: .4 }); tone(140, .16, { to: 70, vol: .6 }); },
        whistle: () => { for (let i = 0; i < 9; i++) tone(2300 + i % 2 * 160, .05, { type: 'triangle', vol: .16, at: i * .04 }); },
        metal: () => { [410, 1033, 1719].forEach(f => tone(f, .7, { type: 'triangle', vol: .13 })); noise(.1, { type: 'highpass', f: 2000, vol: .5 }); },
        siren: () => { tone(700, .4, { to: 950, vol: .14, atk: .05 }); tone(950, .4, { to: 700, vol: .14, at: .4, atk: .05 }); },
        stomp: () => { tone(90, .25, { to: 38, vol: .9 }); noise(.15, { f: 500, vol: .5 }); },
        glass: () => { noise(.3, { type: 'highpass', f: 4000, vol: .5 }); [3100, 4200, 2600].forEach((f, i) => tone(f, .25, { vol: .07, at: i * .04 })); },
      }[n] || (() => { throw new Error('ไม่มีเสียง ' + n); }))();
    } catch (e) { if (/ไม่มีเสียง/.test(e.message)) throw e; }
  },
};

/* ---------- เวที ---------- */
const LAYERS = ['back', 'backG', 'solid', 'glow', 'num', 'top'];
class Stage {
  constructor(cv) { this.cv = cv; this.c = cv.getContext('2d'); this.G = mk(1, 1); this.B = mk(1, 1); this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches; this.size(1280, 720, 1); this.clear(); }
  size(W, H, k) { this.W = W; this.H = H; this.k = k; this.cv.width = Math.round(W * k); this.cv.height = Math.round(H * k); this.G.width = Math.round(W * k * .7); this.G.height = Math.round(H * k * .7); this.B.width = Math.round(W / 9); this.B.height = Math.round(H / 9); }
  clear() {
    this.t = 0; this.Q = []; this.tws = []; this.fx = []; this.P = []; this.em = []; this.units = []; this.sk = null; this.dim = { col: '#0a0618', a: 0 }; this.cam = { x: this.W / 2, y: this.H / 2, z: 1, r: 0 }; this.shk = { a: 0, t: 0, d: 1 }; this.rate = 1; this.rateT = 0; this.gray = 0; this.inv = 0; this.gl = 0; this.box = 0; this.bg2 = null; this.bgA = 0; this.endT = Infinity;
  }
  /* cfg: {me:'hero', team:[...], foes:[...], bg} จัดวางตามจอแนวนอนหรือแนวตั้ง */
  async cast(cfg) {
    this.clear(); const tall = this.H > this.W, A = 'assets/', bf = FP.FXBF = this.bf = new Set((cfg.burst || []).filter(u => FP.BPOSE[u])); // ใครอยู่ในร่าง Burst
    await Promise.all([load('fx/tex.webp'), load(A + cfg.bg + '.webp'), ...(cfg.big ? [load(A + cfg.big + '.webp')] : []), ...cfg.team.flatMap(u => Object.keys(FP.POSE[u]).filter(p => p !== 'hit').map(p => load(`${A}pose_${u}_${p}.webp`))), load(`${A}cast_${cfg.me}.webp`), ...[...new Set([...bf, ...(cfg.form ? [cfg.me] : [])])].flatMap(FP.burstArt).map(load), ...(cfg.cut ? [load(`${A}bcut_${cfg.me}.webp`)] : []), ...(cfg.ports ? cfg.team.map(u => load(`${A}cast_${u}.webp`)) : []), ...(cfg.sum ? FP.sumSrc(cfg.sum).map(load) : []), ...(cfg.objs || []).map(n => load(`${A}${n}.webp`)), ...cfg.foes.map(f => load(`${A}foe_${f}.webp`)), document.fonts?.load(`700 40px Kanit`, 'กA')].map(p => Promise.resolve(p)));
    this.bg = A + cfg.bg + '.webp'; this.bg2 = cfg.big ? A + cfg.big + '.webp' : null; this.port = `${A}${bf.has(cfg.me) ? 'burst' : 'cast'}_${cfg.me}.webp`; this.who = cfg.me; this.eye = bf.has(cfg.me) ? FP.BEYE[cfg.me] : FP.FXEYE[cfg.me];
    const un = (src, side, x, y, h, name) => { const i = Img[src].i, u = { src, side, x, y, h, w: h * i.width / i.height, ox: 0, oy: 0, rot: 0, sx: 1, sy: 1, a: 1, tint: null, ta: 0, aura: null, aa: 0, split: 0, jit: 0, ghost: [], name, ph: rnd(6), get cx() { return this.x + this.ox; }, get cy() { return this.y + this.oy - this.h * .5; }, get top() { return this.y + this.oy - this.h; }, get fy() { return this.y + this.oy; } }; this.units.push(u); return u; };
    const n = cfg.foes.length, fp = tall ? (n > 1 ? [[330, 480, 205], [130, 440, 180], [540, 440, 180]] : [[270, 500, 320]]) : n > 1 ? [[350, 590, 250], [150, 540, 215], [555, 540, 215]] : [[330, 600, 350]];
    this.foes = cfg.foes.map((f, i) => un(`${A}foe_${f}.webp`, 'foe', ...fp[i], f));
    const tp = tall ? [[420, 900, 290], [535, 850, 235], [612, 910, 255], [670, 855, 230], [330, 850, 225]] : [[890, 650, 330], [1020, 590, 275], [1110, 655, 300], [1205, 595, 275], [785, 590, 262]], order = [cfg.me, ...cfg.team.filter(u => u !== cfg.me)];
    this.team = order.map((u, i) => un(`${A}pose_${u}_idle.webp`, 'ally', ...tp[i], u)); for (const u of this.team) if (bf.has(u.name)) { u.bf = true; this.pose(u); } this.me = this.team[0]; this.foe = this.foes[0]; this.ally = this.team[2] || this.me;
    this.mid = { x: this.foe.x, y: this.foe.y, cy: this.foe.y - this.foe.h * .5 }; this.tm = { x: this.team.reduce((s, u) => s + u.x, 0) / this.team.length, y: Math.max(...this.team.map(u => u.y)) - 20 }; this.fl = this.foe.y; // แนวพื้นฝั่งศัตรู
    this.u = tall ? .78 : 1; // ตัวคูณขนาดเอฟเฟกต์
  }
  /* --- เวลา --- */
  at(d, fn) { this.Q.push({ t: this.t + d, fn }); }
  every(n, gap, fn) { for (let i = 0; i < n; i++) this.at(i * gap, () => fn(i)); }
  put(layer, dur, draw, d = 0) { if (d) return this.at(d, () => this.put(layer, dur, draw)); if (!LAYERS.includes(layer)) throw new Error('ไม่มีชั้น ' + layer); this.fx.push({ layer, t0: this.t, dur, draw }); }
  back(...a) { this.put('back', ...a); } backG(...a) { this.put('backG', ...a); } solid(...a) { this.put('solid', ...a); } glow(...a) { this.put('glow', ...a); } top(...a) { this.put('top', ...a); }
  tw(dur, fn, ease = 'io', key) { if (key) this.tws = this.tws.filter(w => w.key !== key); this.tws.push({ t0: this.t, dur, key, fn: p => fn(E[ease](p)) }); }
  emit(dur, rate, fn) { this.em.push({ t0: this.t, dur, rate, acc: 0, fn }); }
  slow(r, d) { this.rate = r; this.rateT = d; } stop(d = .09) { this.slow(.02, d); }
  shake(a, d = .4) { if (this.calm) a *= .15; if (a >= this.shk.a * (1 - this.shk.t / this.shk.d)) this.shk = { a, t: 0, d }; }
  flash(col = '#ffffff', a = .8, d = .35) { if (this.calm) a *= .2; this.top(d, (c, p) => { c.globalCompositeOperation = 'lighter'; c.globalAlpha = a * .8 * (1 - p) ** 1.6; c.fillStyle = col; c.fillRect(0, 0, this.W, this.H); }); }
  dark(a, col, d = .3) { const o = { ...this.dim }; if (col) this.dim.col = col; this.tw(d, p => this.dim.a = lerp(o.a, a, p), 'io', 'dim'); }
  to(x, y, z, d = .5, ease = 'io', r = 0) { const o = { ...this.cam }; this.tw(d, p => Object.assign(this.cam, { x: lerp(o.x, x, p), y: lerp(o.y, y, p), z: lerp(o.z, z, p), r: lerp(o.r, r, p) }), ease, 'cam'); }
  home(d = .5) { this.to(this.W / 2, this.H / 2, 1, d); }
  snd(n, v, k) { Snd.play(n, v, k); }
  /* --- อนุภาค --- */
  p(o) { if (this.P.length < 1100) this.P.push({ layer: 'glow', tex: 'circle_05', vx: 0, vy: 0, ay: 0, ax: 0, drag: 0, life: .6, s0: 20, s1: 0, rot: 0, vr: 0, a: 1, asp: 1, ...o, col: o.col || '#ffffff', t: 0 }); }
  burst(x, y, n, o = {}) { const u = this.u; for (let i = 0; i < n; i++) { const a = o.ang === undefined ? rnd(TAU) : o.ang + rnd(-1, 1) * (o.spread ?? .4), v = rnd(...(o.sp || [120, 520])) * u, s = rnd(...(o.s || [10, 30])) * u; this.p({ x: x + rnd(-1, 1) * (o.r || 0), y: y + rnd(-1, 1) * (o.r || 0), vx: Math.cos(a) * v, vy: Math.sin(a) * v * (o.flat || 1), drag: o.drag ?? 2.5, ay: (o.g || 0) * u, life: rnd(...(o.life || [.35, .8])), s0: s, s1: s * (o.grow ?? 0), tex: Array.isArray(o.tex) ? pick(o.tex) : o.tex || 'circle_05', col: Array.isArray(o.col) ? pick(o.col) : o.col, rot: o.aim ? a + Math.PI / 2 : o.rot ?? rnd(TAU), vr: o.vr ? rnd(-o.vr, o.vr) : 0, asp: o.asp || 1, a: o.a ?? 1, layer: o.layer || 'glow', im: o.im && (Array.isArray(o.im) ? pick(o.im) : o.im) }); } }
  sparks(x, y, n, col, sp = [300, 900]) { this.burst(x, y, n, { tex: 'trace_06', col, sp, asp: .18, aim: 1, s: [40, 110], life: [.18, .5], drag: 3.5 }); }
  smoke(x, y, n, o = {}) { this.burst(x, y, n, { tex: ['smoke_04', 'smoke_07', 'smoke_01'], col: '#6b5a78', s: [90, 190], grow: 1.9, sp: [20, 190], life: [.7, 1.5], a: .5, layer: 'solid', vr: .8, ...o }); }
  ring(x, y, r, o = {}) { const u = this.u, d = o.dur || .55; this.put(o.layer || 'glow', d, (c, p) => { const q = E.out3(p), R = lerp((o.r0 || 0) * u, r * u, q); D.tex(c, o.tex || 'circle_03', x, y, R * 2.4, R * 2.4 * (o.flat || 1), 0, o.col || '#ffffff', (1 - p) * (o.a ?? 1)); D.ring(c, x, y, R, (o.w || 10) * u * (1 - p) + 1, '#ffffff', (1 - p) * .7, o.flat || 1); }, o.d || 0); }
  star(x, y, s, col = '#ffffff', d = .35, tx = 'star_09') { s *= this.u; const r = rnd(1); this.glow(d, (c, p) => { const k = E.out3(p); D.tex(c, tx, x, y, s * (.5 + k * .9), null, r, col, 1 - p); D.tex(c, 'star_06', x, y, s * 1.6 * (1 - p * .6), null, 0, '#ffffff', 1 - p); }); }
  boom(x, y, s = 1, cols = ['#fff2b0', '#ffb13d', '#ff5a2a']) {
    const u = this.u; this.snd('boom', Math.min(1, .5 + s * .3)); this.shake(12 * s, .5); this.star(x, y, 420 * s, cols[1]);
    this.burst(x, y, Math.round(16 * s + 8), { tex: ['fire_01', 'fire_02', 'scorch_03'], col: cols, sp: [30, 330 * s], s: [110 * s, 230 * s], grow: 1.5, life: [.3, .8], drag: 3, vr: 2 });
    this.burst(x, y, Math.round(14 * s), { tex: ['muzzle_02', 'muzzle_04'], col: cols.slice(1), sp: [80, 300 * s], s: [90 * s, 190 * s], grow: .4, aim: 1, life: [.25, .55] });
    this.sparks(x, y, Math.round(24 * s), cols[0], [300, 1000 * s]); this.smoke(x, y - 20 * u, Math.round(7 * s), { d: 0, s: [120 * s, 220 * s] }); this.ring(x, y, 260 * s, { col: cols[1] });
  }
  bolt(x0, y0, x1, y1, o = {}) { let last = -1, k = 0; this.glow(o.dur || .3, (c, p, t) => { D.bolt(c, x0, y0, x1, y1, (o.w || 7) * this.u * (1 - p * .6), o.col || '#9fd0ff', p < .7 ? 1 : (1 - p) / .3, o.jag); }, o.d || 0); }
  slash(x, y, len, ang, o = {}) { const u = this.u, L = len * u; this.glow(o.dur || .32, (c, p) => { c.save(); c.translate(x, y); c.rotate(ang); const q = E.out5(clamp(p * 1.5)), a = 1 - E.in(p); const w = (o.w || 26) * u * (1 - p * .8); D.poly(c, [[-L / 2, 0], [-L * .1, -w], [-L / 2 + L * q, 0], [-L * .1, w * .5]], o.col || '#ffffff', a * .8); D.poly(c, [[-L / 2, 0], [-L * .1, -w * .4], [-L / 2 + L * q, 0], [-L * .1, w * .2]], '#ffffff', a); D.glow(c, -L / 2 + L * q, 0, w * 1.6, o.col || '#ffffff', a); c.restore(); }, o.d || 0); }
  ico(n, dur, fn, c1 = '#ffffff', c2, d = 0) { c2 ||= FAC[this.sk.fac].col; this.solid(dur, (c, p, t) => { const o = fn(p, t); if (!o) return; let pic; { const z = o.s * this.u * 1.39; pic = !!PIC[n] && D.pic(c, PIC[n], o.x, o.y, z * 1.05, o.r || 0, o.a ?? 1, o.sx || 1); if (!pic) D.img(c, icon(n, c1, c2), o.x, o.y, z * (o.sx || 1), z, o.r || 0, o.a ?? 1); } if (o.g !== 0) { this.gc(g => D.glow(g, o.x, o.y, o.s * .42 * this.u, c2, (o.a ?? 1) * (o.g || .45) * (pic ? .3 : 1))); } }, d); }
  word(s, dur, fn, size = 60, c1 = '#ffffff', c2, d = 0, layer = 'num', o) { c2 ||= FAC[this.sk.fac].col; this.put(layer, dur, (c, p, t) => { const q = fn(p, t); if (q) D.text(c, s, q.x, q.y, size, c1, c2, q.a ?? 1, q.r || 0, (q.s ?? 1) * this.u, o); }, d); }
  gc(fn) { (this.late ||= []).push(fn); } // วาดลงชั้นเรืองแสงของเฟรมนี้
  /* --- ผลกับตัวละคร --- */
  tint(u, col, d = .3, a = 1) { u.tint = col; this.tw(d, p => u.ta = a * (1 - p), 'in'); }
  hit(u, n, o = {}) {
    const k = u.side === 'foe' ? -1 : 1, x = u.cx, y = u.cy; this.tint(u, o.tint || '#ffffff', .35); this.tw(.4, p => { u.ox = (u.bx || 0) + k * (o.kb ?? 34) * E.bell(p) * (1 - p * .4); u.jit = (1 - p) * 5; }, 'lin');
    this.shake(o.shake ?? 9, .3); this.snd('hit', o.vol ?? .7); this.star(x, y, 260, o.col || '#ffe9a8', .28, 'star_08'); this.sparks(x, y, 14, o.col || '#ffe9a8'); if (n && this.real) n = this.real.hit(u, n); if (n) this.num(u, n, '#fffbe8', o.big ? '#ff5a4a' : '#ffb34a', o.big);
  }
  num(u, s, c1, c2, big, dy = 0) { const x = u.cx + rnd(-26, 26) * this.u, y = u.cy - u.h * .12 + dy; this.word(String(s), 1.05, p => ({ x, y: y - 74 * E.out3(clamp(p * 1.6)) * this.u, s: p < .14 ? 2.1 - p / .14 * 1.1 : 1, a: p > .75 ? (1 - p) * 4 : 1 }), big ? 92 : 62, c1, c2); }
  heal(u, n) { if (this.real) n = this.real.heal(u); if (u.base) { const d = u.base === 'ko'; u.base = u.after || null; if (d) { this.pose(u, 'kneel', .55); } else if (u !== this.me) this.pose(u); } if (n) this.num(u, '+' + n, '#f2fff4', '#46e08d'); this.burst(u.cx, u.fy - 20, 16, { tex: ['star_01', 'star_04'], col: ['#8dffb8', '#ffffff'], ang: -Math.PI / 2, spread: .5, sp: [80, 330], s: [24, 60], life: [.6, 1.2], r: u.w * .3 }); this.tint(u, '#b9ffd2', .6, .7); }
  tag(u, s, good, d = 0) { if (this.real && !(s = this.real.tag(s, u))) return; const n = u.tags = (u.tags || 0) + 1; this.word(s, 1.5, p => ({ x: u.cx, y: u.top - (12 - n * 40) * this.u + 40 * (1 - E.back(clamp(p * 4))), a: p > .8 ? (1 - p) * 5 : clamp(p * 6) }), 34, '#ffffff', good ? '#4fe08f' : '#ff6f86', d); }
  teamTag(s, good = 1, d = 0, foe) { if (this.real && !(s = this.real.tag(s, null, foe))) return; const U = foe ? this.foes : this.team; this.at(d, () => { const x = clamp(U.reduce((a, u) => a + u.x, 0) / U.length, 240 * this.u, this.W - 240 * this.u), y = Math.min(...U.map(u => u.y - u.h)) - 24 * this.u; this.word(s, 1.6, p => ({ x, y: y - 30 * E.back(clamp(p * 4)) * this.u, a: p > .8 ? (1 - p) * 5 : clamp(p * 6) }), 50, '#ffffff', good ? '#35c777' : '#ff4f70'); }); }
  /* แถบซูมหน้าวัตถุก่อนลงมือ: [ex, ey] = ตำแหน่งตาในภาพ */
  face(n, dur, d, col, deep, [ex, ey], zoom = 1) {
    this.put('top', dur, (c, p, t) => { const { W, H } = this, im = Img[`assets/${n}.webp`]?.i; if (!im) return; const tall = H > W, q = E.out5(clamp(t * 5)), o = clamp((1 - p) * 7), cy = H * (tall ? .3 : .4), h = H * (tall ? .13 : .21) * q * (.3 + .7 * o), k = H * .07, ih = H * (tall ? .5 : .95) * (1 + .08 * p) * zoom, iw = ih * im.width / im.height, x = W * (tall ? .5 : .55) + (1 - q) * W * .4 - 40 * p; c.save(); c.globalAlpha = o; c.beginPath(); c.moveTo(-20, cy - h + k); c.lineTo(W + 20, cy - h - k); c.lineTo(W + 20, cy + h - k); c.lineTo(-20, cy + h + k); c.closePath(); c.fillStyle = deep; c.fill(); c.save(); c.clip(); for (let i = 0; i < 18; i++) { const y = cy + (i / 17 - .5) * 2.6 * h, z = (i * 197 + t * 2600) % (W * 1.6); D.line(c, [[W * 1.3 - z, y], [W * 1.3 - z + W * .3, y - 14]], 3 + i % 3 * 3, col, .4); } D.img(c, im, x + (.5 - ex) * iw, cy + (.5 - ey) * ih, iw, ih); c.restore(); D.line(c, [[-20, cy - h + k], [W + 20, cy - h - k]], 9, col); D.line(c, [[-20, cy + h + k], [W + 20, cy + h - k]], 9, col); c.restore(); }, d);
  }
  buff(u, col, icn) { const x = u.x, y = u.y, h = u.h; this.ring(x, y, 130, { col, flat: .32 }); this.glow(.9, (c, p) => D.pillar(c, x, y, u.w * .9 * (1 - p * .5), h * 1.5, col, E.bell(p) * .55)); this.burst(x, y, 12, { tex: 'trace_06', col, ang: -Math.PI / 2, spread: .06, sp: [200, 620], s: [60, 130], asp: .16, rot: 0, r: u.w * .4, life: [.4, .9], drag: 1 }); if (icn) this.ico(icn, 1, p => ({ x, y: u.top - 34 * this.u - 26 * E.out3(p), s: 84 * E.back(clamp(p * 4)), a: p > .7 ? (1 - p) / .3 : 1 }), '#ffffff', col); }
  sleepy(u, d = 0) { if (this.real && !this.real.has(u, 'sleep')) return; this.at(d, () => { this.every(4, .28, i => this.word('Z', 1.3, p => ({ x: u.cx + (30 + p * 90 + Math.sin(p * 7) * 14) * this.u, y: u.top + (40 - p * 130) * this.u, s: .5 + p * .8, a: E.bell(p) }), 60, '#ffffff', '#a99bff')); this.tw(.7, p => { u.rot = -.09 * p; u.sy = 1 - .08 * p; }); u.tint = '#3a2a80'; this.tw(.7, p => u.ta = .45 * p); }); }
  dash(u, x, y, d = .18) { const a = u.ox, b = u.oy; this.snd('whoosh', .6); if (x === u.x && y === u.y) this.pose(u); else { this.pose(u, 'wind'); this.at(d * .7, () => this.pose(u, 'strike')); } this.tw(d, p => { u.ox = lerp(a, x - u.x, p); u.oy = lerp(b, y - u.y, p); }, 'out3'); this.emit(d, 50, () => u.ghost.push({ x: u.ox, y: u.oy, t: 0 })); }
  back0(u, d = .28) { this.dash(u, u.x, u.y, d); }
  /* ท่าของฝ่ายเรา: เปลี่ยนภาพแล้วยืดหดเล็กน้อยให้รู้สึกถึงน้ำหนัก  hold = กลับท่าพักเองเมื่อครบเวลา */
  pose(u, p, hold) { if (!u || u.side !== 'ally') return; p ||= u.base || 'idle'; if (u.pose !== p) { u.pose = p; u.pt = this.t; [u.src, u.pm] = FP.poseSrc(u.name, p, u.bf); } const id = u.pid = (u.pid || 0) + 1; if (hold) this.at(hold, () => { if (u.pid === id) this.pose(u); }); }
  /* --- วาด 1 เฟรม --- */
  step(dt) {
    if (this.rateT > 0) { this.rateT -= dt; dt *= this.rate; } this.t += dt; this.shk.t += dt;
    this.Q.sort((a, b) => a.t - b.t); while (this.Q.length && this.Q[0].t <= this.t) { const q = this.Q.shift(), now = this.t; this.t = q.t; q.fn(); this.t = now; }
    for (const w of [...this.tws]) { const p = clamp((this.t - w.t0) / w.dur); w.fn(p); if (p >= 1) w.x = 1; } this.tws = this.tws.filter(w => !w.x); this.fx = this.fx.filter(f => this.t <= f.t0 + f.dur);
    for (const e of this.em) { if (this.t > e.t0 + e.dur) { e.x = 1; continue; } e.acc += dt * e.rate; while (e.acc >= 1) { e.acc--; e.fn(clamp((this.t - e.t0) / e.dur)); } } this.em = this.em.filter(e => !e.x);
    for (const p of this.P) { p.t += dt; const k = Math.exp(-p.drag * dt); p.vx = (p.vx + p.ax * dt) * k; p.vy = (p.vy + p.ay * dt) * k; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; if (p.fn) p.fn(p, p.t / p.life); } this.P = this.P.filter(p => p.t < p.life);
    for (const u of this.units) { for (const g of u.ghost) g.t += dt; u.ghost = u.ghost.filter(g => g.t < .32); }
  }
  view(c, k) { const { cam, shk } = this, hw = this.W / 2 / cam.z, hh = this.H / 2 / cam.z, s = shk.t < shk.d ? shk.a * (1 - shk.t / shk.d) : 0, x = clamp(cam.x, hw, this.W - hw), y = clamp(cam.y, hh, this.H - hh); c.setTransform(k, 0, 0, k, 0, 0); c.translate(this.W / 2 + Math.sin(this.t * 91) * s, this.H / 2 + Math.cos(this.t * 77) * s); c.rotate(cam.r); c.scale(cam.z, cam.z); c.translate(-x, -y); }
  run(layer, c) {
    for (const f of this.fx) if (f.layer === layer) { const p = (this.t - f.t0) / f.dur; if (p >= 0 && p <= 1) { c.save(); f.draw(c, p, this.t - f.t0); c.restore(); } }
    for (const p of this.P) if (p.layer === layer) { const q = p.t / p.life, s = lerp(p.s0, p.s1, q), a = p.a * (q < .12 ? q / .12 : (1 - q) ** .8); if (p.im) D.img(c, p.im, p.x, p.y, s, s * p.im.height / p.im.width, p.rot, a); else D.img(c, tex(p.tex, p.col), p.x, p.y, s * p.asp, s, p.rot, a); }
  }
  unit(c, u) {
    if (u.a <= 0) return; const i = Img[u.src].i, m = u.pm, pop = m ? Math.exp(-(this.t - u.pt) * 11) * .07 : 0, idle = Math.sin(this.t * 2.2 + u.ph) * .008, w = (m ? m[0] * u.h : u.w) * u.sx * (1 + pop), h = u.h * (m ? m[1] : 1) * (u.sy + idle - pop), sh = m ? (.5 - m[2]) * w : 0, jx = u.jit ? rnd(-u.jit, u.jit) : 0;
    D.disc(c, u.x + u.ox, u.y - 4, u.w * .4, '#0c0520', .38 * u.a * clamp(1 + u.oy / 300, .15, 1), .22);
    for (const g of u.ghost) { D.img(c, tinted(u.src, FAC[this.sk?.fac || 'pe'].col), u.x + g.x + sh, u.y + g.y - h / 2, w, h, 0, (1 - g.t / .32) * .4); }
    c.save(); c.translate(u.x + u.ox + jx, u.y + u.oy); c.rotate(u.rot); c.translate(sh, 0); c.globalAlpha = u.a;
    const im = (x, y) => { c.drawImage(i, x - w / 2, y - h, w, h); if (u.ta > 0) { const a = c.globalAlpha; c.globalAlpha = a * clamp(u.ta); c.drawImage(tinted(u.src, u.tint), x - w / 2, y - h, w, h); c.globalAlpha = a; } };
    if (u.aa > 0) { c.save(); c.globalCompositeOperation = 'lighter'; const v = tinted(u.src, u.aura); for (const [k, a] of [[1.12, .22], [1.06, .4]]) { c.globalAlpha = u.aa * a; c.drawImage(v, -w * k / 2, -h * (k + 1) / 2, w * k, h * k); } c.restore(); }
    if (u.split) { const r = u.sa || -.3, L = u.h * 2; for (const s of [-1, 1]) { c.save(); c.translate(0, -h / 2); c.rotate(r); c.beginPath(); c.rect(-L, s < 0 ? -L : 0, L * 2, L); c.clip(); c.rotate(-r); c.translate(0, h / 2); im(s * u.split * Math.cos(r), s * u.split * Math.sin(r) + s * u.split * .5); c.restore(); } } else im(0, 0);
    c.restore();
  }
  draw() {
    const { c, k, W, H } = this; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#0a0618'; c.fillRect(0, 0, this.cv.width, this.cv.height); if (!this.bg) return;
    this.view(c, k); const b = Img[this.bg].i, s = Math.max(W * 1.12 / b.width, H * 1.12 / b.height), bw = b.width * s, bh = b.height * s; c.drawImage(b, (W - bw) / 2, -H * .06 - (bh - H * 1.12) * .2, bw, bh);
    c.globalAlpha = this.dim.a; c.fillStyle = this.dim.col; c.fillRect(-W, -H, W * 3, H * 3); c.globalAlpha = 1;
    /* ฉากประจำคณะของท่าไม้ตาย เปิดออกเป็นวงจากกลางจอ แล้วหรี่แค่พอให้ตัวละครเด่น */
    if (this.bg2 && this.bgA > 0) { const g = Img[this.bg2].i, z = Math.max(W * 1.12 / g.width, H * 1.12 / g.height) * (1.12 - .12 * this.bgA), gw = g.width * z, gh = g.height * z; c.save(); c.beginPath(); c.arc(W / 2, H * .45, Math.hypot(W, H) * .8 * this.bgA + 1, 0, TAU); c.clip(); c.drawImage(g, (W - gw) / 2, -H * .06 - (gh - H * 1.12) * .5, gw, gh); c.globalAlpha = Math.min(.3, this.dim.a * .4); c.fillStyle = '#0a0618'; c.fillRect(-W, -H, W * 3, H * 3); c.restore(); }
    this.run('back', c); c.globalCompositeOperation = 'lighter'; this.run('backG', c); c.globalCompositeOperation = 'source-over';
    for (const u of [...this.units].sort((a, b) => a.y - b.y)) this.unit(c, u);
    this.run('solid', c);
    const g = this.G.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, this.G.width, this.G.height); this.view(g, k * .7); g.globalCompositeOperation = 'lighter'; this.run('glow', g); if (this.late) { this.late.forEach(f => f(g)); this.late = null; }
    const m = this.B.getContext('2d'); m.globalCompositeOperation = 'copy'; m.imageSmoothingQuality = 'high'; m.drawImage(this.G, 0, 0, this.B.width, this.B.height);
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'lighter'; c.drawImage(this.G, 0, 0, this.cv.width, this.cv.height); c.globalAlpha = .55; c.imageSmoothingQuality = 'high'; c.drawImage(this.B, 0, 0, this.cv.width, this.cv.height); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    if (this.gray > 0) { c.globalCompositeOperation = 'saturation'; c.globalAlpha = this.gray; c.fillStyle = '#808080'; c.fillRect(0, 0, this.cv.width, this.cv.height); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
    if (this.inv > 0 && !this.calm) { c.globalCompositeOperation = 'difference'; c.globalAlpha = this.inv; c.fillStyle = '#fff'; c.fillRect(0, 0, this.cv.width, this.cv.height); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
    if (this.gl > 0) for (let i = 0; i < 9; i++) { const y = rnd(this.cv.height), h = rnd(8, 60) * k; c.drawImage(this.cv, 0, y, this.cv.width, h, rnd(-1, 1) * this.gl * 60 * k, y, this.cv.width, h); }
    this.view(c, k); this.run('num', c); c.setTransform(k, 0, 0, k, 0, 0); this.run('top', c);
    if (this.box > 0) { c.fillStyle = '#05020c'; const h = H * .085 * this.box; c.fillRect(0, 0, W, h); c.fillRect(0, H - h, W, h); }
  }
}
Object.assign(FP, { FxStage: Stage, FXD: D, FXE: E, FXU: { clamp, lerp, rnd, pick, TAU, FAC, PAT, ecg, speed, text, icon, tex, tinted, Img, Snd, load, mk } });
}
