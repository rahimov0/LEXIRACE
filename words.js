/* LexiRace – Kelimeler sekmesi (tam ekran kart akışı + ambiyans), Konular ve Yolculuk ekranları.
   index.html'deki global değişkenleri (app, db, ACC, I, speak, sheet, save, esc, nav, bindNav, gateView, stop, menu, settings, review, $ ...) kullanır. */
(function () {
  const LVS = ["A1", "A2", "B1", "B2", "C1", "C2"];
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
.wc .ww{font:600 clamp(48px,15vw,68px)/1 Cormorant,Outfit,Georgia,serif;margin:0 0 14px;letter-spacing:-.01em;text-shadow:0 2px 22px rgba(0,0,0,.45);word-break:break-word}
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
.np{padding-top:8px}.nph{font:600 38px/1.05 Cormorant,Georgia,serif;margin:6px 2px 2px}.npsub{margin:0 2px 16px;color:var(--mut);font-size:13.5px}
.np .card{background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.08);border-radius:20px;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
.np h2{font:600 11px Inter,sans-serif;letter-spacing:1.8px;margin:22px 4px 8px}.np .btn:not(.alt){border-radius:14px}.np .btn.alt{border-radius:14px}
.np .gcard.hero{background:linear-gradient(160deg,rgba(212,154,78,.16),rgba(255,255,255,.03))}.np .gcard h3,.np .gcard b{font-family:Cormorant,Georgia,serif;font-weight:600}
.np .pcard h3{font:600 26px Cormorant,Georgia,serif}
.tpg h1{font:600 34px/1.05 Cormorant,Georgia,serif;margin:6px 2px 14px}.tgrid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.tt{position:relative;overflow:hidden;min-height:96px;border-radius:18px;border:1px solid var(--line);padding:13px 12px;text-align:left;color:#fff;font:700 15px/1.2 Outfit,Inter,sans-serif;cursor:pointer;background:linear-gradient(145deg,var(--tc),color-mix(in srgb,var(--tc) 45%,#0b0b0b))}.tt small{display:block;margin-top:5px;font:500 11.5px Inter,sans-serif;opacity:.82}.tt .wtg{position:absolute;right:-8px;bottom:-12px;opacity:.22}
.tt.wide{grid-column:1/-1;min-height:74px;display:flex;align-items:center;gap:12px}.tt.wide .wtg{position:static;opacity:.9}
.jpg{text-align:center;padding-top:10px}.jpg h1{font:600 34px/1.05 Cormorant,Georgia,serif;margin:6px 0 8px}
.wnav{height:0}
`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  /* ---- veri ---- */
  const CACHE = {}, FILE = lv => `data/w/${lv}.json`;
  async function loadLv(lv) {
    if (CACHE[lv]) return CACHE[lv];
    const r = await fetch(FILE(lv)); if (!r.ok) throw new Error("data " + lv);
    const a = await r.json(); a.forEach(x => x.push(lv)); return (CACHE[lv] = a);
  }
  // satır: [id,word,pos,tr,ex,ext,ipa,cat,fr,vf,syn,ant,fam,tags,lv]
  const R = { id: 0, w: 1, pos: 2, tr: 3, ex: 4, ext: 5, ipa: 6, cat: 7, fr: 8, vf: 9, syn: 10, ant: 11, fam: 12, tags: 13, lv: 14 };
  const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]] } return a };
  const wv = () => { const w = (db.wv = db.wv || { known: {}, seen: 0, day: {} }); w.known = w.known || {}; w.day = w.day || {}; return w };

  const WV = { lv: null, all: false, cat: null, topic: null, title: "", known: false, pool: [], n: 0, cur: null, el: null };
  let TOP = null; const loadTopics = async () => TOP || (TOP = await (await fetch("data/w/topics.json")).json());
  const spk1 = t => { window.SPRATE = .78; try { speak(t, false) } catch (e) { } setTimeout(() => { window.SPRATE = 0 }, 4000) };

  async function buildPool() {
    let rows = []; const K = wv().known;
    if (WV.known) {
      const ids = Object.keys(K), lvs = [...new Set(ids.map(k => K[k]))], set = new Set(ids);
      for (const lv of lvs) { try { (await loadLv(lv)).forEach(r => { if (set.has(r[0])) rows.push(r) }) } catch (e) { } }
      return shuf(rows);
    }
    if (WV.cat || WV.topic) {
      const T = WV.topic ? await loadTopics() : {}, ids = new Set(T[WV.topic] || []), cats = new Set(WV.cat || []);
      const all = await Promise.all(LVS.map(l => loadLv(l).catch(() => [])));
      all.forEach(a => a.forEach(r => { if (!K[r[0]] && (ids.has(r[0]) || (cats.has(r[7]) && (r[9] || r[8] <= 1)))) rows.push(r) }));
      const lo = rows.filter(r => r[9] || r[8] <= 1), hi = rows.filter(r => !(r[9] || r[8] <= 1)); return shuf(lo).concat(shuf(hi));
    }
    const lvs = WV.lv === "MIX" ? ["A1", "A2", "B1", "B2"] : [WV.lv];
    for (const l of lvs) { const a = await loadLv(l); rows = rows.concat((WV.all ? a : a.filter(r => r[9])).filter(r => !K[r[0]])) }
    return shuf(rows);
  }

  /* ---- Kelimeler ekranı ---- */
  const sense1 = t => { let s = String(t).replace(/^\(1\)\s*/, "").split(/\s*\(2\)/)[0].trim(); if (s.length > 120) { const c = s.lastIndexOf(";", 120); s = s.slice(0, c > 20 ? c : 120) } return s };
  const cardHtml = (r, i) => {
    const K = wv().known, inDeck = db.deck.some(x => x.word === r[1]);
    return `<section class="wc" data-i="${i}"><h1 class="ww">${esc(r[1])}</h1>
<button class="wipa" data-a="spk" aria-label="Dinle">${esc(r[6] || "")} ${ic("spk", 18)}</button>
<p class="wmean"><i>(${POS[r[2]] || r[2]})</i>${esc(sense1(r[3]))}</p>
<p class="we" data-a="ex">${esc(r[4])}<em>${esc(r[5])}</em></p>
<div class="wact"><button data-a="info" aria-label="Ayrıntı">${ic("info", 26)}</button><button data-a="share" aria-label="Paylaş">${ic("share", 24)}</button><button data-a="known" class="kn ${K[r[0]] ? "on" : ""}" aria-label="Biliyorum">${ic("check", 26)}</button><button data-a="mk" class="mk ${inDeck ? "on" : ""}" aria-label="Kartlara ekle">${ic("mark", 24, inDeck)}</button></div></section>`;
  };

  function pillText() {
    if (WV.known) return "Bildiklerim";
    if (WV.cat || WV.topic) return WV.title;
    return (WV.lv === "MIX" ? "Karışık" : WV.lv) + (WV.all ? " · Tümü" : "");
  }

  async function wordsHome(opts) {
    if (!ACC) return gateView(); stop();
    if (!opts && !wv().placed) return placement();
    if (opts) { Object.assign(WV, { cat: null, topic: null, title: "", known: false }, opts) }
    else if (!WV.lv) { Object.assign(WV, { cat: null, topic: null, known: false }) }
    if (!WV.lv) WV.lv = db.settings && db.settings.lv ? db.settings.lv : "A1";
    app.innerHTML = `<div id="wv" style="background:linear-gradient(180deg,${Amb.SCENES.find(s => s.id === Amb.scene).prev[0]},${Amb.SCENES.find(s => s.id === Amb.scene).prev[1]})">
<div class="scrim"></div><div class="wtop"><button class="glassb" id="wlv">${(WV.cat || WV.topic || WV.known) ? ic("back", 18) : ""}<span>${esc(pillText())}</span>${(WV.cat || WV.topic || WV.known) ? "" : ic("chev", 16)}</button><span style="display:flex;gap:8px"><button class="glassb sq" id="wsr" aria-label="Ara">${ic("search", 20)}</button><button class="glassb sq" id="wamb" aria-label="Ambiyans">${ic("wave", 22)}</button></span></div>
<div class="wload" id="wld">Kelimeler yükleniyor…</div></div>${nav("w")}`;
    WV.el = $("#wv"); Amb.mount(WV.el);
    $("#wamb").onclick = ambSheet; $("#wsr").onclick = searchView; $("#wlv").onclick = () => { if (WV.cat || WV.topic || WV.known) { WV.cat = null; WV.topic = null; WV.known = false; topicsHome() } else levelSheet() };
    bindNav();
    let pool = [];
    try { pool = await buildPool() } catch (e) { const l = $("#wld"); if (l) l.textContent = "Kelimeler yüklenemedi. Bağlantını kontrol et."; return }
    if (!$("#wv") || WV.el !== $("#wv")) return;
    WV.pool = pool; WV.n = 0;
    const ld = $("#wld"); if (!pool.length) { ld.innerHTML = WV.known ? "Henüz “Biliyorum” dediğin kelime yok." : "Bu filtrede kelime yok (ya da hepsini biliyorsun)."; return } ld.remove();
    const feed = document.createElement("div"); feed.className = "wfeed"; feed.id = "wfeed"; WV.el.insertBefore(feed, $(".wtop"));
    more(feed, 8);
    const hint = document.createElement("div"); hint.className = "whint"; hint.id = "whint"; hint.textContent = "yukarı kaydır"; WV.el.appendChild(hint);
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; const i = +e.target.dataset.i; WV.cur = i;
      if (i >= WV.n - 4) more(feed, 8);
      if (i > 0) { const h = $("#whint"); if (h) h.remove() }
      const d = istDate(), W = wv(); if (!e.target._s) { e.target._s = 1; W.seen = (W.seen || 0) + 1; W.day[d] = (W.day[d] || 0) + 1; if (i > 0 && i % 10 === 0) save(); if (W.day[d] === 5) { save(); setTimeout(streakPop, 600) } }
    }), { root: feed, threshold: .6 });
    WV.io = io; feed.querySelectorAll(".wc").forEach(c => io.observe(c));
    feed.onclick = e => { const b = e.target.closest("[data-a]"); if (!b) return; const sec = b.closest(".wc"), r = WV.pool[+sec.dataset.i]; act(b.dataset.a, r, b, sec) };
  }
  function more(feed, k) {
    let h = ""; const s = WV.n; for (let i = s; i < Math.min(WV.pool.length, s + k); i++)h += cardHtml(WV.pool[i], i);
    if (!h) return; feed.insertAdjacentHTML("beforeend", h); WV.n = Math.min(WV.pool.length, s + k);
    if (WV.io) feed.querySelectorAll(".wc").forEach(c => { if (!c._o) { c._o = 1; WV.io.observe(c) } });
  }
  function act(a, r, b, sec) {
    if (a === "spk") { spk1(r[1]) }
    else if (a === "ex") { sec.querySelector(".we").classList.toggle("o"); try { speak(r[4], false) } catch (e) { } }
    else if (a === "info") infoSheet(r);
    else if (a === "share") share(r);
    else if (a === "known") { const K = wv().known, on = !K[r[0]]; on ? K[r[0]] = r[14] : delete K[r[0]]; save(); b.classList.toggle("on", on); toastMsg(on ? "Biliyorum ✓ · bir daha çıkmaz" : "Geri alındı"); if (on && !WV.known) { const nx = sec.nextElementSibling; if (nx) setTimeout(() => nx.scrollIntoView({ behavior: "smooth" }), 450) } }
    else if (a === "mk") { const i = db.deck.findIndex(x => x.word === r[1]); if (i >= 0) db.deck.splice(i, 1); else db.deck.push({ id: r[0], word: r[1], level: r[14], def: r[3], clue: "", letter: r[1][0].toUpperCase() }); save(); const on = i < 0; b.classList.toggle("on", on); b.innerHTML = ic("mark", 24, on) }
  }
  async function share(r) {
    const t = `${r[1]} ${r[6] || ""}\n(${POS[r[2]] || r[2]}) ${r[3]}\n“${r[4]}”\n\nLexiRace · https://lexirace.rahimov.tr`;
    try { if (navigator.share) { await navigator.share({ text: t }); return } } catch (e) { if (e && e.name === "AbortError") return }
    try { await navigator.clipboard.writeText(t); toastMsg("Kopyalandı") } catch (e) { }
  }
  function toastMsg(t) { const d = document.createElement("div"); d.textContent = t; d.style.cssText = "position:fixed;left:50%;bottom:110px;transform:translateX(-50%);background:rgba(0,0,0,.75);color:#fff;padding:9px 16px;border-radius:18px;font:600 13px Inter,sans-serif;z-index:99"; document.body.appendChild(d); setTimeout(() => d.remove(), 1600) }

  function infoSheet(r) {
    const chips = a => a && a.length ? `<div class="wchips">${a.map(x => `<span class="wchip">${esc(x)}</span>`).join("")}</div>` : "";
    const lvTxt = r[14] + (r[9] ? " · yayımlı CEFR listesinde" : " · tahmini seviye");
    sheet("Ayrıntı", `<div class="wdh">${esc(r[1])}</div><div class="dp"><button class="wipa" id="dsp" style="background:var(--grey);color:var(--ink);border-color:var(--line)">${esc(r[6] || "")} ${ic("spk", 18)}</button></div>
<div class="dm"><span class="note">(${POS[r[2]] || r[2]})</span> ${esc(r[3])}</div>
<div class="dsec">Örnek</div><p class="dex">${esc(r[4])}<em>${esc(r[5])}</em></p>
${r[10].length ? `<div class="dsec">Eş anlamlılar</div>${chips(r[10])}` : ""}${r[11].length ? `<div class="dsec">Zıt anlamlılar</div>${chips(r[11])}` : ""}${r[12].length ? `<div class="dsec">Kelime ailesi</div>${chips(r[12])}` : ""}
<div class="dsec">Bilgi</div><div class="wchips"><span class="wchip a">${lvTxt}</span><span class="wchip">${CATTR[r[7]] || r[7]}</span><span class="wchip">${FRQ[r[8]]}</span></div>`, () => { $("#dsp").onclick = () => spk1(r[1]) });
  }

  function levelSheet() {
    sheet("Seviye", `<div class="wchips" id="lvc" style="gap:8px">${["MIX", ...LVS].map(l => `<button class="wchip ${WV.lv === l ? "a" : ""}" data-l="${l}" style="font-size:14px;padding:9px 15px">${l === "MIX" ? "Karışık A1–B2" : l}</button>`).join("")}</div>
<div class="ambrow ${WV.all ? "on" : ""}" id="lvall" style="margin-top:10px"><span><b>Nadir ve tahmini kelimeleri de göster</b><small>Yayımlı CEFR listesinde olmayan ileri düzey kelimeler (özellikle C1–C2)</small></span><span class="ck">${WV.all ? ic("check", 20) : ""}</span></div>
<p class="note" style="margin:6px 2px 0">Varsayılan: yalnızca yayımlı CEFR listelerinde yer alan kelimeler.</p><button class="btn alt" id="lvt" style="margin-top:12px">Seviye tespit testini yap</button>`, close => {
      $("#lvc").onclick = e => { const b = e.target.closest("[data-l]"); if (!b) return; WV.lv = b.dataset.l; WV.cat = null; WV.topic = null; WV.known = false; close(); wordsHome() };
      $("#lvall").onclick = () => { WV.all = !WV.all; close(); wordsHome() };
      $("#lvt").onclick = () => { close(); placement() };
    });
  }

  function ambSheet() {
    const row = s => `<button class="ambrow ${Amb.scene === s.id ? "on" : ""}" data-s="${s.id}"><span class="sw2" style="background:linear-gradient(160deg,${s.prev[0]},${s.prev[1]})"></span><span>${s.name}<small>${s.sound ? "Hafif doğa sesiyle" : "Sessiz arka plan"}</small></span><span class="ck">${Amb.scene === s.id ? ic("check", 20) : ""}</span></button>`;
    sheet("Ambiyans", `${Amb.SCENES.map(row).join("")}
<div class="ambrow ${Amb.snd ? "on" : ""}" id="asn" style="margin-top:12px"><span><b>Ortam sesi</b><small>Yağmur, ateş çıtırtısı, dalga… kısık seviyede</small></span><span class="ck">${Amb.snd ? ic("check", 20) : ""}</span></div>
<div class="ambvol"><span class="note">Ses</span><input type="range" id="avl" min="0" max="100" value="${Math.round(Amb.vol * 100)}"></div>`, close => {
      document.querySelectorAll(".ambrow[data-s]").forEach(b => b.onclick = () => { Amb.setScene(b.dataset.s); if (Amb.snd) Amb.setSound(true); close(); ambSheet() });
      $("#asn").onclick = () => { Amb.setSound(!Amb.snd); close(); ambSheet() };
      $("#avl").oninput = e => Amb.setVol(e.target.value / 100);
    });
  }

  /* ---- Konular ---- */
  async function topicsHome() {
    if (!ACC) return gateView(); stop(); Amb.unmount();
    let T = {}; try { T = await loadTopics() } catch (e) { }
    const kn = Object.keys(wv().known).length, dk = db.deck.length;
    app.innerHTML = `<div class="in tpg"><h1>Konuları keşfet</h1><div class="tgrid">
<button class="tt wide" data-t="known" style="--tc:#3f9c6a"><span class="wtg" style="color:#fff">${ic("check", 30)}</span><span>Bildiklerim<small>${kn} kelime</small></span></button>
<button class="tt wide" data-t="deck" style="--tc:#5f7fb0"><span class="wtg" style="color:#fff">${ic("mark", 30, true)}</span><span>Kartlarım<small>${dk} kelime · tekrar et</small></span></button>
${THEMES.map((t, i) => `<button class="tt" data-t="${i}" style="--tc:${t[1]}">${esc(t[0])}${t[2] && T[t[2]] ? `<small>${T[t[2]].length}+ kelime</small>` : ""}</button>`).join("")}
</div></div>${nav("t")}`;
    bindNav();
    app.querySelector(".tgrid").onclick = e => {
      const b = e.target.closest("[data-t]"); if (!b) return; const k = b.dataset.t;
      if (k === "known") { if (!kn) return toastMsg("Kartlarda ✓ ile “Biliyorum” de, burada görünsün"); wordsHome({ known: true }) }
      else if (k === "deck") review(true);
      else { const t = THEMES[+k]; wordsHome({ topic: t[2] || null, cat: t[3] || null, title: t[0] }) }
    };
  }

  /* ---- Seviye tespit testi: 15 soru, uyarlanır ---- */
  const short = t => { let s = String(t).replace(/^\(1\)\s*/, "").split(/\s*\(2\)|;/)[0].trim(); if (s.length > 44) { const c = s.lastIndexOf(",", 44); s = s.slice(0, c > 10 ? c : 44) } return s.replace(/[.\s]+$/, "") };
  const PT = { i: 0, L: 2, hist: [], ok: 0, used: new Set() }, PTN = 15;
  function placement() {
    if (!ACC) return gateView(); stop(); Amb.unmount();
    app.innerHTML = `<div class="in ptp" style="padding-top:40px;text-align:center"><h1 style="font:600 36px/1.1 Cormorant,Georgia,serif;margin:0 0 10px">Seviyeni belirleyelim</h1>
<p class="note" style="max-width:320px;margin:0 auto 22px">${PTN} kısa soru. İngilizce kelimenin Türkçe karşılığını seç. Bilmiyorsan tahmin etme, “Bilmiyorum” de. Sorular senin cevaplarına göre kolaylaşır ya da zorlaşır, kelimeler doğru seviyeden başlar.</p>
<button class="btn cta" id="pts">Teste başla</button></div>`;
    $("#pts").onclick = () => { Object.assign(PT, { i: 0, L: 2, hist: [], ok: 0, used: new Set() }); ptQ() };
  }
  async function ptQ() {
    if (PT.i >= PTN) return ptEnd();
    const lv = LVS[PT.L]; let a; try { a = await loadLv(lv) } catch (e) { app.innerHTML = `<div class="in ptp" style="padding-top:80px;text-align:center"><p class="note">Sorular yüklenemedi. İnternet bağlantını kontrol et.</p><button class="btn cta" id="ptr">Tekrar dene</button></div>`; $("#ptr").onclick = ptQ; return }
    const ok = a.filter(r => r[9] && r[8] <= 1 && !r[1].includes(" ") && !PT.used.has(r[1]) && short(r[3]).length <= 40);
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
    const lv = LVS[L]; app.innerHTML = `<div class="in ptp" style="padding-top:60px;text-align:center"><p class="note">Tahmini seviyen</p><div class="wdh" style="font-size:84px;color:var(--acc);margin:6px 0">${lv}</div>
<p class="note" style="max-width:300px;margin:0 auto 6px">${PTN} sorudan ${PT.ok} tanesini bildin. Kelimeler bu seviyeden başlayacak. İstediğin zaman üstteki seviye butonundan değiştirebilir ya da testi yeniden yapabilirsin.</p>
<button class="btn cta" id="ptg" style="margin-top:20px">Kelimelere başla</button></div>`;
    $("#ptg").onclick = () => { try { LVS.slice(0, L + 1).forEach(l => { db.unlocked[l] = db.unlocked[l] || Date.now() }); db.settings.lv = lv } catch (e) { } wv().placed = lv; WV.lv = lv; WV.all = false; save(); wordsHome() };
  }

  /* ---- Arama ---- */
  let ALLR = null;
  async function searchView() {
    if (!ACC) return gateView(); stop(); Amb.unmount();
    app.innerHTML = `<div class="in srp"><div style="display:flex;gap:8px;align-items:center;margin:4px 0 12px"><button class="ibtn" id="sbk" aria-label="Geri">${ic("back", 18)}</button><input type="text" id="sq" placeholder="Kelime ara (İngilizce ya da Türkçe)" autocomplete="off" autocapitalize="off" spellcheck="false" style="margin:0"></div><div id="sres"><p class="note" style="text-align:center;margin-top:30px">Sözlük yükleniyor…</p></div></div>${nav("w")}`;
    bindNav(); $("#sbk").onclick = () => wordsHome();
    try { if (!ALLR) ALLR = (await Promise.all(LVS.map(l => loadLv(l)))).flat() } catch (e) { $("#sres").innerHTML = '<p class="note" style="text-align:center">Yüklenemedi.</p>'; return }
    const inp = $("#sq"); if (!inp) return; $("#sres").innerHTML = `<p class="note" style="text-align:center;margin-top:30px">${ALLR.length.toLocaleString("tr")} kelimede ara.</p>`; inp.focus();
    let T; inp.oninput = () => { clearTimeout(T); T = setTimeout(() => doSearch(inp.value), 120) };
  }
  function doSearch(v) {
    const q = v.trim().toLocaleLowerCase("tr"), el = $("#sres"); if (!el) return; if (q.length < 2) { el.innerHTML = '<p class="note" style="text-align:center;margin-top:30px">En az 2 harf yaz.</p>'; return }
    const e = [], st = [], ct = [], tr = [];
    for (const r of ALLR) { const w = r[1].toLowerCase(); if (w === q) e.push(r); else if (w.startsWith(q)) st.push(r); else if (w.includes(q)) ct.push(r); else if (r[3].toLocaleLowerCase("tr").includes(q)) tr.push(r); if (e.length + st.length > 120) break }
    const rows = e.concat(st.sort((a, b) => a[8] - b[8] || a[1].length - b[1].length), ct, tr).slice(0, 50);
    el.innerHTML = rows.length ? rows.map((r, i) => `<button class="ambrow" data-r="${i}"><span style="min-width:0"><b>${esc(r[1])}</b> <span class="note">(${POS[r[2]] || r[2]})</span><small style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(short(r[3]))}</small></span><span class="note" style="margin-left:auto">${r[14]}</span></button>`).join("") : '<p class="note" style="text-align:center;margin-top:30px">Sonuç yok.</p>';
    el.onclick = ev => { const b = ev.target.closest("[data-r]"); if (b) infoSheet(rows[+b.dataset.r]) };
  }

  /* ---- Seri (gün gün kelime çalışma serisi) ---- */
  const dAct = d => (wv().day[d] || 0) >= 5 || dDone(d);
  function wvStreak() { let d = istDate(); if (!dAct(d)) d = dprev(d); let n = 0; while (n < 4000 && dAct(d)) { n++; d = dprev(d) } return n }
  function weekDays() { const t = new Date(istDate() + "T12:00:00Z"), wd = (t.getUTCDay() + 6) % 7; return Array.from({ length: 7 }, (_, i) => { const x = new Date(t); x.setUTCDate(t.getUTCDate() - wd + i); return x.toISOString().slice(0, 10) }) }
  function streakPop() {
    if (document.getElementById("ov") || !document.getElementById("wv")) return; const n = wvStreak(), today = istDate(), L = ["Pt", "Sa", "Ça", "Pe", "Cu", "Ct", "Pz"];
    const o = document.createElement("div"); o.className = "ov"; o.id = "ov";
    o.innerHTML = `<div class="card" style="text-align:center;max-width:340px"><div style="color:var(--acc)">${I("flame", 64)}</div><div class="wdh" style="font-size:56px;margin:0">${n}</div><h3 style="margin:2px 0 14px">${n > 1 ? n + " günlük seri!" : "Seri başladı!"}</h3>
<div style="display:flex;justify-content:space-between;gap:4px;margin-bottom:12px">${weekDays().map((d, i) => `<div style="flex:1"><div class="note" style="font-size:11px;${d === today ? "color:var(--ink);font-weight:700" : ""}">${L[i]}</div><div style="margin:5px auto 0;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:${dAct(d) ? "var(--acc)" : "var(--grey)"};color:${dAct(d) ? "var(--accd)" : "transparent"};${d === today ? "outline:2px solid var(--acc);outline-offset:2px" : ""}">${ic("check", 18)}</div></div>`).join("")}</div>
<p class="note" style="margin:0 0 14px">Her gün en az 5 kelime gör ya da günlük mücadeleyi oyna, serin devam etsin.</p><button class="btn cta" id="stk" style="margin-top:0">Yarın da buradayım</button></div>`;
    document.body.appendChild(o); $("#stk").onclick = () => o.remove();
  }

  /* ---- Profil: kelime ilerlemesi ---- */
  window.wvKpis = () => {
    const W = wv(), kn = Object.keys(W.known).length, sn = W.seen || 0, td = W.day[istDate()] || 0, g = db.games, pl = g.length;
    return `<div class="card"><div class="kpis"><div class="kpi"><b>${wvStreak()}</b>gün seri</div><div class="kpi"><b>${kn}</b>bildiğin</div><div class="kpi"><b>${td}</b>bugün</div><div class="kpi"><b>${sn}</b>görülen</div></div>${typeof W.placed === "string" && W.placed.length === 2 ? `<p class="note" style="margin:10px 0 0;text-align:center">Seviye testi sonucu: <b>${W.placed}</b> · ${pl} oyun oynadın</p>` : ""}<button class="btn alt" id="rpt" style="margin-top:10px">Seviye testini yeniden yap</button></div>`;
  };

  /* ---- Yolculuk: bölüm bölüm kelime dersleri ---- */
  const CHW = 8, jCache = {}; let JL = null;
  const jd = () => { const w = wv(); w.j = w.j || { done: {} }; return w.j };
  const hsh = id => id.split("").reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  async function jChapters(lv) {
    if (jCache[lv]) return jCache[lv];
    const a = (await loadLv(lv)).filter(r => r[9] && r[8] <= 1 && !r[1].includes(" ") && short(r[3]).length <= 40 && r[3].length < 140);
    a.sort((x, y) => x[8] - y[8] || hsh(x[0]) - hsh(y[0])); const out = []; for (let i = 0; i + CHW <= a.length; i += CHW) out.push(a.slice(i, i + CHW)); return (jCache[lv] = out);
  }
  const jBase = () => { const p = wv().placed, l = typeof p === "string" && p.length === 2 ? p : (db.settings && db.settings.lv) || "A1"; return Math.max(0, LVS.indexOf(l)) };
  const jOpen = (li, n) => { const D = jd().done; return n === 0 ? li <= jBase() + 1 : !!D[LVS[li] + "-" + (n - 1)] };
  async function journeyHome() {
    if (!ACC) return gateView(); stop(); Amb.unmount();
    const base = jBase(); if (JL == null) JL = base; const D = jd().done, lv = LVS[JL];
    app.innerHTML = `<div class="in jpg"><h1>Yolculuk</h1><p class="note">Yükleniyor…</p></div>${nav("j")}`; bindNav();
    let chs; try { chs = await jChapters(lv) } catch (e) { app.querySelector(".jpg").innerHTML = '<h1>Yolculuk</h1><p class="note">Yüklenemedi.</p>'; return }
    if (!app.querySelector(".jpg")) return;
    let cur = chs.findIndex((_, n) => jOpen(JL, n) && !D[lv + "-" + n]); const doneN = chs.filter((_, n) => D[lv + "-" + n]).length;
    const hero = cur >= 0 ? `<div class="card" style="text-align:left;border-color:var(--acc)"><div class="note" style="letter-spacing:1.5px;font-weight:600">${lv} · BÖLÜM ${cur + 1}</div><h3 style="margin:4px 0 4px">Kelime dersi</h3><p class="note" style="margin:0 0 12px">${CHW} yeni kelime: tanımdan bul, dinle, yaz. 3 can.</p><button class="btn cta" id="jgo" style="margin:0">${I("play", 17)}Oyna</button></div>` : `<div class="card"><b>${lv} bölümlerinin hepsini bitirdin 🎉</b></div>`;
    app.querySelector(".jpg").innerHTML = `<h1>Yolculuk</h1>
<div class="wchips" id="jlv" style="justify-content:center;gap:8px;margin:2px 0 14px">${LVS.map((l, i) => `<button class="wchip ${i === JL ? "a" : ""}" data-l="${i}" style="font-size:13.5px;padding:8px 14px">${l}${i > base + 1 ? " 🔒" : ""}</button>`).join("")}</div>
${hero}<p class="note" style="margin:16px 2px 8px;text-align:left"><b>${doneN}</b> / ${chs.length} bölüm tamamlandı</p>
<div id="jgrid" style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px">${chs.map((_, n) => { const st = D[lv + "-" + n], op = jOpen(JL, n); return `<button class="ambrow" data-n="${n}" ${op ? "" : "disabled"} style="justify-content:center;margin:0;padding:11px 0;flex-direction:column;gap:2px;${st ? "border-color:#5ba680" : op && n === cur ? "border-color:var(--acc)" : ""};${op ? "" : "opacity:.4"}"><b>${n + 1}</b><span style="font-size:10px;color:${st ? "#5ba680" : "var(--mut)"}">${st ? "★".repeat(st) + "☆".repeat(3 - st) : op ? "" : "🔒"}</span></button>` }).join("")}</div></div>${nav("j")}`;
    bindNav(); $("#jlv").onclick = e => { const b = e.target.closest("[data-l]"); if (!b) return; JL = +b.dataset.l; journeyHome() };
    const go = n => jLesson(JL, n, chs); const g = $("#jgo"); if (g) g.onclick = () => go(cur);
    $("#jgrid").onclick = e => { const b = e.target.closest("[data-n]"); if (b && !b.disabled) go(+b.dataset.n) };
  }

  let J = null;
  function jLesson(li, n, chs) {
    stop(); Amb.unmount(); const lv = LVS[li], ws = chs[n], all = chs.flat();
    const eng = (w, k) => shuf(shuf(all.filter(x => x[1] !== w[1] && x[2] === w[2]).concat(all.filter(x => x[1] !== w[1])).filter((x, i, a) => a.findIndex(y => y[1] === x[1]) === i).slice(0, 30)).slice(0, k).map(x => x[1]));
    const mk = (t, w) => ({ t, w, o: t === "type" ? null : shuf(eng(w, t === "guess" ? 2 : 3).concat([w[1]])) });
    const r2 = shuf(ws.slice()), q = shuf(ws.map(w => mk("guess", w))).concat(shuf(r2.slice(0, 4).map(w => mk("listen", w)).concat(r2.slice(4).map(w => mk("type", w)))));
    J = { lv, n, li, chs, q, i: 0, hearts: 3, total: q.length, ws }; jQ();
  }
  function jQ() {
    const D = J; if (!D) return; if (D.i >= D.q.length) return jEnd(true); if (D.hearts <= 0) return jEnd(false);
    const q = D.q[D.i], w = q.w, ttl = { guess: "Kelimeyi bul", listen: "Dinle ve seç", type: "Kelimeyi yaz" }[q.t];
    const meaning = `<div class="card" style="text-align:center;padding:26px 16px;margin:16px 0 20px;font:500 19px/1.4 Inter,sans-serif">${esc(sense1(w[3]))}<div class="note" style="margin-top:8px">(${POS[w[2]] || w[2]})</div></div>`;
    let body = "";
    if (q.t === "guess") body = meaning + q.o.map((o, i) => `<button class="ambrow" data-o="${i}" style="justify-content:center;font-size:17px;padding:15px">${esc(o)}</button>`).join("");
    else if (q.t === "listen") body = `<div style="text-align:center;margin:26px 0"><button class="wipa" id="jsp" style="height:84px;width:84px;border-radius:50%;justify-content:center;background:var(--grey);color:var(--acc);border-color:var(--line)">${ic("spk", 36)}</button></div>` + q.o.map((o, i) => `<button class="ambrow" data-o="${i}" style="justify-content:center;font-size:17px;padding:15px">${esc(o)}</button>`).join("");
    else body = meaning + `<input type="text" id="jin" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${w[1][0]}${"_ ".repeat(w[1].length - 1)}" style="text-align:center;font-size:20px;letter-spacing:2px"><button class="btn cta" id="jck">Kontrol et</button>`;
    app.innerHTML = `<div class="in jq" style="padding-top:12px"><div style="display:flex;align-items:center;gap:10px"><button class="ibtn" id="jx" aria-label="Çık">✕</button><div style="flex:1;height:8px;border-radius:4px;background:var(--grey);overflow:hidden"><div style="height:100%;width:${D.i / D.total * 100}%;background:var(--acc);transition:width .3s"></div></div><span style="color:#e5484d;letter-spacing:1px">${"♥".repeat(D.hearts)}</span></div>
<div style="text-align:center;margin-top:18px"><span class="pill">${ttl}</span></div>${body}<div id="jfb"></div></div>`;
    $("#jx").onclick = () => { J = null; journeyHome() };
    const done = ok => {
      const fb = $("#jfb"); if (!fb) return; if (ok) { D.i++; setTimeout(jQ, 550); return }
      D.hearts--; D.q.push({ t: q.t === "type" ? "type" : q.t, w, o: q.o ? shuf(q.o.slice()) : null, t2: 1 }); D.total++; D.i++;
      fb.innerHTML = `<div class="card" style="border-color:#cf6a58;margin-top:14px;text-align:center"><div class="note">Doğrusu</div><div class="wdh" style="font-size:34px">${esc(w[1])}</div><div class="dp"><button class="wipa" id="jfs" style="background:var(--grey);color:var(--ink);border-color:var(--line)">${esc(w[6] || "")} ${ic("spk", 18)}</button></div><button class="btn cta" id="jnx" style="margin-top:6px">Devam</button></div>`;
      $("#jfs").onclick = () => spk1(w[1]); $("#jnx").onclick = jQ; spk1(w[1]);
    };
    if (q.t === "type") {
      const inp = $("#jin"); setTimeout(() => inp.focus(), 100); let fin = false;
      const chk = () => { if (fin) return; const v = inp.value.trim().toLowerCase(); if (!v) return; fin = true; inp.disabled = true; $("#jck").disabled = true; const ok = v === w[1].toLowerCase(); inp.style.borderColor = ok ? "#5ba680" : "#cf6a58"; if (ok) spk1(w[1]); done(ok) };
      $("#jck").onclick = chk; inp.onkeydown = e => { if (e.key === "Enter") chk() };
    } else {
      if (q.t === "listen") { const sp = () => spk1(w[1]); $("#jsp").onclick = sp; setTimeout(sp, 350) }
      let fin = false; app.querySelectorAll("[data-o]").forEach(b => b.onclick = () => {
        if (fin) return; fin = true; const ok = q.o[+b.dataset.o] === w[1]; b.style.borderColor = ok ? "#5ba680" : "#cf6a58";
        if (!ok) app.querySelectorAll("[data-o]").forEach(x => { if (q.o[+x.dataset.o] === w[1]) x.style.borderColor = "#5ba680" });
        if (ok && q.t === "guess") spk1(w[1]); done(ok);
      });
    }
  }
  function jEnd(win) {
    const D = J; J = null; if (!D) return; let st = 0;
    if (win) { st = Math.max(1, D.hearts); const id = D.lv + "-" + D.n, M = jd().done; M[id] = Math.max(M[id] || 0, st); const W = wv(), d = istDate(), was = W.day[d] || 0; W.day[d] = was + CHW; save(); if (was < 5 && W.day[d] >= 5) setTimeout(() => { try { streakPop() } catch (e) { } }, 700) }
    app.innerHTML = `<div class="in jq" style="padding-top:40px;text-align:center">${win ? `<div style="font-size:54px;color:#e0a21c;letter-spacing:6px">${"★".repeat(st)}${"☆".repeat(3 - st)}</div><div class="wdh" style="font-size:40px;margin:6px 0">Bölüm tamam!</div><p class="note">${D.lv} · Bölüm ${D.n + 1}</p>` : `<div class="wdh" style="font-size:38px;margin:30px 0 6px">Canların bitti</div><p class="note">Sorun değil, tekrar dene. Doğrusunu okuyup yeniden başlayabilirsin.</p>`}
<div style="text-align:left;margin:18px 0">${D.ws.map(w => `<div class="lbr" style="margin-bottom:6px"><div class="ln"><b>${esc(w[1])}</b><small>${esc(short(w[3]))}</small></div></div>`).join("")}</div>
<button class="btn cta" id="jn">${win ? "Devam" : "Tekrar dene"}</button><button class="btn alt" id="jb" style="margin-top:10px">Bölümlere dön</button></div>`;
    $("#jb").onclick = journeyHome; $("#jn").onclick = () => win ? journeyHome() : jLesson(D.li, D.n, D.chs);
  }

  // sekme dışına çıkınca ambiyansı kapat
  new MutationObserver(() => { if (Amb.cv && !document.getElementById("wv")) Amb.unmount(); try { Amb.mute(!ACC || !!document.getElementById("stage") || !(document.querySelector(".nav") || document.querySelector(".jq"))) } catch (e) { } }).observe(document.getElementById("app"), { childList: true });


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
  window._wvdbg = () => ({ J, WV }); window.streakPop = streakPop; window.wordsHome = wordsHome; window.placement = placement; window.ambSheet = ambSheet; window.topicsHome = topicsHome; window.journeyHome = journeyHome;
})();
