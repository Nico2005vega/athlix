import React from 'react';
import { Link } from 'react-router-dom';
import { useDashboardViewModel } from '@/viewmodels/useDashboardViewModel';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const glassCard = {
    background: 'rgba(17,24,39,0.7)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.06)',
    borderRadius: '16px',
};

const BarraProgreso = ({ valor, objetivo, color }) => {
    const pct = Math.min(Math.round((valor / (objetivo || 1)) * 100), 100);
    return (
        <div className="flex items-center gap-3">
            <div className="flex-1 h-2 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
                <div className="h-2 rounded-full transition-all duration-700"
                    style={{ width: `${pct}%`, background: color }} />
            </div>
            <span className="text-xs font-medium w-10 text-right" style={{ color }}>{pct}%</span>
        </div>
    );
};

const ProgresoView = () => {
    const { resumen, progresoDelDia, isLoading, error, refrescar } = useDashboardViewModel();

    const prog = progresoDelDia;

    const mensajesMotivacionales = [
        'La consistencia es la clave del éxito',

    ];
    const mensajeHoy = mensajesMotivacionales[new Date().getDay() % mensajesMotivacionales.length];

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="animate-spin rounded-full h-10 w-10 border-2 border-[#7C3AED] border-t-transparent" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <p className="text-[#F87171] text-sm mb-4">{error}</p>
                    <button onClick={refrescar}
                        className="px-5 py-2.5 rounded-xl text-white text-sm font-medium hover:opacity-90 transition"
                        style={{ background: 'linear-gradient(135deg,#7C3AED,#6D28D9)' }}>
                        Reintentar
                    </button>
                </div>
            </div>
        );
    }

    const calActual = prog?.calorias?.actual || 0;
    const calObj = prog?.calorias?.objetivo || 2000;
    const calRest = Math.max(0, calObj - calActual);
    const protActual = prog?.proteinas?.actual || 0;
    const protObj = prog?.proteinas?.objetivo || 150;
    const hidActual = prog?.hidratacion?.actual || 0;
    const hidObj = prog?.hidratacion?.objetivo || 2000;
    const hidRestL = ((Math.max(0, hidObj - hidActual)) / 1000).toFixed(1);
    const sesionesCompletadas = prog?.entrenamiento?.completadas || 0;
    const totalSesiones = prog?.entrenamiento?.total || 0;
    const entrenoHoy = sesionesCompletadas > 0;
    const todasCompletadas = sesionesCompletadas >= totalSesiones && totalSesiones > 0;
    const duracion = prog?.entrenamiento?.duracion || 0;
    const biometrico = resumen?.biometrico;

    return (
        <div className="space-y-6 p-6 min-h-screen bg-[#0B0F19]">

            {/* HEADER */}
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white capitalize" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                        Progreso
                    </h1>
                    <p className="text-[#64748B] text-sm mt-1">{mensajeHoy}</p>
                </div>
                <button onClick={refrescar}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-[#9CA3AF] text-sm border border-white/[0.07] hover:bg-white/5 transition"
                    style={{ background: 'rgba(17,24,39,0.7)' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" />
                    </svg>
                    Actualizar
                </button>
            </div>

            {/* FILA 1 — Nutrición + Hidratación + Entrenamiento */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

                {/* Nutrición */}
                <div style={glassCard} className="p-6 flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] text-[#64748B] uppercase tracking-wider">Nutrición hoy</span>
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-base" style={{ background: 'rgba(245,158,11,0.15)' }}>🔥</div>
                    </div>
                    <div>
                        <div className="flex items-baseline gap-1.5">
                            <span className="text-4xl font-bold" style={{ fontFamily: 'Space Grotesk, sans-serif', color: '#F59E0B' }}>
                                {calActual}
                            </span>
                            <span className="text-xs text-[#64748B]">/ {calObj} kcal</span>
                        </div>
                        <BarraProgreso valor={calActual} objetivo={calObj} color="#F59E0B" />
                    </div>
                    <div className="flex flex-col gap-2 pt-1">
                        <div className="flex items-center justify-between text-xs">
                            <span className="text-[#64748B]">Proteínas</span>
                            <span style={{ color: '#F87171' }}>{protActual}g / {protObj}g</span>
                        </div>
                        <BarraProgreso valor={protActual} objetivo={protObj} color="#F87171" />
                    </div>
                    <div className="pt-2 border-t border-white/5">
                        <p className="text-[11px] text-[#64748B]">
                            {calRest > 0 ? `Te quedan ${calRest} kcal por consumir` : '✅ Objetivo calórico alcanzado'}
                        </p>
                    </div>
                </div>

                {/* Hidratación */}
                <div style={glassCard} className="p-6 flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] text-[#64748B] uppercase tracking-wider">Hidratación hoy</span>
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-base" style={{ background: 'rgba(34,211,238,0.12)' }}>💧</div>
                    </div>
                    <div>
                        <div className="flex items-baseline gap-1.5">
                            <span className="text-4xl font-bold" style={{ fontFamily: 'Space Grotesk, sans-serif', color: '#22D3EE' }}>
                                {(hidActual / 1000).toFixed(1)}L
                            </span>
                            <span className="text-xs text-[#64748B]">/ {(hidObj / 1000).toFixed(1)}L</span>
                        </div>
                        <BarraProgreso valor={hidActual} objetivo={hidObj} color="#22D3EE" />
                    </div>
                    <div className="grid grid-cols-2 gap-3 pt-1">
                        <div className="p-2 rounded-lg text-center" style={{ background: 'rgba(34,211,238,0.06)' }}>
                            <p className="text-sm font-bold text-white">{(hidActual / 1000).toFixed(1)}L</p>
                            <p className="text-[10px] text-[#64748B]">Consumido</p>
                        </div>
                        <div className="p-2 rounded-lg text-center" style={{ background: 'rgba(255,255,255,0.04)' }}>
                            <p className="text-sm font-bold text-white">{hidRestL}L</p>
                            <p className="text-[10px] text-[#64748B]">Restante</p>
                        </div>
                    </div>
                    <div className="pt-2 border-t border-white/5">
                        <p className="text-[11px] text-[#64748B]">
                            {parseFloat(hidRestL) <= 0 ? '✅ Meta de hidratación alcanzada' : `Faltan ${hidRestL}L para tu meta`}
                        </p>
                    </div>
                </div>

                {/* Entrenamiento */}
                <div style={glassCard} className="p-6 flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] text-[#64748B] uppercase tracking-wider">Entrenamiento</span>
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-base"
                            style={{ background: entrenoHoy ? 'rgba(16,185,129,0.15)' : 'rgba(124,58,237,0.15)' }}>
                            {entrenoHoy ? '✅' : '💪'}
                        </div>
                    </div>
                    <div>
                        {todasCompletadas ? (
                            <>
                                <p className="text-3xl font-bold" style={{ fontFamily: 'Space Grotesk, sans-serif', color: '#10B981' }}>¡Semana completa!</p>
                                <p className="text-xs text-[#64748B] mt-1">{sesionesCompletadas}/{totalSesiones} sesiones · {duracion} min</p>
                            </>
                        ) : entrenoHoy ? (
                            <>
                                <p className="text-3xl font-bold" style={{ fontFamily: 'Space Grotesk, sans-serif', color: '#A78BFA' }}>{sesionesCompletadas}/{totalSesiones} sesiones</p>
                                <p className="text-xs text-[#64748B] mt-1">{duracion > 0 ? `${duracion} min registrados` : 'esta semana'}</p>
                            </>
                        ) : (
                            <>
                                <p className="text-3xl font-bold" style={{ fontFamily: 'Space Grotesk, sans-serif', color: '#A78BFA' }}>Pendiente</p>
                                <p className="text-xs text-[#64748B] mt-1">No has entrenado esta semana</p>
                            </>
                        )}
                    </div>
                    <div className="pt-2 border-t border-white/5 mt-auto">
                        {todasCompletadas ? (
                            <p className="text-[11px] text-[#10B981]">¡Excelente semana de entrenamiento! 🎉</p>
                        ) : entrenoHoy ? (
                            <Link to="/rutinas">
                                <button className="w-full py-2 rounded-lg text-white text-xs font-medium hover:opacity-90 transition"
                                    style={{ background: 'linear-gradient(135deg,#7C3AED,#6D28D9)' }}>
                                    Continuar rutina 
                                </button>
                            </Link>
                        ) : (
                            <Link to="/rutinas">
                                <button className="w-full py-2 rounded-lg text-white text-xs font-medium hover:opacity-90 transition"
                                    style={{ background: 'linear-gradient(135deg,#7C3AED,#6D28D9)' }}>
                                    Ir a rutinas 
                                </button>
                            </Link>
                        )}
                    </div>
                </div>
            </div>

            {/* FILA 2 — Datos biométricos */}
            {biometrico ? (
                <div style={glassCard} className="p-6">
                    <div className="flex items-center gap-3 mb-5">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(16,185,129,0.15)' }}>
                            <span style={{ fontSize: 14 }}>⚖️</span>
                        </div>
                        <h2 className="text-sm font-semibold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                            Datos biométricos actuales
                        </h2>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                            { label: 'Peso', value: biometrico.peso, unit: 'kg', color: '#F59E0B', bg: 'rgba(245,158,11,0.1)' },
                            { label: 'IMC', value: biometrico.imc, unit: '', color: '#22D3EE', bg: 'rgba(34,211,238,0.1)' },
                            { label: '% Grasa', value: biometrico.porcentaje_grasa, unit: '%', color: '#F87171', bg: 'rgba(248,113,113,0.1)' },
                            { label: 'Masa muscular', value: biometrico.masa_muscular, unit: 'kg', color: '#10B981', bg: 'rgba(16,185,129,0.1)' },
                        ].filter(m => m.value != null).map(m => (
                            <div key={m.label} className="p-4 rounded-xl flex flex-col gap-1"
                                style={{ background: m.bg, border: `1px solid ${m.color}22` }}>
                                <span className="text-[10px] text-[#64748B] uppercase tracking-wider">{m.label}</span>
                                <span className="text-2xl font-bold" style={{ fontFamily: 'Space Grotesk, sans-serif', color: m.color }}>
                                    {m.value}<span className="text-sm font-normal ml-0.5">{m.unit}</span>
                                </span>
                            </div>
                        ))}
                    </div>
                    {biometrico.tdee && (
                        <div className="mt-4 p-3 rounded-xl flex items-center justify-between"
                            style={{ background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.2)' }}>
                            <span className="text-xs text-[#A78BFA]">TDEE — Gasto calórico diario estimado</span>
                            <span className="text-sm font-bold text-white">{biometrico.tdee} kcal/día</span>
                        </div>
                    )}
                    <p className="text-[11px] text-[#475569] mt-3">
                        Último registro:{' '}
                        {biometrico.fecha_registro
                            ? format(new Date(biometrico.fecha_registro), "d 'de' MMMM yyyy", { locale: es })
                            : 'N/A'}
                        {' · '}
                        <Link to="/perfil" className="text-[#7C3AED] hover:text-[#A78BFA] transition">
                            Actualizar datos
                        </Link>
                    </p>
                </div>
            ) : (
                <div style={glassCard} className="p-8 flex flex-col items-center gap-4 text-center">
                    <span className="text-4xl">⚖️</span>
                    <div>
                        <p className="text-sm font-medium text-white mb-1">Registra tus datos biométricos</p>
                        <p className="text-xs text-[#64748B]">Peso, altura y composición corporal para un seguimiento completo</p>
                    </div>
                    <Link to="/perfil">
                        <button className="px-5 py-2.5 rounded-xl text-white text-sm font-medium hover:opacity-90 transition"
                            style={{ background: 'linear-gradient(135deg,#7C3AED,#6D28D9)' }}>
                            Ir a Perfil
                        </button>
                    </Link>
                </div>
            )}

        </div>
    );
};

export default ProgresoView;
