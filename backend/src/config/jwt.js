import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;

if (!JWT_SECRET || !JWT_REFRESH_SECRET) {
    if (process.env.NODE_ENV === 'production') {
        throw new Error('JWT_SECRET and JWT_REFRESH_SECRET must be set in production environment');
    }
    console.warn('⚠️ Using default JWT secrets - CHANGE IN PRODUCTION');
}

export const jwtConfig = {
    secret: JWT_SECRET || 'athlix-secret-key-change-in-production',
    refreshSecret: JWT_REFRESH_SECRET || 'athlix-refresh-secret',
    expiresIn: '15m', // Access token corto (RNF-04)
    refreshExpiresIn: '7d', // Refresh token largo
};

// Generar Access Token
export const generateAccessToken = (payload) => {
    return jwt.sign(payload, jwtConfig.secret, {
        expiresIn: jwtConfig.expiresIn,
    });
};

// Generar Refresh Token
export const generateRefreshToken = (payload) => {
    return jwt.sign(payload, jwtConfig.refreshSecret, {
        expiresIn: jwtConfig.refreshExpiresIn,
    });
};

// Verificar Access Token
export const verifyAccessToken = (token) => {
    try {
        return jwt.verify(token, jwtConfig.secret);
    } catch (error) {
        throw new Error('Token inválido o expirado');
    }
};

// Verificar Refresh Token
export const verifyRefreshToken = (token) => {
    try {
        return jwt.verify(token, jwtConfig.refreshSecret);
    } catch (error) {
        throw new Error('Refresh token inválido');
    }
};