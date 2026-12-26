"""แยกแผ่นภาพด่าน 2 จาก Astra (พื้นโปร่งใส) ลง art/src :  python3 art/import_act2.py โฟลเดอร์ภาพ
แผ่น = ชื่อไฟล์ → {รหัส: จุดกลางของชิ้น (สัดส่วนของแผ่น)}"""
import os, sys, numpy as np, cv2
from PIL import Image
D, O = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src')
two = lambda n: {'port_' + n: (.25, .5), 'foe_' + n: (.76, .5)}
SHEET = {
    '44.webp': {'map_pim': (.17, .25), 'map_kong': (.5, .25), 'map_than': (.82, .25), 'map_wa': (.17, .75), 'map_guest': (.5, .75), 'obj_booth': (.82, .75)},
    '47.webp': two('than'), '49.webp': two('pim'), '50.webp': two('emcee'), '55.webp': two('kong'), '56.webp': two('wa'),
    '51.webp': {'foe_claw': (.27, .25), 'foe_plush': (.76, .25), 'foe_mask': (.25, .75), 'foe_lantern': (.74, .75)},
    '52.webp': {'foe_karaoke': (.17, .5), 'foe_dancer': (.5, .5), 'foe_syrup': (.84, .5)},
}
FULL = {'48.webp': 'cg_15', '53.webp': 'bg_fest', '54.webp': 'cg_16', '57.webp': 'cg_17', '58.webp': 'cg_14', '59.webp': 'cg_13'}
for f, want in SHEET.items():
    im = np.array(Image.open(os.path.join(D, f)).convert('RGBA')); H, W = im.shape[:2]; a = im[..., 3]
    n, L, st, cen = cv2.connectedComponentsWithStats((a > 24).astype(np.uint8), connectivity=8); peak = np.zeros(n); np.maximum.at(peak, L.ravel(), a.ravel()); own = {k: [] for k in want}
    main = {k: min((i for i in range(1, n) if st[i, 4] > 50000), key=lambda i: np.hypot(cen[i][0] / W - p[0], cen[i][1] / H - p[1])) for k, p in want.items()}; assert len(set(main.values())) == len(want), f
    M = {k: cv2.distanceTransform((L != i).astype(np.uint8), cv2.DIST_L2, 5) for k, i in main.items()}
    for i in range(1, n):
        if i in main.values() or st[i, 4] < 40 or peak[i] < 200: continue  # คราบจางบนพื้นหลังไม่เอา
        x, y = min(W - 1, int(cen[i][0])), min(H - 1, int(cen[i][1])); k = min(M, key=lambda k: M[k][y, x])
        if M[k][y, x] < 130: own[k].append(i)
    for k, i in main.items():
        c = im.copy(); c[..., 3] = np.where(np.isin(L, [i] + own[k]), np.clip((a.astype(float) - 16) * 255 / 224, 0, 255), 0).astype(np.uint8); q = Image.fromarray(c); q = q.crop(q.getbbox())
        if k == 'map_guest': q.crop((0, 0, q.width, int(q.height * .56))).resize((q.width * 2, int(q.height * .56) * 2), Image.LANCZOS).save(os.path.join(O, 'port_guest.png'))
        q.save(os.path.join(O, k + '.png')); print(k, q.size, len(own[k]))
for f, k in FULL.items(): Image.open(os.path.join(D, f)).convert('RGB').save(os.path.join(O, k + '.png'))
