/* Draws the dot portrait (window.RH_DOTS) into a canvas, as in Astro-Wiki: dark dots small and blue, bright dots large and gold.
   The dots gather once when the canvas comes into view. Each dot has a depth (z), so the portrait turns a little towards
   the pointer, which gives it a slight 3D feel. Dots.mount(canvas) */
window.Dots = (function () {
  const C0 = [47, 85, 150], C1 = [150, 182, 232], C2 = [255, 210, 138];
  const col = (t) => { const a = t < .6 ? C0 : C1, b = t < .6 ? C1 : C2, u = t < .6 ? t / .6 : (t - .6) / .4; return `rgb(${[0, 1, 2].map((k) => Math.round(a[k] + (b[k] - a[k]) * u))})`; };
  const PAL = Array.from({ length: 16 }, (_, l) => col(l / 15));

  // depth from the coarse grid P.z (P.zg x P.zg, two hex digits each), bilinear, 0..1
  function depth(P, x, y) {
    if (!P.z) return 0;
    const G = P.zg, at = (i, j) => parseInt(P.z.substr(2 * (Math.min(G - 1, Math.max(0, j)) * G + Math.min(G - 1, Math.max(0, i))), 2), 16) / 255;
    const fx = (x + 1) / 2 * G - .5, fy = (y + 1) / 2 * G - .5, i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j;
    return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
  }

  function dots(P) {
    const N = P.n, DX = 2 / N, DY = DX * .866, out = [];
    for (let i = 0; i < P.d.length; i++) {
      const l = parseInt(P.d[i], 16); if (!l) continue;
      const r = Math.floor(i / N), c = i % N, x = -1 + DX / 2 + c * DX + (r % 2 ? DX / 2 : 0), y = -1 + DY / 2 + r * DY;
      const a = Math.random() * 6.283, s = 1.3 + Math.random() * 1.2, z = depth(P, x, y);
      out.push({ x, y, z, l, sx: Math.cos(a) * s, sy: Math.sin(a) * s, dl: Math.random() * .5 + Math.hypot(x, y) * .4 });
    }
    // by colour, so the canvas changes fill style only 15 times per frame
    out.sort((p, q) => p.l - q.l);
    return { D: out, DX };
  }

  // rot: [turn about the vertical axis, turn about the horizontal axis] in radians
  function draw(cv, S, t, rot) {
    const w = cv.width, R = w / 2 * .98, g = cv.getContext("2d"), sy = Math.sin(rot[0]), sx = Math.sin(rot[1]);
    g.clearRect(0, 0, cv.width, cv.height);
    let last = -1;
    for (const p of S.D) {
      let e = Math.max(0, Math.min(1, (t - p.dl) / 1.4)); e = 1 - Math.pow(1 - e, 3);
      if (p.l !== last) { g.fillStyle = PAL[p.l]; last = p.l; }
      g.globalAlpha = .35 + .65 * e;
      // depth around the middle of the body: near dots move further than far ones, and grow a little
      const d = (p.z - .5) * .32, px = p.x + d * sy, py = p.y + d * sx, k = 1 + d * .25 * (Math.abs(sy) + Math.abs(sx));
      g.beginPath();
      g.arc(w / 2 + (p.sx + (px - p.sx) * e) * R, w / 2 + (p.sy + (py - p.sy) * e) * R, R * S.DX * .5 * (.28 + .72 * p.l / 15) * k, 0, 6.283);
      g.fill();
    }
    g.globalAlpha = 1;
  }

  function mount(cv) {
    const S = dots(window.RH_DOTS), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let t = still ? 9 : 0, gathered = still, rot = [0, 0], aim = [0, 0], running = false;
    const size = () => { const dpr = Math.min(3, devicePixelRatio || 1); cv.width = cv.height = Math.round(cv.clientWidth * dpr); draw(cv, S, gathered ? 9 : t, rot); };
    new ResizeObserver(size).observe(cv);
    let t0 = 0;
    function frame(now) {
      if (!gathered) { t = (now - t0) / 1000; if (t > 2.6) gathered = true; }
      rot = rot.map((v, i) => v + (aim[i] - v) * .08);
      draw(cv, S, gathered ? 9 : t, rot);
      if (!gathered || Math.abs(aim[0] - rot[0]) + Math.abs(aim[1] - rot[1]) > .0005) requestAnimationFrame(frame); else running = false;
    }
    const kick = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
    const io = new IntersectionObserver((en) => {
      if (!en[0].isIntersecting || t0) return;
      io.disconnect(); t0 = performance.now(); if (!still) kick();
    }, { threshold: .3 });
    io.observe(cv);
    if (still) return;
    // turn towards the pointer, at most about 14 degrees
    addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const b = cv.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) return;
      const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
      aim = [Math.max(-1, Math.min(1, (e.clientX - cx) / innerWidth * 2)) * .25, Math.max(-1, Math.min(1, (e.clientY - cy) / innerHeight * 2)) * .25];
      kick();
    }, { passive: true });
  }
  return { mount };
})();
