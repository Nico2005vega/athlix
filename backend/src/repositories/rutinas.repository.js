import pool from '../config/db.js';

class RutinasRepository {
    // Crear rutina completa (RF-04)
    async crearRutina(usuario_id, datosRutina) {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            // 1. Crear rutina principal
            const resultRutina = await client.query(
                `INSERT INTO rutinas (
          usuario_id, nombre, descripcion, tipo_plan, duracion_semanas,
          dias_semana, nivel_dificultad
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING rutina_id`,
                [
                    usuario_id,
                    datosRutina.nombre,
                    datosRutina.descripcion,
                    datosRutina.tipo_plan,
                    datosRutina.duracion_semanas,
                    datosRutina.dias_semana,
                    datosRutina.nivel_dificultad,
                ]
            );

            const rutina_id = resultRutina.rows[0].rutina_id;

            // 2. Crear sesiones (días de entrenamiento)
            for (const sesion of datosRutina.sesiones) {
                const resultSesion = await client.query(
                    `INSERT INTO sesiones_rutina (
            rutina_id, dia_semana, nombre_sesion, duracion_estimada, enfoque
          ) VALUES ($1, $2, $3, $4, $5)
          RETURNING sesion_rutina_id`,
                    [
                        rutina_id,
                        sesion.dia_semana,
                        sesion.nombre_sesion,
                        sesion.duracion_estimada,
                        sesion.enfoque,
                    ]
                );

                const sesion_rutina_id = resultSesion.rows[0].sesion_rutina_id;

                // 3. Crear ejercicios para cada sesión
                for (const ejercicio of sesion.ejercicios) {
                    await client.query(
                        `INSERT INTO ejercicios_rutina (
              sesion_rutina_id, ejercicio_api_id, nombre_ejercicio,
              series_objetivo, repeticiones_objetivo, peso_inicial,
              descanso_segundos, notas, orden_ejecucion
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
                        [
                            sesion_rutina_id,
                            ejercicio.ejercicio_api_id,
                            ejercicio.nombre_ejercicio,
                            ejercicio.series_objetivo,
                            ejercicio.repeticiones_objetivo,
                            ejercicio.peso_inicial || 0,
                            ejercicio.descanso_segundos || 90,
                            ejercicio.notas,
                            ejercicio.orden_ejecucion,
                        ]
                    );
                }
            }

            await client.query('COMMIT');
            return rutina_id;
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    // Obtener rutina activa del usuario
    async obtenerRutinaActiva(usuario_id) {
        const result = await pool.query(
            `SELECT 
        r.*,
        json_agg(
          json_build_object(
            'sesion_rutina_id', s.sesion_rutina_id,
            'dia_semana', s.dia_semana,
            'nombre_sesion', s.nombre_sesion,
            'duracion_estimada', s.duracion_estimada,
            'enfoque', s.enfoque,
            'ejercicios', (
              SELECT COALESCE(json_agg(
                json_build_object(
                  'ejercicio_rutina_id', e.ejercicio_rutina_id,
                  'nombre_ejercicio', e.nombre_ejercicio,
                  'series_objetivo', e.series_objetivo,
                  'repeticiones_objetivo', e.repeticiones_objetivo,
                  'peso_inicial', e.peso_inicial,
                  'descanso_segundos', e.descanso_segundos,
                  'orden_ejecucion', e.orden_ejecucion
                ) ORDER BY e.orden_ejecucion
              ), '[]'::json)
              FROM ejercicios_rutina e
              WHERE e.sesion_rutina_id = s.sesion_rutina_id
            )
          ) ORDER BY s.dia_semana
        ) as sesiones
       FROM rutinas r
       JOIN sesiones_rutina s ON r.rutina_id = s.rutina_id
       WHERE r.usuario_id = $1 AND r.activa = true
       GROUP BY r.rutina_id`,
            [usuario_id]
        );
        return result.rows[0];
    }

    async registrarEntrenamiento(datos) {
        let fecha;
        const str = String(datos.fecha);

        if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
            fecha = str;
        } else {
            const d = new Date();
            fecha = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        }

        const result = await pool.query(
            `INSERT INTO entrenamientos_completados (
            usuario_id, sesion_rutina_id, fecha_entrenamiento,
            duracion_real, calorias_quemadas, rpe_general, notas
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING entrenamiento_id`,
            [
                datos.usuario_id,
                datos.sesion_rutina_id,
                fecha,
                datos.duracion_real,
                datos.calorias_quemadas || null,
                datos.rpe_general || null,
                datos.notas || null,
            ]
        );
        return result.rows[0];
    }

    // Registrar serie completada individual (RF-05)
    async registrarSerie(entrenamiento_id, datos) {
        const result = await pool.query(
            `INSERT INTO entrenamientos_series (
        entrenamiento_id, ejercicio_rutina_id, numero_serie,
        peso_kg, repeticiones, rpe, completada
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING serie_id`,
            [
                entrenamiento_id,
                datos.ejercicio_rutina_id,
                datos.numero_serie,
                datos.peso_kg,
                datos.repeticiones,
                datos.rpe || null,
                datos.completada,
            ]
        );
        return result.rows[0];
    }

    // ✅ Registrar todas las series en una sola query batch (RF-05)
    async registrarSeriesBatch(entrenamiento_id, series) {
        if (!series || series.length === 0) return [];

        const valores = [];
        const placeholders = series.map((s, i) => {
            const base = i * 7;
            valores.push(
                entrenamiento_id,
                s.ejercicio_rutina_id,
                s.numero_serie,
                parseFloat(s.peso_kg) || 0,
                parseInt(s.repeticiones),
                s.rpe || null,
                s.completada ?? true
            );
            return `($${base + 1},$${base + 2},$${base + 3},$${base + 4},$${base + 5},$${base + 6},$${base + 7})`;
        });

        const result = await pool.query(
            `INSERT INTO entrenamientos_series
                (entrenamiento_id, ejercicio_rutina_id, numero_serie, peso_kg, repeticiones, rpe, completada)
             VALUES ${placeholders.join(',')}
             RETURNING *`,
            valores
        );

        return result.rows;
    }

    // Obtener progreso para adaptación (RF-06)
    async obtenerProgresoEjercicio(ejercicio_rutina_id, ultimas_sesiones = 3) {
        const result = await pool.query(
            `SELECT 
        es.peso_kg,
        es.repeticiones,
        es.rpe,
        ec.fecha_entrenamiento
       FROM entrenamientos_series es
       JOIN entrenamientos_completados ec ON es.entrenamiento_id = ec.entrenamiento_id
       WHERE es.ejercicio_rutina_id = $1
       ORDER BY ec.fecha_entrenamiento DESC
       LIMIT $2`,
            [ejercicio_rutina_id, ultimas_sesiones * 4]
        );
        return result.rows;
    }

    // Adaptar ejercicio (RF-06)
    async adaptarEjercicio(ejercicio_rutina_id, nuevoPeso, nuevasSeries) {
        const result = await pool.query(
            `UPDATE ejercicios_rutina
       SET peso_inicial = $1,
           series_objetivo = $2,
           fecha_adaptacion = CURRENT_TIMESTAMP
       WHERE ejercicio_rutina_id = $3
       RETURNING *`,
            [nuevoPeso, nuevasSeries, ejercicio_rutina_id]
        );
        return result.rows[0];
    }

    // Obtener sesiones completadas en la semana actual (lunes a domingo)
    async obtenerSesionesCompletadasSemana(usuario_id) {
        const result = await pool.query(
            `SELECT DISTINCT ec.sesion_rutina_id
             FROM entrenamientos_completados ec
             WHERE ec.usuario_id = $1
               AND ec.fecha_entrenamiento >= DATE_TRUNC('week', CURRENT_DATE)
               AND ec.fecha_entrenamiento < DATE_TRUNC('week', CURRENT_DATE) + INTERVAL '7 days'`,
            [usuario_id]
        );
        return result.rows;
    }

    // Obtener estadísticas de entrenamientos (RF-12)
    async obtenerEstadisticas(usuario_id, dias = 30) {
        const result = await pool.query(
            `SELECT 
        COUNT(DISTINCT DATE(fecha_entrenamiento)) as dias_entrenados,
        COUNT(*) as total_entrenamientos,
        SUM(duracion_real) as minutos_totales,
        AVG(duracion_real) as duracion_promedio,
        AVG(rpe_general) as rpe_promedio,
        SUM(calorias_quemadas) as calorias_totales
       FROM entrenamientos_completados
       WHERE usuario_id = $1
         AND fecha_entrenamiento >= CURRENT_DATE - INTERVAL '${dias} days'`,
            [usuario_id]
        );
        return result.rows[0];
    }
}

export default new RutinasRepository();