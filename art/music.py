"""เตรียมเพลง: python3 -I art/music.py โฟลเดอร์ต้นฉบับ → music/*.mp3 + js/musiclist.js
เพลงวนมีหัว-ท้ายเกินมาข้างละ .25 วินาที เพื่อให้จุดวนไม่สะดุดแม้เบราว์เซอร์เผื่อช่วงเงียบของ mp3 ไม่เท่ากัน"""
import subprocess, sys, os, json, numpy as np
from concurrent.futures import ThreadPoolExecutor
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); R = sys.argv[1]; SR = 44100; PAD = .25
L = dict(title='theme.ogg', school='calm5.ogg', evil='evil1.ogg', still='town2.ogg', friend='calm2.ogg', shop='town4.ogg', ending='calm6.ogg', floor3='ex5.ogg', floor2='ex4.ogg', mystery='evil5.ogg', floor1='ex3.ogg', safe='calm3.ogg', stage='evil2.ogg', battle='act1.ogg', boss='fight.ogg', final='hope.ogg', win='win2.mp3', lose='lose3.ogg')
def go(k):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(R, L[k]), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()
    a = np.abs(x).max(1); on = np.nonzero(a > .0015)[0]; x = x[max(0, on[0] - 200):on[-1] + 200]
    loop = k not in ('win', 'lose'); x *= 10 ** (-19 / 20) / np.sqrt((x ** 2).mean()); pk = np.abs(x).max(); x *= min(1, .94 / pk); dur = len(x) / SR; n = int(PAD * SR)
    if loop: x = np.concatenate([x[-n:], x, x[:n]])
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '88k', '-map_metadata', '-1', os.path.join(H, 'music', k + '.mp3')], input=x.astype(np.float32).tobytes(), check=True)
    return k, [round(n / SR, 7), round(n / SR + dur, 7)] if loop else 0
r = dict(ThreadPoolExecutor(2).map(go, L)); open(os.path.join(H, 'js', 'musiclist.js'), 'w').write('/* สร้างโดย art/music.py: เพลง → [จุดเริ่มวน, จุดจบวน] วินาที, 0 = เล่นครั้งเดียว */\nFP.TRACKS = ' + json.dumps(r) + ';\n')
print(r, sum(os.path.getsize(os.path.join(H, 'music', k + '.mp3')) for k in L) // 1024, 'KB')
