"""ภาพชั่วคราวของด่าน 4 (พื้นเขียว) → art/src :  python3 art/import_act4.py โฟลเดอร์ภาพ
ภาพจริงจาก Astra วางทับชื่อเดียวกันใน art/src ได้เลย แล้วรัน pack.py และ pack_stand.py"""
import sys
from import_act3 import key, put, has, F, Image
for n, t in {'a4_alarm': 'alarm', 'a4_rat': 'rat', 'a4_eq': 'eq', 'a4_ball': 'ball', 'a4_shoe': 'shoe', 'a4_line': 'line', 'a4_insom': 'insom', 'a4_coach': 'coach'}.items():
    if has(n): put(key(F(n)), 'foe_' + t)
for n in ['bg_bridge', 'bg_track'] + [f'cg_{i}' for i in range(24, 32)]:
    if has(n): put(Image.open(F(n)).convert('RGB').resize((1536, 1024), Image.LANCZOS), n)
