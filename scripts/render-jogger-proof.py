"""Render local artwork against the supplied PSD guides; never alters source PSD."""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / 'outputs/printify-outfit-preflight'
sys.path.insert(0, str(BASE / 'tooling'))
from psd_tools import PSDImage
from PIL import Image, ImageDraw, ImageFont
import numpy as np

out = BASE / sys.argv[1]
psd = PSDImage.open(BASE / 'supplier-templates/Subliminator_AthleticJoggers_Template.psd')
font = ImageFont.truetype(r'C:\Windows\Fonts\arial.ttf', 23)
small = ImageFont.truetype(r'C:\Windows\Fonts\arial.ttf', 16)
canvas = Image.new('RGB', (1400, 1120), '#f3f1eb')
draw = ImageDraw.Draw(canvas)
draw.text((35,25), 'PLAYMAKERS / BLACK CAMO — REFERENCE-MATCH PLACEMENT V2', font=font, fill='#111')
draw.text((35,65), 'LOCAL DRAFT — supplier print boundaries in black; safe-area guides in green.', font=small, fill='#333')
draw.text((35,93), 'New palette and artwork layout. Supplier proof, exact fit and physical sample still require approval.', font=small, fill='#333')
positions = {'Right Leg':('right_leg',35,170,630,630), 'Left Leg':('left_leg',735,170,630,630), 'Pockets':('pocket',35,860,190,190), 'Waistband':('waistband',285,860,1080,190)}
for art in psd:
    if art.name not in positions:
        continue
    name,x,y,w,h = positions[art.name]
    scale = min(w/art.width, h/art.height)
    draw.text((x,y-32), art.name, font=font, fill='#111')
    im = Image.open(out / (name+'-preview.png')).convert('RGB').resize((round(art.width*scale),round(art.height*scale)), Image.Resampling.LANCZOS)
    canvas.paste(im,(x,y))
    del im
    for target in ['PRINT AREA', 'SAFE AREA']:
        layer = next(layer for layer in art.descendants() if layer.name == target)
        im = layer.topil().convert('RGBA')
        arr = np.array(im)
        white = (arr[:,:,0]>190) & (arr[:,:,1]>190) & (arr[:,:,2]>190)
        arr[white,3] = 0
        im = Image.fromarray(arr)
        del arr, white
        im.thumbnail((max(1,round(im.width*scale)),max(1,round(im.height*scale))))
        canvas.paste(im,(x+round((layer.left-art.left)*scale),y+round((layer.top-art.top)*scale)),im)
        del im
    draw.rectangle((x,y,x+round(art.width*scale),y+round(art.height*scale)),outline='#aaa')
canvas.save(out / 'placement-proof-v2.png')
print('Rendered the official-guide artwork proof.')
