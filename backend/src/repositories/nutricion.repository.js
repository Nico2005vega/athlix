import pool from '../config/db.js';

class NutricionRepository {
    // ==========================================
    // REGISTROS ALIMENTARIOS (RF-07)
    // ==========================================

    // Registrar alimento consumido
    async registrarAlimento(usuario_id, datos) {
        const result = await pool.query(
            `INSERT INTO registros_alimentarios (
        usuario_id, nombre_alimento, tipo_comida, cantidad_gramos,
        calorias, proteinas, carbohidratos, grasas, fibra, azucar,
        fecha_registro, hora_registro, notas, alimento_api_id
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      RETURNING *`,
            [
                usuario_id,
                datos.nombre,
                datos.tipo_comida,
                datos.cantidad_gramos,
                datos.calorias,
                datos.proteinas,
                datos.carbohidratos,
                datos.grasas,
                datos.fibra || 0,
                datos.azucar || 0,
                datos.fecha ? datos.fecha.toString().split('T')[0] : new Date().toISOString().split('T')[0],
                datos.hora || new Date().toTimeString().slice(0, 8),
                datos.notas || null,
                datos.alimento_api_id || null,
            ]
        );
        return result.rows[0];
    }

    // Obtener registros del día
    async obtenerRegistrosDia(usuario_id, fecha) {
        const result = await pool.query(
            `SELECT 
        registro_id,
        nombre_alimento,
        tipo_comida,
        cantidad_gramos,
        calorias,
        proteinas,
        carbohidratos,
        grasas,
        fibra,
        azucar,
        hora_registro,
        notas
       FROM registros_alimentarios
       WHERE usuario_id = $1 AND DATE(fecha_registro) = $2
       ORDER BY hora_registro ASC`,
            [usuario_id, fecha]
        );
        return result.rows;
    }

    // Obtener registros agrupados por tipo de comida
    async obtenerRegistrosPorComida(usuario_id, fecha) {
        const result = await pool.query(
            `SELECT 
        tipo_comida,
        json_agg(
          json_build_object(
            'registro_id', registro_id,
            'nombre_alimento', nombre_alimento,
            'cantidad_gramos', cantidad_gramos,
            'calorias', calorias,
            'proteinas', proteinas,
            'carbohidratos', carbohidratos,
            'grasas', grasas,
            'hora_registro', hora_registro
          ) ORDER BY hora_registro
        ) as alimentos,
        SUM(calorias) as total_calorias,
        SUM(proteinas) as total_proteinas,
        SUM(carbohidratos) as total_carbohidratos,
        SUM(grasas) as total_grasas
       FROM registros_alimentarios
       WHERE usuario_id = $1 AND DATE(fecha_registro) = $2
       GROUP BY tipo_comida
       ORDER BY 
         CASE tipo_comida
           WHEN 'DESAYUNO' THEN 1
           WHEN 'MEDIA_MAÑANA' THEN 2
           WHEN 'ALMUERZO' THEN 3
           WHEN 'MERIENDA' THEN 4
           WHEN 'CENA' THEN 5
           WHEN 'SNACK' THEN 6
         END`,
            [usuario_id, fecha]
        );
        return result.rows;
    }

    // Actualizar registro alimentario
    async actualizarRegistro(registro_id, usuario_id, datos) {
        const campos = [];
        const valores = [];
        let contador = 1;

        const camposPermitidos = [
            'nombre_alimento', 'tipo_comida', 'cantidad_gramos',
            'calorias', 'proteinas', 'carbohidratos', 'grasas',
            'fibra', 'azucar', 'notas'
        ];

        for (const [campo, valor] of Object.entries(datos)) {
            if (camposPermitidos.includes(campo) && valor !== undefined) {
                campos.push(`${campo} = $${contador}`);
                valores.push(valor);
                contador++;
            }
        }

        if (campos.length === 0) {
            throw new Error('No hay datos para actualizar');
        }

        valores.push(registro_id, usuario_id);

        const result = await pool.query(
            `UPDATE registros_alimentarios
       SET ${campos.join(', ')}
       WHERE registro_id = $${contador} AND usuario_id = $${contador + 1}
       RETURNING *`,
            valores
        );
        return result.rows[0];
    }

    // Eliminar registro alimentario
    async eliminarRegistro(registro_id, usuario_id) {
        const result = await pool.query(
            `DELETE FROM registros_alimentarios
       WHERE registro_id = $1 AND usuario_id = $2
       RETURNING registro_id`,
            [registro_id, usuario_id]
        );
        return result.rowCount > 0;
    }

