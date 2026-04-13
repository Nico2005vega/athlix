import cors from 'cors';

// Configuración CORS (3.1.4)
export const corsOptions = {
    origin: (origin, callback) => {
        const allowedOrigins = [
            'http://localhost:5173',
            'http://localhost:3000',
            'http://localhost',       
            'http://localhost:80',     
            'https://athlix.com',
            'https://www.athlix.com',
            /^http:\/\/127\.0\.0\.1:\d+$/,
        ];

        if (!origin || allowedOrigins.some(o =>
            o instanceof RegExp ? o.test(origin) : o === origin
        )) {
            callback(null, true);
        } else {
            callback(new Error('No permitido por CORS'));
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: ['X-Total-Count', 'X-Page-Count'],
    maxAge: 86400, // 24 horas
};

export const corsMiddleware = cors(corsOptions);