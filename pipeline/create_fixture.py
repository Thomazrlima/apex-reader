"""Generate a synthetic, non-APEX fixture for the offline asset CLI."""
import argparse,json
from pathlib import Path
from PIL import Image,ImageDraw
from apex_assets import sha
def generate(root):
 root=Path(root);root.mkdir(parents=True,exist_ok=False);masters=root/'masters';masters.mkdir()
 pages=[]
 for i,kind in enumerate(['cover','frontmatter','story','story','spread','backcover'],1):
  size=(640,460) if kind=='spread' else (420,630)
  im=Image.new('RGB',size,(245-i*8,237,212+i*5));d=ImageDraw.Draw(im)
  d.rectangle((25,25,size[0]-25,size[1]-25),outline='black',width=3)
  d.text((40,40),f'SYNTHETIC FIXTURE {i}',fill='black')
  for y in range(100,size[1]-50,15):d.line((45,y,size[0]-45,y+8),fill=(60,60,60),width=1)
  f=masters/f'page-{i}.webp';im.save(f,lossless=True)
  p={'id':f'p-{i}','ordinal':i,'kind':kind,'layout':'pairable' if kind=='story' else 'singleton','displayNumber':i-2 if kind in ('story','spread') else None,'alt':f'Synthetic fixture page {i}','source':f.name,'sourceSha256':sha(f.read_bytes()),'approved':True}
  if kind in ('story','spread'):p['chapterId']='chapter-1'
  pages.append(p)
 cfg={'editionId':'synthetic-fixture','mode':'fixture','volume':{'id':'volume-1','title':'Synthetic test volume','ordinal':1},'chapters':[{'id':'chapter-1','title':'Synthetic chapter'}],'pages':pages}
 (root/'config.json').write_text(json.dumps(cfg,indent=2))
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('destination',type=Path);generate(p.parse_args().destination)
