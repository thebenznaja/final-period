/* แกนระบบต่อสู้: ไม่ยุ่งกับหน้าจอ คุยกับ view เท่านั้น จึงจำลองใน Node ได้ */
FP.BAD = ['poison', 'atkDown', 'defDown', 'sleep', 'absent'];
FP.STATUS = {
  spirit: 'ตำนานหนุนหลัง', ward: 'กันสถานะร้าย', poison: 'พิษ', regen: 'ฟื้นตัว', atkUp: 'โจมตี+', atkDown: 'โจมตี-', defUp: 'เกราะ+', defDown: 'เกราะ-',
  sleep: 'หลับ', taunt: 'ล่อเป้า', absent: 'ขาดเรียน', guard: 'ตั้งรับ', stun: 'มึน',
};
FP.DIFF = {
  calm:   { name: 'ไม่จับเวลา', time: Infinity, iq: -.05, dmg: .85, desc: 'อ่านได้นานเท่าที่ต้องการ ศัตรูได้ตอบเมื่อเราตอบผิดเท่านั้น' },
  easy:   { name: 'สบาย ๆ', time: 1.6, iq: -.08, dmg: .85, desc: 'เวลาตอบเพิ่ม 60%' },
  normal: { name: 'ปกติ', time: 1, iq: 0, dmg: 1, desc: 'เวลาตอบมาตรฐาน ศัตรูตอบถูกราวครึ่งหนึ่ง' },
  hard:   { name: 'สอบจริง', time: .75, iq: .1, dmg: 1.2, desc: 'เวลาน้อย ศัตรูฉลาดและตีแรง' },
};

FP.COUNTER = n => 1 + (n - 1) * .14; // ความแรงของการสวน: ทีมยิ่งใหญ่ศัตรูยิ่งสวนแรง ทีมเต็มจึงไม่ง่ายเกินไป
/* ท่ารวมทีม: ใช้พลังทีมเต็ม 100 ทุกคนที่ยังสู้ไหวโจมตีพร้อมกัน */
FP.TEAM = { gain: 9, streak: 4, name: n => n < 3 ? 'แท็กทีม' : 'AVENGERS รวมพลัง', id: (n, old) => (n < 3 ? 'tag' : 'av' + Math.min(5, n)) + (old === 'sum' ? 's' : old ? '0' : ''), // 0 = คัตซีนแบบดั้งเดิม, s = ผสมท่าอัญเชิญ
  styles: n => [[false, n < 3 ? 'ดาวหางคู่' : n < 4 ? 'ผนึกสามเหลี่ยม' : n < 5 ? 'กริ่งสุดท้าย' : 'ทุกคนในรายชื่อ', n < 3 ? 'ไล่ตีสลับกันกลางฟ้า' : n < 4 ? 'เรียกอาวุธคณะ แล้วขังในพีระมิด' : n < 5 ? 'เรียกยักษ์สี่ตน แล้วกริ่งดังทั้งโลก' : 'ขานชื่อครบห้าคน แล้วกริ่งใบที่หกพาเช้ามาถึง'], [true, n < 3 ? 'กากบาทคู่' : 'พลังหลอมรวม', n < 3 ? 'ฟันไขว้ แล้วทิ้งลูกพลังคู่' : `${n} คนฟันคนละจังหวะ แล้วหลอมเป็นลูกพลังเดียว`]],
  pow: n => n < 3 ? 2.4 : 2 };
