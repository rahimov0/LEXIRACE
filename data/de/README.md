# Almanca karşılıklar

`data/w/<seviye>.json` ile aynı sırada; her satır: `[id, almanca, çoğul_veya_geçmiş, örnek_cümle]`

- İsimler artikelle; 2. alan çoğul (ilk anlama ait).
- Fiillerde 2. alan Perfekt (hat/ist + Partizip II).
- Örnek cümle İngilizce örneğin anlamını verir; Türkçesi için `data/w` içindeki çeviri kullanılır.
- Boş alanlar: İngilizceye özgü kayıt ya da o alan gerekmiyor.
- Seviyeler İngilizce listeden gelir, Almanca CEFR seviyesi değildir.
- Makine (Claude) çevirisi; yayından önce Almanca bilen biri örneklem kontrolü yapmalı.

## Durum
- [x] A1 (1164)
- [x] A2 (1411)
- [x] B1 (2461)
- [x] B2 (3137)
- [x] C1 (4724)
- [x] C2 (11522)

## Gözden geçirme (ikinci okuma)
- [x] A1 (1164/1164)
- [x] A2 (1411/1411)
- [x] B1 (2461/2461)
- [x] B2 (3137/3137)
- [x] C1 (4724/4724)
- [x] C2 (11522)

## Oyun listeleri

- `syn.json`: eş anlamlı oyunu, `{kimlik: [[Almanca, Türkçe], ...]}`. Türkçe karşılık ana kelimeninkidir.
- `ant.json`: zıt anlamlı oyunu, aynı biçim. Türkçeleri tek tek yazıldı.

## Kategoriler

- `topics.json`: Almanca kategori listeleri (kimlikler). İngilizce `data/w/topics.json` dosyasından bağımsızdır.
- `extra.json`: havuzda olmayan Almanca kelimeler, `[kimlik, Almanca, çoğul/Perfekt, örnek, Türkçe, örneğin Türkçesi, seviye, tür]`. Kimlikler `de-` ile başlar.
- `topics_text.json`: kategoride tek anlam gösterilecek kelimeler, `{kategori: {kimlik: [Almanca, Türkçe]}}`.
- Tamamlanan kategoriler: yemek, ulasim, is.
