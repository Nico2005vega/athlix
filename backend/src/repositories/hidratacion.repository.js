import pool from '../config/db.js';

class HidratacionRepository {

    async registrarConsumo(usuario_id, datos) {
        const result = await pool.query(
            `INSERT INTO registros_hidratacion (
        usuario_id, cantidad_ml, tipo_bebida, fecha_registro, hora_registro, notas
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *`,
            [
                usuario_id,
                datos.cantidad_ml,
                datos.tipo_bebida || 'AGUA',
                datos.fecha || new Date(),
                datos.hora || new Date().toTimeString().slice(0, 8),
                datos.notas || null,
            ]
        );
        return result.rows[0];
    }

    async obtenerRegistrosDia(usuario_id, fecha) {
        const result = await pool.query(
            `SELECT 
        registro_id, cantidad_ml, tipo_bebida, hora_registro, notas
       FROM registros_hidratacion
       WHERE usuario_id = $1 AND DATE(fecha_registro AT TIME ZONE 'America/Bogota') = $2
       ORDER BY hora_registro ASC`,
            [usuario_id, fecha]
        );
        return result.rows;
    }

    async obtenerTotalDia(usuario_id, fecha) {
        const result = await pool.query(
            `SELECT 
        COALESCE(SUM(cantidad_ml), 0) as total_ml,
        COUNT(*) as total_registros,
        json_agg(
          json_build_object(
            'hora', hora_registro,
            'cantidad', cantidad_ml,
            'tipo', tipo_bebida
          ) ORDER BY hora_registro
        ) FILTER (WHERE registro_id IS NOT NULL) as registros
       FROM registros_hidratacion
       WHERE usuario_id = $1 AND DATE(fecha_registro AT TIME ZONE 'America/Bogota') = $2`,
            [usuario_id, fecha]
        );
        return result.rows[0];
    }

    async actualizarRegistro(registro_id, usuario_id, datos) {
        const result = await pool.query(
            `UPDATE registros_hidratacion
       SET cantidad_ml = COALESCE($1, cantidad_ml),
           tipo_bebida = COALESCE($2, tipo_bebida),
           notas = COALESCE($3, notas)
       WHERE registro_id = $4 AND usuario_id = $5
       RETURNING *`,
            [datos.cantidad_ml, datos.tipo_bebida, datos.notas, registro_id, usuario_id]
        );
        return result.rows[0];
    }

    async eliminarRegistro(registro_id, usuario_id) {
        const result = await pool.query(
            `DELETE FROM registros_hidratacion
       WHERE registro_id = $1 AND usuario_id = $2
       RETURNING registro_id`,
            [registro_id, usuario_id]
        );
        return result.rowCount > 0;
    }

    async registroRapido(usuario_id, cantidad_ml) {
        const result = await pool.query(
            `INSERT INTO registros_hidratacion (
        usuario_id, cantidad_ml, tipo_bebida, fecha_registro, hora_registro
      ) VALUES ($1, $2, 'AGUA', CURRENT_TIMESTAMP AT TIME ZONE 'America/Bogota', CURRENT_TIME)
      RETURNING *`,
            [usuario_id, cantidad_ml]
        );
        return result.rows[0];
    }

    async guardarObjetivo(usuario_id, objetivo_ml) {
        const result = await pool.query(
            `INSERT INTO objetivos_hidratacion (usuario_id, objetivo_diario_ml)
       VALUES ($1, $2)
       ON CONFLICT (usuario_id) 
       DO UPDATE SET 
         objetivo_diario_ml = $2,
         fecha_actualizacion = CURRENT_TIMESTAMP
       RETURNING *`,
            [usuario_id, objetivo_ml]
        );
        return result.rows[0];
    }

    async obtenerObjetivo(usuario_id) {
        const result = await pool.query(
            `SELECT * FROM objetivos_hidratacion WHERE usuario_id = $1`,
            [usuario_id]
        );
        return result.rows[0];
    }

    async calcularProgresoDia(usuario_id, fecha) {
        const result = await pool.query(
            `SELECT 
        COALESCE(oh.objetivo_diario_ml, 2000) as objetivo_diario_ml,
        COALESCE(SUM(rh.cantidad_ml), 0) as consumido_ml,
        ROUND(
            COALESCE(SUM(rh.cantidad_ml), 0) * 100.0 
            / NULLIF(COALESCE(oh.objetivo_diario_ml, 2000), 0)
        , 1) as porcentaje,
        COALESCE(oh.objetivo_diario_ml, 2000) - COALESCE(SUM(rh.cantidad_ml), 0) as restante_ml,
        COUNT(rh.registro_id) as total_registros
       FROM (SELECT $1::int as uid) u
       LEFT JOIN objetivos_hidratacion oh ON oh.usuario_id = u.uid
       LEFT JOIN registros_hidratacion rh 
         ON rh.usuario_id = u.uid
         AND DATE(rh.fecha_registro AT TIME ZONE 'America/Bogota') = $2
       GROUP BY oh.objetivo_diario_ml`,
            [usuario_id, fecha]
        );

        if (result.rows.length === 0) {
            return {
                objetivo_diario_ml: 2000,
                consumido_ml: 0,
                porcentaje: 0,
                restante_ml: 2000,
                total_registros: 0,
            };
        }

        return result.rows[0];
    }

