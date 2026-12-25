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

  // gerçekçi köknar silueti: düzensiz, sarkık dal katları
  function fir(ctx, x, base, h, seed, fill) {
    const r = rngf(seed), w = h * (.2 + r() * .07), n = Math.round(10 + h / 11), tw = Math.max(1, w * .05), R = [], Lf = [];
    for (let k = 0; k < n; k++) {
      const f = (k + 1) / n, y = base - h + h * .96 * Math.pow(f, 1.02), ww = w * (.1 + .9 * Math.pow(f, .85));
      R.push([x + ww * (.72 + r() * .4), y + h * .028 * (.7 + r() * .6), x + ww * (.3 + r() * .2), y - h * .004]);
      Lf.push([x - ww * (.72 + r() * .4), y + h * .028 * (.7 + r() * .6), x - ww * (.3 + r() * .2), y - h * .004]);
    }
    ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(x, base - h);
    for (let k = 0; k < n; k++) { ctx.lineTo(R[k][2], R[k][3]); ctx.lineTo(R[k][0], R[k][1]) }
    ctx.lineTo(x + tw, base + 4); ctx.lineTo(x - tw, base + 4);
    for (let k = n - 1; k >= 0; k--) { ctx.lineTo(Lf[k][0], Lf[k][1]); ctx.lineTo(Lf[k][2], Lf[k][3]) }
    ctx.closePath(); ctx.fill();
  }
  function firs(ctx, W, base, h, count, seed, fill, jit) {
    const r = rngf(seed); for (let i = 0; i < count; i++) fir(ctx, (i + .15 + r() * .7) / count * (W + 60) - 30, base + (r() - .5) * (jit || 0), h * (.6 + r() * .55), seed * 31 + i, fill);
  }

  /* ---- gerçekçilik yardımcıları: gürültü dokuları (bulut/sis), film greni, bloom ---- */
  const sstep = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u) };
  const mk = (w, h) => { const cv = document.createElement("canvas"); cv.width = Math.max(1, Math.round(w)); cv.height = Math.max(1, Math.round(h)); return cv };
  // değer gürültüsü (fbm); per=true ise yatayda dikişsiz döner
  function noiseField(w, h, seed, oct, cellsX, cellsY, per) {
    const out = new Float32Array(w * h), r = rngf(seed); let amp = 1, sum = 0;
    for (let o = 0; o < oct; o++) {
      const cx = cellsX * (1 << o), cy = cellsY * (1 << o), g = new Float32Array((cx + 1) * (cy + 1));
      for (let j = 0; j <= cy; j++) for (let i = 0; i <= cx; i++) g[j * (cx + 1) + i] = r();
      if (per) for (let j = 0; j <= cy; j++) g[j * (cx + 1) + cx] = g[j * (cx + 1)];
      for (let y = 0; y < h; y++) {
        const fy = y / h * cy, j = Math.floor(fy), ty = fy - j, sy = ty * ty * (3 - 2 * ty);
        for (let x = 0; x < w; x++) {
          const fx = x / w * cx, i = Math.floor(fx), tx = fx - i, sx = tx * tx * (3 - 2 * tx);
          const a = g[j * (cx + 1) + i], b = g[j * (cx + 1) + i + 1], c2 = g[(j + 1) * (cx + 1) + i], d = g[(j + 1) * (cx + 1) + i + 1];
          out[y * w + x] += amp * (a + (b - a) * sx + (c2 - a) * sy + (a - b - c2 + d) * sx * sy);
        }
      }
      sum += amp; amp *= .5;
    }
    for (let k = 0; k < out.length; k++) out[k] /= sum;
    return out;
  }
  // bulut/sis dokusu: yoğunluk eşiği + yüzey eğimine göre ışık (alt/üst kenar aydınlık)
  function cloudTex(w, h, seed, o) {
    const n = noiseField(w, h, seed, 5, o.cx || 4, o.cy || 3, true), cv = mk(w, h), x = cv.getContext("2d"), im = x.createImageData(w, h), d = im.data;
    for (let y = 0; y < h; y++) {
      const band = o.band ? sstep(0, o.band[0], y / h) * (1 - sstep(o.band[1], 1, y / h)) : 1, y3 = Math.max(0, y - 3);
      for (let xx = 0; xx < w; xx++) {
        const v = n[y * w + xx] * band, up = n[y3 * w + xx] * band, a = sstep(o.cover - o.soft, o.cover + o.soft, v);
        const k = clamp(.5 + (v - up) * 7 * (o.dir || 1), 0, 1), i = (y * w + xx) * 4;
        d[i] = lerp(o.dark[0], o.lit[0], k); d[i + 1] = lerp(o.dark[1], o.lit[1], k); d[i + 2] = lerp(o.dark[2], o.lit[2], k); d[i + 3] = a * (o.alpha || 1) * 255;
      }
    }
    x.putImageData(im, 0, 0); return cv;
  }
  // iki kopya yan yana çizerek sonsuz kayan doku
  function scroll(c, tex, off, y, W, h) { const o = ((off % W) + W) % W; c.drawImage(tex, -o, y, W, h); c.drawImage(tex, W - o, y, W, h) }
  let GRT = null, GRP = null, SMC = null;
  function finish(c, W, H, o) {
    o = o || {};
    if (!SMC) SMC = mk(8, 8);
    const sw = Math.max(8, Math.round(W / 7)), sh = Math.max(8, Math.round(H / 7));
    if (SMC.width !== sw || SMC.height !== sh) { SMC.width = sw; SMC.height = sh }
    const sx = SMC.getContext("2d"); sx.globalCompositeOperation = "copy"; sx.drawImage(c.canvas, 0, 0, sw, sh);
    c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
    c.globalCompositeOperation = "screen"; c.globalAlpha = o.bloom == null ? .24 : o.bloom; c.drawImage(SMC, 0, 0, W, H);
    if (!GRT) { const s = 192; GRT = mk(s, s); const gx = GRT.getContext("2d"), im = gx.createImageData(s, s), rr = rngf(99); for (let i = 0; i < s * s; i++) { const v = 128 + (rr() + rr() + rr() - 1.5) * 95; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255 } gx.putImageData(im, 0, 0) }
    c.globalCompositeOperation = "overlay"; c.globalAlpha = o.grain == null ? .07 : o.grain;
    c.translate(-Math.floor(Math.random() * 192), -Math.floor(Math.random() * 192));
    if (!GRP || GRP.c !== c) GRP = { c, p: c.createPattern(GRT, "repeat") };
    c.fillStyle = GRP.p; c.fillRect(0, 0, W + 192, H + 192); c.restore();
  }

  /* ---- SAHNELER ---- */
  const SC = {};

  // 1) Yağmurlu kabin: pencere, çam, sis, yağmur, şömine ışığı
  SC.cabin = {
    name: "Yağmurlu Kabin", snd: { rain: .75, fire: .5 }, fx: { bloom: .26, grain: .1 },
    prev: ["#3f5a6b", "#12161a"],
    init(W, H) {
      const r = rngf(11); this.rain = Array.from({ length: Math.round(W / 4) }, () => ({ x: r() * W * 1.2, y: r() * H, l: 8 + r() * 14, v: 380 + r() * 360, a: .12 + r() * .28 }));
      this.drops = Array.from({ length: 16 }, () => ({ x: W * (.1 + r() * .85), y: H * (.12 + r() * .55), r: 1.4 + r() * 2.6, v: 0, wait: r() * 6, tr: [] }));
      this.sparks = [];
      const hz = H * .62, o = this.out = mk(W, H), g = o.getContext("2d");
      g.fillStyle = vg(g, H, [[0, "#2a4252"], [.35, "#5a7889"], [.62, "#93aab5"], [1, "#6f8791"]]); g.fillRect(0, 0, W, H);
      glow(g, W * .3, H * .12, W * .7, "rgba(220,235,242,.35)", "rgba(220,235,242,0)");
      const haze = (y, a) => { const q = g.createLinearGradient(0, y - H * .08, 0, y + H * .05); q.addColorStop(0, "rgba(190,208,216,0)"); q.addColorStop(.6, `rgba(190,208,216,${a})`); q.addColorStop(1, "rgba(190,208,216,0)"); g.fillStyle = q; g.fillRect(0, y - H * .08, W, H * .13) };
      ridge(g, W, H, hz - H * .02, H * .2, .011, 2.1, 0, "#7f98a6"); haze(hz - H * .04, .55);
      ridge(g, W, H, hz + H * .02, H * .16, .016, 5.7, 0, "#668290"); haze(hz, .5);
      firs(g, W, hz + H * .1, H * .22, 18, 7, vg(g, H, [[.45, "#3b5a58"], [.75, "#1f3a36"]]), H * .01); haze(hz + H * .05, .42);
      firs(g, W, hz + H * .16, H * .32, 8, 3, vg(g, H, [[.4, "#27443d"], [.8, "#10231e"]]), H * .015);
      fir(g, W * .8, hz + H * .2, H * .7, 77, "#0d1f1a"); fir(g, W * .15, hz + H * .2, H * .5, 78, "#0e211c");
      g.fillStyle = "#0b1a16"; g.fillRect(0, hz + H * .1, W, H);
      this.mist = cloudTex(256, 48, 83, { cover: .44, soft: .16, lit: [200, 214, 222], dark: [176, 194, 204], cx: 4, cy: 2, band: [.3, .7], alpha: .5, dir: 0 });
    },
    draw(c, W, H, t, dt) {
      c.drawImage(this.out, 0, 0);
      c.globalAlpha = .9; scroll(c, this.mist, t * 3, H * .42, W, H * .2); c.globalAlpha = .6; scroll(c, this.mist, -t * 5 + 70, H * .5, W, H * .22); c.globalAlpha = 1;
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

  // 2) Okyanus: gün batımı, bulut, güneş yolu, kıyı köpüğü
  SC.ocean = {
    name: "Okyanus", snd: { waves: .85, wind: .12 },
    prev: ["#e7a273", "#164252"], fx: { bloom: .3, grain: .1 },
    init(W, H) {
      const r = rngf(5), hz = this.hz = Math.round(H * .5);
      const sky = this.sky = mk(W, hz + 1), x = sky.getContext("2d");
      x.fillStyle = vg(x, hz, [[0, "#171c44"], [.22, "#3d3a72"], [.42, "#8f5a86"], [.62, "#d9806f"], [.82, "#f6b277"], [1, "#ffe0a2"]]); x.fillRect(0, 0, W, hz + 1);
      glow(x, W * .5, hz, W * .75, "rgba(255,214,150,.5)", "rgba(255,160,100,0)");
      this.cl1 = cloudTex(512, 128, 31, { cover: .5, soft: .13, lit: [255, 205, 150], dark: [88, 64, 112], cx: 3, cy: 9, band: [.25, .98], dir: 1 });
      this.cl2 = cloudTex(512, 96, 47, { cover: .55, soft: .12, lit: [255, 170, 120], dark: [70, 52, 98], cx: 2, cy: 8, band: [.3, .98], dir: 1, alpha: .9 });
      const sea = this.sea = mk(W, H - hz), y = sea.getContext("2d");
      y.fillStyle = vg(y, H - hz, [[0, "#f2b680"], [.05, "#c98084"], [.2, "#5b4d78"], [.5, "#233c5c"], [1, "#0c2030"]]); y.fillRect(0, 0, W, H - hz);
      this.gl = Array.from({ length: 150 }, (_, i) => { const p = (i + 1) / 150; return { p, y: hz + (H - hz) * p * p, ds: Array.from({ length: 2 + Math.floor(p * 5) }, () => ({ o: (r() - .5) * 2, l: 1 + r() * 2, ph: r() * TAU, sp: .8 + r() * 1.6 })) } });
      this.wv = Array.from({ length: 34 }, (_, i) => ({ p: (i + .5) / 34, ph: r() * TAU, sp: .25 + r() * .4 }));
      this.birds = [{ x: .22, y: .2, v: .014, ph: 0 }, { x: .66, y: .14, v: .01, ph: 2 }, { x: .8, y: .25, v: .012, ph: 4 }];
    },
    draw(c, W, H, t, dt) {
      const hz = this.hz;
      c.drawImage(this.sky, 0, 0);
      c.globalAlpha = .75; scroll(c, this.cl1, t * 1.6, H * .02, W, hz * .8); c.globalAlpha = .95; scroll(c, this.cl2, t * 3.2, H * .12, W, hz * .62); c.globalAlpha = 1;
      c.globalCompositeOperation = "lighter"; glow(c, W * .5, hz, W * .55, "rgba(255,190,120,.26)", "rgba(255,150,90,0)");
      c.save(); c.beginPath(); c.rect(0, 0, W, hz); c.clip(); glow(c, W * .5, hz, W * .15, "rgba(255,246,218,.95)", "rgba(255,220,160,0)"); c.restore();
      c.globalCompositeOperation = "source-over";
      c.drawImage(this.sea, 0, hz);
      for (const w of this.wv) { const p = w.p, y = hz + (H - hz) * p * p, hh = lerp(1.2, 11, p), a = .014 + .026 * Math.pow(Math.sin(t * w.sp + w.ph + p * 9), 2); c.fillStyle = `rgba(255,210,170,${a * (1 - p * .4)})`; c.fillRect(0, y, W, hh); c.fillStyle = `rgba(8,16,30,${a * 1.4})`; c.fillRect(0, y + hh, W, hh * .8) }
      c.globalCompositeOperation = "lighter";
      for (const g of this.gl) { const hw = lerp(W * .015, W * .3, g.p); for (const d of g.ds) { const sh = .5 + .5 * Math.sin(t * d.sp + d.ph), x = W * .5 + d.o * hw * (.6 + .4 * Math.sin(t * .3 + d.ph)), len = d.l * lerp(1.5, 20, g.p) * (.6 + .6 * sh), a = (.7 - .5 * g.p) * sh * (1 - Math.abs(d.o) * .5); c.fillStyle = `rgba(255,${200 + 40 * (1 - g.p) | 0},${140 + 60 * (1 - g.p) | 0},${a})`; c.fillRect(x - len / 2, g.y, len, lerp(.8, 2.2, g.p)) } }
      c.globalCompositeOperation = "source-over";
      const sy = H * .935 + Math.sin(t * .45) * H * .01, wob = x => sy + Math.sin(x * .045 + t * .7) * 3 + Math.sin(x * .11 - t) * 1.5;
      c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 8) c.lineTo(x, wob(x)); c.lineTo(W, H); c.closePath();
      c.fillStyle = vg(c, H, [[.9, "#6b5560"], [.96, "#2c2430"], [1, "#16121a"]]); c.fill();
      c.lineJoin = "round"; for (const [lw, a] of [[8, .12], [3.5, .3], [1.4, .5]]) { c.strokeStyle = `rgba(255,238,226,${a})`; c.lineWidth = lw; c.beginPath(); for (let x = 0; x <= W; x += 8) x ? c.lineTo(x, wob(x) - 1) : c.moveTo(x, wob(x) - 1); c.stroke() }
      for (const b of this.birds) { b.x += b.v * dt; if (b.x > 1.1) b.x = -.1; const x = b.x * W, y = b.y * H + Math.sin(t * .6 + b.ph) * 6, f = Math.sin(t * 5 + b.ph) * 3; c.strokeStyle = "rgba(40,28,48,.8)"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - 7, y - f); c.quadraticCurveTo(x - 3, y - 3, x, y); c.quadraticCurveTo(x + 3, y - 3, x + 7, y - f); c.stroke() }
      vignette(c, W, H, .4);
    },
  };

  // 3) Rüzgâr: çayır, kümülüs bulutlar, ışık hüzmeleri, savrulan otlar ve tohumlar
  SC.wind = {
    name: "Rüzgâr", snd: { wind: .85, birds: .0 },
    prev: ["#9ccbe8", "#3b7a45"], fx: { bloom: .24, grain: .09 },
    init(W, H) {
      const r = rngf(23), hz = this.hz = Math.round(H * .58);
      const sky = this.sky = mk(W, H), x = sky.getContext("2d");
      x.fillStyle = vg(x, H, [[0, "#3f86d0"], [.3, "#7fbdea"], [.52, "#c3e3f4"], [.62, "#e8f3ee"], [1, "#cfe6c4"]]); x.fillRect(0, 0, W, H);
      glow(x, W * .82, H * .08, W * .6, "rgba(255,250,225,.75)", "rgba(255,250,225,0)");
      this.cl = cloudTex(512, 192, 71, { cover: .56, soft: .1, lit: [255, 255, 255], dark: [150, 175, 208], cx: 4, cy: 4, band: [.12, .92], dir: -1 });
      this.cl2 = cloudTex(512, 128, 72, { cover: .62, soft: .1, lit: [255, 255, 255], dark: [170, 190, 218], cx: 3, cy: 3, band: [.15, .95], dir: -1, alpha: .8 });
      const gd = this.gnd = mk(W, H), g = gd.getContext("2d"), haze = (y, a) => { const q = g.createLinearGradient(0, y - H * .07, 0, y + H * .03); q.addColorStop(0, "rgba(232,244,238,0)"); q.addColorStop(.6, `rgba(232,244,238,${a})`); q.addColorStop(1, "rgba(232,244,238,0)"); g.fillStyle = q; g.fillRect(0, y - H * .07, W, H * .1) };
      ridge(g, W, H, hz - H * .01, H * .13, .008, 3.1, 0, "#a8c8c6"); haze(hz + H * .02, .55);
      ridge(g, W, H, hz + H * .03, H * .1, .013, 6.4, 0, "#86b48c"); haze(hz + H * .05, .4);
      ridge(g, W, H, hz + H * .06, H * .08, .019, 9.2, 0, "#68a06a");
      g.fillStyle = vg(g, H, [[.62, "#74b25a"], [.8, "#4f8f43"], [1, "#2c5c2e"]]); g.fillRect(0, hz + H * .07, W, H);
      for (let i = 0; i < 260; i++) { const y = hz + H * (.08 + r() * .34), p = (y - hz) / (H - hz), cc = ["#ffffff", "#fff2a8", "#ffd2e0", "#fff"][Math.floor(r() * 4)]; g.fillStyle = cc; g.globalAlpha = .55 + r() * .4; g.beginPath(); g.arc(r() * W, y, lerp(.5, 1.8, p), 0, TAU); g.fill() } g.globalAlpha = 1;
      const y0 = hz + H * .08;
      this.gr = Array.from({ length: Math.round(W / 1.25) }, () => { const y = y0 + (H - y0) * Math.pow(r(), .8), p = (y - y0) / (H - y0), j = r(); return { x: r() * W, y, l: lerp(H * .014, H * .13, Math.pow(p, 1.25)) * (.7 + r() * .6), w: lerp(.7, 2.1, p), ph: r() * TAU, c1: `rgb(${22 + j * 22 | 0},${62 + j * 28 | 0},${24 + j * 10 | 0})`, c2: `rgb(${120 + j * 60 | 0},${176 + j * 40 | 0},${64 + j * 20 | 0})` } }).sort((a, b) => a.y - b.y);
      this.seeds = Array.from({ length: 30 }, () => ({ x: r() * W, y: H * (.3 + r() * .5), s: .8 + r() * 1.4, v: 22 + r() * 36, ph: r() * TAU }));
    },
    draw(c, W, H, t, dt) {
      c.drawImage(this.sky, 0, 0);
      c.globalAlpha = .8; scroll(c, this.cl2, t * 2.2, H * .03, W, H * .3); c.globalAlpha = 1; scroll(c, this.cl, t * 4.4, H * .08, W, H * .36);
      c.drawImage(this.gnd, 0, 0);
      c.lineCap = "round";
      const wd = 1 + .4 * Math.sin(t * .4);
      for (const g of this.gr) {
        const gust = Math.sin(g.x * .012 - t * 1.1 + g.y * .004) * .6 + Math.sin(t * .7 + g.ph) * .25, s = (gust + .5) * g.l * .3 * wd, cxp = g.x + s * .3, cyp = g.y - g.l * .55, tx = g.x + s, ty = g.y - g.l;
        c.strokeStyle = g.c1; c.lineWidth = g.w; c.beginPath(); c.moveTo(g.x, g.y); c.quadraticCurveTo(cxp, cyp, tx, ty); c.stroke();
        const u = .55, px = (1 - u) * (1 - u) * g.x + 2 * u * (1 - u) * cxp + u * u * tx, py = (1 - u) * (1 - u) * g.y + 2 * u * (1 - u) * cyp + u * u * ty;
        c.strokeStyle = g.c2; c.lineWidth = g.w * .75; c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo((px + tx) / 2 + s * .05, (py + ty) / 2, tx, ty); c.stroke();
      }
      c.globalCompositeOperation = "lighter";
      for (const p of this.seeds) { p.x += p.v * dt * (1 + .5 * Math.sin(t * .5)); if (p.x > W + 12) { p.x = -12; p.y = H * (.3 + Math.random() * .5) } const y = p.y + Math.sin(t * .9 + p.ph) * 9; glow(c, p.x, y, p.s * 2.6, "rgba(255,255,245,.28)", "rgba(255,255,245,0)"); c.strokeStyle = "rgba(255,255,250,.55)"; c.lineWidth = .5; for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + t * .6 + p.ph; c.beginPath(); c.moveTo(p.x, y); c.lineTo(p.x + Math.cos(a) * p.s * 1.7, y + Math.sin(a) * p.s * 1.7); c.stroke() } }
      c.globalCompositeOperation = "source-over";
      vignette(c, W, H, .28);
    },
  };

  // 4) Gece ormanı: samanyolu, gerçekçi ay, sis, ateş böcekleri
  SC.night = {
    name: "Gece Ormanı", snd: { crickets: .8, wind: .25 },
    prev: ["#0d1a32", "#0a1f24"], fx: { bloom: .3, grain: .11 },
    init(W, H) {
      const r = rngf(41), hz = this.hz = H * .66;
      const sky = this.sky = mk(W, H), x = sky.getContext("2d");
      x.fillStyle = vg(x, H, [[0, "#040813"], [.35, "#0a1a35"], [.6, "#14364f"], [.72, "#24505a"], [1, "#0a1a1d"]]); x.fillRect(0, 0, W, H);
      // samanyolu: köşegen bantta yoğun, soluk toz bulutları ve çok sayıda küçük yıldız
      x.globalCompositeOperation = "lighter";
      const ang = -.62, ca = Math.cos(ang), sa = Math.sin(ang), mx = W * .45, my = H * .3;
      for (let i = 0; i < 34; i++) { const u = (r() - .5) * 1.6 * H, d = (r() + r() - 1) * W * .12; glow(x, mx + ca * u - sa * d, my + sa * u + ca * d, W * (.1 + r() * .14), `rgba(${150 + r() * 40 | 0},${170 + r() * 40 | 0},${210 + r() * 30 | 0},${.035 + r() * .03})`, "rgba(120,150,200,0)") }
      for (let i = 0; i < 900; i++) { const u = (r() - .5) * 1.7 * H, d = (r() + r() + r() - 1.5) * W * .13, px = mx + ca * u - sa * d, py = my + sa * u + ca * d; if (px < 0 || px > W || py < 0 || py > hz) continue; x.fillStyle = `rgba(220,230,255,${.1 + r() * .35})`; x.fillRect(px, py, .8, .8) }
      x.globalCompositeOperation = "source-over";
      this.stars = Array.from({ length: 170 }, () => ({ x: r() * W, y: r() * hz * .9, s: .4 + Math.pow(r(), 3) * 1.3, ph: r() * TAU, sp: .6 + r() * 2.2, c: r() < .2 ? "255,214,190" : r() < .4 ? "190,210,255" : "255,255,255" }));
      // ay: pikselden küre, deniz/krater dokusu
      const mr = Math.round(H * .036), mxp = W * .76, myp = H * .15, md = mr * 2 + 2, ms = mk(md, md), mc = ms.getContext("2d"), im = mc.createImageData(md, md), nz = noiseField(md, md, 8, 4, 3, 3, false);
      for (let j = 0; j < md; j++) for (let i = 0; i < md; i++) { const dx = (i - md / 2) / mr, dy = (j - md / 2) / mr, rr = dx * dx + dy * dy, k = (j * md + i) * 4; if (rr > 1) { im.data[k + 3] = 0; continue } const z = Math.sqrt(1 - rr), lam = clamp(.35 + .65 * (-.45 * dx - .5 * dy + .75 * z), 0, 1), m = nz[j * md + i], tone = 232 - sstep(.45, .62, m) * 46 - (1 - z) * 20; im.data[k] = tone * lam + 8; im.data[k + 1] = (tone - 2) * lam + 10; im.data[k + 2] = (tone - 8) * lam + 16; im.data[k + 3] = clamp((1 - rr) * mr * 1.4, 0, 1) * 255 }
      mc.putImageData(im, 0, 0);
      x.globalCompositeOperation = "lighter"; glow(x, mxp, myp, W * .55, "rgba(150,185,230,.2)", "rgba(100,140,200,0)"); glow(x, mxp, myp, mr * 3.2, "rgba(210,225,255,.32)", "rgba(170,200,240,0)"); x.globalCompositeOperation = "source-over";
      x.drawImage(ms, mxp - md / 2, myp - md / 2);
      // orman katmanları (atmosferik perspektif)
      const fo = this.fo = mk(W, H), f = fo.getContext("2d"), fog = (y, a, col) => { const q = f.createLinearGradient(0, y - H * .08, 0, y + H * .06); q.addColorStop(0, `rgba(${col},0)`); q.addColorStop(.55, `rgba(${col},${a})`); q.addColorStop(1, `rgba(${col},0)`); f.fillStyle = q; f.fillRect(0, y - H * .08, W, H * .14) };
      ridge(f, W, H, hz + H * .02, H * .1, .012, 4.4, 0, "#17384a"); fog(hz + H * .02, .5, "70,120,140");
      firs(f, W, hz + H * .07, H * .2, 26, 5, vg(f, H, [[.5, "#1d4655"], [.72, "#10283a"]]), H * .01); fog(hz + H * .07, .42, "60,105,125");
      firs(f, W, hz + H * .13, H * .3, 13, 9, vg(f, H, [[.45, "#123140"], [.75, "#08171f"]]), H * .015); fog(hz + H * .12, .3, "50,90,110");
      firs(f, W, hz + H * .24, H * .52, 5, 13, "#050f15", H * .02);
      f.fillStyle = vg(f, H, [[.7, "#06131a"], [1, "#030a0e"]]); f.beginPath(); f.moveTo(0, H); for (let px = 0; px <= W; px += 6) f.lineTo(px, hz + H * .19 + Math.sin(px * .02 + 1) * H * .012); f.lineTo(W, H); f.fill();
      f.fillStyle = "#030a0e"; for (let i = 0; i < 140; i++) { const px = r() * W, h = H * (.015 + r() * .05), by = hz + H * .2 + r() * H * .05; f.beginPath(); f.moveTo(px - 1.3, by + H * .1); f.quadraticCurveTo(px + (r() - .5) * 3, by - h * .5, px + (r() - .5) * 7, by - h); f.quadraticCurveTo(px + 1, by - h * .4, px + 1.3, by + H * .1); f.fill() }
      this.mist = cloudTex(256, 48, 53, { cover: .42, soft: .16, lit: [118, 160, 178], dark: [86, 128, 150], cx: 4, cy: 2, band: [.3, .7], alpha: .55, dir: 0 });
      this.ff = Array.from({ length: 24 }, () => ({ x: r() * W, y: hz * (.7 + r() * .55), a: r() * TAU, rx: 8 + r() * 26, ry: 4 + r() * 12, sp: .15 + r() * .4, ph: r() * TAU, bl: .3 + r() * .6, sz: 2 + r() * 3 }));
    },
    draw(c, W, H, t, dt) {
      c.drawImage(this.sky, 0, 0);
      for (const s of this.stars) { const a = .45 + .55 * Math.sin(t * s.sp + s.ph); c.fillStyle = `rgba(${s.c},${(.35 + .5 * a) * Math.min(1, s.s)})`; c.fillRect(s.x, s.y, s.s, s.s) }
      c.drawImage(this.fo, 0, 0);
      c.globalAlpha = .6; scroll(c, this.mist, t * 2.4, this.hz - H * .05, W, H * .2); c.globalAlpha = .38; scroll(c, this.mist, -t * 4 + 99, this.hz + H * .09, W, H * .2); c.globalAlpha = 1;
      c.globalCompositeOperation = "lighter";
      for (const f of this.ff) { const px = f.x + Math.cos(t * f.sp + f.a) * f.rx, py = f.y + Math.sin(t * f.sp * 1.3 + f.a) * f.ry, b = Math.pow(Math.max(0, Math.sin(t * f.bl * 2 + f.ph)), 2); if (b < .02) continue; glow(c, px, py, f.sz * 5, `rgba(200,255,120,${.5 * b})`, "rgba(160,255,80,0)"); c.fillStyle = `rgba(245,255,190,${.9 * b})`; c.beginPath(); c.arc(px, py, f.sz * .35, 0, TAU); c.fill() }
      c.globalCompositeOperation = "source-over";
      vignette(c, W, H, .5);
    },
  };

  // Mum Işığı: bokeh, ahşap masa, mum mumu, katmanlı alev, duman
  SC.candle = {
    name: "Mum Işığı", snd: { fire: .22, hum: .4 }, prem: 1,
    prev: ["#3a2415", "#0d0805"], fx: { bloom: .42, grain: .12 },
    init(W, H) {
      const r = rngf(17), ty = this.ty = Math.round(H * .74);
      const bg = this.bg = mk(W, H), x = bg.getContext("2d");
      x.fillStyle = vg(x, H, [[0, "#0d0705"], [.45, "#1c0f08"], [.74, "#2a160b"], [1, "#0a0503"]]); x.fillRect(0, 0, W, H);
      // ahşap masa: boyuna damar dokusu
      const tw = 256, th = 64, nz = noiseField(tw, th, 21, 4, 2, 24, false), tx = mk(tw, th), q = tx.getContext("2d"), im = q.createImageData(tw, th);
      for (let j = 0; j < th; j++) for (let i = 0; i < tw; i++) { const v = nz[j * tw + i], k = (j * tw + i) * 4, g = .55 + .75 * v; im.data[k] = 74 * g; im.data[k + 1] = 44 * g; im.data[k + 2] = 24 * g; im.data[k + 3] = 255 }
      q.putImageData(im, 0, 0); x.drawImage(tx, 0, ty, W, H - ty);
      x.fillStyle = vg(x, H, [[.74, "rgba(0,0,0,.05)"], [1, "rgba(0,0,0,.65)"]]); x.fillRect(0, ty, W, H - ty);
      const lg = x.createLinearGradient(0, ty - 3, 0, ty + 6); lg.addColorStop(0, "rgba(255,200,130,0)"); lg.addColorStop(.5, "rgba(255,200,130,.22)"); lg.addColorStop(1, "rgba(255,200,130,0)"); x.fillStyle = lg; x.fillRect(0, ty - 3, W, 9);
      this.bk = Array.from({ length: 28 }, () => ({ x: r() * W, y: r() * H * .66, r: 9 + r() * 30, a: .035 + r() * .09, ph: r() * TAU, sp: .05 + r() * .15, c: ["255,170,80", "255,140,60", "255,200,120", "240,120,50"][Math.floor(r() * 4)] }));
      this.cd = [{ x: .3, h: .12, w: .062, ph: 0 }, { x: .5, h: .2, w: .076, ph: 2 }, { x: .71, h: .15, w: .066, ph: 4 }].map(d => ({ ...d, x: d.x * W, h: d.h * H, w: d.w * W, sm: Array.from({ length: 5 }, () => ({ l: r(), sp: .1 + r() * .08 })) }));
      this.fl = 1;
    },
    draw(c, W, H, t, dt) {
      const ty = this.ty;
      c.drawImage(this.bg, 0, 0);
      const fl = this.fl = lerp(this.fl, .82 + .18 * (Math.sin(t * 9) * .4 + Math.sin(t * 14.3 + 1) * .3 + Math.sin(t * 5.1) * .3) + (Math.random() < .03 ? -.12 : 0), .25);
      c.globalCompositeOperation = "lighter";
      for (const b of this.bk) { const x = b.x + Math.sin(t * b.sp + b.ph) * 14, y = b.y + Math.cos(t * b.sp * 1.3 + b.ph) * 10, a = b.a * (.7 + .3 * Math.sin(t * .6 + b.ph)) * (.6 + .4 * fl); const g = c.createRadialGradient(x, y, b.r * .3, x, y, b.r); g.addColorStop(0, `rgba(${b.c},${a * .6})`); g.addColorStop(.85, `rgba(${b.c},${a})`); g.addColorStop(1, `rgba(${b.c},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, b.r, 0, TAU); c.fill() }
      for (const d of this.cd) { const f = fl * (.95 + .05 * Math.sin(t * 7 + d.ph)); glow(c, d.x, ty - d.h, W * .55, `rgba(255,150,60,${.2 * f})`, "rgba(255,120,40,0)"); c.save(); c.translate(d.x, ty + 4); c.scale(1, .22); glow(c, 0, 0, W * .36, `rgba(255,170,80,${.3 * f})`, "rgba(255,130,40,0)"); c.restore() }
      c.globalCompositeOperation = "source-over";
      for (const d of this.cd) {
        const f = fl * (.95 + .05 * Math.sin(t * 7 + d.ph)), top = ty - d.h, hw = d.w / 2;
        // yansıma
        c.save(); c.globalAlpha = .1; c.translate(0, ty * 2 + 10); c.scale(1, -1); const wg = c.createLinearGradient(d.x - hw, 0, d.x + hw, 0); wg.addColorStop(0, "#6b5a40"); wg.addColorStop(1, "#d8c49a"); c.fillStyle = wg; c.fillRect(d.x - hw, top, d.w, d.h); c.restore();
        // mum gövdesi
        const g = c.createLinearGradient(d.x - hw, 0, d.x + hw, 0); g.addColorStop(0, "#5a4a34"); g.addColorStop(.35, "#c9b48a"); g.addColorStop(.7, "#eadbb6"); g.addColorStop(1, "#8f7b57"); c.fillStyle = g; c.fillRect(d.x - hw, top, d.w, d.h);
        const sg = c.createLinearGradient(0, top, 0, top + d.h * .55); sg.addColorStop(0, `rgba(255,170,80,${.6 * f})`); sg.addColorStop(1, "rgba(255,150,60,0)"); c.fillStyle = sg; c.fillRect(d.x - hw, top, d.w, d.h * .55);
        c.fillStyle = "rgba(0,0,0,.28)"; c.fillRect(d.x - hw, top + d.h * .55, d.w, d.h * .45);
        c.fillStyle = `rgb(${255 * f | 0},${180 * f | 0},${96 * f | 0})`; c.beginPath(); c.ellipse(d.x, top, hw, hw * .3, 0, 0, TAU); c.fill();
        c.fillStyle = "#e7d6ae"; c.beginPath(); c.ellipse(d.x, top - 1, hw * .86, hw * .22, 0, 0, TAU); c.fill();
        c.strokeStyle = "#1a120c"; c.lineWidth = 1.3; c.beginPath(); c.moveTo(d.x, top); c.lineTo(d.x + Math.sin(t * 3 + d.ph) * .8, top - d.h * .2); c.stroke();
        // alev: dış turuncu, iç sarı, taban mavi
        const fh = H * .052 * (1 + .1 * Math.sin(t * 10 + d.ph) + .06 * Math.sin(t * 17)), sw = Math.sin(t * 2.3 + d.ph) * fh * .1 + Math.sin(t * 6 + d.ph) * fh * .05, fw = fh * .3, by = top - 2, tipx = d.x + sw * 2.2, tipy = by - fh;
        const shape = (k, a) => { c.beginPath(); c.moveTo(d.x - fw * k, by); c.bezierCurveTo(d.x - fw * k * 1.15, by - fh * .45 * k, d.x + sw * .8 - fw * .2 * k, by - fh * .8 * k, tipx, by - fh * k); c.bezierCurveTo(d.x + sw * .8 + fw * .2 * k, by - fh * .8 * k, d.x + fw * k * 1.15, by - fh * .45 * k, d.x + fw * k, by); c.bezierCurveTo(d.x + fw * k * .6, by + fw * .5 * k, d.x - fw * k * .6, by + fw * .5 * k, d.x - fw * k, by); c.closePath() };
        c.globalCompositeOperation = "lighter";
        let fg = c.createLinearGradient(0, by, 0, tipy); fg.addColorStop(0, "rgba(255,200,90,.95)"); fg.addColorStop(.5, "rgba(255,130,30,.75)"); fg.addColorStop(1, "rgba(255,70,10,0)"); c.fillStyle = fg; shape(1.15); c.fill();
        fg = c.createLinearGradient(0, by, 0, tipy + fh * .2); fg.addColorStop(0, "rgba(255,248,200,1)"); fg.addColorStop(.6, "rgba(255,214,110,.9)"); fg.addColorStop(1, "rgba(255,170,60,0)"); c.fillStyle = fg; shape(.62); c.fill();
        glow(c, d.x, by - fh * .08, fw * .9, "rgba(120,150,255,.5)", "rgba(80,110,255,0)"); glow(c, d.x, by - fh * .55, fw * 3.2, `rgba(255,190,100,${.45 * f})`, "rgba(255,150,60,0)");
        // duman
        for (const s of d.sm) { s.l += s.sp * dt; if (s.l > 1) s.l = 0; const sx = tipx + Math.sin(s.l * 6 + d.ph) * 6 * s.l, sy = tipy - s.l * H * .09; glow(c, sx, sy, 3 + s.l * 9, `rgba(200,180,160,${.1 * (1 - s.l) * (s.l < .1 ? s.l * 10 : 1)})`, "rgba(200,180,160,0)") }
        c.globalCompositeOperation = "source-over";
      }
      vignette(c, W, H, .5);
    },
  };

  // Karlı Gece: kutup ışığı, dağ, ay, katmanlı çam ormanı, derinlikli kar yağışı
  SC.snow = {
    name: "Karlı Gece", snd: { wind: .4, hum: .5 }, prem: 1,
    prev: ["#2b3f66", "#0c1424"], fx: { bloom: .3, grain: .1 },
    init(W, H) {
      const r = rngf(29), hz = this.hz = H * .66;
      const sky = this.sky = mk(W, H), x = sky.getContext("2d");
      x.fillStyle = vg(x, H, [[0, "#070d22"], [.3, "#12224a"], [.55, "#2b4678"], [.72, "#62819f"], [1, "#9db6cc"]]); x.fillRect(0, 0, W, H);
      for (let i = 0; i < 120; i++) { x.fillStyle = `rgba(230,238,255,${.15 + r() * .5})`; x.fillRect(r() * W, r() * hz * .7, .9, .9) }
      const mxp = W * .72, myp = H * .17; x.globalCompositeOperation = "lighter";
      glow(x, mxp, myp, W * .7, "rgba(150,185,235,.22)", "rgba(110,150,210,0)"); glow(x, mxp, myp, H * .09, "rgba(220,235,255,.45)", "rgba(180,205,245,0)");
      x.globalCompositeOperation = "source-over"; x.fillStyle = "#f2f6ff"; x.beginPath(); x.arc(mxp, myp, H * .02, 0, TAU); x.fill();
      const fo = this.fo = mk(W, H), f = fo.getContext("2d"), fog = (y, a) => { const q = f.createLinearGradient(0, y - H * .08, 0, y + H * .05); q.addColorStop(0, "rgba(150,175,205,0)"); q.addColorStop(.6, `rgba(150,175,205,${a})`); q.addColorStop(1, "rgba(150,175,205,0)"); f.fillStyle = q; f.fillRect(0, y - H * .08, W, H * .13) };
      ridge(f, W, H, hz - H * .02, H * .2, .009, 2.3, 0, vg(f, H, [[.4, "#8ea6c6"], [.62, "#3a5380"]])); fog(hz + H * .01, .5);
      firs(f, W, hz + H * .07, H * .2, 26, 4, vg(f, H, [[.5, "#35527e"], [.72, "#1d3359"]]), H * .01); fog(hz + H * .07, .4);
      firs(f, W, hz + H * .14, H * .3, 12, 8, vg(f, H, [[.45, "#213a62"], [.75, "#0f1f3a"]]), H * .015); fog(hz + H * .13, .25);
      firs(f, W, hz + H * .26, H * .54, 4, 14, "#0a1428", H * .02);
      const sg = f.createLinearGradient(0, hz + H * .12, 0, H); sg.addColorStop(0, "#c9d8ec"); sg.addColorStop(.25, "#8fa6c8"); sg.addColorStop(1, "#4a6389");
      f.fillStyle = sg; f.beginPath(); f.moveTo(0, H); for (let px = 0; px <= W + 6; px += 6) f.lineTo(px, hz + H * .17 + Math.sin(px * .012 + 1.2) * H * .018 + Math.sin(px * .031) * H * .006); f.lineTo(W, H); f.fill();
      f.fillStyle = "rgba(40,60,100,.35)"; f.beginPath(); f.moveTo(0, H); for (let px = 0; px <= W + 6; px += 6) f.lineTo(px, H * .93 + Math.sin(px * .02 + 3) * H * .012); f.lineTo(W, H); f.fill();
      this.mist = cloudTex(256, 48, 61, { cover: .45, soft: .16, lit: [150, 175, 205], dark: [120, 150, 190], cx: 4, cy: 2, band: [.3, .7], alpha: .45, dir: 0 });
      this.fl = [[90, .5, 1, 28, .55], [60, 1.1, 1.8, 46, .75], [22, 2.8, 4.8, 74, .55]].flatMap(([n, a, b, v, al], L) => Array.from({ length: n }, () => ({ x: r() * W, y: r() * H, s: lerp(a, b, r()), v: v * (.7 + r() * .6), ph: r() * TAU, al, L })));
      this.sp = Array.from({ length: 50 }, () => ({ x: r() * W, y: this.hz + H * .2 + r() * (H - this.hz - H * .22), ph: r() * TAU, sp: 1 + r() * 3 }));
    },
    draw(c, W, H, t, dt) {
      c.drawImage(this.sky, 0, 0);
      c.globalCompositeOperation = "lighter";
      for (let k = 0; k < 3; k++) { c.beginPath(); const y0 = H * (.2 + k * .05); const g = c.createLinearGradient(0, y0 - H * .1, 0, y0 + H * .12); g.addColorStop(0, "rgba(90,255,190,0)"); g.addColorStop(.5, `rgba(${90 + k * 40},${230 - k * 40},${190 + k * 20},${.07 + .03 * Math.sin(t * .3 + k)})`); g.addColorStop(1, "rgba(60,120,255,0)"); c.fillStyle = g; c.moveTo(0, y0 - H * .1); for (let x = 0; x <= W; x += 10) c.lineTo(x, y0 - H * .1 + Math.sin(x * .012 + t * .25 + k * 2) * H * .05 + Math.sin(x * .03 - t * .2) * H * .015); for (let x = W; x >= 0; x -= 10) c.lineTo(x, y0 + H * .12 + Math.sin(x * .01 + t * .2 + k) * H * .04); c.closePath(); c.fill() }
      c.globalCompositeOperation = "source-over";
      c.drawImage(this.fo, 0, 0);
      c.globalAlpha = .8; scroll(c, this.mist, t * 2, this.hz - H * .03, W, H * .2); c.globalAlpha = 1;
      c.globalCompositeOperation = "lighter";
      for (const s of this.sp) { const a = Math.pow(Math.max(0, Math.sin(t * s.sp + s.ph)), 6); if (a > .03) { c.fillStyle = `rgba(235,245,255,${.85 * a})`; c.fillRect(s.x - .6, s.y - .6, 1.2, 1.2); c.fillRect(s.x - 2.2, s.y - .2, 4.4, .4); c.fillRect(s.x - .2, s.y - 2.2, .4, 4.4) } }
      c.globalCompositeOperation = "source-over";
      for (const p of this.fl) {
        p.y += p.v * dt; p.x += (Math.sin(t * .6 + p.ph) * 14 + 9) * dt * (p.L + 1) * .5; if (p.y > H + 8) { p.y = -8; p.x = Math.random() * W } if (p.x > W + 8) p.x = -8;
        if (p.L === 2) { const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.s); g.addColorStop(0, `rgba(240,246,255,${p.al * .55})`); g.addColorStop(.6, `rgba(240,246,255,${p.al * .3})`); g.addColorStop(1, "rgba(240,246,255,0)"); c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, p.s, 0, TAU); c.fill() }
        else { c.fillStyle = `rgba(240,246,255,${p.al})`; c.beginPath(); c.arc(p.x, p.y, p.s, 0, TAU); c.fill() }
      }
      vignette(c, W, H, .45);
    },
  };

  // 5) Sessiz: sadece yumuşak degrade
  SC.calm = {
    name: "Sessiz", snd: {}, prev: ["#2a2622", "#14110f"], fx: { bloom: .08, grain: .09 },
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

  /* ---- seçim listesi için küçük sahne önizlemeleri (sahnenin kendisinden üretilir) ---- */
  const TH = {}; let thBusy = false;
  function makeThumb(id) {
    const sc = Object.create(SC[id]), w = 96, h = 170, cv = mk(w, h), c = cv.getContext("2d");
    sc.init(w, h); for (let i = 0; i < 4; i++) sc.draw(c, w, h, 2 + i * .1, .033);
    finish(c, w, h, { bloom: sc.fx && sc.fx.bloom, grain: 0 });
    const o = mk(96, 96); o.getContext("2d").drawImage(cv, 0, 36, 96, 96, 0, 0, 96, 96);
    return o.toDataURL("image/jpeg", .85);
  }

  /* ---- Kontrol ---- */
  const Amb = {
    SCENES: ["cabin", "candle", "snow", "ocean", "wind", "night", "calm"].filter(id => SC[id]).map(id => ({ id, name: SC[id].name, prev: SC[id].prev, sound: Object.keys(SC[id].snd).length > 0, prem: !!SC[id].prem || !(id === "cabin" || id === "ocean" || id === "calm") })),
    scene: "cabin", cv: null, raf: 0, last: 0, t: 0, el: null, W: 0, H: 0, running: false,
    load() { try { const j = JSON.parse(localStorage.getItem("lx_amb") || "{}"); if (j.scene && SC[j.scene]) this.scene = j.scene; if (typeof j.vol === "number") Snd.vol = clamp(j.vol, 0, 1); this.snd = j.snd !== 0 } catch (e) { this.snd = true } },
    save() { try { localStorage.setItem("lx_amb", JSON.stringify({ scene: this.scene, vol: Snd.vol, snd: this.snd ? 1 : 0 })) } catch (e) { } },
    mount(el) {
      this.unmount(); this.el = el; const cv = document.createElement("canvas"); cv.className = "ambcv"; el.prepend(cv); this.cv = cv; this.resize(); this.start();
      this._rs = () => this.resize(); addEventListener("resize", this._rs); if (!this._th) { this._th = 1; setTimeout(() => Amb.makeThumbs(), 5000) }
      this._vis = () => { if (document.hidden) { this.stop(); Snd.ctx && Snd.master.gain.setTargetAtTime(0, Snd.ctx.currentTime, .2) } else if (this.cv) { this.start(); applySound() } }; document.addEventListener("visibilitychange", this._vis);
      // iOS/Safari: ses ilk dokunuşta açılabilir
      this._gest = () => { if (this.snd) this.setSound(true, true) }; el.addEventListener("pointerdown", this._gest, { passive: true });
    },
    unmount() {
      this.stop(); if (this._rs) removeEventListener("resize", this._rs); if (this._vis) document.removeEventListener("visibilitychange", this._vis);
      if (this.el && this._gest) this.el.removeEventListener("pointerdown", this._gest); if (this.cv) this.cv.remove(); this.cv = null; this.el = null;
    },
    resize() { const cv = this.cv; if (!cv || !this.el) return; const s = .75, w = Math.max(160, Math.round(innerWidth * s)), h = Math.max(240, Math.round(innerHeight * s)); cv.width = w; cv.height = h; this.W = w; this.H = h; SC[this.scene].init(w, h) },
    setScene(id) { if (!SC[id]) return; this.scene = id; this.save(); if (this.cv) { SC[id].init(this.W, this.H) } applySound() },
    setSound(on, fromGesture) { this.snd = !!on; Snd.on = !!on; if (on && !ensureCtx()) { Snd.on = false; return } this.save(); applySound() },
    setVol(v) { Snd.vol = clamp(v, 0, 1); this.save(); applySound() },
    get vol() { return Snd.vol },
    start() { if (this.running || !this.cv) return; this.running = true; this.last = performance.now(); const loop = n => { if (!this.running) return; this.raf = requestAnimationFrame(loop); const dt = Math.min(.1, (n - this.last) / 1000); if (n - this.last < 30) return; this.last = n; this.t += dt; const c = this.cv.getContext("2d"); try { const sc = SC[this.scene]; sc.draw(c, this.W, this.H, this.t, dt); finish(c, this.W, this.H, sc.fx) } catch (e) { if (window.__ambdbg) console.error("amb", e) } }; this.raf = requestAnimationFrame(loop) },
    stop() { this.running = false; cancelAnimationFrame(this.raf) },
  };
  /* Ses uygulama genelinde sürer (sekme değişince kesilmez); oyun ekranlarında susar. iOS arka plandan dönünce bağlamı yeniden başlatır. */
  Amb.thumb = id => TH[id] || null;
  Amb.makeThumbs = cb => {
    if (thBusy) return; thBusy = true; const ids = Object.keys(SC).filter(id => !TH[id]);
    const next = () => { const id = ids.shift(); if (!id) { thBusy = false; return } try { TH[id] = makeThumb(id) } catch (e) { } cb && cb(id); setTimeout(next, 40) };
    setTimeout(next, 120);
  };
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
