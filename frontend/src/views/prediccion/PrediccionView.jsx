import React, { useState, useEffect } from 'react';
import useAuthStore from '@/stores/authStore';
import { getPredicionPeso, getTendenciaPeso } from '@/services/prediccionService';
import useUIStore from '@/stores/uiStore';

// ── Estilos coherentes con el resto de Athlix ──────────────────────────────
const glassCard = {
    background: 'rgba(17,24,39,0.7)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.06)',
    borderRadius: '16px',
};

// ── Barra de confianza animada ─────────────────────────────────────────────
const ConfianzaBar = ({ valor }) => {
    const color =
        valor >= 80 ? '#10B981' :
            valor >= 60 ? '#F59E0B' : '#EF4444';

    return (
        <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center">
                <span className="text-[11px] text-[#64748B] uppercase tracking-wider">Confianza del modelo</span>
                <span className="text-sm font-bold" style={{ color }}>{valor}%</span>
            </div>
            <div className="h-2 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
                <div
                    className="h-2 rounded-full transition-all duration-700"
                    style={{ width: `${valor}%`, background: `linear-gradient(90deg, ${color}88, ${color})` }}
                />
            </div>
        </div>
    );
};

// ── Tarjeta de métrica ─────────────────────────────────────────────────────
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

// ── Indicador de tendencia ─────────────────────────────────────────────────
const TendenciaIndicador = ({ tendencia }) => {
    const config = {
        SUBIENDO: { emoji: '📈', color: '#F87171', label: 'Peso en aumento' },
        BAJANDO: { emoji: '📉', color: '#34D399', label: 'Peso disminuyendo' },
        ESTABLE: { emoji: '➡️', color: '#60A5FA', label: 'Peso estable' },
    };
    const c = config[tendencia] || config.ESTABLE;

    return (
        <div
            className="flex items-center gap-3 px-4 py-3 rounded-xl"
            style={{ background: `${c.color}12`, border: `1px solid ${c.color}30` }}
        >
            <span className="text-xl">{c.emoji}</span>
            <div>
                <p className="text-sm font-semibold" style={{ color: c.color, fontFamily: 'Space Grotesk, sans-serif' }}>
                    {c.label}
                </p>
                <p className="text-[11px] text-[#64748B]">Basado en tu historial de peso</p>
            </div>
        </div>
    );
};

// ── Selector de días ───────────────────────────────────────────────────────
const SelectorDias = ({ valor, onChange }) => (
    <div className="flex gap-2">
        {[30, 60, 90].map(d => (
            <button
                key={d}
                onClick={() => onChange(d)}
                className="px-4 py-1.5 rounded-lg text-xs font-medium transition-all"
                style={{
                    background: valor === d ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.04)',
                    border: valor === d ? '1px solid rgba(124,58,237,0.5)' : '1px solid rgba(255,255,255,0.07)',
                    color: valor === d ? '#A78BFA' : '#9CA3AF',
                }}
            >
                {d} días
            </button>
        ))}
    </div>
);

