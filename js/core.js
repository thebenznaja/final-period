/* ตัวช่วยพื้นฐาน */
globalThis.FP = globalThis.FP || {};
Object.assign(FP, {
  ri: (a, b) => a + Math.floor(Math.random() * (b - a + 1)),
  rf: (a, b) => a + Math.random() * (b - a),
  pick: a => a[Math.floor(Math.random() * a.length)],
  clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
  sleep: ms => new Promise(r => setTimeout(r, ms)),
  shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = FP.ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  weighted(list) { // [[ค่า, น้ำหนัก], ...]
    let r = Math.random() * list.reduce((s, x) => s + x[1], 0);
    for (const [v, w] of list) if ((r -= w) < 0) return v;
    return list[0][0];
  },
});
