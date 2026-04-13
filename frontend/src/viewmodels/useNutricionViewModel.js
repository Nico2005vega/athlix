import { useState, useEffect, useCallback } from 'react';
import nutricionService from '@/services/nutricionService';
import useUIStore from '@/stores/uiStore';
import { format } from 'date-fns';

export function useNutricionViewModel() {
    // ==========================================
    // ESTADO
    // ==========================================
    const [resumenDia, setResumenDia] = useState(null);
    const [objetivos, setObjetivos] = useState(null);
    const [registros, setRegistros] = useState([]);
    const [favoritos, setFavoritos] = useState([]);
    const [resultadosBusqueda, setResultadosBusqueda] = useState([]);
    const [estadisticas, setEstadisticas] = useState(null);
    const [fechaSeleccionada, setFechaSeleccionada] = useState(
        format(new Date(), 'yyyy-MM-dd')
    );
    const [isLoading, setIsLoading] = useState(false);
    const [isBuscando, setIsBuscando] = useState(false);
    const [error, setError] = useState(null);

    const { mostrarExito, mostrarError } = useUIStore();

    // ==========================================
    // CARGAR DATOS DEL DÍA
    // ==========================================

    const cargarResumenDia = useCallback(async (fecha = fechaSeleccionada) => {
        setIsLoading(true);
        setError(null);

        try {
            const response = await nutricionService.obtenerRegistrosDia(fecha);
            setResumenDia(response.data);
            setRegistros(response.data.porComida || []);
        } catch (error) {
            setError(error.mensaje);
        } finally {
            setIsLoading(false);
        }
    }, [fechaSeleccionada]);

    // ==========================================
    // CARGAR OBJETIVOS
    // ==========================================

    const cargarObjetivos = useCallback(async () => {
        try {
            const response = await nutricionService.obtenerObjetivos();
            setObjetivos(response.data);
        } catch (error) {
            console.error('Error cargando objetivos:', error);
        }
    }, []);

    // ==========================================
    // REGISTRAR ALIMENTO (RF-07)
    // ==========================================

    const registrarAlimento = useCallback(async (datos) => {
        setIsLoading(true);
        try {
            const fechaSegura = fechaSeleccionada instanceof Date
                ? format(fechaSeleccionada, 'yyyy-MM-dd')
                : String(fechaSeleccionada).split('T')[0];

            const response = await nutricionService.registrarAlimento({
                ...datos,
                fecha: fechaSegura,
            });

            setResumenDia(response.data.resumenDia);
            mostrarExito('Alimento registrado');
            return response.data;
        } catch (error) {
            mostrarError(error.mensaje || 'Error al registrar alimento');
            throw error;
        } finally {
            setIsLoading(false);
        }
    }, [fechaSeleccionada, mostrarExito, mostrarError]);

    // ==========================================
    // ELIMINAR REGISTRO
    // ==========================================

    const eliminarRegistro = useCallback(async (registroId) => {
        try {
            await nutricionService.eliminarRegistro(registroId);
            await cargarResumenDia();
            mostrarExito('Registro eliminado');
        } catch (error) {
            mostrarError(error.mensaje || 'Error al eliminar');
        }
    }, [cargarResumenDia, mostrarExito, mostrarError]);

    // ==========================================
    // BUSCAR ALIMENTOS
    // ==========================================

    const buscarAlimentos = useCallback(async (query) => {
        if (query.length < 2) {
            setResultadosBusqueda([]);
            return;
        }

        setIsBuscando(true);

        try {
            const response = await nutricionService.buscarAlimentos(query);
            setResultadosBusqueda(response.data);
        } catch (error) {
            console.error('Error buscando alimentos:', error);
            setResultadosBusqueda([]);
        } finally {
            setIsBuscando(false);
        }
    }, []);

    // ==========================================
    // CALCULAR MACROS (RF-08)
    // ==========================================

    const calcularMacros = useCallback(async (objetivo) => {
        setIsLoading(true);

        try {
            const response = await nutricionService.calcularMacros(objetivo);
            setObjetivos(response.data.objetivos);
            mostrarExito('Objetivos de macros calculados');
            return response.data;
        } catch (error) {
            mostrarError(error.mensaje || 'Error al calcular macros');
            throw error;
        } finally {
            setIsLoading(false);
        }
    }, [mostrarExito, mostrarError]);

    // ==========================================
    // FAVORITOS
    // ==========================================

    const cargarFavoritos = useCallback(async () => {
        try {
            const response = await nutricionService.obtenerFavoritos();
            setFavoritos(response.data);
        } catch (error) {
            console.error('Error cargando favoritos:', error);
        }
    }, []);

    const agregarFavorito = useCallback(async (alimento) => {
        try {
            await nutricionService.agregarFavorito(alimento);
            await cargarFavoritos();
            mostrarExito('Agregado a favoritos');
        } catch (error) {
            mostrarError(error.mensaje || 'Error al agregar favorito');
        }
    }, [cargarFavoritos, mostrarExito, mostrarError]);

    // ==========================================
    // ESTADÍSTICAS
    // ==========================================

    const cargarEstadisticas = useCallback(async (dias = 30) => {
        try {
            const response = await nutricionService.obtenerEstadisticas(dias);
            setEstadisticas(response.data);
        } catch (error) {
            console.error('Error cargando estadísticas:', error);
        }
    }, []);

    // ==========================================
    // CAMBIAR FECHA
    // ==========================================

    const cambiarFecha = useCallback((fecha) => {
        setFechaSeleccionada(fecha);
    }, []);

    // ==========================================
    // CÁLCULOS DERIVADOS
    // ==========================================

    const calcularProgreso = useCallback(() => {
        if (!resumenDia || !objetivos) return null;

        const { resumen } = resumenDia;

        return {
            calorias: {
                actual: resumen?.calorias_totales || 0,
                objetivo: objetivos.calorias_objetivo || 2000,
                porcentaje: Math.round(
                    ((resumen?.calorias_totales || 0) / (objetivos.calorias_objetivo || 2000)) * 100
                ),
            },
            proteinas: {
                actual: resumen?.proteinas_totales || 0,
                objetivo: objetivos.proteinas_objetivo || 150,
                porcentaje: Math.round(
                    ((resumen?.proteinas_totales || 0) / (objetivos.proteinas_objetivo || 150)) * 100
                ),
            },
            carbohidratos: {
                actual: resumen?.carbohidratos_totales || 0,
                objetivo: objetivos.carbohidratos_objetivo || 250,
                porcentaje: Math.round(
                    ((resumen?.carbohidratos_totales || 0) / (objetivos.carbohidratos_objetivo || 250)) * 100
                ),
            },
            grasas: {
                actual: resumen?.grasas_totales || 0,
                objetivo: objetivos.grasas_objetivo || 65,
                porcentaje: Math.round(
                    ((resumen?.grasas_totales || 0) / (objetivos.grasas_objetivo || 65)) * 100
                ),
            },
        };
    }, [resumenDia, objetivos]);

    // ==========================================
    // EFECTOS
    // ==========================================

    useEffect(() => {
        cargarResumenDia(fechaSeleccionada);
    }, [fechaSeleccionada, cargarResumenDia]);

    useEffect(() => {
        cargarObjetivos();
        cargarFavoritos();
    }, [cargarObjetivos, cargarFavoritos]);

    // ==========================================
    // RETORNO
    // ==========================================

    return {
        // Estado
        resumenDia,
        objetivos,
        registros,
        favoritos,
        resultadosBusqueda,
        estadisticas,
        fechaSeleccionada,
        isLoading,
        isBuscando,
        error,

        // Acciones
        cargarResumenDia,
        registrarAlimento,
        eliminarRegistro,
        buscarAlimentos,
        calcularMacros,
        agregarFavorito,
        cargarEstadisticas,
        cambiarFecha,

        // Calculados
        progreso: calcularProgreso(),
    };
}