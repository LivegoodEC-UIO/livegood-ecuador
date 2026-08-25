// ============================================
// CARGADOR DE BASE DE CONOCIMIENTO
// ============================================

class KnowledgeBase {
  constructor() {
    this.data = null;
    this.loaded = false;
  }

  async load() {
    // PRIORIDAD 1: Usar datos embebidos (funciona en file:// y https://)
    if (window.LIVEGOOD_KB) {
      this.data = window.LIVEGOOD_KB;
      this.loaded = true;
      console.log('Base de conocimiento cargada desde datos embebidos');
      return this.data;
    }

    // PRIORIDAD 2: Intentar cargar por fetch (solo funciona en servidor)
    try {
      const response = await fetch('data/livegood.json');
      if (!response.ok) throw new Error('No se pudo cargar');
      this.data = await response.json();
      this.loaded = true;
      console.log('Base de conocimiento cargada por fetch');
      return this.data;
    } catch (error) {
      console.warn('Fetch falló, usando fallback vacío:', error.message);
      this.data = { categorias: {} };
      this.loaded = true;
      return this.data;
    }
  }

  getCategories() {
    return this.data ? Object.keys(this.data.categorias) : [];
  }

  getCategory(name) {
    return this.data ? this.data.categorias[name] : null;
  }
}

window.KnowledgeBase = KnowledgeBase;
