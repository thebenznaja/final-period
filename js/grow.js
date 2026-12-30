/* หน้าอัปเกรด: ลงแต้มสเตตัสและแต้มสกิลเอง ใช้ทั้งในเมนู ตอนเพื่อนเข้าทีม และหลังเลเวลขึ้น */
FP.Grow = {
  who: 0,
  left: c => FP.Char.sp(c) + FP.Char.pts(c),
  /* แต้มที่ใช้ได้จริงตอนนี้ (ไม่นับแต้มสกิลที่ยังไม่มีอะไรให้เรียน) */
  ready: c => FP.Char.pts(c) > 0 || FP.Char.tree(c.fac).some(s => FP.Char.next(c, s)?.ok) || Object.keys(FP.Burst.UP).some(k => FP.Burst.next(c, k)?.ok),
  any: () => FP.S.party.some(c => FP.Grow.ready(c)),
  group: s => s.do ? 'ช่วยตอบคำถาม' : s.job ? 'ท่าขั้น 2' : s.summon ? 'ท่าอัญเชิญ' : s.k === 'phys' || s.k === 'mag' ? 'ท่าโจมตี' : 'ท่าช่วยทีม',
  AIM: { foe: 'ศัตรู 1 ตัว', foes: 'ศัตรูทุกตัว', ally: 'เพื่อน 1 คน', allies: 'ทั้งทีม', self: 'ตัวเอง', dead: 'เพื่อนที่ล้ม' },
  HELP: { hp: 'เลือดสูงสุด', mp: 'ใช้สกิลได้มากขึ้น', str: 'พลังโจมตีทางกาย', mag: 'พลังเวทและการรักษา', def: 'กันการโจมตีทางกาย และเพิ่มโล่', res: 'กันเวท', wit: 'มีเวลาตอบเพิ่ม และคริติคอลบ่อยขึ้น' },
  body(redo) {
    const h = FP.h, S = FP.S, C = FP.Char, G = FP.GROW; this.who = Math.min(this.who, S.party.length - 1); const c = S.party[this.who], st = C.stats(c), sp = C.sp(c), pt = C.pts(c), atk = FP.FACULTIES[c.fac].atk;
    const U = this.undo ||= {}; U[c.id] ||= JSON.stringify([c.sk, c.pt, c.hp, c.mp, c.bu || null]); const did = U[c.id] !== JSON.stringify([c.sk, c.pt, c.hp, c.mp, c.bu || null]);
    const hit = (f, id) => () => { if (!f()) return; FP.sfx('up'); redo(id); };
    const who = S.party.length > 1 ? h('div', { class: 'gwho' }, S.party.map((x, i) => h('button', { 'aria-pressed': String(i === this.who), onclick: () => { this.who = i; FP.sfx('tap'); redo(); } }, x.name, this.ready(x) ? h('span', { class: 'dot', 'aria-label': 'มีแต้มเหลือ' }) : null))) : null;
    const top = h('div', { class: 'gtop' }, h('div', { class: 'cface' }, FP.Art.el('port_' + c.id, c.name)), h('div', {}, h('h3', {}, c.name), h('p', {}, `Lv ${c.lv} · ${FP.Job.title(c)}`),
      h('p', { class: 'gpts' }, h('span', {}, 'แต้มสเตตัส ', h('b', {}, String(pt))), h('span', {}, 'แต้มสกิล ', h('b', {}, String(sp)))),
      h('p', { class: 'off' }, `ขึ้น 1 เลเวล ได้แต้มสเตตัส ${G.pt} และแต้มสกิล ${G.sp}`),
      h('div', { class: 'row' }, h('button', { id: 'gauto', disabled: !this.ready(c), onclick: hit(() => { C.auto(c); return true; }, 'gauto') }, 'ลงแต้มให้อัตโนมัติ'), h('button', { id: 'gundo', disabled: !did, onclick: () => { let bu; [c.sk, c.pt, c.hp, c.mp, bu] = JSON.parse(U[c.id]); if (bu) c.bu = bu; FP.sfx('tap'); redo('gundo'); } }, 'ย้อนที่เพิ่งลง'))));
    const stats = h('section', { class: 'gsec' }, h('h3', {}, 'สเตตัส'), h('div', { class: 'gstats' }, Object.keys(FP.STATS).map(k => h('div', {}, h('b', {}, FP.STATS[k], k === atk ? h('em', {}, 'ค่าโจมตีหลัก') : null), h('strong', {}, String(st[k])), h('small', {}, this.HELP[k]),
      h('button', { id: 'gs-' + k, disabled: pt < 1, 'aria-label': `เพิ่ม${FP.STATS[k]} ${G.step[k]}`, onclick: hit(() => C.add(c, k), 'gs-' + k) }, '+' + G.step[k])))));
    const T = C.tree(c.fac), secs = ['ท่าขั้น 2', 'ท่าโจมตี', 'ท่าช่วยทีม', 'ท่าอัญเชิญ', 'ช่วยตอบคำถาม'].sort((a, b) => c.job ? 0 : (a === 'ท่าขั้น 2') - (b === 'ท่าขั้น 2')).map(g => h('section', { class: 'gsec' }, h('h3', {}, g), g === 'ท่าขั้น 2' ? h('p', { class: 'off' }, c.job ? `${FP.JOB2[c.fac].name}: ${FP.JOB2[c.fac].pass} · ทุกท่าเรียกบุคคลที่อัปไว้ออกมาทั้งหมด (ตอนนี้ ${FP.Job.sums(c).length} คน)` : `ถึง Lv ${FP.Job.LV} แล้วไปสอบเลื่อนขั้นที่ดาดฟ้า จะได้เป็น${FP.JOB2[c.fac].name}`) : null, h('div', { class: 'gcards' }, T.filter(s => this.group(s) === g).map(s => this.card(c, s, hit)))));
    return [who, top, stats, this.burst(c, hit), ...secs].filter(Boolean);
  },
  /* แขนง Burst: เปิดหลังผ่านบทเดี่ยวในด่าน 4 */
  burst(c, hit) {
    const h = FP.h, B = FP.BURST[c.id], U = FP.Burst; if (!B || (!c.bu && !FP.S.flags.act4)) return null;
    return h('section', { class: 'gsec gburst', style: `--bc:${B.col}` }, c.bu ? h('img', { class: 'gbimg', src: `assets/burst_${c.id}.webp`, alt: `${c.name}ในร่าง Burst`, draggable: 'false' }) : null, h('h3', {}, 'Burst: ' + (c.bu ? B.name : '???')), h('p', { class: 'off' }, c.bu ? `แถบเต็มแล้วเปลี่ยนร่าง ${U.TURN + c.bu.long} ตา สกิลทุกท่าแรงขึ้นหนึ่งขั้น · ${B.eff} · ท่าปิด "${B.end}" ${B.fin}` : `ปลดล็อกจากบทเดี่ยวของ${c.name}`),
      c.bu ? h('div', { class: 'gcards' }, Object.entries(U.UP).map(([k, [name, desc]]) => { const r = c.bu[k], n = U.next(c, k), label = !n ? 'เต็มขั้นแล้ว' : c.lv < n.lv ? `ต้อง Lv ${n.lv}` : `เพิ่มเป็นขั้น ${n.r} · ${n.cost} แต้ม`;
        return h('div', { class: 'gcard' + (r ? ' on' : '') }, h('h4', {}, name), h('span', { class: 'pips', role: 'img', 'aria-label': `ขั้น ${r} จาก 2` }, [0, 1].map(i => h('i', { class: i < r ? 'on' : '' }))), h('p', {}, desc), n ? h('button', { id: 'gb-' + k, class: n.ok ? 'main' : '', disabled: !n.ok, 'aria-label': `${name} ${label}`, onclick: hit(() => U.learn(c, k), 'gb-' + k) }, label) : h('p', { class: 'done' }, label)); })) : null);
  },
  card(c, s, hit) {
    const h = FP.h, C = FP.Char, r = C.rank(c, s), n = C.next(c, s), max = C.max(s, c), now = C.at(s, Math.max(1, r));
    const label = !n ? (max > 1 ? 'เต็มขั้นแล้ว' : 'ใช้ได้แล้ว') : n.lock ? n.lock : c.lv < n.lv ? `ต้อง Lv ${n.lv}` : (r ? `เพิ่มเป็นขั้น ${n.r}` : 'เรียน') + ` · ${n.cost} แต้ม`;
    const up = r && n ? (C.scaled(s) ? 'ขั้นถัดไป: แรงขึ้น 20%' : `ขั้นถัดไป: ใช้สมาธิ ${C.at(s, n.r).mp}`) : null;
    return h('div', { class: 'gcard' + (r ? ' on' : '') }, h('h4', {}, s.name), max > 1 ? h('span', { class: 'pips', role: 'img', 'aria-label': `ขั้น ${r} จาก ${max}` }, Array.from({ length: max }, (_, i) => h('i', { class: i < r ? 'on' : '' }))) : null,
      h('p', { class: 'meta' }, `Lv ${s.lv} · สมาธิ ${now.mp}` + (s.t ? ' · ' + this.AIM[s.t] : '') + (s.el ? ' · ธาตุ' + FP.ELEMENTS[s.el] : '')), h('p', {}, s.desc), up ? h('p', { class: 'good' }, up) : null,
      n ? h('button', { id: 'gk-' + s.id, class: n.ok ? 'main' : '', disabled: !n.ok, 'aria-label': `${s.name} ${label}`, onclick: hit(() => C.learn(c, s), 'gk-' + s.id) }, label) : h('p', { class: 'done' }, label));
  },
  /* เปิดเป็นหน้าเต็ม คืน Promise เมื่อปิด */
  open(id) {
    return new Promise(done => {
      const h = FP.h, S = FP.S; this.undo = {}; this.who = Math.max(0, S.party.findIndex(c => c.id === id));
      const el = h('div', { class: 'page menu grow', role: 'dialog', 'aria-label': 'อัปเกรด' }), body = h('div', { class: 'mbody' }), end = () => { FP.sfx('tap'); FP.UI.pop(el); FP.save(); done(); };
      const draw = f => { const y = el.scrollTop; body.replaceChildren(...this.body(draw)); el.scrollTop = f ? y : 0; this.focus(f, close); };
      const close = h('button', { class: 'close main', onclick: end }, 'เสร็จแล้ว'); el.append(h('nav', {}, h('b', {}, 'อัปเกรด'), close), body); FP.UI.push(el, { cancel: end }); draw();
    });
  },
  focus(f, or) { const b = f && FP.$(f); (b && !b.disabled ? b : or)?.focus({ preventScroll: true }); },
};
