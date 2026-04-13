import React, { useState, useEffect } from 'react';
import useAuthStore from '@/stores/authStore';
import usuariosService from '@/services/usuariosService';
import useUIStore from '@/stores/uiStore';
import Modal from '@/components/ui/Modal';

const glassCard = {
    background: 'rgba(17,24,39,0.7)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.06)',
    borderRadius: '16px',
};

const inputStyle = {
    width: '100%',
    background: '#111827',
    border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: '10px',
    padding: '10px 14px',
    color: '#F1F5F9',
    fontSize: '13px',
    outline: 'none',
};

const labelStyle = {
    display: 'block',
    fontSize: '11px',
    color: '#64748B',
    marginBottom: '6px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
};

const InfoRow = ({ items }) => (
    <div className="grid grid-cols-2 gap-6 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        {items.map(({ label, value }) => (
            <div key={label}>
                <p className="text-[11px] text-[#64748B] uppercase tracking-wider mb-1">{label}</p>
                <p className="text-sm font-medium text-[#F1F5F9]">{value || '—'}</p>
            </div>
        ))}
    </div>
);

// ── Tarjeta de métrica biométrica ─────────────────────────────────────────────
const BiometricCard = ({ icon, label, value, unit, color }) => (
    <div
        className="flex flex-col gap-1 p-4 rounded-xl"
        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
    >
        <div className="flex items-center gap-2 mb-1">
            <span className="text-base">{icon}</span>
            <p className="text-[11px] uppercase tracking-wider" style={{ color: '#64748B' }}>{label}</p>
        </div>
        {value !== '' && value !== null && value !== undefined ? (
            <p className="text-xl font-bold" style={{ color, fontFamily: 'Space Grotesk, sans-serif' }}>
                {value}
                <span className="text-sm font-normal text-[#64748B] ml-1">{unit}</span>
            </p>
        ) : (
            <p className="text-sm text-[#475569]">—</p>
        )}
    </div>
);

// ── Toggle funcional con estado React ─────────────────────────────────────────
const Toggle = ({ checked, onChange }) => (
    <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className="relative shrink-0 w-10 h-5 rounded-full transition-all duration-200 focus:outline-none"
        style={{ background: checked ? '#7C3AED' : 'rgba(255,255,255,0.1)' }}
    >
        <span
            className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all duration-200"
            style={{ left: checked ? '1.25rem' : '0.125rem' }}
        />
    </button>
);

