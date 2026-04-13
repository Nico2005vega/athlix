import pool from '../config/db.js';

class DashboardRepository {
    async obtenerResumenDashboard(usuario_id, fecha) {
        const client = await pool.connect();
        try {
            const [
                biometrico,
                nutricionHoy,
                hidratacionHoy,
                entrenamientoHoy,
                tendenciaSemana,
                historialPeso,
                objetivos,          // ✅ movido aquí, ya no es await separado
            ] = await Promise.all([
                // Último registro biométrico
                client.query(
                    `SELECT peso, altura, imc, porcentaje_grasa, masa_muscular, tdee, fecha_registro
                     FROM historial_biometrico
                     WHERE usuario_id = $1
                     ORDER BY fecha_registro DESC LIMIT 1`,
                    [usuario_id]
                ),

                // Resumen nutrición del día
                client.query(
                    `SELECT 
                        COALESCE(SUM(calorias), 0) as calorias,
                        COALESCE(SUM(proteinas), 0) as proteinas,
                        COALESCE(SUM(carbohidratos), 0) as carbohidratos,
                        COALESCE(SUM(grasas), 0) as grasas
                     FROM registros_alimentarios
                     WHERE usuario_id = $1 AND DATE(fecha_registro) = $2`,
                    [usuario_id, fecha]
                ),

                // Resumen hidratación del día
                client.query(
                    `SELECT 
                        COALESCE(SUM(cantidad_ml), 0) as total_ml,
                        oh.objetivo_diario_ml
                     FROM objetivos_hidratacion oh
                     LEFT JOIN registros_hidratacion rh 
                        ON oh.usuario_id = rh.usuario_id 
                        AND DATE(rh.fecha_registro) = $2
                     WHERE oh.usuario_id = $1
                     GROUP BY oh.objetivo_diario_ml`,
                    [usuario_id, fecha]
                ),

                // Entrenamiento del día
                client.query(
                    `SELECT 
                        ec.entrenamiento_id,
                        sr.nombre_sesion,
                        ec.duracion_real,
                        ec.calorias_quemadas,
                        ec.rpe_general
                     FROM entrenamientos_completados ec
                     JOIN sesiones_rutina sr ON ec.sesion_rutina_id = sr.sesion_rutina_id
                     WHERE ec.usuario_id = $1 AND DATE(ec.fecha_entrenamiento) = $2`,
                    [usuario_id, fecha]
                ),

                // Tendencia semana — GROUP BY solo por fecha para evitar duplicados
                client.query(
                    `WITH fechas AS (
                        SELECT generate_series(
                            $2::date - INTERVAL '6 days',
                            $2::date,
                            '1 day'
                        )::date as fecha
                     )
                     SELECT 
                        f.fecha,
                        COALESCE(SUM(DISTINCT ra.calorias), 0) as calorias,
                        COALESCE((
                            SELECT SUM(cantidad_ml)
                            FROM registros_hidratacion
                            WHERE usuario_id = $1 AND DATE(fecha_registro) = f.fecha
                        ), 0) as hidratacion,
                        EXISTS(
                            SELECT 1 FROM entrenamientos_completados
                            WHERE usuario_id = $1 AND DATE(fecha_entrenamiento) = f.fecha
                        ) as entreno
                     FROM fechas f
                     LEFT JOIN registros_alimentarios ra 
                        ON DATE(ra.fecha_registro) = f.fecha AND ra.usuario_id = $1
                     GROUP BY f.fecha
                     ORDER BY f.fecha`,
                    [usuario_id, fecha]
                ),

                // Historial de peso para la gráfica
                client.query(
                    `SELECT 
                        fecha_registro as fecha,
                        peso,
                        imc
                     FROM historial_biometrico
                     WHERE usuario_id = $1
                     ORDER BY fecha_registro ASC
                     LIMIT 30`,
                    [usuario_id]
                ),

                // ✅ Objetivos — antes era un await separado después del Promise.all
                client.query(
                    `SELECT 
                        u.objetivo_calorias,
                        u.objetivo_peso,
                        oh.objetivo_diario_ml as objetivo_hidratacion,
                        onc.calorias_objetivo,
                        onc.proteinas_objetivo,
                        onc.carbohidratos_objetivo,
                        onc.grasas_objetivo
                     FROM usuarios u
                     LEFT JOIN objetivos_hidratacion oh ON u.usuario_id = oh.usuario_id
                     LEFT JOIN objetivos_nutricionales onc ON u.usuario_id = onc.usuario_id
                     WHERE u.usuario_id = $1`,
                    [usuario_id]
                ),
            ]);

            return {
                biometrico: biometrico.rows[0] || null,
                nutricion: nutricionHoy.rows[0],
                hidratacion: hidratacionHoy.rows[0] || { total_ml: 0, objetivo_diario_ml: 2000 },
                entrenamiento: entrenamientoHoy.rows[0] || null,
                tendenciaSemana: tendenciaSemana.rows,
                historialPeso: historialPeso.rows,
                objetivos: objetivos.rows[0],
            };
        } finally {
            client.release();
        }
    }

    async obtenerProgresoMensual(usuario_id) {
        const result = await pool.query(
            `SELECT 
                (SELECT COUNT(*) FROM entrenamientos_completados 
                 WHERE usuario_id = $1 
                 AND fecha_entrenamiento >= DATE_TRUNC('month', CURRENT_DATE)) as entrenamientos_mes,
                
                (SELECT ROUND(AVG(daily_cals)::numeric, 0)
                 FROM (
                   SELECT SUM(calorias) as daily_cals
                   FROM registros_alimentarios
                   WHERE usuario_id = $1 
                     AND fecha_registro >= DATE_TRUNC('month', CURRENT_DATE)
                   GROUP BY DATE(fecha_registro)
                 ) dc) as promedio_calorias_mes,
                
                (SELECT COUNT(*)
                 FROM (
                   SELECT DATE(fecha_registro), SUM(cantidad_ml) as total
                   FROM registros_hidratacion
                   WHERE usuario_id = $1 
                     AND fecha_registro >= DATE_TRUNC('month', CURRENT_DATE)
                   GROUP BY DATE(fecha_registro)
                   HAVING SUM(cantidad_ml) >= (
                     SELECT objetivo_diario_ml FROM objetivos_hidratacion WHERE usuario_id = $1
                   )
                 ) hc) as dias_hidratacion_cumplida,
                
                (SELECT peso FROM historial_biometrico 
                 WHERE usuario_id = $1 ORDER BY fecha_registro DESC LIMIT 1)
                -
                (SELECT peso FROM historial_biometrico 
                 WHERE usuario_id = $1 
                 AND fecha_registro >= DATE_TRUNC('month', CURRENT_DATE)
                 ORDER BY fecha_registro ASC LIMIT 1) as cambio_peso_mes`,
            [usuario_id]
        );
        return result.rows[0];
    }

    async obtenerLogrosRecientes(usuario_id, limite = 5) {
        const result = await pool.query(
            `SELECT * FROM logros_usuario
             WHERE usuario_id = $1
             ORDER BY fecha_obtenido DESC
             LIMIT $2`,
            [usuario_id, limite]
        );
        return result.rows;
    }
}

export default new DashboardRepository();