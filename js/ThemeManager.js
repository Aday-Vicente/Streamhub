class ThemeManager {
  constructor() {
    this.STORAGE_KEY = 'streamhub_theme';
    this.currentTheme = this.getStoredTheme() || this.getSystemPreference();
    this.applyTheme(this.currentTheme);
  }

  getSystemPreference() {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }

  getStoredTheme() {
    return localStorage.getItem(this.STORAGE_KEY);
  }

  applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    this.currentTheme = theme;
    localStorage.setItem(this.STORAGE_KEY, theme);
    this.updateToggleButton();
  }

  toggle() {
    const newTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
    this.applyTheme(newTheme);
  }

  updateToggleButton() {
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;

    const isDark = this.currentTheme === 'dark';
    btn.innerHTML = isDark ? '☀️' : '🌙';
    btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    btn.title = isDark ? 'Modo claro / Light mode' : 'Modo oscuro / Dark mode';
  }

  init() {
    const btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.addEventListener('click', () => this.toggle());
    }
    this.updateToggleButton();
  }
}

export default ThemeManager;