FP.Battle = class {
  constructor(o) { // {party, group, bag, used, dream, diff, edu, area, first, tutorial}
    Object.assign(this, { bag: {}, used: {}, dream: 0, tp: 0, diff: 'normal', edu: 'sec', area: 1, first: false, forgot: [] }, o); this.forgot = [...this.forgot];
    this.flat = o.flat; this.partner = o.partner; this.fade = o.fade; this.alarm = 0;
    const ally = c => {
      const st = FP.Char.stats(c);
      return { side: 'ally', ref: c, id: c.id, name: c.name, st, hp: c.hp, mp: c.mp, mhp: st.hp, mmp: st.mp, fx: {}, shield: 0, asked: false, cd: {}, bg: c.bg || 0, bt: 0 };
    };
    this.allies = o.party.map(ally); this.bench = (o.bench || []).map(ally);
    const n = {};
    this.foes = o.group.map(id => {
      const m = FP.MONSTERS[id]; n[id] = (n[id] || 0) + 1;
      const many = o.group.filter(x => x === id).length > 1;
      const L = this.flat ? Math.max(1, this.flat + FP.EDU[this.edu].lv) : FP.foeLv(id, this.area, this.edu), st = FP.foeStat(id, L); st.hp = Math.round(st.hp * (this.tough || 1));
      return { side: 'foe', m, id, L, name: m.name + (many ? ' ' + 'กขค'[n[id] - 1] : ''), st, hp: st.hp, mhp: st.hp, mp: 99, mmp: 99, fx: {}, shield: 0 };
    });
    for (const f of this.foes) if (f.m.trait === 'guise' && this.allies.length > 1) f.guise = FP.pick(this.allies.slice(1)); // หมาป่าปลอมเป็นเพื่อน
    this.boss = this.foes.some(f => f.m.boss);
    this.round = 0; this.combo = 0; this.best = 0; this.slow = 0; this.hint = 0; this.askIx = -1;
    this.special = null; this.relay = false; this.turn = {}; this.phase = 1; this.crack = 0; this.rtp = 0; this.log = []; this.fled = false; this.turnMult = 1;
  }
  live(list) { return list.filter(u => u.hp > 0); }
  get over() { return this.fled || !this.live(this.foes).length || !this.live(this.allies).length; }
  get won() { return !this.fled && !this.live(this.foes).length; }

  async run(view) {
    this.v = view;
    await view.start(this);
    while (!this.over) {
      this.round++;
      await this.preRound();
      this.right = 0; this.asks = 0;
      for (const u of this.allies) { if (this.over) break; await this.allyTurn(u); }
      if (this.over) break;
      if (['exam', 'clap', 'hush', 'trial', 'whistle'].includes(this.special?.kind)) { if (this.right * 2 >= this.asks && this.right) await this.winSpecial(); else await this.loseSpecial(); }
      this.special = null;
      if (this.over) break;
      await this.tick();
    }
    for (const u of [...this.allies, ...this.bench]) { u.ref.hp = Math.max(0, u.hp); u.ref.mp = u.mp; if (FP.Burst.has(u.ref)) u.ref.bg = Math.floor(u.bg); }
    return { won: this.won, fled: this.fled, dream: this.dream, tp: this.tp, best: this.best, log: this.log, rounds: this.round };
  }

  /* ---------- คำถามและการชิงตอบ ---------- */
  nextQuestion(u) {
    const L = this.live(this.foes);
    this.askIx = (this.askIx + 1) % L.length;
    this.asker = L[this.askIx];
    const q = this.make(u);
    if (this.hint > 0) { this.hint--; this.cut(q, 1); }
    return q;
  }
  make(u, sub, lv) { // ข้อของ u: ไม่ระบุวิชา/ระดับ = ตามศัตรูที่ถาม
    const m = this.asker.m; if (m.gimmick === 'promise') { const q = FP.memQ(this.memUsed ||= new Set()); q.expert = []; q.by = u; q.own = false; return this.q = q; }
    if (this.trialSub && m.gimmick === 'trial') sub ||= this.trialSub;
    sub ||= FP.pick(m.sub.filter(s => m.sub.length < 3 || s !== this.lastSub));
    this.lastSub = sub;
    lv ||= m.boss && m.lv > 2 && Math.random() < .4 ? m.lv - 1 : m.lv;
    const q = FP.Quiz.make(sub, lv, this.used, FP.pick(FP.EDU[this.edu].bands[lv]));
    q.expert = this.live(this.allies).filter(x => FP.FACULTIES[x.ref.fac].subjects.includes(sub));
    if (m.trait === 'hide') q.veil = FP.ri(0, 3); // หน้ากากปิดตัวเลือกหนึ่งข้อไว้ช่วงแรก
    if (!this.clear && sub !== 'math' && (m.trait === 'blank' || (m.gimmick === 'names' && this.phase > 1 && !this.written))) q.blank = this.blank(q.text);
    q.by = u; q.own = q.expert.includes(u);
    return this.q = q;
  }
  /* คำที่หาย: คืน [ตำแหน่ง, ความยาว] ของคำหนึ่งในโจทย์ คำกลับมาเองหลัง 5 วินาที หรือเมื่อตัดตัวเลือก */
  blank(t) {
    const W = [...new Intl.Segmenter('th', { granularity: 'word' }).segment(t)].filter(w => w.isWordLike && w.segment.length > 2 && !/\d/.test(w.segment)); if (W.length < 3) return null;
    const w = FP.pick(W); return [w.index, w.segment.length];
  }
  cut(q, n) {
    q.blank = null;
    const bad = FP.shuffle([0, 1, 2, 3].filter(i => i !== q.answer && !q.out.includes(i)));
    q.out.push(...bad.slice(0, Math.min(n, bad.length)));
  }
  time(q, steal, rapid) {
    const d = FP.DIFF[this.diff].time * FP.EDU[this.edu].time;
    if (d === Infinity || (!rapid && this.bursting('hero'))) return Infinity;
    const chars = q.text.length + q.choices.join('').length;
    let t = [0, 7.5, 8.5, 10][q.lv] + chars * .055 + (q.subject === 'math' ? 5 : 0);
    t *= 1 + (q.by.st.wit - 10) * .015;
    if (q.own) t *= 1.15;
    if (this.slow > 0) t *= 1.4;
    if (this.first && this.round === 1) t *= 1.5;
    if (this.sealed) t *= .85;
    if (this.asker.m.trait === 'rush') t *= .82;
    if (this.asker.m.trait === 'eat') t *= Math.max(.65, .97 - this.round * .04); // หนอนกินเวลา ยิ่งสู้นานยิ่งเหลือน้อย
    if (this.alarm > 0) t *= .5; // นาฬิกาปลุกร้อง
    if (q.blank) t += 3;
    return t * d * (steal ? .7 : 1);
  }
  get sealed() { return this.phase === 2 && this.bossUnit?.m.gimmick === 'exam'; } // บอสช่วงกลาง: ห้ามลอก
  tools(q) {
    const can = 4 - q.out.length > 2 && !this.sealed && !this.turn.test && !this.turn.rapid && q.sure == null;
    return {
      ask: { on: can && q.expert.some(u => !u.asked), who: q.expert.find(x => !x.asked && x !== q.by) || q.expert.find(x => !x.asked) || q.expert[0] },
      eraser: { on: can && (this.bag.eraser || 0) > 0, n: this.bag.eraser || 0 },
      dream: { on: this.dream >= 100 && !this.turn.test && !this.turn.rapid && !this.awake, no: this.awake, v: this.dream },
      sealed: this.sealed,
    };
  }
  useTool(name, q) {
    const t = this.tools(q)[name]; if (!t.on) return false;
    if (name === 'ask') { t.who.asked = true; this.cut(q, 1); }
    if (name === 'eraser') { this.bag.eraser--; this.cut(q, 2); }
    return true;
  }
  /* สกิลช่วยตอบ: ใช้ได้เมื่อสมาธิพอ พ้นช่วงพัก และยังมีผลกับข้อนี้ */
  assists(q) {
    const u = q.by, left = 4 - q.out.length, K = this.turn, need = { cut1: 3, cut2: 3, burst: 3, test: 3, dose: 3, poll: 2 };
    return FP.Char.assists(u.ref).map(s => {
      const wait = Math.max(0, (u.cd[s.id] || 0) - this.round);
      return { s, wait, on: !wait && u.mp >= s.mp && !K.test && !K.rapid && left >= (need[s.do] || 0) && !(s.do === 'second' && K.second) && !(q.sure != null && need[s.do]) };
    });
  }
  async assist(s, q, c) { // c = {T, t} เวลาของข้อนี้ คืนคำถาม (อาจเป็นข้อใหม่)
    const u = q.by, K = this.turn, fresh = n => { c.T = null; c.t = 0; return n; };
    u.mp -= s.mp; u.cd[s.id] = this.round + 2;
    let n = q;
    if (['second', 'bet', 'jam', 'rush', 'safe', 'tempo', 'encore', 'test'].includes(s.do)) K[s.do] = true;
    if (s.tag) K.tags.push(s.tag);
    if (s.do === 'relay') this.relay = true;
    if (s.do === 'cut1' || s.do === 'dose') this.cut(q, 1);
    if (s.do === 'dose') this.hint += 2;
    if (s.do === 'cut2') this.cut(q, 2);
    if (s.do === 'burst') { this.cut(q, 2); c.T = c.t + (c.T - c.t) / 2; }
    if (s.do === 'rush') c.T *= 1.5;
    if (s.do === 'freeze') { c.T = Infinity; u.hp = Math.min(u.mhp, u.hp + Math.round(u.mhp * .1)); }
    if (s.do === 'poll') q.poll = this.poll(q);
    if (s.do === 'own') n = fresh(this.make(u, FP.pick(FP.FACULTIES[u.ref.fac].subjects), q.lv));
    if (s.do === 'swap') n = fresh(this.make(u, FP.pick(Object.keys(FP.SUBJECTS).filter(x => x !== q.subject)), q.lv));
    if (s.do === 'easier') { n = fresh(this.make(u, q.subject, Math.max(1, q.lv - 1))); if (q.lv === 1) this.cut(n, 1); }
    await this.v.assist(this, n, s);
    return n;
  }
  poll(q) {
    const open = [0, 1, 2, 3].filter(i => !q.out.includes(i)), top = Math.random() < .8 ? q.answer : FP.pick(open.filter(i => i !== q.answer));
    const w = open.map(i => i === top ? FP.rf(1.5, 2.2) * (open.length - 1) / 1.5 : FP.rf(.4, 1)), sum = w.reduce((a, x) => a + x, 0), P = [null, null, null, null];
    open.forEach((i, k) => { P[i] = Math.round(w[k] / sum * 100); });
    return P;
  }
  async contest(u) {
    let q = this.nextQuestion(u), mine = true, steal = false, passes = 0, slip = false;
    const c = { T: null, t: 0 }, K = this.turn = { second: this.relay, tags: this.relay ? ['ตอบได้ 2 ครั้ง'] : [] };
    if (u.bt > 0 && u.id === 'mai' && !K.second) { K.second = true; K.tags.push('ตอบได้ 2 ครั้ง'); }
    this.relay = false; this.asks++;
    const iq = () => this.asker.m.iq + FP.DIFF[this.diff].iq + FP.EDU[this.edu].iq;
    this.fast = false; this.dreamed = false;
    const done = won => {
      this.log.push({ q, ok: won && !slip });
      if (won) { this.gauge(u, 16 + (this.fast ? 4 : 0)); this.right++; this.combo++; if (this.allies.length > 1) this.tp = Math.min(100, this.tp + FP.TEAM.gain + (this.combo > 2 ? FP.TEAM.streak : 0)); this.best = Math.max(this.best, this.combo); }
      else { this.combo = 0; this.dream = Math.min(100, this.dream + 12); }
      if (this.slow > 0) this.slow--; if (this.alarm > 0) this.alarm--;
      return won;
    };
    for (;;) {
      if (mine) {
        c.T ??= this.time(q, steal);
        const r = await this.v.ask(this, q, { steal, time: c.T, start: c.t });
        c.t = r.t || 0;
        if (r.type === 'dream') {
          if (this.dream < 100 || this.awake) continue;
          this.dream = 0; this.dreamed = true;
          await this.v.reveal(this, q, 'dream'); return done(true);
        }
        if (r.type === 'assist') { const a = this.assists(q).find(x => x.s.id === r.id); if (a?.on) q = await this.assist(a.s, q, c); continue; }
        if (r.type === 'answer' && K.test) { // ทดลอง: รู้ผลแต่ยังไม่นับเป็นคำตอบ
          K.test = false; const ok = r.i === q.answer; if (ok) q.sure = r.i; else q.out.push(r.i);
          await this.v.tested(this, q, r.i, ok); continue;
        }
        if (r.type === 'answer' && r.i === q.answer) {
          this.fast = !!K.rush || (!steal && c.t < (c.T === Infinity ? 8 : c.T * .45));
          await this.v.reveal(this, q, 'ally'); return done(true);
        }
        if (r.type === 'answer') {
          slip = true; q.out.push(r.i);
          if (K.second) { K.second = false; K.tags = K.tags.filter(t => t !== 'ตอบได้ 2 ครั้ง'); await this.v.wrong(this, q, 'retry', r.i); continue; }
          await this.v.wrong(this, q, K.safe ? 'safe' : 'ally', r.i);
        } else { passes++; if (!K.safe) await this.v.timeout(this, q, steal); }
        if (K.safe) { K.saved = true; await this.v.reveal(this, q, 'safe'); return done(false); }
      } else {
        const left = 4 - q.out.length, jam = K.jam; K.jam = false;
        const p = jam ? 0 : left <= 1 ? 1 : FP.clamp(iq() + (4 - left) * .13 + passes * .08, .1, .97);
        if (Math.random() < p) { await this.v.reveal(this, q, 'foe'); return done(false); }
        const bad = FP.pick([0, 1, 2, 3].filter(i => i !== q.answer && !q.out.includes(i)));
        if (bad != null) q.out.push(bad);
        steal = true; c.T = null; c.t = 0;
        await this.v.wrong(this, q, 'foe', bad);
      }
      mine = !mine;
    }
  }

  /* ---------- ตาของแต่ละคน: ตอบข้อของตัวเอง ถูกได้ลงมือ พลาดโดนสวน ---------- */
  async allyTurn(u) {
    this.acted ||= new Set(); this.acted.add(u);
    if (u.bt === 1 && u.hp > 0) return this.finish(u);
    if (u.bt > 0) { delete u.fx.sleep; delete u.fx.absent; }
    await this.turnOf(u); if (u.bt > 0) u.bt = u.hp > 0 ? Math.max(1, u.bt - 1) : 0;
  }
  async turnOf(u) {
    if (u.hp <= 0 || u.fx.absent) return;
    const roll = this.special?.kind === 'roll' && this.special.u === u;
    if (u.fx.sleep) {
      await this.v.fx({ t: 'skip', u }); this.dec(u, 'sleep');
      if (roll) { await this.loseSpecial(); this.special = null; } return;
    }
    const win = await this.contest(u), q = this.q, K = this.turn;
    if (roll) { if (win) await this.winSpecial(); else await this.loseSpecial(); this.special = null; }
    if (win) await this.split(this.asker); if (win && this.asker.m.gimmick === 'promise') await this.v.fx({ t: 'note', text: FP.pick(FP.MEMOK) }); if (!win && this.asker.m.gimmick === 'promise') { this.sulk = Math.min(5, (this.sulk || 0) + 1); }
    if (win && this.asker.guise) { const f = this.asker, n = f.guise.name; f.guise = null; f.fx.stun = 1; await this.v.fx({ t: 'note', u: f, text: `หน้ากากหลุด! นั่นไม่ใช่${n}` }); }
    if (win && this.jobOf(u) === 'arts' && (u.verse = (u.verse || 0) + 1) % 3 === 0) { const n = Math.min(20, u.mmp - u.mp); u.mp += n; if (n) await this.v.fx({ t: 'mp', u, n }); }
    if (win) await this.counted?.(u); if (win) await this.catchUp();
    if (win) await this.crackBy(26 / this.allies.length + (this.combo > 2 ? 3 : 0)); else await this.rally();
    if (!win) { if (!K.saved) await this.counter(u, K.bet ? 1.5 : 1); delete u.fx.guard; return; }
    delete u.fx.guard;
    this.turnMult = (this.fast ? 1.15 : 1) * (1 + Math.min(5, this.combo - 1) * .06) * (this.dreamed ? 1.5 : 1) * (K.bet ? 1.6 : 1) * (this.baton && this.baton !== u ? 1.2 : 1); this.baton = this.jobOf(u) === 'music' ? u : null;
    if (this.asker.m.trait !== 'cold') u.mp = Math.min(u.mmp, u.mp + 4 + (this.fast ? 2 : 0)); // น้ำแข็งไส: ตอบถูกก็ไม่ฟื้นสมาธิ
    if (K.tempo) for (const x of this.live(this.allies)) { const n = Math.min(6, x.mmp - x.mp); x.mp += n; if (n) await this.v.fx({ t: 'mp', u: x, n }); }
    await this.v.allyStart(this);
    let me = u;
    for (let k = K.encore ? 2 : 1; k > 0; k--) {
      const r = await this.exec(me, q); if (r === 'flee' || this.over) return;
      if (r === 'burst') { k++; if (me.id === 'bua' && !me.twice) { me.twice = 1; k++; } continue; }
      if (r?.side) { me = r; k++; continue; } // สลับตัวแล้ว คนใหม่ลงมือต่อ
      if (r === 'finish') return;
      if (me.bt > 0 && me.id === 'bua' && !me.twice) { me.twice = 1; k++; }
    }
    me.twice = 0;
    if (me.bt > 0 && me.id === 'rice') { const p = this.pal(me); if (p) { await this.v.fx({ t: 'note', text: `ข้าวหอมขานชื่อ "${p.name}!" ได้ลงมือด้วย` }); const r = await this.exec(p, q, true); if (r === 'flee' || this.over) return; } }
    await this.spirit(me);
  }
  /* ทำคำสั่งหนึ่งครั้ง คืน flee | burst | finish | ตัวละครที่สลับเข้ามา */
  async exec(u, q, extra) {
      const c = await this.v.command(this, u, extra);
      if (c.type === 'flee' && !this.boss && !this.noFlee) { this.fled = true; await this.v.fx({ t: 'flee' }); return 'flee'; }
      if (c.type === 'burst') { if (this.canBurst(u) && !extra) await this.burst(u); return 'burst'; }
      if (c.type === 'finish' && u.bt > 0) { await this.finish(u); return 'finish'; }
      if (c.type === 'swap' && !extra && this.swapped !== this.round) return this.swap(u, c.target);
      this.expertHit = q.own ? 1.25 : 1;
      if (c.type === 'attack') await this.act(u, { name: 'โจมตี', t: 'foe', k: FP.FACULTIES[u.ref.fac].atk === 'str' ? 'phys' : 'mag', pow: u.bt > 0 ? 1.4 : 1, el: 'phys' }, c.target);
      if (c.type === 'skill') { this.lastSkill = c.skill.pow && (c.skill.k === 'phys' || c.skill.k === 'mag') ? c.skill : this.lastSkill; u.mp -= c.skill.mp; if (c.skill.once) (this.spent ||= new Set()).add(u.id + c.skill.id); await this.act(u, c.skill, c.target); }
      if (c.type === 'team') { const s = this.teamSkill(u, c.old); if (s && this.tp >= 100) { this.tp = 0; await this.act(u, s); } }
      if (c.type === 'item') { this.bag[c.item]--; await this.useItem(u, FP.ITEMS[c.item], c.target); }
      if (c.type === 'guard') { u.fx.guard = 1; u.mp = Math.min(u.mmp, u.mp + 5); await this.v.fx({ t: 'guard', u }); }
      this.expertHit = 1;
      await this.checkPhase();
  }
  isSpent(u, s) { return !!(s.once && this.spent?.has(u.id + s.id)); }
  jobOf(u) { return u.side === 'ally' && u.ref?.job ? u.ref.fac : null; }
  /* ขั้น 2: บุคคลที่อัปไว้ผลัดกันช่วยหลังตอบถูก */
  async spirit(u) {
    const L = u.fx.spirit && u.hp > 0 ? FP.Job.sums(u.ref) : [], foes = this.live(this.foes); if (!L.length || !foes.length) return;
    const z = L[u.turnS = ((u.turnS ?? -1) + 1) % L.length], k = FP.FACULTIES[u.ref.fac].atk === 'str' ? 'phys' : 'mag'; await this.v.fx({ t: 'spirit', u, z });
    if (z.k === 'heal') for (const x of this.live(this.allies)) await this.heal(x, u.st.mag * .9, u);
    for (const x of z.t === 'foe' ? foes.slice(0, 1) : foes) await this.hit(u, x, { k, pow: z.t === 'foe' ? 1 : .55, el: z.el || z.burn.el });
    await this.checkPhase();
  }
  /* ขั้น 2: ทุกคนที่อัปไว้ออกมาพร้อมกัน แต่ละคนใช้ธาตุและผลพิเศษของตัวเอง */
  async combine(u, s) {
    const L = FP.Job.sums(u.ref), k = FP.FACULTIES[u.ref.fac].atk === 'str' ? 'phys' : 'mag', T = () => s.t === 'foe' ? this.comboT.filter(x => x.hp > 0) : this.live(this.foes);
    if (s.wake) for (const x of this.allies) if (x.hp <= 0) { x.hp = Math.round(x.mhp * s.wake); x.fx = {}; await this.v.fx({ t: 'revive', u: x, n: x.hp }); }
    if (s.mend) for (const x of this.live(this.allies)) await this.heal(x, u.st.mag * s.mend * 2.4, u);
    for (const z of L) { for (const x of T()) await this.hit(u, x, { k, pow: s.combo, el: z.el || z.burn.el, low: s.low, streak: s.streak }); await this.blend(u, z.k === 'heal' ? { ...z, pow: .5 } : z, T()); }
  }
  mates(u) { // คนที่ลืมตัวเอกร่วมท่ากับตัวเอกไม่ได้
    const F = this.forgot, out = F.includes(u.id) ? ['hero'] : F;
    return [u, ...this.live(this.allies).filter(x => x !== u && !x.fx.sleep && !x.fx.absent && !out.includes(x.id))];
  }
  teamSkill(u, old) { // null เมื่อเหลือคนเดียว
    const M = this.mates(u), n = M.length; if (n < 2) return null;
    let sums, own; if (old === 'sum') { // ท่าอัญเชิญที่แต่ละคนเรียนไว้ คนเดียวกันไม่ออกมาซ้ำ
      own = M.map(m => FP.Char.known(m.ref).filter(s => s.summon)); const seen = new Set(); sums = M.map(() => []);
      for (let r = 0; r < 2; r++) own.forEach((L, i) => { const s = L.find(s => !seen.has(s.id)); if (s) { seen.add(s.id); sums[i].push(s.id); } }); if (!seen.size) return null;
    }
    return { ...(sums && { sums, els: own.map(L => L[0]?.el) }), id: FP.TEAM.id(n, old), name: FP.TEAM.name(n), t: 'foes', k: 'team', members: M, desc: `${M.map(x => x.name).join(' × ')} โจมตีศัตรูทุกตัวพร้อมกัน` };
  }
  targets(u, s, target) {
    const mine = u.side === 'ally' ? this.allies : this.foes, their = u.side === 'ally' ? this.foes : this.allies;
    if (s.t === 'foe') return target && target.hp > 0 ? [target] : this.live(their).slice(0, 1);
    if (s.t === 'foes') return this.live(their);
    if (s.t === 'allies') return this.live(mine);
    if (s.t === 'self') return [u];
    return [target || u];
  }
  /* ผลพิเศษของท่าอัญเชิญเมื่อผสมในท่ารวมทีม (ไม่รวมความเสียหาย) */
  async blend(m, z, T) {
    const pals = this.live(this.allies), mag = m.st.mag;
    if (z.slow) { this.slow = Math.max(this.slow, z.slow); await this.v.fx({ t: 'note', text: 'ศัตรูคิดช้าลง' }); }
    if (z.hint) { this.hint += z.hint; await this.v.fx({ t: 'note', text: `ตัดตัวเลือกผิดให้ ${z.hint} ข้อถัดไป` }); }
    if (z.drain) await this.heal(m, mag * 1.5);
    for (const x of z.t === 'allies' ? pals : T.filter(x => x.hp > 0)) {
      if (z.k === 'heal') await this.heal(x, mag * z.pow * 1.2, m);
      if (z.cleanse) FP.BAD.forEach(b => delete x.fx[b]);
      for (const [name, n, p] of z.fx || []) await this.status(x, name, n, p);
    }
    if (z.team) for (const x of pals) {
      if (z.team.shield) { x.shield = Math.max(x.shield || 0, Math.round(mag * z.team.shield * 2)); await this.v.fx({ t: 'shield', u: x, n: x.shield }); }
      for (const [name, n, p] of z.team.fx || []) await this.status(x, name, n, p);
    }
  }
  async act(u, s, target) {
    const T = this.targets(u, s, target);
    await this.v.fx({ t: 'act', u, s, T });
    const by = s.by ? u.st[s.by] : u.st.mag;
    if (s.slow) { this.slow = Math.max(this.slow, s.slow); await this.v.fx({ t: 'note', text: 'ศัตรูคิดช้าลง' }); }
    if (s.hint) { this.hint += s.hint; await this.v.fx({ t: 'note', text: `ตัดตัวเลือกผิดให้ ${s.hint} ข้อถัดไป` }); }
    if (s.members) for (const [i, m] of s.members.entries()) {
      const f = FP.FACULTIES[m.ref.fac];
      for (const x of T) if (x.hp > 0) await this.hit(m, x, { k: f.atk === 'str' ? 'phys' : 'mag', pow: FP.TEAM.pow(s.members.length), el: s.els?.[i] || f.core.el || 'light' });
    }
    if (s.combo) { this.comboT = T; await this.combine(u, s); }
    if (s.sums) for (const [i, m] of s.members.entries()) for (const id of s.sums[i]) await this.blend(m, FP.Char.known(m.ref).find(z => z.id === id), T);
    for (const x of T) {
      if (s.k === 'phys' || s.k === 'mag') {
        for (let i = 0; i < (s.hits || 1) && x.hp > 0; i++) await this.hit(u, x, s);
      }
      if (s.revive) { if (x.hp <= 0) { x.hp = Math.round(x.mhp * s.revive); x.fx = {}; await this.v.fx({ t: 'revive', u: x, n: x.hp }); } continue; }
      if (x.hp <= 0) continue;
      if (s.k === 'heal' && s.pow) await this.heal(x, by * s.pow * 2.4 * FP.rf(.95, 1.05), u);
      if (s.mpHeal) x.mp = Math.min(x.mmp, x.mp + s.mpHeal);
      if (s.shield) { x.shield = Math.round(by * s.shield * 2); await this.v.fx({ t: 'shield', u: x, n: x.shield }); }
      if (s.cleanse) FP.BAD.forEach(b => delete x.fx[b]);
      for (const [name, n, p] of s.fx || []) await this.status(x, name, n, p);
    }
    if (s.team) for (const x of this.live(this.allies)) {
      if (s.team.shield) { x.shield = Math.round(by * s.team.shield * 2); await this.v.fx({ t: 'shield', u: x, n: x.shield }); }
      for (const [name, n, p] of s.team.fx || []) await this.status(x, name, n, p);
    }
    for (const [name, n, p] of s.me || []) await this.status(u, name, n, p);
    if (s.burn) for (const x of this.live(this.foes)) await this.hit(u, x, s.burn);
    await this.v.fx({ t: 'end' });
  }
  async status(x, name, n, p = 1) {
    if (x.hp <= 0) return;
    if (x.fx.ward && FP.BAD.includes(name)) return this.v.fx({ t: 'miss', u: x });
    if (name === 'sleep' && x.m && x.m.boss) p *= .25;
    if (Math.random() > p) return this.v.fx({ t: 'miss', u: x });
    x.fx[name] = Math.max(x.fx[name] || 0, n);
    await this.v.fx({ t: 'status', u: x, name });
  }
  async hit(u, x, s) {
    const wl = u.side === 'foe' && this.wall(x, s); if (wl) { x = wl.w; s = wl.s; }
    if (this.fade && x.id === 'hero' && u.side === 'foe' && Math.random() < .18) return this.v.fx({ t: 'miss', u: x, text: 'ทะลุตัวไป' });
    const f = u.fx, atk = u.st[s.atk || (s.k === 'phys' ? 'str' : 'mag')], d = s.k === 'phys' ? x.st.def : x.st.res;
    let n = atk * s.pow * 2.1 * 50 / (50 + d * 1.6) * FP.rf(.92, 1.08);
    if (f.atkUp) n *= 1.3; if (f.atkDown) n *= .72;
    if (x.fx.defUp) n *= .7; if (x.fx.defDown) n *= 1.3; if (x.fx.guard) n *= .5; if (x.fx.stun) n *= 1.4;
    if (s.low) n *= 1 + s.low * (1 - u.hp / u.mhp); if (s.streak) n *= 1 + s.streak * Math.min(8, this.combo || 0); if (this.jobOf(u) === 'pe') n *= 1 + .4 * (1 - u.hp / u.mhp);
    let weak = 0, crit = false;
    if (u.side === 'ally') {
      n *= this.turnMult * (this.expertHit || 1);
      if (x.m.weak.includes(s.el)) { n *= this.jobOf(u) === 'sci' ? 1.875 : 1.5; weak = 1; } else if (x.m.res.includes(s.el)) { n *= .65; weak = -1; }
      if (Math.random() < .04 + u.st.wit * .003) { n *= 1.5; crit = true; }
      if (x.guise) n *= .6;
      if (x.m.gimmick === 'run') n *= this.caught > 0 ? 1.35 : .4;
      if (x.m.gimmick === 'count') n *= this.listed?.has(u.id) ? 1.1 : .4;
      if (x.m.gimmick === 'smile') n *= [0, .65, .85, 1.25][this.phase];
    } else n *= (this.solo ? .7 : 1) * FP.DIFF[this.diff].dmg * (1 + .1 * (this.sulk || 0));
    n = Math.max(1, Math.round(n)); if (this.floor(x)) n = Math.min(n, x.hp + x.shield - this.floor(x));
    const abs = Math.min(x.shield, n); x.shield -= abs; n -= abs;
    x.hp = Math.max(0, x.hp - n);
    if (x.side === 'ally') { this.gauge(x, n / x.mhp * 45); if (x.hp <= 0) { x.bt = 0; for (const a of this.live(this.allies)) this.gauge(a, 20); } }
    if (x.side === 'ally') this.dream = Math.min(100, this.dream + n / x.mhp * 22);
    if (s.drain && n) { u.hp = Math.min(u.mhp, u.hp + Math.round(n * s.drain)); }
    await this.v.fx({ t: 'dmg', u: x, n, abs, weak, crit });
    if (x.hp <= 0) { x.fx = {}; x.shield = 0; await this.v.fx({ t: 'ko', u: x }); }
  }
  async heal(x, n, by) {
    if (this.fade && x.id === 'hero') n *= .75;
    const over = Math.round(n - (x.mhp - x.hp)); n = Math.round(Math.min(n, x.mhp - x.hp)); x.hp += n; await this.v.fx({ t: 'heal', u: x, n });
    if (by && over > 0 && this.jobOf(by) === 'med') { x.shield = Math.max(x.shield || 0, Math.min(over, Math.round(x.mhp * .4))); await this.v.fx({ t: 'shield', u: x, n: x.shield }); }
  }
  async useItem(u, it, x) {
    await this.v.fx({ t: 'act', u, s: { name: it.name, k: 'heal' }, T: [x] });
    if (it.revive && x.hp <= 0) { x.hp = Math.round(x.mhp * it.revive); await this.v.fx({ t: 'revive', u: x, n: x.hp }); }
    if (it.hp) await this.heal(x, it.hp);
    if (it.mp) { x.mp = Math.min(x.mmp, x.mp + it.mp); await this.v.fx({ t: 'mp', u: x, n: it.mp }); }
    await this.v.fx({ t: 'end' });
  }

  /* ---------- ศัตรูสวน: ตัวที่ถามข้อนั้นโจมตีคนที่ตอบพลาด (มีคนล่อเป้าจะรับแทน) ---------- */
  async counter(u, mult = 1) {
    const f = this.asker; if (this.over || f.hp <= 0) return; if (f.m.trait === 'fine') mult *= this.fine;
    if (f.fx.sleep) { await this.v.fx({ t: 'skip', u: f }); this.dec(f, 'sleep'); return; }
    const pool = this.live(this.allies).filter(x => !x.fx.absent), idle = f.m.trait === 'bounce' && pool.filter(x => !this.acted?.has(x)), one = pool.find(x => x.fx.taunt) || (idle?.length ? FP.pick(idle) : pool.includes(u) ? u : pool[0]);
    if (!one) return;
    await this.v.foeStart(this);
    const hurt = this.live(this.foes).sort((x, y) => x.hp / x.mhp - y.hp / y.mhp)[0], mute = this.bursting('bua'), can = mute ? f.m.acts.slice(0, 1) : f.m.acts.filter(a => a.k !== 'heal' || hurt.hp < hurt.mhp * .7), S = this.lastSkill;
    const a = f.m.trait === 'copy' && S && !mute && Math.random() < .65 ? { name: 'ลอกท่า ' + S.name, k: S.k, pow: Math.min(1.5, Math.max(.8, S.pow * (S.hits || 1) * .5)) * (S.t === 'foes' ? .7 : 1), all: S.t === 'foes' } : FP.weighted(can.map(a => [a, a.w])), T = a.k === 'heal' ? [hurt] : a.self ? [f] : a.all ? pool : [one];
    await this.v.fx({ t: 'act', u: f, s: a, T });
    for (const x of T) {
      if (a.k === 'heal') await this.heal(x, f.st.mag * a.pow * 1.6);
      else if (a.k !== 'buff') await this.hit(f, x, { ...a, pow: a.pow * mult * FP.COUNTER(this.allies.length), el: 'phys' });
      if (a.steal) { this.stolen = (this.stolen || 0) + a.steal; await this.v.fx({ t: 'note', text: `คีบเงินไป ${a.steal} บาท ชนะแล้วได้คืนสองเท่า` }); }
      if (a.alarm) { this.alarm = Math.max(this.alarm || 0, a.alarm); }
      if (a.mpBurn) { x.mp = Math.max(0, x.mp - a.mpBurn); await this.v.fx({ t: 'mp', u: x, n: -a.mpBurn }); }
      for (const [name, n, p] of a.fx || []) await this.status(x, name, n, p);
    }
    await this.v.fx({ t: 'end' }); if (a.alarm) await this.v.fx({ t: 'note', text: `กริ๊งงง! เวลาตอบเหลือครึ่งเดียว ${a.alarm} ข้อ` });
    if (f.m.gimmick === 'promise' && this.phase > 1 && !this.over && mult < 2) { this.twice = !this.twice; if (this.twice) await this.counter(u, 2.01 / 3); }
    if (a.k !== 'heal' && a.k !== 'buff') await this.strikeBack(f);
  }
  /* สมการแก้ไม่ตก: ตอบถูกแล้วแตกเป็นสองตัว ตัวละครึ่งเลือด (ครั้งเดียว) */
  async split(f) {
    if (f.m.trait !== 'split' || f.half || f.hp < 4 || this.live(this.foes).length > 3) return;
    f.half = 1; f.hp = Math.ceil(f.hp / 2); f.mhp = Math.ceil(f.mhp / 2); const g = { ...f, st: { ...f.st }, fx: {}, shield: 0, name: f.name + ' (เศษ)' }; this.foes.push(g); await this.v.spawn(this, g); await this.v.fx({ t: 'note', u: f, text: 'สมการแตกออกเป็นสองข้อ!' });
  }
  dec(u, k) { if (--u.fx[k] <= 0) delete u.fx[k]; }
  async tick() {
    for (const u of [...this.live(this.allies), ...this.live(this.foes)]) {
      if (u.fx.poison) {
        const n = Math.max(1, Math.round(u.m && u.m.boss ? u.mhp * .025 : u.mhp * .08));
        u.hp = Math.max(this.floor(u), u.hp - n); await this.v.fx({ t: 'dmg', u, n, dot: true });
        if (u.hp <= 0) { u.fx = {}; await this.v.fx({ t: 'ko', u }); continue; }
      }
      if (u.fx.regen) await this.heal(u, u.mhp * .1);
      for (const k of Object.keys(u.fx)) if (k !== 'sleep' && k !== 'guard') this.dec(u, k);
    }
    await this.checkPhase();
  }

  /* ---------- กลไกเฉพาะบอส ---------- */
  get bossUnit() { return this.foes.find(f => f.m.boss && f.hp > 0); }
  get fine() { return 1 + FP.clamp((this.round - 1) * .1, 0, .6); }
  async checkPhase() {
    const b = this.bossUnit; if (!b || !['exam', 'names', 'promise'].includes(b.m.gimmick)) return;
    if (b.m.gimmick === 'promise') { if (this.phase < 2 && b.hp <= b.mhp / 2) { this.phase = 2; await this.v.phase(this, 2); } return; }
    const r = b.hp / b.mhp, p = r > .68 ? 1 : r > .34 ? 2 : 3;
    if (p > this.phase) { this.phase = p; this.phaseAt = this.round; if (b.m.gimmick === 'names' && p === 3) await this.write(); else await this.v.phase(this, p); }
  }
  /* ---- ด่าน 3: บรรณารักษ์ล้มไม่ได้จนกว่าตัวเอกจะเขียนชื่อตัวเอง เขียนแล้วทุกคนจำได้ แต่เลือกเลื่อนไปก่อนก็ได้ ---- */
  async write() {
    if (this.written || await this.v.phase(this, 3) === false) return;
    const b = this.bossUnit; this.written = true; this.forgot = []; this.dream = 100; if (this.allies.length > 1) this.tp = 100;
    for (const u of this.live(this.allies)) await this.status(u, 'atkUp', 3);
    await this.status(b, 'defDown', 3); await this.v.fx({ t: 'note', text: 'เพื่อนทุกคนเรียกชื่อพร้อมกัน พลังทีมและแถบฝันเต็ม!' });
  }
  /* ---- ด่าน 2: หน้ากากของพิธีกร ร้าวเมื่อเราตอบถูกและเมื่อเวลาผ่านไป แตกแล้วจึงล้มได้ ---- */
  floor(x) { if (x.m?.gimmick === 'names' && !this.written) return Math.min(x.hp, Math.ceil(x.mhp * .3)); return x.m?.gimmick === 'smile' && this.phase < 3 ? Math.min(x.hp, Math.ceil(x.mhp * .25)) : 0; }
  async crackBy(n) {
    const b = this.bossUnit; if (b?.m.gimmick !== 'smile' || this.over) return;
    this.crack = Math.min(100, this.crack + n); const p = this.crack >= 100 ? 3 : this.crack >= 50 ? 2 : 1;
    while (this.phase < p) {
      this.phase++; await this.v.phase(this, this.phase);
      if (this.phase === 2) for (const u of this.live(this.allies)) {
        if (this.bond?.[u.id] === 1) { await this.v.fx({ t: 'note', text: `${u.name}: "ฉันจะกลับบ้านพร้อมทุกคน!"` }); await this.status(u, 'atkUp', 3); this.dream = Math.min(100, this.dream + 15); }
        if (this.bond?.[u.id] === 0) { await this.v.fx({ t: 'note', text: `${u.name}ลังเล หันกลับไปมองแสงโคม...` }); await this.status(u, 'absent', 2); }
      }
      if (this.phase === 3) this.helper = true;
    }
  }
  /* ---- ทีมห้องคิง: เราตอบพลาดแต่ละครั้ง เขาสะสมพลังทีม ---- */
  async rally() {
    const R = this.live(this.foes).filter(f => f.m.rival); if (this.foes.length < 2 || R.length < 2) return;
    this.rtp = Math.min(100, this.rtp + 34); if (this.rtp < 100) return;
    this.rtp = 0; const T = this.live(this.allies);
    await this.v.fx({ t: 'act', u: R[0], s: { name: `รวมพลังห้องคิง ×${R.length}`, k: 'mag' }, T, crew: R.slice(0, 3) });
    for (const x of T) for (const f of R) if (x.hp > 0) await this.hit(f, x, { k: f.st.str > f.st.mag ? 'phys' : 'mag', pow: 1.05 / R.length, el: 'phys' });
    await this.v.fx({ t: 'end' });
  }
  /* ป้ายเสริมใต้ชื่อศัตรู */
  tags(u) { return u.side === 'ally' ? u.bt > 0 ? [`${FP.BURST[u.id].name} อีก ${u.bt} ตา`] : [] : u.m?.gimmick === 'run' ? [this.caught > 0 ? 'ทันเส้นชัยแล้ว!' : `ไล่เส้นชัย ${Math.min(3, this.combo)}/3`] : u.m?.gimmick === 'trial' ? [this.trialSub ? 'วิชารอบนี้: ' + FP.SUBJECTS[this.trialSub].name : 'ห้ามหลับ'] : u.m?.gimmick === 'promise' ? [this.phase > 1 ? 'Burst: ขานชื่อ' : 'ไม่ยอมปล่อยมือ', ...(this.sulk ? [`งอน +${this.sulk * 10}%`] : [])] : u.half ? ['แตกแล้ว'] : u.m?.gimmick === 'smile' ? [this.phase === 3 ? 'หน้ากากแตกแล้ว' : `หน้ากากร้าว ${Math.floor(this.crack)}%`] : u.m?.gimmick === 'names' ? [this.written ? 'ลิ้นชักเปิดแล้ว' : 'ลิ้นชักล็อก'] : u.guise ? [`ปลอมเป็น${u.guise.name}`] : u.m?.trait === 'fine' ? [`ค่าปรับ +${Math.round((this.fine - 1) * 100)}%`] : u.m?.rival && this.live(this.foes).filter(f => f.m.rival).length > 1 && u === this.live(this.foes)[0] ? [`พลังทีม ${this.rtp}%`] : u.m?.trait === 'guise' ? [] : u.m?.trait ? [FP.TRAITS[u.m.trait]] : []; }
  async preRound() {
    for (const u of this.allies) u.lock = null; this.clear = false; this.acted = new Set(); this.awake = this.live(this.foes).some(f => f.m.gimmick === 'trial'); const mute = this.bursting('bua');
    if (this.round > 1) for (const u of this.live(this.allies)) if (this.jobOf(u) === 'eng' && this.live(this.foes).length) { await this.v.fx({ t: 'note', text: `ป้อมยิงของ${u.name}ทำงาน` }); this.turnMult = 1; await this.hit(u, FP.pick(this.live(this.foes)), { k: 'phys', pow: .5, el: 'elec' }); }
    if (this.guest === 'bua' && this.round % 3 === 1) { this.clear = true; this.hint += this.live(this.allies).length; await this.v.fx({ t: 'help', who: { id: 'bua', name: 'ใบบัว' }, text: '(เขียน) ฉันจะเปิดคำให้' }); }
    await this.preRound4(mute); if (this.over) return;
    if (this.round % 2 && !mute && this.live(this.foes).some(f => f.m.trait === 'lock')) {
      const u = FP.pick(this.live(this.allies)), k = FP.pick(FP.Char.skills(u.ref)); if (k) { u.lock = k.id; await this.v.fx({ t: 'note', text: `ประทับตราห้ามยืม! ${u.name}ใช้ "${k.name}" ไม่ได้ในรอบนี้` }); }
    }
    const b = this.bossUnit; if (!b || (mute && b.m.gimmick !== 'smile')) return;
    if (b.m.gimmick === 'names') {
      if (this.written) {
        if (this.buaBack) { const low = this.live(this.allies).sort((x, y) => x.hp / x.mhp - y.hp / y.mhp)[0]; this.hint += 2; await this.v.fx({ t: 'help', who: { id: 'bua', name: 'ใบบัว' }, text: '(เขียน) ฉันจะไม่หนีแล้ว' }); if (low) { low.shield = Math.max(low.shield, Math.round(low.mhp * .25)); await this.v.fx({ t: 'shield', u: low, n: low.shield }); } }
        return;
      }
      if (this.phase === 3) { await this.write(); if (!this.written) await this.heal(b, b.mhp * .03); return; }
      if (this.round % 3 === 0) { this.special = { kind: 'hush' }; await this.v.special(this, 'ชู่ว์...', 'บรรณารักษ์ยกนิ้วแตะหน้า เสียงทุกอย่างหายไป รอบนี้ทีมต้องตอบถูกอย่างน้อยครึ่งหนึ่ง ถ้าทำได้ลิ้นชักจะแง้มและเกราะลดลง ถ้าไม่ได้มันจะเก็บเสียงของเราไป เสียสมาธิทั้งทีม'); }
      return;
    }
    if (b.m.gimmick === 'smile') {
      if (this.round > 1) await this.crackBy(8);
      if (this.helper) {
        const low = this.live(this.allies).sort((x, y) => x.hp / x.mhp - y.hp / y.mhp)[0], n = Math.min(b.hp - 1, Math.round(b.mhp * .035));
        await this.v.fx({ t: 'help', who: { id: 'pim', name: 'พิมพ์ดาว' }, text: FP.pick(['งานเลิกแล้ว ฉันปิดเอง!', 'ฉันจำทุกคนเอง!', 'คืนนี้ต้องจบ!']) });
        b.hp -= n; await this.v.fx({ t: 'dmg', u: b, n }); if (low) { low.shield = Math.max(low.shield, Math.round(low.mhp * .25)); await this.v.fx({ t: 'shield', u: low, n: low.shield }); }
      } else if (this.round % 3 === 0) {
        this.special = { kind: 'clap' };
        await this.v.special(this, 'ปรบมือหน่อยครับ!', 'ผู้ชมทุกคนปรบมือพร้อมกันไม่หยุด รอบนี้ทีมต้องตอบถูกอย่างน้อยครึ่งหนึ่งถึงจะไม่คล้อยตาม ถ้าทำได้หน้ากากจะร้าวหนัก ถ้าไม่ได้พิธีกรจะฟื้นเลือดและทีมจะอ่อนแรง');
      }
      return;
    }
    if (b.m.gimmick === 'roll' && this.round % 3 === 2) {
      const pool = this.live(this.allies).filter(u => !u.fx.absent);
      if (this.live(this.allies).length > 1 && pool.length) {
        this.special = { kind: 'roll', u: FP.pick(pool) };
        await this.v.special(this, 'ขานชื่อ', `"${this.special.u.name}" ถ้าตอบข้อของตัวเองพลาดจะถูกเช็กขาด ออกจากสนาม 2 รอบ`);
      }
    }
    if (b.m.gimmick === 'exam' && this.phase === 3 && (this.round - this.phaseAt) % 3 === 1) {
      this.special = { kind: 'exam' };
      await this.v.special(this, 'หมดเวลา เก็บข้อสอบ!', 'รอบนี้ทีมต้องตอบถูกอย่างน้อยครึ่งหนึ่ง ไม่อย่างนั้นจะโดนโจมตีหนักทั้งทีม ถ้าทำได้ บอสจะมึนและรับความเสียหายเพิ่มในรอบถัดไป');
    }
  }
  /* ---- ด่าน 4: รองเท้าลงมือก่อน เงาขานชื่อ คู่หูช่วย ผู้ทดลองเปลี่ยนวิชา โค้ชลากเส้นชัย ---- */
  async preRound4(mute) {
    const A = () => this.live(this.allies), F = () => this.live(this.foes), G = this.partner;
    if (this.caught > 0 && --this.caught === 0) { this.combo = 0; await this.v.fx({ t: 'note', text: 'โค้ชลากเส้นชัยถอยหนีไปอีก ต้องตอบถูกติดกัน 3 ข้อใหม่' }); }
    if (G && this.round % 2 === 0 && F().length) {
      const x = F().sort((a, b) => a.hp - b.hp)[0], low = A().sort((a, b) => a.hp / a.mhp - b.hp / b.mhp)[0], n = Math.min(x.hp - 1, Math.round(x.mhp * .1)); await this.v.fx({ t: 'help', who: G, text: FP.pick(G.text) });
      if (n > 0) { x.hp -= n; await this.v.fx({ t: 'dmg', u: x, n }); } if (low) await this.heal(low, low.mhp * .15);
    }
    if (!mute) {
      for (const f of F().filter(f => f.m.trait === 'first' && !f.fx.sleep)) { const T = A(); if (!T.length) return; const x = T.find(u => u.fx.taunt) || FP.pick(T); await this.v.fx({ t: 'act', u: f, s: { name: 'ออกตัวก่อนนกหวีด', k: 'phys' }, T: [x] }); await this.hit(f, x, { k: 'phys', pow: .5, el: 'phys' }); await this.v.fx({ t: 'end' }); }
      if (this.round % 2 && A().length > 1 && F().some(f => f.m.trait === 'call')) { const L = A().filter(u => !u.fx.absent && !u.bt && !(this.fade && u.id === 'hero')); if (L.length) { const u = FP.pick(L); if (u.fx.ward) await this.v.fx({ t: 'miss', u }); else { u.fx.absent = 1; await this.v.fx({ t: 'note', text: `เงาขานชื่อ "${u.name}" ต้องออกไปยืนในแถวหนึ่งรอบ` }); await this.v.fx({ t: 'status', u, name: 'absent' }); } } }
    }
    const b = this.bossUnit; if (!b) return;
    if (b.m.gimmick === 'trial') { this.trialSub = FP.pick(b.m.sub.filter(s => s !== this.trialSub)); await this.v.fx({ t: 'note', text: `การทดลองครั้งที่ ${(3652 + this.round).toLocaleString()} เปลี่ยนหัวข้อเป็น${FP.SUBJECTS[this.trialSub].name}` });
      if (!mute && this.round % 3 === 0) { this.special = { kind: 'trial' }; await this.v.special(this, 'ห้ามล้มเหลว', 'ผู้ทดลองจับเวลาทั้งทีม รอบนี้ต้องตอบถูกอย่างน้อยครึ่งหนึ่ง ถ้าทำได้มันจะมึนและเจ็บหนักขึ้น ถ้าไม่ได้มันจะฟื้นเลือดและนาฬิกาจะร้องใส่เรา'); } }
    if (b.m.gimmick === 'run' && !mute && this.round % 4 === 0) { this.special = { kind: 'whistle' }; await this.v.special(this, 'ปรี๊ดดด! วิ่งใหม่!', 'โค้ชเป่านกหวีดให้ทุกคนเริ่มใหม่ รอบนี้ต้องตอบถูกอย่างน้อยครึ่งหนึ่ง ไม่อย่างนั้นจะโดนเงาอัฒจันทร์ทับทั้งทีม'); }
  }
  async catchUp() { // ตอบถูกติดกัน 3 ข้อ = ตามทันเส้นชัย บอสรับความเสียหายเต็ม 2 รอบ
    const b = this.bossUnit; if (b?.m.gimmick !== 'run' || this.caught > 0 || this.combo < 3) return; this.caught = 2; await this.v.fx({ t: 'note', u: b, text: 'ตามทันเส้นชัยแล้ว! โค้ชเปิดช่องให้โจมตีเต็มแรง' });
  }
  async winSpecial() {
    const b = this.bossUnit; if (!b) return;
    if (this.special.kind === 'clap') { await this.v.fx({ t: 'note', text: 'ไม่มีใครในทีมปรบมือ หน้ากากร้าวดังเปรี๊ยะ!' }); return this.crackBy(16); }
    if (this.special.kind === 'hush') { b.fx.defDown = 2; return this.v.fx({ t: 'note', text: 'เสียงตอบดังลั่นห้อง ลิ้นชักแง้มออก เกราะลดลง' }); }
    if (this.special.kind === 'roll') { b.fx.defDown = 2; await this.v.fx({ t: 'note', text: `${this.special.u.name}: "มาแล้ว!" สมุดชะงัก เกราะลดลง` }); }
    else { b.fx.stun = 2; await this.v.fx({ t: 'status', u: b, name: 'stun' }); }
  }
  async loseSpecial() {
    const b = this.bossUnit; if (!b) return;
    if (this.special.kind === 'roll') { const u = this.special.u; if (u.hp > 0) { u.fx.absent = 3; await this.v.fx({ t: 'status', u, name: 'absent' }); } return; }
    if (this.special.kind === 'hush') { await this.heal(b, b.mhp * .03); for (const x of this.live(this.allies)) { const n = Math.min(x.mp, 8); x.mp -= n; if (n) await this.v.fx({ t: 'mp', u: x, n: -n }); } return; }
    if (this.special.kind === 'clap') { await this.heal(b, b.mhp * .04); for (const x of this.live(this.allies)) await this.status(x, 'atkDown', 2); return; }
    if (this.special.kind === 'trial') { this.alarm = 4; if ((this.trialHeal = (this.trialHeal || 0) + 1) <= 4) await this.heal(b, b.mhp * .04); return this.v.fx({ t: 'note', text: 'บันทึกผล: ล้มเหลว นาฬิการ้องลั่น เวลาตอบเหลือครึ่ง 4 ข้อ' }); }
    const T = this.live(this.allies);
    await this.v.fx({ t: 'act', u: b, s: { name: this.special.kind === 'whistle' ? 'เงาอัฒจันทร์ทับ' : 'เก็บข้อสอบ', k: 'mag' }, T });
    for (const x of T) await this.hit(b, x, { k: 'mag', pow: 1.45, el: 'phys' });
    await this.v.fx({ t: 'end' });
  }
};

/* สรุปรางวัลหลังชนะ */
FP.reward = function (battle, res) {
  const n = res.log.length, ok = res.log.filter(l => l.ok).length, rate = n ? ok / n : 0;
  const grade = rate >= .9 ? 'A' : rate >= .7 ? 'B' : rate >= .5 ? 'C' : 'D';
  const mult = { A: 1.25, B: 1.1, C: 1, D: 1 }[grade];
  const exp = Math.round(battle.foes.reduce((s, f) => s + f.m.exp * FP.foeGain(f) * (f.half ? .5 : 1), 0) * mult);
  const coin = Math.round(battle.foes.reduce((s, f) => s + f.m.coin * FP.foeGain(f) * (f.half ? .5 : 1), 0));
  const drops = [];
  battle.foes.forEach(f => f.m.drop.forEach(([id, p]) => { if (Math.random() < p) drops.push(id); }));
  return { n, ok, grade, exp, coin, drops };
};
