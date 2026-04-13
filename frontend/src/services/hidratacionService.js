import api from './api.js';

const hidratacionService = {
  // ==========================================
  // REGISTROS (RF-09)
  // ==========================================
  
  async registrarConsumo(datos) {
    const response = await api.post('/hidratacion/registros', datos);
    return response.data;
  },

  async registroRapido(cantidad_ml = 250) {
    const response = await api.post('/hidratacion/registros/rapido', {
      cantidad_ml,
    });
    return response.data;
  },

  async obtenerProgresoDia(fecha) {
    const response = await api.get('/hidratacion/progreso', {
      params: { fecha },
    });
    return response.data;
  },

  async actualizarRegistro(registroId, datos) {
    const response = await api.put(`/hidratacion/registros/${registroId}`, datos);
    return response.data;
  },

  async eliminarRegistro(registroId) {
    const response = await api.delete(`/hidratacion/registros/${registroId}`);
    return response.data;
  },

  // ==========================================
  // OBJETIVO (RF-09)
  // ==========================================
  
  async calcularObjetivo() {
    const response = await api.post('/hidratacion/objetivo/calcular');
    return response.data;
  },

  async obtenerObjetivo() {
    const response = await api.get('/hidratacion/objetivo');
    return response.data;
  },

  async actualizarObjetivo(objetivo_ml) {
    const response = await api.put('/hidratacion/objetivo', { objetivo_ml });
    return response.data;
  },

  // ==========================================
  // HISTORIAL Y ESTADÍSTICAS
  // ==========================================
  
  async obtenerHistorialSemanal(fechaInicio) {
    const response = await api.get('/hidratacion/historial/semanal', {
      params: { fecha_inicio: fechaInicio },
    });
    return response.data;
  },

  async obtenerEstadisticas(dias = 30) {
    const response = await api.get('/hidratacion/estadisticas', {
      params: { dias },
    });
    return response.data;
  },

  // ==========================================
  // RECORDATORIOS (RF-10)
  // ==========================================
  
  async obtenerConfigRecordatorios() {
    const response = await api.get('/hidratacion/recordatorios/config');
    return response.data;
  },

  async configurarRecordatorios(config) {
    const response = await api.put('/hidratacion/recordatorios/config', config);
    return response.data;
  },

  // ==========================================
  // RECOMENDACIONES
  // ==========================================
  
  async obtenerRecomendaciones() {
    const response = await api.get('/hidratacion/recomendaciones');
    return response.data;
  },
};

export default hidratacionService;