/* ต่อคัตซีนสกิลเข้ากับการต่อสู้: ใช้ตัวเลข สถานะ และตัวละครจริงของรอบนั้น */
'use strict';
{
const { Snd, load } = FP.FXU, KEYS = [['พิษ', 'poison'], ['หลับ', 'sleep'], ['เกราะลด', 'defDown'], ['โจมตี ↓', 'atkDown'], ['โจมตี-', 'atkDown']];
/* แบ่งความเสียหายจริงตามจังหวะตีในท่า (น้ำหนักจาก fx/hits.js) */
class Real {
  constructor(S, id, ev, units, hp0) {
    this.S = S; this.m = new Map(); this.shield = 0; const w = (FP.SKHITS[id] || {}), foes = S.foes.length, H = w[Math.min(3, foes)] || [];
    for (const [u, x] of units) { const i = S.foes.indexOf(u); this.m.set(u, { x, w: [...(H[i] || [])], sum: (H[i] || []).reduce((a, b) => a + b, 0), acc: 0, shown: 0, dmg: 0, hit: false, heal: 0, hn: w.h || 1, st: new Set() }); }
    const by = x => [...this.m.values()].find(o => o.x === x);
    for (const e of ev) { const o = by(e.u); if (e.t === 'shield') this.shield = e.n; if (!o) continue; if (e.t === 'dmg') { o.dmg += e.n; o.hit = true; o.weak ||= e.weak; o.crit ||= e.crit; } if (e.t === 'heal' || e.t === 'revive') o.heal += e.n; if (e.t === 'status') o.st.add(e.name); if (e.t === 'ko') o.ko = true; }
    const me = this.m.get(S.me); if (me && !me.heal && me.x.hp > hp0) me.heal = me.x.hp - hp0; // ดูดเลือด
  }
  hit(u, n) {
    const o = this.m.get(u); if (!o || !o.w.length || !o.hit) return 0;
    o.w.shift(); o.acc += n; const last = !o.w.length, v = last ? o.dmg - o.shown : Math.min(o.dmg - o.shown, Math.round(o.dmg * Math.min(1, o.acc / o.sum)) - o.shown); o.shown += v;
    if (last) { if (o.weak) this.S.tag(u, o.weak === 1 ? 'แพ้ทาง!' : 'ต้านทาน', o.weak === 1); if (o.crit) this.S.tag(u, 'คริติคอล!', 1); if (o.ko) this.S.at(.3, () => this.S.tw(.6, p => { u.a = 1 - p; })); if (!o.dmg) this.S.tag(u, 'กันได้', 0); }
    return v;
  }
  heal(u) { const o = this.m.get(u); if (!o) return 0; const v = o.hn > 1 ? Math.round(o.heal / o.hn) : o.heal; o.hn--; o.heal -= v; return v; }
  has(u, k) { return !!this.m.get(u)?.st.has(k); }
  tag(s, u, foe) {
    if (/^โล่/.test(s)) return s.replace(/\d+/, this.shield); const ks = KEYS.filter(([t]) => s.includes(t)).map(k => k[1]); if (!ks.length) return s;
    const L = u ? [this.m.get(u)] : this.S.foes.map(f => this.m.get(f)), live = L.filter(o => o && !o.ko); if (!live.length) return null;
    return ks.some(k => live.some(o => o.st.has(k))) ? s : 'ไม่ติด';
  }
}
FP.SkillFx = {
  on(s) { return !!(s.id && FP.SKFX[s.id]) && FP.Set.fx !== 'off'; },
  /* โหลดภาพไว้ก่อนระหว่างที่ผู้เล่นตอบคำถาม */
  warm(v) {
    if (FP.Set.fx === 'off') return; const A = 'assets/', L = ['fx/tex.webp', `${A}${v.bg}.webp`, ...v.b.foes.map(f => `${A}foe_${f.id}.webp`)];
    for (const u of v.b.allies) { L.push(...Object.keys(FP.POSE[u.id]).map(p => `${A}pose_${u.id}_${p}.webp`), `${A}cast_${u.id}.webp`); if (FP.Burst.has(u.ref)) L.push(...FP.burstArt(u.id), `${A}bcut_${u.id}.webp`); for (const s of FP.Char.skills(u.ref)) for (const n of s.job ? FP.jobObjs(s.id, FP.Job.sums(u.ref).map(z => z.id)) : FP.SKFX[s.id]?.objs || []) L.push(`${A}${n}.webp`); for (const s of FP.Char.skills(u.ref)) if (FP.skBg(s)) L.push(`${A}${FP.skBg(s)}.webp`); for (const s of FP.Char.skills(u.ref)) if (s.summon) L.push(...FP.sumSrc(FP.SKFX[s.id].sum)); }
    const F = v.b.allies.map(u => u.ref.fac), n = F.length; if (n > 1) for (const id of n > 2 ? ['tag', 'av3', 'av3s', ...(n > 3 ? ['av4', 'av4s'] : []), ...(n > 4 ? ['av5', 'av5s'] : [])] : ['tag', 'tags']) L.push(...FP.teamObjs(id, F, id.endsWith('s') ? F.map(() => []) : null).map(o => `${A}${o}.webp`));
    for (const f of new Set(L)) Promise.resolve(load(f)).catch(() => {});
  },
  fit() {
    const r = this.el.getBoundingClientRect(), tall = r.height > r.width, W = tall ? 720 : 1280, H = tall ? Math.round(Math.min(1240, Math.max(1000, 720 * r.height / r.width))) : 720;
    const z = Math.min(r.width / W, r.height / H); this.cv.style.width = W * z + 'px'; this.cv.style.height = H * z + 'px';
    this.S.size(W, H, Math.min(this.kmax || 1, Math.max(.5, z * Math.min(devicePixelRatio || 1, 2))));
  },
  /* คืน true เมื่อเล่นจบหรือกดข้าม, false เมื่อเล่นไม่ได้ (ให้หน้าต่อสู้แสดงแบบเดิม) */
  async play(v, { e, ev, hp }) {
    const b = v.b, s = FP.SKLIST.find(x => x.id === e.s.id) || { ...e.s, fac: e.u.ref.fac, lv: 5 }, X = FP.SKFX[s.id], seen = FP.S.fxSeen ||= {}, mode = FP.Set.fx === 'full' || (FP.Set.fx === 'auto' && !seen[s.id]) ? 'full' : 'short';
    const own = s.job ? FP.Job.sums(e.u.ref).map(z => z.id) : null, was = x => x.hp > 0 || ev.some(a => a.u === x && a.t === 'dmg'), tg = e.T[0], single = s.t === 'foe', one = !single && X.foes !== 3;
    const foes = single ? [tg] : b.foes.filter(was).slice(0, one ? 1 : 3); if (!foes.length) return true;
    const side = tg && tg.side === 'ally' ? tg : null, team = e.s.members || b.allies.filter(x => x.hp > 0 || x === side);
    if (!this.el) { this.cv = FP.h('canvas', { role: 'img' }); this.el = FP.h('div', { class: 'skfx' }, this.cv, FP.h('button', { class: 'skip', onclick: () => this.skip?.() }, 'ข้าม')); }
    let raf = 0, layer = false;
    try {
      FP.Music?.duck(true);       this.cv.setAttribute('aria-label', `${e.u.name} ใช้ ${s.name}`); FP.UI.push(this.el, { key: k => { if (['Enter', 'Space', 'Escape', 'KeyZ', 'KeyX'].includes(k.code)) { this.skip?.(); return true; } } }); layer = true;
      const S = this.S ||= new FP.FxStage(this.cv); S.calm = FP.calmMotion || FP.Set.calm; Snd.on = FP.Set.sound; this.fit();
      await Promise.race([S.cast({ me: e.u.id, form: /^b[tu]_/.test(s.id), cut: s.id.startsWith('bu_'), burst: team.filter(x => x === e.u && /^b[tu]_/.test(s.id) ? s.id[1] === 'u' : x.bt > 0).map(x => x.id), team: team.map(x => x.id), foes: foes.map(f => f.id), bg: v.bg, big: FP.skBg(s), sum: X.sum, objs: s.k === 'team' && s.id[0] !== 'b' ? FP.teamObjs(s.id, [e.u, ...team.filter(x => x !== e.u)].map(x => x.ref.fac), s.sums) : s.job ? FP.jobObjs(s.id, own) : X.objs, ports: X.ports }), new Promise((_, no) => setTimeout(() => no(new Error('โหลดภาพสกิลช้า')), 6000))]);
      S.sums = s.job ? own : s.sums; S.facs = [e.u, ...team.filter(x => x !== e.u)].map(x => x.ref.fac); const units = new Map(foes.map((f, i) => [S.foes[i], f])); for (const u of S.team) units.set(u, team.find(x => x.id === u.name)); if (side) S.ally = S.team.find(u => u.name === side.id) || S.me;
      for (const u of S.team) { const x = units.get(u), low = x.hp < x.mhp * .3, got = ev.some(a => a.u === x && (a.t === 'heal' || a.t === 'revive')); u.after = low ? 'weak' : null; u.base = ev.some(a => a.u === x && a.t === 'revive') ? 'ko' : got ? (x.hp - ev.reduce((n, a) => n + (a.u === x && a.t === 'heal' ? a.n : 0), 0) < x.mhp * .3 ? 'weak' : null) : u.after; S.pose(u); }
      if (S.H > 1000) { const d = (S.H - 1000) * .5; for (const u of S.units) u.y += d; S.mid.y += d; S.mid.cy += d; S.tm.y += d; S.fl += d; }
      S.real = new Real(S, s.id, ev, units, hp); const end = S.script(s, X, mode), sp = Math.min(50, 1 / FP.Set.speed);
      await new Promise((ok, no) => {
        let prev = 0, slow = 0, n = 0; this.skip = ok;
        const loop = now => { try { const dt = prev ? Math.min(.1, (now - prev) / 1000) : 0; prev = now; S.step(Math.min(.05, dt) * sp); S.draw();
          if (++n > 8 && dt > .03 && ++slow > 14 && S.k > .5) { slow = 0; this.kmax = Math.max(.5, S.k * .8); S.size(S.W, S.H, this.kmax); } // เครื่องช้า ลดความละเอียดลง
          if (S.t >= end) ok(); else raf = requestAnimationFrame(loop); } catch (x) { no(x); } }; raf = requestAnimationFrame(loop);
      });
      seen[s.id] = 1; return true;
    } catch (x) { console.warn('คัตซีนสกิลเล่นไม่ได้', x); (this.fail ||= []).push(`${s.id}: ${x.message}`); return false; }
    finally { FP.Music?.duck(false); cancelAnimationFrame(raf); this.skip = null; if (this.S) this.S.real = null; if (layer) FP.UI.pop(this.el); }
  },
};
}
