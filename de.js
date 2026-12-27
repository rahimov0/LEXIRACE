/* Almanca modu: veri uyarlama, ayrı ilerleme ve oyun yardımcıları. İngilizce modda hiçbir şeyi değiştirmez. */
(() => {
  let on = false; try { on = localStorage.getItem("lexirace:lang") === "de" } catch (e) { }
  const cache = {};
  const get = f => cache[f] || (cache[f] = fetch("data/de/" + f + ".json").then(r => { if (!r.ok) throw new Error("data de " + f); return r.json() }).catch(e => { delete cache[f]; throw e }));
  const ART = /^(der|die|das|sich) /;
  const bare = s => String(s).split(/[,;(]/)[0].trim().replace(ART, "").trim();
  const forms = (pos, f) => f ? (pos === "n" ? (/^die |^der |^das /.test(f) ? "Pl. " + f : f) : pos === "v" ? "Perfekt: " + f : f) : "";

  /* Her dilin verisi ayrıdır: Almanca modda bu alanlar "_de" kopyalarıyla yer değiştirir (işlem simetriktir).
     Kayıtta asıl alanlar her zaman İngilizce, "_de" alanları Almancadır. */
  const EMPTY = { games: () => [], recent: () => ({}), notebook: () => ({}), deck: () => [], mine: () => [], unlocked: () => ({}), wm: () => undefined, wv: () => undefined };
  const OWN = () => ({ lv: "A1", voice: "", rec: "" }); /* dile özel ayarlar */
  const flip = d => {
    if (!d) return d;
    for (const k in EMPTY) {
      const a = d[k], b = d[k + "_de"];
      d[k] = b !== undefined ? b : EMPTY[k]();
      d[k + "_de"] = a !== undefined ? a : EMPTY[k]();
    }
    const S = d.settings || (d.settings = {}), other = d.sx_de || OWN(), mine = OWN();
    for (const k in mine) if (S[k] !== undefined) mine[k] = S[k];
    Object.assign(S, other); d.sx_de = mine;
    return d;
  };
  const swap = d => on ? flip(d) : d;
  /* Bulut yedeği: db İngilizce düzendeyken Almanca verinin kopyası */
  const backup = d => ({ wv: window.wvSlim ? window.wvSlim(d.wv_de) : undefined, games: (d.games_de || []).slice(-300), recent: d.recent_de || {}, notebook: d.notebook_de || {}, deck: d.deck_de || [], unlocked: d.unlocked_de || {}, wm: d.wm_de });

  /* Türkçe anlamlar İngilizce kelimeler için yazıldı: İngilizceye özel notları gösterme */
  const EN = /AmE|BrE|İngiliz|Amerikan İng/, USE = /["“][A-Za-z][^"”]*["”](\s*[:=]|['’]?(n[ıi]n)?\s+(kelime|fiil|yerine|yazım|gibi|ile aynı|kalıb))/;
  /* Almancaya özel Türkçe anlamlar: İngilizce dilbilgisine dayanan satırlar */
  const FIX = {
    "m-auxiliary-verb": "sein fiilinin “ich” ile kullanılan hali: -im/-ım. Ich bin müde = Yorgunum.",
    "re-auxiliary-verb": "sein fiilinin halleri: du bist (-sin), wir/sie/Sie sind (-iz, -ler, -siniz), ihr seid (-siniz).",
    "are-auxiliary-verb": "sein fiilinin halleri: du bist (-sin), wir/sie/Sie sind (-iz, -ler, -siniz), ihr seid (-siniz).",
    "s-auxiliary-verb": "ist: sein fiilinin er/sie/es hali (-dir); hat: haben fiilinin er/sie/es hali (-si var).",
    "is-auxiliary-verb": "sein fiilinin er, sie, es ile kullanılan hali: -dir/-dır. Das ist gut = Bu iyi.",
    "were-auxiliary-verb": "sein fiilinin geçmiş zaman (Präteritum) hali: wir/sie waren (-idik, -idiler), ihr wart (-idiniz).",
    "was-auxiliary-verb": "sein fiilinin geçmiş zaman (Präteritum) hali: ich/er/sie/es war = -idim, -idi.",
    "does-auxiliary-verb": "Almancada soru için ayrı bir yardımcı fiil yoktur; soru fiille başlar: Spielt er? = O oynar mı?",
    "do-auxiliary-verb": "Almancada soru için ayrı bir yardımcı fiil yoktur; soru fiille başlar: Spielst du? = Oynar mısın?",
    "has-auxiliary-verb": "haben fiilinin er, sie, es ile kullanılan hali: -si var. Ayrıca geçmiş zamanı (Perfekt) kurar: Er hat gegessen.",
    "have-auxiliary-verb": "(1) Sahip olmak, -si olmak. (2) Geçmiş zamanı (Perfekt) kurmak için yardımcı fiil: Ich habe gegessen.",
    "a-determiner": "Belirsiz tanımlık “bir”: eril ve nötr isimlerle ein, dişil isimlerle eine. Ein Hund, eine Katze.",
    "an-determiner": "Belirsiz tanımlık “bir”: eril ve nötr isimlerle ein, dişil isimlerle eine.",
    "the-determiner": "Belirli tanımlık: eril der, dişil die, nötr das; çoğulda die. Türkçede tam karşılığı yoktur.",
    "best-adjective": "En iyi; gut sıfatının üstünlük derecesi (am besten).",
    "better-adjective": "Daha iyi; gut sıfatının karşılaştırma derecesi. Ayrıca hastalıktan sonra iyileşmiş.",
    "afraid-adjective": "Korkmuş, korkan. Angst haben = korkmak.",
    "article-noun": "(1) Makale, yazı. (2) Dilbilgisinde tanımlık: der, die, das, ein, eine.",
    "how-adverb": "Nasıl. wie viel = ne kadar, wie viele = kaç tane."
  };
  /* İkincil cümlelerde İngilizceye özel notlar (çoğul biçimi, İngilizce kalıp, tırnak içi İngilizce) */
  const ENSEG = /Çoğulu\s|sıfatının|fiilinin|kalıb|kalıplar|kısaltılmış|present perfect|past simple|phrasal|Ünsüz|ünlüyle|["“][a-z][a-z' .\/-]*["”]/;
  /* Cümlelere ayırır: yalnızca parantez dışındaki ". " ve "; " noktalarında (eski iOS'ta çalışmayan geriye bakış kullanmadan) */
  const sents = t => { const out = []; let dep = 0, cur = ""; for (let i = 0; i < t.length; i++) { const c = t[i]; cur += c; if (c === "(") dep++; else if (c === ")") dep = Math.max(0, dep - 1); else if (dep === 0 && (c === "." || c === ";") && t[i + 1] === " ") { out.push(cur.trim()); cur = ""; i++ } } if (cur.trim()) out.push(cur.trim()); return out };
  const tidy = t => t.replace(/\s+/g, " ").replace(/[;,:]\s*$/, ".").trim();
  const post = t => {
    t = String(t);
    const parts = t.split(/\(\d\)\s*/).map(x => x.trim()).filter(Boolean), numbered = /\(\d\)/.test(t);
    const senses = (numbered ? parts : [t]).map(s => { const ss = sents(s); return ss.filter((x, i) => i === 0 || !ENSEG.test(x)).join(" ") }).map(tidy).filter(s => s.length > 1 && !(ENSEG.test(s) && /^["“(]/.test(s)));
    if (!senses.length) return t;
    let out = senses.length > 1 ? senses.map((s, i) => "(" + (i + 1) + ") " + s).join(" ") : senses[0];
    out = out.replace(/\s*\((?:a|an|the|to|of|do|be|is|are)(?:[ ,\/]+[a-z]+)*\)/g, "").replace(/\s+([.;,])/g, "$1");
    return tidy(out);
  };
  const splitL = t => { const o = []; let last = 0; String(t).replace(/;\s+|\.\s+(?=[^a-zçğıöşü])/g, (m, off) => { o.push(t.slice(last, off + 1)); last = off + m.length; return m }); o.push(t.slice(last)); return o.filter(x => x.length) };
  const clean0 = t => {
    const a = String(t).replace(/\s*\([^()]*(?:AmE|BrE|İngiliz|Amerikan İng|["“][A-Za-z])[^()]*\)/g, "");
    const b = splitL(a).filter(x => !EN.test(x) && !USE.test(x)).join(" ").replace(/;$/, ".").trim().replace(/^\(\d\)\s*(?!.*\(\d\))/, "");
    return b === t ? t : b.length > 3 ? b : a.trim() || t;
  };
  const clean = t => post(clean0(t));

  /* data/w satırını Almancaya çevirir: [id,word,pos,tr,ex,ext,ipa,cat,fr,vf,syn,ant,fam,tags] */
  async function level(lv, enRows) {
    const [de, extra, syn, ant] = await Promise.all([get(lv), get("extra"), get("syn"), get("ant")]);
    const map = new Map(de.map(r => [r[0], r])), rel = list => { const m = new Map(); list.forEach(e => m.set(e[0], (m.get(e[0]) || []).concat(e[4].map(x => x[0])))); return m };
    const S = rel(syn), A = rel(ant), out = [], seenH = new Set();
    for (const r of enRows) {
      const d = map.get(r[0]); if (!d) continue;
      const hk = String(d[1]).toLowerCase(), dup = seenH.has(hk); seenH.add(hk);
      const x = r.slice(0, 14); if (dup) x.dup = 1; x[1] = d[1]; x[3] = FIX[r[0]] || clean(r[3]); x[4] = d[3]; x[6] = forms(r[2], d[2]); x[10] = S.get(r[0]) || []; x[11] = A.get(r[0]) || []; x[12] = [];
      out.push(x);
    }
    for (const e of extra) if (e[6] === lv) out.push([e[0], e[1], e[7], e[4], e[3], e[5], forms(e[7], e[2]), "", 0, 1, S.get(e[0]) || [], A.get(e[0]) || [], [], []]);
    return out;
  }

  /* Word Match havuzu: Almanca kelime + Türkçe anlam */
  let bank = null;
  const loadBank = async () => {
    const seen = new Set(), out = [];
    for (const lv of ["A1", "A2", "B1", "B2", "C1", "C2"]) {
      const en = await fetch("data/w/" + lv + ".json").then(r => r.json());
      for (const r of await level(lv, en)) {
        const k = bare(r[1]);
        if (!single(r[1]) || seen.has(k)) continue;
        seen.add(k); out.push({ id: "de:" + r[0], word: r[1], def: r[3], level: lv });
      }
    }
    return (bank = out);
  };

  const topics = () => get("topics");
  /* Kategoride: tek anlamlı metin ve Almanca seviye */
  async function topicRows(topic, rows) {
    const [text, lvs] = await Promise.all([get("topics_text"), get("topics_level")]);
    const T = text[topic] || {}, L = lvs[topic] || {};
    return rows.map(r => {
      const x = r.slice(), t = T[r[0]];
      if (t) { if (t[0] !== x[1]) { x[1] = t[0]; x[6] = ""; x[10] = []; x[11] = [] } x[3] = t[1] }
      if (L[r[0]]) x[14] = L[r[0]];
      return x;
    });
  }

  /* Eş/zıt anlamlı oyunu soruları */
  async function relation(kind, levels, n, shuf) {
    const list = await get(kind), ok = list.filter(e => levels.includes(e[3])), pool = ok.length >= n ? ok : list;
    const shape = s => ART.test(s) ? "n" : /^[A-ZÄÖÜ]/.test(s) ? "N" : "x";
    const info = {}, q = [];
    const row = (id, w, tr, lv) => [id, w, /^(der|die|das) /.test(w) ? "n" : "", tr, "", "", "", "", 0, 1, [], [], [], [], lv];
    const all = [...new Set(list.flatMap(e => [e[1]].concat(e[4].map(x => x[0]))))];
    for (const e of shuf(pool.slice())) {
      if (q.length >= n) break;
      const pick = e[4][Math.floor(Math.random() * e[4].length)], a = pick[0];
      const own = new Set([e[1], ...list.filter(y => y[1] === e[1]).flatMap(y => y[4].map(x => x[0]))]);
      const bad = shuf(all.filter(x => !own.has(x) && shape(x) === shape(a))).slice(0, 3);
      if (bad.length < 2) continue;
      const w = row(e[0], e[1], e[2], e[3]);
      info[e[1].toLowerCase()] = w; info[a.toLowerCase()] = row(e[0], a, pick[1], e[3]);
      bad.forEach(b => { const y = list.find(z => z[1] === b); if (y) info[b.toLowerCase()] = row(y[0], b, y[2], y[3]) });
      q.push({ t: kind, w, a, o: shuf(bad.concat([a])) });
    }
    return { q, info };
  }

  /* Boşluk doldurma: artikelsiz kelime */
  const gapRe = w => { const e = bare(w).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); try { return new RegExp("(?<![\\p{L}])" + e + "(?![\\p{L}])", "u") } catch (x) { return new RegExp("(?:^|\\b)" + e + "(?![\\p{L}])", "u") } }; /* kelime cümlede aynen geçmeli */

  const single = w => !bare(w).includes(" ") && !/[,;]/.test(w);
  /* "Kelimeyi yaz": artikel ve ilk harf sabit kalır */
  const fixed = (w, i) => { const m = w.match(ART); return i <= (m ? m[0].length : 0) || !/\p{L}/u.test([...w][i]) };

  const chosen = () => { try { return !!localStorage.getItem("lexirace:lang") } catch (e) { return true } };
  const use = l => { on = l === "de"; try { localStorage.setItem("lexirace:lang", l) } catch (e) { } };
  const setLang = l => { use(l); location.reload() };
  /* İlk açılış: öğrenilecek dil */
  const chooser = done => {
    app.innerHTML = `<div class="in intro" id="lxfirst"><div class="hdr c">${brand()}</div><div class="card" style="text-align:center"><h2>Hangi dili öğrenmek istiyorsun?</h2><p>İstediğin zaman Ayarlar’dan değiştirebilirsin. İki dilin ilerlemesi ayrı tutulur.</p></div><button class="btn cta" data-first="en">İngilizce</button><button class="btn cta" data-first="de" style="margin-top:10px">Almanca</button></div>`;
    /* seçim sonrası yeniden yükle: kelime önbelleği ve veri düzeni seçilen dile göre baştan kurulsun */
    app.querySelectorAll("[data-first]").forEach(b => b.onclick = () => setLang(b.dataset.first));
  };
  const intro = list => on ? list.map((x, i) => i === 0 ? [x[0], x[1], x[2].replace("İngilizce", "Almanca")] : i === 3 ? [x[0], x[1], "Kelimeyi bul, Boşluğu doldur, Word Match ve gramer alıştırmalarıyla öğrendiklerini sına."] : x) : list;
  /* Ayarlar: dil seçimi en üstte; Almancada olmayan özelliklerin ayarları gizlenir */
  const tuneSettings = root => {
    const sub = root.querySelector(".sset .npsub"); if (!sub) return;
    (sub.closest(".subh") || sub).insertAdjacentHTML("afterend", `<h2 class="sh h2">Öğrenme dili</h2>${picker()}<p class="note" style="margin:-6px 0 14px">Her dilin serisi, kartları ve ilerlemesi ayrıdır.</p>`);
    if (!on) return;
    root.querySelectorAll(".sset h2").forEach(h => { if (/A–Z oyunu|Ses tanıma/.test(h.textContent)) { h.nextElementSibling && h.nextElementSibling.remove(); h.remove() } });
    const acc = root.querySelector("[data-a]"); if (acc) acc.closest(".seg").remove();
    const au = root.querySelector("#au"); if (au) (au.closest(".prow") || au.parentElement).remove();
  };
  const picker = () => `<div class="lxlang" style="display:flex;gap:8px;margin:0 0 14px">${[["en", "İngilizce"], ["de", "Almanca"]].map(([k, t]) => `<button class="ambrow" data-lang="${k}" style="flex:1;justify-content:center;margin:0;${(k === "de") === on ? "outline:2px solid var(--acc);font-weight:600" : "opacity:.75"}">${t}</button>`).join("")}</div>`;
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-lang]"); if (b && (b.dataset.lang === "de") !== on) setLang(b.dataset.lang) });

  window.LX = { get de() { return on }, flip, backup, chosen, chooser, intro, tuneSettings, clean, loadBank, get bank() { return bank }, swap, level, topics, topicRows, relation, bare, gapRe, single, fixed, setLang, picker };
})();