    async guardarConfiguracionRecordatorios(usuario_id, config) {
        const result = await pool.query(
            `INSERT INTO configuracion_recordatorios (
        usuario_id, tipo_recordatorio, activo, hora_inicio, hora_fin,
        intervalo_minutos, dias_semana
      ) VALUES ($1, 'HIDRATACION', $2, $3, $4, $5, $6)
      ON CONFLICT (usuario_id, tipo_recordatorio) 
      DO UPDATE SET 
        activo = $2, hora_inicio = $3, hora_fin = $4,
        intervalo_minutos = $5, dias_semana = $6,
        fecha_actualizacion = CURRENT_TIMESTAMP
       RETURNING *`,
            [
                usuario_id,
                config.activo !== undefined ? config.activo : true,
                config.hora_inicio || '08:00',
                config.hora_fin || '22:00',
                config.intervalo_minutos || 60,
                config.dias_semana || [1, 2, 3, 4, 5, 6, 7],
            ]
        );
        return result.rows[0];
    }

    async obtenerConfiguracionRecordatorios(usuario_id) {
        const result = await pool.query(
            `SELECT * FROM configuracion_recordatorios 
       WHERE usuario_id = $1 AND tipo_recordatorio = 'HIDRATACION'`,
            [usuario_id]
        );
        return result.rows[0];
    }

    async registrarRecordatorioEnviado(usuario_id, tipo) {
        await pool.query(
            `INSERT INTO historial_recordatorios (usuario_id, tipo_recordatorio, estado)
       VALUES ($1, $2, 'ENVIADO')`,
            [usuario_id, tipo]
        );
    }

    async obtenerUsuariosParaRecordatorio() {
        const result = await pool.query(
            `SELECT 
        u.usuario_id, u.email, cr.intervalo_minutos, oh.objetivo_diario_ml,
        COALESCE(consumo.total, 0) as consumido_hoy,
        (SELECT MAX(hr.fecha_envio) 
         FROM historial_recordatorios hr 
         WHERE hr.usuario_id = u.usuario_id 
           AND hr.tipo_recordatorio = 'HIDRATACION'
           AND DATE(hr.fecha_envio AT TIME ZONE 'America/Bogota') = CURRENT_DATE AT TIME ZONE 'America/Bogota'
        ) as ultimo_recordatorio
       FROM usuarios u
       JOIN configuracion_recordatorios cr 
         ON u.usuario_id = cr.usuario_id 
         AND cr.tipo_recordatorio = 'HIDRATACION'
         AND cr.activo = true
       LEFT JOIN objetivos_hidratacion oh ON u.usuario_id = oh.usuario_id
       LEFT JOIN (
         SELECT usuario_id, SUM(cantidad_ml) as total
         FROM registros_hidratacion
         WHERE DATE(fecha_registro AT TIME ZONE 'America/Bogota') = CURRENT_DATE AT TIME ZONE 'America/Bogota'
         GROUP BY usuario_id
       ) consumo ON u.usuario_id = consumo.usuario_id
       WHERE u.notificaciones_activas = true
         AND CURRENT_TIME BETWEEN cr.hora_inicio AND cr.hora_fin
         AND EXTRACT(ISODOW FROM CURRENT_DATE) = ANY(cr.dias_semana)`
        );
        return result.rows;
    }

    async obtenerHistorialSemanal(usuario_id, fecha_inicio) {
        const result = await pool.query(
            `WITH fechas AS (
        SELECT generate_series($2::date, $2::date + INTERVAL '6 days', '1 day')::date as fecha
      )
      SELECT 
        f.fecha,
        COALESCE(SUM(rh.cantidad_ml), 0) as total_ml,
        COUNT(rh.registro_id) as num_registros
       FROM fechas f
       LEFT JOIN registros_hidratacion rh 
         ON DATE(rh.fecha_registro AT TIME ZONE 'America/Bogota') = f.fecha 
         AND rh.usuario_id = $1
       GROUP BY f.fecha
       ORDER BY f.fecha`,
            [usuario_id, fecha_inicio]
        );
        return result.rows;
    }