    // ==========================================
    // RESUMEN NUTRICIONAL DIARIO (RF-08)
    // ==========================================

    // Obtener resumen del día
    async obtenerResumenDia(usuario_id, fecha) {
        const result = await pool.query(
            `SELECT 
        DATE(fecha_registro) as fecha,
        COUNT(*) as total_alimentos,
        SUM(calorias) as calorias_totales,
        SUM(proteinas) as proteinas_totales,
        SUM(carbohidratos) as carbohidratos_totales,
        SUM(grasas) as grasas_totales,
        SUM(fibra) as fibra_total,
        SUM(azucar) as azucar_total
       FROM registros_alimentarios
       WHERE usuario_id = $1 AND DATE(fecha_registro) = $2
       GROUP BY DATE(fecha_registro)`,
            [usuario_id, fecha]
        );

        // Si no hay registros, devolver valores en 0
        if (result.rows.length === 0) {
            return {
                fecha,
                total_alimentos: 0,
                calorias_totales: 0,
                proteinas_totales: 0,
                carbohidratos_totales: 0,
                grasas_totales: 0,
                fibra_total: 0,
                azucar_total: 0,
            };
        }

        return result.rows[0];
    }

    // Obtener resumen semanal
    async obtenerResumenSemanal(usuario_id, fecha_inicio) {
        const result = await pool.query(
            `SELECT 
        DATE(fecha_registro) as fecha,
        SUM(calorias) as calorias,
        SUM(proteinas) as proteinas,
        SUM(carbohidratos) as carbohidratos,
        SUM(grasas) as grasas
       FROM registros_alimentarios
       WHERE usuario_id = $1 
         AND fecha_registro >= $2 
         AND fecha_registro < $2::date + INTERVAL '7 days'
       GROUP BY DATE(fecha_registro)
       ORDER BY fecha`,
            [usuario_id, fecha_inicio]
        );
        return result.rows;
    }

    // Obtener promedio de macros (últimos N días)
    async obtenerPromedioMacros(usuario_id, dias = 7) {
        const result = await pool.query(
            `SELECT 
        ROUND(AVG(daily_cals)::numeric, 0) as promedio_calorias,
        ROUND(AVG(daily_prot)::numeric, 1) as promedio_proteinas,
        ROUND(AVG(daily_carbs)::numeric, 1) as promedio_carbohidratos,
        ROUND(AVG(daily_fats)::numeric, 1) as promedio_grasas,
        COUNT(DISTINCT fecha) as dias_registrados
       FROM (
         SELECT 
           DATE(fecha_registro) as fecha,
           SUM(calorias) as daily_cals,
           SUM(proteinas) as daily_prot,
           SUM(carbohidratos) as daily_carbs,
           SUM(grasas) as daily_fats
         FROM registros_alimentarios
         WHERE usuario_id = $1 
           AND fecha_registro >= CURRENT_DATE - INTERVAL '${dias} days'
         GROUP BY DATE(fecha_registro)
       ) as daily_totals`,
            [usuario_id]
        );
        return result.rows[0];
    }

    // ==========================================
    // OBJETIVOS NUTRICIONALES (RF-08)
    // ==========================================

    // Guardar/actualizar objetivos de macros
    async guardarObjetivosMacros(usuario_id, objetivos) {
        const result = await pool.query(
            `INSERT INTO objetivos_nutricionales (
        usuario_id, calorias_objetivo, proteinas_objetivo,
        carbohidratos_objetivo, grasas_objetivo, fibra_objetivo
      ) VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (usuario_id) 
      DO UPDATE SET 
        calorias_objetivo = $2,
        proteinas_objetivo = $3,
        carbohidratos_objetivo = $4,
        grasas_objetivo = $5,
        fibra_objetivo = $6,
        fecha_actualizacion = CURRENT_TIMESTAMP
      RETURNING *`,
            [
                usuario_id,
                objetivos.calorias,
                objetivos.proteinas,
                objetivos.carbohidratos,
                objetivos.grasas,
                objetivos.fibra || 25,
            ]
        );
        return result.rows[0];
    }

    // Obtener objetivos de macros
    async obtenerObjetivosMacros(usuario_id) {
        const result = await pool.query(
            `SELECT * FROM objetivos_nutricionales WHERE usuario_id = $1`,
            [usuario_id]
        );
        return result.rows[0];
    }

