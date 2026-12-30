"""แผ่นภาพอ้างอิงสำหรับแนบให้ Astra ตอนเริ่มแชตใหม่ : python3 art/ref_sheets.py"""
from PIL import Image, ImageDraw, ImageFont
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
S = 'art/src/'
def sheet(name, rows, W=2000):
    out = []
    for h, items in rows:
        ims = []
        for lab, p in items:
            i = Image.open(p).convert('RGBA'); i = i.resize((round(i.width * h / i.height), h), Image.LANCZOS); ims.append((lab, i))
        k = min(1, (W - 20 * (len(ims) + 1)) / sum(i.width for _, i in ims)); H = round(h * k)
        r = Image.new('RGBA', (W, H + 60), (226, 222, 232, 255)); d = ImageDraw.Draw(r); x = 20
        gap = (W - sum(round(i.width * k) for _, i in ims)) // (len(ims) + 1); x = gap
        for lab, i in ims:
            i = i.resize((round(i.width * k), H), Image.LANCZOS); r.alpha_composite(i, (x, 46)); d.text((x + 4, 8), lab, font=F, fill=(40, 20, 60)); x += i.width + gap
        out.append(r)
    T = Image.new('RGB', (W, sum(r.height for r in out)), (226, 222, 232)); y = 0
    for r in out: T.paste(r.convert('RGB'), (0, y)); y += r.height
    T.save(f'docs/astra/ref/{name}.jpg', quality=90); print(name, T.size)
s = lambda *n: [(x, S + x + '.png') for x in n]
sheet('REF1_people', [(760, s('port_hero', 'port_rice', 'port_mai', 'port_khun')), (760, s('port_teacher', 'port_uncle') + [('burst_bua', 'art/burst/burst_bua.webp')])])
sheet('REF2_layout', [(900, [('pose_rice (3x3)', 'art/poses/rice.png'), ('bpose_bua', 'art/burst/bpose_bua.webp')]), (700, s('cast_rice', 'hurt_rice', 'map_rice', 'map_uncle'))])
sheet('REF3_style', [(700, s('foe_proctor', 'foe_insom', 'foe_emcee', 'foe_dict')), (640, s('bg_bridge', 'cg_26'))])
sheet('REF4_summons', [(900, s('sum_tesla', 'sum_vinci', 'sum_einstein', 'sum_einstein_full'))])
