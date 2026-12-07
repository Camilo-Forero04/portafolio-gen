(() => {
  const modal = document.getElementById("demo-modal");
  if (!modal || typeof modal.showModal !== "function") return;

  const video = document.getElementById("demo-modal-video");
  const srcWebm = document.getElementById("demo-modal-src-webm");
  const srcMp4 = document.getElementById("demo-modal-src-mp4");
  const closeBtn = document.getElementById("demo-modal-close");

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let lastTrigger = null;

  function openDemo(trigger) {
    lastTrigger = trigger;

    const webm = trigger.dataset.demoWebm || "";
    const mp4 = trigger.dataset.demoMp4 || "";
    const poster = trigger.dataset.demoPoster || "";

    modal.setAttribute("aria-label", trigger.getAttribute("aria-label") || "Demo");
    video.setAttribute("poster", poster);
    srcWebm.setAttribute("src", webm);
    srcMp4.setAttribute("src", mp4);
    video.load();

    modal.showModal();

    if (!reducedMotion.matches) {
      video.play().catch(() => {});
    }
  }

  function cleanupModal() {
    video.pause();
    video.currentTime = 0;
    srcWebm.removeAttribute("src");
    srcMp4.removeAttribute("src");
    video.load();

    if (lastTrigger && document.contains(lastTrigger)) {
      lastTrigger.focus();
    }
    lastTrigger = null;
  }

  document.querySelectorAll(".demo-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => openDemo(trigger));
  });

  if (closeBtn) {
    closeBtn.addEventListener("click", () => modal.close());
  }

  // Cerrar al hacer clic fuera del contenedor interno (en el backdrop del <dialog>)
  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      modal.close();
    }
  });

  modal.addEventListener("close", cleanupModal);
})();
