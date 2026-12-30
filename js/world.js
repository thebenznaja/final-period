/* แผนที่เดินได้: วาดบน canvas ภาพมาจาก FP.ART_READY ถ้าไม่มีไฟล์จะวาดรูปทรงแทน */
FP.SIGN_ART = { ...FP.SIGN_ART, 'รถเข็นสหกรณ์': 'obj_booth', 'โต๊ะครู': 'tile_table', 'ประตูดาดฟ้า': 'obj_door', 'ประตูหน้าอาคาร': 'obj_door', 'สะพานกลับอาคาร 1': 'obj_door', 'ป้ายกำหนดการ': 'obj_lectern', 'ภาพถ่ายหมู่เก่า': 'obj_lectern', ...Object.fromEntries(['ซุ้มปาลูกโป่ง', 'ซุ้มบันไดใจกล้า', 'ซุ้มจับคู่ความจำ', 'ซุ้มแลกของรางวัล', 'ซุ้มเก้าอี้ว่าง', 'ซุ้มเพื่อนร่วมคลื่น', 'ซุ้มชู้ตไม่มีพลาด'].map(n => [n, 'obj_booth'])), ...Object.fromEntries(['เคาน์เตอร์คืนหนังสือ', 'บอร์ดประกาศเก่า', 'กระดานสืบสวน', 'กล่องบัตรยืมเก่า', 'หน้าสุดท้าย'].map(n => [n, 'obj_lectern'])), ...Object.fromEntries(['สมุดที่ตกอยู่', ...['ทศกัณฐ์', 'เจ้าเงาะ', 'เสียงปี่', 'บ้านคุณยาย', 'รองเท้าแก้ว', 'ปราสาทหลับ', 'กรุงเก่า', 'ศิลาจารึก', 'กรุงใหม่'].map(n => 'หน้าขาด: ' + n)].map(n => [n, 'obj_book'])), 'ริบบิ้นสีส้ม': '*ribbon', 'ยางลบก้อนเก่า': '*eraser', 'ตู้เก็บไม้กวาด': '*closet', 'แท่นอ่านหนังสือ': 'obj_lectern', 'กรงลวดตาข่าย': '*cage', 'ตู้กุญแจ': '*keybox' };
FP.World = {
  SOLID: new Set('#WDTKLQGP'),
  BIG: { proctor: 1, emcee: 1, lib: 1, insom: 1, coach: 1 },
  VX: { right: [1, 0], left: [-1, 0], up: [0, -1], down: [0, 1] },
  init() {
    this.cv = FP.$('map'); this.ctx = this.cv.getContext('2d');
    const size = () => {
      const r = this.cv.getBoundingClientRect(), d = Math.min(2.5, devicePixelRatio || 1, this.dmax || 9);
      this.w = r.width; this.hh = r.height; this.cv.width = r.width * d; this.cv.height = r.height * d; this.dpr = d;
this.fit();
    };
    this.size = size; this.ro = new ResizeObserver(size); this.ro.observe(this.cv); size();
    this.cv.addEventListener('pointerdown', e => {
      if (FP.mode !== 'world' || FP.UI.top) return;
      const r = this.cv.getBoundingClientRect(); this.goto(Math.floor((e.clientX - r.left - this.ox) / this.T), Math.max(0, Math.floor((e.clientY - r.top - this.oy) / this.T)));
    });
    let prev = 0;
    const loop = now => { const dt = Math.min(.05, (now - prev) / 1000 || 0); prev = now; if (FP.S && this.map) { if (FP.mode === 'world' && !FP.UI.top) this.update(dt); if (FP.mode === 'world') { this.draw(now / 1000); /* เครื่องช้า: ลดความละเอียดทีละขั้น */ this.slow = dt > .036 ? (this.slow || 0) + 1 : Math.max(0, (this.slow || 0) - .5); if (this.slow > 40 && this.dpr > 1) { this.slow = 0; this.dmax = Math.max(1, this.dpr - .5); this.size(); } } } requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  },
  /* ขนาดช่อง: ห้องเตี้ยอย่างทางเดินขยายให้เต็มจอแนวตั้งขึ้น */
  fit() {
    const w = this.w, h = this.hh; let T = Math.min(w / 9.6, h / 9); if (this.map && h > w) T = Math.max(T, Math.min(w / 8, (h - 290) / (this.map.rows.length + FP.MapArt.UP)));
    this.T = Math.round(FP.clamp(T, 36, 76));
  },
  find(m, c) { for (let y = 0; y < m.rows.length; y++) { const x = m.rows[y].indexOf(c); if (x >= 0) return [x, y]; } return null; },
  async enter(id, at, pos) {
    const S = FP.S, m = this.map = FP.MAPS[id]; this.id = id; S.map = id; this.fit();
    this.ents = []; this.foes = []; this.trig = new Map(); this.path = null; this.near = null;
    m.rows.forEach((r, y) => [...r].forEach((c, x) => {
      const d = m.ents[c]; if (!d) return;
      if (d.type === 'trigger') { this.trig.set(x + ',' + y, d); return; }
      if (d.unless && S.flags[d.unless]) return;
      if (d.type === 'foe') {
        const key = id + ':' + c; if (S.killed[key] || (d.need && !S.flags[d.need])) return;
        this.foes.push({ d, key, x, y, hx: x, hy: y, tx: x, ty: y, p: 1, fx: x, fy: y, mode: 'walk', t: FP.rf(.3, 1.5), look: FP.MONSTERS[d.group[0]] });
      } else this.ents.push({ ...d, c, x, y, key: id + ':' + c });
    }));
    let [x, y] = pos || [1, 1], dir = 'down';
    if (at) { const d = m.ents[at]; [x, y] = this.find(m, at); if (d?.type === 'door') { const inn = { right: 'left', left: 'right', up: 'down', down: 'up' }[d.side], v = this.VX[inn]; x += v[0]; y += v[1]; dir = inn; } else if (this.solid(x, y)) x++; }
    this.pl = { x, y, tx: x, ty: y, fx: x, fy: y, p: 1, dir, sleep: false, safe: 1.2 };
    S.x = x; S.y = y; FP.HUD(); FP.save();
    if (FP.SCENES[id] && !S.flags[id]) { if (await FP.Scene.play(id)) { S.flags[id] = 1; FP.HUD(); FP.save(); } }
  },
  ch(x, y) { return this.map.rows[y]?.[x] ?? '#'; },
  ent(x, y) { return this.ents.find(e => e.x === x && e.y === y); },
  solid(x, y) { if (this.SOLID.has(this.ch(x, y))) return true; const e = this.ent(x, y); return !!e && e.type !== 'door'; },

  key(e) {
    if (['Enter', 'Space', 'KeyZ'].includes(e.code)) { e.preventDefault(); this.interact(); }
    if (['KeyX', 'ShiftLeft'].includes(e.code)) this.nap();
    if (['Escape', 'KeyM'].includes(e.code)) FP.Menu.open();
  },
  nap(v) { const p = this.pl; if (!p || FP.mode !== 'world') return; if (FP.S.party[0].id !== 'hero' && !p.sleep) return FP.UI.toast(`${FP.S.party[0].name}แกล้งหลับไม่เก่งเท่า${FP.CAST.hero.name}`); p.sleep = v ?? !p.sleep; this.path = null; FP.sfx('tap'); FP.HUD(); if (p.sleep && FP.S.flags.named && this.foes.some(f => this.sees(f))) FP.UI.toast('มอนสเตอร์ระดับสูงเห็นชื่อเราแล้ว แกล้งหลับหลอกไม่ได้'); },
  sees(f) { return !!FP.S.flags.named && f.d.group.some(g => FP.MONSTERS[g].at >= 12); }, // เขียนชื่อแล้ว ตัวใหญ่มองเห็นแม้แกล้งหลับ
  goto(x, y) {
    const p = this.pl; if (p.sleep) this.nap(false);
    const e = this.ent(x, y), start = [p.tx, p.ty].join(), from = new Map([[start, null]]), q = [[p.tx, p.ty]], reach = e?.reach || 1;
    if (this.SOLID.has(this.ch(x, y)) && !e) return;
    const ok = (a, b) => e && e.type !== 'door' ? (Math.abs(a - x) + Math.abs(b - y) <= reach && (a === x || b === y)) : a === x && b === y;
    let end = null;
    while (q.length) { const [a, b] = q.shift(); if (ok(a, b)) { end = [a, b]; break; } for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = [a + dx, b + dy].join(); if (!from.has(k) && !this.solid(a + dx, b + dy)) { from.set(k, [a, b]); q.push([a + dx, b + dy]); } } }
    if (!end) return;
    const path = []; for (let c = end; c && c.join() !== start; c = from.get(c.join())) path.unshift(c);
    this.path = path; this.after = e && e.type !== 'door' ? e : null; if (!path.length) this.arrive();
  },
  face(e) { const p = this.pl, dx = e.x - p.tx, dy = e.y - p.ty; p.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'; },
  arrive() { this.path = null; if (this.after) { const e = this.after; this.after = null; this.face(e); this.use(e); } },
  target() { // ของที่กดได้ตอนนี้ ดูด้านหน้าก่อน แล้วค่อยรอบตัว
    const p = this.pl, v = this.VX[p.dir], at = (a, b, n) => { const e = this.ent(p.tx + a * n, p.ty + b * n); return e && e.type !== 'door' && (n === 1 || e.reach >= n) ? e : null; };
    return at(...v, 1) || at(...v, 2) || Object.values(this.VX).map(w => at(...w, 1) || at(...w, 2)).find(Boolean) || null;
  },
  interact() { const p = this.pl; if (FP.mode !== 'world' || FP.UI.top) return; if (p.sleep) return this.nap(false); const e = this.target(); if (e) { this.face(e); this.path = null; this.use(e); } },
  async use(e) {
    const S = FP.S; FP.sfx('tap');
    if (e.type === 'save') return FP.Menu.desk(e.name);
    if (e.type === 'chest') {
      if (S.opened[e.key]) return FP.UI.toast('ว่างเปล่า');
      if (e.need && !S.flags[e.need]) return FP.UI.toast(e.lock);
      S.opened[e.key] = 1; FP.sfx('up');
      if (e.item) { S.bag[e.item] = (S.bag[e.item] || 0) + (e.n || 1); FP.UI.toast(`ได้รับ ${FP.ITEMS[e.item].name} ×${e.n || 1}`); }
      if (e.equip) { S.gear.push(e.equip); FP.UI.toast(`ได้รับ ${FP.EQUIPS[e.equip].name} (${FP.EQUIPS[e.equip].desc}) ใส่ได้ในเมนู`); }
      return FP.save();
    }
    if (e.type === 'shelf') return this.shelf(e);
    if (e.scene) { if (await FP.Scene.play(e.scene)) { if (e.scene === 'khun' && S.flags.khun) this.ents = this.ents.filter(x => x !== e); FP.save(); } return FP.HUD(); }
    if (e.text) return FP.Scene.lines(e.text);
  },
  async shelf(e) {
    const S = FP.S; if (S.flags.shelf) return FP.UI.toast('หนังสือเงียบไปแล้ว');
    const n = S.shelf || 0; FP.UI.toast(e.name);
    if (e.order === n) { S.shelf = n + 1; FP.sfx('heal'); if (S.shelf === 4) { S.flags.shelf = 1; await FP.Scene.play('shelfDone'); FP.save(); } }
    else { S.shelf = e.order === 0 ? 1 : 0; FP.sfx('bad'); if (n) FP.UI.toast('แสงดับลง ต้องเริ่มเรียงใหม่'); }
  },
  async step() { // เหยียบช่องใหม่
    const p = this.pl, S = FP.S; S.x = p.x; S.y = p.y;
    const e = this.ent(p.x, p.y);
    if (e?.type === 'door') {
      this.path = null;
      if (e.need && !S.flags[e.need]) { const v = this.VX[e.side]; Object.assign(p, { x: p.x - v[0], y: p.y - v[1] }); p.tx = p.x; p.ty = p.y; p.fx = p.x; p.fy = p.y; S.x = p.x; S.y = p.y; await FP.Scene.play(e.lock); return; }
      FP.sfx('tap'); return this.enter(e.to, e.at);
    }
    const t = this.trig.get(p.x + ',' + p.y);
    if (t && !S.flags[t.once] && !(t.unless && S.flags[t.unless])) {
      this.path = null; if (await FP.Scene.play(t.scene)) { S.flags[t.once] = 1; this.refresh(); FP.HUD(); FP.save(); }
      p.safe = 1.5;
    }
  },
  refresh() { // เติมศัตรูที่เพิ่งปลดล็อกหลังเหตุการณ์
    const m = this.map; for (const c in m.ents) { const d = m.ents[c], key = this.id + ':' + c; if (d.type === 'foe' && d.need && FP.S.flags[d.need] && !FP.S.killed[key] && !this.foes.some(f => f.key === key)) { const [x, y] = this.find(m, c); this.foes.push({ d, key, x, y, hx: x, hy: y, tx: x, ty: y, p: 1, fx: x, fy: y, mode: 'walk', t: 1, look: FP.MONSTERS[d.group[0]] }); } }
    this.ents = this.ents.filter(e => !(e.unless && FP.S.flags[e.unless]));
  },
  slide(o, dt, sp) { if (o.p < 1) { o.p = Math.min(1, o.p + dt * sp); o.fx = o.x + (o.tx - o.x) * o.p; o.fy = o.y + (o.ty - o.y) * o.p; if (o.p === 1) { o.x = o.tx; o.y = o.ty; return true; } } return false; },
  update(dt) {
    const p = this.pl; FP.S.time += dt; if (p.safe > 0) p.safe -= dt; FP.Lib?.tick(dt);
    if (this.slide(p, dt, 5.4)) { this.step(); if (FP.mode !== 'world' || this.pl !== p) return; if (this.path && !this.path.length) this.arrive(); }
    if (p.p === 1 && FP.mode === 'world' && !FP.UI.top) {
      const k = [...FP.keys].pop(); let v = k ? FP.DIRKEYS[k] : FP.pad;
      if (v) { this.path = null; this.after = null; if (p.sleep) this.nap(false); }
      else if (this.path?.length) { const [x, y] = this.path.shift(); v = [x - p.x, y - p.y]; }
      if (v) { p.dir = v[0] > 0 ? 'right' : v[0] < 0 ? 'left' : v[1] < 0 ? 'up' : 'down'; const x = p.x + v[0], y = p.y + v[1]; if (!this.solid(x, y)) { p.tx = x; p.ty = y; p.p = 0; } }
    }
    const n = this.target(); if (n !== this.near) { this.near = n; FP.HUD(); }
    for (const f of this.foes) {
      const far = Math.abs(f.fx - p.fx) + Math.abs(f.fy - p.fy);
      if (f.stun > 0) { f.stun -= dt; continue; } const asleep = p.sleep && !this.sees(f);
      if (!f.d.guard) {
        if (asleep) { if (f.mode === 'chase') { f.mode = 'lost'; f.t = 2.5; } }
        else if (f.mode !== 'lost' && far < 5.2 && p.safe <= 0) { if (f.mode !== 'chase') { f.mode = 'chase'; FP.sfx('buzz'); } }
        else if (f.mode === 'chase' && far > 7) f.mode = 'walk';
        if (f.mode === 'lost') { f.t -= dt; if (f.t <= 0) f.mode = 'walk'; }
        this.slide(f, dt, f.mode === 'chase' ? 3.5 : 1.8);
        if (f.p === 1 && f.mode !== 'lost') {
          let step = null; const free = ([a, b]) => { const c = this.ch(f.x + a, f.y + b); return !this.solid(f.x + a, f.y + b) && this.ent(f.x + a, f.y + b)?.type !== 'door' && !this.foes.some(o => o !== f && o.tx === f.x + a && o.ty === f.y + b) && c !== '#'; };
          const D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
          if (f.mode === 'chase') step = D.filter(free).sort((a, b) => (Math.abs(f.x + a[0] - p.fx) + Math.abs(f.y + a[1] - p.fy)) - (Math.abs(f.x + b[0] - p.fx) + Math.abs(f.y + b[1] - p.fy)))[0];
          else { f.t -= dt; if (f.t <= 0) { f.t = FP.rf(.2, 1.6); step = FP.pick(D.filter(d => free(d) && Math.abs(f.x + d[0] - f.hx) + Math.abs(f.y + d[1] - f.hy) < 5)) || null; } }
          if (step) { f.tx = f.x + step[0]; f.ty = f.y + step[1]; f.p = 0; }
        }
      }
      if (!asleep && p.safe <= 0 && Math.abs(f.fx - p.fx) + Math.abs(f.fy - p.fy) < .8) return this.clash(f);
    }
  },
  async clash(f) {
    this.path = null; FP.keys.clear();
    const r = await FP.startBattle(f.d.group, { first: f.mode === 'lost' });
    if (r.fled) { f.stun = 3; f.mode = 'walk'; this.pl.safe = 2.5; }
    else if (r.won) { FP.S.killed[f.key] = f.d.guard ? 2 : 1; if (f.d.sets) FP.S.flags[f.d.sets] = 1; this.foes = this.foes.filter(x => x !== f); this.pl.safe = 1; FP.save(); }
    FP.HUD();
  },

  /* เพื่อนในทีมเดินตามรอยเท้า (ภาพอย่างเดียว ไม่ชนกับอะไร) */
  trail(p) {
    if (this.crumbFor !== p) { this.crumbFor = p; this.crumbs = [{ x: p.fx, y: p.fy, dir: p.dir }]; }
    const L = this.crumbs, a = L[0]; if (Math.hypot(p.fx - a.x, p.fy - a.y) > .08) { L.unshift({ x: p.fx, y: p.fy, dir: p.dir }); L.length = Math.min(L.length, 60); }
    return FP.S.party.slice(1).map((c, i) => { const k = L[Math.min(L.length - 1, (i + 1) * 10)]; return { id: c.id, fx: k.x, fy: k.y, dir: k.dir, moving: p.p < 1 && L.length > (i + 1) * 10, hide: Math.hypot(k.x - p.fx, k.y - p.fy) < .3 }; }).filter(o => !o.hide);
  },

  /* ---------- วาด ---------- */
  draw(t) {
    const c = this.ctx, T = this.T, m = this.map, p = this.pl, W = m.rows[0].length, H = m.rows.length;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); const bgG = c.createLinearGradient(0, 0, 0, this.hh); bgG.addColorStop(0, '#2c1c40'); bgG.addColorStop(1, '#150e26'); c.fillStyle = bgG; c.fillRect(0, 0, this.w, this.hh);
    /* เผื่อขอบบน/ล่างไว้ให้ป้ายและปุ่มควบคุม ไม่ให้บังแผนที่ */
    const top = 100, bot = FP.$('pad').offsetParent ? 180 : 84;
    const cam = (pos, len, view, a = 0, b = 0) => len * T <= view - a - b ? a + (view - a - b - len * T) / 2 : FP.clamp(view / 2 - (pos + .5) * T, view - len * T - b, a);
    this.ox = Math.round(cam(p.fx, W, this.w)); const U = FP.MapArt.UP; this.oy = Math.round(cam(p.fy + U, H + U, this.hh, top, bot) + U * T);
    const px = x => this.ox + x * T, py = y => this.oy + y * T;
    const img = (id, x, y, s = 1, flip) => { const own = id?.[0] === '*'; let i = own ? FP.MapArt.sprite(id.slice(1)) : FP.Art.img(id); if (!i) return false; if (own || /^obj_(chest|save|lectern|book)/.test(id)) i = FP.MapArt.grade(i, m.night ? 'night' : m.theme, (y + 1) / H, own); const iw = i.naturalWidth || i.width, ih = i.naturalHeight || i.height, r = Math.min(T * s / iw, T * s / ih), w = iw * r, h = ih * r; if (flip) { c.save(); c.translate(px(x) + T / 2, 0); c.scale(-1, 1); c.drawImage(i, -w / 2, py(y) + T - h, w, h); c.restore(); } else c.drawImage(i, px(x) + (T - w) / 2, py(y) + T - h, w + (s === 1 ? .6 : 0), h + (s === 1 ? .6 : 0)); return true; };
    const box = (x, y, col, a = 0, r = 0) => { c.fillStyle = col; const g = a * T; c.beginPath(); c.roundRect(px(x) + g, py(y) + g, T - g * 2, T - g * 2, r); c.fill(); };
    /* ป้ายชื่อ: ไม่แสดงของที่อยู่นอกจอ (ยกเว้นประตูใกล้ ๆ) และขยับหนีกันเมื่อซ้อน */
    const tags = [], label = (s, x, y, col = '#211b35', ink = '#FFF4DF') => {
      const cx = px(x) + T / 2, off = Math.max(-cx, cx - this.w) / T; if (off > (col === '#FFB65C' || s.includes('(ล็อก)') ? 2.5 : -.1) || py(y) < -T || py(y) > this.hh + T) return;
      c.font = `700 ${FP.clamp(T * .24, 12, 17)}px Sarabun,sans-serif`; c.textAlign = 'center'; const w = c.measureText(s).width + 16, h = FP.clamp(T * .36, 18, 26), X = FP.clamp(cx, w / 2 + 2, this.w - w / 2 - 2), L = X - w / 2; let B = py(y) - h * .5;
      for (let k = 0; k < 4; k++) { const o = tags.find(a => L < a[0] + a[2] && L + w > a[0] && B < a[1] + h && B + h > a[1]); if (!o) break; B = o[1] - h - 2; } tags.push([L, B, w]);
      c.fillStyle = col; c.beginPath(); c.moveTo(L + 4, B); c.lineTo(L + w, B); c.lineTo(L + w - 4, B + h); c.lineTo(L, B + h); c.fill(); c.fillStyle = ink; c.textBaseline = 'middle'; c.fillText(s, X, B + h / 2 + 1);
    };
    /* ฉากนิ่งอบไว้แล้วใน mapart.js */
    const art = FP.MapArt.get(this.id, m, T * this.dpr); c.imageSmoothingQuality = 'high'; c.drawImage(art.v, this.ox, py(-U), W * T, (H + U) * T);
    const blob = (x, y, w) => c.drawImage(FP.MapArt.blob(), px(x) + T * (.56 - w / 2), py(y) + T * .82, T * w, T * .3);
    const acts = art.F.filter(f => px(f.x - f.w / 2) < this.w && px(f.x + f.w / 2) > 0 && py(f.y - f.h) < this.hh && py(f.y) > 0).map(f => [f.y - 1, () => { const X = px(f.x), Y = py(f.y - f.h), w = f.w * T, h = f.h * T; if (f.flip) { c.save(); c.translate(X, 0); c.scale(-1, 1); c.drawImage(f.i, -w / 2, Y, w, h); c.restore(); } else c.drawImage(f.i, X - w / 2, Y, w, h); }]);
    const names = [];
    for (const e of this.ents) {
      const wallArt = e.type === 'door' || e.y === 0; if (!wallArt) acts.push([e.y - .001, () => {
      const open = FP.S.opened[e.key], id = { door: /บันได/.test(e.label || '') ? 'obj_stairs' : 'obj_door', save: 'obj_save', sign: FP.SIGN_ART[e.name], chest: open ? 'obj_chest_open' : 'obj_chest', shelf: 'obj_book', npc: FP.World.BIG[e.who] ? 'mfoe_' + e.who : FP.Art.img(`map_${e.who}_f`) ? `map_${e.who}_f` : 'map_' + e.who }[e.type];
      if (e.type !== 'shelf' && e.y < H - 1) blob(e.x, e.y, e.type === 'npc' && FP.World.BIG[e.who] ? 2 : 1.1);
      if (!(id && img(id, e.x, e.y, e.type === 'npc' ? (FP.World.BIG[e.who] ? 2.6 : e.small ? 1.25 : 1.6) : e.type === 'shelf' ? 1.3 : e.type === 'chest' ? .92 : id === 'obj_booth' ? 2.1 : id[0] === '*' ? 1.6 : 1.35))) {
        if (e.type === 'npc') { c.fillStyle = FP.World.BIG[e.who] ? '#c23a2b' : '#2f63c9'; c.beginPath(); c.arc(px(e.x) + T / 2, py(e.y) + T / 2, T * .4, 0, 7); c.fill(); }
        else if (e.type === 'shelf') { box(e.x, e.y, '#6a7079', .09, 3); box(e.x, e.y, FP.S.flags.shelf ? '#9aa0a8' : '#e0a100', .3, 2); }
        else box(e.x, e.y, open ? '#a7a08e' : '#e0a100', e.type === 'save' ? .08 : .2, 4);
      }
      }]);
      const n = this.ent(e.x - 1, e.y)?.c === e.c ? null : e.type === 'door' ? (e.label || FP.MAPS[e.to].name) + (e.need && !FP.S.flags[e.need] ? ' (ล็อก)' : '') : e.type === 'chest' ? null : e.type === 'save' ? 'พัก/เซฟ' : e.type === 'shelf' ? null : e.name;
      if (n) names.push([n, e.x, e.type === 'door' && e.side === 'down' ? e.y + 1 : e.type === 'npc' ? e.y - .8 : e.y === 0 ? -.86 : e.type === 'save' || e.type === 'sign' && e.y < H - 1 ? e.y - (FP.SIGN_ART[e.name]?.[0] === '*' ? .6 : .3) : e.y, ...(e.type === 'door' && !(e.need && !FP.S.flags[e.need]) ? ['#FFB65C', '#211B35'] : [])]);
    }
    this.foes.forEach(f => acts.push([f.fy, () => {
      const bob = Math.abs(Math.sin(t * 5 + f.hx)) * -.06, id = f.d.group[0], ready = FP.Art.img('mfoe_' + id);
      if (f.tx !== f.x) f.left = f.tx < f.x; else if (f.mode === 'chase') f.left = p.fx < f.fx;
      blob(f.fx, f.fy, 1.25); c.globalAlpha = f.stun > 0 ? .45 : 1;
      if (!img('mfoe_' + id, f.fx, f.fy + bob, 1.4, f.left)) { c.fillStyle = '#FF777E'; c.beginPath(); c.moveTo(px(f.fx) + T / 2, py(f.fy + bob) + T * .08); c.lineTo(px(f.fx) + T * .92, py(f.fy + bob) + T * .88); c.lineTo(px(f.fx) + T * .08, py(f.fy + bob) + T * .88); c.fill(); }
      c.globalAlpha = 1; names.push([(f.mode === 'chase' ? '! ' : f.mode === 'lost' ? '? ' : '') + `Lv ${Math.max(...f.d.group.map(g => FP.foeLv(g, this.map.lv, FP.S.edu)))} ` + f.look.name + (f.d.group.length > 1 ? ' +' + (f.d.group.length - 1) : ''), f.fx, f.fy - (ready ? 1.4 * Math.min(1, ready.naturalHeight / ready.naturalWidth) - .76 : 0), '#FF777E', '#211B35']);
    }]));
    /* ตัวเอก: หน้า/ข้าง/หลัง ท่ายืนกับก้าวซ้ายขวา เพื่อนเดินตามหลัง */
    const walk = (id, o, s) => { const v = { down: 'f', up: 'b' }[o.dir] || (FP.Art.img(`map_${id}_s`) ? 's' : 'f'), n = o.moving ? ['', '_1', '', '_2'][Math.floor(t * 8.5) % 4] : ''; return img(`map_${id}_${v}${n}`, o.fx, o.fy, s, o.dir === 'right') || img('map_' + id, o.fx, o.fy, s); };
    this.trail(p).forEach(o => acts.push([o.fy - .01, () => { blob(o.fx, o.fy, 1); walk(o.id, o, 1.65); }]));
    acts.push([p.fy, () => {
      blob(p.fx, p.fy, 1);
      if (p.sleep && FP.S.party[0].id === 'hero' ? img('map_hero_z', p.fx, p.fy, 1.25) : walk(FP.S.party[0].id, { ...p, moving: p.p < 1 }, 1.65)) return;
      const X = px(p.fx) + T / 2, Y = py(p.fy) + T / 2;
      c.fillStyle = '#BD9BFF'; c.beginPath(); p.sleep ? c.ellipse(X, Y + T * .15, T * .42, T * .24, 0, 0, 7) : c.arc(X, Y, T * .36, 0, 7); c.fill();
    }]);
    acts.sort((a, b) => a[0] - b[0]).forEach(a => a[1]());
    /* แสงทับ: ลำแดด ขอบมืด ฝุ่นลอย */
    c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = FP.calmMotion ? .9 : .86 + Math.sin(t * .7) * .1; c.drawImage(art.o, this.ox, py(-U), W * T, (H + U) * T); c.restore();
    const vg = c.createRadialGradient(this.w / 2, this.hh * .46, Math.min(this.w, this.hh) * .35, this.w / 2, this.hh / 2, Math.max(this.w, this.hh) * .68); vg.addColorStop(0, 'rgba(40,16,80,0)'); vg.addColorStop(1, 'rgba(32,12,66,.6)'); c.fillStyle = vg; c.fillRect(0, 0, this.w, this.hh);
    const tt = FP.calmMotion ? 0 : t; for (let i = 0; i < 34; i++) { const X = px((i * 3.97 + tt * (.1 + i % 3 * .05) + Math.sin(tt * .5 + i) * .3) % W), Y = py((i * 6.13 + H * 9 - tt * (.07 + i % 4 * .03)) % H); if (X < 0 || X > this.w || Y < 0 || Y > this.hh) continue; c.fillStyle = `rgba(255,224,160,${.18 + .22 * (1 + Math.sin(tt * 1.3 + i * 2)) / 2})`; c.beginPath(); c.arc(X, Y, 1 + i % 3 * .6, 0, 7); c.fill(); }
    names.forEach(n => label(...n));
    if (p.sleep) label('Zzz', p.fx, p.fy - .45 + Math.sin(t * 3) * .05, '#BD9BFF', '#211B35');
  },
};
