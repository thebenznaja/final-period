/* ข้อมูลด่าน 5 (ด่านจบ) — คาบสุดท้าย (อาคาร 6): ศัตรู แผนที่ คำถามที่ไม่มีใครตอบ และกติกาบอส (บทพูดอยู่ใน act5.js) */
Object.assign(FP.MONSTERS, {
  chair: { name: 'เก้าอี้ที่ไม่มีใครนั่ง', act: 5, trait: 'seat', at: 17, lv: 3, sub: ['social', 'gen'], iq: .55, weak: ['fire', 'phys'], res: ['word'],
    st: { hp: 2350, str: 76, mag: 45, def: 24, res: 17 }, exp: 230, coin: 60, drop: [['bread', .4]],
    acts: [{ name: 'ขาเก้าอี้ฟาด', w: 3, k: 'phys', pow: 1.05 }, { name: 'ล้มทับทั้งแถว', w: 2, k: 'phys', pow: .66, all: true }], desc: 'เก้าอี้นักเรียนเก่าซ้อนกันเป็นตัว พนักพิงเป็นหน้าเศร้า ขยับหาคนมานั่ง' },
  moth: { name: 'ผีเสื้อกลางคืนกินชื่อ', act: 5, trait: 'eat', at: 17, lv: 3, sub: ['thai', 'eng'], iq: .57, weak: ['light', 'elec'], res: ['water'],
    st: { hp: 2060, str: 52, mag: 78, def: 17, res: 23 }, exp: 232, coin: 58, drop: [['tea', .4]],
    acts: [{ name: 'เกล็ดปีกฟุ้ง', w: 3, k: 'mag', pow: .66, all: true, fx: [['atkDown', 2, .3]] }, { name: 'เล็มชื่อ', w: 2, k: 'mag', pow: 1.05 }], desc: 'ผีเสื้อกลางคืนปีกเป็นใบรายชื่อเก่า มีรูแหว่งตรงที่เคยเป็นชื่อคน' },
  hand: { name: 'เข็มวินาทีที่ค้าง', act: 5, trait: 'minute', at: 18, lv: 3, sub: ['math', 'sci', 'it'], iq: .56, weak: ['sound', 'water'], res: ['elec'],
    st: { hp: 2200, str: 80, mag: 58, def: 20, res: 19 }, exp: 240, coin: 62, drop: [['eraser', .35]],
    acts: [{ name: 'แทงนาทีที่ 29', w: 3, k: 'phys', pow: 1.1 }, { name: 'กวาดครบรอบ', w: 2, k: 'phys', pow: .68, all: true }], desc: 'ร่างผอมแหลมเหมือนเข็มนาฬิกา หัวเป็นหน้าปัดร้าว กระตุกอยู่ที่ขีดเดิม' },
  coat: { name: 'เครื่องแบบไร้คน', act: 5, trait: 'copy', at: 18, lv: 3, sub: ['health', 'art', 'gen'], iq: .56, weak: ['word', 'fire'], res: ['phys'],
    st: { hp: 2280, str: 68, mag: 68, def: 19, res: 19 }, exp: 240, coin: 60, drop: [['balm', .2]],
    acts: [{ name: 'แขนเสื้อรัด', w: 3, k: 'phys', pow: 1.05 }, { name: 'กระดุมกระเด็น', w: 2, k: 'phys', pow: .66, all: true }], desc: 'ชุดนักเรียนเก่าลอยเป็นรูปคน ไม่มีใครอยู่ข้างใน จำท่าของทุกคนไปใช้' },
  exam6: { name: 'ผู้คุมสอบที่รอคืนข้อสอบ', act: 5, boss: true, gimmick: 'exam', at: 18, lv: 3, sub: ['thai', 'math', 'sci', 'social', 'eng'], iq: .55, weak: ['sound', 'light'], res: [],
    st: { hp: 10800, str: 72, mag: 80, def: 21, res: 21 }, exp: 900, coin: 300, drop: [['balm', 1]],
    acts: [{ name: 'ปากกาแดงขีดฆ่า', w: 3, k: 'phys', pow: 1.1 }, { name: 'แจกข้อสอบ', w: 2, k: 'mag', pow: .68, all: true }], desc: '' },
  count: { name: 'ผู้อำนวยการที่นับแต่ชื่อ', act: 5, boss: true, gimmick: 'count', at: 18, lv: 3, sub: ['social', 'thai', 'gen', 'math'], iq: .56, weak: ['light', 'word'], res: ['phys'],
    st: { hp: 17500, str: 82, mag: 78, def: 23, res: 22 }, exp: 1250, coin: 480, drop: [['balm', 1]],
    acts: [{ name: 'ตราประทับปิดอาคาร', w: 3, k: 'phys', pow: 1.08 }, { name: 'ประกาศฉบับสุดท้าย', w: 2, k: 'mag', pow: .68, all: true, fx: [['defDown', 2, .3]] }, { name: 'ล็อกประตู', w: 1, k: 'phys', pow: .6, all: true, alarm: 2 }], desc: 'ชุดสูทเทาไม่มีหน้า ตรงหน้าเป็นใบรายชื่อเปล่า มือซ้ายถือพวงกุญแจยักษ์' },
  period: { name: 'คาบสุดท้าย', act: 5, boss: true, gimmick: 'last', at: 19, lv: 3, sub: ['thai', 'eng', 'math', 'sci', 'social', 'health', 'art', 'it'], iq: .57, weak: ['sound', 'light'], res: [],
    st: { hp: 20000, str: 86, mag: 90, def: 23, res: 24 }, exp: 2400, coin: 1529, drop: [],
    acts: [{ name: 'โต๊ะทั้งห้องถล่ม', w: 3, k: 'phys', pow: 1.08 }, { name: 'แดดบ่ายที่ไม่ตกดิน', w: 2, k: 'mag', pow: .7, all: true }, { name: 'อีกแค่นาทีเดียว', w: 1, k: 'mag', pow: .55, all: true, alarm: 2 }], desc: 'ห้องเรียนทั้งห้องลุกขึ้นยืน โต๊ะเป็นไหล่ กระดานเป็นอก นาฬิกา 15:29 เป็นหน้า แดดบ่ายส่องออกมาจากข้างใน' },
});
Object.assign(FP.TRAITS, { seat: 'ตั้งโต๊ะกันตัว', eat: 'กินแถบ Burst', minute: 'ขโมยเวลา' });
FP.EQUIPS.watch6 = { name: 'นาฬิกาที่เดินถึง 15:30', price: 0, st: { wit: 10, hp: 40 }, desc: 'ไหวพริบ +10 เลือด +40' };