    async obtenerTendenciaMensual(usuario_id, dias = 30) {
        const result = await pool.query(
            `WITH fechas AS (
        SELECT generate_series(
          CURRENT_DATE - INTERVAL '${dias - 1} days',
          CURRENT_DATE,
          '1 day'
        )::date as fecha
      )
      SELECT 
        f.fecha,
        COALESCE(SUM(rh.cantidad_ml), 0) as total_ml,
        oh.objetivo_diario_ml as objetivo
       FROM fechas f
       CROSS JOIN objetivos_hidratacion oh
       LEFT JOIN registros_hidratacion rh 
         ON DATE(rh.fecha_registro AT TIME ZONE 'America/Bogota') = f.fecha 
         AND rh.usuario_id = oh.usuario_id
       WHERE oh.usuario_id = $1
       GROUP BY f.fecha, oh.objetivo_diario_ml
       ORDER BY f.fecha`,
            [usuario_id]
        );
        return result.rows;
    }

    async obtenerEstadisticasGenerales(usuario_id, dias = 30) {
        const result = await pool.query(
            `WITH daily_totals AS (
        SELECT 
          DATE(fecha_registro AT TIME ZONE 'America/Bogota') as fecha,
          SUM(cantidad_ml) as total_ml
        FROM registros_hidratacion
        WHERE usuario_id = $1 
          AND fecha_registro >= CURRENT_DATE - INTERVAL '${dias} days'
        GROUP BY DATE(fecha_registro AT TIME ZONE 'America/Bogota')
      ),
      objetivo AS (
        SELECT objetivo_diario_ml FROM objetivos_hidratacion WHERE usuario_id = $1
      )
      SELECT 
        COUNT(*) as dias_con_registro,
        ROUND(AVG(total_ml)::numeric, 0) as promedio_diario,
        MAX(total_ml) as maximo_diario,
        MIN(total_ml) as minimo_diario,
        COUNT(*) FILTER (WHERE total_ml >= (SELECT objetivo_diario_ml FROM objetivo)) as dias_objetivo_cumplido,
        ROUND(
          COUNT(*) FILTER (WHERE total_ml >= (SELECT objetivo_diario_ml FROM objetivo)) * 100.0 / NULLIF(COUNT(*), 0),
          1
        ) as porcentaje_cumplimiento
       FROM daily_totals`,
            [usuario_id]
        );
        return result.rows[0];
    }

    async obtenerDistribucionPorHora(usuario_id, dias = 7) {
        const result = await pool.query(
            `SELECT 
        EXTRACT(HOUR FROM hora_registro)::int as hora,
        SUM(cantidad_ml) as total_ml,
        COUNT(*) as cantidad_registros,
        ROUND(AVG(cantidad_ml)::numeric, 0) as promedio_ml
       FROM registros_hidratacion
       WHERE usuario_id = $1 
         AND fecha_registro >= CURRENT_DATE - INTERVAL '${dias} days'
       GROUP BY EXTRACT(HOUR FROM hora_registro)
       ORDER BY hora`,
            [usuario_id]
        );
        return result.rows;
    }

    async obtenerRachaActual(usuario_id) {
        const result = await pool.query(
            `WITH daily_check AS (
        SELECT 
          DATE(fecha_registro AT TIME ZONE 'America/Bogota') as fecha,
          SUM(cantidad_ml) >= oh.objetivo_diario_ml as cumplido
        FROM registros_hidratacion rh
        JOIN objetivos_hidratacion oh ON rh.usuario_id = oh.usuario_id
        WHERE rh.usuario_id = $1
          AND fecha_registro >= CURRENT_DATE - INTERVAL '90 days'
        GROUP BY DATE(fecha_registro AT TIME ZONE 'America/Bogota'), oh.objetivo_diario_ml
        ORDER BY fecha DESC
      ),
      racha AS (
        SELECT 
          fecha, cumplido,
          SUM(CASE WHEN NOT cumplido THEN 1 ELSE 0 END) 
            OVER (ORDER BY fecha DESC) as grupo
        FROM daily_check
      )
      SELECT COUNT(*) as racha_actual
      FROM racha
      WHERE grupo = 0 AND cumplido = true`,
            [usuario_id]
        );
        return result.rows[0]?.racha_actual || 0;
    }

    async obtenerConsumoPorTipo(usuario_id, dias = 7) {
        const result = await pool.query(
            `SELECT 
        tipo_bebida,
        SUM(cantidad_ml) as total_ml,
        COUNT(*) as cantidad_registros,
        ROUND(SUM(cantidad_ml) * 100.0 / SUM(SUM(cantidad_ml)) OVER(), 1) as porcentaje
       FROM registros_hidratacion
       WHERE usuario_id = $1 
         AND fecha_registro >= CURRENT_DATE - INTERVAL '${dias} days'
       GROUP BY tipo_bebida
       ORDER BY total_ml DESC`,
            [usuario_id]
        );
        return result.rows;
    }
}

export default new HidratacionRepository();
