import { Router } from 'express';
import dashboardController from '../controllers/dashboard.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = Router();

// Todas las rutas requieren autenticación
router.use(authMiddleware);

// ==========================================
// DASHBOARD PRINCIPAL (RF-12)
// ==========================================

router.get(
    '/resumen',
    dashboardController.obtenerResumen.bind(dashboardController)
);

router.get(
    '/rapido',
    dashboardController.obtenerResumenRapido.bind(dashboardController)
);

/**
 * @route   GET /api/dashboard/completo
 * @desc    Obtener todo el dashboard en una sola llamada (optimización)
 * @access  Privado
 */
router.get(
    '/completo',
    dashboardController.obtenerDashboardCompleto.bind(dashboardController)
);

// ==========================================
// ESTADÍSTICAS Y TENDENCIAS
// ==========================================

router.get(
    '/estadisticas',
    dashboardController.obtenerEstadisticasCompletas.bind(dashboardController)
);

router.get(
    '/tendencias',
    dashboardController.obtenerTendencias.bind(dashboardController)
);

// ==========================================
// LOGROS
// ==========================================

router.get(
    '/logros',
    dashboardController.obtenerLogros.bind(dashboardController)
);

export default router;