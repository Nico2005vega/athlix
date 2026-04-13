// backend/src/routes/admin.routes.js
import { Router } from 'express';
import adminController from '../controllers/admin.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { esAdmin } from '../middlewares/roles.middleware.js';

const router = Router();

// Todas las rutas requieren autenticación + rol ADMINISTRADOR
router.use(authMiddleware);
router.use(esAdmin);

// ==========================================
// GESTIÓN DE USUARIOS
// ==========================================

/** GET /api/admin/usuarios — Listar todos los usuarios */
router.get('/usuarios', adminController.listarUsuarios.bind(adminController));

/** GET /api/admin/usuarios/:id — Detalle de un usuario */
router.get('/usuarios/:id', adminController.obtenerUsuario.bind(adminController));

/** PUT /api/admin/usuarios/:id/rol — Cambiar rol de un usuario */
router.put('/usuarios/:id/rol', adminController.cambiarRol.bind(adminController));

/** PUT /api/admin/usuarios/:id/estado — Activar / desactivar usuario */
router.put('/usuarios/:id/estado', adminController.cambiarEstado.bind(adminController));

/** DELETE /api/admin/usuarios/:id — Eliminar usuario */
router.delete('/usuarios/:id', adminController.eliminarUsuario.bind(adminController));

// ==========================================
// MONITOREO DEL SISTEMA
// ==========================================

/** GET /api/admin/sistema/stats — Estadísticas generales */
router.get('/sistema/stats', adminController.obtenerStats.bind(adminController));

/** GET /api/admin/sistema/salud — Health del sistema */
router.get('/sistema/salud', adminController.obtenerSalud.bind(adminController));

// ==========================================
// LOGS Y AUDITORÍA
// ==========================================

/** GET /api/admin/logs — Logs de actividad paginados */
router.get('/logs', adminController.obtenerLogs.bind(adminController));

/** GET /api/admin/logs/errores — Solo errores recientes */
router.get('/logs/errores', adminController.obtenerErrores.bind(adminController));

export default router;