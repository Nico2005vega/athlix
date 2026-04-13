import { Router } from 'express';
import rutinasController from '../controllers/rutinas.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validacion.middleware.js';
import { externalAPILimiter } from '../middlewares/rateLimit.middleware.js';
import {
    generarRutinaSchema,
    registrarEntrenamientoSchema,
    registrarSerieSchema
} from '../models/rutina.model.js';

const router = Router();

// Todas las rutas requieren autenticación
router.use(authMiddleware);

// ==========================================
// RUTINAS (RF-04)
// ==========================================

/**
 * @route   POST /api/rutinas/generar
 * @desc    Generar nueva rutina personalizada
 * @access  Privado
 */
router.post(
    '/generar',
    validate(generarRutinaSchema),
    rutinasController.generarRutina.bind(rutinasController)
);

/**
 * @route   GET /api/rutinas/activa
 * @desc    Obtener rutina activa del usuario
 * @access  Privado
 */
router.get(
    '/activa',
    rutinasController.obtenerRutinaActiva.bind(rutinasController)
);

/**
 * @route   GET /api/rutinas/sesiones/:sesionId
 * @desc    Obtener detalle de una sesión específica
 * @access  Privado
 */
router.get(
    '/sesiones/:sesionId',
    rutinasController.obtenerSesion.bind(rutinasController)
);

// ==========================================
// ENTRENAMIENTOS (RF-05)
// ==========================================

/**
 * @route   POST /api/rutinas/entrenamientos
 * @desc    Registrar entrenamiento completado
 * @access  Privado
 */
router.post(
    '/entrenamientos',
    validate(registrarEntrenamientoSchema),
    rutinasController.registrarEntrenamiento.bind(rutinasController)
);

/**
 * @route   POST /api/rutinas/entrenamientos/:entrenamientoId/series
 * @desc    Registrar una serie de un ejercicio
 * @access  Privado
 */
router.post(
    '/entrenamientos/:entrenamientoId/series',
    validate(registrarSerieSchema),
    rutinasController.registrarSerie.bind(rutinasController)
);

/**
 * @route   POST /api/rutinas/entrenamientos/:entrenamientoId/series/batch
 * @desc    Registrar múltiples series de una vez
 * @access  Privado
 */
router.post(
    '/entrenamientos/:entrenamientoId/series/batch',
    rutinasController.registrarSeriesCompletas.bind(rutinasController)
);

// ==========================================
// ESTADÍSTICAS (RF-12)
// ==========================================

/**
 * @route   GET /api/rutinas/estadisticas
 * @desc    Obtener estadísticas de entrenamientos
 * @access  Privado
 * @query   dias - Período en días (default: 30)
 */
router.get(
    '/estadisticas',
    rutinasController.obtenerEstadisticas.bind(rutinasController)
);

// ==========================================
// EJERCICIOS (API Externa)
// ==========================================

/**
 * @route   GET /api/rutinas/ejercicios/buscar
 * @desc    Buscar ejercicios
 * @access  Privado
 * @query   nombre - Buscar por nombre
 * @query   grupo - Buscar por grupo muscular
 * @query   equipamiento - Filtrar por equipamiento (separado por comas)
 */
router.get(
    '/ejercicios/buscar',
    externalAPILimiter,
    rutinasController.buscarEjercicios.bind(rutinasController)
);

/**
 * @route   GET /api/rutinas/ejercicios/:ejercicioId
 * @desc    Obtener detalle de un ejercicio
 * @access  Privado
 */
router.get(
    '/ejercicios/:ejercicioId',
    externalAPILimiter,
    rutinasController.obtenerEjercicio.bind(rutinasController)
);

/**
 * @route   GET /api/rutinas/ejercicios/api/estado
 * @desc    Verificar estado del circuit breaker de la API
 * @access  Privado
 */
router.get(
    '/ejercicios/api/estado',
    rutinasController.estadoAPI.bind(rutinasController)
);

export default router;