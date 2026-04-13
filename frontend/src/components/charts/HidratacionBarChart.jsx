import React from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    ReferenceLine,
} from 'recharts';

const HidratacionBarChart = ({ data, objetivo }) => {
    const diasSemana = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

    const formattedData = data.map((item, index) => ({
        ...item,
        dia: diasSemana[index],
        cumplido: item.total_ml >= objetivo,
    }));

    const CustomTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200">
                    <p className="font-medium text-gray-900">{data.dia}</p>
                    <p className="text-sm text-gray-600">
                        {data.total_ml} ml ({((data.total_ml / objetivo) * 100).toFixed(0)}%)
                    </p>
                    {data.cumplido && (
                        <p className="text-xs text-success mt-1">✓ Objetivo cumplido</p>
                    )}
                </div>
            );
        }
        return null;
    };

    return (
        <ResponsiveContainer width="100%" height={300}>
            <BarChart data={formattedData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="dia" />
                <YAxis />
                <Tooltip content={<CustomTooltip />} />
                <ReferenceLine y={objetivo} stroke="#10b981" strokeDasharray="3 3" label="Objetivo" />
                <Bar
                    dataKey="total_ml"
                    fill="#3b82f6"
                    radius={[8, 8, 0, 0]}
                    fillOpacity={0.8}
                />
            </BarChart>
        </ResponsiveContainer>
    );
};

export default HidratacionBarChart;