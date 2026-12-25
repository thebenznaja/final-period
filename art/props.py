# ตัดของตกแต่งแผนที่ออกจากฉากหลังของ GPT:  python3 art/props.py  → art/src/prop_*.png  (แล้วรัน art/pack.py ต่อ)
import numpy as np, cv2, os
from PIL import Image
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src/'); K = 3  # ทำงานที่ขนาดขยาย 3 เท่าให้ขอบเรียบ
def crop(b, *r): i = Image.open(D + b + '.png').convert('RGB').crop(r); return np.array(i.resize((i.width * K, i.height * K), Image.LANCZOS))
def poly(im, *P, s=K / 2.6):  # พิกัดวัดจากภาพขยาย 2.6 เท่า
    m = np.zeros(im.shape[:2], np.uint8)
    for p in P: cv2.fillPoly(m, [np.round(np.array(p) * s).astype(np.int32)], 255)
    return m.astype(float) / 255
def box(im, x0, y0, x1, y1): return poly(im, [(x0, y0), (x1, y0), (x1, y1), (x0, y1)])
def ramp(v, a, b): return np.clip((v - a) / (b - a), 0, 1)
def big(m, n):  # ทิ้งเศษเล็ก
    c, l, st, _ = cv2.connectedComponentsWithStats((m > .4).astype(np.uint8)); keep = np.isin(l, [i for i in range(1, c) if st[i][4] > n]).astype(np.uint8); return m * cv2.dilate(keep, np.ones((5, 5)))
