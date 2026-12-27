/* หน้าจอต่อสู้: รับคำสั่งจากแกน FP.Battle แล้วแสดงผล */
FP.BattleView = class {
  constructor(bg, tutorial) { this.bg = bg; this.tutorial = tutorial; this.map = new Map(); this.last = {}; }
  mount(b) {
    const h = FP.h; this.b = b;
    this.foes = h('div', { class: 'side foes' }); this.team = h('div', { class: 'side team' + (b.allies.length > 4 ? ' five' : '') });
    this.msg = h('div', { class: 'bmsg', role: 'status' }); this.panel = h('div', { class: 'panel' });
    this.stage = h('div', { class: 'stage' }, h('div', { class: 'bgart' }, FP.Art.el(this.bg, 'ฉาก: ' + (FP.ART[this.bg]?.name || ''))), this.foes, this.team, this.msg);
    this.el = h('div', { class: 'battle' }, this.stage, this.panel);
    for (const u of b.allies) for (const p in FP.POSE[u.id]) (this.pre ||= []).push(Object.assign(new Image(), { src: `assets/pose_${u.id}_${p}.webp` })); for (const u of b.allies) for (const s of [`assets/hurt_${u.id}.webp`, ...(FP.Burst.has(u.ref) ? FP.burstArt(u.id) : [])]) this.pre.push(Object.assign(new Image(), { src: s })); for (const id of Object.keys(FP.RIVAL || {})) if (b.foes.some(f => f.id === id) || (id === 'pim' && b.foes[0].m.gimmick === 'smile') || (id === 'bua' && (b.guest || b.buaBack)) || id === b.partner?.id) for (const k of ['cast', 'hurt']) this.pre.push(Object.assign(new Image(), { src: `assets/${k}_${FP.RIVAL[id].img || id}.webp` })); // เตรียมภาพทุกท่าไว้ก่อน
    for (const u of b.foes) this.foes.append(this.unit(u));
    for (const u of b.allies) this.team.append(this.unit(u));
    FP.UI.push(this.el, { key: e => this.key(e) });
  }
  unit(u) {
    const h = FP.h, foe = u.side === 'foe';
    const o = { u, hp: h('i'), mp: h('i'), num: h('span', { class: 'num' }), bu: u.ref && FP.Burst.has(u.ref) ? h('i') : null, fx: h('div', { class: 'ufx' }), pop: h('div', { class: 'pops' }) };
    o.el = h('button', { class: 'unit' + (foe && u.m.boss ? ' boss' : '') + (u.ref?.job ? ' job2' : ''), tabindex: -1, onclick: () => this.pick?.(u) },
      h('div', { class: 'body' }, foe ? [FP.Art.el('foe_' + u.id, u.name), u.guise ? o.mask = FP.Art.pose(h('img', { class: 'art pose guise', draggable: 'false', alt: '' }), u.guise.id, 'idle') : null] : o.img = FP.Art.pose(h('img', { class: 'art pose', draggable: 'false', alt: u.name }), u.id, 'idle'), o.pop),
      h('div', { class: 'info' }, h('div', { class: 'nm' }, h('b', {}, foe ? h('span', { class: 'lv' + (u.L > FP.S.party[0].lv + 1 ? ' hi' : '') }, 'Lv ' + u.L) : null, u.name), o.num),
        h('div', { class: 'brow' }, h('i', { class: 'ic ic-hp' }), h('div', { class: 'bar hp' }, o.hp)), foe ? null : h('div', { class: 'brow' }, h('i', { class: 'ic ic-mp' }), h('div', { class: 'bar mp' }, o.mp)), o.bu ? h('div', { class: 'brow bu', title: 'แถบ Burst' }, h('b', {}, 'B'), h('div', { class: 'bar bu' }, o.bu)) : null,
        foe ? h('small', {}, `ถาม ${FP.EDU[this.b.edu].ask[u.m.boss ? 2 : u.m.lv]} · ` + (u.m.sub.length > 3 ? 'ทุกวิชา' : u.m.sub.map(s => FP.SUBJECTS[s].name).join(', '))) : null, o.fx));
    this.map.set(u, o); this.sync(u); return o.el;
  }
  sync(u) {
    const o = this.map.get(u);
    o.hp.style.width = u.hp / u.mhp * 100 + '%'; o.mp.style.width = u.mp / u.mmp * 100 + '%';
    o.num.textContent = u.side === 'ally' ? `${u.hp}/${u.mhp}` : Math.ceil(u.hp / u.mhp * 100) + '%';
    if (o.bu) { o.bu.style.width = (u.bt ? 100 : u.bg) + '%'; o.el.classList.toggle('bfull', u.bg >= 100 && !u.bt); } o.el.classList.toggle('bursting', u.bt > 0); if (u.bt > 0) o.el.style.setProperty('--bc', FP.BURST[u.id].col);
    o.fx.replaceChildren(...Object.keys(u.fx).map(k => FP.h('span', { class: FP.BAD.includes(k) || k === 'stun' ? 'bad' : '' }, FP.STATUS[k])), ...(u.shield ? [FP.h('span', {}, 'โล่ ' + u.shield)] : []), ...this.b.tags(u).map(t => FP.h('span', { class: 'tag2' }, t)));
    o.el.classList.toggle('ko', u.hp <= 0); o.el.classList.toggle('absent', !!u.fx.absent);
    if (o.img && !o.busy) this.pose(u);
    if (o.mask) { o.el.classList.toggle('guised', !!u.guise); if (!u.guise) { o.mask.remove(); o.mask = null; } }
  }
  /* ท่าพักตามสภาพจริง: หมดสติ บาดเจ็บ หลับ ตั้งรับ   ส่ง p มาเพื่อเล่นท่าชั่วคราว แล้วเรียกเปล่า ๆ เพื่อกลับ */
  /* ภาพตัดเข้าหน้าตอนเจ็บ: โดนหนัก ใกล้หมดเลือด หรือล้ม (ไม่เกินครั้งเดียวต่อหนึ่งท่า)  ทีมห้องคิงก็มี */
  hurtLine(e) {
    const u = e.u, low = u.mhp * .3, V = FP.RIVAL?.[u.id]; if ((u.side !== 'ally' && !V) || !e.n || this.hurtDone) return '';
    const n = u.hp <= 0 ? 2 : u.hp < low && u.hp + e.n >= low ? 1 : e.n >= u.mhp * .25 ? 0 : -1;
    return n < 0 ? '' : (V ? V.hurt : ['โดนเต็ม ๆ!', 'แย่แล้ว เลือดใกล้หมด!', 'ไม่ไหวแล้ว...'])[n];
  }
  hurt(u, line) { this.hurtDone = true; this.cutin(u, 'hurt', line, u.side === 'foe' ? 'right' : ''); }
  /* แถบหน้าตัวละคร: kind = hurt | cast   cls = right (แถบขวา) หรือ row0–row2 (ซ้อนกันตอนรวมพลัง) */
  cutin(u, kind, line, cls = '', ms = 1000) {
    const h = FP.h; if (!/^row[12]/.test(cls)) this.el.querySelectorAll('.hurtcut').forEach(x => x.remove());
    const bf = kind === 'cast' && u.side === 'ally' && u.bt > 0 && FP.BEYE[u.id], el = h('div', { class: `hurtcut ${kind} ${cls}`, 'data-who': FP.RIVAL?.[u.id]?.img || u.id, style: `--c:${bf ? FP.BURST[u.id].col : FP.RIVAL?.[u.id]?.color || ''}`, 'aria-hidden': 'true' }, h('img', { src: `assets/${{ uncle: 'port_uncle', emcee: 'port_emcee', proctor: 'foe_proctor', lib: 'foe_lib' }[u.id] || (bf ? 'burst_' + u.id : '') || `${kind}_${FP.RIVAL?.[u.id]?.img || u.id}`}.webp`, style: bf ? `--y:${bf[1]}` : null, alt: '', draggable: 'false' }), h('p', {}, h('b', {}, u.name), line));
    this.el.querySelector('.stage').append(el); setTimeout(() => el.remove(), ms);
  }
  /* ทีมห้องคิงใช้ท่า: ตัดเข้าหน้าครั้งแรกของแต่ละท่า (ตั้งคัตซีนเป็น "เต็มทุกครั้ง" จะเห็นทุกครั้ง) */
  async rivalCast(e) {
    if (FP.Set.fx === 'off') return;
    if (e.crew) { FP.sfx('up'); e.crew.forEach((u, i) => this.cutin(u, 'cast', i ? '' : 'รวมพลัง!', 'row' + i, 1500)); await FP.wait(1300); return; }
    const k = e.u.id + e.s.name, seen = this.castSeen ||= new Set(); if (!FP.RIVAL?.[e.u.id] || (seen.has(k) && FP.Set.fx !== 'full')) return;
    seen.add(k); FP.sfx('up'); this.cutin(e.u, 'cast', e.s.name); await FP.wait(850);
  }
  pose(u, p) {
    const o = this.map.get(u); if (!o?.img) return; o.busy = !!p; p ||= u.hp <= 0 ? 'ko' : u.fx.sleep || u.fx.stun ? 'kneel' : u.fx.guard || u.guard ? 'charge' : u.hp < u.mhp * .3 ? 'weak' : 'idle';
    const b = u.bt > 0; if (o.img.dataset.pose === (b ? 'b-' : '') + p) return; FP.Art.pose(o.img, u.id, p, b); o.el.classList.remove('swap'); void o.el.offsetWidth; o.el.classList.add('swap'); o.el.classList.toggle('lunge', p === 'strike');
  }
  syncAll() { for (const u of this.map.keys()) this.sync(u); }
  say(t) { this.msg.textContent = t; this.msg.classList.toggle('on', !!t); }
  pop(u, text, cls) { const p = FP.h('span', { class: 'pop ' + cls }, text); this.map.get(u).pop.append(p); setTimeout(() => p.remove(), 1000); }
  key(e) {
    const n = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Digit5: 4, Digit6: 5, Digit7: 6, Digit8: 7, Digit9: 8, Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3 }[e.code];
    if (n != null && this.hot?.[n] && !this.hot[n].disabled && !e.repeat) { this.hot[n].click(); return true; }
    if ((e.code === 'Escape' || e.code === 'KeyX') && this.back) { this.back(); return true; }
  }
  tap(label = 'ต่อไป') { // รอผู้เล่นกด
    return new Promise(r => { const b = FP.h('button', { class: 'main wide', onclick: () => { b.remove(); r(); } }, label); this.foot.replaceChildren(b); FP.UI.focus(b); });
  }

  async start(b) {
    this.mount(b); FP.sfx('foe'); FP.SkillFx.warm(this);
    this.say(b.boss ? `${b.foes[0].name} ปรากฏตัว!` : b.foes[0].m.rival ? 'ศึกชิงตอบ!' : 'มอนสเตอร์บุก!');
    if (this.tutorial) await FP.UI.ask('วิธีสู้กับคำถาม', [
      '1. แต่ละคนในทีมตอบคำถามของตัวเอง ใครตอบถูก คนนั้นได้โจมตี',
      '2. ตอบผิดหรือหมดเวลา ศัตรูจะได้ตอบแทน ถ้ามันตอบถูก คนนั้นโดนสวน ถ้ามันตอบผิด เราได้ตอบอีกครั้ง',
      '3. ปุ่มสีเหลืองใต้คำตอบคือสกิลช่วยตอบประจำคณะ ใช้สมาธิ และพัก 1 รอบหลังใช้',
      'ตอบไวและตอบถูกติดกันยิ่งแรง ตอบถูกยังสะสมพลังทีมไว้ปล่อยท่ารวมกับเพื่อน แถบ "ฝัน" จะเพิ่มเมื่อเราพลาดหรือเจ็บตัว เต็มแล้วใช้เฉลยได้ทันที',
    ], ['เข้าใจแล้ว']);
    else await FP.wait(900);
    this.say('');
  }
  head(q, steal) {
    const b = this.b, L = FP.h;
    return L('div', { class: 'qhead' }, L('b', {}, q.by.name + ' ตอบ'), L('strong', {}, q.mem ? 'ความทรงจำ' : FP.SUBJECTS[q.subject].name), q.mem ? null : L('span', {}, FP.BANDS[q.band]), L('span', { class: 'from' }, 'ถามโดย ' + b.asker.name),
      q.own ? L('span', { class: 'good' }, 'วิชาถนัด แรง +25%') : null, b.turn.tags.map(t => L('span', { class: 'tag' }, t)),
      b.combo > 1 ? L('span', { class: 'good' }, 'ถูกติดกัน ' + b.combo) : null);
  }
  ask(b, q, { steal, time, start = 0 }) {
    return new Promise(done => {
      const h = FP.h; let t = start, prev = 0, raf = 0, fin = false;
      for (const [u, o] of this.map) { o.el.classList.toggle('asking', u === b.asker); o.el.classList.toggle('acting', u === q.by); }
      const end = r => { if (fin) return; fin = true; cancelAnimationFrame(raf); this.hot = null; done({ ...r, t }); };
      const fill = h('i'), bar = h('div', { class: 'timer' + (steal ? ' steal' : '') }, fill);
      const draw = () => {
        const T = b.tools(q), K = b.turn;
        this.opts = q.choices.map((c, i) => h('button', { class: 'opt' + (q.sure === i ? ' right' : ''), disabled: q.out.includes(i), onclick: () => end({ type: 'answer', i }) }, h('b', {}, 'กขคง'[i]), h('span', {}, q.veil === i && t < 4 ? '??? หน้ากากปิดอยู่' : c), q.poll?.[i] != null && !q.out.includes(i) ? h('em', {}, q.poll[i] + '%') : null, h('kbd', {}, String(i + 1))));
        const use = n => { if (b.useTool(n, q)) { FP.sfx('tap'); draw(); } };
        const as = b.assists(q).map((a, i) => h('button', { class: 'assist', disabled: !a.on, 'aria-label': `${a.s.name} ${a.s.short} ใช้สมาธิ ${a.s.mp}`, onclick: () => end({ type: 'assist', id: a.s.id }) },
          h('strong', {}, h('kbd', {}, String(5 + i)), h('span', {}, a.s.name), h('i', { class: 'ic ic-mp' }), h('b', {}, String(a.s.mp))), h('small', {}, a.wait ? `ใช้ได้อีกใน ${a.wait} รอบ` : a.s.short))), k0 = 5 + as.length;
        const tools = [
          h('button', { disabled: !T.ask.on, onclick: () => use('ask') }, h('kbd', {}, String(k0)), T.ask.who ? (T.ask.who === q.by ? 'นึกทบทวน' : 'ถาม' + T.ask.who.name) : 'ไม่มีคนถนัด'),
          h('button', { disabled: !T.eraser.on, onclick: () => use('eraser') }, h('kbd', {}, String(k0 + 1)), 'ยางลบ ×' + T.eraser.n),
          h('button', { class: 'dream' + (T.dream.on ? ' ready' : ''), disabled: !T.dream.on, style: `--v:${T.dream.v}%`, onclick: () => end({ type: 'dream' }) }, h('kbd', {}, String(k0 + 2)), T.dream.no ? 'ห้ามหลับ' : T.dream.on ? 'ใช้ฝันเฉลย!' : `ฝัน ${Math.floor(T.dream.v)}%`)];
        this.hot = K.rapid ? [...this.opts] : [...this.opts, ...as, ...tools]; if (K.rapid === 1) this.rok = [];
        this.foot = K.rapid ? h('div', { class: 'foot rapid' }, h('b', {}, K.title || `ท่าปิดของ${q.by.name}: ${FP.BURST[q.by.id].end}`), h('span', {}, Array.from({ length: K.of || 3 }, (_, i) => i + 1).map(i => h('i', { class: i < K.rapid ? (this.rok?.[i - 1] ? 'ok' : 'no') : i === K.rapid ? 'now' : '' })))) : h('div', { class: 'foot' }, h('div', { class: 'assists' }, as), h('div', { class: 'tools' }, tools));
        this.panel.replaceChildren(this.head(q),
          h('div', { class: 'tline' }, h('span', {}, h('i', { class: 'ic ic-time' }), K.test ? 'แตะตัวเลือกที่อยากทดลอง ยังไม่นับเป็นคำตอบ' : time === Infinity ? 'ไม่จับเวลา' : steal ? 'ถึงตาเราชิงตอบ!' : b.asker.name + ' กำลังคิด...'), time === Infinity || K.test ? null : bar),
          this.qt = h('p', { class: 'qtext' }, q.blank && t < 5 ? [q.text.slice(0, q.blank[0]), h('i', { class: 'gap', 'aria-label': 'คำที่หาย' }, '▁▁▁▁'), q.text.slice(q.blank[0] + q.blank[1])] : q.text), h('div', { class: 'opts' }, this.opts), this.foot,
          T.sealed ? h('p', { class: 'hint' }, 'ห้ามลอก: ถามเพื่อนและใช้ยางลบไม่ได้ แต่สกิลช่วยตอบยังใช้ได้') : '');
      };
      draw(); document.activeElement?.blur?.(); // ไม่โฟกัสคำตอบไว้ก่อน กันกดรัวแล้วตอบโดยไม่ตั้งใจ
      const loop = now => {
        if (fin) return;
        if (prev && FP.UI.top?.el === this.el) t += Math.min(.1, (now - prev) / 1000); prev = now;
        if (q.veil != null && t >= 4) { const o = this.opts[q.veil].querySelector('span'); if (o.textContent !== q.choices[q.veil]) o.textContent = q.choices[q.veil]; }
        if (q.blank && t >= 5) { q.blank = null; this.qt.textContent = q.text; }
        if (time !== Infinity) { fill.style.width = Math.min(100, t / time * 100) + '%'; bar.classList.toggle('late', t / time > .75); if (t >= time) return end({ type: 'timeout' }); }
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    });
  }
  mark(q, i, cls) { const o = this.opts?.[i]; if (o) { o.classList.add(cls); o.disabled = true; } }
  lock() { this.opts?.forEach(o => o.disabled = true); this.foot?.querySelectorAll('button').forEach(b => b.disabled = true); }
  status(t, cls) { const s = this.panel.querySelector('.tline'); s?.replaceChildren(FP.h('b', { class: cls }, t)); }
  async wrong(b, q, side, i) {
    this.lock(); this.mark(q, i, 'wrong'); FP.sfx(side === 'foe' ? 'buzz' : 'bad');
    this.status({ ally: `ผิด! ${b.asker.name} ได้ตอบแทน`, retry: 'ผิด แต่ยังตอบได้อีกครั้ง!', safe: 'ผิด แต่กันพลาดไว้ ศัตรูโจมตีไม่ได้', foe: `${b.asker.name} ตอบผิด! ถึงตา${q.by.name}` }[side], side === 'ally' ? 'bad' : 'good');
    await FP.wait(side === 'ally' ? 1300 : 1000);
  }
  async assist(b, q, s) {
    this.lock(); this.syncAll(); FP.sfx('up'); this.pop(q.by, s.name, 'w'); this.status(`${s.name}: ${s.short}`, 'good'); await FP.wait(750);
  }
  async tested(b, q, i, ok) {
    this.lock(); this.mark(q, i, ok ? 'right' : 'wrong'); FP.sfx(ok ? 'ok' : 'buzz'); this.status(ok ? 'ผลทดลอง: ข้อนี้ถูก!' : 'ผลทดลอง: ข้อนี้ผิด ตัดทิ้งได้', 'good'); await FP.wait(900);
  }
  async timeout(b, q, steal) {
    this.lock(); FP.sfx('buzz'); this.status(steal ? `ช้าไป ${b.asker.name} ตอบต่อ` : `${b.asker.name} ชิงตอบก่อน!`, 'bad'); await FP.wait(1100);
  }
  async reveal(b, q, by) {
    this.lock(); this.mark(q, q.answer, 'right'); FP.sfx(by === 'foe' ? 'bad' : 'ok');
    this.status({ ally: b.fast ? 'ถูกต้อง ตอบไวด้วย!' : 'ถูกต้อง!', dream: 'ฝันบอกคำตอบ! พลังโจมตี +50%', safe: 'กันพลาดไว้ แค่เสียตา', foe: `${b.asker.name} ตอบถูก ${q.by.name}โดนสวน` }[by], by === 'foe' ? 'bad' : 'good');
    if (q.note) this.panel.querySelector('.qtext').append(FP.h('small', {}, q.note));
    if (by === 'foe' || by === 'safe') await this.tap('จำไว้แล้ว ไปต่อ'); else await FP.wait(q.note ? 1900 : 900);
  }
  async rapid(b, q, i, hit, ok) {
    this.lock(); (this.rok ||= [])[b.turn.rapid - 1] = hit; this.mark(q, q.answer, 'right'); if (!hit && i != null) this.mark(q, i, 'wrong'); FP.sfx(hit ? 'ok' : 'buzz'); this.status(hit ? b.turn.of ? `มา! ขานครบแล้ว ${ok}/${b.turn.of}` : `ถูก! พลังท่าปิด ${ok}/3` : 'พลาดข้อนี้ ไปข้อต่อไป', hit ? 'good' : 'bad'); await FP.wait(hit ? 520 : 1000);
  }
  async swap(b, out, u) { const o = this.map.get(out); FP.sfx('whoosh'); this.map.delete(out); o.el.replaceWith(this.unit(u)); this.say(`${out.name}ถอย ${u.name}ลงแทน!`); this.pop(u, 'เปลี่ยนตัว!', 'h'); for (const p in FP.POSE[u.id]) this.pre.push(Object.assign(new Image(), { src: `assets/pose_${u.id}_${p}.webp` })); if (FP.Burst.has(u.ref)) for (const s of FP.burstArt(u.id)) this.pre.push(Object.assign(new Image(), { src: s })); await FP.wait(700); this.say(''); }
  async spawn(b, u) { this.foes.append(this.unit(u)); this.map.get(u).el.classList.add('hit'); FP.sfx('crash'); await FP.wait(300); }
  async allyStart(b) { this.syncAll(); }
  async foeStart(b) { this.panel.replaceChildren(FP.h('p', { class: 'turn bad' }, b.asker.name + ' สวนกลับ')); await FP.wait(300); }

  /* เลือกคำสั่งของตัวละคร */
  command(b, u, extra) {
    return new Promise(done => {
      const h = FP.h, st = this.map.get(u).el; this.syncAll();
      for (const o of this.map.values()) o.el.classList.remove('asking', 'acting'); st.classList.add('acting');
      const end = c => { this.hot = this.back = this.pick = null; st.classList.remove('acting'); this.clearPick(); this.last[u.id] = c.type; FP.sfx('tap'); done(c); };
      const show = (title, btns, back) => {
        this.back = back || null; this.clearPick(); this.pick = null; this.hot = btns;
        this.panel.replaceChildren(h('div', { class: 'qhead' }, h('b', {}, u.name), h('span', {}, title), back ? h('button', { class: 'back', onclick: back }, 'ย้อนกลับ') : null), h('div', { class: 'cmds' }, btns));
        FP.UI.focus(btns.find(x => x.classList.contains('main') && !x.disabled) || btns.find(x => !x.disabled));
      };
      const btn = (label, sub, fn, dis, main, cls, v) => h('button', { class: 'cmd' + (main ? ' main' : '') + (cls ? ' ' + cls : ''), style: v == null ? null : `--v:${v}%`, disabled: dis, onclick: fn }, h('strong', {}, label), sub ? h('small', {}, sub) : null);
      const target = (list, title, mk, back) => {
        if (list.length === 1 && !b.bench.includes(list[0])) return end(mk(list[0]));
        show(title, list.map((x, i) => btn(x.name, x.side === 'foe' ? `เลือด ${Math.ceil(x.hp / x.mhp * 100)}%` + this.weakText(x) : `${x.hp}/${x.mhp}`, () => end(mk(x)), false, x === this.lastT || (!i && !list.includes(this.lastT)))), back);
        list.forEach(x => this.map.get(x)?.el.classList.add('pickable')); this.pick = x => { if (list.includes(x)) { this.lastT = x; end(mk(x)); } };
      };
      const pickFor = (t, mk, back) => {
        if (t === 'foe') return target(b.live(b.foes), 'เลือกเป้าหมาย', mk, back);
        if (t === 'ally') return target(b.live(b.allies), 'ใช้กับใคร', mk, back);
        if (t === 'dead') return target(b.allies.filter(x => x.hp <= 0), 'ชุบใคร', mk, back);
        end(mk(null));
      };
      const anyDead = b.allies.some(x => x.hp <= 0);
      const root = () => {
        const L = this.last[u.id], ts = b.teamSkill(u);
        const B = FP.BURST[u.id], bn = !extra && b.swapped !== b.round && b.bench.filter(x => x.hp > 0);
        show(`เลือด ${u.hp}/${u.mhp} · สมาธิ ${u.mp}/${u.mmp}` + (u.bt > 0 ? ` · ${B.name} อีก ${u.bt} ตา` : ''), [
          !extra && FP.Burst.has(u.ref) ? u.bt > 0 ? btn('ปิดท้าย: ' + B.end, 'ตอบ 3 ข้อรวดแล้วปล่อยท่าปิดเลย', () => end({ type: 'finish' }), false, false, 'burst on') : btn('Burst: ' + B.name, u.bg >= 100 ? `เปลี่ยนร่าง ${FP.Burst.TURN + u.ref.bu.long} ตา · ${B.eff}` : `แถบ ${Math.floor(u.bg)}% ตอบถูกหรือโดนโจมตีเพื่อเพิ่ม`, () => end({ type: 'burst' }), u.bg < 100, false, 'burst', u.bg) : null,
          btn('โจมตี', 'ไม่เสียสมาธิ', () => pickFor('foe', target => ({ type: 'attack', target }), root), false, L !== 'skill'),
          btn('สกิล', 'ใช้สมาธิ', skills, false, L === 'skill'),
          b.allies.length > 1 ? btn(ts ? ts.name : 'แท็กทีม', !ts ? b.forgot.length ? 'เพื่อนยังจำกันไม่ได้' : 'ต้องมีเพื่อนที่ยังสู้ไหว' : b.tp >= 100 ? `${ts.members.length} คนโจมตีศัตรูทุกตัวพร้อมกัน` : `พลังทีม ${b.tp}% ตอบถูกเพื่อเพิ่ม`, () => FP.Set.fx === 'off' && !b.teamSkill(u, 'sum') ? end({ type: 'team' }) : styles(ts), !ts || b.tp < 100, false, 'team', b.tp) : null,
          btn('ไอเทม', 'ใช้ของในกระเป๋า', items, !Object.keys(FP.ITEMS).some(k => FP.ITEMS[k].t !== 'quiz' && b.bag[k] > 0)),
          btn('ตั้งรับ', 'เจ็บครึ่งเดียวถึงตาหน้า สมาธิ +5', () => end({ type: 'guard' })),
          bn?.length ? btn('เปลี่ยนตัว', `${bn.map(x => x.name).join(', ')} รออยู่`, () => target(bn, 'ให้ใครลงแทน' + u.name, x => ({ type: 'swap', target: x }), root)) : null,
          extra || b.boss || b.noFlee ? null : btn('หนี', 'ออกจากการต่อสู้', () => end({ type: 'flee' })),
        ].filter(Boolean));
      };
      const styles = ts => {
        const L = FP.TEAM.styles(ts.members.length), sm = b.teamSkill(u, 'sum'); L.push(['sum', 'ตำนานรวมพลัง', sm ? `อัญเชิญ ${sm.sums.flat().map(id => FP.SKFX[id].summon.name).join(', ')} พร้อมกัน ได้ผลพิเศษของทุกท่า` : 'ต้องมีคนอัปท่าอัญเชิญ (Lv 5) อย่างน้อย 1 คน', !sm]);
        show('เลือกท่ารวมพลัง', L.map(([old, name, sub, no]) => btn(name, sub, () => { FP.S.teamOld = old; end({ type: 'team', old }); }, !!no, (FP.S.teamOld || false) === old, 'style' + (old === 'sum' ? ' wide' : ''))), root);
      };
      const skills = () => show(`สมาธิเหลือ ${u.mp}`, b.skills(u).map((s, i) => btn(s.name + (s.rank > 1 ? ` ขั้น ${s.rank}` : ''), `${b.isSpent(u, s) ? 'ใช้ไปแล้วในศึกนี้ · ' : s.once ? 'ศึกละครั้ง · ' : ''}สมาธิ ${s.mp}${s.el ? ' · ' + FP.ELEMENTS[s.el] : ''} · ${s.desc}`, () => pickFor(s.t, target => ({ type: 'skill', skill: s, target }), skills), s.mp > u.mp || s.id === u.lock || b.isSpent(u, s) || (s.t === 'dead' && !anyDead), i === 1, s.job ? 'job2' : '')), root);
      const items = () => show('เลือกไอเทม', Object.entries(FP.ITEMS).filter(([k, it]) => it.t !== 'quiz' && b.bag[k] > 0).map(([k, it]) => btn(`${it.name} ×${b.bag[k]}`, it.desc, () => pickFor(it.t, target => ({ type: 'item', item: k, target }), items), it.t === 'dead' && !anyDead)), root);
      root();
    });
  }
  weak(e, el) { if (e.weak !== 1 || !el) return; const L = (FP.S.weak ||= {})[e.u.id] ||= []; if (!L.includes(el)) L.push(el); }
  weakText(x) { const w = FP.S.weak?.[x.id]; return w?.length ? ' · แพ้ ' + w.map(e => FP.ELEMENTS[e]).join(' ') : ''; }
  clearPick() { for (const o of this.map.values()) o.el.classList.remove('pickable'); }

  async fx(e) {
    const o = e.u && this.map.get(e.u);
    if (e.u && !this.rec) this.sync(e.u);
    /* สกิลของเรา: เก็บผลไว้ก่อน แล้วเล่นคัตซีนรวดเดียว */
    if (e.t === 'act' && e.u.side === 'ally' && !e.s.quiet && FP.SkillFx.on(e.s)) { this.rec = { e, ev: [], hp: e.u.hp }; if (o) o.el.classList.add('acting'); this.say(`${e.u.name}: ${e.s.name}`); return; }
    if (this.rec && e.t !== 'end') { if (e.t === 'dmg') this.weak(e, this.rec.e.s.burn?.el || this.rec.e.s.el); this.rec.ev.push(e); return; }
    if (this.rec) { const r = this.rec; this.rec = null; if (await FP.SkillFx.play(this, r)) { this.syncAll();
      const sum = new Map(); for (const x of r.ev) if (x.t === 'dmg' && FP.RIVAL?.[x.u.id]) sum.set(x.u, (sum.get(x.u) || 0) + x.n); // หลังคัตซีนสกิล โชว์คนที่เจ็บหนักสุดคนเดียว
      this.hurtDone = false; const top = [...sum].map(([u, n]) => ({ u, n })).sort((x, y) => x.u.hp / x.u.mhp - y.u.hp / y.u.mhp).find(x => this.hurtLine(x)); if (top) { this.hurt(top.u, this.hurtLine(top)); await FP.wait(900); } else await FP.wait(260); } else { this.act = r.e; this.syncAll(); for (const x of r.ev) await this.fx(x); } }
    if (e.t === 'act') {
      this.act = e; this.hurtDone = false; this.say(`${e.u.name}: ${e.s.name}`); o.el.classList.add('acting'); if (e.u.side === 'foe') await this.rivalCast(e);
      if (e.u.side === 'ally') this.panel.replaceChildren(FP.h('p', { class: 'turn' }, `${e.u.name} ใช้ ${e.s.name}`));
      this.syncAll(); if (e.u.side === 'ally') this.pose(e.u, !e.s.k || e.s.k === 'phys' ? 'wind' : 'charge'); await FP.wait(480); if (e.u.side === 'ally') this.pose(e.u, !e.s.k || e.s.k === 'phys' ? 'strike' : 'cast');
    }
    if (e.t === 'end') { this.syncAll(); await FP.wait(260); for (const x of this.map.values()) { x.el.classList.remove('acting'); this.pose(x.u); } this.say(''); }
    if (e.t === 'dmg') {
      this.pop(e.u, e.n ? String(e.n) : 'กันได้', 'd' + (e.crit ? ' crit' : ''));
      if (e.weak === 1) { this.pop(e.u, 'แพ้ทาง!', 'w'); this.weak(e, this.act?.s.el); }
      if (e.weak === -1) this.pop(e.u, 'ต้านทาน', 'r');
      FP.sfx(e.u.side === 'foe' ? 'hit' : 'hurt'); o.el.classList.remove('hit'); void o.el.offsetWidth; o.el.classList.add('hit'); if (e.n && e.u.side === 'ally') this.pose(e.u, 'hit'); const line = this.hurtLine(e); if (line) this.hurt(e.u, line); await FP.wait(line ? 900 : e.u.side === 'ally' ? 420 : 330); if (e.u.side === 'ally') this.pose(e.u, e.u.hp <= 0 ? 'kneel' : undefined);
    }
    if (e.t === 'heal' && e.n) { this.pop(e.u, '+' + e.n, 'h'); FP.sfx('heal'); await FP.wait(220); }
    if (e.t === 'mp') { this.pop(e.u, `สมาธิ ${e.n > 0 ? '+' : ''}${e.n}`, 'h'); await FP.wait(220); }
    if (e.t === 'spirit') { const im = FP.h('img', { class: 'spirit', alt: '', src: FP.sumSrc(FP.SKFX[e.z.id].sum).at(-1) }); o.el.append(im); this.say(`${FP.SKFX[e.z.id].summon.name}ออกมาช่วย${e.u.name}`); FP.sfx('up'); setTimeout(() => im.remove(), 1500); await FP.wait(620); }
    if (e.t === 'revive') { this.pop(e.u, 'ลุกขึ้นแล้ว!', 'h'); FP.sfx('up'); await FP.wait(400); }
    if (e.t === 'shield') { this.pop(e.u, 'โล่ ' + e.n, 'h'); await FP.wait(150); }
    if (e.t === 'status') { this.pop(e.u, FP.STATUS[e.name], FP.BAD.includes(e.name) ? 'r' : 'h'); await FP.wait(200); }
    if (e.t === 'burst') { this.syncAll(); FP.sfx('up'); if (FP.Set.fx === 'off') this.cutin(e.u, 'cast', FP.BURST[e.u.id].line, '', 1400); this.say(e.text); this.panel.replaceChildren(FP.h('p', { class: 'turn' }, `${FP.BURST[e.u.id].name}: ${e.text}`)); await FP.wait(1300); this.say(''); }
    if (e.t === 'miss') { this.pop(e.u, e.text || 'ไม่ติด', 'r'); await FP.wait(180); }
    if (e.t === 'guard') { this.pop(e.u, 'ตั้งรับ', 'h'); await FP.wait(250); }
    if (e.t === 'skip') { this.say(`${e.u.name} หลับอยู่`); await FP.wait(700); this.say(''); }
    if (e.t === 'ko') { await FP.wait(320); this.pose(e.u); }
    if (e.t === 'help') { this.cutin(e.who, 'cast', e.text, '', 1500); await FP.wait(1350); }
    if (e.t === 'note') { if (e.u) this.sync(e.u); this.say(e.text); await FP.wait(1100); this.say(''); }
    if (e.t === 'flee') { this.say('หนีออกมาได้'); await FP.wait(600); }
  }
  async special(b, title, text) { FP.sfx('crash'); await FP.UI.ask(title, text, ['รับทราบ']); }
  async phase(b, p) {
    if (b.bossUnit?.m.gimmick === 'last') {
      FP.sfx('crash'); this.syncAll();
      if (p === 2) return void await FP.UI.ask('คำถามที่ไม่มีใครตอบ', 'คาบสุดท้ายเลิกถามเรื่องในหนังสือ มันเริ่มถามเรื่องที่เกิดขึ้นในโรงเรียนนี้ คนที่เดินมาด้วยกันเท่านั้นถึงจะตอบได้', ['ถามมาเลย']);
      if (p === 3) return void await FP.UI.ask('ขออีกนาทีเดียว', 'เข็มนาฬิกาสั่นอยู่ที่ขีดสุดท้าย คนที่เราคืนคำขอให้มายืนข้างเราแล้ว ตีให้มันอ่อนแรงจนครูแพรตื่นขึ้นมาขานชื่อได้', ['สู้ต่อ']);
      FP.sfx('up'); this.el.classList.add('dawn'); return void await FP.UI.ask('15:30', 'ขานชื่อครบแล้ว ทุกคนอยู่ที่นี่จริง ๆ เชือกกริ่งใบที่หกห้อยลงมาตรงหน้า', ['ตีกริ่งพร้อมกัน']);
    }
    if (b.bossUnit?.m.gimmick === 'promise') { const u = b.bossUnit; FP.sfx('crash'); this.syncAll(); this.map.get(u).el.style.setProperty('--bc', FP.BURST.rice.col); this.map.get(u).el.classList.add('bursting'); this.cutin(u, 'cast', FP.BURST.rice.line, 'right', 1500); await FP.wait(1300); return void await FP.UI.ask('Burst: ขานชื่อ', 'ข้าวหอมเปลี่ยนร่าง เธอเรียกชื่อทุกคนที่เคยเดินมาด้วยกัน บางครั้งจะโจมตีสองทีติดกัน', ['รับไว้']); }
    if (b.bossUnit?.m.gimmick === 'names') {
      const hero = FP.CAST.hero.name; FP.sfx('crash'); this.syncAll();
      if (p === 2) return void await FP.UI.ask('คำเริ่มหายไป', 'บัตรคำปลิวออกจากลิ้นชัก บางคำในโจทย์จะว่างอยู่ช่วงแรก อ่านจากคำรอบข้าง หรือใช้สกิลตัดตัวเลือกเพื่อเปิดคำทันที', ['สู้ต่อ']);
      return await FP.UI.ask('บรรทัดที่ว่างอยู่', `ใบรายชื่อตกลงตรงหน้า บรรทัดสุดท้ายยังว่าง ถ้าเขียนชื่อ "${hero}" ลงไป เพื่อนทุกคนจะจำได้ แต่มอนสเตอร์ตัวใหญ่จะมองเห็น${hero}ตลอดไป แกล้งหลับหลอกพวกมันไม่ได้อีก`, [`เขียนชื่อ ${hero}`, 'มือยังสั่น ขอเวลา'], 1) === 0;
    }
    FP.sfx('crash'); this.syncAll();
    if (b.bossUnit?.m.gimmick === 'smile') return void await FP.UI.ask(p === 2 ? 'หน้ากากเริ่มร้าว' : 'หน้ากากแตก', p === 2 ? 'รอยยิ้มแยกออกเป็นสองซีก โคมไฟหรี่ลงครึ่งหนึ่ง พิธีกรหันไปเรียกเพื่อนของเราทีละคน ใครที่เราคุยจนเข้าใจกันจะไม่ลังเล' : 'หลังหน้ากากไม่มีหน้า มีแค่เสียงเด็กคนหนึ่งพูดซ้ำว่าอย่าเพิ่งกลับ มันรับความเสียหายเต็มแรงแล้ว และพิมพ์ดาวก้าวขึ้นมายืนข้างเรา', ['สู้ต่อ']);
    await FP.UI.ask(p === 2 ? 'ห้ามลอก!' : 'สิบนาทีสุดท้าย', p === 2 ? 'ผู้คุมสอบเดินลงจากเวที เวลาตอบสั้นลง และถามเพื่อนหรือใช้ยางลบไม่ได้ แต่สกิลช่วยตอบของแต่ละคนยังใช้ได้' : 'หน้าปัดนาฬิกาเริ่มร้าว ถามเพื่อนและใช้ยางลบได้อีกครั้ง แต่มันจะเก็บข้อสอบเป็นระยะ', ['สู้ต่อ']);
  }
  close() { FP.UI.pop(this.el); }
};
