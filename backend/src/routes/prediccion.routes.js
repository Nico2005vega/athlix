// backend/src/routes/prediccion.routes.js
import { Router } from 'express';
import { predecirPeso, analizarTendencia } from '../controllers/prediccion.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = Router();

// Todas las rutas requieren autenticación (RNF-04)
router.use(authMiddleware);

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

export default router;
