#!/usr/bin/env python3
"""Yüksek kesinlikli eş anlamlı çiftleri üretir: iki yönlü + aynı tür + Türkçe ilk anlamda ortak kök."""
import json,collections,re
L=['A1','A2','B1','B2','C1','C2']
by=collections.defaultdict(list)
for l in L:
    for x in json.load(open(f'data/w/{l}.json')):
        if x[9]: by[(x[1].lower(),x[2])].append(x)
def toks(tr):
    t=re.sub(r'\(\d\)','|',tr); first=re.split(r'[|]',t.strip('| '))[0]; first=re.split(r'[;.]',first)[0]
    return {w[:5] for w in re.findall(r'[a-zçğıöşüâîû]{4,}',first.lower())}
out={}
for (w,pos),lst in by.items():
    x=lst[0]
    if not isinstance(x[10],list): continue
    for s in x[10]:
        s=s.lower()
        if not s.isalpha() or s==w or len(s)>14: continue
        o=by.get((s,pos))
        if not o: continue
        y=o[0]
        if isinstance(y[10],list) and w in [t.lower() for t in y[10]] and toks(x[3])&toks(y[3]):
            out.setdefault(f"{w}|{pos}",[]).append(s)
json.dump(out,open('data/w/syn.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(out))
