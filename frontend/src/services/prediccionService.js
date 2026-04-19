// frontend/src/services/prediccionService.js
import api from './api';

/**
 * Servicio HTTP para el módulo de predicción IMC (KNIME - v2.0).
 * Consume el backend Node, que internamente llama al ml-service Python,
 * el cual lee el output CSV generado por KNIME Analytics Platform.
 */

/**
 * Obtiene la predicción de riesgo IMC del usuario.
 * @param {number} usuarioId - ID del usuario autenticado
 */
export const getPrediccionIMC = async (usuarioId) => {
    const { data } = await api.get(`/prediccion/imc/${usuarioId}`);
    return data;
};

/**
 * Obtiene el resumen general del modelo KNIME.
 */
export const getResumenGeneralIMC = async () => {
    const { data } = await api.get(`/prediccion/imc/resumen/general`);
    return data;
};
