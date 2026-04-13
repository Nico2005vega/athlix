import api from './api.js';

const usuariosService = {
    // ==========================================
    // PERFIL
    // ==========================================

    async obtenerPerfil() {
        const response = await api.get('/usuarios/perfil');
        return response.data;
    },

    async actualizarPerfil(datos) {
        const response = await api.put('/usuarios/perfil', datos);
        return response.data;
    },

    async actualizarPreferencias(preferencias) {
        const response = await api.put('/usuarios/preferencias', preferencias);
        return response.data;
    },

    // ==========================================
    // DATOS BIOMÉTRICOS (RF-01, RF-03)
    // ==========================================

    async registrarBiometricos(datos) {
        const response = await api.post('/usuarios/biometricos', datos);
        return response.data;
    },

    async obtenerBiometricosActuales() {
        const response = await api.get('/usuarios/biometricos');
        return response.data;
    },

    async obtenerHistorialBiometricos(limite = 30) {
        const response = await api.get('/usuarios/biometricos/historial', {
            params: { limite },
        });
        return response.data;
    },

    async obtenerEstadisticasBiometricos(dias = 30) {
        const response = await api.get('/usuarios/biometricos/estadisticas', {
            params: { dias },
        });
        return response.data;
    },

    // ==========================================
    // OBJETIVOS
    // ==========================================

    async calcularObjetivos(objetivo) {
        const response = await api.post('/usuarios/objetivos/calcular', { objetivo });
        return response.data;
    },
};

export default usuariosService;