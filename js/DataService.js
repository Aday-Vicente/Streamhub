class DataService {
  constructor() {
    this.content = null;
    this.loaded = false;
  }

  async load() {
    try {
      const response = await fetch('data/content.json');
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      this.content = await response.json();
      this.loaded = true;
      return this.content;
    } catch (error) {
      console.error('DataService: Failed to load content', error);
      this.loaded = false;
      throw error;
    }
  }

  getAll() {
    if (!this.loaded || !this.content) return [];
    return [
      ...this.content.movies,
      ...this.content.series,
      ...this.content.games
    ];
  }

  getByType(type) {
    if (!this.loaded || !this.content) return [];
    if (type === 'all') return this.getAll();
    return this.content[type] || [];
  }

  getFeatured(limit = 6) {
    const all = this.getAll();

    return [...all]
      .sort((a, b) => b.rating - a.rating)
      .slice(0, limit);
  }

  getMovies(limit = null) {
    const items = this.content?.movies || [];
    return limit ? items.slice(0, limit) : items;
  }

  getSeries(limit = null) {
    const items = this.content?.series || [];
    return limit ? items.slice(0, limit) : items;
  }

  getGames(limit = null) {
    const items = this.content?.games || [];
    return limit ? items.slice(0, limit) : items;
  }

  search(query, type = 'all') {
    const items = this.getByType(type);
    if (!query || query.trim() === '') return items;

    const q = query.toLowerCase().trim();
    return items.filter((item) => {
      const titleEs = item.title.es?.toLowerCase() || '';
      const titleEn = item.title.en?.toLowerCase() || '';
      const descEs = item.description.es?.toLowerCase() || '';
      const descEn = item.description.en?.toLowerCase() || '';
      return (
        titleEs.includes(q) ||
        titleEn.includes(q) ||
        descEs.includes(q) ||
        descEn.includes(q) ||
        (item.genre && item.genre.some((g) => g.toLowerCase().includes(q)))
      );
    });
  }
}

export default DataService;
