"""ประกอบคัตซีนชั่วคราวด่าน 2 จากภาพใน art/src :  python3 art/cg_act2.py  (ข้ามภาพที่ลงท้ายจริงได้ด้วยการระบุรหัส)"""
import os, sys, random, numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageOps, ImageChops
R = os.path.dirname(os.path.abspath(__file__)); O = R + '/src/'; W, H = 1536, 1024
def I(n): i = Image.open(O + n + '.png').convert('RGBA'); return i.crop(i.getchannel('A').point(lambda v: 255 * (v > 24)).getbbox())
def pose(k): i = Image.open(f'{R}/../assets/pose_{k}_idle.webp').convert('RGBA'); return i
def put(C, i, x, foot, h, flip=0, dark=0, tint=None):
    i = i.resize((round(i.width * h / i.height), round(h)), Image.LANCZOS); i = ImageOps.mirror(i) if flip else i
    if dark or tint: a = i.getchannel('A'); i = Image.blend(i.convert('RGB'), Image.new('RGB', i.size, tint or (38, 20, 60)), dark or .25).convert('RGBA'); i.putalpha(a)
    sh = Image.new('RGBA', C.size); ImageDraw.Draw(sh).ellipse((x - i.width * .42, foot - h * .02, x + i.width * .42, foot + h * .022), fill=(20, 8, 40, 130)); C.alpha_composite(sh.filter(ImageFilter.GaussianBlur(5)))
    C.alpha_composite(Image.new('RGBA', C.size)); L = Image.new('RGBA', C.size); L.paste(i, (round(x - i.width / 2), round(foot - h)), i); C.alpha_composite(L)
def glow(C, x, y, r, col, a=1.):
    yy, xx = np.mgrid[0:H, 0:W]; g = np.clip(1 - np.hypot(xx - x, yy - y) / r, 0, 1) ** 2 * a; b = np.asarray(C.convert('RGB')).astype(float); b = 255 - (255 - b) * (1 - g[..., None] * np.array(col) / 255); return Image.fromarray(b.astype('uint8')).convert('RGBA')
def zoom(i, x0, y0, x1, y1): return i.crop((x0, y0, x1, y1)).resize((W, H), Image.LANCZOS)
fest = lambda: Image.open(O + 'bg_fest.png').convert('RGBA')
def cg_13():
    C = fest(); G = I('map_guest')
    for x, f, h, fl in [(545, 775, 150, 0), (1000, 775, 150, 1), (405, 812, 205, 0), (1135, 815, 210, 1), (205, 890, 300, 0), (1335, 895, 310, 1)]: put(C, G, x, f, h, fl, .12)
    C = glow(C, 768, 520, 620, (255, 170, 90), .35)
    for k, x, h in [('rice', 560, 520), ('hero', 770, 540), ('mai', 985, 500)]: put(C, I(f'map_{k}_back'), x, 985, h, 0, .22)
    return C
def cg_14():
    t = np.linspace(0, 1, H)[:, None, None]; C = Image.fromarray((np.array([30, 18, 66]) * (1 - t) + np.array([150, 78, 140]) * t).repeat(W, 1).astype('uint8')).convert('RGBA'); d = ImageDraw.Draw(C); random.seed(4)
    for _ in range(170): x, y, r = random.random() * W, random.random() * 620, random.random() * 1.8 + .5; d.ellipse((x - r, y - r, x + r, y + r), fill=(255, 244, 214, 255))
    C = glow(C, 768, 340, 760, (255, 200, 150), .55); d = ImageDraw.Draw(C); d.ellipse((448, 20, 1088, 660), fill=(255, 238, 200, 255))
    for x, y, r in [(610, 200, 52), (930, 420, 70), (720, 520, 38), (900, 150, 30)]: d.ellipse((x - r, y - r, x + r, y + r), fill=(246, 222, 178, 255))
    b = I('obj_booth'); aw = b.crop((0, 0, b.width, int(b.height * .255))); aw = aw.resize((1700, 420), Image.LANCZOS)
    for k, x, h, f in [('kong', 330, 520, 0), ('than', 640, 545, 0), ('pim', 905, 590, 1), ('wa', 1190, 510, 1)]: put(C, I('foe_' + k), x, 735, h, f, .1)
    L = Image.new('RGBA', C.size); L.paste(aw, (-82, 690), aw); C.alpha_composite(L); d = ImageDraw.Draw(C)
    return C
