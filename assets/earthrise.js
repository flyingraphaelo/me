/* Earthrise: the Earth rises over the Moon's horizon, in the Astro-Wiki look (city lights in gold on the night side).
   Earth: our own day map from Natural Earth land outlines (earth-day.jpg) and the NASA night-lights map (earth-lights.jpg).
   Moon: NASA LRO albedo (moon-tex.jpg) with drawn craters, lit by a low Sun. All maps are public domain.
   The Earth rises once when the cover comes into view; drag turns it, a click without dragging follows the link around the canvas.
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
    const sun = new THREE.Vector3(.92, .3, .12).normalize();
    let ready = false; const manager = new THREE.LoadingManager(() => { ready = true; });
    const load = new THREE.TextureLoader(manager), aniso = renderer.capabilities.getMaxAnisotropy();
    const tex = (src) => { const t = load.load(src); t.anisotropy = aniso; return t; };

    // Earth: day map, drifting clouds, terminator, gold city lights at night, blue rim
    const earthMat = new THREE.ShaderMaterial({
      uniforms: { day: { value: tex("assets/earth-day.jpg") }, lights: { value: tex("assets/earth-lights.jpg") }, sun: { value: sun }, time: { value: 0 } },
      vertexShader: `varying vec3 vN; varying vec2 vUv; varying vec3 vV; varying vec3 vO;
        void main(){ vUv=uv; vO=position; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.);
          vV=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }`,
      fragmentShader: `uniform sampler2D day, lights; uniform vec3 sun; uniform float time; varying vec3 vN; varying vec2 vUv; varying vec3 vV; varying vec3 vO;
        ${NOISE}
        void main(){ vec3 n=normalize(vN); float d=dot(n,sun), lit=smoothstep(-.06,.12,d);
          vec3 c=texture2D(day,vUv).rgb;
          float ocean=smoothstep(.05,.2,c.b-c.g);
          vec3 q=vO*2.2+vec3(time*.01,0.,0.);
          float cl=smoothstep(.48,.78,fbm(q+fbm(q*1.7)*.6));
          cl*=1.-.5*smoothstep(.75,1.,abs(vO.y));
          vec3 dayc=mix(c, vec3(.96,.97,1.), cl*.92)*(.08+1.05*max(d,0.));
          vec3 h=normalize(sun+vV); dayc+=vec3(.9,.85,.7)*pow(max(dot(n,h),0.),40.)*ocean*(1.-cl)*.5;
          float L=texture2D(lights,vUv).r; L=pow(L,1.2)*2.2*(1.-lit)*(1.-cl*.8);
          vec3 night=vec3(.01,.02,.05)+vec3(1.,.76,.42)*clamp(L,0.,1.);
          vec3 col=mix(night, dayc, lit);
          float rim=pow(1.-max(dot(n,vV),0.),2.5);
          col+=vec3(.3,.55,1.)*rim*.9*smoothstep(-.25,.35,d);
          gl_FragColor=vec4(col,1.); }`
    });
    const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), earthMat);
    const tilt = new THREE.Group(); tilt.add(earth); tilt.rotation.z = .41;
    const halo = new THREE.Mesh(new THREE.SphereGeometry(1.045, 64, 48), new THREE.ShaderMaterial({
      uniforms: { sun: { value: sun } }, transparent: true, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vV=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }`,
      fragmentShader: `uniform vec3 sun; varying vec3 vN; varying vec3 vV; void main(){ float r=pow(1.-abs(dot(vN,vV)),5.); float s=smoothstep(-.3,.5,dot(vN,sun)); gl_FragColor=vec4(vec3(.35,.6,1.)*r*s, r*s); }`
    }));
    tilt.add(halo);
    scene.add(tilt);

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
          vec3 col=vec3(.80,.76,.70)*(.55+.9*a)*ls;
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
    }
    function setEarth() { const e = 1 - Math.pow(1 - rise, 3); tilt.position.set(place.x, place.y0 + (place.y - place.y0) * e, -DE); }
    new ResizeObserver(layout).observe(el); layout();

    let drag = null, moved = false, vel = .0008;
    el.addEventListener("pointerdown", (e) => { drag = { x: e.clientX }; moved = false; });
    addEventListener("pointermove", (e) => { if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 3) moved = true; earth.rotation.y += dx * .006; vel = dx * .0006; drag.x = e.clientX; });
    addEventListener("pointerup", () => { drag = null; });
    el.addEventListener("click", (e) => { if (moved) e.preventDefault(); });
    earth.rotation.y = opts.lon ?? -1.75;

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let visible = true, t0 = null, last = performance.now();
    if (still) { rise = 1; setEarth(); }
    new IntersectionObserver((en) => { visible = en[0].isIntersecting; }).observe(el);
    (function loop(now) {
      if (visible) {
        const dt = Math.min(.05, (now - last) / 1000);
        if (!still) {
          if (t0 === null && ready) t0 = now;
          if (rise < 1 && t0 !== null) { rise = Math.min(1, (now - t0) / 1000 / (opts.riseTime ?? 7)); setEarth(); }
          if (!drag) { vel += (.0008 - vel) * .03; earth.rotation.y += vel; }
          earthMat.uniforms.time.value += dt;
        }
        renderer.render(scene, camera);
      }
      last = now;
      requestAnimationFrame(loop);
    })(performance.now());
  }
  return { mount };
})();
