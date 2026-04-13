import express from 'express';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { createServer } from 'http';

// Configuración
dotenv.config();

// Importaciones locales
import { testConnection } from './config/db.js';
import { corsMiddleware } from './middlewares/cors.middleware.js';
import { generalLimiter } from './middlewares/rateLimit.middleware.js';
import { sanitizeInput } from './middlewares/validacion.middleware.js';
import { auditMiddleware } from './middlewares/audit.middleware.js';
import notificacionesService from './services/notificaciones.service.js';
import routes from './routes/index.js';

// Crear aplicación Express
const app = express();
const server = createServer(app);

// ==========================================
// MIDDLEWARES GLOBALES
// ==========================================

// Seguridad
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", "data:", "https:"],
        },
    },
    crossOriginEmbedderPolicy: false,
}));

// CORS
app.use(corsMiddleware);

// Parseo de JSON
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting global
app.use('/api/auth', generalLimiter);

// Sanitización de inputs
app.use(sanitizeInput);


// Logging de requests en desarrollo
if (process.env.NODE_ENV === 'development') {
    app.use((req, res, next) => {
        console.log(`${new Date().toISOString()} | ${req.method} ${req.path}`);
        next();
    });
}

// ==========================================
// RUTAS
// ==========================================

app.use('/api', routes);

// Ruta raíz
app.get('/', (req, res) => {
    res.json({
        nombre: 'Athlix API',
        version: '1.0.0',
        descripcion: 'API para gestión de entrenamiento, nutrición e hidratación',
        documentacion: '/api/endpoints',
        estado: 'activo',
    });
});

// ==========================================
// MANEJO DE ERRORES GLOBAL
// ==========================================

// Error 404
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Recurso no encontrado',
        path: req.originalUrl,
    });
});

// Errores generales
app.use((err, req, res, next) => {
    console.error('Error no manejado:', err);

    // Error de validación de Joi
    if (err.isJoi) {
        return res.status(400).json({
            success: false,
            error: 'Error de validación',
            detalles: err.details.map(d => d.message),
        });
    }

    // Error de JSON malformado
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({
            success: false,
            error: 'JSON inválido en el body de la petición',
        });
    }

    // Error genérico
    res.status(err.status || 500).json({
        success: false,
        error: process.env.NODE_ENV === 'production'
            ? 'Error interno del servidor'
            : err.message,
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    });
});

// ==========================================
// INICIALIZACIÓN DEL SERVIDOR
// ==========================================

const PORT = process.env.PORT || 3000;

const iniciarServidor = async () => {
    try {
        // Probar conexión a base de datos
        const dbConectada = await testConnection();
        if (!dbConectada) {
            console.error('❌ No se pudo conectar a la base de datos');
            process.exit(1);
        }

        // Inicializar WebSocket para notificaciones
        notificacionesService.inicializar(server);

        // Iniciar servidor
        server.listen(PORT, () => {
            console.log('╔════════════════════════════════════════╗');
            console.log('║         🏋️ ATHLIX API SERVER 🏋️         ║');
            console.log('╠════════════════════════════════════════╣');
            console.log(`║  🚀 Servidor: http://localhost:${PORT}     ║`);
            console.log(`║  📡 WebSocket: ws://localhost:${PORT}/ws   ║`);
            console.log(`║  🌍 Entorno: ${process.env.NODE_ENV || 'development'}              ║`);
            console.log('╚════════════════════════════════════════╝');
        });

    } catch (error) {
        console.error('❌ Error al iniciar servidor:', error);
        process.exit(1);
    }
};

// Manejo de señales de terminación
process.on('SIGTERM', () => {
    console.log('🛑 SIGTERM recibido. Cerrando servidor...');
    notificacionesService.detener();
    server.close(() => {
        console.log('✅ Servidor cerrado correctamente');
        process.exit(0);
    });
});

process.on('SIGINT', () => {
    console.log('🛑 SIGINT recibido. Cerrando servidor...');
    notificacionesService.detener();
    server.close(() => {
        console.log('✅ Servidor cerrado correctamente');
        process.exit(0);
    });
});

// Iniciar
iniciarServidor();

export default app;