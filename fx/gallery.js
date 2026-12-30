/* หน้าดูตัวอย่างสกิล: เล่นคัตซีน เลือกคนร่าย และเก็บความเห็น */
'use strict';
{
const $ = id => document.getElementById(id), L = [...FP.SKLIST, ...FP.TEAMSK, ...FP.BURSTSK], { FAC, Snd } = FP.FXU, KEY = 'fp_fx_votes', NAME = { hero: 'ต้นหน', rice: 'ข้าวหอม', mai: 'ไม้เอก', khun: 'ขุนพล' };
const h = (t, p = {}, ...k) => { const e = document.createElement(t); for (const [a, v] of Object.entries(p)) a.startsWith('on') ? e.addEventListener(a.slice(2), v) : v != null && e.setAttribute(a, v); e.append(...k.filter(x => x != null)); return e; };
let votes = {}; try { votes = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* ไม่มีที่เก็บก็ใช้ในหน่วยความจำ */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(votes)); } catch (e) { /* ข้าม */ } };
const S = new FP.FxStage($('cv')), st = { fac: 'pe', id: 'pe0', me: null, mode: 'full', slow: false, all: false }; let run = 0;
const sk = () => L.find(s => s.id === st.id), KIND = { foe: 'ศัตรู 1 ตัว', foes: 'ศัตรูทั้งหมด', ally: 'เพื่อน 1 คน', allies: 'ทั้งทีม', self: 'ตัวเอง', dead: 'เพื่อนที่หมดสติ' };
const fit = () => { const r = $('stage').getBoundingClientRect(), tall = r.height > r.width, W = tall ? 720 : 1280, H = tall ? 1000 : 720, k = Math.min(1, Math.max(.5, r.width * Math.min(devicePixelRatio || 1, 2) / W)); if (S.W !== W || Math.abs(S.k - k) > .05) S.size(W, H, k); };

