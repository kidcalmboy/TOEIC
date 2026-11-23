from pathlib import Path
import re
root=Path(__file__).resolve().parents[1]
html=(root/'source-assets/reference/mentalist_cinematic_episode01.html').read_text(encoding='utf-8')
out=root/'public/assets/environments';out.mkdir(parents=True,exist_ok=True)
for key in ['study','garden','office','interview']:
    canonical=root/'source-assets/environments/study.svg'
    if key=='study' and canonical.exists():
        (out/'study.svg').write_text(canonical.read_text(encoding='utf-8'),encoding='utf-8')
        continue
    svg=re.search(r'id="back-'+key+r'"[^>]*>\s*(<svg[\s\S]*?</svg>)',html).group(1)
    svg=svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ',1)
    if key=='interview':
        # Actors are now independent live rigs, never baked into the backdrop.
        start=svg.index('<path d="M384 385')
        end=svg.index('<rect x="603"',start)
        svg=svg[:start]+svg[end:]
    if key=='study':
        svg=svg.replace('M718 317l0-9m0 9 7 5','M718 317l-7-12m7 12 17 4')
        svg=svg.replace('</svg>','<ellipse cx="638" cy="447" rx="22" ry="7" fill="#d4c8ae"/><path d="M623 444v-22h29v22" fill="#d4c8ae"/><ellipse cx="638" cy="422" rx="14" ry="4" fill="#765e44"/><path d="M328 348h40v30h-40z" fill="#b4955d"/><path d="M119 348h40v3h-40z" fill="#b4955d" opacity=".35"/></svg>')
    (out/(('exterior' if key=='garden' else key)+'.svg')).write_text(svg,encoding='utf-8')
