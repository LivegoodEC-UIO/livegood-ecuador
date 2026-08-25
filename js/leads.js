// ============================================
// GESTIÓN DE LEADS / PROSPECTOS
// ============================================

class LeadsManager {
  constructor() {
    this.leads = this.loadLeads();
  }

  loadLeads() {
    try {
      return JSON.parse(localStorage.getItem('lg_leads') || '[]');
    } catch {
      return [];
    }
  }

  saveLeads() {
    localStorage.setItem('lg_leads', JSON.stringify(this.leads));
  }

  addLead(data) {
    const lead = {
      id: Date.now(),
      nombre: data.nombre || '',
      whatsapp: data.whatsapp || '',
      ciudad: data.ciudad || '',
      email: data.email || '',
      interes: data.interes || '',
      pregunta: data.pregunta || '',
      fuente: data.fuente || 'Chat',
      fecha: new Date().toISOString(),
      estado: 'NUEVO'
    };

    this.leads.unshift(lead);
    this.saveLeads();

    // Trackear
    if (window.chatEngine) {
      window.chatEngine.trackEvent('lead_form_submit', { 
        interes: lead.interes,
        fuente: lead.fuente 
      });
    }

    return lead;
  }

  updateStatus(id, newStatus) {
    const lead = this.leads.find(l => l.id === id);
    if (lead) {
      lead.estado = newStatus;
      lead.fechaActualizacion = new Date().toISOString();
      this.saveLeads();
    }
  }

  deleteLead(id) {
    this.leads = this.leads.filter(l => l.id !== id);
    this.saveLeads();
  }

  getLeads() {
    return this.leads;
  }

  getLeadsByStatus(status) {
    return this.leads.filter(l => l.estado === status);
  }

  exportToCSV() {
    if (this.leads.length === 0) return '';

    const headers = ['ID', 'Fecha', 'Nombre', 'WhatsApp', 'Ciudad', 'Email', 'Interes', 'Pregunta', 'Fuente', 'Estado'];
    const rows = this.leads.map(l => [
      l.id,
      l.fecha,
      l.nombre,
      l.whatsapp,
      l.ciudad,
      l.email,
      l.interes,
      l.pregunta,
      l.fuente,
      l.estado
    ]);

    return [headers, ...rows].map(r => r.map(field => `"${String(field).replace(/"/g, '\"')}"`).join(',')).join('\n');
  }
}

window.LeadsManager = LeadsManager;
