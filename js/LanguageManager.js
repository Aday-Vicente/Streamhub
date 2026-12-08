class LanguageManager {
  constructor() {
    this.STORAGE_KEY = 'streamhub_lang';
    this.currentLang = this.getStoredLang() || 'es';
    this.translations = {};
    this.ready = false;
  }

  getStoredLang() {
    return localStorage.getItem(this.STORAGE_KEY);
  }

  async loadTranslations() {
    try {
      const response = await fetch('data/translations.json');
      if (!response.ok) throw new Error('Failed to load translations');
      this.translations = await response.json();
      this.ready = true;
      this.applyLanguage(this.currentLang);
    } catch (error) {
      console.error('LanguageManager error:', error);
      this.ready = false;
    }
  }

  setLanguage(lang) {
    if (!this.translations[lang]) {
      console.warn(`Language "${lang}" not available`);
      return;
    }
    this.currentLang = lang;
    localStorage.setItem(this.STORAGE_KEY, lang);
    this.applyLanguage(lang);
    this.updateLangSelector();
  }

  applyLanguage(lang) {
    const t = this.translations[lang];
    if (!t) return;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const value = this.getNestedValue(t, key);
      if (value !== undefined) {
        if (el.tagName === 'INPUT' && el.hasAttribute('placeholder')) {
          el.placeholder = value;
        } else {
          el.textContent = value;
        }
      }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      const value = this.getNestedValue(t, key);
      if (value !== undefined) {
        el.placeholder = value;
      }
    });

    document.documentElement.lang = lang;

    window.dispatchEvent(new CustomEvent('languageChanged', { detail: { lang } }));
  }

  getNestedValue(obj, path) {
    return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
  }

  t(key) {
    return this.getNestedValue(this.translations[this.currentLang], key) || key;
  }

  updateLangSelector() {
    const select = document.getElementById('lang-select');
    if (select) {
      select.value = this.currentLang;
    }
  }

  init() {
    const select = document.getElementById('lang-select');
    if (select) {
      select.value = this.currentLang;
      select.addEventListener('change', (e) => {
        this.setLanguage(e.target.value);
      });
    }
  }
}

export default LanguageManager;
