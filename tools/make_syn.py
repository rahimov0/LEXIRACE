#!/usr/bin/env python3
"""Eş anlamlı (syn.json) ve zıt anlamlı (ant.json) çiftleri üretir.
Aday: WordNet'ten iki yönlü + aynı tür + Türkçe ilk anlamda ortak kök; ardından elle gözden geçirme
(DROP / KEEP / BAD listeleri). Çıktı: {"kelime|tür": [["eş","türkçe"],...]}"""
import json,collections,re
L=['A1','A2','B1','B2','C1','C2']
by=collections.defaultdict(list)
for l in L:
    for x in json.load(open(f'data/w/{l}.json')):
        if x[9]: by[(x[1].lower(),x[2])].append(x)
def toks(tr):
    t=re.sub(r'\(\d\)','|',tr); first=re.split(r'[|]',t.strip('| '))[0]; first=re.split(r'[;.]',first)[0]
    return {w[:5] for w in re.findall(r'[a-zçğıöşüâîû]{4,}',first.lower())}
def sense(tr):
    t=re.sub(r'\(\d\)','|',tr).strip('| '); return re.split(r'[|;]',t)[0].strip()[:40]
DROP=set("""arrive art away back care cinema climb come cry dance dancing describe door drama play easy elementary end ending fight first foreigner give gold golden hall hold keep key lady lesson luck matter merry move note painting result sad save say self short sight site sorry step still sun sunshine swim swimming think travel walk win yard affair after later afterward afterwards attention badly being bend brand cereal chance check climbing committee continue deep direct director disappointed discussion disturb encourage establish extra extremely figure force forward harvest heat hike hiking indicate invent issue lend lively manager manner meaning mention move north off organize point portrait possible predict pull realize record reunion seriously slowly spill strength style sunlight survive sweet tell understand useful walking website abnormal adapt admiration alarm aloud animated assistant associate attract attraction award bang bar basis beast block breathless brightly casual celebrity chat conclusion consume control convey decision definitely depart departure derive design determination directly distinguish dive diving dramatic economic effective efficient encouragement establishment existence explosion express fade fix float fluent forth frustrated gain gesture grant guidance guide hate hatred haunt healing hesitate highly historic historical honest hope humor improvement increase inspire intense interest intermediate last laugh laughter link live loud loyalty magical mail medium miserable misunderstanding model movement nap narrate northeast northeastern northwest northwestern notice objection parental pause plan please precious preserve proclaim promise reality recommend regard report reserve resort reunification rise second secret severely shameful shocking sleep slow speed surround tape tragedy twist undress unusually usage view violence vision warmth wave wither wonder wrap initiative input intimate invitingly lastly literal lobby madam make manufacture manufacturing mastery motion northward outsider overstep part peel picture potential predicate prime profit recommendation reference remarkably research secondly serial sharply smash spot state stimulant stimulation strip submit sympathetic test tread upgrade urge very wind wit worldly wrongly yield acutely burst conjure discourse divergence domination engineer glean grounds individuality maternal paternal premier puzzle realism remedial removed salvage shed tantrum vegetation wicked abject besiege brandish confabulation confection contrive counsel echo ferocity individualism insular lurid parochial portraiture posture remonstrance secular secure tantalizingly""".split())
KEEP={'everyday':['daily'],'flower':['blossom'],'guess':['suppose'],'imagine':['envisage'],'just':['simply','merely'],'only':['simply','merely'],'picture':['image'],'phone':['telephone'],'straight':['directly'],'terrible':['awful'],'too':['also'],'topic':['theme'],'wait':['await'],'besides':['also'],'awful':['terrible','dreadful'],'commitment':['dedication'],'daily':['everyday'],'deeply':['profoundly'],'effect':['outcome'],'expect':['anticipate'],'film':['movie'],'finally':['eventually','ultimately'],'frightening':['fearsome'],'likely':['probable'],'loudly':['loud'],'magic':['magical'],'remote':['distant'],'ruin':['destroy'],'shout':['yell'],'try':['attempt'],'classify':['sort'],'comment':['remark'],'wrong':['incorrect'],'ensure':['guarantee'],'substitute':['backup'],'suddenly':['abruptly'],'infer':['deduce'],'likewise':['similarly'],'opulent':['luxurious'],'placid':['equable']}
# 'alone' (sıfat) için solitary
KEEP['alone']=['solitary']
BAD=set("""bear bull break dry end fair foul fine coarse full ground figure keep let prevent miss new worn middle still sparkling set sink source lead deficit location studio bounce preparation resolution recall issue geographic magnetic numerical verbal organic functional lyric dramatic parental filial nuclear conventional concentration distribution gain reduce claim forfeit advance back ahead following leading free bound host parasite run idle work green ripe dislodge lodge differ equal antonym synonym pro con net gross head foot tail attend hit yield depart stay move succumb survive wax wane align skew predicative attributive prescriptive descriptive elitist egalitarian climactic anticlimactic mystify demystify dehumanize humanize unworldly worldly uncharacteristic characteristic untangled tangled dominant recessive ample meager cash credit debit deposit withdraw flat complain cheer divide negative neutral nephew niece""".split())
import os
WN=os.environ.get("WNDIR","/tmp/wn/node_modules/wordnet-db/dict")
PT={"noun":"n","verb":"v","adj":"a","adv":"r"}
def load_wn():
    syn={};sen=collections.defaultdict(list);ant=collections.defaultdict(list)
    for f,c in (("noun","n"),("verb","v"),("adj","a"),("adv","r")):
        for ln in open(f"{WN}/data.{f}",encoding="utf-8"):
            if ln.startswith("  "):continue
            p=ln.split("|")[0].split();off=p[0];n=int(p[3],16);ws=[p[4+2*i].lower() for i in range(n)]
            syn[(off,c if c!="a" else "a")]=ws
            q=4+2*n;pc=int(p[q]);q+=1
            for i in range(pc):
                sym,toff,tpos,st=p[q:q+4];q+=4
                if sym=="!" and st!="0000":
                    ant[(off,c)].append((int(st[:2],16)-1,toff,"a" if tpos in "as" else tpos,int(st[2:],16)-1))
        for ln in open(f"{WN}/index.{f}",encoding="utf-8"):
            if ln.startswith("  "):continue
            p=ln.split();lem=p[0];pc=int(p[3]);offs=p[6+pc:]
            sen[(lem,c)]=offs
    return syn,sen,ant