{
const door = (to, at, side, o = {}) => ({ type: 'door', to, at, side, ...o }), sign = (name, scene, o = {}) => ({ type: 'sign', name, scene, ...o });
FP.MAPS.xbell.rows[0] = '#########m########'; FP.MAPS.xbell.ents.m = sign('ทางไปอาคาร 6', 'toB6');
Object.assign(FP.MAPS, {
  ygate: { name: 'หน้าอาคาร 6', lv: 17, floor: 1, theme: 'roof', night: 1, bg: 'cg_30', rows: [
    '#########b##########',
    '#P................P#',
    '#..................#',
    '#.....1111111111...#',
    '#...w..........p...#',
    '#..................#',
    '#..s............r..#',
    '#P................P#',
    '#########a##########'],
    ents: { a: sign('ทางกลับลานกริ่ง', 'fromB6'), b: door('yhall', 'a', 'up', { label: 'ประตูอาคาร 6', need: 'gate6', lock: 'a5gate' }), s: { type: 'save', name: 'ม้านั่งไม้เก่า' }, w: { type: 'npc', who: 'uncle', name: 'ลุงชม', scene: 'a5uncle', unless: 'gate6' }, p: { type: 'npc', who: 'pim', name: 'พิมพ์ดาว', scene: 'a5king' }, r: sign('ป้ายอาคารที่ไม่มีเลข', 'a5sign'), 1: { type: 'trigger', scene: 'a5arrive', once: 'seen6' } } },
  yhall: { name: 'อาคาร 6 ชั้น 1', lv: 17, floor: 1, theme: 'hall', night: 1, bg: 'bg_b6', rows: [
    '###x#######b######z######',
    '#P.....k...............P#',
    '#...f...................#',
    '#.......................#',
    '#.........u......g......#',
    '#s......................#',
    '#P.....h..........q....P#',
    '#####y######a############'],
    ents: { a: door('ygate', 'b', 'down', { label: 'ลานหน้าอาคาร' }), b: door('yhall2', 'a', 'up', { label: 'บันไดขึ้นชั้น 2', need: 'wish3', lock: 'a5stairs' }), x: door('yexam', 'a', 'up', { label: 'ห้องสอบที่ยังไม่หมดเวลา' }), y: door('yfair', 'a', 'down', { label: 'ห้องที่ไฟงานยังสว่าง' }), z: door('ybook', 'a', 'up', { label: 'ห้องตู้บัตรใบเดียว' }), k: sign('ตู้เหล็กของผู้อำนวยการ', 'a5locker'), s: { type: 'save', name: 'ม้านั่งใต้บอร์ด' }, q: sign('บอร์ดกิจกรรมสิบปีก่อน', 'a5board'), u: { type: 'chest', item: 'tea', n: 4 }, f: { type: 'foe', group: ['chair', 'moth'], roam: 1 }, g: { type: 'foe', group: ['hand', 'chair'], roam: 1 }, h: { type: 'foe', group: ['moth', 'coat'], roam: 1 } } },
  yexam: { name: 'ห้องสอบที่ยังไม่หมดเวลา', lv: 17, floor: 1, theme: 'room', night: 0, bg: 'bg_room', rows: [
    '##################',
    '#..BBBBBBBB.....P#',
    '#.......n........#',
    '#..D..D..D..D....#',
    '#................#',
    '#..D..D..D..D....#',
    '#..s.............#',
    '########a#########'],
    ents: { a: door('yhall', 'x', 'down', { label: 'ชั้น 1' }), n: { type: 'npc', who: 'proctor', name: 'ผู้คุมสอบ', scene: 'a5wish1', reach: 2 }, s: { type: 'save', name: 'โต๊ะสอบว่าง' } } },
  yfair: { name: 'ห้องที่ไฟงานยังสว่าง', lv: 17, floor: 1, theme: 'big', night: 1, bg: 'bg_fest', rows: [
    '##################',
    '#P..............P#',
    '#.......n........#',
    '#................#',
    '#................#',
    '#..s........u....#',
    '#P..............P#',
    '########a#########'],
    ents: { a: door('yhall', 'y', 'down', { label: 'ชั้น 1' }), n: { type: 'npc', who: 'emcee', name: 'พิธีกร', scene: 'a5wish2', reach: 2 }, s: { type: 'save', name: 'ลังน้ำอัดลม' }, u: { type: 'chest', item: 'bread', n: 4 } } },
  ybook: { name: 'ห้องตู้บัตรใบเดียว', lv: 17, floor: 1, theme: 'room', night: 1, bg: 'bg_library', rows: [
    '##################',
    '#KKKK......KKKKK.#',
    '#.......n........#',
    '#................#',
    '#..T..T....T..T..#',
    '#..s.............#',
    '########a#########'],
    ents: { a: door('yhall', 'z', 'down', { label: 'ชั้น 1' }), n: { type: 'npc', who: 'lib', name: 'บรรณารักษ์', scene: 'a5wish3', reach: 2 }, s: { type: 'save', name: 'เก้าอี้อ่านหนังสือ' } } },
  yhall2: { name: 'อาคาร 6 ชั้น 2 ทางเดิน 15:29', lv: 18, floor: 2, theme: 'hall', night: 0, bg: 'bg_b6', rows: [
    '############################b##',
    '#P...........................P#',
    '#....f..........g.........1...#',
    '#.........................1...#',
    '#.........................1...#',
    '#....x......y......z......1...#',
    '#.s..........u......h.....1..P#',
    '###a###########################'],
    ents: { a: door('yhall', 'b', 'down', { label: 'บันไดลงชั้น 1' }), b: door('yrest', 'a', 'up', { label: 'ห้องพักครู', need: 'beatCount', lock: 'a5count' }), s: { type: 'save', name: 'ขอบหน้าต่างอุ่น ๆ' }, x: sign('โต๊ะเลขที่ 7', 'a5desk1'), y: sign('โต๊ะเลขที่ 23', 'a5desk2'), z: sign('โต๊ะเลขที่ 40', 'a5desk3'), u: { type: 'chest', item: 'balm', n: 4 }, f: { type: 'foe', group: ['coat', 'hand'], roam: 1 }, g: { type: 'foe', group: ['chair', 'coat', 'moth'], roam: 1 }, h: { type: 'foe', group: ['hand', 'moth'], roam: 1 }, 1: { type: 'trigger', scene: 'a5count', once: 'beatCount' } } },
  yrest: { name: 'ห้องพักครูชั้นบนสุด', lv: 18, floor: 3, theme: 'room', night: 0, bg: 'bg_staff', rest: 1, rows: [
    '#########b########',
    '#P..KK......KK..P#',
    '#................#',
    '#..1....2....3...#',
    '#................#',
    '#.....4....t.....#',
    '#..s.....v....u..#',
    '########a#########'],
    ents: { v: { type: 'sign', name: 'รถเข็นสหกรณ์', scene: 'cart' }, a: door('yhall2', 'b', 'down', { label: 'ชั้น 2' }), b: door('ylast', 'a', 'up', { label: 'ห้องเรียนหลังสุด', need: 'ready6', lock: 'a5ready' }), s: { type: 'save', name: 'โซฟาห้องพักครู' }, u: { type: 'chest', item: 'balm', n: 3 }, t: sign('โต๊ะของครูแพร', 'a5teacher'), 1: { type: 'npc', who: 'rice', name: 'ข้าวหอม', scene: 'a5rice' }, 2: { type: 'npc', who: 'mai', name: 'ไม้เอก', scene: 'a5mai' }, 3: { type: 'npc', who: 'khun', name: 'ขุนพล', scene: 'a5khun' }, 4: { type: 'npc', who: 'bua', name: 'ใบบัว', scene: 'a5bua' } } },
  ylast: { name: 'ห้องเรียนหลังสุด', lv: 19, floor: 3, theme: 'room', night: 0, bg: 'bg_last', rows: [
    '##################',
    '#..BBBBBBBB.....P#',
    '#................#',
    '#..D..D..D..D....#',
    '#1111111111111111#',
    '#..D..D..D..D..n.#',
    '#................#',
    '#..s.............#',
    '########a#########'],
    ents: { a: door('yrest', 'b', 'down', { label: 'ห้องพักครู' }), n: { type: 'npc', who: 'teacher', name: 'ครูแพร', scene: 'a5last', unless: 'cleared5' }, s: { type: 'save', name: 'โต๊ะริมประตู' }, 1: { type: 'trigger', scene: 'a5last', once: 'cleared5' } } },
});
}
Object.assign(FP.SIGN_ART ||= {}, { 'ทางไปอาคาร 6': 'obj_door', 'ทางกลับลานกริ่ง': 'obj_door', 'ป้ายอาคารที่ไม่มีเลข': 'obj_lectern', 'ตู้เหล็กของผู้อำนวยการ': '*closet', 'บอร์ดกิจกรรมสิบปีก่อน': 'obj_lectern', 'โต๊ะเลขที่ 7': 'tile_desk', 'โต๊ะเลขที่ 23': 'tile_desk', 'โต๊ะเลขที่ 40': 'tile_desk', 'โต๊ะของครูแพร': 'tile_table' });

