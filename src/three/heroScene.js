/**
 * Hero 3D FlipPlay.
 * Buku mengikuti posisi & ukuran elemen [data-hero-anchor] agar tidak menimpa teks.
 * Kirim AbortSignal supaya aman di React StrictMode.
 */
export async function initHeroScene(root, { signal } = {}) {
  const noop = () => {};
  const hero = root || document.querySelector("[data-hero]");
  const canvas = hero?.querySelector("[data-hero-canvas]");
  if (!hero || !canvas) return noop;
  const anchor = hero.querySelector("[data-hero-anchor]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let renderer;
  try {
    const THREE = await import("three");
    if (signal?.aborted) return noop;
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0b0907, 0.06);
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 80);
    camera.position.set(0, 0.6, 7);
    scene.add(new THREE.HemisphereLight(0x8a7452, 0x0b0907, 1.1));
    const key = new THREE.DirectionalLight(0xffd9a0, 2.2);
    key.position.set(4, 6, 5);
    const brass = new THREE.PointLight(0xd8a24a, 14, 22, 2);
    brass.position.set(-3, 1.5, 3);
    scene.add(key, brass);
    const material = (color, roughness, metalness = 0) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness });
    const box = (w, h, d, mat, x = 0, y = 0, z = 0) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(x, y, z);
      return mesh;
    };
    // Sampul depan, isi, dan sampul belakang tidak berbagi bidang (tanpa z-fighting)
    const leather = material(0x5a2f22, 0.82, 0.05);
    const book = new THREE.Group();
    const emblem = new THREE.Mesh(
      new THREE.TorusGeometry(0.34, 0.035, 12, 48),
      material(0xc79a4b, 0.35, 0.85)
    );
    emblem.position.set(0, 0.2, 0.175);
    book.add(
      box(2.5, 3.5, 0.05, leather, 0, 0, 0.135),
      box(2.5, 3.5, 0.05, leather, 0, 0, -0.135),
      box(2.34, 3.34, 0.216, material(0xe8dcc0, 0.95)),
      box(0.14, 3.51, 0.33, material(0x3a1d15, 0.7), -1.25),
      emblem
    );
    scene.add(book);
    const shelves = new THREE.Group();
    const wood = material(0x140e0a, 1);
    for (let i = 0; i < 3; i += 1) {
      shelves.add(box(4.6, 0.14, 0.6, wood, 0, -1.4 + i * 1.1, -2.6 - i * 0.5));
    }
    scene.add(shelves);
    const positions = new Float32Array(220 * 3);
    for (let i = 0; i < positions.length; i += 3) {
      positions[i] = (Math.random() - 0.5) * 9;
      positions[i + 1] = (Math.random() - 0.5) * 6;
      positions[i + 2] = (Math.random() - 0.5) * 6;
    }
    const dustGeometry = new THREE.BufferGeometry();
    dustGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const dust = new THREE.Points(
      dustGeometry,
      new THREE.PointsMaterial({
        color: 0xf0d9a8, size: 0.022, transparent: true, opacity: 0.55, depthWrite: false,
      })
    );
    scene.add(dust);
    const pointer = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    const home = { x: 0, y: 0.1 };
    let progress = 0;
    let smooth = 0;
    let elapsed = 0;
    let last = 0;
    let raf = 0;
    let onScreen = true;
    let contextLost = false;
    const render = (dt = 0) => {
      elapsed += dt;
      const damp = 1 - Math.exp(-dt * 3.8);
      pointer.x += (target.x - pointer.x) * damp;
      pointer.y += (target.y - pointer.y) * damp;
      smooth += (progress - smooth) * (1 - Math.exp(-dt * 6.5));
      book.rotation.set(
        -0.08 + pointer.y * 0.1,
        -0.45 + Math.sin(elapsed * 0.22) * 0.1 + pointer.x * 0.22,
        0.06
      );
      book.position.set(home.x, home.y + Math.sin(elapsed * 0.45) * 0.05 + smooth * 0.4, 0);
      camera.position.set(pointer.x * 0.4, 0.6 + smooth * 1.1, 7 + smooth * 1.8);
      camera.lookAt(0, 0.1, 0);
      dust.rotation.y = elapsed * 0.015;
      dust.position.y = -smooth * 0.8;
      renderer.render(scene, camera);
    };
    const layout = () => {
      const h = hero.getBoundingClientRect();
      const width = Math.max(h.width, 1);
      const height = Math.max(h.height, 1);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      // Ukuran area pandang pada bidang z = 0
      const viewH = 2 * Math.hypot(7, 0.5) * Math.tan((camera.fov * Math.PI) / 360);
      const viewW = viewH * camera.aspect;
      const a = anchor?.getBoundingClientRect();
      let scale;
      if (a && a.width > 0 && a.height > 0) {
        home.x = ((a.left - h.left + a.width / 2) / width - 0.5) * viewW;
        home.y = 0.1 - ((a.top - h.top + a.height / 2) / height - 0.5) * viewH;
        scale = 0.85 * Math.min(
          ((a.height / height) * viewH) / 3.5,
          ((a.width / width) * viewW) / 2.6
        );
      } else {
        const wide = camera.aspect >= 1;
        home.x = wide ? viewW * 0.25 : 0;
        home.y = wide ? 0.1 : -viewH * 0.2;
        scale = wide ? 0.85 : 0.5;
      }
      book.scale.setScalar(scale);
      shelves.position.x = home.x;
      shelves.scale.setScalar(Math.min(scale * 1.1, 1));
      render();
    };
    const loop = (now) => {
      const dt = Math.max(0, Math.min((now - last) / 1000, 0.05));
      last = now;
      render(dt);
      raf = requestAnimationFrame(loop);
    };
    // Loop benar-benar berhenti saat hero tak terlihat
    const syncLoop = () => {
      cancelAnimationFrame(raf);
      if (reducedMotion || !onScreen || contextLost || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const events = new AbortController();
    const on = (el, type, fn, passive = true) =>
      el.addEventListener(type, fn, { passive, signal: events.signal });
    on(hero, "pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const r = hero.getBoundingClientRect();
      target.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      target.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
    });
    on(hero, "pointerleave", () => { target.x = 0; target.y = 0; });
    on(window, "scroll", () => {
      const r = hero.getBoundingClientRect();
      progress = Math.min(Math.max(-r.top / Math.max(r.height, 1), 0), 1);
    });
    on(document, "visibilitychange", syncLoop);
    on(canvas, "webglcontextlost", (e) => {
      e.preventDefault();
      contextLost = true;
      syncLoop();
    }, false);
    on(canvas, "webglcontextrestored", () => {
      contextLost = false;
      render();
      syncLoop();
    });
    const resizer = new ResizeObserver(layout);
    resizer.observe(hero);
    if (anchor) resizer.observe(anchor);
    const viewport = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      syncLoop();
    });
    viewport.observe(hero);
    layout();
    syncLoop();
    hero.classList.remove("hero--no-webgl");
    return () => {
      cancelAnimationFrame(raf);
      events.abort();
      resizer.disconnect();
      viewport.disconnect();
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
      renderer.dispose();
    };
  } catch (error) {
    console.warn("Hero 3D dilewati:", error);
    renderer?.dispose();
    hero.classList.add("hero--no-webgl");
    return noop;
  }
}
