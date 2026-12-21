/* Earthrise in the Astro-Wiki style: the Earth at night with golden city lights (NASA Black Marble) and a thin lit crescent,
   rising over the Moon's horizon (NASA SVS CGI Moon Kit). Both maps are public domain. Drag turns the Earth; a click without
   dragging follows the link around the canvas. Earthrise.mount(element, {x, y, size}) */
window.Earthrise = (function () {
  function mount(el, opts = {}) {
    const THREE = window.THREE;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1, .1, 1000);
    const sunDir = new THREE.Vector3(-1, .25, -.25).normalize();
    const load = new THREE.TextureLoader();

    // Earth: shader with day shade, night lights, graticule and a thin atmosphere
    const lights = load.load(opts.lights || "assets/earth-lights.jpg");
    const earthMat = new THREE.ShaderMaterial({
      uniforms: { lights: { value: lights }, sun: { value: sunDir } },
      vertexShader: `varying vec3 vN; varying vec2 vUv; varying vec3 vW; varying vec3 vV;
        void main(){ vUv=uv; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz;
        vV=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }`,
      fragmentShader: `uniform sampler2D lights; uniform vec3 sun; varying vec3 vN; varying vec2 vUv; varying vec3 vV;
        void main(){ float d=dot(normalize(vN),sun); float day=smoothstep(-.08,.18,d);
          vec3 base=mix(vec3(.02,.04,.09), vec3(.20,.32,.55)*(.35+.65*max(d,0.)), day);
          float L=texture2D(lights,vUv).r; L=pow(L,1.1)*2.6*(1.-day);
          vec3 c=mix(base, vec3(1.,.79,.47), clamp(L,0.,1.));
          vec2 g=abs(fract(vUv*vec2(24.,12.))-.5); float line=1.-smoothstep(.0,.018,min(g.x*.5,g.y));
          c+=vec3(.18,.28,.45)*line*.18;
          float rim=pow(1.-max(dot(normalize(vN),vV),0.),3.);
          c+=vec3(.35,.55,1.)*rim*(.15+.85*smoothstep(-.2,.4,d));
          gl_FragColor=vec4(c,1.); }`
    });
    const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), earthMat);
    const tilt = new THREE.Group(); tilt.add(earth); tilt.rotation.z = .41; tilt.rotation.x = .25;
    scene.add(tilt);
    const halo = new THREE.Mesh(new THREE.SphereGeometry(1.06, 64, 48), new THREE.ShaderMaterial({
      uniforms: { sun: { value: sunDir } }, transparent: true, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vV=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }`,
      fragmentShader: `uniform vec3 sun; varying vec3 vN; varying vec3 vV; void main(){ float r=pow(1.-abs(dot(vN,vV)),4.); float s=smoothstep(-.3,.5,dot(vN,sun)); gl_FragColor=vec4(vec3(.35,.6,1.)*r*s*.9, r*s*.9); }`
    }));
    scene.add(halo);

    // Moon: a large sphere below, lit by the same Sun
    const moonTex = load.load(opts.moon || "assets/moon-tex.jpg");
    const moon = new THREE.Mesh(new THREE.SphereGeometry(40, 160, 120), new THREE.MeshLambertMaterial({ map: moonTex, color: 0xb8b3a8 }));
    moon.rotation.set(1.2, 2.2, 0);
    const sun = new THREE.DirectionalLight(0xfff6ea, 1.7); sun.position.set(-.5, 1, .5);
    scene.add(moon, sun, new THREE.AmbientLight(0x223355, .05));

    // stars
    const sg = new THREE.BufferGeometry(), sp = [];
    for (let i = 0; i < 1400; i++) { const t = Math.random() * 6.283, u = Math.random() * 2 - 1, r = 300, q = Math.sqrt(1 - u * u); sp.push(r * q * Math.cos(t), Math.abs(r * u) * .8 + 10, -Math.abs(r * q * Math.sin(t)) - 50); }
    sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
    scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xcfd8ff, size: .7, sizeAttenuation: true, transparent: true, opacity: .6 })));

    function layout() {
      const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
      renderer.setSize(w, h, false); renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
      camera.aspect = w / h; camera.position.set(0, 0, 0); camera.lookAt(0, 0, -1);
      const narrow = w / h < 1.1, dist = opts.dist ?? 9;
      const x = narrow ? 0 : (opts.x ?? 0), y = opts.y ?? -0.2;
      tilt.position.set(x * dist * .45, y * dist * .3, -dist); halo.position.copy(tilt.position);
      moon.position.set(0, -40 - (opts.horizon ?? 2.2), -dist - 8);
      camera.updateProjectionMatrix();
    }
    new ResizeObserver(layout).observe(el); layout();

    let drag = null, moved = false, vel = .0012;
    el.addEventListener("pointerdown", (e) => { drag = { x: e.clientX }; moved = false; });
    addEventListener("pointermove", (e) => { if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 3) moved = true; earth.rotation.y += dx * .006; vel = dx * .0006; drag.x = e.clientX; });
    addEventListener("pointerup", () => { drag = null; });
    el.addEventListener("click", (e) => { if (moved) e.preventDefault(); });
    earth.rotation.y = opts.lon ?? -2.4;

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let visible = true;
    new IntersectionObserver((en) => { visible = en[0].isIntersecting; }).observe(el);
    (function loop() {
      if (visible) { if (!drag) { vel += (.0012 - vel) * .03; if (!still) earth.rotation.y += vel; } renderer.render(scene, camera); }
      requestAnimationFrame(loop);
    })();
  }
  return { mount };
})();
