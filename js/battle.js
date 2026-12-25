/* แกนระบบต่อสู้: ไม่ยุ่งกับหน้าจอ คุยกับ view เท่านั้น จึงจำลองใน Node ได้ */
FP.BAD = ['poison', 'atkDown', 'defDown', 'sleep', 'absent'];
FP.STATUS = {
  poison: 'พิษ', regen: 'ฟื้นตัว', atkUp: 'โจมตี+', atkDown: 'โจมตี-', defUp: 'เกราะ+', defDown: 'เกราะ-',
  sleep: 'หลับ', taunt: 'ล่อเป้า', absent: 'ขาดเรียน', guard: 'ตั้งรับ', stun: 'มึน',
};
FP.DIFF = {
  calm:   { name: 'ไม่จับเวลา', time: Infinity, iq: -.05, dmg: .85, desc: 'อ่านได้นานเท่าที่ต้องการ ศัตรูได้ตอบเมื่อเราตอบผิดเท่านั้น' },
  easy:   { name: 'สบาย ๆ', time: 1.6, iq: -.08, dmg: .85, desc: 'เวลาตอบเพิ่ม 60%' },
  normal: { name: 'ปกติ', time: 1, iq: 0, dmg: 1, desc: 'เวลาตอบมาตรฐาน ศัตรูตอบถูกราวครึ่งหนึ่ง' },
  hard:   { name: 'สอบจริง', time: .75, iq: .1, dmg: 1.2, desc: 'เวลาน้อย ศัตรูฉลาดและตีแรง' },
};

