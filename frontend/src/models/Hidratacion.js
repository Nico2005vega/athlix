/**
 * @typedef {Object} RegistroHidratacion
 * @property {number} registro_id
 * @property {number} cantidad_ml
 * @property {'AGUA'|'TE'|'CAFE'|'JUGO'|'BEBIDA_DEPORTIVA'|'OTRO'} tipo_bebida
 * @property {string} hora_registro
 */

/**
 * @typedef {Object} ProgresoHidratacion
 * @property {number} objetivo_diario_ml
 * @property {number} consumido_ml
 * @property {number} porcentaje
 * @property {number} restante_ml
 * @property {Object} vasos
 * @property {Object} estado
 */

/**
 * @typedef {Object} ConfigRecordatorios
 * @property {boolean} activo
 * @property {string} hora_inicio
 * @property {string} hora_fin
 * @property {number} intervalo_minutos
 * @property {number[]} dias_semana
 */

export const TIPOS_BEBIDA = [
  { value: 'AGUA', label: 'Agua', icon: '💧', color: '#3b82f6' },
  { value: 'TE', label: 'Té', icon: '🍵', color: '#22c55e' },
  { value: 'CAFE', label: 'Café', icon: '☕', color: '#78350f' },
  { value: 'JUGO', label: 'Jugo natural', icon: '🧃', color: '#f97316' },
  { value: 'BEBIDA_DEPORTIVA', label: 'Bebida deportiva', icon: '⚡', color: '#eab308' },
  { value: 'OTRO', label: 'Otro', icon: '🥤', color: '#6b7280' },
];

export const CANTIDADES_RAPIDAS = [
  { ml: 150, label: 'Vaso pequeño', icon: '🥛' },
  { ml: 250, label: 'Vaso normal', icon: '🥤' },
  { ml: 350, label: 'Vaso grande', icon: '🫗' },
  { ml: 500, label: 'Botella', icon: '🍶' },
  { ml: 750, label: 'Botella grande', icon: '🧴' },
];