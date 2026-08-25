// ============================================
// APP PRINCIPAL - LIVEGOOD DESDE ECUADOR
// ============================================

class LiveGoodApp {
  constructor() {
    this.kb = new KnowledgeBase();
    this.chatEngine = null;
    this.leadsManager = new LeadsManager();
    this.analytics = new Analytics();
    this.pwa = new PWA();
    this.conversation = this.loadConversation();
    this.isTyping = false;
    this.currentLeadContext = null;
  }

  async init() {
    // Cargar base de conocimiento
    await this.kb.load();
    this.chatEngine = new ChatEngine(this.kb.data);

    // Inicializar componentes
    this.analytics.init();
    this.pwa.init();
    this.chatEngine.startConversation();

    // Renderizar UI
    this.render();
    this.bindEvents();
    this.loadTheme();

    // Mensaje de bienvenida
    if (this.conversation.length === 0) {
      setTimeout(() => {
        this.addBotMessage(CONFIG.mensajes.bienvenida);
      }, 500);
    } else {
      this.renderConversation();
    }
  }

  render() {
    const app = document.getElementById('app');
    if (!app) return;

    app.innerHTML = `
      <div class="chat-container">
        <!-- Header -->
        <header class="chat-header">
          <div class="header-brand">
            <div class="logo">LG</div>
            <div class="header-text">
              <h1>${CONFIG.nombre}</h1>
              <p>${CONFIG.subtitulo}</p>
            </div>
          </div>
          <div class="header-actions">
            <button id="btn-new-chat" class="icon-btn" title="Nueva conversación">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>
            </button>
            <button id="btn-share" class="icon-btn" title="Compartir">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
            </button>
            <button id="btn-qr" class="icon-btn" title="Código QR">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
            </button>
            <button id="btn-clear" class="icon-btn" title="Borrar conversación">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        </header>

        <!-- Chat Area -->
        <div id="chat-messages" class="chat-messages"></div>

        <!-- Typing Indicator -->
        <div id="typing-indicator" class="typing-indicator hidden">
          <div class="typing-dots">
            <span></span><span></span><span></span>
          </div>
          <span class="typing-text">Escribiendo...</span>
        </div>

        <!-- Quick Buttons -->
        <div class="quick-buttons-container">
          <div class="quick-buttons" id="quick-buttons">
            <button class="quick-btn" data-msg="¿Qué es LIVEGOOD?">¿Qué es LIVEGOOD?</button>
            <button class="quick-btn" data-msg="¿Cómo funciona?">¿Cómo funciona?</button>
            <button class="quick-btn" data-msg="¿Cuánto cuesta?">¿Cuánto cuesta?</button>
            <button class="quick-btn" data-msg="Membresía">Membresía</button>
            <button class="quick-btn" data-msg="Productos">Productos</button>
            <button class="quick-btn" data-msg="¿Cómo puedo ganar dinero?">¿Cómo gano dinero?</button>
            <button class="quick-btn" data-msg="Plan de compensación">Plan de compensación</button>
            <button class="quick-btn" data-msg="¿LIVEGOOD es pirámide?">¿Es pirámide?</button>
            <button class="quick-btn" data-msg="¿Tengo que comprar productos?">¿Compra obligatoria?</button>
            <button class="quick-btn" data-msg="Quiero afiliarme">Quiero afiliarme</button>
            <button class="quick-btn" data-msg="Quiero comprar productos">Quiero comprar</button>
            <button class="quick-btn" data-msg="Quiero hablar con una persona">Hablar con persona</button>
          </div>
        </div>

        <!-- Input Area -->
        <div class="input-area">
          <div class="input-wrapper">
            <textarea 
              id="chat-input" 
              placeholder="Escribe tu pregunta sobre LIVEGOOD..." 
              rows="1"
              maxlength="500"
            ></textarea>
            <button id="btn-send" class="send-btn" title="Enviar">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
            </button>
          </div>
          <div class="input-actions">
            <button id="btn-whatsapp" class="action-btn whatsapp-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.008-.57-.008-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              WhatsApp
            </button>
            <button id="btn-affiliate" class="action-btn affiliate-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
              Afiliarme
            </button>
            <button id="btn-products" class="action-btn products-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
              Productos
            </button>
          </div>
        </div>

        <!-- Footer -->
        <footer class="chat-footer">
          <p>${CONFIG.copyright}</p>
          <a href="admin.html" class="admin-link" target="_blank">Panel Admin</a>
        </footer>
      </div>

      <!-- Lead Modal -->
      <div id="lead-modal" class="modal hidden">
        <div class="modal-content">
          <div class="modal-header">
            <h3>${CONFIG.mensajes.leadPrompt}</h3>
            <button class="modal-close">&times;</button>
          </div>
          <form id="lead-form">
            <div class="form-group">
              <label for="lead-nombre">Nombre *</label>
              <input type="text" id="lead-nombre" required placeholder="Tu nombre completo">
            </div>
            <div class="form-group">
              <label for="lead-whatsapp">WhatsApp *</label>
              <input type="tel" id="lead-whatsapp" required placeholder="Ej: 593991234567">
            </div>
            <div class="form-group">
              <label for="lead-ciudad">Ciudad</label>
              <input type="text" id="lead-ciudad" placeholder="Ej: Quito">
            </div>
            <div class="form-group">
              <label for="lead-email">Correo</label>
              <input type="email" id="lead-email" placeholder="tu@email.com">
            </div>
            <div class="form-group">
              <label for="lead-interes">¿Qué te interesa?</label>
              <select id="lead-interes">
                <option value="">Selecciona...</option>
                <option value="Afiliarme">Afiliarme</option>
                <option value="Comprar productos">Comprar productos</option>
                <option value="Más información">Más información</option>
                <option value="Hablar con asesor">Hablar con asesor</option>
              </select>
            </div>
            <div class="form-group privacy-check">
              <input type="checkbox" id="lead-privacy" required>
              <label for="lead-privacy">Acepto que mis datos sean utilizados para contactarme sobre LIVEGOOD.</label>
            </div>
            <button type="submit" class="btn-submit">Enviar datos</button>
          </form>
        </div>
      </div>

      <!-- QR Modal -->
      <div id="qr-modal" class="modal hidden">
        <div class="modal-content">
          <div class="modal-header">
            <h3>Compartir ${CONFIG.nombre}</h3>
            <button class="modal-close">&times;</button>
          </div>
          <div class="qr-container">
            <div id="qr-code"></div>
            <p>Escanea para visitar esta página</p>
            <p class="qr-url">${window.location.href}</p>
          </div>
        </div>
      </div>

      <!-- Toast -->
      <div id="toast" class="toast hidden"></div>

      <!-- Install PWA Button -->
      <button id="install-pwa-btn" class="install-pwa-btn hidden">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        Instalar app
      </button>
    `;
  }

