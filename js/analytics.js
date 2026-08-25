// ============================================
// ANALÍTICA - LOCAL + GA4
// ============================================

class Analytics {
  constructor() {
    this.initialized = false;
  }

  init() {
    if (CONFIG.analytics.enabled && CONFIG.analytics.gaId) {
      // Cargar script de GA4
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${CONFIG.analytics.gaId}`;
      document.head.appendChild(script);

      window.dataLayer = window.dataLayer || [];
      window.gtag = function() { window.dataLayer.push(arguments); };
      gtag('js', new Date());
      gtag('config', CONFIG.analytics.gaId);

      this.initialized = true;
    }

    // Registrar visita
    this.trackVisit();
  }

  trackVisit() {
    const visits = parseInt(localStorage.getItem('lg_visits') || '0');
    localStorage.setItem('lg_visits', (visits + 1).toString());

    if (window.chatEngine) {
      window.chatEngine.trackEvent('page_visit');
    }
  }

  trackButtonClick(buttonName) {
    if (window.chatEngine) {
      window.chatEngine.trackEvent('button_click', { button: buttonName });
    }
  }

  trackWhatsAppClick() {
    if (window.chatEngine) {
      window.chatEngine.trackEvent('whatsapp_click');
    }
  }

  trackAffiliateClick() {
    if (window.chatEngine) {
      window.chatEngine.trackEvent('affiliate_click');
    }
  }

  trackProductClick() {
    if (window.chatEngine) {
      window.chatEngine.trackEvent('product_click');
    }
  }
}

window.Analytics = Analytics;