    // Calcular progreso del día vs objetivos
    async calcularProgresoDia(usuario_id, fecha) {
        const result = await pool.query(
            `SELECT 
        o.calorias_objetivo,
        o.proteinas_objetivo,
        o.carbohidratos_objetivo,
        o.grasas_objetivo,
        COALESCE(SUM(r.calorias), 0) as calorias_consumidas,
        COALESCE(SUM(r.proteinas), 0) as proteinas_consumidas,
        COALESCE(SUM(r.carbohidratos), 0) as carbohidratos_consumidos,
        COALESCE(SUM(r.grasas), 0) as grasas_consumidas,
        ROUND(COALESCE(SUM(r.calorias), 0) * 100.0 / NULLIF(o.calorias_objetivo, 0), 1) as porcentaje_calorias,
        ROUND(COALESCE(SUM(r.proteinas), 0) * 100.0 / NULLIF(o.proteinas_objetivo, 0), 1) as porcentaje_proteinas,
        ROUND(COALESCE(SUM(r.carbohidratos), 0) * 100.0 / NULLIF(o.carbohidratos_objetivo, 0), 1) as porcentaje_carbohidratos,
        ROUND(COALESCE(SUM(r.grasas), 0) * 100.0 / NULLIF(o.grasas_objetivo, 0), 1) as porcentaje_grasas
       FROM objetivos_nutricionales o
       LEFT JOIN registros_alimentarios r 
         ON o.usuario_id = r.usuario_id 
         AND DATE(r.fecha_registro) = $2
       WHERE o.usuario_id = $1
       GROUP BY o.calorias_objetivo, o.proteinas_objetivo, 
                o.carbohidratos_objetivo, o.grasas_objetivo`,
            [usuario_id, fecha]
        );
        return result.rows[0];
    }

    // ==========================================
    // ALIMENTOS FRECUENTES Y FAVORITOS
    // ==========================================

    // Obtener alimentos más consumidos
    async obtenerAlimentosFrecuentes(usuario_id, limite = 10) {
        const result = await pool.query(
            `SELECT 
        nombre_alimento,
        alimento_api_id,
        COUNT(*) as veces_consumido,
        ROUND(AVG(cantidad_gramos)::numeric, 0) as cantidad_promedio,
        ROUND(AVG(calorias)::numeric, 0) as calorias_promedio,
        ROUND(AVG(proteinas)::numeric, 1) as proteinas_promedio,
        ROUND(AVG(carbohidratos)::numeric, 1) as carbohidratos_promedio,
        ROUND(AVG(grasas)::numeric, 1) as grasas_promedio
       FROM registros_alimentarios
       WHERE usuario_id = $1
       GROUP BY nombre_alimento, alimento_api_id
       ORDER BY veces_consumido DESC
       LIMIT $2`,
            [usuario_id, limite]
        );
        return result.rows;
    }

    // Guardar alimento favorito
    async guardarAlimentoFavorito(usuario_id, datos) {
        const result = await pool.query(
            `INSERT INTO alimentos_favoritos (
        usuario_id, nombre_alimento, alimento_api_id,
        calorias_100g, proteinas_100g, carbohidratos_100g, grasas_100g,
        porcion_default
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      ON CONFLICT (usuario_id, nombre_alimento) DO NOTHING
      RETURNING *`,
            [
                usuario_id,
                datos.nombre,
                datos.alimento_api_id,
                datos.calorias_100g,
                datos.proteinas_100g,
                datos.carbohidratos_100g,
                datos.grasas_100g,
                datos.porcion_default || 100,
            ]
        );
        return result.rows[0];
    }

    // Obtener alimentos favoritos
    async obtenerAlimentosFavoritos(usuario_id) {
        const result = await pool.query(
            `SELECT * FROM alimentos_favoritos 
       WHERE usuario_id = $1 
       ORDER BY fecha_agregado DESC`,
            [usuario_id]
        );
        return result.rows;
    }

    // Eliminar alimento favorito
    async eliminarAlimentoFavorito(favorito_id, usuario_id) {
        const result = await pool.query(
            `DELETE FROM alimentos_favoritos
       WHERE favorito_id = $1 AND usuario_id = $2
       RETURNING favorito_id`,
            [favorito_id, usuario_id]
        );
        return result.rowCount > 0;
    }

    // ==========================================
    // ESTADÍSTICAS Y ANÁLISIS (RF-12)
    // ==========================================

