import Joi from 'joi';

// Esquema de registro (RF-01)
export const registroSchema = Joi.object({
    email: Joi.string()
        .email()
        .required()
        .messages({
            'string.email': 'El email debe ser válido',
            'any.required': 'El email es obligatorio',
        }),

    password: Joi.string()
        .min(8)
        .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
        .required()
        .messages({
            'string.min': 'La contraseña debe tener al menos 8 caracteres',
            'string.pattern.base':
                'La contraseña debe contener mayúsculas, minúsculas, números y caracteres especiales',
            'any.required': 'La contraseña es obligatoria',
        }),

    nombre: Joi.string()
        .min(2)
        .max(50)
        .required()
        .messages({
            'string.min': 'El nombre debe tener al menos 2 caracteres',
            'any.required': 'El nombre es obligatorio',
        }),

    apellido: Joi.string().min(2).max(50).required(),

    fecha_nacimiento: Joi.date()
        .max('now')
        .required()
        .messages({
            'date.max': 'La fecha de nacimiento no puede ser futura',
        }),

    genero: Joi.string()
        .valid('M', 'F', 'OTRO')
        .required(),

    nivel_actividad: Joi.string()
        .valid('SEDENTARIO', 'LIGERO', 'MODERADO', 'INTENSO', 'MUY_INTENSO')
        .required(),
});

// Esquema de login (RF-02)
export const loginSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
});

// Esquema de perfil biométrico (RF-01)
export const biometricoSchema = Joi.object({
    peso: Joi.number()
        .min(30)
        .max(300)
        .required()
        .messages({
            'number.min': 'El peso debe ser mayor a 30 kg',
            'number.max': 'El peso debe ser menor a 300 kg',
        }),

    altura: Joi.number()
        .min(100)
        .max(250)
        .required()
        .messages({
            'number.min': 'La altura debe ser mayor a 100 cm',
            'number.max': 'La altura debe ser menor a 250 cm',
        }),

    porcentaje_grasa: Joi.number().min(0).max(60).optional().allow(null, ''),
    masa_muscular: Joi.number().min(0).max(100).optional().allow(null, ''),

});

// Esquema de actualización de perfil
export const actualizarPerfilSchema = Joi.object({
    nombre: Joi.string().min(2).max(50).optional(),
    apellido: Joi.string().min(2).max(50).optional(),
    nivel_actividad: Joi.string()
        .valid('SEDENTARIO', 'LIGERO', 'MODERADO', 'INTENSO', 'MUY_INTENSO')
        .optional(),
    objetivo_peso: Joi.number().min(30).max(300).optional(),
    objetivo_calorias: Joi.number().min(1000).max(5000).optional(),
}).min(1); // Al menos un campo debe estar presente