def save(n, im, m, erode=1):
    if erode: m = cv2.erode(m, np.ones((3, 3)), iterations=erode)
    m = cv2.GaussianBlur(m, (0, 0), 1.1); a = (m * 255).clip(0, 255).astype(np.uint8); o = Image.fromarray(np.dstack([im, a]), 'RGBA'); o = o.crop(o.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()); o = o.resize((o.width * 2 // 3, o.height * 2 // 3), Image.LANCZOS); o.save(D + 'prop_' + n + '.png'); print(n, o.size)
def ch(im): f = cv2.GaussianBlur(im, (0, 0), 1).astype(float); return f[..., 0], f[..., 1], f[..., 2]

im = crop('bg_nurse', 1435, 205, 1536, 425); r, g, b = ch(im)
save('plant', im, np.maximum(big(ramp(g - b, -5, 5) * ramp(-(r + g + b), -430, -370), 900) * box(im, 24, 45, 262, 415), poly(im, [(112, 404), (222, 404), (222, 428), (217, 430), (209, 530), (124, 532), (117, 430), (112, 428)])), 0)
im = crop('bg_nurse', 535, 240, 715, 400); r, g, b = ch(im); lum = (r + g + b) / 3
m = poly(im, [(184, 78), (196, 66), (426, 66), (443, 80), (443, 270), (434, 280), (437, 285), (437, 352), (428, 352), (426, 300), (366, 342), (347, 316), (344, 394), (328, 394), (328, 310), (44, 310), (45, 392), (30, 392), (30, 300), (22, 342), (10, 318), (30, 226), (44, 214), (184, 180)])
hole = poly(im, [(197, 80), (426, 80), (430, 184), (398, 178), (392, 158), (330, 140), (250, 140), (218, 172), (196, 178)]); m = m * (1 - hole) + hole * ramp(lum, 150, 172) * m
save('bed', im, m)
im = crop('bg_coop', 350, 250, 580, 440); save('case', im, poly(im, [(35, 37), (530, 36), (564, 48), (562, 258), (581, 262), (581, 280), (572, 284), (572, 440), (532, 460), (36, 460), (34, 288), (23, 284), (23, 264), (35, 258)]))
im = crop('bg_coop', 35, 270, 365, 445); save('snack', im, poly(im, [(0, 52), (54, 44), (470, 55), (828, 66), (850, 72), (850, 400), (828, 410), (470, 420), (450, 420), (75, 448), (50, 446), (0, 408)]))
im = crop('bg_coop', 620, 265, 935, 445); save('counter', im, poly(im, [(28, 155), (76, 153), (84, 142), (75, 128), (75, 58), (84, 38), (92, 20), (116, 6), (130, 6), (156, 20), (160, 38), (168, 58), (168, 128), (160, 142), (166, 153), (386, 153), (386, 107), (415, 104), (415, 48), (545, 48), (545, 104), (559, 107), (559, 153), (809, 153), (809, 176), (799, 180), (799, 428), (42, 428), (40, 180), (28, 176)]))
im = crop('bg_coop', 920, 215, 1245, 440); save('rack', im, poly(im, [(18, 50), (50, 34), (478, 32), (815, 38), (828, 46), (824, 555), (800, 562), (478, 562), (62, 566), (40, 560), (22, 540)]))

# โต๊ะเปล่าจาก tile_table: ลบของบนโต๊ะด้วยสีไม้ข้างเคียง
T0 = Image.open(D + 'tile_table.png').convert('RGBA'); T0 = T0.crop(T0.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()); t = np.array(T0); H, W = t.shape[:2]; u = lambda x, y: (int(x / 1024 * W), int(y / 800 * H)); rgb = t[..., :3].copy(); a = t[..., 3].copy()
trap = np.zeros((H, W), np.uint8); cv2.fillPoly(trap, [np.array([u(97, 190), u(925, 190), u(1000, 330), u(20, 330)])], 255)
y0, y1 = u(0, 188)[1], u(0, 332)[1]; src = [u(385, 0)[0], u(475, 0)[0]]  # ช่องไม้ว่างระหว่างขวดกับกล้อง
col = np.median(rgb[y0:y1, src[0]:src[1]], axis=1); col = cv2.GaussianBlur(col.astype(np.float32), (1, 31), 0)[:, None, :]; xs = np.linspace(0, 1, W)[None, :, None]
lit = 1 + .24 * np.exp(-((xs - .12) / .16) ** 2) - .1 * ramp(xs, .55, 1); rng = np.random.default_rng(4); grain = cv2.GaussianBlur(rng.normal(0, 1, (y1 - y0, W)).astype(np.float32), (0, 0), sigmaX=W / 26, sigmaY=1.2); grain = grain / grain.std() * 4
top = np.clip(col * lit + grain[..., None], 0, 255); mm = cv2.GaussianBlur(trap[y0:y1].astype(np.float32) / 255, (0, 0), 1.5)[..., None]; rgb[y0:y1] = (rgb[y0:y1] * (1 - mm) + top * mm).astype(np.uint8)
edge = u(0, 176)[1]; a[:edge] = 0; xl, xr = u(100, 0)[0], u(928, 0)[0]; hh = max(3, u(0, 9)[1]); rgb[edge:edge + hh, xl:xr] = [58, 30, 40]; rgb[edge + hh:edge + 2 * hh, xl:xr] = np.clip(col[0] * 1.12, 0, 255); a[edge:edge + 2 * hh, xl:xr] = 255
clean = Image.fromarray(np.dstack([rgb, a]), 'RGBA')
bk = np.array(T0.crop((*u(640, 140), *u(792, 288)))); q = lambda x, y: ((x - 640) / 152 * bk.shape[1], (y - 140) / 148 * bk.shape[0]); mk = np.zeros(bk.shape[:2], np.uint8); cv2.fillPoly(mk, [np.array([q(652, 148), q(752, 150), q(786, 212), q(784, 278), q(676, 282), q(647, 208)]).astype(np.int32)], 255); bk[..., 3] = cv2.GaussianBlur(mk, (0, 0), 1); books = Image.fromarray(bk, 'RGBA')
def hue(i, d):
    r, g, b, A = i.split(); h, s, v = Image.merge('RGB', (r, g, b)).convert('HSV').split(); o = Image.merge('HSV', (h.point(lambda x: (x + d) % 256), s, v)).convert('RGB'); o.putalpha(A); return o
def put(i, o, x, y, s=1): o = o.resize((int(o.width * s), int(o.height * s)), Image.LANCZOS); i.alpha_composite(o, u(x, y))
def paper(i, x, y, k=0):
    from PIL import ImageDraw, ImageFilter
    L = Image.new('RGBA', i.size); d = ImageDraw.Draw(L); P = [u(x + 18, y), u(x + 118, y), u(x + 128, y + 68), u(x, y + 68)]; d.polygon([(p[0] + 5, p[1] + 6) for p in P], fill=(50, 20, 40, 110)); d.polygon(P, fill=(238, 214, 198, 255), outline=(78, 44, 56, 255), width=3)
    for j in range(4): d.line([u(x + 24 - j * 3, y + 14 + j * 13), u(x + 100 - (j % 2) * 26, y + 14 + j * 13)], fill=(150, 112, 124, 255), width=3)
    i.alpha_composite(L)
A = clean.copy(); put(A, hue(books, 100), 150, 120, 1.05); put(A, books, 560, 135); paper(A, 350, 225); paper(A, 760, 230); A.save(D + 'prop_read.png')
B = clean.copy(); put(B, hue(books, 215), 700, 130, 1.05); put(B, hue(books, 40), 172, 116, .95); paper(B, 330, 215); paper(B, 420, 240); paper(B, 540, 222); B.save(D + 'prop_staff.png'); print('desk', A.size)
