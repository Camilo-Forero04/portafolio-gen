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
    frames = 0,
    minFrames = 40,
    pinned = [],
    lastW = 0,
    resizeTimer = null,
    finished = false;

  // Distribuye keywords de forma uniforme y determinista en los márgenes laterales
  function buildKeywordMap(totalCols) {
    const leftCols = [];
    const rightCols = [];
    for (let col = 1; col < totalCols - 1; col++) {
      const x = col * SIZE;
      if (x < w * 0.2) leftCols.push(col);
      else if (x > w * 0.8) rightCols.push(col);
    }

    const leftWords = [];
    const rightWords = [];
    KEYWORDS.forEach((word, i) => {
      if (i % 2 === 0) leftWords.push(word);
      else rightWords.push(word);
    });

    const assignments = new Map();
    const bands = [0.08, 0.55, 0.28, 0.72, 0.18, 0.62];

    function assignSide(sideCols, sideWords, offset) {
      if (sideCols.length === 0 || sideWords.length === 0) return;
      const count = Math.min(sideWords.length, sideCols.length);
      const used = new Set();

      for (let i = 0; i < count; i++) {
        let idx = Math.floor(((i + 0.5) * sideCols.length) / count);
        while (used.has(idx) && idx < sideCols.length - 1) idx++;
        if (used.has(idx)) continue;
        used.add(idx);

        const col = sideCols[idx];
        const word = sideWords[i];
        const maxStart = Math.max(2, Math.floor(h / SIZE) - word.length - 2);
        const band = bands[(i + offset) % bands.length];
        const startY = Math.max(2, Math.min(maxStart, 2 + Math.round((maxStart - 2) * band)));
        const delay = -((i % 4) * 5 + offset * 2);

        assignments.set(col, { word, startY, delay });
      }
    }

    assignSide(leftCols, leftWords, 0);
    assignSide(rightCols, rightWords, 2);
    return assignments;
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

    frames = 0;
    minFrames = Math.ceil(h / SIZE) + 12;
    pinned = [];
    const totalCols = Math.floor(w / SIZE);
    const keywordMap = buildKeywordMap(totalCols);

    drops = Array.from({ length: totalCols }, (_, col) => {
      const assigned = keywordMap.get(col);
      if (assigned) {
        const drop = {
          col,
          y: assigned.delay,
          word: assigned.word,
          startY: assigned.startY,
          idx: 0,
        };
        pinned.push(drop);
        return drop;
      }
      return {
        col,
        y: -((col * 7) % 34),
        word: null,
        startY: 0,
        idx: 0,
      };
    });

    ctx.globalAlpha = 1;
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, w, h);
  }

  // Rellena sutilmente cualquier hueco oscuro al finalizar para que el fondo quede parejo
  function sealBackdrop() {
    const totalCols = Math.ceil(w / SIZE);
    const totalRows = Math.ceil(h / SIZE);
    const keywordCells = new Set();
    pinned.forEach((p) => {
      for (let k = 0; k < p.word.length; k++) {
        keywordCells.add(`${p.col},${p.startY + k}`);
      }
    });

    ctx.font = `${SIZE}px monospace`;
    ctx.fillStyle = ACCENT;
    for (let col = 0; col < totalCols; col++) {
      const xRatio = (col * SIZE) / Math.max(1, w);
      // Atenúa suavemente la zona central detrás de la tarjeta para darle protagonismo al titular
      const zoneFactor = xRatio > 0.22 && xRatio < 0.78 ? 0.52 : 1;
      for (let row = 1; row <= totalRows; row++) {
        if (keywordCells.has(`${col},${row}`)) continue;
        const wave = Math.sin(col * 0.45 + row * 0.35);
        ctx.globalAlpha = (0.08 + (wave + 1) * 0.045) * zoneFactor;
        const ch = CHARS[(Math.random() * CHARS.length) | 0];
        ctx.fillText(ch, col * SIZE, row * SIZE);
      }
    }

    ctx.font = `bold ${SIZE}px monospace`;
    ctx.globalAlpha = 1;
    ctx.fillStyle = ACCENT;
    pinned.forEach((p) => {
      for (let k = 0; k < p.idx; k++) {
        ctx.fillText(p.word[k], p.col * SIZE, (p.startY + k) * SIZE);
      }
    });
    ctx.globalAlpha = 1;
  }

  // Avanza instantáneamente el resto de la animación para dejar el fondo lleno y fijo
  function skipToEnd() {
    if (finished) return;
    stop();
    let guard = 0;
    while (!finished && guard < 180) {
      draw();
      guard++;
    }
    if (!finished) {
      finished = true;
      sealBackdrop();
      lock();
    }
  }

  function resize() {
    const wasFinished = finished;
    finished = false;
    setupCanvas();
    if (wasFinished) {
      skipToEnd();
    }
  }

  // Al terminar, fija el tamaño en px para que el bitmap no se estire al redimensionar
  function lock() {
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
  }

  function draw() {
    // Velo muy sutil para que los trazos permanezcan visibles y no se desvanezca el fondo
    ctx.globalAlpha = 0.04;
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, w, h);

    frames += 1;
    const keywordsDone =
      pinned.length === 0 || pinned.every((p) => p.idx >= p.word.length);
    const allDone = keywordsDone && frames >= minFrames;

    drops.forEach((d, i) => {
      const isKeyword = d.word && d.y >= d.startY && d.idx < d.word.length;
      const ch = isKeyword
        ? d.word[d.idx++]
        : CHARS[(Math.random() * CHARS.length) | 0];

      if (d.y >= 0) {
        if (isKeyword) {
          ctx.font = `bold ${SIZE}px monospace`;
          ctx.fillStyle = ACCENT;
          ctx.globalAlpha = 0.42;
          ctx.fillText(ch, i * SIZE - 1, d.y * SIZE);
          ctx.fillText(ch, i * SIZE + 1, d.y * SIZE);
          ctx.globalAlpha = 1;
          ctx.fillStyle = GLOW_CORE;
          ctx.fillText(ch, i * SIZE, d.y * SIZE);
        } else {
          ctx.font = `${SIZE}px monospace`;
          ctx.globalAlpha = 0.26;
          ctx.fillStyle = ACCENT;
          ctx.fillText(ch, i * SIZE, d.y * SIZE);
        }
      }

      if (d.y * SIZE > h) {
        d.y = 0;
      } else {
        d.y += 1;
      }
    });

    ctx.font = `bold ${SIZE}px monospace`;
    ctx.globalAlpha = 1;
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
      sealBackdrop();
      lock();
    }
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

  window.addEventListener("click", skipToEnd, { once: true });
  window.addEventListener("hero:skip", skipToEnd, { once: true });

  document.addEventListener("visibilitychange", () =>
    document.hidden ? stop() : start(),
  );
})();
