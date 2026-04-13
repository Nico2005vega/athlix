import hidratacionService from '../services/hidratacion.service.js';

class HidratacionController {
    // ==========================================
    // REGISTRAR CONSUMO (RF-09)
    // ==========================================

    async registrarConsumo(req, res) {
        try {
            const resultado = await hidratacionService.registrarConsumo(
                req.user.id,
                req.body
            );

            res.status(201).json({
                success: true,
                mensaje: resultado.mensaje,
                data: resultado,
            });
        } catch (error) {
            console.error('Error registrando consumo:', error);

            res.status(500).json({
                success: false,
                error: 'Error al registrar consumo',
            });
        }
    }

    // ==========================================
    // REGISTRO RÁPIDO
    // ==========================================

    async registroRapido(req, res) {
        try {
            const { cantidad_ml = 250 } = req.body;
            const resultado = await hidratacionService.registroRapido(
                req.user.id,
                cantidad_ml
            );

            res.status(201).json({
                success: true,
                mensaje: `+${cantidad_ml}ml registrados`,
                data: resultado,
            });
        } catch (error) {
            console.error('Error en registro rápido:', error);

            res.status(500).json({
                success: false,
                error: 'Error al registrar',
            });
        }
    }

    // ==========================================
    // OBTENER PROGRESO DEL DÍA
    // ==========================================

    async obtenerProgresoDia(req, res) {
        try {
            const { fecha } = req.query;
            const now = new Date();
            const offset = now.getTimezoneOffset();
            const local = new Date(now.getTime() - offset * 60 * 1000);
            const fechaConsulta = fecha || local.toISOString().split('T')[0];
            const progreso = await hidratacionService.obtenerProgresoDia(
                req.user.id,
                fechaConsulta
            );

            res.json({
                success: true,
                data: progreso,
            });
        } catch (error) {
            console.error('Error obteniendo progreso:', error);

            res.status(500).json({
                success: false,
                error: 'Error al obtener progreso',
            });
        }
    }

    // ==========================================
    // ACTUALIZAR REGISTRO
    // ==========================================

    async actualizarRegistro(req, res) {
        try {
            const { registroId } = req.params;
            const registro = await hidratacionService.actualizarRegistro(
                parseInt(registroId),
                req.user.id,
                req.body
            );

            if (!registro) {
                return res.status(404).json({
                    success: false,
                    error: 'Registro no encontrado',
                });
            }

            res.json({
                success: true,
                mensaje: 'Registro actualizado',
                data: registro,
            });
        } catch (error) {
            console.error('Error actualizando registro:', error);

            res.status(500).json({
                success: false,
                error: 'Error al actualizar registro',
            });
        }
    }

    // ==========================================
    // ELIMINAR REGISTRO
    // ==========================================

    async eliminarRegistro(req, res) {
        try {
            const { registroId } = req.params;
            const eliminado = await hidratacionService.eliminarRegistro(
                parseInt(registroId),
                req.user.id
            );

            if (!eliminado) {
                return res.status(404).json({
                    success: false,
                    error: 'Registro no encontrado',
                });
            }

            res.json({
                success: true,
                mensaje: 'Registro eliminado',
            });
        } catch (error) {
            console.error('Error eliminando registro:', error);

            res.status(500).json({
                success: false,
                error: 'Error al eliminar registro',
            });
        }
    }

    // ==========================================
    // OBJETIVOS (RF-09)
    // ==========================================

    async calcularObjetivo(req, res) {
        try {
            const resultado = await hidratacionService.calcularObjetivoHidratacion(
                req.user.id
            );

            res.json({
                success: true,
                mensaje: 'Objetivo calculado según tus datos',
                data: resultado,
            });
        } catch (error) {
            console.error('Error calculando objetivo:', error);

            res.status(500).json({
                success: false,
                error: 'Error al calcular objetivo',
            });
        }
    }

    async obtenerObjetivo(req, res) {
        try {
            const objetivo = await hidratacionService.obtenerObjetivo(req.user.id);

            res.json({
                success: true,
                data: objetivo,
            });
        } catch (error) {
            console.error('Error obteniendo objetivo:', error);

            res.status(500).json({
                success: false,
                error: 'Error al obtener objetivo',
            });
        }
    }

    async actualizarObjetivo(req, res) {
        try {
            const { objetivo_ml } = req.body;

            const objetivo = await hidratacionService.actualizarObjetivo(
                req.user.id,
                objetivo_ml
            );

            res.json({
                success: true,
                mensaje: 'Objetivo actualizado',
                data: objetivo,
            });
        } catch (error) {
            console.error('Error actualizando objetivo:', error);

            if (error.message.includes('entre')) {
                return res.status(400).json({
                    success: false,
                    error: error.message,
                });
            }

            res.status(500).json({
                success: false,
                error: 'Error al actualizar objetivo',
            });
        }
    }

    // ==========================================
    // HISTORIAL Y ESTADÍSTICAS
    // ==========================================

    async obtenerHistorialSemanal(req, res) {
        try {
            const { fecha_inicio } = req.query;

            // Si no se proporciona, usar lunes de esta semana
            const fechaInicio = fecha_inicio || this.obtenerLunesSemana();

            const historial = await hidratacionService.obtenerHistorialSemanal(
                req.user.id,
                fechaInicio
            );

            res.json({
                success: true,
                data: historial,
            });
        } catch (error) {
            console.error('Error obteniendo historial:', error);

            res.status(500).json({
                success: false,
                error: 'Error al obtener historial',
            });
        }
    }

    obtenerLunesSemana() {
        const hoy = new Date();
        const dia = hoy.getDay();
        const diff = hoy.getDate() - dia + (dia === 0 ? -6 : 1);
        return new Date(hoy.setDate(diff)).toISOString().split('T')[0];
    }

    async obtenerEstadisticas(req, res) {
        try {
            const { dias = 30 } = req.query;
            const estadisticas = await hidratacionService.obtenerEstadisticas(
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
    // RECORDATORIOS (RF-10)
    // ==========================================

    async configurarRecordatorios(req, res) {
        try {
            const config = await hidratacionService.configurarRecordatorios(
                req.user.id,
                req.body
            );

            res.json({
                success: true,
                mensaje: 'Recordatorios configurados',
                data: config,
            });
        } catch (error) {
            console.error('Error configurando recordatorios:', error);

            if (error.message.includes('intervalo')) {
                return res.status(400).json({
                    success: false,
                    error: error.message,
                });
            }

            res.status(500).json({
                success: false,
                error: 'Error al configurar recordatorios',
            });
        }
    }

    async obtenerConfiguracionRecordatorios(req, res) {
        try {
            const config = await hidratacionService.obtenerConfiguracionRecordatorios(
                req.user.id
            );

            res.json({
                success: true,
                data: config,
            });
        } catch (error) {
            console.error('Error obteniendo configuración:', error);

            res.status(500).json({
                success: false,
                error: 'Error al obtener configuración',
            });
        }
    }

    // ==========================================
    // RECOMENDACIONES PERSONALIZADAS
    // ==========================================

    async obtenerRecomendaciones(req, res) {
        try {
            const recomendaciones = await hidratacionService.generarRecomendacionesPersonalizadas(
                req.user.id
            );

            res.json({
                success: true,
                data: recomendaciones,
            });
        } catch (error) {
            console.error('Error obteniendo recomendaciones:', error);

            res.status(500).json({
                success: false,
                error: 'Error al obtener recomendaciones',
            });
        }
    }
}

export default new HidratacionController();