// backend/src/middlewares/roles.middleware.js
// Re-exporta requireRole desde auth.middleware para mantener separación de responsabilidades.
// Úsalo así: import { esAdmin, esUsuario } from '../middlewares/roles.middleware.js'

import { requireRole } from './auth.middleware.js';

// Acceso exclusivo para administradores
export const esAdmin = requireRole('ADMINISTRADOR');

// Acceso para cualquier usuario autenticado (USUARIO o ADMINISTRADOR)
export const esUsuario = requireRole('USUARIO', 'ADMINISTRADOR');