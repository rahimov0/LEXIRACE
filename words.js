/* LexiRace – Kelimeler sekmesi (tam ekran kart akışı + ambiyans), Konular ve Yolculuk ekranları.
   index.html'deki global değişkenleri (app, db, ACC, I, speak, sheet, save, esc, nav, bindNav, gateView, stop, menu, settings, review, $ ...) kullanır. */
(function () {
  const LVS = ["A1", "A2", "B1", "B2", "C1", "C2"], LGN = ["Beginner", "Intermediate", "Advanced"], lgi = lv => Math.max(0, Math.floor(LVS.indexOf(lv) / 2)), lgn = lv => LGN[lgi(lv)], lgKey = lv => "G" + lgi(lv); window.lgn = lgn; window.LGN = LGN;
  const POS = { n: "isim", v: "fiil", adj: "sıfat", adv: "zarf", pron: "zamir", prep: "edat", det: "belirteç", conj: "bağlaç", num: "sayı", modal: "kip fiili", aux: "yardımcı fiil", int: "ünlem", part: "parçacık" };
  const FRQ = ["Çok yaygın", "Yaygın", "Nadir", "Çok nadir"];
  const CATTR = { "Actions & Activities": "Eylemler", "Animals": "Hayvanlar", "Architecture": "Mimari", "Art": "Sanat", "Astronomy": "Astronomi", "Biology": "Biyoloji", "Body & Physical Actions": "Beden hareketleri", "Business": "İş dünyası", "Change": "Değişim", "Chemistry": "Kimya", "Communication & Language": "İletişim ve dil", "Competition & Conflict": "Rekabet ve çatışma", "Creating & Making": "Yapma ve üretme", "Descriptive Adjectives": "Tanımlayıcı sıfatlar", "Earth Science": "Yer bilimi", "Eating & Consumption": "Yeme içme", "Economics & Finance": "Ekonomi ve finans", "Emotions & Feelings": "Duygular", "Events": "Olaylar", "Food & Drink": "Yiyecek ve içecek", "General": "Genel", "Grammar & Function Words": "Dil bilgisi sözcükleri", "Groups & Organizations": "Grup ve kuruluşlar", "History": "Tarih", "Human Body": "İnsan vücudu", "Interjections": "Ünlemler", "Law": "Hukuk", "Linguistics": "Dil bilimi", "Literature": "Edebiyat", "Manner & Degree": "Biçim ve derece", "Mathematics": "Matematik", "Medicine & Health": "Tıp ve sağlık", "Military": "Askerlik", "Mind & Knowledge": "Zihin ve bilgi", "Money & Possessions": "Para ve mülkiyet", "Motives & Goals": "Amaç ve güdü", "Movement": "Hareket", "Music": "Müzik", "Natural Phenomena": "Doğa olayları", "Nature & Environment": "Doğa ve çevre", "Nature & Natural Objects": "Doğal nesneler", "Numbers": "Sayılar", "Objects & Artifacts": "Nesneler", "People & Roles": "İnsanlar ve roller", "Perception & Senses": "Duyular", "Philosophy": "Felsefe", "Physical Contact": "Fiziksel temas", "Physics": "Fizik", "Places & Locations": "Yerler", "Plants": "Bitkiler", "Politics": "Siyaset", "Processes": "Süreçler", "Psychology": "Psikoloji", "Qualities & Attributes": "Nitelikler", "Quantities & Measurement": "Nicelik ve ölçü", "Relations": "İlişkiler", "Religion": "Din", "Shapes": "Şekiller", "Social Life": "Sosyal yaşam", "Sociology": "Sosyoloji", "Sports": "Spor", "States & Conditions": "Durumlar", "States & Existence": "Varlık ve durum", "Substances & Materials": "Madde ve malzeme", "Technology & Computing": "Teknoloji", "Thinking & Knowledge": "Düşünce", "Time": "Zaman", "Weather": "Hava durumu" };
  const THEMES = [
    ["Aile ve insanlar", "#c9746a", "aile"], ["Vücut ve sağlık", "#b8697f", "vucut"], ["Yiyecek ve içecek", "#c98f4a", "yemek"], ["Ev ve eşyalar", "#a58468", "ev"],
    ["Giyim ve moda", "#c06fa0", "giyim"], ["Okul ve eğitim", "#6c8cc4", "okul"], ["İş ve meslekler", "#7f8fa0", "is"], ["Seyahat ve ulaşım", "#4b9db5", "ulasim"],
    ["Doğa ve hava", "#4f9a7a", "doga", ["Plants", "Nature & Natural Objects"]], ["Hayvanlar", "#5f9c5f", "hayvan", ["Animals"]], ["Alışveriş ve para", "#d0a24a", "alisveris"], ["Teknoloji", "#4f7fb0", "teknoloji"],
    ["Spor ve hobiler", "#c8744a", "spor"], ["Duygular", "#c9566a", "duygu"], ["Toplum ve hukuk", "#8a78c4", "toplum"], ["Zaman ve sayılar", "#8f8f8f", "zaman"],
    ["Bilim", "#4b9db5", "", ["Physics", "Chemistry", "Mathematics", "Astronomy", "Biology", "Earth Science"]], ["Sanat ve kültür", "#b05f9a", "", ["Art", "Music", "Literature", "Architecture", "Religion", "Philosophy", "Linguistics"]],
    ["Eylemler", "#5f9c5f", "", ["Actions & Activities", "Movement"]], ["Sıfatlar", "#7f8fa0", "", ["Descriptive Adjectives", "Qualities & Attributes"]],
  ];
  const IC = {
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.6" r=".6" fill="currentColor"/>',
    share: '<path d="M12 15V3"/><path d="M8 7l4-4 4 4"/><path d="M5 11v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8"/>',
    heart: '<path d="M20.8 5.6a5.2 5.2 0 0 0-7.4 0L12 7l-1.4-1.4a5.2 5.2 0 0 0-7.4 7.4L12 21.8l8.8-8.8a5.2 5.2 0 0 0 0-7.4Z"/>',
    mark: '<path d="M6 3h12v18l-6-4.5L6 21Z"/>',
    spk: '<path d="M11 5 6 9H3v6h3l5 4Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/>',
    wave: '<path d="M2 8c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/><path d="M2 13c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/><path d="M2 18c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', chev: '<path d="M6 9l6 6 6-6"/>', back: '<path d="M15 5l-7 7 7 7"/>', check: '<path d="M5 12l5 5L20 7"/>',
    map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2Z"/><path d="M9 4v14"/><path d="M15 6v14"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>', cap: '<path d="M2 9l10-5 10 5-10 5Z"/><path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-7 8-7s8 3 8 7"/>',
  };
  const ic = (n, s = 22, f) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="${f ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
  window.WIC = ic;

  /* ---- stil ---- */
  const css = `
@font-face{font-family:Cormorant;font-weight:600;font-display:swap;src:url(fonts/cormorant-garamond-latin-ext-600-normal.woff2) format("woff2");unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF}
@font-face{font-family:Cormorant;font-weight:600;font-display:swap;src:url(fonts/cormorant-garamond-latin-600-normal.woff2) format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
#wv{position:fixed;left:50%;top:var(--ad-top,0px);transform:translateX(-50%);width:100%;max-width:460px;height:calc(100dvh - var(--ad-top,0px));z-index:5;overflow:hidden;color:#fff;background:#14110f}
#wv .ambcv{position:absolute;inset:0;width:100%;height:100%;z-index:0;filter:blur(.6px) saturate(1.04)}
#wv .scrim{position:absolute;inset:0;z-index:1;pointer-events:none;background:radial-gradient(ellipse at 50% 46%,rgba(0,0,0,.34),rgba(0,0,0,0) 62%),linear-gradient(180deg,rgba(0,0,0,.28),rgba(0,0,0,0) 22%,rgba(0,0,0,0) 70%,rgba(0,0,0,.4))}
#wv .wtop{position:absolute;left:0;right:0;top:0;z-index:4;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:calc(12px + env(safe-area-inset-top,0px)) 14px 0;pointer-events:none}
#wv .wtop>*{pointer-events:auto}
.glassb{display:inline-flex;align-items:center;gap:7px;height:42px;padding:0 14px;border-radius:21px;border:1px solid rgba(255,255,255,.18);background:rgba(20,24,28,.34);color:#fff;font:600 13.5px Inter,sans-serif;-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);cursor:pointer}
.glassb.sq{width:42px;padding:0;justify-content:center}
.wfeed{position:absolute;inset:0;z-index:2;overflow-y:auto;scroll-snap-type:y mandatory;scrollbar-width:none;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}.wfeed::-webkit-scrollbar{display:none}
.wc{height:100dvh;scroll-snap-align:start;scroll-snap-stop:always;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 26px 84px}
.wbr{margin-top:26px;display:flex;align-items:center;justify-content:center;gap:7px;opacity:.5;font:600 13px Cormorant,Georgia,serif;letter-spacing:.5px;color:#f3ede5}.wbr img{width:20px;height:20px;border-radius:5px}.wbr b{color:var(--acc);font-weight:600}.wc{position:relative}.wc .ww{font:600 clamp(48px,15vw,68px)/1 Cormorant,Outfit,Georgia,serif;margin:0 0 14px;letter-spacing:-.01em;text-shadow:0 2px 22px rgba(0,0,0,.45);word-break:break-word}
.wipa{display:inline-flex;align-items:center;gap:9px;height:38px;padding:0 15px;border-radius:19px;border:1px solid rgba(255,255,255,.2);background:rgba(20,24,28,.3);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);color:#fff;font:500 16px Inter,sans-serif;cursor:pointer}
.wmean{margin:22px 0 0;font:500 19px/1.4 Inter,sans-serif;text-shadow:0 1px 14px rgba(0,0,0,.55)}.wmean i{font-style:normal;opacity:.78;margin-right:6px;font-weight:500}
.we{margin:16px 6px 0;font:400 15px/1.45 Inter,sans-serif;opacity:.9;text-shadow:0 1px 12px rgba(0,0,0,.6);cursor:pointer}.we em{display:block;font-style:normal;opacity:.7;font-size:13.5px;margin-top:5px;max-height:0;overflow:hidden;transition:max-height .3s}.we.o em{max-height:60px}
.wact{display:flex;gap:16px;margin-top:30px}.wact button{width:56px;height:56px;border-radius:50%;border:1px solid rgba(255,255,255,.16);background:rgba(20,24,28,.32);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);color:#fff;display:grid;place-items:center;cursor:pointer}.wact button.kn.on{color:#8be0a8;border-color:rgba(139,224,168,.6);background:rgba(40,90,60,.45)}.wact button.mk.on{color:#ffd37a}
.whint{position:absolute;left:0;right:0;bottom:calc(98px + env(safe-area-inset-bottom,0px));z-index:3;text-align:center;font:500 12px Inter,sans-serif;color:rgba(255,255,255,.7);pointer-events:none;animation:hint 2.2s ease-in-out infinite}@keyframes hint{50%{transform:translateY(-5px);opacity:.4}}
.wload{position:absolute;inset:0;z-index:2;display:grid;place-items:center;font:500 14px Inter,sans-serif;color:rgba(255,255,255,.8)}
.nav.glass{background:rgba(18,22,26,.38);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);border-top:0;z-index:12}.nav.glass button{color:rgba(255,255,255,.72)}.nav.glass .on{color:#fff}
.ambrow{display:flex;align-items:center;gap:12px;width:100%;padding:10px;border-radius:14px;border:1px solid var(--line);background:var(--card);color:var(--ink);margin-bottom:8px;cursor:pointer;text-align:left;font:600 14.5px Inter,sans-serif}.ambrow.on{border-color:var(--acc)}.ambrow .sw2{width:46px;height:46px;border-radius:12px;flex:none}.ambrow small{display:block;font:500 12px Inter,sans-serif;color:var(--mut);margin-top:2px}.ambrow .ck{margin-left:auto;color:var(--acc)}
.ambvol{display:flex;align-items:center;gap:12px;margin:6px 0 14px}.ambvol input{flex:1;accent-color:var(--acc)}
.wchips{display:flex;flex-wrap:wrap;gap:7px;margin:6px 0 12px}.wchip{padding:6px 12px;border-radius:14px;border:1px solid var(--line);background:var(--grey);font:600 12.5px Inter,sans-serif;color:var(--ink)}.wchip.a{background:color-mix(in srgb,var(--acc) 16%,var(--card));border-color:color-mix(in srgb,var(--acc) 40%,var(--line))}
.wdh{font:600 40px/1.05 Cormorant,Georgia,serif;margin:2px 0 4px;text-align:center}.dp{display:flex;justify-content:center;margin:6px 0 10px}.dm{text-align:center;font:500 16.5px/1.4 Inter,sans-serif}.dsec{margin:18px 0 6px;font:600 11px Inter,sans-serif;letter-spacing:1.4px;text-transform:uppercase;color:var(--mut)}.dex{font:400 15px/1.45 Inter,sans-serif;margin:0 0 8px}.dex em{display:block;font-style:normal;color:var(--mut);font-size:13.5px}
.dsp{display:inline-grid;place-items:center;width:34px;height:34px;border-radius:50%;border:1px solid var(--line);background:var(--grey);color:var(--acc);cursor:pointer}
.jv{position:fixed;left:0;right:0;bottom:0;top:calc(env(safe-area-inset-top,0px) + var(--ad-top,0px));overflow-y:auto;overflow-x:hidden;padding:10px 0 250px;background:radial-gradient(120% 70% at 50% 0%,#2a2520 0,#1b1815 62%);-webkit-overflow-scrolling:touch}
.jtop{display:flex;justify-content:space-between;align-items:center;padding:0 16px}.jprog{font:600 12.5px Inter,sans-serif;color:var(--mut)}
.jhead{display:flex;align-items:center;justify-content:space-between;gap:4px;padding:14px 10px 0;text-align:center}.jhead>div{flex:1;min-width:0}
.jar{flex:none;width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:#fff;display:flex;align-items:center;justify-content:center}.jar:disabled{opacity:.25}
.jeb{font:600 12px Inter,sans-serif;letter-spacing:3px;color:rgba(255,255,255,.55)}.jh1{font:600 26px/1.12 Cormorant,Georgia,serif;margin:6px 0 4px;color:#f3ede5}.jsam{font:500 12.5px Inter,sans-serif;color:var(--mut)}
.jmap{margin:2px auto 0;max-width:340px;padding:0 6px}.jsvg{width:100%;height:auto;display:block;overflow:visible}.jt{cursor:pointer}.jt:active{opacity:.85}
.jring{animation:jp 2.2s ease-in-out infinite}@keyframes jp{50%{opacity:.25}}.jav{animation:jb 2.4s ease-in-out infinite}@keyframes jb{50%{transform:translateY(-5px)}}
.jcard{position:fixed;left:12px;right:12px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:11;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 16px 16px 18px;border-radius:26px;background:rgba(48,43,38,.82);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);border:1px solid rgba(255,255,255,.12);box-shadow:0 8px 30px rgba(0,0,0,.35)}
.jct{font:600 24px/1.15 Cormorant,Georgia,serif;margin:4px 0 2px}.jcd{font:500 13px Inter,sans-serif;color:var(--mut)}.jplay{flex:none;padding:13px 24px;border-radius:20px;border:0;background:var(--acc);color:var(--accd);font:700 16px Outfit,Inter,sans-serif;box-shadow:0 4px 0 #8c5a1f}.jplay:disabled{background:#4a433b;color:#8b8379;box-shadow:none}.jplay:active{transform:translateY(2px);box-shadow:0 2px 0 #8c5a1f}
/* ---- genel görünüm: tüm ekranlar aynı dilde ---- */
.in .card,.ov .card{background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.08);border-radius:20px}
.sheet{background:rgba(30,26,22,.94)!important;-webkit-backdrop-filter:blur(22px);backdrop-filter:blur(22px);border:1px solid rgba(255,255,255,.1);border-bottom:0;border-radius:28px 28px 0 0!important}
.sheet .shh b{font:700 18px Inter,sans-serif}
.seg,.segc{background:rgba(255,255,255,.04)!important;border-radius:18px!important;padding:4px!important;border:1px solid rgba(255,255,255,.07)}
.seg .btn,.segc .btn,.segc button,.seg button{border-radius:14px!important}
.btn:not(.alt):not(.gb){border-radius:16px;box-shadow:0 3px 0 rgba(140,90,31,.9)}.btn:not(.alt):not(.gb):active{transform:translateY(2px);box-shadow:0 1px 0 rgba(140,90,31,.9)}
.btn.alt{border-radius:16px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1)}
.pill{background:rgba(255,255,255,.06)!important;border:1px solid rgba(255,255,255,.1)!important;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
.ibtn{background:rgba(255,255,255,.06)!important;border:1px solid rgba(255,255,255,.1)!important}
#stage .def{font:600 25px/1.22 Cormorant,Georgia,serif;letter-spacing:.1px}#stage .big{font-family:Cormorant,Georgia,serif;font-weight:600}
#stage .abc span{font-family:Inter,sans-serif}
.intro .card .mi.lg{display:none}.intro .card{padding:28px 20px;text-align:center}.intro h2{font:600 34px/1.1 Cormorant,Georgia,serif;margin:0 0 10px}
.in h1:not(.nph):not(.jh1):not(.wdh){font-family:Cormorant,Georgia,serif;font-weight:600}
body{background:radial-gradient(120% 70% at 50% 0%,#2a2520 0,#1b1815 62%) fixed,#1b1815}
.dtl{display:grid;grid-template-columns:1fr 1fr;gap:10px}.dt{display:flex;flex-direction:column;align-items:flex-start;gap:3px;padding:14px;border-radius:20px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.035);color:var(--ink);text-align:left;cursor:pointer}.dt b{font:600 22px/1.1 Cormorant,Georgia,serif}.dt small{color:var(--mut);font:500 12px Inter,sans-serif}.dti{width:40px;height:40px;border-radius:14px;background:rgba(255,255,255,.07);display:flex;align-items:center;justify-content:center;color:var(--acc);margin-bottom:6px}
.dt.on{border-color:var(--acc);background:linear-gradient(160deg,rgba(212,154,78,.18),rgba(255,255,255,.03));box-shadow:0 0 0 1px rgba(212,154,78,.4) inset}
.dch{display:flex;gap:8px}.dch button{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:12px 6px;border-radius:16px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.035);color:var(--ink);cursor:pointer;font:600 14px Inter,sans-serif}.dch button b{font:700 16px Outfit,Inter,sans-serif}.dch button small{font-size:11px;opacity:.65}
.dch button.on{border-color:var(--acc);background:rgba(212,154,78,.16);color:#fff}
.t-duel{--ta:#d49a4e;--tx:#1b1206}.t-duel .btn:not(.alt){background:var(--acc);color:var(--accd)}.t-duel .dnote{margin:10px 2px 14px;font-size:12.5px;color:var(--mut);line-height:1.5}.t-duel #dq{margin:6px 0 4px;padding:16px;font-size:16px}.t-duel .joinc input{border-radius:14px}
.hdr>.tag,.ahero>.tag{display:none}.hdr .lk,.ahero .alk{height:190px!important;width:auto!important;max-width:100%}.agrid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.agrid.two{grid-template-columns:1fr 1fr}.tsec{font:600 24px Cormorant,Georgia,serif!important;letter-spacing:0!important;text-transform:none!important;margin:24px 2px 10px!important;color:#f3ede5}
.at{position:relative;display:flex;flex-direction:column;align-items:flex-start;padding:8px 10px 11px;border-radius:22px;border:1.5px solid rgba(255,255,255,.1);background:linear-gradient(170deg,rgba(255,255,255,.07),rgba(255,255,255,.02));color:#f3ede5;text-align:left;cursor:pointer;box-shadow:0 4px 0 rgba(0,0,0,.35);min-width:0}.at:active{transform:translateY(2px);box-shadow:0 2px 0 rgba(0,0,0,.35)}
.ata{display:block;width:100%}.ata svg{display:block;width:100%;height:auto}.at b{font:700 13.5px/1.2 Outfit,Inter,sans-serif;margin-top:2px}.at small{font:500 11px Inter,sans-serif;color:var(--mut);margin-top:2px}
.phero{border-radius:26px;padding:16px;border:1.5px solid rgba(255,255,255,.1);background:linear-gradient(160deg,rgba(212,154,78,.2),rgba(255,255,255,.03) 70%);box-shadow:0 4px 0 rgba(0,0,0,.35)}.pht{display:flex;justify-content:space-between;align-items:center;gap:8px}.phh{font:600 34px/1.05 Cormorant,Georgia,serif;margin:4px 0}.pha{width:118px;flex:none;margin:-8px -4px -10px 0}.pha svg{width:100%;display:block}
.plv{margin:12px 0 10px}.plv button{padding:9px 2px}.plv small{font-size:9.5px!important}.pmini{display:flex;justify-content:space-between;font:500 12px Inter,sans-serif;color:var(--mut);margin:6px 2px 10px}.pmini b{color:#f3ede5;font:700 15px Outfit,Inter,sans-serif;margin-right:3px}
.phero .btn{margin-top:6px}.at.big{padding:10px 12px 13px}.at.big b{font-size:15px}
.jsl{display:flex;justify-content:center;gap:7px;margin:4px 0 18px;flex-wrap:wrap}.js{width:40px;height:50px;border-radius:12px;border:2px dashed rgba(255,255,255,.25);background:rgba(255,255,255,.04);color:#f3ede5;font:700 24px Outfit,Inter,sans-serif;display:flex;align-items:center;justify-content:center;padding:0;text-transform:lowercase}
.js.fx{border:2px solid var(--acc);background:rgba(212,154,78,.18);color:var(--acc);text-transform:none}.js.on{border:2px solid rgba(255,255,255,.4);background:rgba(255,255,255,.1)}.js.ok{border-color:#5ba680!important;background:rgba(91,166,128,.2)!important}.js.bad{border-color:#cf6a58!important;background:rgba(207,106,88,.18)!important;animation:shk .35s}@keyframes shk{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
.jbk{display:flex;justify-content:center;gap:9px;flex-wrap:wrap;margin:6px 0 10px}.jk{width:48px;height:54px;border-radius:14px;border:1.5px solid rgba(255,255,255,.14);background:linear-gradient(170deg,rgba(255,255,255,.1),rgba(255,255,255,.03));color:#f3ede5;font:700 25px Outfit,Inter,sans-serif;box-shadow:0 3px 0 rgba(0,0,0,.4);text-transform:lowercase}.jk:active{transform:translateY(2px);box-shadow:0 1px 0 rgba(0,0,0,.4)}.jk:disabled{opacity:.18;box-shadow:none}
.sset .pcard{display:none}.pfx{display:flex;align-items:center;gap:14px;padding:14px 16px!important;text-align:left}.pfx .avb{margin:0;flex:none;width:60px;height:60px;border:2px solid var(--acc);box-shadow:none}.pfx .avi{font-size:32px}.pfx .avp{width:22px;height:22px;right:-4px;bottom:-4px;border-width:2px}.pfx .avp svg{width:11px;height:11px}.pfx h3{margin:0}.pfx .note{margin:2px 0 0}.pstreak{padding:18px 16px 14px}.psh{display:flex;justify-content:space-between;align-items:center}.psn{font:700 60px/1 Outfit,Inter,sans-serif;color:var(--acc)}.psl{font:500 13px Inter;color:var(--mut);margin-top:2px}.psa{width:96px;height:96px}.psa svg{transform-origin:50% 88%;animation:fire 1.5s ease-in-out infinite}@keyframes fire{0%,100%{transform:scale(1,1) rotate(0)}25%{transform:scale(1.05,.96) rotate(-2.5deg)}50%{transform:scale(.96,1.07) rotate(1.5deg)}75%{transform:scale(1.04,.98) rotate(2.5deg)}}.psa svg{width:100%;height:100%}
.wkr{display:flex;justify-content:space-between;margin-top:12px}.wkd{display:flex;flex-direction:column;align-items:center;gap:6px;font:600 11px Inter;color:var(--mut)}.wkd i{width:34px;height:34px;border-radius:50%;border:1.5px dashed rgba(255,255,255,.22);display:flex;align-items:center;justify-content:center}.wkd.on i{background:radial-gradient(circle,rgba(232,169,58,.34),rgba(232,169,58,.1) 70%);border:none;box-shadow:0 0 14px rgba(232,169,58,.3)}.wkd.fz i{border:1.5px solid rgba(159,216,255,.55);background:rgba(159,216,255,.12)}.wkd.cur span{color:var(--acc)}
.ptest{display:flex;align-items:center;gap:12px;width:100%;margin-top:12px;text-align:left;color:inherit}.pta{width:64px;height:64px}.pta svg{width:100%;height:100%}.ptx{flex:1;display:flex;flex-direction:column;gap:2px}.ptx b{font:600 17px Inter}.ptx span{font:400 13px Inter;color:var(--mut)}
.pgear{position:absolute;right:16px;top:14px;width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--ink);display:flex;align-items:center;justify-content:center}
.shov{position:fixed;inset:0;z-index:9999;background:rgba(10,8,6,.96);display:flex;flex-direction:column;align-items:center;padding:calc(env(safe-area-inset-top) + 14px) 18px calc(env(safe-area-inset-bottom) + 16px);gap:16px;animation:fi .2s ease}.shx{align-self:flex-start;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.08);color:#f3ede5;font-size:18px}.shp{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;width:100%}.shp img{max-height:100%;max-width:min(100%,380px);border-radius:26px;box-shadow:0 20px 60px rgba(0,0,0,.6);border:1px solid rgba(255,255,255,.12)}.shl{color:var(--mut);font:500 15px Inter}.shg{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;width:100%;max-width:420px}.sha{display:flex;flex-direction:column;align-items:center;gap:8px;color:#f3ede5;background:none;border:0;padding:0}.sha span{width:62px;height:62px;border-radius:50%;background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.14);display:flex;align-items:center;justify-content:center}.sha:first-child span{background:var(--acc);color:#1b1206;border:0}.sha b{font:500 12px Inter;text-align:center}
.rv{display:flex;gap:12px;align-items:center;text-align:left;padding:13px 14px;margin:8px 0;border:1px solid var(--line);border-radius:16px;background:rgba(255,255,255,.03)}.rv.ok{border-color:#5ba680;background:rgba(91,166,128,.10)}.rv.bad{border-color:#cf6a58;background:rgba(207,106,88,.10)}.rv .rt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.rv .rt b{font:600 17px Inter;color:var(--ink)}.rv .rt i{font:400 13px Inter;color:var(--acc);font-style:normal}.rv .rt span{font:400 13.5px/1.35 Inter;color:var(--mut)}.rsp{flex:none;width:40px;height:40px;border-radius:50%;border:1px solid var(--line);background:var(--grey);color:var(--acc);display:flex;align-items:center;justify-content:center}
.at .fr{display:block;margin-top:8px;font:600 11px Inter;color:var(--acc);font-style:normal;letter-spacing:.02em}.at .fr.z{color:var(--mut)}
.rvw{position:relative}.rvw .bk{position:absolute;left:12px;top:12px;width:40px;height:40px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--ink)}
.rvw .stage{height:340px}.rvw .face{background:linear-gradient(160deg,rgba(255,255,255,.07),rgba(255,255,255,.02)),#1d1812;border:1px solid var(--line);border-radius:26px;backdrop-filter:blur(6px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:26px 22px;text-align:center}
.rvw .face .w,.rvw .face .rw{font:500 46px/1.05 Cormorant,Georgia,serif;color:var(--ink)}.rvw .face .rw{font-size:26px;color:var(--acc)}.rvw .rip{font:400 16px Inter;color:var(--acc)}
.rvw .face .x{font:500 24px/1.3 Cormorant,Georgia,serif;color:var(--ink)}.rvw .rex{font:italic 400 14.5px/1.45 Cormorant,Georgia,serif;color:var(--mut);max-width:290px}
.rvw .face .chip{position:absolute;top:16px;left:16px}.rvw .face .ib{margin-top:6px}.rdel{display:flex;align-items:center;gap:6px;margin:2px auto 10px;background:none;border:0;color:var(--mut);font:500 12.5px Inter}
.sheet .note a{color:var(--acc)}
.in>.x.bk{position:absolute;left:12px;top:12px;width:40px;height:40px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--ink);z-index:2}
.pwban{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;margin:14px 0 4px;padding:18px 18px;border-radius:22px;border:1px solid #2a1c0c;background:linear-gradient(150deg,#e2a85a,#c98a3e);color:#1d1308;text-align:left;box-shadow:0 5px 0 #7a5121}
.pwban b{display:block;font:600 21px/1.15 Cormorant,Georgia,serif}.pwban span{display:block;font:500 13px/1.35 Inter;margin-top:5px;opacity:.85}.pwban i{flex:none;opacity:.85;font-style:normal}
.pwv{position:fixed;inset:0;z-index:9999;background:#16120d;display:flex;flex-direction:column;padding:calc(max(env(safe-area-inset-top),18px) + var(--ad-top,0px)) 22px max(env(safe-area-inset-bottom),18px);overflow:auto}
.pwx{width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--mut);font-size:16px;flex:none}
.pwv h1{font:600 34px/1.1 Cormorant,Georgia,serif;text-align:center;margin:26px 0 6px;color:var(--ink)}.pws{text-align:center;color:var(--mut);font:400 16px Inter;margin:0 0 30px}
.pwt{display:flex;flex-direction:column;gap:0;padding:0 4px}.pws1{display:flex;gap:16px;align-items:flex-start;position:relative;padding-bottom:26px}
.pws1:not(.last)::before{content:"";position:absolute;left:21px;top:44px;bottom:-2px;width:3px;background:#c98a3e;opacity:.7}
.pwc{flex:none;width:44px;height:44px;border-radius:50%;border:3px solid #c98a3e;display:flex;align-items:center;justify-content:center;color:#e2a85a;background:#16120d}.pwc.f{background:#d49a4e;color:#1d1308}
.pws1 b{display:block;font:600 18px/1.25 Inter;color:var(--ink)}.pws1 small{display:block;font:400 14.5px/1.4 Inter;color:var(--mut);margin-top:3px}.pws1.d b{color:var(--mut)}
.pwb{margin-top:auto;padding-top:18px}.pwr{display:flex;align-items:center;justify-content:space-between;padding:14px 18px;border-radius:20px;background:var(--card);margin-bottom:14px;font:500 16px Inter;color:var(--ink)}
.pwl{display:flex;justify-content:center;gap:4px;margin-top:14px}.pwl button{border:0;background:var(--card);color:var(--mut);font:500 11.5px Inter;padding:9px 9px;border-radius:999px;white-space:nowrap}
.wlk{position:relative;height:100dvh;scroll-snap-align:start;display:flex;align-items:center;justify-content:center;overflow:hidden}
.wlb{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;filter:blur(16px);opacity:.7;text-align:center;padding:0 24px}
.wlo{position:relative;z-index:2;width:min(340px,calc(100% - 44px));text-align:center;padding:30px 24px 22px;border-radius:30px;background:linear-gradient(170deg,rgba(226,168,90,.16),rgba(20,16,12,.62) 55%);border:1px solid rgba(226,168,90,.28);backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);display:flex;flex-direction:column;align-items:center;gap:12px;box-shadow:0 20px 60px rgba(0,0,0,.45)}
.wlc{width:64px;height:64px;border-radius:50%;display:grid;place-items:center;color:#1b1206;background:linear-gradient(160deg,#f0b866,#d49a4e);box-shadow:0 0 0 8px rgba(240,184,102,.14),0 8px 24px rgba(212,154,78,.4);font-style:normal;margin-bottom:4px}
.wlo h2{font:600 28px Cormorant,Georgia,serif;margin:0;color:#f8f1e4}.wln{margin:0;font:400 14px/1.4 Inter;color:rgba(248,241,228,.75)}.wln b{color:#f0b866;font-weight:600}
.wlu{list-style:none;margin:4px 0 6px;padding:0;display:flex;flex-direction:column;gap:9px;text-align:left;width:100%}.wlu li{display:flex;align-items:center;gap:10px;font:500 14px Inter;color:#f3ede5}.wlu li svg{flex:none;color:#f0b866;background:rgba(240,184,102,.14);border-radius:50%;padding:3px;width:22px;height:22px}
.wlo .cta{width:100%}.wlo small{font:400 11.5px/1.45 Inter;color:rgba(248,241,228,.55)}.wlbk{background:none;border:0;color:rgba(248,241,228,.8);font:500 14px Inter;padding:8px 12px}
.at.plk{position:relative}.at .lkb{position:absolute;right:12px;top:12px;color:var(--mut);opacity:.9;font-style:normal}
.pmw{display:block;width:100%;text-align:left;background:none;border:0;padding:0;margin-bottom:6px}
.pmc{padding:16px 18px;border-radius:22px;border:1px solid var(--line);background:linear-gradient(160deg,rgba(226,168,90,.14),rgba(255,255,255,.02)),var(--card)}
.pmh{display:flex;justify-content:space-between;align-items:center}.pmh b{font:600 20px Cormorant,Georgia,serif;color:var(--ink)}.pmh span{font:600 11.5px Inter;color:var(--acc);border:1px solid var(--line);border-radius:999px;padding:4px 10px}
.pmb{height:10px;border-radius:999px;background:rgba(255,255,255,.08);margin:14px 0 10px;overflow:hidden}.pmb i{display:block;height:100%;border-radius:999px;transition:width .5s}.pmb i.lo{animation:pmp 1.6s ease-in-out infinite}@keyframes pmp{50%{opacity:.55}}
.pmt{display:flex;flex-direction:column;gap:2px}.pmt b{font:600 15px Inter}.pmt span{font:400 13px Inter;color:var(--mut)}
.pk{max-height:58vh;overflow:auto}.pkr.on b{color:var(--acc)}
.pbn{margin:0 0 16px;padding:0 0 0 18px;display:grid;gap:8px;font:400 14.5px/1.4 Inter;color:var(--ink)}.pbn li::marker{color:var(--acc)}
.mrow.ok b{color:#6fc59a}.mrow.src{border-bottom:1px dashed var(--line);margin-bottom:4px;padding-bottom:8px}.mrow.src b{color:var(--acc)}
.np{padding-top:8px}.nph{font:600 38px/1.05 Cormorant,Georgia,serif;margin:6px 2px 2px}.npsub{margin:0 2px 16px;color:var(--mut);font-size:13.5px}
.np .card{background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.08);border-radius:20px;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
.np h2{font:600 11px Inter,sans-serif;letter-spacing:1.8px;margin:22px 4px 8px}.np .btn:not(.alt){border-radius:14px}.np .btn.alt{border-radius:14px}
.np .gcard.hero{background:linear-gradient(160deg,rgba(212,154,78,.16),rgba(255,255,255,.03))}.np .gcard h3,.np .gcard b{font-family:Cormorant,Georgia,serif;font-weight:600}
.np .pcard h3{font:600 26px Cormorant,Georgia,serif}
.tpg h1{font:600 34px/1.05 Cormorant,Georgia,serif;margin:6px 2px 14px}.tgrid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.tt{position:relative;overflow:hidden;min-height:96px;border-radius:18px;border:1px solid var(--line);padding:13px 12px;text-align:left;color:#fff;font:700 15px/1.2 Outfit,Inter,sans-serif;cursor:pointer;background:linear-gradient(145deg,var(--tc),color-mix(in srgb,var(--tc) 45%,#0b0b0b))}.tt small{display:block;margin-top:5px;font:500 11.5px Inter,sans-serif;opacity:.82}.tt .wtg{position:absolute;right:-8px;bottom:-12px;opacity:.22}
.tt.wide{grid-column:1/-1;min-height:74px;display:flex;align-items:center;gap:12px}.tt.wide .wtg{position:static;opacity:.9}
.jpg{text-align:center;padding-top:10px}.jpg h1{font:600 34px/1.05 Cormorant,Georgia,serif;margin:6px 0 8px}
.wnav{height:0}
/* ===== v1.4: cam tab bar ===== */
.nav,.nav.glass{left:14px;right:14px;bottom:calc(10px + env(safe-area-inset-bottom,0px));width:auto;max-width:432px;margin:0 auto;padding:6px;border:1px solid rgba(255,255,255,.14);border-radius:34px;background:rgba(32,27,23,.62);-webkit-backdrop-filter:blur(28px) saturate(1.7);backdrop-filter:blur(28px) saturate(1.7);box-shadow:0 18px 40px -14px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.1),inset 0 -1px 0 rgba(0,0,0,.25)}
.nav>div{max-width:none;gap:2px}
.nav button,.nav.glass button{padding:7px 2px 6px;border-radius:28px;color:rgba(255,255,255,.6);transition:background .2s,color .2s}
.nav .ni,.nav .on .ni{width:auto;height:26px;background:none;box-shadow:none}
.nav .on,.nav.glass .on{color:var(--nc,#fff);background:color-mix(in srgb,var(--nc,#fff) 15%,rgba(255,255,255,.07));box-shadow:inset 0 1px 0 rgba(255,255,255,.12)}
.nav .bd{border-color:#26201b}
@media(prefers-color-scheme:light){:root:not([data-theme="dark"]) .nav,:root:not([data-theme="dark"]) .nav.glass{background:rgba(255,255,255,.66);border-color:rgba(0,0,0,.08);box-shadow:0 18px 40px -16px rgba(60,40,10,.35),inset 0 1px 0 rgba(255,255,255,.9)}:root:not([data-theme="dark"]) .nav button{color:rgba(40,30,20,.6)}:root:not([data-theme="dark"]) .nav .on{background:color-mix(in srgb,var(--nc,#a94f08) 14%,rgba(255,255,255,.5))}}
:root[data-theme="light"] .nav,:root[data-theme="light"] .nav.glass{background:rgba(255,255,255,.66);border-color:rgba(0,0,0,.08);box-shadow:0 18px 40px -16px rgba(60,40,10,.35),inset 0 1px 0 rgba(255,255,255,.9)}:root[data-theme="light"] .nav button{color:rgba(40,30,20,.6)}:root[data-theme="light"] .nav .on{background:color-mix(in srgb,var(--nc,#a94f08) 14%,rgba(255,255,255,.5))}
/* ===== v1.4: ayarlar ===== */
h2.sh{display:flex;align-items:center;gap:10px;margin:28px 2px 11px;font:600 23px/1 Cormorant,Georgia,serif;letter-spacing:0;text-transform:none;color:var(--ink)}
h2.sh::after{display:none}h2.sh::before{display:none}
h2.sh i{flex:none;width:28px;height:28px;border-radius:10px;display:grid;place-items:center;font-style:normal;color:var(--h);background:color-mix(in srgb,var(--h) 18%,transparent);border:1.5px solid color-mix(in srgb,var(--h) 45%,transparent)}
h2.h1,.sset h2.h1+.card{--h:#8fb3a3}h2.h2,.sset h2.h2+.card{--h:#d49a4e}h2.h3,.sset h2.h3+.card{--h:#d97a63}h2.h4,.sset h2.h4+.card{--h:#cdb590}
.sset .card{border-radius:24px;padding:6px 14px;border:1.5px solid color-mix(in srgb,var(--h,#d49a4e) 28%,rgba(255,255,255,.07));background:linear-gradient(170deg,color-mix(in srgb,var(--h,#d49a4e) 10%,rgba(255,255,255,.05)),rgba(255,255,255,.02));box-shadow:0 4px 0 rgba(0,0,0,.35)}
.sset .card.pcard{padding:22px 14px 18px}
.sset .card .set,.sset .card .prow{border-bottom:1px solid color-mix(in srgb,var(--h,#d49a4e) 14%,rgba(255,255,255,.05))}
.sset .card .set:last-child,.sset .card>.prow:last-child,.sset .card .prow:last-of-type{border-bottom:0}
.sset .set .mi.sm,.sset .prow .mi.sm{flex:none;width:40px;height:40px;border-radius:13px;color:#1b1410;background:linear-gradient(160deg,color-mix(in srgb,var(--h,#d49a4e) 88%,#fff),color-mix(in srgb,var(--h,#d49a4e) 78%,#000));border:1.5px solid #1b1410;box-shadow:0 3px 0 #1b1410}
.sset .prow.dg .mi.sm{background:linear-gradient(160deg,#e58a78,#b8503d)}
.sset .prow:active,.sset .set:active{opacity:.75}
.sset .chev{color:color-mix(in srgb,var(--h,#d49a4e) 70%,var(--mut))}
.sset .sw[aria-pressed=true]{background:linear-gradient(160deg,color-mix(in srgb,var(--h,#d49a4e) 90%,#fff),var(--h,#d49a4e))}
.sset .seg .btn.on{background:linear-gradient(160deg,color-mix(in srgb,var(--h,#d49a4e) 85%,#fff),var(--h,#d49a4e));box-shadow:0 3px 0 color-mix(in srgb,var(--h,#d49a4e) 55%,#000);border:1.5px solid #1b1410}
.sset h1.nph{font:600 38px Cormorant,Georgia,serif}
.pwh{position:relative;display:flex;align-items:center;gap:12px;width:100%;padding:14px 16px 14px 8px;margin:4px 0 6px;border-radius:28px;border:1.5px solid rgba(255,215,150,.5);background:radial-gradient(120% 150% at 0% 0%,rgba(255,206,120,.36),rgba(212,154,78,.14) 45%,rgba(30,22,14,.92));color:#f8ecd6;text-align:left;overflow:hidden;box-shadow:0 5px 0 #6b4519,0 22px 40px -22px rgba(240,184,102,.75);cursor:pointer}
.pwh .pwa{flex:none;width:84px;height:84px;display:block;animation:pwbob 3.6s ease-in-out infinite}.pwh .pwa svg{width:100%;height:100%;display:block}
.pwh .pwx2{position:relative;z-index:1;min-width:0}.pwh b{display:block;font:600 25px/1.05 Cormorant,Georgia,serif}.pwh .t{display:block;font:500 12.5px/1.35 Inter;opacity:.8;margin-top:4px}
.pwh em{display:inline-block;margin-top:9px;padding:6px 13px;border-radius:999px;background:linear-gradient(160deg,#f6c97b,#d49a4e);color:#1b1206;font:700 12.5px Inter;font-style:normal;border:1.5px solid #1b1410;box-shadow:0 2px 0 #7a5121}
.pwh::after{content:"";position:absolute;top:-10%;bottom:-10%;width:42%;left:-60%;background:linear-gradient(100deg,transparent,rgba(255,240,200,.26),transparent);transform:skewX(-18deg);animation:pwsh 4.6s ease-in-out infinite;pointer-events:none}
@keyframes pwsh{0%,58%{left:-60%}100%{left:130%}}
@keyframes pwbob{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-5px) rotate(2deg)}}
/* ===== v1.4: premium ekranı ===== */
.pwv{background:radial-gradient(130% 70% at 50% -8%,#4a3014 0%,#241a10 38%,#120d08 100%);padding:0;overflow:hidden}
.pwbg{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.pwg{position:absolute;left:50%;top:6%;width:140%;aspect-ratio:1;transform:translateX(-50%);border-radius:50%;background:radial-gradient(closest-side,rgba(246,201,123,.32),rgba(246,201,123,0));animation:pwbr 5s ease-in-out infinite}
@keyframes pwbr{0%,100%{opacity:.7;transform:translateX(-50%) scale(.96)}50%{opacity:1;transform:translateX(-50%) scale(1.06)}}
.pwsp{position:absolute;bottom:-10px;border-radius:50%;background:#f6c97b;box-shadow:0 0 8px 2px rgba(246,201,123,.6);opacity:0;animation:pwup linear infinite}
@keyframes pwup{0%{transform:translateY(0) translateX(0);opacity:0}12%{opacity:.9}100%{transform:translateY(-105vh) translateX(18px);opacity:0}}
.pwx{position:absolute;right:16px;top:calc(max(env(safe-area-inset-top),14px) + var(--ad-top,0px));z-index:5;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);color:rgba(255,255,255,.7);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}
.pwsc{position:relative;z-index:2;flex:1;overflow-y:auto;padding:calc(max(env(safe-area-inset-top),14px) + var(--ad-top,0px) + 10px) 24px 8px;scrollbar-width:none}.pwsc::-webkit-scrollbar{display:none}
.pwhero{position:relative;text-align:center}
.pwhalo{position:absolute;left:50%;top:-14px;width:140px;height:140px;transform:translateX(-50%);border-radius:50%;background:radial-gradient(closest-side,rgba(246,201,123,.5),rgba(246,201,123,0));animation:pwbr 3.8s ease-in-out infinite}
.pwcrown{position:relative;width:96px;height:96px;margin:0 auto;animation:pwbob 4s ease-in-out infinite,pwpop .9s cubic-bezier(.2,1.4,.4,1) both;filter:drop-shadow(0 12px 18px rgba(0,0,0,.45))}.pwcrown svg{width:100%;height:100%;display:block}.pwcrown.pwxl{width:150px;height:150px}
@keyframes pwpop{0%{transform:scale(.3) rotate(-12deg);opacity:0}100%{transform:none;opacity:1}}
.pwv .pwhero h1{font:600 38px/1.05 Cormorant,Georgia,serif;margin:4px 0 4px;color:#f8ecd6}.pwhero h1 b{font-weight:700;background:linear-gradient(100deg,#f6c97b 20%,#fff3d2 45%,#d49a4e 70%);background-size:220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:pwtx 4.5s ease-in-out infinite}
@keyframes pwtx{0%{background-position:120% 0}60%,100%{background-position:-100% 0}}
.pwv .pws{margin:0 0 12px;font:500 15px Inter;color:rgba(248,236,214,.72)}
.pwchips{display:flex;flex-wrap:wrap;justify-content:center;gap:7px;margin:0 0 16px}.pwchips span{display:inline-flex;align-items:center;gap:6px;padding:7px 11px;border-radius:999px;border:1px solid rgba(246,201,123,.38);background:rgba(246,201,123,.1);color:#f6dfb4;font:600 12.5px Inter;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}.pwchips svg{color:#f6c97b}
.pwk{margin:0 0 10px;text-align:center;font:600 23px Cormorant,Georgia,serif;color:#f8ecd6}
.pwt{padding:0 2px}.pws1{padding-bottom:15px;gap:14px;opacity:0;animation:pwin .6s ease-out both;animation-delay:calc(.35s + var(--i,0) * .14s)}
@keyframes pwin{0%{opacity:0;transform:translateY(14px)}100%{opacity:1;transform:none}}
.pws1:not(.last)::before{left:20px;top:42px;bottom:-4px;width:2px;background:linear-gradient(#d49a4e,rgba(212,154,78,.2));opacity:1}
.pwc{width:42px;height:42px;border:2px solid #d49a4e;background:#1c140c;color:#f6c97b}.pwc.f{background:linear-gradient(160deg,#f6c97b,#d49a4e);color:#1b1206;box-shadow:0 0 0 5px rgba(246,201,123,.16),0 0 22px rgba(246,201,123,.5);animation:pwpl 2.6s ease-in-out infinite}
@keyframes pwpl{0%,100%{box-shadow:0 0 0 4px rgba(246,201,123,.12),0 0 14px rgba(246,201,123,.35)}50%{box-shadow:0 0 0 8px rgba(246,201,123,.2),0 0 28px rgba(246,201,123,.6)}}
.pws1 b{font:600 16.5px/1.25 Inter;color:#f8ecd6}.pws1 small{font:400 13.5px/1.4 Inter;color:rgba(248,236,214,.62)}.pws1.d b{color:rgba(248,236,214,.5)}
.pbn2{list-style:none;margin:0;padding:0;display:grid;gap:10px}.pbn2 li{position:relative;padding:14px 16px 14px 52px;border-radius:20px;border:1px solid rgba(246,201,123,.3);background:linear-gradient(160deg,rgba(246,201,123,.12),rgba(246,201,123,.03));opacity:0;animation:pwin .6s ease-out both;animation-delay:calc(.3s + var(--i,0) * .12s)}
.pbn2 li::before{content:"";position:absolute;left:16px;top:50%;width:22px;height:22px;margin-top:-11px;border-radius:50%;background:linear-gradient(160deg,#f6c97b,#d49a4e)}.pbn2 li::after{content:"";position:absolute;left:23px;top:50%;width:5px;height:10px;margin-top:-8px;border:solid #1b1206;border-width:0 2.4px 2.4px 0;transform:rotate(40deg)}
.pbn2 b{display:block;color:#f8ecd6;font:600 15.5px Inter}.pbn2 small{display:block;margin-top:2px;color:rgba(248,236,214,.62);font:400 13px/1.4 Inter}
.pwb{position:relative;z-index:3;margin-top:0;padding:14px 22px max(env(safe-area-inset-bottom),16px);background:linear-gradient(180deg,rgba(18,13,8,0),rgba(18,13,8,.92) 28%)}
.pwr{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);color:#f8ecd6;margin-bottom:12px;padding:12px 16px;font:500 15px Inter}
.pwv .btn.cta{position:relative;overflow:hidden;width:100%;padding:17px;border-radius:22px;border:1.5px solid #1b1410;background:linear-gradient(160deg,#f9d490,#d49a4e 55%,#b57a30);color:#1b1206;font:700 17px Inter;box-shadow:0 5px 0 #6b4519,0 18px 34px -12px rgba(246,201,123,.8);animation:pwcta 2.8s ease-in-out infinite}
.pwv .btn.cta::after{content:"";position:absolute;top:0;bottom:0;width:40%;left:-60%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.5),transparent);transform:skewX(-18deg);animation:pwsh 3.4s ease-in-out infinite}
.pwv .btn.cta:active{transform:translateY(3px);box-shadow:0 2px 0 #6b4519}.pwv .btn.cta:disabled{opacity:.7;animation:none}
@keyframes pwcta{0%,100%{box-shadow:0 5px 0 #6b4519,0 18px 34px -12px rgba(246,201,123,.55)}50%{box-shadow:0 5px 0 #6b4519,0 18px 44px -8px rgba(246,201,123,.95)}}
.pwv .note{color:rgba(248,236,214,.6)}.pwl button{background:rgba(255,255,255,.07);color:rgba(248,236,214,.6)}
.pwok .pwokc{display:flex;flex-direction:column;justify-content:center;padding-top:0}.pwok .pwhero h1{font-size:44px}
.pwconf{position:absolute;left:50%;top:34%;z-index:4;pointer-events:none}
.pwcf{position:absolute;left:0;top:0;width:9px;height:14px;border-radius:2px;background:var(--c);opacity:0;animation:pwcf 1.6s cubic-bezier(.15,.7,.3,1) forwards}
@keyframes pwcf{0%{transform:translate(0,0) rotate(0) scale(.4);opacity:1}70%{opacity:1}100%{transform:translate(var(--dx),calc(var(--dy) + 120px)) rotate(var(--r)) scale(1);opacity:0}}
.ambrow .sw2{display:grid;place-items:center;color:rgba(255,255,255,.85);border:1.5px solid rgba(255,255,255,.12)}.ambrow.plck .sw2{filter:saturate(.7) brightness(.75)}
.pchip{margin-left:auto;display:inline-flex;align-items:center;gap:4px;padding:5px 10px;border-radius:999px;background:linear-gradient(160deg,#f6c97b,#d49a4e);color:#1b1206;font:700 11px Inter;border:1.5px solid #1b1410}
@media(prefers-reduced-motion:reduce){.pwcrown,.pwhalo,.pwg,.pwsp,.pwh::after,.pwh .pwa,.pwv .btn.cta,.pwv .btn.cta::after,.pwc.f{animation:none}.pws1,.pbn2 li{opacity:1;animation:none}}

.pwsh{position:relative;text-align:center;padding:2px 0 10px}.pwsh::before{content:"";position:absolute;left:50%;top:-10px;width:150px;height:150px;transform:translateX(-50%);border-radius:50%;background:radial-gradient(closest-side,rgba(246,201,123,.32),rgba(246,201,123,0));pointer-events:none}
.pwcrown.sm{width:78px;height:78px;margin:0 auto}.pwsh h3{position:relative;margin:4px 0 2px;font:600 30px Cormorant,Georgia,serif}.pwsh h3 b{font-weight:700;color:#e8b765}.pwsh .note{position:relative;margin:0;text-align:center}
/* ===== v1.4: tanıtım, seviye testi, Word Match, boş durumlar ===== */
.ia{width:150px;height:150px;margin:0 auto;animation:pwbob 4.2s ease-in-out infinite}.ia svg{width:100%;height:100%;display:block}.ia.sm{width:104px;height:104px;margin:6px auto 4px}
.intro{background:radial-gradient(120% 55% at 50% 0%,rgba(212,154,78,.2),rgba(212,154,78,0) 62%)}
.intro .card{position:relative;padding:22px 22px 26px;border-radius:30px;border:1.5px solid rgba(255,255,255,.1);background:linear-gradient(170deg,rgba(255,255,255,.07),rgba(255,255,255,.02));box-shadow:0 5px 0 rgba(0,0,0,.35);animation:pwin .5s ease-out both}
.intro .ia{width:178px;height:178px;margin:0 auto 4px}
.intro h2{font:600 34px/1.05 Cormorant,Georgia,serif;margin:6px 0 10px;text-transform:none;letter-spacing:0;color:var(--ink);display:block}.intro h2::after{display:none}
.intro .card p{font:400 15.5px/1.5 Inter,sans-serif;color:var(--mut);margin:0}
.ptw{min-height:100dvh;display:flex;flex-direction:column;justify-content:center;gap:14px;text-align:center;padding-bottom:30px;background:radial-gradient(120% 55% at 50% 0%,rgba(143,179,163,.16),rgba(143,179,163,0) 62%)}
.ptw .ia{width:170px;height:170px}.ptw h1{font:600 38px/1.05 Cormorant,Georgia,serif;margin:0}.ptw .note{max-width:320px;margin:0 auto;text-align:center}.ptw .pwchips{margin:4px 0 6px}
.xh{display:flex;align-items:center;gap:6px;padding:12px 16px 12px 6px;border-radius:26px;border:1.5px solid rgba(143,179,163,.35);background:linear-gradient(165deg,rgba(143,179,163,.16),rgba(255,255,255,.02));box-shadow:0 4px 0 rgba(0,0,0,.35)}
.xi{flex:none;width:104px;height:104px;animation:pwbob 4.4s ease-in-out infinite}.xi svg{width:100%;height:100%}
.xht span{display:block;font:700 11px Inter;letter-spacing:1.6px;color:#8fb3a3}.xht b{display:block;font:600 30px/1.1 Cormorant,Georgia,serif;margin:2px 0}.xht small{display:block;font:500 12.5px/1.4 Inter;color:var(--mut)}
.xr{padding:8px 16px;border-radius:24px;border:1.5px solid color-mix(in srgb,var(--h,#d49a4e) 28%,rgba(255,255,255,.07));background:linear-gradient(170deg,rgba(255,255,255,.05),rgba(255,255,255,.02));box-shadow:0 4px 0 rgba(0,0,0,.35)}
.xri{display:flex;gap:14px;align-items:flex-start;padding:12px 0;border-bottom:1px solid rgba(255,255,255,.06)}.xri:last-child{border-bottom:0}
.xri i{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font:700 14px Inter;font-style:normal;color:#1b1410;background:linear-gradient(160deg,#f3cf8e,#d49a4e);border:1.5px solid #1b1410;box-shadow:0 2px 0 #1b1410}.xri span{font:400 14.5px/1.45 Inter;color:var(--ink)}
.t-wm{--ta:#8fb3a3}.in.t-wm{padding-bottom:120px}
.empty .ia.sm{margin-bottom:8px}
/* ===== v1.4: oyun içi ekranlar ===== */
.jq .ambrow{border-radius:20px;border:1.5px solid rgba(255,255,255,.12);background:linear-gradient(170deg,rgba(255,255,255,.08),rgba(255,255,255,.02));box-shadow:0 4px 0 rgba(0,0,0,.4);transition:transform .08s,box-shadow .08s}
.jq .ambrow:active{transform:translateY(2px);box-shadow:0 2px 0 rgba(0,0,0,.4)}
.jq .card{border-radius:26px;border:1.5px solid rgba(255,255,255,.1);background:linear-gradient(165deg,rgba(212,154,78,.11),rgba(255,255,255,.02));box-shadow:0 4px 0 rgba(0,0,0,.35)}
.jq .pill,.jq .wdh{letter-spacing:0}
/* premium üyelik kartı */
.pmc{position:relative;overflow:hidden;border:1.5px solid rgba(255,215,150,.46)!important;background:radial-gradient(120% 140% at 0% 0%,rgba(255,206,120,.30),rgba(212,154,78,.10) 45%,rgba(30,22,14,.94))!important;box-shadow:0 16px 36px -20px rgba(212,154,78,.6)}
.pmc::after{content:"";position:absolute;top:-10%;bottom:-10%;width:40%;left:-60%;background:linear-gradient(100deg,transparent,rgba(255,240,200,.22),transparent);transform:skewX(-18deg);animation:pwsh 5.2s ease-in-out infinite;pointer-events:none}
.pmc .pmh b{color:#f8ecd6;font-size:22px}
.pmc .pmh span,.pqp{padding:5px 11px;border-radius:999px;background:linear-gradient(160deg,#f6c97b,#d49a4e);color:#1b1206!important;font:700 11px Inter;border:1.5px solid #1b1410!important;box-shadow:0 2px 0 #7a5121}
.pmc .pmb{height:12px;background:rgba(255,235,200,.12);box-shadow:inset 0 1px 3px rgba(0,0,0,.45);margin:16px 0 12px}
.pmc .pmb i{background:linear-gradient(90deg,#d49a4e,#f6c97b)!important;box-shadow:0 0 14px rgba(246,201,123,.65)}
.pmc .pmb i.lo{background:linear-gradient(90deg,#cf6a58,#e08a6c)!important;box-shadow:0 0 14px rgba(224,138,108,.6)}
.pmc .pmt b{font:600 17px Cormorant,Georgia,serif;font-size:21px}
.pmc .pmt span{color:#cdb58f}
.pqt{display:flex;align-items:center;gap:12px}
.pqc{flex:none;width:66px;height:66px;display:block;animation:pwbob 3.6s ease-in-out infinite}
.pqc svg{width:100%;height:100%;display:block}
.pqn{min-width:0;flex:1}
.pqn small{display:block;font:700 10.5px Inter;letter-spacing:.14em;text-transform:uppercase;color:#d9b57a}
.pqn b{display:block;font:600 27px/1.05 Cormorant,Georgia,serif;color:#f8ecd6;margin-top:3px}
.pqn em{font-style:normal;font-weight:700;background:linear-gradient(100deg,#f6c97b 20%,#fff3d2 45%,#d49a4e 70%);background-size:220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:pwtx 4.5s ease-in-out infinite}
.pqp{align-self:flex-start;white-space:nowrap}
.pqch{justify-content:flex-start;flex-wrap:nowrap;gap:6px;margin:14px 0 0!important}.pqch span{padding:6px 9px;gap:5px;font-size:11.5px;white-space:nowrap}.pqch svg{width:12px;height:12px}
@media(prefers-reduced-motion:reduce){.pmc::after,.pqc,.pqn em{animation:none}}
.stkov{align-items:end;padding:0;background:rgba(8,6,4,.52);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);animation:stkbg .35s ease both}
.stkx{position:relative;width:100%;max-width:560px;margin:0 auto;border-radius:30px 30px 0 0;background:linear-gradient(180deg,#26211b,#1c1814);border-top:1px solid rgba(255,255,255,.07);padding:18px 18px calc(24px + env(safe-area-inset-bottom));text-align:center;animation:stkup .5s cubic-bezier(.2,.9,.25,1) both;--f1:#e8a93a;--f2:#e4684a;--f3:#f6efe2;--fg:rgba(232,169,58,.32)}
.stkx.sv{--f1:#8fc0c2;--f2:#f4937f;--fg:rgba(143,192,194,.30)}
.stkx-sh{position:absolute;right:14px;top:14px;width:46px;height:46px;border-radius:50%;border:0;background:rgba(255,255,255,.08);color:var(--ink);display:grid;place-items:center;cursor:pointer}
.stkx-av{position:relative;width:170px;height:200px;margin:14px auto 0;animation:stkpop .8s cubic-bezier(.2,1.3,.3,1) .12s both}.stkx-av .alv{position:relative;margin:0 auto}.stkx-nb{position:absolute;right:-4px;bottom:6px;min-width:56px;height:56px;padding:0 10px;box-sizing:border-box;border-radius:28px;background:#e8a93a;color:#1d1812;font:800 30px/48px Outfit,Inter,sans-serif;border:4px solid #26211c;text-align:center}
.stkx-fl{position:relative;width:190px;height:226px;margin:10px auto 0;animation:stkpop .8s cubic-bezier(.2,1.3,.3,1) .12s both}
.stkx-glow{position:absolute;left:50%;top:52%;width:250px;height:250px;margin:-125px 0 0 -125px;border-radius:50%;background:radial-gradient(circle,var(--fg),transparent 68%);animation:stkglow 2.6s ease-in-out infinite}
.stkx-fl svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.stkx-fl svg g{transform-box:fill-box;transform-origin:50% 100%}
.stkx-o{animation:stko 2.3s ease-in-out infinite}.stkx-m{animation:stkm 1.7s ease-in-out infinite}.stkx-i{animation:stki 1.3s ease-in-out infinite}
.stkx-n{position:absolute;left:0;right:0;top:132px;font:800 54px/1 Outfit,Inter,sans-serif;color:#1d1812;letter-spacing:-1px}
.stkx-e{position:absolute;bottom:60px;width:6px;height:6px;border-radius:50%;background:var(--f1);opacity:0;animation:stke 2.8s ease-out infinite}
.stkx h2{text-transform:none;letter-spacing:0;margin:22px 0 18px;font:700 28px/1.15 "Cormorant",Georgia,serif;color:var(--ink)}
.stkx-wk{background:rgba(255,255,255,.06);border-radius:20px;padding:14px 8px 14px}
.stkx-wk .wkr{margin:0 4px}.stkx-wk .wkd{gap:8px;font:600 13px Inter}.stkx-wk .wkd i{width:40px;height:40px;border:0;background:rgba(255,255,255,.14);box-shadow:none}
.stkx-wk .wkd.on i{background:radial-gradient(circle,var(--fg),transparent 72%);box-shadow:none}.stkx-wk .wkd.fz i{background:rgba(255,255,255,.2);border:0}
.stkx-wk .wkd.on svg{filter:drop-shadow(0 2px 0 rgba(0,0,0,.28));animation:stkb .5s cubic-bezier(.2,1.5,.4,1) both}.stkx-wk .wkd.on:nth-child(2) svg{animation-delay:.05s}.stkx-wk .wkd.on:nth-child(3) svg{animation-delay:.1s}.stkx-wk .wkd.on:nth-child(4) svg{animation-delay:.15s}.stkx-wk .wkd.on:nth-child(5) svg{animation-delay:.2s}.stkx-wk .wkd.on:nth-child(6) svg{animation-delay:.25s}.stkx-wk .wkd.on:nth-child(7) svg{animation-delay:.3s}
.stkx-wk p{margin:14px 0 0;font:500 15px Inter,sans-serif;color:var(--ink)}
.stkx .btn.cta{margin-top:18px;width:100%;min-height:56px;font-size:17px;background:var(--f1);color:#1d1812;box-shadow:0 4px 0 rgba(0,0,0,.45)}
@keyframes stkbg{from{opacity:0}to{opacity:1}}@keyframes stkup{from{transform:translateY(100%)}to{transform:none}}
@keyframes stkpop{0%{transform:scale(.3);opacity:0}100%{transform:scale(1);opacity:1}}
@keyframes stkglow{0%,100%{opacity:.75;transform:scale(1)}50%{opacity:1;transform:scale(1.08)}}
@keyframes stko{0%,100%{transform:rotate(-2deg) scale(1,1)}33%{transform:rotate(1.6deg) scale(.985,1.035)}66%{transform:rotate(-.6deg) scale(1.01,.98)}}
@keyframes stkm{0%,100%{transform:rotate(1.5deg) scale(1,1)}40%{transform:rotate(-2.2deg) scale(.97,1.07)}75%{transform:rotate(.8deg) scale(1.02,.97)}}
@keyframes stki{0%,100%{transform:scale(1,1)}50%{transform:scale(.95,1.06)}}
@keyframes stke{0%{transform:translate(0,0) scale(1);opacity:0}15%{opacity:.9}100%{transform:translate(var(--dx),-120px) scale(.2);opacity:0}}
@keyframes stkb{0%{transform:scale(0)}100%{transform:scale(1)}}
@media(prefers-reduced-motion:reduce){.stkx,.stkx-fl,.stkx-glow,.stkx-o,.stkx-m,.stkx-i,.stkx-e,.stkx-wk .wkd svg,.stkov{animation:none!important}}

.agrid.pf{gap:9px}.agrid.pf .at{padding:8px 10px 11px;align-items:center;text-align:center}.agrid.pf .ata{width:60%;margin:0 auto 2px}.agrid.pf .at b{margin-top:4px}
/* ---- karşılama / hesabı bağla ---- */
.in.auth.onbx{width:100%}.onbx .onbia{display:flex;justify-content:center;margin:2px 0 6px}.onbx .onbia svg{width:104px;height:104px}
.onbx .acard .btn{margin-top:4px}.onbx .gbtn{margin-top:10px}.onbx .skip{display:block;margin:12px auto 0;background:none;border:0;color:var(--mut);font:600 14px Inter,sans-serif;padding:10px;cursor:pointer}
.abtn{background:#f5f1ea;color:#14110f;border-color:transparent}.abtn svg{fill:#14110f}
.dgg.abtn{background:var(--card);color:var(--ink);border:1px solid var(--line)}.dgg.abtn svg{fill:currentColor}
.bkc{margin:0 0 12px;padding:16px;border:1px solid color-mix(in srgb,var(--amber,#e0a458) 45%,transparent);background:linear-gradient(160deg,color-mix(in srgb,var(--amber,#e0a458) 14%,var(--card)),var(--card))}
.bkh{display:flex;gap:12px;align-items:flex-start;margin-bottom:12px}.bkh b{font:600 19px Cormorant,Georgia,serif;display:block;margin-bottom:2px}.bkh .note{margin:0;font-size:13px;line-height:1.4}
.bki{flex:none;width:38px;height:38px;border-radius:12px;display:grid;place-items:center;background:color-mix(in srgb,var(--amber,#e0a458) 22%,transparent);color:var(--amber,#e0a458)}
.bkb{display:grid;gap:8px}
`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  /* ---- veri ---- */
  const CACHE = {}, FILE = lv => `data/w/${lv}.json`;
  async function loadLv(lv) {
    if (CACHE[lv]) return CACHE[lv];
    const r = await fetch(FILE(lv)); if (!r.ok) throw new Error("data " + lv);
    const a = await r.json(); const b = LX.de ? await LX.level(lv, a) : a; b.forEach(x => x.push(lv)); return (CACHE[lv] = b);
  }
  // satır: [id,word,pos,tr,ex,ext,ipa,cat,fr,vf,syn,ant,fam,tags,lv]
  const R = { id: 0, w: 1, pos: 2, tr: 3, ex: 4, ext: 5, ipa: 6, cat: 7, fr: 8, vf: 9, syn: 10, ant: 11, fam: 12, tags: 13, lv: 14 };
  const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]] } return a };
  const wv = () => { const w = (db.wv = db.wv || { known: {}, seen: 0, day: {} }); w.known = w.known || {}; w.day = w.day || {}; if (!w.actFrom) w.actFrom = istDate(); return w };

  const WV = { lv: null, all: false, cat: null, topic: null, title: "", known: false, pool: [], n: 0, cur: null, el: null };
  let TOP = null; const loadTopics = async () => TOP || (TOP = LX.de ? await LX.topics() : await (await fetch("data/w/topics.json")).json());
  const spk1 = t => { window.SPRATE = .78; try { speak(t, 2) } catch (e) { } setTimeout(() => { window.SPRATE = 0 }, 4000) };

  /* id→seviye haritasından kelime satırlarını yükler (newest: son eklenen önce) */
  async function rowsByMap(M, newest) {
    const ids = Object.keys(M), lvs = [...new Set(ids.map(k => M[k]))], set = new Set(ids), by = {};
    for (const lv of lvs) { try { (await loadLv(lv)).forEach(r => { if (set.has(r[0])) by[r[0]] = r }) } catch (e) { } }
    const out = ids.map(k => by[k]).filter(Boolean); return newest ? out.reverse() : out;
  }
  async function buildPool() {
    let rows = []; const K = wv().known;
    if (WV.mine) return (db.mine || []).map(m => [m.id, m.w, "n", m.tr, m.ex || "", "", "", "", 0, 1, [], [], [], [], m.lv || "A1"]);
    if (WV.known) return shuf(await rowsByMap(K));
    if (WV.seenList) return await rowsByMap(wv().sn || {}, true);
    if (WV.cat || WV.topic) {
      const T = WV.topic ? await loadTopics() : {}, ids = new Set(T[WV.topic] || []), cats = new Set(WV.cat || []);
      const all = await Promise.all(LVS.map(l => loadLv(l).catch(() => [])));
      all.forEach(a => a.forEach(r => { if (!K[r[0]] && (ids.has(r[0]) || (cats.has(r[7]) && (r[9] || r[8] <= 1)))) rows.push(r) }));
      if (NATIVE && !isPrem()) { const st = []; all.forEach(a => a.forEach(r => { if (ids.has(r[0]) || (cats.has(r[7]) && (r[9] || r[8] <= 1))) st.push(r) })); st.sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0); { const sn = new Set(); for (let i = st.length - 1; i >= 0; i--) { const k = st[i][1].toLowerCase(); if (sn.has(k)) st.splice(i, 1); else sn.add(k) } st.sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0) } WV.lockNext = st[3] || null; WV.lockTotal = st.length; return st.slice(0, 3) }
      WV.lockNext = null;
      if (LX.de && WV.topic) rows = await LX.topicRows(WV.topic, rows);
      const lo = rows.filter(r => r[9] || r[8] <= 1), hi = rows.filter(r => !(r[9] || r[8] <= 1)); return shuf(lo).concat(shuf(hi));
    }
    const lvs = /^G\d$/.test(WV.lv) ? [LVS[2 * +WV.lv[1]], LVS[2 * +WV.lv[1] + 1]] : WV.lv === "MIX" ? ["A1", "A2", "B1", "B2"] : [WV.lv];
    for (const l of lvs) { const a = await loadLv(l); rows = rows.concat((WV.all ? a : a.filter(r => r[9])).filter(r => !K[r[0]] && !r.dup)) }
    /* Bugün en son bakılan kelime başa gelir (tekrar sayılmaz); önce yeni, sonra daha önce görülen, en sonda bugün görülen kelimeler */
    const W = wv(), T = new Set(todayIds()), SN = W.sn || {}; shuf(rows);
    const nw = [], old = [], tdy = []; rows.forEach(r => (T.has(r[0]) ? tdy : SN[r[0]] ? old : nw).push(r));
    const mix = []; while (nw.length) { mix.push(...nw.splice(0, 4)); if (old.length) mix.push(old.shift()) }
    const out = mix.concat(old, tdy), li = W.lw && T.has(W.lw) ? out.findIndex(r => r[0] === W.lw) : -1; if (li > 0) out.unshift(out.splice(li, 1)[0]);
    WV.resumed = li >= 0; return out;
  }

  /* ---- Ücretsiz hesap sınırları ---- */
  const DAILY = 50, freeUser = () => !!(typeof NATIVE !== "undefined" && NATIVE && !isPrem());
  const lvBase = () => { const p = wv().placed, l = typeof p === "string" && p.length === 2 ? p : (db.settings && db.settings.lv) || "A1"; return lgi(l) };
  const lvLocked = g => freeUser() && g > lvBase();
  const todayIds = () => { const W = wv(), d = istDate(); if (!W.dt || W.dt.d !== d) W.dt = { d, a: [] }; return W.dt.a };
  const fdUsed = () => { const W = wv(); return (W.fd && W.fd.d === istDate()) ? W.fd.n : 0 };
  const fdAdd = () => { const W = wv(), d = istDate(); if (!W.fd || W.fd.d !== d) W.fd = { d, n: 0 }; W.fd.n++; return W.fd.n };
  const lockHtml = (mode, nx) => mode === "day"
    ? `<section class="wlk"><div class="wlb">${nx ? `<h1 class="ww">${esc(nx[1])}</h1><p class="wmean">${esc(sense1(nx[3]))}</p>` : ""}</div><div class="wlo"><i class="wlc">${ic("crown", 30)}</i><h2>Bugünlük bu kadar</h2><p class="wln">Ücretsiz hesapta günde <b>${DAILY}</b> yeni kelime görebilirsin. Yarın yeni kelimelerin seni bekliyor.</p><ul class="wlu"><li>${ic("check", 16)}Sınırsız kelime akışı</li><li>${ic("check", 16)}Tüm konular ve seviyeler</li><li>${ic("check", 16)}Reklamsız oyun ve Yolculuk</li></ul><button class="btn cta" id="wlgo">${trialOk() ? "3 gün ücretsiz dene" : "Premium'a geç"}</button><small id="wlpr">${trialOk() ? "Deneme sonrası aylık" : "Aylık"} otomatik yenilenir. İstediğin zaman iptal et.</small><button class="wlbk" id="wlbk">Yarın devam ederim</button></div></section>`
    : `<section class="wlk"><div class="wlb">${nx ? `<h1 class="ww">${esc(nx[1])}</h1><p class="wmean">${esc(sense1(nx[3]))}</p>` : ""}</div><div class="wlo"><i class="wlc">${ic("crown", 30)}</i><h2>Devamı Premium'da</h2><p class="wln"><b>${WV.lockTotal || ""}</b> kelimelik bu konunun ilk 3 kelimesini gördün.</p><ul class="wlu"><li>${ic("check", 16)}Tüm konular, sınırsız kelime akışı</li><li>${ic("check", 16)}Reklamsız oyun ve Yolculuk</li><li>${ic("check", 16)}Oyunlarda günlük hak sınırı yok</li></ul><button class="btn cta" id="wlgo">${trialOk() ? "3 gün ücretsiz dene" : "Premium'a geç"}</button><small id="wlpr">${trialOk() ? "Deneme sonrası aylık" : "Aylık"} otomatik yenilenir. İstediğin zaman iptal et.</small><button class="wlbk" id="wlbk">Konulara dön</button></div></section>`;
  const cntTxt = () => `${Math.min(fdUsed(), DAILY)}/${DAILY}`;

  /* ---- Kelimeler ekranı ---- */
  const sense1 = t => { let s = String(t).replace(/^\(1\)\s*/, "").split(/\s*\(2\)/)[0].trim(); if (s.length > 120) { const c = s.lastIndexOf(";", 120); s = s.slice(0, c > 20 ? c : 120) } return s };
  const cardHtml = (r, i) => {
    const K = wv().known, inDeck = db.deck.some(x => x.word === r[1]);
    return `<section class="wc" data-i="${i}"><h1 class="ww">${esc(r[1])}</h1>
<button class="wipa" data-a="spk" aria-label="Dinle">${esc(r[6] || "")} ${ic("spk", 18)}</button>
<p class="wmean"><i>(${POS[r[2]] || r[2]})</i>${esc(sense1(r[3]))}</p>
<p class="we" data-a="ex">${esc(r[4])}<em>${esc(r[5])}</em></p>
<div class="wact"><button data-a="info" aria-label="Ayrıntı">${ic("info", 26)}</button><button data-a="share" aria-label="Paylaş">${ic("share", 24)}</button><button data-a="known" class="kn ${K[r[0]] ? "on" : ""}" aria-label="Biliyorum">${ic("check", 26)}</button><button data-a="mk" class="mk ${inDeck ? "on" : ""}" aria-label="Kartlara ekle">${ic("mark", 24, inDeck)}</button></div><div class="wbr"><img src="${LOGO.mk}" alt=""><span>Lexi<b>Race</b></span></div></section>`;
  };

  function pillText() {
    if (WV.mine) return "Kendi kelimelerim"; if (WV.known) return "Bildiklerim"; if (WV.seenList) return "Görülenler";
    if (WV.cat || WV.topic) return WV.title;
    return /^G\d$/.test(WV.lv) ? LGN[+WV.lv[1]] : WV.lv;
  }

  async function wordsHome(opts) {
    if (!ACC) return gateView(); stop(); try { bootTasks() } catch (e) { }
    if ((!opts || opts.nav) && !wv().placed) {
      const p = window.syncWait && window.syncWait();
      if (p) { const at = ACC.pid; if (!$("#ldg")) app.innerHTML = `<div class="in jq"><p class="note" id="syw" style="text-align:center;padding-top:40vh">Hazırlanıyor…</p></div>`; await p; if (!ACC || ACC.pid !== at || !($("#syw") || $("#ldg"))) return }
      if (!wv().placed) return placement();
    }
    if (opts) { Object.assign(WV, { cat: null, topic: null, title: "", known: false, mine: false, seenList: false }, opts) }
    else if (!WV.lv) { Object.assign(WV, { cat: null, topic: null, known: false, seenList: false }) }
    if (!WV.lv || !/^G\d$/.test(WV.lv)) WV.lv = lgKey(wv().placed || (db.settings && db.settings.lv) || "A1");
    if (!WV.cat && !WV.topic && !WV.known && !WV.mine && !WV.seenList && /^G\d$/.test(WV.lv) && lvLocked(+WV.lv[1])) WV.lv = lgKey(wv().placed || "A1");
    app.innerHTML = `<div id="wv" style="background:linear-gradient(180deg,${Amb.SCENES.find(s => s.id === Amb.scene).prev[0]},${Amb.SCENES.find(s => s.id === Amb.scene).prev[1]})">
<div class="scrim"></div><div class="wtop">${(WV.cat || WV.topic || WV.known || WV.mine || WV.seenList) ? `<button class="glassb" id="wlv">${ic("back", 18)}<span>${esc(pillText())}</span></button>` : (freeUser() && !WV.mine ? `<span class="glassb wcnt" id="wcnt">${cntTxt()} kelime</span>` : "<span></span>")}<span style="display:flex;gap:8px">${NATIVE ? `<button class="glassb sq" id="wpr" aria-label="Premium" style="color:#f0b866">${ic("crown", 22, isPrem())}</button>` : ""}<button class="glassb sq" id="wamb" aria-label="Ambiyans">${ic("wave", 22)}</button></span></div>
<div class="wload" id="wld">Kelimeler yükleniyor…</div></div>${nav("w")}`; setTimeout(goalCheck, 1400);
    WV.el = $("#wv"); ambGuard(); Amb.mount(WV.el);
    $("#wamb").onclick = ambSheet; { const pr = $("#wpr"); if (pr) pr.onclick = noadsSheet } { const b = $("#wlv"); if (b) b.onclick = () => { WV.cat = null; WV.topic = null; WV.known = false; WV.mine = false; WV.seenList = false; topicsHome() } }
    bindNav();
    let pool = [];
    try { pool = await buildPool() } catch (e) { const l = $("#wld"); if (l) l.textContent = "Kelimeler yüklenemedi. Bağlantını kontrol et."; return }
    if (!$("#wv") || WV.el !== $("#wv")) return;
    const pinned = !!WV.pin; if (pinned) { const pn = WV.pin; WV.pin = null; pool = pool.filter(r => r[0] !== pn[0]); pool.unshift(pn) } WV.pool = pool; WV.n = 0; WV.lock = !!((WV.cat || WV.topic) && NATIVE && !isPrem()); WV.lockDone = false; WV.lockMode = "topic";
    const plain = WV.plain = !WV.cat && !WV.topic && !WV.known && !WV.mine && !WV.seenList;
    if (plain && freeUser()) {
      const left = DAILY - fdUsed(); WV.lockMode = "day"; WV.lock = true; const rs = WV.resumed && !pinned ? 1 : 0; WV.lockNext = pool[Math.max(left, 0) + rs] || null;
      if (left <= 0 && !pinned && !rs) { $("#wld").remove(); const f0 = document.createElement("div"); f0.className = "wfeed"; f0.id = "wfeed"; WV.el.insertBefore(f0, $(".wtop")); WV.lockDone = true; f0.innerHTML = lockHtml("day", WV.lockNext); lockBind(f0); return }
      pool = WV.pool = pool.slice(0, Math.max(left + rs, pinned ? 1 : 0));
    }
    const ld = $("#wld"); if (!pool.length) { ld.innerHTML = WV.known ? "Henüz “Biliyorum” dediğin kelime yok." : WV.seenList ? "Henüz kelime görmedin. Kelimeleri kaydırdıkça burada listelenir." : "Bu filtrede kelime yok (ya da hepsini biliyorsun)."; return } ld.remove();
    const feed = document.createElement("div"); feed.className = "wfeed"; feed.id = "wfeed"; WV.el.insertBefore(feed, $(".wtop"));
    more(feed, 8);
    const hint = document.createElement("div"); hint.className = "whint"; hint.id = "whint"; hint.textContent = "yukarı kaydır"; if (!WV.lock || pool.length > 1) WV.el.appendChild(hint);
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; const i = +e.target.dataset.i; WV.cur = i; if (WV.plain && WV.pool[i]) wv().lw = WV.pool[i][0];
      if (i >= WV.n - 4) more(feed, 8);
      if (i > 0) { const h = $("#whint"); if (h) h.remove() }
      const d = istDate(), W = wv(); if (!e.target._s) {
        e.target._s = 1; const r = WV.pool[i], id = r && r[0], A = todayIds(), list = WV.seenList || WV.known, fresh = !list && (!id || !A.includes(id));
        if (fresh) {
          if (id) A.push(id); W.day[d] = (W.day[d] || 0) + 1;
          if (id && !WV.mine && !String(id).startsWith("m-")) { W.sn = W.sn || {}; if (!(id in W.sn)) W.sn[id] = r[14] }
          if (WV.lockMode === "day" && !WV.cat && !WV.topic) { fdAdd(); const c = $("#wcnt"); if (c) c.textContent = cntTxt() + " kelime" }
        }
        clearTimeout(WV.sv); WV.sv = setTimeout(save, 700); if (fresh && W.day[d] === 5) { save(); if (aOk(d)) setTimeout(goalCheck, 600); else { try { toastMsg("5 kelime tamam 🎉 Seriyi korumak için bir Yolculuk bölümü daha") } catch (e) { } try { window.stkSched && window.stkSched(false) } catch (e) { } } }
      }
    }), { root: feed, threshold: .6 });
    WV.io = io; feed.querySelectorAll(".wc").forEach(c => io.observe(c));
    feed.onclick = e => { const b = e.target.closest("[data-a]"); if (!b) return; const sec = b.closest(".wc"), r = WV.pool[+sec.dataset.i]; act(b.dataset.a, r, b, sec) };
  }
  function more(feed, k) {
    let h = ""; const s = WV.n; for (let i = s; i < Math.min(WV.pool.length, s + k); i++)h += cardHtml(WV.pool[i], i);
    if (WV.lock && !WV.lockDone && s + k >= WV.pool.length) { WV.lockDone = true; h += lockHtml(WV.lockMode, WV.lockNext) }
    if (!h) return; feed.insertAdjacentHTML("beforeend", h); WV.n = Math.min(WV.pool.length, s + k);
    lockBind(feed); { const pr = $("#wlpr"); if (pr && !pr._p) { pr._p = 1; try { iap("getProducts", { productIdentifiers: [IAPID], productType: "subs" }).then(r => { const p = r && r.products && r.products[0]; if (p && p.priceString) pr.textContent = (trialOk() ? "Deneme sonrası " : "") + p.priceString + " / ay, otomatik yenilenir. İstediğin zaman iptal et." }).catch(() => { }) } catch (e) { } } }
    if (WV.io) feed.querySelectorAll(".wc").forEach(c => { if (!c._o) { c._o = 1; WV.io.observe(c) } });
  }
  function lockBind(root) { const g = $("#wlgo"); if (g) g.onclick = () => noadsSheet(); const b = $("#wlbk"); if (b) b.onclick = () => { WV.cat = null; WV.topic = null; topicsHome() } }
  function act(a, r, b, sec) {
    if (a === "spk") { spk1(r[1]) }
    else if (a === "ex") { sec.querySelector(".we").classList.toggle("o"); try { speak(r[4], false) } catch (e) { } }
    else if (a === "info") infoSheet(r);
    else if (a === "share") share(r);
    else if (a === "known") { const K = wv().known, on = !K[r[0]]; on ? K[r[0]] = r[14] : delete K[r[0]]; save(); b.classList.toggle("on", on); toastMsg(on ? "Biliyorum ✓ · bir daha çıkmaz" : "Geri alındı"); if (on && !WV.known) { const nx = sec.nextElementSibling; if (nx) setTimeout(() => nx.scrollIntoView({ behavior: "smooth" }), 450) } }
    else if (a === "mk") { const i = db.deck.findIndex(x => x.word === r[1]); if (i >= 0) db.deck.splice(i, 1); else db.deck.push({ id: r[0], word: r[1], level: r[14], def: r[3], ex: r[4], ipa: r[6], clue: "", letter: r[1][0].toUpperCase() }); save(); const on = i < 0; b.classList.toggle("on", on); b.innerHTML = ic("mark", 24, on) }
  }
  async function shareCard(r) {
    await document.fonts.ready.catch(() => { }); const W = 1080, H = 1920, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#2a2018"); g.addColorStop(1, "#0f0c09"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    try { const cv = window.Amb && Amb.cv; if (cv && cv.width > 10 && cv.height > 10) { const k = Math.max(W / cv.width, H / cv.height), w = cv.width * k, h = cv.height * k; x.drawImage(cv, (W - w) / 2, (H - h) / 2, w, h) } } catch (e) { }
    const v = x.createLinearGradient(0, 0, 0, H); v.addColorStop(0, "rgba(10,8,6,.35)"); v.addColorStop(.5, "rgba(10,8,6,.25)"); v.addColorStop(1, "rgba(10,8,6,.6)"); x.fillStyle = v; x.fillRect(0, 0, W, H);
    x.textAlign = "center"; x.shadowColor = "rgba(0,0,0,.55)"; x.shadowBlur = 24;
    let sz = 210; do { x.font = `600 ${sz}px Cormorant, Georgia, serif`; sz -= 6 } while (x.measureText(r[1]).width > 900 && sz > 70);
    x.fillStyle = "#f8f1e4"; x.fillText(r[1], W / 2, 720);
    x.fillStyle = "#e9b86f"; x.font = "500 50px Inter, sans-serif"; x.fillText(r[6] || "", W / 2, 810);
    const wrap = (t, font, max, lh, y, col) => { x.font = font; x.fillStyle = col; const ws = String(t).split(" "); let l = "", n = 0; for (const w of ws) { const q = l ? l + " " + w : w; if (x.measureText(q).width > max && l) { x.fillText(l, W / 2, y + n * lh); l = w; n++ } else l = q } x.fillText(l, W / 2, y + n * lh); return y + n * lh };
    let y = wrap(`(${POS[r[2]] || r[2]}) ${sense1(r[3])}`, "500 58px Inter, sans-serif", 900, 76, 950, "#f8f1e4");
    if (r[4]) wrap(r[4], "italic 600 54px Cormorant, Georgia, serif", 880, 70, y + 130, "rgba(248,241,228,.85)");
    x.shadowBlur = 0; const pw = 600, ph = 130, px = (W - pw) / 2, py = 1560;
    x.fillStyle = "rgba(20,16,12,.62)"; x.strokeStyle = "rgba(255,255,255,.18)"; x.lineWidth = 2; x.beginPath(); x.roundRect(px, py, pw, ph, 36); x.fill(); x.stroke();
    await new Promise(res => { const im = new Image(); im.onload = () => { x.save(); x.beginPath(); x.roundRect(px + 22, py + 22, 86, 86, 22); x.clip(); x.drawImage(im, px + 22, py + 22, 86, 86); x.restore(); res() }; im.onerror = res; im.src = LOGO.mk });
    x.textAlign = "left"; x.fillStyle = "#f8f1e4"; x.font = "600 54px Cormorant, Georgia, serif"; x.fillText("Lexi", px + 134, py + 66); const lw = x.measureText("Lexi").width; x.fillStyle = "#e9b86f"; x.fillText("Race", px + 134 + lw, py + 66);
    x.fillStyle = "rgba(248,241,228,.7)"; x.font = "500 30px Inter, sans-serif"; x.fillText("App Store'da ücretsiz", px + 134, py + 106);
    return new Promise(res => c.toBlob(res, "image/png"));
  }
  async function share(r) {
    const T = `${r[1]} ${r[6] || ""}\n(${POS[r[2]] || r[2]}) ${r[3]}\n“${r[4]}”\n\nLexiRace · https://apps.apple.com/app/id6832457367`;
    const ov = document.createElement("div"); ov.className = "shov"; ov.innerHTML = `<button class="shx" aria-label="Kapat">✕</button><div class="shp"><div class="shl">Hazırlanıyor…</div></div><div class="shg"></div>`; document.body.appendChild(ov);
    const close = () => { try { URL.revokeObjectURL(ov._u) } catch (e) { } ov.remove() }; ov.querySelector(".shx").onclick = close;
    let bl = null; try { bl = await shareCard(r) } catch (e) { }
    if (!bl) { ov.querySelector(".shl").textContent = "Görsel hazırlanamadı"; return }
    ov._u = URL.createObjectURL(bl); ov.querySelector(".shp").innerHTML = `<img src="${ov._u}" alt="">`;
    const I_ = d => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
    const acts = [["send", "Paylaş", I_('<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>')], ["save", "Görseli kaydet", I_('<path d="M12 4v11M7 11l5 5 5-5"/><path d="M5 20h14"/>')], ["copy", "Metni kopyala", I_('<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>')], ["msg", "Mesajlar", I_('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/>')]];
    ov.querySelector(".shg").innerHTML = acts.map(([k, t, ic_]) => `<button class="sha" data-a="${k}"><span>${ic_}</span><b>${t}</b></button>`).join("");
    const file = () => new File([bl], r[1] + ".png", { type: "image/png" });
    const sendFile = async () => { try { const f = file(); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text: "LexiRace · https://apps.apple.com/app/id6832457367" }); return true } } catch (e) { if (e && e.name === "AbortError") return true } return false };
    ov.querySelector(".shg").onclick = async e => {
      const b = e.target.closest("[data-a]"); if (!b) return; const k = b.dataset.a;
      if (k === "send" || k === "save") { if (!await sendFile()) { try { await navigator.share({ text: T }) } catch (e2) { try { await navigator.clipboard.writeText(T); toastMsg("Kopyalandı") } catch (e3) { } } } }
      else if (k === "copy") { try { await navigator.clipboard.writeText(T); toastMsg("Kopyalandı") } catch (e2) { } }
      else if (k === "msg") { location.href = "sms:&body=" + encodeURIComponent(T) }
    };
  }
  function toastMsg(t) { const d = document.createElement("div"); d.textContent = t; d.style.cssText = "position:fixed;left:50%;bottom:110px;transform:translateX(-50%);background:rgba(0,0,0,.75);color:#fff;padding:9px 16px;border-radius:18px;font:600 13px Inter,sans-serif;z-index:99"; document.body.appendChild(d); setTimeout(() => d.remove(), 1600) }

  function infoSheet(r) {
    const chips = a => a && a.length ? `<div class="wchips">${a.map(x => `<span class="wchip">${esc(x)}</span>`).join("")}</div>` : "";
    const lvTxt = lgn(r[14]);
    sheet("Ayrıntı", `<div class="wdh">${esc(r[1])}</div><div class="dp"><button class="wipa" id="dsp" style="background:var(--grey);color:var(--ink);border-color:var(--line)">${esc(r[6] || "")} ${ic("spk", 18)}</button></div>
<div class="dm"><span class="note">(${POS[r[2]] || r[2]})</span> ${esc(r[3])}</div>
<div class="dsec">Örnek</div><p class="dex">${esc(r[4])}<em>${esc(r[5])}</em></p>
${r[10].length ? `<div class="dsec">Eş anlamlılar</div>${chips(r[10])}` : ""}${r[11].length ? `<div class="dsec">Zıt anlamlılar</div>${chips(r[11])}` : ""}${r[12].length ? `<div class="dsec">Kelime ailesi</div>${chips(r[12])}` : ""}
<div class="dsec">Bilgi</div><div class="wchips"><span class="wchip a">${lvTxt}</span>${r[7] ? `<span class="wchip">${CATTR[r[7]] || r[7]}</span>` : ""}<span class="wchip">${FRQ[r[8]]}</span></div>`, () => { $("#dsp").onclick = () => spk1(r[1]) });
  }

  const ambLock = s => !!(typeof NATIVE !== "undefined" && NATIVE && !isPrem() && s.prem);
  function ambGuard() { try { const c = Amb.SCENES.find(x => x.id === Amb.scene); if (c && ambLock(c)) Amb.setScene("cabin") } catch (e) { } }
  window.ambGuard = ambGuard;
  function ambSheet() {
    ambGuard();
    const row = s => { const lk = ambLock(s); return `<button class="ambrow ${Amb.scene === s.id ? "on" : ""}${lk ? " plck" : ""}" data-s="${s.id}"><span class="sw2" data-i="${s.id}" style="background:${Amb.thumb && Amb.thumb(s.id) ? `url(${Amb.thumb(s.id)}) center/cover` : `linear-gradient(160deg,${s.prev[0]},${s.prev[1]})`}">${lk ? ic("lock", 15) : ""}</span><span>${s.name}<small>${s.sound ? "Hafif ortam sesiyle" : "Sessiz arka plan"}</small></span>${lk ? `<span class="pchip">${ic("crown", 12)}Premium</span>` : `<span class="ck">${Amb.scene === s.id ? ic("check", 20) : ""}</span>`}</button>` };
    sheet("Ambiyans", `${Amb.SCENES.map(row).join("")}
<div class="ambrow ${Amb.snd ? "on" : ""}" id="asn" style="margin-top:12px"><span><b>Ortam sesi</b><small>Yağmur, ateş çıtırtısı, dalga… kısık seviyede</small></span><span class="ck">${Amb.snd ? ic("check", 20) : ""}</span></div>
<div class="ambvol"><span class="note">Ses</span><input type="range" id="avl" min="0" max="100" value="${Math.round(Amb.vol * 100)}"></div>`, close => {
      document.querySelectorAll(".ambrow[data-s]").forEach(b => b.onclick = () => { const sc = Amb.SCENES.find(x => x.id === b.dataset.s); if (sc && ambLock(sc)) { close(); noadsSheet(); return } Amb.setScene(b.dataset.s); if (Amb.snd) Amb.setSound(true); close(); ambSheet() });
      $("#asn").onclick = () => { Amb.setSound(!Amb.snd); close(); ambSheet() };
      $("#avl").oninput = e => Amb.setVol(e.target.value / 100);
      try { Amb.makeThumbs(id => { if (!id) return; const e = document.querySelector(`.sw2[data-i="${id}"]`), u = Amb.thumb(id); if (e && u) e.style.background = `url(${u}) center/cover` }) } catch (e) { }
    });
  }


  /* ---- Kendi kelimelerim ---- */
  function mineHome() {
    if (!ACC) return gateView(); stop(); Amb.unmount(); db.mine = db.mine || [];
    const L = db.mine;
    app.innerHTML = `<div class="in tab tpg np">${phead("Kendi kelimelerim", "Eklediklerin Kartlarım'a da düşer", "mbk")}
<div class="phero" style="padding:16px"><div class="pht"><div class="phh" style="font:700 22px Outfit,Inter,sans-serif">${L.length} kelime</div></div><button class="btn cta" id="madd" style="margin-top:12px">+ Kelime ekle</button>${L.length ? `<button class="btn alt" id="mplay" style="margin-top:8px">Akışta aç</button>` : ""}</div>
<div class="card plist" style="margin-top:14px">${L.length ? L.map((m, i) => `<div class="prow"><div class="sx"><b>${esc(m.w)}</b><span class="note">${esc(m.tr)}</span></div><button class="ibtn" data-del="${i}" aria-label="Sil">✕</button></div>`).join("") : `<div class="ia sm">${art("kendi", { burst: 1 })}</div><p class="note" style="padding:0 14px 14px;text-align:center">Henüz kelime eklemedin. Öğrenmek istediğin bir kelimeyi anlamıyla birlikte ekle.</p>`}</div></div>${nav("t")}`;
    bindNav();
    $("#mbk").onclick = topicsHome;
    $("#madd").onclick = () => sheet("Kelime ekle", `<div class="field" style="margin-top:4px"><label for="mw">${LX.de ? "Almanca" : "İngilizce"} kelime</label><input type="text" id="mw" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="40"></div><div class="field"><label for="mt">Türkçe anlamı</label><input type="text" id="mt" maxlength="80"></div><div class="field"><label for="me">Örnek cümle (isteğe bağlı)</label><input type="text" id="me" autocapitalize="off" maxlength="140"></div><button class="btn cta" id="msv" style="margin-top:8px">Kaydet</button><p class="note" id="mer" style="color:var(--red);min-height:18px"></p>`, close => {
      $("#msv").onclick = () => {
        const w = $("#mw").value.trim(), t = $("#mt").value.trim(), e = $("#me").value.trim();
        if (!w || !t) { $("#mer").textContent = "Kelime ve anlamı yaz"; return }
        if (L.some(m => m.w.toLowerCase() === w.toLowerCase())) { $("#mer").textContent = "Bu kelime zaten ekli"; return }
        const lv = wv().placed || "A1", id = "m-" + Date.now().toString(36);
        L.unshift({ id, w, tr: t, ex: e, lv }); db.deck.push({ id, word: w, level: lv, def: t, ex: e, ipa: "", clue: "", letter: w[0].toUpperCase() }); save(); close(); mineHome();
      };
    });
    app.querySelectorAll("[data-del]").forEach(b => b.onclick = () => { const m = L.splice(+b.dataset.del, 1)[0]; const k = db.deck.findIndex(x => x.id === m.id); if (k >= 0) db.deck.splice(k, 1); save(); mineHome() });
    const pl = $("#mplay"); if (pl) pl.onclick = () => wordsHome({ mine: true, title: "Kendi kelimelerim" });
  }

  /* ---- Konular ---- */
  const TART = ["aile", "vucut", "yemek", "ev", "giyim", "okul", "is", "ulasim", "doga", "hayvan", "alisveris", "teknoloji", "spor", "duygu", "toplum", "zaman", "bilim", "sanat", "eylemler", "sifat"];
  const TGRP = [["Günlük hayat", [0, 1, 2, 3, 4, 10, 15]], ["Okul, iş ve dünya", [5, 6, 7, 11, 14, 16]], ["Doğa ve eğlence", [8, 9, 12, 17, 13]], ["Dil", [18, 19]]];
  const TCNT = { 16: 88, 17: 51, 18: 783, 19: 2605 }; /* kategoriye dayanan konuların kelime sayısı */
  const LVD = { A1: "Başlangıç", A2: "Temel", B1: "Orta", B2: "Üst orta", C1: "İleri", C2: "Usta" };
  const atile = (d, name, sub, art, extra, lk) => `<button class="at${lk ? " plk" : ""}" ${d} ${extra || ""}><span class="ata">${window.art(art, { burst: 1 })}</span><b>${esc(name)}</b>${sub ? `<small>${sub}</small>` : ""}${lk ? `<i class="lkb">${ic("lock", 18)}</i>` : ""}</button>`;
  async function topicsHome() {
    if (!ACC) return gateView(); stop(); Amb.unmount();
    let T = {}; try { T = await loadTopics() } catch (e) { }
    const kn = Object.keys(wv().known).length, dk = db.deck.length;
    app.innerHTML = `<div class="in tpg np" style="position:relative"><button class="pgear" id="tsr" aria-label="Kelime ara">${ic("search", 20)}</button><h1 class="nph">Konuları keşfet</h1><p class="npsub">${(NATIVE && !isPrem()) ? "Konularda ilk 3 kelime ücretsiz, devamı Premium" : "Bir konu seç, o konunun kelimeleri aksın"}</p>${(NATIVE && !isPrem()) ? `<button class="pwban" id="tpr"><div><b>Her şeyin kilidini aç</b><span>Reklamsız, sınırsız oyun ve Yolculuk${trialOk() ? " · 3 gün ücretsiz" : ""}</span></div><i>${ic("crown", 38)}</i></button>` : ""}
<div class="agrid">${atile('data-t="known"', "Bildiklerim", kn + " kelime", "bildik")}${atile('data-t="deck"', "Kartlarım", (window.deckDue && deckDue() ? deckDue() + " tekrar bekliyor" : dk + " kelime"), "kart")}${atile('data-t="mine"', "Kendi kelimelerim", (db.mine || []).length + " kelime", "kendi")}</div>
${GR.section()}${TGRP.map(([g, ix]) => `<h2 class="tsec">${g}</h2><div class="agrid">${ix.map(i => atile(`data-t="${i}"`, THEMES[i][0], THEMES[i][2] && T[THEMES[i][2]] ? T[THEMES[i][2]].length + "+ kelime" : TCNT[i] ? TCNT[i] + "+ kelime" : "", TART[i], "", NATIVE && !isPrem())).join("")}</div>`).join("")}
<h2 class="tsec">Seviyeye göre</h2><div class="agrid">${LGN.map((n, i) => atile(`data-l="G${i}"`, n, ["Temel kelimeler", "Günlük konuşma", "Akademik ve ileri"][i], ["bas", "orta", "ileri"][i], "", lvLocked(i))).join("")}</div></div>${nav("t")}`;
    bindNav(); $("#tsr").onclick = searchView; { const tp = $("#tpr"); if (tp) tp.onclick = noadsSheet }
    app.querySelector(".tpg").onclick = e => {
      const b = e.target.closest("[data-t],[data-l]"); if (!b) return;
      if (b.dataset.l) { if (lvLocked(+b.dataset.l[1])) return noadsSheet(); return wordsHome({ lv: b.dataset.l, title: "" }) }
      const k = b.dataset.t;
      if (k === "mine") return mineHome();
      if (k === "known") { if (!kn) return toastMsg("Kelimelerde ✓ simgesine dokun, burada görünsün"); wordsHome({ known: true }) }
      else if (k === "deck") review(true);
      else { const t = THEMES[+k]; wordsHome({ topic: t[2] || null, cat: t[3] || null, title: t[0] }) }
    };
  }


  /* ---- Seviye tespit testi: 15 soru, uyarlanır ---- */
  const REG = /^\((?=[^)]*(?:AmE|BrE|dil|resm|argo|eski|mecaz|konuşma))[^)]*\)\s*(?=\S)/i;
  /* Yolculuk bölümlerini seçen eski ölçü: değişirse bölümler kayar, dokunma */
  const shortJ = t => { let s = String(t).replace(/^\(1\)\s*/, "").split(/\s*\(2\)|;/)[0].trim(); if (s.length > 44) { const c = s.lastIndexOf(",", 44); s = s.slice(0, c > 10 ? c : 44) } return s.replace(/[.\s]+$/, "") };
  const short = t => { let s = String(t).replace(/^\(1\)\s*/, "").split(/\s*\(2\)|;/)[0].trim(); if (REG.test(s)) { s = s.replace(REG, ""); s = s.charAt(0).toLocaleUpperCase("tr") + s.slice(1) } if (s.length > 44) { const c = s.lastIndexOf(",", 44); s = s.slice(0, c > 10 ? c : 44) } return s.replace(/[.\s]+$/, "") };
  const PT = { i: 0, L: 2, hist: [], ok: 0, used: new Set() }, PTN = 15;
  function placement() {
    if (!ACC) return gateView(); stop(); Amb.unmount();
    app.innerHTML = `<div class="in ptp ptw"><div class="ia">${art("test", { burst: 1 })}</div><h1>Seviyeni belirleyelim</h1>
<p class="note">Kelimeler doğru seviyeden başlasın. Sorular senin cevaplarına göre kolaylaşır ya da zorlaşır.</p>
<div class="pwchips"><span>${ic("check", 13)}${PTN} kısa soru</span><span>${ic("check", 13)}Yaklaşık 2 dakika</span><span>${ic("check", 13)}Tahmin etme, “Bilmiyorum” de</span></div>
<button class="btn cta" id="pts">Teste başla</button></div>`;
    $("#pts").onclick = () => { Object.assign(PT, { i: 0, L: 2, hist: [], ok: 0, used: new Set() }); ptQ() };
  }
  async function ptQ() {
    if (PT.i >= PTN) return ptEnd();
    const lv = LVS[PT.L]; let a; try { a = await loadLv(lv) } catch (e) { app.innerHTML = `<div class="in ptp" style="padding-top:80px;text-align:center"><p class="note">Sorular yüklenemedi. İnternet bağlantını kontrol et.</p><button class="btn cta" id="ptr">Tekrar dene</button></div>`; $("#ptr").onclick = ptQ; return }
    const ok = a.filter(r => r[9] && r[8] <= 1 && (LX.de ? LX.single(r[1]) : !r[1].includes(" ")) && !PT.used.has(r[1]) && short(r[3]).length <= 40);
    const r = ok[Math.floor(Math.random() * ok.length)] || a[0]; PT.used.add(r[1]);
    const first = x => short(x[3]).toLowerCase().split(/[ ,]/)[0], key = first(r);
    let pool = a.filter(x => x[9] && x[2] === r[2] && x[1] !== r[1] && first(x) !== key && short(x[3]).length <= 40); if (pool.length < 3) pool = a.filter(x => x[1] !== r[1] && first(x) !== key && short(x[3]).length <= 40);
    const opts = shuf(shuf(pool).slice(0, 3).map(x => ({ t: short(x[3]), c: 0 })).concat([{ t: short(r[3]), c: 1 }]));
    app.innerHTML = `<div class="in ptp" style="padding-top:26px"><div style="height:6px;border-radius:3px;background:var(--grey);overflow:hidden"><div style="height:100%;width:${PT.i / PTN * 100}%;background:var(--acc);transition:width .3s"></div></div>
<p class="note" style="text-align:center;margin:10px 0 24px">Soru ${PT.i + 1} / ${PTN}</p>
<div style="text-align:center"><div class="wdh" style="font-size:52px">${esc(r[1])}</div><div class="dp"><button class="wipa" id="ptsp" style="background:var(--grey);color:var(--ink);border-color:var(--line)">${esc(r[6] || "")} ${ic("spk", 18)}</button></div></div>
<div style="margin-top:22px">${opts.map((o, i) => `<button class="ambrow" data-o="${i}" style="justify-content:center;text-align:center;font-size:15.5px;padding:15px 10px">${esc(o.t)}</button>`).join("")}<button class="ambrow" data-o="-1" style="justify-content:center;color:var(--mut);padding:13px 10px">Bilmiyorum</button></div></div>`;
    $("#ptsp").onclick = () => spk1(r[1]);
    let done = false; app.querySelectorAll("[data-o]").forEach(b => b.onclick = () => {
      if (done) return; done = true; const i = +b.dataset.o, good = i >= 0 && opts[i].c === 1; PT.hist.push(PT.L); if (good) PT.ok++;
      try { hap("tap") } catch (e) { }
      app.querySelectorAll("[data-o]").forEach(x => { x.style.pointerEvents = "none"; if (x !== b) x.style.opacity = ".55" });
      b.style.transition = "transform .12s,border-color .12s,background .12s"; b.style.transform = "scale(.97)"; b.style.borderColor = "var(--acc)"; b.style.background = "rgba(224,162,28,.14)";
      PT.L = good ? Math.min(5, PT.L + 1) : Math.max(0, PT.L - 1); PT.i++;
      setTimeout(() => {
        b.style.transform = ""; app.querySelectorAll("[data-o]").forEach(x => { x.style.opacity = "" });
        if (i >= 0) { b.style.background = good ? "rgba(91,166,128,.18)" : "rgba(207,106,88,.16)"; b.style.borderColor = good ? "#5ba680" : "#cf6a58"; }
        if (!good) app.querySelectorAll("[data-o]").forEach(x => { const j = +x.dataset.o; if (j >= 0 && opts[j].c) { x.style.borderColor = "#5ba680"; x.style.background = "rgba(91,166,128,.12)" } });
        try { hap(good ? "ok" : "bad") } catch (e) { }
        setTimeout(ptQ, good ? 650 : 1500);
      }, 380);
    });
  }
  function ptEnd() {
    const h = PT.hist.slice(5), mean = h.reduce((a, b) => a + b, 0) / h.length; let L = Math.floor(mean + .15); if (PT.ok < 3) L = 0; L = Math.max(0, Math.min(5, L));
    const lv = LVS[L]; app.innerHTML = `<div class="in ptp" style="padding-top:60px;text-align:center"><p class="note">Tahmini seviyen</p><div class="wdh" style="font-size:52px;color:var(--acc);margin:10px 0">${lgn(lv)}</div>
<p class="note" style="max-width:300px;margin:0 auto 6px">${PTN} sorudan ${PT.ok} tanesini bildin. Kelimeler bu seviyeden başlayacak. Testi istediğin zaman Profil bölümünden yeniden yapabilirsin.</p>
<button class="btn cta" id="ptg" style="margin-top:20px">Kelimelere başla</button></div>`;
    $("#ptg").onclick = () => { try { LVS.slice(0, L + 1).forEach(l => { db.unlocked[l] = db.unlocked[l] || Date.now() }); db.settings.lv = lv } catch (e) { } wv().placed = lv; WV.lv = lgKey(lv); WV.all = false; save(); wordsHome() };
  }

  /* ---- Arama ---- */
  let ALLR = null;
  async function searchView() {
    if (!ACC) return gateView(); stop(); Amb.unmount();
    app.innerHTML = `<div class="in srp"><div style="display:flex;gap:8px;align-items:center;margin:4px 0 12px"><button class="ibtn" id="sbk" aria-label="Geri">${ic("back", 18)}</button><input type="text" id="sq" placeholder="Kelime ara (${LX.de ? "Almanca" : "İngilizce"} ya da Türkçe)" autocomplete="off" autocapitalize="off" spellcheck="false" style="margin:0"></div><div id="sres"><p class="note" style="text-align:center;margin-top:30px">Sözlük yükleniyor…</p></div></div>${nav("w")}`;
    bindNav(); $("#sbk").onclick = () => wordsHome();
    try { if (!ALLR) ALLR = (await Promise.all(LVS.map(l => loadLv(l)))).flat() } catch (e) { $("#sres").innerHTML = '<p class="note" style="text-align:center">Yüklenemedi.</p>'; return }
    const inp = $("#sq"); if (!inp) return; $("#sres").innerHTML = `<p class="note" style="text-align:center;margin-top:30px">${ALLR.length.toLocaleString("tr")} kelimede ara.</p>`; inp.focus();
    let T; inp.oninput = () => { clearTimeout(T); T = setTimeout(() => doSearch(inp.value), 120) };
  }
  function doSearch(v) {
    const q = v.trim().toLocaleLowerCase("tr"), el = $("#sres"); if (!el) return; if (q.length < 2) { el.innerHTML = '<p class="note" style="text-align:center;margin-top:30px">En az 2 harf yaz.</p>'; return }
    const e = [], st = [], ct = [], tr = [], te = [], tks = t => short(t).toLocaleLowerCase("tr").split(",").map(x => x.trim());
    for (const r of ALLR) { const w = r[1].toLowerCase(); if (w === q) e.push(r); else if (tks(r[3]).includes(q)) te.push(r); else if (w.startsWith(q)) st.push(r); else if (w.includes(q)) ct.push(r); else if (r[3].toLocaleLowerCase("tr").includes(q)) tr.push(r); }
    const rows = e.concat(te.sort((a, b) => a[8] - b[8]).slice(0, 12), st.sort((a, b) => a[8] - b[8] || a[1].length - b[1].length), ct, tr).slice(0, 50);
    el.innerHTML = rows.length ? rows.map((r, i) => `<button class="ambrow" data-r="${i}"><span style="min-width:0"><b>${esc(r[1])}</b> <span class="note">(${POS[r[2]] || r[2]})</span><small style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(short(r[3]))}</small></span><span class="note" style="margin-left:auto;font-size:12px">${lgn(r[14])}</span></button>`).join("") : '<p class="note" style="text-align:center;margin-top:30px">Sonuç yok.</p>';
    el.onclick = ev => { const b = ev.target.closest("[data-r]"); if (b) infoSheet(rows[+b.dataset.r]) };
  }

  /* ---- Seri (gün gün kelime çalışma serisi) ---- */
  /* Günün hedefi: 5 kelime + 1 Yolculuk bölümü. actFrom'dan önceki günler eski kurala göre (sadece 5 kelime) sayılır */
  const wOk = d => (wv().day[d] || 0) >= 5, aOk = d => { const W = wv(); return !!(W.act && W.act[d]) || d < W.actFrom };
  const dAct = d => wOk(d) && aOk(d);
  function goalCheck() { const W = wv(), d = istDate(); if (!dAct(d) || (W.pop && W.pop[d]) || !document.getElementById("wv") || document.getElementById("ov")) return; (W.pop = W.pop || {})[d] = 1; save(); streakPop() }
  function actDone() { const W = wv(), d = istDate(); (W.act = W.act || {}); if (W.act[d]) return; W.act[d] = 1; save(); setTimeout(goalCheck, 900); try { window.stkSched && window.stkSched(false) } catch (e) { } }
  window.actDone = actDone;
  /* Seri: haftada (Pzt–Paz) 3 kaçırma hakkı donar, 4. kaçırma seriyi sıfırlar */
  const wkKey = d => { const t = new Date(d + "T12:00:00Z"); t.setUTCDate(t.getUTCDate() - ((t.getUTCDay() + 6) % 7)); return t.toISOString().slice(0, 10) };
  const FREEZE = 3;
  function streakInfo() {
    let d = istDate(), n = 0, i = 0, start = ""; const fz = new Set(), miss = {}; if (!dAct(d)) d = dprev(d);
    while (i++ < 4000) {
      if (dAct(d)) { n++; start = d; d = dprev(d); continue }
      const k = wkKey(d); if ((miss[k] || 0) >= FREEZE) break; miss[k] = (miss[k] || 0) + 1; fz.add(d); d = dprev(d);
    }
    fz.forEach(x => { if (!start || x < start) fz.delete(x) });
    return { n, fz, start };
  }
  function wvStreak() { return streakInfo().n }
  function weekDays() { const t = new Date(istDate() + "T12:00:00Z"), wd = (t.getUTCDay() + 6) % 7; return Array.from({ length: 7 }, (_, i) => { const x = new Date(t); x.setUTCDate(t.getUTCDate() - wd + i); return x.toISOString().slice(0, 10) }) }
  const BADGE = `<svg viewBox="0 0 200 240" width="26" height="31" aria-hidden="true"><path d="M104 6C112 52 170 82 178 142C185 200 148 234 100 234C52 234 15 200 24 144C30 100 60 80 72 38C84 54 90 74 92 94C100 66 101 36 104 6Z" fill="var(--f1,#e8a93a)"/><path d="M98 74C104 112 146 134 150 174C154 208 128 230 98 230C68 230 44 208 50 174C55 148 76 134 83 106C89 116 92 126 94 136C98 116 98 96 98 74Z" fill="var(--f2,#e4684a)"/><path d="M100 118C108 150 142 160 142 196C142 220 124 232 100 232C76 232 58 220 58 196C58 160 92 150 100 118Z" fill="#f6efe2"/></svg>`;
    const SNOW = '<svg viewBox="0 0 24 24" width="22" height="22"><g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/><path d="M9.5 4.8L12 6.5l2.5-1.7M9.5 19.2L12 17.5l2.5 1.7"/></g></svg>', DNAMES = ["Pz", "Pt", "Sa", "Ça", "Pe", "Cu", "Ct"], CHK = '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#1b1410" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function streakWeek() {
    const SI = streakInfo(), st = SI.n, today = istDate(), dadd = (d, n) => { const t = new Date(d + "T12:00:00Z"); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10) };
    let first = today; if (st > 0) { const d = dAct(today) ? today : dprev(today), span = Math.round((new Date(d + "T12:00:00Z") - new Date(SI.start + "T12:00:00Z")) / 864e5) + 1; first = dadd(SI.start, 7 * Math.floor((span - 1) / 7)) }
    const wk = Array.from({ length: 7 }, (_, i) => dadd(first, i)), today_ = today;
    const html = wk.map(d => { const on = dAct(d), cur = d === today_, fz = !on && d < today_; return `<div class="wkd${on ? " on" : ""}${fz ? " fz" : ""}${cur ? " cur" : ""}" data-d="${d}"><span>${DNAMES[new Date(d + "T12:00:00Z").getUTCDay()]}</span><i>${on ? BADGE : fz ? SNOW : ""}</i></div>` }).join("");
    const saved = SI.fz.has(dadd(today, -1));
    return { st, html, saved, doneToday: dAct(today) };
  }
  function streakPop() {
    if (document.getElementById("ov") || !document.getElementById("wv")) return; const { st: n, html, saved, doneToday } = streakWeek(); try { window.stkSched && window.stkSched(false) } catch (e) { }
    const o = document.createElement("div"); o.className = "ov stkov"; o.id = "ov";
    const em = [[-34, 12, 0], [-12, 8, .7], [18, 14, 1.3], [40, 9, 1.9], [4, 11, 2.3]].map(([x, l, dl]) => `<i class="stkx-e" style="left:${95 + x}px;--dx:${x > 0 ? 14 : -14}px;animation-delay:${dl}s"></i>`).join("");
    const flame = `<svg viewBox="0 0 200 240" aria-hidden="true"><g class="stkx-o"><path d="M104 6C112 52 170 82 178 142C185 200 148 234 100 234C52 234 15 200 24 144C30 100 60 80 72 38C84 54 90 74 92 94C100 66 101 36 104 6Z" fill="var(--f1)"/></g><g class="stkx-m"><path d="M98 74C104 112 146 134 150 174C154 208 128 230 98 230C68 230 44 208 50 174C55 148 76 134 83 106C89 116 92 126 94 136C98 116 98 96 98 74Z" fill="var(--f2)"/></g><g class="stkx-i"><path d="M100 118C108 150 142 160 142 196C142 220 124 232 100 232C76 232 58 220 58 196C58 160 92 150 100 118Z" fill="var(--f3)"/></g></svg>`;
    const title = saved ? "Serini kurtardın!" : n > 1 ? n + ". gün! Serin devam ediyor" : "Seri başladı!";
    o.innerHTML = `<div class="stkx${saved ? " sv" : ""}"><button class="stkx-sh" id="stks" aria-label="Paylaş">${ic("share", 22)}</button><div class="stkx-av"><div class="stkx-glow"></div>${window.alev(saved ? "low" : "blaze", { size: 150 })}<div class="stkx-nb" id="stkn">${Math.max(n - 1, 0)}</div></div><h2>${title}</h2><div class="stkx-wk"><div class="wkr">${html}</div><p>${doneToday ? "Serini büyütmek için yarın tekrar gel" : wOk(istDate()) ? "Kelimeler tamam, bir Yolculuk bölümü kaldı" : "Bugün 5 kelime ve 1 Yolculuk bölümü tamamlayınca serin devam eder"}</p></div><button class="btn cta" id="stk">Yarın da buradayım</button></div>`;
    document.body.appendChild(o); try { hap("tap") } catch (e) { } setTimeout(() => { try { window.alevCheer() } catch (e) { } }, 700);
    const nn = $("#stkn"); if (nn && n > 0) setTimeout(() => { nn.textContent = n }, 650);
    const close = () => { o.remove(); try { window.stkSched && window.stkSched(true) } catch (e) { } }; $("#stk").onclick = close; o.onclick = e => { if (e.target === o) close() };
    $("#stks").onclick = () => { if (window.XShare) { window.XShare(n); return } const t = `LexiRace'te ${n} günlük serim var! 🔥`; try { if (navigator.share) navigator.share({ text: t }); else if (navigator.clipboard) { navigator.clipboard.writeText(t); toastMsg("Kopyalandı") } } catch (e) { } };
  }


  /* ---- Profil: kelime ilerlemesi ---- */
  window.wvProfile = () => {
    const W = wv(), kn = Object.keys(W.known).length, sn = Object.keys(W.sn || {}).length, st = wvStreak();
    const days = streakWeek().html;
    const tile = (k, a, n, s, big) => `<button class="at" data-pt="${k}"><div class="ata">${art(a)}</div><b>${n}</b><small>${s}</small></button>`;
    const pl = typeof W.placed === "string" && W.placed.length === 2 ? lgn(W.placed) : null;
    return `<div class="card pstreak"><div class="psh"><div><div class="psn">${st}</div><div class="psl">günlük seri</div></div><div class="psa">${window.alev(window.alevState(), { size: 62 })}</div></div><div class="wkr">${days}</div><div id="xstk"></div><p class="note" style="margin:10px 0 0;text-align:center">Günü saymak için 5 kelime gör ve 1 Yolculuk bölümü bitir</p></div><div id="xprof"></div>
    <div class="agrid two pf">${tile("kn", "bildik", "Bildiklerim", kn + " kelime")}${tile("dk", "kart", "Kartlarım", (window.deckDue && deckDue() ? deckDue() + " tekrar bekliyor" : db.deck.length + " kelime"))}${tile("sn", "gorulen", "Görülenler", sn + " kelime")}${tile("gm", "genel", "Oyunlar", db.games.length + " oyun")}</div><div id="xprof2"></div>
    ${typeof NATIVE !== "undefined" && NATIVE && !isPrem() ? `<button class="card ptest" id="pna"><div class="pta">${art("genel")}</div><div class="ptx"><b>LexiRace Premium</b><span>Reklamsız · aylık abonelik</span></div><span class="chev">›</span></button>` : ""}<button class="card ptest" id="rpt"><div class="pta">${art("test")}</div><div class="ptx"><b>Seviye testi</b><span>${pl ? "Şu an: " + pl + " · yeniden çöz" : "Seviyeni öğren"}</span></div><span class="chev">›</span></button>`;
  };
  /* ---- Yolculuk: bölüm bölüm, adım adım (izometrik yol) ---- */
  const CHW = 8, jCache = {}, JCm = {}; let JL = null;
  const LVN = { A1: "Herkesin bilmesi gereken kelimeler", A2: "Günlük hayatın kelimeleri", B1: "Akıcılığa giden yol", B2: "Daha net anlatmak için", C1: "İnce anlamlar, güçlü ifadeler", C2: "Ustalık" };
  const STEPS = [
    { k: "learn", n: "Kelimeleri tanı", d: "8 yeni kelimeyi dinle ve oku", g: "Aa" },
    { k: "guess", n: "Kelimeyi bul", d: "Tanımı oku, doğru kelimeyi seç", g: "?" },
    { k: "listen", n: "Dinle ve seç", d: "Kelimeyi duy, yazılışını seç", g: "♪" },
    { k: "match", n: "Eşleştir", d: "Kelimeleri anlamlarıyla eşleştir", g: "⇄" },
    { k: "type", n: "Kelimeyi yaz", d: "Anlamı oku, kelimeyi kendin yaz", g: "Tt" }];
  const jd = () => { const w = wv(); w.j = w.j || {}; w.j.done = w.j.done || {}; w.j.steps = w.j.steps || {}; w.j.err = w.j.err || {}; w.j.dd = w.j.dd || {}; return w.j };
  const hsh = id => id.split("").reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  async function jChapters(lv) {
    if (jCache[lv]) return jCache[lv];
    const a = (await loadLv(lv)).filter(r => r[9] && r[8] <= 1 && (LX.de ? LX.single(r[1]) : !r[1].includes(" ")) && shortJ(r[3]).length <= 40 && r[3].length < 140);
    a.sort((x, y) => x[8] - y[8] || hsh(x[0]) - hsh(y[0])); const out = []; for (let i = 0; i + CHW <= a.length; i += CHW) out.push(a.slice(i, i + CHW)); return (jCache[lv] = out);
  }
  const jBase = () => { const p = wv().placed, l = typeof p === "string" && p.length === 2 ? p : (db.settings && db.settings.lv) || "A1"; return Math.max(0, LVS.indexOf(l)) };
  const jOpen = (g, n, chs) => { const D = jd().done; return n === 0 ? g <= lgi(LVS[jBase()]) : !!D[chs.keys[n - 1]] };
  const jSt = key => jd().steps[key] || 0;
  const jGate = (chs, n) => { if (n === 0 || typeof NATIVE === "undefined" || !NATIVE || (typeof AD !== "undefined" && AD.off)) return false; const M = jd(); ; M.ad = M.ad || {}; const k = chs.keys[n]; if (M.ad[k] || (M.steps[k] || 0) > 0 || M.done[k]) return false; return M.dd[chs.keys[n - 1]] === istDate() };
  async function jChaptersG(g) { const a = await jChapters(LVS[2 * g]), b = await jChapters(LVS[2 * g + 1]), out = a.concat(b); out.keys = a.map((_, i) => LVS[2 * g] + "-" + i).concat(b.map((_, i) => LVS[2 * g + 1] + "-" + i)); return out }
  const LGDESC = ["Temel kelimeler, günlük hayat", "Akıcılığa giden yol", "İnce anlamlar, güçlü ifadeler"];

  /* izometrik çizim yardımcıları */
  const PTS = [[180, 156], [118, 256], [226, 356], [130, 456], [214, 556]];
  const diaPts = (x, y, w, h) => `${x},${y - h / 2} ${x + w / 2},${y} ${x},${y + h / 2} ${x - w / 2},${y}`;
  function cuboid(x, y, w, d, h, c) {
    const u = [.866 * w, -.5 * w], v = [-.866 * d, -.5 * d], P = (a, b, up) => `${(x + a).toFixed(1)},${(y + b - (up ? h : 0)).toFixed(1)}`;
    const L = [v[0], v[1]], R = [u[0], u[1]], B = [u[0] + v[0], u[1] + v[1]];
    let win = ""; for (let i = 1; i < 4; i++) { const t = i / 4; win += `<line x1="${(x + u[0] * .12).toFixed(1)}" y1="${(y + u[1] * .12 - h * t).toFixed(1)}" x2="${(x + u[0] * .88).toFixed(1)}" y2="${(y + u[1] * .88 - h * t).toFixed(1)}" stroke="rgba(255,255,255,.07)" stroke-width="2"/>` }
    return `<g><polygon points="${P(0, 0)} ${P(...L)} ${P(...L, 1)} ${P(0, 0, 1)}" fill="${c[1]}"/><polygon points="${P(0, 0)} ${P(...R)} ${P(...R, 1)} ${P(0, 0, 1)}" fill="${c[2]}"/>${win}<polygon points="${P(0, 0, 1)} ${P(...R, 1)} ${P(...B, 1)} ${P(...L, 1)}" fill="${c[0]}"/></g>`;
  }
  function pathSvg(key, n, avatar) {
    const S = jSt(key), W = 124, Hh = 72, T = 20; let g = "";
    const decor = cuboid(18, 250, 44, 40, 78, ["#5a4d3e", "#3a3128", "#2c251e"]) + cuboid(356, 190, 50, 44, 110, ["#5f5b45", "#3b3a2b", "#2b2a1f"]) + cuboid(352, 400, 40, 40, 58, ["#5a4a44", "#3a2e2a", "#2b221f"]) + cuboid(22, 470, 42, 38, 46, ["#4d5a58", "#2f3a38", "#222b2a"]);
    for (let i = 0; i < PTS.length - 1; i++) g += `<line x1="${PTS[i][0]}" y1="${PTS[i][1] + 6}" x2="${PTS[i + 1][0]}" y2="${PTS[i + 1][1] + 6}" stroke="rgba(255,255,255,.2)" stroke-width="3" stroke-dasharray="1 9" stroke-linecap="round"/>`;
    STEPS.forEach((st, i) => {
      const [cx, cy] = PTS[i], state = S > i ? "done" : S === i ? "cur" : "lock";
      const top = state === "done" ? "#d49a4e" : state === "cur" ? "#4b4136" : "#37322d", side = state === "done" ? "#8c5a1f" : state === "cur" ? "#2b251f" : "#26221e", hi = state === "done" ? "#e4b270" : state === "cur" ? "#564a3d" : "#3e3833";
      const gl = state === "done" ? "✓" : state === "lock" ? "" : st.g, gc = state === "done" ? "#2a1a07" : state === "cur" ? "#f3ede5" : "rgba(255,255,255,.35)";
      g += `<g class="jt" data-s="${i}" data-st="${state}"><polygon points="${cx - W / 2},${cy} ${cx},${cy + Hh / 2} ${cx + W / 2},${cy} ${cx + W / 2},${cy + T} ${cx},${cy + Hh / 2 + T} ${cx - W / 2},${cy + T}" fill="${side}" stroke="${side}" stroke-width="16" stroke-linejoin="round"/>
<polygon points="${diaPts(cx, cy, W, Hh)}" fill="${top}" stroke="${top}" stroke-width="16" stroke-linejoin="round"/><polygon points="${diaPts(cx, cy, W - 34, Hh - 19)}" fill="${hi}" stroke="${hi}" stroke-width="6" stroke-linejoin="round"/>
${state === "cur" ? `<polygon class="jring" points="${diaPts(cx, cy + 3, W + 30, Hh + 16)}" fill="rgba(212,154,78,.13)" stroke="#d49a4e" stroke-width="3" stroke-linejoin="round"/>` : ""}
${state === "lock" ? `<g transform="translate(${cx},${cy + 2})" opacity=".4"><rect x="-8" y="-3" width="16" height="12" rx="3" fill="#fff"/><path d="M-5 -3v-4a5 5 0 0 1 10 0v4" fill="none" stroke="#fff" stroke-width="2.4"/></g>` : (state === "done" ? `<path transform="translate(${cx},${cy + 2}) matrix(.866,-.5,.866,.5,0,0)" d="M-13 0l9 10 18-20" fill="none" stroke="${gc}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` : `<text transform="translate(${cx},${cy + 7}) matrix(.866,-.5,.866,.5,0,0)" text-anchor="middle" font-family="Outfit,Inter,sans-serif" font-weight="700" font-size="${st.g.length > 1 ? 26 : 30}" fill="${gc}">${gl}</text>`)}</g>`;
      if (state === "cur" || (S >= STEPS.length && i === STEPS.length - 1)) {
        const lab = state !== "cur" ? "TEKRAR" : i === 0 && n === 0 && S === 0 ? "BAŞLA" : "DEVAM";
        g += `<g class="jav" pointer-events="none">${window.alev(window.alevState(), { size: 78, attrs: `x="${cx - 39}" y="${cy - 86}"` })}
<g transform="translate(${cx},${cy - Math.round(78 * window.alev.scale(window.alevState()) + 50)})"><rect x="-44" y="-17" width="88" height="34" rx="12" fill="#2f2a25" stroke="rgba(255,255,255,.28)" stroke-width="1.5"/><path d="M-7 17l7 8 7-8z" fill="#2f2a25" stroke="rgba(255,255,255,.28)" stroke-width="1.5"/><path d="M-6 16h12" stroke="#2f2a25" stroke-width="3"/><text y="5" text-anchor="middle" font-family="Outfit,Inter,sans-serif" font-weight="700" font-size="13.5" letter-spacing="1.2" fill="#f3ede5">${lab}</text></g></g>`;
      }
    });
    return `<svg viewBox="0 0 360 646" class="jsvg" xmlns="http://www.w3.org/2000/svg">${decor}${g}</svg>`;
  }

  let JF = null;
  async function journeyHome() {
    if (!ACC) return gateView(); try { adLoadInter(); adLoadRew() } catch (e) { } stop(); Amb.unmount(); J = null;
    const base = jBase(); if (JL == null) JL = lgi(LVS[base]); const g = JL;
    app.innerHTML = `<div class="jv"><p class="note" style="text-align:center;padding-top:40vh">Yükleniyor…</p></div>${nav("j")}`; bindNav();
    let chs; try { chs = await jChaptersG(g) } catch (e) { const v = app.querySelector(".jv"); if (v) v.innerHTML = '<p class="note" style="text-align:center;padding-top:40vh">Yüklenemedi. Bağlantını kontrol et.</p>'; return }
    if (!app.querySelector(".jv")) return;
    const D = jd().done; let cur = JCm[g]; if (cur == null) { cur = chs.findIndex((_, n) => jOpen(g, n, chs) && !D[chs.keys[n]]); if (cur < 0) cur = chs.length - 1 }
    cur = Math.max(0, Math.min(chs.length - 1, cur)); JCm[g] = cur;
    const open = jOpen(g, cur, chs), gate = open && jGate(chs, cur), S = jSt(chs.keys[cur]), foc = JF != null && JF.g === g && JF.n === cur ? JF.k : Math.min(S, 4);
    const doneN = chs.filter((_, n) => D[chs.keys[n]]).length, ws = chs[cur], st = STEPS[foc], stState = !open ? "lock" : S > foc ? "done" : S === foc ? "cur" : "lock";
    const sample = ws.slice(0, 3).map(r => r[1]).join(" · ");
    app.querySelector(".jv").innerHTML = `<div class="jtop"><button class="glassb" id="jlvb"><span>${LGN[g]}</span>${ic("chev", 16)}</button><span class="jprog">${doneN} / ${chs.length} bölüm</span></div>
<div class="jhead"><button class="jar" id="jpv" ${cur === 0 ? "disabled" : ""} aria-label="Önceki bölüm">${ic("back", 20)}</button><div><div class="jeb">BÖLÜM ${cur + 1}</div><h1 class="jh1">${esc(LGDESC[g])}</h1><div class="jsam">${esc(sample)} …</div></div><button class="jar" id="jnx" ${cur >= chs.length - 1 || !D[chs.keys[cur]] ? "disabled" : ""} aria-label="Sonraki bölüm" style="transform:scaleX(-1)">${ic("back", 20)}</button></div>
<div class="jmap">${pathSvg(chs.keys[cur], cur, ACC.avatar || "🙂")}</div>
<div class="jcard"><div><div class="jeb">BÖLÜM ${cur + 1} · OYUN ${foc + 1}</div><div class="jct">${st.n}</div><div class="jcd">${!open ? "Önceki bölümü bitirince açılır" : gate ? "Yeni bölüm için kısa bir reklam izle ya da yarın devam et" : stState === "lock" ? "Önce önceki oyunu bitir" : st.d}</div></div><button class="jplay" id="jgo" ${stState === "lock" ? "disabled" : ""}>${gate ? "Aç" : stState === "done" ? "Tekrar" : "Oyna"}</button></div>`;
    $("#jlvb").onclick = () => jChSheet(chs);
    $("#jpv").onclick = () => { JCm[g] = cur - 1; JF = null; journeyHome() }; $("#jnx").onclick = () => { JCm[g] = cur + 1; JF = null; journeyHome() };
    $("#jgo").onclick = () => {
      if (!gate) return jStep(g, cur, foc, chs);
      sheet("Yeni bölüm kilitli", `<p class="note" style="margin:0 0 14px">Bugün bir bölüm bitirdin. Yeni bölüme hemen başlamak için kısa bir reklam izle, ya da yarın reklamsız devam et.</p><button class="btn cta" id="jad">Reklam izle ve aç</button><button class="btn alt" id="jlt" style="margin-top:10px">Yarın devam ederim</button>`, close => {
        $("#jlt").onclick = close;
        $("#jad").onclick = async () => { const b = $("#jad"); b.disabled = true; b.textContent = "Hazırlanıyor…"; let ok = false; try { ok = await adReward() } catch (e) { } if (!ok && !AD.ready) ok = true; if (ok) { const M = jd(); M.ad = M.ad || {}; M.ad[chs.keys[cur]] = 1; save(); close(); journeyHome() } else { b.disabled = false; b.textContent = "Reklam izle ve aç"; toastMsg("Reklam yüklenemedi" + (AD.rerr ? " (" + AD.rerr + ")" : "") + ". Biraz sonra tekrar dene") } };
      });
    };
    app.querySelectorAll(".jt").forEach(el => el.onclick = () => { const k = +el.dataset.s; if (el.dataset.st === "lock") { toastMsg(open ? "Önce önceki oyunu bitir" : "Önce önceki bölümü bitir"); JF = { g, n: cur, k }; journeyHome(); return } JF = { g, n: cur, k }; journeyHome() });
    const sv = app.querySelector(".jv"); const cp = app.querySelector('.jt[data-st="cur"]'); if (cp && sv) { /* görünür alan zaten uygun */ }
  }
  async function jChSheet(chs) {
    const base = lgi(LVS[jBase()]), D = jd().done, g = JL;
    sheet("Bölümler", `<div class="wchips" id="jlv" style="justify-content:center;gap:8px;margin:2px 0 14px">${LGN.map((n, i) => `<button class="wchip ${i === g ? "a" : ""}" data-l="${i}" style="font-size:13.5px;padding:8px 14px">${n}${i > base ? " 🔒" : ""}</button>`).join("")}</div>
<div id="jgrid" style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;max-height:46vh;overflow:auto">${chs.map((_, n) => { const dn = D[chs.keys[n]], op = jOpen(g, n, chs); return `<button class="ambrow" data-n="${n}" ${op ? "" : "disabled"} style="justify-content:center;margin:0;padding:11px 0;flex-direction:column;gap:2px;${dn ? "border-color:#5ba680" : ""};${op ? "" : "opacity:.4"}"><b>${n + 1}</b><span style="font-size:10px;color:${dn ? "#5ba680" : "var(--mut)"}">${dn ? "★".repeat(dn) : op ? "" : "🔒"}</span></button>` }).join("")}</div>`, close => {
      $("#jlv").onclick = e => { const b = e.target.closest("[data-l]"); if (!b) return; if (+b.dataset.l > base) return toastMsg("Önce seviyeni tamamla"); JL = +b.dataset.l; JF = null; close(); journeyHome() };
      $("#jgrid").onclick = e => { const b = e.target.closest("[data-n]"); if (!b || b.disabled) return; JCm[g] = +b.dataset.n; JF = null; close(); journeyHome() };
    });
  }


  /* ---- Pratik: bildiğin seviyeden hızlı oyunlar ---- */
  async function practice(kind, ok) {
    if (!ok) return playGate("p_" + kind, () => practice(kind, true));
    stop(); Amb.unmount(); app.innerHTML = `<div class="in jq"><p class="note" style="text-align:center;padding-top:40vh">Hazırlanıyor…</p></div>`;
    const lv = LVS[Math.max(0, Math.min(5, jBase()))], lv0 = LVS[Math.max(0, LVS.indexOf(lv) - 1)];
    let rows; try { rows = (await loadLv(lv)).concat(lv0 !== lv ? await loadLv(lv0) : []) } catch (e) { app.innerHTML = `<div class="in jq"><p class="note" style="text-align:center;padding-top:40vh">Yüklenemedi. Bağlantını kontrol et.</p><button class="btn alt" id="jb">Geri</button></div>`; $("#jb").onclick = menu; return }
    const base = rows.filter(r => r[9] && r[8] <= 1 && (LX.de ? /^\p{L}{3,16}$/u.test(LX.bare(r[1])) && LX.single(r[1]) : /^[a-z]{3,14}$/i.test(r[1])) && short(r[3]).length <= 40), all = base;
    let q = [], name = "", extra = [];
    if (kind === "guess") { name = "Kelimeyi bul"; { q = shuf(base).slice(0, 10).map(w => ({ t: "guess", w, o: shuf(eng(all, w, 3).concat([w[1]])) })) } }
    else if (kind === "gap" && LX.de) {
      name = "Boşluğu doldur";
      q = shuf(base.filter(r => r[4] && LX.gapRe(r[1]).test(r[4]))).slice(0, 10).map(w => {
        const hit = w[4].match(LX.gapRe(w[1]))[0], a = LX.bare(w[1]), noun = w[2] === "n";
        const bad = shuf(base.filter(x => x[2] === w[2] && LX.bare(x[1]) !== a && !clash(x, w))).slice(0, 3); bad.concat([w]).forEach(x => { extra.push(x) });
        return { t: "gap", w, a: hit, s: w[4].replace(LX.gapRe(w[1]), "_____"), o: shuf(bad.map(x => LX.bare(x[1])).concat([hit])) };
      });
    }
    else if (kind === "gap") {
      name = "Boşluğu doldur";
      const ok = base.filter(r => r[4] && new RegExp("\\b" + r[1] + "\\w{0,3}\\b", "i").test(r[4]));
      q = shuf(ok).slice(0, 10).map(w => ({ t: "gap", w, s: w[4].replace(new RegExp("\\b" + w[1] + "\\w{0,3}\\b", "i"), "_____"), o: shuf(eng(all, w, 3).concat([w[1]]))}));
    } else if (LX.de) {
      name = kind === "ant" ? "Zıt anlamlılar" : "Eş anlamlılar";
      const R2 = await LX.relation(kind, LVS.slice(0, Math.max(2, LVS.indexOf(lv) + 1)), 10, shuf); q = R2.q.map(x => Object.assign(x, { ex: R2.info }));
    } else {
      const ant = kind === "ant"; name = ant ? "Zıt anlamlılar" : "Eş anlamlılar";
      let SY = {}; try { SY = await (await fetch(ant ? "data/w/ant.json" : "data/w/syn.json")).json() } catch (e) { }
      const lows = LVS.slice(0, Math.max(2, LVS.indexOf(lv) + 1)); let pool = []; try { for (const l of lows) pool = pool.concat(await loadLv(l)) } catch (e) { }
      const ok = pool.filter(r => r[9] && SY[r[1].toLowerCase() + "|" + r[2]]), anyW = pool.filter(r => r[9] && /^[a-z]{3,14}$/i.test(r[1]));
      extra = anyW.concat(pool.filter(r => r[9]));
      q = shuf(ok).slice(0, 10).map(w => {
        const sy = SY[w[1].toLowerCase() + "|" + w[2]], pick = sy[Math.floor(Math.random() * sy.length)], a = pick[0]; const ex = {}; if (!extra.some(r => r[1].toLowerCase() === a)) ex[a] = [null, a, null, pick[1], null, null, ""];
        const names = sy.map(x => x[0]);
        const bad = shuf(anyW.filter(x => x[2] === w[2] && x[1].toLowerCase() !== w[1].toLowerCase() && !names.includes(x[1].toLowerCase()))).slice(0, 3).map(x => x[1].toLowerCase());
        return { t: ant ? "ant" : "syn", w, a, o: shuf(bad.concat([a])), ex };
      }).filter(x => x.o.length >= 3);
    }
    const info = {}; base.forEach(r => { info[r[1].toLowerCase()] = r }); if (LX.de) base.concat(extra).forEach(r => { info[LX.bare(r[1]).toLowerCase()] = r }); extra.forEach(r => { info[r[1].toLowerCase()] = info[r[1].toLowerCase()] || r }); q.forEach(x => { if (x.ex) Object.assign(info, x.ex) });
    J = { lv, n: 0, li: 0, k: 0, chs: [], q, i: 0, hearts: 99, total: q.length, ws: [], type: kind, pr: true, kind, name, miss: 0, info }; jQ();
  }

  /* ---- adım oyunları ---- */
  let J = null;
  /* Soru metni cevabı ele vermesin: okunuş ve kelimenin kendisi gizlenir */
  const hideAns = (t, w) => { let s = String(t).replace(/\s*\(?\/[^\/()]{2,}\/\)?/g, ""); const b = (LX.de ? LX.bare(w) : String(w)).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); if (b.length > 2) s = s.replace(new RegExp("(^|[^\\p{L}])" + b + "(?![\\p{L}])", "giu"), "$1…"); return s.replace(/\s+([.,;])/g, "$1").trim() };
  /* İki kelimenin Türkçesi çakışıyorsa ikisi birden şık olamaz */
  const mset = r => new Set(short(r[3]).toLocaleLowerCase("tr").replace(/\([^)]*\)/g, "").split(/[,/]/).map(x => x.trim()).filter(Boolean));
  const clash = (a, b) => { const A = mset(a); for (const x of mset(b)) if (A.has(x)) return true; return false };
  const eng = (all, w, k) => { const s = shuf(all.slice()), out = [], seen = new Set([w[1].toLowerCase()]); for (const same of [true, false]) for (const x of s) { if (out.length >= k) break; const key = x[1].toLowerCase(); if ((x[2] === w[2]) !== same || seen.has(key) || clash(x, w)) continue; seen.add(key); out.push(x[1]) } return out };
  function jStep(li, n, k, chs) {
    stop(); Amb.unmount(); const lv = chs.keys[n], ws = chs[n], all = chs.flat(), type = STEPS[k].k;
    let q = [];
    if (type === "guess") q = shuf(ws.map(w => ({ t: "guess", w, o: shuf(eng(all, w, 2).concat([w[1]])) })));
    else if (type === "listen") q = shuf(ws.map(w => ({ t: "listen", w, o: shuf(eng(all, w, 3).concat([w[1]])) })));
    else if (type === "type") q = shuf(ws.filter(w => [...w[1]].some((c, i) => LX.de ? !LX.fixed(w[1], i) : i > 0 && /[a-z]/i.test(c))).map(w => ({ t: "type", w })));
    else if (type === "match") { const r = shuf(ws.slice()); q = [{ t: "match", ws: r.slice(0, 4) }, { t: "match", ws: r.slice(4) }] }
    const info = {}; all.forEach(r => { info[r[1].toLowerCase()] = r }); ws.forEach(r => { info[r[1].toLowerCase()] = r });
    J = { lv, n, li, k, chs, q, i: 0, hearts: 3, total: q.length, ws, type, info };
    if (type === "learn") return jLearn(); jQ();
  }
  const jHead = (D, prog) => `<div style="display:flex;align-items:center;gap:10px"><button class="ibtn" id="jx" aria-label="Çık">✕</button><div style="flex:1;height:8px;border-radius:4px;background:var(--grey);overflow:hidden"><div style="height:100%;width:${prog * 100}%;background:var(--acc);transition:width .3s"></div></div>${D.type === "learn" || D.pr ? "" : `<span style="color:#e5484d;letter-spacing:1px">${"♥".repeat(Math.max(0, D.hearts))}</span>`}</div>`;
  function jLearn() {
    const D = J; app.innerHTML = `<div class="in jq" style="padding-top:12px">${jHead(D, 0)}<h1 class="jh1" style="text-align:center;margin:14px 0 4px">Yeni kelimeler</h1><p class="note" style="text-align:center;margin:0 0 14px">Dokunup dinle, sonra devam et.</p>
<div id="jl">${D.ws.map((w, i) => `<div class="card jlw" data-i="${i}" style="display:flex;gap:12px;align-items:center;text-align:left;cursor:pointer"><div style="flex:1;min-width:0"><div class="wdh lft" style="font-size:28px;margin:0">${esc(w[1])} <span class="note" style="font:500 12px Inter">(${POS[w[2]] || w[2]})</span></div><div style="font-size:15px;margin:2px 0">${esc(short(w[3]))}</div><div class="note" style="font-style:italic">${esc(w[4] || "")}</div></div><span style="color:var(--acc)">${ic("spk", 22)}</span></div>`).join("")}</div>
<button class="btn cta" id="jc" style="margin-top:6px">Devam</button></div>`;
    $("#jx").onclick = () => { J = null; journeyHome() }; $("#jl").onclick = e => { const c = e.target.closest("[data-i]"); if (c) spk1(D.ws[+c.dataset.i][1]) }; $("#jc").onclick = () => jEnd(true);
  }
  function jQ() {
    const D = J; if (!D) return; if (D.i >= D.q.length) return jEnd(true); if (D.hearts <= 0) return jEnd(false);
    const q = D.q[D.i]; if (q.t === "match") return jMatch(q);
    const w = q.w, ans = q.a || w[1], ttl = { guess: "Kelimeyi bul", ant: "Zıt anlamlısını bul", listen: "Dinle ve seç", type: "Kelimeyi yaz", gap: "Boşluğu doldur", syn: "Eş anlamlısını bul" }[q.t];
    const meaning = `<div class="card" style="text-align:center;padding:26px 16px;margin:16px 0 20px;font:500 19px/1.4 Inter,sans-serif">${esc(hideAns(sense1(w[3]), w[1]))}<div class="note" style="margin-top:8px">(${POS[w[2]] || w[2]})</div></div>`;
    const opts = () => q.o.map((o, i) => `<button class="ambrow" data-o="${i}" style="justify-content:center;font-size:17px;padding:15px">${esc(o)}</button>`).join("");
    let body = "";
    if (q.t === "guess") body = meaning + opts();
    else if (q.t === "gap") body = `<div class="card" style="text-align:center;padding:26px 16px;margin:16px 0 20px;font:600 23px/1.35 Cormorant,Georgia,serif">${esc(q.s)}<div class="note" style="margin-top:10px;font:500 13px Inter">${esc(short(w[3]))}</div></div>` + opts();
    else if (q.t === "syn" || q.t === "ant") body = `<div class="card" style="text-align:center;padding:28px 16px;margin:16px 0 20px"><div class="wdh" style="font-size:44px;margin:0">${esc(w[1])}</div>${w[6] ? `<div class="note" style="margin-top:8px;color:var(--acc)">${esc(w[6])}</div>` : ""}<div class="note" style="margin-top:4px">${w[2] ? `(${POS[w[2]] || w[2]}) · ` : ""}${esc(short(w[3]))}</div><button class="rsp" id="qsp" style="margin:12px auto 0" aria-label="Dinle">${ic("spk", 20)}</button></div>` + opts();
    else if (q.t === "listen") body = `<div style="text-align:center;margin:26px 0"><button class="wipa" id="jsp" style="height:84px;width:84px;border-radius:50%;justify-content:center;background:var(--grey);color:var(--acc);border-color:var(--line)">${ic("spk", 36)}</button></div>` + opts();
    else body = meaning + `<div class="jsl${[...w[1]].length > 7 ? " long" : ""}" id="jsl">${[...w[1]].map((c, i) => c === " " ? `<span class="js sp"></span>` : (LX.de ? LX.fixed(w[1], i) : i === 0 || !/[a-z]/i.test(c)) ? `<span class="js fx">${esc(c)}</span>` : `<button class="js" data-s="${i}"></button>`).join("")}</div><div class="jbk" id="jbk"></div>`;
    app.innerHTML = `<div class="in jq" style="padding-top:12px">${jHead(D, D.i / D.total)}<div style="text-align:center;margin-top:18px"><span class="pill">${ttl}</span></div>${body}<div id="jfb"></div></div>`;
    $("#jx").onclick = () => { J = null; D.pr ? menu() : journeyHome() };
    const INF = o => { const r = (D.info || {})[String(o).toLowerCase()]; return r };
    const rvRow = (o, st) => { const r = INF(o); return `<div class="rv ${st || ""}"><button class="rsp" data-sp="${esc(o)}" aria-label="Dinle">${ic("spk", 20)}</button><div class="rt"><b>${esc(o)}</b>${r && r[6] ? `<i>${esc(r[6])}</i>` : ""}<span>${esc(r ? sense1(r[3]) : "")}</span></div></div>` };
    const done = (ok, pick) => {
      const fb = $("#jfb"); if (!fb) return;
      if (ok) D.i++; else { D.miss = (D.miss || 0) + 1; (D.missed = D.missed || []).push(w); if (!D.pr) { D.hearts--; D.q.push({ t: q.t, w, o: q.o ? shuf(q.o.slice()) : null, a: q.a, s: q.s }); D.total++ } D.i++ }
      if (q.o) app.querySelectorAll("[data-o]").forEach(b => { const o = q.o[+b.dataset.o]; b.outerHTML = rvRow(o, o === ans ? "ok" : o === pick ? "bad" : "") });
      else fb.insertAdjacentHTML("beforebegin", rvRow(ans, ok ? "ok" : "bad"));
      const srcRow = "";
      fb.innerHTML = `${srcRow}<div style="display:flex;flex-direction:column;gap:10px;margin-top:12px">${ok ? "" : `<button class="btn alt" id="jadd">+ Kartlara ekle</button>`}<button class="btn cta" id="jnx2">${D.i >= D.q.length ? "Bitir" : "Devam"}</button></div>`;
      app.querySelectorAll("[data-sp]").forEach(b => b.onclick = () => spk1(b.dataset.sp));
      const ad = $("#jadd"); if (ad) ad.onclick = () => { addCard(w[1], w[3], w[14], w[0], w[4], w[6]); ad.textContent = "✓ Eklendi"; ad.disabled = true };
      $("#jnx2").onclick = jQ;
      fb.scrollIntoView({ block: "end", behavior: "smooth" });
    };
    if (q.t === "type") {
      const chars = [...w[1]], need = [], free = (c, i) => LX.de ? !LX.fixed(w[1], i) : i > 0 && /[a-z]/i.test(c); chars.forEach((c, i) => { if (free(c, i)) need.push(c.toLowerCase()) });
      const AB = (LX.de ? "abcdefghijklmnopqrstuvwxyzäöüß" : "abcdefghijklmnopqrstuvwxyz").split("").filter(c => !need.includes(c)), bank = shuf(need.concat(shuf(AB).slice(0, Math.min(3, Math.max(2, 10 - need.length))))).map((c, i) => ({ c, used: false, id: i }));
      const slots = [...app.querySelectorAll("#jsl .js")].filter(x => x.dataset.s), fill = new Array(slots.length).fill(null); let fin = false;
      const draw = () => { slots.forEach((el, i) => { const b = fill[i] == null ? null : bank[fill[i]]; el.textContent = b ? b.c : ""; el.classList.toggle("on", !!b) }); $("#jbk").innerHTML = bank.map((b, j) => `<button class="jk" data-b="${j}" ${b.used ? "disabled" : ""}>${b.c}</button>`).join("") };
      const check = () => {
        if (fill.some(x => x == null)) return; fin = true; const got = chars[0].toLowerCase() + fill.map(i => bank[i].c).join(""), ok = got === w[1].toLowerCase().replace(/[^a-z]/g, m => m);
        const exp = chars.filter((c, i) => i === 0 || /[a-z]/i.test(c)).join("").toLowerCase(); let k = 0; const good = LX.de ? chars.map((c, i) => free(c, i) ? bank[fill[k++]].c : c).join("").toLowerCase() === w[1].toLowerCase() : got === exp;
        slots.forEach(el => el.classList.add(good ? "ok" : "bad")); app.querySelectorAll("#jbk .jk").forEach(x => x.disabled = true); setTimeout(() => done(good), good ? 250 : 500);
      };
      $("#jbk").onclick = e => { const b = e.target.closest("[data-b]"); if (!b || fin) return; const j = +b.dataset.b, k = fill.indexOf(null); if (k < 0 || bank[j].used) return; fill[k] = j; bank[j].used = true; hap("tap"); draw(); check() };
      $("#jsl").onclick = e => { const b = e.target.closest("[data-s]"); if (!b || fin) return; const k = slots.indexOf(b); if (fill[k] == null) return; bank[fill[k]].used = false; fill[k] = null; draw() };
      draw();
    } else {
      { const qs = $("#qsp"); if (qs) qs.onclick = () => spk1(w[1]) }
      if (q.t === "listen") { const sp = () => spk1(w[1]); $("#jsp").onclick = sp; setTimeout(sp, 350) }
      let fin = false; app.querySelectorAll("[data-o]").forEach(b => b.onclick = () => {
        if (fin) return; fin = true; const ok = q.o[+b.dataset.o] === ans; b.style.borderColor = ok ? "#5ba680" : "#cf6a58";
        done(ok, q.o[+b.dataset.o]);
      });
    }
  }
  function jMatch(q) {
    const D = J, L = q.ws, R = shuf(L.slice()); let sel = null, got = 0;
    app.innerHTML = `<div class="in jq" style="padding-top:12px">${jHead(D, D.i / D.total)}<div style="text-align:center;margin-top:18px"><span class="pill">Eşleştir</span></div><p class="note" style="text-align:center;margin:12px 0">Bir kelimeye, sonra anlamına dokun.</p>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div>${L.map((w, i) => `<button class="ambrow" data-l="${i}" style="justify-content:center;font-size:17px;padding:16px 6px;margin-bottom:10px">${esc(w[1])}</button>`).join("")}</div><div>${R.map((w, i) => `<button class="ambrow" data-r="${i}" style="justify-content:center;font-size:14px;padding:12px 6px;margin-bottom:10px;min-height:56px;text-align:center">${esc(short(w[3]))}</button>`).join("")}</div></div></div>`;
    $("#jx").onclick = () => { J = null; journeyHome() };
    const Ls = [...app.querySelectorAll("[data-l]")], Rs = [...app.querySelectorAll("[data-r]")];
    Ls.forEach(b => b.onclick = () => { if (b.disabled) return; Ls.forEach(x => { if (!x.disabled) x.style.borderColor = "" }); sel = +b.dataset.l; b.style.borderColor = "var(--acc)"; spk1(L[sel][1]) });
    Rs.forEach(b => b.onclick = () => {
      if (b.disabled || sel == null) return; const ok = R[+b.dataset.r] === L[sel] || short(R[+b.dataset.r][3]) === short(L[sel][3]), lb = Ls[sel];
      if (ok) { [b, lb].forEach(x => { x.disabled = true; x.style.borderColor = "#5ba680"; x.style.background = "rgba(91,166,128,.16)" }); sel = null; got++; if (got === L.length) { D.i++; setTimeout(jQ, 600) } }
      else { b.style.borderColor = "#cf6a58"; D.hearts--; const h = app.querySelector("#jx").parentNode.lastElementChild; if (h && h.tagName === "SPAN") h.textContent = "♥".repeat(Math.max(0, D.hearts)); setTimeout(() => { b.style.borderColor = ""; if (D.hearts <= 0) jQ() }, 450) }
    });
  }
  function jEnd(win) {
    const D = J; J = null; if (!D) return;
    if (D.pr) { const ok = Math.max(0, D.total - (D.miss || 0)); app.innerHTML = `<div class="in jq" style="padding-top:40px;text-align:center"><div style="font-size:54px;color:#e0a21c;letter-spacing:6px">${"★".repeat(ok / D.total > .85 ? 3 : ok / D.total > .6 ? 2 : 1)}</div><div class="wdh" style="font-size:40px;margin:6px 0">${ok} / ${D.total}</div><p class="note">${D.name} tamam</p>${D.missed && D.missed.length ? `<button class="btn alt" id="jam" style="margin-top:22px">Yanlışlarımı kartlara ekle (${D.missed.length})</button>` : ""}<button class="btn cta" id="jn" style="margin-top:14px">Tekrar oyna</button><button class="btn alt" id="jb" style="margin-top:10px">Pratik menüsü</button></div>`; { const W = wv(), d = istDate(); W.day[d] = (W.day[d] || 0) + D.total; save() } { const a = $("#jam"); if (a) a.onclick = () => { D.missed.forEach(x => addCard(x[1], x[3], x[14], x[0], x[4], x[6])); a.textContent = "✓ Kartlara eklendi"; a.disabled = true } } $("#jn").onclick = () => practice(D.kind); $("#jb").onclick = () => menu(); return } const id = D.chs.keys[D.n], M = jd(); let st = 0, chapter = false;
    if (win) {
      M.steps[id] = Math.max(M.steps[id] || 0, D.k + 1); M.err[id] = (M.err[id] || 0) + (D.type === "learn" ? 0 : 3 - D.hearts);
      if (D.k === STEPS.length - 1) {
        chapter = true; try { actDone() } catch (e) { } const e = M.err[id]; st = e <= 2 ? 3 : e <= 6 ? 2 : 1; M.done[id] = Math.max(M.done[id] || 0, st); ; M.dd[id] = istDate(); JCm[D.li] = Math.min(D.n + 1, D.chs.length - 1);
        const W = wv(), d = istDate(), was = W.day[d] || 0; W.day[d] = was + CHW;
      }
      save();
    }
    JF = null; const stp = STEPS[D.k];
    app.innerHTML = `<div class="in jq" style="padding-top:40px;text-align:center">${win ? (chapter ? `<div style="width:120px;margin:0 auto -6px">${window.alev("blaze", { size: 120 })}</div><div style="font-size:40px;color:#e0a21c;letter-spacing:6px">${"★".repeat(st)}${"☆".repeat(3 - st)}</div><div class="wdh" style="font-size:40px;margin:6px 0">Bölüm tamam!</div><p class="note">${LGN[D.li]} · Bölüm ${D.n + 1}</p>` : `<div style="font-size:60px;color:var(--acc)">✓</div><div class="wdh" style="font-size:38px;margin:6px 0">${stp.n} tamam</div><p class="note">${LGN[D.li]} · Bölüm ${D.n + 1} · ${D.k + 1} / ${STEPS.length}</p>`) : `<div class="wdh" style="font-size:38px;margin:30px 0 6px">Canların bitti</div><p class="note">Sorun değil, tekrar dene.</p>`}
${chapter || !win ? `<div style="text-align:left;margin:18px 0">${D.ws.map(w => `<div class="lbr" style="margin-bottom:6px"><div class="ln"><b>${esc(w[1])}</b><small>${esc(short(w[3]))}</small></div></div>`).join("")}</div>` : ""}
${D.missed && D.missed.length ? `<button class="btn alt" id="jam" style="margin-top:18px">Yanlışlarımı kartlara ekle (${new Set(D.missed.map(x => x[1])).size})</button>` : ""}<button class="btn cta" id="jn" style="margin-top:14px">${win ? "Devam" : "Tekrar dene"}</button>${win ? "" : `<button class="btn alt" id="jb" style="margin-top:10px">Yola dön</button>`}</div>`;
    if (!win) $("#jb").onclick = journeyHome;
    { const a = $("#jam"); if (a) a.onclick = () => { D.missed.forEach(x => addCard(x[1], x[3], x[14], x[0], x[4], x[6])); a.textContent = "✓ Kartlara eklendi"; a.disabled = true } }
    $("#jn").onclick = () => win ? journeyHome() : jStep(D.li, D.n, D.k, D.chs);
  }

  // sekme dışına çıkınca ambiyansı kapat
  new MutationObserver(() => { if (Amb.cv && !document.getElementById("wv")) Amb.unmount(); try { Amb.duck(document.getElementById("wv") ? 1 : .2); Amb.mute(!ACC || !!document.getElementById("stage") || !(document.querySelector(".nav") || document.querySelector(".jq"))) } catch (e) { } }).observe(document.getElementById("app"), { childList: true });


  /* ---- A–Z oyunu için yeni kelimeleri havuza ekle (arka planda) ---- */
  async function extendPool() {
    try {
      const have = new Set(WORDS.map(w => w.word.toLowerCase())); let n = 0;
      for (const lv of LVS) {
        const a = await loadLv(lv);
        a.forEach(r => {
          const w = r[1]; if (!(r[9] && r[8] <= 1) || !/^[a-z]{3,12}$/.test(w) || have.has(w)) return;
          let d = sense1(r[3]).replace(/[.\s]+$/, ""); if (d.length < 3 || d.length > 70) return;
          have.add(w); WORDS.push({ id: "n-" + r[0], word: w, level: lv, def: d.charAt(0).toUpperCase() + d.slice(1), clue: "", letter: w[0].toUpperCase() }); n++;
        });
      }
      window.NEWW = n;
    } catch (e) { }
  }
  setTimeout(extendPool, 2500);
  /* Kilit ekranı widget'ı için kelime listesi (kaynak: Ayarlar > Kilit ekranı widget'ı) */
  window.WGSRC = [["deck", "Kartlarım", "Kartlara eklediklerin"], ["seen", "Görülenler", "Akışta gördüğün kelimeler"], ["known", "Bildiklerim", "“Biliyorum” dediklerin"], ["level", "Seviyemdekiler", "Seviye testindeki seviyenin kelimeleri"]];
  window.wgBuild = async (src, cap) => {
    const W = wv(); let rows = [];
    const f = r => ({ w: r[1], m: sense1(r[3]), p: r[6] || "", t: POS[r[2]] || "", i: r[0], l: r[14] || "" });
    if (src === "seen") rows = await rowsByMap(W.sn || {}, true);
    else if (src === "known") rows = await rowsByMap(W.known || {}, true);
    else if (src === "level") { const lv = typeof W.placed === "string" && W.placed.length === 2 ? W.placed : "A1"; const a = await loadLv(lv); rows = a.filter(r => r[9] && r[8] <= 1 && !W.known[r[0]]).sort((x, y) => x[8] - y[8] || (x[0] < y[0] ? -1 : 1)) }
    else {
      const cards = (db.deck || []).slice(0, 60), M = {}; cards.forEach(c => { if (c.id && c.level && !String(c.id).startsWith("m-")) M[c.id] = c.level });
      const by = {}; (await rowsByMap(M)).forEach(r => { by[r[0]] = r });
      return cards.map(c => { const r = by[c.id]; return r ? f(r) : { w: c.word, m: sense1(c.def || c.exp || ""), p: c.ipa || "", t: "" } });
    }
    return rows.slice(0, cap || 60).map(f);
  };
  /* Bildirimden açılan kelime / "Biliyor musun?" sorusu */
  async function findRow(i, l, w) {
    try { const a = await loadLv(l); const r = a.find(x => x[0] === i) || a.find(x => x[1] === w); if (r) return r } catch (e) { }
    for (const lv of LVS) { try { const r = (await loadLv(lv)).find(x => i ? x[0] === i : x[1] === w); if (r) return r } catch (e) { } }
    return null;
  }
  window.wvOpen = async (i, l, w) => { const r = await findRow(i, l, w); if (r) WV.pin = r; wordsHome({ nav: 1, lv: null }) };
  window.wvQuiz = async (i, l, w) => {
    const r = await findRow(i, l, w); if (!r) return wordsHome({ nav: 1, lv: null });
    let a = []; try { a = await loadLv(r[14] || l) } catch (e) { }
    const right = sense1(r[3]), bad = shuf(a.filter(x => x[2] === r[2] && x[1] !== r[1] && x[9]).map(x => sense1(x[3])).filter(m => m && m !== right && m.length < 70)).slice(0, 3);
    if (bad.length < 3) return window.wvOpen(i, l, w);
    const opts = shuf(bad.concat([right]));
    sheet("Biliyor musun? 🤔", `<div style="text-align:center;margin:2px 0 16px"><div class="ww" style="font-size:38px;line-height:1.1">${esc(r[1])}</div><div class="note" style="margin-top:6px">${esc(r[6] || "")} · ${esc(POS[r[2]] || "")}</div></div><div id="qo">${opts.map((o, k) => `<button class="ambrow" data-o="${k}"><span><b>${esc(o)}</b></span><span class="ck"></span></button>`).join("")}</div><div id="qr"></div>`, close => {
      let done = 0; document.querySelectorAll("#qo [data-o]").forEach(b => b.onclick = () => {
        if (done) return; done = 1; const ok = opts[+b.dataset.o] === right;
        document.querySelectorAll("#qo [data-o]").forEach(x => { x.disabled = true; if (opts[+x.dataset.o] === right) { x.classList.add("on"); x.querySelector(".ck").innerHTML = ic("check", 20) } });
        if (!ok) { b.style.borderColor = "#e0715a"; b.style.opacity = ".8" } try { hap(ok ? "ok" : "bad") } catch (e) { }
        $("#qr").innerHTML = `<p class="note" style="text-align:center;margin:12px 0 10px">${ok ? "Doğru! 👏" : "Doğrusu işaretli olan."}</p><button class="btn cta" id="qgo">Kelimeyi gör</button>`;
        $("#qgo").onclick = () => { close(); window.wvOpen(i, l, w) };
      })
    });
  };
  /* Alev'in hali: seri durumuna göre */
  window.alevState = () => {
    const SI = streakInfo(), W = wv(), d = istDate(), k = wkKey(d), fzw = [...SI.fz].filter(x => wkKey(x) === k).length;
    if (SI.n === 0) return Object.keys(W.day).some(x => W.day[x] >= 5) ? "out" : "calm";
    if (fzw >= FREEZE) return "ember"; if (fzw >= 1) return "low";
    return dAct(d) && SI.n >= 3 ? "blaze" : "calm";
  };
  window.toastMsg = toastMsg;
  window._wvdbg = () => ({ J, WV, short }); window.streakPop = streakPop; window._streakInfo = streakInfo; window._stkState = () => { const SI = streakInfo(), d = istDate(), k = wkKey(d), fzw = [...SI.fz].filter(x => wkKey(x) === k).length; return { n: SI.n, today: d, done: dAct(d), cnt: wv().day[d] || 0, act: aOk(d), left: Math.max(0, FREEZE - fzw), risk: fzw >= FREEZE } }; window.wordsHome = wordsHome; window.placement = placement; window.mineHome = mineHome; window.practice = practice; window.ambSheet = ambSheet; window.topicsHome = topicsHome; window.journeyHome = journeyHome;
})();
