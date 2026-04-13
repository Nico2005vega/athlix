import api from './api.js';

const nutricionService = {
    // ==========================================
    // REGISTROS (RF-07)
    // ==========================================

    async registrarAlimento(datos) {
        const response = await api.post('/nutricion/registros', datos);
        return response.data;
    },

    async obtenerRegistrosDia(fecha) {
        const response = await api.get('/nutricion/registros', {
            params: { fecha },
        });
        return response.data;
    },

    async actualizarRegistro(registroId, datos) {
        const response = await api.put(`/nutricion/registros/${registroId}`, datos);
        return response.data;
    },

    async eliminarRegistro(registroId) {
        const response = await api.delete(`/nutricion/registros/${registroId}`);
        return response.data;
    },

    // ==========================================
    // BÚSQUEDA DE ALIMENTOS
    // ==========================================

    async buscarAlimentos(query, cantidad = 10) {
        const response = await api.get('/nutricion/alimentos/buscar', {
            params: { q: query, cantidad },
        });
        return response.data;
    },

    // ==========================================
    // MACROS (RF-08)
    // ==========================================

    async calcularMacros(objetivo) {
        const response = await api.post('/nutricion/macros/calcular', { objetivo });
        return response.data;
    },

    async obtenerObjetivos() {
        const response = await api.get('/nutricion/macros/objetivos');
        return response.data;
    },

    // ==========================================
    // RESÚMENES
    // ==========================================

    async obtenerResumenSemanal(fechaInicio) {
        const response = await api.get('/nutricion/resumen/semanal', {
            params: { fecha_inicio: fechaInicio },
        });
        return response.data;
    },

    async obtenerSugerencias(tipoComida) {
        const response = await api.get('/nutricion/sugerencias', {
            params: { tipo_comida: tipoComida },
        });
        return response.data;
    },

    // ==========================================
    // FAVORITOS
    // ==========================================

    async obtenerFavoritos() {
        const response = await api.get('/nutricion/favoritos');
        return response.data;
    },

    async agregarFavorito(datos) {
        const response = await api.post('/nutricion/favoritos', datos);
        return response.data;
    },

    async eliminarFavorito(favoritoId) {
        const response = await api.delete(`/nutricion/favoritos/${favoritoId}`);
        return response.data;
    },

    // ==========================================
    // ESTADÍSTICAS (RF-12)
    // ==========================================

    async obtenerEstadisticas(dias = 30) {
        const response = await api.get('/nutricion/estadisticas', {
            params: { dias },
        });
        return response.data;
    },
};

export default nutricionService;