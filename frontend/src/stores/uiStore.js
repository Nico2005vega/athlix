import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useUIStore = create(
    persist(
        (set) => ({
            // ==========================================
            // ESTADO
            // ==========================================

            // Tema
            tema: 'light', // 'light' | 'dark'

            // Sistema de unidades
            unidadSistema: 'METRICO', // 'METRICO' | 'IMPERIAL'

            // Idioma
            idioma: 'es',

            // Sidebar
            sidebarAbierto: true,

            // Notificaciones Toast
            toasts: [],

            // Modal activo
            modalActivo: null,
            modalProps: null,

            // ==========================================
            // ACCIONES
            // ==========================================

            // Tema
            toggleTema: () => {
                set((state) => ({
                    tema: state.tema === 'light' ? 'dark' : 'light',
                }));
            },

            setTema: (tema) => set({ tema }),

            // Unidades
            setUnidadSistema: (unidad) => set({ unidadSistema: unidad }),

            // Idioma
            setIdioma: (idioma) => set({ idioma }),

            // Sidebar
            toggleSidebar: () => {
                set((state) => ({
                    sidebarAbierto: !state.sidebarAbierto,
                }));
            },

            setSidebarAbierto: (abierto) => set({ sidebarAbierto: abierto }),

            // Toasts
            agregarToast: (toast) => {
                const id = Date.now();
                set((state) => ({
                    toasts: [...state.toasts, { id, ...toast }],
                }));

                // Auto remover después de la duración
                setTimeout(() => {
                    set((state) => ({
                        toasts: state.toasts.filter((t) => t.id !== id),
                    }));
                }, toast.duracion || 5000);

                return id;
            },

            removerToast: (id) => {
                set((state) => ({
                    toasts: state.toasts.filter((t) => t.id !== id),
                }));
            },

            // Métodos de conveniencia para toasts
            mostrarExito: (mensaje, subtitulo) => {
                const { agregarToast } = useUIStore.getState();
                agregarToast({ tipo: 'success', mensaje, subtitulo });
            },

            mostrarError: (mensaje) => {
                const { agregarToast } = useUIStore.getState();
                agregarToast({ tipo: 'error', mensaje });
            },

            mostrarInfo: (mensaje) => {
                const { agregarToast } = useUIStore.getState();
                agregarToast({ tipo: 'info', mensaje });
            },

            mostrarAdvertencia: (mensaje) => {
                const { agregarToast } = useUIStore.getState();
                agregarToast({ tipo: 'warning', mensaje });
            },

            // Modals
            abrirModal: (nombre, props = null) => {
                set({ modalActivo: nombre, modalProps: props });
            },

            cerrarModal: () => {
                set({ modalActivo: null, modalProps: null });
            },
        }),
        {
            name: 'ui-storage',
            partialize: (state) => ({
                tema: state.tema,
                unidadSistema: state.unidadSistema,
                idioma: state.idioma,
                sidebarAbierto: state.sidebarAbierto,
            }),
        }
    )
);

export default useUIStore;