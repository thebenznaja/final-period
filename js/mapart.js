/* ภาพแผนที่: อบฉากนิ่งของแต่ละห้อง (พื้น ผนัง ประตู แสง เงา) เป็นภาพเดียว แล้วให้ world.js วาดของตั้งพื้นกับตัวละครทับตามลำดับหน้าหลัง
   หน่วยทุกค่าเป็น "ช่อง" · ไม่ใช้ ctx.filter เพราะ Safari ไม่รองรับ จึงเบลอด้วยการวาดเล็กแล้วขยาย */
const R0 = (c, x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
FP.MapArt = {
  UP: 1.55, // ผนังด้านหลังสูงเลยแถวบนสุดขึ้นไปเท่านี้
  LOOK: {
    room: { w: ['#8a6078', '#d99a80', '#c98672'], p: ['#9a5f58', '#6b3b4c'], g: ['rgba(255,190,120,.26)', 'rgba(90,40,120,.36)'], sun: 1 },
    hall: { w: ['#77648c', '#d3a59c', '#bd8d92'], p: ['#7f6488', '#54406a'], g: ['rgba(255,186,130,.24)', 'rgba(70,44,130,.36)'], sun: 1 },
    fest: { w: ['#140c34', '#3a2468', '#6b3a78'], p: ['#5c3158', '#2c1a40'], g: ['rgba(120,70,150,.3)', 'rgba(30,14,80,.62)'], sun: 0 },
    roof: { w: ['#140c34', '#4a2f78', '#a85a82'], p: ['#5a4a78', '#2c1f48'], g: ['rgba(150,110,190,.22)', 'rgba(30,14,80,.5)'], sun: 0 },
    page: { w: ['#e9cf9f', '#f6e6c4', '#d9b98a'], p: ['#b98c62', '#8a5f4a'], g: ['rgba(255,240,200,.12)', 'rgba(120,70,90,.42)'], sun: 0 },
    big: { w: ['#4a2440', '#7c3b4c', '#6b3044'], p: ['#6d3340', '#43203a'], g: ['rgba(255,170,110,.14)', 'rgba(50,18,90,.5)'], sun: 0 },
  },
  TINT: { lab: ['#5f7f8c', '#a9cfc4', '#8fb8b0', '#5f8f90', '#38606e'], nurse: ['#6d8a9c', '#cfe3d8', '#b4d2c8', '#79aaa4', '#467a80'], library: ['#6d4a58', '#b98464', '#a06f54', '#7c4a3c', '#50302f'], lhall: ['#2f4a58', '#5f8a86', '#4a706e', '#5a4058', '#38283f'], lstack: ['#2b3f52', '#557c7e', '#436466', '#54394e', '#33243a'], lcard: ['#33304f', '#6d5b74', '#574660', '#6a4238', '#3f2630'], staff: ['#7c6a80', '#e0bc94', '#cda37e', '#92684c', '#5f4038'], coop: ['#7a6a88', '#f0c48c', '#dba870', '#4f8f88', '#2f6670'], store3: ['#5f5470', '#a58a8c', '#907679', '#6c5564', '#453650'] },
  cv(w, h, s) { const v = document.createElement('canvas'); v.width = Math.max(1, Math.round(w * s)); v.height = Math.max(1, Math.round(h * s)); const c = v.getContext('2d'); c.scale(s, s); return [v, c]; },
  text(c, s, x, y, h, col, al = 'center') { c.save(); c.translate(x, y); c.scale(h / 100, h / 100); c.font = '700 100px Kanit,Sarabun,"Noto Sans Thai",sans-serif'; c.textAlign = al; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); },

  /* ---------- ของที่วาดเอง เส้นขอบเข้ม แสงเข้าซ้ายบน ให้เข้าชุดกับภาพเดิม ---------- */
  sprite(kind) {
    const M = this.made ||= {}; if (M[kind]) return M[kind];
    const k = kind, w = { box: 1.1, keybox: 1.1, closet: 1.05, cage: 1.35, books: 1.05, ribbon: .8, eraser: .7 }[k], h = { box: 1.15, keybox: 1.6, closet: 1.6, cage: 1.6, books: 1.3, ribbon: .7, eraser: .5 }[k], [v, c] = this.cv(w, h, 150), O = '#43203a';
    const g = (a, b, y0, y1) => { const q = c.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
    const R = (x, y, W, H, f, r = .03, l = .028) => { c.beginPath(); c.roundRect(x, y, W, H, r); c.fillStyle = f; c.fill(); if (l) { c.lineWidth = l; c.strokeStyle = O; c.stroke(); } };
    if (k === 'box') for (const [x, y, W, H] of [[.04, .62, .56, .5], [.52, .66, .54, .46], [.24, .2, .56, .46]]) { R(x, y, W, H, g('#e6ab6e', '#a8683f', y, y + H), .02); c.fillStyle = 'rgba(255,236,200,.65)'; c.fillRect(x + W * .42, y + .015, W * .16, H - .03); R(x, y, W, .1, 'rgba(255,220,160,.5)', .02, .018); }
    if (k === 'keybox') {
      R(.08, .12, .94, 1.42, g('#b9744a', '#6e3a38', .1, 1.5), .05); R(.03, .05, 1.04, .15, g('#f0b067', '#b9744a', .05, .2), .04); R(.17, .28, .76, .66, '#3f2236', .03, .022); R(.17, 1.04, .76, .4, '#93553c', .03, .022); R(.48, 1.2, .14, .06, '#ffd27a', .02, .016);
      for (let i = 0; i < 8; i++) { const x = .29 + (i % 4) * .175, y = .38 + (i >> 2) * .3, q = ['#ffd27a', '#7fd6d0', '#ff9f9f', '#ffd27a'][(i * 3) % 4]; c.strokeStyle = q; c.lineWidth = .03; c.beginPath(); c.arc(x, y, .045, 0, 7); c.moveTo(x, y + .045); c.lineTo(x, y + .19); c.moveTo(x, y + .17); c.lineTo(x + .05, y + .17); c.stroke(); } c.fillStyle = 'rgba(200,235,255,.16)'; c.beginPath(); c.moveTo(.2, .9); c.lineTo(.55, .3); c.lineTo(.75, .3); c.lineTo(.4, .9); c.fill();
    }
    if (k === 'books') ['#b8434f', '#2f7a78', '#e0a63c', '#6a4a8c', '#3f69a8'].forEach((q, i) => { const y = 1.02 - i * .21, x = .06 + (i % 2) * .08; R(x, y, .84, .2, q, .03); R(x + .76, y + .035, .12, .13, '#fff3d8', .01, .014); R(x + .1, y + .07, .22, .05, 'rgba(255,240,200,.6)', .01, 0); });
    if (k === 'ribbon') { c.fillStyle = '#ff8a3c'; c.strokeStyle = O; c.lineWidth = .028; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(.4, .3); c.bezierCurveTo(.4 + d * .15, .02, .4 + d * .42, .08, .4 + d * .32, .34); c.quadraticCurveTo(.4 + d * .2, .42, .4, .32); c.fill(); c.stroke(); c.beginPath(); c.moveTo(.4, .33); c.lineTo(.4 + d * .24, .64); c.lineTo(.4 + d * .1, .62); c.closePath(); c.fill(); c.stroke(); } R(.33, .24, .14, .14, '#ffb067', .04); }
    if (k === 'eraser') { R(.08, .14, .52, .28, g('#fff', '#d8d2e4', .14, .42), .06); R(.28, .14, .32, .28, '#4d7fc4', .03); R(.36, .14, .06, .28, '#fff', 0, 0); }
    if (k === 'closet') { R(.06, .1, .93, 1.44, g('#d29a62', '#8a4f38', .1, 1.5), .04); R(.02, .04, 1.01, .13, g('#f6c078', '#b9744a', .04, .17), .03); for (const x of [.13, .55]) { R(x, .25, .37, 1.2, g('#c0814f', '#7c4434', .25, 1.45), .02, .02); for (let i = 0; i < 5; i++) R(x + .06, .34 + i * .09, .25, .035, 'rgba(60,24,40,.55)', .01, 0); } for (const x of [.45, .57]) R(x, .86, .035, .14, '#ffd27a', .015, .012); }
    if (k === 'cage') { R(.08, 1.36, 1.19, .18, g('#8b93b4', '#4a4a72', 1.36, 1.54), .04); R(.12, .2, 1.11, 1.18, 'rgba(60,40,90,.42)', .06); c.save(); c.beginPath(); c.rect(.13, .21, 1.09, 1.16); c.clip(); c.strokeStyle = '#c9d0e8'; c.lineWidth = .02; for (let i = -9; i < 12; i++) { c.beginPath(); c.moveTo(i * .15, .2); c.lineTo(i * .15 + 1.2, 1.4); c.moveTo(i * .15 + 1.2, .2); c.lineTo(i * .15, 1.4); c.stroke(); } c.restore(); for (const x of [.1, .63, 1.17]) R(x, .16, .08, 1.24, g('#dfe4f5', '#7a80a6', .1, 1.4), .02, .02); R(.06, .1, 1.23, .12, g('#e8ecfa', '#8a90b4', .1, .22), .04); R(.76, .74, .2, .2, '#ffca6a', .03, .022); R(.84, .8, .04, .08, O, .01, 0); }
    return M[kind] = v;
  },

  /* ---------- ของตั้งพื้น: x = กึ่งกลาง, y = ฐาน ---------- */
  furniture(id, m) {
    const L = [], A = i => FP.Art.img(i), add = (i, x, y, w, h, o) => i && L.push({ i, x, y, w, h, ...o }), pre = { pre: 1 }; // pre = ตัดจากฉากหลังที่ลงแสงเย็นมาแล้ว
    m.rows.forEach((r, y) => {
      for (let x = 0; x < r.length; x++) {
        const ch = r[x]; let n = 1; if ('KLT'.includes(ch)) while (r[x + n] === ch) n++;
        if (ch === 'D') add(A('tile_desk'), x + .5, y + 1, 1, 1.45);
        if (ch === 'Q') add(A('tile_student'), x + .5, y + 1, .93, 1.55, { flip: (x + y) % 2 });
        if (ch === 'P' && m.theme === 'page') add(this.sprite('books'), x + .5, y + .98, 1.05, 1.3, { own: 1 }); else if (ch === 'P') add(A('prop_plant'), x + .5, y + .96, .86, 1.76, { pre: 1.6 });
        if (ch === 'K') {
          if (id === 'coop') { const L0 = x < 5; add(A(L0 ? 'prop_snack' : 'prop_rack'), x + n / 2, y + 1, n, L0 ? n * .476 : n * .66, pre); }
          else { const k = Math.max(1, Math.round(n / 1.5)), w = n / k; for (let i = 0; i < k; i++) add(A('tile_shelf'), x + w * (i + .5), y + 1, w, y === 1 ? 1.85 : 1.54); }
        }
        if (ch === 'L') { const k = Math.max(1, Math.round(n / .74)), w = n === 1 ? .74 : n / k; for (let i = 0; i < k; i++) add(A('tile_locker'), x + (n === 1 ? .5 : w * (i + .5)), y + 1, w, 1.85); }
        if (ch === 'T') {
          if (id === 'coop') { add(A('prop_counter'), x + 1.7, y + 1, 3.4, 1.84, pre); add(A('prop_case'), x + 4.72, y + 1, 2.5, 1.9, pre); }
          else if (id === 'store3') add(this.sprite('box'), x + .5, y + 1, 1.1, 1.15, { own: 1 });
          else if (id === 'nurse') add(A('prop_bed'), x + n / 2, y + 1.02, n * 1.02, 1.55, pre);
          else add(A(id === 'lab' ? 'tile_table' : id === 'staff' ? 'prop_staff' : 'prop_read'), x + n / 2, y + 1, 1.9, id === 'lab' ? 1.48 : 1.36);
        }
        x += n - 1;
      }
    });
    L.forEach(f => { f.i = this.grade(f.i, m.night ? 'night' : m.theme, f.y / m.rows.length, f.own, f.pre); });
    return L;
  },

  /* ปรับแสงสีของแต่ละชิ้นให้ตรงกับห้อง: แดดอุ่นเข้าซ้ายบน เงาม่วงขวาล่าง ยิ่งอยู่ลึกด้านล่างยิ่งมืดตามพื้น */
  AMB: { page: ['#fff0d0', '#d8b89a', '#a5829a'], night: ['#ffd9a8', '#9a78b8', '#5f4a92'], room: ['#ffe6cc', '#c79ab4', '#a87aa8'], hall: ['#f6dcd8', '#b69ac6', '#927cb4'], big: ['#ffd9b8', '#b07a90', '#7c5080'] },
  grade(i, theme, depth, own, pre) {
    const G = this.graded ||= new Map(), band = Math.round(FP.clamp(depth, 0, 1) * 4), key = theme + band; let M = G.get(i); if (!M) G.set(i, M = {}); if (M[key]) return M[key];
    const w = i.naturalWidth || i.width, h = i.naturalHeight || i.height, [v, c] = this.cv(w, h, 1), A = this.AMB[theme], d = band / 4, on = (op, f, a = 1) => { c.globalCompositeOperation = op; c.globalAlpha = a; c.fillStyle = f; c.fillRect(0, 0, w, h); };
    const g = (x0, y0, x1, y1, ...s) => { const q = c.createLinearGradient(x0, y0, x1, y1); s.forEach((k, n) => q.addColorStop(n / (s.length - 1), k)); return q; };
    c.drawImage(i, 0, 0); if (own) on('saturation', '#8a7a80', .42);
    if (pre) { on('color-dodge', '#4a3c34', pre > 1 ? .9 : .35); on('soft-light', g(0, 0, w, h * .4, '#ffd08a', 'rgba(200,130,120,.2)', '#4a2a7a'), .3 + d * .2); }
    else { on('multiply', g(0, 0, w * .5, h, A[0], A[1], A[2]), .36 + d * .32 + (own ? .2 : 0));
    on('soft-light', g(0, 0, w, h * .4, '#ffc67e', 'rgba(150,90,120,.2)', '#3a1a6a'), .42); }
    c.globalCompositeOperation = 'destination-in'; c.globalAlpha = 1; c.drawImage(i, 0, 0); return M[key] = v;
  },

  NEED: ['tile_floor_room', 'tile_floor_hall', 'tile_floor_big', 'tile_window', 'tile_board', 'tile_stage', 'tile_desk', 'tile_table', 'tile_shelf', 'tile_locker', 'tile_student', 'obj_door', 'obj_stairs', 'prop_plant', 'prop_snack', 'prop_rack', 'prop_counter', 'prop_case', 'prop_bed', 'prop_read', 'prop_staff'],
  /* คืนฉากที่อบแล้ว อบใหม่เมื่อเปลี่ยนห้อง เปลี่ยนขนาดจอ หรือภาพ/ฟอนต์เพิ่งโหลดเสร็จ */
  get(id, m, px) {
    const key = [id, Math.round(px), this.NEED.filter(i => FP.Art.img(i)).length, document.fonts?.status].join();
    if (this.key !== key) { this.key = key; this.now = this.bake(id, m, px); } return this.now;
  },
  bake(id, m, px) {
    const W = m.rows[0].length, H = m.rows.length, U = this.UP, A = i => FP.Art.img(i), at = (x, y) => m.rows[y]?.[x] ?? '#', wall = (x, y) => '#W'.includes(at(x, y)), LK = this.LOOK[m.theme], tn = this.TINT[id];
    const wc = tn ? tn.slice(0, 3) : LK.w, pc = tn ? tn.slice(3) : LK.p, S = Math.min(px, Math.sqrt(9e6 / (W * (H + U)))), [v, c] = this.cv(W, H + U, S); c.translate(0, U); c.imageSmoothingQuality = 'high';
    const lin = (x0, y0, x1, y1, ...s) => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach((k, i) => g.addColorStop(i / (s.length - 1), k)); return g; }, R = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
    const doors = [], ents = []; m.rows.forEach((r, y) => [...r].forEach((ch, x) => { const d = m.ents[ch]; if (d && (d.type === 'door' || y === 0)) (y === 0 ? doors : ents).push({ d, x, y }); }));
    const F = this.furniture(id, m);

    /* พื้น */
    const fl = A({ room: 'tile_floor_room', hall: 'tile_floor_hall', roof: 'tile_floor_hall', fest: 'tile_floor_hall', big: 'tile_floor_big' }[m.theme]);
    if (fl) for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += 3) c.drawImage(fl, x, y, 3.01, 3.01); else if (m.theme === 'page') { R(0, 0, W, H, '#f3e0b8'); for (let y = 1.6; y < H; y += .5) R(.2, y, W - .4, .02, 'rgba(110,130,170,.35)'); R(2.2, 1, .03, H, 'rgba(210,80,90,.4)'); for (let i = 0; i < W * 2; i++) { const a = Math.abs(Math.sin(i * 91.7)) * W, b = 1 + Math.abs(Math.cos(i * 53.3)) * H; c.fillStyle = 'rgba(70,50,90,.16)'; c.beginPath(); c.ellipse(a, b, .05 + i % 4 * .04, .03 + i % 3 * .03, i, 0, 7); c.fill(); } }
    else R(0, 0, W, H, '#a3868f');
    R(0, 1, W, H, lin(0, 1, 0, H, ...LK.g)); R(0, 1, W, 1.1, lin(0, 1, 0, 2.1, 'rgba(40,12,60,.5)', 'rgba(40,12,60,0)'));

    /* จัดที่บนผนัง: กระดาน ประตู แล้วหน้าต่างกับบอร์ดลงช่องที่เหลือ */
    const used = new Array(W).fill(false); used[0] = used[W - 1] = true; doors.forEach(d => { for (let k = -1; k < 2; k++) used[d.x + k] = true; });
    let b0 = -1, b1 = -1; [...m.rows[1]].forEach((ch, x) => { if (ch === 'B') { if (b0 < 0) b0 = x; b1 = x + 1; } if ('BKL'.includes(ch) || (m.ents[ch]?.type === 'shelf')) used[x] = true; });
    if (b0 > 0) for (let x = b0 - 1; x <= b1; x++) used[x] = true;
    const wins = [], notes = []; if (!['big', 'fest', 'page', 'roof'].includes(m.theme)) for (let x = 0; x < W;) { if (used[x]) { x++; continue; } let n = 0; while (x + n < W && !used[x + n]) n++; if (n >= 2) { const k = Math.max(1, Math.floor(n / (m.theme === 'hall' ? 2.9 : 2.6))); for (let i = 0; i < k; i++) (m.theme === 'hall' && i % 3 === 1 ? notes : wins).push(x + n * (i + .5) / k); } x += n; }

    /* แดดลงพื้น + เงาทอดของทุกชิ้น วาดเล็กแล้วขยาย ขอบจะนุ่มเอง */
    if (LK.sun && !m.night) {
      const [q, d] = this.cv(W, H, 26); d.fillStyle = '#ffd08a'; for (const x of wins) for (const [oy, s] of H > 8 ? [[1.5, 1.25], [4.4, 1.5]] : [[1.45, 1.2]]) for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) { const X = x - .7 + oy * .35 + k * .62 * s + r * .3 * s, Y = oy + r * .5 * s; d.globalAlpha = oy > 3 ? .5 : 1; d.beginPath(); d.moveTo(X, Y); d.lineTo(X + .54 * s, Y); d.lineTo(X + .8 * s, Y + .43 * s); d.lineTo(X + .26 * s, Y + .43 * s); d.fill(); }
      c.save(); c.globalCompositeOperation = 'soft-light'; c.drawImage(q, 0, 0, W, H); c.globalCompositeOperation = 'overlay'; c.globalAlpha = .4; c.drawImage(q, 0, 0, W, H); c.restore();
    }
    { const [q, d] = this.cv(W, H, 18); for (const f of F) { d.save(); d.translate(f.x - f.w / 2, f.y - .06); d.transform(1, 0, -.42, -.42, 0, 0); d.drawImage(f.i, 0, -f.h, f.w, f.h); d.restore(); d.beginPath(); d.ellipse(f.x + .06, f.y - .06, f.w * .5, .13, 0, 0, 7); d.fill(); }
      d.globalCompositeOperation = 'source-in'; d.fillStyle = '#2a0f48'; d.fillRect(0, 0, W, H); c.save(); c.globalAlpha = .44; c.drawImage(q, 0, 0, W, H); c.restore(); }

    /* ยกพื้นไม้หน้ากระดาน */
    if (b1 - b0 > 2) { R(b0 - .15, 1, b1 - b0 + .3, .86, lin(0, 1, 0, 1.86, '#a8623f', '#d08a52')); c.strokeStyle = 'rgba(80,30,30,.4)'; c.lineWidth = .025; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(b0 - .15, 1 + i * .21); c.lineTo(b1 + .15, 1 + i * .21); c.stroke(); } R(b0 - .15, 1.86, b1 - b0 + .3, .13, '#75402f'); R(b0 - .15, 1.84, b1 - b0 + .3, .03, '#f6c78c'); R(b0 - .15, 1.99, b1 - b0 + .3, .14, 'rgba(40,12,60,.35)'); }

    /* ผนังหลัง */
    R(0, -U, W, U + 1, lin(0, -U, 0, .5, ...wc)); R(0, .42, W, .58, lin(0, .42, 0, 1, ...pc)); for (let x = .5; x < W; x += .5) R(x, .46, .03, .5, 'rgba(50,16,50,.3)'); R(0, .37, W, .07, lin(0, .37, 0, .44, '#ffdcae', '#c98f66')); R(0, .92, W, .08, '#4a2540'); R(0, -U, W, .3, lin(0, -U, 0, -U + .3, 'rgba(30,10,50,.6)', 'rgba(30,10,50,0)'));
    if (m.theme === 'fest' || m.theme === 'roof') this.nightSky(c, W, U, m.theme === 'roof'); if (m.theme === 'page') this.inkHills(c, W, U);
    const O = '#5b3340';
    const win = x => { const w = 1.72, h = 1.42, X = x - w / 2, Y = -1.18, i = A('tile_window'); R(X - .09, Y - .09, w + .18, h + .18, O); R(X - .06, Y - .06, w + .12, h + .12, '#9a6048'); if (i) for (let k = 0; k < 2; k++) c.drawImage(i, X + k * w / 2, Y, w / 2, h); else R(X, Y, w, h, '#ffb27a'); R(X - .14, Y + h + .06, w + .28, .09, '#f0c08c'); R(X - .14, Y + h + .13, w + .28, .035, O); const g = c.createRadialGradient(x, Y + .7, 0, x, Y + .7, 1.7); g.addColorStop(0, 'rgba(255,190,120,.4)'); g.addColorStop(1, 'rgba(255,160,90,0)'); c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.fillRect(x - 1.7, -U, 3.4, U + .95); c.restore(); };
    wins.forEach(win);
    const note = (x, w = 1.7) => { const Y = -.95, h = 1.05; R(x - w / 2 - .07, Y - .07, w + .14, h + .14, O); R(x - w / 2 - .04, Y - .04, w + .08, h + .08, '#a5663f'); R(x - w / 2, Y, w, h, '#d9a066'); const C = ['#fff3df', '#ffd3d0', '#d5ecff', '#fff0a8', '#d8f3d2']; for (let i = 0; i < Math.round(w * 4); i++) { const X = x - w / 2 + .08 + (i % Math.ceil(w * 2)) * (w - .1) / Math.ceil(w * 2), y = Y + .08 + Math.floor(i / Math.ceil(w * 2)) * .48; c.save(); c.translate(X + .15, y + .18); c.rotate(((i * 7) % 5 - 2) * .04); R(-.15, -.17, .3, .36, 'rgba(60,20,40,.3)'); R(-.16, -.19, .3, .36, C[(i * 3) % 5]); R(-.11, -.1, .2, .03, '#a98aa0'); R(-.11, -.03, .17, .03, '#a98aa0'); R(-.11, .04, .2, .03, '#a98aa0'); c.fillStyle = ['#e0505a', '#4d8fd0'][i % 2]; c.beginPath(); c.arc(0, -.17, .035, 0, 7); c.fill(); c.restore(); } };
    notes.forEach(x => note(x)); if (b1 - b0 === 1) note(b0 + .5, 2.2);
    if (b1 - b0 > 2) {
      const x = b0 - .2, w = b1 - b0 + .4, i = A('tile_board'); R(x - .1, -1.22, w + .2, 1.5, O); R(x - .07, -1.19, w + .14, 1.44, '#a5663f'); if (i) c.drawImage(i, i.naturalWidth * .15, i.naturalHeight * .15, i.naturalWidth * .7, i.naturalHeight * .5, x, -1.1, w, 1.26); else R(x, -1.1, w, 1.26, '#24564e'); R(x - .1, .2, w + .2, .09, '#f0c08c');
      R(x + .3, .16, .16, .05, '#fff'); R(x + .55, .16, .12, .05, '#ff9fa6'); const T = { room45: ['คาบสุดท้าย', 'เวรวันนี้: ........', 'y = ax² + bx + c'], room43: ['การบ้านส่งพรุ่งนี้', 'ห้ามลืม!', 'บทที่ 7 หน้า 112'], lab: ['การทดลองที่ 4', 'pH < 7 = กรด', 'H₂O'] }[id] || ['', '', ''], ch = 'rgba(255,252,235,.85)';
      this.text(c, T[0], x + .35, -.72, .38, ch, 'left'); this.text(c, T[1], x + .35, -.22, .25, 'rgba(255,220,150,.8)', 'left'); this.text(c, T[2], x + w - .35, -.3, .3, 'rgba(200,240,255,.75)', 'right');
    }
    const clock = x => { c.fillStyle = O; c.beginPath(); c.arc(x, -1.2, .25, 0, 7); c.fill(); c.fillStyle = '#fff6e4'; c.beginPath(); c.arc(x, -1.2, .2, 0, 7); c.fill(); c.strokeStyle = '#3a1e3c'; c.lineWidth = .035; c.lineCap = 'round'; for (const [a, l] of [[(3 + 29 / 60) * Math.PI / 6, .1], [29 * Math.PI / 30, .155]]) { c.beginPath(); c.moveTo(x, -1.2); c.lineTo(x + Math.sin(a) * l, -1.2 - Math.cos(a) * l); c.stroke(); } }; // เวลาหยุดที่ 15:29
    for (const { d, x } of doors) { const i = A('obj_door'); R(x - .32, -.72, 1.64, 1.72, O); if (i) c.drawImage(i, x - .25, -.65, 1.5, 1.65); else R(x - .25, -.65, 1.5, 1.65, '#8a4b3f'); if (d.type === 'door') { const g = c.createRadialGradient(x + .5, 1, 0, x + .5, 1, 1.2); g.addColorStop(0, 'rgba(255,214,140,.42)'); g.addColorStop(1, 'rgba(255,190,110,0)'); c.fillStyle = g; c.fillRect(x - .7, 1, 2.4, 1); } }
    if (m.theme === 'hall') { const d = doors[1]; if (d) clock(d.x + 1.75); } else if (b1 - b0 > 2 && b0 > 2) clock(b0 - .72);

    /* เวทีหอประชุม: ม่านกำมะหยี่ พื้นเวที ขอบเวที */
    if (m.theme === 'big') {
      for (let x = 1; x < W - 1; x += .25) { const s = Math.min(x - 1, W - 1.25 - x) < 4 ? 1 : .55; R(x, -U, .26, U + 1.05, lin(x, 0, x + .25, 0, '#5a1230', s > .9 ? '#d23a4e' : '#8a2340', '#4a0e2c')); }
      for (let x = 1; x < W - 1; x += 1) { c.fillStyle = lin(0, -U, 0, -U + .75, '#8a1c3a', '#d8455a'); c.beginPath(); c.moveTo(x, -U); c.lineTo(x + 1, -U); c.lineTo(x + 1, -U + .45); c.quadraticCurveTo(x + .5, -U + 1.0, x, -U + .45); c.fill(); c.strokeStyle = '#ffd27a'; c.lineWidth = .06; c.beginPath(); c.moveTo(x + 1, -U + .45); c.quadraticCurveTo(x + .5, -U + 1.0, x, -U + .45); c.stroke(); }
      const s = A('tile_stage'); if (s) { c.save(); c.beginPath(); c.rect(1, 1, W - 2, 1.65); c.clip(); for (let x = 1; x < W - 1; x += 2) c.drawImage(s, x, 1, 2.01, 2); c.restore(); } R(1, 1, W - 2, .5, lin(0, 1, 0, 1.5, 'rgba(40,8,40,.6)', 'rgba(40,8,40,0)'));
      R(1, 2.62, W - 2, .38, lin(0, 2.62, 0, 3, '#8a4a34', '#4f2632')); R(1, 2.6, W - 2, .05, '#ffd9a0'); for (let x = 1.5; x < W - 1; x += .75) R(x, 2.68, .03, .3, 'rgba(40,12,30,.5)'); R(1, 3, W - 2, .4, lin(0, 3, 0, 3.4, 'rgba(40,12,60,.5)', 'rgba(40,12,60,0)'));
      const g = c.createRadialGradient(W / 2, 1.7, 0, W / 2, 1.7, 3.4); g.addColorStop(0, 'rgba(255,232,170,.5)'); g.addColorStop(1, 'rgba(255,200,120,0)'); c.save(); c.globalCompositeOperation = 'overlay'; c.fillStyle = g; c.fillRect(1, 1, W - 2, 1.6); c.restore();
    }

    /* สันกำแพงข้างกับด้านหน้า */
    const cap = (x, y, h = 1) => { R(x - .005, y, 1.01, h + .005, '#35234a'); };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (wall(x, y) && !(y === 0 && !wall(x, 1))) {
      const top = y === 0 ? -U : y; cap(x, top, y + 1 - top); if (at(x, y) === 'W') { R(x, y + .2, 1.005, .3, '#8a5f86'); R(x, y + .24, 1.005, .2, lin(0, y + .24, 0, y + .44, '#ffc99a', '#d88aa8')); R(x, y + .2, .05, .3, '#4d3560'); }
      if (y < H - 1 && !wall(x, y + 1)) { R(x, y + .35, 1.005, .65, lin(0, y + .35, 0, y + 1, wc[1], pc[1])); R(x, y + .33, 1.005, .05, '#ffdcae'); }
    }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (wall(x, y) && !(y === 0 && !wall(x, 1))) { const t = y === 0 ? -U : y, l = y + 1 - t; if (x < W - 1 && !(wall(x + 1, y)) || (y === 0 && x === 0)) { R(x + .93, t, .07, l, '#d9a27c'); R(x + 1, Math.max(t, 1), .22, y + 1 - Math.max(t, 1), lin(x + 1, 0, x + 1.22, 0, 'rgba(40,12,60,.35)', 'rgba(40,12,60,0)')); } if (x > 0 && !wall(x - 1, y) || (y === 0 && x > 0 && !wall(x - 1, 1))) R(x, t, .07, l, '#d9a27c'); if (y > 0 && !wall(x, y - 1)) R(x, y, 1.005, .08, '#e6b48c'); }
    R(0, -U, W, .1, '#d9a27c');

    /* ทางออกด้านข้างและด้านล่าง: พื้นต่อออกไป มีแสงและพรม */
    for (const { d, x, y } of ents) {
      const s = d.side, V = s === 'left' || s === 'right', stair = /บันได/.test(d.label || ''); if (fl) c.drawImage(fl, 0, 0, fl.naturalWidth / 3, fl.naturalHeight / 3, x, y, 1.005, 1.005);
      R(x, y, 1.005, 1.005, V ? lin(s === 'left' ? x + 1 : x, 0, s === 'left' ? x : x + 1, 0, 'rgba(255,200,120,.15)', 'rgba(255,226,160,.9)') : lin(0, y, 0, y + 1, 'rgba(255,200,120,.15)', 'rgba(255,226,160,.9)'));
      const i = stair && A('obj_stairs'); if (i) c.drawImage(i, x - .05, y - .1, 1.1, 1.1); else if (V) { R(x + .16, y + .12, .68, .76, '#8e3f55'); R(x + .22, y + .18, .56, .64, '#c96a6e'); } else { R(x + .1, y + .1, .8, .5, '#8e3f55'); R(x + .16, y + .16, .68, .38, '#c96a6e'); }
      if (V) { R(x, y - .04, 1.005, .07, '#ffdcae'); R(x, y + .97, 1.005, .07, '#d9a27c'); } else { R(x - .04, y, .07, 1, '#ffdcae'); R(x + .97, y, .07, 1, '#d9a27c'); }
    }

    if (m.night) { c.save(); c.globalCompositeOperation = 'multiply'; R(0, -U, W, H + U, m.theme === 'fest' || m.theme === 'roof' ? 'rgba(176,150,225,.55)' : 'rgba(110,96,190,.72)'); c.restore(); this.lamps(c, W, H, U, m.theme === 'fest'); }

    /* ลำแสงทับตัวละคร วาดเล็กแล้วขยาย */
    const [o, e] = this.cv(W, H + U, 14); e.translate(0, U); const beam = (x, w, len, dx, col, y0 = -1) => { const g = e.createLinearGradient(0, y0, 0, y0 + len); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,150,90,0)'); e.fillStyle = g; e.beginPath(); e.moveTo(x, y0); e.lineTo(x + w, y0); e.lineTo(x + w + dx + .6, y0 + len); e.lineTo(x + dx, y0 + len); e.fill(); };
    if (LK.sun && !m.night) wins.forEach((x, i) => { const l = Math.min(H + .5, 7.5); beam(x - .75, .55, l, l * .26, 'rgba(255,190,110,.3)'); beam(x + .15, .4, l * .85, l * .22, 'rgba(255,200,130,.22)'); });
    else if (m.theme === 'big') { beam(W / 2 - 1.1, .5, 4.6, -.9, 'rgba(255,240,190,.34)', -U); beam(W / 2 + .4, .5, 4.6, .6, 'rgba(255,240,190,.34)', -U); for (const x of [4, W - 5]) beam(x, .5, 6, x < W / 2 ? 1.5 : -1.5, 'rgba(255,120,150,.2)', -U); }
    e.setTransform(1, 0, 0, 1, 0, 0); return { v, o, F, W, H, U };
  },
  /* ฟ้ากลางคืน เงาอาคารเปิดไฟ และผ้าใบซุ้ม เหนือกำแพงหลังของแผนที่งานโรงเรียน */
  nightSky(c, W, U, roof) {
    if (roof) { const g = c.createLinearGradient(0, -U, 0, .9); g.addColorStop(0, '#1d1048'); g.addColorStop(.6, '#7a4488'); g.addColorStop(1, '#f0966a'); c.fillStyle = g; c.fillRect(0, -U, W, U + .9); }
    const rnd = (i, k) => Math.abs(Math.sin(i * 127.1 + k * 311.7) * 43758.5) % 1;
    c.fillStyle = '#fff'; for (let i = 0; i < W * 5; i++) { c.globalAlpha = .25 + rnd(i, 1) * .7; c.beginPath(); c.arc(rnd(i, 2) * W, -U + rnd(i, 3) * 1.1, .012 + rnd(i, 4) * .018, 0, 7); c.fill(); } c.globalAlpha = 1;
    for (let x = 0; x < W; x += 2.6) { const h = .75 + rnd(x, 5) * .55, w = 2.3; c.fillStyle = '#22143f'; c.fillRect(x, .3 - h, w, h + .1); for (let a = 0; a < 5; a++) for (let b = 0; b * .3 < h - .25; b++) { c.fillStyle = rnd(x + a, b) > .45 ? '#ffcf7a' : '#3b2560'; c.fillRect(x + .18 + a * .42, .42 - h + b * .3, .24, .16); } }
    if (roof) { c.strokeStyle = 'rgba(225,230,255,.5)'; c.lineWidth = .025; for (let x = -1; x < W + 1; x += .28) { c.beginPath(); c.moveTo(x, -.35); c.lineTo(x + 1.1, .85); c.moveTo(x + 1.1, -.35); c.lineTo(x, .85); c.stroke(); } c.fillStyle = '#c9cfe8'; for (let x = .5; x < W; x += 2.5) c.fillRect(x, -.5, .08, 1.4); c.fillRect(0, -.42, W, .08); c.fillStyle = '#4b3b6b'; c.fillRect(0, .82, W, .2); return; }
    for (let x = 0; x < W; x += .5) { c.fillStyle = Math.round(x * 2) % 2 ? '#fbe6c8' : '#c9434f'; c.beginPath(); c.moveTo(x, .12); c.lineTo(x + .5, .12); c.lineTo(x + .5, .62); c.arc(x + .25, .62, .25, 0, Math.PI); c.fill(); } c.fillStyle = '#7a2a3c'; c.fillRect(0, .06, W, .08); c.fillStyle = 'rgba(30,10,50,.35)'; c.fillRect(0, .88, W, .14);
  },
  /* ภูเขาหมึกบนหน้ากระดาษ เป็นขอบฟ้าของโลกในหนังสือ */
  inkHills(c, W, U) {
    R0(c, 0, -U, W, U + 1, '#f7e9c9'); const hill = (y, amp, col, k) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, 1); for (let x = 0; x <= W; x += .25) c.lineTo(x, y - Math.abs(Math.sin(x * k + y * 9)) * amp - Math.sin(x * k * 2.7) * amp * .22); c.lineTo(W, 1); c.fill(); };
    c.fillStyle = '#e0634d'; c.globalAlpha = .75; c.beginPath(); c.arc(W * .72, -.85, .42, 0, 7); c.fill(); c.globalAlpha = 1; hill(.1, .95, 'rgba(90,110,130,.35)', .5); hill(.45, .75, 'rgba(60,80,105,.5)', .8); hill(.8, .4, 'rgba(45,55,85,.65)', 1.3); R0(c, 0, .8, W, .2, '#8a5f4a'); R0(c, 0, .78, W, .05, '#ffe9bd');
  },
  /* สายโคมกระดาษกับแสงที่ตกบนพื้น */
  lamps(c, W, H, U, strings) {
    const C = ['#ff7a5c', '#ffc65a', '#ff9fb0', '#ffe39a'], glow = (x, y, r, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,196,110,${a})`); g.addColorStop(1, 'rgba(255,150,80,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
    c.save(); c.globalCompositeOperation = 'screen'; for (let y = 2.4; y < H; y += 3) for (let x = 2.5 + (Math.round(y / 3) % 2) * 2; x < W; x += 4.4) glow(x, y, 2.3, .3); c.restore();
    if (strings) for (const [y, sag] of [[-U + .25, .5], [3.1, .55], [6.2, .55]]) { if (y > H - 1.6) continue; const n = Math.max(2, Math.round(W / 5)), w = W / n; for (let i = 0; i < n; i++) { const X = i * w; c.strokeStyle = 'rgba(40,18,50,.8)'; c.lineWidth = .035; c.beginPath(); c.moveTo(X, y); c.quadraticCurveTo(X + w / 2, y + sag * 2, X + w, y); c.stroke();
      for (let k = 1; k < 5; k++) { const t = k / 5, x = X + w * t, Y = y + sag * 4 * t * (1 - t) + .16; c.save(); c.globalCompositeOperation = 'screen'; glow(x, Y, .7, .5); c.restore(); c.fillStyle = '#4a1f33'; c.fillRect(x - .07, Y - .2, .14, .05); c.fillRect(x - .07, Y + .16, .14, .05); c.fillStyle = C[(i + k) % 4]; c.beginPath(); c.ellipse(x, Y, .17, .18, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,250,220,.65)'; c.beginPath(); c.ellipse(x, Y + .02, .07, .11, 0, 0, 7); c.fill(); } } }
  },
  blob() { if (!this._b) { const [v, c] = this.cv(64, 32, 1); c.scale(1, .5); const g = c.createRadialGradient(32, 32, 4, 32, 32, 32); g.addColorStop(0, 'rgba(38,14,60,.62)'); g.addColorStop(.55, 'rgba(38,14,60,.4)'); g.addColorStop(1, 'rgba(38,14,60,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); this._b = v; } return this._b; },
};