async function play() {
  const my = ++run, s = sk(); fit(); $('big').hidden = true; await S.cast(FP.FXSHOW.cast(s, st.me)); if (my !== run) return;
  const end = S.script(s, FP.SKFX[s.id], st.mode); let prev = 0; $('poster').hidden = true;
  await new Promise(done => { const loop = now => {
    if (my !== run) return done(); if (prev) S.step(Math.min(.05, (now - prev) / 1000) * (st.slow ? .4 : 1)); prev = now; S.draw(); $('prog').style.width = Math.min(1, S.t / end) * 100 + '%';
    if (S.t >= end) done(); else requestAnimationFrame(loop); }; requestAnimationFrame(loop); });
  if (my !== run) return; $('prog').style.width = 0;
  if (st.all) { const i = L.indexOf(s) + 1; if (i < L.length) { pick(L[i].id, 1); return; } st.all = false; ctl(); }
  $('big').textContent = 'เล่นอีกครั้ง'; $('big').hidden = false;
}
function stop() { run++; st.all = false; }
const tab = s => s.who ? 'burst' : s.n ? 'team' : s.fac;
function pick(id, go, top) {
  st.id = id; const s = sk(); if (st.fac !== tab(s) && !(st.fac === 'job' && s.job)) { st.fac = tab(s); tabs(); list(); } document.documentElement.style.setProperty('--fac', FAC[s.fac].hi);
  $('poster').src = `fx/th/${id}.webp`; $('poster').hidden = false; $('cv').setAttribute('aria-label', 'คัตซีนสกิล ' + s.name); $('big').textContent = 'เล่น'; $('big').hidden = false; $('prog').style.width = 0;
  for (const c of document.querySelectorAll('.card')) c.setAttribute('aria-current', String(c.dataset.id === id)); info(); ctl();
  if (top) $('stage').scrollIntoView({ block: 'nearest', behavior: S.calm ? 'auto' : 'smooth' }); if (go) play();
}
function info() {
  const s = sk(), x = FP.SKFX[s.id], v = votes[s.id] || {}, note = h('textarea', { rows: 2, placeholder: 'อยากให้แก้ตรงไหน', 'aria-label': 'อยากให้แก้ตรงไหน', oninput: e => { votes[s.id] = { v: 'fix', n: e.target.value }; save(); mark(); } }); note.value = v.n || ''; note.hidden = v.v !== 'fix';
  const set = k => () => { const o = votes[s.id] || {}; if (o.v === k) delete votes[s.id]; else votes[s.id] = { v: k, n: o.n || '' }; save(); info(); mark(); };
  $('info').replaceChildren(h('h2', {}, s.name), h('p', { class: 'meta' }, `${s.n || s.who ? 'ทุกคณะ' : FP.FACULTIES[s.fac].name} · ${s.line} · ${s.who ? 'แถบ Burst เต็ม' : s.n ? 'พลังทีม 100%' : 'Lv ' + s.lv}` + (s.mp ? ` · ใช้สมาธิ ${s.mp}` : '') + ` · ${KIND[s.t] || ''}`), x.chant ? h('p', { class: 'chant' }, `“${x.chant}”`) : '',
    h('dl', {}, h('dt', {}, 'คัตซีน'), h('dd', {}, x.idea), h('dt', {}, 'ผลในเกม'), h('dd', {}, s.desc || '')),
    h('div', { class: 'vote' }, h('button', { class: 'ok', 'aria-pressed': String(v.v === 'ok'), onclick: set('ok') }, 'ชอบ ใช้เลย'), h('button', { class: 'fix', 'aria-pressed': String(v.v === 'fix'), onclick: set('fix') }, 'ขอแก้')), note);
}
function ctl() {
  const b = (t, on, f) => h('button', { 'aria-pressed': on == null ? null : String(on), onclick: f }, t), s = sk(), me = st.me || FP.FXSHOW.me[s.fac];
  $('ctl').replaceChildren(
    h('div', {}, h('span', {}, 'คนร่าย'), ...Object.entries(NAME).map(([k, n]) => b(n, k === me, () => { st.me = k; ctl(); play(); }))),
    h('div', {}, h('span', {}, 'คัตซีน'), b('เต็ม', st.mode === 'full', () => { st.mode = 'full'; ctl(); play(); }), b('สั้น', st.mode === 'short', () => { st.mode = 'short'; ctl(); play(); })),
    h('div', {}, b('เสียง', Snd.on, () => { Snd.on = !Snd.on; ctl(); }), b('ช้า', st.slow, () => { st.slow = !st.slow; ctl(); }), b('ลดแสงวาบ', S.calm, () => { S.calm = !S.calm; ctl(); }), b(st.all ? 'หยุดเล่นต่อเนื่อง' : 'เล่นทุกท่าต่อเนื่อง', st.all, () => { st.all = !st.all; ctl(); if (st.all) play(); }),
      $('stage').requestFullscreen ? b('เต็มจอ', null, async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else await $('stage').requestFullscreen(); } catch (e) { /* เบราว์เซอร์ไม่อนุญาต */ } }) : null));
}
function tabs() { $('tabs').replaceChildren(...Object.entries(FP.FACULTIES).map(([k, f]) => h('button', { 'aria-pressed': String(k === st.fac), onclick: () => { stop(); pick(L.find(s => s.fac === k).id); } }, h('img', { src: `assets/fac_${k}.webp`, alt: '' }), f.name)), h('button', { 'aria-pressed': String(st.fac === 'job'), onclick: () => { stop(); st.fac = 'job'; tabs(); list(); pick('md21'); } }, 'รวมอัญเชิญ'), h('button', { 'aria-pressed': String(st.fac === 'team'), onclick: () => { stop(); pick('tag'); } }, 'ท่ารวมทีม'), h('button', { 'aria-pressed': String(st.fac === 'burst'), onclick: () => { stop(); pick('bt_hero'); } }, 'Burst')); }
function list() {
  const G = new Map(); for (const s of L) if (st.fac === 'job' ? s.job : tab(s) === st.fac) { const k = st.fac === 'job' ? FP.FACULTIES[s.fac].name : s.line; G.set(k, [...(G.get(k) || []), s]); }
  $('list').replaceChildren(...[...G].flatMap(([n, a]) => [h('h3', {}, n), h('div', { class: 'cards' }, ...a.map(s => h('button', { class: 'card', 'data-id': s.id, onclick: () => { st.all = false; pick(s.id, 1, 1); } }, h('img', { src: `fx/th/${s.id}.webp`, alt: '', loading: 'lazy', width: 480, height: 270 }), h('div', {}, h('b', {}, s.name), h('small', {}, s.n ? s.n + ' คน' : s.lv >= 5 ? 'ท่าไม้ตาย Lv ' + s.lv : 'Lv ' + s.lv), h('p', {}, FP.SKFX[s.id].idea)))))])); mark();
}
function mark() {
  for (const c of document.querySelectorAll('.card')) { c.querySelector('i')?.remove(); const v = votes[c.dataset.id]?.v; if (v) c.append(h('i', { class: v }, v === 'ok' ? 'ชอบ' : 'ขอแก้')); }
  const ok = L.filter(s => votes[s.id]?.v === 'ok'), fx = L.filter(s => votes[s.id]?.v === 'fix'), rest = L.length - ok.length - fx.length;
  $('count').textContent = `ชอบ ${ok.length} ท่า · ขอแก้ ${fx.length} ท่า · ยังไม่ได้เลือก ${rest} ท่า`;
  $('out').value = [ok.length === L.length ? 'ผ่านทุกท่า ใส่ในเกมได้เลย' : ok.length ? 'ผ่าน: ' + ok.map(s => s.name).join(', ') : null, fx.length ? 'ขอแก้:\n' + fx.map(s => `- ${s.name}: ${votes[s.id].n?.trim() || '(ยังไม่ได้เขียนว่าแก้อะไร)'}`).join('\n') : null, ok.length + fx.length === 0 ? 'ยังไม่ได้เลือกท่าไหน' : null].filter(Boolean).join('\n');
}
$('big').onclick = play; $('cv').onclick = () => { if ($('big').hidden) { stop(); $('big').textContent = 'เล่นอีกครั้ง'; $('big').hidden = false; ctl(); } };
$('copy').onclick = async () => { const b = $('copy'); try { await navigator.clipboard.writeText($('out').value); b.textContent = 'คัดลอกแล้ว'; } catch (e) { $('out').focus(); $('out').select(); b.textContent = 'เลือกข้อความให้แล้ว กดคัดลอกเอง'; } setTimeout(() => b.textContent = 'คัดลอกสรุป', 2500); };
document.addEventListener('visibilitychange', () => { if (document.hidden && $('big').hidden) { stop(); $('big').textContent = 'เล่นอีกครั้ง'; $('big').hidden = false; ctl(); } });
tabs(); list(); pick('pe0');
}
