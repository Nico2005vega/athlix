import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useDashboardViewModel } from '@/viewmodels/useDashboardViewModel';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';


const GraficaPeso = ({ tendencia, biometrico, historialPeso }) => {
    const canvasRef = useRef(null);
    const chartRef = useRef(null);

    useEffect(() => {
        if (!canvasRef.current) return;
        if (!historialPeso && !biometrico) return;

        let destroyed = false;

        const cargarChart = async () => {
            const { Chart, registerables } = await import('chart.js');
            Chart.register(...registerables);

            if (destroyed) return; 
            if (chartRef.current) chartRef.current.destroy();

            let labels = [];
            let datos = [];

            if (historialPeso && historialPeso.length > 0) {
                labels = historialPeso.map(d => {
                    try {
                        const f = new Date(d.fecha);
                        return format(f, 'dd MMM HH:mm', { locale: es });
                    } catch { return d.fecha; }
                });
                datos = historialPeso.map(d => parseFloat(d.peso));
            } else if (biometrico) {
                labels = [format(new Date(), 'dd MMM', { locale: es })];
                datos = [parseFloat(biometrico.peso)];
            }

            if (!canvasRef.current || destroyed) return;

            chartRef.current = new Chart(canvasRef.current, {
                type: 'line',
                data: {
                    labels,
                    datasets: [{
                        label: 'Peso (kg)',
                        data: datos,
                        borderColor: '#7C3AED',
                        backgroundColor: 'rgba(124,58,237,0.08)',
                        borderWidth: 2.5,
                        pointBackgroundColor: '#7C3AED',
                        pointBorderColor: '#0F172A',
                        pointBorderWidth: 2,
                        pointRadius: 5,
                        pointHoverRadius: 7,
                        fill: true,
                        tension: 0.3,
                        spanGaps: false,
                    }],
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            backgroundColor: '#1E293B',
                            borderColor: 'rgba(255,255,255,0.08)',
                            borderWidth: 1,
                            titleColor: '#94A3B8',
                            bodyColor: '#F1F5F9',
                            callbacks: { label: ctx => `${ctx.raw} kg` },
                        },
                    },
                    scales: {
                        x: {
                            grid: { color: 'rgba(255,255,255,0.04)' },
                            ticks: { color: '#475569', font: { size: 11 }, maxTicksLimit: 8 },
                            border: { display: false },
                        },
                        y: {
                            grid: { color: 'rgba(255,255,255,0.04)' },
                            ticks: { color: '#475569', font: { size: 11 }, callback: v => `${v}kg` },
                            border: { display: false },
                        },
                    },
                },
            });
        };

        cargarChart();
        return () => {
            destroyed = true;
            if (chartRef.current) {
                chartRef.current.destroy();
                chartRef.current = null;
            }
        };
    }, [JSON.stringify(historialPeso), JSON.stringify(biometrico)]);

    if (!biometrico) {
        return (
            <div className="flex flex-col items-center justify-center h-40 gap-2">
                <span className="text-2xl">⚖️</span>
                <p className="text-sm text-[#64748B]">Registra tus datos biométricos</p>
                <p className="text-xs text-[#475569]">para ver tu evolución de peso</p>
            </div>
        );
    }

    return (
        <div>
            <div className="flex items-end gap-3 mb-4">
                <span className="text-3xl font-bold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                    {biometrico.peso}<span className="text-sm text-[#64748B] font-normal ml-1">kg</span>
                </span>
                <div className="mb-1 flex items-center gap-2">
                    {biometrico.imc && <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(124,58,237,0.15)', color: '#A78BFA' }}>IMC {biometrico.imc}</span>}
                    {biometrico.porcentaje_grasa && <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(245,158,11,0.12)', color: '#F59E0B' }}>{biometrico.porcentaje_grasa}% grasa</span>}
                </div>
            </div>
            <div style={{ height: 160 }}><canvas ref={canvasRef} /></div>
            <p className="text-[10px] text-[#475569] mt-2 text-center">
                {historialPeso?.length > 1
                    ? `${historialPeso.length} registros de peso`
                    : 'Registra peso regularmente en Perfil para ver tu progreso'}
            </p>
        </div>
    );
};


const GraficaMacros = ({ tendencia, progreso }) => {
    const canvasRef = useRef(null);
    const chartRef = useRef(null);
    useEffect(() => {
        if (!canvasRef.current) return;
        const cargarChart = async () => {
            const { Chart, registerables } = await import('chart.js');
            Chart.register(...registerables);
            if (chartRef.current) chartRef.current.destroy();
            const labels = tendencia?.map(d => {
                try { return format(parseISO(d.fecha), 'EEE', { locale: es }); }
                catch { return ''; }
            }) || ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
            const calorias = tendencia?.map(d => parseFloat(d.calorias) || 0) || [];
            const objetivo = progreso?.calorias?.objetivo || 2000;
            chartRef.current = new Chart(canvasRef.current, {
                type: 'bar',
                data: {
                    labels,
                    datasets: [
                        {
                            label: 'Calorías', data: calorias,
                            backgroundColor: calorias.map(v =>
                                v >= objetivo * 0.9 && v <= objetivo * 1.1 ? 'rgba(16,185,129,0.7)'
                                    : v > objetivo * 1.1 ? 'rgba(248,113,113,0.7)' : 'rgba(124,58,237,0.6)'
                            ),
                            borderRadius: 6, borderSkipped: false,
                        },
                        { label: 'Objetivo', data: labels.map(() => objetivo), type: 'line', borderColor: 'rgba(245,158,11,0.6)', borderWidth: 1.5, borderDash: [4, 4], pointRadius: 0, fill: false },
                    ],
                },
                options: {
                    responsive: true, maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            backgroundColor: '#1E293B', borderColor: 'rgba(255,255,255,0.08)',
                            borderWidth: 1, titleColor: '#94A3B8', bodyColor: '#F1F5F9',
                            callbacks: { label: ctx => ctx.datasetIndex === 0 ? `${Math.round(ctx.raw)} kcal` : `Objetivo: ${ctx.raw} kcal` },
                        },
                    },
                    scales: {
                        x: { grid: { display: false }, ticks: { color: '#475569', font: { size: 11 } }, border: { display: false } },
                        y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#475569', font: { size: 11 } }, border: { display: false } },
                    },
                },
            });
        };
        cargarChart();
        return () => { if (chartRef.current) chartRef.current.destroy(); };
    }, [tendencia, progreso]);

    const calHoy = progreso?.calorias?.actual || 0;
    const protHoy = progreso?.proteinas?.actual || 0;
    const calObj = progreso?.calorias?.objetivo || 2000;
    return (
        <div>
            <div className="flex gap-3 mb-4">
                {[
                    { label: 'Calorías hoy', value: `${calHoy}`, unit: 'kcal', color: '#F59E0B', bg: 'rgba(245,158,11,0.1)' },
                    { label: 'Proteínas', value: `${protHoy}`, unit: 'g', color: '#F87171', bg: 'rgba(248,113,113,0.1)' },
                    { label: 'Objetivo', value: `${calObj}`, unit: 'kcal', color: '#22D3EE', bg: 'rgba(34,211,238,0.1)' },
                ].map(m => (
                    <div key={m.label} className="flex-1 px-3 py-2 rounded-xl text-center" style={{ background: m.bg, border: `1px solid ${m.color}22` }}>
                        <p className="text-xs font-bold" style={{ color: m.color, fontFamily: 'Space Grotesk, sans-serif' }}>{m.value}<span className="font-normal text-[10px] ml-0.5">{m.unit}</span></p>
                        <p className="text-[10px] text-[#475569] mt-0.5">{m.label}</p>
                    </div>
                ))}
            </div>
            <div style={{ height: 150 }}><canvas ref={canvasRef} /></div>
            <div className="flex items-center gap-4 mt-2 justify-center">
                {[
                    { color: 'rgba(16,185,129,0.7)', label: 'En objetivo' },
                    { color: 'rgba(124,58,237,0.6)', label: 'Bajo' },
                    { color: 'rgba(248,113,113,0.7)', label: 'Exceso' },
                    { color: 'rgba(245,158,11,0.6)', label: 'Meta diaria', dashed: true },
                ].map(l => (
                    <div key={l.label} className="flex items-center gap-1">
                        <div className="w-3 h-2 rounded-sm" style={{ background: l.dashed ? 'transparent' : l.color, border: l.dashed ? `1.5px dashed ${l.color}` : 'none' }} />
                        <span className="text-[10px] text-[#475569]">{l.label}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

const RingCard = ({ value, max, color, label, unit, icon }) => {
    const radius = 52;
    const stroke = 9;
    const circumference = 2 * Math.PI * radius;
    const progress = Math.min((value || 0) / (max || 1), 1);
    const offset = circumference - progress * circumference;
    const size = 118;
    const displayVal = unit === 'L' ? ((value || 0) / 1000).toFixed(1) : (value || 0);
    const displayMax = unit === 'L' ? ((max || 0) / 1000).toFixed(1) : (max || 0);
    return (
        <div className="rounded-2xl p-5 flex flex-col items-center gap-4 border border-white/6" style={{ background: 'rgba(17,24,39,0.7)', backdropFilter: 'blur(10px)' }}>
            <div className="relative" style={{ width: size, height: size }}>
                <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
                    <circle stroke="rgba(255,255,255,0.06)" fill="transparent" strokeWidth={stroke} r={radius} cx={size / 2} cy={size / 2} />
                    <circle stroke={color} fill="transparent" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset} r={radius} cx={size / 2} cy={size / 2} style={{ transition: 'stroke-dashoffset 0.6s ease' }} />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-lg mb-0.5">{icon}</span>
                    <span className="text-xl font-bold text-white leading-none" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>{displayVal}</span>
                    <span className="text-[10px] text-[#64748B]">/ {displayMax}{unit}</span>
                </div>
            </div>
            <span className="text-xs text-[#9CA3AF] font-medium">{label}</span>
        </div>
    );
};

const DashboardView = () => {
    const { resumen, progresoDelDia, isLoading, error, refrescar } = useDashboardViewModel();

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-10 w-10 border-2 border-[#7C3AED] border-t-transparent mx-auto"></div>
                    <p className="mt-4 text-[#64748B] text-sm">Cargando dashboard...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <p className="text-[#F87171] mb-4 text-sm">{error}</p>
                    <button onClick={refrescar} className="px-5 py-2.5 rounded-xl text-white text-sm font-medium hover:opacity-90 transition" style={{ background: 'linear-gradient(135deg,#7C3AED,#6D28D9)' }}>Reintentar</button>
                </div>
            </div>
        );
    }

    // ✅ Datos de entrenamiento del store
    const entrenamiento = progresoDelDia?.entrenamiento;
    const todasCompletadas = entrenamiento?.completadas > 0 && entrenamiento?.completadas >= entrenamiento?.total;
    const algunaCompletada = entrenamiento?.completadas > 0;

    return (
        <div className="space-y-6 p-6 min-h-screen bg-[#0B0F19]">
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Dashboard</h1>
                    <p className="text-[#64748B] text-sm mt-1">Resumen de tu día</p>
                </div>
                <button onClick={refrescar} className="flex items-center gap-2 px-4 py-2 rounded-xl text-[#9CA3AF] text-sm border border-white/[0.07] hover:bg-white/5 transition" style={{ background: 'rgba(17,24,39,0.7)' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" />
                    </svg>
                    Actualizar
                </button>
            </div>

            <div className="rounded-2xl p-6 border border-white/6" style={{ background: 'rgba(17,24,39,0.7)', backdropFilter: 'blur(10px)' }}>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                    <RingCard value={progresoDelDia?.calorias.actual} max={progresoDelDia?.calorias.objetivo || 2000} color="#F59E0B" label="Calorías" unit=" kcal" icon="🔥" />
                    <RingCard value={progresoDelDia?.proteinas.actual} max={progresoDelDia?.proteinas.objetivo || 150} color="#F87171" label="Proteínas" unit="g" icon="🥩" />
                    <RingCard value={progresoDelDia?.hidratacion.actual} max={progresoDelDia?.hidratacion.objetivo || 2000} color="#22D3EE" label="Hidratación" unit="L" icon="💧" />

                    {/* ✅ Card de entrenamiento con lógica corregida */}
                    <div className="rounded-2xl p-5 flex flex-col items-center justify-center gap-3 border border-white/6" style={{ background: 'rgba(17,24,39,0.5)' }}>
                        {todasCompletadas ? (
                            // Todas las sesiones completadas
                            <>
                                <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: 'rgba(16,185,129,0.15)' }}>
                                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                                        <path d="M20 6L9 17l-5-5" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </div>
                                <div className="text-center">
                                    <span className="text-xs font-medium text-[#10B981] block">¡Semana completa!</span>
                                    <span className="text-[11px] text-[#64748B]">{entrenamiento.completadas}/{entrenamiento.total} sesiones</span>
                                </div>
                                <span className="text-xs text-[#9CA3AF]">Entrenamiento</span>
                            </>
                        ) : algunaCompletada ? (
                            // Algunas sesiones completadas
                            <>
                                <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: 'rgba(124,58,237,0.15)' }}>
                                    <span className="text-2xl">💪</span>
                                </div>
                                <div className="text-center">
                                    <span className="text-xs font-medium text-[#A78BFA] block">
                                        {entrenamiento.completadas}/{entrenamiento.total} sesiones
                                    </span>
                                    <span className="text-[11px] text-[#64748B]">{entrenamiento.duracion > 0 ? `${entrenamiento.duracion} min` : 'esta semana'}</span>
                                </div>
                                <Link to="/rutinas">
                                    <button className="px-3 py-1.5 rounded-lg text-white text-xs font-medium hover:opacity-90 transition" style={{ background: 'linear-gradient(135deg,#7C3AED,#6D28D9)' }}>
                                        Continuar
                                    </button>
                                </Link>
                                <span className="text-xs text-[#9CA3AF]">Entrenamiento</span>
                            </>
                        ) : (
                            // Sin entrenamientos
                            <>
                                <div className="w-16 h-16 rounded-full flex items-center justify-center border-2 border-dashed border-white/10">
                                    <span className="text-2xl">💪</span>
                                </div>
                                <div className="text-center">
                                    <span className="text-xs text-[#64748B] block mb-2">No entrenado hoy</span>
                                    <Link to="/rutinas">
                                        <button className="px-3 py-1.5 rounded-lg text-white text-xs font-medium hover:opacity-90 transition" style={{ background: 'linear-gradient(135deg,#7C3AED,#6D28D9)' }}>
                                            Ver rutina
                                        </button>
                                    </Link>
                                </div>
                                <span className="text-xs text-[#9CA3AF]">Entrenamiento</span>
                            </>
                        )}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="rounded-2xl p-6 border border-white/6" style={{ background: 'rgba(17,24,39,0.7)', backdropFilter: 'blur(10px)' }}>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(124,58,237,0.15)' }}><span style={{ fontSize: 14 }}>📊</span></div>
                        <h2 className="text-sm font-semibold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Evolución de peso</h2>
                    </div>
                    <GraficaPeso tendencia={resumen?.tendenciaSemana} biometrico={resumen?.biometrico} historialPeso={resumen?.historialPeso} />                
                    </div>
                <div className="rounded-2xl p-6 border border-white/6" style={{ background: 'rgba(17,24,39,0.7)', backdropFilter: 'blur(10px)' }}>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(34,211,238,0.12)' }}><span style={{ fontSize: 14 }}>🥗</span></div>
                        <h2 className="text-sm font-semibold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Calorías esta semana</h2>
                    </div>
                    <GraficaMacros tendencia={resumen?.tendenciaSemana} progreso={progresoDelDia} />
                </div>
            </div>

            <div className="rounded-2xl p-6 border border-white/6" style={{ background: 'rgba(17,24,39,0.7)', backdropFilter: 'blur(10px)' }}>
                <div className="flex items-center gap-3 mb-5">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(245,158,11,0.15)' }}><span style={{ fontSize: 14 }}>⚡</span></div>
                    <h2 className="text-sm font-semibold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Acciones rápidas</h2>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                        { to: '/nutricion', icon: '🍎', label: 'Registrar comida', color: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.2)' },
                        { to: '/hidratacion', icon: '💧', label: 'Registrar agua', color: 'rgba(34,211,238,0.08)', border: 'rgba(34,211,238,0.2)' },
                        { to: '/rutinas', icon: '💪', label: 'Iniciar entrenamiento', color: 'rgba(124,58,237,0.08)', border: 'rgba(124,58,237,0.2)' },
                        { to: '/perfil', icon: '⚖️', label: 'Actualizar peso', color: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.2)' },
                    ].map(({ to, icon, label, color, border }) => (
                        <Link to={to} key={to}>
                            <button className="w-full py-3 px-4 rounded-xl text-[#F1F5F9] text-xs font-medium flex items-center justify-center gap-2 hover:brightness-110 transition border" style={{ background: color, borderColor: border }}>
                                <span style={{ fontSize: 14 }}>{icon}</span>{label}
                            </button>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default DashboardView;