// ══════════════════════════════════════════════════════════════════════════════
// VISTA PRINCIPAL
// ══════════════════════════════════════════════════════════════════════════════
const PrediccionView = () => {
    const { usuario } = useAuthStore();
    const { mostrarError } = useUIStore();

    const [dias, setDias] = useState(30);
    const [prediccion, setPrediccion] = useState(null);
    const [tendencia, setTendencia] = useState(null);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState(null);

    const cargarDatos = async (diasSeleccionados) => {
        if (!usuario?.usuario_id) return;

        setCargando(true);
        setError(null);

        try {
            const [pred, tend] = await Promise.all([
                getPredicionPeso(usuario.usuario_id, diasSeleccionados),
                getTendenciaPeso(usuario.usuario_id),
            ]);
            setPrediccion(pred);
            setTendencia(tend);
        } catch (err) {
            // Error de datos insuficientes (400) — mensaje amigable
            if (err.status === 400) {
                setError(err.mensaje || 'Necesitas al menos 3 registros biométricos para generar una predicción.');
            } else if (err.status === 503) {
                setError('El servicio de predicción no está disponible en este momento. Intenta más tarde.');
            } else {
                setError('No se pudo cargar la predicción.');
            }
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarDatos(dias);
    }, [dias, usuario?.usuario_id]);

    const handleCambiarDias = (nuevosDias) => {
        setDias(nuevosDias);
    };

    // ── Calcular cambio de color según dirección ───────────────────────────
    const colorCambio = prediccion
        ? prediccion.cambio_estimado > 0.5
            ? '#F87171'
            : prediccion.cambio_estimado < -0.5
                ? '#34D399'
                : '#60A5FA'
        : '#60A5FA';

    const signoCambio = prediccion?.cambio_estimado > 0 ? '+' : '';

    return (
        <div className="space-y-6 p-6 min-h-screen bg-[#0B0F19]">

            {/* HEADER */}
            <div className="flex items-start justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                        Predicción
                    </h1>
                </div>
                <SelectorDias valor={dias} onChange={handleCambiarDias} />
            </div>

            {/* ESTADO: CARGANDO */}
            {cargando && (
                <div style={glassCard} className="flex items-center justify-center py-20">
                    <div className="flex flex-col items-center gap-4">
                        <div
                            className="w-12 h-12 rounded-full border-2 border-t-transparent animate-spin"
                            style={{ borderColor: 'rgba(124,58,237,0.4)', borderTopColor: '#7C3AED' }}
                        />
                        <p className="text-sm text-[#64748B]">Calculando predicción...</p>
                    </div>
                </div>
            )}

            {/* ESTADO: ERROR / DATOS INSUFICIENTES */}
            {!cargando && error && (
                <div style={glassCard} className="flex flex-col items-center justify-center text-center gap-5 py-16 px-6">
                    <div
                        className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl"
                        style={{ background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.2)' }}
                    >
                        📊
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-white mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                            Sin datos suficientes
                        </h2>
                        <p className="text-[#64748B] text-sm max-w-sm">{error}</p>
                    </div>
                    <div
                        className="flex items-start gap-3 p-4 rounded-xl text-left max-w-sm"
                        style={{ background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.15)' }}
                    >
                        <span className="text-lg mt-0.5">💡</span>
                        <p className="text-xs text-[#A78BFA]">
                            Registra tus datos biométricos (peso) regularmente desde la sección{' '}
                            <strong>Perfil → Datos biométricos</strong>. Con al menos 3 registros
                            en días distintos el modelo puede generar una proyección.
                        </p>
                    </div>
                    <button
                        onClick={() => cargarDatos(dias)}
                        className="px-5 py-2.5 rounded-xl text-white text-sm font-medium hover:opacity-90 transition"
                        style={{ background: 'linear-gradient(135deg,#7C3AED,#6D28D9)', fontFamily: 'Space Grotesk, sans-serif' }}
                    >
                        Reintentar
                    </button>
                </div>
            )}

            {/* CONTENIDO PRINCIPAL */}
            {!cargando && !error && prediccion && tendencia && (
                <>
                    {/* MENSAJE DEL MODELO */}
                    <div
                        className="flex items-center gap-4 p-5 rounded-2xl"
                        style={{ background: 'linear-gradient(135deg,rgba(124,58,237,0.12),rgba(34,211,238,0.06))', border: '1px solid rgba(124,58,237,0.2)' }}
                    >
                        <div
                            className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0"
                            style={{ background: 'rgba(124,58,237,0.2)' }}
                        >
                            🤖
                        </div>
                        <div className="flex-1">
                            <p className="text-sm font-semibold text-white mb-0.5" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                                Proyección a {dias} días
                            </p>
                            <p className="text-sm text-[#A78BFA]">{prediccion.mensaje}</p>
                        </div>
                    </div>

                    {/* MÉTRICAS PRINCIPALES */}
                    <div className="grid grid-cols-2 gap-3">
                        <MetricCard
                            icon="⚖️"
                            label="Peso actual"
                            value={prediccion.peso_actual}
                            unit="kg"
                            color="#22D3EE"
                        />
                        <MetricCard
                            icon="🎯"
                            label={`Peso en ${dias} días`}
                            value={prediccion.peso_predicho}
                            unit="kg"
                            color="#A78BFA"
                        />
                        <MetricCard
                            icon="📐"
                            label="Cambio estimado"
                            value={`${signoCambio}${prediccion.cambio_estimado}`}
                            unit="kg"
                            color={colorCambio}
                            sublabel={prediccion.cambio_estimado > 0.5
                                ? 'Tendencia al alza'
                                : prediccion.cambio_estimado < -0.5
                                    ? 'Tendencia a la baja'
                                    : 'Peso estable'}
                        />
                        <MetricCard
                            icon="📋"
                            label="Registros usados"
                            value={prediccion.datos_historicos}
                            unit="entradas"
                            color="#F59E0B"
                            sublabel="Para entrenar el modelo"
                        />
                    </div>

                    {/* CONFIANZA DEL MODELO */}
                    <div style={glassCard} className="p-5 flex flex-col gap-4">
                        <div className="flex items-center gap-3 mb-1">
                            <div
                                className="w-8 h-8 rounded-lg flex items-center justify-center text-sm"
                                style={{ background: 'rgba(124,58,237,0.15)' }}
                            >
                                🔬
                            </div>
                            <h3 className="text-sm font-semibold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                                Precisión del modelo
                            </h3>
                        </div>
                        <ConfianzaBar valor={prediccion.confianza} />
                        <p className="text-xs text-[#64748B]">
                            El coeficiente R² indica qué tan bien se ajusta el modelo a tu historial.
                            Un valor mayor al 80% indica alta fiabilidad en la proyección.
                        </p>
                    </div>

                    {/* ANÁLISIS DE TENDENCIA */}
                    <div style={glassCard} className="overflow-hidden">
                        <div
                            className="flex items-center gap-3 px-6 py-4"
                            style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.02)' }}
                        >
                            <div
                                className="w-8 h-8 rounded-lg flex items-center justify-center text-sm"
                                style={{ background: 'rgba(34,211,238,0.12)' }}
                            >
                                📈
                            </div>
                            <h3 className="text-sm font-semibold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                                Análisis de tendencia
                            </h3>
                        </div>
                        <div className="px-6 py-4 flex flex-col gap-4">

                            <TendenciaIndicador tendencia={tendencia.tendencia} />

                            <div className="grid grid-cols-2 gap-3">
                                {[
                                    { label: 'Peso inicial', value: `${tendencia.peso_inicial} kg`, color: '#64748B' },
                                    { label: 'Peso promedio', value: `${tendencia.peso_promedio} kg`, color: '#A78BFA' },
                                    { label: 'Cambio total', value: `${tendencia.cambio_total > 0 ? '+' : ''}${tendencia.cambio_total} kg`, color: colorCambio },
                                    { label: 'Cambio/semana', value: `${tendencia.cambio_por_semana > 0 ? '+' : ''}${tendencia.cambio_por_semana} kg`, color: colorCambio },
                                    { label: 'Días analizados', value: `${tendencia.dias_analizados} días`, color: '#22D3EE' },
                                    { label: 'Variabilidad', value: `±${tendencia.variabilidad} kg`, color: '#F59E0B' },
                                ].map(({ label, value, color }) => (
                                    <div
                                        key={label}
                                        className="p-3 rounded-xl"
                                        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}
                                    >
                                        <p className="text-[10px] text-[#64748B] uppercase tracking-wider mb-1">{label}</p>
                                        <p className="text-sm font-semibold" style={{ color, fontFamily: 'Space Grotesk, sans-serif' }}>
                                            {value}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <p className="text-xs text-[#64748B]">
                                Basado en <strong className="text-[#94A3B8]">{tendencia.registros_totales} registros</strong> de historial biométrico.
                            </p>
                        </div>
                    </div>

                    {/* AVISO METODOLÓGICO */}
                    <div
                        className="flex items-start gap-3 p-4 rounded-xl"
                        style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.15)' }}
                    >
                        <span className="text-base mt-0.5">⚠️</span>
                        <p className="text-xs text-[#92400E]" style={{ color: '#D97706' }}>
                            Esta predicción usa regresión lineal sobre tu historial de peso y tiene un margen de error.
                            Los resultados reales dependen de factores como alimentación, entrenamiento y metabolismo.
                            Úsala como referencia orientativa, no como diagnóstico médico.
                        </p>
                    </div>
                </>
            )}
        </div>
    );
};

export default PrediccionView;
