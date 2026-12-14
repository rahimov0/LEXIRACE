/* Almanca modu: veri uyarlama, ayrı ilerleme ve oyun yardımcıları. İngilizce modda hiçbir şeyi değiştirmez. */
(() => {
  let on = false; try { on = localStorage.getItem("lexirace:lang") === "de" } catch (e) { }
  const cache = {};
  const get = f => cache[f] || (cache[f] = fetch("data/de/" + f + ".json").then(r => { if (!r.ok) throw new Error("data de " + f); return r.json() }).catch(e => { delete cache[f]; throw e }));
  const ART = /^(der|die|das|sich) /;
  const bare = s => String(s).split(/[,;(]/)[0].trim().replace(ART, "").trim();
  const forms = (pos, f) => f ? (pos === "n" ? (/^die |^der |^das /.test(f) ? "Pl. " + f : f) : pos === "v" ? "Perfekt: " + f : f) : "";

  /* İlerleme ayrı tutulur: Almanca modda bu alanlar "_de" kopyalarıyla yer değiştirir (işlem simetriktir). */
  const KEYS = ["wm", "wv", "deck", "mine", "notebook", "recent"], EMPTY = { wm: undefined, wv: undefined, deck: () => [], mine: () => [], notebook: () => ({}), recent: () => ({}) };
  const swap = d => {
    if (!on || !d) return d;
    for (const k of KEYS) {
      const a = d[k], b = d[k + "_de"];
      d[k] = b !== undefined ? b : (EMPTY[k] ? EMPTY[k]() : undefined);
      d[k + "_de"] = a !== undefined ? a : (EMPTY[k] ? EMPTY[k]() : undefined);
    }
    return d;
  };

  /* Türkçe anlamlar İngilizce kelimeler için yazıldı: İngilizceye özel notları gösterme */
  const EN = /AmE|BrE|İngiliz|Amerikan İng/, USE = /["“][A-Za-z][^"”]*["”](\s*[:=]|['’]?(n[ıi]n)?\s+(kelime|fiil|yerine|yazım|gibi|ile aynı|kalıb))/;
  const clean = t => {
    const a = String(t).replace(/\s*\([^()]*(?:AmE|BrE|İngiliz|Amerikan İng|["“][A-Za-z])[^()]*\)/g, "");
    const b = a.split(/(?<=;)\s+|(?<=\.)\s+(?=[^a-zçğıöşü])/).filter(x => !EN.test(x) && !USE.test(x)).join(" ").replace(/;$/, ".").trim().replace(/^\(\d\)\s*(?!.*\(\d\))/, "");
    return b === t ? t : b.length > 3 ? b : a.trim() || t;
  };

  /* data/w satırını Almancaya çevirir: [id,word,pos,tr,ex,ext,ipa,cat,fr,vf,syn,ant,fam,tags] */
  async function level(lv, enRows) {
    const [de, extra, syn, ant] = await Promise.all([get(lv), get("extra"), get("syn"), get("ant")]);
    const map = new Map(de.map(r => [r[0], r])), rel = list => { const m = new Map(); list.forEach(e => m.set(e[0], (m.get(e[0]) || []).concat(e[4].map(x => x[0])))); return m };
    const S = rel(syn), A = rel(ant), out = [];
    for (const r of enRows) {
      const d = map.get(r[0]); if (!d) continue;
      const x = r.slice(0, 14); x[1] = d[1]; x[3] = clean(r[3]); x[4] = d[3]; x[6] = forms(r[2], d[2]); x[10] = S.get(r[0]) || []; x[11] = A.get(r[0]) || []; x[12] = [];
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
  const gapRe = w => new RegExp("(?<![\\p{L}])" + bare(w).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\p{L}])", "u"); /* kelime cümlede aynen geçmeli */

  const single = w => !bare(w).includes(" ") && !/[,;]/.test(w);
  /* "Kelimeyi yaz": artikel ve ilk harf sabit kalır */
  const fixed = (w, i) => { const m = w.match(ART); return i <= (m ? m[0].length : 0) || !/\p{L}/u.test([...w][i]) };

  const setLang = l => { try { localStorage.setItem("lexirace:lang", l) } catch (e) { } location.reload() };
  const picker = () => `<div class="lxlang" style="display:flex;gap:8px;margin:0 0 14px">${[["en", "İngilizce"], ["de", "Almanca (deneme)"]].map(([k, t]) => `<button class="ambrow" data-lang="${k}" style="flex:1;justify-content:center;margin:0;${(k === "de") === on ? "outline:2px solid var(--acc);font-weight:600" : "opacity:.75"}">${t}</button>`).join("")}</div>`;
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-lang]"); if (b && (b.dataset.lang === "de") !== on) setLang(b.dataset.lang) });

  window.LX = { de: on, clean, loadBank, get bank() { return bank }, swap, level, topics, topicRows, relation, bare, gapRe, single, fixed, setLang, picker };
})();