/* คำถามที่ไม่มีใครตอบ: ถามเรื่องที่เดินมาทั้งเกม ข้อแรกคือคำตอบ */
FP.MEMQ5 = [
  ['ใครนั่งโต๊ะหลังห้อง', 'ต้นหน', 'ไม่มีใคร', 'ครูแพร', 'ผู้คุมสอบ'],
  ['นาฬิกาในห้อง ม.4/5 ค้างอยู่ที่เวลาเท่าไร', '15:29', '15:30', '08:00', '12:00'],
  ['ใครเป็นคนขอให้งานโรงเรียนไม่จบ', 'ต้นหน', 'พิธีกร', 'พิมพ์ดาว', 'ลุงชม'],
  ['ใครลบชื่อต้นหนออกจากใบรายชื่อ', 'ต้นหนเอง', 'ลุงชม', 'ใบบัว', 'ครูแพร'],
  ['ก่อนเป็นภารโรง ลุงชมเป็นอะไร', 'ผู้อำนวยการ', 'ครูพละ', 'บรรณารักษ์', 'นักวิ่ง'],
  ['ครูแพรพยายามปลุกต้นหนมาแล้วกี่ครั้ง', '3,652 ครั้ง', '40 ครั้ง', '15 ครั้ง', '6 ครั้ง'],
  ['เสียงขานชื่อจากลำโพงเป็นเสียงของใคร', 'แพรตอนอายุสิบเจ็ด', 'ข้าวหอม', 'ใบบัว', 'พิธีกร'],
  ['ใครจดชื่อคนที่ถูกลืมไว้ในสมุดทุกคน', 'ใบบัว', 'ธันวา', 'ลูกหว้า', 'ขุนพล'],
  ['ครูแพรตอบต้นหนว่าจำได้ เพราะอะไร', 'เพราะจะเป็นคนมาปลุกเอง', 'เพราะจดไว้ในสมุด', 'เพราะเป็นครู', 'เพราะมีรูปถ่าย'],
  ['ใครบอกว่า "ตอบผิดได้" แล้วเปิด Burst กล้าผิด', 'ไม้เอก', 'ขุนพล', 'ข้าวหอม', 'ก้องภพ'],
  ['สะพานหัก ข้าวหอมคว้ามือใครแล้วทะลุผ่านไป', 'ต้นหน', 'ไม้เอก', 'ใบบัว', 'ครูแพร'],
  ['โรงเรียนนี้มีกริ่งทั้งหมดกี่ใบ', 'หกใบ', 'ห้าใบ', 'สามใบ', 'ใบเดียว'],
];