    // Obtener tendencias de calorías (últimos 30 días)
    async obtenerTendenciaCalorias(usuario_id, dias = 30) {
        const result = await pool.query(
            `WITH fechas AS (
        SELECT generate_series(
          CURRENT_DATE - INTERVAL '${dias - 1} days',
          CURRENT_DATE,
          '1 day'::interval
        )::date as fecha
      )
      SELECT 
        f.fecha,
        COALESCE(SUM(r.calorias), 0) as calorias,
        COALESCE(SUM(r.proteinas), 0) as proteinas,
        COALESCE(SUM(r.carbohidratos), 0) as carbohidratos,
        COALESCE(SUM(r.grasas), 0) as grasas
       FROM fechas f
       LEFT JOIN registros_alimentarios r 
         ON DATE(r.fecha_registro) = f.fecha 
         AND r.usuario_id = $1
       GROUP BY f.fecha
       ORDER BY f.fecha`,
            [usuario_id]
        );
        return result.rows;
    }

    // Obtener distribución por tipo de comida
    async obtenerDistribucionComidas(usuario_id, dias = 7) {
        const result = await pool.query(
            `SELECT 
        tipo_comida,
        COUNT(*) as cantidad_registros,
        SUM(calorias) as calorias_totales,
        ROUND(AVG(calorias)::numeric, 0) as calorias_promedio,
        ROUND(SUM(calorias) * 100.0 / SUM(SUM(calorias)) OVER(), 1) as porcentaje_calorias
       FROM registros_alimentarios
       WHERE usuario_id = $1 
         AND fecha_registro >= CURRENT_DATE - INTERVAL '${dias} days'
       GROUP BY tipo_comida
       ORDER BY 
         CASE tipo_comida
           WHEN 'DESAYUNO' THEN 1
           WHEN 'MEDIA_MAÑANA' THEN 2
           WHEN 'ALMUERZO' THEN 3
           WHEN 'MERIENDA' THEN 4
           WHEN 'CENA' THEN 5
           WHEN 'SNACK' THEN 6
         END`,
            [usuario_id]
        );
        return result.rows;
    }

    // Análisis de cumplimiento de objetivos
    async obtenerCumplimientoObjetivos(usuario_id, dias = 30) {
        const result = await pool.query(
            `WITH daily_totals AS (
        SELECT 
          DATE(fecha_registro) as fecha,
          SUM(calorias) as calorias,
          SUM(proteinas) as proteinas
        FROM registros_alimentarios
        WHERE usuario_id = $1 
          AND fecha_registro >= CURRENT_DATE - INTERVAL '${dias} days'
        GROUP BY DATE(fecha_registro)
      ),
      objetivos AS (
        SELECT calorias_objetivo, proteinas_objetivo
        FROM objetivos_nutricionales
        WHERE usuario_id = $1
      )
      SELECT 
        COUNT(*) FILTER (WHERE dt.calorias BETWEEN o.calorias_objetivo * 0.9 AND o.calorias_objetivo * 1.1) as dias_calorias_ok,
        COUNT(*) FILTER (WHERE dt.proteinas >= o.proteinas_objetivo * 0.9) as dias_proteinas_ok,
        COUNT(*) as dias_con_registro
      FROM daily_totals dt
      CROSS JOIN objetivos o`,
            [usuario_id]
        );
        return result.rows[0];
    }

    // ==========================================
    // CACHÉ DE ALIMENTOS EXTERNOS
    // ==========================================

    // Guardar alimento de API externa en caché
    async cachearAlimentoExterno(datos) {
        const result = await pool.query(
            `INSERT INTO alimentos_cache (
        api_id, api_origen, nombre, marca,
        calorias_100g, proteinas_100g, carbohidratos_100g, grasas_100g,
        fibra_100g, azucar_100g, datos_completos
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      ON CONFLICT (api_id, api_origen) 
      DO UPDATE SET 
        nombre = $3,
        ultima_consulta = CURRENT_TIMESTAMP
      RETURNING *`,
            [
                datos.api_id,
                datos.api_origen,
                datos.nombre,
                datos.marca,
                datos.calorias_100g,
                datos.proteinas_100g,
                datos.carbohidratos_100g,
                datos.grasas_100g,
                datos.fibra_100g || 0,
                datos.azucar_100g || 0,
                JSON.stringify(datos.datos_completos),
            ]
        );
        return result.rows[0];
    }

    // Buscar en caché antes de llamar a API externa
    async buscarEnCache(query, limite = 10) {
        const result = await pool.query(
            `SELECT * FROM alimentos_cache
       WHERE nombre ILIKE $1
       ORDER BY ultima_consulta DESC
       LIMIT $2`,
            [`%${query}%`, limite]
        );
        return result.rows;
    }
}

export default new NutricionRepository();