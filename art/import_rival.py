"""แยกแผ่นหน้าทีมห้องคิงจาก Astra (ซ้าย = ร่ายเวท ขวา = เจ็บ) ลง art/src :  python3 art/import_rival.py โฟลเดอร์ภาพ"""
import os, sys, numpy as np, cv2
from PIL import Image
D, O = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src')
for f, n in {'60': 'kong', '61': 'wa', '62': 'than', '63': 'pim'}.items():
    im = np.array(Image.open(os.path.join(D, f + '.webp')).convert('RGBA')); a = im[..., 3]
    c, L, st, cen = cv2.connectedComponentsWithStats((a > 24).astype(np.uint8), connectivity=8); peak = np.zeros(c); np.maximum.at(peak, L.ravel(), a.ravel())
    big = sorted(sorted(range(1, c), key=lambda i: -st[i, 4])[:2], key=lambda i: cen[i][0]); M = [cv2.distanceTransform((L != i).astype(np.uint8), cv2.DIST_L2, 5) for i in big]; own = [[i] for i in big]
    for i in range(1, c):
        x, y = int(cen[i][0]), int(cen[i][1]); k = int(M[1][y, x] < M[0][y, x])
        if i not in big and st[i, 4] > 12 and peak[i] > 150 and M[k][y, x] < 110: own[k].append(i)  # สะเก็ดไฟและโน้ตที่ลอยแยก
    for kind, ids in zip(('cast', 'hurt'), own):
        soft = cv2.dilate(np.isin(L, ids).astype(np.uint8), np.ones((9, 9), np.uint8)); q = im.copy(); q[..., 3] = np.where(soft > 0, a, 0); q = Image.fromarray(q)
        b = Image.fromarray((np.isin(L, ids) * 255).astype(np.uint8)).getbbox(); q = q.crop(b); q.save(os.path.join(O, f'{kind}_{n}.png')); print(kind, n, q.size, len(ids))
