/* ข้อมูลด่าน 3 — อาคาร 2 ห้องสมุดที่ไม่มีใครยืม: ศัตรู แผนที่ เบาะแส และคำที่หาย (บทพูดอยู่ใน act3.js) */
Object.assign(FP.MONSTERS, {
  worm: {
    name: 'หนอนหนังสือยักษ์', act: 3, trait: 'eat', at: 12, lv: 3, sub: ['thai', 'sci'], iq: .54, weak: ['fire'], res: ['word'],
    st: { hp: 860, str: 45, mag: 34, def: 18, res: 14 }, exp: 120, coin: 38, drop: [['bread', .35]],
    acts: [{ name: 'แทะมุมหน้า', w: 3, k: 'phys', pow: 1.05 }, { name: 'กลืนนาที', w: 2, k: 'phys', pow: .8, mpBurn: 8 }, { name: 'พ่นเศษกระดาษ', w: 1, k: 'phys', pow: .6, all: true }],
    desc: 'หนอนอ้วนเขียวใส่แว่นกลม แทะมุมหนังสือ ในท้องใสมีเข็มนาฬิกาที่มันกลืนเข้าไป',
  },
  late: {
    name: 'ผีคืนหนังสือช้า', act: 3, trait: 'fine', at: 12, lv: 3, sub: ['math', 'gen', 'social'], iq: .52, weak: ['light', 'sound'], res: ['phys'],
    st: { hp: 820, str: 28, mag: 42, def: 15, res: 17 }, exp: 118, coin: 44, drop: [['tea', .35]],
    acts: [{ name: 'ใบแจ้งค่าปรับ', w: 3, k: 'mag', pow: .95 }, { name: 'กองหนังสือถล่ม', w: 2, k: 'mag', pow: .62, all: true }, { name: 'ทวงซ้ำ', w: 1, k: 'mag', pow: .7, fx: [['defDown', 2, .6]] }],
    desc: 'ผีสีฟ้าซีดพันใบแจ้งค่าปรับยาวเหยียด แบกหนังสือกองสูง หน้าเหนื่อย',
  },
  yak: {
    name: 'ยักษ์หน้ากระดาษ', act: 3, trait: 'blank', at: 12, lv: 3, sub: ['thai', 'social', 'art'], iq: .54, weak: ['fire', 'water'], res: ['word'],
    st: { hp: 960, str: 48, mag: 26, def: 20, res: 13 }, exp: 128, coin: 40, drop: [['balm', .25]],
    acts: [{ name: 'กระบองม้วนกระดาษ', w: 3, k: 'phys', pow: 1.1 }, { name: 'คำรามเป็นกลอน', w: 2, k: 'phys', pow: .66, all: true }, { name: 'ตั้งท่าเฝ้าประตู', w: 1, k: 'buff', self: true, fx: [['defUp', 2, 1]] }],
    desc: 'ยักษ์เฝ้าประตูวัดพับจากสมุดข่อย หน้าเขียวมีเขี้ยว มงกุฎทอง ถือกระบองกระดาษม้วน',
  },
  wolf: {
    name: 'หมาป่านิทาน', act: 3, trait: 'guise', at: 13, lv: 3, sub: ['eng', 'gen'], iq: .56, weak: ['phys', 'fire'], res: [],
    st: { hp: 900, str: 49, mag: 30, def: 15, res: 14 }, exp: 130, coin: 42, drop: [['bread', .3]],
    acts: [{ name: 'ฟันคมไว้ทำอะไรจ๊ะ', w: 3, k: 'phys', pow: 1.1 }, { name: 'เป่าบ้านพัง', w: 2, k: 'phys', pow: .66, all: true }, { name: 'เสียงหวานหลอก', w: 1, k: 'mag', pow: .7, fx: [['sleep', 1, .35]] }],
    desc: 'หมาป่ายืนสองขา สวมผ้าคลุมแดงกับหมวกนอนคุณยาย ถือหน้ากากกระดาษสีขาว',
  },
  stamp: {
    name: 'ตราประทับห้ามยืม', act: 3, trait: 'lock', at: 13, lv: 3, sub: ['it', 'gen', 'social'], iq: .52, weak: ['water', 'elec'], res: ['phys'],
    st: { hp: 920, str: 47, mag: 24, def: 22, res: 12 }, exp: 128, coin: 42, drop: [['eraser', .35]],
    acts: [{ name: 'ปั๊มดังปัง', w: 3, k: 'phys', pow: 1.12 }, { name: 'หมึกแดงกระเซ็น', w: 2, k: 'phys', pow: .62, all: true, fx: [['atkDown', 2, .35]] }],
    desc: 'ตรายางด้ามไม้ตาเขม็ง ปากเป็นหน้าตรากลมชุ่มหมึกแดง มือไม้ถือแท่นหมึก',
  },
  torn: {
    name: 'พจนานุกรมหน้าขาด', act: 3, trait: 'blank', at: 13, lv: 3, sub: ['thai', 'eng'], iq: .57, weak: ['fire', 'light'], res: ['word'],
    st: { hp: 2700, str: 44, mag: 47, def: 18, res: 18 }, exp: 300, coin: 120, drop: [['eraser', 1], ['balm', .5]],
    acts: [{ name: 'ฉีกคำออกจากปาก', w: 3, k: 'mag', pow: 1.15 }, { name: 'คำแปลผิดทั้งหน้า', w: 2, k: 'mag', pow: .72, all: true }, { name: 'เย็บเล่มใหม่', w: 1, k: 'heal', pow: 1.5 }],
    desc: 'พจนานุกรมดุตัวเดิมที่ถูกฉีกไปครึ่งเล่ม พันเทปกาว เศษคำร่วงจากปาก ตาโกรธกว่าเดิม',
  },
  bua: {
    name: 'ใบบัว', act: 3, rival: 'arts', at: 14, lv: 3, sub: ['thai', 'eng', 'art'], iq: .57, weak: ['fire', 'light'], res: ['word', 'water'],
    st: { hp: 2300, str: 20, mag: 48, def: 16, res: 20 }, exp: 320, coin: 80, drop: [],
    acts: [{ name: 'ประโยคที่ไม่มีเสียง', w: 3, k: 'mag', pow: 1.08 }, { name: 'ขอโทษเป็นร้อยบรรทัด', w: 2, k: 'mag', pow: .7, all: true }, { name: 'ขีดฆ่า', w: 1, k: 'mag', pow: .8, fx: [['atkDown', 2, .7]] }],
    desc: 'เด็กสาวผมบ๊อบดำ กิ๊บดอกบัวกระดาษ ริบบิ้นคั่นหนังสือผูกปิดปาก กอดสมุด ปลายแขนเสื้อสลายเป็นจุดหมึก',
  },
  lib: {
    name: 'บรรณารักษ์ไร้เสียง', act: 3, at: 15, boss: true, lv: 3, sub: ['thai', 'eng', 'social', 'gen', 'art', 'sci', 'it', 'health', 'math'], iq: .55, weak: ['sound', 'light'], res: [],
    st: { hp: 7000, str: 48, mag: 52, def: 17, res: 18 }, exp: 900, coin: 500, drop: [], gimmick: 'names',
    acts: [{ name: 'เก็บเข้าลิ้นชัก', w: 3, k: 'mag', pow: 1.02 }, { name: 'สันหนังสือฟาด', w: 2, k: 'phys', pow: 1.15 }, { name: 'บัตรรายชื่อปลิว', w: 2, k: 'mag', pow: .68, all: true }, { name: 'จุ๊', w: 1, k: 'mag', pow: .5, all: true, mpBurn: 6 }],
    desc: 'ร่างสูงไร้ปาก แว่นกลม ผมมวย ชุดยาวเขียวเข้ม ลำตัวเป็นตู้บัตรรายการลิ้นชักนับร้อย สี่แขนถือบัตรชื่อ',
  },
});

