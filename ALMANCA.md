# Almanca sürümü: devir notu (14 Aralık 2026)

Depo: rahimov0/LEXIRACE · Dal: `almanca` (henüz `main` ile birleştirilmedi)

## Kullanıcının kararları
- Kullanıcı Türkçe konuşur; yanıtlar Türkçe.
- Güncel uygulama tamamen bitince `almanca` dalı onunla birleştirilecek. Onay olmadan `main`'e alınmaz.
- İngilizce ve Almanca ayrı seçenek; aynı anda aynı yerde görünmez.
- İlk girişte seçilir, sonra Ayarlar'dan değiştirilir.
- Seri, kelime kartları, ilerleme, her şey dil başına ayrı.
- Almancada A–Z oyunu istenmiyor; Word Match isteniyor.
- Haftalık kullanım limitini tüketmemek için idareli çalış, alt ajan kullanma.

## Yapılanlar
- `de.js`: Almanca veri uyarlama, dil ayrımı, ilk açılış seçimi, Ayarlar düzeni, Word Match havuzu.
- `gramer.js`: her dilde 8 başlık, kısa anlatım ve alıştırma.
- `data/de/`: Almanca kelimeler, eş/zıt anlamlılar, konular (açıklaması `data/de/README.md`).
- `words.js`, `index.html`, `app/build-web.sh`: küçük bağlantı değişiklikleri.
- Almancada çalışanlar: kelime akışı, konular, yolculuk, 4 pratik oyunu, Word Match, gramer.
- Almancada kapalı: A–Z, Düello.
- Günlük ücretsiz hak, Premium ve tema iki dil için ortak. Gramer herkese açık.

## Birleştirirken dikkat
- `main`'i `almanca`ya al, çakışmaları çöz, sonra iki dilde de dene.
- `main`'e yeni bir kullanıcı verisi alanı (`db.x`) ya da dile özel ayar eklendiyse `de.js` içindeki `EMPTY` / `OWN` listelerine ve `backup`'a ekle. Eklenmezse iki dilde karışır.
- Yeni bir ekran İngilizceye özel metin ya da veri kullanıyorsa `LX.de` durumunu ele al.
- Yeni `.js` dosyaları `app/build-web.sh`'a eklenmeli.
- Mevcut ilerlemede var olan kelime kimliklerini (id) asla değiştirme.

## Açık konular
- Telefonda denenmedi (Almanca ses, ilk açılış, dil değiştirme, gerçek hesapla yedek). Yalnızca başsız tarayıcıda, taklit girişle denendi.
- Almanca içerik ve gramer dış kaynakla ya da Almanca bilen biriyle doğrulanmadı.
- İki dilde de seri ve "bildiklerim" (`db.wv`) bulut yedeğine girmiyor (koddan okundu: `slim()`).
- Boşluk doldurma yalnızca kelimenin cümlede aynen geçtiği örnekleri kullanıyor.
