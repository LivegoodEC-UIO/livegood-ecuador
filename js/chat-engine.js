// ============================================
// MOTOR CONVERSACIONAL - LIVEGOOD DESDE ECUADOR
// Detecta intenciones sin usar APIs de pago
// ============================================

class ChatEngine {
  constructor(knowledgeBase) {
    this.kb = knowledgeBase;
    this.unknownQuestions = this.loadUnknownQuestions();
    this.conversationCount = parseInt(localStorage.getItem('lg_conversation_count') || '0');
    this.questionCount = parseInt(localStorage.getItem('lg_question_count') || '0');
  }

  // ============ DETECCIÓN DE INTENCIÓN ============

  detectIntent(message) {
    const normalized = this.normalizeText(message);
    const words = normalized.split(/\s+/);

    let bestMatch = null;
    let bestScore = 0;
    let matchedCategory = null;

    for (const [category, data] of Object.entries(this.kb.categorias)) {
      let score = 0;

      // 1. Coincidencia exacta con keywords
      for (const keyword of data.keywords) {
        const normKeyword = this.normalizeText(keyword);
        if (normalized.includes(normKeyword)) {
          score += normKeyword.split(/\s+/).length * 3; // Peso mayor a frases completas
        }
      }

      // 2. Coincidencia con sinónimos
      if (data.sinonimos) {
        for (const sinonimo of data.sinonimos) {
          const normSin = this.normalizeText(sinonimo);
          if (normalized.includes(normSin)) {
            score += normSin.split(/\s+/).length * 2;
          }
        }
      }

      // 3. Coincidencia por palabras individuales de keywords
      for (const keyword of data.keywords) {
        const kwWords = this.normalizeText(keyword).split(/\s+/);
        for (const kwWord of kwWords) {
          if (kwWord.length > 3 && words.includes(kwWord)) {
            score += 1;
          }
        }
      }

      // 4. Detección de intención de compra/afiliación
      if (this.hasLeadIntent(normalized)) {
        if (['afiliacion', 'como_comenzar', 'como_registrarse', 'quiero_afiliarme', 
             'quiero_comprar', 'donde_registro'].includes(category)) {
          score += 5;
        }
      }

      // 5. Detección de intención de contacto
      if (this.hasContactIntent(normalized)) {
        if (['contacto', 'hablar_persona', 'soporte'].includes(category)) {
          score += 5;
        }
      }

      if (score > bestScore) {
        bestScore = score;
        bestMatch = data;
        matchedCategory = category;
      }
    }

    // Umbral mínimo para considerar una coincidencia válida
    const THRESHOLD = 2;

    if (bestScore >= THRESHOLD) {
      return {
        category: matchedCategory,
        data: bestMatch,
        score: bestScore,
        isUnknown: false
      };
    }

    // Guardar pregunta sin respuesta
    this.saveUnknownQuestion(message);

    return {
      category: null,
      data: null,
      score: 0,
      isUnknown: true
    };
  }

