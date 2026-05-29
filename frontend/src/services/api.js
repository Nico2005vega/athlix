import axios from 'axios';

// Crear instancia de axios con configuración base
const api = axios.create({
    baseURL: '/api',
    timeout: 15000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// ==========================================
// COLA DE REFRESH — evita condición de carrera
// ==========================================

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
    failedQueue.forEach(({ resolve, reject }) => {
        if (error) {
            reject(error);
        } else {
            resolve(token);
        }
    });
    failedQueue = [];
};

// ==========================================
// INTERCEPTOR DE REQUEST
// ==========================================

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('accessToken');

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        if (import.meta.env.DEV) {
            console.log(`📤 ${config.method?.toUpperCase()} ${config.url}`);
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// ==========================================
// INTERCEPTOR DE RESPONSE
// ==========================================

api.interceptors.response.use(
    (response) => {
        if (import.meta.env.DEV) {
            console.log(`📥 ${response.status} ${response.config.url}`);
        }
        return response;
    },
    async (error) => {
        const originalRequest = error.config;

        // Solo manejar 401 que no sea ya un retry ni el endpoint de refresh
        if (
            error.response?.status !== 401 ||
            originalRequest._retry ||
            originalRequest.url?.includes('/auth/refresh')
        ) {
            return Promise.reject(formatError(error));
        }

        // Si ya hay un refresh en curso, encolar esta petición
        if (isRefreshing) {
            return new Promise((resolve, reject) => {
                failedQueue.push({ resolve, reject });
            })
                .then((token) => {
                    originalRequest.headers.Authorization = `Bearer ${token}`;
                    return api(originalRequest);
                })
                .catch((err) => Promise.reject(err));
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {
            const refreshToken = localStorage.getItem('refreshToken');

            if (!refreshToken) {
                throw new Error('No hay refresh token');
            }

            const response = await axios.post('/api/auth/refresh', { refreshToken });
            const { accessToken, refreshToken: newRefreshToken } = response.data.data;

            // Guardar nuevos tokens
            localStorage.setItem('accessToken', accessToken);
            localStorage.setItem('refreshToken', newRefreshToken);

            // Resolver todas las peticiones encoladas con el nuevo token
            processQueue(null, accessToken);

            // Reintentar la petición original
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
            return api(originalRequest);

        } catch (refreshError) {
            // Refresh falló — limpiar sesión completa (tokens + store persistido)
            processQueue(refreshError, null);
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('auth-storage');
            window.location.href = '/login';
            return Promise.reject(refreshError);

        } finally {
            isRefreshing = false;
        }
    }
);

const formatError = (error) => ({
    mensaje: error.response?.data?.error || 'Error de conexión',
    status: error.response?.status,
    detalles: error.response?.data?.detalles,
});

export default api;