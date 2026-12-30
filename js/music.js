/* ดนตรีประกอบ: ดูจากสถานะเกมว่าควรเล่นเพลงไหน แล้วเฟดสลับให้เอง */
FP.Music = {
  MAPS: { roof: 'friend', room45: 'still', hall3: 'floor3', room43: 'floor3', store3: 'floor3', hall2: 'floor2', library: 'mystery', lab: 'mystery', staff: 'floor2', hall1: 'floor1', nurse: 'safe', coop: 'shop', hallBig: 'stage', fgate: 'shop', falley: 'shop', fcourt: 'friend', fart: 'mystery', fmusic: 'still', fstage: 'stage', lhall: 'mystery', lstack: 'mystery', lthai: 'still', ltale: 'floor3', lhist: 'floor2', lcard: 'stage', xbridge: 'mystery', xlab: 'mystery', xtrack: 'stage', xcast: 'still', xdir: 'still', xdesk: 'still', xrest: 'safe', x3: 'mystery', x3b: 'stage', x4: 'floor3', x4b: 'stage', xbell: 'still', ygate: 'mystery', yhall: 'floor1', yexam: 'still', yfair: 'shop', ybook: 'still', yhall2: 'floor3', yrest: 'safe', ylast: 'still' },
  CG: { cg_01: 'school', cg_02: 'evil', cg_03: 'still', cg_04: 'evil', cg_05: 'friend', cg_06: 'friend', cg_07: 'evil', cg_08: 'friend', cg_09: 'shop', cg_10: 'evil', cg_11: 'ending', cg_12: 'ending', cg_13: 'shop', cg_14: 'evil', cg_15: 'mystery', cg_16: 'evil', cg_17: 'ending', cg_18: 'mystery', cg_19: 'still', cg_20: 'still', cg_21: 'still', cg_22: 'friend', cg_23: 'ending', cg_24: 'evil', cg_25: 'mystery', cg_26: 'evil', cg_27: 'friend', cg_28: 'still', cg_29: 'ending', cg_30: 'ending', cg_31: 'still', cg_32: 'evil', cg_33: 'still', cg_34: 'evil', cg_35: 'ending', cg_36: 'friend', cg_37: 'ending', cg_38: 'friend', cg_39: 'ending' },
  VOL: .42, cache: new Map(), cg: null, fight: null, jingle: null, now: null, fail: [],
  want() {
    if (!FP.Set.music) return null;
    if (this.jingle) return this.jingle;
    if (FP.mode === 'title') return 'title';
    if (FP.mode === 'battle') return this.fight || 'battle';
    if (FP.mode === 'scene' && this.cg) return this.CG[this.cg];
    return FP.World?.map ? this.MAPS[FP.S?.map] || 'still' : this.now;
  },
  battle(group) { this.jingle = null; this.fight = group.includes('proctor') || group.includes('emcee') || group.includes('lib') || group.includes('coach') || group.includes('insom') || group.includes('period') ? 'final' : group.includes('rollbook') || group.includes('torn') || group.includes('ricefoe') || group.includes('count') || group.includes('exam6') || group.some(g => FP.MONSTERS[g].rival || FP.MONSTERS[g].shade) ? 'boss' : 'battle'; },
  ctx() {
    if (this.A) return this.A;
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return null;
    try { const A = FP.audio ||= new (window.AudioContext || window.webkitAudioContext)(); this.out = A.createGain(); this.out.gain.value = this.VOL * (+FP.Set.music || 1); this.out.connect(A.destination); return this.A = A; } catch (e) { return null; }
  },
  async buf(k) {
    let p = this.cache.get(k); this.cache.delete(k);
    if (!p) p = fetch('music/' + k + '.mp3').then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(b => new Promise((y, n) => this.A.decodeAudioData(b, y, n)));
    this.cache.set(k, p); while (this.cache.size > 3) this.cache.delete(this.cache.keys().next().value); // เพลงที่ถอดรหัสแล้วกินหน่วยความจำ เก็บแค่ 3
    try { return await p; } catch (e) { this.cache.delete(k); if (!this.fail.includes(k)) this.fail.push(k); return null; }
  },
  stop(len = .9) { const c = this.cur; this.cur = null; if (!c) return; const t = this.A.currentTime; c.g.gain.cancelScheduledValues(t); c.g.gain.setTargetAtTime(0, t, len / 4); c.s.stop(t + len * 1.6); },
  async tick() {
    if (document.hidden) return; const k = this.want(); if (k === this.now) return;
    if (k && !this.ctx()) return; this.now = k; this.stop(k && !FP.TRACKS[k] ? .25 : .9); if (!k) return;
    if (this.A.state === 'suspended') this.A.resume();
    const b = await this.buf(k); if (!b || this.now !== k) return;
    const A = this.A, t = A.currentTime, s = A.createBufferSource(), g = A.createGain(), L = FP.TRACKS[k]; s.buffer = b;
    if (L) { s.loop = true; s.loopStart = L[0]; s.loopEnd = L[1]; }
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(1, t + (L && k !== 'battle' && k !== 'boss' && k !== 'final' ? .9 : .08));
    s.connect(g).connect(this.out); s.start(t, L ? L[0] : 0); this.cur = { s, g, k };
  },
  duck(on) { if (this.A) this.out.gain.setTargetAtTime(this.VOL * (+FP.Set.music || 1) * (on ? .45 : 1), this.A.currentTime, .15); },
  init() {
    setInterval(() => this.tick(), 200);
    const wake = () => { if (this.A?.state === 'suspended' && !document.hidden) this.A.resume(); this.tick(); };
    for (const e of ['pointerup', 'keydown', 'touchend']) addEventListener(e, wake, { passive: true });
    document.addEventListener('visibilitychange', () => { if (!this.A) return; if (document.hidden) this.A.suspend(); else this.A.resume(); });
  },
};
