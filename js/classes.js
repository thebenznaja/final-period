/* คณะ สายสกิล และตัวละคร
   สกิล: t = เป้าหมาย (foe, foes, ally, allies, self, dead)
         k = ชนิด (phys, mag, heal, buff)  pow = ความแรง  el = ธาตุ  fx = [[สถานะ, จำนวนรอบ/ค่า, โอกาส]] */
FP.STATS = { hp: 'พลังชีวิต', mp: 'สมาธิ', str: 'พละ', mag: 'เวท', def: 'อึด', res: 'จิต', wit: 'ไหวพริบ' };
FP.ELEMENTS = { phys: 'กาย', fire: 'ไฟ', water: 'น้ำ', elec: 'ไฟฟ้า', light: 'แสง', sound: 'เสียง', word: 'อักษร' };

FP.FACULTIES = {
  pe: {
    name: 'พลศึกษา', short: 'พละ', role: 'แนวหน้า พละกำลังสูง อึดที่สุดในทีม', subjects: ['health', 'social'], atk: 'str',
    base: { hp: 118, mp: 22, str: 16, mag: 5, def: 12, res: 8, wit: 9 },
    grow: { hp: 15, mp: 3, str: 2.4, mag: .5, def: 1.7, res: 1, wit: .8 },
    core: { id: 'pe0', name: 'หมัดวอร์มอัป', mp: 4, t: 'foe', k: 'phys', pow: 1.5, el: 'phys', desc: 'ต่อยหนักหนึ่งเป้าหมาย' },
    lines: [
      { name: 'สายนักสู้', role: 'ทำความเสียหายเดี่ยวสูงสุด', skills: [
        { id: 'pe1', lv: 1, name: 'ลูกยิงฟรีคิก', mp: 7, t: 'foe', k: 'phys', pow: 2.05, el: 'phys', desc: 'เตะลูกบอลอัดหนึ่งเป้าหมาย' },
        { id: 'pe2', lv: 3, name: 'สปีดสตาร์', mp: 10, t: 'foe', k: 'phys', pow: .95, hits: 3, el: 'phys', desc: 'ต่อเนื่อง 3 ครั้ง' },
        { id: 'pe3', lv: 5, name: 'ทุ่มแชมป์ภาค', mp: 16, t: 'foe', k: 'phys', pow: 3.3, el: 'phys', fx: [['defDown', 3, 1]], desc: 'ทุ่มสุดแรง และลดเกราะเป้าหมาย' },
        { id: 'pe7', lv: 5, mp: 24, summon: 1, name: 'อัญเชิญนายขนมต้ม', t: 'foe', k: 'phys', pow: 4, hits: 1, el: 'phys', desc: 'ศึกสิบทิศ โจมตีหนักที่สุดใส่ศัตรู 1 ตัว' },
      ] },
      { name: 'สายกัปตันทีม', role: 'รับดาเมจแทนเพื่อน เสริมแรงทั้งทีม', skills: [
        { id: 'pe4', lv: 1, name: 'นกหวีดรวมพล', mp: 5, t: 'self', k: 'buff', fx: [['taunt', 3, 1], ['defUp', 3, 1]], desc: 'ดึงการโจมตีมาที่ตัวเอง และเพิ่มเกราะ' },
        { id: 'pe5', lv: 3, name: 'กำแพงมนุษย์', mp: 10, t: 'allies', k: 'buff', shield: 1.5, by: 'def', desc: 'สร้างโล่ให้ทั้งทีม' },
        { id: 'pe6', lv: 5, name: 'ฮึบพร้อมกัน', mp: 14, t: 'allies', k: 'heal', pow: .9, by: 'def', fx: [['atkUp', 3, 1]], desc: 'ฟื้นเลือดและเพิ่มพลังโจมตีทั้งทีม' },
        { id: 'pe8', lv: 5, mp: 24, summon: 1, name: 'อัญเชิญเปเล่', t: 'foes', k: 'phys', pow: 1.8, el: 'light', team: { fx: [['atkUp', 3, 1]] }, desc: 'ลูกบอลทองคำใส่ศัตรูทุกตัว และทั้งทีมโจมตีแรงขึ้น 3 รอบ' },
      ] },
    ],
  },
  arts: {
    name: 'อักษรศาสตร์', short: 'อักษร', role: 'จอมเวท ใช้บทกวีเป็นคาถา โจมตีแรงแต่ตัวบาง', subjects: ['thai', 'social'], atk: 'mag',
    base: { hp: 74, mp: 46, str: 5, mag: 17, def: 6, res: 12, wit: 11 },
    grow: { hp: 9, mp: 6, str: .5, mag: 2.6, def: .8, res: 1.5, wit: 1 },
    core: { id: 'ar0', name: 'คำคม', mp: 4, t: 'foe', k: 'mag', pow: 1.45, el: 'word', desc: 'ประโยคบาดใจหนึ่งเป้าหมาย' },
    lines: [
      { name: 'สายกวีเวท', role: 'เวทธาตุ โจมตีหมู่', skills: [
        { id: 'ar1', lv: 1, name: 'โคลงเพลิง', mp: 7, t: 'foe', k: 'mag', pow: 2, el: 'fire', desc: 'เวทไฟหนึ่งเป้าหมาย' },
        { id: 'ar2', lv: 3, name: 'กาพย์ธารา', mp: 11, t: 'foes', k: 'mag', pow: 1.35, el: 'water', desc: 'เวทน้ำใส่ศัตรูทุกตัว' },
        { id: 'ar3', lv: 5, name: 'ลิลิตอสนี', mp: 18, t: 'foes', k: 'mag', pow: 2.15, el: 'elec', desc: 'เวทสายฟ้าใส่ศัตรูทุกตัว' },
        { id: 'ar7', lv: 5, mp: 24, summon: 1, name: 'อัญเชิญสุนทรภู่', t: 'foes', k: 'mag', pow: 2.5, el: 'water', desc: 'มังกรทะเลจากวรรณคดีถล่มศัตรูทุกตัว' },
      ] },
      { name: 'สายนักแปลคำสาป', role: 'บั่นทอนศัตรู คุมจังหวะการชิงตอบ', skills: [
        { id: 'ar4', lv: 1, name: 'คำแสลง', mp: 6, t: 'foe', k: 'mag', pow: 1.3, el: 'word', fx: [['atkDown', 3, 1]], desc: 'เสียหายและลดพลังโจมตี' },
        { id: 'ar5', lv: 3, name: 'ประโยคไม่จบ', mp: 9, t: 'foes', k: 'buff', slow: 3, desc: 'ศัตรูคิดช้าลง 3 ข้อ เรามีเวลาตอบเพิ่ม' },
        { id: 'ar6', lv: 5, name: 'อักขระสะกด', mp: 15, t: 'foe', k: 'mag', pow: 2.4, el: 'word', fx: [['sleep', 1, .8]], desc: 'เสียหายหนัก และอาจทำให้หลับ' },
        { id: 'ar8', lv: 5, mp: 24, summon: 1, name: 'อัญเชิญเชกสเปียร์', t: 'foes', k: 'mag', pow: 1.9, el: 'word', slow: 3, desc: 'โจมตีศัตรูทุกตัว และศัตรูคิดช้าลง 3 ข้อ' },
      ] },
    ],
  },
  sci: {
    name: 'วิทยาศาสตร์', short: 'วิทย์', role: 'นักเล่นแร่แปรธาตุ ระเบิด กรด และเชื้อโรค', subjects: ['sci', 'math'], atk: 'mag',
    base: { hp: 86, mp: 40, str: 8, mag: 15, def: 8, res: 9, wit: 12 },
    grow: { hp: 10, mp: 5, str: .8, mag: 2.3, def: 1.1, res: 1.2, wit: 1.1 },
    core: { id: 'sc0', name: 'สาดหลอดทดลอง', mp: 4, t: 'foe', k: 'mag', pow: 1.45, el: 'water', desc: 'สารเคมีเหลวหนึ่งเป้าหมาย (ธาตุน้ำ)' },
    lines: [
      { name: 'สายเคมีระเบิด', role: 'โจมตีหมู่ กัดเกราะ', skills: [
        { id: 'sc1', lv: 1, name: 'ปฏิกิริยาคายความร้อน', mp: 8, t: 'foes', k: 'mag', pow: 1.2, el: 'fire', desc: 'ระเบิดไฟใส่ศัตรูทุกตัว' },
        { id: 'sc2', lv: 3, name: 'กรดกัดเกราะ', mp: 8, t: 'foe', k: 'mag', pow: 1.6, el: 'water', fx: [['defDown', 3, 1]], desc: 'เสียหายและลดเกราะ' },
        { id: 'sc3', lv: 5, name: 'โซเดียมลงน้ำ', mp: 18, t: 'foes', k: 'mag', pow: 2.2, el: 'fire', desc: 'ระเบิดใหญ่ใส่ศัตรูทุกตัว' },
        { id: 'sc7', lv: 5, mp: 24, summon: 1, name: 'อัญเชิญไอน์สไตน์', t: 'foes', k: 'mag', pow: 2.7, el: 'fire', desc: 'เปลี่ยนมวลเป็นพลังงาน ระเบิดใหญ่ใส่ศัตรูทุกตัว' },
      ] },
      { name: 'สายชีววิทยา', role: 'พิษต่อเนื่อง ฟื้นฟูเรื่อย ๆ', skills: [
        { id: 'sc4', lv: 1, name: 'เพาะเชื้อ', mp: 6, t: 'foe', k: 'mag', pow: 1.1, el: 'water', fx: [['poison', 4, 1]], desc: 'เสียหายและติดพิษ 4 รอบ' },
        { id: 'sc5', lv: 3, name: 'เอนไซม์ซ่อมแซม', mp: 10, t: 'allies', k: 'buff', fx: [['regen', 4, 1]], desc: 'ทั้งทีมฟื้นเลือดทุกรอบ' },
        { id: 'sc6', lv: 5, name: 'ไวรัสตัวอย่าง', mp: 16, t: 'foes', k: 'mag', pow: 1.3, el: 'water', fx: [['poison', 4, 1], ['atkDown', 3, 1]], desc: 'พิษและลดพลังโจมตีศัตรูทุกตัว' },
        { id: 'sc8', lv: 5, mp: 24, summon: 1, name: 'อัญเชิญดาร์วิน', t: 'foes', k: 'mag', pow: 2.1, el: 'phys', fx: [['defDown', 3, 1]], desc: 'ฝูงไดโนเสาร์เหยียบศัตรูทุกตัว และลดเกราะ' },
      ] },
    ],
  },
  med: {
    name: 'แพทยศาสตร์', short: 'แพทย์', role: 'หมอประจำทีม รักษา กู้ชีพ และผ่าตัด', subjects: ['health', 'sci'], atk: 'mag',
    base: { hp: 82, mp: 46, str: 6, mag: 14, def: 8, res: 13, wit: 10 },
    grow: { hp: 10, mp: 6, str: .6, mag: 2.1, def: 1, res: 1.6, wit: 1 },
    core: { id: 'md0', name: 'ปฐมพยาบาล', mp: 5, t: 'ally', k: 'heal', pow: 1.7, desc: 'ฟื้นเลือดหนึ่งคน' },
    lines: [
      { name: 'สายหมอสนาม', role: 'ฟื้นทั้งทีม ชุบเพื่อนที่ล้ม', skills: [
        { id: 'md1', lv: 1, name: 'ทำแผลหมู่', mp: 9, t: 'allies', k: 'heal', pow: 1.1, desc: 'ฟื้นเลือดทั้งทีม' },
        { id: 'md2', lv: 3, name: 'CPR', mp: 14, t: 'dead', k: 'heal', revive: .5, desc: 'ชุบเพื่อนที่ล้มให้ลุกพร้อมเลือดครึ่งหนึ่ง' },
        { id: 'md3', lv: 5, name: 'ห้องฉุกเฉิน', mp: 20, t: 'allies', k: 'heal', pow: 2.2, cleanse: true, desc: 'ฟื้นเลือดมากทั้งทีมและล้างสถานะร้าย' },
        { id: 'md7', lv: 5, mp: 24, summon: 1, name: 'อัญเชิญไนติงเกล', t: 'allies', k: 'heal', pow: 2, cleanse: true, fx: [['regen', 3, 1]], burn: { k: 'mag', pow: 1, el: 'light' }, desc: 'แสงตะเกียงเผาศัตรูทุกตัว และรักษาทั้งทีม' },
      ] },
      { name: 'สายศัลยแพทย์', role: 'โจมตีธาตุแสง วางยาสลบ', skills: [
        { id: 'md4', lv: 1, name: 'มีดหมอแสง', mp: 6, t: 'foe', k: 'mag', pow: 2, el: 'light', desc: 'ฟันด้วยแสงหนึ่งเป้าหมาย' },
        { id: 'md5', lv: 3, name: 'วางยาสลบ', mp: 9, t: 'foe', k: 'buff', fx: [['sleep', 2, .85]], desc: 'ทำให้ศัตรูหลับ ข้ามตา 2 ครั้ง (บอสต้านได้)' },
        { id: 'md6', lv: 5, name: 'ผ่าตัดเฉียบพลัน', mp: 16, t: 'foe', k: 'mag', pow: 3, el: 'light', drain: .4, desc: 'เสียหายหนัก และดูดเลือดกลับ' },
        { id: 'md8', lv: 5, mp: 24, summon: 1, name: 'อัญเชิญฮิปพอคราทีส', t: 'foe', k: 'mag', pow: 3.7, el: 'light', drain: .5, desc: 'งูศักดิ์สิทธิ์รัดศัตรู 1 ตัว และดูดเลือดกลับครึ่งหนึ่ง' },
      ] },
    ],
  },
  eng: {
    name: 'วิศวกรรมศาสตร์', short: 'วิศวะ', role: 'ช่างกลสนามรบ อาวุธประดิษฐ์และเครื่องป้องกัน', subjects: ['math', 'it'], atk: 'str',
    base: { hp: 100, mp: 32, str: 14, mag: 9, def: 11, res: 8, wit: 10 },
    grow: { hp: 12, mp: 4, str: 2.1, mag: 1, def: 1.5, res: 1, wit: 1 },
    core: { id: 'en0', name: 'ช็อตไฟ', mp: 4, t: 'foe', k: 'phys', pow: 1.45, el: 'elec', desc: 'แตะสายไฟเปลือยหนึ่งเป้าหมาย (ธาตุไฟฟ้า)' },
    lines: [
      { name: 'สายเครื่องกล', role: 'ปืน โดรน ของหนัก', skills: [
        { id: 'en1', lv: 1, name: 'ปืนยิงตะปู', mp: 7, t: 'foe', k: 'phys', pow: 1.05, hits: 2, el: 'phys', desc: 'ยิงต่อเนื่อง 2 ครั้ง' },
        { id: 'en2', lv: 3, name: 'โดรนถล่ม', mp: 11, t: 'foes', k: 'phys', pow: 1.35, el: 'elec', desc: 'โดรนช็อตศัตรูทุกตัว' },
        { id: 'en3', lv: 5, name: 'เครนเหล็กหล่น', mp: 17, t: 'foe', k: 'phys', pow: 3.3, el: 'phys', desc: 'ของหนักหล่นใส่หนึ่งเป้าหมาย' },
        { id: 'en7', lv: 5, mp: 24, summon: 1, name: 'อัญเชิญเทสลา', t: 'foes', k: 'phys', pow: 2.5, el: 'elec', desc: 'ขดลวดเทสลาช็อตศัตรูทุกตัวด้วยสายฟ้าล้านโวลต์' },
      ] },
      { name: 'สายโยธา', role: 'โล่ เกราะ และถ่วงเวลา', skills: [
        { id: 'en4', lv: 1, name: 'นั่งร้านเหล็ก', mp: 8, t: 'allies', k: 'buff', shield: 1.4, by: 'def', desc: 'สร้างโล่ให้ทั้งทีม' },
        { id: 'en5', lv: 3, name: 'สายดิน', mp: 10, t: 'allies', k: 'buff', fx: [['defUp', 4, 1]], desc: 'ทั้งทีมรับความเสียหายน้อยลง 4 รอบ' },
        { id: 'en6', lv: 5, name: 'เครื่องหน่วงเวลา', mp: 16, t: 'foes', k: 'phys', pow: 1.4, el: 'elec', slow: 3, desc: 'เสียหายหมู่ และศัตรูคิดช้าลง 3 ข้อ' },
        { id: 'en8', lv: 5, mp: 24, summon: 1, name: 'อัญเชิญดา วินชี', t: 'foes', k: 'phys', pow: 1.9, el: 'phys', team: { shield: 1.2 }, desc: 'เครื่องร่อนทิ้งเฟืองใส่ศัตรูทุกตัว และทั้งทีมได้โล่' },
      ] },
    ],
  },
  music: {
    name: 'ศิลปกรรมศาสตร์', short: 'ศิลป์', role: 'นักดนตรี เสริมพลังเพื่อน โจมตีด้วยเสียง', subjects: ['art', 'eng'], atk: 'mag',
    base: { hp: 84, mp: 42, str: 9, mag: 14, def: 7, res: 11, wit: 14 },
    grow: { hp: 10, mp: 5, str: .9, mag: 2.1, def: 1, res: 1.3, wit: 1.4 },
    core: { id: 'mu0', name: 'โน้ตแหลม', mp: 4, t: 'foe', k: 'mag', pow: 1.45, el: 'sound', desc: 'คลื่นเสียงหนึ่งเป้าหมาย' },
    lines: [
      { name: 'สายวงโยธวาทิต', role: 'บัฟทั้งทีม ช่วยตอบคำถาม', skills: [
        { id: 'mu1', lv: 1, name: 'มาร์ชปลุกใจ', mp: 7, t: 'allies', k: 'buff', fx: [['atkUp', 3, 1]], desc: 'เพิ่มพลังโจมตีทั้งทีม 3 รอบ' },
        { id: 'mu2', lv: 3, name: 'เพลงพักเที่ยง', mp: 9, t: 'allies', k: 'heal', pow: .8, mpHeal: 5, desc: 'ฟื้นเลือดและสมาธิทั้งทีม' },
        { id: 'mu3', lv: 5, name: 'อังกอร์', mp: 14, t: 'self', k: 'buff', hint: 3, desc: '3 ข้อถัดไป ตัดตัวเลือกผิดให้ 1 ข้อ' },
        { id: 'mu7', lv: 5, mp: 24, summon: 1, name: 'อัญเชิญเบโธเฟน', t: 'foes', k: 'mag', pow: 1.9, el: 'sound', hint: 2, desc: 'ซิมโฟนีสี่โน้ตใส่ศัตรูทุกตัว และตัดตัวเลือกผิด 2 ข้อถัดไป' },
      ] },
      { name: 'สายร็อกเกอร์', role: 'โจมตีเสียงเป็นวงกว้าง', skills: [
        { id: 'mu4', lv: 1, name: 'โซโล่กีตาร์', mp: 8, t: 'foes', k: 'mag', pow: 1.2, el: 'sound', desc: 'คลื่นเสียงใส่ศัตรูทุกตัว' },
        { id: 'mu5', lv: 3, name: 'เสียงหอนไมค์', mp: 8, t: 'foe', k: 'mag', pow: 1.7, el: 'sound', fx: [['atkDown', 3, 1]], desc: 'เสียหายและลดพลังโจมตี' },
        { id: 'mu6', lv: 5, name: 'เดซิเบลแตก', mp: 18, t: 'foes', k: 'mag', pow: 2.15, el: 'sound', desc: 'เสียงระเบิดใส่ศัตรูทุกตัว' },
        { id: 'mu8', lv: 5, mp: 24, summon: 1, name: 'อัญเชิญพี่ตูน', t: 'foes', k: 'mag', pow: 2.5, el: 'sound', fx: [['atkDown', 2, 1]], desc: 'คลื่นเสียงคอนเสิร์ตใส่ศัตรูทุกตัว และลดพลังโจมตี' },
      ] },
    ],
  },
};

