(() => {
  const hero = document.getElementById("inicio");
  const qLive = document.getElementById("q-live");
  const aLive = document.getElementById("a-live");
  const reveal = document.getElementById("reveal");

  if (!hero || !qLive || !aLive || !reveal) return;

  let skip = false;
  let wake = null;
  const skipController = new AbortController();

  const wait = (ms) =>
    new Promise((resolve) => {
      if (skip) return resolve();
      const timer = setTimeout(resolve, ms);
      wake = () => {
        clearTimeout(timer);
        resolve();
      };
    });

  function doSkip() {
    if (skip) return;
    skip = true;
    skipController.abort();
    window.dispatchEvent(new CustomEvent("hero:skip"));
    if (wake) wake();
  }

  function handleKeySkip(event) {
    if (
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.key === "F5" ||
      event.key === "Shift"
    ) {
      return;
    }
    doSkip();
  }

  // Espera la primera traducción (o un salto/timeout) para no teclear en el idioma equivocado
  const i18nReady = new Promise((resolve) => {
    window.addEventListener("i18n:change", resolve, { once: true });
    window.addEventListener("hero:skip", resolve, { once: true });
    setTimeout(resolve, 1500);
  });

  const cursor = document.createElement("span");
  cursor.className = "cursor";
  cursor.setAttribute("aria-hidden", "true");

  async function type(target, segments, speed = 20) {
    target.textContent = "";
    target.appendChild(cursor);

    for (const seg of segments) {
      const span = document.createElement("span");
      if (seg.cls) span.className = seg.cls;
      target.insertBefore(span, cursor);

      for (const ch of seg.text) {
        span.textContent += ch;
        if (!skip) await wait(speed + Math.random() * 12);
      }
    }
  }

  let typingStarted = false;
  let typingDone = false;
  let needsSync = false;

  function normalizeText(value) {
    return value.replace(/\s+/g, " ");
  }

  function getQuestionSegments() {
    const prefix = normalizeText(
      document.querySelector('[data-i18n="hero.questionPrefix"]')?.textContent ??
        "¿Para qué contratarme si la ",
    ).trimStart();
    const hl = normalizeText(
      document.querySelector('[data-i18n="hero.questionHighlight"]')?.textContent ??
        "IA",
    ).trim();
    const suffix = normalizeText(
      document.querySelector('[data-i18n="hero.questionSuffix"]')?.textContent ??
        " puede hacer mi trabajo?",
    ).trimEnd();
    return [
      { text: prefix },
      { text: hl, cls: "hl" },
      { text: suffix },
    ];
  }

  function getAnswerSegments() {
    const answer = normalizeText(
      document.querySelector('[data-i18n="hero.answer"]')?.textContent ??
        "La IA escribe código. Yo pongo el criterio.",
    ).trim();
    return [{ text: answer }];
  }

  function renderInstant(target, segments, appendCursor = false) {
    target.textContent = "";
    for (const seg of segments) {
      const span = document.createElement("span");
      if (seg.cls) span.className = seg.cls;
      span.textContent = seg.text;
      target.appendChild(span);
    }
    if (appendCursor) target.appendChild(cursor);
  }

  function syncLive() {
    if (!typingStarted) return;
    if (!typingDone) {
      needsSync = true;
      doSkip();
      return;
    }
    renderInstant(qLive, getQuestionSegments(), false);
    renderInstant(aLive, getAnswerSegments(), true);
  }

  window.addEventListener("i18n:change", syncLive);

  async function run() {
    hero.classList.add("hero-typing");
    reveal.inert = true;

    setTimeout(() => {
      if (skipController.signal.aborted) return;
      window.addEventListener("pointerdown", doSkip, {
        signal: skipController.signal,
      });
      window.addEventListener("keydown", handleKeySkip, {
        signal: skipController.signal,
      });
    }, 200);

    await wait(200);
    await i18nReady;

    typingStarted = true;
    await type(qLive, getQuestionSegments(), 15);

    cursor.classList.add("thinking");
    await wait(750);
    cursor.classList.remove("thinking");

    await type(aLive, getAnswerSegments(), 24);

    reveal.inert = false;
    reveal.classList.add("show");
    skipController.abort();
    typingDone = true;
    if (needsSync) {
      needsSync = false;
      syncLive();
    }
  }

  run();
})();