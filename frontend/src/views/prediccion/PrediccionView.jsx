import React, { useState, useEffect } from 'react';
import useAuthStore from '@/stores/authStore';
import { getPrediccionIMC } from '@/services/prediccionService';
import useUIStore from '@/stores/uiStore';

const glassCard = {
    background: 'rgba(17,24,39,0.7)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.06)',
    borderRadius: '16px',
};

const CONFIG_IMC = {
    BAJO_PESO:    { color: '#60A5FA', bg: 'rgba(96,165,250,0.1)',  border: 'rgba(96,165,250,0.3)',  emoji: '⚠️', label: 'Bajo Peso' },
    NORMAL:       { color: '#34D399', bg: 'rgba(52,211,153,0.1)',  border: 'rgba(52,211,153,0.3)',  emoji: '✅', label: 'Normal' },
    SOBREPESO:    { color: '#F59E0B', bg: 'rgba(245,158,11,0.1)',  border: 'rgba(245,158,11,0.3)',  emoji: '⚠️', label: 'Sobrepeso' },
    OBESIDAD_I:   { color: '#F87171', bg: 'rgba(248,113,113,0.1)', border: 'rgba(248,113,113,0.3)', emoji: '🔴', label: 'Obesidad Grado I' },
    OBESIDAD_II:  { color: '#EF4444', bg: 'rgba(239,68,68,0.1)',   border: 'rgba(239,68,68,0.3)',   emoji: '🔴', label: 'Obesidad Grado II' },
    OBESIDAD_III: { color: '#DC2626', bg: 'rgba(220,38,38,0.1)',   border: 'rgba(220,38,38,0.3)',   emoji: '🚨', label: 'Obesidad Mórbida' },
};

const BarraIMC = ({ imc }) => {
    const porcentaje = Math.min((imc / 50) * 100, 100);
    const config = imc < 18.5 ? CONFIG_IMC.BAJO_PESO
        : imc < 25 ? CONFIG_IMC.NORMAL
        : imc < 30 ? CONFIG_IMC.SOBREPESO
        : imc < 35 ? CONFIG_IMC.OBESIDAD_I
        : imc < 40 ? CONFIG_IMC.OBESIDAD_II
        : CONFIG_IMC.OBESIDAD_III;

    return (
        <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center">
                <span className="text-[11px] text-[#64748B] uppercase tracking-wider">Índice de Masa Corporal</span>
                <span className="text-lg font-bold" style={{ color: config.color, fontFamily: 'Space Grotesk, sans-serif' }}>
                    {imc}
                </span>
            </div>
            <div className="relative h-3 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                <div
                    className="h-3 rounded-full transition-all duration-700"
                    style={{ width: `${porcentaje}%`, background: `linear-gradient(90deg, ${config.color}88, ${config.color})` }}
                />
            </div>
            <div className="flex justify-between text-[10px] text-[#475569]">
                <span>Bajo peso &lt;18.5</span>
                <span>Normal 18.5-24.9</span>
                <span>Obesidad &gt;30</span>
            </div>
        </div>
    );
};

const MetricCard = ({ icon, label, value, unit, color, sublabel }) => (
    <div
        className="flex flex-col gap-1 p-4 rounded-xl"
        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
    >
        <div className="flex items-center gap-2 mb-1">
            <span className="text-base">{icon}</span>
            <p className="text-[11px] uppercase tracking-wider text-[#64748B]">{label}</p>
        </div>
        {value !== null && value !== undefined ? (
            <>
                <p className="text-2xl font-bold" style={{ color, fontFamily: 'Space Grotesk, sans-serif' }}>
                    {value}
                    <span className="text-sm font-normal text-[#64748B] ml-1">{unit}</span>
                </p>
                {sublabel && <p className="text-[11px] text-[#475569] mt-0.5">{sublabel}</p>}
            </>
        ) : (
            <p className="text-sm text-[#475569]">—</p>
        )}
    </div>
);

const BadgeIMC = ({ categoria }) => {
    const config = CONFIG_IMC[categoria] || CONFIG_IMC.NORMAL;
    return (
        <span
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap"
            style={{ background: config.bg, border: `1px solid ${config.border}`, color: config.color }}
        >
            {config.emoji} {config.label}
        </span>
    );
};

