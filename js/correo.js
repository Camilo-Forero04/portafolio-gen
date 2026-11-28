(() => {
  const emailBtn = document.getElementById("btn-email");
  if (!emailBtn) return;

  const label = emailBtn.querySelector(".btn-label");
  const desktopQuery = window.matchMedia("(hover: hover) and (pointer: fine)");

  function syncLabel() {
    if (!label) return;
    label.textContent = desktopQuery.matches ? "Copiar correo" : "Enviar correo";
  }

  syncLabel();
  desktopQuery.addEventListener("change", syncLabel);

  emailBtn.addEventListener("click", async (e) => {
    if (!desktopQuery.matches) return; // En móvil o iPad deja actuar al mailto: normalmente

    e.preventDefault();
    const email = emailBtn.dataset.email;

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