/* ตัวเล่นคัตซีน */
FP.LOST = { lost: true }; FP.LEFT = { left: true };
/* จอแนวตั้งเห็นภาพไม่เต็มความกว้าง ให้กล้องเลื่อนจากจุดแรกไปจุดสำคัญ (% แนวนอน) */
FP.CG_PAN = { cg_01: [0, 86], cg_02: [0, 84], cg_03: [0, 90], cg_04: [19, 91], cg_05: [0, 50], cg_06: [4, 88], cg_07: [88, 50], cg_08: [0, 72], cg_09: [30, 74], cg_10: [0, 55], cg_11: [88, 52], cg_12: [17, 96], cg_13: [4, 56], cg_14: [0, 100], cg_15: [0, 100], cg_16: [22, 34], cg_17: [4, 72], cg_18: [0, 80], cg_19: [10, 60], cg_20: [90, 20], cg_21: [20, 60], cg_22: [20, 60], cg_23: [6, 60], cg_23b: [6, 60], cg_24: [0, 96], cg_25: [0, 100], cg_26: [10, 96], cg_27: [20, 52], cg_28: [0, 80], cg_29: [0, 56], cg_30: [0, 58], cg_31: [0, 46], cg_32: [6, 71], cg_33: [100, 8], cg_34: [0, 84], cg_35: [8, 98], cg_36: [28, 62], cg_37: [6, 100], cg_38: [0, 50], cg_39: [2, 50] };
FP.Scene = {
  async play(name) {
    const prev = FP.mode; FP.mode = 'scene'; FP.keys.clear();
    const el = FP.h('div', { class: 'scene' }), art = FP.h('div', { class: 'cg' }), who = FP.h('div', { class: 'who' }), text = FP.h('p', { class: 'say' }), face = FP.h('div', { class: 'face' });
    const next = FP.h('button', { class: 'next', onclick: () => advance() }, 'ต่อไป');
    const skipB = FP.h('button', { class: 'skip', onclick: () => { s.skipping = true; advance(); advance(); } }, 'ข้ามฉากนี้');
    const box = FP.h('div', { class: 'dialog', onclick: e => { if (e.target.tagName !== 'BUTTON') advance(); } }, face, FP.h('div', { class: 'words' }, who, text), next);
    el.append(art, box, skipB); box.hidden = true;
    let resolve = null, full = null, timer = 0, after = null;
    const advance = () => {
      if (full) { clearInterval(timer); text.textContent = full; full = null; if (!s.skipping) return; }
      const r = resolve; resolve = null; r?.();
    };
    const key = e => { if (['Enter', 'Space', 'KeyZ'].includes(e.code)) { if (!e.repeat) advance(); return true; } };
    FP.UI.push(el, { key, focus: next });
    const line = (name, id, t) => new Promise(done => {
      if (s.skipping) return done();
      box.hidden = false; who.textContent = name || ''; who.hidden = !name; box.classList.toggle('narr', !name);
      face.replaceChildren(...(id && FP.ART['port_' + id] ? [FP.Art.el('port_' + id, name)] : id && FP.ART['foe_' + id] ? [FP.Art.el('foe_' + id, name)] : [])); face.hidden = !face.children.length; box.classList.toggle('has', !face.hidden); face.firstChild?.classList.toggle('foe', !FP.ART['port_' + id]);
      resolve = done; full = t; text.textContent = '';
      const seg = [...new Intl.Segmenter('th', { granularity: 'grapheme' }).segment(t)].map(x => x.segment);
      if (FP.calmMotion || FP.Set.text === 0) { text.textContent = t; full = null; return; }
      let i = 0; timer = setInterval(() => { i += 1; text.textContent = seg.slice(0, i).join(''); if (i >= seg.length) { clearInterval(timer); full = null; } }, 24 * FP.Set.text);
    });
    const s = {
      skipping: false,
      say(id, t) { if (id === 'khunOrMai') id = FP.S.party.some(c => c.id === 'khun') ? 'khun' : 'mai'; return line(FP.CAST[id].name, id, t); },
      narr: t => line('', null, t),
      async cg(id) { el.classList.add('full'); FP.Music.cg = id; const im = FP.Art.el(id, null, true), pan = FP.CG_PAN[id]; if (pan) im.style.cssText = `--a:${pan[0]}%;--b:${pan[1]}%`; art.replaceChildren(im); if (!s.skipping) await FP.sleep(150); },
      async black() { el.classList.add('full'); art.replaceChildren(); box.hidden = true; if (!s.skipping) await FP.sleep(500); },
      async shake() { if (FP.calmMotion || s.skipping) return; el.classList.add('shake'); await FP.sleep(400); el.classList.remove('shake'); },
      sfx: n => { if (!s.skipping) FP.sfx(n); }, wait: ms => s.skipping ? null : FP.sleep(ms),
      async choice(q, opts) { s.skipping = false; return FP.UI.ask(q, null, opts, opts.length - 1); },
      async faculty(id) { s.skipping = false; box.hidden = true; const c = FP.S.party.find(p => p.id === id), r = await FP.UI.faculty(id, c.name); Object.assign(c, FP.Char.make(id, c.name, r.fac)); await FP.Grow.open(id); FP.UI.focus(next); },
      async join(id) {
        if ([...FP.S.party, ...FP.S.bench || []].some(c => c.id === id)) return;
        s.skipping = false; box.hidden = true; const n = FP.CHARS[id].name, r = await FP.UI.faculty(id, n);
        if (FP.S.party.length > 3) { (FP.S.bench ||= []).push(FP.Char.make(id, n, r.fac)); FP.sfx('up'); FP.UI.focus(next); return line('', null, `${n} เข้าร่วมทีม! คณะ${FP.FACULTIES[r.fac].name} เริ่มที่ Lv 1 ทีมเต็ม 4 คนแล้ว ${n}จึงเป็นตัวสำรอง สลับตัวได้ในเมนู หน้าทีม`); }
        FP.S.party.push(FP.Char.make(id, n, r.fac)); // เพื่อนใหม่เริ่ม Lv 1 เสมอ แล้วได้ EXP เพิ่มจนตามทัน
        FP.sfx('up'); FP.UI.focus(next); await line('', null, `${n} เข้าร่วมทีม! คณะ${FP.FACULTIES[r.fac].name} เริ่มที่ Lv 1 และจะได้ EXP เพิ่มจนกว่าจะตามคุณทัน`); await FP.Grow.open(id); FP.UI.focus(next);
      },
      async fight(group, opt = {}) { s.skipping = false; box.hidden = true; const r = await FP.startBattle(group, { noFlee: true, ...opt }); if (!r.won) throw FP.LOST; FP.mode = 'scene'; FP.UI.focus(next); return true; },
      /* ดวลตัวต่อตัว: เลือกตัวแทนหนึ่งคน แพ้แล้วไม่จบเกม */
      async duel(foe, title) {
        s.skipping = false; box.hidden = true; const P = FP.S.party, ok = P.length > 1 ? await FP.UI.ask(title, `${FP.MONSTERS[foe].name}ขอดวลชิงตอบแบบตัวต่อตัว ส่งใครขึ้นสู้ดี แพ้ก็ลองใหม่ได้ ไม่เสียอะไร`, P.map(c => `${c.name} · ${FP.FACULTIES[c.fac].name} Lv ${c.lv}`)) : 0;
        FP.heal(); const r = await FP.startBattle([foe], { noFlee: true, soft: true, only: [P[ok].id] }); FP.heal(); FP.mode = 'scene'; FP.UI.focus(next); return r.won && P[ok].id;
      },
      leave(f) { after = f; throw FP.LEFT; }, // ออกจากฉากโดยยังไม่นับว่าผ่านเหตุการณ์
      then(f) { after = f; },
    };
    let ok = true, left = false;
    try { await FP.SCENES[name](s); } catch (e) { if (e === FP.LEFT) left = true; else if (e !== FP.LOST) { FP.UI.pop(el); FP.mode = 'world'; throw e; } ok = false; }
    clearInterval(timer); FP.UI.pop(el); FP.Music.cg = null;
    if (ok || left) { FP.mode = prev === 'title' ? 'world' : prev; if (after) after(); }
    return ok;
  },
  /* ข้อความสั้นบนแผนที่ */
  async lines(L) { FP.SCENES._tmp = async s => { for (const t of L) await s.narr(t); }; return this.play('_tmp'); },
};
