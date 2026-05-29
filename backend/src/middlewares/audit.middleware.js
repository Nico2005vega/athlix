import pool from '../config/db.js';

export const auditMiddleware = async (req, res, next) => {
    const start = Date.now();

    res.on('finish', async () => {
        const duration = Date.now() - start;

        // ✅ Usar originalUrl que conserva el path completo /api/usuarios/...
        const fullPath = req.originalUrl || req.path;


        const usuarioId = req.user?.id ?? null;

        const accion = determinarAccion(req.method, fullPath, res.statusCode);
        const ip = req.ip || req.connection?.remoteAddress;
        const descripcion = generarDescripcion(req.method, fullPath, req.params, req.body);

        try {
            await Promise.all([
                pool.query(
                    `INSERT INTO auditoria_sistema (
                        usuario_id, accion, tabla_afectada, metodo_http,
                        endpoint, ip_origen, user_agent, codigo_estado,
                        duracion_ms, detalles
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
                    [
                        usuarioId, accion, extractTableName(fullPath), req.method,
                        fullPath, ip, req.get('user-agent'), res.statusCode,
                        duration, JSON.stringify(descripcion),
                    ]
                ),
                pool.query(
                    `INSERT INTO audit_logs (usuario_id, tipo_accion, descripcion, ip_address)
                     VALUES ($1, $2, $3, $4)`,
                    [usuarioId, accion, descripcion.mensaje, ip]
                ),
            ]);
        } catch (error) {
            console.error('Error al registrar auditoría:', error);
        }
    });

    next();
};

function determinarAccion(method, path, statusCode) {
    if (path.includes('/auth/login')) return 'LOGIN';
    if (path.includes('/auth/logout')) return 'LOGOUT';
    if (path.includes('/auth/registro')) return 'REGISTRO';
    if (method === 'GET') return 'GET';
    if (method === 'POST') return 'POST';
    if (method === 'PUT') return 'PUT';
    if (method === 'DELETE') return 'DELETE';
    return method;
}

function extractTableName(path) {
    const match = path.match(/\/api\/([^\/]+)/);
    return match ? match[1] : 'unknown';
}

function generarDescripcion(method, path, params, body) {
    const descripciones = {
        // Auth
        '/api/auth/login': 'Inicio de sesión',
        '/api/auth/logout': 'Cierre de sesión',
        '/api/auth/registro': 'Registro de nuevo usuario',
        '/api/auth/cambiar-password': 'Cambio de contraseña',
        '/api/auth/refresh': 'Renovación de token',

        // Usuarios
        '/api/usuarios/perfil': method === 'GET' ? 'Consulta de perfil' : 'Actualización de perfil',
        '/api/usuarios/biometricos': method === 'GET' ? 'Consulta de datos biométricos' : 'Registro de datos biométricos',
        '/api/usuarios/biometricos/historial': 'Consulta de historial biométrico',

        // Rutinas
        '/api/rutinas/activa': 'Consulta de rutina activa',
        '/api/rutinas/generar': 'Generación de rutina personalizada',
        '/api/rutinas/entrenamientos': 'Registro de entrenamiento completado',

        // Nutrición
        '/api/nutricion/registros': method === 'GET' ? 'Consulta de registros nutricionales' : 'Registro de alimento',
        '/api/nutricion/alimentos/buscar': 'Búsqueda de alimentos',
        '/api/nutricion/macros/objetivos': 'Consulta de objetivos nutricionales',
        '/api/nutricion/macros/calcular': 'Cálculo de objetivos de macros',

        // Hidratación
        '/api/hidratacion/progreso': 'Consulta de progreso de hidratación',
        '/api/hidratacion/registros': method === 'GET' ? 'Consulta de registros de hidratación' : 'Registro de consumo de agua',
        '/api/hidratacion/registros/rapido': 'Registro rápido de agua',
        '/api/hidratacion/objetivo': 'Actualización de objetivo de hidratación',

        // Dashboard
        '/api/dashboard/resumen': 'Consulta de resumen del día',
        '/api/dashboard/estadisticas': 'Consulta de estadísticas',
        '/api/dashboard/tendencias': 'Consulta de tendencias',

        // Admin
        '/api/admin/usuarios': method === 'GET' ? 'Listado de usuarios' : 'Gestión de usuarios',
        '/api/admin/sistema/stats': 'Consulta de estadísticas del sistema',
        '/api/admin/sistema/salud': 'Consulta de salud del sistema',
        '/api/admin/logs': 'Consulta de logs de auditoría',
    };

    // Buscar descripción exacta o por prefijo
    const pathSinQuery = path.split('?')[0];
    let descripcion = descripciones[pathSinQuery];

    // Si no hay descripción exacta buscar por prefijo
    if (!descripcion) {
        const clave = Object.keys(descripciones).find(k => pathSinQuery.startsWith(k));
        descripcion = clave ? descripciones[clave] : `${method} ${pathSinQuery}`;
    }

    // Agregar contexto si hay params relevantes
    if (params?.id) descripcion += ` (ID: ${params.id})`;
    if (params?.usuario_id) descripcion += ` (Usuario: ${params.usuario_id})`;

    return { mensaje: descripcion };
}