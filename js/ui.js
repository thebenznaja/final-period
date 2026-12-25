/* ตัวช่วยสร้างหน้าจอ เสียง และการควบคุมด้วยคีย์บอร์ด */
FP.h = function (tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const k in props) {
    const v = props[k];
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className = v;
    else if (k === 'style') e.style.cssText = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(9)) if (c != null && c !== false) e.append(c);
  return e;
};
FP.$ = id => document.getElementById(id);
FP.calmMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

FP.Set = { sound: true, music: true, text: 1, speed: 1, fx: 'auto', calm: false };
try { Object.assign(FP.Set, JSON.parse(localStorage.getItem('fp_set') || '{}')); } catch (e) { /* ไม่มีที่เก็บก็เล่นได้ */ }
FP.saveSet = () => { try { localStorage.setItem('fp_set', JSON.stringify(FP.Set)); } catch (e) { /* */ } };
FP.wait = ms => FP.sleep(ms * FP.Set.speed);

FP.sfx = function (name) {
  if (!FP.Set.sound) return;
  try {
    const A = FP.audio ||= new (window.AudioContext || window.webkitAudioContext)();
    if (A.state === 'suspended') A.resume();
    const tone = (f, at, len, type = 'square', vol = .05, to) => {
      const o = A.createOscillator(), g = A.createGain(), t = A.currentTime + at;
      o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
      o.connect(g).connect(A.destination); o.start(t); o.stop(t + len);
    };
    const noise = (len, vol = .12) => {
      const b = A.createBuffer(1, A.sampleRate * len, A.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
      const s = A.createBufferSource(), g = A.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g).connect(A.destination); s.start();
    };
    ({
      ok: () => { tone(660, 0, .1); tone(880, .09, .1); tone(1320, .18, .2); },
      bad: () => { tone(220, 0, .16, 'sawtooth'); tone(155, .14, .28, 'sawtooth'); },
      buzz: () => tone(330, 0, .22, 'square', .05),
      hit: () => { noise(.12); tone(180, 0, .1, 'square', .05, 60); },
      hurt: () => { noise(.16, .1); tone(120, 0, .18, 'sawtooth', .06, 50); },
      heal: () => { tone(523, 0, .12, 'sine', .08); tone(784, .1, .2, 'sine', .08); },
      up: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .09, .16, 'triangle', .09)),
      tap: () => tone(520, 0, .04, 'square', .025),
      crack: () => noise(.35, .16), crash: () => { noise(.7, .2); tone(90, 0, .6, 'sawtooth', .08, 30); },
      tick: () => [0, .5, 1].forEach(t => tone(1800, t, .03, 'square', .03)),
      knock: () => [0, .22].forEach(t => tone(110, t, .09, 'triangle', .2, 60)),
      bell: () => { tone(880, 0, 2.2, 'sine', .14); tone(1760, 0, 1.6, 'sine', .05); tone(2217, 0, 1.1, 'sine', .03); },
      foe: () => { tone(200, 0, .1, 'square', .06, 500); tone(300, .1, .1, 'square', .06, 700); tone(400, .2, .2, 'square', .06, 100); },
    }[name] || (() => {}))();
  } catch (e) { /* เสียงไม่จำเป็นต่อการเล่น */ }
};

