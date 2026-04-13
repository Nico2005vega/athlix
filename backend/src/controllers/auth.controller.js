import authService from '../services/auth.service.js';

class AuthController {
    // ==========================================
    // REGISTRO (RF-01)
    // ==========================================

    async registrar(req, res) {
        try {
            const resultado = await authService.registrar(req.body);

            res.status(201).json({
                success: true,
                mensaje: 'Usuario registrado exitosamente',
                data: resultado,
            });
        } catch (error) {
            console.error('Error en registro:', error);

            // Error de email duplicado
            if (error.message.includes('ya está registrado')) {
                return res.status(409).json({
                    success: false,
                    error: error.message,
                });
            }

            res.status(500).json({
                success: false,
                error: 'Error al registrar usuario',
                detalle: process.env.NODE_ENV === 'development' ? error.message : undefined,
            });
        }
    }

    // ==========================================
    // LOGIN (RF-02)
    // ==========================================

    async login(req, res) {
        try {
            const { email, password } = req.body;
            const resultado = await authService.login(email, password);

            res.json({
                success: true,
                mensaje: 'Inicio de sesión exitoso',
                data: resultado,
            });
        } catch (error) {
            console.error('Error en login:', error);

            // Credenciales inválidas
            if (error.message.includes('Credenciales')) {
                return res.status(401).json({
                    success: false,
                    error: 'Email o contraseña incorrectos',
                });
            }

            res.status(500).json({
                success: false,
                error: 'Error al iniciar sesión',
            });
        }
    }

    // ==========================================
    // REFRESH TOKEN
    // ==========================================

    async refrescarToken(req, res) {
        try {
            const { refreshToken } = req.body;

            if (!refreshToken) {
                return res.status(400).json({
                    success: false,
                    error: 'Refresh token requerido',
                });
            }

            const tokens = await authService.refrescarToken(refreshToken);

            res.json({
                success: true,
                mensaje: 'Tokens renovados',
                data: tokens,
            });
        } catch (error) {
            console.error('Error en refresh:', error);

            res.status(401).json({
                success: false,
                error: 'Refresh token inválido o expirado',
            });
        }
    }

    // ==========================================
    // LOGOUT
    // ==========================================

    async logout(req, res) {
        try {
            await authService.logout(req.user.id);

            res.json({
                success: true,
                mensaje: 'Sesión cerrada correctamente',
            });
        } catch (error) {
            console.error('Error en logout:', error);

            res.status(500).json({
                success: false,
                error: 'Error al cerrar sesión',
            });
        }
    }

    // ==========================================
    // CAMBIAR CONTRASEÑA
    // ==========================================

    async cambiarPassword(req, res) {
        try {
            const { passwordActual, passwordNuevo } = req.body;

            // Validar fortaleza de nueva contraseña
            const validacion = authService.validarPassword(passwordNuevo);
            if (!validacion.valido) {
                return res.status(400).json({
                    success: false,
                    error: 'La nueva contraseña no cumple los requisitos',
                    detalles: validacion.errores,
                });
            }

            await authService.cambiarPassword(req.user.id, passwordActual, passwordNuevo);

            res.json({
                success: true,
                mensaje: 'Contraseña actualizada correctamente. Por favor, inicia sesión nuevamente.',
            });
        } catch (error) {
            console.error('Error cambiando contraseña:', error);

            if (error.message.includes('incorrecta')) {
                return res.status(401).json({
                    success: false,
                    error: 'La contraseña actual es incorrecta',
                });
            }

            res.status(500).json({
                success: false,
                error: 'Error al cambiar contraseña',
            });
        }
    }

    // ==========================================
    // OBTENER PERFIL ACTUAL
    // ==========================================

    async obtenerPerfil(req, res) {
        try {
            const usuario = await authService.obtenerPerfil(req.user.id);

            res.json({
                success: true,
                data: usuario,
            });
        } catch (error) {
            console.error('Error obteniendo perfil:', error);

            res.status(500).json({
                success: false,
                error: 'Error al obtener perfil',
            });
        }
    }
}

export default new AuthController();