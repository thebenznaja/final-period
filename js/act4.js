/* เนื้อเรื่องด่าน 4 — คนที่วิ่งกลับไปไม่ทัน (บทเต็มใน docs/ACT4_STORY.md แผนที่และศัตรูอยู่ใน act4data.js) */
Object.assign(FP.CAST, { insom: { name: 'ผู้ทดลองที่ไม่เคยหลับ' }, coach: { name: 'โค้ชเส้นชัย' }, young: { name: 'แพร (ตอนเด็ก)' }, inner: { name: 'เงาใต้โต๊ะ' } });
/* ตัวเอกอาจไม่ได้อยู่หัวแถว จึงอ่านชื่อจากเซฟ */
Object.defineProperty(FP.CAST.hero, 'name', { get: () => [...FP.S.party, ...FP.S.bench || []].find(c => c.id === 'hero')?.name || FP.S.name });

FP.A4 = {
  SOLO: { mai: ['xlab', 'than', 'ธันวา', ['ตามสถิติ นายไหวอยู่แล้ว', 'ตัวเลขข้างนายนะ', 'ผิดได้ ฉันจดให้เอง']], khun: ['xtrack', 'kong', 'ก้องภพ', ['ยืนให้มั่น!', 'ฉันระวังหลังให้', 'อย่าถอยเชียว!']], bua: ['xcast', 'wa', 'ลูกหว้า', ['ดังกว่านี้อีก!', 'เสียงเธอเพราะออก', 'ฉันร้องคลอให้']], rice: ['xdir', 'pim', 'พิมพ์ดาว', ['จับให้แน่น!', 'หัวหน้าทีมต้องยืนอยู่', 'ฉันเปิดทางให้']], hero: ['xdesk'] },
  TITLE: { mai: 'ไม้เอก: ห้องทดลอง 3,652', khun: 'ขุนพล: ลู่วิ่งที่ไม่มีปลาย', bua: 'ใบบัว: ห้องกระจายเสียง', rice: 'ข้าวหอม: ห้องผู้อำนวยการ', hero: 'โต๊ะหลังห้อง' },
  get s() { return FP.S.a4 ||= { done: {}, t3: null }; },
  all: () => [...FP.S.party, ...FP.S.bench || []],
  get: id => FP.A4.all().find(c => c.id === id),
  set(ids) { const A = this.all(), P = ids.map(id => A.find(c => c.id === id)).filter(Boolean); FP.S.party = P; FP.S.bench = A.filter(c => !P.includes(c)); },
  FULL: ['hero', 'rice', 'mai', 'khun'],
  /* ทีมอาคาร 3 มีตัวเอกนำ อาคาร 4 มีข้าวหอมนำ ที่เหลือผู้เล่นแบ่งเอง */
  team(n) { const t = this.s.t3 ||= ['mai']; return n === 3 ? ['hero', ...t] : ['rice', ...['mai', 'khun', 'bua'].filter(k => !t.includes(k))]; },
  partner() { const p = FP.S.solo && this.SOLO[FP.S.solo]; return p?.[1] ? { id: p[1], name: p[2], text: p[3] } : null; },
  async go(id) {
    const [map] = this.SOLO[id], S = FP.S; S.solo = id; this.set([id]); FP.heal(); const [x, y] = FP.World.find(FP.MAPS[map], 's'); S.respawn = { map, x: x + 1, y };
    await FP.fade(() => { FP.World.enter(map, null, [x + 1, y]); }); FP.HUD();
  },
  /* จบบทเดี่ยว: เลเวลไล่ทันคนที่นำอยู่ ลงแต้มเอง */
  async done(s, id) {
    const S = FP.S, c = this.get(id), top = Math.max(...this.all().map(x => x.lv)), from = c.lv, to = Math.min(FP.GROW.cap, Math.max(c.lv + 1, top - 1)); while (c.lv < to) FP.Char.gain(c, FP.Char.need(c.lv) - c.exp);
    this.s.done[id] = 1; FP.heal(); FP.save(); s.sfx('up'); await s.narr(`${c.name}ผ่านบทของตัวเองแล้ว Lv ${from} → ${c.lv} ได้แต้มสเตตัสและแต้มสกิลไปลงเอง`); await s.narr('หน้าอัปเกรดมีแขนง Burst เปิดขึ้นมาใหม่');
    s.skipping = false; await FP.Grow.open(id); s.then(() => id === 'hero' ? FP.A4.reunite() : FP.Scene.play('a4pick'));
  },
  async reunite() { const S = FP.S; S.solo = null; this.set(this.FULL); FP.heal(); S.respawn = { map: 'xrest', x: 6, y: 3 }; await FP.fade(() => { FP.World.enter('xrest', null, [6, 3]); }); FP.HUD(); },
  async burst(s, id) { const c = this.get(id), B = FP.BURST[id]; FP.Burst.unlock(c); s.sfx('up'); await s.shake(); await s.narr(`ปลดล็อก Burst: ${B.name}`); await s.narr(`แถบ Burst เต็มแล้ว กดเปลี่ยนร่างได้ในศึกนี้ ${B.eff}`); },
  goal() {
    const f = FP.S.flags, d = FP.A4.s.done; if (!f.a4broke) return 'ข้ามสะพานไปอาคาร 3 และ 4';
    if (FP.S.solo) return d[FP.S.solo] ? 'เลือกบทของเพื่อนคนถัดไปที่แสงลอดประตู' : { mai: 'อ่านกระดานทดลอง แล้วคุยกับเงาใต้โต๊ะ', khun: 'ตามเด็กสาวผมหางม้าไปสุดลู่วิ่ง', bua: 'ไปที่ไมโครโฟนไฟแดง', rice: 'พลิกกรอบรูปที่หันเข้าผนัง', hero: 'โต๊ะหลังห้องอุ่นพอดี' }[FP.S.solo];
    if (f.bothBeat) return 'ไปลานกริ่งหน้าโรงยิม'; const L = [!f.sw3 && 'กดคันโยกในอาคาร 3', !f.sw4 && 'กดคันโยกในอาคาร 4'].filter(Boolean); if (L.length) return L.join(' และ') + ' เพื่อเปิดทางให้อีกทีม';
    return [!f.beat3 && 'ผู้ทดลองในอาคาร 3', !f.beat4 && 'โค้ชในอาคาร 4'].filter(Boolean).join(' และ') + ' รออยู่';
  },
};
FP.GOALS.unshift(['cleared4', 'ไปอาคาร 6 จากลานกริ่ง หรือสะพานในอาคาร 1'], ['act4', FP.A4.goal]);
FP.toAct4 = async function () {
  const S = FP.S; FP.mode = 'world'; if (S.flags.a4broke) { const f = FP.A4; if (f.s.done.hero) return f.reunite(); return FP.Scene.play('a4pick'); }
  if (!S.flags.act4) { S.flags.buaWith = 0; FP.heal(); if (!await FP.Scene.play('a4call')) return; S.flags.act4 = 1; } FP.A4.s; S.respawn = { map: 'xbridge', x: 4, y: 2 };
  await FP.World.enter('xbridge', null, [4, 2]); FP.HUD();
};

