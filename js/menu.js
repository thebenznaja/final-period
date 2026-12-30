/* เมนู ร้านค้า โต๊ะเซฟ และหน้าสรุป */
FP.Menu = {
  open(tab = 'team') {
    if (FP.UI.top || FP.mode !== 'world') return;
    FP.sfx('tap'); FP.keys.clear(); FP.Grow.undo = {};
    const el = FP.h('div', { class: 'page menu', role: 'dialog', 'aria-label': 'เมนู' }), body = FP.h('div', { class: 'mbody' });
    const close = () => { FP.UI.pop(el); FP.HUD(); FP.save(); };
    const tabs = { team: 'ทีม', up: 'อัปเกรด', items: 'ไอเทม', gear: 'อุปกรณ์', ...(FP.S.flags.act3 && { clues: 'เบาะแส' }), notes: 'สมุดทบทวน', set: 'ตั้งค่า' };
    const nav = FP.h('nav', {});
    const show = (t, f) => { const y = el.scrollTop; nav.replaceChildren(...Object.entries(tabs).map(([k, n]) => FP.h('button', { 'aria-pressed': String(k === t), onclick: () => { FP.sfx('tap'); show(k); } }, n, k === 'up' && FP.Grow.any() ? FP.h('span', { class: 'dot', 'aria-label': 'มีแต้มเหลือ' }) : null)), FP.h('button', { class: 'close', onclick: close }, 'ปิด')); body.replaceChildren(...[this[t](f => show(t, f))].flat()); el.scrollTop = f ? y : 0; if (f) FP.Grow.focus(f, nav.querySelector('[aria-pressed=true]')); else FP.UI.focus(nav.querySelector('[aria-pressed=true]')); };
    el.append(nav, body); FP.UI.push(el, { cancel: close }); show(tab);
  },
  card(c, ...extra) {
    const s = FP.Char.stats(c), f = FP.FACULTIES[c.fac], h = FP.h;
    return h('section', { class: 'cc' }, h('div', { class: 'cface' }, FP.Art.el('port_' + c.id, c.name)),
      h('div', {}, h('h3', {}, c.name), h('p', {}, `Lv ${c.lv} · ${f.name}`),
        h('div', { class: 'kv' }, h('span', {}, h('i', { class: 'ic ic-hp' }), ' เลือด'), FP.UI.bar('hp', c.hp, s.hp, 'เลือด'), h('b', {}, `${c.hp}/${s.hp}`), h('span', {}, h('i', { class: 'ic ic-mp' }), ' สมาธิ'), FP.UI.bar('mp', c.mp, s.mp, 'สมาธิ'), h('b', {}, `${c.mp}/${s.mp}`), h('span', {}, 'EXP'), FP.UI.bar('st', c.exp, FP.Char.need(c.lv), 'EXP'), h('b', {}, `${c.exp}/${FP.Char.need(c.lv)}`)), extra));
  },
  clues() {
    const h = FP.h, L = FP.Lib;
    return [h('p', {}, `เก็บได้ ${L.n} จาก ${L.ALL.length} ชิ้น · ใครทำให้${FP.CAST.hero.name}ไม่มีชื่อ`), ...L.ALL.map(k => { const c = FP.CLUES[k], on = L.has(k); return h('div', { class: 'note clue' + (on ? '' : ' off') }, h('small', {}, on ? c.who === '?' ? 'ยังไม่รู้ว่าใคร' : 'ชี้ไปที่ ' + L.hero(c.who) : 'ยังไม่พบ'), h('b', {}, on ? c.name : '???'), on ? h('p', {}, L.hero(c.text)) : null); })];
  },
  /* สลับตัวสำรองกับคนในทีม (ตัวเอกออกไม่ได้) */
  bench(redo) {
    const h = FP.h, S = FP.S; if (!S.bench?.length || S.solo) return []; const top = S.flags.act4 && !S.flags.cleared4 ? 'หัวหน้าทีม' : 'ตัวเอก';
    return [h('h3', {}, 'ตัวสำรอง'), h('p', {}, `${top}ออกจากทีมไม่ได้ · ตัวสำรองได้ EXP 70%`), ...S.bench.map((c, i) => this.card(c, h('button', { onclick: async () => {
      const P = S.party.slice(1), k = await FP.UI.ask('สลับตัว', `ให้${c.name}ลงแทนใคร`, [...P.map(x => `${x.name} Lv ${x.lv}`), 'ยกเลิก'], P.length); if (k === P.length) return;
      S.bench[i] = P[k]; S.party[k + 1] = c; FP.sfx('up'); FP.save(); redo();
    } }, 'สลับลงทีม')))];
  },
  team(redo) {
    const h = FP.h;
    return [...FP.S.party.map((c, i) => {
      const s = FP.Char.stats(c), n = FP.Grow.left(c);
      return this.card(c, h('p', {}, ['str', 'mag', 'def', 'res', 'wit'].map(k => `${FP.STATS[k]} ${s[k]}`).join(' · ')),
        h('ul', { class: 'sk' }, FP.Char.known(c).map(k => h('li', {}, k.do ? h('em', {}, 'ช่วยตอบ ') : null, h('b', {}, k.name), k.rank > 1 ? ` ขั้น ${k.rank}` : '', ` สมาธิ ${k.mp} · ${k.desc}`))),
        h('button', { class: FP.Grow.ready(c) ? 'main' : '', onclick: async () => { await FP.Grow.open(c.id); redo(); } }, FP.Grow.ready(c) ? `อัปเกรด (เหลือ ${n} แต้ม)` : 'ดูสกิลทั้งหมด'));
    }), ...this.bench(redo)];
  },
  up(redo) { return FP.Grow.body(redo); },
  items(redo) {
    const h = FP.h, S = FP.S;
    const rows = Object.entries(FP.ITEMS).filter(([k, it]) => !it.from || S.bag[k] || S.flags[it.from]).map(([k, it]) => h('div', { class: 'irow' }, h('div', {}, h('b', {}, `${it.name} ×${S.bag[k] || 0}`), h('span', {}, it.desc)),
      it.t === 'quiz' ? null : h('button', { disabled: !(S.bag[k] > 0), onclick: async () => {
        const L = S.party.filter(c => it.t === 'dead' ? c.hp <= 0 : c.hp > 0); if (!L.length) return FP.UI.toast('ยังไม่มีใครล้ม');
        const i = await FP.UI.ask('ใช้ ' + it.name, 'ใช้กับใคร', [...L.map(c => c.name), 'ยกเลิก'], L.length); if (i === L.length) return;
        const c = L[i], s = FP.Char.stats(c); S.bag[k]--;
        if (it.revive) c.hp = Math.round(s.hp * it.revive); if (it.hp) c.hp = Math.min(s.hp, c.hp + it.hp); if (it.mp) c.mp = Math.min(s.mp, c.mp + it.mp); FP.sfx('heal'); redo();
      } }, 'ใช้')));
    return [h('p', {}, `เงิน ${S.coins} บาท`), ...rows];
  },
  gear(redo) {
    const h = FP.h, S = FP.S;
    return [h('p', {}, 'ใส่ได้คนละ 1 ชิ้น'), ...[...S.party, ...S.solo ? [] : S.bench || []].map(c => h('div', { class: 'irow' }, h('div', {}, h('b', {}, c.name), h('span', {}, c.eq ? `${FP.EQUIPS[c.eq].name} (${FP.EQUIPS[c.eq].desc})` : 'ยังไม่ได้ใส่อะไร')),
      h('button', { disabled: !c.eq && !S.gear.length, onclick: async () => {
        const L = [...new Set(S.gear)], i = await FP.UI.ask('อุปกรณ์ของ ' + c.name, 'เลือกชิ้นที่จะใส่', [...L.map(g => `${FP.EQUIPS[g].name} ${FP.EQUIPS[g].desc}`), c.eq ? 'ถอดออก' : 'ยกเลิก'], L.length);
        const old = c.eq; if (i === L.length && !old) return;
        if (i < L.length) { S.gear.splice(S.gear.indexOf(L[i]), 1); c.eq = L[i]; } else c.eq = null;
        if (old) S.gear.push(old); const s = FP.Char.stats(c); c.hp = Math.min(c.hp, s.hp); c.mp = Math.min(c.mp, s.mp); FP.sfx('tap'); redo();
      } }, 'เปลี่ยน'))), S.gear.length ? h('p', {}, 'ในกระเป๋า: ' + S.gear.map(g => FP.EQUIPS[g].name).join(', ')) : null].filter(Boolean);
  },
  notes() {
    const h = FP.h, W = FP.S.wrong;
    return W.length ? [h('p', {}, `ข้อที่เคยพลาด ${W.length} ข้อล่าสุด`), ...[...W].reverse().map(w => h('div', { class: 'note' }, h('small', {}, FP.SUBJECTS[w.s].name), h('p', {}, w.q), h('b', {}, w.a), w.n ? h('span', {}, w.n) : null))] : [h('p', {}, 'ยังไม่มีข้อที่ตอบพลาด ข้อที่พลาดจะมาอยู่ที่นี่พร้อมเฉลย')];
  },
  set(redo) {
    const h = FP.h, S = FP.S, pick = (name, cur, opts, fn) => h('fieldset', {}, h('legend', {}, name), opts.map(([v, l, d]) => h('button', { 'aria-pressed': String(v === cur), title: d, onclick: () => { fn(v); FP.saveSet(); FP.sfx('tap'); redo(); } }, l)));
    const out = [S ? pick('ความยากของคำถามและศัตรู', S.edu, Object.entries(FP.EDU).map(([k, d]) => [k, d.name, d.desc]), v => S.edu = v) : null, S ? h('p', {}, FP.EDU[S.edu].desc) : null, S ? pick('เวลาตอบ', S.diff, Object.entries(FP.DIFF).map(([k, d]) => [k, d.name, d.desc]), v => S.diff = v) : null, S ? h('p', {}, FP.DIFF[S.diff].desc) : null,
      pick('เพลง', FP.Set.music, [[true, 'ดัง'], [.4, 'เบา'], [false, 'ปิด']], v => { FP.Set.music = v; FP.Music.duck(0); }),
      pick('เสียงเอฟเฟกต์', FP.Set.sound, [[true, 'เปิด'], [false, 'ปิด']], v => FP.Set.sound = v),
      pick('ความเร็วตัวหนังสือ', FP.Set.text, [[1.4, 'ช้า'], [1, 'ปกติ'], [.4, 'เร็ว'], [0, 'ทันที']], v => FP.Set.text = v),
      pick('ความเร็วฉากต่อสู้', FP.Set.speed, [[1, 'ปกติ'], [.55, 'เร็ว']], v => FP.Set.speed = v),
      pick('คัตซีนสกิล', FP.Set.fx, [['auto', 'เต็มครั้งแรก', 'ครั้งต่อไปเล่นแบบสั้น'], ['full', 'เต็มทุกครั้ง'], ['short', 'แบบสั้น'], ['off', 'ปิด']], v => FP.Set.fx = v),
      pick('แสงวาบและจอสั่น', FP.Set.calm, [[false, 'ปกติ'], [true, 'ลดลง']], v => FP.Set.calm = v)];
    if (S) {
      const ta = h('textarea', { id: 'savecode', rows: 3, 'aria-label': 'รหัสเซฟ', placeholder: 'วางรหัสเซฟที่นี่เพื่อโหลด' });
      out.push(h('fieldset', {}, h('legend', {}, 'ย้ายเซฟไปเครื่องอื่น'), h('button', { onclick: () => { ta.value = FP.encode(S); ta.select(); navigator.clipboard?.writeText(ta.value).then(() => FP.UI.toast('คัดลอกรหัสเซฟแล้ว'), () => FP.UI.toast('กดคัดลอกจากช่องด้านล่าง')); } }, 'คัดลอกรหัสเซฟ'),
        h('button', { onclick: () => { const s = FP.decode(ta.value); if (!s) return FP.UI.toast('รหัสเซฟไม่ถูกต้อง'); FP.UI.stack.slice().forEach(l => FP.UI.pop(l.el)); FP.resume(s); } }, 'โหลดจากรหัส'), ta),
        h('button', { onclick: async () => { if (await FP.UI.ask('กลับหน้าแรก', 'เกมบันทึกให้แล้ว', ['กลับหน้าแรก', 'เล่นต่อ'], 1) === 0) { FP.save(); FP.UI.stack.slice().forEach(l => FP.UI.pop(l.el)); FP.title(); } } }, 'กลับหน้าแรก'));
    }
    out.push(h('p', { class: 'credit' }, 'เอฟเฟกต์ใช้พื้นผิวจาก Kenney Particle Pack (CC0) และไอคอนจาก ', h('a', { href: 'https://game-icons.net', target: '_blank', rel: 'noopener' }, 'game-icons.net'), ' โดย Lorc, Delapouite และผู้ร่วมสร้าง (CC BY 3.0) ปรับสีและเส้นขอบเพิ่ม เพลงจาก OpenGameArt (CC0) โดย Juhani Junkala (SubspaceAudio), CleytonKauffman, MintoDog, RandomMind และ Robin Lamb'));
    return out.filter(Boolean);
  },
  async desk(name) {
    const S = FP.S, i = await FP.UI.ask(name, 'ฟุบหลับสักงีบ ฟื้นเลือดและสมาธิเต็ม บันทึกเกม แต่มอนสเตอร์ที่เคยปราบจะกลับมาเดินใหม่', ['งีบหลับ', 'ล้างแต้มอัปใหม่', 'ยังก่อน'], 2);
    if (i === 0) {
      FP.heal(); S.killed = Object.fromEntries(Object.entries(S.killed).filter(([, v]) => v === 2)); S.respawn = { map: S.map, x: S.x, y: S.y };
      await FP.fade(async () => { FP.sfx('heal'); await FP.World.enter(S.map, null, [S.x, S.y]); }); FP.UI.toast('พักเต็มอิ่ม บันทึกแล้ว');
    }
    if (i === 1) {
      const k = await FP.UI.ask('ล้างแต้มอัปใหม่', 'คืนแต้มสกิลและแต้มสเตตัสทั้งหมดให้ลงใหม่ ไม่เสียอะไร คณะยังเป็นคณะเดิม', [...S.party.map(c => `${c.name} (${FP.FACULTIES[c.fac].name})`), 'ยกเลิก'], S.party.length); if (k === S.party.length) return;
      FP.Char.reset(S.party[k]); FP.save(); await FP.Grow.open(S.party[k].id);
    }
  },
  shop() {
    const S = FP.S, h = FP.h, el = h('div', { class: 'page menu', role: 'dialog', 'aria-label': 'สหกรณ์' }), body = h('div', { class: 'mbody' });
    const close = () => { FP.UI.pop(el); FP.save(); FP.HUD(); };
    const on = it => !it.from || S.flags[it.from], gear = ['pen', 'ruler', 'jacket', 'glasses', ...Object.keys(FP.EQUIPS).filter(k => FP.EQUIPS[k].from)].filter(k => on(FP.EQUIPS[k]));
    const draw = f => {
      body.replaceChildren(h('p', {}, `มีเงิน ${S.coins} บาท`), ...Object.entries(FP.ITEMS).filter(([, it]) => on(it)).map(([k, it]) => row(it, S.bag[k] || 0, () => S.bag[k] = (S.bag[k] || 0) + 1, 'i' + k)), h('h3', {}, 'อุปกรณ์'), ...gear.map(k => row(FP.EQUIPS[k], S.gear.filter(g => g === k).length + [...S.party, ...S.bench || []].filter(c => c.eq === k).length, () => S.gear.push(k), 'g' + k)));
      FP.UI.focus(f && FP.$(f));
    };
    const row = (it, have, buy, id) => h('div', { class: 'irow' }, h('div', {}, h('b', {}, it.name), h('span', {}, `${it.desc} · มีอยู่ ${have}`)), h('button', { id: 'buy-' + id, disabled: S.coins < it.price, onclick: () => { S.coins -= it.price; buy(); FP.sfx('up'); draw('buy-' + id); } }, `${it.price} บาท`));
    el.append(h('nav', {}, h('b', {}, 'สหกรณ์โรงเรียน'), h('button', { class: 'close', onclick: close }, 'ออกจากร้าน')), body);
    FP.UI.push(el, { cancel: close }); draw();
  },
  report() { // แถบคะแนนรายวิชา
    const h = FP.h, st = FP.S.stats;
    return h('div', { class: 'report' }, Object.entries(FP.SUBJECTS).filter(([k]) => st.sub[k]).map(([k, s]) => { const [ok, n] = st.sub[k]; return h('div', {}, h('span', {}, s.name), FP.UI.bar('st', ok, n, s.name), h('b', {}, `${ok}/${n}`)); }));
  },
  ending(ch = 1) {
    const S = FP.S, h = FP.h, st = S.stats, all = Object.values(st.sub).reduce((a, x) => [a[0] + x[0], a[1] + x[1]], [0, 0]), m = Math.round(S.time / 60);
    const el = h('div', { class: 'page', role: 'dialog', 'aria-label': 'จบด่าน ' + ch });
    const out = f => { FP.UI.pop(el); f(); };
    el.append(h('header', {}, h('h2', {}, ['จบด่าน 1: อาคาร 1', 'จบด่าน 2: อาคาร 5', 'จบด่าน 3: อาคาร 2', 'จบด่าน 4: อาคาร 3 และ 4', 'คาบสุดท้าย · จบบริบูรณ์'][ch - 1]), h('p', {}, `ตอบถูก ${all[0]} จาก ${all[1]} ข้อ · ถูกติดกันสูงสุด ${st.best} ข้อ · สู้ ${st.fights} ครั้ง · เวลาสำรวจ ${m} นาที · ทีม ${S.party.length} คน`)),
      this.report(), h('p', {}, ['มีเสียงดนตรีลอยมาจากอาคาร 5 ทั้งที่ไม่ควรมีใครอยู่ที่นั่น', 'ได้รับสายสะพายห้องคิงจากพิมพ์ดาว ใส่ได้ในเมนู · มีสะพานเส้นใหม่ทอดไปอาคาร 2 ที่มืดสนิท', `ได้รับดินสอของข้าวหอม ใส่ได้ในเมนู · เก็บเบาะแสได้ ${FP.Lib.n}/${FP.Lib.ALL.length}` + (S.flags.buaHome ? ' · ใบบัวได้ชื่อคืนแล้ว' : ' · ใบบัวยังไม่มีชื่อ') + ' · ครูแพรหายไปพร้อมกุญแจอาคาร 6', 'กริ่งดังครบห้าใบ ครูแพรหลับแทนอยู่ในอาคาร 6 เหลือกริ่งใบสุดท้าย · ทุกคนเปิดโหมด Burst ได้แล้ว', 'ขอบคุณที่เล่นจนจบ กริ่งดังครบหกใบ ทุกคนได้กลับบ้าน และไม่มีใครต้องหลับแทนใครอีก'][ch - 1]),
      h('footer', {}, ch === 1 ? h('button', { class: 'main', onclick: () => out(() => FP.toAct2()) }, 'ไปด่าน 2: งานโรงเรียน') : ch === 2 ? h('button', { class: 'main', onclick: () => out(() => FP.toAct3()) }, 'ไปด่าน 3: ห้องสมุด') : ch === 3 ? h('button', { class: 'main', onclick: () => out(() => FP.toAct4()) }, 'ไปด่าน 4: อาคาร 3 และ 4') : ch === 4 ? h('button', { class: 'main', onclick: () => out(() => FP.toAct5()) }, 'ไปด่าน 5: คาบสุดท้าย') : null, h('button', { onclick: () => out(() => { FP.World.enter(['hallBig', 'fstage', 'lcard', 'xbell', 'ylast'][ch - 1], 'a'); FP.HUD(); }) }, 'สำรวจอาคารต่อ'), h('button', { onclick: () => out(FP.title) }, 'กลับหน้าแรก')));
    FP.UI.push(el);
  },
};
