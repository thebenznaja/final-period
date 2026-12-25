# ใช้ความโปร่งใสของไฟล์เอง ลบเฉพาะคราบจาง (กลุ่มพิกเซลที่ไม่มีจุดทึบจริง) : own.py in out
import sys, numpy as np, cv2
from PIL import Image
im=np.array(Image.open(sys.argv[1]).convert('RGBA')); a=np.clip((im[...,3].astype(float)-40)/190,0,1)
n,lab,st,_=cv2.connectedComponentsWithStats((a>.05).astype('uint8'),connectivity=8)
solid=np.bincount(lab.ravel(),(a>.9).ravel(),minlength=n); keep=(solid>=25); keep[0]=False
print('เก็บ',keep.sum(),'ลบ',n-1-keep.sum()); im[...,3]=(a*255*keep[lab]).astype('uint8'); o=Image.fromarray(im); o.save(sys.argv[2])
S=Image.new('RGB',(1600,800))
for i,c in enumerate(['#211B35','#8fd0ff']):
    b=Image.new('RGBA',o.size,c); b.alpha_composite(o); S.paste(b.convert('RGB').resize((800,800)),(i*800,0))
S.save('cut.png')
