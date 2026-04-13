import { Router } from 'express';
import hidratacionController from '../controllers/hidratacion.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = Router();

// Todas las rutas requieren autenticación
router.use(authMiddleware);

// ==========================================
// REGISTROS DE HIDRATACIÓN (RF-09)
// ==========================================

/**
 * @route   POST /api/hidratacion/registros
 * @desc    Registrar consumo de agua
 * @access  Privado
 */
router.post(
    '/registros',
    hidratacionController.registrarConsumo.bind(hidratacionController)
);

/**
 * @route   POST /api/hidratacion/registros/rapido
 * @desc    Registro rápido (un vaso de agua)
 * @access  Privado
 * @body    { cantidad_ml: 250 } (opcional, default 250)
 */
router.post(
    '/registros/rapido',
    hidratacionController.registroRapido.bind(hidratacionController)
);

/**
 * @route   GET /api/hidratacion/progreso
 * @desc    Obtener progreso del día
 * @access  Privado
 * @query   fecha - Fecha a consultar (default: hoy)
 */
router.get(
    '/progreso',
    hidratacionController.obtenerProgresoDia.bind(hidratacionController)
);

/**
 * @route   PUT /api/hidratacion/registros/:registroId
 * @desc    Actualizar un registro de hidratación
 * @access  Privado
 */
router.put(
    '/registros/:registroId',
    hidratacionController.actualizarRegistro.bind(hidratacionController)
);

/**
 * @route   DELETE /api/hidratacion/registros/:registroId
 * @desc    Eliminar un registro de hidratación
 * @access  Privado
 */
router.delete(
    '/registros/:registroId',
    hidratacionController.eliminarRegistro.bind(hidratacionController)
);

// ==========================================
// OBJETIVOS (RF-09)
// ==========================================

/**
 * @route   POST /api/hidratacion/objetivo/calcular
 * @desc    Calcular objetivo de hidratación personalizado
 * @access  Privado
 */
router.post(
    '/objetivo/calcular',
    hidratacionController.calcularObjetivo.bind(hidratacionController)
);

/**
 * @route   GET /api/hidratacion/objetivo
 * @desc    Obtener objetivo actual
 * @access  Privado
 */
router.get(
    '/objetivo',
    hidratacionController.obtenerObjetivo.bind(hidratacionController)
);

/**
 * @route   PUT /api/hidratacion/objetivo
 * @desc    Actualizar objetivo manualmente
 * @access  Privado
 * @body    { objetivo_ml: 2500 }
 */
router.put(
    '/objetivo',
    hidratacionController.actualizarObjetivo.bind(hidratacionController)
);

// ==========================================
// HISTORIAL Y ESTADÍSTICAS
// ==========================================

/**
 * @route   GET /api/hidratacion/historial/semanal
 * @desc    Obtener historial de la semana
 * @access  Privado
 * @query   fecha_inicio - Lunes de la semana (default: semana actual)
 */
router.get(
    '/historial/semanal',
    hidratacionController.obtenerHistorialSemanal.bind(hidratacionController)
);

/**
 * @route   GET /api/hidratacion/estadisticas
 * @desc    Obtener estadísticas de hidratación
 * @access  Privado
 * @query   dias - Período en días (default: 30)
 */
router.get(
    '/estadisticas',
    hidratacionController.obtenerEstadisticas.bind(hidratacionController)
);

// ==========================================
// RECORDATORIOS (RF-10)
// ==========================================

/**
 * @route   GET /api/hidratacion/recordatorios/config
 * @desc    Obtener configuración de recordatorios
 * @access  Privado
 */
router.get(
    '/recordatorios/config',
    hidratacionController.obtenerConfiguracionRecordatorios.bind(hidratacionController)
);

/**
 * @route   PUT /api/hidratacion/recordatorios/config
 * @desc    Configurar recordatorios
 * @access  Privado
 * @body    { activo, hora_inicio, hora_fin, intervalo_minutos, dias_semana }
 */
router.put(
    '/recordatorios/config',
    hidratacionController.configurarRecordatorios.bind(hidratacionController)
);

// ==========================================
// RECOMENDACIONES
// ==========================================

/**
 * @route   GET /api/hidratacion/recomendaciones
 * @desc    Obtener recomendaciones personalizadas
 * @access  Privado
 */
router.get(
    '/recomendaciones',
    hidratacionController.obtenerRecomendaciones.bind(hidratacionController)
);

export default router;