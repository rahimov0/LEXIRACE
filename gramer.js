/* Gramer: kısa anlatım + boşluk doldurma alıştırması. Dil seçimine göre başlıklar. */
(() => {
  /* q: [cümle (___ boşluk), doğru cevap, Türkçesi, neden] */
  const UNITS = {
    en: [{
      id: "be", title: "am / is / are", sub: "“be” fiili: -im, -sin, -dir", opts: ["am", "is", "are"],
      intro: "Türkçedeki “-im, -sin, -dir, -iz” ekleri İngilizcede ayrı bir kelimedir. Hangisini kullanacağını özne belirler.",
      rules: [["I", "am"], ["he · she · it · tek bir kişi ya da şey", "is"], ["you · we · they · birden fazla", "are"]],
      tips: ["Olumsuzda araya “not” gelir: She is not here.", "Soruda fiil başa geçer: Are you ready?"],
      ex: [["I am a student.", "Ben öğrenciyim."], ["The weather is nice.", "Hava güzel."], ["They are at home.", "Onlar evde."]],
      q: [
        ["I ___ from Turkey.", "am", "Ben Türkiye’denim.", "“I” ile her zaman “am”."],
        ["She ___ a teacher.", "is", "O bir öğretmen.", "she → is."],
        ["They ___ very happy.", "are", "Onlar çok mutlu.", "they → are."],
        ["It ___ cold today.", "is", "Bugün hava soğuk.", "it → is."],
        ["You ___ my best friend.", "are", "Sen en iyi arkadaşımsın.", "“you” tek kişi olsa da “are” alır."],
        ["We ___ ready.", "are", "Hazırız.", "we → are."],
        ["He ___ not at work.", "is", "O işte değil.", "he → is; olumsuzluk “not” ile."],
        ["I ___ not tired.", "am", "Yorgun değilim.", "I → am not."],
        ["___ you hungry?", "Are", "Aç mısın?", "Soruda fiil başa gelir: Are you…?"],
        ["___ she your sister?", "Is", "O kız kardeşin mi?", "she → Is she…?"],
        ["My parents ___ in Ankara.", "are", "Annemle babam Ankara’da.", "“parents” çoğul → are."],
        ["The book ___ on the table.", "is", "Kitap masanın üstünde.", "Tek bir şey → is."],
        ["Tom and Anna ___ students.", "are", "Tom ile Anna öğrenci.", "İki kişi → are."],
        ["This coffee ___ too hot.", "is", "Bu kahve çok sıcak.", "Tek bir şey → is."],
        ["The children ___ in the garden.", "are", "Çocuklar bahçede.", "“children” çoğuldur → are."],
        ["Where ___ my keys?", "are", "Anahtarlarım nerede?", "“keys” çoğul → are."],
        ["What time ___ it?", "is", "Saat kaç?", "it → is."],
        ["I ___ 25 years old.", "am", "25 yaşındayım.", "Yaş söylerken de “be” kullanılır."],
        ["His car ___ new.", "is", "Arabası yeni.", "Tek bir şey → is."],
        ["___ we late?", "Are", "Geç mi kaldık?", "we → Are we…?"]
      ]
    }],
    de: [{
      id: "artikel", title: "der / die / das", sub: "İsimlerin artikeli", opts: ["der", "die", "das"],
      intro: "Almancada her ismin bir artikeli vardır. En sağlam yol, kelimeyi artikeliyle birlikte ezberlemek. Bazı ek ve gruplar ise artikeli büyük ölçüde ele verir.",
      rules: [["Günler, aylar, mevsimler · -ig, -ling, -ismus", "der"], ["-ung, -heit, -keit, -schaft, -ion, -tät · -e ile bitenlerin çoğu", "die"], ["-chen, -lein · -um, -ment · isim olmuş fiiller", "das"]],
      tips: ["Çoğulda artikel her zaman “die” olur.", "İstisnalar var: der Käse, der Name, das Auge."],
      ex: [["der Montag", "pazartesi"], ["die Wohnung", "daire"], ["das Mädchen", "kız çocuğu"]],
      q: [
        ["___ Zeitung", "die", "gazete", "-ung ile biten isimler “die”."],
        ["___ Wohnung", "die", "daire, konut", "-ung → die."],
        ["___ Freiheit", "die", "özgürlük", "-heit → die."],
        ["___ Möglichkeit", "die", "imkân", "-keit → die."],
        ["___ Freundschaft", "die", "arkadaşlık", "-schaft → die."],
        ["___ Information", "die", "bilgi", "-ion → die."],
        ["___ Universität", "die", "üniversite", "-tät → die."],
        ["___ Blume", "die", "çiçek", "-e ile bitenlerin çoğu “die”."],
        ["___ Tasche", "die", "çanta", "-e ile bitenlerin çoğu “die”."],
        ["___ Mädchen", "das", "kız çocuğu", "-chen → her zaman “das”."],
        ["___ Brötchen", "das", "küçük ekmek", "-chen → das."],
        ["___ Museum", "das", "müze", "-um → das."],
        ["___ Dokument", "das", "belge", "-ment → çoğunlukla “das”."],
        ["___ Essen", "das", "yemek", "Fiilden gelen isim (essen) → das."],
        ["___ Montag", "der", "pazartesi", "Günler “der”."],
        ["___ Juli", "der", "temmuz", "Aylar “der”."],
        ["___ Winter", "der", "kış", "Mevsimler “der”."],
        ["___ Honig", "der", "bal", "-ig → der."],
        ["___ Schmetterling", "der", "kelebek", "-ling → der."],
        ["___ Tourismus", "der", "turizm", "-ismus → der."],
        ["___ Lehrer", "der", "öğretmen (erkek)", "Erkek kişiler “der”."],
        ["___ Käse", "der", "peynir", "İstisna: -e ile bitse de “der”."],
        ["___ Kind", "das", "çocuk", "Kuralı yok, ezberlenir: das Kind."],
        ["___ Tisch", "der", "masa", "Kuralı yok, ezberlenir: der Tisch."]
      ]
    }]
  };

  const list = () => UNITS[window.LX && LX.de ? "de" : "en"];
  const full = q => q[0].replace("___", q[1]);
  const say = t => { try { window.SPRATE = .85; speak(t, 2) } catch (e) { } };
  const best = () => { const w = (db.wv = db.wv || { known: {}, seen: 0, day: {} }); return (w.gr = w.gr || {}) };
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]] } return a };
  const head = back => `<button class="x" id="grb" aria-label="Geri" style="position:absolute;left:12px;top:12px;width:40px;height:40px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--ink)">${back}</button>`;

  const section = () => `<h2 class="tsec">Gramer</h2><div class="card plist" style="margin-bottom:14px">${list().map(u => `<button class="prow" data-gr="${u.id}"><span class="mi sm">${I("layers", 18)}</span><div class="sx"><b>${u.title}</b><span class="note">${u.sub}${best()[u.id] != null ? ` · en iyi ${best()[u.id]}/10` : ""}</span></div><span class="chev">›</span></button>`).join("")}</div>`;

  function lesson(id) {
    const u = list().find(x => x.id === id); if (!u) return; stop();
    app.innerHTML = `<div class="in tab np">${head("‹")}<h1 class="nph" style="text-align:center">${u.title}</h1><p class="npsub" style="text-align:center">${u.sub}</p>
<div class="card" style="text-align:left"><p style="margin:0 0 12px;line-height:1.5">${u.intro}</p>${u.rules.map(([a, b]) => `<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 0;border-top:1px solid var(--line)"><span>${a}</span><b style="font-size:20px;color:var(--acc)">${b}</b></div>`).join("")}${u.tips.map(t => `<p class="note" style="margin:10px 0 0">${t}</p>`).join("")}</div>
<h2 class="tsec">Örnekler</h2><div class="card plist">${u.ex.map(([a, b]) => `<button class="prow" data-say="${a}"><div class="sx"><b>${a}</b><span class="note">${b}</span></div><span class="mi sm">${I("volume", 16)}</span></button>`).join("")}</div>
<button class="btn cta" id="grgo" style="margin-top:14px">${I("play", 17)}Alıştırma · 10 soru</button></div>`;
    $("#grb").onclick = () => topicsHome();
    app.querySelectorAll("[data-say]").forEach(b => b.onclick = () => say(b.dataset.say));
    $("#grgo").onclick = () => quiz(u, shuf(u.q).slice(0, 10), 0, 0);
    scrollTo(0, 0);
  }

  function quiz(u, qs, i, ok) {
    stop();
    if (i >= qs.length) return done(u, ok, qs.length);
    const q = qs[i], opts = /^___\s/.test(q[0]) && /^[A-Z]/.test(q[1]) ? u.opts.map(o => o[0].toUpperCase() + o.slice(1)) : u.opts;
    app.innerHTML = `<div class="in tab np">${head("✕")}<p class="npsub" style="text-align:center;margin-top:8px">${u.title} · ${i + 1}/${qs.length}</p>
<div class="card" style="text-align:center;padding:28px 16px;margin-top:28px"><p id="grs" style="font-size:26px;line-height:1.35;margin:0">${q[0].replace("___", '<span id="grg" style="color:var(--acc)">_____</span>')}</p><p class="note" style="margin:12px 0 0">${q[2]}</p></div>
<div style="display:flex;gap:10px;margin:16px 0">${opts.map(o => `<button class="ambrow" data-o="${o}" style="flex:1;justify-content:center;margin:0;font-size:19px">${o}</button>`).join("")}</div>
<div id="grf"></div></div>`;
    $("#grb").onclick = () => lesson(u.id);
    const btns = [...app.querySelectorAll("[data-o]")];
    btns.forEach(b => b.onclick = () => {
      if ($("#grn")) return;
      const good = b.dataset.o.toLowerCase() === q[1].toLowerCase();
      btns.forEach(x => { x.disabled = true; if (x.dataset.o.toLowerCase() === q[1].toLowerCase()) x.style.outline = "3px solid #3f9d6a" });
      if (!good) b.style.outline = "3px solid #c4553f";
      try { db.settings.sfx && (good ? sfx.ok() : sfx.bad()) } catch (e) { }
      $("#grg").textContent = q[1];
      $("#grf").innerHTML = `<div class="card" style="text-align:center"><b>${good ? "Doğru" : "Yanlış"}</b><p class="note" style="margin:6px 0 0">${q[3]}</p></div><div style="display:flex;gap:10px;margin-top:10px"><button class="btn alt" id="grl" style="flex:0 0 58px;width:58px;margin:0" aria-label="Dinle">${I("volume", 18)}</button><button class="btn cta" id="grn" style="flex:1;width:auto;margin:0">Devam</button></div>`;
      $("#grl").onclick = () => say(full(q));
      $("#grn").onclick = () => quiz(u, qs, i + 1, ok + (good ? 1 : 0));
    });
  }

  function done(u, ok, n) {
    const B = best(); if (!(B[u.id] >= ok)) B[u.id] = ok; save();
    app.innerHTML = `<div class="in tab np">${head("‹")}<div class="card" style="text-align:center;padding:32px 16px;margin-top:60px"><p class="npsub" style="margin:0">${u.title}</p><h1 class="nph" style="font-size:52px;margin:8px 0">${ok}/${n}</h1><p class="note" style="margin:0">${ok === n ? "Hepsi doğru." : ok >= n * .7 ? "İyi gidiyor, bir tur daha dene." : "Anlatıma bir daha göz at, sonra tekrar dene."}</p></div>
<button class="btn cta" id="gra" style="margin-top:16px">Tekrar</button><button class="btn alt" id="gre" style="margin-top:10px">Anlatıma dön</button></div>`;
    $("#grb").onclick = () => topicsHome();
    $("#gra").onclick = () => quiz(u, shuf(u.q).slice(0, 10), 0, 0);
    $("#gre").onclick = () => lesson(u.id);
  }

  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-gr]"); if (b) lesson(b.dataset.gr) });
  window.GR = { section, lesson, UNITS };
})();
