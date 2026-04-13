import { useState, useEffect, useCallback } from 'react';
import rutinasService from '@/services/rutinasService';
import useUIStore from '@/stores/uiStore';
import useRutinaStore from '@/stores/rutinaStore';

export function useRutinasViewModel() {
    const [rutina, setRutina] = useState(null);
    const [sesionActual, setSesionActual] = useState(null);
    const [entrenamientoEnCurso, setEntrenamientoEnCurso] = useState(null);
    const [seriesRegistradas, setSeriesRegistradas] = useState([]);
    const [estadisticas, setEstadisticas] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const { mostrarExito, mostrarError } = useUIStore();
    const { sincronizarRutina, marcarSesionCompletada, resetearProgreso, sesionesCompletadasSemana } = useRutinaStore();

    const cargarRutinaActiva = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await rutinasService.obtenerRutinaActiva();
            const rutinaData = response.data;
            // ✅ Combinar completada_esta_semana con el store
            if (rutinaData?.sesiones) {
                const storeIds = useRutinaStore.getState().sesionesCompletadasSemana;
                rutinaData.sesiones = rutinaData.sesiones.map(s => ({
                    ...s,
                    completada_esta_semana: s.completada_esta_semana || storeIds.includes(s.sesion_rutina_id),
                }));
            }
            setRutina(rutinaData);
            sincronizarRutina(rutinaData);
        } catch (error) {
            if (error.status !== 404) setError(error.mensaje);
            setRutina(null);
            sincronizarRutina(null);
        } finally {
            setIsLoading(false);
        }
    }, [sincronizarRutina]);

    const generarRutina = useCallback(async (preferencias) => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await rutinasService.generarRutina(preferencias);
            resetearProgreso();
            await cargarRutinaActiva();
            mostrarExito('¡Rutina generada exitosamente!');
            return response.data;
        } catch (error) {
            setError(error.mensaje);
            mostrarError(error.mensaje || 'Error al generar rutina');
            throw error;
        } finally {
            setIsLoading(false);
        }
    }, [cargarRutinaActiva, resetearProgreso, mostrarExito, mostrarError]);

    const iniciarEntrenamiento = useCallback((sesion) => {
        setSesionActual(sesion);
        setSeriesRegistradas([]);
        setEntrenamientoEnCurso({
            sesion_rutina_id: sesion.sesion_rutina_id,
            fecha_inicio: new Date(),
            ejercicioActual: 0,
            serieActual: 1,
        });
    }, []);

    const registrarSerie = useCallback((ejercicioId, datosServe) => {
        setSeriesRegistradas((prev) => [
            ...prev,
            { ejercicio_rutina_id: ejercicioId, ...datosServe, timestamp: new Date() },
        ]);
        setEntrenamientoEnCurso((prev) => {
            const ejercicioActual = sesionActual.ejercicios[prev.ejercicioActual];
            const maxSeries = ejercicioActual.series_objetivo;
            if (prev.serieActual >= maxSeries) {
                return { ...prev, ejercicioActual: prev.ejercicioActual + 1, serieActual: 1 };
            }
            return { ...prev, serieActual: prev.serieActual + 1 };
        });
    }, [sesionActual]);

    const finalizarEntrenamiento = useCallback(async (notas = '', seriesDelComponente = null, duracionDelComponente = null) => {
        if (!entrenamientoEnCurso) return;
        setIsLoading(true);
        try {
            const seriesAGuardar = seriesDelComponente || seriesRegistradas;
            const duracionMinutos = duracionDelComponente || Math.round(
                (new Date() - entrenamientoEnCurso.fecha_inicio) / 60000
            );
            const rpePromedio = seriesAGuardar.length > 0
                ? seriesAGuardar.reduce((sum, s) => sum + (s.rpe || 7), 0) / seriesAGuardar.length
                : 7;

            const responseEntrenamiento = await rutinasService.registrarEntrenamiento({
                sesion_rutina_id: entrenamientoEnCurso.sesion_rutina_id,
                fecha: new Date().toISOString().split('T')[0],
                duracion_real: duracionMinutos,
                rpe_general: Math.round(rpePromedio),
                notas,
            });

            const entrenamientoId = responseEntrenamiento.data.entrenamiento_id;
            if (seriesAGuardar.length > 0) {
                await rutinasService.registrarSeriesBatch(entrenamientoId, seriesAGuardar);
            }

            const sesionId = entrenamientoEnCurso.sesion_rutina_id;

            // ✅ Marcar en store INMEDIATAMENTE
            marcarSesionCompletada(sesionId, {
                duracion_real: duracionMinutos,
                rpe_general: Math.round(rpePromedio),
            });

            // ✅ Actualizar rutina en estado local SIN esperar backend
            setRutina(prev => {
                if (!prev?.sesiones) return prev;
                return {
                    ...prev,
                    sesiones: prev.sesiones.map(s =>
                        s.sesion_rutina_id === sesionId
                            ? { ...s, completada_esta_semana: true }
                            : s
                    ),
                };
            });

            setSesionActual(null);
            setEntrenamientoEnCurso(null);
            setSeriesRegistradas([]);

            // ✅ Mostrar éxito INMEDIATAMENTE
            mostrarExito('¡Entrenamiento completado! 💪');

            // Recargar en background sin bloquear UI
            cargarRutinaActiva();

            return responseEntrenamiento.data;
        } catch (error) {
            mostrarError(error.mensaje || 'Error al guardar entrenamiento');
            throw error;
        } finally {
            setIsLoading(false);
        }
    }, [entrenamientoEnCurso, seriesRegistradas, marcarSesionCompletada, cargarRutinaActiva, mostrarExito, mostrarError]);

    const cancelarEntrenamiento = useCallback(() => {
        setSesionActual(null);
        setEntrenamientoEnCurso(null);
        setSeriesRegistradas([]);
    }, []);

    const cargarEstadisticas = useCallback(async (dias = 30) => {
        try {
            const response = await rutinasService.obtenerEstadisticas(dias);
            setEstadisticas(response.data);
        } catch (error) {
            console.error('Error cargando estadísticas:', error);
        }
    }, []);

    const obtenerSesionHoy = useCallback(() => {
        if (!rutina?.sesiones) return null;
        const diaSemana = new Date().getDay();
        const diaAjustado = diaSemana === 0 ? 7 : diaSemana;
        return rutina.sesiones.find((s) => s.dia_semana === diaAjustado);
    }, [rutina]);

    useEffect(() => {
        cargarRutinaActiva();
    }, [cargarRutinaActiva]);

    return {
        rutina,
        sesionActual,
        entrenamientoEnCurso,
        seriesRegistradas,
        estadisticas,
        isLoading,
        error,
        cargarRutinaActiva,
        generarRutina,
        iniciarEntrenamiento,
        registrarSerie,
        finalizarEntrenamiento,
        cancelarEntrenamiento,
        cargarEstadisticas,
        obtenerSesionHoy,
        tieneRutinaActiva: !!rutina,
        entrenamientoActivo: !!entrenamientoEnCurso,
    };
}
