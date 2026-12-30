/* สถานะเกม การบันทึก หน้าแรก และตัวเชื่อมทุกส่วน */
FP.S = null; FP.mode = 'title'; FP.KEY = 'fp_save_1';

FP.fresh = (name, diff, edu = 'sec') => ({
  v: 1, name, diff, edu, party: [FP.Char.make('hero', name, 'pe')], bag: { bread: 2, tea: 1, balm: 1, eraser: 1 }, gear: [], coins: 40,
  flags: {}, map: 'room45', x: 6, y: 11, killed: {}, opened: {}, respawn: { map: 'room45', x: 6, y: 11 }, dream: 0, tp: 0,
  used: {}, wrong: [], weak: {}, time: 0, shelf: 0, fest: { tix: 0, bond: {} }, stats: { sub: {}, fights: 0, best: 0 },
});
FP.valid = s => s && s.v === 1 && Array.isArray(s.party) && s.party.length && [...s.party, ...s.bench || []].every(c => FP.CHARS[c.id] && FP.FACULTIES[c.fac]) && FP.MAPS[s.map] ? ([...s.party, ...s.bench || []].forEach(FP.Char.fix), s) : null;
FP.save = () => { if (FP.S) try { localStorage.setItem(FP.KEY, JSON.stringify(FP.S)); } catch (e) { /* ใช้รหัสเซฟแทนได้ */ } };
FP.load = () => { try { return FP.valid(JSON.parse(localStorage.getItem(FP.KEY))); } catch (e) { return null; } };
FP.encode = s => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(s))));
FP.decode = t => { try { return FP.valid(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.trim()), c => c.charCodeAt(0))))); } catch (e) { return null; } };
FP.heal = () => [...FP.S.party, ...FP.S.bench || []].forEach(c => { const s = FP.Char.stats(c); c.hp = s.hp; c.mp = s.mp; });

FP.fade = async fn => { const f = FP.$('fade'); f.classList.add('on'); await FP.sleep(320); await fn(); f.classList.remove('on'); };

FP.HUD = function () {
  const S = FP.S; if (!S || !FP.World.map) return;
  FP.$('where').textContent = FP.World.map.name + (/ชั้น|หนังสือ|ดาดฟ้า/.test(FP.World.map.name) ? '' : ` · ชั้น ${FP.World.map.floor}`);
  FP.$('goal').textContent = 'เป้าหมาย: ' + (g => typeof g === 'function' ? g() : g)(FP.GOALS.find(([f]) => !f || S.flags[f])[1]);
  const mb = FP.$('menuB'), pts = FP.Grow.any(); mb.classList.toggle('haspts', pts); mb.setAttribute('aria-label', pts ? 'เมนู มีแต้มอัปเกรดเหลือ' : 'เมนู');
  const n = FP.World.near, sl = FP.World.pl?.sleep, a = FP.$('act');
  a.textContent = sl ? 'ลุก' : n ? { save: 'พัก', chest: 'เปิด', npc: 'คุย', shelf: 'แตะ' }[n.type] || 'ดู' : 'ดู'; a.disabled = !n && !sl;
  FP.$('nap').setAttribute('aria-pressed', String(!!sl));
  FP.$('mini').replaceChildren(...S.party.map(c => { const s = FP.Char.stats(c); return FP.h('div', {}, FP.h('span', {}, c.name), FP.UI.bar('hp', c.hp, s.hp, 'เลือด ' + c.name)); }));
};

