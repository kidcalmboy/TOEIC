"""Reproducible original SVG environment. No hotspot regions or external assets."""
from pathlib import Path
import math
root=Path(__file__).resolve().parents[1]
parts=['''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080">
<defs>
 <linearGradient id="wall" x2="0" y2="1"><stop stop-color="#aaa08a"/><stop offset="1" stop-color="#797666"/></linearGradient>
 <linearGradient id="wood" x2="0.1" y2="1"><stop stop-color="#85664c"/><stop offset=".5" stop-color="#604731"/><stop offset="1" stop-color="#382c24"/></linearGradient>
 <linearGradient id="floor" x2=".2" y2="1"><stop stop-color="#71604a"/><stop offset="1" stop-color="#2c2924"/></linearGradient>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#d9d9bc"/><stop offset=".5" stop-color="#a0b09a"/><stop offset="1" stop-color="#5c7865"/></linearGradient>
 <linearGradient id="desk" x2=".3" y2="1"><stop stop-color="#9c7955"/><stop offset="1" stop-color="#59402c"/></linearGradient>
 <linearGradient id="curtain"><stop stop-color="#5d5545"/><stop offset=".25" stop-color="#8b7b60"/><stop offset=".45" stop-color="#625845"/><stop offset=".7" stop-color="#948267"/><stop offset="1" stop-color="#534c40"/></linearGradient>
 <radialGradient id="daylight"><stop stop-color="#ffe9b5" stop-opacity=".25"/><stop offset="1" stop-color="#ffe9b5" stop-opacity="0"/></radialGradient>
 <linearGradient id="linen" x2=".4" y2="1"><stop stop-color="#d2c9b5"/><stop offset="1" stop-color="#827d6e"/></linearGradient>
 <filter id="soft"><feGaussianBlur stdDeviation="10"/></filter>
</defs>
<rect width="1920" height="1080" fill="url(#wall)"/>
<path d="M0 0H1920V42H0Z" fill="#d4cbb5"/><path d="M0 45H1920" stroke="#7c796b" stroke-width="5"/>
<path d="M0 695H1920V1080H0Z" fill="url(#floor)"/>
<path d="M0 678H1920V704H0Z" fill="#514d3f"/><path d="M0 681H1920" stroke="#b3a58a" stroke-width="5"/>
''']
def add(s):parts.append(s)
for i in range(15):
 x=i*150-150
 add(f'<path d="M{x} 703L{960+(x-960)*2.2:.1f} 1080" stroke="#25251e" stroke-width="2" opacity=".32"/>')
for y in [741,790,862,966]:add(f'<path d="M0 {y}H1920" stroke="#b4a17a" opacity=".13"/>')
add('''<g id="bookcase"><rect x="80" y="126" width="465" height="560" rx="3" fill="url(#wood)" stroke="#45382b" stroke-width="10"/><rect x="103" y="148" width="419" height="510" fill="#32372f"/>''')
colors=['#666c58','#8c7253','#84614d','#aaa087','#526766','#8f8b68','#665547']
for row in range(4):
 baseline=255+row*123
 for col in range(18):
  if row==3 and (col<4 or col>13):continue
  x=116+col*22;h=64+(col*13+row*17)%39;w=12+(col%3)*3
  add(f'<g><rect x="{x}" y="{baseline-h}" width="{w}" height="{h}" rx="1" fill="{colors[(col+row*3)%len(colors)]}"/><path d="M{x+3} {baseline-h+8}h{w-6}m0 {h-17}h{-w+6}" stroke="#c7b887" stroke-width="1" opacity=".45"/></g>')
 add(f'<path d="M99 {baseline+3}H525v12H99Z" fill="url(#wood)"/><path d="M99 {baseline+3}H525" stroke="#c5aa79" opacity=".3"/>')
