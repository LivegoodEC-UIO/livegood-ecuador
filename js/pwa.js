// ============================================
// PWA - Progressive Web App
// ============================================

class PWA {
  constructor() {
    this.deferredPrompt = null;
  }

  init() {
    if (!CONFIG.features.pwa) return;

    // Registrar Service Worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('service-worker.js')
        .then(reg => console.log('Service Worker registrado'))
        .catch(err => console.log('Error registrando SW:', err));
    }

    // Capturar evento beforeinstallprompt
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredPrompt = e;
      this.showInstallButton();
    });

    // Detectar si ya está instalada
    window.addEventListener('appinstalled', () => {
      this.deferredPrompt = null;
      this.hideInstallButton();
    });
  }

  showInstallButton() {
    const btn = document.getElementById('install-pwa-btn');
    if (btn) btn.style.display = 'flex';
  }

  hideInstallButton() {
    const btn = document.getElementById('install-pwa-btn');
    if (btn) btn.style.display = 'none';
  }

  async install() {
    if (!this.deferredPrompt) return;
    this.deferredPrompt.prompt();
    const { outcome } = await this.deferredPrompt.userChoice;
    this.deferredPrompt = null;
    if (outcome === 'accepted') {
      this.hideInstallButton();
    }
  }
}

window.PWA = PWA;
