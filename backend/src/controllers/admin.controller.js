// backend/src/controllers/admin.controller.js
import pool from '../config/db.js';
import bcrypt from 'bcryptjs';

class AdminController {

    // ==========================================
    // GESTIÓN DE USUARIOS
    // ==========================================

    async listarUsuarios(req, res) {
        try {
            const { pagina = 1, limite = 20, buscar = '', rol = '' } = req.query;
            const offset = (parseInt(pagina) - 1) * parseInt(limite);

            let condiciones = [];
            let valores = [];
            let contador = 1;

            if (buscar) {
                condiciones.push(`(u.nombre ILIKE $${contador} OR u.email ILIKE $${contador})`);
                valores.push(`%${buscar}%`);
                contador++;
            }
            if (rol) {
                condiciones.push(`u.rol = $${contador}`);
                valores.push(rol);
                contador++;
            }

            const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';

            const [usuarios, total] = await Promise.all([
                pool.query(
                    `SELECT
                        u.usuario_id, u.nombre, u.apellido, u.email, u.rol,
                        u.fecha_creacion, u.ultima_actualizacion,
                        u.notificaciones_activas,
                        (SELECT COUNT(*) FROM entrenamientos_completados WHERE usuario_id = u.usuario_id) as total_entrenamientos,
                        (SELECT MAX(fecha_entrenamiento) FROM entrenamientos_completados WHERE usuario_id = u.usuario_id) as ultimo_entrenamiento,
                        (SELECT COUNT(*) FROM historial_biometrico WHERE usuario_id = u.usuario_id) as registros_biometricos
                     FROM usuarios u
                     ${where}
                     ORDER BY u.fecha_creacion DESC
                     LIMIT $${contador} OFFSET $${contador + 1}`,
                    [...valores, parseInt(limite), offset]
                ),
                pool.query(
                    `SELECT COUNT(*) FROM usuarios u ${where}`,
                    valores
                ),
            ]);

            res.json({
                success: true,
                data: usuarios.rows,
                paginacion: {
                    total: parseInt(total.rows[0].count),
                    pagina: parseInt(pagina),
                    limite: parseInt(limite),
                    paginas: Math.ceil(total.rows[0].count / parseInt(limite)),
                },
            });
        } catch (error) {
            console.error('Error listando usuarios:', error);
            res.status(500).json({ success: false, error: 'Error al listar usuarios' });
        }
    }

    async obtenerUsuario(req, res) {
        try {
            const { id } = req.params;

            const result = await pool.query(
                `SELECT
                    u.*,
                    (SELECT COUNT(*) FROM entrenamientos_completados WHERE usuario_id = u.usuario_id) as total_entrenamientos,
                    (SELECT COUNT(*) FROM registros_alimentarios WHERE usuario_id = u.usuario_id) as total_registros_nutricion,
                    (SELECT COUNT(*) FROM registros_hidratacion WHERE usuario_id = u.usuario_id) as total_registros_hidratacion,
                    (SELECT COUNT(*) FROM historial_biometrico WHERE usuario_id = u.usuario_id) as total_biometricos,
                    (SELECT peso FROM historial_biometrico WHERE usuario_id = u.usuario_id ORDER BY fecha_registro DESC LIMIT 1) as peso_actual
                 FROM usuarios u
                 WHERE u.usuario_id = $1`,
                [id]
            );

            if (!result.rows[0]) {
                return res.status(404).json({ success: false, error: 'Usuario no encontrado' });
            }

            const { password_hash, ...usuario } = result.rows[0];
            res.json({ success: true, data: usuario });
        } catch (error) {
            console.error('Error obteniendo usuario:', error);
            res.status(500).json({ success: false, error: 'Error al obtener usuario' });
        }
    }