/* ---------- ต่อสู้ ---------- */
FP.startBattle = async function (group, opt = {}) {
  const S = FP.S; FP.Music.battle(group); FP.mode = 'battle'; FP.keys.clear(); FP.sfx('foe');
  const flash = FP.$('fade'); flash.classList.add('flash'); await FP.sleep(FP.calmMotion ? 50 : 420); flash.classList.remove('flash');
  [...S.party, ...S.bench || []].forEach(c => { if (c.hp <= 0) c.hp = 1; });
  const view = new FP.BattleView(FP.World.map?.bg || 'bg_room', opt.tutorial);
  const b = new FP.Battle({ party: opt.only ? S.party.filter(c => opt.only.includes(c.id)) : S.party, bench: opt.only || S.solo ? [] : S.bench || [], flat: opt.flat || (S.solo ? S.party[0].lv : 0), partner: FP.A4.partner(), uncle: opt.uncle, talk: opt.talk, fade: S.flags.act4 && !S.flags.cleared4, bond: opt.bond, solo: !!S.solo, tough: opt.tough || (S.solo ? .75 : 1), buaBack: opt.buaBack, forgot: S.flags.named ? [] : S.lib?.forgot || [], guest: S.flags.buaWith && !S.flags.act4 && !opt.buaBack ? 'bua' : null, group, bag: S.bag, used: S.used, dream: S.dream, tp: S.tp, diff: S.diff, edu: S.edu, area: FP.World.map?.lv, first: opt.first, noFlee: opt.noFlee });
  const r = await b.run(view);
  S.dream = r.dream; S.tp = r.tp; S.stats.fights++; S.stats.best = Math.max(S.stats.best, r.best);
  for (const l of r.log) {
    const a = S.stats.sub[l.q.subject] ||= [0, 0]; a[1]++; if (l.ok) a[0]++;
    else S.wrong = [...S.wrong.filter(w => w.q !== l.q.text), { s: l.q.subject, q: l.q.text, a: l.q.choices[l.q.answer], n: l.q.note }].slice(-40);
  }
  if (b.stolen) S.coins = Math.max(0, S.coins + (r.won ? b.stolen : -b.stolen));
  if (r.won) { FP.Music.jingle = 'win'; await FP.result(b, r); FP.Music.jingle = null; }
  view.close();
  if (opt.soft && !r.won) { FP.heal(); FP.mode = 'world'; return r; }
  if (!r.won && !r.fled) { await FP.gameOver(); return r; }
  [...S.party, ...S.bench || []].forEach(c => { if (c.hp <= 0) c.hp = 1; });
  FP.mode = 'world'; return r;
};
FP.result = async function (b, r) {
  const S = FP.S, h = FP.h, w = FP.reward(b, r), ups = [];
  S.coins += w.coin; w.drops.forEach(d => S.bag[d] = (S.bag[d] || 0) + 1);
  const lead = Math.max(...S.party.map(c => c.lv)); let first = null;
  S.party.forEach(c => { const o = c.lv, n = FP.Char.gain(c, w.exp * FP.Char.share(c, lead)); if (n) { first ||= c.id; const sk = FP.Char.tree(c.fac).filter(s => s.lv > o && s.lv <= c.lv).map(s => s.name); ups.push(`${c.name} ขึ้นเป็น Lv ${c.lv}` + (sk.length ? ` เรียนท่าใหม่ได้: ${sk.join(', ')}` : '')); } });
  (S.bench || []).forEach(c => FP.Char.gain(c, w.exp * .7 * FP.Char.share(c, lead))); // ตัวสำรองได้ EXP 70%
  FP.sfx('up'); FP.save();
  const go = await FP.UI.ask('ชนะแล้ว!', [
    h('div', { class: 'grade' }, h('b', {}, w.grade), h('span', {}, `ตอบถูก ${w.ok} จาก ${w.n} ข้อ`)),
    `EXP +${w.exp}` + (w.grade < 'C' ? ' (รวมโบนัสเกรด)' : '') + ` · เงิน +${w.coin} บาท`,
    w.drops.length ? 'ได้ของ: ' + w.drops.map(d => FP.ITEMS[d].name).join(', ') : null, ...ups.map(u => h('p', { class: 'good' }, u)), ups.length && S.flags.cleared && S.party.some(c => c.lv >= FP.Job.LV && !c.job) ? 'มีคนถึง Lv 10 แล้ว ขึ้นดาดฟ้าไปสอบเลื่อนขั้นได้' : null, ups.length ? `ได้แต้มสเตตัส ${FP.GROW.pt} และแต้มสกิล ${FP.GROW.sp} ต่อเลเวล` : null,
  ], ups.length ? ['อัปเกรดเลย', 'ไว้ทีหลัง'] : ['ไปต่อ']);
  if (ups.length && go === 0) await FP.Grow.open(first);
};
FP.gameOver = async function () {
  FP.mode = 'scene'; FP.Music.jingle = 'lose'; FP.sfx('crash');
  await FP.UI.ask('สติหลุดลอยไป...', 'ภาพทุกอย่างมืดลง แล้วก็สะดุ้งตื่นที่โต๊ะตัวเดิม เลเวล ของ และเงินยังอยู่ครบ ข้อที่พลาดถูกจดไว้ในสมุดทบทวน', ['ตื่น']);
  FP.Music.jingle = null; FP.heal(); const R = FP.S.respawn; FP.mode = 'world';
  setTimeout(() => FP.fade(() => FP.World.enter(R.map, null, [R.x, R.y])), 0);
};

