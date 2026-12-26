/* โหมด Burst: ขั้นถัดจากจ็อบขั้น 2 ปลดล็อกจากบทเดี่ยวในด่าน 4 ขึ้นกับ "คน" ไม่ใช่คณะ
   แถบเต็ม → เปลี่ยนร่าง 3 ตา (สกิลทุกท่าแรงขึ้นหนึ่งขั้น + ผลเฉพาะคน) → ตาสุดท้ายตอบ 3 ข้อรวดแล้วปล่อยท่าปิด
   c.bu = {long, fast, end} เมื่อปลดแล้ว   c.bg = แถบที่ค้างไว้ข้ามศึก */
FP.BURST = {
  hero: { name: 'ตื่นเต็มตา', end: 'คาบที่ไม่มีใครหลับ', line: 'พอแล้ว... ฉันตื่นแล้ว!', col: '#ffb24d', eff: 'เวลาตอบหยุดเดินให้ทั้งทีม', fin: 'ล้างสถานะร้ายและคืนสมาธิ 25 ให้ทั้งทีม' },
  rice: { name: 'ขานชื่อ', end: 'มากันครบแล้ว', line: 'ฟังนะ ฉันจะเรียกทีละคน!', col: '#ff6f7d', eff: 'ข้าวหอมตอบถูก เพื่อนหนึ่งคนได้ลงมือด้วย', fin: 'ปลุกคนที่ล้ม และพลังทีม +50' },
  mai: { name: 'กล้าผิด', end: 'การทดลองครั้งที่ 3,653', line: 'ผิดก็ผิดครับ แล้วลองใหม่!', col: '#4dd6c8', eff: 'ตอบผิดครั้งแรกของแต่ละข้อไม่นับ', fin: 'ลดเกราะและทำให้ศัตรูทุกตัวมึน' },
  khun: { name: 'กำแพงที่วิ่งได้', end: 'ข้างหลังผมกันเอง', line: 'ใครจะผ่าน ต้องผ่านฉันก่อนสิวะ!', col: '#5f9bff', eff: 'รับการโจมตีแทนทุกคนโดยเจ็บน้อยลง แล้วสวนกลับ', fin: 'ทั้งทีมได้โล่ 30% ของเลือด' },
  bua: { name: 'เสียงแรก', end: 'ทุกชื่อที่ฉันจดไว้', line: 'คราวนี้... ฉันจะพูดเอง!', col: '#c79bff', eff: 'ศัตรูใช้ท่าพิเศษไม่ได้ และใบบัวลงมือได้สองครั้ง', fin: 'ฟื้นเลือดทั้งทีม 35% และตัดตัวเลือกผิดให้ 3 ข้อถัดไป' },
};
FP.Burst = {
  TURN: 3, COST: 2,
  UP: { long: ['อยู่นานขึ้น', 'เปลี่ยนร่างนานขึ้น 1 ตา'], fast: ['เต็มไวขึ้น', 'แถบ Burst เพิ่มเร็วขึ้น 25%'], end: ['ปิดหนักขึ้น', 'ท่าปิดแรงขึ้น 25%'] },
  need: [13, 16], // เลเวลของขั้น 1 และ 2
  has: c => !!c.bu && !!FP.BURST[c.id],
  spent: c => c.bu ? Object.values(c.bu).reduce((a, n) => a + n, 0) * FP.Burst.COST : 0,
  unlock(c) { c.bu ||= { long: 0, fast: 0, end: 0 }; c.bg = 100; },
  next(c, k) { const r = c.bu?.[k]; if (r == null || r > 1) return null; const lv = FP.Burst.need[r]; return { r: r + 1, cost: FP.Burst.COST, lv, ok: c.lv >= lv && FP.Char.sp(c) >= FP.Burst.COST }; },
  learn(c, k) { if (!FP.Burst.next(c, k)?.ok) return false; c.bu[k]++; return true; },
  auto(c) { for (const k of ['end', 'fast', 'long', 'end', 'fast', 'long']) FP.Burst.learn(c, k); },
  fix(c) {
    if (c.bu) { const b = c.bu; c.bu = {}; for (const k in FP.Burst.UP) c.bu[k] = [0, 1, 2].includes(b[k]) && (!b[k] || c.lv >= FP.Burst.need[b[k] - 1]) ? b[k] : 0; }
    if (c.bg != null) c.bg = FP.clamp(+c.bg || 0, 0, 100);
  },
  skill(c, ok) { const B = FP.BURST[c.id], f = FP.FACULTIES[c.fac]; return { id: 'bu_' + c.id, name: B.end, t: 'foes', k: f.atk === 'str' ? 'phys' : 'mag', el: f.core.el || 'light', pow: [1.4, 2.4, 3.4, 4.8][ok] * (1 + .25 * c.bu.end), ok, desc: B.fin }; },
};
if (FP.Battle) Object.assign(FP.Battle.prototype, {
  bursting(id) { return this.allies.find(u => u.id === id && u.bt > 0 && u.hp > 0); },
  skills(u) { const L = FP.Char.skills(u.ref); return u.bt > 0 ? FP.Char.known(u.ref).filter(s => !s.do).map(s => FP.Char.at(FP.Char.tree(u.ref.fac).find(x => x.id === s.id), s.rank + 1)) : L; },
  gauge(u, n) { if (u.side === 'ally' && FP.Burst.has(u.ref) && !u.bt && u.hp > 0) u.bg = Math.min(100, u.bg + n * (1 + .25 * u.ref.bu.fast)); },
  canBurst(u) { return FP.Burst.has(u.ref) && u.bg >= 100 && !u.bt; },
  async burst(u) {
    const B = FP.BURST[u.id]; u.bg = 0; u.bt = FP.Burst.TURN + u.ref.bu.long; for (const k of FP.BAD) delete u.fx[k];
    await this.v.fx({ t: 'act', u, s: { id: 'bt_' + u.id, name: 'Burst: ' + B.name, t: 'self', k: 'buff' }, T: [u] }); await this.v.fx({ t: 'end' });
    await this.v.fx({ t: 'burst', u, text: B.eff });
  },
  /* ตาสุดท้าย: 3 ข้อเร็ว (จับเวลาเสมอเว้นแต่เลือกไม่จับเวลา) ถูกกี่ข้อท่าปิดยิ่งแรง */
  async finish(u) {
    let ok = 0; await this.v.fx({ t: 'note', text: `${u.name} เตรียมปิดท้าย! ตอบ 3 ข้อรวด` });
    for (let i = 0; i < 3; i++) {
      const L = this.live(this.foes); if (!L.length) return; this.asker = L[i % L.length]; const K = this.turn = { rapid: i + 1, tags: [`ท่าปิด ${i + 1}/3`] }, q = this.make(u, null, Math.min(2, this.asker.m.lv)); q.veil = q.blank = null;
      const T = this.time(q, false, true) * .7, r = await this.v.ask(this, q, { steal: false, time: T, start: 0 }), hit = r.type === 'answer' && r.i === q.answer; ok += hit; this.log.push({ q, ok: hit }); if (hit) this.combo++, this.best = Math.max(this.best, this.combo); else this.combo = 0;
      await this.v.rapid(this, q, r.i, hit, ok);
    }
    u.bt = 0; this.turnMult = 1; this.expertHit = 1; await this.act(u, FP.Burst.skill(u.ref, ok)); await this.burstEnd(u, ok);
  },
  async burstEnd(u, ok) {
    const A = this.live(this.allies), k = .4 + .2 * ok; // ถูกครบได้ผลพิเศษเต็ม
    if (u.id === 'hero') for (const x of A) { for (const b of FP.BAD) delete x.fx[b]; const n = Math.min(Math.round(25 * k), x.mmp - x.mp); x.mp += n; if (n) await this.v.fx({ t: 'mp', u: x, n }); }
    if (u.id === 'rice') { for (const x of this.allies) if (x.hp <= 0) { x.hp = Math.max(1, Math.round(x.mhp * .5 * k)); x.fx = {}; await this.v.fx({ t: 'revive', u: x, n: x.hp }); } if (this.allies.length > 1) this.tp = Math.min(100, this.tp + Math.round(50 * k)); }
    if (u.id === 'mai') for (const x of this.live(this.foes)) { await this.status(x, 'defDown', 3); if (ok > 1) { x.fx.stun = Math.max(x.fx.stun || 0, 1); await this.v.fx({ t: 'status', u: x, name: 'stun' }); } }
    if (u.id === 'khun') for (const x of A) { x.shield = Math.max(x.shield || 0, Math.round(x.mhp * .3 * k)); await this.v.fx({ t: 'shield', u: x, n: x.shield }); }
    if (u.id === 'bua') { for (const x of A) await this.heal(x, x.mhp * .35 * k, u); this.hint += ok; }
    await this.checkPhase();
  },
  /* ขุนพลรับแทน: เพื่อนโดนเหลือ 40% ลงที่ขุนพล ตัวเขาเองโดน 60% */
  wall(x, s) { const w = x.side === 'ally' && !s.wall && this.bursting('khun'); return w ? { w, s: { ...s, wall: 1, pow: s.pow * (w === x ? .6 : .4) } } : null; },
  async strikeBack(f) { const w = this.bursting('khun'); if (!w || !f || f.hp <= 0) return; await this.v.fx({ t: 'note', text: 'ขุนพลสวนกลับ!' }); this.turnMult = 1; await this.hit(w, f, { k: FP.FACULTIES[w.ref.fac].atk === 'str' ? 'phys' : 'mag', pow: 1.2, el: 'phys' }); await this.checkPhase(); },
  /* ข้าวหอมขานชื่อ: เพื่อนคนถัดไปได้ลงมือโดยไม่ต้องตอบ */
  pal(u) { const L = this.live(this.allies).filter(x => x !== u && !x.fx.sleep && !x.fx.absent); if (!L.length) return null; this.palIx = ((this.palIx ?? -1) + 1) % L.length; return L[this.palIx]; },
  /* สลับตัวสำรองเข้ามาแทนกลางศึก คนใหม่ได้ลงมือทันที */
  async swap(u, n) { const i = this.allies.indexOf(u), j = this.bench.indexOf(n); if (i < 0 || j < 0 || n.hp <= 0) return u; u.bt = 0; this.allies[i] = n; this.bench[j] = u; this.swapped = this.round; await this.v.swap(this, u, n); return n; },
});
