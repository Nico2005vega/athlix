import { create } from 'zustand';
import websocketService from '@/services/websocketService';

const useNotificacionesStore = create((set, get) => ({
    // ==========================================
    // ESTADO
    // ==========================================
    notificaciones: [],
    noLeidas: 0,
    conectado: false,

    // ==========================================
    // ACCIONES
    // ==========================================

    // Inicializar listeners de WebSocket
    inicializarListeners: () => {
        // Listener para notificaciones
        websocketService.on('NOTIFICACION', (data) => {
            get().agregarNotificacion(data);
        });

        // Listener para recordatorios de hidratación
        websocketService.on('RECORDATORIO_HIDRATACION', (data) => {
            get().agregarNotificacion({
                tipo: 'recordatorio',
                titulo: data.titulo,
                mensaje: data.mensaje,
                accion: data.accion,
                timestamp: new Date().toISOString(),
            });
        });

        // Listener para objetivos alcanzados
        websocketService.on('OBJETIVO_ALCANZADO', (data) => {
            get().agregarNotificacion({
                tipo: 'logro',
                titulo: data.titulo,
                mensaje: data.mensaje,
                timestamp: new Date().toISOString(),
            });
        });

        // Listener para nuevos logros
        websocketService.on('NUEVO_LOGRO', (data) => {
            get().agregarNotificacion({
                tipo: 'logro',
                titulo: data.titulo,
                mensaje: data.descripcion,
                icono: data.icono,
                timestamp: new Date().toISOString(),
            });
        });

        // Estado de conexión
        websocketService.on('AUTH_OK', () => {
            set({ conectado: true });
        });

        set({ conectado: websocketService.isConnected() });
    },

    // Agregar notificación
    agregarNotificacion: (notificacion) => {
        set((state) => ({
            notificaciones: [
                {
                    id: Date.now(),
                    leida: false,
                    ...notificacion,
                },
                ...state.notificaciones,
            ].slice(0, 50), // Mantener máximo 50 notificaciones
            noLeidas: state.noLeidas + 1,
        }));
    },

    // Marcar como leída
    marcarLeida: (id) => {
        set((state) => ({
            notificaciones: state.notificaciones.map((n) =>
                n.id === id ? { ...n, leida: true } : n
            ),
            noLeidas: Math.max(0, state.noLeidas - 1),
        }));
    },

    // Marcar todas como leídas
    marcarTodasLeidas: () => {
        set((state) => ({
            notificaciones: state.notificaciones.map((n) => ({
                ...n,
                leida: true,
            })),
            noLeidas: 0,
        }));
    },

    // Eliminar notificación
    eliminarNotificacion: (id) => {
        set((state) => {
            const notificacion = state.notificaciones.find((n) => n.id === id);
            return {
                notificaciones: state.notificaciones.filter((n) => n.id !== id),
                noLeidas: notificacion?.leida ? state.noLeidas : state.noLeidas - 1,
            };
        });
    },

    // Limpiar todas
    limpiarNotificaciones: () => {
        set({ notificaciones: [], noLeidas: 0 });
    },
}));

export default useNotificacionesStore;