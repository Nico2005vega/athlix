import React from 'react';
import { useHidratacionViewModel } from '@/viewmodels/useHidratacionViewModel';
import HidratacionBarChart from '@/components/charts/HidratacionBarChart';
import { CANTIDADES_RAPIDAS } from '@/models/Hidratacion';

const glassCard = {
    background: 'rgba(17,24,39,0.7)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.06)',
    borderRadius: '16px',
};

const HidratacionView = () => {
    const {
        progreso,
        objetivo,
        historialSemanal,
        registroRapido,
        porcentajeCompletado,
        vasosConsumidos,
        vasosObjetivo,
        estadoHidratacion,
    } = useHidratacionViewModel();

    const handleRegistroRapido = async (cantidad) => {
        await registroRapido(cantidad);
    };

    // Usar porcentajeCompletado del viewmodel directamente (ya calculado por el backend)
    const pct = Math.min(parseFloat(porcentajeCompletado) || 0, 100); 
    const consumidoL = ((parseFloat(progreso?.consumido_ml) || 0) / 1000).toFixed(1);
    const objetivoL = ((objetivo?.objetivo_diario_ml || progreso?.objetivo_ml || 2000) / 1000).toFixed(1);

    return (
        <div className="space-y-6 p-6 min-h-screen bg-[#0B0F19]">

            {/* HEADER */}
            <div>
                <h1 className="text-3xl font-bold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                    Hidratación
                </h1>
                <p className="text-[#64748B] text-sm mt-1">Mantén tu cuerpo hidratado</p>
            </div>

            {/* HERO — progreso principal */}
            <div style={glassCard} className="p-8">
                <div className="flex flex-col lg:flex-row items-center gap-10">

                    {/* Ring grande */}
                    <div className="shrink-0 relative" style={{ width: 200, height: 200 }}>
                        <svg width="200" height="200" style={{ transform: 'rotate(-90deg)' }}>
                            <circle
                                cx="100" cy="100" r="85"
                                fill="none"
                                stroke="rgba(34,211,238,0.08)"
                                strokeWidth="14"
                            />
                            <circle
                                cx="100" cy="100" r="85"
                                fill="none"
                                stroke="#22D3EE"
                                strokeWidth="14"
                                strokeLinecap="round"
                                strokeDasharray={2 * Math.PI * 85}
                                strokeDashoffset={2 * Math.PI * 85 * (1 - pct / 100)}
                                style={{ transition: 'stroke-dashoffset 0.7s ease' }}
                            />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-3xl mb-1">{estadoHidratacion.emoji}</span>
                            <span className="text-4xl font-bold text-white leading-none" style={{ fontFamily: 'Space Grotesk, sans-serif', color: '#22D3EE' }}>
                                {consumidoL}L
                            </span>
                            <span className="text-xs text-[#64748B] mt-1">de {objetivoL}L</span>
                        </div>
                    </div>

                    {/* Info derecha */}
                    <div className="flex-1 flex flex-col gap-5 w-full">
                        {/* Estado */}
                        <div>
                            <p className="text-lg font-semibold text-white mb-1" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                                {estadoHidratacion?.mensaje || estadoHidratacion?.nivel || '¡Sigue hidratándote!'}
                            </p>
                            <div className="h-2 rounded-full w-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
                                <div
                                    className="h-2 rounded-full transition-all duration-700"
                                    style={{ width: `${pct}%`, background: 'linear-gradient(90deg,#0891B2,#22D3EE)' }}
                                />
                            </div>
                            <div className="flex justify-between mt-1.5">
                                <span className="text-xs text-[#64748B]">{Math.round(pct)}% completado</span>
                                <span className="text-xs text-[#22D3EE]">{consumidoL} / {objetivoL}L</span>
                            </div>
                        </div>

                        {/* Vasos visuales */}
                        <div>
                            <p className="text-xs text-[#64748B] mb-3 uppercase tracking-wider">
                                {vasosConsumidos} de {vasosObjetivo} vasos
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {Array.from({ length: vasosObjetivo }).map((_, i) => (
                                    <div
                                        key={i}
                                        className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 text-base"
                                        style={{
                                            background: i < vasosConsumidos
                                                ? 'rgba(34,211,238,0.2)'
                                                : 'rgba(255,255,255,0.04)',
                                            border: i < vasosConsumidos
                                                ? '1px solid rgba(34,211,238,0.4)'
                                                : '1px solid rgba(255,255,255,0.06)',
                                            filter: i < vasosConsumidos ? 'none' : 'grayscale(1) opacity(0.3)',
                                        }}
                                    >
                                        💧
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* REGISTRO RÁPIDO */}
            <div style={glassCard} className="p-6">
                <div className="flex items-center gap-3 mb-5">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(34,211,238,0.12)' }}>
                        <span style={{ fontSize: 14 }}>⚡</span>
                    </div>
                    <h2 className="text-sm font-semibold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                        Registro rápido
                    </h2>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    {CANTIDADES_RAPIDAS.map((cantidad) => (
                        <button
                            key={cantidad.ml}
                            onClick={() => handleRegistroRapido(cantidad.ml)}
                            className="flex flex-col items-center gap-2 py-4 rounded-xl transition-all hover:scale-105"
                            style={{
                                background: 'rgba(34,211,238,0.06)',
                                border: '1px solid rgba(34,211,238,0.15)',
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = 'rgba(34,211,238,0.14)'}
                            onMouseLeave={e => e.currentTarget.style.background = 'rgba(34,211,238,0.06)'}
                        >
                            <span className="text-2xl">{cantidad.icon}</span>
                            <span className="text-xs font-medium text-[#F1F5F9]">{cantidad.label}</span>
                            <span className="text-[10px] text-[#22D3EE]">{cantidad.ml}ml</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* HISTORIAL SEMANAL */}
            <div style={glassCard} className="p-6">
                <div className="flex items-center gap-3 mb-5">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(34,211,238,0.12)' }}>
                        <span style={{ fontSize: 14 }}>📊</span>
                    </div>
                    <h2 className="text-sm font-semibold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                        Historial de la semana
                    </h2>
                </div>
                {historialSemanal && historialSemanal.length > 0 ? (
                    <HidratacionBarChart
                        data={historialSemanal}
                        objetivo={objetivo?.objetivo_diario_ml || 2000}
                    />
                ) : (
                    <div className="text-center py-10">
                        <p className="text-[#64748B] text-sm">No hay datos suficientes para mostrar el gráfico</p>
                    </div>
                )}
            </div>

            {/* CONSEJOS */}
            <div style={glassCard} className="p-6">
                <div className="flex items-center gap-3 mb-5">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(34,211,238,0.12)' }}>
                        <span style={{ fontSize: 14 }}>💡</span>
                    </div>
                    <h2 className="text-sm font-semibold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                        Consejos de hidratación
                    </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {[
                        'Bebe un vaso de agua al despertar para activar tu metabolismo',
                        'Mantén una botella de agua cerca durante el día',
                        'Bebe antes, durante y después del ejercicio',
                        'Si tu orina es oscura, necesitas más agua',
                    ].map((tip, i) => (
                        <div
                            key={i}
                            className="flex items-start gap-3 p-3 rounded-xl"
                            style={{ background: 'rgba(34,211,238,0.05)', border: '1px solid rgba(34,211,238,0.1)' }}
                        >
                            <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{ background: 'rgba(34,211,238,0.2)' }}>
                                <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                                    <path d="M2 6l3 3 5-5" stroke="#22D3EE" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </div>
                            <span className="text-xs text-[#9CA3AF] leading-relaxed">{tip}</span>
                        </div>
                    ))}
                </div>
            </div>

        </div>
    );
};

export default HidratacionView;
