"""ภาพชั่วคราวของด่าน 3 ดาดฟ้า และบุคคลอัญเชิญชุดที่สาม (พื้นเขียว) → art/src :  python3 art/import_act3.py โฟลเดอร์ภาพ
ภาพจริงจาก Astra วางทับชื่อเดียวกันใน art/src ได้เลย แล้วรัน pack.py pack_sum.py pack_pose.py"""
import os, sys, numpy as np, cv2
from PIL import Image
D, O = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src')
def key(p):
    im = np.array(Image.open(p).convert('RGB')).astype(float); r, g, b = im[..., 0], im[..., 1], im[..., 2]; m = np.maximum(r, b)
    a = 1 - np.clip(((g - m) / np.maximum(g, 1) - .22) / .3, 0, 1)
    sat = (g > 90) | (g - m > 25); a = np.where(sat, a, np.where(g - m > 12, .0, 1))
    n, L, st, _ = cv2.connectedComponentsWithStats((a > .5).astype('uint8')); big = st[1:, 4].max(); H, W = L.shape
    keep = np.isin(L, [i for i in range(1, n) if st[i, 4] == big or (st[i, 4] > max(20, big * .0002) and st[i, 0] > 0 and st[i, 1] > 0 and st[i, 0] + st[i, 2] < W and st[i, 1] + st[i, 3] < H)])  # คราบไล่สีติดขอบภาพไม่ใช่ตัวละคร
    a = a * cv2.dilate(keep.astype('uint8'), np.ones((3, 3))); a = cv2.GaussianBlur(a, (0, 0), .6); g2 = np.where(a < .98, np.minimum(g, m + 6), g)
    o = Image.fromarray(np.dstack([r, g2, b, a * 255]).astype('uint8')); o = o.crop(o.getchannel('A').point(lambda v: 255 * (v > 30)).getbbox()); return o.resize((o.width * 2, o.height * 2), Image.LANCZOS)
def put(im, n): im.save(os.path.join(O, n + '.png')); print(n, im.size)
F = lambda n: os.path.join(D, n + '.png'); has = lambda n: os.path.exists(F(n))
flip = lambda i: i.transpose(Image.FLIP_LEFT_RIGHT)
if has('a3_bua'):
    i = key(F('a3_bua')); put(i, 'unit_bua'); put(flip(i), 'foe_bua'); w, h = i.size
    put(i.crop((0, 0, w, int(h * .47))), 'port_bua')
    c = i.crop((0, 0, w, int(h * .42))); f = Image.new('RGBA', (800, 1200)); c = c.resize((800, int(c.height * 800 / c.width)), Image.LANCZOS); f.alpha_composite(c, (0, 60)); put(f, 'cast_bua')
    if not has('a3_buahurt'): put(f, 'hurt_bua')
    if not has('a3_mapbua'): put(i.resize((w // 2, h // 2)), 'map_bua')
for n, t in {'a3_lib': 'foe_lib', 'a3_worm': 'foe_worm', 'a3_late': 'foe_late', 'a3_yak': 'foe_yak', 'a3_wolf': 'foe_wolf', 'a3_stamp': 'foe_stamp', 'a3_torn': 'foe_torn', 'a3_prae': 'port_prae', 'a3_buahurt': 'hurt_bua', 'a3_mapbua': 'map_bua'}.items():
    if has(n): put(key(F(n)), t)
for n in ['bg_book', 'bg_cards', 'cg_18', 'cg_19', 'cg_20', 'cg_21', 'cg_22', 'cg_23', 'bg_roof']:
    if has(n): put(Image.open(F(n)).convert('RGB').resize((1536, 1024), Image.LANCZOS), n)

for n, t in {'s_buakaw': 'buakaw', 's_homer': 'homer', 's_curie': 'curie', 's_pasteur': 'pasteur', 's_wright': 'wright', 's_mozart': 'mozart'}.items():
    if has(n):
        i = key(F(n)); put(i, f'sum_{t}_full'); put(i.crop((0, 0, i.width, int(i.height * .52))), f'sum_{t}')
