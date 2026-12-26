"""Create synthetic, original reader geometry. No project art."""
from pathlib import Path
from PIL import Image, ImageDraw
import hashlib, json
root=Path(__file__).resolve().parent
assets=root/'media/fixture'
assets.mkdir(parents=True,exist_ok=True)
def asset(i,kind):
 w,h=(850,590) if kind=='spread' else (650,920)
 im=Image.new('RGB',(w,h),'#f6ecd9')
 d=ImageDraw.Draw(im)
 d.rectangle((24,24,w-24,h-24),outline='#403c3b',width=4)
 if kind=='cover':
  d.rectangle((65,77,w-65,235),fill='#293942');d.ellipse((95,295,w-95,700),fill='#c44945');d.text((122,170),'EDICAO DE DEMONSTRACAO',fill='#fff5df')
 else:
  for j in range(3):
   y=80+j*(h-110)//3
   d.rectangle((65,y,w-65,y+(h-150)//3),fill=('#e6d8c1','#d5c1a4','#cad1cc')[j],outline='#625950',width=3)
   d.polygon([(80,y+38),(w//2,y+15),(w-120,y+40),(w-90,y+(h-180)//3),(95,y+(h-180)//3)],outline='#7c7265')
 d.text((65,h-48),f'FIXTURE ORIGINAL | {i:02d} | {kind}',fill='#293942')
 s=assets/f'f{i:02d}.webp';im.save(s,lossless=True); b=s.read_bytes()
 return dict(path=s.relative_to(root).as_posix(),format='webp',width=w,height=h,bytes=len(b),sha256=hashlib.sha256(b).hexdigest())
p=[]
for i,(kind,chapter,num) in enumerate([('cover',None,None),('frontmatter',None,None),('story','chapter-01',1),('story','chapter-01',2),('story','chapter-01',3),('spread','chapter-01',4),('story','chapter-02',1),('story','chapter-02',2),('story','chapter-02',3),('backcover',None,None)],1):
 q=dict(id=f'leaf-{i:02d}',ordinal=i,kind=kind,layout='pairable' if kind=='story' else 'singleton',displayNumber=num,alt=f'Folha sintética {i}, composta por formas geométricas; não é arte do mangá.',variants=[asset(i,kind)])
 if chapter:q['chapterId']=chapter
 p.append(q)
ch=[dict(id='chapter-01',title='Capítulo 1 · Demonstração',firstPageId='leaf-03',lastPageId='leaf-06'),dict(id='chapter-02',title='Capítulo 2 · Demonstração',firstPageId='leaf-07',lastPageId='leaf-09')]
m=dict(schemaVersion=1,editionId='reader-demo-v1',progressId='reader-demo',releaseId='demo-nav-recovery',mode='fixture',readingDirection='rtl',volumes=[dict(id='volume-demo',title='Volume de demonstração',ordinal=1,pages=p,chapters=ch,assetBudgetBytes=50_000_000,assetBytesTotal=sum(x['variants'][0]['bytes']for x in p))])
# A second volume reuses known synthetic bytes. IDs are scoped per volume.
m['volumes'].append(dict(m['volumes'][0],id='volume-demo-02',title='Volume de demonstração 2',ordinal=2))
(root/'manifest.fixture.json').write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n')

