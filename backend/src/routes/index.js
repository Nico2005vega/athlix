import { Router } from 'express';
import authRoutes from './auth.routes.js';
import usuariosRoutes from './usuarios.routes.js';
import rutinasRoutes from './rutinas.routes.js';
import nutricionRoutes from './nutricion.routes.js';
import hidratacionRoutes from './hidratacion.routes.js';
import dashboardRoutes from './dashboard.routes.js';
import prediccionRoutes from './prediccion.routes.js';
import adminRoutes from './admin.routes.js';
import { auditMiddleware } from '../middlewares/audit.middleware.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { generalLimiter, loginLimiter, registerLimiter, authenticatedLimiter } from '../middlewares/rateLimit.middleware.js';

const router = Router();

router.get('/health', (req, res) => {
    res.json({ success: true, mensaje: 'API Athlix funcionando correctamente', version: '1.0.0', timestamp: new Date().toISOString() });
});

// Rutas públicas — SIN auth ni auditoría
router.use('/auth/login', loginLimiter);
router.use('/auth/registro', registerLimiter);
router.use('/auth', generalLimiter, authRoutes);

// ✅ authMiddleware setea req.user → auditMiddleware lo lee correctamente
router.use('/usuarios', authenticatedLimiter, authMiddleware, auditMiddleware, usuariosRoutes);
router.use('/rutinas', authenticatedLimiter, authMiddleware, auditMiddleware, rutinasRoutes);
router.use('/nutricion', authenticatedLimiter, authMiddleware, auditMiddleware, nutricionRoutes);
router.use('/hidratacion', authenticatedLimiter, authMiddleware, auditMiddleware, hidratacionRoutes);
router.use('/dashboard', authenticatedLimiter, authMiddleware, auditMiddleware, dashboardRoutes);
router.use('/prediccion', authenticatedLimiter, authMiddleware, auditMiddleware, prediccionRoutes);
router.use('/admin', authenticatedLimiter, authMiddleware, auditMiddleware, adminRoutes);

router.get('/endpoints', (req, res) => {
    res.json({
        success: true, version: '1.0.0',
        endpoints: {
            auth: { 'POST /api/auth/registro': 'Registrar nuevo usuario', 'POST /api/auth/login': 'Iniciar sesión', 'POST /api/auth/refresh': 'Renovar tokens', 'POST /api/auth/logout': 'Cerrar sesión', 'PUT /api/auth/cambiar-password': 'Cambiar contraseña' },
            usuarios: { 'GET /api/usuarios/perfil': 'Obtener perfil', 'PUT /api/usuarios/perfil': 'Actualizar perfil', 'POST /api/usuarios/biometricos': 'Registrar datos biométricos', 'GET /api/usuarios/biometricos': 'Obtener biométricos actuales', 'GET /api/usuarios/biometricos/historial': 'Historial biométrico' },
            rutinas: { 'POST /api/rutinas/generar': 'Generar rutina personalizada', 'GET /api/rutinas/activa': 'Obtener rutina activa', 'POST /api/rutinas/entrenamientos': 'Registrar entrenamiento', 'GET /api/rutinas/ejercicios/buscar': 'Buscar ejercicios' },
            nutricion: { 'POST /api/nutricion/registros': 'Registrar alimento', 'GET /api/nutricion/registros': 'Obtener registros del día', 'GET /api/nutricion/alimentos/buscar': 'Buscar alimentos', 'POST /api/nutricion/macros/calcular': 'Calcular objetivos de macros' },
            hidratacion: { 'POST /api/hidratacion/registros': 'Registrar consumo de agua', 'POST /api/hidratacion/registros/rapido': 'Registro rápido', 'GET /api/hidratacion/progreso': 'Obtener progreso del día', 'PUT /api/hidratacion/recordatorios/config': 'Configurar recordatorios' },
            dashboard: { 'GET /api/dashboard/resumen': 'Resumen completo del día', 'GET /api/dashboard/estadisticas': 'Estadísticas completas', 'GET /api/dashboard/tendencias': 'Análisis de tendencias' },
            prediccion: { 'GET /api/prediccion/:usuario_id': 'Predecir peso en N días (RF-11)', 'GET /api/prediccion/:usuario_id/tendencia': 'Análisis de tendencia de peso' },
            admin: { 'GET /api/admin/usuarios': 'Listar usuarios (solo admin)', 'PUT /api/admin/usuarios/:id/rol': 'Cambiar rol', 'DELETE /api/admin/usuarios/:id': 'Eliminar usuario', 'GET /api/admin/sistema/stats': 'Estadísticas del sistema', 'GET /api/admin/sistema/salud': 'Health del sistema', 'GET /api/admin/logs': 'Logs de auditoría' },
        },
    });
});

router.use((req, res) => {
    res.status(404).json({ success: false, error: 'Endpoint no encontrado', path: req.originalUrl, method: req.method, sugerencia: 'Consulta GET /api/endpoints para ver los endpoints disponibles' });
});

export default router;