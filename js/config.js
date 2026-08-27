// ============================================
// CONFIGURACIÓN CENTRAL - LIVEGOOD DESDE ECUADOR
// Modifica solo este archivo para personalizar
// ============================================

const CONFIG = {
  // Información General
  nombre: "LIVEGOOD DESDE ECUADOR",
  subtitulo: "Tu asistente inteligente para conocer, entender y explorar LIVEGOOD",
  copyright: "MUSIC SPORT MKT ECOSYSTEM — Derechos Reservados",

  // URLs y Links
  links: {
    afiliacion: "https://livegoodtour.com/NelsonL80",
    productos: "https://www.livegood.com/products",
    livegoodPrincipal: "https://www.livegood.com",
    facebook: "https://facebook.com/livegood",
    instagram: "https://instagram.com/livegood",
    tiktok: "https://tiktok.com/@livegood",
    youtube: "https://youtube.com/livegood"
  },

  // WhatsApp
  whatsapp: {
    numero: "593994646501",
    mensaje: "Hola, llegué desde LIVEGOOD DESDE ECUADOR y quiero recibir más información."
  },

  // Contacto
  contacto: {
    email: "tormenta0210@hotmail.com",
    ciudad: "Quito, Ecuador"
  },
  
  // Google Forms - Configuración
  googleForms: {
    enabled: true,
    url: "https://docs.google.com/forms/d/e/1FAIpQLScVaUv_vJcMDDwevc57VeRkaIUZYlFaXwet59Bfv3SWxCx9aw/viewform"
  },

  // Diseño - Colores
  colores: {
    primario: "#1a5f2a",      // Verde LIVEGOOD
    secundario: "#2d8a3e",    // Verde claro
    acento: "#f4a261",        // Naranja/dorado
    fondo: "#f8f9fa",         // Gris muy claro
    texto: "#212529",         // Negro suave
    textoClaro: "#6c757d",    // Gris texto
    blanco: "#ffffff",
    exito: "#28a745",
    peligro: "#dc3545",
    advertencia: "#ffc107"
  },

  // Mensajes
  mensajes: {
    bienvenida: "¡Hola! Soy tu asistente especializado en LIVEGOOD. ¿En qué puedo ayudarte hoy?",
    sinRespuesta: "No tengo información suficientemente verificada para responderte eso con precisión.",
    leadPrompt: "¿Quieres que un asesor te contacte?",
    leadExito: "Gracias. Tus datos fueron registrados correctamente."
  },

  // Analytics (Google Analytics 4 - gratuito)
  analytics: {
    enabled: false, // Cambia a true y coloca tu ID cuando lo tengas
    gaId: "G-XXXXXXXXXX" // Tu Measurement ID de GA4
  },

  // Supabase (opcional - dejar así para usar localStorage)
  supabase: {
    enabled: false,
    url: "",
    key: ""
  },

  // Funciones
  features: {
    pwa: true,
    qrCode: true,
    share: true,
    adminPanel: true,
    localStorage: true
  }
};

// Exportar para uso global
window.CONFIG = CONFIG;
