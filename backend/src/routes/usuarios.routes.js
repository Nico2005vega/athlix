import { Router } from 'express';
import usuariosController from '../controllers/usuarios.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validacion.middleware.js';
import { biometricoSchema, actualizarPerfilSchema } from '../models/usuario.model.js';

const router = Router();

// Todas las rutas requieren autenticación
router.use(authMiddleware);

// ==========================================
// PERFIL DE USUARIO
// ==========================================

/**
 * @route   GET /api/usuarios/perfil
 * @desc    Obtener perfil completo del usuario
 * @access  Privado
 */
router.get(
    '/perfil',
    usuariosController.obtenerPerfil.bind(usuariosController)
);

/**
 * @route   PUT /api/usuarios/perfil
 * @desc    Actualizar datos del perfil
 * @access  Privado
 */
router.put(
    '/perfil',
    validate(actualizarPerfilSchema),
    usuariosController.actualizarPerfil.bind(usuariosController)
);

/**
 * @route   PUT /api/usuarios/preferencias
 * @desc    Actualizar preferencias (unidades, idioma, notificaciones)
 * @access  Privado
 */
router.put(
    '/preferencias',
    usuariosController.actualizarPreferencias.bind(usuariosController)
);

// ==========================================
// DATOS BIOMÉTRICOS (RF-01, RF-03)
// ==========================================

/**
 * @route   POST /api/usuarios/biometricos
 * @desc    Registrar nuevos datos biométricos
 * @access  Privado
 */
router.post(
    '/biometricos',
    validate(biometricoSchema),
    usuariosController.registrarBiometricos.bind(usuariosController)
);

/**
 * @route   GET /api/usuarios/biometricos
 * @desc    Obtener datos biométricos actuales
 * @access  Privado
 */
router.get(
    '/biometricos',
    usuariosController.obtenerBiometricosActuales.bind(usuariosController)
);

/**
 * @route   GET /api/usuarios/biometricos/historial
 * @desc    Obtener historial de datos biométricos
 * @access  Privado
 * @query   limite - Número de registros (default: 30)
 */
router.get(
    '/biometricos/historial',
    usuariosController.obtenerHistorialBiometricos.bind(usuariosController)
);

/**
 * @route   GET /api/usuarios/biometricos/estadisticas
 * @desc    Obtener estadísticas de evolución
 * @access  Privado
 * @query   dias - Período en días (default: 30)
 */
router.get(
    '/biometricos/estadisticas',
    usuariosController.obtenerEstadisticasBiometricos.bind(usuariosController)
);

// ==========================================
// OBJETIVOS
// ==========================================

/**
 * @route   POST /api/usuarios/objetivos/calcular
 * @desc    Calcular objetivos según meta (calorías, tiempo)
 * @access  Privado
 * @body    { objetivo: 'PERDER_GRASA' | 'GANAR_MUSCULO' | 'MANTENIMIENTO' }
 */
router.post(
    '/objetivos/calcular',
    usuariosController.calcularObjetivos.bind(usuariosController)
);

export default router;