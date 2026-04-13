import dashboardRepository from '../repositories/dashboard.repository.js';
import biometricoService from '../services/biometrico.service.js';
import rutinasService from '../services/rutinas.service.js';
import nutricionService from '../services/nutricion.service.js';
import hidratacionService from '../services/hidratacion.service.js';

class DashboardController {
    // ==========================================
    // RESUMEN PRINCIPAL (RF-12)
    // ==========================================

    async obtenerResumen(req, res) {
        try {
            const { fecha } = req.query;
            const fechaConsulta = fecha || new Date().toISOString().split('T')[0];

            const resumen = await dashboardRepository.obtenerResumenDashboard(
                req.user.id,
                fechaConsulta
            );

            const progreso = this.calcularProgresoDia(resumen);

            res.json({
                success: true,
                data: { fecha: fechaConsulta, ...resumen, progreso },
            });
        } catch (error) {
            console.error('Error obteniendo resumen:', error);
            res.status(500).json({ success: false, error: 'Error al obtener resumen del dashboard' });
        }
    }

    calcularProgresoDia(resumen) {
        const { nutricion, hidratacion, objetivos, entrenamiento } = resumen;
        return {
            calorias: {
                actual: nutricion?.calorias || 0,
                objetivo: objetivos?.calorias_objetivo || 2000,
                porcentaje: objetivos?.calorias_objetivo
                    ? Math.round((nutricion?.calorias || 0) / objetivos.calorias_objetivo * 100)
                    : 0,
            },
            proteinas: {
                actual: nutricion?.proteinas || 0,
                objetivo: objetivos?.proteinas_objetivo || 150,
                porcentaje: objetivos?.proteinas_objetivo
                    ? Math.round((nutricion?.proteinas || 0) / objetivos.proteinas_objetivo * 100)
                    : 0,
            },
            hidratacion: {
                actual: hidratacion?.total_ml || 0,
                objetivo: hidratacion?.objetivo_diario_ml || 2000,
                porcentaje: hidratacion?.objetivo_diario_ml
                    ? Math.round((hidratacion?.total_ml || 0) / hidratacion.objetivo_diario_ml * 100)
                    : 0,
            },
            entrenamiento: {
                completado: !!entrenamiento,
                duracion: entrenamiento?.duracion_real || 0,
                calorias_quemadas: entrenamiento?.calorias_quemadas || 0,
            },
        };
    }

    // ==========================================
    // ESTADÍSTICAS DETALLADAS
    // ==========================================

    async obtenerEstadisticasCompletas(req, res) {
        try {
            const { dias = 30 } = req.query;
            const periodo = parseInt(dias);

            const [biometrico, entrenamientos, nutricion, hidratacion, progresoMensual] =
                await Promise.all([
                    biometricoService.obtenerEstadisticas(req.user.id, periodo),
                    rutinasService.obtenerEstadisticas(req.user.id, periodo),
                    nutricionService.obtenerEstadisticas(req.user.id, periodo),
                    hidratacionService.obtenerEstadisticas(req.user.id, periodo),
                    dashboardRepository.obtenerProgresoMensual(req.user.id),
                ]);

            res.json({
                success: true,
                data: { periodo_dias: periodo, biometrico, entrenamientos, nutricion, hidratacion, progreso_mensual: progresoMensual },
            });
        } catch (error) {
            console.error('Error obteniendo estadísticas:', error);
            res.status(500).json({ success: false, error: 'Error al obtener estadísticas' });
        }
    }

    // ==========================================
    // TENDENCIAS
    // ==========================================

    async obtenerTendencias(req, res) {
        try {
            const { dias = 30 } = req.query;
            const periodo = parseInt(dias);

            const historialBiometrico = await biometricoService.obtenerHistorial(req.user.id, periodo);
            const tendenciaNutricion = await nutricionService.obtenerEstadisticas(req.user.id, periodo);

            // Obtener estadísticas de entrenamientos para consistencia
            const statsEntrenamientos = await rutinasService.obtenerEstadisticas(req.user.id, periodo);

            const tendencias = {
                peso: this.calcularTendencia(historialBiometrico.registros, 'peso'),
                calorias: this.analizarTendenciaCalorias(tendenciaNutricion.tendencia),
                entrenamiento: this.calcularConsistenciaEntrenamiento(statsEntrenamientos, periodo),
            };

            res.json({
                success: true,
                data: {
                    periodo_dias: periodo,
                    historial_peso: historialBiometrico,
                    tendencia_nutricion: tendenciaNutricion.tendencia,
                    analisis: tendencias,
                },
            });
        } catch (error) {
            console.error('Error obteniendo tendencias:', error);
            res.status(500).json({ success: false, error: 'Error al obtener tendencias' });
        }
    }

    calcularTendencia(registros, campo) {
        if (!registros || registros.length < 2) {
            return { direccion: 'INSUFICIENTE', cambio: 0 };
        }
        const primero = registros[registros.length - 1][campo];
        const ultimo = registros[0][campo];
        const cambio = ultimo - primero;

        return {
            direccion: cambio > 0.1 ? 'SUBIENDO' : cambio < -0.1 ? 'BAJANDO' : 'ESTABLE',
            cambio: Math.round(cambio * 100) / 100,
            porcentaje: Math.round((cambio / primero) * 1000) / 10,
            valor_inicial: primero,
            valor_actual: ultimo,
        };
    }

