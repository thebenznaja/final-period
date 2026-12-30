/* เนื้อเรื่องด่าน 3 — ห้องสมุดที่ไม่มีใครยืม (แผนที่ ศัตรู เบาะแสอยู่ใน act3data.js) */
Object.assign(FP.CAST, {
  bua: { name: 'ใบบัว' }, lib: { name: 'บรรณารักษ์ไร้เสียง' }, prae: { name: 'เด็กสาวผมหางม้า' },
});
FP.Lib = {
  ALL: Object.keys(FP.CLUES),
  get s() { return FP.S.lib ||= { clues: {}, words: {}, forgot: [], noise: 0, accuse: null }; },
  hero: t => t.replaceAll('{hero}', FP.CAST.hero.name),
  has(id) { return !!this.s.clues[id]; },
  get n() { return this.ALL.filter(k => this.has(k)).length; },
  /* ลำดับที่เพื่อนลืม: ข้าวหอมเป็นคนสุดท้ายเสมอ */
  order() { return FP.S.party.map(c => c.id).filter(k => k !== 'hero' && k !== 'rice').concat('rice'); },
  /* เล่มที่ i ทำให้ใครลืม (ทีมสามคน เล่มที่สองไม่มีใครลืม แต่ข้าวหอมเริ่มสะดุด) */
  loser(i) { const L = this.order(); return i === 2 ? 'rice' : L[i] === 'rice' ? null : L[i]; },
  async clue(s, id) {
    if (this.has(id)) return; this.s.clues[id] = 1; const c = FP.CLUES[id]; s.sfx('up');
    await s.narr(`จดลงสมุดเบาะแส (${this.n}/${this.ALL.length}): ${c.name}`);
  },
  left(b) { return FP.LOSTWORDS[b].filter((_, i) => !this.s.words[b + (i + 1)]).length; },
  goal() {
    const f = FP.S.flags, m = { lthai: 'thai', ltale: 'tale', lhist: 'hist' }[FP.S.map], done = { thai: 'bookThai', tale: 'bookTale', hist: 'bookHist' }[m], L = FP.Lib;
    if (m && !f[done]) return L.left(m) ? `เติมคำที่หายอีก ${L.left(m)} หน้า` : 'เปิดหน้าสุดท้ายของเล่มนี้';
    if (f.bookHist) return `ไปห้องตู้บัตร ทางขวาของชั้นหนังสือ · เบาะแส ${L.n}/${L.ALL.length}`;
    if (f.tornBeat) return 'เข้าหนังสือ "พงศาวดาร"'; if (f.bookTale) return 'จัดการพจนานุกรมหน้าขาดที่ขวางทางไปพงศาวดาร';
    return f.bookThai ? 'เข้าหนังสือ "นิทานฝรั่ง"' : f.buaMet ? 'ไปชั้นหนังสือ แล้วเข้าหนังสือ "วรรณคดีไทย"' : 'คุยกับเด็กสาวถือสมุดในโถงห้องสมุด';
  },
  /* ---- มิเตอร์เสียง: เดินแล้วดัง หยุดหรือแกล้งหลับแล้วเงียบ เต็มเมื่อไรผีคืนหนังสือช้ามาตาม ---- */
  tick(dt) {
    const W = FP.World, el = FP.$('noise'), on = !!W.map?.quiet && !FP.S.flags.cleared3; if (el.hidden === on) el.hidden = !on; if (!on) return;
    const s = this.s, p = W.pl; s.noise = FP.clamp(s.noise + dt * (p.sleep ? -26 : p.p < 1 ? 9 : -7), 0, 100);
    if (s.noise >= 100 && !W.foes.some(f => f.guard)) { s.noise = 35; this.wake(); }
    el.firstElementChild.style.width = s.noise + '%'; el.classList.toggle('hot', s.noise > 70);
  },
  wake() {
    const W = FP.World, p = W.pl, m = W.map, R = []; m.rows.forEach((r, y) => [...r].forEach((c, x) => { const d = Math.abs(x - p.x) + Math.abs(y - p.y); if (d >= 6 && !W.solid(x, y) && !W.ent(x, y) && !W.foes.some(f => f.tx === x && f.ty === y)) R.push([x, y]); }));
    if (!R.length) return; const [x, y] = FP.pick(R); FP.sfx('buzz'); FP.UI.toast('ชู่ว์! เสียงดังเกินไป ผีคืนหนังสือช้าตามมาแล้ว แกล้งหลับเร็ว');
    W.foes.push({ d: { group: ['late', 'late'] }, key: 'guard', guard: 1, x, y, hx: x, hy: y, tx: x, ty: y, p: 1, fx: x, fy: y, mode: 'chase', t: 1, look: FP.MONSTERS.late });
  },
};
FP.GOALS.unshift(
  ['cleared3', () => `ด่าน 4: ${FP.S.party.some(c => c.lv >= FP.Job.LV && !c.job) ? 'ขึ้นดาดฟ้าสอบเลื่อนขั้นก่อน แล้ว' : ''}ข้ามสะพานที่ชั้น 1 อาคาร 1 ไปอาคาร 3–4`],
  ['act3', FP.Lib.goal],
);
FP.toAct3 = async function () {
  const S = FP.S; S.flags.act3 = 1; FP.Lib.s; FP.heal(); S.respawn = { map: 'lhall', x: 5, y: 2 };
  FP.mode = 'world'; await FP.World.enter('lhall', null, [5, 2]); FP.HUD();
};