{
const A = FP.A4, has = id => FP.S.party.some(c => c.id === id), read = L => async s => { for (const t of L) await s.narr(t.replaceAll('{hero}', FP.CAST.hero.name)); };
const bridge = FP.SCENES.bridge;
/* ศึกบทเดี่ยว: ศัตรูเลเวลเท่าคนนั้น เลือดน้อยลงเพราะสู้คนเดียว */
const alone = (s, group, o = {}) => { const c = FP.S.party[0], m = FP.MONSTERS['shade_' + c.id]; m.sub = FP.FACULTIES[c.fac].subjects; if (c.id === 'hero') m.name = 'เงาของ' + c.name; FP.heal(); return s.fight(group, { tough: .75, ...o }); };
Object.assign(FP.SCENES, {
  async bridge(s) {
    const f = FP.S.flags; if (!f.cleared3) return bridge(s);
    const r = await s.choice('จะข้ามสะพานไปที่ไหน', ['อาคาร 3 และ 4: คนที่วิ่งกลับไปไม่ทัน', 'อาคาร 2: ห้องสมุดกลาง', 'อาคาร 5: งานโรงเรียน', 'ยังก่อน']);
    if (r === 0) s.then(() => FP.toAct4()); if (r === 1) s.then(() => FP.toAct3()); if (r === 2) s.then(() => FP.toAct2());
  },
  async toB1(s) { if (await s.choice('กลับอาคาร 1', ['กลับ', 'ยังก่อน']) === 0) s.then(() => { FP.World.enter('hall1', 'j'); }); },

  /* ---------- 1. เสียงขานชื่อ ---------- */
  async a4call(s) {
    const hero = FP.CAST.hero.name, S = FP.S;
    await s.cg('bg_hallbig'); await s.narr('ลำโพงขานชื่อไม่หยุด ทีละคน เสียงเรียบเหมือนอ่านใบรายชื่อ');
    await s.narr('นักเรียนที่ถูกขานลุกขึ้นยืน หลับตา แล้วเดินออกไปในความมืด');
    await s.say('mai', 'ขานทุกสามนาทีครับ เรียงตามเลขที่ ห้องเรามี 40 คน...'); await s.say('rice', 'ไม้เอก หยุดคำนวณก่อน'); await s.say('mai', 'ถ้าหยุดผมจะกลัวครับ');
    await s.say('hero', 'มันเรียกฉันเป็นคนแรก แต่ฉันยังอยู่นี่'); await s.say('rice', 'ก็แกหลับอยู่ตลอดไง ใครเรียกก็ไม่เคยได้ยิน');
    await s.narr(`มือของ${hero}ที่จับราวบันได มองทะลุเห็นลายไม้ เขาดึงมือกลับเข้ากระเป๋า มีแค่ไม้เอกที่เห็น`);
    await s.say('uncle', 'เอาไฟฉายไปนะ อาคาร 4 น่ะ... ลุงไม่ไปนะลูก ลุงเข้าไม่ได้');
    if (!A.get('mai')) await s.join('mai');
    if (!A.get('khun')) { await s.sfx('step'); await s.say('khun', 'รอด้วยสิวะ! อยู่คนเดียวมันน่ากลัวกว่า!'); await s.join('khun'); }
    A.set(A.FULL); FP.heal();
  },

  /* ---------- 2. สะพานที่ขาด ---------- */
  async a4break(s) {
    const hero = FP.CAST.hero.name, st = A.s;
    await s.cg('bg_bridge'); await s.narr('สะพานไม้ยาวเชื่อมอาคาร 3 กับ 4 ลมแรงจนกระดานลั่น'); await s.narr('กระดาษกราฟแผ่นหนึ่งปลิวออกจากกระเป๋าไม้เอก ข้าวหอมคว้าไว้ได้');
    await s.say('rice', '"ความทึบของตัว ต่อจำนวนกริ่ง"... นี่อะไร ไม้เอก'); await s.say('mai', '...กริ่งดังหนึ่งครั้ง ตัวพี่เขาจางลงหนึ่งส่วนหกครับ');
    await s.say('rice', 'แกรู้มานานแค่ไหนแล้ว'); await s.say('hero', 'ตั้งแต่กริ่งครั้งแรก'); await s.say('rice', 'แล้วแกก็เดินไปตีมันต่อ ทุกครั้งเลยเนี่ยนะ!');
    await s.say('khun', 'เฮ้ย ใจเย็นกันก่อน...'); await s.say('rice', 'ฉันเขียนชื่อแกใหม่ทุกวัน ไม่ใช่เพื่อให้แกมาลบตัวเองทิ้งอีกรอบ!');
    st.honest = await s.choice('จะตอบข้าวหอมว่า', ['ฉันควรบอกเธอก่อน', 'บอกไปเธอก็ไม่ยอมอยู่ดี']) === 0 ? 1 : 0;
    if (st.honest) { await s.say('hero', 'ฉันควรบอกเธอก่อน'); await s.say('rice', '...เออ ควร'); await s.narr('เธอยังโกรธ แต่ไม่ได้เดินหนี'); }
    else { await s.say('hero', 'บอกไปเธอก็ไม่ยอมอยู่ดี'); await s.say('rice', 'ใช่! ฉันไม่ยอม! แล้วไง!'); await s.narr('ข้าวหอมเดินแยกไปอีกฝั่งของสะพาน ไม่หันกลับมา'); }
    await s.narr('ลำโพงหยุดขานชื่อกลางคัน แล้วขานห้าชื่อรวดเดียว'); await s.say('voice', `ข้าวหอม ไม้เอก ขุนพล ใบบัว... ${hero}`);
    s.sfx('crash'); await s.shake(); await s.cg('cg_24'); await s.narr(`สะพานหักตรงกลาง ข้าวหอมหันกลับมายื่นมือ ${hero}คว้าไว้ได้`); await s.narr('แต่มือของเธอทะลุผ่านมือเขาไป');
    await s.say('rice', `${hero}!!`); await s.black(); await s.narr('ทุกคนร่วงลงไปคนละทิศ'); FP.S.flags.a4broke = 1; FP.save(); s.then(() => FP.Scene.play('a4pick'));
  },
  async a4pick(s) {
    const S = FP.S, d = A.s.done, L = ['mai', 'khun', 'bua', 'rice'].filter(k => !d[k]); if (d.hero) return s.then(() => A.reunite());
    if (!S.flags.a4broke) return s.narr('สะพานยังทอดไปข้างหน้า');
    if (!L.length) { await s.black(); await s.narr('ทุกคนเจอทางของตัวเองแล้ว เหลืออีกคนเดียว'); return s.then(() => A.go('hero')); }
    s.skipping = false; const i = await s.choice(`จะเล่นบทของใคร (เหลือ ${L.length} คน แล้วจึงถึงบทของ${FP.CAST.hero.name})`, L.map(k => A.TITLE[k])), id = L[i];
    if (id === 'bua' && !A.get('bua')) {
      await s.cg('bg_staff'); await s.narr('ห้องเล็กบุผนังกันเสียง มีเงาเลือน ๆ ยืนกอดสมุดอยู่คนเดียว'); await s.say('wa', 'เธอไม่มีชื่อเหรอ... ฉันก็เคยลืมชื่อตัวเองเหมือนกัน ขอดูสมุดหน่อยนะ');
      await s.narr('ลูกหว้าเปิดหน้าแรก ชื่อหนึ่งถูกขีดฆ่าไว้หนาจนกระดาษเป็นรอย เธอลูบมันแล้วค่อย ๆ อ่านออกเสียง'); await s.say('wa', 'ใบ... บัว ใบบัว! เพราะจะตาย ใครขีดทิ้งเนี่ย'); await s.say('bua', 'ฉัน... ขีดเองค่ะ'); S.flags.buaHome = 1; await s.join('bua');
    }
    s.then(() => A.go(id));
  },

  /* ---------- 3. ไม้เอก + ธันวา ---------- */
  async xlab(s) { await s.cg('cg_25'); await s.narr('ทางเดินยาวเต็มไปด้วยนาฬิกาปลุก ทุกเรือนตั้งเวลาเดียวกัน และไม่มีเรือนไหนดัง'); await s.narr('บนกระดานเป็นลายมือเรียบร้อยแบบครู'); await s.say('than', 'นายเองเหรอ... ฉันนับนาฬิกาอยู่ ได้ 3,652 เรือน'); await s.say('mai', 'ผมกำลังจะนับพอดีครับ'); },
  a4mai1: read(['ครั้งที่ 1 เรียกชื่อ ไม่ตื่น', 'ครั้งที่ 212 เปิดเพลงที่เขาชอบ ไม่ตื่น แต่ยิ้ม']), a4mai2: read(['ครั้งที่ 1,904 ฉันเป็นครูแล้วนะ เธอยังเท่าเดิมเลย']),
  async a4mai3(s) { await s.narr('ครั้งที่ 3,651 พรุ่งนี้เช้าฉันจะลืมอีก ใครอ่านอยู่ ช่วยปลุกเขาที'); await s.say('mai', 'ลายมือครูแพร... ครูล้มเหลวมา 3,651 ครั้ง แล้วยังทำต่อ'); },
  async a4mai(s) {
    if (A.s.done.mai) return s.narr('ใต้โต๊ะว่างเปล่า');
    await s.narr('เงาของไม้เอกนั่งกอดเข่าอยู่ใต้โต๊ะ พูดไม่หยุด'); await s.say('inner', 'ตัวเลขถูกแล้ว ช่วยไม่ได้หรอก ตัวเลขถูกแล้ว ช่วยไม่ได้หรอก'); await s.say('than', 'ตามสถิติ ครั้งต่อไปก็ควรล้มเหลว');
    await s.say('mai', 'ครับ แต่ครูเขาไม่ได้ทำเพราะสถิติ'); await s.say('mai', 'กลัวก็พูดไปเถอะครับ แต่ผมจะเดินไปด้วย พูดไปด้วย'); await A.burst(s, 'mai'); await alone(s, ['shade_mai', 'alarm']);
    await s.narr('เงาหยุดพูด แล้วยื่นชอล์กให้'); await s.narr('ไม้เอกเขียนต่อท้ายกระดาน "ครั้งที่ 3,652 ผมมาช่วยแล้วครับ"'); await A.done(s, 'mai');
  },

  /* ---------- 4. ขุนพล + ก้องภพ ---------- */
  async xtrack(s) { await s.cg('cg_26'); await s.narr('โรงยิมกลายเป็นลู่วิ่งที่มองไม่เห็นปลาย เด็กสาวผมหางม้าผูกริบบิ้นส้มวิ่งผ่านไป แล้ววิ่งผ่านมาอีกรอบ'); await s.say('khun', 'ครูแพร! ...ตอนเด็กเหรอวะ'); await s.say('young', 'ต้องบอกเขา... ต้องกลับไปบอกเขา... บอกใครนะ'); await s.say('kong', 'เรียกไปก็ไม่ได้ยินหรอก ฉันเคยเป็นแบบนั้น วิ่งอยู่ในคืนเดิม'); },
  a4khun1: read(['รอยเท้าคู่เดียวซ้อนกันเป็นร้อยรอบ บางรอยลึกเหมือนวิ่งมาสุดแรง']), a4khun2: read(['ป้ายเขียนว่า "เส้นชัย" พอเดินเข้าไปใกล้ มันถอยหลังไปสามก้าว']), a4khun3: read(['ริบบิ้นสีส้มแบบเดียวกับที่ครูแพรผูกทุกวัน ปลายเปื่อยเหมือนผ่านมาสิบปี']),
  async a4khun(s) {
    if (A.s.done.khun) return s.narr('เด็กสาววิ่งต่อไปข้างหน้า คราวนี้ไม่มีอะไรไล่ตาม');
    await s.cg('cg_26'); await s.narr('เงาดำสูงเท่าอัฒจันทร์ไล่หลังเด็กสาวมา ขาของขุนพลสั่น'); await s.say('khun', 'ฉันตัวใหญ่ที่สุดในทีม แต่ยืนข้างหลังคนอื่นตลอดเลย'); await s.say('kong', 'แล้ววันนี้ล่ะ');
    await s.say('khun', 'วันนี้ไม่มีใครให้ยืนข้างหลังแล้วนี่หว่า... ครู! วิ่งไปเลย ข้างหลังผมกันเอง!'); await A.burst(s, 'khun'); await alone(s, ['line', 'shoe']);
    await s.say('kong', 'ขาไม่สั่นแล้วนี่'); await s.say('khun', 'สั่นโว้ย แต่มันเดินหน้าได้'); await A.done(s, 'khun');
  },

  /* ---------- 5. ใบบัว + ลูกหว้า ---------- */
  async xcast(s) { await s.narr('ไมโครโฟนตัวหนึ่งเปิดไฟแดง ไม่มีใครนั่งอยู่ แต่เสียงขานชื่อออกมาจากมัน'); await s.say('wa', 'ถ้าอยากให้หยุด ต้องมีคนพูดทับมัน... พูดดัง ๆ ด้วย'); },
  a4bua1: read(['ม้วนเทปเก่าเขียนว่า "คืนก่อนปิดอาคาร 6" ฟังได้แค่เสียงฝีเท้าวิ่ง']), a4bua2: read(['ตารางออกอากาศทุกช่องเขียนคำเดียวกัน "ขานชื่อ"', 'ช่องผู้ประกาศว่างมาสิบปี']), a4bua3: read(['ไฟป้ายติดค้าง สวิตช์ปิดไม่มีผล']),
  async a4bua(s) {
    if (A.s.done.bua) return s.narr('ไฟแดงดับแล้ว ไมค์ยังอุ่นอยู่');
    await s.cg('cg_27'); await s.say('bua', 'ฉัน... เสียงฉันเบา'); await s.say('wa', 'ไมค์มันไม่ได้ต้องการคนเสียงดัง มันต้องการคนที่มีเรื่องจะพูด'); await s.narr('ใบบัวจับไมค์ ริบบิ้นเก่าลอยขึ้นมาจะปิดปากเธออีกครั้ง เธอฉีกมันออก'); FP.S.flags.buaFree = 1;
    await A.burst(s, 'bua'); await alone(s, ['line', 'alarm']);
    await s.cg('cg_27'); await s.say('bua', `ข้าวหอม ไม้เอก ขุนพล ${FP.CAST.hero.name}! ได้ยินไหม นี่ใบบัว! ทุกคนยังอยู่ ฉันจดไว้หมดแล้ว!`); await s.narr('ทั้งสี่คนเงยหน้าขึ้นพร้อมกัน ไม่ว่าจะอยู่ที่ไหน'); await A.done(s, 'bua');
  },

  /* ---------- 6. ข้าวหอม + พิมพ์ดาว ---------- */
  async xdir(s) { await s.narr('ห้องที่ไม่มีใครเข้ามาสิบปี บนผนังมีรูปถ่ายผู้อำนวยการทุกคน กรอบสุดท้ายหันหน้าเข้าผนัง'); await s.say('pim', 'หัวหน้าทีมที่ปล่อยมือลูกทีม... ฉันก็เคย รู้ว่ามันรู้สึกยังไง'); await s.say('rice', 'ฉันจับแล้ว มันทะลุไป'); await s.say('pim', 'งั้นครั้งหน้าก็จับให้แน่นกว่าเดิม ไม่ใช่เลิกจับ'); },
  a4rice1: read(['"ประกาศปิดอาคาร 6 เนื่องจากนักเรียนเหลือน้อย" ช่องคนลงนามถูกขูดจนเป็นรู']), a4rice2: read(['ในลิ้นชักมีใบลาออกลงวันที่หลังปิดอาคารสามวัน แนบใบสมัครตำแหน่งภารโรงมาด้วย']), a4rice3: read(['ถ้วยรางวัลวิ่งผลัดของอาคาร 6 ถูกเช็ดจนวับอยู่ใบเดียว']),
  async a4rice(s) {
    if (A.s.done.rice) return s.narr('รอยยิ้มในรูปเป็นรอยยิ้มเดียวกับหลังเคาน์เตอร์สหกรณ์');
    await s.narr('เงาของข้าวหอมยืนขวางกรอบรูปไว้'); await s.say('inner', 'จะเปิดดูทำไม เดี๋ยวก็ต้องปล่อยมือใครอีกคน'); await s.say('rice', 'ฉันไม่ปล่อยใครอีกแล้ว จะเรียกให้ครบทุกชื่อเลยคอยดู!'); await A.burst(s, 'rice'); await alone(s, ['shade_rice']);
    await s.cg('cg_28'); await s.narr('ข้าวหอมพลิกกรอบรูป คนในรูปใส่สูท ยิ้มอ่อนโยน เป็นหน้าที่เธอเห็นทุกวันหลังเคาน์เตอร์สหกรณ์'); await s.say('rice', '...ลุงชม'); await A.done(s, 'rice');
  },

  /* ---------- 7. ตัวเอก: ปุ่มบนจอค่อย ๆ หายไป ---------- */
  async xdesk(s) { await s.narr('ไม่มีใครอยู่เป็นเพื่อน ห้องเรียนว่าง แดดบ่าย เสียงพัดลมเพดาน'); await s.narr('โต๊ะตัวเดิมอุ่นพอดี'); },
  async a4hero1(s) { await s.say('proctor', 'นั่งลง ไม่มีข้อสอบแล้ว'); }, async a4hero2(s) { await s.say('emcee', 'ไม่มีใครต้องลากันแล้วครับ'); }, async a4hero3(s) { await s.say('lib', '"หลับเถอะ ครั้งนี้จะไม่มีใครปลุก"'); },
  async a4hero(s) {
    const hero = FP.CAST.hero.name; if (A.s.done.hero) return s.narr('โต๊ะเย็นแล้ว');
    await s.cg('bg_room'); await s.narr('เงาสามร่างยืนล้อมโต๊ะ ไม่มีใครขวาง ไม่มีใครเร่ง'); await s.choice('จะทำอะไรดี', ['ลุกขึ้น', 'มองไปรอบ ๆ', 'แกล้งหลับ']);
    await s.narr('แดดอุ่นจนขยับตัวไม่ไหว จอมืดลงนิดหนึ่ง'); await s.choice('จะทำอะไรดี', ['มองไปรอบ ๆ', 'แกล้งหลับ']); await s.narr('เสียงพัดลมช้าลง จำไม่ได้แล้วว่ากำลังจะไปไหน'); await s.choice('...', ['แกล้งหลับ']);
    await s.black(); await s.narr('เงียบ'); await s.say('bua', `${hero}! ได้ยินไหม`); await s.say('mai', 'ตามที่คำนวณพี่ต้องได้ยินแล้วครับ ถ้าไม่ได้ยินก็แปลว่าผมคำนวณผิด ซึ่งก็ผิดได้ครับ แต่ตื่นเถอะครับ'); await s.say('khun', 'ตื่นสิวะ! มันมืด!');
    for (let i = 0; i < 3; i++) { s.sfx('drum'); await s.wait(350); } await s.narr('แล้วก็เสียงเคาะโต๊ะสามครั้ง แบบที่ข้าวหอมเคาะทุกคาบ'); await s.choice('...', ['ตื่น']);
    s.sfx('up'); await s.cg('cg_29'); await s.say('hero', 'ฉันขอสามข้อนั้นเอง เพราะงั้นฉันขอคืนเอง'); await s.say('hero', '...แล้วก็ขอโทษนะ ที่ให้เฝ้ากันมาตั้งสิบปี'); await A.burst(s, 'hero'); await alone(s, ['shade_hero', 'alarm']);
    await s.narr('เงาสามร่างก้มหัวให้ แล้วเดินออกจากห้องไปทีละคน'); await A.done(s, 'hero');
  },

  /* ---------- 8. กลับมาเจอกัน ---------- */
  async xrest(s) {
    await s.narr('ประตูห้าบานเปิดเข้าห้องเดียวกัน ทุกคนพูดพร้อมกันจนฟังไม่ออก'); await s.narr('มีแค่ข้าวหอมที่ไม่พูด เธอเดินไปยืนอีกมุมห้อง'); await s.say('mai', 'พี่เขาโกรธอยู่ครับ แต่เคาะโต๊ะแรงกว่าใครเลย');
    await s.say('khun', 'อาคาร 3 กับ 4 ล็อกกันคนละที ต้องแยกกันไปเปิดให้อีกฝั่ง'); await s.say('rice', 'ฉันนำทีมอาคาร 4 เอง'); await s.narr('แบ่งทีมได้ที่กระดานกลางห้อง สองทีมจะมารวมกันก่อนเจอบอส');
  },
  async a4split(s) {
    const st = A.s, P = ['mai', 'khun', 'bua']; if (FP.S.flags.bothBeat) return s.narr('ไม่ต้องแยกกันแล้ว');
    for (;;) { s.skipping = false; const nm = n => A.team(n).map(k => A.get(k).name).join(' '), t = st.t3 ||= ['mai'], r = await s.choice(`อาคาร 3: ${nm(3)} · อาคาร 4: ${nm(4)}`, [...P.map(k => `ย้าย${A.get(k).name}ไปอาคาร ${t.includes(k) ? 4 : 3}`), 'ตามนี้']); if (r === 3) return; const k = P[r]; st.t3 = t.includes(k) ? t.filter(x => x !== k) : [...t, k]; FP.save(); }
  },
  async a4go3(s) { A.set(FP.S.flags.bothBeat || FP.S.flags.beat3 ? A.FULL : A.team(3)); FP.save(); s.then(() => FP.World.enter('x3', 'a')); },
  async a4go4(s) { A.set(FP.S.flags.bothBeat || FP.S.flags.beat4 ? A.FULL : A.team(4)); FP.save(); s.then(() => FP.World.enter('x4', 'a')); },
  a4lock3: read(['ประตูมีแม่กุญแจนาฬิกา เข็มไม่ขยับ ต้องกดคันโยกจากอาคาร 4']), a4lock4: read(['ประตูเหล็กล็อกจากอีกอาคาร ต้องกดคันโยกจากอาคาร 3']), a4bellLock: read(['เสียงนกหวีดกับเสียงนาฬิกายังดังอยู่ ออกไปตอนนี้ไม่ได้']),
  async a4sw3(s) { if (FP.S.flags.sw3) return s.narr('คันโยกถูกดึงลงแล้ว'); FP.S.flags.sw3 = 1; s.sfx('crash'); await s.narr('คันโยกฝืดเหมือนไม่มีใครแตะมาสิบปี เสียงประตูเหล็กในอาคาร 4 เปิดดังก้องมา'); },
  async a4sw4(s) { if (FP.S.flags.sw4) return s.narr('คันโยกถูกดึงลงแล้ว'); FP.S.flags.sw4 = 1; s.sfx('crash'); await s.narr('ดึงคันโยกลง เสียงนาฬิกาในอาคาร 3 เดินพร้อมกันครั้งหนึ่ง แล้วประตูก็ปลดล็อก'); },
  a4note3: read(['บันทึกหลังกระดาน "ขอให้เขาตื่น" เขียนซ้ำจนเต็ม', 'ด้านล่างมีลายมือเดียวกันแต่เก่ากว่า "ฉันเป็นคนขอเหรอ"']), a4note4: read(['สถิติวิ่ง 100 เมตรหญิง อาคาร 6: แพร', 'มีคนเขียนดินสอไว้ข้าง ๆ "เร็วขนาดนี้ยังไปไม่ทัน"']),

  /* ---------- 9. บอสอาคาร 3 ---------- */
  async a4insom(s) {
    const S = FP.S, f = S.flags; if (f.beat3) return;
    if (!f.seenInsom) { await s.narr('ร่างในเสื้อกาวน์ หัวเป็นนาฬิกาปลุก แขนเป็นหลอดแก้ว มันยืนบังเตียงว่างไว้'); await s.say('insom', 'การทดลองครั้งที่ 3,653 เริ่มได้ ห้ามหลับ ห้ามฝัน ห้ามล้มเหลว'); await s.say('hero', 'ครูแพรทำแบบนี้มาสิบปีเลยเหรอ'); await s.say('insom', 'เธอลืมทุกเช้า ฉันไม่เคยลืม ฉันคือทุกครั้งที่เธอล้มเหลว'); f.seenInsom = 1; }
    await s.narr('ทีมจากอาคาร 4 วิ่งข้ามมาทัน ทุกคนรวมตัวกันแล้ว'); A.set(A.FULL); FP.heal(); await s.fight(['insom']);
    f.beat3 = 1; if (f.beat4) f.bothBeat = 1; await s.narr('นาฬิกาบนหัวเริ่มเดินเป็นครั้งแรก'); await s.say('insom', 'ขอบันทึกผล... ผู้หลับ... ตื่นแล้ว ยิ้มด้วย'); FP.heal(); FP.save(); if (f.bothBeat) await s.narr('ได้ยินเสียงประตูลานกริ่งเปิด');
  },
  /* ---------- 10. บอสอาคาร 4 ---------- */
  async a4coach(s) {
    const S = FP.S, f = S.flags; if (f.beat4) return;
    if (!f.seenCoach) { await s.narr('ร่างสูงเท่าอัฒจันทร์ นกหวีดแทนปาก ลากเส้นชัยถอยหลังไปเรื่อย ๆ'); await s.say('coach', 'ช้าไป! ช้าไปสิบปี! วิ่งใหม่!'); await s.say('young', 'ฉันไม่ทันอีกแล้ว...'); await s.say('rice', 'ครูไม่ได้มาช้าค่ะ ครูแค่มาคนเดียว'); f.seenCoach = 1; }
    await s.narr('ทีมจากอาคาร 3 วิ่งข้ามมาทัน ทุกคนรวมตัวกันแล้ว'); A.set(A.FULL); FP.heal(); await s.fight(['coach']);
    f.beat4 = 1; if (f.beat3) f.bothBeat = 1; await s.narr('ข้าวหอมจับมือแพรวิ่งผ่านเส้นชัย แพรหยุดหอบ แล้วหันมามองเต็มตาเป็นครั้งแรก'); await s.say('young', 'นึกออกแล้ว ฉันต้องไปบอกเขา'); await s.say('rice', 'บอกว่าอะไรคะ'); await s.say('young', 'ต้องบอกเขาเองสิ');
    if (!S.gear.includes('ribbon6')) S.gear.push('ribbon6'); s.sfx('up'); await s.narr('เธอยิ้ม แล้วหายไป เหลือริบบิ้นสีส้มเส้นหนึ่งในมือข้าวหอม (ใส่ได้ในเมนู)'); FP.heal(); FP.save(); if (f.bothBeat) await s.narr('ได้ยินเสียงประตูลานกริ่งเปิด');
  },

  /* ---------- 11–13. ลุงชม ข้าวหอม และกริ่งสองใบ ---------- */
  async a4bell(s) {
    const S = FP.S, f = S.flags, st = A.s, hero = FP.CAST.hero.name; if (f.cleared4) return; A.set(A.FULL);
    if (!f.uncleTold) {
      await s.narr('ลุงชมยืนอยู่หน้าประตู ถือกรอบรูปเก่า ในรูปเขาใส่สูท ใต้รูปเขียนว่า "ผู้อำนวยการ"'); await s.say('rice', 'หนูเห็นรูปในห้องนั้นแล้วค่ะ ลุง... เป็นคนเซ็นปิดอาคาร 6'); await s.say('uncle', 'ลุงยืนตรงหน้าประตู ขานชื่อทีละคน ทุกชื่อมีคนตอบครบ ลุงก็เลยพูดว่า...');
      await s.say('hero', '"ทุกคนในรายชื่ออยู่ที่นี่ครบแล้ว"'); await s.say('uncle', 'ใช่ แล้วลุงก็ล็อก'); await s.narr('เงียบไปนาน'); await s.say('hero', 'ชื่อผมไม่มีในใบ เพราะผมลบเอง'); await s.say('uncle', 'แต่คนล็อกคือลุง ลุงนับชื่อ ไม่ได้นับคน');
      st.uncle = await s.choice('จะตอบลุงชมว่า', ['ลุงอุ้มผมมาส่งทุกเช้าไม่ใช่เหรอ', 'ผมขอคิดก่อน']) === 0 ? 1 : 0;
      if (st.uncle) { await s.say('hero', 'ลุงอุ้มผมมาส่งทุกเช้าไม่ใช่เหรอ'); await s.narr('ลุงชมก้มหน้าอยู่นาน แล้วถอดหมวกใบเก่าสวมให้'); if (!S.gear.includes('dhat')) S.gear.push('dhat'); s.sfx('up'); await s.narr('ได้หมวกผู้อำนวยการ (ใส่ได้ในเมนู)'); }
      else { await s.say('hero', 'ผมขอคิดก่อน'); await s.narr('ลุงชมพยักหน้า แล้วส่งกุญแจสำรองให้เงียบ ๆ'); f.spareKey = 1; } f.uncleTold = 1; FP.save();
    }
    if (!f.riceBeat) {
      await s.narr('กริ่งสองใบอยู่ตรงหน้า ข้าวหอมยืนขวางไว้'); await s.say('rice', 'ตีสองใบนี้ แกจะเหลือแค่ส่วนเดียวจากหก'); await s.say('hero', 'แต่คนอื่นจะได้กลับบ้าน'); await s.say('rice', 'แล้วบ้านแกล่ะ! ใครจะพาแกกลับ!');
      for (;;) {
        s.skipping = false; if (await s.choice(`${hero} ปะทะ ข้าวหอม · เธอถามเรื่องที่เดินมาด้วยกัน แพ้ก็ลองใหม่ได้`, ['รับคำท้า', 'ขอเตรียมตัวก่อน']) === 1) return s.leave(); FP.heal(); FP.riceFoe(st.honest);
        const r = await FP.startBattle(['ricefoe'], { noFlee: true, soft: true, only: ['hero'], flat: A.get('rice').lv }); FP.mode = 'scene'; if (r.won) break; await s.say('rice', 'ลุกไหวไหม... แกแพ้แล้ว กลับไปนั่งกับฉันเถอะ');
      }
      f.riceBeat = 1; FP.heal(); FP.save();
    }
    await s.narr('ข้าวหอมนั่งลงกับพื้น'); await s.say('rice', 'ถ้าตีแล้วแกหายไป ฉันจะเกลียดแกที่สุดเลย'); await s.say('hero', 'งั้นก็อย่าลืมเกลียดนะ จะได้จำได้'); await s.say('rice', '...ไอ้บ้า'); await s.narr('เธอยื่นเชือกกริ่งให้เส้นหนึ่ง แล้วจับอีกเส้นไว้เอง'); await s.say('rice', 'พร้อมกันนะ');
    s.sfx('up'); await s.shake(); await s.narr('ทั้งห้าคนจับเชือกพร้อมกัน กริ่งดังครั้งที่สี่และห้า'); await s.cg('cg_30'); await s.narr('ที่ว่างหลังโรงเรียนมีเสียงไม้ลั่น อาคาร 6 ผุดขึ้นมาทีละชั้น ครูแพรยืนอยู่หน้าประตู มือถือกุญแจเลข 6');
    await s.say('teacher', 'มาแล้วเหรอ คนขี้เซา'); await s.say('hero', 'ครูจำได้แล้ว'); await s.say('teacher', 'เธอถามว่าพรุ่งนี้ฉันจะยังจำเธอได้ไหม ขอโทษที่ตอบช้านะ'); await s.narr('ลำโพงทั้งโรงเรียนพูดพร้อมกับเธอ เป็นเสียงเดียวกัน ตอนอายุสิบเจ็ด');
    await s.say('teacher', 'จำได้สิ เพราะฉันจะเป็นคนมาปลุกเธอเอง'); await s.say('mai', 'เสียงที่ขานชื่อ... คือครูมาตลอด'); await s.say('teacher', 'มันเรียกหาคนคนเดียวมาสิบปี แค่ไม่รู้ว่าต้องเรียกชื่อไหน เลยเรียกทุกคน');
    await s.narr(`มือของ${hero}กลับมาทึบเหมือนเดิม ส่วนปลายนิ้วของครูแพรเริ่มจางลง`); await s.say('hero', 'ครู มือครู...'); await s.say('teacher', 'อาคารนี้ต้องมีคนหลับอยู่ข้างในหนึ่งคนเสมอ ฉันเพิ่งเข้าใจเมื่อคืนนี้เอง'); await s.say('rice', 'ไม่นะ ครู!');
    await s.cg('cg_31'); await s.say('teacher', 'คาบนี้ครูสอนแทนให้นะ'); s.sfx('crash'); await s.narr('ประตูอาคาร 6 ปิดลง เสียงกุญแจล็อกจากข้างใน'); await s.narr(`ข้าวหอมคลี่ใบรายชื่อ ม.4/5 บรรทัดที่ 41 มีชื่อ${hero}เขียนด้วยหมึก ลบไม่ออกแล้ว ส่วนใบรายชื่ออาคาร 6 เหลือชื่อเดียว "แพร"`);
    await s.black(); await s.narr('ลำโพงเงียบไปครู่หนึ่ง แล้วมีเสียงใหม่ที่ไม่มีใครรู้จัก ถามคำถามแรก'); await s.say('voice', 'ใครนั่งโต๊ะหลังห้อง'); await s.narr('จบด่าน 4 · อาคาร 3 และ 4');
    f.cleared4 = 1; FP.heal(); FP.save(); s.then(() => FP.Menu.ending(4));
  },
});
}
/* ข้าวหอมฝั่งตรงข้าม: ค่าพลังและท่าตามที่ผู้เล่นอัปไว้จริง */
FP.riceFoe = function (honest) {
  const c = FP.A4.get('rice'), t = FP.Char.stats(c), m = FP.MONSTERS.ricefoe, k = FP.FACULTIES[c.fac].atk === 'str' ? 'phys' : 'mag', L = FP.Char.known(c).filter(s => s.pow && (s.k === 'phys' || s.k === 'mag')).slice(-3);
  Object.assign(m, { at: c.lv, st: { hp: Math.round(t.hp * (honest ? 4.6 : 5.8)), str: Math.round(t.str * .95), mag: Math.round(t.mag * .95), def: t.def, res: t.res }, acts: [{ name: 'เคาะโต๊ะ', w: 2, k, pow: .85 }, ...L.map(s => ({ name: s.name, w: 2, k: s.k, pow: Math.min(1.25, Math.max(.8, s.pow * (s.hits || 1) * .55)), el: s.el }))] });
};
if (FP.ART) {
  const R = (id, name, pr = 2) => { FP.ART[id] ||= { g: 'act4', id, name, desc: '', pr }; };
  for (const [id, n] of [['cg_24', 'สะพานหัก'], ['cg_25', 'ห้อง 3,652'], ['cg_26', 'ลู่วิ่งไม่มีปลาย'], ['cg_27', 'เสียงแรกของใบบัว'], ['cg_28', 'กรอบรูปสุดท้าย'], ['cg_29', 'ตื่น'], ['cg_30', 'อาคาร 6 ผุดขึ้น'], ['cg_31', 'ประตูปิด'], ['bg_bridge', 'สะพานอาคาร 3–4'], ['bg_track', 'ลู่วิ่ง'], ['bg_bell', 'ลานกริ่ง'], ['foe_ricefoe', 'ข้าวหอม']]) R(id, n); FP.ART.port_young ||= FP.ART.port_prae; FP.ART_READY.port_young = FP.ART_READY.port_prae;
}
