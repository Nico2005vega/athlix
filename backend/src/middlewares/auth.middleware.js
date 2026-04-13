import { verifyAccessToken } from '../config/jwt.js';

export const authMiddleware = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                error: 'Token no proporcionado',
            });
        }

        const token = authHeader.substring(7);
        const decoded = verifyAccessToken(token);

        req.user = {
            id: decoded.id,
            email: decoded.email,
            rol: decoded.rol,
        };

        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            error: 'Token inválido o expirado',
            message: error.message,
        });
    }
};

export const requireRole = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                error: 'No autenticado',
            });
        }

        if (!roles.includes(req.user.rol)) {
            return res.status(403).json({
                success: false,
                error: 'No tienes permisos para esta acción',
                requiredRoles: roles,
                yourRole: req.user.rol,
            });
        }

        next();
    };
};