const PrediccionView = () => {
    const { usuario } = useAuthStore();
    const { mostrarError } = useUIStore();

    const [prediccion, setPrediccion] = useState(null);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState(null);

    const cargarDatos = async () => {
        if (!usuario?.usuario_id) return;
        setCargando(true);
        setError(null);
        try {
            const data = await getPrediccionIMC(usuario.usuario_id);
            setPrediccion(data);
        } catch (err) {
            if (err.status === 404) {
                setError('No se encontraron predicciones para tu usuario. Asegúrate de tener datos biométricos registrados.');
            } else if (err.status === 503) {
                setError('El modelo KNIME no está disponible. Por favor ejecuta el workflow en KNIME primero.');
            } else {
                setError('No se pudo cargar la predicción de riesgo IMC.');
            }
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarDatos();
    }, [usuario?.usuario_id]);

    const config = prediccion ? (CONFIG_IMC[prediccion.prediccion_imc?.categoria_imc] || CONFIG_IMC.NORMAL) : null;

    return (
        <div className="space-y-6 p-6 min-h-screen bg-[#0B0F19]">

            {/* ENCABEZADO */}
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                        Predicción de Riesgo IMC
                    </h1>
                    <p className="text-xs text-[#64748B] mt-1">
                        Análisis predictivo generado por KNIME Analytics Platform
                    </p>
                </div>
                <button
                    onClick={cargarDatos}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-[#9CA3AF] text-sm border border-white/[0.07] hover:bg-white/5 transition"
                    style={{ background: 'rgba(17,24,39,0.7)' }}
                >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" />
                    </svg>
                    Actualizar
                </button>
            </div>

            {/* CARGANDO */}
            {cargando && (
                <div className="flex flex-col items-center justify-center py-16 gap-3">
                    <div className="w-10 h-10 rounded-full border-2 border-[#7C3AED] border-t-transparent animate-spin" />
                    <p className="text-sm text-[#64748B]">Cargando predicción KNIME...</p>
                </div>
            )}

            {/* ERROR */}
            {!cargando && error && (
                <div className="flex flex-col items-center gap-5 py-12">
                    <div
                        className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl"
                        style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}
                    >
                        ⚠️
                    </div>
                    <div className="text-center">
                        <p className="text-sm font-semibold text-white mb-1">Predicción no disponible</p>
                        <p className="text-xs text-[#64748B] max-w-xs">{error}</p>
                    </div>
                    <div
                        className="flex items-start gap-3 p-4 rounded-xl max-w-sm"
                        style={{ background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.2)' }}
                    >
                        <span className="text-lg mt-0.5">💡</span>
                        <p className="text-xs text-[#A78BFA]">
                            Registra tus datos biométricos desde <strong>Perfil → Datos biométricos</strong> y
                            asegúrate de que el workflow de KNIME haya sido ejecutado.
                        </p>
                    </div>
                    <button
                        onClick={cargarDatos}
                        className="px-5 py-2.5 rounded-xl text-white text-sm font-medium hover:opacity-90 transition"
                        style={{ background: 'linear-gradient(135deg,#7C3AED,#6D28D9)', fontFamily: 'Space Grotesk, sans-serif' }}
                    >
                        Reintentar
                    </button>
                </div>
            )}

            {/* CONTENIDO PRINCIPAL */}
            {!cargando && !error && prediccion && (
                <>
                    {/* MENSAJE DEL MODELO */}
                    <div
                        className="p-5 rounded-2xl"
                        style={{ background: `linear-gradient(135deg,${config.bg},rgba(34,211,238,0.04))`, border: `1px solid ${config.border}` }}
                    >
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                            <div
                                className="w-8 h-8 rounded-lg flex items-center justify-center text-base shrink-0"
                                style={{ background: config.bg }}
                            >
                                🤖
                            </div>
                            <p className="text-sm font-semibold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                                Análisis de tu IMC
                            </p>
                            <BadgeIMC categoria={prediccion.prediccion_imc?.categoria_imc} />
                        </div>
                        <p className="text-sm leading-relaxed" style={{ color: config.color }}>
                            {prediccion.salud?.mensaje}
                        </p>
                    </div>

                    {/* BARRA IMC */}
                    <div style={glassCard} className="p-5">
                        <BarraIMC imc={prediccion.prediccion_imc?.imc_actual} />
                    </div>

                    {/* MÉTRICAS PRINCIPALES */}
                    <div className="grid grid-cols-2 gap-3">
                        <MetricCard
                            icon="📊"
                            label="IMC Actual"
                            value={prediccion.prediccion_imc?.imc_actual}
                            unit="kg/m²"
                            color={config.color}
                            sublabel={CONFIG_IMC[prediccion.prediccion_imc?.categoria_imc]?.label}
                        />
                        <MetricCard
                            icon="⏱️"
                            label="Semanas para riesgo"
                            value={prediccion.prediccion_imc?.semanas_para_riesgo === 0
                                ? 'En riesgo'
                                : prediccion.prediccion_imc?.semanas_para_riesgo}
                            unit={prediccion.prediccion_imc?.semanas_para_riesgo > 0 ? 'semanas' : ''}
                            color={prediccion.prediccion_imc?.semanas_para_riesgo === 0 ? '#EF4444' : '#A78BFA'}
                            sublabel="Estimado por el modelo KNIME"
                        />
                        <MetricCard
                            icon="⚖️"
                            label="Peso actual"
                            value={prediccion.perfil?.peso_kg}
                            unit="kg"
                            color="#22D3EE"
                        />
                        <MetricCard
                            icon="📏"
                            label="Altura"
                            value={prediccion.perfil?.altura_cm}
                            unit="cm"
                            color="#60A5FA"
                        />
                    </div>

                    {/* ENFERMEDADES DE RIESGO */}
                    <div style={glassCard} className="overflow-hidden">
                        <div
                            className="flex items-center gap-3 px-5 py-4"
                            style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.02)' }}
                        >
                            <div
                                className="w-8 h-8 rounded-lg flex items-center justify-center text-sm shrink-0"
                                style={{ background: `${config.color}20` }}
                            >
                                🏥
                            </div>
                            <h3 className="text-sm font-semibold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                                Enfermedades asociadas a tu IMC
                            </h3>
                        </div>
                        <div className="p-5 flex flex-col gap-2">
                            {prediccion.salud?.enfermedades_riesgo?.map((enfermedad, i) => (
                                <div
                                    key={i}
                                    className="flex items-center gap-3 p-3 rounded-xl"
                                    style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}
                                >
                                    <div
                                        className="w-2 h-2 rounded-full shrink-0"
                                        style={{ background: config.color }}
                                    />
                                    <p className="text-sm text-[#CBD5E1] leading-snug">{enfermedad}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* RECOMENDACIONES */}
                    <div style={glassCard} className="overflow-hidden">
                        <div
                            className="flex items-center gap-3 px-5 py-4"
                            style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.02)' }}
                        >
                            <div
                                className="w-8 h-8 rounded-lg flex items-center justify-center text-sm shrink-0"
                                style={{ background: 'rgba(52,211,153,0.15)' }}
                            >
                                💪
                            </div>
                            <h3 className="text-sm font-semibold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                                Recomendaciones personalizadas
                            </h3>
                        </div>
                        <div className="p-5 flex flex-col gap-2">
                            {prediccion.salud?.recomendaciones?.map((rec, i) => (
                                <div
                                    key={i}
                                    className="flex items-start gap-3 p-3 rounded-xl"
                                    style={{ background: 'rgba(52,211,153,0.04)', border: '1px solid rgba(52,211,153,0.12)' }}
                                >
                                    <span className="text-[#34D399] text-sm font-bold shrink-0">{i + 1}.</span>
                                    <p className="text-sm text-[#CBD5E1]">{rec}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* FUENTE DEL MODELO */}
                    <div
                        className="p-4 rounded-xl"
                        style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.15)' }}
                    >
                        <div className="flex flex-col items-center text-center gap-2">
                            <div className="flex items-center gap-2">
                                <span className="text-base">⚠️</span>
                                <p className="text-xs font-semibold text-[#D97706]">
                                    Modelo: {prediccion.fuente}
                                </p>
                            </div>
                            <p className="text-xs leading-relaxed text-center" style={{ color: '#D97706' }}>
                                Esta predicción se basa en el análisis de datos biométricos y hábitos del usuario.
                                No constituye un diagnóstico médico. Consulta a un profesional de salud para
                                una evaluación completa.
                            </p>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default PrediccionView;
