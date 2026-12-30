"""รับภาพชุดที่เหลือจาก Astra (ชื่อไฟล์ตาม docs/astra/NEW_CHAT.md):  python3 art/import_new.py โฟลเดอร์
คัดลงไปที่ art/src และตัดแผ่น pose_bua / cast+hurt ให้เอง"""
import sys, os, glob
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); n = 0
def put(im, name):
    global n; im.save(f'{H}/src/{name}.png', optimize=True); n += 1
for f in sorted(glob.glob(sys.argv[1] + '/**/*.*', recursive=True)):
    k, ext = os.path.splitext(os.path.basename(f))
    if ext not in ('.png', '.webp') or k.split('_')[0] not in ('foe', 'port', 'bg', 'cg', 'sum', 'fx', 'map', 'pose', 'cast', 'av5'): continue
    im = Image.open(f)
    if k == 'pose_bua': im.convert('RGBA').save(f'{H}/poses/bua.png', optimize=True); n += 1; continue
    if k.startswith('cast_bua'):
        im = im.convert('RGBA')
        for name, x0, x1 in (('cast_bua', 8, 718), ('hurt_bua', 804, 1514)):  # กรอบ 2:3 เดียวกับเพื่อนคนอื่น
            c = Image.new('RGBA', (710, 1065)); c.paste(im.crop((x0, 0, x1, 1024)), (0, 41)); put(c.resize((1024, 1536), Image.LANCZOS), name)
        continue
    im = im.convert('RGB' if k[:2] in ('bg', 'cg', 'av') else 'RGBA')
    if k == 'cg_18': im = im.crop((0, 0, 1194, 796)).resize((1536, 1024), Image.LANCZOS)  # ตอนนี้ยังไม่รู้จักใบบัว จึงตัดคนขวาสุดออก
    if k == 'cg_23': put(im.crop((0, 0, 1386, 924)).resize((1536, 1024), Image.LANCZOS), 'cg_23b')  # ฉากเดียวกันเมื่อยังช่วยใบบัวไม่ได้
    put(im, k)
print(n)