    async cambiarRol(req, res) {
        try {
            const { id } = req.params;
            const { rol } = req.body;

            if (!['USUARIO', 'ADMINISTRADOR'].includes(rol)) {
                return res.status(400).json({ success: false, error: 'Rol inválido. Usa USUARIO o ADMINISTRADOR' });
            }

            // No permitir que el admin se quite su propio rol
            if (parseInt(id) === req.user.id) {
                return res.status(400).json({ success: false, error: 'No puedes cambiar tu propio rol' });
            }

            const result = await pool.query(
                `UPDATE usuarios SET rol = $1, ultima_actualizacion = CURRENT_TIMESTAMP
                 WHERE usuario_id = $2
                 RETURNING usuario_id, nombre, email, rol`,
                [rol, id]
            );

            if (!result.rows[0]) {
                return res.status(404).json({ success: false, error: 'Usuario no encontrado' });
            }

            res.json({ success: true, mensaje: `Rol actualizado a ${rol}`, data: result.rows[0] });
        } catch (error) {
            console.error('Error cambiando rol:', error);
            res.status(500).json({ success: false, error: 'Error al cambiar rol' });
        }
    }

    async cambiarEstado(req, res) {
        try {
            const { id } = req.params;
            const { activo } = req.body;

            if (parseInt(id) === req.user.id) {
                return res.status(400).json({ success: false, error: 'No puedes desactivar tu propia cuenta' });
            }

            const result = await pool.query(
                `UPDATE usuarios
                 SET notificaciones_activas = $1, ultima_actualizacion = CURRENT_TIMESTAMP
                 WHERE usuario_id = $2
                 RETURNING usuario_id, nombre, email, notificaciones_activas`,
                [activo, id]
            );

            if (!result.rows[0]) {
                return res.status(404).json({ success: false, error: 'Usuario no encontrado' });
            }

            res.json({
                success: true,
                mensaje: activo ? 'Usuario activado' : 'Usuario desactivado',
                data: result.rows[0],
            });
        } catch (error) {
            console.error('Error cambiando estado:', error);
            res.status(500).json({ success: false, error: 'Error al cambiar estado' });
        }
    }

    async eliminarUsuario(req, res) {
        try {
            const { id } = req.params;

            if (parseInt(id) === req.user.id) {
                return res.status(400).json({ success: false, error: 'No puedes eliminar tu propia cuenta' });
            }

            const result = await pool.query(
                `DELETE FROM usuarios WHERE usuario_id = $1 RETURNING usuario_id, nombre, email`,
                [id]
            );

            if (!result.rows[0]) {
                return res.status(404).json({ success: false, error: 'Usuario no encontrado' });
            }

            res.json({ success: true, mensaje: 'Usuario eliminado', data: result.rows[0] });
        } catch (error) {
            console.error('Error eliminando usuario:', error);
            res.status(500).json({ success: false, error: 'Error al eliminar usuario' });
        }
    }

    // ==========================================
    // MONITOREO DEL SISTEMA
    // ==========================================

    async obtenerStats(req, res) {
        try {
            const [
                usuarios,
                actividad,
                nutricion,
                hidratacion,
                biometricos,
            ] = await Promise.all([
                pool.query(`
                    SELECT
                        COUNT(*) as total,
                        COUNT(*) FILTER (WHERE rol = 'ADMINISTRADOR') as admins,
                        COUNT(*) FILTER (WHERE rol = 'USUARIO') as usuarios,
                        COUNT(*) FILTER (WHERE fecha_creacion >= CURRENT_DATE - INTERVAL '7 days') as nuevos_semana,
                        COUNT(*) FILTER (WHERE fecha_creacion >= CURRENT_DATE - INTERVAL '30 days') as nuevos_mes
                    FROM usuarios
                `),
                pool.query(`
                    SELECT
                        COUNT(*) as total_entrenamientos,
                        COUNT(*) FILTER (WHERE fecha_entrenamiento = CURRENT_DATE) as entrenamientos_hoy,
                        COUNT(*) FILTER (WHERE fecha_entrenamiento >= CURRENT_DATE - INTERVAL '7 days') as entrenamientos_semana,
                        ROUND(AVG(duracion_real)::numeric, 0) as duracion_promedio,
                        COUNT(DISTINCT usuario_id) as usuarios_activos_semana
                    FROM entrenamientos_completados
                    WHERE fecha_entrenamiento >= CURRENT_DATE - INTERVAL '7 days'
                `),
                pool.query(`
                    SELECT
                        COUNT(*) as total_registros,
                        COUNT(*) FILTER (WHERE DATE(fecha_registro) = CURRENT_DATE) as registros_hoy,
                        COUNT(DISTINCT usuario_id) as usuarios_con_nutricion
                    FROM registros_alimentarios
                `),
                pool.query(`
                    SELECT
                        COUNT(*) as total_registros,
                        COUNT(DISTINCT usuario_id) as usuarios_con_hidratacion,
                        ROUND(AVG(cantidad_ml)::numeric, 0) as promedio_ml
                    FROM registros_hidratacion
                    WHERE DATE(fecha_registro) = CURRENT_DATE
                `),
                pool.query(`
                    SELECT COUNT(*) as total FROM historial_biometrico
                `),
            ]);

            res.json({
                success: true,
                data: {
                    usuarios: usuarios.rows[0],
                    actividad: actividad.rows[0],
                    nutricion: nutricion.rows[0],
                    hidratacion: hidratacion.rows[0],
                    biometricos: biometricos.rows[0],
                    generado_en: new Date().toISOString(),
                },
            });
        } catch (error) {
            console.error('Error obteniendo stats:', error);
            res.status(500).json({ success: false, error: 'Error al obtener estadísticas' });
        }
    }

