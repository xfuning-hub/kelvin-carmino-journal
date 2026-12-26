from pathlib import Path
import sys
from html import escape
out=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parent/'art'
out.mkdir(parents=True,exist_ok=True)
ink='#594c39'; stone='#c4a77a'; light='#ead7ab'; roof='#925942'; green='#718365'; snow='#f5edda'
def path(d,fill='none',stroke=ink,sw=1.25):
    return '<path d="%s" fill="%s" stroke="%s" stroke-width="%s" stroke-linejoin="round" stroke-linecap="round"/>'%(d,fill,stroke,sw)
def rect(x,y,w,h,c):
    return path('M%s %s h%s v%s h-%s Z'%(x,y,w,h,w),c)
def circle(x,y,r,c):
    return '<circle cx="%s" cy="%s" r="%s" fill="%s" stroke="%s" stroke-width="1"/>'%(x,y,r,c,ink)
def arch(x,y,w,h,c='#6d6655'):
    return path('M%s %s v-%s a%s %s 0 0 1 %s 0 v%s Z'%(x,y,h-w/2,w/2,w/2,w,h-w/2),c)
def house(x,y,w,h,c=light):
    return (rect(x,y,w,h,c)+path('M%s %s l%s -%s l%s %s Z'%(x-3,y,w/2,9,w/2+3,9),roof)
      +rect(x+w*.16,y+5,3,5,'#6a7563')+rect(x+w*.67,y+5,3,5,'#6a7563')
      +arch(x+w*.41,y+h,5,9,'#78634c'))
def tower(x,y,w,h,cap=True):
    s=rect(x,y,w,h,stone)+rect(x+2,y+3,w-4,2,light)
    if cap:s+=path('M%s %s l%s -8 l%s 8 Z'%(x-2,y,w/2+2,w/2+2),roof)
    return s+arch(x+w*.32,y+14,w*.36,7)
def church(x,y,w,h):
    return (rect(x,y,w,h,light)+path('M%s %s l%s -11 l%s 11 Z'%(x-2,y,w/2+2,w/2+2),roof)
       +arch(x+w*.38,y+h,w*.24,h*.58,'#7e6950')+circle(x+w/2,y+7,2.7,'#86927a'))
def bridge():
    s=path('M8 61 Q31 58 52 47 Q73 42 111 43 L113 64 L8 68 Z',stone)
    for x,y in [(16,66),(37,63),(60,60),(84,59)]:
        s+=path('M%s %s v-4 q8 -16 16 0 v4 Z'%(x,y),'#a6b3a1')
    return s+path('M9 59 Q34 55 53 45 Q76 39 111 41', 'none',light,2)
def mountain():
    return (path('M4 65 L26 34 39 45 63 17 83 39 94 28 117 65 Z','#899781')
      +path('M39 45 L63 17 83 39 72 36 65 40 57 31 49 39 Z',snow)
      +path('M17 58 L26 34 39 45 30 43 25 48 Z',snow)
      +path('M83 39 L94 28 105 46 95 40 91 43 Z',snow)
      +path('M9 67 Q37 57 58 63 T115 64', 'none',green,2))
def pilgrim(x,y,scale=1):
    return '<g transform="translate(%s %s) scale(%s)">'%(x,y,scale)+path('M-2 -17 l-3 10 4 1 -2 9 m3 -9 l4 9 m-5 -17 l6 5 4 -5 m-9 -2 l-4 8 m13 -7 l-1 19','none',ink,2)+circle(0,-20,3,stone)+path('M-5 -23 l9 0 -3 -3 -4 0 Z',roof)+'</g>'
art={}
art['sjp']=bridge()+house(12,37,17,19)+house(32,31,19,19)+house(51,29,17,15)
art['pyrenees']=mountain()
art['ronces']=(rect(21,40,76,24,stone)+path('M18 40 L56 25 100 40 Z',roof)
    +tower(49,25,18,37)+path('M49 25 l9 -13 9 13 Z',roof)
    +arch(52,62,12,19)+arch(29,57,7,12)+arch(79,57,7,12))
art['burguete']=house(10,40,29,25,snow)+house(42,30,32,31,snow)+house(76,42,30,22,snow)+path('M8 66 Q54 59 112 67','none',green,2)
art['pamplona']=(tower(20,27,16,34)+tower(83,27,16,34)+rect(36,43,47,19,light)
    +path('M34 43 L59 30 85 43 Z',stone)+arch(53,62,13,17)
    +path('M39 46 h9 m22 0 h9','none',roof,2))
art['perdon']=(path('M4 65 Q38 48 63 54 T116 48 L116 69 H4 Z',green)
    +path('M9 48 Q45 33 109 37','none',stone,1.2)
    +''.join(pilgrim(x,y,s) for x,y,s in [(23,58,.9),(42,56,1),(62,54,1),(84,54,.9),(102,52,.8)]))
art['puente']=bridge()+path('M5 70 Q22 66 35 69 T67 69 T112 68','none','#718f90',1.5)
art['lorca']=(house(8,47,20,18)+church(30,41,46,22)+tower(59,26,15,27)
    +house(78,47,25,18)+path('M6 66 Q51 60 113 67','none',green,2))
art['estella']=(rect(15,48,80,16,stone)+church(27,37,47,26)+tower(73,24,18,39)
    +path('M35 63 v-8 q11 -15 22 0 v8',light)+path('M8 68 h83 m-72 3 h71','none',roof,1.2))
art['santiago']=(tower(20,25,17,38)+tower(83,25,17,38)
    +path('M18 25 l10 -12 11 12 M81 25 l10 -12 11 12',roof)
    +rect(38,40,44,23,light)+path('M36 40 L60 26 84 40 Z',stone)
    +arch(53,63,14,19)+circle(60,38,3,'#8e967c')
    +path('M13 67 h94 m-88 3 h82','none',roof,1.4))
for name,scene in art.items():
    svg=('''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90">
    <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#d8e1d3"/><stop offset="1" stop-color="#f3e5c7"/></linearGradient>
    <clipPath id="frame"><rect x="2" y="2" width="116" height="86" rx="8"/></clipPath></defs>
    <g clip-path="url(#frame)"><rect width="120" height="90" fill="url(#sky)"/>
    <circle cx="94" cy="21" r="8" fill="#f3d59a" opacity=".8"/>
    <path d="M0 53 Q18 38 35 46 T72 44 T120 42 V90 H0Z" fill="#a7b298"/>
    <path d="M0 61 Q21 55 40 60 T79 57 T120 57 V90 H0Z" fill="#c8bd94"/>'''
    +scene+'''<path d="M0 75 Q25 69 47 75 T88 74 T120 73 V90 H0Z" fill="#b4ae87" opacity=".65"/>
    <g stroke="#776b50" stroke-width=".7" opacity=".35"><path d="M8 80 l12 -2 m5 5 14 -3 m9 5 18 -3 m12 0 15 -3 m4 4 13 -2"/></g></g>
    <rect x="2" y="2" width="116" height="86" rx="8" fill="none" stroke="#9c8a68" stroke-width="1.5"/></svg>''')
    (out/('landmark-'+name+'.svg')).write_text(svg,encoding='utf8')
print('Created',len(art),'landmark illustrations')