def cg_15():
    B = zoom(Image.open(O + 'bg_hallbig.png').convert('RGBA').resize((W, H)), 100, 60, 1436, 950); G = I('map_guest'); C = B; random.seed(9)
    hair = [(70, 40, 30), (30, 24, 50), (90, 60, 40), (40, 40, 40)]
    for r, (f, h, n) in enumerate([(640, 430, 6), (760, 450, 5), (900, 470, 5)]):
        for i in range(n):
            x = 250 + i * (1000 / (n - 1)) + (r % 2) * 60 + (random.random() - .5) * 24
            if r == 0 and i == n - 1: put(C, I('map_hero'), x + 30, f - 6, h); continue
            if r and i == n - 1: continue  # เว้นที่ให้เห็นหน้าตัวเอก
            put(C, G, x, f, h * (.93 + random.random() * .14), (i + r) % 2, .06 + random.random() * .22, random.choice(hair))
    g = np.asarray(C.convert('L')).astype(float) / 255; g = .12 + g * .82; rng = np.random.default_rng(3); g = np.clip(g + rng.normal(0, .035, g.shape), 0, 1)
    s = np.stack([g * 244 + 8, g * 214 + 4, g * 160], -1); yy, xx = np.mgrid[0:H, 0:W]; s *= (1 - .45 * np.clip(np.hypot((xx - 768) / 900, (yy - 512) / 640) - .55, 0, 1))[..., None]; P = Image.fromarray(np.clip(s, 0, 255).astype('uint8')).resize((1240, 760), Image.LANCZOS)
    fr = Image.new('RGBA', (1320, 850), (236, 222, 190, 255)); fr.paste(P, (40, 40)); d = ImageDraw.Draw(fr)
    for x in (300, 860): d.line([(x, 0), (x + 24, 850)], fill=(180, 150, 110, 90), width=3)
    C = Image.fromarray((np.ones((H, W, 1)) * np.array([44, 26, 46])).astype('uint8')).convert('RGBA'); fr = fr.rotate(-2, expand=True, resample=Image.BICUBIC)
    sh = Image.new('RGBA', C.size); sh.paste((0, 0, 0, 160), (105, 45), fr.getchannel('A')); C.alpha_composite(sh.filter(ImageFilter.GaussianBlur(18))); C.alpha_composite(fr, (85, 20)); return C
def cg_16():
    C = zoom(fest(), 500, 330, 1050, 697); C = Image.blend(C, Image.new('RGBA', C.size, (30, 10, 40, 255)), .5)
    L = Image.new('RGBA', C.size); ImageDraw.Draw(L).polygon([(700, 0), (860, 0), (1220, 900), (340, 900)], fill=(255, 226, 170, 120)); C.alpha_composite(L.filter(ImageFilter.GaussianBlur(26)))
    e = I('foe_emcee'); put(C, e, 770, 1130, 1080, 1); C = glow(C, 742, 170, 330, (255, 214, 130), .55); d = ImageDraw.Draw(C)
    return C
def cg_17():
    C = fest(); G = I('map_guest'); b = np.asarray(C.convert('RGB')).astype(float); yy = np.linspace(0, 1, H)[:, None]; lum = b.max(-1, keepdims=True)
    b = b * .5 + np.array([20, 22, 48]); sky = np.clip(1 - yy / .62, 0, 1)[..., None]; b += (1 - sky) * np.array([58, 34, 30]) * np.clip(1 - np.abs(yy - .5) / .4, 0, 1)[..., None]; C = Image.fromarray(np.clip(b, 0, 255).astype('uint8')).convert('RGBA')
    C = glow(C, 768, 470, 900, (255, 170, 130), .42)
    for x, f, h, fl in [(560, 790, 165, 0), (690, 775, 145, 0), (860, 775, 145, 1), (985, 792, 168, 1)]: put(C, G, x, f, h, fl, .35, (70, 40, 80))
    for k, x, h, fl in [('kong', 200, 470, 0), ('than', 400, 480, 0), ('wa', 1150, 455, 1), ('pim', 1350, 480, 1)]: put(C, I('foe_' + k), x, 850, h, fl, .16)
    return C
for n in sys.argv[1:] or ['cg_13', 'cg_14', 'cg_15', 'cg_16', 'cg_17']: globals()[n]().convert('RGB').save(O + n + '.png')