{
const L = FP.Lib, NAME = { thai: 'วรรณคดีไทย', tale: 'นิทานฝรั่ง', hist: 'พงศาวดาร' }, FLAG = { thai: 'bookThai', tale: 'bookTale', hist: 'bookHist' }, IX = { thai: 0, tale: 1, hist: 2 };
/* คนที่กำลังจะลืม พูดติด ๆ ขัด ๆ หลังเติมคำแต่ละหน้า */
const SLIP = {
  mai: ['เมื่อกี้ฉันกำลังจะเล่ามุก... มุกอะไรนะ', 'แปลก คำว่าอะไรนะ ที่ไว้เรียกของที่ใช้ครอบตากันสาร', 'ฉันพูดไม่ออกแฮะ ฉันเนี่ยนะ พูดไม่ออก'],
  khun: ['ผมลืมไปแล้วครับ ว่าเมื่อเช้าเดินมากับใคร', 'ลูกบาส... เขาเรียกว่าลูกบาสใช่ไหมครับ', 'รอยบนหน้าผากผมมาจากไหนนะครับ'],
  rice: ['เดี๋ยวนะ ฉันกำลังจะเช็กชื่อใครอยู่', 'ฉันนับคนในห้องได้ไม่ครบอีกแล้ว ขาดแถวหลังทุกที', 'ฉันเรียกชื่อใครทุกคาบนะ...'],
};
const words = {};
for (const b in FP.LOSTWORDS) FP.LOSTWORDS[b].forEach(([lead, line, ch], i) => {
  words[b + (i + 1)] = async s => {
    const k = b + (i + 1), full = line.replace('____', ch[0]); if (L.s.words[k]) return s.narr(full);
    await s.narr(lead);
    const o = FP.shuffle(ch), r = await s.choice(line, [...o, 'ยังไม่แน่ใจ']); if (r === 3) return;
    if (o[r] !== ch[0]) { s.sfx('bad'); L.s.noise = Math.min(99, L.s.noise + 20); return s.narr('ตัวหนังสือดีดกลับดังเปรี๊ยะ ยังไม่ใช่คำนี้ เสียงก้องไปทั้งเล่ม'); }
    L.s.words[k] = 1; s.sfx('ok'); await s.narr(full); await s.narr('คำที่เติมเรืองแสงอุ่น ๆ เหมือนมันเคยเป็นของใครสักคน');
    const who = L.loser(IX[b]) || 'rice'; await s.say(who, SLIP[who][FP.LOSTWORDS[b].length - 1 - L.left(b)] || SLIP[who][0]);
    if (!L.left(b)) await s.say('bua', '(เขียนในสมุด) ครบแล้ว หน้าสุดท้ายเปิดได้แล้ว');
    s.then(() => FP.HUD());
  };
});
/* เพื่อนลืมต้นหนหนึ่งคน */
const forget = async (s, id) => {
  const hero = FP.CAST.hero.name; if (!id || L.s.forgot.includes(id)) return; L.s.forgot.push(id); s.sfx('bad');
  if (id === 'mai') {
    await s.say('mai', 'เย้ จบเล่ม! เอ่อ... แล้วคนนี้ใครอะ เพื่อนใหม่เหรอ');
    await s.say('hero', 'ไม้เอก นี่ฉันเอง ที่เดินตามเสียงนายไปที่กรงไง');
    await s.say('mai', 'กรง? จำได้ แต่ตอนนั้นข้าวหอมมาคนเดียวไม่ใช่เหรอ');
  } else if (id === 'khun') {
    await s.say('khun', 'ขอโทษนะครับ คุณ... เรียนห้องไหนเหรอครับ');
    await s.say('hero', 'ขุนพล นายเคยยืนข้างหน้าฉันตอนสู้กับผู้คุมสอบ');
    await s.say('khun', 'ผมยืนข้างหน้าใครสักคนครับ จำได้... แต่ตรงนั้นมันว่าง');
  }
  await s.narr(`${FP.CHARS[id].name}ลืม${hero}แล้ว ใช้ท่ารวมพลังร่วมกับ${hero}ไม่ได้จนกว่าความจำจะกลับมา`);
};

Object.assign(FP.SCENES, words, {
  /* ประตูหน้าอาคาร 1 เลือกได้ว่าจะข้ามไปอาคารไหน */
  async bridge(s) {
    const f = FP.S.flags;
    if (!f.act2) { await s.narr('ฟ้าสีม่วงนอกประตูมีสะพานไม้ทอดออกไป มันไม่เคยอยู่ตรงนี้มาก่อน'); await s.narr('ปลายสะพานคืออาคาร 5 โคมไฟสว่างทั้งหลัง และมีเสียงดนตรี'); }
    else if (f.cleared2 && !f.act3) await s.narr('มีสะพานเพิ่มมาอีกเส้น ทอดไปอาคาร 2 ที่มืดสนิท ไม่มีเสียงอะไรลอยมาเลย');
    if (!f.cleared2) { if (await s.choice('ข้ามสะพานไปอาคาร 5', ['ไปงานโรงเรียน', 'ยังก่อน']) === 0) s.then(() => FP.toAct2()); return; }
    const r = await s.choice('จะข้ามสะพานไปที่ไหน', ['อาคาร 2: ห้องสมุดกลาง', 'อาคาร 5: งานโรงเรียน', 'ยังก่อน']);
    if (r === 0) s.then(() => FP.toAct3()); if (r === 1) s.then(() => FP.toAct2());
  },

  async lhall(s) {
    const hero = FP.CAST.hero.name;
    await s.cg('cg_18');
    await s.narr('อาคาร 2 ไม่มีเสียงอะไรเลย แม้แต่เสียงฝีเท้าของตัวเอง');
    await s.narr('หนังสือนับหมื่นเล่มเปิดค้างอยู่บนชั้น ทุกหน้าว่างเปล่า');
    await s.say('mai', 'เหมือนมีใครกดลบทั้งห้องสมุดเลย อันนี้ไม่ตลกแล้วนะ');
    await s.say('rice', 'ถ้าจะหาเรื่องอาคาร 6 ก็ต้องที่นี่แหละ นี่ ไปดูทางซ้ายหน่อย เอ่อ...');
    await s.say('hero', 'ฉันเหรอ');
    await s.say('rice', 'ใช่ แกนั่นแหละ... ชื่ออยู่ตรงปลายลิ้นแท้ ๆ');
    await s.narr('ข้าวหอมเรียกชื่อนี้ทุกคาบมาตั้งแต่ต้นเทอม นี่เป็นครั้งแรกที่เธอหยุดคิด');
    await s.say('rice', `${hero}! ${hero}สิ ทำไมฉันต้องนึกด้วย`);
    await s.say('hero', '...ไม่เป็นไรหรอก');
    await s.narr('กลางโถงมีเด็กสาวคนหนึ่งยืนกอดสมุด เธอมองมาเหมือนรออยู่นานแล้ว');
  },
  async libLock(s) { await s.narr('ประตูไม่มีลูกบิด มีแค่ช่องเล็ก ๆ ขนาดเท่าหน้ากระดาษ เด็กสาวกลางโถงกำลังมองอยู่'); },
  async bua(s) {
    const S = FP.S, hero = FP.CAST.hero.name; if (S.flags.buaMet) return;
    await s.narr('ริบบิ้นคั่นหนังสือผูกปิดปากเธอไว้ เธอเปิดสมุด แล้วเขียน');
    await s.say('bua', '(เขียนในสมุด) ฉันชื่อใบบัว พูดไม่ได้ ที่นี่เก็บเสียงของฉันไป');
    await s.say('bua', `(เขียนในสมุด) ${hero} ฉันรอเธออยู่`);
    await s.say('rice', 'เดี๋ยว เธอรู้ชื่อเขาได้ยังไง');
    await s.say('bua', '(เขียนในสมุด) ฉันจดไว้ ถ้าไม่จด ทุกคนก็ลืม');
    await s.say('bua', '(เขียนในสมุด) อยากรู้เรื่องอาคาร 6 ใช่ไหม ความจริงอยู่ในหนังสือสามเล่ม แต่คำในนั้นหายไป ช่วยกันเติม แล้วหน้าสุดท้ายจะเปิด');
    await s.say('mai', 'เติมคำในช่องว่าง? โธ่ งานถนัด!');
    await s.narr('ใบบัวฉีกหน้าหนึ่งสอดเข้าช่องประตู ประตูเปิดออก เธอไม่ยิ้ม');
    S.flags.buaMet = S.flags.buaWith = 1; s.sfx('up');
    await s.narr('ใบบัวเดินไปด้วย เธอจะช่วยเปิดคำที่หายและตัดตัวเลือกให้เป็นระยะตอนต่อสู้');
    s.then(() => { FP.World.refresh(); FP.HUD(); });
  },
  async clueKey(s) {
    if (L.has('key')) return s.narr('กุญแจเลข 6 ยังวางอยู่ที่เดิม อุ่นเหมือนเพิ่งมีคนวาง');
    await s.narr('บนเคาน์เตอร์มีถุงมือผ้ากับพวงกุญแจภารโรงวางทับกัน ดอกหนึ่งสลักเลข 6');
    await s.narr('ดอกอื่นขึ้นสนิม มีแค่ดอกนี้ที่มันวับ เหมือนถูกใช้ทุกวัน');
    await s.say('mai', 'ช่องกุญแจอาคาร 6 ในห้องพักครูก็ไม่มีฝุ่นนี่นา ลุงชมแอบเข้าไปทำอะไร'); await L.clue(s, 'key');
  },
  async clueNotice(s) {
    if (L.has('notice')) return s.narr('"ประกาศปิดอาคาร 6" ช่องคนลงนามเป็นรูโหว่');
    await s.narr('ใต้ประกาศใหม่ ๆ มีกระดาษเหลืองกรอบแผ่นหนึ่ง "ประกาศปิดอาคาร 6" ลงวันที่เมื่อสิบปีก่อน วันถัดจากงานโรงเรียน');
    await s.narr('ช่องคนลงนามถูกขูดจนกระดาษเป็นรู ใครบางคนไม่อยากให้รู้ว่าเป็นตัวเอง'); await L.clue(s, 'notice');
  },
  async clueCard(s) {
    if (L.has('card')) return s.narr('ชื่อหนังสือเล่มเดิม เขียนซ้ำทุกบรรทัด "วิธีทำให้วันนี้ไม่จบ"');
    await s.narr('บัตรยืมเก่าสิบปี ทุกบรรทัดยืมเล่มเดียวกัน ชื่อ "วิธีทำให้วันนี้ไม่จบ" ยืมทุกวัน คืนทุกเย็น');
    await s.say('hero', 'ลายมือนี้... เหมือนกระดาษที่หล่นจากหน้ากากพิธีกร');
    await s.narr('ช่องชื่อผู้ยืมถูกลบไป เหลือแค่คราบน้ำลายวงหนึ่ง'); await L.clue(s, 'card');
  },
  async clueBook(s) {
    const hero = FP.CAST.hero.name; if (L.has('book')) return s.narr(`ทุกหน้าเขียนว่า ${hero} บางหน้าหมึกเลอะเหมือนโดนน้ำ`);
    await s.narr('สมุดปกเดียวกับที่ใบบัวกอด หน้าแรกเขียนว่า "ใบบัว · อาคาร 6" แล้วถูกขีดฆ่าซ้ำจนอ่านแทบไม่ออก');
    await s.narr(`หน้าที่เหลือเขียนชื่อเดียวกันทุกบรรทัด "${hero}" "${hero}" "${hero}"`);
    await s.say('hero', 'เธออยู่อาคาร 6... แล้วทำไมไม่บอก'); await L.clue(s, 'book');
  },
  async taleLock(s) { await s.narr('สันหนังสือ "นิทานฝรั่ง" ยังปิดสนิท ต้องเติมเล่ม "วรรณคดีไทย" ให้จบก่อน'); },
  async histLock(s) { await s.narr(FP.S.flags.bookTale ? 'เศษคำแหลมคมลอยขวางหน้าประตู พจนานุกรมหน้าขาดเฝ้าอยู่' : 'สันหนังสือ "พงศาวดาร" ยังปิดสนิท ต้องเติมสองเล่มแรกให้จบก่อน'); },
  async cardLock(s) { await s.narr('ลิ้นชักบัตรนับร้อยเรียงกันแทนประตู ทุกใบว่างเปล่า ต้องรู้ความจริงจากหนังสือครบสามเล่มก่อน'); },

  async lstack(s) {
    await s.narr('ชั้นหนังสือสูงจนมองไม่เห็นยอด มีสามเล่มใหญ่เท่าประตูตั้งอยู่ติดผนัง');
    await s.say('bua', '(เขียนในสมุด) ตรงนี้ห้ามเสียงดัง เดินไปหยุดไป ถ้าแถบเสียงเต็ม พวกที่คืนหนังสือช้าจะตามมา');
    await s.say('hero', 'แกล้งหลับได้ไหม'); await s.say('bua', '(เขียนในสมุด) ได้ เงียบที่สุดเลย');
    await s.say('rice', 'ครั้งแรกเลยนะ ที่การหลับในห้องสมุดมีประโยชน์');
  },
  async lthai(s) {
    await s.narr('ก้าวผ่านปกหนังสือเข้าไป พื้นใต้เท้าเป็นหน้ากระดาษ ภูเขาเป็นรอยพู่กัน');
    await s.say('mai', 'เราอยู่ในหนังสือ! เราอยู่ในหนังสือจริง ๆ!');
    await s.say('bua', '(เขียนในสมุด) หน้าที่ขาดมีสามหน้า เลือกคำให้ถูกแล้วเรื่องจะเดินต่อ');
  },
  async ltale(s) {
    await s.narr('ปราสาทพับจากกระดาษตั้งอยู่ไกล ๆ ในป่ามีดวงตาหลายคู่มองมา');
    await s.say('bua', '(เขียนในสมุด) ระวังหมาป่า มันชอบปลอมเป็นคนที่เรารู้จัก ตอบคำถามของมันให้ถูก หน้ากากจะหลุด');
    const k = L.s.forgot[0]; if (k) { await s.say(k, k === 'mai' ? 'ข้าวหอม แล้วเธอคนนั้นมากับเราด้วยเหรอ' : 'ข้าวหอมครับ เธอคนนั้นมากับเราด้วยเหรอครับ'); await s.say('rice', 'อย่าพูดแบบนั้นสิ นี่เพื่อนเรานะ'); }
  },
  async lhist(s) {
    await s.narr('ควันไฟ กำแพงเมือง และแม่น้ำ วาดด้วยหมึกจาง ๆ ทุกปีที่เขียนไว้ถูกฉีกออก');
    await s.say('rice', 'ใบบัว เล่มนี้เล่มสุดท้ายแล้วใช่ไหม');
    await s.narr('ใบบัวกำดินสอแน่น เธอไม่ได้เขียนอะไรตอบ');
  },
  async clueRibbon(s) {
    if (L.has('ribbon')) return s.narr('"แพร · อาคาร 6" ด้ายปักยังแน่นอยู่');
    await s.narr('ริบบิ้นสีส้มเกี่ยวอยู่กับพุ่มหนาม ของจริง ไม่ใช่รูปวาด มุมหนึ่งปักด้ายว่า "แพร · อาคาร 6"');
    await s.say('rice', 'แพร... ครูแพรเหรอ แต่ครูบอกว่าจำไม่ได้ด้วยซ้ำว่ามีกี่อาคาร');
    await s.say('hero', 'ครูไม่ได้โกหกหรอก ครูอาจจะจำไม่ได้จริง ๆ'); await L.clue(s, 'ribbon');
  },
  async clueEraser(s) {
    if (L.has('eraser')) return s.narr('รอยฟันตรงมุมยางลบ พอดีกับฟันของเราเอง');
    await s.narr('ยางลบสึกไปครึ่งก้อนตกอยู่ข้างกำแพงเมือง มุมหนึ่งมีรอยฟันกัด');
    await s.narr('หยิบยางลบในกระเป๋าออกมาเทียบ รอยกัดตรงกันทุกซี่');
    await s.say('hero', '...ฉันกัดยางลบตอนง่วงตลอดเลย'); await L.clue(s, 'eraser');
  },

  async thaiEnd(s) {
    const S = FP.S; if (S.flags.bookThai) return s.narr('ภาพลุงชมใต้โคมไฟยังค้างอยู่บนหน้ากระดาษ');
    if (L.left('thai')) return s.narr(`หน้าสุดท้ายติดกันแน่น ยังขาดอีก ${L.left('thai')} คำ`);
    await s.cg('cg_19');
    await s.narr('หน้าสุดท้ายไม่ใช่วรรณคดี แต่เป็นห้องพักครูตอนกลางดึก');
    await s.narr('ลุงชมนั่งอยู่คนเดียว ใบรายชื่อ ม.4/5 วางตรงหน้า ในมือถือยางลบ');
    await s.say('uncle', 'ขอโทษนะลูก วันนี้ก็ต้องลบอีกแล้ว');
    await s.narr('เสียงยางลบถูกระดาษดังอยู่นาน แล้วภาพก็ดับ');
    await L.clue(s, 'janitor'); await s.say('rice', 'ลุงชม... ลุงเป็นคนลบชื่อเหรอ');
    await forget(s, L.loser(0)); S.flags.bookThai = 1; s.then(() => FP.HUD());
  },
  async taleEnd(s) {
    const S = FP.S, hero = FP.CAST.hero.name; if (S.flags.bookTale) return s.narr('ภาพทางเดินยาวยังค้างอยู่ คนหนึ่งวิ่ง อีกคนยืนนิ่ง');
    if (L.left('tale')) return s.narr(`หน้าสุดท้ายติดกันแน่น ยังขาดอีก ${L.left('tale')} คำ`);
    await s.cg('cg_20');
    await s.narr('ทางเดินไม้ยาว แสงเย็นสีส้ม ป้ายหน้าห้องเขียนว่า "อาคาร 6"');
    await s.narr(`เด็กสาวผมหางม้าผูกริบบิ้นส้มยืนอยู่ ตรงข้ามคือ${hero} หน้าเหมือนวันนี้ทุกอย่าง`);
    await s.say('hero', '(ในภาพ) พรุ่งนี้อาคารเราจะปิดแล้ว... พรุ่งนี้เธอจะยังจำฉันได้ไหม');
    await s.narr('เด็กสาวขยับปาก แต่ไม่มีเสียงออกมา แล้วเธอก็หันหลังวิ่งหนีไป');
    await s.say('prae', '...');
    await L.clue(s, 'run'); await s.say('mai', 'ผมหางม้านั่น ท่ายืนนั่น... ครูแพรชัด ๆ');
    const k = L.loser(1); if (k) await forget(s, k);
    else { await s.say('rice', 'พวกเราสามคนมาไกลมากเลยนะ ฉัน ไม้เอก แล้วก็...'); await s.narr('ข้าวหอมนับนิ้วใหม่อีกรอบ แล้วไม่พูดต่อ'); }
    S.flags.bookTale = 1; await s.narr('บนโต๊ะข้างทางออก มีชาอุ่น ๆ วางรอไว้ครบทุกคน ไม่รู้ใครเป็นคนชง'); await s.say('hero', 'พักแป๊บนึงเถอะ เดินมาไกลแล้ว'); FP.heal(); await s.narr('ทุกคนนั่งลงเงียบ ๆ เลือดและสมาธิเต็มทั้งทีม บันไดขึ้นดาดฟ้าอยู่ที่โถงห้องสมุด ขึ้นไปพักก่อนก็ได้'); await s.narr('มีเสียงกระดาษฉีกดังมาจากข้างนอกหนังสือ'); s.then(() => FP.HUD());
  },
  async histEnd(s) {
    const S = FP.S, f = S.flags, hero = FP.CAST.hero.name; if (f.bookHist) return s.narr('มือข้างนั้นยังถือยางลบอยู่ เป็นมือของเราเอง');
    if (L.left('hist')) return s.narr(`หน้าสุดท้ายติดกันแน่น ยังขาดอีก ${L.left('hist')} คำ`);
    await s.cg('cg_21');
    await s.narr('ใบรายชื่อนักเรียนอาคาร 6 มือข้างหนึ่งถือยางลบ ถูลงบนชื่อบรรทัดสุดท้าย ช้า ๆ');
    await s.narr('แขนเสื้อเป็นแขนเสื้อนักเรียน น้ำตาหยดลงบนกระดาษ แล้วภาพก็ถอยออกมาให้เห็นหน้า');
    await s.narr(`คนที่ลบชื่อ${hero} คือ${hero}เอง`);
    await L.clue(s, 'hand'); await s.say('hero', '...ฉันเป็นคนลบ');
    await s.black();
    if (!f.riceForgot) {
      await s.say('rice', 'เอ่อ ขอโทษนะ เธอ... เป็นใครเหรอ ฉันเป็นหัวหน้าห้อง ถ้าหลงทางเดี๋ยวฉันพาไปส่ง');
      await s.narr(`ข้าวหอมจำ${hero}ไม่ได้แล้ว`); if (!L.s.forgot.includes('rice')) L.s.forgot.push('rice'); f.riceForgot = 1;
    }
    await s.say('hero', 'คำที่เราใช้เติมหนังสือ... มันมาจากความจำของทุกคน');
    await s.narr('ใบบัวก้มหน้า สมุดในมือเธอหนาขึ้นกว่าตอนเจอกันครั้งแรก');
    await s.say('hero', 'ใบบัว เธอรู้มาตลอดใช่ไหม');
    await s.say('bua', '(เขียนในสมุด) ฉันก็เป็นนักเรียนอาคาร 6 ไม่มีใครจำฉันได้สักคน ฉันเหลือแค่ตัวหนังสือ');
    await s.say('bua', `(เขียนในสมุด) บรรณารักษ์บอกว่า ถ้าเอาชื่อ${hero}มาให้ จะคืนชื่อของฉัน`);
    await s.say('bua', '(เขียนในสมุด) ขอโทษ');
    if (await s.choice('ใบบัวฉีกหน้ากระดาษออกมา ตัวหนังสือลอยขึ้นรอบตัว', ['สู้กับใบบัว', 'ขอเตรียมตัวก่อน'])) s.leave(() => FP.Fest.stepBack());
    f.buaWith = 0; await s.fight(['bua', 'stamp'], { tough: 1 }).catch(e => { f.buaWith = 1; throw e; });
    FP.heal(); f.bookHist = 1; FP.save();
    await s.narr('สมุดของใบบัวตกลงพื้น หน้ากระดาษที่เปื้อนน้ำตาเปิดค้างอยู่');
    await s.say('bua', `(เขียนในสมุด) ทำไมไม่เกลียดฉัน`);
    await s.say('hero', 'ฉันก็เคยลบชื่อตัวเองเพราะกลัวถูกลืมเหมือนกัน');
    await s.narr('ใบบัววิ่งหายไปทางห้องตู้บัตร ทิ้งดินสอไว้แท่งหนึ่ง');
    await s.narr('ข้าวหอมหยิบใบรายชื่อ ม.4/5 ขึ้นมา บรรทัดสุดท้ายว่างอยู่ แต่กระดาษตรงนั้นบุ๋มลงไป');
    await s.say('rice', 'ตรงนี้มีคนเขียนแล้วลบ เขียนแล้วลบ... กี่ครั้งกันเนี่ย');
    await s.cg('cg_22');
    await s.narr('เธอเอาข้างดินสอฝนเบา ๆ รอยกดสีขาวค่อย ๆ ผุดขึ้นมา ชื่อเดียวกัน ซ้อนกันนับร้อยครั้ง');
    await s.say('rice', `${hero}... ${hero}... นี่มันลายมือฉัน ฉันเขียนเองทุกเช้าเลยเหรอ`);
    await L.clue(s, 'trace');
    await s.say('rice', 'ฉันจำเธอไม่ได้เลยนะ แต่ถ้าฉันคนนั้นยอมเขียนใหม่ทุกวัน ฉันก็จะเชื่อฉันคนนั้น');
    await s.say('hero', 'ขอบใจนะ... คุณหัวหน้าห้อง');
    s.then(() => { FP.World.enter('lstack', 'h'); FP.HUD(); });
  },

  async board(s) {
    const S = FP.S, st = L.s, hero = FP.CAST.hero.name;
    await s.narr(`กระดานไม้ก๊อกว่าง ๆ ไม้เอกปักเบาะแสไว้ ${L.n} จาก ${L.ALL.length} ชิ้น ใครลบชื่อ${hero}`);
    if (!S.flags.bookHist) { for (const k of L.ALL.filter(k => L.has(k))) await s.narr(`${FP.CLUES[k].name} ${FP.CLUES[k].who === '?' ? '(ยังไม่รู้ว่าใคร)' : `(ชี้ไปที่ ${L.hero(FP.CLUES[k].who)})`}: ${L.hero(FP.CLUES[k].text)}`); return; }
    if (st.accuse) return s.narr('ปักหมุดไปแล้ว เหลือแค่ไปถามความจริงที่ห้องตู้บัตร');
    const r = await s.choice(`ใครทำให้${hero}ไม่มีชื่อ`, ['ลุงชม ลบทุกคืน', 'ครูแพร วิ่งหนีคำถาม', 'ใบบัว ขโมยความจำ', `${hero} ลบตัวเองเป็นคนแรก`, 'ยังไม่แน่ใจ']); if (r === 4) return;
    st.accuse = ['uncle', 'teacher', 'bua', 'self'][r]; s.sfx('up');
    if (r === 3) { S.dream = 100; await s.say('hero', 'คนอื่นแค่ทำต่อจากฉัน คนแรกคือฉัน'); await s.narr('พอยอมรับออกมา หัวก็โล่งขึ้น แถบฝันเต็มแล้ว'); }
    else { await s.say('hero', 'น่าจะเป็นแบบนั้น...'); await s.narr('หมุดปักลงไปแล้ว แต่รู้สึกเหมือนมีบางชิ้นยังไม่เข้าที่'); }
  },

  async lcard(s) {
    await s.narr('ผนังทุกด้านเป็นลิ้นชักบัตรเล็ก ๆ สูงจนหายไปในความมืด แต่ละใบคือชื่อคนที่ไม่มีใครจำ');
    await s.narr('บนคานเหนือตู้ มีกริ่งทองเหลืองที่ถูกยัดด้วยกระดาษจนไม่มีเสียง');
  },
  async lib(s) {
    const S = FP.S, f = S.flags, st = L.s, hero = FP.CAST.hero.name, all = L.n === L.ALL.length;
    if (!f.libMet) {
      await s.narr('ร่างสูงหันมาช้า ๆ ใบหน้าเรียบไม่มีปาก นิ้วหนึ่งยกขึ้นแตะตรงที่ควรเป็นริมฝีปาก');
      await s.narr('บัตรใบหนึ่งลอยมาตรงหน้า ตัวหนังสือค่อย ๆ ปรากฏ');
      await s.say('lib', '"ถ้าไม่มีใครจำ ก็ไม่มีใครต้องลืม ถ้าไม่ถูกลืม ก็ไม่เจ็บ เธอเป็นคนขอเอง"');
      await s.narr('บัตรสามใบเรียงกันกลางอากาศ ลายมือเด็กคนเดียวกัน');
      await s.narr('"อย่าให้หมดเวลา" "ขอให้งานนี้ไม่จบ" "อย่าให้ใครลืมฉัน"');
      await s.say('mai', 'ผู้คุมสอบ พิธีกร แล้วก็ตัวนี้... มาจากคำขอสามข้อของคนคนเดียว');
      await s.say('hero', 'ของฉันเอง');
      await s.say('lib', '"ในอกฉันมีเสียงหนึ่งที่เธอไม่ควรได้ยิน กลับไปหลับเถอะ"'); f.libMet = 1;
    }
    if (await s.choice('สู้กับบรรณารักษ์ไร้เสียง' + (all ? '' : ` (เบาะแส ${L.n}/${L.ALL.length})`), ['เปิดลิ้นชัก', 'ขอเตรียมตัวก่อน'])) s.leave(() => FP.Fest.stepBack());
    await s.fight(['lib'], { buaBack: all });
    st.forgot = []; f.named = 1;
    await s.cg(all ? 'cg_23' : 'cg_23b'); s.sfx('crash'); await s.shake();
    await s.narr('ลิ้นชักทุกใบเปิดออกพร้อมกัน บัตรชื่อนับพันบินขึ้นเหมือนฝูงนก');
    await s.say('rice', `${hero}! แกนั่งแถวหลังริมหน้าต่าง น้ำลายเลอะใบเลือกคณะ ฉันเรียกแกทุกคาบ ฉันจำได้แล้ว!`);
    await s.say('mai', 'นายเดินตามเสียงฉัน! ฉันจำได้ทุกคำเลย!');
    if (S.party.some(c => c.id === 'khun')) await s.say('khun', 'คนที่ยืนข้างหลังผม... คือคุณนี่เองครับ');
    await s.narr('เสียงฝีเท้าดังมาจากประตู ลุงชมยืนหอบอยู่ ในมือกำพวงกุญแจ');
    await s.say('uncle', 'เขียนชื่อลงไปแล้วเหรอลูก... งั้นมันก็เห็นเธอแล้วสิ');
    if (st.accuse === 'uncle') { await s.say('uncle', 'สงสัยลุงใช่ไหม ไม่เป็นไรหรอก ลุงก็สงสัยตัวเองทุกคืน ว่าทำถูกหรือเปล่า'); await s.say('hero', '...ขอโทษครับลุง'); }
    if (st.accuse === 'bua') await s.say('uncle', 'อย่าโกรธเด็กคนนั้นเลยนะ เขาก็แค่อยากมีคนเรียกชื่อ');
    await s.say('uncle', 'สิบปีแล้วที่ลุงเจอเธอหลับอยู่ในอาคาร 6 ปลุกเท่าไหร่ก็ไม่ตื่น ลุงเลยอุ้มมาวางที่โต๊ะหลังห้องทุกเช้า');
    await s.say('uncle', 'หัวหน้าห้องคนนี้ก็เขียนชื่อเธอลงใบทุกวัน ลุงต้องลบทุกคืน ถ้ามีชื่อ มันจะหาเธอเจอ');
    await s.say('rice', 'ลุงไม่ได้ลบเพราะอยากให้หาย... ลุงซ่อนเขาไว้');
    if (all) {
      await s.narr('ใบบัวยืนอยู่หลังตู้ เบาจนมองทะลุได้ ตัวหนังสือบนแขนเสื้อหลุดร่วงทีละตัว');
      await s.say('hero', 'หน้าแรกในสมุดเธอ ฉันอ่านออกนะ');
      await s.narr('หยิบดินสอขึ้นมา เขียนลงบรรทัดถัดไปในใบรายชื่ออาคาร 6 ช้า ๆ ให้ชัดทุกตัว "ใบบัว"');
      s.sfx('up'); await s.narr('ริบบิ้นที่ปากหลุดออก'); f.buaFree = 1;
      await s.say('bua', '...ขะ... ขอบใจนะ'); await s.say('mai', 'เธอพูดได้แล้ว! เสียงเพราะด้วย!');
      await s.say('bua', 'ฉัน... ยังมีอีกหลายคำเลย ที่อยากพูด'); f.buaHome = 1; f.buaWith = 0; await s.join('bua');
    } else {
      await s.narr('มีเงาเลือน ๆ ยืนอยู่หลังตู้ ในมือกอดสมุด แต่ชื่อบนหน้าแรกอ่านไม่ออก');
      await s.narr('พอเอื้อมมือไป ก็เหลือแค่ดอกบัวกระดาษหนึ่งดอก');
      await s.say('hero', 'ถ้าเรารู้มากกว่านี้... อาจจะเขียนชื่อเธอได้');
    }
    await s.narr('ข้าวหอมดึงกระดาษก้อนสุดท้ายออกจากกริ่ง แล้วส่งเชือกให้');
    await s.black(); s.sfx('bell'); await s.wait(1200);
    await s.cg(all ? 'cg_23' : 'cg_23b');
    await s.narr('กริ่งดังครั้งที่สาม ตัวหนังสือไหลกลับเข้าหนังสือทุกเล่ม ห้องสมุดเต็มไปด้วยเสียงกระดาษพลิก');
    await s.narr('ลิ้นชักในอกบรรณารักษ์แง้มออก มีเสียงเด็กสาวคนหนึ่งดังลอดมา สิบปีช้าไป');
    await s.say('prae', 'จำได้สิ เพราะฉัน—');
    await s.narr('เสียงขาดไปแค่นั้น');
    await s.say('hero', 'เธอตอบ... เธอตอบฉันแล้ว ฉันแค่ไม่ได้ยิน');
    if (st.accuse === 'teacher') await s.say('rice', 'ครูไม่ได้หนีเพราะไม่อยากตอบ เสียงครูถูกเก็บไปก่อนต่างหาก');
    await s.black();
    await s.say('rice', 'เดี๋ยว ใบรายชื่ออาคาร 6... มีหมึกขึ้นมาเอง');
    await s.narr(`ใต้ชื่อ${hero} หมึกสด ๆ กำลังเขียนตัวเองทีละตัวอักษร ฉ่ำเหมือนเพิ่งจรดปากกา`);
    await s.narr('"แพร"');
    await s.say('uncle', 'ลุงมาบอกเรื่องนี้แหละ... ครูแพรหายไปจากอาคาร 1 แล้ว กุญแจเลข 6 ก็หายไปด้วย');
    await s.narr('ลำโพงทั้งโรงเรียนเปิดขึ้นพร้อมกัน เสียงเรียบ ๆ ขานชื่อคนแรก');
    await s.say('voice', `${hero}`);
    await s.narr('จบด่าน 3 · อาคาร 2');
    f.cleared3 = 1; if (!S.gear.includes('pencil')) S.gear.push('pencil'); FP.heal(); FP.save();
    s.then(() => FP.Menu.ending(3));
  },
});
/* หลังจบด่าน 3 ลุงชมพูดเรื่องใหม่ */
const uncle = FP.SCENES.uncle;
FP.SCENES.cart = async s => { if (!FP.S.flags.cartSeen) { FP.S.flags.cartSeen = 1; await s.narr('รถเข็นของสหกรณ์จอดอยู่ มีกระดาษแปะว่า "หยิบได้เลย หยอดเงินในกล่อง ชม"'); } s.then(() => FP.Menu.shop()); };
FP.SCENES.uncle = async s => { if (!FP.S.flags.cleared3) return uncle(s); await s.say('uncle', FP.pick(['ครูแพรเอากุญแจไปดอกเดียว เลข 6', 'ลุงไม่ต้องลบชื่อใครแล้วนะคืนนี้ มือว่างจนแปลก', 'หลังจากนี้หลับระวังหน่อยนะลูก พวกตัวใหญ่มันเห็นเธอแล้ว'])); s.then(() => FP.Menu.shop()); };
}
