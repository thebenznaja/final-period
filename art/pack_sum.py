"""ภาพบุคคลอัญเชิญ art/sum/*.png → assets/sum_*.webp (ครึ่งตัว ปลายล่างจางหาย · sum_*_full = เต็มตัวตอนโจมตี ไม่จาง)  วาง art/src/sum_*.png เพื่อใช้ภาพอื่นแทน"""
import glob, os, numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); src = {os.path.basename(f): f for d in ('sum', 'src') for f in sorted(glob.glob(os.path.join(H, d, 'sum_*.png')))}
for n, f in src.items():
    im = Image.open(f).convert('RGBA'); im = im.crop(im.getchannel('A').getbbox()); im.thumbnail((1000, 960), Image.LANCZOS); a = np.array(im).astype(float); h = a.shape[0]
    if not n.endswith('_full.png'): a[..., 3] *= np.clip((h - np.arange(h)) / (h * .16), 0, 1)[:, None]
    Image.fromarray(a.astype('uint8')).save(os.path.join(H, '../assets', n[:-4] + '.webp'), quality=86, method=5)
print(len(src))
# หน้าตอนร่ายเวท cast_*.png คงกรอบ 2:3 ไว้ให้ตำแหน่งตาตรงกับ EYE ใน fx/cast.js
for f in sorted(glob.glob(os.path.join(H, 'src', 'cast_*.png'))):
    im = Image.open(f); im.thumbnail((896, 1344), Image.LANCZOS); im.save(os.path.join(H, '../assets', os.path.basename(f)[:-4] + '.webp'), quality=86, method=5)
# หน้าตอนเจ็บ hurt_*.png ใช้ในภาพตัดเข้าฉากสู้
for f in sorted(glob.glob(os.path.join(H, 'src', 'hurt_*.png'))):
    im = Image.open(f); im.thumbnail((640, 960), Image.LANCZOS); im.save(os.path.join(H, '../assets', os.path.basename(f)[:-4] + '.webp'), quality=86, method=5)
# ของชิ้นใหญ่ในสกิล fx_*.png (fx_*_face = ภาพซูมหน้า)
for f in sorted(glob.glob(os.path.join(H, 'src', 'fx_*.png'))):
    im = Image.open(f); im.thumbnail((900, 900), Image.LANCZOS); im.save(os.path.join(H, '../assets', os.path.basename(f)[:-4] + '.webp'), quality=86, method=5)
