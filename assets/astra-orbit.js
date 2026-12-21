/* Background of the ASTRA Bonn project card: the ASTRA Bonn logo as on the loader of astra-bonn.space, in a slow loop.
   The star travels round the orbit of the logo's two arcs and draws them; they fade behind it. The star shows only
   where the arcs are, and fades out in their gaps. Pictures: astra-loader-*.png (400 x 280 units); the orbit ellipse
   is the one the loader fits to the arcs. AstraOrbit.mount(canvas) */
window.AstraOrbit = (function () {
  const CX = 176.4, CY = 144.3, A = 168.1, B = 113.7, PHI = 155.1 * Math.PI / 180, co = Math.cos(PHI), si = Math.sin(PHI);
  const E = (t) => { const ex = A * Math.cos(t), ey = B * Math.sin(t); return [CX + ex * co - ey * si, CY + ex * si + ey * co]; };
  const load = (s) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = s; });

  function mount(cv) {
    const box = cv.parentElement, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    Promise.all(["assets/astra-loader-logo-noarcs.png", "assets/astra-loader-arcs.png", "assets/astra-loader-star-sm.png"].map(load)).then(([word, arcs, star]) => {
      // where the arcs are: the star shows only on them, so it fades out where the logo's arcs have their gaps
      const ac = document.createElement("canvas"); ac.width = 400; ac.height = 280; const ag = ac.getContext("2d"); ag.drawImage(arcs, 0, 0);
      const aa = ag.getImageData(0, 0, 400, 280).data;
      const onArc = (p) => { for (let a = 0; a < 6.283; a += .785) for (const r of [0, 4, 8]) { const x = Math.round(p[0] + r * Math.cos(a)), y = Math.round(p[1] + r * Math.sin(a)); if (x >= 0 && y >= 0 && x < 400 && y < 280 && aa[(y * 400 + x) * 4 + 3] > 40) return true; } return false; };
      const g = cv.getContext("2d"), mk = document.createElement("canvas"), m = mk.getContext("2d"), L = document.createElement("canvas"), l = L.getContext("2d");
      let P = [.75, .2], aim = null, vis = false, run = false, sa = 1, t0 = performance.now();
      function draw(t) {
        const W = cv.width, H = cv.height, k = Math.min(W * .33, H * .36) / 400, ox = W - 400 * k - W * .07, oy = H * .08;
        const th = 4.2 + t * .55, p = E(th), back = p[1] < CY;
        sa += ((onArc(p) ? 1 : 0) - sa) * (still ? 1 : .12);
        g.clearRect(0, 0, W, H);
        const gr = g.createRadialGradient(P[0] * W, P[1] * H, 0, P[0] * W, P[1] * H, W * .6);
        gr.addColorStop(0, "rgba(40,80,150,.32)"); gr.addColorStop(1, "rgba(3,15,34,0)"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
        // the arcs only where the star has passed, brighter close behind it
        m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, W, H);
        m.setTransform(k, 0, 0, k, ox, oy); m.translate(CX, CY); m.rotate(PHI); m.scale(A, B); m.fillStyle = "#fff";
        for (let i = 0, N = 26, span = 2.8; i < N; i++) { m.globalAlpha = Math.pow(1 - i / N, 1.4); m.beginPath(); m.moveTo(0, 0); m.arc(0, 0, 3, th - span * (i + 1) / N, th - span * i / N + .01); m.closePath(); m.fill(); }
        l.clearRect(0, 0, W, H); l.globalCompositeOperation = "source-over"; l.drawImage(arcs, ox, oy, 400 * k, 280 * k);
        l.globalCompositeOperation = "destination-in"; l.drawImage(mk, 0, 0); l.globalCompositeOperation = "source-over";
        g.globalAlpha = .16; g.drawImage(arcs, ox, oy, 400 * k, 280 * k); g.globalAlpha = .9; g.drawImage(L, 0, 0);
        const sx = ox + p[0] * k, sy = oy + p[1] * k, sc = (.85 + .35 * (p[1] - CY + B) / (2 * B)) * k;
        const drawStar = () => {
          if (sa < .02) return;
          g.globalAlpha = sa;
          const h = g.createRadialGradient(sx, sy, 0, sx, sy, 60 * sc); h.addColorStop(0, "rgba(255,220,150,.5)"); h.addColorStop(1, "rgba(255,220,150,0)");
          g.fillStyle = h; g.fillRect(sx - 60 * sc, sy - 60 * sc, 120 * sc, 120 * sc);
          g.drawImage(star, sx - 23 * sc, sy - 26 * sc, 47 * sc, 53 * sc);
        };
        if (back) drawStar();
        g.globalAlpha = .8; g.drawImage(word, ox, oy, 400 * k, 280 * k);
        if (!back) drawStar();
        g.globalAlpha = 1;
      }
      const size = () => { const r = Math.min(2, devicePixelRatio || 1); cv.width = mk.width = L.width = cv.clientWidth * r; cv.height = mk.height = L.height = cv.clientHeight * r; draw(still ? 2 : (performance.now() - t0) / 1000); };
      new ResizeObserver(size).observe(cv);
      if (still) return;
      box.addEventListener("pointermove", (e) => { const b = box.getBoundingClientRect(); aim = [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; });
      box.addEventListener("pointerleave", () => { aim = null; });
      const frame = (now) => {
        const t = (now - t0) / 1000, a = aim || [.75 + .12 * Math.sin(t * .25), .22 + .08 * Math.cos(t * .33)];
        P = [P[0] + (a[0] - P[0]) * .06, P[1] + (a[1] - P[1]) * .06];
        draw(t);
        if (vis) requestAnimationFrame(frame); else run = false;
      };
      new IntersectionObserver((en) => { vis = en[0].isIntersecting; if (vis && !run) { run = true; requestAnimationFrame(frame); } }).observe(box);
    });
  }
  return { mount };
})();
