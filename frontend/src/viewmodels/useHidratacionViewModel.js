import { useState, useEffect, useCallback } from 'react';
import hidratacionService from '@/services/hidratacionService';
import useUIStore from '@/stores/uiStore';
import { format } from 'date-fns';

export function useHidratacionViewModel() {
    const [progreso, setProgreso] = useState(null);
    const [objetivo, setObjetivo] = useState(null);
    const [historialSemanal, setHistorialSemanal] = useState([]);
    const [estadisticas, setEstadisticas] = useState(null);
    const [configRecordatorios, setConfigRecordatorios] = useState(null);
    const [fechaSeleccionada, setFechaSeleccionada] = useState(
        format(new Date(), 'yyyy-MM-dd')
    );
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const { mostrarExito, mostrarError } = useUIStore();

    const cargarProgreso = useCallback(async (fecha = fechaSeleccionada) => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await hidratacionService.obtenerProgresoDia(fecha);
            setProgreso(response.data);
        } catch (error) {
            setError(error.mensaje);
        } finally {
            setIsLoading(false);
        }
    }, [fechaSeleccionada]);

    const cargarHistorialSemanal = useCallback(async () => {
        try {
            const hoy = new Date();
            const diaSemana = hoy.getDay();
            const lunes = new Date(hoy);
            lunes.setDate(hoy.getDate() - (diaSemana === 0 ? 6 : diaSemana - 1));
            const response = await hidratacionService.obtenerHistorialSemanal(
                format(lunes, 'yyyy-MM-dd')
            );
            setHistorialSemanal(response.data);
        } catch (error) {
            console.error('Error cargando historial:', error);
        }
    }, []);

    const registroRapido = useCallback(async (cantidad_ml = 250) => {
        try {
            const response = await hidratacionService.registroRapido(cantidad_ml);

            await Promise.all([
                cargarProgreso(fechaSeleccionada),
                cargarHistorialSemanal(),
            ]);

            if (response.data.progreso?.porcentaje >= 100) {
                mostrarExito('🎉 ¡Objetivo alcanzado!');
            } else {
                mostrarExito(`+${cantidad_ml}ml registrados`);
            }

            return response.data;
        } catch (error) {
            mostrarError(error.mensaje || 'Error al registrar');
            throw error;
        }
    }, [fechaSeleccionada, cargarProgreso, cargarHistorialSemanal, mostrarExito, mostrarError]);

    const registrarConsumo = useCallback(async (datos) => {
        try {
            const response = await hidratacionService.registrarConsumo({
                ...datos,
                fecha: fechaSeleccionada,
            });

            // Actualizar progreso e historial en paralelo
            await Promise.all([
                cargarProgreso(fechaSeleccionada),
                cargarHistorialSemanal(),
            ]);

            mostrarExito('Consumo registrado');
            return response.data;
        } catch (error) {
            mostrarError(error.mensaje || 'Error al registrar');
            throw error;
        }
    }, [fechaSeleccionada, cargarProgreso, cargarHistorialSemanal, mostrarExito, mostrarError]);

    const cargarObjetivo = useCallback(async () => {
        try {
            const response = await hidratacionService.obtenerObjetivo();
            setObjetivo(response.data);
        } catch (error) {
            console.error('Error cargando objetivo:', error);
        }
    }, []);

    const calcularObjetivo = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await hidratacionService.calcularObjetivo();
            setObjetivo({ objetivo_diario_ml: response.data.objetivo_ml });
            mostrarExito('Objetivo calculado según tu perfil');
            return response.data;
        } catch (error) {
            mostrarError(error.mensaje || 'Error al calcular objetivo');
            throw error;
        } finally {
            setIsLoading(false);
        }
    }, [mostrarExito, mostrarError]);

    const actualizarObjetivo = useCallback(async (objetivo_ml) => {
        try {
            await hidratacionService.actualizarObjetivo(objetivo_ml);
            setObjetivo({ objetivo_diario_ml: objetivo_ml });
            await cargarProgreso();
            mostrarExito('Objetivo actualizado');
        } catch (error) {
            mostrarError(error.mensaje || 'Error al actualizar objetivo');
            throw error;
        }
    }, [cargarProgreso, mostrarExito, mostrarError]);


    const cargarEstadisticas = useCallback(async (dias = 30) => {
        try {
            const response = await hidratacionService.obtenerEstadisticas(dias);
            setEstadisticas(response.data);
        } catch (error) {
            console.error('Error cargando estadísticas:', error);
        }
    }, []);

    const cargarConfigRecordatorios = useCallback(async () => {
        try {
            const response = await hidratacionService.obtenerConfigRecordatorios();
            setConfigRecordatorios(response.data);
        } catch (error) {
            console.error('Error cargando config recordatorios:', error);
        }
    }, []);

    const actualizarRecordatorios = useCallback(async (config) => {
        try {
            const response = await hidratacionService.configurarRecordatorios(config);
            setConfigRecordatorios(response.data);
            mostrarExito('Recordatorios actualizados');
        } catch (error) {
            mostrarError(error.mensaje || 'Error al configurar recordatorios');
            throw error;
        }
    }, [mostrarExito, mostrarError]);

    const cambiarFecha = useCallback((fecha) => {
        setFechaSeleccionada(fecha);
    }, []);

    useEffect(() => {
        cargarProgreso(fechaSeleccionada);
    }, [fechaSeleccionada, cargarProgreso]);

    useEffect(() => {
        cargarObjetivo();
        cargarHistorialSemanal();
        cargarConfigRecordatorios();
    }, [cargarObjetivo, cargarHistorialSemanal, cargarConfigRecordatorios]);

    return {
        progreso,
        objetivo,
        historialSemanal,
        estadisticas,
        configRecordatorios,
        fechaSeleccionada,
        isLoading,
        error,

        registroRapido,
        registrarConsumo,
        calcularObjetivo,
        actualizarObjetivo,
        cargarEstadisticas,
        actualizarRecordatorios,
        cambiarFecha,
        cargarProgreso,

        porcentajeCompletado: parseFloat(progreso?.porcentaje) || 0,
        vasosConsumidos: parseInt(progreso?.vasos?.consumidos) || 0,
        vasosObjetivo: progreso?.vasos?.objetivo || 8,
        estadoHidratacion: progreso?.estado || { nivel: 'BAJO', emoji: '💧', mensaje: '¡Sigue hidratándote!' },
    };
}
