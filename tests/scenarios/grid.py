import sys
from PIL import Image
def grid(path,out,fw=300,cols=6):
    im=Image.open(path);w,h=im.size;n=max(1,round(w/fw));fw=w//n
    rows=(n+cols-1)//cols;g=Image.new('RGB',(fw*min(cols,n),h*rows),'white')
    for i in range(n):g.paste(im.crop((i*fw,0,(i+1)*fw,h)),((i%cols)*fw,(i//cols)*h))
    g.save(out,quality=80)
if __name__=="__main__":
    for a in sys.argv[1:]:grid(f'sc/norm_{a}.jpg',f'sc/g_{a}.jpg')
