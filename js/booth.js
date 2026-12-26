/* ซุ้มเกมในงานโรงเรียน: ปาลูกโป่ง บันไดใจกล้า จับคู่ความจำ และซุ้มแลกของ รางวัลเป็นตั๋ว (FP.S.fest.tix) */
FP.Booth = {
  PAIRS: [['H₂O', 'น้ำ'], ['NaCl', 'เกลือแกง'], ['CO₂', 'คาร์บอนไดออกไซด์'], ['Au', 'ทองคำ'], ['7 × 8', '56'], ['12²', '144'], ['√81', '9'], ['π', '3.14159...'], ['library', 'ห้องสมุด'], ['lantern', 'โคมไฟ'], ['festival', 'งานเทศกาล'], ['forget', 'ลืม'], ['ญี่ปุ่น', 'โตเกียว'], ['ฝรั่งเศส', 'ปารีส'], ['เกาหลีใต้', 'โซล'], ['อียิปต์', 'ไคโร'], ['พระอภัยมณี', 'สุนทรภู่'], ['แฮมเลต', 'เชกสเปียร์'], ['โมนาลิซา', 'ดา วินชี'], ['ราตรีประดับดาว', 'แวนโก๊ะ'], ['หัวใจ', 'สูบฉีดเลือด'], ['ปอด', 'แลกเปลี่ยนก๊าซ'], ['ไต', 'กรองของเสีย'], ['CPU', 'หน่วยประมวลผล']],
  q(lv) { const S = FP.S, sub = FP.pick(Object.keys(FP.SUBJECTS)); return this.now = FP.Quiz.make(sub, lv, S.used, FP.pick(FP.EDU[S.edu].bands[lv])); },
  page(title, sub) {
    const h = FP.h, body = h('div', { class: 'bbody' }), el = h('div', { class: 'modal booth', role: 'dialog', 'aria-label': title }, h('div', { class: 'box' }, h('h2', {}, title), h('p', { class: 'bsub' }, sub), body));
    let hot = []; FP.UI.push(el, { key: e => { const n = +(/^(?:Digit|Numpad)([1-4])$/.exec(e.code) || [])[1]; if (n && hot[n - 1] && !hot[n - 1].disabled && !e.repeat) { hot[n - 1].click(); return true; } } });
    return { el, body, sub: t => { el.querySelector('.bsub').textContent = t; }, hot: b => { hot = b; }, close: () => FP.UI.pop(el) };
  },
  opts(q, done) { return q.choices.map((c, i) => FP.h('button', { class: 'opt', onclick: e => done(i, e.currentTarget) }, FP.h('b', {}, 'กขคง'[i]), FP.h('span', {}, c))); },
  record(q, ok) { const S = FP.S, a = S.stats.sub[q.subject] ||= [0, 0]; a[1]++; if (ok) a[0]++; else S.wrong = [...S.wrong.filter(w => w.q !== q.text), { s: q.subject, q: q.text, a: q.choices[q.answer], n: q.note }].slice(-40); },
  async pay(n, text) {
    const F = FP.Fest.s; F.tix += n; FP.sfx(n ? 'up' : 'bad'); FP.save(); FP.HUD();
    await FP.UI.ask(n ? `ได้ตั๋ว ${n} ใบ!` : 'ไม่ได้ตั๋ว', [text, `มีตั๋วทั้งหมด ${F.tix} ใบ` + (FP.S.flags.kingReady ? '' : ` (ใช้ขึ้นเวที ${FP.Fest.NEED} ใบ)`)], ['ตกลง']);
  },

  /* 60 วินาที ตอบถูกแตกหนึ่งลูก ตอบผิดเสีย 4 วินาที · โหมดไม่จับเวลา: 8 ข้อ */
  pop() {
    return new Promise(res => {
      const h = FP.h, calm = FP.S.diff === 'calm', T = 60 * (calm ? 1 : FP.DIFF[FP.S.diff].time), P = this.page('ซุ้มปาลูกโป่ง', ''); let got = 0, asked = 0, t = T, prev = 0, fin = false, lock = false;
      const rack = h('div', { class: 'balloons', 'aria-hidden': 'true' }, Array.from({ length: 8 }, (_, i) => h('i', { style: `--c:${['#FF777E', '#FFB65C', '#63E2BE', '#BD9BFF'][i % 4]}` }))), bar = h('div', { class: 'timer' }, h('i')), qa = h('div', { class: 'qa' });
      P.body.append(rack, ...(calm ? [] : [bar]), qa);
      const end = async () => { if (fin) return; fin = true; P.close(); await this.pay(got, `ลูกโป่งแตก ${got} ลูก จาก ${asked} ข้อ`); res(); };
      const next = () => {
        if (fin) return; if (got >= 8 || (calm && asked >= 8)) return end(); lock = false; const q = this.q(FP.pick([1, 1, 2]));
        const B = this.opts(q, async (i, b) => {
          if (lock || fin) return; lock = true; asked++; const ok = i === q.answer; this.record(q, ok); b.classList.add(ok ? 'right' : 'wrong'); if (!ok) { B[q.answer].classList.add('right'); t -= 4; } else { rack.children[got].classList.add('pop'); got++; } FP.sfx(ok ? 'ok' : 'buzz');
          P.sub(`แตกแล้ว ${got} จาก 8 ลูก`); await FP.wait(ok ? 350 : 1100); next();
        });
        qa.replaceChildren(h('p', { class: 'qtext' }, q.text), h('div', { class: 'opts' }, B)); P.hot(B);
      };
      P.sub(calm ? 'ตอบ 8 ข้อ ถูกหนึ่งข้อแตกหนึ่งลูก' : 'ตอบถูกแตกหนึ่งลูก ตอบผิดเสียเวลา 4 วินาที'); next();
      const loop = now => { if (fin) return; if (prev && FP.UI.top?.el === P.el && !lock) t -= Math.min(.1, (now - prev) / 1000); prev = now; bar.firstChild.style.width = Math.max(0, t / T * 100) + '%'; if (t <= 0 && !lock) return end(); requestAnimationFrame(loop); };
      if (!calm) requestAnimationFrame(loop);
    });
  },

  /* ยิ่งขึ้นสูงตั๋วยิ่งเยอะ หยุดเมื่อไรก็ได้ ตอบผิดเหลือครึ่งเดียว */
  async ladder() {
    const h = FP.h, W = [1, 2, 4, 7, 10], P = this.page('ซุ้มบันไดใจกล้า', 'ตอบถูกขึ้นหนึ่งขั้น หยุดรับตั๋วเมื่อไรก็ได้ ตอบผิดเหลือตั๋วครึ่งเดียว'); let n = 0, out = 0, fell = false;
    const steps = () => h('ol', { class: 'steps' }, W.map((w, i) => h('li', { class: i < n ? 'on' : i === n ? 'now' : '' }, `${w} ใบ`)));
    while (n < 5) {
      const q = this.q(n < 2 ? 1 : n < 4 ? 2 : 3);
      const ok = await new Promise(r => { let once = false; const B = this.opts(q, async (i, b) => { if (once) return; once = true; b.classList.add(i === q.answer ? 'right' : 'wrong'); B[q.answer].classList.add('right'); FP.sfx(i === q.answer ? 'ok' : 'buzz'); this.record(q, i === q.answer); await FP.wait(i === q.answer ? 700 : 1500); r(i === q.answer); }); P.body.replaceChildren(steps(), h('p', { class: 'qtext' }, q.text), h('div', { class: 'opts' }, B)); P.hot(B); });
      if (!ok) { fell = true; out = Math.floor((n ? W[n - 1] : 0) / 2); break; }
      out = W[n++]; if (n === 5) break;
      const stop = await new Promise(r => { P.hot([]); P.body.replaceChildren(steps(), h('p', {}, `ตอนนี้ได้ ${out} ใบ ขั้นต่อไปได้ ${W[n]} ใบ ถ้าพลาดเหลือ ${Math.floor(out / 2)} ใบ`), h('div', { class: 'row' }, h('button', { class: 'main', onclick: () => r(false) }, 'ขึ้นต่อ'), h('button', { onclick: () => r(true) }, `หยุด รับ ${out} ใบ`))); FP.UI.focus(); });
      if (stop) break;
    }
    P.close(); await this.pay(out, fell ? 'ก้าวพลาด ตกลงมาครึ่งทาง' : n === 5 ? 'ขึ้นถึงยอดบันได!' : `หยุดที่ขั้น ${n} อย่างใจเย็น`);
  },

  /* เปิดไพ่จับคู่ 6 คู่ ใน 14 ครั้ง */
  pairs() {
    return new Promise(res => {
      const h = FP.h, P = this.page('ซุ้มจับคู่ความจำ', ''), set = FP.shuffle(this.PAIRS).slice(0, 6), C = FP.shuffle(set.flatMap((p, k) => p.map(t => ({ k, t })))); let open = [], got = 0, left = 14, busy = false;
      const say = () => P.sub(`จับคู่สิ่งที่คู่กัน เช่น H₂O กับ น้ำ · พบแล้ว ${got} จาก 6 คู่ · เปิดได้อีก ${left} ครั้ง`); say();
      const cards = C.map((c, i) => h('button', { class: 'mcard', 'data-k': c.k, 'aria-label': `ไพ่ใบที่ ${i + 1} คว่ำอยู่`, onclick: async e => {
        const b = e.currentTarget; if (busy || b.classList.contains('up')) return; b.classList.add('up'); b.textContent = c.t; b.setAttribute('aria-label', c.t); FP.sfx('tap'); open.push(b); if (open.length < 2) return;
        busy = true; left--; const [a, z] = open; open = [];
        if (a.dataset.k === z.dataset.k) { got++; a.classList.add('ok'); z.classList.add('ok'); FP.sfx('ok'); await FP.wait(300); }
        else { await FP.wait(950); for (const x of [a, z]) { x.classList.remove('up'); x.textContent = ''; x.setAttribute('aria-label', 'ไพ่คว่ำอยู่'); } }
        say(); busy = false; if (got === 6 || !left) { P.close(); await this.pay(got + (got === 6 && left >= 3 ? 2 : 0), got === 6 ? (left >= 3 ? 'ครบทุกคู่และเหลือครั้งเปิด ได้โบนัส 2 ใบ' : 'ครบทุกคู่!') : `พบ ${got} คู่`); res(); }
      } })); P.body.append(h('div', { class: 'mgrid' }, cards)); FP.UI.focus();
    });
  },

  async prize() {
    const F = FP.Fest.s, G = [['bread', 2], ['tea', 3], ['eraser', 4], ['balm', 5]];
    for (;;) {
      const keep = FP.S.flags.kingReady ? 0 : FP.Fest.NEED, i = await FP.UI.ask('ซุ้มแลกของรางวัล', `มีตั๋ว ${F.tix} ใบ` + (keep ? ` · เก็บไว้ขึ้นเวที ${keep} ใบด้วยนะ` : ''), [...G.map(([k, p]) => `${FP.ITEMS[k].name} (${p} ใบ)`), 'พอแล้ว'], 4); if (i === 4) return;
      const [k, p] = G[i]; if (F.tix < p) { FP.sfx('bad'); FP.UI.toast('ตั๋วไม่พอ'); continue; }
      F.tix -= p; FP.S.bag[k] = (FP.S.bag[k] || 0) + 1; FP.sfx('up'); FP.UI.toast(`ได้รับ ${FP.ITEMS[k].name}`); FP.save(); FP.HUD();
    }
  },
};
{
  const booth = (say, run) => async s => { await s.say('guest', FP.pick(say)); s.then(run); };
  Object.assign(FP.SCENES, {
    boothPop: booth(['มา ๆ ปาเลย! คำถามอยู่ในลูกโป่ง ตอบได้มันก็แตก', 'ลูกโป่งงานนี้เป่าไว้ตั้งแต่สิบปีก่อน ยังไม่แฟบเลย'], () => FP.Booth.pop()),
    boothLadder: booth(['ขึ้นสูงได้มาก ตกก็เจ็บมาก รู้จักพอไหมล่ะ', 'คนส่วนใหญ่ตกที่ขั้นสี่นะ'], () => FP.Booth.ladder()),
    boothPairs: booth(['ใครจำเก่งบ้าง... ฉันจำไม่ได้แล้วว่าฉันจำเก่งไหม', 'ไพ่พวกนี้คู่กันมาตลอด อย่าจับมันแยกล่ะ'], () => FP.Booth.pairs()),
    boothPrize: booth(['แลกอะไรดี ของใหม่ทุกคืน แต่เหมือนเดิมทุกคืน'], () => FP.Booth.prize()),
  });
}
