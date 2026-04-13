import api from './api.js';

const rutinasService = {
    // ==========================================
    // RUTINAS (RF-04)
    // ==========================================

    async generarRutina(preferencias) {
        const response = await api.post('/rutinas/generar', preferencias);
        return response.data;
    },

    async obtenerRutinaActiva() {
        const response = await api.get('/rutinas/activa');
        return response.data;
    },

    async obtenerSesion(sesionId) {
        const response = await api.get(`/rutinas/sesiones/${sesionId}`);
        return response.data;
    },

    // ==========================================
    // ENTRENAMIENTOS (RF-05)
    // ==========================================

    async registrarEntrenamiento(datos) {
        const response = await api.post('/rutinas/entrenamientos', datos);
        return response.data;
    },

    async registrarSerie(entrenamientoId, serie) {
        const response = await api.post(
            `/rutinas/entrenamientos/${entrenamientoId}/series`,
            serie
        );
        return response.data;
    },

    async registrarSeriesBatch(entrenamientoId, series) {
        const response = await api.post(
            `/rutinas/entrenamientos/${entrenamientoId}/series/batch`,
            { series }
        );
        return response.data;
    },

    // ==========================================
    // ESTADÍSTICAS (RF-12)
    // ==========================================

    async obtenerEstadisticas(dias = 30) {
        const response = await api.get('/rutinas/estadisticas', {
            params: { dias },
        });
        return response.data;
    },

    // ==========================================
    // EJERCICIOS (API Externa)
    // ==========================================

    async buscarEjercicios({ nombre, grupo, equipamiento }) {
        const params = {};
        if (nombre) params.nombre = nombre;
        if (grupo) params.grupo = grupo;
        if (equipamiento) params.equipamiento = equipamiento.join(',');

        const response = await api.get('/rutinas/ejercicios/buscar', { params });
        return response.data;
    },

    async obtenerEjercicio(ejercicioId) {
        const response = await api.get(`/rutinas/ejercicios/${ejercicioId}`);
        return response.data;
    },
};

export default rutinasService;