/* LexiRace 1.6 eklentileri
   Bildirim kutusu, yönetim paneli ve istatistik, seri dönüm noktaları ve paylaşım kartı,
   günlük görevler, "dünkü sen" haftalık kıyas, arkadaş serisi, hedef taahhüdü,
   widget tanıtımı, App Store puan isteği ve ek yerel bildirimler.
   index.html ve words.js'teki genel yardımcıları kullanır (db, save, sheet, fb, dref, ACC, NATIVE, I, esc, LX...). */
(() => {
  "use strict";
  const $1 = s => document.querySelector(s);
  const ls = {
    get(k, d) { try { const v = localStorage.getItem("lx_x_" + k); return v == null ? d : JSON.parse(v) } catch (e) { return d } },
    set(k, v) { try { localStorage.setItem("lx_x_" + k, JSON.stringify(v)) } catch (e) { } }
  };
  const isNative = () => { try { return !!NATIVE } catch (e) { return false } };
  const today = () => istDate();
  const W = () => { db.wv = db.wv || { known: {}, seen: 0, day: {} }; db.wv.day = db.wv.day || {}; return db.wv };
  const XS = () => (db.x = db.x || {});
  const toast = t => { try { window.toastMsg(t) } catch (e) { } };
  const tap = () => { try { hap("tap") } catch (e) { } };
  const nick = () => (ACC && ACC.nick) || "Ben";
  const pidOf = () => ACC && ACC.pid;
  const dOk = d => (W().day[d] || 0) >= 5 && !!(W().act && W().act[d]);
  const streakN = () => { try { return window._streakInfo().n } catch (e) { return 0 } };
  const relT = ms => { const s = Math.max(0, (Date.now() - ms) / 1000); if (s < 60) return "az önce"; if (s < 3600) return Math.floor(s / 60) + " dk önce"; if (s < 86400) return Math.floor(s / 3600) + " saat önce"; if (s < 7 * 86400) return Math.floor(s / 86400) + " gün önce"; return new Date(ms).toLocaleDateString("tr-TR", { day: "numeric", month: "long" }) };
  const SVG = {
    bell: '<svg class="xbi" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5v1.2"/><path d="M5.6 16.2c.9-1 1.4-2.3 1.4-3.7V10a5 5 0 0 1 10 0v2.5c0 1.4.5 2.7 1.4 3.7l.5.6c.4.5.1 1.2-.5 1.2H5.6c-.6 0-.9-.7-.5-1.2z" fill="currentColor" fill-opacity=".14"/><path d="M9.8 20.2a2.4 2.4 0 0 0 4.4 0"/></svg>',
    spark: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6z"/></svg>',
    flame: '<svg viewBox="0 0 200 240" width="22" height="26" aria-hidden="true"><path d="M104 6C112 52 170 82 178 142C185 200 148 234 100 234C52 234 15 200 24 144C30 100 60 80 72 38C84 54 90 74 92 94C100 66 101 36 104 6Z" fill="#e8a93a"/><path d="M98 74C104 112 146 134 150 174C154 208 128 230 98 230C68 230 44 208 50 174C55 148 76 134 83 106C89 116 92 126 94 136C98 116 98 96 98 74Z" fill="#e4684a"/><path d="M100 118C108 150 142 160 142 196C142 220 124 232 100 232C76 232 58 220 58 196C58 160 92 150 100 118Z" fill="#f6efe2"/></svg>',
    gift: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/></svg>',
    users: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>'
  };

  /* ================= Stil ================= */
  const css = `
  .xbell{position:relative}.xbell .xdot{position:absolute;top:3px;right:2px;min-width:17px;height:17px;padding:0 4px;box-sizing:border-box;border-radius:9px;background:linear-gradient(180deg,#f07a5a,#d9533a);color:#fff;font:700 10.5px/17px Inter,sans-serif;font-style:normal;text-align:center;box-shadow:0 0 0 2px rgba(20,17,15,.92);display:none}.xbell.on .xdot{display:block}.xbell.on .xbi{transform-origin:50% 8%;animation:xring 1.6s ease-in-out 1}.xbell .xbi{display:block}@keyframes xring{0%,60%,100%{transform:rotate(0)}10%{transform:rotate(14deg)}20%{transform:rotate(-12deg)}30%{transform:rotate(9deg)}40%{transform:rotate(-6deg)}50%{transform:rotate(3deg)}}
  .pbell{position:absolute;right:64px;top:14px;width:44px;height:44px;border-radius:50%;border:1px solid var(--line,#2c2621);background:var(--card,#1c1815);color:var(--ink,#f3ede5);display:flex;align-items:center;justify-content:center;cursor:pointer}
  .xin{display:flex;flex-direction:column;gap:10px;padding-bottom:6px}
  .xit{display:flex;gap:12px;padding:14px;border:1px solid var(--line,#2c2621);border-radius:16px;background:var(--card,#1c1815)}.xit.un b::after{content:"";display:inline-block;width:8px;height:8px;margin-left:8px;border-radius:50%;background:#e4684a;vertical-align:middle}
  .xit .xic{flex:0 0 38px;height:38px;border-radius:12px;background:rgba(212,154,78,.14);color:#d49a4e;display:flex;align-items:center;justify-content:center}
  .xit b{display:block;font-size:15px;line-height:1.3;color:var(--ink,#f3ede5)}.xit p{margin:4px 0 6px;font-size:14px;line-height:1.45;color:var(--mut,#a0958a);white-space:pre-line}.xit small{font-size:12px;color:var(--mut,#a0958a);opacity:.8}
  .xact{margin-top:8px;min-height:40px;padding:0 16px;border-radius:10px;border:0;background:var(--acc,#d49a4e);color:#1a140f;font:600 13px Inter,sans-serif;cursor:pointer}
  .xempty{text-align:center;padding:30px 8px 26px;color:var(--mut,#a0958a);display:flex;flex-direction:column;align-items:center;gap:6px}.xempty b{color:var(--ink,#f3ede5);font-size:16px}.xempty span{font-size:13.5px}.xei{width:56px;height:56px;border-radius:18px;background:rgba(212,154,78,.12);color:#d49a4e;display:flex;align-items:center;justify-content:center;margin-bottom:6px}.xei svg{width:28px;height:28px}.xit{position:relative;transition:opacity .2s,transform .2s}.xit.gone{opacity:0;transform:translateX(40px)}.xdel{position:absolute;top:8px;right:8px;width:30px;height:30px;border-radius:50%;border:0;background:transparent;color:var(--mut,#a0958a);font-size:14px;cursor:pointer}.xit .xtx{padding-right:22px}.xclr{display:block;margin:14px auto 0;min-height:40px;padding:0 18px;border-radius:12px;border:1px solid var(--line,#2c2621);background:rgba(255,255,255,.04);color:var(--mut,#c7bcb0);font:600 13.5px Inter,sans-serif;cursor:pointer}
  .xcard{margin-top:12px;padding:16px;border:1px solid var(--line,#2c2621);border-radius:var(--r,18px);background:var(--card,#1c1815)}
  .xcard h3{margin:0 0 10px;font:600 15px Inter,sans-serif;color:var(--ink,#f3ede5);display:flex;align-items:center;gap:8px}.xcard h3 i{color:#d49a4e;display:flex}
  .xq{display:flex;align-items:center;gap:12px;padding:9px 0;border-top:1px solid var(--line,#2c2621)}.xq:first-of-type{border-top:0}
  .xq .xqc{flex:0 0 24px;height:24px;border-radius:50%;border:2px solid rgba(243,237,229,.22);display:flex;align-items:center;justify-content:center;color:#1a140f;font-size:13px;font-weight:800}.xq.ok .xqc{background:#5ba680;border-color:#5ba680}
  .xq span{flex:1;font-size:14px;color:var(--ink,#f3ede5)}.xq em{font-style:normal;font-size:12.5px;color:var(--mut,#a0958a)}
  .xbar{height:8px;border-radius:6px;background:rgba(255,255,255,.07);overflow:hidden;margin:6px 0 2px}.xbar>div{height:100%;border-radius:6px;background:linear-gradient(90deg,#d49a4e,#e8a93a)}.xbar.old>div{background:rgba(255,255,255,.28)}
  .xwk{display:grid;grid-template-columns:auto 1fr auto;gap:4px 10px;align-items:center;font-size:13px;color:var(--mut,#a0958a)}.xwk b{color:var(--ink,#f3ede5);font-size:14px}
  .xgold{margin-top:10px;padding:10px 12px;border-radius:12px;background:linear-gradient(90deg,rgba(232,169,58,.22),rgba(232,169,58,.06));color:#f6d48f;font-size:13.5px;text-align:center}
  .xstkr{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px}.xstkr span{padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.04);font-size:12px;color:var(--mut,#a0958a);text-align:left}.xstkr b{display:block;margin-bottom:1px;font:600 16px Inter,sans-serif;color:var(--ink,#f3ede5)}
  .xms{margin:10px auto 4px;max-width:300px;padding:12px 14px;border-radius:16px;background:linear-gradient(180deg,rgba(232,169,58,.26),rgba(232,169,58,.08));border:1px solid rgba(232,169,58,.5);text-align:center;animation:xpop .6s cubic-bezier(.2,1.4,.4,1) both}
  .xms b{display:block;font:600 22px Cormorant,Georgia,serif;color:#f6d48f}.xms span{font-size:13.5px;color:#f3ede5;opacity:.9}
  @keyframes xpop{0%{transform:scale(.6);opacity:0}100%{transform:none;opacity:1}}
  .xcf{position:fixed;inset:0;pointer-events:none;z-index:99999;overflow:hidden}.xcf i{position:absolute;top:-12px;width:8px;height:14px;border-radius:2px;animation:xfall linear forwards}
  @keyframes xfall{to{transform:translate3d(var(--dx),110vh,0) rotate(var(--rot));opacity:.9}}
  .xfr{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid var(--line,#2c2621)}.xfr:first-of-type{border-top:0}
  .xfav{font-size:24px;width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.06);display:flex;align-items:center;justify-content:center;position:relative}.xfav.ok::after{content:"✓";position:absolute;right:-3px;bottom:-3px;width:18px;height:18px;border-radius:50%;background:#5ba680;color:#fff;font-size:11px;display:flex;align-items:center;justify-content:center}
  .xfr .xft{flex:1;min-width:0}.xfr .xft b{display:block;font-size:14.5px;color:var(--ink,#f3ede5);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.xfr .xsb{min-height:44px}#xprof:not(:empty),#xprof2:not(:empty){margin-bottom:12px}.wkd.gold i{filter:drop-shadow(0 0 6px rgba(246,212,143,.95))}.wkd.gold span{color:#f6d48f}.xwk>:nth-child(3n){text-align:right}.xjb i{display:flex;color:#d49a4e}.xfr .xft small{font-size:12.5px;color:var(--mut,#a0958a)}
  .xfn{font:600 26px Cormorant,Georgia,serif;color:#f6d48f;display:flex;align-items:center;gap:4px}
  .xbtns{display:flex;gap:8px;margin-top:10px}.xbtns button{flex:1}
  .xsb{padding:10px 12px;border-radius:12px;border:1px solid var(--line,#2c2621);background:rgba(255,255,255,.04);color:var(--ink,#f3ede5);font:600 13.5px Inter,sans-serif;cursor:pointer}
  .xsb.pri{background:var(--acc,#d49a4e);border-color:var(--acc,#d49a4e);color:#1a140f}
  .xin2{width:100%;box-sizing:border-box;padding:12px 14px;border-radius:12px;border:1px solid var(--line,#2c2621);background:rgba(255,255,255,.04);color:var(--ink,#f3ede5);font:500 15px Inter,sans-serif;outline:none}
  .xin2:focus{border-color:var(--acc,#d49a4e)}textarea.xin2{min-height:96px;resize:vertical;line-height:1.45}
  .xlab{display:block;margin:12px 2px 6px;font-size:12.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--mut,#a0958a)}
  .xseg{display:flex;gap:4px;padding:4px;border-radius:13px;background:rgba(255,255,255,.05)}.xseg button{flex:1;min-height:40px;padding:9px 0;border-radius:10px;border:0;background:transparent;color:var(--mut,#a0958a);font:600 13px Inter,sans-serif;cursor:pointer}.xseg button.on{background:var(--acc,#d49a4e);color:#1a140f}
  .xadm{position:fixed;inset:0;z-index:9990;background:var(--bg,#14110f);overflow:auto;-webkit-overflow-scrolling:touch}
  .xadm .xah{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top) + 12px) 16px 12px;background:rgba(20,17,15,.94);backdrop-filter:blur(10px);border-bottom:1px solid var(--line,#2c2621)}
  .xadm .xah b{flex:1;font:600 19px Cormorant,Georgia,serif;color:var(--ink,#f3ede5)}
  .xadm .xab{padding:16px 16px calc(env(safe-area-inset-bottom) + 30px);max-width:620px;margin:0 auto}
  .xkpi{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.xkpi div{padding:12px;border-radius:14px;background:var(--card,#1c1815);border:1px solid var(--line,#2c2621);text-align:center}.xkpi b{display:block;font:600 24px Cormorant,Georgia,serif;color:var(--ink,#f3ede5)}.xkpi small{font-size:11.5px;color:var(--mut,#a0958a)}
  .xch{display:flex;align-items:flex-end;gap:4px;height:120px;padding-top:8px}.xch>div{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end}.xch span{width:100%;border-radius:5px 5px 2px 2px;background:linear-gradient(180deg,#e8a93a,#b8792e);min-height:2px}.xch span.de{background:linear-gradient(180deg,#7aa6d8,#4a7bb0)}.xch small{font-size:10px;color:var(--mut,#a0958a)}
  .xtb{width:100%;border-collapse:collapse;font-size:13px}.xtb th,.xtb td{padding:8px 6px;text-align:right;border-bottom:1px solid var(--line,#2c2621);color:var(--ink,#f3ede5)}.xtb th{color:var(--mut,#a0958a);font-weight:600;font-size:11.5px;text-transform:uppercase;letter-spacing:.04em}.xtb td:first-child,.xtb th:first-child{text-align:left}
  .xprev{margin-top:12px;padding:12px 14px;border-radius:18px;background:rgba(245,240,232,.92);color:#1d1a17;display:flex;gap:10px;align-items:flex-start}.xprev img{width:38px;height:38px;border-radius:9px}.xprev b{display:block;font-size:14px}.xprev p{margin:2px 0 0;font-size:13.5px;line-height:1.35}
  .xnote{font-size:12.5px;line-height:1.5;color:var(--mut,#a0958a);margin:10px 2px 0}
  .xcm{position:fixed;inset:0;z-index:9980;background:radial-gradient(120% 80% at 50% 0%,#3a2716 0%,#14110f 58%);display:flex;flex-direction:column;align-items:center;justify-content:flex-start;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:calc(env(safe-area-inset-top) + 24px) 22px calc(env(safe-area-inset-bottom) + 24px);text-align:center;animation:xfade .4s ease both}.xcm>:first-child{margin-top:auto}.xcm>:last-child{margin-bottom:auto}
  .xcm h1{font:600 36px/1.1 Cormorant,Georgia,serif;color:var(--ink,#f3ede5);margin:8px 0 10px}.xcm p{font-size:15.5px;line-height:1.5;color:var(--mut,#c7bcb0);max-width:330px;margin:0 auto}
  .xcm .xgoal{margin:18px auto 6px;display:flex;gap:10px;justify-content:center}.xcm .xgoal div{padding:10px 14px 4px;background:none;border:0;border-top:1px solid rgba(246,212,143,.25);min-width:120px}.xcm .xgoal b{display:block;font:600 44px/1 Cormorant,Georgia,serif;color:#f6d48f;font-variant-numeric:lining-nums}.xcm .xgoal small{font-size:12.5px;color:var(--mut,#c7bcb0)}
  .xcm .xtimes{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:10px 0 18px}.xcm .xtimes button{min-height:44px;padding:10px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:var(--ink,#f3ede5);font:600 14px Inter,sans-serif;cursor:pointer}.xcm .xtimes button.on{background:#d49a4e;border-color:#d49a4e;color:#1a140f}
  .xcm .btn{width:100%;max-width:340px}.xcm .xlater{min-height:44px;padding:0 24px;margin-top:8px;background:none;border:0;color:var(--mut,#a0958a);font:500 14px Inter,sans-serif;cursor:pointer}
  @keyframes xfade{from{opacity:0}to{opacity:1}}
  .xwg{margin:6px auto 14px;width:220px;padding:18px 16px;border-radius:26px;background:#3d2b26;color:#ffeee0;text-align:center;box-shadow:0 18px 40px rgba(0,0,0,.45)}.xwg small{font-size:11px;letter-spacing:.08em;color:#e0a33d;text-transform:uppercase;font-weight:700}.xwg b{display:block;font:700 22px Inter,-apple-system,sans-serif;margin:6px 0 0;text-transform:uppercase}.xwg.de b{text-transform:none}.xwg i{font-style:normal;font-size:12.5px;opacity:.75}.xwg p{margin:6px 0 0;font-size:14px;opacity:.95}
  .xjb{box-sizing:border-box;width:calc(100% - 32px);min-height:44px;display:flex;align-items:center;gap:10px;margin:10px 16px 0;padding:10px 14px;border-radius:14px;border:1px solid rgba(212,154,78,.45);background:rgba(212,154,78,.1);color:var(--ink,#f3ede5);font:600 14px Inter,sans-serif;cursor:pointer;position:relative;z-index:3}.xjb span{flex:1;text-align:left}.xjb em{font-style:normal;color:#d49a4e}
  .xjg{margin:14px 0 0;padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.05);font-size:14px;color:var(--ink,#f3ede5)}.xjg.ok{background:rgba(91,166,128,.14);color:#b9e3cb}
  .xver{display:block;text-align:center;margin:22px 0 6px;font-size:12px;color:var(--mut,#a0958a);opacity:.7;user-select:none;-webkit-user-select:none}
/* 1.6: ortak düzeltmeler */
button,input,textarea,select{font-family:inherit}h1,h2,h3,.wdh,.ww,.jct,.jh1,.xkpi b{font-variant-numeric:lining-nums!important}
.rvw .stage{height:clamp(190px,calc(100dvh - 446px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px) - var(--ad-top,0px)),340px)!important}
html{background:#1b1815}body{background:none!important}
body::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(120% 70% at 50% 0%,#2a2520 0,#1b1815 62%)}
html:has(.home,.tab) body::before{background:radial-gradient(130% 60% at 50% -4%,rgba(212,154,78,.17),transparent 62%),#14110f}
html:has(.home,.tab){background:#14110f}
html:has(.intro) body::before{background:radial-gradient(130% 60% at 50% 0%,rgba(212,154,78,.24),rgba(212,154,78,0) 66%),#1b1815}
html:has(.ptw) body::before{background:radial-gradient(130% 60% at 50% 0%,rgba(143,179,163,.18),rgba(143,179,163,0) 66%),#1b1815}
.intro,.ptw,.jv{background:none!important}
.subh{position:relative;text-align:center;padding:0 50px;margin-bottom:2px}.subh .nph{font-size:clamp(28px,8.3vw,34px)}.subh .npsub{margin-bottom:16px}
.bk2{position:absolute;left:0;top:2px;width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--ink);display:grid;place-items:center;cursor:pointer;padding:0}.bk2 svg{margin-left:-2px}
.phero h2.phh{font:600 30px/1.05 Cormorant,Georgia,serif;text-transform:none;letter-spacing:0;color:var(--ink);margin:4px 0 4px;padding:0}.phero h2.phh::before,.phero h2.phh::after{display:none}
.sheet .lbl{margin:16px 2px 8px;font:600 13px Inter,sans-serif;color:var(--mut)}.sheet .shh+.lbl{margin-top:4px}
.field input{width:100%;padding:11px 12px;border-radius:12px;border:1px solid var(--line);background:rgba(255,255,255,.04);color:var(--ink);font-size:16px}
@media (max-width:430px){#stage .top{gap:5px}#stage .top .pill{padding:5px 8px;font-size:11.5px}#stage .top .pill.pmode{font-size:0;gap:0}}
.wdh.lft{text-align:left}
.at .lkb{right:8px!important;top:8px!important;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:rgba(20,17,15,.72);opacity:1!important;z-index:2}.at .lkb svg{width:14px;height:14px}
.pwban{margin:14px 0 18px!important}
.rdel{min-height:40px;padding:0 14px}
.jsl.long{gap:5px}.jsl.long .js{width:auto;flex:1 1 0;min-width:0;max-width:40px;height:44px;font-size:20px;border-radius:10px}.jsl.long{flex-wrap:nowrap}
.jsl .js.sp{border:0;background:none;flex:0 0 8px;width:8px}
.pwl button{min-height:38px}
@media (max-height:900px){.pwv .pwcrown:not(.pwxl){width:74px;height:74px}.pwv .pwhalo{width:116px;height:116px}.pwv .pwhero h1{font-size:34px}.pwv .pws{margin-bottom:9px;font-size:14px}.pwv .pwsc .pwchips{flex-wrap:nowrap;gap:6px;margin-bottom:10px}.pwv .pwsc .pwchips span{padding:6px 9px;font-size:11.5px;gap:4px;white-space:nowrap}.pwv .pwk{font-size:21px;margin-bottom:8px}.pwv .pws1{padding-bottom:10px}.pwv .pwc{width:36px;height:36px}.pwv .pws1:not(.last)::before{left:17px;top:36px}.pwv .pws1 b{font-size:15.5px}.pwv .pws1 small{font-size:12.5px;line-height:1.3}.pwv .pwr{padding:8px 14px;margin-bottom:10px;font-size:14px}.pwv .btn.cta{padding:14px}.pwv .pbn2{gap:8px}.pwv .pbn2 li{padding:11px 14px 11px 50px;border-radius:16px}}
@media (max-height:700px){.pwv .pwsc{padding-top:calc(max(env(safe-area-inset-top),8px) + var(--ad-top,0px) + 2px)}.pwv .pwcrown:not(.pwxl){width:50px;height:50px}.pwv .pwhero h1{font-size:29px;margin:0 0 2px}.pwv .pwsc .pwchips{display:none}.pwv .pws1.d{display:none}.pwv .pws1{padding-bottom:7px}.pwv .pwk{font-size:19px;margin-bottom:6px}.pwv .pwb{padding-top:8px}.pwv .pbn2 small{font-size:12px}}
  `;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  /* ================= Firebase yardımcıları ================= */
  const F = async () => { const f = await fb(); return f };
  const uid = async () => { try { const f = await F(); return f.A.currentUser && f.A.currentUser.uid } catch (e) { return null } };
  const inc = async (col, id, key) => { const f = await F(), fs = f.fs; await fs.setDoc(fs.doc(f.D, col, id), { [key]: fs.increment(1) }, { merge: true }) };

  /* ================= İstatistik (anonim, toplu sayaç) ================= */
  async function statsTick() {
    if (!ACC) return;
    const d = today(), s = ls.get("st", {});
    if (s.last === d) return;
    s.last = d;
    if (!s.inst) { const w = W(); const old = (w.actFrom && w.actFrom < d) || (db.games || []).length > 0 || (db.deck || []).length > 0 || Object.keys(w.known || {}).length > 0; s.inst = d; s.nu = !old }
    ls.set("st", s);
    const ops = [["stats", d, LX.de ? "a_de" : "a_en"]];
    if (s.nu && !s.cn) { ops.push(["stats", d, "n"], ["cohorts", s.inst, "n"]); s.cn = 1 }
    if (s.nu) { const k = Math.round((Date.parse(d + "T12:00:00Z") - Date.parse(s.inst + "T12:00:00Z")) / 864e5); s.dk = s.dk || {}; [1, 3, 7, 14, 30].forEach(x => { if (k === x && !s.dk[x]) { ops.push(["cohorts", s.inst, "d" + x]); s.dk[x] = 1 } }) }
    ls.set("st", s);
    for (const [c, id, k] of ops) { try { await inc(c, id, k) } catch (e) { } }
  }

  /* ================= Bildirim kutusu ================= */
  const WELCOME = { id: "w-hosgeldin", title: "LexiRace'e hoş geldin 👋", body: "Duyurular, yenilikler ve sana özel mesajlar burada görünecek. Her gün 5 kelime ve 1 Yolculuk bölümüyle serini büyüt.", at: 0, local: 1, act: "journey" };
  const INB = { at: 0 };
  const localMsgs = () => { const l = ls.get("inbl", []); const w = Object.assign({}, WELCOME, { at: ls.get("inst_at", 0) || (ls.set("inst_at", Date.now()), Date.now()) }); return (Date.now() - w.at < 7 * 864e5 ? [w] : []).concat(l) };
  const addLocal = (title, body, act, extra) => { const l = ls.get("inbl", []), id = "l-" + Date.now(); l.unshift(Object.assign({ id, title, body, at: Date.now(), local: 1, act: act || "" }, extra || {})); ls.set("inbl", l.slice(0, 30)); const r = ls.get("inbr", {}); r[id] = 1; ls.set("inbr", r); badge() };
  const allMsgs = () => { const now = Date.now(), hid = ls.get("inbh", {}), seen = new Set(), out = []; ls.get("inb", []).concat(ls.get("inbf", []).filter(m => m.at <= now), localMsgs()).forEach(m => { if (!seen.has(m.id) && !hid[m.id] && now - m.at < 30 * 864e5) { seen.add(m.id); out.push(m) } }); return out.sort((a, b) => b.at - a.at) };
  const hideMsgs = ids => { const h = ls.get("inbh", {}); ids.forEach(i => h[i] = Date.now()); Object.keys(h).forEach(k => { if (Date.now() - h[k] > 60 * 864e5) delete h[k] }); ls.set("inbh", h); badge() };
  const unread = () => { const r = ls.get("inbr", {}); return allMsgs().filter(m => !r[m.id]).length };
  function badge() { const n = unread(); document.querySelectorAll(".xbell").forEach(b => { const d = b.querySelector(".xdot"); if (d) d.textContent = n > 9 ? "9+" : String(n); b.classList.toggle("on", n > 0); b.setAttribute("aria-label", n > 0 ? `Bildirimler, ${n} okunmamış` : "Bildirimler") }) }
  async function inboxFetch(force) {
    if (!force && Date.now() - INB.at < 60e3) return; INB.at = Date.now();
    try {
      const f = await F(), fs = f.fs;
      const snap = await fs.getDocs(fs.query(fs.collection(f.D, "broadcasts"), fs.orderBy("at", "desc"), fs.limit(40)));
      const now = Date.now(), lang = LX.de ? "de" : "en", out = [], fut = [];
      snap.forEach(d => { const v = d.data() || {}; const at = v.at && v.at.toMillis ? v.at.toMillis() : +v.at || 0; if (v.lang && v.lang !== "all" && v.lang !== lang) return; const m = { id: d.id, title: String(v.title || "").slice(0, 80), body: String(v.body || "").slice(0, 400), at, act: String(v.act || ""), url: String(v.url || "") }; (at <= now ? out : fut).push(m) });
      const prevF = JSON.stringify(ls.get("inbf", []).map(x => x.id + x.at));
      ls.set("inb", out); ls.set("inbf", fut);
      if (prevF !== JSON.stringify(fut.map(x => x.id + x.at))) { try { window.stkSched && window.stkSched(false) } catch (e) { } }
      badge();
    } catch (e) { }
  }
  const ACTS = { journey: "Yolculuğa git", words: "Kelimelere git", review: "Kartları tekrar et", premium: "Premium'u incele", practice: "Pratiğe git", share: "Serini paylaş", url: "Aç" };
  function runAct(m) {
    try {
      if (m.act === "journey") journeyHome(); else if (m.act === "words") wordsHome({ nav: 1, lv: null }); else if (m.act === "review") review(true);
      else if (m.act === "premium") premiumView(); else if (m.act === "practice") menu(); else if (m.act === "share") shareStreak(m.n || streakN());
      else if (m.act === "url" && /^https:\/\//.test(m.url)) window.open(m.url, "_blank");
    } catch (e) { }
  }
  function inboxOpen(again) {
    if (!again) tap(); const msgs = allMsgs(), r = ls.get("inbr", {});
    const html = msgs.length ? `<div class="xin">${msgs.map((m, i) => `<div class="xit${r[m.id] ? "" : " un"}" data-k="${i}"><div class="xic">${m.local ? SVG.spark : SVG.bell}</div><div class="xtx"><b>${esc(m.title)}</b>${m.body ? `<p>${esc(m.body)}</p>` : ""}<small>${relT(m.at)}</small>${m.act && ACTS[m.act] ? `<br><button class="xact" data-i="${i}">${ACTS[m.act]}</button>` : ""}</div><button class="xdel" data-d="${i}" aria-label="Bildirimi sil">✕</button></div>`).join("")}</div><button class="xclr" id="xclr">Tümünü temizle</button><p class="xnote" style="text-align:center;margin-top:4px">Bildirimler 30 gün sonra kendiliğinden silinir.</p>` : `<div class="xempty"><div class="xei">${SVG.bell}</div><b>Bildirim yok</b><span>Yeni duyurular ve mesajlar burada görünecek.</span></div>`;
    const old = $1("#ov"); if (again && old) old.remove();
    sheet("Bildirimler", html, close => {
      msgs.forEach(m => r[m.id] = 1); ls.set("inbr", r); setTimeout(badge, 50);
      document.querySelectorAll(".xact[data-i]").forEach(b => b.onclick = () => { const m = msgs[+b.dataset.i]; close(); runAct(m) });
      document.querySelectorAll(".xdel[data-d]").forEach(b => b.onclick = () => { const i = +b.dataset.d, it = b.closest(".xit"); hideMsgs([msgs[i].id]); tap(); it.classList.add("gone"); setTimeout(() => { it.remove(); if (!document.querySelector(".xin .xit")) inboxOpen(true) }, 220) });
      const cl = $1("#xclr"); if (cl) cl.onclick = () => { hideMsgs(msgs.map(m => m.id)); tap(); inboxOpen(true) };
    });
    if (!again) { const before = JSON.stringify(msgs.map(m => m.id)); inboxFetch(true).then(() => { const o = $1("#ov"); if (o && o.querySelector(".xin, .xempty") && JSON.stringify(allMsgs().map(m => m.id)) !== before) inboxOpen(true) }) }
  }
  window.XInbox = inboxOpen;

  /* ================= Yönetim (admin) ================= */
  const ADM = { ok: ls.get("adm", false) };
  async function adminCheck() {
    try { const u = await uid(); if (!u) return false; const f = await F(), s = await f.fs.getDoc(f.fs.doc(f.D, "admins", u)); ADM.ok = s.exists(); ls.set("adm", ADM.ok); return ADM.ok } catch (e) { return ADM.ok }
  }
  async function adminLogin() {
    const code = prompt("Yönetici kodu");
    if (!code) return;
    try { const u = await uid(); if (!u) throw 0; const f = await F(), fs = f.fs; await fs.setDoc(fs.doc(f.D, "admins", u), { code: code.trim(), at: fs.serverTimestamp() }); ADM.ok = true; ls.set("adm", true); toast("Yönetici girişi tamam"); adminOpen() }
    catch (e) { toast("Kod doğrulanamadı") }
  }
  function adminOpen() {
    tap(); const o = document.createElement("div"); o.className = "xadm"; o.id = "xadm";
    o.innerHTML = `<div class="xah"><button class="xsb" id="xax" aria-label="Kapat" style="width:44px;height:44px;padding:0">✕</button><b>Yönetim paneli</b></div><div class="xab"><div class="xseg" id="xat"><button data-t="send" class="on">Gönder</button><button data-t="list">Gönderilenler</button><button data-t="stats">İstatistik</button></div><div id="xac"></div></div>`;
    document.body.appendChild(o);
    const close = () => o.remove(); $1("#xax").onclick = close;
    const tabs = { send: renderSend, list: renderList, stats: renderStats };
    o.querySelectorAll("#xat button").forEach(b => b.onclick = () => { o.querySelectorAll("#xat button").forEach(x => x.classList.toggle("on", x === b)); tabs[b.dataset.t]() });
    renderSend();
  }
  const pad2 = n => String(n).padStart(2, "0");
  const localDT = t => { const d = new Date(t); return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()) + "T" + pad2(d.getHours()) + ":" + pad2(d.getMinutes()) };
  function renderSend() {
    const c = $1("#xac"); const st0 = { lang: "all", act: "", when: "now" };
    c.innerHTML = `<label class="xlab">Başlık</label><input class="xin2" id="xt" maxlength="80" placeholder="Örn. Yeni kelime paketi geldi 🎉">
    <label class="xlab">Mesaj</label><textarea class="xin2" id="xb" maxlength="400" placeholder="Kullanıcıların göreceği metin"></textarea>
    <label class="xlab">Kime</label><div class="xseg" id="xl"><button data-v="all" class="on">Herkes</button><button data-v="en">İngilizce</button><button data-v="de">Almanca</button></div>
    <label class="xlab">Dokununca</label><div class="xseg" id="xa" style="flex-wrap:wrap"><button data-v="" class="on">Hiçbir şey</button><button data-v="journey">Yolculuk</button><button data-v="words">Kelimeler</button><button data-v="review">Kartlar</button><button data-v="premium">Premium</button></div>
    <label class="xlab">Ne zaman</label><div class="xseg" id="xw"><button data-v="now" class="on">Şimdi</button><button data-v="later">Zamanla</button></div>
    <input class="xin2" id="xd" type="datetime-local" style="margin-top:8px;display:none" value="${localDT(Date.now() + 864e5)}">
    <label class="xlab">Önizleme · Bildirimler kutusunda</label><div class="xit"><div class="xic">${SVG.bell}</div><div class="xtx"><b id="xpt">Başlık</b><p id="xpb">Mesaj</p><small>az önce</small></div></div>
    <button class="btn cta" id="xs" style="margin-top:16px;width:100%">Gönder</button>
    <p class="xnote">Mesaj, kullanıcılar uygulamayı açtığında Bildirimler kutusuna düşer ve zil simgesinde sayı görünür. Silersen bir sonraki açılışta kutulardan da kalkar. İleri tarihli mesajlar, o saate kadar uygulamayı en az bir kez açmış telefonlarda o saatte bildirim olarak da çıkar.</p>`;
    const seg = (id, key) => c.querySelectorAll(`#${id} button`).forEach(b => b.onclick = () => { c.querySelectorAll(`#${id} button`).forEach(x => x.classList.toggle("on", x === b)); st0[key] = b.dataset.v; if (key === "when") $1("#xd").style.display = st0.when === "later" ? "block" : "none" });
    seg("xl", "lang"); seg("xa", "act"); seg("xw", "when");
    const pv = () => { $1("#xpt").textContent = $1("#xt").value || "Başlık"; $1("#xpb").textContent = $1("#xb").value || "Mesaj" }; $1("#xt").oninput = pv; $1("#xb").oninput = pv;
    $1("#xs").onclick = async () => {
      const title = $1("#xt").value.trim(), body = $1("#xb").value.trim();
      if (title.length < 2) return toast("Başlık yaz");
      let at = Date.now(); if (st0.when === "later") { at = new Date($1("#xd").value).getTime(); if (!(at > Date.now() + 60e3)) return toast("İleri bir saat seç") }
      const who = { all: "herkese", en: "İngilizce kullananlara", de: "Almanca kullananlara" }[st0.lang];
      if (!confirm(`Bu mesaj ${who} ${st0.when === "later" ? new Date(at).toLocaleString("tr-TR") + " tarihinde" : "şimdi"} gönderilsin mi?\n\n${title}`)) return;
      const b = $1("#xs"); b.disabled = true; b.textContent = "Gönderiliyor…";
      try { const f = await F(), fs = f.fs, u = await uid(); await fs.addDoc(fs.collection(f.D, "broadcasts"), { title, body, lang: st0.lang, act: st0.act, url: "", at: fs.Timestamp.fromMillis(at), by: u, created: fs.serverTimestamp() }); toast("Gönderildi ✓"); INB.at = 0; inboxFetch(true); renderSend() }
      catch (e) { b.disabled = false; b.textContent = "Gönder"; toast("Gönderilemedi: yetki ya da bağlantı sorunu") }
    };
  }
  async function renderList() {
    const c = $1("#xac"); c.innerHTML = `<p class="xnote">Yükleniyor…</p>`;
    try {
      const f = await F(), fs = f.fs, snap = await fs.getDocs(fs.query(fs.collection(f.D, "broadcasts"), fs.orderBy("at", "desc"), fs.limit(50)));
      const rows = []; snap.forEach(d => rows.push(Object.assign({ id: d.id }, d.data())));
      if (!rows.length) { c.innerHTML = `<div class="xempty">Henüz gönderilen mesaj yok</div>`; return }
      const L = { all: "Herkes", en: "İngilizce", de: "Almanca" };
      c.innerHTML = `<div class="xin" style="max-height:none;margin-top:14px">${rows.map(r => { const at = r.at && r.at.toMillis ? r.at.toMillis() : 0, fut = at > Date.now(); return `<div class="xit"><div class="xic">${SVG.bell}</div><div class="xtx" style="flex:1"><b>${esc(r.title || "")}</b><p>${esc(r.body || "")}</p><small>${L[r.lang] || "Herkes"} · ${fut ? "Zamanlandı: " : ""}${new Date(at).toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</small><br><button class="xsb" data-del="${r.id}" style="margin-top:8px;color:#e4684a">Sil</button></div></div>` }).join("")}</div>`;
      c.querySelectorAll("[data-del]").forEach(b => b.onclick = async () => { if (!confirm("Bu mesaj silinsin mi? Kullanıcıların kutusundan da kalkar.")) return; try { const id = b.dataset.del; await fs.deleteDoc(fs.doc(f.D, "broadcasts", id)); ls.set("inb", ls.get("inb", []).filter(m => m.id !== id)); ls.set("inbf", ls.get("inbf", []).filter(m => m.id !== id)); badge(); toast("Silindi"); renderList(); INB.at = 0; inboxFetch(true) } catch (e) { toast("Silinemedi") } });
    } catch (e) { c.innerHTML = `<div class="xempty">Liste alınamadı. Yetki kurallarının yüklendiğinden emin ol.</div>` }
  }
  async function renderStats() {
    const c = $1("#xac"); c.innerHTML = `<p class="xnote">Yükleniyor…</p>`;
    try {
      const f = await F(), fs = f.fs, d = today(), from = dayAdd(d, -13), cfrom = dayAdd(d, -35);
      const [s1, s2] = await Promise.all([fs.getDocs(fs.query(fs.collection(f.D, "stats"), fs.where(fs.documentId(), ">=", from))), fs.getDocs(fs.query(fs.collection(f.D, "cohorts"), fs.where(fs.documentId(), ">=", cfrom)))]);
      const S = {}, C = []; s1.forEach(x => S[x.id] = x.data()); s2.forEach(x => C.push(Object.assign({ id: x.id }, x.data())));
      const days = Array.from({ length: 14 }, (_, i) => dayAdd(from, i));
      const dau = days.map(x => ((S[x] || {}).a_en || 0) + ((S[x] || {}).a_de || 0)), mx = Math.max(1, ...dau);
      const t = S[d] || {}, wk = days.slice(-7).reduce((a, x) => a + ((S[x] || {}).n || 0), 0);
      const pct = (a, b) => b ? Math.round(a / b * 100) + "%" : "–", age = id => Math.round((Date.parse(d + "T12:00:00Z") - Date.parse(id + "T12:00:00Z")) / 864e5);
      C.sort((a, b) => b.id < a.id ? -1 : 1);
      c.innerHTML = `<div class="xkpi" style="margin-top:14px"><div><b>${(t.a_en || 0) + (t.a_de || 0)}</b><small>Bugün aktif</small></div><div><b>${t.n || 0}</b><small>Bugün yeni</small></div><div><b>${wk}</b><small>7 günde yeni</small></div></div>
      <div class="xcard"><h3>Günlük aktif kullanıcı · son 14 gün</h3><div class="xch">${days.map((x, i) => { const e = (S[x] || {}).a_en || 0, g = (S[x] || {}).a_de || 0; return `<div title="${x}: ${e + g}"><small>${e + g || ""}</small><span style="height:${Math.round(e / mx * 84)}px"></span>${g ? `<span class="de" style="height:${Math.round(g / mx * 84)}px"></span>` : ""}<small>${x.slice(8)}</small></div>` }).join("")}</div><p class="xnote">Turuncu: İngilizce · Mavi: Almanca</p></div>
      <div class="xcard"><h3>Geri dönüş oranı (kurulum gününe göre)</h3>${C.length ? `<table class="xtb"><tr><th>Kurulum</th><th>Kişi</th><th>1. gün</th><th>7. gün</th><th>30. gün</th></tr>${C.slice(0, 20).map(r => `<tr><td>${new Date(r.id + "T12:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "short" })}</td><td>${r.n || 0}</td><td>${age(r.id) >= 1 ? pct(r.d1 || 0, r.n) : "–"}</td><td>${age(r.id) >= 7 ? pct(r.d7 || 0, r.n) : "–"}</td><td>${age(r.id) >= 30 ? pct(r.d30 || 0, r.n) : "–"}</td></tr>`).join("")}</table>` : `<p class="xnote">1.6 ile gelen yeni kullanıcılar burada görünmeye başlayacak.</p>`}<p class="xnote">Sayımlar anonimdir; kimlik ya da kişisel bilgi tutulmaz. Her telefon günde bir kez sayılır.</p></div>`;
    } catch (e) { c.innerHTML = `<div class="xempty">İstatistik alınamadı. Yetki kurallarının yüklendiğinden emin ol.</div>` }
  }

  /* ================= Seri: dönüm noktaları, en uzun seri, paylaşım kartı ================= */
  const MS = [3, 7, 14, 30, 50, 100, 150, 200, 250, 365, 500, 1000];
  const msText = n => n >= 365 ? "Bir yıl boyunca her gün! Efsanesin." : n >= 100 ? "Üç haneli seri! Bu artık bir yaşam biçimi." : n >= 30 ? "Bir ay boyunca her gün. Kelimeler artık kalıcı." : n >= 14 ? "İki hafta! Alışkanlık oturuyor." : n >= 7 ? "En zor kısmı geride bıraktın. Alışkanlık oturmaya başladı." : "Harika bir başlangıç! Alışkanlıklar böyle kurulur.";
  const nextMs = n => MS.find(x => x > n);
  function best() { const w = W(), n = streakN(); w.best = Math.max(w.best || 0, n); return w.best }
  function confetti() {
    const c = document.createElement("div"); c.className = "xcf"; const cols = ["#e8a93a", "#e4684a", "#f6efe2", "#5ba680", "#7aa6d8"];
    c.innerHTML = Array.from({ length: 70 }, () => { const l = Math.random() * 100, d = 1.6 + Math.random() * 1.6, dl = Math.random() * .5, dx = (Math.random() * 160 - 80) + "px", rot = (Math.random() * 720 - 360) + "deg"; return `<i style="left:${l}%;background:${cols[Math.floor(Math.random() * cols.length)]};animation-duration:${d}s;animation-delay:${dl}s;--dx:${dx};--rot:${rot}"></i>` }).join("");
    document.body.appendChild(c); setTimeout(() => c.remove(), 4000);
  }
  const SH = { n: -1, p: null };
  function prepShare(n) { if (SH.n === n && SH.p) return SH.p; SH.n = n; SH.p = renderShare(n).catch(() => null); return SH.p }
  async function shareStreak(n) {
    tap(); const txt = `LexiRace'te ${n} günlük serim var! 🔥 https://apps.apple.com/app/id6832457367`;
    try {
      const file = SH.n === n && SH.p ? await SH.p : null;
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: txt }); return }
      if (!file) prepShare(n);
      if (navigator.share) { await navigator.share({ text: txt }); return }
      await navigator.clipboard.writeText(txt); toast("Kopyalandı");
    } catch (e) { if (e && e.name === "AbortError") return; try { if (navigator.share) await navigator.share({ text: txt }); else { await navigator.clipboard.writeText(txt); toast("Kopyalandı") } } catch (e2) { } }
  }
  async function renderShare(n) {
    {
      try { await Promise.all([document.fonts.load("600 300px Cormorant"), document.fonts.load("600 40px Inter")]) } catch (e) { }
      const cv = document.createElement("canvas"); cv.width = 1080; cv.height = 1920; const g = cv.getContext("2d");
      const bg = g.createRadialGradient(540, 620, 60, 540, 760, 1300); bg.addColorStop(0, "#4a2f16"); bg.addColorStop(.45, "#1d1712"); bg.addColorStop(1, "#0c0a09"); g.fillStyle = bg; g.fillRect(0, 0, 1080, 1920);
      const gl = g.createRadialGradient(540, 700, 10, 540, 700, 420); gl.addColorStop(0, "rgba(232,169,58,.45)"); gl.addColorStop(1, "rgba(232,169,58,0)"); g.fillStyle = gl; g.fillRect(0, 200, 1080, 1000);
      g.save(); g.translate(540 - 230, 360); g.scale(2.3, 2.3);
      const P = (d, c) => { g.fillStyle = c; g.fill(new Path2D(d)) };
      P("M104 6C112 52 170 82 178 142C185 200 148 234 100 234C52 234 15 200 24 144C30 100 60 80 72 38C84 54 90 74 92 94C100 66 101 36 104 6Z", "#e8a93a");
      P("M98 74C104 112 146 134 150 174C154 208 128 230 98 230C68 230 44 208 50 174C55 148 76 134 83 106C89 116 92 126 94 136C98 116 98 96 98 74Z", "#e4684a");
      P("M100 118C108 150 142 160 142 196C142 220 124 232 100 232C76 232 58 220 58 196C58 160 92 150 100 118Z", "#f6efe2"); g.restore();
      g.textAlign = "center"; g.fillStyle = "#f6efe2"; g.font = "600 330px Cormorant, Georgia, serif"; g.fillText(String(n), 540, 1240);
      g.fillStyle = "#e8b66a"; g.font = "600 84px Cormorant, Georgia, serif"; g.fillText("günlük seri", 540, 1350);
      g.fillStyle = "rgba(246,239,226,.75)"; g.font = "500 40px Inter, sans-serif"; g.fillText(LX.de ? "Her gün Almanca kelimeler" : "Her gün İngilizce kelimeler", 540, 1440);
      g.strokeStyle = "rgba(232,182,106,.5)"; g.lineWidth = 2; g.beginPath(); g.moveTo(470, 1530); g.lineTo(610, 1530); g.stroke();
      g.fillStyle = "#f6efe2"; g.font = "600 70px Cormorant, Georgia, serif"; g.fillText("LexiRace", 540, 1640);
      g.fillStyle = "rgba(246,239,226,.6)"; g.font = "500 34px Inter, sans-serif"; g.fillText("App Store'da ücretsiz", 540, 1700);
      const blob = await new Promise(r => cv.toBlob(r, "image/png")); return new File([blob], "lexirace-seri.png", { type: "image/png" });
    }
  }
  window.XShare = shareStreak;
  function onStreakOverlay(o) {
    const n = streakN(), w = W(); w.xms = w.xms || {}; best(); try { FR.at = 0; frSync(true) } catch (e) { } prepShare(n);
    if (MS.includes(n) && !w.xms[n]) {
      w.xms[n] = 1; save();
      const h = o.querySelector("h2"); if (h) h.textContent = n === 7 ? "Bir hafta tamam! 🎉" : n === 30 ? "Bir ay tamam! 🎉" : n === 365 ? "Bir yıl tamam! 🎉" : `${n} gün tamam! 🎉`;
      const box = document.createElement("div"); box.className = "xms"; const nx = nextMs(n); box.innerHTML = `<span>${msText(n)}</span>${nx ? `<b style="font-size:17px;margin-top:4px">Sıradaki hedef: ${nx} gün</b>` : ""}`;
      if (h) h.insertAdjacentElement("afterend", box);
      const go = o.querySelector("#stk"); if (go) { const sb = document.createElement("button"); sb.className = "btn alt"; sb.style.cssText = "margin-bottom:10px"; sb.textContent = "Serini paylaş"; sb.onclick = e => { e.stopPropagation(); shareStreak(n) }; go.insertAdjacentElement("beforebegin", sb) }
      setTimeout(confetti, 350); addLocal(`${n} günlük seri 🎉`, msText(n), "share", { n });
      o._ms = n;
    }
    const mo = new MutationObserver(() => { if (!document.body.contains(o)) { mo.disconnect(); afterStreak(n, o._ms) } }); mo.observe(document.body, { childList: true });
  }
  function afterStreak(n, ms) {
    if (ms && n >= 3) { setTimeout(() => askReview("ms" + n), 600); return }
    if (n >= 2 && isNative() && !ls.get("wgp")) setTimeout(widgetPromo, 500);
  }

  /* ================= App Store puan isteği ================= */
  function askReview(why) {
    if (!isNative()) return; const r = ls.get("rv", {}); let v = ""; try { v = APPV } catch (e) { }
    if (r.v === v || (r.at && Date.now() - r.at < 45 * 864e5)) return;
    ls.set("rv", { v, at: Date.now(), why });
    try { window.Capacitor.nativePromise("WidgetBridge", "requestReview", {}).catch(() => { }) } catch (e) { }
  }
  window.XReview = askReview;

  /* ================= Widget tanıtımı ================= */
  function widgetPromo() {
    if ($1("#ov")) return; if ((db.settings.wgsrc || "deck") === "deck" && (db.deck || []).length < 3) return; ls.set("wgp", 1);
    const w = (db.deck || [])[0];
    const html = `<div style="text-align:center"><div class="xwg${LX.de ? " de" : ""}"><small>LexiRace</small><b>${esc(w ? w.word : (LX.de ? "die Freiheit" : "freedom"))}</b><i>${esc(w ? (w.ipa || "") : (LX.de ? "/ˈfʁaɪ̯haɪ̯t/" : "/ˈfriːdəm/"))}</i><p>${esc(w ? String(w.def || w.exp || "").split(/[;.]/)[0] : "Özgürlük")}</p></div><p class="note" style="margin:0 6px 14px">Kelimeler kilit ekranında ve ana ekranda dönsün. Telefonuna her baktığında yeni bir kelime, hiç uğraşmadan.</p><button class="btn cta" id="xwgo" style="width:100%">Nasıl eklenir?</button></div>`;
    sheet("Kelimeler kilit ekranında", html, close => { $1("#xwgo").onclick = () => { close(); try { wgSheet(true) } catch (e) { } } });
  }

  /* ================= Hedef taahhüdü (ilk kurulum) ================= */
  function commitScreen() {
    if (ls.get("commit") || $1(".xcm") || $1("#ov") || !isNative()) return; const w = W(); if (!w.placed) return; if (ls.get("st", {}).nu !== true) { ls.set("commit", 1); return }
    ls.set("commit", 1);
    const opts = ["18:00", "20:00", "20:30", "22:00"]; let pick = db.settings.stkTime && opts.includes(db.settings.stkTime) ? db.settings.stkTime : "20:30";
    const o = document.createElement("div"); o.className = "xcm";
    o.innerHTML = `<div style="width:120px;height:130px">${window.alev ? window.alev("blaze", { size: 120 }) : ""}</div><h1>Günlük hedefin</h1><p>Her gün kısa bir tur yeter. Serin böyle büyür, kelimeler böyle kalıcı olur.</p>
    <div class="xgoal"><div><b>5</b><small>kelime</small></div><div><b>1</b><small>Yolculuk bölümü</small></div></div>
    <p style="margin-top:14px">Sana ne zaman hatırlatalım?</p><div class="xtimes">${opts.map(t => `<button data-t="${t}" class="${t === pick ? "on" : ""}">${t}</button>`).join("")}</div>
    <button class="btn cta" id="xcgo">Söz veriyorum, hatırlat</button><button class="xlater" id="xclt">Şimdilik geç</button>`;
    document.body.appendChild(o);
    o.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { pick = b.dataset.t; o.querySelectorAll("[data-t]").forEach(x => x.classList.toggle("on", x === b)); tap() });
    $1("#xclt").onclick = () => o.remove();
    $1("#xcgo").onclick = async () => {
      try { hap("ok") } catch (e) { } db.settings.stkTime = pick; if (db.settings.stkNoti === undefined) db.settings.stkNoti = true; db.settings.stkAsked = 1; save(); o.remove();
      addLocal("Hedefin hazır 🎯", `Her gün 5 kelime ve 1 Yolculuk bölümü. Hatırlatma saatin: ${pick}.`, "journey");
      if (isNative()) { try { await notiPerm(true); window.stkSched && window.stkSched(false) } catch (e) { } }
      toast("Hedefin kaydedildi");
    };
  }

  /* ================= Günlük görevler, haftalık kıyas ================= */
  const gamesOn = d => (db.games || []).filter(g => g.at && localDay(g.at) === d).length + ((XS().pg || {})[d] || 0);
  const localDay = ms => { const t = new Date(ms); return t.getFullYear() + "-" + pad2(t.getMonth() + 1) + "-" + pad2(t.getDate()) };
  const rvOn = d => { const r = XS().rv; return r && r.d === d ? r.n : 0 };
  let rvT = 0; window.XRv = () => { const x = XS(), d = today(); if (!x.rv || x.rv.d !== d) x.rv = { d, n: 0 }; x.rv.n++; clearTimeout(rvT); rvT = setTimeout(() => { try { window.stkSched && window.stkSched(false) } catch (e) { } }, 4000) };
  function quests() {
    const d = today(), w = W(), due = window.deckDue ? deckDue() : 0;
    const q = [{ t: "10 kelime gör", v: Math.min(10, w.day[d] || 0), m: 10 }, { t: "1 pratik oyunu bitir", v: Math.min(1, gamesOn(d)), m: 1 }];
    q.push(due + rvOn(d) >= 3 ? { t: "3 kart tekrar et", v: Math.min(3, rvOn(d)), m: 3 } : { t: "1 Yolculuk bölümü bitir", v: w.act && w.act[d] ? 1 : 0, m: 1 });
    return q;
  }
  function goldCheck() {
    const d = today(), w = W(); w.gold = w.gold || {}; if (w.gold[d]) return true;
    if (quests().every(x => x.v >= x.m)) { w.gold[d] = 1; save(); addLocal("Altın gün ✨", "Bugünün 3 görevini de bitirdin. Haftalık puanına 15 puan eklendi.", ""); toast("Altın gün! ✨ 3 görev tamam"); confetti(); return true }
    return false;
  }
  const pts = d => { const w = W(); return Math.min(60, w.day[d] || 0) + (w.act && w.act[d] ? 10 : 0) + 5 * gamesOn(d) + 2 * rvOn(d) + (w.gold && w.gold[d] ? 15 : 0) };
  function weekCmp() {
    const d = today(), t = new Date(d + "T12:00:00Z"), wd = (t.getUTCDay() + 6) % 7, mon = dayAdd(d, -wd);
    let a = 0, b = 0; for (let i = 0; i <= wd; i++) { a += pts(dayAdd(mon, i)); b += pts(dayAdd(mon, i - 7)) }
    return { a, b, wd };
  }
  function questCard() {
    const q = quests(), done = q.filter(x => x.v >= x.m).length, gold = !!(W().gold || {})[today()];
    return `<div class="xcard"><h3><i>${SVG.gift}</i>Günlük görevler <em style="margin-left:auto;font-style:normal;font-size:12.5px;color:var(--mut)">${done}/3</em></h3>${q.map(x => `<div class="xq${x.v >= x.m ? " ok" : ""}"><div class="xqc">${x.v >= x.m ? "✓" : ""}</div><span>${x.t}</span><em>${Math.min(x.v, x.m)}/${x.m}</em></div>`).join("")}${gold ? `<div class="xgold">Altın gün ✨ Bugünün görevleri tamam</div>` : `<p class="xnote">Üçünü de bitir, takviminde günün altın gibi parlasın.</p>`}</div>`;
  }
  function weekCard() {
    const { a, b } = weekCmp(), mx = Math.max(1, a, b), diff = b ? Math.round((a - b) / b * 100) : 0;
    const msg = !b && !a ? "Bu hafta ilk puanını topla." : !b ? "Geçen hafta bu zamana kadar puanın yoktu. Bu hafta çok iyi gidiyorsun!" : a >= b ? `Geçen haftaki senden %${diff} öndesin 🔥` : `Geçen haftaki seni yakalamana ${b - a} puan kaldı`;
    return `<div class="xcard"><h3><i>${SVG.spark}</i>Geçen haftaki sen</h3><div class="xwk"><b>Bu hafta</b><div class="xbar"><div style="width:${a / mx * 100}%"></div></div><b>${a} puan</b><span>Geçen hafta</span><div class="xbar old"><div style="width:${b / mx * 100}%"></div></div><span>${b} puan</span></div><p class="xnote" style="margin-top:8px">${msg}</p><p class="xnote" style="margin-top:4px;font-size:11.5px;opacity:.8">Kelime 1 · Oyun 5 · Yolculuk 10 · Altın gün 15 puan (aynı günlerle kıyaslanır)</p></div>`;
  }

  /* ================= Arkadaş serisi ================= */
  const AL = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const myDays = () => { const out = []; let miss = 0; for (let i = 0; i < 400; i++) { const d = dayAdd(today(), -i); if (dOk(d)) { out.push(d); miss = 0 } else if (i > 0 && ++miss > 7 && out.length) break } return out };
  const shared = (A, B) => { const a = new Set(A), b = new Set(B); let d = today(); if (!(a.has(d) && b.has(d))) d = dayAdd(d, -1); let n = 0; while (a.has(d) && b.has(d) && n < 400) { n++; d = dayAdd(d, -1) } return n };
  const FR = { at: 0, data: ls.get("frd", {}) };
  async function frSync(force) {
    const codes = XS().pairs || []; if (!codes.length || !ACC) return;
    if (!force && Date.now() - FR.at < 5 * 60e3) return; FR.at = Date.now();
    try {
      const f = await F(), fs = f.fs, pid = pidOf(), days = myDays();
      for (const c of codes) {
        const ref = fs.doc(f.D, "pairs", c), s = await fs.getDoc(ref);
        if (!s.exists()) { FR.data[c] = { gone: 1 }; continue }
        const v = s.data(); FR.data[c] = v;
        const mine = (v.d || {})[pid] || []; if (JSON.stringify(mine.slice(0, 3)) !== JSON.stringify(days.slice(0, 3))) { try { await fs.updateDoc(ref, { ["d." + pid]: days, ["n." + pid]: nick(), ["av." + pid]: ACC.avatar || "🦊" }); (FR.data[c].d = FR.data[c].d || {})[pid] = days } catch (e) { } }
      }
      ls.set("frd", FR.data);
      const box = $1("#xfr"); if (box) box.outerHTML = friendCard();
      bindFriend();
    } catch (e) { }
  }
  function friendCard() {
    const codes = XS().pairs || [], pid = pidOf();
    const rows = codes.map(c => { const v = FR.data[c] || {}; if (v.gone) return ""; const other = (v.m || []).find(x => x !== pid); const mineD = myDays();
      if (!other) return `<div class="xfr"><div class="xfav">⏳</div><div class="xft"><b>Arkadaşın henüz katılmadı</b><small>Kod: <b style="display:inline;letter-spacing:.12em">${c}</b></small></div><button class="xsb" data-fs="${c}">Paylaş</button><button class="xsb" data-fx="${c}" aria-label="Kaldır">✕</button></div>`;
      const od = (v.d || {})[other] || [], n = shared(mineD, od), td = today(), oOk = od.includes(td);
      const me = dOk(td), stt = oOk && me ? "İkiniz de bugünü tamamladınız 🔥" : oOk ? "Bugünü tamamladı · sıra sende" : me ? "Sen tamamladın · o henüz çalışmadı" : "Bugün ikiniz de henüz çalışmadınız";
      return `<div class="xfr"><div class="xfav${oOk ? " ok" : ""}">${esc((v.av || {})[other] || "🦊")}</div><div class="xft"><b>${esc((v.n || {})[other] || "Arkadaşın")}</b><small>${stt}</small></div><div class="xfn">${SVG.flame}${n}</div>${oOk ? "" : `<button class="xsb" data-fn="${c}">Hatırlat</button>`}</div>` }).join("");
    return `<div class="xcard" id="xfr"><h3><i>${SVG.users}</i>Arkadaş serisi</h3>${rows || `<p class="xnote" style="margin-top:0">Bir arkadaşınla her gün hedefinizi tamamlayın, ortak serinizi birlikte büyütün.</p>`}${codes.length < 3 ? `<div class="xbtns"><button class="xsb pri" id="xfc">Davet et</button><button class="xsb" id="xfj">Kodla katıl</button></div>` : ""}${rows ? `<button class="xsb" id="xfm" style="margin-top:8px;width:100%;background:none;border:0;color:var(--mut);font-weight:500">Serileri düzenle</button>` : ""}</div>`;
  }
  const inviteText = c => `LexiRace'te benimle ortak seri yapalım! 🔥 Uygulamada Profil → Arkadaş serisi → Kodla katıl: ${c}\nhttps://apps.apple.com/app/id6832457367`;
  async function shareInvite(c) { try { if (navigator.share) await navigator.share({ text: inviteText(c) }); else { await navigator.clipboard.writeText(inviteText(c)); toast("Davet kopyalandı") } } catch (e) { } }
  async function removePair(c) {
    if (!confirm("Bu arkadaş serisi kaldırılsın mı?")) return;
    const x = XS(); x.pairs = (x.pairs || []).filter(k => k !== c); save();
    const v = FR.data[c] || {}; if ((v.m || []).length < 2) { try { const f = await F(); await f.fs.deleteDoc(f.fs.doc(f.D, "pairs", c)) } catch (e) { } }
    delete FR.data[c]; ls.set("frd", FR.data); refreshProfileCards();
  }
  function bindFriend() {
    const c1 = $1("#xfc"), c2 = $1("#xfj");
    if (c1) c1.onclick = async () => {
      tap(); const pid = pidOf(); if (!pid) return; let code = ""; for (let i = 0; i < 6; i++) code += AL[Math.floor(Math.random() * AL.length)];
      try { const f = await F(), fs = f.fs; await fs.setDoc(fs.doc(f.D, "pairs", code), { m: [pid], n: { [pid]: nick() }, av: { [pid]: ACC.avatar || "🦊" }, d: { [pid]: myDays() }, c: fs.serverTimestamp() }); const x = XS(); x.pairs = (x.pairs || []).concat(code); save(); FR.data[code] = { m: [pid], d: { [pid]: myDays() } }; ls.set("frd", FR.data); refreshProfileCards(); shareInvite(code) }
      catch (e) { toast("Davet oluşturulamadı, bağlantını kontrol et") }
    };
    if (c2) c2.onclick = () => sheet("Kodla katıl", `<p class="note" style="margin:0 2px 12px">Arkadaşının gönderdiği 6 haneli kodu yaz.</p><input class="xin2" id="xjc" maxlength="6" autocapitalize="characters" autocomplete="off" placeholder="ABC123" style="text-align:center;letter-spacing:.3em;font-size:22px;text-transform:uppercase"><button class="btn cta" id="xjgo" style="width:100%;margin-top:14px">Katıl</button>`, close => { const i = $1("#xjc"); setTimeout(() => { try { i.focus() } catch (e) { } }, 250); $1("#xjgo").onclick = () => { const v = i.value; close(); joinPair(v) } });
    document.querySelectorAll("[data-fx]").forEach(b => b.onclick = () => removePair(b.dataset.fx));
    const fm = $1("#xfm"); if (fm) fm.onclick = () => { const codes = XS().pairs || []; sheet("Serileri düzenle", `<div class="xin">${codes.map(c => { const v = FR.data[c] || {}, o = (v.m || []).find(x => x !== pidOf()); return `<div class="xit"><div class="xtx" style="flex:1"><b>${esc(o ? ((v.n || {})[o] || "Arkadaşın") : "Bekleyen davet · " + c)}</b></div><button class="xsb" data-fr="${c}" style="color:#e4684a">Kaldır</button></div>` }).join("")}</div>`, close => document.querySelectorAll("[data-fr]").forEach(b => b.onclick = () => { close(); removePair(b.dataset.fr) })) };
    async function joinPair(raw) {
      const code = String(raw || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, ""); if (code.length !== 6) return toast("Kod 6 haneli olmalı");
      const pid = pidOf(); if (!pid) return; if ((XS().pairs || []).includes(code)) return toast("Bu seri zaten ekli");
      try { const f = await F(), fs = f.fs, ref = fs.doc(f.D, "pairs", code), s = await fs.getDoc(ref); if (!s.exists()) return toast("Kod bulunamadı"); const v = s.data(); if ((v.m || []).includes(pid)) { const x = XS(); x.pairs = (x.pairs || []).concat(code); save(); FR.at = 0; await frSync(true); refreshProfileCards(); return toast("Seri yeniden eklendi") } if ((v.m || []).length >= 2) return toast("Bu davet dolu");
        await fs.updateDoc(ref, { m: [v.m[0], pid], ["n." + pid]: nick(), ["av." + pid]: ACC.avatar || "🦊", ["d." + pid]: myDays() }); const x = XS(); x.pairs = (x.pairs || []).concat(code); save(); FR.at = 0; await frSync(true); refreshProfileCards(); try { hap("ok") } catch (e) { } toast("Ortak seri başladı 🔥") }
      catch (e) { toast("Katılamadın, bağlantını kontrol et") }
    }
    document.querySelectorAll("[data-fs]").forEach(b => b.onclick = () => shareInvite(b.dataset.fs));
    document.querySelectorAll("[data-fn]").forEach(b => b.onclick = async () => { const v = FR.data[b.dataset.fn] || {}, other = (v.m || []).find(x => x !== pidOf()); const t = `${(v.n || {})[other] || ""} 👋 Ortak serimiz seni bekliyor! LexiRace'te bugünkü 5 kelime ve 1 Yolculuk bölümünü bitir 🔥`; try { if (navigator.share) await navigator.share({ text: t }); else { await navigator.clipboard.writeText(t); toast("Kopyalandı") } } catch (e) { } });
  }

  /* ================= Profil eklemeleri ================= */
  function refreshProfileCards() { const p = $1("#xprof"), p2 = $1("#xprof2"); if (p) p.innerHTML = questCard(); if (p2) p2.innerHTML = weekCard() + friendCard(); else if (p) p.innerHTML += weekCard() + friendCard(); bindFriend() }
  function decorateProfile() {
    const xs = $1("#xstk"); if (xs && !xs.dataset.x) { xs.dataset.x = 1; const n = streakN(), b = best(), nx = nextMs(n); xs.innerHTML = `<div class="xstkr"><span><b>${b} gün</b>En uzun seri</span>${nx ? `<span><b>${nx} gün</b>Hedef · ${nx - n} gün kaldı</span>` : ""}</div>` }
    const p = $1("#xprof"); if (p && !p.dataset.x) { p.dataset.x = 1; refreshProfileCards(); frSync(false) }
    const g = $1("#pg"); if (g && !$1(".pbell")) { const b = document.createElement("button"); b.className = "pbell xbell"; b.setAttribute("aria-label", "Bildirimler"); b.innerHTML = SVG.bell + '<i class="xdot"></i>'; b.onclick = inboxOpen; g.insertAdjacentElement("beforebegin", b); badge() }
  }

  /* ================= Ana akış zil simgesi ================= */
  function decorateHome() {
    const top = $1(".wtop"); if (!top || top.querySelector(".xbell")) return;
    const right = top.lastElementChild; if (!right) return;
    const b = document.createElement("button"); b.className = "glassb sq xbell"; b.id = "xbell"; b.setAttribute("aria-label", "Bildirimler"); b.innerHTML = SVG.bell + '<i class="xdot"></i>'; b.onclick = inboxOpen;
    right.insertBefore(b, right.firstChild); badge();
  }

  /* ================= Ayarlar: görünüm ================= */
  const P = p => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const ICO = {
    "Ses efektleri": ['<path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a9 9 0 0 1 0 14"/>', "gold"],
    "Otomatik telaffuz": ['<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 10h.01M12 10h.01M16 10h.01"/>', "blue"],
    "Titreşim": ['<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M3 8v8M21 8v8"/>', "purple"],
    "Sahne ve arka plan sesi": ['<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="m21 16-5-5-9 9"/>', "teal"],
    "Widget'ta görünecek kelimeler": ['<rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/>', "blue"],
    "Widget nasıl eklenir?": ['<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.6"/><path d="M12 17.2h.01"/>', "gray"],
    "Seri hatırlatması": ['<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.4 1.3-3.8 2.2-5.2.4 1.2 1 2 1.8 2.5C11 8.2 11.4 5.5 12 3z"/>', "orange"],
    "Kelime bildirimleri": ['<path d="M5.6 16.2c.9-1 1.4-2.3 1.4-3.7V10a5 5 0 0 1 10 0v2.5c0 1.4.5 2.7 1.4 3.7l.5.6c.4.5.1 1.2-.5 1.2H5.6c-.6 0-.9-.7-.5-1.2z"/><path d="M9.8 20.2a2.4 2.4 0 0 0 4.4 0"/>', "red"],
    "Hatırlatma saati": ['<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M5 3 2.5 5.5M19 3l2.5 2.5"/>', "gold"],
    "Okuyan ses": ['<circle cx="12" cy="8" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/>', "purple"],
    "Sesi dene": ['<circle cx="12" cy="12" r="9"/><path d="m10 8.5 5 3.5-5 3.5z"/>', "green"],
    "Bas-konuş modu": ['<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', "red"],
    "Tanıma dili": ['<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>', "teal"],
    "Adını değiştir": ['<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>', "gold"],
    "Hesabı sil": ['<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>', "red"],
    "Nasıl oynanır?": ['<path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2zM22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z"/>', "gold"],
    "Gizlilik Politikası": ['<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>', "green"],
    "Kullanım Koşulları": ['<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>', "blue"],
    "Destek": ['<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3 7 9 6 9-6"/>', "teal"],
    "Reklam durumu": ['<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>', "gray"],
    "Yönetim paneli": ['<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="M12 8v5M12 16h.01"/>', "gold"]
  };
  const setCss = `.sset h2.sh{font:700 12px/1.2 Inter,sans-serif!important;letter-spacing:.09em;text-transform:uppercase;color:var(--mut,#a0958a)!important;margin:26px 8px 8px!important;display:block}.sset h2.sh i{display:none!important}
  .sset .card{border-radius:18px;background:var(--card,#1c1815)!important;border:1px solid var(--line,#2c2621)!important;box-shadow:none!important;padding:4px 14px!important}.sset .card.bkc{padding:16px!important}.sset .card .note{margin:0}.sset .card>p.note{padding:10px 0 12px;margin:0!important}.sset .card>.seg{margin:10px 0}
  .sset .set,.sset .prow{padding:10px 0!important;gap:12px;margin:0!important;border-radius:0!important;border-bottom:0!important;background:none!important;box-shadow:none!important}
  .sset .sw[aria-pressed=true]{background:var(--acc,#d49a4e)!important}
  .sset .bkh b{font:600 22px/1.15 Cormorant,Georgia,serif}
  .sset .lxlang .ambrow{border-radius:14px}.sset .set,.sset .prow{min-height:58px}.sset .set+.set,.sset .prow+.prow,.sset .set+.prow,.sset .prow+.set{border-top:1px solid rgba(255,255,255,.06)}
  .sset .mi.sm{width:32px!important;height:32px!important;min-width:32px;border-radius:9px!important;display:flex!important;align-items:center;justify-content:center}
  .sset .mi.sm[data-t=gold]{background:rgba(212,154,78,.18)!important;color:#e3ad62!important}.sset .mi.sm[data-t=orange]{background:rgba(232,128,74,.18)!important;color:#ef9461!important}.sset .mi.sm[data-t=red]{background:rgba(228,104,74,.17)!important;color:#ee7b62!important}
  .sset .mi.sm[data-t=blue]{background:rgba(110,155,215,.17)!important;color:#8db4e8!important}.sset .mi.sm[data-t=purple]{background:rgba(160,130,220,.17)!important;color:#b7a0ec!important}.sset .mi.sm[data-t=teal]{background:rgba(90,180,170,.17)!important;color:#7ccfc4!important}
  .sset .mi.sm[data-t=green]{background:rgba(91,166,128,.18)!important;color:#79c49c!important}.sset .mi.sm[data-t=gray]{background:rgba(255,255,255,.08)!important;color:#c7bcb0!important}
  .sset .seg .btn.on{background:var(--acc,#d49a4e)!important;border-color:var(--acc,#d49a4e)!important;color:#1a140f!important}
  .sset .prow.dg b{color:#ee7b62}`;
  function styleSettings(s) {
    if (!document.getElementById("xsetcss")) { const t = document.createElement("style"); t.id = "xsetcss"; t.textContent = setCss; document.head.appendChild(t) }
    s.querySelectorAll(".set, .prow").forEach(r => { const b = r.querySelector(".sx b, b"), mi = r.querySelector(".mi.sm"); if (!b || !mi || mi.dataset.t) return; const k = ICO[b.textContent.trim()]; if (!k) return; mi.innerHTML = P(k[0]); mi.dataset.t = k[1] });
    if (!ADM.ok) { const h = [...s.querySelectorAll("h2.sh")].find(e => /Gelişmiş/.test(e.textContent)); if (h) { h.style.display = "none"; const n = h.nextElementSibling; if (n && n.querySelector("#pad")) n.style.display = "none" } }
  }

  /* ================= Ayarlar: yönetim girişi ================= */
  function decorateSettings() {
    const s = $1(".sset"); if (s) { try { styleSettings(s) } catch (e) { } } if (!s || s.querySelector(".xver")) return;
    let v = ""; try { v = /^\d/.test(APPV) ? APPV : "" } catch (e) { }
    const box = document.createElement("div");
    box.innerHTML = `${ADM.ok ? `<div class="card" style="margin-top:14px"><button class="prow" id="xadmb"><span class="mi sm"></span><div class="sx"><b>Yönetim paneli</b><span class="note">Bildirim gönder · istatistikler</span></div><span class="chev">›</span></button></div>` : ""}<span class="xver" id="xver">LexiRace ${esc(v)}</span>`;
    const navEl = s.querySelector(".nav"); if (navEl) s.insertBefore(box, navEl); else s.appendChild(box);
    const ab = $1("#xadmb"); if (ab) ab.onclick = adminOpen; try { styleSettings(s) } catch (e) { }
    let taps = 0, t0 = 0; $1("#xver").onclick = () => { const n = Date.now(); if (n - t0 > 1500) taps = 0; t0 = n; if (++taps >= 7) { taps = 0; ADM.ok ? adminOpen() : adminLogin() } };
  }

  /* ================= Yolculuk eklemeleri ================= */
  function decorateJourney() {
    const jv = $1(".jv"); if (jv && !jv.querySelector(".xjb")) {
      const due = window.deckDue ? deckDue() : 0;
      if (due > 0 && jv.children.length > 1) { const b = document.createElement("button"); b.className = "xjb"; b.innerHTML = `<i>${SVG.spark}</i><span>Bugün tekrar edilecek ${due} kart var</span><em>Başla ›</em>`; b.onclick = () => { try { review(true) } catch (e) { } }; const f0 = jv.firstElementChild; if (f0 && f0.nextSibling) jv.insertBefore(b, f0.nextSibling); else jv.appendChild(b) }
    }
    const jq = $1(".jq"); if (jq && !jq.dataset.x) {
      const txt = jq.textContent || "";
      if (/Bölüm tamam!/.test(txt)) {
        jq.dataset.x = 1; const d = today(), w = W(), seen = w.day[d] || 0, ok = dOk(d);
        const line = document.createElement("div"); line.className = "xjg" + (ok ? " ok" : "");
        line.innerHTML = ok ? `🔥 Bugünkü hedef tamam. Serin: <b>${streakN()} gün</b>` : seen < 5 ? `Seri için bugün <b>${5 - seen}</b> kelime daha gör` : `Bugünkü hedef tamam`;
        const note = jq.querySelector(".note"); if (note) note.insertAdjacentElement("afterend", line);
        const tot = Object.keys(w.act || {}).length; if (tot >= 5 && streakN() >= 2) setTimeout(() => askReview("chapters"), 1800);
      } else if (/Tekrar oyna/.test(txt) && $1("#jb")) {
        jq.dataset.x = 1; const x = XS(), d = today(); x.pg = x.pg || {}; Object.keys(x.pg).forEach(k => { if (k < dayAdd(d, -20)) delete x.pg[k] }); x.pg[d] = (x.pg[d] || 0) + 1; save();
      }
    }
  }

  /* ================= Ek yerel bildirimler (stkSched içinden çağrılır) ================= */
  window.XN = async ({ day, mk, soon }) => {
    const out = [], now = Date.now();
    ls.get("inbf", []).filter(m => m.at > now + 60e3 && m.at < now + 30 * 864e5).slice(0, 5).forEach((m, i) => out.push({ id: 10510 + i, title: m.title, body: m.body || "", schedule: { at: new Date(m.at) }, extra: { k: "ib" } }));
    const deck = db.deck || [], rvd = XS().rv && XS().rv.d;
    if (db.settings.stkNoti !== false) for (let k = 0; k < 3; k++) {
      const d = day(k); if (k === 0 && rvd === d) continue;
      const c = deck.filter(x => !x.due || x.due <= d).length; if (c < 3) continue;
      const at = mk(d, "19:15"); if (!soon(at)) continue;
      out.push({ id: 10530 + k, title: "Tekrar zamanı 🧠", body: `${c} kart bugün tekrar bekliyor. Kelimeler unutulmadan 2 dakikada bitir.`, schedule: { at }, extra: { k: "rv" } });
    }
    return out;
  };

  /* ================= Gözlemci ================= */
  let busy = false;
  function onRender() {
    if (busy) return; busy = true;
    requestAnimationFrame(() => {
      busy = false;
      try { decorateHome() } catch (e) { }
      try { decorateProfile() } catch (e) { }
      try { decorateSettings() } catch (e) { }
      try { decorateJourney() } catch (e) { }
      const so = $1(".stkov"); if (so && !so._x) { so._x = 1; try { onStreakOverlay(so) } catch (e) { } }
      let ok = false; try { ok = !!ACC } catch (e) { }
      if (ok && !onRender.w && ready()) { onRender.w = 1; wake(); badge() }
      if (ok && $1(".wtop") && !$1("#ov")) { try { commitScreen() } catch (e) { } }
      if (ok && Date.now() - (onRender.g || 0) > 3000) { onRender.g = Date.now(); try { goldCheck() } catch (e) { } }
      try { const gd = W().gold || {}; document.querySelectorAll(".wkd[data-d]").forEach(el => el.classList.toggle("gold", !!gd[el.dataset.d])) } catch (e) { }
    });
  }
  new MutationObserver(onRender).observe(document.body, { childList: true, subtree: true });
  /* açılışta ve uygulama öne geldiğinde */
  const wake = () => { try { if (!ACC) return } catch (e) { return } statsTick(); inboxFetch(false); adminCheck(); frSync(false) };
  const ready = () => { try { return !!ACC && !!AUTHREADY } catch (e) { return false } };
  let tries = 0; const boot = () => { if (onRender.w) return; if (ready()) { onRender.w = 1; wake(); badge(); return } if (tries++ < 90) setTimeout(boot, 1000) }; setTimeout(boot, 1500);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") setTimeout(wake, 800) });
})();
