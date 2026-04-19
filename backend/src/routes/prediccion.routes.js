// backend/src/routes/prediccion.routes.js
import { Router } from 'express';
import {
    predecirPeso,
    analizarTendencia,
    predecirRiesgoIMC,
    resumenGeneralIMC,
} from '../controllers/prediccion.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = Router();

// Todas las rutas requieren autenticación (RNF-04)
router.use(authMiddleware);

// ==========================================
// RUTAS DE PREDICCIÓN DE PESO (versión anterior)
// ==========================================

/**
 * GET /api/prediccion/:usuario_id
 * Predice el peso del usuario en N días (RF-11)
 * Query param: ?dias=30 (default: 30)
 */
router.get('/:usuario_id', predecirPeso);

/**
 * GET /api/prediccion/:usuario_id/tendencia
 * Analiza la tendencia general de peso del usuario
 */
router.get('/:usuario_id/tendencia', analizarTendencia);

// ==========================================
// RUTAS DE PREDICCIÓN IMC - KNIME (v2.0)
// ==========================================

/**
 * GET /api/prediccion/imc/resumen/general
 * Estadísticas generales del modelo KNIME (solo ADMINISTRADOR)
 * IMPORTANTE: esta ruta va ANTES de /imc/:usuario_id
 * para que Express no confunda "resumen" con un usuario_id
 */
router.get('/imc/resumen/general', resumenGeneralIMC);

/**
 * GET /api/prediccion/imc/:usuario_id
 * Retorna la predicción de riesgo IMC para un usuario
 * generada por KNIME Analytics Platform
 */
router.get('/imc/:usuario_id', predecirRiesgoIMC);

export default router;
