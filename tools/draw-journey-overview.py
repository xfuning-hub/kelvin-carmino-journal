"""Draw the original, schematic Camino journal panorama. Usage: python draw-journey-overview.py output.svg"""
import math
import random
import sys
from pathlib import Path

rng = random.Random(24)
parts = []
def add(s): parts.append(s)
def path(d, fill='none', stroke='none', width=1, extra=''):
    add(f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{width}" {extra}/>')
def label(x,y,s,size=15,fill='#493d2e',anchor='middle',style=''):
    add(f'<text x="{x}" y="{y}" font-size="{size}" fill="{fill}" text-anchor="{anchor}" {style}>{s}</text>')

add('''<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="600" viewBox="0 0 1200 600" role="img" aria-labelledby="title desc">
<title id="title">Camino Francés · illustrated journey overview</title>
<desc id="desc">A schematic watercolor-style panorama. Day 7 walks from Grañón to Villafranca and rides to Burgos. Logroño to Nájera awaits its journal. This is not a GPS track.</desc>
<defs>
 <linearGradient id="paper" x2=".2" y2="1"><stop stop-color="#faf0d9"/><stop offset=".55" stop-color="#eee1c4"/><stop offset="1" stop-color="#e3d1ad"/></linearGradient>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#9aafb0"/><stop offset=".47" stop-color="#d7d6b7"/><stop offset="1" stop-color="#f1d7a3"/></linearGradient>
 <linearGradient id="field" x2=".25" y2="1"><stop stop-color="#c4be83"/><stop offset=".5" stop-color="#98a16c"/><stop offset="1" stop-color="#788153"/></linearGradient>
 <linearGradient id="front" x2=".4" y2="1"><stop stop-color="#b3a96d"/><stop offset="1" stop-color="#76804e"/></linearGradient>
 <radialGradient id="sun"><stop stop-color="#fff0bd"/><stop offset="1" stop-color="#ebc27e" stop-opacity="0"/></radialGradient>
 <filter id="wash" x="-5%" y="-10%" width="110%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="8" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3" xChannelSelector="R" yChannelSelector="G"/></filter>
 <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" stitchTiles="stitch"/></filter>
 <clipPath id="scene"><rect x="23" y="96" width="1154" height="432" rx="8"/></clipPath>
 <pattern id="hatch" width="24" height="19" patternUnits="userSpaceOnUse"><path d="M2 12l6-3m7 7 6-4M13 4l4-2" stroke="#e3d09b" stroke-width="1.1" opacity=".55"/></pattern>
 <g id="tree" stroke="#566044" stroke-width="1.1"><path d="M0 0v-13" stroke="#685a3e" stroke-width="2"/><path d="M-7-9q-7-7 0-13 0-8 7-11 9 4 8 11 8 8 0 13z" fill="#718154"/><path d="M-5-20q5-5 10-3" fill="none" stroke="#a0a46c"/></g>
 <g id="house" stroke="#766247" stroke-width="1.2" stroke-linejoin="round"><path d="M-13 0v-17l13-7 14 7V0z" fill="#d7bd8c"/><path d="M-16-17l16-11 17 11-4 3-13-8-13 8z" fill="#a46c4c"/><path d="M-8-11h4v5h-4zm13 0h4v5H5z" fill="#685b47"/><path d="M-2 0v-8h4v8" fill="#86694c"/></g>
 <g id="church" stroke="#6c5c45" stroke-width="1.3" stroke-linejoin="round"><path d="M-23 0v-24l23-13 23 13V0z" fill="#cbb68b"/><path d="M-26-24 0-41 26-24l-4 3-22-13-22 13z" fill="#a77352"/><path d="M-20-25v-22l7-10 7 10v19m12 0v-19l7-10 7 10v22" fill="#d6bd90"/><path d="M-21-47l8-13 8 13m10 0 8-13 8 13" fill="#80705a"/><path d="M-16-43h6v8h-6zm26 0h6v8h-6zM-5 0v-13q5-8 10 0V0" fill="#75634c"/><circle cy="-23" r="4" fill="#a68964"/></g>
 <g id="cathedral" stroke="#6b5943" stroke-width="1.35" stroke-linejoin="round"><path d="M-30 0v-28l30-17 30 17V0z" fill="#d6bc89"/><path d="M-32-28 0-48 32-28l-5 3-27-15-27 15z" fill="#9b7352"/><path d="M-28-25v-30h12v29m32 0v-29h12v30" fill="#d8c396"/><path d="M-30-55l8-16 8 16m28 0 8-16 8 16" fill="#82705a"/><path d="M-25-50h6v9h-6zm44 0h6v9h-6zM-7 0v-15q7-10 14 0V0" fill="#78654a"/><circle cy="-29" r="5" fill="#ab936c"/></g>
 <g id="bridge" stroke="#77684d" stroke-width="1.2"><path d="M-32 0v-12q32-14 64 0V0h-5q-3-12-9 0h-6q-4-14-10 0h-6q-4-14-10 0h-6q-5-12-9 0z" fill="#c3aa7e"/><path d="M-32-12q32-14 64 0" fill="none" stroke="#896d4c" stroke-width="2"/></g>
 <g id="santiago" stroke="#68563f" stroke-width="1.2" stroke-linejoin="round"><path d="M-34 0v-28l9-5v-15l8-9 8 9v17l9-7 9 7v-17l8-9 8 9v15l9 5V0z" fill="#d6bd8c"/><path d="M-26-48l9-13 9 13m17 0 8-13 9 13M-12-28l12-14 12 14" fill="#a27a52"/><path d="M-21-44h7v9h-7zm35 0h7v9h-7zM-5 0v-13q5-9 10 0V0" fill="#78664e"/><path d="M-31-22h62m-60 5h18m22 0h18" fill="none" stroke="#ad9167"/><circle cy="-25" r="4" fill="#a58961"/></g>
 <g id="burgos" stroke="#695941" stroke-width="1.2" stroke-linejoin="round"><path d="M-28 0v-22l28-14 28 14V0z" fill="#d0b889"/><path d="M-30-22 0-39l30 17-5 3-25-13-25 13z" fill="#9f7752"/><path d="M-26-22v-24l5-19 6 19v20m30 0v-20l6-19 5 19v24" fill="#d4bb8d"/><path d="M-24-46l3-19 3 19m36 0 3-19 3 19" fill="#9f835c"/><path d="M-24-41h6v8h-6zm36 0h6v8h-6zM-5 0v-12q5-7 10 0V0" fill="#79674e"/><circle cy="-23" r="5" fill="#9e855e"/></g>
 <g id="leon" stroke="#695941" stroke-width="1.2" stroke-linejoin="round"><path d="M-32 0v-23l19-12 13 7 13-7 19 12V0z" fill="#d1ba8e"/><path d="M-34-23l21-15 13 8 13-8 21 15-5 3-16-10-13 7-13-7-16 10z" fill="#a17955"/><path d="M-28-24v-22l6-15 6 15v18m32 0v-18l6-15 6 15v22" fill="#d6bf92"/><path d="M-25-44h6v8h-6zm44 0h6v8h-6zM-5 0v-12q5-8 10 0V0" fill="#78654b"/><circle cy="-21" r="6" fill="#819584" stroke="#a68c65" stroke-width="2"/></g>
</defs>
<rect width="1200" height="600" fill="url(#paper)"/>
<rect x="9" y="9" width="1182" height="582" rx="5" fill="none" stroke="#9d8962" stroke-width="1.5"/>
<rect x="15" y="15" width="1170" height="570" rx="4" fill="none" stroke="#bba77d" stroke-width=".8"/>''')

# Small pen flourishes around the border.
for x,y,sx,sy in [(20,20,1,1),(1180,20,-1,1),(20,580,1,-1),(1180,580,-1,-1)]:
    add(f'<g transform="translate({x} {y}) scale({sx} {sy})" stroke="#9c875e" stroke-width="1.2" fill="none"><path d="M0 30Q0 0 30 0M3 20Q6 8 20 3M6 11q7 0 5-6M0 38q6-4 8-10M38 0q-4 6-10 8"/></g>')
label(600,44,'CAMINO FRANCÉS',31,'#493925',style='font-family="Georgia,serif" font-weight="bold" letter-spacing="4"')
label(600,68,'WINTER JOURNAL  ·  THROUGH DAY 9  ·  12/29',14,'#75664b',style='font-family="Georgia,serif" font-weight="bold" letter-spacing="2"')
path('M380 79H820',stroke='#b39a68',width=1)
add('<g clip-path="url(#scene)"><rect x="23" y="96" width="1154" height="432" fill="url(#sky)"/>')
add('<circle cx="258" cy="181" r="67" fill="url(#sun)"/><circle cx="258" cy="181" r="19" fill="#f5dd9e" opacity=".8"/>')
# Thin washes of clouds.
for x,y,w in [(45,132,185),(350,126,210),(590,150,185),(795,120,250),(1010,156,160)]:
    path(f'M{x} {y}q{w*.22:.0f} -12 {w*.48:.0f} -3t{w*.52:.0f} -2q-30 14 -80 9t-{w-110} 2z','#eee1c3',extra='opacity=".62"')
add('<g filter="url(#wash)">')
# Mountain silhouettes and fine ridge marks.
for layer,(base,amp,col) in enumerate([(245,28,'#a0aaa0'),(265,31,'#939d83'),(284,27,'#a3a77a'),(310,25,'#909a68')]):
    pts=[]
    for x in range(15,1195,16):
        y=base+math.sin(x/79+layer*1.9)*amp*.45+math.sin(x/29+layer)*amp*.2+rng.uniform(-7,7)
        pts.append((x,y))
    d='M'+' L'.join(f'{x} {y:.1f}' for x,y in pts)+' L1190 530H15Z'
    path(d,col,extra='opacity=".92"')
    for x,y in pts[::3]:
        path(f'M{x} {y:.1f}l-10 11 -9 5m19-16 13 9 10 3',stroke='#d0c9a1',width=1,extra='opacity=".38"')
path('M15 323Q140 273 270 314T505 302Q638 272 753 311T967 289Q1100 264 1190 304V530H15Z','url(#field)')
path('M15 368Q124 309 246 343T463 339Q594 302 732 345T963 322Q1090 290 1190 330V530H15Z','#a8a676')
path('M15 395Q142 345 287 383T545 373Q673 328 789 367T1010 347Q1105 320 1190 350V530H15Z','url(#field)')
path('M15 449Q170 382 325 427T586 412Q733 371 865 408T1082 376Q1143 361 1190 378V530H15Z','url(#front)')
path('M15 451Q170 384 325 427T586 412Q733 371 865 408T1082 376Q1143 361 1190 378V530H15Z','url(#hatch)',extra='opacity=".7"')
add('</g>')
# Translucent field washes and curved plough lines in the foreground.
for d,c in [
 ('M32 426q70-30 147-12l39 20q-92-12-186 16z','#b3a46b'),
 ('M260 433q77-24 148-9l45 22q-95-15-182 9z','#c1af78'),
 ('M490 422q90-30 165-13l45 24q-86-11-191 14z','#b4a56d'),
 ('M718 443q76-30 143-20l34 22q-75-6-164 16z','#b8ab73'),
 ('M916 413q88-31 161-18l60 18q-109-8-204 20z','#b9aa6e')]:
    path(d,c,extra='opacity=".7"')
for x,y,w in [(39,429,135),(275,436,136),(502,424,145),(733,445,123),(930,415,144)]:
    for n in range(4):
        path(f'M{x+n*5} {y+n*4}q{w*.5:.0f} -14 {w-n*8} -5',stroke='#e2c98e',width=.9,extra='opacity=".6"')
path('M1004 242l12-10 11 9 12-16 14 14 12-8 13 12',stroke='#e3dac0',width=2.2,extra='opacity=".75" stroke-linecap="round"')
label(533,281,'MESETA',10,'#65704f',style='font-family="Georgia,serif" font-style="italic" letter-spacing="2"')
label(164,218,'GALICIA',10,'#65704f',style='font-family="Georgia,serif" font-style="italic" letter-spacing="2"')
# Field boundaries, pencil strokes and a river.
path('M27 338Q101 350 160 331T280 332Q330 336 357 325',stroke='#bdc6ac',width=8,extra='opacity=".8"')
path('M27 338Q101 350 160 331T280 332Q330 336 357 325',stroke='#879d92',width=2,extra='opacity=".8"')
for i in range(135):
    x=rng.uniform(25,1160); y=rng.uniform(303,517); w=rng.uniform(4,24)
    path(f'M{x:.1f} {y:.1f}q{w*.5:.1f} -3 {w:.1f} -2',stroke=rng.choice(['#64734d','#d3bd82','#e3d09a']),width=rng.uniform(.7,1.5),extra='opacity=".36"')
for i in range(65):
    x=rng.uniform(28,1170); y=rng.uniform(285,490); sc=rng.uniform(.22,.55)
    add(f'<use href="#tree" transform="translate({x:.1f} {y:.1f}) scale({sc:.2f})" opacity=".75"/>')

# Schematic stops, west to east. Label placements are intentionally spaced.
stops=[
 ('Santiago',55,375,'santiago',.8,55,470,'PLANNED END'),
 ('Sarria',150,348,'house',.85,150,470,''),
 ('León',245,360,'leon',.8,245,470,''),
 ('Frómista',310,354,'church',.65,310,215,''),
 ('Castrojeriz',375,350,'church',.75,375,500,''),
 ('Burgos',450,348,'burgos',.95,450,470,''),
 ('Villafranca',500,362,'house',.65,500,218,''),
 ('Grañón',550,375,'church',.7,550,490,'DAY 6'),
 ('Santo Domingo',620,360,'cathedral',.67,620,216,''),
 ('Nájera',695,378,'bridge',.8,700,460,'DAY 6 START'),
 ('Logroño',780,387,'bridge',1.0,790,500,''),
 ('Los Arcos',866,365,'church',.75,860,205,''),
 ('Estella',940,346,'church',.8,910,151,''),
 ('Pamplona',1018,322,'cathedral',.72,1021,205,''),
 ('Saint-Jean-Pied-de-Port',1100,279,'church',.8,1065,139,'START')]
for name,x,y,icon,sc,lx,ly,sub in stops:
    target=ly-17 if ly>y else ly+10
    path(f'M{x} {y}Q{x} {(y+target)/2:.1f} {lx} {target}',stroke='#766749',width=1,extra='opacity=".75"')
# Route strokes use a light underlay for contrast. Planned line is deliberately subdued.
planned='M55 375Q100 365 150 348T245 360'
walk='M1100 279Q1073 290 1058 303 M1018 322Q984 335 940 346T866 365'
rides='M1058 303Q1038 316 1018 322 M866 365Q821 370 762 387'
rides=rides.replace('762 387','780 387')+' M500 362Q476 352 450 348'
unrecorded='M780 387Q739 382 695 378'
day6='M695 378Q657 359 620 360T550 375'
day7='M550 375Q525 365 500 362 M450 348Q410 342 375 350T310 354'
for d,col,dash in [(planned,'#777d57','7 7'),(unrecorded,'#8b8370','2 6'),(walk+' '+day6+' '+day7,'#455c3e','5 4'),(rides,'#a5653f','3 5')]:
    path(d,stroke='#eee1b9',width=6,extra='stroke-linecap="round" opacity=".8"')
    path(d,stroke=col,width=2.8,extra=f'stroke-dasharray="{dash}" stroke-linecap="round"')
# Nearby village clusters add depth without obscuring the route.
for name,x,y,icon,sc,lx,ly,sub in stops:
    if icon!='bridge':
        for dx in [-25,25]:
            add(f'<use href="#house" transform="translate({x+dx} {y-3}) scale({sc*.62:.2f})"/>')
    add(f'<use href="#{icon}" transform="translate({x} {y-4}) scale({sc})"/>')
    add(f'<circle cx="{x}" cy="{y}" r="4.5" fill="{("#777d57" if x<450 else "#455c3e")}" stroke="#f5e7c6" stroke-width="1.7"/>')
for name,x,y,icon,sc,lx,ly,sub in stops:
    # Backed labels stay readable on both the painted sky and hills.
    w=max(55,len(name)*8.3+16)
    add(f'<rect x="{lx-w/2:.1f}" y="{ly-15}" width="{w:.1f}" height="{24 if not sub else 34}" rx="5" fill="#f6e8c8" fill-opacity=".91" stroke="#ad9870" stroke-width=".9"/>')
    label(lx,ly+2,name,15,'#443b2c',style='font-family="Georgia,serif" font-weight="bold"')
    if sub: label(lx,ly+14,sub,8,'#756345',style='font-family="Georgia,serif" letter-spacing="1.2"')
# Compass rose.
add('<g transform="translate(54 143)" stroke="#766347" stroke-width="1.2"><circle r="18" fill="#e8d7ad" fill-opacity=".8"/><path d="M0-17 4 0 0 17-4 0Z" fill="#65744b"/><path d="M-16 0 0-4 16 0 0 4Z" fill="#b39c6d"/></g>')
label(54,120,'N',11,'#5b5039',style='font-family="Georgia,serif" font-weight="bold"')
add('</g><rect x="23" y="96" width="1154" height="432" rx="8" fill="none" stroke="#a48c63" stroke-width="1.3"/>')
# Legend is part of the illustration and survives enlargement.
for x,col,dash,text in [(95,'#455c3e','5 4','Recorded walk'),(365,'#a5653f','3 5','Ride transfer'),(635,'#8b8370','2 6','Journal pending'),(905,'#777d57','7 7','Planned route')]:
    path(f'M{x} 554h43',stroke=col,width=3,extra=f'stroke-dasharray="{dash}" stroke-linecap="round"')
    label(x+54,559,text,14,'#584b36','start','font-family="Georgia,serif"')
label(600,581,'SCHEMATIC  ·  NOT A GPS TRACK',9,'#756345',style='font-family="Georgia,serif" letter-spacing="1.8"')
add('<rect x="0" y="0" width="1200" height="600" filter="url(#grain)" opacity=".095" style="mix-blend-mode:multiply" pointer-events="none"/></svg>')
Path(sys.argv[1]).write_text(''.join(parts),encoding='utf-8')
