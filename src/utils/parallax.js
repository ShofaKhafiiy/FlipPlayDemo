/**
 * Engine animasi scroll-reveal, parallax layer, progress bar, dan 3D hover tilt.
 * Aman di React StrictMode dan menghormati prefers-reduced-motion.
 */

export function initParallax(root = document) {
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reducedMotion = motionQuery.matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  const progressBar = document.querySelector("[data-scroll-progress]");

  const revealObserver =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              entry.target.classList.add("is-visible");
              revealObserver.unobserve(entry.target);
            });
          },
          { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
        )
      : null;

  const observedReveals = new WeakSet();
  let parallaxLayers = [];

  const applyStagger = (scope) => {
    const containers = scope.querySelectorAll
      ? [...scope.querySelectorAll("[data-stagger]")]
      : [];
    if (scope instanceof Element && scope.hasAttribute("data-stagger")) {
      containers.unshift(scope);
    }
    containers.forEach((container) => {
      const step = Number(container.dataset.stagger) || 65;
      const children = [...container.querySelectorAll("[data-reveal]")];
      children.forEach((el, idx) => {
        if (!el.style.getPropertyValue("--reveal-delay")) {
          el.style.setProperty("--reveal-delay", `${Math.min(idx * step, 420)}ms`);
        }
      });
    });
  };

  const registerReveals = (scope) => {
    if (!scope?.querySelectorAll) return;
    applyStagger(scope);

    const nodes = [...scope.querySelectorAll("[data-reveal]")];
    if (scope instanceof Element && scope.hasAttribute("data-reveal")) {
      nodes.unshift(scope);
    }

    nodes.forEach((el) => {
      if (observedReveals.has(el)) return;
      observedReveals.add(el);
      el.classList.add("will-reveal");

      if (reducedMotion || !revealObserver) {
        el.classList.add("is-visible");
      } else {
        revealObserver.observe(el);
      }
    });
  };

  const collectLayers = () => {
    parallaxLayers = [...root.querySelectorAll("[data-depth]")];
  };

  registerReveals(root);
  collectLayers();

  // Pantau elemen baru (misalnya hasil API di HomePage / VibeGridPage / CreatorStudio)
  const mutationObserver =
    "MutationObserver" in window
      ? new MutationObserver((mutations) => {
          let layersDirty = false;
          mutations.forEach((m) => {
            m.addedNodes.forEach((node) => {
              if (!(node instanceof Element)) return;
              registerReveals(node);
              if (node.hasAttribute("data-depth") || node.querySelector("[data-depth]")) {
                layersDirty = true;
              }
            });
          });
          if (layersDirty) collectLayers();
        })
      : null;

  if (mutationObserver && root instanceof Element) {
    mutationObserver.observe(root, { childList: true, subtree: true });
  }

  let raf = 0;
  let ticking = false;

  const update = () => {
    ticking = false;

    const docEl = document.documentElement;
    const maxScroll = Math.max(docEl.scrollHeight - window.innerHeight, 1);
    const pageProgress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);

    if (progressBar) {
      progressBar.style.setProperty("--scroll-progress", pageProgress.toFixed(4));
    }

    if (reducedMotion || !parallaxLayers.length) return;

    const viewport = window.innerHeight || 1;

    parallaxLayers.forEach((el) => {
      const depth = Number(el.dataset.depth) || 0;
      const rect = el.getBoundingClientRect();
      if (rect.bottom < -viewport || rect.top > viewport * 2) return;

      const center = rect.top + rect.height / 2;
      const normalized = (center - viewport / 2) / viewport;
      const y = normalized * depth * -56;

      el.style.setProperty("--parallax-y", `${y.toFixed(2)}px`);

      if (el.dataset.parallaxScale !== undefined) {
        const amp = Number(el.dataset.parallaxScale) || 0.05;
        const scale = 1 + (1 - Math.min(Math.abs(normalized), 1)) * amp;
        el.style.setProperty("--parallax-scale", scale.toFixed(4));
      }
    });
  };

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    raf = requestAnimationFrame(update);
  };

  // Subtle 3D tilt untuk elemen [data-tilt] pada perangkat desktop (pointer: fine)
  const onPointerMove = (e) => {
    if (reducedMotion || !finePointer) return;
    const card = e.target instanceof Element ? e.target.closest("[data-tilt]") : null;
    if (!card) return;
    const r = card.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    card.style.setProperty("--tilt-x", `${(-ny * 5.5).toFixed(2)}deg`);
    card.style.setProperty("--tilt-y", `${(nx * 6.5).toFixed(2)}deg`);
  };

  const onPointerOut = (e) => {
    const card = e.target instanceof Element ? e.target.closest("[data-tilt]") : null;
    if (!card) return;
    if (e.relatedTarget instanceof Node && card.contains(e.relatedTarget)) return;
    card.style.setProperty("--tilt-x", "0deg");
    card.style.setProperty("--tilt-y", "0deg");
  };

  const onMotionChange = (e) => {
    reducedMotion = e.matches;
    if (reducedMotion) {
      root.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("is-visible"));
      parallaxLayers.forEach((el) => {
        el.style.setProperty("--parallax-y", "0px");
        el.style.setProperty("--parallax-scale", "1");
      });
    } else {
      update();
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  motionQuery.addEventListener("change", onMotionChange);

  if (root instanceof Element && finePointer) {
    root.addEventListener("pointermove", onPointerMove, { passive: true });
    root.addEventListener("pointerout", onPointerOut, { passive: true });
  }

  update();

  return () => {
    revealObserver?.disconnect();
    mutationObserver?.disconnect();
    cancelAnimationFrame(raf);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
    motionQuery.removeEventListener("change", onMotionChange);
    if (root instanceof Element && finePointer) {
      root.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("pointerout", onPointerOut);
    }
  };
}
