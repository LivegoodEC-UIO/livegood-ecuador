// ============================================
// PANEL DE ADMINISTRACIÓN - LIVEGOOD DESDE ECUADOR
// ============================================

class AdminPanel {
  constructor() {
    this.leadsManager = new LeadsManager();
    this.chatEngine = new ChatEngine({ categorias: {} });
    this.currentTab = 'leads';
  }

  init() {
    this.render();
    this.bindEvents();
    this.loadData();
  }

  render() {
    const app = document.getElementById('admin-app');
    if (!app) return;

    app.innerHTML = `
      <div class="admin-container">
        <header class="admin-header">
          <h1>Panel de Administración</h1>
          <p>${CONFIG.nombre}</p>
        </header>

        <nav class="admin-nav">
          <button class="nav-btn active" data-tab="leads">Leads (${this.leadsManager.getLeads().length})</button>
          <button class="nav-btn" data-tab="questions">Preguntas Frecuentes</button>
          <button class="nav-btn" data-tab="unknown">Sin Respuesta (${this.chatEngine.getUnknownQuestions().length})</button>
          <button class="nav-btn" data-tab="stats">Estadísticas</button>
          <button class="nav-btn" data-tab="export">Exportar</button>
        </nav>

        <main class="admin-content">
          <!-- Leads Tab -->
          <div id="tab-leads" class="tab-content active">
            <div class="tab-header">
              <h2>Prospectos Registrados</h2>
              <div class="filters">
                <select id="lead-filter">
                  <option value="">Todos los estados</option>
                  <option value="NUEVO">NUEVO</option>
                  <option value="CONTACTADO">CONTACTADO</option>
                  <option value="INTERESADO">INTERESADO</option>
                  <option value="AFILIADO">AFILIADO</option>
                  <option value="NO INTERESADO">NO INTERESADO</option>
                </select>
              </div>
            </div>
            <div id="leads-table" class="data-table"></div>
          </div>

          <!-- Questions Tab -->
          <div id="tab-questions" class="tab-content">
            <h2>Preguntas Más Frecuentes</h2>
            <div id="questions-list" class="data-list"></div>
          </div>

          <!-- Unknown Tab -->
          <div id="tab-unknown" class="tab-content">
            <div class="tab-header">
              <h2>Preguntas Sin Respuesta</h2>
              <button id="btn-clear-unknown" class="btn-danger">Limpiar todas</button>
            </div>
            <div id="unknown-list" class="data-list"></div>
          </div>

          <!-- Stats Tab -->
          <div id="tab-stats" class="tab-content">
            <h2>Estadísticas</h2>
            <div id="stats-grid" class="stats-grid"></div>
            <div id="stats-charts" class="stats-charts"></div>
          </div>

          <!-- Export Tab -->
          <div id="tab-export" class="tab-content">
            <h2>Exportar Datos</h2>
            <div class="export-options">
              <button id="export-leads" class="btn-primary">Exportar Leads (CSV)</button>
              <button id="export-unknown" class="btn-primary">Exportar Preguntas Sin Respuesta (CSV)</button>
              <button id="export-events" class="btn-primary">Exportar Eventos (JSON)</button>
            </div>
          </div>
        </main>

        <footer class="admin-footer">
          <a href="index.html">← Volver al Chat</a>
        </footer>
      </div>
    `;
  }

