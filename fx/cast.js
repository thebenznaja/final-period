/* ฉากร่าย: รวมพลัง → คัตอินหน้าตัวละคร → ปล่อยสกิล   ชั้น 1 = พื้นฐาน/เลเวล 1, 2 = เลเวล 3, 3 = ท่าไม้ตาย เลเวล 5 */
'use strict';
{
const D = FP.FXD, E = FP.FXE, { clamp, lerp, rnd, pick, TAU, FAC, PAT, ecg, speed, text, icon, Img, tinted } = FP.FXU, P = FP.FxStage.prototype;
const EYE = { hero: [.41, .317], rice: [.405, .273], mai: [.40, .296], khun: [.38, .225], bua: [.5, .3] }; FP.FXEYE = EYE;
const fitText = (c, s, x, y, size, max, c1, c2, a, r, o) => { const t = text(s, size, c1, c2, o), k = Math.min(1, max / (t.width - size * .9)); D.img(c, t, x, y, t.width * k, t.height * k, r, a); };

/* ของประจำคณะที่ลอยออกมาตอนรวมพลัง */
const AURA = {
  pe(S, T) { S.emit(T, 26, () => S.p({ x: S.me.x + rnd(-90, 90) * S.u, y: S.me.y, vy: -rnd(160, 520), tex: 'muzzle_02', col: pick(['#ffd166', '#ff6a3d']), s0: 90 * S.u, s1: 10, life: .5 })); S.every(3, .24, () => { S.ring(S.me.x, S.me.y, 190, { col: '#ff6a3d', flat: .3 }); S.snd('stomp', .4); S.shake(4, .15); }); S.emit(T, 20, () => S.p({ x: S.me.x + rnd(-130, 130) * S.u, y: S.me.y, vy: -rnd(20, 120), layer: 'solid', tex: 'dirt_01', col: '#8a6a58', s0: 60 * S.u, s1: 90 * S.u, life: .6, a: .7 })); },
  arts(S, T) { const L = FAC.arts.ring; S.solid(T + 1.2, (c, p, t) => { for (let i = 0; i < 22; i++) { const q = clamp(t * 2.4 - i * .06), a = i * .72 + t * 2.6, h = i / 22, R = (70 + 60 * Math.sin(h * 3)) * S.u * q; if (q) D.text(c, L[i * 5 % 44], S.me.cx + Math.cos(a) * R, S.me.y - h * S.me.h * 1.25, 38, '#ffe09a', '#b98cff', q * (Math.sin(a) > -.2 ? 1 : .35) * clamp((1 - p) * 5), 0, S.u * .9); } }); },
  sci(S, T) { S.emit(T, 34, () => S.p({ x: S.me.x + rnd(-110, 110) * S.u, y: S.me.y - rnd(20), vy: -rnd(90, 330), tex: 'circle_01', col: pick(['#4dffa6', '#e6ff6b']), s0: rnd(20, 60) * S.u, s1: rnd(30, 80) * S.u, life: rnd(.6, 1.1) })); for (const [i, n] of ['erlenmeyer', 'vial', 'molecule'].entries()) S.ico(n, T + .5, (p, t) => ({ x: S.me.cx + Math.cos(t * 2 + i * 2.1) * 130 * S.u, y: S.me.cy + Math.sin(t * 2 + i * 2.1) * 46 * S.u - 30, s: 74 * E.back(clamp(t * 3)), a: clamp((1 - p) * 5) }), '#f2ffd0', '#4dffa6'); },
  med(S, T) { S.glow(T + .5, (c, p, t) => ecg(c, S.me.cx - 230 * S.u, S.me.cy, 460 * S.u, 90 * S.u, t * 1.5, '#4fe9ff', 4, 2)); S.emit(T, 14, () => { const x = S.me.x + rnd(-120, 120) * S.u, y = S.me.y - rnd(40), s = rnd(8, 18) * S.u, v = rnd(80, 200); S.glow(1, (c, p, t) => { c.globalAlpha = E.bell(p); c.fillStyle = '#b8f8ff'; c.fillRect(x - s / 3, y - t * v - s, s / 1.5, s * 2); c.fillRect(x - s, y - t * v - s / 3, s * 2, s / 1.5); }); }); S.snd('beat', .5); S.at(.5, () => S.snd('beat', .5)); },
  eng(S, T) { S.back(T + .6, (c, p, t) => { const q = E.out3(clamp(t * 2)), R = 270 * S.u * q, x = S.me.cx, y = S.me.cy; c.strokeStyle = '#49a8ff'; c.lineWidth = 1.5; c.globalAlpha = .65 * clamp((1 - p) * 5); for (let i = -6; i <= 6; i++) { const k = i / 6 * R; c.beginPath(); c.moveTo(x + k, y - R); c.lineTo(x + k, y + R); c.moveTo(x - R, y + k); c.lineTo(x + R, y + k); c.stroke(); } }); for (const [i, g] of [[-120, -110, 150], [120, -30, 110], [-96, 80, 96]].entries()) S.ico('big-gear', T + .5, (p, t) => ({ x: S.me.cx + g[0] * S.u, y: S.me.cy + g[1] * S.u, s: g[2] * E.back(clamp(t * 3 - i * .3)), r: t * (i % 2 ? -3 : 2.2), a: .85 * clamp((1 - p) * 5) }), '#ffe08a', '#49a8ff'); S.every(3, .22, () => S.snd('tick')); },
  music(S, T) { S.glow(T + .6, (c, p, t) => { for (let k = 0; k < 5; k++) D.line(c, Array.from({ length: 40 }, (_, i) => { const a = i / 39 * TAU * 1.2 + t * 2, R = (120 + k * 9) * S.u * clamp(t * 3); return [S.me.cx + Math.cos(a) * R, S.me.cy + Math.sin(a) * R * .42 + (i - 20) * 2.6 * S.u]; }), 2.4, k % 2 ? '#ffe45c' : '#ff5fc4', clamp((1 - p) * 5)); }); S.emit(T, 13, () => S.p({ x: S.me.cx + rnd(-130, 130) * S.u, y: S.me.cy + rnd(60), vy: -rnd(80, 200), layer: 'solid', im: icon('musical-notes', '#fff', pick(['#ff5fc4', '#ffc83d'])), s0: 60 * S.u, s1: 90 * S.u, life: .9 })); S.every(4, .2, i => S.snd('note', .5, [1, 1.12, 1.26, 1.5][i])); },
};

/* ภาพหน้าตัวละครในกรอบ: เงาสีซ้อนเหลื่อม 2 ชั้น */
const portrait = (c, S, F, x, y, h, t, a = 1) => { const im = Img[S.port].i, w = h * im.width / im.height, dx = (1 - E.out5(clamp(t * 3))) * w; D.img(c, tinted(S.port, F.col), x + dx + 26, y + 6, w, h, 0, a * .8); D.img(c, tinted(S.port, F.hi), x + dx + 12, y + 2, w, h, 0, a * .7); D.img(c, im, x + dx * .6 - t * 10, y, w, h, 0, a); };
const bandIn = (p, a = .13, b = .86) => p < a ? E.out5(p / a) : p > b ? 1 - E.in3((p - b) / (1 - b)) : 1;

P.cutBand = function (F, sk, spec, d, big) {
  const { W, H } = this, tall = H > W, bh = H * (tall ? (big ? .46 : .38) : big ? .66 : .54), [ex, ey] = this.eye;
  this.top(d, (c, p, t) => {
    const q = bandIn(p), out = p > .86; c.save(); c.globalAlpha = .55 * q; c.fillStyle = '#05020c'; c.fillRect(0, 0, W, H); c.globalAlpha = 1;
    c.translate(W / 2 + (out ? -1 : 1) * (1 - q) * W * 1.3, H * (tall ? .42 : .49)); c.rotate(-.085); c.save();
    c.beginPath(); c.rect(-W * .75, -bh / 2, W * 1.5, bh); c.clip();
    const g = c.createLinearGradient(-W * .6, 0, W * .6, 0); g.addColorStop(0, F.deep); g.addColorStop(.55, F.deep); g.addColorStop(1, F.col); c.fillStyle = g; c.fillRect(-W, -bh, W * 2, bh * 2);
    c.save(); c.translate(-W * .75, -bh / 2); PAT[sk.fac](c, W * 1.5, bh, t, F); c.restore();
    c.save(); c.globalCompositeOperation = 'lighter'; D.sigil(c, sk.fac, W * .24, 0, bh * .72, t * .7, 1, .5); c.restore();
    c.rotate(.085); const h = bh * (tall ? 1.75 : 1.9); portrait(c, this, F, W * (tall ? .2 : .25), h * (.5 - ey) - bh * .06, h, t); c.restore();
    for (const s of [-1, 1]) { c.fillStyle = F.hi; c.fillRect(-W, s * bh / 2 - 5, W * 2, 10); c.fillStyle = F.col; c.fillRect(-W, s * (bh / 2 + 13) - 3, W * 2, 6); }
    const tx = tall ? -W * .16 : -W * .23, ty = tall ? bh * .5 - 62 : bh * .1, k = E.back(clamp(t * 4 - .5)), mw = W * (tall ? .62 : .54);
    fitText(c, spec.chant, tx + (1 - E.out3(clamp(t * 3 - .4))) * -90, ty - (tall ? 100 : big ? 130 : 116), tall ? 30 : 36, mw, '#ffffff', F.hi, clamp(t * 4 - .5), 0, { w: 600, glow: 0 });
    c.save(); c.translate(tx, ty); c.scale(k, k); fitText(c, sk.name, 0, 0, tall ? 84 : big ? 128 : 112, mw, '#ffffff', F.hi, clamp(t * 5 - .5), 0, { glow: F.col }); c.restore();
    c.restore();
    const fl = clamp((t - .16) * 2.2); if (fl > 0 && fl < 1) { c.globalCompositeOperation = 'lighter'; D.tex(c, 'star_07', lerp(W * .1, W * .95, fl), H * .3, 300, null, 0, '#ffffff', E.bell(fl)); }
  });
};
/* ท่าไม้ตาย: แถบดวงตา แล้วระเบิดเป็นเต็มจอ */
P.cutFull = function (F, sk, spec, d1, d2) {
  const { W, H } = this, tall = H > W, [ex, ey] = this.eye;
  this.top(d1, (c, p, t) => {
    const q = E.out5(clamp(p * 5)), bh = H * .2 * q * (p > .85 ? 1 + (p - .85) * 26 : 1); c.fillStyle = '#05020c'; c.globalAlpha = .82; c.fillRect(0, 0, W, H); c.globalAlpha = 1; c.save(); c.beginPath(); c.rect(0, H / 2 - bh / 2, W, bh); c.clip();
    const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, F.col); g.addColorStop(.5, F.deep); g.addColorStop(1, F.col); c.fillStyle = g; c.fillRect(0, 0, W, H); speed(c, W, H, t, F.hi, 30, 1);
    const im = Img[this.port].i, w = W * (tall ? 2.1 : 1.35), h = w * im.height / im.width; D.img(c, im, W / 2 + w * (.5 - ex) - 20 + t * 34, H / 2 + h * (.5 - ey), w, h); c.restore();
    c.fillStyle = F.hi; c.fillRect(0, H / 2 - bh / 2 - 5, W, 5); c.fillRect(0, H / 2 + bh / 2, W, 5);
    c.globalCompositeOperation = 'lighter'; const g2 = E.bell(clamp((p - .35) * 2)); for (const s of tall ? [-1, 1] : [-1, 1]) D.tex(c, 'star_07', W / 2 + s * w * .072 + (s < 0 ? -w * .02 : 0), H / 2, 380 * g2, null, .2, F.hi, g2);
  });
  this.at(d1, () => { this.snd('cut'); this.flash(F.hi, .8, .3); this.shake(10, .3); });
  this.put('top', d2, (c, p, t) => {
    const o = p > .9 ? (1 - p) * 10 : 1; c.globalAlpha = o; c.fillStyle = F.deep; c.fillRect(0, 0, W, H); const g = c.createRadialGradient(W * .68, H * .45, 0, W * .68, H * .45, W * .75); g.addColorStop(0, F.col); g.addColorStop(1, F.col + '00'); c.fillStyle = g; c.globalAlpha = o * .75; c.fillRect(0, 0, W, H); c.globalAlpha = o;
    PAT[sk.fac](c, W, H, t, F); c.save(); c.globalCompositeOperation = 'lighter'; const cx = W * (tall ? .56 : .7), cy = H * (tall ? .4 : .48); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + t * .25; D.poly(c, [[cx, cy], [cx + Math.cos(a) * W * 1.3, cy + Math.sin(a) * W * 1.3], [cx + Math.cos(a + .11) * W * 1.3, cy + Math.sin(a + .11) * W * 1.3]], F.hi, .1); } D.sigil(c, sk.fac, cx, cy, H * (tall ? .3 : .46) * E.back(clamp(t * 2.5)), t * .6, 1, .9, F.hi); c.restore();
    const h = H * (tall ? .98 : 1.42) * (1 + t * .03); portrait(c, this, F, cx, h * (.5 - ey) + H * (tall ? .3 : .34), h, t);
    const b = c.createLinearGradient(0, H * .45, 0, H); b.addColorStop(0, '#05020c00'); b.addColorStop(1, '#05020ce0'); c.fillStyle = b; c.fillRect(0, H * .45, W, H * .55);
    const tx = W * (tall ? .5 : .36), ty = H * (tall ? .8 : .7), k = t < .5 ? lerp(3, 1, E.out5(clamp(t * 3.4 - .4))) : 1 + (t - .5) * .02, mw = W * (tall ? .9 : .66);
    fitText(c, spec.chant, tx, ty - H * (tall ? .115 : .2), tall ? 32 : 42, mw, '#ffffff', F.hi, clamp(t * 3 - 1), -.05, { w: 600, glow: 0 }); c.save(); c.translate(tx, ty); c.scale(k, k); fitText(c, sk.name, 0, 0, tall ? 118 : 172, mw, '#ffffff', F.hi, clamp(t * 6 - .6), -.05, { glow: F.col }); c.restore();
  }, d1);
  this.at(d1 + .3, () => { this.shake(16, .35); this.snd('hit'); });
};
/* ฉากประจำคณะ (assets/skbg_*) ใช้แค่สองท่าแรงสุดของคณะ เพื่อให้ท่าอื่นไม่ซ้ำกัน */
FP.skBg = s => { const m = /^(pe|ar|sc|md|en|mu)(11|23)$/.exec(s.id); return m && 'skbg_' + { pe: 'pe', ar: 'arts', sc: 'sci', md: 'med', en: 'eng', mu: 'music' }[m[1]]; };
/* จัดคิวทั้งท่า คืนความยาวรวม (วินาที)  mode: full = เต็ม, short = แบบสั้นสำหรับครั้งต่อ ๆ ไป */
P.script = function (sk, spec, mode = 'full') {
  const F = FAC[sk.fac], dur = spec.dur - (mode === 'full' ? 0 : spec.cut || 0), own = !!spec.own, tier = sk.summon ? 2 : sk.lv >= 5 ? 3 : sk.lv >= 3 ? 2 : 1, full = mode === 'full', T = full ? .5 + tier * .2 : .35, me = this.me; this.sk = sk; this.tier = tier; this.short = !full;
  spec.pre?.(this); me.aura = F.col;
  this.tw(.25, p => this.box = p); this.dark(.6, F.deep, .3); this.to(me.cx, me.cy - 10, full ? 1.6 : 1.2, full ? .55 : .3, 'out3'); this.snd('charge', .8);
  this.pose(me, 'charge'); this.tw(T, p => { me.aa = p; me.oy = -16 * p * this.u; }, 'out3');
  const C = full && !own ? (tier === 3 ? .75 + 1.75 : tier === 2 ? 1.5 : 1.3) : 0, go = T + C;
  if (!spec.nosig) this.backG(go + .5, (c, p, t) => { const q = E.back(clamp(t * 2.4)), a = clamp((go + .5 - t) * 3); D.sigil(c, sk.fac, me.x, me.y - 6, 185 * this.u * q, t * 1.3, .3, a); D.glow(c, me.x, me.y, 120 * this.u * q, F.col, .55 * a, .3); });
  if (tier > 1 && !spec.nosig) this.backG(T + .2, (c, p, t) => D.sigil(c, sk.fac, me.cx, me.cy, 190 * this.u * E.back(clamp(t * 1.8)), -t * 1.1, 1, .7));
  this.emit(T, 60, () => { const a = rnd(TAU), r = rnd(190, 330) * this.u, k = rnd(.35, .55); this.p({ x: me.cx + Math.cos(a) * r, y: me.cy + Math.sin(a) * r, vx: -Math.cos(a) * r / k, vy: -Math.sin(a) * r / k, tex: 'trace_06', asp: .16, rot: a + Math.PI / 2, col: pick([F.col, F.hi]), s0: 80 * this.u, s1: 20, life: k }); });
  AURA[sk.fac](this, T);
  if (own) ; else if (full) this.at(T - .1, () => { if (tier === 3) { this.snd('whoosh'); this.cutFull(F, sk, spec, .85, 1.75); } else { this.snd('cut'); this.cutBand(F, sk, spec, C + .15, tier === 2); } });
  else this.at(.1, () => this.top(1.1, (c, p) => { const { W, H } = this, q = bandIn(p, .2, .75), y = H * .16; c.globalAlpha = q; c.fillStyle = F.deep; c.save(); c.translate(W / 2, y); c.rotate(-.03); c.fillRect(-W * q, -38, W * 2 * q, 76); c.fillStyle = F.hi; c.fillRect(-W * q, -41, W * 2 * q, 4); c.fillRect(-W * q, 37, W * 2 * q, 4); fitText(c, sk.name, 0, 0, 56, W * .9, '#fff', F.hi, q, 0); c.restore(); }));
  this.at(go, () => { this.star(me.cx, me.cy, 300, F.hi, .3); this.tw(.5, p => me.aa = 1 - p); this.tw(.1, p => me.oy = -16 * (1 - p) * this.u); this.dark(spec.dark ?? .5, spec.dcol || F.deep, .25); this.home(.35); this.pose(me, 'cast', spec.hold || Math.min(1.5, dur * .5)); spec.run(this, F); });
  this.at(go + dur - .35, () => { this.dark(0, null, .35); this.tw(.35, p => this.box = Math.min(this.box, 1 - p)); });
  if (this.bg2) { this.at(own ? Math.max(.4, go - .1) : go, () => { this.flash(F.hi, .35, .3); this.tw(.5, p => this.bgA = p, 'out3'); }); this.at(go + dur - .4, () => this.tw(.35, p => this.bgA = 1 - p)); }
  this.endT = go + dur; this.peakT = go + (spec.peak ?? spec.dur * .55) - (spec.dur - dur); return this.endT;
};
}