SYN,SEN,ANT=load_wn()
PM={"noun":"n","verb":"v","adj":"a","adv":"r"}
def wpos(pos):
    return PM.get(pos) or {"n":"n","v":"v","adj":"a","adv":"r"}.get(pos)
def rank(w,c,off):
    l=SEN.get((w,c),[]);
    try:return l.index(off)
    except ValueError:return 99
def pairs(idx):
    out={}
    for (w,pos),lst in by.items():
        if ' ' in w or not w.isalpha():continue
        c=wpos(pos)
        if not c:continue
        offs=SEN.get((w,c),[])
        for i,off in enumerate(offs[:1]):
            if idx==10:
                for cand in SYN.get((off,c),[]):
                    if cand==w or not cand.isalpha() or len(cand)>14:continue
                    if rank(cand,c,off)>1 or (cand,pos) not in by:continue
                    if not toks(lst[0][3])&toks(by[(cand,pos)][0][3]):continue
                    out.setdefault((w,pos),[])
                    if cand not in out[(w,pos)]:out[(w,pos)].append(cand)
            elif i==0:
                ws=SYN.get((off,c),[])
                for (si,toff,tp,ti) in ANT.get((off,c),[]):
                    tw=SYN.get((toff,tp),[]);
                    if ti<len(tw) and ws[si]==w:
                        cand=tw[ti]
                        if cand.isalpha() and (cand,pos) in by and rank(cand,c,toff)<=1:
                            out.setdefault((w,pos),[]).append(cand)
    return out
def build(idx,fn,flt):
    res={}
    for (w,pos),ss in pairs(idx).items():
        ss=flt(w,ss)
        if not ss: continue
        arr=[]
        for s_ in ss:
            y=by[(s_,pos)][0]; arr.append([s_,sense(y[3])])
        res[f"{w}|{pos}"]=arr
    json.dump(res,open(fn,'w'),ensure_ascii=False,separators=(',',':'));print(fn,len(res))
def fsyn(w,ss):
    if w in DROP: return []
    if w in KEEP: ss=[s for s in ss if s in KEEP[w]]
    return [s for s in ss if s not in DROP]
def fant(w,ss):
    if w in BAD: return []
    ss=[s for s in ss if s not in BAD]
    return ss[:1]
build(10,'data/w/syn.json',fsyn)
build(11,'data/w/ant.json',fant)
