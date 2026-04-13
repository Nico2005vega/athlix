import React, { useState, useEffect, useRef } from 'react';

const EntrenamientoEnCurso = ({ sesion, onFinalizar, onCancelar, isLoading }) => {
    const ejercicios = sesion?.ejercicios || [];
    const totalEjercicios = ejercicios.length;

    // ── Estado principal ──────────────────────────────────────────
    const [ejercicioIdx, setEjercicioIdx] = useState(0);
    const [serieActual, setSerieActual] = useState(1);
    const [seriesCompletadas, setSeriesCompletadas] = useState([]);
    const [inputSerie, setInputSerie] = useState({ reps: '', peso: '', rpe: 7 });
    const [fase, setFase] = useState('entrenando'); // 'entrenando' | 'descansando' | 'resumen'
    const [timerSegundos, setTimerSegundos] = useState(0);
    const [notas, setNotas] = useState('');
    const [tiempoInicio] = useState(Date.now());
    const [tiempoTranscurrido, setTiempoTranscurrido] = useState(0);

    // Guardamos la acción pendiente tras el descanso
    const accionPostDescanso = useRef(null);

    const ejercicioActual = ejercicios[ejercicioIdx];
    const maxSeries = ejercicioActual?.series_objetivo || 3;

    // Progreso: series completadas del ejercicio actual / total series del ejercicio
    const seriesDeEjercicioActual = seriesCompletadas.filter(
        s => s.ejercicio_rutina_id === ejercicioActual?.ejercicio_rutina_id
    );
    // Progreso general: ejercicios completados / total
    const ejerciciosCompletados = new Set(seriesCompletadas
        .filter(s => {
            const ej = ejercicios.find(e => e.ejercicio_rutina_id === s.ejercicio_rutina_id);
            const completadasDeEj = seriesCompletadas.filter(x => x.ejercicio_rutina_id === s.ejercicio_rutina_id).length;
            return ej && completadasDeEj >= ej.series_objetivo;
        })
        .map(s => s.ejercicio_rutina_id)
    ).size;
    const progresoGeneral = Math.round((ejerciciosCompletados / totalEjercicios) * 100);

    // ── Timer global ──────────────────────────────────────────────
    useEffect(() => {
        const id = setInterval(() => {
            setTiempoTranscurrido(Math.floor((Date.now() - tiempoInicio) / 1000));
        }, 1000);
        return () => clearInterval(id);
    }, [tiempoInicio]);

    // ── Timer de descanso ─────────────────────────────────────────
    useEffect(() => {
        if (fase !== 'descansando') return;

        const id = setInterval(() => {
            setTimerSegundos(prev => {
                if (prev <= 1) {
                    clearInterval(id);
                    // Ejecutar acción pendiente y volver a entrenar
                    if (accionPostDescanso.current) {
                        accionPostDescanso.current();
                        accionPostDescanso.current = null;
                    }
                    setFase('entrenando');
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(id);
    }, [fase]);

    const formatTiempo = (s) => {
        const m = Math.floor(s / 60).toString().padStart(2, '0');
        return `${m}:${(s % 60).toString().padStart(2, '0')}`;
    };

    // ── Registrar serie ───────────────────────────────────────────
    const handleRegistrarSerie = () => {
        if (!inputSerie.reps || serieActual > maxSeries) return;

        const nuevaSerie = {
            ejercicio_rutina_id: ejercicioActual.ejercicio_rutina_id,
            numero_serie: serieActual,
            repeticiones: parseInt(inputSerie.reps),
            peso_kg: parseFloat(inputSerie.peso) || 0,
            rpe: inputSerie.rpe,
            completada: true,
        };

        setSeriesCompletadas(prev => [...prev, nuevaSerie]);
        setInputSerie({ reps: '', peso: inputSerie.peso, rpe: 7 });

        const esUltimaSerie = serieActual >= maxSeries;
        const esUltimoEjercicio = ejercicioIdx >= totalEjercicios - 1;
        const descanso = ejercicioActual.descanso_segundos || 60;

        if (esUltimaSerie && esUltimoEjercicio) {
            // ── Fin del entrenamiento ──
            accionPostDescanso.current = () => setFase('resumen');
            setTimerSegundos(descanso);
            setFase('descansando');
        } else if (esUltimaSerie) {
            // ── Siguiente ejercicio ──
            accionPostDescanso.current = () => {
                setEjercicioIdx(prev => prev + 1);
                setSerieActual(1);
            };
            setTimerSegundos(descanso);
            setFase('descansando');
        } else {
            // ── Siguiente serie ──
            accionPostDescanso.current = () => {
                setSerieActual(prev => prev + 1);
            };
            setTimerSegundos(descanso);
            setFase('descansando');
        }
    };

    const handleSaltarDescanso = () => {
        if (accionPostDescanso.current) {
            accionPostDescanso.current();
            accionPostDescanso.current = null;
        }
        setTimerSegundos(0);
        setFase(prev => prev === 'descansando' ? 'entrenando' : prev);
        // Si la acción llevaba a resumen, ya se habrá ejecutado arriba
        setFase(f => f === 'descansando' ? 'entrenando' : f);
    };

    // Versión más limpia del saltar descanso
    const saltarDescanso = () => {
        setTimerSegundos(0);
        if (accionPostDescanso.current) {
            accionPostDescanso.current();
            accionPostDescanso.current = null;
        }
        setFase(f => f === 'descansando' ? 'entrenando' : f);
    };

    const handleFinalizar = () => {
        const duracionMinutos = Math.round(tiempoTranscurrido / 60);
        onFinalizar(seriesCompletadas, notas, duracionMinutos);
    };

    // ══════════════════════════════════════════════════════════════
    // RENDER: RESUMEN FINAL
    // ══════════════════════════════════════════════════════════════
    if (fase === 'resumen') {
        const totalVolumen = seriesCompletadas.reduce(
            (sum, s) => sum + ((parseFloat(s.peso_kg) || 0) * (parseInt(s.repeticiones) || 0)), 0
        );

        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
                style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)' }}>
                <div className="w-full max-w-md p-6 flex flex-col gap-5 max-h-[90vh] overflow-y-auto"
                    style={{ background: '#0F172A', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '24px' }}>

                    <div className="flex flex-col items-center gap-3 py-4">
                        <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl"
                            style={{ background: 'linear-gradient(135deg,rgba(124,58,237,0.3),rgba(245,158,11,0.2))', border: '1px solid rgba(124,58,237,0.3)' }}>
                            🏆
                        </div>
                        <h2 className="text-2xl font-bold text-white text-center" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                            ¡Entrenamiento completado!
                        </h2>
                        <p className="text-[#64748B] text-sm">{sesion.nombre_sesion}</p>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                        {[
                            { label: 'Duración', value: formatTiempo(tiempoTranscurrido), icon: '⏱️' },
                            { label: 'Series', value: seriesCompletadas.length, icon: '💪' },
                            { label: 'Volumen', value: `${Math.round(totalVolumen)}kg`, icon: '🏋️' },
                        ].map(stat => (
                            <div key={stat.label} className="flex flex-col items-center gap-1 p-3 rounded-xl"
                                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
                                <span className="text-xl">{stat.icon}</span>
                                <span className="text-lg font-bold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>{stat.value}</span>
                                <span className="text-[10px] text-[#64748B]">{stat.label}</span>
                            </div>
                        ))}
                    </div>

                    <div>
                        <label className="block text-xs text-[#64748B] mb-2 uppercase tracking-wider">
                            Notas (opcional)
                        </label>
                        <textarea
                            value={notas}
                            onChange={e => setNotas(e.target.value)}
                            placeholder="¿Cómo te sentiste? ¿Algo a mejorar?"
                            rows={3}
                            className="w-full resize-none outline-none text-sm text-[#F1F5F9] placeholder-[#374151]"
                            style={{ background: '#111827', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '10px', padding: '10px 14px' }}
                        />
                    </div>

                    <button
                        onClick={handleFinalizar}
                        disabled={isLoading}
                        className="w-full py-3.5 rounded-xl text-white font-semibold text-sm hover:opacity-90 transition disabled:opacity-50"
                        style={{ background: 'linear-gradient(135deg,#7C3AED,#6D28D9)', fontFamily: 'Space Grotesk, sans-serif' }}
                    >
                        {isLoading ? 'Guardando...' : '✅ Guardar entrenamiento'}
                    </button>
                </div>
            </div>
        );
    }

    // ══════════════════════════════════════════════════════════════
    // RENDER: DESCANSO
    // ══════════════════════════════════════════════════════════════
    if (fase === 'descansando') {
        const descansoTotal = ejercicioActual?.descanso_segundos || 60;
        const circunferencia = 2 * Math.PI * 45;
        const offset = circunferencia * (1 - timerSegundos / descansoTotal);

        // Qué viene después
        const esUltimaSerie = serieActual > maxSeries;   // ya se avanzó
        const esUltimoEjercicio = ejercicioIdx >= totalEjercicios - 1;
        let siguiente = '';
        if (esUltimaSerie && esUltimoEjercicio) {
            siguiente = 'Fin del entrenamiento 🏁';
        } else if (esUltimaSerie) {
            siguiente = ejercicios[ejercicioIdx + 1]?.nombre_ejercicio || '';
        } else {
            siguiente = `Serie ${serieActual + 1} — ${ejercicioActual?.nombre_ejercicio}`;
        }

        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
                style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)' }}>
                <div className="w-full max-w-sm p-8 flex flex-col items-center gap-6"
                    style={{ background: '#0F172A', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '24px' }}>

                    <h2 className="text-lg font-bold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                        Descanso 😮‍💨
                    </h2>

                    <div className="relative w-32 h-32 flex items-center justify-center">
                        <svg className="absolute" width="128" height="128" style={{ transform: 'rotate(-90deg)' }}>
                            <circle cx="64" cy="64" r="45" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                            <circle cx="64" cy="64" r="45" fill="none"
                                stroke={timerSegundos > 10 ? '#22D3EE' : '#EF4444'}
                                strokeWidth="8" strokeLinecap="round"
                                strokeDasharray={circunferencia}
                                strokeDashoffset={offset}
                                style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.3s' }}
                            />
                        </svg>
                        <span className="text-3xl font-bold text-white z-10" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                            {formatTiempo(timerSegundos)}
                        </span>
                    </div>

                    <p className="text-sm text-[#64748B] text-center">
                        Siguiente: <span className="text-white font-medium">{siguiente}</span>
                    </p>

                    <button
                        onClick={saltarDescanso}
                        className="px-6 py-2.5 rounded-xl text-sm font-medium transition hover:opacity-80"
                        style={{ background: 'rgba(255,255,255,0.06)', color: '#9CA3AF', border: '1px solid rgba(255,255,255,0.08)' }}
                    >
                        Saltar descanso
                    </button>
                </div>
            </div>
        );
    }

    // ══════════════════════════════════════════════════════════════
    // RENDER: ENTRENANDO
    // ══════════════════════════════════════════════════════════════
    const esUltimaSerie = serieActual >= maxSeries;
    const esUltimoEjercicio = ejercicioIdx >= totalEjercicios - 1;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)' }}>
            <div className="w-full max-w-lg flex flex-col gap-4 max-h-[92vh] overflow-y-auto"
                style={{ background: '#0F172A', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '24px', padding: '24px' }}>

                {/* Header */}
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-xs text-[#64748B] uppercase tracking-wider mb-1">
                            Ejercicio {ejercicioIdx + 1} / {totalEjercicios}
                        </p>
                        <h2 className="text-lg font-bold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                            {ejercicioActual?.nombre_ejercicio}
                        </h2>
                        <p className="text-xs text-[#64748B] mt-0.5">
                            Serie {serieActual} de {maxSeries} · {formatTiempo(tiempoTranscurrido)}
                        </p>
                    </div>
                    <button onClick={onCancelar}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-[#64748B] hover:text-white transition"
                        style={{ background: 'rgba(255,255,255,0.05)' }}>✕</button>
                </div>

                {/* Barra progreso general */}
                <div>
                    <div className="h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
                        <div className="h-1.5 rounded-full transition-all duration-700"
                            style={{ width: `${progresoGeneral}%`, background: 'linear-gradient(90deg,#7C3AED,#22D3EE)' }} />
                    </div>
                    <p className="text-[10px] text-[#64748B] mt-1">{progresoGeneral}% completado</p>
                </div>

                {/* Info ejercicio */}
                <div className="p-4 rounded-xl flex items-center justify-between"
                    style={{ background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.2)' }}>
                    <div>
                        <p className="text-sm text-[#A78BFA] font-medium">
                            {ejercicioActual?.series_objetivo} series × {ejercicioActual?.repeticiones_objetivo} reps
                        </p>
                        {ejercicioActual?.peso_inicial > 0 && (
                            <p className="text-xs text-[#64748B] mt-0.5">Peso sugerido: {ejercicioActual.peso_inicial}kg</p>
                        )}
                    </div>
                    <span className="text-xs px-2.5 py-1 rounded-lg" style={{ background: 'rgba(255,255,255,0.06)', color: '#64748B' }}>
                        {ejercicioActual?.descanso_segundos}s descanso
                    </span>
                </div>

                {/* Series completadas de este ejercicio */}
                {seriesDeEjercicioActual.length > 0 && (
                    <div className="flex flex-col gap-2">
                        <p className="text-xs text-[#64748B] uppercase tracking-wider">Series completadas</p>
                        {seriesDeEjercicioActual.map((s, i) => (
                            <div key={i} className="flex items-center justify-between px-3 py-2 rounded-lg"
                                style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.15)' }}>
                                <span className="text-xs text-[#10B981] font-medium">Serie {s.numero_serie}</span>
                                <span className="text-xs text-[#F1F5F9]">
                                    {s.repeticiones_realizadas} reps{s.peso_utilizado > 0 ? ` · ${s.peso_utilizado}kg` : ''}
                                </span>
                                <span className="text-xs text-[#64748B]">RPE {s.rpe}</span>
                            </div>
                        ))}
                    </div>
                )}

                {/* Input serie actual — solo si quedan series */}
                {serieActual <= maxSeries && (
                    <div className="flex flex-col gap-3">
                        <p className="text-xs text-[#64748B] uppercase tracking-wider">Registrar serie {serieActual}</p>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-[11px] text-[#64748B] mb-1.5 uppercase tracking-wider">Repeticiones *</label>
                                <input
                                    type="number"
                                    value={inputSerie.reps}
                                    onChange={e => setInputSerie(prev => ({ ...prev, reps: e.target.value }))}
                                    placeholder={ejercicioActual?.repeticiones_objetivo || '10'}
                                    className="w-full outline-none text-sm text-[#F1F5F9] text-center font-bold"
                                    style={{ background: '#111827', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '12px' }}
                                    onFocus={e => e.target.style.borderColor = '#7C3AED'}
                                    onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                                />
                            </div>
                            <div>
                                <label className="block text-[11px] text-[#64748B] mb-1.5 uppercase tracking-wider">Peso (kg)</label>
                                <input
                                    type="number"
                                    step="0.5"
                                    value={inputSerie.peso}
                                    onChange={e => setInputSerie(prev => ({ ...prev, peso: e.target.value }))}
                                    placeholder={ejercicioActual?.peso_inicial || '0'}
                                    className="w-full outline-none text-sm text-[#F1F5F9] text-center font-bold"
                                    style={{ background: '#111827', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '12px' }}
                                    onFocus={e => e.target.style.borderColor = '#7C3AED'}
                                    onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                                />
                            </div>
                        </div>

                        {/* RPE */}
                        <div>
                            <label className="block text-[11px] text-[#64748B] mb-2 uppercase tracking-wider">
                                Esfuerzo percibido (RPE): <span style={{ color: '#A78BFA' }}>{inputSerie.rpe}/10</span>
                            </label>
                            <div className="flex gap-1">
                                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                                    <button key={n} type="button"
                                        onClick={() => setInputSerie(prev => ({ ...prev, rpe: n }))}
                                        className="flex-1 py-2 rounded-lg text-xs font-bold transition-all"
                                        style={{
                                            background: inputSerie.rpe === n ? 'rgba(124,58,237,0.3)' : 'rgba(255,255,255,0.04)',
                                            border: inputSerie.rpe === n ? '1px solid rgba(124,58,237,0.5)' : '1px solid rgba(255,255,255,0.06)',
                                            color: inputSerie.rpe === n ? '#A78BFA' : '#64748B',
                                        }}
                                    >{n}</button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Botones */}
                <div className="flex gap-3 pt-1">
                    <button onClick={onCancelar}
                        className="px-4 py-3 rounded-xl text-[#9CA3AF] text-sm font-medium hover:bg-white/5 transition"
                        style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
                        Cancelar
                    </button>
                    <button
                        onClick={handleRegistrarSerie}
                        disabled={!inputSerie.reps || serieActual > maxSeries}
                        className="flex-1 py-3 rounded-xl text-white text-sm font-semibold hover:opacity-90 transition disabled:opacity-40"
                        style={{ background: 'linear-gradient(135deg,#7C3AED,#6D28D9)', fontFamily: 'Space Grotesk, sans-serif' }}
                    >
                        {esUltimoEjercicio && esUltimaSerie
                            ? 'Terminar entrenamiento'
                            : esUltimaSerie
                                ? `Completar ${ejercicioActual?.nombre_ejercicio}`
                                : `Registrar serie ${serieActual} de ${maxSeries}`
                        }
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EntrenamientoEnCurso;
