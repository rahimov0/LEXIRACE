/* LexiRace çizimleri: izometrik, kalın çizgili, sıcak paletli kapak illüstrasyonları (özgün). window.art(key) -> SVG metni */
(function () {
  const C = { ink: "#1b1410", cream: "#efe3cf", creamL: "#f8f1e4", sand: "#cdb590", sandD: "#a88f6a", amber: "#d49a4e", amberD: "#9a6526", sage: "#8fb3a3", sageD: "#56806f", coral: "#d97a63", coralD: "#a64f3d", brown: "#6b4a33" };
  const sw = 2.6; let uid = 0;
  const P = a => a.map(p => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
  const poly = (pts, fill, st) => `<polygon points="${P(pts)}" fill="${fill}" stroke="${st || C.ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const path = (d, fill, st, w) => `<path d="${d}" fill="${fill || "none"}" stroke="${st || C.ink}" stroke-width="${w || sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const ell = (cx, cy, rx, ry, fill, rot) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${C.ink}" stroke-width="${sw}" ${rot ? `transform="rotate(${rot} ${cx} ${cy})"` : ""}/>`;
  function box(cx, cy, w, d, h, top, left, right) {
    const a = w * .866, b = w * .5, c = d * .866, e = d * .5, Bx = cx - (a - c) / 2, By = cy - (b + e) / 2;
    const B = [Bx, By], R = [Bx + a, By + b], L = [Bx - c, By + e], F = [Bx + a - c, By + b + e], up = p => [p[0], p[1] - h];
    const s = poly([L, F, up(F), up(L)], left) + poly([F, R, up(R), up(F)], right) + poly([up(B), up(R), up(F), up(L)], top);
    return { s, T: [up(B), up(R), up(F), up(L)], L: [L, F, up(F), up(L)], R: [F, R, up(R), up(F)], B: [B, R, F, L] };
  }
  const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const fq = (f, t0, t1, s0, s1) => { const g = (t, u) => lerp(lerp(f[0], f[1], t), lerp(f[3], f[2], t), u); return [g(t0, s0), g(t1, s0), g(t1, s1), g(t0, s1)] };
  function cyl(cx, cy, r, h, top, side) {
    return path(`M${cx - r} ${cy - h}L${cx - r} ${cy}A${r} ${r * .5} 0 0 0 ${cx + r} ${cy}L${cx + r} ${cy - h}Z`, side) + ell(cx, cy - h, r, r * .5, top);
  }
  const sph = (cx, cy, r, c) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}" stroke="${C.ink}" stroke-width="${sw}"/><path d="M${cx - r * .55} ${cy - r * .2}A${r * .6} ${r * .6} 0 0 1 ${cx - r * .1} ${cy - r * .62}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/>`;
  const shadow = (id, cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`;
  const star = (cx, cy, r1, r2, n, fill) => { let p = []; for (let i = 0; i < n * 2; i++) { const a = Math.PI * i / n - Math.PI / 2, r = i % 2 ? r2 : r1; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]) } return `<polygon points="${P(p)}" fill="${fill}"/>` };
  const txt = (x, y, t, size, fill, rot) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Cormorant,Georgia,serif" font-weight="700" font-size="${size}" fill="${fill || C.ink}" ${rot ? `transform="rotate(${rot} ${x} ${y})"` : ""}>${t}</text>`;
  const heart = (cx, cy, s, fill) => path(`M${cx} ${cy + s * .9}C${cx - s * 1.6} ${cy - s * .2} ${cx - s * .9} ${cy - s * 1.2} ${cx} ${cy - s * .35}C${cx + s * .9} ${cy - s * 1.2} ${cx + s * 1.6} ${cy - s * .2} ${cx} ${cy + s * .9}Z`, fill);

  const ART = {
    bas: () => box(60, 96, 50, 42, 22, C.cream, C.sage, C.creamL).s + sph(60, 58, 9, C.amber),
    orta: () => box(76, 86, 34, 30, 40, C.cream, C.sand, C.creamL).s + box(44, 98, 34, 30, 22, C.cream, C.sage, C.creamL).s + star(76, 36, 8, 4, 5, C.amber),
    ileri: () => box(86, 78, 28, 26, 62, C.cream, C.coral, C.creamL).s + box(60, 90, 28, 26, 42, C.cream, C.amber, C.creamL).s + box(34, 102, 28, 26, 22, C.cream, C.sage, C.creamL).s + star(86, 20, 10, 5, 5, C.amber),
    kendi: () => box(60, 96, 56, 44, 12, C.creamL, C.sand, C.cream).s + path("M38 78l30-26 8 9-30 26-11 3Z", C.amber) + path("M68 52l8 9", "none", C.ink, 2.6) + path("M42 88h26", "none", C.sage, 3),
    ev: () => { const b = box(60, 88, 46, 38, 32, C.cream, C.sand, C.creamL), [tb, tr, tf, tl] = b.T, ap = [(tl[0] + tr[0]) / 2, tl[1] - 26 + (tr[1] - tl[1]) / 2 - 4];
      return b.s + poly([tl, tf, ap], C.coral) + poly([tf, tr, ap], C.coralD) + poly(fq(b.R, .3, .6, 0, .62), C.amber) },
    aile: () => `${[[34, 92, 13, 26, C.sage], [60, 94, 15, 34, C.amber], [88, 92, 12, 22, C.coral]].map(([x, y, r, h, c]) => cyl(x, y, r, h, c, c) + sph(x, y - h - r * .55, r * .72, C.cream)).join("")}`,
    vucut: () => box(60, 94, 54, 40, 10, C.sand, C.sandD, C.cream).s + heart(60, 54, 17, C.coral) + path("M30 84l12-0 6-12 8 20 8-26 6 18 22 0", "none", C.ink, 2.4),
    yemek: () => cyl(52, 90, 36, 5, C.cream, C.sand) + `<path d="M22 82a30 30 0 0 1 60 0Z" fill="${C.amber}" stroke="${C.ink}" stroke-width="${sw}"/>` + sph(92, 80, 13, C.coral) + path("M92 67q4-9 9-8q-1 7-9 8", C.sage),
    giyim: () => path("M38 30l-24 16 10 16 12-8v46h48V54l12 8 10-16-24-16q-6 10-18 10t-18-10Z", C.sage) + path("M50 28q10 10 20 0", "none"),
    okul: () => box(56, 96, 52, 34, 12, C.cream, C.sage, C.creamL).s + box(60, 82, 48, 32, 12, C.cream, C.coral, C.creamL).s + box(56, 68, 52, 34, 12, C.cream, C.amber, C.creamL).s + poly([[78, 40], [106, 26], [110, 32], [82, 46]], C.amber) + poly([[106, 26], [114, 22], [110, 32]], C.coral),
    is: () => { const b = box(60, 92, 56, 40, 36, C.cream, C.amber, C.sand); return b.s + path("M46 54v-8q0-6 6-6h16q6 0 6 6v8", "none") + poly(fq(b.R, .4, .6, .45, .75), C.cream) },
    ulasim: () => { const b = box(58, 88, 74, 30, 34, C.cream, C.sage, C.creamL); return b.s + [.1, .36, .62].map(t => poly(fq(b.R, t, t + .2, .45, .82), C.sage)).join("") + poly(fq(b.R, .84, .96, .1, .6), C.sand) + cyl(44, 106, 8, 6, C.sand, C.ink) + cyl(82, 94, 8, 6, C.sand, C.ink) },
    doga: () => cyl(40, 96, 6, 22, C.brown, C.brown) + `<path d="M40 40L18 78h44Z" fill="${C.sageD}" stroke="${C.ink}" stroke-width="${sw}" stroke-linejoin="round"/>` + `<path d="M40 28L22 62h36Z" fill="${C.sage}" stroke="${C.ink}" stroke-width="${sw}" stroke-linejoin="round"/>` + `<path d="M62 100L88 52l28 48Z" fill="${C.sand}" stroke="${C.ink}" stroke-width="${sw}" stroke-linejoin="round"/><path d="M80 66l8-14 8 14-8-4Z" fill="#fff" stroke="${C.ink}" stroke-width="2"/>`,
    hayvan: () => box(60, 96, 70, 48, 8, C.sand, C.sandD, C.cream).s + [[36, 56, -18], [52, 44, -6], [70, 44, 6], [86, 56, 18]].map(([x, y, r]) => ell(x, y, 7, 10, C.amber, r)).join("") + path("M44 84q0-18 16-18t16 18q0 8-16 8t-16-8Z", C.amber),
    alisveris: () => path("M30 46h60l6 52H24Z", C.coral) + path("M44 46v-8a16 16 0 0 1 32 0v8", "none") + ell(44, 58, 3, 3, C.cream) + ell(76, 58, 3, 3, C.cream),
    teknoloji: () => poly([[40, 100], [30, 56], [70, 30], [82, 74]], C.sage) + poly([[44, 94], [36, 58], [66, 38], [76, 72]], C.cream) + path("M92 46a22 22 0 0 1 10 24", "none") + path("M100 36a34 34 0 0 1 14 42", "none") + ell(56, 62, 5, 5, C.coral),
    spor: () => sph(60, 62, 34, C.cream) + path("M26 62q34-18 68 0", "none") + path("M60 28q-14 34 0 68", "none") + path("M60 28q14 34 0 68", "none"),
    duygu: () => path("M20 30h64a12 12 0 0 1 12 12v28a12 12 0 0 1-12 12H52l-16 16V82H20a12 12 0 0 1-12-12V42a12 12 0 0 1 12-12Z", C.cream) + ell(40, 54, 4, 5, C.ink) + ell(64, 54, 4, 5, C.ink) + path("M36 68q16 12 32 0", "none") + heart(96, 90, 8, C.coral),
    toplum: () => box(32, 94, 30, 28, 56, C.cream, C.sand, C.creamL).s + box(70, 94, 34, 30, 38, C.cream, C.sage, C.creamL).s + box(98, 92, 22, 22, 26, C.cream, C.amber, C.creamL).s,
    zaman: () => cyl(60, 90, 40, 12, C.cream, C.sand) + path("M60 74v-12", "none", C.ink, 4) + path("M60 74l14 6", "none", C.ink, 4) + [0, 1, 2, 3].map(i => `<circle cx="${60 + Math.cos(i * 1.5708) * 26}" cy="${78 + Math.sin(i * 1.5708) * 13}" r="2" fill="${C.ink}"/>`).join(""),
    bilim: () => path("M48 20h24v26l24 46q4 10-6 10H30q-10 0-6-10l24-46Z", C.cream) + path("M36 78h48l12 20q2 4-4 4H28q-6 0-4-4Z", C.sage) + ell(54, 88, 4, 4, C.cream) + ell(70, 82, 3, 3, C.cream) + path("M44 20h32", "none", C.ink, 4),
    sanat: () => `<ellipse cx="60" cy="74" rx="46" ry="30" fill="${C.sand}" stroke="${C.ink}" stroke-width="${sw}"/>` + [[36, 64, C.coral], [54, 54, C.amber], [74, 54, C.sage], [90, 66, C.cream]].map(([x, y, c]) => ell(x, y, 7, 5, c)).join("") + ell(62, 84, 7, 5, C.ink) + poly([[86, 20], [106, 8], [110, 14], [92, 28]], C.amber),
    eylemler: () => path("M24 60a36 36 0 0 1 62-20", "none", C.ink, 9) + path("M24 60a36 36 0 0 1 62-20", "none", C.coral, 5) + poly([[84, 22], [98, 48], [70, 46]], C.coral) + path("M96 62a36 36 0 0 1-62 20", "none", C.ink, 9) + path("M96 62a36 36 0 0 1-62 20", "none", C.sage, 5) + poly([[36, 100], [22, 74], [50, 76]], C.sage),
    sifat: () => { const a = box(40, 92, 40, 40, 40, C.cream, C.sage, C.creamL), b = box(82, 86, 32, 32, 32, C.cream, C.amber, C.creamL); return a.s + txt(40, 70, "A", 30, C.ink, -14) + b.s + txt(84, 66, "a", 26, C.ink, -14) },
    bildik: () => cyl(60, 96, 38, 12, C.cream, C.sand) + path("M40 62l14 14 26-30", "none", C.sageD, 9) + path("M40 62l14 14 26-30", "none", C.sage, 5),
    kart: () => poly([[18, 60], [64, 36], [78, 60], [32, 84]], C.sage) + poly([[26, 56], [72, 32], [86, 56], [40, 80]], C.cream) + poly([[36, 52], [82, 28], [96, 52], [50, 76]], C.amber) + txt(66, 58, "Aa", 22, C.ink, -28),
    gorulen: () => box(60, 92, 60, 44, 10, C.sand, C.sandD, C.cream).s + `<path d="M18 56q42-34 84 0q-42 34-84 0Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="${sw}" stroke-linejoin="round"/>` + ell(60, 56, 15, 15, C.sage) + ell(60, 56, 6, 6, C.ink),
    seri: () => `<path d="M60 12q30 26 30 52a30 30 0 0 1-60 0q0-16 12-30q2 12 10 16q-4-22 8-38Z" fill="${C.coral}" stroke="${C.ink}" stroke-width="${sw}" stroke-linejoin="round"/><path d="M60 54q16 14 16 26a16 16 0 0 1-32 0q0-10 16-26Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="${sw}" stroke-linejoin="round"/>`,
    test: () => `<path d="M60 28L10 52l50 22 50-22Z" fill="${C.sage}" stroke="${C.ink}" stroke-width="${sw}" stroke-linejoin="round"/><path d="M32 62v22q28 18 56 0V62l-28 12Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="${sw}" stroke-linejoin="round"/>` + path("M104 56v26", "none", C.ink, 3) + ell(104, 86, 4, 5, C.amber),
    az: () => { const a = box(34, 94, 34, 34, 34, C.cream, C.sage, C.creamL), z = box(80, 90, 34, 34, 34, C.cream, C.coral, C.creamL); return a.s + txt(34, 72, "A", 28, C.ink, -14) + z.s + txt(80, 68, "Z", 28, C.ink, -14) + path("M52 38q16-18 32 0", "none", C.ink, 3) + poly([[84, 38], [78, 28], [92, 30]], C.amber) },
    wm: () => [[0, 0, C.sage], [1, 0, C.cream], [0, 1, C.cream], [1, 1, C.amber]].map(([i, j, c]) => { const b = box(40 + i * 40 - j * 0, 62 + j * 30 + i * 0, 34, 34, 10, c, C.sand, C.creamL); return b.s }).join(""),
    guess: () => { const b = box(60, 94, 54, 54, 40, C.cream, C.sage, C.creamL); return b.s + txt(60, 66, "?", 42, C.coralD, -14) },
    gap: () => { const a = box(32, 94, 30, 30, 30, C.cream, C.sage, C.creamL), c = box(60, 86, 30, 30, 30, C.coral, C.coralD, C.coral), d = box(88, 94, 30, 30, 30, C.cream, C.sage, C.creamL); return a.s + txt(32, 76, "G", 24, C.ink, -14) + d.s + txt(88, 76, "P", 24, C.ink, -14) + c.s },
    syn: () => path("M26 52a36 36 0 0 1 62-14", "none", C.ink, 8) + path("M26 52a36 36 0 0 1 62-14", "none", C.coral, 4) + poly([[84, 22], [98, 44], [72, 44]], C.coral) + path("M94 68a36 36 0 0 1-62 14", "none", C.ink, 8) + path("M94 68a36 36 0 0 1-62 14", "none", C.sage, 4) + poly([[36, 98], [22, 76], [48, 76]], C.sage) + ell(34, 36, 13, 10, C.sage, -20) + txt(34, 41, "a", 16, C.ink) + ell(88, 84, 13, 10, C.cream, -20) + txt(88, 89, "A", 16, C.ink),
    duel: () => path("M20 100L74 30", "none", C.ink, 11) + path("M20 100L74 30", "none", C.cream, 6) + path("M100 100L46 30", "none", C.ink, 11) + path("M100 100L46 30", "none", C.amber, 6) + poly([[70, 20], [88, 16], [78, 36]], C.sage) + poly([[50, 20], [32, 16], [42, 36]], C.coral),
    shuffle: () => path("M18 44h28q14 0 22 20t26 20h10", "none", C.ink, 8) + path("M18 44h28q14 0 22 20t26 20h10", "none", C.sage, 4) + poly([[104, 76], [116, 84], [104, 92]], C.sage) + path("M18 84h28q14 0 22-20t26-20h10", "none", C.ink, 8) + path("M18 84h28q14 0 22-20t26-20h10", "none", C.coral, 4) + poly([[104, 36], [116, 44], [104, 52]], C.coral),
    lv: () => cyl(60, 96, 40, 10, C.cream, C.sand) + cyl(60, 86, 28, 10, C.amber, C.amberD) + cyl(60, 76, 16, 10, C.sage, C.sageD),
    tac: () => path("M22 100Q60 110 98 100L100 112Q60 122 20 112Z", C.amberD) + path("M20 96L24 52L46 72L60 36L74 72L96 52L100 96Q60 108 20 96Z", C.amber) + path("M30 92Q60 100 90 92", "none", C.creamL, 2.2) + sph(24, 46, 7, C.coral) + sph(60, 30, 8.5, C.sage) + sph(96, 46, 7, C.coral) + ell(60, 92, 6, 5, C.cream) + ell(38, 94, 3.6, 3.2, C.sage) + ell(82, 94, 3.6, 3.2, C.sage) + star(104, 24, 7, 3, 4, C.creamL) + star(14, 28, 5, 2.4, 4, C.creamL),
    genel: () => box(60, 94, 54, 44, 26, C.cream, C.sage, C.creamL).s + cyl(60, 62, 14, 14, C.amber, C.amberD),
  };
  window.art = (key, o) => {
    o = o || {}; const f = ART[key] || ART.genel, id = "dt" + (++uid), burst = o.burst ? star(60, 62, 56, 42, 9, "rgba(143,179,163,.16)") : "";
    return `<svg viewBox="0 0 120 120" class="art" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="${id}" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1.15" fill="${C.coral}"/></pattern></defs>${burst}${o.shadow === false ? "" : shadow(id, 60, 104, 46, 12)}${f()}</svg>`;
  };
  window.ART_KEYS = Object.keys(ART);
})();