    async obtenerSalud(req, res) {
        try {
            // Verificar conexión a BD
            const dbInicio = Date.now();
            await pool.query('SELECT 1');
            const dbLatencia = Date.now() - dbInicio;

            // Métricas de proceso Node
            const memoria = process.memoryUsage();
            const uptime = process.uptime();

            res.json({
                success: true,
                data: {
                    estado: 'OK',
                    base_datos: {
                        estado: 'OK',
                        latencia_ms: dbLatencia,
                    },
                    proceso: {
                        uptime_segundos: Math.round(uptime),
                        uptime_horas: Math.round(uptime / 3600 * 10) / 10,
                        memoria_mb: {
                            usada: Math.round(memoria.heapUsed / 1024 / 1024),
                            total: Math.round(memoria.heapTotal / 1024 / 1024),
                            rss: Math.round(memoria.rss / 1024 / 1024),
                        },
                    },
                    timestamp: new Date().toISOString(),
                },
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                data: { estado: 'ERROR', error: error.message },
            });
        }
    }

    // ==========================================
    // LOGS Y AUDITORÍA
    // ==========================================

    async obtenerLogs(req, res) {
        try {
            const { pagina = 1, limite = 50, usuario_id = '', tipo = '' } = req.query;
            const offset = (parseInt(pagina) - 1) * parseInt(limite);

            let condiciones = [];
            let valores = [];
            let contador = 1;

            if (usuario_id) {
                condiciones.push(`al.usuario_id = $${contador}`);
                valores.push(parseInt(usuario_id));
                contador++;
            }
            if (tipo) {
                condiciones.push(`al.tipo_accion = $${contador}`);
                valores.push(tipo);
                contador++;
            }

            const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';

            const result = await pool.query(
                `SELECT
                    al.log_id,
                    al.usuario_id,
                    u.nombre,
                    u.email,
                    al.tipo_accion,
                    al.descripcion,
                    al.ip_address,
                    al.fecha_accion
                 FROM audit_logs al
                 LEFT JOIN usuarios u ON al.usuario_id = u.usuario_id
                 ${where}
                 ORDER BY al.fecha_accion DESC
                 LIMIT $${contador} OFFSET $${contador + 1}`,
                [...valores, parseInt(limite), offset]
            );

            res.json({ success: true, data: result.rows });
        } catch (error) {
            console.error('Error obteniendo logs:', error);
            res.status(500).json({ success: false, error: 'Error al obtener logs' });
        }
    }

    async obtenerErrores(req, res) {
        try {
            const result = await pool.query(
                `SELECT *
                 FROM audit_logs
                 WHERE tipo_accion = 'ERROR'
                 ORDER BY fecha_accion DESC
                 LIMIT 100`
            );
            res.json({ success: true, data: result.rows });
        } catch (error) {
            console.error('Error obteniendo errores:', error);
            res.status(500).json({ success: false, error: 'Error al obtener errores' });
        }
    }
}

export default new AdminController();