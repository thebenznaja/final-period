/* กติกาจ็อบขั้น 2 */
const FP = require('./load')('maps', 'act2data', 'act3data'), C = FP.Char; let bad = 0; const is = (n, v) => { console.log(v ? 'ผ่าน' : 'FAIL', n); bad += !v; };
FP.S = { cards: {} }; const view = new Proxy({}, { get: (_, k) => k === 'then' ? undefined : async () => {} });
const team = (fac, n = 1, foes = ['yak', 'worm']) => { const P = ['hero', 'rice', 'mai', 'khun'].slice(0, n).map(id => { const c = C.make(id, id, fac, 14); c.job = 1; for (const s of C.tree(fac)) c.sk[s.id] = 1; const z = C.stats(c); c.hp = z.hp; c.mp = z.mp; return c; }), b = new FP.Battle({ party: P, group: foes, bag: {}, used: {}, dream: 0, diff: 'normal', edu: 'sec', area: 12 }); b.v = view; b.turnMult = 1; b.expertHit = 1; b.foes.forEach(f => f.hp = f.mhp = 1e5); return b; };
(async () => {
  for (const f in FP.FACULTIES) {
    const T = C.tree(f), c = C.make('hero', 'h', f, 10), c3 = T.find(s => s.card), J = T.filter(s => s.job); is(f + ' มีท่าขั้น 2 สามท่า และอัญเชิญสามคน', J.length === 3 && T.filter(s => s.summon).length === 3);
    is(f + ' ไม่มีบัตรเรียนคนที่สามไม่ได้', !C.learn(c, c3)); FP.S.cards[f] = 1; is(f + ' มีบัตรแล้วเรียนได้', C.learn(c, c3)); is(f + ' ยังไม่เลื่อนขั้น เรียนท่าขั้น 2 ไม่ได้', !C.learn(c, J[0])); c.job = 1; is(f + ' เลื่อนขั้นแล้วเรียนได้', C.learn(c, J[0]) && C.max(T.find(s => s.id.endsWith('1') && !s.do && !s.job), c) === 4);
    const s1 = JSON.stringify(c.sk); C.fix(c); is(f + ' เซฟแล้วไม่หาย', JSON.stringify(c.sk) === s1);
    const dmg = async k => { const b = team(f), u = b.allies[0], S3 = T.filter(s => s.summon); S3.slice(k).forEach(s => delete u.ref.sk[s.id]); let n = 0; for (let i = 0; i < 40; i++) { b.foes.forEach(x => { x.hp = 1e5; x.fx = {}; }); u.fx = {}; u.hp = u.mhp; await b.act(u, C.known(u.ref).find(s => s.id === J[0].id), b.foes[0]); n += b.foes.reduce((a, x) => a + 1e5 - x.hp, 0); } return n; };
    const a = await dmg(1), b3 = await dmg(3); is(`${f} อัปครบ 3 คนแรงกว่าคนเดียว (${(b3 / a).toFixed(1)} เท่า)`, b3 > a * 1.7);
    const b = team(f), u = b.allies[0], st = C.known(u.ref).find(s => s.id === J[1].id); await b.act(u, st); const h = b.foes.reduce((n, x) => n + x.hp, 0); const seen = []; b.v = new Proxy({}, { get: (_, k) => k === 'then' ? undefined : async e => { if (k === 'fx' && e.t === 'spirit') seen.push(e.z.id); } }); for (let i = 0; i < 3; i++) await b.spirit(u); is(f + ' ตำนานหนุนหลังผลัดกันออกครบ 3 คน', new Set(seen).size === 3 && b.foes.reduce((n, x) => n + x.hp, 0) < h);
  }
  const b = team('med', 2), [u, x] = b.allies; x.hp = 0; await b.act(u, C.known(u.ref).find(s => s.wake)); is('ปาฏิหาริย์ห้องผ่าตัดปลุกเพื่อน', x.hp > 0); x.hp = x.mhp - 1; x.shield = 0; await b.heal(x, 200, u); is('ศัลยแพทย์รักษาเกินเป็นโล่', x.shield > 0);
  x.fx.ward = 2; await b.status(x, 'poison', 3, 1); is('กันสถานะร้าย', !x.fx.poison); console.log(bad ? 'ไม่ผ่าน ' + bad : 'ผ่านทั้งหมด'); process.exit(bad ? 1 : 0);
})();
