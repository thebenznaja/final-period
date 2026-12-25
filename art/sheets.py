"""แผ่นท่าเดินพื้นเขียว (art/sheets/<ชื่อ>.png: ข้าง · ก้าว · [ท่าที่ไม่ใช้] · หลัง) → art/src/map_<ชื่อ>_{s,s_1,s_2,back}.png; s_2 = ขาก้าว + ลำตัวท่ายืน ขนาด 1024×1536
ทุกท่าใช้อัตราส่วนเดียวกัน เท้าอยู่เส้นเดียวกัน และสูงเท่าภาพด้านหน้า"""
import os, sys, numpy as np, cv2
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__))
CUT = dict(hero=1085, rice=1010, mai=1060, khun=960) # เส้นใต้เข็มขัด
def key(im):
    a = np.array(im.convert('RGB')).astype(np.float32); bg = np.median(np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3)]), 0)
    g = a[..., 1] - np.maximum(a[..., 0], a[..., 2]); G = bg[1] - max(bg[0], bg[2]); al = 1 - np.clip((g / G - .06) / .74, 0, 1)
    far = cv2.dilate((al < .3).astype(np.uint8), np.ones((9, 9), np.uint8)) == 0; al[far] = 1 # สีเขียวอมฟ้าในตัวละคร (แว่นไม้เอก) ไม่ใช่พื้นหลัง
    ed = cv2.erode((al > .97).astype(np.uint8), np.ones((5, 5), np.uint8)) == 0 # ล้างขอบเขียว
    a[..., 1] = np.where(far, a[..., 1], np.minimum(a[..., 1], np.where(ed, (a[..., 0] + a[..., 2]) / 2, np.maximum(a[..., 0], a[..., 2]) + 2)))
    return np.dstack([a, al * 255]).clip(0, 255).astype(np.uint8)
def parts(im):
    m = (im[..., 3] > 90).astype(np.uint8); k, lab, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(m, np.ones((3, 3), np.uint8)), connectivity=8)
    big = sorted([i for i in range(1, k) if st[i][4] > m.size * .012], key=lambda i: st[i][0]); assert len(big) in (3, 4), f'เจอ {len(big)} ตัว'
    out = []
    for i in big:
        x, y, w, h = st[i][:4]; c = im[y:y + h, x:x + w].copy(); c[lab[y:y + h, x:x + w] != i] = 0; out.append(c)
    return out
def fix_khun(p, side):
    # ผมไถข้างเทา → น้ำตาลเข้มไล่เฉดแบบภาพหน้า, ผมดำสนิท → ดำอมม่วง, ด้านข้างหนาขึ้น
    a = p[..., :3].astype(np.float32); h, w = a.shape[:2]; lum = a.mean(2); sat = a.max(2) - a.min(2); yy, xx = np.mgrid[:h, :w]; head = yy < h * .42
    g = head & (sat < 42) & (lum > 62) & (lum < 205) & (xx > w * .3) & side; g = cv2.GaussianBlur(cv2.morphologyEx(g.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), .7)[..., None]
    t = np.clip((yy / h - .16) / .2, 0, 1)[..., None]; col = np.array([66, 45, 47]) * (1 - t) + np.array([118, 76, 58]) * t; a = a * (1 - g) + col * (.55 + .45 * lum[..., None] / 165) * g
    k = (head & (lum < 48))[..., None]; a = a + k * np.array([20, 11, 17]) * np.clip(lum[..., None] / 22, 0, 1)
    o = np.dstack([a.clip(0, 255).astype(np.uint8), p[..., 3]]); return cv2.resize(o, (round(w * 1.13), h), interpolation=cv2.INTER_CUBIC) if side else o
def light(o):
    # แสงตามคู่มือภาพ: ขอบซ้ายส้ม ขอบขวาม่วง เสื้อขาวอมม่วงเล็กน้อย
    a = np.array(o).astype(np.float32); m = a[..., 3] / 255; rgb = a[..., :3]; lum = rgb.mean(2, keepdims=True) / 255
    skin = (rgb[..., :1] - rgb[..., 2:] > 45) & (lum > .5); w = np.clip((lum - .7) / .12, 0, 1) * ~skin; rgb *= 1 - w * np.array([.075, .125, .075]) - skin * np.array([.03, .1, .17])
    sh = lambda d: np.roll(m, d, 1) * (1 if d else 1)
    for d, col, k in ((34, (255, 176, 92), .62), (-30, (176, 108, 255), .62)):
        e = cv2.GaussianBlur(np.clip(m - np.minimum(sh(d), np.roll(sh(d), 10, 0)), 0, 1), (0, 0), 7)[..., None] * k * np.clip((lum - .13) / .12, 0, 1)
        rgb = rgb * (1 - e) + np.maximum(rgb, np.array(col, np.float32) * (.45 + .55 * lum)) * e
    return Image.fromarray(np.dstack([rgb, a[..., 3]]).clip(0, 255).astype(np.uint8))