/* apt = คณะที่เพื่อนถนัด เลือกตรงจะได้สเตตัส +10% แต่เลือกคณะอื่นก็ได้ */
FP.CHARS = {
  hero:  { name: 'ต้นหน', bio: 'นักเรียนหลังห้องที่หลับได้ทุกคาบ' },
  rice:  { name: 'ข้าวหอม', apt: 'med', bio: 'หัวหน้าห้อง เจ้าระเบียบ ปากแข็งใจดี' },
  mai:   { name: 'ไม้เอก', apt: 'eng', bio: 'เด็กเนิร์ดประจำห้องแล็บ พูดมากเวลากลัว' },
  khun:  { name: 'ขุนพล', apt: 'pe', bio: 'กัปตันทีมบาส ตัวใหญ่ใจเสาะ' },
};

FP.Char = {
  make(id, name, fac, line, lv = 1) {
    const c = { id, name, fac, line, lv, exp: 0, eq: null, hp: 0, mp: 0 };
    const s = FP.Char.stats(c); c.hp = s.hp; c.mp = s.mp; return c;
  },
  stats(c) {
    const f = FP.FACULTIES[c.fac], out = {}, eq = c.eq ? FP.EQUIPS[c.eq].st : {};
    const apt = FP.CHARS[c.id].apt === c.fac ? 1.1 : 1;
    for (const k in FP.STATS) out[k] = Math.round((f.base[k] + f.grow[k] * (c.lv - 1)) * apt + (eq[k] || 0));
    return out;
  },
  skills(c, all) {
    const f = FP.FACULTIES[c.fac];
    return [{ lv: 1, ...f.core }, ...f.lines[c.line].skills].filter(s => all || s.lv <= c.lv);
  },
  need: lv => Math.round(30 * lv ** 1.4),
  gain(c, exp) { // คืนจำนวนเลเวลที่ขึ้น
    let up = 0; c.exp += exp;
    while (c.exp >= FP.Char.need(c.lv) && c.lv < 10) {
      const a = FP.Char.stats(c); c.exp -= FP.Char.need(c.lv); c.lv++; up++;
      const b = FP.Char.stats(c);
      if (c.hp > 0) c.hp += b.hp - a.hp;
      c.mp += b.mp - a.mp;
    }
    return up;
  },
};

