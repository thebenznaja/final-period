"""ภาพจริงด่าน 4 จาก Astra → art/src :  python3 art/import_act4.py รหัส=ไฟล์ ...
foe_ = ใช้ความโปร่งใสของไฟล์เอง ลบเฉพาะคราบจาง   bg_ cg_ skbg_ = เต็มเฟรม 1536×1024   เสร็จแล้วรัน art/pack_all.sh"""
import sys, os, numpy as np, cv2
from PIL import Image
O = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src')
for arg in sys.argv[1:]:
    n, f = arg.split('=', 1); i = Image.open(f)
    if not n.startswith('foe_'): i.convert('RGB').save(f'{O}/{n}.png', optimize=True); continue
    im = np.array(i.convert('RGBA')); a = np.clip((im[..., 3].astype(float) - 40) / 190, 0, 1)
    m, lab, _, _ = cv2.connectedComponentsWithStats((a > .05).astype('uint8'), connectivity=8)
    solid = np.bincount(lab.ravel(), (a > .9).ravel(), minlength=m); keep = solid >= 25; keep[0] = False
    im[..., 3] = (a * 255 * keep[lab]).astype('uint8'); Image.fromarray(im).save(f'{O}/{n}.png', optimize=True); print(n, 'เก็บ', keep.sum(), 'ลบ', m - 1 - keep.sum())