  normalizeText(text) {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u030f]/g, '') // Eliminar tildes
      .replace(/[^a-z0-9\s]/g, ' ')      // Solo letras, números y espacios
      .replace(/\s+/g, ' ')
      .trim();
  }

  hasLeadIntent(text) {
    const leadWords = [
      'quiero', 'interesado', 'me interesa', 'afiliarme', 'registrarme', 
      'entrar', 'comenzar', 'empezar', 'info', 'informacion', 'asesor',
      'contacto', 'contactarme', 'hablar', 'llamada', 'whatsapp'
    ];
    return leadWords.some(w => text.includes(w));
  }

  hasContactIntent(text) {
    const contactWords = [
      'hablar', 'persona', 'asesor', 'llamar', 'whatsapp', 'contacto',
      'humano', 'real', 'telefono', 'escribir'
    ];
    return contactWords.some(w => text.includes(w));
  }

  // ============ RESPUESTA ============

  generateResponse(message) {
    this.questionCount++;
    localStorage.setItem('lg_question_count', this.questionCount.toString());

    const intent = this.detectIntent(message);

    if (intent.isUnknown) {
      this.trackEvent('unknown_question', { question: message });
      return {
        text: CONFIG.mensajes.sinRespuesta,
        action: null,
        relatedQuestions: ['¿Qué es LIVEGOOD?', '¿Cómo funciona?', '¿Cuánto cuesta?'],
        isUnknown: true
      };
    }

    this.trackEvent('answered_question', { 
      category: intent.category, 
      question: message 
    });

    return {
      text: intent.data.respuesta,
      action: intent.data.accion || null,
      relatedQuestions: intent.data.preguntas_relacionadas || [],
      isUnknown: false
    };
  }

  // ============ PREGUNTAS SIN RESPUESTA ============

  saveUnknownQuestion(question) {
    const entry = {
      id: Date.now(),
      question: question,
      date: new Date().toISOString(),
      status: 'PENDIENTE'
    };

    // Evitar duplicados exactos
    const exists = this.unknownQuestions.some(q => 
      this.normalizeText(q.question) === this.normalizeText(question)
    );

    if (!exists) {
      this.unknownQuestions.unshift(entry);
      // Mantener máximo 500
      if (this.unknownQuestions.length > 500) {
        this.unknownQuestions = this.unknownQuestions.slice(0, 500);
      }
      localStorage.setItem('lg_unknown_questions', JSON.stringify(this.unknownQuestions));
    }
  }

  loadUnknownQuestions() {
    try {
      return JSON.parse(localStorage.getItem('lg_unknown_questions') || '[]');
    } catch {
      return [];
    }
  }

  getUnknownQuestions() {
    return this.unknownQuestions;
  }

  markUnknownAsAnswered(id, answerCategory) {
    const q = this.unknownQuestions.find(q => q.id === id);
    if (q) {
      q.status = 'RESPONDIDA';
      q.answerCategory = answerCategory;
      localStorage.setItem('lg_unknown_questions', JSON.stringify(this.unknownQuestions));
    }
  }

  deleteUnknownQuestion(id) {
    this.unknownQuestions = this.unknownQuestions.filter(q => q.id !== id);
    localStorage.setItem('lg_unknown_questions', JSON.stringify(this.unknownQuestions));
  }

  // ============ ANALÍTICA LOCAL ============

  trackEvent(eventName, data = {}) {
    const events = JSON.parse(localStorage.getItem('lg_events') || '[]');
    events.push({
      event: eventName,
      data: data,
      timestamp: new Date().toISOString(),
      session: this.getSessionId()
    });

    if (events.length > 2000) {
      events.splice(0, events.length - 2000);
    }

    localStorage.setItem('lg_events', JSON.stringify(events));

    // Google Analytics (si está configurado)
    if (CONFIG.analytics.enabled && typeof gtag !== 'undefined') {
      gtag('event', eventName, data);
    }
  }

  getSessionId() {
    let sessionId = sessionStorage.getItem('lg_session_id');
    if (!sessionId) {
      sessionId = 'sess_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      sessionStorage.setItem('lg_session_id', sessionId);
    }
    return sessionId;
  }

  startConversation() {
    this.conversationCount++;
    localStorage.setItem('lg_conversation_count', this.conversationCount.toString());
    this.trackEvent('conversation_start');
  }

  getStats() {
    const events = JSON.parse(localStorage.getItem('lg_events') || '[]');

    // Contar preguntas por categoría
    const categoryCounts = {};
    const buttonClicks = {};
    let whatsappClicks = 0;
    let affiliateClicks = 0;
    let productClicks = 0;
    let formsSubmitted = 0;

    for (const evt of events) {
      if (evt.event === 'answered_question' && evt.data.category) {
        categoryCounts[evt.data.category] = (categoryCounts[evt.data.category] || 0) + 1;
      }
      if (evt.event === 'button_click') {
        buttonClicks[evt.data.button] = (buttonClicks[evt.data.button] || 0) + 1;
      }
      if (evt.event === 'whatsapp_click') whatsappClicks++;
      if (evt.event === 'affiliate_click') affiliateClicks++;
      if (evt.event === 'product_click') productClicks++;
      if (evt.event === 'lead_form_submit') formsSubmitted++;
    }

    // Preguntas más frecuentes
    const topQuestions = Object.entries(categoryCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);

    // Botones más usados
    const topButtons = Object.entries(buttonClicks)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);

    return {
      totalConversations: this.conversationCount,
      totalQuestions: this.questionCount,
      totalEvents: events.length,
      unknownQuestions: this.unknownQuestions.length,
      topQuestions: topQuestions,
      topButtons: topButtons,
      whatsappClicks,
      affiliateClicks,
      productClicks,
      formsSubmitted,
      leads: JSON.parse(localStorage.getItem('lg_leads') || '[]').length
    };
  }
}

// Exportar
window.ChatEngine = ChatEngine;
