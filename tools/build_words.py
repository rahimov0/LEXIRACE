#!/usr/bin/env python3
"""24k kelime veri tabanını (vocabulary-database/) oyun için küçük seviye dosyalarına çevirir: data/w/<LV>.json
Kullanım: python3 tools/build_words.py <vocabulary-database klasörü>"""
import json,sys,os,collections
src=sys.argv[1]; out=os.path.join(os.path.dirname(__file__),'..','data','w')
os.makedirs(out,exist_ok=True)
d=json.load(open(os.path.join(src,'all-vocabulary.json'),encoding='utf-8'))
FR={'Common':0,'Uncommon':1,'Rare':2,'Very Rare':3}
POS={'noun':'n','verb':'v','adjective':'adj','adverb':'adv','pronoun':'pron','preposition':'prep','determiner':'det','conjunction':'conj','number':'num','modal verb':'modal','auxiliary verb':'aux','interjection':'int','particle':'part'}
by=collections.defaultdict(list)
for x in d:
    by[x['cefr_level']].append([x['id'],x['word'],POS.get(x['part_of_speech'],x['part_of_speech']),x['turkish_meaning'],x['example_sentence'],x['example_translation'],x['pronunciation'] or '',x['category'],FR[x['frequency']],1 if x['level_confidence']=='Verified' else 0,x['synonyms'][:6],x['antonyms'][:4],x['word_family'][:6],x.get('tags') or []])
for lv,a in by.items():
    a.sort(key=lambda r:r[1].lower())
    json.dump(a,open(os.path.join(out,lv+'.json'),'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
    print(lv,len(a),os.path.getsize(os.path.join(out,lv+'.json'))//1024,'KB')
