"""เงาของตัวละครสำหรับสอบเลื่อนขั้น ทำจากท่ายืนจริง:  python3 art/pack_shade.py"""
import os, numpy as np
from PIL import Image, ImageFilter
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
for n in ['hero', 'rice', 'mai', 'khun', 'bua']:
    i = Image.open(f'{A}/pose_{n}_charge.webp').convert('RGBA').transpose(Image.FLIP_LEFT_RIGHT); a = np.asarray(i).astype(float); g = a[..., :3].mean(-1) / 255
    c = np.stack([28 + g * 120, 10 + g * 62, 62 + g * 178], -1); o = Image.fromarray(np.dstack([c, a[..., 3]]).clip(0, 255).astype('uint8'))
    p = 26; W, H = o.width + p * 2, o.height + p * 2; m = Image.new('L', (W, H)); m.paste(o.getchannel('A'), (p, p)); m = m.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(9)).point(lambda v: int(v * .8))
    out = Image.new('RGBA', (W, H), (178, 92, 255, 0)); out.putalpha(m); out.alpha_composite(o, (p, p)); out.save(f'{A}/foe_shade_{n}.webp', quality=86, method=5)
