// backend/src/controllers/prediccion.controller.js
import axios from 'axios';

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

/**
 * Proxy hacia el ml-service de FastAPI.
 * El backend actúa como intermediario para:
 *  - Mantener el JWT ya verificado por auth.middleware
 *  - Evitar exponer el ml-service directamente al frontend
 *  - Centralizar el manejo de errores
 */

// ==========================================
// PREDICCIÓN DE PESO (versión anterior)
// ==========================================

export const predecirPeso = async (req, res) => {
    const { usuario_id } = req.params;
    const { dias = 30 } = req.query;

    if (req.user.id !== parseInt(usuario_id) && req.user.rol !== 'ADMINISTRADOR') {
        return res.status(403).json({
            error: 'No tienes permiso para consultar predicciones de otro usuario',
        });
    }

    try {
        const { data } = await axios.get(
            `${ML_SERVICE_URL}/predict/${usuario_id}`,
            { params: { dias } }
        );
        return res.json(data);
    } catch (error) {
        if (error.response) {
            return res.status(error.response.status).json({
                error: error.response.data?.detail || 'Error en el servicio de predicción',
            });
        }
        return res.status(503).json({
            error: 'El servicio de predicción no está disponible. Intenta más tarde.',
        });
    }
};

export const analizarTendencia = async (req, res) => {
    const { usuario_id } = req.params;

    if (req.user.id !== parseInt(usuario_id) && req.user.rol !== 'ADMINISTRADOR') {
        return res.status(403).json({
            error: 'No tienes permiso para consultar el análisis de otro usuario',
        });
    }

    try {
        const { data } = await axios.get(
            `${ML_SERVICE_URL}/analisis/${usuario_id}`
        );
        return res.json(data);
    } catch (error) {
        if (error.response) {
            return res.status(error.response.status).json({
                error: error.response.data?.detail || 'Error en el análisis de tendencia',
            });
        }
        return res.status(503).json({
            error: 'El servicio de predicción no está disponible. Intenta más tarde.',
        });
    }
};

// ==========================================
// PREDICCIÓN DE RIESGO IMC (KNIME - v2.0)
// ==========================================

/**
 * GET /api/prediccion/imc/:usuario_id
 * Retorna la predicción de riesgo IMC generada por KNIME.
 */
export const predecirRiesgoIMC = async (req, res) => {
    const { usuario_id } = req.params;

    if (req.user.id !== parseInt(usuario_id) && req.user.rol !== 'ADMINISTRADOR') {
        return res.status(403).json({
            error: 'No tienes permiso para consultar predicciones de otro usuario',
        });
    }

    try {
        const { data } = await axios.get(
            `${ML_SERVICE_URL}/api/prediccion/imc/${usuario_id}`
        );
        return res.json(data);
    } catch (error) {
        if (error.response) {
            return res.status(error.response.status).json({
                error: error.response.data?.detail || 'Error en el servicio de predicción IMC',
            });
        }
        return res.status(503).json({
            error: 'El modelo KNIME no está disponible. Ejecuta el workflow en KNIME primero.',
        });
    }
};

/**
 * GET /api/prediccion/imc/resumen/general
 * Retorna estadísticas generales del modelo KNIME.
 * Solo accesible para ADMINISTRADOR.
 */
export const resumenGeneralIMC = async (req, res) => {
    if (req.user.rol !== 'ADMINISTRADOR') {
        return res.status(403).json({
            error: 'Solo los administradores pueden ver el resumen general del modelo',
        });
    }

    try {
        const { data } = await axios.get(
            `${ML_SERVICE_URL}/api/prediccion/imc/resumen/general`
        );
        return res.json(data);
    } catch (error) {
        if (error.response) {
            return res.status(error.response.status).json({
                error: error.response.data?.detail || 'Error al obtener el resumen del modelo',
            });
        }
        return res.status(503).json({
            error: 'El modelo KNIME no está disponible.',
        });
    }
};
