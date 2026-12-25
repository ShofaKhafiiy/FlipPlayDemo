/**
 * Hero 3D FlipPlay.
 * Buku mengikuti posisi & ukuran elemen [data-hero-anchor] agar tidak menimpa teks.
 * Menggunakan tekstur prosedural CanvasTexture (tanpa aset eksternal).
 * Kirim AbortSignal supaya aman di React StrictMode.
 */

function createNoiseCanvas(size, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  draw(ctx, size);
  return canvas;
}

function createLeatherTextures(THREE, { withFrame = true } = {}) {
  const size = 512;
  const colorCanvas = createNoiseCanvas(size, (ctx, s) => {
    const grad = ctx.createRadialGradient(s * 0.42, s * 0.36, s * 0.08, s * 0.5, s * 0.5, s * 0.78);
    grad.addColorStop(0, "#6c3726");
    grad.addColorStop(0.55, "#4f261a");
    grad.addColorStop(1, "#2c140e");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, s, s);

    // Grain kulit halus
    for (let i = 0; i < 6500; i += 1) {
      const x = Math.random() * s;
      const y = Math.random() * s;
      const r = 0.6 + Math.random() * 1.4;
      const light = Math.random() > 0.5;
      ctx.fillStyle = light ? "rgba(255, 210, 165, 0.035)" : "rgba(10, 4, 2, 0.075)";
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Garis engsel halus dekat punggung buku
    const hinge = ctx.createLinearGradient(0, 0, s * 0.14, 0);
    hinge.addColorStop(0, "rgba(0, 0, 0, 0.35)");
    hinge.addColorStop(0.55, "rgba(0, 0, 0, 0.08)");
    hinge.addColorStop(0.7, "rgba(255, 210, 160, 0.05)");
    hinge.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = hinge;
    ctx.fillRect(0, 0, s * 0.14, s);

    if (withFrame) {
      const pad = s * 0.075;
      const inner = s * 0.098;
      // Blind-deboss shadow
      ctx.strokeStyle = "rgba(12, 5, 3, 0.55)";
      ctx.lineWidth = 4;
      ctx.strokeRect(pad + 1.5, pad + 1.5, s - pad * 2, s - pad * 2);

      // Double gold-foil border
      ctx.strokeStyle = "rgba(205, 160, 82, 0.85)";
      ctx.lineWidth = 2.4;
      ctx.strokeRect(pad, pad, s - pad * 2, s - pad * 2);

      ctx.strokeStyle = "rgba(205, 160, 82, 0.45)";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(inner, inner, s - inner * 2, s - inner * 2);

      // Ornamen sudut kecil
      const corner = 18;
      const pts = [
        [inner, inner, 1, 1],
        [s - inner, inner, -1, 1],
        [inner, s - inner, 1, -1],
        [s - inner, s - inner, -1, -1],
      ];
      ctx.fillStyle = "rgba(210, 166, 88, 0.72)";
      pts.forEach(([x, y, dx, dy]) => {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + dx * corner, y);
        ctx.lineTo(x, y + dy * corner);
        ctx.closePath();
        ctx.fill();
      });
    }
  });

  const bumpCanvas = createNoiseCanvas(size, (ctx, s) => {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 6500; i += 1) {
      const x = Math.random() * s;
      const y = Math.random() * s;
      const r = 0.6 + Math.random() * 1.6;
      const v = 110 + Math.floor(Math.random() * 38);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (withFrame) {
      const pad = s * 0.075;
      const inner = s * 0.098;
      ctx.strokeStyle = "#484848";
      ctx.lineWidth = 5;
      ctx.strokeRect(pad, pad, s - pad * 2, s - pad * 2);
      ctx.strokeStyle = "#5c5c5c";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(inner, inner, s - inner * 2, s - inner * 2);
    }
  });

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = 4;

  return { map, bumpMap };
}

