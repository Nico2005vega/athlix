/**
 * @typedef {Object} Rutina
 * @property {number} rutina_id
 * @property {string} nombre
 * @property {string} descripcion
 * @property {'PERDER_GRASA'|'GANAR_MUSCULO'|'MANTENIMIENTO'|'RENDIMIENTO'} tipo_plan
 * @property {number} duracion_semanas
 * @property {number} dias_semana
 * @property {'PRINCIPIANTE'|'INTERMEDIO'|'AVANZADO'} nivel_dificultad
 * @property {boolean} activa
 * @property {SesionRutina[]} sesiones
 */

/**
 * @typedef {Object} SesionRutina
 * @property {number} sesion_rutina_id
 * @property {number} dia_semana
 * @property {string} nombre_sesion
 * @property {number} duracion_estimada
 * @property {string} enfoque
 * @property {EjercicioRutina[]} ejercicios
 */

/**
 * @typedef {Object} EjercicioRutina
 * @property {number} ejercicio_rutina_id
 * @property {string} ejercicio_api_id
 * @property {string} nombre_ejercicio
 * @property {number} series_objetivo
 * @property {string} repeticiones_objetivo
 * @property {number} peso_inicial
 * @property {number} descanso_segundos
 * @property {number} orden_ejecucion
 */

/**
 * @typedef {Object} SerieRegistrada
 * @property {number} numero_serie
 * @property {number} peso_kg
 * @property {number} repeticiones
 * @property {number} rpe
 * @property {boolean} completada
 */

// Opciones para generación de rutinas
export const TIPOS_PLAN = [
    { value: 'PERDER_GRASA', label: 'Perder grasa', descripcion: 'Enfocado en quemar calorías y definir' },
    { value: 'GANAR_MUSCULO', label: 'Ganar músculo', descripcion: 'Hipertrofia y aumento de masa' },
    { value: 'MANTENIMIENTO', label: 'Mantenimiento', descripcion: 'Mantener forma física actual' },
    { value: 'RENDIMIENTO', label: 'Rendimiento', descripcion: 'Mejorar fuerza y resistencia' },
];

export const NIVELES_EXPERIENCIA = [
    { value: 'PRINCIPIANTE', label: 'Principiante', descripcion: 'Menos de 6 meses entrenando' },
    { value: 'INTERMEDIO', label: 'Intermedio', descripcion: '6 meses a 2 años de experiencia' },
    { value: 'AVANZADO', label: 'Avanzado', descripcion: 'Más de 2 años entrenando' },
];

export const EQUIPAMIENTO = [
    { value: 'MANCUERNAS', label: 'Mancuernas', icon: '🏋️' },
    { value: 'BARRA', label: 'Barra olímpica', icon: '🔩' },
    { value: 'MAQUINAS', label: 'Máquinas', icon: '⚙️' },
    { value: 'PESO_CORPORAL', label: 'Peso corporal', icon: '🤸' },
    { value: 'BANDAS', label: 'Bandas elásticas', icon: '🎗️' },
    { value: 'KETTLEBELLS', label: 'Kettlebells', icon: '🔔' },
];

export const DIAS_SEMANA = [
    { value: 1, label: 'Lunes' },
    { value: 2, label: 'Martes' },
    { value: 3, label: 'Miércoles' },
    { value: 4, label: 'Jueves' },
    { value: 5, label: 'Viernes' },
    { value: 6, label: 'Sábado' },
    { value: 7, label: 'Domingo' },
];