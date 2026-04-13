import bcrypt from 'bcryptjs';
import {
    generateAccessToken,
    generateRefreshToken,
    verifyRefreshToken,
} from '../config/jwt.js';
import usuarioRepository from '../repositories/usuario.repository.js';

class AuthService {
    // ==========================================
    // REGISTRO DE USUARIO (RF-01)
    // ==========================================

    async registrar(datos) {
        // Verificar si el email ya existe
        const existeEmail = await usuarioRepository.existeEmail(datos.email);
        if (existeEmail) {
            throw new Error('El email ya está registrado');
        }

        // Hashear contraseña (RNF-04: bcrypt con salt)
        const salt = await bcrypt.genSalt(12);
        const password_hash = await bcrypt.hash(datos.password, salt);

        // Crear usuario
        const usuario = await usuarioRepository.crear({
            ...datos,
            password_hash,
        });

        // Generar tokens
        const tokens = this.generarTokens(usuario);

        // Guardar refresh token
        const expiraEn = new Date();
        expiraEn.setDate(expiraEn.getDate() + 7); // 7 días
        await usuarioRepository.guardarRefreshToken(
            usuario.usuario_id,
            tokens.refreshToken,
            expiraEn
        );

        return {
            usuario: this.sanitizarUsuario(usuario),
            ...tokens,
        };
    }

    // ==========================================
    // LOGIN (RF-02)
    // ==========================================

    async login(email, password) {
        // Buscar usuario
        
        const usuario = await usuarioRepository.buscarPorEmail(email);
        if (!usuario) {
            throw new Error('Credenciales inválidas');
        }

        // Verificar contraseña
        const passwordValido = await bcrypt.compare(password, usuario.password_hash);
        if (!passwordValido) {
            throw new Error('Credenciales inválidas');
        }

        // Generar tokens
        const tokens = this.generarTokens(usuario);

        // Guardar refresh token
        const expiraEn = new Date();
        expiraEn.setDate(expiraEn.getDate() + 7);
        await usuarioRepository.guardarRefreshToken(
            usuario.usuario_id,
            tokens.refreshToken,
            expiraEn
        );

        return {
            usuario: this.sanitizarUsuario(usuario),
            ...tokens,
        };
    }

    // ==========================================
    // REFRESH TOKEN
    // ==========================================

    async refrescarToken(refreshToken) {
        // Verificar token criptográficamente
        let decoded;
        try {
            decoded = verifyRefreshToken(refreshToken);
        } catch (error) {
            throw new Error('Refresh token inválido');
        }

        // Verificar en base de datos
        const tokenData = await usuarioRepository.verificarRefreshToken(refreshToken);
        if (!tokenData) {
            throw new Error('Refresh token no encontrado o expirado');
        }

        // Generar nuevos tokens
        const usuario = await usuarioRepository.buscarPorId(decoded.id);
        const tokens = this.generarTokens(usuario);

        // Actualizar refresh token
        const expiraEn = new Date();
        expiraEn.setDate(expiraEn.getDate() + 7);
        await usuarioRepository.guardarRefreshToken(
            usuario.usuario_id,
            tokens.refreshToken,
            expiraEn
        );

        return tokens;
    }

    // ==========================================
    // LOGOUT
    // ==========================================

    async logout(usuario_id) {
        await usuarioRepository.revocarRefreshToken(usuario_id);
        return { mensaje: 'Sesión cerrada correctamente' };
    }

    // ==========================================
    // CAMBIAR CONTRASEÑA
    // ==========================================

    async cambiarPassword(usuario_id, passwordActual, passwordNuevo) {
        // Obtener usuario con hash actual
        const usuario = await usuarioRepository.buscarPorId(usuario_id);
        const usuarioCompleto = await usuarioRepository.buscarPorEmail(usuario.email);

        // Verificar contraseña actual
        const passwordValido = await bcrypt.compare(
            passwordActual,
            usuarioCompleto.password_hash
        );
        if (!passwordValido) {
            throw new Error('La contraseña actual es incorrecta');
        }

        // Hashear nueva contraseña
        const salt = await bcrypt.genSalt(12);
        const nuevoHash = await bcrypt.hash(passwordNuevo, salt);

        // Actualizar en BD
        await usuarioRepository.actualizarPerfil(usuario_id, {
            password_hash: nuevoHash,
        });

        // Revocar todos los refresh tokens (forzar re-login)
        await usuarioRepository.revocarRefreshToken(usuario_id);

        return { mensaje: 'Contraseña actualizada correctamente' };
    }

    // ==========================================
    // MÉTODOS AUXILIARES
    // ==========================================

    generarTokens(usuario) {
        const payload = {
            id: usuario.usuario_id,
            email: usuario.email,
            rol: usuario.rol,
        };

        return {
            accessToken: generateAccessToken(payload),
            refreshToken: generateRefreshToken(payload),
        };
    }

    sanitizarUsuario(usuario) {
        // Remover campos sensibles
        const { password_hash, ...usuarioSeguro } = usuario;
        return usuarioSeguro;
    }

    // ==========================================
    // PERFIL DE USUARIO (RF-XX)
    // ==========================================

    async obtenerPerfil(usuario_id) {
        const usuario = await usuarioRepository.buscarPorId(usuario_id);
        if (!usuario) {
            throw new Error('Usuario no encontrado');
        }
        return this.sanitizarUsuario(usuario);
    }

    // Validar fortaleza de contraseña
    validarPassword(password) {
        const errores = [];

        if (password.length < 8) {
            errores.push('Debe tener al menos 8 caracteres');
        }
        if (!/[A-Z]/.test(password)) {
            errores.push('Debe contener al menos una mayúscula');
        }
        if (!/[a-z]/.test(password)) {
            errores.push('Debe contener al menos una minúscula');
        }
        if (!/\d/.test(password)) {
            errores.push('Debe contener al menos un número');
        }
        if (!/[@$!%*?&]/.test(password)) {
            errores.push('Debe contener al menos un carácter especial (@$!%*?&)');
        }

        return {
            valido: errores.length === 0,
            errores,
        };
    }
}

export default new AuthService();