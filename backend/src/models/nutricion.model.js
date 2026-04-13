import Joi from 'joi';

// Esquema para registrar alimento (RF-07)
export const registrarAlimentoSchema = Joi.object({
    nombre: Joi.string().min(2).max(100).required(),

    tipo_comida: Joi.string()
        .valid('DESAYUNO', 'MEDIA_MAÑANA', 'ALMUERZO', 'MERIENDA', 'CENA', 'SNACK')
        .required(),

    cantidad_gramos: Joi.number().min(1).max(5000).required(),

    calorias: Joi.number().min(0).max(5000).required(),

    proteinas: Joi.number().min(0).max(500).required(),

    carbohidratos: Joi.number().min(0).max(500).required(),

    grasas: Joi.number().min(0).max(500).required(),

    fibra: Joi.number().min(0).max(100).optional(),

    azucar: Joi.number().min(0).max(500).optional(),

    fecha: Joi.date().max('now').optional(), // Si no se envía, se usa fecha actual

    notas: Joi.string().max(300).optional(),
});

// Esquema para buscar alimento en API externa
export const buscarAlimentoSchema = Joi.object({
    query: Joi.string().min(2).max(100).required(),
    cantidad: Joi.number().min(1).max(100).optional().default(10),
});

// Esquema para calcular macros (RF-08)
export const calcularMacrosSchema = Joi.object({
    objetivo: Joi.string()
        .valid('PERDER_GRASA', 'GANAR_MUSCULO', 'MANTENIMIENTO')
        .required(),

    calorias_objetivo: Joi.number().min(1000).max(5000).optional(),

    distribucion_proteinas: Joi.number().min(10).max(50).optional(), // % de calorías
    distribucion_carbohidratos: Joi.number().min(20).max(70).optional(),
    distribucion_grasas: Joi.number().min(15).max(50).optional(),
});