/* ---------- กติกาบอสของด่าน 5 ---------- */
{
const P = FP.Battle.prototype, old = { check: P.checkPhase, floor: P.floor, tags: P.tags, pre: P.preRound4, make: P.make, win: P.winSpecial, lose: P.loseSpecial };
const SUBS = b => b.m.sub.filter(s => s !== b.lastTrial);
Object.assign(P, {
  floor(x) { return x.m?.gimmick === 'last' && !this.rung ? Math.min(x.hp, Math.ceil(x.mhp * .1)) : old.floor.call(this, x); },
  async checkPhase() {
    const b = this.bossUnit; if (b?.m.gimmick !== 'last') return old.check.call(this);
    const r = b.hp / b.mhp, p = r > .68 ? 1 : r > .36 ? 2 : 3; if (p <= this.phase) return; this.phase = p; this.phaseAt = this.round; await this.v.phase(this, p);
    if (p === 3) for (const u of this.live(this.allies)) if (this.talk?.[u.id]) { this.gauge(u, 100); await this.v.fx({ t: 'note', text: `${u.name}นึกถึงที่คุยกันไว้ แถบ Burst เต็ม!` }); }
  },
  make(u, sub, lv) {
    const m = this.asker.m;
    if (m.gimmick === 'last' && !this.turn.rapid && this.phase > 1 && (this.memTurn = !this.memTurn)) { const q = FP.memQ(this.memUsed ||= new Set(), FP.MEMQ5); q.expert = []; q.by = u; q.own = false; return this.q = q; }
    if (m.gimmick === 'last' && this.phase === 1 && this.lastTrial) sub ||= this.lastTrial; return old.make.call(this, u, sub, lv);
  },
  tags(u) {
    const g = u.side === 'foe' && u.m?.gimmick;
    if (g === 'count') return [this.listed ? `นับแล้ว ${this.listed.size}/${this.allies.length}` : 'นับแต่ชื่อ'];
    if (g === 'last') return [this.rung ? 'หมดคาบแล้ว' : this.phase === 1 ? 'คาบนี้: ' + (this.lastTrial ? FP.SUBJECTS[this.lastTrial].name : 'ยังไม่เริ่ม') : this.phase === 2 ? 'คำถามที่ไม่มีใครตอบ' : u.hp <= this.floor(u) ? 'รอการขานชื่อ' : 'ปฏิเสธเวลาเลิกเรียน'];
    return old.tags.call(this, u);
  },
  /* ตอบถูก = ถูกนับว่ามีตัวตน ครบทุกคนแล้วใบรายชื่อขาด */
  async counted(u) {
    const b = this.bossUnit; if (b?.m.gimmick !== 'count') return; const L = this.listed ||= new Set(); if (L.has(u.id)) return; L.add(u.id); await this.v.fx({ t: 'note', text: `${u.name}: "มา!" ผู้อำนวยการต้องนับ${u.name}ด้วย` });
    if (this.live(this.allies).every(x => L.has(x.id))) { b.fx.stun = Math.max(b.fx.stun || 0, 2); await this.status(b, 'defDown', 3); await this.v.fx({ t: 'note', text: 'นับครบทุกคนแล้ว ใบรายชื่อบนหน้ามันขาดกลางแผ่น! มึนและเกราะลด' }); this.fullAt = this.round; }
  },
  async preRound4(mute) {
    await old.pre.call(this, mute); if (this.over) return; const A = () => this.live(this.allies), F = () => this.live(this.foes);
    if (!mute) {
      for (const f of F().filter(f => f.m.trait === 'seat')) if (!f.shield) { f.shield = Math.round(f.mhp * .09); await this.v.fx({ t: 'shield', u: f, n: f.shield }); }
      if (this.round % 2 === 0) for (const f of F().filter(f => f.m.trait === 'eat')) { const x = A().filter(u => FP.Burst.has(u.ref) && !u.bt).sort((a, b) => b.bg - a.bg)[0]; if (x && x.bg > 0) { x.bg = Math.max(0, x.bg - 20); await this.v.fx({ t: 'note', text: `${f.name}เล็มแถบ Burst ของ${x.name}ไป 20%` }); } }
      if (this.round % 3 === 0 && F().some(f => f.m.trait === 'minute')) { this.alarm = Math.max(this.alarm, 2); await this.v.fx({ t: 'note', text: 'เข็มวินาทีกระตุก เวลาตอบเหลือครึ่ง 2 ข้อ' }); }
    }
    const b = this.bossUnit; if (!b) return;
    if (b.m.gimmick === 'count') {
      if (this.listed && this.fullAt && this.round > this.fullAt + 2) { this.listed = new Set(); this.fullAt = 0; await this.v.fx({ t: 'note', text: 'มันหยิบใบรายชื่อแผ่นใหม่ ต้องให้มันนับใหม่ทุกคน' }); }
      if (this.uncle && this.round % 2 === 0) { const x = A().sort((p, q) => p.hp / p.mhp - q.hp / q.mhp)[0]; await this.v.fx({ t: 'help', who: { id: 'uncle', name: 'ลุงชม' }, text: FP.pick(['ลุงนับเอง! หนึ่ง สอง สาม!', 'คราวนี้ลุงนับคน ไม่นับชื่อ', 'หลบหลังลุงก่อนลูก']) }); if (x) { x.shield = Math.max(x.shield, Math.round(x.mhp * .3)); await this.v.fx({ t: 'shield', u: x, n: x.shield }); } }
      if (!mute && this.round % 4 === 0) { this.special = { kind: 'exam' }; await this.v.special(this, 'ปิดประตู', 'ผู้อำนวยการยกกุญแจขึ้นจะล็อกห้อง รอบนี้ต้องตอบถูกอย่างน้อยครึ่งหนึ่ง ถ้าทำได้มันจะมึน ถ้าไม่ได้จะโดนโจมตีหนักทั้งทีม'); }
      return;
    }
    if (b.m.gimmick !== 'last') return;
    if (this.phase === 1) { this.lastTrial = FP.pick(SUBS({ m: b.m, lastTrial: this.lastTrial })); await this.v.fx({ t: 'note', text: `คาบที่ ${this.round}: ${FP.SUBJECTS[this.lastTrial].name}` }); if (!mute && this.round % 3 === 0) { this.special = { kind: 'exam' }; await this.v.special(this, 'สอบเก็บคะแนน', 'ทั้งห้องเงียบลง รอบนี้ต้องตอบถูกอย่างน้อยครึ่งหนึ่ง ถ้าทำได้มันจะมึน ถ้าไม่ได้จะโดนโจมตีหนักทั้งทีม'); } }
    if (this.phase === 2 && !mute && this.round % 3 === 0) { this.alarm = Math.max(this.alarm, 3); await this.v.fx({ t: 'note', text: 'เข็มนาฬิกากระตุกแล้วถอยกลับมาที่ 15:29 เวลาตอบเหลือครึ่ง 3 ข้อ' }); }
    if (this.phase === 3) {
      if (b.hp <= this.floor(b)) return this.rollCall(b);
      const H = [['proctor', 'ผู้คุมสอบ', 'ต่อเวลาให้ห้านาที'], ['emcee', 'พิธีกร', 'ปรบมือให้ทีมนี้หน่อยครับ!'], ['lib', 'บรรณารักษ์', '"ฉันจดไว้แล้ว ไม่มีใครหาย"'], ['pim', 'พิมพ์ดาว', 'ข้างล่างเรากันไว้ให้แล้ว!']], h = H[(this.round - (this.phaseAt || 0) + 3) % 4], low = A().sort((p, q) => p.hp / p.mhp - q.hp / q.mhp)[0];
      await this.v.fx({ t: 'help', who: { id: h[0], name: h[1] }, text: h[2] }); if (low) await this.heal(low, low.mhp * .28); this.hint += 1;
    }
  },
  /* ขานชื่อครั้งสุดท้าย: ทุกคนตอบคนละข้อ คนที่ล้มลุกขึ้นมาตอบด้วย ถูกเกินครึ่ง = กริ่งดัง */
  async rollCall(b) {
    await this.v.special(this, 'ขานชื่อครั้งสุดท้าย', 'ครูแพรลืมตา เปิดใบรายชื่อ แล้วขานชื่อทีละคน ตอบคนละหนึ่งข้อ ถูกเกินครึ่งห้องแล้วกริ่งใบที่หกจะดัง ถ้าไม่พอมันจะยื้อเวลาต่อ');
    for (const x of this.allies) { if (x.hp <= 0) { x.hp = Math.round(x.mhp * .4); x.fx = {}; await this.v.fx({ t: 'revive', u: x, n: x.hp }); } delete x.fx.sleep; delete x.fx.absent; }
    let ok = 0; const N = this.allies.length, need = Math.floor(N / 2) + 1;
    for (let i = 0; i < N; i++) {
      const u = this.allies[i]; this.asker = b; const K = this.turn = { rapid: i + 1, of: N, title: `ขานชื่อ: ${u.name}`, tags: [`ขานชื่อ ${i + 1}/${N}`] }, q = this.make(u, FP.pick(FP.FACULTIES[u.ref.fac].subjects), 2); q.veil = q.blank = null;
      const T = this.time(q, false, true), r = await this.v.ask(this, q, { steal: false, time: T, start: 0 }), hit = r.type === 'answer' && r.i === q.answer; ok += hit; this.log.push({ q, ok: hit }); await this.v.rapid(this, q, r.i, hit, ok); if (hit) await this.v.fx({ t: 'note', text: `${u.name}: "${u.id === 'hero' ? 'มาครับ' : u.id === 'mai' ? 'มาครับ! มาตรงเวลาด้วยครับ' : u.id === 'khun' ? 'มาโว้ย!' : u.id === 'bua' ? 'มา... มาค่ะ!' : 'มา!'}"` });
    }
    this.turn = {}; if (ok < need) { await this.heal(b, b.mhp * .1); for (const x of this.live(this.allies)) x.mp = Math.min(x.mmp, x.mp + 15); return this.v.fx({ t: 'note', text: `ตอบได้ ${ok} จาก ${N} คน "ขออีกนาทีเดียว..." มันยื้อเวลากลับมา ขานชื่อใหม่ได้เมื่อเลือดมันเหลือน้อย` }); }
    this.rung = true; await this.v.phase(this, 4); this.turnMult = 1; this.expertHit = 1; const u = this.live(this.allies)[0]; await this.v.fx({ t: 'act', u, s: { name: 'กริ่งใบที่หก', k: 'mag' }, T: [b] }); b.shield = 0; await this.hit(u, b, { k: 'mag', pow: 400, el: 'sound' }); await this.v.fx({ t: 'end' });
  },
});
}
