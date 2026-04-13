import pool from '../config/db.js';

class UsuarioRepository {
    // Crear usuario (RF-01)
    async crear(datos) {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            const resultUsuario = await client.query(
                `INSERT INTO usuarios (
                email, password_hash, nombre, apellido, fecha_nacimiento, genero, nivel_actividad
            ) VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING 
                usuario_id, email, nombre, apellido, fecha_nacimiento, genero,
                nivel_actividad, rol, fecha_creacion`,
                [
                    datos.email,
                    datos.password_hash,
                    datos.nombre,
                    datos.apellido,
                    datos.fecha_nacimiento,
                    datos.genero,
                    datos.nivel_actividad,
                ]
            );

            const usuario = resultUsuario.rows[0];
            await client.query('COMMIT');
            return usuario;
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    // Buscar por email
    async buscarPorEmail(email) {
        const result = await pool.query(
            'SELECT * FROM usuarios WHERE email = $1',
            [email]
        );
        return result.rows[0];
    }

    // Buscar por ID
    async buscarPorId(usuario_id) {
        const result = await pool.query(
            `SELECT 
        usuario_id, email, nombre, apellido, fecha_nacimiento, genero,
        nivel_actividad, objetivo_peso, objetivo_calorias, rol,
        unidad_sistema, idioma_preferido, notificaciones_activas,
        fecha_creacion, ultima_actualizacion
      FROM usuarios 
      WHERE usuario_id = $1`,
            [usuario_id]
        );
        return result.rows[0];
    }

    // Actualizar perfil
    async actualizarPerfil(usuario_id, datos) {
        const campos = [];
        const valores = [];
        let contador = 1;

        for (const [campo, valor] of Object.entries(datos)) {
            if (valor !== undefined) {
                campos.push(`${campo} = $${contador}`);
                valores.push(valor);
                contador++;
            }
        }

        if (campos.length === 0) {
            throw new Error('No hay datos para actualizar');
        }

        valores.push(usuario_id);

        const query = `
      UPDATE usuarios 
      SET ${campos.join(', ')}, ultima_actualizacion = CURRENT_TIMESTAMP
      WHERE usuario_id = $${contador}
      RETURNING usuario_id, email, nombre, apellido, nivel_actividad, objetivo_peso
    `;

        const result = await pool.query(query, valores);
        return result.rows[0];
    }

    // Verificar si existe email
    async existeEmail(email) {
        const result = await pool.query(
            'SELECT EXISTS(SELECT 1 FROM usuarios WHERE email = $1)',
            [email]
        );
        return result.rows[0].exists;
    }

    // Guardar refresh token
    async guardarRefreshToken(usuario_id, token, expiraEn) {
        await pool.query(
            `INSERT INTO refresh_tokens (usuario_id, token, expira_en)
       VALUES ($1, $2, $3)
       ON CONFLICT (usuario_id) 
       DO UPDATE SET token = $2, expira_en = $3, fecha_creacion = CURRENT_TIMESTAMP`,
            [usuario_id, token, expiraEn]
        );
    }

    // Verificar refresh token
    async verificarRefreshToken(token) {
        const result = await pool.query(
            `SELECT rt.*, u.usuario_id, u.email, u.rol
       FROM refresh_tokens rt
       JOIN usuarios u ON rt.usuario_id = u.usuario_id
       WHERE rt.token = $1 AND rt.expira_en > CURRENT_TIMESTAMP`,
            [token]
        );
        return result.rows[0];
    }

    // Revocar refresh token
    async revocarRefreshToken(usuario_id) {
        await pool.query(
            'DELETE FROM refresh_tokens WHERE usuario_id = $1',
            [usuario_id]
        );
    }
}

export default new UsuarioRepository();