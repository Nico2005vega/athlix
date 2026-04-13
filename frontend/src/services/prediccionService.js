// frontend/src/services/prediccionService.js
import api from './api'; // instancia axios con interceptores JWT (ya existe en el proyecto)

/**
 * Servicio HTTP para el módulo de predicción (RF-11).
 * Consume el backend Node, que internamente llama al ml-service.
 * La autenticación la maneja automáticamente el interceptor de api.js.
 */

/**
 * Obtiene la predicción de peso del usuario para los próximos N días.
 *
 * @param {number} usuarioId - ID del usuario autenticado
 * @param {number} dias      - Horizonte de predicción (default: 30)
 * @returns {Promise<{
 *   usuario_id: number,
 *   dias_prediccion: number,
 *   peso_actual: number,
 *   peso_predicho: number,
 *   cambio_estimado: number,
 *   confianza: number,
 *   datos_historicos: number,
 *   mensaje: string
 * }>}
 */
export const getPredicionPeso = async (usuarioId, dias = 30) => {
    const { data } = await api.get(`/prediccion/${usuarioId}`, {
        params: { dias }
    });
    return data;
};

/**
 * Obtiene el análisis de tendencia de peso del usuario.
 *
 * @param {number} usuarioId - ID del usuario autenticado
 * @returns {Promise<{
 *   usuario_id: number,
 *   peso_inicial: number,
 *   peso_actual: number,
 *   peso_promedio: number,
 *   cambio_total: number,
 *   cambio_por_semana: number,
 *   dias_analizados: number,
 *   tendencia: 'SUBIENDO' | 'BAJANDO' | 'ESTABLE',
 *   descripcion: string,
 *   variabilidad: number,
 *   registros_totales: number
 * }>}
 */
export const getTendenciaPeso = async (usuarioId) => {
    const { data } = await api.get(`/prediccion/${usuarioId}/tendencia`);
    return data;
};
