import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import authService from '@/services/authService';
import websocketService from '@/services/websocketService';

const useAuthStore = create(
    persist(
        (set, get) => ({
            // ==========================================
            // ESTADO
            // ==========================================
            usuario: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,

            // ==========================================
            // ACCIONES
            // ==========================================

            // Registro (RF-01)
            registrar: async (datos) => {
                set({ isLoading: true, error: null });
                try {
                    const response = await authService.registrar(datos);
                    const { usuario } = response.data;

                    set({
                        usuario,
                        isAuthenticated: true,
                        isLoading: false,
                    });

                    // Conectar WebSocket
                    websocketService.connect(usuario.usuario_id);

                    return response;
                } catch (error) {
                    set({
                        error: error.mensaje || 'Error al registrar',
                        isLoading: false,
                    });
                    throw error;
                }
            },

            // Login (RF-02)
            login: async (email, password) => {
                set({ isLoading: true, error: null });
                try {
                    const response = await authService.login(email, password);
                    const { usuario } = response.data;

                    set({
                        usuario,
                        isAuthenticated: true,
                        isLoading: false,
                    });

                    // Conectar WebSocket
                    websocketService.connect(usuario.usuario_id);

                    return response;
                } catch (error) {
                    set({
                        error: error.mensaje || 'Credenciales inválidas',
                        isLoading: false,
                    });
                    throw error;
                }
            },

            // Logout
            logout: async () => {
                try {
                    await authService.logout();
                } finally {
                    // Desconectar WebSocket
                    websocketService.disconnect();

                    set({
                        usuario: null,
                        isAuthenticated: false,
                        error: null,
                    });
                }
            },

            // Cargar perfil
            cargarPerfil: async () => {
                set({ isLoading: true });
                try {
                    const response = await authService.obtenerPerfil();
                    set({
                        usuario: response.data,
                        isLoading: false,
                    });
                } catch (error) {
                    set({ isLoading: false });
                    // Si falla, probablemente el token expiró
                    if (error.status === 401) {
                        get().logout();
                    }
                }
            },

            // Actualizar usuario en el store
            actualizarUsuario: (datos) => {
                set((state) => ({
                    usuario: { ...state.usuario, ...datos },
                }));
            },

            // Limpiar error
            limpiarError: () => {
                set({ error: null });
            },

            // Verificar si está autenticado (al cargar la app)
            verificarAuth: async () => {
                if (authService.estaAutenticado()) {
                    await get().cargarPerfil();

                    // Conectar WebSocket si hay usuario
                    const { usuario } = get();
                    if (usuario) {
                        websocketService.connect(usuario.usuario_id);
                    }
                }
            },
        }),
        {
            name: 'auth-storage',
            partialize: (state) => ({
                usuario: state.usuario,
                isAuthenticated: state.isAuthenticated,
            }),
        }
    )
);

export default useAuthStore;