FP.ITEMS = {
  bread:  { name: 'ขนมปังสังขยา', price: 20, t: 'ally', hp: 70, desc: 'ฟื้นเลือด 70' },
  tea:    { name: 'ชาเย็นใส่ถุง', price: 30, t: 'ally', mp: 30, desc: 'ฟื้นสมาธิ 30' },
  balm:   { name: 'ยาดม', price: 60, t: 'dead', revive: .4, desc: 'ปลุกเพื่อนที่ล้มให้ลุกขึ้นมา' },
  eraser: { name: 'ยางลบวิเศษ', price: 40, t: 'quiz', desc: 'ใช้ตอนตอบคำถาม ลบตัวเลือกผิด 2 ข้อ' },
};
FP.EQUIPS = {
  ruler:  { name: 'ไม้บรรทัดเหล็ก', price: 120, st: { str: 5 }, desc: 'พละ +5' },
  pen:    { name: 'ปากกาหมึกซึม', price: 120, st: { mag: 5 }, desc: 'เวท +5' },
  jacket: { name: 'เสื้อวอร์มเก่า', price: 100, st: { def: 4, hp: 18 }, desc: 'อึด +4 เลือด +18' },
  glasses:{ name: 'แว่นกรอบหนา', price: 110, st: { wit: 5, res: 3 }, desc: 'ไหวพริบ +5 จิต +3' },
  bead:   { name: 'สร้อยลูกปัดเพื่อน', price: 110, st: { res: 4, mp: 12 }, desc: 'จิต +4 สมาธิ +12' },
  badge:  { name: 'เข็มหัวหน้าห้อง', price: 160, st: { hp: 10, str: 2, mag: 2, def: 2, res: 2, wit: 2 }, desc: 'ทุกค่า +2 เลือด +10' },
};
