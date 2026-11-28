(() => {
  const emailBtn = document.getElementById("btn-email");
  if (!emailBtn) return;

  emailBtn.addEventListener("click", async (e) => {
    const isDesktop = window.matchMedia("(pointer: fine)").matches;
    if (!isDesktop) return; // En móvil deja actuar al mailto: normalmente

    e.preventDefault();
    const email = emailBtn.dataset.email;
    const label = emailBtn.querySelector(".btn-label");

    try {
      await navigator.clipboard.writeText(email);
      if (label) {
        const original = label.textContent;
        label.textContent = "Correo copiado";
        setTimeout(() => (label.textContent = original), 2000);
      }
    } catch {
      window.location.href = emailBtn.href;
    }
  });
})();