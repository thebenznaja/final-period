import numpy as np, onnxruntime as ort, cv2, sys
from PIL import Image
def cut(src,out,lo=.35,rg=.5,bg='#ffffff'):
    im=Image.open(src).convert('RGBA'); a0=np.array(im.getchannel('A')); print(src.split('/')[-1],im.size,'alpha',a0.min(),a0.max())
    f=Image.new('RGBA',im.size,bg); f.alpha_composite(im); rgb=np.array(f.convert('RGB'))
    s=ort.InferenceSession('isnet-anime.onnx',providers=['CPUExecutionProvider']); H,W=rgb.shape[:2]; N=1024; k=N/max(H,W); r=cv2.resize(rgb,(int(W*k),int(H*k)),interpolation=cv2.INTER_AREA)
    pad=np.zeros((N,N,3),np.uint8)+np.array(rgb[2,2],np.uint8); ox=(N-r.shape[1])//2; oy=(N-r.shape[0])//2; pad[oy:oy+r.shape[0],ox:ox+r.shape[1]]=r
    x=((pad/255.-[.485,.456,.406])).astype(np.float32).transpose(2,0,1)[None]
    m=s.run(None,{s.get_inputs()[0].name:x})[0][0,0]; m=(m-m.min())/(m.max()-m.min()); m=cv2.resize(m[oy:oy+r.shape[0],ox:ox+r.shape[1]],(W,H),interpolation=cv2.INTER_CUBIC)
    m=np.clip((m-lo)/rg,0,1); Image.fromarray(np.dstack([rgb,(m*255).astype(np.uint8)]),'RGBA').save(out)
if __name__=='__main__': cut(*sys.argv[1:3])
