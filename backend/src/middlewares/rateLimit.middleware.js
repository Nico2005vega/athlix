import rateLimit from 'express-rate-limit';

// Rate limiter general (RNF-04)
export const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: {
        success: false,
        error: 'Demasiadas solicitudes, intenta de nuevo más tarde',
    },
    standardHeaders: true,
    legacyHeaders: false,
});

// Rate limiter para usuarios autenticados
export const authenticatedLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 500,
    skipSuccessfulRequests: false,
    message: {
        success: false,
        error: 'Demasiadas solicitudes, intenta de nuevo más tarde',
    },
    standardHeaders: true,
    legacyHeaders: false,
});

// Rate limiter estricto para login (protección contra fuerza bruta)
export const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 50,
    skipSuccessfulRequests: true,
    message: {
        success: false,
        error: 'Demasiados intentos de inicio de sesión. Intenta en 15 minutos.',
    },
});

// Rate limiter para registro
export const registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 3,
    message: {
        success: false,
        error: 'Demasiados registros desde esta IP. Intenta más tarde.',
    },
});

// Rate limiter para APIs externas (proteger nuestra clave)
export const externalAPILimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 10,
    message: {
        success: false,
        error: 'Límite de consultas externas alcanzado. Espera un momento.',
    },
});