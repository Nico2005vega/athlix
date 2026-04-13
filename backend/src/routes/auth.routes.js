import { Router } from 'express';
import authController from '../controllers/auth.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validacion.middleware.js';
import { loginLimiter, registerLimiter } from '../middlewares/rateLimit.middleware.js';
import { registroSchema, loginSchema } from '../models/usuario.model.js';

const router = Router();

/**
 * @route   POST /api/auth/registro
 * @desc    Registrar nuevo usuario (RF-01)
 * @access  Público
 */
router.post(
    '/registro',
    registerLimiter,
    validate(registroSchema),
    authController.registrar.bind(authController)
);

/**
 * @route   POST /api/auth/login
 * @desc    Iniciar sesión (RF-02)
 * @access  Público
 */
router.post(
    '/login',
    loginLimiter,
    validate(loginSchema),
    authController.login.bind(authController)
);

/**
 * @route   POST /api/auth/refresh
 * @desc    Renovar tokens
 * @access  Público (con refresh token)
 */
router.post(
    '/refresh',
    authController.refrescarToken.bind(authController)
);

/**
 * @route   POST /api/auth/logout
 * @desc    Cerrar sesión
 * @access  Privado
 */
router.post(
    '/logout',
    authMiddleware,
    authController.logout.bind(authController)
);

/**
 * @route   PUT /api/auth/cambiar-password
 * @desc    Cambiar contraseña
 * @access  Privado
 */
router.put(
    '/cambiar-password',
    authMiddleware,
    authController.cambiarPassword.bind(authController)
);

/**
 * @route   GET /api/auth/perfil
 * @desc    Obtener perfil del usuario autenticado
 * @access  Privado
 */
router.get(
    '/perfil',
    authMiddleware,
    authController.obtenerPerfil.bind(authController)
);

export default router;