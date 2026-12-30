/* av5 ท่ารวมทีม 5 คน "ทุกคนในรายชื่อ": ใบรายชื่อยักษ์คลี่ลงมาจากฟ้า ขานทีละคน ทุกคนตอบ "มา!" แล้วเหวี่ยงกริ่งของตัวเอง
   แสงห้าสายต่อกันเป็นดาวห้าแฉก กริ่งใบที่หกหล่นลงกลางดาว เข็มเดินถึง 15:30 แล้วเช้าก็มาถึง */
'use strict';
{
const D = FP.FXD, E = FP.FXE, { clamp, lerp, rnd, pick, TAU, FAC, Img } = FP.FXU, { add, cracks, rays } = FP.FXH, { shot, add2, grad, jolt, man, face, slam, starry, party } = FP.FXT, GD = '#ffcf6a', PI = Math.PI;
const COL = { hero: '#ffb24d', rice: '#ff6f7d', mai: '#36c9a8', khun: '#5b93ff', bua: '#b98cff' };
add('av5', { bg: 'bg_hallbig', foes: 3, own: 1, ports: 1, chant: '', idea: 'ใบรายชื่อยักษ์คลี่ลงจากฟ้า ขานชื่อครบห้าคน ทุกคนเหวี่ยงกริ่งของตัวเอง ต่อเป็นดาวห้าแฉก แล้วกริ่งใบที่หกหล่นลงมาพาเช้ามาถึง', dur: 13.2, cut: 5.2, peak: 10.7, dark: .8, dcol: '#0c0620', run(S) {
  S.tw(.12, p => S.box = 1 - p); const { W, H, u, team, foes, mid, fl } = S, tall = H > W, n = team.length, F = team.map((m, i) => S.facs?.[i] || FP.FXSHOW?.fac[m.name] || 'pe'), C = team.map(m => COL[m.name] || GD), nm = m => FP.CHARS?.[m.name]?.name || { hero: 'ต้นหน', rice: 'ข้าวหอม', mai: 'ไม้เอก', khun: 'ขุนพล', bua: 'ใบบัว' }[m.name], d = S.short ? 0 : 5.2, x = mid.x;
  if (!S.short) {
    /* 0–3.4 ขานชื่อ: ใบรายชื่อคลี่ลง ช่องหน้าของแต่ละคนกระแทกเข้าที่พร้อมตราคณะ */
    shot(S, 0, 3.4, (c, p, t) => {
      grad(c, S, [[0, '#080318'], [.6, '#2a1658'], [1, '#6a3a7a']]); starry(c, S, t); jolt(c, t, .3, 16); for (let i = 0; i < n; i++) jolt(c, t, .62 + i * .46, 14);
      const q = E.out5(clamp(t * 2)), pw = W * (tall ? .92 : .8), x0 = (W - pw) / 2, ph = H * .94 * q; c.save(); c.shadowColor = GD; c.shadowBlur = 50; c.fillStyle = '#fff1d2'; c.fillRect(x0, H * .02, pw, ph); c.restore(); for (const y of [H * .02, H * .02 + ph]) { c.fillStyle = '#8a4a2a'; c.fillRect(x0 - 20, y - 12, pw + 40, 24); }
      c.save(); c.beginPath(); c.rect(x0, H * .02, pw, ph); c.clip(); const rh = H * .9 / n;
      for (let i = 0; i < n; i++) {
        const y = H * .045 + i * rh, on = t - .62 - i * .46, z = E.out5(clamp(on * 5)); c.fillStyle = i % 2 ? '#f6e0b4' : '#fff6e2'; c.fillRect(x0, y, pw, rh); if (on <= 0) continue;
        const fw = pw * z; c.save(); c.beginPath(); c.moveTo(x0, y + 4); c.lineTo(x0 + fw, y + 4); c.lineTo(x0 + fw - rh * .4, y + rh - 4); c.lineTo(x0, y + rh - 4); c.clip(); const g = c.createLinearGradient(x0, 0, x0 + pw, 0); g.addColorStop(0, '#1c0f38'); g.addColorStop(.55, C[i]); g.addColorStop(1, '#ffffff'); c.fillStyle = g; c.fillRect(x0, y, pw, rh); face(c, S, team[i].name, x0 + pw * (tall ? .24 : .2) - t * 8, y + rh * .55, Math.max(rh * 2.1, pw * .3)); c.restore();
        add2(c, () => D.sigil(c, F[i], x0 + pw * .9, y + rh / 2, rh * .42, t * 1.4, 1, .55, C[i])); D.text(c, nm(team[i]), x0 + pw * (tall ? .56 : .5), y + rh * .5, tall ? 62 : 68, '#ffffff', '#1c0f38', z, 0, S.u); if (on > .1) D.text(c, 'มา!', x0 + pw * (tall ? .83 : .74), y + rh * .5, 84, '#ffffff', C[i], 1, -.14, S.u * (1 + 1.4 * (1 - E.out5(clamp((on - .1) * 6)))));
      } c.restore();
    });
    S.at(0, () => S.snd('whoosh', 1.2)); team.forEach((_, i) => S.at(.62 + i * .46, () => { S.snd('drum', 1.2, .8 + i * .1); S.snd('cut', .7, .9 + i * .08); }));
    /* 3.4–5.2 ห้าคนกระโดดลงมายืนหน้าดวงอาทิตย์ขึ้น */
    shot(S, 3.4, 1.8, (c, p, t) => {
      const im = Img['assets/av5_cut.webp']?.i;
      if (im && n > 4) { /* ภาพทั้งห้าคน: จอแนวตั้งแพนจากซ้ายไปขวา */
        const z = lerp(1.14, 1.02, E.out5(clamp(p * 1.5))), k = Math.max(W / im.width, H / im.height) * z, w = im.width * k, h = im.height * k, fx = tall ? lerp(.17, .82, E.inout ? E.inout(p) : p * p * (3 - 2 * p)) : .5; jolt(c, t, 0, 26);
        D.img(c, im, clamp(W / 2 + (.5 - fx) * w, W - w / 2, w / 2), H / 2, w, h); add2(c, () => D.glow(c, clamp(W / 2 + (.5 - fx) * w, W - w / 2, w / 2) - w * .455, H / 2 - h * .195, H * .4, '#ffe2a0', .5 + .2 * Math.sin(t * 5)));
        if (t > .55) { slam(c, S, 'AVENGERS', H * (tall ? .76 : .72), 170, t - .55, '#ffffff', '#ff5f7a'); slam(c, S, 'ทุกคนในรายชื่อ', H * (tall ? .85 : .88), 92, t - .8, '#fff4c8', GD, .84); } const o = 1 - clamp(t * 4); if (o > 0) { c.globalAlpha = o; c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; } return;
      }
      grad(c, S, [[0, '#1d1450'], [.5, '#c04a78'], [1, '#ffc46a']]); jolt(c, t, .42, 28); const sy = H * lerp(.95, .6, E.out3(p)); add2(c, () => { D.glow(c, W / 2, sy, H * .5, '#ffe2a0', 1); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + t * .2; D.poly(c, [[W / 2, sy], [W / 2 + Math.cos(a) * W * 1.3, sy + Math.sin(a) * W * 1.3], [W / 2 + Math.cos(a + .07) * W * 1.3, sy + Math.sin(a + .07) * W * 1.3]], '#ffd98a', .22); } });
      c.fillStyle = '#160a26'; for (let i = 0; i < 6; i++) { const bw = W / 7, X = W * (i + .5) / 6 - bw / 2, bh = H * (.2 + (i * 37 % 5) * .035); c.fillRect(X, H * .82 - bh, bw, bh + H * .2); } c.fillRect(0, H * .8, W, H * .2);
      const h = H * (tall ? .32 : .58); [3, 1, 0, 2, 4].forEach((k, s) => { if (k >= n) return; const q = E.out5(clamp(t * 2.6 - Math.abs(s - 2) * .16)), X = W * (tall ? .13 + s * .185 : .16 + s * .17); man(c, team[k].name, k ? 'charge' : 'cast', X, H * .97 - (1 - q) * H * .8 + Math.abs(s - 2) * 10, h * (k ? .92 : 1.08), { aura: C[k] }); });
      if (t > .55) { slam(c, S, 'AVENGERS', H * (tall ? .16 : .19), 170, t - .55, '#ffffff', '#ff5f7a'); slam(c, S, 'ทุกคนในรายชื่อ', H * (tall ? .25 : .36), 92, t - .8, '#fff4c8', GD, .84); }
    }); S.at(3.45, () => S.snd('whoosh', 1.4)); S.at(3.82, () => { S.snd('stomp', 1.4); S.snd('up'); S.flash('#fff0c0', .6, .3); });
  } else S.word('ทุกคนในรายชื่อ!', .9, p => ({ x: W / 2, y: H * .18, s: 1.5 - .5 * E.out5(clamp(p * 5)), a: clamp((1 - p) * 4) }), 96, '#ffffff', GD, 0, 'top');
  /* สนาม: กริ่งห้าใบ หนึ่งคนต่อหนึ่งใบ วางเป็นมุมของดาว */
  const R = (tall ? 250 : 270) * u, P = team.map((_, i) => { const a = -PI / 2 + i * TAU / n; return [x + Math.cos(a) * R, mid.cy - 20 * u + Math.sin(a) * R * .86]; });
  S.at(d, () => { S.dark(5.4, '#0c0620', .2); S.to(x, mid.cy - 20 * u, tall ? 1 : 1.12, .5); });
  team.forEach((m, i) => S.at(d + .15 + i * .52, () => {
    const [bx, by] = P[i]; S.pose(m, 'strike', .6); m.aura = C[i]; S.tw(.9, p => m.aa = 1 - p); S.solid(.24, (c, p) => { D.glow(c, lerp(m.cx, bx, E.in(p)), lerp(m.cy, by, p), 60 * u, C[i], 1); D.pic(c, 'fx_bell', lerp(m.cx, bx, E.in(p)), lerp(m.cy, by, p) - Math.sin(p * PI) * 120 * u, 130 * u, p * 9); });
    S.at(.24, () => { S.snd('bell', 1.1, .75 + i * .13); S.snd('hit'); S.ring(bx, by, 300, { col: C[i] }); S.burst(bx, by, 22, { tex: ['star_01', 'star_04'], col: [C[i], '#ffffff'], sp: [150, 800], s: [20, 70], life: [.4, .9] }); foes.forEach(f => S.hit(f, 46 + i * 3, { col: C[i], shake: 14 }));
      S.solid(5 - i * .52, (c, p, t) => { if (S.t > d + 5.45) return; const w = Math.sin(t * 13) * .5 * Math.exp(-t * 1.1); D.pic(c, 'fx_bell', bx, by, 150 * u, w); }); S.backG(4.9 - i * .52, (c, p, t) => { D.sigil(c, F[i], bx, by, 120 * u * E.back(clamp(t * 4)), t * 2, 1, .8 * clamp((1 - p) * 5), C[i]); }); });
  }));
  const e = d + .15 + n * .52 + .1;
  /* ดาวห้าแฉกต่อเส้น */
  S.at(e, () => { S.snd('charge', 1.3, 1.2); S.glow(2.3, (c, p, t) => { const k = clamp(t * 1.5) * n, a = clamp((1 - p) * 6); for (let i = 0; i < n; i++) { const q = clamp(k - i); if (!q) break; const A = P[i * 2 % n], B = P[(i + 1) * 2 % n]; D.line(c, [A, [lerp(A[0], B[0], q), lerp(A[1], B[1], q)]], 26 * u, C[i], a * .5); D.line(c, [A, [lerp(A[0], B[0], q), lerp(A[1], B[1], q)]], 8 * u, '#ffffff', a); } D.ring(c, x, mid.cy - 20 * u, R * 1.08, 10 * u, GD, a * clamp(t * 2)); D.glow(c, x, mid.cy, (60 + 160 * p) * u, '#fff2c0', a); }); });
  /* กริ่งใบที่หก */
  S.at(e + .95, () => { S.pose(S.me, 'cast', 1.6); S.snd('whoosh', 1.6); S.solid(.55, (c, p) => { const y = lerp(-420 * u, mid.cy - 30 * u, E.in3(p)); add2(c, () => D.glow(c, x, y, 320 * u, GD, .9)); D.pic(c, 'fx_bell', x, y, 560 * u, Math.sin(p * 6) * .06); }); });
  S.at(e + 1.5, () => {
    S.stop(.18); S.snd('bell', 1.7, .5); S.snd('boom', 1.6); S.snd('chime', 1.2); S.flash('#fff6d8', 1, .8); S.shake(48, 1.2); S.boom(x, mid.cy, 2.3, ['#ffffff', '#ffe9a8', GD]); rays(S, x, mid.cy, '#ffe2a0', 2, 28, W * 1.2); cracks(S, x, fl, 700 * u, GD, 2, 18);
    S.solid(1.3, (c, p, t) => D.pic(c, 'fx_bell', x, mid.cy - 30 * u, 560 * u, Math.sin(t * 12) * .28 * Math.exp(-t * 1.4), clamp((1 - p) * 3))); for (let i = 0; i < 7; i++) S.ring(x, mid.cy, 260 + i * 190, { col: C[i % n], d: i * .08, dur: .9 }); foes.forEach(f => S.hit(f, 210, { big: 1, col: GD, kb: 90 })); party(S, x, mid.cy, C, 80);
    S.backG(2.2, (c, p) => { const a = E.bell(p); D.pillar(c, x, fl, 760 * u, H * 1.5, '#ffe2a0', a); D.glow(c, W / 2, H * .3, W * .5, '#ffc46a', a * .7); }); S.at(.25, () => S.word('15:30', 1.4, p => ({ x: W / 2, y: H * (tall ? .2 : .17), s: 1.8 - .8 * E.out5(clamp(p * 5)), a: clamp((1 - p) * 4) }), 170, '#ffffff', GD, 0, 'top')); S.teamTag('พร้อมหน้ากันทุกคน', 1, .5);
  }); S.at(e + 2.6, () => S.home(.4));
} });
}