const PerfilView = () => {
    const { usuario, actualizarUsuario } = useAuthStore();
    const { mostrarExito, mostrarError } = useUIStore();

    const [modalBiometricosAbierto, setModalBiometricosAbierto] = useState(false);
    const [formBiometricos, setFormBiometricos] = useState({
        peso: '',
        altura: '',
        porcentaje_grasa: '',
        masa_muscular: '',
    });
    const [isLoading, setIsLoading] = useState(false);

    // ── Datos biométricos guardados ───────────────────────────────────────────
    const [biometricos, setBiometricos] = useState(null);
    const [cargandoBiometricos, setCargandoBiometricos] = useState(true);

    // ── Preferencias ──────────────────────────────────────────────────────────
    const [notificaciones, setNotificaciones] = useState(true);

    // Cargar datos biométricos al montar
    useEffect(() => {
        const cargarBiometricos = async () => {
            try {
                const datos = await usuariosService.obtenerBiometricosActuales();

                setBiometricos(
                    datos?.biometricos ||
                    datos?.data ||
                    datos ||
                    null
                );

            } catch (error) {
                console.error("Error cargando biométricos:", error);
                setBiometricos(null);
            } finally {
                setCargandoBiometricos(false);
            }
        };

        cargarBiometricos();
    }, []);

    const handleRegistrarBiometricos = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const datos = await usuariosService.registrarBiometricos(formBiometricos);
            setBiometricos(datos?.data?.registro ?? formBiometricos);
            mostrarExito('Datos biométricos registrados');
            setModalBiometricosAbierto(false);
            setFormBiometricos({ peso: '', altura: '', porcentaje_grasa: '', masa_muscular: '' });
        } catch (error) {
            mostrarError(error.mensaje || 'Error al registrar');
        } finally {
            setIsLoading(false);
        }
    };

    const iniciales = `${usuario?.nombre?.[0] || ''}${usuario?.apellido?.[0] || ''}`.toUpperCase();

    const renderBiometricos = () => {
        if (cargandoBiometricos) {
            return (
                <div className="px-6 py-8 flex justify-center">
                    <p className="text-sm text-[#475569]">Cargando datos...</p>
                </div>
            );
        }

        if (!biometricos) {
            return (
                <div className="px-6 py-10 flex flex-col items-center gap-4">
                    <div
                        className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl"
                        style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)' }}
                    >
                        ⚖️
                    </div>
                    <p className="text-sm text-[#64748B]">Registra tu peso y medidas actuales</p>
                    <button
                        onClick={() => setModalBiometricosAbierto(true)}
                        className="px-5 py-2.5 rounded-xl text-white text-sm font-medium hover:opacity-90 transition"
                        style={{ background: 'linear-gradient(135deg,#7C3AED,#6D28D9)', fontFamily: 'Space Grotesk, sans-serif' }}
                    >
                        Registrar medidas
                    </button>
                </div>
            );
        }

        return (
            <div className="px-6 py-4 flex flex-col gap-3">
                {/* Fecha del último registro */}
                {biometricos.fecha && (
                    <p className="text-[11px] text-[#475569] uppercase tracking-wider mb-1">
                        Último registro: {new Date(biometricos.fecha).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}
                    </p>
                )}

                {/* Grid de métricas */}
                <div className="grid grid-cols-2 gap-3">
                    <BiometricCard
                        icon="⚖️"
                        label="Peso"
                        value={biometricos.peso}
                        unit="kg"
                        color="#22D3EE"
                    />
                    <BiometricCard
                        icon="📏"
                        label="Altura"
                        value={biometricos.altura}
                        unit="cm"
                        color="#A78BFA"
                    />
                    <BiometricCard
                        icon="🔥"
                        label="% Grasa"
                        value={biometricos.porcentaje_grasa}
                        unit="%"
                        color="#F97316"
                    />
                    <BiometricCard
                        icon="💪"
                        label="Masa muscular"
                        value={biometricos.masa_muscular}
                        unit="kg"
                        color="#34D399"
                    />
                </div>

                {/* IMC calculado si hay peso y altura */}
                {biometricos.peso && biometricos.altura && (() => {
                    const imc = (biometricos.peso / Math.pow(biometricos.altura / 100, 2)).toFixed(1);
                    const categoria =
                        imc < 18.5 ? { label: 'Bajo peso', color: '#60A5FA' }
                            : imc < 25 ? { label: 'Normal', color: '#34D399' }
                                : imc < 30 ? { label: 'Sobrepeso', color: '#FBBF24' }
                                    : { label: 'Obesidad', color: '#F87171' };
                    return (
                        <div
                            className="flex items-center justify-between p-4 rounded-xl mt-1"
                            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
                        >
                            <div className="flex items-center gap-2">
                                <span className="text-base">🧮</span>
                                <p className="text-[11px] uppercase tracking-wider text-[#64748B]">IMC calculado</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <p className="text-lg font-bold" style={{ color: categoria.color, fontFamily: 'Space Grotesk, sans-serif' }}>{imc}</p>
                                <span
                                    className="text-[10px] font-medium px-2 py-0.5 rounded-full"
                                    style={{ background: `${categoria.color}18`, color: categoria.color, border: `1px solid ${categoria.color}40` }}
                                >
                                    {categoria.label}
                                </span>
                            </div>
                        </div>
                    );
                })()}
            </div>
        );
    };

    return (
        <div className="space-y-6 p-6 min-h-screen bg-[#0B0F19]">

            {/* HEADER con avatar */}
            <div className="flex items-center gap-5">
                <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-bold text-white shrink-0"
                    style={{ background: 'linear-gradient(135deg,#7C3AED,#22D3EE)', fontFamily: 'Space Grotesk, sans-serif' }}
                >
                    {iniciales}
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                        {usuario?.nombre} {usuario?.apellido}
                    </h1>
                    <p className="text-[#64748B] text-sm mt-0.5">{usuario?.email}</p>
                </div>
            </div>

            {/* INFORMACIÓN PERSONAL */}
            <div style={glassCard} className="overflow-hidden">
                <div className="flex items-center gap-3 px-6 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.02)' }}>
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm" style={{ background: 'rgba(124,58,237,0.15)' }}>
                        👤
                    </div>
                    <h3 className="text-sm font-semibold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                        Información personal
                    </h3>
                </div>
                <div className="px-6 pb-2">
                    <InfoRow items={[
                        { label: 'Nombre completo', value: `${usuario?.nombre || ''} ${usuario?.apellido || ''}` },
                        { label: 'Email', value: usuario?.email },
                    ]} />
                    <InfoRow items={[
                        {
                            label: 'Fecha de nacimiento',
                            value: usuario?.fecha_nacimiento
                                ? new Date(usuario.fecha_nacimiento).toLocaleDateString('es-ES')
                                : null,
                        },
                        {
                            label: 'Género',
                            value: usuario?.genero === 'M' ? 'Masculino'
                                : usuario?.genero === 'F' ? 'Femenino'
                                    : 'Otro',
                        },
                    ]} />
                </div>
            </div>

            {/* DATOS BIOMÉTRICOS */}
            <div style={glassCard} className="overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.02)' }}>
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm" style={{ background: 'rgba(34,211,238,0.12)' }}>
                            📊
                        </div>
                        <h3 className="text-sm font-semibold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                            Datos biométricos
                        </h3>
                    </div>
                    <button
                        onClick={() => setModalBiometricosAbierto(true)}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#22D3EE] hover:bg-white/5 transition"
                        style={{ border: '1px solid rgba(34,211,238,0.25)' }}
                    >
                        Actualizar
                    </button>
                </div>
                {renderBiometricos()}
            </div>

            {/* PREFERENCIAS */}
            <div style={glassCard} className="overflow-hidden">
                <div className="flex items-center gap-3 px-6 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.02)' }}>
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm" style={{ background: 'rgba(245,158,11,0.15)' }}>
                        ⚙️
                    </div>
                    <h3 className="text-sm font-semibold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                        Preferencias
                    </h3>
                </div>
                <div className="px-6 py-4 flex flex-col gap-0">
                    {/* Sistema de unidades */}
                    <div className="flex items-center justify-between py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                        <div>
                            <p className="text-sm font-medium text-[#F1F5F9]">Sistema de unidades</p>
                            <p className="text-xs text-[#64748B] mt-0.5">Métrico (kg, cm) o Imperial (lb, in)</p>
                        </div>
                        <select
                            className="rounded-lg px-3 py-2 text-xs text-[#F1F5F9] outline-none"
                            style={{ background: '#111827', border: '1px solid rgba(255,255,255,0.07)' }}
                        >
                            <option value="METRICO">Métrico</option>
                            <option value="IMPERIAL">Imperial</option>
                        </select>
                    </div>

                    {/* Notificaciones — toggle con estado React */}
                    <div className="flex items-center justify-between py-4">
                        <div>
                            <p className="text-sm font-medium text-[#F1F5F9]">Notificaciones</p>
                            <p className="text-xs text-[#64748B] mt-0.5">
                                {notificaciones ? 'Recibirás recordatorios y alertas' : 'Notificaciones desactivadas'}
                            </p>
                        </div>
                        <Toggle checked={notificaciones} onChange={setNotificaciones} />
                    </div>
                </div>
            </div>

            {/* MODAL BIOMÉTRICOS */}
            <Modal
                isOpen={modalBiometricosAbierto}
                onClose={() => setModalBiometricosAbierto(false)}
                title="Registrar datos biométricos"
            >
                <form onSubmit={handleRegistrarBiometricos} className="flex flex-col gap-4">
                    {[
                        { label: 'Peso (kg)', key: 'peso', placeholder: '70.5', step: '0.1', required: true },
                        { label: 'Altura (cm)', key: 'altura', placeholder: '175', step: '1', required: true },
                        { label: 'Porcentaje de grasa (%) — Opcional', key: 'porcentaje_grasa', placeholder: '15.5', step: '0.1', required: false },
                        { label: 'Masa muscular (kg) — Opcional', key: 'masa_muscular', placeholder: '55.0', step: '0.1', required: false },
                    ].map(({ label, key, placeholder, step, required }) => (
                        <div key={key}>
                            <label style={labelStyle}>{label}</label>
                            <input
                                type="number"
                                step={step}
                                value={formBiometricos[key]}
                                onChange={(e) => setFormBiometricos((prev) => ({ ...prev, [key]: e.target.value }))}
                                placeholder={placeholder}
                                required={required}
                                style={inputStyle}
                                onFocus={e => e.target.style.borderColor = '#7C3AED'}
                                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.07)'}
                            />
                        </div>
                    ))}

                    <div className="flex gap-3 mt-2">
                        <button
                            type="button"
                            onClick={() => setModalBiometricosAbierto(false)}
                            className="flex-1 py-3 rounded-xl text-[#9CA3AF] text-sm font-medium hover:bg-white/5 transition"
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
                            {isLoading ? 'Guardando...' : 'Guardar'}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default PerfilView;
