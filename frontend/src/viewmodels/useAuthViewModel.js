import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '@/stores/authStore';
import useUIStore from '@/stores/uiStore';

export function useAuthViewModel() {
    const navigate = useNavigate();
    const [validationErrors, setValidationErrors] = useState({});

    const {
        usuario,
        isAuthenticated,
        isLoading,
        error,
        registrar,
        login,
        logout,
        limpiarError,
    } = useAuthStore();

    const { mostrarExito, mostrarError } = useUIStore();

    // ==========================================
    // VALIDACIONES
    // ==========================================

    const validarEmail = (email) => {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    };

    const validarPassword = (password) => {
        const errores = [];
        if (password.length < 8) errores.push('Mínimo 8 caracteres');
        if (!/[A-Z]/.test(password)) errores.push('Al menos una mayúscula');
        if (!/[a-z]/.test(password)) errores.push('Al menos una minúscula');
        if (!/\d/.test(password)) errores.push('Al menos un número');
        if (!/[@$!%*?&]/.test(password)) errores.push('Al menos un carácter especial');
        return errores;
    };

    // ==========================================
    // ACCIONES
    // ==========================================

    const handleRegistro = useCallback(async (datos) => {
        setValidationErrors({});

        // Validar
        const errores = {};

        if (!validarEmail(datos.email)) {
            errores.email = 'Email inválido';
        }

        const erroresPassword = validarPassword(datos.password);
        if (erroresPassword.length > 0) {
            errores.password = erroresPassword.join(', ');
        }

        if (datos.password !== datos.confirmarPassword) {
            errores.confirmarPassword = 'Las contraseñas no coinciden';
        }

        if (!datos.nombre?.trim()) {
            errores.nombre = 'El nombre es requerido';
        }

        if (!datos.fecha_nacimiento) {
            errores.fecha_nacimiento = 'La fecha de nacimiento es requerida';
        }

        if (Object.keys(errores).length > 0) {
            setValidationErrors(errores);
            return false;
        }

        try {
            await registrar(datos);
            mostrarExito('¡Registro exitoso! Bienvenido a Athlix');
            navigate('/onboarding');
            return true;
        } catch (error) {
            mostrarError(error.mensaje || 'Error al registrar');
            return false;
        }
    }, [registrar, navigate, mostrarExito, mostrarError]);

    const handleLogin = useCallback(async (email, password) => {
        setValidationErrors({});

        if (!email || !password) {
            setValidationErrors({
                general: 'Email y contraseña son requeridos',
            });
            return false;
        }

        try {
            await login(email, password);
            const { usuario: u } = useAuthStore.getState();
            mostrarExito('¡Bienvenido de nuevo!', `Hola, ${u?.nombre || ''} 👋`);
            navigate('/dashboard');
            return true;
        } catch (error) {
            mostrarError(error.mensaje || 'Credenciales inválidas');
            return false;
        }
    }, [login, navigate, mostrarExito, mostrarError]);

    const handleLogout = useCallback(async () => {
        await logout();
        mostrarExito('Sesión cerrada correctamente');
        navigate('/login');
    }, [logout, navigate, mostrarExito]);

    // ==========================================
    // RETORNO
    // ==========================================

    return {
        // Estado
        usuario,
        isAuthenticated,
        isLoading,
        error,
        validationErrors,

        // Acciones
        handleRegistro,
        handleLogin,
        handleLogout,
        limpiarError,
        setValidationErrors,

        // Utilidades
        validarEmail,
        validarPassword,
    };
}