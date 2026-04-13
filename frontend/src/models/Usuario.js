/**
 * @typedef {Object} Usuario
 * @property {number} usuario_id
 * @property {string} email
 * @property {string} nombre
 * @property {string} apellido
 * @property {string} fecha_nacimiento
 * @property {'M'|'F'|'OTRO'} genero
 * @property {'SEDENTARIO'|'LIGERO'|'MODERADO'|'INTENSO'|'MUY_INTENSO'} nivel_actividad
 * @property {number|null} objetivo_peso
 * @property {number|null} objetivo_calorias
 * @property {'USUARIO'|'ADMINISTRADOR'} rol
 * @property {'METRICO'|'IMPERIAL'} unidad_sistema
 * @property {string} idioma_preferido
 * @property {boolean} notificaciones_activas
 */

/**
 * @typedef {Object} DatosBiometricos
 * @property {number} biometrico_id
 * @property {number} peso
 * @property {number} altura
 * @property {number} imc
 * @property {number} tmb
 * @property {number} tdee
 * @property {number|null} porcentaje_grasa
 * @property {number|null} masa_muscular
 * @property {string} fecha_registro
 */

/**
 * @typedef {Object} RegistroFormulario
 * @property {string} email
 * @property {string} password
 * @property {string} nombre
 * @property {string} apellido
 * @property {string} fecha_nacimiento
 * @property {'M'|'F'|'OTRO'} genero
 * @property {'SEDENTARIO'|'LIGERO'|'MODERADO'|'INTENSO'|'MUY_INTENSO'} nivel_actividad
 */

/**
 * @typedef {Object} LoginFormulario
 * @property {string} email
 * @property {string} password
 */

// Opciones para selects
export const NIVELES_ACTIVIDAD = [
    { value: 'SEDENTARIO', label: 'Sedentario (poco o ningún ejercicio)' },
    { value: 'LIGERO', label: 'Ligero (ejercicio 1-3 días/semana)' },
    { value: 'MODERADO', label: 'Moderado (ejercicio 3-5 días/semana)' },
    { value: 'INTENSO', label: 'Intenso (ejercicio 6-7 días/semana)' },
    { value: 'MUY_INTENSO', label: 'Muy intenso (atleta profesional)' },
];

export const GENEROS = [
    { value: 'M', label: 'Masculino' },
    { value: 'F', label: 'Femenino' },
    { value: 'OTRO', label: 'Otro' },
];

export const OBJETIVOS = [
    { value: 'PERDER_GRASA', label: 'Perder grasa', icon: '🔥' },
    { value: 'GANAR_MUSCULO', label: 'Ganar músculo', icon: '💪' },
    { value: 'MANTENIMIENTO', label: 'Mantenimiento', icon: '⚖️' },
];