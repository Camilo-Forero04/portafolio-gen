(() => {
  const canvas = document.getElementById("matrix");
  if (!canvas) {
    console.error('No se encontró el elemento <canvas id="matrix">');
    return;
  }

  const ctx = canvas.getContext("2d");

  const CHARS = "アイウエオカキクケコサシスセソ0123456789<>{}/;=+".split("");
  const KEYWORDS = [
    "c4mf0r", "fullStackDev", "backendDev", "userOriented", "inglesC1",
    "java", "springBoot", "typeScript", "react", "nextJS", "nodeJS",
    "postgreSQL", "restAPI", "cleanCode", "problemSolver",
    "productMindset", "deepWork", "remoteReady", "alwaysBuilding",
  ];
  const rootStyle = getComputedStyle(document.documentElement);
  const BG = rootStyle.getPropertyValue("--bg").trim() || "#080d0b";
  const ACCENT = rootStyle.getPropertyValue("--accent").trim() || "#00ff66";
  const GLOW_CORE = rootStyle.getPropertyValue("--text").trim() || "#e6f3ec";
  const SIZE = 16;
  const FPS = 8;
  const FRAME_INTERVAL = 1000 / FPS;

  let w,
    h,
    drops,
    rafId = null,
    lastFrame = 0,
    remaining = [...KEYWORDS],
    pinned = [],
    usedCols = new Set(),
    validCols = new Set(),
    lastW = 0,
    resizeTimer = null,
    finished = false;

  function pickKeyword(col) {
    if (remaining.length === 0 || !validCols.has(col) || usedCols.has(col)) {
      return null;
    }
    usedCols.add(col);
    const idx = (Math.random() * remaining.length) | 0;
    return remaining.splice(idx, 1)[0];
  }

  function makeDrop(col, randomY = false) {
    const word = Math.random() < 0.25 ? pickKeyword(col) : null;
    const maxStart = word
      ? Math.max(2, Math.floor(h / SIZE) - word.length - 2)
      : 0;
    const drop = {
      col,
      y: randomY ? Math.floor(Math.random() * -40) : 0,
      word,
      startY: word ? 2 + Math.floor(Math.random() * (maxStart - 1)) : 0,
      idx: 0,
    };
    if (word) pinned.push(drop);
    return drop;
  }

  function setupCanvas() {
    canvas.style.width = "";
    canvas.style.height = "";
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.parentElement?.clientWidth || canvas.clientWidth || window.innerWidth;
    lastW = w;
    h = canvas.parentElement?.clientHeight || canvas.clientHeight || window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    remaining = [...KEYWORDS];
    pinned = [];
    usedCols.clear();
    validCols.clear();

    const totalCols = Math.floor(w / SIZE);
    for (let col = 1; col < totalCols - 1; col++) {
      const x = col * SIZE;
      if (x < w * 0.20 || x > w * 0.80) validCols.add(col);
    }

    drops = Array.from({ length: totalCols }, (_, col) => makeDrop(col, true));

    ctx.globalAlpha = 1;
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, w, h);
  }

  function resize() {
    setupCanvas();
    if (finished) {
      finished = false;
      finishNow();
    }
  }

  // Al terminar, fija el tamaño en px para que el bitmap no se estire al redimensionar
  function lock() {
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
  }

  function draw() {
    ctx.globalAlpha = 0.08;
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, w, h);

    const noMoreSlots =
      remaining.length === 0 || usedCols.size >= validCols.size;
    const allDone = noMoreSlots && pinned.every((p) => p.idx >= p.word.length);

    if (!allDone) {
      drops.forEach((d, i) => {
        const isKeyword = d.word && d.y >= d.startY && d.idx < d.word.length;
        const ch = isKeyword
          ? d.word[d.idx++]
          : CHARS[(Math.random() * CHARS.length) | 0];

        if (isKeyword) {
          ctx.font = `bold ${SIZE}px monospace`;
          ctx.fillStyle = ACCENT;
          ctx.globalAlpha = 0.38;
          ctx.fillText(ch, i * SIZE - 1, d.y * SIZE);
          ctx.fillText(ch, i * SIZE + 1, d.y * SIZE);
          ctx.globalAlpha = 1;
          ctx.fillStyle = GLOW_CORE;
          ctx.fillText(ch, i * SIZE, d.y * SIZE);
        } else {
          ctx.font = `${SIZE}px monospace`;
          ctx.globalAlpha = 0.35;
          ctx.fillStyle = ACCENT;
          ctx.fillText(ch, i * SIZE, d.y * SIZE);
        }

        if (d.y * SIZE > h && Math.random() > 0.975) {
          drops[i] = makeDrop(i, false);
        } else {
          d.y += 1;
        }
      });
    }

    ctx.font = `bold ${SIZE}px monospace`;
    ctx.globalAlpha = 0.65;
    ctx.fillStyle = ACCENT;
    pinned.forEach((p) => {
      for (let k = 0; k < p.idx; k++) {
        ctx.fillText(p.word[k], p.col * SIZE, (p.startY + k) * SIZE);
      }
    });

    ctx.globalAlpha = 1;

    if (allDone) {
      finished = true;
      stop();
      lock();
    }
  }

  function finishNow() {
    if (finished) return;
    finished = true;
    stop();

    const freeCols = [...validCols].filter((c) => !usedCols.has(c));
    while (remaining.length > 0 && freeCols.length > 0) {
      const col = freeCols.splice((Math.random() * freeCols.length) | 0, 1)[0];
      const word = pickKeyword(col);
      const maxStart = Math.max(2, Math.floor(h / SIZE) - word.length - 2);
      pinned.push({
        col,
        word,
        startY: 2 + Math.floor(Math.random() * (maxStart - 1)),
        idx: word.length,
      });
    }

    ctx.font = `bold ${SIZE}px monospace`;
    ctx.globalAlpha = 0.65;
    ctx.fillStyle = ACCENT;

    pinned.forEach((p) => {
      p.idx = p.word.length;
      for (let k = 0; k < p.word.length; k++) {
        ctx.fillText(p.word[k], p.col * SIZE, (p.startY + k) * SIZE);
      }
    });
    ctx.globalAlpha = 1;
    lock();
  }

  function loop(now) {
    if (finished) {
      rafId = null;
      return;
    }
    if (!lastFrame || now - lastFrame >= FRAME_INTERVAL) {
      lastFrame = now;
      draw();
    }
    if (!finished) {
      rafId = requestAnimationFrame(loop);
    } else {
      rafId = null;
    }
  }

  function start() {
    if (rafId === null && !finished) {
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
  start();

  // Debounce y solo ante cambios de ancho: en móvil el scroll cambia el alto y reiniciaba la lluvia
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const nextW = canvas.parentElement?.clientWidth || window.innerWidth;
      if (nextW !== lastW) resize();
    }, 200);
  });
  window.addEventListener("click", finishNow, { once: true });
  document.addEventListener("visibilitychange", () =>
    document.hidden ? stop() : start(),
  );
})();