add('''<g id="bookend-traces"><path d="M130 636h65v7h-65z" fill="#bfb7a0" opacity=".22"/><path d="M140 633h49" stroke="#d8d0b6" opacity=".38"/><path d="M433 639h61v-9h-61zM447 629v-37h30v37z" fill="#a68e59"/><ellipse cx="462" cy="583" rx="22" ry="13" fill="#ad965e"/><path d="M449 581l14-23 13 24" fill="#958051"/><path d="M447 629l15-34 15 34" fill="#c0a66b"/></g></g>
<g id="window"><rect x="1210" y="102" width="494" height="580" fill="#3a4137" stroke="#c1b298" stroke-width="18"/><rect x="1230" y="122" width="454" height="540" fill="url(#sky)"/>
<path d="M1230 529q91-160 159-105t156-30 139-49v317h-454Z" fill="#647c66"/><path d="M1230 580q146-120 240-54t214-74v210h-454Z" fill="#84917a"/>
<path d="M1458 122V664M1230 390H1684" stroke="#71634e" stroke-width="14"/>
<g stroke="#e3e6d4" stroke-width="2" fill="none" opacity=".7"><path d="M1458 390l-60 65-55 16-44 76m159-157 61 37 50 89 67 37m-138-98 13 48-36 43m94-119 30-42 48 15"/></g>
<path d="M1470 403l53 38 34 65-35-1-38-54z" fill="#e0e4cf" opacity=".12"/>
<path d="M1237 667l14-9 18 10 16-3 26 13 13-12 27 3 18-11 15 10 27-2 12 11 32-10 19 4 31-13 25 12 24-3 20 12 34-10 24 4 18-11 18 7" fill="none" stroke="#dddccc" stroke-width="3"/>
<g id="terrace-glass" fill="#e3e5d4" opacity=".65"><path d="M1319 630l15-9-3 16zM1521 640l12-20 8 16zM1611 644l22-5-9 13zM1410 636l7-15 13 13z"/></g>
<path d="M1184 95h54l-10 585h-74q39-224 30-585zM1691 95h54q-16 257 25 585h-79z" fill="url(#curtain)"/><path d="M1179 99v575m34-575-27 572m536-572 19 572" stroke="#d1b891" opacity=".18" stroke-width="3"/>
</g>
<g id="clock"><rect x="1000" y="228" width="165" height="238" rx="6" fill="url(#wood)" stroke="#ba9c6d" stroke-width="7"/><path d="M1011 239h143v151h-143z" fill="#393e36"/><circle cx="1083" cy="314" r="63" fill="#d5c7a7" stroke="#796846" stroke-width="4"/>''')
for n in range(1,13):
 angle=math.radians(n*30);x=1083+math.sin(angle)*49;y=314-math.cos(angle)*49
 add(f'<text x="{x:.2f}" y="{y+4:.2f}" text-anchor="middle" font-family="Georgia,serif" font-size="12" fill="#574f3d">{n}</text>')
for minute,length,width in [(17,45,3),(55+17/12,32,4)]:
 a=math.radians(minute*6);x=1083+math.sin(a)*length;y=314-math.cos(a)*length
 add(f'<path d="M1083 314L{x:.2f} {y:.2f}" stroke="#4c493a" stroke-width="{width}" stroke-linecap="round"/>')
