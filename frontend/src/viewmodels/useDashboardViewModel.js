import { useState, useEffect, useCallback } from 'react';
import dashboardService from '@/services/dashboardService';
import { format } from 'date-fns';
import useRutinaStore from '@/stores/rutinaStore';

export function useDashboardViewModel() {
    const [resumen, setResumen] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    const sesionesCompletadas = useRutinaStore((s) => s.sesionesCompletadasSemana.length);
    const totalSesiones = useRutinaStore((s) => s.totalSesiones);
    const ultimoEntrenamiento = useRutinaStore((s) => s.ultimoEntrenamiento);

    const cargarResumen = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const fecha = format(new Date(), 'yyyy-MM-dd');
            const response = await dashboardService.obtenerResumen(fecha);
            setResumen(response.data);
        } catch (err) {
            setError(err.mensaje || 'Error al cargar el dashboard');
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        cargarResumen();
    }, [cargarResumen]);

    const progresoDelDia = resumen ? {
        calorias: resumen.progreso?.calorias || { actual: 0, objetivo: 2000, porcentaje: 0 },
        proteinas: resumen.progreso?.proteinas || { actual: 0, objetivo: 150, porcentaje: 0 },
        hidratacion: resumen.progreso?.hidratacion || { actual: 0, objetivo: 2000, porcentaje: 0 },
        entrenamiento: {
            completado: sesionesCompletadas > 0,
            completadas: sesionesCompletadas,
            total: totalSesiones,
            duracion: ultimoEntrenamiento?.duracion_real || 0,
        },
    } : null;

    return {
        resumen,
        // Mantener compatibilidad con DashboardView que usa estos campos
        estadisticas: null,
        tendencias: null,
        logros: [],
        isLoading,
        error,
        refrescar: cargarResumen,
        progresoDelDia,
        progresoSemana: {
            completadas: sesionesCompletadas,
            total: totalSesiones,
            porcentaje: totalSesiones > 0 ? Math.round((sesionesCompletadas / totalSesiones) * 100) : 0,
            todasCompletadas: totalSesiones > 0 && sesionesCompletadas >= totalSesiones,
        },
    };
}