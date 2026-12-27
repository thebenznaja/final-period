"""ย่อและแปลงภาพเป็น WebP ลง assets/ แล้วเขียน js/artready.js"""
import glob, os, json, sys
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(H, '..', 'assets'); ids = {}
src = {os.path.basename(f)[:-4]: f for d in ('out', 'src') for f in glob.glob(os.path.join(H, d, '*.png'))}
for f in glob.glob(os.path.join(A, '*.webp')):
    if not os.path.basename(f).startswith(('sum_', 'pose_', 'cast_', 'hurt_', 'fx_')): os.remove(f)
MAX = dict(port=(640, 960), unit=(640, 960), foe=(768, 768), cg=(1440, 960), bg=(1440, 960), ui=(1440, 960))
def save(im, name, q=86): im.save(os.path.join(A, name + '.webp'), quality=q, method=5); ids[name] = name + '.webp'
def trim(im, pad=6):
    b = im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox(); return im.crop((max(0, b[0] - pad), max(0, b[1] - pad), min(im.width, b[2] + pad), min(im.height, b[3] + pad)))
for id, f in sorted(src.items()):
    g = id.split('_')[0]; im = Image.open(f)
    if g == 'skbg': g = 'bg'
    if g in ('sum', 'cast', 'hurt', 'fx', 'unit') or id.endswith(('_day', '_part', '_back')): continue  # sum_ cast_ hurt_ fx_ อยู่ใน pack_sum.py  unit_ = ท่าสู้รุ่นแรก เลิกใช้แล้ว
    im = im.convert('RGB' if g in ('cg', 'bg') or id == 'ui_title' or id.startswith('tile_floor') or id in ('tile_wall', 'tile_board', 'tile_stage', 'tile_curtain', 'obj_keybox') else 'RGBA')
    if id == 'tile_window' and im.getchannel('A').getextrema()[0] == 0: # หน้าต่างโปร่งใส: วางบนผนังให้เต็มช่อง
        w = trim(im, 0); b = Image.open(src['tile_wall']).convert('RGB').resize((1024, 1024)); w = w.resize((1000, int(w.height * 1000 / w.width))); b.paste(w, (12, 70), w); im = b
    elif g in ('foe', 'unit') or id == 'map_hero_z' or (g in ('tile', 'obj', 'prop') and im.mode == 'RGBA'): im = trim(im)
    if g in ('tile', 'obj', 'fac'): n = 512 if id.startswith('tile_floor') or id == 'tile_stage' else 256; im.thumbnail((n, n), Image.LANCZOS)
    if g == 'prop': im.thumbnail((560, 480), Image.LANCZOS)
    if g == 'map': im.thumbnail((308, 308), Image.LANCZOS)
    if g in MAX: im.thumbnail(MAX[g], Image.LANCZOS)
    save(im, id, 82 if g in ('cg', 'bg') else 86)
    if g == 'foe': m = im.copy(); m.thumbnail((224, 224), Image.LANCZOS); save(m, 'm' + id)
open(os.path.join(H, '..', 'js', 'artready.js'), 'w').write('/* สร้างโดย art/pack.py: รหัสภาพ → ไฟล์ใน assets/ */\nFP.ART_READY = ' + json.dumps(ids, ensure_ascii=False, indent=0).replace('\n', ' ') + ';\n')
print(len(ids), 'files', sum(os.path.getsize(os.path.join(A, x)) for x in ids.values()) // 1024, 'KB')
