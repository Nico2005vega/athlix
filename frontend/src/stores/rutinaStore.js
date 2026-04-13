import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useRutinaStore = create(
    persist(
        (set, get) => ({
            rutinaActivaId: null,
            sesionesCompletadasSemana: [],
            totalSesiones: 0,
            semanaActual: null,
            ultimoEntrenamiento: null,

            sincronizarRutina: (rutina) => {
                if (!rutina) {
                    set({
                        rutinaActivaId: null,
                        sesionesCompletadasSemana: [],
                        totalSesiones: 0,
                    });
                    return;
                }

                const { rutinaActivaId, semanaActual, sesionesCompletadasSemana } = get();
                const lunesActual = getLunes();

                // Si cambió la rutina → resetear todo
                if (rutinaActivaId !== rutina.rutina_id) {
                    set({
                        rutinaActivaId: rutina.rutina_id,
                        sesionesCompletadasSemana: [],
                        totalSesiones: rutina.sesiones?.length || 0,
                        semanaActual: lunesActual,
                        ultimoEntrenamiento: null,
                    });
                    return;
                }

                // Si cambió la semana → resetear progreso semanal
                if (semanaActual !== lunesActual) {
                    set({
                        sesionesCompletadasSemana: [],
                        semanaActual: lunesActual,
                        ultimoEntrenamiento: null,
                        totalSesiones: rutina.sesiones?.length || 0,
                    });
                    return;
                }

                // ✅ Misma rutina, misma semana:
                // Combinar lo que ya tenemos en el store con lo que dice el backend
                // para no perder sesiones recién completadas
                const completadasBackend = rutina.sesiones
                    ?.filter(s => s.completada_esta_semana)
                    .map(s => s.sesion_rutina_id) || [];

                const combinadas = [...new Set([
                    ...sesionesCompletadasSemana,
                    ...completadasBackend,
                ])];

                set({
                    sesionesCompletadasSemana: combinadas,
                    totalSesiones: rutina.sesiones?.length || 0,
                    semanaActual: lunesActual,
                });
            },

            marcarSesionCompletada: (sesionRutinaId, datosEntrenamiento = {}) => {
                set((state) => ({
                    sesionesCompletadasSemana: [
                        ...new Set([...state.sesionesCompletadasSemana, sesionRutinaId]),
                    ],
                    ultimoEntrenamiento: {
                        sesion_rutina_id: sesionRutinaId,
                        fecha: new Date().toISOString(),
                        ...datosEntrenamiento,
                    },
                }));
            },

            resetearProgreso: () => {
                set({
                    sesionesCompletadasSemana: [],
                    ultimoEntrenamiento: null,
                    semanaActual: getLunes(),
                });
            },

            esSesionCompletada: (sesionRutinaId) =>
                get().sesionesCompletadasSemana.includes(sesionRutinaId),
        }),
        {
            name: 'rutina-storage',
            partialize: (state) => ({
                rutinaActivaId: state.rutinaActivaId,
                sesionesCompletadasSemana: state.sesionesCompletadasSemana,
                totalSesiones: state.totalSesiones,
                semanaActual: state.semanaActual,
                ultimoEntrenamiento: state.ultimoEntrenamiento,
            }),
        }
    )
);

function getLunes() {
    const hoy = new Date();
    const dia = hoy.getDay();
    const diff = dia === 0 ? -6 : 1 - dia;
    const lunes = new Date(hoy);
    lunes.setDate(hoy.getDate() + diff);
    return lunes.toISOString().split('T')[0];
}

export default useRutinaStore;