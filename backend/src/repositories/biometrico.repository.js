import pool from '../config/db.js';

class BiometricoRepository {
    // Crear registro biométrico (RF-01, RF-03)
    async crear(usuario_id, datos) {
        const result = await pool.query(
            `INSERT INTO historial_biometrico (
        usuario_id, peso, altura, porcentaje_grasa, masa_muscular,
        imc, tmb, tdee
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *`,
            [
                usuario_id,
                datos.peso,
                datos.altura,
                datos.porcentaje_grasa,
                datos.masa_muscular,
                datos.imc,
                datos.tmb,
                datos.tdee,
            ]
        );
        return result.rows[0];
    }

    // Obtener último registro
    async obtenerUltimo(usuario_id) {
        const result = await pool.query(
            `SELECT * FROM historial_biometrico
       WHERE usuario_id = $1
       ORDER BY fecha_registro DESC
       LIMIT 1`,
            [usuario_id]
        );
        return result.rows[0];
    }

    // Obtener historial completo
    async obtenerHistorial(usuario_id, limite = 30) {
        const result = await pool.query(
            `SELECT * FROM historial_biometrico
       WHERE usuario_id = $1
       ORDER BY fecha_registro DESC
       LIMIT $2`,
            [usuario_id, limite]
        );
        return result.rows;
    }

    // Obtener historial para ML (RF-11)
    async obtenerHistorialParaPrediccion(usuario_id) {
        const result = await pool.query(
            `SELECT 
        fecha_registro,
        peso,
        imc,
        porcentaje_grasa,
        masa_muscular
       FROM historial_biometrico
       WHERE usuario_id = $1
       ORDER BY fecha_registro ASC`,
            [usuario_id]
        );
        return result.rows;
    }

    // Obtener estadísticas de evolución
    async obtenerEstadisticas(usuario_id, dias = 30) {
        const result = await pool.query(
            `SELECT 
        COUNT(*) as total_registros,
        AVG(peso) as peso_promedio,
        MIN(peso) as peso_minimo,
        MAX(peso) as peso_maximo,
        (SELECT peso FROM historial_biometrico 
         WHERE usuario_id = $1 
         ORDER BY fecha_registro ASC LIMIT 1) as peso_inicial,
        (SELECT peso FROM historial_biometrico 
         WHERE usuario_id = $1 
         ORDER BY fecha_registro DESC LIMIT 1) as peso_actual
       FROM historial_biometrico
       WHERE usuario_id = $1 
         AND fecha_registro >= CURRENT_DATE - INTERVAL '${dias} days'`,
            [usuario_id]
        );
        return result.rows[0];
    }
}

export default new BiometricoRepository();