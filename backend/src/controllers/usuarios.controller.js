import usuarioRepository from '../repositories/usuario.repository.js';
import biometricoService from '../services/biometrico.service.js';

class UsuariosController {
    // ==========================================
    // OBTENER PERFIL
    // ==========================================

    async obtenerPerfil(req, res) {
        try {
            const usuario = await usuarioRepository.buscarPorId(req.user.id);

            if (!usuario) {
                return res.status(404).json({
                    success: false,
                    error: 'Usuario no encontrado',
                });
            }

            res.json({
                success: true,
                data: usuario,
            });
        } catch (error) {
            console.error('Error obteniendo perfil:', error);

            res.status(500).json({
                success: false,
                error: 'Error al obtener perfil',
            });
        }
    }

    // ==========================================
    // ACTUALIZAR PERFIL
    // ==========================================

    async actualizarPerfil(req, res) {
        try {
            // ✅ Extraer solo los campos permitidos
            const {
                nombre,
                apellido,
                fecha_nacimiento,
                genero,
                nivel_actividad,
                objetivo_peso,
                objetivo_calorias,
            } = req.body;

            // ✅ Solo incluir los que vienen definidos
            const datosActualizar = {
                ...(nombre !== undefined && { nombre }),
                ...(apellido !== undefined && { apellido }),
                ...(fecha_nacimiento !== undefined && { fecha_nacimiento }),
                ...(genero !== undefined && { genero }),
                ...(nivel_actividad !== undefined && { nivel_actividad }),
                ...(objetivo_peso !== undefined && { objetivo_peso }),
                ...(objetivo_calorias !== undefined && { objetivo_calorias }),
            };

            console.log('📝 Datos a actualizar:', datosActualizar); // ← temporal para debug

            const usuario = await usuarioRepository.actualizarPerfil(
                req.user.id,
                datosActualizar
            );

            res.json({
                success: true,
                mensaje: 'Perfil actualizado correctamente',
                data: usuario,
            });
        } catch (error) {
            console.error('Error actualizando perfil:', error);
            res.status(500).json({
                success: false,
                error: 'Error al actualizar perfil',
            });
        }
    }

    // ==========================================
    // DATOS BIOMÉTRICOS (RF-01, RF-03)
    // ==========================================

    async registrarBiometricos(req, res) {
        try {
            const resultado = await biometricoService.registrarDatosBiometricos(
                req.user.id,
                req.body
            );

            res.status(201).json({
                success: true,
                mensaje: 'Datos biométricos registrados',
                data: resultado,
            });
        } catch (error) {
            console.error('Error registrando biométricos:', error);

            res.status(500).json({
                success: false,
                error: 'Error al registrar datos biométricos',
                detalle: process.env.NODE_ENV === 'development' ? error.message : undefined,
            });
        }
    }

    async obtenerBiometricosActuales(req, res) {
        try {
            const biometrico = await biometricoService.obtenerUltimoRegistro(req.user.id);

            if (!biometrico) {
                return res.status(404).json({
                    success: false,
                    error: 'No hay datos biométricos registrados',
                    mensaje: 'Registra tu peso y altura para comenzar',
                });
            }

            // Agregar análisis
            const usuario = await usuarioRepository.buscarPorId(req.user.id);
            const rangoPeso = biometricoService.calcularRangoPesoSaludable(biometrico.altura);
            const clasificacionIMC = biometricoService.clasificarIMC(biometrico.imc);

            res.json({
                success: true,
                data: {
                    ...biometrico,
                    analisis: {
                        clasificacion_imc: clasificacionIMC,
                        rango_peso_saludable: rangoPeso,
                        peso_ideal: biometricoService.calcularPesoIdeal(biometrico.altura, usuario.genero),
                    },
                },
            });
        } catch (error) {
            console.error('Error obteniendo biométricos:', error);

            res.status(500).json({
                success: false,
                error: 'Error al obtener datos biométricos',
            });
        }
    }

    async obtenerHistorialBiometricos(req, res) {
        try {
            const { limite = 30 } = req.query;
            const historial = await biometricoService.obtenerHistorial(
                req.user.id,
                parseInt(limite)
            );

            res.json({
                success: true,
                data: historial,
            });
        } catch (error) {
            console.error('Error obteniendo historial:', error);

            res.status(500).json({
                success: false,
                error: 'Error al obtener historial biométrico',
            });
        }
    }

    async obtenerEstadisticasBiometricos(req, res) {
        try {
            const { dias = 30 } = req.query;
            const estadisticas = await biometricoService.obtenerEstadisticas(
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
    // CONFIGURACIÓN DE PREFERENCIAS
    // ==========================================

    async actualizarPreferencias(req, res) {
        try {
            const { unidad_sistema, idioma_preferido, notificaciones_activas } = req.body;

            const usuario = await usuarioRepository.actualizarPerfil(req.user.id, {
                unidad_sistema,
                idioma_preferido,
                notificaciones_activas,
            });

            res.json({
                success: true,
                mensaje: 'Preferencias actualizadas',
                data: {
                    unidad_sistema: usuario.unidad_sistema,
                    idioma_preferido: usuario.idioma_preferido,
                    notificaciones_activas: usuario.notificaciones_activas,
                },
            });
        } catch (error) {
            console.error('Error actualizando preferencias:', error);

            res.status(500).json({
                success: false,
                error: 'Error al actualizar preferencias',
            });
        }
    }

    // ==========================================
    // CALCULAR OBJETIVOS
    // ==========================================

    async calcularObjetivos(req, res) {
        try {
            const { objetivo } = req.body; // PERDER_GRASA, GANAR_MUSCULO, MANTENIMIENTO

            const biometrico = await biometricoService.obtenerUltimoRegistro(req.user.id);

            if (!biometrico) {
                return res.status(400).json({
                    success: false,
                    error: 'Registra tus datos biométricos primero',
                });
            }

            const caloriasObjetivo = biometricoService.calcularCaloriasObjetivo(
                biometrico.tdee,
                objetivo
            );

            // Si tiene peso objetivo, calcular tiempo estimado
            const usuario = await usuarioRepository.buscarPorId(req.user.id);
            let tiempoEstimado = null;

            if (usuario.objetivo_peso) {
                tiempoEstimado = biometricoService.estimarTiempoObjetivo(
                    biometrico.peso,
                    usuario.objetivo_peso
                );
            }

            res.json({
                success: true,
                data: {
                    tdee: biometrico.tdee,
                    calorias_objetivo: caloriasObjetivo,
                    diferencia: caloriasObjetivo - biometrico.tdee,
                    tipo_objetivo: objetivo,
                    tiempo_estimado: tiempoEstimado,
                },
            });
        } catch (error) {
            console.error('Error calculando objetivos:', error);

            res.status(500).json({
                success: false,
                error: 'Error al calcular objetivos',
            });
        }
    }
}

export default new UsuariosController();