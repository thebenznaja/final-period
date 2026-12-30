/* คณะ สกิล และตัวละคร: ทุกสกิลในคณะเรียนได้หมดด้วยแต้มสกิล ข้ามคณะไม่ได้
   สกิล: t = เป้าหมาย (foe, foes, ally, allies, self, dead)
         k = ชนิด (phys, mag, heal, buff)  pow = ความแรง  el = ธาตุ  fx = [[สถานะ, จำนวนรอบ/ค่า, โอกาส]]
         atk = ใช้สเตตัสอื่นโจมตี  me = สถานะที่ได้กับตัวเอง */
FP.STATS = { hp: 'พลังชีวิต', mp: 'สมาธิ', str: 'พละ', mag: 'เวท', def: 'อึด', res: 'จิต', wit: 'ไหวพริบ' };
FP.ELEMENTS = { phys: 'กาย', fire: 'ไฟ', water: 'น้ำ', elec: 'ไฟฟ้า', light: 'แสง', sound: 'เสียง', word: 'อักษร' };

FP.FACULTIES = {
  pe: {
    name: 'พลศึกษา', short: 'พละ', role: 'แนวหน้า พละกำลังสูง อึดที่สุดในทีม', subjects: ['health', 'social'], atk: 'str',
    base: { hp: 118, mp: 22, str: 16, mag: 5, def: 12, res: 8, wit: 9 },
    grow: { hp: 15, mp: 3, str: 2.4, mag: .5, def: 1.7, res: 1, wit: .8 },
    core: { id: 'pe0', name: 'หมัดวอร์มอัป', mp: 4, t: 'foe', k: 'phys', pow: 1.5, el: 'phys', desc: 'ต่อยหนักหนึ่งเป้าหมาย' },
    skills: [
      { id: 'pe1', lv: 1, name: 'ลูกยิงฟรีคิก', mp: 7, t: 'foe', k: 'phys', pow: 2.05, el: 'phys', desc: 'เตะลูกบอลอัดหนึ่งเป้าหมาย' },
      { id: 'pe4', lv: 1, name: 'นกหวีดรวมพล', mp: 5, t: 'self', k: 'buff', fx: [['taunt', 3, 1], ['defUp', 3, 1]], desc: 'ดึงการโจมตีมาที่ตัวเอง และเพิ่มเกราะ' },
      { id: 'pe9', lv: 2, name: 'สแลมดังก์', mp: 7, t: 'foe', k: 'phys', pow: 1.95, el: 'phys', me: [['taunt', 2, 1]], desc: 'ยัดห่วงใส่หัวศัตรู 1 ตัว แล้วล่อเป้ามาที่ตัวเอง 2 รอบ' },
      { id: 'pe2', lv: 3, name: 'สปีดสตาร์', mp: 10, t: 'foe', k: 'phys', pow: .95, hits: 3, el: 'phys', desc: 'ต่อเนื่อง 3 ครั้ง' },
      { id: 'pe5', lv: 3, name: 'กำแพงมนุษย์', mp: 10, t: 'allies', k: 'buff', shield: 1.5, by: 'def', desc: 'สร้างโล่ให้ทั้งทีม' },
      { id: 'pe10', lv: 4, name: 'ตบลูกเสิร์ฟสายฟ้า', mp: 11, t: 'foes', k: 'phys', pow: 1.45, el: 'elec', desc: 'ตบวอลเลย์บอลติดสายฟ้าใส่ศัตรูทุกตัว' },
      { id: 'pe3', lv: 5, name: 'ทุ่มแชมป์ภาค', mp: 16, t: 'foe', k: 'phys', pow: 3.3, el: 'phys', fx: [['defDown', 3, 1]], desc: 'ทุ่มสุดแรง และลดเกราะเป้าหมาย' },
      { id: 'pe6', lv: 5, name: 'ฮึบพร้อมกัน', mp: 14, t: 'allies', k: 'heal', pow: .9, by: 'def', fx: [['atkUp', 3, 1]], desc: 'ฟื้นเลือดและเพิ่มพลังโจมตีทั้งทีม' },
      { id: 'pe7', lv: 5, mp: 24, summon: 1, name: 'อัญเชิญนายขนมต้ม', t: 'foe', k: 'phys', pow: 4, hits: 1, el: 'phys', desc: 'ศึกสิบทิศ โจมตีหนักที่สุดใส่ศัตรู 1 ตัว' },
      { id: 'pe8', lv: 5, mp: 24, summon: 1, name: 'อัญเชิญเปเล่', t: 'foes', k: 'phys', pow: 1.8, el: 'light', team: { fx: [['atkUp', 3, 1]] }, desc: 'ลูกบอลทองคำใส่ศัตรูทุกตัว และทั้งทีมโจมตีแรงขึ้น 3 รอบ' },
      { id: 'pe11', lv: 6, name: 'พุ่งชนทะลุแนวรับ', mp: 14, t: 'foe', k: 'phys', atk: 'def', pow: 3.7, el: 'phys', desc: 'ใช้ค่าอึดแทนพละในการโจมตี ยิ่งอึดยิ่งแรง' },
    ],
  },
  arts: {
    name: 'อักษรศาสตร์', short: 'อักษร', role: 'จอมเวท ใช้บทกวีเป็นคาถา โจมตีแรงแต่ตัวบาง', subjects: ['thai', 'social'], atk: 'mag',
    base: { hp: 74, mp: 46, str: 5, mag: 17, def: 6, res: 12, wit: 11 },
    grow: { hp: 9, mp: 6, str: .5, mag: 2.6, def: .8, res: 1.5, wit: 1 },
    core: { id: 'ar0', name: 'คำคม', mp: 4, t: 'foe', k: 'mag', pow: 1.45, el: 'word', desc: 'ประโยคบาดใจหนึ่งเป้าหมาย' },
    skills: [
      { id: 'ar1', lv: 1, name: 'โคลงเพลิง', mp: 7, t: 'foe', k: 'mag', pow: 2, el: 'fire', desc: 'เวทไฟหนึ่งเป้าหมาย' },
      { id: 'ar4', lv: 1, name: 'คำแสลง', mp: 6, t: 'foe', k: 'mag', pow: 1.3, el: 'word', fx: [['atkDown', 3, 1]], desc: 'เสียหายและลดพลังโจมตี' },
      { id: 'ar9', lv: 2, name: 'กลอนดาบ', mp: 7, t: 'foe', k: 'mag', pow: 1.02, hits: 2, el: 'word', desc: 'วรรคทองกลายเป็นคมดาบ ฟัน 2 ครั้ง' },
      { id: 'ar2', lv: 3, name: 'กาพย์ธารา', mp: 11, t: 'foes', k: 'mag', pow: 1.35, el: 'water', desc: 'เวทน้ำใส่ศัตรูทุกตัว' },
      { id: 'ar5', lv: 3, name: 'ประโยคไม่จบ', mp: 9, t: 'foes', k: 'buff', slow: 3, desc: 'ศัตรูคิดช้าลง 3 ข้อ เรามีเวลาตอบเพิ่ม' },
      { id: 'ar10', lv: 4, name: 'พจนานุกรมปิดผนึก', mp: 9, t: 'foe', k: 'mag', pow: 1.75, el: 'word', fx: [['defDown', 3, 1]], desc: 'หนังสือยักษ์งับศัตรู 1 ตัว และลดเกราะ' },
      { id: 'ar3', lv: 5, name: 'ลิลิตอสนี', mp: 18, t: 'foes', k: 'mag', pow: 2.15, el: 'elec', desc: 'เวทสายฟ้าใส่ศัตรูทุกตัว' },
      { id: 'ar6', lv: 5, name: 'อักขระสะกด', mp: 15, t: 'foe', k: 'mag', pow: 2.4, el: 'word', fx: [['sleep', 1, .8]], desc: 'เสียหายหนัก และอาจทำให้หลับ' },
      { id: 'ar7', lv: 5, mp: 24, summon: 1, name: 'อัญเชิญสุนทรภู่', t: 'foes', k: 'mag', pow: 2.5, el: 'water', desc: 'มังกรกระดาษพ่นไฟใส่ศัตรูทุกตัว' },
      { id: 'ar8', lv: 5, mp: 24, summon: 1, name: 'อัญเชิญเชกสเปียร์', t: 'foes', k: 'mag', pow: 1.9, el: 'word', slow: 3, desc: 'โจมตีศัตรูทุกตัว และศัตรูคิดช้าลง 3 ข้อ' },
      { id: 'ar11', lv: 6, name: 'มหากาพย์ดาวตก', mp: 18, t: 'foes', k: 'mag', pow: 2.25, el: 'light', desc: 'ตัวอักษรร่วงจากฟ้าเป็นดาวตกใส่ศัตรูทุกตัว' },
    ],
  },
  sci: {
    name: 'วิทยาศาสตร์', short: 'วิทย์', role: 'นักเล่นแร่แปรธาตุ ระเบิด กรด และเชื้อโรค', subjects: ['sci', 'math'], atk: 'mag',
    base: { hp: 86, mp: 40, str: 8, mag: 15, def: 8, res: 9, wit: 12 },
    grow: { hp: 10, mp: 5, str: .8, mag: 2.3, def: 1.1, res: 1.2, wit: 1.1 },
    core: { id: 'sc0', name: 'สาดหลอดทดลอง', mp: 4, t: 'foe', k: 'mag', pow: 1.45, el: 'water', desc: 'สารเคมีเหลวหนึ่งเป้าหมาย (ธาตุน้ำ)' },
    skills: [
      { id: 'sc1', lv: 1, name: 'ปฏิกิริยาคายความร้อน', mp: 8, t: 'foes', k: 'mag', pow: 1.2, el: 'fire', desc: 'ระเบิดไฟใส่ศัตรูทุกตัว' },
      { id: 'sc4', lv: 1, name: 'เพาะเชื้อ', mp: 6, t: 'foe', k: 'mag', pow: 1.1, el: 'water', fx: [['poison', 4, 1]], desc: 'เสียหายและติดพิษ 4 รอบ' },
      { id: 'sc9', lv: 2, name: 'สนามแม่เหล็ก', mp: 7, t: 'foe', k: 'mag', pow: 1.9, el: 'elec', desc: 'ดูดเศษเหล็กทั้งห้องเข้าบีบศัตรู 1 ตัว' },
      { id: 'sc2', lv: 3, name: 'กรดกัดเกราะ', mp: 8, t: 'foe', k: 'mag', pow: 1.6, el: 'water', fx: [['defDown', 3, 1]], desc: 'เสียหายและลดเกราะ' },
      { id: 'sc5', lv: 3, name: 'เอนไซม์ซ่อมแซม', mp: 10, t: 'allies', k: 'buff', fx: [['regen', 4, 1]], desc: 'ทั้งทีมฟื้นเลือดทุกรอบ' },
      { id: 'sc10', lv: 4, name: 'ไนโตรเจนเหลว', mp: 10, t: 'foe', k: 'mag', pow: 1.75, el: 'water', fx: [['sleep', 1, .6]], desc: 'แช่แข็งที่ -196 °C มีโอกาส 60% ที่ศัตรูจะหยุดนิ่ง 1 ครั้ง' },
      { id: 'sc3', lv: 5, name: 'โซเดียมลงน้ำ', mp: 18, t: 'foes', k: 'mag', pow: 2.2, el: 'fire', desc: 'ระเบิดใหญ่ใส่ศัตรูทุกตัว' },
      { id: 'sc6', lv: 5, name: 'ไวรัสตัวอย่าง', mp: 16, t: 'foes', k: 'mag', pow: 1.3, el: 'water', fx: [['poison', 4, 1], ['atkDown', 3, 1]], desc: 'พิษและลดพลังโจมตีศัตรูทุกตัว' },
      { id: 'sc7', lv: 5, mp: 24, summon: 1, name: 'อัญเชิญไอน์สไตน์', t: 'foes', k: 'mag', pow: 2.7, el: 'fire', desc: 'เปลี่ยนมวลเป็นพลังงาน ระเบิดใหญ่ใส่ศัตรูทุกตัว' },
      { id: 'sc8', lv: 5, mp: 24, summon: 1, name: 'อัญเชิญดาร์วิน', t: 'foes', k: 'mag', pow: 2.1, el: 'phys', fx: [['defDown', 3, 1]], desc: 'ฝูงไดโนเสาร์เหยียบศัตรูทุกตัว และลดเกราะ' },
      { id: 'sc11', lv: 6, name: 'หลุมดำจำลอง', mp: 18, t: 'foes', k: 'mag', pow: 2.1, el: 'phys', slow: 2, desc: 'บีบอัดศัตรูทุกตัว และศัตรูคิดช้าลง 2 ข้อ' },
    ],
  },
  med: {
    name: 'แพทยศาสตร์', short: 'แพทย์', role: 'หมอประจำทีม รักษา กู้ชีพ และผ่าตัด', subjects: ['health', 'sci'], atk: 'mag',
    base: { hp: 82, mp: 46, str: 6, mag: 14, def: 8, res: 13, wit: 10 },
    grow: { hp: 10, mp: 6, str: .6, mag: 2.1, def: 1, res: 1.6, wit: 1 },
    core: { id: 'md0', name: 'ปฐมพยาบาล', mp: 5, t: 'ally', k: 'heal', pow: 1.7, desc: 'ฟื้นเลือดหนึ่งคน' },
    skills: [
      { id: 'md1', lv: 1, name: 'ทำแผลหมู่', mp: 9, t: 'allies', k: 'heal', pow: 1.1, desc: 'ฟื้นเลือดทั้งทีม' },
      { id: 'md4', lv: 1, name: 'มีดหมอแสง', mp: 6, t: 'foe', k: 'mag', pow: 2, el: 'light', desc: 'ฟันด้วยแสงหนึ่งเป้าหมาย' },
      { id: 'md9', lv: 2, name: 'เครื่องช็อกหัวใจ', mp: 6, t: 'foe', k: 'mag', pow: 1.9, el: 'elec', desc: 'เคลียร์! ปล่อยไฟฟ้าใส่ศัตรู 1 ตัว' },
      { id: 'md2', lv: 3, name: 'CPR', mp: 14, t: 'dead', k: 'heal', revive: .5, desc: 'ชุบเพื่อนที่ล้มให้ลุกพร้อมเลือดครึ่งหนึ่ง' },
      { id: 'md5', lv: 3, name: 'วางยาสลบ', mp: 9, t: 'foe', k: 'buff', fx: [['sleep', 2, .85]], desc: 'ทำให้ศัตรูหลับ ข้ามตา 2 ครั้ง (บอสต้านได้)' },
      { id: 'md10', lv: 4, name: 'เอกซเรย์หาจุดอ่อน', mp: 11, t: 'foes', k: 'mag', pow: 1.15, el: 'light', fx: [['defDown', 3, 1]], desc: 'สแกนด้วยแสงใส่ศัตรูทุกตัว และลดเกราะ' },
      { id: 'md3', lv: 5, name: 'ห้องฉุกเฉิน', mp: 20, t: 'allies', k: 'heal', pow: 2.2, cleanse: true, desc: 'ฟื้นเลือดมากทั้งทีมและล้างสถานะร้าย' },
      { id: 'md6', lv: 5, name: 'ผ่าตัดเฉียบพลัน', mp: 16, t: 'foe', k: 'mag', pow: 3, el: 'light', drain: .4, desc: 'เสียหายหนัก และดูดเลือดกลับ' },
      { id: 'md7', lv: 5, mp: 24, summon: 1, name: 'อัญเชิญไนติงเกล', t: 'allies', k: 'heal', pow: 2, cleanse: true, fx: [['regen', 3, 1]], burn: { k: 'mag', pow: 1, el: 'light' }, desc: 'แสงตะเกียงเผาศัตรูทุกตัว และรักษาทั้งทีม' },
      { id: 'md8', lv: 5, mp: 24, summon: 1, name: 'อัญเชิญฮิปพอคราทีส', t: 'foe', k: 'mag', pow: 3.7, el: 'light', drain: .5, desc: 'งูศักดิ์สิทธิ์รัดศัตรู 1 ตัว และดูดเลือดกลับครึ่งหนึ่ง' },
      { id: 'md11', lv: 6, name: 'ฝนเข็มวัคซีน', mp: 17, t: 'foes', k: 'mag', pow: 1.95, el: 'light', team: { fx: [['defUp', 3, 1]] }, desc: 'เข็มฉีดยาร่วงใส่ศัตรูทุกตัว และทั้งทีมรับความเสียหายน้อยลง 3 รอบ' },
    ],
  },
  eng: {
    name: 'วิศวกรรมศาสตร์', short: 'วิศวะ', role: 'ช่างกลสนามรบ อาวุธประดิษฐ์และเครื่องป้องกัน', subjects: ['math', 'it'], atk: 'str',
    base: { hp: 100, mp: 32, str: 14, mag: 9, def: 11, res: 8, wit: 10 },
    grow: { hp: 12, mp: 4, str: 2.1, mag: 1, def: 1.5, res: 1, wit: 1 },
    core: { id: 'en0', name: 'ช็อตไฟ', mp: 4, t: 'foe', k: 'phys', pow: 1.45, el: 'elec', desc: 'แตะสายไฟเปลือยหนึ่งเป้าหมาย (ธาตุไฟฟ้า)' },
    skills: [
      { id: 'en1', lv: 1, name: 'ปืนยิงตะปู', mp: 7, t: 'foe', k: 'phys', pow: 1.05, hits: 2, el: 'phys', desc: 'ยิงต่อเนื่อง 2 ครั้ง' },
      { id: 'en4', lv: 1, name: 'นั่งร้านเหล็ก', mp: 8, t: 'allies', k: 'buff', shield: 1.4, by: 'def', desc: 'สร้างโล่ให้ทั้งทีม' },
      { id: 'en9', lv: 2, name: 'สว่านเจาะเกราะ', mp: 8, t: 'foe', k: 'phys', pow: 1.65, el: 'phys', fx: [['defDown', 3, 1]], desc: 'เจาะศัตรู 1 ตัว และลดเกราะ' },
      { id: 'en2', lv: 3, name: 'โดรนถล่ม', mp: 11, t: 'foes', k: 'phys', pow: 1.35, el: 'elec', desc: 'โดรนช็อตศัตรูทุกตัว' },
      { id: 'en5', lv: 3, name: 'สายดิน', mp: 10, t: 'allies', k: 'buff', fx: [['defUp', 4, 1]], desc: 'ทั้งทีมรับความเสียหายน้อยลง 4 รอบ' },
      { id: 'en10', lv: 4, name: 'หุ่นยนต์คุ้มกัน', mp: 13, t: 'foes', k: 'phys', pow: 1.2, el: 'phys', team: { shield: .9 }, desc: 'หุ่นยนต์กระทืบศัตรูทุกตัว และกางโล่ให้ทั้งทีม' },
      { id: 'en3', lv: 5, name: 'เครนเหล็กหล่น', mp: 17, t: 'foe', k: 'phys', pow: 3.3, el: 'phys', desc: 'ของหนักหล่นใส่หนึ่งเป้าหมาย' },
      { id: 'en6', lv: 5, name: 'เครื่องหน่วงเวลา', mp: 16, t: 'foes', k: 'phys', pow: 1.4, el: 'elec', slow: 3, desc: 'เสียหายหมู่ และศัตรูคิดช้าลง 3 ข้อ' },
      { id: 'en7', lv: 5, mp: 24, summon: 1, name: 'อัญเชิญเทสลา', t: 'foes', k: 'phys', pow: 2.5, el: 'elec', desc: 'ขดลวดเทสลาช็อตศัตรูทุกตัวด้วยสายฟ้าล้านโวลต์' },
      { id: 'en8', lv: 5, mp: 24, summon: 1, name: 'อัญเชิญดา วินชี', t: 'foes', k: 'phys', pow: 1.9, el: 'phys', team: { shield: 1.2 }, desc: 'เครื่องร่อนทิ้งเฟืองใส่ศัตรูทุกตัว และทั้งทีมได้โล่' },
      { id: 'en11', lv: 6, name: 'ปืนใหญ่แม่เหล็กไฟฟ้า', mp: 17, t: 'foe', k: 'phys', pow: 3.45, el: 'elec', desc: 'ชาร์จเต็มพิกัด แล้วยิงทะลุศัตรู 1 ตัว' },
    ],
  },
  music: {
    name: 'ศิลปกรรมศาสตร์', short: 'ศิลป์', role: 'นักดนตรี เสริมพลังเพื่อน โจมตีด้วยเสียง', subjects: ['art', 'eng'], atk: 'mag',
    base: { hp: 84, mp: 42, str: 9, mag: 14, def: 7, res: 11, wit: 14 },
    grow: { hp: 10, mp: 5, str: .9, mag: 2.1, def: 1, res: 1.3, wit: 1.4 },
    core: { id: 'mu0', name: 'โน้ตแหลม', mp: 4, t: 'foe', k: 'mag', pow: 1.45, el: 'sound', desc: 'คลื่นเสียงหนึ่งเป้าหมาย' },
    skills: [
      { id: 'mu1', lv: 1, name: 'มาร์ชปลุกใจ', mp: 7, t: 'allies', k: 'buff', fx: [['atkUp', 3, 1]], desc: 'เพิ่มพลังโจมตีทั้งทีม 3 รอบ' },
      { id: 'mu4', lv: 1, name: 'โซโล่กีตาร์', mp: 8, t: 'foes', k: 'mag', pow: 1.2, el: 'sound', desc: 'คลื่นเสียงใส่ศัตรูทุกตัว' },
      { id: 'mu9', lv: 2, name: 'รัวกลองชุด', mp: 8, t: 'foe', k: 'mag', pow: .7, hits: 3, el: 'sound', desc: 'รัวใส่ศัตรู 1 ตัว 3 จังหวะ' },
      { id: 'mu2', lv: 3, name: 'เพลงพักเที่ยง', mp: 9, t: 'allies', k: 'heal', pow: .8, mpHeal: 5, desc: 'ฟื้นเลือดและสมาธิทั้งทีม' },
      { id: 'mu5', lv: 3, name: 'เสียงหอนไมค์', mp: 8, t: 'foe', k: 'mag', pow: 1.7, el: 'sound', fx: [['atkDown', 3, 1]], desc: 'เสียหายและลดพลังโจมตี' },
      { id: 'mu10', lv: 4, name: 'เบสดรอป', mp: 12, t: 'foes', k: 'mag', pow: 1.4, el: 'sound', fx: [['defDown', 2, 1]], desc: 'เสียงเบสกระแทกศัตรูทุกตัว และลดเกราะ' },
      { id: 'mu3', lv: 5, name: 'อังกอร์', mp: 14, t: 'self', k: 'buff', hint: 3, desc: '3 ข้อถัดไป ตัดตัวเลือกผิดให้ 1 ข้อ' },
      { id: 'mu6', lv: 5, name: 'เดซิเบลแตก', mp: 18, t: 'foes', k: 'mag', pow: 2.15, el: 'sound', desc: 'เสียงระเบิดใส่ศัตรูทุกตัว' },
      { id: 'mu7', lv: 5, mp: 24, summon: 1, name: 'อัญเชิญเบโธเฟน', t: 'foes', k: 'mag', pow: 1.9, el: 'sound', hint: 2, desc: 'ซิมโฟนีสี่โน้ตใส่ศัตรูทุกตัว และตัดตัวเลือกผิด 2 ข้อถัดไป' },
      { id: 'mu8', lv: 5, mp: 24, summon: 1, name: 'อัญเชิญพี่ตูน', t: 'foes', k: 'mag', pow: 2.5, el: 'sound', fx: [['atkDown', 2, 1]], desc: 'คลื่นเสียงคอนเสิร์ตใส่ศัตรูทุกตัว และลดพลังโจมตี' },
      { id: 'mu11', lv: 6, name: 'ประสานเสียงสวรรค์', mp: 17, t: 'allies', k: 'heal', pow: 1.4, fx: [['atkUp', 3, 1]], desc: 'ฟื้นเลือดและเพิ่มพลังโจมตีทั้งทีม 3 รอบ' },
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

/* การเติบโต: เลเวลขึ้นได้สเตตัสพื้นฐานเอง ส่วนที่เหลือผู้เล่นลงแต้มเอง */
FP.GROW = { cap: 20, sp: 2, pt: 3, auto: .65, rank: 3, up: .2, step: { hp: 8, mp: 4, str: 1, mag: 1, def: 1, res: 1, wit: 1 } };

FP.Char = {
  make(id, name, fac, lv = 1) { // sk = ขั้นของสกิลที่เรียน  pt = แต้มสเตตัสที่ลง
    const c = { id, name, fac, lv, exp: 0, eq: null, hp: 0, mp: 0, sk: {}, pt: {} };
    const s = FP.Char.stats(c); c.hp = s.hp; c.mp = s.mp; return c;
  },
  stats(c) {
    const f = FP.FACULTIES[c.fac], G = FP.GROW, out = {}, eq = c.eq ? FP.EQUIPS[c.eq].st : {};
    const apt = FP.CHARS[c.id].apt === c.fac ? 1.1 : 1;
    for (const k in FP.STATS) out[k] = Math.round((f.base[k] + f.grow[k] * G.auto * (c.lv - 1)) * apt + (c.pt[k] || 0) * G.step[k] + (eq[k] || 0));
    return out;
  },
  /* ---- แต้มสกิล ---- */
  tree(fac) { const f = FP.FACULTIES[fac], a = FP.ASSIST[fac]; return [{ lv: 1, core: 1, ...f.core }, { lv: 1, core: 1, ...a.core }, ...a.more.map(s => ({ lv: 2, ...s })), ...f.skills].sort((x, y) => x.lv - y.lv); },
  rank(c, s) { return Math.max(s.core ? 1 : 0, c.sk[s.id] || 0); },
  max: (s, c) => s.do ? 1 : c?.job && !s.job ? FP.GROW.rank + 1 : FP.GROW.rank, // เลื่อนขั้นแล้ว ท่าเดิมไปได้อีกขั้น
  cost: (s, r) => r === 1 && s.summon ? 2 : 1, // แต้มที่ใช้เพื่อไปขั้น r
  spent(c) { return FP.Char.tree(c.fac).reduce((n, s) => { for (let r = s.core ? 2 : 1; r <= FP.Char.rank(c, s); r++) n += FP.Char.cost(s, r); return n; }, 0); },
  sp: c => FP.GROW.sp * c.lv + (c.job ? FP.Job.SP : 0) - FP.Char.spent(c) - (FP.Burst?.spent(c) || 0),
  next(c, s) { // ขั้นถัดไป: {r, cost, lv, ok} หรือ null เมื่อเต็ม
    const r = FP.Char.rank(c, s) + 1; if (r > FP.Char.max(s, c)) return null;
    const cost = FP.Char.cost(s, r), lv = s.lv + r - 1, lock = FP.Job.lock(c, s); return { r, cost, lv, lock, ok: !lock && c.lv >= lv && FP.Char.sp(c) >= cost };
  },
  learn(c, s) { const n = FP.Char.next(c, s); if (!n?.ok || !FP.Char.tree(c.fac).some(x => x.id === s.id)) return false; c.sk[s.id] = n.r; return true; },
  /* ขั้นสูงขึ้น = แรงขึ้นขั้นละ 20%  ท่าที่ไม่มีตัวเลขความแรงใช้สมาธิลดลงแทน */
  scaled: s => !!(s.combo || s.pow || s.shield || s.burn || s.team?.shield),
  at(s, r) {
    if (r < 2) return { ...s, rank: r }; const up = FP.GROW.up * (r - 1), m = 1 + up, o = { ...s, rank: r };
    if (!FP.Char.scaled(s)) { o.mp = Math.round(s.mp * (1 - up)); return o; }
    if (s.pow) o.pow = s.pow * m; if (s.combo) o.combo = s.combo * m; if (s.mend) o.mend = s.mend * m; if (s.shield) o.shield = s.shield * m; if (s.burn) o.burn = { ...s.burn, pow: s.burn.pow * m }; if (s.team?.shield) o.team = { ...s.team, shield: s.team.shield * m };
    return o;
  },
  known: c => FP.Char.tree(c.fac).filter(s => FP.Char.rank(c, s)).map(s => FP.Char.at(s, FP.Char.rank(c, s))),
  skills: c => FP.Char.known(c).filter(s => !s.do),
  assists: c => FP.Char.known(c).filter(s => s.do),
  /* ---- แต้มสเตตัส ---- */
  pts: c => FP.GROW.pt * (c.lv - 1) - Object.values(c.pt).reduce((a, n) => a + n, 0),
  add(c, k) {
    if (FP.Char.pts(c) < 1 || !(k in FP.STATS)) return false; c.pt[k] = (c.pt[k] || 0) + 1;
    if (k === 'mp' || (k === 'hp' && c.hp > 0)) c[k] += FP.GROW.step[k]; return true;
  },
  reset(c) { c.sk = {}; c.pt = {}; if (c.bu) c.bu = { long: 0, fast: 0, end: 0 }; FP.Char.clamp(c); },
  clamp(c) { const s = FP.Char.stats(c); c.hp = Math.min(c.hp, s.hp); c.mp = Math.min(c.mp, s.mp); },
  /* ลงแต้มที่เหลือให้: เน้นค่าโจมตีของคณะ สลับกับเลือดและเกราะ เรียนท่าใหม่ก่อนแล้วค่อยเพิ่มขั้น */
  auto(c) {
    const atk = FP.FACULTIES[c.fac].atk, P = [atk, 'hp', atk, 'def', 'mp', atk, 'res', 'hp', atk]; let n = Object.values(c.pt).reduce((a, x) => a + x, 0);
    while (FP.Char.pts(c) > 0) FP.Char.add(c, P[n++ % P.length]);
    FP.Burst?.auto(c);
    for (;;) {
      const L = FP.Char.tree(c.fac).map(s => ({ s, n: FP.Char.next(c, s) })).filter(x => x.n?.ok); if (!L.length) return;
      const v = ({ s, n }) => (n.r === 1 ? 20 : 0) + s.lv * 2 + (s.k === 'phys' || s.k === 'mag' ? 3 : 0) + (s.summon ? 6 : 0) + (s.job ? 8 : 0) - n.r;
      FP.Char.learn(c, L.sort((a, b) => v(b) - v(a))[0].s);
    }
  },
  /* ตรวจเซฟ และแปลงเซฟรุ่นที่ยังเลือกสาย: สกิลที่เคยใช้ได้ยังอยู่ แต้มที่เหลือให้ลงเอง */
  fix(c) {
    if (!c.sk) { const n = c.fac && { pe: 'pe', arts: 'ar', sci: 'sc', med: 'md', eng: 'en', music: 'mu' }[c.fac], own = c.line ? [4, 5, 6, 8] : [1, 2, 3, 7]; c.sk = {}; c.pt = {}; for (const s of FP.Char.tree(c.fac)) if (s.lv <= c.lv && (own.some(i => s.id === n + i) || s.id === 'as_' + c.fac + (c.line ? 1 : 0))) c.sk[s.id] = 1; delete c.line; }
    c.pt ||= {}; FP.Burst?.fix(c); const T = FP.Char.tree(c.fac), bad = Object.entries(c.sk).some(([id, r]) => { const s = T.find(x => x.id === id); return !s || !(r >= 1 && r <= FP.Char.max(s, c)) || s.job && !c.job || c.lv < s.lv + r - 1; });
    if (bad || FP.Char.sp(c) < 0) { c.sk = {}; if (c.bu) c.bu = { long: 0, fast: 0, end: 0 }; } if (FP.Char.pts(c) < 0 || Object.entries(c.pt).some(([k, n]) => !(k in FP.STATS) || !(n >= 0))) c.pt = {};
    FP.Char.clamp(c); return c;
  },
  need: lv => Math.round(30 * lv ** 1.4),
  /* คนที่เลเวลตามหลังหัวหน้าทีมได้ EXP มากขึ้น เพราะเพื่อนใหม่เริ่มที่ Lv 1 เสมอ */
  share: (c, lead) => lead - c.lv >= 3 ? 2.5 : lead > c.lv ? 1.6 : 1,
  gain(c, exp) { // คืนจำนวนเลเวลที่ขึ้น
    let up = 0; c.exp += Math.round(exp);
    while (c.exp >= FP.Char.need(c.lv) && c.lv < FP.GROW.cap) {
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
  bento:  { name: 'ข้าวกล่องลุงชม', price: 70, from: 'cleared', t: 'ally', hp: 200, desc: 'ฟื้นเลือด 200' },
  tea:    { name: 'ชาเย็นใส่ถุง', price: 30, t: 'ally', mp: 30, desc: 'ฟื้นสมาธิ 30' },
  cocoa:  { name: 'โกโก้ร้อน', price: 90, from: 'cleared2', t: 'ally', mp: 80, desc: 'ฟื้นสมาธิ 80' },
  balm:   { name: 'ยาดม', price: 60, t: 'dead', revive: .4, desc: 'ปลุกเพื่อนที่ล้มให้ลุกขึ้นมา' },
  smelling: { name: 'ยาหม่องตราลุงชม', price: 160, from: 'cleared3', t: 'dead', revive: 1, desc: 'ปลุกเพื่อนที่ล้มให้ลุกขึ้นมาเต็มเลือด' },
  eraser: { name: 'ยางลบวิเศษ', price: 40, t: 'quiz', desc: 'ใช้ตอนตอบคำถาม ลบตัวเลือกผิด 2 ข้อ' },
};
FP.EQUIPS = {
  ruler:  { name: 'ไม้บรรทัดเหล็ก', price: 120, st: { str: 5 }, desc: 'พละ +5' },
  pen:    { name: 'ปากกาหมึกซึม', price: 120, st: { mag: 5 }, desc: 'เวท +5' },
  jacket: { name: 'เสื้อวอร์มเก่า', price: 100, st: { def: 4, hp: 18 }, desc: 'อึด +4 เลือด +18' },
  glasses:{ name: 'แว่นกรอบหนา', price: 110, st: { wit: 5, res: 3 }, desc: 'ไหวพริบ +5 จิต +3' },
  bat:    { name: 'ไม้เบสบอลชมรม', price: 380, from: 'cleared', st: { str: 9, hp: 10 }, desc: 'พละ +9 เลือด +10' },
  brush:  { name: 'พู่กันหัวหน้าชมรม', price: 380, from: 'cleared', st: { mag: 9, mp: 8 }, desc: 'เวท +9 สมาธิ +8' },
  apron:  { name: 'เสื้อกาวน์กันกรด', price: 420, from: 'cleared2', st: { hp: 40, def: 7, res: 4 }, desc: 'เลือด +40 อึด +7 จิต +4' },
  watch:  { name: 'นาฬิกาจับเวลา', price: 420, from: 'cleared2', st: { wit: 9, mp: 14 }, desc: 'ไหวพริบ +9 สมาธิ +14' },
  medal:  { name: 'เหรียญกีฬาสี', price: 780, from: 'cleared3', st: { str: 12, hp: 30, def: 4 }, desc: 'พละ +12 เลือด +30 อึด +4' },
  fpen:   { name: 'ปากกาเซ็นชื่อสีทอง', price: 780, from: 'cleared3', st: { mag: 12, mp: 24, res: 4 }, desc: 'เวท +12 สมาธิ +24 จิต +4' },
  bead:   { name: 'สร้อยลูกปัดเพื่อน', price: 110, st: { res: 4, mp: 12 }, desc: 'จิต +4 สมาธิ +12' },
  badge:  { name: 'เข็มหัวหน้าห้อง', price: 160, st: { hp: 10, str: 2, mag: 2, def: 2, res: 2, wit: 2 }, desc: 'ทุกค่า +2 เลือด +10' },
};
