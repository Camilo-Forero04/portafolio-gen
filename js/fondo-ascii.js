(() => {
  const canvas = document.getElementById("ascii-bg");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Rampa clásica de densidad ASCII Art (de vacío a bloque denso)
  const RAMP = "  .,:;-=+*#%@";
  const KEYWORDS = [
    "[c4mf0r]", "[java]", "[springBoot]", "[nextJS]", "[postgreSQL]",
    "[restAPI]", "[cleanCode]", "[typeScript]", "[fullStack]", "[backend]",
    "[remoteReady]", "[problemSolver]",
  ];

  const rootStyle = getComputedStyle(document.documentElement);
  const BG = rootStyle.getPropertyValue("--bg").trim() || "#080d0b";
  const ACCENT = rootStyle.getPropertyValue("--accent").trim() || "#00ff66";
  const MUTED = rootStyle.getPropertyValue("--text-muted").trim() || "#84a091";
  const TEXT = rootStyle.getPropertyValue("--text").trim() || "#e6f3ec";

  const CELL_W = 12;
  const CELL_H = 18;
  const FPS = 5;
  const FRAME_INTERVAL = 1000 / FPS;
  const mobileQuery = window.matchMedia("(max-width: 767.98px)");

  let w = 0;
  let h = 0;
  let cols = 0;
  let rows = 0;
  let lastW = 0;
  let lastH = 0;
  let rafId = null;
  let lastFrame = 0;
  let t = 0;
  let isVisible = true;
  let resizeTimer = null;
  let labels = [];

  function placeLabels() {
    labels = [];
    if (cols < 36 || rows < 8) return;

    const leftMax = Math.floor(cols * 0.16);
    const rightMin = Math.ceil(cols * 0.84);
    const shuffled = [...KEYWORDS].sort(() => Math.random() - 0.5);
    const usedRows = new Set();

    for (const text of shuffled) {
      if (labels.length >= 10) break;
      const side = labels.length % 2 === 0 ? "left" : "right";
      let col;

      if (side === "left") {
        const maxCol = leftMax - text.length - 1;
        if (maxCol < 1) continue;
        col = 1 + Math.floor(Math.random() * maxCol);
      } else {
        const maxCol = cols - text.length - 1;
        if (maxCol <= rightMin) continue;
        col = rightMin + Math.floor(Math.random() * (maxCol - rightMin));
      }

      let row = 2 + Math.floor(Math.random() * (rows - 4));
      let attempts = 0;
      while (usedRows.has(row) && attempts < 10) {
        row = 2 + Math.floor(Math.random() * (rows - 4));
        attempts++;
      }
      if (usedRows.has(row)) continue;

      usedRows.add(row);
      usedRows.add(row - 1);
      usedRows.add(row + 1);
      labels.push({ text, col, row });
    }
  }

  function setupCanvas() {
    const parent = canvas.parentElement;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = parent?.clientWidth || canvas.clientWidth || window.innerWidth;
    h = parent?.clientHeight || canvas.clientHeight || window.innerHeight;
    lastW = w;
    lastH = h;

    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    cols = Math.ceil(w / CELL_W);
    rows = Math.ceil(h / CELL_H);
    placeLabels();
  }

  function drawFrame(time) {
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, w, h);

    ctx.font = `500 13px "JetBrains Mono", ui-monospace, monospace`;
    ctx.textBaseline = "top";

    // Campo topográfico ASCII Art con ondas suaves
    for (let r = 0; r < rows; r++) {
      const y = r * CELL_H;
      const ny = r * 0.16;

      for (let c = 0; c < cols; c++) {
        const nx = c * 0.11;
        const v1 = Math.sin(nx + time * 0.55);
        const v2 = Math.cos(ny - time * 0.4);
        const v3 = Math.sin((nx + ny) * 0.65 + time * 0.3);
        const norm = (v1 + v2 + v3 + 3) / 6;

        const idx = Math.min(RAMP.length - 1, Math.floor(norm * RAMP.length));
        const ch = RAMP[idx];
        if (ch === " ") continue;

        ctx.fillStyle = idx >= RAMP.length - 3 ? ACCENT : MUTED;
        ctx.globalAlpha = idx >= RAMP.length - 3 ? 0.36 : 0.22;
        ctx.fillText(ch, c * CELL_W, y);
      }
    }

    // Etiquetas técnicas ASCII en los márgenes laterales
    ctx.font = `600 13px "JetBrains Mono", ui-monospace, monospace`;
    labels.forEach(({ text, col, row }) => {
      const x = col * CELL_W;
      const y = row * CELL_H;
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = BG;
      ctx.fillRect(x - 2, y - 1, text.length * CELL_W + 4, CELL_H);
      ctx.fillStyle = TEXT;
      ctx.globalAlpha = 0.7;
      ctx.fillText(text, x, y);
    });

    ctx.globalAlpha = 1;
  }

  function loop(now) {
    if (!lastFrame || now - lastFrame >= FRAME_INTERVAL) {
      lastFrame = now;
      t += 0.14;
      drawFrame(t);
    }
    rafId = requestAnimationFrame(loop);
  }

  function start() {
    if (
      reducedMotion.matches ||
      mobileQuery.matches ||
      navigator.connection?.saveData
    ) {
      drawFrame(0);
      return;
    }
    if (!isVisible || document.hidden) return;
    if (rafId === null) {
      lastFrame = 0;
      rafId = requestAnimationFrame(loop);
    }
  }

  function stop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  setupCanvas();
  drawFrame(0);
  start();

  if ("IntersectionObserver" in window && canvas.parentElement) {
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) start();
        else stop();
      },
      { rootMargin: "120px 0px" },
    );
    observer.observe(canvas.parentElement);
  }

  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const parent = canvas.parentElement;
      const nextW = parent?.clientWidth || window.innerWidth;
      const nextH = parent?.clientHeight || window.innerHeight;
      if (nextW !== lastW || Math.abs(nextH - lastH) > 40) {
        setupCanvas();
        drawFrame(t);
      }
    }, 200);
  });

  reducedMotion.addEventListener("change", () => {
    stop();
    start();
  });

  mobileQuery.addEventListener("change", () => {
    stop();
    start();
  });

  document.addEventListener("visibilitychange", () =>
    document.hidden ? stop() : start(),
  );
})();
