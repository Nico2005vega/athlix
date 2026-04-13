/**
 * @typedef {Object} RegistroAlimentario
 * @property {number} registro_id
 * @property {string} nombre_alimento
 * @property {'DESAYUNO'|'MEDIA_MAÑANA'|'ALMUERZO'|'MERIENDA'|'CENA'|'SNACK'} tipo_comida
 * @property {number} cantidad_gramos
 * @property {number} calorias
 * @property {number} proteinas
 * @property {number} carbohidratos
 * @property {number} grasas
 * @property {number} fibra
 * @property {string} hora_registro
 */

/**
 * @typedef {Object} ObjetivosMacros
 * @property {number} calorias_objetivo
 * @property {number} proteinas_objetivo
 * @property {number} carbohidratos_objetivo
 * @property {number} grasas_objetivo
 * @property {number} fibra_objetivo
 */

/**
 * @typedef {Object} ResumenNutricion
 * @property {number} calorias_totales
 * @property {number} proteinas_totales
 * @property {number} carbohidratos_totales
 * @property {number} grasas_totales
 * @property {Object} progreso
 */

export const TIPOS_COMIDA = [
    { value: 'DESAYUNO', label: 'Desayuno', icon: '🌅', horario: '06:00 - 10:00' },
    { value: 'MEDIA_MAÑANA', label: 'Media mañana', icon: '☀️', horario: '10:00 - 12:00' },
    { value: 'ALMUERZO', label: 'Almuerzo', icon: '🍽️', horario: '12:00 - 15:00' },
    { value: 'MERIENDA', label: 'Merienda', icon: '🍎', horario: '15:00 - 18:00' },
    { value: 'CENA', label: 'Cena', icon: '🌙', horario: '18:00 - 22:00' },
    { value: 'SNACK', label: 'Snack', icon: '🍿', horario: 'Cualquier hora' },
];

// Colores para gráficos de macros
export const COLORES_MACROS = {
    proteinas: '#ef4444',    // Rojo
    carbohidratos: '#3b82f6', // Azul
    grasas: '#eab308',       // Amarillo
    fibra: '#22c55e',        // Verde
};