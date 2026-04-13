import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthViewModel } from '@/viewmodels/useAuthViewModel';

const LoginView = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });

    const [showPassword, setShowPassword] = useState(false);

    const { handleLogin, isLoading, validationErrors } = useAuthViewModel();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        await handleLogin(formData.email, formData.password);
    };

    return (
        <div className="min-h-screen w-full bg-[#0B0F19] flex flex-col">
            <nav className="flex items-center justify-between px-6 py-4">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-linear-to-br from-[#7C3AED] to-[#22D3EE] flex items-center justify-center">
                        <span className="text-white font-bold">A</span>
                    </div>
                    <span className="text-white font-[Space_Grotesk] font-bold">Athlix</span>
                </div>
                <div className="hidden lg:flex items-center gap-2 text-sm text-[#94A3B8]">
                    <span>¿No tienes cuenta?</span>
                    <Link to="/registro" className="text-[#22D3EE] hover:underline">
                        Regístrate
                    </Link>
                </div>
            </nav>

            <div className="flex flex-1 lg:grid lg:grid-cols-[1.1fr_0.9fr]">
                <div className="flex-1 flex items-center justify-center p-6">
                    <div className="w-full max-w-lg rounded-3xl bg-[#0B0F19] p-8 lg:p-12 shadow-lg shadow-black/20">
                        <h1 className="text-white font-[Space Grotesk] font-bold text-2xl lg:text-3xl mb-2">
                            Bienvenido de nuevo
                        </h1>
                        <p className="text-[#94A3B8] mb-8">
                            Inicia sesión en tu panel de rendimiento
                        </p>

                        <form onSubmit={handleSubmit}>
                            <div className="mb-4">
                                <label htmlFor="email" className="block text-[11px] tracking-widest text-[#64748B] uppercase mb-2">
                                    Correo electrónico
                                </label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="tu@email.com"
                                    className="w-full bg-[#111827] border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-[#64748B] focus:border-[#7C3AED] focus:outline-none transition"
                                />
                                {validationErrors.email && (
                                    <p className="text-red-400 text-xs mt-1">{validationErrors.email}</p>
                                )}
                            </div>

                            <div className="mb-2">
                                <label htmlFor="password" className="block text-[11px] tracking-widest text-[#64748B] uppercase mb-2">
                                    Contraseña
                                </label>
                                <div className="relative">
                                    <input
                                        id="password"
                                        name="password"
                                        type={showPassword ? 'text' : 'password'}
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="••••••••"
                                        className="w-full bg-[#111827] border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-[#64748B] focus:border-[#7C3AED] focus:outline-none transition pr-11"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(prev => !prev)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-white transition"
                                    >
                                        {showPassword ? (
                                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                                                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                                                <line x1="1" y1="1" x2="23" y2="23" />
                                            </svg>
                                        ) : (
                                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                                <circle cx="12" cy="12" r="3" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                                {validationErrors.password && (
                                    <p className="text-red-400 text-xs mt-1">{validationErrors.password}</p>
                                )}
                            </div>

                            {validationErrors.general && (
                                <div className="mb-4 p-3 bg-white/5 border border-white/10 rounded-xl">
                                    <p className="text-red-400 text-xs">{validationErrors.general}</p>
                                </div>
                            )}

                            <div className="my-6 border-t border-white/5" />

                            <button
                                type="submit"
                                disabled={isLoading}
                                className={`w-full rounded-xl py-3 font-semibold font-[Space Grotesk] text-white bg-linear-to-r from-[#7C3AED] to-[#6D28D9] transition hover:opacity-90 ${isLoading ? 'opacity-70 cursor-not-allowed' : ''
                                    }`}
                            >
                                {isLoading ? 'Procesando...' : 'Iniciar Sesión'}
                            </button>

                        </form>
                    </div>
                </div>

                <div className="hidden lg:flex flex-col justify-between bg-[#111827]/50 rounded-3xl p-8">
                    <div>
                        <div className="text-[#64748B] text-[11px] tracking-widest uppercase mb-6">
                            LO QUE OBTIENES
                        </div>

                        <div className="space-y-4">
                            <div className="bg-[#111827] rounded-xl border border-white/5 p-4 flex items-start gap-3">
                                <div className="w-10 h-10 rounded-lg bg-amber-500/15 flex items-center justify-center">
                                    <span className="text-amber-400 text-lg">⭘</span>
                                </div>
                                <div>
                                    <div className="text-white text-sm font-semibold">Anillos de progreso</div>
                                    <div className="text-[#94A3B8] text-[12px]">Controla calorías, hidratación y entrenos</div>
                                </div>
                            </div>

                            <div className="bg-[#111827] rounded-xl border border-white/5 p-4 flex items-start gap-3">
                                <div className="w-10 h-10 rounded-lg bg-sky-500/15 flex items-center justify-center">
                                    <span className="text-sky-400 text-lg">📊</span>
                                </div>
                                <div>
                                    <div className="text-white text-sm font-semibold">Tablero inteligente</div>
                                    <div className="text-[#94A3B8] text-[12px]">Tendencias de peso, macros y feed de actividad</div>
                                </div>
                            </div>

                            <div className="bg-[#111827] rounded-xl border border-white/5 p-4 flex items-start gap-3">
                                <div className="w-10 h-10 rounded-lg bg-purple-500/15 flex items-center justify-center">
                                    <span className="text-purple-400 text-lg">⚡</span>
                                </div>
                                <div>
                                    <div className="text-white text-sm font-semibold">Seguimiento de entrenos</div>
                                    <div className="text-[#94A3B8] text-[12px]">Registra ejercicios, series y calorías quemadas</div>
                                </div>
                            </div>

                            <div className="bg-[#111827] rounded-xl border border-white/5 p-4 flex items-start gap-3">
                                <div className="w-10 h-10 rounded-lg bg-cyan-500/15 flex items-center justify-center">
                                    <span className="text-cyan-400 text-lg">💧</span>
                                </div>
                                <div>
                                    <div className="text-white text-sm font-semibold">Monitor de hidratación</div>
                                    <div className="text-[#94A3B8] text-[12px]">Consumo diario de agua con recordatorios</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8">
                        <div className="flex items-center gap-4 mb-3">
                            <div className="w-10 h-10 rounded-full border border-amber-500/40 flex items-center justify-center">
                                <svg width="24" height="24" viewBox="0 0 24 24" className="text-amber-400">
                                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" opacity="0.2" />
                                    <path d="M12 2a10 10 0 1 1 0 20" stroke="currentColor" strokeWidth="2" fill="none" />
                                </svg>
                            </div>
                            <div className="w-10 h-10 rounded-full border border-cyan-500/40 flex items-center justify-center">
                                <svg width="24" height="24" viewBox="0 0 24 24" className="text-cyan-400">
                                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" opacity="0.2" />
                                    <path d="M12 2a10 10 0 1 1 0 20" stroke="currentColor" strokeWidth="2" fill="none" />
                                </svg>
                            </div>
                            <div className="w-10 h-10 rounded-full border border-purple-500/40 flex items-center justify-center">
                                <svg width="24" height="24" viewBox="0 0 24 24" className="text-purple-400">
                                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" opacity="0.2" />
                                    <path d="M12 2a10 10 0 1 1 0 20" stroke="currentColor" strokeWidth="2" fill="none" />
                                </svg>
                            </div>
                        </div>
                        <div>
                            <div className="text-white font-semibold">Tus anillos diarios te esperan</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginView;