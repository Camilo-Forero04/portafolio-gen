(() => {
  const emailBtn = document.getElementById("btn-email");
  if (!emailBtn) return;

  const label = emailBtn.querySelector(".btn-label");
  const status = document.getElementById("email-status");
  const desktopQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
  const labels = {
    copy: "Copiar correo",
    send: "Enviar correo",
    copied: "Correo copiado",
  };
  let resetTimer = null;

  function syncLabel() {
    if (!label) return;
    label.textContent = desktopQuery.matches ? labels.copy : labels.send;
  }

  syncLabel();
  desktopQuery.addEventListener("change", syncLabel);
  window.addEventListener("i18n:change", (event) => {
    const contact = event.detail?.translations?.contact;
    if (!contact) return;
    if (contact.copyEmail) labels.copy = contact.copyEmail;
    if (contact.sendEmail) labels.send = contact.sendEmail;
    if (contact.copiedEmail) labels.copied = contact.copiedEmail;
    clearTimeout(resetTimer);
    if (status) status.textContent = "";
    syncLabel();
  });

  emailBtn.addEventListener("click", async (e) => {
    if (!desktopQuery.matches) return; // En móvil o iPad deja actuar al mailto: normalmente

    e.preventDefault();
    const email = emailBtn.dataset.email;

    try {
      await navigator.clipboard.writeText(email);
      if (label) {
        label.textContent = labels.copied;
        clearTimeout(resetTimer);
        if (status) status.textContent = labels.copied;
        resetTimer = setTimeout(() => {
          syncLabel();
          if (status) status.textContent = "";
        }, 2000);
      }
    } catch {
      window.location.href = emailBtn.href;
    }
  });
})();