def place(c, s, name):
    i = Image.fromarray(c); i = i.resize((round(i.width * s), round(i.height * s)), Image.LANCZOS); o = Image.new('RGBA', (1024, 1536)); m = np.array(i)[..., 3]; top = m[:int(m.shape[0] * .45)]; xs = np.nonzero(top.max(0) > 90)[0]
    o.paste(i, (512 - (xs[0] + xs[-1]) // 2, FOOT - i.height)); light(o).save(os.path.join(H, 'src', name + '.png'))
for n in sys.argv[1:]:
    f = Image.open(os.path.join(H, 'src', f'map_{n}.png')).convert('RGBA'); b = f.getchannel('A').point(lambda v: 255 if v > 90 else 0).getbbox(); FOOT = b[3]
    P = parts(key(Image.open(os.path.join(H, 'sheets', n + '.png')))); P = [P[0], P[1], P[-1]]; s = (b[3] - b[1]) / P[0].shape[0]
    print(n, [p.shape[:2] for p in P], round(s, 2))
    if n == 'khun': P = [fix_khun(p, k < 2) for k, p in enumerate(P)]
    for p, v in zip(P, ('s', 's_1', 'back')): place(p, s if v != 'back' else (b[3] - b[1]) / p.shape[0], f'map_{n}_{v}')
    if n != 'hero': Image.open(os.path.join(H, 'src', f'map_{n}_s_1.png')).save(os.path.join(H, 'src', f'map_{n}_s_2.png')) # แขนแนบตัวอยู่แล้ว ใช้ท่าก้าวเดียวกัน
    if n == 'mai': # สายแว่นด้านหลังศีรษะ
        f = os.path.join(H, 'src', 'map_mai_back.png'); o = np.array(Image.open(f)); L = np.zeros((1536, 1024, 4), np.uint8); q = np.linspace(0, 1, 60); pts = np.stack([150 + 724 * q, 400 + 190 * 2 * q * (1 - q)], 1).astype(np.int32)
        for w, c in ((66, (33, 24, 32, 255)), (46, (58, 55, 66, 255)), (10, (92, 86, 104, 255))): cv2.polylines(L, [pts - (0, 12 if w == 10 else 0)], False, c, w, cv2.LINE_AA)
        L[..., 3] = np.minimum(L[..., 3], cv2.erode(o[..., 3], np.ones((9, 9), np.uint8))); o = Image.fromarray(o); o.alpha_composite(Image.fromarray(L)); o.save(f)
    if n != 'hero': continue
    a, c = (Image.open(os.path.join(H, 'src', f'map_{n}_{v}.png')) for v in ('s', 's_1')); y = CUT[n] # ก้าวอีกข้าง: ลำตัวกับแขนจากท่ายืน ขาจากท่าก้าว
    o = Image.new('RGBA', a.size); o.paste(c.crop((0, y, 1024, 1536)), (0, y)); up = np.array(a); r = up[..., :3].astype(int); sk = ((r[..., 0] > 165) & (r[..., 1] > 85) & (r[..., 2] < r[..., 0] - 35) & (up[..., 3] > 200)).astype(np.uint8); sk[int(y + 190):] = 0; sk[:y - 120] = 0
    k, lab, st, _ = cv2.connectedComponentsWithStats(sk); on = [i for i in range(1, k) if (lab[y] == i).any()]; hand = np.isin(lab, on).astype(np.uint8); hand = cv2.morphologyEx(hand, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8)); hand = cv2.dilate(hand, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (23, 23)))
    keep = np.zeros(up.shape[:2]); keep[:y + 2] = 1; keep = np.maximum(keep, cv2.GaussianBlur(hand.astype(np.float32), (0, 0), 1.5)); up[..., 3] = (up[..., 3] * keep).astype(np.uint8); o.alpha_composite(Image.fromarray(up)); o.save(os.path.join(H, 'src', f'map_{n}_s_2.png'))
