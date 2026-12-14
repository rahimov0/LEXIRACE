/* Alev — LexiRace'in mum alevi karakteri. Seri durumuna göre yanar, azalır, sönmeye başlar ya da söner.
   alev(state, {size, id}) → SVG metni;  state: blaze | calm | low | ember | out
   alevCheer() → ekrandaki tüm Alev'ler sevinç zıplaması yapar. Hepsi saf CSS animasyonu (reduced-motion'da durur). */
(function () {
  const P = {
    blaze: { s: 1.1, top: "#FFB92E", bot: "#F2641A", mid1: "#FFE28A", mid2: "#FFA832", belly: "#FFF5D6", glow: "#FFB347", ga: .6, dur: 1.05, mood: "happy", sparks: 4 },
    calm: { s: 1, top: "#F4B23E", bot: "#E8852A", mid1: "#FFDC8C", mid2: "#F7B24E", belly: "#FFF1C9", glow: "#F0A93C", ga: .32, dur: 1.8, mood: "smile", sparks: 1 },
    low: { s: .86, top: "#DDA040", bot: "#C0672A", mid1: "#EDBE72", mid2: "#D78C3C", belly: "#F1DCB2", glow: "#D68B3A", ga: .16, dur: 2.6, mood: "worried", sparks: 0 },
    ember: { s: .74, top: "#BC4A1C", bot: "#74210F", mid1: "#DD6A2C", mid2: "#A13A17", belly: "#CF9470", glow: "#C2411C", ga: .22, dur: 3.6, mood: "sleepy", sparks: 0 },
    out: { s: .66, top: "#554943", bot: "#2D2523", mid1: "#6A5D56", mid2: "#463C37", belly: "#7C6E66", glow: "#000", ga: 0, dur: 4, mood: "sad", sparks: 0 }
  };
  const OUT = "M62 2C64 22 86 40 94 66C102 92 94 114 78 126C70 132 64 134 60 134C56 134 50 132 42 126C26 114 18 92 26 66C31 50 42 42 46 26C50 32 52 38 52 44C58 34 62 18 62 2Z";
  const MID = "M60 44C74 58 86 76 86 96C86 114 74 126 60 126C46 126 34 114 34 96C34 78 46 64 52 52C55 56 57 60 57 64C60 58 61 50 60 44Z";
  const INK = "#2B1F10";
  let uid = 0;
  const brows = m => m === "worried" ? `<path d="M44 84q5-4 11-1M76 84q-5-4-11-1" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>` : m === "sad" ? `<path d="M44 85q6 0 11-4M76 85q-6 0-11-4" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>` : "";
  const mouth = m => ({
    happy: `<path d="M50 107Q60 124 70 107Z" fill="#8A2F1B" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M54 116Q60 121 66 116Q60 112 54 116Z" fill="#F28B82"/>`,
    smile: `<path d="M52 109Q60 118 68 109" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`,
    worried: `<path d="M52 114q4-5 8 0t8 0" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`,
    sleepy: `<path d="M55 112Q60 115 65 112" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>`,
    sad: `<path d="M52 117Q60 108 68 117" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`
  })[m];
  function eyes(m) {
    if (m === "sleepy") return `<path d="M43 98q7 6 14 0M63 98q7 6 14 0" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`;
    const ry = m === "sad" ? 5.8 : 7, cy = m === "sad" ? 99 : 96;
    const eye = x => `<g class="alv-e"><ellipse cx="${x}" cy="${cy}" rx="5.2" ry="${ry}" fill="${INK}"/><circle cx="${x + 1.6}" cy="${cy - 2.4}" r="1.8" fill="#fff"/></g>`;
    return eye(50) + eye(70);
  }
  window.alev = function (state, o) {
    o = o || {}; const p = P[state] || P.calm, id = "alv" + (++uid), size = o.size || 96, out = state === "out";
    const sp = Array.from({ length: p.sparks }, (_, i) => `<circle class="alv-sp" cx="${[40, 80, 58, 28][i]}" cy="${[26, 20, 8, 44][i]}" r="${[2.2, 1.8, 2.6, 1.6][i]}" fill="#FFD36E" style="--x:${[-10, 12, 4, -16][i]}px;animation-delay:${i * .55}s"/>`).join("");
    const extra = state === "ember" ? `<g class="alv-ash"><circle cx="40" cy="70" r="1.6" fill="#8A6A5A"/><circle cx="82" cy="66" r="1.3" fill="#8A6A5A"/><circle cx="62" cy="58" r="1.5" fill="#8A6A5A"/></g>` : out ? `<path class="alv-sm" d="M60 40c-8-8 8-14 0-22s8-14 2-22" fill="none" stroke="#9C8F88" stroke-width="3" stroke-linecap="round" opacity=".7"/><path class="alv-sm alv-sm2" d="M72 46c-7-7 7-12 0-19" fill="none" stroke="#9C8F88" stroke-width="2.4" stroke-linecap="round" opacity=".55"/><path class="alv-tear" d="M43 106q-3 6 0 9q3-3 0-9z" fill="#8EC5F0"/>` : "";
    return `<svg class="alv alv-${state}" viewBox="0 0 120 150" width="${size}" height="${Math.round(size * 1.25)}" role="img" aria-label="Alev" style="--d:${p.dur}s;overflow:visible" ${o.attrs || ""}><defs>
<radialGradient id="${id}g" cx=".5" cy=".55" r=".5"><stop offset="0" stop-color="${p.glow}" stop-opacity="${p.ga}"/><stop offset="1" stop-color="${p.glow}" stop-opacity="0"/></radialGradient>
<linearGradient id="${id}o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.top}"/><stop offset="1" stop-color="${p.bot}"/></linearGradient>
<linearGradient id="${id}m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.mid1}"/><stop offset="1" stop-color="${p.mid2}"/></linearGradient></defs>
${p.ga ? `<circle class="alv-gl" cx="60" cy="86" r="${Math.round(74 * Math.max(.8, p.s))}" fill="url(#${id}g)"/>` : ""}
<ellipse cx="60" cy="141" rx="${Math.round(30 * p.s + 6)}" ry="4.5" fill="#000" opacity=".28"/>
<g transform="translate(60 138) scale(${p.s}) translate(-60 -138)"><g class="alv-b">
<ellipse cx="46" cy="138" rx="11" ry="6" fill="${out ? "#3A302C" : "#7A4A1B"}"/><ellipse cx="74" cy="138" rx="11" ry="6" fill="${out ? "#3A302C" : "#7A4A1B"}"/>
<ellipse class="alv-ar alv-arl" cx="22" cy="108" rx="7.5" ry="10.5" fill="url(#${id}o)"/><ellipse class="alv-ar alv-arr" cx="98" cy="108" rx="7.5" ry="10.5" fill="url(#${id}o)"/>
<g class="alv-f"><path d="${OUT}" fill="url(#${id}o)"/><path class="alv-in" d="${MID}" fill="url(#${id}m)"/></g>
<ellipse cx="60" cy="102" rx="25" ry="25" fill="${p.belly}" opacity=".96"/>
<circle cx="43" cy="108" r="4.2" fill="#F29B7B" opacity="${state === "ember" || out ? 0 : .55}"/><circle cx="77" cy="108" r="4.2" fill="#F29B7B" opacity="${state === "ember" || out ? 0 : .55}"/>
${brows(p.mood)}${eyes(p.mood)}${mouth(p.mood)}${extra}${sp}</g></g></svg>`;
  };
  window.alev.scale = s => (P[s] || P.calm).s;
  window.alevCheer = function () { document.querySelectorAll(".alv").forEach(e => { e.classList.remove("cheer"); void e.getBoundingClientRect(); e.classList.add("cheer"); setTimeout(() => e.classList.remove("cheer"), 1000) }) };
  const css = `.alv{display:block}.alv-f,.alv-in,.alv-b,.alv-e,.alv-gl,.alv-sp,.alv-ash circle,.alv-sm,.alv-tear,.alv-ar{transform-box:fill-box}
.alv-f{transform-origin:50% 100%;animation:alvF var(--d,1.6s) ease-in-out infinite}
.alv-in{transform-origin:50% 100%;animation:alvI var(--d,1.6s) ease-in-out infinite reverse}
.alv-b{transform-origin:50% 100%;animation:alvB 3.2s ease-in-out infinite}
.alv-e{transform-origin:50% 50%;animation:alvK 4.6s infinite}.alv-e:nth-of-type(2){animation-delay:.04s}
.alv-gl{transform-origin:50% 50%;animation:alvG var(--d,1.6s) ease-in-out infinite}
.alv-sp{opacity:0;animation:alvS 2.4s ease-out infinite}
.alv-ash circle{opacity:0;animation:alvS 3.4s ease-out infinite}.alv-ash circle:nth-child(2){animation-delay:1s}.alv-ash circle:nth-child(3){animation-delay:2s}
.alv-ember .alv-f{animation-name:alvF,alvD;animation-duration:var(--d),3.6s}
.alv-out .alv-f{animation:none;transform:skewX(-6deg) scaleY(.9)}.alv-out .alv-in{animation:none}
.alv-sm{transform-origin:50% 100%;animation:alvM 3.2s ease-in-out infinite}.alv-sm2{animation-delay:1.2s}
.alv-tear{animation:alvR 2.6s ease-in infinite}.alv-out .alv-b{animation-duration:4.6s}
.alv-arl{transform-origin:100% 50%}.alv-arr{transform-origin:0 50%}
.alv.cheer .alv-b{animation:alvC .9s cubic-bezier(.3,.7,.4,1) 1}.alv.cheer .alv-arl{animation:alvWl .9s ease-in-out 1}.alv.cheer .alv-arr{animation:alvWr .9s ease-in-out 1}
@keyframes alvF{0%,100%{transform:scale(1,1) skewX(0)}22%{transform:scale(1.035,.965) skewX(2.2deg)}50%{transform:scale(.965,1.045) skewX(-2.2deg)}76%{transform:scale(1.02,.99) skewX(1.2deg)}}
@keyframes alvI{0%,100%{transform:scale(1,1)}50%{transform:scale(.94,1.07)}}
@keyframes alvB{0%,100%{transform:translateY(0) scale(1,1)}50%{transform:translateY(-2.5px) scale(.99,1.02)}}
@keyframes alvK{0%,90%,100%{transform:scaleY(1)}94%{transform:scaleY(.1)}}
@keyframes alvG{0%,100%{opacity:.85;transform:scale(1)}50%{opacity:1;transform:scale(1.06)}}
@keyframes alvD{0%,100%{opacity:1}50%{opacity:.7}}
@keyframes alvS{0%{opacity:0;transform:translate(0,4px)}15%{opacity:1}100%{opacity:0;transform:translate(var(--x,0),-34px)}}
@keyframes alvM{0%,100%{transform:translateY(0) scaleY(.9);opacity:.2}50%{transform:translateY(-6px) scaleY(1.1);opacity:.7}}
@keyframes alvR{0%,55%{opacity:0;transform:translateY(-2px)}65%{opacity:1}100%{opacity:0;transform:translateY(12px)}}
@keyframes alvC{0%{transform:translateY(0) scale(1,1)}18%{transform:translateY(2px) scale(1.07,.9)}45%{transform:translateY(-16px) scale(.94,1.1)}72%{transform:translateY(0) scale(1.05,.93)}100%{transform:translateY(0) scale(1,1)}}
@keyframes alvWl{0%,100%{transform:rotate(0)}30%,60%{transform:rotate(-70deg)}}
@keyframes alvWr{0%,100%{transform:rotate(0)}30%,60%{transform:rotate(70deg)}}
@media(prefers-reduced-motion:reduce){.alv *{animation:none!important}}`;
  const st = document.createElement("style"); st.id = "alevcss"; st.textContent = css; (document.head || document.documentElement).appendChild(st);
})();
