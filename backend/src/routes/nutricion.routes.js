import { Router } from 'express';
import nutricionController from '../controllers/nutricion.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validacion.middleware.js';
import { externalAPILimiter } from '../middlewares/rateLimit.middleware.js';
import {
    registrarAlimentoSchema,
    buscarAlimentoSchema,
    calcularMacrosSchema
} from '../models/nutricion.model.js';

const router = Router();

// Todas las rutas requieren autenticación
router.use(authMiddleware);

// ==========================================
// REGISTROS ALIMENTARIOS (RF-07)
// ==========================================

/**
 * @route   POST /api/nutricion/registros
 * @desc    Registrar alimento consumido
 * @access  Privado
 */
router.post(
    '/registros',
    validate(registrarAlimentoSchema),
    nutricionController.registrarAlimento.bind(nutricionController)
);

/**
 * @route   GET /api/nutricion/registros
 * @desc    Obtener registros del día
 * @access  Privado
 * @query   fecha - Fecha a consultar (default: hoy)
 */
router.get(
    '/registros',
    nutricionController.obtenerRegistrosDia.bind(nutricionController)
);

/**
 * @route   PUT /api/nutricion/registros/:registroId
 * @desc    Actualizar un registro alimentario
 * @access  Privado
 */
router.put(
    '/registros/:registroId',
    nutricionController.actualizarRegistro.bind(nutricionController)
);

/**
 * @route   DELETE /api/nutricion/registros/:registroId
 * @desc    Eliminar un registro alimentario
 * @access  Privado
 */
router.delete(
    '/registros/:registroId',
    nutricionController.eliminarRegistro.bind(nutricionController)
);

// ==========================================
// BÚSQUEDA DE ALIMENTOS
// ==========================================

/**
 * @route   GET /api/nutricion/alimentos/buscar
 * @desc    Buscar alimentos (caché + API externa)
 * @access  Privado
 * @query   q - Término de búsqueda (mínimo 2 caracteres)
 * @query   cantidad - Número de resultados (default: 10)
 */
router.get(
    '/alimentos/buscar',
    externalAPILimiter,
    nutricionController.buscarAlimentos.bind(nutricionController)
);

// ==========================================
// OBJETIVOS DE MACROS (RF-08)
// ==========================================

/**
 * @route   POST /api/nutricion/macros/calcular
 * @desc    Calcular objetivos de macronutrientes
 * @access  Privado
 * @body    { objetivo: 'PERDER_GRASA' | 'GANAR_MUSCULO' | 'MANTENIMIENTO' }
 */
router.post(
    '/macros/calcular',
    validate(calcularMacrosSchema),
    nutricionController.calcularMacros.bind(nutricionController)
);

/**
 * @route   GET /api/nutricion/macros/objetivos
 * @desc    Obtener objetivos de macros actuales
 * @access  Privado
 */
router.get(
    '/macros/objetivos',
    nutricionController.obtenerObjetivos.bind(nutricionController)
);

// ==========================================
// RESÚMENES
// ==========================================

/**
 * @route   GET /api/nutricion/resumen/semanal
 * @desc    Obtener resumen semanal de nutrición
 * @access  Privado
 * @query   fecha_inicio - Inicio de semana (default: lunes actual)
 */
router.get(
    '/resumen/semanal',
    nutricionController.obtenerResumenSemanal.bind(nutricionController)
);

/**
 * @route   GET /api/nutricion/sugerencias
 * @desc    Obtener sugerencias de alimentos según progreso
 * @access  Privado
 * @query   tipo_comida - DESAYUNO, ALMUERZO, CENA, etc.
 */
router.get(
    '/sugerencias',
    nutricionController.obtenerSugerencias.bind(nutricionController)
);

// ==========================================
// ALIMENTOS FAVORITOS
// ==========================================

/**
 * @route   GET /api/nutricion/favoritos
 * @desc    Obtener alimentos favoritos
 * @access  Privado
 */
router.get(
    '/favoritos',
    nutricionController.obtenerFavoritos.bind(nutricionController)
);

/**
 * @route   POST /api/nutricion/favoritos
 * @desc    Agregar alimento a favoritos
 * @access  Privado
 */
router.post(
    '/favoritos',
    nutricionController.agregarFavorito.bind(nutricionController)
);

/**
 * @route   DELETE /api/nutricion/favoritos/:favoritoId
 * @desc    Eliminar alimento de favoritos
 * @access  Privado
 */
router.delete(
    '/favoritos/:favoritoId',
    nutricionController.eliminarFavorito.bind(nutricionController)
);

// ==========================================
// ESTADÍSTICAS (RF-12)
// ==========================================

/**
 * @route   GET /api/nutricion/estadisticas
 * @desc    Obtener estadísticas nutricionales
 * @access  Privado
 * @query   dias - Período en días (default: 30)
 */
router.get(
    '/estadisticas',
    nutricionController.obtenerEstadisticas.bind(nutricionController)
);

export default router;