    analizarTendenciaCalorias(tendencia) {
        if (!tendencia || tendencia.length < 7) {
            return { consistencia: 'INSUFICIENTE' };
        }
        const diasConRegistro = tendencia.filter(d => d.calorias > 0).length;
        const promedio = tendencia.reduce((sum, d) => sum + d.calorias, 0) / tendencia.length;

        return {
            dias_registrados: diasConRegistro,
            promedio_calorias: Math.round(promedio),
            consistencia: diasConRegistro >= tendencia.length * 0.7 ? 'BUENA' : 'MEJORAR',
        };
    }

    /**
     * ✅ FIX RF-12: Calcula la consistencia de entrenamiento real
     * usando los datos de entrenamientos_completados del período.
     */
    calcularConsistenciaEntrenamiento(stats, periodo) {
        if (!stats) {
            return { nivel: 'SIN_DATOS', mensaje: 'No hay datos de entrenamiento en este período.' };
        }

        const diasEntrenados = parseInt(stats.dias_entrenados) || 0;
        const minutosTotales = parseInt(stats.minutos_totales) || 0;
        const rpePromedio = parseFloat(stats.rpe_promedio) || 0;
        const caloriasTotal = parseInt(stats.calorias_totales) || 0;

        // Porcentaje de días entrenados sobre el período
        const porcentajeDias = Math.round((diasEntrenados / periodo) * 100);

        // Clasificar nivel de consistencia
        let nivel, mensaje;
        if (porcentajeDias >= 70) {
            nivel = 'EXCELENTE';
            mensaje = `Entrenaste el ${porcentajeDias}% de los días. ¡Consistencia sobresaliente!`;
        } else if (porcentajeDias >= 50) {
            nivel = 'BUENA';
            mensaje = `Entrenaste el ${porcentajeDias}% de los días. Buen ritmo, sigue así.`;
        } else if (porcentajeDias >= 30) {
            nivel = 'REGULAR';
            mensaje = `Entrenaste el ${porcentajeDias}% de los días. Puedes mejorar la frecuencia.`;
        } else if (diasEntrenados > 0) {
            nivel = 'BAJA';
            mensaje = `Solo entrenaste ${diasEntrenados} día(s) en ${periodo} días. Intenta ser más constante.`;
        } else {
            nivel = 'SIN_ACTIVIDAD';
            mensaje = `No hay entrenamientos registrados en los últimos ${periodo} días.`;
        }

        return {
            nivel,
            mensaje,
            dias_entrenados: diasEntrenados,
            porcentaje_dias: porcentajeDias,
            minutos_totales: minutosTotales,
            promedio_min_sesion: diasEntrenados > 0 ? Math.round(minutosTotales / diasEntrenados) : 0,
            rpe_promedio: rpePromedio ? Math.round(rpePromedio * 10) / 10 : null,
            calorias_quemadas: caloriasTotal,
        };
    }

    async obtenerDashboardCompleto(req, res) {
        try {
            const fecha = new Date().toISOString().split('T')[0];

            const [resumen, estadisticas, logros] = await Promise.all([
                dashboardRepository.obtenerResumenDashboard(req.user.id, fecha),
                dashboardRepository.obtenerProgresoMensual(req.user.id),
                dashboardRepository.obtenerLogrosRecientes(req.user.id, 5),
            ]);

            res.json({
                success: true,
                data: {
                    fecha,
                    resumen,
                    progreso: this.calcularProgresoDia(resumen),
                    progreso_mensual: estadisticas,
                    logros,
                },
            });
        } catch (error) {
            console.error('Error obteniendo dashboard completo:', error);
            res.status(500).json({ success: false, error: 'Error al obtener dashboard' });
        }
    }

    // ==========================================
    // LOGROS
    // ==========================================

    async obtenerLogros(req, res) {
        try {
            const { limite = 10 } = req.query;
            const logros = await dashboardRepository.obtenerLogrosRecientes(req.user.id, parseInt(limite));
            res.json({ success: true, data: logros });
        } catch (error) {
            console.error('Error obteniendo logros:', error);
            res.status(500).json({ success: false, error: 'Error al obtener logros' });
        }
    }

    // ==========================================
    // RESUMEN RÁPIDO (Widget)
    // ==========================================

    async obtenerResumenRapido(req, res) {
        try {
            const fecha = new Date().toISOString().split('T')[0];

            let nutricion = {
                resumen: { calorias_totales: 0 },
                progreso: { calorias: { objetivo: 2000 } },
            };

            try {
                nutricion = await nutricionService.obtenerResumenDia(req.user.id, fecha);
            } catch (err) {
                console.warn('No se pudo obtener resumen nutricional:', err.message);
            }

            const [hidratacion, entrenamiento] = await Promise.all([
                hidratacionService.obtenerProgresoDia(req.user.id, fecha),
                rutinasService.obtenerRutinaActiva(req.user.id),
            ]);

            const proximaSesion = entrenamiento?.sesiones?.find(
                s => s.dia_semana === new Date().getDay() || s.dia_semana === (new Date().getDay() % 7) + 1
            );

            res.json({
                success: true,
                data: {
                    calorias: {
                        consumidas: nutricion.resumen?.calorias_totales || 0,
                        objetivo: nutricion.progreso?.calorias?.objetivo || 2000,
                    },
                    agua: {
                        consumida_ml: hidratacion.consumido_ml || 0,
                        objetivo_ml: hidratacion.objetivo_diario_ml || 2000,
                        vasos: hidratacion.vasos,
                    },
                    entrenamiento_hoy: proximaSesion
                        ? { nombre: proximaSesion.nombre_sesion, duracion: proximaSesion.duracion_estimada }
                        : null,
                },
            });
        } catch (error) {
            console.error('Error obteniendo resumen rápido:', error);
            res.status(500).json({ success: false, error: 'Error al obtener resumen' });
        }
    }


}

export default new DashboardController();