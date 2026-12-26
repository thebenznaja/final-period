/* ท่ารวมทีม: แท็กทีม (2 คน) และ AVENGERS รวมพลัง (3–4 คน)   ใช้คัตอินของตัวเอง (own) */
'use strict';
{
const D = FP.FXD, E = FP.FXE, { clamp, lerp, rnd, pick, TAU, FAC, Img, speed, icon } = FP.FXU, { add, hits, cracks, rays } = FP.FXH, PI = Math.PI;
const facOf = S => S.team.map((u, i) => S.facs?.[i] || FP.FXSHOW?.fac[u.name] || 'pe'), SIGN = { pe: 'fist', arts: 'spell-book', sci: 'erlenmeyer', med: 'heart-beats', eng: 'big-gear', music: 'guitar' };
FP.TEAMSK = [[2, 'tag'], [3, 'av3'], [4, 'av4']].map(([n, id]) => ({ id, n, name: FP.TEAM ? FP.TEAM.name(n) : n < 3 ? 'แท็กทีม' : 'AVENGERS รวมพลัง', fac: 'pe', lv: 5, mp: 0, t: 'foes', k: 'team', line: 'ท่ารวมทีม', desc: `${n} คนโจมตีศัตรูทุกตัวพร้อมกัน ใช้พลังทีมเต็ม 100%` }));
/* แถบหน้าของแต่ละคนเลื่อนสลับทางเข้ามาเต็มจอ */
const panels = (S, dur, F) => {
  const { W, H } = S, n = S.team.length, tall = H > W, sk = tall ? .1 : .16;
  S.top(dur, (c, p, t) => {
    const out = E.in3(clamp((t - dur + .22) / .22)); S.team.forEach((m, i) => {
      const f = FAC[F[i]], q = E.out5(clamp(t * 2.6 - i * .42)), d = i % 2 ? 1 : -1, off = (1 - q) * d + out * -d, im = Img[`assets/port_${m.name}.webp`].i, [ex, ey] = FP.FXEYE[m.name]; let P, cx, cy, w;
      if (tall) { const h = H / n, y0 = i * h, k = W * sk; P = [[0, y0 + (i ? k : 0)], [W, y0 - (i ? k : 0)], [W, y0 + h - (i < n - 1 ? k : 0)], [0, y0 + h + (i < n - 1 ? k : 0)]].map(([x, y]) => [x + off * W, y]); cx = W * .6 + off * W; cy = y0 + h * .5; w = Math.max(W * .8, h * 1.5); }
      else { const h = W / n, x0 = i * h, k = H * sk; P = [[x0 + (i ? k : 0), 0], [x0 + h + (i < n - 1 ? k : 0), 0], [x0 + h - (i < n - 1 ? k : 0), H], [x0 - (i ? k : 0), H]].map(([x, y]) => [x, y + off * H]); cx = x0 + h * .5; cy = H * .42 + off * H; w = Math.max(h * 1.5, H * .82); }
      c.save(); c.beginPath(); P.forEach((a, j) => j ? c.lineTo(...a) : c.moveTo(...a)); c.closePath(); c.save(); c.clip(); const g = c.createLinearGradient(P[0][0], P[0][1], P[2][0], P[2][1]); g.addColorStop(0, f.col); g.addColorStop(1, f.deep); c.fillStyle = g; c.fillRect(0, 0, W, H); speed(c, W, H, t + i, f.hi, 12, d);
      D.img(c, icon(SIGN[F[i]], f.hi, f.col), cx + w * .22, cy + w * .2, w * .7, w * .7, -.2, .28); const h2 = w * im.height / im.width; D.img(c, im, cx + w * (.5 - ex) + d * t * 9, cy + h2 * (.5 - ey), w, h2); c.restore(); c.strokeStyle = '#ffffff'; c.lineWidth = 9; c.lineJoin = 'round'; c.stroke(); c.strokeStyle = f.hi; c.lineWidth = 4; c.stroke(); c.restore();
    });
  });
  S.team.forEach((m, i) => S.at(.1 + i * .16, () => { S.snd('cut', .8, 1 + i * .12); S.shake(8, .15); }));
};
const strike = (S, d, i, F, n) => { // คนที่ i พุ่งฟันผ่านพร้อมสัญลักษณ์คณะ
  const { mid, foes, u } = S, m = S.team[i], f = FAC[F[i]], a = [-.55, .5, -.15, .85][i], x = mid.x, y = mid.cy;
  S.at(d, () => { S.dash(m, x + (i % 2 ? -1 : 1) * 210 * u, S.fl + 20 + i * 14 * u, .13); S.at(.12, () => { S.stop(.045); S.snd('slash', 1.1, 1 + i * .1); S.flash(f.hi, .22, .15); foes.forEach(o => S.hit(o, n, { col: f.hi, kb: 30, shake: 12, vol: .5 })); S.slash(x, y, 1050, a, { col: f.col, w: 46, dur: .5 }); S.ico(SIGN[F[i]], .5, p => ({ x, y: y - 20, s: 220 + 190 * E.out3(p), a: 1 - p, r: a * .4, g: .8 }), '#ffffff', f.col); S.ring(x, y, 300, { col: f.col }); S.burst(x, y, 16, { tex: ['star_07', 'trace_06'], col: [f.col, f.hi, '#fff'], sp: [240, 1000], s: [40, 110] }); }); S.at(.34, () => S.back0(m, .2)); });
};
const finale = (S, d, F, n, big) => { // ทุกคนยิงพลังรวมเป็นลูกเดียวเหนือศัตรู แล้วทิ้งลงมา
  const { team, foes, mid, u, W, H, fl } = S, x = mid.x, y0 = H * (H > W ? .16 : .2), T = big ? .95 : .6; let R = 0, y = y0;
  S.at(d, () => { S.dark(.9, '#0a0418', .2); S.snd('charge', 1.3); S.home(.3); S.tw(T, p => R = (big ? 120 : 85) * u * p, 'out'); team.forEach((m, i) => { const f = FAC[F[i]]; m.aura = f.col; S.pose(m, 'charge'); S.tw(.2, p => m.aa = p); S.glow(T, (c, p, t) => { const q = E.out3(clamp(t * 4)); D.beam(c, m.cx, m.cy - m.h * .1, lerp(m.cx, x, q), lerp(m.cy, y0, q), (20 + 7 * Math.sin(t * 40 + i)) * u, f.col, 1); D.glow(c, m.cx, m.cy, 60 * u, f.col, .8); }); });
    S.glow(T + .3, (c, p, t) => { D.glow(c, x, y, R * 1.5, '#ffffff', 1); team.forEach((m, i) => { const f = FAC[F[i]]; D.ring(c, x, y, R * (1.15 + i * .2), 8 * u, f.col, .9, .5 + .5 * Math.abs(Math.sin(t * 5 + i * 1.3))); D.tex(c, 'twirl_0' + (1 + i % 3), x, y, R * (3.4 + i * .3), null, t * (i % 2 ? 7 : -6), f.col, .8); }); }); S.emit(T, 90, () => { const a = rnd(TAU), r = rnd(180, 380) * u; S.p({ x: x + Math.cos(a) * r, y: y0 + Math.sin(a) * r, vx: -Math.cos(a) * r / .4, vy: -Math.sin(a) * r / .4, tex: 'trace_06', asp: .16, rot: a + PI / 2, col: FAC[pick(F)].hi, s0: 90 * u, s1: 10, life: .4 }); }); S.shake(7, T); });
  S.at(d + T, () => { team.forEach(m => S.pose(m, 'cast', 1.3)); S.snd('whoosh', 1.4); S.tw(.24, p => y = lerp(y0, mid.cy, p), 'in3'); });
  S.at(d + T + .24, () => { S.inv = 1; S.at(.05, () => S.inv = 0); S.stop(.18); S.dark(.45, '#2a1440', .1); S.snd('boom', 1.6); S.snd('thunder', 1.1); S.flash('#ffffff', .95, .7); S.shake(big ? 58 : 40, 1.2); const cs = F.map(f => FAC[f].col); S.boom(x, mid.cy, big ? 2.3 : 1.6, ['#ffffff', cs[0], cs[1]]); rays(S, x, mid.cy, '#ffffff', 1.3, 26, 1600); cs.forEach((c1, i) => { for (let k = 0; k < 2; k++) S.ring(x, mid.cy, 260 + i * 150 + k * 90, { col: c1, d: i * .07 + k * .12, w: 22, dur: .7 }); S.glow(.9, (c, p) => D.pillar(c, x + (i - (cs.length - 1) / 2) * 120 * u, fl, 150 * u * (1 - p * .6), H * 1.3, c1, (1 - p) * .9)); }); cracks(S, x, fl - 8, 540 * u, cs[0], 1.8, 14); hits(S, foes, n, { big: 1, col: '#ffffff', kb: 110, shake: 0 }); team.forEach(m => S.tw(.6, p => m.aa = 1 - p)); });
  return d + T + .24;
};
const title = (S, d, dur, a, b, size) => S.at(d, () => { const { W, H } = S, tall = H > W, y = H * .5; S.snd('boom', .9); S.snd('up'); S.flash('#ffffff', .6, .25); S.shake(20, .4);
  S.top(dur, (c, p, t) => { const q = E.out5(clamp(t * 5)) * (1 - E.in3(clamp((p - .86) * 7))), h = H * (tall ? .17 : .3); c.save(); c.translate(W / 2, y); c.rotate(-.045); c.globalAlpha = .9; c.fillStyle = '#0a0418'; c.fillRect(-W * q, -h / 2, W * 2 * q, h); const g = c.createLinearGradient(-W / 2, 0, W / 2, 0); S.fs.forEach((f, i, A) => g.addColorStop(i / Math.max(1, A.length - 1), FAC[f].col)); c.fillStyle = g; c.globalAlpha = 1; c.fillRect(-W * q, -h / 2 - 8, W * 2 * q, 8); c.fillRect(-W * q, h / 2, W * 2 * q, 8); c.restore(); });
  const fit = s => { const w = FP.FXU.text(s, size, '#ffffff', '#ffc83d').width * S.u; return Math.min(1, W * .95 / w); }, k = fit(a); S.word(a, dur, (p, t) => ({ x: W / 2, y: b ? y - H * (tall ? .03 : .045) : y, s: k * (t < .3 ? 2.4 - 1.4 * E.out5(clamp(t * 4)) : 1 + (t - .3) * .03), r: -.045, a: clamp(t * 9) * clamp((1 - p) * 9) }), size, '#ffffff', '#ffc83d', 0, 'top'); if (b) S.word(b, dur - .14, (p, t) => ({ x: W / 2, y: y + H * (tall ? .045 : .095), s: 1.5 - .5 * E.out5(clamp(t * 5)), r: -.045, a: clamp(t * 7) * clamp((1 - p) * 9) }), 86, '#ffe9a0', '#ff6a3d', .14, 'top'); });

add('tag', { bg: 'bg_hallbig', foes: 3, own: 1, ports: 1, chant: '', idea: 'สองคนแบ่งจอเข้ามาคนละฝั่ง ฟันไขว้เป็นกากบาท แล้วรวมพลังเป็นลูกเดียว', dur: 5.4, cut: 1.5, peak: 4.15, dark: .75, dcol: '#120a28', run(S) {
  const F = S.fs = facOf(S), d = S.short ? -1.5 : 0; if (!S.short) { panels(S, 1.75, F); title(S, .72, 1.02, 'แท็กทีม!', null, 190); }
  strike(S, 1.75 + d, 0, F, 62); strike(S, 2.12 + d, 1, F, 64); S.at(2.62 + d, () => S.word(S.short ? 'แท็กทีม!' : 'พร้อมนะ!', .7, p => ({ x: S.W / 2, y: S.H * .5, s: 1.5 - .5 * E.out5(clamp(p * 5)), a: clamp((1 - p) * 4) }), 110, '#ffffff', FAC[F[0]].col, 0, 'top')); finale(S, 2.85 + d, F, 118);
} });
for (const n of [3, 4]) add('av' + n, { bg: 'bg_hallbig', foes: 3, own: 1, ports: 1, chant: '', idea: 'ทั้งทีมแบ่งจอเข้ามาทีละคน ชื่อท่ากระแทกกลางจอ ทุกคนฟันคนละจังหวะ แล้วรวมพลังทุกคณะเป็นลูกเดียว', dur: 6.35 + n * .3, cut: 2, peak: 4.75 + n * .3, dark: .8, dcol: '#0a0418', run(S) {
  const F = S.fs = facOf(S), d = S.short ? -2 : 0; if (!S.short) { panels(S, 2.3, F); title(S, .5 + n * .16, 1.8 - n * .16, 'AVENGERS', 'รวมพลัง!', 230); }
  for (let i = 0; i < n; i++) strike(S, 2.3 + i * .3 + d, i, F, 46 + i); if (S.short) S.word('AVENGERS รวมพลัง!', .9, (p, t) => ({ x: S.W / 2, y: S.H * .16, s: Math.min(1, S.W / 1180) * (1.4 - .4 * E.out5(clamp(t * 5))) / S.u, a: clamp((1 - p) * 4) }), 110, '#ffffff', '#ffc83d', .2, 'top'); finale(S, 2.75 + n * .3 + d, F, 150, 1);
} });
}