  bindEvents() {
    // Tabs
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        this.switchTab(tab);
      });
    });

    // Lead filter
    document.getElementById('lead-filter')?.addEventListener('change', () => {
      this.renderLeads();
    });

    // Clear unknown
    document.getElementById('btn-clear-unknown')?.addEventListener('click', () => {
      if (confirm('¿Eliminar todas las preguntas sin respuesta?')) {
        localStorage.setItem('lg_unknown_questions', '[]');
        this.chatEngine.unknownQuestions = [];
        this.renderUnknown();
        this.updateNavCounts();
      }
    });

    // Export
    document.getElementById('export-leads')?.addEventListener('click', () => this.exportLeads());
    document.getElementById('export-unknown')?.addEventListener('click', () => this.exportUnknown());
    document.getElementById('export-events')?.addEventListener('click', () => this.exportEvents());
  }

  switchTab(tab) {
    this.currentTab = tab;

    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelector(`.nav-btn[data-tab="${tab}"]`)?.classList.add('active');

    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    document.getElementById(`tab-${tab}`)?.classList.add('active');

    if (tab === 'leads') this.renderLeads();
    if (tab === 'questions') this.renderQuestions();
    if (tab === 'unknown') this.renderUnknown();
    if (tab === 'stats') this.renderStats();
  }

  loadData() {
    this.renderLeads();
  }

  renderLeads() {
    const filter = document.getElementById('lead-filter')?.value || '';
    let leads = this.leadsManager.getLeads();

    if (filter) {
      leads = leads.filter(l => l.estado === filter);
    }

    const container = document.getElementById('leads-table');
    if (!container) return;

    if (leads.length === 0) {
      container.innerHTML = '<p class="empty-state">No hay prospectos registrados.</p>';
      return;
    }

    container.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Nombre</th>
            <th>WhatsApp</th>
            <th>Ciudad</th>
            <th>Interés</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          ${leads.map(lead => `
            <tr>
              <td>${new Date(lead.fecha).toLocaleDateString('es-EC')}</td>
              <td><strong>${this.escapeHtml(lead.nombre)}</strong></td>
              <td><a href="https://wa.me/${lead.whatsapp}" target="_blank">${lead.whatsapp}</a></td>
              <td>${this.escapeHtml(lead.ciudad || '-')}</td>
              <td>${this.escapeHtml(lead.interes || '-')}</td>
              <td>
                <select class="status-select" data-id="${lead.id}">
                  <option value="NUEVO" ${lead.estado === 'NUEVO' ? 'selected' : ''}>NUEVO</option>
                  <option value="CONTACTADO" ${lead.estado === 'CONTACTADO' ? 'selected' : ''}>CONTACTADO</option>
                  <option value="INTERESADO" ${lead.estado === 'INTERESADO' ? 'selected' : ''}>INTERESADO</option>
                  <option value="AFILIADO" ${lead.estado === 'AFILIADO' ? 'selected' : ''}>AFILIADO</option>
                  <option value="NO INTERESADO" ${lead.estado === 'NO INTERESADO' ? 'selected' : ''}>NO INTERESADO</option>
                </select>
              </td>
              <td>
                <button class="btn-small btn-danger delete-lead" data-id="${lead.id}">Eliminar</button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;

    // Bind status changes
    container.querySelectorAll('.status-select').forEach(sel => {
      sel.addEventListener('change', (e) => {
        this.leadsManager.updateStatus(parseInt(e.target.dataset.id), e.target.value);
      });
    });

    // Bind delete
    container.querySelectorAll('.delete-lead').forEach(btn => {
      btn.addEventListener('click', (e) => {
        if (confirm('¿Eliminar este prospecto?')) {
          this.leadsManager.deleteLead(parseInt(e.target.dataset.id));
          this.renderLeads();
          this.updateNavCounts();
        }
      });
    });
  }

  renderQuestions() {
    const stats = this.chatEngine.getStats();
    const container = document.getElementById('questions-list');
    if (!container) return;

    if (stats.topQuestions.length === 0) {
      container.innerHTML = '<p class="empty-state">Aún no hay datos suficientes.</p>';
      return;
    }

    container.innerHTML = `
      <div class="stats-list">
        ${stats.topQuestions.map(([cat, count], i) => `
          <div class="stat-item">
            <span class="stat-rank">${i + 1}</span>
            <span class="stat-name">${cat}</span>
            <span class="stat-bar"><span style="width:${Math.min(count * 5, 100)}%"></span></span>
            <span class="stat-count">${count}</span>
          </div>
        `).join('')}
      </div>
    `;
  }

  renderUnknown() {
    const questions = this.chatEngine.getUnknownQuestions();
    const container = document.getElementById('unknown-list');
    if (!container) return;

    if (questions.length === 0) {
      container.innerHTML = '<p class="empty-state">No hay preguntas pendientes. ¡Excelente!</p>';
      return;
    }

    container.innerHTML = `
      <div class="unknown-list">
        ${questions.map(q => `
          <div class="unknown-item">
            <div class="unknown-text">
              <p><strong>${this.escapeHtml(q.question)}</strong></p>
              <span class="unknown-date">${new Date(q.date).toLocaleString('es-EC')}</span>
            </div>
            <div class="unknown-actions">
              <button class="btn-small delete-unknown" data-id="${q.id}">Eliminar</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;

    container.querySelectorAll('.delete-unknown').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.chatEngine.deleteUnknownQuestion(parseInt(e.target.dataset.id));
        this.renderUnknown();
        this.updateNavCounts();
      });
    });
  }

  renderStats() {
    const stats = this.chatEngine.getStats();
    const container = document.getElementById('stats-grid');
    if (!container) return;

    container.innerHTML = `
      <div class="stat-card">
        <div class="stat-number">${stats.totalConversations}</div>
        <div class="stat-label">Conversaciones</div>
      </div>
      <div class="stat-card">
        <div class="stat-number">${stats.totalQuestions}</div>
        <div class="stat-label">Preguntas</div>
      </div>
      <div class="stat-card">
        <div class="stat-number">${stats.leads}</div>
        <div class="stat-label">Leads</div>
      </div>
      <div class="stat-card">
        <div class="stat-number">${stats.whatsappClicks}</div>
        <div class="stat-label">Clics WhatsApp</div>
      </div>
      <div class="stat-card">
        <div class="stat-number">${stats.affiliateClicks}</div>
        <div class="stat-label">Clics Afiliación</div>
      </div>
      <div class="stat-card">
        <div class="stat-number">${stats.productClicks}</div>
        <div class="stat-label">Clics Productos</div>
      </div>
      <div class="stat-card">
        <div class="stat-number">${stats.formsSubmitted}</div>
        <div class="stat-label">Formularios</div>
      </div>
      <div class="stat-card">
        <div class="stat-number">${stats.unknownQuestions}</div>
        <div class="stat-label">Sin Respuesta</div>
      </div>
    `;

    // Top buttons
    const charts = document.getElementById('stats-charts');
    if (charts && stats.topButtons.length > 0) {
      charts.innerHTML = `
        <h3>Botones más utilizados</h3>
        <div class="stats-list">
          ${stats.topButtons.map(([btn, count], i) => `
            <div class="stat-item">
              <span class="stat-rank">${i + 1}</span>
              <span class="stat-name">${btn}</span>
              <span class="stat-bar"><span style="width:${Math.min(count * 10, 100)}%"></span></span>
              <span class="stat-count">${count}</span>
            </div>
          `).join('')}
        </div>
      `;
    }
  }

  updateNavCounts() {
    const leadsCount = this.leadsManager.getLeads().length;
    const unknownCount = this.chatEngine.getUnknownQuestions().length;

    document.querySelector('.nav-btn[data-tab="leads"]').textContent = `Leads (${leadsCount})`;
    document.querySelector('.nav-btn[data-tab="unknown"]').textContent = `Sin Respuesta (${unknownCount})`;
  }

  exportLeads() {
    const csv = this.leadsManager.exportToCSV();
    this.downloadFile(csv, 'leads_livegood.csv', 'text/csv');
  }

  exportUnknown() {
    const questions = this.chatEngine.getUnknownQuestions();
    if (questions.length === 0) {
      alert('No hay preguntas sin respuesta para exportar');
      return;
    }
    const headers = ['ID', 'Fecha', 'Pregunta', 'Estado'];
    const rows = questions.map(q => [q.id, q.date, q.question, q.status]);
    const csv = [headers, ...rows].map(r => r.map(f => `"${String(f).replace(/"/g, '\"')}"`).join(',')).join('\n');
    this.downloadFile(csv, 'preguntas_pendientes.csv', 'text/csv');
  }

  exportEvents() {
    const events = JSON.parse(localStorage.getItem('lg_events') || '[]');
    const json = JSON.stringify(events, null, 2);
    this.downloadFile(json, 'eventos.json', 'application/json');
  }

  downloadFile(content, filename, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

let adminApp;
document.addEventListener('DOMContentLoaded', () => {
  adminApp = new AdminPanel();
  adminApp.init();
});
