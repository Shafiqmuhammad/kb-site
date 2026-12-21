"use client";

import { useEffect, useRef } from "react";

export type City = { name: string; tag?: string; lat: number; lon: number };

export const HUB: City = { name: "Islamabad", lat: 33.68, lon: 73.05 };

/** Cities from the CV's multilateral record (Geneva, Vienna, New York, Washington DC, Seoul, The Hague). */
export const CITIES: City[] = [
  { name: "Geneva", tag: "Conference on Disarmament", lat: 46.2, lon: 6.14 },
  { name: "Vienna", tag: "IAEA", lat: 48.21, lon: 16.37 },
  { name: "The Hague", tag: "OPCW", lat: 52.07, lon: 4.3 },
  { name: "New York", lat: 40.71, lon: -74.01 },
  { name: "Washington DC", lat: 38.91, lon: -77.04 },
  { name: "Seoul", lat: 37.57, lon: 126.98 },
];

const BRASS = 0xd9b77e;

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Interactive 3D globe (Three.js): dotted land, atmosphere glow, pulsing city markers,
 * animated arcs from Islamabad, drag to rotate. Pauses when off-screen or the tab is hidden,
 * stays still for "reduce motion", and renders nothing without WebGL (the SVG sky shows instead).
 */
export default function Globe() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hostEl = hostRef.current;
    if (!hostEl || !hasWebGL()) return;
    const host: HTMLDivElement = hostEl;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import("three");
      if (disposed) return;

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const R = 1;
      const deg = Math.PI / 180;
      const toVec = (lat: number, lon: number, r = R) => {
        const phi = (90 - lat) * deg;
        const th = (lon + 180) * deg;
        return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
      };

      /* ---------- renderer, scene, camera ---------- */
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setClearColor(0x000000, 0);
      const canvas = renderer.domElement;
      canvas.className = "globe-canvas";
      canvas.setAttribute("aria-hidden", "true");
      host.appendChild(canvas);

      const labelLayer = document.createElement("div");
      labelLayer.className = "globe-labels";
      labelLayer.setAttribute("aria-hidden", "true");
      host.appendChild(labelLayer);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
      camera.position.set(0, 0, 4.1);

      const world = new THREE.Group();
      scene.add(world);

      const arcMats: InstanceType<typeof THREE.ShaderMaterial>[] = [];
      const dotMats: InstanceType<typeof THREE.ShaderMaterial>[] = [];
      const rings: { mesh: InstanceType<typeof THREE.Mesh>; phase: number }[] = [];
      const labels: { el: HTMLDivElement; pos: InstanceType<typeof THREE.Vector3> }[] = [];

      /* ---------- globe body ---------- */
      const bodyMat = new THREE.ShaderMaterial({
        uniforms: { c1: { value: new THREE.Color(0x0b1830) }, c2: { value: new THREE.Color(0x1a3358) } },
        vertexShader: `varying vec3 vN; varying vec3 vV;
          void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
        fragmentShader: `uniform vec3 c1; uniform vec3 c2; varying vec3 vN; varying vec3 vV;
          void main(){ float f = pow(1.-max(dot(vN,vV),0.),2.2); float light = max(dot(vN, normalize(vec3(-.5,.6,.8))),0.);
            vec3 col = mix(c1, c2, light*.85) + vec3(.42,.58,.88)*f*.32 + vec3(.85,.72,.49)*f*f*.12; gl_FragColor = vec4(col, 1.); }`,
      });
      world.add(new THREE.Mesh(new THREE.SphereGeometry(R * 0.995, 96, 96), bodyMat));

      /* latitude / longitude grid */
      const gridMat = new THREE.LineBasicMaterial({ color: 0x8fa6c4, transparent: true, opacity: 0.1 });
      for (let lat = -60; lat <= 60; lat += 30) {
        const pts = [];
        for (let lon = -180; lon <= 180; lon += 4) pts.push(toVec(lat, lon, R * 1.001));
        world.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), gridMat));
      }
      for (let lon = -180; lon < 180; lon += 30) {
        const pts = [];
        for (let lat = -88; lat <= 88; lat += 4) pts.push(toVec(lat, lon, R * 1.001));
        world.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), gridMat));
      }

      /* ---------- land dots ---------- */
      try {
        const res = await fetch("/globe-land.json");
        const flat: number[] = await res.json();
        if (disposed) return;
        const n = flat.length / 2;
        const pos = new Float32Array(n * 3);
        const seed = new Float32Array(n);
        for (let i = 0; i < n; i++) {
          const v = toVec(flat[i * 2], flat[i * 2 + 1], R * 1.004);
          pos.set([v.x, v.y, v.z], i * 3);
          seed[i] = Math.random();
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
        g.setAttribute("seed", new THREE.BufferAttribute(seed, 1));
        const dotMat = new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          uniforms: { uSize: { value: 2.6 * renderer.getPixelRatio() }, uTime: { value: 0 } },
          vertexShader: `uniform float uSize; uniform float uTime; attribute float seed; varying float vA; varying float vS;
            void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vec3 n = normalize(normalMatrix*position);
              vA = smoothstep(-.05,.45, dot(n, normalize(-mv.xyz))); vS = seed;
              gl_PointSize = uSize * (4.1 / -mv.z); gl_Position = projectionMatrix*mv; }`,
          fragmentShader: `uniform float uTime; varying float vA; varying float vS;
            void main(){ vec2 p = gl_PointCoord-.5; if(dot(p,p)>.25) discard;
              float tw = .75 + .25*sin(uTime*1.3 + vS*40.);
              vec3 col = mix(vec3(.80,.86,.95), vec3(.85,.72,.49), step(.86, vS));
              gl_FragColor = vec4(col, vA*.85*tw); }`,
        });
        world.add(new THREE.Points(g, dotMat));
        dotMats.push(dotMat);
      } catch {
        /* globe still works without land dots */
      }

      /* ---------- atmosphere ---------- */
      const atmo = new THREE.Mesh(
        new THREE.SphereGeometry(R * 1.1, 64, 64),
        new THREE.ShaderMaterial({
          side: THREE.BackSide,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          vertexShader: `varying vec3 vN; void main(){ vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
          // Back faces of a slightly larger sphere: bright just outside the globe's edge, fading to nothing.
          fragmentShader: `varying vec3 vN; void main(){ float g = pow(smoothstep(0., .42, -vN.z), 1.7);
            gl_FragColor = vec4(vec3(.42,.6,.95)*.85 + vec3(.85,.72,.49)*.15, g*.95); }`,
        }),
      );
      scene.add(atmo);

      /* ---------- arcs + markers ---------- */
      const hubV = toVec(HUB.lat, HUB.lon);

      const addMarker = (c: City, isHub: boolean) => {
        const p = toVec(c.lat, c.lon, R * 1.006);
        const dot = new THREE.Mesh(
          new THREE.SphereGeometry(isHub ? 0.018 : 0.012, 16, 16),
          new THREE.MeshBasicMaterial({ color: isHub ? 0xffffff : BRASS }),
        );
        dot.position.copy(p);
        world.add(dot);
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.02, 0.026, 40),
          new THREE.MeshBasicMaterial({ color: BRASS, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }),
        );
        ring.position.copy(p);
        ring.lookAt(p.clone().multiplyScalar(2));
        world.add(ring);
        rings.push({ mesh: ring, phase: Math.random() });

        const el = document.createElement("div");
        el.className = `globe-label${isHub ? " hub" : ""}`;
        el.innerHTML = `<b>${c.name}</b>${c.tag ? `<span>${c.tag}</span>` : ""}`;
        labelLayer.appendChild(el);
        labels.push({ el, pos: p.clone().multiplyScalar(1.03) });
      };

      addMarker(HUB, true);
      CITIES.forEach((c, i) => {
        addMarker(c, false);
        const end = toVec(c.lat, c.lon);
        const dist = hubV.distanceTo(end);
        const mid = hubV.clone().add(end).normalize().multiplyScalar(R + 0.12 + dist * 0.28);
        const curve = new THREE.QuadraticBezierCurve3(hubV.clone().multiplyScalar(1.004), mid, end.clone().multiplyScalar(1.004));
        const mat = new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          uniforms: { uTime: { value: 0 }, uOffset: { value: i * 0.17 } },
          vertexShader: `varying float vU; void main(){ vU = uv.x; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
          fragmentShader: `uniform float uTime; uniform float uOffset; varying float vU;
            void main(){ float head = fract(uTime*.22 + uOffset);
              float d = vU - head; float trail = smoothstep(-.28, 0., d) * (1. - step(0., d));
              float base = .22; vec3 col = mix(vec3(.85,.72,.49), vec3(1.), trail*.6);
              gl_FragColor = vec4(col, base + trail*.95); }`,
        });
        arcMats.push(mat);
        world.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 96, 0.0042, 6, false), mat));
      });

      /* ---------- orientation & interaction ---------- */
      const face = toVec(30, 52); // Islamabad just right of centre, Europe to the left
      const baseY = -Math.atan2(face.x, face.z);
      let rotY = baseY;
      let rotX = 0.42;
      let velY = 0;
      let dragging = false;
      let lastX = 0;
      let lastY = 0;
      let scrollT = 0;

      const onDown = (e: PointerEvent) => {
        dragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
        canvas.setPointerCapture(e.pointerId);
        host.classList.add("dragging");
      };
      const onMove = (e: PointerEvent) => {
        if (!dragging) return;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        velY = dx * 0.005;
        rotY += velY;
        rotX = Math.max(-0.2, Math.min(0.9, rotX + dy * 0.004));
        if (reduce) render();
      };
      const onUp = () => {
        dragging = false;
        host.classList.remove("dragging");
      };
      canvas.addEventListener("pointerdown", onDown);
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);

      const onScroll = () => {
        const r = host.getBoundingClientRect();
        scrollT = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)));
      };
      window.addEventListener("scroll", onScroll, { passive: true });

      /* ---------- sizing ---------- */
      const size = () => {
        const w = host.clientWidth;
        const h = host.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      const ro = new ResizeObserver(() => {
        size();
        if (reduce) render();
      });
      ro.observe(host);
      size();

      /* ---------- render loop ---------- */
      const tmp = new THREE.Vector3();
      const t0 = performance.now();
      let raf = 0;
      let visible = true;

      function render() {
        const t = (performance.now() - t0) / 1000;
        world.rotation.set(rotX, rotY, 0);
        camera.position.z = 4.1 + scrollT * 1.6;
        world.position.set(0, -0.08 + scrollT * 0.4, 0);
        atmo.position.copy(world.position);
        arcMats.forEach((m) => (m.uniforms.uTime.value = reduce ? 1.2 : t));
        dotMats.forEach((m) => (m.uniforms.uTime.value = reduce ? 0 : t));
        rings.forEach(({ mesh, phase }) => {
          const k = reduce ? 0.5 : (t * 0.6 + phase) % 1;
          mesh.scale.setScalar(1 + k * 2.2);
          (mesh.material as InstanceType<typeof THREE.MeshBasicMaterial>).opacity = 0.9 * (1 - k);
        });
        renderer.render(scene, camera);

        // project labels; hide those on the far side
        const w = host.clientWidth;
        const h = host.clientHeight;
        const visibleW = Math.min(w, window.innerWidth - host.getBoundingClientRect().left);
        world.updateMatrixWorld();
        for (const { el, pos } of labels) {
          tmp.copy(pos).applyMatrix4(world.matrixWorld);
          const facing = tmp.clone().normalize().dot(camera.position.clone().sub(tmp).normalize());
          tmp.project(camera);
          const x = (tmp.x * 0.5 + 0.5) * w;
          const y = (-tmp.y * 0.5 + 0.5) * h;
          // flip the label to the left of its dot near the visible right edge
          const flip = x + el.offsetWidth + 24 > visibleW;
          el.classList.toggle("flip", flip);
          const lx = flip ? x - el.offsetWidth - 16 : x;
          el.style.transform = `translate(${lx.toFixed(1)}px, ${y.toFixed(1)}px)`;
          el.style.opacity = facing > 0.25 ? String(Math.min(1, (facing - 0.25) * 4)) : "0";
        }
      }

      const loop = () => {
        raf = requestAnimationFrame(loop);
        if (!dragging) {
          velY *= 0.94;
          rotY += velY + (reduce ? 0 : 0.0011);
        }
        render();
      };

      const start = () => {
        if (!raf && !reduce) {
          raf = requestAnimationFrame(loop);
        }
      };
      const stop = () => {
        cancelAnimationFrame(raf);
        raf = 0;
      };

      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible && !document.hidden) start();
        else stop();
      });
      io.observe(host);
      const onVis = () => (document.hidden || !visible ? stop() : start());
      document.addEventListener("visibilitychange", onVis);

      render();
      host.classList.add("ready");
      if (!reduce) start();

      cleanup = () => {
        stop();
        io.disconnect();
        ro.disconnect();
        document.removeEventListener("visibilitychange", onVis);
        canvas.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("scroll", onScroll);
        scene.traverse((o) => {
          const m = o as InstanceType<typeof THREE.Mesh>;
          m.geometry?.dispose?.();
          const mat = m.material as InstanceType<typeof THREE.Material> | InstanceType<typeof THREE.Material>[] | undefined;
          if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
          else mat?.dispose?.();
        });
        renderer.dispose();
        canvas.remove();
        labelLayer.remove();
      };
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return <div ref={hostRef} className="globe-host" />;
}
