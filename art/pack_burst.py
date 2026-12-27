"""ภาพร่าง Burst จาก Astra (art/burst) → assets/  และต่อท้าย js/poses.js   ต้องรันหลัง pack_pose.py
burst_ = ครึ่งตัวเต็มจอ   bcut_ = ฉากท่าปิด   bpose_ = แผ่นท่า 3×2 (ยืน ง้าง โจมตี / รวมพลัง ร่ายเวท โดนตี)"""
import os, json, numpy as np
from PIL import Image, ImageFilter
H = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(H, '..', 'assets'); N = ['idle', 'wind', 'strike', 'charge', 'cast', 'hit']
HEAD = dict(hero=55, rice=54, mai=72, khun=15, bua=78)  # ขอบบนของผมในท่ายืน: วัดความสูงตัวโดยไม่นับวงแสงหลังหัว
EYE = dict(hero=(.509, .261), rice=(.465, .258), mai=(.512, .228), khun=(.494, .241), bua=(.501, .282)); info = {}; size = 0
def save(im, n, q):
    global size; p = f'{A}/{n}.webp'; im.save(p, quality=q, method=5); size += os.path.getsize(p)
for who in HEAD:
    im = Image.open(f'{H}/burst/burst_{who}.webp').convert('RGBA'); im.thumbnail((896, 1344), Image.LANCZOS); save(im, 'burst_' + who, 86)
    save(Image.open(f'{H}/burst/bcut_{who}.webp').convert('RGB').resize((1440, 960), Image.LANCZOS), 'bcut_' + who, 84)
    im = np.array(Image.open(f'{H}/burst/bpose_{who}.webp').convert('RGBA')); a = im[..., 3].astype(float); a = np.clip((a - 14) / 241, 0, 1) ** .95; im[..., 3] = (a * 255).astype('uint8')
    info[who] = {}; row = 494 if who == 'khun' else 488; xs = np.arange(1536)[None, :]; ys = np.arange(1024)[:, None]; h0 = None
    for k, n in enumerate(N):
        r, c = divmod(k, 3); X = ([0, 505, 1035, 1536] if r else [0, 508, 995, 1536]); lo, hi = X[c], X[c + 1]; m = (xs >= lo) & (xs < hi) & ((ys >= row) if r else (ys < row))
        if who == 'khun' and not r and c: e = np.where(ys < 300, 908, 1040); m = ((xs < e) if c == 1 else (xs >= e)) & (ys < row) & (xs >= 508)  # วงแสงของท่าโจมตีล้ำเข้าช่องกลาง
        d = im.copy(); d[..., 3] = np.where(m, im[..., 3], 0); s = d[..., 3] > 40; Y = np.where(s.any(1))[0]; Xs = np.where(s.any(0))[0]; y0, y1, x0, x1 = Y[0], Y[-1] + 1, Xs[0], Xs[-1] + 1
        w, h = x1 - x0, y1 - y0; h0 = h0 or y1 - HEAD[who]; dark = (d[..., 3] > 230) & (d[..., :3].max(-1) < 90); f = np.where(dark[y1 - 40:y1].any(0))[0]; cx = (f[0] + f[-1]) / 2 - x0  # รองเท้าสีเข้มคือจุดยืน
        o = Image.fromarray(d[y0:y1, x0:x1]); o = o.resize((round(w * 1.8), round(h * 1.8)), Image.LANCZOS); al = o.getchannel('A'); o = o.convert('RGB').filter(ImageFilter.UnsharpMask(1.6, 70, 2)); o.putalpha(al)
        save(o, f'bpose_{who}_{n}', 86); info[who][n] = [round(float(w / h0), 3), round(float(h / h0), 3), round(float(cx / w), 3)]
p = os.path.join(H, '..', 'js', 'poses.js'); s = open(p).read().split('/* Burst')[0]
s += '/* Burst: สร้างโดย art/pack_burst.py */\nFP.BPOSE = ' + json.dumps(info) + ';\nFP.BEYE = ' + json.dumps(EYE) + ''';
/* [ไฟล์, สัดส่วน] ของท่า  b = อยู่ในร่าง Burst (ท่าที่ไม่มีในแผ่นใช้ท่าใกล้เคียง ส่วนหมดสติใช้ร่างปกติ) */
FP.poseSrc = (who, p, b) => { const q = { weak: 'idle', kneel: 'hit' }[p] || p, m = b && FP.BPOSE[who]?.[q]; return m ? [`assets/bpose_${who}_${q}.webp`, m] : [`assets/pose_${who}_${p}.webp`, FP.POSE[who][p]]; };
FP.burstArt = who => FP.BPOSE[who] ? [...Object.keys(FP.BPOSE[who]).map(p => `assets/bpose_${who}_${p}.webp`), `assets/burst_${who}.webp`] : [];
'''
open(p, 'w').write(s); print(info); print(size // 1024, 'KB')