FP.UI = {
  stack: [],
  /* opt: {cancel(), key(e) → true ถ้าจัดการแล้ว, focus} */
  push(el, opt = {}) {
    if (!el.isConnected) FP.$('app').append(el);
    this.stack.push({ el, ...opt });
    this.focus(opt.focus);
    return el;
  },
  pop(el, keep) {
    const i = this.stack.findIndex(l => l.el === el);
    if (i >= 0) this.stack.splice(i, 1);
    if (!keep) el.remove();
  },
  get top() { return this.stack[this.stack.length - 1]; },
  focus(target) {
    const el = this.top?.el, t = target || el?.querySelector('button.main:not(:disabled)') || el?.querySelector('button:not(:disabled):not([tabindex])');
    t?.focus({ preventScroll: true });
  },
  move(dx, dy) {
    const B = [...this.top.el.querySelectorAll('button:not(:disabled):not([tabindex]), input, textarea, select')].filter(b => b.offsetParent);
    if (!B.length) return;
    const cur = B.includes(document.activeElement) ? document.activeElement : null;
    if (!cur) return B[0].focus();
    const c = cur.getBoundingClientRect(), cx = c.x + c.width / 2, cy = c.y + c.height / 2;
    let best, bd = 1e9;
    for (const b of B) {
      if (b === cur) continue;
      const r = b.getBoundingClientRect(), x = r.x + r.width / 2 - cx, y = r.y + r.height / 2 - cy;
      const along = x * dx + y * dy, off = Math.abs(x * dy) + Math.abs(y * dx);
      if (along <= 4) continue;
      const d = along + off * 2; if (d < bd) { bd = d; best = b; }
    }
    if (best) { best.focus(); best.scrollIntoView({ block: 'nearest' }); FP.sfx('tap'); }
  },
  toast(text) {
    const t = FP.h('div', { class: 'toast', role: 'status' }, text);
    FP.$('toasts').append(t); setTimeout(() => t.remove(), 2600);
  },
  /* กล่องโต้ตอบทั่วไป คืนเลขปุ่มที่กด */
  ask(title, body, buttons, cancel = -1) {
    return new Promise(done => {
      const end = i => { FP.sfx('tap'); FP.UI.pop(el); done(i); };
      const el = FP.h('div', { class: 'modal', role: 'dialog', 'aria-label': title },
        FP.h('div', { class: 'box' }, FP.h('h2', {}, title),
          (Array.isArray(body) ? body : [body]).map(b => b && (typeof b === 'string' ? FP.h('p', {}, b) : b)),
          FP.h('div', { class: 'row' }, buttons.map((b, i) => FP.h('button', { class: i ? '' : 'main', onclick: () => end(i) }, b)))));
      FP.UI.push(el, { cancel: cancel >= 0 ? () => end(cancel) : null });
    });
  },
  bar: (cls, v, max, label) => FP.h('div', { class: 'bar ' + cls, role: 'img', 'aria-label': `${label} ${v} จาก ${max}` }, FP.h('i', { style: `width:${FP.clamp(v / max * 100, 0, 100)}%` })),

  /* เลือกคณะและสาย */
  faculty(charId, name) {
    return new Promise(done => {
      const apt = FP.CHARS[charId].apt, taken = FP.S.party.filter(c => c.id !== charId).map(c => c.fac), max = { hp: 130, mp: 50, str: 17, mag: 18, def: 13, res: 14, wit: 15 };
      const el = FP.h('div', { class: 'page', role: 'dialog', 'aria-label': 'เลือกคณะ' });
      const list = () => {
        el.replaceChildren(
          FP.h('header', {}, FP.h('h2', {}, charId === 'hero' ? 'ใบเลือกคณะของคุณ' : `เลือกคณะให้ ${name}`),
            FP.h('p', {}, charId === 'hero' ? 'คณะกำหนดสเตตัส สกิล และวิชาที่ถนัด' : `${name} ถนัด${FP.FACULTIES[apt].name} เลือกตรงจะได้ทุกสเตตัส +10% แต่เลือกคณะอื่นได้ตามใจ`)),
          FP.h('div', { class: 'facs' }, Object.entries(FP.FACULTIES).map(([id, f]) => FP.h('button', { class: 'fac', onclick: () => { FP.sfx('tap'); detail(id); } },
            FP.Art.el('fac_' + id, f.short), FP.h('strong', {}, f.name), FP.h('span', {}, f.role),
            FP.h('small', {}, id === apt ? 'ถนัด +10%' : '', taken.includes(id) ? (id === apt ? ' · ' : '') + 'มีในทีมแล้ว' : '')))));
        FP.UI.focus();
      };
      const detail = id => {
        const f = FP.FACULTIES[id];
        const back = FP.h('button', { onclick: list }, 'กลับไปดูคณะอื่น');
        el.replaceChildren(
          FP.h('header', {}, FP.h('h2', {}, 'คณะ' + f.name), FP.h('p', {}, f.role + ' · ถนัดวิชา ' + f.subjects.map(s => FP.SUBJECTS[s].name).join(' และ '))),
          FP.h('div', { class: 'facdetail' },
            FP.h('div', { class: 'stats' }, Object.keys(FP.STATS).map(k => FP.h('div', {}, FP.h('span', {}, FP.STATS[k]), FP.UI.bar('st', f.base[k], max[k], FP.STATS[k]), FP.h('b', {}, String(f.base[k])))),
              FP.h('p', {}, FP.h('b', {}, 'สกิลประจำคณะ: ' + f.core.name), ' ', f.core.desc), FP.h('p', {}, FP.h('em', {}, 'ช่วยตอบ '), FP.h('b', {}, FP.ASSIST[id].core.name), ' ', FP.ASSIST[id].core.desc)),
            FP.h('div', { class: 'lines' }, f.lines.map((l, i) => FP.h('section', {}, FP.h('h3', {}, l.name), FP.h('p', {}, l.role),
              FP.h('ul', {}, FP.h('li', {}, FP.h('em', {}, 'ช่วยตอบ '), FP.h('b', {}, `Lv 2 ${FP.ASSIST[id].lines[i].name}`), ' ', FP.ASSIST[id].lines[i].desc), l.skills.map(s => FP.h('li', {}, FP.h('b', {}, `Lv ${s.lv} ${s.name}`), ' ', s.desc))),
              FP.h('button', { class: i ? '' : 'main', onclick: () => { FP.sfx('up'); FP.UI.pop(el); done({ fac: id, line: i }); } }, 'เลือก' + l.name))))),
          FP.h('footer', {}, back));
        FP.UI.top.cancel = list; FP.UI.focus(el.querySelector('.lines .main')); el.scrollTop = 0;
      };
      FP.UI.push(el); list();
    });
  },
};

FP.keys = new Set();
{
  const DIR = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] };
  FP.DIRKEYS = DIR;
  addEventListener('keydown', e => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
    const top = FP.UI.top;
    if (typing) { if (e.code === 'Escape') document.activeElement.blur(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (top) {
      if (top.key && top.key(e)) { e.preventDefault(); return; }
      if (DIR[e.code]) { e.preventDefault(); return FP.UI.move(...DIR[e.code]); }
      if (e.code === 'KeyZ' && !e.repeat) { e.preventDefault(); document.activeElement?.click?.(); }
      if ((e.code === 'Escape' || e.code === 'KeyX') && top.cancel) { e.preventDefault(); top.cancel(); }
      return;
    }
    if (FP.mode === 'world') {
      if (DIR[e.code]) { e.preventDefault(); FP.keys.add(e.code); }
      if (!e.repeat) FP.World.key(e);
    }
  });
  addEventListener('keyup', e => FP.keys.delete(e.code));
  addEventListener('blur', () => FP.keys.clear());
}
