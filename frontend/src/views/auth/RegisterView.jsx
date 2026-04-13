import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthViewModel } from '@/viewmodels/useAuthViewModel';
import { NIVELES_ACTIVIDAD, GENEROS } from '@/models/Usuario';

const RegisterView = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirmarPassword: '',
        nombre: '',
        apellido: '',
        fecha_nacimiento: '',
        genero: '',
        nivel_actividad: '',
    });

    const [mostrarPassword, setMostrarPassword] = useState(false);
    const [mostrarConfirmar, setMostrarConfirmar] = useState(false);

    const { handleRegistro, isLoading, validationErrors } = useAuthViewModel();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        await handleRegistro(formData);
    };

    return (
        <div className="min-h-screen w-full bg-[#0B0F19] flex flex-col">

            {/* NAV */}
            <nav className="flex items-center justify-between px-6 py-4 border-b border-white/5 shrink-0">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-linear-to-br from-[#7C3AED] to-[#22D3EE] flex items-center justify-center">
                        <span className="text-white font-bold text-sm">A</span>
                    </div>
                    <span className="text-white font-bold" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Athlix</span>
                </div>
                <div className="text-xs text-[#64748B]">
                    ¿Ya tienes cuenta?{' '}
                    <Link to="/login" className="text-[#22D3EE] cursor-pointer">
                        Inicia sesión
                    </Link>
                </div>
            </nav>

            {/* GRID PRINCIPAL — dos columnas reales */}
            <div className="flex-1 lg:grid lg:grid-cols-[1.1fr_0.9fr]">

                {/* COLUMNA IZQUIERDA — formulario */}
                <div className="flex items-start justify-center p-8 overflow-y-auto border-r border-white/5">
                    <div className="w-full max-w-md">
                        <h1 className="text-2xl font-bold text-white mt-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                            Comienza tu viaje
                        </h1>
                        <p className="text-[#64748B] text-xs mt-2 mb-6">
                            Crea tu cuenta gratuita de Athlix y lleva el control de tu rendimiento
                        </p>

                        <form onSubmit={handleSubmit}>
                            {/* SECCIÓN CUENTA */}
                            <div className="uppercase tracking-widest text-[10px] text-[#64748B] border-b border-white/5 pb-2 mb-4">
                                Información de cuenta
                            </div>

                            <div className="mb-4">
                                <label className="block text-[11px] text-[#64748B] mb-1.5">
                                    Email <span className="text-[#E24B4A]">*</span>
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="tu@email.com"
                                    className="w-full bg-[#111827] border border-white/[0.07] rounded-xl px-3 py-2.5 text-[#F1F5F9] text-xs outline-none focus:border-[#7C3AED] transition"
                                />
                                {validationErrors.email && (
                                    <p className="text-[#F87171] text-[10px] mt-1">{validationErrors.email}</p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-3 mb-1">
                                <div>
                                    <label className="block text-[11px] text-[#64748B] mb-1.5">
                                        Contraseña <span className="text-[#E24B4A]">*</span>
                                    </label>
                                    <div className="relative">
                                        <input
                                            type={mostrarPassword ? 'text' : 'password'}
                                            name="password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            placeholder="••••••••"
                                            className="w-full bg-[#111827] border border-white/[0.07] rounded-xl px-3 py-2.5 pr-9 text-[#F1F5F9] text-xs outline-none focus:border-[#7C3AED] transition"
                                        />
                                        <button type="button" onClick={() => setMostrarPassword(p => !p)}
                                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-white transition">
                                            {mostrarPassword
                                                ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" /><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" /><line x1="1" y1="1" x2="23" y2="23" /></svg>
                                                : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                                            }
                                        </button>
                                    </div>
                                    {validationErrors.password && (
                                        <p className="text-[#F87171] text-[10px] mt-1">{validationErrors.password}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-[11px] text-[#64748B] mb-1.5">
                                        Confirmar contraseña <span className="text-[#E24B4A]">*</span>
                                    </label>
                                    <div className="relative">
                                        <input
                                            type={mostrarConfirmar ? 'text' : 'password'}
                                            name="confirmarPassword"
                                            value={formData.confirmarPassword}
                                            onChange={handleChange}
                                            placeholder="••••••••"
                                            className="w-full bg-[#111827] border border-white/[0.07] rounded-xl px-3 py-2.5 pr-9 text-[#F1F5F9] text-xs outline-none focus:border-[#7C3AED] transition"
                                        />
                                        <button type="button" onClick={() => setMostrarConfirmar(p => !p)}
                                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-white transition">
                                            {mostrarConfirmar
                                                ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" /><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" /><line x1="1" y1="1" x2="23" y2="23" /></svg>
                                                : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                                            }
                                        </button>
                                    </div>
                                    {validationErrors.confirmarPassword && (
                                        <p className="text-[#F87171] text-[10px] mt-1">{validationErrors.confirmarPassword}</p>
                                    )}
                                </div>
                            </div>

                            <p className="text-[10px] text-[#64748B] mb-6">
                                Min. 8 caracteres, 1 mayúscula, 1 número
                            </p>

                            {/* SECCIÓN PERSONAL */}
                            <div className="uppercase tracking-widest text-[10px] text-[#64748B] border-b border-white/5 pb-2 mb-4">
                                Información personal
                            </div>

                            <div className="grid grid-cols-2 gap-3 mb-3">
                                <div>
                                    <label className="block text-[11px] text-[#64748B] mb-1.5">
                                        Nombre <span className="text-[#E24B4A]">*</span>
                                    </label>
                                    <input
                                        name="nombre"
                                        value={formData.nombre}
                                        onChange={handleChange}
                                        placeholder="Juan"
                                        className="w-full bg-[#111827] border border-white/[0.07] rounded-xl px-3 py-2.5 text-[#F1F5F9] text-xs outline-none focus:border-[#7C3AED] transition"
                                    />
                                    {validationErrors.nombre && (
                                        <p className="text-[#F87171] text-[10px] mt-1">{validationErrors.nombre}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-[11px] text-[#64748B] mb-1.5">
                                        Apellido <span className="text-[#E24B4A]">*</span>
                                    </label>
                                    <input
                                        name="apellido"
                                        value={formData.apellido}
                                        onChange={handleChange}
                                        placeholder="Pérez"
                                        className="w-full bg-[#111827] border border-white/[0.07] rounded-xl px-3 py-2.5 text-[#F1F5F9] text-xs outline-none focus:border-[#7C3AED] transition"
                                    />
                                    {validationErrors.apellido && (
                                        <p className="text-[#F87171] text-[10px] mt-1">{validationErrors.apellido}</p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 mb-3">
                                <div>
                                    <label className="block text-[11px] text-[#64748B] mb-1.5">
                                        Fecha de nacimiento <span className="text-[#E24B4A]">*</span>
                                    </label>
                                    <input
                                        type="date"
                                        name="fecha_nacimiento"
                                        value={formData.fecha_nacimiento}
                                        onChange={handleChange}
                                        className="w-full bg-[#111827] border border-white/[0.07] rounded-xl px-3 py-2.5 text-[#F1F5F9] text-xs outline-none focus:border-[#7C3AED] transition"
                                    />
                                    {validationErrors.fecha_nacimiento && (
                                        <p className="text-[#F87171] text-[10px] mt-1">{validationErrors.fecha_nacimiento}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-[11px] text-[#64748B] mb-1.5">
                                        Género <span className="text-[#E24B4A]">*</span>
                                    </label>
                                    <select
                                        name="genero"
                                        value={formData.genero}
                                        onChange={handleChange}
                                        className="w-full bg-[#111827] border border-white/[0.07] rounded-xl px-3 py-2.5 text-[#F1F5F9] text-xs outline-none focus:border-[#7C3AED] transition"
                                    >
                                        <option value="" disabled>Selecciona una opción</option>
                                        {GENEROS.map((option) => (
                                            <option key={option.value} value={option.value} className="bg-[#0B0F19]">
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                    {validationErrors.genero && (
                                        <p className="text-[#F87171] text-[10px] mt-1">{validationErrors.genero}</p>
                                    )}
                                </div>
                            </div>

                            <div className="mb-6">
                                <label className="block text-[11px] text-[#64748B] mb-1.5">
                                    Nivel de actividad física <span className="text-[#E24B4A]">*</span>
                                </label>
                                <select
                                    name="nivel_actividad"
                                    value={formData.nivel_actividad}
                                    onChange={handleChange}
                                    className="w-full bg-[#111827] border border-white/[0.07] rounded-xl px-3 py-2.5 text-[#F1F5F9] text-xs outline-none focus:border-[#7C3AED] transition"
                                >
                                    <option value="" disabled>Selecciona una opción</option>
                                    {NIVELES_ACTIVIDAD.map((option) => (
                                        <option key={option.value} value={option.value} className="bg-[#0B0F19]">
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                                {validationErrors.nivel_actividad && (
                                    <p className="text-[#F87171] text-[10px] mt-1">{validationErrors.nivel_actividad}</p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full py-3 rounded-xl text-white font-semibold text-sm hover:opacity-90 transition disabled:opacity-50"
                                style={{ background: 'linear-gradient(135deg, #7C3AED, #6D28D9)', fontFamily: 'Space Grotesk, sans-serif' }}
                            >
                                {isLoading ? 'Procesando...' : 'Crear cuenta'}
                            </button>

                            <div className="text-center text-xs text-[#64748B] mt-4 lg:hidden">
                                ¿Ya tienes cuenta?{' '}
                                <Link to="/login" className="text-[#22D3EE]">Inicia sesión</Link>
                            </div>
                        </form>
                    </div>
                </div>

                {/* COLUMNA DERECHA — panel visual */}
                <div className="hidden lg:flex flex-col justify-between bg-[#111827]/50 p-10">

                    <div>
                        <div className="text-[10px] uppercase tracking-widest text-[#64748B] mb-5">
                            Controla desde el primer día
                        </div>

                        <div className="flex flex-col gap-3">
                            <div className="bg-[#111827] rounded-xl border border-white/5 p-3 flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm shrink-0" style={{ background: 'rgba(245,158,11,0.15)' }}>🔥</div>
                                <div>
                                    <div className="text-xs font-medium text-[#F1F5F9] mb-0.5">Calorías & macros</div>
                                    <div className="text-[11px] text-[#64748B]">Registra comidas, proteína, carbs y grasas</div>
                                </div>
                            </div>

                            <div className="bg-[#111827] rounded-xl border border-white/5 p-3 flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm shrink-0" style={{ background: 'rgba(34,211,238,0.12)' }}>💧</div>
                                <div>
                                    <div className="text-xs font-medium text-[#F1F5F9] mb-0.5">Objetivos de hidratación</div>
                                    <div className="text-[11px] text-[#64748B]">Consumo diario de agua y recordatorios</div>
                                </div>
                            </div>

                            <div className="bg-[#111827] rounded-xl border border-white/5 p-3 flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm shrink-0" style={{ background: 'rgba(124,58,237,0.15)' }}>⚡</div>
                                <div>
                                    <div className="text-xs font-medium text-[#F1F5F9] mb-0.5">Rutinas de entrenamiento</div>
                                    <div className="text-[11px] text-[#64748B]">Superior, inferior y sesiones completas</div>
                                </div>
                            </div>

                            <div className="bg-[#111827] rounded-xl border border-white/5 p-3 flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm shrink-0" style={{ background: 'rgba(16,185,129,0.12)' }}>📈</div>
                                <div>
                                    <div className="text-xs font-medium text-[#F1F5F9] mb-0.5">Progreso de peso</div>
                                    <div className="text-[11px] text-[#64748B]">Gráficos y métricas corporales a lo largo del tiempo</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Rings + tagline al fondo */}
                    <div className="border-t border-white/5 pt-6">
                        <div className="flex items-center gap-3 mb-4">
                            <svg width="44" height="44" viewBox="0 0 44 44">
                                <circle cx="22" cy="22" r="17" fill="none" stroke="rgba(245,158,11,0.15)" strokeWidth="5" />
                                <circle cx="22" cy="22" r="17" fill="none" stroke="#F59E0B" strokeWidth="5" strokeDasharray="107" strokeDashoffset="27" strokeLinecap="round" transform="rotate(-90 22 22)" />
                                <text x="22" y="26" textAnchor="middle" fill="white" fontSize="8" fontWeight="600" fontFamily="Inter">750</text>
                            </svg>
                            <svg width="44" height="44" viewBox="0 0 44 44">
                                <circle cx="22" cy="22" r="17" fill="none" stroke="rgba(34,211,238,0.12)" strokeWidth="5" />
                                <circle cx="22" cy="22" r="17" fill="none" stroke="#22D3EE" strokeWidth="5" strokeDasharray="107" strokeDashoffset="42" strokeLinecap="round" transform="rotate(-90 22 22)" />
                                <text x="22" y="26" textAnchor="middle" fill="white" fontSize="8" fontWeight="600" fontFamily="Inter">1.8L</text>
                            </svg>
                            <svg width="44" height="44" viewBox="0 0 44 44">
                                <circle cx="22" cy="22" r="17" fill="none" stroke="rgba(124,58,237,0.15)" strokeWidth="5" />
                                <circle cx="22" cy="22" r="17" fill="none" stroke="#7C3AED" strokeWidth="5" strokeDasharray="107" strokeDashoffset="21" strokeLinecap="round" transform="rotate(-90 22 22)" />
                                <text x="22" y="26" textAnchor="middle" fill="white" fontSize="8" fontWeight="600" fontFamily="Inter">4/5</text>
                            </svg>
                        </div>
                        <span className="font-semibold text-sm text-[#F1F5F9] block mb-1" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                            Únete a miles de atletas
                        </span>
                        <p className="text-[11px] text-[#64748B]">
                            ya cumpliendo sus metas diarias con Athlix
                        </p>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default RegisterView;