/* ---------- หน้าแรก ---------- */
FP.title = function () {
  FP.mode = 'title'; FP.$('hud').hidden = true;
  const h = FP.h, sv = FP.load(), el = h('div', { class: 'title' });
  const go = f => () => { FP.sfx('tap'); f(); };
  el.append(FP.Art.el('ui_title', 'ภาพหน้าแรก'), h('div', { class: 'tbox' },
    h('h1', {}, 'คาบสุดท้าย'), h('p', { class: 'sub' }, 'Final Period · ' + (sv?.flags.act5 ? 'ด่าน 5: คาบสุดท้าย' : sv?.flags.act4 ? 'ด่าน 4: คนที่วิ่งกลับไปไม่ทัน' : sv?.flags.act3 ? 'ด่าน 3: ห้องสมุดที่ไม่มีใครยืม' : sv?.flags.act2 ? 'ด่าน 2: งานโรงเรียนที่ไม่มีวันจบ' : 'ด่าน 1: อาคาร 1')),
    h('p', {}, 'คุณหลับอยู่หลังห้อง ตอนที่มอนสเตอร์จับทุกคนไป ตอบคำถามให้ไวกว่าพวกมัน แล้วพาเพื่อนกลับมา'),
    sv ? h('button', { class: 'main', onclick: go(() => { FP.UI.pop(el); FP.resume(sv); }) }, `เล่นต่อ (${FP.MAPS[sv.map].name} Lv ${sv.party[0].lv} · ${(FP.EDU[sv.edu] || FP.EDU.sec).name})`) : null,
    h('button', { class: sv ? '' : 'main', onclick: go(async () => { if (sv && await FP.UI.ask('เริ่มใหม่', 'เซฟเดิมจะถูกแทนที่', ['เริ่มใหม่', 'ยกเลิก'], 1)) return; FP.newGame(el); }) }, 'เริ่มเกมใหม่'),
    h('claude-share')));
  FP.UI.push(el);
};
FP.newGame = function (title) {
  const h = FP.h; let diff = 'normal', edu = 'sec';
  const inp = h('input', { id: 'pname', maxlength: 12, value: 'ต้นหน', autocomplete: 'off', 'aria-label': 'ชื่อผู้เล่น' }), eds = h('fieldset', { class: 'edu' }), set = h('fieldset', {}), note = h('p', {});
  const draw = () => {
    eds.replaceChildren(h('legend', {}, 'ความยากของคำถามและศัตรู'), ...Object.entries(FP.EDU).map(([k, d]) => h('button', { type: 'button', 'aria-pressed': String(k === edu), onclick: () => { edu = k; FP.sfx('tap'); draw(); } }, h('b', {}, d.name), h('span', {}, d.desc))));
    set.replaceChildren(h('legend', {}, 'เวลาตอบ (เปลี่ยนทีหลังได้ทั้งสองอย่าง)'), ...Object.entries(FP.DIFF).map(([k, d]) => h('button', { 'aria-pressed': String(k === diff), onclick: () => { diff = k; FP.sfx('tap'); draw(); } }, d.name))); note.textContent = FP.DIFF[diff].desc; };
  draw();
  const start = async () => {
    FP.S = FP.fresh(inp.value.trim() || 'ต้นหน', diff, edu); FP.sfx('up'); FP.UI.pop(el); FP.UI.pop(title);
    await FP.Scene.play('opening'); FP.S.flags.started = 1; FP.enterWorld();
  };
  const el = h('div', { class: 'modal', role: 'dialog', 'aria-label': 'เริ่มเกมใหม่' }, h('form', { class: 'box', onsubmit: e => { e.preventDefault(); start(); } }, h('h2', {}, 'เขียนชื่อบนหัวกระดาษ'), inp, eds, set, note,
    h('div', { class: 'row' }, h('button', { class: 'main', type: 'submit' }, 'เริ่มคาบสุดท้าย'), h('button', { type: 'button', onclick: () => FP.UI.pop(el) }, 'กลับ'))));
  for (const f of [eds, set]) f.addEventListener('click', e => e.preventDefault());
  FP.UI.push(el, { cancel: () => FP.UI.pop(el), focus: inp });
};
FP.resume = function (s) { FP.S = Object.assign(FP.fresh('', 'normal'), s); if (!FP.EDU[FP.S.edu]) FP.S.edu = 'sec'; FP.enterWorld(); };
FP.enterWorld = function () { FP.mode = 'world'; FP.$('hud').hidden = false; return FP.World.enter(FP.S.map, null, [FP.S.x, FP.S.y]); };

/* ---------- เริ่ม ---------- */
FP.boot = function (data) {
  FP.Art.load(); FP.World.init(); FP.Music.init();
  const tap = (id, f) => FP.$(id).addEventListener('click', e => { f(); e.currentTarget.blur(); });
  tap('act', () => FP.World.interact()); tap('nap', () => FP.World.nap()); tap('menuB', () => FP.Menu.open());
  const pad = FP.$('pad'), V = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const steer = e => { const r = pad.getBoundingClientRect(), x = e.clientX - r.x - r.width / 2, y = e.clientY - r.y - r.height / 2; FP.pad = Math.hypot(x, y) < r.width * .1 ? null : Math.abs(x) > Math.abs(y) ? V[x > 0 ? 0 : 2] : V[y > 0 ? 1 : 3]; pad.dataset.d = FP.pad ? FP.pad.join() : ''; };
  pad.addEventListener('pointerdown', e => { pad.setPointerCapture(e.pointerId); steer(e); }); pad.addEventListener('pointermove', e => { if (pad.hasPointerCapture(e.pointerId)) steer(e); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(n, () => { FP.pad = null; pad.dataset.d = ''; });
  pad.addEventListener('contextmenu', e => e.preventDefault());
  window.claude?.hot?.snapshot?.(() => ({ save: FP.S?.flags.started && FP.mode !== 'title' ? FP.S : null }));
  const s = FP.valid(data?.save); if (s) FP.resume(s); else FP.title();
};
{ const h = window.claude?.hot; if (h?.ready) h.ready(FP.boot); else FP.boot(h?.data ?? {}); }
