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

export const predecirPeso = async (req, res) => {
    const { usuario_id } = req.params;
    const { dias = 30 } = req.query;

    // Seguridad: el usuario solo puede consultar su propio ID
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
