(() => {
  const LANGS = ["en", "de", "es", "fr", "ru"];
  const TEXT = {
    en: { home: "Misfitz Support", language: "Language", theme: "Theme", system: "System", light: "Light", dark: "Dark", disclaimer: "Independent community project. Not affiliated with Antihero Studios.", contact: "Contact", legal: "Legal" },
    de: { home: "Misfitz Support", language: "Sprache", theme: "Darstellung", system: "System", light: "Hell", dark: "Dunkel", disclaimer: "Unabhängiges Community-Projekt. Nicht mit Antihero Studios verbunden.", contact: "Kontakt", legal: "Rechtliches" },
    es: { home: "Soporte de Misfitz", language: "Idioma", theme: "Tema", system: "Sistema", light: "Claro", dark: "Oscuro", disclaimer: "Proyecto comunitario independiente. No afiliado a Antihero Studios.", contact: "Contacto", legal: "Aviso legal" },
    fr: { home: "Assistance Misfitz", language: "Langue", theme: "Thème", system: "Système", light: "Clair", dark: "Sombre", disclaimer: "Projet communautaire indépendant. Non affilié à Antihero Studios.", contact: "Contact", legal: "Mentions légales" },
    ru: { home: "Поддержка Misfitz", language: "Язык", theme: "Тема", system: "Системная", light: "Светлая", dark: "Тёмная", disclaimer: "Независимый проект сообщества. Не связан с Antihero Studios.", contact: "Контакт", legal: "Правовая информация" }
  };
  function getLanguage() {
    const hash = location.hash.slice(1).toLowerCase();
    if (LANGS.includes(hash)) return hash;
    try {
      const saved = localStorage.getItem("misfitz-support-language");
      if (LANGS.includes(saved)) return saved;
    } catch {}
    return "en";
  }
  function getTheme() {
    try { return localStorage.getItem("misfitz-support-theme") || "system"; }
    catch { return "system"; }
  }
  function applyTheme(value) {
    if (value === "system") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.dataset.theme = value;
  }
  function render() {
    const lang = getLanguage();
    const t = TEXT[lang] || TEXT.en;
    const header = document.getElementById("header");
    const footer = document.getElementById("footer");
    const selectedTheme = getTheme();
    document.documentElement.lang = lang;
    applyTheme(selectedTheme);

    if (header) {
      header.innerHTML = `
        <header class="site-header">
          <div class="header-inner">
            <a class="logo" href="/#${lang}">${t.home}</a>
            <nav class="header-nav" aria-label="Main navigation">
              <a href="/#${lang}">${t.home}</a>
              <div class="header-controls">
                <label class="sr-only" for="languageSelect">${t.language}</label>
                <select id="languageSelect" aria-label="${t.language}">
                  <option value="en">English</option><option value="de">Deutsch</option>
                  <option value="es">Español</option><option value="fr">Français</option>
                  <option value="ru">Русский</option>
                </select>
                <label class="sr-only" for="themeSelect">${t.theme}</label>
                <select id="themeSelect" aria-label="${t.theme}">
                  <option value="system">${t.system}</option><option value="light">${t.light}</option>
                  <option value="dark">${t.dark}</option>
                </select>
              </div>
            </nav>
          </div>
        </header>`;
      const languageSelect = document.getElementById("languageSelect");
      languageSelect.value = lang;
      languageSelect.addEventListener("change", () => {
        try { localStorage.setItem("misfitz-support-language", languageSelect.value); } catch {}
        location.hash = languageSelect.value;
      });
      const themeSelect = document.getElementById("themeSelect");
      themeSelect.value = selectedTheme;
      themeSelect.addEventListener("change", () => {
        applyTheme(themeSelect.value);
        try {
          if (themeSelect.value === "system") localStorage.removeItem("misfitz-support-theme");
          else localStorage.setItem("misfitz-support-theme", themeSelect.value);
        } catch {}
      });
    }
    if (footer) {
      footer.innerHTML = `
        <footer class="site-footer">
          <div class="footer-inner">
            <div class="footer-note">${t.disclaimer}</div>
            <nav class="footer-nav" aria-label="Footer navigation">
              <a href="mailto:supportpage@misfitzstatz.com">supportpage@misfitzstatz.com</a>
              <a href="/legal/#${lang}">${t.legal}</a>
              <a href="https://misfitzstatz.com/" target="_blank" rel="noopener noreferrer">Misfitz Statz</a>
            </nav>
          </div>
        </footer>`;
    }
  }
  window.MisfitzSite = { getLanguage, render };
  window.addEventListener("hashchange", render);
  render();
})();