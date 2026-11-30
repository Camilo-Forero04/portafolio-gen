(() => {
  const SUPPORTED_LANGS = ["es", "en", "fr"];
  const DEFAULT_LANG = "es";
  const STORAGE_KEY = "lang";
  const CV_FILES = {
    es: { href: "./assets/cv/CV_ES.pdf", download: "Camilo_Forero_CV_ES.pdf" },
    en: { href: "./assets/cv/CV_EN.pdf", download: "Camilo_Forero_CV_EN.pdf" },
    fr: { href: "./assets/cv/CV_FR.pdf", download: "Camilo_Forero_CV_FR.pdf" },
  };

  const cache = {};
  let activeRequestId = 0;

  function getSavedLang() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && SUPPORTED_LANGS.includes(saved)) return saved;
    } catch {
      // Ignora restricciones de almacenamiento
    }
    return DEFAULT_LANG;
  }

  function saveLang(lang) {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignora restricciones de almacenamiento
    }
  }

  function resolveKey(obj, path) {
    return path
      .split(".")
      .reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
  }

  async function loadTranslations(lang) {
    if (cache[lang]) return cache[lang];
    const response = await fetch(`./locales/${lang}.json`);
    if (!response.ok) {
      throw new Error(`No se pudo cargar ./locales/${lang}.json (${response.status})`);
    }
    const data = await response.json();
    cache[lang] = data;
    return data;
  }

  function updateCvLink(lang) {
    const cvLink = document.getElementById("cv-download");
    const cv = CV_FILES[lang] || CV_FILES[DEFAULT_LANG];
    if (!cvLink || !cv) return;
    cvLink.setAttribute("href", cv.href);
    cvLink.setAttribute("download", cv.download);
  }

  function updateLangButtons(lang) {
    document.querySelectorAll("[data-lang]").forEach((btn) => {
      const isActive = btn.dataset.lang === lang;
      btn.classList.toggle("hl", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });
  }

  function applyTranslations(lang, translations) {
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const value = resolveKey(translations, el.dataset.i18n);
      if (typeof value === "string") {
        el.textContent = value;
      }
    });

    document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
      el.dataset.i18nAttr.split(";").forEach((pair) => {
        const [attr, key] = pair.split(":");
        const value = resolveKey(translations, key.trim());
        if (typeof value === "string") el.setAttribute(attr.trim(), value);
      });
    });

    document.querySelectorAll("[data-i18n-href]").forEach((el) => {
      const value = resolveKey(translations, el.dataset.i18nHref);
      if (typeof value === "string") {
        el.setAttribute("href", el.dataset.hrefBase + encodeURIComponent(value));
      }
    });

    document.documentElement.lang = lang;
    updateCvLink(lang);
    updateLangButtons(lang);

    window.dispatchEvent(
      new CustomEvent("i18n:change", { detail: { lang, translations } }),
    );
  }

  async function setLanguage(lang, { persist = true } = {}) {
    const targetLang = SUPPORTED_LANGS.includes(lang) ? lang : DEFAULT_LANG;
    const requestId = ++activeRequestId;

    if (persist) saveLang(targetLang);
    document.documentElement.lang = targetLang;
    updateCvLink(targetLang);
    updateLangButtons(targetLang);

    try {
      const translations = await loadTranslations(targetLang);
      if (requestId !== activeRequestId) return;
      applyTranslations(targetLang, translations);
    } catch (error) {
      console.error("Error al aplicar idioma:", error);
    }
  }

  document.querySelectorAll("[data-lang]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setLanguage(btn.dataset.lang, { persist: true });
    });
  });

  const initialLang = getSavedLang();
  if (initialLang === DEFAULT_LANG) {
    document.documentElement.lang = DEFAULT_LANG;
    updateCvLink(DEFAULT_LANG);
    updateLangButtons(DEFAULT_LANG);
    window.dispatchEvent(
      new CustomEvent("i18n:change", {
        detail: { lang: DEFAULT_LANG, translations: null },
      }),
    );
  } else {
    setLanguage(initialLang, { persist: false });
  }
})();
