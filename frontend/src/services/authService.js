import api from './api.js';

const authService = {
    // ==========================================
    // REGISTRO (RF-01)
    // ==========================================

    async registrar(datos) {
        const response = await api.post('/auth/registro', datos);

        // Guardar tokens
        if (response.data.success) {
            const { accessToken, refreshToken } = response.data.data;
            localStorage.setItem('accessToken', accessToken);
            localStorage.setItem('refreshToken', refreshToken);
        }

        return response.data;
    },

    // ==========================================
    // LOGIN (RF-02)
    // ==========================================

    async login(email, password) {
        const response = await api.post('/auth/login', { email, password });

        // Guardar tokens
        if (response.data.success) {
            const { accessToken, refreshToken } = response.data.data;
            localStorage.setItem('accessToken', accessToken);
            localStorage.setItem('refreshToken', refreshToken);
        }

        return response.data;
    },

    // ==========================================
    // LOGOUT
    // ==========================================

    async logout() {
        try {
            await api.post('/auth/logout');
        } finally {
            // Siempre limpiar tokens locales
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
        }
    },

    // ==========================================
    // REFRESCAR TOKEN
    // ==========================================

    async refrescarToken() {
        const refreshToken = localStorage.getItem('refreshToken');

        if (!refreshToken) {
            throw new Error('No hay refresh token');
        }

        const response = await api.post('/auth/refresh', { refreshToken });

        if (response.data.success) {
            const { accessToken, refreshToken: newRefreshToken } = response.data.data;
            localStorage.setItem('accessToken', accessToken);
            localStorage.setItem('refreshToken', newRefreshToken);
        }

        return response.data;
    },

    // ==========================================
    // OBTENER PERFIL
    // ==========================================

    async obtenerPerfil() {
        const response = await api.get('/auth/perfil');
        return response.data;
    },

    // ==========================================
    // CAMBIAR CONTRASEÑA
    // ==========================================

    async cambiarPassword(passwordActual, passwordNuevo) {
        const response = await api.put('/auth/cambiar-password', {
            passwordActual,
            passwordNuevo,
        });
        return response.data;
    },

    // ==========================================
    // VERIFICAR SI ESTÁ AUTENTICADO
    // ==========================================

    estaAutenticado() {
        return !!localStorage.getItem('accessToken');
    },

    // ==========================================
    // OBTENER TOKEN ACTUAL
    // ==========================================

    getToken() {
        return localStorage.getItem('accessToken');
    },
};

export default authService;