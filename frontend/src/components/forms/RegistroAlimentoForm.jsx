import React, { useState, useRef, useEffect } from 'react';
import { TIPOS_COMIDA } from '@/models/Nutricion';
import nutricionService from '@/services/nutricionService';

const fieldStyle = {
    width: '100%',
    background: '#0B0F19',
    border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: '10px',
    padding: '10px 14px',
    color: '#F1F5F9',
    fontSize: '13px',
    outline: 'none',
    transition: 'border-color 0.2s',
};

const labelStyle = {
    display: 'block',
    fontSize: '11px',
    color: '#64748B',
    marginBottom: '6px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
};

const Field = ({ label, required, children }) => (
    <div className="flex flex-col">
        <label style={labelStyle}>
            {label}
            {required && <span style={{ color: '#E24B4A', marginLeft: 3 }}>*</span>}
        </label>
        {children}
    </div>
);

const RegistroAlimentoForm = ({ onSubmit, isLoading, initialData = null }) => {
    const [formData, setFormData] = useState(
        initialData || {
            nombre: '',
            tipo_comida: 'ALMUERZO',
            cantidad_gramos: '',
            calorias: '',
            proteinas: '',
            carbohidratos: '',
            grasas: '',
            fibra: '',
        }
    );

    // Buscador
    const [query, setQuery] = useState('');
    const [resultados, setResultados] = useState([]);
    const [buscando, setBuscando] = useState(false);
    const [mostrarDropdown, setMostrarDropdown] = useState(false);
    const [alimentoBase, setAlimentoBase] = useState(null); // macros por 100g
    const debounceRef = useRef(null);
    const dropdownRef = useRef(null);

    // Cerrar dropdown al hacer click fuera
    useEffect(() => {
        const handleClick = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setMostrarDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    // Recalcular macros cuando cambia la cantidad
    useEffect(() => {
        if (!alimentoBase || !formData.cantidad_gramos) return;
        const g = parseFloat(formData.cantidad_gramos);
        if (isNaN(g) || g <= 0) return;

        const factor = g / 100;
        setFormData(prev => ({
            ...prev,
            calorias: Math.round((alimentoBase.calorias_100g || 0) * factor),
            proteinas: Math.round((alimentoBase.proteinas_100g || 0) * factor * 10) / 10,
            carbohidratos: Math.round((alimentoBase.carbohidratos_100g || 0) * factor * 10) / 10,
            grasas: Math.round((alimentoBase.grasas_100g || 0) * factor * 10) / 10,
            fibra: Math.round((alimentoBase.fibra_100g || 0) * factor * 10) / 10,
        }));
    }, [formData.cantidad_gramos, alimentoBase]);

    const handleQueryChange = (e) => {
        const valor = e.target.value;
        setQuery(valor);
        setFormData(prev => ({ ...prev, nombre: valor }));
        setAlimentoBase(null);

        if (valor.length < 2) {
            setResultados([]);
            setMostrarDropdown(false);
            return;
        }

        // Debounce 400ms
        clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(async () => {
            setBuscando(true);
            try {
                const resp = await nutricionService.buscarAlimentos(valor, 6);
                const lista = resp?.data || resp || [];
                setResultados(lista);
                setMostrarDropdown(lista.length > 0);
            } catch (err) {
                console.error('Error buscando alimentos:', err);
                setResultados([]);
            } finally {
                setBuscando(false);
            }
        }, 400);
    };

    const seleccionarAlimento = (alimento) => {
        setQuery(alimento.nombre);
        setMostrarDropdown(false);

        // Guardar macros base por 100g para recalcular con cantidad
        setAlimentoBase({
            calorias_100g: alimento.calorias_100g || 0,
            proteinas_100g: alimento.proteinas_100g || 0,
            carbohidratos_100g: alimento.carbohidratos_100g || 0,
            grasas_100g: alimento.grasas_100g || 0,
            fibra_100g: alimento.fibra_100g || 0,
        });

        // Calcular macros para 100g por defecto
        const g = parseFloat(formData.cantidad_gramos) || 100;
        const factor = g / 100;

        setFormData(prev => ({
            ...prev,
            nombre: alimento.nombre,
            cantidad_gramos: prev.cantidad_gramos || '100',
            calorias: Math.round((alimento.calorias_100g || 0) * factor),
            proteinas: Math.round((alimento.proteinas_100g || 0) * factor * 10) / 10,
            carbohidratos: Math.round((alimento.carbohidratos_100g || 0) * factor * 10) / 10,
            grasas: Math.round((alimento.grasas_100g || 0) * factor * 10) / 10,
            fibra: Math.round((alimento.fibra_100g || 0) * factor * 10) / 10,
        }));
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    const onFocus = (e) => e.target.style.borderColor = '#7C3AED';
    const onBlur = (e) => e.target.style.borderColor = 'rgba(255,255,255,0.07)';

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">

            {/* Buscador de alimento */}
            <Field label="Nombre del alimento" required>
                <div ref={dropdownRef} style={{ position: 'relative' }}>
                    <div style={{ position: 'relative' }}>
                        <input
                            value={query}
                            onChange={handleQueryChange}
                            onFocus={(e) => {
                                e.target.style.borderColor = '#7C3AED';
                                if (resultados.length > 0) setMostrarDropdown(true);
                            }}
                            onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.07)'}
                            placeholder="Busca un alimento o escribe el nombre..."
                            required
                            style={fieldStyle}
                        />
                        {buscando && (
                            <div style={{
                                position: 'absolute', right: 12, top: '50%',
                                transform: 'translateY(-50%)',
                                width: 14, height: 14,
                                border: '2px solid #7C3AED',
                                borderTopColor: 'transparent',
                                borderRadius: '50%',
                                animation: 'spin 0.6s linear infinite',
                            }} />
                        )}
                    </div>

                    {/* Dropdown resultados */}
                    {mostrarDropdown && resultados.length > 0 && (
                        <div style={{
                            position: 'absolute', top: '100%', left: 0, right: 0,
                            zIndex: 50, marginTop: 4,
                            background: '#111827',
                            border: '1px solid rgba(255,255,255,0.08)',
                            borderRadius: 12,
                            overflow: 'hidden',
                            boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                        }}>
                            {resultados.map((alimento, idx) => (
                                <button
                                    key={alimento.api_id || idx}
                                    type="button"
                                    onClick={() => seleccionarAlimento(alimento)}
                                    style={{
                                        width: '100%', textAlign: 'left',
                                        padding: '10px 14px',
                                        background: 'transparent',
                                        border: 'none',
                                        borderBottom: idx < resultados.length - 1
                                            ? '1px solid rgba(255,255,255,0.05)' : 'none',
                                        cursor: 'pointer',
                                        transition: 'background 0.15s',
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(124,58,237,0.1)'}
                                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                >
                                    <p style={{ color: '#F1F5F9', fontSize: 13, fontWeight: 500, margin: 0 }}>
                                        {alimento.nombre}
                                    </p>
                                    <p style={{ color: '#64748B', fontSize: 11, margin: '2px 0 0' }}>
                                        {alimento.calorias_100g} kcal · P {alimento.proteinas_100g}g · C {alimento.carbohidratos_100g}g · G {alimento.grasas_100g}g &nbsp;(por 100g)
                                    </p>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </Field>

            {/* Tipo de comida */}
            <Field label="Tipo de comida" required>
                <select
                    name="tipo_comida"
                    value={formData.tipo_comida}
                    onChange={handleChange}
                    required
                    style={{
                        ...fieldStyle,
                        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' fill='none'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%2364748B' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E")`,
                        backgroundRepeat: 'no-repeat',
                        backgroundPosition: 'right 14px center',
                        appearance: 'none',
                        paddingRight: '36px',
                    }}
                    onFocus={onFocus} onBlur={onBlur}
                >
                    {TIPOS_COMIDA.map((tipo) => (
                        <option key={tipo.value} value={tipo.value} style={{ background: '#111827' }}>
                            {tipo.icon} {tipo.label}
                        </option>
                    ))}
                </select>
            </Field>

            {/* Cantidad + Calorías */}
            <div className="grid grid-cols-2 gap-3">
                <Field label="Cantidad (g)" required>
                    <input
                        name="cantidad_gramos" type="number"
                        value={formData.cantidad_gramos}
                        onChange={handleChange}
                        placeholder="100" required
                        style={fieldStyle} onFocus={onFocus} onBlur={onBlur}
                    />
                </Field>
                <Field label="Calorías" required>
                    <input
                        name="calorias" type="number"
                        value={formData.calorias}
                        onChange={handleChange}
                        placeholder="165" required
                        style={fieldStyle} onFocus={onFocus} onBlur={onBlur}
                    />
                </Field>
            </div>

            {alimentoBase && (
                <p style={{ fontSize: 11, color: '#7C3AED', margin: '-8px 0 0' }}>
                    ✓ Macros calculados automáticamente para {formData.cantidad_gramos || 100}g
                </p>
            )}

            {/* Macros */}
            <div className="grid grid-cols-3 gap-3">
                <Field label="Proteínas (g)" required>
                    <input
                        name="proteinas" type="number" step="0.1"
                        value={formData.proteinas}
                        onChange={handleChange}
                        placeholder="31" required
                        style={{ ...fieldStyle, borderColor: 'rgba(248,113,113,0.2)' }}
                        onFocus={(e) => e.target.style.borderColor = '#F87171'}
                        onBlur={(e) => e.target.style.borderColor = 'rgba(248,113,113,0.2)'}
                    />
                </Field>
                <Field label="Carbohidratos (g)" required>
                    <input
                        name="carbohidratos" type="number" step="0.1"
                        value={formData.carbohidratos}
                        onChange={handleChange}
                        placeholder="0" required
                        style={{ ...fieldStyle, borderColor: 'rgba(34,211,238,0.2)' }}
                        onFocus={(e) => e.target.style.borderColor = '#22D3EE'}
                        onBlur={(e) => e.target.style.borderColor = 'rgba(34,211,238,0.2)'}
                    />
                </Field>
                <Field label="Grasas (g)" required>
                    <input
                        name="grasas" type="number" step="0.1"
                        value={formData.grasas}
                        onChange={handleChange}
                        placeholder="3.6" required
                        style={{ ...fieldStyle, borderColor: 'rgba(129,140,248,0.2)' }}
                        onFocus={(e) => e.target.style.borderColor = '#818CF8'}
                        onBlur={(e) => e.target.style.borderColor = 'rgba(129,140,248,0.2)'}
                    />
                </Field>
            </div>

            {/* Fibra opcional */}
            <Field label="Fibra (g) — Opcional">
                <input
                    name="fibra" type="number" step="0.1"
                    value={formData.fibra}
                    onChange={handleChange}
                    placeholder="0"
                    style={fieldStyle} onFocus={onFocus} onBlur={onBlur}
                />
            </Field>

            {/* Submit */}
            <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-xl text-white font-semibold text-sm hover:opacity-90 transition disabled:opacity-50 mt-2"
                style={{
                    background: 'linear-gradient(135deg,#7C3AED,#6D28D9)',
                    fontFamily: 'Space Grotesk, sans-serif',
                }}
            >
                {isLoading ? 'Guardando...' : `${initialData ? 'Actualizar' : 'Registrar'} Alimento`}
            </button>

            <style>{`
                @keyframes spin {
                    to { transform: translateY(-50%) rotate(360deg); }
                }
            `}</style>
        </form>
    );
};

export default RegistroAlimentoForm;