{
const book = (name, bg, id, rows, extra) => ({ name, lv: { lthai: 12, ltale: 13, lhist: 13 }[id], floor: 2, theme: 'page', quiet: 1, bg, rows, ents: { a: { type: 'door', to: 'lstack', at: { lthai: 't', ltale: 'e', lhist: 'h' }[id], side: 'down', label: 'ออกจากหนังสือ' }, ...extra } });
Object.assign(FP.MAPS, {
  lhall: {
    name: 'โถงห้องสมุดกลาง', lv: 12, floor: 1, theme: 'room', night: 1, bg: 'bg_library',
    rows: [
      '#####r############',
      '#P......KKKKKKK.P#',
      '#................#',
      '#...d.......o....#',
      '#................b',
      '#........n.......#',
      '#..s....v....u...#',
      '#P..............P#',
      '##################',
    ],
    ents: {
      v: { type: 'sign', name: 'รถเข็นสหกรณ์', scene: 'cart' }, r: { type: 'sign', name: 'สะพานกลับอาคาร 1', scene: 'toB1' },
      b: { type: 'door', to: 'lstack', at: 'a', side: 'right', label: 'ชั้นหนังสือ', need: 'buaMet', lock: 'libLock' },
      s: { type: 'save', name: 'โต๊ะอ่านหนังสือว่าง' },
      d: { type: 'sign', name: 'เคาน์เตอร์คืนหนังสือ', scene: 'clueKey' },
      o: { type: 'sign', name: 'บอร์ดประกาศเก่า', scene: 'clueNotice' },
      n: { type: 'npc', who: 'bua', name: 'เด็กสาวถือสมุด', scene: 'bua', unless: 'buaMet' },
      u: { type: 'chest', item: 'tea', n: 2 },
    },
  },
  lstack: {
    name: 'ชั้นหนังสือลึกสุด', lv: 12, floor: 2, theme: 'room', night: 1, quiet: 1, bg: 'bg_library',
    rows: [
      '####t#######e#######h###',
      '#KK....KKKK...KKKK....K#',
      '#......................#',
      '#...................m..#',
      '#..q......f............#',
      'a......................c',
      '#.KKKK...KKKK...KKKK...#',
      '#......................#',
      '#..s....w....v....g..u.#',
      '#P....................P#',
      '########################',
    ],
    ents: {
      a: { type: 'door', to: 'lhall', at: 'b', side: 'left', label: 'โถง' },
      t: { type: 'door', to: 'lthai', at: 'a', side: 'up', label: 'วรรณคดีไทย' },
      e: { type: 'door', to: 'ltale', at: 'a', side: 'up', label: 'นิทานฝรั่ง', need: 'bookThai', lock: 'taleLock' },
      h: { type: 'door', to: 'lhist', at: 'a', side: 'up', label: 'พงศาวดาร', need: 'tornBeat', lock: 'histLock' },
      c: { type: 'door', to: 'lcard', at: 'a', side: 'right', label: 'ห้องตู้บัตร', need: 'bookHist', lock: 'cardLock' },
      q: { type: 'sign', name: 'กระดานสืบสวน', scene: 'board' },
      w: { type: 'sign', name: 'กล่องบัตรยืมเก่า', scene: 'clueCard' },
      v: { type: 'sign', name: 'สมุดที่ตกอยู่', scene: 'clueBook' },
      s: { type: 'save', name: 'โต๊ะใต้โคมเขียว' },
      u: { type: 'chest', item: 'eraser', n: 2 },
      m: { type: 'foe', group: ['torn'], guard: 1, need: 'bookTale', sets: 'tornBeat' },
      f: { type: 'foe', group: ['worm', 'late'], roam: 1 },
      g: { type: 'foe', group: ['stamp', 'worm'], roam: 1 },
    },
  },
  lthai: book('ในหนังสือ: วรรณคดีไทย', 'bg_book', 'lthai', [
    '##################',
    '#P..............P#',
    '#..x.....n.....y.#',
    '#................#',
    '#.....f..........#',
    '#...........g....#',
    '#..u....z........#',
    '#P..............P#',
    '#########a########',
  ], {
    x: { type: 'sign', name: 'หน้าขาด: ทศกัณฐ์', scene: 'thai1' }, y: { type: 'sign', name: 'หน้าขาด: เจ้าเงาะ', scene: 'thai2' }, z: { type: 'sign', name: 'หน้าขาด: เสียงปี่', scene: 'thai3' },
    n: { type: 'sign', name: 'หน้าสุดท้าย', scene: 'thaiEnd' }, u: { type: 'chest', item: 'balm', n: 2 },
    f: { type: 'foe', group: ['yak', 'worm'], roam: 1 }, g: { type: 'foe', group: ['yak', 'late'], roam: 1 },
  }),
  ltale: book('ในหนังสือ: นิทานฝรั่ง', 'bg_book', 'ltale', [
    '##################',
    '#P..x.....n.....P#',
    '#................#',
    '#.........f......#',
    '#..k...........y.#',
    '#................#',
    '#....g.....z.....#',
    '#P............u.P#',
    '######a###########',
  ], {
    x: { type: 'sign', name: 'หน้าขาด: บ้านคุณยาย', scene: 'tale1' }, y: { type: 'sign', name: 'หน้าขาด: รองเท้าแก้ว', scene: 'tale2' }, z: { type: 'sign', name: 'หน้าขาด: ปราสาทหลับ', scene: 'tale3' },
    n: { type: 'sign', name: 'หน้าสุดท้าย', scene: 'taleEnd' }, k: { type: 'sign', name: 'ริบบิ้นสีส้ม', scene: 'clueRibbon' }, u: { type: 'chest', equip: 'bookmark' },
    f: { type: 'foe', group: ['wolf', 'late'], roam: 1 }, g: { type: 'foe', group: ['wolf', 'worm'], roam: 1 },
  }),
  lhist: book('ในหนังสือ: พงศาวดาร', 'bg_book', 'lhist', [
    '##################',
    '#P..............P#',
    '#.x.....n......k.#',
    '#................#',
    '#..........f.....#',
    '#...g..........y.#',
    '#................#',
    '#P..z.........u.P#',
    '########a#########',
  ], {
    x: { type: 'sign', name: 'หน้าขาด: กรุงเก่า', scene: 'hist1' }, y: { type: 'sign', name: 'หน้าขาด: ศิลาจารึก', scene: 'hist2' }, z: { type: 'sign', name: 'หน้าขาด: กรุงใหม่', scene: 'hist3' },
    n: { type: 'sign', name: 'หน้าสุดท้าย', scene: 'histEnd' }, k: { type: 'sign', name: 'ยางลบก้อนเก่า', scene: 'clueEraser' }, u: { type: 'chest', item: 'bread', n: 3 },
    f: { type: 'foe', group: ['yak', 'stamp'], roam: 1 }, g: { type: 'foe', group: ['wolf', 'stamp'], roam: 1 },
  }),
  lcard: {
    name: 'ห้องตู้บัตร', lv: 15, floor: 1, theme: 'room', night: 1, bg: 'bg_cards',
    rows: [
      '####################',
      '#KKKKKK......KKKKKK#',
      '#........k.........#',
      '#..................#',
      '#111111111111111111#',
      '#..................#',
      '#...s..........u...#',
      '#P................P#',
      '#########a##########',
    ],
    ents: {
      a: { type: 'door', to: 'lstack', at: 'c', side: 'down' },
      k: { type: 'npc', who: 'lib', name: 'บรรณารักษ์', scene: 'lib', unless: 'cleared3', reach: 2 },
      s: { type: 'save', name: 'โต๊ะบัตรยืม' },
      u: { type: 'chest', item: 'balm', n: 2 },
      1: { type: 'trigger', scene: 'lib', once: 'cleared3' },
    },
  },
});
}
FP.EQUIPS.bookmark = { name: 'ที่คั่นหนังสือดอกบัว', price: 0, st: { hp: 20, res: 6, mp: 8 }, desc: 'เลือด +20 จิต +6 สมาธิ +8' };
FP.EQUIPS.pencil = { name: 'ดินสอของข้าวหอม', price: 0, st: { str: 5, mag: 5, wit: 8 }, desc: 'พละ +5 เวท +5 ไหวพริบ +8' };
Object.assign(FP.TRAITS, { eat: 'กินเวลา', fine: 'ค่าปรับเพิ่ม', blank: 'คำหาย', guise: 'ปลอมตัว', lock: 'ล็อกสกิล' });
Object.assign(FP.RIVAL, { bua: { color: '#2b6f6a', hurt: ['(สมุดหลุดมือ)', '(มือเขียนสั่น)', '(หยุดเขียน)'] } });

