"""แผ่นท่าต่อสู้ 3×3 → assets/pose_<ชื่อ>_<ท่า>.webp และ js/poses.js
art/poses/<ชื่อ>.png = ต้นฉบับ   <ชื่อ>_x2.webp = สีชุดเดียวกันที่ขยาย 2 เท่าให้คมขึ้น (realesr-animevideov3)
POSE[ชื่อ][ท่า] = [กว้าง, สูง, จุดยืนแนวนอน] เทียบกับความสูงของท่ายืน = 1"""
import os, json, glob, numpy as np, cv2
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(H, '..', 'assets'); N = ['idle', 'wind', 'strike', 'charge', 'cast', 'hit', 'weak', 'kneel', 'ko']; info = {}; size = 0
for f in glob.glob(A + '/pose_*.webp'): os.remove(f)
for who in ['hero', 'rice', 'mai', 'khun']:
    im = np.array(Image.open(f'{H}/poses/{who}.png').convert('RGBA')); a = np.clip((im[..., 3].astype(float) - 60) / 180, 0, 1)
    n, lab, st, cen = cv2.connectedComponentsWithStats((a > .05).astype('uint8'), connectivity=8); solid = np.bincount(lab.ravel(), (a > .9).ravel(), minlength=n)
    big = sorted([i for i in range(1, n) if solid[i] > 8000], key=lambda i: cen[i][1]); assert len(big) == 9, (who, len(big))
    big = [i for r in range(3) for i in sorted(big[r * 3:r * 3 + 3], key=lambda i: cen[i][0])]; rgb = np.array(Image.open(f'{H}/poses/{who}_x2.webp').convert('RGB')); h0 = st[big[0]][3]; info[who] = {}
    for name, i in zip(N, big):
        x, y, w, h = (int(v) for v in st[i][:4]); m = (a * (lab == i))[y:y + h, x:x + w]; al = np.clip(cv2.resize(m, (w * 2, h * 2), interpolation=cv2.INTER_CUBIC), 0, 1)
        al = np.clip((al - .18) / .72, 0, 1); im2 = Image.fromarray(np.dstack([rgb[y * 2:(y + h) * 2, x * 2:(x + w) * 2], (al * 255).astype('uint8')]))
        feet = np.where((m > .5)[int(h * .9):].any(0))[0]; c = w / 2 if name == 'ko' else (feet[0] + feet[-1]) / 2; k = .9; im2 = im2.resize((round(w * 2 * k), round(h * 2 * k)), Image.LANCZOS)
        p = f'{A}/pose_{who}_{name}.webp'; im2.save(p, quality=86, method=5); size += os.path.getsize(p); info[who][name] = [round(w / h0, 3), round(h / h0, 3), round(c / w, 3)]
# ใบบัว: ยังไม่มีแผ่น 9 ท่า ใช้ภาพเต็มตัวภาพเดียวไปก่อน (วาง art/poses/bua.png กับ bua_x2.webp แล้วเพิ่มชื่อในรายการด้านบนเมื่อมีแผ่นจริง)
if 'bua' not in info and os.path.exists(f'{H}/src/unit_bua.png'):
    b = Image.open(f'{H}/src/unit_bua.png'); b.thumbnail((700, 860), Image.LANCZOS); h0 = b.height; info['bua'] = {}
    for name in N:
        i = b.rotate({'ko': 90, 'hit': -7, 'weak': 5, 'strike': 6}.get(name, 0), expand=True, resample=Image.BICUBIC); i = i.crop(i.getchannel('A').getbbox()); p = f'{A}/pose_bua_{name}.webp'; i.save(p, quality=86, method=5); info['bua'][name] = [round(i.width / h0, 3), round(i.height / h0, 3), .5]
open(os.path.join(H, '..', 'js', 'poses.js'), 'w').write('/* สร้างโดย art/pack_pose.py: ขนาดและจุดยืนของแต่ละท่า เทียบกับความสูงท่ายืน */\nFP.POSE = ' + json.dumps(info) + ';\n')
print(size // 1024, 'KB')