add('''<circle cx="1083" cy="314" r="4" fill="#746140"/><path d="M1083 392v42" stroke="#b69e65" stroke-width="3"/><ellipse cx="1083" cy="436" rx="22" ry="10" fill="#ae9259"/><path d="M1018 450h129" stroke="#ad9164" stroke-width="3"/></g>
<path d="M973 471h220v13H973z" fill="url(#wood)"/><path d="M994 484l17 30 16-30m122 0 15 30 13-30" fill="#65533c"/><g id="painting"><rect x="633" y="180" width="235" height="295" fill="#66533d" stroke="#b9a17b" stroke-width="10"/><rect x="649" y="197" width="203" height="261" fill="#9aa18c"/><path d="M649 359q89-161 203-77v176H649Z" fill="#607b66"/><path d="M649 413l112-108 91 118v35H649z" fill="#b6b298"/><path d="M649 439l86-74 117 82v11H649z" fill="#738774"/></g>
<path d="M190 887q450-104 1060-48l389 179q-622 135-1315 16Z" fill="#75654f" stroke="#a29373" stroke-width="4"/><path d="M230 892q464-88 1001-32l335 152q-600 104-1216 2Z" fill="none" stroke="#a49172" stroke-width="2" opacity=".6"/>
<g id="desk"><ellipse cx="936" cy="872" rx="525" ry="73" fill="#171c18" opacity=".25" filter="url(#soft)"/><path d="M581 666h627l155 151H456z" fill="url(#desk)" stroke="#433327" stroke-width="7"/><path d="M457 815h906v35H457z" fill="#4e392a"/><path d="M479 846h52l-18 192h-50zM1281 846h51l31 192h-51z" fill="url(#wood)"/><path d="M559 849h254v119H542z" fill="url(#wood)" stroke="#49372a" stroke-width="3"/>
<g id="open-drawer"><path d="M574 849h218l-24 74H541z" fill="#302d25"/><path d="M549 904l205-1-2 49H539z" fill="#806347" stroke="#b28a60" stroke-width="3"/><ellipse cx="652" cy="929" rx="14" ry="4" fill="#b59a65"/><path d="M567 898l45-42h100l-12 43" fill="#c4b89a"/></g>
<g id="papers"><path d="M811 708l167 3 35 61-178 7z" fill="#ddd3b9"/><path d="M823 722l152 1m-145 12 140 2m-132 12 117 2" stroke="#7f806d" stroke-width="2" opacity=".6"/><path d="M863 688l110-11 22 42-116 10z" fill="#b8b198"/><path d="M997 747l96 3 34 44-106-4z" fill="#d9ceb0"/><path d="M631 715l127-12 23 38-138 11z" fill="#826d50"/><path d="M639 721l110-11 19 27-123 10z" fill="#aa9b7e" opacity=".35"/></g>
''')
for x,y,empty in [(1162,699,True),(731,676,False)]:
 add(f'<g class="tea"><ellipse cx="{x}" cy="{y+31}" rx="39" ry="10" fill="#d7cfb7"/><path d="M{x-24} {y}v25q24 17 48 0v-25" fill="#cec6b1"/><ellipse cx="{x}" cy="{y}" rx="24" ry="8" fill="{"#a89e87" if empty else "#6a4e32"}"/><ellipse cx="{x+2}" cy="{y-1}" rx="18" ry="4" fill="{"#cec7af" if empty else "#8d6f45"}"/><path d="M{x+24} {y+5}q23-1 18 14-5 10-18 3" fill="none" stroke="#cbc3ae" stroke-width="5"/></g>')
add('''</g><g id="covered-body"><ellipse cx="825" cy="941" rx="240" ry="46" fill="#171c18" opacity=".3"/><path d="M613 902q36-47 93-41l51 16q43-2 92 24l93 34 80 39-20 28-102-13-89-13-102-12-80-21Z" fill="url(#linen)"/><path d="M676 884q56 21 90 47l126 26m-151-61q47 28 59 62m51-41 42 42" fill="none" stroke="#e0d7c2" stroke-width="5" opacity=".45"/><path d="M616 901q-36-8-43 19-3 24 37 26l25-12" fill="#b4a28c"/><path d="M594 906l-8 11 7 4" stroke="#8b7666" fill="none" stroke-width="3"/></g>
<g id="plant"><path d="M1753 677h102l-17 93h-68z" fill="#6b5945"/><path d="M1803 684l-13-208" stroke="#4c5b44" stroke-width="9"/><path d="M1790 505q-100-100-116-8 26 81 116 8m2 48q120-105 137-22-31 77-137 22m-6 55q-112-79-103-9 34 69 103 9" fill="#566d50"/></g>
<ellipse cx="1467" cy="409" rx="600" ry="560" fill="url(#daylight)"/>
<path d="M1245 672l420-2 255 410H920Z" fill="#f5dfb0" opacity=".035"/>
</svg>''')
svg=''.join(parts)
source=root/'source-assets/environments';source.mkdir(parents=True,exist_ok=True)
(source/'study.svg').write_text(svg,encoding='utf-8')
(root/'public/assets/environments/study.svg').write_text(svg,encoding='utf-8')
print('Built study SVG:',len(svg),'characters')
