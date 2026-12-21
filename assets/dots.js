/* Draws the dot portrait (window.RH_DOTS) into a canvas, as in Astro-Wiki: dark dots small and blue, bright dots large and gold.
   The portrait stays flat; depth comes only from light and shadow: a soft light that follows the pointer (or drifts slowly
   on touch screens) makes the dots under it a little larger and brighter, and the shadow behind the portrait (CSS filter,
   offset by --shx/--shy) falls away from the light. The canvas is larger than the portrait (PAD), so the dots fly in from
   all around once, fading in, without a visible box. Behind the dots lies a solid silhouette in the page colour, so the
   Moon of the cover does not show through the gaps; it fades in as the dots land. Dots.mount(canvas) */
window.Dots = (function () {
  const C0 = [47, 85, 150], C1 = [150, 182, 232], C2 = [255, 210, 138], PAD = 1.6;
  const col = (t) => { t = Math.min(1, t); const a = t < .64 ? C0 : C1, b = t < .64 ? C1 : C2, u = t < .64 ? t / .64 : (t - .64) / .36; return `rgb(${[0, 1, 2].map((k) => Math.round(a[k] + (b[k] - a[k]) * u))})`; };
  const LV = 24, PAL = Array.from({ length: LV }, (_, l) => col(l / 15)); // levels above 15 are the lit ones

  function dots(P) {
    const N = P.n, DX = 2 / N, DY = DX * .866, out = [];
    for (let i = 0; i < P.d.length; i++) {
      const l = parseInt(P.d[i], 16); if (!l) continue;
      const r = Math.floor(i / N), c = i % N, x = -1 + DX / 2 + c * DX + (r % 2 ? DX / 2 : 0), y = -1 + DY / 2 + r * DY;
      const a = Math.random() * 6.283, s = .9 + Math.random() * .55; // start somewhere around the portrait, inside the canvas
      out.push({ x, y, l, sx: Math.cos(a) * s * PAD * .95, sy: Math.sin(a) * s * PAD * .95, dl: Math.random() * .7 + Math.hypot(x, y) * .5 });
    }
    return { D: out, DX };
  }

  // the silhouette: every cell that has a dot, drawn once per canvas size in the page colour
  function backing(S, w) {
    if (S.bw === w) return S.bk;
    const c = document.createElement("canvas"), g = c.getContext("2d"), R = w / 2 / PAD, r = R * S.DX * .72;
    c.width = c.height = w; g.fillStyle = "#030f22"; g.beginPath();
    for (const p of S.D) { const x = w / 2 + p.x * R, y = w / 2 + p.y * R; g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.283); }
    g.fill(); S.bw = w; S.bk = c; return c;
  }

  function draw(cv, S, t, L) {
    const w = cv.width, R = w / 2 / PAD, g = cv.getContext("2d");
    g.clearRect(0, 0, w, w);
    const ti = t * 2; // the fly-in runs at double speed
    const b = Math.max(0, Math.min(1, (ti - 1.2) / 1.8));
    if (b > 0) { g.globalAlpha = b * b * (3 - 2 * b); g.drawImage(backing(S, w), 0, 0); }
    for (const p of S.D) {
      let e = Math.max(0, Math.min(1, (ti - p.dl) / 2)); e = 1 - Math.pow(1 - e, 3);
      if (e <= 0) continue;
      // the light: a wide soft spot, stronger on bright dots, so it reads as a raised surface
      const q = Math.exp(-((p.x - L[0]) ** 2 + (p.y - L[1]) ** 2) / .7), lit = p.l * (.8 + .29 * q) + q * 3.5 * (.3 + .7 * p.l / 15);
      g.globalAlpha = e; g.fillStyle = PAL[Math.min(LV - 1, Math.round(lit))];
      g.beginPath();
      g.arc(w / 2 + (p.sx + (p.x - p.sx) * e) * R, w / 2 + (p.sy + (p.y - p.sy) * e) * R, R * S.DX * .5 * (.28 + .72 * Math.min(1.15, lit / 15)), 0, 6.283);
      g.fill();
    }
    g.globalAlpha = 1;
  }

  function mount(cv) {
    const S = dots(window.RH_DOTS), still = matchMedia("(prefers-reduced-motion: reduce)").matches, box = cv.parentElement;
    let t0 = null, t = still ? 99 : 0, L = [-.45, -.55], aim = [-.45, -.55], pointer = false, running = false, vis = false, drawn = [9, 9];
    const size = () => { const dpr = Math.min(3, devicePixelRatio || 1); cv.width = cv.height = Math.round(cv.clientWidth * dpr); draw(cv, S, t, L); };
    new ResizeObserver(size).observe(cv);
    function shadow() { box.style.setProperty("--shx", (-L[0] * 14).toFixed(1) + "px"); box.style.setProperty("--shy", (8 - L[1] * 10).toFixed(1) + "px"); }
    function frame(now) {
      if (t0 !== null) t = (now - t0) / 1000;
      // with no pointer the light drifts slowly across the face
      if (!pointer && !still) aim = [-.15 + .45 * Math.sin(t * .23), -.45 + .15 * Math.cos(t * .31)];
      L[0] += (aim[0] - L[0]) * .07; L[1] += (aim[1] - L[1]) * .07;
      if (t < 1.8 || Math.hypot(L[0] - drawn[0], L[1] - drawn[1]) > .008) { draw(cv, S, t, L); shadow(); drawn = [L[0], L[1]]; } // a slow light needs only a few redraws
      if (vis && !still) requestAnimationFrame(frame); else running = false;
    }
    const kick = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
    new IntersectionObserver((en) => {
      vis = en[0].isIntersecting;
      if (vis && t0 === null) t0 = performance.now();
      if (vis) kick();
    }, { threshold: .05 }).observe(box);
    if (still) { shadow(); return; }
    addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const b = box.getBoundingClientRect();
      pointer = true;
      aim = [Math.max(-1.4, Math.min(1.4, (e.clientX - (b.left + b.width / 2)) / (b.width / 2) * .6)), Math.max(-1.2, Math.min(1.2, (e.clientY - (b.top + b.height / 2)) / (b.height / 2) * .6))];
    }, { passive: true });
  }
  return { mount };
})();
