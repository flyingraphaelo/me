/* Draws the dot portrait (window.RH_DOTS) into a canvas, as in Astro-Wiki: dark dots small and blue, bright dots large and gold.
   The dots gather once when the canvas comes into view. Dots.mount(canvas) */
window.Dots = (function () {
  const C0 = [47, 85, 150], C1 = [150, 182, 232], C2 = [255, 210, 138];
  const col = (t) => { const a = t < .6 ? C0 : C1, b = t < .6 ? C1 : C2, u = t < .6 ? t / .6 : (t - .6) / .4; return `rgb(${[0, 1, 2].map((k) => Math.round(a[k] + (b[k] - a[k]) * u))})`; };
  const PAL = Array.from({ length: 16 }, (_, l) => col(l / 15));

  function dots(P) {
    const N = P.n, DX = 2 / N, DY = DX * .866, out = [];
    for (let i = 0; i < P.d.length; i++) {
      const l = parseInt(P.d[i], 16); if (!l) continue;
      const r = Math.floor(i / N), c = i % N, x = -1 + DX / 2 + c * DX + (r % 2 ? DX / 2 : 0), y = -1 + DY / 2 + r * DY;
      const a = Math.random() * 6.283, s = 1.3 + Math.random() * 1.2;
      out.push({ x, y, l, sx: Math.cos(a) * s, sy: Math.sin(a) * s, dl: Math.random() * .5 + Math.hypot(x, y) * .4 });
    }
    return { D: out, DX };
  }

  function draw(cv, S, t) {
    const w = cv.width, R = w / 2, g = cv.getContext("2d");
    g.clearRect(0, 0, w, w);
    for (const p of S.D) {
      let e = Math.max(0, Math.min(1, (t - p.dl) / 1.4)); e = 1 - Math.pow(1 - e, 3);
      g.fillStyle = PAL[p.l]; g.globalAlpha = .35 + .65 * e;
      g.beginPath();
      g.arc(R + (p.sx + (p.x - p.sx) * e) * R * .96, R + (p.sy + (p.y - p.sy) * e) * R * .96, R * .96 * S.DX * .5 * (.28 + .72 * p.l / 15), 0, 6.283);
      g.fill();
    }
    g.globalAlpha = 1;
  }

  function mount(cv) {
    const S = dots(window.RH_DOTS), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let played = false;
    const size = () => { const css = cv.clientWidth, dpr = Math.min(2, devicePixelRatio || 1); cv.width = cv.height = Math.round(css * dpr); draw(cv, S, played || still ? 9 : 0); };
    new ResizeObserver(size).observe(cv);
    const io = new IntersectionObserver((en) => {
      if (!en[0].isIntersecting || played) return;
      played = true; io.disconnect();
      if (still) return draw(cv, S, 9);
      const t0 = performance.now();
      (function f(now) { const t = (now - t0) / 1000; draw(cv, S, t); if (t < 2.6) requestAnimationFrame(f); })(t0);
    }, { threshold: .3 });
    io.observe(cv);
  }
  return { mount };
})();
