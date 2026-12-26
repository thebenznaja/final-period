/* ชั้นอลังการของทุกท่า: วางทับคัตซีนเดิมตามคณะ ชนิดท่า (โจมตี/ช่วยทีม) และขั้น โดยไม่แตะจังหวะตี
   เปิดฉาก  เสาแสงและวงเวทพื้นขนาดใหญ่ใต้คนร่าย
   ตอนโดน   เศษประจำคณะแตกออกจากจุดที่โดน (ท่าแรงเพิ่มรอยแยกพื้น)
   จุดพีก   ฉากหลังประจำคณะ + คลื่นกระแทก + แสงแฉก  ความแรงตาม tier 1–3
   ปิดฉาก   ละอองลอยค้างให้ภาพจบนุ่ม */
'use strict';
{
const D = FP.FXD, E = FP.FXE, { clamp, lerp, rnd, pick, TAU, FAC } = FP.FXU, { cracks, rays } = FP.FXH, P = FP.FxStage.prototype;
const TEX = { pe: ['muzzle_02', 'fire_01', 'dirt_01'], arts: ['magic_03', 'star_04', 'symbol_01'], sci: ['circle_01', 'star_07', 'magic_05'], med: ['star_01', 'light_01', 'circle_03'], eng: ['spark_04', 'spark_05', 'trace_04'], music: ['star_08', 'twirl_02', 'light_03'] };
/* ฉากหลังตอนพีก: คนละภาพทุกคณะ x,y = จุดศูนย์กลาง q = 0→1 a = ความเข้ม */
const SKY = {
  pe(c, S, x, y, q, a, t, F) { for (let i = 0; i < 16; i++) { const g = i / 16 * TAU + .1, r0 = 120 * S.u, r1 = (300 + 700 * q) * S.u; D.poly(c, [[x + Math.cos(g) * r0, y + Math.sin(g) * r0], [x + Math.cos(g - .06) * r1, y + Math.sin(g - .06) * r1], [x + Math.cos(g + .06) * r1, y + Math.sin(g + .06) * r1]], i % 2 ? F.col : F.hi, a * .32); } for (let i = 0; i < 3; i++) D.ring(c, x, S.fl, (160 + i * 170) * S.u * q, 16 * S.u * (1 - q) + 2, F.hi, a * .7, .28); },
  arts(c, S, x, y, q, a, t, F) { for (let k = 0; k < 2; k++) for (let i = 0; i < 18; i++) { const g = i / 18 * TAU + t * (k ? -.9 : .7), r = (210 + k * 130) * S.u * (.5 + q * .6); D.text(c, F.ring[(i * 5 + k * 7) % F.ring.length], x + Math.cos(g) * r, y + Math.sin(g) * r * .62, 40 + k * 14, '#ffffff', k ? F.hi : F.col, a * .8, Math.sin(g) * .4, S.u); } },
  sci(c, S, x, y, q, a, t, F) { for (let k = 0; k < 3; k++) { c.save(); c.translate(x, y); c.rotate(k * TAU / 6 + t * .4); D.ring(c, 0, 0, 330 * S.u * (.4 + q * .7), 6 * S.u, k % 2 ? F.hi : F.col, a * .75, .32); const g = t * 5 + k * 2, r = 330 * S.u * (.4 + q * .7); D.glow(c, Math.cos(g) * r, Math.sin(g) * r * .32, 26 * S.u, '#ffffff', a); c.restore(); } },
  med(c, S, x, y, q, a, t, F) { for (let i = 0; i < 12; i++) { const g = i / 12 * TAU + t * .25; D.poly(c, [[x, y], [x + Math.cos(g) * 900 * S.u, y + Math.sin(g) * 900 * S.u], [x + Math.cos(g + .09) * 900 * S.u, y + Math.sin(g + .09) * 900 * S.u]], i % 2 ? F.col : '#ffffff', a * .13); } const L = []; for (let i = 0; i <= 60; i++) { const k = i / 60, z = k * 4 % 1; if (k > q * 1.4) break; L.push([S.W * k, y + (z > .44 && z < .5 ? -150 : z >= .5 && z < .56 ? 80 : 0) * S.u]); } if (L.length > 1) D.neon(c, L, 5, F.col); },
  eng(c, S, x, y, q, a, t, F) { for (const [r, v, dx] of [[330, .9, 0], [190, -1.5, 260]]) D.icon(c, 'big-gear', x + dx * S.u, y - dx * .4 * S.u, r * S.u * (.6 + q * .5), t * v, a * .42, F.hi, F.col); for (let i = 0; i < 3; i++) { const g = i * 2.1 + Math.floor(t * 14); D.bolt(c, x, y, x + Math.cos(g) * 420 * S.u, y + Math.sin(g) * 260 * S.u, 5 * S.u, i % 2 ? F.hi : F.col, a * .8); } },
  music(c, S, x, y, q, a, t, F) { for (let i = 0; i < 34; i++) { const h = (60 + 230 * Math.abs(Math.sin(t * 8 + i * 1.7))) * S.u * q, X = S.W * (i + .5) / 34; D.line(c, [[X, S.fl + 40], [X, S.fl + 40 - h]], S.W / 60, i % 3 ? F.col : F.hi, a * .3); } for (let i = 0; i < 4; i++) { const k = (t * 1.3 + i / 4) % 1; D.ring(c, x, y, 420 * S.u * k, 12 * S.u * (1 - k), i % 2 ? F.hi : F.col, a * (1 - k)); } },
};
const good = s => ['ally', 'allies', 'self', 'dead'].includes(s.t);
const base = P.script, hit = P.hit;
P.script = function (sk, spec, mode) {
  const end = base.call(this, sk, spec, mode), F = FAC[sk.fac], lv = this.tier, k = this.calm ? .35 : 1, peak = this.peakT, help = good(sk), full = mode !== 'short'; this.gHit = 0; this.gMax = lv + 2;
  if (sk.k === 'team' || sk.n) return end; // ท่ารวมทีมมีฉากเต็มจอของตัวเอง
  const me = this.me, go = Math.max(.3, end - (spec.dur - (full ? 0 : spec.cut || 0)));
  this.at(.1, () => { this.backG(go, (c, p, t) => { const q = E.back(clamp(t * 1.8)), a = clamp((go - t) * 4) * k; D.sigil(c, sk.fac, me.x, me.y - 4, (250 + lv * 55) * this.u * q, -t * .7, .3, a * .7); D.pillar(c, me.x, me.y, (110 + lv * 45) * this.u * q, this.H * 1.2, F.col, a * (.16 + lv * .07)); });
    this.emit(go * .9, 16 + lv * 10, () => this.p({ x: me.x + rnd(-1, 1) * 190 * this.u, y: me.y + rnd(-10, 10), vy: -rnd(160, 520), tex: pick(TEX[sk.fac]), col: pick([F.col, F.hi, '#ffffff']), s0: rnd(14, 44) * this.u, s1: 0, vr: rnd(-3, 3), life: rnd(.5, 1.1) })); });
  this.at(Math.max(go, peak - .12), () => {
    const [x, y] = help ? [this.tm.x, this.tm.y - 130 * this.u] : [this.mid.x, this.mid.cy], T = .8 + lv * .28;
    this.backG(T, (c, p, t) => SKY[sk.fac](c, this, x, y, E.out3(clamp(t * 1.9)), E.hold(p) * k * (.55 + lv * .15), t, F));
    if (lv > 1) rays(this, x, y, F.hi, T * .8, 12 + lv * 4, this.W * .8);
    for (let i = 0; i < lv; i++) this.ring(x, help ? this.tm.y : this.fl, 260 + i * 170, { col: i % 2 ? F.hi : F.col, flat: .3, d: i * .09, dur: .7 });
    this.burst(x, y, Math.round((10 + lv * 12) * k), { tex: TEX[sk.fac], col: [F.col, F.hi, '#ffffff'], sp: [160, 520 + lv * 260], s: [22, 60 + lv * 14], life: [.5, 1.2], drag: 1.9, vr: 4 });
    if (lv === 3 && !help) { cracks(this, x, this.fl, 520 * this.u, F.col, 1.5, 13); this.flash(F.hi, .35, .3); this.shake(15, .5); }
    if (help) for (const u of this.team) this.glow(.9, (c, p) => D.pillar(c, u.x, u.y, u.w * .8, u.h * 1.7, F.hi, E.bell(p) * .3 * k));
    this.emit(Math.max(.4, end - this.t - .3), 12 + lv * 8, () => this.p({ x: rnd(this.W), y: help ? rnd(this.H * .3, this.H) : this.fl + rnd(-20, 30), vy: -rnd(30, 170), vx: rnd(-30, 30), tex: pick(['circle_05', 'star_01', TEX[sk.fac][1]]), col: pick([F.col, F.hi]), s0: rnd(8, 24) * this.u, s1: 0, life: rnd(.8, 1.6), a: .85 }));
  });
  return end;
};
P.hit = function (u, n, o) {
  hit.call(this, u, n, o); const F = this.sk && FAC[this.sk.fac]; if (!F || this.sk.n || (this.gHit = (this.gHit || 0) + 1) > 14) return; const k = this.calm ? .4 : 1;
  this.burst(u.cx, u.cy, Math.round((5 + this.tier * 4) * k), { tex: TEX[this.sk.fac], col: [F.col, F.hi, '#ffffff'], sp: [200, 760], s: [18, 54], life: [.35, .8], g: this.sk.fac === 'pe' || this.sk.fac === 'eng' ? 900 : 0, vr: 6 }); this.ring(u.cx, u.cy, 130 + this.tier * 45, { col: F.hi, dur: .4, w: 14 });
};
}