function createPageEdgeTexture(THREE) {
  const canvas = createNoiseCanvas(256, (ctx, s) => {
    const base = ctx.createLinearGradient(0, 0, s, 0);
    base.addColorStop(0, "#bfb08e");
    base.addColorStop(0.14, "#e6d8b8");
    base.addColorStop(0.5, "#efe4ca");
    base.addColorStop(0.86, "#e3d3b0");
    base.addColorStop(1, "#b9a886");
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, s, s);

    // Striasi halus lembaran kertas
    for (let y = 0; y < s; y += 2) {
      const shade = 0.06 + Math.random() * 0.14;
      ctx.fillStyle = `rgba(92, 68, 40, ${shade.toFixed(3)})`;
      ctx.fillRect(0, y, s, 1);
    }
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

function createSoftParticleTexture(THREE, inner = "rgba(255, 228, 170, 1)", outer = "rgba(216, 162, 74, 0)") {
  const canvas = createNoiseCanvas(128, (ctx, s) => {
    const grad = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    grad.addColorStop(0, inner);
    grad.addColorStop(0.32, "rgba(244, 206, 130, 0.55)");
    grad.addColorStop(1, outer);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, s, s);
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export async function initHeroScene(root, { signal } = {}) {
  const noop = () => {};
  const hero = root || document.querySelector("[data-hero]");
  const canvas = hero?.querySelector("[data-hero-canvas]");
  if (!hero || !canvas) return noop;

  const anchor = hero.querySelector("[data-hero-anchor]");
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reducedMotion = motionQuery.matches;
  let renderer;

  try {
    const THREE = await import("three");
    if (signal?.aborted) return noop;

    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0b0907, 0.055);

    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 80);
    const baseCamY = 0.52;
    const baseCamZ = 7.0;
    const lookY = 0.06;
    camera.position.set(0, baseCamY, baseCamZ);

    // Pencahayaan hangat khas perpustakaan kulit & kuningan
    scene.add(new THREE.HemisphereLight(0xa38961, 0x100b08, 1.05));

    const key = new THREE.DirectionalLight(0xffe0ad, 2.5);
    key.position.set(4.2, 5.8, 5.5);

    const brassLight = new THREE.PointLight(0xdca247, 16, 20, 2);
    brassLight.position.set(-3.2, 1.4, 3.2);

    const rim = new THREE.DirectionalLight(0xffcb80, 1.35);
    rim.position.set(-3.8, 3.2, -4.2);

    scene.add(key, brassLight, rim);

    // Kumpulan resource agar dispose rapi & bebas leak
    const textures = new Set();
    const trackTex = (t) => {
      textures.add(t);
      return t;
    };

    const frontTex = createLeatherTextures(THREE, { withFrame: true });
    const backTex = createLeatherTextures(THREE, { withFrame: false });
    const pageEdgeTex = trackTex(createPageEdgeTexture(THREE));
    const dustTex = trackTex(createSoftParticleTexture(THREE));
    const glowTex = trackTex(
      createSoftParticleTexture(THREE, "rgba(199, 154, 75, 0.34)", "rgba(11, 9, 7, 0)")
    );
    trackTex(frontTex.map);
    trackTex(frontTex.bumpMap);
    trackTex(backTex.map);
    trackTex(backTex.bumpMap);

    const frontCoverMat = new THREE.MeshStandardMaterial({
      map: frontTex.map,
      bumpMap: frontTex.bumpMap,
      bumpScale: 0.018,
      roughness: 0.72,
      metalness: 0.08,
    });
    const backCoverMat = new THREE.MeshStandardMaterial({
      map: backTex.map,
      bumpMap: backTex.bumpMap,
      bumpScale: 0.018,
      roughness: 0.78,
      metalness: 0.05,
    });
    const coverEdgeMat = new THREE.MeshStandardMaterial({
      color: 0x3b1d14,
      roughness: 0.76,
      metalness: 0.05,
    });
    const spineMat = new THREE.MeshStandardMaterial({
      map: backTex.map,
      bumpMap: backTex.bumpMap,
      bumpScale: 0.02,
      color: 0x7b4534,
      roughness: 0.74,
      metalness: 0.06,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd4a654,
      roughness: 0.28,
      metalness: 0.88,
    });
    const brassDarkMat = new THREE.MeshStandardMaterial({
      color: 0xa67c37,
      roughness: 0.38,
      metalness: 0.82,
    });
    const pageFlatMat = new THREE.MeshStandardMaterial({
      color: 0xe9dcc0,
      roughness: 0.94,
    });
    const pageEdgeMat = new THREE.MeshStandardMaterial({
      map: pageEdgeTex,
      roughness: 0.92,
    });
    const ribbonMat = new THREE.MeshStandardMaterial({
      color: 0x7c2224,
      roughness: 0.65,
      metalness: 0.05,
      side: THREE.DoubleSide,
    });

    const box = (w, h, d, mat, x = 0, y = 0, z = 0) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(x, y, z);
      return mesh;
    };

    // --- Buku Utama ---
    const book = new THREE.Group();

    const frontCoverMats = [
      coverEdgeMat,
      coverEdgeMat,
      coverEdgeMat,
      coverEdgeMat,
      frontCoverMat,
      coverEdgeMat,
    ];
    const backCoverMats = [
      coverEdgeMat,
      coverEdgeMat,
      coverEdgeMat,
      coverEdgeMat,
      coverEdgeMat,
      backCoverMat,
    ];
    const pageBlockMats = [
      pageEdgeMat, // kanan
      pageFlatMat, // kiri (tertutup punggung)
      pageEdgeMat, // atas
      pageEdgeMat, // bawah
      pageFlatMat, // depan
      pageFlatMat, // belakang
    ];

    book.add(
      box(2.5, 3.5, 0.055, frontCoverMats, 0, 0, 0.145),
      box(2.5, 3.5, 0.055, backCoverMats, 0, 0, -0.145),
      box(2.36, 3.36, 0.235, pageBlockMats, 0.03, 0, 0)
    );

    // Punggung buku melengkung + 4 rusuk kulit dengan aksen kuningan
    const spineGeo = new THREE.CylinderGeometry(0.178, 0.178, 3.515, 22, 1, false, Math.PI, Math.PI);
    const spine = new THREE.Mesh(spineGeo, spineMat);
    spine.position.set(-1.24, 0, 0);
    book.add(spine);

    const ribGeo = new THREE.CylinderGeometry(0.194, 0.194, 0.075, 18, 1, false, Math.PI, Math.PI);
    const bandGeo = new THREE.CylinderGeometry(0.184, 0.184, 0.022, 18, 1, false, Math.PI, Math.PI);
    [-1.12, -0.38, 0.38, 1.12].forEach((ry) => {
      const rib = new THREE.Mesh(ribGeo, coverEdgeMat);
      rib.position.set(-1.24, ry, 0);
      const bandTop = new THREE.Mesh(bandGeo, brassDarkMat);
      bandTop.position.set(-1.24, ry + 0.055, 0);
      const bandBottom = new THREE.Mesh(bandGeo, brassDarkMat);
      bandBottom.position.set(-1.24, ry - 0.055, 0);
      book.add(rib, bandTop, bandBottom);
    });

    // Emblem FlipPlay (ring ganda kuningan + ikon Play geometris)
    const emblemGroup = new THREE.Group();
    emblemGroup.position.set(0.06, 0.18, 0.178);

    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.026, 14, 56), brassMat);
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.011, 10, 48), brassDarkMat);

    const playShape = new THREE.Shape();
    playShape.moveTo(-0.11, -0.145);
    playShape.lineTo(0.16, 0);
    playShape.lineTo(-0.11, 0.145);
    playShape.closePath();

    const playGeo = new THREE.ExtrudeGeometry(playShape, {
      depth: 0.022,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
    });
    const playIcon = new THREE.Mesh(playGeo, brassMat);
    playIcon.position.set(0.01, 0, -0.008);

    emblemGroup.add(outerRing, innerRing, playIcon);
    book.add(emblemGroup);

    // Pelindung sudut kuningan kanan atas & bawah
    const cornerGeo = new THREE.BoxGeometry(0.24, 0.065, 0.072);
    const cornerSideGeo = new THREE.BoxGeometry(0.065, 0.24, 0.072);
    [1, -1].forEach((dirY) => {
      const capH = new THREE.Mesh(cornerGeo, brassDarkMat);
      capH.position.set(1.14, dirY * 1.72, 0.145);
      const capV = new THREE.Mesh(cornerSideGeo, brassDarkMat);
      capV.position.set(1.22, dirY * 1.64, 0.145);
      book.add(capH, capV);
    });

    // Pita pembatas buku (bookmark ribbon) menjuntai di bawah halaman
    const ribbonShape = new THREE.Shape();
    ribbonShape.moveTo(-0.075, 0);
    ribbonShape.lineTo(0.075, 0);
    ribbonShape.lineTo(0.075, -0.52);
    ribbonShape.lineTo(0, -0.4);
    ribbonShape.lineTo(-0.075, -0.52);
    ribbonShape.closePath();
    const ribbon = new THREE.Mesh(new THREE.ShapeGeometry(ribbonShape), ribbonMat);
    ribbon.position.set(0.42, -1.66, 0.04);
    ribbon.rotation.x = 0.08;
    book.add(ribbon);

    scene.add(book);

    // Cahaya ambient halo hangat di belakang buku
    const glow = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 7.2),
      new THREE.MeshBasicMaterial({
        map: glowTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    glow.position.set(0, 0.1, -1.7);
    scene.add(glow);

    // --- Rak Perpustakaan & Siluet Buku di Latar Belakang ---
    const shelves = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x19110b, roughness: 0.96 });
    const spinePalette = [0x3b221a, 0x261d17, 0x423020, 0x2b241c, 0x351c1b];
    const spineMats = spinePalette.map(
      (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.92 })
    );

    const shelfBooks = [
      // shelf index, x offset, width, height, tilt z
      [0, -1.6, 0.24, 0.85, 0.02],
      [0, -1.32, 0.2, 0.72, 0],
      [0, -1.06, 0.28, 0.9, -0.04],
      [0, 1.05, 0.24, 0.88, 0.08],
      [0, 1.38, 0.22, 0.76, 0],
      [0, 1.66, 0.26, 0.84, 0],
      [1, -1.75, 0.26, 0.82, 0],
      [1, -1.45, 0.2, 0.92, -0.03],
      [1, 1.25, 0.25, 0.8, 0.04],
      [1, 1.56, 0.22, 0.9, 0],
      [2, -1.5, 0.24, 0.78, 0.06],
      [2, 1.4, 0.28, 0.86, -0.05],
    ];

    for (let i = 0; i < 3; i += 1) {
      const sy = -1.45 + i * 1.15;
      const sz = -2.65 - i * 0.55;
      shelves.add(box(4.8, 0.14, 0.62, woodMat, 0, sy, sz));
    }

    shelfBooks.forEach(([idx, bx, bw, bh, tilt], i) => {
      const sy = -1.45 + idx * 1.15;
      const sz = -2.65 - idx * 0.55;
      const m = box(bw, bh, 0.42, spineMats[i % spineMats.length], bx, sy + 0.07 + bh / 2, sz + 0.02);
      m.rotation.z = tilt;
      shelves.add(m);
    });
    scene.add(shelves);

    // --- Debu Cahaya Mengambang (Soft Radial Glow) ---
    const dustCount = 190;
    const positions = new Float32Array(dustCount * 3);
    for (let i = 0; i < positions.length; i += 3) {
      positions[i] = (Math.random() - 0.5) * 9.5;
      positions[i + 1] = (Math.random() - 0.5) * 6.5;
      positions[i + 2] = (Math.random() - 0.5) * 5.5;
    }
    const dustGeometry = new THREE.BufferGeometry();
    dustGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const dust = new THREE.Points(
      dustGeometry,
      new THREE.PointsMaterial({
        map: dustTex,
        color: 0xf4d79b,
        size: 0.11,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    scene.add(dust);

    const pointer = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    const home = { x: 0, y: 0.08 };
    let progress = 0;
    let smooth = 0;
    let elapsed = 0;
    let last = 0;
    let raf = 0;
    let onScreen = true;
    let contextLost = false;

    const updateProgress = () => {
      const r = hero.getBoundingClientRect();
      progress = Math.min(Math.max(-r.top / Math.max(r.height, 1), 0), 1);
    };

    const render = (dt = 0) => {
      elapsed += dt;
      const damp = 1 - Math.exp(-dt * 4.0);
      pointer.x += (target.x - pointer.x) * damp;
      pointer.y += (target.y - pointer.y) * damp;
      smooth += (progress - smooth) * (1 - Math.exp(-dt * 6.5));

      book.rotation.set(
        -0.08 + Math.sin(elapsed * 0.34) * 0.025 + pointer.y * 0.11,
        -0.44 + Math.sin(elapsed * 0.24) * 0.11 + pointer.x * 0.24,
        0.055 + Math.cos(elapsed * 0.28) * 0.015
      );
      book.position.set(
        home.x + pointer.x * 0.06,
        home.y + Math.sin(elapsed * 0.5) * 0.055 + smooth * 0.42,
        0
      );

      // Pita pembatas sedikit berayun lembut
      ribbon.rotation.z = Math.sin(elapsed * 0.9) * 0.05 + pointer.x * 0.04;

      // Halo mengikuti buku secara halus
      glow.position.set(home.x + pointer.x * 0.08, home.y + 0.08 + smooth * 0.25, -1.7);

      // Parallax ringan pada rak belakang
      shelves.position.y = -smooth * 0.18;
      shelves.rotation.y = pointer.x * 0.025;

      camera.position.set(pointer.x * 0.42, baseCamY + smooth * 1.05, baseCamZ + smooth * 1.75);
      camera.lookAt(0, lookY, 0);

      dust.rotation.y = elapsed * 0.016;
      dust.position.y = -smooth * 0.75 + Math.sin(elapsed * 0.2) * 0.06;

      renderer.render(scene, camera);
    };

    const layout = () => {
      const h = hero.getBoundingClientRect();
      const width = Math.max(h.width, 1);
      const height = Math.max(h.height, 1);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      // Ukuran area pandang pada bidang z = 0 berdasarkan jarak kamera ke lookAt
      const viewDist = Math.hypot(baseCamZ, baseCamY - lookY);
      const viewH = 2 * viewDist * Math.tan((camera.fov * Math.PI) / 360);
      const viewW = viewH * camera.aspect;
      const a = anchor?.getBoundingClientRect();

      let scale;
      if (a && a.width > 0 && a.height > 0) {
        home.x = ((a.left - h.left + a.width / 2) / width - 0.5) * viewW;
        home.y = lookY - ((a.top - h.top + a.height / 2) / height - 0.5) * viewH;
        scale =
          0.84 *
          Math.min(
            ((a.height / height) * viewH) / 3.9,
            ((a.width / width) * viewW) / 2.85
          );
      } else {
        const wide = camera.aspect >= 1;
        home.x = wide ? viewW * 0.25 : 0;
        home.y = wide ? 0.08 : -viewH * 0.2;
        scale = wide ? 0.85 : 0.52;
      }

      scale = Math.max(0.3, Math.min(scale, 1.35));
      book.scale.setScalar(scale);
      glow.scale.setScalar(Math.max(0.65, scale * 1.15));
      shelves.position.x = home.x;
      shelves.scale.setScalar(Math.min(scale * 1.12, 1.05));
      updateProgress();
      render();
    };

    const loop = (now) => {
      const dt = Math.max(0, Math.min((now - last) / 1000, 0.05));
      last = now;
      render(dt);
      raf = requestAnimationFrame(loop);
    };

    // Loop benar-benar berhenti saat hero tak terlihat / reduced-motion aktif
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
    on(hero, "pointerleave", () => {
      target.x = 0;
      target.y = 0;
    });
    on(window, "scroll", updateProgress);
    on(document, "visibilitychange", syncLoop);
    on(motionQuery, "change", (e) => {
      reducedMotion = e.matches;
      syncLoop();
    });
    on(
      canvas,
      "webglcontextlost",
      (e) => {
        e.preventDefault();
        contextLost = true;
        syncLoop();
      },
      false
    );
    on(canvas, "webglcontextrestored", () => {
      contextLost = false;
      layout();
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

      const geometries = new Set();
      const materials = new Set();
      scene.traverse((o) => {
        if (o.geometry) geometries.add(o.geometry);
        if (Array.isArray(o.material)) {
          o.material.forEach((m) => m && materials.add(m));
        } else if (o.material) {
          materials.add(o.material);
        }
      });
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
    };
  } catch (error) {
    console.warn("Hero 3D dilewati:", error);
    renderer?.dispose();
    hero.classList.add("hero--no-webgl");
    return noop;
  }
}
