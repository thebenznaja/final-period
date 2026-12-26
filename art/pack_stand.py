"""ตัวแทนของภาพที่ยังไม่ได้วาด ย้อมสีจากภาพเดิม เพื่อให้เล่นได้ครบ:  python3 art/pack_stand.py (รันหลัง pack.py)
พอมี art/src/<ชื่อ>.png แล้ว ตัวแทนจะไม่ถูกสร้างทับ"""
import os, json, numpy as np
from PIL import Image, ImageFilter
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); A = os.path.join(R, 'assets'); src = lambda n: os.path.exists(f'{R}/art/src/{n}.png')
def tint(n, col, k=.5, flip=0, dark=1):
    i = Image.open(f'{A}/{n}.webp').convert('RGBA'); a = np.asarray(i).astype(float); g = a[..., :3].mean(-1, keepdims=True) / 255
    a[..., :3] = (a[..., :3] * (1 - k) + g * np.array(col) * 1.35 * k) * dark; i = Image.fromarray(a.clip(0, 255).astype('uint8')); return i.transpose(Image.FLIP_LEFT_RIGHT) if flip else i
FOE = {'alarm': ('rollbook', (255, 90, 70)), 'rat': ('plush', (230, 235, 255)), 'eq': ('chalk', (120, 230, 150)), 'ball': ('lantern', (255, 150, 60)), 'shoe': ('claw', (225, 225, 240)), 'line': ('shade_khun', (120, 90, 200)), 'insom': ('proctor', (120, 230, 190)), 'coach': ('proctor', (255, 80, 80)),
  'chair': ('desk', (150, 130, 170)), 'moth': ('lantern', (190, 170, 220)), 'hand': ('rollbook', (240, 200, 110)), 'coat': ('shade_khun', (190, 200, 230)), 'count': ('proctor', (150, 160, 180)), 'period': ('proctor', (255, 190, 90)),
  'lib': ('emcee', (140, 120, 220)), 'worm': ('dict', (150, 220, 120)), 'late': ('syrup', (170, 170, 230)), 'yak': ('mask', (90, 200, 140)), 'wolf': ('plush', (150, 120, 180)), 'stamp': ('desk', (230, 90, 90)), 'torn': ('dict', (200, 150, 230))}
PIC = {'bg_bridge': ('bg_hall', (130, 90, 210)), 'bg_track': ('bg_hallbig', (150, 90, 170)), 'bg_roof': ('bg_hall', (250, 150, 120)), 'bg_book': ('bg_library', (240, 210, 150)), 'bg_cards': ('bg_library', (120, 100, 190)),
  **{f'cg_{n}': (b, c) for n, b, c in [(22, 'bg_room', (240, 200, 150)), (23, 'bg_library', (150, 120, 220)), (24, 'bg_hall', (130, 90, 210)), (25, 'bg_lab', (110, 180, 170)), (26, 'bg_hallbig', (220, 120, 90)), (27, 'bg_staff', (180, 130, 230)), (28, 'bg_staff', (240, 190, 130)), (29, 'bg_room', (255, 220, 140)), (30, 'bg_hallbig', (110, 110, 210)), (31, 'bg_hall', (255, 170, 110)), (32, 'bg_hall', (170, 175, 190)), (33, 'bg_room', (255, 200, 100)), (34, 'bg_room', (240, 130, 80)), (35, 'bg_room', (255, 235, 170)), (36, 'bg_room', (255, 215, 170)), (37, 'bg_hallbig', (255, 210, 160)), (38, 'bg_room', (235, 240, 220)), (39, 'bg_room', (255, 245, 220))]}, 'bg_b6': ('bg_hall', (230, 170, 100)), 'bg_last': ('bg_room', (255, 190, 90))}
made = []
for n, (b, c) in {**{'foe_' + k: ('foe_' + v[0], v[1]) for k, v in FOE.items()}, **PIC}.items():
    if src(n): continue
    tint(b, c, .62).save(f'{A}/{n}.webp', quality=84, method=5); made.append(n)
for n in list(made):
    if n.startswith('foe_'): i = Image.open(f'{A}/{n}.webp'); i.thumbnail((170, 170), Image.LANCZOS); i.save(f'{A}/m{n}.webp', quality=86); made.append('m' + n)
i = Image.open(f'{A}/pose_rice_charge.webp').convert('RGBA').transpose(Image.FLIP_LEFT_RIGHT); i.save(f'{A}/foe_ricefoe.webp', quality=88, method=5); made.append('foe_ricefoe')
Image.open(f'{A}/foe_proctor.webp').save(f'{A}/foe_exam6.webp', quality=86, method=5); made.append('foe_exam6')
# บุคคลที่ยังไม่มีภาพ: เงาแสงสีคณะ ยืมรูปทรงจากคนในคณะเดียวกัน ไม่ใช้หน้าคนอื่น
for n, (b, c) in {'buakaw': ('khanom', (255, 120, 80)), 'homer': ('phu', (255, 205, 120)), 'curie': ('darwin', (110, 240, 180)), 'pasteur': ('hippo', (255, 150, 170)), 'wright': ('vinci', (110, 220, 215)), 'mozart': ('beet', (200, 160, 255))}.items():
    if src('sum_' + n) or src(f'sum_{n}_full'): continue
    f = f'{A}/sum_{b}_full.webp'; f = f if os.path.exists(f) else f'{A}/sum_{b}.webp'; a = np.asarray(Image.open(f).convert('RGBA')).astype(float); g = a[..., :3].mean(-1) / 255; y = np.linspace(0, 1, a.shape[0])[:, None]
    e = Image.fromarray(a[..., 3].astype('uint8')); rim = np.clip(a[..., 3] - np.asarray(e.filter(ImageFilter.GaussianBlur(9))).astype(float), 0, 255) / 128; k = .22 + .3 * g + .3 * y; o = np.dstack([np.clip(k * v + rim * 235, 0, 255) for v in c] + [a[..., 3] * .92])
    Image.fromarray(o.astype('uint8')).save(f'{A}/sum_{n}.webp', quality=86, method=5); made.append('sum_' + n)
if not src('map_teacher'):  # ครูแพรฟุบที่โต๊ะหลังห้อง
    t = Image.open(f'{A}/port_teacher.webp').convert('RGBA'); t = t.crop(t.getbbox()); t = t.crop((0, 0, t.width, int(t.height * .62))); t.thumbnail((112, 128), Image.LANCZOS); d = Image.open(f'{A}/tile_desk.webp').convert('RGBA'); d = d.crop(d.getbbox()); d.thumbnail((170, 170), Image.LANCZOS)
    c = Image.new('RGBA', (180, 256)); c.alpha_composite(t, ((180 - t.width) // 2, 256 - d.height - t.height + 46)); c.alpha_composite(d, ((180 - d.width) // 2, 256 - d.height)); c.save(f'{A}/map_teacher.webp', quality=88); made.append('map_teacher')
p = f'{R}/js/artready.js'; s = open(p).read().split('\n/* ตัวแทน */')[0].rstrip(); open(p, 'w').write(s + '\n/* ตัวแทน */ Object.assign(FP.ART_READY, ' + json.dumps({n: n + '.webp' for n in made}) + ');\n'); print('ตัวแทน', len(made), ' '.join(made))
