// Earthrise: Erde über dem Mondhorizont, mit der Maus drehbar.
// Platzhalter, bis das echte Astro-Wiki-Modell (GLB) eingebunden ist.
// Aufruf: Earthrise.mount(element, { moon: true })
window.Earthrise = (function () {
  function noise2(seed) {
    const p = new Uint8Array(512);
    let s = seed;
    for (let i = 0; i < 256; i++) p[i] = i;
    for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [p[i], p[j]] = [p[j], p[i]]; }
    for (let i = 0; i < 256; i++) p[i + 256] = p[i];
    const f = (t) => t * t * (3 - 2 * t);
    const h = (x, y) => p[p[x & 255] + (y & 255)] / 255;
    return (x, y) => {
      const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
      const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
      const u = f(xf), v = f(yf);
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    };
  }
  function fbm(n, x, y, o) { let v = 0, a = .5, fr = 1; for (let i = 0; i < o; i++) { v += a * n(x * fr, y * fr); a *= .5; fr *= 2; } return v; }

  function earthTexture(w, h) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const g = c.getContext("2d"), img = g.createImageData(w, h), n = noise2(7), m = noise2(42);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      // nahtlos über die Längengrade: Rauschen auf einem Zylinder abtasten
      const lon = x / w * Math.PI * 2, lat = y / h;
      const cx = Math.cos(lon) * 2.2 + 5, cy = Math.sin(lon) * 2.2 + 5;
      const e = fbm(n, cx + lat * 3, cy + lat * 6, 5);
      const cl = fbm(m, cx * 1.6 + lat * 9, cy * 1.6 + lat * 4, 5);
      const polar = Math.abs(lat - .5) * 2;
      let r, gg, b;
      if (e > .53 || polar > .9) {
        const t = Math.min(1, (e - .53) * 5);
        r = 96 + t * 70; gg = 112 + t * 40; b = 70 + t * 20;
        if (polar > .82) { r = gg = b = 235; }
      } else { const d = Math.max(0, .53 - e) * 2; r = 18 - d * 10; gg = 52 - d * 20; b = 110 - d * 30; }
      const cv = Math.max(0, (cl - .5) * 3.2);
      r += (245 - r) * Math.min(1, cv); gg += (248 - gg) * Math.min(1, cv); b += (252 - b) * Math.min(1, cv);
      const i = (y * w + x) * 4; img.data[i] = r; img.data[i + 1] = gg; img.data[i + 2] = b; img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0); return c;
  }

  function moonTexture(w, h) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const g = c.getContext("2d"), img = g.createImageData(w, h), n = noise2(3);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const v = 95 + fbm(n, x / 30, y / 30, 5) * 120;
      const i = (y * w + x) * 4; img.data[i] = v; img.data[i + 1] = v * .98; img.data[i + 2] = v * .95; img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 260; k++) {
      const x = rnd() * w, y = rnd() * h, r = 2 + rnd() ** 3 * 40;
      const gr = g.createRadialGradient(x - r * .2, y - r * .2, r * .2, x, y, r);
      gr.addColorStop(0, "rgba(30,30,30,.35)"); gr.addColorStop(.8, "rgba(40,40,40,.15)"); gr.addColorStop(1, "rgba(220,220,210,.25)");
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    return c;
  }

  function mount(el, opts = {}) {
    const THREE = window.THREE;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, .1, 500);

    const sun = new THREE.DirectionalLight(0xffffff, 1.6);
    sun.position.set(-7, 1.2, 1.5);
    scene.add(sun, new THREE.AmbientLight(0x1a2740, .35));

    const earth = new THREE.Group();
    const tex = new THREE.CanvasTexture(earthTexture(1024, 512));
    const globe = new THREE.Mesh(new THREE.SphereGeometry(3, 64, 48), new THREE.MeshPhongMaterial({ map: tex, shininess: 18, specular: 0x334466 }));
    const glow = new THREE.Mesh(new THREE.SphereGeometry(3.08, 64, 48), new THREE.MeshBasicMaterial({ color: 0x6fa8ff, transparent: true, opacity: .18, side: THREE.BackSide, blending: THREE.AdditiveBlending }));
    earth.add(globe, glow);
    earth.rotation.z = .41;
    scene.add(earth);

    let moon;
    if (opts.moon !== false) {
      moon = new THREE.Mesh(new THREE.SphereGeometry(100, 128, 96), new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(moonTexture(2048, 1024)) }));
      moon.rotation.x = Math.PI / 2;
      scene.add(moon);
    }

    const stars = new THREE.BufferGeometry(), pos = [];
    for (let i = 0; i < 900; i++) { const t = Math.random() * Math.PI * 2, u = Math.random() * 2 - 1, r = 200; pos.push(r * Math.sqrt(1 - u * u) * Math.cos(t), r * u, -Math.abs(r * Math.sqrt(1 - u * u) * Math.sin(t))); }
    stars.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    scene.add(new THREE.Points(stars, new THREE.PointsMaterial({ color: 0xffffff, size: .5, transparent: true, opacity: .55 })));

    function layout() {
      const w = el.clientWidth, h = el.clientHeight;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%"; renderer.domElement.style.height = "100%";
      camera.aspect = w / h;
      const narrow = camera.aspect < 1;
      camera.fov = narrow ? 42 : 30;
      camera.position.set(0, 0, 0); camera.lookAt(0, 0, -1);
      const drop = narrow ? 2.2 : 0;
      earth.position.set(narrow ? 0 : (opts.offsetX ?? 0), (opts.moon === false ? 0 : 1.1) - drop, opts.z ?? -32);
      if (moon) moon.position.set(0, -101.2 - drop * 1.25, -40);
      camera.updateProjectionMatrix();
    }
    const ro = new ResizeObserver(layout); ro.observe(el); layout();

    // Drehen per Ziehen; ein Klick ohne Ziehen folgt dem Link drumherum
    let drag = null, moved = false, vel = .0018;
    el.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY }; moved = false; });
    addEventListener("pointermove", (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
      globe.rotation.y += dx * .008; globe.rotation.x = Math.max(-.6, Math.min(.6, globe.rotation.x + dy * .005));
      vel = dx * .0008; drag = { x: e.clientX, y: e.clientY };
    });
    addEventListener("pointerup", () => { drag = null; });
    el.addEventListener("click", (e) => { if (moved) e.preventDefault(); });

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    (function loop() {
      if (!drag) { vel += (.0018 - vel) * .02; if (!still) globe.rotation.y += vel; }
      renderer.render(scene, camera);
      requestAnimationFrame(loop);
    })();
  }
  return { mount };
})();
