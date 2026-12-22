/* Earthrise from the Astro-Wiki model: the Earth as in the library's night view (Astro-Wiki night.js and globe.js: the
   schematic map earth-map.jpg from Natural Earth, a soft day/night line and golden city lights from NASA's night-lights map
   earth-lights.jpg) rises over the Moon's horizon (NASA LRO albedo moon-tex.jpg, with craters drawn in the shader, lit by a
   low Sun). All maps are public domain.
   The Earth rises once when the cover comes into view; dragging the Earth turns it (it is not a link).
   The caption (.cover__cap, its "Astro-Wiki" links to astro-wiki.com) is drawn as SVG text that follows the curve of the Moon's horizon.
   Earthrise.mount(element, {ex, ey, er, hy, ex_narrow, ey_narrow, er_narrow, hy_narrow}) — positions in screen units:
   ex, ey centre of the Earth (-1..1), er its radius as a share of the screen height, hy the height of the horizon in the middle. */
window.Earthrise = (function () {
  const NOISE = `
    float hash(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
    float vnoise(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
      return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
                 mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); }
    float fbm(vec3 p){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*vnoise(p); p*=2.03; a*=.5; } return s; }`;

  function mount(el, opts = {}) {
    const THREE = window.THREE;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    el.appendChild(renderer.domElement);
    const FOV = 30, scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(FOV, 1, .1, 2000);
    const sun = new THREE.Vector3(.8, .32, -.5).normalize();
    let ready = false; const manager = new THREE.LoadingManager(() => { ready = true; });
    const load = new THREE.TextureLoader(manager), aniso = renderer.capabilities.getMaxAnisotropy();
    const tex = (src) => { const t = load.load(src); t.anisotropy = aniso; return t; };

    // Earth: the library's night view of Astro-Wiki (night.js): the map of globe.js underneath, a soft day/night line,
    // a little daylight and golden city lights on the night side
    const earthMat = new THREE.ShaderMaterial({
      uniforms: { map: { value: tex("assets/earth-map.jpg") }, lights: { value: tex("assets/earth-lights.jpg") }, sun: { value: sun } },
      vertexShader: `varying vec3 vN; varying vec2 vUv; varying vec3 vV;
        void main(){ vUv=uv; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.);
          vV=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }`,
      fragmentShader: `uniform sampler2D map, lights; uniform vec3 sun; varying vec3 vN; varying vec2 vUv; varying vec3 vV;
        void main(){ vec3 n=normalize(vN); float Z=max(dot(n,vV),0.);
          vec3 base=texture2D(map,vUv).rgb*(.8+.35*Z);
          float dd=dot(n,sun), day=smoothstep(0.,1.,clamp((dd+.1)/.22,0.,1.)), nt=1.-day;
          float oa=.58*nt+.2*day*(.4+.6*max(0.,dd));
          vec3 ov=(nt*vec3(4.,7.,16.)+day*vec3(120.,165.,235.))/255.;
          float lv=texture2D(lights,vUv).r*nt*min(1.,Z*2.2+.15); lv=min(1.,lv*1.7);
          vec3 c=ov*(1.-lv)*oa+vec3(1.,.79,.47)*lv; oa=oa*(1.-lv)+lv; if(oa>0.) c/=oa;
          vec3 col=mix(base,c,oa);
          col=mix(col,vec3(.17,.23,.33),smoothstep(.12,.0,Z)*.6);
          gl_FragColor=vec4(col,1.); }`
    });
    const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), earthMat);
    const tilt = new THREE.Group(); tilt.add(earth); tilt.rotation.z = .41;
    // the air as in globe.js: a soft blue ring from just inside the edge to 1.09 radii
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      vertexShader: `varying vec2 vP; void main(){ vP=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `varying vec2 vP; void main(){ float r=length(vP); float a=.28*smoothstep(.96,.99,r)*(1.-smoothstep(.99,1.09,r)); gl_FragColor=vec4(.43,.63,1.,a); }`
    }));
    const air = new THREE.Group(); air.add(halo); scene.add(tilt, air);

    // Moon: a large sphere below the camera; albedo from the LRO map, craters drawn in the shader, lit by a low Sun
    const R = 48, ALT = 3;
    const moonMat = new THREE.ShaderMaterial({
      uniforms: { map: { value: tex("assets/moon-tex.jpg") }, sun: { value: sun }, rot: { value: new THREE.Matrix3() } },
      vertexShader: `varying vec3 vO; varying vec3 vW; varying vec3 vN;
        void main(){ vO=position; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
      fragmentShader: `uniform sampler2D map; uniform vec3 sun; uniform mat3 rot; varying vec3 vO; varying vec3 vW; varying vec3 vN;
        float h1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
        float craters(vec2 q, float pix){ float s=0.;
          for(int o=0;o<4;o++){ float f=pow(2.2,float(o)); vec2 p=q*f; float fade=1.-smoothstep(.15,.45,pix*f);
            if(fade<=0.) break; vec2 i=floor(p);
            for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 c=i+vec2(x,y); float k=h1(c);
              if(k<.62-.12*float(o)) continue; vec2 ctr=c+vec2(h1(c+7.1),h1(c+3.3)); float r=.12+.36*pow(h1(c+1.7),2.);
              float d=length(p-ctr)/r;
              s+=fade/f*( d<1. ? (d*d-1.)*.55 : 0. ) + fade/f*.22*exp(-pow((d-1.)/.22,2.)); }
          }
          return s; }
        ${NOISE}
        float height(vec2 xz, float pix){ vec2 uv=vec2(.36,.52)+xz/(${R}.*5.2);
          return craters(xz*.9,pix*.9)*.13+(fbm(vec3(xz*.35,1.))-.5)*.35+(dot(texture2D(map,uv).rgb,vec3(.333))-.5)*.06; }
        void main(){
          float pix=length(fwidth(vO.xz)), e=max(pix*.5,.004);
          float H=height(vO.xz,pix), hx=height(vO.xz+vec2(e,0.),pix), hz=height(vO.xz+vec2(0.,e),pix);
          vec3 no=normalize(normalize(vO)-vec3((hx-H)/e,0.,(hz-H)/e)*.9);
          vec3 n=normalize(rot*no);
          vec2 uv=vec2(.36,.52)+vO.xz/(${R}.*5.2);
          float a=dot(texture2D(map,uv).rgb,vec3(.333));
          vec3 v=normalize(cameraPosition-vW); float mu0=max(dot(n,sun),0.), mu=max(dot(n,v),.02);
          float ls=mu0/(mu0+mu)*1.6;
          vec3 col=vec3(.72,.74,.79)*(.55+.9*a)*ls+vec3(.016,.024,.047);
          gl_FragColor=vec4(col,1.); }`
    });
    const moon = new THREE.Mesh(new THREE.SphereGeometry(R, 256, 160), moonMat);
    scene.add(moon);

    // a few faint stars
    const sg = new THREE.BufferGeometry(), sp = [];
    for (let i = 0; i < 700; i++) { const t = (Math.random() - .5) * 1.6, u = Math.random() * .7 - .05; sp.push(900 * Math.sin(t), 900 * u, -900 * Math.cos(t)); }
    sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
    scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xcfd8ff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: .45 })));

    const DE = 260; // distance of the Earth
    let rise = 0, place = { x: 0, y: 0, y0: 0, r: 1 };
    function layout() {
      const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
      renderer.setSize(w, h, false); renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
      camera.aspect = w / h; camera.updateProjectionMatrix();
      const narrow = w / h < 1.1, o = (k, d) => (narrow ? opts[k + "_narrow"] : undefined) ?? opts[k] ?? d;
      const th = Math.tan(FOV / 2 * Math.PI / 180), hy = o("hy", -.2);
      // pitch so that the horizon stands at hy in the middle of the screen; the world's up in camera space
      const dip = Math.acos(R / (R + ALT)), phi = dip + Math.atan(hy * th);
      const up = new THREE.Vector3(0, Math.cos(phi), Math.sin(phi));
      moon.position.copy(up).multiplyScalar(-(R + ALT));
      moon.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), up);
      moon.updateMatrix(); moonMat.uniforms.rot.value.setFromMatrix4(moon.matrix);
      const ey = o("ey", .25), er = o("er", .09);
      place = { x: o("ex", .4) * th * camera.aspect * DE, y: ey * th * DE, y0: (hy - er * 2 - .2) * th * DE, r: er * 2 * th * DE };
      tilt.scale.setScalar(place.r);
      setEarth();
      horizon();
      placeSpin();
    }
    // the handwritten "give it a spin": its arrow ends just outside the Earth's upper right, where the Earth comes to rest
    const spin = el.querySelector(".cover__spin"); let spun = false;
    function placeSpin() {
      if (!spin) return;
      const w = el.clientWidth, h = el.clientHeight, v = new THREE.Vector3(place.x, place.y, -DE).project(camera), th = Math.tan(FOV / 2 * Math.PI / 180);
      const r = place.r / DE / th * h / 2;
      spin.style.left = ((v.x + 1) / 2 * w + r * .97 - 6).toFixed(0) + "px"; spin.style.top = ((1 - v.y) / 2 * h - r * .56 - 36).toFixed(0) + "px";
    }
    function setEarth() { const e = 1 - Math.pow(1 - rise, 3); tilt.position.set(place.x, place.y0 + (place.y - place.y0) * e, -DE); const k = 1 + 1.3 * place.r / DE; air.position.copy(tilt.position).multiplyScalar(k); air.scale.setScalar(place.r * k); }

    // where the Earth is on the screen, to make only the Earth draggable
    const onEarth = (e) => {
      const b = el.getBoundingClientRect(), v = tilt.position.clone().project(camera), th = Math.tan(FOV / 2 * Math.PI / 180);
      const cx = (v.x + 1) / 2 * b.width, cy = (1 - v.y) / 2 * b.height, r = place.r / DE / th * b.height / 2 * 1.08;
      return Math.hypot(e.clientX - b.left - cx, e.clientY - b.top - cy) < r;
    };
    let drag = null, vel = .0008;
    // the Earth can only be turned (a small surprise for those who try); the link is in the caption
    el.addEventListener("pointerdown", (e) => { if (!onEarth(e)) return; drag = { x: e.clientX }; spun = true; spin?.classList.remove("on"); el.style.cursor = "grabbing"; if (e.pointerType === "mouse") e.preventDefault(); });
    addEventListener("pointermove", (e) => {
      if (!drag) { if (e.pointerType === "mouse") el.style.cursor = onEarth(e) ? "grab" : ""; return; }
      const dx = e.clientX - drag.x; earth.rotation.y += dx * .006; vel = dx * .0006; drag.x = e.clientX;
    });
    const end = () => { if (drag) { drag = null; el.style.cursor = ""; } };
    addEventListener("pointerup", end); addEventListener("pointercancel", end);

    // the caption on the Moon's horizon: the horizon circle (where lines from the camera touch the Moon) projected to the screen.
    // The SVG copy is the one people see and click; the plain caption stays for the language switch.
    const cap = el.querySelector(".cover__cap"), NS = "http://www.w3.org/2000/svg";
    let svg = null, pathEl = null, textEl = null;
    if (cap) {
      cap.setAttribute("aria-hidden", "true"); cap.querySelectorAll("a").forEach((a) => (a.tabIndex = -1));
      svg = document.createElementNS(NS, "svg"); svg.setAttribute("class", "cover__curve");
      pathEl = document.createElementNS(NS, "path"); pathEl.id = "cover-horizon"; pathEl.setAttribute("fill", "none");
      textEl = document.createElementNS(NS, "text"); svg.append(pathEl, textEl); el.appendChild(svg);
      const copy = (from, to) => from.childNodes.forEach((n) => {
        if (n.nodeType === 3) { if (n.textContent) { const t = document.createElementNS(NS, "tspan"); t.textContent = n.textContent; to.appendChild(t); } return; }
        if (n.nodeName === "A") {
          const a = document.createElementNS(NS, "a"); a.setAttribute("href", n.getAttribute("href")); a.setAttribute("rel", "noopener"); a.setAttribute("class", "a");
          copy(n, a); to.appendChild(a); return;
        }
        const t = document.createElementNS(NS, "tspan"); if (n.nodeName === "B") t.setAttribute("class", "b");
        if (n.querySelector && n.querySelector("a")) { copy(n, to); return; }
        t.textContent = n.textContent; to.appendChild(t);
      });
      const fill = () => {
        const tp = document.createElementNS(NS, "textPath"); tp.setAttribute("href", "#cover-horizon"); tp.setAttribute("startOffset", "100%"); tp.setAttribute("text-anchor", "end");
        copy(cap, tp); textEl.replaceChildren(tp);
      };
      fill(); new MutationObserver(fill).observe(cap, { subtree: true, childList: true, characterData: true });
    }
    function horizon() {
      if (!svg) return;
      const w = el.clientWidth, h = el.clientHeight, gut = w < 720 ? 16 : Math.max(16, (w - 1240) / 2 + 48), d = R + ALT, up = moon.position.clone().multiplyScalar(-1 / d);
      const hc = up.clone().multiplyScalar(-d + R * R / d), rh = R * Math.sqrt(1 - R * R / (d * d));
      const e1 = new THREE.Vector3(1, 0, 0), e2 = new THREE.Vector3().crossVectors(up, e1).normalize();
      const pts = [];
      for (let a = 0; a < 6.283; a += .004) {
        const p = hc.clone().addScaledVector(e1, rh * Math.cos(a)).addScaledVector(e2, rh * Math.sin(a));
        if (p.z > -.5) continue; // behind the camera
        const v = p.project(camera), x = (v.x + 1) / 2 * w, y = (1 - v.y) / 2 * h - 9;
        if (x > 0 && x < w - gut && y > 0 && y < h) pts.push([x, y]);
      }
      pts.sort((a, b) => a[0] - b[0]);
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      pathEl.setAttribute("d", pts.length ? "M" + pts.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L") : "");
    }
    new ResizeObserver(layout).observe(el); layout();
    earth.rotation.y = opts.lon ?? -2.2;

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let visible = true, t0 = null, last = performance.now();
    if (still) { rise = 1; setEarth(); }
    new IntersectionObserver((en) => { visible = en[0].isIntersecting; }).observe(el);
    (function loop(now) {
      if (visible) {
        const dt = Math.min(.05, (now - last) / 1000);
        if (!still) {
          if (t0 === null && ready) t0 = now;
          if (rise < 1 && t0 !== null) { rise = Math.min(1, (now - t0) / 1000 / (opts.riseTime ?? 3.5)); setEarth(); }
          if (!drag) { vel += (.0008 - vel) * .03; earth.rotation.y += vel; }
        }
        if (spin && !spun && (still || rise === 1)) spin.classList.add("on");
        renderer.render(scene, camera);
      }
      last = now;
      requestAnimationFrame(loop);
    })(performance.now());
  }
  return { mount };
})();
