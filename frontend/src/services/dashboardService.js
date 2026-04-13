import api from './api.js';

const dashboardService = {
    // ==========================================
    // RESUMEN (RF-12)
    // ==========================================

    async obtenerResumen(fecha) {
        const response = await api.get('/dashboard/resumen', {
            params: { fecha },
        });
        return response.data;
    },

    async obtenerResumenRapido() {
        const response = await api.get('/dashboard/rapido');
        return response.data;
    },

    // ==========================================
    // ESTADÍSTICAS
    // ==========================================

    async obtenerEstadisticas(dias = 30) {
        const response = await api.get('/dashboard/estadisticas', {
            params: { dias },
        });
        return response.data;
    },

    async obtenerTendencias(dias = 30) {
        const response = await api.get('/dashboard/tendencias', {
            params: { dias },
        });
        return response.data;
    },

    // ==========================================
    // LOGROS
    // ==========================================

    async obtenerLogros(limite = 10) {
        const response = await api.get('/dashboard/logros', {
            params: { limite },
        });
        return response.data;
    },
};

export default dashboardService;