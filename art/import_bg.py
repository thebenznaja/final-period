import os, sys, numpy as np, cv2; from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from cut2 import cut
I,O=sys.argv[1:3]
for n,k in enumerate(['ui_title','bg_room','bg_hall','bg_library','bg_staff','bg_hallbig','bg_coop','bg_nurse','bg_lab'],10):
    im=Image.open(f'{I}/{n}.webp'); print(k,im.size,im.mode); im.convert('RGB').save(f'{O}/{k}.png')
# ห้องเรียนก่อนมอนสเตอร์บุก: เอาโต๊ะที่กองล้มหน้ากระดานออก
a=np.array(Image.open(O+'/bg_room.png')).astype(float); rng=np.random.default_rng(1)
col=np.median(a[240:402,1122:1146],axis=1)
src=a.copy(); tx=cv2.GaussianBlur(src[92:122,740:1300].mean(2),(0,0),1.2); tx=tx-tx.mean()
for x in range(696,1222):
    y0=242 if x>716 else 290; seg=col[y0-240:].copy(); L=len(seg)
    if x>716:
        ref=np.median(src[226:240,x],axis=0); g=np.clip(ref/np.maximum(col[2:6].mean(0),1),.6,1.7); seg[:276-y0]*=g   # กระดาน: สว่างเท่าแถวบน
    seg[max(0,290-y0):]*=.90+.10*np.clip((980-x)/260,0,1)
    w=np.clip(np.arange(L)/10,0,1)[:,None]*np.clip((1222-x)/36,0,1); n=rng.normal(0,1.6,(L,1)); yy=np.arange(y0,402); seg[(yy>292)&(yy<380)]+=np.interp(yy[(yy>292)&(yy<380)],[292,380],[0,29]).astype(int).clip(0,29)[:,None]*0+tx[(yy[(yy>292)&(yy<380)]-292)//3,x-696][:,None]*.8
    a[y0:402,x]=np.clip(a[y0:402,x]*(1-w)+(seg+n)*w,0,255)
Image.fromarray(a.astype('uint8')).save(O+'/bg_room_day.png')
# ตัวเอกฟุบหลับ + โต๊ะ จากภาพหน้าแรก (เติมส่วนที่สไลม์บัง)
t=np.array(Image.open(O+'/ui_title.png')); m=np.zeros(t.shape[:2],'uint8')
cv2.fillPoly(m,[np.array([[1395,640],[1536,640],[1536,1024],[1060,1024],[1075,1000],[1190,950],[1150,950],[1150,910],[1180,900],[1175,870],[1250,868],[1245,820],[1330,815],[1335,860],[1390,800]])],255)
u=cv2.inpaint(t[...,::-1].copy(),m,9,cv2.INPAINT_TELEA)[...,::-1]
Image.fromarray(u).save('art/out/_u.png'); Image.fromarray(u[250:,700:]).save('art/out/_uc.png')

# โต๊ะส่วนที่สไลม์บัง: ต่อหน้าโต๊ะจากส่วนที่เห็น และทาหน้าลิ้นชักด้วยสีเดิม
u=u.astype(float); sr=u[790:872,1070:1230].copy(); dst=(784,1236); w=np.clip(np.arange(160)/24,0,1)[None,:,None]*np.clip(np.arange(82)/10,0,1)[:,None,None]
u[dst[0]:dst[0]+82,dst[1]:dst[1]+160]=u[dst[0]:dst[0]+82,dst[1]:dst[1]+160]*(1-w)+sr*w
fr=np.median(u[905:1000,1000:1040],axis=(0,1)); yy,xx=np.mgrid[0:1024,0:1536]; edge=884-(xx-992)*(20/403.); k=np.clip((yy-edge)/5,0,1)*np.clip((xx-1000)/40,0,1); sh=(1-.25*np.clip((yy-edge)/140,0,1)-.30*np.exp(-np.clip(yy-edge,0,999)/14.))
pn=fr[None,None]*sh[...,None]*(1+.05*np.sin(yy/5.+np.sin(xx/70.)))[...,None]; u=u*(1-k[...,None])+pn*k[...,None]; u=np.clip(u,0,255).astype('uint8'); Image.fromarray(u[250:,700:]).save('art/out/_uc.png')
cut('art/out/_uc.png','art/out/_ucm.png')
A=np.zeros(t.shape[:2]); A[250:,700:]=np.array(Image.open('art/out/_ucm.png').getchannel('A'))/255.
A[:, :880]*=0; d=np.zeros(t.shape[:2],'uint8'); SS=4
def poly(q):
    z=np.zeros((1024*SS,1536*SS),'uint8'); cv2.fillPoly(z,[np.array(q)*SS],255); return cv2.resize(z,(1536,1024),interpolation=cv2.INTER_AREA)/255.
desk=poly([[766,737],[805,729],[840,727],[900,700],[1395,700],[1395,1024],[800,1024],[800,820],[767,778]]); chair=poly([[822,640],[830,618],[850,605],[935,601],[935,730],[824,728]])
A=np.maximum(A,np.maximum(desk,chair)); A[:,1396:]=0
Image.fromarray(np.dstack([u,(A*255).astype('uint8')])).save(O+'/hero_sleep_part.png')
