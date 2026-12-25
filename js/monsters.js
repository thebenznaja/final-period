/* มอนสเตอร์: at = เลเวลเริ่มต้น  lv = ระดับคำถาม  sub = วิชาที่ถาม  iq = โอกาสที่มันตอบถูก */
FP.MONSTERS = {
  chalk: {
    name: 'ชอล์กกี้', at: 1, lv: 1, sub: ['gen', 'thai'], iq: .4, weak: ['water'], res: [],
    st: { hp: 60, str: 11, mag: 8, def: 6, res: 5 }, exp: 14, coin: 9, drop: [['bread', .3]],
    acts: [{ name: 'ปาเศษชอล์ก', w: 3, k: 'phys', pow: 1 }, { name: 'ฝุ่นเข้าตา', w: 1, k: 'phys', pow: .7, fx: [['atkDown', 2, .7]] }],
    desc: 'เศษชอล์กหลายแท่งเกาะกันเป็นตัวเล็ก ๆ มีฝุ่นฟุ้งรอบตัว',
  },
  ink: {
    name: 'สไลม์หมึก', at: 1, lv: 1, sub: ['art', 'health'], iq: .38, weak: ['elec'], res: ['phys'],
    st: { hp: 74, str: 9, mag: 13, def: 9, res: 5 }, exp: 16, coin: 10, drop: [['tea', .25]],
    acts: [{ name: 'พ่นหมึก', w: 3, k: 'mag', pow: 1 }, { name: 'หมึกเหนียว', w: 1, k: 'mag', pow: .6, fx: [['poison', 3, .8]] }],
    desc: 'ก้อนหมึกปากกาข้นหนืด มีปลายปากกาโผล่อยู่กลางตัว',
  },
  rubber: {
    name: 'ยางลบกลืนคำ', at: 2, lv: 1, sub: ['thai', 'eng'], iq: .42, weak: ['fire'], res: ['water'],
    st: { hp: 88, str: 14, mag: 9, def: 9, res: 7 }, exp: 17, coin: 11, drop: [['eraser', .3]],
    acts: [{ name: 'กระโดดทับ', w: 3, k: 'phys', pow: 1.05 }, { name: 'ลบความจำ', w: 1, k: 'buff', mpBurn: 8 }],
    desc: 'ยางลบก้อนใหญ่มีปากกว้าง เศษยางลบร่วงเหมือนน้ำลาย',
  },
  desk: {
    name: 'โต๊ะอาฆาต', at: 3, lv: 2, sub: ['math'], iq: .5, weak: ['fire'], res: ['phys', 'elec'],
    st: { hp: 235, str: 24, mag: 8, def: 16, res: 7 }, exp: 28, coin: 16, drop: [['bread', .35]],
    acts: [{ name: 'งับด้วยลิ้นชัก', w: 3, k: 'phys', pow: 1.1 }, { name: 'กระแทกขาโต๊ะ', w: 1, k: 'phys', pow: .75, all: true }],
    desc: 'โต๊ะนักเรียนไม้มีลิ้นชักเป็นปาก รอยขีดเขียนบนโต๊ะเป็นดวงตา',
  },
  dict: {
    name: 'พจนานุกรมเขมือบ', at: 3, lv: 2, sub: ['eng', 'thai'], iq: .55, weak: ['fire'], res: ['word'],
    st: { hp: 185, str: 18, mag: 23, def: 9, res: 12 }, exp: 26, coin: 15, drop: [['eraser', .25]],
    acts: [{ name: 'กระดาษบาด', w: 3, k: 'phys', pow: 1.1 }, { name: 'ท่องศัพท์พันคำ', w: 2, k: 'mag', pow: .75, all: true }],
    desc: 'หนังสือปกหนาบินได้ หน้ากระดาษเป็นฟัน ที่คั่นหนังสือเป็นลิ้น',
  },
  bones: {
    name: 'โครงกระดูกห้องแล็บ', at: 4, lv: 2, sub: ['sci', 'health'], iq: .52, weak: ['light', 'sound'], res: ['water'],
    st: { hp: 265, str: 26, mag: 14, def: 11, res: 9 }, exp: 34, coin: 20, drop: [['balm', .25]],
    acts: [{ name: 'ฟาดกระดูกแขน', w: 3, k: 'phys', pow: 1.15 }, { name: 'ขากรรไกรสั่น', w: 1, k: 'buff', fx: [['defDown', 3, 1]], all: true }],
    desc: 'หุ่นโครงกระดูกสอนชีววิทยา ใส่เสื้อกาวน์ มีป้ายชื่อกระดูกห้อยตามตัว',
  },
  globe: {
    name: 'ลูกโลกหลอน', at: 6, lv: 3, sub: ['social', 'gen'], iq: .55, weak: ['elec'], res: ['water'],
    st: { hp: 330, str: 25, mag: 29, def: 13, res: 12 }, exp: 42, coin: 24, drop: [['tea', .35]],
    acts: [{ name: 'กลิ้งบดขยี้', w: 2, k: 'phys', pow: 1.15 }, { name: 'แผ่นดินไหว', w: 2, k: 'mag', pow: .8, all: true }],
    desc: 'ลูกโลกจำลองมีตาข้างเดียวอยู่กลางมหาสมุทร ขาตั้งโลหะเป็นแขน',
  },
  speaker: {
    name: 'ลำโพงเสียงตามสาย', at: 6, lv: 3, sub: ['art', 'it'], iq: .58, weak: ['water'], res: ['sound'],
    st: { hp: 310, str: 20, mag: 31, def: 14, res: 10 }, exp: 42, coin: 24, drop: [['eraser', .3]],
    acts: [{ name: 'คลื่นเสียงแตก', w: 3, k: 'mag', pow: 1.1 }, { name: 'ประกาศเรียกพบ', w: 1, k: 'mag', pow: .7, fx: [['sleep', 1, .45]] }],
    desc: 'ลำโพงประกาศติดผนังเดินได้ด้วยสายไฟ กรวยลำโพงเป็นปาก',
  },
  rollbook: {
    name: 'สมุดเช็กชื่อ', at: 5, boss: true, lv: 2, sub: ['math', 'thai', 'eng', 'sci', 'social'], iq: .5, weak: ['fire', 'light'], res: ['word'],
    st: { hp: 1200, str: 28, mag: 27, def: 11, res: 11 }, exp: 120, coin: 90, drop: [['balm', 1]],
    acts: [{ name: 'ขีดกากบาท', w: 3, k: 'phys', pow: 1.2 }, { name: 'พลิกหน้าใส่', w: 2, k: 'mag', pow: .8, all: true }],
    gimmick: 'roll',
    desc: 'สมุดเช็กชื่อปกแข็งยักษ์ลอยได้ มีแขนถือปากกาแดงหลายข้าง ชื่อนักเรียนไหลออกจากหน้ากระดาษ',
  },
  proctor: {
    name: 'ผู้คุมสอบไร้หน้า', at: 8, boss: true, lv: 3, sub: ['thai', 'eng', 'math', 'sci', 'social', 'health', 'art', 'it', 'gen'], iq: .52, weak: ['light'], res: [],
    st: { hp: 3100, str: 38, mag: 37, def: 14, res: 14 }, exp: 300, coin: 250, drop: [],
    acts: [{ name: 'ปากกาแดงฟาด', w: 3, k: 'phys', pow: 1.25 }, { name: 'แจกข้อสอบ', w: 2, k: 'mag', pow: .85, all: true }, { name: 'ห้ามคุยกัน', w: 1, k: 'mag', pow: .6, fx: [['sleep', 1, .4]] }],
    gimmick: 'exam',
    desc: 'ร่างสูงผอมในชุดครูสีเข้ม ศีรษะเป็นนาฬิกาแขวนผนังที่ไม่มีเข็ม แขนยาวผิดคน ถือปึกข้อสอบและปากกาแดง',
  },
};

/* เลเวลจริงของศัตรู = เลเวลพื้นที่ (ไม่ต่ำกว่าเลเวลเริ่มต้นของมัน) + ระดับการศึกษาที่เลือก */
FP.foeLv = (id, area = 1, edu = 'sec') => Math.max(1, Math.max(FP.MONSTERS[id].at, area) + FP.EDU[edu].lv);
/* ค่าพลังโตเลเวลละ 6% รางวัลโตเลเวลละ 8% */
FP.foeStat = (id, L) => { const m = FP.MONSTERS[id], k = 1 + (L - m.at) * .06; return Object.fromEntries(Object.entries(m.st).map(([a, v]) => [a, Math.max(1, Math.round(v * k))])); };
FP.foeGain = f => 1 + Math.max(-1, f.L - f.m.at) * .08;
