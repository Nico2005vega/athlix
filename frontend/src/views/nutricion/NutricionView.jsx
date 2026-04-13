import React, { useState } from 'react';
import { useNutricionViewModel } from '@/viewmodels/useNutricionViewModel';
import Modal from '@/components/ui/Modal';
import RegistroAlimentoForm from '@/components/forms/RegistroAlimentoForm';
import MacrosPieChart from '@/components/charts/MacrosPieChart';
import { TIPOS_COMIDA } from '@/models/Nutricion';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const glassCard = {
    background: 'rgba(17,24,39,0.7)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.06)',
    borderRadius: '16px',
};

const MacroCard = ({ label, value, max, unit, color, accentBg, icon }) => {
    const pct = Math.min(((value || 0) / (max || 1)) * 100, 100);
    return (
        <div style={glassCard} className="p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
                <span className="text-[11px] text-[#64748B] uppercase tracking-wider">{label}</span>
                <div className="w-7 h-7 rounded-lg flex items-center justify-center text-sm" style={{ background: accentBg }}>
                    {icon}
                </div>
            </div>
            <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-bold" style={{ fontFamily: 'Space Grotesk, sans-serif', color }}>
                    {value || 0}
                </span>
                <span className="text-xs text-[#64748B]">/ {max}{unit}</span>
            </div>
            <div className="h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
                <div className="h-1.5 rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: color }} />
            </div>
            <span className="text-[10px] text-[#64748B]">{Math.round(pct)}%</span>
        </div>
    );
};

