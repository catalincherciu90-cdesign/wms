from PIL import Image; import glob,os
import os; B=os.path.dirname(os.path.abspath(__file__))+'/'; D=B+'../../public/assets/'
N={'salut':12,'arata':12,'cauta':12,'scan':12,'cutie':14,'merge':15,'lista':11,'gata':15,'somn':9,'fata':10}; tot=0
for n,f in N.items():
    fr=[Image.open(x).convert('RGBA') for x in sorted(glob.glob(B+'fr/'+n+'/*.png'))]
    out=[]
    for i in fr: # sub pixelii goi culoarea nu contează: negru curat = fișier mai mic
        z=Image.new('RGBA',i.size,(0,0,0,0)); m=i.getchannel('A').point(lambda v:0 if v<6 else 255); z.paste(i,(0,0),m); out.append(z)
    p=D+'paletel-'+n+'.webp'; out[0].save(p,save_all=True,append_images=out[1:],duration=round(1000/f),loop=0,quality=68,method=4,alpha_quality=70,kmin=0,kmax=0); s=os.path.getsize(p); tot+=s; print(n,len(fr),out[0].size,s//1024,'KB')
print(tot//1024)
