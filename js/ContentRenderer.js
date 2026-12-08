class ContentRenderer {
  constructor(languageManager) {
    this.lang = languageManager;
  }

  createCard(item) {
    const lang = this.lang ? this.lang.currentLang : 'es';
    const title = item.title[lang] || item.title.es || item.title.en;
    const typeLabel = this.getTypeLabel(item.type);

    const card = document.createElement('article');
    card.className = 'card';
    card.dataset.id = item.id;
    card.dataset.type = item.type;

    let metaExtra = '';
    if (item.type === 'series' && item.seasons) {
      metaExtra = ` · ${item.seasons} ${this.lang ? this.lang.t('catalog.seasons') : 'Temporadas'}`;
    } else if (item.type === 'game' && item.platform) {
      metaExtra = ` · ${item.platform.slice(0, 2).join(', ')}`;
    } else if (item.duration) {
      metaExtra = ` · ${item.duration}`;
    }

    card.innerHTML = `
      <div class="card-poster">
        <img src="${item.poster}" alt="${title}">
        <span class="card-badge">${typeLabel}</span>
      </div>
      <div class="card-body">
        <h3 class="card-title" title="${title}">${title}</h3>
        <div class="card-meta">
          <span class="card-rating">★ ${item.rating}</span>
          <span>${item.year}${metaExtra}</span>
        </div>
      </div>
    `;

    return card;
  }

  getTypeLabel(type) {
    const labels = {
      movie: this.lang ? this.lang.t('home.movies') : 'Película',
      series: this.lang ? this.lang.t('home.series') : 'Serie',
      game: this.lang ? this.lang.t('home.games') : 'Juego'
    };

    const short = {
      movie: 'Movie',
      series: 'Series',
      game: 'Game'
    };
    return short[type] || type;
  }

  renderList(items, containerSelector) {
    const container = document.querySelector(containerSelector);
    if (!container) return;

    container.innerHTML = '';

    if (!items || items.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'text-center';
      empty.style.gridColumn = '1 / -1';
      empty.style.color = 'var(--text-muted)';
      empty.textContent = this.lang ? this.lang.t('catalog.no_results') : 'No se encontraron resultados';
      container.appendChild(empty);
      return;
    }

    items.forEach((item) => {
      container.appendChild(this.createCard(item));
    });
  }
}

export default ContentRenderer;
