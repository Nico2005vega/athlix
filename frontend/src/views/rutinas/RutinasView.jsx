import React, { useState } from 'react';
import { useRutinasViewModel } from '@/viewmodels/useRutinasViewModel';
import Modal from '@/components/ui/Modal';
import EntrenamientoEnCurso from '@/components/forms/EntrenamientoEnCurso';
import { TIPOS_PLAN, NIVELES_EXPERIENCIA, EQUIPAMIENTO } from '@/models/Rutina';

const glassCard = {
    background: 'rgba(17,24,39,0.7)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.06)',
    borderRadius: '16px',
};

const RutinasView = () => {
    const {
        rutina,
        tieneRutinaActiva,
        generarRutina,
        iniciarEntrenamiento,
        finalizarEntrenamiento,
        sesionActual,
        cancelarEntrenamiento,
        isLoading,
    } = useRutinasViewModel();

    const handleFinalizarEntrenamiento = async (series, notas, duracionMinutos) => {
        console.log('HANDLE FINALIZAR:', { series, notas, duracionMinutos, entrenamientoEnCurso }); 
        try {
            await finalizarEntrenamiento(notas, series, duracionMinutos);
        } catch (error) {
            console.error('Error finalizando entrenamiento:', error);
        }
    };

    const [modalGenerarAbierto, setModalGenerarAbierto] = useState(false);
    const [formGenerarRutina, setFormGenerarRutina] = useState({
        tipo_plan: 'GANAR_MUSCULO',
        dias_semana: 4,
        duracion_sesion: 60,
        nivel_experiencia: 'INTERMEDIO',
        equipamiento: ['MANCUERNAS', 'BARRA'],
    });

    const handleGenerarRutina = async (e) => {
        e.preventDefault();
        try {
            await generarRutina(formGenerarRutina);
            setModalGenerarAbierto(false);
        } catch (error) {
            console.error('Error generando rutina:', error);
        }
    };

    const handleEquipamientoChange = (equipo) => {
        setFormGenerarRutina((prev) => {
            const equipamiento = prev.equipamiento.includes(equipo)
                ? prev.equipamiento.filter((e) => e !== equipo)
                : [...prev.equipamiento, equipo];
            return { ...prev, equipamiento };
        });
    };

    const labelStyle = {
        display: 'block',
        fontSize: '11px',
        color: '#64748B',
        marginBottom: '8px',
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
    };

    const inputBase = {
        width: '100%',
        background: '#111827',
        border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: '10px',
        padding: '10px 14px',
        color: '#F1F5F9',
        fontSize: '13px',
        outline: 'none',
    };

    return (
        <div className="space-y-6 p-6 min-h-screen bg-[#0B0F19]">

            {/* HEADER */}
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                        Rutinas
                    </h1>
                    <p className="text-[#64748B] text-sm mt-1">Tu plan de entrenamiento personalizado</p>
                </div>
                {tieneRutinaActiva && (
                    <button
                        onClick={() => setModalGenerarAbierto(true)}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-medium hover:opacity-90 transition"
                        style={{ background: 'linear-gradient(135deg,#7C3AED,#6D28D9)', fontFamily: 'Space Grotesk, sans-serif' }}
                    >
                        <span>🔄</span> Generar nueva rutina
                    </button>
                )}
            </div>

            {/* EMPTY STATE */}
            {!tieneRutinaActiva && (
                <div style={glassCard} className="flex flex-col items-center justify-center text-center gap-5 py-20 px-6">
                    <div
                        className="w-24 h-24 rounded-2xl flex items-center justify-center text-5xl"
                        style={{ background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.2)' }}
                    >
                        🏋️
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-white mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                            No tienes una rutina activa
                        </h2>
                        <p className="text-[#64748B] text-sm max-w-md">
                            Genera tu rutina personalizada según tus objetivos y disponibilidad
                        </p>
                    </div>
                    <button
                        onClick={() => setModalGenerarAbierto(true)}
                        className="flex items-center gap-2 px-6 py-3 rounded-xl text-white font-semibold text-sm hover:opacity-90 transition mt-2"
                        style={{ background: 'linear-gradient(135deg,#7C3AED,#6D28D9)', fontFamily: 'Space Grotesk, sans-serif' }}
                    >
                        ✨ Generar mi rutina
                    </button>
                </div>
            )}

            {/* CON RUTINA */}
            {tieneRutinaActiva && rutina && (
                <>
                    {/* Info rutina */}
                    <div style={glassCard} className="p-6">
                        <h2 className="text-xl font-bold text-white mb-1" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                            {rutina.nombre}
                        </h2>
                        <p className="text-[#64748B] text-sm mb-4">{rutina.descripcion}</p>
                        <div className="flex flex-wrap gap-2">
                            <span className="px-3 py-1 rounded-full text-xs font-medium" style={{ background: 'rgba(124,58,237,0.15)', color: '#A78BFA', border: '1px solid rgba(124,58,237,0.2)' }}>
                                {rutina.dias_semana} días/semana
                            </span>
                            <span className="px-3 py-1 rounded-full text-xs font-medium" style={{ background: 'rgba(34,211,238,0.1)', color: '#22D3EE', border: '1px solid rgba(34,211,238,0.2)' }}>
                                {rutina.nivel_dificultad}
                            </span>
                            <span className="px-3 py-1 rounded-full text-xs font-medium" style={{ background: 'rgba(16,185,129,0.1)', color: '#10B981', border: '1px solid rgba(16,185,129,0.2)' }}>
                                {rutina.duracion_semanas} semanas
                            </span>
                        </div>
                    </div>

                    {/* Sesiones */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {rutina.sesiones?.map((sesion) => (
                            <div key={sesion.sesion_rutina_id} style={glassCard} className="p-5 flex flex-col gap-4">
                                <div className="flex items-center justify-between">
                                    <h3 className="font-semibold text-white text-sm" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                                        {sesion.nombre_sesion}
                                    </h3>
                                    <div className="w-8 h-8 rounded-lg flex items-center justify-center text-base" style={{ background: 'rgba(124,58,237,0.15)' }}>
                                        💪
                                    </div>
                                </div>
                                <div className="flex flex-col gap-2 text-xs text-[#64748B]">
                                    <div className="flex items-center gap-2">
                                        <span style={{ fontSize: 12 }}>⏱️</span>
                                        <span>{sesion.duracion_estimada} minutos</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span style={{ fontSize: 12 }}>🎯</span>
                                        <span>{sesion.enfoque}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span style={{ fontSize: 12 }}>📝</span>
                                        <span>{sesion.ejercicios?.length || 0} ejercicios</span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => !sesion.completada_esta_semana && iniciarEntrenamiento(sesion)}
                                    disabled={sesion.completada_esta_semana}
                                    className="w-full py-2.5 rounded-xl text-white text-xs font-semibold hover:opacity-90 transition mt-auto disabled:opacity-60 disabled:cursor-not-allowed"
                                    style={{
                                        background: sesion.completada_esta_semana
                                            ? 'linear-gradient(135deg,#10B981,#059669)'
                                            : 'linear-gradient(135deg,#7C3AED,#6D28D9)',
                                        fontFamily: 'Space Grotesk, sans-serif'
                                    }}
                                >
                                    {sesion.completada_esta_semana ? '✅ Completado esta semana' : 'Iniciar'}
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* Ejercicios próxima sesión pendiente */}
                    {rutina.sesiones && rutina.sesiones.length > 0 && (() => {
                        const proximaSesion = rutina.sesiones.find(s => !s.completada_esta_semana)
                            || rutina.sesiones[0];
                        const todasCompletadas = rutina.sesiones.every(s => s.completada_esta_semana);
                        const sesionesHechas = rutina.sesiones.filter(s => s.completada_esta_semana).length;
                        const totalSesiones = rutina.sesiones.length;

                        // Diccionario de traducción ejercicios EN → ES
                        const traducirEjercicio = (nombre) => {
                            const dict = {
                                'barbell': 'Barra', 'dumbbell': 'Mancuerna', 'bench press': 'Press de banca',
                                'squat': 'Sentadilla', 'deadlift': 'Peso muerto', 'row': 'Remo',
                                'curl': 'Curl', 'press': 'Press', 'fly': 'Aperturas', 'flye': 'Aperturas',
                                'pullover': 'Pullover', 'pulldown': 'Jalón', 'pull up': 'Dominadas',
                                'push up': 'Flexiones', 'lunge': 'Zancada', 'leg press': 'Prensa de piernas',
                                'leg curl': 'Curl femoral', 'leg extension': 'Extensión de pierna',
                                'calf raise': 'Elevación de talones', 'shrug': 'Encogimiento',
                                'lateral raise': 'Elevación lateral', 'front raise': 'Elevación frontal',
                                'overhead': 'Por encima', 'incline': 'Inclinado', 'decline': 'Declinado',
                                'close grip': 'Agarre cerrado', 'wide grip': 'Agarre abierto',
                                'skull crusher': 'Rompecráneos', 'tricep': 'Tríceps', 'bicep': 'Bíceps',
                                'chest': 'Pecho', 'back': 'Espalda', 'shoulder': 'Hombro',
                                'hip thrust': 'Empuje de cadera', 'glute': 'Glúteo',
                                'cable': 'Cable', 'machine': 'Máquina', 'seated': 'Sentado',
                                'standing': 'De pie', 'lying': 'Tumbado', 'reverse': 'Inverso',
                                'hammer': 'Martillo', 'concentration': 'Concentrado',
                                'preacher': 'Predicador', 'face pull': 'Jalón facial',
                                'upright row': 'Remo al mentón', 'bent over': 'Inclinado',
                                'single arm': 'Un brazo', 'alternating': 'Alternado',
                            };
                            let resultado = nombre.toLowerCase();
                            // Reemplazar términos conocidos
                            Object.entries(dict).forEach(([en, es]) => {
                                resultado = resultado.replace(new RegExp(en, 'gi'), es);
                            });
                            // Capitalizar primera letra
                            return resultado.charAt(0).toUpperCase() + resultado.slice(1);
                        };

                        // Icono por grupo muscular/enfoque
                        const iconoSesion = (enfoque = '') => {
                            const map = {
                                PECHO: '🫁', PECHO_TRICEPS: '🫁', ESPALDA: '🔙', ESPALDA_BICEPS: '🔙',
                                PIERNAS: '🦵', HOMBROS: '💪', HOMBROS_CORE: '💪', BRAZOS: '💪',
                                FULL_BODY: '🏋️', EMPUJE: '⬆️', JALON: '⬇️', CORE: '🎯',
                            };
                            return map[enfoque] || '💪';
                        };

                        return (
                            <div style={glassCard} className="p-6">

                                {/* Header rediseñado */}
                                <div className="flex flex-col gap-4 mb-5">

                                    {/* Barra de progreso semanal */}
                                    <div className="flex items-center gap-3">
                                        <div className="flex gap-1.5 flex-1">
                                            {rutina.sesiones.map((s, i) => (
                                                <div key={i} className="flex-1 h-2 rounded-full transition-all duration-500"
                                                    style={{
                                                        background: s.completada_esta_semana
                                                            ? 'linear-gradient(90deg,#10B981,#059669)'
                                                            : s.sesion_rutina_id === proximaSesion.sesion_rutina_id && !todasCompletadas
                                                                ? 'linear-gradient(90deg,#7C3AED,#6D28D9)'
                                                                : 'rgba(255,255,255,0.08)',
                                                    }}
                                                />
                                            ))}
                                        </div>
                                        <span className="text-xs font-medium whitespace-nowrap"
                                            style={{ color: todasCompletadas ? '#10B981' : '#A78BFA' }}>
                                            {sesionesHechas}/{totalSesiones} semana
                                        </span>
                                    </div>

                                    {/* Título + botón */}
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0"
                                                style={{ background: todasCompletadas ? 'rgba(16,185,129,0.15)' : 'rgba(124,58,237,0.15)' }}>
                                                {todasCompletadas ? '🏆' : iconoSesion(proximaSesion.enfoque)}
                                            </div>
                                            <div>
                                                <h2 className="text-sm font-bold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                                                    {todasCompletadas ? '¡Semana completada!' : proximaSesion.nombre_sesion}
                                                </h2>
                                                <p className="text-[11px] mt-0.5" style={{ color: todasCompletadas ? '#10B981' : '#64748B' }}>
                                                    {todasCompletadas
                                                        ? 'Se reinicia el próximo lunes'
                                                        : `${proximaSesion.duracion_estimada} min · ${proximaSesion.ejercicios?.length || 0} ejercicios`
                                                    }
                                                </p>
                                            </div>
                                        </div>
                                        {!todasCompletadas && (
                                            <button
                                                onClick={() => iniciarEntrenamiento(proximaSesion)}
                                                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-xs font-semibold hover:opacity-90 transition shrink-0"
                                                style={{ background: 'linear-gradient(135deg,#7C3AED,#6D28D9)', fontFamily: 'Space Grotesk, sans-serif' }}
                                            >
                                                💪 Iniciar
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* Divisor */}
                                <div className="h-px mb-4" style={{ background: 'rgba(255,255,255,0.05)' }} />

                                {/* Ejercicios o celebración */}
                                {todasCompletadas ? (
                                    <div className="flex flex-col items-center py-6 gap-2">
                                        <span className="text-4xl">🎉</span>
                                        <p className="text-sm text-[#10B981] font-medium">Completaste todas las sesiones</p>
                                        <p className="text-xs text-[#64748B]">¡Excelente semana de entrenamiento!</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 gap-2">
                                        {proximaSesion.ejercicios?.map((ejercicio, idx) => (<div key={ejercicio.ejercicio_rutina_id}
                                            className="flex items-center gap-3 p-3 rounded-xl"
                                            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}
                                        >
                                            {/* Número */}
                                            <span className="w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-bold shrink-0"
                                                style={{ background: 'rgba(124,58,237,0.15)', color: '#A78BFA' }}>
                                                {idx + 1}
                                            </span>
                                            {/* Nombre */}
                                            <p className="text-sm font-medium text-[#F1F5F9] flex-1 truncate">
                                                {traducirEjercicio(ejercicio.nombre_ejercicio)}
                                            </p>
                                            {/* Series × Reps */}
                                            <span className="text-[11px] text-[#A78BFA] whitespace-nowrap px-2 py-0.5 rounded-md"
                                                style={{ background: 'rgba(124,58,237,0.1)' }}>
                                                {ejercicio.series_objetivo}×{ejercicio.repeticiones_objetivo}
                                            </span>
                                            {/* Peso */}
                                            {ejercicio.peso_inicial > 0 && (
                                                <span className="text-[11px] text-[#64748B] whitespace-nowrap">
                                                    {ejercicio.peso_inicial}kg
                                                </span>
                                            )}
                                            {/* Descanso */}
                                            <span className="text-[11px] text-[#64748B] whitespace-nowrap">
                                                {ejercicio.descanso_segundos}s
                                            </span>
                                        </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        );
                    })()}
                </>
            )}

            {/* ENTRENAMIENTO EN CURSO */}
            {sesionActual && (
                <EntrenamientoEnCurso
                    sesion={sesionActual}
                    onFinalizar={handleFinalizarEntrenamiento}
                    onCancelar={cancelarEntrenamiento}
                    isLoading={isLoading}
                />
            )}

            {/* MODAL GENERAR RUTINA */}
            <Modal
                isOpen={modalGenerarAbierto}
                onClose={() => setModalGenerarAbierto(false)}
                title="Generar rutina personalizada"
                size="lg"
            >
                <form onSubmit={handleGenerarRutina} className="space-y-6">

                    {/* Objetivo */}
                    <div>
                        <label style={labelStyle}>Objetivo principal</label>
                        <div className="grid grid-cols-2 gap-3">
                            {TIPOS_PLAN.map((tipo) => (
                                <button
                                    key={tipo.value}
                                    type="button"
                                    onClick={() => setFormGenerarRutina((prev) => ({ ...prev, tipo_plan: tipo.value }))}
                                    className="p-4 rounded-xl text-left transition-all"
                                    style={{
                                        background: formGenerarRutina.tipo_plan === tipo.value ? 'rgba(124,58,237,0.15)' : 'rgba(255,255,255,0.03)',
                                        border: formGenerarRutina.tipo_plan === tipo.value ? '1px solid rgba(124,58,237,0.5)' : '1px solid rgba(255,255,255,0.07)',
                                    }}
                                >
                                    <p className="font-medium text-sm text-[#F1F5F9]">{tipo.label}</p>
                                    <p className="text-xs text-[#64748B] mt-1">{tipo.descripcion}</p>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Días */}
                    <div>
                        <label style={labelStyle}>Días de entrenamiento por semana</label>
                        <div className="flex gap-2">
                            {[2, 3, 4, 5, 6].map((dias) => (
                                <button
                                    key={dias}
                                    type="button"
                                    onClick={() => setFormGenerarRutina((prev) => ({ ...prev, dias_semana: dias }))}
                                    className="flex-1 py-2.5 rounded-xl font-medium text-sm transition-all"
                                    style={{
                                        background: formGenerarRutina.dias_semana === dias ? 'rgba(124,58,237,0.15)' : 'rgba(255,255,255,0.03)',
                                        border: formGenerarRutina.dias_semana === dias ? '1px solid rgba(124,58,237,0.5)' : '1px solid rgba(255,255,255,0.07)',
                                        color: formGenerarRutina.dias_semana === dias ? '#A78BFA' : '#9CA3AF',
                                    }}
                                >
                                    {dias}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Duración */}
                    <div>
                        <label style={labelStyle}>Duración de cada sesión (minutos)</label>
                        <input
                            type="range" min="20" max="120" step="10"
                            value={formGenerarRutina.duracion_sesion}
                            onChange={(e) => setFormGenerarRutina((prev) => ({ ...prev, duracion_sesion: parseInt(e.target.value) }))}
                            className="w-full accent-[#7C3AED]"
                        />
                        <div className="flex justify-between text-xs text-[#64748B] mt-2">
                            <span>20 min</span>
                            <span className="text-[#A78BFA] font-medium">{formGenerarRutina.duracion_sesion} min</span>
                            <span>120 min</span>
                        </div>
                    </div>

                    {/* Nivel */}
                    <div>
                        <label style={labelStyle}>Nivel de experiencia</label>
                        <div className="grid grid-cols-3 gap-3">
                            {NIVELES_EXPERIENCIA.map((nivel) => (
                                <button
                                    key={nivel.value}
                                    type="button"
                                    onClick={() => setFormGenerarRutina((prev) => ({ ...prev, nivel_experiencia: nivel.value }))}
                                    className="p-3 rounded-xl text-center transition-all"
                                    style={{
                                        background: formGenerarRutina.nivel_experiencia === nivel.value ? 'rgba(124,58,237,0.15)' : 'rgba(255,255,255,0.03)',
                                        border: formGenerarRutina.nivel_experiencia === nivel.value ? '1px solid rgba(124,58,237,0.5)' : '1px solid rgba(255,255,255,0.07)',
                                    }}
                                >
                                    <p className="font-medium text-sm text-[#F1F5F9]">{nivel.label}</p>
                                    <p className="text-xs text-[#64748B] mt-1">{nivel.descripcion}</p>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Equipamiento */}
                    <div>
                        <label style={labelStyle}>Equipamiento disponible</label>
                        <div className="grid grid-cols-2 gap-3">
                            {EQUIPAMIENTO.map((equipo) => (
                                <button
                                    key={equipo.value}
                                    type="button"
                                    onClick={() => handleEquipamientoChange(equipo.value)}
                                    className="p-3 rounded-xl flex items-center gap-3 transition-all"
                                    style={{
                                        background: formGenerarRutina.equipamiento.includes(equipo.value) ? 'rgba(124,58,237,0.15)' : 'rgba(255,255,255,0.03)',
                                        border: formGenerarRutina.equipamiento.includes(equipo.value) ? '1px solid rgba(124,58,237,0.5)' : '1px solid rgba(255,255,255,0.07)',
                                    }}
                                >
                                    <span className="text-xl">{equipo.icon}</span>
                                    <span className="font-medium text-sm text-[#F1F5F9]">{equipo.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Botones */}
                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={() => setModalGenerarAbierto(false)}
                            className="flex-1 py-3 rounded-xl text-[#9CA3AF] text-sm font-medium transition hover:bg-white/5"
                            style={{ border: '1px solid rgba(255,255,255,0.08)' }}
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="flex-1 py-3 rounded-xl text-white text-sm font-semibold hover:opacity-90 transition disabled:opacity-50"
                            style={{ background: 'linear-gradient(135deg,#7C3AED,#6D28D9)', fontFamily: 'Space Grotesk, sans-serif' }}
                        >
                            {isLoading ? 'Generando...' : 'Generar rutina'}
                        </button>
                    </div>

                </form>
            </Modal>
        </div>
    );
};

export default RutinasView;
