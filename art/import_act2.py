"""ตัดภาพชั่วคราวด่าน 2 (พื้นเขียว) ลง art/src :  python3 art/import_act2.py โฟลเดอร์ภาพ
ภาพจริงที่ได้มาภายหลังให้วางทับใน art/src ตามรหัสเดิม"""
import os, sys, numpy as np, cv2
from PIL import Image
D, O = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src')
def cut(f):
    a = np.asarray(Image.open(f).convert('RGB').resize([v * 2 for v in Image.open(f).size], Image.LANCZOS)).astype(np.float32)
    ex = a[..., 1] - np.maximum(a[..., 0], a[..., 2]); lab = cv2.cvtColor(a.astype(np.uint8), cv2.COLOR_RGB2HSV)
    green = (ex > 38) & (lab[..., 0] > 30) & (lab[..., 0] < 85)  # แสงส้มที่ฉาบพื้นทำให้เขียวออกเหลือง
    n, L, st, _ = cv2.connectedComponentsWithStats(green.astype(np.uint8), connectivity=4); edge = set(np.unique(np.concatenate([L[0], L[-1], L[:, 0], L[:, -1]]))) - {0}
    bg = np.isin(L, [i for i in range(1, n) if i in edge or st[i, 4] > 260])
    fg = cv2.erode((~bg).astype(np.uint8), np.ones((3, 3), np.uint8)); n, L, st, _ = cv2.connectedComponentsWithStats(fg)
    big = st[1:, 4].max(); fg = np.isin(L, [i for i in range(1, n) if st[i, 4] > big * .02]).astype(np.float32)
    al = cv2.GaussianBlur(fg, (0, 0), 1.1); al = np.clip((al - .25) / .6, 0, 1)
    a[..., 1] = np.minimum(a[..., 1], np.maximum(a[..., 0], a[..., 2]) + 6)  # ลบขอบเขียว
    return Image.fromarray(np.dstack([a, al * 255]).astype(np.uint8), 'RGBA')
def box(i, pad=8): b = i.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox(); return i.crop((max(0, b[0] - pad), max(0, b[1] - pad), min(i.width, b[2] + pad), min(i.height, b[3] + pad)))
for f in sorted(os.listdir(D)):
    if not (f.startswith('a2_') or f == 'obj_booth.png') or not f.endswith('.png'): continue
    n = f[3:-4]; i = box(cut(os.path.join(D, f)))
    if f == 'obj_booth.png': i.save(os.path.join(O, f)); continue
    if n != 'guest': i.save(os.path.join(O, f'foe_{n}.png'))
    if n in ('pim', 'kong', 'than', 'wa', 'guest', 'emcee'):
        h = int(i.height * .46); p = i.crop((0, 0, i.width, h)); p.save(os.path.join(O, f'port_{n}.png'))
        if n != 'emcee': i.save(os.path.join(O, f'map_{n}.png'))
    print(f, i.size)
b = os.path.join(D, 'bg_fest.png')
if os.path.exists(b): Image.open(b).convert('RGB').resize((1536, 1024), Image.LANCZOS).save(os.path.join(O, 'bg_fest.png'))