const NutricionView = () => {
    const {
        resumenDia,
        objetivos,
        progreso,
        fechaSeleccionada,
        isLoading,
        registrarAlimento,
        eliminarRegistro,
        cambiarFecha,
    } = useNutricionViewModel();

    const [modalAbierto, setModalAbierto] = useState(false);
    const [alimentoEditar, setAlimentoEditar] = useState(null);

    const handleRegistrar = async (datos) => {
        try {
            await registrarAlimento(datos);
            setModalAbierto(false);
            setAlimentoEditar(null);
        } catch (error) {
            console.error('Error al registrar:', error);
        }
    };

    const handleEliminar = async (registroId) => {
        if (confirm('¿Eliminar este registro?')) {
            await eliminarRegistro(registroId);
        }
    };

    const cambiarDia = (dias) => {
        const nuevaFecha = new Date(fechaSeleccionada + 'T12:00:00');
        nuevaFecha.setDate(nuevaFecha.getDate() + dias);
        cambiarFecha(format(nuevaFecha, 'yyyy-MM-dd'));
    };

    // Comparación segura: normalizar ambas fechas como strings yyyy-MM-dd
    const hoy = format(new Date(), 'yyyy-MM-dd');
    const esHoyOFuturo = fechaSeleccionada >= hoy;

    const btnGhost = {
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: '10px',
        color: '#9CA3AF',
        padding: '6px 14px',
        fontSize: '13px',
        cursor: 'pointer',
        transition: 'all 0.2s',
    };

    return (
        <div className="space-y-6 p-6 min-h-screen bg-[#0B0F19]">

            {/* HEADER */}
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                        Nutrición
                    </h1>
                    <p className="text-[#64748B] text-sm mt-1 capitalize">
                        {format(new Date(fechaSeleccionada + 'T12:00:00'), "EEEE, d 'de' MMMM", { locale: es })}
                    </p>
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                    <div className="flex items-center gap-1.5">
                        {/* Retroceder — siempre activo */}
                        <button style={btnGhost} onClick={() => cambiarDia(-1)}>←</button>

                        {/* Hoy */}
                        <button style={btnGhost} onClick={() => cambiarFecha(hoy)}>
                            Hoy
                        </button>

                        {/* Avanzar — deshabilitado si ya es hoy o futuro */}
                        <button
                            onClick={() => { if (!esHoyOFuturo) cambiarDia(1); }}
                            style={{
                                ...btnGhost,
                                opacity: esHoyOFuturo ? 0.3 : 1,
                                cursor: esHoyOFuturo ? 'not-allowed' : 'pointer',
                            }}
                        >
                            →
                        </button>
                    </div>
                    <button
                        onClick={() => setModalAbierto(true)}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-medium hover:opacity-90 transition"
                        style={{ background: 'linear-gradient(135deg,#7C3AED,#6D28D9)', fontFamily: 'Space Grotesk, sans-serif' }}
                    >
                        ➕ Registrar alimento
                    </button>
                </div>
            </div>

            {/* MACRO CARDS */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <MacroCard label="Calorías" value={progreso?.calorias.actual} max={progreso?.calorias.objetivo || 2000} unit=" kcal" color="#F59E0B" accentBg="rgba(245,158,11,0.15)" icon="🔥" />
                <MacroCard label="Proteínas" value={progreso?.proteinas.actual} max={progreso?.proteinas.objetivo || 150} unit="g" color="#F87171" accentBg="rgba(248,113,113,0.15)" icon="🥩" />
                <MacroCard label="Carbohidratos" value={progreso?.carbohidratos.actual} max={progreso?.carbohidratos.objetivo || 250} unit="g" color="#22D3EE" accentBg="rgba(34,211,238,0.12)" icon="🌾" />
                <MacroCard label="Grasas" value={progreso?.grasas.actual} max={progreso?.grasas.objetivo || 65} unit="g" color="#818CF8" accentBg="rgba(129,140,248,0.15)" icon="🥑" />
            </div>

            {/* CHART + COMIDAS */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <div style={glassCard} className="p-6 lg:col-span-1">
                    <div className="flex items-center gap-3 mb-5">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(129,140,248,0.15)' }}>
                            <span style={{ fontSize: 14 }}>📊</span>
                        </div>
                        <h2 className="text-sm font-semibold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                            Distribución de macros
                        </h2>
                    </div>
                    <MacrosPieChart
                        proteinas={progreso?.proteinas.actual || 0}
                        carbohidratos={progreso?.carbohidratos.actual || 0}
                        grasas={progreso?.grasas.actual || 0}
                    />
                </div>

                <div className="lg:col-span-2 flex flex-col gap-4">
                    {TIPOS_COMIDA.map((tipoComida) => {
                        const registrosComida = resumenDia?.porComida?.find(c => c.tipo_comida === tipoComida.value);
                        const tieneAlimentos = registrosComida?.alimentos && registrosComida.alimentos.length > 0;

                        return (
                            <div key={tipoComida.value} style={glassCard} className="p-5">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-2">
                                        <span style={{ fontSize: 16 }}>{tipoComida.icon}</span>
                                        <span className="text-sm font-semibold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                                            {tipoComida.label}
                                        </span>
                                        <span className="text-[11px] text-[#64748B]">{tipoComida.horario}</span>
                                    </div>
                                    {tieneAlimentos && (
                                        <span className="text-xs font-medium px-2.5 py-1 rounded-lg" style={{ background: 'rgba(245,158,11,0.12)', color: '#F59E0B' }}>
                                            {registrosComida.total_calorias} kcal
                                        </span>
                                    )}
                                </div>

                                {tieneAlimentos ? (
                                    <div className="flex flex-col gap-2">
                                        {registrosComida.alimentos.map((alimento) => (
                                            <div
                                                key={alimento.registro_id}
                                                className="flex items-center justify-between p-3 rounded-xl"
                                                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}
                                            >
                                                <div className="flex-1">
                                                    <p className="text-sm font-medium text-[#F1F5F9]">{alimento.nombre_alimento}</p>
                                                    <p className="text-xs text-[#64748B] mt-0.5">{alimento.cantidad_gramos}g · {alimento.calorias} kcal</p>
                                                    <div className="flex gap-3 mt-1">
                                                        <span className="text-[10px] px-1.5 py-0.5 rounded" style={{ background: 'rgba(248,113,113,0.12)', color: '#F87171' }}>P {alimento.proteinas}g</span>
                                                        <span className="text-[10px] px-1.5 py-0.5 rounded" style={{ background: 'rgba(34,211,238,0.1)', color: '#22D3EE' }}>C {alimento.carbohidratos}g</span>
                                                        <span className="text-[10px] px-1.5 py-0.5 rounded" style={{ background: 'rgba(129,140,248,0.12)', color: '#818CF8' }}>G {alimento.grasas}g</span>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => handleEliminar(alimento.registro_id)}
                                                    className="ml-3 w-8 h-8 rounded-lg flex items-center justify-center text-sm hover:bg-red-500/10 transition"
                                                    style={{ color: '#64748B' }}
                                                >
                                                    🗑️
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-6 gap-2">
                                        <p className="text-xs text-[#64748B]">Sin alimentos registrados</p>
                                        <button onClick={() => setModalAbierto(true)} className="text-xs text-[#7C3AED] hover:text-[#A78BFA] transition">
                                            + Agregar
                                        </button>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* MODAL */}
            <Modal
                isOpen={modalAbierto}
                onClose={() => { setModalAbierto(false); setAlimentoEditar(null); }}
                title={alimentoEditar ? 'Editar alimento' : 'Registrar alimento'}
                size="md"
            >
                <RegistroAlimentoForm
                    onSubmit={handleRegistrar}
                    isLoading={isLoading}
                    initialData={alimentoEditar}
                />
            </Modal>
        </div>
    );
};

export default NutricionView;