FP.Battle = class {
  constructor(o) { // {party, group, bag, used, dream, diff, edu, area, first, tutorial}
    Object.assign(this, { bag: {}, used: {}, dream: 0, diff: 'normal', edu: 'sec', area: 1, first: false }, o);
    this.allies = o.party.map(c => {
      const st = FP.Char.stats(c);
      return { side: 'ally', ref: c, id: c.id, name: c.name, st, hp: c.hp, mp: c.mp, mhp: st.hp, mmp: st.mp, fx: {}, shield: 0, asked: false };
    });
    const n = {};
    this.foes = o.group.map(id => {
      const m = FP.MONSTERS[id]; n[id] = (n[id] || 0) + 1;
      const many = o.group.filter(x => x === id).length > 1;
      const L = FP.foeLv(id, this.area, this.edu), st = FP.foeStat(id, L);
      return { side: 'foe', m, id, L, name: m.name + (many ? ' ' + 'กขค'[n[id] - 1] : ''), st, hp: st.hp, mhp: st.hp, mp: 99, mmp: 99, fx: {}, shield: 0 };
    });
    this.boss = this.foes.some(f => f.m.boss);
    this.round = 0; this.combo = 0; this.best = 0; this.slow = 0; this.hint = 0; this.askIx = -1;
    this.special = null; this.phase = 1; this.log = []; this.fled = false; this.turnMult = 1;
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
      const q = this.q = this.nextQuestion();
      const win = await this.contest(q);
      if (win) await this.allyTurn(q); else await this.foeTurn();
      this.special = null;
      if (this.over) break;
      await this.tick();
    }
    for (const u of this.allies) { u.ref.hp = Math.max(0, u.hp); u.ref.mp = u.mp; }
    return { won: this.won, fled: this.fled, dream: this.dream, best: this.best, log: this.log, rounds: this.round };
  }

  /* ---------- คำถามและการชิงตอบ ---------- */
  nextQuestion() {
    const L = this.live(this.foes);
    this.askIx = (this.askIx + 1) % L.length;
    const f = this.asker = L[this.askIx], m = f.m;
    const sub = FP.pick(m.sub.filter(s => m.sub.length < 3 || s !== this.lastSub));
    this.lastSub = sub;
    const lv = m.boss && m.lv > 2 && Math.random() < .4 ? m.lv - 1 : m.lv;
    const q = FP.Quiz.make(sub, lv, this.used, FP.pick(FP.EDU[this.edu].bands[lv]));
    q.expert = this.live(this.allies).filter(u => FP.FACULTIES[u.ref.fac].subjects.includes(sub));
    if (this.hint > 0) { this.hint--; this.cut(q, 1); }
    return q;
  }
  cut(q, n) {
    const bad = FP.shuffle([0, 1, 2, 3].filter(i => i !== q.answer && !q.out.includes(i)));
    q.out.push(...bad.slice(0, Math.min(n, bad.length)));
  }
  time(q, steal) {
    const d = FP.DIFF[this.diff].time * FP.EDU[this.edu].time;
    if (d === Infinity) return Infinity;
    const chars = q.text.length + q.choices.join('').length;
    const wit = this.live(this.allies).reduce((s, u) => s + u.st.wit, 0) / Math.max(1, this.live(this.allies).length);
    let t = [0, 7.5, 8.5, 10][q.lv] + chars * .055 + (q.subject === 'math' ? 5 : 0);
    t *= 1 + (wit - 10) * .015;
    if (q.expert.length) t *= 1.15;
    if (this.slow > 0) t *= 1.4;
    if (this.first && this.round === 1) t *= 1.5;
    if (this.phase === 2) t *= .85;
    return t * d * (steal ? .7 : 1);
  }
  get sealed() { return this.boss && this.phase === 2; } // บอสช่วงกลาง: ห้ามลอก
  tools(q) {
    const can = 4 - q.out.length > 2 && !this.sealed;
    return {
      ask: { on: can && q.expert.some(u => !u.asked), who: q.expert.find(u => !u.asked) || q.expert[0] },
      eraser: { on: can && (this.bag.eraser || 0) > 0, n: this.bag.eraser || 0 },
      dream: { on: this.dream >= 100, v: this.dream },
      sealed: this.sealed,
    };
  }
  useTool(name, q) {
    const t = this.tools(q)[name]; if (!t.on) return false;
    if (name === 'ask') { t.who.asked = true; this.cut(q, 1); }
    if (name === 'eraser') { this.bag.eraser--; this.cut(q, 2); }
    return true;
  }
  async contest(q) {
    let mine = true, steal = false, passes = 0, slip = false;
    const iq = () => this.asker.m.iq + FP.DIFF[this.diff].iq + FP.EDU[this.edu].iq;
    this.fast = false; this.dreamed = false;
    const done = won => {
      this.log.push({ q, ok: won && !slip });
      if (won) { this.combo++; this.best = Math.max(this.best, this.combo); }
      else { this.combo = 0; this.dream = Math.min(100, this.dream + 20); }
      return won;
    };
    for (;;) {
      if (mine) {
        const T = this.time(q, steal);
        const r = await this.v.ask(this, q, { steal, time: T });
        if (r.type === 'dream' && this.dream >= 100) {
          this.dream = 0; this.dreamed = true;
          await this.v.reveal(this, q, 'dream'); return done(true);
        }
        if (r.type === 'answer' && r.i === q.answer) {
          this.fast = !steal && r.t < (T === Infinity ? 8 : T * .45);
          await this.v.reveal(this, q, 'ally'); return done(true);
        }
        if (r.type === 'answer') { slip = true; q.out.push(r.i); await this.v.wrong(this, q, 'ally', r.i); }
        else { passes++; await this.v.timeout(this, q, steal); }
      } else {
        const left = 4 - q.out.length;
        const p = left <= 1 ? 1 : FP.clamp(iq() + (4 - left) * .13 + passes * .08, .1, .97);
        if (Math.random() < p) { await this.v.reveal(this, q, 'foe'); return done(false); }
        const bad = FP.pick([0, 1, 2, 3].filter(i => i !== q.answer && !q.out.includes(i)));
        q.out.push(bad); steal = true;
        await this.v.wrong(this, q, 'foe', bad);
      }
      mine = !mine;
    }
  }

  /* ---------- ตาฝ่ายเรา ---------- */
  async allyTurn(q) {
    this.turnMult = (this.fast ? 1.15 : 1) * (1 + Math.min(5, this.combo - 1) * .08) * (this.dreamed ? 1.5 : 1);
    for (const u of this.live(this.allies)) u.mp = Math.min(u.mmp, u.mp + 2 + (this.fast ? 2 : 0));
    if (this.special) await this.winSpecial();
    await this.v.allyStart(this);
    for (const u of this.allies) {
      if (u.hp <= 0 || u.fx.absent) continue;
      if (u.fx.sleep) { await this.v.fx({ t: 'skip', u }); this.dec(u, 'sleep'); continue; }
      delete u.fx.guard;
      const c = await this.v.command(this, u);
      if (c.type === 'flee' && !this.boss && !this.noFlee) { this.fled = true; await this.v.fx({ t: 'flee' }); return; }
      this.expertHit = q.expert.includes(u) ? 1.25 : 1;
      if (c.type === 'attack') await this.act(u, { name: 'โจมตี', t: 'foe', k: FP.FACULTIES[u.ref.fac].atk === 'str' ? 'phys' : 'mag', pow: 1, el: 'phys' }, c.target);
      if (c.type === 'skill') { u.mp -= c.skill.mp; await this.act(u, c.skill, c.target); }
      if (c.type === 'item') { this.bag[c.item]--; await this.useItem(u, FP.ITEMS[c.item], c.target); }
      if (c.type === 'guard') { u.fx.guard = 1; u.mp = Math.min(u.mmp, u.mp + 5); await this.v.fx({ t: 'guard', u }); }
      this.expertHit = 1;
      await this.checkPhase();
      if (this.over) return;
    }
  }
  targets(u, s, target) {
    const mine = u.side === 'ally' ? this.allies : this.foes, their = u.side === 'ally' ? this.foes : this.allies;
    if (s.t === 'foe') return target && target.hp > 0 ? [target] : this.live(their).slice(0, 1);
    if (s.t === 'foes') return this.live(their);
    if (s.t === 'allies') return this.live(mine);
    if (s.t === 'self') return [u];
    return [target || u];
  }
  async act(u, s, target) {
    const T = this.targets(u, s, target);
    await this.v.fx({ t: 'act', u, s, T });
    const by = s.by ? u.st[s.by] : u.st.mag;
    if (s.slow) { this.slow = Math.max(this.slow, s.slow + 1); await this.v.fx({ t: 'note', text: 'ศัตรูคิดช้าลง' }); }
    if (s.hint) { this.hint += s.hint; await this.v.fx({ t: 'note', text: `ตัดตัวเลือกผิดให้ ${s.hint} ข้อถัดไป` }); }
    for (const x of T) {
      if (s.k === 'phys' || s.k === 'mag') {
        for (let i = 0; i < (s.hits || 1) && x.hp > 0; i++) await this.hit(u, x, s);
      }
      if (s.revive) { if (x.hp <= 0) { x.hp = Math.round(x.mhp * s.revive); x.fx = {}; await this.v.fx({ t: 'revive', u: x, n: x.hp }); } continue; }
      if (x.hp <= 0) continue;
      if (s.k === 'heal' && s.pow) await this.heal(x, by * s.pow * 2.4 * FP.rf(.95, 1.05));
      if (s.mpHeal) x.mp = Math.min(x.mmp, x.mp + s.mpHeal);
      if (s.shield) { x.shield = Math.round(by * s.shield * 2); await this.v.fx({ t: 'shield', u: x, n: x.shield }); }
      if (s.cleanse) FP.BAD.forEach(b => delete x.fx[b]);
      for (const [name, n, p] of s.fx || []) await this.status(x, name, n, p);
    }
    if (s.team) for (const x of this.live(this.allies)) {
      if (s.team.shield) { x.shield = Math.round(by * s.team.shield * 2); await this.v.fx({ t: 'shield', u: x, n: x.shield }); }
      for (const [name, n, p] of s.team.fx || []) await this.status(x, name, n, p);
    }
    if (s.burn) for (const x of this.live(this.foes)) await this.hit(u, x, s.burn);
    await this.v.fx({ t: 'end' });
  }
  async status(x, name, n, p = 1) {
    if (x.hp <= 0) return;
    if (name === 'sleep' && x.m && x.m.boss) p *= .25;
    if (Math.random() > p) return this.v.fx({ t: 'miss', u: x });
    x.fx[name] = Math.max(x.fx[name] || 0, n);
    await this.v.fx({ t: 'status', u: x, name });
  }
  async hit(u, x, s) {
    const f = u.fx, atk = s.k === 'phys' ? u.st.str : u.st.mag, d = s.k === 'phys' ? x.st.def : x.st.res;
    let n = atk * s.pow * 2.1 * 50 / (50 + d * 1.6) * FP.rf(.92, 1.08);
    if (f.atkUp) n *= 1.3; if (f.atkDown) n *= .72;
    if (x.fx.defUp) n *= .7; if (x.fx.defDown) n *= 1.3; if (x.fx.guard) n *= .5; if (x.fx.stun) n *= 1.4;
    let weak = 0, crit = false;
    if (u.side === 'ally') {
      n *= this.turnMult * (this.expertHit || 1);
      if (x.m.weak.includes(s.el)) { n *= 1.5; weak = 1; } else if (x.m.res.includes(s.el)) { n *= .65; weak = -1; }
      if (Math.random() < .04 + u.st.wit * .003) { n *= 1.5; crit = true; }
    } else n *= FP.DIFF[this.diff].dmg;
    n = Math.max(1, Math.round(n));
    const abs = Math.min(x.shield, n); x.shield -= abs; n -= abs;
    x.hp = Math.max(0, x.hp - n);
    if (x.side === 'ally') this.dream = Math.min(100, this.dream + n / x.mhp * 22);
    if (s.drain && n) { u.hp = Math.min(u.mhp, u.hp + Math.round(n * s.drain)); }
    await this.v.fx({ t: 'dmg', u: x, n, abs, weak, crit });
    if (x.hp <= 0) { x.fx = {}; x.shield = 0; await this.v.fx({ t: 'ko', u: x }); }
  }
  async heal(x, n) {
    n = Math.round(Math.min(n, x.mhp - x.hp)); x.hp += n; await this.v.fx({ t: 'heal', u: x, n });
  }
  async useItem(u, it, x) {
    await this.v.fx({ t: 'act', u, s: { name: it.name, k: 'heal' }, T: [x] });
    if (it.revive && x.hp <= 0) { x.hp = Math.round(x.mhp * it.revive); await this.v.fx({ t: 'revive', u: x, n: x.hp }); }
    if (it.hp) await this.heal(x, it.hp);
    if (it.mp) { x.mp = Math.min(x.mmp, x.mp + it.mp); await this.v.fx({ t: 'mp', u: x, n: it.mp }); }
    await this.v.fx({ t: 'end' });
  }

  /* ---------- ตาศัตรู ---------- */
  async foeTurn() {
    if (this.special) { await this.loseSpecial(); if (this.over) return; }
    await this.v.foeStart(this);
    for (const f of this.foes) {
      if (f.hp <= 0) continue;
      if (f.fx.sleep) { await this.v.fx({ t: 'skip', u: f }); this.dec(f, 'sleep'); continue; }
      const a = FP.weighted(f.m.acts.map(a => [a, a.w]));
      const pool = this.live(this.allies).filter(u => !u.fx.absent);
      if (!pool.length) return;
      const lure = pool.find(u => u.fx.taunt);
      const one = lure || FP.weighted(pool.map(u => [u, FP.FACULTIES[u.ref.fac].atk === 'str' ? 1.5 : 1]));
      const T = a.all ? pool : [one];
      await this.v.fx({ t: 'act', u: f, s: a, T });
      for (const x of T) {
        if (a.k !== 'buff') await this.hit(f, x, { ...a, el: 'phys' });
        if (a.mpBurn) { x.mp = Math.max(0, x.mp - a.mpBurn); await this.v.fx({ t: 'mp', u: x, n: -a.mpBurn }); }
        for (const [name, n, p] of a.fx || []) await this.status(x, name, n, p);
      }
      await this.v.fx({ t: 'end' });
      if (this.over) return;
    }
  }
  dec(u, k) { if (--u.fx[k] <= 0) delete u.fx[k]; }
  async tick() {
    for (const u of [...this.live(this.allies), ...this.live(this.foes)]) {
      if (u.fx.poison) {
        const n = Math.max(1, Math.round(u.m && u.m.boss ? u.mhp * .025 : u.mhp * .08));
        u.hp = Math.max(0, u.hp - n); await this.v.fx({ t: 'dmg', u, n, dot: true });
        if (u.hp <= 0) { u.fx = {}; await this.v.fx({ t: 'ko', u }); continue; }
      }
      if (u.fx.regen) await this.heal(u, u.mhp * .1);
      for (const k of Object.keys(u.fx)) if (k !== 'sleep' && k !== 'guard') this.dec(u, k);
    }
    if (this.slow > 0) this.slow--;
    await this.checkPhase();
  }

  /* ---------- กลไกเฉพาะบอส ---------- */
  get bossUnit() { return this.foes.find(f => f.m.boss && f.hp > 0); }
  async checkPhase() {
    const b = this.bossUnit; if (!b || b.m.gimmick !== 'exam') return;
    const r = b.hp / b.mhp, p = r > .68 ? 1 : r > .34 ? 2 : 3;
    if (p > this.phase) { this.phase = p; this.phaseAt = this.round; await this.v.phase(this, p); }
  }
  async preRound() {
    const b = this.bossUnit; if (!b) return;
    if (b.m.gimmick === 'roll' && this.round % 3 === 2) {
      const pool = this.live(this.allies).filter(u => !u.fx.absent);
      if (this.live(this.allies).length > 1 && pool.length) {
        this.special = { kind: 'roll', u: FP.pick(pool) };
        await this.v.special(this, 'ขานชื่อ', `"${this.special.u.name}" ถ้าแพ้ข้อนี้จะถูกเช็กขาด ออกจากสนาม 2 รอบ`);
      }
    }
    if (b.m.gimmick === 'exam' && this.phase === 3 && (this.round - this.phaseAt) % 3 === 1) {
      this.special = { kind: 'exam' };
      await this.v.special(this, 'หมดเวลา เก็บข้อสอบ!', 'แพ้ข้อนี้จะโดนโจมตีหนักทั้งทีม แต่ถ้าตอบถูก บอสจะมึนและรับความเสียหายเพิ่ม');
    }
  }
  async winSpecial() {
    const b = this.bossUnit; if (!b) return;
    if (this.special.kind === 'roll') { b.fx.defDown = 2; await this.v.fx({ t: 'note', text: `${this.special.u.name}: "มาแล้ว!" สมุดชะงัก เกราะลดลง` }); }
    else { b.fx.stun = 1; await this.v.fx({ t: 'status', u: b, name: 'stun' }); }
  }
  async loseSpecial() {
    const b = this.bossUnit; if (!b) return;
    if (this.special.kind === 'roll') { const u = this.special.u; if (u.hp > 0) { u.fx.absent = 3; await this.v.fx({ t: 'status', u, name: 'absent' }); } return; }
    const T = this.live(this.allies);
    await this.v.fx({ t: 'act', u: b, s: { name: 'เก็บข้อสอบ', k: 'mag' }, T });
    for (const x of T) await this.hit(b, x, { k: 'mag', pow: 1.45, el: 'phys' });
    await this.v.fx({ t: 'end' });
  }
};

/* สรุปรางวัลหลังชนะ */
FP.reward = function (battle, res) {
  const n = res.log.length, ok = res.log.filter(l => l.ok).length, rate = n ? ok / n : 0;
  const grade = rate >= .9 ? 'A' : rate >= .7 ? 'B' : rate >= .5 ? 'C' : 'D';
  const mult = { A: 1.25, B: 1.1, C: 1, D: 1 }[grade];
  const exp = Math.round(battle.foes.reduce((s, f) => s + f.m.exp * FP.foeGain(f), 0) * mult);
  const coin = Math.round(battle.foes.reduce((s, f) => s + f.m.coin * FP.foeGain(f), 0));
  const drops = [];
  battle.foes.forEach(f => f.m.drop.forEach(([id, p]) => { if (Math.random() < p) drops.push(id); }));
  return { n, ok, grade, exp, coin, drops };
};
