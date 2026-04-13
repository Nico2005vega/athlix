import Joi from 'joi';

// Esquema para generar rutina (RF-04)
export const generarRutinaSchema = Joi.object({
    tipo_plan: Joi.string()
        .valid('PERDER_GRASA', 'GANAR_MUSCULO', 'MANTENIMIENTO', 'RENDIMIENTO')
        .required(),

    dias_semana: Joi.number()
        .min(1)
        .max(7)
        .required()
        .messages({
            'number.min': 'Debes entrenar al menos 1 día a la semana',
            'number.max': 'No puedes entrenar más de 7 días a la semana',
        }),

    duracion_sesion: Joi.number()
        .min(20)
        .max(180)
        .required()
        .messages({
            'number.min': 'Las sesiones deben durar al menos 20 minutos',
            'number.max': 'Las sesiones no deben exceder 180 minutos',
        }),

    nivel_experiencia: Joi.string()
        .valid('PRINCIPIANTE', 'INTERMEDIO', 'AVANZADO')
        .required(),

    equipamiento: Joi.array()
        .items(
            Joi.string().valid(
                'MANCUERNAS',
                'BARRA',
                'MAQUINAS',
                'PESO_CORPORAL',
                'BANDAS',
                'KETTLEBELLS'
            )
        )
        .min(1)
        .required(),

    grupos_musculares_preferidos: Joi.array()
        .items(
            Joi.string().valid(
                'PECHO',
                'ESPALDA',
                'PIERNAS',
                'HOMBROS',
                'BRAZOS',
                'CORE',
                'GLUTEOS'
            )
        )
        .optional(),
});

// Esquema para registrar entrenamiento (RF-05)
export const registrarEntrenamientoSchema = Joi.object({
    sesion_rutina_id: Joi.number().integer().required(),
    fecha: Joi.date().max('now').required(),
    duracion_real: Joi.number().min(1).max(300).required(), // minutos
    notas: Joi.string().max(500).optional(),
    rpe_general: Joi.number().min(1).max(10).optional(), // Rate of Perceived Exertion
});

// Esquema para registrar serie (RF-05)
export const registrarSerieSchema = Joi.object({
    ejercicio_rutina_id: Joi.number().integer().required(),
    numero_serie: Joi.number().integer().min(1).required(),
    peso_kg: Joi.number().min(0).max(500).required(),
    repeticiones: Joi.number().integer().min(1).max(100).required(),
    rpe: Joi.number().min(1).max(10).optional(),
    completada: Joi.boolean().required(),
});