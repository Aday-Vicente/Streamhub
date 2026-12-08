import ThemeManager from './ThemeManager.js';
import LanguageManager from './LanguageManager.js';
import DataService from './DataService.js';
import ContentRenderer from './ContentRenderer.js';
import PaymentModal from './PaymentModal.js';

class App {
  constructor() {
    this.themeManager = new ThemeManager();
    this.languageManager = new LanguageManager();
    this.dataService = new DataService();
    this.renderer = null;
    this.paymentModal = null;
    this.currentFilter = 'all';
  }

  async init() {
    this.themeManager.init();
    this.languageManager.init();

    await Promise.all([
      this.languageManager.loadTranslations(),
      this.dataService.load()
    ]);

    this.renderer = new ContentRenderer(this.languageManager);
    this.paymentModal = new PaymentModal(this.languageManager);

    this.detectPageAndInit();

    window.addEventListener('languageChanged', () => {
      this.detectPageAndInit(true);
    });
  }

  detectPageAndInit(isLangChange = false) {
    const path = window.location.pathname;
    const page = path.substring(path.lastIndexOf('/') + 1) || 'index.html';

    this.setActiveNav(page);

    if (page === 'index.html' || page === '' || page === 'streamhub') {
      this.initHomePage();
    } else if (page === 'catalog.html') {
      this.initCatalogPage(isLangChange);
    } else if (page === 'pricing.html') {
      this.initPricingPage();
    }
  }

  setActiveNav(page) {
    document.querySelectorAll('.nav-links a').forEach((link) => {
      link.classList.remove('active');
      const href = link.getAttribute('href');
      if (
        (page === 'index.html' || page === '') && href.includes('index') ||
        (page === 'catalog.html' && href.includes('catalog')) ||
        (page === 'pricing.html' && href.includes('pricing'))
      ) {
        link.classList.add('active');
      }
    });
  }

  initHomePage() {
    const featured = this.dataService.getFeatured(6);
    this.renderer.renderList(featured, '#featured-grid');

    this.renderer.renderList(this.dataService.getMovies(4), '#movies-grid');

    this.renderer.renderList(this.dataService.getSeries(4), '#series-grid');

    this.renderer.renderList(this.dataService.getGames(4), '#games-grid');

    document.querySelectorAll('[data-action="subscribe"]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        window.location.href = 'pricing.html';
      });
    });
  }

  initCatalogPage(isLangChange = false) {
    if (!isLangChange) {
      document.querySelectorAll('.filter-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          this.currentFilter = btn.dataset.filter;
          this.applyCatalogFilter();
        });
      });

      const searchInput = document.getElementById('catalog-search');
      if (searchInput) {
        let debounce;
        searchInput.addEventListener('input', (e) => {
          clearTimeout(debounce);
          debounce = setTimeout(() => {
            this.applyCatalogFilter(e.target.value);
          }, 250);
        });
      }
    }

    this.applyCatalogFilter();
  }

  applyCatalogFilter(searchQuery = null) {
    const searchInput = document.getElementById('catalog-search');
    const query = searchQuery !== null ? searchQuery : (searchInput ? searchInput.value : '');

    let items;
    if (query && query.trim() !== '') {
      items = this.dataService.search(query, this.currentFilter);
    } else {
      items = this.dataService.getByType(this.currentFilter);
    }

    this.renderer.renderList(items, '#catalog-grid');
  }

  initPricingPage() {
    document.querySelectorAll('[data-plan]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const plan = btn.dataset.plan;
        const price = btn.dataset.price;
        const planName = this.languageManager.t(`pricing.${plan}`) || plan;
        this.paymentModal.open(planName, price);
      });
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const app = new App();
  app.init().catch((err) => console.error('App initialization failed:', err));
});

export default App;
