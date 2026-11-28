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

    await type(
      qLive,
      [
        { text: "¿Para qué contratarme si la " },
        { text: "IA", cls: "hl" },
        { text: " puede hacer mi trabajo?" },
      ],
      15,
    );

    cursor.classList.add("thinking");
    await wait(750);
    cursor.classList.remove("thinking");

    await type(
      aLive,
      [{ text: "La IA escribe código. Yo pongo el criterio." }],
      24,
    );

    reveal.inert = false;
    reveal.classList.add("show");
    skipController.abort();
  }

  run();
})();