  bindEvents() {
    // Input
    const input = document.getElementById('chat-input');
    const sendBtn = document.getElementById('btn-send');

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.sendMessage();
      }
    });

    input.addEventListener('input', () => {
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, 120) + 'px';
    });

    sendBtn.addEventListener('click', () => this.sendMessage());

    // Quick buttons
    document.querySelectorAll('.quick-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const msg = btn.dataset.msg;
        this.analytics.trackButtonClick('quick_' + msg);
        this.sendMessage(msg);
      });
    });

    // Header buttons
    document.getElementById('btn-new-chat')?.addEventListener('click', () => this.newConversation());
    document.getElementById('btn-share')?.addEventListener('click', () => this.share());
    document.getElementById('btn-qr')?.addEventListener('click', () => this.showQR());
    document.getElementById('btn-clear')?.addEventListener('click', () => this.clearConversation());

    // Action buttons
    document.getElementById('btn-whatsapp')?.addEventListener('click', () => this.openWhatsApp());
    document.getElementById('btn-affiliate')?.addEventListener('click', () => this.openAffiliate());
    document.getElementById('btn-products')?.addEventListener('click', () => this.openProducts());

    // Modal close
    document.querySelectorAll('.modal-close').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.target.closest('.modal').classList.add('hidden');
      });
    });

    // Lead form
    document.getElementById('lead-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.submitLead();
    });

    // PWA install
    document.getElementById('install-pwa-btn')?.addEventListener('click', () => {
      this.pwa.install();
    });

    // Close modal on outside click
    document.querySelectorAll('.modal').forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.add('hidden');
      });
    });
  }

  // ============ MENSAJES ============

  sendMessage(text = null) {
    const input = document.getElementById('chat-input');
    const message = text || input.value.trim();

    if (!message) return;

    if (!text) {
      input.value = '';
      input.style.height = 'auto';
    }

    // Agregar mensaje del usuario
    this.addUserMessage(message);
    this.saveConversation();

    // Mostrar typing
    this.showTyping();

    // Generar respuesta con delay natural
    setTimeout(() => {
      this.hideTyping();
      const response = this.chatEngine.generateResponse(message);
      this.addBotMessage(response.text, response);
      this.saveConversation();

      // Acción post-respuesta
      if (response.action === 'lead') {
        this.currentLeadContext = message;
        setTimeout(() => this.showLeadModal(), 1500);
      } else if (response.action === 'whatsapp') {
        setTimeout(() => this.showWhatsAppPrompt(), 1500);
      }
    }, 800 + Math.random() * 600);
  }

  addUserMessage(text) {
    const container = document.getElementById('chat-messages');
    const div = document.createElement('div');
    div.className = 'message message-user';
    div.innerHTML = `
      <div class="message-content">
        <p>${this.escapeHtml(text)}</p>
        <span class="message-time">${this.getTime()}</span>
      </div>
    `;
    container.appendChild(div);
    this.scrollToBottom();
  }

  addBotMessage(text, responseData = null) {
    const container = document.getElementById('chat-messages');
    const div = document.createElement('div');
    div.className = 'message message-bot';

    let relatedHtml = '';
    if (responseData?.relatedQuestions?.length > 0) {
      relatedHtml = `
        <div class="related-questions">
          <p class="related-label">También puedes preguntar:</p>
          <div class="related-buttons">
            ${responseData.relatedQuestions.map(q => `<button class="related-btn" data-msg="${this.escapeHtml(q)}">${this.escapeHtml(q)}</button>`).join('')}
          </div>
        </div>
      `;
    }

    let actionsHtml = '';
    if (responseData?.action === 'lead' || responseData?.action === 'whatsapp') {
      actionsHtml = `
        <div class="message-actions">
          <button class="msg-action-btn action-whatsapp" onclick="app.openWhatsApp()">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.008-.57-.008-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            WhatsApp
          </button>
          <button class="msg-action-btn action-lead" onclick="app.showLeadModal()">
            Quiero que me contacten
          </button>
        </div>
      `;
    }

    div.innerHTML = `
      <div class="message-avatar">LG</div>
      <div class="message-content">
        <div class="message-text">${this.formatText(text)}</div>
        ${actionsHtml}
        ${relatedHtml}
        <div class="message-meta">
          <span class="message-time">${this.getTime()}</span>
          <button class="copy-btn" title="Copiar respuesta">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
          </button>
        </div>
      </div>
    `;

    // Bind copy button
    const copyBtn = div.querySelector('.copy-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(text.replace(/<[^>]*>/g, ''));
        this.showToast('Respuesta copiada');
      });
    }

    // Bind related buttons
    div.querySelectorAll('.related-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.sendMessage(btn.dataset.msg);
      });
    });

    container.appendChild(div);
    this.scrollToBottom();
  }

  showTyping() {
    document.getElementById('typing-indicator')?.classList.remove('hidden');
    this.scrollToBottom();
  }

  hideTyping() {
    document.getElementById('typing-indicator')?.classList.add('hidden');
  }

  // ============ ACCIONES ============

  openWhatsApp() {
    this.analytics.trackWhatsAppClick();
    const { numero, mensaje } = CONFIG.whatsapp;
    const url = `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
    window.open(url, '_blank');
  }

  openAffiliate() {
    this.analytics.trackAffiliateClick();
    window.open(CONFIG.links.afiliacion, '_blank');
  }

  openProducts() {
    this.analytics.trackProductClick();
    window.open(CONFIG.links.productos, '_blank');
  }

  showLeadModal() {
    document.getElementById('lead-modal')?.classList.remove('hidden');
  }

  hideLeadModal() {
    document.getElementById('lead-modal')?.classList.add('hidden');
  }

  submitLead() {
    const nombre = document.getElementById('lead-nombre').value.trim();
    const whatsapp = document.getElementById('lead-whatsapp').value.trim();
    const ciudad = document.getElementById('lead-ciudad').value.trim();
    const email = document.getElementById('lead-email').value.trim();
    const interes = document.getElementById('lead-interes').value;

    if (!nombre || !whatsapp) {
      this.showToast('Nombre y WhatsApp son obligatorios');
      return;
    }

    const lead = this.leadsManager.addLead({
      nombre,
      whatsapp,
      ciudad,
      email,
      interes,
      pregunta: this.currentLeadContext || ''
    });

    this.hideLeadModal();
    document.getElementById('lead-form').reset();

    // Mensaje de confirmación
    this.addBotMessage(CONFIG.mensajes.leadExito);
    this.saveConversation();

    this.showToast('Datos enviados correctamente');
    this.currentLeadContext = null;
  }

  showWhatsAppPrompt() {
    this.addBotMessage('¿Prefieres hablar directamente por WhatsApp? Puedes escribirnos ahora mismo.');
    this.saveConversation();
  }

  showQR() {
    document.getElementById('qr-modal')?.classList.remove('hidden');
    this.generateQR();
  }

  generateQR() {
    const container = document.getElementById('qr-code');
    if (!container || typeof QRCode === 'undefined') {
      container.innerHTML = '<p style="padding:20px;">QR no disponible offline</p>';
      return;
    }
    container.innerHTML = '';
    new QRCode(container, {
      text: window.location.href,
      width: 200,
      height: 200,
      colorDark: CONFIG.colores.primario,
      colorLight: '#ffffff'
    });
  }

  async share() {
    const shareData = {
      title: CONFIG.nombre,
      text: CONFIG.subtitulo,
      url: window.location.href
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {}
    } else {
      navigator.clipboard.writeText(`${shareData.title} - ${shareData.url}`);
      this.showToast('Enlace copiado al portapapeles');
    }
  }

  newConversation() {
    if (confirm('¿Iniciar una nueva conversación? Se guardará el historial actual.')) {
      this.conversation = [];
      localStorage.setItem('lg_conversation', '[]');
      document.getElementById('chat-messages').innerHTML = '';
      this.chatEngine.startConversation();
      setTimeout(() => {
        this.addBotMessage(CONFIG.mensajes.bienvenida);
      }, 300);
    }
  }

  clearConversation() {
    if (confirm('¿Borrar toda la conversación actual?')) {
      this.conversation = [];
      localStorage.setItem('lg_conversation', '[]');
      document.getElementById('chat-messages').innerHTML = '';
    }
  }

  // ============ UTILIDADES ============

  loadConversation() {
    try {
      return JSON.parse(localStorage.getItem('lg_conversation') || '[]');
    } catch {
      return [];
    }
  }

  saveConversation() {
    const messages = [];
    document.querySelectorAll('.message').forEach(el => {
      const isUser = el.classList.contains('message-user');
      const text = el.querySelector('.message-text, .message-content p')?.innerHTML || '';
      messages.push({
        user: isUser,
        text: text,
        time: el.querySelector('.message-time')?.textContent || ''
      });
    });
    localStorage.setItem('lg_conversation', JSON.stringify(messages));
  }

  renderConversation() {
    const container = document.getElementById('chat-messages');
    container.innerHTML = '';
    this.conversation.forEach(msg => {
      if (msg.user) {
        this.addUserMessage(msg.text.replace(/<[^>]*>/g, ''));
      } else {
        const div = document.createElement('div');
        div.className = 'message message-bot';
        div.innerHTML = `
          <div class="message-avatar">LG</div>
          <div class="message-content">
            <div class="message-text">${msg.text}</div>
            <span class="message-time">${msg.time}</span>
          </div>
        `;
        container.appendChild(div);
      }
    });
    this.scrollToBottom();
  }

  scrollToBottom() {
    const container = document.getElementById('chat-messages');
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }

  getTime() {
    return new Date().toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' });
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  formatText(text) {
    // Convertir saltos de línea a <br>
    let formatted = this.escapeHtml(text).replace(/\n/g, '<br>');
    // Negrita con **texto**
    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    return formatted;
  }

  showToast(message) {
    const toast = document.getElementById('toast');
    if (toast) {
      toast.textContent = message;
      toast.classList.remove('hidden');
      setTimeout(() => toast.classList.add('hidden'), 3000);
    }
  }

  loadTheme() {
    const root = document.documentElement;
    root.style.setProperty('--color-primary', CONFIG.colores.primario);
    root.style.setProperty('--color-secondary', CONFIG.colores.secundario);
    root.style.setProperty('--color-accent', CONFIG.colores.acento);
    root.style.setProperty('--color-fondo', CONFIG.colores.fondo);
    root.style.setProperty('--color-texto', CONFIG.colores.texto);
    root.style.setProperty('--color-texto-claro', CONFIG.colores.textoClaro);
  }
}

// Inicializar
let app;
document.addEventListener('DOMContentLoaded', () => {
  app = new LiveGoodApp();
  app.init();
  window.app = app;
});
