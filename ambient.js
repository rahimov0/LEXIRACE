/* LexiRace – Ambiyans: kodla üretilen sakin sahneler (canvas) + sentezlenen sesler (WebAudio).
   Dosya yok, telif yok: görsel ve ses tamamen koddan gelir. API: Amb.mount(el) / Amb.unmount() / Amb.scene / Amb.setScene(id) / Amb.setSound(on) / Amb.setVol(v) / Amb.SCENES */
(function () {
  const TAU = Math.PI * 2;
  const rngf = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 } };
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (c1, c2, t) => { const a = hex(c1), b = hex(c2); return `rgb(${Math.round(lerp(a[0], b[0], t))},${Math.round(lerp(a[1], b[1], t))},${Math.round(lerp(a[2], b[2], t))})` };
  const vg = (ctx, H, stops) => { const g = ctx.createLinearGradient(0, 0, 0, H); stops.forEach(([p, c]) => g.addColorStop(p, c)); return g };
  const glow = (ctx, x, y, r, c0, c1) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c0); g.addColorStop(1, c1 || "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2) };

  /* ---- ortak çizim yardımcıları ---- */
  function ridge(ctx, W, H, base, amp, freq, seed, drift, fill) {
    ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = 0; x <= W + 6; x += 6) {
      const u = x * freq + seed + drift;
      const n = (Math.sin(u) + .5 * Math.sin(u * 2.3 + seed * 1.7) + .25 * Math.sin(u * 5.1 + seed * .3)) / 1.75;
      ctx.lineTo(x, base - amp * (.5 + .5 * n));
    }
    ctx.lineTo(W + 6, H); ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  }
  function pines(ctx, W, base, hgt, count, seed, fill, sway, t) {
    const r = rngf(seed); ctx.fillStyle = fill;
    for (let i = 0; i < count; i++) {
      const x = (i + r() * .8) / count * (W + 40) - 20, h = hgt * (.55 + r() * .6), w = h * (.22 + r() * .08), sw = Math.sin(t * .7 + i * 1.3) * sway * h * .012;
      ctx.beginPath(); const tiers = 5;
      for (let k = 0; k < tiers; k++) {
        const y0 = base - h + (h * .82) * k / tiers, y1 = base - h + (h * .82) * (k + 1.35) / tiers, ww = w * (.35 + .65 * (k + 1) / tiers);
        const ox = sw * (1 - k / tiers);
        ctx.moveTo(x + ox * 1.2, y0 - (k ? 0 : 0)); ctx.lineTo(x - ww + ox * .5, y1); ctx.lineTo(x + ww + ox * .5, y1); ctx.closePath();
      }
      ctx.rect(x - w * .06, base - h * .2, w * .12, h * .2 + 2); ctx.fill();
    }
  }
  function fogBands(ctx, W, H, t, y, n, alpha, col) {
    for (let i = 0; i < n; i++) {
      const x = ((i / n + t * (.004 + .003 * i)) % 1.4 - .2) * W, yy = y + Math.sin(t * .1 + i) * H * .015 + i * H * .02;
      glow(ctx, x, yy, W * .55, `rgba(${col},${alpha})`, `rgba(${col},0)`);
    }
  }
  function vignette(ctx, W, H, a) { const g = ctx.createRadialGradient(W / 2, H * .45, Math.min(W, H) * .25, W / 2, H / 2, Math.max(W, H) * .75); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, `rgba(0,0,0,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H) }

  /* ---- SAHNELER ---- */
  const SC = {};

  // 1) Yağmurlu kabin: pencere, çam, sis, yağmur, şömine ışığı
  SC.cabin = {
    name: "Yağmurlu Kabin", snd: { rain: .75, fire: .5 },
    prev: ["#3f5a6b", "#12161a"],
    init(W, H) {
      const r = rngf(11); this.rain = Array.from({ length: Math.round(W / 4) }, () => ({ x: r() * W * 1.2, y: r() * H, l: 8 + r() * 14, v: 380 + r() * 360, a: .12 + r() * .28 }));
      this.drops = Array.from({ length: 16 }, () => ({ x: W * (.1 + r() * .85), y: H * (.12 + r() * .55), r: 1.4 + r() * 2.6, v: 0, wait: r() * 6, tr: [] }));
      this.sparks = [];
    },
    draw(c, W, H, t, dt) {
      c.fillStyle = vg(c, H, [[0, "#2f4757"], [.35, "#5d7b8c"], [.62, "#93aab5"], [1, "#6f8791"]]); c.fillRect(0, 0, W, H);
      const hz = H * .62;
      ridge(c, W, H, hz - H * .02, H * .2, .011, 2.1, t * .02, "#7f98a6");
      fogBands(c, W, H, t, hz - H * .1, 3, .28, "200,215,222");
      ridge(c, W, H, hz + H * .02, H * .16, .016, 5.7, t * .03, "#5f7b89");
      fogBands(c, W, H, t + 9, hz - H * .02, 3, .26, "190,208,216");
      ridge(c, W, H, hz + H * .08, H * .12, .021, 8.3, 0, "#3e5963");
      pines(c, W, hz + H * .1, H * .22, 14, 7, "#2b4640", 1, t);
      pines(c, W, hz + H * .14, H * .3, 7, 3, "#1f372f", 1.4, t);
      // sağdaki büyük çam
      c.save(); c.translate(W * .78, hz + H * .11); const th = H * .62, sw = Math.sin(t * .6) * 2;
      c.fillStyle = "#1c322b"; for (let k = 0; k < 9; k++) { const y0 = -th + th * k / 9.6, y1 = -th + th * (k + 1.7) / 9.6, ww = th * (.04 + .17 * (k + 1) / 9.6); c.beginPath(); c.moveTo(sw * (1 - k / 9), y0); c.lineTo(-ww + sw * .4, y1); c.lineTo(ww + sw * .4, y1); c.closePath(); c.fill() }
      c.fillRect(-th * .012, -th * .1, th * .024, th * .1); c.restore();
      fogBands(c, W, H, t + 20, hz + H * .06, 3, .22, "205,220,226");
      // yağmur
      c.lineWidth = 1; for (const p of this.rain) {
        p.y += p.v * dt; p.x -= p.v * dt * .12; if (p.y > H * .78) { p.y = -p.l; p.x = Math.random() * W * 1.2 }
        c.strokeStyle = `rgba(205,222,235,${p.a})`; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x + p.l * .12, p.y + p.l); c.stroke();
      }
      // oda: zemin
      const fy = H * .73; c.fillStyle = vg(c, H, [[0, "#000"], [.72, "#2a1c13"], [1, "#0f0a07"]]); c.fillRect(0, fy, W, H - fy);
      c.strokeStyle = "rgba(0,0,0,.45)"; c.lineWidth = 1; for (let i = -6; i <= 14; i++) { c.beginPath(); c.moveTo(W * .5 + (i - 4) * W * .02, fy); c.lineTo(W * .5 + (i - 4) * W * .22, H); c.stroke() }
      for (let k = 1; k < 6; k++) { const y = fy + (H - fy) * Math.pow(k / 6, 1.7); c.strokeStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke() }
      // halı
      c.save(); c.translate(W * .46, H * .86); c.scale(1, .26); const rg = c.createRadialGradient(0, 0, W * .02, 0, 0, W * .34); rg.addColorStop(0, "#5a6a55"); rg.addColorStop(.85, "#46533f"); rg.addColorStop(1, "#2c3427"); c.fillStyle = rg; c.beginPath(); c.arc(0, 0, W * .34, 0, TAU); c.fill(); c.restore();
      // pencere çerçevesi
      c.fillStyle = "#0a0b0c"; c.fillRect(0, 0, W * .075, H * .76); c.fillRect(W * .995, 0, W * .01, H * .76);
      c.fillRect(W * .5, H * .1, W * .034, H * .64); c.fillRect(0, H * .72, W, H * .035);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, H * .1); c.quadraticCurveTo(W / 2, H * .015, 0, H * .1); c.closePath(); c.fill();
      c.fillRect(W * .075, H * .105, W * .45, H * .014);
      // camdaki damlalar
      for (const d of this.drops) {
        d.wait -= dt; if (d.wait <= 0) { d.v = 22 + Math.random() * 30; d.wait = 1 + Math.random() * 5 } if (d.v > 0) { d.y += d.v * dt; d.v *= .985; d.tr.push([d.x, d.y]); if (d.tr.length > 18) d.tr.shift(); if (d.v < 2) d.v = 0 }
        if (d.y > H * .7) { d.y = H * (.12 + Math.random() * .3); d.x = W * (.1 + Math.random() * .85); d.tr = [] }
        if (d.tr.length > 1) { c.strokeStyle = "rgba(215,230,240,.16)"; c.lineWidth = d.r * .7; c.beginPath(); c.moveTo(d.tr[0][0], d.tr[0][1]); d.tr.forEach(p => c.lineTo(p[0], p[1])); c.stroke() }
        c.fillStyle = "rgba(225,238,248,.30)"; c.beginPath(); c.ellipse(d.x, d.y, d.r, d.r * 1.25, 0, 0, TAU); c.fill();
        c.fillStyle = "rgba(255,255,255,.55)"; c.beginPath(); c.arc(d.x - d.r * .3, d.y - d.r * .4, d.r * .35, 0, TAU); c.fill();
      }
      // şömine / soba
      const sx = 0, sy = H * .57, sw2 = W * .16, sh = H * .21;
      c.fillStyle = "#0d0b0a"; c.fillRect(sx, sy, sw2, sh); c.fillStyle = "#171210"; c.fillRect(sx, sy, sw2, sh * .08);
      const fl = .75 + .25 * (Math.sin(t * 9) * .5 + Math.sin(t * 15.3 + 1) * .3 + Math.sin(t * 3.1) * .2);
      c.fillStyle = "#1a0b04"; c.fillRect(sx + sw2 * .14, sy + sh * .3, sw2 * .62, sh * .52);
      for (let i = 0; i < 4; i++) {
        const fx = sx + sw2 * (.26 + i * .14), fh = sh * (.2 + .22 * (.5 + .5 * Math.sin(t * (6 + i * 2.3) + i * 2))), fw = sw2 * .07;
        const g = c.createLinearGradient(0, sy + sh * .8, 0, sy + sh * .8 - fh); g.addColorStop(0, "#ffcf6a"); g.addColorStop(.5, "#ff8a2a"); g.addColorStop(1, "rgba(255,70,10,0)");
        c.fillStyle = g; c.beginPath(); c.moveTo(fx - fw, sy + sh * .8); c.quadraticCurveTo(fx - fw * .2, sy + sh * .8 - fh * .6, fx + Math.sin(t * 7 + i) * fw * .5, sy + sh * .8 - fh); c.quadraticCurveTo(fx + fw * .2, sy + sh * .8 - fh * .5, fx + fw, sy + sh * .8); c.fill();
      }
      c.globalCompositeOperation = "lighter"; glow(c, W * .1, H * .7, W * .62, `rgba(255,140,50,${.2 * fl})`, "rgba(255,120,30,0)"); glow(c, W * .08, H * .66, W * .24, `rgba(255,190,100,${.22 * fl})`, "rgba(255,150,60,0)");
      // kıvılcım
      if (Math.random() < dt * 2.2) this.sparks.push({ x: sx + sw2 * (.3 + Math.random() * .4), y: sy + sh * .35, vx: (Math.random() - .5) * 8, vy: -(10 + Math.random() * 16), life: 1 });
      this.sparks = this.sparks.filter(p => (p.life -= dt * .55) > 0); for (const p of this.sparks) { p.x += p.vx * dt; p.y += p.vy * dt; c.fillStyle = `rgba(255,190,90,${p.life * .7})`; c.fillRect(p.x, p.y, 1.5, 1.5) }
      c.globalCompositeOperation = "source-over";
      // mum
      const cx = W * .33, cy = H * .745, cf = .8 + .2 * Math.sin(t * 11 + 2); c.fillStyle = "#cfb88f"; c.fillRect(cx - 2.5, cy - 6, 5, 8); c.globalCompositeOperation = "lighter"; glow(c, cx, cy - 9, W * .09, `rgba(255,200,110,${.5 * cf})`, "rgba(255,160,60,0)"); c.globalCompositeOperation = "source-over";
      vignette(c, W, H, .42);
    },
  };

  // 2) Okyanus
  SC.ocean = {
    name: "Okyanus", snd: { waves: .85, wind: .12 },
    prev: ["#e7a273", "#164252"],
    init(W, H) { const r = rngf(5); this.sp = Array.from({ length: 70 }, () => ({ x: .5 + (r() - .5) * .3, y: r(), ph: r() * TAU, s: .6 + r() * 1.6 })); this.birds = [{ x: .2, y: .18, v: .012 }, { x: .62, y: .12, v: .009 }]; },
    draw(c, W, H, t, dt) {
      const hz = H * .47;
      c.fillStyle = vg(c, hz, [[0, "#26405d"], [.45, "#7a6f8f"], [.8, "#e29a78"], [1, "#f7c98f"]]); c.fillRect(0, 0, W, hz + 2);
      for (let i = 0; i < 4; i++) { const y = hz * (.25 + i * .17), x = ((t * (.006 + i * .002) + i * .27) % 1.5 - .25) * W; c.fillStyle = `rgba(255,190,150,${.16 - i * .02})`; c.beginPath(); c.ellipse(x, y, W * (.35 - i * .03), H * .012, 0, 0, TAU); c.fill() }
      c.globalCompositeOperation = "lighter"; glow(c, W * .5, hz, W * .65, "rgba(255,190,120,.55)", "rgba(255,140,90,0)"); glow(c, W * .5, hz - 2, W * .14, "rgba(255,240,200,.9)", "rgba(255,210,150,0)"); c.globalCompositeOperation = "source-over";
      c.fillStyle = vg(c, H, [[0, "#000"], [.47, "#e8a87c"], [.52, "#4a8a96"], [.75, "#1f5362"], [1, "#0b2a36"]]); c.fillRect(0, hz, W, H - hz);
      const N = 9;
      for (let i = 0; i < N; i++) {
        const p = i / (N - 1), y0 = hz + (H - hz) * Math.pow(p, 1.7) + 2, amp = lerp(1.2, H * .035, p), fq = lerp(.045, .012, p), sp = lerp(.5, 1.5, p) * t;
        c.beginPath(); c.moveTo(0, H);
        for (let x = 0; x <= W + 5; x += 5) c.lineTo(x, y0 + Math.sin(x * fq + sp + i * 2) * amp + Math.sin(x * fq * 2.3 - sp * 1.3 + i) * amp * .45);
        c.lineTo(W + 5, H); c.closePath(); c.fillStyle = mix("#3f8392", "#0a2833", p * .95 + .02); c.globalAlpha = .93; c.fill(); c.globalAlpha = 1;
        c.strokeStyle = `rgba(255,236,215,${.1 + p * .22})`; c.lineWidth = .8 + p * 1.6; c.beginPath();
        for (let x = 0; x <= W + 5; x += 5) { const y = y0 + Math.sin(x * fq + sp + i * 2) * amp + Math.sin(x * fq * 2.3 - sp * 1.3 + i) * amp * .45; x ? c.lineTo(x, y) : c.moveTo(x, y) } c.stroke();
      }
      c.globalCompositeOperation = "lighter";
      for (const s of this.sp) { const y = hz + (H - hz) * Math.pow(s.y, 1.5) * .8, sp2 = (.5 + .5 * Math.sin(t * s.s + s.ph)), spread = lerp(.04, .16, s.y); c.fillStyle = `rgba(255,222,170,${sp2 * .55 * (1 - s.y * .5)})`; c.fillRect(W * (.5 + (s.x - .5) * spread * 4), y, 1 + s.y * 5, 1) }
      c.globalCompositeOperation = "source-over";
      c.strokeStyle = "rgba(30,34,48,.7)"; c.lineWidth = 1.4; for (const b of this.birds) { b.x += b.v * dt; if (b.x > 1.1) b.x = -.1; const x = b.x * W, y = b.y * H + Math.sin(t * .5 + b.x * 6) * 4, f = Math.sin(t * 5 + b.x * 20) * 3; c.beginPath(); c.moveTo(x - 7, y + f); c.quadraticCurveTo(x - 3, y - 3, x, y); c.quadraticCurveTo(x + 3, y - 3, x + 7, y + f); c.stroke() }
      vignette(c, W, H, .3);
    },
  };

  // 3) Rüzgâr: çayır, bulut, savrulan tohumlar
  SC.wind = {
    name: "Rüzgâr", snd: { wind: .85, birds: .0 },
    prev: ["#9ccbe8", "#3b7a45"],
    init(W, H) {
      const r = rngf(23); this.cl = Array.from({ length: 7 }, () => ({ x: r() * 1.4 - .2, y: .06 + r() * .32, s: .12 + r() * .16, v: .004 + r() * .008, a: .55 + r() * .35 }));
      this.gr = Array.from({ length: Math.round(W / 3.2) }, () => ({ x: r() * W, y: H * (.8 + r() * .22), l: H * (.05 + r() * .08), c: r(), ph: r() * TAU }));
      this.seeds = Array.from({ length: 38 }, () => ({ x: r() * W, y: H * (.25 + r() * .6), s: .8 + r() * 1.6, v: 25 + r() * 40, ph: r() * TAU }));
    },
    draw(c, W, H, t, dt) {
      c.fillStyle = vg(c, H, [[0, "#6fb0e0"], [.5, "#b8dcf0"], [.75, "#e6f3f2"], [1, "#cfe6c4"]]); c.fillRect(0, 0, W, H);
      glow(c, W * .8, H * .1, W * .5, "rgba(255,252,235,.55)", "rgba(255,252,235,0)");
      for (const k of this.cl) {
        k.x += k.v * dt; if (k.x > 1.25) k.x = -.3; const x = k.x * W, y = k.y * H, s = k.s * W;
        for (let i = 0; i < 6; i++) { const ox = (i - 2.5) * s * .22, oy = Math.sin(i * 1.7) * s * .05, rr = s * (.16 + .07 * Math.sin(i * 2.1 + 1)); glow(c, x + ox, y + oy, rr * 1.5, `rgba(255,255,255,${k.a * .55})`, "rgba(255,255,255,0)") }
      }
      ridge(c, W, H, H * .62, H * .1, .008, 1.3, t * .01, "#9cc58f"); ridge(c, W, H, H * .7, H * .1, .011, 4.1, 0, "#6fa564"); ridge(c, W, H, H * .78, H * .09, .014, 6.6, 0, "#44854a");
      const gust = .5 + .5 * Math.sin(t * .35) * Math.sin(t * .13 + 1);
      c.lineWidth = 1.4; c.lineCap = "round";
      for (const b of this.gr) {
        const sw = (Math.sin(t * 1.6 + b.x * .02 + b.ph * .3) * .6 + gust * 1.3) * b.l * .42; c.strokeStyle = mix("#2d6b38", "#8cc062", b.c * .8);
        c.beginPath(); c.moveTo(b.x, b.y + b.l * .5); c.quadraticCurveTo(b.x + sw * .35, b.y - b.l * .1, b.x + sw, b.y - b.l * .55); c.stroke();
      }
      for (const s of this.seeds) {
        s.x += (s.v * (.6 + gust * 1.2)) * dt; if (s.x > W + 10) { s.x = -10; s.y = H * (.25 + Math.random() * .6) }
        const y = s.y + Math.sin(t * 1.2 + s.ph) * 10; c.fillStyle = "rgba(255,255,255,.75)"; c.beginPath(); c.arc(s.x, y, s.s, 0, TAU); c.fill(); c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = .6; c.beginPath(); c.moveTo(s.x, y); c.lineTo(s.x - 6 * (.5 + gust), y + 2); c.stroke();
      }
      vignette(c, W, H, .22);
    },
  };

  // 4) Gece ormanı: yıldız, ay, ateş böcekleri, cırcır böcekleri
  SC.night = {
    name: "Gece Ormanı", snd: { crickets: .8, wind: .25 },
    prev: ["#0d1a32", "#0a1f24"],
    init(W, H) {
      const r = rngf(41); this.st = Array.from({ length: 110 }, () => ({ x: r() * W, y: r() * H * .5, s: .4 + r() * 1.1, ph: r() * TAU, f: .6 + r() * 2 }));
      this.ff = Array.from({ length: 26 }, () => ({ x: r() * W, y: H * (.45 + r() * .45), vx: 0, vy: 0, ph: r() * TAU, f: .3 + r() * .5, sd: r() * 100 }));
    },
    draw(c, W, H, t, dt) {
      c.fillStyle = vg(c, H, [[0, "#050a18"], [.4, "#0f2038"], [.7, "#173b47"], [1, "#0a1c20"]]); c.fillRect(0, 0, W, H);
      for (const s of this.st) { c.fillStyle = `rgba(230,240,255,${.25 + .55 * (.5 + .5 * Math.sin(t * s.f + s.ph))})`; c.fillRect(s.x, s.y, s.s, s.s) }
      const mx = W * .72, my = H * .17, mr = W * .075; c.globalCompositeOperation = "lighter"; glow(c, mx, my, mr * 5, "rgba(170,200,255,.28)", "rgba(120,160,255,0)"); c.globalCompositeOperation = "source-over";
      c.fillStyle = "#e8eefc"; c.beginPath(); c.arc(mx, my, mr, 0, TAU); c.fill(); c.fillStyle = "rgba(150,165,200,.35)"; c.beginPath(); c.arc(mx - mr * .3, my - mr * .1, mr * .22, 0, TAU); c.arc(mx + mr * .25, my + mr * .3, mr * .16, 0, TAU); c.fill();
      ridge(c, W, H, H * .6, H * .16, .009, 2.2, t * .008, "#16313f"); fogBands(c, W, H, t, H * .56, 3, .1, "140,170,200");
      pines(c, W, H * .76, H * .2, 16, 8, "#0d2229", .8, t); fogBands(c, W, H, t + 7, H * .66, 3, .09, "130,165,190");
      pines(c, W, H * .88, H * .3, 9, 5, "#08161b", 1.2, t); ridge(c, W, H, H * .92, H * .06, .02, 9, 0, "#050e11");
      c.globalCompositeOperation = "lighter";
      for (const f of this.ff) {
        const a = Math.sin(t * f.f + f.sd) * 40, b = Math.cos(t * f.f * .8 + f.sd * 1.7) * 28; f.x += (a * dt) + Math.sin(t * .3 + f.sd) * 5 * dt; f.y += (b * dt * .6); if (f.x < -20) f.x = W + 10; if (f.x > W + 20) f.x = -10; f.y = clamp(f.y, H * .35, H * .95);
        const p = Math.pow(.5 + .5 * Math.sin(t * (1.1 + f.f) + f.ph), 2); glow(c, f.x, f.y, 11, `rgba(190,255,120,${.7 * p})`, "rgba(120,255,80,0)"); c.fillStyle = `rgba(240,255,200,${p})`; c.fillRect(f.x - .6, f.y - .6, 1.4, 1.4);
      }
      c.globalCompositeOperation = "source-over"; vignette(c, W, H, .5);
    },
  };

  // 5a) Mum Işığı: karanlık odada titreyen mumlar, ışık huzmesinde yükselen toz
  SC.candle = {
    name: "Mum Işığı", snd: { fire: .22, hum: .4 }, prem: 1,
    prev: ["#3a2415", "#0d0805"],
    init(W, H) {
      const r = rngf(77);
      this.motes = Array.from({ length: 70 }, () => ({ x: W * (.15 + r() * .7), y: H * (.2 + r() * .6), s: .5 + r() * 1.5, vy: 4 + r() * 9, ph: r() * TAU, a: .25 + r() * .5 }));
      this.bok = Array.from({ length: 9 }, () => ({ x: r(), y: .08 + r() * .38, r: .035 + r() * .06, a: .05 + r() * .09, v: .002 + r() * .004, ph: r() * TAU }));
    },
    draw(c, W, H, t, dt) {
      c.fillStyle = vg(c, H, [[0, "#1d120a"], [.5, "#2a1a0e"], [1, "#0b0705"]]); c.fillRect(0, 0, W, H);
      c.globalCompositeOperation = "lighter";
      this.bok.forEach(b => { const x = ((b.x + t * b.v) % 1.2 - .1) * W, y = b.y * H + Math.sin(t * .2 + b.ph) * 6; glow(c, x, y, b.r * W * 2.2, `rgba(255,170,80,${b.a * (.7 + .3 * Math.sin(t * .6 + b.ph))})`, "rgba(255,150,60,0)") });
      c.globalCompositeOperation = "source-over";
      const tb = H * .86; c.fillStyle = vg(c, H, [[.86, "#1b110a"], [.88, "#2c1b10"], [1, "#0e0805"]]); c.fillRect(0, tb, W, H - tb);
      const fl = (seed, sp) => 1 + .055 * Math.sin(t * 9 * sp + seed) + .035 * Math.sin(t * 17.3 * sp + seed * 2.1) + .025 * Math.sin(t * 3.1 * sp + seed * .7);
      const cs = [[.5, tb - H * .01, H * .12, W * .07, 1.0, 3], [.2, tb - H * .05, H * .075, W * .048, .8, 8], [.8, tb - H * .035, H * .095, W * .056, .9, 5]];
      cs.slice().sort((a, b) => a[1] - b[1]).forEach(([fx, by, h, w, sc, sd]) => {
        const x = fx * W, f = fl(sd, 1), fy = by - h - w * .5 * sc * .55;
        c.globalCompositeOperation = "lighter"; glow(c, x, fy, W * (.62 * sc) * f, `rgba(255,160,70,${.36 * f})`, "rgba(255,120,40,0)"); glow(c, x, by + 2, W * .3 * sc, `rgba(255,150,60,${.2 * f})`, "rgba(255,120,40,0)"); c.globalCompositeOperation = "source-over";
        const g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, "#b89868"); g.addColorStop(.5 + .1 * Math.sin(t * 2 + sd) * 0, "#f1dfb9"); g.addColorStop(1, "#a88858");
        c.fillStyle = g; c.beginPath(); c.moveTo(x - w * .5, by); c.lineTo(x - w * .5, by - h); c.quadraticCurveTo(x, by - h - w * .16, x + w * .5, by - h); c.lineTo(x + w * .5, by); c.ellipse(x, by, w * .5, w * .13, 0, 0, Math.PI); c.fill();
        c.fillStyle = `rgba(255,200,120,${.35 * f})`; c.beginPath(); c.ellipse(x, by - h, w * .46, w * .11, 0, 0, TAU); c.fill();
        c.strokeStyle = "#2a1a10"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, by - h); c.lineTo(x + Math.sin(t * 1.3 + sd) * .6, by - h - w * .18); c.stroke();
        const fh = w * 1.1 * sc * f, fw = w * .34, sway = Math.sin(t * 2.2 + sd) * fw * .22 + Math.sin(t * 6.1 + sd) * fw * .08, ty = by - h - w * .15;
        c.globalCompositeOperation = "lighter";
        let fg = c.createRadialGradient(x, ty - fh * .35, 0, x, ty - fh * .35, fh * .8); fg.addColorStop(0, "rgba(255,230,160,.95)"); fg.addColorStop(.45, "rgba(255,160,60,.7)"); fg.addColorStop(1, "rgba(255,90,20,0)");
        c.fillStyle = fg; c.beginPath(); c.moveTo(x, ty); c.bezierCurveTo(x - fw * 1.1, ty - fh * .35, x - fw * .5 + sway, ty - fh * .8, x + sway * 1.5, ty - fh); c.bezierCurveTo(x + fw * .5 + sway, ty - fh * .8, x + fw * 1.1, ty - fh * .35, x, ty); c.fill();
        fg = c.createRadialGradient(x, ty - fh * .12, 0, x, ty - fh * .12, fh * .3); fg.addColorStop(0, "rgba(120,170,255,.55)"); fg.addColorStop(1, "rgba(120,170,255,0)"); c.fillStyle = fg; c.beginPath(); c.arc(x, ty - fh * .12, fh * .3, 0, TAU); c.fill();
        c.globalCompositeOperation = "source-over";
      });
      c.globalCompositeOperation = "lighter";
      this.motes.forEach(m => { m.y -= m.vy * dt; m.x += Math.sin(t * .6 + m.ph) * 4 * dt; if (m.y < H * .12) { m.y = H * (.62 + Math.random() * .1); m.x = W * (.2 + Math.random() * .6) } const d = Math.abs(m.x - W * .5) / (W * .45), a = m.a * clamp(1 - d, 0, 1) * (.6 + .4 * Math.sin(t * 1.4 + m.ph)); c.fillStyle = `rgba(255,205,140,${a})`; c.beginPath(); c.arc(m.x, m.y, m.s, 0, TAU); c.fill() });
      c.globalCompositeOperation = "source-over"; vignette(c, W, H, .55);
    },
  };

  // 5b) Karlı Gece: ay ışığı, çamlar, üç katmanlı kar yağışı
  SC.snow = {
    name: "Karlı Gece", snd: { wind: .4, hum: .5 }, prem: 1,
    prev: ["#2b3f66", "#0c1424"],
    init(W, H) {
      const r = rngf(91);
      this.fl = Array.from({ length: 130 }, () => { const z = r(); return { x: r() * W, y: r() * H, z, s: .6 + z * 2.2, v: 14 + z * 46, ph: r() * TAU } });
      this.st = Array.from({ length: 70 }, () => ({ x: r() * W, y: r() * H * .45, s: .4 + r() * .9, ph: r() * TAU }));
    },
    firs(c, W, base, hgt, n, seed, col, t) {
      const r = rngf(seed); c.fillStyle = col;
      for (let i = 0; i < n; i++) {
        const x = (i + .2 + r() * .6) / n * (W + 30) - 15, h = hgt * (.6 + r() * .5), w = h * .3, sw = Math.sin(t * .6 + i * 1.7) * h * .012;
        c.fillRect(x - w * .06, base - h * .12, w * .12, h * .14);
        for (let k = 0; k < 4; k++) { const y0 = base - h + h * .86 * k / 4, y1 = base - h + h * .86 * (k + 1.5) / 4, ww = w * (.4 + .6 * (k + 1) / 4), ox = sw * (1 - k / 4); c.beginPath(); c.moveTo(x + ox, y0); c.lineTo(x - ww + ox * .5, y1); c.lineTo(x + ww + ox * .5, y1); c.closePath(); c.fill() }
      }
    },
    draw(c, W, H, t, dt) {
      c.fillStyle = vg(c, H, [[0, "#0d1730"], [.45, "#27406a"], [.72, "#5b7aa3"], [1, "#9db6d0"]]); c.fillRect(0, 0, W, H);
      this.st.forEach(s => { c.fillStyle = `rgba(255,255,255,${.35 + .35 * Math.sin(t * 1.2 + s.ph)})`; c.fillRect(s.x, s.y, s.s, s.s) });
      c.globalCompositeOperation = "lighter"; glow(c, W * .72, H * .2, W * .5, "rgba(190,215,255,.28)", "rgba(190,215,255,0)"); glow(c, W * .72, H * .2, W * .09, "rgba(255,255,255,.95)", "rgba(220,235,255,0)"); c.globalCompositeOperation = "source-over";
      ridge(c, W, H, H * .66, H * .14, .012, 3.3, 0, "#425f88");
      this.firs(c, W, H * .74, H * .2, 11, 4, "#1f3556", t);
      fogBands(c, W, H, t, H * .62, 2, .18, "180,200,230");
      ridge(c, W, H, H * .8, H * .1, .02, 6.1, 0, "#6f8bb0");
      this.firs(c, W, H * .88, H * .3, 6, 12, "#0f1b33", t);
      c.fillStyle = vg(c, H, [[.82, "#e8f0f9"], [1, "#b9cde3"]]); c.beginPath(); c.moveTo(0, H); c.lineTo(0, H * .86); c.quadraticCurveTo(W * .5, H * .8, W, H * .87); c.lineTo(W, H); c.fill();
      c.fillStyle = "#fff"; this.fl.forEach(f => { f.y += f.v * dt; f.x += Math.sin(t * .8 + f.ph) * (6 + f.z * 12) * dt + 4 * dt; if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W } if (f.x > W + 4) f.x = -4; c.globalAlpha = .35 + f.z * .55; c.beginPath(); c.arc(f.x, f.y, f.s, 0, TAU); c.fill() });
      c.globalAlpha = 1; vignette(c, W, H, .4);
    },
  };

  // 5) Sessiz: sadece yumuşak degrade
  SC.calm = {
    name: "Sessiz", snd: {}, prev: ["#2a2622", "#14110f"],
    init() { }, draw(c, W, H, t) { c.fillStyle = vg(c, H, [[0, "#2c2723"], [1, "#12100e"]]); c.fillRect(0, 0, W, H); glow(c, W * (.5 + .12 * Math.sin(t * .1)), H * .4, W * .8, "rgba(212,154,78,.13)", "rgba(212,154,78,0)") },
  };

  /* ---- SES (WebAudio ile sentez) ---- */
  const Snd = { ctx: null, master: null, buf: null, grp: null, on: false, vol: .5 };
  function noiseBuf(ctx, type) {
    const n = ctx.sampleRate * 4, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let l = 0, b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      if (type === "white") d[i] = w;
      else if (type === "brown") { l = (l + .02 * w) / 1.02; d[i] = l * 3.5 }
      else { b0 = .99886 * b0 + w * .0555179; b1 = .99332 * b1 + w * .0750759; b2 = .969 * b2 + w * .153852; b3 = .8665 * b3 + w * .3104856; b4 = .55 * b4 + w * .5329522; b5 = -.7616 * b5 - w * .016898; d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * .5362) * .11; b6 = w * .115926 }
    }
    // dikişsiz döngü için uçları birleştir
    const f = 2000; for (let i = 0; i < f; i++) { const k = i / f; d[n - f + i] = d[n - f + i] * (1 - k) + d[i] * k } return b;
  }
  function ensureCtx() {
    if (Snd.ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    try { Snd.ctx = new AC() } catch (e) { return false }
    Snd.master = Snd.ctx.createGain(); Snd.master.gain.value = 0; Snd.master.connect(Snd.ctx.destination);
    Snd.buf = { white: noiseBuf(Snd.ctx, "white"), pink: noiseBuf(Snd.ctx, "pink"), brown: noiseBuf(Snd.ctx, "brown") };
    return true;
  }
  const loopSrc = (type) => { const s = Snd.ctx.createBufferSource(); s.buffer = Snd.buf[type]; s.loop = true; s.loopStart = 0; s.loopEnd = s.buffer.duration - .05; s.start(0, Math.random() * 2); return s };
  const lfo = (f, depth, target, type) => { const o = Snd.ctx.createOscillator(), g = Snd.ctx.createGain(); o.type = type || "sine"; o.frequency.value = f; g.gain.value = depth; o.connect(g); g.connect(target); o.start(); return o };
  function burst(out, when, dur, freq, q, vol) {
    const ctx = Snd.ctx, s = ctx.createBufferSource(); s.buffer = Snd.buf.white; const f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(vol, when + .004); g.gain.exponentialRampToValueAtTime(.0001, when + dur);
    s.connect(f); f.connect(g); g.connect(out); s.start(when, Math.random() * 3, dur + .02);
  }
  const LAYERS = {
    rain(out, v, nodes) {
      const a = loopSrc("pink"), hp = Snd.ctx.createBiquadFilter(), lp = Snd.ctx.createBiquadFilter(), g = Snd.ctx.createGain(); hp.type = "highpass"; hp.frequency.value = 650; lp.type = "lowpass"; lp.frequency.value = 7000; g.gain.value = .55 * v;
      a.connect(hp); hp.connect(lp); lp.connect(g); g.connect(out); lfo(.09, .08 * v, g.gain);
      const b = loopSrc("brown"), g2 = Snd.ctx.createGain(), lp2 = Snd.ctx.createBiquadFilter(); lp2.type = "lowpass"; lp2.frequency.value = 500; g2.gain.value = .22 * v; b.connect(lp2); lp2.connect(g2); g2.connect(out);
      const T = setInterval(() => { if (!Snd.ctx) return; const now = Snd.ctx.currentTime; for (let i = 0; i < 3; i++) burst(out, now + Math.random() * .5, .035, 2400 + Math.random() * 3200, 2, (.02 + Math.random() * .035) * v) }, 500);
      nodes.push(a, b, { stop() { clearInterval(T) } });
    },
    fire(out, v, nodes) {
      const a = loopSrc("brown"), lp = Snd.ctx.createBiquadFilter(), g = Snd.ctx.createGain(); lp.type = "lowpass"; lp.frequency.value = 420; g.gain.value = .5 * v; a.connect(lp); lp.connect(g); g.connect(out); lfo(.4, .15 * v, g.gain);
      const b = loopSrc("pink"), bp = Snd.ctx.createBiquadFilter(), g2 = Snd.ctx.createGain(); bp.type = "bandpass"; bp.frequency.value = 900; bp.Q.value = .5; g2.gain.value = .05 * v; b.connect(bp); bp.connect(g2); g2.connect(out); lfo(.7, .03 * v, g2.gain);
      let alive = true, to; const tick = () => { if (!alive || !Snd.ctx) return; const now = Snd.ctx.currentTime, n = 1 + (Math.random() < .35 ? 2 : 0); for (let i = 0; i < n; i++) burst(out, now + i * .03 * Math.random(), .02 + Math.random() * .05, 1200 + Math.random() * 3600, 1.5 + Math.random() * 3, (.05 + Math.random() * .22) * v); if (Math.random() < .08) burst(out, now, .12, 300 + Math.random() * 400, 1, .3 * v); to = setTimeout(tick, 60 + Math.random() * 380) }; tick();
      nodes.push(a, b, { stop() { alive = false; clearTimeout(to) } });
    },
    waves(out, v, nodes) {
      const a = loopSrc("brown"), lp = Snd.ctx.createBiquadFilter(), g = Snd.ctx.createGain(); lp.type = "lowpass"; lp.frequency.value = 700; lp.Q.value = .4; g.gain.value = .32 * v; a.connect(lp); lp.connect(g); g.connect(out);
      nodes.push(a, lfo(.11, 520, lp.frequency), lfo(.11, .24 * v, g.gain));
      const b = loopSrc("pink"), hp = Snd.ctx.createBiquadFilter(), g2 = Snd.ctx.createGain(); hp.type = "highpass"; hp.frequency.value = 1800; g2.gain.value = .06 * v; b.connect(hp); hp.connect(g2); g2.connect(out); nodes.push(b, lfo(.11, .05 * v, g2.gain, "sine"));
    },
    wind(out, v, nodes) {
      const a = loopSrc("pink"), bp = Snd.ctx.createBiquadFilter(), g = Snd.ctx.createGain(); bp.type = "bandpass"; bp.frequency.value = 520; bp.Q.value = .8; g.gain.value = .75 * v; a.connect(bp); bp.connect(g); g.connect(out);
      nodes.push(a, lfo(.07, 260, bp.frequency), lfo(.13, 190, bp.frequency), lfo(.09, .35 * v, g.gain));
    },
    crickets(out, v, nodes) {
      let alive = true, to; const chirp = (when, f) => { const ctx = Snd.ctx, o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(0, when); for (let i = 0; i < 3; i++) { const t0 = when + i * .075; g.gain.linearRampToValueAtTime(.17 * v, t0 + .012); g.gain.linearRampToValueAtTime(0, t0 + .06) } o.connect(g); g.connect(out); o.start(when); o.stop(when + .3) };
      const tick = () => { if (!alive || !Snd.ctx) return; const now = Snd.ctx.currentTime; chirp(now, 4200 + Math.random() * 500); if (Math.random() < .6) chirp(now + .02 + Math.random() * .2, 3600 + Math.random() * 500); to = setTimeout(tick, 380 + Math.random() * 900) }; tick();
      nodes.push({ stop() { alive = false; clearTimeout(to) } });
    },
    hum(out, v, nodes) {
      const ctx = Snd.ctx, lp = ctx.createBiquadFilter(), g = ctx.createGain(); lp.type = "lowpass"; lp.frequency.value = 520; g.gain.value = .18 * v; lp.connect(g); g.connect(out);
      [[110, 0], [164.81, 4], [220, -3], [277.18, 5], [329.63, -5]].forEach(([f, d], i) => {
        const o = ctx.createOscillator(), og = ctx.createGain(); o.type = i % 2 ? "sine" : "triangle"; o.frequency.value = f; o.detune.value = d; og.gain.value = i < 3 ? .5 : .2; o.connect(og); og.connect(lp); o.start(); nodes.push(o, lfo(.045 + i * .013, .22, og.gain));
      });
      nodes.push(lfo(.03, 160, lp.frequency));
    },
    birds() { },
  };
  function buildGroup(scene) {
    const ctx = Snd.ctx, g = ctx.createGain(); g.gain.value = 0; g.connect(Snd.master); const nodes = [];
    Object.keys(scene.snd || {}).forEach(k => { const v = scene.snd[k]; if (v > 0 && LAYERS[k]) { try { LAYERS[k](g, v, nodes) } catch (e) { } } });
    g.gain.setTargetAtTime(1, ctx.currentTime, .9); return { g, nodes };
  }
  function killGroup(grp) { if (!grp || !Snd.ctx) return; const ctx = Snd.ctx; grp.g.gain.setTargetAtTime(0, ctx.currentTime, .5); setTimeout(() => { grp.nodes.forEach(n => { try { n.stop && n.stop() } catch (e) { } }); try { grp.g.disconnect() } catch (e) { } }, 2200) }
  function applySound() {
    if (!Snd.ctx) return; const ctx = Snd.ctx;
    if (Snd.on && !Snd.muted && Amb.scene) {
      if (ctx.state === "suspended") ctx.resume().catch(() => { });
      if (Snd.grpId !== Amb.scene) { killGroup(Snd.grp); Snd.grp = buildGroup(SC[Amb.scene]); Snd.grpId = Amb.scene }
      Snd.master.gain.setTargetAtTime(Snd.vol * .55 * (Snd.duck == null ? 1 : Snd.duck), ctx.currentTime, .6);
    } else {
      Snd.master.gain.setTargetAtTime(0, ctx.currentTime, .4);
      const gp = Snd.grp; Snd.grp = null; Snd.grpId = null; if (gp) setTimeout(() => killGroup(gp), 1200);
    }
  }

  /* ---- Kontrol ---- */
  const Amb = {
    SCENES: ["cabin", "candle", "snow", "ocean", "wind", "night", "calm"].filter(id => SC[id]).map(id => ({ id, name: SC[id].name, prev: SC[id].prev, sound: Object.keys(SC[id].snd).length > 0, prem: !!SC[id].prem || !(id === "cabin" || id === "calm") })),
    scene: "cabin", cv: null, raf: 0, last: 0, t: 0, el: null, W: 0, H: 0, running: false,
    load() { try { const j = JSON.parse(localStorage.getItem("lx_amb") || "{}"); if (j.scene && SC[j.scene]) this.scene = j.scene; if (typeof j.vol === "number") Snd.vol = clamp(j.vol, 0, 1); this.snd = j.snd !== 0 } catch (e) { this.snd = true } },
    save() { try { localStorage.setItem("lx_amb", JSON.stringify({ scene: this.scene, vol: Snd.vol, snd: this.snd ? 1 : 0 })) } catch (e) { } },
    mount(el) {
      this.unmount(); this.el = el; const cv = document.createElement("canvas"); cv.className = "ambcv"; el.prepend(cv); this.cv = cv; this.resize(); this.start();
      this._rs = () => this.resize(); addEventListener("resize", this._rs);
      this._vis = () => { if (document.hidden) { this.stop(); Snd.ctx && Snd.master.gain.setTargetAtTime(0, Snd.ctx.currentTime, .2) } else if (this.cv) { this.start(); applySound() } }; document.addEventListener("visibilitychange", this._vis);
      // iOS/Safari: ses ilk dokunuşta açılabilir
      this._gest = () => { if (this.snd) this.setSound(true, true) }; el.addEventListener("pointerdown", this._gest, { passive: true });
    },
    unmount() {
      this.stop(); if (this._rs) removeEventListener("resize", this._rs); if (this._vis) document.removeEventListener("visibilitychange", this._vis);
      if (this.el && this._gest) this.el.removeEventListener("pointerdown", this._gest); if (this.cv) this.cv.remove(); this.cv = null; this.el = null;
    },
    resize() { const cv = this.cv; if (!cv || !this.el) return; const s = .7, w = Math.max(160, Math.round(innerWidth * s)), h = Math.max(240, Math.round(innerHeight * s)); cv.width = w; cv.height = h; this.W = w; this.H = h; SC[this.scene].init(w, h) },
    setScene(id) { if (!SC[id]) return; this.scene = id; this.save(); if (this.cv) { SC[id].init(this.W, this.H) } applySound() },
    setSound(on, fromGesture) { this.snd = !!on; Snd.on = !!on; if (on && !ensureCtx()) { Snd.on = false; return } this.save(); applySound() },
    setVol(v) { Snd.vol = clamp(v, 0, 1); this.save(); applySound() },
    get vol() { return Snd.vol },
    start() { if (this.running || !this.cv) return; this.running = true; this.last = performance.now(); const loop = n => { if (!this.running) return; this.raf = requestAnimationFrame(loop); const dt = Math.min(.1, (n - this.last) / 1000); if (n - this.last < 30) return; this.last = n; this.t += dt; const c = this.cv.getContext("2d"); try { SC[this.scene].draw(c, this.W, this.H, this.t, dt) } catch (e) { } }; this.raf = requestAnimationFrame(loop) },
    stop() { this.running = false; cancelAnimationFrame(this.raf) },
  };
  /* Ses uygulama genelinde sürer (sekme değişince kesilmez); oyun ekranlarında susar. iOS arka plandan dönünce bağlamı yeniden başlatır. */
  Amb.mute = m => { m = !!m; if (Snd.muted === m) return; Snd.muted = m; if (Snd.ctx) applySound() };
  Amb.duck = f => { Snd.duck = f; if (Snd.ctx) applySound() };
  Amb.rebuild = () => {
    const old = Snd.ctx; Snd.ctx = null; Snd.master = null; Snd.grp = null; Snd.grpId = null; try { old && old.close() } catch (e) { }
    if (!ensureCtx()) return; Snd.ctx.onstatechange = () => { if (!document.hidden && Snd.on && Snd.ctx && Snd.ctx.state !== "running") try { Snd.ctx.resume() } catch (e) { } };
    applySound(); try { Snd.ctx.resume() } catch (e) { }
  };
  Amb.wake = () => {
    if (!Amb.snd || Snd.muted) return;
    if (!Snd.ctx || Snd.ctx.state === "closed") { Snd.on = true; return Amb.rebuild() }
    Snd.on = true; const c = Snd.ctx;
    if (c.state === "running") return applySound();
    try { c.resume() } catch (e) { }
    setTimeout(() => { if (Snd.ctx === c && c.state !== "running") Amb.rebuild(); else applySound() }, 350);
  };
  document.addEventListener("pointerdown", () => Amb.wake(), { passive: true, capture: true });
  document.addEventListener("touchend", () => Amb.wake(), { passive: true, capture: true });
  const back = () => { if (Snd.ctx && Snd.on && Amb.snd) { Amb.rebuild(); setTimeout(() => { if (Snd.ctx && Snd.ctx.state !== "running") try { Snd.ctx.resume() } catch (e) { } }, 500) } };
  document.addEventListener("visibilitychange", () => {
    if (!Snd.ctx) return;
    if (document.hidden) { try { Snd.master.gain.setTargetAtTime(0, Snd.ctx.currentTime, .1) } catch (e) { } } else back();
  });
  addEventListener("pageshow", back); addEventListener("focus", () => { if (Snd.ctx && Snd.ctx.state !== "running") back() });
  document.addEventListener("resume", back);
  setInterval(() => { if (!document.hidden && Snd.on && !Snd.muted && Amb.snd && Snd.ctx && Snd.ctx.state !== "running") { try { Snd.ctx.resume() } catch (e) { } } }, 2500);
  Amb.load(); Snd.on = false; Snd.muted = false;
  Amb._dbg = Snd; window.Amb = Amb;
})();
