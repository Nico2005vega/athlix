import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { COLORES_MACROS } from '@/models/Nutricion';

const MacrosPieChart = ({ proteinas, carbohidratos, grasas }) => {
    const data = [
        { name: 'Proteínas', value: Number(proteinas) || 0, color: COLORES_MACROS.proteinas, unit: 'g', cals: (proteinas * 4).toFixed(0) },
        { name: 'Carbohidratos', value: Number(carbohidratos) || 0, color: COLORES_MACROS.carbohidratos, unit: 'g', cals: (carbohidratos * 4).toFixed(0) },
        { name: 'Grasas', value: Number(grasas) || 0, color: COLORES_MACROS.grasas, unit: 'g', cals: (grasas * 9).toFixed(0) },
    ].filter(d => d.value > 0);

    const total = (Number(proteinas) || 0) + (Number(carbohidratos) || 0) + (Number(grasas) || 0);
    const totalCals = ((proteinas * 4) + (carbohidratos * 4) + (grasas * 9)).toFixed(0);

    const CustomTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            const { name, value, payload: p } = payload[0];
            const pct = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
            return (
                <div className="px-3 py-2 rounded-xl text-xs"
                    style={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.08)', color: '#F1F5F9' }}>
                    <p className="font-semibold mb-1" style={{ color: p.color }}>{name}</p>
                    <p>{value}g · {pct}%</p>
                    <p style={{ color: '#64748B' }}>{p.cals} kcal</p>
                </div>
            );
        }
        return null;
    };

    // Estado vacío
    if (total === 0) {
        return (
            <div className="flex flex-col items-center justify-center gap-3" style={{ height: 240 }}>
                <div className="w-24 h-24 rounded-full flex items-center justify-center"
                    style={{ border: '2px dashed rgba(255,255,255,0.1)' }}>
                    <span className="text-2xl opacity-40">🥗</span>
                </div>
                <p className="text-xs text-[#475569]">Registra alimentos para ver la distribución</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-4">
            {/* Gráfica donut */}
            <div className="relative" style={{ height: 180 }}>
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            innerRadius={55}
                            outerRadius={80}
                            paddingAngle={3}
                            dataKey="value"
                            strokeWidth={0}
                        >
                            {data.map((entry, i) => (
                                <Cell key={i} fill={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                </ResponsiveContainer>
                {/* Centro del donut */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-xl font-bold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                        {totalCals}
                    </span>
                    <span className="text-[10px] text-[#64748B]">kcal</span>
                </div>
            </div>

            {/* Leyenda con barras */}
            <div className="flex flex-col gap-2">
                {[
                    { name: 'Proteínas', value: Number(proteinas) || 0, color: COLORES_MACROS.proteinas },
                    { name: 'Carbohidratos', value: Number(carbohidratos) || 0, color: COLORES_MACROS.carbohidratos },
                    { name: 'Grasas', value: Number(grasas) || 0, color: COLORES_MACROS.grasas },
                ].map(m => {
                    const pct = total > 0 ? Math.round((m.value / total) * 100) : 0;
                    return (
                        <div key={m.name} className="flex items-center gap-2">
                            <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: m.color }} />
                            <span className="text-[11px] text-[#9CA3AF] w-24">{m.name}</span>
                            <div className="flex-1 h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
                                <div className="h-1.5 rounded-full transition-all duration-500"
                                    style={{ width: `${pct}%`, background: m.color }} />
                            </div>
                            <span className="text-[11px] font-medium text-[#F1F5F9] w-8 text-right">{pct}%</span>
                            <span className="text-[10px] text-[#64748B] w-10 text-right">{m.value}g</span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default MacrosPieChart;
