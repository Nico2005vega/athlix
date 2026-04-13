import rutinasService from '../services/rutinas.service.js';
import exerciseDBService from '../services/exercisedb.service.js';

class RutinasController {
    // ==========================================
    // GENERAR RUTINA (RF-04)
    // ==========================================

    async generarRutina(req, res) {
        try {
            const rutina = await rutinasService.generarRutina(req.user.id, req.body);

            res.status(201).json({
                success: true,
                mensaje: 'Rutina generada exitosamente',
                data: rutina,
            });
        } catch (error) {
            console.error('Error generando rutina:', error);

            if (error.message.includes('biométricos')) {
                return res.status(400).json({
                    success: false,
                    error: error.message,
                });
            }

            res.status(500).json({
                success: false,
                error: 'Error al generar rutina',
                detalle: process.env.NODE_ENV === 'development' ? error.message : undefined,
            });
        }
    }

    // ==========================================
    // OBTENER RUTINA ACTIVA
    // ==========================================

    async obtenerRutinaActiva(req, res) {
        try {
            const rutina = await rutinasService.obtenerRutinaActiva(req.user.id);

            if (!rutina) {
                return res.status(404).json({
                    success: false,
                    error: 'No tienes una rutina activa',
                    mensaje: 'Genera una nueva rutina para comenzar',
                });
            }

            res.json({
                success: true,
                data: rutina,
            });
        } catch (error) {
            console.error('Error obteniendo rutina:', error);

            res.status(500).json({
                success: false,
                error: 'Error al obtener rutina',
            });
        }
    }

    // ==========================================
    // OBTENER SESIÓN ESPECÍFICA
    // ==========================================

    async obtenerSesion(req, res) {
        try {
            const { sesionId } = req.params;
            const rutina = await rutinasService.obtenerRutinaActiva(req.user.id);

            if (!rutina) {
                return res.status(404).json({
                    success: false,
                    error: 'No tienes una rutina activa',
                });
            }

            const sesion = rutina.sesiones.find(
                (s) => s.sesion_rutina_id === parseInt(sesionId)
            );

            if (!sesion) {
                return res.status(404).json({
                    success: false,
                    error: 'Sesión no encontrada',
                });
            }

            res.json({
                success: true,
                data: sesion,
            });
        } catch (error) {
            console.error('Error obteniendo sesión:', error);

            res.status(500).json({
                success: false,
                error: 'Error al obtener sesión',
            });
        }
    }

    // ==========================================
    // REGISTRAR ENTRENAMIENTO (RF-05)
    // ==========================================

    async registrarEntrenamiento(req, res) {
        try {

            const entrenamiento = await rutinasService.registrarEntrenamiento(
                req.user.id,
                req.body
            );

            res.status(201).json({
                success: true,
                mensaje: '¡Entrenamiento registrado!',
                data: entrenamiento,
            });
        } catch (error) {
            console.error('Error registrando entrenamiento:', error);

            res.status(500).json({
                success: false,
                error: 'Error al registrar entrenamiento',
            });
        }
    }

    // ==========================================
    // REGISTRAR SERIES
    // ==========================================

    async registrarSerie(req, res) {
        try {
            const { entrenamientoId } = req.params;
            const serie = await rutinasService.registrarSerie(
                parseInt(entrenamientoId),
                req.body
            );

            res.status(201).json({
                success: true,
                data: serie,
            });
        } catch (error) {
            console.error('Error registrando serie:', error);

            res.status(500).json({
                success: false,
                error: 'Error al registrar serie',
            });
        }
    }

    async registrarSeriesCompletas(req, res) {
        try {
            const { entrenamientoId } = req.params;
            const { series } = req.body;

            const resultados = await rutinasService.registrarSeriesCompletas(
                parseInt(entrenamientoId),
                series
            );

            res.status(201).json({
                success: true,
                mensaje: `${resultados.length} series registradas`,
                data: resultados,
            });
        } catch (error) {
            console.error('Error registrando series:', error);

            res.status(500).json({
                success: false,
                error: 'Error al registrar series',
            });
        }
    }

    // ==========================================
    // ESTADÍSTICAS (RF-12)
    // ==========================================

    async obtenerEstadisticas(req, res) {
        try {
            const { dias = 30 } = req.query;
            const estadisticas = await rutinasService.obtenerEstadisticas(
                req.user.id,
                parseInt(dias)
            );

            res.json({
                success: true,
                data: estadisticas,
            });
        } catch (error) {
            console.error('Error obteniendo estadísticas:', error);

            res.status(500).json({
                success: false,
                error: 'Error al obtener estadísticas',
            });
        }
    }

    // ==========================================
    // BUSCAR EJERCICIOS (API Externa)
    // ==========================================

    async buscarEjercicios(req, res) {
        try {
            const { nombre, grupo, equipamiento } = req.query;

            let ejercicios;

            if (nombre) {
                ejercicios = await exerciseDBService.buscarPorNombre(nombre);
            } else if (grupo) {
                const equipamientoArray = equipamiento ? equipamiento.split(',') : [];
                ejercicios = await exerciseDBService.buscarPorGrupoMuscular(
                    grupo.toUpperCase(),
                    equipamientoArray
                );
            } else {
                return res.status(400).json({
                    success: false,
                    error: 'Proporciona "nombre" o "grupo" para buscar',
                });
            }

            res.json({
                success: true,
                total: ejercicios.length,
                data: ejercicios,
            });
        } catch (error) {
            console.error('Error buscando ejercicios:', error);

            res.status(500).json({
                success: false,
                error: 'Error al buscar ejercicios',
            });
        }
    }

    async obtenerEjercicio(req, res) {
        try {
            const { ejercicioId } = req.params;
            const ejercicio = await exerciseDBService.obtenerEjercicioPorId(ejercicioId);

            if (!ejercicio) {
                return res.status(404).json({
                    success: false,
                    error: 'Ejercicio no encontrado',
                });
            }

            res.json({
                success: true,
                data: ejercicio,
            });
        } catch (error) {
            console.error('Error obteniendo ejercicio:', error);

            res.status(500).json({
                success: false,
                error: 'Error al obtener ejercicio',
            });
        }
    }

    // ==========================================
    // ESTADO DEL CIRCUIT BREAKER
    // ==========================================

    async estadoAPI(req, res) {
        try {
            const estado = exerciseDBService.obtenerEstadoCircuitBreaker();

            res.json({
                success: true,
                data: estado,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                error: 'Error al obtener estado',
            });
        }
    }
}

export default new RutinasController();