/* เบาะแส 10 ชิ้น: ครบแล้วช่วยใบบัวได้  who = คนที่ดูน่าสงสัยจากชิ้นนั้น */
FP.CLUES = {
  key: { name: 'กุญแจเลข 6', who: 'ลุงชม', text: 'พวงกุญแจภารโรงมีดอกหนึ่งสลักเลข 6 มันวับจากการใช้ทุกวัน ตรงกับช่องกุญแจในห้องพักครูที่ไม่มีฝุ่นจับ' },
  notice: { name: 'ประกาศปิดอาคาร', who: '?', text: 'ประกาศปิดอาคาร 6 เมื่อสิบปีก่อน ช่องคนลงนามถูกขูดจนเป็นรู' },
  card: { name: 'บัตรยืมสิบปีก่อน', who: '{hero}', text: 'ยืมเล่มเดียวซ้ำทุกวัน ชื่อ "วิธีทำให้วันนี้ไม่จบ" ลายมือเดียวกับกระดาษในหน้ากากพิธีกร' },
  janitor: { name: 'ความทรงจำที่ 1', who: 'ลุงชม', text: 'กลางดึก ลุงชมลบชื่อหนึ่งออกจากใบรายชื่อ ม.4/5' },
  run: { name: 'ความทรงจำที่ 2', who: 'ครูแพร', text: 'ครูแพรตอนเป็นนักเรียนวิ่งหนีไป ตอนที่{hero}ถามคำถามหนึ่ง' },
  ribbon: { name: 'ริบบิ้นสีส้ม', who: 'ครูแพร', text: 'ปักชื่อ "แพร · อาคาร 6" ทั้งที่ครูแพรบอกว่าจำไม่ได้ว่าโรงเรียนมีกี่อาคาร' },
  eraser: { name: 'ยางลบก้อนเก่า', who: '{hero}', text: 'สึกไปครึ่งก้อน มีรอยฟันกัดมุมแบบเดียวกับยางลบในกระเป๋าของ{hero}' },
  hand: { name: 'ความทรงจำที่ 3', who: '{hero}', text: 'มือที่ลบชื่อออกจากใบรายชื่ออาคาร 6 ใส่แขนเสื้อนักเรียน และมีน้ำตาหยดบนกระดาษ' },
  book: { name: 'สมุดที่ตกอยู่', who: 'ใบบัว', text: 'หน้าแรกเขียนว่า "ใบบัว · อาคาร 6" แล้วถูกขีดฆ่า หน้าอื่นจดชื่อ{hero}ไว้ทุกหน้า' },
  trace: { name: 'รอยดินสอ', who: 'ข้าวหอม', text: 'รอยกดบนใบรายชื่อ ม.4/5 เป็นชื่อ{hero}ซ้อนกันนับร้อยครั้ง ลายมือข้าวหอม' },
};
/* คำที่หายในหนังสือแต่ละเล่ม: ข้อแรกในตัวเลือกคือคำตอบ */
FP.LOSTWORDS = {
  thai: [
    ['หน้ากระดาษขาดตรงกลาง ยักษ์เฝ้าประตูยืนนับแขนตัวเองไม่ถูก', 'ทศกัณฐ์มีสิบหน้า และมี ____ กร', ['ยี่สิบ', 'สิบ', 'แปด']],
    ['รูปวาดชายหนุ่มผิวทองซ่อนอยู่หลังหน้ากากผมหยิก', 'พระสังข์สวมรูป ____ เพื่อซ่อนกายทอง', ['เงาะ', 'ลิง', 'ยักษ์']],
    ['เสียงเพลงค้างอยู่กลางอากาศ คนทั้งเมืองในภาพหลับหมด', 'พระอภัยมณีเป่า ____ จนทุกคนหลับใหล', ['ปี่', 'ขลุ่ย', 'แตร']],
  ],
  tale: [
    ['ในเตียงมีใครบางคนหูยาวเกินไป', 'หมาป่าปลอมตัวเป็น ____ ของหนูน้อยหมวกแดง', ['คุณยาย', 'คุณแม่', 'พี่สาว']],
    ['รองเท้าแก้วข้างเดียววางอยู่บนบันได', 'ซินเดอเรลลาต้องกลับก่อน ____', ['เที่ยงคืน', 'รุ่งเช้า', 'พระอาทิตย์ตก']],
    ['พุ่มหนามคลุมปราสาทที่ทุกคนหลับอยู่', 'เจ้าหญิงนิทราหลับไป ____ ปี', ['หนึ่งร้อย', 'สิบ', 'เจ็ด']],
  ],
  hist: [
    ['ภาพกำแพงเมืองไฟไหม้ ปีที่เขียนไว้ถูกฉีก', 'เสียกรุงศรีอยุธยาครั้งที่สอง พ.ศ. ____', ['2310', '2112', '2325']],
    ['หินก้อนใหญ่สลักตัวหนังสือที่อ่านออกแค่ครึ่งเดียว', 'ศิลาจารึกหลักที่ 1 เล่าเรื่องสมัยพ่อขุน ____', ['รามคำแหง', 'ศรีอินทราทิตย์', 'บานเมือง']],
    ['ภาพเรือเต็มแม่น้ำเจ้าพระยา เมืองกำลังเริ่มสร้าง', 'สถาปนากรุงรัตนโกสินทร์ พ.ศ. ____', ['2325', '2310', '2475']],
  ],
};
FP.CHARS.bua = { name: 'ใบบัว', apt: 'arts', bio: 'นักเรียนอาคาร 6 ที่เคยเหลือแค่ตัวหนังสือ' };
