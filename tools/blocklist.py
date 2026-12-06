#!/usr/bin/env python3
"""Uygunsuz / müstehcen / aşağılayıcı kelimeleri data/w/*.json ve topics.json'dan çıkarır."""
import json,glob,re,sys
BLOCK=set("""sex sexy sexual sexuality sexless breast breasts breastfeed breastfeeding breastplate breaststroke naked nude bum pee
damn damnable damnation cripple retard retardation queer gypsy niggardly niggle dicky tit booby genital vulva testicle sperm penile penis vagina
brothel pimp prostitute prostitution rape rapist molest molestation molester molesting fetish fetishism fetishist erotic erotically eroticism
lust lustful lusty suicide condom porn pornography fuck shit bitch cunt dick cock pussy slut whore bastard asshole arse piss wank twat nipple
horny masturbate orgasm incest paedophile pedophile semen anus scrotum clitoris ejaculate dildo hooker stripper bondage""".split())
if __name__=="__main__":
    n=0
    for f in glob.glob('data/w/[ABC]*.json'):
        rows=json.load(open(f,encoding='utf-8')); k=[r for r in rows if r[1].lower() not in BLOCK and r[0].split('-')[0] not in BLOCK]
        n+=len(rows)-len(k); json.dump(k,open(f,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
    t=json.load(open('data/w/topics.json',encoding='utf-8'))
    print(type(t),list(t)[:3] if isinstance(t,dict) else t[:2])
    print('removed',n)
